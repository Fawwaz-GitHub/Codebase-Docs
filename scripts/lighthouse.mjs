/**
 * Spec 014, L8: Lighthouse on the built page (out/), mobile by default, three runs, the median score per category.
 * Exits non-zero when a category's median is under its target (PROJECT.md goal #4): mobile Performance 90, everything else 95. Local only (not CI): scores vary run to run.
 *   pnpm build && pnpm lighthouse            # mobile, 3 runs
 *   pnpm lighthouse --desktop --runs 1       # desktop, for the record
 * Reports go to .lighthouse/ (git-ignored). CHROME_PATH picks the browser (default: the one Playwright installed).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import desktopConfig from "lighthouse/core/config/desktop-config.js";

const args = process.argv.slice(2);
const desktop = args.includes("--desktop");
const runs = Number(args[args.indexOf("--runs") + 1]) || 3;
const PORT = 4173;
const URL_ = `http://localhost:${PORT}/`;
const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];
// PROJECT.md goal #4 (maintainer, 2026-12-15): mobile Performance ≥ 90; desktop Performance and every other category ≥ 95.
const target = (c) => (c === "performance" && !desktop ? 90 : 95);

if (!existsSync("out/index.html")) {
  console.error("lighthouse: out/index.html is missing; run `pnpm build` first");
  process.exit(1);
}

const server = spawn(path.resolve("node_modules/.bin/serve"), ["out", "-l", String(PORT), "--no-port-switching"], { stdio: "ignore" });
const stop = () => server.kill();
process.on("exit", stop);
await new Promise((r) => setTimeout(r, 1500));

const chromePath = process.env.CHROME_PATH || (existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: ["--headless=new", "--no-sandbox", "--disable-gpu"] });
mkdirSync(".lighthouse", { recursive: true });
const scores = Object.fromEntries(CATEGORIES.map((c) => [c, []]));
const failing = new Map();
try {
  for (let i = 1; i <= runs; i++) {
    const result = await lighthouse(URL_, { port: chrome.port, output: "html", onlyCategories: CATEGORIES, logLevel: "error" }, desktop ? desktopConfig : undefined);
    const lhr = result.lhr;
    writeFileSync(`.lighthouse/${desktop ? "desktop" : "mobile"}-${i}.html`, result.report);
    writeFileSync(`.lighthouse/${desktop ? "desktop" : "mobile"}-${i}.json`, JSON.stringify(lhr));
    const line = CATEGORIES.map((c) => {
      const s = Math.round((lhr.categories[c].score ?? 0) * 100);
      scores[c].push(s);
      return `${c} ${s}`;
    }).join(" · ");
    console.log(`run ${i}: ${line}`);
    for (const c of CATEGORIES) {
      for (const ref of lhr.categories[c].auditRefs) {
        const a = lhr.audits[ref.id];
        if (ref.weight > 0 && a.score !== null && a.score < 0.9) failing.set(`${c}: ${a.id}`, `${a.title}${a.displayValue ? ` (${a.displayValue})` : ""}`);
      }
    }
  }
} finally {
  await chrome.kill();
  stop();
}
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const result = CATEGORIES.map((c) => [c, median(scores[c])]);
console.log(`\n${desktop ? "desktop" : "mobile"} median of ${runs}: ${result.map(([c, s]) => `${c} ${s}`).join(" · ")}`);
if (failing.size) console.log(`audits under 0.9:\n  ${[...failing].map(([k, v]) => `${k}: ${v}`).join("\n  ")}`);
const low = result.filter(([c, s]) => s < target(c));
if (low.length) {
  console.error(`\nlighthouse: under target: ${low.map(([c, s]) => `${c} ${s} (target ${target(c)})`).join(", ")}`);
  process.exit(1);
}
