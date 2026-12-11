import {
  ArrowRight,
  CalendarDays,
  Clock,
  Compass,
  HandHeart,
  MapPin,
  Navigation,
  Phone,
  PlayCircle,
  Quote,
  Target,
  Eye,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { EventCard } from "@/components/site/event-card";
import { Emblem } from "@/components/site/logo";
import { Reveal } from "@/components/site/reveal";
import { SermonCard } from "@/components/site/sermon-card";
import { EmptyState, Placeholder, RichText, SectionHeading } from "@/components/site/ui";
import { getEvents, getLeaders, getSermons, getSettings, getTestimonies } from "@/lib/data";
import { PLACEHOLDER } from "@/lib/defaults";
import { displayPhone, mapsDirectionsHref, mapsEmbedSrc, telHref, truncate, whatsappHref } from "@/lib/utils";

export default async function HomePage() {
  const [settings, events, sermons, testimonies, leaders] = await Promise.all([
    getSettings(),
    getEvents(),
    getSermons(),
    getTestimonies(),
    getLeaders(),
  ]);
  const pastor = leaders.find((l) => l.photo_url);
  const featuredSermons = [...sermons].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3);
  const upcoming = events.upcoming.slice(0, 3);
  const latestPast = events.past[0];
  const shownTestimonies = testimonies.slice(0, 3);
  const whatsapp = whatsappHref(settings.whatsapp_number, `Hello ${settings.short_name}, I would like to visit.`);

  return (
    <>
      {/* HERO */}
      <section className="bg-sanctuary relative isolate overflow-hidden text-cream-50">
        {settings.hero_image_url && (
          <Image
            src={settings.hero_image_url}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-35"
          />
        )}
        <div className="light-rays pointer-events-none absolute inset-0 -z-10" aria-hidden />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-wine-950/80 to-transparent"
          aria-hidden
        />
        <div className="container-page flex min-h-[min(calc(100svh-5rem),52rem)] flex-col items-center justify-center py-20 text-center">
          <div className="hero-in">
            <Emblem className="mx-auto mb-6 size-20 drop-shadow-[0_0_30px_rgba(201,162,74,0.45)]" />
            <p className="mb-5 inline-flex items-center gap-3 rounded-full border border-gold-500/40 bg-wine-950/40 px-5 py-2 text-sm font-bold tracking-[0.3em] text-gold-300 uppercase">
              Jesus is Lord!
            </p>
          </div>
          <div className="hero-in hero-in-2">
            <h1 className="mx-auto max-w-5xl text-4xl leading-tight font-bold text-cream-50 sm:text-6xl lg:text-7xl">
              Welcome to <span className="text-gold-300">{settings.church_name}</span>
            </h1>
          </div>
          <div className="hero-in hero-in-3">
            <p className="mx-auto mt-6 max-w-2xl text-xl text-cream-100/90 sm:text-2xl">
              {settings.tagline ?? "A place of faith, hope, transformation and divine encounters."}
            </p>
            <p className="mt-4 font-display text-xl text-gold-300 italic">Come Expecting. Leave Rejoicing!</p>
          </div>
          <div className="hero-in hero-in-4">
            <div className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-center">
              <Link href="/plan-your-visit" className="btn-gold px-8 text-lg">
                <Compass className="size-5" aria-hidden /> Plan Your Visit
              </Link>
              <Link href="/about" className="btn-outline-light px-8 text-lg">
                Explore Our Ministry
              </Link>
              <Link href="/sermons" className="btn-outline-light px-8 text-lg">
                <PlayCircle className="size-5" aria-hidden /> Watch Sermons
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION + SERVICE TIMES */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow mb-3">Welcome Home</p>
            <h2 className="text-3xl font-bold sm:text-5xl">A family of faith in Akure, open to the world</h2>
            <div className="gold-rule mt-5" />
            <div className="prose-church mt-6">
              <p>
                {settings.church_name}, popularly known as <strong>{settings.short_name}</strong>, is a Christian
                ministry in Akure, Ondo State, Nigeria. Wherever you are, you are welcome to worship with us,
                grow in God&apos;s Word and experience His presence.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/about" className="btn-wine">
                About our church <ArrowRight className="size-5" aria-hidden />
              </Link>
              <Link href="/ministries" className="btn-outline">
                Our ministries
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="card relative overflow-hidden p-8">
              <div className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-wine-700 via-gold-500 to-wine-700" />
              <h3 className="flex items-center gap-3 text-2xl font-semibold">
                <Clock className="size-6 text-gold-600" aria-hidden /> Service Times
              </h3>
              {settings.service_times.length > 0 ? (
                <ul className="mt-6 divide-y divide-wine-900/10">
                  {settings.service_times.map((s, i) => (
                    <li key={i} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                      <span>
                        <span className="block text-lg font-semibold text-wine-900">{s.name}</span>
                        <span className="text-base text-ink-500">{s.day}</span>
                      </span>
                      <span className="text-lg font-semibold text-gold-700">{s.time}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <Placeholder className="mt-6">
                  Service days and times will be published here soon. Please call{" "}
                  {settings.phone_numbers[0] ? (
                    <a href={telHref(settings.phone_numbers[0])} className="font-semibold text-wine-700 underline">
                      {displayPhone(settings.phone_numbers[0])}
                    </a>
                  ) : (
                    "the church"
                  )}{" "}
                  for current times.
                </Placeholder>
              )}
              {settings.address && (
                <p className="mt-6 flex gap-3 text-base text-ink-700">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold-600" aria-hidden />
                  <span className="whitespace-pre-line">{settings.address}</span>
                </p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="bg-cream-200/60 py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Who We Are" title="Our Vision & Mission" />
          <div className="grid gap-8 md:grid-cols-2">
            {[
              { icon: Eye, title: "Our Vision", text: settings.vision },
              { icon: Target, title: "Our Mission", text: settings.mission },
            ].map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 0.1}>
                <div className="card h-full p-8 sm:p-10">
                  <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-wine-800 text-gold-300">
                    <Icon className="size-7" aria-hidden />
                  </div>
                  <h3 className="mb-4 text-2xl font-semibold">{title}</h3>
                  {text ? <RichText text={text} /> : <Placeholder>{PLACEHOLDER}</Placeholder>}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* EVENTS */}
      <section className="py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Events & Programmes"
            title={upcoming.length ? "Upcoming Programmes" : "Recent Programmes"}
            description="Conventions, special services, prayer meetings and revivals. Join us and come expecting."
          />
          {upcoming.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.map((e, i) => (
                <Reveal key={e.id} delay={i * 0.08}>
                  <EventCard event={e} />
                </Reveal>
              ))}
            </div>
          ) : latestPast ? (
            <div className="mx-auto max-w-md">
              <p className="mb-6 text-center text-lg text-ink-700">
                New programmes will be announced here soon. Our most recent:
              </p>
              <EventCard event={latestPast} past />
            </div>
          ) : (
            <EmptyState title="New programmes coming soon" icon={<CalendarDays className="size-8" />} />
          )}
          <div className="mt-12 text-center">
            <Link href="/events" className="btn-outline">
              View all events <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* SERMONS */}
      <section className="bg-sanctuary relative overflow-hidden py-20 text-cream-50 sm:py-28">
        <div className="light-rays pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div className="container-page relative">
          <SectionHeading
            light
            eyebrow="Sermons & Teachings"
            title="Hear the Word"
            description="Watch and listen to teachings from the ministry, wherever you are."
          />
          {featuredSermons.length > 0 ? (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {featuredSermons.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.08}>
                  <SermonCard sermon={s} />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="mx-auto max-w-xl text-center text-lg text-cream-100/85">
              Sermons and teachings will be published here soon.
            </p>
          )}
          <div className="mt-12 text-center">
            <Link href="/sermons" className="btn-gold">
              <PlayCircle className="size-5" aria-hidden /> Browse the sermon library
            </Link>
          </div>
        </div>
      </section>

      {/* WELCOME MESSAGE */}
      <section className="py-20 sm:py-28">
        <div className="container-page">
          <Reveal>
            <div className="card relative mx-auto max-w-4xl overflow-hidden px-6 py-12 sm:px-14 sm:py-16">
              <Quote className="absolute top-6 left-6 size-16 text-gold-300/50" aria-hidden />
              <p className="eyebrow mb-3 text-center">A Word of Welcome</p>
              <h2 className="text-center text-3xl font-bold sm:text-4xl">
                {settings.welcome_title ?? "Welcome from our Leadership"}
              </h2>
              <div className="gold-rule mx-auto mt-5 mb-8" />
              {pastor?.photo_url && (
                <figure className="mb-8 flex flex-col items-center">
                  <div className="relative size-40 overflow-hidden rounded-full border-4 border-gold-500/60 shadow-lg sm:size-48">
                    <Image src={pastor.photo_url} alt={pastor.name} fill sizes="192px" className="object-cover" />
                  </div>
                  <figcaption className="mt-4 text-center">
                    <span className="block text-xl font-semibold text-wine-800">{pastor.name}</span>
                    {pastor.title && <span className="block text-base text-gold-700">{pastor.title}</span>}
                  </figcaption>
                </figure>
              )}
              {settings.welcome_message ? (
                <RichText text={settings.welcome_message} className="text-center font-display text-xl italic" />
              ) : (
                <Placeholder className="mx-auto max-w-xl">
                  A welcome message from the ministry leadership will appear here.
                </Placeholder>
              )}
              {settings.welcome_signature && (
                <p className="mt-8 text-center text-lg font-semibold text-wine-800">— {settings.welcome_signature}</p>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* TESTIMONIES */}
      <section className="bg-cream-200/60 py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            eyebrow="Testimonies"
            title="What God Is Doing"
            description="Stories of faith, healing, provision and answered prayer."
          />
          {shownTestimonies.length > 0 ? (
            <div className="grid gap-8 md:grid-cols-3">
              {shownTestimonies.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.08}>
                  <figure className="card flex h-full flex-col p-8">
                    <Quote className="mb-4 size-9 text-gold-500" aria-hidden />
                    <h3 className="mb-3 text-xl font-semibold">{t.title}</h3>
                    <blockquote className="flex-1 text-lg text-ink-700">{truncate(t.body, 220)}</blockquote>
                    <figcaption className="mt-6 font-semibold text-wine-800">— {t.name || "A grateful worshipper"}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-center text-lg text-ink-700">Be the first to share what God has done for you.</p>
          )}
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link href="/testimonies" className="btn-outline">
              Read testimonies
            </Link>
            <Link href="/testimonies#share" className="btn-wine">
              Share your testimony
            </Link>
          </div>
        </div>
      </section>

      {/* PRAYER CTA */}
      <section className="relative overflow-hidden bg-wine-800 py-20 text-cream-50">
        <Emblem className="pointer-events-none absolute -top-16 -left-16 size-72 opacity-10" />
        <div className="container-page relative flex flex-col items-center gap-6 text-center">
          <HandHeart className="size-14 text-gold-300" aria-hidden />
          <h2 className="max-w-3xl text-3xl font-bold text-cream-50 sm:text-5xl">Do you need prayer?</h2>
          <p className="max-w-2xl text-xl text-cream-100/85">
            Whatever you are facing, you are not alone. Send us your prayer request and our prayer team will stand
            with you in faith. Every request is kept confidential.
          </p>
          <Link href="/prayer" className="btn-gold px-8 text-lg">
            Send a prayer request
          </Link>
        </div>
      </section>

      {/* LOCATION */}
      <section className="py-20 sm:py-28">
        <div className="container-page grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <SectionHeading align="left" eyebrow="Find Us" title="Worship With Us" />
            <ul className="-mt-4 space-y-5 text-lg">
              {settings.address && (
                <li className="flex gap-4">
                  <MapPin className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <span className="whitespace-pre-line">{settings.address}</span>
                </li>
              )}
              {settings.phone_numbers.map((p) => (
                <li key={p} className="flex gap-4">
                  <Phone className="mt-1 size-6 shrink-0 text-gold-600" aria-hidden />
                  <a href={telHref(p)} className="font-semibold text-wine-800 hover:underline">
                    {displayPhone(p)}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              {settings.map_query && (
                <a
                  href={mapsDirectionsHref(settings.map_query)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-wine"
                >
                  <Navigation className="size-5" aria-hidden /> Get directions
                </a>
              )}
              {whatsapp && (
                <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-outline">
                  Message on WhatsApp
                </a>
              )}
            </div>
          </div>
          {settings.map_query && (
            <div className="card overflow-hidden lg:col-span-3">
              <iframe
                title={`Map showing ${settings.church_name}`}
                src={mapsEmbedSrc(settings.map_query)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-96 w-full border-0 lg:h-full lg:min-h-[28rem]"
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
