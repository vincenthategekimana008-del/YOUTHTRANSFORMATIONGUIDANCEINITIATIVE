import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'Auth required' });
  try {
    const p = jwt.verify(header.slice(7), JWT_SECRET);
    req.user = { id: p.sub, roles: p.roles || [] };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function superAdminOnly(req, res, next) {
  if (!req.user.roles.includes('SUPER_ADMIN') && !req.user.roles.includes('SYSTEM_ADMIN')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// GET all social media links (active + inactive)
router.get('/admin/social-media', auth, superAdminOnly, async (_req, res) => {
  try {
    const links = await prisma.social_media_links.findMany({
      orderBy: [{ display_order: 'asc' }, { created_at: 'asc' }],
    });
    res.json(links);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST create
router.post('/admin/social-media', auth, superAdminOnly, async (req, res) => {
  try {
    const { platform_name, profile_url, icon_name, display_order, is_active } = req.body;
    if (!platform_name || !profile_url || !icon_name) {
      return res.status(400).json({ error: 'platform_name, profile_url, icon_name required' });
    }
    if (!/^https:\/\//i.test(profile_url)) {
      return res.status(400).json({ error: 'URL must start with https://' });
    }
    const created = await prisma.social_media_links.create({
      data: {
        platform_name,
        profile_url,
        icon_name,
        display_order: display_order ?? 0,
        is_active: is_active ?? true,
        created_by: req.user.id,
      },
    });
    res.status(201).json(created);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Platform already exists' });
    res.status(500).json({ error: e.message });
  }
});

// PATCH update
router.patch('/admin/social-media/:id', auth, superAdminOnly, async (req, res) => {
  try {
    const updated = await prisma.social_media_links.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Not found' });
    res.status(500).json({ error: e.message });
  }
});

// DELETE
router.delete('/admin/social-media/:id', auth, superAdminOnly, async (req, res) => {
  try {
    await prisma.social_media_links.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Not found' });
    res.status(500).json({ error: e.message });
  }
});

export default router;