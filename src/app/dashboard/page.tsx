import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

const TX_LABELS: Record<string, string> = {
  SIGNUP_BONUS:     'Bonus de bienvenue',
  WAGER_DEBIT:      'Mise placée',
  WAGER_REFUND:     'Mise remboursée',
  WAGER_PAYOUT:     'Gain de pari',
  BLACKJACK_BET:    'Mise blackjack',
  BLACKJACK_PAYOUT: 'Gain blackjack',
  BLACKJACK_REFUND: 'Push blackjack',
  ADMIN_ADJUST:     'Ajustement',
};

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
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Votre solde</p>
          <p className="mt-2 flex items-baseline gap-3 font-display">
            <span className="text-6xl font-semibold italic leading-none text-ink-900">
              {fmtGold(me.gold)}
            </span>
            <GoldCoin size={28} />
          </p>
          <p className="mt-3 text-sm text-ink-700/75">
            Toute mise ou main de blackjack passe par le registre de la maison.
            Tu ne peux pas t&apos;en imprimer — c&apos;est la règle du club.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/markets" className="btn-gold">Voir les marchés</Link>
            <Link href="/groups" className="btn-ghost">Mes cercles</Link>
            <Link
              href="/blackjack"
              className="rounded-full border border-rose-500/45 bg-rose-500/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-rose-700 transition hover:bg-rose-500/20"
            >
              Table de blackjack
            </Link>
          </div>
        </div>

        <div className="card p-6">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Stats rapides</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-ink-700/70">Paris en cours</span>
              <span className="font-semibold text-ink-900">{openWagers.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-700/70">Cercles</span>
              <span className="font-semibold text-ink-900">{groups.length}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-700/70">Mains de blackjack</span>
              <span className="font-semibold text-ink-900">{recentHands}</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-700/70">Membre depuis</span>
              <span className="font-semibold text-ink-900">
                {me.createdAt.toLocaleDateString('fr-FR')}
              </span>
            </li>
          </ul>
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-6">
          <h2 className="font-display text-2xl font-semibold italic text-ink-900">Paris en cours</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-700/55">
            Ce que tu as sur la table
          </p>
          <ul className="mt-4 divide-y divide-ink-700/10">
            {openWagers.length === 0 && (
              <li className="py-6 text-sm text-ink-700/60">
                Rien en jeu — va te choisir un marché.
              </li>
            )}
            {openWagers.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-3 py-3">
                <Link
                  href={`/bets/${w.bet.id}`}
                  className="min-w-0 flex-1 truncate text-sm text-ink-900 hover:text-gold-700"
                >
                  {w.bet.title}
                </Link>
                <span className="hidden text-xs text-ink-700/60 sm:inline">{w.option.label}</span>
                <span className="flex items-center gap-1 text-sm text-gold-700">
                  <GoldCoin size={12} /> {fmtGold(w.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-soft p-6">
          <h2 className="font-display text-2xl font-semibold italic text-ink-900">Registre</h2>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-700/55">
            Tout ce qui a bougé ton solde
          </p>
          <ul className="mt-4 divide-y divide-ink-700/10">
            {recentTxns.length === 0 && (
              <li className="py-6 text-sm text-ink-700/60">Aucune activité pour l&apos;instant.</li>
            )}
            {recentTxns.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                <span className="text-xs uppercase tracking-[0.22em] text-ink-700/60">
                  {TX_LABELS[t.reason] ?? t.reason}
                </span>
                <span className={t.delta >= 0 ? 'font-semibold text-palm-700' : 'font-semibold text-rose-700'}>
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
