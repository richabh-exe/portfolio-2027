import type { StaticImageData } from "next/image";
import kosh0 from "@/docs/project-images/kosh-ui/02-live-data-demo.jpg";
import kosh1 from "@/docs/project-images/kosh-ui/04-flow-number.jpg";
import kosh2 from "@/docs/project-images/kosh-ui/05-focus-journal-dashboard.jpg";
import kosh3 from "@/docs/project-images/kosh-ui/03-component-catalog.jpg";
import kosh4 from "@/docs/project-images/kosh-ui/01-homepage.jpg";
import lifeos0 from "@/docs/project-images/life-os/screenshots/01-today-dashboard.jpg";
import lifeos1 from "@/docs/project-images/life-os/screenshots/04-inbox.jpg";
import lifeos2 from "@/docs/project-images/life-os/screenshots/05-owner-approvals.jpg";
import lifeos3 from "@/docs/project-images/life-os/screenshots/02-work-mode.jpg";
import lifeos4 from "@/docs/project-images/life-os/screenshots/03-calendar.jpg";
import poocho0 from "@/docs/project-images/poocho/02-anonymous-question-page.jpg";
import poocho1 from "@/docs/project-images/poocho/03-moderation-demo.jpg";
import poocho2 from "@/docs/project-images/poocho/04-sample-answers.jpg";
import poocho3 from "@/docs/project-images/poocho/05-story-card-styles.jpg";
import poocho4 from "@/docs/project-images/poocho/01-homepage.jpg";
import richabhcom0 from "@/docs/project-images/richabh-portfolio/01-homepage-hero.jpg";
import richabhcom1 from "@/docs/project-images/richabh-portfolio/02-selected-work-kosh-ui.jpg";
import richabhcom2 from "@/docs/project-images/richabh-portfolio/03-project-grid.jpg";
import richabhcom3 from "@/docs/project-images/richabh-portfolio/04-interactive-lab.jpg";
import richabhcom4 from "@/docs/project-images/richabh-portfolio/05-services.jpg";
import richabhcom5 from "@/docs/project-images/richabh-portfolio/06-about.jpg";
import richabhcom6 from "@/docs/project-images/richabh-portfolio/07-contact.jpg";

export type Slide = { image: StaticImageData; title: string; caption: string };
export const galleries: Record<string, Slide[]> = {
  "kosh": [
    { image: kosh0, title: "Live wall", caption: "One push updates the total, the delta and the weekly chart." },
    { image: kosh1, title: "Flow Number", caption: "Only the digits affected by an update roll into place." },
    { image: kosh2, title: "Focus journal", caption: "The same components track focus minutes in a quieter dashboard." },
    { image: kosh3, title: "Component catalog", caption: "Compare the counter and delta chip in the registry." },
    { image: kosh4, title: "Library homepage", caption: "The public entry point for browsing and installing components." },
  ],
  "life-os": [
    { image: lifeos0, title: "Capture", caption: "A thought starts in the quick capture field on Today." },
    { image: lifeos1, title: "Inbox triage", caption: "Review captured notes and decide where each one belongs." },
    { image: lifeos2, title: "Owner approval", caption: "In a separate workflow, the owner reviews proposed agent work." },
    { image: lifeos3, title: "Work Mode", caption: "Review deadlines and the items needing attention." },
    { image: lifeos4, title: "Calendar", caption: "See scheduled work and reminders across the week." },
  ],
  "poocho": [
    { image: poocho0, title: "Ask anonymously", caption: "Followers write a question on the creator’s public page." },
    { image: poocho1, title: "Moderation", caption: "The demo separates inbox questions from filtered ones." },
    { image: poocho2, title: "Public answers", caption: "Read published replies with the question that prompted each one." },
    { image: poocho3, title: "Story cards", caption: "The same answer takes on different shareable card styles." },
    { image: poocho4, title: "Poocho homepage", caption: "Folded paper chits set the tone for the product." },
  ],
  "richabh-com": [
    { image: richabhcom0, title: "Earlier edition", caption: "The original wordmark, stickers and motion-first introduction." },
    { image: richabhcom1, title: "Featured work", caption: "Kosh UI introduced the selected projects." },
    { image: richabhcom2, title: "Project index", caption: "Three more projects shared a compact grid." },
    { image: richabhcom3, title: "Motion lab", caption: "Three experiments explored weight, spring and ripple." },
    { image: richabhcom4, title: "Services", caption: "Design, motion and engineering in one practice." },
    { image: richabhcom5, title: "About", caption: "Background and a short update on current work." },
    { image: richabhcom6, title: "Contact", caption: "The earlier inquiry form and contact details." },
  ],
};
