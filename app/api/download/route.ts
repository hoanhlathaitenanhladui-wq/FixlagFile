import { NextRequest, NextResponse } from "next/server";
import { verifyDownloadToken } from "@/lib/auth";
import { HttpError, jsonError } from "@/lib/errors";
import { connectMongo } from "@/lib/mongodb";
import FileAsset from "@/models/FileAsset";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token");
    const payload = await verifyDownloadToken(token);

    await connectMongo();
    const file = await FileAsset.findOne({ _id: payload.fileId, active: true });

    if (!file) {
      throw new HttpError(404, "File không tồn tại", "file_not_found");
    }

    const response = NextResponse.redirect(file.secureUrl, { status: 302 });
    response.headers.set("Cache-Control", "no-store");

    return response;
  } catch (error) {
    return jsonError(error, "Không thể tải file");
  }
}
