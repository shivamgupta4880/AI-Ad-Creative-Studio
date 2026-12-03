"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AD_COPY, HOW_IT_WORKS } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { useDevice } from "@/lib/device";
import { useScrollProgress } from "@/lib/gsap";
import { useViewport } from "@/lib/useInView";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { AdImage } from "@/components/ui/AdImage";
import { RevealText } from "@/components/ui/Reveal";

const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

/** Non-WebGL version of each step, also shown while the 3D scene loads. */
function StaticStep({ step }: { step: number }) {
  return (
    <div className="absolute inset-0 grid place-items-center">
      {step <= 1 && (
        <div className="relative w-[min(62%,320px)]">
          <div className="overflow-hidden rounded-2xl ring-1 ring-white/10">
            <AdImage industry="food" style="raw" />
          </div>
          {step === 1 && (
            <span className="absolute -top-4 right-2 rounded-full border border-cyan/60 bg-ink/90 px-3 py-1.5 text-sm font-medium">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-cyan" />
              {AD_COPY.food.detect}
            </span>
          )}
        </div>
      )}
      {step === 2 && (
        <div className="relative h-[60%] w-full">
          {[1, 3, 0, 2, 5].map((s, i) => (
            <div
              key={s}
              className="absolute left-1/2 top-1/2 w-[26%] overflow-hidden rounded-xl ring-1 ring-white/10"
              style={{ transform: `translate(-50%,-50%) translateX(${(i - 2) * 62}%) rotate(${(i - 2) * 5}deg) scale(${i === 2 ? 1.1 : 0.94})`, zIndex: 5 - Math.abs(i - 2) }}
            >
              <AdImage industry="food" style={s} alt="" />
            </div>
          ))}
        </div>
      )}
      {step === 3 && (
        <div className="flex w-full items-center justify-center gap-8">
          <div className="w-[min(46%,260px)] overflow-hidden rounded-2xl ring-2 ring-cyan/60 ring-offset-4 ring-offset-ink">
            <AdImage industry="food" style={0} />
          </div>
          <div className="flex flex-col gap-4">
            {[
              ["Instagram", "linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#4F5BD5)"],
              ["WhatsApp", "#25D366"],
              ["Facebook", "#1877F2"],
            ].map(([n, bg]) => (
              <span key={n} className="flex items-center gap-3 text-sm text-muted">
                <span className="h-10 w-10 rounded-xl" style={{ background: bg }} aria-hidden />
                {n}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function HowItWorks() {
  const device = useDevice();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const pointer = useRef({ x: 0, y: 0 });
  const { scrollTo } = useSmoothScroll();
  const progress = useScrollProgress(section, "top top", "bottom bottom", (p) => {
    const i = Math.min(3, Math.floor(p * 4 + 0.0001));
    setStep((s) => (s === i ? s : i));
  });
  const { near, visible } = useViewport(stage, "600px");
  const live = device?.tier === "high" || device?.tier === "low";
  const compact = !!device?.mobile;

  useEffect(() => {
    if (!live) return;
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [live]);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    scrollTo(top + travel * ((i + 0.35) / 4));
  };

  return (
    <section id="how-it-works" ref={section} aria-labelledby="how-title" className="relative h-[340vh] lg:h-[420vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(40%_50%_at_70%_50%,rgba(124,92,255,0.12),transparent_70%)]" />
        <div className="container-x grid h-full grid-rows-[auto_1fr_auto] gap-4 pb-8 pt-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:grid-rows-1 lg:items-center lg:gap-12 lg:py-0">
          <div className="lg:max-w-[460px]">
            <RevealText as="h2" id="how-title" text={HOW_IT_WORKS.heading} className="display-2" />
            <p className="lede mt-4 hidden lg:block">{HOW_IT_WORKS.intro}</p>

            <ol className="mt-10 hidden space-y-2 lg:block" aria-label="Steps">
              {HOW_IT_WORKS.steps.map((s, i) => (
                <li key={s.title}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === step ? "step" : undefined}
                    className="group relative flex w-full gap-5 rounded-2xl py-4 pl-5 pr-4 text-left"
                  >
                    <span aria-hidden className="absolute left-0 top-3 bottom-3 w-px overflow-hidden rounded-full bg-white/10">
                      <span
                        className={cn("absolute inset-0 origin-top bg-gradient-to-b from-violet to-cyan transition-transform duration-700 ease-[var(--ease-soft)]", i <= step ? "scale-y-100" : "scale-y-0")}
                      />
                    </span>
                    <span className={cn("font-display text-sm tabular-nums transition-colors duration-500", i === step ? "text-cyan" : "text-subtle")}>{i + 1}</span>
                    <span>
                      <span className={cn("block font-display text-xl font-semibold tracking-tight transition-colors duration-500", i === step ? "text-fg" : "text-white/45 group-hover:text-white/70")}>
                        {s.title}
                      </span>
                      <span
                        className={cn(
                          "grid transition-all duration-500 ease-[var(--ease-soft)]",
                          i === step ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <span className="overflow-hidden text-muted">{s.body}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div ref={stage} className="relative min-h-0 lg:h-[min(78vh,680px)]">
            {(!live || !ready) && <StaticStep step={step} />}
            {live && near && (
              <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")} aria-hidden>
                <StoryScene
                  progress={progress}
                  pointer={pointer}
                  active={visible}
                  tier={device!.tier as "high" | "low"}
                  compact={compact}
                  onReady={() => setReady(true)}
                />
              </div>
            )}
          </div>

          {/* mobile: current step under the scene */}
          <div className="lg:hidden" aria-live="polite">
            <div className="mb-3 flex gap-1.5" aria-hidden>
              {HOW_IT_WORKS.steps.map((_, i) => (
                <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-cyan" : "bg-white/12")} />
              ))}
            </div>
            <p className="font-display text-lg font-semibold">
              <span className="mr-2 text-cyan">{step + 1}</span>
              {HOW_IT_WORKS.steps[step].title}
            </p>
            <p className="mt-1 text-sm text-muted">{HOW_IT_WORKS.steps[step].body}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
