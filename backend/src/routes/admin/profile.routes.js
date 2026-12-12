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

// GET current user's profile
router.get('/admin/profile', auth, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, email: true, full_name: true, phone: true,
        preferred_language: true, theme_mode: true,
        is_active: true, created_at: true, last_login_at: true,
        user_roles: { include: { roles: { select: { name: true } } } },
      },
    });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH update profile (name, phone, language, theme)
router.patch('/admin/profile', auth, async (req, res) => {
  try {
    const { full_name, phone, preferred_language, theme_mode } = req.body;
    const data = {};
    if (full_name !== undefined) data.full_name = full_name;
    if (phone !== undefined) data.phone = phone;
    if (preferred_language !== undefined) data.preferred_language = preferred_language;
    if (theme_mode !== undefined) data.theme_mode = theme_mode;

    const updated = await prisma.users.update({
      where: { id: req.user.id },
      data,
      select: {
        id: true, email: true, full_name: true, phone: true,
        preferred_language: true, theme_mode: true,
      },
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST change password
router.post('/admin/profile/change-password', auth, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password) {
      return res.status(400).json({ error: 'Both current and new password are required' });
    }
    if (new_password.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }
    const user = await prisma.users.findUnique({ where: { id: req.user.id } });
    const ok = await bcrypt.compare(current_password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Current password is incorrect' });

    const newHash = await bcrypt.hash(new_password, 10);
    await prisma.users.update({
      where: { id: req.user.id },
      data: { password_hash: newHash },
    });
    res.json({ success: true, message: 'Password updated' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;