"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_CATEGORIES, type GalleryCategory, type GalleryImage } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [cat, setCat] = useState<GalleryCategory | "all">("all");
  const [index, setIndex] = useState<number | null>(null);
  const present = (Object.keys(GALLERY_CATEGORIES) as GalleryCategory[]).filter((c) => images.some((i) => i.category === c));
  const shown = cat === "all" ? images : images.filter((i) => i.category === cat);

  return (
    <div>
      {present.length > 1 && (
        <div role="group" aria-label="Filter photos" className="mb-10 flex flex-wrap justify-center gap-2">
          {(["all", ...present] as const).map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "min-h-11 rounded-full border px-5 text-base font-semibold transition",
                cat === c ? "border-wine-800 bg-wine-800 text-cream-50" : "border-wine-700/25 text-wine-800 hover:bg-wine-100",
              )}
            >
              {c === "all" ? "All photos" : GALLERY_CATEGORIES[c]}
            </button>
          ))}
        </div>
      )}

      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5">
        {shown.map((img, i) => (
          <li key={img.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden rounded-2xl shadow-soft"
              aria-label={`View larger: ${img.title || GALLERY_CATEGORIES[img.category]}`}
            >
              <Image
                src={img.image_url}
                alt={img.title || img.caption || GALLERY_CATEGORIES[img.category]}
                width={800}
                height={600}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full transition duration-500 group-hover:scale-105"
              />
              {(img.title || img.caption) && (
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-wine-950/85 to-transparent p-4 pt-10 text-left text-base font-semibold text-cream-50 opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  {img.title || img.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      {index !== null && shown[index] && (
        <Lightbox images={shown} index={index} onChange={setIndex} onClose={() => setIndex(null)} />
      )}
    </div>
  );
}

function Lightbox({
  images,
  index,
  onChange,
  onClose,
}: {
  images: GalleryImage[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const img = images[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const prev = useCallback(() => onChange((index - 1 + images.length) % images.length), [index, images.length, onChange]);
  const next = useCallback(() => onChange((index + 1) % images.length), [index, images.length, onChange]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, prev, next]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={img.title || "Photo viewer"}
      className="fixed inset-0 z-50 flex flex-col bg-ink-900/95"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between p-4 text-cream-100">
        <p className="text-base">
          {index + 1} / {images.length}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex size-12 items-center justify-center rounded-full hover:bg-cream-50/10"
          aria-label="Close"
        >
          <X className="size-7" />
        </button>
      </div>
      <div className="relative flex flex-1 items-center justify-center px-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="relative h-full max-h-[75vh] w-full max-w-5xl">
          <Image
            src={img.image_url}
            alt={img.title || img.caption || GALLERY_CATEGORIES[img.category]}
            fill
            sizes="100vw"
            className="object-contain"
          />
        </div>
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              className="absolute left-2 inline-flex size-14 items-center justify-center rounded-full bg-ink-900/60 text-cream-50 hover:bg-ink-900 sm:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-8" />
            </button>
            <button
              type="button"
              onClick={next}
              className="absolute right-2 inline-flex size-14 items-center justify-center rounded-full bg-ink-900/60 text-cream-50 hover:bg-ink-900 sm:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="size-8" />
            </button>
          </>
        )}
      </div>
      <div className="p-5 text-center text-cream-100">
        {img.title && <p className="text-lg font-semibold">{img.title}</p>}
        {img.caption && <p className="text-base text-cream-100/80">{img.caption}</p>}
        <p className="text-sm text-cream-100/60">
          {GALLERY_CATEGORIES[img.category]}
          {img.taken_on ? ` · ${formatDate(img.taken_on)}` : ""}
        </p>
      </div>
    </div>
  );
}
