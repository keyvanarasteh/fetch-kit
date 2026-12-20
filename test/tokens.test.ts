import { describe, expect, it } from "vitest";
import {
  browserLocalStorageTokenStore,
  MemoryTokenStore,
  REFRESH_TOKEN_KEY,
  TOKEN_KEY,
} from "../src/tokens.ts";

describe("MemoryTokenStore", () => {
  it("roundtrips and removes per key", () => {
    const store = new MemoryTokenStore();
    expect(store.get(TOKEN_KEY)).toBeUndefined();
    store.set(TOKEN_KEY, "t1");
    store.set(REFRESH_TOKEN_KEY, "r1");
    expect(store.get(TOKEN_KEY)).toBe("t1");
    expect(store.get(REFRESH_TOKEN_KEY)).toBe("r1");
    store.remove(TOKEN_KEY);
    expect(store.get(TOKEN_KEY)).toBeUndefined();
    expect(store.get(REFRESH_TOKEN_KEY)).toBe("r1");
    store.clear();
    expect(store.get(REFRESH_TOKEN_KEY)).toBeUndefined();
  });
});

describe("browserLocalStorageTokenStore (SSR safety, node env)", () => {
  it("is lazy: the factory is safe without localStorage, methods throw", () => {
    const holder = globalThis as unknown as { localStorage?: unknown };
    const saved = holder.localStorage;
    const had = "localStorage" in globalThis;
    delete holder.localStorage;
    try {
      // Importing/constructing must never touch localStorage.
      const store = browserLocalStorageTokenStore();
      expect(() => store.get(TOKEN_KEY)).toThrow(/localStorage is not available/);
      expect(() => store.set(TOKEN_KEY, "x")).toThrow(/localStorage is not available/);
      expect(() => store.remove(TOKEN_KEY)).toThrow(/localStorage is not available/);
    } finally {
      if (had) holder.localStorage = saved;
    }
  });

  it("exposes the source localStorage keys as logical defaults", () => {
    expect(TOKEN_KEY).toBe("authToken");
    expect(REFRESH_TOKEN_KEY).toBe("refreshToken");
  });
});
