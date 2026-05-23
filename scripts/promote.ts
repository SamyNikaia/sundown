import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

async function main() {
  const arg = process.argv[2];
  const role = (process.argv[3] ?? 'ADMIN').toUpperCase();
  if (!arg || (role !== 'ADMIN' && role !== 'USER')) {
    console.error('Usage: npm run promote <username> [ADMIN|USER]');
    process.exit(1);
  }
  try {
    const user = await db.user.update({
      where: { username: arg },
      data: { role: role as 'ADMIN' | 'USER' },
      select: { username: true, role: true, gold: true },
    });
    console.log(`@${user.username} → ${user.role}  (solde ${user.gold})`);
  } catch (e) {
    if ((e as { code?: string }).code === 'P2025') {
      console.error(`User "${arg}" not found.`);
      process.exit(2);
    }
    throw e;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
