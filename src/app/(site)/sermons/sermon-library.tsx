"use client";

import { Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { SermonCard } from "@/components/site/sermon-card";
import type { Sermon } from "@/lib/types";
import { cn } from "@/lib/utils";

const uniq = (values: Array<string | null | undefined>) =>
  Array.from(new Set(values.filter((v): v is string => Boolean(v && v.trim())))).sort((a, b) => a.localeCompare(b));

export function SermonLibrary({ sermons }: { sermons: Sermon[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [minister, setMinister] = useState("");
  const [topic, setTopic] = useState("");
  const [media, setMedia] = useState<"" | "video" | "audio">("");
  const q = useDeferredValue(query.trim().toLowerCase());

  const categories = useMemo(() => uniq(sermons.map((s) => s.category)), [sermons]);
  const ministers = useMemo(() => uniq(sermons.map((s) => s.minister)), [sermons]);
  const topics = useMemo(() => uniq(sermons.flatMap((s) => s.topics)), [sermons]);

  const results = sermons.filter((s) => {
    if (category && s.category !== category) return false;
    if (minister && s.minister !== minister) return false;
    if (topic && !s.topics.includes(topic)) return false;
    if (media === "video" && !s.youtube_url) return false;
    if (media === "audio" && !s.audio_url) return false;
    if (!q) return true;
    return [s.title, s.description, s.minister, s.scripture, s.category, ...s.topics]
      .filter(Boolean)
      .some((v) => v!.toLowerCase().includes(q));
  });

  const filtersActive = Boolean(query || category || minister || topic || media);
  const reset = () => {
    setQuery("");
    setCategory("");
    setMinister("");
    setTopic("");
    setMedia("");
  };

  return (
    <div>
      <div className="card mb-10 grid gap-4 p-5 sm:p-6 md:grid-cols-2 lg:grid-cols-5">
        <div className="relative md:col-span-2">
          <label htmlFor="sermon-search" className="sr-only">
            Search sermons
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-500" aria-hidden />
          <input
            id="sermon-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title, scripture, topic…"
            className="field pl-12"
          />
        </div>
        <Select label="Category" value={category} onChange={setCategory} options={categories} />
        <Select label="Minister" value={minister} onChange={setMinister} options={ministers} />
        <div>
          <label htmlFor="sermon-media" className="sr-only">
            Format
          </label>
          <select id="sermon-media" value={media} onChange={(e) => setMedia(e.target.value as typeof media)} className="field">
            <option value="">Video &amp; audio</option>
            <option value="video">Video only</option>
            <option value="audio">Audio only</option>
          </select>
        </div>
        {topics.length > 0 && (
          <div className="flex flex-wrap gap-2 md:col-span-2 lg:col-span-5" role="group" aria-label="Filter by topic">
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={topic === t}
                onClick={() => setTopic(topic === t ? "" : t)}
                className={cn(
                  "min-h-10 rounded-full border px-4 text-sm font-semibold transition",
                  topic === t ? "border-wine-800 bg-wine-800 text-cream-50" : "border-wine-700/25 text-wine-800 hover:bg-wine-100",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-base text-ink-500" aria-live="polite">
          {results.length} {results.length === 1 ? "sermon" : "sermons"}
        </p>
        {filtersActive && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 text-base font-semibold text-wine-700 hover:underline">
            <X className="size-4" aria-hidden /> Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <p className="py-12 text-center text-lg text-ink-700">No sermons match your search.</p>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((s) => (
            <SermonCard key={s.id} sermon={s} />
          ))}
        </div>
      )}
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  const id = `sermon-${label.toLowerCase()}`;
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field" disabled={options.length === 0}>
        <option value="">All {label.toLowerCase()}s</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
