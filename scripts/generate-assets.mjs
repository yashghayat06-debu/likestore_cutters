import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TOOLS_DIR = path.join(ROOT, "public", "images", "tools");
const CATS_DIR = path.join(ROOT, "public", "images", "categories");
const BRANDS_DIR = path.join(ROOT, "public", "images", "brands");
const BANNERS_DIR = path.join(ROOT, "public", "images", "banners");

for (const dir of [TOOLS_DIR, CATS_DIR, BRANDS_DIR, BANNERS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const SHARED_DEFS = `
  <defs>
    <linearGradient id="steelH" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748B"/>
      <stop offset="24%" stop-color="#CBD5E1"/>
      <stop offset="48%" stop-color="#F8FAFC"/>
      <stop offset="72%" stop-color="#94A3B8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="steelV" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#94A3B8"/>
      <stop offset="30%" stop-color="#F1F5F9"/>
      <stop offset="65%" stop-color="#CBD5E1"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="tinGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDE047"/>
      <stop offset="35%" stop-color="#EAB308"/>
      <stop offset="70%" stop-color="#CA8A04"/>
      <stop offset="100%" stop-color="#854D0E"/>
    </linearGradient>
    <linearGradient id="tialnPurple" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#A78BFA"/>
      <stop offset="40%" stop-color="#5B4666"/>
      <stop offset="75%" stop-color="#3B2F4A"/>
      <stop offset="100%" stop-color="#1E1B2E"/>
    </linearGradient>
    <linearGradient id="alcrnBlue" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#334155"/>
      <stop offset="40%" stop-color="#64748B"/>
      <stop offset="75%" stop-color="#3B4F6B"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
    <linearGradient id="blackOxide" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4B5563"/>
      <stop offset="35%" stop-color="#1F2937"/>
      <stop offset="75%" stop-color="#111827"/>
      <stop offset="100%" stop-color="#030712"/>
    </linearGradient>
    <linearGradient id="navyMetal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E3A5F"/>
      <stop offset="50%" stop-color="#0F2942"/>
      <stop offset="100%" stop-color="#09192A"/>
    </linearGradient>
    <linearGradient id="copperBronze" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDBA74"/>
      <stop offset="45%" stop-color="#C27849"/>
      <stop offset="100%" stop-color="#7C2D12"/>
    </linearGradient>
    <radialGradient id="studioShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0F172A" stop-opacity="0.18"/>
      <stop offset="65%" stop-color="#0F172A" stop-opacity="0.07"/>
      <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
    </radialGradient>
    <filter id="softDrop" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.16"/>
    </filter>
  </defs>
`;

function wrapSquareSvg(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
  <rect width="400" height="400" fill="#FFFFFF"/>
  ${SHARED_DEFS}
  ${inner}
</svg>\n`;
}

// 1. Triangular Threading Insert (16ER/IR)
const svg16erThreading = wrapSquareSvg(`
  <ellipse cx="200" cy="328" rx="135" ry="18" fill="url(#studioShadow)"/>
  <!-- Insert Box Rear -->
  <g transform="translate(215,120)" filter="url(#softDrop)">
    <rect x="0" y="0" width="135" height="155" rx="10" fill="url(#navyMetal)" stroke="#0A192F" stroke-width="2"/>
    <rect x="12" y="14" width="111" height="126" rx="6" fill="#F8FAFC" opacity="0.92"/>
    <g stroke="#CBD5E1" stroke-width="1.5">
      <line x1="12" y1="56" x2="123" y2="56"/>
      <line x1="12" y1="98" x2="123" y2="98"/>
      <line x1="67" y1="14" x2="67" y2="140"/>
    </g>
    <polygon points="39,24 55,48 23,48" fill="url(#tinGold)" stroke="#A16207"/>
    <polygon points="95,24 111,48 79,48" fill="url(#tinGold)" stroke="#A16207"/>
    <polygon points="39,66 55,90 23,90" fill="url(#tinGold)" stroke="#A16207"/>
    <polygon points="95,66 111,90 79,90" fill="url(#tinGold)" stroke="#A16207"/>
  </g>
  <!-- Hero Foreground Triangular Threading Insert -->
  <g transform="translate(48,118)" filter="url(#softDrop)">
    <polygon points="105,12 198,175 12,175" fill="url(#tinGold)" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="105,34 176,161 34,161" fill="none" stroke="#FEF08A" stroke-width="1.8" opacity="0.8"/>
    <!-- Precision ISO 60 deg thread teeth at vertices -->
    <path d="M97,20 L105,6 L113,20" fill="#FDE047" stroke="#78350F" stroke-width="1.5"/>
    <path d="M17,168 L5,179 L23,178" fill="#FDE047" stroke="#78350F" stroke-width="1.5"/>
    <path d="M193,168 L205,179 L187,178" fill="#FDE047" stroke="#78350F" stroke-width="1.5"/>
    <!-- Countersunk center bore -->
    <circle cx="105" cy="122" r="24" fill="#92400E"/>
    <circle cx="105" cy="122" r="19" fill="#FFFFFF" stroke="#B45309" stroke-width="2"/>
  </g>
`);

// 2. 3PKT100408R Milling Insert
const svg3pktMilling = wrapSquareSvg(`
  <ellipse cx="200" cy="330" rx="132" ry="17" fill="url(#studioShadow)"/>
  <g transform="translate(88,88)" filter="url(#softDrop)">
    <!-- Parallelogram/Trigon high-feed milling insert -->
    <path d="M45,28 L185,12 L212,118 L156,216 L18,172 Z" fill="url(#tialnPurple)" stroke="#2E1065" stroke-width="3" stroke-linejoin="round"/>
    <path d="M56,44 L173,30 L195,114 L148,195 L34,160 Z" fill="none" stroke="#C4B5FD" stroke-width="1.8" opacity="0.55"/>
    <!-- Wiper facet and helical rake -->
    <path d="M45,28 Q110,65 185,12" fill="none" stroke="#FDE047" stroke-width="3" opacity="0.85"/>
    <path d="M185,12 Q180,95 156,216" fill="none" stroke="#F59E0B" stroke-width="2.5" opacity="0.75"/>
    <circle cx="116" cy="116" r="28" fill="#1E1B4B" stroke="#A78BFA" stroke-width="2"/>
    <circle cx="116" cy="116" r="18" fill="#FFFFFF"/>
  </g>
  <!-- Secondary Insert tilted -->
  <g transform="translate(225,215) scale(0.45)" filter="url(#softDrop)">
    <path d="M45,28 L185,12 L212,118 L156,216 L18,172 Z" fill="url(#tinGold)" stroke="#92400E" stroke-width="4"/>
    <circle cx="116" cy="116" r="22" fill="#FFFFFF" stroke="#92400E" stroke-width="3"/>
  </g>
`);

// 3. CNMG Diamond Turning Insert (CVD dual-tone black/gold)
const svgCnmgTurning = wrapSquareSvg(`
  <ellipse cx="200" cy="332" rx="130" ry="18" fill="url(#studioShadow)"/>
  <g transform="translate(75,78)" filter="url(#softDrop)">
    <!-- 3D thickness edge -->
    <polygon points="125,24 235,128 125,232 15,128" transform="translate(0,16)" fill="#92400E" stroke="#78350F" stroke-width="2"/>
    <!-- Top face CVD black flank + gold nose -->
    <polygon points="125,18 235,122 125,226 15,122" fill="url(#tinGold)" stroke="#854D0E" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="125,38 212,122 125,206 38,122" fill="url(#blackOxide)" stroke="#CA8A04" stroke-width="2"/>
    <!-- Chipbreaker geometry -->
    <polygon points="125,58 188,122 125,186 62,122" fill="none" stroke="#6B7280" stroke-width="2" stroke-dasharray="6,4"/>
    <circle cx="125" cy="122" r="30" fill="#0F172A" stroke="#D97706" stroke-width="2.5"/>
    <circle cx="125" cy="122" r="20" fill="#FFFFFF"/>
  </g>
`);

// 4. WNMG Trigon Insert
const svgWnmgTurning = wrapSquareSvg(`
  <ellipse cx="200" cy="332" rx="128" ry="17" fill="url(#studioShadow)"/>
  <g transform="translate(80,75)" filter="url(#softDrop)">
    <polygon points="120,16 218,74 202,188 120,236 38,188 22,74" transform="translate(0,14)" fill="#78350F"/>
    <polygon points="120,10 218,68 202,182 120,230 38,182 22,68" fill="url(#tinGold)" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="120,30 198,77 185,172 120,210 55,172 42,77" fill="#1F2937" stroke="#F59E0B" stroke-width="1.5"/>
    <circle cx="120" cy="122" r="29" fill="#111827" stroke="#9CA3AF" stroke-width="2"/>
    <circle cx="120" cy="122" r="20" fill="#FFFFFF"/>
  </g>
`);

// 5. APMT Milling Insert
const svgApmtMilling = wrapSquareSvg(`
  <ellipse cx="200" cy="328" rx="130" ry="18" fill="url(#studioShadow)"/>
  <g transform="translate(105,65)" filter="url(#softDrop)">
    <polygon points="48,14 166,34 150,248 32,226" transform="translate(10,12)" fill="#4B5563"/>
    <polygon points="48,14 166,34 150,248 32,226" fill="url(#tialnPurple)" stroke="#1E1B4B" stroke-width="3" stroke-linejoin="round"/>
    <polygon points="62,36 150,51 136,225 48,208" fill="none" stroke="#DDD6FE" stroke-width="1.6" opacity="0.7"/>
    <circle cx="99" cy="131" r="26" fill="#1E1B4B" stroke="#C4B5FD" stroke-width="2"/>
    <circle cx="99" cy="131" r="16" fill="#FFFFFF"/>
  </g>
`);

// 6. MGMN Grooving Insert
const svgMgmnGrooving = wrapSquareSvg(`
  <ellipse cx="200" cy="325" rx="135" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(55,145)" filter="url(#softDrop)">
    <polygon points="10,42 46,12 246,12 282,42 266,78 26,78" fill="url(#tinGold)" stroke="#92400E" stroke-width="3" stroke-linejoin="round"/>
    <rect x="46" y="24" width="200" height="32" rx="4" fill="#B45309" opacity="0.45"/>
    <line x1="16" y1="42" x2="276" y2="42" stroke="#FEF08A" stroke-width="2"/>
  </g>
  <g transform="translate(95,215)" filter="url(#softDrop)">
    <polygon points="10,36 38,10 185,10 212,36 198,64 24,64" fill="url(#copperBronze)" stroke="#7C2D12" stroke-width="2.5"/>
  </g>
`);

// 7. ER32 Precision Collet DIN6499B
const svgEr32Collet = wrapSquareSvg(`
  <ellipse cx="200" cy="340" rx="110" ry="18" fill="url(#studioShadow)"/>
  <g transform="translate(105,46)" filter="url(#softDrop)">
    <!-- Top bore ellipse -->
    <ellipse cx="95" cy="24" rx="76" ry="16" fill="#94A3B8" stroke="#475569" stroke-width="2"/>
    <!-- Tapered frustum body -->
    <path d="M19,24 L35,232 L155,232 L171,24 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2.5"/>
    <!-- Extraction groove ring -->
    <path d="M23,58 Q95,72 167,58 L169,76 Q95,90 21,76 Z" fill="#334155"/>
    <path d="M23,58 Q95,72 167,58" fill="none" stroke="#E2E8F0" stroke-width="1.5"/>
    <!-- Lower frustum taper -->
    <path d="M25,84 L38,268 Q95,286 152,268 L165,84 Q95,100 25,84 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <!-- Top face & precision bore -->
    <ellipse cx="95" cy="24" rx="76" ry="15" fill="url(#steelV)" stroke="#64748B" stroke-width="2"/>
    <ellipse cx="95" cy="24" rx="28" ry="7" fill="#1E293B"/>
    <!-- Alternating DIN6499B spring slots -->
    <g stroke="#0F172A" stroke-width="4" stroke-linecap="round">
      <line x1="48" y1="30" x2="54" y2="215"/>
      <line x1="78" y1="36" x2="80" y2="225"/>
      <line x1="112" y1="36" x2="110" y2="225"/>
      <line x1="142" y1="30" x2="136" y2="215"/>
    </g>
    <g stroke="#1E293B" stroke-width="3.5" stroke-linecap="round">
      <line x1="64" y1="108" x2="66" y2="269"/>
      <line x1="95" y1="112" x2="95" y2="274"/>
      <line x1="126" y1="108" x2="124" y2="269"/>
    </g>
  </g>
`);

// 8. ER16 Collet Set in Rack
const svgEr16ColletSet = wrapSquareSvg(`
  <ellipse cx="200" cy="336" rx="145" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(36,195)" filter="url(#softDrop)">
    <rect x="0" y="25" width="328" height="92" rx="8" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2"/>
    <rect x="10" y="18" width="308" height="18" rx="4" fill="#1E3A5F"/>
  </g>
  ${[0, 1, 2, 3, 4].map((i) => `
    <g transform="translate(${58 + i * 58}, 115)" filter="url(#softDrop)">
      <path d="M8,16 L14,104 L46,104 L52,16 Z" fill="url(#steelH)" stroke="#475569" stroke-width="1.8"/>
      <ellipse cx="30" cy="16" rx="22" ry="6" fill="url(#steelV)" stroke="#64748B"/>
      <ellipse cx="30" cy="16" rx="7" ry="2.5" fill="#0F172A"/>
      <line x1="22" y1="22" x2="24" y2="92" stroke="#1E293B" stroke-width="2.2"/>
      <line x1="38" y1="22" x2="36" y2="92" stroke="#1E293B" stroke-width="2.2"/>
    </g>
  `).join("")}
`);

// 9. ER20 Clamping Nut (A / M / UM)
const svgEr20Nut = wrapSquareSvg(`
  <ellipse cx="200" cy="332" rx="135" ry="18" fill="url(#studioShadow)"/>
  <!-- Hex A-type nut -->
  <g transform="translate(45,120)" filter="url(#softDrop)">
    <polygon points="72,14 134,50 134,122 72,158 10,122 10,50" fill="url(#blackOxide)" stroke="#111827" stroke-width="3"/>
    <circle cx="72" cy="86" r="46" fill="#374151" stroke="#6B7280" stroke-width="2"/>
    <circle cx="72" cy="86" r="32" fill="#FFFFFF" stroke="#1F2937" stroke-width="4"/>
  </g>
  <!-- Slotted UM-type nut -->
  <g transform="translate(185,152)" filter="url(#softDrop)">
    <circle cx="84" cy="84" r="72" fill="url(#blackOxide)" stroke="#030712" stroke-width="3"/>
    <!-- 6 perimeter notches -->
    ${[0, 60, 120, 180, 240, 300].map((deg) => `
      <rect x="76" y="4" width="16" height="16" rx="2" fill="#9CA3AF" transform="rotate(${deg} 84 84)"/>
    `).join("")}
    <circle cx="84" cy="84" r="46" fill="#374151" stroke="#6B7280" stroke-width="2"/>
    <circle cx="84" cy="84" r="31" fill="#FFFFFF" stroke="#111827" stroke-width="4"/>
  </g>
`);

// 10. Pull Stud (CAT40 / MAZAK BT40)
function makePullStudSvg(accent = "#334155", showCoolantHole = true) {
  return wrapSquareSvg(`
    <ellipse cx="200" cy="338" rx="115" ry="16" fill="url(#studioShadow)"/>
    <g transform="translate(85,138) rotate(-25 115 60)" filter="url(#softDrop)">
      <!-- Retention knob head -->
      <circle cx="34" cy="60" r="24" fill="url(#blackOxide)" stroke="${accent}" stroke-width="2"/>
      <!-- Neck -->
      <rect x="48" y="44" width="38" height="32" fill="url(#steelV)" stroke="#475569" stroke-width="1.8"/>
      <!-- Precision Flange Collar -->
      <rect x="86" y="24" width="44" height="72" rx="4" fill="url(#blackOxide)" stroke="#1E293B" stroke-width="2.5"/>
      <rect x="98" y="24" width="12" height="72" fill="#475569" opacity="0.5"/>
      <!-- Pilot cylinder -->
      <rect x="130" y="38" width="42" height="44" fill="url(#steelV)" stroke="#475569" stroke-width="1.8"/>
      <!-- M16 Threaded Shank -->
      <rect x="172" y="42" width="68" height="36" rx="2" fill="url(#steelV)" stroke="#475569" stroke-width="2"/>
      ${[180, 190, 200, 210, 220, 230].map((x) => `
        <line x1="${x}" y1="42" x2="${x - 4}" y2="78" stroke="#334155" stroke-width="2.2"/>
      `).join("")}
      ${showCoolantHole ? `<circle cx="15" cy="60" r="7" fill="#0F172A" stroke="#94A3B8" stroke-width="1.5"/>` : ""}
    </g>
  `);
}

// 11. ER16 Spanner Wrench
const svgErSpanner = wrapSquareSvg(`
  <ellipse cx="200" cy="336" rx="135" ry="15" fill="url(#studioShadow)"/>
  <g transform="translate(46,72) rotate(-20 150 130)" filter="url(#softDrop)">
    <!-- Handle with dipped navy grip -->
    <rect x="115" y="135" width="185" height="30" rx="14" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2.5"/>
    <rect x="85" y="140" width="45" height="20" fill="url(#blackOxide)"/>
    <!-- C-Hook / M-Type Jaw -->
    <path d="M98,136 C68,95 16,105 18,155 C20,202 72,216 105,178 L86,164 C66,184 42,175 42,154 C42,132 66,125 84,148 Z" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>
    <circle cx="278" cy="150" r="6" fill="#FFFFFF" stroke="#475569" stroke-width="2"/>
  </g>
`);

// 12. ABT40 Locking Device Tool Boy
const svgAbt40Locking = wrapSquareSvg(`
  <ellipse cx="200" cy="342" rx="135" ry="18" fill="url(#studioShadow)"/>
  <g transform="translate(60,72)" filter="url(#softDrop)">
    <!-- Heavy cast mounting base -->
    <rect x="12" y="176" width="256" height="58" rx="6" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2.5"/>
    <circle cx="38" cy="205" r="9" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
    <circle cx="242" cy="205" r="9" fill="#E2E8F0" stroke="#475569" stroke-width="2"/>
    <!-- Upright Tool Boy clamping cradle -->
    <rect x="44" y="56" width="192" height="120" rx="8" fill="#DC2626" stroke="#991B1B" stroke-width="2.5"/>
    <rect x="64" y="72" width="152" height="88" rx="4" fill="url(#steelV)" stroke="#475569" stroke-width="2"/>
    <!-- Taper pocket -->
    <path d="M92,72 L106,156 L174,156 L188,72 Z" fill="#1E293B"/>
    <rect x="108" y="34" width="64" height="22" rx="3" fill="url(#blackOxide)"/>
    <!-- Locking pin lever -->
    <rect x="236" y="96" width="32" height="18" rx="4" fill="url(#steelV)" stroke="#475569" stroke-width="1.8"/>
    <circle cx="268" cy="105" r="14" fill="#111827"/>
  </g>
`);

// 13. BT40 ER32 Collet Chuck Holder
const svgBt40Er32 = wrapSquareSvg(`
  <ellipse cx="200" cy="348" rx="95" ry="15" fill="url(#studioShadow)"/>
  <g transform="translate(125,30)" filter="url(#softDrop)">
    <!-- Retention pull stud top -->
    <rect x="63" y="4" width="24" height="18" rx="4" fill="url(#blackOxide)"/>
    <!-- BT40 7:24 Taper -->
    <path d="M46,22 L104,22 L118,128 L32,128 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <!-- V-Flange Collar -->
    <rect x="14" y="128" width="122" height="24" rx="2" fill="url(#blackOxide)" stroke="#111827" stroke-width="2"/>
    <rect x="24" y="152" width="102" height="12" fill="#374151"/>
    <rect x="14" y="164" width="122" height="18" rx="2" fill="url(#blackOxide)"/>
    <!-- Gauge length cylinder -->
    <rect x="44" y="182" width="62" height="72" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <!-- ER32 Clamping Nut -->
    <rect x="34" y="254" width="82" height="44" rx="5" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>
    <rect x="40" y="264" width="10" height="24" rx="2" fill="#4B5563"/>
    <rect x="70" y="264" width="10" height="24" rx="2" fill="#4B5563"/>
    <rect x="100" y="264" width="10" height="24" rx="2" fill="#4B5563"/>
  </g>
`);

// 14. BT40 Face Mill Arbor
const svgBt40FaceMill = wrapSquareSvg(`
  <ellipse cx="200" cy="348" rx="100" ry="15" fill="url(#studioShadow)"/>
  <g transform="translate(120,38)" filter="url(#softDrop)">
    <path d="M52,14 L108,14 L124,120 L36,120 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="16" y="120" width="128" height="48" rx="3" fill="url(#blackOxide)" stroke="#111827" stroke-width="2"/>
    <rect x="16" y="140" width="128" height="10" fill="#64748B"/>
    <!-- Arbor Pilot & Drive Keys -->
    <rect x="36" y="168" width="88" height="58" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="52" y="226" width="56" height="42" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="30" y="218" width="22" height="14" fill="url(#blackOxide)"/>
    <rect x="108" y="218" width="22" height="14" fill="url(#blackOxide)"/>
    <rect x="44" y="268" width="72" height="18" rx="3" fill="url(#blackOxide)"/>
  </g>
`);

// 15. Solid Carbide Endmill / Ballnose / Rougher
function makeEndmillSvg(coatGrad, style = "flat") {
  return wrapSquareSvg(`
    <ellipse cx="200" cy="345" rx="85" ry="14" fill="url(#studioShadow)"/>
    <g transform="translate(158,32)" filter="url(#softDrop)">
      <!-- Cylindrical Carbide Shank -->
      <rect x="16" y="10" width="52" height="148" rx="4" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
      <line x1="16" y1="32" x2="68" y2="32" stroke="#94A3B8" stroke-width="2"/>
      <!-- Fluted Coated Cutting Section -->
      <path d="M16,158 L16,${style === "ball" ? "274" : "292"} ${
    style === "ball"
      ? "A26,26 0 0,0 68,274"
      : "L24,300 L60,300 L68,292"
  } L68,158 Z" fill="url(#${coatGrad})" stroke="#1E1B4B" stroke-width="2"/>
      <!-- Helical Flutes -->
      <path d="M16,172 Q42,195 68,215 M16,210 Q42,235 68,255 M16,248 Q42,270 64,288" fill="none" stroke="#E2E8F0" stroke-width="3.5" opacity="0.65"/>
      <path d="M16,178 Q42,201 68,221 M16,216 Q42,241 68,261" fill="none" stroke="#0F172A" stroke-width="2.5" opacity="0.7"/>
      ${style === "rough" ? `<path d="M14,170 L18,180 L14,190 L18,200 L14,210 L18,220 L14,230 L18,240 L14,250" fill="none" stroke="#FDE047" stroke-width="2"/>` : ""}
    </g>
  `);
}

// 16. Indexable U-Drill
const svgUDrill = wrapSquareSvg(`
  <ellipse cx="200" cy="346" rx="95" ry="14" fill="url(#studioShadow)"/>
  <g transform="translate(142,28)" filter="url(#softDrop)">
    <!-- Flange & Weldon Shank -->
    <rect x="26" y="8" width="64" height="82" rx="4" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="16" y="88" width="84" height="24" rx="4" fill="url(#blackOxide)" stroke="#111827" stroke-width="2"/>
    <!-- Coolant helical body -->
    <rect x="30" y="112" width="56" height="175" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <path d="M30,132 Q58,158 86,184 M30,188 Q58,214 86,240 M30,244 Q58,268 86,284" fill="none" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
    <!-- Two mounted gold carbide inserts at tip -->
    <polygon points="28,285 52,272 56,298 30,305" fill="url(#tinGold)" stroke="#92400E" stroke-width="2"/>
    <polygon points="88,285 64,272 60,298 86,305" fill="url(#tinGold)" stroke="#92400E" stroke-width="2"/>
  </g>
`);

// 17. HSS M35 Cobalt Drill Set
const svgHssDrillSet = wrapSquareSvg(`
  <ellipse cx="200" cy="336" rx="145" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(62,155)" filter="url(#softDrop)">
    <rect x="0" y="38" width="276" height="132" rx="8" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2"/>
    <rect x="14" y="52" width="248" height="22" rx="3" fill="#0F172A"/>
  </g>
  ${[0, 1, 2, 3, 4, 5].map((i) => {
    const h = 115 + i * 18;
    const y = 195 - h;
    const x = 86 + i * 40;
    return `
      <g transform="translate(${x}, ${y})" filter="url(#softDrop)">
        <rect x="0" y="0" width="14" height="${h}" rx="3" fill="url(#tinGold)" stroke="#92400E" stroke-width="1.5"/>
        <path d="M0,18 L14,28 M0,34 L14,44 M0,50 L14,60 M0,66 L14,76" stroke="#78350F" stroke-width="2.5"/>
      </g>
    `;
  }).join("")}
`);

// 18. HSS Spiral Flute Tap & Carbide Reamer
const svgSpiralTap = wrapSquareSvg(`
  <ellipse cx="200" cy="344" rx="85" ry="14" fill="url(#studioShadow)"/>
  <g transform="translate(166,34)" filter="url(#softDrop)">
    <rect x="20" y="6" width="28" height="16" fill="url(#blackOxide)"/>
    <rect x="14" y="22" width="40" height="138" rx="3" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="12" y="160" width="44" height="122" fill="url(#tinGold)" stroke="#92400E" stroke-width="2"/>
    <path d="M12,175 L56,192 M12,195 L56,212 M12,215 L56,232 M12,235 L56,252 M12,255 L56,272" stroke="#78350F" stroke-width="3"/>
    <polygon points="12,282 56,282 34,306" fill="url(#tinGold)" stroke="#92400E" stroke-width="2"/>
  </g>
`);

const svgCarbideReamer = wrapSquareSvg(`
  <ellipse cx="200" cy="344" rx="82" ry="14" fill="url(#studioShadow)"/>
  <g transform="translate(168,32)" filter="url(#softDrop)">
    <rect x="14" y="8" width="36" height="158" rx="3" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <rect x="12" y="166" width="40" height="136" rx="2" fill="url(#alcrnBlue)" stroke="#1E293B" stroke-width="2"/>
    <line x1="22" y1="166" x2="22" y2="302" stroke="#E2E8F0" stroke-width="2.5"/>
    <line x1="32" y1="166" x2="32" y2="302" stroke="#0F172A" stroke-width="2.5"/>
    <line x1="42" y1="166" x2="42" y2="302" stroke="#E2E8F0" stroke-width="2.5"/>
  </g>
`);

// 19. Insize Digital Vernier Caliper
const svgDigitalCaliper = wrapSquareSvg(`
  <ellipse cx="200" cy="322" rx="150" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(26,95) rotate(-18 175 100)" filter="url(#softDrop)">
    <!-- Main Steel Beam -->
    <rect x="18" y="82" width="318" height="30" rx="2" fill="url(#steelV)" stroke="#475569" stroke-width="2"/>
    <!-- External & Internal Jaws -->
    <path d="M18,82 L18,176 L44,142 L44,82 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <path d="M18,82 L36,40 L46,82 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <path d="M88,82 L88,176 L62,142 L62,82 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <path d="M88,82 L70,40 L60,82 Z" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <!-- Digital LCD Housing -->
    <rect x="78" y="62" width="138" height="68" rx="6" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2.5"/>
    <rect x="92" y="74" width="110" height="32" rx="3" fill="#D1FAE5" stroke="#34D399" stroke-width="1.5"/>
    <text x="147" y="96" font-family="monospace" font-size="18" font-weight="bold" fill="#064E3B" text-anchor="middle">25.40</text>
    <!-- Scale Ticks -->
    ${Array.from({ length: 18 }).map((_, idx) => `
      <line x1="${222 + idx * 6}" y1="84" x2="${222 + idx * 6}" y2="${idx % 5 === 0 ? 98 : 92}" stroke="#1E293B" stroke-width="1.2"/>
    `).join("")}
  </g>
`);

// 20. Insize Outside Micrometer
const svgMicrometer = wrapSquareSvg(`
  <ellipse cx="200" cy="330" rx="135" ry="18" fill="url(#studioShadow)"/>
  <g transform="translate(46,96)" filter="url(#softDrop)">
    <!-- C-Frame -->
    <path d="M115,45 C42,45 14,135 66,185 C106,224 166,196 168,142 L138,136 C134,168 102,182 82,162 C52,132 68,78 115,78 Z" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2.5"/>
    <!-- Anvil & Spindle -->
    <rect x="88" y="48" width="22" height="22" fill="url(#steelV)" stroke="#475569" stroke-width="1.8"/>
    <rect x="132" y="52" width="38" height="14" fill="url(#steelV)" stroke="#475569" stroke-width="1.8"/>
    <!-- Sleeve & Thimble -->
    <rect x="168" y="42" width="68" height="34" fill="url(#steelV)" stroke="#475569" stroke-width="2"/>
    <rect x="236" y="38" width="64" height="42" rx="3" fill="url(#steelV)" stroke="#334155" stroke-width="2"/>
    <rect x="300" y="48" width="18" height="22" rx="2" fill="url(#blackOxide)"/>
    <line x1="172" y1="59" x2="232" y2="59" stroke="#0F172A" stroke-width="1.5"/>
  </g>
`);

// 21. Dial Test Indicator & Thread Gauge
const svgDialIndicator = wrapSquareSvg(`
  <ellipse cx="200" cy="340" rx="105" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(105,46)" filter="url(#softDrop)">
    <!-- Stem & Probe -->
    <rect x="85" y="182" width="20" height="72" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <circle cx="95" cy="264" r="7" fill="#DC2626"/>
    <!-- Bezel -->
    <circle cx="95" cy="105" r="82" fill="url(#navyMetal)" stroke="#09192A" stroke-width="3"/>
    <circle cx="95" cy="105" r="68" fill="#FFFBEB" stroke="#94A3B8" stroke-width="2"/>
    <!-- Dial ticks & needle -->
    ${Array.from({ length: 12 }).map((_, i) => `
      <line x1="95" y1="42" x2="95" y2="52" stroke="#1E293B" stroke-width="2.2" transform="rotate(${i * 30} 95 105)"/>
    `).join("")}
    <line x1="95" y1="122" x2="128" y2="62" stroke="#DC2626" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="95" cy="105" r="7" fill="#0F172A"/>
  </g>
`);

const svgThreadGauge = wrapSquareSvg(`
  <ellipse cx="200" cy="330" rx="135" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(55,95)" filter="url(#softDrop)">
    <!-- Thread Ring Gauge -->
    <circle cx="95" cy="115" r="72" fill="url(#steelV)" stroke="#475569" stroke-width="3"/>
    <circle cx="95" cy="115" r="54" fill="none" stroke="#94A3B8" stroke-width="2"/>
    <circle cx="95" cy="115" r="32" fill="#FFFFFF" stroke="#334155" stroke-width="5"/>
    <!-- Go/No-Go Plug Gauge -->
    <rect x="195" y="45" width="38" height="145" rx="4" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2"/>
    <rect x="200" y="15" width="28" height="30" fill="url(#steelH)" stroke="#475569" stroke-width="1.8"/>
    <rect x="202" y="190" width="24" height="22" fill="url(#steelH)" stroke="#475569" stroke-width="1.8"/>
  </g>
`);

// 22. Boring Bar & External Turning Holder
function makeToolHolderSvg(isBoring = true) {
  return wrapSquareSvg(`
    <ellipse cx="200" cy="336" rx="140" ry="16" fill="url(#studioShadow)"/>
    <g transform="translate(46,120) rotate(-22 150 90)" filter="url(#softDrop)">
      ${
        isBoring
          ? `<rect x="70" y="54" width="225" height="52" rx="22" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>
             <path d="M40,48 L92,48 L92,106 L32,88 Z" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>`
          : `<rect x="65" y="48" width="228" height="58" rx="4" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>
             <path d="M30,40 L85,48 L85,106 L38,98 Z" fill="url(#blackOxide)" stroke="#111827" stroke-width="2.5"/>`
      }
      <!-- Mounted Carbide Insert -->
      <polygon points="24,62 56,46 66,76 34,90" fill="url(#tinGold)" stroke="#92400E" stroke-width="2"/>
      <circle cx="46" cy="68" r="5" fill="#1F2937"/>
      <circle cx="72" cy="76" r="7" fill="#9CA3AF" stroke="#111827" stroke-width="1.5"/>
    </g>
  `);
}

// 23. Allen Key Set, Router Bits & Industrial Oils
const svgAllenKeySet = wrapSquareSvg(`
  <ellipse cx="200" cy="338" rx="135" ry="16" fill="url(#studioShadow)"/>
  <g transform="translate(64,62)" filter="url(#softDrop)">
    <rect x="26" y="135" width="215" height="54" rx="8" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `
      <path d="M${48 + i * 26},245 L${48 + i * 26},${38 + i * 14} L${108 + i * 12},${38 + i * 14}" fill="none" stroke="url(#steelH)" stroke-width="${11 - i * 0.9}" stroke-linecap="round" stroke-linejoin="round"/>
    `).join("")}
  </g>
`);

const svgRouterBit = wrapSquareSvg(`
  <ellipse cx="200" cy="342" rx="95" ry="14" fill="url(#studioShadow)"/>
  <g transform="translate(135,38)" filter="url(#softDrop)">
    <rect x="44" y="12" width="42" height="142" rx="4" fill="url(#steelH)" stroke="#475569" stroke-width="2"/>
    <polygon points="10,175 120,175 65,286" fill="url(#tinGold)" stroke="#92400E" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="40" y="154" width="50" height="21" fill="url(#blackOxide)"/>
    <line x1="65" y1="175" x2="65" y2="282" stroke="#78350F" stroke-width="3"/>
  </g>
`);

const svgIndustrialOil = wrapSquareSvg(`
  <ellipse cx="200" cy="346" rx="100" ry="15" fill="url(#studioShadow)"/>
  <g transform="translate(115,44)" filter="url(#softDrop)">
    <rect x="64" y="8" width="42" height="22" rx="3" fill="#D97706" stroke="#92400E" stroke-width="2"/>
    <path d="M52,30 L118,30 L146,84 L146,282 C146,292 138,298 128,298 L42,298 C32,298 24,292 24,282 L24,84 Z" fill="url(#navyMetal)" stroke="#09192A" stroke-width="2.5"/>
    <rect x="34" y="112" width="102" height="128" rx="6" fill="#FFFFFF"/>
    <rect x="34" y="112" width="102" height="32" rx="4" fill="#F59E0B"/>
    <rect x="46" y="160" width="78" height="10" rx="2" fill="#0F2942"/>
    <rect x="46" y="182" width="58" height="8" rx="2" fill="#94A3B8"/>
    <rect x="46" y="198" width="68" height="8" rx="2" fill="#CBD5E1"/>
  </g>
`);

// Write all tool assets
const toolAssets = {
  "16er-ir-threading-insert.svg": svg16erThreading,
  "3pkt-milling-insert.svg": svg3pktMilling,
  "cnmg-turning-insert.svg": svgCnmgTurning,
  "wnmg-turning-insert.svg": svgWnmgTurning,
  "apmt-milling-insert.svg": svgApmtMilling,
  "mgmn-grooving-insert.svg": svgMgmnGrooving,
  "er32-precision-collet.svg": svgEr32Collet,
  "er16-collet-set.svg": svgEr16ColletSet,
  "er20-nut-set.svg": svgEr20Nut,
  "cat40-pull-stud.svg": makePullStudSvg("#334155", true),
  "mazak-bt40-pull-stud.svg": makePullStudSvg("#D97706", false),
  "er16-spanner.svg": svgErSpanner,
  "abt40-locking-device.svg": svgAbt40Locking,
  "bt40-er32-holder.svg": svgBt40Er32,
  "bt40-face-mill-arbor.svg": svgBt40FaceMill,
  "ballnose-55hrc.svg": makeEndmillSvg("tialnPurple", "ball"),
  "endmill-60hrc.svg": makeEndmillSvg("alcrnBlue", "flat"),
  "roughing-endmill.svg": makeEndmillSvg("tinGold", "rough"),
  "u-drill-wc.svg": svgUDrill,
  "hss-m35-drill-set.svg": svgHssDrillSet,
  "hss-spiral-tap.svg": svgSpiralTap,
  "carbide-reamer.svg": svgCarbideReamer,
  "insize-digital-caliper.svg": svgDigitalCaliper,
  "insize-micrometer.svg": svgMicrometer,
  "dial-test-indicator.svg": svgDialIndicator,
  "thread-ring-gauge.svg": svgThreadGauge,
  "s20r-boring-bar.svg": makeToolHolderSvg(true),
  "wtjnr-turning-holder.svg": makeToolHolderSvg(false),
  "eastman-allen-key-set.svg": svgAllenKeySet,
  "cnc-vbit-router.svg": svgRouterBit,
  "spiral-upcut-router.svg": makeEndmillSvg("steelH", "flat"),
  "oks-cutting-oil.svg": svgIndustrialOil,
  "z-premium-spindle-oil.svg": svgIndustrialOil,
};

for (const [filename, content] of Object.entries(toolAssets)) {
  fs.writeFileSync(path.join(TOOLS_DIR, filename), content, "utf8");
}

// Category visual thumbnails (clean industrial icons/graphics on white)
const categoryMap = {
  "carbide-insert.svg": svg16erThreading,
  "machine-tools-accessories.svg": svgBt40Er32,
  "machines.svg": svgAbt40Locking,
  "carbide-cutters.svg": makeEndmillSvg("tialnPurple", "ball"),
  "inserted-cutters.svg": svgBt40FaceMill,
  "drills.svg": svgUDrill,
  "measuring-instruments.svg": svgDigitalCaliper,
  "turning.svg": makeToolHolderSvg(false),
  "hss-tools.svg": svgSpiralTap,
  "hand-tools.svg": svgAllenKeySet,
  "router-tools.svg": svgRouterBit,
  "oils-cleaners.svg": svgIndustrialOil,
};

for (const [filename, content] of Object.entries(categoryMap)) {
  fs.writeFileSync(path.join(CATS_DIR, filename), content, "utf8");
}

// Brand logo pills (clean industrial typography SVGs)
const brands = [
  { slug: "tabikut", label: "TABIKUT", accent: "#D97706" },
  { slug: "mars-tech", label: "MARS-TECH", accent: "#0F2942" },
  { slug: "insize", label: "INSIZE", accent: "#1D4ED8" },
  { slug: "ceratizit", label: "CERATIZIT", accent: "#B91C1C" },
  { slug: "eastman", label: "EASTMAN", accent: "#1E3A5F" },
  { slug: "oks", label: "OKS", accent: "#EA580C" },
  { slug: "yuzuki", label: "YUZUKI", accent: "#0F2942" },
  { slug: "turnmax", label: "TURNMAX", accent: "#334155" },
  { slug: "turbocut", label: "TURBOCUT", accent: "#0284C7" },
  { slug: "acckee", label: "ACCKEE", accent: "#1E293B" },
  { slug: "crm", label: "CRM", accent: "#475569" },
  { slug: "z-premium", label: "Z PREMIUM", accent: "#B45309" },
];

for (const b of brands) {
  const brandSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 80" width="240" height="80">
  <rect width="240" height="80" rx="6" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
  <rect x="0" y="0" width="8" height="80" rx="2" fill="${b.accent}"/>
  <text x="124" y="47" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" letter-spacing="1.5" fill="#111827" text-anchor="middle">${b.label}</text>
</svg>\n`;
  fs.writeFileSync(path.join(BRANDS_DIR, `${b.slug}.svg`), brandSvg, "utf8");
}

// Secondary promo banners
function makeBannerSvg(filename, bgStart, bgEnd, badge, title, subtitle) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bgStart}"/>
      <stop offset="100%" stop-color="${bgEnd}"/>
    </linearGradient>
  </defs>
  <rect width="800" height="320" rx="12" fill="url(#bg)"/>
  <g opacity="0.1" stroke="#FFFFFF" stroke-width="1">
    <line x1="0" y1="64" x2="800" y2="64"/>
    <line x1="0" y1="128" x2="800" y2="128"/>
    <line x1="0" y1="192" x2="800" y2="192"/>
    <line x1="0" y1="256" x2="800" y2="256"/>
    <line x1="200" y1="0" x2="200" y2="320"/>
    <line x1="400" y1="0" x2="400" y2="320"/>
    <line x1="600" y1="0" x2="600" y2="320"/>
  </g>
  <rect x="48" y="48" width="190" height="28" rx="4" fill="#F59E0B"/>
  <text x="143" y="67" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="#111827" text-anchor="middle">${badge}</text>
  <text x="48" y="136" font-family="Arial, sans-serif" font-size="36" font-weight="800" fill="#FFFFFF">${title}</text>
  <text x="48" y="182" font-family="Arial, sans-serif" font-size="18" fill="#CBD5E1">${subtitle}</text>
  <circle cx="670" cy="160" r="88" fill="#FFFFFF" opacity="0.06"/>
  <circle cx="670" cy="160" r="56" fill="#FFFFFF" opacity="0.1"/>
</svg>\n`;
  fs.writeFileSync(path.join(BANNERS_DIR, filename), svg, "utf8");
}

makeBannerSvg(
  "banner-precision-collets.svg",
  "#0F2942",
  "#1E3A5F",
  "DIN 6499B AA GRADE",
  "0.010 Micron ER Collets",
  "Balanced up to 25,000 RPM for VMC &amp; HMC Spindles"
);
makeBannerSvg(
  "banner-carbide-grades.svg",
  "#111827",
  "#1F2937",
  "INDEXABLE TOOLING",
  "ISO Carbide Inserts",
  "TiN, TiAlN &amp; Dual-Tone CVD Grades for Steel, SS &amp; Cast Iron"
);
makeBannerSvg(
  "banner-gst-wholesale.svg",
  "#0A192F",
  "#0F2942",
  "B2B GST INVOICING",
  "Bulk CNC Shop Orders",
  "Claim 18% Input Tax Credit &amp; Pan-India Expedited Dispatch"
);

console.log(
  `Generated ${Object.keys(toolAssets).length} tool assets, ${Object.keys(categoryMap).length} category assets, ${brands.length} brand logos, and 3 secondary banners.`
);
