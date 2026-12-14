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

// LIST groups
router.get('/admin/groups', auth, async (req, res) => {
  try {
    const { school_id } = req.query;
    const where = school_id ? { school_id } : {};
    const groups = await prisma.student_groups.findMany({
      where,
      orderBy: { name: 'asc' },
      include: {
        schools: { select: { id: true, name: true, code: true, district: true } },
        _count: { select: { group_members: true } },
      },
    });
    res.json(groups);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET single group with members
router.get('/admin/groups/:id', auth, async (req, res) => {
  try {
    const group = await prisma.student_groups.findUnique({
      where: { id: req.params.id },
      include: {
        schools: true,
        group_members: {
          where: { left_on: null },
          include: {
            students: {
              select: {
                id: true,
                first_name: true,
                last_name: true,
                student_code: true,
                class_level: true,
                is_active: true,
              },
            },
          },
        },
      },
    });
    if (!group) return res.status(404).json({ error: 'Not found' });
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// CREATE group
router.post('/admin/groups', auth, async (req, res) => {
  try {
    const { school_id, name, mentor_id, capacity } = req.body || {};

    if (!school_id || !name) {
      return res.status(400).json({ error: 'school_id and name are required' });
    }

    const school = await prisma.schools.findUnique({ where: { id: school_id } });
    if (!school) return res.status(400).json({ error: 'Invalid school' });

    const existing = await prisma.student_groups.findFirst({
      where: { school_id, name: String(name).trim() },
    });
    if (existing) {
      return res.status(409).json({ error: `Group "${name}" already exists in this school` });
    }

    const group = await prisma.student_groups.create({
      data: {
        school_id,
        name: String(name).trim(),
        mentor_id: mentor_id || null,
        capacity: capacity || 25,
      },
      include: {
        schools: { select: { id: true, name: true, code: true } },
      },
    });
    res.status(201).json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// UPDATE group
router.patch('/admin/groups/:id', auth, async (req, res) => {
  try {
    const { name, mentor_id, capacity } = req.body || {};
    const data = {};
    if (name !== undefined) data.name = String(name).trim();
    if (mentor_id !== undefined) data.mentor_id = mentor_id || null;
    if (capacity !== undefined) data.capacity = capacity;

    const group = await prisma.student_groups.update({
      where: { id: req.params.id },
      data,
    });
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE group (only if empty)
router.delete('/admin/groups/:id', auth, async (req, res) => {
  try {
    const memberCount = await prisma.group_members.count({
      where: { group_id: req.params.id, left_on: null },
    });
    if (memberCount > 0) {
      return res.status(400).json({
        error: `Cannot delete group with ${memberCount} active student(s). Remove students first.`,
      });
    }
    await prisma.student_groups.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ADD student to group
router.post('/admin/groups/:id/members', auth, async (req, res) => {
  try {
    const { student_id } = req.body || {};
    if (!student_id) return res.status(400).json({ error: 'student_id required' });

    const existing = await prisma.group_members.findUnique({
      where: { group_id_student_id: { group_id: req.params.id, student_id } },
    });
    if (existing && !existing.left_on) {
      return res.status(409).json({ error: 'Student is already in this group' });
    }

    if (existing && existing.left_on) {
      // Rejoin
      const updated = await prisma.group_members.update({
        where: { group_id_student_id: { group_id: req.params.id, student_id } },
        data: { left_on: null, joined_on: new Date() },
      });
      return res.status(200).json(updated);
    }

    const member = await prisma.group_members.create({
      data: { group_id: req.params.id, student_id },
    });
    res.status(201).json(member);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// REMOVE student from group
router.delete('/admin/groups/:id/members/:studentId', auth, async (req, res) => {
  try {
    await prisma.group_members.update({
      where: {
        group_id_student_id: { group_id: req.params.id, student_id: req.params.studentId },
      },
      data: { left_on: new Date() },
    });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;