const FAQS = [
  {
    q: "Thời gian và phí giao hàng như thế nào?",
    a: "Nội thành giao trong 2–4 giờ làm việc; ngoại thành và tỉnh khác từ 2–4 ngày làm việc. Phí giao tiêu chuẩn 35.000 ₫, miễn phí cho đơn từ 1.500.000 ₫.",
  },
  {
    q: "Tôi có được kiểm tra hàng trước khi thanh toán không?",
    a: "Có. Bạn có quyền kiểm tra đúng tên sản phẩm, dung tích, tem niêm phong và tình trạng nguyên vẹn của chai trước khi nhận hàng. Không mở nắp chai khi kiểm tra.",
  },
  {
    q: "Chính sách đổi trả áp dụng trong trường hợp nào?",
    a: "WineLine hỗ trợ đổi mới hoặc hoàn tiền trong vòng 48 giờ nếu sản phẩm bị giao nhầm, nứt vỡ do vận chuyển hoặc có lỗi nút bần/rò rỉ. Vui lòng giữ nguyên tình trạng chai và gửi ảnh/video qua kênh hỗ trợ.",
  },
  {
    q: "Tại sao cần xác nhận độ tuổi khi mua hàng?",
    a: "Theo quy định pháp luật hiện hành, sản phẩm đồ uống có cồn chỉ được bán và giao cho người từ đủ 18 tuổi trở lên. Nhân viên giao hàng có thể yêu cầu kiểm tra giấy tờ tùy thân khi cần thiết.",
  },
  {
    q: "Rượu vang mua về nên bảo quản ra sao?",
    a: "Nên đặt chai vang nằm ngang ở nơi mát mẻ (14–18°C), tránh ánh nắng trực tiếp và nguồn nhiệt. Vang trắng nên ướp lạnh 8–10°C trước khi dùng; rượu mạnh như whisky và gin đặt đứng ở nhiệt độ phòng.",
  },
];

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-stone-900">Hỗ trợ khách hàng</h1>
      <p className="mt-1 text-sm text-stone-600">
        Thông tin về giao hàng, kiểm tra hàng, đổi trả và các kênh liên hệ trực tiếp.
      </p>

      <section className="mt-8">
        <h2 className="text-base font-semibold text-stone-900">
          Câu hỏi thường gặp (FAQ)
        </h2>
        <div className="mt-4 divide-y divide-stone-200 border border-stone-200 bg-white">
          {FAQS.map((item) => (
            <details
              key={item.q}
              className="group p-5 transition-colors hover:bg-stone-50/70"
            >
              <summary className="cursor-pointer list-none font-medium text-stone-900">
                <div className="flex items-center justify-between gap-4">
                  <span className="transition-colors group-hover:text-[#722F37]">
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-lg leading-none text-stone-400 transition-transform duration-200 group-open:rotate-45 group-open:text-[#722F37]"
                  >
                    +
                  </span>
                </div>
              </summary>
              <p className="animate-fade-in mt-3 text-sm leading-relaxed text-stone-600">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-10 border border-stone-200 bg-white p-6">
        <h2 className="text-base font-semibold text-stone-900">
          Liên hệ hỗ trợ
        </h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-stone-500">Hotline / Zalo</dt>
            <dd className="mt-1 font-medium text-stone-900 tabular-nums">
              0900 123 456
            </dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Email</dt>
            <dd className="mt-1 font-medium text-stone-900">
              hotro@wineline.vn
            </dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Giờ làm việc</dt>
            <dd className="mt-1 text-stone-700">
              09:00 – 21:00 (Thứ 2 đến Chủ Nhật)
            </dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Địa chỉ cửa hàng</dt>
            <dd className="mt-1 text-stone-700">
              120 Lê Lợi, Quận 1, TP. Hồ Chí Minh
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
