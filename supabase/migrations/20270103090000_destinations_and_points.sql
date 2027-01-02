-- City introductions, and the pros and cons of each hotel (P-12).

-- ---------------------------------------------------------------- cities

create table public.destinations (
  key text primary key check (key in ('hurghada', 'sharm')),
  intro text not null default '' check (length(intro) <= 1500),
  source text check (length(source) <= 300),
  checked_on date,
  publication text not null default 'draft' check (publication in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  constraint published_intro_has_source check (publication = 'draft'
    or (length(btrim(intro)) >= 40 and length(btrim(coalesce(source, ''))) > 0 and checked_on is not null)),
  constraint checked_in_the_past check (checked_on <= (now() at time zone 'utc')::date + 1)
);
insert into public.destinations (key) values ('hurghada'), ('sharm');
alter table public.hotels add foreign key (city) references public.destinations (key);

create trigger touch before update on public.destinations for each row execute function private.touch();
create trigger log_change after insert or update or delete on public.destinations
  for each row execute function private.log_change();

create function private.rebuild_after_destination_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.request_rebuild();
  return null;
end $$;
create trigger rebuild_site after update on public.destinations for each row
  when (old.publication = 'published' or new.publication = 'published')
  execute function private.rebuild_after_destination_change();

create function public.public_destinations() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(key, jsonb_build_object('intro', intro, 'source', source, 'checkedOn', checked_on)), '{}')
  from public.destinations where publication = 'published'
$$;

-- ---------------------------------------------------------------- pros and cons

create table public.hotel_points (
  hotel_id uuid not null references public.hotels (id),
  position smallint not null check (position between 1 and 12),
  kind text not null check (kind in ('pro', 'con')),
  text text not null check (length(btrim(text)) between 3 and 200),
  -- Either a fact we recorded, or our own visit on a date. Nothing else counts.
  fact_key text references public.fact_types (key),
  visited_on date check (visited_on <= (now() at time zone 'utc')::date + 1),
  primary key (hotel_id, position),
  constraint one_basis check (num_nonnulls(fact_key, visited_on) = 1)
);
create trigger log_change after insert or update or delete on public.hotel_points
  for each row execute function private.log_change();

-- Same as before, with the pros and cons. Without p_points they stay as they are.
drop function public.save_hotel(uuid, timestamptz, jsonb, jsonb);
create function public.save_hotel(p_id uuid, p_seen timestamptz, p_hotel jsonb, p_facts jsonb, p_points jsonb default null)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  r public.hotels := jsonb_populate_record(null::public.hotels, p_hotel);
  v_id uuid;
  v_publication text;
  v_problems text[];
