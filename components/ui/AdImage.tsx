import { adAlt, artUrl } from "@/lib/adArt";
import { AD_COPY, type IndustryKey } from "@/lib/constants";
import { cn } from "@/lib/cn";

/**
 * Lazy-loaded sample ad served as a static SVG (see app/art). Use for
 * thumbnails; use <AdArt> where the ad is large and should use web fonts.
 * SLOT: point src at /screenshots/<file>.webp to use real exports.
 */
export function AdImage({
  industry,
  style = 0,
  className,
  alt,
  eager = false,
}: {
  industry: IndustryKey;
  style?: number | "raw";
  className?: string;
  alt?: string;
  eager?: boolean;
}) {
  const label = alt ?? (style === "raw" ? `Unedited phone photo for a ${AD_COPY[industry].label.toLowerCase()} business` : adAlt(industry));
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG, next/image adds nothing here
    <img
      src={artUrl(industry, style)}
      alt={label}
      width={400}
      height={500}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={cn("block aspect-[4/5] h-auto w-full select-none object-cover", className)}
    />
  );
}
