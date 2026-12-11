import type { Metadata } from "next";
import { Quote, Star } from "lucide-react";
import Image from "next/image";
import { TestimonyForm } from "@/components/forms/testimony-form";
import { Reveal } from "@/components/site/reveal";
import { PageHero, RichText } from "@/components/site/ui";
import { getTestimonies } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Testimonies",
  description: "Read testimonies of what God has done at House of Help, and share your own.",
  alternates: { canonical: "/testimonies" },
};

export default async function TestimoniesPage() {
  const testimonies = await getTestimonies();
  return (
    <>
      <PageHero
        eyebrow="Testimonies"
        title="Great Things He Has Done"
        description="“And they overcame him by the blood of the Lamb, and by the word of their testimony.” — Revelation 12:11"
      />
      <section className="py-16 sm:py-24">
        <div className="container-page">
          {testimonies.length === 0 ? (
            <p className="mx-auto max-w-xl text-center text-xl text-ink-700">
              Testimonies will appear here once they are shared and approved. Be the first to tell us what God has
              done!
            </p>
          ) : (
            <div className="columns-1 gap-8 md:columns-2 lg:columns-3 [&>*]:mb-8">
              {testimonies.map((t) => (
                <Reveal key={t.id} className="break-inside-avoid">
                  <figure className="card overflow-hidden">
                    {t.image_url && (
                      <Image src={t.image_url} alt="" width={800} height={600} sizes="(min-width: 1024px) 33vw, 100vw" className="h-auto w-full" />
                    )}
                    <div className="p-7">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <Quote className="size-8 text-gold-500" aria-hidden />
                        {t.featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-gold-100 px-3 py-1 text-xs font-bold tracking-wider text-gold-700 uppercase">
                            <Star className="size-3.5" fill="currentColor" aria-hidden /> Featured
                          </span>
                        )}
                      </div>
                      <h2 className="mb-3 text-2xl font-semibold">{t.title}</h2>
                      <blockquote>
                        <RichText text={t.body} className="text-base" />
                      </blockquote>
                      <figcaption className="mt-5 border-t border-wine-900/10 pt-4">
                        <span className="block font-semibold text-wine-800">{t.name || "A grateful worshipper"}</span>
                        <span className="text-sm text-ink-500">{formatDate(t.created_at)}</span>
                      </figcaption>
                    </div>
                  </figure>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="share" className="scroll-mt-24 bg-cream-200/60 py-16 sm:py-24">
        <div className="container-page max-w-3xl">
          <div className="card p-6 sm:p-10">
            <p className="eyebrow mb-2">Share Your Testimony</p>
            <h2 className="mb-2 text-3xl font-semibold">What has God done for you?</h2>
            <p className="mb-8 text-lg text-ink-700">Your testimony can strengthen someone else&apos;s faith.</p>
            <TestimonyForm />
          </div>
        </div>
      </section>
    </>
  );
}
