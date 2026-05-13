'use client';

import { loginAction } from '@/app/actions/auth';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function LoginForm() {
  const [state, formAction] = useAction(loginAction);
  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-ink-700/70">Identifiant ou email</span>
        <input
          name="identifier"
          required
          autoComplete="username"
          className="input mt-1.5"
        />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-ink-700/70">Mot de passe</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="input mt-1.5"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Connexion…">Se connecter</SubmitButton>
    </form>
  );
}
