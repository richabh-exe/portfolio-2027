import { Container } from "@/components/container";
import type { SectionCopy } from "@/lib/content";
import { cn } from "@/lib/cn";

/**
 * The shared section frame: an ink rule, a mono index marker in the
 * left three columns, the heading in the remaining nine. The same grid
 * as the hero's facts block, so everything lines up down the page.
 */
export function Section({
  copy,
  children,
  className,
}: {
  copy: SectionCopy;
  children: React.ReactNode;
  className?: string;
}) {
  const titleId = `${copy.id}-title`;

  return (
    <section id={copy.id} aria-labelledby={titleId} className={cn("defer-render py-14 md:py-20", className)}>
      <Container>
        <header className="grid gap-y-5 border-t-[1.5px] border-ink pt-5 md:grid-cols-12 md:gap-x-8 md:pt-6">
          <p className="label flex gap-3 md:col-span-3">
            <span>[{copy.index}]</span>
            <span>{copy.kicker}</span>
          </p>
          <div className="md:col-span-9">
            <h2 id={titleId} className="text-section text-balance">
              {copy.title}
            </h2>
            {copy.intro && (
              <p className="mt-5 max-w-[36rem] text-lede text-pretty text-ink-muted">{copy.intro}</p>
            )}
          </div>
        </header>
        <div className="mt-12 md:mt-16">{children}</div>
      </Container>
    </section>
  );
}
