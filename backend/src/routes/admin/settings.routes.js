import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

const brandingDir = path.join(process.cwd(), 'uploads', 'branding');
if (!fs.existsSync(brandingDir)) fs.mkdirSync(brandingDir, { recursive: true });

const logoStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, brandingDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    cb(null, `ytgi-logo-${Date.now()}${ext}`);
  },
});

const logoUpload = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml', 'image/gif'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only image files are allowed (PNG, JPG, WEBP, SVG, GIF).'));
  },
});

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

// Upload logo image and save its URL in settings
router.post('/admin/settings/logo/upload', auth, superAdminOnly, (req, res) => {
  logoUpload.single('logo')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message || 'Upload failed' });
    if (!req.file) return res.status(400).json({ error: 'No logo file uploaded' });
    try {
      // Store a host-independent path. The frontend resolves it against the
      // configured API origin, so the logo works behind proxies and on any domain.
      const fileUrl = `/uploads/branding/${req.file.filename}`;
      const saved = await prisma.system_settings.upsert({
        where: { key: 'branding.logo_url' },
        update: { value: fileUrl, updated_by: req.user.id, updated_at: new Date() },
        create: {
          key: 'branding.logo_url',
          value: fileUrl,
          description: 'Public website logo URL',
          updated_by: req.user.id,
        },
      });
      res.json({ ok: true, key: saved.key, value: fileUrl, file: req.file.filename });
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  });
});

// DELETE a setting
router.delete('/admin/settings/:key', auth, superAdminOnly, async (req, res) => {
  try {
    await prisma.system_settings.delete({ where: { key: req.params.key } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;