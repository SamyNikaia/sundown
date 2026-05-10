import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export default async function DashboardPage() {
  const me = await requireUser();

  const [groups, openWagers, recentTxns, recentHands] = await Promise.all([
    db.group.findMany({
      where: { members: { some: { userId: me.id } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, name: true, _count: { select: { members: true, bets: true } } },
    }),
    db.wager.findMany({
      where: { userId: me.id, bet: { status: 'OPEN' } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true, amount: true,
        bet: { select: { id: true, title: true, closesAt: true } },
        option: { select: { label: true } },
      },
    }),
    db.transaction.findMany({
      where: { userId: me.id },
      orderBy: { createdAt: 'desc' },
      take: 8,
      select: { id: true, delta: true, reason: true, createdAt: true },
    }),
    db.blackjackHand.count({ where: { userId: me.id, status: { not: 'PLAYING' } } }),
  ]);

  return (
    <AppShell>
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card border-glow lg:col-span-2 p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Your balance</p>
          <p className="mt-2 flex items-baseline gap-3 font-display">
            <span className="text-6xl font-extrabold leading-none text-gold-100 glow-gold">
              {fmtGold(me.gold)}
            </span>
            <GoldCoin size={28} />
          </p>
          <p className="mt-3 text-sm text-cream/65">
            All wagers and blackjack moves go through the house ledger. You can&apos;t mint your own — it&apos;s the law of the club.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/markets"
              className="rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink-950 shadow-gold transition hover:from-gold-100 hover:to-gold-300"
            >
              Browse markets
            </Link>
            <Link
              href="/groups/new"
              className="rounded-full border border-cream/25 px-4 py-2 text-xs uppercase tracking-[0.2em] text-cream/85 transition hover:border-gold-300/60 hover:text-gold-100"
            >
              New group
            </Link>
            <Link
              href="/blackjack"
              className="rounded-full border border-hotpink/40 bg-hotpink/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-hotpink transition hover:bg-hotpink/20"
            >
              Blackjack table
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Quick stats</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-cream/65">Open wagers</span>
              <span className="font-semibold text-cream">{openWagers.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-cream/65">Groups</span>
              <span className="font-semibold text-cream">{groups.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-cream/65">Blackjack hands</span>
              <span className="font-semibold text-cream">{recentHands}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-cream/65">Member since</span>
              <span className="font-semibold text-cream">
                {me.createdAt.toLocaleDateString()}
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-6">
          <h2 className="font-display text-xl font-bold text-gold-100">Open wagers</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-cream/45">
            What you have on the table
          </p>
          <ul className="mt-4 divide-y divide-white/5">
            {openWagers.length === 0 && (
              <li className="py-6 text-sm text-cream/55">
                Nothing in flight — go pick a market.
              </li>
            )}
            {openWagers.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 py-3">
                <Link
                  href={`/bets/${w.bet.id}`}
                  className="min-w-0 flex-1 truncate text-sm text-cream hover:text-gold-100"
                >
                  {w.bet.title}
                </Link>
                <span className="hidden text-xs text-cream/55 sm:inline">{w.option.label}</span>
                <span className="flex items-center gap-1 text-sm text-gold-200">
                  <GoldCoin size={12} /> {fmtGold(w.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-soft p-6">
          <h2 className="font-display text-xl font-bold text-gold-100">Ledger</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-cream/45">
            Everything that moved your gold
          </p>
          <ul className="mt-4 divide-y divide-white/5">
            {recentTxns.length === 0 && (
              <li className="py-6 text-sm text-cream/55">No activity yet.</li>
            )}
            {recentTxns.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                <span className="text-xs uppercase tracking-[0.22em] text-cream/55">
                  {t.reason.replaceAll('_', ' ')}
                </span>
                <span className={t.delta >= 0 ? 'font-semibold text-palm-300' : 'font-semibold text-hotpink'}>
                  {t.delta >= 0 ? '+' : ''}{fmtGold(t.delta)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
