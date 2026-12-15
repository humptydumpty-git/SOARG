# System analysis & design — Thopline Estate by Lucky Ovie

## 1. Business problem
The supplied design brief describes a two-sided, trust-sensitive catalogue for an Abuja real-estate agent and vehicle dealer. Prospective buyers, tenants, short-let guests and drivers need clear details and a direct human contact path; the agent needs to maintain inventory and availability without editing code.

## 2. Stakeholders and assumptions
- Owner/admin: Lucky Ovie Moses. Admin account username: `Tlinecars`.
- Public visitors: property buyers, renters, short-let guests and vehicle buyers/renters.
- Primary market: Abuja and the Federal Capital Territory.
- Business identity confirmed in this build: **THOPLINE by Lucky Ovie**.
- Main WhatsApp / call line taken from the supplied flyer and confirmed by the owner: `+234 816 087 5927`. Alternate phone: `+234 701 798 1706`. Email from flyer: `tlinecars@gmail.com`.
- Seed sample inventory was used only while the site was being built; it was removed once the client began uploading real listings (`is_demo = true` rows deleted). The public catalogue now contains only real, published inventory.
- Currency: NGN (₦). Short-let and vehicle-rental prices are explicitly tagged per night / per day.
- No invented testimonials, transaction counts, professional affiliations or proof of accreditation.

## 3. Functional requirements
1. Show homes, land, rentals, short lets, cars and rentals in two navigable collections.
2. Search by keyword/location, filter by purpose and status, and sort by price.
3. Detail pages show photos, specifications, description, price, transparent status and location area.
4. Every detail has contextual WhatsApp enquiry text and a direct call option.
5. Public contact form records only name, phone, optional email and message; public role cannot read submitted enquiries.
6. Enrolled administrator can sign in, must change the initial credential before managing inventory, create/publish/hide/delete a listing, change its availability, and upload photos.
7. Install as a mobile web app and retain the site shell / cached images for intermittent connectivity.
8. Responsive navigation, useful focus states, readable contrast, semantic controls, alternative text and reduced-motion handling.

## 4. Data model
- `tlinecars_listings`: one entity with a checked `kind` discriminator (`property` / `vehicle`), common title/location/purpose/price/status/description/gallery fields and kind-specific property or vehicle specifications. `is_published` controls the public catalogue; the legacy `is_demo` column remains for schema compatibility but no sample rows are kept.
- `tlinecars_admin_members`: private mapping from Supabase Auth user UUID to normalized username, display name and first-login rotation state.
- `tlinecars_enquiries`: public insert-only contact records; read is restricted to an active admin.
- `tlinecars-listing-media` Storage bucket: public image retrieval, uploads/updates/deletes restricted to active administrators.

## 5. Architecture
- Vite + React + TypeScript SPA, React Router routes, accessible custom components and local image assets.
- Supabase Postgres is the system of record; Auth handles credentials, RLS is the data perimeter, Storage holds listing images.
- Vercel serves the static PWA over TLS; browser calls Supabase over its project endpoint. Public pages query only published inventory; all writes are authenticated and RLS-gated.
- No client-side service-role key. No password or password hash in source control.
- A custom domain is only activated after the owner supplies its exact suffix and DNS control.

## 6. Design system
- Forest `#123D33`, deep forest `#0D3029`, muted gold `#D6B978`, warm paper `#F5F4EF`, ink `#202925`.
- Display face: Manrope; interface face: DM Sans; restrained Georgia italics for editorial emphasis.
- Architectural layouts, clean borders, light surface shadows, custom house/road monogram, locally grounded imagery, generous mobile touch targets.
- Availability statuses: available (green), sold (red), rented (blue), occupied (gold).
- Empty collections render a friendly empty state with a contact/WhatsApp prompt instead of placeholder listings.

## 7. Risks and launch gates
- Validate live price/specifications/availability and obtain current listing photography before advertising inventory.
- Owner must set a unique admin password at first sign-in; secure the Supabase dashboard with MFA.
- The owner approved additive, namespaced tables on an existing Supabase project after the free-project cap blocked dedicated-project creation. Database schema and Vercel publishable-key wiring are active; sample inventory has been cleared. The initial administrator is enrolled. Its custom auth trigger wrote one linked profile row to the shared profiles table as an officer, as the owner explicitly approved.
- The Vercel default host `tlinecarsestate.vercel.app` is assigned; the owner is changing Vercel team protection before public access. An additional custom domain needs its exact suffix and DNS access.
- The Supabase publishable values are in Vercel production/preview/development and the database migration is applied. Verify public Vercel access after the owner changes project protection.
- Add privacy notice / retention period and spam protection before handling high-volume enquiry traffic.

## 8. Acceptance checks
- TypeScript check and production build pass.
- Mobile and desktop viewport behavior, direct detail routes, empty states, WhatsApp deep links, status filtering, install prompt, offline shell, Auth password rotation, RLS, contact insert/read isolation, listing CRUD and image upload all work.
