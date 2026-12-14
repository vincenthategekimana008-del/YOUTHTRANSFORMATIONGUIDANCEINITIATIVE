import { Router } from 'express';
import jwt from 'jsonwebtoken';
import * as ctrl from './geographic.controller.js';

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

function superAdminOnly(req, res, next) {
  if (!req.user.roles.includes('SUPER_ADMIN')) {
    return res.status(403).json({ error: 'Super Admin only' });
  }
  next();
}

// Public — read-only geographic lookups (used by forms)
router.get('/geo/provinces', ctrl.getProvinces);
router.get('/geo/children/:type/:id', ctrl.getChildren);
router.get('/geo/reverse', ctrl.reverse);
router.get('/geo/search', ctrl.search);

// Admin — sync operations
router.post('/admin/geo/sync/provinces', auth, superAdminOnly, ctrl.syncProvinces);
router.get('/admin/geo/sync/logs', auth, superAdminOnly, ctrl.getSyncLogs);

export default router;