-- Du lieu mau ban dau cho WineLite
-- Chay sau khi chay supabase/schema.sql

insert into public.categories (name, slug, description, sort_order) values
  ('Vang đỏ', 'vang-do', 'Cấu trúc đậm đà, chát mượt, hợp thịt đỏ và phô mai ủ lâu.', 1),
  ('Vang trắng', 'vang-trang', 'Thanh mát, độ chua cân bằng, hợp hải sản và món nhẹ.', 2),
  ('Whisky', 'whisky', 'Ủ thùng gỗ sồi, hậu vị kéo dài, uống nguyên chất hoặc cùng đá lớn.', 3),
  ('Gin', 'gin', 'Hương thảo mộc và bách xù sắc nét, dễ pha Gin & Tonic.', 4),
  ('Rượu trái cây', 'ruou-trai-cay', 'Độ cồn nhẹ, vị trái cây tự nhiên, dễ uống trong bữa tối nhẹ.', 5)
on conflict (slug) do nothing;

insert into public.products (
  category_id, name, slug, origin, volume_ml, abv, price, stock, is_active,
  image_url, tasting_notes, food_pairing, storage_guide
)
select
  c.id, p.name, p.slug, p.origin, p.volume_ml, p.abv, p.price, p.stock, true,
  null, p.tasting_notes, p.food_pairing, p.storage_guide
from (
  values
    (
      'vang-do',
      'Château Laroque Bordeaux',
      'chateau-laroque-bordeaux',
      'Pháp',
      750, 13.5, 680000, 18,
      'Mận chín, anh đào đen, thoảng gỗ sồi và tiêu đen. Tannin mượt, hậu vị khô gọn.',
      'Bò áp chảo, vịt quay, phô mai cứng Comté.',
      'Bảo quản nằm ngang ở 14–16°C, tránh ánh sáng trực tiếp. Thở 20 phút trước khi uống.'
    ),
    (
      'vang-do',
      'Montes Alpha Cabernet Sauvignon',
      'montes-alpha-cabernet',
      'Chile',
      750, 14.0, 590000, 24,
      'Lý chua đen, vani nhẹ, ca cao và thảo mộc khô. Cân bằng tốt, dễ tiếp cận.',
      'Sườn cừu nướng, bò lúc lắc, mì Ý sốt bò bằm.',
      'Để nơi thoáng mát 15–18°C. Sau khi mở nắp đậy kín và dùng trong 3 ngày.'
    ),
    (
      'vang-do',
      'Antinori Villa Chianti Classico',
      'antinori-chianti-classico',
      'Ý',
      750, 13.5, 920000, 4,
      'Anh đào đỏ chua thanh, mùi đất ẩm và lá hương thảo. Cấu trúc thanh lịch.',
      'Pizza nướng củi, thịt nguội Ý, bò hầm rượu vang.',
      'Phục vụ ngon nhất ở 16°C. Bảo quản tránh rung lắc và nguồn nhiệt.'
    ),
    (
      'vang-trang',
      'Cloudy Bay Sauvignon Blanc',
      'cloudy-bay-sauvignon-blanc',
      'New Zealand',
      750, 13.0, 1150000, 12,
      'Chanh dây, bưởi trắng, cỏ tươi và vị khoáng sắc nét. Rất tươi và sạch vị.',
      'Hàu sống, cá hồi áp chảo, salad sốt cam chanh.',
      'Ướp lạnh ở 8–10°C trước khi rót. Bảo quản trong ngăn mát sau khi mở.'
    ),
    (
      'vang-trang',
      'Louis Jadot Chablis',
      'louis-jadot-chablis',
      'Pháp',
      750, 12.5, 890000, 9,
      'Táo xanh, vỏ chanh vàng, khoáng đá phấn đặc trưng vùng Chablis. Không nặng mùi gỗ.',
      'Tôm nướng bơ tỏi, cá tuyết hấp, gà quay thảo mộc.',
      'Ướp lạnh ở 9–11°C. Tránh để ngăn đá quá lâu.'
    ),
    (
      'whisky',
      'Glenfiddich 12 Year Old',
      'glenfiddich-12-year-old',
      'Scotland',
      700, 40.0, 1350000, 14,
      'Lê chín, mạch nha ngọt dịu, gỗ sồi mượt mà và chút kem béo ở hậu vị.',
      'Sô-cô-la đen 70%, hạt óc chó rang, thịt hun khói.',
      'Đặt đứng chai ở nhiệt độ phòng, tránh ánh nắng. Đậy kín nút bần sau khi rót.'
    ),
    (
      'whisky',
      'Suntory Kakubin Whisky',
      'suntory-kakubin',
      'Nhật Bản',
      700, 40.0, 560000, 3,
      'Mật ong nhẹ, vỏ cam khô, khô gọn và dễ uống. Rất hợp pha Highball cùng soda lạnh.',
      'Gà chiên Karaage, xiên nướng Yakitori, các món chiên giòn.',
      'Đặt đứng nơi khô ráo, tránh nắng. Có thể ướp lạnh ly trước khi pha Highball.'
    ),
    (
      'gin',
      'Roku Japanese Craft Gin',
      'roku-japanese-craft-gin',
      'Nhật Bản',
      700, 43.0, 790000, 11,
      'Quả yuzu, hoa anh đào, trà xanh sencha và tiêu sansho cay nhẹ trên nền bách xù.',
      'Pha cùng nước tonic lạnh và lát gừng tươi; hợp sashimi và món cuốn nhẹ.',
      'Đặt đứng ở nơi mát, tránh ánh nắng trực tiếp.'
    ),
    (
      'ruou-trai-cay',
      'Choya Classic Umeshu',
      'choya-classic-umeshu',
      'Nhật Bản',
      720, 15.0, 420000, 20,
      'Mơ xanh Nhật Bản ngâm tự nhiên, chua ngọt hài hòa, thơm dịu và êm miệng.',
      'Dùng lạnh nguyên chất, thêm đá viên hoặc pha soda; hợp tráng miệng và món nướng.',
      'Bảo quản mát sau khi mở nắp, dùng ngon nhất trong vòng 30 ngày.'
    ),
    (
      'ruou-trai-cay',
      'Sơn Tra Mộc Châu Ủ Lâu',
      'son-tra-moc-chau',
      'Việt Nam',
      500, 14.5, 310000, 0,
      'Táo mèo rừng ngâm ủ truyền thống, vị chát nhẹ đầu lưỡi, hậu ngọt thanh.',
      'Thịt nướng tảng, lẩu gà nấm, món gỏi chua cay.',
      'Để nơi râm mát, uống ngon hơn khi ướp lạnh nhẹ ở 12°C.'
    )
) as p(cat_slug, name, slug, origin, volume_ml, abv, price, stock, tasting_notes, food_pairing, storage_guide)
join public.categories c on c.slug = p.cat_slug
on conflict (slug) do nothing;

-- De cap quyen Admin cho tai khoan cua ban sau khi dang ky trong Supabase Auth:
-- update public.profiles set role = 'admin' where email = 'admin@winelite.vn';
