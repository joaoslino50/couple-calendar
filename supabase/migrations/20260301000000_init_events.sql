-- Create the events table
create table public.events (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone not null,
  owner_email text not null,
  user_id uuid references auth.users not null,
  is_recurring boolean default false
);

-- Turn on RLS
alter table public.events enable row level security;

-- Create policies
create policy "Enable read access for all authenticated users"
  on public.events for select
  to authenticated
  using (true);

create policy "Enable insert for authenticated users"
  on public.events for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Enable delete for users based on user_id"
  on public.events for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Enable update for users based on user_id"
  on public.events for update
  to authenticated
  using (auth.uid() = user_id);

-- Setup realtime
alter publication supabase_realtime add table public.events;
