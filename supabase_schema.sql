-- ========================================================
-- Madarek / Math Smart Platform: Hardened RBAC & RLS Schema
-- منصة مدارك • أذكياء الرياضيات - مخطط قاعدة البيانات وصلاحيات الأدوار الأربعة
-- Roles: student | teacher | parent | admin
-- ========================================================

-- 1. Profiles Table (حسابات المستخدمين المرتبطة بـ auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'parent', 'admin', 'supervisor')) default 'student',
  status text not null check (status in ('active', 'pending', 'suspended')) default 'active',
  grade text default 'الصف السادس الابتدائي',
  school text default 'مدرسة رواد المعرفة',
  parent_phone text,
  avatar_url text default '/assets/avatar_fahad_hero.svg',
  xp integer default 100 check (xp >= 0),
  level integer default 1 check (level >= 1),
  streak integer default 1 check (streak >= 0),
  accuracy numeric(5,2) default 95.0 check (accuracy >= 0 and accuracy <= 100),
  created_at timestamptz default timezone('utc'::text, now()) not null,
  updated_at timestamptz default timezone('utc'::text, now()) not null
);

-- Ensure columns exist on existing installations
alter table public.profiles add column if not exists parent_phone text;
alter table public.profiles add column if not exists status text default 'active';

do $$
begin
  if exists (
    select 1 from pg_constraint
    where conname = 'profiles_role_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles drop constraint profiles_role_check;
  end if;
  alter table public.profiles
    add constraint profiles_role_check
    check (role in ('student', 'teacher', 'parent', 'admin', 'supervisor'));
exception when others then null;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_status_check' and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_status_check
      check (status in ('active', 'pending', 'suspended'));
  end if;
exception when others then null;
end $$;

-- 2. Relationship & Academic Tables (جداول الفصول، ربط المعلم، ربط ولي الأمر، الدروس، الواجبات)
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  grade text not null default 'الصف السادس الابتدائي',
  school text default 'مدرسة رواد المعرفة',
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.teacher_students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  class_id uuid references public.classes(id) on delete set null,
  created_at timestamptz default timezone('utc'::text, now()) not null,
  unique (teacher_id, student_id)
);

create table if not exists public.parent_students (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.profiles(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  relationship text default 'ولي أمر',
  created_at timestamptz default timezone('utc'::text, now()) not null,
  unique (parent_id, student_id)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  unit_title text,
  grade text not null default 'الصف السادس الابتدائي',
  description text,
  is_published boolean default true,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references public.profiles(id) on delete cascade not null,
  class_id uuid references public.classes(id) on delete set null,
  title text not null,
  target_class text default 'الصف السادس الابتدائي',
  due_date date,
  active boolean default true,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  body text not null,
  is_read boolean default false,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

-- 3. Authoritative Security Helper Functions (دوال التحقق من الصلاحيات بدون تكرار RLS)
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'active'
  );
$$;

create or replace function public.is_active_teacher()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('teacher', 'supervisor')
      and status = 'active'
  );
$$;

create or replace function public.is_active_parent()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'parent'
      and status = 'active'
  );
$$;

