"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * near    – element is within `margin` of the viewport (used to mount heavy things once)
 * visible – element currently intersects the viewport (used to pause render loops)
 */
export function useViewport(ref: RefObject<Element | null>, margin = "400px") {
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearObs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          nearObs.disconnect();
        }
      },
      { rootMargin: margin },
    );
    const visObs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    nearObs.observe(el);
    visObs.observe(el);
    return () => {
      nearObs.disconnect();
      visObs.disconnect();
    };
  }, [ref, margin]);

  return { near, visible };
}
