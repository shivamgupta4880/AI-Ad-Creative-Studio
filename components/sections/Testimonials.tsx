import { TESTIMONIALS } from "@/lib/constants";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { SampleChip } from "@/components/ui/SampleChip";

type T = (typeof TESTIMONIALS.items)[number];

const AVATAR_BG = [
  "linear-gradient(135deg,#7C5CFF,#22D3EE)",
  "linear-gradient(135deg,#FF9F1C,#FF5C93)",
  "linear-gradient(135deg,#22D3EE,#4ADE80)",
  "linear-gradient(135deg,#B44BFF,#7C5CFF)",
  "linear-gradient(135deg,#FF5C93,#FF9F1C)",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
}

function Card({ t, i }: { t: T; i: number }) {
  return (
    <figure className="glass flex w-[340px] shrink-0 flex-col rounded-3xl p-6 md:w-[380px]">
      <blockquote className="flex-1 text-[15px] leading-relaxed text-fg/90">“{t.quote}”</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-ink" style={{ background: AVATAR_BG[i % AVATAR_BG.length] }}>
          {initials(t.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">{t.name}</span>
          <span className="block truncate text-xs text-muted">
            {t.business}, {t.city}
          </span>
        </span>
        <SampleChip />
      </figcaption>
    </figure>
  );
}

function Row({ items, offset, reverse, duration }: { items: readonly T[]; offset: number; reverse?: boolean; duration: string }) {
  return (
    <div className="marquee fade-x overflow-hidden">
      <div className={reverse ? "marquee-track-rev" : "marquee-track"} style={{ ["--duration" as string]: duration }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex gap-5 pr-5" aria-hidden={copy === 1 || undefined}>
            {items.map((t, i) => (
              <li key={t.name}>
                <Card t={t} i={i + offset} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function Testimonials() {
  const half = Math.ceil(TESTIMONIALS.items.length / 2);
  return (
    <section aria-labelledby="testimonials-title" className="relative overflow-hidden py-28 md:py-36">
      <div className="container-x mb-14 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-[620px]">
          <RevealText as="h2" id="testimonials-title" text={TESTIMONIALS.heading} className="display-2" />
        </div>
        <Reveal>
          <p className="max-w-[22rem] text-sm text-muted">{TESTIMONIALS.note}</p>
        </Reveal>
      </div>
      <div className="space-y-5">
        <Row items={TESTIMONIALS.items.slice(0, half)} offset={0} duration="70s" />
        <Row items={TESTIMONIALS.items.slice(half)} offset={half} reverse duration="80s" />
      </div>
    </section>
  );
}
