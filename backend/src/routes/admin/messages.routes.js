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

router.get('/admin/messages', auth, async (_req, res) => {
  try {
    const messages = await prisma.contact_messages.findMany({
      orderBy: { created_at: 'desc' },
    });
    res.json(messages);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/admin/messages/:id', auth, async (req, res) => {
  try {
    const updated = await prisma.contact_messages.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.delete('/admin/messages/:id', auth, async (req, res) => {
  try {
    await prisma.contact_messages.delete({ where: { id: req.params.id } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;