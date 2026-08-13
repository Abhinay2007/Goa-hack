/**
 * HH GOA 2026 — client-side graphic engine.
 * Everything is composed straight onto a canvas (no DOM screenshots),
 * so the exported PNG is a real, high-resolution image file.
 */

export type StyleId = "signal" | "grid" | "night";
export type FormatId = "pfp" | "id";

export type Theme = {
  id: StyleId;
  name: string;
  tag: string;
  blurb: string;
  bg: string;
  ink: string;
  accent: string;
  accent2: string;
  swatch: [string, string, string];
};

export const THEMES: Record<StyleId, Theme> = {
  signal: {
    id: "signal",
    name: "GOA SUNSET",
    tag: "FRAME 01",
    blurb: "Green sky, yellow sun.",
    bg: "#0e6b3c",
    ink: "#fdfaf0",
    accent: "#f5d915",
    accent2: "#ec1a72",
    swatch: ["#0e6b3c", "#f5d915", "#ec1a72"],
  },
  grid: {
    id: "grid",
    name: "BEACH GRID",
    tag: "FRAME 02",
    blurb: "Line-art shoreline.",
    bg: "#0a5230",
    ink: "#fdfaf0",
    accent: "#f5d915",
    accent2: "#ffffff",
    swatch: ["#0a5230", "#f5d915", "#ffffff"],
  },
  night: {
    id: "night",
    name: "NIGHT MARKET",
    tag: "FRAME 03",
    blurb: "After-hours Goa glow.",
    bg: "#04331f",
    ink: "#fdfaf0",
    accent: "#ffd84d",
    accent2: "#ec1a72",
    swatch: ["#04331f", "#ffd84d", "#ec1a72"],
  },
};

export const THEME_LIST = [THEMES.signal, THEMES.grid, THEMES.night];

export const EVENT = {
  name: "HH GOA 2026",
  hashtag: "#FrameInGoa",
  coords: "15.2993° N / 74.1240° E",
  dates: "FEB 2026 · GOA, IN",
};

export type Transform = { zoom: number; x: number; y: number };

export type GraphicInput = {
  format: FormatId;
  style: StyleId;
  image: CanvasImageSource | null;
  transform: Transform;
  name: string;
  role: string;
  title: string;
  serial: string;
};

export const DIMS: Record<FormatId, { w: number; h: number }> = {
  pfp: { w: 1080, h: 1080 },
  id: { w: 1350, h: 1080 },
};

/* ---------------- primitives ---------------- */

