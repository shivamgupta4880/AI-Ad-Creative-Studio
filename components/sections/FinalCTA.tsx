"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { FINAL_CTA, SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { useDevice } from "@/lib/device";
import { useViewport } from "@/lib/useInView";
import { SparkIcon } from "@/components/ui/Icons";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, RevealText } from "@/components/ui/Reveal";

const OrbScene = dynamic(() => import("@/components/three/OrbScene"), { ssr: false });

export function FinalCTA() {
  const device = useDevice();
  const ref = useRef<HTMLElement>(null);
  const { near, visible } = useViewport(ref, "500px");
  const [shown, setShown] = useState(false);
  const live = device?.tier === "high" || device?.tier === "low";

  return (
    <section ref={ref} aria-labelledby="cta-title" className="relative isolate flex min-h-[86svh] items-center overflow-hidden py-28">
      {/* static orb, also the poster while the 3D loads */}
      <div
        aria-hidden
        className={cn("absolute left-1/2 top-1/2 -z-10 aspect-square w-[min(90vw,720px)] -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-1000", shown && "opacity-40")}
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(34,211,238,0.55), transparent 45%), radial-gradient(circle at 65% 70%, rgba(124,92,255,0.75), transparent 55%), radial-gradient(circle at 70% 25%, rgba(255,159,28,0.25), transparent 40%)",
          filter: "blur(40px)",
        }}
      />
      {live && near && (
        <div
          aria-hidden
          className={cn("absolute inset-0 -z-10 transition-opacity duration-1000", shown ? "opacity-100" : "opacity-0")}
        >
          <OrbScene active={visible} lite={device!.tier === "low"} onReady={() => setShown(true)} />
        </div>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_50%,transparent,rgba(7,7,11,0.85))]" />

      <div className="container-x text-center">
        <RevealText as="h2" id="cta-title" text={FINAL_CTA.headline} className="display-1 mx-auto max-w-[14ch] text-balance" />
        <Reveal delay={0.1}>
          <p className="lede mx-auto mt-6 max-w-[30rem] text-fg/80">{FINAL_CTA.body}</p>
          <div className="mt-10 flex justify-center">
            <MagneticButton href={SITE.links.signup} size="lg" strength={0.4}>
              <SparkIcon />
              {FINAL_CTA.cta}
            </MagneticButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
