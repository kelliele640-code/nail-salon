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
- `heroImage` / `heroVideo`: homepage background, from `/public`.

Page text (reviews, FAQ, team bios, articles) is in each page's file under [`app/`](app/).

## Staff back office (`/staff`)

A private area for the salon team at **/staff** (not linked from the public site, hidden from search engines). Staff sign in with a **Staff ID and password** set by the owner; there is no Google sign-in.

| Page | What it does |
|---|---|
| Today | Today's bookings, requests waiting for a yes, supplies to reorder |
| Calendar | Week view. Online bookings appear automatically; staff add shifts, walk-ins, meetings, time off and reminders (Toronto time) |
| Bookings | Online booking requests with client contact details. Change status: confirm, cancel, no-show, completed |
| Inventory | Stock list, reorder list, logging services, usage per service, history of every change |
| Team | Who can sign in. Owner/admin can change roles or switch someone off at once |
| Account | Change your own password |

**How stock goes down by itself.** Each service has a usage list (for example a Gel Manicure uses 1 pair of gloves, 1 file, 0.03 bottle of gel base…). When a booking is marked **Completed**, or a walk-in is logged under Inventory → Log services, the database takes those amounts off the stock. Un-completing a booking, or undoing a log, puts them back. The **Reorder list** flags an item when it is at or below its "warn at" level, or would run out before a new order arrives; the suggested amount covers the delivery time plus three weeks of use (based on the last 30 days), never less than the "fill back up to" level, rounded up to the pack size. The starter supplies and amounts in `supabase/staff.sql` are **examples** for the owner to correct.

**Roles.** `owner` and `admin` can edit supplies, usage lists and the team list. `staff` can see everything, update bookings, use the calendar, log services, restock and count stock. Every rule is enforced in the database (Row Level Security), not just hidden in the page.

### Setup (once)

1. **Database.** In Supabase → SQL Editor, run [`supabase/staff.sql`](supabase/staff.sql) (after `schema.sql`). Safe to run again.
2. **Turn off public sign-ups.** Supabase → Authentication → Sign In / Providers → switch off "Allow new users to sign up". Staff accounts are only made by the script below.
3. **Publishable key at runtime.** Add `SUPABASE_PUBLISHABLE_KEY` to `vars` in `wrangler.jsonc` (Supabase → Project Settings → API Keys → publishable; safe to be public) and to `.env.local` for local use. `/staff` reads it on each request, so it doesn't need to exist at build time.
4. **Staff logins.** Put the team in a CSV (`name,login_id,password,role`, exported from the private logins sheet; never commit it, `*.csv` is git-ignored) and run:

   ```bash
   node --env-file=.env.local scripts/staff-accounts.mjs staff.csv          # create new logins
   node --env-file=.env.local scripts/staff-accounts.mjs staff.csv --reset  # also reset passwords of existing ones
   ```

   Staff then sign in at `/staff` with their Staff ID (for example `linh`) and must choose their own password the first time. Behind the scenes the ID is the email `linh@staff.pedinnailshoward.com`; no email is ever sent to it.

   **Or invite by email** (no password written anywhere): first add `https://pedinnailshoward.com/staff` under Supabase → Authentication → URL Configuration → Redirect URLs, then run

   ```bash
   node --env-file=.env.local scripts/staff-accounts.mjs invite someone@gmail.com "Name" staff
   ```

   Supabase emails them a link. Opening it brings them to `/staff`, where they choose their password; after that they sign in with that email address. Invites still work with public sign-ups switched off.

## Project layout

| Path | What it is |
|---|---|
| `app/` | One folder per page (`app/services/page.tsx` is `/services`), plus `app/api/*` for the form handlers |
| `app/site.css` | The original stylesheet, unchanged. All the visual design lives here |
| `app/globals.css` | Loads Tailwind (theme + utilities, no base reset) and maps the salon colours to Tailwind names (`bg-linen`, `text-ink`, `font-display`, …) |
| `components/` | Header, footer, mobile bar, booking/contact/gift card forms, and other shared pieces |
| `lib/salon.ts` | Salon data and helpers |
| `lib/server/` | Supabase client, emails and input checks. Server only |
| `supabase/schema.sql` | Database tables for the public forms |
| `supabase/staff.sql` | Staff back office: logins, calendar, inventory, automatic stock deduction |
| `app/staff/`, `components/staff/`, `lib/staff.ts` | The staff back office pages |
| `scripts/staff-accounts.mjs` | Creates staff logins from a CSV |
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
