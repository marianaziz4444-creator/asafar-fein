begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000001', 'owner@example.com');
select private.make_first_owner();
insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000002', 'editor@example.com');
insert into admins values ('00000000-0000-0000-0000-000000000002', 'editor');
create schema act;
create function act.hotel(p_name text) returns jsonb language sql as $$
  select jsonb_build_object('slug', 'demo', 'name', p_name, 'other_names', array['Demo'], 'city', 'sharm', 'area', '', 'address', '',
    'summary', '', 'notes', '', 'publication', 'published', 'verification', 'verified') $$;
create function act.as_user(n int, aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', format('00000000-0000-0000-0000-00000000000%s', n),
    'role', 'authenticated', 'aal', aal)::text, true) $$;
grant usage on schema act to authenticated;
grant execute on all functions in schema act to authenticated;
set local role authenticated;

select act.as_user(2, 'aal1');
select throws_ok($$ select save_hotel(null, null, act.hotel('فندق'), '[]') $$, '42501', null, 'nothing is saved before the second sign-in step');
select act.as_user(2);
select lives_ok($$ select save_hotel(null, null, act.hotel('فندق النموذج'),
  '[{"key":"wifi","state":"yes","source":"رد من الفندق","checked_on":"2026-12-01"},{"key":"spa","state":"unknown"}]') $$, 'an editor saves a new hotel');
select is((select name || '/' || publication || '/' || verification from hotels), 'فندق النموذج/draft/pending', 'statuses sent along are ignored');
select is((select count(*) from hotel_facts), 2::bigint, 'with its facts');
select throws_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('اسم تاني'),
  '[{"key":"gym","state":"yes"}]') $$, '23514', null, 'an unsourced claim is refused');
select is((select name from hotels), 'فندق النموذج', 'and nothing else from that save is kept');
select throws_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels) - interval '1 second', act.hotel('اسم تاني'), '[]') $$,
  'P0001', 'changed elsewhere', 'an old copy cannot overwrite a newer one');
select lives_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('اسم تاني'), '[]') $$, 'the current copy can be changed');
select set_hotel_publication((select id from hotels), 'in_review', null, null);
select throws_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('اسم تالت'), '[]') $$,
  'P0001', 'changed elsewhere', 'an editor cannot save during review');
select act.as_user(1);
select lives_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('اسم المالك'), '[]') $$, 'the owner can');

select * from finish();
rollback;
