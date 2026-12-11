import {
  CalendarDays,
  ExternalLink,
  HandHeart,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Newspaper,
  PlayCircle,
  Settings,
  Shapes,
  UserCog,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { Emblem } from "@/components/site/logo";
import { hasRole, requireStaff, ROLE_LABELS } from "@/lib/auth";
import type { AppRole } from "@/lib/types";
import { signOut } from "../actions";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; min: AppRole };

const NAV: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, min: "editor" }],
  },
  {
    heading: "Content",
    items: [
      { href: "/admin/events", label: "Events", icon: CalendarDays, min: "editor" },
      { href: "/admin/sermons", label: "Sermons", icon: PlayCircle, min: "editor" },
      { href: "/admin/gallery", label: "Gallery", icon: Images, min: "editor" },
      { href: "/admin/announcements", label: "Announcements", icon: Megaphone, min: "editor" },
      { href: "/admin/testimonies", label: "Testimonies", icon: MessageSquareQuote, min: "editor" },
      { href: "/admin/ministries", label: "Ministries", icon: Shapes, min: "editor" },
      { href: "/admin/leaders", label: "Leadership", icon: UserRound, min: "editor" },
    ],
  },
  {
    heading: "Inbox",
    items: [
      { href: "/admin/prayer-requests", label: "Prayer Requests", icon: HandHeart, min: "admin" },
      { href: "/admin/messages", label: "Messages", icon: Mail, min: "admin" },
      { href: "/admin/subscribers", label: "Subscribers", icon: Newspaper, min: "admin" },
    ],
  },
  {
    heading: "Administration",
    items: [
      { href: "/admin/settings", label: "Church Information", icon: Settings, min: "admin" },
      { href: "/admin/users", label: "Staff Accounts", icon: Users, min: "super_admin" },
      { href: "/admin/account", label: "My Account", icon: UserCog, min: "editor" },
    ],
  },
];

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const staff = await requireStaff();

  const nav = (
    <nav aria-label="Dashboard" className="space-y-6">
      {NAV.map((group) => {
        const items = group.items.filter((i) => hasRole(staff.role, i.min));
        if (!items.length) return null;
        return (
          <div key={group.heading}>
            <p className="mb-2 px-3 text-xs font-bold tracking-[0.2em] text-gold-400/80 uppercase">{group.heading}</p>
            <ul className="space-y-1">
              {items.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] font-medium text-cream-100/90 transition hover:bg-cream-50/10 hover:text-gold-300"
                  >
                    <Icon className="size-5 shrink-0" aria-hidden /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="space-y-3 border-t border-cream-50/10 pt-4">
      <div className="px-3">
        <p className="truncate text-base font-semibold text-cream-50">{staff.name}</p>
        <p className="text-sm text-gold-400">{ROLE_LABELS[staff.role]}</p>
      </div>
      <Link href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-[0.95rem] text-cream-100/90 hover:bg-cream-50/10">
        <ExternalLink className="size-5" aria-hidden /> View website
      </Link>
      <form action={signOut}>
        <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[0.95rem] text-cream-100/90 hover:bg-cream-50/10">
          <LogOut className="size-5" aria-hidden /> Sign out
        </button>
      </form>
    </div>
  );

  return (
    <div className="lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-72 shrink-0 flex-col overflow-y-auto bg-wine-950 p-5 lg:flex">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <Emblem className="size-11" />
          <span>
            <span className="block font-display text-lg font-semibold text-cream-50">House of Help</span>
            <span className="text-xs tracking-[0.2em] text-gold-400 uppercase">Dashboard</span>
          </span>
        </Link>
        <div className="flex-1">{nav}</div>
        {footer}
      </aside>

      {/* Mobile top bar */}
      <details className="group sticky top-0 z-30 bg-wine-950 lg:hidden">
        <summary className="flex h-16 cursor-pointer list-none items-center justify-between px-4 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-3">
            <Emblem className="size-9" />
            <span className="font-display text-lg font-semibold text-cream-50">Dashboard</span>
          </span>
          <span className="inline-flex size-11 items-center justify-center rounded-lg text-cream-50">
            <Menu className="size-6" aria-hidden />
            <span className="sr-only">Menu</span>
          </span>
        </summary>
        <div className="max-h-[calc(100dvh-4rem)] space-y-6 overflow-y-auto p-4">
          {nav}
          {footer}
        </div>
      </details>

      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-10">{children}</main>
    </div>
  );
}
