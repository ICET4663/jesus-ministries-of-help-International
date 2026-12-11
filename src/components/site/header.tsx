"use client";

import { HandHeart, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { MORE_LINKS, NAV_LINKS } from "./nav-links";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

type NavItem = { href: string; label: string };

/** Links with the current page highlighted. Reads the URL, so it sits behind Suspense. */
function ActiveLinks(props: { items: readonly NavItem[]; linkClass: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <LinkList {...props} pathname={pathname} />;
}

function LinkList({
  items,
  linkClass,
  onNavigate,
  pathname,
}: {
  items: readonly NavItem[];
  linkClass: string;
  onNavigate?: () => void;
  pathname: string | null;
}) {
  return (
    <>
      {items.map((l) => (
        <li key={l.href}>
          <Link
            href={l.href}
            onClick={onNavigate}
            aria-current={pathname && isActive(pathname, l.href) ? "page" : undefined}
            className={linkClass}
          >
            {l.label}
          </Link>
        </li>
      ))}
    </>
  );
}

function NavLinks(props: { items: readonly NavItem[]; linkClass: string; onNavigate?: () => void }) {
  return (
    <Suspense fallback={<LinkList {...props} pathname={null} />}>
      <ActiveLinks {...props} />
    </Suspense>
  );
}

const DESKTOP_LINK = cn(
  "relative rounded-full px-3 py-2 text-[0.95rem] font-medium text-cream-100 transition hover:text-gold-300",
  "aria-[current=page]:text-gold-300 after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold-400 after:transition aria-[current=page]:after:scale-x-100",
);
const MOBILE_LINK = "flex min-h-14 items-center text-xl font-medium text-cream-50 aria-[current=page]:text-gold-300";

export function Header({
  name,
  shortName,
  logoUrl,
}: {
  name: string;
  shortName: string;
  logoUrl: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors duration-300",
        scrolled ? "border-gold-500/25 bg-wine-950/95 backdrop-blur" : "border-transparent bg-wine-950",
      )}
    >
      <div className="container-page flex h-20 items-center justify-between gap-3">
        <Link href="/" className="min-w-0 rounded-lg" aria-label={`${name} – home`}>
          <Logo name={name} shortName={shortName} logoUrl={logoUrl} />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            <NavLinks items={NAV_LINKS} linkClass={DESKTOP_LINK} />
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/search"
            className="hidden rounded-full p-3 text-cream-100 transition hover:bg-cream-50/10 hover:text-gold-300 sm:inline-flex"
            aria-label="Search the website"
          >
            <Search className="size-5" />
          </Link>
          <Link href="/prayer" className="btn-gold hidden min-h-11 px-5 py-2 text-[0.95rem] whitespace-nowrap md:inline-flex">
            <HandHeart className="size-5" aria-hidden /> Prayer Request
          </Link>
          <button
            type="button"
            className="inline-flex size-12 items-center justify-center rounded-full text-cream-50 hover:bg-cream-50/10 xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="size-7" /> : <Menu className="size-7" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-20 bottom-0 z-40 overflow-y-auto bg-wine-950 xl:hidden">
          <nav aria-label="Mobile" className="container-page py-6">
            <ul className="divide-y divide-cream-50/10">
              <NavLinks items={[...NAV_LINKS, ...MORE_LINKS]} linkClass={MOBILE_LINK} onNavigate={() => setOpen(false)} />
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
