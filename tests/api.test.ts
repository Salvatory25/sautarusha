import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { DatabaseSync } from 'node:sqlite';
import { createApp } from '../server/app.js';
import { resetDbForTesting, runMigrations } from '../server/db/connection.js';
import { computeTotp } from '../server/security/crypto.js';

let app: ReturnType<typeof createApp>;
let memDb: DatabaseSync;

beforeAll(() => {
  memDb = new DatabaseSync(':memory:');
  memDb.exec('PRAGMA foreign_keys = ON;');
  resetDbForTesting(memDb);
  runMigrations(memDb);
  app = createApp();
});

afterAll(() => {
  resetDbForTesting(null);
});

describe('SAUT Arusha Platform — Public API, SEO & Security Headers', () => {
  it('returns hardened security headers and omits X-Powered-By', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
  });

  it('serves verified institutional settings, 11 programmes, director, and documents', async () => {
    const siteRes = await request(app).get('/api/v1/site');
    expect(siteRes.status).toBe(200);
    expect(siteRes.body.settings.institution.shortName).toBe('SAUT Arusha');
    expect(siteRes.body.director.portrait_url).toBe('/images/saut/PIC-2.jpg');

    const progRes = await request(app).get('/api/v1/programmes');
    expect(progRes.status).toBe(200);
    expect(progRes.body.programmes.length).toBe(11);
    const llb = progRes.body.programmes.find((p: { code: string; tcu_code?: string }) => p.code === 'LLB');
    expect(llb.total_fee_tsh).toBe(1550600);
    expect(llb.tcu_code).toBe('SAA03');

    const tcuSearch = await request(app).get('/api/v1/programmes?q=SAAM01');
    expect(tcuSearch.status).toBe(200);
    expect(tcuSearch.body.programmes.length).toBe(1);
    expect(tcuSearch.body.programmes[0].code).toBe('MEM');
  });

  it('serves clean robots.txt blocking /admin and dynamic sitemap.xml without spam or demo URLs', async () => {
    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Disallow: /admin');

    const sitemap = await request(app).get('/sitemap.xml');
    expect(sitemap.status).toBe(200);
    expect(sitemap.text).toContain('/academics/bachelor-of-laws');
    expect(sitemap.text).not.toContain('barbartoto');
    expect(sitemap.text).not.toContain('bruce-willis');
  });

  it('validates contact form and newsletter consent and persists submissions', async () => {
    const badNewsletter = await request(app)
      .post('/api/v1/newsletter')
      .send({ email: 'student@example.com', consent_given: false });
    expect(badNewsletter.status).toBe(400);

    const okNewsletter = await request(app)
      .post('/api/v1/newsletter')
      .send({ email: 'student@example.com', consent_given: true });
    expect(okNewsletter.status).toBe(201);

    const okContact = await request(app).post('/api/v1/contact').send({
      full_name: 'Amina Juma',
      email: 'amina@example.tz',
      phone: '+255712000111',
      department: 'Admissions Office',
      programme_interest: 'Bachelor of Laws (SAA03)',
      source: 'admissions_guidance',
      subject: 'LLB Entry Inquiry',
      message: 'Hello, I would like to confirm LLB application dates for 2026/2027.',
    });
    expect(okContact.status).toBe(201);
    expect(okContact.body.submissionId).toBeGreaterThan(0);
  });

  it('blocks unauthenticated access to all administrative endpoints', async () => {
    const res1 = await request(app).get('/api/v1/admin/dashboard');
    const res2 = await request(app).get('/api/v1/admin/submissions');
    const res3 = await request(app).get('/api/v1/admin/users');
    expect(res1.status).toBe(401);
    expect(res2.status).toBe(401);
    expect(res3.status).toBe(401);
  });
});

