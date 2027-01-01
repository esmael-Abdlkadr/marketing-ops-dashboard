'use client';

import { useState } from 'react';
import { Button } from '@/components/button';
import { QuestionView } from '@/components/question-view';
import type { Question } from '@/lib/question';
import { request } from '@/lib/request';
import type { History } from '@/lib/types';
import { useAction } from '@/lib/use-action';

const EXAMPLES = [
  'Which post got the best engagement?',
  'Where do our leads come from?',
  'Who used the most video credits?',
  'Which client won the fewest deals?',
];
const FIRST: Question = { metric: 'engagement', group: 'client', client: null, days: null, order: 'most' };

export function AskForm({ history }: { history: History }) {
  const [text, setText] = useState('');
  const [asked, setAsked] = useState<string | null>(null);
  const [question, setQuestion] = useState<Question | null>(FIRST);

  const { busy, run } = useAction(async () => {
    const answer = await request<{ question: Question | null }>('/api/questions', 'POST', { text });
    setAsked(text);
    setQuestion(answer.question);
  });

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void run();
        }}
        className="rounded-2xl bg-paper p-5 sm:p-7"
      >
        <label htmlFor="question" className="text-2xl font-semibold">
          Your question
        </label>
        <textarea
          id="question"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          required
          minLength={3}
          maxLength={300}
          rows={3}
          placeholder="Which client got the most leads this week?"
          className="mt-4 block w-full resize-none rounded-xl border bg-page px-4 py-3 text-xl leading-snug placeholder:text-soft"
        />
        <Button type="submit" busy={busy} className="mt-3">
          {busy ? 'Reading your question' : 'Ask'}
        </Button>
        <ul className="mt-6 flex flex-wrap gap-2">
          {EXAMPLES.map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={() => setText(example)}
                className="rounded-full bg-wash px-4 py-2 text-left leading-snug hover:bg-line"
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-prose text-soft">
          The AI only chooses what to count. Code does the counting, so the numbers are always yours.
        </p>
      </form>
      <section aria-live="polite" className="rounded-2xl bg-paper p-5 sm:p-7">
        {asked && <h2 className="mb-5 text-3xl font-bold">{asked}</h2>}
        {question ? (
          <QuestionView history={history} question={question} onChange={setQuestion} />
        ) : (
          <div className="max-w-prose text-lg">
            <p>Your dashboard has no numbers for this question, so there is no answer.</p>
            <p className="mt-2 text-soft">Ask about leads, deals, posts, credits or tasks.</p>
          </div>
        )}
      </section>
    </div>
  );
}
