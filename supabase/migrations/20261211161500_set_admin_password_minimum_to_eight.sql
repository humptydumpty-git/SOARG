-- Keep the forced first-login password-rotation minimum aligned with the app.
create or replace function public.tlinecars_complete_admin_setup(p_new_password text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_user uuid := auth.uid();
  v_auth_updated_at timestamptz;
  v_created_at timestamptz;
  v_encrypted_password text;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  select u.updated_at, m.created_at, u.encrypted_password into v_auth_updated_at, v_created_at, v_encrypted_password
  from auth.users u join public.tlinecars_admin_members m on m.user_id = u.id
  where u.id = v_user and m.must_change_password = true;
  if v_created_at is null then raise exception 'No pending administrator setup'; end if;
  if v_auth_updated_at <= v_created_at then
    raise exception 'Update the temporary password before enabling administrator access';
  end if;
  if char_length(coalesce(p_new_password, '')) < 8 then
    raise exception 'Choose a password with at least 8 characters';
  end if;
  if extensions.crypt(p_new_password, v_encrypted_password) <> v_encrypted_password then
    raise exception 'The new password does not match the signed-in account';
  end if;
  update public.tlinecars_admin_members set must_change_password = false where user_id = v_user;
end;
$$;
revoke all on function public.tlinecars_complete_admin_setup(text) from public;
grant execute on function public.tlinecars_complete_admin_setup(text) to authenticated;
