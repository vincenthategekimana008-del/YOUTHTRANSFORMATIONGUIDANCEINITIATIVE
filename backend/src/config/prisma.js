import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const globalForPrisma = globalThis;

export const prisma =
  globalForPrisma.__ytgp_prisma ||
  new PrismaClient({
    log: env.IS_PROD ? ['error'] : ['warn', 'error'],
  });

if (!env.IS_PROD) globalForPrisma.__ytgp_prisma = prisma;

process.on('beforeExit', async () => {
  await prisma.$disconnect();
});