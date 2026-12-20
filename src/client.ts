/**
 * createApiClient — the resilient-fetch core ported from TelegramMiniApp
 * `src/api/client.ts` (axios singleton `apiClient`): same request shape
 * (get/post/put/delete/patch + multipart upload), Bearer injection from the
 * token store, dev timing log, 401 → clear tokens + notify, and opt-in
 * retries via `RequestConfig.retries` (schedule lives in `retry.ts`).
 *
 * Seams vs the source (the full list is in `index.ts`):
 * 1. axios → plain `fetch`. Timeout via `AbortSignal.timeout` (source: axios
 *    per-call timeout; its `ECONNABORTED` becomes `ETIMEDOUT`, and — like
 *    axios's no-response errors — still classifies as status 500).
 *    `upload()` drops the source's `onUploadProgress`/`onProgress` callback:
 *    fetch has no upload-progress events (XHR-only). Its explicit
 *    'multipart/form-data' Content-Type is likewise omitted so the runtime
 *    can attach the boundary — a hand-set header would break parsing.
 * 2. Token storage is injectable (`TokenStore`, default `MemoryTokenStore`);
 *    the source read/wrote localStorage through `TokenManager`.
 * 3. The source's `window.dispatchEvent('auth:unauthorized')` contract is an
 *    injectable `onUnauthorized(response)` callback — this module never
 *    touches `window`. The source's `skipAuth` header-hack (a temporary
 *    'skipAuth' header deleted by the request interceptor) is now a real
 *    `RequestConfig.skipAuth` boolean.
 * Extras for testability/env-neutrality: injectable `fetch` and `sleep`,
 * and `debug: true` replaces the source's `import.meta.env.DEV` gate on the
 * `[API] METHOD url - status (ms)` timing log.
 */
import { ApiException } from './errors.ts';
import { defaultSleep, RETRY_DELAY, withRetry, type Sleep } from './retry.ts';
import {
  MemoryTokenStore,
  REFRESH_TOKEN_KEY,
  TOKEN_KEY,
  type TokenStore,
} from './tokens.ts';

/** Instance-wide default timeout — the source's DEFAULT_TIMEOUT. */
export const DEFAULT_TIMEOUT = 30000;
/** The source's upload fallback timeout (`config?.timeout ?? 60000`). */
export const UPLOAD_TIMEOUT = 60000;

/** Per-request options — same fields as the source `RequestConfig`. */
export interface RequestConfig {
  /** send without the Bearer header (real flag; the source used a temporary header) */
  skipAuth?: boolean;
  /** per-call timeout in ms; default `defaultTimeout` (60s for upload) */
  timeout?: number;
  /** opt-in retries via `withRetry`; unset = single attempt (source behavior) */
  retries?: number;
}

/** Payload handed to `onUnauthorized` — replaces the bare 'auth:unauthorized' event. */
export interface UnauthorizedResponse {
  status: number;
  /** request path as passed to the client (not the absolute URL) */
  url: string;
  /** the ApiException message derived from the response body */
  message: string;
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface ClientOptions {
  /** prefix for relative URLs, e.g. 'https://mini.example/api' */
  baseUrl: string;
  /** token storage; default a fresh `MemoryTokenStore` */
  tokenStore?: TokenStore;
  /** called once per 401 response, after tokens are cleared */
  onUnauthorized?: (response: UnauthorizedResponse) => void | Promise<void>;
  /** defaults to globalThis.fetch */
  fetch?: FetchLike;
  /** retry wait fn; inject to advance retries synchronously in tests */
  sleep?: Sleep;
  /** instance-wide timeout in ms (source DEFAULT_TIMEOUT = 30000) */
  defaultTimeout?: number;
  /** log `[API] METHOD url - status (ms)` on success (source gated on import.meta.env.DEV) */
  debug?: boolean;
}

export class FetchApiClient {
  private readonly baseUrl: string;
  private readonly store: TokenStore;
  private readonly onUnauthorized: ClientOptions['onUnauthorized'];
  private readonly fetchImpl: FetchLike;
  private readonly sleep: Sleep;
  private readonly defaultTimeout: number;
  private readonly debug: boolean;

