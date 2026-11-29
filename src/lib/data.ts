import { createServerSupabase, isSupabaseConfigured } from "./supabase/server";
import type { Category, Product } from "@/types";

// shortcut: static demo catalog when Supabase env vars are unset; remove once connected to production DB
const DEMO_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Vang đỏ", slug: "vang-do", description: "Cấu trúc đậm đà, chát mượt, hợp thịt đỏ và phô mai ủ lâu.", sort_order: 1 },
  { id: "cat-2", name: "Vang trắng", slug: "vang-trang", description: "Thanh mát, độ chua cân bằng, hợp hải sản và món nhẹ.", sort_order: 2 },
  { id: "cat-3", name: "Whisky", slug: "whisky", description: "Ủ thùng gỗ sồi, hậu vị kéo dài, uống nguyên chất hoặc cùng đá lớn.", sort_order: 3 },
  { id: "cat-4", name: "Gin", slug: "gin", description: "Hương thảo mộc và bách xù sắc nét, dễ pha Gin & Tonic.", sort_order: 4 },
  { id: "cat-5", name: "Rượu trái cây", slug: "ruou-trai-cay", description: "Độ cồn nhẹ, vị trái cây tự nhiên, dễ uống trong bữa tối nhẹ.", sort_order: 5 },
];

const DEMO_PRODUCTS: Product[] = [
  {
    id: "prod-1", category_id: "cat-1", name: "Château Laroque Bordeaux", slug: "chateau-laroque-bordeaux",
    origin: "Pháp", volume_ml: 750, abv: 13.5, price: 680000, stock: 18, is_active: true, image_url: null,
    tasting_notes: "Mận chín, anh đào đen, thoảng gỗ sồi và tiêu đen. Tannin mượt, hậu vị khô gọn.",
    food_pairing: "Bò áp chảo, vịt quay, phô mai cứng Comté.",
    storage_guide: "Bảo quản nằm ngang ở 14–16°C, tránh ánh sáng trực tiếp. Thở 20 phút trước khi uống.",
    category: { id: "cat-1", name: "Vang đỏ", slug: "vang-do" },
  },
  {
    id: "prod-2", category_id: "cat-1", name: "Montes Alpha Cabernet Sauvignon", slug: "montes-alpha-cabernet",
    origin: "Chile", volume_ml: 750, abv: 14.0, price: 590000, stock: 24, is_active: true, image_url: null,
    tasting_notes: "Lý chua đen, vani nhẹ, ca cao và thảo mộc khô. Cân bằng tốt, dễ tiếp cận.",
    food_pairing: "Sườn cừu nướng, bò lúc lắc, mì Ý sốt bò bằm.",
    storage_guide: "Để nơi thoáng mát 15–18°C. Sau khi mở nắp đậy kín và dùng trong 3 ngày.",
    category: { id: "cat-1", name: "Vang đỏ", slug: "vang-do" },
  },
  {
    id: "prod-3", category_id: "cat-1", name: "Antinori Villa Chianti Classico", slug: "antinori-chianti-classico",
    origin: "Ý", volume_ml: 750, abv: 13.5, price: 920000, stock: 4, is_active: true, image_url: null,
    tasting_notes: "Anh đào đỏ chua thanh, mùi đất ẩm và lá hương thảo. Cấu trúc thanh lịch.",
    food_pairing: "Pizza nướng củi, thịt nguội Ý, bò hầm rượu vang.",
    storage_guide: "Phục vụ ngon nhất ở 16°C. Bảo quản tránh rung lắc và nguồn nhiệt.",
    category: { id: "cat-1", name: "Vang đỏ", slug: "vang-do" },
  },
  {
    id: "prod-4", category_id: "cat-2", name: "Cloudy Bay Sauvignon Blanc", slug: "cloudy-bay-sauvignon-blanc",
    origin: "New Zealand", volume_ml: 750, abv: 13.0, price: 1150000, stock: 12, is_active: true, image_url: null,
    tasting_notes: "Chanh dây, bưởi trắng, cỏ tươi và vị khoáng sắc nét. Rất tươi và sạch vị.",
    food_pairing: "Hàu sống, cá hồi áp chảo, salad sốt cam chanh.",
    storage_guide: "Ướp lạnh ở 8–10°C trước khi rót. Bảo quản trong ngăn mát sau khi mở.",
    category: { id: "cat-2", name: "Vang trắng", slug: "vang-trang" },
  },
  {
    id: "prod-5", category_id: "cat-2", name: "Louis Jadot Chablis", slug: "louis-jadot-chablis",
    origin: "Pháp", volume_ml: 750, abv: 12.5, price: 890000, stock: 9, is_active: true, image_url: null,
    tasting_notes: "Táo xanh, vỏ chanh vàng, khoáng đá phấn đặc trưng vùng Chablis.",
    food_pairing: "Tôm nướng bơ tỏi, cá tuyết hấp, gà quay thảo mộc.",
    storage_guide: "Ướp lạnh ở 9–11°C. Tránh để ngăn đá quá lâu.",
    category: { id: "cat-2", name: "Vang trắng", slug: "vang-trang" },
  },
  {
    id: "prod-6", category_id: "cat-3", name: "Glenfiddich 12 Year Old", slug: "glenfiddich-12-year-old",
    origin: "Scotland", volume_ml: 700, abv: 40.0, price: 1350000, stock: 14, is_active: true, image_url: null,
    tasting_notes: "Lê chín, mạch nha ngọt dịu, gỗ sồi mượt mà và chút kem béo ở hậu vị.",
    food_pairing: "Sô-cô-la đen 70%, hạt óc chó rang, thịt hun khói.",
    storage_guide: "Đặt đứng chai ở nhiệt độ phòng, tránh ánh nắng. Đậy kín nút bần sau khi rót.",
    category: { id: "cat-3", name: "Whisky", slug: "whisky" },
  },
  {
    id: "prod-7", category_id: "cat-3", name: "Suntory Kakubin Whisky", slug: "suntory-kakubin",
    origin: "Nhật Bản", volume_ml: 700, abv: 40.0, price: 560000, stock: 3, is_active: true, image_url: null,
    tasting_notes: "Mật ong nhẹ, vỏ cam khô, khô gọn và dễ uống. Rất hợp pha Highball cùng soda lạnh.",
    food_pairing: "Gà chiên Karaage, xiên nướng Yakitori, các món chiên giòn.",
    storage_guide: "Đặt đứng nơi khô ráo, tránh nắng.",
    category: { id: "cat-3", name: "Whisky", slug: "whisky" },
  },
  {
    id: "prod-8", category_id: "cat-4", name: "Roku Japanese Craft Gin", slug: "roku-japanese-craft-gin",
    origin: "Nhật Bản", volume_ml: 700, abv: 43.0, price: 790000, stock: 11, is_active: true, image_url: null,
    tasting_notes: "Quả yuzu, hoa anh đào, trà xanh sencha và tiêu sansho cay nhẹ trên nền bách xù.",
    food_pairing: "Pha cùng nước tonic lạnh và lát gừng tươi; hợp sashimi và món cuốn nhẹ.",
    storage_guide: "Đặt đứng ở nơi mát, tránh ánh nắng trực tiếp.",
    category: { id: "cat-4", name: "Gin", slug: "gin" },
  },
  {
    id: "prod-9", category_id: "cat-5", name: "Choya Classic Umeshu", slug: "choya-classic-umeshu",
    origin: "Nhật Bản", volume_ml: 720, abv: 15.0, price: 420000, stock: 20, is_active: true, image_url: null,
    tasting_notes: "Mơ xanh Nhật Bản ngâm tự nhiên, chua ngọt hài hòa, thơm dịu và êm miệng.",
    food_pairing: "Dùng lạnh nguyên chất, thêm đá viên hoặc pha soda; hợp tráng miệng và món nướng.",
    storage_guide: "Bảo quản mát sau khi mở nắp, dùng ngon nhất trong vòng 30 ngày.",
    category: { id: "cat-5", name: "Rượu trái cây", slug: "ruou-trai-cay" },
  },
  {
    id: "prod-10", category_id: "cat-5", name: "Sơn Tra Mộc Châu Ủ Lâu", slug: "son-tra-moc-chau",
    origin: "Việt Nam", volume_ml: 500, abv: 14.5, price: 310000, stock: 0, is_active: true, image_url: null,
    tasting_notes: "Táo mèo rừng ngâm ủ truyền thống, vị chát nhẹ đầu lưỡi, hậu ngọt thanh.",
    food_pairing: "Thịt nướng tảng, lẩu gà nấm, món gỏi chua cay.",
    storage_guide: "Để nơi râm mát, uống ngon hơn khi ướp lạnh nhẹ ở 12°C.",
    category: { id: "cat-5", name: "Rượu trái cây", slug: "ruou-trai-cay" },
  },
];

