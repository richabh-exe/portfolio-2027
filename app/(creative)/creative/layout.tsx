import type { Metadata, Viewport } from "next";
import { Anton, Caveat, Geist_Mono, Manrope } from "next/font/google";
import { site } from "@/lib/content";
import "./after-hours.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--display" });
const note = Caveat({ subsets: ["latin"], weight: "600", variable: "--note" });
const sans = Manrope({ subsets: ["latin"], variable: "--sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--mono" });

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
    <html lang="en" className={`${display.variable} ${note.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
