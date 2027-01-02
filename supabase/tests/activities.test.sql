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
create function act.shown() returns jsonb language sql as $$ select public.public_activities() $$;
grant usage on schema act to authenticated, anon;
grant execute on all functions in schema act to authenticated, anon;
set local role authenticated;

-- What can be saved
select act.as_user(1, 'aal1');
select throws_ok($$ insert into activities (name, category, city) values ('متحف', 'museum', 'sharm') $$, '42501', null, 'adding needs the second sign-in step');
select act.as_user(1);
select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc');
select throws_ok($$ insert into activities (name, category, city, latitude, longitude) values ('متحف', 'museum', 'sharm', 29.96, 31.43) $$, '23514', null, 'a place in Cairo is not in Sharm');
select throws_ok($$ insert into activities (name, category, city, latitude, longitude) values ('متحف', 'museum', 'sharm', 28.05, 34.6) $$, '23514', null, 'nor is the far shore');
select throws_ok($$ insert into activities (name, category, city, country) values ('متحف', 'museum', 'sharm', 'SA') $$, '42501', null, 'the country cannot be chosen');
select throws_ok($$ insert into activities (name, category, city, status) values ('متحف', 'museum', 'sharm', 'verified') $$, '23514', null, 'an incomplete place cannot be verified');

-- An editor prepares
select act.as_user(2);
select lives_ok($$ insert into activities (name, category, city, description, latitude, longitude, verification_method, source_name, checked_on)
  values ('متحف', 'museum', 'sharm', 'وصف تجريبي طويل كفاية للمكان ده', 28.0, 34.3, 'own_visit', 'زيارة', current_date) $$, 'an editor adds a draft');
select throws_ok($$ insert into activities (name, category, city) values ('متحف', 'sights', 'sharm') $$, '23505', null, 'the same place cannot be added twice');
select lives_ok($$ update activities set status = 'pending' $$, 'and sends it for review');
select throws_ok($$ update activities set status = 'verified' $$, '42501', null, 'but cannot verify it');
select throws_ok($$ update activities set verified_at = now() $$, '42501', null, 'or write the date of it');
select throws_ok($$ update activities set photo_path = id || '/11111111-1111-1111-1111-111111111111.webp' $$, '23514', null, 'a picture needs its permission');
select throws_ok($$ delete from activities $$, '42501', null, 'nobody deletes');

-- The hotel: 27.9, 34.3, which is 11.1 km away
select act.as_user(1);
select act.save(null);
select act.as_user(2);
select lives_ok($$ insert into hotel_activities (hotel_id, activity_id) select h.id, a.id from hotels h, activities a $$, 'an editor links it to a hotel');
select act.as_user(1);
update activities set status = 'verified';
select ok((select verified_at is not null from activities), 'the date of verification is kept');
select is(act.calls(), 2::bigint, 'verifying starts a build');
select is(act.shown(), '[]'::jsonb, 'nothing is shown beside a hidden hotel');
select set_hotel_verification((select id from hotels), 'verified', true, '');
select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '');
set local role anon;
select is(act.shown(), jsonb_build_array(jsonb_build_object('name', 'متحف', 'kind', 'place', 'category', 'museum', 'description', 'وصف تجريبي طويل كفاية للمكان ده',
  'source', 'زيارة', 'checkedOn', current_date, 'hotels', '{"demo": 11.1}'::jsonb)), 'beside a public one it comes with the distance');
select throws_ok('select 1 from activities', '42501', null, 'visitors cannot read the tables');
select throws_ok('select 1 from hotel_activities', '42501', null, 'either of them');

set local role authenticated;
select act.as_user(2);
update activities set name = 'تغيير' where city = 'sharm';
select is((select name from activities), 'متحف', 'an editor cannot change what is on the site');
delete from hotel_activities where true;
select is((select count(*) from hotel_activities), 1::bigint, 'or unlink it');
select act.as_user(1);
update activities set latitude = 28.2 where city = 'sharm';
select is(act.shown(), '[]'::jsonb, 'farther than 25 km is not near, even when linked');
update activities set latitude = 28.0, checked_on = (current_date - interval '12 months')::date - 1 where city = 'sharm';
select is(act.shown(), '[]'::jsonb, 'a check older than 12 months hides it');
update activities set checked_on = (current_date - interval '12 months')::date where city = 'sharm';
select is(jsonb_array_length(act.shown()), 1, 'exactly 12 months is accepted');

-- The picture
update activities set photo_path = id || '/11111111-1111-1111-1111-111111111111.webp', photo_alt = 'مدخل المتحف', photo_rights_kind = 'own_photo',
  photo_rights_holder = 'إحنا', photo_rights_source = 'سر الإذن', photo_rights_on = current_date where city = 'sharm';
select is(act.shown() -> 0 -> 'photo' ->> 'alt', 'مدخل المتحف', 'an approved picture is shown');
select ok(act.shown()::text not like '%سر الإذن%', 'without the details of its permission');
reset role;
insert into storage.objects (bucket_id, name) select 'activity-photos', photo_path from activities;
set local role anon;
select is((select count(*) from storage.objects where bucket_id = 'activity-photos'), 1::bigint, 'the build can read its file');
set local role authenticated;
select act.as_user(1);
-- The store refuses direct deletes before our own rule is asked; this lets the test reach that rule.
set local storage.allow_delete_query = 'true';
delete from storage.objects where bucket_id = 'activity-photos';
select is((select count(*) from storage.objects where bucket_id = 'activity-photos'), 1::bigint, 'a picture in use cannot be deleted');
select is(act.calls(), 7::bigint, 'every change to what is shown starts a build');
update activities set status = 'inactive' where city = 'sharm';
select is(act.shown(), '[]'::jsonb, 'stopping it removes it');
set local role anon;
select is((select count(*) from storage.objects where bucket_id = 'activity-photos'), 0::bigint, 'and closes its file');
set local role authenticated;
select act.as_user(1);
update activities set status = 'verified' where city = 'sharm';
select set_hotel_publication((select id from hotels), 'suspended', '{}', 'تجديد');
select is(act.shown(), '[]'::jsonb, 'a suspended hotel takes its list with it');
delete from hotel_activities where true;
select is((select array_agg(action order by id) from change_log where table_name = 'hotel_activities' and hotel_id is not null), array['insert', 'delete'], 'the hotel''s history has both');
select ok((select count(*) from change_log where table_name = 'activities') >= 8, 'and every change to the place is recorded');
select * from finish();
rollback;
