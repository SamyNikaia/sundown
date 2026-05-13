import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { dealerPlay, payoutFor, publicView, settle, type HandState } from '@/lib/blackjack';
import { moveGold } from '@/lib/transactions';

export async function POST() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const result = await db.$transaction(async (tx) => {
    const hand = await tx.blackjackHand.findFirst({
      where: { userId: me.id, status: 'PLAYING' },
      select: { id: true, bet: true, state: true },
    });
    if (!hand) return { error: 'Aucune main en cours' as const };

    const state = hand.state as unknown as HandState;
    dealerPlay(state);
    const outcome = settle(state);
    const credit = payoutFor(hand.bet, outcome);
    if (credit > 0) {
      await moveGold(tx, {
        userId: me.id,
        delta: credit,
        reason: outcome === 'PUSH' ? 'BLACKJACK_REFUND' : 'BLACKJACK_PAYOUT',
        ref: hand.id,
      });
    }

    const dbStatus =
      outcome === 'PUSH' ? 'PUSH' :
      outcome === 'BLACKJACK' ? 'BLACKJACK' :
      outcome === 'WON' ? 'WON' : 'LOST';

    await tx.blackjackHand.update({
      where: { id: hand.id },
      data: { state: state as unknown as object, status: dbStatus, payout: credit, finishedAt: new Date() },
    });

    const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
    return { status: dbStatus, payout: credit, gold: user?.gold ?? 0, view: publicView(state, true) };
  });

  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
