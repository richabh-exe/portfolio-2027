import { Container } from "@/components/container";
import { footer, site, socials } from "@/lib/content";

/** Socials, the coordinates line and the copyright. Same grid as the sections. */
export function SiteFooter() {
  return (
    <footer className="defer-render pt-10 pb-12 md:pt-14 [contain-intrinsic-size:auto_360px]">
      <Container>
        <div className="grid gap-y-10 border-t-[1.5px] border-ink pt-6 md:grid-cols-12 md:gap-x-8">
          <p className="font-display text-[1.75rem] leading-none font-semibold tracking-[-0.03em] md:col-span-3">
            {site.name}
            <span className="text-red">.</span>
          </p>

          {/* The id is where the old /links page redirects (next.config.ts). */}
          <nav id="elsewhere" aria-label="Elsewhere" className="md:col-span-9">
            {/* Handles stay on one line, so the columns open up as the row gets room. */}
            <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {socials.map((social) => (
                <li key={social.href}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-10 items-center gap-2 rounded-sm"
                  >
                    <span className="font-semibold tracking-[-0.02em]">{social.label}</span>
                    <span className="label whitespace-nowrap text-ink-muted">{social.handle}</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 ease-[var(--ease-snap)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    >
                      ↗
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 md:mt-16 md:flex-row md:items-baseline md:justify-between">
          <p className="label text-ink-muted">{footer.coordinates}</p>
          <p className="label text-ink-muted">{footer.copyright}</p>
        </div>
      </Container>
    </footer>
  );
}
