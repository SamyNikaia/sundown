import { AppShell } from '@/components/AppShell';
import { GoldCoin, fmtGold } from '@/components/GoldCoin';
import { db } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { AdjustForm } from './AdjustForm';

const TX_LABELS: Record<string, string> = {
  SIGNUP_BONUS:     'Bonus de bienvenue',
  WAGER_DEBIT:      'Mise placée',
  WAGER_REFUND:     'Mise remboursée',
  WAGER_PAYOUT:     'Gain de pari',
  BLACKJACK_BET:    'Mise blackjack',
  BLACKJACK_PAYOUT: 'Gain blackjack',
  BLACKJACK_REFUND: 'Push blackjack',
  ADMIN_ADJUST:     'Régie',
};

export default async function AdminPage() {
  const me = await requireAdmin();

  const [users, recentAdjusts] = await Promise.all([
    db.user.findMany({
      orderBy: [{ role: 'desc' }, { gold: 'desc' }],
      select: { id: true, username: true, gold: true, role: true },
    }),
    db.transaction.findMany({
      where: { reason: 'ADMIN_ADJUST' },
      orderBy: { createdAt: 'desc' },
      take: 12,
      select: {
        id: true, delta: true, createdAt: true, ref: true,
        user: { select: { id: true, username: true } },
      },
    }),
  ]);

  const usersById = new Map(users.map((u) => [u.id, u]));

  return (
    <AppShell>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-rose-700/80">Régie de la maison</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">Admin</h1>
          <p className="mt-2 text-sm text-ink-700/65">
            Crédite ou débite n&apos;importe quel compte. Chaque mouvement laisse
            une trace dans le registre (raison <span className="font-mono">ADMIN_ADJUST</span>),
            tu apparaîtras comme l&apos;auteur.
          </p>
        </div>
      </header>

      <section className="mt-10 grid gap-6 lg:grid-cols-[400px_1fr]">
        <AdjustForm
          users={users.map((u) => ({ id: u.id, username: u.username, gold: u.gold }))}
          meId={me.id}
        />

        <div className="card-soft overflow-hidden">
          <div className="border-b border-ink-700/10 px-6 py-4">
            <p className="text-xs uppercase tracking-[0.32em] text-rose-700/80">Comptes</p>
          </div>
          <table className="w-full text-sm">
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className={u.id === me.id ? 'bg-gold-500/8' : ''}>
                  <td className="px-6 py-3 text-ink-900">
                    @{u.username}
                    {u.role === 'ADMIN' && (
                      <span className="ml-2 text-[10px] uppercase tracking-[0.32em] text-rose-700">
                        Admin
                      </span>
                    )}
                  </td>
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
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-semibold italic text-ink-900">Régie récente</h2>
        <ul className="mt-4 divide-y divide-ink-700/10 rounded-2xl border border-ink-700/10 bg-white/50">
          {recentAdjusts.length === 0 && (
            <li className="px-6 py-8 text-center text-ink-700/60">
              Aucun mouvement admin pour l&apos;instant.
            </li>
          )}
          {recentAdjusts.map((t) => {
            const author = t.ref ? usersById.get(t.ref) : null;
            return (
              <li key={t.id} className="flex items-center justify-between gap-3 px-6 py-3">
                <div>
                  <p className="text-sm text-ink-900">
                    @{t.user.username}
                    <span className="ml-2 text-xs uppercase tracking-[0.22em] text-ink-700/55">
                      {TX_LABELS[t.user.id === t.ref ? 'ADMIN_ADJUST' : 'ADMIN_ADJUST']}
                    </span>
                  </p>
                  <p className="text-xs text-ink-700/55">
                    {t.createdAt.toLocaleString('fr-FR')}
                    {author && (
                      <span className="ml-2">· par @{author.username}</span>
                    )}
                  </p>
                </div>
                <span className={t.delta >= 0 ? 'font-semibold text-palm-700' : 'font-semibold text-rose-700'}>
                  {t.delta >= 0 ? '+' : ''}{fmtGold(t.delta)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </AppShell>
  );
}
