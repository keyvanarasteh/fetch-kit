import { describe, expect, it } from "vitest";
import { ApiException } from "../src/errors.ts";

describe("ApiException classification", () => {
  it("maps status codes to the source getters", () => {
    const e = (status: number, code?: string) => new ApiException("boom", status, code);
    expect(e(401).isUnauthorized).toBe(true);
    expect(e(403).isForbidden).toBe(true);
    expect(e(404).isNotFound).toBe(true);
    expect(e(400).isValidationError).toBe(true);
    expect(e(500).isServerError).toBe(true);
    expect(e(503).isServerError).toBe(true);
    expect(e(429).isServerError).toBe(false);
    expect(e(200).isServerError).toBe(false);
  });

  it("flags network and timeout codes", () => {
    expect(new ApiException("Network Error", 500, "ERR_NETWORK").isNetworkError).toBe(true);
    expect(new ApiException("down", 500).isNetworkError).toBe(false);
    expect(new ApiException("timed out", 500, "ETIMEDOUT").isTimeout).toBe(true);
    expect(new ApiException("down", 500).isTimeout).toBe(false);
  });

  it("keeps name, code and details", () => {
    const e = new ApiException("nope", 422, "BAD", { field: "x" });
    expect(e.name).toBe("ApiException");
    expect(e.message).toBe("nope");
    expect(e.statusCode).toBe(422);
    expect(e.code).toBe("BAD");
    expect(e.details).toEqual({ field: "x" });
  });
});

describe("ApiException.fromResponse", () => {
  it("parses the ApiError body shape", () => {
    const e = ApiException.fromResponse(
      422,
      JSON.stringify({ error: "Bad input", code: "BAD", details: { field: "x" } }),
    );
    expect(e.message).toBe("Bad input");
    expect(e.statusCode).toBe(422);
    expect(e.code).toBe("BAD");
    expect(e.details).toEqual({ field: "x" });
  });

  it("falls back to a status-line message for non-JSON bodies", () => {
    const e = ApiException.fromResponse(500, "not json");
    expect(e.message).toBe("Request failed with status code 500");
    expect(e.isServerError).toBe(true);
    expect(e.code).toBeUndefined();
  });
});
