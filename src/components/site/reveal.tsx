import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Gentle fade-and-rise as content scrolls into view, using CSS scroll-driven
 * animations. Content is never hidden: browsers without support (or visitors
 * who prefer reduced motion) simply see it straight away, and no JavaScript
 * is needed.
 */
export function Reveal({
  children,
  className,
}: {
  children: ReactNode;
  /** Kept for call-site compatibility; scroll-driven reveals need no delay. */
  delay?: number;
  className?: string;
}) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
