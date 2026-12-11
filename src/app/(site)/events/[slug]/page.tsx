import type { Metadata } from "next";
import { ArrowLeft, BookOpen, CalendarDays, Clock, MapPin, Mic } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { RsvpForm } from "@/components/forms/rsvp-form";
import { Emblem } from "@/components/site/logo";
import { RichText } from "@/components/site/ui";
import { getEvent, getSettings } from "@/lib/data";
import { EVENT_CATEGORIES } from "@/lib/types";
import { formatDateRange, mapsDirectionsHref, truncate, whatsappHref } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = await getEvent(slug);
  if (!found) return { title: "Event not found" };
  const { event } = found;
  return {
    title: event.title,
    description: truncate(event.summary ?? event.description ?? `${event.title} at House of Help`, 160),
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: { title: event.title, images: event.flyer_url ? [event.flyer_url] : undefined },
  };
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<div className="bg-sanctuary h-[60vh]" aria-busy="true" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}

async function EventDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [found, settings] = await Promise.all([getEvent(slug), getSettings()]);
  if (!found) notFound();
  const { event, isPast } = found;
  const wa = whatsappHref(settings.whatsapp_number, `Hello, I would like to enquire about ${event.title}.`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.start_date,
    endDate: event.end_date ?? event.start_date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    description: event.summary ?? undefined,
    image: event.flyer_url ? [event.flyer_url] : undefined,
    location: event.venue ? { "@type": "Place", name: event.venue, address: event.venue } : undefined,
    organizer: { "@type": "Organization", name: settings.church_name },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="bg-sanctuary relative overflow-hidden text-cream-50">
        <div className="light-rays pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative py-14 sm:py-20">
          <Link href="/events" className="mb-8 inline-flex items-center gap-2 text-base text-gold-300 hover:underline">
            <ArrowLeft className="size-5" aria-hidden /> All events
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-gold-500 px-4 py-1 text-sm font-bold tracking-wider text-wine-950 uppercase">
              {EVENT_CATEGORIES[event.category]}
            </span>
            {isPast && (
              <span className="rounded-full border border-cream-50/40 px-4 py-1 text-sm font-bold tracking-wider uppercase">
                Past event
              </span>
            )}
          </div>
          <h1 className="mt-5 max-w-4xl text-4xl font-bold text-cream-50 sm:text-6xl">{event.title}</h1>
          {event.theme && (
            <p className="mt-6 font-display text-3xl font-bold tracking-wide text-gold-300 sm:text-4xl">{event.theme}</p>
          )}
          {event.summary && <p className="mt-3 text-xl text-cream-100/90 italic">{event.summary}</p>}
        </div>
      </header>

      <div className="container-page grid gap-12 py-16 lg:grid-cols-5">
        <div className="space-y-10 lg:col-span-3">
          {event.flyer_url ? (
            <a href={event.flyer_url} target="_blank" rel="noopener noreferrer" className="block" aria-label="Open the full-size flyer">
              <Image
                src={event.flyer_url}
                alt={`${event.title} flyer`}
                width={1200}
                height={1500}
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="h-auto w-full rounded-2xl shadow-soft"
              />
            </a>
          ) : (
            <div className="bg-sanctuary flex aspect-[4/3] flex-col items-center justify-center gap-4 rounded-2xl p-8 text-center text-cream-50 shadow-soft">
              <Emblem className="size-20" />
              {event.theme && <p className="font-display text-4xl font-bold text-gold-300">{event.theme}</p>}
              {event.scripture && <p className="text-lg">{event.scripture}</p>}
              <p className="text-sm text-cream-100/70">The event flyer will be uploaded here.</p>
            </div>
          )}
          {event.description && (
            <div>
              <h2 className="mb-4 text-3xl font-semibold">About this event</h2>
              <RichText text={event.description} />
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-2">
          <div className="card space-y-5 p-7 lg:sticky lg:top-28">
            <dl className="space-y-5 text-lg">
              <div className="flex gap-4">
                <CalendarDays className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                <div>
                  <dt className="text-sm font-semibold tracking-wider text-ink-500 uppercase">Date</dt>
                  <dd className="font-semibold">{formatDateRange(event.start_date, event.end_date)}</dd>
                </div>
              </div>
              {event.time_note && (
                <div className="flex gap-4">
                  <Clock className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <div>
                    <dt className="text-sm font-semibold tracking-wider text-ink-500 uppercase">Time</dt>
                    <dd className="font-semibold">{event.time_note}</dd>
                  </div>
                </div>
              )}
              {event.venue && (
                <div className="flex gap-4">
                  <MapPin className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <div>
                    <dt className="text-sm font-semibold tracking-wider text-ink-500 uppercase">Venue</dt>
                    <dd>{event.venue}</dd>
                    <dd>
                      <a
                        href={mapsDirectionsHref(event.venue)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-base font-semibold text-wine-700 underline"
                      >
                        Get directions
                      </a>
                    </dd>
                  </div>
                </div>
              )}
              {event.scripture && (
                <div className="flex gap-4">
                  <BookOpen className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <div>
                    <dt className="text-sm font-semibold tracking-wider text-ink-500 uppercase">Scripture</dt>
                    <dd>{event.scripture}</dd>
                  </div>
                </div>
              )}
              {event.ministering && (
                <div className="flex gap-4">
                  <Mic className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <div>
                    <dt className="text-sm font-semibold tracking-wider text-ink-500 uppercase">Ministering</dt>
                    <dd>{event.ministering}</dd>
                  </div>
                </div>
              )}
            </dl>
            {wa && !isPast && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline w-full">
                Ask about this event on WhatsApp
              </a>
            )}
          </div>

          {event.registration_enabled && !isPast && (
            <div id="register" className="card scroll-mt-28 p-7">
              <h2 className="mb-2 text-2xl font-semibold">Register / RSVP</h2>
              <p className="mb-6 text-base text-ink-700">Let us know you are coming so we can prepare for you.</p>
              <RsvpForm eventId={event.id} />
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
