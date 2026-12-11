import type { Metadata } from "next";
import { PrayerForm } from "@/components/forms/prayer-form";
import { PageHero } from "@/components/site/ui";

export const metadata: Metadata = {
  title: "Prayer Request",
  description: "Send a confidential prayer request to the House of Help prayer team.",
  alternates: { canonical: "/prayer" },
};

export default function PrayerPage() {
  return (
    <>
      <PageHero
        eyebrow="Prayer Requests"
        title="We Will Pray With You"
        description="“The effectual fervent prayer of a righteous man availeth much.” — James 5:16"
      />
      <section className="py-16 sm:py-24">
        <div className="container-page max-w-3xl">
          <div className="card p-6 sm:p-10">
            <h2 className="mb-2 text-3xl font-semibold">Send a prayer request</h2>
            <p className="mb-8 text-lg text-ink-700">
              Share as much or as little as you like. Your name and contact details are optional.
            </p>
            <PrayerForm />
          </div>
        </div>
      </section>
    </>
  );
}
