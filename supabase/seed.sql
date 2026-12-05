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
  p.image_url, p.tasting_notes, p.food_pairing, p.storage_guide
from (
  values
    (
      'vang-do',
      'Château Laroque Bordeaux',
      'chateau-laroque-bordeaux',
      'Pháp',
      750, 13.5, 680000, 18,
      'https://sanhruou.com/media/17728/catalog/Ruou-vang-do.jpg',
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
      'https://sanhruou.com/media/27535/catalog/vang-1865-cabernet-sauvignon-goat-edition.jpg',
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
      'https://sanhruou.com/media/27495/catalog/vang-penfolds-bin-407-holiday-by-troye.jpg',
      'Anh đào đỏ chua thanh, mùi đất ẩm và lá hương thảo. Cấu trúc thanh lịch.',
      'Pizza nướng củi, thịt nguội Ý, bò hầm rượu vang.',
      'Phục vụ ngon nhất ở 16°C. Bảo quản tránh rung lắc và nguồn nhiệt.'
    ),
    (
      'vang-do',
      'F Negroamaro San Marzano',
      'f-negroamaro-san-marzano',
      'Ý',
      750, 15.0, 1180000, 15,
      'https://sanhruou.com/media/4058/catalog/F-NegroAmaro.jpg',
      'Mứt mận, anh đào đen, sô-cô-la đắng và gia vị ấm. Đậm đà, tròn vị, hậu vị kéo dài.',
      'Bò bít tết, sườn cừu nướng thảo mộc, phô mai ủ lâu.',
      'Bảo quản nằm ngang 14–16°C. Mở trước 30 phút để rượu bung hương.'
    ),
    (
      'vang-do',
      'Penfolds Koonunga Hill Shiraz Cabernet',
      'penfolds-koonunga-hill-shiraz-cabernet',
      'Úc',
      750, 14.5, 540000, 22,
      'https://sanhruou.com/media/7831/catalog/Penfolds-Koonunga-Hill-Shiraz-Cabernet.jpg',
      'Quả mọng đỏ, tiêu đen, tuyết tùng và chút vani gỗ sồi. Cấu trúc cân đối.',
      'Thịt nướng BBQ, bò lúc lắc, thịt nguội.',
      'Lưu trữ nơi mát 15–18°C, tránh ánh nắng.'
    ),
    (
      'vang-do',
      'Gato Negro Cabernet Sauvignon',
      'gato-negro-cabernet-sauvignon',
      'Chile',
      750, 13.0, 290000, 30,
      'https://sanhruou.com/media/26884/catalog/Gato-Negro-Cabernet-Sauvignon.jpg',
      'Nho đen, mận chín và thoảng vani nhẹ. Dễ uống, phù hợp bữa ăn hằng ngày.',
      'Mì Ý sốt thịt, gà nướng, thịt heo quay.',
      'Bảo quản nơi thoáng mát, dùng ngon ở 16–18°C.'
    ),
    (
      'vang-trang',
      'Cloudy Bay Sauvignon Blanc',
      'cloudy-bay-sauvignon-blanc',
      'New Zealand',
      750, 13.0, 1150000, 12,
      'https://sanhruou.com/media/27311/catalog/vang-1887-sauvignon-blanc.jpg',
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
      'https://sanhruou.com/media/27297/catalog/Vang-Roc-St-Andre-Blanc.jpg',
      'Táo xanh, vỏ chanh vàng, khoáng đá phấn đặc trưng vùng Chablis. Không nặng mùi gỗ.',
      'Tôm nướng bơ tỏi, cá tuyết hấp, gà quay thảo mộc.',
      'Ướp lạnh ở 9–11°C. Tránh để ngăn đá quá lâu.'
    ),
    (
      'vang-trang',
      'Dassai 45 Junmai Daiginjo',
      'dassai-45-junmai-daiginjo',
      'Nhật Bản',
      720, 16.0, 980000, 10,
      'https://sanhruou.com/media/26789/catalog/Dassai-45.jpg',
      'Hương lê trắng, đào chín, hoa trắng thanh khiết, vị êm và ngọt dịu tự nhiên.',
      'Sashimi, sushi, hải sản hấp, đậu hũ non.',
      'Ướp lạnh ở 8–10°C, bảo quản trong ngăn mát tủ lạnh.'
    ),
    (
      'whisky',
      'Glenfiddich 12 Year Old',
      'glenfiddich-12-year-old',
      'Scotland',
      700, 40.0, 1350000, 14,
      'https://sanhruou.com/media/27018/pagebuilder/Glenfiddich-hop-qua-Tet-2027.jpg',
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
      'https://sanhruou.com/media/27488/catalog/Hibiki-Harmony-Hop-qua-Tet-2027.jpg',
      'Mật ong nhẹ, vỏ cam khô, khô gọn và dễ uống. Rất hợp pha Highball cùng soda lạnh.',
      'Gà chiên Karaage, xiên nướng Yakitori, các món chiên giòn.',
      'Đặt đứng nơi khô ráo, tránh nắng. Có thể ướp lạnh ly trước khi pha Highball.'
    ),
    (
      'whisky',
      'Suntory Toki Blended Whisky',
      'suntory-toki-whisky',
      'Nhật Bản',
      700, 43.0, 1120000, 12,
      'https://sanhruou.com/media/27412/catalog/Toki-Suntory-Whisky-hop-qua-Tet-2027.jpg',
      'Táo xanh, húng quế, mật ong và gừng cay nhẹ. Thanh thoát, cân bằng.',
      'Uống cùng đá viên lớn hoặc pha Highball với vỏ chanh vàng.',
      'Đặt đứng nơi thoáng mát, tránh ánh sáng trực tiếp.'
    ),
    (
      'whisky',
      'The Macallan Edition No.2',
      'macallan-edition-no-2',
      'Scotland',
      700, 48.2, 4850000, 5,
      'https://sanhruou.com/media/26575/catalog/Macallan-Edition-No-2.jpg',
      'Gỗ sồi Tây Ban Nha, gừng, trái cây khô, kẹo bơ cứng và gia vị ấm sâu.',
      'Thưởng thức nguyên chất (neat) hoặc thêm 1–2 giọt nước tinh khiết.',
      'Đặt đứng ở nhiệt độ phòng ổn định, tránh nguồn nhiệt.'
    ),
    (
      'gin',
      'Roku Japanese Craft Gin',
      'roku-japanese-craft-gin',
      'Nhật Bản',
      700, 43.0, 790000, 11,
      'https://sanhruou.com/media/26955/catalog/Roku-Gin-Noryo-Tea-Edition.jpg',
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
      'https://sanhruou.com/media/27582/catalog/Choya-Kishu-hop-qua-Tet-2027.jpg',
      'Mơ xanh Nhật Bản ngâm tự nhiên, chua ngọt hài hòa, thơm dịu và êm miệng.',
      'Dùng lạnh nguyên chất, thêm đá viên hoặc pha soda; hợp tráng miệng và món nướng.',
      'Bảo quản mát sau khi mở nắp, dùng ngon nhất trong vòng 30 ngày.'
    ),
    (
      'ruou-trai-cay',
      'Choya Kishu Umeshu',
      'choya-kishu-umeshu',
      'Nhật Bản',
      720, 14.0, 490000, 16,
      'https://sanhruou.com/media/27582/catalog/Choya-Kishu-hop-qua-Tet-2027.jpg',
      'Mơ Nanko vùng Kishu ủ nguyên quả, vị chua thanh mát, hậu ngọt dịu tự nhiên.',
      'Dùng với đá lạnh, pha soda hoặc dùng kèm món nướng Nhật.',
      'Bảo quản nơi mát, giữ lạnh sau khi mở nắp.'
    ),
    (
      'ruou-trai-cay',
      'Sơn Tra Mộc Châu Ủ Lâu',
      'son-tra-moc-chau',
      'Việt Nam',
      500, 14.5, 310000, 0,
      'https://sanhruou.com/media/27452/catalog/Lady-Trieu-Hop-qua-Tet-2027.jpg',
      'Táo mèo rừng ngâm ủ truyền thống, vị chát nhẹ đầu lưỡi, hậu ngọt thanh.',
      'Thịt nướng tảng, lẩu gà nấm, món gỏi chua cay.',
      'Để nơi râm mát, uống ngon hơn khi ướp lạnh nhẹ ở 12°C.'
    ),
    (
      'vang-do',
      '19 Crimes Red Blend',
      '19-crimes-red-blend',
      'Úc',
      750, 13.5, 420000, 25,
      'https://sanhruou.com/media/27483/catalog/vang-penfolds-st-henri-shiraz-hop-qua-tet-2027.jpg',
      'Vani, dâu chín, sô-cô-la sữa và gỗ sồi ngọt dịu. Mềm mượt, dễ uống.',
      'Thịt nướng, xúc xích Đức, burger bò.',
      'Bảo quản nơi mát 15–18°C.'
    ),
    (
      'vang-do',
      'Jacob''s Creek Classic Shiraz',
      'jacobs-creek-classic-shiraz',
      'Úc',
      750, 13.9, 360000, 28,
      'https://sanhruou.com/media/27493/catalog/vang-penfolds-bin-389-holiday-by-troye.jpg',
      'Mận đen, tiêu xay và gỗ sồi nhẹ. Cân bằng, gọn gàng cho bữa tối.',
      'Thịt bò xào, heo quay, phô mai cheddar.',
      'Để nơi thoáng mát, tránh ánh nắng.'
    ),
    (
      'vang-do',
      'Casillero del Diablo Reserva Carmenere',
      'casillero-del-diablo-carmenere',
      'Chile',
      750, 13.5, 410000, 19,
      'https://sanhruou.com/media/27494/catalog/Vang-Penfolds-FWT-585---Holiday-by-Troye.jpg',
      'Ớt chuông nướng, mâm xôi đen, cà phê rang nhẹ. Tannin mềm.',
      'Bò nướng tảng, gà quay tiêu, mì Ý.',
      'Bảo quản nằm ngang ở 15–17°C.'
    ),
    (
      'vang-do',
      'Bordeaux Mouton Cadet Rouge',
      'mouton-cadet-rouge',
      'Pháp',
      750, 13.5, 530000, 16,
      'https://sanhruou.com/media/27490/catalog/penfolds-grange-hop-qua-tet-2027.jpg',
      'Trái cây đỏ chín, gia vị nhẹ và cấu trúc Bordeaux cổ điển.',
      'Vịt áp chảo, thịt nguội, phô mai Brie.',
      'Lưu trữ ở 14–16°C, thở 15 phút trước khi rót.'
    ),
    (
      'vang-do',
      'Torres Sangre de Toro Original',
      'torres-sangre-de-toro',
      'Tây Ban Nha',
      750, 13.5, 440000, 21,
      'https://sanhruou.com/media/27487/catalog/penfolds-rwt-bin-798-hop-qua-tet-2027.jpg',
      'Quả mọng chín, cam thảo và gia vị Địa Trung Hải ấm áp.',
      'Cơm thập cẩm Paella, thịt hầm, xúc xích Chorizo.',
      'Để nơi mát, phục vụ ở 16°C.'
    ),
    (
      'vang-do',
      'Trapiche Oak Cask Malbec',
      'trapiche-oak-cask-malbec',
      'Argentina',
      750, 14.0, 480000, 17,
      'https://sanhruou.com/media/27498/catalog/penfolds-bin-707-hop-qua-tet-2027.jpg',
      'Mận đen, anh đào, khói gỗ sồi và vani béo nhẹ.',
      'Bít tết bò Mỹ, sườn nướng sốt BBQ.',
      'Bảo quản nằm ngang 15°C.'
    ),
    (
      'vang-trang',
      'Oyster Bay Sauvignon Blanc',
      'oyster-bay-sauvignon-blanc',
      'New Zealand',
      750, 13.0, 580000, 18,
      'https://sanhruou.com/media/27147/catalog/De-Stefani-Redentore-Sauvignon.jpg',
      'Chanh dây, chanh tươi, thảo mộc xanh mát và vị chua sảng khoái.',
      'Hàu nướng mỡ hành, tôm hấp, gỏi cuốn.',
      'Ướp lạnh 8–10°C trước khi uống.'
    ),
    (
      'vang-trang',
      'Santa Margherita Pinot Grigio',
      'santa-margherita-pinot-grigio',
      'Ý',
      750, 12.5, 690000, 14,
      'https://sanhruou.com/media/26930/catalog/Vang-Richland-Pinot-Grigio.jpg',
      'Táo vàng, lê tươi và hoa trắng thanh lịch, hậu vị sạch.',
      'Mực hấp, salad cá ngừ, mì Ý hải sản.',
      'Ướp lạnh 8–10°C, đậy kín sau khi mở.'
    ),
    (
      'vang-trang',
      'Kim Crawford Sauvignon Blanc',
      'kim-crawford-sauvignon-blanc',
      'New Zealand',
      750, 13.0, 620000, 15,
      'https://sanhruou.com/media/27304/catalog/Vang-Terre-Allegre-Trebbiano.jpg',
      'Bưởi hồng, ổi chín, chanh dây đậm hương nhiệt đới.',
      'Cua hấp, cá diêu hồng hấp xì dầu, salad.',
      'Giữ lạnh ở 8–10°C.'
    ),
    (
      'vang-trang',
      'Dr. Loosen Riesling Kabinett',
      'dr-loosen-riesling-kabinett',
      'Đức',
      750, 8.5, 590000, 11,
      'https://sanhruou.com/media/27205/catalog/marina-cvetic-trebbiano-riserva.jpg',
      'Táo xanh, đào trắng, độ chua tươi giòn cân bằng vị ngọt thanh nhẹ.',
      'Món Á cay nhẹ, gỏi ngó sen, chả giò.',
      'Ướp lạnh sâu 7–9°C.'
    ),
    (
      'vang-trang',
      'Ozeki Karatamba Honjozo',
      'ozeki-karatamba-honjozo',
      'Nhật Bản',
      720, 15.4, 460000, 13,
      'https://sanhruou.com/media/25203/catalog/Ozeki-Karatamba.jpg',
      'Sake khô sắc nét (dry), vị gạo sạch, hậu vị gọn gàng.',
      'Sashimi cá hồi, đồ nướng muối, lẩu shabu.',
      'Uống lạnh 10°C hoặc hâm ấm nhẹ 40°C.'
    ),
    (
      'whisky',
      'Johnnie Walker Black Label 12YO',
      'johnnie-walker-black-label-12',
      'Scotland',
      700, 40.0, 820000, 26,
      'https://sanhruou.com/media/27169/pagebuilder/Johnnie-Walker-hop-qua-tet-2027-Dinh-Mui.jpg',
      'Khói than bùn nhẹ, vani, kẹo bơ và trái cây sấy.',
      'Thịt bò khô, hạt hạnh nhân rang, dùng với đá viên.',
      'Đặt đứng nơi thoáng mát, tránh nắng.'
    ),
    (
      'whisky',
      'Chivas Regal 12 Year Old',
      'chivas-regal-12-year-old',
      'Scotland',
      700, 40.0, 780000, 22,
      'https://sanhruou.com/media/27279/pagebuilder/Chivas-Tet-2027-Dinh-Mui.jpg',
      'Mật ong rừng, táo chín, vani và hạt phỉ êm mượt.',
      'Thịt nguội, phô mai, các món nướng.',
      'Đặt đứng ở nhiệt độ phòng.'
    ),
    (
      'whisky',
      'Jameson Irish Whiskey',
      'jameson-irish-whiskey',
      'Ireland',
      700, 40.0, 540000, 20,
      'https://sanhruou.com/media/27552/catalog/Dewars-12-Hop-qua-Tet-2027.jpg',
      'Gỗ sồi nhẹ, gia vị ngọt và mật ong mượt mà đặc trưng chưng cất 3 lần.',
      'Pha cùng ginger ale và lát chanh, hoặc uống đá.',
      'Đặt đứng nơi khô ráo.'
    ),
    (
      'whisky',
      'Jack Daniel''s Old No.7',
      'jack-daniels-old-no-7',
      'Mỹ',
      700, 40.0, 650000, 19,
      'https://sanhruou.com/media/27482/catalog/Jim-Beam-Bourbon-Hop-qua-Tet-2027.jpg',
      'Caramel, chuối chín, gỗ sồi cháy và vani đậm đà.',
      'Sườn nướng BBQ, cánh gà chiên, hoặc pha cola lạnh.',
      'Đặt đứng nơi thoáng mát.'
    ),
    (
      'whisky',
      'The Glenlivet 12 Year Old',
      'glenlivet-12-year-old',
      'Scotland',
      700, 40.0, 1290000, 10,
      'https://sanhruou.com/media/27465/catalog/Glenrothes-15-Year-Old.jpg',
      'Dứa chín, hoa mùa hè, mật ong và gỗ sồi thanh thoát.',
      'Cá hồi xông khói, sô-cô-la sữa.',
      'Đặt đứng tránh ánh nắng trực tiếp.'
    ),
    (
      'whisky',
      'Hennessy VSOP Cognac',
      'hennessy-vsop-cognac',
      'Pháp',
      700, 40.0, 1650000, 9,
      'https://sanhruou.com/media/27346/catalog/Hennessy-VSOP-Year-of-the-Goat-2027-Tet.jpg',
      'Vani, đinh hương, quế và nho khô chín mọng trên nền gỗ sồi Pháp.',
      'Sô-cô-la đen, xì gà nhẹ hoặc tráng miệng trái cây.',
      'Đặt đứng ở nhiệt độ phòng ổn định.'
    ),
    (
      'gin',
      'Hendrick''s Gin',
      'hendricks-gin',
      'Scotland',
      700, 41.4, 980000, 14,
      'https://sanhruou.com/media/26973/catalog/Hendricks-Gin-Another.jpg',
      'Hoa hồng Bulgaria, dưa leo tươi mát trên nền bách xù cổ điển.',
      'Pha Gin & Tonic kèm lát dưa leo tươi.',
      'Đặt đứng nơi mát mẻ.'
    ),
    (
      'gin',
      'Bombay Sapphire London Dry Gin',
      'bombay-sapphire-gin',
      'Anh',
      750, 40.0, 520000, 21,
      'https://sanhruou.com/media/25477/catalog/Farmers-Botanical-Reserve-Strength-Gin.jpg',
      '10 loại thảo mộc, vỏ chanh, hạnh nhân và bách xù cân bằng.',
      'Pha Gin & Tonic với lát chanh vàng.',
      'Đặt đứng tránh nắng.'
    ),
    (
      'gin',
      'Tanqueray London Dry Gin',
      'tanqueray-london-dry-gin',
      'Anh',
      750, 43.1, 510000, 17,
      'https://sanhruou.com/media/24379/catalog/Gin-TA.jpg',
      'Bách xù đậm nét, rau mùi, rễ bạch chỉ và cam thảo sắc sảo.',
      'Pha Martini khô hoặc Gin & Tonic.',
      'Đặt đứng nơi khô ráo.'
    ),
    (
      'gin',
      'The Botanist Islay Dry Gin',
      'the-botanist-islay-gin',
      'Scotland',
      700, 46.0, 1150000, 8,
      'https://sanhruou.com/media/25807/catalog/Christian-Drouin-Le-Gin.jpg',
      '22 loại thảo mộc đảo Islay, bạc hà dại, vỏ cam và hoa thạch thảo.',
      'Uống cùng tonic lạnh và lá hương thảo.',
      'Đặt đứng nơi thoáng mát.'
    ),
    (
      'ruou-trai-cay',
      'Umeshu Nakano Kishu',
      'umeshu-nakano-kishu',
      'Nhật Bản',
      720, 14.0, 460000, 15,
      'https://sanhruou.com/media/27582/catalog/Choya-Kishu-hop-qua-Tet-2027.jpg',
      'Mơ chín ủ mật ong nhẹ, hương thơm thanh khiết và vị chua ngọt dễ chịu.',
      'Uống lạnh với đá hoặc pha soda.',
      'Giữ lạnh sau khi mở nắp.'
    ),
    (
      'ruou-trai-cay',
      'Mơ Má Đào Mộc Châu Ủ Chum',
      'mo-ma-dao-moc-chau',
      'Việt Nam',
      500, 14.0, 290000, 24,
      'https://sanhruou.com/media/23892/catalog/Monkey-47-Sloe.jpg',
      'Mơ má đào tươi ngâm đường phèn tự nhiên, thơm dịu, êm nhẹ.',
      'Dùng kèm đồ nướng, lẩu hoặc uống lạnh giải nhiệt.',
      'Để nơi râm mát hoặc ngăn mát.'
    )
) as p(cat_slug, name, slug, origin, volume_ml, abv, price, stock, image_url, tasting_notes, food_pairing, storage_guide)
join public.categories c on c.slug = p.cat_slug
on conflict (slug) do update set
  image_url = coalesce(products.image_url, excluded.image_url);

-- De cap quyen Admin cho tai khoan cua ban sau khi dang ky trong Supabase Auth:
-- update public.profiles set role = 'admin' where email = 'admin@winelite.vn';
