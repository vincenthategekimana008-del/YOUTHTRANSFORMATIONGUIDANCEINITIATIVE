import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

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

// LIST all mentors (users with MENTOR role) + their assignments
router.get('/admin/mentors', auth, async (_req, res) => {
  try {
    const mentors = await prisma.users.findMany({
      where: {
        user_roles: { some: { roles: { name: 'MENTOR' } } },
        is_active: true,
      },
      select: {
        id: true,
        full_name: true,
        email: true,
        phone: true,
        created_at: true,
        user_roles: { include: { roles: { select: { name: true } } } },
      },
      orderBy: { full_name: 'asc' },
    });

    // Fetch assignments for all mentors
    const mentorIds = mentors.map((m) => m.id);
    const assignments = await prisma.school_assignments.findMany({
      where: {
        user_id: { in: mentorIds },
        role_type: 'MENTOR',
        ends_on: null,
      },
      include: { schools: { select: { id: true, name: true, code: true } } },
    });

    // Group by mentor
    const assignmentsByMentor = {};
    for (const a of assignments) {
      if (!assignmentsByMentor[a.user_id]) assignmentsByMentor[a.user_id] = [];
      assignmentsByMentor[a.user_id].push(a);
    }

    // Attach to mentors
    const enriched = mentors.map((m) => ({
      ...m,
      assignments: assignmentsByMentor[m.id] || [],
    }));

    res.json(enriched);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET single mentor's assignments
router.get('/admin/mentors/:id/assignments', auth, async (req, res) => {
  try {
    const assignments = await prisma.school_assignments.findMany({
      where: { user_id: req.params.id, ends_on: null },
      include: { schools: { select: { id: true, name: true, code: true } } },
    });
    res.json(assignments);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// CREATE new mentor (user with MENTOR role)
router.post('/admin/mentors', auth, async (req, res) => {
  try {
    const { full_name, email, phone, password } = req.body || {};

    if (!full_name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    // Get MENTOR role
    const mentorRole = await prisma.roles.findUnique({ where: { name: 'MENTOR' } });
    if (!mentorRole) {
      return res.status(500).json({ error: 'MENTOR role not found — run seed first' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
      data: {
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        full_name: full_name.trim(),
        phone: phone || null,
        is_active: true,
        user_roles: {
          create: { role_id: mentorRole.id },
        },
      },
      select: { id: true, full_name: true, email: true, phone: true },
    });

    res.status(201).json(user);
  } catch (e) {
    if (e.code === 'P2002') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: e.message });
  }
});

// UPDATE mentor info
router.patch('/admin/mentors/:id', auth, async (req, res) => {
  try {
    const { full_name, phone } = req.body || {};
    const data = {};
    if (full_name !== undefined) data.full_name = full_name;
    if (phone !== undefined) data.phone = phone;

    const updated = await prisma.users.update({
      where: { id: req.params.id },
      data,
      select: { id: true, full_name: true, email: true, phone: true },
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ASSIGN mentor to school
router.post('/admin/mentors/assign', auth, async (req, res) => {
  try {
    const { user_id, school_id } = req.body || {};
    if (!user_id || !school_id) {
      return res.status(400).json({ error: 'user_id and school_id are required' });
    }

    const existing = await prisma.school_assignments.findFirst({
      where: { user_id, school_id, role_type: 'MENTOR', ends_on: null },
    });
    if (existing) {
      return res.status(409).json({ error: 'Mentor is already assigned to this school' });
    }

    const assignment = await prisma.school_assignments.create({
      data: {
        user_id,
        school_id,
        role_type: 'MENTOR',
        starts_on: new Date(),
      },
    });
    res.status(201).json(assignment);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// UNASSIGN
router.delete('/admin/mentors/assignments/:id', auth, async (req, res) => {
  try {
    await prisma.school_assignments.update({
      where: { id: req.params.id },
      data: { ends_on: new Date() },
    });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;