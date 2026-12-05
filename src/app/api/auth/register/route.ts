import { NextResponse } from "next/server";
import {
  validateEmail,
  validateFullName,
  validateStrongPassword,
  validateUsername,
} from "@/lib/domain";
import {
  createServerSupabase,
  createServiceSupabase,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Chưa cấu hình biến môi trường Supabase." },
      { status: 503 }
    );
  }

  let body: {
    full_name?: string;
    username?: string;
    email?: string;
    password?: string;
    confirm_password?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu đăng ký không hợp lệ." },
      { status: 400 }
    );
  }

  const fullName = String(body.full_name ?? "").trim();
  const username = String(body.username ?? "").trim().toLowerCase();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const confirmPassword = String(body.confirm_password ?? "");

  const fieldErrors: {
    full_name?: string;
    username?: string;
    email?: string;
    password?: string;
    confirm_password?: string;
  } = {};

  const nameErr = validateFullName(fullName);
  if (nameErr) fieldErrors.full_name = nameErr;

  const usernameErr = validateUsername(username);
  if (usernameErr) fieldErrors.username = usernameErr;

  const emailErr = validateEmail(email);
  if (emailErr) fieldErrors.email = emailErr;

  const pwErr = validateStrongPassword(password);
  if (pwErr) fieldErrors.password = pwErr;

  if (password !== confirmPassword) {
    fieldErrors.confirm_password = "Mật khẩu xác nhận không khớp.";
  }

  const firstErr = Object.values(fieldErrors).find(Boolean);
  if (firstErr) {
    return NextResponse.json(
      { error: firstErr, fieldErrors },
      { status: 400 }
    );
  }

  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const service = createServiceSupabase();
    const { data: existingUsername } = await service
      .from("profiles")
      .select("id")
      .ilike("username", username)
      .maybeSingle();

    if (existingUsername) {
      return NextResponse.json(
        {
          error: "Tên đăng nhập này đã có người sử dụng.",
          fieldErrors: { username: "Tên đăng nhập này đã có người sử dụng." },
        },
        { status: 409 }
      );
    }
  }

  const supabase = await createServerSupabase();
  const { data, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        username,
      },
    },
  });

  if (authError) {
    return NextResponse.json(
      { error: authError.message || "Không thể đăng ký tài khoản." },
      { status: 400 }
    );
  }

  if (data.user && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const service = createServiceSupabase();
    await service
      .from("profiles")
      .update({ full_name: fullName, username })
      .eq("id", data.user.id);
  }

  return NextResponse.json(
    {
      ok: true,
      hasSession: Boolean(data.session),
    },
    { status: 201 }
  );
}
