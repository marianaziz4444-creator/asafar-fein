-- ---------------------------------------------------------------- photos

-- Files are private. The site build may read only approved photos of public hotels, and
-- copies them into the site, so a suspended hotel's photos leave together with its page.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hotel-photos', 'hotel-photos', false, 3145728, array['image/webp', 'image/jpeg']);

create table public.hotel_photos (
  id uuid primary key default gen_random_uuid(),
  hotel_id uuid not null references public.hotels (id),
  path text not null unique,
  width int not null check (width between 1 and 4000),
  height int not null check (height between 1 and 4000),
  -- What the picture shows, for people who cannot see it. Needed before approval.
  alt text not null default '' check (length(alt) <= 200),
  -- Shown to visitors when the permission asks for a name.
  credit text check (length(credit) <= 120),
  -- The permission: who gave it, how we know, and when. Never shown to visitors.
  rights_kind text not null check (rights_kind in ('hotel_permission', 'own_photo', 'licence')),
  rights_holder text not null check (length(btrim(rights_holder)) between 2 and 200),
  rights_source text not null check (length(btrim(rights_source)) between 2 and 300),
  rights_on date not null check (rights_on <= (now() at time zone 'utc')::date + 1),
  status text not null default 'pending' check (status in ('pending', 'approved', 'withdrawn')),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint path_in_own_folder check (path ~ ('^' || hotel_id || '/[0-9a-f-]{36}\.(webp|jpg)$'))
);
create index hotel_photos_hotel on public.hotel_photos (hotel_id, position);
create trigger touch before update on public.hotel_photos for each row execute function private.touch();

-- Same as before, for any table that has a hotel_id.
create or replace function private.log_change() returns trigger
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
    (v_row ->> case when tg_table_name = 'hotels' then 'id' else 'hotel_id' end)::uuid,
    nullif(current_setting('app.reason', true), ''), v_before, v_after);
  return null;
end $$;
create trigger log_change after insert or update or delete on public.hotel_photos
  for each row execute function private.log_change();

-- The one rule for what visitors may see, for hotels and their photos.
create function private.is_public(h public.hotels) returns boolean
language sql stable security definer set search_path = '' as $$
  select h.country = 'EG' and h.publication = 'published' and h.verification = 'verified'
    and cardinality(private.evidence_problems(h)) = 0
    and not exists (select from public.hotel_facts f
      where f.hotel_id = h.id and f.state in ('yes', 'no') and f.checked_on > current_date)
$$;

create function private.is_public_photo(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.hotel_photos p join public.hotels h on h.id = p.hotel_id
    where p.path = p_path and p.status = 'approved' and private.is_public(h))
$$;

-- The hotel a file belongs to, from its folder. Null when the folder is not a hotel id.
create function private.photo_hotel(p_path text) returns uuid
language sql immutable set search_path = '' as $$
  select case when p_path ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/' then split_part(p_path, '/', 1)::uuid end
$$;

create function private.is_photo_in_use(p_path text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select from public.hotel_photos where path = p_path and status <> 'withdrawn')
$$;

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
    'photos', (
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('path', p.path, 'alt', p.alt, 'credit', p.credit))
        order by p.position, p.created_at)
      from public.hotel_photos p where p.hotel_id = h.id and p.status = 'approved')
  )) order by h.name, h.slug), '[]')
  from public.hotels h
  where private.is_public(h)
$$;

-- Only the owner approves a photo, and only after saying it shows this exact hotel.
create function public.set_photo_status(p_photo uuid, p_status text, p_exact_hotel boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  p public.hotel_photos;
begin
  if private.admin_role() is distinct from 'owner' then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('approved', 'withdrawn') then
    raise exception 'unknown status' using errcode = '22023';
  end if;
  select * into p from public.hotel_photos where id = p_photo for update;
  if not found then raise exception 'photo not found' using errcode = 'P0002'; end if;
  -- The file is deleted after this, so it cannot come back.
  if p.status = 'withdrawn' then raise exception 'not ready' using errcode = 'P0001', detail = 'withdrawn'; end if;
  if p_status = 'approved' and (p_exact_hotel is not true or length(btrim(p.alt)) < 5) then
    raise exception 'not ready' using errcode = 'P0001', detail = 'alt_or_exact_hotel';
  end if;
  update public.hotel_photos set status = p_status where id = p_photo;
end $$;

create function private.rebuild_after_photo_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select from public.hotels where id = new.hotel_id and publication = 'published') then
    perform private.request_rebuild();
  end if;
  return null;
end $$;
create trigger rebuild_site after update on public.hotel_photos for each row
  when (old.status = 'approved' or new.status = 'approved')
  execute function private.rebuild_after_photo_change();

-- ---------------------------------------------------------------- backups

-- One row: when the weekly copy last finished. Written by scripts/backup.sh.
create table private.last_backup (
  only_row boolean primary key default true check (only_row),
  at timestamptz not null
);

create function private.record_backup() returns void
language sql security definer set search_path = '' as $$
  insert into private.last_backup (at) values (now()) on conflict (only_row) do update set at = excluded.at
$$;

create function public.backup_status() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.admin_role() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object('lastAt', (select at from private.last_backup where only_row));
end $$;

-- ---------------------------------------------------------------- access

alter table public.hotel_photos enable row level security;
revoke all on public.hotel_photos from public, anon, authenticated;
revoke all on private.last_backup from public, anon, authenticated;
grant select on public.hotel_photos to authenticated;
-- The status is left out on purpose: it changes only through set_photo_status.
grant insert (hotel_id, path, width, height, alt, credit, rights_kind, rights_holder, rights_source, rights_on, position)
  on public.hotel_photos to authenticated;
grant update (alt, credit, position) on public.hotel_photos to authenticated;

create policy "admins read" on public.hotel_photos for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "add by role" on public.hotel_photos for insert to authenticated
  with check (private.can_edit_hotel(hotel_id));
create policy "edit by role" on public.hotel_photos for update to authenticated
  using (private.can_edit_hotel(hotel_id) and (status = 'pending' or (select private.admin_role()) = 'owner'))
  with check (private.can_edit_hotel(hotel_id));

revoke execute on function private.is_public(public.hotels), private.is_public_photo(text), private.photo_hotel(text),
  private.is_photo_in_use(text), private.rebuild_after_photo_change(), private.record_backup(),
  public.set_photo_status(uuid, text, boolean), public.backup_status() from public, anon, authenticated;
grant execute on function public.set_photo_status(uuid, text, boolean), public.backup_status(),
  private.photo_hotel(text), private.is_photo_in_use(text) to authenticated;
grant execute on function private.is_public_photo(text) to anon;

-- Files can be added and removed, never replaced: an approved photo stays what was approved.
create policy "admins read hotel photos" on storage.objects for select to authenticated
  using (bucket_id = 'hotel-photos' and (select private.admin_role()) is not null);
create policy "admins add hotel photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'hotel-photos' and private.can_edit_hotel(private.photo_hotel(name)));
create policy "admins remove unused hotel photos" on storage.objects for delete to authenticated
  using (bucket_id = 'hotel-photos' and private.can_edit_hotel(private.photo_hotel(name)) and not private.is_photo_in_use(name));
create policy "site build reads public hotel photos" on storage.objects for select to anon
  using (bucket_id = 'hotel-photos' and private.is_public_photo(name));
