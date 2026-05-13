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
    <button type="submit" disabled={pending} className={'btn-gold ' + className}>
      {pending ? (pendingLabel ?? 'En cours…') : children}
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
    <button type={type} disabled={pending} className={'btn-ghost ' + className}>
      {children}
    </button>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg border border-rose-500/45 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 animate-rise">
      {message}
    </p>
  );
}

type Action<T> = (state: T | null, fd: FormData) => Promise<T>;

export function useAction<T extends { error?: string }>(action: Action<T>) {
  return useFormState<T | null, FormData>(action, null);
}
