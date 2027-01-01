#!/usr/bin/env bash
# Proves that our data can leave the hosted database and be restored elsewhere.
# Works only inside its own temporary schema, which it removes at the end.
#
# Source database: PGHOST, PGPORT, PGUSER, PGPASSWORD, PGDATABASE, PGSSLMODE.
# Empty database to restore into: TARGET_URL. It is changed, so never use a live one.
set -euo pipefail

: "${PGHOST:?}" "${PGPASSWORD:?}" "${TARGET_URL:?}"
schema=backup_test
file=$(mktemp)

source_sql() { psql -X -q -At -v ON_ERROR_STOP=1 "$@"; }
# Keep the source password away from the target connection.
target_sql() { env -u PGPASSWORD -u PGHOST -u PGPORT -u PGUSER -u PGDATABASE -u PGSSLMODE psql -X -q -At -v ON_ERROR_STOP=1 "$TARGET_URL" "$@"; }

if [ "$(source_sql -c "select count(*) from pg_namespace where nspname = '$schema'")" != 0 ]; then
  echo "Schema $schema already exists in the source. Check it, then remove it by hand." >&2
  exit 1
fi
trap 'rm -f "$file"; source_sql -c "set client_min_messages = warning; drop schema if exists $schema cascade"' EXIT

echo "Source version: $(source_sql -c 'show server_version')"
source_sql <<SQL
create schema $schema;
create table $schema.hotels (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  publication text not null check (publication in ('draft', 'published', 'suspended')),
  facts jsonb not null,
  checked_on date
);
alter table $schema.hotels enable row level security;
create policy "public reads published" on $schema.hotels for select to anon using (publication = 'published');
insert into $schema.hotels (slug, name, publication, facts, checked_on)
select 'demo-' || n, 'فندق النموذج ' || n, (array['draft', 'published', 'suspended'])[n % 3 + 1],
       jsonb_build_object('meals', 'All inclusive', 'beach', 'رملة، وبتاع الفندق'), date '2026-12-01' + n
from generate_series(1, 30) n;
SQL

fingerprint="select count(*) || ' rows, ' || md5(string_agg(h::text, '|' order by id)) from $schema.hotels h"
rules="select relrowsecurity || ', ' || (select count(*) from pg_policies where schemaname = '$schema')
       || ' policy, ' || (select count(*) from pg_constraint where conrelid = c.oid and contype in ('p', 'u', 'c')) || ' constraints'
       from pg_class c where oid = '$schema.hotels'::regclass"

pg_dump --schema="$schema" --no-owner --file="$file"
echo "Backup size: $(wc -c < "$file") bytes"

target_sql -c "do \$\$ begin if not exists (select from pg_roles where rolname = 'anon') then create role anon; end if; end \$\$"
target_sql --single-transaction -f "$file" > /dev/null

for check in "$fingerprint" "$rules"; do
  before=$(source_sql -c "$check")
  after=$(target_sql -c "$check")
  echo "Original: $before"
  echo "Restored: $after"
  [ -n "$before" ] && [ "$before" = "$after" ] || { echo "The restored copy is different." >&2; exit 1; }
done
echo "OK: the restored copy matches the original."
