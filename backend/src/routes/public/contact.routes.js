import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Simple in-memory rate limiter (per IP). For production use redis or express-rate-limit.
const recent = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_PER_WINDOW = 3;

function rateCheck(ip) {
  const now = Date.now();
  const entry = recent.get(ip) || { count: 0, windowStart: now };
  if (now - entry.windowStart > WINDOW_MS) {
    entry.count = 0;
    entry.windowStart = now;
  }
  entry.count += 1;
  recent.set(ip, entry);
  return entry.count <= MAX_PER_WINDOW;
}

router.post('/contact', async (req, res) => {
  try {
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    if (!rateCheck(ip)) {
      return res.status(429).json({ error: 'Too many messages. Please try again later.' });
    }

    console.log('contact_body_received', JSON.stringify(req.body));
console.log('[CONTACT DEBUG] req.body =', JSON.stringify(req.body));
console.log('[CONTACT DEBUG] req.headers.content-type =', req.headers['content-type']);
const { fullName, email, subject, message } = req.body || {};

    if (!fullName || String(fullName).trim().length < 2) {
      return res.status(400).json({ error: 'Please provide your name.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!message || String(message).trim().length < 10) {
      return res.status(400).json({ error: 'Please write a message (at least 10 characters).' });
    }
    if (String(message).length > 5000) {
      return res.status(400).json({ error: 'Message is too long (max 5000 characters).' });
    }

    const saved = await prisma.contact_messages.create({
      data: {
        full_name: String(fullName).trim().slice(0, 255),
        email: String(email).trim().toLowerCase().slice(0, 255),
        subject: subject ? String(subject).trim().slice(0, 255) : null,
        message: String(message).trim(),
        ip_address: ip,
        status: 'NEW',
      },
    });

    console.log('contact_message_saved', { id: saved.id, email: saved.email });

    res.status(201).json({
      success: true,
      message: 'Thank you — your message has been received. We will get back to you soon.',
      id: saved.id,
    });
  } catch (err) {
    console.error('contact_error', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

export default router;