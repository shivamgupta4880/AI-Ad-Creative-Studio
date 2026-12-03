/**
 * Procedural ad art.
 *
 * Every sample ad on the site (HTML mockups and 3D textures) is generated
 * from these functions, so the site needs no image assets. Each ad is a
 * 400×500 (4:5) composition made of:
 *   scene    – the AI background
 *   product  – the cut-out product illustration
 *   layers   – brand chip, headline, price badge and CTA (data, so they can be
 *              rendered as SVG <text> or drawn onto a canvas with web fonts)
 *   raw      – the "phone photo" the ad was made from
 *
 * To use real screenshots instead, swap <AdArt> for next/image in the
 * components; the 3D scenes read from lib/textures.ts.
 */
import { AD_COPY, type IndustryKey } from "./constants";

export const AD_W = 400;
export const AD_H = 500;

export type Layout = "top" | "center" | "bottom";
export type LayerName = "brand" | "headline" | "price" | "cta";

type Pal = {
  name: string;
  bg0: string;
  bg1: string;
  glow: string;
  glow2: string;
  podium0: string;
  podium1: string;
  text: string;
  sub: string;
  badge: string;
  badgeText: string;
  cta: string;
  ctaText: string;
  chip: string;
  chipText: string;
  decor: "industry" | "bokeh" | "festive" | "rings";
};

const INDUSTRY_PAL: Record<IndustryKey, Pal> = {
  food: {
    name: "Signature",
    bg0: "#3A1607", bg1: "#100503", glow: "#FF7A1A", glow2: "#FFB45C",
    podium0: "#3B2014", podium1: "#1C0E08", text: "#FFF6EC", sub: "#F6CFA8",
    badge: "#FF9F1C", badgeText: "#1E0F00", cta: "#FFF6EC", ctaText: "#2A1207",
    chip: "rgba(255,255,255,0.14)", chipText: "#FFF6EC", decor: "industry",
  },
  fashion: {
    name: "Signature",
    bg0: "#40102A", bg1: "#12030C", glow: "#FF5C93", glow2: "#F6C453",
    podium0: "#4A1832", podium1: "#1E0712", text: "#FFF1F5", sub: "#F7B9CC",
    badge: "#F6C453", badgeText: "#2A0716", cta: "#FFF1F5", ctaText: "#40102A",
    chip: "rgba(255,255,255,0.14)", chipText: "#FFF1F5", decor: "industry",
  },
  ecommerce: {
    name: "Signature",
    bg0: "#0B2340", bg1: "#040A14", glow: "#22D3EE", glow2: "#7C5CFF",
    podium0: "#16304F", podium1: "#08121F", text: "#EEF8FF", sub: "#9FD9F0",
    badge: "#22D3EE", badgeText: "#04131A", cta: "#EEF8FF", ctaText: "#0B2340",
    chip: "rgba(255,255,255,0.12)", chipText: "#EEF8FF", decor: "industry",
  },
  realestate: {
    name: "Signature",
    bg0: "#18264A", bg1: "#F2A35E", glow: "#FFD08A", glow2: "#FF8A5C",
    podium0: "#2E6B43", podium1: "#1C4A2C", text: "#FFFFFF", sub: "#FFE3C4",
    badge: "#FF9F1C", badgeText: "#1E0F00", cta: "#FFFFFF", ctaText: "#18264A",
    chip: "rgba(255,255,255,0.16)", chipText: "#FFFFFF", decor: "industry",
  },
  salon: {
    name: "Signature",
    bg0: "#3E1A33", bg1: "#150812", glow: "#FF9EC4", glow2: "#F6D37A",
    podium0: "#4C2340", podium1: "#200C1A", text: "#FFF3F8", sub: "#F6C3D8",
    badge: "#F6D37A", badgeText: "#2A1020", cta: "#FFF3F8", ctaText: "#3E1A33",
    chip: "rgba(255,255,255,0.14)", chipText: "#FFF3F8", decor: "industry",
  },
  coaching: {
    name: "Signature",
    bg0: "#141C52", bg1: "#060920", glow: "#7C5CFF", glow2: "#22D3EE",
    podium0: "#1F2A6B", podium1: "#0B1033", text: "#F2F3FF", sub: "#B9BEFF",
    badge: "#FF9F1C", badgeText: "#1E0F00", cta: "#F2F3FF", ctaText: "#141C52",
    chip: "rgba(255,255,255,0.12)", chipText: "#F2F3FF", decor: "industry",
  },
  events: {
    name: "Signature",
    bg0: "#22083F", bg1: "#07020F", glow: "#B44BFF", glow2: "#22D3EE",
    podium0: "#2C0E52", podium1: "#0E0420", text: "#F8F0FF", sub: "#D7B8FF",
    badge: "#22D3EE", badgeText: "#04131A", cta: "#F8F0FF", ctaText: "#22083F",
    chip: "rgba(255,255,255,0.12)", chipText: "#F8F0FF", decor: "industry",
  },
};

