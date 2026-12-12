// Public endpoint — no auth. Returns only active links, ordered.
// Used by the public site footer and home page.

import { Router } from 'express';
import { prisma } from '../../config/prisma.js';

const router = Router();

router.get('/social-media', async (_req, res, next) => {
  try {
    const links = await prisma.socialMediaLink.findMany({
      where: { isActive: true },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        platformName: true,
        profileUrl: true,
        iconName: true,
        displayOrder: true,
      },
    });
    res.set('Cache-Control', 'public, max-age=300');
    res.json(links);
  } catch (err) { next(err); }
});

export default router;