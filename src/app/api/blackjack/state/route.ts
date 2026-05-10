import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { publicView, type HandState } from '@/lib/blackjack';

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const hand = await db.blackjackHand.findFirst({
    where: { userId: me.id },
    orderBy: { createdAt: 'desc' },
    select: { id: true, bet: true, status: true, state: true, payout: true },
  });
  const user = await db.user.findUnique({ where: { id: me.id }, select: { gold: true } });
  if (!hand) return NextResponse.json({ hand: null, gold: user?.gold ?? 0 });

  const state = hand.state as unknown as HandState;
  const revealed = hand.status !== 'PLAYING';
  return NextResponse.json({
    hand: {
      id: hand.id,
      bet: hand.bet,
      status: hand.status,
      payout: hand.payout,
      view: publicView(state, revealed),
    },
    gold: user?.gold ?? 0,
  });
}
