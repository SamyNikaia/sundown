import Link from 'next/link';
import { PalmSilhouette } from '@/components/Palms';
import { GoldCoin } from '@/components/GoldCoin';

const FEATURES = [
  {
    title: 'Pariez sur tout',
    body: 'Cercles privés entre amis, marchés publics sur le sport, la culture, la météo — ou n’importe quoi que vous savez formuler comme une question. Pari mutuel pur, sans marge maison.',
  },
  {
    title: 'Pièces d’or, pas d’argent',
    body: 'Chaque membre démarre avec 1 000 pièces. Les mises, les gains et le blackjack passent tous par un registre serveur. Aucun moyen d’en imprimer, même un peu.',
  },
  {
    title: 'Blackjack au salon arrière',
    body: 'Six jeux mélangés au sabot, le croupier reste à 17 dur ou doux, blackjack paie 3 contre 2. Pas de fioritures, juste la table.',
  },
  {
    title: 'Un club, pas une appli',
    body: 'Ouvre un cercle, partage le code, lance un pari, regarde les jetons danser. Le classement note qui s’envole et qui se cale.',
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <PalmSilhouette className="pointer-events-none absolute -left-16 top-28 h-[520px] w-auto text-palm-700/22" />
      <PalmSilhouette className="pointer-events-none absolute -right-24 top-16 h-[640px] w-auto -scale-x-100 text-palm-700/18" />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 pb-24 pt-24 text-center sm:pt-32">
        <span className="pill">Beverly Hills · Le Club</span>
        <h1 className="mt-8 font-display text-7xl font-semibold italic leading-none tracking-tight text-ink-900 sm:text-8xl md:text-[10rem]">
          Sundown
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-700/80">
          Le club de paris entre amis. Pièces d’or uniquement — pas un centime,
          juste du panache.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup" className="btn-gold">
            <GoldCoin size={16} />
            Ouvrir un compte
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-ink-700/30 px-6 py-3 text-sm uppercase tracking-[0.2em] text-ink-700/85 transition hover:border-gold-500/70 hover:text-gold-700"
          >
            Déjà membre
          </Link>
        </div>

        <div className="deco-line mt-20 w-full max-w-3xl" />

        <div className="mt-12 grid w-full grid-cols-1 gap-5 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <article key={f.title} className="card border-glow p-6 text-left">
              <h3 className="font-display text-2xl font-semibold italic text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700/80">{f.body}</p>
            </article>
          ))}
        </div>

        <p className="mt-16 text-[11px] uppercase tracking-[0.32em] text-ink-700/50">
          Divertissement uniquement · aucune valeur monétaire
        </p>
      </div>
    </div>
  );
}
