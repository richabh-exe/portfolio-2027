import { Container } from "@/components/container";
import { ArrowLink } from "@/components/arrow-link";
import { MotionToggle } from "@/components/motion-toggle";
import { hero } from "@/lib/content";
import { Facts } from "./facts";
import { NameMarquee } from "./name-marquee";
import { RoleRotator } from "./role-rotator";
import { Sticker } from "./sticker";

export function Hero() {
  const [lineOne, lineTwo] = hero.thesis;

  return (
    <section aria-labelledby="hero-name" className="relative overflow-x-clip pt-5 md:pt-8">
      <Container className="flex items-center justify-between gap-4 pb-3 md:pb-5">
        <p className="label text-ink-muted">{hero.edition}</p>
        <MotionToggle />
      </Container>

      {/* Raised above the loading screen while the loader runs, so the real
          star shows through it (see "Hero loader" in globals.css). */}
      <div className="hero-band relative">
        <NameMarquee id="hero-name" name={hero.name} />
        {hero.stickers.map((sticker, index) => (
          <Sticker key={sticker.text} sticker={sticker} delay={120 + index * 90} />
        ))}
      </div>

      <Container className="grid gap-y-12 pt-16 md:pt-24 lg:grid-cols-12 lg:gap-x-8">
        <div className="flex flex-col gap-10 md:gap-12 lg:col-span-8">
          <p className="text-thesis text-balance">
            {/* Two set lines from md up; on phones it wraps and balances naturally. */}
            {lineOne} <br className="hidden md:inline" />
            <span className="text-red-ink">{lineTwo}</span>
          </p>
          <RoleRotator label={hero.rolesLabel} roles={hero.roles} />
        </div>

        <div className="max-w-[40rem] lg:col-span-4 lg:max-w-none lg:pt-2">
          <p className="text-lede text-pretty">{hero.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-lg">
            <ArrowLink href={hero.links.hello.href}>{hero.links.hello.label}</ArrowLink>
            <ArrowLink href={hero.links.about.href}>{hero.links.about.label}</ArrowLink>
          </div>
        </div>
      </Container>

      <Container className="pt-16 pb-20 md:pt-24 md:pb-28">
        <Facts />
      </Container>

      {/* The loading screen. Inert (display: none) unless the boot script
          set <html data-intro>, so without JavaScript it never shows. The
          counter is drawn by CSS from --intro-count, so React's markup is
          never touched and hydration stays clean. */}
      <div aria-hidden="true" className="intro-overlay fixed inset-0 z-[45] bg-paper">
        <Container className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-6 md:pb-10">
          <p className="label pb-[0.4em]">{hero.loadingLabel}</p>
          <p className="intro-count text-[clamp(4.5rem,15vw,12rem)] leading-[0.8] font-semibold tracking-[-0.06em] tabular-nums" />
        </Container>
      </div>
    </section>
  );
}
