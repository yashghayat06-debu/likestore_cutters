import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  CURRENT_STORE_ADDRESS,
  CURRENT_STORE_STATE,
  migrateLegacySiteContentSetting,
} from "../src/lib/store-address.mjs";

const seedDatabaseUrl =
  process.env.DATABASE_URL?.trim() ||
  process.env.POSTGRES_URL_NON_POOLING?.trim() ||
  process.env.POSTGRES_URL?.trim() ||
  process.env.POSTGRES_PRISMA_URL?.trim();

const prisma = new PrismaClient(
  seedDatabaseUrl ? { datasources: { db: { url: seedDatabaseUrl } } } : undefined
);

interface SeedCategory {
  name: string;
  slug: string;
  imageUrl: string;
  displayOrder: number;
  children: Array<{
    name: string;
    slug: string;
    imageUrl: string;
    displayOrder: number;
  }>;
}

interface SeedProduct {
  title: string;
  slug: string;
  skuPrefix: string;
  description: string;
  vendorTag: string;
  hsnCode: string;
  gstRate: number;
  brandSlug: string;
  categorySlug: string;
  specs: Record<string, string>;
  images: string[];
  isNewArrival: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  variants: Array<{
    sku: string;
    optionName: string;
    optionValue: string;
    price: number;
    mrp: number;
    stockQty: number;
  }>;
  reviews?: Array<{
    userName: string;
    rating: number;
    comment: string;
    verifiedPurchase: boolean;
  }>;
}

const CATEGORIES: SeedCategory[] = [
  {
    name: "Carbide Insert",
    slug: "carbide-insert",
    imageUrl: "/images/categories/carbide-insert.svg",
    displayOrder: 1,
    children: [
      { name: "Turning Inserts", slug: "turning-inserts", imageUrl: "/images/tools/ceratizit-cnmg-insert.svg", displayOrder: 1 },
      { name: "Milling Inserts", slug: "milling-inserts", imageUrl: "/images/tools/tabikut-apkt-milling.svg", displayOrder: 2 },
      { name: "Threading Inserts", slug: "threading-inserts", imageUrl: "/images/tools/tabikut-11ir-insert.svg", displayOrder: 3 },
      { name: "Grooving Inserts", slug: "grooving-inserts", imageUrl: "/images/tools/turnmax-mgmn-grooving.svg", displayOrder: 4 },
    ],
  },
  {
    name: "Machine Tools & Accessories",
    slug: "machine-tools-accessories",
    imageUrl: "/images/categories/machine-tools-accessories.svg",
    displayOrder: 2,
    children: [
      { name: "ER Collets", slug: "er-collets", imageUrl: "/images/categories/machine-tools-accessories.svg", displayOrder: 1 },
      { name: "ER Nuts", slug: "er-nuts", imageUrl: "/images/categories/er-nuts.svg", displayOrder: 2 },
      { name: "Pull Studs", slug: "pull-studs", imageUrl: "/images/tools/acckee-bt40-pull-stud.svg", displayOrder: 3 },
      { name: "ER Spanners", slug: "er-spanners", imageUrl: "/images/categories/er-spanners.svg", displayOrder: 4 },
      { name: "Locking Devices", slug: "locking-devices", imageUrl: "/images/tools/crm-bt40-locking-fixture.svg", displayOrder: 5 },
      { name: "BT-40 Holders", slug: "bt-40-holders", imageUrl: "/images/categories/chucks.svg", displayOrder: 6 },
    ],
  },
  {
    name: "Machines",
    slug: "machines",
    imageUrl: "/images/categories/machines.svg",
    displayOrder: 3,
    children: [
      { name: "Workholding & Fixtures", slug: "workholding-fixtures", imageUrl: "/images/categories/machines.svg", displayOrder: 1 },
      { name: "Magnetic Bases & Stands", slug: "magnetic-bases", imageUrl: "/images/categories/gauges.svg", displayOrder: 2 },
    ],
  },
  {
    name: "Carbide Cutters",
    slug: "carbide-cutters",
    imageUrl: "/images/categories/carbide-cutters.svg",
    displayOrder: 4,
    children: [
      { name: "Ballnose 55 HRC", slug: "ballnose-55-hrc", imageUrl: "/images/categories/ballnose.svg", displayOrder: 1 },
      { name: "Endmill 60 HRC", slug: "endmill-60-hrc", imageUrl: "/images/categories/endmill.svg", displayOrder: 2 },
      { name: "Roughing Endmills", slug: "roughing-endmills", imageUrl: "/images/categories/carbide-cutters.svg", displayOrder: 3 },
    ],
  },
  {
    name: "Inserted Cutters",
    slug: "inserted-cutters",
    imageUrl: "/images/categories/inserted-cutters.svg",
    displayOrder: 5,
    children: [
      { name: "Face Mill Cutters", slug: "face-mill-cutters", imageUrl: "/images/categories/inserted-cutters.svg", displayOrder: 1 },
      { name: "Shoulder Milling Cutters", slug: "shoulder-milling-cutters", imageUrl: "/images/categories/inserted-cutters.svg", displayOrder: 2 },
    ],
  },
  {
    name: "Drills",
    slug: "drills",
    imageUrl: "/images/categories/drills.svg",
    displayOrder: 6,
    children: [
      { name: "U Drills", slug: "u-drills", imageUrl: "/images/categories/u-drills.svg", displayOrder: 1 },
      { name: "Cobalt Twist Drills", slug: "cobalt-twist-drills", imageUrl: "/images/categories/drills.svg", displayOrder: 2 },
      { name: "Drill Chucks", slug: "drill-chucks", imageUrl: "/images/categories/drill-chuck.svg", displayOrder: 3 },
    ],
  },
  {
    name: "Measuring Instruments",
    slug: "measuring-instruments",
    imageUrl: "/images/categories/measuring-instruments.svg",
    displayOrder: 7,
    children: [
      { name: "Gauges", slug: "gauges", imageUrl: "/images/categories/gauges.svg", displayOrder: 1 },
      { name: "Metrology", slug: "metrology", imageUrl: "/images/categories/measuring-instruments.svg", displayOrder: 2 },
    ],
  },
  {
    name: "Turning",
    slug: "turning",
    imageUrl: "/images/categories/turning.svg",
    displayOrder: 8,
    children: [
      { name: "Boring Bars", slug: "boring-bars", imageUrl: "/images/categories/boring.svg", displayOrder: 1 },
      { name: "External Turning Holders", slug: "external-turning-holders", imageUrl: "/images/categories/turning.svg", displayOrder: 2 },
    ],
  },
  {
    name: "HSS Tools",
    slug: "hss-tools",
    imageUrl: "/images/categories/hss-tools.svg",
    displayOrder: 9,
    children: [
      { name: "Machine Taps", slug: "machine-taps", imageUrl: "/images/categories/hss-tools.svg", displayOrder: 1 },
      { name: "Tap Collets", slug: "tap-collets", imageUrl: "/images/categories/tap-collets.svg", displayOrder: 2 },
      { name: "Chucking Reamers", slug: "chucking-reamers", imageUrl: "/images/categories/hss-tools.svg", displayOrder: 3 },
    ],
  },
  {
    name: "Hand Tools",
    slug: "hand-tools",
    imageUrl: "/images/categories/hand-tools.svg",
    displayOrder: 10,
    children: [
      { name: "Hex & Allen Keys", slug: "hex-allen-keys", imageUrl: "/images/categories/hand-tools.svg", displayOrder: 1 },
      { name: "Torx Keys", slug: "torx-keys", imageUrl: "/images/categories/torx-keys.svg", displayOrder: 2 },
    ],
  },
  {
    name: "Router Tools",
    slug: "router-tools",
    imageUrl: "/images/categories/router-tools.svg",
    displayOrder: 11,
    children: [
      { name: "V-Groove Engraving Bits", slug: "v-groove-engraving-bits", imageUrl: "/images/categories/router-tools.svg", displayOrder: 1 },
    ],
  },
  {
    name: "Oils & Cleaners",
    slug: "oils-cleaners",
    imageUrl: "/images/categories/oils-cleaners.svg",
    displayOrder: 12,
    children: [
      { name: "Cutting & Tapping Oils", slug: "cutting-tapping-oils", imageUrl: "/images/categories/oils-cleaners.svg", displayOrder: 1 },
      { name: "Spindle & Way Lubricants", slug: "spindle-way-lubricants", imageUrl: "/images/tools/z-premium-spindle-oil.svg", displayOrder: 2 },
    ],
  },
];

