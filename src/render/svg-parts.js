/**
 * แยกชิ้นส่วนจากไฟล์ SVG ของนักวาดมาเป็นภาพทีละชิ้น เพื่อเอาไปขยับเป็นหุ่น — ไม่แก้ไฟล์ต้นฉบับ
 *   openSvg(text, group)   เปิดไฟล์ เหลือเฉพาะกลุ่มที่ใช้
 *   bakePart(root, {...})  วาดเฉพาะชิ้นที่ระบุลงแคนวาสครั้งเดียว (trim = ตัดขอบว่างทิ้ง ประหยัดความจำ ภาพเท่าเดิม)
 *   put(ctx, part)         แปะกลับที่เดิม (พิกัดเดียวกับในไฟล์)
 */
import { turn } from './soft-load.js';

const NS = 'http://www.w3.org/2000/svg', KEEP = new Set(['defs', 'clipPath', 'title', 'style']);

export function openSvg(text, group) {
  const root = new DOMParser().parseFromString(text.replace(/^\uFEFF/, ''), 'image/svg+xml').documentElement;
  if (group) for (const el of [...root.children]) if (el.localName === 'g' && el.id !== group) el.remove();
  return root;
}

/** เหมือน openSvg แต่รอคิวก่อนถ้าผู้เล่นกำลังวิ่งอยู่ */
export async function openSoft(text, group) { const w = turn(); if (w) await w; return openSvg(text, group); }

/** show = id ของชิ้นที่จะวาด · box = [x, y, w, h] ในพิกัดไฟล์ · k = พิกเซลต่อหน่วย · move = { id: transform } */
export async function bakePart(root, { show, box, k, move = {}, trim = false }) {
  const w0 = turn(); if (w0) await w0;      // กำลังวิ่งอยู่ = ทำทีละชิ้นต่อเฟรม (soft-load.js)
  const r = root.cloneNode(true), at = (id) => r.querySelector('#' + CSS.escape(id)), want = new Set(show.map((id) => { const el = at(id); if (!el) throw new Error('ไม่มีชิ้น ' + id); return el; }));
  // กรอบตัดรวมของทั้งตัว → เหลือเฉพาะเงาของชิ้นนี้ ขยับแล้วเนื้อในจะได้ไม่ล้นขอบ
  for (const cp of r.querySelectorAll('clipPath')) {
    const uses = [...cp.querySelectorAll('use')]; if (uses.length < 2) continue;
    const mine = uses.filter((u) => want.has(at(u.getAttribute('href').slice(1))));
    if (mine.length) uses.forEach((u) => mine.includes(u) || u.remove());
  }
  for (const id in move) { const el = at(id); el.setAttribute('transform', move[id] + ' ' + (el.getAttribute('transform') || '')); }
  // ชิ้นที่ไม่ใช้ย้ายเข้า defs (ไม่วาด แต่ยังอ้างถึงได้)
  const lib = document.createElementNS(NS, 'defs'), holds = (el) => [...want].some((w) => el.contains(w));
  (function walk(el) { for (const q of [...el.children]) if (!KEEP.has(q.localName) && !want.has(q)) { if (holds(q)) walk(q); else lib.append(q); } })(r);
  r.prepend(lib);
  const [x, y, w, h] = box, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  r.setAttribute('viewBox', box.join(' ')); r.setAttribute('width', cv.width); r.setAttribute('height', cv.height); r.setAttribute('preserveAspectRatio', 'none');
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(r)); await im.decode(); const w1 = turn(); if (w1) await w1;
  cv.getContext('2d', { willReadFrequently: trim }).drawImage(im, 0, 0, cv.width, cv.height);
  return trim ? crop({ cv, x, y, w, h }) : { cv, x, y, w, h };
}
/** ตัดขอบว่างรอบภาพ เหลือเฉพาะเนื้อ ตำแหน่งเดิมทุกพิกเซล */
function crop(p) {
  const { width: W, height: H } = p.cv, d = p.cv.getContext('2d').getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (d[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  if (x1 < 0) return p; x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(H - 1, y1 + 1);
  const cv = document.createElement('canvas'), u = p.w / W, v = p.h / H; cv.width = x1 - x0 + 1; cv.height = y1 - y0 + 1; cv.getContext('2d').drawImage(p.cv, -x0, -y0);
  return { cv, x: p.x + x0 * u, y: p.y + y0 * v, w: cv.width * u, h: cv.height * v };
}
export const put = (c, p) => c.drawImage(p.cv, p.x, p.y, p.w, p.h);
/** แปะโดยหมุน/ยืดรอบจุดยึด (px, py) */
export function pivot(c, p, px, py, { rot = 0, sx = 1, sy = 1, dx = 0, dy = 0 } = {}) {
  c.save(); c.translate(px + dx, py + dy); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.translate(-px, -py); put(c, p); c.restore();
}
