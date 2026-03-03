-- HR Management System Supabase Schema
-- Target: Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Extends auth.users)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  employee_id text unique,
  full_name text not null,
  role text check (role in ('admin', 'manager', 'employee')) default 'employee',
  department text,
  position text,
  base_salary numeric,
  started_at date default now(),
  avatar_url text,
  is_online boolean default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Timesheets Table (Attendance & OT)
create table if not exists timesheets (
  id uuid default uuid_generate_v4() primary key,
  profile_id uuid references profiles(id) on delete cascade not null,
  clock_in timestamp with time zone default now() not null,
  clock_out timestamp with time zone,
  total_hours numeric default 0,
  ot_hours numeric default 0,
  status text check (status in ('pending', 'approved', 'rejected')) default 'approved',
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table profiles enable row level security;
alter table timesheets enable row level security;

-- 3. RLS Policies (Profiles)
do $$
begin
    if not exists (select 1 from pg_policies where policyname = 'Public profiles are viewable by everyone.') then
        create policy "Public profiles are viewable by everyone." on profiles for select using (true);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'Users can update own profile.') then
        create policy "Users can update own profile." on profiles for update using (auth.uid() = id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'Admins can update all profiles.') then
        create policy "Admins can update all profiles." on profiles for all using (
          exists (select 1 from profiles where id = auth.uid() and role = 'admin')
        );
    end if;
end
$$;

-- 4. RLS Policies (Timesheets)
do $$
begin
    if not exists (select 1 from pg_policies where policyname = 'Employees can view own timesheets.') then
        create policy "Employees can view own timesheets." on timesheets for select using (auth.uid() = profile_id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'Employees can clock in.') then
        create policy "Employees can clock in." on timesheets for insert with check (auth.uid() = profile_id);
    end if;
    if not exists (select 1 from pg_policies where policyname = 'Employees can update own non-approved timesheets.') then
        create policy "Employees can update own non-approved timesheets." on timesheets for update using (
          auth.uid() = profile_id and status != 'approved'
        );
    end if;
    if not exists (select 1 from pg_policies where policyname = 'Managers/Admins view all timesheets.') then
        create policy "Managers/Admins view all timesheets." on timesheets for select using (
          exists (select 1 from profiles where id = auth.uid() and role in ('admin', 'manager'))
        );
    end if;
end
$$;

-- 5. Automations (Calculate Hours & OT)
create or replace function calculate_hours()
returns trigger as $$
begin
  if new.clock_out is not null then
    -- Calculate difference in hours
    new.total_hours := extract(epoch from (new.clock_out - new.clock_in)) / 3600;
    
    -- Automatic OT Logic: > 8 hours is OT
    if new.total_hours > 8 then
      new.ot_hours := new.total_hours - 8;
    else
      new.ot_hours := 0;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

-- Drop trigger if exists and recreate
drop trigger if exists tr_calculate_hours on timesheets;
create trigger tr_calculate_hours
before update or insert on timesheets
for each row execute function calculate_hours();

-- 6. Realtime setup
-- Check if table is already in publication before adding
do $$
begin
  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table profiles;
  end if;

  if not exists (
    select 1 from pg_publication_tables 
    where pubname = 'supabase_realtime' and tablename = 'timesheets'
  ) then
    alter publication supabase_realtime add table timesheets;
  end if;
end
$$;
