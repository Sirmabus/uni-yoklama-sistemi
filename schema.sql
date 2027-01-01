-- ============================================================================
-- Üniversite Öğrenci Yoklama ve Devamsızlık Takip Sistemi (v2)
-- Supabase (PostgreSQL + Auth + RLS + Admin Kullanıcı RPC) Veritabanı Şeması
--
-- Kullanım: Supabase Dashboard -> SQL Editor -> New Query ekranına yapıştırıp
-- tek seferde çalıştırın (Run). Hem sıfır kurulumda hem v1 üzerine güncellemede
-- veri kaybı olmadan (idempotent) çalışır.
-- ============================================================================

-- 0. Gerekli eklenti (UUID ve şifre hash üretimi için)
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

-- 1.2 Sınıflar (grades) - Dinamik sınıf yönetimi (Örn: Hazırlık, 1..6 vb.)
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 1.3 Şubeler (sections) - Dinamik şube yönetimi (Örn: A, B, C, D, İÖ vb.)
create table if not exists public.sections (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 1.4 Kullanıcı Profilleri (profiles) - auth.users ile birebir ilişkili
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null,
  role text not null default 'lecturer' check (role in ('admin', 'lecturer')),
  department_id uuid references public.departments(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 1.5 Öğrenciler (students)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  student_no text not null unique,
  full_name text not null,
  department_id uuid not null references public.departments(id) on delete restrict,
  grade text not null,
  section text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 1.6 Öğretim Görevlisi Ders/Şube Atamaları (lecturer_assignments)
create table if not exists public.lecturer_assignments (
  id uuid primary key default gen_random_uuid(),
  lecturer_id uuid not null references public.profiles(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete cascade,
  grade text not null,
  section text not null,
  course_name text not null,
  created_at timestamptz not null default now(),
  constraint lecturer_assignments_unique
    unique (lecturer_id, department_id, grade, section, course_name)
);

-- 1.7 Yoklama Oturumları (attendance_sessions)
create table if not exists public.attendance_sessions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lecturer_id uuid not null references public.profiles(id) on delete cascade,
  department_id uuid not null references public.departments(id) on delete restrict,
  grade text not null,
  section text not null,
  course_name text not null,
  present_count integer not null default 0 check (present_count >= 0),
  absent_count integer not null default 0 check (absent_count >= 0),
  excused_count integer not null default 0 check (excused_count >= 0),
  details jsonb not null default '[]'::jsonb
);

-- ============================================================================
-- 2. VARSAYILAN BAŞLANGIÇ VERİLERİ (Bölüm, Sınıf, Şube)
-- ============================================================================

insert into public.departments (name)
values
  ('Kimya'),
  ('Biyoloji')
on conflict (name) do nothing;

insert into public.grades (code, name, sort_order)
values
  ('1', '1. Sınıf', 1),
  ('2', '2. Sınıf', 2),
  ('3', '3. Sınıf', 3),
  ('4', '4. Sınıf', 4)
on conflict (code) do nothing;

insert into public.sections (name, sort_order)
values
  ('A', 1),
  ('B', 2),
  ('C', 3)
on conflict (name) do nothing;

-- ============================================================================
-- 3. V1 -> V2 GÜVENLİ MİGRASYON (Mevcut verileri koruyarak dinamik FK'ya geçiş)
-- ============================================================================

-- Önce grade kolonunu kullanan RLS politikalarını geçici olarak kaldır
drop policy if exists "students_select_admin_or_assigned_lecturer" on public.students;
drop policy if exists "attendance_insert_admin_or_assigned" on public.attendance_sessions;

do $$
declare
  r record;
begin
  -- Eski sabit grade (1-4) ve section (A,B,C) CHECK kısıtlarını kaldır
  for r in
    select conname, conrelid::regclass as tbl
    from pg_constraint
    where contype = 'c'
      and conrelid in (
        'public.students'::regclass,
        'public.lecturer_assignments'::regclass,
        'public.attendance_sessions'::regclass
      )
      and (
        pg_get_constraintdef(oid) ilike '%grade%'
        or pg_get_constraintdef(oid) ilike '%section%'
      )
  loop
    execute format('alter table %s drop constraint if exists %I', r.tbl, r.conname);
  end loop;

  -- grade kolonları smallint ise text tipine güvenli çevir
  for r in
    select table_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'grade'
      and table_name in ('students', 'lecturer_assignments', 'attendance_sessions')
      and data_type <> 'text'
  loop
    execute format(
      'alter table public.%I alter column grade type text using grade::text',
      r.table_name
    );
  end loop;
end $$;

-- Mevcut tablolarda varsa eksik sınıf/şube değerlerini lookup tablolarına ekle
insert into public.grades (code, name, sort_order)
select distinct g_val, g_val || '. Sınıf', 100
from (
  select grade as g_val from public.students
  union select grade from public.lecturer_assignments
  union select grade from public.attendance_sessions
) existing_grades
where g_val is not null and trim(g_val) <> ''
on conflict (code) do nothing;

insert into public.sections (name, sort_order)
select distinct s_val, 100
from (
  select section as s_val from public.students
  union select section from public.lecturer_assignments
  union select section from public.attendance_sessions
) existing_sections
where s_val is not null and trim(s_val) <> ''
on conflict (name) do nothing;

-- ON UPDATE CASCADE + ON DELETE RESTRICT foreign key bağlantıları
-- (Admin sınıf/şube adını düzenlediğinde tüm ilişkili kayıtlar otomatik güncellenir;
--  kullanımda olan bir sınıf/şube yanlışlıkla silinemez.)
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'students_grade_fkey') then
    alter table public.students
      add constraint students_grade_fkey
      foreign key (grade) references public.grades(code)
      on update cascade on delete restrict;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'students_section_fkey') then
    alter table public.students
      add constraint students_section_fkey
      foreign key (section) references public.sections(name)
      on update cascade on delete restrict;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'lecturer_assignments_grade_fkey') then
    alter table public.lecturer_assignments
      add constraint lecturer_assignments_grade_fkey
      foreign key (grade) references public.grades(code)
      on update cascade on delete restrict;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'lecturer_assignments_section_fkey') then
    alter table public.lecturer_assignments
      add constraint lecturer_assignments_section_fkey
      foreign key (section) references public.sections(name)
      on update cascade on delete restrict;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'attendance_sessions_grade_fkey') then
    alter table public.attendance_sessions
      add constraint attendance_sessions_grade_fkey
      foreign key (grade) references public.grades(code)
      on update cascade on delete restrict;
  end if;

  if not exists (select 1 from pg_constraint where conname = 'attendance_sessions_section_fkey') then
    alter table public.attendance_sessions
      add constraint attendance_sessions_section_fkey
      foreign key (section) references public.sections(name)
      on update cascade on delete restrict;
  end if;
