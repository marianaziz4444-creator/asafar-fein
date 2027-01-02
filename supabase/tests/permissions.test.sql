begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000001', 'owner@example.com');
select is(private.make_first_owner(), 'Done. That user is now the owner.', 'the first user becomes owner');
select is(private.make_first_owner(), 'There is already an admin. Nothing changed.', 'and only once');
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-000000000002', 'editor@example.com'),
  ('00000000-0000-0000-0000-000000000003', 'stranger@example.com');
insert into admins values ('00000000-0000-0000-0000-000000000002', 'editor');

create schema act;
create function act.act_as(n int, aal text default 'aal2') returns void language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', json_build_object(
    'sub', format('00000000-0000-0000-0000-00000000000%s', n), 'role', 'authenticated', 'aal', aal)::text, true);
  execute 'set local role authenticated';
end $$;
create function act.visitor() returns void language plpgsql as $$
begin
  execute 'reset role';
  perform set_config('request.jwt.claims', '{"role":"anon"}', true);
  execute 'set local role anon';
end $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;

-- Every table is protected, including ones added later.
select is_empty($$ select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p')
  and not relrowsecurity $$, 'row security is on for every table');
select is_empty($$ select table_name, privilege_type from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'PUBLIC') $$, 'visitors have no access to any table');
select is(array(select p.proname::text from pg_proc p where pronamespace = 'public'::regnamespace
  and has_function_privilege('anon', p.oid, 'execute')
  and not exists (select from pg_depend d where d.objid = p.oid and d.deptype = 'e') order by 1),
  array['count_event', 'public_activities', 'public_destinations', 'public_hotels', 'public_videos', 'send_report'], 'visitors can call only the public lists, the counter and the report form');

-- Two-step sign-in and strangers.
select act.act_as(1, 'aal1');
select is((select count(*) from fact_types), 0::bigint, 'the owner sees nothing before the second step');
select throws_ok($$ insert into hotels (slug, name, city) values ('a-b', 'فندق', 'sharm') $$, '42501', null, 'and can add nothing');
select act.act_as(3);
select is((select count(*) from fact_types), 0::bigint, 'a user who is not an admin sees nothing');
select throws_ok($$ insert into hotels (slug, name, city) values ('a-b', 'فندق', 'sharm') $$, '42501', null, 'and can add nothing');
select throws_ok($$ insert into admins values ('00000000-0000-0000-0000-000000000003', 'owner') $$, '42501', null, 'and cannot make themselves an admin');
select throws_ok($$ select private.make_first_owner() $$, '42501', null, 'or use the setup function');

-- Editor.
select act.act_as(2);
select lives_ok($$ insert into hotels (slug, name, city, area, address, latitude, longitude, summary, official_url)
  values ('demo', 'فندق النموذج', 'sharm', 'نبق', 'عنوان نموذج', 28.05, 34.43, repeat('وصف ', 15), 'https://example.com/') $$,
  'an editor adds a draft');
select is((select publication || '/' || verification from hotels), 'draft/pending', 'a new hotel starts hidden');
select throws_ok($$ insert into hotels (slug, name, city, publication) values ('x-y', 'فندق', 'sharm', 'published') $$,
  '42501', null, 'nobody can insert a published hotel');
select throws_ok($$ update hotels set publication = 'published' $$, '42501', null, 'or change a status directly');
select throws_ok($$ update hotels set verification = 'verified' $$, '42501', null, 'of either kind');
select throws_ok($$ update admins set role = 'owner' $$, '42501', null, 'an editor cannot change roles');
select throws_ok($$ delete from hotels $$, '42501', null, 'hotels are archived, never deleted');
select throws_ok($$ delete from change_log $$, '42501', null, 'the log cannot be erased');
select throws_ok($$ insert into change_log (action, table_name) values ('x', 'x') $$, '42501', null, 'or forged');
select throws_ok($$ select set_hotel_verification((select id from hotels), 'verified', true, '') $$, '42501', null, 'an editor cannot verify');
select throws_ok($$ select set_hotel_publication((select id from hotels), 'published', '{}', '') $$, '42501', null, 'or publish');
select throws_ok($$ insert into hotel_facts (hotel_id, key, state) select id, 'wifi', 'no' from hotels $$,
  '23514', null, 'a claim without a source is refused');
select lives_ok($$ insert into hotel_facts (hotel_id, key, state, source, checked_on)
  select h.id, t.key, 'yes', 'رد من الفندق', current_date from hotels h, fact_types t where t.position <= 7 $$, 'sourced facts are saved');
