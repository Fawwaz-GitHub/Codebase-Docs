import { readFileSync } from "node:fs";
import { z } from "zod";
import { SkillReleaseSchema, type SkillRelease } from "./schema";

/*
 * Spec 010, I1: the skill's download is the release asset of the kit version the site is pinned to (plugin.json's
 * version, tagged `v<version>`), looked up at build time. Unlike the star count (github.ts), nothing here is optional:
 * a missing release or asset, or a failed request, throws, and the build stops (AGENTS.md: never fall back).
 */

export class ReleaseLookupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReleaseLookupError";
  }
}

const ReleaseSchema = z.object({
  tag_name: z.string(),
  html_url: z.url(),
  draft: z.boolean().optional(),
  assets: z.array(z.object({ name: z.string(), browser_download_url: z.url(), size: z.number().int() })),
});

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

export async function findSkillRelease({
  repo,
  tag,
  asset,
  fetchImpl = fetch as Fetch,
  token = process.env.GITHUB_TOKEN,
  timeoutMs = 10_000,
}: {
  /** "owner/name" */
  repo: string;
  tag: string;
  asset: string;
  fetchImpl?: Fetch;
  token?: string;
  timeoutMs?: number;
}): Promise<SkillRelease> {
  const url = `https://api.github.com/repos/${repo}/releases/tags/${encodeURIComponent(tag)}`;
  let res: Response;
  try {
    res = await fetchImpl(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (error) {
    throw new ReleaseLookupError(`${repo} release ${tag}: request failed (${(error as Error).message || "network error"})`);
  }
  if (res.status === 401 && token) {
    // a bad or wrong-scope token: releases are public, so try once without it
    return findSkillRelease({ repo, tag, asset, fetchImpl, token: "", timeoutMs });
  }
  if (res.status === 404) throw new ReleaseLookupError(`${repo} has no published release tagged ${tag}`);
  if (res.status === 403 || res.status === 429) {
    throw new ReleaseLookupError(`${repo} release ${tag}: HTTP ${res.status} (rate limited? set GITHUB_TOKEN)`);
  }
  if (!res.ok) throw new ReleaseLookupError(`${repo} release ${tag}: HTTP ${res.status} from the GitHub API`);
  const parsed = ReleaseSchema.safeParse(await res.json());
  if (!parsed.success) throw new ReleaseLookupError(`${repo} release ${tag}: unexpected response shape`);
  const release = parsed.data;
  if (release.tag_name !== tag) throw new ReleaseLookupError(`${repo}: asked for ${tag}, got ${release.tag_name}`);
  const file = release.assets.find((a) => a.name === asset);
  if (!file) {
    const names = release.assets.map((a) => a.name).join(", ") || "none";
    throw new ReleaseLookupError(`${repo} release ${tag} has no ${asset} attached (assets: ${names})`);
  }
  return SkillReleaseSchema.parse({ tag, pageUrl: release.html_url, name: file.name, url: file.browser_download_url, size: file.size });
}

/**
 * KIT_SKILL_RELEASE: a JSON file standing in for the lookup while previewing an unreleased kit with KIT_DIR.
 * Local only: refused in CI and on Vercel, as KIT_DIR must be.
 */
export function previewSkillRelease(file: string, env: NodeJS.ProcessEnv = process.env): SkillRelease {
  if (env.CI || env.VERCEL) throw new ReleaseLookupError("KIT_SKILL_RELEASE is for local previews only; unset it in CI and on Vercel");
  return SkillReleaseSchema.parse(JSON.parse(readFileSync(file, "utf8")));
}

/** 21786 → "21 kB" · 1_250_000 → "1.3 MB" (decimal units, as GitHub shows them). */
export function formatBytes(n: number): string {
  if (n < 1000) return `${n} B`;
  if (n < 1_000_000) return `${Math.round(n / 1000)} kB`;
  return `${Math.round(n / 100_000) / 10} MB`;
}
