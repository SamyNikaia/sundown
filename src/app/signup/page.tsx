import Link from 'next/link';
import { SignupForm } from './SignupForm';
import { PalmSilhouette } from '@/components/Palms';

export default function SignupPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <PalmSilhouette className="pointer-events-none absolute -left-16 top-32 h-[420px] w-auto text-ink-800/45" />
      <PalmSilhouette className="pointer-events-none absolute -right-20 top-48 h-[520px] w-auto -scale-x-100 text-ink-800/40" />
      <div className="relative mx-auto flex max-w-md flex-col items-center px-6 pb-20 pt-24">
        <Link href="/" className="font-display text-3xl font-bold tracking-wide text-gold-300 glow-gold">
          Sundown
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.32em] text-cream/55">Walk in</p>
        <div className="card border-glow mt-10 w-full p-7">
          <SignupForm />
        </div>
        <p className="mt-6 text-sm text-cream/65">
          Already in?{' '}
          <Link href="/login" className="text-gold-200 underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
