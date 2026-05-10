import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { db } from '@/lib/db';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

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
          <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Public board</p>
          <h1 className="mt-2 font-display text-5xl font-bold text-cream">Markets</h1>
          <p className="mt-2 text-sm text-cream/55">
            Curated by the house. Bet against everyone else — parimutuel pools, no margin.
          </p>
        </div>
      </header>
      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {markets.length === 0 && (
          <div className="card-soft col-span-full p-8 text-center text-cream/65">
            The board is empty. Try again later.
          </div>
        )}
        {markets.map((m) => {
          const pool = m.wagers.reduce((s, w) => s + w.amount, 0);
          return (
            <Link
              key={m.id}
              href={`/bets/${m.id}`}
              className="card group flex flex-col gap-3 p-5 transition hover:border-gold-300/60"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="pill-cool">{m.category}</span>
                <span className="flex items-center gap-1 text-xs text-gold-200">
                  <GoldCoin size={11} /> {fmtGold(pool)}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold leading-snug text-cream group-hover:text-gold-100">
                {m.title}
              </h3>
              <p className="text-xs uppercase tracking-[0.22em] text-cream/55">
                {m._count.wagers} wagers · closes {m.closesAt.toLocaleDateString()}
              </p>
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