const STYLE_PAL: Omit<Pal, "decor">[] = [
  // index 0 is replaced by the industry palette
  INDUSTRY_PAL.food,
  {
    name: "Minimal", bg0: "#F7F4EF", bg1: "#E6DFD4", glow: "#FFFFFF", glow2: "#F2E6D6",
    podium0: "#FFFFFF", podium1: "#D9D0C2", text: "#16141A", sub: "#5C5560",
    badge: "#16141A", badgeText: "#F7F4EF", cta: "#16141A", ctaText: "#F7F4EF",
    chip: "rgba(22,20,26,0.08)", chipText: "#16141A",
  },
  {
    name: "Bold sale", bg0: "#FF5A1F", bg1: "#B5122F", glow: "#FFD166", glow2: "#FF9F1C",
    podium0: "#FF7A3D", podium1: "#8E0E26", text: "#FFFFFF", sub: "#FFE3D1",
    badge: "#FFD166", badgeText: "#5A0714", cta: "#FFFFFF", ctaText: "#B5122F",
    chip: "rgba(255,255,255,0.18)", chipText: "#FFFFFF",
  },
  {
    name: "Premium", bg0: "#17150F", bg1: "#050504", glow: "#C9A45C", glow2: "#F3E1B0",
    podium0: "#2A251B", podium1: "#0B0A07", text: "#F3E6C4", sub: "#BFAF88",
    badge: "#C9A45C", badgeText: "#17150F", cta: "#C9A45C", ctaText: "#17150F",
    chip: "rgba(201,164,92,0.16)", chipText: "#F3E6C4",
  },
  {
    name: "Fresh", bg0: "#0F4744", bg1: "#052322", glow: "#4ADEDE", glow2: "#B7F06B",
    podium0: "#14605B", podium1: "#073330", text: "#F0FFFD", sub: "#A9EDE6",
    badge: "#FFE066", badgeText: "#173A00", cta: "#F0FFFD", ctaText: "#0F4744",
    chip: "rgba(255,255,255,0.14)", chipText: "#F0FFFD",
  },
  {
    name: "Neon", bg0: "#1D0C42", bg1: "#08031A", glow: "#7C5CFF", glow2: "#22D3EE",
    podium0: "#2A1660", podium1: "#0C0626", text: "#FFFFFF", sub: "#C4B5FF",
    badge: "#22D3EE", badgeText: "#04131A", cta: "#7C5CFF", ctaText: "#FFFFFF",
    chip: "rgba(124,92,255,0.22)", chipText: "#FFFFFF",
  },
  {
    name: "Festive", bg0: "#5A1010", bg1: "#1E0404", glow: "#FFB703", glow2: "#FF6B35",
    podium0: "#6B1A12", podium1: "#2A0805", text: "#FFF4DD", sub: "#FFD59A",
    badge: "#FFB703", badgeText: "#3A0A00", cta: "#FFB703", ctaText: "#3A0A00",
    chip: "rgba(255,183,3,0.18)", chipText: "#FFF4DD",
  },
  {
    name: "Pastel", bg0: "#ECE7FF", bg1: "#D3F1FA", glow: "#FFFFFF", glow2: "#FFD6E8",
    podium0: "#FFFFFF", podium1: "#C9D6F2", text: "#1B1740", sub: "#4D4A78",
    badge: "#7C5CFF", badgeText: "#FFFFFF", cta: "#1B1740", ctaText: "#FFFFFF",
    chip: "rgba(27,23,64,0.08)", chipText: "#1B1740",
  },
];

const STYLE_DECOR: Pal["decor"][] = ["industry", "bokeh", "rings", "bokeh", "bokeh", "rings", "festive", "bokeh"];
const STYLE_LAYOUT: Layout[] = ["top", "center", "bottom", "center", "top", "bottom", "bottom", "center"];

export const STYLE_NAMES = ["Signature", "Minimal", "Bold sale", "Premium", "Fresh", "Neon", "Festive", "Pastel"];

export function palette(industry: IndustryKey, style = 0): Pal {
  if (style % 8 === 0) return INDUSTRY_PAL[industry];
  const s = style % 8;
  return { ...STYLE_PAL[s], decor: STYLE_DECOR[s] } as Pal;
}

