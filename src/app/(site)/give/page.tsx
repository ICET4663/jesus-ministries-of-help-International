import type { Metadata } from "next";
import { Building2, Gift, HandCoins, HeartHandshake } from "lucide-react";
import Link from "next/link";
import { CopyButton } from "@/components/site/copy-button";
import { Reveal } from "@/components/site/reveal";
import { PageHero, Placeholder, RichText, SectionHeading } from "@/components/site/ui";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Give",
  description: "Support the work of Jesus Ministries of Help International through tithes, offerings and special donations.",
  alternates: { canonical: "/give" },
};

const WAYS = [
  {
    icon: HandCoins,
    title: "Tithes & Offerings",
    text: "Honour the Lord with your substance as an act of worship and obedience.",
  },
  {
    icon: Gift,
    title: "Special Donations",
    text: "Give towards conventions, special programmes and church projects.",
  },
  {
    icon: HeartHandshake,
    title: "Ministry Support",
    text: "Partner with the ministry's outreach, welfare and community support.",
  },
];

export default async function GivePage() {
  const s = await getSettings();
  return (
    <>
      <PageHero
        eyebrow="Giving"
        title="Partner With the Ministry"
        description="“Every man according as he purposeth in his heart, so let him give… for God loveth a cheerful giver.” — 2 Corinthians 9:7"
      />

      <section className="py-20 sm:py-24">
        <div className="container-page">
          <div className="mx-auto mb-14 max-w-3xl">
            {s.giving_intro ? (
              <RichText text={s.giving_intro} className="text-center" />
            ) : (
              <p className="text-center text-xl text-ink-700">
                Your generosity helps us spread the Gospel, care for people and build the work of God. Thank you for
                supporting {s.short_name}.
              </p>
            )}
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {WAYS.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.06}>
                <div className="card h-full p-8 text-center">
                  <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-wine-800 text-gold-300">
                    <Icon className="size-8" aria-hidden />
                  </div>
                  <h2 className="mb-2 text-2xl font-semibold">{title}</h2>
                  <p className="text-base text-ink-700">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream-200/60 py-20 sm:py-24">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="Bank Transfer" title="How to Give" />
          {s.bank_accounts.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {s.bank_accounts.map((a, i) => (
                <div key={i} className="card relative overflow-hidden p-7">
                  <div className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-wine-700 via-gold-500 to-wine-700" />
                  {a.purpose && <p className="eyebrow mb-3">{a.purpose}</p>}
                  <p className="flex items-center gap-2 text-lg font-semibold text-wine-900">
                    <Building2 className="size-5 text-gold-600" aria-hidden /> {a.bank}
                  </p>
                  <dl className="mt-4 space-y-3 text-base">
                    <div>
                      <dt className="text-ink-500">Account name</dt>
                      <dd className="font-semibold">{a.account_name}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-500">Account number</dt>
                      <dd className="flex items-center gap-3">
                        <span className="font-mono text-2xl font-bold tracking-wider text-wine-800">{a.account_number}</span>
                        <CopyButton value={a.account_number} label="Copy account number" />
                      </dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          ) : (
            <Placeholder className="mx-auto max-w-2xl">
              Verified bank account details will be published here by the church. Until then, please{" "}
              <Link href="/contact" className="font-semibold text-wine-700 underline">
                contact the church
              </Link>{" "}
              for giving information. Please do not send money to any account that is not listed on this page.
            </Placeholder>
          )}
          <p className="mt-10 text-center text-base text-ink-500">
            Online card payments will be added in a future update.
          </p>
        </div>
      </section>
    </>
  );
}
