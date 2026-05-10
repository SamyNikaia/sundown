'use client';

import { createGroupAction, joinGroupAction } from '@/app/actions/groups';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function GroupForms() {
  const [createState, createAction] = useAction(createGroupAction);
  const [joinState, joinAction] = useAction(joinGroupAction);
  return (
    <div className="space-y-5">
      <form action={createAction} className="card p-6 space-y-3">
        <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Open a new room</p>
        <input
          name="name"
          required
          maxLength={40}
          placeholder="Sunset Boys"
          className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
        <FormError message={createState?.error} />
        <SubmitButton className="w-full" pendingLabel="Setting up…">Create group</SubmitButton>
      </form>

      <form action={joinAction} className="card-soft p-6 space-y-3">
        <p className="text-xs uppercase tracking-[0.32em] text-cream/55">Join with a code</p>
        <input
          name="code"
          required
          maxLength={12}
          placeholder="ABC123"
          className="w-full rounded-lg border border-white/10 bg-ink-900/80 px-3 py-2 font-mono uppercase tracking-[0.2em] text-gold-100 placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
        <FormError message={joinState?.error} />
        <SubmitButton className="w-full" pendingLabel="Joining…">Join</SubmitButton>
      </form>
    </div>
  );
}
