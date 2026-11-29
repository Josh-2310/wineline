# WineLite

Ứng dụng web bán rượu tối giản, thực dụng, tập trung vào trải nghiệm mua sắm rõ ràng.

**Tech stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Supabase

## Cấu trúc thư mục

```text
WineLite/
├── supabase/
│   ├── schema.sql               # Bảng dữ liệu, RLS, trigger và RPC đặt hàng place_order
│   └── seed.sql                 # Danh mục & sản phẩm mẫu ban đầu
└── src/
    ├── middleware.ts            # Làm mới session & chặn truy cập /admin khi chưa đăng nhập
    ├── types/index.ts           # Định nghĩa kiểu dữ liệu (Profile, Category, Product, Order, OrderItem, CartItem)
    ├── lib/
    │   ├── domain.ts            # Format VNĐ, phí ship, mã đơn, validate checkout, chuyển trạng thái, tổng hợp doanh thu
    │   ├── domain.test.ts       # Unit test cho logic tiền, validation, trạng thái, doanh thu
    │   ├── data.ts              # Đọc dữ liệu sản phẩm/danh mục (có fallback dữ liệu mẫu nếu chưa gắn .env.local)
    │   └── supabase/
    │       ├── client.ts        # Supabase browser client
    │       └── server.ts        # Supabase server client, service client & kiểm tra quyền admin
    ├── components/
    │   ├── AgeGate.tsx          # Popup xác nhận đủ 18 tuổi trước khi duyệt sản phẩm
    │   ├── CartProvider.tsx     # Quản lý giỏ hàng (lưu localStorage)
    │   ├── Header.tsx / Footer.tsx
    │   ├── ProductCard.tsx / ProductVisual.tsx / AddToCartBox.tsx
    │   └── admin/               # AdminNav, OrdersManager, ProductsManager, RevenueView
    └── app/
        ├── (store)/             # Giao diện khách hàng
        │   ├── page.tsx         # Landing Page
        │   ├── menu/page.tsx    # Menu rượu + lọc loại, giá, xuất xứ, tìm kiếm
        │   ├── products/[slug]/ # Chi tiết sản phẩm + sản phẩm liên quan
        │   ├── cart/page.tsx    # Giỏ hàng
        │   ├── checkout/page.tsx# Thanh toán COD / chuyển khoản
        │   └── support/page.tsx # FAQ & thông tin liên hệ
        ├── admin/
        │   ├── login/page.tsx   # Đăng nhập quản trị viên
        │   └── (dashboard)/     # Các trang bảo vệ bởi getAdminUser()
        │       ├── page.tsx     # Tổng quan KPI
        │       ├── orders/      # Duyệt đơn & đổi trạng thái
        │       ├── products/    # CRUD & ẩn/hiện sản phẩm
        │       └── revenue/     # Doanh thu theo ngày/tháng & đơn hoàn tất
        └── api/
            ├── orders/route.ts             # POST tạo đơn hàng (gọi RPC place_order phía server)
            └── admin/
                ├── orders/[id]/route.ts    # PATCH đổi trạng thái đơn (tự hoàn tồn kho khi hủy)
                └── products/               # POST / PATCH / DELETE sản phẩm
```

## Mô hình dữ liệu (Supabase PostgreSQL)

- **`profiles`** (`id`, `email`, `full_name`, `role`: `customer | admin`): liên kết 1-1 với `auth.users`, tự tạo qua trigger khi đăng ký tài khoản.
- **`categories`** (`id`, `name`, `slug`, `description`, `sort_order`): phân loại rượu.
- **`products`** (`id`, `category_id`, `name`, `slug`, `origin`, `volume_ml`, `abv`, `price`, `stock`, `is_active`, `image_url`, `tasting_notes`, `food_pairing`, `storage_guide`).
- **`orders`** (`id`, `order_code`, `customer_name`, `customer_phone`, `shipping_address`, `note`, `payment_method`, `status`, `subtotal`, `shipping_fee`, `total`).
- **`order_items`** (`id`, `order_id`, `product_id`, `product_name`, `unit_price`, `quantity`, `line_total`).

## Hướng dẫn chạy từng bước

### 1. Cài đặt phụ thuộc

```bash
npm install
```

### 2. Khởi tạo dự án Supabase

1. Tạo project mới tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor**, chạy toàn bộ nội dung file `supabase/schema.sql`.
3. Tiếp tục chạy `supabase/seed.sql` để thêm danh mục và sản phẩm mẫu.
4. Vào **Authentication → Users → Add user**, tạo tài khoản quản trị (ví dụ `admin@winelite.vn`), sau đó cấp quyền admin trong SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'admin@winelite.vn';
   ```

### 3. Cấu hình biến môi trường

Sao chép `.env.example` thành `.env.local` và điền thông tin từ **Project Settings → API** trong Supabase:

```bash
cp .env.example .env.local
```

> Lưu ý: Nếu chưa cấu hình `.env.local`, các trang xem sản phẩm vẫn chạy được ở chế độ dữ liệu mẫu để bạn kiểm tra giao diện; đặt hàng và trang Admin cần kết nối Supabase.

### 4. Chạy ứng dụng và kiểm thử

```bash
npm test          # Chạy unit test logic nghiệp vụ
npm run typecheck # Kiểm tra kiểu TypeScript
npm run dev       # Mở http://localhost:3000
```
