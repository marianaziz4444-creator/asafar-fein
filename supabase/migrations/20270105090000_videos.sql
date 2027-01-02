-- Videos that stay on YouTube or Facebook. Only their address is kept here.

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 3 and 120),
  summary text not null default '' check (length(summary) <= 300),
  -- The site tidies an address before saving it, so the same video cannot be added twice.
  url text not null unique check (url ~ '^https://www\.(youtube\.com/(shorts/|watch\?v=)[A-Za-z0-9_-]{11}|facebook\.com/(reel|[A-Za-z0-9_.-]+/videos)/[0-9]+)$'),
  -- What it shows: one hotel, or a city.
  hotel_id uuid references public.hotels (id),
  city text references public.destinations (key),
  owner text not null check (owner in ('own', 'partner')),
  credit text check (length(credit) <= 120),
  rights_source text check (length(rights_source) <= 300),
  rights_on date check (rights_on <= (now() at time zone 'utc')::date + 1),
  filmed_on date check (filmed_on <= (now() at time zone 'utc')::date + 1),
  publication text not null default 'draft' check (publication in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint shows_one_place check (num_nonnulls(hotel_id, city) = 1),
  constraint partner_gave_permission check (owner = 'own' or publication <> 'published'
    or (length(btrim(coalesce(credit, ''))) > 0 and length(btrim(coalesce(rights_source, ''))) > 0 and rights_on is not null))
);
create index on public.videos (hotel_id);

create trigger touch before update on public.videos for each row execute function private.touch();
create trigger log_change after insert or update or delete on public.videos
  for each row execute function private.log_change();

create function private.rebuild_after_video_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.publication = 'published' or (tg_op = 'UPDATE' and old.publication = 'published') then
    perform private.request_rebuild();
  end if;
  return null;
end $$;
create trigger rebuild_site after insert or update on public.videos for each row
  execute function private.rebuild_after_video_change();

-- A video of a hotel that visitors cannot see is hidden with it.
create function public.public_videos() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'title', v.title, 'summary', nullif(v.summary, ''), 'url', v.url, 'city', coalesce(v.city, h.city), 'hotel', h.slug,
    'owner', v.owner, 'credit', case when v.owner = 'partner' then v.credit end, 'filmedOn', v.filmed_on
  )) order by v.created_at desc, v.id), '[]')
  from public.videos v left join public.hotels h on h.id = v.hotel_id
  where v.publication = 'published' and (v.hotel_id is null or private.is_public(h))
$$;

-- Editors prepare videos; only the owner puts one on the site or changes one that is there.
alter table public.videos enable row level security;
revoke all on public.videos from public, anon, authenticated;
grant select on public.videos to authenticated;
grant insert (title, summary, url, hotel_id, city, owner, credit, rights_source, rights_on, filmed_on, publication),
  update (title, summary, url, hotel_id, city, owner, credit, rights_source, rights_on, filmed_on, publication)
  on public.videos to authenticated;
create policy "admins read" on public.videos for select to authenticated
  using ((select private.admin_role()) is not null);
create policy "add by role" on public.videos for insert to authenticated
  with check ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and publication <> 'published'));
create policy "edit by role" on public.videos for update to authenticated
  using ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and publication <> 'published'))
  with check ((select private.admin_role()) = 'owner' or ((select private.admin_role()) is not null and publication <> 'published'));

revoke execute on function private.rebuild_after_video_change(), public.public_videos() from public, anon, authenticated;
grant execute on function public.public_videos() to anon, authenticated;
