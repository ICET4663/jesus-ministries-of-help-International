import { CalendarDays, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EVENT_CATEGORIES, type ChurchEvent } from "@/lib/types";
import { cn, dateParts, formatDateRange, truncate } from "@/lib/utils";
import { Emblem } from "./logo";

export function EventCard({ event, past = false }: { event: ChurchEvent; past?: boolean }) {
  const d = dateParts(event.start_date);
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
      <Link href={`/events/${event.slug}`} className="flex h-full flex-col">
        <div className="bg-sanctuary relative aspect-[4/3] overflow-hidden">
          {event.flyer_url ? (
            <Image
              src={event.flyer_url}
              alt={`${event.title} flyer`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className={cn("object-cover transition duration-500 group-hover:scale-105", past && "grayscale-[35%]")}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
              <Emblem className="size-14 opacity-80" />
              {event.theme && (
                <p className="font-display text-2xl font-bold tracking-wide text-gold-300">{event.theme}</p>
              )}
              {event.scripture && <p className="text-sm text-cream-100/80">{event.scripture}</p>}
            </div>
          )}
          <div className="absolute top-4 left-4 flex flex-col items-center rounded-xl bg-cream-50 px-3 py-2 text-center shadow-soft">
            <span className="text-2xl leading-none font-bold text-wine-800">{d.day}</span>
            <span className="text-xs font-semibold tracking-wider text-gold-700 uppercase">{d.month}</span>
          </div>
          <span
            className={cn(
              "absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase",
              past ? "bg-ink-900/70 text-cream-100" : "bg-gold-500 text-wine-950",
            )}
          >
            {past ? "Past event" : EVENT_CATEGORIES[event.category]}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-6">
          <h3 className="text-xl font-semibold group-hover:text-wine-600">{event.title}</h3>
          {event.summary && <p className="text-base text-ink-700">{truncate(event.summary, 120)}</p>}
          <div className="mt-auto space-y-2 pt-2 text-[0.95rem] text-ink-500">
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0 text-gold-600" aria-hidden />
              {formatDateRange(event.start_date, event.end_date)}
            </p>
            {event.venue && (
              <p className="flex items-start gap-2">
                <MapPin className="mt-1 size-4 shrink-0 text-gold-600" aria-hidden />
                <span>{truncate(event.venue, 70)}</span>
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
