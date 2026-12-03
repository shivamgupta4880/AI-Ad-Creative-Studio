/**
 * Canvas-generated textures for the 3D scenes. Everything is drawn at runtime
 * from lib/adArt.ts, so no image files are fetched.
 *
 * SLOT: to use real ad screenshots, load them with THREE.TextureLoader and
 * return them from adTexture() instead of drawing.
 */
import * as THREE from "three";
import { AD_H, AD_W, adLayers, type Layer, type LayerName } from "./adArt";
import { AD_COPY, type IndustryKey } from "./constants";

type Fonts = { display: string; sans: string };

let fontsCache: Fonts | null = null;
function fonts(): Fonts {
  if (fontsCache) return fontsCache;
  const cs = getComputedStyle(document.documentElement);
  const inter = cs.getPropertyValue("--font-inter").trim();
  const sora = cs.getPropertyValue("--font-sora").trim();
  fontsCache = {
    display: `${sora ? sora + "," : ""}${inter ? inter + "," : ""}system-ui,sans-serif`,
    sans: `${inter ? inter + "," : ""}system-ui,sans-serif`,
  };
  return fontsCache;
}

let fontsReady: Promise<void> | null = null;
export function ensureFonts() {
  if (!fontsReady) {
    const f = fonts();
    fontsReady = Promise.all([
      document.fonts.load(`700 38px ${f.display}`, "Aa₹"),
      document.fonts.load(`800 20px ${f.display}`, "₹0"),
      document.fonts.load(`600 14px ${f.sans}`, "Aa"),
      document.fonts.load(`700 14px ${f.sans}`, "Aa"),
    ])
      .then(() => undefined)
      .catch(() => undefined);
  }
  return fontsReady;
}

/**
 * Raster art pre-rendered at build time by app/tex/[slug]/route.ts.
 * Decoded with createImageBitmap so the main thread never rasterises SVG
 * (that cost several seconds per image on some GPUs and froze the page).
 */
type Bitmap = ImageBitmap | HTMLImageElement;
const bmpCache = new Map<string, Promise<Bitmap>>();
export function texUrl(industry: IndustryKey, kind: "ad" | "scene" | "product" | "raw", style = 0) {
  if (kind === "raw") return `/tex/${industry}-raw.webp`;
  return `/tex/${industry}-${style}${kind === "ad" ? "" : "-" + kind}.webp`;
}
function loadBitmap(url: string): Promise<Bitmap> {
  let p = bmpCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} ${url}`);
        return r.blob();
      })
      .then((b) =>
        typeof createImageBitmap === "function"
          ? createImageBitmap(b)
          : new Promise<HTMLImageElement>((resolve, reject) => {
              const img = new Image();
              img.onload = () => resolve(img);
              img.onerror = reject;
              img.src = URL.createObjectURL(b);
            }),
      );
    bmpCache.set(url, p);
  }
  return p;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawLayer(ctx: CanvasRenderingContext2D, layer: Layer, s: number) {
  const f = fonts();
  for (const sh of layer.shapes) {
    ctx.fillStyle = sh.fill;
    ctx.beginPath();
    if (sh.kind === "rect") ctx.roundRect(sh.x * s, sh.y * s, sh.w * s, sh.h * s, sh.r * s);
    else ctx.arc(sh.cx * s, sh.cy * s, sh.r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const t of layer.texts) {
    ctx.save();
    ctx.font = `${t.weight} ${t.size * s}px ${t.family === "display" ? f.display : f.sans}`;
    ctx.fillStyle = t.color;
    ctx.textAlign = t.align;
    ctx.textBaseline = "alphabetic";
    ctx.globalAlpha = t.opacity ?? 1;
    (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(t.tracking ?? 0) * s}px`;
    ctx.fillText(t.text, t.x * s, t.y * s, 352 * s);
    ctx.restore();
  }
}

const texCache = new Map<string, Promise<THREE.Texture>>();
function cached(key: string, make: () => Promise<THREE.Texture>) {
  let p = texCache.get(key);
  if (!p) {
    p = make();
    texCache.set(key, p);
  }
  return p;
}