function rr(ctx: C, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

type C = CanvasRenderingContext2D;

function srcSize(img: CanvasImageSource) {
  const any = img as HTMLImageElement & { naturalWidth?: number };
  const w = any.naturalWidth || (any as unknown as ImageBitmap).width || 1;
  const h = any.naturalHeight || (any as unknown as ImageBitmap).height || 1;
  return { w, h };
}

function cover(
  ctx: C,
  img: CanvasImageSource,
  x: number,
  y: number,
  w: number,
  h: number,
  t: Transform,
) {
  const { w: iw, h: ih } = srcSize(img);
  const s = Math.max(w / iw, h / ih) * t.zoom;
  const dw = iw * s;
  const dh = ih * s;
  const dx = x + (w - dw) / 2 + t.x * w;
  const dy = y + (h - dh) / 2 + t.y * h;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function spaced(
  ctx: C,
  text: string,
  x: number,
  y: number,
  tracking: number,
  align: "left" | "center" | "right" = "left",
) {
  const chars = [...text];
  const total =
    chars.reduce((a, c) => a + ctx.measureText(c).width, 0) + tracking * (chars.length - 1);
  let cx = align === "left" ? x : align === "center" ? x - total / 2 : x - total;
  const prev = ctx.textAlign;
  ctx.textAlign = "left";
  for (const c of chars) {
    ctx.fillText(c, cx, y);
    cx += ctx.measureText(c).width + tracking;
  }
  ctx.textAlign = prev;
  return total;
}

function fitFont(ctx: C, text: string, max: number, start: number, weight = 700, min = 26) {
  let size = start;
  for (;;) {
    ctx.font = `${weight} ${size}px "Space Grotesk", system-ui, sans-serif`;
    if (ctx.measureText(text).width <= max || size <= min) break;
    size -= 2;
  }
  return size;
}

let noiseTile: HTMLCanvasElement | null = null;
function noise(ctx: C, w: number, h: number, alpha: number) {
  if (typeof document === "undefined") return;
  if (!noiseTile) {
    const t = document.createElement("canvas");
    t.width = t.height = 160;
    const tc = t.getContext("2d")!;
    const d = tc.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = 120 + Math.random() * 135;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    tc.putImageData(d, 0, 0);
    noiseTile = t;
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = "overlay";
  const p = ctx.createPattern(noiseTile, "repeat");
  if (p) {
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function gridLines(ctx: C, w: number, h: number, step: number, color: string, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let x = step; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = step; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function barcode(ctx: C, x: number, y: number, w: number, h: number, seed: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  let cx = x;
  let s = seed || 7;
  while (cx < x + w) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const bw = 2 + (s % 7);
    if ((s >> 5) % 3 !== 0) ctx.fillRect(cx, y, bw, h);
    cx += bw + 3 + ((s >> 9) % 3);
  }
  ctx.restore();
}

function placeholder(ctx: C, x: number, y: number, w: number, h: number, th: Theme) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "rgba(255,255,255,0.10)");
  g.addColorStop(1, "rgba(255,255,255,0.03)");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.strokeStyle = th.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = th.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const fs = Math.round(Math.min(w, h) * 0.11);
  ctx.font = `700 ${fs}px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, "YOUR PHOTO", x + w / 2, y + h / 2 - fs * 0.62, fs * 0.06, "center");
  ctx.fillStyle = th.accent;
  spaced(ctx, "GOES HERE", x + w / 2, y + h / 2 + fs * 0.62, fs * 0.06, "center");
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

/* ---------------- Goa scene kit (flat line-art, HH Goa key art) ---------------- */

const OUTLINE = "#0a3a22";
const SAND = "#fdfaf0";
const SEA_LIGHT = "rgba(255,255,255,0.16)";

type PalmSkin = { trunk: string; stripe: string; frond: string; outline: string };

function palm(
  ctx: C,
  x: number,
  baseY: number,
  h: number,
  lean: number,
  skin: PalmSkin,
  scale = 1,
) {
  const tx = x + lean;
  const ty = baseY - h;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // trunk
  ctx.strokeStyle = skin.trunk;
  ctx.lineWidth = 13 * scale;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3, baseY - h * 0.62, tx, ty);
  ctx.stroke();
  ctx.strokeStyle = skin.stripe;
  ctx.lineWidth = 3.5 * scale;
  ctx.beginPath();
  ctx.moveTo(x + 3 * scale, baseY);
  ctx.quadraticCurveTo(x + lean * 0.3 + 3 * scale, baseY - h * 0.62, tx + 1.5 * scale, ty);
  ctx.stroke();

  // fronds — drooping, pointed, with midribs
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const a = -Math.PI - 0.3 + t * (Math.PI + 0.6);
    const len = h * (0.42 + 0.16 * Math.sin(t * Math.PI));
    const dx = Math.cos(a);
    const dy = Math.sin(a) * 0.5;
    const ex = tx + dx * len;
    const ey = ty + dy * len + len * 0.5;
    const mx = tx + dx * len * 0.55;
    const my = ty + dy * len * 0.55 - len * 0.1;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(mx, my - len * 0.16, ex, ey);
    ctx.quadraticCurveTo(mx + dx * len * 0.06, my + len * 0.24, tx, ty);
    ctx.fillStyle = skin.frond;
    ctx.fill();
    ctx.strokeStyle = skin.outline;
    ctx.lineWidth = 3 * scale;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(mx, my + len * 0.05, ex, ey);
    ctx.lineWidth = 2 * scale;
    ctx.stroke();
  }
  ctx.restore();
}

function sunSet(ctx: C, cx: number, cy: number, r: number, color: string, rays = true) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  if (rays) {
    for (let i = 0; i < 11; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / 11);
      const r1 = r * 1.16;
      const r2 = r * (i % 2 ? 1.3 : 1.46);
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - r * 1.9, cy - 4);
    ctx.lineTo(cx - r * 1.28, cy - 4);
    ctx.moveTo(cx + r * 1.28, cy - 4);
    ctx.lineTo(cx + r * 1.9, cy - 4);
    ctx.stroke();
  }
  // water reflections
  for (let i = 0; i < 4; i++) {
    const w = r * (0.86 - i * 0.2);
    const y = cy + 26 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, y, Math.max(w, 14), 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function hills(ctx: C, w: number, y: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  const bumps: [number, number, number][] = [
    [w * 0.14, w * 0.15, 46],
    [w * 0.36, w * 0.1, 30],
    [w * 0.78, w * 0.18, 58],
    [w * 0.95, w * 0.12, 34],
  ];
  for (const [cx, rw, rh] of bumps) {
    ctx.beginPath();
    ctx.ellipse(cx, y, rw, rh, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function waveLine(ctx: C, x: number, y: number, w: number, color: string, amp = 6) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  const step = 26;
  for (let cx = x; cx < x + w; cx += step) {
    ctx.quadraticCurveTo(cx + step / 2, y - amp, cx + step, y);
  }
  ctx.stroke();
  ctx.restore();
}

function shore(ctx: C, W: number, y: number, H: number) {
  ctx.save();
  ctx.fillStyle = SAND;
  ctx.beginPath();
  ctx.moveTo(0, y + 40);
  ctx.quadraticCurveTo(W * 0.3, y - 22, W * 0.58, y + 26);
  ctx.quadraticCurveTo(W * 0.84, y + 64, W, y + 8);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function pinkPill(ctx: C, text: string, cx: number, cy: number, fs: number, pink: string) {
  ctx.save();
  ctx.font = `700 ${fs}px "Space Grotesk", system-ui, sans-serif`;
  const w = ctx.measureText(text).width + fs * 1.6;
  const h = fs * 1.9;
  ctx.fillStyle = pink;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = SAND;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 2);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.restore();
}

function skyWash(ctx: C, W: number, H: number, top: string, bottom: string) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

/* ---------------- PFP frames ---------------- */

function pfpSignal(ctx: C, input: GraphicInput, th: Theme) {
  const W = 1080;
  skyWash(ctx, W, W, "#0b5c33", "#127a45");
  // sea band
  const HZ = 660;
  ctx.fillStyle = "#0f7a45";
  ctx.fillRect(0, HZ, W, W - HZ);
  hills(ctx, W, HZ + 2, "#2e9459");
  sunSet(ctx, 540, HZ, 430, th.accent);

  waveLine(ctx, 60, HZ + 78, 260, SEA_LIGHT);
  waveLine(ctx, W - 340, HZ + 96, 280, SEA_LIGHT);
  waveLine(ctx, 120, HZ + 150, 320, SEA_LIGHT);

  shore(ctx, W, 872, W);

  const skin: PalmSkin = {
    trunk: "#1c7a49",
    stripe: th.accent,
    frond: "#2f9e5f",
    outline: OUTLINE,
  };
  palm(ctx, 96, 918, 470, -58, skin, 1);
  palm(ctx, 990, 930, 520, 52, skin, 1);
  palm(ctx, 250, 962, 250, 42, skin, 0.7);

  // photo medallion
  const R = 268;
  const cy = 480;
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#0a3a22";
  ctx.fillRect(540 - R, cy - R, R * 2, R * 2);
  if (input.image) cover(ctx, input.image, 540 - R, cy - R, R * 2, R * 2, input.transform);
  else placeholder(ctx, 540 - R, cy - R, R * 2, R * 2, th);
  ctx.restore();

  ctx.lineWidth = 16;
  ctx.strokeStyle = th.accent;
  ctx.beginPath();
  ctx.arc(540, cy, R + 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = th.accent2;
  ctx.beginPath();
  ctx.arc(540, cy, R + 24, 0, Math.PI * 2);
  ctx.stroke();

  // top brand
  ctx.fillStyle = th.accent;
  ctx.textAlign = "center";
  ctx.font = `700 82px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, "HACKER HOUSE", 540, 108, 4, "center");
  ctx.fillStyle = SAND;
  ctx.font = `500 24px "IBM Plex Mono", monospace`;
  spaced(ctx, "GOA, INDIA · 2026", 540, 148, 8, "center");
  ctx.textAlign = "left";

  pinkPill(ctx, EVENT.hashtag, 540, 1000, 38, th.accent2);

  ctx.fillStyle = OUTLINE;
  ctx.font = `500 21px "IBM Plex Mono", monospace`;
  spaced(ctx, EVENT.coords, 60, 946, 3, "left");
  ctx.textAlign = "right";
  spaced(ctx, EVENT.dates, 1020, 946, 3, "right");
  ctx.textAlign = "left";
}

function pfpGrid(ctx: C, input: GraphicInput, th: Theme) {
  const W = 1080;
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, W);
  gridLines(ctx, W, W, 60, th.accent, 0.12);

  const HZ = 640;
  ctx.fillStyle = "#0d6a3e";
  ctx.fillRect(0, HZ, W, W - HZ);
  hills(ctx, W, HZ + 2, "#1f8a50");
  sunSet(ctx, 860, HZ, 130, th.accent, false);
  waveLine(ctx, 70, HZ + 70, 300, SEA_LIGHT);
  waveLine(ctx, 640, HZ + 120, 340, SEA_LIGHT);
  shore(ctx, W, 862, W);

  const skin: PalmSkin = { trunk: "#176b40", stripe: th.accent, frond: "#28905a", outline: OUTLINE };
  palm(ctx, 86, 930, 430, -46, skin, 0.95);
  palm(ctx, 1002, 942, 400, 44, skin, 0.9);

  // photo panel
  const x = 150,
    y = 214,
    s = 700;
  ctx.save();
  rr(ctx, x, y, s, s, 26);
  ctx.clip();
  ctx.fillStyle = "#08331f";
  ctx.fillRect(x, y, s, s);
  if (input.image) cover(ctx, input.image, x, y, s, s, input.transform);
  else placeholder(ctx, x, y, s, s, th);
  ctx.restore();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 8;
  rr(ctx, x, y, s, s, 26);
  ctx.stroke();

  ctx.strokeStyle = th.accent2;
  ctx.lineWidth = 7;
  const b = 58;
  const corners: [number, number, number, number][] = [
    [x - 20, y - 20, 1, 1],
    [x + s + 20, y - 20, -1, 1],
    [x - 20, y + s + 20, 1, -1],
    [x + s + 20, y + s + 20, -1, -1],
  ];
  for (const [cx, cy2, sx, sy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * b, cy2);
    ctx.lineTo(cx, cy2);
    ctx.lineTo(cx, cy2 + sy * b);
    ctx.stroke();
  }

  ctx.fillStyle = th.accent;
  ctx.font = `700 66px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, "HH GOA 2026", 62, 118, 2, "left");
  ctx.fillStyle = SAND;
  ctx.font = `500 23px "IBM Plex Mono", monospace`;
  ctx.textAlign = "right";
  spaced(ctx, "BUILDERS ONLY", 1018, 112, 5, "right");
  ctx.textAlign = "left";

  pinkPill(ctx, EVENT.hashtag, 300, 1004, 34, "#ec1a72");
  ctx.fillStyle = OUTLINE;
  ctx.font = `500 21px "IBM Plex Mono", monospace`;
  ctx.textAlign = "right";
  spaced(ctx, EVENT.coords, 1018, 1014, 2, "right");
  ctx.textAlign = "left";
}

function pfpNight(ctx: C, input: GraphicInput, th: Theme) {
  const W = 1080;
  skyWash(ctx, W, W, "#021f13", "#05452a");

  // stars
  for (let i = 0; i < 70; i++) {
    const sx = (i * 613) % W;
    const sy = (i * 271) % 620;
    ctx.globalAlpha = 0.2 + ((i * 37) % 60) / 140;
    ctx.fillStyle = "#eafff2";
    ctx.fillRect(sx, sy, 3, 3);
  }
  ctx.globalAlpha = 1;

  // moon
  ctx.fillStyle = th.accent;
  ctx.beginPath();
  ctx.arc(866, 176, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#021f13";
  ctx.beginPath();
  ctx.arc(834, 156, 68, 0, Math.PI * 2);
  ctx.fill();

  const HZ = 690;
  ctx.fillStyle = "#063a24";
  ctx.fillRect(0, HZ, W, W - HZ);
  hills(ctx, W, HZ + 2, "#0a4d2f");
  waveLine(ctx, 80, HZ + 66, 300, "rgba(255,216,77,0.35)");
  waveLine(ctx, 620, HZ + 108, 340, "rgba(255,216,77,0.25)");
  shore(ctx, W, 890, W);

  const skin: PalmSkin = { trunk: "#0d5533", stripe: "#1d7a4a", frond: "#0f6640", outline: "#062b1a" };
  palm(ctx, 74, 946, 500, -54, skin, 1);
  palm(ctx, 1012, 952, 460, 48, skin, 0.95);

  const R = 292;
  const cy = 460;
  ctx.save();
  ctx.shadowColor = "rgba(255,216,77,0.45)";
  ctx.shadowBlur = 70;
  ctx.beginPath();
  ctx.arc(540, cy, R + 14, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,216,77,0.22)";
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(540, cy, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#04281a";
  ctx.fillRect(540 - R, cy - R, R * 2, R * 2);
  if (input.image) cover(ctx, input.image, 540 - R, cy - R, R * 2, R * 2, input.transform);
  else placeholder(ctx, 540 - R, cy - R, R * 2, R * 2, th);
  ctx.restore();

  const ring = ctx.createLinearGradient(240, 200, 860, 800);
  ring.addColorStop(0, th.accent);
  ring.addColorStop(1, th.accent2);
  ctx.strokeStyle = ring;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(540, cy, R + 9, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = SAND;
  ctx.font = `500 24px "IBM Plex Mono", monospace`;
  spaced(ctx, "NIGHT MARKET · BUILDERS ONLY", 540, 104, 8, "center");
  ctx.fillStyle = th.accent;
  ctx.font = `700 76px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, "HH GOA 2026", 540, 862, 4, "center");
  ctx.textAlign = "left";
  pinkPill(ctx, EVENT.hashtag, 540, 1002, 36, th.accent2);
}

