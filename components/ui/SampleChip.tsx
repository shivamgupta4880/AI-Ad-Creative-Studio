import { SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";

/** Marks placeholder content. Hidden once SITE.showPlaceholderLabels is false. */
export function SampleChip({ className, label = "Sample" }: { className?: string; label?: string }) {
  if (!SITE.showPlaceholderLabels) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-white/12 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-muted",
        className,
      )}
    >
      {label}
    </span>
  );
}
