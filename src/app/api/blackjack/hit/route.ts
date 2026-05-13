import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { handTotal, playerHit, publicView, type HandState } from '@/lib/blackjack';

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
    playerHit(state);
    const total = handTotal(state.player).total;

    if (total > 21) {
      state.revealed = true;
      await tx.blackjackHand.update({
        where: { id: hand.id },
        data: { state: state as unknown as object, status: 'BUST', payout: 0, finishedAt: new Date() },
      });
      const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
      return { status: 'BUST' as const, payout: 0, gold: user?.gold ?? 0, view: publicView(state, true) };
    }

    await tx.blackjackHand.update({
      where: { id: hand.id },
      data: { state: state as unknown as object },
    });
    const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
    return { status: 'PLAYING' as const, payout: null, gold: user?.gold ?? 0, view: publicView(state) };
  });

  if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json(result);
}
