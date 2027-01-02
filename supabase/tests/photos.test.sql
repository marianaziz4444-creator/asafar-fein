begin;
create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;
select no_plan();

insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000001', 'owner@example.com');
select private.make_first_owner();
insert into auth.users (id, email) values ('00000000-0000-0000-0000-000000000002', 'editor@example.com');
insert into admins values ('00000000-0000-0000-0000-000000000002', 'editor');
insert into hotels (id, slug, name, city, area, address, latitude, longitude, summary, official_method, official_source, official_on,
  confirmation_method, confirmation_source, confirmation_on)
values ('aaaaaaaa-0000-0000-0000-000000000000', 'demo', 'فندق', 'sharm', 'نبق', 'عنوان', 27.9, 34.3, repeat('وصف ', 15),
  'directory', 'دليل', current_date, 'hotel_letter', 'رد', current_date);
insert into hotel_facts (hotel_id, key, state, source, checked_on)
  select 'aaaaaaaa-0000-0000-0000-000000000000', k, 'yes', 'رد', current_date
  from unnest(array['beach','meals','wifi','gym','spa','pool','diving','parking']) k;
insert into private.site_rebuild (url) values ('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc');

create schema act;
create function act.as_user(n int, aal text default 'aal2') returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', format('00000000-0000-0000-0000-00000000000%s', n),
    'role', 'authenticated', 'aal', aal)::text, true) $$;
create function act.calls() returns bigint language sql security definer as $$ select count(*) from net.http_request_queue $$;
create function act.path(n int) returns text language sql as $$
  select format('aaaaaaaa-0000-0000-0000-000000000000/bbbbbbbb-0000-0000-0000-00000000000%s.webp', n) $$;
create function act.add(n int, p_path text default null, p_on date default current_date, p_source text default 'إيميل') returns void language sql as $$
  insert into public.hotel_photos (hotel_id, path, width, height, rights_kind, rights_holder, rights_source, rights_on, position)
  values ('aaaaaaaa-0000-0000-0000-000000000000', coalesce(p_path, act.path(n)), 1600, 1000, 'hotel_permission', 'إدارة الفندق', p_source, p_on, n) $$;
create function act.photo(n int) returns uuid language sql as $$ select id from public.hotel_photos where path = act.path(n) $$;
create function act.file(n int) returns void language sql as $$ insert into storage.objects (bucket_id, name) values ('hotel-photos', act.path(n)) $$;
grant usage on schema act to anon, authenticated;
grant execute on all functions in schema act to anon, authenticated;
set local role authenticated;

select act.as_user(2, 'aal1');
select throws_ok($$ select act.add(1) $$, '42501', null, 'no photo before the second sign-in step');
select throws_ok($$ select act.file(1) $$, '42501', null, 'and no file');
select act.as_user(2);
select lives_ok($$ select act.file(1) $$, 'an editor uploads a file');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('hotel-photos', 'elsewhere/x.webp') $$, '42501', null, 'only inside a hotel folder');
select throws_ok($$ select act.add(1, p_source => ' ') $$, '23514', null, 'a photo needs to say where its permission came from');
select throws_ok($$ select act.add(1, p_on => current_date + 5) $$, '23514', null, 'and a real date');
select throws_ok($$ select act.add(1, p_path => 'cccccccc-0000-0000-0000-000000000000/bbbbbbbb-0000-0000-0000-000000000001.webp') $$, '23514', null, 'and its own hotel folder');
select lives_ok($$ select act.add(1) $$, 'an editor adds a photo');
select is((select status from hotel_photos), 'pending', 'it waits for approval');
select throws_ok($$ update hotel_photos set status = 'approved' where true $$, '42501', null, 'nobody changes the status directly');
select throws_ok($$ update hotel_photos set rights_holder = 'x y' where true $$, '42501', null, 'or the recorded permission');
select throws_ok($$ select set_photo_status(act.photo(1), 'approved', true) $$, '42501', null, 'an editor cannot approve');

select act.as_user(1);
select throws_ok($$ select set_photo_status(act.photo(1), 'approved', true) $$, 'P0001', 'not ready', 'approval needs a description');
update hotel_photos set alt = 'بيسين الفندق' where id = act.photo(1);
select throws_ok($$ select set_photo_status(act.photo(1), 'approved', false) $$, 'P0001', 'not ready', 'and that it is this exact hotel');
select lives_ok($$ select set_photo_status(act.photo(1), 'approved', true) $$, 'the owner approves');
select is(act.calls(), 0::bigint, 'a photo of a hidden hotel starts no build');

set local role anon;
select is((select count(*) from storage.objects), 0::bigint, 'visitors cannot reach a hidden hotel''s photo');
set local role authenticated;
select set_hotel_verification('aaaaaaaa-0000-0000-0000-000000000000', 'verified', true, '');
select set_hotel_publication('aaaaaaaa-0000-0000-0000-000000000000', 'published', array['copy_reviewed','preview_checked'], '');
select act.file(2);
select act.add(2);
select is(act.calls(), 1::bigint, 'adding a waiting photo starts no build');
select act.add(0, p_path => 'aaaaaaaa-0000-0000-0000-000000000000/bbbbbbbb-0000-0000-0000-000000000000.webp');
update hotel_photos set alt = 'الشط قدام الفندق' where id = act.photo(0);
select set_photo_status(act.photo(0), 'approved', true);
select is(act.calls(), 2::bigint, 'approving one for a public hotel does');

set local role anon;
select is((select string_agg(name, ',') from storage.objects), act.path(1), 'visitors reach only approved photos of a public hotel');
select throws_ok($$ select * from hotel_photos $$, '42501', null, 'and never the permission details');
select is(public_hotels() -> 0 -> 'photos' -> 0 ->> 'alt', 'الشط قدام الفندق', 'the list keeps the chosen order');
select is(jsonb_array_length(public_hotels() -> 0 -> 'photos'), 2, 'and leaves out waiting photos');
select unalike(public_hotels()::text, '%إدارة الفندق%', 'and the permission holder');
set local role authenticated;

select act.as_user(2);
update hotel_photos set alt = 'تغيير' where id = act.photo(1);
select is((select alt from hotel_photos where id = act.photo(1)), 'بيسين الفندق', 'an editor cannot change a published hotel''s photo');
select act.as_user(1);
select is(private.is_photo_in_use(act.path(1)), true, 'a photo in use is protected from deletion');
select lives_ok($$ select set_photo_status(act.photo(1), 'withdrawn', null) $$, 'the owner withdraws a photo');
select is(private.is_photo_in_use(act.path(1)), false, 'then its file can go');
select is(act.calls(), 3::bigint, 'and the site is rebuilt');
select throws_ok($$ select set_photo_status(act.photo(1), 'approved', true) $$, 'P0001', 'not ready', 'a withdrawn photo cannot return');
select is((select count(*) from change_log where table_name = 'hotel_photos' and hotel_id = 'aaaaaaaa-0000-0000-0000-000000000000'), 8::bigint, 'every photo change is logged with its hotel');

select is(backup_status(), '{"lastAt": null}'::jsonb, 'no backup yet');
select throws_ok($$ select private.record_backup() $$, '42501', null, 'the admin cannot claim one');
reset role;
select private.record_backup();
set local role authenticated;
select isnt(backup_status() ->> 'lastAt', null, 'a finished backup is shown');
set local role anon;
select throws_ok($$ select backup_status() $$, '42501', null, 'visitors cannot ask');
reset role;
select * from finish();
rollback;
