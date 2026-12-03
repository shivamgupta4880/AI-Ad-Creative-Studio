"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { PRICING, SITE, type Billing, type Currency } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/ui/Icons";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, RevealText } from "@/components/ui/Reveal";

function money(v: number, c: Currency) {
  return c === "INR"
    ? "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(v))
    : "$" + new Intl.NumberFormat("en-US", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v);
}

/** Accessible two-option switch drawn as a segmented control. */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="glass relative inline-flex rounded-full p-1">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                e.preventDefault();
                const next = options[(options.indexOf(o) + 1) % options.length];
                onChange(next.value);
                (e.currentTarget.parentElement?.querySelector(`[data-v="${next.value}"]`) as HTMLElement | null)?.focus();
              }
            }}
            data-v={o.value}
            tabIndex={on ? 0 : -1}
            className={cn("relative z-10 flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300", on ? "text-ink" : "text-muted hover:text-fg")}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className="absolute inset-0 -z-10 rounded-full bg-fg"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {o.label}
            {o.hint && <span className={cn("rounded-full px-2 py-0.5 text-[11px]", on ? "bg-ink/10 text-ink" : "bg-saffron/15 text-saffron")}>{o.hint}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const [currency, setCurrency] = useState<Currency>("INR");

  // Default to USD for visitors outside India; INR is the server-rendered default.
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (tz && !/Kolkata|Calcutta/.test(tz)) setCurrency("USD");
  }, []);

  return (
    <section id="pricing" aria-labelledby="pricing-title" className="relative py-28 md:py-36">
      <div aria-hidden className="absolute inset-x-0 top-1/3 -z-10 h-[600px] bg-[radial-gradient(45%_50%_at_60%_50%,rgba(124,92,255,0.12),transparent_70%)]" />
      <div className="container-x">
        <div className="mx-auto max-w-[640px] text-center">
          <RevealText as="h2" id="pricing-title" text={PRICING.heading} className="display-2" />
          <Reveal>
            <p className="lede mt-5">{PRICING.intro}</p>
          </Reveal>
        </div>

        <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Segmented
            id="billing"
            label="Billing period"
            value={billing}
            onChange={setBilling}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly", hint: PRICING.yearlyNote },
            ]}
          />
          <Segmented
            id="currency"
            label="Currency"
            value={currency}
            onChange={setCurrency}
            options={[
              { value: "INR", label: "₹ INR" },
              { value: "USD", label: "$ USD" },
            ]}
          />
        </Reveal>

        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PRICING.plans.map((p, i) => {
            const popular = "popular" in p && p.popular;
            const monthly = p.price[currency].monthly;
            const per = billing === "yearly" ? p.price[currency].yearly : monthly;
            const yearlyTotal = monthly * 10;
            const free = monthly === 0;
            return (
              <Reveal as="li" key={p.key} delay={i * 0.06} className="h-full">
                <article
                  aria-labelledby={`plan-${p.key}`}
                  className={cn(
                    "relative flex h-full flex-col rounded-3xl p-7",
                    popular ? "glow-border bg-[linear-gradient(180deg,rgba(124,92,255,0.14),rgba(255,255,255,0.02))]" : "glass",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <h3 id={`plan-${p.key}`} className="font-display text-xl font-semibold tracking-tight">
                      {p.name}
                    </h3>
                    {popular && <span className="rounded-full bg-saffron px-2.5 py-1 text-[11px] font-semibold text-ink">Most popular</span>}
                  </div>
                  <p className="mt-2 text-sm text-muted">{p.blurb}</p>

                  <div className="mt-7 flex h-14 items-end gap-1.5" aria-live="polite">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={`${currency}-${billing}`}
                        initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                        transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                        className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em]"
                      >
                        {money(per, currency)}
                      </motion.span>
                    </AnimatePresence>
                    <span className="mb-1 text-sm text-muted">{free ? "forever" : "/ month"}</span>
                  </div>
                  <p className="mt-2 h-5 text-xs text-subtle">
                    {free ? "No card needed" : billing === "yearly" ? `${money(yearlyTotal, currency)} billed yearly` : "Billed monthly, cancel anytime"}
                  </p>

                  <div className="mt-6">
                    <MagneticButton href={`${SITE.links.signup}?plan=${p.key}`} variant={popular ? "primary" : "glass"} className="w-full">
                      {p.cta}
                    </MagneticButton>
                  </div>

                  <ul className="mt-7 space-y-3 border-t border-white/[0.07] pt-6">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-fg/85">
                        <CheckIcon className={cn("mt-0.5 h-4 w-4 shrink-0", popular ? "text-cyan" : "text-muted")} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </ul>

        <p className="mt-10 text-center text-sm text-muted">{PRICING.smallPrint}</p>
      </div>
    </section>
  );
}
