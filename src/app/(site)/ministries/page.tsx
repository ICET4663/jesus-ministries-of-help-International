import type { Metadata } from "next";
import Image from "next/image";
import { Clock, UserRound } from "lucide-react";
import Link from "next/link";
import { Emblem } from "@/components/site/logo";
import { Reveal } from "@/components/site/reveal";
import { EmptyState, PageHero, Placeholder, RichText } from "@/components/site/ui";
import { getMinistries } from "@/lib/data";

export const metadata: Metadata = {
  title: "Our Ministries",
  description: "Discover the ministries and departments of House of Help, and find where you can belong and serve.",
  alternates: { canonical: "/ministries" },
};

export default async function MinistriesPage() {
  const ministries = await getMinistries();
  const anyUnconfirmed = ministries.some((m) => !m.confirmed);
  return (
    <>
      <PageHero
        eyebrow="Our Ministries"
        title="Find Your Place to Belong & Serve"
        description="Every member has a part to play in the work of the Kingdom."
      />
      <section className="py-20 sm:py-24">
        <div className="container-page">
          {anyUnconfirmed && (
            <Placeholder className="mx-auto mb-12 max-w-3xl">
              Our ministry areas are being finalised. Full details, leaders and meeting times will be shared soon.
              To get involved now, please{" "}
              <Link href="/contact" className="font-semibold text-wine-700 underline">
                contact the church
              </Link>
              .
            </Placeholder>
          )}
          {ministries.length === 0 ? (
            <EmptyState title="Ministry information coming soon" />
          ) : (
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {ministries.map((m, i) => (
                <Reveal key={m.id} delay={(i % 3) * 0.06}>
                  <article id={m.slug} className="card flex h-full scroll-mt-28 flex-col overflow-hidden">
                    <div className="bg-sanctuary relative flex aspect-[16/9] items-center justify-center">
                      {m.image_url ? (
                        <Image src={m.image_url} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                      ) : (
                        <Emblem className="size-16 opacity-80" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-7">
                      <h2 className="text-2xl font-semibold">{m.name}</h2>
                      {m.confirmed ? (
                        <>
                          {m.summary && <p className="text-lg text-ink-700">{m.summary}</p>}
                          {m.description && <RichText text={m.description} className="text-base" />}
                          <div className="mt-auto space-y-2 pt-3 text-base text-ink-500">
                            {m.leader && (
                              <p className="flex items-center gap-2">
                                <UserRound className="size-5 text-gold-600" aria-hidden /> {m.leader}
                              </p>
                            )}
                            {m.meeting_time && (
                              <p className="flex items-center gap-2">
                                <Clock className="size-5 text-gold-600" aria-hidden /> {m.meeting_time}
                              </p>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="text-base text-ink-500 italic">Details coming soon.</p>
                      )}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
