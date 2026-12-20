import { describe, expect, it } from "vitest";
import { ApiException } from "../src/errors.ts";
import { MAX_RETRIES, RETRY_DELAY, withRetry, type Sleep } from "../src/retry.ts";

/** Injectable sleep that records the requested backoff delays. */
function recordedSleep(): Sleep & { delays: number[] } {
  const delays: number[] = [];
  const sleep = ((ms: number) => {
    delays.push(ms);
    return Promise.resolve();
  }) as Sleep & { delays: number[] };
  sleep.delays = delays;
  return sleep;
}

describe("withRetry", () => {
  it("returns without retrying on success", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    const result = await withRetry(async () => {
      calls += 1;
      return "ok";
    }, 3, 1000, sleep);
    expect(result).toBe("ok");
    expect(calls).toBe(1);
    expect(sleep.delays).toEqual([]);
  });

  it("backs off exponentially (1s, 2s) and recovers", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    const result = await withRetry(() => {
      calls += 1;
      if (calls < 3) throw new ApiException("flaky", 500);
      return Promise.resolve("third");
    }, 3, 1000, sleep);
    expect(result).toBe("third");
    expect(calls).toBe(3);
    expect(sleep.delays).toEqual([1000, 2000]);
  });

  it("does not retry 4xx other than 429", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    await expect(
      withRetry(() => {
        calls += 1;
        throw new ApiException("nope", 400);
      }, 3, 1000, sleep),
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(calls).toBe(1);
    expect(sleep.delays).toEqual([]);
  });

  it("retries 429 rate limits with backoff", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    await expect(
      withRetry(() => {
        calls += 1;
        throw new ApiException("rate limited", 429);
      }, 2, 1000, sleep),
    ).rejects.toMatchObject({ statusCode: 429 });
    expect(calls).toBe(3); // initial attempt + 2 retries
    expect(sleep.delays).toEqual([1000, 2000]);
  });

  it("gives up after retries are exhausted on 5xx", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    await expect(
      withRetry(() => {
        calls += 1;
        throw new ApiException("down", 500);
      }, 3, 1000, sleep),
    ).rejects.toMatchObject({ statusCode: 500 });
    expect(calls).toBe(4); // initial + 3 retries
    expect(sleep.delays).toEqual([1000, 2000, 4000]);
  });

  it("retries network errors (they are not 4xx)", async () => {
    const sleep = recordedSleep();
    let calls = 0;
    await expect(
      withRetry(() => {
        calls += 1;
        throw new ApiException("Network Error", 500, "ERR_NETWORK");
      }, 1, 1000, sleep),
    ).rejects.toMatchObject({ code: "ERR_NETWORK" });
    expect(calls).toBe(2);
    expect(sleep.delays).toEqual([1000]);
  });

  it("source constants stay faithful", () => {
    expect(MAX_RETRIES).toBe(3);
    expect(RETRY_DELAY).toBe(1000);
  });
});