const BRANDS = [
  { name: "Tabikut", slug: "tabikut", logoUrl: "/images/brands/tabikut.svg", description: "High-precision TiN and TiAlN coated ISO carbide turning, milling, and threading inserts." },
  { name: "Mars-Tech", slug: "mars-tech", logoUrl: "/images/brands/mars-tech.svg", description: "DIN6499B AA grade collets, G2.5 balanced BT40 tool holders, ER clamping nuts, and hook spanners." },
  { name: "Insize", slug: "insize", logoUrl: "/images/brands/insize.svg", description: "ISO-calibrated digital calipers, outside micrometers, dial gauges, and precision metrology instruments." },
  { name: "Ceratizit", slug: "ceratizit", logoUrl: "/images/brands/ceratizit.svg", description: "European-grade dual-tone CVD carbide turning inserts and roughing milling geometries." },
  { name: "Eastman", slug: "eastman", logoUrl: "/images/brands/eastman.svg", description: "Heavy-duty chrome-vanadium workshop hand tools, hex Allen key sets, and torque wrenches." },
  { name: "OKS", slug: "oks", logoUrl: "/images/brands/oks.svg", description: "Specialty industrial lubricants, tapping sprays, and mold release cleaners." },
  { name: "Yuzuki", slug: "yuzuki", logoUrl: "/images/brands/yuzuki.svg", description: "Precision HSS-E M35 cobalt drills, machine taps, and workshop dial indicators." },
  { name: "Turnmax", slug: "turnmax", logoUrl: "/images/brands/turnmax.svg", description: "CNC boring bars, external turning tool holders, indexable U-drills, and grooving systems." },
  { name: "TURBOCUT", slug: "turbocut", logoUrl: "/images/brands/turbocut.svg", description: "Micro-grain solid carbide 55 HRC ballnose cutters, 60 HRC endmills, and CNC router bits." },
  { name: "ACCkee", slug: "acckee", logoUrl: "/images/brands/acckee.svg", description: "Hardened alloy steel CAT40, BT40, and MAZAK spindle pull studs and retention knobs." },
  { name: "CRM", slug: "crm", logoUrl: "/images/brands/crm.svg", description: "Tool-room locking devices, BT40 tool-boy clamping fixtures, and inspection stands." },
  { name: "Z Premium", slug: "z-premium", logoUrl: "/images/brands/z-premium.svg", description: "ISO VG-32 CNC spindle oils, slideway lubricants, and hydraulic fluids." },
];

