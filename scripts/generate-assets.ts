import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const catDir = path.join(root, "public", "images", "categories");
const toolDir = path.join(root, "public", "images", "tools");
const bannerDir = path.join(root, "public", "images", "banners");

mkdirSync(catDir, { recursive: true });
mkdirSync(toolDir, { recursive: true });
mkdirSync(bannerDir, { recursive: true });

const DEFS = `
  <defs>
    <linearGradient id="steelH" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748B"/>
      <stop offset="28%" stop-color="#E2E8F0"/>
      <stop offset="52%" stop-color="#F8FAFC"/>
      <stop offset="76%" stop-color="#94A3B8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="steelV" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#94A3B8"/>
      <stop offset="32%" stop-color="#F8FAFC"/>
      <stop offset="70%" stop-color="#CBD5E1"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="darkSteel" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="45%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
    <linearGradient id="yellowGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFE45E"/>
      <stop offset="45%" stop-color="#FFD400"/>
      <stop offset="85%" stop-color="#EAB308"/>
      <stop offset="100%" stop-color="#A16207"/>
    </linearGradient>
    <linearGradient id="tinGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF08A"/>
      <stop offset="35%" stop-color="#FACC15"/>
      <stop offset="70%" stop-color="#CA8A04"/>
      <stop offset="100%" stop-color="#854D0E"/>
    </linearGradient>
    <linearGradient id="tialnViolet" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#818CF8"/>
      <stop offset="40%" stop-color="#4C3B5C"/>
      <stop offset="75%" stop-color="#2E233A"/>
      <stop offset="100%" stop-color="#181224"/>
    </linearGradient>
    <linearGradient id="blueSteel" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="45%" stop-color="#0284C7"/>
      <stop offset="100%" stop-color="#0C4A6E"/>
    </linearGradient>
    <radialGradient id="shadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0F172A" stop-opacity="0.16"/>
      <stop offset="70%" stop-color="#0F172A" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
    </radialGradient>
    <filter id="drop" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#0F172A" flood-opacity="0.15"/>
    </filter>
  </defs>
`;

