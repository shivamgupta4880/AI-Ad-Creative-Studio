"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { MULTILINGUAL } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { AdArt } from "@/components/ui/AdArt";
import { Reveal, RevealText } from "@/components/ui/Reveal";

const EASE = [0.2, 0.7, 0.2, 1] as const;
const HOLD_MS = 2800;

/** Headline that morphs word by word: old words blur out upward, new words blur in from below. */
function Morph({ text, lang, className }: { text: string; lang: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={text} lang={lang} className={cn("block", className)}>
        {text.split(" ").map((w, i) => (
          <motion.span
            key={i}
            className="inline-block"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: "0.45em", filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.55, ease: EASE, delay: i * 0.04 } }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: "-0.35em", filter: "blur(10px)", transition: { duration: 0.35, ease: EASE, delay: i * 0.02 } }}
          >
            {w}
            {" "}
          </motion.span>
        ))}
      </motion.span>
    </AnimatePresence>
  );
}

export function Multilingual() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { margin: "-20% 0px" });
  const v = MULTILINGUAL.variants[i];
  const playing = inView && !paused && !hover;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setI((n) => (n + 1) % MULTILINGUAL.variants.length), HOLD_MS);
    return () => clearTimeout(t);
  }, [playing, i]);

  return (
    <section aria-labelledby="lang-title" className="relative overflow-hidden py-28 md:py-36">
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,159,28,0.10),transparent)]" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-20">
        <div>
          <RevealText as="h2" id="lang-title" text={MULTILINGUAL.heading} className="display-2" />
          <Reveal>
            <p className="lede mt-5 max-w-[30rem]">{MULTILINGUAL.intro}</p>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label="Choose a language">
              {MULTILINGUAL.variants.map((x, n) => (
                <button
                  key={x.lang}
                  type="button"
                  lang={x.lang === "hi-Latn" ? "en" : x.lang}
                  aria-pressed={n === i}
                  onClick={() => {
                    setI(n);
                    setPaused(true);
                  }}
                  className={cn(
                    "relative overflow-hidden rounded-full border px-4 py-2 text-sm transition-colors duration-300",
                    n === i ? "border-white/25 bg-white/[0.08] text-fg" : "border-white/8 text-muted hover:text-fg",
                  )}
                >
                  {x.name}
                  {n === i && playing && (
                    <span
                      key={`bar-${i}`}
                      aria-hidden
                      className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-gradient-to-r from-violet to-cyan"
                      style={{ animation: `progress-x ${HOLD_MS}ms linear both` }}
                    />
                  )}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="ml-1 rounded-full px-3 py-2 text-sm text-subtle underline-offset-4 hover:text-fg hover:underline"
              >
                {paused ? "Play" : "Pause"}
              </button>
            </div>
            <p className="mt-6 text-sm text-subtle">{MULTILINGUAL.more}</p>
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div
            ref={box}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className="@container relative mx-auto aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-[28px] ring-1 ring-white/10 shadow-[0_50px_140px_-40px_rgba(255,159,28,0.35)]"
          >
            <AdArt industry="fashion" style={6} variant="blank" decorative className="absolute inset-0 h-full" />
            <div className="absolute inset-0 flex flex-col p-[6cqw]">
              <div className="flex items-center justify-between">
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[rgba(255,183,3,0.18)] px-3 py-1 text-[3.2cqw] font-semibold text-[#FFF4DD]">
                  <span className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#FFB703]" />
                  Kaira Ethnic
                </span>
                <span className="rounded-full bg-black/30 px-3 py-1 text-[3cqw] text-[#FFD59A]">{v.name}</span>
              </div>
              <div className="mt-auto text-[#FFF4DD]" aria-live="polite">
                <div className="flex min-h-[27cqw] flex-col justify-end">
                  <Morph text={v.headline} lang={v.lang === "hi-Latn" ? "en" : v.lang} className="font-display text-[7.6cqw] font-bold leading-[1.15] tracking-[-0.02em]" />
                </div>
                <Morph text={v.sub} lang={v.lang === "hi-Latn" ? "en" : v.lang} className="mt-[2cqw] text-[3.5cqw] font-medium text-[#FFD59A]" />
                <span className="mt-[4.5cqw] inline-flex rounded-full bg-[#FFB703] px-[4.5cqw] py-[2.2cqw] text-[3.6cqw] font-bold text-[#3A0A00]">
                  <Morph text={v.cta} lang={v.lang === "hi-Latn" ? "en" : v.lang} />
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
