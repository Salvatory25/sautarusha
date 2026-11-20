import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { getDb, runMigrations } from './db/connection.js';
import { apiRateLimiter, corsMiddleware, securityHeaders } from './middleware/security.js';
import { publicRouter } from './routes/public.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';

export function createApp() {
  const db = getDb();
  runMigrations(db);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(securityHeaders);
  app.use(corsMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  // Health probe
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'saut-arusha-platform', timestamp: new Date().toISOString() });
  });

  // Rate-limited API routes
  app.use('/api/v1', apiRateLimiter);
  app.use('/api/v1', publicRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/admin', adminRouter);

  // Dynamic robots.txt (explicitly blocks /admin and /api from search crawlers)
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /admin/',
        'Disallow: /api/',
        '',
        `Sitemap: ${config.siteUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // Dynamic XML Sitemap generated from verified database records only (eliminates legacy demo/spam URLs)
  app.get('/sitemap.xml', (_req, res) => {
    const database = getDb();
    const staticRoutes = [
      '/',
      '/about',
      '/academics',
      '/admissions',
      '/research',
      '/student-life',
      '/international',
      '/news',
      '/contact',
      '/privacy-policy',
      '/accessibility',
    ];

    const programmes = database
      .prepare(`SELECT slug, updated_at FROM programmes WHERE status = 'published'`)
      .all() as Array<{ slug: string; updated_at: string }>;
    const news = database
      .prepare(`SELECT slug, updated_at FROM news_articles WHERE status = 'published'`)
      .all() as Array<{ slug: string; updated_at: string }>;
    const events = database
      .prepare(`SELECT slug, updated_at FROM events WHERE status = 'published'`)
      .all() as Array<{ slug: string; updated_at: string }>;

    const today = new Date().toISOString().slice(0, 10);
    const urls = [
      ...staticRoutes.map((r) => ({ loc: `${config.siteUrl}${r}`, lastmod: today, priority: r === '/' ? '1.0' : '0.8' })),
      ...programmes.map((p) => ({
        loc: `${config.siteUrl}/academics/${p.slug}`,
        lastmod: (p.updated_at || today).slice(0, 10),
        priority: '0.85',
      })),
      ...news.map((n) => ({
        loc: `${config.siteUrl}/news/${n.slug}`,
        lastmod: (n.updated_at || today).slice(0, 10),
        priority: '0.75',
      })),
      ...events.map((e) => ({
        loc: `${config.siteUrl}/events/${e.slug}`,
        lastmod: (e.updated_at || today).slice(0, 10),
        priority: '0.7',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join('\n')}\n</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Safe static serving for CMS uploads
  fs.mkdirSync(config.uploadsDir, { recursive: true });
  app.use(
    '/uploads',
    express.static(config.uploadsDir, {
      dotfiles: 'deny',
      index: false,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  // Serve built production frontend SPA when dist/ exists
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '30d',
      })
    );

    const templateHtml = fs.readFileSync(distIndex, 'utf8');
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        next();
        return;
      }
      const canonical = `${config.siteUrl}${req.path === '/' ? '/' : req.path}`;
      const metaTags = [
        `<link rel="canonical" href="${canonical}" />`,
        `<meta property="og:site_name" content="SAUT Arusha Centre" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:url" content="${canonical}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
      ].join('\n    ');
      res.type('text/html').send(templateHtml.replace('<!-- SSR_META_PLACEHOLDER -->', metaTags));
    });
  }

  // API 404 fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Secure global error handler (never leaks stack traces to visitors)
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[server error]', err.message);
    res.status(500).json({ error: 'An unexpected server error occurred. Please try again later.' });
  });

  return app;
}
