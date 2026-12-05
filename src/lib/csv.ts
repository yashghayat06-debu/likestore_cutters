export const CSV_TEMPLATE_HEADERS = [
  "title",
  "brand",
  "category",
  "sku",
  "option_name",
  "option_value",
  "price",
  "mrp",
  "stock_qty",
  "hsn_code",
  "gst_rate",
] as const;

export const SAMPLE_CSV_CONTENT = [
  CSV_TEMPLATE_HEADERS.join(","),
  '"CNMG 120408-MF Grade YBG205 Carbide Turning Insert (Pack of 10)","Tabikut","Turning Inserts","TBK-CNMG120408-YBG205","Insert Grade","YBG205 (Steel & SS)",2450,3100,24,"82090010",18',
  '"CNMG 120408-MF Grade YBC252 Carbide Turning Insert (Pack of 10)","Tabikut","Turning Inserts","TBK-CNMG120408-YBC252","Insert Grade","YBC252 (Cast Iron & Alloy)",2380,2950,18,"82090010",18',
  '"Precision DIN 6499B ER32 Spring Collet (0.005mm Runout)","Mars-Tech","ER Collets","MT-ER32-12MM","Clamping Dia","12.0 mm",365,490,42,"84661090",18',
].join("\r\n");

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * Quote-aware CSV parser supporting CRLF/LF, escaped double quotes (""),
 * and multi-line quoted cells.
 */
export function parseCsvMatrix(rawCsv: string): string[][] {
  const input = rawCsv.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\r" && next === "\n") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = "";
      i++;
    } else if (ch === "\n" || ch === "\r") {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) {
        rows.push(row);
      }
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

export interface ParsedCsvRecord {
  rowNumber: number;
  raw: Record<string, string>;
}

export function parseCsvObjects(rawCsv: string): {
  headers: string[];
  records: ParsedCsvRecord[];
} {
  const matrix = parseCsvMatrix(rawCsv);
  if (matrix.length === 0) {
    return { headers: [], records: [] };
  }

  const headers = matrix[0].map((h) => h.toLowerCase().trim());
  const records: ParsedCsvRecord[] = [];

  for (let idx = 1; idx < matrix.length; idx++) {
    const values = matrix[idx];
    const raw: Record<string, string> = {};
    headers.forEach((header, colIdx) => {
      raw[header] = values[colIdx] ?? "";
    });
    records.push({
      rowNumber: idx + 1,
      raw,
    });
  }

  return { headers, records };
}
