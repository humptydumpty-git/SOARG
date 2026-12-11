-- Tlinecars Estate by Lucky Ovie Moses
-- Schema for a public inventory and private admin back office.
-- All app relations are namespaced to keep the pre-existing project untouched.

create table if not exists public.tlinecars_admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username = lower(username)),
  display_name text not null default 'Lucky Ovie Moses',
  must_change_password boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.tlinecars_listings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('property','vehicle')),
  title text not null check (char_length(title) between 4 and 140),
  location text not null check (char_length(location) between 2 and 140),
  purpose text not null check (purpose in ('For sale','For rent','Short let','Lease')),
  property_type text,
  bedrooms integer check (bedrooms is null or bedrooms >= 0),
  bathrooms integer check (bathrooms is null or bathrooms >= 0),
  area_sqm numeric check (area_sqm is null or area_sqm >= 0),
  brand text,
  model text,
  year integer check (year is null or year between 1950 and 2100),
  condition text,
  mileage text,
  transmission text,
  fuel text,
  colour text,
  price numeric not null check (price >= 0),
  status text not null default 'Available' check (status in ('Available','Sold','Rented','Occupied')),
  description text not null check (char_length(description) between 10 and 6000),
  features text[] not null default '{}',
  images text[] not null default '{}',
  is_demo boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint listing_kind_fields check (
    (kind = 'property' and property_type is not null) or
    (kind = 'vehicle' and brand is not null and model is not null)
  )
);

create index if not exists tlinecars_listings_published_kind_created_idx on public.tlinecars_listings (is_published, kind, created_at desc);
create index if not exists tlinecars_listings_location_idx on public.tlinecars_listings using gin (to_tsvector('simple', location));

create or replace function public.tlinecars_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists tlinecars_listings_touch_updated_at on public.tlinecars_listings;
create trigger tlinecars_listings_touch_updated_at before update on public.tlinecars_listings
for each row execute procedure public.tlinecars_touch_updated_at();

create or replace function public.tlinecars_is_active_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.tlinecars_admin_members m
    where m.user_id = (select auth.uid()) and m.must_change_password = false
  );
$$;
revoke all on function public.tlinecars_is_active_admin() from public;
grant execute on function public.tlinecars_is_active_admin() to anon, authenticated;

-- Password rotation is enforced at the data layer: the admin must update their
-- Supabase Auth password after their admin row is created before enabling writes.
create or replace function public.tlinecars_complete_admin_setup(p_new_password text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_auth_updated_at timestamptz;
  v_created_at timestamptz;
  v_encrypted_password text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select u.updated_at, m.created_at, u.encrypted_password into v_auth_updated_at, v_created_at, v_encrypted_password
  from auth.users u join public.tlinecars_admin_members m on m.user_id = u.id
  where u.id = v_user and m.must_change_password = true;
  if v_created_at is null then raise exception 'No pending administrator setup'; end if;
  if v_auth_updated_at <= v_created_at then
    raise exception 'Update the temporary password before enabling administrator access';
  end if;
  if char_length(coalesce(p_new_password, '')) < 12 then
    raise exception 'Choose a password with at least 12 characters';
  end if;
  if extensions.crypt(p_new_password, v_encrypted_password) <> v_encrypted_password then
    raise exception 'The new password does not match the signed-in account';
  end if;
  update public.tlinecars_admin_members set must_change_password = false where user_id = v_user;
end;
$$;
revoke all on function public.tlinecars_complete_admin_setup(text) from public;
grant execute on function public.tlinecars_complete_admin_setup(text) to authenticated;

alter table public.tlinecars_admin_members enable row level security;
drop policy if exists "tlinecars can read own admin enrollment" on public.tlinecars_admin_members;
create policy "tlinecars can read own admin enrollment" on public.tlinecars_admin_members
  for select to authenticated using (user_id = (select auth.uid()));
-- No client-side insert, update or delete policy: enrollment is an owner-only operation.

alter table public.tlinecars_listings enable row level security;
drop policy if exists "tlinecars public read published listings" on public.tlinecars_listings;
create policy "tlinecars public read published listings" on public.tlinecars_listings
  for select to anon, authenticated using (is_published = true or public.tlinecars_is_active_admin());
drop policy if exists "tlinecars admins manage listings" on public.tlinecars_listings;
create policy "tlinecars admins manage listings" on public.tlinecars_listings
  for all to authenticated using (public.tlinecars_is_active_admin()) with check (public.tlinecars_is_active_admin());

grant select on public.tlinecars_listings to anon, authenticated;
grant insert, update, delete on public.tlinecars_listings to authenticated;
grant select on public.tlinecars_admin_members to authenticated;

create table if not exists public.tlinecars_enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 5 and 40),
  email text check (email is null or char_length(email) <= 254),
  message text not null check (char_length(message) between 10 and 3000),
  created_at timestamptz not null default now()
);
alter table public.tlinecars_enquiries enable row level security;
drop policy if exists "tlinecars visitors submit an enquiry" on public.tlinecars_enquiries;
create policy "tlinecars visitors submit an enquiry" on public.tlinecars_enquiries
  for insert to anon, authenticated with check (true);
