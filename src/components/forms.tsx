'use client';

import { useFormStatus, useFormState } from 'react-dom';

export function SubmitButton({
  children, className = '', pendingLabel,
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        'inline-flex items-center justify-center rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-5 py-2.5 ' +
        'text-sm font-semibold uppercase tracking-[0.18em] text-ink-950 shadow-gold transition ' +
        'hover:from-gold-100 hover:to-gold-300 disabled:cursor-not-allowed disabled:opacity-60 ' +
        className
      }
    >
      {pending ? (pendingLabel ?? 'Working…') : children}
    </button>
  );
}

export function GhostButton({
  children, className = '', type = 'submit',
}: {
  children: React.ReactNode;
  className?: string;
  type?: 'submit' | 'button';
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type={type}
      disabled={pending}
      className={
        'inline-flex items-center justify-center rounded-full border border-cream/25 px-4 py-2 ' +
        'text-sm uppercase tracking-[0.18em] text-cream/85 transition hover:border-gold-300/60 hover:text-gold-100 ' +
        'disabled:cursor-not-allowed disabled:opacity-60 ' +
        className
      }
    >
      {children}
    </button>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-hotpink/40 bg-hotpink/10 px-3 py-2 text-sm text-hotpink animate-rise">
      {message}
    </p>
  );
}

type Action<T> = (state: T | null, fd: FormData) => Promise<T>;

export function useAction<T extends { error?: string }>(action: Action<T>) {
  return useFormState<T | null, FormData>(action, null);
}
