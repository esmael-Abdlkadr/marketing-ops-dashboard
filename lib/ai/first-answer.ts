type Try<Answer> = (signal: AbortSignal) => Promise<Answer>;

function inTime<Answer>(attempt: Try<Answer>, limit: number): Promise<Answer> {
  const signal = AbortSignal.timeout(limit);
  return new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
    attempt(signal).then(resolve, reject);
  });
}

export async function firstAnswer<Answer>(tries: Try<Answer>[], limit: number): Promise<Answer> {
  let problem: unknown = new Error('There is no model to ask.');
  for (const attempt of tries) {
    try {
      return await inTime(attempt, limit);
    } catch (error) {
      problem = error;
    }
  }
  throw problem;
}
