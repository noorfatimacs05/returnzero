-- Automatic risk scoring on every new order (all entry paths: form, AI paste, webhook, seed)
create or replace function public.score_order() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  h record;
  s int := 15;
  r text[] := '{}';
  win int;
begin
  select
    count(*) filter (where status = 'delivered') as delivered,
    count(*) filter (where status = 'refused') as refused,
    count(*) filter (where status in ('cancelled','expired')) as cancelled,
    count(distinct store_id) filter (where status = 'refused') as refused_stores,
    count(*) as total
  into h from orders where phone = new.phone and id <> new.id;

  if h.refused > 0 then
    s := s + least(50, 25 * h.refused);
    r := r || format('Refused %s parcel%s at the door, across %s seller%s on the ReturnZero network',
      h.refused, case when h.refused > 1 then 's' else '' end, h.refused_stores, case when h.refused_stores > 1 then 's' else '' end);
  end if;
  if h.cancelled > 0 then
    s := s + least(20, 10 * h.cancelled);
    r := r || format('Cancelled or ignored %s earlier order%s', h.cancelled, case when h.cancelled > 1 then 's' else '' end);
  end if;
  if h.delivered > 0 then
    s := s - least(30, 10 * h.delivered);
    r := r || format('Accepted %s earlier parcel%s (good history)', h.delivered, case when h.delivered > 1 then 's' else '' end);
  end if;
  if h.total = 0 then
    s := s + 10;
    r := r || 'First order from this number on the network'::text;
  end if;
  if new.phone !~ '^\+923[0-9]{9}$' then
    s := s + 20;
    r := r || 'Phone number does not look like a valid Pakistani mobile'::text;
  end if;
  if length(trim(new.address)) < 18 or new.address !~ '[0-9]' then
    s := s + 15;
    r := r || 'Address has no house or street number'::text;
  end if;
  if new.amount >= 30000 then
    s := s + 25;
    r := r || format('High order value (Rs %s)', to_char(new.amount, 'FM999,999,999'));
  elsif new.amount >= 15000 then
    s := s + 12;
    r := r || format('Above-average order value (Rs %s)', to_char(new.amount, 'FM999,999,999'));
  end if;

  new.risk_score := greatest(0, least(100, s));
  new.risk_level := case when new.risk_score >= 60 then 'high' when new.risk_score >= 35 then 'medium' else 'low' end;
  new.risk_reasons := r;

  if new.expires_at is null and new.status = 'pending' then
    select confirm_window_hours into win from stores where id = new.store_id;
    new.expires_at := new.created_at + make_interval(hours => coalesce(win, 12));
  end if;
  return new;
end; $$;
create trigger orders_score before insert on public.orders for each row execute function public.score_order();

-- Log creation event
create or replace function public.log_order_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into order_events(order_id, store_id, type, actor, note, created_at)
  values (new.id, new.store_id, 'created', case when new.source in ('shopify','woocommerce','api') then 'system' else 'seller' end,
    case new.source
      when 'whatsapp' then 'Created from a pasted WhatsApp message (AI)'
      when 'shopify' then 'Received from Shopify webhook'
      when 'woocommerce' then 'Received from WooCommerce webhook'
      when 'api' then 'Received from store API'
      else 'Created manually' end, new.created_at);
  return new;
end; $$;
create trigger orders_created after insert on public.orders for each row execute function public.log_order_created();

-- Webhook ingest: called by the public webhook route with the store's secret key
create or replace function public.ingest_order(k text, p_name text, p_phone text, p_address text, p_city text,
  p_items jsonb, p_amount int, p_source text, p_raw text)
returns text language plpgsql security definer set search_path = public as $$
declare st stores; c text;
begin
  select * into st from stores where webhook_key = k;
  if not found then raise exception 'Invalid store key'; end if;
  if p_source not in ('shopify','woocommerce','api') then p_source := 'api'; end if;
  insert into orders(store_id, customer_name, phone, address, city, items, amount, source, raw_message)
  values (st.id, coalesce(nullif(trim(p_name), ''), 'Customer'), p_phone, coalesce(p_address, ''), coalesce(p_city, ''),
    coalesce(p_items, '[]'::jsonb), greatest(0, coalesce(p_amount, 0)), p_source, left(p_raw, 4000))
  returning code into c;
  return c;
end; $$;
grant execute on function public.ingest_order(text, text, text, text, text, jsonb, int, text, text) to anon, authenticated;

-- Sign-up that works even when email cannot be sent: creates a confirmed user.
create or replace function public.register_user(p_email text, p_password text, p_name text)
returns uuid language plpgsql security definer set search_path = public, auth, extensions as $$
declare uid uuid := gen_random_uuid(); e text := lower(trim(p_email));
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Enter a valid email address'; end if;
  if length(p_password) < 8 then raise exception 'Password must be at least 8 characters'; end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Enter your name'; end if;
  if exists (select 1 from auth.users where lower(email) = e) then raise exception 'An account with this email already exists. Log in instead.'; end if;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token, phone_change, phone_change_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', e,
    crypt(p_password, gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb, jsonb_build_object('full_name', trim(p_name)), now(), now(),
    '', '', '', '', '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
  values (gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', e, 'email_verified', true), 'email', now(), now(), now());
  return uid;
end; $$;
revoke all on function public.register_user(text, text, text) from public;
grant execute on function public.register_user(text, text, text) to anon, authenticated;

-- Platform-wide stats for the admin view
create or replace function public.platform_stats()
returns table(stores int, sellers int, orders int, refused int, stopped int, risky_numbers int)
language sql stable security definer set search_path = public as $$
  select (select count(*) from stores)::int,
    (select count(*) from profiles)::int,
    (select count(*) from orders)::int,
    (select count(*) from orders where status = 'refused')::int,
    (select count(*) from orders where status in ('cancelled','expired'))::int,
    (select count(distinct phone) from orders where status = 'refused')::int
  where is_admin();
$$;
revoke all on function public.platform_stats() from public, anon;
grant execute on function public.platform_stats() to authenticated;

create or replace function public.risky_numbers()
returns table(phone text, refused int, stores int, last_seen timestamptz)
language sql stable security definer set search_path = public as $$
  select phone, count(*) filter (where status = 'refused')::int, count(distinct store_id)::int, max(created_at)
  from orders where is_admin()
  group by phone having count(*) filter (where status = 'refused') > 0
  order by 2 desc, 4 desc limit 50;
$$;
revoke all on function public.risky_numbers() from public, anon;
grant execute on function public.risky_numbers() to authenticated;
