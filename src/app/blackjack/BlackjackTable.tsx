'use client';

import { useState, useTransition, useMemo, useEffect, useRef } from 'react';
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
  const [pending, setPending] = useState(false);
  const [, startTransition] = useTransition();
  const [resultKey, setResultKey] = useState(0);
  const prevStatus = useRef<string | null>(initial?.status ?? null);

  // bump resultKey when the hand transitions from PLAYING → terminal, to retrigger win/loss animations
  useEffect(() => {
    const status = hand?.status ?? null;
    if (prevStatus.current === 'PLAYING' && status && status !== 'PLAYING') {
      setResultKey((k) => k + 1);
    }
    prevStatus.current = status;
  }, [hand?.status]);

  const call = async (path: string, body?: object) => {
    if (pending) return;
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
        setErr(data?.error ?? 'Quelque chose a foiré');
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
  const finishedClass =
    !isFinished ? '' :
    hand.status === 'WON' || hand.status === 'BLACKJACK' ? 'animate-win-pulse' :
    hand.status === 'LOST' || hand.status === 'BUST' ? 'animate-loss-shake' :
    '';

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <FeltTable
        view={hand?.view ?? null}
        bet={hand?.bet ?? bet}
        finishedClass={finishedClass}
        resultKey={resultKey}
      />

      <div className="space-y-4">
        <div className="card p-5">
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Votre solde</p>
          <p className="mt-1 flex items-baseline gap-2 font-display text-4xl font-semibold italic text-ink-900">
            <GoldCoin size={22} /> {fmtGold(gold)}
          </p>
        </div>

        {!isLive && (
          <div className="card p-5 space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Choisir la mise</p>
            <input
              type="number"
              min={1}
              max={gold}
              value={bet}
              onChange={(e) => setBet(Math.max(1, Math.min(gold, Number(e.target.value) || 0)))}
              className="input py-2"
            />
            <div className="flex flex-wrap gap-1.5">
              {CHIPS.map((v) => (
                <button
                  key={v}
                  onClick={() => setBet(Math.max(1, Math.min(gold, v)))}
                  className="rounded-full border border-ink-700/15 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-ink-700/70 hover:border-gold-500/50 hover:text-gold-700"
                >
                  {fmtGold(v)}
                </button>
              ))}
              <button
                onClick={() => setBet(gold)}
                className="rounded-full border border-ink-700/15 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-ink-700/70 hover:border-gold-500/50 hover:text-gold-700"
              >
                max
              </button>
            </div>
            <button
              onClick={() => call('deal', { bet })}
              disabled={pending || bet < 1 || bet > gold}
              className="btn-gold w-full"
            >
              {pending ? 'Distribution…' : isFinished ? 'Nouvelle main' : 'Distribuer'}
            </button>
          </div>
        )}

        {isLive && (
          <div className="card p-5 space-y-3">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Votre coup</p>
            <div className="flex gap-3">
              <button
                onClick={() => call('hit')}
                disabled={pending}
                className="btn-ghost flex-1"
              >
                Tirer
              </button>
              <button
                onClick={() => call('stand')}
                disabled={pending}
                className="btn-gold flex-1"
              >
                Rester
              </button>
            </div>
          </div>
        )}

        {err && (
          <div className="rounded-lg border border-rose-500/50 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 animate-rise">
            {err}
          </div>
        )}
      </div>
    </div>
  );
}

