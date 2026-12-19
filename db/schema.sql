-- Run once in your Postgres SQL editor. Server connects with DATABASE_URL.
create table if not exists reports (
  id uuid primary key,
  report jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists leads (
  id uuid primary key,
  report_id uuid not null references reports(id),
  email text not null,
  company text not null default '',
  role text not null default '',
  spend_band text not null default '',
  intent text not null,
  email_status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (report_id,email)
);
create table if not exists rate_limits (
  key text primary key,
  count integer not null,
  expires_at timestamptz not null
);
create table if not exists llm_reservations (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now()
);
create index if not exists llm_reservation_time on llm_reservations(created_at);
-- Deny access through a Supabase public REST client, if used. Only server DB role accesses data.
alter table reports enable row level security;
alter table leads enable row level security;
alter table rate_limits enable row level security;
alter table llm_reservations enable row level security;
