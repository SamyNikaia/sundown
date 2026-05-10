'use client';

import { useState } from 'react';
import { wagerAction } from '@/app/actions/bets';
import { FormError, SubmitButton, useAction } from '@/components/forms';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

type Option = { id: string; label: string };

export function WagerForm({
  betId, options, disabled, myBalance,
}: {
  betId: string;
  options: Option[];
  disabled: boolean;
  myBalance: number;
}) {
  const [state, formAction] = useAction(wagerAction);
  const [optionId, setOptionId] = useState(options[0]?.id ?? '');
  const [amount, setAmount] = useState(100);

  if (disabled) {
    return (
      <div className="card-soft p-5 text-sm text-cream/65">
        Betting is closed for this market.
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-5 space-y-3">
      <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Place a bet</p>
      <input type="hidden" name="betId" value={betId} />
      <input type="hidden" name="optionId" value={optionId} />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setOptionId(o.id)}
            className={
              'rounded-xl border px-3 py-2 text-left text-sm transition ' +
              (optionId === o.id
                ? 'border-gold-300/70 bg-gold-300/10 text-gold-100'
                : 'border-white/10 bg-ink-900/40 text-cream hover:border-gold-300/40')
            }
          >
            {o.label}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-cream/55">Stake</span>
        <div className="mt-1 flex items-center gap-2">
          <input
            name="amount"
            type="number"
            min={1}
            max={myBalance}
            required
            value={amount}
            onChange={(e) => setAmount(Math.max(1, Math.min(myBalance, Number(e.target.value) || 0)))}
            className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-cream focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
          />
          <span className="flex items-center gap-1 text-gold-200">
            <GoldCoin size={14} />
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[50, 100, 250, 500, myBalance].map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setAmount(Math.max(1, Math.min(myBalance, v)))}
              className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-cream/65 hover:border-gold-300/40 hover:text-gold-100"
            >
              {i === 4 ? 'max' : fmtGold(v)}
            </button>
          ))}
        </div>
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Locking in…">
        Lock in {fmtGold(amount)}
      </SubmitButton>
    </form>
  );
}
