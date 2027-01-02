#!/usr/bin/env bash
# Copies the catalogue (cities, hotels, facts, pros and cons, photo records, videos, nearby places, history) and the public photos into a folder.
# Usage: backup.sh <folder>, with the database address in DB_URL and the site key in
# SUPABASE_URL and SUPABASE_KEY. Left out on purpose: accounts, and the secret site link.
# restore.sh puts the copy back; database.yml proves that on every change.
set -euo pipefail
: "${DB_URL:?}" "${SUPABASE_URL:?}" "${SUPABASE_KEY:?}"
out=${1:?folder}
mkdir -p "$out/photos"
pg() { docker run --rm -i --network host -e DB_URL postgres:17 sh -c "$1"; }

pg 'pg_dump "$DB_URL" --data-only --no-owner --no-privileges \
  -t public.destinations -t public.hotels -t public.hotel_facts -t public.hotel_points -t public.hotel_photos -t public.videos \
  -t public.activities -t public.hotel_activities -t public.change_log' > "$out/data.sql.new"
grep -q '^-- PostgreSQL database dump complete' "$out/data.sql.new" || { echo "The copy is incomplete." >&2; exit 1; }
# These two lines change on every run and would make each copy look different.
sed -i '/^\\\(un\)\?restrict /d' "$out/data.sql.new"
mv "$out/data.sql.new" "$out/data.sql"

# Withdrawn photos are dropped from the copy, because their permission has ended.
withdrawn=$(pg 'psql "$DB_URL" -X -At -v ON_ERROR_STOP=1 -c "select path from public.hotel_photos where status = '"'withdrawn'"'"')
while read -r path; do [ -z "$path" ] || rm -f "$out/photos/$path"; done <<< "$withdrawn"

curl -fsS --retry 3 -X POST "$SUPABASE_URL/rest/v1/rpc/public_hotels" -H "apikey: $SUPABASE_KEY" -H 'content-type: application/json' -d '{}' |
  jq -r '.[].photos // [] | .[].path' |
  while read -r path; do
    [ -s "$out/photos/$path" ] && continue
    mkdir -p "$out/photos/$(dirname "$path")"
    curl -fsS --retry 3 "$SUPABASE_URL/storage/v1/object/authenticated/hotel-photos/$path" -H "apikey: $SUPABASE_KEY" -o "$out/photos/$path"
  done

# The same for the pictures of nearby places. They have their own folder, because they have their own store.
mkdir -p "$out/activity-photos"
places=$(curl -fsS --retry 3 -X POST "$SUPABASE_URL/rest/v1/rpc/public_activities" -H "apikey: $SUPABASE_KEY" -H 'content-type: application/json' -d '{}' |
  jq -r '.[].photo.path // empty')
# A picture that no record uses any more was taken down, so it leaves the copy too.
used=$(pg 'psql "$DB_URL" -X -At -v ON_ERROR_STOP=1 -c "select photo_path from public.activities where photo_path is not null"')
find "$out/activity-photos" -type f -printf '%P\n' | while read -r path; do
  grep -qxF -- "$path" <<< "$used" || rm -f "$out/activity-photos/$path"
done
while read -r path; do
  if [ -z "$path" ] || [ -s "$out/activity-photos/$path" ]; then continue; fi
  mkdir -p "$out/activity-photos/$(dirname "$path")"
  curl -fsS --retry 3 "$SUPABASE_URL/storage/v1/object/authenticated/activity-photos/$path" -H "apikey: $SUPABASE_KEY" -o "$out/activity-photos/$path"
done <<< "$places"

pg 'psql "$DB_URL" -X -q -v ON_ERROR_STOP=1 -c "select private.record_backup()"' > /dev/null
echo "OK: $(wc -c < "$out/data.sql") bytes of data, $(find "$out/photos" "$out/activity-photos" -type f | wc -l) photos."
