import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/connection.js';
import {
  canManageDepartmentEntity,
  canPublish,
  requireAuth,
  requireRoles,
} from '../middleware/auth.js';
import { recordAuditLog } from '../middleware/security.js';
import { hashPassword, validatePasswordStrength } from '../security/crypto.js';
import { sanitizeHtml, slugify, validateFileMagicBytes } from '../security/sanitize.js';

export const adminRouter = Router();

// All admin routes strictly require authenticated session + CSRF verification
adminRouter.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }, // Hard 10 MB cap (5 MB enforced for images below)
});

// ======================== DASHBOARD STATS (REAL DB) ========================
adminRouter.get('/dashboard', (req, res) => {
  const db = getDb();
  const publishedNews = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM news_articles WHERE status = 'published'`).get() as { cnt: number }
  ).cnt;
  const draftNews = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM news_articles WHERE status IN ('draft', 'scheduled')`).get() as { cnt: number }
  ).cnt;
  const programmesCount = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM programmes WHERE status = 'published'`).get() as { cnt: number }
  ).cnt;
  const upcomingEvents = (
    db
      .prepare(
        `SELECT COUNT(*) AS cnt FROM events WHERE status = 'published' AND datetime(COALESCE(end_date, start_date)) >= datetime('now', '-1 day')`
      )
      .get() as { cnt: number }
  ).cnt;
  const unreadSubmissions = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM contact_submissions WHERE status = 'new'`).get() as { cnt: number }
  ).cnt;
  const totalSubmissions = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM contact_submissions`).get() as { cnt: number }
  ).cnt;
  const admissionsLeads = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM contact_submissions WHERE source = 'admissions_guidance'`).get() as { cnt: number }
  ).cnt;
  const subscribersCount = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM newsletter_subscribers WHERE status = 'active'`).get() as { cnt: number }
  ).cnt;
  const publicationsCount = (
    db.prepare(`SELECT COUNT(*) AS cnt FROM publications WHERE status = 'published'`).get() as { cnt: number }
  ).cnt;

  const recentActivity = db
    .prepare('SELECT id, user_email, action, entity_type, entity_id, created_at FROM audit_logs ORDER BY id DESC LIMIT 12')
    .all();

  const recentSubmissions =
    req.user!.role === 'super_admin' || req.user!.role === 'publisher'
      ? db
          .prepare(
            `SELECT id, full_name, email, phone, subject, department, programme_interest, source, status, priority, created_at
             FROM contact_submissions ORDER BY id DESC LIMIT 10`
          )
          .all()
      : [];

  res.json({
    stats: {
      publishedNews,
      draftNews,
      programmesCount,
      upcomingEvents,
      unreadSubmissions,
      totalSubmissions,
      admissionsLeads,
      subscribersCount,
      publicationsCount,
    },
    recentActivity,
    recentSubmissions,
  });
});

// ======================== NEWS ARTICLES CRUD ========================
const newsSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().max(140).optional(),
  category: z.enum(['University News', 'Academic News', 'Student Activities', 'Research', 'Announcements', 'Events']),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(15).max(30000),
  featured_image: z.string().trim().max(400).optional().nullable(),
  author_name: z.string().trim().min(2).max(120).optional(),
  department_id: z.number().int().positive().optional().nullable(),
  status: z.enum(['draft', 'published', 'scheduled', 'archived']).default('draft'),
  scheduled_for: z.string().trim().optional().nullable(),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
});

adminRouter.get('/news', (req, res) => {
  const db = getDb();
  const rows =
    req.user!.role === 'department_editor' && req.user!.department_id
      ? db
          .prepare(
            `SELECT n.*, d.name AS department_name FROM news_articles n
             LEFT JOIN departments d ON d.id = n.department_id
             WHERE n.department_id = ?
             ORDER BY n.updated_at DESC`
          )
          .all(req.user!.department_id)
      : db
          .prepare(
            `SELECT n.*, d.name AS department_name FROM news_articles n
             LEFT JOIN departments d ON d.id = n.department_id
             ORDER BY n.updated_at DESC`
          )
          .all();
  res.json({ articles: rows });
});

adminRouter.post('/news', (req, res) => {
  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article data.' });
    return;
  }

  const data = parsed.data;
  const effectiveDepartmentId =
    req.user!.role === 'department_editor' ? req.user!.department_id : (data.department_id ?? null);

  if (!canManageDepartmentEntity(req.user!, effectiveDepartmentId)) {
    res.status(403).json({ error: 'You may only create content for your assigned department.' });
    return;
  }

  let effectiveStatus = data.status;
  if (!canPublish(req.user!) && effectiveStatus !== 'draft') {
    effectiveStatus = 'draft';
  }

  const baseSlug = slugify(data.slug || data.title) || `article-${Date.now()}`;
  const db = getDb();
  const existingSlug = db.prepare('SELECT id FROM news_articles WHERE slug = ?').get(baseSlug);
  const finalSlug = existingSlug ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;
  const cleanHtml = sanitizeHtml(data.content);
  const publishedAt = effectiveStatus === 'published' ? new Date().toISOString() : null;

  const result = db
    .prepare(
      `INSERT INTO news_articles (
        title, slug, category, excerpt, content, featured_image, author_name, author_id,
        department_id, status, published_at, scheduled_for, seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.title,
      finalSlug,
      data.category,
      data.excerpt,
      cleanHtml,
      data.featured_image || null,
      data.author_name || req.user!.full_name,
      req.user!.id,
      effectiveDepartmentId,
      effectiveStatus,
      publishedAt,
      effectiveStatus === 'scheduled' ? data.scheduled_for || null : null,
      data.seo_title || null,
      data.seo_description || null
    );

  const created = db.prepare('SELECT * FROM news_articles WHERE id = ?').get(Number(result.lastInsertRowid));
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'news.create',
    entityType: 'news_article',
    entityId: Number(result.lastInsertRowid),
    details: { title: data.title, status: effectiveStatus },
    ipAddress: req.ip,
  });
  res.status(201).json({ article: created });
});

