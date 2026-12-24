import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import path from 'path';
import 'dotenv/config';

import coFoundersRoutes from './routes/coFounders.routes.js';
// Public route modules
import contactRoutes from './routes/public/contact.routes.js';
import newsRoutes from './routes/public/news.routes.js';
import eventsPublicRoutes from './routes/public/events.routes.js';
import projectsRoutes from './routes/public/projects.routes.js';
import partnerApplicationsRoutes from './routes/public/partnerApplications.routes.js';
import donationsRoutes from './routes/public/donations.routes.js';
import newsletterRoutes from './routes/public/newsletter.routes.js';

// Admin route modules
import adminDashboardRoutes from './routes/admin/dashboard.routes.js';
import adminSocialMediaRoutes from './routes/admin/socialMedia.routes.js';
import adminMessagesRoutes from './routes/admin/messages.routes.js';
import adminSchoolsRoutes from './routes/admin/schools.routes.js';
import adminStudentsRoutes from './routes/admin/students.routes.js';
import adminUsersRoutes from './routes/admin/users.routes.js';
import adminProfileRoutes from './routes/admin/profile.routes.js';
import adminSettingsRoutes from './routes/admin/settings.routes.js';
import adminGroupsRoutes from './routes/admin/groups.routes.js';
import adminMentorsRoutes from './routes/admin/mentors.routes.js';
import adminStudentDetailRoutes from './routes/admin/studentDetail.routes.js';
import adminGeoRoutes from './routes/admin/geo.routes.js';
import adminArticlesRoutes from './routes/admin/articles.routes.js';
import adminEventsRoutes from './routes/admin/events.routes.js';

import resourcesRoutes from './routes/resources.routes.js';
import ahantu from './services/ahantu.service.js';
import gofile from './services/gofile.service.js';

import geographicRoutes from './modules/geographic/geographic.routes.js';
import storageRoutes from './modules/storage/storage.routes.js';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

// Prisma returns BigInt for some PostgreSQL aggregates (e.g. COUNT, BIGINT
// columns). JSON.stringify cannot serialise BigInt, so convert it to a string
// before any response is written.
app.set('json replacer', (_key, value) =>
  typeof value === 'bigint' ? value.toString() : value
);

// ─────────────────────────────────────────────────────────────
// MIDDLEWARE
// ─────────────────────────────────────────────────────────────
// Explicit allowlist (never '*' with credentials). Defaults cover local dev and
// the production Vercel frontend; FRONTEND_URL / CORS_ORIGIN can extend it.
const defaultOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'https://youthtransformationguidanceinitiati.vercel.app',
  /^https:\/\/youthtransformationguidanceinitiati-[a-z0-9-]+\.vercel\.app$/,
  'https://youthtransformationguidanceiniti.vercel.app',
  /^https:\/\/youthtransformationguidanceiniti-[a-z0-9-]+\.vercel\.app$/,
];

const envOrigins = [process.env.FRONTEND_URL, process.env.CORS_ORIGIN]
  .filter(Boolean)
  .flatMap((value) => String(value).split(','))
  .map((origin) => origin.trim())
  .filter((origin) => origin && origin !== '*');

const allowedOrigins = [...defaultOrigins, ...envOrigins];

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true); // same-origin or non-browser request
    const allowed = allowedOrigins.some((entry) =>
      entry instanceof RegExp ? entry.test(origin) : entry === origin
    );
    return callback(null, allowed);
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ─────────────────────────────────────────────────────────────
// HEALTH
// ─────────────────────────────────────────────────────────────
// Render's default health check path is "/". Answer 200 there too so a
// root health check never marks an otherwise healthy instance as unhealthy.
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'YTGI-backend', time: new Date().toISOString() });
});

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', service: 'YTGI-backend', time: new Date().toISOString() });
});

