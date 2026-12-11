import type { Metadata } from "next";
import { Clock, HeartHandshake, Music, Shirt, Users } from "lucide-react";
import Link from "next/link";
import { ContactDetails, MapBlock } from "@/components/site/location-block";
import { Reveal } from "@/components/site/reveal";
import { PageHero, Placeholder, SectionHeading } from "@/components/site/ui";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Plan Your Visit",
  description: "Planning to worship with House of Help in Akure? Here is what to expect, when to come and how to find us.",
  alternates: { canonical: "/plan-your-visit" },
};

const EXPECT = [
  { icon: HeartHandshake, title: "A warm welcome", text: "Come as you are. Our ushers will be glad to receive you and help you find a seat." },
  { icon: Music, title: "Spirit-filled worship", text: "Join us in praise, worship and prayer as we encounter God together." },
  { icon: Users, title: "A family to belong to", text: "Meet people who will pray with you, encourage you and walk with you in faith." },
  { icon: Shirt, title: "Come comfortable", text: "There is no dress code to worry about. Simply come expecting." },
];

export default async function PlanYourVisitPage() {
  const s = await getSettings();
  return (
    <>
      <PageHero eyebrow="Plan Your Visit" title="Come Expecting. Leave Rejoicing!" description="We can't wait to welcome you to House of Help." />

      <section className="py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Your First Visit" title="What to Expect" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {EXPECT.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div className="card h-full p-7">
                  <Icon className="mb-4 size-9 text-gold-600" aria-hidden />
                  <h3 className="mb-2 text-xl font-semibold">{title}</h3>
                  <p className="text-base text-ink-700">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream-200/60 py-20 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="mb-6 flex items-center gap-3 text-3xl font-semibold">
              <Clock className="size-7 text-gold-600" aria-hidden /> When to come
            </h2>
            {s.service_times.length > 0 ? (
              <ul className="card divide-y divide-wine-900/10 px-6">
                {s.service_times.map((t, i) => (
                  <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-5">
                    <span>
                      <span className="block text-lg font-semibold text-wine-900">{t.name}</span>
                      <span className="text-base text-ink-500">{t.day}</span>
                    </span>
                    <span className="text-lg font-semibold text-gold-700">{t.time}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Placeholder>Service days and times will be published here. Please call us for current times.</Placeholder>
            )}
            <p className="mt-6 text-lg text-ink-700">
              See also our{" "}
              <Link href="/events" className="font-semibold text-wine-700 underline">
                upcoming programmes and special services
              </Link>
              .
            </p>
          </div>
          <div>
            <h2 className="mb-6 text-3xl font-semibold">Getting in touch</h2>
            <ContactDetails s={s} />
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container-page">
          <h2 className="mb-6 text-3xl font-semibold">Finding us</h2>
          <MapBlock s={s} />
        </div>
      </section>
    </>
  );
}