select lives_ok($$ select set_hotel_publication((select id from hotels), 'in_review', null, null) $$, 'an editor sends a draft for review');
update hotels set name = 'اسم تاني';
select is((select name from hotels), 'فندق النموذج', 'and cannot edit it during review');

-- Owner: what blocks publishing.
select act.act_as(1);
select is(hotel_publish_problems((select id from hotels)),
  array['official_record', 'confirmation', 'not_verified', 'eight_facts'], 'the missing items are listed');
select throws_ok($$ select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked','link_tested'], '') $$,
  'P0001', 'not ready', 'an incomplete hotel cannot be published');
select throws_ok($$ select set_hotel_verification((select id from hotels), 'verified', true, '') $$, 'P0001', 'not ready', 'or verified without evidence');
update hotels set official_method = 'directory', official_source = 'دليل الوزارة', official_on = current_date,
  confirmation_method = 'hotel_letter', confirmation_source = 'رد من الفندق',
  confirmation_on = (current_date - interval '12 months')::date - 1;
select is((hotel_publish_problems((select id from hotels)))[1], 'confirmation_old', 'a confirmation older than 12 months is refused');
update hotels set confirmation_on = (current_date - interval '12 months')::date;
select throws_ok($$ select set_hotel_verification((select id from hotels), 'verified', false, '') $$, 'P0001', 'not ready', 'identity must be matched by hand');
select lives_ok($$ select set_hotel_verification((select id from hotels), 'verified', true, '') $$, 'full evidence can be verified');
insert into hotel_facts (hotel_id, key, state, source, checked_on) select id, 'heatedPool', 'no', 'رد من الفندق', current_date from hotels;
select throws_ok($$ select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '') $$,
  'P0001', 'not ready', 'the official link must be tested');
select is(public_hotels(), '[]'::jsonb, 'nothing is public yet');
select lives_ok($$ select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked','link_tested'], '') $$,
  'a complete hotel is published');

-- Visitor.
select act.visitor();
select is(public_hotels() -> 0 ->> 'slug', 'demo', 'a visitor sees the published hotel');
select is(jsonb_typeof(public_hotels() -> 0 -> 'otherNames'), 'array', 'with its other names, for search');
select is(public_hotels() -> 0 -> 'facts' -> 'heatedPool' ->> 'state', 'no', 'with its facts');
select ok(not (public_hotels() -> 0 ?| array['id', 'notes', 'updated_at']), 'and no internal fields');
select throws_ok($$ select * from hotels $$, '42501', null, 'but cannot read the table');
select throws_ok($$ select set_hotel_publication(null, 'suspended', null, 'x') $$, '42501', null, 'or call admin functions');

-- Editor against a public hotel.
select act.act_as(2);
update hotels set summary = 'تغيير';
update hotel_facts set state = 'unknown';
select is((select count(*) from hotel_facts where state = 'unknown'), 0::bigint, 'an editor cannot change a public hotel''s facts');
select isnt((select summary from hotels), 'تغيير', 'or its text');
select throws_ok($$ select set_hotel_publication((select id from hotels), 'draft', null, 'x') $$, '42501', null, 'or take it down');

-- Suspension.
select act.act_as(1);
select throws_ok($$ select set_hotel_publication((select id from hotels), 'suspended', null, ' ') $$, 'P0001', 'not ready', 'taking a hotel down needs a reason');
select lives_ok($$ select set_hotel_publication((select id from hotels), 'suspended', null, 'الفندق قفل') $$, 'the owner suspends it');
select is(public_hotels(), '[]'::jsonb, 'and it leaves the public list at once');
select is((select reason from change_log order by id desc limit 1), 'الفندق قفل', 'the reason is logged');
select is((select actor from change_log order by id desc limit 1), '00000000-0000-0000-0000-000000000001'::uuid, 'with the person');
select lives_ok($$ select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked','link_tested'], 'فتح تاني') $$, 'it can return');
select lives_ok($$ select set_hotel_verification((select id from hotels), 'rejected', false, 'الرخصة انتهت') $$, 'losing verification');
select is((select publication from hotels), 'suspended', 'suspends the hotel');

-- Age is checked when the list is read, not only when publishing.
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked','link_tested'], '');
update hotels set confirmation_on = current_date - 400;
select is(public_hotels(), '[]'::jsonb, 'an expired confirmation hides a published hotel');

select * from finish();
rollback;
