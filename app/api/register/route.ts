import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { authSchema } from "@/lib/validators";
import { verifyCaptchaToken } from "@/lib/captcha";
import { jsonError, HttpError } from "@/lib/errors";
import { connectMongo } from "@/lib/mongodb";
import { serializeUser } from "@/lib/serializers";
import { setAuthCookie } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import User from "@/models/User";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();

    const body = await request.json();
    const input = authSchema.parse(body);

    await verifyCaptchaToken(input.captchaToken);
    await connectMongo();

    const existingUser = await User.findOne({ email: input.email });

    if (existingUser) {
      throw new HttpError(409, "Email đã được đăng ký", "email_exists");
    }

    const hashedPassword = await bcrypt.hash(input.password, 12);
    const user = await User.create({
      email: input.email,
      password: hashedPassword,
      role: "user",
      isPurchased: false,
    });

    const response = NextResponse.json({ user: serializeUser(user) }, { status: 201 });
    await setAuthCookie(response, user);

    return response;
  } catch (error) {
    return jsonError(error, "Không thể đăng ký");
  }
}
