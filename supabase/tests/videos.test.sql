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
create function act.shown() returns jsonb language sql as $$ select public.public_videos() $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;
set local role authenticated;

-- The rules on what can be saved
select act.as_user(1, 'aal1');
select throws_ok($$ insert into videos (title, url, city, owner) values ('البحر', 'https://www.youtube.com/shorts/aaaaaaaaaaa', 'sharm', 'own') $$, '42501', null, 'adding needs the second sign-in step');
select act.as_user(1);
select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc');
select throws_ok($$ insert into videos (title, url, city, owner) values ('البحر', 'https://vimeo.com/1', 'sharm', 'own') $$, '23514', null, 'other sites are refused');
select throws_ok($$ insert into videos (title, url, city, owner) values ('البحر', 'https://www.youtube.com/shorts/aaaaaaaaaaa?si=x', 'sharm', 'own') $$, '23514', null, 'and untidied addresses');
select throws_ok($$ insert into videos (title, url, owner) values ('البحر', 'https://www.youtube.com/shorts/aaaaaaaaaaa', 'own') $$, '23514', null, 'a video must say what it shows');

-- An editor prepares, the owner publishes
select act.as_user(2);
select lives_ok($$ insert into videos (title, url, city, owner) values ('البحر', 'https://www.youtube.com/shorts/aaaaaaaaaaa', 'sharm', 'own') $$, 'an editor adds a draft');
select throws_ok($$ insert into videos (title, url, city, owner) values ('تاني', 'https://www.youtube.com/shorts/aaaaaaaaaaa', 'sharm', 'own') $$, '23505', null, 'the same video cannot be added twice');
select throws_ok($$ insert into videos (title, url, city, owner, publication) values ('تاني', 'https://www.facebook.com/reel/123', 'sharm', 'own', 'published') $$, '42501', null, 'but not a published one');
select throws_ok($$ update videos set publication = 'published' $$, '42501', null, 'or publish it later');
select is(act.calls(), 1::bigint, 'a draft starts no build');
select is(act.shown(), '[]'::jsonb, 'and is not public');
select act.as_user(1);
select lives_ok($$ update videos set publication = 'published' $$, 'the owner publishes it');
select is(act.calls(), 2::bigint, 'which starts a build');
select is(act.shown(), '[{"title":"البحر","url":"https://www.youtube.com/shorts/aaaaaaaaaaa","city":"sharm","owner":"own"}]'::jsonb, 'visitors get only what the page shows');
select act.as_user(2);
update videos set title = 'تغيير' where city = 'sharm';
select is((select title from videos), 'البحر', 'an editor cannot change a published video');
select throws_ok($$ delete from videos where city = 'sharm' $$, '42501', null, 'nobody deletes');

-- Someone else's video
select act.as_user(1);
select throws_ok($$ insert into videos (title, url, city, owner, credit, publication) values ('شريك', 'https://www.facebook.com/a.b/videos/9', 'sharm', 'partner', 'صاحب الفيديو', 'published') $$, '23514', null, 'a partner''s video needs recorded permission');
select lives_ok($$ insert into videos (title, url, city, owner, credit, rights_source, rights_on, publication) values ('شريك', 'https://www.facebook.com/a.b/videos/9', 'sharm', 'partner', 'صاحب الفيديو', 'إيميل', current_date, 'published') $$, 'with it, it can go out');
select ok(act.shown()::text like '%صاحب الفيديو%' and act.shown()::text not like '%إيميل%', 'the credit is shown and the permission is not');

-- A hotel's video follows the hotel
update videos set publication = 'archived' where city = 'sharm';
select is(act.shown(), '[]'::jsonb, 'archived videos are gone');
select act.save(null);
insert into videos (title, url, hotel_id, owner, publication) select 'جولة', 'https://www.youtube.com/watch?v=bbbbbbbbbbb', id, 'own', 'published' from hotels;
select is(act.shown(), '[]'::jsonb, 'a hidden hotel hides its video');
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '');
select is(act.shown() -> 0 ->> 'hotel', 'demo', 'a public hotel shows it');
select is(act.shown() -> 0 ->> 'city', 'sharm', 'with the hotel''s city');
select set_hotel_publication((select id from hotels), 'suspended', '{}', 'تجديد');
select is(act.shown(), '[]'::jsonb, 'and suspending the hotel hides it again');
select is((select count(*) from change_log where table_name = 'videos' and hotel_id is not null), 1::bigint, 'the history names the hotel');
reset role;
set local role anon;
select throws_ok('select 1 from public.videos', '42501', null, 'visitors cannot read the table');
select * from finish();
rollback;
