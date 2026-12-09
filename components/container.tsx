import { cn } from "@/lib/cn";

/** The page gutter and max width, shared by every section. */
export function Container({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-8 lg:px-12", className)}
      {...props}
    >
      {children}
    </div>
  );
}
