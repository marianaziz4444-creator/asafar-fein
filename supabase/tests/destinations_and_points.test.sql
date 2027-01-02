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
create function act.shown() returns jsonb language sql as $$ select public.public_hotels() -> 0 -> 'points' $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;
set local role authenticated;

-- Cities
select act.as_user(1, 'aal1');
select is((select count(*) from destinations), 0::bigint, 'cities need the second sign-in step');
select act.as_user(1);
select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc');
select is((select count(*) from destinations), 2::bigint, 'both cities are there from the start');
select is(public_destinations(), '{}'::jsonb, 'and not public yet');
select lives_ok($$ update destinations set intro = repeat('كلام ', 10) where key = 'sharm' $$, 'the owner writes a draft');
select is(act.calls(), 1::bigint, 'which starts no build');
select throws_ok($$ update destinations set publication = 'published' where key = 'sharm' $$, '23514', null, 'it cannot be published without a dated source');
select throws_ok($$ update destinations set checked_on = current_date + 5 where key = 'sharm' $$, '23514', null, 'a future date is refused');
select lives_ok($$ update destinations set source = 'زيارة', checked_on = current_date, publication = 'published' where key = 'sharm' $$, 'with one it can');
select is(act.calls(), 2::bigint, 'and that starts a build');
select is(public_destinations() -> 'sharm' ->> 'source', 'زيارة', 'visitors get the text and its source');
select ok(not public_destinations() ? 'hurghada', 'but not the other draft');
select throws_ok($$ insert into destinations (key) values ('sharm') $$, '42501', null, 'cities cannot be added');
select throws_ok($$ delete from destinations where key = 'sharm' $$, '42501', null, 'or removed');
select act.as_user(2);
update destinations set intro = 'تغيير' where key = 'sharm';
select isnt((select intro from destinations where key = 'sharm'), 'تغيير', 'an editor cannot change a city');

-- Pros and cons
select lives_ok($$ select save_hotel(null, null, act.hotel(), act.facts()) $$, 'the older save without points still works');
select lives_ok($$ select act.save('[{"kind":"pro","text":"شط رملة","fact_key":"beach"},{"kind":"con","text":"الأوض قديمة","visited_on":"2026-12-01"}]') $$, 'an editor adds a pro and a con');
select throws_ok($$ select act.save('[{"kind":"pro","text":"كلام من غير أساس"}]') $$, '23514', null, 'a point needs a fact or a visit');
select throws_ok($$ select act.save('[{"kind":"pro","text":"الاتنين","fact_key":"beach","visited_on":"2026-12-01"}]') $$, '23514', null, 'and only one of them');
select throws_ok($$ select act.save('[{"kind":"pro","text":"أكواريوم","fact_key":"aquaPark"}]') $$, 'P0001', 'point without fact', 'the fact must be recorded');
select throws_ok($$ select act.save(null, 'unknown') $$, 'P0001', 'point without fact', 'and cannot lose its answer while a point uses it');
select is((select count(*) from hotel_points), 2::bigint, 'refused saves change nothing');
select lives_ok($$ select act.save(null) $$, 'saving without points');
select is((select count(*) from hotel_points), 2::bigint, 'leaves them alone');

select act.as_user(1);
select is(act.shown(), null, 'points of a hidden hotel are not public');
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '');
select is(act.shown(), '[{"kind":"pro","text":"شط رملة","fact":"beach"},{"kind":"con","text":"الأوض قديمة","visitedOn":"2026-12-01"}]'::jsonb, 'a public hotel shows them in order');
update hotel_facts set state = 'unknown' where key = 'beach';
select is(jsonb_array_length(act.shown()), 1, 'a point whose fact is gone is hidden');
update hotel_facts set state = 'yes' where key = 'beach';
select act.as_user(2);
select throws_ok($$ insert into hotel_points (hotel_id, position, kind, text, visited_on) select id, 5, 'pro', 'كلام', '2026-12-01' from hotels $$, '42501', null, 'an editor cannot add to a public hotel');
delete from hotel_points where position = 1;
select is((select count(*) from hotel_points), 2::bigint, 'or remove from it');
select act.as_user(1);
select lives_ok($$ select act.save('[{"kind":"con","text":"الأوض قديمة","visited_on":"2026-12-01"}]') $$, 'the owner shortens the list');
select is((select string_agg(text, ',') from hotel_points), 'الأوض قديمة', 'and the rest is gone');
select is((select count(*) from change_log where table_name = 'hotel_points' and action = 'delete' and hotel_id is not null), 1::bigint, 'but stays in the history');

set local role anon;
select throws_ok($$ select * from hotel_points $$, '42501', null, 'visitors cannot read the table');
select throws_ok($$ select * from destinations $$, '42501', null, 'or the cities');
select lives_ok($$ select public_destinations() $$, 'only what is public');
reset role;
select * from finish();
rollback;
