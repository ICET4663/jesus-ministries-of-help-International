import { CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-base text-ink-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

const TONES = {
  green: "bg-emerald-100 text-emerald-900",
  gold: "bg-gold-100 text-gold-700",
  wine: "bg-wine-100 text-wine-800",
  grey: "bg-ink-500/10 text-ink-700",
} as const;

export function Badge({ tone = "grey", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tracking-wide uppercase", TONES[tone])}>
      {children}
    </span>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "success"; children: ReactNode }) {
  const Icon = tone === "success" ? CheckCircle2 : Info;
  return (
    <div
      role="status"
      className={cn(
        "mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-base",
        tone === "success" ? "border-emerald-700/25 bg-emerald-50 text-emerald-900" : "border-gold-600/40 bg-gold-100/70 text-ink-700",
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-wine-900/10 bg-white shadow-sm", className)}>{children}</div>;
}
