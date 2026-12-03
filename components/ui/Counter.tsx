"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

const fmt = new Intl.NumberFormat("en-US");

/** Counts up from zero once visible. The final value is server-rendered for no-JS and SEO. */
export function Counter({ value, suffix = "", className }: { value: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const controls = animate(0, value, {
      duration: 0.9 + Math.min(1.2, Math.log10(value + 1) * 0.3),
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => (el.textContent = fmt.format(Math.round(v)) + suffix),
    });
    return () => controls.stop();
  }, [inView, reduce, value, suffix]);

  return (
    <span ref={ref} className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      {fmt.format(value) + suffix}
    </span>
  );
}
