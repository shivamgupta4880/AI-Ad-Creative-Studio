"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { FAQ as COPY } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { PlusIcon } from "@/components/ui/Icons";
import { Reveal, RevealText } from "@/components/ui/Reveal";

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" aria-labelledby="faq-title" className="relative py-28 md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
        <div>
          <RevealText as="h2" id="faq-title" text={COPY.heading} className="display-2 lg:sticky lg:top-32" />
        </div>
        <Reveal>
          <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {COPY.items.map((item, i) => {
              const isOpen = open === i;
              return (
                <li key={item.q}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-6 py-6 text-left font-display text-lg font-medium tracking-tight transition-colors duration-300 hover:text-fg md:text-xl"
                    >
                      <span className={cn(isOpen ? "text-fg" : "text-fg/85")}>{item.q}</span>
                      <span
                        aria-hidden
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-500 ease-[var(--ease-soft)]",
                          isOpen ? "rotate-45 border-cyan/50 text-cyan" : "border-white/12 text-muted",
                        )}
                      >
                        <PlusIcon className="h-4 w-4" />
                      </span>
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-a-${i}`}
                        role="region"
                        aria-labelledby={`faq-q-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[36rem] pb-7 pr-12 text-[16px] leading-relaxed text-muted">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
