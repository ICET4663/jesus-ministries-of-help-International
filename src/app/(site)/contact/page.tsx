import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { ContactDetails, MapBlock } from "@/components/site/location-block";
import { SocialLinks } from "@/components/site/social-icons";
import { PageHero, Placeholder } from "@/components/site/ui";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Jesus Ministries of Help International (House of Help), 81 Irowo Street, 6 Ogbese Ijapo, Akure, Ondo State, Nigeria.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const hasSocials = Object.values(s.socials).some(Boolean);
  return (
    <>
      <PageHero eyebrow="Contact Us" title="We Would Love to Hear From You" description="Call, send a WhatsApp message, or write to us below." />
      <section className="py-16 sm:py-24">
        <div className="container-page grid gap-12 lg:grid-cols-5">
          <div className="space-y-10 lg:col-span-2">
            <ContactDetails s={s} />
            <div>
              <h2 className="mb-4 text-2xl font-semibold">Follow us</h2>
              {hasSocials ? (
                <SocialLinks socials={s.socials} className="flex flex-wrap gap-3 [&_a]:border-wine-700/30 [&_a]:text-wine-800" />
              ) : (
                <Placeholder>Social media links will be added soon.</Placeholder>
              )}
            </div>
          </div>
          <div className="card p-6 sm:p-10 lg:col-span-3">
            <h2 className="mb-2 text-3xl font-semibold">Send us a message</h2>
            <p className="mb-8 text-lg text-ink-700">We usually reply within a few days.</p>
            <ContactForm />
          </div>
        </div>
      </section>
      <section id="location" className="scroll-mt-24 pb-20 sm:pb-28">
        <div className="container-page">
          <h2 className="mb-6 text-3xl font-semibold">Our Location</h2>
          <MapBlock s={s} />
        </div>
      </section>
    </>
  );
}
