import { FOOTER, SITE } from "@/lib/constants";
import { SocialIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";

function LinkCol({ title, links }: { title: string; links: readonly { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-semibold text-fg">{title}</h2>
      <ul className="mt-4 space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <a href={l.href} className="text-sm text-muted transition-colors duration-300 hover:text-fg">
              {l.label}
              {l.href.startsWith("mailto:") && <span className="ml-1 text-subtle">({SITE.email})</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-white/[0.07] bg-ink pt-20">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-[360px]">
            <Logo />
            <p className="mt-5 text-sm leading-relaxed text-muted">{FOOTER.description}</p>
            <p className="mt-4 font-display text-sm text-fg/80">{SITE.tagline}</p>
            <ul className="mt-6 flex gap-2" aria-label="Social media">
              {FOOTER.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${SITE.company} on ${s.label}`}
                    className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-muted transition-colors duration-300 hover:border-white/25 hover:text-fg"
                  >
                    <SocialIcon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <LinkCol title="Product" links={FOOTER.product} />
          <LinkCol title="Company" links={FOOTER.company} />
          <LinkCol title="Legal" links={FOOTER.legal} />
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/[0.07] py-8 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>{FOOTER.copyright}</p>
          <p>Made in India for businesses everywhere.</p>
        </div>
      </div>
    </footer>
  );
}
