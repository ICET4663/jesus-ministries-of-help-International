import type { Metadata } from "next";
import { Search } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { PageHero } from "@/components/site/ui";
import { getEvents, getMinistries, getSermons, getTestimonies } from "@/lib/data";
import { formatDate, formatDateRange, truncate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Search",
  description: "Search sermons, events, ministries and pages on the House of Help website.",
  robots: { index: false },
};

const PAGES = [
  { title: "About Us", href: "/about", text: "history vision mission help group get involved join anthem psalm 45 core values statement of faith leadership welcome" },
  { title: "Plan Your Visit", href: "/plan-your-visit", text: "service times what to expect first visit directions location" },
  { title: "Prayer Request", href: "/prayer", text: "prayer request pray confidential help" },
  { title: "Give", href: "/give", text: "give giving tithes offerings donations bank transfer support" },
  { title: "Contact Us", href: "/contact", text: "contact phone whatsapp email address map directions" },
  { title: "Gallery", href: "/gallery", text: "photos pictures gallery images" },
  { title: "Testimonies", href: "/testimonies", text: "testimony testimonies share what god has done" },
  { title: "Ministries", href: "/ministries", text: "ministries departments youth children prayer worship evangelism welfare" },
];

type Result = { kind: string; title: string; href: string; meta?: string; snippet?: string };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <>
      <PageHero eyebrow="Search" title="Search the Website" />
      <section className="py-14 sm:py-20">
        <div className="container-page max-w-4xl">
          <Suspense fallback={<SearchForm />}>
            <Results searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </>
  );
}

function SearchForm({ q = "" }: { q?: string }) {
  return (
    <form action="/search" role="search" className="mb-10 flex flex-col gap-3 sm:flex-row">
      <label htmlFor="site-search" className="sr-only">
        Search
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-500" aria-hidden />
        <input
          id="site-search"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Sermons, events, topics…"
          className="field pl-12 text-lg"
          maxLength={80}
        />
      </div>
      <button type="submit" className="btn-wine">
        Search
      </button>
    </form>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 80);
  if (!q) return <SearchForm />;

  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (...fields: Array<string | null | undefined>) => {
    const hay = fields.filter(Boolean).join(" ").toLowerCase();
    return terms.every((t) => hay.includes(t));
  };

  const [sermons, events, ministries, testimonies] = await Promise.all([
    getSermons(),
    getEvents(),
    getMinistries(),
    getTestimonies(),
  ]);

  const results: Result[] = [
    ...sermons
      .filter((s) => matches(s.title, s.description, s.minister, s.scripture, s.category, s.topics.join(" ")))
      .map((s) => ({
        kind: "Sermon",
        title: s.title,
        href: `/sermons/${s.slug}`,
        meta: [s.minister, formatDate(s.preached_on)].filter(Boolean).join(" · "),
        snippet: truncate(s.description, 180),
      })),
    ...[...events.upcoming, ...events.past]
      .filter((e) => matches(e.title, e.theme, e.scripture, e.summary, e.description, e.venue))
      .map((e) => ({
        kind: "Event",
        title: e.title,
        href: `/events/${e.slug}`,
        meta: formatDateRange(e.start_date, e.end_date),
        snippet: truncate(e.summary ?? e.description, 180),
      })),
    ...ministries
      .filter((m) => matches(m.name, m.summary, m.description))
      .map((m) => ({ kind: "Ministry", title: m.name, href: `/ministries#${m.slug}`, snippet: truncate(m.summary, 180) })),
    ...testimonies
      .filter((t) => matches(t.title, t.body))
      .map((t) => ({ kind: "Testimony", title: t.title, href: "/testimonies", snippet: truncate(t.body, 180) })),
    ...PAGES.filter((p) => matches(p.title, p.text)).map((p) => ({ kind: "Page", title: p.title, href: p.href })),
  ];

  return (
    <>
      <SearchForm q={q} />
      <p className="mb-6 text-lg text-ink-700" aria-live="polite">
        {results.length} {results.length === 1 ? "result" : "results"} for <strong>“{q}”</strong>
      </p>
      {results.length === 0 ? (
        <p className="text-lg text-ink-700">
          Nothing found. Try a different word, or{" "}
          <Link href="/contact" className="font-semibold text-wine-700 underline">
            contact us
          </Link>
          .
        </p>
      ) : (
        <ul className="space-y-4">
          {results.map((r) => (
            <li key={`${r.kind}-${r.href}-${r.title}`}>
              <Link href={r.href} className="card block p-6 transition hover:shadow-glow">
                <span className="eyebrow text-xs">{r.kind}</span>
                <span className="mt-1 block font-display text-2xl font-semibold text-wine-900">{r.title}</span>
                {r.meta && <span className="mt-1 block text-base text-ink-500">{r.meta}</span>}
                {r.snippet && <span className="mt-2 block text-base text-ink-700">{r.snippet}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
