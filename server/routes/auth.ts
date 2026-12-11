import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/connection.js';
import {
  generateOpaqueToken,
  generateTotpSecret,
  hashPassword,
  hashToken,
  signServerlessSession,
  validatePasswordStrength,
  verifyPassword,
  verifyTotp,
} from '../security/crypto.js';
import { requireAuth } from '../middleware/auth.js';
import { loginRateLimiter, recordAuditLog } from '../middleware/security.js';

export const authRouter = Router();

function ensureEnvAdminSeeded() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  const adminName = (process.env.ADMIN_NAME || 'SAUT Arusha Web Administrator').trim();
  if (!adminEmail || adminPassword.length < 12) return;

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
  if (!existing) {
    db.prepare(
      `INSERT INTO users (email, full_name, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`
    ).run(adminEmail, adminName, hashPassword(adminPassword));
  }
}

authRouter.get('/setup-status', (_req, res) => {
  ensureEnvAdminSeeded();
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  res.json({ needsSetup: row.cnt === 0 });
});

const bootstrapSchema = z.object({
  email: z.string().trim().email().max(160),
  full_name: z.string().trim().min(2).max(120),
  password: z.string().min(12).max(128),
});

authRouter.post('/bootstrap', loginRateLimiter, (req, res) => {
  const db = getDb();
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  if (countRow.cnt > 0) {
    res.status(403).json({ error: 'Initial administrator setup has already been completed.' });
    return;
  }

  const parsed = bootstrapSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid setup fields.' });
    return;
  }

  const strength = validatePasswordStrength(parsed.data.password);
  if (!strength.valid) {
    res.status(400).json({ error: strength.message });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const hash = hashPassword(parsed.data.password);
  const result = db
    .prepare(
      `INSERT INTO users (email, full_name, password_hash, role, is_active)
       VALUES (?, ?, ?, 'super_admin', 1)`
    )
    .run(email, parsed.data.full_name, hash);

  recordAuditLog({
    userId: Number(result.lastInsertRowid),
    userEmail: email,
    action: 'auth.bootstrap_admin',
    entityType: 'user',
    entityId: Number(result.lastInsertRowid),
    ipAddress: req.ip,
  });

  res.status(201).json({ message: 'Super Administrator created. Please sign in.' });
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
  totpCode: z.string().trim().optional(),
});

