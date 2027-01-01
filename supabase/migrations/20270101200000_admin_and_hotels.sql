-- Admin accounts, hotels, facts and the change log.
-- Every rule that matters is enforced here, because the admin pages run in the
-- browser and a browser can be told to send anything.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Supabase gives its API roles access to new functions by default; stop that here.
-- The built-in grant to everyone is removed function by function at the end, and
-- supabase/tests fails if a later migration forgets to.
alter default privileges in schema public revoke execute on functions from anon, authenticated;

-- ---------------------------------------------------------------- tables

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

create table public.hotels (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(btrim(name)) between 2 and 120),
  other_names text[] not null default '{}',
  country text not null default 'EG' check (country = 'EG'),
  city text not null check (city in ('hurghada', 'sharm')),
  area text not null default '' check (length(area) <= 80),
  address text not null default '' check (length(address) <= 300),
  latitude numeric(8, 5) check (latitude between 22 and 31.7),
  longitude numeric(8, 5) check (longitude between 24.7 and 37),
  stars smallint check (stars between 1 and 5),
  stars_source text check (length(stars_source) <= 200),
  summary text not null default '' check (length(summary) <= 1500),
  official_url text check (official_url ~ '^https://[^\s]+$' and length(official_url) <= 500),
  -- First half of the evidence (P-14): the official record.
  official_method text check (official_method in ('directory', 'licence', 'ministry')),
  official_source text check (length(official_source) <= 300),
  official_url_source text check (official_url_source ~ '^https://[^\s]+$' and length(official_url_source) <= 500),
  official_on date,
  -- Second half: confirmation that it operates now.
  confirmation_method text check (confirmation_method in ('hotel_letter', 'licence', 'ministry')),
  confirmation_source text check (length(confirmation_source) <= 300),
  confirmation_on date,
  notes text not null default '' check (length(notes) <= 3000),
  verification text not null default 'pending' check (verification in ('pending', 'verified', 'rejected')),
  publication text not null default 'draft'
    check (publication in ('draft', 'in_review', 'published', 'needs_update', 'suspended', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  check (stars is null or length(btrim(coalesce(stars_source, ''))) > 0)
);

create table public.fact_types (
  key text primary key check (key ~ '^[a-z][a-zA-Z]{1,39}$'),
  position smallint not null unique
);

insert into public.fact_types (key, position) values
  ('beach', 1), ('meals', 2), ('aquaPark', 3), ('kidsClub', 4), ('kidsPool', 5),
  ('familyRooms', 6), ('wifi', 7), ('heatedPool', 8), ('airportTransfer', 9), ('wheelchair', 10);

create table public.hotel_facts (
  hotel_id uuid not null references public.hotels (id),
  key text not null references public.fact_types (key),
  state text not null check (state in ('yes', 'no', 'unknown', 'unverified', 'na')),
  detail text check (length(detail) <= 120),
  source text check (length(source) <= 300),
  checked_on date,
  primary key (hotel_id, key),
  -- "Yes" and "no" are claims. A claim needs a source and a date.
  constraint claim_needs_source
    check (state not in ('yes', 'no') or (length(btrim(coalesce(source, ''))) > 0 and checked_on is not null))
);

-- No foreign keys: the log must outlive the accounts and records it describes.
create table public.change_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid,
  action text not null,
  table_name text not null,
  hotel_id uuid,
  reason text,
  before jsonb,
  after jsonb
);
create index change_log_hotel on public.change_log (hotel_id, id desc);

-- ---------------------------------------------------------------- who is asking

-- The caller's role, only after the second sign-in step.
create function private.admin_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.admins
  where user_id = (select auth.uid()) and (select auth.jwt()) ->> 'aal' = 'aal2'
$$;

-- Editors work on drafts. Only the owner may touch what is public or decided.
create function private.can_edit(p_publication text) returns boolean
language sql stable set search_path = '' as $$
  select coalesce(private.admin_role() = 'owner'
    or (private.admin_role() = 'editor' and p_publication in ('draft', 'needs_update')), false)
$$;

create function private.can_edit_hotel(p_hotel uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select private.can_edit(publication) from public.hotels where id = p_hotel), false)
$$;

-- ---------------------------------------------------------------- change log

create function private.log_change() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_before jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end;
  v_after jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end;
  v_row jsonb := coalesce(v_after, v_before);
begin
  if v_before - 'updated_at' is not distinct from v_after - 'updated_at' then
    return null;
  end if;
  insert into public.change_log (actor, action, table_name, hotel_id, reason, before, after)
  values ((select auth.uid()), lower(tg_op), tg_table_name,
    case tg_table_name when 'hotels' then (v_row ->> 'id')::uuid when 'hotel_facts' then (v_row ->> 'hotel_id')::uuid end,
    nullif(current_setting('app.reason', true), ''), v_before, v_after);
  return null;
