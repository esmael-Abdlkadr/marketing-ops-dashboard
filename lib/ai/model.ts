import 'server-only';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import type { z } from 'zod';
import { firstAnswer } from '@/lib/ai/first-answer';
import { required } from '@/lib/env';

const MODELS = (process.env.LLM_MODELS || 'gemini-3.5-flash-lite,gemini-3.1-flash-lite').split(',');
const EACH_MODEL_MS = 10_000;

export async function ask<Schema extends z.ZodObject>(
  schema: Schema,
  instructions: string,
  input: string
): Promise<z.infer<Schema>> {
  const messages = [new SystemMessage(instructions), new HumanMessage(input)];
  const tries = MODELS.map((model) => async (signal: AbortSignal) => {
    const chat = new ChatGoogleGenerativeAI({
      model: model.trim(),
      apiKey: required('GOOGLE_API_KEY'),
      maxRetries: 0,
    });
    return schema.parse(await chat.withStructuredOutput(schema).invoke(messages, { signal }));
  });
  return firstAnswer(tries, EACH_MODEL_MS);
}
