'use client';

import { signupAction } from '@/app/actions/auth';
import { GoldCoin } from '@/components/GoldCoin';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function SignupForm() {
  const [state, formAction] = useAction(signupAction);
  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-ink-700/70">Pseudo</span>
        <input
          name="username"
          required
          minLength={3}
          maxLength={20}
          autoComplete="username"
          pattern="[a-zA-Z0-9_]{3,20}"
          className="input mt-1.5"
        />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-ink-700/70">Email</span>
        <input name="email" type="email" required autoComplete="email" className="input mt-1.5" />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-ink-700/70">Mot de passe</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="input mt-1.5"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Création…">Ouvrir mon compte</SubmitButton>
      <p className="flex items-center justify-center gap-1.5 pt-1 text-xs uppercase tracking-[0.22em] text-ink-700/55">
        solde de départ
        <span className="flex items-center gap-1 text-gold-700">
          <GoldCoin size={12} /> 1 000
        </span>
      </p>
    </form>
  );
}
