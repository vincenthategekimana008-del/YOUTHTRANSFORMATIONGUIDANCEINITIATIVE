import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return res.status(401).json({ error: 'Auth required' });
  try {
    const p = jwt.verify(h.slice(7), JWT_SECRET);
    req.user = { id: p.sub, roles: p.roles || [] };
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

function superAdminOnly(req, res, next) {
  if (!req.user.roles.includes('SUPER_ADMIN')) {
    return res.status(403).json({ error: 'Super Admin only' });
  }
  next();
}

// LIST users
router.get('/admin/users', auth, superAdminOnly, async (_req, res) => {
  try {
    const users = await prisma.users.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        is_active: true,
        created_at: true,
        last_login_at: true,
        user_roles: { include: { roles: { select: { name: true } } } },
      },
    });
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET single user
router.get('/admin/users/:id', auth, superAdminOnly, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        full_name: true,
        phone: true,
        is_active: true,
        created_at: true,
        last_login_at: true,
        user_roles: { include: { roles: { select: { id: true, name: true } } } },
      },
    });
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// LIST available roles
router.get('/admin/roles', auth, superAdminOnly, async (_req, res) => {
  try {
    const roles = await prisma.roles.findMany({ orderBy: { name: 'asc' } });
    res.json(roles);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// CREATE user
router.post('/admin/users', auth, superAdminOnly, async (req, res) => {
  try {
    const { email, password, full_name, phone, role_name } = req.body || {};

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email is required' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    if (!full_name) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    if (!role_name) {
      return res.status(400).json({ error: 'Role is required' });
    }

    const role = await prisma.roles.findUnique({ where: { name: role_name } });
    if (!role) {
      return res.status(400).json({ error: `Role "${role_name}" not found` });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: {
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        full_name: full_name.trim(),
        phone: phone || null,
        is_active: true,
        user_roles: { create: { role_id: role.id } },
      },
      select: {
        id: true, email: true, full_name: true, phone: true, is_active: true,
        user_roles: { include: { roles: { select: { name: true } } } },
      },
    });

    res.status(201).json(user);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: e.message });
  }
});

// UPDATE user (name, phone, is_active)
router.patch('/admin/users/:id', auth, superAdminOnly, async (req, res) => {
  try {
    const { full_name, phone, is_active } = req.body || {};
    const data = {};
    if (full_name !== undefined) data.full_name = full_name;
    if (phone !== undefined) data.phone = phone;
    if (is_active !== undefined) data.is_active = is_active;

    const user = await prisma.users.update({
      where: { id: req.params.id },
      data,
      select: {
        id: true, email: true, full_name: true, phone: true, is_active: true,
      },
    });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// CHANGE user role
router.post('/admin/users/:id/roles', auth, superAdminOnly, async (req, res) => {
  try {
    const { role_name } = req.body || {};
    const role = await prisma.roles.findUnique({ where: { name: role_name } });
    if (!role) return res.status(400).json({ error: 'Invalid role' });

    await prisma.user_roles.deleteMany({ where: { user_id: req.params.id } });
    await prisma.user_roles.create({ data: { user_id: req.params.id, role_id: role.id } });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ADMIN RESET password
router.post('/admin/users/:id/reset-password', auth, superAdminOnly, async (req, res) => {
  try {
    const { new_password } = req.body || {};
    if (!new_password || new_password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const passwordHash = await bcrypt.hash(new_password, 10);
    await prisma.users.update({
      where: { id: req.params.id },
      data: { password_hash: passwordHash, failed_login_attempts: 0, locked_until: null },
    });
    res.json({ success: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;