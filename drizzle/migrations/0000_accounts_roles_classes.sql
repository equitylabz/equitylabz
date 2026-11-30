create type public.app_role as enum ('admin', 'teacher', 'student');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  year_band text not null default 'Y11-12',
  teacher_id uuid not null,
  created_at timestamptz not null default now()
);
create index classes_teacher_id_idx on public.classes (teacher_id);
grant select, insert, update, delete on public.classes to authenticated;
grant all on public.classes to service_role;
alter table public.classes enable row level security;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null,
  year_level int,
  xp int not null default 0,
  class_id uuid references public.classes(id) on delete set null,
  requested_role text not null default 'student',
  created_at timestamptz not null default now()
);
create index profiles_class_id_idx on public.profiles (class_id);
grant select on public.profiles to authenticated;
grant update (handle, year_level) on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create or replace function public.my_class_id()
returns uuid language sql stable security definer set search_path = public
as $$ select class_id from public.profiles where id = auth.uid() $$;
revoke execute on function public.my_class_id() from public, anon;
grant execute on function public.my_class_id() to authenticated, service_role;

create policy "Read own profile or students in own classes" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or class_id in (select c.id from public.classes c where c.teacher_id = (select auth.uid())));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Teachers and members read classes" on public.classes for select to authenticated
  using (teacher_id = (select auth.uid()) or id = (select public.my_class_id()));
create policy "Approved teachers create classes" on public.classes for insert to authenticated
  with check (teacher_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'teacher')));
create policy "Teachers update own classes" on public.classes for update to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy "Teachers delete own classes" on public.classes for delete to authenticated
  using (teacher_id = (select auth.uid()));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare
  v_handle text := left(regexp_replace(coalesce(new.raw_user_meta_data->>'handle', ''), '[^A-Za-z0-9_]', '', 'g'), 24);
  v_role text := case when new.raw_user_meta_data->>'requested_role' = 'teacher' then 'teacher' else 'student' end;
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'class_code', '')));
  v_class uuid;
begin
  if v_handle = '' then v_handle := 'Learner_' || substr(replace(new.id::text, '-', ''), 1, 6); end if;
  if v_code <> '' then select id into v_class from public.classes where code = v_code; end if;
  insert into public.profiles (id, handle, requested_role, class_id)
    values (new.id, v_handle, v_role, case when v_role = 'student' then v_class end);
  if v_role = 'student' then
    insert into public.user_roles (user_id, role) values (new.id, 'student');
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.join_class(_code text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_class uuid;
begin
  if not public.has_role(auth.uid(), 'student') then raise exception 'Only students can join a class'; end if;
  select id into v_class from public.classes where code = upper(trim(_code));
  if v_class is null then raise exception 'Class code not found'; end if;
  update public.profiles set class_id = v_class where id = auth.uid();
  return v_class;
end $$;
revoke execute on function public.join_class(text) from public, anon;
grant execute on function public.join_class(text) to authenticated;