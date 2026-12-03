"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { NAV_LINKS, SITE } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { MagneticButton } from "@/components/ui/MagneticButton";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-fg focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Skip to content
      </a>
      <div className={cn("container-x transition-[padding] duration-500 ease-[var(--ease-soft)]", scrolled ? "pt-3" : "pt-5")}>
        <nav
          aria-label="Main"
          className={cn(
            "glass flex items-center justify-between rounded-2xl transition-all duration-500 ease-[var(--ease-soft)]",
            scrolled ? "h-14 bg-ink/70 pl-4 pr-2 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.8)]" : "h-16 pl-5 pr-3",
          )}
        >
          <a href="#top" aria-label={`${SITE.name}, back to top`} className="rounded-lg">
            <Logo compact={scrolled} />
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded-full px-3.5 py-2 text-sm text-muted transition-colors duration-300 hover:bg-white/[0.05] hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1.5">
            <a href={SITE.links.login} className="hidden rounded-full px-3.5 py-2 text-sm text-muted transition-colors duration-300 hover:text-fg sm:inline-flex">
              Login
            </a>
            <MagneticButton href={SITE.links.signup} size="sm" className={cn("transition-all", scrolled ? "h-10" : "h-11")}>
              Start free
            </MagneticButton>
            <button
              ref={toggle}
              type="button"
              className="ml-1 grid h-10 w-10 place-items-center rounded-full text-fg hover:bg-white/[0.06] lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              ref={panel}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
              className="glass mt-2 rounded-2xl bg-ink/85 p-3 lg:hidden"
            >
              <ul className="flex flex-col">
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-base text-fg hover:bg-white/[0.05]">
                      {l.label}
                    </a>
                  </li>
                ))}
                <li className="mt-2 border-t border-white/8 pt-2">
                  <a href={SITE.links.login} className="block rounded-xl px-4 py-3 text-base text-muted hover:bg-white/[0.05] hover:text-fg">
                    Login
                  </a>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
