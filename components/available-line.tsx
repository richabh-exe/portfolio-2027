import { cn } from "@/lib/cn";

/** "● Available January 2027", with a soft pulse that settles under reduced motion. */
export function AvailableLine({
  availableFrom,
  className,
}: {
  availableFrom: string;
  className?: string;
}) {
  return (
    <p className={cn("label flex items-center gap-2.5 text-ink", className)}>
      <span aria-hidden="true" className="relative grid size-2 place-items-center">
        <span className="absolute inset-0 animate-ping-soft rounded-full bg-green" />
        <span className="relative size-2 rounded-full bg-green" />
      </span>
      Available {availableFrom}
    </p>
  );
}
