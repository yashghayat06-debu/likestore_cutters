import path from "node:path";
import { z } from "zod";
import {
  extractImages,
  extractTextItems,
  getDocumentProxy,
  getMeta,
  type StructuredTextItem,
} from "unpdf";
import { slugifyText } from "@/lib/csv";
import { saveExtractedPng } from "@/lib/upload-storage";
import type { ProductDocument } from "@/types/catalog";

export interface ExtractorBrandOption {
  id: string;
  name: string;
  slug: string;
}

export interface ExtractorCategoryOption {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
}

export interface ExtractedProductDraft {
  title: string;
  slug: string;
  skuPrefix: string;
  sku: string;
  optionName: string;
  optionValue: string;
  price: number;
  mrp: number;
  stockQty: number;
  hsnCode: string;
  gstRate: number;
  brandId: string;
  categoryId: string;
  vendorTag: string;
  description: string;
  specs: Record<string, string>;
  images: string[];
  documents: ProductDocument[];
  sourceFileName: string;
  sourceType:
    | "pdf-table"
    | "pdf-text"
    | "pdf-scanned"
    | "image-filename"
    | "ai-vision";
}

interface CategoryRule {
  keywords: string[];
  categorySlugs: string[];
  hsnCode: string;
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    keywords: ["thread", "11ir", "16er", "16ir", "22er", "22ir", "threading"],
    categorySlugs: ["threading-inserts", "carbide-insert"],
    hsnCode: "82090010",
  },
  {
    keywords: ["cnmg", "wnmg", "tnmg", "dnmg", "vnmg", "ccmt", "dcmt", "turning insert"],
    categorySlugs: ["turning-inserts", "carbide-insert"],
    hsnCode: "82090010",
  },
  {
    keywords: ["apmt", "3pkt", "apkt", "rpmt", "lnmu", "sdmt", "milling insert"],
    categorySlugs: ["milling-inserts", "carbide-insert"],
    hsnCode: "82090010",
  },
  {
    keywords: ["mgmn", "groov", "parting", "cut-off"],
    categorySlugs: ["grooving-inserts", "carbide-insert"],
    hsnCode: "82090010",
  },
  {
    keywords: ["collet", "er32", "er16", "er20", "er25", "er40", "din6499"],
    categorySlugs: ["er-collets", "machine-tools-accessories"],
    hsnCode: "84661090",
  },
  {
    keywords: ["er nut", "clamping nut", "um nut"],
    categorySlugs: ["er-nuts", "machine-tools-accessories"],
    hsnCode: "84661090",
  },
  {
    keywords: ["pull stud", "retention knob", "cat40", "mas403"],
    categorySlugs: ["pull-studs", "machine-tools-accessories"],
    hsnCode: "84661090",
  },
  {
    keywords: ["spanner", "wrench", "hook key"],
    categorySlugs: ["er-spanners", "machine-tools-accessories"],
    hsnCode: "82041110",
  },
  {
    keywords: ["locking device", "abt40", "tool-boy", "fixture"],
    categorySlugs: ["locking-devices", "workholding-fixtures", "machine-tools-accessories"],
    hsnCode: "84662000",
  },
  {
    keywords: ["bt40", "bt-40", "bt30", "holder", "arbor", "chuck"],
    categorySlugs: ["bt-40-holders", "machine-tools-accessories"],
    hsnCode: "84661090",
  },
  {
    keywords: ["ballnose", "ball nose", "55hrc", "55 hrc"],
    categorySlugs: ["ballnose-55-hrc", "carbide-cutters"],
    hsnCode: "82077010",
  },
  {
    keywords: ["roughing", "corrugated"],
    categorySlugs: ["roughing-endmills", "carbide-cutters"],
    hsnCode: "82077010",
  },
  {
    keywords: ["endmill", "end mill", "60hrc", "60 hrc", "carbide cutter", "cutter"],
    categorySlugs: ["endmill-60-hrc", "carbide-cutters"],
    hsnCode: "82077010",
  },
  {
    keywords: ["face mill", "facemill", "shoulder mill"],
    categorySlugs: ["face-mill-cutters", "shoulder-milling-cutters", "inserted-cutters"],
    hsnCode: "82077090",
  },
  {
    keywords: ["u-drill", "u drill", "spmg", "wc drill", "indexable drill"],
    categorySlugs: ["u-drills", "drills"],
    hsnCode: "82075000",
  },
  {
    keywords: ["drill", "m35", "cobalt", "twist drill"],
    categorySlugs: ["cobalt-twist-drills", "drills"],
    hsnCode: "82075000",
  },
  {
    keywords: ["gauge", "ring gauge", "plug gauge", "go nogo"],
    categorySlugs: ["gauges", "measuring-instruments"],
    hsnCode: "90318000",
  },
  {
    keywords: ["caliper", "micrometer", "dial", "indicator", "vernier", "metrology"],
    categorySlugs: ["metrology", "measuring-instruments"],
    hsnCode: "90173010",
  },
  {
    keywords: ["boring bar", "s20r", "s16q", "s25s", "internal turning"],
    categorySlugs: ["boring-bars", "turning"],
    hsnCode: "82078000",
  },
  {
    keywords: ["turning holder", "wtjnr", "pclnr", "mclnr", "tool holder"],
    categorySlugs: ["external-turning-holders", "turning"],
    hsnCode: "82078000",
  },
  {
    keywords: ["tap", "spiral flute", "machine tap"],
    categorySlugs: ["machine-taps", "hss-tools"],
    hsnCode: "82074010",
  },
  {
    keywords: ["reamer", "chucking reamer"],
    categorySlugs: ["chucking-reamers", "hss-tools"],
    hsnCode: "82076010",
  },
  {
    keywords: ["allen", "hex key", "torx"],
    categorySlugs: ["hex-allen-keys", "hand-tools"],
    hsnCode: "82041110",
  },
  {
    keywords: ["router", "v-bit", "vbit", "engraving", "upcut"],
    categorySlugs: ["v-groove-engraving-bits", "router-tools"],
    hsnCode: "82077090",
  },
  {
    keywords: ["cutting oil", "tapping oil", "coolant", "spray"],
    categorySlugs: ["cutting-tapping-oils", "oils-cleaners"],
    hsnCode: "27101980",
  },
  {
    keywords: ["spindle oil", "way oil", "vg32", "vg-32", "lubricant"],
    categorySlugs: ["spindle-way-lubricants", "oils-cleaners"],
    hsnCode: "27101980",
  },
];

