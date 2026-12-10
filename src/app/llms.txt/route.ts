import { kitContent } from "@/content";
import { llmsTxt } from "@/content/llms";
import { siteTarget } from "@/content/site-url";

// spec 014: written to out/llms.txt at build (static export); nothing runs at request time
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(kitContent, siteTarget().origin), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
