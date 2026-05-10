'use client';

import { signupAction } from '@/app/actions/auth';
import { GoldCoin } from '@/components/GoldCoin';
import { FormError, SubmitButton, useAction } from '@/components/forms';

export function SignupForm() {
  const [state, formAction] = useAction(signupAction);
  return (
    <form action={formAction} className="space-y-4">
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-cream/65">Username</span>
        <input
          name="username"
          required
          minLength={3}
          maxLength={20}
          autoComplete="username"
          pattern="[a-zA-Z0-9_]{3,20}"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-ink-900/80 px-4 py-2.5 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-cream/65">Email</span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-ink-900/80 px-4 py-2.5 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <label className="block">
        <span className="text-xs uppercase tracking-[0.22em] text-cream/65">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-ink-900/80 px-4 py-2.5 text-cream placeholder:text-cream/30 focus:border-gold-300/60 focus:outline-none focus:ring-2 focus:ring-gold-300/30"
        />
      </label>
      <FormError message={state?.error} />
      <SubmitButton className="w-full" pendingLabel="Walking in…">
        Open my account
      </SubmitButton>
      <p className="flex items-center justify-center gap-1.5 pt-1 text-xs uppercase tracking-[0.22em] text-cream/55">
        starting balance
        <span className="flex items-center gap-1 text-gold-200">
          <GoldCoin size={12} /> 1 000
        </span>
      </p>
    </form>
  );
}
