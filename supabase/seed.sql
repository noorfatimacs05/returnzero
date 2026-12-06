-- ReturnZero demo seed. Passwords are listed in TEST_ACCOUNTS.md.
do $$
declare
  hira uuid; ali uuid; zain uuid; admin uuid;
  s1 uuid; s2 uuid;
  names text[] := array['Ayesha Khan','Bilal Ahmed','Sana Javed','Usman Tariq','Mahnoor Ali','Hamza Sheikh','Zara Hussain','Fahad Iqbal','Iqra Saleem','Danish Raza','Maryam Nawaz','Omer Farooq','Hina Butt','Saad Qureshi','Aleena Shah','Talha Mirza','Noor Fatima','Arslan Khalid','Rabia Anwar','Kashif Mehmood'];
  cities text[] := array['Islamabad','Rawalpindi','Lahore','Karachi','Peshawar','Faisalabad','Multan'];
  addrs text[] := array['House 14, Street 7, F-10/2','Flat 3B, Block 9, Clifton','House 221, Street 12, DHA Phase 5','House 5, Lane 3, Bahria Town Phase 4','Plot 88, Street 2, Johar Town Block J','House 61-C, Satellite Town','Apartment 12, Gulberg Heights, Gulberg III','House 9, Street 21, G-13/1','near the big masjid, Saddar','opposite petrol pump, main road'];
  prods1 text[] := array['Black lawn kurta (M)','Maroon chiffon dupatta','Embroidered 3-piece suit','Cotton shalwar kameez (L)','Printed silk scarf'];
  prods2 text[] := array['Nike Air Max (42)','Adidas Ultraboost (41)','Leather loafers (43)','Running shoes (40)','Peshawari chappal (42)'];
  fin text[] := array['delivered','delivered','delivered','delivered','refused','cancelled','expired','delivered','dispatched','confirmed','delivered','refused','delivered','cancelled','delivered'];
  i int; st uuid; ph text; nm text; ci text; ad text; amt int; stat text; ts timestamptz; pr text; q int; src text;
begin
  hira := public.register_user('hira@returnzero.demo', 'Demo@12345', 'Hira Malik');
  ali := public.register_user('ali@returnzero.demo', 'Demo@12345', 'Ali Hassan');
  zain := public.register_user('zain@returnzero.demo', 'Demo@12345', 'Zain Abbasi');
  admin := public.register_user('admin@returnzero.demo', 'Demo@12345', 'Platform Admin');
  update profiles set avatar_url = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=160&h=160&fit=crop&crop=faces' where id = hira;
  update profiles set avatar_url = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=160&h=160&fit=crop&crop=faces' where id = ali;
  update profiles set avatar_url = 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces' where id = zain;
  update profiles set is_admin = true where id = admin;

  insert into stores(name, category, city, owner_id, return_cost) values ('Hira''s Closet', 'Clothing', 'Islamabad', hira, 380) returning id into s1;
  insert into store_members(store_id, user_id, role) values (s1, ali, 'staff');
  insert into stores(name, category, city, owner_id, return_cost) values ('Kicks Lahore', 'Shoes', 'Lahore', zain, 420) returning id into s2;

  -- 40 historical orders across both stores, oldest first so the risk network builds up
  for i in 1..40 loop
    st := case when i % 3 = 0 then s2 else s1 end;
    nm := names[1 + (i * 7) % array_length(names, 1)];
    ci := cities[1 + (i * 3) % array_length(cities, 1)];
    ad := addrs[1 + (i * 5) % array_length(addrs, 1)];
    ph := '+9230' || lpad(((i * 7919) % 100000000)::text, 8, '0');
    if i in (4, 11, 23) then ph := '+923001234567'; nm := 'Fatima Noor'; ad := 'near big masjid, Model Town'; ci := 'Lahore'; end if;
    if i in (6, 18) then ph := '+923124567890'; nm := 'Ali Raza'; ad := 'House 12, Street 4, G-11/2'; ci := 'Islamabad'; end if;
    if i in (9, 27, 35) then ph := '+923459876543'; nm := 'Kamran Shah'; ad := 'opposite petrol pump, GT Road'; ci := 'Peshawar'; end if;
    stat := fin[1 + (i % array_length(fin, 1))];
    if ph in ('+923001234567', '+923459876543') then stat := 'refused'; end if;
    if ph = '+923124567890' then stat := 'delivered'; end if;
    ts := now() - make_interval(days => 14 - (i * 13 / 40), hours => (i * 5) % 9, mins => (i * 17) % 60);
    pr := case when st = s1 then prods1[1 + i % 5] else prods2[1 + i % 5] end;
    q := 1 + (i % 3 = 0)::int;
    amt := case when st = s1 then 2400 + (i * 431) % 6000 else 6500 + (i * 977) % 12000 end;
    src := case when i % 4 = 0 and st = s2 then 'shopify' when i % 2 = 0 then 'whatsapp' else 'manual' end;
    insert into orders(store_id, customer_name, phone, address, city, items, amount, source, status, created_at, confirmed_at, expires_at, created_by)
    values (st, nm, ph, ad, ci, jsonb_build_array(jsonb_build_object('name', pr, 'qty', q, 'price', amt / q)), amt, src, stat, ts,
      case when stat in ('confirmed','dispatched','delivered','refused') then ts + interval '40 minutes' end,
      ts + interval '12 hours', case when st = s1 then hira else zain end);
  end loop;

  -- Today's live queue for Hira (awaiting replies)
  insert into orders(store_id, customer_name, phone, address, city, items, amount, source, status, created_at, created_by) values
    (s1, 'Mahnoor Ali', '+923215550101', 'House 33, Street 9, I-8/3', 'Islamabad', '[{"name":"Embroidered 3-piece suit","qty":1,"price":6800}]', 6800, 'whatsapp', 'pending', now() - interval '35 minutes', hira),
    (s1, 'Kamran Shah', '+923459876543', 'opposite petrol pump, GT Road', 'Peshawar', '[{"name":"Black lawn kurta (M)","qty":3,"price":2900}]', 8700, 'whatsapp', 'pending', now() - interval '20 minutes', ali),
    (s1, 'Usman Tariq', '+923337770022', 'Flat 5, Block C, Askari 11', 'Lahore', '[{"name":"Cotton shalwar kameez (L)","qty":2,"price":3200}]', 6400, 'manual', 'pending', now() - interval '2 hours', hira),
    (s1, 'Zara Hussain', '+923008881234', 'House 7, Street 3, Bahria Town Phase 7', 'Rawalpindi', '[{"name":"Maroon chiffon dupatta","qty":1,"price":1850},{"name":"Printed silk scarf","qty":1,"price":1400}]', 3250, 'whatsapp', 'confirmed', now() - interval '3 hours', hira),
    (s1, 'Iqra Saleem', '+923135557788', 'House 18, Street 11, F-7/4', 'Islamabad', '[{"name":"Embroidered 3-piece suit","qty":2,"price":8900}]', 17800, 'manual', 'pending', now() - interval '5 hours', ali);
end $$;