const UPPERCASE_TOKENS = new Set([
  "CNC",
  "VMC",
  "HMC",
  "ISO",
  "DIN",
  "HSN",
  "GST",
  "HRC",
  "HSS",
  "AA",
  "PM",
  "MF",
  "MM",
  "PK10",
  "RPM",
  "PVD",
  "CVD",
  "TIN",
  "TIALN",
  "CNMG",
  "WNMG",
  "TNMG",
  "DNMG",
  "VNMG",
  "CCMT",
  "DCMT",
  "APMT",
  "APKT",
  "3PKT",
  "11IR",
  "16ER",
  "16IR",
  "22ER",
  "22IR",
  "MGMN",
  "ER16",
  "ER20",
  "ER25",
  "ER32",
  "ER40",
  "BT30",
  "BT40",
  "CAT40",
  "ABT40",
  "S20R",
  "WTJNR",
  "M35",
  "OKS",
  "CRM",
  "VG32",
]);

function formatProductToken(token: string): string {
  const upper = token.toUpperCase();
  if (UPPERCASE_TOKENS.has(upper)) return upper;
  if (/^[0-9]+[a-z]{1,4}[0-9]*$/i.test(token)) return upper;
  if (/^[a-z]{2,4}[0-9]{2,}/i.test(token)) return upper;
  return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

export function humanizeFilename(fileName: string): string {
  const raw = path.basename(fileName, path.extname(fileName));
  const cleaned = raw
    .replace(/-[0-9]{10,}-[a-z0-9]{4}$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "Industrial CNC Cutting Tool";
  return cleaned.split(" ").map(formatProductToken).join(" ");
}

function matchBrand(
  text: string,
  brands: ExtractorBrandOption[]
): ExtractorBrandOption {
  const lower = text.toLowerCase();
  const normalized = lower.replace(/[\s_-]+/g, "");
  for (const b of brands) {
    if (
      lower.includes(b.name.toLowerCase()) ||
      lower.includes(b.slug.toLowerCase()) ||
      normalized.includes(b.slug.replace(/-/g, ""))
    ) {
      return b;
    }
  }
  return brands[0] ?? { id: "", name: "Likedesign Cutters", slug: "likedesign-cutters" };
}

function matchCategoryAndHsn(
  text: string,
  categories: ExtractorCategoryOption[]
): { category: ExtractorCategoryOption; hsnCode: string } {
  const lower = text.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      for (const slug of rule.categorySlugs) {
        const found = categories.find((c) => c.slug === slug);
        if (found) {
          return { category: found, hsnCode: rule.hsnCode };
        }
      }
      return {
        category:
          categories.find((c) => c.parentId !== null) ??
          categories[0] ?? {
            id: "",
            name: "CNC Tooling",
            slug: "cnc-tooling",
            parentId: null,
          },
        hsnCode: rule.hsnCode,
      };
    }
  }

  return {
    category:
      categories.find((c) => c.parentId !== null) ??
      categories[0] ?? {
        id: "",
        name: "CNC Tooling",
        slug: "cnc-tooling",
        parentId: null,
      },
    hsnCode: "82090010",
  };
}

