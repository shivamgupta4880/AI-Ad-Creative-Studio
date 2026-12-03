"use client";

/**
 * Tiny store the hero 3D scene uses to report load progress to the loading
 * screen. The loading screen never waits longer than 1.5 s regardless.
 */
type Listener = (p: number, done: boolean) => void;

let progress = 0;
let done = false;
const listeners = new Set<Listener>();

export const loading = {
  set(p: number) {
    progress = Math.max(progress, Math.min(1, p));
    listeners.forEach((l) => l(progress, done));
  },
  finish() {
    progress = 1;
    done = true;
    listeners.forEach((l) => l(progress, done));
  },
  get() {
    return { progress, done };
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
