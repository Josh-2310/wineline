import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createServerSupabase,
  createServiceSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

const BUCKET = "transfer-bills";
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

function detectImageExt(bytes: Uint8Array): { ext: string; mime: string } | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json(
      { error: "Chưa cấu hình Supabase Storage trên server." },
      { status: 503 }
    );
  }

  // Bắt buộc đăng nhập mới được upload ảnh bill
  const authClient = await createServerSupabase();
  const {
    data: { user },
  } = await authClient.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập trước khi tải lên ảnh bill." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu tải lên không hợp lệ." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Vui lòng chọn tệp ảnh bill chuyển khoản." },
      { status: 400 }
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Ảnh bill phải có dung lượng tối đa 5MB." },
      { status: 400 }
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageExt(buffer);
  if (!detected) {
    return NextResponse.json(
      { error: "Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WebP." },
      { status: 400 }
    );
  }

  const now = new Date();
  const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const path = `bills/${user.id}/${ymd}/${randomUUID()}.${detected.ext}`;

  const supabase = createServiceSupabase();
  let uploadResult = await supabase.storage.from(BUCKET).upload(path, buffer, {
    contentType: detected.mime,
    upsert: false,
  });

  if (
    uploadResult.error &&
    /bucket.*not found/i.test(uploadResult.error.message)
  ) {
    await supabase.storage.createBucket(BUCKET, {
      public: false,
      fileSizeLimit: MAX_FILE_BYTES,
      allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
    });
    uploadResult = await supabase.storage.from(BUCKET).upload(path, buffer, {
      contentType: detected.mime,
      upsert: false,
    });
  }

  if (uploadResult.error) {
    return NextResponse.json(
      { error: `Không thể lưu ảnh bill: ${uploadResult.error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ path }, { status: 201 });
}
