"use client";

import { motion, useReducedMotion, type Variants } from "framer-motion";
import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** House easing for every entrance: quick start, long soft landing. */
export const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "-10% 0px -10% 0px" } as const;

/** Soft fade and rise as a block enters the viewport. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  as = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "li" | "article" | "p" | "ul" | "ol" | "dl";
  id?: string;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      id={id}
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </Comp>
  );
}

const groupVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/** Container whose <StaggerItem> children rise in one after another, 0.08 s apart. */
export function Stagger({
  children,
  className,
  as = "div",
  delay = 0,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol" | "dl";
  delay?: number;
  role?: string;
  "aria-label"?: string;
}) {
  const reduce = useReducedMotion();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={VIEWPORT}
      variants={delay ? { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: delay } } } : groupVariants}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = "div" }: { children: ReactNode; className?: string; as?: "div" | "li" | "article" }) {
  const Comp = motion[as];
  return (
    <Comp className={className} variants={itemVariants}>
      {children}
    </Comp>
  );
}

/**
 * Words wrapped in *asterisks* in the copy are drawn with the violet→cyan
 * gradient, e.g. "One photo. *Ten ready ads.*". Returns the plain sentence
 * and the word list with a flag per word.
 */
export function parseAccent(text: string) {
  const words: { w: string; accent: boolean }[] = [];
  let accent = false;
  for (const raw of text.split(" ")) {
    let w = raw;
    const opens = w.startsWith("*");
    if (opens) {
      accent = true;
      w = w.slice(1);
    }
    const closes = /\*[.,!?:;]*$/.test(w);
    if (closes) w = w.replace(/\*([.,!?:;]*)$/, "$1");
    words.push({ w, accent });
    if (closes) accent = false;
  }
  return { plain: text.replace(/\*/g, ""), words };
}

/** Static rendering of accented copy (no animation), for small headings and labels. */
export function Accent({ text }: { text: string }) {
  const { words } = parseAccent(text);
  return (
    <>
      {words.map(({ w, accent }, i) => (
        <span key={i} className={accent ? "text-gradient" : undefined}>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/**
 * Splits a heading into words that rise out of a mask with a 0.03 s stagger.
 * Screen readers get the full sentence from the aria-label.
 */
export function RevealText({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  lang,
  id,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  lang?: string;
  id?: string;
}) {
  const reduce = useReducedMotion();
  const { plain, words } = parseAccent(text);
  return (
    <Tag id={id} className={cn(className)} aria-label={plain} lang={lang}>
      <motion.span
        aria-hidden
        className="block"
        initial={reduce ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, margin: "-12% 0px -12% 0px" }}
        transition={{ staggerChildren: 0.03, delayChildren: delay }}
      >
        {words.map(({ w, accent }, i) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
              <motion.span
                className={cn("inline-block", accent && "text-gradient")}
                variants={{
                  hidden: { y: "105%", opacity: 0 },
                  show: { y: "0%", opacity: 1, transition: { duration: 0.7, ease: EASE } },
                }}
              >
                {w}
              </motion.span>
            </span>
            {i < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </motion.span>
    </Tag>
  );
}
