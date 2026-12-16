// src/town/feed/art.js — ภาพของหน้าให้อาหาร (public/feed/*.webp · อบจาก tools/feed-art ด้วย tools/bake-feed-art.mjs)
// ตัวเลขทั้งหมดเป็น "หน่วยแบบ" ของภาพต้นฉบับ (ไฟล์จริงย่อ/ขยายได้ — วาดตามหน่วยนี้เสมอ)
// ผู้ใช้วางภาพของตัวเองทับชื่อเดิมได้ ขอแค่สัดส่วนเท่าเดิม

const BASE = `${import.meta.env?.BASE_URL || '/'}feed/`;

export const ART = {
  kitchen: { w: 3000, h: 1250 },
  table: { w: 2120, h: 760, back: 24, front: 262 },
  /** ชามหูแมว: oy = กึ่งกลางปากชาม · rx/ry = วงรีด้านใน · bot = ก้นชาม · rim = ครึ่งความกว้างขอบนอก */
  bowl: { w: 460, h: 400, ox: 230, oy: 158, rx: 176, ry: 46, bot: 352, rim: 202, ear: 50 },
  kibble: { n: 6, cell: 76 },
  'pouch-s': { w: 340, h: 450, k: 1 },
  'pouch-m': { w: 400, h: 540, k: 0.94 },
  hint: { w: 240, h: 222, tx: 120, ty: 112 },
  fish: { w: 640, h: 250, cy: 128 },
  board: { w: 860, h: 330 },
  knife: { w: 500, h: 250, ex: 199, ey: 159 },   // ex,ey = กลางคมมีด (จุดหมุนตอนหั่น)
  bed: { w: 340, h: 130 },
  /** แนวหั่น (ส่วนของความกว้าง) — ตรงกับ CUT_X ใน tools/feed-art/fish.js */
  cutX: [0, 0.335, 0.525, 0.715, 1],
};

const FILES = ['table', 'kibbles', 'hint', 'pouch-s-shut', 'pouch-s-open', 'pouch-m-shut', 'pouch-m-open', 'board', 'knife', 'bed-fish', 'bed-salmon',
  ...[0, 1, 2, 3, 4].flatMap((i) => [`bowl-${i}-back`, `bowl-${i}-front`, `fish-${i}`, `salmon-${i}`])];

export const artUrl = (name) => `${BASE}${name}.webp`;

let IMG = null, wait = null;
/** โหลดภาพทั้งหมดครั้งเดียว (เรียกตอนเปิดหน้าเท่านั้น) → { ชื่อ: HTMLImageElement } · ภาพไหนโหลดไม่ได้ = ข้ามชิ้นนั้น ไม่พังทั้งหน้า */
export function loadArt() {
  wait ??= Promise.all(FILES.map(async (n) => {
    const im = new Image();
    im.src = artUrl(n);
    try { await im.decode(); } catch { return [n, null]; }
    return [n, im];
  })).then((all) => { IMG = Object.fromEntries(all); if (all.some(([, v]) => !v)) wait = null; return IMG; });
  return wait;
}
export const img = (name) => IMG?.[name] || null;

// ── แผ่นเม็ดข้าว + เงานุ่มใต้เม็ด (เม็ดซ้อนกันแล้วอ่านออกทีละเม็ด) ──
let SHEET = null;
export function kibbleSheet() {
  if (SHEET || !img('kibbles')) return SHEET;
  const { n, cell } = ART.kibble, c = document.createElement('canvas');
  c.width = n * cell; c.height = cell;
  const g = c.getContext('2d');
  g.shadowColor = 'rgba(96,44,24,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 4;
  for (let i = 0; i < n; i++) g.drawImage(img('kibbles'), i * cell, 0, cell, cell, i * cell + 5, 3, cell - 10, cell - 10);
  return (SHEET = c);
}

// ── ตำแหน่งเม็ดข้าวในชาม: เรียงจากก้นขึ้นยอด · ในชั้นเดียวกันหลัง → หน้า (เม็ดที่ลงทีหลังอยู่บนเสมอ) ──
/** ยอดกองข้าวเหนือปากชาม (หน่วยชาม) — เส้นแดงอยู่เหนือยอดนิดเดียว */
export const MOUND = 74;
export const LINE_Y = -(MOUND + 20);
/** ขนาดเม็ดในชาม (หน่วยชาม) */
export const KB = 47;
export function pileSlots(seed = 1) {
  let s = (seed * 9301 + 49297) % 233280;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const { rx, ry } = ART.bowl, out = [], LV = 10;
  for (let l = 0; l < LV; l++) {
    const k = l / (LV - 1), y = 40 - k * (40 + MOUND - 16);
    const w = y > 0 ? 0.92 - 0.3 * (y / 40) : 0.93 * Math.sqrt(Math.max(0.06, 1 - (y / (MOUND + 6)) ** 2));
    const n = Math.round(5 + 15 * w * w), off = r() * Math.PI * 2, row = [];
    for (let i = 0; i < n; i++) {
      const a = off + i * 2.39996, d = Math.sqrt((i + 0.5) / n);
      row.push({ x: Math.cos(a) * d * rx * w, y: y + Math.sin(a) * d * ry * w * 0.9 + (r() - 0.5) * 5, r: r() * 6.283, i: Math.floor(r() * ART.kibble.n), k: 0.9 + r() * 0.22 });
    }
    row.sort((p, q) => p.y - q.y);
    out.push(...row);
  }
  return out;
}
