'use client';

import { useState, useEffect } from 'react';
import { adminAdjustGoldAction } from '@/app/actions/admin';
import { FormError, SubmitButton, useAction } from '@/components/forms';
import { fmtGold } from '@/components/GoldCoin';

type UserOpt = { id: string; username: string; gold: number };

const QUICK = [1_000, 5_000, 10_000, 50_000, 100_000];

export function AdjustForm({ users, meId }: { users: UserOpt[]; meId: string }) {
  const [state, formAction] = useAction(adminAdjustGoldAction);
  const [targetUserId, setTargetUserId] = useState(meId);
  const [delta, setDelta] = useState(10_000);

  // clear the local input after a successful submit
  useEffect(() => {
    if (state?.ok) setDelta(0);
  }, [state?.ok]);

  const target = users.find((u) => u.id === targetUserId);

  return (
    <form action={formAction} className="card p-6 space-y-4">
      <div>
        <p className="text-xs uppercase tracking-[0.32em] text-rose-700/80">Mouvement</p>
        <h2 className="mt-1 font-display text-2xl font-semibold italic text-ink-900">
          Créditer / débiter
        </h2>
      </div>

      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-ink-700/60">Cible</span>
        <select
          name="targetUserId"
          value={targetUserId}
          onChange={(e) => setTargetUserId(e.target.value)}
          className="input mt-1 py-2"
        >
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              @{u.username}{u.id === meId ? ' (toi)' : ''} — {fmtGold(u.gold)}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-ink-700/60">
          Montant (positif crédite, négatif débite)
        </span>
        <input
          name="delta"
          type="number"
          step={1}
          value={delta}
          onChange={(e) => setDelta(Math.trunc(Number(e.target.value) || 0))}
          required
          className="input mt-1 py-2 tabular-nums"
        />
      </label>

      <div className="flex flex-wrap gap-1.5">
        {QUICK.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setDelta(v)}
            className="rounded-full border border-ink-700/15 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-ink-700/70 hover:border-gold-500/50 hover:text-gold-700"
          >
            +{fmtGold(v)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setDelta(-Math.abs(delta))}
          className="rounded-full border border-ink-700/15 px-2.5 py-0.5 text-[11px] uppercase tracking-[0.18em] text-rose-700 hover:border-rose-500/50"
        >
          inverser
        </button>
      </div>

      <FormError message={state?.error} />
      {state?.ok && (
        <p className="rounded-lg border border-palm-700/40 bg-palm-700/10 px-3 py-2 text-sm text-palm-700 animate-rise">
          Mouvement enregistré.
        </p>
      )}

      <SubmitButton className="w-full" pendingLabel="Validation…">
        {delta >= 0 ? `Créditer ${fmtGold(delta)}` : `Débiter ${fmtGold(-delta)}`}
        {target && (
          <span className="ml-2 text-ink-900/70">à @{target.username}</span>
        )}
      </SubmitButton>
    </form>
  );
}
