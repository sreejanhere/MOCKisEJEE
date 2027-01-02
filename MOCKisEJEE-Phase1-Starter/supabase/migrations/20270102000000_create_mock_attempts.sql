-- Persist completed MOCKisEJEE attempts per authenticated student.
create table if not exists public.mock_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id text not null,
  exam text not null,
  paper_name text not null,
  completed_at timestamptz not null,
  score numeric not null,
  max_score numeric not null,
  attempted integer not null default 0,
  correct integer not null default 0,
  incorrect integer not null default 0,
  unanswered integer not null default 0,
  duration_seconds integer not null default 0,
  answers jsonb not null default '{}'::jsonb,
  question_snapshot jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (user_id, attempt_id)
);

create index if not exists mock_attempts_user_completed_idx
  on public.mock_attempts (user_id, completed_at desc);

alter table public.mock_attempts enable row level security;

drop policy if exists "Students can read their own mock attempts" on public.mock_attempts;
create policy "Students can read their own mock attempts"
  on public.mock_attempts for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Students can insert their own mock attempts" on public.mock_attempts;
create policy "Students can insert their own mock attempts"
  on public.mock_attempts for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Students can update their own mock attempts" on public.mock_attempts;
create policy "Students can update their own mock attempts"
  on public.mock_attempts for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.mock_attempts to authenticated;
