import { Nav } from '@/components/nav';
import { pageWorkspace } from '@/lib/page';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { kind } = await pageWorkspace();
  return (
    <>
      <Nav guest={kind === 'guest'} />
      <main className="pb-20 md:pb-0">{children}</main>
    </>
  );
}
