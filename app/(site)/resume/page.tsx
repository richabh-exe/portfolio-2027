import Link from "next/link";
import { Container } from "@/components/container";
import { pageMetadata, pages } from "@/lib/seo";
import { PrintResume } from "./print-resume";

export const metadata = pageMetadata({
  path: pages.resume.path,
  title: "Résumé: Rishabh Shukla, frontend developer",
  description:
    "Résumé of Rishabh Shukla, a frontend developer and designer in Lucknow, India: proposal writing since 2023, Kosh UI, Life OS, Poocho and a React and Next.js toolkit.",
});

export default function Resume() {
  return (
    <main id="main" className="reading-page resume"><Container>
      <div className="flex items-center justify-between gap-4 print:hidden"><Link href="/#about" className="editorial-link">← About</Link><PrintResume /></div>
      <header className="reading-head"><p className="label">Résumé</p><h1>Rishabh Shukla</h1><p>Frontend developer & designer · Lucknow, India</p><a className="editorial-link" href="mailto:work@richabh.com">work@richabh.com</a></header>
      <div className="reading-body">
        <h2>Experience</h2><p><strong>Proposal writing · 2023–present</strong><br />I write proposals for U.S. public-sector contracts, translating detailed requirements into clear responses on fixed deadlines.</p>
        <h2>Selected projects</h2><p><a className="editorial-link" href="/writing/kosh-ui">Kosh UI</a> — Created an open-source React library for changing dashboard data, with keyboard interaction and reduced-motion support.</p>
        <p><strong>Life OS</strong> — Built a personal workspace for capture, planning and agent-assisted work with owner approval.</p>
        <p><a className="editorial-link" href="https://poocho.vercel.app">Poocho</a> — Built an anonymous Q&A experience for creators with moderation and shareable answer cards.</p>
        <h2>Toolkit</h2><p>React, Next.js, TypeScript, Tailwind CSS, GSAP, three.js, Canvas, PostgreSQL and Supabase.</p>
        <a href="https://github.com/richabh-exe" className="editorial-link">GitHub ↗</a>
      </div>
    </Container></main>
  );
}
