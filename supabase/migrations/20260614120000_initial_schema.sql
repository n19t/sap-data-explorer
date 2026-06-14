-- Extensions
create extension if not exists pgcrypto;

-- ============================================================
-- Tables
-- ============================================================

create table sap_tables (
  id uuid primary key default gen_random_uuid(),
  table_name text unique not null,
  description text,
  module text,
  created_at timestamptz default now()
);

create table sap_fields (
  id uuid primary key default gen_random_uuid(),
  table_id uuid references sap_tables(id) on delete cascade,
  field_name text not null,
  data_element text,
  domain text,
  data_type text,
  length int,
  description text
);

create table table_relationships (
  id uuid primary key default gen_random_uuid(),
  source_table_id uuid references sap_tables(id) on delete cascade,
  target_table_id uuid references sap_tables(id) on delete cascade,
  source_field text,
  target_field text,
  description text
);

create table user_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  table_id uuid references sap_tables(id) on delete cascade,
  field_id uuid references sap_fields(id) on delete cascade,
  note_text text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  table_id uuid references sap_tables(id) on delete cascade,
  created_at timestamptz default now(),
  unique (user_id, table_id)
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table sap_tables enable row level security;
alter table sap_fields enable row level security;
alter table table_relationships enable row level security;
alter table user_notes enable row level security;
alter table bookmarks enable row level security;

-- Reference data: readable by everyone, writable only via service role
-- (service role bypasses RLS entirely, so no write policy is needed).
create policy "sap_tables are publicly readable"
  on sap_tables for select
  using (true);

create policy "sap_fields are publicly readable"
  on sap_fields for select
  using (true);

create policy "table_relationships are publicly readable"
  on table_relationships for select
  using (true);

-- User-owned data: only the owning user can read/write their rows.
create policy "Users can view their own notes"
  on user_notes for select
  using (auth.uid() = user_id);

create policy "Users can insert their own notes"
  on user_notes for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own notes"
  on user_notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own notes"
  on user_notes for delete
  using (auth.uid() = user_id);

create policy "Users can view their own bookmarks"
  on bookmarks for select
  using (auth.uid() = user_id);

create policy "Users can insert their own bookmarks"
  on bookmarks for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own bookmarks"
  on bookmarks for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own bookmarks"
  on bookmarks for delete
  using (auth.uid() = user_id);

-- ============================================================
-- Full-text search indexes
-- ============================================================

create index sap_tables_search_idx
  on sap_tables
  using gin (to_tsvector('english', table_name || ' ' || coalesce(description, '')));

create index sap_fields_search_idx
  on sap_fields
  using gin (to_tsvector('english', field_name || ' ' || coalesce(description, '')));