function wrapSvg(body: string, width = 400, height = 400, bg = "#FFFFFF"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect width="${width}" height="${height}" fill="${bg}"/>
  ${DEFS}
  ${body}
</svg>`;
}

// 1. Category Icons (22 distinct SVG technical illustrations)
const CATEGORY_SVGS: Record<string, string> = {
  "carbide-insert.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="95" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="150,75 295,120 245,280 100,235" fill="url(#tinGold)" stroke="#713F12" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="198" cy="178" r="28" fill="#FFFFFF" stroke="#713F12" stroke-width="4"/>
      <circle cx="198" cy="178" r="18" fill="#E2E8F0"/>
      <polygon points="168,148 258,176 232,250 142,222" fill="none" stroke="#FEF9C3" stroke-width="2" opacity="0.7"/>
      <polygon points="90,220 145,220 118,268" fill="url(#yellowGold)" stroke="#713F12" stroke-width="3"/>
      <circle cx="118" cy="238" r="7" fill="#FFFFFF" stroke="#713F12" stroke-width="2"/>
    </g>
  `),
  "carbide-cutters.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="75" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)" transform="translate(152,34)">
      <rect x="20" y="10" width="56" height="145" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="20" y="148" width="56" height="145" rx="6" fill="url(#tialnViolet)" stroke="#1E1B4B" stroke-width="3"/>
      <path d="M20,165 C48,185 48,205 76,220 M20,205 C48,225 48,245 76,260 M20,245 C44,262 52,275 72,288" fill="none" stroke="#E2E8F0" stroke-width="4"/>
      <rect x="20" y="138" width="56" height="12" fill="url(#yellowGold)" stroke="#334155" stroke-width="2"/>
    </g>
  `),
  "endmill.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="72" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)" transform="translate(115,36)">
      <rect x="24" y="12" width="44" height="140" rx="3" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="24" y="152" width="44" height="135" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <path d="M24,165 L68,200 M24,205 L68,240 M24,245 L68,280" stroke="#713F12" stroke-width="3.5"/>
      <rect x="108" y="34" width="38" height="120" rx="3" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="108" y="154" width="38" height="118" fill="url(#tialnViolet)" stroke="#1E1B4B" stroke-width="2.5"/>
      <path d="M108,168 L146,198 M108,204 L146,234 M108,238 L146,268" stroke="#E2E8F0" stroke-width="3"/>
    </g>
  `),
  "ballnose.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="75" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)" transform="translate(154,32)">
      <rect x="18" y="12" width="56" height="145" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <path d="M18,157 L18,268 A28,28 0 0,0 74,268 L74,157 Z" fill="url(#tialnViolet)" stroke="#1E1B4B" stroke-width="3"/>
      <circle cx="46" cy="268" r="28" fill="url(#yellowGold)" opacity="0.28"/>
      <path d="M18,175 Q46,202 74,225 M18,215 Q46,242 74,265" fill="none" stroke="#F8FAFC" stroke-width="3.5"/>
      <path d="M24,274 A22,22 0 0,0 68,274" fill="none" stroke="#FFD400" stroke-width="4"/>
    </g>
  `),
  "machine-tools-accessories.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="95" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="150,70 250,70 278,290 122,290" fill="url(#steelH)" stroke="#334155" stroke-width="3.5"/>
      <rect x="132" y="120" width="136" height="22" rx="3" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <line x1="168" y1="70" x2="160" y2="210" stroke="#1E293B" stroke-width="5"/>
      <line x1="200" y1="70" x2="200" y2="225" stroke="#1E293B" stroke-width="5"/>
      <line x1="232" y1="70" x2="240" y2="210" stroke="#1E293B" stroke-width="5"/>
      <line x1="145" y1="290" x2="152" y2="175" stroke="#1E293B" stroke-width="4"/>
      <line x1="255" y1="290" x2="248" y2="175" stroke="#1E293B" stroke-width="4"/>
      <ellipse cx="200" cy="70" rx="50" ry="10" fill="#CBD5E1" stroke="#334155" stroke-width="2.5"/>
      <ellipse cx="200" cy="70" rx="22" ry="5" fill="#1E293B"/>
    </g>
  `),
  "er-nuts.svg": wrapSvg(`
    <ellipse cx="200" cy="336" rx="100" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="120,105 280,105 320,195 280,285 120,285 80,195" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="4"/>
      <circle cx="200" cy="195" r="68" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <circle cx="200" cy="195" r="42" fill="#1E293B" stroke="#FFD400" stroke-width="4"/>
      <rect x="96" y="186" width="22" height="18" rx="2" fill="#FFD400"/>
      <rect x="282" y="186" width="22" height="18" rx="2" fill="#FFD400"/>
    </g>
  `),
  "er-spanners.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="105" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <path d="M90,145 A85,85 0 1,1 215,245 L325,310 L300,342 L180,268 A85,85 0 0,1 90,145 Z" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <circle cx="150" cy="160" r="46" fill="#FFFFFF" stroke="#334155" stroke-width="3"/>
      <rect x="230" y="255" width="78" height="24" rx="10" transform="rotate(32 230 255)" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
    </g>
  `),
  "chucks.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="85" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="168,42 232,42 252,145 148,145" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="132" y="145" width="136" height="32" rx="4" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="132" y="156" width="136" height="10" fill="#FFD400"/>
      <rect x="160" y="177" width="80" height="72" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="152,249 248,249 238,310 162,310" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="186" y="28" width="28" height="14" rx="2" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2"/>
    </g>
  `),
  "tap-collets.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="80" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="148" y="60" width="104" height="120" rx="8" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="142" y="140" width="116" height="24" rx="3" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="166" y="180" width="68" height="120" rx="4" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <circle cx="200" cy="240" r="18" fill="#CBD5E1" stroke="#0F172A" stroke-width="2.5"/>
      <rect x="192" y="232" width="16" height="16" fill="#0F172A"/>
    </g>
  `),
  "drill-chuck.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="86" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="174" y="45" width="52" height="72" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="136" y="117" width="128" height="96" rx="10" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="136" y="150" width="128" height="26" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2"/>
      <polygon points="154,213 246,213 230,278 170,278" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="184,278 216,278 205,318 195,318" fill="#1E293B"/>
    </g>
  `),
  "drills.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="80" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)" transform="translate(115,32)">
      <rect x="26" y="10" width="38" height="115" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <path d="M26,125 L64,125 L64,270 L45,305 L26,270 Z" fill="url(#tinGold)" stroke="#713F12" stroke-width="2.5"/>
      <path d="M26,145 L64,180 M26,190 L64,225 M26,235 L64,270" stroke="#713F12" stroke-width="4"/>
      <rect x="102" y="32" width="44" height="95" rx="4" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="2.5"/>
      <rect x="110" y="127" width="28" height="150" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="108" y="254" width="14" height="18" fill="#FFD400" stroke="#713F12" stroke-width="2"/>
      <rect x="124" y="264" width="14" height="18" fill="#FFD400" stroke="#713F12" stroke-width="2"/>
    </g>
  `),
  "u-drills.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="82" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="164" y="42" width="72" height="98" rx="4" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="150" y="126" width="100" height="22" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="172" y="148" width="56" height="162" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <path d="M188,162 L188,288" stroke="#1E293B" stroke-width="5"/>
      <polygon points="168,292 192,292 184,316 168,310" fill="#FFD400" stroke="#713F12" stroke-width="2.5"/>
      <polygon points="204,298 228,298 228,314 204,318" fill="#FFD400" stroke="#713F12" stroke-width="2.5"/>
    </g>
  `),
  "inserted-cutters.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="108" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <ellipse cx="200" cy="145" rx="95" ry="38" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <path d="M105,145 L105,235 A95,38 0 0,0 295,235 L295,145 Z" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <ellipse cx="200" cy="145" rx="34" ry="14" fill="#1E293B" stroke="#FFD400" stroke-width="3"/>
      <rect x="122" y="210" width="24" height="24" rx="2" fill="url(#tinGold)" stroke="#713F12" stroke-width="2"/>
      <rect x="188" y="222" width="24" height="24" rx="2" fill="url(#tinGold)" stroke="#713F12" stroke-width="2"/>
      <rect x="254" y="210" width="24" height="24" rx="2" fill="url(#tinGold)" stroke="#713F12" stroke-width="2"/>
    </g>
  `),
  "measuring-instruments.svg": wrapSvg(`
    <ellipse cx="200" cy="340" rx="115" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="48" y="155" width="304" height="32" rx="4" fill="url(#steelV)" stroke="#334155" stroke-width="3"/>
      <polygon points="48,155 82,155 82,258 56,232" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="108,155 142,155 138,258 112,232" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="115" y="132" width="128" height="68" rx="8" fill="#111827" stroke="#FFD400" stroke-width="3"/>
      <rect x="130" y="146" width="98" height="34" rx="4" fill="#D1FAE5"/>
      <text x="179" y="170" font-family="monospace" font-size="20" font-weight="800" fill="#064E3B" text-anchor="middle">12.50</text>
      <circle cx="258" cy="186" r="10" fill="#FFD400" stroke="#713F12" stroke-width="2"/>
    </g>
  `),
  "gauges.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="90" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="190" y="220" width="20" height="98" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <circle cx="200" cy="148" r="88" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="4"/>
      <circle cx="200" cy="148" r="72" fill="#FFFFFF" stroke="#FFD400" stroke-width="4"/>
      <circle cx="200" cy="148" r="8" fill="#111827"/>
      <line x1="200" y1="148" x2="246" y2="106" stroke="#DC2626" stroke-width="5" stroke-linecap="round"/>
      <circle cx="200" cy="86" r="4" fill="#111827"/>
      <circle cx="262" cy="148" r="4" fill="#111827"/>
      <circle cx="138" cy="148" r="4" fill="#111827"/>
    </g>
  `),
  "turning.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="110" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="56,220 260,140 280,185 76,265" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <polygon points="245,132 325,112 310,182 262,190" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="282,118 334,116 322,162 280,152" fill="url(#tinGold)" stroke="#713F12" stroke-width="3"/>
      <circle cx="305" cy="136" r="7" fill="#1E293B"/>
    </g>
  `),
  "boring.svg": wrapSvg(`
    <ellipse cx="200" cy="344" rx="108" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="60" y="172" width="230" height="44" rx="6" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="60" y="172" width="110" height="44" rx="6" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <polygon points="278,162 328,170 318,216 278,216" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <polygon points="300,154 342,166 326,204 295,186" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <circle cx="315" cy="176" r="6" fill="#1E293B"/>
    </g>
  `),
  "hss-tools.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="80" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)" transform="translate(154,32)">
      <rect x="26" y="14" width="40" height="128" rx="3" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="34" y="6" width="24" height="14" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2"/>
      <rect x="22" y="142" width="48" height="145" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <path d="M22,162 L70,174 M22,186 L70,198 M22,210 L70,222 M22,234 L70,246 M22,258 L70,270" stroke="#1E293B" stroke-width="3.5"/>
      <line x1="46" y1="142" x2="46" y2="287" stroke="#FFD400" stroke-width="5"/>
    </g>
  `),
  "hand-tools.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="108" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="75" y="110" width="250" height="44" rx="10" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="92" y="154" width="22" height="142" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="130" y="154" width="20" height="128" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="166" y="154" width="18" height="114" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="200" y="154" width="16" height="100" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="232" y="154" width="14" height="86" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="262" y="154" width="12" height="72" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
    </g>
  `),
  "torx-keys.svg": wrapSvg(`
    <ellipse cx="200" cy="344" rx="95" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="92" y="92" width="216" height="46" rx="18" fill="url(#yellowGold)" stroke="#713F12" stroke-width="3"/>
      <rect x="184" y="138" width="32" height="175" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="184,313 216,313 210,328 190,328" fill="#1E293B"/>
      <circle cx="132" cy="115" r="10" fill="#111827"/>
      <circle cx="268" cy="115" r="10" fill="#111827"/>
    </g>
  `),
  "machines.svg": wrapSvg(`
    <ellipse cx="200" cy="344" rx="108" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="74" y="218" width="252" height="64" rx="8" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <rect x="92" y="138" width="66" height="80" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="230" y="152" width="76" height="66" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="164" y="168" width="62" height="48" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="306" y="190" width="42" height="20" rx="4" fill="#FFD400" stroke="#713F12" stroke-width="2.5"/>
    </g>
  `),
  "router-tools.svg": wrapSvg(`
    <ellipse cx="200" cy="350" rx="80" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="174" y="42" width="52" height="132" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="122,174 278,174 200,312" fill="url(#yellowGold)" stroke="#713F12" stroke-width="3.5" stroke-linejoin="round"/>
      <line x1="200" y1="174" x2="200" y2="312" stroke="#713F12" stroke-width="3"/>
    </g>
  `),
  "oils-cleaners.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="88" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="136" y="114" width="128" height="196" rx="14" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <rect x="136" y="162" width="128" height="84" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2"/>
      <rect x="172" y="64" width="56" height="50" rx="6" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="188" y="46" width="24" height="18" rx="3" fill="#FFD400" stroke="#713F12" stroke-width="2"/>
      <text x="200" y="212" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#111827" text-anchor="middle">CNC OIL</text>
    </g>
  `),
};

