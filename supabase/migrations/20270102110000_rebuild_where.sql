-- Supabase refuses an update without a "where" when it comes through the API,
-- even inside a function, so saving the link and publishing would both fail.
create or replace function private.request_rebuild() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_url text := (select url from private.site_rebuild where only_row);
begin
  if v_url is null then return; end if;
  -- Sent only after this transaction commits, so the build always reads the new data.
  update private.site_rebuild
    set requested_at = now(), request_id = net.http_post(url := v_url, timeout_milliseconds := 10000)
    where only_row;
end $$;