drop policy if exists "tlinecars admins read enquiries" on public.tlinecars_enquiries;
create policy "tlinecars admins read enquiries" on public.tlinecars_enquiries
  for select to authenticated using (public.tlinecars_is_active_admin());
grant insert on public.tlinecars_enquiries to anon, authenticated;
grant select on public.tlinecars_enquiries to authenticated;

-- Private writing with public delivery for uploaded listing photos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tlinecars-listing-media', 'tlinecars-listing-media', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 8388608, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists "tlinecars listing photos are public" on storage.objects;
create policy "tlinecars listing photos are public" on storage.objects for select to anon, authenticated
  using (bucket_id = 'tlinecars-listing-media');
drop policy if exists "tlinecars admins upload listing photos" on storage.objects;
create policy "tlinecars admins upload listing photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'tlinecars-listing-media' and public.tlinecars_is_active_admin());
drop policy if exists "tlinecars admins update listing photos" on storage.objects;
create policy "tlinecars admins update listing photos" on storage.objects for update to authenticated
  using (bucket_id = 'tlinecars-listing-media' and public.tlinecars_is_active_admin()) with check (bucket_id = 'tlinecars-listing-media' and public.tlinecars_is_active_admin());
drop policy if exists "tlinecars admins delete listing photos" on storage.objects;
create policy "tlinecars admins delete listing photos" on storage.objects for delete to authenticated
  using (bucket_id = 'tlinecars-listing-media' and public.tlinecars_is_active_admin());

