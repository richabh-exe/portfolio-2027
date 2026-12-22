import { CreativeLink } from "./creative-link";

export function CreativePovLink() {
  return (
    <CreativeLink className="pov-link group label inline-flex h-8 items-center gap-2 rounded-full border-[1.5px] border-ink px-3 transition-[background-color,translate] duration-200 ease-[var(--ease-snap)] hover:-translate-y-0.5 hover:bg-orange hover:text-on-orange">
      <span
        aria-hidden="true"
        className="size-2 rounded-full bg-orange ring-[1.5px] ring-ink transition-transform duration-300 ease-[var(--ease-out-quint)] group-hover:scale-125"
      />
      Creative POV <span aria-hidden="true">↗</span>
      <span className="sr-only">, the creative version of this portfolio</span>
    </CreativeLink>
  );
}
