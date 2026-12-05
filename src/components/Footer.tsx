import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-rule bg-paper py-16">
      <div className="container grid gap-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="wordmark text-2xl text-ink">Wineline</p>
          <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-2">
            Hầm rượu vang và rượu mạnh lưu kho chuẩn nhiệt độ, ghi rõ vùng trồng
            cùng độ cồn từng chai. Chỉ phục vụ khách từ đủ 18 tuổi trở lên;
            thưởng thức có trách nhiệm, đã uống rượu bia không lái xe.
          </p>
        </div>

        <nav
          aria-label="Liên kết chân trang"
          className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted lg:col-span-5 lg:justify-end"
        >
          <Link href="/menu" className="cellar-link">
            Kệ rượu
          </Link>
          <Link href="/cart" className="cellar-link">
            Giỏ hàng
          </Link>
          <Link href="/support" className="cellar-link">
            Hỗ trợ
          </Link>
          <Link href="/admin" className="cellar-link">
            Quản trị
          </Link>
        </nav>
      </div>
    </footer>
  );
}
