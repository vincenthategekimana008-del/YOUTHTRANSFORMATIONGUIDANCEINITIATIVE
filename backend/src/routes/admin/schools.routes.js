import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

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
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

router.get('/admin/schools', auth, async (_req, res) => {
  try {
    const schools = await prisma.schools.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { students: true } },
      },
    });
    res.json(schools);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/admin/schools', auth, async (req, res) => {
  try {
    const created = await prisma.schools.create({ data: req.body });
    res.status(201).json(created);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/schools/:id', auth, async (req, res) => {
  try {
    const updated = await prisma.schools.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;