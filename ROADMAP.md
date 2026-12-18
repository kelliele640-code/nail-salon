# Roadmap

Progress and timeline for the Pedi N Nails Howard website. Update this file whenever a task is done or a date moves.

**Owner** says who does the task: **Dev** (website developer) or **Salon** (owner or staff).
**Target** is the planned date. Write `TBD` until it is agreed.

Last updated: 2026-12-15

## Status at a glance

| Milestone | Target | Status |
|---|---|---|
| M1. Next.js rebuild ready for review | 2026-11-28 | Done |
| M2. Salon gives real content | TBD | Not started |
| M3. Accounts and services set up | TBD | In progress |
| M4. Final checks | TBD | Not started |
| M5. Launch (Phase 1) | TBD | In progress |
| M6. Growth (Phase 2) | TBD | Later |
| M7. Loyalty (Phase 3) | TBD | Later |

## Done so far

| Date | What |
|---|---|
| 2026-11-08 | Blueprint, homepage, Services & Prices page, all other pages (layout only) |
| 2026-11-08 | Draft published at pedinnailshoward.com, hidden from search engines |
| 2026-11-17 | Copy, menu order and mobile-first updates from feedback rounds 1–3 |
| 2026-11-19 | Hosting moved from GitHub Pages to Cloudflare Workers |
| 2026-11-28 | Site rebuilt in Next.js with Supabase (saves forms) and Resend (sends emails), and merged into `main` (deploys to Cloudflare) |
| 2026-12-15 | This roadmap added |

## M2. Salon gives real content

| Task | Owner | Target | Done |
|---|---|---|---|
| Phone number and salon email | Salon | TBD | [ ] |
| Opening hours for each day | Salon | TBD | [ ] |
| Every service name, price and duration checked | Salon | TBD | [ ] |
| Parking, transit and accessibility details | Salon | TBD | [ ] |
| Real nail photos for Home and Gallery (replace every "Your photo" box) | Salon | TBD | [ ] |
| Team names, photos and short bios | Salon | TBD | [ ] |
| About story | Salon | TBD | [ ] |
| Real reviews and the Google rating (replace the "Sample" ones) | Salon | TBD | [ ] |
| Privacy policy text approved | Salon | TBD | [ ] |
| Put all of the above into `lib/salon.ts` and the page files | Dev | TBD | [ ] |

## M3. Accounts and services set up

| Task | Owner | Target | Done |
|---|---|---|---|
| Domain bought and connected (pedinnailshoward.com) | Dev | 2026-11-08 | [x] |
| Instagram business account created (`@pedinnailshoward`), link added to `lib/salon.ts` | Dev / Salon | TBD | [ ] |
| Google Business Profile claimed, with website link, hours and photos | Salon | TBD | [ ] |
| Supabase project created and `supabase/schema.sql` run | Dev | TBD | [ ] |
| Resend: domain verified, `RESEND_FROM` set to an address on the domain | Dev | TBD | [ ] |
| Cloudflare build commands and secrets set (see README, Hosting) | Dev | TBD | [ ] |
| Analytics installed, Book button clicks tracked | Dev | TBD | [ ] |

## M4. Final checks

| Task | Owner | Target | Done |
|---|---|---|---|
| Owner reviews every page and approves | Salon | TBD | [ ] |
| Test booking on a phone, start to finish | Dev | TBD | [ ] |
| Client confirmation and salon notification emails received | Dev | TBD | [ ] |
| Test contact form and gift card form | Dev | TBD | [ ] |
| Site checked on iPhone and Android, nothing cut off or overlapping | Dev | TBD | [ ] |
| Phone, address and hours match on the website, Google, Instagram and Yelp | Dev / Salon | TBD | [ ] |

## M5. Launch (Phase 1)

| Task | Owner | Target | Done |
|---|---|---|---|
| Merge `nextjs-migration` into `main` (deploys to Cloudflare) | Dev | 2026-11-28 | [x] |
| Remove `<DemoBar />` and the `robots` line from `app/layout.tsx` so search engines can find the site | Dev | TBD | [ ] |
| Website link added to the Instagram bio and Google Business Profile | Salon | TBD | [ ] |
| Review link added to the message clients get after a visit | Salon | TBD | [ ] |

## M6. Growth (Phase 2), after launch

From the blueprint. Most of these pages already exist with placeholder content; this phase is about filling and promoting them.

- [ ] Our Team page with real profiles
- [ ] Gift cards: connect online payment (today the salon contacts the buyer to take payment)
- [ ] FAQ & Policies finalised
- [ ] Shade Picker with the salon's real colours
- [ ] Journal: real articles posted regularly
- [ ] Booking: check for clashes between bookings
- [ ] Staff back office at `/staff` (logins, calendar, bookings, inventory with automatic deduction): built on branch `staff-dashboard`, waiting for review. Then run `supabase/staff.sql`, turn off sign-ups, add `SUPABASE_PUBLISHABLE_KEY`, create the real staff logins

## M7. Loyalty (Phase 3), later

- [ ] Promotions and offers
- [ ] Client accounts, rebooking reminders every 2–3 weeks

## Open questions

- Launch date the salon is aiming for?
- Who at the salon sends the content, and by when?
