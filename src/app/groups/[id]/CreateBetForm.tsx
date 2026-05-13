'use client';

import { useState } from 'react';
import { createBetAction } from '@/app/actions/bets';
import { FormError, SubmitButton, useAction } from '@/components/forms';

const defaultClose = () => {
  const d = new Date(Date.now() + 1000 * 60 * 60 * 24);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export function CreateBetForm({ groupId }: { groupId: string }) {
  const [state, formAction] = useAction(createBetAction);
  const [options, setOptions] = useState<string[]>(['Oui', 'Non']);

  const setAt = (i: number, v: string) =>
    setOptions((arr) => arr.map((x, idx) => (idx === i ? v : x)));

  return (
    <form action={formAction} className="card p-5 space-y-3">
      <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Nouveau pari</p>
      <input type="hidden" name="groupId" value={groupId} />
      <input
        name="title"
        required
        maxLength={140}
        placeholder="Marc finit-il sa pizza ?"
        className="input py-2"
      />
      <textarea
        name="description"
        maxLength={500}
        rows={2}
        placeholder="Contexte (optionnel)"
        className="input py-2 text-sm"
      />
      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-[0.22em] text-ink-700/60">Options (2 à 8)</p>
        {options.map((o, i) => (
          <div key={i} className="flex gap-2">
            <input
              name="option"
              required
              maxLength={40}
              value={o}
              onChange={(e) => setAt(i, e.target.value)}
              className="input py-1.5 text-sm"
            />
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => setOptions((arr) => arr.filter((_, idx) => idx !== i))}
                className="rounded-lg border border-ink-700/15 px-2 text-xs text-ink-700/60 hover:border-rose-500/50 hover:text-rose-700"
              >
                ✕
              </button>
            )}
          </div>
        ))}
        {options.length < 8 && (
          <button
            type="button"
            onClick={() => setOptions((arr) => [...arr, ''])}
            className="rounded-lg border border-dashed border-ink-700/25 px-3 py-1.5 text-xs uppercase tracking-[0.22em] text-ink-700/70 hover:border-gold-500/55 hover:text-gold-700"
          >
            + ajouter une option
          </button>
        )}
      </div>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-ink-700/60">Clôture</span>
        <input
          name="closesAt"
          type="datetime-local"
          required
          defaultValue={defaultClose()}
          className="input mt-1 py-2 text-sm"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Ouverture…">Ouvrir le pari</SubmitButton>
    </form>
  );
}