adminRouter.put('/news/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM news_articles WHERE id = ?').get(id) as
    | { id: number; department_id: number | null; status: string; published_at: string | null }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }

  if (!canManageDepartmentEntity(req.user!, existing.department_id)) {
    res.status(403).json({ error: 'You do not have permission to edit this department article.' });
    return;
  }

  const parsed = newsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article update.' });
    return;
  }

  const data = parsed.data;
  if (!canPublish(req.user!) && data.status !== 'draft' && data.status !== existing.status) {
    res.status(403).json({ error: 'Only Publishers and Super Administrators can publish, schedule, or archive articles.' });
    return;
  }

  const cleanHtml = sanitizeHtml(data.content);
  const newSlug = slugify(data.slug || data.title) || `article-${id}`;
  const publishedAt =
    data.status === 'published' ? existing.published_at || new Date().toISOString() : existing.published_at;

  db.prepare(
    `UPDATE news_articles
     SET title = ?, slug = ?, category = ?, excerpt = ?, content = ?, featured_image = ?,
         author_name = ?, department_id = ?, status = ?, published_at = ?, scheduled_for = ?,
         seo_title = ?, seo_description = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    data.title,
    newSlug,
    data.category,
    data.excerpt,
    cleanHtml,
    data.featured_image || null,
    data.author_name || req.user!.full_name,
    req.user!.role === 'department_editor' ? req.user!.department_id : (data.department_id ?? null),
    data.status,
    publishedAt,
    data.status === 'scheduled' ? data.scheduled_for || null : null,
    data.seo_title || null,
    data.seo_description || null,
    id
  );

  const updated = db.prepare('SELECT * FROM news_articles WHERE id = ?').get(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'news.update',
    entityType: 'news_article',
    entityId: id,
    details: { title: data.title, status: data.status },
    ipAddress: req.ip,
  });
  res.json({ article: updated });
});

adminRouter.delete('/news/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, title FROM news_articles WHERE id = ?').get(id) as
    | { id: number; title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  db.prepare('DELETE FROM news_articles WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'news.delete',
    entityType: 'news_article',
    entityId: id,
    details: { title: existing.title },
    ipAddress: req.ip,
  });
  res.json({ message: 'Article deleted.' });
});

// ======================== PROGRAMMES CRUD ========================
const programmeSchema = z.object({
  code: z.string().trim().min(2).max(20),
  tcu_code: z.string().trim().max(20).nullable().optional(),
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().max(150).optional(),
  level: z.enum(['certificate', 'diploma', 'undergraduate', 'postgraduate']),
  department_id: z.number().int().positive().nullable().optional(),
  duration: z.string().trim().min(2).max(60),
  study_mode: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(500),
  overview: z.string().trim().min(15).max(8000),
  entry_requirements: z.string().trim().min(10).max(4000),
  career_prospects: z.string().trim().max(2000).default(''),
  tuition_tsh: z.number().int().nonnegative().nullable().optional(),
  total_fee_tsh: z.number().int().nonnegative().nullable().optional(),
  continuing_fee_tsh: z.number().int().nonnegative().nullable().optional(),
  tuition_usd: z.number().int().nonnegative().nullable().optional(),
  total_fee_usd: z.number().int().nonnegative().nullable().optional(),
  continuing_fee_usd: z.number().int().nonnegative().nullable().optional(),
  nhif_fee_tsh: z.number().int().nonnegative().nullable().optional(),
  apply_url: z.string().url().default('https://oas.sautarusha.ac.tz/'),
  featured_image: z.string().trim().max(400).nullable().optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(160).nullable().optional(),
  seo_description: z.string().trim().max(320).nullable().optional(),
});

adminRouter.get('/programmes', (req, res) => {
  const db = getDb();
  const rows =
    req.user!.role === 'department_editor' && req.user!.department_id
      ? db
          .prepare(
            `SELECT p.*, d.name AS department_name FROM programmes p
             LEFT JOIN departments d ON d.id = p.department_id
             WHERE p.department_id = ?
             ORDER BY p.display_order ASC, p.title ASC`
          )
          .all(req.user!.department_id)
      : db
          .prepare(
            `SELECT p.*, d.name AS department_name FROM programmes p
             LEFT JOIN departments d ON d.id = p.department_id
             ORDER BY p.display_order ASC, p.title ASC`
          )
          .all();
  res.json({ programmes: rows });
});

adminRouter.post('/programmes', (req, res) => {
  const parsed = programmeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid programme data.' });
    return;
  }
  const data = parsed.data;
  const deptId = req.user!.role === 'department_editor' ? req.user!.department_id : (data.department_id ?? null);
  if (!canManageDepartmentEntity(req.user!, deptId)) {
    res.status(403).json({ error: 'Cannot create programmes outside your assigned department.' });
    return;
  }
  const status = canPublish(req.user!) ? data.status : 'draft';
  const db = getDb();
  const slug = slugify(data.slug || data.title) || `programme-${Date.now()}`;

  const result = db
    .prepare(
      `INSERT INTO programmes (
        code, tcu_code, title, slug, level, department_id, duration, study_mode, summary, overview,
        entry_requirements, career_prospects, tuition_tsh, total_fee_tsh, continuing_fee_tsh,
        tuition_usd, total_fee_usd, continuing_fee_usd, nhif_fee_tsh, apply_url, featured_image,
        status, is_featured, seo_title, seo_description
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      data.code,
      data.tcu_code || null,
      data.title,
      slug,
      data.level,
      deptId,
      data.duration,
      data.study_mode,
      data.summary,
      data.overview,
      data.entry_requirements,
      data.career_prospects,
      data.tuition_tsh ?? null,
      data.total_fee_tsh ?? null,
      data.continuing_fee_tsh ?? null,
      data.tuition_usd ?? null,
      data.total_fee_usd ?? null,
      data.continuing_fee_usd ?? null,
      data.nhif_fee_tsh ?? 50400,
      data.apply_url,
      data.featured_image || null,
      status,
      data.is_featured ? 1 : 0,
      data.seo_title || null,
      data.seo_description || null
    );

  const created = db.prepare('SELECT * FROM programmes WHERE id = ?').get(Number(result.lastInsertRowid));
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'programme.create',
    entityType: 'programme',
    entityId: Number(result.lastInsertRowid),
    details: { code: data.code, title: data.title, status },
    ipAddress: req.ip,
  });
  res.status(201).json({ programme: created });
});

