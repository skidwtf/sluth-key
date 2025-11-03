-- Add expiry_date column to keys table
alter table public.keys add column if not exists expiry_date timestamp with time zone;

-- Add duration_days column to track the duration
alter table public.keys add column if not exists duration_days integer;

-- Create index for faster expiry lookups
create index if not exists idx_keys_expiry_date on public.keys(expiry_date);
