create table chapter_progress (
  user_id uuid references auth.users(id) on delete cascade,
  chapter_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, chapter_slug)
);

create table quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  chapter_slug text not null,
  question_id text not null,
  correct boolean not null,
  answered_at timestamptz not null default now()
);

create table flashcard_reviews (
  user_id uuid references auth.users(id) on delete cascade,
  chapter_slug text not null,
  card_id text not null,
  last_reviewed_at timestamptz not null default now(),
  primary key (user_id, chapter_slug, card_id)
);

alter table chapter_progress enable row level security;
alter table quiz_attempts enable row level security;
alter table flashcard_reviews enable row level security;

create policy "Users manage their own chapter progress"
  on chapter_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own quiz attempts"
  on quiz_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage their own flashcard reviews"
  on flashcard_reviews for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index quiz_attempts_user_chapter_idx on quiz_attempts (user_id, chapter_slug);
