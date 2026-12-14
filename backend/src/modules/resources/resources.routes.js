import { Router } from 'express';
import jwt from 'jsonwebtoken';
import * as ctrl from './resources.controller.js';

const router = Router();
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

function adminOnly(req, res, next) {
  const roles = req.user.roles || [];
  if (!roles.includes('SUPER_ADMIN') && !roles.includes('SYSTEM_ADMIN') && !roles.includes('ADMIN') && !roles.includes('CONTENT_MANAGER')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Public
router.get('/resources', ctrl.listPublic);
router.get('/resources/:slug', ctrl.getPublicBySlug);

// Admin
router.get('/admin/resources', auth, adminOnly, ctrl.listAdmin);
router.post('/admin/resources', auth, adminOnly, ctrl.create);
router.patch('/admin/resources/:id', auth, adminOnly, ctrl.update);
router.delete('/admin/resources/:id', auth, adminOnly, ctrl.remove);
router.post('/admin/resources/:id/subtitles', auth, adminOnly, ctrl.addSubtitle);
router.patch('/admin/resources/:id/subtitles/:subtitleId', auth, adminOnly, ctrl.updateSubtitle);
router.delete('/admin/resources/:id/subtitles/:subtitleId', auth, adminOnly, ctrl.deleteSubtitle);

export default router;