create or replace function public.grant_teacher_role(_user_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.has_role(auth.uid(), 'admin') then
    raise exception 'Only an approved admin can approve teacher access';
  end if;
  insert into public.user_roles (user_id, role) values (_user_id, 'teacher')
    on conflict (user_id, role) do nothing;
  delete from public.user_roles where user_id = _user_id and role = 'student';
end $$;

revoke execute on function public.grant_teacher_role(uuid) from public, anon;
grant execute on function public.grant_teacher_role(uuid) to authenticated, service_role;

comment on column public.profiles.requested_role is
  'Role requested at sign-up. Teacher requests are approved with public.grant_teacher_role by an admin.';
comment on column public.profiles.class_id is
  'Class the learner joined with a class code (public.join_class) or that matched the code given at sign-up.';