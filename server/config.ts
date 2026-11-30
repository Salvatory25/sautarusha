import fs from 'node:fs';
import os from 'node:os';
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
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Ephemeral fallback for local dev/test; deterministic project-scoped fallback on Vercel if SESSION_SECRET is not yet configured
const fallbackSecret = isServerless
  ? crypto
      .createHash('sha256')
      .update(`saut-arusha-serverless:${process.env.VERCEL_PROJECT_ID || process.env.VERCEL_URL || 'sautarusha'}`)
      .digest('hex')
  : crypto.randomBytes(32).toString('hex');

if (isProd && !isServerless && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error('CRITICAL SECURITY ERROR: SESSION_SECRET (>= 32 chars) must be set in production.');
}

const defaultDbPath = isServerless
  ? path.join(os.tmpdir(), 'saut_arusha.db')
  : path.resolve(process.cwd(), './data/saut_arusha.db');

const defaultUploadsDir = isServerless
  ? path.join(os.tmpdir(), 'saut_uploads')
  : path.resolve(process.cwd(), './uploads');

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  isServerless,
  port: Number(process.env.PORT || 4000),
  siteUrl: (
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://sautarusha.ac.tz')
  ).replace(/\/$/, ''),
  allowedOrigins: [
    ...(process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4000')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.VERCEL_PROJECT_PRODUCTION_URL ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`] : []),
  ],
  databasePath: process.env.DATABASE_PATH ? path.resolve(process.cwd(), process.env.DATABASE_PATH) : defaultDbPath,
  uploadsDir: defaultUploadsDir,
  sessionSecret: process.env.SESSION_SECRET || fallbackSecret,
  sessionTtlHours: 12,
  cookieName: 'saut_cms_session',
};