function buildSkuFromText(title: string, brandName: string): {
  skuPrefix: string;
  sku: string;
} {
  const brandCode = brandName
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 3) || "HMR";
  const brandWords = new Set(
    brandName
      .toUpperCase()
      .split(/[^A-Z0-9]+/)
      .filter(Boolean)
  );
  const allTokens = title
    .toUpperCase()
    .replace(/[^A-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const nonBrandTokens = allTokens.filter((t) => !brandWords.has(t));
  const tokens = (nonBrandTokens.length > 0 ? nonBrandTokens : allTokens).slice(0, 2);

  const core = tokens.join("-").slice(0, 18) || "TOOL";
  const prefix = `${brandCode}-${core}`.slice(0, 24);
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return {
    skuPrefix: prefix,
    sku: `${prefix}-${rand}`,
  };
}

export function inferDraftFromFilename(
  fileName: string,
  imageUrl: string | null,
  brands: ExtractorBrandOption[],
  categories: ExtractorCategoryOption[],
  documents: ProductDocument[] = []
): ExtractedProductDraft {
  const title = humanizeFilename(fileName);
  const brand = matchBrand(title, brands);
  const { category, hsnCode } = matchCategoryAndHsn(title, categories);
  const { skuPrefix, sku } = buildSkuFromText(title, brand.name);
  const slug = slugifyText(title) || `product-${Date.now()}`;

  return {
    title,
    slug,
    skuPrefix,
    sku,
    optionName: "Size / Grade",
    optionValue: "Standard",
    price: 950,
    mrp: 1200,
    stockQty: 10,
    hsnCode,
    gstRate: 18,
    brandId: brand.id,
    categoryId: category.id,
    vendorTag: `${brand.name} | Likedesign Cutters`,
    description: `${title} supplied by ${brand.name} under HSN ${hsnCode}. Precision CNC industrial tooling with 18% GST tax invoice support.`,
    specs: {
      Brand: brand.name,
      Category: category.name,
      "HSN Code": hsnCode,
    },
    images: imageUrl ? [imageUrl] : [],
    documents,
    sourceFileName: fileName,
    sourceType: "image-filename",
  };
}

function reconstructLinesFromPages(pages: StructuredTextItem[][]): string[] {
  const allLines: string[] = [];

  for (const pageItems of pages) {
    const nonEmpty = pageItems.filter((item) => item.str.trim().length > 0);
    // Sort top-to-bottom (descending PDF y), then left-to-right (ascending x)
    nonEmpty.sort((a, b) => {
      if (Math.abs(b.y - a.y) > 3.5) return b.y - a.y;
      return a.x - b.x;
    });

    const rows: StructuredTextItem[][] = [];
    for (const item of nonEmpty) {
      const lastRow = rows[rows.length - 1];
      if (!lastRow || Math.abs(lastRow[0].y - item.y) > 3.5) {
        rows.push([item]);
      } else {
        lastRow.push(item);
      }
    }

    for (const row of rows) {
      row.sort((a, b) => a.x - b.x);
      let line = "";
      let prevRight = -Infinity;
      for (const item of row) {
        const text = item.str.trim();
        if (!text) continue;
        if (prevRight !== -Infinity) {
          const gap = item.x - prevRight;
          line += gap > 20 ? " | " : " ";
        }
        line += text;
        prevRight = item.x + item.width;
      }
      const trimmed = line.trim();
      if (trimmed) {
        allLines.push(trimmed);
      }
    }
  }

  return allLines;
}

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  const num = Number.parseFloat(cleaned);
  if (!Number.isFinite(num) || num <= 0 || num > 10_000_000) return null;
  return Math.round(num * 100) / 100;
}

