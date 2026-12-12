import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/requirePermission.js';
import * as ctrl from '../../controllers/socialMedia.controller.js';

const router = Router();
router.use(authenticate);

// Order matters: reorder BEFORE /:id, otherwise "reorder" is treated as an id
router.patch('/reorder', requirePermission('social_media.manage'), ctrl.reorder);

router.get('/', requirePermission('social_media.view'), ctrl.list);
router.post('/', requirePermission('social_media.manage'), ctrl.create);
router.patch('/:id', requirePermission('social_media.manage'), ctrl.update);
router.delete('/:id', requirePermission('social_media.manage'), ctrl.remove);

export default router;