import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Geist_Mono, Kalam, Manrope } from "next/font/google";
import { site } from "@/lib/content";
import { entryScript } from "@/lib/creative-entry";
import "@/components/kosh/motion/tokens.css";
import "./after-hours.css";
import shareCard from "./share-card.jpg";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--display" });
// Only the labels that follow the pointer use this. "Drag me!" on the opening
// frame is a drawing of the same font (drag-me.svg), so it doesn't need it.
const note = Caveat({ subsets: ["latin"], weight: "600", variable: "--note", display: "block", preload: false });
const sans = Manrope({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });
// Only the notes inside Poocho use this, so it waits until one is opened.
const slip = Kalam({
  subsets: ["latin", "devanagari"],
  weight: ["400", "700"],
  variable: "--slip",
  preload: false,
});

const title = "After Hours — Rishabh Shukla";
const description =
  "An interactive 3D portfolio of Rishabh Shukla’s experiments with motion, interfaces and code in Lucknow, India.";
const images = [
  {
    url: shareCard.src,
    width: shareCard.width,
    height: shareCard.height,
    alt: "“After Hours” in huge cream letters beside a small cream computer with a glowing smile, on bright orange. Rishabh Shukla.",
  },
];

// Hidden from search, but still shared by hand, so it has its own social card.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { type: "website", siteName: site.name, locale: "en_IN", url: "/creative", title, description, images },
  twitter: { card: "summary_large_image", site: "@_richabh", creator: "@_richabh", title, description, images },
};

export const viewport: Viewport = { themeColor: "#ed4914", colorScheme: "dark" };

export default function CreativeLayout({ children }: LayoutProps<"/creative">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${note.variable} ${sans.variable} ${mono.variable} ${slip.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: entryScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
