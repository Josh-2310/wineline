"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useCart } from "@/components/CartProvider";
import {
  formatVnd,
  INPUT_LIMITS,
  MEMBERSHIP_CONFIG,
  validateCheckoutFields,
  type CheckoutFieldErrors,
  type PaymentMethod,
} from "@/lib/domain";

interface CreatedOrderResult {
  order_code: string;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total: number;
  payment_method: PaymentMethod;
  has_bill: boolean;
}

const MAX_BILL_SIZE = 5 * 1024 * 1024;
const ALLOWED_BILL_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    ready,
    membershipTier,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    clearCart,
  } = useCart();

  const tierInfo = MEMBERSHIP_CONFIG[membershipTier];

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [billFile, setBillFile] = useState<File | null>(null);
  const [billPreview, setBillPreview] = useState<string | null>(null);
  const [billError, setBillError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<CreatedOrderResult | null>(null);

  const bankName = process.env.NEXT_PUBLIC_BANK_NAME ?? "Vietcombank";
  const bankAccount = process.env.NEXT_PUBLIC_BANK_ACCOUNT ?? "0123456789";
  const bankOwner = process.env.NEXT_PUBLIC_BANK_OWNER ?? "CONG TY TNHH WINELINE";

  useEffect(() => {
    return () => {
      if (billPreview) URL.revokeObjectURL(billPreview);
    };
  }, [billPreview]);

  function handleBillSelect(e: ChangeEvent<HTMLInputElement>) {
    setBillError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_BILL_TYPES.includes(file.type)) {
      setBillError("Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WebP.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_BILL_SIZE) {
      setBillError("Ảnh bill vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.");
      e.target.value = "";
      return;
    }

    if (billPreview) URL.revokeObjectURL(billPreview);
    setBillFile(file);
    setBillPreview(URL.createObjectURL(file));
  }

  function clearBill() {
    if (billPreview) URL.revokeObjectURL(billPreview);
    setBillFile(null);
    setBillPreview(null);
    setBillError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBillError(null);

    const payload = {
      customer_name: customerName,
      customer_phone: customerPhone,
      shipping_address: shippingAddress,
      note,
      payment_method: paymentMethod,
      items: items.map((i) => ({
        product_id: i.product_id,
        quantity: i.quantity,
      })),
    };

    const errors = validateCheckoutFields(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      let transferBillPath: string | null = null;

      if (paymentMethod === "bank_transfer" && billFile) {
        const fd = new FormData();
        fd.append("file", billFile);
        const uploadRes = await fetch("/api/orders/upload-bill", {
          method: "POST",
          body: fd,
        });
        if (uploadRes.status === 401) {
          router.push("/login?next=/checkout");
          return;
        }
        const uploadBody = await uploadRes.json();
        if (!uploadRes.ok) {
          setBillError(
            uploadBody.error ?? "Không thể tải ảnh bill chuyển khoản."
          );
          return;
        }
        transferBillPath = uploadBody.path;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          transfer_bill_url: transferBillPath,
        }),
      });

      if (res.status === 401) {
        router.push("/login?next=/checkout");
        return;
      }

      const body = await res.json();
      if (!res.ok) {
        if (body.fieldErrors) setFieldErrors(body.fieldErrors);
        setError(body.error ?? "Không thể tạo đơn hàng. Vui lòng thử lại.");
        return;
      }

      setConfirmed({
        order_code: body.order_code,
        subtotal: body.subtotal,
        discount_amount: body.discount_amount ?? 0,
        shipping_fee: body.shipping_fee,
        total: body.total,
        payment_method: paymentMethod,
        has_bill: Boolean(transferBillPath),
      });
      clearBill();
      clearCart();
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="border border-stone-200 bg-white p-8">
          <p className="text-xs uppercase tracking-widest text-stone-500">
            Đặt hàng thành công
          </p>
          <h1 className="mt-2 text-2xl font-semibold text-stone-900">
            Mã đơn hàng: <span className="tabular-nums">{confirmed.order_code}</span>
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            WineLine đã ghi nhận đơn hàng và sẽ gọi xác nhận trong giờ hành chính.
          </p>

          <dl className="mt-6 space-y-2 border-y border-stone-200 py-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone-600">Tạm tính</dt>
              <dd className="tabular-nums">{formatVnd(confirmed.subtotal)}</dd>
            </div>
            {confirmed.discount_amount > 0 && (
              <div className="flex justify-between text-[#722F37]">
                <dt>Ưu đãi thành viên</dt>
                <dd className="tabular-nums">
                  −{formatVnd(confirmed.discount_amount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-stone-600">Phí giao hàng</dt>
              <dd className="tabular-nums">
                {confirmed.shipping_fee === 0
                  ? "Miễn phí"
                  : formatVnd(confirmed.shipping_fee)}
              </dd>
            </div>
            <div className="flex justify-between font-semibold text-stone-900">
              <dt>Tổng thanh toán</dt>
              <dd className="tabular-nums">{formatVnd(confirmed.total)}</dd>
            </div>
          </dl>

          {confirmed.payment_method === "bank_transfer" && (
            <div className="mt-5 border border-stone-200 bg-stone-50 p-4 text-sm">
              <p className="font-medium text-stone-900">Thông tin chuyển khoản</p>
              <p className="mt-1 text-stone-600">Ngân hàng: {bankName}</p>
              <p className="text-stone-600 tabular-nums">
                Số tài khoản: {bankAccount}
              </p>
              <p className="text-stone-600">Chủ tài khoản: {bankOwner}</p>
              <p className="mt-1 font-medium text-stone-900">
                Nội dung chuyển khoản: {confirmed.order_code}
              </p>
              {confirmed.has_bill && (
                <p className="mt-2 text-xs font-medium text-[#722F37]">
                  ✓ Đã đính kèm ảnh bill chuyển khoản cho quản trị viên kiểm tra.
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/account"
              className="btn-primary px-5 py-2.5 text-sm font-medium"
            >
              Xem lịch sử đơn hàng
            </Link>
            <Link
              href="/menu"
              className="btn-secondary px-5 py-2.5 text-sm font-medium"
            >
              Tiếp tục duyệt rượu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div
        role="status"
        aria-label="Đang tải thông tin thanh toán"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6"
      >
        <div className="skeleton h-7 w-44" />
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 border border-stone-200 bg-white p-6 lg:col-span-2">
            <div className="skeleton h-5 w-48" />
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-10 w-full" />
            <div className="skeleton h-20 w-full" />
          </div>
          <div className="space-y-3 border border-stone-200 bg-white p-6">
            <div className="skeleton h-5 w-36" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton mt-4 h-11 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="border border-stone-200 bg-white p-8 text-center">
          <p className="text-sm text-stone-600">
            Chưa có sản phẩm nào trong giỏ hàng để thanh toán.
          </p>
          <Link
            href="/menu"
            className="btn-primary mt-4 inline-block px-5 py-2.5 text-sm font-medium"
          >
            Quay lại Menu rượu
          </Link>
        </div>
      </div>
    );
  }

  const inputClass = (hasErr?: string) =>
    `mt-1 w-full border px-3 py-2 text-sm focus:outline-none ${
      hasErr ? "border-red-500" : "border-stone-300 focus:border-stone-600"
    }`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-stone-900">Thanh toán</h1>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 grid gap-8 lg:grid-cols-3"
      >
        <div className="space-y-6 border border-stone-200 bg-white p-6 lg:col-span-2">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              Thông tin người nhận
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Họ và tên * ({customerName.length}/{INPUT_LIMITS.fullNameMax})
                </label>
                <input
                  type="text"
                  maxLength={INPUT_LIMITS.fullNameMax}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFieldErrors((p) => ({ ...p, customer_name: undefined }));
                  }}
                  placeholder="Nguyễn Văn A"
                  className={inputClass(fieldErrors.customer_name)}
                />
                {fieldErrors.customer_name && (
                  <p className="mt-1 text-xs text-red-700">
                    {fieldErrors.customer_name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Số điện thoại Việt Nam * ({customerPhone.length}/{INPUT_LIMITS.phoneMax})
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  maxLength={INPUT_LIMITS.phoneMax}
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setFieldErrors((p) => ({ ...p, customer_phone: undefined }));
                  }}
                  placeholder="0901234567 hoặc +84901234567"
                  className={inputClass(fieldErrors.customer_phone)}
                />
                {fieldErrors.customer_phone && (
                  <p className="mt-1 text-xs text-red-700">
                    {fieldErrors.customer_phone}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-stone-700">
                Địa chỉ giao hàng * ({shippingAddress.length}/{INPUT_LIMITS.addressMax})
              </label>
              <input
                type="text"
                maxLength={INPUT_LIMITS.addressMax}
                value={shippingAddress}
                onChange={(e) => {
                  setShippingAddress(e.target.value);
                  setFieldErrors((p) => ({ ...p, shipping_address: undefined }));
                }}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className={inputClass(fieldErrors.shipping_address)}
              />
              {fieldErrors.shipping_address && (
                <p className="mt-1 text-xs text-red-700">
                  {fieldErrors.shipping_address}
                </p>
              )}
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium text-stone-700">
                Ghi chú giao hàng (tùy chọn · {note.length}/{INPUT_LIMITS.noteMax})
              </label>
              <textarea
                rows={3}
                maxLength={INPUT_LIMITS.noteMax}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setFieldErrors((p) => ({ ...p, note: undefined }));
                }}
                placeholder="Ví dụ: giao giờ hành chính, gọi trước 15 phút..."
                className={inputClass(fieldErrors.note)}
              />
              {fieldErrors.note && (
                <p className="mt-1 text-xs text-red-700">{fieldErrors.note}</p>
              )}
            </div>
          </div>

          <div className="border-t border-stone-200 pt-5">
            <h2 className="text-base font-semibold text-stone-900">
              Phương thức thanh toán
            </h2>
            <div className="mt-3 space-y-2.5">
              <label className="flex cursor-pointer items-start gap-3 border border-stone-200 p-3.5 hover:border-stone-400">
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-0.5 accent-[#722F37]"
                />
                <div className="text-sm">
                  <p className="font-medium text-stone-900">
                    Thanh toán khi nhận hàng (COD)
                  </p>
                  <p className="text-xs text-stone-500">
                    Kiểm tra ngoại quan chai rượu và thanh toán tiền mặt cho nhân viên giao hàng.
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-3 border border-stone-200 p-3.5 hover:border-stone-400">
                <input
                  type="radio"
                  name="payment_method"
                  value="bank_transfer"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="mt-0.5 accent-[#722F37]"
                />
                <div className="text-sm">
                  <p className="font-medium text-stone-900">
                    Chuyển khoản ngân hàng
                  </p>
                  <p className="text-xs text-stone-500">
                    Chuyển khoản và đính kèm ảnh chụp bill để admin xác nhận nhanh.
                  </p>
                </div>
              </label>
            </div>

            {paymentMethod === "bank_transfer" && (
              <div className="mt-4 space-y-4 border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
                <div>
                  <p className="font-semibold text-stone-900">
                    Thông tin tài khoản nhận chuyển khoản
                  </p>
                  <p className="mt-1">
                    {bankName} · STK:{" "}
                    <strong className="tabular-nums text-stone-900">
                      {bankAccount}
                    </strong>{" "}
                    · {bankOwner}
                  </p>
                  <p className="mt-1 text-stone-500">
                    Số tiền cần chuyển:{" "}
                    <strong className="tabular-nums text-stone-900">
                      {formatVnd(total)}
                    </strong>{" "}
                    (nội dung: SĐT người nhận).
                  </p>
                </div>

                <div className="border-t border-stone-200 pt-3">
                  <label
                    htmlFor="transfer-bill-input"
                    className="block font-medium text-stone-900"
                  >
                    Tải ảnh bill chuyển khoản (JPG, PNG, WebP · tối đa 5MB)
                  </label>
                  <input
                    id="transfer-bill-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleBillSelect}
                    className="mt-2 block w-full text-xs text-stone-600 file:mr-3 file:cursor-pointer file:border file:border-stone-300 file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-stone-800 hover:file:bg-stone-100"
                  />

                  {billError && (
                    <p className="mt-1.5 text-xs text-red-700">{billError}</p>
                  )}

                  {billPreview && billFile && (
                    <div className="mt-3 flex items-start gap-3 border border-stone-200 bg-white p-3">
                      <img
                        src={billPreview}
                        alt="Xem trước ảnh bill chuyển khoản"
                        className="h-24 w-24 shrink-0 border border-stone-200 bg-white object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-stone-900">
                          {billFile.name}
                        </p>
                        <p className="mt-0.5 text-stone-500 tabular-nums">
                          {(billFile.size / 1024).toFixed(0)} KB
                        </p>
                        <button
                          type="button"
                          onClick={clearBill}
                          className="btn-secondary mt-2 px-2.5 py-1 text-xs"
                        >
                          Xóa ảnh bill
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {error}
            </p>
          )}
        </div>

        <aside className="h-fit border border-stone-200 bg-white p-5">
          <h2 className="text-base font-semibold text-stone-900">
            Đơn hàng ({items.reduce((s, i) => s + i.quantity, 0)} sản phẩm)
          </h2>

          <ul className="mt-4 divide-y divide-stone-100 text-sm">
            {items.map((item) => (
              <li key={item.product_id} className="flex justify-between gap-3 py-2">
                <span className="text-stone-700">
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0 tabular-nums text-stone-900">
                  {formatVnd(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-stone-200 pt-3 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Tạm tính</dt>
              <dd className="tabular-nums">{formatVnd(subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#722F37]">
                <dt>
                  Ưu đãi {tierInfo.label} (−{Math.round(tierInfo.discountRate * 100)}%)
                </dt>
                <dd className="tabular-nums">−{formatVnd(discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-stone-600">
              <dt>Phí giao hàng</dt>
              <dd className="tabular-nums">
                {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-semibold text-stone-900">
              <dt>Tổng thanh toán</dt>
              <dd className="tabular-nums">{formatVnd(total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary mt-5 w-full py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {submitting ? "Đang xử lý..." : "Xác nhận đặt hàng"}
          </button>
          <p className="mt-3 text-xs text-stone-500">
            Người nhận cần từ đủ 18 tuổi khi nhận hàng.
          </p>
        </aside>
      </form>
    </div>
  );
}
