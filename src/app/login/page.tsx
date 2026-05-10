import Link from 'next/link';
import { LoginForm } from './LoginForm';
import { PalmSilhouette } from '@/components/Palms';

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <PalmSilhouette className="pointer-events-none absolute -left-16 top-32 h-[420px] w-auto text-ink-800/45" />
      <PalmSilhouette className="pointer-events-none absolute -right-20 top-48 h-[520px] w-auto -scale-x-100 text-ink-800/40" />
      <div className="relative mx-auto flex max-w-md flex-col items-center px-6 pb-20 pt-24">
        <Link href="/" className="font-display text-3xl font-bold tracking-wide text-gold-300 glow-gold">
          Sundown
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.32em] text-cream/55">Welcome back</p>
        <div className="card border-glow mt-10 w-full p-7">
          <LoginForm />
        </div>
        <p className="mt-6 text-sm text-cream/65">
          New here?{' '}
          <Link href="/signup" className="text-gold-200 underline-offset-4 hover:underline">
            Open an account
          </Link>
        </p>
      </div>
    </div>
  );
}
