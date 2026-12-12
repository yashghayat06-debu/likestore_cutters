export interface BlogArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  publishedAt: string;
  excerpt: string;
  imageUrl: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
}

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "how-to-select-indexable-u-drill-for-vmc",
    title: "How to Select the Right Indexable U-Drill (2D vs 3D vs 4D) for VMC Machining",
    category: "Hole Making",
    readTime: "4 min read",
    publishedAt: "2026-11-18",
    excerpt:
      "Maximize hole straightness and insert life by matching L/D ratios, coolant pressure, and SPMG/WCMX insert grades on VMC spindles.",
    imageUrl: "/images/tools/turnmax-u-drill.svg",
    sections: [
      {
        heading: "Understanding L/D Ratio & Coolant Evacuation",
        body: "Always select the shortest U-drill length-to-diameter (2D or 3D) that clears the fixture. Through-spindle coolant at 6–15 bar flushes chips cleanly out of twin helical flutes and prevents center insert welding.",
      },
      {
        heading: "Center vs Periphery Insert Geometry",
        body: "Run a tougher PVD grade on the central pocket where cutting speed approaches zero, and a wear-resistant grade on the outer pocket to hold bore tolerance within ±0.08mm.",
      },
    ],
  },
  {
    slug: "reading-outside-micrometer-and-digital-caliper-accuracy",
    title: "Quality Control Guide: Reading an Outside Micrometer & Checking Digital Caliper Zero",
    category: "Metrology",
    readTime: "3 min read",
    publishedAt: "2026-11-10",
    excerpt:
      "Shop-floor inspection steps for calibrating Insize 0.01mm calipers and reading 0.002mm ratchet-stop micrometers reliably.",
    imageUrl: "/images/tools/insize-outside-micrometer.svg",
    sections: [
      {
        heading: "Consistent Measuring Force with Ratchet Stop",
        body: "Use two to three gentle clicks on the ratchet thimble rather than clamping the sleeve directly. Wipe carbide faces with lint-free chamois before setting zero.",
      },
      {
        heading: "Controlling Thermal Expansion",
        body: "Check critical ±0.01mm bearing journals after parts stabilize near 20°C ambient temperature to avoid heat-soaked measurement drift.",
      },
    ],
  },
  {
    slug: "bt40-tool-holder-and-din6499b-er32-collet-maintenance",
    title: "Reducing Spindle Vibration: Care & Torque Standards for BT40 Holders & ER32 Collets",
    category: "Spindle Tooling",
    readTime: "5 min read",
    publishedAt: "2026-10-28",
    excerpt:
      "Why TIR runout above 0.015mm cuts endmill life in half — and how proper ER nut assembly in a BT40 locking fixture solves it.",
    imageUrl: "/images/tools/mars-bt40-er32-holder.svg",
    sections: [
      {
        heading: "Snap the Collet Into the Eccentric Nut First",
        body: "Never drop an ER32 collet straight into the holder taper and tighten the nut over it. Always snap the collet groove into the nut's eccentric ring until it clicks, then thread onto the BT40 chuck.",
      },
      {
        heading: "Using a Tool-Boy Locking Block",
        body: "Use a dedicated CRM BT40 locking fixture and ER32 hook spanner so high clamping torque never twists or scratches the ground AT3 spindle taper.",
      },
    ],
  },
  {
    slug: "55-hrc-vs-60-hrc-solid-carbide-endmills",
    title: "55 HRC vs 60 HRC Solid Carbide Endmills: Choosing Coatings for Alloy & Die Steel",
    category: "Milling Cutters",
    readTime: "4 min read",
    publishedAt: "2026-10-12",
    excerpt:
      "Compare TiSiN and AlTiN micro-grain carbide endmills when roughing P20 molds, finishing H13 cavities, or profiling SS316.",
    imageUrl: "/images/tools/turbocut-endmill-60hrc.svg",
    sections: [
      {
        heading: "Sub-Micron Carbide Substrate",
        body: "0.4µm ultra-fine carbide grain resists micro-chipping during interrupted cuts on hardened mold cores, delivering clean mirror walls with minimal stepover.",
      },
      {
        heading: "Air-Blast vs Flood Coolant on Hard Milling",
        body: "For 55–60 HRC hardened steels with AlTiN coating, dry air-blast or MQL mist prevents thermal shock cracks that flood coolant can trigger on glowing cutting edges.",
      },
    ],
  },
];
