import { AboutSection } from "@/components/about-section";
import { ContactSection } from "@/components/contact/contact-section";
import { Hero } from "@/components/hero/hero";
import { WanderingStar } from "@/components/hero/wandering-star";
import { LabSection } from "@/components/lab/lab-section";
import { ServicesSection } from "@/components/services-section";
import { SkillsMarquee } from "@/components/skills-marquee";
import { WorkSection } from "@/components/work/work-section";
import { site } from "@/lib/content";
import { homeJsonLd, jsonLdScript, pageMetadata, pages } from "@/lib/seo";

export const metadata = pageMetadata({ path: pages.home.path, description: site.description });

/**
 * No Suspense boundaries here on purpose: in a static prerender React
 * streams large boundaries out of order inside hidden divs, which hides
 * those sections without JavaScript and breaks #deep-links on load.
 */
export default function HomePage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(homeJsonLd())} />
      <Hero />
      <WorkSection />
      <LabSection />
      <ServicesSection />
      <AboutSection />
      <SkillsMarquee />
      <ContactSection />
      <WanderingStar />
    </main>
  );
}
