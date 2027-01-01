-- MOCKisEJEE Phase 2: verified PYQ library
-- Run this entire file in Supabase Dashboard > SQL Editor > New query.

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  exam text not null check (exam in ('JEE Main', 'JEE Advanced')),
  year smallint not null check (year between 1980 and 2027),
  paper text,
  subject text not null check (subject in ('Physics', 'Chemistry', 'Mathematics')),
  chapter text not null,
  topic text,
  question_type text not null default 'single_correct',
  question_text text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb,
  solution text,
  marks_positive smallint not null default 4,
  marks_negative smallint not null default -1,
  source_label text,
  source_url text,
  is_verified boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  constraint options_must_be_array check (jsonb_typeof(options) = 'array')
);

create index if not exists questions_public_filters_idx
  on public.questions (exam, year desc, subject, chapter)
  where is_verified = true and is_published = true;

alter table public.questions enable row level security;

drop policy if exists "Anyone can read published verified questions" on public.questions;
create policy "Anyone can read published verified questions"
  on public.questions for select
  using (is_verified = true and is_published = true);

-- No public insert/update/delete policies are created intentionally.
-- Add and verify question records through the Supabase SQL Editor/admin tooling.


-- Allow public visitors to list and download files in the public PYQ bucket.
-- The bucket is public; this policy only enables listing its objects.
drop policy if exists "Public can list JEE 2026 PYQ files" on storage.objects;
create policy "Public can list JEE 2026 PYQ files"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'JEE 2026 PYQ');