export function layoutFor(style = 0): Layout {
  return STYLE_LAYOUT[style % 8];
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

function dots(xs: number[], y: number, r: number, fill: string) {
  return xs.map((x) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");
}

function range(a: number, b: number, step: number) {
  const out: number[] = [];
  for (let v = a; v <= b + 0.001; v += step) out.push(Math.round(v * 10) / 10);
  return out;
}

const PRODUCTS: Record<IndustryKey, (p: string) => string> = {
  food: (p) => `
    <defs>
      <linearGradient id="${p}bt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F9C982"/><stop offset=".55" stop-color="#E3954A"/><stop offset="1" stop-color="#B5622A"/>
      </linearGradient>
      <linearGradient id="${p}bb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#EBA963"/><stop offset="1" stop-color="#A4541E"/>
      </linearGradient>
      <linearGradient id="${p}pt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#70402A"/><stop offset="1" stop-color="#341A0E"/>
      </linearGradient>
      <radialGradient id="${p}sh" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="200" cy="374" rx="132" ry="13" fill="#000" opacity=".38"/>
    <path d="M96 326H304a14 14 0 0 1 14 14v2a26 26 0 0 1-26 26H108a26 26 0 0 1-26-26v-2a14 14 0 0 1 14-14z" fill="url(#${p}bb)"/>
    <rect x="86" y="292" width="228" height="38" rx="19" fill="url(#${p}pt)"/>
    <path d="M98 300h30M150 304h40M220 302h36M270 306h24" stroke="#24110A" stroke-width="3" stroke-linecap="round" opacity=".55"/>
    <path d="M90 290H310L302 302H288L280 320L270 302H204L194 322L184 302H124L114 314L104 302Z" fill="#FFC93C"/>
    <rect x="94" y="278" width="212" height="14" rx="7" fill="#E2412E"/>
    <path d="M84 276q14.5-16 29 0t29 0t29 0t29 0t29 0t29 0t29 0t29 0v8H84z" fill="#5DBB3F"/>
    <path d="M88 262C88 196 144 166 200 166S312 196 312 262Q312 274 300 274H100Q88 274 88 262Z" fill="url(#${p}bt)"/>
    <ellipse cx="158" cy="204" rx="62" ry="28" fill="url(#${p}sh)"/>
    ${[
      [150, 200, -20], [182, 186, 10], [216, 184, -8], [248, 196, 24], [172, 222, 30],
      [228, 214, -16], [266, 226, 12], [130, 230, -30], [200, 206, 4], [292, 240, 40],
    ]
      .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="2.8" fill="#FFF3D6" transform="rotate(${a} ${x} ${y})"/>`)
      .join("")}
  `,
  fashion: (p) => {
    const row = (y: number, half: number) => dots(range(200 - half, 200 + half, 16), y, 2.6, "#F6C453");
    return `
    <defs>
      <linearGradient id="${p}dr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F45E8A"/><stop offset="1" stop-color="#9E1648"/>
      </linearGradient>
      <linearGradient id="${p}dl" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".45" stop-color="#000" stop-opacity="0"/>
        <stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".3"/>
      </linearGradient>
    </defs>
    <ellipse cx="200" cy="404" rx="104" ry="9" fill="#000" opacity=".3"/>
    <path d="M200 142V128a10 10 0 1 1 10-10" stroke="#D5D7E2" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M200 142L132 178H268Z" stroke="#D5D7E2" stroke-width="5" fill="none" stroke-linejoin="round"/>
    <path d="M152 186L134 212L150 222L162 200Z" fill="url(#${p}dr)"/>
    <path d="M248 186L266 212L250 222L238 200Z" fill="url(#${p}dr)"/>
    <path d="M160 248H240Q272 312 308 384Q200 404 92 384Q128 312 160 248Z" fill="url(#${p}dr)"/>
    <path d="M160 248H240Q272 312 308 384Q200 404 92 384Q128 312 160 248Z" fill="url(#${p}dl)"/>
    <path d="M182 252Q166 320 138 390M200 252V398M218 252Q234 320 262 390" stroke="#5E0C2B" stroke-width="2" opacity=".35" fill="none"/>
    <path d="M166 178Q200 194 234 178L248 186L240 244H160L152 186Z" fill="url(#${p}dr)"/>
    <path d="M182 180Q200 198 218 180" stroke="#F6C453" stroke-width="2.5" fill="none"/>
    <rect x="157" y="240" width="86" height="11" rx="3" fill="#F6C453"/>
    ${dots(range(166, 234, 12), 245.5, 1.6, "#9E1648")}
    ${row(296, 52)}${row(326, 68)}${row(354, 84)}
    <path d="M97 374Q200 394 303 374L308 384Q200 404 92 384Z" fill="#F6C453"/>
  `;
  },
  ecommerce: (p) => `
    <defs>
      <linearGradient id="${p}sh" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#FAFBFF"/><stop offset="1" stop-color="#A9AEC2"/>
      </linearGradient>
      <linearGradient id="${p}cu" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#30344A"/><stop offset="1" stop-color="#14161F"/>
      </linearGradient>
    </defs>
    <ellipse cx="200" cy="372" rx="128" ry="12" fill="#000" opacity=".35"/>
    <path d="M118 286C112 150 288 150 282 286" stroke="url(#${p}sh)" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M132 250C138 186 262 186 268 250" stroke="#2A2E40" stroke-width="9" fill="none" stroke-linecap="round"/>
    <rect x="108" y="232" width="20" height="24" rx="5" fill="#8C91A6"/>
    <rect x="272" y="232" width="20" height="24" rx="5" fill="#8C91A6"/>
    <rect x="136" y="254" width="28" height="90" rx="13" fill="url(#${p}cu)"/>
    <rect x="236" y="254" width="28" height="90" rx="13" fill="url(#${p}cu)"/>
    <rect x="82" y="246" width="66" height="106" rx="31" fill="url(#${p}sh)"/>
    <rect x="252" y="246" width="66" height="106" rx="31" fill="url(#${p}sh)"/>
    <rect x="99" y="294" width="32" height="5" rx="2.5" fill="#22D3EE"/>
    <rect x="269" y="294" width="32" height="5" rx="2.5" fill="#22D3EE"/>
    <ellipse cx="104" cy="276" rx="8" ry="22" fill="#fff" opacity=".55"/>
    <ellipse cx="274" cy="276" rx="8" ry="22" fill="#fff" opacity=".45"/>
  `,
  realestate: (p) => `
    <defs>
      <linearGradient id="${p}gl" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#A8DEFF"/><stop offset="1" stop-color="#3C74B5"/>
      </linearGradient>
      <linearGradient id="${p}wm" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#FFE0A3"/><stop offset="1" stop-color="#F0A23C"/>
      </linearGradient>
      <linearGradient id="${p}gr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3F9256"/><stop offset="1" stop-color="#22562F"/>
      </linearGradient>
    </defs>
    <ellipse cx="200" cy="376" rx="186" ry="26" fill="url(#${p}gr)"/>
    <path d="M214 368L250 368L272 396L196 396Z" fill="#D9CFBF" opacity=".9"/>
    <rect x="268" y="262" width="20" height="106" fill="#C9C3B6"/>
    <rect x="92" y="262" width="176" height="106" fill="#F3F0E9"/>
    <rect x="84" y="254" width="210" height="10" fill="#E3DED4"/>
    <rect x="108" y="278" width="92" height="74" fill="url(#${p}gl)"/>
    <path d="M139 278V352M170 278V352M108 314H200" stroke="#E9EEF5" stroke-width="3"/>
    <path d="M114 284L150 330" stroke="#fff" stroke-width="6" opacity=".25"/>
    <rect x="214" y="294" width="36" height="74" fill="#A66B3F"/>
    <circle cx="242" cy="332" r="3" fill="#F6D37A"/>
    <rect x="150" y="196" width="168" height="60" fill="#272C38"/>
    <rect x="136" y="188" width="196" height="10" fill="#EDE9E1"/>
    <rect x="164" y="208" width="140" height="40" fill="url(#${p}wm)"/>
    <path d="M199 208V248M234 208V248M269 208V248" stroke="#272C38" stroke-width="3"/>
    <circle cx="232" cy="300" r="30" fill="#FFD68A" opacity=".18"/>
    <rect x="66" y="320" width="8" height="50" fill="#5B3B23"/>
    <circle cx="70" cy="300" r="30" fill="#2F7A45"/>
    <circle cx="54" cy="322" r="22" fill="#3B8F53"/>
    <circle cx="88" cy="320" r="22" fill="#2B6E3F"/>
    <rect x="336" y="334" width="6" height="36" fill="#5B3B23"/>
    <circle cx="339" cy="322" r="20" fill="#3B8F53"/>
  `,
  salon: (p) => `
    <defs>
      <linearGradient id="${p}am" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#C0621B"/><stop offset=".35" stop-color="#F8B66B"/><stop offset="1" stop-color="#B0561A"/>
      </linearGradient>
      <linearGradient id="${p}jr" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#F9D2DD"/><stop offset="1" stop-color="#E08CA5"/>
      </linearGradient>
      <linearGradient id="${p}gd" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#C9952E"/><stop offset=".5" stop-color="#F6D37A"/><stop offset="1" stop-color="#B9832A"/>
      </linearGradient>
    </defs>
    <ellipse cx="214" cy="374" rx="128" ry="12" fill="#000" opacity=".35"/>
    <path d="M96 372Q104 330 140 316Q124 350 96 372Z" fill="#7BC68E"/>
    <path d="M110 374Q140 346 176 350Q146 370 110 374Z" fill="#5FAF76"/>
    <path d="M186 174V150Q186 126 200 126Q214 126 214 150V174Z" fill="#3A3340"/>
    <rect x="178" y="170" width="44" height="40" rx="8" fill="#26212C"/>
    <rect x="183" y="206" width="34" height="18" rx="4" fill="#1A161F"/>
    <rect x="156" y="220" width="88" height="152" rx="20" fill="url(#${p}am)"/>
    <rect x="168" y="232" width="10" height="126" rx="5" fill="#fff" opacity=".35"/>
    <rect x="168" y="278" width="64" height="56" rx="6" fill="#FFF7EE"/>
    <rect x="180" y="292" width="40" height="7" rx="3.5" fill="#C0621B"/>
    <rect x="186" y="306" width="28" height="4" rx="2" fill="#E2B48A"/>
    <rect x="190" y="316" width="20" height="4" rx="2" fill="#E2B48A"/>
    <rect x="254" y="320" width="76" height="52" rx="10" fill="url(#${p}jr)"/>
    <rect x="250" y="304" width="84" height="20" rx="6" fill="url(#${p}gd)"/>
    <rect x="262" y="330" width="8" height="34" rx="4" fill="#fff" opacity=".35"/>
    <circle cx="300" cy="240" r="7" fill="#fff" opacity=".22"/>
    <circle cx="318" cy="262" r="4" fill="#fff" opacity=".2"/>
    <circle cx="122" cy="252" r="5" fill="#fff" opacity=".18"/>
  `,
  coaching: (p) => `
    <defs>
      <linearGradient id="${p}cp" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3A3F55"/><stop offset="1" stop-color="#14161F"/>
      </linearGradient>
    </defs>
    <ellipse cx="200" cy="372" rx="128" ry="12" fill="#000" opacity=".38"/>
    <rect x="100" y="326" width="200" height="42" rx="6" fill="#3D6BFF"/>
    <rect x="100" y="326" width="200" height="8" rx="4" fill="#fff" opacity=".18"/>
    <rect x="122" y="334" width="6" height="26" rx="2" fill="#fff" opacity=".55"/>
    <rect x="134" y="334" width="6" height="26" rx="2" fill="#fff" opacity=".55"/>
    <rect x="288" y="330" width="8" height="34" fill="#F4EFE3"/>
    <rect x="116" y="290" width="178" height="38" rx="6" fill="#FF9F1C"/>
    <rect x="116" y="290" width="178" height="7" rx="3.5" fill="#fff" opacity=".2"/>
    <rect x="282" y="294" width="8" height="30" fill="#FFF4E0"/>
    <rect x="140" y="300" width="70" height="6" rx="3" fill="#7A3E00" opacity=".45"/>
    <rect x="108" y="258" width="188" height="34" rx="6" fill="#22C55E"/>
    <rect x="108" y="258" width="188" height="7" rx="3.5" fill="#fff" opacity=".2"/>
    <rect x="112" y="262" width="8" height="26" fill="#F4FFF7"/>
    <path d="M150 226V256Q200 280 250 256V226L200 242Z" fill="#171923"/>
    <path d="M200 186L294 214L200 242L106 214Z" fill="url(#${p}cp)"/>
    <path d="M200 186L294 214L200 196L106 214Z" fill="#fff" opacity=".08"/>
    <path d="M200 214Q252 218 270 228V266" stroke="#FF9F1C" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <rect x="264" y="262" width="12" height="22" rx="4" fill="#FF9F1C"/>
    <circle cx="200" cy="214" r="6" fill="#FF9F1C"/>
  `,
  events: (p) => {
    const lines = range(170, 258, 9)
      .map((v) => `<path d="M140 ${v}H260M${v - 14} 150V280" />`)
      .join("");
    const confetti = [
      [96, 170, "#FF9F1C", 20], [312, 150, "#22D3EE", -30], [330, 260, "#FF5C93", 45], [84, 290, "#7C5CFF", -15],
      [290, 330, "#FFD166", 60], [120, 360, "#22D3EE", 15], [270, 190, "#FF5C93", 10], [130, 220, "#FFD166", 70],
    ]
      .map(([x, y, c, a]) => `<rect x="${x}" y="${y}" width="10" height="5" rx="1.5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`)
      .join("");
    return `
    <defs>
      <radialGradient id="${p}hd" cx=".38" cy=".32" r=".75">
        <stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#C5C9D6"/><stop offset="1" stop-color="#6B7083"/>
      </radialGradient>
      <linearGradient id="${p}hn" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#3A3E4E"/><stop offset=".5" stop-color="#1B1D26"/><stop offset="1" stop-color="#0E0F15"/>
      </linearGradient>
      <clipPath id="${p}cl"><circle cx="200" cy="214" r="48"/></clipPath>
    </defs>
    ${confetti}
    <ellipse cx="206" cy="398" rx="70" ry="8" fill="#000" opacity=".3"/>
    <g transform="rotate(-16 200 290)">
      <path d="M174 272H226L214 388Q200 400 186 388Z" fill="url(#${p}hn)"/>
      <rect x="194" y="300" width="12" height="24" rx="6" fill="#22D3EE"/>
      <rect x="166" y="254" width="68" height="20" rx="7" fill="#2B2E3B"/>
      <rect x="166" y="262" width="68" height="4" fill="#7C5CFF"/>
      <circle cx="200" cy="214" r="48" fill="url(#${p}hd)"/>
      <g clip-path="url(#${p}cl)" stroke="#4E5263" stroke-width="1.6" opacity=".55" fill="none">${lines}</g>
      <ellipse cx="184" cy="196" rx="16" ry="10" fill="#fff" opacity=".5"/>
    </g>
  `;
  },
};

