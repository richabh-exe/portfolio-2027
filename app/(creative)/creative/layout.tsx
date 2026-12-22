import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Geist_Mono, Kalam, Manrope } from "next/font/google";
import { site } from "@/lib/content";
import { entryScript } from "@/lib/creative-entry";
import "@/components/kosh/motion/tokens.css";
import "./after-hours.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--display" });
const note = Caveat({ subsets: ["latin"], weight: "600", variable: "--note" });
const sans = Manrope({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });
// Only the notes inside Poocho use this, so it waits until one is opened.
const slip = Kalam({
  subsets: ["latin", "devanagari"],
  weight: ["400", "700"],
  variable: "--slip",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "After Hours — Rishabh Shukla",
  description:
    "An interactive 3D portfolio of Rishabh Shukla’s experiments with motion, interfaces and code in Lucknow, India.",
  robots: { index: false, follow: false },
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
