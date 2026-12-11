import type { Socials } from "@/lib/types";

const PATHS: Record<keyof Socials, { label: string; d: string }> = {
  facebook: {
    label: "Facebook",
    d: "M13.5 21v-7.5h2.5l.4-3H13.5V8.6c0-.9.25-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21z",
  },
  youtube: {
    label: "YouTube",
    d: "M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8M10 15V9l5.2 3z",
  },
  instagram: {
    label: "Instagram",
    d: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2m0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6m5.9-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0M21 8.3c0-1.5-.4-2.8-1.5-3.8S17.2 3 15.7 3C14.1 2.9 9.9 2.9 8.3 3 6.8 3 5.5 3.4 4.5 4.5S3 6.8 3 8.3c-.1 1.6-.1 5.8 0 7.4 0 1.5.4 2.8 1.5 3.8s2.3 1.5 3.8 1.5c1.6.1 5.8.1 7.4 0 1.5 0 2.8-.4 3.8-1.5s1.5-2.3 1.5-3.8c.1-1.6.1-5.8 0-7.4m-2 9.1a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4a3 3 0 0 1-1.7-1.7c-.5-1.2-.4-4-.4-5.4s-.1-4.1.4-5.3a3 3 0 0 1 1.7-1.7C7.9 4.5 10.7 4.6 12 4.6s4.1-.1 5.3.4A3 3 0 0 1 19 6.7c.5 1.2.4 4 .4 5.3s.1 4.2-.4 5.4",
  },
  x: {
    label: "X (Twitter)",
    d: "M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.3 4.7H5.5z",
  },
  tiktok: {
    label: "TikTok",
    d: "M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6",
  },
};

export function SocialLinks({ socials, className }: { socials: Socials; className?: string }) {
  const entries = (Object.keys(PATHS) as Array<keyof Socials>).filter((k) => socials[k]);
  if (entries.length === 0) return null;
  return (
    <ul className={className ?? "flex flex-wrap gap-2"}>
      {entries.map((k) => (
        <li key={k}>
          <a
            href={socials[k]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${PATHS[k].label} (opens in a new tab)`}
            className="inline-flex size-11 items-center justify-center rounded-full border border-gold-500/40 text-gold-300 transition hover:bg-gold-500 hover:text-wine-950"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
              <path d={PATHS[k].d} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
