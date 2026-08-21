-- ShukatsuType: 学生プロフィール・診断結果テーブル
-- Supabaseの SQL Editor でこのファイルの内容をそのまま実行してください。

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null,
  university text not null,
  grade text not null,
  contact text not null,
  desired_industries text[] not null default '{}',
  type_code text not null,
  phase text not null default '診断済み',
  notes text not null default ''
);

-- updated_at を自動更新
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists students_set_updated_at on public.students;
create trigger students_set_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

-- Row Level Security
alter table public.students enable row level security;

-- 診断アプリ（未ログインの学生）は新規登録（INSERT）のみ許可
drop policy if exists "students_insert_public" on public.students;
create policy "students_insert_public"
  on public.students
  for insert
  to anon, authenticated
  with check (true);

-- 管理者本人のみ閲覧・更新・削除が可能
-- ⚠️ 'sato.hiroumi@beyond-cafe.com' の部分は、あなたがSupabase Authに登録した
--    管理者用メールアドレスに置き換えてください。
drop policy if exists "students_select_admin" on public.students;
create policy "students_select_admin"
  on public.students
  for select
  to authenticated
  using (auth.jwt() ->> 'email' = 'sato.hiroumi@beyond-cafe.com');

drop policy if exists "students_update_admin" on public.students;
create policy "students_update_admin"
  on public.students
  for update
  to authenticated
  using (auth.jwt() ->> 'email' = 'sato.hiroumi@beyond-cafe.com')
  with check (auth.jwt() ->> 'email' = 'sato.hiroumi@beyond-cafe.com');

drop policy if exists "students_delete_admin" on public.students;
create policy "students_delete_admin"
  on public.students
  for delete
  to authenticated
  using (auth.jwt() ->> 'email' = 'sato.hiroumi@beyond-cafe.com');