function parseCatalogTableRows(
  lines: string[],
  brands: ExtractorBrandOption[],
  categories: ExtractorCategoryOption[],
  fileName: string,
  imageUrls: string[],
  documents: ProductDocument[]
): ExtractedProductDraft[] {
  const drafts: ExtractedProductDraft[] = [];
  const seenSkus = new Set<string>();

  for (const line of lines) {
    const columns = line
      .split("|")
      .map((c) => c.trim())
      .filter(Boolean);

    if (columns.length < 3) continue;

    // Look for a SKU-like column and at least one numeric price column
    const skuCol = columns.find(
      (col) =>
        /^[A-Z0-9][A-Z0-9-]{3,28}$/i.test(col) &&
        /[A-Z]/i.test(col) &&
        /[0-9]/.test(col)
    );
    if (!skuCol) continue;

    const upperSku = skuCol.toUpperCase();
    if (seenSkus.has(upperSku)) continue;

    const numericAmounts: number[] = [];
    let hsnMatch: string | null = null;

    for (const col of columns) {
      if (col === skuCol) continue;
      if (/^[0-9]{6,8}$/.test(col) && !hsnMatch && (col.startsWith("82") || col.startsWith("84") || col.startsWith("90") || col.startsWith("27"))) {
        hsnMatch = col;
        continue;
      }
      const priceRegex = /^(?:₹|Rs\.?|INR)?\s*([0-9,]+(?:\.[0-9]{1,2})?)$/i;
      const m = priceRegex.exec(col);
      if (m) {
        const val = parseAmount(m[1]);
        if (val !== null && val >= 10) {
          numericAmounts.push(val);
        }
      }
    }

    if (numericAmounts.length === 0) continue;

    // Pick longest descriptive column as title
    const textCols = columns.filter(
      (col) =>
        col !== skuCol &&
        col !== hsnMatch &&
        !/^(?:₹|Rs\.?|INR)?\s*[0-9,]+(?:\.[0-9]{1,2})?%?$/i.test(col)
    );
    const titleCandidate =
      textCols.sort((a, b) => b.length - a.length)[0] ?? upperSku;
    if (titleCandidate.length < 3) continue;

    const price = numericAmounts[0];
    const mrpCandidate = numericAmounts[1];
    const mrp =
      mrpCandidate && mrpCandidate >= price ? mrpCandidate : Math.round(price * 1.15);

    const contextText = `${titleCandidate} ${columns.join(" ")}`;
    const brand = matchBrand(contextText, brands);
    const { category, hsnCode: inferredHsn } = matchCategoryAndHsn(
      contextText,
      categories
    );
    const hsnCode = hsnMatch ?? inferredHsn;
    const optionValue =
      textCols.find((c) => c !== titleCandidate && c.length <= 40) ?? "Standard";

    seenSkus.add(upperSku);
    const slugBase = slugifyText(`${titleCandidate}-${upperSku}`) || `sku-${slugifyText(upperSku)}`;

    drafts.push({
      title: titleCandidate,
      slug: slugBase,
      skuPrefix: upperSku.split("-").slice(0, 2).join("-") || upperSku,
      sku: upperSku,
      optionName: "Size / Variant",
      optionValue,
      price,
      mrp,
      stockQty: 10,
      hsnCode,
      gstRate: 18,
      brandId: brand.id,
      categoryId: category.id,
      vendorTag: `${brand.name} | Likedesign Cutters`,
      description: `${titleCandidate} (SKU: ${upperSku}) supplied by ${brand.name} under HSN ${hsnCode}. Extracted from ${fileName}.`,
      specs: {
        Brand: brand.name,
        SKU: upperSku,
        "HSN Code": hsnCode,
      },
      images: imageUrls,
      documents,
      sourceFileName: fileName,
      sourceType: "pdf-table",
    });
  }

  return drafts.length >= 2 ? drafts : [];
}