function FeltTable({
  view, bet, finishedClass, resultKey,
}: {
  view: View | null;
  bet: number;
  finishedClass: string;
  resultKey: number;
}) {
  const playerTotal = view?.playerTotal;
  const dealerTotal = view?.dealerTotal;

  // Stable keys per card so React re-mounts (and re-animates) only when the
  // card's content actually changes — e.g. the dealer hole card flipping over.
  const dealerCards = view?.dealer ?? [];
  const playerCards = view?.player ?? [];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-gold-500/35 shadow-warm preserve-3d"
      style={{
        background:
          'radial-gradient(ellipse at center, #1f5040 0%, #143a2e 60%, #07150f 100%)',
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 9px)',
        }}
      />
      <div className="pointer-events-none absolute inset-3 rounded-2xl border border-gold-500/25" />
      <div className="pointer-events-none absolute inset-x-0 top-1/2 flex justify-center text-[110px] font-display italic text-gold-500/8 select-none">
        Sundown
      </div>

      <div className="relative px-8 py-10">
        {/* dealer row */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/75">Croupier</p>
            <p className="mt-1 text-sm text-cream/75">
              {dealerTotal != null ? `Total ${dealerTotal}` : '—'}
            </p>
          </div>
          <span className="rounded-full border border-gold-500/40 bg-felt-900/40 px-3 py-1 text-[10px] uppercase tracking-[0.32em] text-gold-300/85">
            sabot · {view?.deckLeft ?? '—'}
          </span>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {dealerCards.length > 0
            ? dealerCards.map((c, i) => (
                <CardView
                  key={`d-${i}-${c.rank}-${c.suit}`}
                  card={c}
                  delayMs={i * 110}
                />
              ))
            : <PlaceholderCards count={2} />}
        </div>

        {/* player row */}
        <div key={resultKey} className={'mt-12 ' + finishedClass}>
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/75">Vous</p>
              <p className="mt-1 text-sm text-cream/75">
                {playerTotal != null ? `Total ${playerTotal}` : '—'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/75">Mise</p>
              <p className="mt-1 flex items-center justify-end gap-1.5 text-gold-100">
                <GoldCoin size={14} /> {fmtGold(bet)}
              </p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            {playerCards.length > 0
              ? playerCards.map((c, i) => (
                  <CardView
                    key={`p-${i}-${c.rank}-${c.suit}`}
                    card={c}
                    delayMs={i * 110 + 55}
                  />
                ))
              : <PlaceholderCards count={2} />}
          </div>
        </div>

        {/* outcome banner */}
        {view && playerCards.length > 0 && finishedClass !== '' && (
          <div className="mt-10 rounded-2xl border border-gold-500/45 bg-felt-900/60 px-6 py-4 text-center animate-rise">
            <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/75">Main terminée</p>
            <p className="mt-2 font-display text-3xl font-semibold italic text-gold-100">
              {labelFor(finishedClass)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function labelFor(finishedClass: string): string {
  if (finishedClass === 'animate-win-pulse') return 'Gagné';
  if (finishedClass === 'animate-loss-shake') return 'Perdu';
  return '—';
}

function PlaceholderCards({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-32 w-[88px] rounded-xl border border-gold-500/20 bg-felt-900/40" />
      ))}
    </>
  );
}

function CardView({ card, delayMs }: { card: Card; delayMs: number }) {
  const hidden = card.rank === '?' || card.suit === '?';
  const red = card.suit === '♥' || card.suit === '♦';
  return (
    <div
      className="animate-deal"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className={
        'relative h-32 w-[88px] rounded-xl shadow-[0_10px_22px_-12px_rgba(0,0,0,0.55)] ' +
        (hidden ? 'card-back' : 'card-face')
      }>
        {!hidden && (
          <div
            className="absolute inset-0 rounded-xl bg-paper text-ink-900"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.04)' }}
          >
            <div className={'absolute left-2 top-1.5 leading-none ' + (red ? 'text-rose-700' : 'text-ink-900')}>
              <div className="font-display text-lg font-semibold">{card.rank}</div>
              <div className="text-base">{card.suit}</div>
            </div>
            <div className={'absolute inset-0 flex items-center justify-center text-3xl ' + (red ? 'text-rose-700' : 'text-ink-900')}>
              {card.suit}
            </div>
            <div className={'absolute bottom-1.5 right-2 rotate-180 leading-none ' + (red ? 'text-rose-700' : 'text-ink-900')}>
              <div className="font-display text-lg font-semibold">{card.rank}</div>
              <div className="text-base">{card.suit}</div>
            </div>
          </div>
        )}
        {hidden && (
          <div className="absolute inset-0 overflow-hidden rounded-xl"
            style={{
              background:
                'linear-gradient(135deg, #9b7a48 0%, #c9a062 40%, #9b7a48 80%)',
            }}
          >
            <div className="absolute inset-1.5 rounded-lg border border-cream/40"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,247,230,0.25) 0px, rgba(255,247,230,0.25) 2px, transparent 2px, transparent 6px), repeating-linear-gradient(-45deg, rgba(31,63,51,0.25) 0px, rgba(31,63,51,0.25) 2px, transparent 2px, transparent 6px)',
              }}
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-6 w-6 rotate-45 border border-cream/60 bg-cream/10" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
