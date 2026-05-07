import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { setAuthCookie } from "@/lib/auth";
import { verifyCaptchaToken } from "@/lib/captcha";
import { HttpError, jsonError } from "@/lib/errors";
import { connectMongo } from "@/lib/mongodb";
import { serializeUser } from "@/lib/serializers";
import { ensureSeeded } from "@/lib/seed";
import { authSchema } from "@/lib/validators";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();

    const body = await request.json();
    const input = authSchema.parse(body);

    await verifyCaptchaToken(input.captchaToken);
    await connectMongo();

    const user = await User.findOne({ email: input.email });

    if (!user) {
      throw new HttpError(401, "Email hoặc mật khẩu không đúng", "invalid_credentials");
    }

    const passwordMatches = await bcrypt.compare(input.password, user.password);

    if (!passwordMatches) {
      throw new HttpError(401, "Email hoặc mật khẩu không đúng", "invalid_credentials");
    }

    const response = NextResponse.json({ user: serializeUser(user) });
    await setAuthCookie(response, user);

    return response;
  } catch (error) {
    return jsonError(error, "Không thể đăng nhập");
  }
}