  constructor(options: ClientOptions) {
    this.baseUrl = options.baseUrl;
    this.store = options.tokenStore ?? new MemoryTokenStore();
    this.onUnauthorized = options.onUnauthorized;
    this.fetchImpl = options.fetch ?? ((input, init) => globalThis.fetch(input, init));
    this.sleep = options.sleep ?? defaultSleep;
    this.defaultTimeout = options.defaultTimeout ?? DEFAULT_TIMEOUT;
    this.debug = options.debug ?? false;
  }

  // ---------------------------------------------------
  // Auth state (the source's TokenManager surface)
  // ---------------------------------------------------

  /** Reads through the store; async if the store is async. */
  getToken(): string | undefined | Promise<string | undefined> {
    return this.store.get(TOKEN_KEY);
  }

  getRefreshToken(): string | undefined | Promise<string | undefined> {
    return this.store.get(REFRESH_TOKEN_KEY);
  }

  hasToken(): boolean | Promise<boolean> {
    const token = this.store.get(TOKEN_KEY);
    return token instanceof Promise ? token.then(Boolean) : Boolean(token);
  }

  setToken(token: string): void | Promise<void> {
    return this.store.set(TOKEN_KEY, token);
  }

  setRefreshToken(token: string): void | Promise<void> {
    return this.store.set(REFRESH_TOKEN_KEY, token);
  }

  setTokens(tokens: { token: string; refreshToken?: string }): void | Promise<void> {
    const main = this.store.set(TOKEN_KEY, tokens.token);
    if (tokens.refreshToken === undefined) return main;
    const refresh = this.store.set(REFRESH_TOKEN_KEY, tokens.refreshToken);
    if (main instanceof Promise || refresh instanceof Promise) {
      return Promise.resolve(main)
        .then(() => Promise.resolve(refresh))
        .then(() => undefined);
    }
  }

  /** Removes both tokens (source `TokenManager.clearTokens`). */
  clearTokens(): void | Promise<void> {
    const main = this.store.remove(TOKEN_KEY);
    const refresh = this.store.remove(REFRESH_TOKEN_KEY);
    if (main instanceof Promise || refresh instanceof Promise) {
      return Promise.resolve(main)
        .then(() => Promise.resolve(refresh))
        .then(() => undefined);
    }
  }

  // ---------------------------------------------------
  // Request methods (source ApiClient surface)
  // ---------------------------------------------------

  get<T>(url: string, params?: Record<string, unknown>, config?: RequestConfig): Promise<T> {
    return this.run(config, () => this.request<T>('GET', url, { params, config }));
  }

  post<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<T> {
    return this.run(config, () =>
      this.request<T>('POST', url, { body: encodeBody(data), config }),
    );
  }

  put<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<T> {
    return this.run(config, () =>
      this.request<T>('PUT', url, { body: encodeBody(data), config }),
    );
  }

  patch<T, D = unknown>(url: string, data?: D, config?: RequestConfig): Promise<T> {
    return this.run(config, () =>
      this.request<T>('PATCH', url, { body: encodeBody(data), config }),
    );
  }

  delete<T>(url: string, params?: Record<string, unknown>, config?: RequestConfig): Promise<T> {
    return this.run(config, () => this.request<T>('DELETE', url, { params, config }));
  }

  /**
   * Multipart upload. The source exposed `onProgress(percent)` via axios's
   * `onUploadProgress` — fetch cannot report upload progress, so that
   * callback is dropped here. Timeout defaults to 60s (source behavior).
   */
  upload<T>(url: string, formData: FormData, config?: RequestConfig): Promise<T> {
    return this.run(config, () =>
      this.request<T>('POST', url, { body: formData, config, upload: true }),
    );
  }

  // ---------------------------------------------------
  // Internals
  // ---------------------------------------------------