authRouter.post('/login', loginRateLimiter, (req, res) => {
  ensureEnvAdminSeeded();
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please enter a valid email and password.' });
    return;
  }

  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  const user = db
    .prepare(
      `SELECT id, email, full_name, password_hash, role, department_id, is_active, totp_secret, totp_enabled
       FROM users WHERE email = ?`
    )
    .get(email) as
    | {
        id: number;
        email: string;
        full_name: string;
        password_hash: string;
        role: string;
        department_id: number | null;
        is_active: number;
        totp_secret: string | null;
        totp_enabled: number;
      }
    | undefined;

  if (!user || !user.is_active || !verifyPassword(parsed.data.password, user.password_hash)) {
    recordAuditLog({
      userEmail: email,
      action: 'auth.login_failed',
      entityType: 'session',
      ipAddress: req.ip,
    });
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  if (user.totp_enabled && user.totp_secret) {
    if (!parsed.data.totpCode) {
      res.status(200).json({ mfaRequired: true });
      return;
    }
    if (!verifyTotp(user.totp_secret, parsed.data.totpCode)) {
      res.status(401).json({ error: 'Invalid 6-digit authenticator code.' });
      return;
    }
  }

  // Purge expired sessions
  db.prepare(`DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')`).run();

  const csrfToken = generateOpaqueToken(24);
  const expiresMs = Date.now() + config.sessionTtlHours * 3600 * 1000;
  const expiresAt = new Date(expiresMs).toISOString();
  const rawToken = config.isServerless
    ? signServerlessSession({
        uid: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role as 'super_admin' | 'publisher' | 'content_editor' | 'department_editor',
        department_id: user.department_id,
        totp_enabled: user.totp_enabled,
        csrf: csrfToken,
        exp: expiresMs,
      })
    : generateOpaqueToken(32);

  db.prepare(
    `INSERT INTO sessions (user_id, token_hash, csrf_token, ip_address, user_agent, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(user.id, hashToken(rawToken), csrfToken, req.ip || null, (req.headers['user-agent'] || '').slice(0, 240), expiresAt);

  db.prepare(`UPDATE users SET last_login_at = datetime('now') WHERE id = ?`).run(user.id);

  res.cookie(config.cookieName, rawToken, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: config.sessionTtlHours * 3600 * 1000,
  });

  recordAuditLog({
    userId: user.id,
    userEmail: user.email,
    action: 'auth.login_success',
    entityType: 'session',
    ipAddress: req.ip,
  });

  res.json({
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      department_id: user.department_id,
      totp_enabled: Boolean(user.totp_enabled),
    },
    csrfToken,
  });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({
    user: {
      ...req.user,
      totp_enabled: Boolean(req.user?.totp_enabled),
    },
    csrfToken: req.csrfToken,
  });
});

authRouter.post('/logout', requireAuth, (req, res) => {
  const db = getDb();
  if (req.sessionId) {
    db.prepare('DELETE FROM sessions WHERE id = ?').run(req.sessionId);
  }
  res.clearCookie(config.cookieName, { path: '/' });
  recordAuditLog({
    userId: req.user?.id,
    userEmail: req.user?.email,
    action: 'auth.logout',
    entityType: 'session',
    ipAddress: req.ip,
  });
  res.json({ message: 'Signed out successfully.' });
});

const resetRequestSchema = z.object({
  email: z.string().trim().email().max(160),
});

authRouter.post('/password-reset/request', loginRateLimiter, (req, res) => {
  const parsed = resetRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  const user = db.prepare('SELECT id, email FROM users WHERE email = ? AND is_active = 1').get(email) as
    | { id: number; email: string }
    | undefined;

  let devPreviewToken: string | undefined;
  if (user) {
    const rawReset = generateOpaqueToken(24);
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    db.prepare('UPDATE users SET reset_token_hash = ?, reset_token_expires = ? WHERE id = ?').run(
      hashToken(rawReset),
      expires,
      user.id
    );
    recordAuditLog({
      userId: user.id,
      userEmail: user.email,
      action: 'auth.password_reset_requested',
      entityType: 'user',
      entityId: user.id,
      ipAddress: req.ip,
    });
    if (!config.isProd) {
      devPreviewToken = rawReset;
    }
  }

  // Always return a generic message to prevent email enumeration
  res.json({
    message: 'If an active administrator account matches that email, password reset instructions have been generated.',
    ...(devPreviewToken ? { devResetToken: devPreviewToken } : {}),
  });
});

const resetConfirmSchema = z.object({
  email: z.string().trim().email().max(160),
  token: z.string().trim().min(10).max(200),
  newPassword: z.string().min(12).max(128),
});

authRouter.post('/password-reset/confirm', loginRateLimiter, (req, res) => {
  const parsed = resetConfirmSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid password reset submission.' });
    return;
  }

  const strength = validatePasswordStrength(parsed.data.newPassword);
  if (!strength.valid) {
    res.status(400).json({ error: strength.message });
    return;
  }

  const db = getDb();
  const email = parsed.data.email.toLowerCase();
  const user = db
    .prepare('SELECT id, email, reset_token_hash, reset_token_expires FROM users WHERE email = ? AND is_active = 1')
    .get(email) as
    | { id: number; email: string; reset_token_hash: string | null; reset_token_expires: string | null }
    | undefined;

  if (
    !user ||
    !user.reset_token_hash ||
    !user.reset_token_expires ||
    new Date(user.reset_token_expires).getTime() <= Date.now() ||
    hashToken(parsed.data.token) !== user.reset_token_hash
  ) {
    res.status(400).json({ error: 'Reset token is invalid or has expired.' });
    return;
  }

  db.prepare(
    `UPDATE users
     SET password_hash = ?, reset_token_hash = NULL, reset_token_expires = NULL, updated_at = datetime('now')
     WHERE id = ?`
  ).run(hashPassword(parsed.data.newPassword), user.id);

  // Revoke all existing sessions on password change
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id);

  recordAuditLog({
    userId: user.id,
    userEmail: user.email,
    action: 'auth.password_reset_completed',
    entityType: 'user',
    entityId: user.id,
    ipAddress: req.ip,
  });

  res.json({ message: 'Password updated successfully. You may now sign in with your new password.' });
});

authRouter.post('/mfa/setup', requireAuth, (req, res) => {
  const db = getDb();
  const secret = generateTotpSecret();
  db.prepare('UPDATE users SET totp_secret = ?, totp_enabled = 0 WHERE id = ?').run(secret, req.user!.id);
  const issuer = encodeURIComponent('SAUT Arusha CMS');
  const label = encodeURIComponent(req.user!.email);
  const otpauthUri = `otpauth://totp/${issuer}:${label}?secret=${secret}&issuer=${issuer}`;
  res.json({ secret, otpauthUri });
});

authRouter.post('/mfa/enable', requireAuth, (req, res) => {
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const db = getDb();
  const row = db.prepare('SELECT totp_secret FROM users WHERE id = ?').get(req.user!.id) as
    | { totp_secret: string | null }
    | undefined;

  if (!row?.totp_secret || !verifyTotp(row.totp_secret, code)) {
    res.status(400).json({ error: 'Invalid verification code. Please check your authenticator app.' });
    return;
  }

  db.prepare('UPDATE users SET totp_enabled = 1 WHERE id = ?').run(req.user!.id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'auth.mfa_enabled',
    entityType: 'user',
    entityId: req.user!.id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Multi-factor authentication enabled.' });
});

authRouter.post('/mfa/disable', requireAuth, (req, res) => {
  const db = getDb();
  db.prepare('UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?').run(req.user!.id);
  recordAuditLog({
    userId: req.user!.id,
    userEmail: req.user!.email,
    action: 'auth.mfa_disabled',
    entityType: 'user',
    entityId: req.user!.id,
    ipAddress: req.ip,
  });
  res.json({ message: 'Multi-factor authentication disabled.' });
});
