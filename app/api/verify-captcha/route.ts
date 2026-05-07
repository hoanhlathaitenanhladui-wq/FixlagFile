import { NextRequest, NextResponse } from "next/server";
import { verifyCaptchaToken } from "@/lib/captcha";
import { jsonError } from "@/lib/errors";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await verifyCaptchaToken(body?.token);
    return NextResponse.json({ success: true });
  } catch (error) {
    return jsonError(error, "Không thể xác thực CAPTCHA");
  }
}
