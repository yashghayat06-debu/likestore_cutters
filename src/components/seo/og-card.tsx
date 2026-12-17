import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/lib/catalog";
import { formatINR, safeJsonParse } from "@/lib/format";
import { isRasterImagePath } from "@/lib/seo";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function renderBrandIconResponse(pixelSize: number): ImageResponse {
  const radius = Math.round(pixelSize * 0.22);
  const borderWidth = Math.max(2, Math.round(pixelSize * 0.06));
  const fontSize = Math.round(pixelSize * 0.44);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111827",
          borderRadius: radius,
          border: `${borderWidth}px solid #FFD400`,
          color: "#FFD400",
          fontSize,
          fontWeight: 800,
          letterSpacing: "-0.04em",
        }}
      >
        LC
      </div>
    ),
    {
      width: pixelSize,
      height: pixelSize,
    }
  );
}

export function renderStorefrontOgResponse(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          padding: "56px 64px",
          borderTop: "14px solid #FFD400",
          borderBottom: "14px solid #111827",
        }}
      >
        {/* Top Brand Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#111827",
                borderRadius: "14px",
                border: "3px solid #FFD400",
                color: "#FFD400",
                fontSize: "28px",
                fontWeight: 800,
              }}
            >
              LC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 800,
                  color: "#111827",
                  letterSpacing: "-0.02em",
                }}
              >
                LIKEDESIGN CUTTERS
              </span>
              <span
                style={{
                  fontSize: "16px",
                  color: "#4B5563",
                }}
              >
                Industrial CNC &amp; Precision Tooling Storefront
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: "#FFD400",
              color: "#111827",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 800,
            }}
          >
            18% GST INPUT CREDIT
          </div>
        </div>

        {/* Center Value Proposition */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
            marginTop: "12px",
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#111827",
              letterSpacing: "-0.03em",
            }}
          >
            CNC Carbide Inserts, ER Collets, BT40 Holders &amp; Metrology
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "24px",
              lineHeight: 1.4,
              color: "#4B5563",
            }}
          >
            Genuine Tabikut, Ceratizit, Mars-Tech, Turnmax &amp; Insize tooling
            dispatched across India from Pune, Maharashtra.
          </div>
        </div>

        {/* Bottom Trust Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#FAF6E8",
            border: "2px solid #E5E7EB",
            borderRadius: "16px",
            padding: "20px 28px",
          }}
        >
          <div style={{ display: "flex", gap: "28px", fontSize: "19px", color: "#111827" }}>
            <span>ISO &amp; DIN6499B Certified</span>
            <span style={{ color: "#D97706" }}>|</span>
            <span>B2B Wholesale RFQ</span>
            <span style={{ color: "#D97706" }}>|</span>
            <span>Free Shipping &gt; ₹ 2,000</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "18px",
              fontWeight: 700,
              color: "#0F2942",
            }}
          >
            Pan-India Delivery
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}

async function resolveLocalRasterDataUrl(
  imagePath: string | undefined
): Promise<string | null> {
  if (!imagePath || !isRasterImagePath(imagePath)) return null;
  if (!imagePath.startsWith("/")) return null;

  try {
    const cleanRelative = imagePath.split("?")[0].replace(/^\/+/, "");
    const absPath = join(process.cwd(), "public", cleanRelative);
    const data = await readFile(absPath);
    const lower = cleanRelative.toLowerCase();
    const mime =
      lower.endsWith(".png")
        ? "image/png"
        : lower.endsWith(".webp")
          ? "image/webp"
          : "image/jpeg";
    return `data:${mime};base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderProductOgResponse(
  slug: string
): Promise<ImageResponse> {
  const product = await getProductBySlug(slug);
  if (!product) {
    return renderStorefrontOgResponse();
  }

  const images = safeJsonParse<string[]>(product.imagesJson, []);
  const rasterDataUrl = await resolveLocalRasterDataUrl(images[0]);

  const defaultVariant =
    product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const anyInStock = product.variants.some((v) => v.stockQty > 0);
  const priceText = defaultVariant
    ? formatINR(defaultVariant.price)
    : "Quote on Request";
  const skuText = defaultVariant?.sku ?? product.skuPrefix;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          padding: "48px 56px",
          borderTop: "14px solid #FFD400",
          borderBottom: "14px solid #111827",
        }}
      >
        {/* Top Row: Brand + Stock Badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "48px",
                height: "48px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#111827",
                borderRadius: "10px",
                border: "2px solid #FFD400",
                color: "#FFD400",
                fontSize: "20px",
                fontWeight: 800,
              }}
            >
              LC
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "20px", fontWeight: 800, color: "#111827" }}>
                LIKEDESIGN CUTTERS
              </span>
              <span style={{ fontSize: "15px", color: "#4B5563" }}>
                {product.brand.name} · {product.category.name}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            {product.isNewArrival && (
              <div
                style={{
                  display: "flex",
                  backgroundColor: "#FEF3C7",
                  color: "#92400E",
                  border: "2px solid #F59E0B",
                  padding: "8px 16px",
                  borderRadius: "999px",
                  fontSize: "16px",
                  fontWeight: 700,
                }}
              >
                New arrival
              </div>
            )}
            <div
              style={{
                display: "flex",
                backgroundColor: anyInStock ? "#ECFDF5" : "#FEE2E2",
                color: anyInStock ? "#065F46" : "#991B1B",
                border: `2px solid ${anyInStock ? "#10B981" : "#EF4444"}`,
                padding: "8px 16px",
                borderRadius: "999px",
                fontSize: "16px",
                fontWeight: 700,
              }}
            >
              {anyInStock ? "In Stock · Ready to Ship" : "Sold Out"}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "36px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              gap: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: product.title.length > 62 ? "38px" : "44px",
                fontWeight: 800,
                lineHeight: 1.15,
                color: "#111827",
                letterSpacing: "-0.02em",
              }}
            >
              {product.title}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: "20px",
                lineHeight: 1.35,
                color: "#4B5563",
              }}
            >
              {product.description.length > 145
                ? `${product.description.slice(0, 142).trim()}...`
                : product.description}
            </div>
          </div>

          {rasterDataUrl && (
            <div
              style={{
                width: "260px",
                height: "260px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "16px",
                border: "2px solid #E5E7EB",
                backgroundColor: "#F9FAFB",
                padding: "16px",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rasterDataUrl}
                alt={product.title}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            </div>
          )}
        </div>

        {/* Bottom Price & Compliance Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#FAF6E8",
            border: "2px solid #E5E7EB",
            borderRadius: "16px",
            padding: "18px 26px",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: "14px" }}>
            <span style={{ fontSize: "34px", fontWeight: 800, color: "#111827" }}>
              {priceText}
            </span>
            <span style={{ fontSize: "17px", color: "#4B5563" }}>
              Incl. {product.gstRate}% GST Invoice
            </span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
              fontSize: "17px",
              color: "#111827",
            }}
          >
            <span>SKU: {skuText}</span>
            <span style={{ color: "#D97706" }}>|</span>
            <span>HSN: {product.hsnCode}</span>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
