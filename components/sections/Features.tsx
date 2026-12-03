import { FEATURES } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { AdImage } from "@/components/ui/AdImage";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";

/* Small illustrations, one per feature. Motion is slow and CSS-only, and stops for reduced motion. */

function Detect() {
  const items = [
    ["food", "Food dish, 98%"],
    ["fashion", "Ethnic wear, 96%"],
    ["realestate", "Property, 95%"],
  ] as const;
  return (
    <div className="flex h-full items-center justify-center gap-3 px-2">
      {items.map(([k, label], i) => (
        <div key={k} className="relative w-[30%] max-w-[150px]">
          <div className="relative overflow-hidden rounded-xl ring-1 ring-white/10">
            <AdImage industry={k} style="raw" alt="" />
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 h-px bg-cyan shadow-[0_0_14px_4px_rgba(34,211,238,0.55)]"
              style={{ animation: `scan-y 3.2s ${i * 0.4}s ease-in-out infinite`, ["--scan" as string]: "180px" }}
            />
          </div>
          <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cyan/50 bg-ink/90 px-2.5 py-1 text-[11px] font-medium text-fg">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

function Scenes() {
  return (
    <div className="relative h-full">
      {[4, 0, 5].map((s, i) => (
        <div
          key={s}
          className="absolute top-1/2 w-[38%] max-w-[130px] overflow-hidden rounded-xl ring-1 ring-white/10 shadow-xl transition-transform duration-700 ease-[var(--ease-soft)] group-hover:translate-x-[var(--dx)]"
          style={{ left: `${20 + i * 21}%`, transform: `translateY(-50%) rotate(${(i - 1) * 7}deg)`, zIndex: i === 1 ? 2 : 1, ["--dx" as string]: `${(i - 1) * 10}px` }}
        >
          <AdImage industry="salon" style={s} alt="" />
        </div>
      ))}
    </div>
  );
}

function Styles() {
  return (
    <div className="grid h-full grid-cols-4 content-center gap-1.5 px-1">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((s) => (
        <div key={s} className="overflow-hidden rounded-md ring-1 ring-white/10">
          <AdImage industry="food" style={s} alt="" />
        </div>
      ))}
    </div>
  );
}

function Layers() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 px-2">
      <div className="flex gap-1.5" aria-hidden>
        {["B", "Aa", "●", "₹"].map((t, i) => (
          <span key={t} className={cn("grid h-7 min-w-7 place-items-center rounded-md border border-white/10 px-1.5 text-xs", i === 2 ? "text-saffron" : "text-muted")}>
            {t}
          </span>
        ))}
      </div>
      <div className="relative rounded-lg border border-dashed border-cyan/70 px-3 py-2">
        <span className="font-display text-[22px] font-semibold leading-tight tracking-tight">
          Smash burger Fridays
          <span aria-hidden className="ml-0.5 inline-block h-6 w-0.5 translate-y-1 bg-cyan" style={{ animation: "blink 1s steps(1) infinite" }} />
        </span>
        {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map((c) => (
          <span key={c} aria-hidden className={cn("absolute h-2 w-2 rounded-sm bg-cyan", c)} />
        ))}
      </div>
      <div className="flex gap-2 text-sm">
        <span className="rounded-full bg-saffron px-3 py-1 font-semibold text-ink">₹199</span>
        <span className="rounded-full border border-white/15 px-3 py-1 text-muted">Order now</span>
      </div>
    </div>
  );
}

function Languages() {
  const tiles = [
    ["Aa", "English", "en"],
    ["अ", "हिंदी", "hi"],
    ["த", "தமிழ்", "ta"],
    ["অ", "বাংলা", "bn"],
  ] as const;
  return (
    <div className="grid h-full grid-cols-4 content-center gap-2">
      {tiles.map(([g, n, l], i) => (
        <div
          key={l}
          lang={l}
          className="flex aspect-[3/4] flex-col items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.03]"
          style={{ animation: `float-y 4s ${i * 0.35}s ease-in-out infinite` }}
        >
          <span className="text-3xl font-semibold">{g}</span>
          <span className="text-[11px] text-muted">{n}</span>
        </div>
      ))}
    </div>
  );
}

function Brand() {
  return (
    <div className="flex h-full items-center justify-center gap-5">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#FF7A1A] to-[#B5122F] font-display text-xl font-bold">MB</div>
      <div className="space-y-2.5">
        <div className="flex gap-1.5">
          {["#FF7A1A", "#3A1607", "#FFF6EC", "#FF9F1C"].map((c) => (
            <span key={c} className="h-7 w-7 rounded-full ring-1 ring-white/15" style={{ background: c }} />
          ))}
        </div>
        <div className="font-display text-sm text-fg">Sora Bold</div>
        <div className="text-xs text-muted">Inter Regular</div>
      </div>
    </div>
  );
}

function Sizes() {
  const frames = [
    ["1:1", "aspect-square", "w-[17%]"],
    ["4:5", "aspect-[4/5]", "w-[16%]"],
    ["9:16", "aspect-[9/16]", "w-[13%]"],
    ["16:9", "aspect-video", "w-[30%]"],
    ["Status", "aspect-[9/16]", "w-[13%]"],
  ] as const;
  return (
    <div className="flex h-full items-end justify-center gap-[2.5%] pb-2">
      {frames.map(([label, aspect, w]) => (
        <figure key={label} className={cn("flex flex-col items-center gap-2", w)}>
          <div className={cn("relative w-full overflow-hidden rounded-lg ring-1 ring-white/12", aspect, label === "Status" && "ring-2 ring-[#25D366]/70")}>
            <AdImage industry="food" style={0} alt="" className="absolute inset-0 h-full w-full" />
          </div>
          <figcaption className="text-[11px] text-muted">{label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function Bulk() {
  return (
    <div className="flex h-full items-center gap-6">
      <div className="grid flex-1 grid-cols-10 gap-1" aria-hidden>
        {Array.from({ length: 50 }).map((_, i) => (
          <span
            key={i}
            className="aspect-square rounded-[3px] bg-gradient-to-br from-violet to-cyan"
            style={{ animation: `fill-in 5s ${(i % 10) * 0.06 + Math.floor(i / 10) * 0.25}s ease-in-out infinite`, opacity: 0.12 }}
          />
        ))}
      </div>
      <div className="shrink-0 text-right">
        <div className="font-display text-3xl font-semibold tracking-tight">50</div>
        <div className="text-xs text-muted">products in</div>
        <div className="mt-2 font-display text-3xl font-semibold tracking-tight text-cyan">400</div>
        <div className="text-xs text-muted">ads out</div>
      </div>
    </div>
  );
}

function MotionAds() {
  return (
    <div className="flex h-full items-center gap-5">
      <div className="relative w-[34%] max-w-[120px] overflow-hidden rounded-xl ring-1 ring-white/10">
        <AdImage industry="events" style={0} alt="" />
        <span className="absolute inset-0 grid place-items-center bg-black/30">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-ink">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
              <path d="M8 5v14l11-7z" fill="currentColor" />
            </svg>
          </span>
        </span>
      </div>
      <div className="flex-1 space-y-2">
        {[0, 1, 2].map((r) => (
          <div key={r} className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <span
              className="block h-full origin-left rounded-full bg-gradient-to-r from-violet to-cyan"
              style={{ animation: `progress-x ${3 + r}s ${r * 0.3}s linear infinite`, transform: "scaleX(0.3)" }}
            />
          </div>
        ))}
        <p className="pt-1 text-xs text-muted">6 sec loop, 9:16</p>
      </div>
    </div>
  );
}

const ART: Record<string, () => React.ReactElement> = {
  detect: Detect,
  scenes: Scenes,
  styles: Styles,
  layers: Layers,
  languages: Languages,
  brand: Brand,
  sizes: Sizes,
  bulk: Bulk,
  motion: MotionAds,
};

const SPAN: Record<string, string> = {
  detect: "lg:col-span-4",
  scenes: "lg:col-span-2",
  styles: "lg:col-span-2",
  layers: "lg:col-span-2",
  languages: "lg:col-span-2",
  brand: "lg:col-span-2",
  sizes: "lg:col-span-4",
  bulk: "lg:col-span-3",
  motion: "lg:col-span-3",
};

export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative py-28 md:py-36">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[600px] bg-[radial-gradient(50%_60%_at_20%_0%,rgba(34,211,238,0.08),transparent_70%)]" />
      <div className="container-x">
        <div className="max-w-[680px]">
          <RevealText as="h2" id="features-title" text={FEATURES.heading} className="display-2" />
          <Reveal>
            <p className="lede mt-5">{FEATURES.intro}</p>
          </Reveal>
        </div>

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {FEATURES.items.map((f, i) => {
            const Art = ART[f.key];
            return (
              <Reveal as="li" key={f.key} delay={(i % 3) * 0.06} className={cn(SPAN[f.key], f.key === "detect" || f.key === "sizes" ? "md:col-span-2" : "")}>
                <TiltCard max={4} className="group glass rounded-3xl">
                  <article className="flex h-full flex-col p-6 md:p-7">
                    <div className="h-44 md:h-48" aria-hidden>
                      <Art />
                    </div>
                    <div className="mt-6 flex items-center gap-2.5">
                      <h3 className="font-display text-lg font-semibold tracking-tight">{f.title}</h3>
                      {"badge" in f && f.badge && (
                        <span className="rounded-full border border-saffron/50 bg-saffron/10 px-2.5 py-0.5 text-[11px] font-medium text-saffron">{f.badge}</span>
                      )}
                    </div>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.body}</p>
                  </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
