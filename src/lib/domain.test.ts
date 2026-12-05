import test from "node:test";
import assert from "node:assert/strict";
import {
  aggregateRevenue,
  calcCartTotals,
  calcShippingFee,
  canTransitionOrderStatus,
  FREE_SHIPPING_THRESHOLD,
  generateOrderCode,
  slugify,
  STANDARD_SHIPPING_FEE,
  validateCategoryFields,
  validateCheckoutInput,
  validateProductFields,
  validateStrongPassword,
  validateTransferBillPath,
  validateUsername,
  validateVietnamesePhone,
  parsePaginationParams,
  buildPageNumbers,
} from "./domain.ts";

test("shipping fee applies for member below threshold and waives for vip/svip", () => {
  assert.equal(calcShippingFee(0), 0);
  assert.equal(calcShippingFee(500_000, "member"), STANDARD_SHIPPING_FEE);
  assert.equal(calcShippingFee(FREE_SHIPPING_THRESHOLD, "member"), 0);
  assert.equal(calcShippingFee(300_000, "vip"), 0);
  assert.equal(calcShippingFee(300_000, "svip"), 0);
});

test("cart totals apply VIP 5% and SVIP 15% discounts with free shipping", () => {
  const member = calcCartTotals([{ price: 1_000_000, quantity: 1 }], "member");
  assert.deepEqual(member, {
    subtotal: 1_000_000,
    discountAmount: 0,
    shippingFee: STANDARD_SHIPPING_FEE,
    total: 1_035_000,
    count: 1,
  });

  const vip = calcCartTotals([{ price: 1_000_000, quantity: 1 }], "vip");
  assert.deepEqual(vip, {
    subtotal: 1_000_000,
    discountAmount: 50_000,
    shippingFee: 0,
    total: 950_000,
    count: 1,
  });

  const svip = calcCartTotals([{ price: 1_000_000, quantity: 1 }], "svip");
  assert.deepEqual(svip, {
    subtotal: 1_000_000,
    discountAmount: 150_000,
    shippingFee: 0,
    total: 850_000,
    count: 1,
  });
});

test("Vietnamese phone validator accepts valid prefixes and rejects invalid numbers", () => {
  assert.equal(validateVietnamesePhone("0901234567"), null);
  assert.equal(validateVietnamesePhone("038-123-4567"), null);
  assert.equal(validateVietnamesePhone("+84 912 345 678"), null);
  assert.equal(validateVietnamesePhone("0861234567"), null);
  assert.equal(validateVietnamesePhone("0791234567"), null);
  assert.equal(validateVietnamesePhone("0581234567"), null);

  assert.ok(validateVietnamesePhone("0123456789"));
  assert.ok(validateVietnamesePhone("0281234567"));
  assert.ok(validateVietnamesePhone("090123456"));
  assert.ok(validateVietnamesePhone("09012345678"));
  assert.ok(validateVietnamesePhone("abc1234567"));
});

test("username and strong password validators enforce security rules and limits", () => {
  assert.equal(validateUsername("tung_wine01"), null);
  assert.ok(validateUsername("ab"));
  assert.ok(validateUsername("ten co dau"));
  assert.ok(validateUsername("a".repeat(25)));

  assert.equal(validateStrongPassword("Wine@2026"), null);
  assert.ok(validateStrongPassword("Short1!"));
  assert.ok(validateStrongPassword("alllowercase1!"));
  assert.ok(validateStrongPassword("ALLUPPERCASE1!"));
  assert.ok(validateStrongPassword("NoSpecialChar1"));
  assert.ok(validateStrongPassword("NoDigitChar!"));
});

test("order code matches WL-YYYYMMDD-XXXX format", () => {
  const code = generateOrderCode(new Date("2026-11-30T10:00:00Z"));
  assert.match(code, /^WL-20261130-\d{4}$/);
});

test("slugify handles Vietnamese characters", () => {
  assert.equal(slugify("Rượu Vang Đỏ Đà Lạt 750ml"), "ruou-vang-do-da-lat-750ml");
});

test("order status transitions enforce workflow boundaries", () => {
  assert.equal(canTransitionOrderStatus("pending", "confirmed"), true);
  assert.equal(canTransitionOrderStatus("pending", "completed"), false);
  assert.equal(canTransitionOrderStatus("completed", "cancelled"), false);
  assert.equal(canTransitionOrderStatus("cancelled", "pending"), false);
});

