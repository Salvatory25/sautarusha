import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import { getDb } from '../db/connection.js';
import { hashToken, verifyServerlessSession } from '../security/crypto.js';

export type UserRole = 'super_admin' | 'publisher' | 'content_editor' | 'department_editor';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  department_id: number | null;
  totp_enabled: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      csrfToken?: string;
      sessionId?: number;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const rawToken = req.cookies?.[config.cookieName];
  if (!rawToken || typeof rawToken !== 'string') {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const db = getDb();
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT s.id as session_id, s.csrf_token, s.expires_at,
              u.id, u.email, u.full_name, u.role, u.department_id, u.is_active, u.totp_enabled
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as
    | {
        session_id: number;
        csrf_token: string;
        expires_at: string;
        id: number;
        email: string;
        full_name: string;
        role: UserRole;
        department_id: number | null;
        is_active: number;
        totp_enabled: number;
      }
    | undefined;

  if (!row || !row.is_active || new Date(row.expires_at).getTime() <= Date.now()) {
    if (!row && config.isServerless) {
      const stateless = verifyServerlessSession(rawToken);
      if (stateless) {
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
          const providedCsrf = req.headers['x-csrf-token'];
          if (!providedCsrf || providedCsrf !== stateless.csrf) {
            res.status(403).json({ error: 'Invalid or missing CSRF token.' });
            return;
          }
        }
        req.user = {
          id: stateless.uid,
          email: stateless.email,
          full_name: stateless.full_name,
          role: stateless.role,
          department_id: stateless.department_id,
          totp_enabled: stateless.totp_enabled,
        };
        req.csrfToken = stateless.csrf;
        next();
        return;
      }
    }
    if (row) {
      db.prepare('DELETE FROM sessions WHERE id = ?').run(row.session_id);
    }
    res.clearCookie(config.cookieName, { path: '/' });
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  // Enforce CSRF header on all state-changing CMS requests
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const providedCsrf = req.headers['x-csrf-token'];
    if (!providedCsrf || providedCsrf !== row.csrf_token) {
      res.status(403).json({ error: 'Invalid or missing CSRF token.' });
      return;
    }
  }

  req.user = {
    id: row.id,
    email: row.email,
    full_name: row.full_name,
    role: row.role,
    department_id: row.department_id,
    totp_enabled: row.totp_enabled,
  };
  req.csrfToken = row.csrf_token;
  req.sessionId = row.session_id;
  next();
}

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this action.' });
      return;
    }
    next();
  };
}

/**
 * Enforces department-level scoping for department_editor role on server side.
 */
export function canManageDepartmentEntity(user: AuthUser, targetDepartmentId: number | null | undefined): boolean {
  if (user.role === 'super_admin' || user.role === 'publisher' || user.role === 'content_editor') {
    return true;
  }
  if (user.role === 'department_editor') {
    return user.department_id !== null && user.department_id === targetDepartmentId;
  }
  return false;
}

export function canPublish(user: AuthUser): boolean {
  return user.role === 'super_admin' || user.role === 'publisher';
}
