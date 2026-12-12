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

function superAdminOnly(req, res, next) {
  if (!req.user.roles.includes('SUPER_ADMIN') && !req.user.roles.includes('SYSTEM_ADMIN')) {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// ─────────────────────────────────────────────────────────────
// PUBLIC: Subscribe
// ─────────────────────────────────────────────────────────────
router.post('/newsletter/subscribe', async (req, res) => {
  try {
    const { email, full_name, source } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }
    const cleanEmail = String(email).trim().toLowerCase();

    // Upsert: if already subscribed, don't error; just reactivate
    const existing = await prisma.newsletter_subscribers.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      if (existing.is_active) {
        return res.status(200).json({ success: true, message: "You're already subscribed." });
      }
      await prisma.newsletter_subscribers.update({
        where: { email: cleanEmail },
        data: { is_active: true, unsubscribed_at: null, subscribed_at: new Date() },
      });
      return res.status(200).json({ success: true, message: 'Welcome back — you are resubscribed.' });
    }

    await prisma.newsletter_subscribers.create({
      data: {
        email: cleanEmail,
        full_name: full_name || null,
        source: source || 'footer',
        is_active: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing. You will receive YTGP updates at this email.',
    });
  } catch (err) {
    console.error('newsletter_subscribe_error', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────
// ADMIN: List subscribers
// ─────────────────────────────────────────────────────────────
router.get('/admin/newsletter', auth, superAdminOnly, async (_req, res) => {
  try {
    const rows = await prisma.newsletter_subscribers.findMany({
      orderBy: { subscribed_at: 'desc' },
    });
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─────────────────────────────────────────────────────────────
// ADMIN: Deactivate subscriber
// ─────────────────────────────────────────────────────────────
router.patch('/admin/newsletter/:id', auth, superAdminOnly, async (req, res) => {
  try {
    const updated = await prisma.newsletter_subscribers.update({
      where: { id: req.params.id },
      data: { is_active: req.body.is_active, unsubscribed_at: req.body.is_active ? null : new Date() },
    });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;