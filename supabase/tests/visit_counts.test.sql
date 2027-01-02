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
create function act.shown() returns jsonb language sql as $$ select public.event_summary(7) $$;
create function act.total(e text) returns bigint language sql security definer as $$ select coalesce(sum(count), 0) from public.event_counts where event = e $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;
set local role authenticated;

select act.as_user(1);
select act.save(null);
set local role anon;
select lives_ok($$ select count_event('page', 'home'), count_event('page', 'home'), count_event('search') $$, 'a visitor adds to a counter');
select is(act.total('page'), 2::bigint, 'each visit counts once');
select count_event('page', '/etc/passwd'), count_event('nonsense', 'x'), count_event(null, null), count_event('page', null),
  count_event('filter', 'has:nothing'), count_event('filter', 'stars:9'), count_event('source', 'https://example.com/a?id=1');
select is((select sum(act.total(e)) from unnest(array['page', 'nonsense', 'filter', 'source']) e), 2::numeric, 'unknown things are ignored');
select count_event('filter', 'has:beach'), count_event('filter', 'stars:5'), count_event('filter', 'city:sharm');
select is(act.total('filter'), 3::bigint, 'known filters count');

select count_event('hotel', 'demo'), count_event('official', 'demo'), count_event('favourite', 'demo'), count_event('compare_add', 'demo');
select is(act.total('hotel') + act.total('official'), 0::bigint, 'a hidden hotel is not counted');
select count_event('search_empty', 'سافوي'), count_event('search_empty', 'a@b.co'), count_event('search_empty', '010 1234 5678'),
  count_event('search_empty', '٠١٠١٢٣٤٥'), count_event('search_empty', repeat('ا', 41)), count_event('search_empty', '');
select is(act.total('search_empty'), 1::bigint, 'searches that look like a phone or an e-mail are dropped');
select count(count_event('search_empty', 'word ' || n)) from generate_series(1000, 1300) n;
select is(act.total('search_empty'), 200::bigint, 'and the list has a daily limit');
select count_event('search_empty', 'سافوي');
select is(act.total('search_empty'), 201::bigint, 'which does not stop a word already on it');

select throws_ok('select * from event_counts', '42501', null, 'visitors cannot read the counts');
select throws_ok('select event_summary(7)', '42501', null, 'or the summary');
select throws_ok($$ insert into event_counts values (current_date, 'page', 'home', 5) $$, '42501', null, 'or write directly');

set local role authenticated;
select act.as_user(1, 'aal1');
select throws_ok('select event_summary(7)', '42501', null, 'the summary needs the second sign-in step');
select act.as_user(1);
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '');
insert into videos (title, url, city, owner, publication) values ('البحر', 'https://www.youtube.com/shorts/aaaaaaaaaaa', 'sharm', 'own', 'published');
set local role anon;
select count_event('hotel', 'demo'), count_event('video', 'https://www.youtube.com/shorts/aaaaaaaaaaa'), count_event('video', 'https://www.youtube.com/shorts/bbbbbbbbbbb');
select is(act.total('hotel'), 1::bigint, 'a public hotel is counted');
select is(act.total('video'), 1::bigint, 'and a published video');
set local role authenticated;
select act.as_user(2);
select ok(act.shown() @> '[{"event":"page","subject":"home","total":2}]', 'an editor sees the totals');
reset role;
update event_counts set day = current_date - 91 where subject in ('سافوي', 'home');
select private.forget_old_counts();
select is((select count(*) from event_counts where subject in ('سافوي', 'home')), 1::bigint, 'old searches are forgotten, old page counts stay');
select * from finish();
rollback;