begin
  if p_id is null then
    insert into public.hotels (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source,
      summary, official_url, official_name, official_method, official_source, official_url_source, official_on,
      confirmation_method, confirmation_source, confirmation_on, notes)
    values (r.slug, r.name, r.other_names, r.city, r.area, r.address, r.latitude, r.longitude, r.stars, r.stars_source,
      r.summary, r.official_url, r.official_name, r.official_method, r.official_source, r.official_url_source, r.official_on,
      r.confirmation_method, r.confirmation_source, r.confirmation_on, r.notes)
    returning id, publication into v_id, v_publication;
  else
    update public.hotels set (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source,
      summary, official_url, official_name, official_method, official_source, official_url_source, official_on,
      confirmation_method, confirmation_source, confirmation_on, notes)
    = (r.slug, r.name, r.other_names, r.city, r.area, r.address, r.latitude, r.longitude, r.stars, r.stars_source,
      r.summary, r.official_url, r.official_name, r.official_method, r.official_source, r.official_url_source, r.official_on,
      r.confirmation_method, r.confirmation_source, r.confirmation_on, r.notes)
    where id = p_id and updated_at = p_seen
    returning id, publication into v_id, v_publication;
    if v_id is null then raise exception 'changed elsewhere' using errcode = 'P0001'; end if;
  end if;

  insert into public.hotel_facts as f (hotel_id, key, state, detail, source, checked_on)
  select v_id, x.key, x.state, x.detail, x.source, x.checked_on
  from jsonb_to_recordset(p_facts) as x (key text, state text, detail text, source text, checked_on date)
  on conflict (hotel_id, key) do update
    set state = excluded.state, detail = excluded.detail, source = excluded.source, checked_on = excluded.checked_on;

  if p_points is not null then
    delete from public.hotel_points where hotel_id = v_id and position > jsonb_array_length(p_points);
    insert into public.hotel_points as p (hotel_id, position, kind, text, fact_key, visited_on)
    select v_id, x.n, x.point ->> 'kind', x.point ->> 'text', x.point ->> 'fact_key', (x.point ->> 'visited_on')::date
    from jsonb_array_elements(p_points) with ordinality as x (point, n)
    on conflict (hotel_id, position) do update
      set kind = excluded.kind, text = excluded.text, fact_key = excluded.fact_key, visited_on = excluded.visited_on;
  end if;
  if exists (select from public.hotel_points p where p.hotel_id = v_id and p.fact_key is not null
    and not exists (select from public.hotel_facts f
      where f.hotel_id = v_id and f.key = p.fact_key and f.state in ('yes', 'no'))) then
    raise exception 'point without fact' using errcode = 'P0001';
  end if;

  if v_publication = 'published' then
    v_problems := public.hotel_publish_problems(v_id);
    if cardinality(v_problems) > 0 then
      raise exception 'not ready' using errcode = 'P0001', detail = array_to_string(v_problems, ',');
    end if;
  end if;
  return v_id;
end $$;

-- Same as before, with the pros and cons whose fact is still a sourced "yes" or "no".
create or replace function public.public_hotels() returns jsonb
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
      from public.hotel_facts f where f.hotel_id = h.id), '{}'),
    'points', (
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'kind', p.kind, 'text', p.text, 'fact', p.fact_key, 'visitedOn', p.visited_on)) order by p.position)
      from public.hotel_points p where p.hotel_id = h.id and (p.fact_key is null or exists (
        select from public.hotel_facts f where f.hotel_id = h.id and f.key = p.fact_key and f.state in ('yes', 'no')))),
    'photos', (
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('path', p.path, 'alt', p.alt, 'credit', p.credit))
        order by p.position, p.created_at)
      from public.hotel_photos p where p.hotel_id = h.id and p.status = 'approved')
  )) order by h.name, h.slug), '[]')
  from public.hotels h
  where private.is_public(h)
$$;

-- ---------------------------------------------------------------- access

alter table public.destinations enable row level security;
alter table public.hotel_points enable row level security;
revoke all on public.destinations, public.hotel_points from public, anon, authenticated;
grant select on public.destinations, public.hotel_points to authenticated;
grant update (intro, source, checked_on, publication) on public.destinations to authenticated;
grant insert, update, delete on public.hotel_points to authenticated;

create policy "admins read" on public.destinations for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "owner edits" on public.destinations for update to authenticated
  using ((select private.admin_role()) = 'owner') with check ((select private.admin_role()) = 'owner');
create policy "admins read" on public.hotel_points for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "add by role" on public.hotel_points for insert to authenticated
  with check (private.can_edit_hotel(hotel_id));
create policy "edit by role" on public.hotel_points for update to authenticated
  using (private.can_edit_hotel(hotel_id)) with check (private.can_edit_hotel(hotel_id));
create policy "remove by role" on public.hotel_points for delete to authenticated
  using (private.can_edit_hotel(hotel_id));

revoke execute on function private.rebuild_after_destination_change(), public.public_destinations(),
  public.save_hotel(uuid, timestamptz, jsonb, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_hotel(uuid, timestamptz, jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.public_destinations() to anon, authenticated;
