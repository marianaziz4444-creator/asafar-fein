-- How often things happen on the site, counted per day. There is no visitor in here: no
-- address, no device, no identifier and no time of day, so nobody can be followed.

create table public.event_counts (
  day date not null,
  event text not null,
  subject text not null,
  count integer not null check (count > 0),
  primary key (day, event, subject)
);

-- The one thing a visitor's browser can write. It adds one to a known counter and ignores
-- everything else in silence. It answers nothing, so it cannot be used to look for hidden hotels.
create function public.count_event(p_event text, p_subject text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_day date := (now() at time zone 'Africa/Cairo')::date;
  v_known boolean;
begin
  v_known := case p_event
    when 'page' then p_subject in ('home', 'hotels', 'hotel', 'destinations', 'hurghada', 'sharm', 'compare', 'favourites', 'videos', 'about', 'how-we-verify')
    when 'source' then p_subject in ('direct', 'facebook', 'instagram', 'google', 'youtube', 'tiktok', 'other')
    when 'search' then p_subject = ''
    when 'compare' then p_subject = ''
    when 'search_empty' then
      -- What people looked for and did not find. Anything that could be a phone or an e-mail is dropped.
      length(p_subject) between 2 and 40 and p_subject = btrim(p_subject) and p_subject !~ '[@<>[:cntrl:]]'
      and length(regexp_replace(p_subject, '[^0-9٠-٩۰-۹]', '', 'g')) < 5
      and (exists (select from public.event_counts c where c.day = v_day and c.event = 'search_empty' and c.subject = p_subject)
        or (select count(*) from public.event_counts c where c.day = v_day and c.event = 'search_empty') < 200)
    when 'filter' then p_subject in ('city:hurghada', 'city:sharm', 'meals:all', 'meals:full', 'meals:half', 'meals:breakfast')
      or p_subject ~ '^stars:[1-5]$'
      or exists (select from public.fact_types t where p_subject = 'has:' || t.key)
    when 'video' then exists (select from public.videos v left join public.hotels h on h.id = v.hotel_id
      where v.url = p_subject and v.publication = 'published' and (v.hotel_id is null or private.is_public(h)))
    when 'hotel' then exists (select from public.hotels h where h.slug = p_subject and private.is_public(h))
    when 'favourite' then exists (select from public.hotels h where h.slug = p_subject and private.is_public(h))
    when 'compare_add' then exists (select from public.hotels h where h.slug = p_subject and private.is_public(h))
    when 'official' then exists (select from public.hotels h where h.slug = p_subject and private.is_public(h))
    else false end;
  if v_known is not true then return; end if;
  insert into public.event_counts as c (day, event, subject, count) values (v_day, p_event, p_subject, 1)
  on conflict (day, event, subject) do update set count = c.count + 1 where c.count < 100000;
end $$;

create function public.event_summary(p_days integer) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if private.admin_role() is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('event', s.event, 'subject', s.subject, 'total', s.total) order by s.total desc, s.subject), '[]')
    from (select event, subject, sum(count) as total from public.event_counts
      where day > (now() at time zone 'Africa/Cairo')::date - least(greatest(p_days, 1), 400)
      group by event, subject order by total desc, subject limit 500) s);
end $$;

-- What people typed is kept for three months, the rest for a little over a year.
create function private.forget_old_counts() returns void
language sql security definer set search_path = '' as $$
  delete from public.event_counts where day < current_date - 400 or (event = 'search_empty' and day < current_date - 90)
$$;
select cron.schedule('forget-old-counts', '41 2 * * *', 'select private.forget_old_counts()');

alter table public.event_counts enable row level security;
revoke all on public.event_counts from public, anon, authenticated;
revoke execute on function public.count_event(text, text), public.event_summary(integer), private.forget_old_counts()
  from public, anon, authenticated;
grant execute on function public.count_event(text, text) to anon, authenticated;
grant execute on function public.event_summary(integer) to authenticated;