adminRouter.put('/programmes/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM programmes WHERE id = ?').get(id) as
    | { id: number; department_id: number | null; status: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Programme not found.' });
    return;
  }
  if (!canManageDepartmentEntity(req.user!, existing.department_id)) {
    res.status(403).json({ error: 'Forbidden for this department.' });
    return;
  }
  const parsed = programmeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid programme update.' });
    return;
  }
  const data = parsed.data;
  if (!canPublish(req.user!) && data.status !== existing.status && data.status !== 'draft') {
    res.status(403).json({ error: 'Only Publishers and Super Administrators can publish or archive programmes.' });
    return;
  }

  db.prepare(
    `UPDATE programmes SET
      code = ?, tcu_code = ?, title = ?, slug = ?, level = ?, department_id = ?, duration = ?, study_mode = ?,
      summary = ?, overview = ?, entry_requirements = ?, career_prospects = ?,
      tuition_tsh = ?, total_fee_tsh = ?, continuing_fee_tsh = ?, tuition_usd = ?, total_fee_usd = ?,
      continuing_fee_usd = ?, nhif_fee_tsh = ?, apply_url = ?, featured_image = ?, status = ?,
      is_featured = ?, seo_title = ?, seo_description = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    data.code,
    data.tcu_code || null,
    data.title,
    slugify(data.slug || data.title),
    data.level,
    req.user!.role === 'department_editor' ? req.user!.department_id : (data.department_id ?? null),
    data.duration,
    data.study_mode,
    data.summary,
    data.overview,
    data.entry_requirements,
    data.career_prospects,
    data.tuition_tsh ?? null,
    data.total_fee_tsh ?? null,
    data.continuing_fee_tsh ?? null,
    data.tuition_usd ?? null,
    data.total_fee_usd ?? null,
    data.continuing_fee_usd ?? null,
    data.nhif_fee_tsh ?? 50400,
    data.apply_url,
    data.featured_image || null,
    data.status,
    data.is_featured ? 1 : 0,
    data.seo_title || null,
    data.seo_description || null,
    id
  );

  const updated = db.prepare('SELECT * FROM programmes WHERE id = ?').get(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'programme.update',
    entityType: 'programme',
    entityId: id,
    details: { title: data.title, status: data.status },
    ipAddress: req.ip,
  });
  res.json({ programme: updated });
});

adminRouter.delete('/programmes/:id', requireRoles('super_admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT id, title FROM programmes WHERE id = ?').get(id) as
    | { id: number; title: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Programme not found.' });
    return;
  }
  db.prepare('DELETE FROM programmes WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'programme.delete',
    entityType: 'programme',
    entityId: id,
    details: { title: existing.title },
    ipAddress: req.ip,
  });
  res.json({ message: 'Programme deleted.' });
});

// ======================== EVENTS CRUD ========================
const eventSchema = z.object({
  title: z.string().trim().min(4).max(200),
  slug: z.string().trim().max(140).optional(),
  category: z.string().trim().min(2).max(80),
  start_date: z.string().trim().min(8),
  end_date: z.string().trim().nullable().optional(),
  location: z.string().trim().min(3).max(200),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(10).max(8000),
  featured_image: z.string().trim().max(400).nullable().optional(),
  registration_url: z.string().url().nullable().optional().or(z.literal('')),
  department_id: z.number().int().positive().nullable().optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

adminRouter.get('/events', (_req, res) => {
  const db = getDb();
  const events = db.prepare('SELECT * FROM events ORDER BY datetime(start_date) DESC').all();
  res.json({ events });
});

adminRouter.post('/events', (req, res) => {
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event data.' });
    return;
  }
  const d = parsed.data;
  const status = canPublish(req.user!) ? d.status : 'draft';
  const db = getDb();
  const baseSlug = slugify(d.slug || d.title) || `event-${Date.now()}`;
  const slug = db.prepare('SELECT id FROM events WHERE slug = ?').get(baseSlug)
    ? `${baseSlug}-${Date.now().toString(36)}`
    : baseSlug;

  const result = db
    .prepare(
      `INSERT INTO events (title, slug, category, start_date, end_date, location, summary, description, featured_image, registration_url, department_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.title,
      slug,
      d.category,
      d.start_date,
      d.end_date || null,
      d.location,
      d.summary,
      d.description,
      d.featured_image || null,
      d.registration_url || null,
      d.department_id ?? null,
      status
    );

  const created = db.prepare('SELECT * FROM events WHERE id = ?').get(Number(result.lastInsertRowid));
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'event.create',
    entityType: 'event',
    entityId: Number(result.lastInsertRowid),
    details: { title: d.title, status },
    ipAddress: req.ip,
  });
  res.status(201).json({ event: created });
});

