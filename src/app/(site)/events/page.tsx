import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { EventCard } from "@/components/site/event-card";
import { EmptyState, PageHero, SectionHeading } from "@/components/site/ui";
import { getEvents } from "@/lib/data";
import { EventsBrowser } from "./events-browser";

export const metadata: Metadata = {
  title: "Events & Programmes",
  description: "Upcoming conventions, special services, prayer meetings and revivals at House of Help, Akure.",
  alternates: { canonical: "/events" },
};

export default async function EventsPage() {
  const { upcoming, past } = await getEvents();
  return (
    <>
      <PageHero
        eyebrow="Events & Programmes"
        title="Gather With Us"
        description="Conventions, special services, prayer meetings and revivals. Come expecting!"
      />
      <section className="py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Coming Up" title="Upcoming Programmes" />
          <EventsBrowser
            events={upcoming}
            cards={Object.fromEntries(upcoming.map((e) => [e.id, <EventCard key={e.id} event={e} />]))}
            empty={
              <EmptyState title="New programmes will be announced soon" icon={<CalendarDays className="size-8" />}>
                Please check back, or follow us on WhatsApp for updates.
              </EmptyState>
            }
          />
        </div>
      </section>
      {past.length > 0 && (
        <section className="bg-cream-200/60 py-20 sm:py-24">
          <div className="container-page">
            <SectionHeading eyebrow="Archive" title="Past Events" description="A look back at what God has done in our gatherings." />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <EventCard key={e.id} event={e} past />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
