import { shareImage } from "@/og/share-image";

// spec 014: the share card, written to out/og.png at build (a real .png, so every host serves it as image/png)
export const dynamic = "force-static";

export function GET() {
  return shareImage();
}
