export type MembershipTier = "member" | "vip" | "svip";

export type PaymentMethod = "cod" | "bank_transfer";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "completed"
  | "cancelled";

export const FREE_SHIPPING_THRESHOLD = 1_500_000;
export const STANDARD_SHIPPING_FEE = 35_000;
export const LOW_STOCK_THRESHOLD = 5;

export const MEMBERSHIP_CONFIG: Record<
  MembershipTier,
  { label: string; discountRate: number; freeShipping: boolean; summary: string }
> = {
  member: {
    label: "Thành viên Thường",
    discountRate: 0,
    freeShipping: false,
    summary: "Miễn phí giao hàng cho đơn từ 1.500.000 ₫.",
  },
  vip: {
    label: "VIP",
    discountRate: 0.05,
    freeShipping: true,
    summary: "Miễn phí giao hàng mọi đơn và giảm 5% tổng tiền hàng.",
  },
  svip: {
    label: "SVIP",
    discountRate: 0.15,
    freeShipping: true,
    summary: "Miễn phí giao hàng mọi đơn và giảm 15% tổng tiền hàng.",
  },
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Chờ duyệt",
  confirmed: "Đã xác nhận",
  processing: "Đang xử lý",
  completed: "Hoàn tất",
  cancelled: "Đã hủy",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank_transfer: "Chuyển khoản ngân hàng",
};

export const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "completed", "cancelled"],
  processing: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function canTransitionOrderStatus(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return true;
  return ALLOWED_STATUS_TRANSITIONS[from].includes(to);
}

