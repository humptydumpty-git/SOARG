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

Without Supabase environment values, the public catalogue uses clearly labelled local sample data. The admin login is intentionally unavailable until the private database and auth configuration are connected.

## Supabase setup

Apply `supabase/migrations/202612110001_initial_schema.sql` to the dedicated Supabase project. It creates public published-only listings, an admin roster, privacy-restricted enquiries, an admin-gated listing image bucket and illustrative seed listings. Do not put a Supabase service-role/secret key in any `VITE_` variable.

Create the bootstrap auth user in Supabase Auth with email `tlinecars@admin.tlinecarsestate.com` and the temporary password supplied by the owner. Confirm the email. Then insert that Auth user's UUID in the SQL editor:

```sql
insert into public.admin_members (user_id, username, display_name, must_change_password)
values ('<AUTH_USER_UUID>', 'tlinecars', 'Lucky Ovie Moses', true);
```

Admin signs in at `/admin` with username `Tlinecars` and the temporary password. First sign-in requires changing it to a unique 12+ character password. The SQL RPC only unlocks writes after Supabase Auth reports the password-update timestamp later than the admin enrollment timestamp. The admin roster is never publicly readable; table and storage writes are denied until the admin is enrolled and rotates the bootstrap password.

## Vercel

Set the two **publishable** Supabase values as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel's project environment for production, preview and local development, then redeploy. Do not expose database passwords, Supabase secret keys or service-role keys to the browser. The requested custom domain needs a complete registered domain suffix and DNS access; a project name by itself is not a routable custom domain.

## Verify

```sh
npm run typecheck
npm run build
```