/* ------------------------------------------------------------------ */
/* Scenes                                                              */
/* ------------------------------------------------------------------ */

function bokeh(p: string, pal: Pal, seed = 1) {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let out = "";
  for (let i = 0; i < 12; i++) {
    const x = Math.round(rnd() * 400);
    const y = Math.round(rnd() * 330);
    const r = Math.round(6 + rnd() * 22);
    const c = i % 3 === 0 ? pal.glow2 : pal.glow;
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${(0.06 + rnd() * 0.16).toFixed(2)}"/>`;
  }
  return out;
}

function podium(p: string, pal: Pal, cy = 376) {
  return `
    <ellipse cx="200" cy="${cy + 70}" rx="130" ry="20" fill="${pal.podium1}"/>
    <path d="M70 ${cy}V${cy + 70}H330V${cy}Z" fill="url(#${p}pd)"/>
    <ellipse cx="200" cy="${cy}" rx="130" ry="20" fill="${pal.podium0}"/>
    <ellipse cx="200" cy="${cy}" rx="130" ry="20" fill="url(#${p}pt)" />
  `;
}

function industryDecor(industry: IndustryKey, p: string, pal: Pal) {
  switch (industry) {
    case "food":
      return `${bokeh(p, pal, 3)}
        <path d="M168 150q-14-22 0-40t0-40M200 140q-14-22 0-40t0-40M232 150q-14-22 0-40t0-40" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".1"/>`;
    case "fashion":
      return `<path d="M110 420V200A90 90 0 0 1 290 200V420Z" fill="${pal.glow}" opacity=".12"/>
        <path d="M126 420V206A74 74 0 0 1 274 206V420Z" fill="none" stroke="${pal.glow2}" stroke-width="1.5" opacity=".45"/>
        ${bokeh(p, { ...pal, glow: pal.glow2 }, 5)}`;
    case "ecommerce":
      return `${[60, 100, 140, 180].map((r) => `<circle cx="200" cy="290" r="${r}" fill="none" stroke="${pal.glow}" stroke-width="1.2" opacity="${(0.42 - r / 600).toFixed(2)}"/>`).join("")}
        ${range(0, 400, 40).map((x) => `<path d="M${x} 500L${200 + (x - 200) * 0.35} 380" stroke="${pal.glow}" stroke-width="1" opacity=".14"/>`).join("")}`;
    case "realestate":
      return `<circle cx="300" cy="250" r="54" fill="#FFD08A" opacity=".9"/>
        <circle cx="300" cy="250" r="96" fill="#FFD08A" opacity=".18"/>
        <path d="M0 330V292H26V270H48V300H74V256H96V330ZM300 330V284H322V262H350V290H372V270H400V330Z" fill="#2A3558" opacity=".55"/>
        <path d="M0 340Q100 300 200 330T400 320V360H0Z" fill="#244F37" opacity=".6"/>`;
    case "salon":
      return `${bokeh(p, pal, 7)}
        ${[[80, 120, 30], [320, 100, -20], [340, 210, 60], [60, 230, -40]]
          .map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="14" ry="7" fill="${pal.glow}" opacity=".35" transform="rotate(${a} ${x} ${y})"/>`)
          .join("")}`;
    case "coaching":
      return `${range(0, 400, 24).map((x) => `<path d="M${x} 0V500" stroke="${pal.glow}" stroke-width="1" opacity=".08"/>`).join("")}
        ${range(0, 500, 24).map((y) => `<path d="M0 ${y}H400" stroke="${pal.glow}" stroke-width="1" opacity=".08"/>`).join("")}
        <path d="M300 120l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" fill="${pal.glow2}" opacity=".7"/>
        <path d="M80 220l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff" opacity=".5"/>`;
    case "events":
      return `<path d="M60 0L170 420H230L120 0Z" fill="url(#${p}beam)" opacity=".7"/>
        <path d="M340 0L230 420H170L280 0Z" fill="url(#${p}beam2)" opacity=".7"/>
        ${bokeh(p, pal, 11)}`;
  }
}

function styleDecor(p: string, pal: Pal, decor: Pal["decor"], industry: IndustryKey) {
  if (decor === "industry") return industryDecor(industry, p, pal);
  if (decor === "rings")
    return [70, 120, 170].map((r) => `<circle cx="200" cy="300" r="${r}" fill="none" stroke="${pal.glow2}" stroke-width="1.5" opacity=".3"/>`).join("");
  if (decor === "festive") {
    const bulbs = range(10, 390, 26)
      .map((x, i) => {
        const y = 34 + Math.sin((x / 400) * Math.PI) * 26;
        return `<circle cx="${x}" cy="${y.toFixed(1)}" r="4" fill="${i % 2 ? pal.glow : pal.glow2}"/><circle cx="${x}" cy="${y.toFixed(1)}" r="10" fill="${pal.glow}" opacity=".18"/>`;
      })
      .join("");
    return `<path d="M0 30Q200 92 400 30" stroke="${pal.glow}" stroke-width="1.2" fill="none" opacity=".5"/>${bulbs}${bokeh(p, pal, 13)}`;
  }
  return bokeh(p, pal, 2);
}

export function sceneMarkup(industry: IndustryKey, style: number, p: string) {
  const pal = palette(industry, style);
  const layout = layoutFor(style);
  const isRE = industry === "realestate" && style % 8 === 0;
  const productCy = layout === "bottom" ? 236 : 312;
  const podiumY = layout === "bottom" ? 300 : 380;
  return `
    <defs>
      <linearGradient id="${p}bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${pal.bg0}"/><stop offset="1" stop-color="${pal.bg1}"/>
      </linearGradient>
      <radialGradient id="${p}gw" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${pal.glow}" stop-opacity=".75"/><stop offset=".55" stop-color="${pal.glow}" stop-opacity=".18"/><stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${p}gw2" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${pal.glow2}" stop-opacity=".45"/><stop offset="1" stop-color="${pal.glow2}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${p}pd" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="${pal.podium1}"/><stop offset=".45" stop-color="${pal.podium0}"/><stop offset="1" stop-color="${pal.podium1}"/>
      </linearGradient>
      <radialGradient id="${p}pt" cx=".5" cy=".3" r=".7">
        <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${p}beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${pal.glow}" stop-opacity=".7"/><stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${p}beam2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${pal.glow2}" stop-opacity=".55"/><stop offset="1" stop-color="${pal.glow2}" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="${p}scrim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${pal.bg1}" stop-opacity="0"/><stop offset="1" stop-color="${pal.bg1}" stop-opacity=".92"/>
      </linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#${p}bg)"/>
    <circle cx="320" cy="60" r="160" fill="url(#${p}gw2)"/>
    ${styleDecor(p, pal, pal.decor, industry)}
    <circle cx="200" cy="${productCy}" r="210" fill="url(#${p}gw)"/>
    ${isRE ? "" : podium(p, pal, podiumY)}
    ${layout === "bottom" ? `<rect y="300" width="400" height="200" fill="url(#${p}scrim)"/>` : ""}
  `;
}

export function productTransform(style: number) {
  return layoutFor(style) === "bottom"
    ? "translate(200 236) scale(.84) translate(-200 -290)"
    : "translate(200 314) scale(.9) translate(-200 -290)";
}

export function productMarkup(industry: IndustryKey, style: number, p: string) {
  return `<g transform="${productTransform(style)}">${PRODUCTS[industry](p + "p")}</g>`;
}

/* ------------------------------------------------------------------ */
/* Raw "phone photo"                                                    */
/* ------------------------------------------------------------------ */

export function rawMarkup(industry: IndustryKey, p: string) {
  const kind =
    industry === "realestate" ? "outdoor" : industry === "events" ? "dim" : industry === "fashion" ? "wall" : "table";
  const bg =
    kind === "outdoor"
      ? `<rect width="400" height="500" fill="url(#${p}sky)"/>
         <path d="M0 300Q120 290 260 305T400 296V500H0Z" fill="#6D735F"/>
         <path d="M0 120Q200 170 400 110" stroke="#2A2A2A" stroke-width="1.4" fill="none" opacity=".7"/>
         <rect x="330" y="300" width="50" height="40" rx="10" fill="#555" filter="url(#${p}bl)"/>`
      : kind === "dim"
        ? `<rect width="400" height="500" fill="url(#${p}dim)"/>
           <path d="M0 360H400V500H0Z" fill="#1C1A20"/>
           <path d="M60 470Q140 420 210 450T360 430" stroke="#0B0B0E" stroke-width="5" fill="none"/>`
        : kind === "wall"
          ? `<rect width="400" height="500" fill="url(#${p}wall)"/>
             <rect x="300" y="40" width="80" height="400" fill="#8F877C" opacity=".6"/>
             <path d="M0 430H400V500H0Z" fill="#6E655A"/>
             <circle cx="200" cy="112" r="4" fill="#555"/>`
          : `<rect width="400" height="500" fill="url(#${p}wall)"/>
             <path d="M0 0H400V60H0Z" fill="#000" opacity=".06"/>
             <rect x="40" y="190" width="54" height="70" rx="6" fill="#D7D0C4" filter="url(#${p}bl)"/>
             <rect x="320" y="150" width="34" height="120" rx="8" fill="#5B6E5E" filter="url(#${p}bl)"/>
             <path d="M0 290L400 272V500H0Z" fill="url(#${p}tb)"/>
             <path d="M0 290L400 272" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
             <path d="M0 330Q200 318 400 326M0 390Q200 372 400 384M0 450Q200 436 400 448" stroke="#3E362E" stroke-width="2" opacity=".35" fill="none"/>`;
  return `
    <defs>
      <linearGradient id="${p}wall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ABA396"/><stop offset="1" stop-color="#8A8276"/>
      </linearGradient>
      <linearGradient id="${p}tb" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#76695C"/><stop offset="1" stop-color="#4A4139"/>
      </linearGradient>
      <linearGradient id="${p}sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#B9BDC3"/><stop offset="1" stop-color="#D8D9DB"/>
      </linearGradient>
      <linearGradient id="${p}dim" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#36313B"/><stop offset="1" stop-color="#1A171D"/>
      </linearGradient>
      <radialGradient id="${p}fl" cx=".52" cy=".48" r=".5">
        <stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${p}vg" cx=".5" cy=".5" r=".75">
        <stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/>
      </radialGradient>
      <filter id="${p}bl"><feGaussianBlur stdDeviation="5"/></filter>
      <filter id="${p}du">
        <feColorMatrix type="saturate" values=".45"/>
        <feComponentTransfer><feFuncR type="linear" slope=".86" intercept=".04"/><feFuncG type="linear" slope=".86" intercept=".04"/><feFuncB type="linear" slope=".82" intercept=".05"/></feComponentTransfer>
      </filter>
      <filter id="${p}gn" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
        <feColorMatrix type="saturate" values="0"/>
      </filter>
    </defs>
    <g transform="rotate(-2 200 250) scale(1.06) translate(-12 -14)">
      ${bg}
      <ellipse cx="236" cy="384" rx="120" ry="15" fill="#000" opacity=".42"/>
      <g filter="url(#${p}du)">${productMarkup(industry, 0, p + "r")}</g>
    </g>
    <rect width="400" height="500" fill="url(#${p}fl)"/>
    <rect width="400" height="500" fill="url(#${p}vg)"/>
    <rect width="400" height="500" filter="url(#${p}gn)" opacity=".16"/>
  `;
}

/* ------------------------------------------------------------------ */
/* Text layers (data, rendered to SVG or canvas)                        */
/* ------------------------------------------------------------------ */

export type TextItem = {
  text: string;
  x: number;
  y: number;
  size: number;
  weight: number;
  color: string;
  family: "display" | "sans";
  align: "left" | "center" | "right";
  tracking?: number;
  opacity?: number;
};

export type ShapeItem =
  | { kind: "rect"; x: number; y: number; w: number; h: number; r: number; fill: string; stroke?: string }
  | { kind: "circle"; cx: number; cy: number; r: number; fill: string; stroke?: string };

export type Layer = {
  shapes: ShapeItem[];
  texts: TextItem[];
  bounds: { x: number; y: number; w: number; h: number };
};

export function adLayers(industry: IndustryKey, style = 0): Record<LayerName, Layer> {
  const pal = palette(industry, style);
  const layout = layoutFor(style);
  const c = AD_COPY[industry];
  const long = c.price.length > 5;

  const brandW = Math.round(c.brand.length * 7.2 + 34);
  const brandX = layout === "center" ? 200 - brandW / 2 : 22;
  const brand: Layer = {
    shapes: [
      { kind: "rect", x: brandX, y: 22, w: brandW, h: 26, r: 13, fill: pal.chip },
      { kind: "circle", cx: brandX + 13, cy: 35, r: 5, fill: pal.badge },
    ],
    texts: [{ text: c.brand, x: brandX + 24, y: 39.5, size: 12, weight: 600, color: pal.chipText, family: "sans", align: "left" }],
    bounds: { x: brandX, y: 22, w: brandW, h: 26 },
  };

  const hAlign = layout === "center" ? "center" : "left";
  const hx = layout === "center" ? 200 : 24;
  const hy = layout === "bottom" ? 360 : 96;
  const hsize = 38;
  const headline: Layer = {
    shapes: [],
    texts: [
      { text: c.headline[0], x: hx, y: hy, size: hsize, weight: 700, color: pal.text, family: "display", align: hAlign, tracking: -1.2 },
      { text: c.headline[1], x: hx, y: hy + 40, size: hsize, weight: 700, color: pal.text, family: "display", align: hAlign, tracking: -1.2 },
      { text: c.sub, x: hx, y: hy + 68, size: 14, weight: 500, color: pal.sub, family: "sans", align: hAlign },
    ],
    bounds: { x: layout === "center" ? 40 : 18, y: hy - 34, w: layout === "center" ? 320 : 330, h: 112 },
  };

  const pr = 46;
  const pcx = layout === "bottom" ? 330 : layout === "center" ? 74 : 326;
  const pcy = layout === "bottom" ? 98 : 238;
  const price: Layer = {
    shapes: [
      { kind: "circle", cx: pcx, cy: pcy, r: pr + 6, fill: pal.badge === "#16141A" ? "rgba(22,20,26,.12)" : "rgba(255,255,255,.16)" },
      { kind: "circle", cx: pcx, cy: pcy, r: pr, fill: pal.badge },
    ],
    texts: [
      { text: c.priceNote, x: pcx, y: pcy - 12, size: 11, weight: 600, color: pal.badgeText, family: "sans", align: "center", opacity: 0.8 },
      { text: c.price, x: pcx, y: pcy + 14, size: long ? 19 : 23, weight: 800, color: pal.badgeText, family: "display", align: "center", tracking: -0.6 },
    ],
    bounds: { x: pcx - pr - 6, y: pcy - pr - 6, w: (pr + 6) * 2, h: (pr + 6) * 2 },
  };

  const ctaW = Math.round(c.cta.length * 8.6 + 44);
  const ctaX = layout === "center" ? 200 - ctaW / 2 : layout === "bottom" ? 400 - 24 - ctaW : 24;
  const ctaY = layout === "bottom" ? 440 : 432;
  const cta: Layer = {
    shapes: [{ kind: "rect", x: ctaX, y: ctaY, w: ctaW, h: 42, r: 21, fill: pal.cta }],
    texts: [{ text: c.cta, x: ctaX + ctaW / 2, y: ctaY + 26.5, size: 15, weight: 700, color: pal.ctaText, family: "sans", align: "center" }],
    bounds: { x: ctaX, y: ctaY, w: ctaW, h: 42 },
  };

  return { brand, headline, price, cta };
}

/* SVG renderers ------------------------------------------------------ */

export type FontMode = "css" | "system";

/* "css" uses the page's web fonts (inline SVG). "system" is for SVGs served as
   images, which cannot see page fonts or CSS variables. */
const FONT_CSS: Record<FontMode, { display: string; sans: string }> = {
  css: {
    display: "font-family:var(--font-sora),var(--font-inter),var(--font-noto-deva),system-ui,sans-serif",
    sans: "font-family:var(--font-inter),var(--font-noto-deva),system-ui,sans-serif",
  },
  system: {
    display: "font-family:Sora,Inter,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
    sans: "font-family:Inter,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif",
  },
};

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function layerSvg(layer: Layer, mode: FontMode = "css") {
  const shapes = layer.shapes
    .map((s) =>
      s.kind === "rect"
        ? `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" fill="${s.fill}"/>`
        : `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.fill}"/>`,
    )
    .join("");
  const texts = layer.texts
    .map(
      (t) =>
        `<text x="${t.x}" y="${t.y}" font-size="${t.size}" font-weight="${t.weight}" fill="${t.color}" text-anchor="${
          t.align === "center" ? "middle" : t.align === "right" ? "end" : "start"
        }"${t.opacity ? ` opacity="${t.opacity}"` : ""} style="${FONT_CSS[mode][t.family]};letter-spacing:${t.tracking ?? 0}px">${esc(t.text)}</text>`,
    )
    .join("");
  return shapes + texts;
}

