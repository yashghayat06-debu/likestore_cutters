export const CURRENT_STORE_ADDRESS =
  "B-410, 4th Floor, Jasmin Spring Garden, Phase II, Gat No. 191, Borhadewadi, Moshi, Alandi, Pune, Maharashtra - 412105";

export const CURRENT_STORE_STATE = "Maharashtra";

/**
 * Detects the legacy Delhi placeholder address so stale database settings
 * automatically resolve to the current Pune address without overwriting
 * unrelated custom admin edits.
 */
export function isLegacyStoreAddress(value) {
  const normalized = String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  if (!normalized) return false;
  return (
    normalized ===
      "plot 44, okhla industrial estate phase iii & chawri bazar, new delhi - 110020" ||
    (normalized.includes("plot 44") &&
      normalized.includes("okhla industrial estate") &&
      normalized.includes("110020"))
  );
}

/**
 * Normalizes legacy site_content address and state fields while preserving
 * any custom values entered by an administrator.
 */
export function normalizeLegacySiteContent(parsed) {
  const rawAddress = typeof parsed?.address === "string" ? parsed.address.trim() : "";
  const hasLegacyAddress = isLegacyStoreAddress(rawAddress);
  const rawState =
    typeof parsed?.warehouseState === "string" ? parsed.warehouseState.trim() : "";

  const address =
    !rawAddress || hasLegacyAddress ? CURRENT_STORE_ADDRESS : rawAddress;
  const warehouseState =
    hasLegacyAddress && rawState.toLowerCase() === "delhi"
      ? CURRENT_STORE_STATE
      : rawState;

  const changed = hasLegacyAddress || (warehouseState !== rawState && rawState.length > 0);

  return {
    address,
    warehouseState,
    changed,
  };
}

/**
 * Updates an existing `site_content` StoreSetting row in-place if it still
 * holds the legacy Delhi address. Returns true when an update was written.
 */
export async function migrateLegacySiteContentSetting(prisma, existingRow) {
  const row =
    existingRow ??
    (await prisma.storeSetting.findUnique({
      where: { key: "site_content" },
    }));
  if (!row) return false;

  let parsed;
  try {
    parsed = JSON.parse(row.valueJson);
  } catch {
    return false;
  }
  if (!parsed || typeof parsed !== "object") return false;

  const normalized = normalizeLegacySiteContent(parsed);
  if (!normalized.changed) return false;

  await prisma.storeSetting.update({
    where: { key: "site_content" },
    data: {
      valueJson: JSON.stringify({
        ...parsed,
        address: normalized.address,
        ...(normalized.warehouseState
          ? { warehouseState: normalized.warehouseState }
          : {}),
      }),
    },
  });
  return true;
}
