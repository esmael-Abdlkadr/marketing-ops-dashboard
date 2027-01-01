import type { Alert } from './alerts.ts';
import { areasOf } from './pressure.ts';
import type { Expected } from './timeline.ts';
import type { Client } from './types.ts';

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

const inside = (title: string) => title.replace(/^[A-Z](?=[a-z])/, (letter) => letter.toLowerCase());
const opening = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;

export function plainBrief(clients: Client[], alerts: Alert[], expected: Expected[]): Brief {
  const areas = areasOf(clients, alerts.filter(({ level }) => level !== 'good'));
  const lines: Line[] = areas
    .filter((area) => area.alerts.length > 0)
    .toSorted((a, b) => a.pressure - b.pressure)
    .map(({ id, name, alerts: [first, ...more] }) => ({
      text: `${name}: ${inside(first.title)}${more.length === 0 ? '' : `, and ${more.length} more ${more.length === 1 ? 'problem' : 'problems'}`}.`,
      clients: [id],
    }));

  const calm = areas.filter((area) => area.alerts.length === 0);
  if (calm.length > 0) {
    lines.push({
      text: `${list(calm.map(({ name }) => name))} ${calm.length === 1 ? 'is' : 'are'} calm.`,
      clients: calm.map(({ id }) => id),
    });
  }
  const [next] = expected;
  if (next) {
    lines.push({ text: `${opening(inDays(next.days))}, ${next.client}: ${inside(next.title)}.`, clients: [next.client_id] });
  }
  return { lines, author: 'rules' };
}
