"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HERO, SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { useDevice } from "@/lib/device";
import { useScrollProgress } from "@/lib/gsap";
import { loading } from "@/lib/loading";
import { useViewport } from "@/lib/useInView";
import type { PointerState } from "@/components/three/HeroScene";
import { DemoModal } from "@/components/ui/DemoModal";
import { CheckIcon, PlayIcon, SparkIcon } from "@/components/ui/Icons";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PhonePoster } from "@/components/ui/PhonePoster";

// The 3D scene is code-split and only fetched on devices that can run it.
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), { ssr: false });

export function Hero() {
  const device = useDevice();
  const section = useRef<HTMLElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const pointer = useRef<PointerState>({ x: 0, y: 0, travel: 0 });
  const scroll = useScrollProgress(section, "top top", "bottom top");
  const { visible } = useViewport(section, "0px");
  const [stage, setStage] = useState(0);
  const [ready, setReady] = useState(false);
  const [mount3D, setMount3D] = useState(false);
  const [demo, setDemo] = useState(false);

  const tier = device?.tier;
  const live = tier === "high" || tier === "low";

  useEffect(() => {
    if (!tier) return;
    if (!live) {
      loading.finish();
      setStage(HERO.stages.length - 1);
      return;
    }
    loading.set(0.1);
    // let hydration and first paint finish before pulling in three.js
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setMount3D(true), { timeout: 500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setMount3D(true), 50);
    return () => clearTimeout(id);
  }, [tier, live]);

  useEffect(() => {
    if (!live) return;
    let lx: number | null = null;
    let ly: number | null = null;
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (lx !== null && ly !== null && window.scrollY < window.innerHeight) {
        pointer.current.travel += Math.hypot(e.clientX - lx, e.clientY - ly);
      }
      lx = e.clientX;
      ly = e.clientY;
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, [live]);

  const onReady = () => {
    setReady(true);
    loading.finish();
  };

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      {/* poster background, matched to the 3D backdrop */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(42% 46% at 72% 42%, rgba(124,92,255,0.26), transparent 70%), radial-gradient(34% 36% at 40% 92%, rgba(34,211,238,0.13), transparent 70%), radial-gradient(18% 20% at 92% 86%, rgba(255,159,28,0.08), transparent 70%), #07070B",
        }}
      />
      {live && mount3D && (
        <div aria-hidden className={cn("absolute inset-0 -z-10 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
          <HeroScene
            tier={tier as "high" | "low"}
            container={section}
            anchor={anchor}
            scroll={scroll}
            pointer={pointer}
            active={visible}
            onStage={setStage}
            onReady={onReady}
          />
        </div>
      )}
      {/* keeps the copy readable when orbiting cards pass behind it */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 -z-[5] hidden w-[55%] bg-gradient-to-r from-ink/80 via-ink/40 to-transparent lg:block" />

      <div className="container-x grid min-h-[100svh] items-center gap-10 pb-16 pt-28 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-20 lg:pt-24">
        <div className="relative max-w-[600px]">
          <h1 id="hero-title" className="display-1 hero-in text-balance" style={{ ["--d" as string]: 0 }}>
            {HERO.headline}
          </h1>
          <p className="lede hero-in mt-6 max-w-[34rem]" style={{ ["--d" as string]: 1 }}>
            {HERO.subheadline}
          </p>
          <div className="hero-in mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ ["--d" as string]: 2 }}>
            <MagneticButton href={SITE.links.signup} size="lg">
              <SparkIcon />
              {HERO.primaryCta}
            </MagneticButton>
            <MagneticButton variant="glass" size="lg" onClick={() => setDemo(true)}>
              <PlayIcon />
              {HERO.secondaryCta}
            </MagneticButton>
          </div>
          <ul className="hero-in mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted" style={{ ["--d" as string]: 3 }}>
            {HERO.trustLine
              .split(". ")
              .map((s) => s.replace(/\.$/, ""))
              .map((s) => (
                <li key={s} className="inline-flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 text-cyan" />
                  {s}
                </li>
              ))}
          </ul>
        </div>

        <div className="relative flex flex-col items-center">
          <PhonePoster
            ref={anchor}
            hidden={live}
            className={cn(
              "h-[min(58vh,480px)] transition-opacity duration-700 sm:h-[min(62vh,540px)] lg:h-[min(70vh,600px)]",
              ready && "opacity-0",
            )}
          />
          <div
            aria-hidden
            className="glass mt-6 inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-sm text-fg/90"
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full transition-colors duration-500",
                stage === HERO.stages.length - 1 ? "bg-[#4ADE80]" : stage === 0 ? "bg-subtle" : "bg-cyan animate-pulse",
              )}
            />
            <span key={stage} className="min-w-[13.5rem] text-center" style={{ animation: "hero-in 450ms var(--ease-soft) both" }}>
              {HERO.stages[stage]}
            </span>
          </div>
        </div>
      </div>

      <DemoModal open={demo} onClose={() => setDemo(false)} />
    </section>
  );
}
