-- ============================================================================
-- Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi
-- Supabase (PostgreSQL + Auth + RLS) Veritabanı Şeması
--
-- Kullanım: Supabase Dashboard -> SQL Editor -> New Query ekranına yapıştırıp
-- tek seferde çalıştırın (Run). Tekrar çalıştırılabilir (idempotent) yapıdadır.
-- ============================================================================

-- 0. Gerekli eklenti (UUID üretimi için)
create extension if not exists pgcrypto;

-- ============================================================================
-- 1. TABLOLAR
-- ============================================================================

-- 1.1 Bölümler (departments)
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- 1.2 Kullanıcı Profilleri (profiles) - auth.users ile birebir ilişkili
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null,
  role text not null default 'lecturer' check (role in ('admin', 'lecturer')),
  department_id uuid references public.departments(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 1.3 Öğrenciler (students)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_no text not null unique,
  full_name text not null,
  department_id uuid not null references public.departments(id) on delete restrict,
  grade smallint not null check (grade between 1 and 4),
  section text not null check (section in ('A', 'B', 'C')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 1.4 Öğretim Görevlisi Ders/Şube Atamaları (lecturer_assignments)
create table if not exists public.lecturer_assignments (
  id uuid primary key default gen_random_uuid(),
  lecturer_id uuid not null references public.profiles(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  grade smallint not null check (grade between 1 and 4),
  section text not null check (section in ('A', 'B', 'C')),
  course_name text not null,
  created_at timestamptz not null default now(),
  constraint lecturer_assignments_unique
    unique (lecturer_id, department_id, grade, section, course_name)
);

-- 1.5 Yoklama Oturumları (attendance_sessions)
create table if not exists public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lecturer_id uuid not null references public.profiles(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete restrict,
  grade smallint not null check (grade between 1 and 4),
  section text not null check (section in ('A', 'B', 'C')),
  course_name text not null,
  present_count integer not null default 0 check (present_count >= 0),
  absent_count integer not null default 0 check (absent_count >= 0),
  excused_count integer not null default 0 check (excused_count >= 0),
  details jsonb not null default '[]'::jsonb
);

-- ============================================================================
-- 2. PERFORMANS İNDEKSLERİ
-- ============================================================================

create index if not exists idx_profiles_role
  on public.profiles (role);

create index if not exists idx_students_class
  on public.students (department_id, grade, section);

create index if not exists idx_students_full_name
  on public.students (full_name);

create index if not exists idx_lecturer_assignments_lecturer
  on public.lecturer_assignments (lecturer_id);

create index if not exists idx_lecturer_assignments_class
  on public.lecturer_assignments (department_id, grade, section);

create index if not exists idx_attendance_sessions_created_at
  on public.attendance_sessions (created_at desc);

create index if not exists idx_attendance_sessions_lecturer
  on public.attendance_sessions (lecturer_id, created_at desc);

create index if not exists idx_attendance_sessions_class
  on public.attendance_sessions (department_id, grade, section);

-- ============================================================================
-- 3. YARDIMCI FONKSİYONLAR VE TETİKLEYİCİLER (TRIGGERS)
-- ============================================================================

-- 3.1 RLS sonsuz döngüsünü önleyen SECURITY DEFINER admin kontrolü
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 3.2 Kullanıcının kendi rolünü okuyan yardımcı fonksiyon (yetki yükseltmeyi önler)
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.profiles
  where id = auth.uid();
$$;

-- 3.3 Öğrenci güncellenme zamanı tetikleyicisi
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
  before update on public.students
  for each row
  execute function public.set_updated_at();

-- 3.4 Yeni Auth kullanıcısı oluşturulduğunda otomatik profil açma
-- Güvenlik gereği varsayılan rol her zaman 'lecturer' atanır.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(
      nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
      split_part(coalesce(new.email, 'user'), '@', 1)
    ),
    'lecturer'
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 3.5 Auth e-posta güncellendiğinde profiles tablosunu senkronize et
create or replace function public.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = new.email
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_updated();

-- 3.6 Şema çalıştırılmadan önce oluşturulmuş Auth kullanıcıları varsa profillerini tamamla
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(
    nullif(trim(u.raw_user_meta_data->>'full_name'), ''),
    split_part(coalesce(u.email, 'user'), '@', 1)
  ),
  'lecturer'
from auth.users u
on conflict (id) do update
  set email = excluded.email;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- ============================================================================

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.lecturer_assignments enable row level security;
alter table public.attendance_sessions enable row level security;

-- 4.1 departments politikaları
drop policy if exists "departments_select_authenticated" on public.departments;
create policy "departments_select_authenticated"
  on public.departments
  for select
  to authenticated
  using (true);

drop policy if exists "departments_insert_admin" on public.departments;
create policy "departments_insert_admin"
  on public.departments
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "departments_update_admin" on public.departments;
create policy "departments_update_admin"
  on public.departments
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "departments_delete_admin" on public.departments;
create policy "departments_delete_admin"
  on public.departments
  for delete
  to authenticated
  using (public.is_admin());

-- 4.2 profiles politikaları
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
  on public.profiles
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "profiles_update_self_name" on public.profiles;
create policy "profiles_update_self_name"
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.get_my_role());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles
  for delete
  to authenticated
  using (public.is_admin());

-- 4.3 students politikaları
-- Admin tüm öğrencileri görür/yönetir; öğretim görevlileri yalnızca atandıkları
-- bölüm + sınıf + şubedeki öğrencileri salt-okunur olarak görebilir.
drop policy if exists "students_select_admin_or_assigned_lecturer" on public.students;
create policy "students_select_admin_or_assigned_lecturer"
  on public.students
  for select
  to authenticated
  using (
    public.is_admin()
    or exists (
      select 1
      from public.lecturer_assignments la
      where la.lecturer_id = auth.uid()
        and la.department_id = students.department_id
        and la.grade = students.grade
        and la.section = students.section
    )
  );

drop policy if exists "students_insert_admin" on public.students;
create policy "students_insert_admin"
  on public.students
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "students_update_admin" on public.students;
create policy "students_update_admin"
  on public.students
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "students_delete_admin" on public.students;
create policy "students_delete_admin"
  on public.students
  for delete
  to authenticated
  using (public.is_admin());

-- 4.4 lecturer_assignments politikaları
drop policy if exists "assignments_select_admin_or_own" on public.lecturer_assignments;
create policy "assignments_select_admin_or_own"
  on public.lecturer_assignments
  for select
  to authenticated
  using (public.is_admin() or lecturer_id = auth.uid());

drop policy if exists "assignments_insert_admin" on public.lecturer_assignments;
create policy "assignments_insert_admin"
  on public.lecturer_assignments
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "assignments_update_admin" on public.lecturer_assignments;
create policy "assignments_update_admin"
  on public.lecturer_assignments
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "assignments_delete_admin" on public.lecturer_assignments;
create policy "assignments_delete_admin"
  on public.lecturer_assignments
  for delete
  to authenticated
  using (public.is_admin());

-- 4.5 attendance_sessions politikaları
-- Admin tüm yoklamaları görür/yönetir; öğretim görevlileri yalnızca kendi
-- yoklamalarını görebilir ve yalnızca atandıkları şubeler için yoklama ekleyebilir.
drop policy if exists "attendance_select_admin_or_own" on public.attendance_sessions;
create policy "attendance_select_admin_or_own"
  on public.attendance_sessions
  for select
  to authenticated
  using (public.is_admin() or lecturer_id = auth.uid());

drop policy if exists "attendance_insert_admin_or_assigned" on public.attendance_sessions;
create policy "attendance_insert_admin_or_assigned"
  on public.attendance_sessions
  for insert
  to authenticated
  with check (
    public.is_admin()
    or (
      lecturer_id = auth.uid()
      and exists (
        select 1
        from public.lecturer_assignments la
        where la.lecturer_id = auth.uid()
          and la.department_id = attendance_sessions.department_id
          and la.grade = attendance_sessions.grade
          and la.section = attendance_sessions.section
          and la.course_name = attendance_sessions.course_name
      )
    )
  );

drop policy if exists "attendance_update_admin" on public.attendance_sessions;
create policy "attendance_update_admin"
  on public.attendance_sessions
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "attendance_delete_admin" on public.attendance_sessions;
create policy "attendance_delete_admin"
  on public.attendance_sessions
  for delete
  to authenticated
  using (public.is_admin());

-- ============================================================================
-- 5. YETKİLENDİRME (GRANTS)
-- ============================================================================

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.departments to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select, insert, update, delete on public.lecturer_assignments to authenticated;
grant select, insert, update, delete on public.attendance_sessions to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_my_role() to authenticated;

-- ============================================================================
-- 6. ÖRNEK BAŞLANGIÇ VERİSİ (İsteğe bağlı olarak düzenleyebilirsiniz)
-- ============================================================================

insert into public.departments (name)
values
  ('Kimya'),
  ('Biyoloji')
on conflict (name) do nothing;

-- ============================================================================
-- İLK ADMİN KULLANICISINI ATAMA (Supabase Auth'dan kullanıcı oluşturduktan sonra):
-- Aşağıdaki satırın başındaki "--" işaretini kaldırıp kendi e-postanızı yazarak
-- SQL Editor'de çalıştırabilirsiniz:
--
-- update public.profiles
-- set role = 'admin', full_name = 'Sistem Yöneticisi'
-- where email = 'admin@universite.edu.tr';
-- ============================================================================
