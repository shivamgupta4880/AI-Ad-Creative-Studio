import { TRUST } from "@/lib/constants";
import { SampleChip } from "@/components/ui/SampleChip";

/** Placeholder marks for the fictional businesses in TRUST.logos. */
function Mark({ kind }: { kind: string }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const shapes: Record<string, React.ReactNode> = {
    circle: <circle cx="12" cy="12" r="8" {...p} />,
    diamond: <path d="M12 3l8 9-8 9-8-9z" {...p} />,
    wave: <path d="M3 14c3-6 6 6 9 0s6 6 9 0" {...p} />,
    roof: <path d="M3 12l9-7 9 7M6 10v9h12v-9" {...p} />,
    spark: <path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18" {...p} strokeWidth={1.6} />,
    arc: <path d="M4 18a8 8 0 0 1 16 0M8 18a4 4 0 0 1 8 0" {...p} />,
    bolt: <path d="M13 3L5 14h6l-1 7 8-11h-6z" {...p} />,
    cup: <path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2" {...p} />,
    stitch: <path d="M4 20L20 4M4 14l6 6M10 8l6 6M14 4l6 6" {...p} strokeWidth={1.6} />,
    grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" {...p} strokeWidth={1.6} />,
  };
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
      {shapes[kind]}
    </svg>
  );
}

export function TrustStrip() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-14 pr-14" aria-hidden={hidden || undefined}>
      {TRUST.logos.map((l) => (
        <li key={l.name} className="flex items-center gap-2.5 whitespace-nowrap text-white/50 transition-colors duration-300 hover:text-white/85">
          <Mark kind={l.mark} />
          <span className="font-display text-[17px] font-semibold tracking-[-0.02em]">{l.name}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Businesses using AI Ad Creative Studio" className="relative border-y border-white/[0.06] bg-ink py-12">
      <div className="container-x mb-8 flex flex-wrap items-center justify-center gap-3 text-center">
        <p className="text-sm text-muted">{TRUST.line}</p>
        <SampleChip label="Placeholder logos" />
      </div>
      <div className="marquee fade-x overflow-hidden">
        <div className="marquee-track" style={{ ["--duration" as string]: "48s" }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