adminRouter.put('/events/:id', (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(id) as { id: number; status: string } | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  const parsed = eventSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid event update.' });
    return;
  }
  const d = parsed.data;
  if (!canPublish(req.user!) && d.status !== existing.status && d.status !== 'draft') {
    res.status(403).json({ error: 'Only Publishers and Super Administrators can publish or archive events.' });
    return;
  }

  db.prepare(
    `UPDATE events SET title = ?, slug = ?, category = ?, start_date = ?, end_date = ?, location = ?,
       summary = ?, description = ?, featured_image = ?, registration_url = ?, department_id = ?, status = ?,
       updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    d.title,
    slugify(d.slug || d.title),
    d.category,
    d.start_date,
    d.end_date || null,
    d.location,
    d.summary,
    d.description,
    d.featured_image || null,
    d.registration_url || null,
    d.department_id ?? null,
    d.status,
    id
  );

  const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'event.update',
    entityType: 'event',
    entityId: id,
    details: { title: d.title, status: d.status },
    ipAddress: req.ip,
  });
  res.json({ event: updated });
});

adminRouter.delete('/events/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM events WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'event.delete',
    entityType: 'event',
    entityId: id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Event deleted.' });
});

// ======================== LEADERSHIP CRUD ========================
const leadershipSchema = z.object({
  full_name: z.string().trim().min(3).max(160),
  designation: z.string().trim().min(3).max(160),
  qualifications: z.string().trim().max(240).nullable().optional(),
  bio: z.string().trim().min(10).max(3000),
  welcome_message: z.string().trim().max(8000).nullable().optional(),
  portrait_url: z.string().trim().max(400).nullable().optional(),
  is_director: z.boolean().default(false),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

adminRouter.get('/leadership', (_req, res) => {
  const db = getDb();
  res.json({ leadership: db.prepare('SELECT * FROM leadership ORDER BY is_director DESC, display_order ASC').all() });
});

adminRouter.post('/leadership', requireRoles('super_admin', 'publisher'), (req, res) => {
  const parsed = leadershipSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid leadership profile.' });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO leadership (full_name, designation, qualifications, bio, welcome_message, portrait_url, is_director, display_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.full_name,
      d.designation,
      d.qualifications || null,
      d.bio,
      d.welcome_message || null,
      d.portrait_url || null,
      d.is_director ? 1 : 0,
      d.display_order,
      d.is_active ? 1 : 0
    );
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'leadership.create',
    entityType: 'leadership',
    entityId: Number(result.lastInsertRowid),
    details: { full_name: d.full_name },
    ipAddress: req.ip,
  });
  res.status(201).json({ leader: db.prepare('SELECT * FROM leadership WHERE id = ?').get(Number(result.lastInsertRowid)) });
});

adminRouter.put('/leadership/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = leadershipSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid leadership update.' });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  db.prepare(
    `UPDATE leadership SET full_name = ?, designation = ?, qualifications = ?, bio = ?, welcome_message = ?,
       portrait_url = ?, is_director = ?, display_order = ?, is_active = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    d.full_name,
    d.designation,
    d.qualifications || null,
    d.bio,
    d.welcome_message || null,
    d.portrait_url || null,
    d.is_director ? 1 : 0,
    d.display_order,
    d.is_active ? 1 : 0,
    id
  );
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'leadership.update',
    entityType: 'leadership',
    entityId: id,
    details: { full_name: d.full_name },
    ipAddress: req.ip,
  });
  res.json({ leader: db.prepare('SELECT * FROM leadership WHERE id = ?').get(id) });
});

