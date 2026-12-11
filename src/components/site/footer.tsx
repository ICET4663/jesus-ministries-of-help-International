import { MapPin, Phone, Mail } from "lucide-react";
import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import type { SiteSettings } from "@/lib/types";
import { displayPhone, telHref } from "@/lib/utils";
import { Logo } from "./logo";
import { MORE_LINKS, NAV_LINKS } from "./nav-links";
import { SocialLinks } from "./social-icons";

export function Footer({ settings, year }: { settings: SiteSettings; year: number }) {
  return (
    <footer className="bg-sanctuary relative overflow-hidden text-cream-100">
      <div className="light-rays pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="container-page relative py-16">
        <div className="mb-12 flex flex-col items-center gap-3 text-center">
          <p className="font-display text-3xl font-bold tracking-wide text-gold-300 sm:text-4xl">JESUS IS LORD!</p>
          <p className="text-lg text-cream-100/85">Come Expecting. Leave Rejoicing!</p>
          <div className="gold-rule mt-2" />
        </div>

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <Logo name={settings.church_name} shortName={settings.short_name} logoUrl={settings.logo_url} />
            {settings.tagline && <p className="text-base text-cream-100/80">{settings.tagline}</p>}
            <SocialLinks socials={settings.socials} />
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-gold-400 uppercase">Explore</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-base">
              {[...NAV_LINKS.slice(1), ...MORE_LINKS].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-cream-100/85 hover:text-gold-300 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-gold-400 uppercase">Visit &amp; Contact</h2>
            <ul className="space-y-4 text-base">
              {settings.address && (
                <li className="flex gap-3">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold-400" aria-hidden />
                  <span className="whitespace-pre-line text-cream-100/85">{settings.address}</span>
                </li>
              )}
              {settings.phone_numbers.map((p) => (
                <li key={p} className="flex gap-3">
                  <Phone className="mt-1 size-5 shrink-0 text-gold-400" aria-hidden />
                  <a href={telHref(p)} className="text-cream-100/85 hover:text-gold-300">
                    {displayPhone(p)}
                  </a>
                </li>
              ))}
              {settings.email && (
                <li className="flex gap-3">
                  <Mail className="mt-1 size-5 shrink-0 text-gold-400" aria-hidden />
                  <a href={`mailto:${settings.email}`} className="break-all text-cream-100/85 hover:text-gold-300">
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-bold tracking-[0.2em] text-gold-400 uppercase">Stay Connected</h2>
            <p className="mb-4 text-base text-cream-100/80">
              Receive news of upcoming programmes, conventions and special services.
            </p>
            <NewsletterForm />
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-cream-50/10 pt-6 pb-16 text-sm text-cream-100/60 sm:flex-row sm:pr-20 sm:pb-0">
          <p>
            © {year} {settings.church_name}. All rights reserved.
          </p>
          <Link href="/admin" className="hover:text-gold-300">
            Staff login
          </Link>
        </div>
      </div>
    </footer>
  );
}
