'use client';

import { percent } from '@/lib/alerts';
import {
  answer,
  GROUP_NAMES,
  groupsFor,
  hasPeriod,
  isShare,
  METRIC_NAMES,
  METRICS,
  PERIODS,
  tidy,
  type Group,
  type Metric,
  type Question,
} from '@/lib/question';
import type { History } from '@/lib/types';

const ROWS = 12;
const FIELD = 'pick h-11 max-w-full rounded-xl border bg-paper pl-3.5 font-medium';

export function QuestionView({
  history,
  question,
  onChange,
}: {
  history: History;
  question: Question;
  onChange: (question: Question) => void;
}) {
  const rows = answer(history, question);
  const largest = Math.max(...rows.map(({ value }) => value), 0);
  const change = (part: Partial<Question>) => onChange(tidy({ ...question, ...part }));
  const show = (value: number) => (isShare(question.metric) ? percent(value) : value.toLocaleString('en'));

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <select aria-label="Number" value={question.metric} onChange={(event) => change({ metric: event.target.value as Metric })} className={FIELD}>
          {METRICS.map((metric) => (
            <option key={metric} value={metric}>
              {METRIC_NAMES[metric]}
            </option>
          ))}
        </select>
        <select aria-label="Split" value={question.group} onChange={(event) => change({ group: event.target.value as Group })} className={FIELD}>
          {groupsFor(question.metric).map((group) => (
            <option key={group} value={group}>
              {GROUP_NAMES[group]}
            </option>
          ))}
        </select>
        <select aria-label="Client" value={question.client ?? ''} onChange={(event) => change({ client: event.target.value || null })} className={FIELD}>
          <option value="">all clients</option>
          {history.clients.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        {hasPeriod(question.metric) && (
          <select
            aria-label="Time"
            value={question.days ?? ''}
            onChange={(event) => change({ days: (Number(event.target.value) || null) as Question['days'] })}
            className={FIELD}
          >
            <option value="">all time</option>
            {PERIODS.map((days) => (
              <option key={days} value={days}>
                last {days} days
              </option>
            ))}
          </select>
        )}
        <select aria-label="Order" value={question.order} onChange={(event) => change({ order: event.target.value as Question['order'] })} className={FIELD}>
          <option value="most">most first</option>
          <option value="least">least first</option>
        </select>
      </div>

      {rows.length === 0 ? (
        <p className="mt-8 text-lg text-soft">Nothing to count here yet.</p>
      ) : (
        <ol className="mt-8 space-y-4" aria-label={METRIC_NAMES[question.metric]}>
          {rows.slice(0, ROWS).map(({ label, value }, index) => (
            <li key={label}>
              <div className="mb-1.5 flex items-baseline justify-between gap-6">
                <span className={index === 0 ? 'block text-2xl font-semibold first-letter:uppercase' : 'block text-lg first-letter:uppercase'}>{label}</span>
                <span className={index === 0 ? 'text-2xl font-semibold tabular-nums' : 'text-lg tabular-nums'}>{show(value)}</span>
              </div>
              <div className="h-3.5 rounded-full bg-wash">
                <div
                  className={index === 0 ? 'h-full rounded-full bg-ink' : 'h-full rounded-full bg-calm/70'}
                  style={{ width: `${largest === 0 ? 0 : (value / largest) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
