# Thopline Estate by Lucky Ovie Moses

Mobile-first property and automotive catalogue for Abuja, based on the supplied Lucky Ovie Moses system design document. The public-facing mark is **THOPLINE by Lucky Ovie**; the proprietor's full name remains **Lucky Ovie Moses**.

## Product scope

- Public home, property catalogue, car catalogue, listing detail, agent profile and contact pages.
- Keyword, area, purpose and availability filtering; price sorting; responsive mobile filters.
- Listing-specific WhatsApp messages and direct calls to the flyer-confirmed primary line `+234 816 087 5927`. The alternate line is shown on the site as `+234 701 798 1706`.
- Real profile photo from the supplied attachment plus custom-made Abuja property and motoring photography.
- Agent identity card at `/id-card`: front and back in the client's blue and gold design, each sized to one A4 portrait page. The page prints as a two-page A4 document, and `public/thopline-id-card-a4.pdf` is the ready-made download. After changing card details or the portrait, run the site, open `/id-card`, choose Print → Save as PDF, and replace that file.
- Admin area with Supabase Auth, forced first-login password replacement, listing creation, status/publish controls, deletion, photo uploads and privacy-protected contact submissions.
- Day and night viewing modes via a header toggle: follows the device's light/dark preference until the visitor chooses, remembers the choice in `localStorage`, updates the browser `theme-color`, and applies before first paint so there is no flash of the wrong theme.
- PWA manifest, Android 192/512 icons, Apple touch icon, offline shell caching and install-to-home-screen support.
- Public pages show only the real inventory published from the admin area. The sample listings have been removed; when a collection has no published items yet, the page shows a friendly empty state inviting visitors to contact Lucky instead.

## Local development

```sh
npm install
cp .env.example .env.local
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for a connected Supabase project.
npm run dev
```

Without Supabase environment values, the public catalogue shows an empty state (no sample data is bundled). The admin route authenticates against the enrolled Supabase user and forces first-login password rotation.

## Supabase setup

The migration `supabase/migrations/20261211134914_tlinecars_estate_initial_schema.sql` has been applied to the authorized shared project using only app-prefixed `tlinecars_*` tables, functions, policies and its `tlinecars-listing-media` bucket. It adds public published-only inventory, the private admin roster, privacy-restricted enquiries and the `tlinecars-listing-media` bucket. The original seed sample listings were removed by `supabase/migrations/20261215173857_remove_tlinecars_sample_inventory.sql` once the real inventory began to be uploaded. No pre-existing product tables were changed. Do not put a Supabase service-role/secret key in any `VITE_` variable.

The public inventory and initial administrator are provisioned in the connected project. The Auth user is `tlinecars@gmail.com` / username `Tlinecars`; the existing `auth.users` trigger created its linked `public.profiles` row with the `officer` role as explicitly approved. The password is temporary and intentionally not stored in this repository. Sign in at `/admin` with the password supplied by the owner, then change it immediately to a unique password with at least 8 characters. The database RPC verifies that the submitted replacement matches the Auth password hash and denies listing/storage writes until this step is complete.

The admin roster is not publicly readable. Auth account creation remains disabled for public visitors, and no Supabase service-role or secret key is included in the client build. The admin’s recovery email uses the business contact email from the supplied flyer.
## Vercel

The two **publishable** Supabase values are configured in Vercel for production, preview and development; the branch preview will rebuild with the database connection. The Vercel address `https://tlinecarsestate.vercel.app` is assigned. The project currently uses the Vercel team sign-in protection; the owner is changing its protection setting before public launch. An additional custom domain requires its exact registered suffix and DNS access. Do not expose database passwords, Supabase secret keys or service-role keys to the browser.

## Verify

```sh
npm run typecheck
npm run build
```
