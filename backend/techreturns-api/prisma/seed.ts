import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminPass = await bcrypt.hash('Admin123!', 10);
  const userPass = await bcrypt.hash('User123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@techreturns.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@techreturns.com',
      password: adminPass,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@techreturns.com' },
    update: {},
    create: {
      name: 'User',
      email: 'user@techreturns.com',
      password: userPass,
      role: 'USER',
    },
  });

  console.log('✅ Seed listo: admin y user creados');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
