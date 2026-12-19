import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ─────────────────────────────────────────────────────────────
// PUBLIC: donation info (campaigns + supported methods)
// ─────────────────────────────────────────────────────────────
router.get('/donate/info', async (_req, res) => {
  try {
    const campaigns = await prisma.donation_campaigns.findMany({
      where: { is_published: true },
      orderBy: { created_at: 'desc' },
      select: {
        id: true,
        slug: true,
        title_en: true,
        description_en: true,
        goal_amount: true,
        currency: true,
        starts_at: true,
        ends_at: true,
      },
    });

    // Static info about how to donate — no fake payment processing
    const methods = [
      {
        id: 'bank_transfer',
        label: 'Bank Transfer',
        description: 'Contact us for our official bank account details.',
        available: true,
      },
      {
        id: 'mobile_money',
        label: 'Mobile Money (MTN / Airtel)',
        description: 'Contact us for our official mobile money number.',
        available: true,
      },
      {
        id: 'in_person',
        label: 'In-Person Donation',
        description: 'Visit our office in Kigali to donate in person.',
        available: true,
      },
      {
        id: 'online',
        label: 'Online Payment',
        description: 'Online payment gateway coming soon.',
        available: false,
      },
    ];

    res.json({ campaigns, methods });
  } catch (err) {
    console.error('donate_info_error', err);
    res.status(500).json({ error: 'Unable to load donation information' });
  }
});

// ─────────────────────────────────────────────────────────────
// PUBLIC: donation intent (interest form, not a payment)
// ─────────────────────────────────────────────────────────────
router.post('/donate/intent', async (req, res) => {
  try {
    const { full_name, email, phone, amount, currency, campaign_slug, method, notes } = req.body || {};

    if (!full_name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    // Save as a contact message with a DONATION prefix — reuse existing table
    const saved = await prisma.contact_messages.create({
      data: {
        full_name: `[DONATION] ${full_name}`,
        email: String(email).trim().toLowerCase(),
        subject: `Donation interest${campaign_slug ? ' — ' + campaign_slug : ''}${amount ? ' — ' + amount + ' ' + (currency || 'RWF') : ''}`,
        message: [
          `Donor: ${full_name}`,
          phone ? `Phone: ${phone}` : null,
          amount ? `Amount: ${amount} ${currency || 'RWF'}` : 'Amount: (to be discussed)',
          method ? `Preferred method: ${method}` : null,
          campaign_slug ? `Campaign: ${campaign_slug}` : null,
          '',
          notes || '(no additional notes)',
        ].filter(Boolean).join('\n'),
        ip_address: req.ip || null,
        status: 'NEW',
      },
    });

    console.log('donation_intent_saved', { id: saved.id, email: saved.email });

    res.status(201).json({
      success: true,
      message:
        'Thank you for your interest in supporting YTGI. Our team will reach out within 2–3 business days to arrange the donation.',
      id: saved.id,
    });
  } catch (err) {
    console.error('donation_intent_error', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;