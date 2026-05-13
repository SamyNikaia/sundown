import { AppShell } from '@/components/AppShell';
import { BlackjackTable } from './BlackjackTable';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { publicView, type HandState } from '@/lib/blackjack';

export default async function BlackjackPage() {
  const me = await requireUser();
  const hand = await db.blackjackHand.findFirst({
    where: { userId: me.id },
    orderBy: { createdAt: 'desc' },
    select: { id: true, bet: true, status: true, state: true, payout: true },
  });

  let initial:
    | null
    | {
        id: string;
        bet: number;
        status: string;
        payout: number | null;
        view: ReturnType<typeof publicView>;
      } = null;

  if (hand) {
    const state = hand.state as unknown as HandState;
    initial = {
      id: hand.id,
      bet: hand.bet,
      status: hand.status,
      payout: hand.payout,
      view: publicView(state, hand.status !== 'PLAYING'),
    };
  }

  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Le salon privé</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">Blackjack</h1>
          <p className="mt-2 text-sm text-ink-700/65">
            Sabot 6 jeux · le croupier reste à 17 · blackjack paie 3 contre 2
          </p>
        </div>
      </header>
      <section className="mt-10">
        <BlackjackTable initialGold={me.gold} initial={initial} />
      </section>
    </AppShell>
  );
}