end $$;

-- ============================================================================
-- 4. PERFORMANS İNDEKSLERİ
-- ============================================================================

create index if not exists idx_grades_sort
  on public.grades (sort_order, code);

create index if not exists idx_sections_sort
  on public.sections (sort_order, name);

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
-- 5. YARDIMCI FONKSİYONLAR VE TETİKLEYİCİLER (TRIGGERS)
-- ============================================================================

-- 5.1 RLS sonsuz döngüsünü önleyen SECURITY DEFINER admin kontrolü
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

-- 5.2 Kullanıcının kendi rolünü okuyan yardımcı fonksiyon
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

-- 5.3 Öğrenci güncellenme zamanı tetikleyicisi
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

-- 5.4 Yeni Auth kullanıcısı oluşturulduğunda otomatik profil açma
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

-- 5.5 Auth e-posta güncellendiğinde profiles tablosunu senkronize et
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

-- 5.6 Mevcut Auth kullanıcıları için eksik profilleri tamamla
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
-- 6. ADMİN KULLANICI YÖNETİMİ RPC FONKSİYONLARI
--    (E-posta doğrulaması gerekmeden anında kullanıcı ekleme / düzenleme / silme)
-- ============================================================================

-- 6.1 Yeni kullanıcı oluşturma (yalnızca Admin çağırabilir, hesap anında onaylı açılır)
create or replace function public.admin_create_user(
  p_email text,
  p_password text,
  p_full_name text,
  p_role text default 'lecturer',
  p_department_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = extensions, public, auth
as $$
declare
  v_user_id uuid;
  v_email text;
  v_full_name text;
  v_role text;
  v_encrypted_password text;
begin
  if not public.is_admin() then
    raise exception 'UNAUTHORIZED' using errcode = '42501';
  end if;

  v_email := lower(trim(coalesce(p_email, '')));
  v_full_name := trim(coalesce(p_full_name, ''));
  v_role := coalesce(nullif(trim(p_role), ''), 'lecturer');

  if v_email = '' or position('@' in v_email) = 0 then
    raise exception 'INVALID_EMAIL' using errcode = '22023';
  end if;
  if v_full_name = '' then
    raise exception 'FULL_NAME_REQUIRED' using errcode = '22023';
  end if;
  if length(coalesce(p_password, '')) < 6 then
    raise exception 'PASSWORD_TOO_SHORT' using errcode = '22023';
  end if;
  if v_role not in ('admin', 'lecturer') then
    raise exception 'INVALID_ROLE' using errcode = '22023';
  end if;

  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'EMAIL_EXISTS' using errcode = '23505';
  end if;

  v_user_id := gen_random_uuid();
  v_encrypted_password := crypt(p_password, gen_salt('bf'));

  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    email_change_token_current,
    email_change_confirm_status,
    phone_change,
    phone_change_token,
    reauthentication_token,
    is_sso_user,
    is_anonymous
  ) values (
    '00000000-0000-0000-0000-000000000000',
    v_user_id,
    'authenticated',
    'authenticated',
    v_email,
    v_encrypted_password,
    now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('full_name', v_full_name),
    now(),
    now(),
    '',
    '',
    '',
    '',
    '',
    0,
    '',
    '',
    '',
    false,
    false
  );

  insert into auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) values (
    gen_random_uuid(),
    v_user_id,
    v_user_id::text,
    jsonb_build_object(
      'sub', v_user_id::text,
      'email', v_email,
      'email_verified', true,
      'phone_verified', false
    ),
    'email',
    now(),
    now(),
    now()
  );

  insert into public.profiles (id, email, full_name, role, department_id)
  values (v_user_id, v_email, v_full_name, v_role, p_department_id)
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        role = excluded.role,
        department_id = excluded.department_id;

  return v_user_id;
