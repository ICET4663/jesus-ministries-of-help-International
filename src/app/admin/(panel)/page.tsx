import { CalendarPlus, HandHeart, ImagePlus, Mail, Megaphone, MessageSquareQuote, PlaySquare } from "lucide-react";
import Link from "next/link";
import { AdminHeader, Notice, Panel } from "@/components/admin/admin-ui";
import { hasRole, requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { todayInLagos } from "@/lib/utils";

async function count(table: string, filter?: { eq?: [string, string]; gte?: [string, string] }) {
  const supabase = await serverClient();
  let q = supabase.from(table).select("id", { count: "exact", head: true });
  if (filter?.eq) q = q.eq(...filter.eq);
  if (filter?.gte) q = q.gte(...filter.gte);
  const { count: n } = await q;
  return n ?? 0;
}

export default async function DashboardPage({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  const isAdmin = hasRole(staff.role, "admin");
  const today = todayInLagos();

  const [pendingTestimonies, upcomingEvents, sermons, photos, newPrayers, newMessages, subscribers] = await Promise.all([
    count("testimonies", { eq: ["status", "pending"] }),
    count("events", { gte: ["start_date", today] }),
    count("sermons"),
    count("gallery_images"),
    isAdmin ? count("prayer_requests", { eq: ["status", "new"] }) : Promise.resolve(0),
    isAdmin ? count("contact_messages", { eq: ["status", "new"] }) : Promise.resolve(0),
    isAdmin ? count("newsletter_subscribers") : Promise.resolve(0),
  ]);

  const attention = [
    { label: "Testimonies awaiting approval", value: pendingTestimonies, href: "/admin/testimonies", icon: MessageSquareQuote, show: true },
    { label: "New prayer requests", value: newPrayers, href: "/admin/prayer-requests", icon: HandHeart, show: isAdmin },
    { label: "New messages", value: newMessages, href: "/admin/messages", icon: Mail, show: isAdmin },
  ].filter((a) => a.show);

  const stats = [
    { label: "Upcoming events", value: upcomingEvents, href: "/admin/events" },
    { label: "Sermons", value: sermons, href: "/admin/sermons" },
    { label: "Gallery photos", value: photos, href: "/admin/gallery" },
    ...(isAdmin ? [{ label: "Newsletter subscribers", value: subscribers, href: "/admin/subscribers" }] : []),
  ];

  const quick = [
    { label: "Add an event", href: "/admin/events/new", icon: CalendarPlus },
    { label: "Publish a sermon", href: "/admin/sermons/new", icon: PlaySquare },
    { label: "Upload photos", href: "/admin/gallery#upload", icon: ImagePlus },
    { label: "Post an announcement", href: "/admin/announcements/new", icon: Megaphone },
  ];

  return (
    <>
      <AdminHeader title={`Welcome, ${staff.name.split(" ")[0]}`} description="Here is what is happening on the website." />
      {sp.denied && <Notice>Your role does not have access to that section. Please ask a Super Admin if you need it.</Notice>}

      <section className="mb-10 grid gap-4 md:grid-cols-3">
        {attention.map(({ label, value, href, icon: Icon }) => (
          <Link key={href} href={href} className="group">
            <Panel className={`flex items-center gap-4 p-6 transition group-hover:shadow-md ${value > 0 ? "border-gold-500/60 bg-gold-100/40" : ""}`}>
              <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-wine-800 text-gold-300">
                <Icon className="size-7" aria-hidden />
              </span>
              <span>
                <span className="block text-3xl font-bold text-wine-900">{value}</span>
                <span className="text-base text-ink-700">{label}</span>
              </span>
            </Panel>
          </Link>
        ))}
      </section>

      <section className="mb-10">
        <h2 className="mb-4 text-2xl font-semibold">Quick actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quick.map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="btn-wine justify-start rounded-xl px-5 py-4">
              <Icon className="size-5" aria-hidden /> {label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">At a glance</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((s) => (
            <Link key={s.href} href={s.href}>
              <Panel className="p-6 transition hover:shadow-md">
                <p className="text-3xl font-bold text-wine-900">{s.value}</p>
                <p className="text-base text-ink-500">{s.label}</p>
              </Panel>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
