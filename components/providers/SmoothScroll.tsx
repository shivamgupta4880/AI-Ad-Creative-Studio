"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { ensureGsap } from "@/lib/gsap";

type Ctx = { scrollTo: (target: string | HTMLElement | number) => void };
const ScrollCtx = createContext<Ctx>({ scrollTo: () => {} });
export const useSmoothScroll = () => useContext(ScrollCtx);

const NAV_OFFSET = -72;

/**
 * Lenis smooth scrolling, synced to GSAP's ticker so ScrollTrigger and the
 * 3D scenes read the same scroll position. Disabled for reduced motion.
 * Also handles in-page anchor links and moves focus to the target section.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  const focusTarget = (el: HTMLElement) => {
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
  };

  const scrollTo: Ctx["scrollTo"] = (target) => {
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : typeof target === "number" ? null : target;
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(el ?? (target as number), { offset: el ? NAV_OFFSET : 0, duration: 1.2 });
    } else if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + NAV_OFFSET;
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target });
    }
    if (el) focusTarget(el);
  };

  useEffect(() => {
    const { gsap, ScrollTrigger } = ensureGsap();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    let tick: ((t: number) => void) | null = null;

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.9 });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tick = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = a.getAttribute("href")!;
      if (id === "#") return;
      const el = document.querySelector<HTMLElement>(id);
      if (!el) return;
      e.preventDefault();
      history.replaceState(null, "", id);
      scrollTo(el);
    };
    document.addEventListener("click", onClick);

    // refresh trigger positions once fonts and late layout settle
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("load", refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenisRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <ScrollCtx.Provider value={{ scrollTo }}>{children}</ScrollCtx.Provider>;
}
