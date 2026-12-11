import { Megaphone } from "lucide-react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import { getAnnouncements, getSettings } from "@/lib/data";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

async function AnnouncementBar() {
  const items = await getAnnouncements();
  const a = items[0];
  if (!a) return null;
  const external = a.link_url?.startsWith("http");
  return (
    <div className="bg-gold-500 text-wine-950">
      <div className="container-page flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2.5 text-center text-base">
        <Megaphone className="size-5 shrink-0" aria-hidden />
        <strong>{a.title}</strong>
        {a.body && <span className="hidden sm:inline">{a.body}</span>}
        {a.link_url && (
          <Link
            href={a.link_url}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="font-semibold underline underline-offset-4 hover:no-underline"
          >
            {a.link_label || "Learn more"}
          </Link>
        )}
      </div>
    </div>
  );
}

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, year] = await Promise.all([getSettings(), currentYear()]);
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-gold-500 px-4 py-3 font-semibold text-wine-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to main content
      </a>
      <AnnouncementBar />
      <Header name={settings.church_name} shortName={settings.short_name} logoUrl={settings.logo_url} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} year={year} />
      <WhatsAppButton number={settings.whatsapp_number} churchName={settings.short_name} />
    </>
  );
}
