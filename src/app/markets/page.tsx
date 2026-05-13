import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { db } from '@/lib/db';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

const CATEGORY_FR: Record<string, string> = {
  NBA: 'NBA',
  Football: 'Football',
  F1: 'F1',
  Crypto: 'Crypto',
  Weather: 'Météo',
  Tech: 'Tech',
  Culture: 'Culture',
};

export default async function MarketsPage() {
  const markets = await db.bet.findMany({
    where: { isPublic: true, status: 'OPEN' },
    orderBy: { closesAt: 'asc' },
    select: {
      id: true, title: true, description: true, category: true, closesAt: true,
      _count: { select: { wagers: true } },
      wagers: { select: { amount: true } },
    },
  });

  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Tableau public</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">Marchés</h1>
          <p className="mt-2 text-sm text-ink-700/65">
            Sélection de la maison. Pari mutuel pur — pas de marge, tout le pot
            va aux gagnants.
          </p>
        </div>
      </header>
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {markets.length === 0 && (
          <div className="card-soft col-span-full p-8 text-center text-ink-700/70">
            Le tableau est vide. Reviens un peu plus tard.
          </div>
        )}
        {markets.map((m) => {
          const pool = m.wagers.reduce((s, w) => s + w.amount, 0);
          const cat = m.category ? (CATEGORY_FR[m.category] ?? m.category) : '';
          return (
            <Link
              key={m.id}
              href={`/bets/${m.id}`}
              className="card group flex flex-col gap-3 p-5 transition hover:border-gold-500/55"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="pill-cool">{cat}</span>
                <span className="flex items-center gap-1 text-xs text-gold-700">
                  <GoldCoin size={11} /> {fmtGold(pool)}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold italic leading-snug text-ink-900 group-hover:text-gold-700">
                {m.title}
              </h3>
              <p className="text-xs uppercase tracking-[0.22em] text-ink-700/55">
                {m._count.wagers} mises · clôture le {m.closesAt.toLocaleDateString('fr-FR')}
              </p>
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
