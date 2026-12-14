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

router.get('/admin/students/:id/full', auth, async (req, res) => {
  try {
    const student = await prisma.students.findUnique({
      where: { id: req.params.id },
      include: {
        schools: { select: { id: true, name: true, code: true, district: true } },
        group_members: {
          where: { left_on: null },
          include: {
            student_groups: {
              include: { schools: { select: { name: true } } },
            },
          },
        },
        student_plans: {
          orderBy: { version: 'desc' },
          include: {
            student_goals: { orderBy: { created_at: 'asc' } },
            progress_reviews: { orderBy: { review_date: 'desc' }, take: 5 },
          },
        },
        personal_reflections: { orderBy: { created_at: 'desc' }, take: 5 },
      },
    });
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;