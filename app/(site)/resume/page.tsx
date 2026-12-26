import Link from "next/link";
import { Container } from "@/components/container";
import { jsonLdScript, pageMetadata, pages, resumeJsonLd } from "@/lib/seo";
import { site, socials } from "@/lib/content";
import { PrintResume } from "./print-resume";

/** The work profiles. The footer has the full list. */
const onResume = ["GitHub", "LinkedIn", "DEV.to", "Stack Overflow"];
const profiles = socials.filter((social) => onResume.includes(social.label));

const title = "Résumé: Rishabh Shukla, frontend developer";

export const metadata = pageMetadata({
  path: pages.resume.path,
  title,
  description:
    "Résumé of Rishabh Shukla, a frontend developer and designer in Lucknow, India: proposal writing since 2023, Kosh UI, Life OS, Poocho and a React and Next.js toolkit.",
});

const projects = [
  {
    name: "Kosh UI",
    stack: "React, TypeScript, CSS, WebGL",
    points: [
      "Created an open-source React library for dashboards where the data keeps changing: 29 free, MIT-licensed components and a shared motion core.",
      "Listed in shadcn’s registry directory as @kosh, so one command installs a single component as source you own.",
      "Every component follows the calmest motion setting it’s given, so none can override a request for reduced motion.",
    ],
    links: [
      { label: "Case study", href: pages.koshCaseStudy.path },
      { label: "koshui.dev", href: "https://koshui.dev" },
      { label: "Source", href: "https://github.com/richabh-exe/kosh-ui" },
    ],
  },
  {
    name: "Life OS",
    stack: "PostgreSQL, MCP",
    points: [
      "Designed and built the system I run my days on: journal, goals, contacts and work in one PostgreSQL database.",
      "An assistant connects through MCP to capture and organise. The database stops it from marking work done or approving its own proposals, and it has no way to publish, so the limits don’t depend on a prompt.",
      "Work the assistant proposes waits for my review.",
    ],
    links: [{ label: "Case study", href: pages.lifeOsCaseStudy.path }],
  },
  {
    name: "Poocho",
    stack: "Next.js, Postgres, Hindi and English",
    points: [
      "Built an anonymous Q&A site for creators, where followers ask through one link without giving a name.",
      "A filter catches cruel questions before the host sees them, and answers become shareable story cards.",
    ],
    links: [
      { label: "Case study", href: pages.poochoCaseStudy.path },
      { label: "poocho.vercel.app", href: "https://poocho.vercel.app" },
    ],
  },
  {
    name: "richabh.com",
    stack: "Next.js, React, three.js",
    points: [
      "Designed and built this portfolio, including keyboard-friendly motion experiments and After Hours, a separate 3D version.",
      "Every animation has a settled version, and a pause control works across the site.",
    ],
    links: [{ label: "Source", href: "https://github.com/richabh-exe/portfolio-2027" }],
  },
];

const toolkit = [
  { area: "Interface", tools: "React, Next.js, TypeScript, Tailwind CSS" },
  { area: "Motion and graphics", tools: "GSAP, ScrollTrigger, Lenis, three.js, TSL, WebGPU, WebGL, Canvas" },
  { area: "Data and AI", tools: "PostgreSQL, Supabase, MCP agents with database-level permissions" },
];

export default function Resume() {
  return (
    <main id="main" className="reading-page resume">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(resumeJsonLd(title))} />
      <Container>
        <div className="flex items-center justify-between gap-4 print:hidden">
          <Link href="/#about" className="editorial-link">← About</Link>
          <PrintResume />
        </div>
        <header className="reading-head">
          <p className="label">Résumé</p>
          <h1>{site.legalName}</h1>
          <p>Frontend developer & designer · Lucknow, India</p>
          <a className="editorial-link" href={`mailto:${site.email}`}>{site.email}</a>
        </header>
        <div className="reading-body">
          <h2>Summary</h2>
          <p>I design and build websites and tools for the web, from the first sketch through typography and motion to the code that ships. I care how a site feels on a mid-range phone, how it works from a keyboard and what’s left once the effects are off.</p>

          <h2>Experience</h2>
          <h3>Proposal writing</h3>
          <p className="stack">2023 to present · U.S. public-sector contracts</p>
          <ul className="points">
            <li>Turn dense requirements into responses that evaluators can follow, on fixed deadlines.</li>
            <li>The same habits shape my software: make the important parts easy to find, test what works and cut what doesn’t help.</li>
          </ul>
          <h3>Independent web projects</h3>
          <p className="stack">Evenings and weekends, with some overlap with U.S. business hours</p>
          <ul className="points">
            <li>Take on a small number of projects covering design, motion and front-end code.</li>
          </ul>

          <h2>Selected projects</h2>
          {projects.map((project) => (
            <section key={project.name} aria-label={project.name}>
              <h3>{project.name}</h3>
              <p className="stack">{project.stack}</p>
              <ul className="points">
                {project.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
              {project.links.length > 0 && (
                <p className="flex flex-wrap gap-x-5 gap-y-1">
                  {project.links.map((link) =>
                    link.href.startsWith("/") ? (
                      <Link key={link.href} className="editorial-link" href={link.href}>{link.label}</Link>
                    ) : (
                      <a key={link.href} className="editorial-link" href={link.href}>{link.label} ↗</a>
                    ),
                  )}
                </p>
              )}
            </section>
          ))}

          <h2>Toolkit</h2>
          <dl>
            {toolkit.map(({ area, tools }) => (
              <div key={area}><dt>{area}</dt><dd>{tools}</dd></div>
            ))}
          </dl>

          <h2>Links</h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li><a href={site.url} className="editorial-link">richabh.com</a></li>
            {profiles.map((profile) => (
              <li key={profile.href}><a href={profile.href} className="editorial-link">{profile.label} ↗</a></li>
            ))}
          </ul>
        </div>
      </Container>
    </main>
  );
}
