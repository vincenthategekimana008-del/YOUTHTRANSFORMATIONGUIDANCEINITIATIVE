// Seed script. Run with: npm run prisma:seed
// Idempotent — safe to run repeatedly.
// Creates only the SUPER_ADMIN test user (the rest were seeded via SQL earlier).

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = 'superadmin@ytgp.test';
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    console.log(`✔ User already exists: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash('ytgi@12345', 10);
  const role = await prisma.role.findUnique({ where: { name: 'SUPER_ADMIN' } });
  if (!role) {
    throw new Error('SUPER_ADMIN role missing. Run the SQL seed scripts first.');
  }

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName: 'Super Admin (Test)',
      isActive: true,
      userRoles: { create: { roleId: role.id } },
    },
  });

  console.log(`✔ Created ${user.email} with password ytgi@12345`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());