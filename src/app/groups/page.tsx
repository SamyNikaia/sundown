import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { GroupForms } from './GroupForms';
import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';

export default async function GroupsPage() {
  const me = await requireUser();
  const groups = await db.group.findMany({
    where: { members: { some: { userId: me.id } } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true, name: true, joinCode: true, ownerId: true, createdAt: true,
      _count: { select: { members: true, bets: true } },
    },
  });
  return (
    <AppShell>
      <header className="flex items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.32em] text-gold-700/75">Vos cercles</p>
          <h1 className="mt-2 font-display text-5xl font-semibold italic text-ink-900">Cercles</h1>
        </div>
      </header>
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {groups.length === 0 && (
            <div className="card-soft p-8 text-center">
              <p className="text-ink-700/80">
                Aucun cercle pour l&apos;instant. Ouvres-en un, ou rejoins avec un code.
              </p>
            </div>
          )}
          {groups.map((g) => (
            <Link
              key={g.id}
              href={`/groups/${g.id}`}
              className="card flex items-center justify-between gap-4 px-6 py-5 transition hover:border-gold-500/55"
            >
              <div className="min-w-0">
                <p className="font-display text-2xl font-semibold italic text-ink-900">{g.name}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-700/60">
                  {g._count.members} membres · {g._count.bets} paris
                  {g.ownerId === me.id && (
                    <span className="ml-2 text-gold-700/85">· vous êtes le propriétaire</span>
                  )}
                </p>
              </div>
              <code className="rounded-md border border-gold-500/40 bg-white/70 px-2.5 py-1 text-sm tracking-[0.2em] text-gold-700">
                {g.joinCode}
              </code>
            </Link>
          ))}
        </div>
        <GroupForms />
      </section>
    </AppShell>
  );
}