export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString("vi-VN")} ₫`;
}

export function calcDiscountAmount(
  subtotal: number,
  tier: MembershipTier = "member"
): number {
  if (subtotal <= 0) return 0;
  const rate = MEMBERSHIP_CONFIG[tier]?.discountRate ?? 0;
  return Math.round(subtotal * rate);
}

export function calcShippingFee(
  subtotal: number,
  tier: MembershipTier = "member"
): number {
  if (subtotal <= 0) return 0;
  if (MEMBERSHIP_CONFIG[tier]?.freeShipping) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export function calcCartTotals(
  items: Array<{ price: number; quantity: number }>,
  tier: MembershipTier = "member"
): {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  count: number;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );
  const count = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
  const discountAmount = calcDiscountAmount(subtotal, tier);
  const shippingFee = calcShippingFee(subtotal, tier);
  const total = Math.max(0, subtotal - discountAmount + shippingFee);
  return { subtotal, discountAmount, shippingFee, total, count };
}

export function generateOrderCode(now: Date = new Date()): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `WL-${yyyy}${mm}${dd}-${rand}`;
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Validation helpers (dùng chung client & server)
const VN_PHONE_REGEX = /^(0|\+84)(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-9])\d{7}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.-]/g, "");
}

export function validateVietnamesePhone(raw: string): string | null {
  const cleaned = normalizePhone(raw.trim());
  if (!cleaned) return "Vui lòng nhập số điện thoại.";
  if (!VN_PHONE_REGEX.test(cleaned)) {
    return "Số điện thoại phải là SĐT di động Việt Nam hợp lệ (10 số bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84).";
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Vui lòng nhập email.";
  if (!EMAIL_REGEX.test(email)) return "Định dạng email không hợp lệ.";
  return null;
}

export function validateHttpUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "URL ảnh phải bắt đầu bằng http:// hoặc https://.";
    }
    return null;
  } catch {
    return "URL ảnh không đúng định dạng.";
  }
}

export function validateTransferBillPath(raw?: string | null): string | null {
  if (!raw) return null;
  const val = raw.trim();
  if (!val) return null;
  if (!/^bills\/\d{8}\/[a-f0-9-]+\.(jpg|png|webp)$/i.test(val)) {
    return "Đường dẫn ảnh bill chuyển khoản không hợp lệ.";
  }
  return null;
}

export interface CheckoutInput {
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  note?: string;
  payment_method: PaymentMethod;
  transfer_bill_url?: string | null;
  items: Array<{ product_id: string; quantity: number }>;
}

export type CheckoutFieldErrors = Partial<
  Record<
    | "customer_name"
    | "customer_phone"
    | "shipping_address"
    | "note"
    | "payment_method"
    | "transfer_bill_url"
    | "items",
    string
  >
>;

export function validateCheckoutFields(
  input: Partial<CheckoutInput>
): CheckoutFieldErrors {
  const errors: CheckoutFieldErrors = {};
  const name = (input.customer_name ?? "").trim();
  if (name.length < 2) {
    errors.customer_name = "Họ tên người nhận phải có ít nhất 2 ký tự.";
  } else if (name.length > 100) {
    errors.customer_name = "Họ tên tối đa 100 ký tự.";
  }

  const phoneError = validateVietnamesePhone(input.customer_phone ?? "");
  if (phoneError) errors.customer_phone = phoneError;

  const address = (input.shipping_address ?? "").trim();
  if (address.length < 10) {
    errors.shipping_address =
      "Vui lòng nhập địa chỉ giao hàng cụ thể (tối thiểu 10 ký tự).";
  } else if (address.length > 250) {
    errors.shipping_address = "Địa chỉ tối đa 250 ký tự.";
  }

  if (input.note && input.note.trim().length > 300) {
    errors.note = "Ghi chú tối đa 300 ký tự.";
  }

  if (input.payment_method !== "cod" && input.payment_method !== "bank_transfer") {
    errors.payment_method = "Phương thức thanh toán không hợp lệ.";
  }

  const billErr = validateTransferBillPath(input.transfer_bill_url);
  if (billErr) errors.transfer_bill_url = billErr;

  if (!Array.isArray(input.items) || input.items.length === 0) {
    errors.items = "Giỏ hàng đang trống.";
  } else {
    for (const item of input.items) {
      if (!item.product_id || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        errors.items = "Danh sách sản phẩm không hợp lệ.";
        break;
      }
    }
  }

  return errors;
}

export function validateCheckoutInput(input: Partial<CheckoutInput>): string | null {
  const errors = validateCheckoutFields(input);
  const first = Object.values(errors).find(Boolean);
  return first ?? null;
}

export interface ProductInput {
  name: string;
  category_id: string;
  origin: string;
  volume_ml: number;
  abv: number;
  price: number;
  stock: number;
  image_url?: string | null;
}

export type ProductFieldErrors = Partial<
  Record<keyof ProductInput, string>
>;

export function validateProductFields(
  input: Partial<ProductInput>
): ProductFieldErrors {
  const errors: ProductFieldErrors = {};

  const name = (input.name ?? "").trim();
  if (name.length < 2) errors.name = "Tên sản phẩm phải có ít nhất 2 ký tự.";
  else if (name.length > 140) errors.name = "Tên sản phẩm tối đa 140 ký tự.";

  if (!input.category_id || !String(input.category_id).trim()) {
    errors.category_id = "Vui lòng chọn phân loại rượu.";
  }

  const origin = (input.origin ?? "").trim();
  if (origin.length < 2) errors.origin = "Vui lòng nhập xuất xứ (tối thiểu 2 ký tự).";

  const volume = Number(input.volume_ml);
  if (!Number.isInteger(volume) || volume < 50 || volume > 10000) {
    errors.volume_ml = "Dung tích phải là số nguyên từ 50 đến 10.000 ml.";
  }

  const abv = Number(input.abv);
  if (!Number.isFinite(abv) || abv < 0 || abv > 95) {
    errors.abv = "Nồng độ cồn phải nằm trong khoảng 0 – 95%.";
  }

  const price = Number(input.price);
  if (!Number.isInteger(price) || price < 1000) {
    errors.price = "Giá bán phải là số nguyên từ 1.000 ₫ trở lên.";
  }

  const stock = Number(input.stock);
  if (!Number.isInteger(stock) || stock < 0) {
    errors.stock = "Tồn kho phải là số nguyên từ 0 trở lên.";
  }

  const urlErr = validateHttpUrl(input.image_url ?? "");
  if (urlErr) errors.image_url = urlErr;

  return errors;
}

export interface RevenueBucket {
  period: string;
  orderCount: number;
  revenue: number;
}

export function aggregateRevenue(
  orders: Array<{ created_at: string; total: number; status: OrderStatus }>,
  granularity: "day" | "month"
): RevenueBucket[] {
  const map = new Map<string, RevenueBucket>();

  for (const order of orders) {
    if (order.status !== "completed") continue;
    const period =
      granularity === "day"
        ? order.created_at.slice(0, 10)
        : order.created_at.slice(0, 7);
    const current = map.get(period) ?? { period, orderCount: 0, revenue: 0 };
    current.orderCount += 1;
    current.revenue += order.total;
    map.set(period, current);
  }

  return Array.from(map.values()).sort((a, b) => b.period.localeCompare(a.period));
}
