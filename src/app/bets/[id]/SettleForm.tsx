'use client';

import { useState } from 'react';
import { settleBetAction } from '@/app/actions/bets';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function SettleForm({
  betId, options,
}: {
  betId: string;
  options: { id: string; label: string }[];
}) {
  const [state, formAction] = useAction(settleBetAction);
  const [optionId, setOptionId] = useState(options[0]?.id ?? '');

  return (
    <form action={formAction} className="card-soft p-5 space-y-3">
      <p className="text-xs uppercase tracking-[0.32em] text-ink-700/65">Régler le pari</p>
      <input type="hidden" name="betId" value={betId} />
      <input type="hidden" name="optionId" value={optionId} />
      <select
        value={optionId}
        onChange={(e) => setOptionId(e.target.value)}
        className="input py-2"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.label}</option>
        ))}
      </select>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Réglage…">
        Trancher
      </SubmitButton>
    </form>
  );
}
