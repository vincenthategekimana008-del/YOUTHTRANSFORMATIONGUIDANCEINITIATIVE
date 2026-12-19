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

// LIST students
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
      include: { schools: { select: { name: true, code: true } } },
    });
    res.json(students);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET single student (basic)
router.get('/admin/students/:id', auth, async (req, res) => {
  try {
    const student = await prisma.students.findUnique({
      where: { id: req.params.id },
      include: {
        schools: true,
        group_members: { include: { student_groups: true } },
      },
    });
    if (!student) return res.status(404).json({ error: 'Not found' });
    res.json(student);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Auto-generate student code
async function generateStudentCode() {
  const year = new Date().getFullYear();
  const prefix = `YTGI-${year}-`;
  const last = await prisma.students.findFirst({
    where: { student_code: { startsWith: prefix } },
    orderBy: { student_code: 'desc' },
  });
  let next = 1;
  if (last) {
    const parts = last.student_code.split('-');
    next = parseInt(parts[2] || '0') + 1;
  }
  return `${prefix}${String(next).padStart(4, '0')}`;
}

// CREATE student
router.post('/admin/students', auth, async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      school_id,
      class_level,
      gender,
      date_of_birth,
      guardian_name,
      guardian_phone,
      student_code,
    } = req.body || {};

    // Validation
    if (!first_name || !String(first_name).trim()) {
      return res.status(400).json({ error: 'First name is required' });
    }
    if (!last_name || !String(last_name).trim()) {
      return res.status(400).json({ error: 'Last name is required' });
    }
    if (!school_id) {
      return res.status(400).json({ error: 'School is required' });
    }

    // Verify school exists
    const school = await prisma.schools.findUnique({ where: { id: school_id } });
    if (!school) {
      return res.status(400).json({ error: 'Invalid school' });
    }

    // Auto-generate code if not provided
    let finalCode = student_code ? String(student_code).trim().toUpperCase() : null;
    if (!finalCode) {
      finalCode = await generateStudentCode();
    } else {
      const existing = await prisma.students.findUnique({ where: { student_code: finalCode } });
      if (existing) {
        return res.status(409).json({ error: `Student code "${finalCode}" already exists` });
      }
    }

    const student = await prisma.students.create({
      data: {
        student_code: finalCode,
        first_name: String(first_name).trim(),
        last_name: String(last_name).trim(),
        school_id,
        class_level: class_level || null,
        gender: gender || null,
        date_of_birth: date_of_birth ? new Date(date_of_birth) : null,
        guardian_name: guardian_name || null,
        guardian_phone: guardian_phone || null,
        is_active: true,
      },
    });

    res.status(201).json(student);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Student code already exists' });
    res.status(500).json({ error: e.message });
  }
});

// UPDATE student
router.patch('/admin/students/:id', auth, async (req, res) => {
  try {
    const allowedFields = [
      'first_name', 'last_name', 'school_id', 'class_level', 'gender',
      'date_of_birth', 'guardian_name', 'guardian_phone', 'is_active',
    ];
    const data = {};
    for (const f of allowedFields) {
      if (req.body[f] !== undefined) {
        data[f] = req.body[f] === '' ? null : req.body[f];
      }
    }
    if (data.date_of_birth) {
      data.date_of_birth = new Date(data.date_of_birth);
    }

    const student = await prisma.students.update({
      where: { id: req.params.id },
      data,
    });
    res.json(student);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE (soft) student
router.delete('/admin/students/:id', auth, async (req, res) => {
  try {
    await prisma.students.update({
      where: { id: req.params.id },
      data: { is_active: false },
    });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;