import { cn } from "@/lib/utils";

/** Placeholder emblem (a cross within a radiant gold ring) until the church supplies its logo. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="emblem-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3dfa6" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8a6a1f" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="#45101c" stroke="url(#emblem-gold)" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="24.5" fill="none" stroke="#c9a24a" strokeOpacity="0.35" strokeWidth="1" />
      <g stroke="#c9a24a" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round">
        <path d="M32 9v4M32 51v4M9 32h4M51 32h4M15.7 15.7l2.8 2.8M45.5 45.5l2.8 2.8M48.3 15.7l-2.8 2.8M18.5 45.5l-2.8 2.8" />
      </g>
      <path d="M29 16h6v11h10v6H35v15h-6V33H19v-6h10z" fill="url(#emblem-gold)" />
    </svg>
  );
}

export function Logo({
  name,
  shortName,
  logoUrl,
  light = true,
  className,
}: {
  name: string;
  shortName: string;
  logoUrl?: string | null;
  light?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-3", className)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- logo may come from any storage URL
        <img src={logoUrl} alt="" className="size-11 shrink-0 rounded-full object-contain sm:size-12" />
      ) : (
        <Emblem className="size-11 shrink-0 sm:size-12" />
      )}
      <span className="flex min-w-0 flex-col leading-tight">
        <span
          className={cn(
            "font-display text-[0.9rem] font-semibold tracking-wide text-balance sm:text-lg",
            light ? "text-cream-50" : "text-wine-900",
          )}
        >
          {name}
        </span>
        <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-gold-400 uppercase sm:text-xs sm:tracking-[0.25em]">A.K.A. {shortName}</span>
      </span>
    </span>
  );
}