/** A finished ad as one texture. */
export function adTexture(industry: IndustryKey, style = 0, scale = 1, radius = 22) {
  return cached(`ad:${industry}:${style}:${scale}:${radius}`, async () => {
    await ensureFonts();
    const img = await loadBitmap(texUrl(industry, "ad", style));
    const w = AD_W * scale;
    const h = AD_H * scale;
    const c = canvas(w, h);
    const ctx = c.getContext("2d")!;
    roundRect(ctx, 0, 0, w, h, radius * scale);
    ctx.save();
    ctx.clip();
    ctx.drawImage(img, 0, 0, w, h);
    const L = adLayers(industry, style);
    (["brand", "headline", "price", "cta"] as LayerName[]).forEach((n) => drawLayer(ctx, L[n], scale));
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 2 * scale;
    roundRect(ctx, scale, scale, w - 2 * scale, h - 2 * scale, (radius - 1) * scale);
    ctx.stroke();
    return toTexture(c);
  });
}

/** Separate layers of one ad, all the same size so they line up when stacked. */
export function sceneTexture(industry: IndustryKey, style = 0, scale = 1.28) {
  return cached(`scene:${industry}:${style}:${scale}`, async () => {
    const img = await loadBitmap(texUrl(industry, "scene", style));
    const c = canvas(AD_W * scale, AD_H * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return toTexture(c);
  });
}

export function productTexture(industry: IndustryKey, style = 0, scale = 1.28) {
  return cached(`product:${industry}:${style}:${scale}`, async () => {
    const img = await loadBitmap(texUrl(industry, "product", style));
    const c = canvas(AD_W * scale, AD_H * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return toTexture(c);
  });
}

export function layerTexture(industry: IndustryKey, style: number, name: LayerName, scale = 1.28) {
  return cached(`layer:${industry}:${style}:${name}:${scale}`, async () => {
    await ensureFonts();
    const c = canvas(AD_W * scale, AD_H * scale);
    drawLayer(c.getContext("2d")!, adLayers(industry, style)[name], scale);
    return toTexture(c);
  });
}

/** The raw phone photo plus a low-res pixel grid used to colour dissolve particles. */
export async function rawPhoto(industry: IndustryKey, scale = 1.28, radius = 0) {
  const key = `raw:${industry}:${scale}:${radius}`;
  const tex = await cached(key, async () => {
    const img = await loadBitmap(texUrl(industry, "raw"));
    const c = canvas(AD_W * scale, AD_H * scale);
    const ctx = c.getContext("2d")!;
    if (radius) {
      roundRect(ctx, 0, 0, c.width, c.height, radius * scale);
      ctx.clip();
    }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    return toTexture(c);
  });
  return tex;
}

export async function rawPixels(industry: IndustryKey, cols: number, rows: number) {
  const [raw, prod] = await Promise.all([
    loadBitmap(texUrl(industry, "raw")),
    loadBitmap(texUrl(industry, "product", 0)),
  ]);
  const c = canvas(cols, rows);
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(raw, 0, 0, cols, rows);
  const color = ctx.getImageData(0, 0, cols, rows).data;
  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(prod, 0, 0, cols, rows);
  const mask = ctx.getImageData(0, 0, cols, rows).data;
  return { color, mask };
}

/** Value noise shared by the dissolve shader and the particle release times. */
export function dissolveField(cols: number, rows: number, seed = 7) {
  const g = 9;
  const grid: number[] = [];
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (g + 1) * (g + 1); i++) grid.push(rnd());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const noise = (u: number, v: number) => {
    const x = u * g;
    const y = v * g;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const at = (i: number, j: number) => grid[Math.min(g, j) * (g + 1) + Math.min(g, i)];
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return a + (b - a) * fy;
  };
  const data = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const u = (i + 0.5) / cols;
      const v = (j + 0.5) / rows;
      const dx = u - 0.5;
      const dy = (v - 0.6) * 1.25;
      const dist = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 0.75);
      data[j * cols + i] = 0.5 * noise(u, v) + 0.5 * dist;
    }
  }
  return data;
}