end;
$$;

-- 6.2 Kullanıcı güncelleme (ad, e-posta, isteğe bağlı yeni şifre, rol, bölüm)
create or replace function public.admin_update_user(
  p_user_id uuid,
  p_full_name text,
  p_email text default null,
  p_password text default null,
  p_role text default 'lecturer',
  p_department_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = extensions, public, auth
as $$
declare
  v_email text;
  v_full_name text;
  v_role text;
  v_current_email text;
begin
  if not public.is_admin() then
    raise exception 'UNAUTHORIZED' using errcode = '42501';
  end if;

  if p_user_id is null then
    raise exception 'USER_NOT_FOUND' using errcode = '22023';
  end if;

  select email into v_current_email from auth.users where id = p_user_id;
  if not found then
    raise exception 'USER_NOT_FOUND' using errcode = '22023';
  end if;

  v_full_name := trim(coalesce(p_full_name, ''));
  v_role := coalesce(nullif(trim(p_role), ''), 'lecturer');
  v_email := lower(trim(coalesce(nullif(trim(p_email), ''), v_current_email)));

  if v_full_name = '' then
    raise exception 'FULL_NAME_REQUIRED' using errcode = '22023';
  end if;
  if v_email = '' or position('@' in v_email) = 0 then
    raise exception 'INVALID_EMAIL' using errcode = '22023';
  end if;
  if v_role not in ('admin', 'lecturer') then
    raise exception 'INVALID_ROLE' using errcode = '22023';
  end if;
  if p_user_id = auth.uid() and v_role <> 'admin' then
    raise exception 'CANNOT_SELF_DEMOTE' using errcode = '22023';
  end if;
  if v_role <> 'admin' and exists (select 1 from public.profiles where id = p_user_id and role = 'admin') then
    if (select count(*) from public.profiles where role = 'admin' and id <> p_user_id) = 0 then
      raise exception 'LAST_ADMIN_REQUIRED' using errcode = '22023';
    end if;
  end if;

  if v_email <> lower(coalesce(v_current_email, '')) then
    if exists (select 1 from auth.users where lower(email) = v_email and id <> p_user_id) then
      raise exception 'EMAIL_EXISTS' using errcode = '23505';
    end if;

    update auth.users
    set email = v_email,
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        updated_at = now()
    where id = p_user_id;

    update auth.identities
    set identity_data = jsonb_set(coalesce(identity_data, '{}'::jsonb), '{email}', to_jsonb(v_email), true),
        updated_at = now()
    where user_id = p_user_id and provider = 'email';
  end if;

  if p_password is not null and length(trim(p_password)) > 0 then
    if length(p_password) < 6 then
      raise exception 'PASSWORD_TOO_SHORT' using errcode = '22023';
    end if;

    update auth.users
    set encrypted_password = crypt(p_password, gen_salt('bf')),
        updated_at = now()
    where id = p_user_id;
  end if;

  update auth.users
  set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('full_name', v_full_name),
      email_confirmed_at = coalesce(email_confirmed_at, now()),
      updated_at = now()
  where id = p_user_id;

  update public.profiles
  set full_name = v_full_name,
      email = v_email,
      role = v_role,
      department_id = p_department_id
  where id = p_user_id;
end;
$$;

-- 6.3 Kullanıcı silme (auth.users üzerinden tamamen siler; atamalar ve profil cascade ile temizlenir)
create or replace function public.admin_delete_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if not public.is_admin() then
    raise exception 'UNAUTHORIZED' using errcode = '42501';
  end if;

  if p_user_id is null then
    raise exception 'USER_NOT_FOUND' using errcode = '22023';
  end if;

  if p_user_id = auth.uid() then
    raise exception 'CANNOT_DELETE_SELF' using errcode = '22023';
  end if;

  delete from auth.users where id = p_user_id;
end;
$$;

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- ============================================================================

alter table public.departments enable row level security;
alter table public.grades enable row level security;
alter table public.sections enable row level security;
alter table public.profiles enable row level security;
alter table public.students enable row level security;
alter table public.lecturer_assignments enable row level security;
alter table public.attendance_sessions enable row level security;

-- 7.1 departments politikaları
drop policy if exists "departments_select_authenticated" on public.departments;
create policy "departments_select_authenticated"
  on public.departments for select to authenticated using (true);

drop policy if exists "departments_insert_admin" on public.departments;
create policy "departments_insert_admin"
  on public.departments for insert to authenticated with check (public.is_admin());

drop policy if exists "departments_update_admin" on public.departments;
create policy "departments_update_admin"
  on public.departments for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "departments_delete_admin" on public.departments;
create policy "departments_delete_admin"
  on public.departments for delete to authenticated using (public.is_admin());

-- 7.2 grades politikaları
drop policy if exists "grades_select_authenticated" on public.grades;
create policy "grades_select_authenticated"
  on public.grades for select to authenticated using (true);

drop policy if exists "grades_insert_admin" on public.grades;
create policy "grades_insert_admin"
  on public.grades for insert to authenticated with check (public.is_admin());

drop policy if exists "grades_update_admin" on public.grades;
create policy "grades_update_admin"
  on public.grades for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "grades_delete_admin" on public.grades;
create policy "grades_delete_admin"
  on public.grades for delete to authenticated using (public.is_admin());

-- 7.3 sections politikaları
drop policy if exists "sections_select_authenticated" on public.sections;
create policy "sections_select_authenticated"
  on public.sections for select to authenticated using (true);

drop policy if exists "sections_insert_admin" on public.sections;
create policy "sections_insert_admin"
  on public.sections for insert to authenticated with check (public.is_admin());

drop policy if exists "sections_update_admin" on public.sections;
create policy "sections_update_admin"
  on public.sections for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "sections_delete_admin" on public.sections;
create policy "sections_delete_admin"
  on public.sections for delete to authenticated using (public.is_admin());

-- 7.4 profiles politikaları
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
  on public.profiles for insert to authenticated with check (public.is_admin());

drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "profiles_update_self_name" on public.profiles;
create policy "profiles_update_self_name"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = public.get_my_role());

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles for delete to authenticated using (public.is_admin());

