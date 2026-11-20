import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Lightweight .env parser (avoids unnecessary dependencies while keeping secrets out of code)
function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

const isProd = process.env.NODE_ENV === 'production';

// Ephemeral fallback ONLY for local dev/test when SESSION_SECRET is unset
const ephemeralDevSecret = crypto.randomBytes(32).toString('hex');

if (isProd && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('CRITICAL SECURITY ERROR: SESSION_SECRET (>= 32 chars) must be set in production.');
}

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 4000),
  siteUrl: (process.env.SITE_URL || 'https://sautarusha.ac.tz').replace(/\/$/, ''),
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4000')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  databasePath: path.resolve(process.cwd(), process.env.DATABASE_PATH || './data/saut_arusha.db'),
  uploadsDir: path.resolve(process.cwd(), './uploads'),
  sessionSecret: process.env.SESSION_SECRET || ephemeralDevSecret,
  sessionTtlHours: 12,
  cookieName: 'saut_cms_session',
};
