-- Security hardening for existing MOCKisEJEE tables.
-- Safe to run after the original profiles and mock_attempts migrations.

-- Keep profile rows private to the authenticated owner. The auth trigger
-- remains able to create/update profile rows because it runs as its owner.
alter table public.profiles enable row level security;
drop policy if exists "Users can read their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Authenticated users can read their own profile" on public.profiles;
create policy "Authenticated users can read their own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

-- Students may read and create their own attempts. They cannot edit or delete
-- saved results through the public client API. The app uses INSERT ... DO NOTHING
-- semantics (ignoreDuplicates), so UPDATE permission is not required.
alter table public.mock_attempts enable row level security;
drop policy if exists "Students can read their own mock attempts" on public.mock_attempts;
drop policy if exists "Students can insert their own mock attempts" on public.mock_attempts;
drop policy if exists "Students can update their own mock attempts" on public.mock_attempts;
drop policy if exists "Authenticated students can read their own mock attempts" on public.mock_attempts;
drop policy if exists "Authenticated students can insert their own mock attempts" on public.mock_attempts;

create policy "Authenticated students can read their own mock attempts"
  on public.mock_attempts for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Authenticated students can insert their own mock attempts"
  on public.mock_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

revoke all on table public.mock_attempts from anon, authenticated;
grant select, insert on table public.mock_attempts to authenticated;

-- Ensure anonymous visitors cannot access private profile or attempt data.
-- No DELETE policy is created for either table.
