import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".svg"]);
export const PDF_EXTENSION = ".pdf";
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
export const MAX_PDF_BYTES = 15 * 1024 * 1024;

export interface SavedAssetResult {
  kind: "image" | "pdf";
  url: string;
  fileName: string;
  size: number;
  storage: "cloudinary" | "local";
  buffer: Buffer;
}

export class UploadValidationError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStorageProviderStatus(): {
  provider: "cloudinary" | "local";
  configuredCloud: boolean;
} {
  const configuredCloud = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
  return {
    provider: configuredCloud ? "cloudinary" : "local",
    configuredCloud,
  };
}

function sanitizeBaseName(fileName: string, ext: string): string {
  const cleaned = path
    .basename(fileName, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || (ext === PDF_EXTENSION ? "datasheet" : "tool-asset");
}

function matchesMagicBytes(buffer: Buffer, ext: string): boolean {
  if (ext === PDF_EXTENSION) {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (ext === ".jpg" || ext === ".jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
  if (ext === ".png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ext === ".webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (ext === ".svg") {
    const head = buffer.subarray(0, 512).toString("utf8").trim().toLowerCase();
    return head.includes("<svg");
  }
  return false;
}

function resolveExtension(file: File): string {
  const originalExt = path.extname(file.name).toLowerCase();
  if (originalExt === PDF_EXTENSION || IMAGE_EXTENSIONS.has(originalExt)) {
    return originalExt;
  }
  const mime = file.type.toLowerCase();
  if (mime === "application/pdf") return ".pdf";
  if (mime === "image/jpeg") return ".jpg";
  if (mime === "image/png") return ".png";
  if (mime === "image/webp") return ".webp";
  if (mime === "image/svg+xml") return ".svg";
  return "";
}

async function uploadToCloudinary(
  buffer: Buffer,
  fileName: string,
  mimeType: string,
  folder: string,
  resourceType: "image" | "raw"
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME!.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY!.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET!.trim();
  const timestamp = Math.floor(Date.now() / 1000);

  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
  formData.append("file", blob, fileName);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("folder", folder);
  formData.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    { method: "POST", body: formData }
  );

  if (!res.ok) {
    const detail = await res.text();
    throw new UploadValidationError(
      502,
      `Cloud image upload failed (${res.status}): ${detail}`
    );
  }

  const data = (await res.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new UploadValidationError(502, "Cloudinary did not return a secure URL");
  }
  return data.secure_url;
}

/**
 * Validates extension, file size, and magic bytes, then stores via Cloudinary (when configured) or local disk.
 */
export async function saveUploadedAsset(file: File): Promise<SavedAssetResult> {
  const ext = resolveExtension(file);
  const isPdf = ext === PDF_EXTENSION;
  const isImage = IMAGE_EXTENSIONS.has(ext);

  if (!isPdf && !isImage) {
    throw new UploadValidationError(
      400,
      "Unsupported file type. Upload PDF, JPG, JPEG, PNG, WebP, or SVG files."
    );
  }

  const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size === 0 || file.size > maxBytes) {
    throw new UploadValidationError(
      400,
      isPdf
        ? "PDF file must be non-empty and under 15 MB."
        : "Image file must be non-empty and under 6 MB."
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesMagicBytes(buffer, ext)) {
    throw new UploadValidationError(
      400,
      `File "${file.name}" does not match valid ${ext.toUpperCase()} file content.`
    );
  }

  const storageStatus = getStorageProviderStatus();
  const baseName = sanitizeBaseName(file.name, ext);
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const safeFileName = `${baseName}-${uniqueSuffix}${ext}`;

  if (storageStatus.configuredCloud) {
    const url = await uploadToCloudinary(
      buffer,
      safeFileName,
      file.type || (isPdf ? "application/pdf" : "image/png"),
      isPdf ? "likestore-cutters/datasheets" : "likestore-cutters/tools",
      isPdf ? "raw" : "image"
    );
    return {
      kind: isPdf ? "pdf" : "image",
      url,
      fileName: file.name,
      size: file.size,
      storage: "cloudinary",
      buffer,
    };
  }

  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    throw new UploadValidationError(
      503,
      "Cloud storage (Cloudinary) must be configured in Vercel production to upload images or PDFs. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  if (isPdf) {
    const targetDir = path.join(process.cwd(), "public", "uploads", "datasheets");
    await mkdir(targetDir, { recursive: true });
    await writeFile(path.join(targetDir, safeFileName), buffer);
    return {
      kind: "pdf",
      url: `/uploads/datasheets/${safeFileName}`,
      fileName: file.name,
      size: file.size,
      storage: "local",
      buffer,
    };
  }

  const targetDir = path.join(process.cwd(), "public", "images", "tools");
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, safeFileName), buffer);

  return {
    kind: "image",
    url: `/images/tools/${safeFileName}`,
    fileName: file.name,
    size: file.size,
    storage: "local",
    buffer,
  };
}

/**
 * Saves a raster PNG extracted from an uploaded PDF via Cloudinary (when configured) or /public/images/tools/.
 */
export async function saveExtractedPng(
  pngBytes: Uint8Array,
  sourceBaseName: string
): Promise<string> {
  const baseName = sanitizeBaseName(sourceBaseName, ".pdf");
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const safeFileName = `${baseName}-pdf-${uniqueSuffix}.png`;

  const storageStatus = getStorageProviderStatus();
  if (storageStatus.configuredCloud) {
    return uploadToCloudinary(
      Buffer.from(pngBytes),
      safeFileName,
      "image/png",
      "likestore-cutters/tools",
      "image"
    );
  }

  if (process.env.VERCEL === "1" || process.env.VERCEL === "true") {
    throw new UploadValidationError(
      503,
      "Cloud storage (Cloudinary) is required to persist extracted PDF images on Vercel."
    );
  }

  const targetDir = path.join(process.cwd(), "public", "images", "tools");
  await mkdir(targetDir, { recursive: true });
  await writeFile(path.join(targetDir, safeFileName), pngBytes);
  return `/images/tools/${safeFileName}`;
}
