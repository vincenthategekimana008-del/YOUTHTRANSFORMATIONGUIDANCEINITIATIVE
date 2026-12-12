import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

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

router.get('/admin/users', auth, superAdminOnly, async (_req, res) => {
  try {
    const users = await prisma.users.findMany({
      orderBy: { created_at: 'desc' },
      select: {
        id: true, email: true, full_name: true, is_active: true, created_at: true, last_login_at: true,
        user_roles: { include: { roles: { select: { name: true } } } },
      },
    });
    res.json(users);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/users/:id', auth, superAdminOnly, async (req, res) => {
  try {
    const updated = await prisma.users.update({
      where: { id: req.params.id },
      data: { is_active: req.body.is_active },
      select: { id: true, email: true, is_active: true },
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;