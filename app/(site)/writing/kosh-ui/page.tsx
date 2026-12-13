import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/container";
import { CommitDemo } from "@/components/work/commit-demo";
import { site } from "@/lib/content";
import { galleries } from "@/lib/project-galleries";
import { absoluteUrl, jsonLdScript, pageMetadata, pages, personRef } from "@/lib/seo";

const page = pages.koshCaseStudy;
const headline = "Making a dashboard update legible";
const description =
  "A hands-on case study of Kosh UI, an open-source React library: how Flow Number keeps a changing dashboard value readable, with or without motion.";
const liveWall = galleries.kosh[0];
const shareImage = {
  url: liveWall.image.src,
  width: liveWall.image.width,
  height: liveWall.image.height,
  alt: "Kosh UI live wall: one push updates the commit total, the delta and the weekly chart.",
};

export const metadata = pageMetadata({
  path: page.path,
  title: `Kosh UI: ${headline.toLowerCase()}`,
  description,
  image: shareImage,
  article: { published: page.published, updated: page.updated },
});

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline,
  description,
  url: absoluteUrl(page.path),
  mainEntityOfPage: absoluteUrl(page.path),
  image: [absoluteUrl(shareImage.url)],
  datePublished: page.published,
  dateModified: page.updated,
  inLanguage: "en",
  author: { ...personRef, "@type": "Person", name: site.legalName, url: site.url },
  publisher: { ...personRef, "@type": "Person", name: site.legalName, url: site.url },
  about: {
    "@type": "SoftwareSourceCode",
    name: "Kosh UI",
    url: "https://koshui.dev",
    codeRepository: "https://github.com/richabh-exe/kosh-ui",
  },
};

export default function KoshCaseStudy() {
  const focus = galleries.kosh[2];
  return (
    <main id="main" className="reading-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(articleJsonLd)} />
      <Container>
        <Link className="editorial-link" href="/#work">← Selected work</Link>
        <article>
          <header className="reading-head"><p className="label">Writing / Kosh UI</p>
            <h1>Making a dashboard update legible.</h1>
            <p>I built Kosh UI for the moment a number changes while you’re looking at something else. Try pushing a few commits and watch what happens to today’s column.</p>
          </header>
          <CommitDemo />
          <div className="reading-body">
            <h2>One event, three readings</h2>
            <p>A commit push adds to the year’s total, changes today’s bar and has a size of its own. Showing those values in isolation makes the reader do the arithmetic. In this example the same push updates all three together. The delta tells you how much arrived, even if you missed the movement.</p>
            <h2>Keep the stable digits still</h2>
            <p>I designed and built Flow Number as a set of digit slots. When 1,286 becomes 1,289, only the units digit needs to roll. Try a second push to cross a tens boundary. The comma and the unchanged digits keep their places, so your eye has a steady point of reference.</p>
            <h2>Read it with motion off</h2>
            <p>Turn on reduced motion in the sample and push again. The total updates in place. The delta and the final bar still carry the meaning. The counter also exposes the formatted number as text for screen readers.</p>
          </div>
          <figure className="article-image"><Image src={focus.image} sizes="(min-width: 960px) 900px, 90vw" alt="Focus journal showing weekly focus minutes as a number, a bar chart and a goal ring." /><figcaption>The same visual language applied to minutes of focused work.</figcaption></figure>
          <div className="reading-body"><h2>What shipped</h2><p>Flow Number is part of Kosh UI’s open-source React library. The live wall lets you compare different readings of the same event, and the registry lets you install an individual component in your own dashboard.</p>
            <div className="flex flex-wrap gap-6"><a className="editorial-link" href="https://koshui.dev">Explore the live wall ↗</a><a className="editorial-link" href="https://github.com/richabh-exe/kosh-ui">Browse the source ↗</a></div>
          </div>
        </article>
      </Container>
    </main>
  );
}
