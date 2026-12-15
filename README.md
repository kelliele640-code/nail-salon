# Pedi N Nails Howard website

Website for Pedi N Nails Howard, a nail salon at 4 Howard St, Toronto. Calm, editorial style: linen and espresso colours, large serif headlines, a clear price list.

Built with **Next.js 16** (App Router), **Tailwind CSS 4**, **Supabase** (stores booking requests, messages and gift card requests) and **Resend** (sends emails).

**Live (draft, old static version):** https://pedinnailshoward.com

## Run it locally

Needs Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` checks that the production build works.

## First-time setup

1. **Environment variables.** Copy `.env.example` to `.env.local` and fill it in. `.env.local` is git-ignored; never commit it.

   | Variable | Where to find it |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API Keys (publishable) |
   | `SUPABASE_SECRET_KEY` | Supabase → Project Settings → API Keys (secret). Server only. |
   | `RESEND_API_KEY` | Resend → API Keys |
   | `RESEND_FROM` | The sender, e.g. `Pedi N Nails Howard <hello@pedinnailshoward.com>` |
   | `SALON_NOTIFY_EMAIL` | The salon inbox that receives new bookings, messages and gift card requests |

2. **Database.** In Supabase, open **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql) and run it. It creates `bookings`, `contact_messages` and `gift_card_requests`, with Row Level Security on, so the public key can't read client data.

3. **Email.** Until a domain is verified, Resend's test sender `onboarding@resend.dev` only delivers to the Resend account's own email address. To email clients, add `pedinnailshoward.com` in **Resend → Domains**, add the DNS records it shows in Cloudflare, then set `RESEND_FROM` to an address on that domain.

## How the forms work

| Form | API route | Saved to | Emails |
|---|---|---|---|
| Book an appointment (`/book`) | `POST /api/bookings` | `bookings` (status `requested`) | Confirmation to the client, notification to the salon |
| Contact (`/contact`) | `POST /api/contact` | `contact_messages` | Notification to the salon |
| E-Gift Cards (`/gift-cards`) | `POST /api/gift-cards` | `gift_card_requests` (status `pending_payment`) | Receipt to the buyer, notification to the salon |

- Bookings are **requests**: the salon confirms each one (change `status` in Supabase → Table Editor). The server recalculates prices, length and allowed times from `lib/salon.ts`, so totals can't be edited in the browser.
- Times offered on `/book` follow the opening hours and the total length of the chosen services. There is no clash check between bookings yet.
- Gift card **payment is not connected**: the salon takes payment by contacting the buyer.
- If an email fails, the request is still saved; the error is logged on the server.
- Each form has a hidden spam trap field.

## Edit salon details

Hours, services, prices, technicians, shades and contact details live in **[`lib/salon.ts`](lib/salon.ts)**. Change them once and every page and the booking form update.

- `phone`, `phoneDisplay`, `email`: still **placeholders**.
- `hours`: opening hours for each day. "Open now / Closed" uses the Toronto time zone.
- `menu`: categories and services: name, minutes, price, description, and `from: true` when the price depends on length or design.
- `technicians`: who can be picked on the booking page.

Page text (reviews, FAQ, team bios, articles) is in each page's file under [`app/`](app/).

## Photos and video

Every photo slot on the site has a shot code from the **Shot list** tab of the Google Sheet in the Drive folder (H1 = homepage hero, H2 = hero video, G01–G16 = gallery sets, T1–T4 = team portraits, A1–A2 = about, J1–J3 = journal, B1–B2 = logo and share image). Until a slot's file is added, it shows the drawn placeholder.

To add or replace media:

1. Put the originals in a folder, each named by its code: `H1.jpg`, `G01.jpeg`, `T1-linh.jpg`, `H2.mp4`. HEIC from an iPhone works too.
2. Run `node scripts/media.mjs <that-folder>` (needs ImageMagick and ffmpeg). It writes resized WebP photos (480/960/1600 px wide, location data stripped) and a compressed, silent MP4 with a poster to `public/media/`, and records them in `lib/media-manifest.json`.
3. Check the alt text for that code in [`lib/media.ts`](lib/media.ts) and edit it to describe the real photo.
4. Commit and open a pull request. Merging to `main` publishes.

File names include a short hash of the original, so a replaced photo never shows an old cached copy.

## Project layout

| Path | What it is |
|---|---|
| `app/` | One folder per page (`app/services/page.tsx` is `/services`), plus `app/api/*` for the form handlers |
| `app/site.css` | The original stylesheet, unchanged. All the visual design lives here |
| `app/globals.css` | Loads Tailwind (theme + utilities, no base reset) and maps the salon colours to Tailwind names (`bg-linen`, `text-ink`, `font-display`, …) |
| `components/` | Header, footer, mobile bar, booking/contact/gift card forms, and other shared pieces |
| `lib/salon.ts` | Salon data and helpers |
| `lib/media.ts`, `lib/media-manifest.json` | Which photo goes in which slot, alt text, and the generated file list |
| `scripts/media.mjs` | Resizes and compresses new photos and video |
| `lib/server/` | Supabase client, emails and input checks. Server only |
| `supabase/schema.sql` | Database tables |
| `legacy/` | The old static HTML site, kept for reference. Not used by the app |

`site.css` loads after Tailwind's utilities and wins where both style the same thing, so use Tailwind classes on new elements rather than to restyle existing ones.

Old addresses like `/services.html` redirect to `/services`.

## Hosting

The site runs on **Cloudflare Workers** (Worker name `nail-salon`, same as the old static site, so the domain and DNS don't change). The [OpenNext adapter](https://opennext.js.org/cloudflare) turns the Next.js build into a Worker.

| File | What it does |
|---|---|
| `wrangler.jsonc` | Worker settings, plus the non-secret variables (`NEXT_PUBLIC_SUPABASE_URL`, `RESEND_FROM`, `SALON_NOTIFY_EMAIL`) |
| `open-next.config.ts` | Serves the prerendered pages straight from static assets (no R2 or KV needed, since pages never revalidate) |
| `public/_headers` | Long browser caching for Next.js's hashed build files |

**One-time setup in the Cloudflare dashboard** (Workers & Pages → `nail-salon`):

1. **Settings → Build → Build configuration**:
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Version command (non-production branches, if shown): `npx opennextjs-cloudflare upload`
2. **Settings → Variables and Secrets**: add `SUPABASE_SECRET_KEY` and `RESEND_API_KEY`, type **Secret**. Don't add the other variables here: they come from `wrangler.jsonc`, and a deploy replaces plain dashboard variables with those.

After that, every push to `main` builds and deploys automatically.

**Commands** (need Node.js):

```bash
npm run preview   # build and run the Worker locally at http://localhost:8787
npm run deploy    # build and deploy from your machine (needs `npx wrangler login` once)
```

A local build reads `.env.local` and bundles it into the Worker's server code (never into public files), so a local preview works without extra setup. Cloudflare's own build has no `.env.local` and uses the dashboard secrets instead.

Next.js "Cache Components" mode is off: the OpenNext adapter doesn't fully support it yet.

## Still placeholder

What is still missing, who provides it and when: see [`ROADMAP.md`](ROADMAP.md).
