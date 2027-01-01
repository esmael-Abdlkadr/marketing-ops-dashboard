import { createHmac, timingSafeEqual } from 'node:crypto';

export type Purpose = 'session' | 'webhook' | 'report';

const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

function signature(purpose: Purpose, id: string, secret: string): string {
  return createHmac('sha256', secret).update(`${purpose}:${id}`).digest('hex');
}

export function sameText(left: string, right: string): boolean {
  const [a, b] = [left, right].map((text) => createHmac('sha256', 'compare').update(text).digest());
  return timingSafeEqual(a, b);
}

export function sign(purpose: Purpose, id: string, secret: string): string {
  return `${id}.${signature(purpose, id, secret)}`;
}

export function verify(purpose: Purpose, token: string | null | undefined, secret: string): string | null {
  const [id = '', proof = ''] = (token ?? '').split('.');
  if (!ID.test(id)) return null;
  return sameText(proof, signature(purpose, id, secret)) ? id : null;
}
