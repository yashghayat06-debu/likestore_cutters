import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import {
  saveUploadedAsset,
  UploadValidationError,
} from "@/lib/upload-storage";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a file (PDF, JPG, PNG, WebP, or SVG) under the 'file' field." },
        { status: 400 }
      );
    }

    const saved = await saveUploadedAsset(file);

    return NextResponse.json(
      {
        url: saved.url,
        kind: saved.kind,
        fileName: saved.fileName,
        size: saved.size,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("File upload error:", err);
    return NextResponse.json(
      { error: "Failed to save uploaded file" },
      { status: 500 }
    );
  }
}
