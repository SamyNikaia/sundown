import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { CreateBetForm } from './CreateBetForm';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';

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
          <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Group</p>
          <h1 className="mt-2 font-display text-5xl font-bold text-cream">{group.name}</h1>
          <p className="mt-2 text-sm text-cream/55">
            {group.members.length} members · {group.bets.length} bets
            {group.ownerId === me.id && (
              <span className="ml-2 text-gold-300/80">· you own this</span>
            )}
          </p>
        </div>
        <div className="rounded-2xl border border-gold-300/30 bg-ink-900/80 px-5 py-3 text-center shadow-gold">
          <p className="text-[10px] uppercase tracking-[0.32em] text-gold-300/70">Invite code</p>
          <p className="mt-1 font-mono text-2xl tracking-[0.32em] text-gold-100 glow-gold">{group.joinCode}</p>
        </div>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-gold-100">Bets in this room</h2>
          {group.bets.length === 0 && (
            <div className="card-soft p-6 text-cream/65">
              Nothing on the table yet. Open one →
            </div>
          )}
          {group.bets.map((b) => {
            const pool = b.wagers.reduce((s, w) => s + w.amount, 0);
            return (
              <Link
                key={b.id}
                href={`/bets/${b.id}`}
                className="card flex items-center justify-between gap-4 px-6 py-5 transition hover:border-gold-300/60"
              >
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-cream">{b.title}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-cream/55">
                    {b._count.wagers} wagers · closes {b.closesAt.toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={
                    b.status === 'OPEN' ? 'pill-cool'
                    : b.status === 'RESOLVED' ? 'pill'
                    : 'pill-hot'
                  }>
                    {b.status}
                  </span>
                  <span className="flex items-center gap-1 text-sm text-gold-200">
                    <GoldCoin size={12} /> {fmtGold(pool)} pool
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="space-y-6">
          <CreateBetForm groupId={group.id} />
          <div className="card-soft p-5">
            <p className="text-xs uppercase tracking-[0.32em] text-cream/55">Members</p>
            <ul className="mt-3 space-y-2 text-sm">
              {group.members.map((m) => (
                <li key={m.user.id} className="flex items-center justify-between">
                  <span className="text-cream">@{m.user.username}{m.user.id === me.id && ' (you)'}</span>
                  <span className="flex items-center gap-1 text-gold-200">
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
