import type { Metadata } from "next";
import Link from "next/link";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import { Container } from "@/components/container";
import "./(site)/globals.css";
import "./(site)/portfolio.css";

/**
 * The 404 for URLs that match no route at all. The app has two root
 * layouts ((site) and (creative)), so there's no single layout to render
 * a 404 inside; this file brings its own <html>, styles and fonts, in the
 * main site's look.
 */

const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Page not found · Richabh",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${interTight.variable} ${jetbrainsMono.variable} antialiased`}>
      <body className="min-h-dvh bg-paper text-ink">
        <main id="main">
          <Container className="flex min-h-dvh flex-col justify-center gap-6 py-16">
            <p className="label text-ink-muted">404</p>
            <h1 className="text-section text-balance">This page doesn’t exist.</h1>
            <Link className="action-pill w-fit" href="/">
              Back to the homepage
            </Link>
          </Container>
        </main>
      </body>
    </html>
  );
}
