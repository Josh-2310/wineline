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

export const INPUT_LIMITS = {
  fullNameMin: 2,
  fullNameMax: 60,
  usernameMin: 3,
  usernameMax: 24,
  emailMax: 120,
  passwordMin: 8,
  passwordMax: 64,
  phoneMax: 15,
  addressMin: 10,
  addressMax: 200,
  noteMax: 200,
  searchMax: 80,
  productNameMin: 2,
  productNameMax: 100,
  originMin: 2,
  originMax: 60,
  imageUrlMax: 500,
  tastingNotesMax: 500,
  foodPairingMax: 300,
  storageGuideMax: 300,
  categoryNameMin: 2,
  categoryNameMax: 50,
  categoryDescMax: 200,
} as const;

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
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id.trim());
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s.-]/g, "");
}

export function validateVietnamesePhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "Vui lòng nhập số điện thoại.";
  if (trimmed.length > INPUT_LIMITS.phoneMax) {
    return `Số điện thoại tối đa ${INPUT_LIMITS.phoneMax} ký tự.`;
  }
  const cleaned = normalizePhone(trimmed);
  if (!VN_PHONE_REGEX.test(cleaned)) {
    return "Số điện thoại phải là SĐT di động Việt Nam hợp lệ (10 số bắt đầu bằng 03, 05, 07, 08, 09 hoặc +84).";
  }
  return null;
}

export function validateEmail(raw: string): string | null {
  const email = raw.trim();
  if (!email) return "Vui lòng nhập email.";
  if (email.length > INPUT_LIMITS.emailMax) {
    return `Email tối đa ${INPUT_LIMITS.emailMax} ký tự.`;
  }
  if (!EMAIL_REGEX.test(email)) return "Định dạng email không hợp lệ.";
  return null;
}

export function validateFullName(raw: string): string | null {
  const name = raw.trim();
  if (name.length < INPUT_LIMITS.fullNameMin) {
    return `Họ và tên phải có ít nhất ${INPUT_LIMITS.fullNameMin} ký tự.`;
  }
  if (name.length > INPUT_LIMITS.fullNameMax) {
    return `Họ và tên tối đa ${INPUT_LIMITS.fullNameMax} ký tự.`;
  }
  return null;
}

export function validateUsername(raw: string): string | null {
  const username = raw.trim();
  if (username.length < INPUT_LIMITS.usernameMin) {
    return `Tên đăng nhập phải có ít nhất ${INPUT_LIMITS.usernameMin} ký tự.`;
  }
  if (username.length > INPUT_LIMITS.usernameMax) {
    return `Tên đăng nhập tối đa ${INPUT_LIMITS.usernameMax} ký tự.`;
  }
  if (!USERNAME_REGEX.test(username)) {
    return "Tên đăng nhập chỉ gồm chữ cái không dấu, số và dấu gạch dưới (_).";
  }
  return null;
}

export interface PasswordRuleCheck {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasDigit: boolean;
  hasSpecial: boolean;
}

export function inspectPassword(password: string): PasswordRuleCheck {
  return {
    minLength:
      password.length >= INPUT_LIMITS.passwordMin &&
      password.length <= INPUT_LIMITS.passwordMax,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasDigit: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < INPUT_LIMITS.passwordMin) {
    return `Mật khẩu phải có ít nhất ${INPUT_LIMITS.passwordMin} ký tự.`;
  }
  if (password.length > INPUT_LIMITS.passwordMax) {
    return `Mật khẩu tối đa ${INPUT_LIMITS.passwordMax} ký tự.`;
  }
  const rules = inspectPassword(password);
  if (!rules.hasUpper || !rules.hasLower || !rules.hasDigit || !rules.hasSpecial) {
    return "Mật khẩu phải gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.";
  }
  return null;
}

