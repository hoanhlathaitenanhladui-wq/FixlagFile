import { NextRequest, NextResponse } from "next/server";
import { createDownloadToken, getUserFromRequest } from "@/lib/auth";
import { HttpError, jsonError } from "@/lib/errors";
import { connectMongo } from "@/lib/mongodb";
import { ensureSeeded } from "@/lib/seed";
import { downloadRequestSchema } from "@/lib/validators";
import FileAsset from "@/models/FileAsset";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();

    const user = await getUserFromRequest(request);
    const body = await request.json().catch(() => ({}));
    const input = downloadRequestSchema.parse(body);

    if (process.env.TEST_MODE !== "true" && !user.isPurchased) {
      throw new HttpError(402, "Bạn cần mua sản phẩm trước khi tải file", "purchase_required");
    }

    await connectMongo();
    const file = input.fileId
      ? await FileAsset.findOne({ _id: input.fileId, active: true })
      : await FileAsset.findOne({ active: true }).sort({ isDemo: -1, createdAt: -1 });

    if (!file) {
      throw new HttpError(404, "Chưa có file để tải", "file_not_found");
    }

    const token = await createDownloadToken(user, file._id.toString());

    return NextResponse.json({
      token,
      expiresIn: 300,
      downloadUrl: `/api/download?token=${encodeURIComponent(token)}`,
    });
  } catch (error) {
    return jsonError(error, "Không thể tạo download token");
  }
}
