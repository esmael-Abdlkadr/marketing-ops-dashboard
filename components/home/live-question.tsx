'use client';

import { useState } from 'react';
import { QuestionView } from '@/components/question-view';
import type { Question } from '@/lib/question';
import type { History } from '@/lib/types';
import { cn } from '@/lib/utils';

const ASKED: { text: string; question: Question }[] = [
  {
    text: 'Where do our leads come from?',
    question: { metric: 'leads', group: 'source', client: null, days: null, order: 'most' },
  },
  {
    text: 'Who used the most credits this week?',
    question: { metric: 'credits_used', group: 'client', client: null, days: 7, order: 'most' },
  },
  {
    text: 'Which platform works best?',
    question: { metric: 'engagement', group: 'platform', client: null, days: null, order: 'most' },
  },
];

export function LiveQuestion({ history }: { history: History }) {
  const [asked, setAsked] = useState(0);
  const [question, setQuestion] = useState(ASKED[0].question);
  return (
    <div className="rounded-2xl bg-paper p-6 sm:p-9">
      <div className="mb-7 flex flex-wrap gap-2">
        {ASKED.map(({ text, question: next }, index) => (
          <button
            key={text}
            type="button"
            aria-pressed={asked === index}
            onClick={() => {
              setAsked(index);
              setQuestion(next);
            }}
            className={cn(
              'rounded-full px-4 py-2 text-left leading-snug transition-colors',
              asked === index ? 'bg-ink text-paper' : 'bg-wash hover:bg-line'
            )}
          >
            {text}
          </button>
        ))}
      </div>
      <QuestionView history={history} question={question} onChange={setQuestion} />
    </div>
  );
}
