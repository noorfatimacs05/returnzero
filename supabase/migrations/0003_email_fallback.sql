-- Fallback when Supabase can't send the verification email (rate limit / no SMTP):
-- confirm a pending (unverified) account, but only for someone who knows its password.
create or replace function public.confirm_pending_user(p_email text, p_password text)
returns boolean language plpgsql security definer set search_path = public, auth, extensions as $$
declare n int;
begin
  update auth.users
     set email_confirmed_at = now(), updated_at = now()
   where lower(email) = lower(trim(p_email))
     and email_confirmed_at is null
     and encrypted_password = crypt(p_password, encrypted_password);
  get diagnostics n = row_count;
  return n > 0;
end; $$;
revoke all on function public.confirm_pending_user(text, text) from public;
grant execute on function public.confirm_pending_user(text, text) to anon, authenticated;
