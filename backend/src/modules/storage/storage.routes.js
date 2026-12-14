import { Router } from 'express';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import * as ctrl from './storage.controller.js';
import fs from 'fs';
import path from 'path';

const router = Router();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

// Temp uploads dir
const tmpDir = path.join(process.cwd(), 'uploads', 'temp');
if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });

const upload = multer({
  dest: tmpDir,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'video/mp4', 'video/webm',
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported file type'));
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

function adminOnly(req, res, next) {
  const roles = req.user.roles || [];
  if (!roles.includes('SUPER_ADMIN') && !roles.includes('SYSTEM_ADMIN') && !roles.includes('ADMIN')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

router.post('/admin/storage/upload', auth, adminOnly, upload.single('file'), ctrl.upload);
router.delete('/admin/storage/attachments/:id', auth, adminOnly, ctrl.remove);

export default router;