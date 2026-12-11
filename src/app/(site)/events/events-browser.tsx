"use client";

import { useState, type ReactNode } from "react";
import { EVENT_CATEGORIES, type ChurchEvent, type EventCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Category filter chips. Cards are rendered on the server and passed in. */
export function EventsBrowser({
  events,
  cards,
  empty,
}: {
  events: ChurchEvent[];
  cards: Record<string, ReactNode>;
  empty: ReactNode;
}) {
  const [cat, setCat] = useState<EventCategory | "all">("all");
  const present = Array.from(new Set(events.map((e) => e.category)));
  const shown = cat === "all" ? events : events.filter((e) => e.category === cat);

  return (
    <div>
      {present.length > 1 && (
        <div role="group" aria-label="Filter by type" className="mb-10 flex flex-wrap justify-center gap-2">
          {(["all", ...present] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "min-h-11 rounded-full border px-5 text-base font-semibold transition",
                cat === c
                  ? "border-wine-800 bg-wine-800 text-cream-50"
                  : "border-wine-700/25 text-wine-800 hover:bg-wine-100",
              )}
            >
              {c === "all" ? "All" : EVENT_CATEGORIES[c]}
            </button>
          ))}
        </div>
      )}
      {shown.length === 0 ? (
        empty
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{shown.map((e) => <div key={e.id}>{cards[e.id]}</div>)}</div>
      )}
    </div>
  );
}
