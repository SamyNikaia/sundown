'use client';

import { loginAction } from '@/app/actions/auth';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function LoginForm() {
  const [state, formAction] = useAction(loginAction);
  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-cream/65">Username or email</span>
        <input
          name="identifier"
          required
          autoComplete="username"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-ink-900/80 px-4 py-2.5 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-cream/65">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-ink-900/80 px-4 py-2.5 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
