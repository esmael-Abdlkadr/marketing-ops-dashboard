import 'server-only';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import type { z } from 'zod';
import { required } from '@/lib/env';

const MODELS = (process.env.LLM_MODELS || 'gemini-3.5-flash-lite,gemini-3.1-flash-lite').split(',');

export async function ask<Schema extends z.ZodObject>(
  schema: Schema,
  instructions: string,
  input: string
): Promise<z.infer<Schema>> {
  const [first, ...backups] = MODELS.map((model) =>
    new ChatGoogleGenerativeAI({
      model: model.trim(),
      apiKey: required('GOOGLE_API_KEY'),
      maxRetries: 0,
    }).withStructuredOutput(schema)
  );
  const answer = await first
    .withFallbacks(backups)
    .invoke([new SystemMessage(instructions), new HumanMessage(input)], { signal: AbortSignal.timeout(30_000) });
  return schema.parse(answer);
}
