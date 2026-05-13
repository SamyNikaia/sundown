import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { InsufficientFundsError, moveGold } from '@/lib/transactions';
import {
  dealInitial, freshDeck, isBlackjack, payoutFor, publicView, settle,
  type HandState,
} from '@/lib/blackjack';

const Schema = z.object({ bet: z.number().int().positive().max(1_000_000) });

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid bet' }, { status: 400 });
  }
  const bet = parsed.data.bet;

  const live = await db.blackjackHand.findFirst({
    where: { userId: me.id, status: 'PLAYING' },
    select: { id: true },
  });
  if (live) {
    return NextResponse.json(
      { error: 'Tu as déjà une main en cours. Termine-la d’abord.' },
      { status: 400 },
    );
  }

  try {
    const result = await db.$transaction(async (tx) => {
      const hand = await tx.blackjackHand.create({
        data: {
          userId: me.id,
          bet,
          state: { deck: [], player: [], dealer: [], revealed: false } as object,
          status: 'PLAYING',
        },
        select: { id: true },
      });
      await moveGold(tx, {
        userId: me.id,
        delta: -bet,
        reason: 'BLACKJACK_BET',
        ref: hand.id,
      });

      const state: HandState = {
        deck: freshDeck(6),
        player: [],
        dealer: [],
        revealed: false,
      };
      dealInitial(state);

      // immediate blackjack settles instantly
      if (isBlackjack(state.player) || isBlackjack(state.dealer)) {
        const outcome = settle(state);
        state.revealed = true;
        const credit = payoutFor(bet, outcome);
        if (credit > 0) {
          await moveGold(tx, {
            userId: me.id,
            delta: credit,
            reason: outcome === 'PUSH' ? 'BLACKJACK_REFUND' : 'BLACKJACK_PAYOUT',
            ref: hand.id,
          });
        }
        await tx.blackjackHand.update({
          where: { id: hand.id },
          data: {
            state: state as unknown as object,
            status: outcome === 'PUSH' ? 'PUSH'
              : outcome === 'BLACKJACK' ? 'BLACKJACK'
              : outcome === 'WON' ? 'WON' : 'LOST',
            payout: credit,
            finishedAt: new Date(),
          },
        });
        const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
        return {
          handId: hand.id,
          status: outcome === 'PUSH' ? 'PUSH'
            : outcome === 'BLACKJACK' ? 'BLACKJACK'
            : outcome === 'WON' ? 'WON' : 'LOST',
          payout: credit,
          gold: user?.gold ?? 0,
          view: publicView(state, true),
        };
      }

      await tx.blackjackHand.update({
        where: { id: hand.id },
        data: { state: state as unknown as object },
      });
      const user = await tx.user.findUnique({ where: { id: me.id }, select: { gold: true } });
      return {
        handId: hand.id,
        status: 'PLAYING' as const,
        payout: null,
        gold: user?.gold ?? 0,
        view: publicView(state),
      };
    });
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof InsufficientFundsError) {
      return NextResponse.json({ error: 'Solde insuffisant' }, { status: 400 });
    }
    throw e;
  }
}
