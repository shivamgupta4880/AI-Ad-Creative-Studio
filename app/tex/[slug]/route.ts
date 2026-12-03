import sharp from "sharp";
import { AD_H, AD_W, productMarkup, rawMarkup, sceneMarkup, svgDoc } from "@/lib/adArt";
import type { IndustryKey } from "@/lib/constants";

/**
 * Raster versions of the procedural ad art, used as WebGL textures:
 *   /tex/food-2.webp          finished ad background (scene + product, no text)
 *   /tex/food-0-scene.webp    scene only
 *   /tex/food-0-product.webp  product only (transparent)
 *   /tex/food-raw.webp        the plain "phone photo"
 * Rendered once at build time. Rasterising the SVGs in the browser blocked the
 * main thread for seconds, so the 3D scenes only decode these images instead.
 * Text is drawn on top at runtime with the site's own fonts.
 */
const INDUSTRIES: IndustryKey[] = ["ecommerce", "fashion", "food", "realestate", "salon", "coaching", "events"];
const STYLES = [0, 1, 2, 3, 4, 5, 6, 7];
const SCALE = 1.28; // 512 × 640

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.flatMap((i) => [
    ...STYLES.map((s) => ({ slug: `${i}-${s}.webp` })),
    { slug: `${i}-0-scene.webp` },
    { slug: `${i}-0-product.webp` },
    { slug: `${i}-raw.webp` },
  ]);
}

function markupFor(industry: IndustryKey, kind: string, style: number) {
  if (kind === "raw") return rawMarkup(industry, "r");
  if (kind === "scene") return sceneMarkup(industry, style, "s");
  if (kind === "product") return productMarkup(industry, style, "p");
  return sceneMarkup(industry, style, "b") + productMarkup(industry, style, "b");
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = /^([a-z]+)-(?:(raw)|(\d)(?:-(scene|product))?)\.webp$/.exec(slug);
  if (!m || !INDUSTRIES.includes(m[1] as IndustryKey)) return new Response("Not found", { status: 404 });
  const industry = m[1] as IndustryKey;
  const kind = m[2] ? "raw" : (m[4] ?? "ad");
  const style = m[3] ? Number(m[3]) : 0;
  const svg = svgDoc(markupFor(industry, kind, style), Math.round(AD_W * SCALE), Math.round(AD_H * SCALE));
  const webp = await sharp(Buffer.from(svg)).webp({ quality: 84, alphaQuality: 90, effort: 5 }).toBuffer();
  return new Response(new Uint8Array(webp), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
