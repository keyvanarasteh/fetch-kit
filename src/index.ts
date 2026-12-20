/**
 * @tgstack/fetch-kit — zero-dependency resilient fetch for browsers and
 * workers, ported from the React+axios client in TelegramMiniApp
 * `src/api/client.ts` (axios singleton: TokenManager, ApiException,
 * request/response interceptors, withRetry, get/post/put/delete/patch +
 * multipart upload) and `src/types/api.ts` (ApiError/ApiResponse/RequestConfig).
 * No `window`, no `localStorage` at import time, no `node:` imports —
 * SSR/node/worker safe.
 *
 * The three seams from the axios source:
 * 1. axios → plain `fetch`. The retry/error core is faithful (exponential
 *    backoff 1s×2^n, max 3 retries, 4xx skipped except 429, 429 retried).
 *    Timeout via `AbortSignal.timeout` (source: axios per-call timeout;
 *    `ECONNABORTED` → `ETIMEDOUT`). `upload()` loses the `onProgress`
 *    callback — fetch has no upload-progress events (XHR-only) — and its
 *    explicit multipart Content-Type is left to the runtime (boundary).
 * 2. Token storage injectable: `TokenStore` + `MemoryTokenStore` +
 *    `browserLocalStorageTokenStore()` (lazy — reads localStorage only when
 *    called, so the module stays SSR/node-safe). The source's localStorage
 *    keys 'authToken'/'refreshToken' are the default names, configurable via
 *    `prefix` / `tokenName` / `refreshTokenName`.
 * 3. The `window.dispatchEvent('auth:unauthorized')` contract is an
 *    injectable `onUnauthorized(response)` callback (never touches `window`),
 *    and the source's `skipAuth` header-hack is a real
 *    `RequestConfig.skipAuth` field.
 *
 * Extras: injectable `fetch` and `sleep` (retry tests advance synchronously),
 * `debug: true` replaces the source's `import.meta.env.DEV` timing log.
 *
 * Modules:
 * - `errors.ts` ApiException classification (isUnauthorized/isServerError/
 *   isNetworkError/…) + ApiError/ApiResponse types
 * - `retry.ts`  withRetry — backoff schedule, 429 retry, 4xx skip list
 * - `tokens.ts` TokenStore adapters
 * - `client.ts` createApiClient({ baseUrl, tokenStore?, onUnauthorized?, fetch?, sleep? })
 */
export const NAME = "@tgstack/fetch-kit";
export const VERSION = "0.1.0";

export * from "./errors.ts";
export * from "./retry.ts";
export * from "./tokens.ts";
export * from "./client.ts";