/** Inner markup of a finished ad. Wrap in an <svg viewBox="0 0 400 500">. */
export function adMarkup(industry: IndustryKey, style: number, p: string, mode: FontMode = "css") {
  const L = adLayers(industry, style);
  return (
    sceneMarkup(industry, style, p) +
    productMarkup(industry, style, p) +
    layerSvg(L.brand, mode) +
    layerSvg(L.headline, mode) +
    layerSvg(L.price, mode) +
    layerSvg(L.cta, mode)
  );
}

/** Scene and product only, for compositions that set their own HTML text. */
export function blankMarkup(industry: IndustryKey, style: number, p: string) {
  return sceneMarkup(industry, style, p) + productMarkup(industry, style, p);
}

/** URL of a statically generated SVG (see app/art/[slug]/route.ts). */
export function artUrl(industry: IndustryKey, style: number | "raw" = 0) {
  return `/art/${industry}-${style}.svg`;
}

export function svgDoc(inner: string, w = AD_W, h = AD_H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AD_W} ${AD_H}" width="${w}" height="${h}">${inner}</svg>`;
}

export function adAlt(industry: IndustryKey) {
  const c = AD_COPY[industry];
  return `Sample ${c.label.toLowerCase()} ad for ${c.brand}: ${c.headline.join(" ")}, ${c.price} ${c.priceNote}, ${c.cta}`;
}
