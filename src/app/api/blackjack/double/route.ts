import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import {
  dealerPlay, handTotal, payoutFor, playerHit, publicView, settle,
  type HandState,
} from '@/lib/blackjack';
import { InsufficientFundsError, moveGold } from '@/lib/transactions';

export async function POST() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  try {
    const result = await db.$transaction(async (tx) => {
      const hand = await tx.blackjackHand.findFirst({
        where: { userId: me.id, status: 'PLAYING' },
        select: { id: true, bet: true, state: true },
      });
      if (!hand) return { error: 'Aucune main en cours' as const };

      const state = hand.state as unknown as HandState;
      if (state.player.length !== 2) {
        return { error: 'On ne peut doubler que sur les deux premières cartes' as const };
      }

      // double the stake: debit the same amount the player initially put down
      const additionalBet = hand.bet;
      await moveGold(tx, {
        userId: me.id,
        delta: -additionalBet,
        reason: 'BLACKJACK_BET',
        ref: hand.id,
      });
      const newBet = hand.bet * 2;

      // draw exactly one card, then auto-stand
      playerHit(state);
      const playerTotal = handTotal(state.player).total;

      if (playerTotal > 21) {
        state.revealed = true;
        await tx.blackjackHand.update({
          where: { id: hand.id },
          data: {
            state: state as unknown as object,
            status: 'BUST',
            bet: newBet,
            payout: 0,
            finishedAt: new Date(),
          },
        });
        const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
        return {
          status: 'BUST' as const,
          payout: 0,
          bet: newBet,
          gold: user?.gold ?? 0,
          view: publicView(state, true),
        };
      }

      dealerPlay(state);
      const outcome = settle(state);
      const credit = payoutFor(newBet, outcome);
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
        outcome === 'WON' ? 'WON' :
        outcome === 'BLACKJACK' ? 'BLACKJACK' : 'LOST';

      await tx.blackjackHand.update({
        where: { id: hand.id },
        data: {
          state: state as unknown as object,
          status: dbStatus,
          bet: newBet,
          payout: credit,
          finishedAt: new Date(),
        },
      });

      const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
      return {
        status: dbStatus,
        payout: credit,
        bet: newBet,
        gold: user?.gold ?? 0,
        view: publicView(state, true),
      };
    });

    if ('error' in result) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof InsufficientFundsError) {
      return NextResponse.json({ error: 'Solde insuffisant pour doubler' }, { status: 400 });
    }
    throw e;
  }
}
