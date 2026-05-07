import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { jsonError } from "@/lib/errors";
import { serializeUser } from "@/lib/serializers";
import { ensureSeeded } from "@/lib/seed";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();
    const user = await getUserFromRequest(request);
    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    return jsonError(error, "Không thể lấy thông tin tài khoản");
  }
}
