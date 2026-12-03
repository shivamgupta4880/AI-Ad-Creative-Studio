"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type RefObject } from "react";

let registered = false;
export function ensureGsap() {
  if (!registered && typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

/**
 * Scroll progress (0–1) of an element, written into a ref so 3D scenes can
 * read it every frame without re-rendering React.
 */
export function useScrollProgress(
  target: RefObject<HTMLElement | null>,
  start = "top top",
  end = "bottom bottom",
  onChange?: (p: number) => void,
) {
  const progress = useRef(0);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const { ScrollTrigger } = ensureGsap();
    const st = ScrollTrigger.create({
      trigger: el,
      start,
      end,
      onUpdate: (self) => {
        progress.current = self.progress;
        cb.current?.(self.progress);
      },
    });
    progress.current = st.progress;
    cb.current?.(st.progress);
    return () => st.kill();
  }, [target, start, end]);

  return progress;
}
