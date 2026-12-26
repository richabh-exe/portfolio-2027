import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/container";
import { DateText } from "@/components/date-text";
import { site } from "@/lib/content";
import { jsonLdScript } from "@/lib/seo";

type Props = {
  /** The project's name, as the breadcrumb shows it. */
  name: string;
  headline: string;
  lead: ReactNode;
  published: string;
  updated: string;
  jsonLd: object;
  children: ReactNode;
};

/** The frame every case study shares: the way back, the title, the byline and the dates. */
export function CaseStudy({ name, headline, lead, published, updated, jsonLd, children }: Props) {
  return (
    <main id="main" className="reading-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLd)} />
      <Container>
        <Link className="editorial-link" href="/#work">← Selected work</Link>
        <article>
          <header className="reading-head">
            <p className="label"><Link className="underline underline-offset-4" href="/writing">Writing</Link> / {name}</p>
            <h1>{headline}.</h1>
            <p>{lead}</p>
            <div className="label mt-6 flex flex-wrap gap-x-5 gap-y-2 text-ink-muted">
              <span>By <Link className="text-ink underline underline-offset-4" rel="author" href="/#about">{site.legalName}</Link></span>
              <span>Published <DateText date={published} /></span>
              <span>Updated <DateText date={updated} /></span>
            </div>
          </header>
          {children}
        </article>
      </Container>
    </main>
  );
}

/** Focusable, so a long line can be scrolled from the keyboard. */
export function Code({ label, children }: { label: string; children: string }) {
  return <pre tabIndex={0} role="region" aria-label={label}><code>{children}</code></pre>;
}

/** A real screen from the project, on the mat its card uses in Selected Work. */
export function Screen({ slug, image, alt, children, preload }: { slug: string; image: StaticImageData; alt: string; children: ReactNode; preload?: boolean }) {
  return (
    <figure className="article-image">
      <div className={`gallery-mat mat-${slug}`}>
        <Image src={image} sizes="(min-width: 960px) 830px, 84vw" alt={alt} preload={preload} />
      </div>
      <figcaption>{children}</figcaption>
    </figure>
  );
}
