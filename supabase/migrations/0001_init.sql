-- ReturnZero: core schema
create extension if not exists pgcrypto;

-- Profiles ------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Stores (a seller's business) ---------------------------------------------
create table public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  city text,
  owner_id uuid not null references auth.users(id) on delete cascade,
  webhook_key text not null unique default encode(gen_random_bytes(16), 'hex'),
  confirm_window_hours int not null default 12 check (confirm_window_hours between 1 and 72),
  return_cost int not null default 350 check (return_cost >= 0),
  created_at timestamptz not null default now()
);

create table public.store_members (
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','staff')),
  created_at timestamptz not null default now(),
  primary key (store_id, user_id)
);

-- Orders ----------------------------------------------------------------------
create sequence public.order_seq start 1001;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default ('RZ-' || nextval('public.order_seq')),
  store_id uuid not null references public.stores(id) on delete cascade,
  customer_name text not null,
  phone text not null,
  address text not null,
  city text not null default '',
  items jsonb not null default '[]'::jsonb,
  amount int not null check (amount >= 0),
  source text not null default 'manual' check (source in ('manual','whatsapp','shopify','woocommerce','api','csv')),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','expired','dispatched','delivered','refused')),
  risk_score int not null default 0,
  risk_level text not null default 'low' check (risk_level in ('low','medium','high')),
  risk_reasons text[] not null default '{}',
  raw_message text,
  ai_parsed boolean not null default false,
  confirm_token uuid not null unique default gen_random_uuid(),
  delivery_token uuid not null unique default gen_random_uuid(),
  customer_note text,
  confirmed_at timestamptz,
  expires_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_store_idx on public.orders(store_id, created_at desc);
create index orders_phone_idx on public.orders(phone);

create table public.order_events (
  id bigserial primary key,
  order_id uuid not null references public.orders(id) on delete cascade,
  store_id uuid not null references public.stores(id) on delete cascade,
  type text not null,
  actor text not null check (actor in ('seller','customer','rider','system')),
  note text,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on public.order_events(order_id, created_at);

-- Helpers ---------------------------------------------------------------------
create or replace function public.is_member(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from store_members where store_id = s and user_id = auth.uid());
$$;

create or replace function public.is_owner(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from store_members where store_id = s and user_id = auth.uid() and role = 'owner');
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from profiles where id = auth.uid()), false);
$$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger orders_touch before update on public.orders for each row execute function public.touch_updated_at();

-- New auth user -> profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, avatar_url)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- New store -> owner membership
create or replace function public.handle_new_store() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into store_members (store_id, user_id, role) values (new.id, new.owner_id, 'owner')
  on conflict do nothing;
  return new;
end; $$;
create trigger on_store_created after insert on public.stores for each row execute function public.handle_new_store();

-- Shared risk network: aggregated history for a phone across ALL stores.
-- Exposes only counts, never another seller's order details.
create or replace function public.phone_history(p text)
returns table(delivered int, refused int, cancelled int, stores int, total int)
language sql stable security definer set search_path = public as $$
  select
    count(*) filter (where status = 'delivered')::int,
    count(*) filter (where status = 'refused')::int,
    count(*) filter (where status in ('cancelled','expired'))::int,
    count(distinct store_id)::int,
    count(*)::int
  from orders where phone = p;
$$;
revoke all on function public.phone_history(text) from public, anon;
grant execute on function public.phone_history(text) to authenticated;

-- Auto-expire unconfirmed orders (automation)
create or replace function public.expire_stale_orders() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with x as (
    update orders set status = 'expired'
    where status = 'pending' and expires_at is not null and expires_at < now()
    returning id, store_id
  ), e as (
    insert into order_events(order_id, store_id, type, actor, note)
    select id, store_id, 'expired', 'system', 'No reply within the confirmation window. Held, not shipped.' from x
    returning 1
  )
  select count(*) into n from e;
  return n;
end; $$;

-- Public (no-login) customer confirmation, via secret token ------------------
create or replace function public.get_order_by_token(t uuid)
returns table(code text, customer_name text, address text, city text, items jsonb, amount int, status text, store_name text, created_at timestamptz, expires_at timestamptz)
language sql stable security definer set search_path = public as $$
  select o.code, o.customer_name, o.address, o.city, o.items, o.amount, o.status, s.name, o.created_at, o.expires_at
  from orders o join stores s on s.id = o.store_id where o.confirm_token = t;
$$;