export interface ProductFilter {
  category?: string;
  origin?: string;
  minPrice?: number;
  maxPrice?: number;
  q?: string;
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return DEMO_CATEGORIES;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || !data) return [];
  return data as Category[];
}

export async function getProducts(filter: ProductFilter = {}): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_PRODUCTS.filter((p) => {
      if (!p.is_active) return false;
      if (filter.category && p.category?.slug !== filter.category) return false;
      if (filter.origin && p.origin !== filter.origin) return false;
      if (filter.minPrice !== undefined && p.price < filter.minPrice) return false;
      if (filter.maxPrice !== undefined && p.price > filter.maxPrice) return false;
      if (filter.q && !p.name.toLowerCase().includes(filter.q.toLowerCase())) return false;
      return true;
    });
  }

  const supabase = await createServerSupabase();
  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (filter.origin) query = query.eq("origin", filter.origin);
  if (filter.minPrice !== undefined) query = query.gte("price", filter.minPrice);
  if (filter.maxPrice !== undefined) query = query.lte("price", filter.maxPrice);
  if (filter.q) query = query.ilike("name", `%${filter.q}%`);

  const { data, error } = await query;
  if (error || !data) return [];

  const products = (data as Product[]).map((p) => ({
    ...p,
    abv: Number(p.abv),
  }));

  if (filter.category) {
    return products.filter((p) => p.category?.slug === filter.category);
  }
  return products;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) {
    return DEMO_PRODUCTS.find((p) => p.slug === slug && p.is_active) ?? null;
  }

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (error || !data) return null;
  return { ...(data as Product), abv: Number(data.abv) };
}

export async function getRelatedProducts(
  categoryId: string,
  excludeProductId: string
): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_PRODUCTS.filter(
      (p) => p.is_active && p.category_id === categoryId && p.id !== excludeProductId
    ).slice(0, 4);
  }

  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .neq("id", excludeProductId)
    .limit(4);

  return ((data ?? []) as Product[]).map((p) => ({ ...p, abv: Number(p.abv) }));
}

export async function getOrigins(): Promise<string[]> {
  if (!isSupabaseConfigured()) {
    return Array.from(new Set(DEMO_PRODUCTS.map((p) => p.origin))).sort();
  }
  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("products")
    .select("origin")
    .eq("is_active", true);
  return Array.from(new Set((data ?? []).map((r) => r.origin as string))).sort();
}
