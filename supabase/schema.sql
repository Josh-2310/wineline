-- WineLite Supabase Schema
-- Chay file nay trong Supabase Dashboard -> SQL Editor

create extension if not exists pgcrypto;

-- 1. User / Admin profiles (gan voi auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  membership_tier text not null default 'member' check (membership_tier in ('member', 'vip', 'svip')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  sort_order integer not null default 0
);

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  origin text not null,
  volume_ml integer not null check (volume_ml > 0),
  abv numeric(4, 1) not null check (abv >= 0 and abv <= 100),
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  image_url text,
  tasting_notes text not null default '',
  food_pairing text not null default '',
  storage_guide text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_active on public.products(is_active);
create index if not exists idx_products_origin on public.products(origin);

-- 4. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  shipping_address text not null,
  note text not null default '',
  payment_method text not null check (payment_method in ('cod', 'bank_transfer')),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'processing', 'completed', 'cancelled')),
  subtotal integer not null check (subtotal >= 0),
  shipping_fee integer not null default 0 check (shipping_fee >= 0),
  total integer not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 5. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price integer not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total integer not null check (line_total >= 0)
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- Auto-update updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated
  before update on public.products
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated
  before update on public.orders
  for each row execute function public.touch_updated_at();

-- Atomic checkout RPC: kiem tra ton kho, tru ton kho, tinh tien phia server
create or replace function public.place_order(
  p_order_code text,
  p_customer_name text,
  p_customer_phone text,
  p_shipping_address text,
  p_note text,
  p_payment_method text,
  p_items jsonb
)
returns table (
  order_id uuid,
  order_code text,
  subtotal integer,
  shipping_fee integer,
  total integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_subtotal integer := 0;
  v_shipping integer := 0;
  v_item jsonb;
  v_product record;
  v_qty integer;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Giỏ hàng trống';
  end if;

  insert into public.orders (
    order_code, customer_name, customer_phone, shipping_address, note,
    payment_method, status, subtotal, shipping_fee, total
  ) values (
    p_order_code, trim(p_customer_name), trim(p_customer_phone),
    trim(p_shipping_address), coalesce(trim(p_note), ''),
    p_payment_method, 'pending', 0, 0, 0
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Số lượng sản phẩm không hợp lệ';
    end if;

    select id, name, price, stock, is_active
    into v_product
    from public.products
    where id = (v_item->>'product_id')::uuid
    for update;

    if not found or not v_product.is_active then
      raise exception 'Sản phẩm không tồn tại hoặc đã ngừng bán';
    end if;

    if v_product.stock < v_qty then
      raise exception 'Sản phẩm "%" chỉ còn % chai trong kho', v_product.name, v_product.stock;
    end if;

    update public.products
    set stock = stock - v_qty
    where id = v_product.id;

    insert into public.order_items (
      order_id, product_id, product_name, unit_price, quantity, line_total
    ) values (
      v_order_id, v_product.id, v_product.name, v_product.price, v_qty, v_product.price * v_qty
    );

    v_subtotal := v_subtotal + (v_product.price * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= 1500000 then 0 else 35000 end;

  update public.orders
  set subtotal = v_subtotal,
      shipping_fee = v_shipping,
      total = v_subtotal + v_shipping
  where id = v_order_id;

  return query
  select v_order_id, p_order_code, v_subtotal, v_shipping, v_subtotal + v_shipping;
end;
$$;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: user doc profile cua chinh minh, admin doc tat ca
create policy "profiles_select_self_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

-- Categories: ai cung xem duoc, chi admin sua
create policy "categories_select_public"
  on public.categories for select
  using (true);

create policy "categories_admin_all"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products: khach xem san pham dang mo ban, admin quan ly tat ca
create policy "products_select_active"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "products_admin_all"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders & Order Items: chi admin xem/cap nhat; tao don qua API/RPC
create policy "orders_admin_all"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "order_items_admin_all"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- Table-level grants (can thiet tren cac du an Supabase moi)
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products to anon, authenticated;
grant select on public.profiles to authenticated;
grant insert, update, delete on public.categories, public.products to authenticated;
grant select, insert, update, delete on public.orders, public.order_items to authenticated;
grant all on all tables in schema public to service_role;
grant execute on function public.place_order(text, text, text, text, text, text, jsonb) to service_role;
