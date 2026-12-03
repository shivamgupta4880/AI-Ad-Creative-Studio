import { forwardRef } from "react";
import { AD_COPY, type IndustryKey } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { AdArt } from "./AdArt";

/**
 * Static phone with a finished ad. Proportions match the 3D phone exactly
 * (2.22 × 4.52 body, 2.04 × 4.34 screen, ad 1.92 × 2.4 starting 0.6 from the
 * top) so the live scene can crossfade over it without a jump. Also used as
 * the 3D layout anchor and as the reduced-motion / no-WebGL hero.
 */
export const PhonePoster = forwardRef<HTMLDivElement, { industry?: IndustryKey; className?: string; hidden?: boolean }>(
  function PhonePoster({ industry = "food", className, hidden }, ref) {
    const c = AD_COPY[industry];
    return (
      <div ref={ref} className={cn("relative aspect-[222/452]", className)} aria-hidden={hidden || undefined}>
        <div className="absolute inset-0 rounded-[13.5%/6.6%] bg-[linear-gradient(145deg,#2a2a36,#101016_40%,#1b1b24)] shadow-[0_40px_120px_-30px_rgba(124,92,255,0.55),0_0_0_1px_rgba(255,255,255,0.08)_inset]" />
        <div className="absolute inset-[2%_4.05%] overflow-hidden rounded-[11.7%/5.5%] bg-[linear-gradient(180deg,#0e0e16,#07070b)]">
          {/* status bar */}
          <div className="absolute left-0 right-0 top-[1.2%] flex items-center justify-between px-[7%] text-[min(2.6vw,11px)] font-semibold text-fg/90">
            <span>9:41</span>
            <span className="h-[0.9em] w-[1.8em] rounded-[2px] bg-fg/90" />
          </div>
          <div className="absolute left-1/2 top-[1.6%] h-[2.8%] w-[21%] -translate-x-1/2 rounded-full bg-black" />
          {/* account row */}
          <div className="absolute left-[5%] right-[5%] top-[7%] flex items-center gap-[4%]">
            <span className="aspect-square w-[8.5%] rounded-full bg-gradient-to-br from-violet to-cyan" />
            <span className="flex flex-col text-[min(2.4vw,10px)] leading-tight">
              <span className="font-semibold text-fg">{c.brand}</span>
              <span className="text-subtle">Sponsored</span>
            </span>
          </div>
          {/* ad */}
          <div className="absolute left-[2.94%] right-[2.94%] top-[13.82%]">
            <AdArt industry={industry} decorative={hidden} />
          </div>
          {/* actions */}
          <div className="absolute left-[5%] right-[5%] top-[73.3%] flex items-center gap-[6%] text-fg">
            <svg viewBox="0 0 24 24" className="w-[7%]" aria-hidden>
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="#FF4D6D" />
            </svg>
            <svg viewBox="0 0 24 24" className="w-[7%]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M20 12a8 8 0 1 1-3-6.2L20 4v5" />
            </svg>
            <svg viewBox="0 0 24 24" className="w-[7%]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M3 4h18l-8 16-2-7z" />
            </svg>
          </div>
          <div className="absolute left-[6%] top-[78%] space-y-[2%] w-[80%]">
            <div className="text-[min(2.3vw,10px)] font-semibold text-fg">2,481 likes</div>
            <div className="h-[0.5em] w-[88%] rounded-full bg-white/15" />
            <div className="h-[0.5em] w-[62%] rounded-full bg-white/15" />
          </div>
          <div className="absolute bottom-[1.4%] left-1/2 h-[0.6%] w-[26%] -translate-x-1/2 rounded-full bg-fg/90" />
        </div>
      </div>
    );
  },
);