-- 7.5 students politikaları
drop policy if exists "students_select_admin_or_assigned_lecturer" on public.students;
create policy "students_select_admin_or_assigned_lecturer"
  on public.students for select to authenticated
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
  on public.students for insert to authenticated with check (public.is_admin());

drop policy if exists "students_update_admin" on public.students;
create policy "students_update_admin"
  on public.students for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "students_delete_admin" on public.students;
create policy "students_delete_admin"
  on public.students for delete to authenticated using (public.is_admin());

-- 7.6 lecturer_assignments politikaları
drop policy if exists "assignments_select_admin_or_own" on public.lecturer_assignments;
create policy "assignments_select_admin_or_own"
  on public.lecturer_assignments for select to authenticated
  using (public.is_admin() or lecturer_id = auth.uid());

drop policy if exists "assignments_insert_admin" on public.lecturer_assignments;
create policy "assignments_insert_admin"
  on public.lecturer_assignments for insert to authenticated with check (public.is_admin());

drop policy if exists "assignments_update_admin" on public.lecturer_assignments;
create policy "assignments_update_admin"
  on public.lecturer_assignments for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "assignments_delete_admin" on public.lecturer_assignments;
create policy "assignments_delete_admin"
  on public.lecturer_assignments for delete to authenticated using (public.is_admin());

