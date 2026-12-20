// @vitest-environment jsdom
// @ts-expect-error — jsdom ships no types and the repo does not carry @types/jsdom
import { JSDOM } from "jsdom";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  browserLocalStorageTokenStore,
  REFRESH_TOKEN_KEY,
  TOKEN_KEY,
} from "../src/tokens.ts";

// Node >= 22 ships a non-functional `localStorage` accessor on globalThis (it
// only works with --localstorage-file), and it shadows jsdom's working
// storage in vitest's environment setup. Install a real jsdom Storage so the
// adapter under test exercises actual browser-style storage semantics.
beforeAll(() => {
  const storage = new JSDOM("<!DOCTYPE html>", {
    url: "http://localhost:3000",
  }).window.localStorage;
  Object.defineProperty(globalThis, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
});

describe("browserLocalStorageTokenStore (jsdom)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("roundtrips through localStorage with the source keys by default", () => {
    const store = browserLocalStorageTokenStore();
    store.set(TOKEN_KEY, "tok");
    store.set(REFRESH_TOKEN_KEY, "ref");
    expect(localStorage.getItem("authToken")).toBe("tok");
    expect(localStorage.getItem("refreshToken")).toBe("ref");
    expect(store.get(TOKEN_KEY)).toBe("tok");
    expect(store.get(REFRESH_TOKEN_KEY)).toBe("ref");
    store.remove(TOKEN_KEY);
    store.remove(REFRESH_TOKEN_KEY);
    expect(localStorage.getItem("authToken")).toBeNull();
    expect(store.get(TOKEN_KEY)).toBeUndefined();
  });

  it("supports a prefix and custom key names", () => {
    const store = browserLocalStorageTokenStore({
      prefix: "myapp",
      tokenName: "access",
      refreshTokenName: "refresh",
    });
    store.set(TOKEN_KEY, "a");
    store.set(REFRESH_TOKEN_KEY, "b");
    expect(localStorage.getItem("myapp:access")).toBe("a");
    expect(localStorage.getItem("myapp:refresh")).toBe("b");
    expect(localStorage.getItem("authToken")).toBeNull();
    expect(store.get(TOKEN_KEY)).toBe("a");
    expect(store.get(REFRESH_TOKEN_KEY)).toBe("b");
  });

  it("returns undefined for missing keys", () => {
    const store = browserLocalStorageTokenStore();
    expect(store.get(TOKEN_KEY)).toBeUndefined();
  });
});
