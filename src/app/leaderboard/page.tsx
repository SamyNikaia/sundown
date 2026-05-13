import { AppShell } from '@/components/AppShell';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export default async function LeaderboardPage() {
  const me = await requireUser();
  const [byGold, allWagers] = await Promise.all([
    db.user.findMany({
      orderBy: { gold: 'desc' },
      take: 20,
      select: { id: true, username: true, gold: true, createdAt: true },
    }),
    db.wager.findMany({
      where: { payout: { not: null }, bet: { status: 'RESOLVED' } },
      select: { userId: true, amount: true, payout: true },
    }),
  ]);

  type Stat = { user: { id: string; username: string }; bets: number; net: number; winRate: number };
  const map = new Map<string, { wins: number; bets: number; net: number }>();
  for (const w of allWagers) {
    const cur = map.get(w.userId) ?? { wins: 0, bets: 0, net: 0 };
    cur.bets += 1;
    cur.net += (w.payout ?? 0) - w.amount;
    if ((w.payout ?? 0) > w.amount) cur.wins += 1;
    map.set(w.userId, cur);
  }
  const ids = [...map.keys()];
  const users = ids.length
    ? await db.user.findMany({
        where: { id: { in: ids } },
        select: { id: true, username: true },
      })
    : [];
  const byId = new Map(users.map((u) => [u.id, u]));
  const byNet: Stat[] = ids
    .map((id) => {
      const s = map.get(id)!;
      const u = byId.get(id);
      return {
        user: { id, username: u?.username ?? '?' },
        bets: s.bets,
        net: s.net,
        winRate: s.bets ? s.wins / s.bets : 0,
      };
    })
    .filter((s) => s.bets >= 1)
    .sort((a, b) => b.net - a.net)
    .slice(0, 20);

  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Salle des trophées</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">Classement</h1>
        </div>
      </header>
      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="card-soft overflow-hidden">
          <div className="border-b border-ink-700/10 px-6 py-4">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Les plus riches</p>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {byGold.map((u, i) => (
                <tr key={u.id} className={u.id === me.id ? 'bg-gold-500/8' : ''}>
                  <td className="px-6 py-3 text-ink-700/55 w-12">{i + 1}</td>
                  <td className="px-2 py-3 text-ink-900">@{u.username}</td>
                  <td className="px-6 py-3 text-right text-gold-700">
                    <span className="inline-flex items-center gap-1.5">
                      <GoldCoin size={12} /> {fmtGold(u.gold)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card-soft overflow-hidden">
          <div className="border-b border-ink-700/10 px-6 py-4">
            <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Meilleurs parieurs</p>
            <p className="mt-0.5 text-[11px] uppercase tracking-[0.18em] text-ink-700/50">
              au gain net sur les paris réglés
            </p>
          </div>
          {byNet.length === 0 && (
            <div className="px-6 py-10 text-center text-ink-700/60">
              Aucun pari réglé pour l&apos;instant — reviens après la première manche.
            </div>
          )}
          <table className="w-full text-sm">
            <tbody>
              {byNet.map((s, i) => (
                <tr key={s.user.id} className={s.user.id === me.id ? 'bg-gold-500/8' : ''}>
                  <td className="px-6 py-3 text-ink-700/55 w-12">{i + 1}</td>
                  <td className="px-2 py-3 text-ink-900">@{s.user.username}</td>
                  <td className="px-2 py-3 text-ink-700/55 text-xs uppercase tracking-[0.18em]">
                    {Math.round(s.winRate * 100)}% · {s.bets} paris
                  </td>
                  <td className="px-6 py-3 text-right">
                    <span className={
                      s.net >= 0
                        ? 'inline-flex items-center gap-1 text-palm-700'
                        : 'inline-flex items-center gap-1 text-rose-700'
                    }>
                      <GoldCoin size={12} />
                      {s.net >= 0 ? '+' : ''}{fmtGold(s.net)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
