# Thopline Estate by Lucky Ovie Moses

Mobile-first property and automotive catalogue for Abuja, based on the supplied Lucky Ovie Moses system design document. The public-facing mark is **THOPLINE by Lucky Ovie**; the proprietor's full name remains **Lucky Ovie Moses**.

## Product scope

- Public home, property catalogue, car catalogue, listing detail, agent profile and contact pages.
- Keyword, area, purpose and availability filtering; price sorting; responsive mobile filters.
- Listing-specific WhatsApp messages and direct calls to the flyer-confirmed primary line `+234 816 087 5927`. The alternate line is shown on the site as `+234 701 798 1706`.
- Real profile photo from the supplied attachment plus custom-made Abuja property and motoring photography.
- Admin area with Supabase Auth, forced first-login password replacement, listing creation, status/publish controls, deletion, photo uploads and privacy-protected contact submissions.
- PWA manifest, Android 192/512 icons, Apple touch icon, offline shell caching and install-to-home-screen support.
- Demo listings are explicitly labelled illustrative and not live offers; their location, prices, availability and specifications must be confirmed. Replace them with verified inventory in the admin area before promoting any property or vehicle as available.

## Local development

```sh
npm install
cp .env.example .env.local
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY for a connected Supabase project.
npm run dev
```

Without Supabase environment values, the public catalogue uses clearly labelled local sample data. The admin route requires an enrolled Supabase Auth user; Auth enrollment is awaiting one owner decision documented below.

## Supabase setup

The migration `supabase/migrations/20261211134914_tlinecars_estate_initial_schema.sql` has been applied to the authorized shared project using only app-prefixed `tlinecars_*` tables, functions, policies and its `tlinecars-listing-media` bucket. It adds public published-only inventory, the private admin roster, privacy-restricted enquiries and clearly marked sample listings. No pre-existing product tables were changed. Do not put a Supabase service-role/secret key in any `VITE_` variable.

The public inventory is connected. Admin Auth enrollment is intentionally pending: this existing Supabase project has a custom `auth.users` trigger that automatically writes a linked row into its unrelated `public.profiles` table (with the `officer` role) whenever a new Auth user is created. Do not create the Lucky Ovie Auth account until the owner explicitly approves that additional side effect or chooses a dedicated Supabase project. After approval, provision the user with `tlinecars@gmail.com`, username `Tlinecars`, and the owner-provided temporary password, then insert its Auth UUID into `public.tlinecars_admin_members`:

```sql
insert into public.tlinecars_admin_members (user_id, username, display_name, must_change_password)
values ('<AUTH_USER_UUID>', 'tlinecars', 'Lucky Ovie Moses', true);
```

Admin signs in at `/admin` with username `Tlinecars` and the temporary password. First sign-in requires changing it to a unique 12+ character password. The SQL RPC only unlocks writes after Supabase Auth reports the password-update timestamp later than the admin enrollment timestamp. The admin roster is never publicly readable; table and storage writes are denied until the admin is enrolled and rotates the bootstrap password.

## Vercel

The two **publishable** Supabase values are configured in Vercel for production, preview and development; the branch preview will rebuild with the database connection. The Vercel address `https://tlinecarsestate.vercel.app` is assigned. An additional custom domain requires its exact registered suffix and DNS access. Do not expose database passwords, Supabase secret keys or service-role keys to the browser.

## Verify

```sh
npm run typecheck
npm run build
```
