-- 산책기록 Supabase 스키마
-- Supabase 대시보드 > SQL Editor에서 이 파일 내용을 그대로 실행하세요.

create extension if not exists "pgcrypto";

create table if not exists public.walk_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  photo_url text not null,
  lat double precision not null,
  lng double precision not null,
  caption text not null,
  tags text[] not null default '{}',
  mood text not null check (mood in ('평온', '설렘', '그리움', '활기', '쓸쓸함')),
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.walk_records enable row level security;

create policy "select_own_records"
  on public.walk_records for select
  using (auth.uid() = user_id);

create policy "insert_own_records"
  on public.walk_records for insert
  with check (auth.uid() = user_id);

create policy "delete_own_records"
  on public.walk_records for delete
  using (auth.uid() = user_id);

create policy "update_own_records"
  on public.walk_records for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── Storage ──────────────────────────────────────────────
-- 사진을 저장할 public 버킷. 경로는 `${user_id}/${filename}` 형태로 업로드된다.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy "photos_insert_own_folder"
  on storage.objects for insert
  with check (
    bucket_id = 'photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "photos_select_public"
  on storage.objects for select
  using (bucket_id = 'photos');

create policy "photos_delete_own_folder"
  on storage.objects for delete
  using (
    bucket_id = 'photos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