function parseSingleProductPdf(
  lines: string[],
  metaTitle: string | undefined,
  fileName: string,
  brands: ExtractorBrandOption[],
  categories: ExtractorCategoryOption[],
  imageUrls: string[],
  documents: ProductDocument[]
): ExtractedProductDraft {
  const fullText = lines.join("\n");
  const baseTitle =
    metaTitle && metaTitle.trim().length >= 4 && !/microsoft|untitled|document/i.test(metaTitle)
      ? metaTitle.trim()
      : lines.find((l) => l.length >= 6 && l.length <= 120 && !/^page\s+\d+/i.test(l)) ??
        humanizeFilename(fileName);

  const title = baseTitle.replace(/\s*\|\s*/g, " ").slice(0, 140);
  const brand = matchBrand(`${title}\n${fullText}`, brands);
  const { category, hsnCode: inferredHsn } = matchCategoryAndHsn(
    `${title}\n${fullText}`,
    categories
  );

  // SKU detection
  const skuMatch =
    /(?:SKU|Part\s*No\.?|Model(?:\s*No\.?)?|Order\s*Code|Item\s*Code|Catalog\s*No\.?)\s*[:#\-]?\s*([A-Z0-9][A-Z0-9\-./]{2,28})/i.exec(
      fullText
    );
  const fallbackSku = buildSkuFromText(title, brand.name);
  const sku = skuMatch ? skuMatch[1].toUpperCase().replace(/[^A-Z0-9-]/g, "-") : fallbackSku.sku;
  const skuPrefix = sku.split("-").slice(0, 2).join("-") || fallbackSku.skuPrefix;

  // HSN & GST detection
  const hsnMatch = /HSN(?:\s*Code|\/SAC)?\s*[:#\-]?\s*([0-9]{4,8})/i.exec(fullText);
  const hsnCode = hsnMatch ? hsnMatch[1] : inferredHsn;

  const gstMatch = /GST\s*(?:Rate)?\s*[:\-]?\s*([0-9]{1,2})\s*%/i.exec(fullText);
  const gstVal = gstMatch ? Number.parseInt(gstMatch[1], 10) : 18;
  const gstRate = gstVal >= 0 && gstVal <= 28 ? gstVal : 18;

  // Price & MRP detection
  const priceMatch =
    /(?:Selling\s*Price|Offer\s*Price|Unit\s*Price|Price|Rate)\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i.exec(
      fullText
    ) ?? /(?:₹|Rs\.?|INR)\s*([0-9,]+(?:\.[0-9]{1,2})?)/i.exec(fullText);
  const mrpMatch =
    /(?:MRP|List\s*Price)\s*[:\-]?\s*(?:₹|Rs\.?|INR)?\s*([0-9,]+(?:\.[0-9]{1,2})?)/i.exec(
      fullText
    );

  const price = (priceMatch ? parseAmount(priceMatch[1]) : null) ?? 950;
  const parsedMrp = mrpMatch ? parseAmount(mrpMatch[1]) : null;
  const mrp = parsedMrp && parsedMrp >= price ? parsedMrp : Math.round(price * 1.2);

  // Stock detection
  const stockMatch = /(?:Stock|Qty|Quantity)\s*[:\-]?\s*([0-9]{1,5})/i.exec(fullText);
  const stockQty = stockMatch ? Math.max(0, Number.parseInt(stockMatch[1], 10)) : 10;

  // Technical specs extraction from "Key: Value" or "Key | Value" lines
  const specs: Record<string, string> = {};
  for (const line of lines) {
    if (Object.keys(specs).length >= 10) break;
    const kv =
      /^([A-Za-z0-9\s/().-]{2,32})\s*[:|]\s*([^|]{2,80})$/.exec(line);
    if (!kv) continue;
    const key = kv[1].trim();
    const val = kv[2].trim();
    if (/^(price|mrp|gst|hsn|sku|stock|qty|quantity|page|tel|email|http)/i.test(key)) continue;
    if (key.length >= 2 && val.length >= 1) {
      specs[key] = val;
    }
  }
  if (Object.keys(specs).length === 0) {
    specs["Brand"] = brand.name;
    specs["HSN Code"] = hsnCode;
  }

  const descCandidates = lines
    .filter((l) => l.length >= 30 && l !== title)
    .slice(0, 3)
    .join(" ")
    .replace(/\s*\|\s*/g, " — ");
  const description =
    descCandidates.length >= 15
      ? descCandidates.slice(0, 600)
      : `${title} supplied by ${brand.name} under HSN ${hsnCode} with full ${gstRate}% GST invoice and attached technical datasheet PDF.`;

  return {
    title,
    slug: slugifyText(title) || `product-${Date.now()}`,
    skuPrefix,
    sku,
    optionName: "Size / Grade",
    optionValue: "Standard",
    price,
    mrp,
    stockQty,
    hsnCode,
    gstRate,
    brandId: brand.id,
    categoryId: category.id,
    vendorTag: `${brand.name} | Likedesign Cutters`,
    description,
    specs,
    images: imageUrls,
    documents,
    sourceFileName: fileName,
    sourceType: lines.length === 0 ? "pdf-scanned" : "pdf-text",
  };
}

const geminiDraftSchema = z.object({
  title: z.string().trim().min(3).optional(),
  sku: z.string().trim().min(2).optional(),
  brand: z.string().trim().optional(),
  category: z.string().trim().optional(),
  hsnCode: z.string().trim().optional(),
  gstRate: z.number().min(0).max(28).optional(),
  price: z.number().positive().optional(),
  mrp: z.number().positive().optional(),
  description: z.string().trim().optional(),
  specs: z.record(z.string(), z.string()).optional(),
});

async function tryGeminiVisionEnrichment(
  base64Data: string,
  mimeType: string,
  draft: ExtractedProductDraft,
  brands: ExtractorBrandOption[],
  categories: ExtractorCategoryOption[]
): Promise<ExtractedProductDraft | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: "Extract industrial CNC tool product metadata from this image or PDF as JSON with keys: title, sku, brand, category, hsnCode, gstRate, price, mrp, description, specs (string key/value object). Omit unknown fields.",
                },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!res.ok) return null;
    const payload = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };
    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = geminiDraftSchema.safeParse(JSON.parse(rawText));
    if (!parsed.success) return null;
    const ai = parsed.data;

    const nextTitle = ai.title ?? draft.title;
    const brand = ai.brand ? matchBrand(ai.brand, brands) : matchBrand(nextTitle, brands);
    const { category, hsnCode: inferredHsn } = ai.category
      ? matchCategoryAndHsn(ai.category, categories)
      : matchCategoryAndHsn(nextTitle, categories);
    const nextSku = ai.sku ? ai.sku.toUpperCase().replace(/[^A-Z0-9-]/g, "-") : draft.sku;
    const nextPrice = ai.price ?? draft.price;
    const nextMrp = ai.mrp && ai.mrp >= nextPrice ? ai.mrp : Math.max(draft.mrp, nextPrice);

    return {
      ...draft,
      title: nextTitle,
      slug: slugifyText(nextTitle) || draft.slug,
      sku: nextSku,
      skuPrefix: nextSku.split("-").slice(0, 2).join("-") || draft.skuPrefix,
      brandId: brand.id || draft.brandId,
      categoryId: category.id || draft.categoryId,
      vendorTag: `${brand.name} | Likedesign Cutters`,
      hsnCode: ai.hsnCode || inferredHsn || draft.hsnCode,
      gstRate: ai.gstRate ?? draft.gstRate,
      price: nextPrice,
      mrp: nextMrp,
      description: ai.description || draft.description,
      specs: ai.specs && Object.keys(ai.specs).length > 0 ? ai.specs : draft.specs,
      sourceType: "ai-vision",
    };
  } catch {
    return null;
  }
}

