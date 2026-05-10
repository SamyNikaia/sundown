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
  const [options, setOptions] = useState<string[]>(['Yes', 'No']);

  const setAt = (i: number, v: string) =>
    setOptions((arr) => arr.map((x, idx) => (idx === i ? v : x)));

  return (
    <form action={formAction} className="card p-5 space-y-3">
      <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">New bet</p>
      <input type="hidden" name="groupId" value={groupId} />
      <input
        name="title"
        required
        maxLength={140}
        placeholder="Will Marc finish his pizza?"
        className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
      />
      <textarea
        name="description"
        maxLength={500}
        rows={2}
        placeholder="Context (optional)"
        className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-sm text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
      />
      <div className="space-y-2">
        <p className="text-[10px] uppercase tracking-[0.22em] text-cream/55">Options (2–8)</p>
        {options.map((o, i) => (
          <div key={i} className="flex gap-2">
            <input
              name="option"
              required
              maxLength={40}
              value={o}
              onChange={(e) => setAt(i, e.target.value)}
              className="flex-1 rounded-lg border border-white/10 bg-ink-900/80 px-3 py-1.5 text-sm text-cream focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
            />
            {options.length > 2 && (
              <button
                type="button"
                onClick={() => setOptions((arr) => arr.filter((_, idx) => idx !== i))}
                className="rounded-lg border border-white/10 px-2 text-xs text-cream/55 hover:border-hotpink/50 hover:text-hotpink"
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
            className="rounded-lg border border-dashed border-cream/20 px-3 py-1.5 text-xs uppercase tracking-[0.22em] text-cream/65 hover:border-gold-300/60 hover:text-gold-100"
          >
            + add option
          </button>
        )}
      </div>
      <label className="block">
        <span className="text-[10px] uppercase tracking-[0.22em] text-cream/55">Closes at</span>
        <input
          name="closesAt"
          type="datetime-local"
          required
          defaultValue={defaultClose()}
          className="mt-1 w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-sm text-cream focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Opening…">Open the line</SubmitButton>
    </form>
  );
}
