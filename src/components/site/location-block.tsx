import { Mail, MapPin, Navigation, Phone } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { displayPhone, mapsDirectionsHref, mapsEmbedSrc, telHref, whatsappHref } from "@/lib/utils";
import { RichText } from "./ui";
import { WhatsAppIcon } from "./whatsapp-button";

export function ContactDetails({ s }: { s: SiteSettings }) {
  const wa = whatsappHref(s.whatsapp_number, `Hello ${s.short_name}, I have an enquiry.`);
  return (
    <ul className="space-y-6 text-lg">
      {s.address && (
        <li className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-wine-800 text-gold-300">
            <MapPin className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold text-wine-900">Address</span>
            <span className="whitespace-pre-line text-ink-700">{s.address}</span>
          </span>
        </li>
      )}
      {s.phone_numbers.length > 0 && (
        <li className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-wine-800 text-gold-300">
            <Phone className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold text-wine-900">Call us</span>
            {s.phone_numbers.map((p) => (
              <a key={p} href={telHref(p)} className="block text-wine-700 underline-offset-4 hover:underline">
                {displayPhone(p)}
              </a>
            ))}
          </span>
        </li>
      )}
      {wa && (
        <li className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#1f9e55] text-white">
            <WhatsAppIcon className="size-6" />
          </span>
          <span>
            <span className="block font-semibold text-wine-900">WhatsApp</span>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="text-wine-700 underline-offset-4 hover:underline">
              Chat with us on WhatsApp
            </a>
          </span>
        </li>
      )}
      {s.email && (
        <li className="flex gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-wine-800 text-gold-300">
            <Mail className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold text-wine-900">Email</span>
            <a href={`mailto:${s.email}`} className="break-all text-wine-700 underline-offset-4 hover:underline">
              {s.email}
            </a>
          </span>
        </li>
      )}
    </ul>
  );
}

export function MapBlock({ s }: { s: SiteSettings }) {
  if (!s.map_query) return null;
  return (
    <div className="card overflow-hidden">
      <iframe
        title={`Map showing ${s.church_name}`}
        src={mapsEmbedSrc(s.map_query)}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-96 w-full border-0"
      />
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex-1">
          <h3 className="mb-2 text-xl font-semibold">Directions</h3>
          {s.directions ? (
            <RichText text={s.directions} className="text-base" />
          ) : (
            <p className="text-base text-ink-700">
              Use the button to get turn-by-turn directions in Google Maps, or call us and we will guide you.
            </p>
          )}
        </div>
        <a
          href={mapsDirectionsHref(s.map_query)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-wine shrink-0"
        >
          <Navigation className="size-5" aria-hidden /> Get directions
        </a>
      </div>
    </div>
  );
}