export function fieldTexture(data: Float32Array, cols: number, rows: number) {
  const bytes = new Uint8Array(cols * rows * 4);
  for (let i = 0; i < cols * rows; i++) {
    const v = Math.round(data[i] * 255);
    bytes[i * 4] = v;
    bytes[i * 4 + 1] = v;
    bytes[i * 4 + 2] = v;
    bytes[i * 4 + 3] = 255;
  }
  // canvas rows run top-down, texture rows bottom-up
  const flipped = new Uint8Array(bytes.length);
  const stride = cols * 4;
  for (let j = 0; j < rows; j++) flipped.set(bytes.subarray(j * stride, (j + 1) * stride), (rows - 1 - j) * stride);
  const t = new THREE.DataTexture(flipped, cols, rows, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

/** Pill label such as "Food dish, 98%". */
export function labelTexture(text: string, accent = "#22D3EE") {
  return cached(`label:${text}:${accent}`, async () => {
    await ensureFonts();
    const f = fonts();
    const s = 2;
    const c = canvas(1, 1);
    let ctx = c.getContext("2d")!;
    ctx.font = `600 ${15 * s}px ${f.sans}`;
    const tw = ctx.measureText(text).width;
    c.width = Math.ceil(tw + 52 * s);
    c.height = 40 * s;
    ctx = c.getContext("2d")!;
    ctx.fillStyle = "rgba(10,10,18,0.86)";
    roundRect(ctx, 1, 1, c.width - 2, c.height - 2, 20 * s);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.5 * s;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(20 * s, c.height / 2, 5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `600 ${15 * s}px ${f.sans}`;
    ctx.fillStyle = "#F4F4F8";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 34 * s, c.height / 2 + 1);
    const t = toTexture(c);
    t.userData.aspect = c.width / c.height;
    return t;
  });
}

/** Phone screen chrome: status bar, account row, action icons and caption lines. */
export function feedTexture(industry: IndustryKey) {
  return cached(`feed:${industry}`, async () => {
    await ensureFonts();
    const f = fonts();
    const W = 612;
    const H = 1302; // matches the 2.04 × 4.34 screen plane
    const c = canvas(W, H);
    const ctx = c.getContext("2d")!;
    const k = W / 2.04; // px per world unit
    roundRect(ctx, 0, 0, W, H, 0.26 * k);
    ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0E0E16");
    g.addColorStop(1, "#07070B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // dynamic island
    ctx.fillStyle = "#000";
    roundRect(ctx, W / 2 - 64, 22, 128, 36, 18);
    ctx.fill();
    // status bar
    ctx.fillStyle = "#F4F4F8";
    ctx.font = `600 24px ${f.sans}`;
    ctx.textBaseline = "middle";
    ctx.fillText("9:41", 44, 42);
    ctx.fillRect(W - 92, 32, 40, 20);
    ctx.fillRect(W - 50, 37, 4, 10);

    // account row
    const rowY = 0.43 * k;
    const av = ctx.createLinearGradient(30, rowY - 26, 82, rowY + 26);
    av.addColorStop(0, "#7C5CFF");
    av.addColorStop(1, "#22D3EE");
    ctx.fillStyle = av;
    ctx.beginPath();
    ctx.arc(56, rowY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F4F4F8";
    ctx.font = `600 24px ${f.sans}`;
    ctx.fillText(AD_COPY[industry].brand, 96, rowY - 12);
    ctx.fillStyle = "#9A9AB0";
    ctx.font = `500 19px ${f.sans}`;
    ctx.fillText("Sponsored", 96, rowY + 16);
    ctx.fillStyle = "#9A9AB0";
    [0, 1, 2].forEach((i) => {
      ctx.beginPath();
      ctx.arc(W - 70 + i * 14, rowY, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // action row under the ad (ad occupies y 0.6–3.0 units from top)
    const ay = 3.18 * k;
    ctx.strokeStyle = "#F4F4F8";
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    // heart
    ctx.beginPath();
    const hx = 52;
    ctx.moveTo(hx, ay + 12);
    ctx.bezierCurveTo(hx - 28, ay - 6, hx - 14, ay - 24, hx, ay - 10);
    ctx.bezierCurveTo(hx + 14, ay - 24, hx + 28, ay - 6, hx, ay + 12);
    ctx.fillStyle = "#FF4D6D";
    ctx.fill();
    // comment
    ctx.beginPath();
    ctx.arc(110, ay - 2, 15, 0.3, Math.PI * 2 - 0.1);
    ctx.lineTo(126, ay + 14);
    ctx.stroke();
    // send
    ctx.beginPath();
    ctx.moveTo(152, ay - 14);
    ctx.lineTo(186, ay - 14);
    ctx.lineTo(166, ay + 16);
    ctx.lineTo(162, ay - 2);
    ctx.closePath();
    ctx.stroke();
    // save
    ctx.beginPath();
    ctx.moveTo(W - 64, ay - 16);
    ctx.lineTo(W - 40, ay - 16);
    ctx.lineTo(W - 40, ay + 16);
    ctx.lineTo(W - 52, ay + 6);
    ctx.lineTo(W - 64, ay + 16);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = "#F4F4F8";
    ctx.font = `600 21px ${f.sans}`;
    ctx.fillText("2,481 likes", 36, ay + 52);
    ctx.fillStyle = "#3A3A4C";
    roundRect(ctx, 36, ay + 82, W - 140, 14, 7);
    ctx.fill();
    roundRect(ctx, 36, ay + 108, W - 260, 14, 7);
    ctx.fill();
    roundRect(ctx, 36, ay + 134, W - 320, 14, 7);
    ctx.fill();

    // home indicator
    ctx.fillStyle = "#F4F4F8";
    roundRect(ctx, W / 2 - 80, H - 28, 160, 8, 4);
    ctx.fill();
    return toTexture(c);
  });
}

/** Dashed edit boxes and handles drawn over an ad's text layers. */
export function editOverlayTexture(industry: IndustryKey, style = 0, scale = 1) {
  return cached(`edit:${industry}:${style}:${scale}`, async () => {
    const c = canvas(AD_W * scale, AD_H * scale);
    const ctx = c.getContext("2d")!;
    const L = adLayers(industry, style);
    (["headline", "price", "cta"] as LayerName[]).forEach((n, i) => {
      const b = L[n].bounds;
      const pad = 6;
      ctx.setLineDash([8 * scale, 6 * scale]);
      ctx.strokeStyle = i === 0 ? "#22D3EE" : "rgba(255,255,255,0.75)";
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect((b.x - pad) * scale, (b.y - pad) * scale, (b.w + pad * 2) * scale, (b.h + pad * 2) * scale);
      ctx.setLineDash([]);
      ctx.fillStyle = i === 0 ? "#22D3EE" : "#FFFFFF";
      const corners = [
        [b.x - pad, b.y - pad],
        [b.x + b.w + pad, b.y - pad],
        [b.x - pad, b.y + b.h + pad],
        [b.x + b.w + pad, b.y + b.h + pad],
      ];
      corners.forEach(([x, y]) => ctx.fillRect((x - 4) * scale, (y - 4) * scale, 8 * scale, 8 * scale));
    });
    return toTexture(c);
  });
}

/** Rounded app-style icons for the share step. */
export function shareIconTexture(kind: "instagram" | "whatsapp" | "facebook") {
  return cached(`icon:${kind}`, async () => {
    const S = 256;
    const c = canvas(S, S);
    const ctx = c.getContext("2d")!;
    let fill: string | CanvasGradient;
    if (kind === "instagram") {
      const g = ctx.createLinearGradient(0, S, S, 0);
      g.addColorStop(0, "#FEDA75");
      g.addColorStop(0.35, "#FA7E1E");
      g.addColorStop(0.6, "#D62976");
      g.addColorStop(1, "#4F5BD5");
      fill = g;
    } else if (kind === "whatsapp") fill = "#25D366";
    else fill = "#1877F2";
    ctx.fillStyle = fill;
    roundRect(ctx, 8, 8, S - 16, S - 16, 60);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.fillStyle = "#fff";
    ctx.lineWidth = 16;
    if (kind === "instagram") {
      roundRect(ctx, 64, 64, 128, 128, 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(128, 128, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(166, 90, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === "whatsapp") {
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.arc(128, 124, 64, Math.PI * 0.75, Math.PI * 2.62);
      ctx.lineTo(70, 194);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(102, 104);
      ctx.quadraticCurveTo(100, 150, 152, 154);
      ctx.lineWidth = 16;
      ctx.lineCap = "round";
      ctx.stroke();
    } else {
      ctx.font = "800 170px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      ctx.fillText("f", 140, 214);
    }
    return toTexture(c);
  });
}

/** Soft radial sprite for glows and laser halos. */
let glowTex: THREE.Texture | null = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = canvas(128, 128);
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}
