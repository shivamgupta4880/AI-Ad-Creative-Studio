"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

type Props = {
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "glass";
  size?: "md" | "lg" | "sm";
  className?: string;
  children: ReactNode;
  strength?: number;
  ariaLabel?: string;
  external?: boolean;
};

/**
 * Button or link that leans toward the pointer. The pull only happens on
 * fine pointers; touch devices and reduced-motion users get a normal button.
 */
export function MagneticButton({ href, onClick, variant = "primary", size = "md", className, children, strength = 0.28, ariaLabel, external }: Props) {
  const ref = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e: MouseEvent) => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const cls = cn(
    "btn",
    variant === "primary" ? "btn-primary" : "btn-glass",
    size === "lg" && "h-14 px-7 text-base",
    size === "sm" && "h-10 px-4 text-sm",
    className,
  );

  const inner = <span className="inline-flex items-center gap-2.5">{children}</span>;

  if (href) {
    return (
      <motion.a
        ref={ref}
        href={href}
        className={cls}
        onMouseMove={onMove}
        onMouseLeave={reset}
        aria-label={ariaLabel}
        style={{ x: sx, y: sy }}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </motion.a>
    );
  }
  return (
    <motion.button ref={ref} type="button" onClick={onClick} className={cls} onMouseMove={onMove} onMouseLeave={reset} aria-label={ariaLabel} style={{ x: sx, y: sy }}>
      {inner}
    </motion.button>
  );
}
