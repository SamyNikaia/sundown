import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';
import { WagerForm } from './WagerForm';
import { SettleForm } from './SettleForm';

export default async function BetPage({ params }: { params: { id: string } }) {
  const me = await requireUser();

  const bet = await db.bet.findUnique({
    where: { id: params.id },
    select: {
      id: true, title: true, description: true, category: true,
      status: true, closesAt: true, resolvedAt: true, resolvedOptionId: true,
      isPublic: true, groupId: true, createdById: true,
      group: { select: { id: true, name: true, ownerId: true } },
      createdBy: { select: { username: true } },
      options: { orderBy: { position: 'asc' }, select: { id: true, label: true } },
      wagers: {
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, amount: true, payout: true, createdAt: true, optionId: true,
          user: { select: { id: true, username: true } },
        },
      },
    },
  });
  if (!bet) notFound();

  if (!bet.isPublic && bet.groupId) {
    const isMember = await db.groupMember.findUnique({
      where: { groupId_userId: { groupId: bet.groupId, userId: me.id } },
      select: { groupId: true },
    });
    if (!isMember) notFound();
  }

  const pool = bet.wagers.reduce((s, w) => s + w.amount, 0);
  const byOption = new Map<string, { count: number; sum: number }>();
  for (const w of bet.wagers) {
    const cur = byOption.get(w.optionId) ?? { count: 0, sum: 0 };
    cur.count += 1;
    cur.sum += w.amount;
    byOption.set(w.optionId, cur);
  }

  const canSettle =
    bet.status !== 'RESOLVED' &&
    bet.status !== 'CANCELED' &&
    (bet.createdById === me.id || bet.group?.ownerId === me.id);

  const closed = bet.closesAt.getTime() < Date.now();
  const myWagers = bet.wagers.filter((w) => w.user.id === me.id);

  return (
    <AppShell>
      <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-cream/55">
        {bet.isPublic && <span className="pill-cool">{bet.category}</span>}
        {bet.group && (
          <Link href={`/groups/${bet.group.id}`} className="pill hover:border-gold-300/60">
            {bet.group.name}
          </Link>
        )}
        <span className={
          bet.status === 'OPEN' && !closed ? 'pill-cool'
          : bet.status === 'RESOLVED' ? 'pill'
          : 'pill-hot'
        }>
          {bet.status === 'OPEN' && closed ? 'CLOSED' : bet.status}
        </span>
      </div>

      <h1 className="mt-4 font-display text-5xl font-bold leading-tight text-cream">{bet.title}</h1>
      {bet.description && (
        <p className="mt-3 max-w-3xl text-sm text-cream/70">{bet.description}</p>
      )}

      <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div className="card-soft p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.32em] text-gold-300/70">Total pool</p>
              <p className="flex items-center gap-2 font-display text-3xl font-bold text-gold-100 glow-gold">
                <GoldCoin size={22} /> {fmtGold(pool)}
              </p>
            </div>
            <div className="mt-6 space-y-3">
              {bet.options.map((o) => {
                const s = byOption.get(o.id) ?? { count: 0, sum: 0 };
                const pct = pool > 0 ? Math.round((s.sum / pool) * 100) : 0;
                const isWinner = bet.resolvedOptionId === o.id;
                return (
                  <div key={o.id} className={
                    'rounded-xl border px-4 py-3 ' +
                    (isWinner
                      ? 'border-gold-300/70 bg-gold-300/10'
                      : 'border-white/10 bg-ink-900/40')
                  }>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-cream">
                        {o.label}
                        {isWinner && (
                          <span className="ml-2 text-[10px] uppercase tracking-[0.32em] text-gold-200">
                            settled
                          </span>
                        )}
                      </span>
                      <span className="text-sm text-cream/65">
                        {s.count} wagers · {fmtGold(s.sum)} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full bg-gradient-to-r from-gold-300 to-sunset-pink"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card-soft p-6">
            <h2 className="font-display text-lg font-bold text-gold-100">Action</h2>
            <ul className="mt-3 divide-y divide-white/5">
              {bet.wagers.length === 0 && (
                <li className="py-4 text-sm text-cream/55">No bets yet. Be the first.</li>
              )}
              {bet.wagers.map((w) => {
                const opt = bet.options.find((o) => o.id === w.optionId);
                const payoutColor =
                  w.payout == null ? 'text-cream/55'
                  : w.payout >= w.amount ? 'text-palm-300' : 'text-hotpink';
                return (
                  <li key={w.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-cream/80">
                      @{w.user.username} · {opt?.label}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-gold-200">
                        <GoldCoin size={11} /> {fmtGold(w.amount)}
                      </span>
                      {w.payout != null && (
                        <span className={`text-xs uppercase tracking-[0.18em] ${payoutColor}`}>
                          {w.payout >= w.amount ? '+' : ''}{fmtGold(w.payout - w.amount)}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="space-y-5">
          <WagerForm
            betId={bet.id}
            options={bet.options}
            disabled={bet.status !== 'OPEN' || closed}
            myBalance={me.gold}
          />
          {myWagers.length > 0 && (
            <div className="card-soft p-5">
              <p className="text-xs uppercase tracking-[0.32em] text-cream/55">Your bets</p>
              <ul className="mt-3 space-y-2 text-sm">
                {myWagers.map((w) => {
                  const opt = bet.options.find((o) => o.id === w.optionId);
                  return (
                    <li key={w.id} className="flex items-center justify-between">
                      <span>{opt?.label}</span>
                      <span className="flex items-center gap-1 text-gold-200">
                        <GoldCoin size={11} /> {fmtGold(w.amount)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          {canSettle && (
            <SettleForm betId={bet.id} options={bet.options} />
          )}
          {bet.createdBy && (
            <p className="text-xs uppercase tracking-[0.22em] text-cream/45">
              opened by @{bet.createdBy.username}
            </p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
