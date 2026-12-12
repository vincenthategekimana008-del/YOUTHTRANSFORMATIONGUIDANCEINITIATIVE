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

router.get('/admin/students', auth, async (req, res) => {
  try {
    const { search, school_id, limit } = req.query;
    const where = {};
    if (search) {
      where.OR = [
        { first_name: { contains: search, mode: 'insensitive' } },
        { last_name: { contains: search, mode: 'insensitive' } },
        { student_code: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (school_id) where.school_id = school_id;

    const students = await prisma.students.findMany({
      where,
      orderBy: { student_code: 'asc' },
      take: limit ? parseInt(limit) : 500,
      include: {
        schools: { select: { name: true, code: true } },
      },
    });
    res.json(students);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/admin/students/:id', auth, async (req, res) => {
  try {
    const student = await prisma.students.findUnique({
      where: { id: req.params.id },
      include: {
        schools: true,
        student_plans: { orderBy: { version: 'desc' }, take: 1 },
        group_members: { include: { student_groups: true } },
      },
    });
    if (!student) return res.status(404).json({ error: 'Not found' });
    res.json(student);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;