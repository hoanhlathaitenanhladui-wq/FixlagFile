import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { connectMongo } from "@/lib/mongodb";
import { jsonError } from "@/lib/errors";
import { serializeFile } from "@/lib/serializers";
import { ensureSeeded } from "@/lib/seed";
import FileAsset from "@/models/FileAsset";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    await ensureSeeded();
    await requireAdmin(request);
    await connectMongo();

    const files = await FileAsset.find({ active: true }).sort({ createdAt: -1 });

    return NextResponse.json({ files: files.map(serializeFile) });
  } catch (error) {
    return jsonError(error, "Không thể lấy danh sách file");
  }
}
