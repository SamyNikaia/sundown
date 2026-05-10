import Link from 'next/link';
import { PalmSilhouette } from '@/components/Palms';
import { GoldCoin } from '@/components/GoldCoin';

const FEATURES = [
  {
    title: 'Bet on anything',
    body: 'Friends-only markets, public sports & culture pools, or whatever you can phrase as a question. House odds optional — split the pool, parimutuel-style.',
  },
  {
    title: 'Gold coins, not money',
    body: 'Every player gets 1 000 gold to start. Wagers, payouts and blackjack all go through a server-side ledger. No way to mint your own — not even a little.',
  },
  {
    title: 'Blackjack at the back room',
    body: 'Sit at the felt against a stone-cold dealer. Standard rules, 6-deck shoe, dealer stands on all 17, blackjack pays 3:2.',
  },
  {
    title: 'A club, not an app',
    body: 'Make a group, send the code to your crew, post a bet, watch the chips fly. Leaderboard tracks who is up and who is delusional.',
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <PalmSilhouette className="pointer-events-none absolute -left-16 top-24 h-[520px] w-auto text-ink-800/60" />
      <PalmSilhouette className="pointer-events-none absolute -right-24 top-12 h-[640px] w-auto -scale-x-100 text-ink-800/50" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pb-20 pt-24 text-center sm:pt-32">
        <span className="pill">South Bay · 1986</span>
        <h1 className="mt-8 font-display text-7xl font-extrabold leading-none tracking-tight text-cream sm:text-8xl md:text-[10rem]">
          <span className="bg-gradient-to-b from-gold-50 via-gold-300 to-sunset-coral bg-clip-text text-transparent">
            Sundown
          </span>
        </h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-cream/75">
          A betting club for friends. Gold coins only — no real money, no regret, plenty of swagger.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-gold-300 to-gold-500 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-ink-950 shadow-gold transition hover:from-gold-100 hover:to-gold-300"
          >
            <GoldCoin size={16} />
            Walk in
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-cream/30 px-6 py-3 text-sm uppercase tracking-[0.2em] text-cream/85 transition hover:border-gold-300/70 hover:text-gold-100"
          >
            Already a member
          </Link>
        </div>

        <div className="deco-line mt-20 w-full max-w-3xl" />

        <div className="mt-12 grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className="card border-glow p-6 text-left"
            >
              <h3 className="font-display text-xl font-bold text-gold-100 glow-gold">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">{f.body}</p>
            </article>
          ))}
        </div>

        <p className="mt-16 text-[11px] uppercase tracking-[0.32em] text-cream/40">
          For entertainment only · no monetary value
        </p>
      </div>
    </div>
  );
}
