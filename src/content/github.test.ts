import { afterEach, describe, expect, it, vi } from "vitest";
import { formatCount, getStarCount } from "./github";

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));

describe("getStarCount", () => {
  afterEach(() => vi.restoreAllMocks());
  const quiet = () => vi.spyOn(console, "warn").mockImplementation(() => {});

  it("returns the count", async () => {
    expect(await getStarCount({ fetchImpl: () => json({ stargazers_count: 42 }), token: "" })).toBe(42);
  });

  it("sends the token when there is one", async () => {
    let auth: string | undefined;
    await getStarCount({
      token: "t0ken",
      fetchImpl: (_url, init) => {
        auth = (init?.headers as Record<string, string>).Authorization;
        return json({ stargazers_count: 1 });
      },
    });
    expect(auth).toBe("Bearer t0ken");
  });

  it("retries without the token on a 401", async () => {
    const seen: (string | undefined)[] = [];
    const n = await getStarCount({
      token: "bad",
      fetchImpl: (_url, init) => {
        const auth = (init?.headers as Record<string, string>).Authorization;
        seen.push(auth);
        return auth ? json({ message: "Bad credentials" }, 401) : json({ stargazers_count: 7 });
      },
    });
    expect(n).toBe(7);
    expect(seen).toEqual(["Bearer bad", undefined]);
  });

  it.each([
    ["a non-200 (rate limit)", () => json({ message: "API rate limit exceeded" }, 403)],
    ["an unexpected shape", () => json({ stars: 3 })],
    ["invalid JSON", () => Promise.resolve(new Response("<html>", { status: 200 }))],
    ["a network error", () => Promise.reject(new TypeError("fetch failed"))],
  ])("returns null on %s", async (_name, fetchImpl) => {
    quiet();
    expect(await getStarCount({ fetchImpl, token: "" })).toBeNull();
  });

  it("returns null on a timeout", async () => {
    quiet();
    const hang = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal!.reason)));
    expect(await getStarCount({ fetchImpl: hang, timeoutMs: 20, token: "" })).toBeNull();
  });
});

describe("formatCount", () => {
  it.each([
    [0, "0"],
    [950, "950"],
    [1000, "1k"],
    [1234, "1.2k"],
    [12_500, "13k"],
    [1_250_000, "1.3M"],
  ])("%d → %s", (n, out) => expect(formatCount(n)).toBe(out));
});
