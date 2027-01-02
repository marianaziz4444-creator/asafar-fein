-- Same as before, with the other spellings of a hotel's name, which search looks in.
create or replace function public.public_hotels() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'slug', h.slug, 'name', h.name, 'otherNames', h.other_names, 'country', h.country, 'city', h.city, 'area', h.area,
    'address', h.address, 'latitude', h.latitude, 'longitude', h.longitude,
    'stars', case when h.stars is not null then jsonb_build_object('count', h.stars, 'source', h.stars_source) end,
    'summary', h.summary, 'officialUrl', h.official_url,
    'verification', h.verification, 'publication', h.publication,
    'officialRecord', jsonb_build_object('source', h.official_source, 'on', h.official_on),
    'recentConfirmation', jsonb_build_object('source', h.confirmation_source, 'on', h.confirmation_on),
    'facts', coalesce((
      select jsonb_object_agg(f.key, jsonb_strip_nulls(jsonb_build_object(
        'state', f.state, 'detail', f.detail, 'source', f.source, 'checkedOn', f.checked_on)))
      from public.hotel_facts f where f.hotel_id = h.id), '{}'),
    'points', (
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
        'kind', p.kind, 'text', p.text, 'fact', p.fact_key, 'visitedOn', p.visited_on)) order by p.position)
      from public.hotel_points p where p.hotel_id = h.id and (p.fact_key is null or exists (
        select from public.hotel_facts f where f.hotel_id = h.id and f.key = p.fact_key and f.state in ('yes', 'no')))),
    'photos', (
      select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('path', p.path, 'alt', p.alt, 'credit', p.credit))
        order by p.position, p.created_at)
      from public.hotel_photos p where p.hotel_id = h.id and p.status = 'approved')
  )) order by h.name, h.slug), '[]')
  from public.hotels h
  where private.is_public(h)
$$;