-- 7.7 attendance_sessions politikaları
drop policy if exists "attendance_select_admin_or_own" on public.attendance_sessions;
create policy "attendance_select_admin_or_own"
  on public.attendance_sessions for select to authenticated
  using (public.is_admin() or lecturer_id = auth.uid());

drop policy if exists "attendance_insert_admin_or_assigned" on public.attendance_sessions;
create policy "attendance_insert_admin_or_assigned"
  on public.attendance_sessions for insert to authenticated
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
  on public.attendance_sessions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "attendance_delete_admin" on public.attendance_sessions;
create policy "attendance_delete_admin"
  on public.attendance_sessions for delete to authenticated using (public.is_admin());

-- ============================================================================
-- 8. YETKİLENDİRME (GRANTS)
-- ============================================================================

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.departments to authenticated;
grant select, insert, update, delete on public.grades to authenticated;
grant select, insert, update, delete on public.sections to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select, insert, update, delete on public.lecturer_assignments to authenticated;
grant select, insert, update, delete on public.attendance_sessions to authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.get_my_role() to authenticated;

revoke all on function public.admin_create_user(text, text, text, text, uuid) from public, anon;
grant execute on function public.admin_create_user(text, text, text, text, uuid) to authenticated;

revoke all on function public.admin_update_user(uuid, text, text, text, text, uuid) from public, anon;
grant execute on function public.admin_update_user(uuid, text, text, text, text, uuid) to authenticated;

revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- ============================================================================
-- İLK ADMİN KULLANICISINI ATAMA (yalnızca ilk kurulumda gerekir):
-- update public.profiles
-- set role = 'admin', full_name = 'Sistem Yöneticisi'
-- where email = 'admin@universite.edu.tr';
-- ============================================================================
