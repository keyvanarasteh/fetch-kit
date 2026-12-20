import { describe, expect, it, vi } from "vitest";
import { createApiClient, type FetchLike } from "../src/client.ts";
import { ApiException } from "../src/errors.ts";
import type { Sleep } from "../src/retry.ts";
import { MemoryTokenStore, type TokenStore } from "../src/tokens.ts";

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

function makeFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>) {
  const impl = vi.fn(
    async (url: string, init?: RequestInit) => handler(url, init ?? {}),
  );
  return impl as typeof impl & FetchLike;
}

function lastCall(
  fetchMock: ReturnType<typeof makeFetch>,
): { url: string; init: RequestInit } {
  const call = fetchMock.mock.calls[fetchMock.mock.calls.length - 1];
  if (!call) throw new Error("expected a fetch call");
  return { url: call[0], init: call[1] ?? {} };
}

const errorOf = (promise: Promise<unknown>): Promise<unknown> =>
  promise.then(
    () => {
      throw new Error("expected the request to reject");
    },
    (error) => error,
  );

describe("createApiClient — auth injection", () => {
  it("injects Bearer from the token store and sends JSON headers", async () => {
    const store = new MemoryTokenStore();
    store.set("authToken", "tok123");
    const fetchMock = makeFetch(() => jsonResponse({ ok: true }));
    const client = createApiClient({
      baseUrl: "https://api.test/v1",
      tokenStore: store,
      fetch: fetchMock,
    });

    await client.get("/me");

    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("https://api.test/v1/me");
    const headers = new Headers(init.headers);
    expect(headers.get("authorization")).toBe("Bearer tok123");
    expect(headers.get("accept")).toBe("application/json");
    expect(headers.get("content-type")).toBe("application/json");
  });

  it("honors RequestConfig.skipAuth (no temporary header hack)", async () => {
    const store = new MemoryTokenStore();
    store.set("authToken", "tok");
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({
      baseUrl: "https://api.test",
      tokenStore: store,
      fetch: fetchMock,
    });

    await client.get("/public", undefined, { skipAuth: true });

    const headers = new Headers(lastCall(fetchMock).init.headers);
    expect(headers.get("authorization")).toBeNull();
  });

  it("awaits async token stores when injecting Bearer", async () => {
    const store: TokenStore = {
      get: (key) => Promise.resolve(key === "authToken" ? "async-tok" : undefined),
      set: () => {},
      remove: () => {},
    };
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({
      baseUrl: "https://api.test",
      tokenStore: store,
      fetch: fetchMock,
    });

    await client.get("/me");

    expect(new Headers(lastCall(fetchMock).init.headers).get("authorization")).toBe(
      "Bearer async-tok",
    );
  });

  it("setToken / setTokens / clearTokens / hasToken read through the store", async () => {
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    expect(await client.hasToken()).toBe(false);
    client.setToken("t");
    expect(await client.hasToken()).toBe(true);
    expect(await client.getToken()).toBe("t");

    client.setTokens({ token: "t2", refreshToken: "r2" });
    expect(await client.getToken()).toBe("t2");
    expect(await client.getRefreshToken()).toBe("r2");

    await client.clearTokens();
    expect(await client.hasToken()).toBe(false);
    expect(await client.getToken()).toBeUndefined();
  });
});

describe("createApiClient — requests", () => {
  it("serializes query params, skipping null/undefined", async () => {
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    await client.get("/items", { page: 2, q: "a b", empty: undefined, gone: null });

    expect(lastCall(fetchMock).url).toBe("https://api.test/items?page=2&q=a+b");
  });

  it("JSON-stringifies post bodies and returns parsed data", async () => {
    const fetchMock = makeFetch(() => jsonResponse({ id: 7 }));
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    const out = await client.post<{ id: number }>("/things", { name: "x" });

    expect(out).toEqual({ id: 7 });
    const { init } = lastCall(fetchMock);
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ name: "x" }));
  });

  it("joins baseUrl and honors absolute urls", async () => {
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({ baseUrl: "https://api.test/v1/", fetch: fetchMock });

    await client.get("/a");
    await client.get("https://other.test/b");

    expect(fetchMock.mock.calls[0]?.[0]).toBe("https://api.test/v1/a");
    expect(fetchMock.mock.calls[1]?.[0]).toBe("https://other.test/b");
  });

  it("parses JSON responses and falls back to raw text", async () => {
    const fetchMock = makeFetch((url) =>
      url.endsWith("/text")
        ? new Response("plain", { status: 200, headers: { "content-type": "text/plain" } })
        : jsonResponse({ a: 1 }),
    );
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    expect(await client.get("/json")).toEqual({ a: 1 });
    expect(await client.get("/text")).toBe("plain");
  });
});

