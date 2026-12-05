-- Migration bảo mật + Tên đăng nhập (username) + Khóa quyền RPC place_order
-- Chạy file này trong Supabase Dashboard -> SQL Editor (an toàn khi chạy nhiều lần)

-- 1. Thêm cột username duy nhất cho profiles
alter table public.profiles
  add column if not exists username text;

create unique index if not exists idx_profiles_username_lower
  on public.profiles (lower(username))
  where username is not null;

-- Cập nhật trigger tạo profile khi đăng ký để lưu cả username và full_name
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text := nullif(trim(coalesce(new.raw_user_meta_data->>'username', '')), '');
begin
  insert into public.profiles (id, email, full_name, username)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    case when v_username is not null then lower(v_username) else null end
  )
  on conflict (id) do update
    set full_name = coalesce(nullif(excluded.full_name, ''), public.profiles.full_name),
        username = coalesce(public.profiles.username, excluded.username);
  return new;
end;
$$;

-- 2. VÁ LỖ HỔNG BẢO MẬT: Thu hồi quyền gọi trực tiếp RPC place_order từ anon/authenticated
-- Chỉ API server (dùng service_role sau khi xác thực session & hạng thành viên) mới được gọi place_order
revoke all on function public.place_order(
  text, text, text, text, text, text, jsonb, uuid, text, text
) from public, anon, authenticated;

grant execute on function public.place_order(
  text, text, text, text, text, text, jsonb, uuid, text, text
) to service_role;

-- 3. Đảm bảo user thường KHÔNG thể tự sửa role hoặc membership_tier của chính mình
revoke insert, update, delete on public.profiles from anon, authenticated;

notify pgrst, 'reload schema';