create or replace function public.respond_to_order(t uuid, action text, new_address text default null, note text default null)
returns text
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where confirm_token = t;
  if not found then raise exception 'Order not found'; end if;
  if o.status not in ('pending','confirmed','expired') then raise exception 'This order can no longer be changed'; end if;
  if action = 'confirm' then
    update orders set status = 'confirmed', confirmed_at = now(),
      address = coalesce(nullif(trim(new_address), ''), address),
      customer_note = coalesce(nullif(trim(note), ''), customer_note)
    where id = o.id;
    insert into order_events(order_id, store_id, type, actor, note)
    values (o.id, o.store_id, 'confirmed', 'customer',
      case when nullif(trim(new_address), '') is not null and trim(new_address) <> o.address
        then 'Confirmed with corrected address' else 'Customer confirmed the order' end);
    return 'confirmed';
  elsif action = 'cancel' then
    update orders set status = 'cancelled', customer_note = coalesce(nullif(trim(note), ''), customer_note) where id = o.id;
    insert into order_events(order_id, store_id, type, actor, note)
    values (o.id, o.store_id, 'cancelled', 'customer', coalesce(nullif(trim(note), ''), 'Customer cancelled before dispatch'));
    return 'cancelled';
  else
    raise exception 'Unknown action';
  end if;
end; $$;

-- Rider / delivery scan via the QR on the parcel label ----------------------
create or replace function public.get_delivery_by_token(t uuid)
returns table(code text, customer_name text, city text, amount int, status text, store_name text)
language sql stable security definer set search_path = public as $$
  select o.code, o.customer_name, o.city, o.amount, o.status, s.name
  from orders o join stores s on s.id = o.store_id where o.delivery_token = t;
$$;

create or replace function public.record_delivery(t uuid, outcome text)
returns text
language plpgsql security definer set search_path = public as $$
declare o orders;
begin
  select * into o from orders where delivery_token = t;
  if not found then raise exception 'Parcel not found'; end if;
  if outcome not in ('delivered','refused') then raise exception 'Unknown outcome'; end if;
  if o.status not in ('confirmed','dispatched') then raise exception 'This parcel is not out for delivery'; end if;
  update orders set status = outcome where id = o.id;
  insert into order_events(order_id, store_id, type, actor, note)
  values (o.id, o.store_id, outcome, 'rider',
    case when outcome = 'delivered' then 'Delivered, cash collected' else 'Refused at the door' end);
  return outcome;
end; $$;

grant execute on function public.get_order_by_token(uuid), public.respond_to_order(uuid, text, text, text),
  public.get_delivery_by_token(uuid), public.record_delivery(uuid, text) to anon, authenticated;

-- RLS ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.store_members enable row level security;
alter table public.orders enable row level security;
alter table public.order_events enable row level security;

create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or is_admin() or exists (
    select 1 from store_members a join store_members b on a.store_id = b.store_id
    where a.user_id = auth.uid() and b.user_id = profiles.id));
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid() and is_admin = (select p.is_admin from profiles p where p.id = auth.uid()));

create policy stores_select on public.stores for select to authenticated using (is_member(id) or is_admin());
create policy stores_insert on public.stores for insert to authenticated with check (owner_id = auth.uid());
create policy stores_update on public.stores for update to authenticated using (is_owner(id)) with check (is_owner(id));
create policy stores_delete on public.stores for delete to authenticated using (is_owner(id));

create policy members_select on public.store_members for select to authenticated using (is_member(store_id) or is_admin());
create policy members_insert on public.store_members for insert to authenticated with check (is_owner(store_id) and role = 'staff');
create policy members_delete on public.store_members for delete to authenticated using (is_owner(store_id) and role = 'staff');

create policy orders_select on public.orders for select to authenticated using (is_member(store_id) or is_admin());
create policy orders_insert on public.orders for insert to authenticated with check (is_member(store_id));
create policy orders_update on public.orders for update to authenticated using (is_member(store_id)) with check (is_member(store_id));
create policy orders_delete on public.orders for delete to authenticated using (is_owner(store_id));

create policy events_select on public.order_events for select to authenticated using (is_member(store_id) or is_admin());
create policy events_insert on public.order_events for insert to authenticated with check (is_member(store_id) and actor = 'seller');

-- Realtime for live dashboard updates
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_events;

-- Owner adds an existing user as staff by email
create or replace function public.add_staff_by_email(s uuid, e text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not is_owner(s) then raise exception 'Only the store owner can add staff'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(e));
  if uid is null then raise exception 'No ReturnZero account uses that email yet. Ask them to sign up first.'; end if;
  insert into store_members(store_id, user_id, role) values (s, uid, 'staff') on conflict do nothing;
  return 'ok';
end; $$;
revoke all on function public.add_staff_by_email(uuid, text) from public, anon;
grant execute on function public.add_staff_by_email(uuid, text) to authenticated;

-- Members list with emails (for the team page)
create or replace function public.store_team(s uuid)
returns table(user_id uuid, full_name text, email text, role text, created_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  select m.user_id, p.full_name, u.email::text, m.role, m.created_at
  from store_members m join profiles p on p.id = m.user_id join auth.users u on u.id = m.user_id
  where m.store_id = s and (is_member(s) or is_admin())
  order by m.role, m.created_at;
$$;
revoke all on function public.store_team(uuid) from public, anon;
grant execute on function public.store_team(uuid) to authenticated;
