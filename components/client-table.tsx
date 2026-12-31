import Link from 'next/link';
import { forClient, openDeals } from '@/lib/summary';
import type { Snapshot } from '@/lib/types';

const NUMBER = 'px-3 py-3 text-right tabular-nums';

export function ClientTable({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[32rem] text-sm">
        <thead className="text-muted">
          <tr className="border-b">
            <th className="px-5 py-2.5 text-left font-medium">Client</th>
            <th className="px-3 py-2.5 text-right font-medium">Leads</th>
            <th className="px-3 py-2.5 text-right font-medium">Open deals</th>
            <th className="px-3 py-2.5 text-right font-medium">Posts</th>
            <th className="px-5 py-2.5 text-right font-medium">Post credits left</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {snapshot.clients.map(({ id, name }) => {
            const { leads, deals, posts, credits } = forClient(snapshot, id);
            return (
              <tr key={id}>
                <td className="px-5 py-3 font-medium">
                  <Link href={`/clients/${id}`} className="text-primary underline-offset-2 hover:underline">
                    {name}
                  </Link>
                </td>
                <td className={NUMBER}>{leads.length}</td>
                <td className={NUMBER}>{openDeals(deals).length}</td>
                <td className={NUMBER}>{posts.length}</td>
                <td className="px-5 py-3 text-right tabular-nums">
                  {credits.find(({ kind }) => kind === 'post')?.remaining ?? 0}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
