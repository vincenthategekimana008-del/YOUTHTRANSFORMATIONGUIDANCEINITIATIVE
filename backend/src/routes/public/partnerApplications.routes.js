import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_ACCESS_SECRET || 'dev-only-change-me';

// ─────────────────────────────────────────────────────────────
// PUBLIC: POST a partner application
// ─────────────────────────────────────────────────────────────
router.post('/become-a-partner', async (req, res) => {
  try {
    const {
      organization_name,
      contact_name,
      email,
      phone,
      organization_type,
      website,
      country,
      partnership_type,
      message,
    } = req.body || {};

    if (!organization_name || !contact_name || !email || !partnership_type || !message) {
      return res.status(400).json({
        error: 'organization_name, contact_name, email, partnership_type, and message are required',
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }
    if (String(message).length < 20) {
      return res.status(400).json({ error: 'Please tell us a bit more about the partnership (at least 20 characters)' });
    }

    // Save as a contact message with a special subject prefix
    // (reuses contact_messages table — no new schema needed)
    const saved = await prisma.contact_messages.create({
      data: {
        full_name: `[PARTNER] ${organization_name} — ${contact_name}`,
        email: String(email).trim().toLowerCase(),
        subject: `Partnership application: ${partnership_type}${country ? ' — ' + country : ''}`,
        message: [
          `Organization: ${organization_name}`,
          `Type: ${organization_type || 'Not specified'}`,
          website ? `Website: ${website}` : null,
          phone ? `Phone: ${phone}` : null,
          `Partnership type: ${partnership_type}`,
          '',
          message,
        ].filter(Boolean).join('\n'),
        ip_address: req.ip || null,
        status: 'NEW',
      },
    });

    console.log('partner_application_saved', { id: saved.id, email: saved.email });

    res.status(201).json({
      success: true,
      message:
        'Thank you for your partnership application. Our team will review it and get back to you within 3–5 business days.',
      id: saved.id,
    });
  } catch (err) {
    console.error('partner_application_error', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ─────────────────────────────────────────────────────────────
// ADMIN: GET all partner applications (protected)
// ─────────────────────────────────────────────────────────────
function auth(req, res, next) {
  const h = req.headers.authorization || '';
  if (!h.startsWith('Bearer ')) return res.status(401).json({ error: 'Auth required' });
  try {
    const p = jwt.verify(h.slice(7), JWT_SECRET);
    req.user = { id: p.sub, roles: p.roles || [] };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

router.get('/admin/partner-applications', auth, async (_req, res) => {
  try {
    const applications = await prisma.contact_messages.findMany({
      where: { full_name: { startsWith: '[PARTNER]' } },
      orderBy: { created_at: 'desc' },
    });
    res.json(applications);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;