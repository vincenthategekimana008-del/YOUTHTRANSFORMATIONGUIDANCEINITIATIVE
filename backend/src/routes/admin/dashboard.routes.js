import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

// Simple auth middleware (inline — server.js already handles CORS, body parsing)
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    req.user = { id: payload.sub, roles: payload.roles || [] };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireSuperAdmin(req, res, next) {
  if (!req.user || !req.user.roles.includes('SUPER_ADMIN')) {
    return res.status(403).json({ error: 'Super Admin access required' });
  }
  next();
}

router.get('/admin/dashboard/stats', authenticate, requireSuperAdmin, async (_req, res) => {
  try {
    const [
      totalSchools,
      totalStudents,
      totalUsers,
      totalMessages,
      recentMessages,
      recentUsers,
    ] = await Promise.all([
      prisma.schools.count(),
      prisma.students.count(),
      prisma.users.count(),
      prisma.contact_messages.count(),
      prisma.contact_messages.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { id: true, full_name: true, email: true, subject: true, status: true, created_at: true },
      }),
      prisma.users.findMany({
        take: 5,
        orderBy: { created_at: 'desc' },
        select: { id: true, email: true, full_name: true, created_at: true },
      }),
    ]);

    res.json({
      counts: { schools: totalSchools, students: totalStudents, users: totalUsers, messages: totalMessages },
      recentMessages,
      recentUsers,
    });
  } catch (err) {
    console.error('dashboard_stats_error', err);
    res.status(500).json({ error: 'Unable to load dashboard stats' });
  }
});

export default router;