import { requireUser } from '@/lib/auth';
import { Nav } from './Nav';
import { PalmSilhouette } from './Palms';

export async function AppShell({ children }: { children: React.ReactNode }) {
  const me = await requireUser();
  return (
    <div className="relative min-h-screen">
      <PalmSilhouette className="pointer-events-none absolute -left-12 top-24 hidden h-[420px] w-auto text-ink-700/35 lg:block" />
      <PalmSilhouette className="pointer-events-none absolute -right-10 top-44 hidden h-[360px] w-auto -scale-x-100 text-ink-700/30 lg:block" />
      <Nav username={me.username} gold={me.gold} />
      <main className="relative mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}
