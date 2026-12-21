-- Mentr production schema (Supabase / Postgres).
-- The core rule lives here, not in the UI: a candidate can read a listing only
-- after an advisor has approved them AND released that listing to them.

create type candidate_status as enum ('draft','submitted','changes','approved');
create type doc_status as enum ('uploaded','verified','rejected');

create table staff (user_id uuid primary key);

create function is_staff() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from staff where user_id = auth.uid()) $$;

-- Deliberately no age, gender, religion, ethnicity, marital status or photo columns.
create table candidates (
  id uuid primary key,                -- equals auth.uid()
  name text not null default '',
  path text, field text, edu text, german text, english text,
  exp_years int, available_from text, funds text,
  status candidate_status not null default 'draft',
  consent_at timestamptz,             -- GDPR consent to process and share with partners
  created_at timestamptz not null default now()
);

create table documents (
  id bigint generated always as identity primary key,
  candidate_id uuid not null references candidates(id) on delete cascade,
  kind text not null, storage_path text not null,
  status doc_status not null default 'uploaded', note text,
  unique (candidate_id, kind)
);

create table listings (
  id text primary key, path text not null, org text not null, city text not null,
  title jsonb not null, facts jsonb not null, contract text not null,
  fields text[] not null default '{}', seats int not null default 0, reqs jsonb not null,
  source text not null default 'partner'  -- partner | ba_import
);

create table releases (
  candidate_id uuid not null references candidates(id) on delete cascade,
  listing_id text not null references listings(id),
  note text not null default '',
  released_by uuid not null, released_at timestamptz not null default now(),
  decision text check (decision in ('interested','passed')),
  primary key (candidate_id, listing_id)
);

create table messages (
  id bigint generated always as identity primary key,
  candidate_id uuid not null references candidates(id) on delete cascade,
  from_staff boolean not null, body text not null, at timestamptz not null default now()
);

create table audit_log (
  id bigint generated always as identity primary key,
  actor uuid not null, action text not null, target uuid, detail jsonb,
  at timestamptz not null default now()
);

alter table candidates enable row level security;
alter table documents  enable row level security;
alter table listings   enable row level security;
alter table releases   enable row level security;
alter table messages   enable row level security;
alter table audit_log  enable row level security;
alter table staff      enable row level security;

create policy cand_self_read  on candidates for select using (id = auth.uid() or is_staff());
create policy cand_self_ins   on candidates for insert with check (id = auth.uid() and status = 'draft');
-- A candidate edits only while draft or changes, and can never set their own status past submitted.
create policy cand_self_upd   on candidates for update
  using (id = auth.uid() and status in ('draft','changes'))
  with check (id = auth.uid() and status in ('draft','changes','submitted'));
create policy cand_staff_upd  on candidates for update using (is_staff()) with check (is_staff());

create policy doc_read  on documents for select using (candidate_id = auth.uid() or is_staff());
create policy doc_ins   on documents for insert with check (candidate_id = auth.uid() and status = 'uploaded');
create policy doc_staff on documents for update using (is_staff()) with check (is_staff());
-- Lets a candidate replace a rejected or unchecked file. Verified files stay locked.
create policy doc_del   on documents for delete using (candidate_id = auth.uid() and status <> 'verified');

create policy listing_staff on listings for all using (is_staff()) with check (is_staff());
create policy listing_released on listings for select using (
  exists (select 1 from releases r join candidates c on c.id = r.candidate_id
          where r.listing_id = listings.id and c.id = auth.uid() and c.status = 'approved'));

create policy rel_read  on releases for select using (candidate_id = auth.uid() or is_staff());
create policy rel_staff on releases for insert with check (is_staff() and released_by = auth.uid());
create policy rel_staff_del on releases for delete using (is_staff());

-- A candidate records a decision through this function only, not by updating the row.
create function decide(p_listing text, p_decision text) returns void
language sql security definer set search_path = public as $$
  update releases set decision = p_decision
  where candidate_id = auth.uid() and listing_id = p_listing and p_decision in ('interested','passed');
$$;

create policy msg_read on messages for select using (candidate_id = auth.uid() or is_staff());
create policy msg_cand on messages for insert with check (candidate_id = auth.uid() and from_staff = false);
create policy msg_staff on messages for insert with check (is_staff() and from_staff = true);

create policy audit_staff on audit_log for select using (is_staff());
create policy audit_ins on audit_log for insert with check (is_staff() and actor = auth.uid());
