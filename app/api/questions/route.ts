import { NextResponse } from 'next/server';
import { z } from 'zod';
import { readQuestion } from '@/lib/ai/question';
import { loadHistory } from '@/lib/data/history';
import { readBody, requireWorkspace, route } from '@/lib/http';
import { takeOne, visitor } from '@/lib/limits';

export const maxDuration = 60;

const body = z.object({ text: z.string().trim().min(3, 'Please write a question.').max(300) });

export const POST = route(async (request: Request) => {
  const workspace = await requireWorkspace();
  const { text } = await readBody(request, body);
  const { clients } = await loadHistory(workspace.id);
  if (workspace.kind === 'guest') await takeOne('question', visitor(request));
  return NextResponse.json({ question: await readQuestion(text, clients) });
});