test("checkout validation catches invalid inputs, char limits, and accepts valid payload", () => {
  assert.ok(validateCheckoutInput({ customer_name: "A" }));
  assert.ok(
    validateCheckoutInput({
      customer_name: "Nguyen Van A",
      customer_phone: "0901234567",
      shipping_address: "12 Nguyen Hue, Quan 1, TP.HCM",
      note: "x".repeat(201),
      payment_method: "cod",
      items: [{ product_id: "p1", quantity: 1 }],
    })
  );
  assert.equal(
    validateCheckoutInput({
      customer_name: "Nguyen Van A",
      customer_phone: "0901234567",
      shipping_address: "12 Nguyen Hue, Quan 1, TP.HCM",
      payment_method: "bank_transfer",
      items: [{ product_id: "p1", quantity: 2 }],
    }),
    null
  );
});

test("product and category field validators enforce bounds and character limits", () => {
  const bad = validateProductFields({
    name: "A",
    category_id: "",
    origin: "",
    volume_ml: 10,
    abv: 120,
    price: 500,
    stock: -1,
    image_url: "ftp://bad.example/img.png",
    tasting_notes: "a".repeat(501),
  });
  assert.ok(bad.name);
  assert.ok(bad.category_id);
  assert.ok(bad.origin);
  assert.ok(bad.volume_ml);
  assert.ok(bad.abv);
  assert.ok(bad.price);
  assert.ok(bad.stock);
  assert.ok(bad.image_url);
  assert.ok(bad.tasting_notes);

  const ok = validateProductFields({
    name: "Bordeaux Reserve",
    category_id: "cat-1",
    origin: "Pháp",
    volume_ml: 750,
    abv: 13.5,
    price: 680_000,
    stock: 10,
    image_url: "https://example.com/wine.jpg",
  });
  assert.equal(Object.keys(ok).length, 0);

  assert.ok(validateCategoryFields({ name: "A" }).name);
  assert.equal(
    Object.keys(validateCategoryFields({ name: "Vang hồng", sort_order: 5 })).length,
    0
  );
});

test("transfer bill path validator accepts storage paths and rejects arbitrary URLs", () => {
  assert.equal(
    validateTransferBillPath("bills/20261202/550e8400-e29b-41d4-a716-446655440000.jpg"),
    null
  );
  assert.equal(validateTransferBillPath(null), null);
  assert.ok(validateTransferBillPath("https://evil.example/bill.jpg"));
  assert.ok(validateTransferBillPath("../secret.png"));
});

test("aggregateRevenue includes only completed orders grouped by day or month", () => {
  const sample = [
    { created_at: "2026-11-28T09:00:00Z", total: 600_000, status: "completed" as const },
    { created_at: "2026-11-28T15:00:00Z", total: 400_000, status: "completed" as const },
    { created_at: "2026-11-29T10:00:00Z", total: 900_000, status: "pending" as const },
    { created_at: "2026-10-12T10:00:00Z", total: 1_500_000, status: "completed" as const },
  ];

  assert.deepEqual(aggregateRevenue(sample, "day"), [
    { period: "2026-11-28", orderCount: 2, revenue: 1_000_000 },
    { period: "2026-10-12", orderCount: 1, revenue: 1_500_000 },
  ]);

  assert.deepEqual(aggregateRevenue(sample, "month"), [
    { period: "2026-11", orderCount: 2, revenue: 1_000_000 },
    { period: "2026-10", orderCount: 1, revenue: 1_500_000 },
  ]);
});

test("pagination helpers clamp offset/limit and build compact page numbers", () => {
  assert.deepEqual(parsePaginationParams(null, null, 10, 50), {
    offset: 0,
    limit: 10,
  });
  assert.deepEqual(parsePaginationParams("-5", "999", 10, 50), {
    offset: 0,
    limit: 50,
  });
  assert.deepEqual(parsePaginationParams("20", "12", 10, 50), {
    offset: 20,
    limit: 12,
  });

  assert.deepEqual(buildPageNumbers(1, 4), [1, 2, 3, 4]);
  assert.deepEqual(buildPageNumbers(5, 10), [
    1,
    "ellipsis",
    4,
    5,
    6,
    "ellipsis",
    10,
  ]);
});
