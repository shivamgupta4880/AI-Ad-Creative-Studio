"use client";

import { useEffect, useRef } from "react";

/** Soft violet light that trails the mouse. Desktop with a fine pointer only. */
export function CursorGlow() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce || !el.current) return;
    const node = el.current;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let x = tx;
    let y = ty;
    let raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      node.style.opacity = "1";
    };
    const leave = () => (node.style.opacity = "0");
    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      node.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={el}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] h-[600px] w-[600px] rounded-full opacity-0 transition-opacity duration-500 max-md:hidden"
      style={{
        background: "radial-gradient(closest-side, rgba(124,92,255,0.10), rgba(34,211,238,0.04) 55%, transparent)",
        mixBlendMode: "screen",
      }}
    />
  );
}
