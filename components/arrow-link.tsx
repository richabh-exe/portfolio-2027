import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * "↗" for links that leave the page (other sites, mailto),
 * "↘" for in-page sections. The arrow nudges in its own direction.
 */
export function ArrowLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const inPage = href.startsWith("#") || href.startsWith("/");
  const opensNewTab = href.startsWith("http");
  const arrow = inPage ? "↘" : "↗";

  const inner = (
    <>
      <span className="underline decoration-[1.5px] underline-offset-[0.22em] transition-[text-decoration-color] group-hover:decoration-transparent">
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block transition-transform duration-300 ease-[var(--ease-snap)]",
          inPage
            ? "group-hover:translate-x-[0.12em] group-hover:translate-y-[0.12em]"
            : "group-hover:translate-x-[0.12em] group-hover:-translate-y-[0.12em]",
        )}
      >
        {arrow}
      </span>
      {opensNewTab && <span className="sr-only">(opens in a new tab)</span>}
    </>
  );

  const classes = cn(
    "group inline-flex items-baseline gap-[0.3em] rounded-sm font-semibold tracking-[-0.02em]",
    className,
  );

  // Fragment links stay native so they honour scroll-padding (see site-menu).
  if (inPage && !href.includes("#")) {
    return (
      <Link href={href} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={classes}
      {...(opensNewTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {inner}
    </a>
  );
}
