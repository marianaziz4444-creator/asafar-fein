#!/usr/bin/env bash
# Puts a copy made by backup.sh into a new, empty database that already has our migrations.
# Usage: restore.sh <folder>, with the new database address in DB_URL. It refuses a
# database that already holds hotels. Afterwards: create the owner's account, run
# private.make_first_owner(), connect the site link in the admin, and upload the photos.
set -euo pipefail
: "${DB_URL:?}"
in=${1:?folder}
pg() { docker run --rm -i --network host -e DB_URL postgres:17 psql "$DB_URL" -X -q -At -v ON_ERROR_STOP=1 "$@"; }

[ "$(pg -c 'select count(*) from public.hotels')" = 0 ] || { echo "This database already has hotels. Nothing was changed." >&2; exit 1; }
# "replica" keeps the triggers quiet, so history and dates come back exactly as they were.
{
  echo "set session_replication_role = replica;"
  # The migrations already added both cities; the copy brings them back with their text.
  ! grep -q '^COPY public.destinations ' "$in/data.sql" || echo "delete from public.destinations where true;"
  cat "$in/data.sql"
} | pg --single-transaction > /dev/null
echo "OK: $(pg -c 'select count(*) from public.hotels') hotels restored."
