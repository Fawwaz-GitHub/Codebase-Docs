import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { kitContent } from "@/content";
import { HERO_HEADLINE, heroTree } from "@/content/hero";

/*
 * Spec 014, L4: the share card, drawn once at build (static export): the hero's h1 and the small fitzone-booking file
 * tree the hero window writes, the mark, and the kit's version and license. The fonts are committed woff files
 * (src/og/fonts, SIL OFL), so the build needs no network (L5). Colours are the printed dark palette (layout.tsx).
 */
export const alt = `${HERO_HEADLINE} codebase-docs-kit: Markdown docs for AI coding agents.`;
export const size = { width: 1200, height: 630 };

const C = { bg: "#071317", surface: "#101c20", ink: "#e8f1f2", muted: "#808b8e", accent: "#02a0a0", line: "#22323a" };
const font = (file: string) => readFileSync(path.join(process.cwd(), "src/og/fonts", file));

export function shareImage(): ImageResponse {
  const files = heroTree(kitContent);
  const rows: { indent: number; text: string; folder: boolean }[] = [{ indent: 0, text: "fitzone-booking/", folder: true }];
  let folder = "";
  for (const f of files) {
    if (f.folder && f.folder !== folder) rows.push({ indent: 1, text: f.folder, folder: true });
    folder = f.folder;
    rows.push({ indent: f.folder ? 2 : 1, text: f.name, folder: false });
  }
  const { version, license } = kitContent.kit;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.bg, color: C.ink, padding: 72, fontFamily: "SUSE" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 40,
                height: 40,
                borderRadius: 5,
                background: C.accent,
                color: C.bg,
                fontSize: 26,
                fontWeight: 500,
                marginRight: 14,
              }}
            >
              c
            </div>
            codebase-docs
          </div>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 500, lineHeight: 1.06, letterSpacing: "-0.03em" }}>{HERO_HEADLINE}</div>
          <div style={{ display: "flex", fontSize: 26, color: C.muted }}>
            {`Markdown docs for AI coding agents · v${version} · ${license}`}
          </div>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "flex-end" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 400,
              padding: "28px 32px",
              background: C.surface,
              border: `1px solid ${C.line}`,
              borderRadius: 6,
              fontFamily: "JetBrains Mono",
              fontSize: 24,
            }}
          >
            {rows.map((r) => (
              <div key={`${r.indent}-${r.text}`} style={{ display: "flex", alignItems: "center", height: 46, paddingLeft: r.indent * 28, color: r.folder ? C.muted : C.ink }}>
                {!r.folder && <div style={{ display: "flex", width: 10, height: 10, background: C.accent, marginRight: 14 }} />}
                {r.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "SUSE", data: font("suse-latin-400-normal.woff"), weight: 400, style: "normal" },
        { name: "SUSE", data: font("suse-latin-500-normal.woff"), weight: 500, style: "normal" },
        { name: "JetBrains Mono", data: font("jetbrains-mono-latin-400-normal.woff"), weight: 400, style: "normal" },
      ],
    },
  );
}
