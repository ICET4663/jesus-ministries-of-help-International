"use client";

import { Play } from "lucide-react";
import { useState } from "react";

/**
 * Shows the video thumbnail first and only loads YouTube when the visitor
 * presses play. This keeps pages fast, especially on mobile data.
 */
export function YouTubePlayer({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-ink-900 shadow-soft">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 size-full"
          aria-label={`Play video: ${title}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- external thumbnail, loaded once */}
          <img
            src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            className="size-full object-cover opacity-85 transition group-hover:opacity-100"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-20 items-center justify-center rounded-full bg-gold-500 text-wine-950 shadow-lg transition group-hover:scale-110">
              <Play className="ml-1 size-9" fill="currentColor" aria-hidden />
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
