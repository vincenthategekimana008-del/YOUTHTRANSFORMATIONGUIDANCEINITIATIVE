import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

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
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function canManage(req, res, next) {
  const roles = req.user.roles || [];
  const allowed = ['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN', 'CONTENT_MANAGER'];
  if (!allowed.some((r) => roles.includes(r))) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

function generateSlug(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 180);
}

async function uniqueSlug(title, excludeId = null) {
  const base = generateSlug(title) || 'event';
  let slug = base;
  const clash = await prisma.events.findFirst({
    where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
    select: { id: true },
  });
  if (clash) slug = `${base}-${crypto.randomBytes(3).toString('hex')}`;
  return slug;
}

const FIELDS = [
  'title_en', 'title_rw', 'title_fr',
  'description_en', 'description_rw', 'description_fr',
  'starts_at', 'ends_at', 'location', 'category',
  'capacity', 'cover_image', 'is_published',
];

function pick(data = {}) {
  const out = {};
  for (const key of FIELDS) {
    if (Object.prototype.hasOwnProperty.call(data, key)) out[key] = data[key];
  }
  if (out.starts_at) out.starts_at = new Date(out.starts_at);
  if (out.ends_at) out.ends_at = new Date(out.ends_at);
  if (out.capacity !== undefined && out.capacity !== null && out.capacity !== '') {
    out.capacity = Number(out.capacity);
  } else if (out.capacity === '') {
    delete out.capacity;
  }
  if (out.category === '') out.category = 'WORKSHOP';
  return out;
}

// LIST — all events for the admin table
router.get('/admin/events', auth, canManage, async (_req, res) => {
  try {
    const rows = await prisma.events.findMany({ orderBy: { starts_at: 'desc' } });
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET one
router.get('/admin/events/:id', auth, canManage, async (req, res) => {
  try {
    const row = await prisma.events.findUnique({ where: { id: req.params.id } });
    if (!row) return res.status(404).json({ error: 'Event not found' });
    res.json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// CREATE
router.post('/admin/events', auth, canManage, async (req, res) => {
  try {
    const data = pick(req.body);
    if (!data.title_en || !String(data.title_en).trim()) {
      return res.status(400).json({ error: 'title_en is required' });
    }
    if (!data.starts_at || Number.isNaN(data.starts_at.getTime())) {
      return res.status(400).json({ error: 'starts_at is required' });
    }
    data.title_en = String(data.title_en).trim();
    data.slug = await uniqueSlug(data.title_en);
    if (req.user?.id) data.created_by = req.user.id;
    const row = await prisma.events.create({ data });
    res.status(201).json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// UPDATE
router.patch('/admin/events/:id', auth, canManage, async (req, res) => {
  try {
    const data = pick(req.body);
    if (data.title_en !== undefined) {
      if (!String(data.title_en).trim()) {
        return res.status(400).json({ error: 'title_en cannot be empty' });
      }
      data.title_en = String(data.title_en).trim();
      data.slug = await uniqueSlug(data.title_en, req.params.id);
    }
    const row = await prisma.events.update({ where: { id: req.params.id }, data });
    res.json(row);
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Event not found' });
    res.status(500).json({ error: e.message });
  }
});

// DELETE
router.delete('/admin/events/:id', auth, canManage, async (req, res) => {
  try {
    await prisma.events.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e) {
    if (e.code === 'P2025') return res.status(404).json({ error: 'Event not found' });
    res.status(500).json({ error: e.message });
  }
});

export default router;
