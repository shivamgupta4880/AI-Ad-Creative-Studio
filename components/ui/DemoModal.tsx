"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { AD_COPY, SITE } from "@/lib/constants";
import { AdArt } from "./AdArt";
import { CloseIcon } from "./Icons";

const FRAMES = [
  { title: "Upload a photo", body: "Any phone photo works. This one was taken on a kitchen counter." },
  { title: "AI detects the business", body: `Detected: ${AD_COPY.food.detect}. Restaurant layouts selected.` },
  { title: "Pick from 8 styles", body: "Every style comes with its own scene, copy and price badge." },
  { title: "Export for every platform", body: "Square, portrait, story, landscape and WhatsApp status in one click." },
];

/**
 * "Watch 30-sec demo". Plays SITE.demoVideoSrc when set; until then it shows
 * an animated walkthrough built from the same generated ads.
 */
export function DemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setFrame(0);
    }
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!open || paused || SITE.demoVideoSrc) return;
    const t = setTimeout(() => setFrame((f) => (f + 1) % FRAMES.length), 2800);
    return () => clearTimeout(t);
  }, [open, paused, frame]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      data-lenis-prevent
      aria-labelledby="demo-title"
      className="m-auto w-[min(920px,calc(100vw-32px))] rounded-3xl border border-white/10 bg-ink-2 p-0 text-fg shadow-[0_40px_160px_-40px_rgba(124,92,255,0.6)] backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-white/8 px-6 py-4">
        <h2 id="demo-title" className="font-display text-lg font-semibold tracking-tight">
          How one photo becomes an ad
        </h2>
        <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full text-muted hover:bg-white/8 hover:text-fg" aria-label="Close demo">
          <CloseIcon />
        </button>
      </div>

      {SITE.demoVideoSrc ? (
        <video src={SITE.demoVideoSrc} controls autoPlay playsInline className="aspect-video w-full bg-black" />
      ) : (
        <div className="grid gap-8 p-6 md:grid-cols-[1fr_1.1fr] md:p-8">
          <div className="flex flex-col justify-center">
            <ol className="space-y-2">
              {FRAMES.map((f, i) => (
                <li key={f.title}>
                  <button
                    type="button"
                    onClick={() => setFrame(i)}
                    aria-current={i === frame ? "step" : undefined}
                    className={`w-full rounded-2xl px-4 py-3 text-left transition-colors duration-300 ${i === frame ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"}`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span className={`font-display text-sm ${i === frame ? "text-cyan" : "text-subtle"}`}>{i + 1}</span>
                      <span>
                        <span className={`block font-medium ${i === frame ? "text-fg" : "text-muted"}`}>{f.title}</span>
                        {i === frame && <span className="mt-1 block text-sm text-muted">{f.body}</span>}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex items-center gap-4 px-4">
              <button type="button" onClick={() => setPaused((p) => !p)} className="text-sm font-medium text-muted underline-offset-4 hover:text-fg hover:underline">
                {paused ? "Play walkthrough" : "Pause walkthrough"}
              </button>
              <span className="text-xs text-subtle">Demo video coming soon</span>
            </div>
          </div>

          <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-2xl bg-ink-3">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={frame}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {frame === 0 && <AdArt industry="food" variant="raw" />}
                {frame === 1 && (
                  <div className="relative h-full">
                    <AdArt industry="food" variant="raw" decorative />
                    <div
                      className="absolute inset-x-0 top-0 h-0.5 bg-cyan shadow-[0_0_24px_6px_rgba(34,211,238,0.6)]"
                      style={{ animation: "scan-y 2.4s ease-in-out infinite", ["--scan" as string]: "min(470px, 120vw)" }}
                    />
                    <span className="absolute right-4 top-4 rounded-full border border-cyan/60 bg-ink/85 px-3 py-1.5 text-sm font-medium">
                      <span className="mr-2 inline-block h-2 w-2 rounded-full bg-cyan" />
                      {AD_COPY.food.detect}
                    </span>
                  </div>
                )}
                {frame === 2 && (
                  <div className="grid h-full grid-cols-2 gap-2 p-2">
                    {[0, 2, 3, 6].map((s) => (
                      <div key={s} className="overflow-hidden rounded-xl">
                        <AdArt industry="food" style={s} decorative />
                      </div>
                    ))}
                  </div>
                )}
                {frame === 3 && (
                  <div className="relative grid h-full place-items-center p-6">
                    <div className="w-[70%] overflow-hidden rounded-xl">
                      <AdArt industry="food" />
                    </div>
                    <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 text-[11px] text-muted">
                      {["1:1", "4:5", "9:16", "16:9", "Status"].map((s) => (
                        <span key={s} className="rounded-full border border-white/12 bg-ink/80 px-2.5 py-1">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}
    </dialog>
  );
}