create or replace function public.is_teacher_of(target_student_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_active_teacher()
    and exists (
      select 1 from public.teacher_students ts
      where ts.teacher_id = auth.uid()
        and ts.student_id = target_student_id
    );
$$;

create or replace function public.is_parent_of(target_student_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_active_parent()
    and exists (
      select 1 from public.parent_students ps
      where ps.parent_id = auth.uid()
        and ps.student_id = target_student_id
    );
$$;

-- Compatibility helper kept narrow
create or replace function public.is_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_admin() or public.is_active_teacher();
$$;

-- 4. Strict RLS on Profiles
alter table public.profiles enable row level security;

drop policy if exists "Allow public read of profiles" on public.profiles;
drop policy if exists "Users can view own profile or staff can view profiles" on public.profiles;
drop policy if exists "Strict RBAC profile read" on public.profiles;
create policy "Strict RBAC profile read"
  on public.profiles for select
  using (
    auth.uid() = id
    or public.is_admin()
    or public.is_teacher_of(id)
    or public.is_parent_of(id)
  );

drop policy if exists "Allow users to update their own profile" on public.profiles;
drop policy if exists "Strict RBAC profile update" on public.profiles;
create policy "Strict RBAC profile update"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

drop policy if exists "Allow users to insert their profile" on public.profiles;
drop policy if exists "Deny direct client profile insert" on public.profiles;
-- Inserts into public.profiles happen ONLY via SECURITY DEFINER trigger on auth.users
create policy "Deny direct client profile insert"
  on public.profiles for insert
  with check (false);

-- Prevent client-side privilege escalation and score manipulation
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_is_admin boolean := false;
  is_internal_xp_sync boolean := false;
begin
  if current_setting('request.jwt.claim.role', true) = 'service_role' then
    return new;
  end if;

  select public.is_admin() into caller_is_admin;
  is_internal_xp_sync := (
    pg_trigger_depth() >= 2
    and current_setting('app.internal_xp_update', true) = 'on'
  );

  if not caller_is_admin then
    if new.role is distinct from old.role then
      raise exception 'Role modification is not permitted';
    end if;
    if new.status is distinct from old.status then
      raise exception 'Account status modification is not permitted';
    end if;
    -- Prevent direct client manipulation of progression metrics except bounded increments via internal triggers
    if not is_internal_xp_sync and (new.xp is distinct from old.xp or new.level is distinct from old.level) then
      raise exception 'Direct XP/Level modification is not permitted';
    end if;
  end if;

  if new.xp < 0 or new.level < 1 then
    raise exception 'Invalid progression values';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_role_trigger on public.profiles;
create trigger protect_profile_role_trigger
  before update on public.profiles
  for each row execute procedure public.protect_profile_role();

-- Safe Public Leaderboard RPC (يُرجع المتصدرين للمسجلين فقط أو بشكل آمن بدون بريد/هاتف)
create or replace function public.get_public_leaderboard()
returns table (
  id uuid,
  full_name text,
  xp integer,
  level integer,
  avatar_url text,
  school text
)
language sql
security definer
set search_path = public
stable
as $$
  select p.id, p.full_name, p.xp, p.level, p.avatar_url, p.school
  from public.profiles p
  where p.role = 'student' and p.status = 'active'
  order by p.xp desc nulls last
  limit 10;
$$;

revoke execute on function public.get_public_leaderboard() from anon;
grant execute on function public.get_public_leaderboard() to authenticated;

-- 5. Quiz Results Table & Strict RLS
create table if not exists public.quiz_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade not null,
  exam_title text not null,
  grade text default 'الصف السادس الابتدائي',
  score integer not null check (score >= 0 and score <= 100),
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null check (correct_answers >= 0),
  earned_xp integer default 0 check (earned_xp >= 0 and earned_xp <= 2000),
  duration text,
  ai_feedback jsonb default '{}'::jsonb,
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.quiz_results enable row level security;

drop policy if exists "Students can view their own quiz results" on public.quiz_results;
drop policy if exists "Strict RBAC quiz results select" on public.quiz_results;
create policy "Strict RBAC quiz results select"
  on public.quiz_results for select
  using (
    auth.uid() = student_id
    or public.is_admin()
    or public.is_teacher_of(student_id)
    or public.is_parent_of(student_id)
  );

drop policy if exists "Students can insert their quiz results" on public.quiz_results;
create policy "Students can insert their quiz results"
  on public.quiz_results for insert
  with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'student' and p.status = 'active'
    )
    and score between 0 and 100
    and earned_xp between 0 and 2000
  );

-- Server-side trigger to increment XP safely when quiz_results is inserted
create or replace function public.sync_student_xp_from_quiz()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_xp integer;
begin
  if new.earned_xp > 0 then
    perform set_config('app.internal_xp_update', 'on', true);
    update public.profiles
    set
      xp = coalesce(xp, 0) + new.earned_xp,
      level = greatest(1, floor((coalesce(xp, 0) + new.earned_xp) / 500.0)::integer + 1),
      updated_at = timezone('utc'::text, now())
    where id = new.student_id
    returning xp into next_xp;
    perform set_config('app.internal_xp_update', 'off', true);
  end if;
  return new;
