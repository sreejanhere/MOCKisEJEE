-- Enforce one attempt per student per mock paper.
-- Existing saved attempts are backfilled so students cannot retake them.
create table if not exists public.mock_exam_locks (
  user_id uuid not null references auth.users(id) on delete cascade,
  exam text not null,
  paper_name text not null,
  reserved_at timestamptz not null default now(),
  primary key (user_id, exam, paper_name)
);

insert into public.mock_exam_locks (user_id, exam, paper_name)
select distinct user_id, exam, paper_name
from public.mock_attempts
on conflict (user_id, exam, paper_name) do nothing;

alter table public.mock_exam_locks enable row level security;

drop policy if exists "Students can read their own mock exam locks" on public.mock_exam_locks;
create policy "Students can read their own mock exam locks"
  on public.mock_exam_locks for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students can reserve their own mock exam locks" on public.mock_exam_locks;
create policy "Students can reserve their own mock exam locks"
  on public.mock_exam_locks for insert
  to authenticated
  with check (auth.uid() = user_id);

revoke all on table public.mock_exam_locks from anon, authenticated;
grant select, insert on table public.mock_exam_locks to authenticated;

-- No update or delete policy: once reserved, a student's paper lock is permanent.
