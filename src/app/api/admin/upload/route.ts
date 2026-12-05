import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
const MAX_FILE_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file under the 'file' field." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Image file must be non-empty and under 4 MB." },
        { status: 400 }
      );
    }

    const originalExt = path.extname(file.name).toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(originalExt) ? originalExt : ".png";
    const baseName = path
      .basename(file.name, originalExt)
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48);

    const safeFileName = `${baseName || "tool-asset"}-${Date.now()}${ext}`;
    const targetDir = path.join(process.cwd(), "public", "images", "tools");
    await mkdir(targetDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(targetDir, safeFileName), buffer);

    return NextResponse.json(
      { url: `/images/tools/${safeFileName}` },
      { status: 201 }
    );
  } catch (err) {
    console.error("Image upload error:", err);
    return NextResponse.json(
      { error: "Failed to save uploaded image" },
      { status: 500 }
    );
  }
}
