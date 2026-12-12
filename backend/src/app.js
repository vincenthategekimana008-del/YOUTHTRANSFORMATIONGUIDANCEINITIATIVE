import 'dotenv/config';
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

app.use(express.json());

// ─────────────────────────────────────────────────────────────
// HEALTH
// ─────────────────────────────────────────────────────────────
app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/v1/health/db', async (_req, res) => {
  try {
    const rows = await prisma.$queryRaw`
      SELECT
        current_database() AS db,
        (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public') AS table_count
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
                role_permissions: {
                  include: { permissions: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.is_active) {
      return res.status(403).json({ error: 'Account is deactivated' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const roles = user.user_roles.map((ur) => ur.roles.name);
    const permSet = new Set();
    for (const ur of user.user_roles) {
      for (const rp of ur.roles.role_permissions) {
        permSet.add(rp.permissions.key);
      }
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
// AUTH MIDDLEWARE
// ─────────────────────────────────────────────────────────────
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: payload.sub,
      roles: payload.roles || [],
      permissions: payload.permissions || [],
    };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (!req.user.permissions.includes(permission)) {
      return res.status(403).json({ error: 'Forbidden', required: permission });
    }
    next();
  };
}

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
// ADMIN — SOCIAL MEDIA (all, requires auth + permission)
// ─────────────────────────────────────────────────────────────
app.get(
  '/api/v1/admin/social-media',
  authenticate,
  requirePermission('social_media.view'),
  async (_req, res) => {
    try {
      const links = await prisma.social_media_links.findMany({
        orderBy: [{ display_order: 'asc' }, { created_at: 'asc' }],
      });
      res.json(links);
    } catch (err) {
      res.status(500).json({ error: 'Internal error', message: err.message });
    }
  }
);

// ─────────────────────────────────────────────────────────────
// 404 + ERROR
// ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

app.use((err, _req, res, _next) => {
  console.error('unhandled', err);
  res.status(500).json({ error: 'Internal error', message: err.message });
});

// ─────────────────────────────────────────────────────────────
// START
// ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('YTGP backend listening on http://localhost:' + PORT + '/api/v1');
});

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});