end;
$$;

drop trigger if exists on_quiz_result_xp_sync on public.quiz_results;
create trigger on_quiz_result_xp_sync
  after insert on public.quiz_results
  for each row execute procedure public.sync_student_xp_from_quiz();

-- 6. Badges Table & Strict RLS
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade not null,
  badge_name text not null,
  badge_icon text not null,
  badge_desc text,
  earned_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.badges enable row level security;

drop policy if exists "Anyone can view badges" on public.badges;
drop policy if exists "Authenticated users can view badges" on public.badges;
drop policy if exists "Strict RBAC badges select" on public.badges;
create policy "Strict RBAC badges select"
  on public.badges for select
  using (
    auth.uid() = profile_id
    or public.is_admin()
    or public.is_teacher_of(profile_id)
    or public.is_parent_of(profile_id)
  );

drop policy if exists "System or owner can manage badges" on public.badges;
drop policy if exists "Admins and teachers can grant badges" on public.badges;
create policy "Admins and teachers can grant badges"
  on public.badges for insert
  with check (public.is_admin() or public.is_teacher_of(profile_id));

-- 7. Challenge Rooms Table (حلبة التحدي - الطلاب النشطون فقط)
create table if not exists public.challenge_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text unique not null,
  host_id uuid references public.profiles(id) on delete set null,
  guest_id uuid references public.profiles(id) on delete set null,
  topic text default 'العمليات على الدوال والمعادلات',
  grade text default 'الصف السادس الابتدائي',
  host_score integer default 0 check (host_score >= 0),
  guest_score integer default 0 check (guest_score >= 0),
  status text check (status in ('waiting', 'in_progress', 'completed')) default 'waiting',
  created_at timestamptz default timezone('utc'::text, now()) not null
);

alter table public.challenge_rooms enable row level security;

drop policy if exists "Anyone can view and join active challenge rooms" on public.challenge_rooms;
drop policy if exists "Authenticated users can view active challenge rooms" on public.challenge_rooms;
drop policy if exists "Active students and admins view challenge rooms" on public.challenge_rooms;
create policy "Active students and admins view challenge rooms"
  on public.challenge_rooms for select
  using (
    public.is_admin()
    or auth.uid() = host_id
    or auth.uid() = guest_id
    or (
      status = 'waiting'
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'student' and p.status = 'active'
      )
    )
  );

drop policy if exists "Authenticated users can create challenge rooms" on public.challenge_rooms;
drop policy if exists "Active students can create challenge rooms" on public.challenge_rooms;
create policy "Active students can create challenge rooms"
  on public.challenge_rooms for insert
  with check (
    auth.uid() = host_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'student' and p.status = 'active'
    )
  );

drop policy if exists "Participants can update challenge room state" on public.challenge_rooms;
create policy "Participants can update challenge room state"
  on public.challenge_rooms for update
  using (
    auth.uid() = host_id
    or auth.uid() = guest_id
    or (
      guest_id is null
      and status = 'waiting'
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'student' and p.status = 'active'
      )
    )
  )
  with check (auth.uid() = host_id or auth.uid() = guest_id);

-- 8. RLS on Classes, Teacher-Student, Parent-Student, Lessons, Assignments, Notifications
alter table public.classes enable row level security;
alter table public.teacher_students enable row level security;
alter table public.parent_students enable row level security;
alter table public.lessons enable row level security;
alter table public.assignments enable row level security;
alter table public.notifications enable row level security;

-- classes
drop policy if exists "Classes RBAC select" on public.classes;
create policy "Classes RBAC select"
  on public.classes for select
  using (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()));

drop policy if exists "Classes RBAC manage" on public.classes;
create policy "Classes RBAC manage"
  on public.classes for all
  using (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()))
  with check (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()));

