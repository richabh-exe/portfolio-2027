"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { nav } from "@/lib/content";

const links = nav.flatMap((item) => (item.kind === "section" ? [{ ...item, id: item.href.slice(2) }] : []));

export function SectionNav() {
  const path = usePathname();
  const [active, setActive] = useState("");
  useEffect(() => {
    if (path !== "/") return;
    const sections = links.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function paint() {
      frame = 0;
      const section = sections
        .filter((node) => node && node.getBoundingClientRect().top <= window.innerHeight * 0.33)
        .at(-1);
      setActive(section?.id ?? "");
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [path]);
  return (
    <nav className="section-nav" aria-label="Portfolio sections">
      {links.map(({ id, label, href }) => (
        <a key={id} href={href} aria-current={path === "/" && id === active ? "location" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
