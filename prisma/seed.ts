import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculateGstBreakdown, calculateShipping, roundCurrency } from "../src/lib/format";

const prisma = new PrismaClient();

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
      {
        name: "Turning Inserts",
        slug: "turning-inserts",
        imageUrl: "/images/tools/cnmg-turning-insert.svg",
        displayOrder: 1,
      },
      {
        name: "Milling Inserts",
        slug: "milling-inserts",
        imageUrl: "/images/tools/3pkt-milling-insert.svg",
        displayOrder: 2,
      },
      {
        name: "Threading Inserts",
        slug: "threading-inserts",
        imageUrl: "/images/tools/carbide-threading-insert.jpg",
        displayOrder: 3,
      },
      {
        name: "Grooving Inserts",
        slug: "grooving-inserts",
        imageUrl: "/images/tools/mgmn-grooving-insert.svg",
        displayOrder: 4,
      },
    ],
  },
  {
    name: "Machine Tools & Accessories",
    slug: "machine-tools-accessories",
    imageUrl: "/images/categories/machine-tools-accessories.svg",
    displayOrder: 2,
    children: [
      {
        name: "ER Collets",
        slug: "er-collets",
        imageUrl: "/images/tools/er32-precision-collet.svg",
        displayOrder: 1,
      },
      {
        name: "ER Nuts",
        slug: "er-nuts",
        imageUrl: "/images/tools/er20-nut-set.svg",
        displayOrder: 2,
      },
      {
        name: "Pull Studs",
        slug: "pull-studs",
        imageUrl: "/images/tools/cat40-pull-stud.svg",
        displayOrder: 3,
      },
      {
        name: "ER Spanners",
        slug: "er-spanners",
        imageUrl: "/images/tools/er16-spanner.svg",
        displayOrder: 4,
      },
      {
        name: "Locking Devices",
        slug: "locking-devices",
        imageUrl: "/images/tools/abt40-locking-device.svg",
        displayOrder: 5,
      },
      {
        name: "BT-40 Holders",
        slug: "bt-40-holders",
        imageUrl: "/images/tools/bt40-er32-holder.svg",
        displayOrder: 6,
      },
    ],
  },
  {
    name: "Machines",
    slug: "machines",
    imageUrl: "/images/categories/machines.svg",
    displayOrder: 3,
    children: [
      {
        name: "Workholding & Fixtures",
        slug: "workholding-fixtures",
        imageUrl: "/images/tools/abt40-locking-device.svg",
        displayOrder: 1,
      },
      {
        name: "Magnetic Bases & Stands",
        slug: "magnetic-bases",
        imageUrl: "/images/tools/dial-test-indicator.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "Carbide Cutters",
    slug: "carbide-cutters",
    imageUrl: "/images/categories/carbide-cutters.svg",
    displayOrder: 4,
    children: [
      {
        name: "Ballnose 55 HRC",
        slug: "ballnose-55-hrc",
        imageUrl: "/images/tools/ballnose-55hrc.svg",
        displayOrder: 1,
      },
      {
        name: "Endmill 60 HRC",
        slug: "endmill-60-hrc",
        imageUrl: "/images/tools/endmill-60hrc.svg",
        displayOrder: 2,
      },
      {
        name: "Roughing Endmills",
        slug: "roughing-endmills",
        imageUrl: "/images/tools/roughing-endmill.svg",
        displayOrder: 3,
      },
    ],
  },
  {
    name: "Inserted Cutters",
    slug: "inserted-cutters",
    imageUrl: "/images/categories/inserted-cutters.svg",
    displayOrder: 5,
    children: [
      {
        name: "Face Mill Cutters",
        slug: "face-mill-cutters",
        imageUrl: "/images/tools/bt40-face-mill-arbor.svg",
        displayOrder: 1,
      },
      {
        name: "Shoulder Milling Cutters",
        slug: "shoulder-milling-cutters",
        imageUrl: "/images/tools/apmt-milling-insert.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "Drills",
    slug: "drills",
    imageUrl: "/images/categories/drills.svg",
    displayOrder: 6,
    children: [
      {
        name: "U Drills",
        slug: "u-drills",
        imageUrl: "/images/tools/u-drill-wc.svg",
        displayOrder: 1,
      },
      {
        name: "Cobalt Twist Drills",
        slug: "cobalt-twist-drills",
        imageUrl: "/images/tools/hss-m35-drill-set.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "Measuring Instruments",
    slug: "measuring-instruments",
    imageUrl: "/images/categories/measuring-instruments.svg",
    displayOrder: 7,
    children: [
      {
        name: "Gauges",
        slug: "gauges",
        imageUrl: "/images/tools/thread-ring-gauge.svg",
        displayOrder: 1,
      },
      {
        name: "Metrology",
        slug: "metrology",
        imageUrl: "/images/tools/insize-digital-caliper.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "Turning",
    slug: "turning",
    imageUrl: "/images/categories/turning.svg",
    displayOrder: 8,
    children: [
      {
        name: "Boring Bars",
        slug: "boring-bars",
        imageUrl: "/images/tools/s20r-boring-bar.svg",
        displayOrder: 1,
      },
      {
        name: "External Turning Holders",
        slug: "external-turning-holders",
        imageUrl: "/images/tools/wtjnr-turning-holder.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "HSS Tools",
    slug: "hss-tools",
    imageUrl: "/images/categories/hss-tools.svg",
    displayOrder: 9,
    children: [
      {
        name: "Machine Taps",
        slug: "machine-taps",
        imageUrl: "/images/tools/hss-spiral-tap.svg",
        displayOrder: 1,
      },
      {
        name: "Chucking Reamers",
        slug: "chucking-reamers",
        imageUrl: "/images/tools/carbide-reamer.svg",
        displayOrder: 2,
      },
    ],
  },
  {
    name: "Hand Tools",
    slug: "hand-tools",
    imageUrl: "/images/categories/hand-tools.svg",
    displayOrder: 10,
    children: [
      {
        name: "Hex & Allen Keys",
        slug: "hex-allen-keys",
        imageUrl: "/images/tools/eastman-allen-key-set.svg",
        displayOrder: 1,
      },
    ],
  },
  {
    name: "Router Tools",
    slug: "router-tools",
    imageUrl: "/images/categories/router-tools.svg",
    displayOrder: 11,
    children: [
      {
        name: "V-Groove Engraving Bits",
        slug: "v-groove-engraving-bits",
        imageUrl: "/images/tools/cnc-vbit-router.svg",
        displayOrder: 1,
      },
    ],
  },
  {
    name: "Oils & Cleaners",
    slug: "oils-cleaners",
    imageUrl: "/images/categories/oils-cleaners.svg",
    displayOrder: 12,
    children: [
      {
        name: "Cutting & Tapping Oils",
        slug: "cutting-tapping-oils",
        imageUrl: "/images/tools/oks-cutting-oil.svg",
        displayOrder: 1,
      },
      {
        name: "Spindle & Way Lubricants",
        slug: "spindle-way-lubricants",
        imageUrl: "/images/tools/z-premium-spindle-oil.svg",
        displayOrder: 2,
      },
    ],
  },
];

const BRANDS = [
  {
    name: "Tabikut",
    slug: "tabikut",
    logoUrl: "/images/brands/tabikut.svg",
    description:
      "High-precision TiN and TiAlN coated ISO carbide turning, milling, and threading inserts.",
  },
  {
    name: "Mars-Tech",
    slug: "mars-tech",
    logoUrl: "/images/brands/mars-tech.svg",
    description:
      "DIN6499B AA grade collets, G2.5 balanced BT40 tool holders, ER clamping nuts, and hook spanners.",
  },
  {
    name: "Insize",
    slug: "insize",
    logoUrl: "/images/brands/insize.svg",
    description:
      "ISO-calibrated digital calipers, outside micrometers, dial gauges, and precision metrology instruments.",
  },
  {
    name: "Ceratizit",
    slug: "ceratizit",
    logoUrl: "/images/brands/ceratizit.svg",
    description:
      "European-grade dual-tone CVD carbide turning inserts and roughing milling geometries.",
  },
  {
    name: "Eastman",
    slug: "eastman",
    logoUrl: "/images/brands/eastman.svg",
    description:
      "Heavy-duty chrome-vanadium workshop hand tools, hex Allen key sets, and torque wrenches.",
  },
  {
    name: "OKS",
    slug: "oks",
    logoUrl: "/images/brands/oks.svg",
    description:
      "Specialty industrial lubricants, tapping sprays, and mold release cleaners.",
  },
  {
    name: "Yuzuki",
    slug: "yuzuki",
    logoUrl: "/images/brands/yuzuki.svg",
    description:
      "Precision HSS-E M35 cobalt drills, machine taps, and workshop dial indicators.",
  },
  {
    name: "Turnmax",
    slug: "turnmax",
    logoUrl: "/images/brands/turnmax.svg",
    description:
      "CNC boring bars, external turning tool holders, indexable U-drills, and grooving systems.",
  },
  {
    name: "TURBOCUT",
    slug: "turbocut",
    logoUrl: "/images/brands/turbocut.svg",
    description:
      "Micro-grain solid carbide 55 HRC ballnose cutters, 60 HRC endmills, and CNC router bits.",
  },
  {
    name: "ACCkee",
    slug: "acckee",
    logoUrl: "/images/brands/acckee.svg",
    description:
      "Hardened alloy steel CAT40, BT40, and MAZAK spindle pull studs and retention knobs.",
  },
  {
    name: "CRM",
    slug: "crm",
    logoUrl: "/images/brands/crm.svg",
    description:
      "Tool-room locking devices, BT40 tool-boy clamping fixtures, and inspection stands.",
  },
  {
    name: "Z Premium",
    slug: "z-premium",
    logoUrl: "/images/brands/z-premium.svg",
    description:
      "ISO VG-32 CNC spindle oils, slideway lubricants, and hydraulic fluids.",
  },
];

const PRODUCTS: SeedProduct[] = [
  {
    title: "11IR 1.5 ISO Internal Threading Tabikut Carbide Insert Pack of 10",
    slug: "11ir-1-5-iso-internal-threading-tabikut-carbide-insert",
    skuPrefix: "TBK-11IR15",
    description:
      "Precision ground full-profile 60-degree ISO metric internal threading carbide inserts (11IR 1.5 ISO) with multi-layer TiN PVD gold coating for stainless steel, alloy steel, and cast iron boring operations.",
    vendorTag: "Tabikut | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "threading-inserts",
    specs: {
      "Insert Code": "11IR 1.5 ISO",
      "Thread Standard": "ISO Metric 60° Full Profile",
      "Pitch Range": "1.50 mm",
      "Inscribed Circle": "6.35 mm (11 mm edge)",
      "Coating": "PVD TiN Gold",
      "Pack Size": "10 Inserts / Box",
    },
    images: [
      "/images/tools/carbide-threading-insert.jpg",
      "/images/tools/16er-ir-threading-insert.svg",
    ],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 14,
    variants: [
      {
        sku: "TBK-11IR-15ISO-PK10",
        optionName: "Pack Size",
        optionValue: "Pack of 10",
        price: 4825,
        mrp: 5400,
        stockQty: 42,
      },
    ],
    reviews: [
      {
        userName: "Vikramjeet Singh (Ludhiana CNC Works)",
        rating: 5,
        comment:
          "Clean crest finish on SS304 hydraulic nuts. Zero chipping even at 120 m/min.",
        verifiedPurchase: true,
      },
      {
        userName: "Suresh Patil (Pune Auto Components)",
        rating: 5,
        comment:
          "Consistent pitch accuracy across the whole box of 10 inserts.",
        verifiedPurchase: true,
      },
    ],
  },
  {
    title: "16ER/IR 1.5 ISO External/Internal Threading Insert Pack of 10",
    slug: "16er-ir-1-5-iso-external-internal-threading-insert",
    skuPrefix: "TBK-16ERIR",
    description:
      "Full-profile 16mm I.C. carbide threading inserts engineered for rigid CNC lathe external (16ER) and internal (16IR) metric threads with sintered chipbreaker geometry.",
    vendorTag: "Tabikut | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "threading-inserts",
    specs: {
      "Series": "16ER / 16IR ISO",
      "Insert Size": "9.525 mm I.C. (16 mm edge)",
      "Grade": "TB2030 PVD TiAlN / TiN",
      "Application": "Carbon Steel, Alloy Steel, SS316",
      "Pack Size": "10 Inserts / Box",
    },
    images: [
      "/images/tools/16er-ir-threading-insert.svg",
      "/images/tools/carbide-threading-insert.jpg",
    ],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 19,
    variants: [
      {
        sku: "TBK-16ER-15ISO-PK10",
        optionName: "Type / Pitch",
        optionValue: "16ER 1.5 ISO (External)",
        price: 4825,
        mrp: 5350,
        stockQty: 36,
      },
      {
        sku: "TBK-16IR-15ISO-PK10",
        optionName: "Type / Pitch",
        optionValue: "16IR 1.5 ISO (Internal)",
        price: 4825,
        mrp: 5350,
        stockQty: 28,
      },
      {
        sku: "TBK-16ER-20ISO-PK10",
        optionName: "Type / Pitch",
        optionValue: "16ER 2.0 ISO (External)",
        price: 4950,
        mrp: 5500,
        stockQty: 20,
      },
      {
        sku: "TBK-16IR-20ISO-PK10",
        optionName: "Type / Pitch",
        optionValue: "16IR 2.0 ISO (Internal)",
        price: 4950,
        mrp: 5500,
        stockQty: 18,
      },
    ],
    reviews: [
      {
        userName: "Ramesh Kulkarni",
        rating: 5,
        comment:
          "Ordered both 16ER 1.5 and 16IR 2.0 variants. Genuine Tabikut grade with GST bill.",
        verifiedPurchase: true,
      },
    ],
  },
  {
    title: "3PKT100408R T20 Grade Milling Insert Pack of 10",
    slug: "3pkt100408r-t20-grade-milling-insert",
    skuPrefix: "TBK-3PKT10",
    description:
      "Three-corner helical positive-rake 3PKT100408R milling insert in tough T20 PVD grade for high-feed shoulder milling, slotting, and plunging on VMC machining centers.",
    vendorTag: "Tabikut | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "milling-inserts",
    specs: {
      "ISO Designation": "3PKT100408R",
      "Grade": "T20 PVD TiAlN",
      "Cutting Edges": "3 Helical Edges",
      "Corner Radius": "0.8 mm",
      "Pack Size": "10 Inserts / Box",
    },
    images: [
      "/images/tools/3pkt-milling-insert.svg",
      "/images/tools/apmt-milling-insert.svg",
    ],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.7,
    reviewCount: 11,
    variants: [
      {
        sku: "TBK-3PKT100408R-T20-PK10",
        optionName: "Pack Size",
        optionValue: "Pack of 10",
        price: 2080,
        mrp: 2400,
        stockQty: 54,
      },
    ],
    reviews: [
      {
        userName: "Manoj Tiwari (Faridabad Die Makers)",
        rating: 5,
        comment:
          "Very economical per cutting edge on P20 mold steel roughing.",
        verifiedPurchase: true,
      },
    ],
  },
  {
    title: "ER 32 COLLET DIN6499B AA 0.010 MICRON High Quality Precision Collet",
    slug: "er-32-collet-din6499b-aa-0-010-micron",
    skuPrefix: "MT-ER32AA",
    description:
      "Ultra-precision DIN6499B Class AA spring collet hardened to 48-52 HRC and double-ground to <= 0.010 mm (10 micron) TIR runout accuracy. Clamping range 3 mm to 20 mm.",
    vendorTag: "Mars-Tech | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-collets",
    specs: {
      "Standard": "DIN 6499B Class AA",
      "Runout Accuracy": "0.010 mm (10 Micron)",
      "Material": "65Mn Alloy Spring Steel",
      "Hardness": "48–52 HRC",
      "Outer Diameter": "33 mm (Overall Length 40 mm)",
    },
    images: [
      "/images/tools/er32-precision-collet.svg",
      "/images/tools/er16-collet-set.svg",
    ],
    isNewArrival: false,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 28,
    variants: [
      { sku: "MT-ER32-3MM", optionName: "Collet Bore Size", optionValue: "ER32 - 3mm", price: 348, mrp: 420, stockQty: 45 },
      { sku: "MT-ER32-4MM", optionName: "Collet Bore Size", optionValue: "ER32 - 4mm", price: 348, mrp: 420, stockQty: 50 },
      { sku: "MT-ER32-6MM", optionName: "Collet Bore Size", optionValue: "ER32 - 6mm", price: 348, mrp: 420, stockQty: 80 },
      { sku: "MT-ER32-8MM", optionName: "Collet Bore Size", optionValue: "ER32 - 8mm", price: 348, mrp: 420, stockQty: 75 },
      { sku: "MT-ER32-10MM", optionName: "Collet Bore Size", optionValue: "ER32 - 10mm", price: 348, mrp: 420, stockQty: 90 },
      { sku: "MT-ER32-12MM", optionName: "Collet Bore Size", optionValue: "ER32 - 12mm", price: 348, mrp: 420, stockQty: 64 },
      { sku: "MT-ER32-16MM", optionName: "Collet Bore Size", optionValue: "ER32 - 16mm", price: 348, mrp: 420, stockQty: 55 },
      { sku: "MT-ER32-20MM", optionName: "Collet Bore Size", optionValue: "ER32 - 20mm", price: 348, mrp: 420, stockQty: 40 },
    ],
    reviews: [
      {
        userName: "Anil Deshmukh (Bhosari Toolings)",
        rating: 5,
        comment:
          "Checked on dial gauge in BT40 holder — dead under 8 microns on 10mm & 12mm bores.",
        verifiedPurchase: true,
      },
      {
        userName: "Deepak Garg",
        rating: 5,
        comment: "Best value AA collet in India. Zero chatter during finish passes.",
        verifiedPurchase: true,
      },
    ],
  },
  {
    title: "Mars-Tech ER Nut ER20 A/M/UM Type Pack of 1",
    slug: "mars-tech-er-nut-er20-a-m-um-type",
    skuPrefix: "MT-NUT20",
    description:
      "Dynamically balanced black-oxide alloy steel ER20 clamping nut featuring precision ground eccentric internal retention ring for secure collet seating.",
    vendorTag: "Mars-Tech | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-nuts",
    specs: {
      "Series": "ER20 (M25 x 1.5 Thread)",
      "Material": "42CrMo Hardened Steel",
      "Finish": "Black Oxide Anti-Rust",
      "Hardness": "52–56 HRC",
    },
    images: ["/images/tools/er20-nut-set.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 9,
    variants: [
      { sku: "MT-ER20-NUT-A", optionName: "Nut Type", optionValue: "A Type (Hex)", price: 210, mrp: 260, stockQty: 70 },
      { sku: "MT-ER20-NUT-M", optionName: "Nut Type", optionValue: "M Type (Mini Slotted)", price: 210, mrp: 260, stockQty: 45 },
      { sku: "MT-ER20-NUT-UM", optionName: "Nut Type", optionValue: "UM Type (Heavy Notch)", price: 225, mrp: 280, stockQty: 52 },
    ],
    reviews: [
      {
        userName: "Harpreet Singh",
        rating: 5,
        comment: "Smooth thread engagement on our ER20 spindle extensions.",
        verifiedPurchase: true,
      },
    ],
  },
  {
    title: "CAT/CT 40 Pull Stud With Hole and Without Hole",
    slug: "cat-ct-40-pull-stud-with-hole-and-without-hole",
    skuPrefix: "ACK-CAT40",
    description:
      "Case-hardened 20CrMnTi precision retention knob for CAT40 / CT40 VMC spindles with concentricity <= 0.005 mm. Available in coolant-through bore and solid versions.",
    vendorTag: "ACCkee | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "acckee",
    categorySlug: "pull-studs",
    specs: {
      "Taper Fit": "CAT40 / CT40 (5/8-11 UNC Thread)",
      "Material": "20CrMnTi Carburized Steel",
      "Core Hardness": "58 HRC",
      "Head Angle": "45° Retention Flange",
    },
    images: ["/images/tools/cat40-pull-stud.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 12,
    variants: [
      { sku: "ACK-CAT40-NOHOLE", optionName: "Coolant Variant", optionValue: "Without Hole (Solid)", price: 192, mrp: 240, stockQty: 110 },
      { sku: "ACK-CAT40-WITHHOLE", optionName: "Coolant Variant", optionValue: "With Through Hole", price: 215, mrp: 265, stockQty: 85 },
    ],
  },
  {
    title: "MAZAK BT40 Pull Stud",
    slug: "mazak-bt40-pull-stud",
    skuPrefix: "ACK-MZK40",
    description:
      "OEM-spec MAZAK BT40 45-degree retention knob with M16 drawbar thread, ground pilot diameter, and high tensile pull force capacity.",
    vendorTag: "ACCkee | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "acckee",
    categorySlug: "pull-studs",
    specs: {
      "Machine Compatibility": "Mazak VCN / Nexus BT40",
      "Drawbar Thread": "M16 x 2.0",
      "Angle": "45 Degrees",
      "Material": "SNCM420 Alloy Steel",
    },
    images: ["/images/tools/mazak-bt40-pull-stud.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 7,
    variants: [
      { sku: "ACK-MAZAK-BT40-HOLE", optionName: "Variant", optionValue: "With Coolant Hole", price: 181, mrp: 230, stockQty: 64 },
      { sku: "ACK-MAZAK-BT40-SOLID", optionName: "Variant", optionValue: "Without Hole (Solid)", price: 181, mrp: 230, stockQty: 0 },
    ],
  },
  {
    title: "ER16 Spanner M Type / A Type / UM Type",
    slug: "er16-spanner-m-type-a-type-um-type",
    skuPrefix: "MT-SPN16",
    description:
      "Drop-forged Cr-Mo alloy steel tightening wrench for ER16 clamping nuts with non-slip navy PVC dipped handle to prevent nut rounding during tool changes.",
    vendorTag: "Mars-Tech | HMRPL",
    hsnCode: "82041120",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-spanners",
    specs: {
      "Fit Size": "ER16 Clamping Nuts",
      "Construction": "Drop-Forged Carbon Steel",
      "Finish": "Black Phosphate + PVC Grip",
    },
    images: ["/images/tools/er16-spanner.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 8,
    variants: [
      { sku: "MT-SPN-ER16-M", optionName: "Spanner Type", optionValue: "M Type (Hook)", price: 181, mrp: 225, stockQty: 40 },
      { sku: "MT-SPN-ER16-A", optionName: "Spanner Type", optionValue: "A Type (Hex 25mm)", price: 185, mrp: 230, stockQty: 35 },
      { sku: "MT-SPN-ER16-UM", optionName: "Spanner Type", optionValue: "UM Type (C-Notch)", price: 195, mrp: 245, stockQty: 29 },
    ],
  },
  {
    title: "ABT40 Locking Device Tool Boy Clamping Fixture",
    slug: "abt40-locking-device-tool-boy-clamping-fixture",
    skuPrefix: "CRM-ABT40",
    description:
      "Heavy-duty benchtop BT40 / CAT40 universal spindle tool holder tightening fixture (Tool Boy) with dual needle-bearing gripping rollers protecting taper surfaces from marring.",
    vendorTag: "CRM | HMRPL",
    hsnCode: "84662000",
    gstRate: 18,
    brandSlug: "crm",
    categorySlug: "locking-devices",
    specs: {
      "Taper Compatibility": "BT40 / ISO40 / CAT40",
      "Mounting": "Horizontal & Vertical Bench Mount",
      "Body Material": "Cast Alloy + Hardened Rollers",
      "Weight": "4.2 kg",
    },
    images: ["/images/tools/abt40-locking-device.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 6,
    variants: [
      {
        sku: "CRM-ABT40-TOOLBOY",
        optionName: "Taper Size",
        optionValue: "BT40 / CAT40 Universal",
        price: 2347,
        mrp: 2790,
        stockQty: 0,
      },
    ],
  },
  {
    title: "CNMG 120408-PM T9125 Dual-Tone CVD Turning Insert Pack of 10",
    slug: "cnmg-120408-pm-t9125-cvd-turning-insert",
    skuPrefix: "CRZ-CNMG12",
    description:
      "80-degree rhombic double-sided CNMG turning insert with tough gradient carbide substrate and wear-resistant Al2O3/TiCN dual-tone CVD coating for semi-finishing steel.",
    vendorTag: "Ceratizit | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "ceratizit",
    categorySlug: "turning-inserts",
    specs: {
      "ISO Code": "CNMG 120408-PM",
      "Grade": "T9125 CVD Dual-Tone",
      "Edges": "4 Cutting Edges",
      "Workpiece Material": "P15–P30 Alloy & Carbon Steel",
    },
    images: [
      "/images/tools/cnmg-turning-insert.svg",
      "/images/tools/wnmg-turning-insert.svg",
    ],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 22,
    variants: [
      { sku: "CRZ-CNMG120404-PM", optionName: "Nose Radius", optionValue: "0.4 mm (CNMG120404)", price: 2450, mrp: 2800, stockQty: 30 },
      { sku: "CRZ-CNMG120408-PM", optionName: "Nose Radius", optionValue: "0.8 mm (CNMG120408)", price: 2450, mrp: 2800, stockQty: 44 },
      { sku: "CRZ-CNMG120412-PM", optionName: "Nose Radius", optionValue: "1.2 mm (CNMG120412)", price: 2590, mrp: 2950, stockQty: 19 },
    ],
  },
  {
    title: "WNMG 080408-TF Trigon 6-Edge Turning Insert Pack of 10",
    slug: "wnmg-080408-tf-trigon-turning-insert",
    skuPrefix: "TBK-WNMG08",
    description:
      "Six-edged 80-degree trigon carbide turning insert with positive TF chipbreaker for low cutting forces and clean chip evacuation on CNC turning centers.",
    vendorTag: "Tabikut | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "tabikut",
    categorySlug: "turning-inserts",
    specs: {
      "ISO Code": "WNMG 080408-TF",
      "Edges": "6 Usable Cutting Edges",
      "Thickness": "4.76 mm",
      "Pack Size": "10 Inserts / Box",
    },
    images: ["/images/tools/wnmg-turning-insert.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 5,
    variants: [
      { sku: "TBK-WNMG080408-TF-PK10", optionName: "Pack Size", optionValue: "Pack of 10", price: 2190, mrp: 2500, stockQty: 26 },
    ],
  },
  {
    title: "MGMN300-M NC3030 Parting & Grooving Insert Pack of 10",
    slug: "mgmn300-m-nc3030-parting-grooving-insert",
    skuPrefix: "TMX-MGMN",
    description:
      "Double-ended precision parting and deep grooving carbide inserts engineered for MGEHR / MGIVR tool holders with smooth chip curl control.",
    vendorTag: "Turnmax | HMRPL",
    hsnCode: "82090010",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "grooving-inserts",
    specs: {
      "Series": "MGMN200 / 300 / 400",
      "Grade": "NC3030 PVD Gold",
      "Edges": "2 Precision Ground Edges",
      "Pack Size": "10 Inserts / Box",
    },
    images: ["/images/tools/mgmn-grooving-insert.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 10,
    variants: [
      { sku: "TMX-MGMN200-M", optionName: "Groove Width", optionValue: "2.0 mm (MGMN200)", price: 1550, mrp: 1850, stockQty: 38 },
      { sku: "TMX-MGMN300-M", optionName: "Groove Width", optionValue: "3.0 mm (MGMN300)", price: 1650, mrp: 1950, stockQty: 42 },
      { sku: "TMX-MGMN400-M", optionName: "Groove Width", optionValue: "4.0 mm (MGMN400)", price: 1820, mrp: 2150, stockQty: 22 },
    ],
  },
  {
    title: "BT40-ER32-100 Balanced G2.5 25000 RPM Collet Chuck Holder",
    slug: "bt40-er32-100-balanced-collet-chuck-holder",
    skuPrefix: "MT-BT40ER32",
    description:
      "MAS 403 BT40 precision ER32 collet chuck dynamically balanced to G2.5 @ 25,000 RPM with <= 0.003 mm taper-to-bore runout and hardened clamping nut.",
    vendorTag: "Mars-Tech | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "bt-40-holders",
    specs: {
      "Spindle Taper": "MAS403 BT40 AT3 Grade",
      "Balance Grade": "G2.5 @ 25,000 RPM",
      "Collet Capacity": "ER32 (2–20 mm)",
      "Runout": "<= 0.003 mm",
    },
    images: ["/images/tools/bt40-er32-holder.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 16,
    variants: [
      { sku: "MT-BT40-ER32-70L", optionName: "Gauge Length", optionValue: "70 mm", price: 2650, mrp: 3100, stockQty: 18 },
      { sku: "MT-BT40-ER32-100L", optionName: "Gauge Length", optionValue: "100 mm", price: 2850, mrp: 3350, stockQty: 25 },
      { sku: "MT-BT40-ER32-150L", optionName: "Gauge Length", optionValue: "150 mm", price: 3490, mrp: 3990, stockQty: 12 },
    ],
  },
  {
    title: "ER16 Precision Collet 10-Piece Metric Set (1mm–10mm) AA Grade",
    slug: "er16-precision-collet-10-piece-metric-set",
    skuPrefix: "MT-ER16SET",
    description:
      "Complete 10-piece DIN6499B Class AA ER16 spring collet box covering 1mm to 10mm in 1mm increments, packed in an anodized aluminum workshop tray.",
    vendorTag: "Mars-Tech | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "mars-tech",
    categorySlug: "er-collets",
    specs: {
      "Included Sizes": "1, 2, 3, 4, 5, 6, 7, 8, 9, 10 mm",
      "Runout Tolerance": "0.010 mm (AA Grade)",
      "Packaging": "Aluminum Workshop Case",
    },
    images: ["/images/tools/er16-collet-set.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 11,
    variants: [
      { sku: "MT-ER16-10PC-SET", optionName: "Set Configuration", optionValue: "10 Pcs (1mm–10mm)", price: 3150, mrp: 3750, stockQty: 19 },
    ],
  },
  {
    title: "CRM Universal Magnetic Base & Fine-Adjust Dial Stand",
    slug: "crm-universal-magnetic-base-dial-stand",
    skuPrefix: "CRM-MAG80",
    description:
      "80 kgf switchable V-groove permanent magnetic stand with hydraulic lock arm and fine micro-adjustment clamp for VMC spindle runout and lathe alignment.",
    vendorTag: "CRM | HMRPL",
    hsnCode: "90318000",
    gstRate: 18,
    brandSlug: "crm",
    categorySlug: "magnetic-bases",
    specs: {
      "Magnetic Pull": "80 kgf (800 N)",
      "Clamping Bore": "Ø8 mm & Dovetail",
      "Arm Reach": "350 mm Articulated",
    },
    images: ["/images/tools/dial-test-indicator.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 4,
    variants: [
      { sku: "CRM-MAG-BASE-80KGF", optionName: "Pull Force", optionValue: "80 kgf Standard", price: 1890, mrp: 2290, stockQty: 15 },
    ],
  },
  {
    title: "2-Flute Solid Carbide Ballnose Endmill 55 HRC TiAlN Coated",
    slug: "2-flute-solid-carbide-ballnose-endmill-55-hrc",
    skuPrefix: "TBC-BN55",
    description:
      "Sub-micrograin tungsten carbide 2-flute ballnose cutter with purple-bronze TiAlN nano coating designed for 3D die & mold contouring up to 55 HRC.",
    vendorTag: "TURBOCUT | HMRPL",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "ballnose-55-hrc",
    specs: {
      "Hardness Rating": "Up to 55 HRC",
      "Flutes": "2 Flutes (30° Helix)",
      "Coating": "TiAlN High-Temp Nano",
      "Tolerance": "R +/- 0.005 mm",
    },
    images: ["/images/tools/ballnose-55hrc.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 15,
    variants: [
      { sku: "TBC-BN55-R15-50L", optionName: "Radius x OAL", optionValue: "R1.5 x 4mm Shank x 50L", price: 590, mrp: 720, stockQty: 40 },
      { sku: "TBC-BN55-R30-50L", optionName: "Radius x OAL", optionValue: "R3.0 x 6mm Shank x 50L", price: 685, mrp: 840, stockQty: 38 },
      { sku: "TBC-BN55-R50-75L", optionName: "Radius x OAL", optionValue: "R5.0 x 10mm Shank x 75L", price: 1290, mrp: 1540, stockQty: 21 },
    ],
  },
  {
    title: "4-Flute Solid Carbide Flat Endmill 60 HRC AlCrN High-Speed",
    slug: "4-flute-solid-carbide-flat-endmill-60-hrc",
    skuPrefix: "TBC-EM60",
    description:
      "Ultra-fine 0.4 um carbide 4-flute square endmill with AlCrN thermal barrier coating engineered for dry high-speed finishing of hardened tool steels up to 60 HRC.",
    vendorTag: "TURBOCUT | HMRPL",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "endmill-60-hrc",
    specs: {
      "Hardness Rating": "Up to 60 HRC",
      "Flutes": "4 Flutes (35° Variable Helix)",
      "Coating": "AlCrN Blue-Grey",
      "Shank Tolerance": "h6 Precision",
    },
    images: ["/images/tools/endmill-60hrc.svg"],
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 21,
    variants: [
      { sku: "TBC-EM60-D6-50L", optionName: "Diameter x OAL", optionValue: "6mm x 50L", price: 790, mrp: 950, stockQty: 60 },
      { sku: "TBC-EM60-D8-60L", optionName: "Diameter x OAL", optionValue: "8mm x 60L", price: 1080, mrp: 1290, stockQty: 48 },
      { sku: "TBC-EM60-D10-75L", optionName: "Diameter x OAL", optionValue: "10mm x 75L", price: 1450, mrp: 1750, stockQty: 34 },
      { sku: "TBC-EM60-D12-75L", optionName: "Diameter x OAL", optionValue: "12mm x 75L", price: 1950, mrp: 2300, stockQty: 26 },
    ],
  },
  {
    title: "4-Flute Carbide Roughing Endmill Wave Edge 55 HRC",
    slug: "4-flute-carbide-roughing-endmill-wave-edge",
    skuPrefix: "CRZ-RGH55",
    description:
      "Serrated chip-splitter profile carbide roughing endmill for high MRR slotting and peripheral pocketing with reduced radial spindle vibration.",
    vendorTag: "Ceratizit | HMRPL",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "ceratizit",
    categorySlug: "roughing-endmills",
    specs: {
      "Tooth Profile": "Fine Wave Chip-Breaker",
      "Hardness Rating": "Up to 55 HRC",
      "Flutes": "4 Flutes",
    },
    images: ["/images/tools/roughing-endmill.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 9,
    variants: [
      { sku: "CRZ-RGH-8MM", optionName: "Cutting Diameter", optionValue: "8 mm", price: 1420, mrp: 1680, stockQty: 24 },
      { sku: "CRZ-RGH-10MM", optionName: "Cutting Diameter", optionValue: "10 mm", price: 1780, mrp: 2100, stockQty: 20 },
      { sku: "CRZ-RGH-12MM", optionName: "Cutting Diameter", optionValue: "12 mm", price: 2250, mrp: 2650, stockQty: 14 },
    ],
  },
  {
    title: "BT40-FMB22-45 Face Mill Arbor & BAP400R Indexable Cutter",
    slug: "bt40-fmb22-45-face-mill-arbor-cutter",
    skuPrefix: "ACK-FMB22",
    description:
      "Hardened alloy steel BT40 face mill arbor assembly featuring precision drive keys, 22mm pilot spigot, and balance accuracy for 50mm/63mm face milling heads.",
    vendorTag: "ACCkee | HMRPL",
    hsnCode: "84661090",
    gstRate: 18,
    brandSlug: "acckee",
    categorySlug: "face-mill-cutters",
    specs: {
      "Taper": "BT40 MAS403",
      "Arbor Pilot": "22 mm / 27 mm",
      "Gauge Length": "45 mm / 60 mm",
    },
    images: ["/images/tools/bt40-face-mill-arbor.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 8,
    variants: [
      { sku: "ACK-BT40-FMB22-45", optionName: "Pilot Size", optionValue: "FMB22 - 45L", price: 2240, mrp: 2650, stockQty: 17 },
      { sku: "ACK-BT40-FMB27-60", optionName: "Pilot Size", optionValue: "FMB27 - 60L", price: 2580, mrp: 2990, stockQty: 13 },
    ],
  },
  {
    title: "3D Coolant-Through Indexable U-Drill WC Type",
    slug: "3d-coolant-through-indexable-u-drill-wc-type",
    skuPrefix: "TMX-UD3D",
    description:
      "High-penetration 3xD indexable U-drill body with internal helical coolant ports and dual WC series insert pockets for rapid flat-bottomed hole drilling.",
    vendorTag: "Turnmax | HMRPL",
    hsnCode: "82075000",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "u-drills",
    specs: {
      "Depth Ratio": "3xD",
      "Insert Type": "WCMX / WCGT",
      "Shank": "25mm / 32mm Weldon Flat",
      "Coolant": "Internal Twin Through-Coolant",
    },
    images: ["/images/tools/u-drill-wc.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 13,
    variants: [
      { sku: "TMX-UD3D-16MM", optionName: "Drill Diameter", optionValue: "Ø16 mm (WC03)", price: 3690, mrp: 4250, stockQty: 16 },
      { sku: "TMX-UD3D-20MM", optionName: "Drill Diameter", optionValue: "Ø20 mm (WC04)", price: 4150, mrp: 4790, stockQty: 14 },
      { sku: "TMX-UD3D-25MM", optionName: "Drill Diameter", optionValue: "Ø25 mm (WC05)", price: 4890, mrp: 5600, stockQty: 9 },
    ],
  },
  {
    title: "HSS M35 5% Cobalt Jobber Twist Drill Bit Set (1mm–13mm, 25 Pcs)",
    slug: "hss-m35-5-cobalt-jobber-twist-drill-set",
    skuPrefix: "YZK-M35SET",
    description:
      "25-piece DIN338 M35 5% cobalt alloy twist drill bit set with 135-degree split-point self-centering tip for stainless steel, Inconel, and tough structural steels.",
    vendorTag: "Yuzuki | HMRPL",
    hsnCode: "82075000",
    gstRate: 18,
    brandSlug: "yuzuki",
    categorySlug: "cobalt-twist-drills",
    specs: {
      "Size Range": "1.0 to 13.0 mm (0.5 mm steps)",
      "Material": "HSS-Co5% (M35)",
      "Point Angle": "135° Split Point",
      "Pieces": "25 Drills in Steel Index Case",
    },
    images: ["/images/tools/hss-m35-drill-set.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 10,
    variants: [
      { sku: "YZK-M35-25PC-SET", optionName: "Set Size", optionValue: "25 Pcs (1–13 mm)", price: 3450, mrp: 4100, stockQty: 22 },
    ],
  },
  {
    title: "INSIZE 1108-150 Digital Vernier Caliper 0-150mm (0.01mm Resolution)",
    slug: "insize-1108-150-digital-vernier-caliper",
    skuPrefix: "INS-1108",
    description:
      "Hardened stainless steel INSIZE electronic digital caliper with 0.01mm / 0.0005 in resolution, CR2032 battery, thumb roller, and manufacturer inspection certificate.",
    vendorTag: "Insize | HMRPL",
    hsnCode: "90173010",
    gstRate: 18,
    brandSlug: "insize",
    categorySlug: "metrology",
    specs: {
      "Resolution": "0.01 mm / 0.0005 in",
      "Accuracy": "+/- 0.02 mm (150mm)",
      "Material": "Hardened Stainless Steel",
      "Output": "SPC Data Port",
    },
    images: ["/images/tools/insize-digital-caliper.svg"],
    isNewArrival: false,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 31,
    variants: [
      { sku: "INS-1108-150", optionName: "Measuring Range", optionValue: "0–150 mm (1108-150)", price: 2890, mrp: 3450, stockQty: 35 },
      { sku: "INS-1108-200", optionName: "Measuring Range", optionValue: "0–200 mm (1108-200)", price: 4150, mrp: 4890, stockQty: 20 },
      { sku: "INS-1108-300", optionName: "Measuring Range", optionValue: "0–300 mm (1108-300)", price: 6950, mrp: 8100, stockQty: 11 },
    ],
  },
  {
    title: "INSIZE 3203-25A Outside Micrometer 0-25mm Carbide Tipped",
    slug: "insize-3203-25a-outside-micrometer-0-25mm",
    skuPrefix: "INS-3203",
    description:
      "Precision satin-chrome thimble outside micrometer with carbide-tipped measuring faces, ratchet friction stop, and 0.01mm graduation.",
    vendorTag: "Insize | HMRPL",
    hsnCode: "90173021",
    gstRate: 18,
    brandSlug: "insize",
    categorySlug: "metrology",
    specs: {
      "Range": "0–25 mm",
      "Graduation": "0.01 mm",
      "Accuracy": "4 um",
      "Measuring Faces": "Micro-lapped Carbide",
    },
    images: ["/images/tools/insize-micrometer.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 14,
    variants: [
      { sku: "INS-3203-25A", optionName: "Range", optionValue: "0–25 mm", price: 1950, mrp: 2350, stockQty: 27 },
    ],
  },
  {
    title: "Precision Metric Thread Ring & Plug Gauge Set (Go / No-Go)",
    slug: "precision-metric-thread-ring-plug-gauge-set",
    skuPrefix: "INS-TRPG",
    description:
      "Hardened bearing-steel Go and No-Go ISO metric thread plug and ring inspection gauges calibrated to 6H / 6g tolerance classes.",
    vendorTag: "Insize | HMRPL",
    hsnCode: "90318000",
    gstRate: 18,
    brandSlug: "insize",
    categorySlug: "gauges",
    specs: {
      "Tolerance": "6H Plug / 6g Ring",
      "Hardness": "60–62 HRC",
      "Calibration": "Factory Inspection Certificate",
    },
    images: ["/images/tools/thread-ring-gauge.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 6,
    variants: [
      { sku: "INS-GAUGE-M8", optionName: "Thread Pitch", optionValue: "M8 x 1.25", price: 1350, mrp: 1620, stockQty: 18 },
      { sku: "INS-GAUGE-M10", optionName: "Thread Pitch", optionValue: "M10 x 1.5", price: 1490, mrp: 1790, stockQty: 21 },
      { sku: "INS-GAUGE-M12", optionName: "Thread Pitch", optionValue: "M12 x 1.75", price: 1690, mrp: 1990, stockQty: 14 },
    ],
  },
  {
    title: "S20R-MCLNR12 Internal CNC Boring Bar (CNMG1204 Insert)",
    slug: "s20r-mclnr12-internal-cnc-boring-bar",
    skuPrefix: "TMX-MCLNR",
    description:
      "Rigid black-oxide CNC internal turning boring bar with double-clamp M-type lever lock for CNMG1204 carbide inserts and 25mm minimum bore capability.",
    vendorTag: "Turnmax | HMRPL",
    hsnCode: "82078000",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "boring-bars",
    specs: {
      "Insert Fit": "CNMG 120404 / 120408",
      "Clamping": "M-Type Rigid Lever + Pin",
      "Approach Angle": "95°",
      "Hardness": "42–45 HRC",
    },
    images: ["/images/tools/s20r-boring-bar.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 9,
    variants: [
      { sku: "TMX-S16Q-MCLNR12", optionName: "Shank Diameter", optionValue: "16 mm (S16Q)", price: 1380, mrp: 1650, stockQty: 23 },
      { sku: "TMX-S20R-MCLNR12", optionName: "Shank Diameter", optionValue: "20 mm (S20R)", price: 1540, mrp: 1850, stockQty: 31 },
      { sku: "TMX-S25S-MCLNR12", optionName: "Shank Diameter", optionValue: "25 mm (S25S)", price: 1890, mrp: 2250, stockQty: 18 },
    ],
  },
  {
    title: "WTJNR2020K16 External CNC Turning Tool Holder",
    slug: "wtjnr2020k16-external-cnc-turning-tool-holder",
    skuPrefix: "TMX-WTJNR",
    description:
      "20x20 mm square shank right-hand external turning holder featuring 93-degree lead angle wedge clamp for TNMG1604 triangular inserts.",
    vendorTag: "Turnmax | HMRPL",
    hsnCode: "82078000",
    gstRate: 18,
    brandSlug: "turnmax",
    categorySlug: "external-turning-holders",
    specs: {
      "Shank": "20 x 20 mm (125 mm OAL)",
      "Insert Fit": "TNMG 160404 / 160408",
      "Lead Angle": "93°",
      "Hand": "Right Hand (RH)",
    },
    images: ["/images/tools/wtjnr-turning-holder.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 7,
    variants: [
      { sku: "TMX-WTJNR2020K16", optionName: "Shank Size", optionValue: "20x20 mm RH", price: 1280, mrp: 1520, stockQty: 29 },
    ],
  },
  {
    title: "M10 x 1.5 HSS-E M35 Spiral Flute Machine Tap TiN Tip",
    slug: "m10-1-5-hss-e-m35-spiral-flute-machine-tap",
    skuPrefix: "YZK-TAP",
    description:
      "DIN371/376 HSS-E 5% cobalt spiral-fluted blind-hole machine tap with TiN gold tip coating for clean upward chip evacuation on CNC tapping centers.",
    vendorTag: "Yuzuki | HMRPL",
    hsnCode: "82074010",
    gstRate: 18,
    brandSlug: "yuzuki",
    categorySlug: "machine-taps",
    specs: {
      "Flute Type": "35° Spiral Flute (Blind Hole)",
      "Material": "HSS-E M35 Cobalt",
      "Tolerance": "ISO2 / 6H",
    },
    images: ["/images/tools/hss-spiral-tap.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 11,
    variants: [
      { sku: "YZK-TAP-M6", optionName: "Thread Size", optionValue: "M6 x 1.0", price: 340, mrp: 410, stockQty: 55 },
      { sku: "YZK-TAP-M8", optionName: "Thread Size", optionValue: "M8 x 1.25", price: 395, mrp: 470, stockQty: 49 },
      { sku: "YZK-TAP-M10", optionName: "Thread Size", optionValue: "M10 x 1.5", price: 485, mrp: 580, stockQty: 44 },
      { sku: "YZK-TAP-M12", optionName: "Thread Size", optionValue: "M12 x 1.75", price: 620, mrp: 740, stockQty: 30 },
    ],
  },
  {
    title: "Eastman 9-Piece Long Arm Ball-End Hex Allen Key Set (CR-V)",
    slug: "eastman-9-piece-long-arm-ball-end-allen-key-set",
    skuPrefix: "EST-AK9",
    description:
      "Extra-long Cr-V heat-treated metric hex wrench set (1.5mm to 10mm) with 25-degree ball-end entry for tight CNC fixture clamping bolts.",
    vendorTag: "Eastman | HMRPL",
    hsnCode: "82041120",
    gstRate: 18,
    brandSlug: "eastman",
    categorySlug: "hex-allen-keys",
    specs: {
      "Sizes Included": "1.5, 2, 2.5, 3, 4, 5, 6, 8, 10 mm",
      "Material": "Chrome Vanadium (S2/Cr-V)",
      "Arm Style": "Extra Long Ball-End",
    },
    images: ["/images/tools/eastman-allen-key-set.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 18,
    variants: [
      { sku: "EST-HEX-9PC-BALL", optionName: "Set Size", optionValue: "9 Pieces (1.5–10mm)", price: 495, mrp: 610, stockQty: 75 },
    ],
  },
  {
    title: "90° Solid Carbide V-Groove CNC Router & Engraving Bit (6mm Shank)",
    slug: "90-deg-solid-carbide-v-groove-cnc-router-bit",
    skuPrefix: "TBC-VBIT",
    description:
      "Precision ground solid tungsten carbide V-groove engraving and chamfering router bit for aluminum composite panels, acrylic, hardwood, and brass signage.",
    vendorTag: "TURBOCUT | HMRPL",
    hsnCode: "82077090",
    gstRate: 18,
    brandSlug: "turbocut",
    categorySlug: "v-groove-engraving-bits",
    specs: {
      "Shank Diameter": "6.0 mm",
      "Cutting Diameter": "16 mm / 22 mm",
      "Material": "Solid Tungsten Carbide",
    },
    images: ["/images/tools/cnc-vbit-router.svg"],
    isNewArrival: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 9,
    variants: [
      { sku: "TBC-VBIT-60D", optionName: "Included Angle", optionValue: "60° x 6mm Shank", price: 440, mrp: 540, stockQty: 32 },
      { sku: "TBC-VBIT-90D", optionName: "Included Angle", optionValue: "90° x 6mm Shank", price: 440, mrp: 540, stockQty: 40 },
      { sku: "TBC-VBIT-120D", optionName: "Included Angle", optionValue: "120° x 6mm Shank", price: 490, mrp: 590, stockQty: 27 },
    ],
  },
  {
    title: "OKS 390 High-Performance Cutting & Tapping Spray Oil (400ml)",
    slug: "oks-390-cutting-tapping-spray-oil-400ml",
    skuPrefix: "OKS-390",
    description:
      "Chlorine-free synthetic extreme-pressure cutting and tapping aerosol formulated for stainless steel threading, reaming, and deep hole drilling.",
    vendorTag: "OKS | HMRPL",
    hsnCode: "34031900",
    gstRate: 18,
    brandSlug: "oks",
    categorySlug: "cutting-tapping-oils",
    specs: {
      "Net Volume": "400 ml Aerosol Can",
      "Base": "Mineral/Ester EP Additive",
      "Application": "Tapping, Drilling, Reaming SS/Steel",
    },
    images: ["/images/tools/oks-cutting-oil.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 17,
    variants: [
      { sku: "OKS-390-400ML", optionName: "Can Volume", optionValue: "400 ml Aerosol", price: 640, mrp: 760, stockQty: 65 },
    ],
  },
  {
    title: "Z Premium ISO VG-32 High-Speed CNC Spindle & Way Oil (5 Litre)",
    slug: "z-premium-iso-vg-32-cnc-spindle-oil-5l",
    skuPrefix: "ZPR-VG32",
    description:
      "Ultra-low-viscosity anti-wear CNC spindle oil with thermal oxidation stability and demulsibility for high-RPM VMC spindles and precision guideways.",
    vendorTag: "Z Premium | HMRPL",
    hsnCode: "27101980",
    gstRate: 18,
    brandSlug: "z-premium",
    categorySlug: "spindle-way-lubricants",
    specs: {
      "Viscosity Grade": "ISO VG-32",
      "Container": "5 Litre Industrial Pack",
      "Flash Point": "210°C",
    },
    images: ["/images/tools/z-premium-spindle-oil.svg"],
    isNewArrival: false,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 8,
    variants: [
      { sku: "ZPR-VG32-5L", optionName: "Pack Size", optionValue: "5 Litre Can", price: 1450, mrp: 1750, stockQty: 28 },
    ],
  },
];

async function main() {
  console.log("Seeding Jaibros Industrial Tooling catalog...");

  // 1. Seed Categories & Nested Subcategories (idempotent via slug upsert)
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

  // 3. Seed 30 Products + Variants + Reviews
  const variantBySku = new Map<
    string,
    {
      id: string;
      productId: string;
      title: string;
      optionValue: string;
      sku: string;
      hsnCode: string;
      price: number;
    }
  >();

  for (const item of PRODUCTS) {
    const brandId = brandIdBySlug.get(item.brandSlug);
    const categoryId = categoryIdBySlug.get(item.categorySlug);
    if (!brandId || !categoryId) {
      throw new Error(
        `Missing brand (${item.brandSlug}) or category (${item.categorySlug}) for ${item.slug}`
      );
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
      const variant = await prisma.productVariant.upsert({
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
      variantBySku.set(variant.sku, {
        id: variant.id,
        productId: product.id,
        title: product.title,
        optionValue: variant.optionValue,
        sku: variant.sku,
        hsnCode: product.hsnCode,
        price: variant.price,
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

  // 4. Seed Coupon FIRST100
  await prisma.coupon.upsert({
    where: { code: "FIRST100" },
    update: {
      discountType: "FLAT",
      value: 100,
      minOrderValue: 500,
      isFirstOrderOnly: true,
      isActive: true,
    },
    create: {
      code: "FIRST100",
      discountType: "FLAT",
      value: 100,
      minOrderValue: 500,
      isFirstOrderOnly: true,
      isActive: true,
    },
  });

  // 5. Seed Demo Admin & Demo Customer Users
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  const customerPasswordHash = await bcrypt.hash("Customer@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@jaibrosclone.com" },
    update: {
      name: "Jaibros Admin",
      phone: "9811000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      companyName: "HMRPL Industrial Tooling Pvt. Ltd.",
      gstin: "07AABCH1234K1Z5",
    },
    create: {
      name: "Jaibros Admin",
      email: "admin@jaibrosclone.com",
      phone: "9811000001",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      companyName: "HMRPL Industrial Tooling Pvt. Ltd.",
      gstin: "07AABCH1234K1Z5",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "rajesh.sharma@precisioncnc.in" },
    update: {
      name: "Rajesh Sharma",
      phone: "9811000002",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      companyName: "Precision CNC Components Pvt. Ltd.",
      gstin: "07AABCP5678M1Z2",
    },
    create: {
      name: "Rajesh Sharma",
      email: "rajesh.sharma@precisioncnc.in",
      phone: "9811000002",
      passwordHash: customerPasswordHash,
      role: "CUSTOMER",
      companyName: "Precision CNC Components Pvt. Ltd.",
      gstin: "07AABCP5678M1Z2",
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: customer.id },
  });
  const shippingAddrObj = {
    fullName: "Rajesh Sharma",
    phone: "9811000002",
    line1: "Plot 44, Okhla Industrial Estate Phase III",
    line2: "Near NSIC Metro Station",
    city: "New Delhi",
    state: "Delhi",
    pincode: "110020",
  };
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: customer.id,
        ...shippingAddrObj,
        isDefault: true,
      },
    });
  }

  // 6. Seed 2 Sample Orders (#HMR1001 Shipped with AWB, #HMR1002 Confirmed)
  const v1 = variantBySku.get("TBK-11IR-15ISO-PK10")!;
  const v2 = variantBySku.get("MT-ER32-10MM")!;
  const order1Subtotal = roundCurrency(v1.price * 1 + v2.price * 2); // 4825 + 696 = 5521
  const order1Discount = 100;
  const order1Shipping = calculateShipping(order1Subtotal).fee; // 0 (Free Expedited > 2000)
  const order1Gst = calculateGstBreakdown(order1Subtotal - order1Discount, 18, true);
  const order1Total = roundCurrency(
    order1Subtotal - order1Discount + order1Shipping + order1Gst.totalGst
  );

  await prisma.order.upsert({
    where: { orderNumber: "#HMR1001" },
    update: {},
    create: {
      orderNumber: "#HMR1001",
      userId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone ?? "9811000002",
      shippingAddressJson: JSON.stringify(shippingAddrObj),
      companyName: customer.companyName,
      gstin: customer.gstin,
      subtotal: order1Subtotal,
      discountAmount: order1Discount,
      shippingFee: order1Shipping,
      cgstAmount: order1Gst.cgstAmount,
      sgstAmount: order1Gst.sgstAmount,
      igstAmount: order1Gst.igstAmount,
      totalAmount: order1Total,
      paymentMethod: "RAZORPAY",
      paymentStatus: "PAID",
      fulfillmentStatus: "SHIPPED",
      courierName: "BlueDart Industrial Surface",
      awbNumber: "BD884210994IN",
      couponCode: "FIRST100",
      items: {
        create: [
          {
            productId: v1.productId,
            variantId: v1.id,
            titleSnapshot: v1.title,
            variantSnapshot: v1.optionValue,
            skuSnapshot: v1.sku,
            hsnSnapshot: v1.hsnCode,
            unitPrice: v1.price,
            quantity: 1,
            lineTotal: v1.price,
          },
          {
            productId: v2.productId,
            variantId: v2.id,
            titleSnapshot: v2.title,
            variantSnapshot: v2.optionValue,
            skuSnapshot: v2.sku,
            hsnSnapshot: v2.hsnCode,
            unitPrice: v2.price,
            quantity: 2,
            lineTotal: roundCurrency(v2.price * 2),
          },
        ],
      },
    },
  });

  const v3 = variantBySku.get("TBK-3PKT100408R-T20-PK10")!;
  const v4 = variantBySku.get("MT-ER20-NUT-A")!;
  const order2Subtotal = roundCurrency(v3.price * 1 + v4.price * 2); // 2080 + 420 = 2500
  const order2Shipping = calculateShipping(order2Subtotal).fee; // 0
  const order2Gst = calculateGstBreakdown(order2Subtotal, 18, false); // Inter-state IGST
  const order2Total = roundCurrency(
    order2Subtotal + order2Shipping + order2Gst.totalGst
  );

  await prisma.order.upsert({
    where: { orderNumber: "#HMR1002" },
    update: {},
    create: {
      orderNumber: "#HMR1002",
      userId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone ?? "9811000002",
      shippingAddressJson: JSON.stringify({
        ...shippingAddrObj,
        city: "Pune",
        state: "Maharashtra",
        pincode: "411026",
      }),
      companyName: customer.companyName,
      gstin: customer.gstin,
      subtotal: order2Subtotal,
      discountAmount: 0,
      shippingFee: order2Shipping,
      cgstAmount: order2Gst.cgstAmount,
      sgstAmount: order2Gst.sgstAmount,
      igstAmount: order2Gst.igstAmount,
      totalAmount: order2Total,
      paymentMethod: "COD",
      paymentStatus: "PENDING",
      fulfillmentStatus: "CONFIRMED",
      items: {
        create: [
          {
            productId: v3.productId,
            variantId: v3.id,
            titleSnapshot: v3.title,
            variantSnapshot: v3.optionValue,
            skuSnapshot: v3.sku,
            hsnSnapshot: v3.hsnCode,
            unitPrice: v3.price,
            quantity: 1,
            lineTotal: v3.price,
          },
          {
            productId: v4.productId,
            variantId: v4.id,
            titleSnapshot: v4.title,
            variantSnapshot: v4.optionValue,
            skuSnapshot: v4.sku,
            hsnSnapshot: v4.hsnCode,
            unitPrice: v4.price,
            quantity: 2,
            lineTotal: roundCurrency(v4.price * 2),
          },
        ],
      },
    },
  });

  // 7. Seed sample Wholesale Inquiry if none exists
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
          "Monthly requirement: 50 boxes CNMG 120408-PM T9125, 20 boxes 16ER 1.5 ISO, and 10 pcs BT40-ER32-100 chucks. Please share B2B GST quotation.",
        status: "NEW",
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
