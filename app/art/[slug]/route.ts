import { adMarkup, rawMarkup, svgDoc } from "@/lib/adArt";
import type { IndustryKey } from "@/lib/constants";

/**
 * Pre-rendered sample ads served as static SVG images, e.g. /art/food-0.svg
 * or /art/food-raw.svg. Generated at build time; used for thumbnails so the
 * page DOM stays small.
 */
const INDUSTRIES: IndustryKey[] = ["ecommerce", "fashion", "food", "realestate", "salon", "coaching", "events"];
const STYLES = ["0", "1", "2", "3", "4", "5", "6", "7", "raw"];

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.flatMap((i) => STYLES.map((s) => ({ slug: `${i}-${s}.svg` })));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = /^([a-z]+)-(\d|raw)\.svg$/.exec(slug);
  if (!m || !INDUSTRIES.includes(m[1] as IndustryKey)) return new Response("Not found", { status: 404 });
  const industry = m[1] as IndustryKey;
  const inner = m[2] === "raw" ? rawMarkup(industry, "r") : adMarkup(industry, Number(m[2]), "a", "system");
  return new Response(svgDoc(inner, 800, 1000), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
