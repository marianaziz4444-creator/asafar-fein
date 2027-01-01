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
-- How many calls to Cloudflare are waiting to be sent.
create function act.calls() returns bigint language sql security definer as $$ select count(*) from net.http_request_queue $$;
create function act.hotel(p_summary text) returns jsonb language sql as $$
  select jsonb_build_object('slug', 'demo', 'name', 'فندق النموذج', 'other_names', '[]'::jsonb, 'city', 'sharm', 'area', 'نبق', 'address', 'عنوان',
    'latitude', 27.9, 'longitude', 34.3, 'summary', p_summary, 'notes', '',
    'official_method', 'directory', 'official_source', 'دليل', 'official_on', current_date,
    'confirmation_method', 'hotel_letter', 'confirmation_source', 'رد', 'confirmation_on', current_date) $$;
create function act.facts() returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('key', k, 'state', 'yes', 'source', 'رد', 'checked_on', current_date))
  from unnest(array['beach','meals','wifi','gym','spa','pool','diving','parking']) k $$;
grant usage on schema act to authenticated;
grant execute on all functions in schema act to authenticated;
set local role authenticated;

select act.as_user(1, 'aal1');
select throws_ok($$ select rebuild_status() $$, '42501', null, 'status needs the second sign-in step');
select act.as_user(2);
select throws_ok($$ select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc') $$, '42501', null, 'an editor cannot set the link');
select act.as_user(1);
select is(rebuild_status(), '{"connected": false}'::jsonb, 'no link at first');
select throws_ok($$ select set_rebuild_link('https://example.com/client/v4/workers/builds/deploy_hooks/abc') $$, '22023', null, 'only a Cloudflare link is accepted');
select throws_ok($$ select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/a@evil.example') $$, '22023', null, 'and only in its exact form');

select lives_ok($$ select save_hotel(null, null, act.hotel(repeat('وصف ', 15)), act.facts()) $$, 'a complete draft is saved');
select set_hotel_verification((select id from hotels), 'verified', true, '');
select lives_ok($$ select set_hotel_publication((select id from hotels), 'published', array['copy_reviewed','preview_checked'], '') $$, 'publishing works without a link');
select is(act.calls(), 0::bigint, 'and calls nobody');

select lives_ok($$ select set_rebuild_link('https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/abc') $$, 'the owner sets the link');
select is(act.calls(), 1::bigint, 'which starts a build at once');
select is(rebuild_status() - 'requestedAt', '{"connected": true, "failed": false}'::jsonb, 'the status never shows the link');
select throws_ok($$ select * from private.site_rebuild $$, '42501', null, 'nor can the owner read it');
select throws_ok($$ select private.request_rebuild() $$, '42501', null, 'or call the build function directly');

select throws_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('قصير'), '[]') $$, 'P0001', 'not ready', 'a published hotel cannot be saved incomplete');
select is(act.calls(), 1::bigint, 'and a refused save starts nothing');
select lives_ok($$ select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel(repeat('جديد ', 15)), '[]') $$, 'a complete change is saved');
select is(act.calls(), 2::bigint, 'and starts a build');
select set_hotel_publication((select id from hotels), 'suspended', null, 'تجربة');
select is(act.calls(), 3::bigint, 'so does suspending');
select save_hotel((select id from hotels), (select updated_at from hotels), act.hotel('قصير'), '[]');
select is(act.calls(), 3::bigint, 'changing a hidden hotel does not');

reset role;
select is((select count(*) from cron.job where jobname = 'rebuild-site-daily'), 1::bigint, 'a daily build is scheduled');
set local role anon;
select throws_ok($$ select rebuild_status() $$, '42501', null, 'visitors cannot ask');
select throws_ok($$ select set_rebuild_link('x') $$, '42501', null, 'or change the link');
reset role;
select * from finish();
rollback;
