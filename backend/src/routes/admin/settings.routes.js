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
    return res.status(403).json({ error: 'Super Admin access required' });
  }
  next();
}

// GET all settings
router.get('/admin/settings', auth, superAdminOnly, async (_req, res) => {
  try {
    const settings = await prisma.system_settings.findMany({
      orderBy: { key: 'asc' },
    });
    res.json(settings);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PUT update or create a setting
router.put('/admin/settings/:key', auth, superAdminOnly, async (req, res) => {
  try {
    const { value, description } = req.body;
    if (value === undefined) return res.status(400).json({ error: 'value is required' });

    const existing = await prisma.system_settings.findUnique({
      where: { key: req.params.key },
    });

    const saved = await prisma.system_settings.upsert({
      where: { key: req.params.key },
      update: { value, description: description ?? existing?.description, updated_by: req.user.id, updated_at: new Date() },
      create: { key: req.params.key, value, description: description ?? null, updated_by: req.user.id },
    });
    res.json(saved);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE a setting
router.delete('/admin/settings/:key', auth, superAdminOnly, async (req, res) => {
  try {
    await prisma.system_settings.delete({ where: { key: req.params.key } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;