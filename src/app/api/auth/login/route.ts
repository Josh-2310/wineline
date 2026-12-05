import { NextResponse } from "next/server";
import {
  INPUT_LIMITS,
  validateEmail,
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
    identifier?: string;
    password?: string;
    requireAdmin?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu đăng nhập không hợp lệ." },
      { status: 400 }
    );
  }

  const identifier = String(body.identifier ?? "").trim();
  const password = String(body.password ?? "");
  const requireAdmin = Boolean(body.requireAdmin);

  const fieldErrors: { identifier?: string; password?: string } = {};

  if (!identifier) {
    fieldErrors.identifier = "Vui lòng nhập tên đăng nhập hoặc email.";
  } else if (identifier.length > INPUT_LIMITS.emailMax) {
    fieldErrors.identifier = `Tối đa ${INPUT_LIMITS.emailMax} ký tự.`;
  } else if (identifier.includes("@")) {
    const emailErr = validateEmail(identifier);
    if (emailErr) fieldErrors.identifier = emailErr;
  } else {
    const userErr = validateUsername(identifier);
    if (userErr) fieldErrors.identifier = userErr;
  }

  if (!password) {
    fieldErrors.password = "Vui lòng nhập mật khẩu.";
  } else if (password.length > INPUT_LIMITS.passwordMax) {
    fieldErrors.password = `Mật khẩu tối đa ${INPUT_LIMITS.passwordMax} ký tự.`;
  }

  if (fieldErrors.identifier || fieldErrors.password) {
    return NextResponse.json(
      {
        error: fieldErrors.identifier ?? fieldErrors.password,
        fieldErrors,
      },
      { status: 400 }
    );
  }

  let loginEmail = identifier;

  if (!identifier.includes("@")) {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Máy chủ thiếu cấu hình tra cứu tên đăng nhập." },
        { status: 503 }
      );
    }
    const service = createServiceSupabase();
    const { data: matched } = await service
      .from("profiles")
      .select("email")
      .ilike("username", identifier)
      .maybeSingle();

    if (!matched?.email) {
      return NextResponse.json(
        { error: "Tên đăng nhập, email hoặc mật khẩu chưa đúng." },
        { status: 401 }
      );
    }
    loginEmail = matched.email;
  }

  const supabase = await createServerSupabase();
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: loginEmail,
      password,
    });

  if (authError || !authData.user) {
    return NextResponse.json(
      {
        error:
          "Tên đăng nhập, email hoặc mật khẩu chưa đúng (hoặc tài khoản chưa xác nhận email).",
      },
      { status: 401 }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, username")
    .eq("id", authData.user.id)
    .single();

  if (requireAdmin && (!profile || profile.role !== "admin")) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Tài khoản này chưa được cấp quyền quản trị viên." },
      { status: 403 }
    );
  }

  return NextResponse.json({
    ok: true,
    role: profile?.role ?? "customer",
  });
}
