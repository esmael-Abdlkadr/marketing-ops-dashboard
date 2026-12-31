import { Nav } from '@/components/nav';
import { pageWorkspace } from '@/lib/page';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { kind } = await pageWorkspace();
  return (
    <div className="min-h-screen">
      <Nav guest={kind === 'guest'} />
      <main className="lg:pl-56">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-9">{children}</div>
      </main>
    </div>
  );
}
