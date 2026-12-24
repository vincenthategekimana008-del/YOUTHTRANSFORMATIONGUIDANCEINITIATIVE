import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
console.log('DATABASE_URL present:', !!process.env.DATABASE_URL);
console.log('co_founders delegate:', typeof prisma.co_founders);
try {
  const tables = await prisma.$queryRawUnsafe(
    "SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name LIKE 'co_founder%' ORDER BY table_name"
  );
  console.log('co_founder tables:', tables.map((t) => t.table_name));
} catch (e) {
  console.log('DB ERROR:', e.message);
}
await prisma.$disconnect();
