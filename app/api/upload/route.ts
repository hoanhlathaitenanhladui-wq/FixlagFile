import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { HttpError, jsonError } from "@/lib/errors";
import { connectMongo } from "@/lib/mongodb";
import { serializeFile } from "@/lib/serializers";
import { safeFileName, uploadBufferToCloudinary } from "@/lib/upload";
import FileAsset from "@/models/FileAsset";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    const formData = await request.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "Fix Lag PC Tool");

    if (!(file instanceof File)) {
      throw new HttpError(400, "Vui lòng chọn file để upload", "missing_file");
    }

    if (file.size > 25 * 1024 * 1024) {
      throw new HttpError(413, "File tối đa 25MB cho bản demo", "file_too_large");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadBufferToCloudinary(buffer, file.name);

    await connectMongo();
    const asset = await FileAsset.create({
      title,
      fileName: safeFileName(file.name),
      publicId: uploaded.public_id,
      secureUrl: uploaded.secure_url,
      resourceType: "raw",
      bytes: uploaded.bytes || file.size,
      format: uploaded.format,
      isDemo: false,
      active: true,
      uploadedBy: admin._id,
    });

    return NextResponse.json({ file: serializeFile(asset) }, { status: 201 });
  } catch (error) {
    return jsonError(error, "Không thể upload file");
  }
}
