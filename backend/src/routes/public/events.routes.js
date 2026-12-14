import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// GET /events — published events. scope=upcoming|past|all (default upcoming)
router.get('/events', async (req, res) => {
  try {
    const { scope = 'upcoming', category, limit = 50, offset = 0 } = req.query;
    const where = { is_published: true };
    if (category && category !== 'ALL') where.category = category;
    const now = new Date();
    if (scope === 'upcoming') where.starts_at = { gte: now };
    if (scope === 'past') where.starts_at = { lt: now };

    const [items, total] = await Promise.all([
      prisma.events.findMany({
        where,
        orderBy: { starts_at: scope === 'past' ? 'desc' : 'asc' },
        skip: Number(offset) || 0,
        take: Math.min(Number(limit) || 50, 100),
      }),
      prisma.events.count({ where }),
    ]);
    res.json({ items, total });
  } catch (err) {
    console.error('events_list_error', err);
    res.status(500).json({ error: 'Unable to load events' });
  }
});

// GET /events/:slug — public event detail
router.get('/events/:slug', async (req, res) => {
  try {
    const event = await prisma.events.findFirst({
      where: { slug: req.params.slug, is_published: true },
    });
    if (!event) return res.status(404).json({ error: 'Event not found' });
    res.json(event);
  } catch (err) {
    console.error('events_detail_error', err);
    res.status(500).json({ error: 'Unable to load event' });
  }
});

export default router;
