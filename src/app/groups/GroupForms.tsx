'use client';

import { createGroupAction, joinGroupAction } from '@/app/actions/groups';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function GroupForms() {
  const [createState, createAction] = useAction(createGroupAction);
  const [joinState, joinAction] = useAction(joinGroupAction);
  return (
    <div className="space-y-5">
      <form action={createAction} className="card p-6 space-y-3">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Ouvrir un nouveau cercle</p>
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Les Boys du Sunset"
          className="input"
        />
        <FormError message={createState?.error} />
        <SubmitButton className="w-full" pendingLabel="Création…">Créer le cercle</SubmitButton>
      </form>

      <form action={joinAction} className="card-soft p-6 space-y-3">
        <p className="text-xs uppercase tracking-[0.32em] text-ink-700/65">Rejoindre avec un code</p>
        <input
          name="code"
          required
          maxLength={12}
          placeholder="ABC123"
          className="input font-mono uppercase tracking-[0.2em] text-gold-700"
        />
        <FormError message={joinState?.error} />
        <SubmitButton className="w-full" pendingLabel="On vous fait entrer…">Rejoindre</SubmitButton>
      </form>
    </div>
  );
}