  /** Source pattern: opt-in retry wrapping around a single attempt. */
  private run<T>(config: RequestConfig | undefined, request: () => Promise<T>): Promise<T> {
    return config?.retries
      ? withRetry(request, config.retries, RETRY_DELAY, this.sleep)
      : request();
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    url: string,
    opts: {
      params?: Record<string, unknown>;
      body?: BodyInit;
      config?: RequestConfig;
      upload?: boolean;
    },
  ): Promise<T> {
    const config = opts.config;
    const timeout = config?.timeout ?? (opts.upload ? UPLOAD_TIMEOUT : this.defaultTimeout);

    // Instance default headers (source axios.create headers), minus the
    // multipart content-type on uploads — fetch must generate the boundary.
    const headers = new Headers({ Accept: 'application/json' });
    if (!opts.upload) headers.set('Content-Type', 'application/json');

    // Request interceptor: Bearer injection. The source's `skipAuth` check
    // looked for a temporary header; here it's a real config flag.
    if (config?.skipAuth !== true) {
      const token = await Promise.resolve(this.store.get(TOKEN_KEY));
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    const requestUrl = buildUrl(this.baseUrl, url, opts.params);
    const init: RequestInit = { method, headers, signal: AbortSignal.timeout(timeout) };
    if (opts.body !== undefined) init.body = opts.body;

    const startedAt = Date.now();
    let response: Response;
    try {
      response = await this.fetchImpl(requestUrl, init);
    } catch (error) {
      throw classifyFetchError(error);
    }

    // Response interceptor success branch: dev timing log.
    if (this.debug && response.ok) {
      const duration = Date.now() - startedAt;
      console.debug(`[API] ${method} ${url} - ${response.status} (${duration}ms)`);
    }

    const text = await response.text();
    if (!response.ok) {
      const error = ApiException.fromResponse(response.status, text);

      // Response interceptor error branch: 401 → clear tokens, then notify
      // (source dispatched 'auth:unauthorized' on window).
      if (response.status === 401) {
        await Promise.resolve(this.clearTokens());
        if (this.onUnauthorized) {
          await Promise.resolve(
            this.onUnauthorized({
              status: response.status,
              url,
              message: error.message,
            }),
          );
        }
      }

      throw error;
    }

    return parseBody<T>(text, response.headers.get('content-type'));
  }
}

/** Resolve against baseUrl unless the url is already absolute (axios semantics). */
function buildUrl(baseUrl: string, url: string, params?: Record<string, unknown>): string {
  const full = /^https?:\/\//i.test(url)
    ? url
    : `${baseUrl.replace(/\/+$/, '')}/${url.replace(/^\/+/, '')}`;
  const search = new URLSearchParams();
  let count = 0;
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value === undefined || value === null) continue;
    search.append(key, String(value));
    count += 1;
  }
  if (count === 0) return full;
  return `${full}${full.includes('?') ? '&' : '?'}${search.toString()}`;
}

/**
 * Body serialization — the source handed objects to axios, which JSON-encoded
 * them. FormData/string pass through untouched.
 */
function encodeBody(data: unknown): BodyInit | undefined {
  if (data === undefined) return undefined;
  if (typeof data === 'string') return data;
  if (typeof FormData !== 'undefined' && data instanceof FormData) return data;
  return JSON.stringify(data);
}

/** Response parsing — mirror axios's default transform: JSON when declared or JSON-looking, else text. */
function parseBody<T>(text: string, contentType: string | null): T {
  if (text === '') return '' as unknown as T;
  const looksJson =
    (contentType ?? '').toLowerCase().includes('json') || /^\s*[{\["]/.test(text);
  if (!looksJson) return text as unknown as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}

/**
 * Fetch rejections: `TypeError` = network failure (axios `ERR_NETWORK`),
 * an abort named TimeoutError/AbortError = timeout (axios `ECONNABORTED`
 * → `ETIMEDOUT` here). Both have no HTTP response, so like the source's
 * `fromAxiosError` fallback they carry status 500.
 */
function classifyFetchError(error: unknown): ApiException {
  if (error instanceof ApiException) return error;
  const isError = error instanceof Error;
  const message = isError ? error.message : 'Unknown error';
  const name = isError ? error.name : '';
  if (name === 'TimeoutError' || name === 'AbortError') {
    return new ApiException(message || 'Request timed out', 500, 'ETIMEDOUT');
  }
  return new ApiException(message || 'Network Error', 500, 'ERR_NETWORK');
}

export function createApiClient(options: ClientOptions): FetchApiClient {
  return new FetchApiClient(options);
}