adminRouter.delete('/leadership/:id', requireRoles('super_admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM leadership WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'leadership.delete',
    entityType: 'leadership',
    entityId: id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Leadership profile removed.' });
});

// ======================== PUBLICATIONS CRUD ========================
const publicationSchema = z.object({
  title: z.string().trim().min(5).max(260),
  authors: z.string().trim().min(3).max(260),
  year: z.number().int().min(1998).max(2100),
  publication_type: z.enum(['Journal Article', 'Conference Paper', 'Research Project', 'Working Paper', 'Book Chapter']),
  department_id: z.number().int().positive().nullable().optional(),
  abstract: z.string().trim().min(15).max(4000),
  external_url: z.string().url().nullable().optional().or(z.literal('')),
  pdf_url: z.string().trim().max(400).nullable().optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
});

adminRouter.get('/publications', (_req, res) => {
  const db = getDb();
  res.json({ publications: db.prepare('SELECT * FROM publications ORDER BY year DESC, id DESC').all() });
});

adminRouter.post('/publications', (req, res) => {
  const parsed = publicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid publication.' });
    return;
  }
  const d = parsed.data;
  const status = canPublish(req.user!) ? d.status : 'draft';
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO publications (title, authors, year, publication_type, department_id, abstract, external_url, pdf_url, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.title,
      d.authors,
      d.year,
      d.publication_type,
      d.department_id ?? null,
      d.abstract,
      d.external_url || null,
      d.pdf_url || null,
      status
    );
  res.status(201).json({ publication: db.prepare('SELECT * FROM publications WHERE id = ?').get(Number(result.lastInsertRowid)) });
});

adminRouter.delete('/publications/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM publications WHERE id = ?').run(Number(req.params.id));
  res.json({ message: 'Publication removed.' });
});

// ======================== MEDIA LIBRARY & SECURE UPLOADS ========================
adminRouter.get('/media', (_req, res) => {
  const db = getDb();
  const assets = db.prepare('SELECT * FROM media_assets ORDER BY id DESC').all();
  res.json({ media: assets });
});

