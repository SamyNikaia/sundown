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
  { title: 'Les Lakers battent les Warriors à leur prochaine rencontre ?', category: 'NBA',      closesInDays: 14,  options: ['Oui', 'Non'] },
  { title: 'Le PSG gagne son prochain match ?',                            category: 'Football', closesInDays: 7,   options: ['Oui', 'Non'] },
  { title: 'Le Real Madrid termine champion de la Liga cette saison ?',    category: 'Football', closesInDays: 60,  options: ['Oui', 'Non'] },
  { title: 'Qui gagne le prochain Grand Prix ?',                           category: 'F1',       closesInDays: 21,  options: ['Mercedes', 'Red Bull', 'Ferrari', 'Autre'] },
  { title: 'Le Bitcoin clôture au-dessus de 120k$ vendredi ?',             category: 'Crypto',   closesInDays: 5,   options: ['Oui', 'Non'] },
  { title: 'Il pleut à Los Angeles dans les 48 prochaines heures ?',        category: 'Météo',    closesInDays: 2,   options: ['Oui', 'Non'] },
  { title: 'Apple annonce un nouveau produit ce trimestre ?',              category: 'Tech',     closesInDays: 30,  options: ['Oui', 'Non'] },
  { title: 'Le prochain Oscar du meilleur film est une suite ?',           category: 'Culture',  closesInDays: 120, options: ['Oui', 'Non'] },
];

async function main() {
  console.log('seed des marchés publics…');
  // remove untouched public markets so reseeding doesn't accumulate duplicates;
  // anything with a real wager on it stays safe.
  await db.bet.deleteMany({ where: { isPublic: true, wagers: { none: {} } } });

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
  console.log('terminé.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