end $$;

create trigger log_change after insert or update or delete on public.hotels
  for each row execute function private.log_change();
create trigger log_change after insert or update or delete on public.hotel_facts
  for each row execute function private.log_change();
create trigger log_change after insert or update or delete on public.admins
  for each row execute function private.log_change();

create function private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger touch before update on public.hotels for each row execute function private.touch();

-- ---------------------------------------------------------------- publishing rules

-- True when the two halves of P-14 are present and the second is recent.
create function private.evidence_problems(h public.hotels) returns text[]
language sql stable set search_path = '' as $$
  select array_remove(array[
    case when length(btrim(coalesce(h.official_source, ''))) = 0 or h.official_method is null
           or h.official_on is null or h.official_on > current_date then 'official_record' end,
    case when length(btrim(coalesce(h.confirmation_source, ''))) = 0 or h.confirmation_method is null
           or h.confirmation_on is null or h.confirmation_on > current_date then 'confirmation'
         when h.confirmation_on < (current_date - interval '12 months')::date then 'confirmation_old' end
  ], null)
$$;

-- Everything that stops a hotel from being published, as codes the admin page explains.
create function private.publish_problems(h public.hotels) returns text[]
language sql stable security definer set search_path = '' as $$
  select private.evidence_problems(h) || array_remove(array[
    case when h.verification <> 'verified' then 'not_verified' end,
    case when length(btrim(h.area)) = 0 or length(btrim(h.address)) = 0 then 'address' end,
    case when h.latitude is null then 'coordinates' end,
    case when length(btrim(h.summary)) < 40 then 'summary' end,
    case when (select count(*) from public.hotel_facts f where f.hotel_id = h.id and f.key in ('beach', 'meals')) < 2
         then 'beach_and_meals' end,
    case when (select count(*) from public.hotel_facts f
               where f.hotel_id = h.id and length(btrim(coalesce(f.source, ''))) > 0 and f.checked_on is not null) < 8
         then 'eight_facts' end,
    case when exists (select from public.hotel_facts f where f.hotel_id = h.id and f.checked_on > current_date)
         then 'future_date' end
  ], null)
$$;

create function public.hotel_publish_problems(p_hotel uuid) returns text[]
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.admin_role() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select private.publish_problems(h) from public.hotels h where h.id = p_hotel);
end $$;

create function public.set_hotel_verification(p_hotel uuid, p_status text, p_identity_matched boolean, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  h public.hotels;
  v_problems text[];
begin
  if private.admin_role() is distinct from 'owner' then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('pending', 'verified', 'rejected') then
    raise exception 'unknown status' using errcode = '22023';
  end if;
  select * into h from public.hotels where id = p_hotel for update;
  if not found then raise exception 'hotel not found' using errcode = 'P0002'; end if;

  if p_status = 'verified' then
    v_problems := private.evidence_problems(h);
    if p_identity_matched is not true then v_problems := v_problems || 'identity_matched'::text; end if;
    if cardinality(v_problems) > 0 then
      raise exception 'not ready' using errcode = 'P0001', detail = array_to_string(v_problems, ',');
    end if;
  elsif length(btrim(coalesce(p_reason, ''))) = 0 then
    raise exception 'not ready' using errcode = 'P0001', detail = 'reason';
  end if;

  perform set_config('app.reason', coalesce(p_reason, ''), true);
  update public.hotels set
    verification = p_status,
    -- Losing verification takes a public hotel down with it.
    publication = case when p_status <> 'verified' and publication = 'published' then 'suspended' else publication end
  where id = p_hotel;
  perform set_config('app.reason', '', true);
end $$;

-- p_checks lists what the person confirmed by hand; it is kept in the log (P-10).
create function public.set_hotel_publication(p_hotel uuid, p_status text, p_checks text[], p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  h public.hotels;
  v_role text := private.admin_role();
  v_problems text[];
begin
  if v_role is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('draft', 'in_review', 'published', 'needs_update', 'suspended', 'archived') then
    raise exception 'unknown status' using errcode = '22023';
  end if;
  select * into h from public.hotels where id = p_hotel for update;
  if not found then raise exception 'hotel not found' using errcode = 'P0002'; end if;
  if v_role <> 'owner' and not (
    (h.publication in ('draft', 'needs_update') and p_status = 'in_review')
    or (h.publication = 'in_review' and p_status = 'draft')
  ) then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if p_status = 'published' then
    v_problems := private.publish_problems(h) || array(
      select c from unnest(array['copy_reviewed', 'preview_checked']
        || case when h.official_url is not null then array['link_tested'] else '{}' end) c
      where c <> all (coalesce(p_checks, '{}')));
    if cardinality(v_problems) > 0 then
      raise exception 'not ready' using errcode = 'P0001', detail = array_to_string(v_problems, ',');
    end if;
  elsif h.publication = 'published' and length(btrim(coalesce(p_reason, ''))) = 0 then
    raise exception 'not ready' using errcode = 'P0001', detail = 'reason';
  end if;

  perform set_config('app.reason', concat_ws(' | ', nullif(btrim(p_reason), ''),
    case when p_status = 'published' then 'confirmed: ' || array_to_string(p_checks, ', ') end), true);
  update public.hotels set publication = p_status where id = p_hotel;
  perform set_config('app.reason', '', true);
end $$;

-- ---------------------------------------------------------------- public list

-- The only thing a visitor, or the site build, can read. It repeats the rules in
-- app/src/domain/visibility.ts, which checks the same records again.
create function public.public_hotels() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'slug', h.slug, 'name', h.name, 'country', h.country, 'city', h.city, 'area', h.area,
    'address', h.address, 'latitude', h.latitude, 'longitude', h.longitude,
    'stars', case when h.stars is not null then jsonb_build_object('count', h.stars, 'source', h.stars_source) end,
    'summary', h.summary, 'officialUrl', h.official_url,
    'verification', h.verification, 'publication', h.publication,
    'officialRecord', jsonb_build_object('source', h.official_source, 'on', h.official_on),
    'recentConfirmation', jsonb_build_object('source', h.confirmation_source, 'on', h.confirmation_on),
    'facts', coalesce((
      select jsonb_object_agg(f.key, jsonb_strip_nulls(jsonb_build_object(
        'state', f.state, 'detail', f.detail, 'source', f.source, 'checkedOn', f.checked_on)))
      from public.hotel_facts f where f.hotel_id = h.id), '{}')
  )) order by h.name, h.slug), '[]')
  from public.hotels h
  where h.country = 'EG' and h.publication = 'published' and h.verification = 'verified'
    and cardinality(private.evidence_problems(h)) = 0
    and not exists (select from public.hotel_facts f
      where f.hotel_id = h.id and f.state in ('yes', 'no') and f.checked_on > current_date)
