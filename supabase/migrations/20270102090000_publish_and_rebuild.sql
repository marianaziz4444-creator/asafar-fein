-- The public site is a set of ready-made pages, so every change to what visitors may
-- see has to start a new build. The database does it by calling a secret Cloudflare link.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- One row. Anyone holding the link can start builds, so it is never readable from the site.
create table private.site_rebuild (
  only_row boolean primary key default true check (only_row),
  url text not null,
  requested_at timestamptz,
  request_id bigint
);
revoke all on private.site_rebuild from public, anon, authenticated;

create function private.request_rebuild() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_url text := (select url from private.site_rebuild);
begin
  if v_url is null then return; end if;
  -- Sent only after this transaction commits, so the build always reads the new data.
  update private.site_rebuild
    set requested_at = now(), request_id = net.http_post(url := v_url, timeout_milliseconds := 10000);
end $$;

create function private.rebuild_after_hotel_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform private.request_rebuild();
  return null;
end $$;
-- Saving a hotel's facts always updates the hotel too, so this covers them.
create trigger rebuild_site after update on public.hotels for each row
  when (old.publication = 'published' or new.publication = 'published')
  execute function private.rebuild_after_hotel_change();

create function public.set_rebuild_link(p_url text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.admin_role() is distinct from 'owner' then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_url is null or p_url !~ '^https://api\.cloudflare\.com/client/v4/workers/builds/deploy_hooks/[A-Za-z0-9_-]+/?$' then
    raise exception 'not a deploy hook' using errcode = '22023';
  end if;
  insert into private.site_rebuild (url) values (p_url) on conflict (only_row) do update set url = excluded.url;
  perform private.request_rebuild();
end $$;

-- Says whether the link is set and whether Cloudflare accepted the last call; never the link itself.
create function public.rebuild_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.admin_role() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_build_object('connected', true, 'requestedAt', s.requested_at,
      'failed', coalesce(r.error_msg is not null or r.timed_out or r.status_code not between 200 and 299, false))
    from private.site_rebuild s left join net._http_response r on r.id = s.request_id
  ), jsonb_build_object('connected', false));
end $$;

-- A daily build takes down hotels whose confirmation has passed 12 months.
select cron.schedule('rebuild-site-daily', '17 2 * * *', 'select private.request_rebuild()');

-- Same as before, and a published hotel can no longer be saved in a state that could not be published.
create or replace function public.save_hotel(p_id uuid, p_seen timestamptz, p_hotel jsonb, p_facts jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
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

  if v_publication = 'published' then
    v_problems := public.hotel_publish_problems(v_id);
    if cardinality(v_problems) > 0 then
      raise exception 'not ready' using errcode = 'P0001', detail = array_to_string(v_problems, ',');
    end if;
  end if;
  return v_id;
end $$;

revoke execute on function private.request_rebuild(), private.rebuild_after_hotel_change(),
  public.set_rebuild_link(text), public.rebuild_status() from public, anon, authenticated;
grant execute on function public.set_rebuild_link(text), public.rebuild_status() to authenticated;
