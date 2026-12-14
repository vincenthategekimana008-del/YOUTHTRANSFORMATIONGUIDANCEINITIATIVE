import { Router } from 'express';
import jwt from 'jsonwebtoken';
import * as ctrl from '../controllers/coFounders.controller.js';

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

function canManage(req, res, next) {
  const roles = req.user.roles || [];
  const allowed = ['SUPER_ADMIN', 'SYSTEM_ADMIN', 'ADMIN', 'CONTENT_MANAGER'];
  if (!allowed.some((r) => roles.includes(r))) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Public
router.get('/co-founders', ctrl.listPublic);
router.get('/co-founders/:slug', ctrl.getPublicBySlug);

// Admin — main
router.get('/admin/co-founders', auth, canManage, ctrl.listAdmin);
router.get('/admin/co-founders/:id', auth, canManage, ctrl.getById);
router.post('/admin/co-founders', auth, canManage, ctrl.create);
router.patch('/admin/co-founders/:id', auth, canManage, ctrl.update);
router.delete('/admin/co-founders/:id', auth, canManage, ctrl.remove);

// Admin — education
router.post('/admin/co-founders/:id/education', auth, canManage, ctrl.addEducation);
router.patch('/admin/co-founders/:id/education/:childId', auth, canManage, ctrl.updateEducation);
router.delete('/admin/co-founders/:id/education/:childId', auth, canManage, ctrl.deleteEducation);

// Admin — experience
router.post('/admin/co-founders/:id/experience', auth, canManage, ctrl.addExperience);
router.patch('/admin/co-founders/:id/experience/:childId', auth, canManage, ctrl.updateExperience);
router.delete('/admin/co-founders/:id/experience/:childId', auth, canManage, ctrl.deleteExperience);

// Admin — skills
router.post('/admin/co-founders/:id/skills', auth, canManage, ctrl.addSkill);
router.delete('/admin/co-founders/:id/skills/:childId', auth, canManage, ctrl.deleteSkill);

// Admin — achievements
router.post('/admin/co-founders/:id/achievements', auth, canManage, ctrl.addAchievement);
router.delete('/admin/co-founders/:id/achievements/:childId', auth, canManage, ctrl.deleteAchievement);

// Admin — gallery
router.post('/admin/co-founders/:id/gallery', auth, canManage, ctrl.addGalleryItem);
router.delete('/admin/co-founders/:id/gallery/:childId', auth, canManage, ctrl.deleteGalleryItem);

// Admin — social links
router.post('/admin/co-founders/:id/social-links', auth, canManage, ctrl.addSocialLink);
router.patch('/admin/co-founders/:id/social-links/:childId', auth, canManage, ctrl.updateSocialLink);
router.delete('/admin/co-founders/:id/social-links/:childId', auth, canManage, ctrl.deleteSocialLink);

export default router;