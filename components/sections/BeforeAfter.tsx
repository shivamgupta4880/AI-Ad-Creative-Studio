"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AD_COPY, BEFORE_AFTER, DEMO_TABS, type IndustryKey } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { AdArt } from "@/components/ui/AdArt";
import { CheckIcon, GripIcon } from "@/components/ui/Icons";
import { Reveal, RevealText } from "@/components/ui/Reveal";

function changes(k: IndustryKey) {
  const c = AD_COPY[k];
  return [
    `Detected as ${c.detect.replace(/, \d+%$/, "").toLowerCase()} and matched to ${c.label.toLowerCase()} layouts`,
    "Background replaced with a clean, lit scene",
    `Headline, price and “${c.cta}” button written for you`,
    "Exported at 4:5 for the Instagram feed",
  ];
}

export function BeforeAfter() {
  const [tab, setTab] = useState<IndustryKey>("food");
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const dragging = useRef(false);

  const setFromX = useCallback((clientX: number) => {
    const r = box.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }, []);

  const onDown = (e: PointerEvent) => {
    dragging.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  };
  const onMove = (e: PointerEvent) => dragging.current && setFromX(e.clientX);
  const onUp = () => (dragging.current = false);

  const onSliderKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") setPos((p) => Math.max(0, p - step));
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") setPos((p) => Math.min(100, p + step));
    else if (e.key === "Home") setPos(0);
    else if (e.key === "End") setPos(100);
    else return;
    e.preventDefault();
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % DEMO_TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + DEMO_TABS.length) % DEMO_TABS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = DEMO_TABS.length - 1;
    else return;
    e.preventDefault();
    setTab(DEMO_TABS[n].key);
    tabs.current[n]?.focus();
  };

  return (
    <section id="demo" aria-labelledby="compare-title" className="relative py-28 md:py-36">
      <div className="container-x">
        <div className="max-w-[640px]">
          <RevealText as="h2" id="compare-title" text={BEFORE_AFTER.heading} className="display-2" />
          <Reveal>
            <p className="lede mt-5">{BEFORE_AFTER.intro}</p>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div role="tablist" aria-label="Industry" className="fade-x -mx-6 flex gap-2 overflow-x-auto px-6 pb-2 md:mx-0 md:px-0 md:[mask-image:none]">
            {DEMO_TABS.map((t, i) => (
              <button
                key={t.key}
                ref={(el) => void (tabs.current[i] = el)}
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls="demo-panel"
                tabIndex={tab === t.key ? 0 : -1}
                onClick={() => setTab(t.key)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-300",
                  tab === t.key ? "border-white/20 bg-white/[0.09] text-fg" : "border-white/8 text-muted hover:border-white/15 hover:text-fg",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div id="demo-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-8 grid items-center gap-10 lg:grid-cols-[minmax(0,520px)_1fr] lg:gap-16">
          <Reveal>
            <div
              ref={box}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              className="relative aspect-[4/5] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-3xl ring-1 ring-white/10 shadow-[0_40px_120px_-40px_rgba(124,92,255,0.5)]"
            >
              <AdArt key={`a-${tab}`} industry={tab} className="absolute inset-0 h-full" />
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                <AdArt key={`r-${tab}`} industry={tab} variant="raw" className="absolute inset-0 h-full" />
              </div>

              <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur" style={{ opacity: pos > 18 ? 1 : 0 }}>
                {BEFORE_AFTER.beforeLabel}
              </span>
              <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur" style={{ opacity: pos < 82 ? 1 : 0 }}>
                {BEFORE_AFTER.afterLabel}
              </span>

              <div className="pointer-events-none absolute inset-y-0" style={{ left: `${pos}%` }}>
                <div className="absolute inset-y-0 -left-px w-0.5 bg-white/90 shadow-[0_0_18px_rgba(255,255,255,0.6)]" />
              </div>
              <div
                role="slider"
                tabIndex={0}
                aria-label={BEFORE_AFTER.sliderLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(pos)}
                aria-valuetext={`${Math.round(100 - pos)}% of the finished ad showing`}
                onKeyDown={onSliderKey}
                className="absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
                style={{ left: `${pos}%` }}
              >
                <GripIcon />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="text-sm text-subtle">What changed</p>
            <ul className="mt-5 space-y-4">
              {changes(tab).map((c) => (
                <li key={c} className="flex gap-3 text-[17px] leading-relaxed text-fg/90">
                  <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-cyan/15 text-cyan">
                    <CheckIcon className="h-3.5 w-3.5" />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[28rem] text-sm text-muted">{AD_COPY[tab].blurb}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
