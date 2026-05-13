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
      <div className="card-soft p-5 text-sm text-ink-700/65">
        Les mises sont fermées pour ce marché.
      </div>
    );
  }

  return (
    <form action={formAction} className="card p-5 space-y-3">
      <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Placer une mise</p>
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
                ? 'border-gold-500/65 bg-gold-500/10 text-gold-900'
                : 'border-ink-700/15 bg-white/40 text-ink-900 hover:border-gold-500/45')
            }
          >
            {o.label}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-ink-700/60">Mise</span>
        <div className="mt-1 flex items-center gap-2">
          <input
            name="amount"
            type="number"
            min={1}
            max={myBalance}
            required
            value={amount}
            onChange={(e) => setAmount(Math.max(1, Math.min(myBalance, Number(e.target.value) || 0)))}
            className="input py-2"
          />
          <span className="flex items-center gap-1 text-gold-700">
            <GoldCoin size={14} />
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {[50, 100, 250, 500, myBalance].map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setAmount(Math.max(1, Math.min(myBalance, v)))}
              className="rounded-full border border-ink-700/15 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-ink-700/70 hover:border-gold-500/50 hover:text-gold-700"
            >
              {i === 4 ? 'max' : fmtGold(v)}
            </button>
          ))}
        </div>
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="On valide…">
        Valider {fmtGold(amount)}
      </SubmitButton>
    </form>
  );
}