describe('SAUT Arusha CMS — Auth, CSRF, Server-Side RBAC, XSS Sanitization & Upload Guard', () => {
  let adminCookie: string;
  let adminCsrf: string;
  let deptEditorCookie: string;
  let deptEditorCsrf: string;

  it('rejects weak passwords during initial bootstrap and succeeds with strong password', async () => {
    const weak = await request(app).post('/api/v1/auth/bootstrap').send({
      email: 'admin@sautarusha.ac.tz',
      full_name: 'SAUT Super Admin',
      password: 'password123',
    });
    expect(weak.status).toBe(400);

    const strong = await request(app).post('/api/v1/auth/bootstrap').send({
      email: 'admin@sautarusha.ac.tz',
      full_name: 'SAUT Super Admin',
      password: 'Saut#Arusha2026!Secure',
    });
    expect(strong.status).toBe(201);

    const repeat = await request(app).post('/api/v1/auth/bootstrap').send({
      email: 'attacker@evil.test',
      full_name: 'Attacker',
      password: 'Attacker#Password99!',
    });
    expect(repeat.status).toBe(403);
  });

  it('authenticates Super Admin with HttpOnly cookie and enforces CSRF on state changes', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sautarusha.ac.tz',
      password: 'Saut#Arusha2026!Secure',
    });
    expect(login.status).toBe(200);
    adminCsrf = login.body.csrfToken;
    const setCookieHeader = login.headers['set-cookie'];
    expect(setCookieHeader[0]).toContain('HttpOnly');
    adminCookie = setCookieHeader[0].split(';')[0];

    const noCsrf = await request(app)
      .post('/api/v1/admin/users')
      .set('Cookie', adminCookie)
      .send({
        email: 'law.editor@sautarusha.ac.tz',
        full_name: 'Law Dept Editor',
        password: 'LawEditor#2026!Strong',
        role: 'department_editor',
        department_id: 1,
      });
    expect(noCsrf.status).toBe(403);

    const createDeptEditor = await request(app)
      .post('/api/v1/admin/users')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        email: 'law.editor@sautarusha.ac.tz',
        full_name: 'Law Dept Editor',
        password: 'LawEditor#2026!Strong',
        role: 'department_editor',
        department_id: 1,
      });
    expect(createDeptEditor.status).toBe(201);
  });

  it('sanitizes Stored XSS payloads in CMS articles', async () => {
    const created = await request(app)
      .post('/api/v1/admin/news')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .send({
        title: 'XSS Security Verification Article',
        category: 'University News',
        excerpt: 'Testing HTML sanitization on server side.',
        content: '<p>Safe text</p><script>alert("xss")</script><a href="javascript:alert(1)">bad</a>',
        status: 'published',
      });
    expect(created.status).toBe(201);
    expect(created.body.article.content).toContain('<p>Safe text</p>');
    expect(created.body.article.content).not.toContain('<script>');
    expect(created.body.article.content).not.toContain('javascript:');
  });

  it('enforces server-side RBAC for department_editor', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({
      email: 'law.editor@sautarusha.ac.tz',
      password: 'LawEditor#2026!Strong',
    });
    expect(login.status).toBe(200);
    deptEditorCsrf = login.body.csrfToken;
    deptEditorCookie = login.headers['set-cookie'][0].split(';')[0];

    const usersAttempt = await request(app).get('/api/v1/admin/users').set('Cookie', deptEditorCookie);
    expect(usersAttempt.status).toBe(403);

    const settingsAttempt = await request(app)
      .put('/api/v1/admin/settings/institution')
      .set('Cookie', deptEditorCookie)
      .set('X-CSRF-Token', deptEditorCsrf)
      .send({ value: { name: 'Hacked' } });
    expect(settingsAttempt.status).toBe(403);

    const draftArticle = await request(app)
      .post('/api/v1/admin/news')
      .set('Cookie', deptEditorCookie)
      .set('X-CSRF-Token', deptEditorCsrf)
      .send({
        title: 'Law Moot Draft Submission',
        category: 'Academic News',
        excerpt: 'Department draft submitted for publisher review.',
        content: '<p>Draft submitted by Law department editor.</p>',
        status: 'published',
      });
    expect(draftArticle.status).toBe(201);
    expect(draftArticle.body.article.status).toBe('draft');
    expect(draftArticle.body.article.department_id).toBe(1);
  });

  it('rejects forged non-image file uploads via magic-byte inspection and accepts valid PNG', async () => {
    const forgedPayload = Buffer.from('NOT_A_REAL_PNG_BINARY_CONTENT_TEST', 'utf8');
    const rejected = await request(app)
      .post('/api/v1/admin/media/upload')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .attach('file', forgedPayload, 'forged.png');
    expect(rejected.status).toBe(400);

    const validPng = Buffer.from([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
    ]);
    const accepted = await request(app)
      .post('/api/v1/admin/media/upload')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .field('alt_text', 'Test Crest Upload')
      .attach('file', validPng, 'valid.png');
    expect(accepted.status).toBe(201);
    expect(accepted.body.asset.mime_type).toBe('image/png');
  });

  it('supports RFC 6238 TOTP MFA enrollment and login verification', async () => {
    const setup = await request(app)
      .post('/api/v1/auth/mfa/setup')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf);
    expect(setup.status).toBe(200);
    const code = computeTotp(setup.body.secret);

    const enable = await request(app)
      .post('/api/v1/auth/mfa/enable')
      .set('Cookie', adminCookie)
      .set('X-CSRF-Token', adminCsrf)
      .send({ code });
    expect(enable.status).toBe(200);

    const step1 = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sautarusha.ac.tz',
      password: 'Saut#Arusha2026!Secure',
    });
    expect(step1.status).toBe(200);
    expect(step1.body.mfaRequired).toBe(true);

    const step2 = await request(app).post('/api/v1/auth/login').send({
      email: 'admin@sautarusha.ac.tz',
      password: 'Saut#Arusha2026!Secure',
      totpCode: computeTotp(setup.body.secret),
    });
    expect(step2.status).toBe(200);
    expect(step2.body.user.totp_enabled).toBe(true);
  });
});

describe('Firebase Infrastructure & Security Rules Verification', () => {
  it('defines hardened Firestore security rules covering all 17 collections and default-deny', () => {
    const rules = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toContain('request.auth.token.role');
    expect(rules).toContain('request.auth.token.email_verified == true');

    const requiredCollections = [
      'users',
      'roles',
      'news',
      'announcements',
      'programmes',
      'faculties',
      'departments',
      'events',
      'leadership',
      'homepage_sections',
      'media',
      'institutional_links',
      'contact_submissions',
      'newsletter_subscribers',
      'research_publications',
      'audit_logs',
      'site_settings',
    ];
    for (const col of requiredCollections) {
      expect(rules).toContain(`match /${col}/`);
    }
    expect(rules).toContain('match /{document=**}');
    expect(rules).toContain('allow read, write: if false;');
  });

  it('defines strict Cloud Storage rules, composite indexes, and App Hosting config', () => {
    const storageRules = fs.readFileSync(path.resolve(process.cwd(), 'storage.rules'), 'utf8');
    expect(storageRules).toContain("rules_version = '2';");
    expect(storageRules).toContain('5 * 1024 * 1024');
    expect(storageRules).toContain('application/pdf');
    expect(storageRules).toContain('allow read, write: if false;');

    const indexes = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firestore.indexes.json'), 'utf8'));
    expect(Array.isArray(indexes.indexes)).toBe(true);
    expect(indexes.indexes.length).toBeGreaterThanOrEqual(10);

    const apphosting = fs.readFileSync(path.resolve(process.cwd(), 'apphosting.yaml'), 'utf8');
    expect(apphosting).toContain('minInstances: 0');
  });
});
