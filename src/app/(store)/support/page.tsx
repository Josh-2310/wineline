const FAQS = [
  {
    q: "Thời gian và phí giao hàng như thế nào?",
    a: "Nội thành giao trong 2 đến 4 giờ làm việc; ngoại thành và tỉnh khác từ 2 đến 4 ngày làm việc. Phí giao tiêu chuẩn 35.000 ₫, miễn phí cho đơn từ 1.500.000 ₫.",
  },
  {
    q: "Tôi có được kiểm tra hàng trước khi thanh toán không?",
    a: "Có. Bạn có quyền kiểm tra đúng tên sản phẩm, dung tích, tem niêm phong và tình trạng nguyên vẹn của chai trước khi nhận hàng. Không mở nắp chai khi kiểm tra.",
  },
  {
    q: "Chính sách đổi trả áp dụng trong trường hợp nào?",
    a: "Wineline hỗ trợ đổi mới hoặc hoàn tiền trong vòng 48 giờ nếu sản phẩm bị giao nhầm, nứt vỡ do vận chuyển hoặc có lỗi nút bần và rò rỉ. Vui lòng giữ nguyên tình trạng chai và gửi ảnh hoặc video qua kênh hỗ trợ.",
  },
  {
    q: "Tại sao cần xác nhận độ tuổi khi mua hàng?",
    a: "Theo quy định pháp luật hiện hành, sản phẩm đồ uống có cồn chỉ được bán và giao cho người từ đủ 18 tuổi trở lên. Nhân viên giao hàng có thể yêu cầu kiểm tra giấy tờ tùy thân khi cần thiết.",
  },
  {
    q: "Rượu vang mua về nên bảo quản ra sao?",
    a: "Nên đặt chai vang nằm ngang ở nơi mát mẻ (14 đến 18°C), tránh ánh nắng trực tiếp và nguồn nhiệt. Vang trắng nên ướp lạnh 8 đến 10°C trước khi dùng; rượu mạnh như whisky và gin đặt đứng ở nhiệt độ phòng.",
  },
];

export default function SupportPage() {
  return (
    <div className="container py-12 lg:py-16">
      <div className="border-b border-rule pb-8">
        <h1 className="text-ink">Hỗ trợ khách hàng</h1>
        <p className="lead mt-3 text-ink-2">
          Giao nhận, kiểm tra chai rượu, đổi trả trong 48 giờ và kênh liên hệ trực tiếp.
        </p>
      </div>

      <section className="mt-14 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-3xl text-ink">Câu hỏi thường gặp</h2>
          <p className="mt-3 text-base text-ink-2">
            Những lưu ý khi nhận hàng, bảo quản rượu vang tại nhà và chính sách đổi mới.
          </p>
        </div>

        <div className="divide-y divide-rule border-y border-rule lg:col-span-8">
          {FAQS.map((item) => (
            <details key={item.q} className="group py-6">
              <summary className="cursor-pointer list-none text-lg font-medium text-ink">
                <div className="flex items-center justify-between gap-4">
                  <span className="decoration-accent decoration-1 underline-offset-4 group-hover:underline">
                    {item.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block text-xl leading-none text-muted transition-transform duration-200 group-open:rotate-45 group-open:text-ink"
                  >
                    +
                  </span>
                </div>
              </summary>
              <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-ink-2">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <div className="well grained grid gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <h2 className="text-3xl text-ink">Liên hệ trực tiếp</h2>
            <p className="mt-3 text-base text-ink-2">
              Gọi điện hoặc nhắn Zalo để kiểm tra nhanh tình trạng chai rượu trên kệ.
            </p>
          </div>

          <dl className="grid gap-8 text-base sm:grid-cols-2 lg:col-span-8">
            <div>
              <dt className="text-sm font-medium text-muted">Hotline và Zalo</dt>
              <dd className="figure-display mt-1.5 text-2xl text-ink">
                0900 123 456
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted">Email</dt>
              <dd className="mt-1.5 font-medium text-ink">hotro@wineline.vn</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted">Giờ mở cửa</dt>
              <dd className="mt-1.5 text-ink-2 tabular-nums">
                09:00 đến 21:00 (Thứ Hai đến Chủ Nhật)
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-muted">Địa chỉ hầm rượu</dt>
              <dd className="mt-1.5 text-ink-2">
                120 Lê Lợi, Quận 1, TP. Hồ Chí Minh
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
