import { getDb, runMigrations } from './connection.js';
import { hashPassword, validatePasswordStrength } from '../security/crypto.js';

/**
 * Creates an initial Super Administrator from environment variables.
 * Never hardcodes administrative credentials in source code.
 * Usage:
 *   BOOTSTRAP_ADMIN_EMAIL=admin@sautarusha.ac.tz BOOTSTRAP_ADMIN_PASSWORD='...' npm run db:seed-admin
 */
const email = (process.env.BOOTSTRAP_ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
const fullName = (process.env.BOOTSTRAP_ADMIN_NAME || 'SAUT Arusha System Administrator').trim();

if (!email || !password) {
  console.error('Error: Set BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD environment variables.');
  process.exit(1);
}

const strength = validatePasswordStrength(password);
if (!strength.valid) {
  console.error('Password rejected:', strength.message);
  process.exit(1);
}

const db = getDb();
runMigrations(db);

const existing = db.prepare('SELECT id, email, role FROM users WHERE email = ?').get(email) as
  | { id: number; email: string; role: string }
  | undefined;

if (existing) {
  console.log(`[db:seed-admin] Administrator account already exists for ${email} (role: ${existing.role}).`);
  process.exit(0);
}

const passwordHash = hashPassword(password);
db.prepare(
  `INSERT INTO users (email, full_name, password_hash, role, is_active)
   VALUES (?, ?, ?, 'super_admin', 1)`
).run(email, fullName, passwordHash);

console.log(`[db:seed-admin] Created Super Administrator account for ${email}.`);
