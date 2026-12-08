import { z } from "zod";

export const KIT_REPO = "Fawwaz-GitHub/codebase-docs-kit";

const RepoSchema = z.object({ stargazers_count: z.number().int().nonnegative() });

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

/**
 * The kit repo's star count, fetched once at build time (spec 002).
 * Never throws: any failure (offline, timeout, rate limit, non-200, unexpected JSON) returns null,
 * so the header hides the count and the build carries on.
 */
export async function getStarCount(
  { repo = KIT_REPO, timeoutMs = 5000, fetchImpl = fetch as Fetch, token = process.env.GITHUB_TOKEN } = {},
): Promise<number | null> {
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "force-cache",
    });
    if (res.status === 401 && token) {
      // a bad or wrong-scope token: the count is public, so try once without it
      return getStarCount({ repo, timeoutMs, fetchImpl, token: "" });
    }
    if (!res.ok) {
      console.warn(`github stars: HTTP ${res.status} from the GitHub API; hiding the count`);
      return null;
    }
    const parsed = RepoSchema.safeParse(await res.json());
    if (!parsed.success) {
      console.warn("github stars: unexpected response shape; hiding the count");
      return null;
    }
    return parsed.data.stargazers_count;
  } catch (error) {
    console.warn(`github stars: ${(error as Error).message || "fetch failed"}; hiding the count`);
    return null;
  }
}

/** 950 → "950" · 1234 → "1.2k" · 12_500 → "13k" · 1_250_000 → "1.3M". */
export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  const [value, unit] = n < 1_000_000 ? [n / 1000, "k"] : [n / 1_000_000, "M"];
  const rounded = value < 10 ? Math.round(value * 10) / 10 : Math.round(value);
  return `${rounded}${unit}`;
}