const PRODUCTS: SeedProduct[] = [
  {
    title: "Tabikut 11IR 1.5 ISO TiN Coated Internal Threading Carbide Insert (Pack of 10)",
    slug: "tabikut-11ir-1-5-iso-threading-insert-pack-10",
    skuPrefix: "TBK-11IR",
    description: "Precision ground TiN PVD coated ISO metric internal threading carbide inserts for CNC lathes. Engineered for burr-free thread flanks in alloy steel, MS, and SS304 components.",
    vendorTag: "Tabikut | Likedesign Cutters",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "threading-inserts",
    specs: { Standard: "ISO Metric 60°", Grade: "T3115 PVD", Coating: "TiN Gold", Application: "Internal Threading", Pack: "10 Inserts / Box" },
    images: ["/images/tools/tabikut-11ir-insert.svg", "/images/tools/tabikut-16er-insert.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 24,
    variants: [
      { sku: "TBK-11IR-15ISO-PK10", optionName: "Pitch", optionValue: "1.5 ISO (Pack of 10)", price: 1180, mrp: 1550, stockQty: 85 },
      { sku: "TBK-11IR-125ISO-PK10", optionName: "Pitch", optionValue: "1.25 ISO (Pack of 10)", price: 1180, mrp: 1550, stockQty: 42 },
      { sku: "TBK-11IR-A60-PK10", optionName: "Pitch", optionValue: "A60 Partial Profile (0.5–1.5mm)", price: 1240, mrp: 1620, stockQty: 30 },
    ],
    reviews: [
      { userName: "Sandeep Verma (Shakti CNC)", rating: 5, comment: "Clean thread finish on EN19 hydraulic fittings. Zero flank chipping across 250+ parts per corner.", verifiedPurchase: true },
      { userName: "Ramesh Kulkarni", rating: 5, comment: "Genuine sealed box with full 18% GST invoice. Same-day dispatch to Pune.", verifiedPurchase: true },
    ],
  },
  {
    title: "Tabikut 16ER AG60 External Metric Threading Carbide Insert (Pack of 10)",
    slug: "tabikut-16er-ag60-external-threading-insert",
    skuPrefix: "TBK-16ER",
    description: "Universal 60-degree AG60 external threading carbide insert covering 0.5mm to 3.0mm pitches with sharp chip-control geometry and high thermal shock resistance.",
    vendorTag: "Tabikut | Likedesign Cutters",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "threading-inserts",
    specs: { Standard: "ISO AG60 (0.5–3.0mm)", Grade: "TK2025", Coating: "TiAlN", Application: "External Threading" },
    images: ["/images/tools/tabikut-16er-insert.svg", "/images/tools/tabikut-11ir-insert.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 19,
    variants: [
      { sku: "TBK-16ER-AG60-PK10", optionName: "Profile", optionValue: "AG60 (0.5–3.0mm) Pack of 10", price: 1320, mrp: 1750, stockQty: 64 },
      { sku: "TBK-16ER-20ISO-PK10", optionName: "Profile", optionValue: "2.0 ISO Full Profile Pack of 10", price: 1360, mrp: 1800, stockQty: 18 },
    ],
    reviews: [
      { userName: "Vikram Patel", rating: 5, comment: "Consistent pitch diameter across long batch runs on CNC turning center.", verifiedPurchase: true },
    ],
  },
  {
    title: "Ceratizit CNMG 120408-PM Dual-Tone CVD Carbide Turning Insert (Pack of 10)",
    slug: "ceratizit-cnmg-120408-pm-turning-insert",
    skuPrefix: "CRZ-CNMG",
    description: "European dual-tone CVD TiCN + Al2O3 coated CNMG 120408-PM inserts engineered for medium-to-heavy CNC turning of carbon steel, alloy steel, and ductile cast iron.",
    vendorTag: "Ceratizit | Likedesign Cutters",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "ceratizit",
    categorySlug: "turning-inserts",
    specs: { Standard: "ISO CNMG 120408", Grade: "CTP1235", Coating: "Dual-Tone CVD", Material: "P20–P35 Steel & Cast Iron", NoseRadius: "0.8 mm" },
    images: ["/images/tools/ceratizit-cnmg-insert.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 31,
    variants: [
      { sku: "CRZ-CNMG120408-PM", optionName: "Nose Radius", optionValue: "0.8mm (-PM Chipbreaker)", price: 2450, mrp: 3100, stockQty: 54 },
      { sku: "CRZ-CNMG120404-PF", optionName: "Nose Radius", optionValue: "0.4mm (-PF Finishing)", price: 2450, mrp: 3100, stockQty: 26 },
    ],
    reviews: [
      { userName: "Manoj Tiwari (Apex Gears)", rating: 5, comment: "Best wear life for 20MnCr5 gear blanks at 220 m/min cutting speed.", verifiedPurchase: true },
    ],
  },
  {
    title: "Tabikut APKT 160408 PDTR TiAlN Milling Carbide Insert (Pack of 10)",
    slug: "tabikut-apkt-160408-pdtr-milling-insert",
    skuPrefix: "TBK-APKT",
    description: "90-degree positive rake shoulder milling carbide inserts for BAP400R cutters. Provides low cutting forces and clean wall squareness on VMC machining centers.",
    vendorTag: "Tabikut | Likedesign Cutters",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "milling-inserts",
    specs: { Standard: "APKT 160408", Grade: "TP3500", Coating: "TiAlN PVD", Application: "Shoulder & Slotting" },
    images: ["/images/tools/tabikut-apkt-milling.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.6,
    reviewCount: 15,
    variants: [
      { sku: "TBK-APKT160408-PK10", optionName: "Grade", optionValue: "Steel / SS Universal (Pack of 10)", price: 1490, mrp: 1950, stockQty: 48 },
      { sku: "TBK-APKT160408-ALU", optionName: "Grade", optionValue: "Uncoated Polish Aluminum (Pack of 10)", price: 1620, mrp: 2100, stockQty: 14 },
    ],
  },
  {
    title: "Turnmax MGMN 300-M 3mm Carbide Parting & Grooving Insert (Pack of 10)",
    slug: "turnmax-mgmn-300-m-grooving-insert",
    skuPrefix: "TMX-MGMN",
    description: "Double-ended 3.0mm carbide parting-off and external grooving inserts compatible with MGEHR/MGIVR holders. Smooth chip curl reduces parting chatter.",
    vendorTag: "Turnmax | Likedesign Cutters",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "grooving-inserts",
    specs: { Standard: "MGMN 300-M", Width: "3.0 mm", Coating: "TiN + TiAlN", Application: "Grooving & Parting" },
    images: ["/images/tools/turnmax-mgmn-grooving.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 11,
    variants: [
      { sku: "TMX-MGMN300-M-PK10", optionName: "Groove Width", optionValue: "3.0 mm (Pack of 10)", price: 1150, mrp: 1480, stockQty: 39 },
      { sku: "TMX-MGMN200-G-PK10", optionName: "Groove Width", optionValue: "2.0 mm (Pack of 10)", price: 1120, mrp: 1450, stockQty: 3 },
    ],
  },
  {
    title: "Mars-Tech DIN6499B Class AA 0.010 Micron ER32 Precision Spring Collet",
    slug: "mars-tech-din6499b-aa-er32-precision-collet",
    skuPrefix: "MT-ER32",
    description: "Ultra-precision double-ground 65Mn spring steel ER32 collets conforming to DIN 6499B Class AA with ≤0.010mm TIR runout accuracy for carbide endmills and reamers.",
    vendorTag: "Mars-Tech | Likedesign Cutters",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-collets",
    specs: { Standard: "DIN 6499B Class AA", "Runout Accuracy": "≤ 0.010 mm (10 Micron)", Material: "65Mn Alloy Spring Steel", Series: "ER32" },
    images: ["/images/tools/mars-er32-collet.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 28,
    variants: [
      { sku: "MT-ER32-06MM", optionName: "Bore Size", optionValue: "6 mm", price: 425, mrp: 580, stockQty: 95 },
      { sku: "MT-ER32-08MM", optionName: "Bore Size", optionValue: "8 mm", price: 425, mrp: 580, stockQty: 80 },
      { sku: "MT-ER32-10MM", optionName: "Bore Size", optionValue: "10 mm", price: 425, mrp: 580, stockQty: 110 },
      { sku: "MT-ER32-12MM", optionName: "Bore Size", optionValue: "12 mm", price: 425, mrp: 580, stockQty: 75 },
      { sku: "MT-ER32-16MM", optionName: "Bore Size", optionValue: "16 mm", price: 445, mrp: 600, stockQty: 52 },
      { sku: "MT-ER32-20MM", optionName: "Bore Size", optionValue: "20 mm", price: 465, mrp: 640, stockQty: 40 },
    ],
    reviews: [
      { userName: "Harpreet Singh (Ludhiana Toolings)", rating: 5, comment: "Checked with Mitutoyo dial test indicator on BT40 holder — runout came at 0.008mm. Solid value.", verifiedPurchase: true },
    ],
  },
  {
    title: "Mars-Tech DIN6499B Class AA ER16 High-Speed Engraving Collet",
    slug: "mars-tech-er16-aa-precision-collet",
    skuPrefix: "MT-ER16",
    description: "Cryo-treated ER16 AA collets rated for high-RPM PCB, mold engraving, and micro-endmill VMC spindles.",
    vendorTag: "Mars-Tech | Likedesign Cutters",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-collets",
    specs: { Standard: "DIN 6499B Class AA", "Runout Accuracy": "≤ 0.008 mm", Series: "ER16", Material: "65Mn Spring Steel" },
    images: ["/images/tools/mars-er16-collet.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 14,
    variants: [
      { sku: "MT-ER16-03MM", optionName: "Bore Size", optionValue: "3 mm", price: 360, mrp: 490, stockQty: 60 },
      { sku: "MT-ER16-06MM", optionName: "Bore Size", optionValue: "6 mm", price: 360, mrp: 490, stockQty: 88 },
      { sku: "MT-ER16-10MM", optionName: "Bore Size", optionValue: "10 mm", price: 375, mrp: 510, stockQty: 44 },
    ],
  },
  {
    title: "Mars-Tech Balanced ER32 UM / ER16 A Clamping Collet Nut (M40x1.5)",
    slug: "mars-tech-er32-um-clamping-nut",
    skuPrefix: "MT-ERNUT",
    description: "Dynamic G2.5 balanced 42CrMo hardened ER clamping nut with internal eccentric ring for reliable collet ejection and zero slippage.",
    vendorTag: "Mars-Tech | Likedesign Cutters",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-nuts",
    specs: { Series: "ER32-UM / ER16-A", Material: "42CrMo Black Oxide", Hardness: "48–52 HRC", Balance: "G2.5 @ 20,000 RPM" },
    images: ["/images/tools/mars-er32-nut.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.6,
    reviewCount: 9,
    variants: [
      { sku: "MT-NUT-ER32UM", optionName: "Nut Size", optionValue: "ER32-UM (M40 x 1.5)", price: 480, mrp: 650, stockQty: 72 },
      { sku: "MT-NUT-ER16A", optionName: "Nut Size", optionValue: "ER16-A (Hex M22 x 1.5)", price: 390, mrp: 520, stockQty: 55 },
      { sku: "MT-NUT-ER40UM", optionName: "Nut Size", optionValue: "ER40-UM (M50 x 1.5)", price: 620, mrp: 820, stockQty: 28 },
    ],
  },
  {
    title: "Mars-Tech Hardened ER32 UM / ER25 Hook C-Spanner Wrench",
    slug: "mars-tech-er32-um-hook-spanner",
    skuPrefix: "MT-SPAN",
    description: "Drop-forged alloy steel ER clamping wrench with non-slip grip handle to tighten ER32 UM and ER40 UM collet nuts without damaging slots.",
    vendorTag: "Mars-Tech | Likedesign Cutters",
    hsnCode: "82041120",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-spanners",
    specs: { Material: "Drop Forged Cr-V", Hardness: "45 HRC", Grip: "Oil-Resistant Non-Slip" },
    images: ["/images/tools/mars-er-spanner.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 7,
    variants: [
      { sku: "MT-SPAN-ER32UM", optionName: "Spanner Size", optionValue: "ER32 UM", price: 340, mrp: 450, stockQty: 50 },
      { sku: "MT-SPAN-ER40UM", optionName: "Spanner Size", optionValue: "ER40 UM", price: 420, mrp: 560, stockQty: 22 },
    ],
  },
  {
    title: "ACCkee MAS403 BT40 45° / 60° Through-Coolant Spindle Pull Stud",
    slug: "acckee-mas403-bt40-pull-stud",
    skuPrefix: "ACK-PS",
    description: "Case-hardened 20CrMnTi alloy steel BT40 retention knob precision-ground on critical taper contact faces for Fanuc, Mazak, and BFW VMC spindles.",
    vendorTag: "ACCkee | Likedesign Cutters",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "acckee",
    categorySlug: "pull-studs",
    specs: { Standard: "MAS403 P40T-1", "Spindle Taper": "BT40 (M16 Thread)", Material: "20CrMnTi Case Hardened", Coolant: "Through-Hole & Solid" },
    images: ["/images/tools/acckee-bt40-pull-stud.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 21,
    variants: [
      { sku: "ACK-BT40-45DEG", optionName: "Angle / Spec", optionValue: "BT40 45° (MAS403 P40T-1)", price: 285, mrp: 390, stockQty: 180 },
      { sku: "ACK-BT40-60DEG", optionName: "Angle / Spec", optionValue: "BT40 60° (Mazak / CAT40)", price: 295, mrp: 410, stockQty: 95 },
      { sku: "ACK-BT40-90DEG", optionName: "Angle / Spec", optionValue: "BT40 90° (P40T-2)", price: 295, mrp: 410, stockQty: 4 },
    ],
  },
  {
    title: "Mars-Tech G2.5 Balanced BT40-ER32-100L CNC Collet Chuck Tool Holder",
    slug: "mars-tech-bt40-er32-100l-tool-holder",
    skuPrefix: "MT-BT40",
    description: "AT3 taper accuracy BT40-ER32-100mm balanced collet chuck built from 20CrMnTi carburized steel for high-speed VMC milling and drilling.",
    vendorTag: "Mars-Tech | Likedesign Cutters",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "bt-40-holders",
    specs: { Taper: "BT40 MAS403 (AT3)", Series: "ER32 (2–20mm)", Balance: "G2.5 @ 25,000 RPM", GaugeLength: "70mm / 100mm" },
    images: ["/images/tools/mars-bt40-er32-holder.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 18,
    variants: [
      { sku: "MT-BT40-ER32-70L", optionName: "Projection Length", optionValue: "BT40-ER32-70L", price: 2150, mrp: 2850, stockQty: 36 },
      { sku: "MT-BT40-ER32-100L", optionName: "Projection Length", optionValue: "BT40-ER32-100L", price: 2350, mrp: 3100, stockQty: 24 },
    ],
  },
  {
    title: "CRM Universal BT40 / CAT40 Tool-Boy Vertical & Horizontal Locking Fixture",
    slug: "crm-bt40-tool-locking-fixture",
    skuPrefix: "CRM-LOCK",
    description: "Heavy-duty cast aluminum & hardened steel BT40 holder clamping block for safe torque tightening of ER nuts and retention knobs without scoring spindle tapers.",
    vendorTag: "CRM | Likedesign Cutters",
    hsnCode: "84662000",
    gstRate: 18,
    brandSlug: "crm",
    categorySlug: "locking-devices",
    specs: { "Taper Compatibility": "BT40 / CAT40 / ISO40", Orientation: "Dual Vertical & Horizontal", Body: "Needle Roller Clamping" },
    images: ["/images/tools/crm-bt40-locking-fixture.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 12,
    variants: [
      { sku: "CRM-LOCK-BT40", optionName: "Taper Fit", optionValue: "BT40 / ISO40", price: 3250, mrp: 4200, stockQty: 14 },
      { sku: "CRM-LOCK-BT50", optionName: "Taper Fit", optionValue: "BT50 Heavy Duty", price: 4650, mrp: 5800, stockQty: 6 },
    ],
  },
  {
    title: "TURBOCUT 6mm Solid Carbide 4-Flute Endmill 60 HRC AlTiN Coated",
    slug: "turbocut-6mm-solid-carbide-endmill-60-hrc",
    skuPrefix: "TBC-EM60",
    description: "Sub-micron tungsten carbide 4-flute square endmill with AlTiN nano-coating engineered for hardened tool steels up to 60 HRC, P20 molds, and stainless alloys.",
    vendorTag: "TURBOCUT | Likedesign Cutters",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "endmill-60-hrc",
    specs: { Material: "0.4µm Tungsten Carbide", Hardness: "60 HRC", Flutes: "4 Flutes (35° Helix)", Coating: "AlTiN Bronze/Violet" },
    images: ["/images/tools/turbocut-endmill-60hrc.svg", "/images/tools/turbocut-roughing-endmill.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 13,
    variants: [
      { sku: "TBC-EM60-06X50", optionName: "Overall Length", optionValue: "6mm × 50L (Standard)", price: 590, mrp: 820, stockQty: 140 },
      { sku: "TBC-EM60-06X75", optionName: "Overall Length", optionValue: "6mm × 75L (Long Reach)", price: 890, mrp: 1180, stockQty: 45 },
      { sku: "TBC-EM60-06X100", optionName: "Overall Length", optionValue: "6mm × 100L (Extra Long)", price: 1145, mrp: 1490, stockQty: 0 },
    ],
    reviews: [
      { userName: "Ankur Sharma (Die & Mold Tech)", rating: 5, comment: "Zero corner chipping in H13 pre-hardened cavity roughing and finishing.", verifiedPurchase: true },
    ],
  },
  {
    title: "TURBOCUT 8mm 2-Flute Solid Carbide Ballnose Cutter 55 HRC",
    slug: "turbocut-8mm-solid-carbide-ballnose-55-hrc",
    skuPrefix: "TBC-BN55",
    description: "Precision 2-flute solid carbide ballnose endmill with ±0.005mm ball radius tolerance for 3D die & mold surface contouring.",
    vendorTag: "TURBOCUT | Likedesign Cutters",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "ballnose-55-hrc",
    specs: { Material: "Micro-Grain Carbide", Hardness: "55 HRC", Flutes: "2 Flutes Ballnose", Coating: "TiSiN" },
    images: ["/images/tools/turbocut-ballnose-55hrc.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 16,
    variants: [
      { sku: "TBC-BN55-R3X50", optionName: "Diameter", optionValue: "6mm (R3.0) × 50L", price: 640, mrp: 880, stockQty: 62 },
      { sku: "TBC-BN55-R4X60", optionName: "Diameter", optionValue: "8mm (R4.0) × 60L", price: 980, mrp: 1320, stockQty: 38 },
      { sku: "TBC-BN55-R5X75", optionName: "Diameter", optionValue: "10mm (R5.0) × 75L", price: 1420, mrp: 1890, stockQty: 21 },
    ],
  },
  {
    title: "TURBOCUT 12mm Corrugated Carbide Roughing Endmill (55 HRC)",
    slug: "turbocut-12mm-carbide-roughing-endmill",
    skuPrefix: "TBC-RGH",
    description: "Fine-pitch serrated chipbreaker profile roughing endmill for rapid high-MRR pocketing in MS, EN24, and SS316 with low spindle load.",
    vendorTag: "TURBOCUT | Likedesign Cutters",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "roughing-endmills",
    specs: { Material: "Solid Carbide", Hardness: "55 HRC", Flutes: "4 Flutes Chipbreaker", Coating: "AlCrN" },
    images: ["/images/tools/turbocut-roughing-endmill.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 8,
    variants: [
      { sku: "TBC-RGH-10X75", optionName: "Diameter", optionValue: "10mm × 75L", price: 1680, mrp: 2200, stockQty: 0 },
      { sku: "TBC-RGH-12X75", optionName: "Diameter", optionValue: "12mm × 75L", price: 2290, mrp: 2950, stockQty: 0 },
    ],
  },
  {
    title: "Turnmax BAP400R 50mm 4-Flute Indexable Face & Shoulder Milling Cutter",
    slug: "turnmax-bap400r-50mm-face-mill-cutter",
    skuPrefix: "TMX-BAP",
    description: "90-degree indexable face & shoulder mill body compatible with APMT1604/APKT1604 carbide inserts. Heat-treated 42CrMo body with FMB22 arbor bore.",
    vendorTag: "Turnmax | Likedesign Cutters",
    hsnCode: "82077010",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "face-mill-cutters",
    specs: { "Insert Type": "APMT1604 / APKT1604", "Arbor Bore": "22 mm (FMB22)", Flutes: "4 Flutes", Material: "42CrMo Hardened" },
    images: ["/images/tools/turnmax-face-mill.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 10,
    variants: [
      { sku: "TMX-BAP400R-50-4T", optionName: "Diameter", optionValue: "50mm (4 Flute, 22mm Bore)", price: 2490, mrp: 3250, stockQty: 19 },
      { sku: "TMX-BAP400R-63-5T", optionName: "Diameter", optionValue: "63mm (5 Flute, 22mm Bore)", price: 2980, mrp: 3900, stockQty: 11 },
    ],
  },
  {
    title: "Turnmax 2D / 3D Indexable U-Drill Waterline Through-Coolant Body",
    slug: "turnmax-indexable-u-drill-3d-through-coolant",
    skuPrefix: "TMX-UDR",
    description: "High-speed indexable U-drill with internal twin coolant holes and WC/SPMG insert pockets for rapid hole-making without center drilling.",
    vendorTag: "Turnmax | Likedesign Cutters",
    hsnCode: "82075000",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "u-drills",
    specs: { Depth: "3D (3×Diameter)", Coolant: "Internal Dual Through-Coolant", "Insert Compatibility": "WCMX / SPMG", Shank: "25mm Weldon Flat" },
    images: ["/images/tools/turnmax-u-drill.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 17,
    variants: [
      { sku: "TMX-UDR-16MM-3D", optionName: "Drill Diameter", optionValue: "16 mm (3D)", price: 3150, mrp: 4100, stockQty: 15 },
      { sku: "TMX-UDR-20MM-3D", optionName: "Drill Diameter", optionValue: "20 mm (3D)", price: 3450, mrp: 4500, stockQty: 12 },
      { sku: "TMX-UDR-25MM-3D", optionName: "Drill Diameter", optionValue: "25 mm (3D)", price: 3890, mrp: 5100, stockQty: 8 },
    ],
  },
  {
    title: "Yuzuki 25-Piece HSS-Co5% M35 Cobalt Twist Drill Set (1mm – 13mm)",
    slug: "yuzuki-25-piece-hss-m35-cobalt-drill-set",
    skuPrefix: "YZK-M35",
    description: "DIN338 industrial M35 5% Cobalt ground twist drill bit set with 135-degree split point for stainless steel, cast iron, and high-tensile alloys.",
    vendorTag: "Yuzuki | Likedesign Cutters",
    hsnCode: "82075000",
    gstRate: 18,
    brandSlug: "yuzuki",
    categorySlug: "cobalt-twist-drills",
    specs: { Material: "HSS-Co5% (M35)", "Point Angle": "135° Split Point", Standard: "DIN 338", Pieces: "25 Drills (1.0–13.0mm by 0.5mm)" },
    images: ["/images/tools/yuzuki-m35-drill-set.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 22,
    variants: [
      { sku: "YZK-M35-SET25", optionName: "Set Range", optionValue: "1.0mm – 13.0mm (25 Pcs Metal Case)", price: 3650, mrp: 4800, stockQty: 27 },
    ],
  },
  {
    title: "Insize 1108-150 Digital Vernier Caliper 0–150mm (0.01mm Resolution)",
    slug: "insize-1108-150-digital-vernier-caliper",
    skuPrefix: "INS-1108",
    description: "Hardened stainless steel digital caliper with 0.01mm resolution, ±0.02mm accuracy, inch/mm conversion, and factory inspection certificate.",
    vendorTag: "Insize | Likedesign Cutters",
    hsnCode: "90173010",
    gstRate: 18,
    brandSlug: "insize",
    categorySlug: "metrology",
    specs: { Range: "0 – 150 mm / 0 – 6\"", Resolution: "0.01 mm", Accuracy: "± 0.02 mm", Material: "Hardened Stainless Steel" },
    images: ["/images/tools/insize-digital-caliper.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 41,
    variants: [
      { sku: "INS-1108-150", optionName: "Measuring Range", optionValue: "0–150 mm", price: 2490, mrp: 3150, stockQty: 46 },
      { sku: "INS-1108-200", optionName: "Measuring Range", optionValue: "0–200 mm", price: 3890, mrp: 4850, stockQty: 19 },
    ],
    reviews: [
      { userName: "Kiran Deshmukh (QC Head)", rating: 5, comment: "Smooth thumb roller and repeatable zero calibration. Comes with Insize traceable certificate.", verifiedPurchase: true },
    ],
  },
  {
    title: "Insize 3203-25A Precision Outside Micrometer 0–25mm (0.01mm)",
    slug: "insize-3203-25a-outside-micrometer",
    skuPrefix: "INS-3203",
    description: "Carbide-tipped measuring faces with ratchet stop and spindle lock, satin-chrome graduations, and heat-insulated frame.",
    vendorTag: "Insize | Likedesign Cutters",
    hsnCode: "90173021",
    gstRate: 18,
    brandSlug: "insize",
    categorySlug: "gauges",
    specs: { Range: "0 – 25 mm", Graduation: "0.01 mm", Faces: "Carbide Tipped", Accuracy: "± 0.002 mm" },
    images: ["/images/tools/insize-outside-micrometer.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 15,
    variants: [
      { sku: "INS-3203-25A", optionName: "Range", optionValue: "0 – 25 mm", price: 1590, mrp: 2050, stockQty: 33 },
      { sku: "INS-3203-50A", optionName: "Range", optionValue: "25 – 50 mm", price: 2050, mrp: 2650, stockQty: 14 },
    ],
  },
  {
    title: "Turnmax S20R-MCLNR12 Internal CNC Carbide-Damped Boring Bar",
    slug: "turnmax-s20r-mclnr12-boring-bar",
    skuPrefix: "TMX-BOR",
    description: "20mm shank internal lathe boring bar for CNMG 1204 inserts with anti-vibration alloy steel construction and internal coolant passage.",
    vendorTag: "Turnmax | Likedesign Cutters",
    hsnCode: "82078000",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "boring-bars",
    specs: { Shank: "20 mm", Insert: "CNMG 120404 / 120408", Clamping: "M-Type Top & Hole", MinBore: "25 mm" },
    images: ["/images/tools/turnmax-boring-bar.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 7,
    variants: [
      { sku: "TMX-S20R-MCLNR12", optionName: "Shank Diameter", optionValue: "20 mm (S20R-MCLNR12)", price: 1790, mrp: 2350, stockQty: 22 },
      { sku: "TMX-S25S-MCLNR12", optionName: "Shank Diameter", optionValue: "25 mm (S25S-MCLNR12)", price: 2150, mrp: 2800, stockQty: 16 },
    ],
  },
  {
    title: "Yuzuki HSS-E Spiral Flute Machine Tap (TiN Coated, M6 / M8 / M10)",
    slug: "yuzuki-hss-e-spiral-flute-machine-tap",
    skuPrefix: "YZK-TAP",
    description: "DIN371/376 HSS-E 5% Cobalt spiral-flute machine tap designed for blind-hole CNC rigid tapping in mild steel, stainless steel, and aluminum.",
    vendorTag: "Yuzuki | Likedesign Cutters",
    hsnCode: "82074090",
    gstRate: 18,
    brandSlug: "yuzuki",
    categorySlug: "machine-taps",
    specs: { Material: "HSS-E Cobalt", Standard: "DIN 371 / 376", Coating: "TiN Gold", Application: "Blind Hole Spiral Flute" },
    images: ["/images/tools/yuzuki-machine-tap.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 12,
    variants: [
      { sku: "YZK-TAP-M6X10", optionName: "Thread Size", optionValue: "M6 × 1.0", price: 340, mrp: 450, stockQty: 75 },
      { sku: "YZK-TAP-M8X125", optionName: "Thread Size", optionValue: "M8 × 1.25", price: 410, mrp: 540, stockQty: 62 },
      { sku: "YZK-TAP-M10X15", optionName: "Thread Size", optionValue: "M10 × 1.5", price: 540, mrp: 710, stockQty: 48 },
    ],
  },
  {
    title: "Eastman 9-Piece Long Arm Ball-End Hex Allen Key Set (CR-V)",
    slug: "eastman-9-piece-long-arm-ball-end-allen-key-set",
    skuPrefix: "EST-AK9",
    description: "Extra-long Cr-V heat-treated metric hex wrench set (1.5mm to 10mm) with 25-degree ball-end entry for tight CNC fixture clamping bolts.",
    vendorTag: "Eastman | Likedesign Cutters",
    hsnCode: "82041120",
    gstRate: 18,
    brandSlug: "eastman",
    categorySlug: "hex-allen-keys",
    specs: { "Sizes Included": "1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 mm", Material: "Chrome Vanadium (Cr-V)", "Arm Style": "Extra Long Ball-End" },
    images: ["/images/tools/eastman-allen-key-set.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 14,
    variants: [
      { sku: "EST-AK9-MM", optionName: "Set Type", optionValue: "9 Pcs Metric (1.5–10mm)", price: 460, mrp: 620, stockQty: 90 },
    ],
  },
  {
    title: "TURBOCUT 90° Solid Carbide V-Groove CNC Router & Engraving Bit (6mm Shank)",
    slug: "turbocut-90-deg-solid-carbide-v-groove-cnc-router-bit",
    skuPrefix: "TBC-VBIT",
    description: "Precision ground solid tungsten carbide V-groove engraving and chamfering router bit for aluminum composite panels, acrylic, hardwood, and brass signage.",
    vendorTag: "TURBOCUT | Likedesign Cutters",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "v-groove-engraving-bits",
    specs: { "Shank Diameter": "6.0 mm", Angle: "90° V-Groove", Material: "Solid Tungsten Carbide" },
    images: ["/images/tools/turbocut-vbit-router.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 6,
    variants: [
      { sku: "TBC-VBIT-90-16", optionName: "Cut Diameter", optionValue: "16mm × 90° (6mm Shank)", price: 495, mrp: 680, stockQty: 44 },
      { sku: "TBC-VBIT-90-22", optionName: "Cut Diameter", optionValue: "22mm × 90° (6mm Shank)", price: 625, mrp: 850, stockQty: 29 },
    ],
  },
  {
    title: "OKS 390 High-Performance Cutting & Tapping Spray Oil (400ml)",
    slug: "oks-390-cutting-tapping-spray-oil-400ml",
    skuPrefix: "OKS-390",
    description: "Chlorine-free synthetic extreme-pressure cutting and tapping aerosol formulated for stainless steel threading, reaming, and deep hole drilling.",
    vendorTag: "OKS | Likedesign Cutters",
    hsnCode: "34031900",
    gstRate: 18,
    brandSlug: "oks",
    categorySlug: "cutting-tapping-oils",
    specs: { "Net Volume": "400 ml Aerosol Can", Base: "EP Synthetic Additive", Application: "Tapping, Drilling, Reaming SS/Steel" },
    images: ["/images/tools/oks-cutting-oil.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 19,
    variants: [
      { sku: "OKS-390-400ML", optionName: "Pack Size", optionValue: "Single Can (400 ml)", price: 490, mrp: 650, stockQty: 78 },
      { sku: "OKS-390-BOX4", optionName: "Pack Size", optionValue: "Workshop Pack of 4", price: 1840, mrp: 2600, stockQty: 20 },
    ],
  },
  {
    title: "Z Premium ISO VG-32 High-Speed CNC Spindle & Way Oil (5 Litre)",
    slug: "z-premium-iso-vg-32-cnc-spindle-oil-5l",
    skuPrefix: "ZPR-VG32",
    description: "Ultra-low-viscosity anti-wear CNC spindle oil with thermal oxidation stability and demulsibility for high-RPM VMC spindles and precision guideways.",
    vendorTag: "Z Premium | Likedesign Cutters",
    hsnCode: "27101980",
    gstRate: 18,
    brandSlug: "z-premium",
    categorySlug: "spindle-way-lubricants",
    specs: { "Viscosity Grade": "ISO VG-32", Container: "5 Litre Industrial Pack", "Flash Point": "210°C" },
    images: ["/images/tools/z-premium-spindle-oil.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 8,
    variants: [
      { sku: "ZPR-VG32-5L", optionName: "Volume", optionValue: "5 Litre Can", price: 1350, mrp: 1750, stockQty: 31 },
    ],
  },
];

const HERO_BANNERS = [
  {
    badge: "ISO GRADE CARBIDE INSERTS",
    title: "Tabikut & Ceratizit Threading, Turning & Milling Inserts",
    subtitle: "11IR 1.5 ISO, 16ER/IR, CNMG 120408-PM & APKT 1604 packs in stock with same-day Pan-India dispatch and 18% GST tax invoice.",
    ctaLabel: "Shop Carbide Inserts",
    ctaHref: "/collections/carbide-insert",
    secondaryLabel: "Browse Threading Inserts",
    secondaryHref: "/collections/threading-inserts",
    imageUrl: "/images/banners/hero-cnc-inserts.svg",
    themeBg: "#111827",
    displayOrder: 1,
    isActive: true,
  },
  {
    badge: "DIN 6499B CLASS AA · 0.010 MICRON",
    title: "Ultra-Precision Mars-Tech ER32 & ER16 Spring Collets",
    subtitle: "Double-ground 65Mn spring steel collets from 3mm to 20mm bore sizes, engineered for zero chatter up to 25,000 RPM.",
    ctaLabel: "Explore ER Collets",
    ctaHref: "/collections/er-collets",
    secondaryLabel: "Browse Machine Accessories",
    secondaryHref: "/collections/machine-tools-accessories",
    imageUrl: "/images/banners/banner-precision-collets.svg",
    themeBg: "#FFFBEB",
    displayOrder: 2,
    isActive: true,
  },
  {
    badge: "VMC & HMC SPINDLE TOOLING",
    title: "BT-40 Holders, CAT40 Pull Studs & CRM Locking Fixtures",
    subtitle: "G2.5 balanced MAS403 BT40-ER32 collet chucks, Mazak retention knobs, ER nuts, and hook spanners ready for dispatch.",
    ctaLabel: "Shop Machine Accessories",
    ctaHref: "/collections/machine-tools-accessories",
    secondaryLabel: "Explore BT-40 Holders",
    secondaryHref: "/collections/bt-40-holders",
    imageUrl: "/images/banners/banner-carbide-grades.svg",
    themeBg: "#18181B",
    displayOrder: 3,
    isActive: true,
  },
  {
    badge: "FIRST ORDER OFFER · CODE FIRST100",
    title: "Flat ₹ 100.00 Off + Free Expedited Shipping Above ₹ 2,000",
    subtitle: "Transparent tiered shipping across India: ₹100 up to ₹500, ₹50 up to ₹2,000, and Free Expedited Shipping above ₹2,000.",
    ctaLabel: "Shop New Arrivals",
    ctaHref: "/collections/new-arrivals",
    secondaryLabel: "View Shipping Policy",
    secondaryHref: "/shipping-fee",
    imageUrl: "/images/banners/hero-cnc-tooling.jpg",
    themeBg: "#111827",
    displayOrder: 4,
    isActive: true,
  },
  {
    badge: "B2B WHOLESALE & 18% GST INPUT CREDIT",
    title: "Bulk CNC Machine Shop Supply & Custom GST Quotations",
    subtitle: "Direct factory-grade pricing on monthly carbide insert boxes, solid carbide endmills, U-drills, and Insize metrology.",
    ctaLabel: "Request Wholesale Quote",
    ctaHref: "/wholesale",
    secondaryLabel: "Track Order",
    secondaryHref: "/track-order",
    imageUrl: "/images/banners/banner-gst-wholesale.svg",
    themeBg: "#F9FAFB",
    displayOrder: 5,
    isActive: true,
  },
];

async function main() {
  console.log("Seeding Likedesign Cutters Industrial Tooling catalog...");

  // 0. Clean up legacy Jaibros/HMRPL user/order records safely if present
  const legacyAdmin = await prisma.user.findUnique({
    where: { email: "admin@jaibrosclone.com" },
  });
  const targetAdminEmail = (
    process.env.ADMIN_BOOTSTRAP_EMAIL?.trim() || "admin@likestorecutters.in"
  ).toLowerCase();
  const targetAdminPassword =
    process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || "Admin@12345";
  const adminPasswordHash = await bcrypt.hash(targetAdminPassword, 12);

  if (legacyAdmin) {
    const targetExists = await prisma.user.findUnique({
      where: { email: targetAdminEmail },
    });
    if (!targetExists) {
      await prisma.user.update({
        where: { id: legacyAdmin.id },
        data: {
          name: "Likedesign Admin",
          email: targetAdminEmail,
          passwordHash: adminPasswordHash,
          companyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
          gstin: "07AABCL1234K1Z8",
          emailVerifiedAt: new Date(),
          isActive: true,
        },
      });
    } else {
      await prisma.user.delete({ where: { id: legacyAdmin.id } });
    }
  }

  await prisma.user.upsert({
    where: { email: targetAdminEmail },
    update: {
      name: "Likedesign Admin",
      phone: "9811000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      companyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
      gstin: "07AABCL1234K1Z8",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
    create: {
      name: "Likedesign Admin",
      email: targetAdminEmail,
      phone: "9811000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      companyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
      gstin: "07AABCL1234K1Z8",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
  });

  // Update any legacy OTP dummy domain emails
  const legacyOtpUsers = await prisma.user.findMany({
    where: { email: { endsWith: "@otp.jaibros.local" } },
  });
  for (const u of legacyOtpUsers) {
    await prisma.user.update({
      where: { id: u.id },
      data: { email: u.email.replace("@otp.jaibros.local", "@otp.likestorecutters.local") },
    });
  }

  // Convert legacy #HMR order prefixes to #LSC cleanly so no HMR branding appears in UI
  const legacyOrders = await prisma.order.findMany({
    where: { orderNumber: { startsWith: "#HMR" } },
  });
  for (const ord of legacyOrders) {
    const newOrderNo = ord.orderNumber.replace(/^#HMR/i, "#LSC");
    const collision = await prisma.order.findUnique({ where: { orderNumber: newOrderNo } });
    if (!collision) {
      await prisma.order.update({
        where: { id: ord.id },
        data: { orderNumber: newOrderNo },
      });
    }
  }

  // 1. Seed Categories & Nested Subcategories
  const categoryIdBySlug = new Map<string, string>();
  for (const topCat of CATEGORIES) {
    const parent = await prisma.category.upsert({
      where: { slug: topCat.slug },
      update: {
        name: topCat.name,
        imageUrl: topCat.imageUrl,
        displayOrder: topCat.displayOrder,
        parentId: null,
      },
      create: {
        name: topCat.name,
        slug: topCat.slug,
        imageUrl: topCat.imageUrl,
        displayOrder: topCat.displayOrder,
        parentId: null,
      },
    });
    categoryIdBySlug.set(parent.slug, parent.id);

    for (const childCat of topCat.children) {
      const child = await prisma.category.upsert({
        where: { slug: childCat.slug },
        update: {
          name: childCat.name,
          imageUrl: childCat.imageUrl,
          displayOrder: childCat.displayOrder,
          parentId: parent.id,
        },
        create: {
          name: childCat.name,
          slug: childCat.slug,
          imageUrl: childCat.imageUrl,
          displayOrder: childCat.displayOrder,
          parentId: parent.id,
        },
      });
      categoryIdBySlug.set(child.slug, child.id);
    }
  }

  // 2. Seed Brands
  const brandIdBySlug = new Map<string, string>();
  for (const b of BRANDS) {
    const brand = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: {
        name: b.name,
        logoUrl: b.logoUrl,
        description: b.description,
      },
      create: {
        name: b.name,
        slug: b.slug,
        logoUrl: b.logoUrl,
        description: b.description,
      },
    });
    brandIdBySlug.set(brand.slug, brand.id);
  }

  // 3. Seed 24 Industrial Products + Variants + Reviews
  for (const item of PRODUCTS) {
    const brandId = brandIdBySlug.get(item.brandSlug);
    const categoryId = categoryIdBySlug.get(item.categorySlug);
    if (!brandId || !categoryId) {
      throw new Error(`Missing brand (${item.brandSlug}) or category (${item.categorySlug}) for ${item.slug}`);
    }

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        title: item.title,
        skuPrefix: item.skuPrefix,
        description: item.description,
        vendorTag: item.vendorTag,
        hsnCode: item.hsnCode,
        gstRate: item.gstRate,
        brandId,
        categoryId,
        specsJson: JSON.stringify(item.specs),
        imagesJson: JSON.stringify(item.images),
        isNewArrival: item.isNewArrival,
        isFeatured: item.isFeatured,
        rating: item.rating,
        reviewCount: item.reviewCount,
      },
      create: {
        title: item.title,
        slug: item.slug,
        skuPrefix: item.skuPrefix,
        description: item.description,
        vendorTag: item.vendorTag,
        hsnCode: item.hsnCode,
        gstRate: item.gstRate,
        brandId,
        categoryId,
        specsJson: JSON.stringify(item.specs),
        imagesJson: JSON.stringify(item.images),
        isNewArrival: item.isNewArrival,
        isFeatured: item.isFeatured,
        rating: item.rating,
        reviewCount: item.reviewCount,
      },
    });

    for (const v of item.variants) {
      await prisma.productVariant.upsert({
        where: { sku: v.sku },
        update: {
          productId: product.id,
          optionName: v.optionName,
          optionValue: v.optionValue,
          price: v.price,
          mrp: v.mrp,
          stockQty: v.stockQty,
        },
        create: {
          productId: product.id,
          sku: v.sku,
          optionName: v.optionName,
          optionValue: v.optionValue,
          price: v.price,
          mrp: v.mrp,
          stockQty: v.stockQty,
        },
      });
    }

    if (item.reviews && item.reviews.length > 0) {
      const existingReviewCount = await prisma.review.count({
        where: { productId: product.id },
      });
      if (existingReviewCount === 0) {
        await prisma.review.createMany({
          data: item.reviews.map((r) => ({
            productId: product.id,
            userName: r.userName,
            rating: r.rating,
            comment: r.comment,
            verifiedPurchase: r.verifiedPurchase,
          })),
        });
      }
    }
  }

  // 4. Seed Coupons
  const coupons = [
    { code: "FIRST100", discountType: "FLAT" as const, value: 100, minOrderValue: 500, isFirstOrderOnly: true, isActive: true },
    { code: "CNC5", discountType: "PERCENT" as const, value: 5, minOrderValue: 2500, isFirstOrderOnly: false, isActive: true },
    { code: "BULK500", discountType: "FLAT" as const, value: 500, minOrderValue: 10000, isFirstOrderOnly: false, isActive: true },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: c,
      create: c,
    });
  }

  // 5. Seed Sample Customer User & Saved Address
  const customerPasswordHash = await bcrypt.hash("Customer@123", 12);
  const customer = await prisma.user.upsert({
    where: { email: "rajesh.sharma@precisioncnc.in" },
    update: {
      name: "Rajesh Sharma",
      phone: "9811000002",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      companyName: "Precision CNC Components Pvt. Ltd.",
      gstin: "07AABCP5678M1Z2",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
    create: {
      name: "Rajesh Sharma",
      email: "rajesh.sharma@precisioncnc.in",
      phone: "9811000002",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      companyName: "Precision CNC Components Pvt. Ltd.",
      gstin: "07AABCP5678M1Z2",
      emailVerifiedAt: new Date(),
      isActive: true,
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: customer.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        fullName: "Rajesh Sharma",
        phone: "9811000002",
        line1: "Plot 18, Okhla Industrial Estate Phase II",
        line2: "Near NSIC Metro Station",
        city: "New Delhi",
        state: "Delhi",
        pincode: "110020",
        isDefault: true,
      },
    });
  }

  // 6. Ensure PaymentTransaction records exist for all seeded/existing orders
  const allOrders = await prisma.order.findMany({
    include: { payments: true },
  });
  for (const ord of allOrders) {
    if (ord.payments.length === 0) {
      await prisma.paymentTransaction.create({
        data: {
          orderId: ord.id,
          provider: ord.paymentMethod,
          gatewayOrderId: ord.razorpayOrderId ?? `seed_ord_${ord.orderNumber.replace("#", "")}`,
          gatewayPaymentId:
            ord.paymentStatus === "PAID"
              ? `seed_pay_${ord.orderNumber.replace("#", "")}`
              : null,
          method: ord.paymentMethod === "COD" ? "cod" : "upi",
          amount: ord.totalAmount,
          currency: "INR",
          status: ord.paymentStatus === "PAID" ? "CAPTURED" : "CREATED",
        },
      });
    }
  }

  // 7. Seed Hero Banners if empty
  const bannerCount = await prisma.heroBanner.count();
  if (bannerCount === 0) {
    await prisma.heroBanner.createMany({ data: HERO_BANNERS });
  }

  // 8. Seed Store Settings defaults
  await prisma.storeSetting.upsert({
    where: { key: "shipping_config" },
    update: {},
    create: {
      key: "shipping_config",
      valueJson: JSON.stringify({
        tier1Max: 500,
        baseFeeUnder500: 100,
        midTierFee: 50,
        freeThreshold: 2000,
        standardLabel: "Standard Shipping",
        freeLabel: "Free Expedited Shipping",
      }),
    },
  });

  const defaultSiteContent = {
    brandName: "Likedesign Cutters",
    legalCompanyName: "Likedesign Cutters Industrial Tooling Pvt. Ltd.",
    sellerGstin: "07AABCL1234K1Z8",
    warehouseState: CURRENT_STORE_STATE,
    address: CURRENT_STORE_ADDRESS,
    phone: "+91-9611025054",
    email: "Thelikedesign@gmail.com",
    whatsappNumber: "919611025054",
    operatingHours: "10:00 AM to 07:00 PM Monday to Saturday",
    announcementText: "Get Rs.100 Flat Discount on your First order. Use code:",
    announcementCode: "FIRST100",
  };

  const existingSiteContent = await prisma.storeSetting.findUnique({
    where: { key: "site_content" },
  });

  if (!existingSiteContent) {
    await prisma.storeSetting.create({
      data: {
        key: "site_content",
        valueJson: JSON.stringify(defaultSiteContent),
      },
    });
  } else {
    await migrateLegacySiteContentSetting(prisma, existingSiteContent);
  }

  // 9. Seed sample Wholesale Inquiry if none exists
  const inquiryCount = await prisma.wholesaleInquiry.count();
  if (inquiryCount === 0) {
    await prisma.wholesaleInquiry.create({
      data: {
        contactName: "Sandeep Verma",
        companyName: "Shakti Automotive Forgings Pvt. Ltd.",
        gstin: "06AABCS9981P1Z4",
        phone: "9810456789",
        email: "procurement@shaktiauto.in",
        requirementsText:
          "Monthly requirement: 50 boxes CNMG 120408-PM, 20 boxes 16ER AG60, and 10 pcs BT40-ER32-100 chucks. Please share B2B GST quotation.",
        status: "NEW",
      },
    });
  }

  console.log("Seed completed successfully for Likedesign Cutters.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
