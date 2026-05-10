import { PrismaClient } from '@prisma/client';

const db = new PrismaClient();

type Market = {
  title: string;
  description?: string;
  category: string;
  closesInDays: number;
  options: string[];
};

const MARKETS: Market[] = [
  { title: 'Lakers beat the Warriors next time they meet?', category: 'NBA', closesInDays: 14, options: ['Yes', 'No'] },
  { title: 'PSG win the next match?',                       category: 'Football', closesInDays: 7, options: ['Yes', 'No'] },
  { title: 'Real Madrid win La Liga this season?',          category: 'Football', closesInDays: 60, options: ['Yes', 'No'] },
  { title: 'Mercedes top constructors at the next GP?',     category: 'F1', closesInDays: 21, options: ['Mercedes', 'Red Bull', 'Ferrari', 'Other'] },
  { title: 'Bitcoin closes above $120k this Friday?',       category: 'Crypto', closesInDays: 5, options: ['Yes', 'No'] },
  { title: 'It rains in Los Angeles in the next 48h?',      category: 'Weather', closesInDays: 2, options: ['Yes', 'No'] },
  { title: 'Apple announces a new product this quarter?',   category: 'Tech', closesInDays: 30, options: ['Yes', 'No'] },
  { title: 'Next Oscar Best Picture is a sequel?',          category: 'Culture', closesInDays: 120, options: ['Yes', 'No'] },
];

async function main() {
  console.log('seeding public markets…');
  const now = Date.now();

  for (const m of MARKETS) {
    const existing = await db.bet.findFirst({
      where: { title: m.title, isPublic: true },
    });
    if (existing) continue;

    await db.bet.create({
      data: {
        title: m.title,
        description: m.description ?? null,
        category: m.category,
        isPublic: true,
        closesAt: new Date(now + m.closesInDays * 86400_000),
        options: { create: m.options.map((label, i) => ({ label, position: i })) },
      },
    });
    console.log(`  + ${m.title}`);
  }

  console.log('done.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
