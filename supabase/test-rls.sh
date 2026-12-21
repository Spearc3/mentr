#!/usr/bin/env bash
# Runs schema.sql on a throwaway local Postgres and proves the access rules hold.
set -euo pipefail
BIN=${PG_BIN:-/opt/homebrew/opt/postgresql@16/bin}
DIR=$(mktemp -d); PORT=54329
trap '"$BIN/pg_ctl" -D "$DIR" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT
"$BIN/initdb" -D "$DIR" -U postgres --locale=C -E UTF8 >/dev/null 2>&1
"$BIN/pg_ctl" -D "$DIR" -o "-p $PORT -k $DIR" -w start >/dev/null
Q() { "$BIN/psql" -h "$DIR" -p $PORT -U postgres -v ON_ERROR_STOP=1 -qAt "$@"; }
Q <<'SQL'
create role authenticated nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true),'')::uuid $$;
grant usage on schema auth to authenticated;
SQL
Q -f "$(dirname "$0")/schema.sql"
Q <<'SQL'
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage on all sequences in schema public to authenticated;
insert into staff values ('00000000-0000-0000-0000-00000000000a');
insert into candidates(id,name,status) values
  ('00000000-0000-0000-0000-000000000001','Anu','submitted'),
  ('00000000-0000-0000-0000-000000000002','Ben','approved');
insert into listings(id,path,org,city,title,facts,contract,reqs) values
  ('l1','job','A','X','{}','{}','limited','[]'),('l2','job','B','Y','{}','{}','limited','[]');
insert into releases(candidate_id,listing_id,released_by) values
  ('00000000-0000-0000-0000-000000000001','l1','00000000-0000-0000-0000-00000000000a'),
  ('00000000-0000-0000-0000-000000000002','l2','00000000-0000-0000-0000-00000000000a');
SQL
A=00000000-0000-0000-0000-000000000001; B=00000000-0000-0000-0000-000000000002; S=00000000-0000-0000-0000-00000000000a
as() { Q -c "set role authenticated; set app.uid='$1'; $2" 2>&1 | tail -1; }
fail=0
check() { if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1 (got '$2', want '$3')"; fail=1; fi; }
check "unapproved candidate sees no listings, even with a release" "$(as $A 'select count(*) from listings')" 0
check "approved candidate sees only the released listing" "$(as $B 'select string_agg(id,$$,$$) from listings')" l2
check "candidate cannot read another candidate" "$(as $A "select count(*) from candidates where id='$B'")" 0
check "staff see all listings" "$(as $S 'select count(*) from listings')" 2
as $A "update candidates set status='approved' where id='$A'" >/dev/null || true
check "submitted candidate cannot approve themself" "$(Q -c "select status from candidates where id='$A'")" submitted
Q -c "update candidates set status='draft' where id='$A'" 
as $A "update candidates set status='approved' where id='$A'" >/dev/null || true
check "draft candidate cannot approve themself" "$(Q -c "select status from candidates where id='$A'")" draft
check "candidate cannot release a listing to themself" "$(as $B "insert into releases(candidate_id,listing_id,released_by) values ('$B','l1','$B')" | grep -c 'row-level security')" 1
Q -c "insert into documents(candidate_id,kind,storage_path) values ('$A','cv','x')" 
as $A "update documents set status='verified'" >/dev/null || true
check "candidate cannot verify their own document" "$(Q -c "select status from documents where kind='cv'")" uploaded
as $B "delete from documents" >/dev/null || true
check "candidate cannot delete another candidate's document" "$(Q -c "select count(*) from documents")" 1
as $A "delete from documents where kind='cv'" >/dev/null || true
check "candidate can replace an unverified document" "$(Q -c "select count(*) from documents")" 0
Q -c "insert into documents(candidate_id,kind,storage_path,status) values ('$A','cv','x','verified')" 
as $A "delete from documents where kind='cv'" >/dev/null || true
check "candidate cannot delete a verified document" "$(Q -c "select count(*) from documents")" 1
check "candidate cannot write as staff" "$(as $A "insert into messages(candidate_id,from_staff,body) values ('$A',true,'x')" | grep -c 'row-level security')" 1
as $B "select decide('l2','interested')" >/dev/null
check "candidate can decide on a released listing" "$(Q -c "select decision from releases where listing_id='l2'")" interested
exit $fail
