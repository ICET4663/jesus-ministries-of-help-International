# House of Help — Official Website

The official website of **Jesus Ministries of Help International** (A.K.A. **House of Help**), Akure, Ondo State, Nigeria.

> **JESUS IS LORD!** · Come Expecting. Leave Rejoicing!

The site has a public website for visitors and a secure dashboard where church staff publish events, sermons, photos and announcements. Staff also review testimonies and read prayer requests there, with no developer needed.

---

## Contents

1. [What's included](#whats-included)
2. [Technology](#technology)
3. [Running it on your computer](#running-it-on-your-computer)
4. [Setting up Supabase (database, login, file storage)](#setting-up-supabase)
5. [Creating the first administrator](#creating-the-first-administrator)
6. [Deploying to Vercel and connecting the domain](#deploying-to-vercel)
7. [Optional: email alerts](#optional-email-alerts)
8. [Guide for church staff](#guide-for-church-staff)
9. [Information the church still needs to supply](#information-the-church-still-needs-to-supply)
10. [Security and privacy](#security-and-privacy)
11. [Tests and checks](#tests-and-checks)
12. [Project structure](#project-structure)
13. [Ownership](#ownership)

---

## What's included

**Public website**

| Page | What it does |
|---|---|
| Home | Welcome hero, service times, vision & mission, upcoming programmes, featured sermons, leadership welcome, testimonies, prayer call-to-action, map |
| About Us | History, vision, mission, core values, statement of faith, leadership, welcome message |
| Ministries | Ministry areas, shown as "details coming soon" until the church confirms each one |
| Events | Upcoming programmes with type filters, plus an archive of past events. Each event has a detail page with its flyer, date, venue, directions and optional online RSVP |
| Sermons | Searchable library with filters by category, minister, topic and format, YouTube video and audio playback, and related messages |
| Gallery | Photo albums with category filters and a full-screen viewer that works with the keyboard |
| Testimonies | Approved testimonies, plus a form for sharing one (with an optional photo). Nothing appears until staff approve it |
| Prayer Request | Confidential form. Requests are visible only to administrators |
| Give | Giving information and verified bank details, with a "copy account number" button |
| Contact | Contact form, tap-to-call numbers, WhatsApp, Google Map and directions |
| Plan Your Visit | What to expect, service times and directions |
| Search | Searches sermons, events, ministries, testimonies and pages |

Also on every page: a WhatsApp chat button, a newsletter sign-up, an announcement banner, SEO metadata, a sitemap, and layouts that work on phones, tablets and desktops. The design uses large readable text and high colour contrast.

**Staff dashboard** (`/admin`)

- Events (including flyer upload and RSVP lists with CSV download), sermons (YouTube links and audio upload), gallery (upload many photos at once), announcements, ministries and leadership
- Testimony approval
- Prayer requests, with status and private notes
- Contact messages and newsletter subscribers (CSV download)
- Church information: contact details, service times, about text, bank details, logo and home page photo
- Staff accounts with three roles (see [Roles](#roles))

## Technology

- **Next.js 16** (App Router, Cache Components), **React 19**, **TypeScript**
- **Tailwind CSS 4**
- **Supabase** for the database (PostgreSQL), staff login and file storage
- **Vercel** for hosting (recommended)
- Google Maps embed, YouTube embeds, WhatsApp links, and optional email via Resend

Animations are pure CSS. They respect the "reduce motion" accessibility setting, and content is never hidden while a page loads.

## Running it on your computer

**Requirements:** a **64-bit** version of [Node.js](https://nodejs.org) 20 or newer.

> Next.js 16 does not run on 32-bit Node.js. On Windows, check with `node -p process.arch`: it must print `x64`, not `ia32`. If it prints `ia32`, uninstall Node.js and install the **Windows Installer (.msi) 64-bit** LTS version from nodejs.org.

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values (next section)
npm run dev                  # open http://localhost:3000
```

Without Supabase values, the public pages still run and show the information from the project brief. The forms will explain that the site isn't connected yet, and nothing can be saved.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Run the production build |
| `npm run lint` | Lint |
| `npm run test:db` | Test the database schema and security rules (no Supabase account needed) |

## Setting up Supabase

1. Create a free project at [supabase.com](https://supabase.com). Choose the region nearest Nigeria (e.g. *West EU (London)* or *Central EU (Frankfurt)*), and save the database password somewhere safe.
2. **Create the database:** open **SQL Editor**, paste in the whole of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) and click **Run**. Then do the same with [`supabase/seed.sql`](supabase/seed.sql), which adds the church address and phone numbers, the 2026 Convention, and the proposed ministry areas. Both files are safe to run again.
   *This also creates the two storage buckets: `media` (public) and `submissions` (private).*
3. **Copy the keys:** in **Project Settings → API**, copy the *Project URL* and the *publishable* (or *anon*) key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The *secret* (or *service_role*) key is optional and goes in `SUPABASE_SERVICE_ROLE_KEY` (see `.env.example`).
4. **Authentication settings** (**Authentication → Sign In / Providers** and **URL Configuration**):
   - Turn **off** "Allow new users to sign up". Staff are invited, never self-registered.
   - Set **Site URL** to the live website address, e.g. `https://www.example.org`.
   - Add these **Redirect URLs**: `https://www.example.org/auth/confirm` and `http://localhost:3000/auth/confirm`.
5. **Email templates** (**Authentication → Emails → Templates**), so links in staff emails work:
   - **Invite user:** change the link to
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/admin/account`
   - **Reset password:** change the link to
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/admin/account`
   - For reliable delivery, set up custom SMTP under **Authentication → Emails → SMTP Settings**. Supabase's built-in sender is rate-limited.

## Creating the first administrator

1. In Supabase, go to **Authentication → Users → Add user → Create new user**. Enter the church administrator's email and a strong password, and tick **Auto Confirm User**.
2. In **SQL Editor**, run (with their email):
   ```sql
   update public.profiles set role = 'super_admin' where email = 'pastor@example.org';
   ```
3. Sign in at `/admin`. From then on, add other staff from **Staff Accounts** in the dashboard.

### Roles

| Role | Can do |
|---|---|
| **Content Editor** | Events, sermons, gallery, announcements, testimonies, ministries, leadership |
| **Administrator** | Everything above, plus prayer requests, messages, subscribers and church information |
| **Super Admin** | Everything, including adding staff and changing their roles |

New accounts have **no access** until a Super Admin gives them a role. Nobody can change their own role.

## Deploying to Vercel

1. Put the code in a GitHub repository **owned by the church** (see [Ownership](#ownership)).
2. At [vercel.com](https://vercel.com), click **Add New → Project** and import the repository. The defaults are correct.
3. Under **Environment Variables**, add the values from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the final address.
4. Click **Deploy**.
5. **Custom domain:** in Vercel, go to **Project → Settings → Domains**, add the church's domain, and follow the DNS instructions at the domain registrar. Then update `NEXT_PUBLIC_SITE_URL` and the Supabase **Site URL** and **Redirect URLs** to the new domain, and redeploy.
6. After launch, submit `https://<domain>/sitemap.xml` in [Google Search Console](https://search.google.com/search-console), and create a [Google Business Profile](https://business.google.com) for the church so it appears in Maps searches.

Changes made in the dashboard appear on the website straight away, so there's no need to redeploy.

## Optional: email alerts

To email staff when a new prayer request, message or testimony arrives, create a free [Resend](https://resend.com) account, verify the church's domain, and set `RESEND_API_KEY`, `NOTIFY_EMAIL` and `NOTIFY_FROM`.

For confidentiality, prayer request emails **don't contain the request itself**. They only say that one has arrived, with a link to the dashboard.

## Guide for church staff

Sign in at **`<website>/admin`** (there's also a "Staff login" link at the bottom of every page).

- **Add an event:** Events → *Add event*. Fill in the title, dates and venue, and upload the flyer. Tick *Allow people to register* to show an RSVP form. Events move to "Past events" automatically once their end date has passed. RSVPs are under Events → *RSVPs*, where they can also be downloaded as a spreadsheet.
- **Publish a sermon:** Sermons → *Add sermon*. Paste the YouTube link and/or upload an MP3 (up to 50 MB). Topics are separated by commas.
- **Upload photos:** Gallery → *Upload photos*. Choose many photos at once and pick an album. Large photos are resized automatically.
- **Post an announcement:** Announcements → *Add announcement*. It shows in a gold banner at the top of every page, with optional start and end times.
- **Testimonies:** new ones wait under *Awaiting approval*. Choose *Approve & publish* or *Don't publish*. *Feature* places a testimony first.
- **Prayer requests** (Administrators): set the status (New, Praying, Answered, Closed) and add private notes. Requests are never shown on the website.
- **Church information** (Administrators): contact numbers, WhatsApp, service times, history, vision, mission, core values, statement of faith, welcome message, bank accounts, logo and home page photo. Anything left blank shows "To be provided by the church."
- **Ministries:** tick *Details confirmed by the church* once a ministry's information is final. Until then the website shows "Details coming soon".

## Information the church still needs to supply

The brief asked that nothing be invented, so the site shows clear placeholders until these are added in the dashboard:

- Logo (a gold-cross emblem is used for now) and a home page background photo
- The 2026 Convention flyer image (Events → the convention → *Event flyer*)
- Service days and times
- Church history, core values and statement of faith (the vision and mission are taken from the church's printed materials)
- Leadership names, titles, photos and the leadership welcome message
- Leaders and meeting times for each ministry (the ministry list comes from the church's "Our Activities"; the one-line descriptions are drafts)
- Verified bank account details for giving
- The exact YouTube channel link (the site currently opens a YouTube search for "Jesus Ministries of Help"), any other social media links, and a church email address
- **WhatsApp number:** set to **0806 086 0446** (the first RSVP number). Please confirm that this number uses WhatsApp, or change it under Church information.

## Security and privacy

- **Row Level Security** is on for every table. Visitors can read only published content, and can add prayer requests, messages, testimonies, RSVPs and newsletter sign-ups. The database itself forces new testimonies to "pending" and new prayer requests to "new".
- Prayer requests and messages are readable **only by Administrators and Super Admins**.
- Visitors' testimony photos go into a **private** bucket. They're copied into public storage only when a testimony is approved.
- Every dashboard page and action checks the user's role on the server. The database checks it again.
- Forms have spam protection (a hidden decoy field and a minimum fill-in time), input length limits and validation.
- Staff can't sign themselves up. New accounts have no access until a Super Admin grants it.
- The service-role key is used only on the server, and only for sending staff invitations.

## Tests and checks

```bash
npm run test:db   # runs the real migration + seed in an in-memory PostgreSQL (PGlite)
                  # and checks 49 permission rules as a visitor, editor, admin and super admin
npm run lint
npm run build
```

## Project structure

```
src/
  app/
    (site)/            public pages (home, about, events, sermons, …)
    admin/             staff dashboard, login, server actions
    auth/confirm/      handles invitation and password-reset email links
    actions.ts         public form submissions (prayer, contact, testimony, RSVP, newsletter)
    sitemap.ts, robots.ts, icon.svg
  components/
    site/              header, footer, cards, layout pieces
    forms/             public forms
    admin/             dashboard forms, media uploader, gallery uploader
  lib/
    data.ts            cached reads of public content (refreshed when staff save)
    auth.ts            staff session and role checks
    admin/resources.ts dashboard content types and their fields
    supabase/          Supabase clients (public, server, browser, service)
  proxy.ts             keeps staff sessions fresh and protects /admin
supabase/
  migrations/0001_init.sql   tables, security rules, storage buckets
  seed.sql                   starter content from the project brief
  tests/rls.test.mjs         database permission tests
```

## Ownership

The church should own the **domain name**, the **Vercel** and **Supabase** accounts, the **GitHub repository**, and the **Super Admin** login. Developers can be added as members of those accounts and removed when their work is done.
