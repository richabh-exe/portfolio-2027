import Link from "next/link";
import { Container } from "@/components/container";
import { DateText } from "@/components/date-text";
import { writing } from "@/lib/content";
import { caseStudies, jsonLdScript, pageMetadata, pages, writingJsonLd } from "@/lib/seo";

const description =
  "Case studies and notes by Rishabh Shukla on interface motion, readable dashboards, anonymous questions and AI assistants with real limits.";

export const metadata = pageMetadata({
  path: pages.writing.path,
  title: "Writing: motion and interface notes by Rishabh Shukla",
  description,
});

export default function Writing() {
  return (
    <main id="main" className="reading-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(writingJsonLd(description))} />
      <Container>
        <header className="reading-head">
          <h1>{writing.title}.</h1>
          <p>{writing.intro}</p>
        </header>
        <ul className="border-b border-line">
          {caseStudies.map((key) => (
            <li key={key} className="border-t border-line py-8">
              <p className="label text-ink-muted">
                Case study · <DateText date={pages[key].published} />
              </p>
              <h2 className="mt-3 max-w-[24ch] text-[clamp(1.6rem,3.4vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                <Link className="underline-offset-[0.14em] hover:underline" href={pages[key].path}>
                  {writing[key].title}
                </Link>
              </h2>
              <p className="mt-3 max-w-[60ch] text-pretty text-ink-muted">{writing[key].summary}</p>
            </li>
          ))}
          {writing.elsewhere.map((post) => (
            <li key={post.href} className="border-t border-line py-8">
              <p className="label text-ink-muted">
                {post.site} · <DateText date={post.published} />
              </p>
              <h2 className="mt-3 max-w-[24ch] text-[clamp(1.6rem,3.4vw,2.5rem)] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">
                <a className="underline-offset-[0.14em] hover:underline" href={post.href}>
                  {post.title} <span aria-hidden="true">↗</span>
                </a>
              </h2>
              <p className="mt-3 max-w-[60ch] text-pretty text-ink-muted">{post.summary}</p>
            </li>
          ))}
        </ul>
      </Container>
    </main>
  );
}
