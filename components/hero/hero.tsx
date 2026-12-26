import { Container } from "@/components/container";
import { ArrowLink } from "@/components/arrow-link";
import { hero } from "@/lib/content";
import { CreativePovLink } from "./creative-pov-link";
import { Facts } from "./facts";
import { NameMarquee } from "./name-marquee";
import { Sticker } from "./sticker";

export function Hero() {
  const [lineOne, lineTwo] = hero.thesis;

  return (
    <section aria-labelledby="hero-name" className="portfolio-hero relative overflow-x-clip pt-4 md:pt-6">
      <Container className="hero-meta flex items-center justify-between gap-4 pb-4">
        <p className="label text-ink-muted">{hero.edition}</p>
        <CreativePovLink />
      </Container>

      {/* Raised above the loading screen while the loader runs, so the real
          star shows through it (see "Hero loader" in globals.css). */}
      <Container className="hero-band relative">
        <NameMarquee id="hero-name" name={hero.name} />
        <Sticker sticker={hero.sticker} delay={120} />
      </Container>

      <Container className="hero-intro grid gap-y-7 pt-10 md:pt-14 lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-7">
          <p className="text-thesis text-balance">
            {/* Two set lines from md up; on phones it wraps and balances naturally. */}
            {lineOne} <br className="hidden md:inline" />
            <span className="thesis-stroke">
              {lineTwo}
              <svg viewBox="0 0 320 22" aria-hidden="true" preserveAspectRatio="none">
                <path
                  d="M3 16Q168 -2 316 8Q214 6 90 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </p>
        </div>

        <div className="max-w-[40rem] lg:col-span-5 lg:pl-6">
          <p className="text-lede text-pretty">{hero.intro}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3 text-lg">
            <a className="action-pill" href="#work">
              View selected work <span aria-hidden="true">↓</span>
            </a>
            <ArrowLink href="#contact">Say hello</ArrowLink>
          </div>
        </div>
      </Container>

      <Container className="pt-12 pb-5 md:pt-16 md:pb-8">
        <Facts />
      </Container>

      {/* The loading screen. Inert (display: none) unless the boot script
          set <html data-intro>, so without JavaScript it never shows. The
          counter is drawn by CSS from --intro-count, which the script sets on
          the counter itself: only the style attribute changes, and
          suppressHydrationWarning tells React to expect that. */}
      <div aria-hidden="true" className="intro-overlay fixed inset-0 z-[45] bg-paper">
        <Container className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-6 md:pb-10">
          <p className="label pb-[0.4em]">{hero.loadingLabel}</p>
          <p suppressHydrationWarning className="intro-count font-display text-[clamp(4.5rem,15vw,12rem)] leading-[0.8] font-semibold tracking-[-0.03em] tabular-nums" />
        </Container>
      </div>
    </section>
  );
}
