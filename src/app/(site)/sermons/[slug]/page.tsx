import type { Metadata } from "next";
import { ArrowLeft, BookOpen, CalendarDays, Download, Headphones, UserRound } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SermonCard, sermonThumb } from "@/components/site/sermon-card";
import { RichText } from "@/components/site/ui";
import { YouTubePlayer } from "@/components/site/youtube-player";
import { getSermon, getSermons } from "@/lib/data";
import { formatDate, truncate, youtubeId } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/sermons/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const sermon = await getSermon(slug);
  if (!sermon) return { title: "Sermon not found" };
  const thumb = sermonThumb(sermon);
  return {
    title: sermon.title,
    description: truncate(sermon.description ?? `${sermon.title}${sermon.minister ? ` by ${sermon.minister}` : ""}`, 160),
    alternates: { canonical: `/sermons/${sermon.slug}` },
    openGraph: { title: sermon.title, images: thumb ? [thumb] : undefined },
  };
}

export default function SermonPage({ params }: PageProps<"/sermons/[slug]">) {
  return (
    <Suspense fallback={<div className="bg-sanctuary h-[60vh]" aria-busy="true" />}>
      <SermonDetail params={params} />
    </Suspense>
  );
}

async function SermonDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [sermon, all] = await Promise.all([getSermon(slug), getSermons()]);
  if (!sermon) notFound();
  const videoId = youtubeId(sermon.youtube_url);
  const related = all
    .filter((s) => s.id !== sermon.id && (s.category === sermon.category || s.topics.some((t) => sermon.topics.includes(t))))
    .slice(0, 3);

  return (
    <article>
      <header className="bg-sanctuary relative overflow-hidden text-cream-50">
        <div className="light-rays pointer-events-none absolute inset-0" aria-hidden />
        <div className="container-page relative py-12 sm:py-16">
          <Link href="/sermons" className="mb-6 inline-flex items-center gap-2 text-base text-gold-300 hover:underline">
            <ArrowLeft className="size-5" aria-hidden /> Sermon library
          </Link>
          {sermon.category && <p className="eyebrow mb-3 text-gold-400">{sermon.category}</p>}
          <h1 className="max-w-4xl text-4xl font-bold text-cream-50 sm:text-5xl">{sermon.title}</h1>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-lg text-cream-100/90">
            {sermon.minister && (
              <li className="flex items-center gap-2">
                <UserRound className="size-5 text-gold-400" aria-hidden /> {sermon.minister}
              </li>
            )}
            {sermon.preached_on && (
              <li className="flex items-center gap-2">
                <CalendarDays className="size-5 text-gold-400" aria-hidden /> {formatDate(sermon.preached_on)}
              </li>
            )}
            {sermon.scripture && (
              <li className="flex items-center gap-2">
                <BookOpen className="size-5 text-gold-400" aria-hidden /> {sermon.scripture}
              </li>
            )}
          </ul>
        </div>
      </header>

      <div className="container-page max-w-5xl space-y-10 py-14">
        {videoId && <YouTubePlayer id={videoId} title={sermon.title} />}

        {sermon.audio_url && (
          <div className="card p-6">
            <h2 className="mb-4 flex items-center gap-3 text-2xl font-semibold">
              <Headphones className="size-6 text-gold-600" aria-hidden /> Listen
            </h2>
            <audio controls preload="none" src={sermon.audio_url} className="w-full">
              Your browser does not support audio playback.{" "}
              <a href={sermon.audio_url}>Download the audio</a>.
            </audio>
            <a href={sermon.audio_url} download className="mt-4 inline-flex items-center gap-2 text-base font-semibold text-wine-700 hover:underline">
              <Download className="size-5" aria-hidden /> Download audio
            </a>
          </div>
        )}

        {sermon.description && (
          <div>
            <h2 className="mb-4 text-3xl font-semibold">About this message</h2>
            <RichText text={sermon.description} />
          </div>
        )}

        {sermon.topics.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Topics">
            {sermon.topics.map((t) => (
              <li key={t} className="rounded-full bg-wine-100 px-4 py-1.5 text-sm font-semibold text-wine-800">
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>

      {related.length > 0 && (
        <section className="bg-cream-200/60 py-16">
          <div className="container-page">
            <h2 className="mb-8 text-3xl font-semibold">Related messages</h2>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <SermonCard key={s.id} sermon={s} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
