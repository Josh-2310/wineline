import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-stone-600 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-brand text-xl tracking-wide text-stone-900">Wineline</p>
          <p className="mt-2 leading-relaxed">
            Cửa hàng rượu vang và rượu mạnh tuyển chọn. Thông tin rõ ràng, bảo
            quản chuẩn nhiệt độ, giao hàng cẩn thận.
          </p>
        </div>

        <div>
          <p className="font-medium text-stone-900">Điều hướng</p>
          <ul className="mt-2 space-y-1.5">
            <li>
              <Link href="/menu" className="hover:text-stone-900">
                Menu rượu
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-stone-900">
                Giỏ hàng
              </Link>
            </li>
            <li>
              <Link href="/support" className="hover:text-stone-900">
                Hỗ trợ &amp; FAQ
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-stone-900">
                Quản trị viên
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-medium text-stone-900">Lưu ý pháp lý</p>
          <p className="mt-2 leading-relaxed text-stone-500">
            Chỉ phục vụ khách hàng từ đủ 18 tuổi trở lên. Thưởng thức có trách
            nhiệm — đã uống rượu bia không lái xe.
          </p>
        </div>
      </div>
    </footer>
  );
}
