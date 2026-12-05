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
  const bankOwner =
    process.env.NEXT_PUBLIC_BANK_OWNER ?? "CONG TY TNHH WINELINE";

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
      setBillError("Ảnh biên lai vượt quá 5MB. Vui lòng chọn ảnh nhỏ hơn.");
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
            uploadBody.error ?? "Không thể tải ảnh biên lai chuyển khoản."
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
      <div className="container py-12 lg:py-16">
        <div className="well grained mx-auto max-w-2xl p-8 sm:p-12">
          <h1 className="text-3xl text-ink sm:text-4xl">Đặt hàng thành công</h1>
          <p className="mt-3 text-base text-ink-2">
            Mã đơn hàng của bạn:{" "}
            <strong className="font-semibold text-ink tabular-nums">
              {confirmed.order_code}
            </strong>
            . Wineline sẽ gọi xác nhận trong giờ mở cửa.
          </p>

          <dl className="mt-8 space-y-3 border-y border-rule py-5 text-sm">
            <div className="flex justify-between text-ink-2">
              <dt>Tạm tính</dt>
              <dd className="tabular-nums text-ink">
                {formatVnd(confirmed.subtotal)}
              </dd>
            </div>
            {confirmed.discount_amount > 0 && (
              <div className="flex justify-between text-ink-2">
                <dt>Ưu đãi thành viên</dt>
                <dd className="price-figure text-base">
                  −{formatVnd(confirmed.discount_amount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-ink-2">
              <dt>Phí giao hàng</dt>
              <dd className="tabular-nums text-ink">
                {confirmed.shipping_fee === 0
                  ? "Miễn phí"
                  : formatVnd(confirmed.shipping_fee)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <dt className="text-base font-medium text-ink">Tổng thanh toán</dt>
              <dd className="price-figure text-2xl">
                {formatVnd(confirmed.total)}
              </dd>
            </div>
          </dl>

          {confirmed.payment_method === "bank_transfer" && (
            <div className="well-lifted mt-6 space-y-1.5 p-5 text-sm text-ink-2">
              <p className="font-medium text-ink">Thông tin chuyển khoản</p>
              <p>Ngân hàng: {bankName}</p>
              <p className="tabular-nums">Số tài khoản: {bankAccount}</p>
              <p>Chủ tài khoản: {bankOwner}</p>
              <p className="pt-1 font-medium text-ink">
                Nội dung chuyển khoản: {confirmed.order_code}
              </p>
              {confirmed.has_bill && (
                <p className="pt-2 text-xs text-ink">
                  Đã đính kèm ảnh biên lai chuyển khoản để quản trị viên đối
                  soát.
                </p>
              )}
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/account" className="btn-primary">
              Xem lịch sử đơn hàng
            </Link>
            <Link href="/menu" className="btn-secondary">
              Tiếp tục xem kệ rượu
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
        className="container py-12 lg:py-16"
      >
        <div className="skeleton h-10 w-48" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="well space-y-4 p-6 lg:col-span-8">
            <div className="skeleton h-6 w-52" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-11 w-full" />
            <div className="skeleton h-24 w-full" />
          </div>
          <div className="well space-y-3 p-6 lg:col-span-4">
            <div className="skeleton h-6 w-40" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton mt-4 h-12 w-full rounded-pill" />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-12 lg:py-16">
        <div className="well p-12 text-center">
          <p className="text-base text-ink-2">
            Chưa có chai rượu nào trong giỏ hàng để thanh toán.
          </p>
          <Link href="/menu" className="btn-primary mt-6">
            Quay lại kệ rượu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-12 lg:py-16">
      <div className="border-b border-rule pb-8">
        <h1 className="text-ink">Thanh toán</h1>
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-10 grid gap-10 lg:grid-cols-12"
      >
        <div className="well space-y-8 p-6 sm:p-8 lg:col-span-8">
          <div>
            <h2 className="text-2xl text-ink">Thông tin người nhận</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-sm font-medium text-ink-2"
                >
                  Họ và tên * ({customerName.length}/{INPUT_LIMITS.fullNameMax})
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  autoComplete="name"
                  maxLength={INPUT_LIMITS.fullNameMax}
                  aria-invalid={Boolean(fieldErrors.customer_name) || undefined}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setFieldErrors((p) => ({ ...p, customer_name: undefined }));
                  }}
                  placeholder="Nguyễn Văn A"
                  className={`field mt-2 text-sm ${
                    fieldErrors.customer_name ? "field-error" : ""
                  }`}
                />
                {fieldErrors.customer_name && (
                  <p className="field-help field-help-error">
                    {fieldErrors.customer_name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-sm font-medium text-ink-2"
                >
                  Số điện thoại Việt Nam * ({customerPhone.length}/
                  {INPUT_LIMITS.phoneMax})
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={INPUT_LIMITS.phoneMax}
                  aria-invalid={Boolean(fieldErrors.customer_phone) || undefined}
                  value={customerPhone}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    setFieldErrors((p) => ({ ...p, customer_phone: undefined }));
                  }}
                  placeholder="0901234567 hoặc +84901234567"
                  className={`field mt-2 text-sm ${
                    fieldErrors.customer_phone ? "field-error" : ""
                  }`}
                />
                {fieldErrors.customer_phone && (
                  <p className="field-help field-help-error">
                    {fieldErrors.customer_phone}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="checkout-address"
                className="block text-sm font-medium text-ink-2"
              >
                Địa chỉ giao hàng * ({shippingAddress.length}/
                {INPUT_LIMITS.addressMax})
              </label>
              <input
                id="checkout-address"
                type="text"
                autoComplete="street-address"
                maxLength={INPUT_LIMITS.addressMax}
                aria-invalid={
                  Boolean(fieldErrors.shipping_address) || undefined
                }
                value={shippingAddress}
                onChange={(e) => {
                  setShippingAddress(e.target.value);
                  setFieldErrors((p) => ({ ...p, shipping_address: undefined }));
                }}
                placeholder="Số nhà, đường, phường hoặc xã, quận hoặc huyện, tỉnh thành"
                className={`field mt-2 text-sm ${
                  fieldErrors.shipping_address ? "field-error" : ""
                }`}
              />
              {fieldErrors.shipping_address && (
                <p className="field-help field-help-error">
                  {fieldErrors.shipping_address}
                </p>
              )}
            </div>

            <div className="mt-5">
              <label
                htmlFor="checkout-note"
                className="block text-sm font-medium text-ink-2"
              >
                Ghi chú giao hàng (tùy chọn, {note.length}/
                {INPUT_LIMITS.noteMax})
              </label>
              <textarea
                id="checkout-note"
                rows={3}
                maxLength={INPUT_LIMITS.noteMax}
                aria-invalid={Boolean(fieldErrors.note) || undefined}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setFieldErrors((p) => ({ ...p, note: undefined }));
                }}
                placeholder="Ví dụ: giao giờ hành chính, gọi trước 15 phút…"
                className={`field mt-2 py-2.5 text-sm ${
                  fieldErrors.note ? "field-error" : ""
                }`}
              />
              {fieldErrors.note && (
                <p className="field-help field-help-error">
                  {fieldErrors.note}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-rule pt-6">
            <h2 className="text-2xl text-ink">Phương thức thanh toán</h2>
            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-card p-4 transition-colors duration-150 ${
                  paymentMethod === "cod"
                    ? "bg-paper-3"
                    : "bg-paper hover:bg-paper-3"
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 h-4 w-4 accent-accent"
                />
                <div className="text-sm">
                  <p className="font-medium text-ink">
                    Thanh toán khi nhận hàng (COD)
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Kiểm tra ngoại quan chai rượu và thanh toán trực tiếp khi
                    nhận.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-card p-4 transition-colors duration-150 ${
                  paymentMethod === "bank_transfer"
                    ? "bg-paper-3"
                    : "bg-paper hover:bg-paper-3"
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="bank_transfer"
                  checked={paymentMethod === "bank_transfer"}
                  onChange={() => setPaymentMethod("bank_transfer")}
                  className="mt-1 h-4 w-4 accent-accent"
                />
                <div className="text-sm">
                  <p className="font-medium text-ink">
                    Chuyển khoản ngân hàng
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Chuyển khoản và đính kèm ảnh chụp biên lai để đối soát nhanh.
                  </p>
                </div>
              </label>
            </div>

            {paymentMethod === "bank_transfer" && (
              <div className="well-lifted mt-5 space-y-4 p-5 text-sm text-ink-2">
                <div>
                  <p className="font-medium text-ink">
                    Tài khoản nhận chuyển khoản
                  </p>
                  <p className="mt-1">
                    {bankName}, số tài khoản:{" "}
                    <strong className="font-semibold text-ink tabular-nums">
                      {bankAccount}
                    </strong>{" "}
                    ({bankOwner})
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Số tiền cần chuyển:{" "}
                    <strong className="font-semibold text-ink tabular-nums">
                      {formatVnd(total)}
                    </strong>{" "}
                    (ghi nội dung là số điện thoại người nhận).
                  </p>
                </div>

                <div className="border-t border-rule pt-4">
                  <label
                    htmlFor="transfer-bill-input"
                    className="block text-sm font-medium text-ink"
                  >
                    Tải ảnh biên lai chuyển khoản (JPG, PNG hoặc WebP, tối đa
                    5MB)
                  </label>
                  <input
                    id="transfer-bill-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleBillSelect}
                    className="mt-2 block w-full text-xs text-muted file:mr-3 file:cursor-pointer file:rounded-pill file:border file:border-ink-2 file:bg-paper file:px-4 file:py-2 file:text-xs file:font-medium file:text-ink hover:file:bg-paper-2"
                  />

                  {billError && (
                    <p className="field-help field-help-error">{billError}</p>
                  )}

                  {billPreview && billFile && (
                    <div className="mt-4 flex items-start gap-4 rounded-card bg-paper p-4">
                      <img
                        src={billPreview}
                        alt="Xem trước ảnh biên lai chuyển khoản"
                        className="photo-ring h-24 w-24 shrink-0 rounded-card bg-paper-2 object-contain"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-ink">
                          {billFile.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted tabular-nums">
                          {(billFile.size / 1024).toFixed(0)} KB
                        </p>
                        <button
                          type="button"
                          onClick={clearBill}
                          className="btn-secondary btn-compact mt-3"
                        >
                          Xóa ảnh biên lai
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-card bg-error-surface px-4 py-3 text-sm text-error">
              {error}
            </p>
          )}
        </div>

        <aside className="well grained h-fit p-6 sm:p-8 lg:col-span-4">
          <h2 className="text-2xl text-ink">
            Đơn hàng ({items.reduce((s, i) => s + i.quantity, 0)} chai)
          </h2>

          <ul className="mt-5 divide-y divide-rule text-sm">
            {items.map((item) => (
              <li
                key={item.product_id}
                className="flex justify-between gap-3 py-3"
              >
                <span className="text-ink-2">
                  {item.name} × {item.quantity}
                </span>
                <span className="shrink-0 tabular-nums text-ink">
                  {formatVnd(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-3 border-t border-rule pt-4 text-sm">
            <div className="flex justify-between text-ink-2">
              <dt>Tạm tính</dt>
              <dd className="tabular-nums text-ink">{formatVnd(subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-ink-2">
                <dt>
                  Ưu đãi {tierInfo.label} (giảm{" "}
                  {Math.round(tierInfo.discountRate * 100)}%)
                </dt>
                <dd className="price-figure text-base">
                  −{formatVnd(discountAmount)}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-ink-2">
              <dt>Phí giao hàng</dt>
              <dd className="tabular-nums text-ink">
                {shippingFee === 0 ? "Miễn phí" : formatVnd(shippingFee)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-rule pt-4">
              <dt className="text-base font-medium text-ink">
                Tổng thanh toán
              </dt>
              <dd className="price-figure text-2xl">{formatVnd(total)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="btn-primary mt-6 w-full"
          >
            {submitting ? "Đang xử lý…" : "Xác nhận đặt hàng"}
          </button>
          <p className="mt-4 text-xs text-muted">
            Người nhận cần từ đủ 18 tuổi khi nhận hàng.
          </p>
        </aside>
      </form>
    </div>
  );
}
