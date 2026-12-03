"use client";

import { useEffect, useRef, useState } from "react";
import { loading } from "@/lib/loading";
import { LogoMark } from "./Logo";

const MAX_MS = 1500;

/**
 * Logo and a thin progress bar while the hero 3D loads. It lifts as soon as
 * the scene is ready, and never later than 1.5 s (a CSS animation hides it
 * even if JavaScript is slow or disabled).
 */
export function LoadingScreen() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    let store = loading.get().progress;
    const unsub = loading.subscribe((p, d) => {
      store = p;
      if (d) setDone(true);
    });
    // JS has taken over: stop the CSS fallback animation and show real progress
    if (bar.current) bar.current.style.animation = "none";
    const tick = () => {
      const time = (performance.now() - t0) / MAX_MS;
      const p = Math.min(1, Math.max(store, time * 0.9));
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
      if (time >= 1) setDone(true);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, []);

  useEffect(() => {
    if (!done) return;
    document.documentElement.style.setProperty("--hero-delay", "0s");
    const t = setTimeout(() => setGone(true), 450);
    return () => clearTimeout(t);
  }, [done]);

  if (gone) return null;
  return (
    <div
      className="loader fixed inset-0 z-[80] grid place-items-center bg-ink"
      data-done={done}
      role="status"
      aria-live="polite"
      aria-label="Loading AI Ad Creative Studio"
    >
      <div className="flex flex-col items-center gap-6">
        <LogoMark className="h-12 w-12" />
        <div className="h-px w-40 overflow-hidden rounded-full bg-white/10">
          <div
            ref={bar}
            className="h-full origin-left bg-gradient-to-r from-violet to-cyan"
            style={{ transform: "scaleX(0.04)", animation: `loader-bar ${MAX_MS}ms cubic-bezier(.2,.7,.2,1) forwards` }}
          />
        </div>
      </div>
    </div>
  );
}
