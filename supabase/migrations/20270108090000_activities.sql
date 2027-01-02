-- Places and things to do near a hotel (PRD 18). Nothing here is sold or booked.

-- How far "near" goes, in a straight line. Keep in step with RADIUS_KM in app/src/domain/places.ts.
create function private.nearby_km() returns int language sql immutable set search_path = '' as $$ select 25 $$;

-- The haversine formula on a round earth, so the same two points always give the same answer.
create function private.distance_km(lat1 numeric, lng1 numeric, lat2 numeric, lng2 numeric) returns double precision
language sql immutable set search_path = '' as $$
  select 2 * 6371 * asin(least(1, sqrt(
    sin(radians((lat2 - lat1)::float8) / 2) ^ 2
    + cos(radians(lat1::float8)) * cos(radians(lat2::float8)) * sin(radians((lng2 - lng1)::float8) / 2) ^ 2)))
$$;

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and length(name) between 3 and 120),
  -- A public place, or a business that runs something. Visitors are told which.
  kind text not null default 'place' check (kind in ('place', 'operator')),
  category text not null check (category in ('beach', 'diving', 'water', 'desert', 'sights', 'museum', 'family', 'nature')),
  description text not null default '' check (length(description) <= 400),
  country text not null default 'EG' check (country = 'EG'),
  city text not null references public.destinations (key),
  area text not null default '' check (length(area) <= 80),
  address text not null default '' check (length(address) <= 300),
  latitude numeric(8, 5),
  longitude numeric(8, 5),
  -- For a trip: where it goes after the meeting point, which is the place on the map.
  route text check (length(btrim(route)) between 5 and 300),
  operator_name text check (length(btrim(operator_name)) between 2 and 120),
  official_url text check (official_url ~ '^https?://' and length(official_url) <= 500),
  -- How we know that it exists and still works.
  verification_method text check (verification_method in ('official', 'operator_reply', 'own_visit')),
  source_name text check (length(btrim(source_name)) between 2 and 300),
  source_url text check (source_url ~ '^https?://' and length(source_url) <= 500),
  checked_on date check (checked_on <= (now() at time zone 'utc')::date + 1),
  verified_at timestamptz,
  -- One picture of this exact place. It is approved together with the record.
  photo_path text unique,
  photo_alt text check (length(btrim(photo_alt)) between 5 and 200),
  photo_credit text check (length(photo_credit) <= 120),
  photo_rights_kind text check (photo_rights_kind in ('owner_permission', 'own_photo', 'licence')),
  photo_rights_holder text check (length(btrim(photo_rights_holder)) between 2 and 200),
  photo_rights_source text check (length(btrim(photo_rights_source)) between 2 and 300),
  photo_rights_on date check (photo_rights_on <= (now() at time zone 'utc')::date + 1),
  notes text not null default '' check (length(notes) <= 3000),
  status text not null default 'draft' check (status in ('draft', 'pending', 'verified', 'rejected', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  -- Around each city only. This also keeps out the far shore of the Gulf of Aqaba.
  -- Keep in step with BOUNDS in app/src/domain/places.ts.
  constraint in_its_city check (latitude is null or case city
    when 'hurghada' then latitude between 26.6 and 27.65 and longitude between 33.3 and 34.15
    when 'sharm' then latitude between 27.7 and 28.3 and longitude between 33.9 and 34.5 end),
  constraint photo_has_rights check (photo_path is null or (photo_path ~ ('^' || id || '/[0-9a-f-]{36}\.(webp|jpg)$')
    and num_nulls(photo_alt, photo_rights_kind, photo_rights_holder, photo_rights_source, photo_rights_on) = 0)),
  constraint verified_is_complete check (status <> 'verified' or (length(btrim(description)) >= 30
    and num_nulls(latitude, verification_method, source_name, checked_on) = 0
    and (kind = 'place' or operator_name is not null)))
);
create unique index activities_once on public.activities (city, lower(name));

-- Which hotels show it. The distance is always worked out, never stored or typed.
create table public.hotel_activities (
  hotel_id uuid not null references public.hotels (id),
  activity_id uuid not null references public.activities (id),
  created_at timestamptz not null default now(),
  primary key (hotel_id, activity_id)
);
create index on public.hotel_activities (activity_id);

create trigger touch before update on public.activities for each row execute function private.touch();
create trigger log_change after insert or update or delete on public.activities
  for each row execute function private.log_change();
create trigger log_change after insert or update or delete on public.hotel_activities
  for each row execute function private.log_change();

create function private.stamp_verified() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'verified' and (tg_op = 'INSERT' or old.status <> 'verified') then new.verified_at := now(); end if;
  return new;
end $$;
create trigger stamp_verified before insert or update on public.activities
  for each row execute function private.stamp_verified();

-- Checked within 12 months, like the confirmation of a hotel. After that it leaves the site by itself.
create function private.is_public_activity(a public.activities) returns boolean
language sql stable set search_path = '' as $$
  select a.status = 'verified' and a.checked_on between (current_date - interval '12 months')::date and current_date
$$;

-- Only what can be shown beside at least one public hotel, with the distance to each.
create function public.public_activities() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'name', a.name, 'kind', a.kind, 'category', a.category, 'description', a.description, 'area', nullif(a.area, ''),
    'route', a.route, 'operator', a.operator_name, 'officialUrl', a.official_url,
    'source', a.source_name, 'checkedOn', a.checked_on, 'hotels', near.hotels,
    'photo', case when a.photo_path is not null then
      jsonb_build_object('path', a.photo_path, 'alt', a.photo_alt, 'credit', a.photo_credit) end
  )) order by a.name, a.id), '[]')
  from public.activities a
  cross join lateral (
    select jsonb_object_agg(d.slug, round(d.km::numeric, 1)) as hotels
    from (select h.slug, private.distance_km(h.latitude, h.longitude, a.latitude, a.longitude) as km
      from public.hotel_activities l join public.hotels h on h.id = l.hotel_id
      where l.activity_id = a.id and private.is_public(h)) d
    where d.km <= private.nearby_km()
  ) near
  where private.is_public_activity(a) and near.hotels is not null
