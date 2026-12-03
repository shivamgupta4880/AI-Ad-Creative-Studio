"use client";

import { useEffect, useState } from "react";

/**
 * high   – full 3D with postprocessing
 * low    – lighter 3D (mobile, few cores, low memory): no postprocessing, fewer particles, capped DPR
 * static – no WebGL, data saver, or prefers-reduced-motion: rendered posters instead of live 3D
 *
 * Append ?tier=high|low|static to the URL to force a tier while testing.
 */
export type Tier = "high" | "low" | "static";

export type DeviceInfo = {
  tier: Tier;
  reducedMotion: boolean;
  finePointer: boolean;
  mobile: boolean;
};

let cached: DeviceInfo | null = null;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function detectDevice(): DeviceInfo {
  if (cached) return cached;
  const mm = (q: string) => window.matchMedia(q).matches;
  const reducedMotion = mm("(prefers-reduced-motion: reduce)");
  const finePointer = mm("(hover: hover) and (pointer: fine)");
  const mobile = mm("(max-width: 767px)") || !finePointer;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const saveData = !!nav.connection?.saveData;
  const weakCpu = (nav.hardwareConcurrency || 8) <= 4;
  const lowMemory = (nav.deviceMemory || 8) <= 4;

  let tier: Tier = "high";
  if (!hasWebGL() || saveData || reducedMotion) tier = "static";
  else if (mobile || weakCpu || lowMemory) tier = "low";

  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "high" || forced === "low" || forced === "static") tier = forced;

  cached = { tier, reducedMotion, finePointer, mobile };
  return cached;
}

/** Returns null during SSR and the first client render, then the detected device. */
export function useDevice(): DeviceInfo | null {
  const [info, setInfo] = useState<DeviceInfo | null>(null);
  useEffect(() => {
    setInfo(detectDevice());
  }, []);
  return info;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(q.matches);
    const on = () => setReduced(q.matches);
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return reduced;
}
