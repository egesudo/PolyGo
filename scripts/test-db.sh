#!/usr/bin/env bash
# Runs the Supabase migration and SQL tests against a throwaway local PostgreSQL 16.
#  1. legacy schema (as it was deployed) -> migration twice (idempotency) -> tests
#  2. clean install from supabase_schema.sql -> tests
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
PORT="${PGPORT_TEST:-54329}"
TMP="$(mktemp -d)"
RUN_AS=()
if [ "$(id -u)" = "0" ]; then RUN_AS=(runuser -u postgres --); chown postgres "$TMP"; fi
cleanup() { "${RUN_AS[@]}" "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT

"${RUN_AS[@]}" "$PGBIN/initdb" -D "$TMP/data" -U postgres --auth=trust >/dev/null
"${RUN_AS[@]}" "$PGBIN/pg_ctl" -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start -w >/dev/null

export PGOPTIONS="-c client_min_messages=warning"
psql_run() { # db, on_error_stop, file
  "${RUN_AS[@]}" "$PGBIN/psql" -X -q -h "$TMP" -p "$PORT" -U postgres -d "$1" -v ON_ERROR_STOP="$2" -f "$3"
}
copy() { local f="$TMP/$(basename "$1")"; cp "$1" "$f"; chmod a+r "$f"; echo "$f"; }

STUB=$(copy "$ROOT/supabase/tests/auth_stub.sql")
MIGRATION=$(copy "$ROOT/supabase/migrations/20261225000000_foundation.sql")
TESTS=$(copy "$ROOT/supabase/tests/foundation.test.sql")
SCHEMA=$(copy "$ROOT/supabase_schema.sql")
LEGACY="$TMP/legacy_schema.sql"
git -C "$ROOT" show 08ecf35:supabase_schema.sql > "$LEGACY"; chmod a+r "$LEGACY"

echo "== upgrade path: legacy schema -> migration x2 -> tests"
"${RUN_AS[@]}" "$PGBIN/createdb" -h "$TMP" -p "$PORT" -U postgres upgrade
psql_run upgrade 1 "$STUB"
psql_run upgrade 0 "$LEGACY" >/dev/null 2>&1 || true   # legacy file has a known ordering error; mimic what is live
psql_run upgrade 1 "$MIGRATION"
psql_run upgrade 1 "$MIGRATION"
psql_run upgrade 1 "$TESTS"

echo "== clean install: supabase_schema.sql -> tests"
"${RUN_AS[@]}" "$PGBIN/createdb" -h "$TMP" -p "$PORT" -U postgres fresh
psql_run fresh 1 "$STUB"
psql_run fresh 1 "$SCHEMA"
psql_run fresh 1 "$TESTS"

echo "db tests: all checks passed"
