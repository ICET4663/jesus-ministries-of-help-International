import { Headphones, PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Sermon } from "@/lib/types";
import { formatDate, truncate, youtubeId } from "@/lib/utils";
import { Emblem } from "./logo";

export function sermonThumb(s: Sermon) {
  if (s.thumbnail_url) return s.thumbnail_url;
  const id = youtubeId(s.youtube_url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function SermonCard({ sermon }: { sermon: Sermon }) {
  const thumb = sermonThumb(sermon);
  const hasVideo = Boolean(youtubeId(sermon.youtube_url));
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-glow">
      <Link href={`/sermons/${sermon.slug}`} className="flex h-full flex-col">
        <div className="bg-sanctuary relative aspect-video overflow-hidden">
          {thumb ? (
            <Image
              src={thumb}
              alt=""
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Emblem className="size-16 opacity-80" />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-wine-950/25 transition group-hover:bg-wine-950/40">
            {hasVideo ? (
              <PlayCircle className="size-16 text-cream-50 drop-shadow-lg" aria-hidden />
            ) : sermon.audio_url ? (
              <Headphones className="size-14 text-cream-50 drop-shadow-lg" aria-hidden />
            ) : null}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-6">
          {sermon.category && <p className="eyebrow text-xs">{sermon.category}</p>}
          <h3 className="text-xl font-semibold group-hover:text-wine-600">{sermon.title}</h3>
          {sermon.description && <p className="text-base text-ink-700">{truncate(sermon.description, 110)}</p>}
          <p className="mt-auto pt-2 text-[0.95rem] text-ink-500">
            {[sermon.minister, formatDate(sermon.preached_on)].filter(Boolean).join(" · ")}
          </p>
        </div>
      </Link>
    </article>
  );
}
