import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Emblem } from "./logo";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="bg-sanctuary relative overflow-hidden text-cream-50">
      <div className="light-rays pointer-events-none absolute inset-0" aria-hidden />
      <Emblem className="pointer-events-none absolute -right-16 -bottom-20 size-80 opacity-[0.07]" />
      <div className="container-page relative py-16 text-center sm:py-24">
        {eyebrow && <p className="eyebrow mb-4 text-gold-400">{eyebrow}</p>}
        <h1 className="mx-auto max-w-4xl text-4xl font-bold text-cream-50 sm:text-5xl lg:text-6xl">{title}</h1>
        <div className="gold-rule mx-auto mt-6" />
        {description && <p className="mx-auto mt-6 max-w-2xl text-lg text-cream-100/85 sm:text-xl">{description}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  light = false,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  align?: "center" | "left";
  light?: boolean;
}) {
  return (
    <div className={cn("mb-12 max-w-3xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className={cn("eyebrow mb-3", light && "text-gold-400")}>{eyebrow}</p>}
      <h2 className={cn("text-3xl font-bold sm:text-4xl lg:text-5xl", light && "text-cream-50")}>{title}</h2>
      <div className={cn("gold-rule mt-5", align === "center" && "mx-auto")} />
      {description && (
        <p className={cn("mt-5 text-lg", light ? "text-cream-100/85" : "text-ink-700")}>{description}</p>
      )}
    </div>
  );
}

/** Marks content the church still needs to provide. Editable in the dashboard. */
export function Placeholder({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-xl border border-dashed border-gold-600/50 bg-gold-100/60 px-4 py-3 text-base text-ink-700",
        className,
      )}
    >
      <Info className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ title, children, icon }: { title: string; children?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="card mx-auto max-w-xl px-6 py-12 text-center">
      <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-wine-100 text-wine-700">
        {icon ?? <Emblem className="size-12" />}
      </div>
      <h3 className="text-2xl font-semibold">{title}</h3>
      {children && <div className="mt-3 text-lg text-ink-700">{children}</div>}
    </div>
  );
}

const BULLET = /^\s*[-•*]\s+/;

/**
 * Paragraphs from plain text with blank-line breaks. A block whose lines all
 * start with "-" or "•" is shown as a bulleted list.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cn("prose-church", className)}>
      {text
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => {
          const lines = p.split("\n").filter((l) => l.trim());
          if (lines.every((l) => BULLET.test(l))) {
            return (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-gold-600">
                {lines.map((l, j) => (
                  <li key={j}>{l.replace(BULLET, "")}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          );
        })}
    </div>
  );
}