app.get('/api/v1/health/db', async (_req, res) => {
  try {
    const rows = await prisma.$queryRaw`
      SELECT current_database() AS db,
             (SELECT COUNT(*)::int FROM information_schema.tables WHERE table_schema='public') AS table_count
    `;
    res.json({ status: 'ok', ...rows[0] });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// AUTH — LOGIN
// ─────────────────────────────────────────────────────────────
app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'email and password are required' });
    }

    const user = await prisma.users.findUnique({
      where: { email: String(email).toLowerCase().trim() },
      include: {
        user_roles: {
          include: {
            roles: {
              include: {
                role_permissions: { include: { permissions: true } },
              },
            },
          },
        },
      },
    });

    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    if (!user.is_active) return res.status(403).json({ error: 'Account is deactivated' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password' });

    const roles = user.user_roles.map((ur) => ur.roles.name);
    const permSet = new Set();
    for (const ur of user.user_roles) {
      for (const rp of ur.roles.role_permissions) permSet.add(rp.permissions.key);
    }
    const permissions = Array.from(permSet);

    const accessToken = jwt.sign(
      { sub: user.id, roles, permissions, typ: 'access' },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    await prisma.users.update({
      where: { id: user.id },
      data: { last_login_at: new Date(), failed_login_attempts: 0 },
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        roles,
        permissions,
      },
      accessToken,
    });
  } catch (err) {
    console.error('login_error', err);
    res.status(500).json({ error: 'Internal error', message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// PUBLIC — SOCIAL MEDIA (only active)
// ─────────────────────────────────────────────────────────────
app.get('/api/v1/social-media', async (_req, res) => {
  try {
    const links = await prisma.social_media_links.findMany({
      where: { is_active: true },
      orderBy: [{ display_order: 'asc' }, { created_at: 'asc' }],
      select: {
        id: true,
        platform_name: true,
        profile_url: true,
        icon_name: true,
      },
    });
    res.set('Cache-Control', 'public, max-age=300');
    res.json(links);
  } catch (err) {
    res.status(500).json({ error: 'Internal error', message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// PUBLIC MODULAR ROUTES
// ─────────────────────────────────────────────────────────────
app.use('/api/v1', contactRoutes);
app.use('/api/v1', newsRoutes);
app.use('/api/v1', eventsPublicRoutes);
app.use('/api/v1', projectsRoutes);
app.use('/api/v1', partnerApplicationsRoutes);
app.use('/api/v1', donationsRoutes);
app.use('/api/v1', newsletterRoutes);

app.use('/api/v1', geographicRoutes);
app.use('/api/v1', storageRoutes);
app.use('/api/v1', resourcesRoutes);

// Public branding/settings (safe subset)
app.get('/api/v1/public/settings', async (_req, res) => {
  try {
    const keys = [
      'branding.logo_url',
      'branding.slogan',
      'branding.primary_color',
      'branding.secondary_color',
      'org.name',
      'org.website',
    ];
    const rows = await prisma.system_settings.findMany({ where: { key: { in: keys } } });
    const out = {};
    for (const row of rows) out[row.key] = row.value;
    // Branding changes (e.g. a newly uploaded logo) must appear immediately.
    res.set('Cache-Control', 'no-cache');
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: 'Internal error', message: err.message });
  }
});

// ─────────────────────────────────────────────────────────────
// ADMIN MODULAR ROUTES
// ─────────────────────────────────────────────────────────────
app.use('/api/v1', adminDashboardRoutes);
app.use('/api/v1', adminSocialMediaRoutes);
app.use('/api/v1', adminMessagesRoutes);
app.use('/api/v1', adminSchoolsRoutes);
app.use('/api/v1', adminStudentsRoutes);
app.use('/api/v1', adminUsersRoutes);
app.use('/api/v1', adminProfileRoutes);
app.use('/api/v1', adminSettingsRoutes);
app.use('/api/v1', adminGroupsRoutes);
app.use('/api/v1', adminMentorsRoutes);
app.use('/api/v1', adminStudentDetailRoutes);
app.use('/api/v1', adminGeoRoutes);
app.use('/api/v1', adminArticlesRoutes);
app.use('/api/v1', adminEventsRoutes);

app.use('/api/v1', coFoundersRoutes);

// Integration status endpoints
app.get('/api/v1/integrations/status', async (_req, res) => {
  const [ahantuStatus, gofileStatus] = await Promise.all([
    ahantu.checkStatus().catch((e) => ({ ok: false, reason: e.message })),
    gofile.checkStatus().catch((e) => ({ ok: false, reason: e.message })),
  ]);
  res.json({ ahantu: ahantuStatus, gofile: gofileStatus });
});

// ─────────────────────────────────────────────────────────────
// 404 + ERROR
// ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

app.use((err, _req, res, _next) => {
  console.error('unhandled_error', err);
  if (err.code === 'COFOUNDER_SCHEMA_MISSING') {
    return res.status(503).json({ error: 'Service unavailable', message: err.message });
  }
  res.status(500).json({ error: 'Internal error', message: err.message });
});

// ─────────────────────────────────────────────────────────────
// START
// ─────────────────────────────────────────────────────────────
// Bind explicitly on all IPv4 interfaces — Render routes IPv4 traffic to the
// dynamically assigned PORT and does not allow overriding PORT in service env.
app.listen(PORT, '0.0.0.0', () => {
  console.log('YTGI backend listening on http://0.0.0.0:' + PORT + '/api/v1');
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});