describe("createApiClient — errors, 401 handling, retries", () => {
  it("clears tokens and fires onUnauthorized exactly once on 401 (no retry)", async () => {
    const store = new MemoryTokenStore();
    store.set("authToken", "tok");
    store.set("refreshToken", "ref");
    const fetchMock = makeFetch(() => jsonResponse({ error: "expired" }, 401));
    const onUnauthorized = vi.fn();
    const client = createApiClient({
      baseUrl: "https://api.test",
      tokenStore: store,
      fetch: fetchMock,
      onUnauthorized,
    });

    const error = await errorOf(client.get("/me", undefined, { retries: 3 }));

    expect(error).toBeInstanceOf(ApiException);
    const apiError = error as ApiException;
    expect(apiError.statusCode).toBe(401);
    expect(apiError.isUnauthorized).toBe(true);
    expect(apiError.message).toBe("expired");
    // tokens cleared before the caller sees the error
    expect(await store.get("authToken")).toBeUndefined();
    expect(await store.get("refreshToken")).toBeUndefined();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized.mock.calls[0]?.[0]).toMatchObject({
      status: 401,
      url: "/me",
      message: "expired",
    });
    // 401 is 4xx → skipped by withRetry
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("retries server errors via RequestConfig.retries with injectable sleep", async () => {
    const delays: number[] = [];
    const sleep: Sleep = (ms) => {
      delays.push(ms);
      return Promise.resolve();
    };
    let calls = 0;
    const fetchMock = makeFetch(() => {
      calls += 1;
      return calls < 2 ? jsonResponse({ error: "down" }, 503) : jsonResponse({ ok: true });
    });
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock, sleep });

    const out = await client.get("/flaky", undefined, { retries: 3 });

    expect(out).toEqual({ ok: true });
    expect(calls).toBe(2);
    expect(delays).toEqual([1000]);
  });

  it("does not retry 4xx errors even with retries configured", async () => {
    const fetchMock = makeFetch(() => jsonResponse({ error: "bad" }, 400));
    const client = createApiClient({
      baseUrl: "https://api.test",
      fetch: fetchMock,
      sleep: () => Promise.resolve(),
    });

    const error = await errorOf(client.post("/x", {}, { retries: 3 }));

    expect(error).toBeInstanceOf(ApiException);
    expect((error as ApiException).statusCode).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("classifies fetch TypeErrors as network errors", async () => {
    const fetchMock = makeFetch(() => {
      throw new TypeError("fetch failed");
    });
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    const error = await errorOf(client.get("/x"));

    expect(error).toBeInstanceOf(ApiException);
    expect((error as ApiException).isNetworkError).toBe(true);
  });

  it("aborts on timeout and surfaces a timeout ApiException", async () => {
    const fetchMock = makeFetch(
      (_url, init) =>
        new Promise<Response>((_resolve, reject) => {
          const signal = init.signal as AbortSignal;
          signal.addEventListener("abort", () => reject(signal.reason));
        }),
    );
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    const error = await errorOf(client.get("/slow", undefined, { timeout: 20 }));

    expect(error).toBeInstanceOf(ApiException);
    const apiError = error as ApiException;
    expect(apiError.code).toBe("ETIMEDOUT");
    expect(apiError.isTimeout).toBe(true);
    // timeout is a no-response failure, classified like the source's fallback
    expect(apiError.statusCode).toBe(500);
  });
});

describe("createApiClient — upload", () => {
  it("sends FormData as POST without a manual content-type or auth when skipped", async () => {
    const fetchMock = makeFetch(() => jsonResponse({ id: 1 }));
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    const form = new FormData();
    form.append("file", new Blob(["hello"], { type: "text/plain" }), "a.txt");
    form.append("note", "hi");
    const out = await client.upload<{ id: number }>("/files", form, { skipAuth: true });

    expect(out).toEqual({ id: 1 });
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("https://api.test/files");
    expect(init.method).toBe("POST");
    expect(init.body).toBe(form);
    const headers = new Headers(init.headers);
    // fetch must generate the multipart boundary itself — no hand-set header
    expect(headers.get("content-type")).toBeNull();
    expect(headers.get("authorization")).toBeNull();
  });
});

describe("createApiClient — debug timing log", () => {
  it("logs [API] METHOD url - status (ms) when debug is on", async () => {
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({
      baseUrl: "https://api.test",
      fetch: fetchMock,
      debug: true,
    });

    await client.get("/x");

    expect(debug).toHaveBeenCalledTimes(1);
    expect(String(debug.mock.calls[0]?.[0])).toMatch(/\[API\] GET \/x - 200 \(\d+ms\)/);
    debug.mockRestore();
  });

  it("stays quiet by default", async () => {
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    const fetchMock = makeFetch(() => jsonResponse({}));
    const client = createApiClient({ baseUrl: "https://api.test", fetch: fetchMock });

    await client.get("/x");

    expect(debug).not.toHaveBeenCalled();
    debug.mockRestore();
  });
});