for (const [name, svg] of Object.entries(CATEGORY_SVGS)) {
  writeFileSync(path.join(catDir, name), svg, "utf8");
}

// 2. Product Tool Studio SVGs (24 distinct crisp white-background product images)
const TOOL_SVGS: Record<string, string> = {
  "tabikut-11ir-insert.svg": wrapSvg(`
    <ellipse cx="200" cy="336" rx="110" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="72" y="198" width="256" height="114" rx="12" fill="#111827" stroke="#0F172A" stroke-width="3"/>
      <rect x="86" y="212" width="228" height="28" rx="4" fill="#FFD400"/>
      <text x="200" y="232" font-family="monospace" font-size="16" font-weight="800" fill="#111827" text-anchor="middle">11IR 1.5 ISO · PK10</text>
      <polygon points="150,74 224,148 136,174" fill="url(#tinGold)" stroke="#713F12" stroke-width="3.5"/>
      <circle cx="170" cy="134" r="14" fill="#FFFFFF" stroke="#713F12" stroke-width="3"/>
      <polygon points="242,84 302,158 214,174" fill="url(#tinGold)" stroke="#713F12" stroke-width="3.5"/>
      <circle cx="252" cy="140" r="13" fill="#FFFFFF" stroke="#713F12" stroke-width="3"/>
    </g>
  `),
  "tabikut-16er-insert.svg": wrapSvg(`
    <ellipse cx="200" cy="338" rx="108" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="116,96 284,96 200,256" fill="url(#tinGold)" stroke="#713F12" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="200" cy="154" r="24" fill="#FFFFFF" stroke="#713F12" stroke-width="4"/>
      <rect x="92" y="254" width="216" height="58" rx="8" fill="#111827"/>
      <text x="200" y="289" font-family="monospace" font-size="18" font-weight="800" fill="#FFD400" text-anchor="middle">16ER AG60 THREAD</text>
    </g>
  `),
  "ceratizit-cnmg-insert.svg": wrapSvg(`
    <ellipse cx="200" cy="340" rx="105" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="200,72 308,180 200,294 92,180" fill="url(#tialnViolet)" stroke="#1E1B4B" stroke-width="4"/>
      <polygon points="200,104 276,180 200,262 124,180" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <circle cx="200" cy="182" r="28" fill="#FFFFFF" stroke="#334155" stroke-width="3.5"/>
      <rect x="115" y="294" width="170" height="32" rx="6" fill="#111827"/>
      <text x="200" y="315" font-family="monospace" font-size="14" font-weight="800" fill="#FFD400" text-anchor="middle">CNMG 120408-PM</text>
    </g>
  `),
  "tabikut-apkt-milling.svg": wrapSvg(`
    <ellipse cx="200" cy="340" rx="104" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="145,76 268,96 244,262 122,242" fill="url(#tinGold)" stroke="#713F12" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="196" cy="168" r="24" fill="#FFFFFF" stroke="#713F12" stroke-width="3.5"/>
      <rect x="96" y="274" width="208" height="38" rx="6" fill="#111827"/>
      <text x="200" y="298" font-family="monospace" font-size="15" font-weight="800" fill="#FFD400" text-anchor="middle">APKT 160408 PDTR</text>
    </g>
  `),
  "turnmax-mgmn-grooving.svg": wrapSvg(`
    <ellipse cx="200" cy="336" rx="112" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="92" y="138" width="216" height="58" rx="22" fill="url(#tinGold)" stroke="#713F12" stroke-width="3.5"/>
      <rect x="128" y="152" width="144" height="30" rx="12" fill="#FEF9C3" stroke="#A16207" stroke-width="2"/>
      <rect x="108" y="232" width="184" height="44" rx="6" fill="#111827"/>
      <text x="200" y="259" font-family="monospace" font-size="15" font-weight="800" fill="#FFD400" text-anchor="middle">MGMN 300-M GROOVE</text>
    </g>
  `),
  "mars-er32-collet.svg": CATEGORY_SVGS["machine-tools-accessories.svg"],
  "mars-er16-collet.svg": wrapSvg(`
    <ellipse cx="200" cy="346" rx="84" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <polygon points="164,84 236,84 260,284 140,284" fill="url(#steelH)" stroke="#334155" stroke-width="3.5"/>
      <rect x="150" y="136" width="100" height="20" rx="3" fill="url(#blueSteel)" stroke="#0C4A6E" stroke-width="2"/>
      <line x1="176" y1="84" x2="170" y2="210" stroke="#0F172A" stroke-width="4.5"/>
      <line x1="200" y1="84" x2="200" y2="225" stroke="#0F172A" stroke-width="4.5"/>
      <line x1="224" y1="84" x2="230" y2="210" stroke="#0F172A" stroke-width="4.5"/>
      <rect x="132" y="294" width="136" height="28" rx="6" fill="#111827"/>
      <text x="200" y="313" font-family="monospace" font-size="13" font-weight="800" fill="#FFD400" text-anchor="middle">ER16 AA 0.010</text>
    </g>
  `),
  "mars-er32-nut.svg": CATEGORY_SVGS["er-nuts.svg"],
  "mars-er-spanner.svg": CATEGORY_SVGS["er-spanners.svg"],
  "acckee-bt40-pull-stud.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="84" ry="12" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <ellipse cx="200" cy="76" rx="28" ry="22" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <rect x="184" y="96" width="32" height="44" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="158" y="140" width="84" height="32" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="174" y="172" width="52" height="120" rx="4" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3"/>
      <path d="M174,230 L226,238 M174,248 L226,256 M174,266 L226,274" stroke="#94A3B8" stroke-width="3"/>
    </g>
  `),
  "mars-bt40-er32-holder.svg": CATEGORY_SVGS["chucks.svg"],
  "crm-bt40-locking-fixture.svg": wrapSvg(`
    <ellipse cx="200" cy="344" rx="112" ry="14" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="72" y="216" width="256" height="72" rx="8" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <rect x="110" y="128" width="180" height="88" rx="6" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="130" y="102" width="140" height="26" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <circle cx="200" cy="172" r="28" fill="#1E293B" stroke="#FFD400" stroke-width="4"/>
    </g>
  `),
  "turbocut-ballnose-55hrc.svg": CATEGORY_SVGS["ballnose.svg"],
  "turbocut-endmill-60hrc.svg": CATEGORY_SVGS["endmill.svg"],
  "turbocut-roughing-endmill.svg": CATEGORY_SVGS["carbide-cutters.svg"],
  "turnmax-face-mill.svg": CATEGORY_SVGS["inserted-cutters.svg"],
  "turnmax-u-drill.svg": CATEGORY_SVGS["u-drills.svg"],
  "yuzuki-m35-drill-set.svg": CATEGORY_SVGS["drills.svg"],
  "insize-digital-caliper.svg": CATEGORY_SVGS["measuring-instruments.svg"],
  "insize-outside-micrometer.svg": wrapSvg(`
    <ellipse cx="200" cy="342" rx="108" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <path d="M96,175 A74,74 0 1,0 202,248 L202,216 A46,46 0 1,1 130,175 Z" fill="url(#darkSteel)" stroke="#0F172A" stroke-width="3.5"/>
      <rect x="74" y="160" width="38" height="20" fill="url(#steelH)" stroke="#334155" stroke-width="2.5"/>
      <rect x="190" y="156" width="130" height="32" rx="4" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="252" y="148" width="66" height="48" rx="6" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
    </g>
  `),
  "turnmax-boring-bar.svg": CATEGORY_SVGS["boring.svg"],
  "yuzuki-machine-tap.svg": CATEGORY_SVGS["hss-tools.svg"],
  "eastman-allen-key-set.svg": CATEGORY_SVGS["hand-tools.svg"],
  "turbocut-vbit-router.svg": CATEGORY_SVGS["router-tools.svg"],
  "oks-cutting-oil.svg": CATEGORY_SVGS["oils-cleaners.svg"],
  "z-premium-spindle-oil.svg": wrapSvg(`
    <ellipse cx="200" cy="348" rx="98" ry="13" fill="url(#shadow)"/>
    <g filter="url(#drop)">
      <rect x="108" y="96" width="184" height="220" rx="16" fill="url(#yellowGold)" stroke="#713F12" stroke-width="3.5"/>
      <rect x="132" y="150" width="136" height="106" rx="8" fill="#111827"/>
      <text x="200" y="196" font-family="Arial, sans-serif" font-size="22" font-weight="900" fill="#FFD400" text-anchor="middle">ISO VG-32</text>
      <text x="200" y="226" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">SPINDLE OIL 5L</text>
      <rect x="218" y="64" width="46" height="32" rx="4" fill="#111827"/>
    </g>
  `),
};

for (const [name, svg] of Object.entries(TOOL_SVGS)) {
  writeFileSync(path.join(toolDir, name), svg, "utf8");
}

// 3. Clean, high-contrast Hero Banners (no clipped text, no white corner overlaps)
const BANNERS: Record<string, string> = {
  "hero-cnc-inserts.svg": wrapSvg(`
    <rect width="960" height="540" fill="#111827"/>
    <g opacity="0.08" stroke="#FFD400" stroke-width="1.5">
      <line x1="0" y1="90" x2="960" y2="90"/><line x1="0" y1="180" x2="960" y2="180"/>
      <line x1="0" y1="270" x2="960" y2="270"/><line x1="0" y1="360" x2="960" y2="360"/>
      <line x1="0" y1="450" x2="960" y2="450"/>
      <line x1="160" y1="0" x2="160" y2="540"/><line x1="320" y1="0" x2="320" y2="540"/>
      <line x1="480" y1="0" x2="480" y2="540"/><line x1="640" y1="0" x2="640" y2="540"/>
      <line x1="800" y1="0" x2="800" y2="540"/>
    </g>
    <circle cx="720" cy="270" r="210" fill="#FFD400" opacity="0.14"/>
    <circle cx="720" cy="270" r="145" fill="#FFD400" opacity="0.22"/>
    <g transform="translate(490,75) scale(1.1)" filter="url(#drop)">
      <polygon points="150,70 300,120 245,290 95,240" fill="url(#tinGold)" stroke="#FEF9C3" stroke-width="4"/>
      <circle cx="198" cy="180" r="32" fill="#111827" stroke="#FEF9C3" stroke-width="4"/>
      <polygon points="60,210 140,210 100,280" fill="url(#yellowGold)" stroke="#FEF9C3" stroke-width="3"/>
    </g>
    <rect x="52" y="64" width="235" height="34" rx="17" fill="#FFD400"/>
    <text x="169" y="86" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#111827" text-anchor="middle">ISO GRADE CARBIDE INSERTS</text>
    <text x="52" y="168" font-family="Arial, sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">Tabikut &amp; Ceratizit</text>
    <text x="52" y="220" font-family="Arial, sans-serif" font-size="44" font-weight="900" fill="#FFD400">Precision Insert Packs</text>
    <text x="52" y="280" font-family="Arial, sans-serif" font-size="22" fill="#CBD5E1">11IR 1.5 ISO · CNMG 120408 · APKT 1604</text>
    <text x="52" y="316" font-family="Arial, sans-serif" font-size="20" fill="#94A3B8">18% GST Invoice · Pan-India Dispatch</text>
  `, 960, 540, "#111827"),

  "banner-precision-collets.svg": wrapSvg(`
    <rect width="960" height="540" fill="#FFFBEB"/>
    <rect x="0" y="0" width="960" height="10" fill="#FFD400"/>
    <circle cx="725" cy="270" r="195" fill="#FFD400" opacity="0.28"/>
    <g transform="translate(515,75) scale(1.05)" filter="url(#drop)">
      <polygon points="150,70 250,70 278,290 122,290" fill="url(#steelH)" stroke="#1E293B" stroke-width="4"/>
      <rect x="132" y="120" width="136" height="22" rx="3" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <line x1="168" y1="70" x2="160" y2="210" stroke="#1E293B" stroke-width="5"/>
      <line x1="200" y1="70" x2="200" y2="225" stroke="#1E293B" stroke-width="5"/>
      <line x1="232" y1="70" x2="240" y2="210" stroke="#1E293B" stroke-width="5"/>
    </g>
    <rect x="52" y="68" width="250" height="34" rx="17" fill="#111827"/>
    <text x="177" y="90" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#FFD400" text-anchor="middle">DIN 6499B CLASS AA</text>
    <text x="52" y="170" font-family="Arial, sans-serif" font-size="44" font-weight="900" fill="#111827">0.010 Micron Runout</text>
    <text x="52" y="222" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#92400E">ER32 &amp; ER16 Collets</text>
    <text x="52" y="282" font-family="Arial, sans-serif" font-size="22" fill="#374151">Double-ground 65Mn spring steel</text>
    <text x="52" y="318" font-family="Arial, sans-serif" font-size="20" fill="#6B7280">Engineered for 25,000 RPM VMC spindles</text>
  `, 960, 540, "#FFFBEB"),

  "banner-carbide-grades.svg": wrapSvg(`
    <rect width="960" height="540" fill="#18181B"/>
    <circle cx="725" cy="270" r="195" fill="#FFD400" opacity="0.16"/>
    <g transform="translate(525,75) scale(1.05)" filter="url(#drop)">
      <polygon points="168,42 232,42 252,145 148,145" fill="url(#steelH)" stroke="#E2E8F0" stroke-width="3"/>
      <rect x="132" y="145" width="136" height="32" rx="4" fill="url(#yellowGold)" stroke="#713F12" stroke-width="2.5"/>
      <rect x="160" y="177" width="80" height="72" fill="url(#steelH)" stroke="#E2E8F0" stroke-width="3"/>
      <polygon points="152,249 248,249 238,310 162,310" fill="url(#darkSteel)" stroke="#FFD400" stroke-width="3"/>
    </g>
    <rect x="52" y="68" width="230" height="34" rx="17" fill="#FFD400"/>
    <text x="167" y="90" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#111827" text-anchor="middle">VMC &amp; HMC SPINDLE HUB</text>
    <text x="52" y="170" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#FFFFFF">BT-40 Tool Holders</text>
    <text x="52" y="222" font-family="Arial, sans-serif" font-size="40" font-weight="900" fill="#FFD400">Pull Studs &amp; Fixtures</text>
    <text x="52" y="282" font-family="Arial, sans-serif" font-size="22" fill="#E5E7EB">G2.5 Balanced · MAS403 &amp; CAT40 Ready</text>
    <text x="52" y="318" font-family="Arial, sans-serif" font-size="20" fill="#9CA3AF">Same-Day Dispatch Across India</text>
  `, 960, 540, "#18181B"),

  "banner-gst-wholesale.svg": wrapSvg(`
    <rect width="960" height="540" fill="#F9FAFB"/>
    <rect x="0" y="0" width="960" height="10" fill="#111827"/>
    <circle cx="725" cy="270" r="195" fill="#FFD400" opacity="0.24"/>
    <g transform="translate(520,72) scale(1.05)" filter="url(#drop)">
      <rect x="48" y="155" width="304" height="32" rx="4" fill="url(#steelV)" stroke="#334155" stroke-width="3"/>
      <polygon points="48,155 82,155 82,258 56,232" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <polygon points="108,155 142,155 138,258 112,232" fill="url(#steelH)" stroke="#334155" stroke-width="3"/>
      <rect x="115" y="132" width="128" height="68" rx="8" fill="#111827" stroke="#FFD400" stroke-width="3"/>
      <text x="179" y="172" font-family="monospace" font-size="20" font-weight="800" fill="#34D399" text-anchor="middle">18% GST</text>
    </g>
    <rect x="52" y="68" width="260" height="34" rx="17" fill="#FFD400"/>
    <text x="182" y="90" font-family="Arial, sans-serif" font-size="14" font-weight="800" fill="#111827" text-anchor="middle">B2B WHOLESALE &amp; GST BILLING</text>
    <text x="52" y="170" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#111827">Bulk Machine Shop</text>
    <text x="52" y="222" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#111827">Supply &amp; Tax Invoices</text>
    <text x="52" y="282" font-family="Arial, sans-serif" font-size="22" fill="#4B5563">Claim 18% Input Tax Credit on Every Order</text>
    <text x="52" y="318" font-family="Arial, sans-serif" font-size="20" fill="#6B7280">Custom Monthly RFQ Pricing for Factories</text>
  `, 960, 540, "#F9FAFB"),
};

for (const [name, svg] of Object.entries(BANNERS)) {
  writeFileSync(path.join(bannerDir, name), svg, "utf8");
}

console.log(
  `Generated ${Object.keys(CATEGORY_SVGS).length} category SVGs, ${Object.keys(TOOL_SVGS).length} tool SVGs, and ${Object.keys(BANNERS).length} banners.`
);