$$;

create function private.rebuild_after_activity_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.request_rebuild();
  return null;
end $$;
create trigger rebuild_site after update on public.activities for each row
  when (old.status = 'verified' or new.status = 'verified') execute function private.rebuild_after_activity_change();

create function private.rebuild_after_link_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select from public.activities where id = coalesce(new.activity_id, old.activity_id) and status = 'verified') then
    perform private.request_rebuild();
  end if;
  return null;
end $$;
create trigger rebuild_site after insert or delete on public.hotel_activities
  for each row execute function private.rebuild_after_link_change();

-- ---------------------------------------------------------------- access

-- Editors prepare; only the owner verifies, rejects, stops, or changes what is on the site.
create function private.can_edit_activity(p_activity uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.activities a where a.id = p_activity
    and (private.admin_role() = 'owner' or (private.admin_role() is not null and a.status in ('draft', 'pending'))))
$$;
create function private.is_activity_photo_in_use(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.activities where photo_path = p_path)
$$;
create function private.is_public_activity_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.activities a where a.photo_path = p_path and private.is_public_activity(a))
$$;

alter table public.activities enable row level security;
alter table public.hotel_activities enable row level security;
revoke all on public.activities, public.hotel_activities from public, anon, authenticated;
grant select on public.activities, public.hotel_activities to authenticated;
grant insert (name, kind, category, description, city, area, address, latitude, longitude, route, operator_name, official_url,
    verification_method, source_name, source_url, checked_on, notes, status),
  update (name, kind, category, description, city, area, address, latitude, longitude, route, operator_name, official_url,
    verification_method, source_name, source_url, checked_on, notes, status,
    photo_path, photo_alt, photo_credit, photo_rights_kind, photo_rights_holder, photo_rights_source, photo_rights_on)
  on public.activities to authenticated;
grant insert (hotel_id, activity_id), delete on public.hotel_activities to authenticated;

create policy "admins read" on public.activities for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "add by role" on public.activities for insert to authenticated
  with check ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and status in ('draft', 'pending')));
create policy "edit by role" on public.activities for update to authenticated
  using ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and status in ('draft', 'pending')))
  with check ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and status in ('draft', 'pending')));
create policy "admins read" on public.hotel_activities for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "link by role" on public.hotel_activities for insert to authenticated
  with check (private.can_edit_activity(activity_id));
create policy "unlink by role" on public.hotel_activities for delete to authenticated
  using (private.can_edit_activity(activity_id));

revoke execute on function private.nearby_km(), private.distance_km(numeric, numeric, numeric, numeric), private.stamp_verified(),
  private.is_public_activity(public.activities), private.rebuild_after_activity_change(), private.rebuild_after_link_change(),
  private.can_edit_activity(uuid), private.is_activity_photo_in_use(text), private.is_public_activity_photo(text),
  public.public_activities() from public, anon, authenticated;
grant execute on function public.public_activities() to anon, authenticated;
grant execute on function private.can_edit_activity(uuid), private.is_activity_photo_in_use(text) to authenticated;
grant execute on function private.is_public_activity_photo(text) to anon;

-- Files are private, as for hotels: the site build copies only the pictures it may show.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('activity-photos', 'activity-photos', false, 3145728, array['image/webp', 'image/jpeg']);
create policy "admins read activity photos" on storage.objects for select to authenticated
  using (bucket_id = 'activity-photos' and (select private.admin_role()) is not null);
create policy "admins add activity photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'activity-photos' and private.can_edit_activity(private.photo_hotel(name)));
create policy "admins remove unused activity photos" on storage.objects for delete to authenticated
  using (bucket_id = 'activity-photos' and private.can_edit_activity(private.photo_hotel(name)) and not private.is_activity_photo_in_use(name));
create policy "site build reads public activity photos" on storage.objects for select to anon
  using (bucket_id = 'activity-photos' and private.is_public_activity_photo(name));
