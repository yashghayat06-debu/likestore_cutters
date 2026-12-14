import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import {
  extractProductFromImage,
  extractProductsFromPdf,
  type ExtractedProductDraft,
} from "@/lib/product-extractor";
import {
  saveUploadedAsset,
  UploadValidationError,
} from "@/lib/upload-storage";

const MAX_FILES_PER_BATCH = 15;

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.error) return auth.error;

  try {
    const formData = await request.formData();
    const collected: File[] = [];

    for (const entry of formData.getAll("files")) {
      if (entry instanceof File) collected.push(entry);
    }
    const singleFile = formData.get("file");
    if (singleFile instanceof File) {
      collected.push(singleFile);
    }

    if (collected.length === 0) {
      return NextResponse.json(
        {
          error:
            "Attach at least one PDF, JPG, JPEG, PNG, WebP, or SVG file to upload.",
        },
        { status: 400 }
      );
    }

    if (collected.length > MAX_FILES_PER_BATCH) {
      return NextResponse.json(
        {
          error: `Upload at most ${MAX_FILES_PER_BATCH} files in one batch.`,
        },
        { status: 400 }
      );
    }

    const [brands, categories] = await Promise.all([
      prisma.brand.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      prisma.category.findMany({
        orderBy: [{ displayOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true, slug: true, parentId: true },
      }),
    ]);

    const uploadedFiles: Array<{
      kind: "image" | "pdf";
      url: string;
      fileName: string;
      size: number;
    }> = [];
    const drafts: ExtractedProductDraft[] = [];
    const notes: string[] = [];
    let totalPdfPages = 0;

    for (const file of collected) {
      const saved = await saveUploadedAsset(file);
      uploadedFiles.push({
        kind: saved.kind,
        url: saved.url,
        fileName: saved.fileName,
        size: saved.size,
      });

      if (saved.kind === "pdf") {
        const pdfResult = await extractProductsFromPdf({
          buffer: saved.buffer,
          fileName: saved.fileName,
          pdfUrl: saved.url,
          brands,
          categories,
        });
        totalPdfPages += pdfResult.totalPages;
        for (const extractedImg of pdfResult.extractedImageUrls) {
          uploadedFiles.push({
            kind: "image",
            url: extractedImg,
            fileName: `${saved.fileName} (extracted image)`,
            size: 0,
          });
        }
        drafts.push(...pdfResult.drafts);

        const firstType = pdfResult.drafts[0]?.sourceType;
        if (firstType === "pdf-table") {
          notes.push(
            `Parsed ${pdfResult.drafts.length} catalog rows from "${saved.fileName}" (${pdfResult.totalPages} page${pdfResult.totalPages === 1 ? "" : "s"}).`
          );
        } else if (firstType === "pdf-scanned") {
          notes.push(
            `Attached "${saved.fileName}" (${pdfResult.totalPages} page${pdfResult.totalPages === 1 ? "" : "s"}). Scanned PDF detected — review and fill product fields below.`
          );
        } else {
          notes.push(
            `Extracted product details and attached "${saved.fileName}" (${pdfResult.totalPages} page${pdfResult.totalPages === 1 ? "" : "s"}).`
          );
        }
      } else {
        const imageDraft = await extractProductFromImage({
          buffer: saved.buffer,
          fileName: saved.fileName,
          imageUrl: saved.url,
          brands,
          categories,
        });
        drafts.push(imageDraft);
        notes.push(
          imageDraft.sourceType === "ai-vision"
            ? `Uploaded "${saved.fileName}" and extracted product details via vision AI.`
            : `Uploaded "${saved.fileName}" and prefilled draft from filename.`
        );
      }
    }

    return NextResponse.json(
      {
        uploadedFiles,
        drafts,
        summary: {
          filesUploaded: collected.length,
          draftsExtracted: drafts.length,
          totalPdfPages,
          notes,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof UploadValidationError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Extract product upload error:", err);
    return NextResponse.json(
      { error: "Failed to process uploaded PDF/image files" },
      { status: 500 }
    );
  }
}
