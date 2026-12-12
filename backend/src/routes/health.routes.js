// Health check. Two endpoints:
//   GET /health        — cheap, no DB. Always fast. Proves process is alive.
//   GET /health/db     — pings the DB. Proves Neon connection works.
// Frontend/monitoring hit /health every 30s; /health/db is for humans.

import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ytgp-backend',
    env: env.NODE_ENV,
    time: new Date().toISOString(),
  });
});

router.get('/health/db', async (_req, res, next) => {
  try {
    const t0 = Date.now();
    const rows = await prisma.$queryRaw`
      SELECT
        current_database() AS db,
        current_schema()   AS schema,
        version()          AS version,
        (SELECT COUNT(*) FROM information_schema.tables
         WHERE table_schema = 'public') AS table_count
    `;
    res.json({
      status: 'ok',
      latency_ms: Date.now() - t0,
      ...rows[0],
    });
  } catch (err) {
    next(err);
  }
});

export default router;