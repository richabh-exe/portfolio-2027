import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, DM_Mono, Hanken_Grotesk } from "next/font/google";
import styles from "./global-not-found.module.css";

/**
 * The 404 for URLs that match no route at all. The app has two root
 * layouts ((site) and (creative)), so there's no single layout to render
 * a 404 inside; this file brings its own <html>, styles and fonts, in the
 * main site's look.
 *
 * Two things here keep its fonts off other pages:
 * - `preload: false`, because Next adds this file's preloads to /creative.
 * - Its own stylesheet. Sharing globals.css would bundle these fonts into
 *   the main site's CSS, and every page would download them twice.
 */

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bricolage",
  display: "swap",
  preload: false,
});

const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken",
  display: "swap",
  preload: false,
});

const dmMono = DM_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Page not found · Richabh",
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${bricolage.variable} ${hanken.variable} ${dmMono.variable} ${styles.page}`}>
      <body className={styles.body}>
        <main id="main" className={styles.wrap}>
          <p className={styles.code}>404</p>
          <h1 className={styles.heading}>This page doesn’t exist.</h1>
          <Link className={styles.home} href="/">
            Back to the homepage
          </Link>
        </main>
      </body>
    </html>
  );
}