-- Safe demonstration inventory only. Each record is clearly marked as a sample,
-- so it must not be represented as an actual listing or live offer.
insert into public.tlinecars_listings
(slug,kind,title,location,purpose,property_type,bedrooms,bathrooms,area_sqm,brand,model,year,condition,mileage,transmission,fuel,colour,price,status,description,features,images,is_demo,is_published)
values
('sunlit-family-home-gwarinpa','property','A considered family home in Gwarinpa','Gwarinpa, Abuja','For sale','Detached duplex',4,5,420,null,null,null,null,null,null,null,null,185000000,'Available','A spacious, illustrative four-bedroom family residence with generous living spaces, a private garden and a quiet address in Gwarinpa. This sample listing is for layout demonstration only; all details, availability and price require confirmation.',array['Boys quarters','Private garden','Gated estate','Parking for 3'],array['/images/abuja-residence.jpg'],true,true),
('maitama-city-apartment','property','Refined city apartment near Maitama','Maitama, Abuja','For rent','Serviced apartment',3,3,185,null,null,null,null,null,null,null,null,18000000,'Available','A bright, well-proportioned apartment imagined for professionals who value calm, considered interiors and a central address. This sample listing is illustrative, not a live offer.',array['Serviced','Furnished','24-hour security','Generator'],array['/images/abuja-residence.jpg'],true,true),
('jabi-garden-terrace','property','Garden terrace with room to grow','Jabi, Abuja','For sale','Terraced duplex',3,4,255,null,null,null,null,null,null,null,null,132000000,'Available','A sample three-bedroom home with a private outdoor terrace and practical, open-plan living. Market details are examples only and must be verified before publishing.',array['Newly built','Fitted kitchen','Estate security','Water treatment'],array['/images/abuja-residence.jpg'],true,true),
('asokoro-shortlet','property','Quiet short-let retreat in Asokoro','Asokoro, Abuja','Short let','Luxury apartment',2,2,145,null,null,null,null,null,null,null,null,220000,'Available','A sample short-stay apartment concept with thoughtful furnishing, a relaxed feel and easy access to the city. Illustrative price shown per night; not a current booking offer.',array['Fully furnished','Wi-Fi','Pool access','Weekly service'],array['/images/abuja-residence.jpg'],true,true),
('kubwa-residential-land','property','Residential plot in an established estate','Kubwa, Abuja','For sale','Residential land',0,0,650,null,null,null,null,null,null,null,null,38000000,'Available','An illustrative residential land listing included to demonstrate the property catalogue. Title, dimensions, location and price must be independently verified.',array['650 sqm','Estate setting','Road access','Title verification required'],array['/images/abuja-residence.jpg'],true,true),
('life-camp-family-home','property','Light-filled duplex in Life Camp','Life Camp, Abuja','For rent','Semi-detached duplex',4,4,330,null,null,null,null,null,null,null,null,14500000,'Rented','An example rental home with comfortable family spaces and straightforward access to Life Camp amenities. This sample is not an actual live listing.',array['Boys quarters','Carport','CCTV','Fitted kitchen'],array['/images/abuja-residence.jpg'],true,true),
('2022-mercedes-benz-e-class','vehicle','Mercedes-Benz E-Class','Wuse 2, Abuja','For sale',null,null,null,null,'Mercedes-Benz','E-Class E300',2022,'Foreign used','31,000 km','Automatic','Petrol','Obsidian black',78500000,'Available','A refined executive saloon sample with a modern cabin and balanced ride comfort. Vehicle history, mileage, specification and price shown are illustrative and require verification.',array['Automatic','Petrol','Leather interior','Reverse camera'],array['/images/executive-sedan.jpg'],true,true),
('2021-toyota-land-cruiser','vehicle','Toyota Land Cruiser Prado','Maitama, Abuja','For sale',null,null,null,null,'Toyota','Land Cruiser Prado TXL',2021,'Foreign used','42,500 km','Automatic','Petrol','Pearl white',112000000,'Available','A sample full-size SUV listing for the catalogue. Condition, mileage, documents and price are placeholders to be confirmed for any real vehicle.',array['4WD','Automatic','7 seats','Leather seats'],array['/images/luxury-suv.jpg'],true,true),
('2023-toyota-camry','vehicle','Toyota Camry XSE','Gwarinpa, Abuja','For sale',null,null,null,null,'Toyota','Camry XSE',2023,'Foreign used','18,200 km','Automatic','Petrol','Midnight blue',63500000,'Available','An illustrative Camry XSE for demonstrating vehicle details, condition and inquiry flow. Please verify every vehicle detail before purchase.',array['Automatic','Low mileage sample','Apple CarPlay','Keyless entry'],array['/images/executive-sedan.jpg'],true,true),
('2020-lexus-rx350','vehicle','Lexus RX 350','Asokoro, Abuja','For sale',null,null,null,null,'Lexus','RX 350 AWD',2020,'Foreign used','51,000 km','Automatic','Petrol','Graphite grey',83500000,'Available','A premium crossover example with a calm interior and all-wheel-drive capability. This sample does not represent a real vehicle for sale.',array['AWD','Automatic','Panoramic roof','Premium audio'],array['/images/luxury-suv.jpg'],true,true),
('2022-honda-accord','vehicle','Honda Accord Touring','Jabi, Abuja','For sale',null,null,null,null,'Honda','Accord Touring',2022,'Foreign used','27,600 km','Automatic','Petrol','Platinum silver',54500000,'Available','A sample touring sedan selected to show specification-rich car cards. All equipment and pricing are illustrative and must be confirmed.',array['Turbo petrol','Automatic','Lane assist','Heated seats'],array['/images/executive-sedan.jpg'],true,true),
('2021-range-rover-sport','vehicle','Range Rover Sport','Katampe, Abuja','For rent',null,null,null,null,'Land Rover','Range Rover Sport HSE',2021,'Foreign used','38,000 km','Automatic','Diesel','Santorini black',450000,'Available','A sample chauffeur-ready premium SUV rental concept. The displayed daily rate and vehicle specification are illustrative and are not a live booking offer.',array['Chauffeur available','Automatic','Premium cabin','Daily rental sample'],array['/images/luxury-suv.jpg'],true,true)
on conflict (slug) do nothing;
