import { useId } from "react";
import { adAlt, adMarkup, blankMarkup, rawMarkup } from "@/lib/adArt";
import { AD_COPY, type IndustryKey } from "@/lib/constants";
import { cn } from "@/lib/cn";

/**
 * Inline SVG sample ad generated from lib/adArt.ts.
 * SLOT: replace with <Image src="/screenshots/<industry>.png" .../> once real
 * ad exports exist; keep the 4:5 aspect ratio to avoid layout shift.
 */
export function AdArt({
  industry,
  style = 0,
  variant = "ad",
  className,
  decorative = false,
}: {
  industry: IndustryKey;
  style?: number;
  variant?: "ad" | "raw" | "blank";
  className?: string;
  decorative?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const p = `a${id}${variant[0]}${style}`;
  const inner =
    variant === "raw" ? rawMarkup(industry, p) : variant === "blank" ? blankMarkup(industry, style, p) : adMarkup(industry, style, p);
  const label =
    variant === "raw"
      ? `Unedited phone photo of a ${AD_COPY[industry].label.toLowerCase()} product`
      : adAlt(industry);
  return (
    <svg
      viewBox="0 0 400 500"
      className={cn("block h-auto w-full", className)}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      preserveAspectRatio="xMidYMid slice"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
