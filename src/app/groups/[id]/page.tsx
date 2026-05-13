import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { CreateBetForm } from './CreateBetForm';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

const STATUS_LABELS: Record<string, string> = {
  OPEN: 'OUVERT',
  CLOSED: 'CLÔTURÉ',
  RESOLVED: 'RÉGLÉ',
  CANCELED: 'ANNULÉ',
};

export default async function GroupPage({ params }: { params: { id: string } }) {
  const me = await requireUser();

  const group = await db.group.findUnique({
    where: { id: params.id },
    select: {
      id: true, name: true, joinCode: true, ownerId: true, createdAt: true,
      members: {
        orderBy: { joinedAt: 'asc' },
        select: { joinedAt: true, user: { select: { id: true, username: true, gold: true } } },
      },
      bets: {
        orderBy: [{ status: 'asc' }, { closesAt: 'asc' }],
        select: {
          id: true, title: true, status: true, closesAt: true,
          _count: { select: { wagers: true } },
          wagers: { select: { amount: true } },
        },
      },
    },
  });
  if (!group) notFound();

  const isMember = group.members.some((m) => m.user.id === me.id);
  if (!isMember) notFound();

  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Cercle</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">{group.name}</h1>
          <p className="mt-2 text-sm text-ink-700/65">
            {group.members.length} membres · {group.bets.length} paris
            {group.ownerId === me.id && (
              <span className="ml-2 text-gold-700/85">· vous êtes le propriétaire</span>
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-gold-500/40 bg-white/80 px-5 py-3 text-center shadow-gold">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-700/75">Code d&apos;invitation</p>
          <p className="mt-1 font-mono text-2xl tracking-[0.32em] text-gold-700">{group.joinCode}</p>
        </div>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-semibold italic text-ink-900">Paris du cercle</h2>
          {group.bets.length === 0 && (
            <div className="card-soft p-6 text-ink-700/75">
              Aucun pari sur la table. Ouvres-en un →
            </div>
          )}
          {group.bets.map((b) => {
            const pool = b.wagers.reduce((s, w) => s + w.amount, 0);
            return (
              <Link
                key={b.id}
                href={`/bets/${b.id}`}
                className="card flex items-center justify-between gap-4 px-6 py-5 transition hover:border-gold-500/55"
              >
                <div className="min-w-0">
                  <p className="font-display text-xl font-semibold italic text-ink-900">{b.title}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-700/60">
                    {b._count.wagers} mises · clôture le {b.closesAt.toLocaleString('fr-FR')}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={
                    b.status === 'OPEN' ? 'pill-cool'
                    : b.status === 'RESOLVED' ? 'pill'
                    : 'pill-hot'
                  }>
                    {STATUS_LABELS[b.status] ?? b.status}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-gold-700">
                    <GoldCoin size={12} /> {fmtGold(pool)} en jeu
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="space-y-6">
          <CreateBetForm groupId={group.id} />
          <div className="card-soft p-5">
            <p className="text-xs uppercase tracking-[0.32em] text-ink-700/65">Membres</p>
            <ul className="mt-3 space-y-2 text-sm">
              {group.members.map((m) => (
                <li key={m.user.id} className="flex items-center justify-between">
                  <span className="text-ink-900">@{m.user.username}{m.user.id === me.id && ' (vous)'}</span>
                  <span className="flex items-center gap-1 text-gold-700">
                    <GoldCoin size={11} /> {fmtGold(m.user.gold)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