-- teacher_students
drop policy if exists "Teacher students RBAC select" on public.teacher_students;
create policy "Teacher students RBAC select"
  on public.teacher_students for select
  using (public.is_admin() or teacher_id = auth.uid() or student_id = auth.uid());

drop policy if exists "Teacher students RBAC manage" on public.teacher_students;
create policy "Teacher students RBAC manage"
  on public.teacher_students for all
  using (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()))
  with check (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()));

-- parent_students
drop policy if exists "Parent students RBAC select" on public.parent_students;
create policy "Parent students RBAC select"
  on public.parent_students for select
  using (public.is_admin() or parent_id = auth.uid() or student_id = auth.uid());

drop policy if exists "Parent students RBAC manage" on public.parent_students;
create policy "Parent students RBAC manage"
  on public.parent_students for all
  using (public.is_admin())
  with check (public.is_admin());

-- lessons
drop policy if exists "Lessons RBAC select" on public.lessons;
create policy "Lessons RBAC select"
  on public.lessons for select
  using (
    public.is_admin()
    or (public.is_active_teacher() and teacher_id = auth.uid())
    or (is_published = true and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'student' and p.status = 'active'
    ))
  );

drop policy if exists "Lessons RBAC manage" on public.lessons;
create policy "Lessons RBAC manage"
  on public.lessons for all
  using (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()))
  with check (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()));

-- assignments
drop policy if exists "Assignments RBAC select" on public.assignments;
create policy "Assignments RBAC select"
  on public.assignments for select
  using (
    public.is_admin()
    or (public.is_active_teacher() and teacher_id = auth.uid())
    or exists (
      select 1 from public.teacher_students ts
      where ts.teacher_id = public.assignments.teacher_id
        and (ts.student_id = auth.uid() or public.is_parent_of(ts.student_id))
    )
  );

drop policy if exists "Assignments RBAC manage" on public.assignments;
create policy "Assignments RBAC manage"
  on public.assignments for all
  using (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()))
  with check (public.is_admin() or (public.is_active_teacher() and teacher_id = auth.uid()));

-- notifications
drop policy if exists "Notifications RBAC select" on public.notifications;
create policy "Notifications RBAC select"
  on public.notifications for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Notifications RBAC insert" on public.notifications;
create policy "Notifications RBAC insert"
  on public.notifications for insert
  with check (public.is_admin() or public.is_teacher_of(user_id));

drop policy if exists "Notifications RBAC update" on public.notifications;
create policy "Notifications RBAC update"
  on public.notifications for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- 9. Hardened Automatic User Profile Trigger on Sign Up
-- يمنع نهائياً إنشاء حساب admin من التسجيل العام ويضع المعلم قيد المراجعة حتى الاعتماد
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  initial_status text;
begin
  requested_role := coalesce(new.raw_user_meta_data->>'role', 'student');

  -- Public signup only allows student, parent, or teacher (pending review)
  -- Admin role is NEVER allowed via public signUp metadata
  if requested_role not in ('student', 'parent', 'teacher') then
    requested_role := 'student';
  end if;

  if requested_role = 'teacher' then
    initial_status := 'pending';
  else
    initial_status := 'active';
  end if;

  insert into public.profiles (id, email, full_name, role, status, grade, school, parent_phone, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    requested_role,
    initial_status,
    coalesce(new.raw_user_meta_data->>'grade', 'الصف السادس الابتدائي'),
    coalesce(new.raw_user_meta_data->>'school', 'مدرسة رواد المعرفة'),
    new.raw_user_meta_data->>'parent_phone',
    coalesce(new.raw_user_meta_data->>'avatar_url', '/assets/avatar_fahad_hero.svg')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 10. Realtime Publication
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'challenge_rooms'
  ) then
    alter publication supabase_realtime add table public.challenge_rooms;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'quiz_results'
  ) then
    alter publication supabase_realtime add table public.quiz_results;
  end if;
end $$;
