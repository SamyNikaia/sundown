'use client';

import { useState, useTransition } from 'react';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

type Card = { rank: string; suit: string };
type View = {
  player: Card[];
  playerTotal: number;
  dealer: Card[];
  dealerTotal: number | null;
  revealed: boolean;
  deckLeft: number;
};
type HandSnapshot = {
  id: string;
  bet: number;
  status: string;
  payout: number | null;
  view: View;
};
type Props = {
  initialGold: number;
  initial: HandSnapshot | null;
};

const CHIPS = [25, 50, 100, 250, 500];

export function BlackjackTable({ initialGold, initial }: Props) {
  const [gold, setGold] = useState(initialGold);
  const [hand, setHand] = useState<HandSnapshot | null>(initial);
  const [bet, setBet] = useState(100);
  const [err, setErr] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [pending, setPending] = useState(false);

  const call = async (path: string, body?: object) => {
    setErr(null);
    setPending(true);
    try {
      const res = await fetch(`/api/blackjack/${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data?.error ?? 'Something went wrong');
        return;
      }
      startTransition(() => {
        setGold(data.gold);
        setHand((prev) => ({
          id: data.handId ?? prev?.id ?? '',
          bet: prev?.bet ?? bet,
          status: data.status,
          payout: data.payout ?? null,
          view: data.view,
        }));
      });
    } finally {
      setPending(false);
    }
  };

  const isLive = hand?.status === 'PLAYING';
  const isFinished = hand && !isLive;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="relative overflow-hidden rounded-3xl border border-gold-300/30 shadow-sunset"
        style={{
          background:
            'radial-gradient(ellipse at center, #1a4030 0%, #0d2a20 70%, #07150f 100%)',
        }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 8px)',
          }}
        />
        <div className="relative px-8 py-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/70">Dealer</p>
              <p className="mt-1 text-sm text-cream/65">
                {hand?.view?.dealerTotal != null ? `Total ${hand.view.dealerTotal}` : 'Showing…'}
              </p>
            </div>
            <span className="rounded-full border border-gold-300/30 px-3 py-1 text-[10px] uppercase tracking-[0.32em] text-gold-200">
              shoe · {hand?.view?.deckLeft ?? '—'}
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {hand?.view?.dealer.map((c, i) => (
              <CardView key={i} card={c} />
            ))}
            {!hand && Array.from({ length: 2 }).map((_, i) => (
              <CardView key={i} card={null} />
            ))}
          </div>

          <div className="mt-12 flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/70">You</p>
              <p className="mt-1 text-sm text-cream/65">
                {hand?.view?.playerTotal != null ? `Total ${hand.view.playerTotal}` : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/70">Stake</p>
              <p className="mt-1 flex items-center justify-end gap-1.5 text-gold-100">
                <GoldCoin size={14} /> {fmtGold(hand?.bet ?? bet)}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {hand?.view?.player.map((c, i) => (
              <CardView key={i} card={c} />
            ))}
            {!hand && Array.from({ length: 2 }).map((_, i) => (
              <CardView key={i} card={null} />
            ))}
          </div>

          {isFinished && hand && (
            <div className="mt-10 rounded-2xl border border-gold-300/40 bg-ink-950/40 px-6 py-4 text-center">
              <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Hand finished</p>
              <p className="mt-2 font-display text-3xl font-bold text-gold-100 glow-gold">
                {labelFor(hand.status)}
              </p>
              <p className="mt-1 text-sm text-cream/65">
                {hand.payout != null && hand.payout > 0
                  ? `Credited ${fmtGold(hand.payout)} to your stack.`
                  : 'House takes the chips.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Your stack</p>
          <p className="mt-1 flex items-baseline gap-2 font-display text-3xl font-bold text-gold-100 glow-gold">
            <GoldCoin size={20} /> {fmtGold(gold)}
          </p>
        </div>

        {!isLive && (
          <div className="card p-5 space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Pick your stake</p>
            <input
              type="number"
              min={1}
              max={gold}
              value={bet}
              onChange={(e) => setBet(Math.max(1, Math.min(gold, Number(e.target.value) || 0)))}
              className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-cream focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
            />
            <div className="flex flex-wrap gap-1.5">
              {CHIPS.map((v) => (
                <button
                  key={v}
                  onClick={() => setBet(Math.max(1, Math.min(gold, v)))}
                  className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-cream/65 hover:border-gold-300/40 hover:text-gold-100"
                >
                  {fmtGold(v)}
                </button>
              ))}
              <button
                onClick={() => setBet(gold)}
                className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-cream/65 hover:border-gold-300/40 hover:text-gold-100"
              >
                max
              </button>
            </div>
            <button
              onClick={() => call('deal', { bet })}
              disabled={pending || bet < 1 || bet > gold}
              className="w-full rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.18em] text-ink-950 shadow-gold transition hover:from-gold-100 hover:to-gold-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? 'Dealing…' : isFinished ? 'New hand' : 'Deal'}
            </button>
          </div>
        )}

        {isLive && (
          <div className="card p-5 space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Your move</p>
            <div className="flex gap-3">
              <button
                onClick={() => call('hit')}
                disabled={pending}
                className="flex-1 rounded-full border border-cream/25 px-4 py-2.5 text-sm uppercase tracking-[0.2em] text-cream/85 transition hover:border-gold-300/60 hover:text-gold-100 disabled:opacity-60"
              >
                Hit
              </button>
              <button
                onClick={() => call('stand')}
                disabled={pending}
                className="flex-1 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-4 py-2.5 text-sm font-semibold uppercase tracking-[0.18em] text-ink-950 shadow-gold transition hover:from-gold-100 hover:to-gold-300 disabled:opacity-60"
              >
                Stand
              </button>
            </div>
          </div>
        )}

        {err && (
          <div className="rounded-lg border border-hotpink/40 bg-hotpink/10 px-3 py-2 text-sm text-hotpink animate-rise">
            {err}
          </div>
        )}
      </div>
    </div>
  );
}

function labelFor(status: string): string {
  switch (status) {
    case 'BLACKJACK': return 'Blackjack!';
    case 'WON': return 'You win';
    case 'LOST': return 'You lose';
    case 'PUSH': return 'Push';
    case 'BUST': return 'Bust';
    case 'STAND': return 'Stand';
    default: return status;
  }
}

function CardView({ card }: { card: Card | null }) {
  const hidden = !card || card.rank === '?' || card.suit === '?';
  const red = card?.suit === '♥' || card?.suit === '♦';
  return (
    <div className={
      'relative h-28 w-20 rounded-xl border shadow-xl transition ' +
      (hidden
        ? 'border-gold-300/30 bg-gradient-to-br from-sunset-pink/40 to-sunset-violet/40'
        : 'border-bone bg-bone text-ink-950')
    }>
      {!hidden && card && (
        <>
          <div className={'absolute left-2 top-2 font-display text-lg font-bold ' + (red ? 'text-sunset-coral' : 'text-ink-950')}>
            {card.rank}
          </div>
          <div className={'absolute right-2 top-2 ' + (red ? 'text-sunset-coral' : 'text-ink-950')}>
            {card.suit}
          </div>
          <div className={'absolute inset-0 flex items-center justify-center text-2xl ' + (red ? 'text-sunset-coral' : 'text-ink-950')}>
            {card.suit}
          </div>
          <div className={'absolute bottom-2 right-2 rotate-180 font-display text-lg font-bold ' + (red ? 'text-sunset-coral' : 'text-ink-950')}>
            {card.rank}
          </div>
        </>
      )}
      {hidden && (
        <div className="absolute inset-2 rounded-md border border-gold-300/40 bg-gradient-to-br from-sunset-pink/20 to-sunset-violet/20" />
      )}
    </div>
  );
}
