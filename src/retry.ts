/**
 * withRetry — faithful port of the retry loop in TelegramMiniApp
 * `src/api/client.ts`: exponential backoff (`delay * 2^attempt`, default
 * 1s, max 3 retries), never retrying 4xx except 429 rate limits. Network
 * errors and 5xx are retried; 401/403/404/400 etc. throw immediately.
 *
 * Seam: the source slept with a bare `setTimeout` promise; here the sleep
 * is injectable (`sleep` param, defaulting to `defaultSleep`) so tests can
 * record/advance delays synchronously without real timers.
 */
import { ApiException } from './errors.ts';

/** Source constants (MAX_RETRIES / RETRY_DELAY). */
export const MAX_RETRIES = 3;
export const RETRY_DELAY = 1000;

export type Sleep = (ms: number) => Promise<void>;

/** setTimeout-based wait — the source's `new Promise(r => setTimeout(r, ms))`. */
export const defaultSleep: Sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withRetry<T>(
  fn: () => Promise<T>,
  retries: number = MAX_RETRIES,
  delay: number = RETRY_DELAY,
  sleep: Sleep = defaultSleep,
): Promise<T> {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // Don't retry on client errors (4xx) except 429 (rate limit)
      if (error instanceof ApiException) {
        if (error.statusCode >= 400 && error.statusCode < 500 && error.statusCode !== 429) {
          throw error;
        }
      }

      // Last attempt, throw the error
      if (attempt === retries) {
        throw error;
      }

      // Wait before retrying with exponential backoff
      const backoffDelay = delay * Math.pow(2, attempt);
      await sleep(backoffDelay);
    }
  }

  throw lastError;
}