adminRouter.post('/media/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'No file uploaded.' });
    return;
  }

  const check = validateFileMagicBytes(req.file.buffer, 'both');
  if (!check.valid || !check.detectedMime || !check.extension) {
    res.status(400).json({ error: 'Unsupported or invalid file signature. Allowed formats: PNG, JPEG, WebP, PDF.' });
    return;
  }

  if (check.detectedMime.startsWith('image/') && req.file.size > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Images must be 5 MB or smaller.' });
    return;
  }

  fs.mkdirSync(config.uploadsDir, { recursive: true });
  const randomName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${check.extension}`;
  const fullPath = path.join(config.uploadsDir, randomName);
  fs.writeFileSync(fullPath, req.file.buffer);

  const altText = typeof req.body?.alt_text === 'string' ? req.body.alt_text.trim().slice(0, 220) : '';
  const url = `/uploads/${randomName}`;

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO media_assets (filename, original_name, mime_type, size_bytes, url, alt_text, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(randomName, req.file.originalname.slice(0, 180), check.detectedMime, req.file.size, url, altText, req.user!.id);

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'media.upload',
    entityType: 'media_asset',
    entityId: Number(result.lastInsertRowid),
    details: { filename: randomName, mime: check.detectedMime, size: req.file.size },
    ipAddress: req.ip,
  });

  res.status(201).json({
    asset: db.prepare('SELECT * FROM media_assets WHERE id = ?').get(Number(result.lastInsertRowid)),
  });
});

adminRouter.delete('/media/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const asset = db.prepare('SELECT * FROM media_assets WHERE id = ?').get(id) as
    | { id: number; filename: string; url: string }
    | undefined;
  if (!asset) {
    res.status(404).json({ error: 'Media asset not found.' });
    return;
  }
  if (asset.url.startsWith('/uploads/')) {
    const filePath = path.join(config.uploadsDir, path.basename(asset.filename));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  db.prepare('DELETE FROM media_assets WHERE id = ?').run(id);
  res.json({ message: 'Media asset removed.' });
});

// ======================== SITE SETTINGS (SUPER ADMIN) ========================
adminRouter.get('/settings', requireRoles('super_admin', 'publisher'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_json, updated_at FROM site_settings').all() as Array<{
    key: string;
    value_json: string;
    updated_at: string;
  }>;
  const settings: Record<string, unknown> = {};
  for (const r of rows) {
    try {
      settings[r.key] = JSON.parse(r.value_json);
    } catch {
      settings[r.key] = r.value_json;
    }
  }
  res.json({ settings });
});

adminRouter.put('/settings/:key', requireRoles('super_admin', 'publisher'), (req, res) => {
  const key = String(req.params.key);
  if (!['institution', 'hero_slides', 'external_services', 'homepage_content'].includes(key)) {
    res.status(400).json({ error: 'Invalid settings key.' });
    return;
  }
  if (key !== 'homepage_content' && req.user!.role !== 'super_admin') {
    res.status(403).json({ error: 'Only Super Administrators can update core institutional settings.' });
    return;
  }
  const db = getDb();
  const serialized = JSON.stringify(req.body.value);
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at, updated_by)
     VALUES (?, ?, datetime('now'), ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now'), updated_by = excluded.updated_by`
  ).run(key, serialized, req.user!.id);

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'settings.update',
    entityType: 'site_settings',
    entityId: key,
    ipAddress: req.ip,
  });
  res.json({ message: 'Settings saved.' });
});

// ======================== CRM & INQUIRIES MANAGEMENT ========================
const crmUpdateSchema = z.object({
  status: z.enum(['new', 'in_progress', 'read', 'responded', 'enrolled', 'archived']).optional(),
  priority: z.enum(['normal', 'high', 'urgent']).optional(),
  assigned_to: z.string().trim().max(120).nullable().optional(),
  admin_notes: z.string().trim().max(4000).optional(),
});

adminRouter.get('/submissions', requireRoles('super_admin', 'publisher'), (req, res) => {
  const db = getDb();
  const source = typeof req.query.source === 'string' ? req.query.source.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

  const conditions: string[] = ['1=1'];
  const params: Array<string | number> = [];

  if (source && source !== 'all') {
    conditions.push('source = ?');
    params.push(source);
  }
  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (q) {
    const like = `%${q}%`;
    conditions.push(
      `(full_name LIKE ? OR email LIKE ? OR COALESCE(phone, '') LIKE ? OR subject LIKE ? OR department LIKE ? OR COALESCE(programme_interest, '') LIKE ? OR message LIKE ?)`
    );
    params.push(like, like, like, like, like, like, like);
  }

  const submissions = db
    .prepare(
      `SELECT * FROM contact_submissions
       WHERE ${conditions.join(' AND ')}
       ORDER BY CASE status WHEN 'new' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END ASC, id DESC
       LIMIT 250`
    )
    .all(...params);

  const summary = {
    total: (db.prepare('SELECT COUNT(*) AS c FROM contact_submissions').get() as { c: number }).c,
    unread: (db.prepare(`SELECT COUNT(*) AS c FROM contact_submissions WHERE status = 'new'`).get() as { c: number }).c,
    admissionsGuidance: (
      db.prepare(`SELECT COUNT(*) AS c FROM contact_submissions WHERE source = 'admissions_guidance'`).get() as { c: number }
    ).c,
    contactPage: (
      db.prepare(`SELECT COUNT(*) AS c FROM contact_submissions WHERE source = 'contact_page'`).get() as { c: number }
    ).c,
    responded: (
      db.prepare(`SELECT COUNT(*) AS c FROM contact_submissions WHERE status IN ('responded', 'enrolled')`).get() as { c: number }
    ).c,
  };

  res.json({ submissions, summary });
});

