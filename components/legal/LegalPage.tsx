import type { ReactNode } from "react";
import { SITE } from "@/lib/constants";
import { Logo } from "@/components/ui/Logo";

/** Minimal shell for the legal pages. Replace the body text with your reviewed policies before launch. */
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main id="main" className="container-x max-w-[760px] py-16">
      <a href="/" className="inline-block rounded-lg">
        <Logo />
      </a>
      <h1 className="display-2 mt-16">{title}</h1>
      <p className="mt-3 text-sm text-subtle">Placeholder text. Last updated December 2026.</p>
      <div className="mt-10 space-y-5 text-[16px] leading-relaxed text-muted [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-fg">
        {children}
        <p>
          Questions? Write to{" "}
          <a className="text-fg underline underline-offset-4" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
          .
        </p>
      </div>
    </main>
  );
}
