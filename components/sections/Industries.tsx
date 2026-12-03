"use client";

import { useEffect, useRef } from "react";
import { AD_COPY, INDUSTRIES, SITE } from "@/lib/constants";
import { AdImage } from "@/components/ui/AdImage";
import { ChevronIcon } from "@/components/ui/Icons";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";

/**
 * Horizontal 3D carousel. The track is a native scroller (swipe, trackpad,
 * keyboard and scroll-snap all work); each card's rotation and depth come
 * from its distance to the centre of the track.
 */
export function Industries() {
  const track = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = r.left + r.width / 2;
      cards.current.forEach((c) => {
        if (!c) return;
        const b = c.getBoundingClientRect();
        const d = (b.left + b.width / 2 - mid) / (r.width / 2); // -1 … 1 across the track
        const k = Math.max(-1.4, Math.min(1.4, d));
        if (reduce) return;
        c.style.transform = `perspective(1200px) rotateY(${-k * 22}deg) translateZ(${-Math.abs(k) * 90}px) scale(${1 - Math.abs(k) * 0.06})`;
        c.style.opacity = String(1 - Math.min(0.55, Math.abs(k) * 0.35));
      });
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  const nudge = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = cards.current[0];
    const w = card ? card.offsetWidth + 24 : 320;
    el.scrollBy({ left: dir * w, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <section id="industries" aria-labelledby="industries-title" className="relative overflow-hidden py-28 md:py-36">
      <div className="container-x flex flex-wrap items-end justify-between gap-8">
        <div className="max-w-[620px]">
          <RevealText as="h2" id="industries-title" text={INDUSTRIES.heading} className="display-2" />
          <Reveal>
            <p className="lede mt-5">{INDUSTRIES.intro}</p>
          </Reveal>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => nudge(-1)} aria-label="Previous industries" aria-controls="industry-track" className="btn-glass grid h-12 w-12 place-items-center rounded-full">
            <ChevronIcon className="rotate-180" />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label="Next industries" aria-controls="industry-track" className="btn-glass grid h-12 w-12 place-items-center rounded-full">
            <ChevronIcon />
          </button>
        </div>
      </div>

      <div
        id="industry-track"
        ref={track}
        className="mt-14 flex snap-x snap-mandatory overflow-x-auto pb-10 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: "max(24px, calc(50vw - 150px))" }}
      >
        <ul className="flex gap-6" style={{ transformStyle: "preserve-3d" }}>
          {INDUSTRIES.order.map((k, i) => {
            const c = AD_COPY[k];
            return (
              <li
                key={k}
                ref={(el) => void (cards.current[i] = el)}
                className="w-[260px] shrink-0 snap-center transition-[opacity] duration-300 sm:w-[300px]"
                style={{ transformOrigin: "center center" }}
              >
                <TiltCard max={7} className="rounded-3xl">
                  <a
                    href={`${SITE.links.signup}?industry=${k}`}
                    className="sweep block overflow-hidden rounded-3xl ring-1 ring-white/10 transition-shadow duration-500 hover:shadow-[0_30px_80px_-30px_rgba(124,92,255,0.6)]"
                  >
                    <AdImage industry={k} style={0} alt={`Sample ${c.label.toLowerCase()} ad`} />
                    <span className="sr-only">Make a {c.label.toLowerCase()} ad</span>
                  </a>
                </TiltCard>
                <div className="mt-5 px-1">
                  <h3 className="font-display text-lg font-semibold tracking-tight">{c.label}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{c.blurb}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