adminRouter.patch('/submissions/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = crmUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid CRM update.' });
    return;
  }

  const db = getDb();
  const existing = db.prepare('SELECT * FROM contact_submissions WHERE id = ?').get(id) as
    | {
        id: number;
        status: string;
        priority: string;
        assigned_to: string | null;
        admin_notes: string;
        responded_at: string | null;
      }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Submission not found.' });
    return;
  }

  const nextStatus = parsed.data.status ?? existing.status;
  const nextPriority = parsed.data.priority ?? existing.priority ?? 'normal';
  const nextAssigned = parsed.data.assigned_to !== undefined ? parsed.data.assigned_to : existing.assigned_to;
  const nextNotes = parsed.data.admin_notes !== undefined ? parsed.data.admin_notes : existing.admin_notes;
  const nextRespondedAt =
    ['responded', 'enrolled'].includes(nextStatus) && !existing.responded_at
      ? new Date().toISOString()
      : existing.responded_at;

  db.prepare(
    `UPDATE contact_submissions
     SET status = ?, priority = ?, assigned_to = ?, admin_notes = ?, responded_at = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(nextStatus, nextPriority, nextAssigned || null, nextNotes || '', nextRespondedAt, id);

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'crm.submission_update',
    entityType: 'contact_submission',
    entityId: id,
    details: { status: nextStatus, priority: nextPriority, assigned_to: nextAssigned },
    ipAddress: req.ip,
  });

  res.json({
    message: 'CRM lead updated.',
    submission: db.prepare('SELECT * FROM contact_submissions WHERE id = ?').get(id),
  });
});

adminRouter.delete('/submissions/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM contact_submissions WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'crm.submission_delete',
    entityType: 'contact_submission',
    entityId: id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Inquiry removed from CRM.' });
});

// ======================== DEPARTMENTS & HODs CRUD ========================
const departmentSchema = z.object({
  name: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(140).optional(),
  faculty: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).default(''),
  head_name: z.string().trim().max(140).nullable().optional(),
  contact_phone: z.string().trim().max(60).default(''),
  contact_email: z.string().trim().max(160).default(''),
  display_order: z.number().int().default(10),
});

adminRouter.get('/departments', requireRoles('super_admin', 'publisher'), (_req, res) => {
  const db = getDb();
  const departments = db
    .prepare('SELECT * FROM departments ORDER BY display_order ASC, name ASC')
    .all();
  res.json({ departments });
});

adminRouter.post('/departments', requireRoles('super_admin', 'publisher'), (req, res) => {
  const parsed = departmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid department details.' });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const baseSlug = slugify(d.slug || d.name) || `dept-${Date.now()}`;
  const exists = db.prepare('SELECT id FROM departments WHERE slug = ?').get(baseSlug);
  const finalSlug = exists ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const result = db
    .prepare(
      `INSERT INTO departments (name, slug, faculty, description, head_name, contact_phone, contact_email, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.name,
      finalSlug,
      d.faculty,
      d.description || '',
      d.head_name || null,
      d.contact_phone || '',
      d.contact_email || '',
      d.display_order
    );

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'department.create',
    entityType: 'department',
    entityId: Number(result.lastInsertRowid),
    details: { name: d.name, head_name: d.head_name, contact_phone: d.contact_phone },
    ipAddress: req.ip,
  });

  res.status(201).json({
    department: db.prepare('SELECT * FROM departments WHERE id = ?').get(Number(result.lastInsertRowid)),
  });
});

adminRouter.put('/departments/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = departmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid department update.' });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const existing = db.prepare('SELECT id, slug FROM departments WHERE id = ?').get(id) as
    | { id: number; slug: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Department not found.' });
    return;
  }

  db.prepare(
    `UPDATE departments
     SET name = ?, faculty = ?, description = ?, head_name = ?, contact_phone = ?, contact_email = ?, display_order = ?
     WHERE id = ?`
  ).run(
    d.name,
    d.faculty,
    d.description || '',
    d.head_name || null,
    d.contact_phone || '',
    d.contact_email || '',
    d.display_order,
    id
  );

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'department.update',
    entityType: 'department',
    entityId: id,
    details: { name: d.name, head_name: d.head_name, contact_phone: d.contact_phone },
    ipAddress: req.ip,
  });

  res.json({
    department: db.prepare('SELECT * FROM departments WHERE id = ?').get(id),
  });
});

adminRouter.delete('/departments/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM departments WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'department.delete',
    entityType: 'department',
    entityId: id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Department deleted.' });
});

// ======================== DOCUMENTS CRUD ========================
const documentSchema = z.object({
  title: z.string().trim().min(3).max(200),
  category: z.enum(['admissions', 'academics', 'fees', 'governance', 'forms']),
  academic_year: z.string().trim().min(4).max(30).default('2026/2027'),
  description: z.string().trim().max(500).nullable().optional(),
  file_url: z.string().trim().min(2).max(500),
  is_external: z.boolean().default(false),
  is_active: z.boolean().default(true),
  display_order: z.number().int().default(0),
});

