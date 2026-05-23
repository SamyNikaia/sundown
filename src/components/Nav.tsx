import Link from 'next/link';
import { logoutAction } from '@/app/actions/auth';
import { GoldCoin, fmtGold } from './GoldCoin';

const ITEMS = [
  { href: '/dashboard', label: 'Salon' },
  { href: '/markets', label: 'Marchés' },
  { href: '/groups', label: 'Cercles' },
  { href: '/blackjack', label: 'Blackjack' },
  { href: '/leaderboard', label: 'Classement' },
];

export function Nav({
  username, gold, isAdmin,
}: { username: string; gold: number; isAdmin: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/10 bg-cream/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="font-display text-3xl font-semibold italic tracking-tight text-ink-900">
            Sundown
          </span>
          <span className="hidden text-[10px] uppercase tracking-[0.32em] text-gold-700/70 sm:inline">
            Beverly Hills
          </span>
        </Link>
        <nav className="hidden gap-1 text-sm md:flex">
          {ITEMS.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className="rounded-full px-3 py-1.5 text-ink-700/85 transition hover:bg-ink-700/5 hover:text-ink-900"
            >
              {it.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className="rounded-full border border-rose-500/45 px-3 py-1.5 text-rose-700 transition hover:bg-rose-500/10"
            >
              Admin
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full border border-gold-500/40 bg-white/70 px-3 py-1.5 text-sm font-medium tracking-wide text-gold-900 shadow-gold">
            <GoldCoin size={14} />
            {fmtGold(gold)}
          </span>
          <span className="hidden text-xs uppercase tracking-[0.18em] text-ink-700/60 lg:inline">
            @{username}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="rounded-full border border-ink-700/20 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-ink-700/75 transition hover:border-rose-500/55 hover:text-rose-700"
            >
              Sortir
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
