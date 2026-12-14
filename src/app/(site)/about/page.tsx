import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, Eye, HandHeart, Music, Target, UserRound } from "lucide-react";
import { Reveal } from "@/components/site/reveal";
import { PageHero, Placeholder, RichText, SectionHeading } from "@/components/site/ui";
import { getLeaders, getSettings } from "@/lib/data";
import { ANTHEM, HELP_GROUP_CLOSING, HELP_GROUP_REASONS, PLACEHOLDER } from "@/lib/defaults";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Jesus Ministries of Help International (House of Help): our history, vision, mission, Help groups, anthem, statement of faith and leadership.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const [s, leaders] = await Promise.all([getSettings(), getLeaders()]);
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title={s.church_name}
        description={`Popularly known as ${s.short_name}. ${s.tagline ?? ""}`}
      />

      {/* History */}
      <section className="py-20 sm:py-24">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="Our Story" title="History & Background" />
          {s.history ? <RichText text={s.history} /> : <Placeholder>{PLACEHOLDER}</Placeholder>}
        </div>
      </section>

      {/* Vision & mission */}
      <section className="bg-cream-200/60 py-20 sm:py-24">
        <div className="container-page grid gap-8 md:grid-cols-2">
          {[
            { icon: Eye, title: "Our Vision", text: s.vision },
            { icon: Target, title: "Our Mission", text: s.mission },
          ].map(({ icon: Icon, title, text }) => (
            <Reveal key={title}>
              <div className="card h-full p-8 sm:p-10">
                <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-wine-800 text-gold-300">
                  <Icon className="size-7" aria-hidden />
                </div>
                <h2 className="mb-4 text-3xl font-semibold">{title}</h2>
                {text ? <RichText text={text} /> : <Placeholder>{PLACEHOLDER}</Placeholder>}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Join a Help group */}
      <section className="py-20 sm:py-24">
        <div className="container-page max-w-5xl">
          <SectionHeading
            eyebrow="Get Involved"
            title="Join a Help Group"
            description="When you become a Helper, you can:"
          />
          <div className="grid gap-6 sm:grid-cols-2">
            {HELP_GROUP_REASONS.map((reason, i) => (
              <Reveal key={reason} delay={(i % 2) * 0.05}>
                <div className="card flex h-full gap-4 p-6">
                  <HandHeart className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <p className="text-base text-ink-700">{reason}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mx-auto mt-10 max-w-3xl text-center font-display text-2xl text-wine-800 italic">
            {HELP_GROUP_CLOSING}
          </p>
          <div className="mt-8 flex justify-center">
            <Link href="/contact" className="btn-wine">
              Join a Help Group
            </Link>
          </div>
        </div>
      </section>

      {/* Core values */}
      <section className="bg-cream-200/60 py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading eyebrow="What We Hold Dear" title="Core Values" />
          {s.core_values.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {s.core_values.map((v, i) => (
                <Reveal key={v.title} delay={i * 0.05}>
                  <div className="card h-full p-7">
                    <p className="mb-2 font-display text-4xl font-bold text-gold-500">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mb-2 text-xl font-semibold">{v.title}</h3>
                    {v.description && <p className="text-base text-ink-700">{v.description}</p>}
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <Placeholder className="mx-auto max-w-xl">{PLACEHOLDER}</Placeholder>
          )}
        </div>
      </section>

      {/* Statement of faith */}
      <section className="bg-sanctuary relative overflow-hidden py-20 text-cream-50 sm:py-24">
        <div className="light-rays pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative max-w-4xl">
          <SectionHeading light eyebrow="What We Believe" title="Statement of Faith" />
          {s.statement_of_faith ? (
            <div className="rounded-2xl border border-gold-500/25 bg-wine-950/40 p-8 sm:p-10">
              <BookOpen className="mb-4 size-8 text-gold-400" aria-hidden />
              <RichText text={s.statement_of_faith} className="text-cream-100/90" />
            </div>
          ) : (
            <Placeholder className="bg-gold-100!">The church&apos;s statement of faith will be published here.</Placeholder>
          )}
        </div>
      </section>

      {/* Anthem */}
      <section className="py-20 sm:py-24">
        <div className="container-page max-w-3xl text-center">
          <SectionHeading eyebrow="Our Anthem" title="Thy Throne, O God" />
          <Reveal>
            <Music className="mx-auto mb-6 size-8 text-gold-600" aria-hidden />
            <blockquote className="font-display text-2xl leading-relaxed text-ink-900 italic sm:text-3xl">
              &ldquo;{ANTHEM.text}&rdquo;
            </blockquote>
            <p className="mt-6 font-semibold text-gold-700">{ANTHEM.reference}</p>
          </Reveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="bg-cream-200/60 py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading eyebrow="Leadership" title="Ministry Leadership" />
          {leaders.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {leaders.map((l, i) => (
                <Reveal key={l.id} delay={i * 0.06}>
                  <article className="card h-full overflow-hidden text-center">
                    <div className="bg-sanctuary relative aspect-[4/5]">
                      {l.photo_url ? (
                        <Image src={l.photo_url} alt={l.name} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <UserRound className="size-24 text-gold-300/60" aria-hidden />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-2xl font-semibold">{l.name}</h3>
                      {l.title && <p className="mt-1 font-semibold text-gold-700">{l.title}</p>}
                      {l.bio && <p className="mt-3 text-base text-ink-700">{l.bio}</p>}
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <Placeholder className="mx-auto max-w-xl">Leadership profiles will be added by the church.</Placeholder>
          )}
        </div>
      </section>

      {/* Welcome message */}
      <section className="py-20 sm:py-24">
        <div className="container-page max-w-3xl text-center">
          <SectionHeading eyebrow="A Word of Welcome" title={s.welcome_title ?? "Welcome from our Leadership"} />
          {s.welcome_message ? (
            <>
              <RichText text={s.welcome_message} className="font-display text-xl italic" />
              {s.welcome_signature && <p className="mt-8 text-lg font-semibold text-wine-800">— {s.welcome_signature}</p>}
            </>
          ) : (
            <Placeholder className="text-left">
              A welcome message from the ministry leadership will appear here.
            </Placeholder>
          )}
        </div>
      </section>
    </>
  );
}
