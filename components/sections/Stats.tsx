import { STATS } from "@/lib/constants";
import { Counter } from "@/components/ui/Counter";
import { Reveal } from "@/components/ui/Reveal";
import { SampleChip } from "@/components/ui/SampleChip";

export function Stats() {
  return (
    <section aria-label="Key numbers" className="relative py-20 md:py-24">
      <div className="container-x">
        <Reveal>
          <dl className="glass grid grid-cols-2 overflow-hidden rounded-3xl lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div
                key={s.label}
                className={[
                  "flex flex-col-reverse gap-2 px-6 py-10 md:px-10",
                  i % 2 === 1 ? "border-l border-white/[0.07]" : "",
                  i >= 2 ? "border-t border-white/[0.07] lg:border-t-0" : "",
                  i === 2 ? "lg:border-l" : "",
                ].join(" ")}
              >
                <dt className="text-sm text-muted">{s.label}</dt>
                <dd className="font-display text-4xl font-semibold tracking-[-0.03em] md:text-5xl">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
        <div className="mt-4 flex justify-end">
          <SampleChip label="Placeholder figures" />
        </div>
      </div>
    </section>
  );
}
