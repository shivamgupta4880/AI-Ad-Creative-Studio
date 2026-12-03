export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function clamp(v: number, a = 0, b = 1) {
  return Math.min(b, Math.max(a, v));
}

/** Maps v from [a, b] to [0, 1], clamped. */
export function seg(v: number, a: number, b: number) {
  return clamp((v - a) / (b - a));
}

export function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeOutBack(t: number, s = 1.6) {
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