adminRouter.get('/documents', requireRoles('super_admin', 'publisher'), (_req, res) => {
  const db = getDb();
  res.json({ documents: db.prepare('SELECT * FROM documents ORDER BY display_order ASC, id DESC').all() });
});

adminRouter.post('/documents', requireRoles('super_admin', 'publisher'), (req, res) => {
  const parsed = documentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid document details.' });
    return;
  }
  const d = parsed.data;
  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO documents (title, category, academic_year, description, file_url, is_external, is_active, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      d.title,
      d.category,
      d.academic_year,
      d.description || null,
      d.file_url,
      d.is_external || d.file_url.startsWith('http') ? 1 : 0,
      d.is_active ? 1 : 0,
      d.display_order
    );
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'document.create',
    entityType: 'document',
    entityId: Number(result.lastInsertRowid),
    details: { title: d.title },
    ipAddress: req.ip,
  });
  res.status(201).json({
    document: db.prepare('SELECT * FROM documents WHERE id = ?').get(Number(result.lastInsertRowid)),
  });
});

adminRouter.delete('/documents/:id', requireRoles('super_admin', 'publisher'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  db.prepare('DELETE FROM documents WHERE id = ?').run(id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'document.delete',
    entityType: 'document',
    entityId: id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Document deleted.' });
});

// ======================== USER & RBAC MANAGEMENT (SUPER ADMIN) ========================
const createUserSchema = z.object({
  email: z.string().trim().email().max(160),
  full_name: z.string().trim().min(2).max(120),
  password: z.string().min(12).max(128),
  role: z.enum(['super_admin', 'publisher', 'content_editor', 'department_editor']),
  department_id: z.number().int().positive().nullable().optional(),
});

adminRouter.get('/users', requireRoles('super_admin'), (_req, res) => {
  const db = getDb();
  const users = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.role, u.department_id, u.is_active, u.totp_enabled, u.last_login_at, u.created_at,
              d.name AS department_name
       FROM users u
       LEFT JOIN departments d ON d.id = u.department_id
       ORDER BY u.id ASC`
    )
    .all();
  res.json({ users });
});

adminRouter.post('/users', requireRoles('super_admin'), (req, res) => {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid user payload.' });
    return;
  }
  const strength = validatePasswordStrength(parsed.data.password);
  if (!strength.valid) {
    res.status(400).json({ error: strength.message });
    return;
  }
  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    res.status(409).json({ error: 'A user with this email already exists.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO users (email, full_name, password_hash, role, department_id, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`
    )
    .run(
      email,
      parsed.data.full_name,
      hashPassword(parsed.data.password),
      parsed.data.role,
      parsed.data.department_id ?? null
    );

  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'user.create',
    entityType: 'user',
    entityId: Number(result.lastInsertRowid),
    details: { email, role: parsed.data.role },
    ipAddress: req.ip,
  });

  res.status(201).json({
    user: db
      .prepare('SELECT id, email, full_name, role, department_id, is_active, created_at FROM users WHERE id = ?')
      .get(Number(result.lastInsertRowid)),
  });
});

adminRouter.patch('/users/:id', requireRoles('super_admin'), (req, res) => {
  const id = Number(req.params.id);
  const db = getDb();
  const target = db.prepare('SELECT id, role FROM users WHERE id = ?').get(id) as { id: number; role: string } | undefined;
  if (!target) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  if (id === req.user!.id && req.body?.is_active === false) {
    res.status(400).json({ error: 'You cannot deactivate your own active Super Administrator account.' });
    return;
  }

  const role = ['super_admin', 'publisher', 'content_editor', 'department_editor'].includes(req.body?.role)
    ? req.body.role
    : target.role;
  const isActive = typeof req.body?.is_active === 'boolean' ? (req.body.is_active ? 1 : 0) : 1;
  const departmentId = req.body?.department_id !== undefined ? req.body.department_id : null;

  db.prepare(`UPDATE users SET role = ?, is_active = ?, department_id = ?, updated_at = datetime('now') WHERE id = ?`).run(
    role,
    isActive,
    departmentId,
    id
  );
  if (!isActive) {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
  }
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'user.update',
    entityType: 'user',
    entityId: id,
    details: { role, isActive },
    ipAddress: req.ip,
  });
  res.json({ message: 'User updated.' });
});

// ======================== AUDIT LOGS (SUPER ADMIN) ========================
adminRouter.get('/audit-logs', requireRoles('super_admin'), (_req, res) => {
  const db = getDb();
  const logs = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 150').all();
  res.json({ logs });
});
