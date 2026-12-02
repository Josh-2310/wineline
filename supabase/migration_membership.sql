-- Gộp đầy đủ migration (Hạng thành viên + Lịch sử đơn + Ảnh bill chuyển khoản)
-- Dán toàn bộ file này vào Supabase Dashboard -> SQL Editor rồi bấm Run

-- 1. Cột hạng thành viên trên profiles
alter table public.profiles
  add column if not exists membership_tier text not null default 'member'
  check (membership_tier in ('member', 'vip', 'svip'));

-- 2. Cột user_id, discount_amount, transfer_bill_url trên orders
alter table public.orders
  add column if not exists user_id uuid references auth.users(id) on delete set null;

alter table public.orders
  add column if not exists discount_amount integer not null default 0
  check (discount_amount >= 0);

alter table public.orders
  add column if not exists transfer_bill_url text;

create index if not exists idx_orders_user_id on public.orders(user_id);

-- 3. RLS cho phép khách xem đơn của chính mình
drop policy if exists "orders_select_own" on public.orders;
create policy "orders_select_own"
  on public.orders for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "order_items_select_own" on public.order_items;
create policy "order_items_select_own"
  on public.order_items for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );

-- 4. Bucket riêng tư lưu ảnh bill chuyển khoản
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'transfer-bills',
  'transfer-bills',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- 5. Xóa các bản place_order cũ (7 hoặc 9 tham số) và tạo bản 10 tham số mới
drop function if exists public.place_order(text, text, text, text, text, text, jsonb);
drop function if exists public.place_order(text, text, text, text, text, text, jsonb, uuid, text);

create or replace function public.place_order(
  p_order_code text,
  p_customer_name text,
  p_customer_phone text,
  p_shipping_address text,
  p_note text,
  p_payment_method text,
  p_items jsonb,
  p_user_id uuid default null,
  p_membership_tier text default 'member',
  p_transfer_bill_url text default null
)
returns table (
  order_id uuid,
  order_code text,
  subtotal integer,
  discount_amount integer,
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
  v_discount integer := 0;
  v_shipping integer := 0;
  v_tier text := coalesce(p_membership_tier, 'member');
  v_bill text := case
    when p_payment_method = 'bank_transfer'
      then nullif(trim(coalesce(p_transfer_bill_url, '')), '')
    else null
  end;
  v_item jsonb;
  v_product record;
  v_qty integer;
begin
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Giỏ hàng trống';
  end if;

  if v_tier not in ('member', 'vip', 'svip') then
    v_tier := 'member';
  end if;

  insert into public.orders (
    order_code, user_id, customer_name, customer_phone, shipping_address, note,
    payment_method, transfer_bill_url, status, subtotal, discount_amount, shipping_fee, total
  ) values (
    p_order_code, p_user_id, trim(p_customer_name), trim(p_customer_phone),
    trim(p_shipping_address), coalesce(trim(p_note), ''),
    p_payment_method, v_bill, 'pending', 0, 0, 0, 0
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

  v_discount := case
    when v_tier = 'svip' then round(v_subtotal * 0.15)::integer
    when v_tier = 'vip' then round(v_subtotal * 0.05)::integer
    else 0
  end;

  v_shipping := case
    when v_tier in ('vip', 'svip') then 0
    when v_subtotal >= 1500000 then 0
    else 35000
  end;

  update public.orders
  set subtotal = v_subtotal,
      discount_amount = v_discount,
      shipping_fee = v_shipping,
      total = greatest(0, v_subtotal - v_discount + v_shipping)
  where id = v_order_id;

  return query
  select v_order_id, p_order_code, v_subtotal, v_discount, v_shipping,
         greatest(0, v_subtotal - v_discount + v_shipping);
end;
$$;

grant execute on function public.place_order(
  text, text, text, text, text, text, jsonb, uuid, text, text
) to anon, authenticated, service_role;

-- 6. Làm mới schema cache của Supabase API ngay lập tức
notify pgrst, 'reload schema';

-- Ví dụ nâng hạng thành viên cho tài khoản để test:
-- update public.profiles set membership_tier = 'vip' where email = 'khach@example.com';
-- update public.profiles set membership_tier = 'svip' where email = 'khach@example.com';