$$;

-- ---------------------------------------------------------------- first owner

-- Run once from the Supabase SQL editor after creating the first user.
create function private.make_first_owner() returns text
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select from public.admins) then return 'There is already an admin. Nothing changed.'; end if;
  if (select count(*) from auth.users) <> 1 then
    return 'This works only when there is exactly one user. Nothing changed.';
  end if;
  insert into public.admins (user_id, role) select id, 'owner' from auth.users;
  return 'Done. That user is now the owner.';
end $$;

-- ---------------------------------------------------------------- access

alter table public.admins enable row level security;
alter table public.hotels enable row level security;
alter table public.fact_types enable row level security;
alter table public.hotel_facts enable row level security;
alter table public.change_log enable row level security;

revoke all on public.admins, public.hotels, public.fact_types, public.hotel_facts, public.change_log
  from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;

-- Policies call these as the signed-in user.
grant usage on schema private to authenticated;
grant execute on function private.admin_role(), private.can_edit(text), private.can_edit_hotel(uuid) to authenticated;

grant select on public.admins, public.hotels, public.fact_types, public.hotel_facts, public.change_log to authenticated;
-- Statuses are left out on purpose: they change only through the functions above.
grant insert (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source, summary,
  official_url, official_method, official_source, official_url_source, official_on,
  confirmation_method, confirmation_source, confirmation_on, notes) on public.hotels to authenticated;
grant update (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source, summary,
  official_url, official_method, official_source, official_url_source, official_on,
  confirmation_method, confirmation_source, confirmation_on, notes) on public.hotels to authenticated;
grant insert, update on public.hotel_facts to authenticated;

grant execute on function public.hotel_publish_problems(uuid) to authenticated;
grant execute on function public.set_hotel_verification(uuid, text, boolean, text) to authenticated;
grant execute on function public.set_hotel_publication(uuid, text, text[], text) to authenticated;
grant execute on function public.public_hotels() to anon, authenticated;

create policy "see own account, owner sees all" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select private.admin_role()) = 'owner');
create policy "admins read" on public.hotels for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "admins add drafts" on public.hotels for insert to authenticated
  with check ((select private.admin_role()) is not null);
create policy "edit by role" on public.hotels for update to authenticated
  using (private.can_edit(publication)) with check (private.can_edit(publication));
create policy "admins read" on public.fact_types for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "admins read" on public.hotel_facts for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "add by role" on public.hotel_facts for insert to authenticated
  with check (private.can_edit_hotel(hotel_id));
create policy "edit by role" on public.hotel_facts for update to authenticated
  using (private.can_edit_hotel(hotel_id)) with check (private.can_edit_hotel(hotel_id));
create policy "admins read" on public.change_log for select to authenticated
  using ((select private.admin_role()) is not null);