export function validateHttpUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (value.length > INPUT_LIMITS.imageUrlMax) {
    return `URL ảnh tối đa ${INPUT_LIMITS.imageUrlMax} ký tự.`;
  }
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
  if (!/^bills\/([0-9a-f-]+\/)?\d{8}\/[a-f0-9-]+\.(jpg|png|webp)$/i.test(val)) {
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
  const nameErr = validateFullName(input.customer_name ?? "");
  if (nameErr) errors.customer_name = nameErr;

  const phoneError = validateVietnamesePhone(input.customer_phone ?? "");
  if (phoneError) errors.customer_phone = phoneError;

  const address = (input.shipping_address ?? "").trim();
  if (address.length < INPUT_LIMITS.addressMin) {
    errors.shipping_address = `Vui lòng nhập địa chỉ giao hàng cụ thể (tối thiểu ${INPUT_LIMITS.addressMin} ký tự).`;
  } else if (address.length > INPUT_LIMITS.addressMax) {
    errors.shipping_address = `Địa chỉ tối đa ${INPUT_LIMITS.addressMax} ký tự.`;
  }

  if (input.note && input.note.trim().length > INPUT_LIMITS.noteMax) {
    errors.note = `Ghi chú tối đa ${INPUT_LIMITS.noteMax} ký tự.`;
  }

  if (input.payment_method !== "cod" && input.payment_method !== "bank_transfer") {
    errors.payment_method = "Phương thức thanh toán không hợp lệ.";
  }

  const billErr = validateTransferBillPath(input.transfer_bill_url);
  if (billErr) errors.transfer_bill_url = billErr;

  if (!Array.isArray(input.items) || input.items.length === 0) {
    errors.items = "Giỏ hàng đang trống.";
  } else if (input.items.length > 50) {
    errors.items = "Mỗi đơn hàng tối đa 50 dòng sản phẩm.";
  } else {
    for (const item of input.items) {
      if (
        !item.product_id ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0 ||
        item.quantity > 99
      ) {
        errors.items = "Số lượng sản phẩm trong đơn không hợp lệ (1–99).";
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
  tasting_notes?: string;
  food_pairing?: string;
  storage_guide?: string;
}

export type ProductFieldErrors = Partial<Record<keyof ProductInput, string>>;

export function validateProductFields(
  input: Partial<ProductInput>
): ProductFieldErrors {
  const errors: ProductFieldErrors = {};

  const name = (input.name ?? "").trim();
  if (name.length < INPUT_LIMITS.productNameMin) {
    errors.name = `Tên sản phẩm phải có ít nhất ${INPUT_LIMITS.productNameMin} ký tự.`;
  } else if (name.length > INPUT_LIMITS.productNameMax) {
    errors.name = `Tên sản phẩm tối đa ${INPUT_LIMITS.productNameMax} ký tự.`;
  }

  if (!input.category_id || !String(input.category_id).trim()) {
    errors.category_id = "Vui lòng chọn phân loại rượu.";
  }

  const origin = (input.origin ?? "").trim();
  if (origin.length < INPUT_LIMITS.originMin) {
    errors.origin = `Vui lòng nhập xuất xứ (tối thiểu ${INPUT_LIMITS.originMin} ký tự).`;
  } else if (origin.length > INPUT_LIMITS.originMax) {
    errors.origin = `Xuất xứ tối đa ${INPUT_LIMITS.originMax} ký tự.`;
  }

  const volume = Number(input.volume_ml);
  if (!Number.isInteger(volume) || volume < 50 || volume > 10000) {
    errors.volume_ml = "Dung tích phải là số nguyên từ 50 đến 10.000 ml.";
  }

  const abv = Number(input.abv);
  if (!Number.isFinite(abv) || abv < 0 || abv > 95) {
    errors.abv = "Nồng độ cồn phải nằm trong khoảng 0 – 95%.";
  }

  const price = Number(input.price);
  if (!Number.isInteger(price) || price < 1000 || price > 500_000_000) {
    errors.price = "Giá bán phải là số nguyên từ 1.000 đến 500.000.000 ₫.";
  }

  const stock = Number(input.stock);
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) {
    errors.stock = "Tồn kho phải là số nguyên từ 0 đến 100.000.";
  }

  const urlErr = validateHttpUrl(input.image_url ?? "");
  if (urlErr) errors.image_url = urlErr;

  if (
    input.tasting_notes &&
    input.tasting_notes.trim().length > INPUT_LIMITS.tastingNotesMax
  ) {
    errors.tasting_notes = `Mô tả hương vị tối đa ${INPUT_LIMITS.tastingNotesMax} ký tự.`;
  }
  if (
    input.food_pairing &&
    input.food_pairing.trim().length > INPUT_LIMITS.foodPairingMax
  ) {
    errors.food_pairing = `Kết hợp món ăn tối đa ${INPUT_LIMITS.foodPairingMax} ký tự.`;
  }
  if (
    input.storage_guide &&
    input.storage_guide.trim().length > INPUT_LIMITS.storageGuideMax
  ) {
    errors.storage_guide = `Hướng dẫn bảo quản tối đa ${INPUT_LIMITS.storageGuideMax} ký tự.`;
  }

  return errors;
}

export interface CategoryInput {
  name: string;
  description?: string;
  sort_order?: number;
}

export type CategoryFieldErrors = Partial<Record<keyof CategoryInput, string>>;

export function validateCategoryFields(
  input: Partial<CategoryInput>
): CategoryFieldErrors {
  const errors: CategoryFieldErrors = {};
  const name = (input.name ?? "").trim();
  if (name.length < INPUT_LIMITS.categoryNameMin) {
    errors.name = `Tên danh mục phải có ít nhất ${INPUT_LIMITS.categoryNameMin} ký tự.`;
  } else if (name.length > INPUT_LIMITS.categoryNameMax) {
    errors.name = `Tên danh mục tối đa ${INPUT_LIMITS.categoryNameMax} ký tự.`;
  }

  if (
    input.description &&
    input.description.trim().length > INPUT_LIMITS.categoryDescMax
  ) {
    errors.description = `Mô tả tối đa ${INPUT_LIMITS.categoryDescMax} ký tự.`;
  }

  if (input.sort_order !== undefined) {
    const order = Number(input.sort_order);
    if (!Number.isInteger(order) || order < 0 || order > 999) {
      errors.sort_order = "Thứ tự hiển thị phải là số nguyên từ 0 đến 999.";
    }
  }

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

export function parsePaginationParams(
  offsetRaw: string | null | undefined,
  limitRaw: string | null | undefined,
  defaultLimit = 10,
  maxLimit = 50
): { offset: number; limit: number } {
  const parsedOffset = Number(offsetRaw ?? 0);
  const parsedLimit = Number(limitRaw ?? defaultLimit);
  const offset =
    Number.isInteger(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1
      ? Math.min(parsedLimit, maxLimit)
      : defaultLimit;
  return { offset, limit };
}

export function buildPageNumbers(
  currentPage: number,
  totalPages: number
): Array<number | "ellipsis"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | "ellipsis"> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("ellipsis");
  for (let p = start; p <= end; p++) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push("ellipsis");
  pages.push(totalPages);
  return pages;
}
