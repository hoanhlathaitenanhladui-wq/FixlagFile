import { NextRequest, NextResponse } from "next/server";
import { getUserFromRequest } from "@/lib/auth";
import { jsonError } from "@/lib/errors";
import { serializeUser } from "@/lib/serializers";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequest(request);
    user.isPurchased = true;
    await user.save();

    return NextResponse.json({
      ok: true,
      user: serializeUser(user),
      message: "Đã giả lập thanh toán thành công",
    });
  } catch (error) {
    return jsonError(error, "Không thể mua hàng");
  }
}
