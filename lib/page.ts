import 'server-only';
import { redirect } from 'next/navigation';
import { loadSnapshot } from '@/lib/data/snapshot';
import { currentWorkspace, type Workspace } from '@/lib/session';
import type { Snapshot } from '@/lib/types';

export async function pageWorkspace(): Promise<Workspace> {
  const workspace = await currentWorkspace();
  if (!workspace) redirect('/login');
  return workspace;
}

export async function pageSnapshot(): Promise<Snapshot> {
  return loadSnapshot((await pageWorkspace()).id);
}
