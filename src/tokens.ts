/**
 * Token storage — the injectable replacement for TelegramMiniApp's
 * `TokenManager` (`src/api/client.ts`), which hit `localStorage` directly
 * with the keys 'authToken' / 'refreshToken'.
 *
 * Seam 2 of the port: storage is a `TokenStore` the host passes in, so the
 * kit runs in browsers, workers, and tests. `browserLocalStorageTokenStore()`
 * is lazy — it only touches `localStorage` when a method is called, so the
 * module stays SSR/node-safe (importing never throws, calling methods in a
 * non-browser does). The source keys are the default storage names, and
 * `prefix` / `tokenName` / `refreshTokenName` re-map them, so
 * `browserLocalStorageTokenStore()` is byte-for-byte compatible with the
 * source's localStorage layout.
 */

/** Logical keys the client uses — identical to the source's localStorage keys. */
export const TOKEN_KEY = 'authToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';

/**
 * Minimal key/value token storage. Every method may be sync or async; the
 * client awaits both. `get` returns `undefined` for missing keys.
 */
export interface TokenStore {
  get(key: string): string | undefined | Promise<string | undefined>;
  set(key: string, value: string): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

/** In-memory store — the default when a client gets no `tokenStore`. */
export class MemoryTokenStore implements TokenStore {
  private readonly map = new Map<string, string>();

  get(key: string): string | undefined {
    return this.map.get(key);
  }

  set(key: string, value: string): void {
    this.map.set(key, value);
  }

  remove(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }
}

/** Minimal localStorage surface — avoids coupling to DOM lib types. */
interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface BrowserTokenStoreOptions {
  /** namespace all storage keys, e.g. 'myapp' → 'myapp:authToken' */
  prefix?: string;
  /** storage key for the auth token; default 'authToken' (source key) */
  tokenName?: string;
  /** storage key for the refresh token; default 'refreshToken' (source key) */
  refreshTokenName?: string;
}

/**
 * localStorage-backed `TokenStore` for browsers. The factory is deliberately
 * lazy: `localStorage` is resolved inside each method call, never at import
 * or factory time, so this module is safe to import under SSR/node.
 */
export function browserLocalStorageTokenStore(
  options: BrowserTokenStoreOptions = {},
): TokenStore {
  const tokenName = options.tokenName ?? TOKEN_KEY;
  const refreshTokenName = options.refreshTokenName ?? REFRESH_TOKEN_KEY;
  const prefix = options.prefix;

  const storageKey = (key: string): string => {
    const named =
      key === TOKEN_KEY ? tokenName : key === REFRESH_TOKEN_KEY ? refreshTokenName : key;
    return prefix ? `${prefix}:${named}` : named;
  };

  const localStorage = (): StorageLike => {
    const store = (globalThis as unknown as { localStorage?: StorageLike | null }).localStorage;
    if (!store) {
      throw new Error(
        'browserLocalStorageTokenStore: localStorage is not available (non-browser environment?)',
      );
    }
    return store;
  };

  return {
    get: (key) => localStorage().getItem(storageKey(key)) ?? undefined,
    set: (key, value) => {
      localStorage().setItem(storageKey(key), value);
    },
    remove: (key) => {
      localStorage().removeItem(storageKey(key));
    },
  };
}
