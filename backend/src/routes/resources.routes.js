import { Router } from 'express';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import path from 'path';
import fs from 'fs';
import * as ctrl from '../controllers/resources.controller.js';

const router = Router();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

const tmpDir = path.join(process.cwd(), 'uploads', 'temp');
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

const upload = multer({
  dest: tmpDir,
  limits: { fileSize: 20 * 1024 * 1024 },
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

function canManage(req, res, next) {
  const roles = req.user.roles || [];
  const allowed = ['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN', 'CONTENT_MANAGER'];
  if (!allowed.some((r) => roles.includes(r))) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Public
router.get('/resources', ctrl.listPublic);
router.get('/resources/:slug', ctrl.getPublicBySlug);

// Admin
router.get('/admin/resources', auth, canManage, ctrl.listAdmin);
router.get('/admin/resources/:id', auth, canManage, ctrl.getById);
router.post('/admin/resources', auth, canManage, ctrl.create);
router.patch('/admin/resources/:id', auth, canManage, ctrl.update);
router.delete('/admin/resources/:id', auth, canManage, ctrl.remove);
router.post('/admin/resources/:resourceId/attachments', auth, canManage, upload.single('file'), ctrl.uploadAttachment);
router.delete('/admin/resources/:resourceId/attachments/:attachmentId', auth, canManage, ctrl.removeAttachment);

export default router;