export async function extractProductsFromPdf(params: {
  buffer: Buffer;
  fileName: string;
  pdfUrl: string;
  brands: ExtractorBrandOption[];
  categories: ExtractorCategoryOption[];
}): Promise<{
  drafts: ExtractedProductDraft[];
  totalPages: number;
  extractedTextPreview: string;
  extractedImageUrls: string[];
}> {
  const { buffer, fileName, pdfUrl, brands, categories } = params;
  const uint8 = new Uint8Array(buffer);
  const pdf = await getDocumentProxy(uint8);

  const [textItemsResult, metaResult] = await Promise.all([
    extractTextItems(pdf),
    getMeta(pdf).catch(() => ({ info: {} as { Title?: string } })),
  ]);

  const lines = reconstructLinesFromPages(textItemsResult.items);
  const extractedImageUrls: string[] = [];

  try {
    const pageImages = await extractImages(pdf, 1, { format: "png" });
    const candidate = pageImages.find(
      (img) =>
        img.width >= 80 &&
        img.height >= 80 &&
        img.data.byteLength > 0 &&
        img.data.byteLength <= 4 * 1024 * 1024
    );
    if (candidate) {
      const savedImgUrl = await saveExtractedPng(candidate.data, fileName);
      extractedImageUrls.push(savedImgUrl);
    }
  } catch {
    // Embedded image extraction is best-effort; continue with PDF text and datasheet attachment
  }

  const docs: ProductDocument[] = [
    {
      name: fileName,
      url: pdfUrl,
    },
  ];

  const tableDrafts = parseCatalogTableRows(
    lines,
    brands,
    categories,
    fileName,
    extractedImageUrls,
    docs
  );

  if (tableDrafts.length > 0) {
    return {
      drafts: tableDrafts,
      totalPages: textItemsResult.totalPages,
      extractedTextPreview: lines.slice(0, 8).join("\n"),
      extractedImageUrls,
    };
  }

  let singleDraft = parseSingleProductPdf(
    lines,
    metaResult.info?.Title,
    fileName,
    brands,
    categories,
    extractedImageUrls,
    docs
  );

  if (singleDraft.sourceType === "pdf-scanned") {
    const enriched = await tryGeminiVisionEnrichment(
      buffer.toString("base64"),
      "application/pdf",
      singleDraft,
      brands,
      categories
    );
    if (enriched) {
      singleDraft = enriched;
    }
  }

  return {
    drafts: [singleDraft],
    totalPages: textItemsResult.totalPages,
    extractedTextPreview: lines.slice(0, 8).join("\n"),
    extractedImageUrls,
  };
}

export async function extractProductFromImage(params: {
  buffer: Buffer;
  fileName: string;
  imageUrl: string;
  brands: ExtractorBrandOption[];
  categories: ExtractorCategoryOption[];
}): Promise<ExtractedProductDraft> {
  const { buffer, fileName, imageUrl, brands, categories } = params;
  const baseDraft = inferDraftFromFilename(fileName, imageUrl, brands, categories);

  const ext = path.extname(fileName).toLowerCase();
  const mimeMap: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
  };
  const mime = mimeMap[ext];
  if (mime) {
    const enriched = await tryGeminiVisionEnrichment(
      buffer.toString("base64"),
      mime,
      baseDraft,
      brands,
      categories
    );
    if (enriched) {
      return enriched;
    }
  }

  return baseDraft;
}
