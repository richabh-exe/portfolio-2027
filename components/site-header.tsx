import Link from "next/link";
import { ViewTransition } from "react";
import { Container } from "@/components/container";
import { CopyEmailButton } from "@/components/copy-email-button";
import { SectionNav } from "@/components/section-nav";
import { SiteMenu } from "@/components/site-menu";
import { AvailableLine } from "@/components/available-line";
import { nav, site } from "@/lib/content";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3 md:h-[4.5rem]">
        <Link
          href="/"
          className="group -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 text-[1.375rem] font-semibold tracking-[-0.04em]"
        >
          {/* Named so the logo can morph between pages. */}
          <ViewTransition name="site-logo">
            <span className="inline-flex items-center gap-1.5">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="size-[0.8em] text-orange transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover:rotate-90"
              >
                <path
                  fill="currentColor"
                  d="M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z"
                />
              </svg>
              {site.name}
            </span>
          </ViewTransition>
          <span className="sr-only">, home</span>
        </Link>

        <SectionNav />
        <div className="flex items-center gap-2 md:gap-3">
          <AvailableLine className="header-availability mr-2 hidden md:flex" availableFrom={site.availableFrom} />
          <CopyEmailButton email={site.email} />
          <SiteMenu items={nav} email={site.email} availableFrom={site.availableFrom} />
        </div>
      </Container>
    </header>
  );
}
