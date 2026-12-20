/**
 * ApiException + API payload types — the error half of TelegramMiniApp
 * `src/api/client.ts` (axios `ApiException`, `fromAxiosError`) plus the
 * payload types from `src/types/api.ts` (`ApiError`/`ApiResponse`).
 *
 * Classification getters (`isUnauthorized`/`isForbidden`/`isNotFound`/
 * `isValidationError`/`isServerError`/`isNetworkError`) are ported as-is.
 * Seam notes:
 * - The source built exceptions from `AxiosError`; here `fromResponse()`
 *   builds them from a fetch `Response` status + body text (same fallback
 *   chain: body `error` → status message).
 * - Network failures (fetch rejecting with `TypeError`) map to axios's
 *   `ERR_NETWORK` code so `isNetworkError` keeps working; timeout aborts
 *   get `ETIMEDOUT` (axios used `ECONNABORTED`), exposed via a new
 *   `isTimeout` getter.
 */

/** Error body the API returns on failures (from the source `src/types/api.ts`). */
export interface ApiError {
  error: string;
  code?: string;
  details?: Record<string, unknown>;
}

/** Loose envelope type from the source `src/types/api.ts`. */
export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: string;
}

export class ApiException extends Error {
  readonly statusCode: number;
  readonly code?: string;
  readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    statusCode: number,
    code?: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiException';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  /**
   * Port of `ApiException.fromAxiosError` for fetch: parse an `ApiError`
   * body when the response carried one, fall back to the HTTP status line.
   */
  static fromResponse(statusCode: number, bodyText?: string): ApiException {
    let body: Partial<ApiError> | undefined;
    if (bodyText) {
      try {
        const parsed: unknown = JSON.parse(bodyText);
        if (parsed !== null && typeof parsed === 'object') body = parsed as Partial<ApiError>;
      } catch {
        // non-JSON body — fall through to the status-line message
      }
    }
    const message = body?.error ?? `Request failed with status code ${statusCode}`;
    return new ApiException(message, statusCode, body?.code, body?.details);
  }

  get isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  get isForbidden(): boolean {
    return this.statusCode === 403;
  }

  get isNotFound(): boolean {
    return this.statusCode === 404;
  }

  get isValidationError(): boolean {
    return this.statusCode === 400;
  }

  get isServerError(): boolean {
    return this.statusCode >= 500;
  }

  get isNetworkError(): boolean {
    return this.code === 'ERR_NETWORK';
  }

  /** Addition for the fetch port: aborted via `AbortSignal.timeout`. */
  get isTimeout(): boolean {
    return this.code === 'ETIMEDOUT';
  }
}
