import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection.js';
import { hashIp } from '../security/crypto.js';
import { publicFormRateLimiter } from '../middleware/security.js';

export const publicRouter = Router();

function promoteScheduledArticles() {
  const db = getDb();
  db.prepare(
    `UPDATE news_articles
     SET status = 'published', published_at = COALESCE(scheduled_for, datetime('now')), updated_at = datetime('now')
     WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND datetime(scheduled_for) <= datetime('now')`
  ).run();
}

publicRouter.get('/site', (_req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_json FROM site_settings').all() as Array<{
    key: string;
    value_json: string;
  }>;
  const settings: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      settings[row.key] = JSON.parse(row.value_json);
    } catch {
      settings[row.key] = row.value_json;
    }
  }

  const director = db
    .prepare('SELECT * FROM leadership WHERE is_director = 1 AND is_active = 1 ORDER BY display_order ASC LIMIT 1')
    .get();
  const departments = db.prepare('SELECT * FROM departments ORDER BY display_order ASC, name ASC').all();
  const documents = db
    .prepare('SELECT * FROM documents WHERE is_active = 1 ORDER BY display_order ASC, id ASC')
    .all();

  res.json({
    settings,
    director: director || null,
    departments,
    documents,
  });
});

publicRouter.get('/programmes', (req, res) => {
  const db = getDb();
  const level = typeof req.query.level === 'string' ? req.query.level.trim() : '';
  const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const featured = req.query.featured === 'true';

  const conditions = [`p.status = 'published'`];
  const params: Array<string | number> = [];

  if (level && ['certificate', 'diploma', 'undergraduate', 'postgraduate'].includes(level)) {
    conditions.push('p.level = ?');
    params.push(level);
  }
  if (department) {
    conditions.push('d.slug = ?');
    params.push(department);
  }
  if (featured) {
    conditions.push('p.is_featured = 1');
  }
  if (q) {
    conditions.push('(p.title LIKE ? OR p.code LIKE ? OR COALESCE(p.tcu_code, \'\') LIKE ? OR p.summary LIKE ? OR p.overview LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like, like, like);
  }

  const sql = `
    SELECT p.*, d.name AS department_name, d.slug AS department_slug, d.faculty AS faculty_name
    FROM programmes p
    LEFT JOIN departments d ON d.id = p.department_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY p.display_order ASC, p.title ASC
  `;
  const items = db.prepare(sql).all(...params);
  res.json({ programmes: items });
});

publicRouter.get('/programmes/:slug', (req, res) => {
  const db = getDb();
  const item = db
    .prepare(
      `SELECT p.*, d.name AS department_name, d.slug AS department_slug, d.faculty AS faculty_name,
              d.contact_email AS department_email, d.contact_phone AS department_phone
       FROM programmes p
       LEFT JOIN departments d ON d.id = p.department_id
       WHERE p.slug = ? AND p.status = 'published'`
    )
    .get(req.params.slug);

  if (!item) {
    res.status(404).json({ error: 'Academic programme not found.' });
    return;
  }
  res.json({ programme: item });
});

publicRouter.get('/news', (req, res) => {
  promoteScheduledArticles();
  const db = getDb();
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const limit = Math.min(Math.max(Number(req.query.limit) || 24, 1), 50);

  const conditions = [`n.status = 'published'`];
  const params: Array<string | number> = [];

  if (category && category !== 'All') {
    conditions.push('n.category = ?');
    params.push(category);
  }
  if (q) {
    conditions.push('(n.title LIKE ? OR n.excerpt LIKE ? OR n.content LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  params.push(limit);
  const articles = db
    .prepare(
      `SELECT n.id, n.title, n.slug, n.category, n.excerpt, n.featured_image,
              n.author_name, n.published_at, n.seo_title, n.seo_description,
              d.name AS department_name
       FROM news_articles n
       LEFT JOIN departments d ON d.id = n.department_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY datetime(COALESCE(n.published_at, n.created_at)) DESC
       LIMIT ?`
    )
    .all(...params);

  res.json({ articles });
});

publicRouter.get('/news/:slug', (req, res) => {
  promoteScheduledArticles();
  const db = getDb();
  const article = db
    .prepare(
      `SELECT n.*, d.name AS department_name
       FROM news_articles n
       LEFT JOIN departments d ON d.id = n.department_id
       WHERE n.slug = ? AND n.status = 'published'`
    )
    .get(req.params.slug);

  if (!article) {
    res.status(404).json({ error: 'Article not found.' });
    return;
  }
  res.json({ article });
});

publicRouter.get('/events', (req, res) => {
  const db = getDb();
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
  const upcomingOnly = req.query.upcoming === 'true';

  const sql = upcomingOnly
    ? `SELECT e.*, d.name AS department_name
       FROM events e
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE e.status = 'published' AND datetime(COALESCE(e.end_date, e.start_date)) >= datetime('now', '-1 day')
       ORDER BY datetime(e.start_date) ASC
       LIMIT ?`
    : `SELECT e.*, d.name AS department_name
       FROM events e
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE e.status = 'published'
       ORDER BY datetime(e.start_date) DESC
       LIMIT ?`;

  const events = db.prepare(sql).all(limit);
  res.json({ events });
});

publicRouter.get('/events/:slug', (req, res) => {
  const db = getDb();
  const event = db
    .prepare(
      `SELECT e.*, d.name AS department_name
       FROM events e
       LEFT JOIN departments d ON d.id = e.department_id
       WHERE e.slug = ? AND e.status = 'published'`
    )
    .get(req.params.slug);

  if (!event) {
    res.status(404).json({ error: 'Event not found.' });
    return;
  }
  res.json({ event });
});

publicRouter.get('/leadership', (_req, res) => {
  const db = getDb();
  const leaders = db
    .prepare('SELECT * FROM leadership WHERE is_active = 1 ORDER BY is_director DESC, display_order ASC')
    .all();
  res.json({ leadership: leaders });
});

publicRouter.get('/publications', (req, res) => {
  const db = getDb();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const type = typeof req.query.type === 'string' ? req.query.type.trim() : '';

  const conditions = [`p.status = 'published'`];
  const params: Array<string | number> = [];

  if (type && type !== 'All') {
    conditions.push('p.publication_type = ?');
    params.push(type);
  }
  if (q) {
    conditions.push('(p.title LIKE ? OR p.authors LIKE ? OR p.abstract LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }

  const publications = db
    .prepare(
      `SELECT p.*, d.name AS department_name
       FROM publications p
       LEFT JOIN departments d ON d.id = p.department_id
       WHERE ${conditions.join(' AND ')}
       ORDER BY p.year DESC, p.created_at DESC`
    )
    .all(...params);

  res.json({ publications });
});

publicRouter.get('/search', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (q.length < 2) {
    res.json({ query: q, programmes: [], news: [], events: [], documents: [], publications: [] });
    return;
  }

  promoteScheduledArticles();
  const db = getDb();
  const like = `%${q}%`;

  const programmes = db
    .prepare(
      `SELECT id, code, tcu_code, title, slug, level, duration, summary
       FROM programmes
       WHERE status = 'published' AND (title LIKE ? OR code LIKE ? OR COALESCE(tcu_code, '') LIKE ? OR summary LIKE ? OR overview LIKE ?)
       ORDER BY display_order ASC LIMIT 12`
    )
    .all(like, like, like, like, like);

  const news = db
    .prepare(
      `SELECT id, title, slug, category, excerpt, published_at
       FROM news_articles
       WHERE status = 'published' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)
       ORDER BY datetime(COALESCE(published_at, created_at)) DESC LIMIT 12`
    )
    .all(like, like, like);

  const events = db
    .prepare(
      `SELECT id, title, slug, category, start_date, location, summary
       FROM events
       WHERE status = 'published' AND (title LIKE ? OR summary LIKE ? OR location LIKE ?)
       ORDER BY datetime(start_date) DESC LIMIT 8`
    )
    .all(like, like, like);

  const documents = db
    .prepare(
      `SELECT id, title, category, academic_year, description, file_url, is_external
       FROM documents
       WHERE is_active = 1 AND (title LIKE ? OR COALESCE(description, '') LIKE ?)
       ORDER BY display_order ASC LIMIT 8`
    )
    .all(like, like);

  const publications = db
    .prepare(
      `SELECT id, title, authors, year, publication_type, abstract
       FROM publications
       WHERE status = 'published' AND (title LIKE ? OR authors LIKE ? OR abstract LIKE ?)
       ORDER BY year DESC LIMIT 8`
    )
    .all(like, like, like);

  res.json({ query: q, programmes, news, events, documents, publications });
});

const contactSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  subject: z.string().trim().min(3, 'Please provide a clear subject.').max(180),
  department: z.string().trim().min(2).max(100).default('General Enquiries'),
  programme_interest: z.string().trim().max(160).optional().or(z.literal('')),
  source: z
    .enum(['admissions_guidance', 'contact_page', 'programme_inquiry', 'eligibility_checker'])
    .optional()
    .default('contact_page'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
  website: z.string().max(200).optional(), // Honeypot anti-spam field
});

publicRouter.post('/contact', publicFormRateLimiter, (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid form input.' });
    return;
  }

  // Silently accept & drop bot honeypot submissions
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Thank you. Your inquiry has been received.' });
    return;
  }

  const db = getDb();
  const result = db
    .prepare(
      `INSERT INTO contact_submissions (full_name, email, phone, subject, department, programme_interest, source, message, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      parsed.data.full_name,
      parsed.data.email.toLowerCase(),
      parsed.data.phone || null,
      parsed.data.subject,
      parsed.data.department,
      parsed.data.programme_interest || null,
      parsed.data.source || 'contact_page',
      parsed.data.message,
      hashIp(req.ip || '')
    );

  res.status(201).json({
    submissionId: Number(result.lastInsertRowid),
    message: 'Thank you for contacting SAUT Arusha Centre. Our Admissions & CRM team has received your inquiry and will respond promptly.',
  });
});

const newsletterSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  consent_given: z.literal(true, {
    errorMap: () => ({ message: 'Explicit consent is required to subscribe to institutional updates.' }),
  }),
  website: z.string().max(200).optional(), // Honeypot
});

publicRouter.post('/newsletter', publicFormRateLimiter, (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid subscription request.' });
    return;
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Thank you for subscribing to SAUT Arusha updates.' });
    return;
  }

  const db = getDb();
  const normalizedEmail = parsed.data.email.toLowerCase();
  const existing = db
    .prepare('SELECT id, status FROM newsletter_subscribers WHERE email = ?')
    .get(normalizedEmail) as { id: number; status: string } | undefined;

  if (existing) {
    db.prepare(`UPDATE newsletter_subscribers SET status = 'active', consent_given = 1 WHERE id = ?`).run(existing.id);
  } else {
    db.prepare(
      `INSERT INTO newsletter_subscribers (email, consent_given, status) VALUES (?, 1, 'active')`
    ).run(normalizedEmail);
  }

  res.status(201).json({
    message: 'You are subscribed to official SAUT Arusha Centre news and admissions updates.',
  });
});
