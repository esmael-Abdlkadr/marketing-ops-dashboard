import { createHmac, timingSafeEqual } from 'node:crypto';

export type Purpose = 'session' | 'webhook';

const WORKSPACE_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function signature(purpose: Purpose, workspaceId: string, secret: string): string {
  return createHmac('sha256', secret).update(`${purpose}:${workspaceId}`).digest('hex');
}

export function sameText(left: string, right: string): boolean {
  const [a, b] = [left, right].map((text) => createHmac('sha256', 'compare').update(text).digest());
  return timingSafeEqual(a, b);
}

export function sign(purpose: Purpose, workspaceId: string, secret: string): string {
  return `${workspaceId}.${signature(purpose, workspaceId, secret)}`;
}

export function verify(purpose: Purpose, token: string | null | undefined, secret: string): string | null {
  const [workspaceId = '', proof = ''] = (token ?? '').split('.');
  if (!WORKSPACE_ID.test(workspaceId)) return null;
  return sameText(proof, signature(purpose, workspaceId, secret)) ? workspaceId : null;
}
