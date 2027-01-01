-- The hotel's name exactly as the official record spells it, to compare with ours.
alter table public.hotels add column official_name text check (length(official_name) <= 200);
grant insert (official_name), update (official_name) on public.hotels to authenticated;

insert into public.fact_types (key, position) values
  ('pool', 11), ('snorkeling', 12), ('diving', 13), ('gym', 14), ('spa', 15), ('parking', 16);

-- Saves a hotel and its facts together, or not at all. It runs with the caller's own
-- rights, so the access rules and column limits still decide what may change.
-- p_seen is the version the person was editing; a newer one is never overwritten.
create function public.save_hotel(p_id uuid, p_seen timestamptz, p_hotel jsonb, p_facts jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  r public.hotels := jsonb_populate_record(null::public.hotels, p_hotel);
  v_id uuid;
begin
  if p_id is null then
    insert into public.hotels (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source,
      summary, official_url, official_name, official_method, official_source, official_url_source, official_on,
      confirmation_method, confirmation_source, confirmation_on, notes)
    values (r.slug, r.name, r.other_names, r.city, r.area, r.address, r.latitude, r.longitude, r.stars, r.stars_source,
      r.summary, r.official_url, r.official_name, r.official_method, r.official_source, r.official_url_source, r.official_on,
      r.confirmation_method, r.confirmation_source, r.confirmation_on, r.notes)
    returning id into v_id;
  else
    update public.hotels set (slug, name, other_names, city, area, address, latitude, longitude, stars, stars_source,
      summary, official_url, official_name, official_method, official_source, official_url_source, official_on,
      confirmation_method, confirmation_source, confirmation_on, notes)
    = (r.slug, r.name, r.other_names, r.city, r.area, r.address, r.latitude, r.longitude, r.stars, r.stars_source,
      r.summary, r.official_url, r.official_name, r.official_method, r.official_source, r.official_url_source, r.official_on,
      r.confirmation_method, r.confirmation_source, r.confirmation_on, r.notes)
    where id = p_id and updated_at = p_seen
    returning id into v_id;
    if v_id is null then raise exception 'changed elsewhere' using errcode = 'P0001'; end if;
  end if;

  insert into public.hotel_facts as f (hotel_id, key, state, detail, source, checked_on)
  select v_id, x.key, x.state, x.detail, x.source, x.checked_on
  from jsonb_to_recordset(p_facts) as x (key text, state text, detail text, source text, checked_on date)
  on conflict (hotel_id, key) do update
    set state = excluded.state, detail = excluded.detail, source = excluded.source, checked_on = excluded.checked_on;
  return v_id;
end $$;
revoke execute on function public.save_hotel(uuid, timestamptz, jsonb, jsonb) from public, anon;
grant execute on function public.save_hotel(uuid, timestamptz, jsonb, jsonb) to authenticated;
