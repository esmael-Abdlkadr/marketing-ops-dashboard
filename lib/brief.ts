import type { Alert } from './alerts.ts';
import type { Expected } from './timeline.ts';

export type Line = { text: string; clients: string[] };
export type Brief = { lines: Line[]; author: 'ai' | 'rules' };

export function inDays(days: number): string {
  if (days === 0) return 'today';
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}

export function describe(alert: Alert | Expected): string {
  const when = 'days' in alert ? `Expected ${inDays(alert.days)}` : `Now, ${alert.level}`;
  return `${when}. ${alert.client}: ${alert.title}. ${alert.reason}`;
}

const list = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export function plainBrief(names: { id: string; name: string }[], alerts: Alert[], expected: Expected[]): Brief {
  const lines: Line[] = [];
  const pressing = alerts.filter(({ level }) => level !== 'good');
  for (const { id, name } of names) {
    const own = pressing.filter(({ client_id }) => client_id === id);
    if (own.length === 0) continue;
    const more = own.length === 1 ? '' : ` and ${own.length - 1} more`;
    lines.push({ text: `${name}: ${own[0].title.toLowerCase()}${more}.`, clients: [id] });
  }
  const calm = names.filter(({ id }) => !pressing.some(({ client_id }) => client_id === id));
  if (calm.length > 0) {
    lines.push({
      text: `${list(calm.map(({ name }) => name))} ${calm.length === 1 ? 'is' : 'are'} calm.`,
      clients: calm.map(({ id }) => id),
    });
  }
  const [next] = expected;
  if (next) lines.push({ text: `${inDays(next.days)[0].toUpperCase()}${inDays(next.days).slice(1)}, ${next.client}: ${next.title.toLowerCase()}.`, clients: [next.client_id] });
  return { lines, author: 'rules' };
}