/* ---------------- Builder ID ---------------- */

function idCard(ctx: C, input: GraphicInput, th: Theme) {
  const W = 1350,
    H = 1080;
  skyWash(ctx, W, H, "#0b5c33", th.bg);
  gridLines(ctx, W, H, 54, th.accent, 0.08);

  // shoreline strip at the bottom
  const HZ = H - 130;
  ctx.fillStyle = "#0f7040";
  ctx.fillRect(0, HZ, W, H - HZ);
  hills(ctx, W, HZ + 2, "#1c8a51");
  sunSet(ctx, 1200, HZ, 58, th.accent, false);
  waveLine(ctx, 60, HZ + 54, 260, SEA_LIGHT);
  shore(ctx, W, H - 96, H);

  const skin: PalmSkin = { trunk: "#17693f", stripe: th.accent, frond: "#2a8f58", outline: OUTLINE };
  palm(ctx, 1300, H - 24, 230, 26, skin, 0.55);
  palm(ctx, 54, H - 36, 200, -22, skin, 0.5);

  // top accent bar
  ctx.fillStyle = th.accent;
  ctx.fillRect(0, 0, W, 16);
  ctx.fillStyle = th.accent2;
  ctx.fillRect(0, 16, W, 6);

  const PAD = 72;

  // header
  ctx.fillStyle = th.accent;
  ctx.font = `700 54px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, EVENT.name, PAD, 124, 3, "left");
  ctx.fillStyle = hexA(SAND, 0.75);
  ctx.font = `500 22px "IBM Plex Mono", monospace`;
  spaced(ctx, "BUILDER IDENTITY", PAD, 164, 7, "left");

  ctx.textAlign = "right";
  ctx.fillStyle = th.accent2;
  ctx.font = `600 22px "IBM Plex Mono", monospace`;
  spaced(ctx, `ID ${input.serial}`, W - PAD, 124, 4, "right");
  ctx.fillStyle = hexA(SAND, 0.65);
  ctx.font = `500 22px "IBM Plex Mono", monospace`;
  spaced(ctx, EVENT.dates, W - PAD, 162, 4, "right");
  ctx.textAlign = "left";

  ctx.strokeStyle = hexA(SAND, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, 204);
  ctx.lineTo(W - PAD, 204);
  ctx.stroke();

  // photo
  const px = PAD,
    py = 246,
    pw = 420,
    ph = 500;
  ctx.save();
  rr(ctx, px, py, pw, ph, 20);
  ctx.clip();
  ctx.fillStyle = "#08331f";
  ctx.fillRect(px, py, pw, ph);
  if (input.image) cover(ctx, input.image, px, py, pw, ph, input.transform);
  else placeholder(ctx, px, py, pw, ph, th);
  ctx.restore();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 6;
  rr(ctx, px, py, pw, ph, 20);
  ctx.stroke();

  // status chip on photo
  const statusText = "STATUS: SHIPPING";
  ctx.font = `600 19px "IBM Plex Mono", monospace`;
  const statusW = ctx.measureText(statusText).width + statusText.length * 1.6 + 44;
  ctx.fillStyle = th.accent2;
  rr(ctx, px + 18, py + ph - 68, statusW, 48, 24);
  ctx.fill();
  ctx.fillStyle = SAND;
  spaced(ctx, statusText, px + 40, py + ph - 37, 1.6, "left");

  // right column
  const rx = px + pw + 64;
  const rw = W - PAD - rx;

  ctx.fillStyle = hexA(SAND, 0.6);
  ctx.font = `500 20px "IBM Plex Mono", monospace`;
  spaced(ctx, "NAME", rx, py + 22, 7, "left");

  const nameText = (input.name || "YOUR NAME").toUpperCase();
  const nfs = fitFont(ctx, nameText, rw, 86, 700, 40);
  ctx.fillStyle = SAND;
  ctx.font = `700 ${nfs}px "Space Grotesk", system-ui, sans-serif`;
  ctx.fillText(nameText, rx, py + 30 + nfs * 0.86);

  let cy = py + 46 + nfs * 0.86 + 42;
  ctx.fillStyle = hexA(SAND, 0.6);
  ctx.font = `500 20px "IBM Plex Mono", monospace`;
  spaced(ctx, "STACK / ROLE", rx, cy, 7, "left");
  cy += 46;
  const roleText = input.role || "Builder";
  const rfs = fitFont(ctx, roleText, rw, 44, 500, 24);
  ctx.fillStyle = th.accent;
  ctx.font = `500 ${rfs}px "Space Grotesk", system-ui, sans-serif`;
  ctx.fillText(roleText, rx, cy);

  cy += 62;
  ctx.fillStyle = hexA(SAND, 0.6);
  ctx.font = `500 20px "IBM Plex Mono", monospace`;
  spaced(ctx, "BUILDER TITLE", rx, cy, 7, "left");
  cy += 30;
  const titleText = (input.title || "THE BUILDER").toUpperCase();
  const tfs = fitFont(ctx, titleText, rw - 56, 62, 700, 28);
  ctx.font = `700 ${tfs}px "Space Grotesk", system-ui, sans-serif`;
  const tw = ctx.measureText(titleText).width;
  ctx.fillStyle = th.accent;
  rr(ctx, rx, cy, tw + 48, tfs + 34, (tfs + 34) / 2);
  ctx.fill();
  ctx.fillStyle = OUTLINE;
  ctx.fillText(titleText, rx + 24, cy + tfs + 5);

  // metadata rows
  cy += tfs + 74;
  const meta: [string, string][] = [
    ["COORD", EVENT.coords],
    ["ACCESS", "ALL HALLS / 24H"],
    ["ISSUED", "HH GOA CREW"],
  ];
  for (const [k, v] of meta) {
    ctx.fillStyle = hexA(SAND, 0.45);
    ctx.font = `500 19px "IBM Plex Mono", monospace`;
    spaced(ctx, k, rx, cy, 5, "left");
    ctx.fillStyle = hexA(SAND, 0.9);
    ctx.textAlign = "right";
    spaced(ctx, v, W - PAD, cy, 2, "right");
    ctx.textAlign = "left";
    ctx.strokeStyle = hexA(SAND, 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, cy + 16);
    ctx.lineTo(W - PAD, cy + 16);
    ctx.stroke();
    cy += 52;
  }

  // footer on the sand
  barcode(ctx, PAD, H - 78, 300, 40, 97, hexA(OUTLINE, 0.85));
  ctx.fillStyle = hexA(OUTLINE, 0.8);
  ctx.font = `500 18px "IBM Plex Mono", monospace`;
  spaced(ctx, `${input.serial} · BUILD · SHIP · SHARE`, PAD, H - 22, 4, "left");

  pinkPill(ctx, EVENT.hashtag, W - 260, H - 52, 34, th.accent2);
}

function idCardGrid(ctx: C, input: GraphicInput, th: Theme) {
  const W = 1350,
    H = 1080;
  const INK = OUTLINE;
  const PINK = "#ec1a72";

  // deep green backdrop + grid
  ctx.fillStyle = th.bg;
  ctx.fillRect(0, 0, W, H);
  gridLines(ctx, W, H, 54, th.accent, 0.14);

  // cream ticket card
  const cx0 = 44,
    cy0 = 44,
    cw = W - 88,
    chh = H - 88;
  ctx.save();
  rr(ctx, cx0, cy0, cw, chh, 28);
  ctx.fillStyle = SAND;
  ctx.fill();
  ctx.save();
  rr(ctx, cx0, cy0, cw, chh, 28);
  ctx.clip();

  // ---- line-art shoreline inside the card (bottom strip)
  const base = cy0 + chh - 34;
  ctx.strokeStyle = hexA(INK, 0.9);
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx0, base - 108);
  ctx.lineTo(cx0 + cw, base - 108);
  ctx.stroke();
  // sun outline on the horizon
  ctx.beginPath();
  ctx.arc(cx0 + cw * 0.5, base - 108, 74, Math.PI, 0);
  ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i + 0.5) * (Math.PI / 7);
    ctx.beginPath();
    ctx.moveTo(cx0 + cw * 0.5 + Math.cos(a) * 86, base - 108 + Math.sin(a) * 86);
    ctx.lineTo(cx0 + cw * 0.5 + Math.cos(a) * 104, base - 108 + Math.sin(a) * 104);
    ctx.stroke();
  }
  waveLine(ctx, cx0 + 40, base - 72, 300, hexA(INK, 0.45), 5);
  waveLine(ctx, cx0 + cw - 380, base - 60, 320, hexA(INK, 0.45), 5);
  waveLine(ctx, cx0 + cw * 0.34, base - 34, 380, hexA(INK, 0.3), 5);

  const skin: PalmSkin = { trunk: INK, stripe: SAND, frond: SAND, outline: INK };
  palm(ctx, cx0 + 92, base, 210, -30, skin, 0.5);
  palm(ctx, cx0 + cw - 268, base + 6, 250, 30, skin, 0.55);

  // ---- yellow header band
  ctx.fillStyle = th.accent;
  ctx.fillRect(cx0, cy0, cw, 104);
  ctx.fillStyle = INK;
  ctx.font = `700 46px "Space Grotesk", system-ui, sans-serif`;
  spaced(ctx, EVENT.name, cx0 + 40, cy0 + 68, 3, "left");
  ctx.textAlign = "right";
  ctx.font = `600 22px "IBM Plex Mono", monospace`;
  spaced(ctx, `ID ${input.serial}`, cx0 + cw - 40, cy0 + 62, 4, "right");
  ctx.textAlign = "left";
  ctx.fillStyle = hexA(INK, 0.55);
  ctx.textAlign = "right";
  ctx.font = `500 19px "IBM Plex Mono", monospace`;
  spaced(ctx, EVENT.dates, cx0 + cw - 40, cy0 + 90, 3, "right");
  ctx.textAlign = "left";

  // ---- perforated stub on the right
  const stubX = cx0 + cw - 176;
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.strokeStyle = hexA(INK, 0.5);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(stubX, cy0 + 104);
  ctx.lineTo(stubX, cy0 + chh);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(stubX + 68, cy0 + 470);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = INK;
  ctx.font = `700 42px "Space Grotesk", system-ui, sans-serif`;
  ctx.textAlign = "center";
  spaced(ctx, "GOA 2026", 0, 14, 6, "center");
  ctx.textAlign = "left";
  ctx.restore();
  ctx.save();
  ctx.translate(stubX + 132, cy0 + 560);
  ctx.rotate(-Math.PI / 2);
  barcode(ctx, -170, -13, 170, 26, 41, hexA(INK, 0.8));
  ctx.restore();
  pinkPill(ctx, "ADMIT ONE", stubX + 88, cy0 + 190, 24, PINK);

  // ---- photo panel with corner brackets
  const PAD = 40;
  const px = cx0 + PAD + 18,
    py = cy0 + 176,
    ps = 420;
  ctx.save();
  rr(ctx, px, py, ps, ps, 18);
  ctx.clip();
  ctx.fillStyle = "#08331f";
  ctx.fillRect(px, py, ps, ps);
  if (input.image) cover(ctx, input.image, px, py, ps, ps, input.transform);
  else placeholder(ctx, px, py, ps, ps, th);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  rr(ctx, px, py, ps, ps, 18);
  ctx.stroke();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 7;
  const b = 46;
  for (const [bx, by, sx, sy] of [
    [px - 16, py - 16, 1, 1],
    [px + ps + 16, py - 16, -1, 1],
    [px - 16, py + ps + 16, 1, -1],
    [px + ps + 16, py + ps + 16, -1, -1],
  ] as [number, number, number, number][]) {
    ctx.beginPath();
    ctx.moveTo(bx + sx * b, by);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx, by + sy * b);
    ctx.stroke();
  }
  pinkPill(ctx, "STATUS: SHIPPING", px + ps / 2, py + ps + 84, 24, PINK);

  // ---- right column
  const rx = px + ps + 66;
  const rw = stubX - 44 - rx;

  ctx.fillStyle = hexA(INK, 0.55);
  ctx.font = `500 19px "IBM Plex Mono", monospace`;
  spaced(ctx, "NAME", rx, py + 6, 7, "left");

  const nameText = (input.name || "YOUR NAME").toUpperCase();
  const nfs = fitFont(ctx, nameText, rw, 72, 700, 34);
  ctx.fillStyle = INK;
  ctx.font = `700 ${nfs}px "Space Grotesk", system-ui, sans-serif`;
  ctx.fillText(nameText, rx, py + 16 + nfs * 0.86);

  let cy = py + 32 + nfs * 0.86 + 40;
  ctx.fillStyle = hexA(INK, 0.55);
  ctx.font = `500 19px "IBM Plex Mono", monospace`;
  spaced(ctx, "STACK / ROLE", rx, cy, 7, "left");
  cy += 42;
  const roleText = input.role || "Builder";
  const rfs = fitFont(ctx, roleText, rw, 38, 500, 22);
  ctx.fillStyle = "#0e6b3c";
  ctx.font = `500 ${rfs}px "Space Grotesk", system-ui, sans-serif`;
  ctx.fillText(roleText, rx, cy);

  cy += 54;
  ctx.fillStyle = hexA(INK, 0.55);
  ctx.font = `500 19px "IBM Plex Mono", monospace`;
  spaced(ctx, "BUILDER TITLE", rx, cy, 7, "left");
  cy += 26;
  const titleText = (input.title || "THE BUILDER").toUpperCase();
  const tfs = fitFont(ctx, titleText, rw - 56, 52, 700, 24);
  ctx.font = `700 ${tfs}px "Space Grotesk", system-ui, sans-serif`;
  const tw = ctx.measureText(titleText).width;
  ctx.fillStyle = INK;
  rr(ctx, rx, cy, tw + 44, tfs + 30, (tfs + 30) / 2);
  ctx.fill();
  ctx.fillStyle = th.accent;
  ctx.fillText(titleText, rx + 22, cy + tfs + 4);

  cy += tfs + 66;
  const meta: [string, string][] = [
    ["COORD", EVENT.coords],
    ["ACCESS", "ALL HALLS / 24H"],
    ["ISSUED", "HH GOA CREW"],
  ];
  for (const [k, v] of meta) {
    ctx.fillStyle = hexA(INK, 0.5);
    ctx.font = `500 18px "IBM Plex Mono", monospace`;
    spaced(ctx, k, rx, cy, 5, "left");
    ctx.fillStyle = INK;
    ctx.textAlign = "right";
    spaced(ctx, v, stubX - 44, cy, 2, "right");
    ctx.textAlign = "left";
    ctx.strokeStyle = hexA(INK, 0.22);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, cy + 14);
    ctx.lineTo(stubX - 44, cy + 14);
    ctx.stroke();
    cy += 46;
  }

  // ---- footer on the card
  ctx.fillStyle = hexA(INK, 0.8);
  ctx.font = `500 18px "IBM Plex Mono", monospace`;
  spaced(ctx, `${input.serial} · BUILD · SHIP · SHARE`, cx0 + PAD + 18, cy0 + chh - 26, 4, "left");
  pinkPill(ctx, EVENT.hashtag, cx0 + cw * 0.5, cy0 + chh - 34, 30, PINK);

  ctx.restore(); // clip
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 6;
  rr(ctx, cx0, cy0, cw, chh, 28);
  ctx.stroke();
  ctx.restore();
}

export function hexA(hex: string, a: number) {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/* ---------------- entry ---------------- */

export function drawGraphic(canvas: HTMLCanvasElement, input: GraphicInput) {
  const { w, h } = DIMS[input.format];
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas-unavailable");
  const th = THEMES[input.style];
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  if (input.format === "id")
    input.style === "grid" ? idCardGrid(ctx, input, th) : idCard(ctx, input, th);
  else if (input.style === "signal") pfpSignal(ctx, input, th);
  else if (input.style === "grid") pfpGrid(ctx, input, th);
  else pfpNight(ctx, input, th);
  noise(ctx, w, h, 0.055);
  ctx.restore();
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("export-failed"))), "image/png");
    } catch {
      reject(new Error("export-failed"));
    }
  });
}