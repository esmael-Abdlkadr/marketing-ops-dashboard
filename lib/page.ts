import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { loadHistory } from '@/lib/data/history';
import { currentWorkspace, type Workspace } from '@/lib/session';
import { snapshotAt } from '@/lib/timeline';
import type { History, Snapshot } from '@/lib/types';

export async function pageWorkspace(): Promise<Workspace> {
  const workspace = await currentWorkspace();
  if (!workspace) redirect('/');
  return workspace;
}

export const pageHistory = cache(async (): Promise<History> => loadHistory((await pageWorkspace()).id));

export async function pageSnapshot(): Promise<Snapshot> {
  const history = await pageHistory();
  return snapshotAt(history, history.now);
}
