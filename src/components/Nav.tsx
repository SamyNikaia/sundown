import Link from 'next/link';
import { logoutAction } from '@/app/actions/auth';
import { GoldCoin, fmtGold } from './GoldCoin';

const ITEMS = [
  { href: '/dashboard', label: 'Lounge' },
  { href: '/markets', label: 'Markets' },
  { href: '/groups', label: 'Groups' },
  { href: '/blackjack', label: 'Blackjack' },
  { href: '/leaderboard', label: 'Leaderboard' },
];

export function Nav({ username, gold }: { username: string; gold: number }) {
  return (
    <header className="sticky top-0 z-40 border-b border-gold-500/15 bg-ink-950/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="font-display text-2xl font-bold tracking-wide text-gold-300 glow-gold">
            Sundown
          </span>
          <span className="hidden text-[10px] uppercase tracking-[0.32em] text-gold-300/60 sm:inline">
            South Bay
          </span>
        </Link>
        <nav className="hidden gap-1 text-sm md:flex">
          {ITEMS.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className="rounded-full px-3 py-1.5 text-cream/80 transition hover:bg-gold-300/10 hover:text-gold-100"
            >
              {it.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full border border-gold-300/40 bg-ink-900/80 px-3 py-1.5 text-sm font-medium tracking-wide text-gold-100 shadow-gold">
            <GoldCoin size={14} />
            {fmtGold(gold)}
          </span>
          <span className="hidden text-xs uppercase tracking-[0.18em] text-cream/55 lg:inline">
            @{username}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-white/15 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-cream/65 transition hover:border-hotpink/50 hover:text-hotpink"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
