-- Mistakes that visitors report. Built closed: a later migration opens it, after the
-- data protection advice in Q-04. No name or phone is asked for, and the e-mail is optional.

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('wrong_info', 'broken_link', 'photo', 'other')),
  hotel_id uuid references public.hotels (id),
  note text not null check (note = btrim(note) and length(note) between 5 and 600),
  email text check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  status text not null default 'open' check (status in ('open', 'fixed', 'dismissed')),
  closed_at timestamptz,
  constraint closed_has_date check ((status = 'open') = (closed_at is null)),
  -- The address is needed only while there is something to answer.
  constraint closed_has_no_email check (status = 'open' or email is null)
);
create index on public.reports (created_at);

-- The switch. To open: a migration that returns true here, and REPORTS_OPEN in app/src/lib/site.ts.
create function private.reports_open() returns boolean
language sql immutable set search_path = '' as $$ select false $$;

create function public.send_report(p_kind text, p_hotel text, p_note text, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_hotel uuid;
begin
  if not private.reports_open() then raise exception 'reports closed'; end if;
  if coalesce(p_hotel, '') <> '' then
    select h.id into v_hotel from public.hotels h where h.slug = p_hotel and private.is_public(h);
    -- The same answer for a hidden hotel and one that never existed.
    if v_hotel is null then raise exception 'unknown hotel'; end if;
  end if;
  -- Visitors are not identified, so the limit is for everyone together.
  if (select count(*) from public.reports where created_at > now() - interval '1 day') >= 100 then
    raise exception 'too many reports';
  end if;
  insert into public.reports (kind, hotel_id, note, email)
  values (p_kind, v_hotel, btrim(p_note), nullif(btrim(coalesce(p_email, '')), ''));
end $$;

create function public.close_report(p_report uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if private.admin_role() is distinct from 'owner' then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('fixed', 'dismissed') then raise exception 'unknown status'; end if;
  update public.reports set status = p_status, closed_at = now(), email = null where id = p_report and status = 'open';
end $$;

create function private.forget_old_reports() returns void
language sql security definer set search_path = '' as $$
  update public.reports set email = null where email is not null and created_at < now() - interval '180 days';
  delete from public.reports where closed_at < now() - interval '90 days';
$$;
select cron.schedule('forget-old-reports', '47 2 * * *', 'select private.forget_old_reports()');

-- Only the owner reads them. They stay out of the change log and the backups.
alter table public.reports enable row level security;
revoke all on public.reports from public, anon, authenticated;
grant select on public.reports to authenticated;
create policy "owner reads" on public.reports for select to authenticated using ((select private.admin_role()) = 'owner');
revoke execute on function private.reports_open(), private.forget_old_reports(), public.send_report(text, text, text, text),
  public.close_report(uuid, text) from public, anon, authenticated;
grant execute on function public.send_report(text, text, text, text) to anon, authenticated;
grant execute on function public.close_report(uuid, text) to authenticated;
