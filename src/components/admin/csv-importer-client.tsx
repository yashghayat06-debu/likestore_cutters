"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  Play,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CSV_TEMPLATE_HEADERS,
  SAMPLE_CSV_CONTENT,
  parseCsvObjects,
} from "@/lib/csv";
import { adminCsvRowSchema } from "@/lib/validators";
import { formatINR } from "@/lib/format";

interface PreviewRow {
  rowNumber: number;
  raw: Record<string, string>;
  errors: string[];
  isValid: boolean;
}

interface ImportReport {
  summary: {
    total: number;
    created: number;
    updated: number;
    failed: number;
    brandsCreated: number;
    categoriesCreated: number;
    productsCreated: number;
  };
  results: Array<{
    rowNumber: number;
    sku: string;
    status: "CREATED" | "UPDATED" | "FAILED";
    message: string;
  }>;
}

export function CsvImporterClient() {
  const router = useRouter();
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [headerErrors, setHeaderErrors] = useState<string[]>([]);
  const [previewRows, setPreviewRows] = useState<PreviewRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  const loadCsvText = (name: string, text: string) => {
    setApiError(null);
    setReport(null);
    setFileName(name);

    const { headers, records } = parseCsvObjects(text);
    const missingHeaders = CSV_TEMPLATE_HEADERS.filter(
      (col) => !headers.includes(col)
    );
    setHeaderErrors(
      missingHeaders.length > 0
        ? [`Missing required CSV columns: ${missingHeaders.join(", ")}`]
        : []
    );

    const validated: PreviewRow[] = records.map((rec) => {
      const check = adminCsvRowSchema.safeParse(rec.raw);
      return {
        rowNumber: rec.rowNumber,
        raw: rec.raw,
        isValid: check.success && missingHeaders.length === 0,
        errors: check.success
          ? []
          : check.error.issues.map((iss) => `${iss.path.join(".")}: ${iss.message}`),
      };
    });

    setPreviewRows(validated);
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      loadCsvText(file.name, content);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "likestore-products-template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRunImport = async () => {
    if (previewRows.length === 0) return;
    setImporting(true);
    setApiError(null);
    setReport(null);

    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: previewRows.map((r) => r.raw),
        }),
      });

      const data = (await res.json()) as ImportReport & { error?: string };
      if (!res.ok) {
        setApiError(data.error ?? "Bulk import request failed");
        return;
      }

      setReport(data);
      router.refresh();
    } catch {
      setApiError("Network error during bulk CSV import.");
    } finally {
      setImporting(false);
    }
  };

  const validCount = previewRows.filter((r) => r.isValid).length;
  const errorCount = previewRows.length - validCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
            Bulk CSV Product &amp; Variant Importer
          </h1>
          <p className="text-xs text-[#6B7280]">
            Upload bulk CNC tool catalogs to upsert Categories, Brands, Products, and Variant SKUs atomically
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadTemplate}
          >
            <Download className="h-4 w-4" />
            Sample CSV Template
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              loadCsvText("likestore-products-template.csv", SAMPLE_CSV_CONTENT)
            }
          >
            <FileSpreadsheet className="h-4 w-4" />
            Preview Sample Data
          </Button>
        </div>
      </div>

      {/* Drag and Drop Upload Zone */}
      <Card>
        <CardContent className="p-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragging
                ? "border-[#111827] bg-[#111827]/5"
                : "border-[#D1D5DB] bg-[#F9FAFB]"
            }`}
          >
            <UploadCloud className="h-10 w-10 text-[#111827]" />
            <h2 className="mt-3 text-sm font-bold text-[#111827]">
              Drag and drop your `.csv` inventory file here
            </h2>
            <p className="mt-1 text-xs text-[#6B7280]">
              Required columns:{" "}
              <code className="inline-block max-w-full break-all rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#111827] border border-[#E5E7EB]">
                {CSV_TEMPLATE_HEADERS.join(",")}
              </code>
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <label className="inline-flex h-9 items-center gap-2 rounded-md bg-[#111827] px-4 text-xs font-semibold text-white hover:bg-[#16324F] cursor-pointer">
                Choose CSV File
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>

              {previewRows.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFileName(null);
                    setPreviewRows([]);
                    setHeaderErrors([]);
                    setReport(null);
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Preview
                </Button>
              )}
            </div>

            {fileName && (
              <p className="mt-3 font-mono text-xs text-[#111827]">
                Loaded file: <strong>{fileName}</strong> ({previewRows.length}{" "}
                data rows)
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {(headerErrors.length > 0 || apiError) && (
        <div className="space-y-1 rounded-md border border-[#EF4444]/40 bg-[#FEE2E2] p-4 text-xs text-[#991B1B]">
          {headerErrors.map((err) => (
            <div key={err} className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{err}</span>
            </div>
          ))}
          {apiError && (
            <div className="flex items-center gap-2 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{apiError}</span>
            </div>
          )}
        </div>
      )}

      {/* Import Result Summary Banner */}
      {report && (
        <Card className="border-[#10B981]/40 bg-[#ECFDF5]/60">
          <CardHeader className="border-b border-[#10B981]/20 py-3">
            <CardTitle className="flex items-center justify-between text-sm text-[#065F46]">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Bulk Import Completed
              </span>
              <Link
                href="/admin/products"
                className="text-xs font-bold underline"
              >
                View Catalog →
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded border border-[#10B981]/30 bg-white p-3">
                <p className="text-[11px] text-[#6B7280]">Created Variants</p>
                <p className="font-mono text-xl font-extrabold text-[#065F46]">
                  {report.summary.created}
                </p>
              </div>
              <div className="rounded border border-[#111827]/20 bg-white p-3">
                <p className="text-[11px] text-[#6B7280]">Updated Variants</p>
                <p className="font-mono text-xl font-extrabold text-[#111827]">
                  {report.summary.updated}
                </p>
              </div>
              <div className="rounded border border-[#EF4444]/30 bg-white p-3">
                <p className="text-[11px] text-[#6B7280]">Failed Rows</p>
                <p className="font-mono text-xl font-extrabold text-[#991B1B]">
                  {report.summary.failed}
                </p>
              </div>
              <div className="rounded border border-[#E5E7EB] bg-white p-3">
                <p className="text-[11px] text-[#6B7280]">New Entities</p>
                <p className="text-xs font-bold text-[#111827] mt-1">
                  +{report.summary.productsCreated} products · +
                  {report.summary.brandsCreated} brands · +
                  {report.summary.categoriesCreated} categories
                </p>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto rounded border border-[#E5E7EB] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold text-[#6B7280]">
                  <tr>
                    <th className="px-3 py-2">CSV Row</th>
                    <th className="px-3 py-2">SKU</th>
                    <th className="px-3 py-2">Result</th>
                    <th className="px-3 py-2">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {report.results.map((r) => (
                    <tr key={`${r.rowNumber}-${r.sku}`}>
                      <td className="px-3 py-2 font-mono">{r.rowNumber}</td>
                      <td className="px-3 py-2 font-mono font-bold text-[#111827]">
                        {r.sku}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          variant={
                            r.status === "CREATED"
                              ? "inStock"
                              : r.status === "UPDATED"
                                ? "default"
                                : "soldOut"
                          }
                        >
                          {r.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 text-[#374151]">{r.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Row-by-Row Validation Preview */}
      {previewRows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-sm font-bold">
                Row-by-Row Validation Preview
              </CardTitle>
              <Badge variant="inStock">{validCount} Valid</Badge>
              {errorCount > 0 && (
                <Badge variant="soldOut">{errorCount} Validation Errors</Badge>
              )}
            </div>

            <Button
              type="button"
              size="sm"
              disabled={importing || headerErrors.length > 0}
              onClick={() => void handleRunImport()}
            >
              <Play className="h-3.5 w-3.5" />
              {importing
                ? "Importing..."
                : `Import ${previewRows.length} Row(s)`}
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] font-semibold uppercase text-[#6B7280]">
                  <tr>
                    <th className="px-3 py-2.5">Row</th>
                    <th className="px-3 py-2.5">Validation</th>
                    <th className="px-3 py-2.5">SKU</th>
                    <th className="px-3 py-2.5">Title</th>
                    <th className="px-3 py-2.5">Brand / Category</th>
                    <th className="px-3 py-2.5">Option</th>
                    <th className="px-3 py-2.5 text-right">Price / MRP</th>
                    <th className="px-3 py-2.5 text-center">Stock</th>
                    <th className="px-3 py-2.5">HSN / GST</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {previewRows.map((row) => (
                    <tr
                      key={row.rowNumber}
                      className={
                        row.isValid ? "bg-white" : "bg-[#FEE2E2]/45"
                      }
                    >
                      <td className="px-3 py-2.5 font-mono text-[#6B7280]">
                        #{row.rowNumber}
                      </td>
                      <td className="px-3 py-2.5">
                        {row.isValid ? (
                          <Badge variant="inStock">Valid</Badge>
                        ) : (
                          <div className="space-y-1">
                            <Badge variant="soldOut">Invalid</Badge>
                            <p className="max-w-xs text-[11px] font-medium text-[#991B1B]">
                              {row.errors.join("; ")}
                            </p>
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#111827]">
                        {row.raw.sku || "—"}
                      </td>
                      <td className="px-3 py-2.5 max-w-xs truncate font-medium text-[#111827]">
                        {row.raw.title || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-[#374151]">
                        <div>{row.raw.brand || "—"}</div>
                        <div className="text-[11px] text-[#6B7280]">
                          {row.raw.category || "—"}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-[#374151]">
                        {row.raw.option_name}: {row.raw.option_value}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">
                        <div>
                          {formatINR(Number.parseFloat(row.raw.price || "0"))}
                        </div>
                        <div className="text-[11px] text-[#6B7280]">
                          MRP {formatINR(Number.parseFloat(row.raw.mrp || "0"))}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-center font-mono">
                        {row.raw.stock_qty || "0"}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px]">
                        <div>{row.raw.hsn_code || "—"}</div>
                        <div className="text-[#6B7280]">
                          {row.raw.gst_rate || "0"}%
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
