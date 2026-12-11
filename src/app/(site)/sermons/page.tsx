import type { Metadata } from "next";
import { PlayCircle } from "lucide-react";
import { SocialLinks } from "@/components/site/social-icons";
import { EmptyState, PageHero } from "@/components/site/ui";
import { getSermons, getSettings } from "@/lib/data";
import { SermonLibrary } from "./sermon-library";

export const metadata: Metadata = {
  title: "Sermons & Teachings",
  description: "Watch and listen to sermons and Bible teachings from Jesus Ministries of Help International (House of Help).",
  alternates: { canonical: "/sermons" },
};

export default async function SermonsPage() {
  const [sermons, settings] = await Promise.all([getSermons(), getSettings()]);
  const { youtube, facebook } = settings.socials;
  const watchLinks = { youtube, facebook };
  const hasWatchLinks = Boolean(youtube || facebook);
  return (
    <>
      <PageHero
        eyebrow="Sermons & Teachings"
        title="Grow in the Word"
        description="“So then faith cometh by hearing, and hearing by the word of God.” — Romans 10:17"
      />
      <section className="py-16 sm:py-24">
        <div className="container-page">
          {hasWatchLinks && (
            <div className="card mb-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <h2 className="text-2xl font-semibold">Watch us online</h2>
                <p className="mt-1 text-lg text-ink-700">
                  Follow our services and teachings on {youtube && facebook ? "YouTube and Facebook" : youtube ? "YouTube" : "Facebook"}.
                </p>
              </div>
              <SocialLinks socials={watchLinks} className="flex flex-wrap gap-3 [&_a]:border-wine-700/30 [&_a]:text-wine-800" />
            </div>
          )}
          {sermons.length === 0 ? (
            <EmptyState title="Sermons coming soon" icon={<PlayCircle className="size-8" />}>
              Video and audio teachings will be published here. Please check back soon.
            </EmptyState>
          ) : (
            <SermonLibrary sermons={sermons} />
          )}
        </div>
      </section>
    </>
  );
}
