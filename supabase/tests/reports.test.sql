begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000001', 'owner@example.com');
select private.make_first_owner();
insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000002', 'editor@example.com');
insert into admins values ('00000000-0000-0000-0000-000000000002', 'editor');
create schema act;
create function act.as_user(n int, aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', format('00000000-0000-0000-0000-00000000000%s', n),
    'role', 'authenticated', 'aal', aal)::text, true) $$;
create function act.calls() returns bigint language sql security definer as $$ select count(*) from net.http_request_queue $$;
create function act.hotel() returns jsonb language sql as $$
  select jsonb_build_object('slug', 'demo', 'name', 'فندق النموذج', 'other_names', '[]'::jsonb, 'city', 'sharm', 'area', 'نبق', 'address', 'عنوان',
    'latitude', 27.9, 'longitude', 34.3, 'summary', repeat('وصف ', 15), 'notes', '',
    'official_method', 'directory', 'official_source', 'دليل', 'official_on', current_date,
    'confirmation_method', 'hotel_letter', 'confirmation_source', 'رد', 'confirmation_on', current_date) $$;
create function act.facts(p_beach text default 'yes') returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('key', k, 'state', case k when 'beach' then p_beach else 'yes' end, 'source', 'رد', 'checked_on', current_date))
  from unnest(array['beach','meals','wifi','gym','spa','pool','diving','parking']) k $$;
create function act.save(p_points jsonb, p_beach text default 'yes') returns uuid language sql as $$
  select public.save_hotel((select id from public.hotels), (select updated_at from public.hotels), act.hotel(), act.facts(p_beach), p_points) $$;
create function act.shown() returns jsonb language sql as $$ select null::jsonb $$;
create function act.total(e text) returns bigint language sql security definer as $$ select count(*) from public.reports where kind = e $$;
create function act.send(p_hotel text, p_note text, p_email text default '') returns void language sql as $$ select public.send_report('wrong_info', p_hotel, p_note, p_email) $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;
set local role authenticated;

select act.as_user(1);
select act.save(null);
set local role anon;
select throws_ok($$ select act.send('', 'الرقم غلط') $$, 'P0001', 'reports closed', 'reports are closed until the advice comes');
reset role;
create or replace function private.reports_open() returns boolean language sql immutable set search_path = '' as 'select true';
set local role anon;
select throws_ok($$ select act.send('demo', 'الرقم غلط') $$, 'P0001', 'unknown hotel', 'a hidden hotel');
select throws_ok($$ select act.send('nothing', 'الرقم غلط') $$, 'P0001', 'unknown hotel', 'looks like one that does not exist');
set local role authenticated;
select act.as_user(1);
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '');
set local role anon;
select lives_ok($$ select act.send('demo', '  الرقم غلط ', ' me@example.com ') $$, 'a visitor reports a mistake');
select lives_ok($$ select act.send('', 'لينك مش شغال') $$, 'without a hotel or an e-mail');
select throws_ok($$ select act.send('', 'لا') $$, '23514', null, 'a note must say something');
select throws_ok($$ select act.send('', null) $$, '23502', null, 'and cannot be missing');
select throws_ok($$ select act.send('', repeat('ا', 601)) $$, '23514', null, 'or be endless');
select throws_ok($$ select act.send('', 'الرقم غلط', 'not an email') $$, '23514', null, 'an e-mail must look like one');
select throws_ok($$ select public.send_report('spam', '', 'الرقم غلط', '') $$, '23514', null, 'the kind must be known');
select throws_ok('select * from reports', '42501', null, 'visitors cannot read reports');
select throws_ok($$ insert into reports (kind, note) values ('other', 'الرقم غلط') $$, '42501', null, 'or write directly');
select throws_ok('select close_report(null, null)', '42501', null, 'or close one');

set local role authenticated;
select act.as_user(2);
select is((select count(*) from reports), 0::bigint, 'an editor sees no reports');
select throws_ok($$ select close_report(gen_random_uuid(), 'fixed') $$, '42501', null, 'and closes none');
select act.as_user(1, 'aal1');
select is((select count(*) from reports), 0::bigint, 'the owner needs the second sign-in step');
select act.as_user(1);
select results_eq($$ select h.slug, r.note, r.email from reports r left join hotels h on h.id = r.hotel_id where r.hotel_id is not null $$,
  $$ values ('demo', 'الرقم غلط', 'me@example.com') $$, 'the owner reads them, tidied');
select throws_ok($$ select close_report((select id from reports limit 1), 'open') $$, 'P0001', 'unknown status', 'closing needs a result');
select lives_ok($$ select close_report((select id from reports where email is not null), 'fixed') $$, 'the owner closes one');
select is((select email from reports where status = 'fixed'), null, 'and its e-mail is erased');
select throws_ok($$ update reports set note = 'x' $$, '42501', null, 'the text cannot be changed');
select is_empty($$ select * from change_log where table_name = 'reports' $$, 'nothing is copied to the log');

set local role anon;
select count(act.send('', 'رسالة رقم ' || n)) from generate_series(1, 98) n;
select throws_ok($$ select act.send('', 'رسالة زيادة') $$, 'P0001', 'too many reports', 'there is a daily limit');
reset role;
update reports set email = 'old@example.com', created_at = now() - interval '181 days' where note = 'رسالة رقم 1';
update reports set closed_at = now() - interval '91 days' where status = 'fixed';
select private.forget_old_reports();
select is((select email from reports where note = 'رسالة رقم 1'), null, 'an old e-mail is erased even if nobody closed the report');
select is((select count(*) from reports where status = 'fixed'), 0::bigint, 'closed reports are deleted after 90 days');
select * from finish();
rollback;
