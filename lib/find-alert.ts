import 'server-only';
import { findAlerts, type Alert } from '@/lib/alerts';
import { loadHistory } from '@/lib/data/history';
import { HttpError } from '@/lib/http';
import { snapshotAt } from '@/lib/timeline';
import type { Snapshot } from '@/lib/types';

export async function findAlert(workspaceId: string, id: string): Promise<{ alert: Alert; snapshot: Snapshot }> {
  const history = await loadHistory(workspaceId);
  const snapshot = snapshotAt(history, history.now);
  const alert = findAlerts(snapshot, history.now.getTime()).find((candidate) => candidate.id === id);
  if (!alert) throw new HttpError(404, 'This alert is already gone.');
  return { alert, snapshot };
}
