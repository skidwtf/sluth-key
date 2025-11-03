-- Create keys table to store generated keys
create table if not exists public.keys (
  id uuid primary key default gen_random_uuid(),
  key_value text unique not null,
  created_at timestamp with time zone default now(),
  used boolean default false,
  used_at timestamp with time zone,
  metadata jsonb
);

-- Create index for faster lookups
create index if not exists idx_keys_key_value on public.keys(key_value);
create index if not exists idx_keys_used on public.keys(used);
create index if not exists idx_keys_created_at on public.keys(created_at desc);

-- Enable RLS
alter table public.keys enable row level security;

-- Allow public read access for API validation
create policy "Allow public to read keys"
  on public.keys for select
  using (true);

-- Allow public insert for key generation
create policy "Allow public to insert keys"
  on public.keys for insert
  with check (true);

-- Allow public update for marking keys as used
create policy "Allow public to update keys"
  on public.keys for update
  using (true);
