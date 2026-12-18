// แก้ภาพเฉพาะชั้น (เลเยอร์) ด้วยแลสโซ่ — ผู้ใช้ 13 ธ.ค. 2026: "ลากเส้นล้อมรอบพื้นที่ เพื่อย้าย ย่อขยาย หมุน ระบายสี หรือลบเฉพาะจุด
//   โดยไม่กระทบส่วนอื่นของภาพ · เลือกของเลเยอร์นั้น ๆ" (หน้า run-lab โหมด "👗 จัดชุดเอง" → ➰ แลสโซ่)
// ─────────────────────────────────────────────────────────────
// วิธีวาด: ชั้นที่มีการแก้ → วาดชั้นนั้นลงแผ่นพัก (ขนาดเท่าผ้าใบ) ด้วยตัวแปลงเดียวกับที่จะวาดจริง → ทำการแก้ทีละขั้นบนแผ่นพัก
//   → แปะแผ่นพักกลับลงผ้าใบ (ใช้ความโปร่ง/ฟิลเตอร์/พื้นที่ตัดของผ้าใบตามเดิม) — ชั้นอื่นไม่ถูกแตะเลย
// พิกัดของการแก้ = "พิกัดแก้" ของชั้น (ed.M พาไปพิกัดที่ชั้นถูกวาด) — ชิ้นชุดใช้พิกัดในตัวชิ้น จึงย้าย/หมุนชิ้นทีหลังแล้วรอยแก้ตามไปด้วย
// ภาพขยับได้ (ผ้าพลิ้ว หัวโยก แขนแกว่ง) ยังขยับตามเดิม — การแก้ผูกกับพิกัดของส่วนนั้น ไม่ใช่ภาพนิ่ง
//
// ขั้นการแก้ (op) — p = เส้นแลสโซ่ [x0, y0, x1, y1, …] (พิกัดแก้):
//   { k: 'cut', p }                         ลบส่วนที่เลือก (มี x = จุดแยกเป็นชั้นใหม่ x — ดู cat2.js mrOpsRaw)
//   { k: 'tag', p?, x }                     ป้ายจุดคัดลอกเป็นชั้นใหม่ — ไม่วาดอะไร (cat2.js ตัดออกก่อนส่งมา)
//   { k: 'keep', p }                        เก็บเฉพาะในเส้น (ชั้นแยก · cat2.js ใส่ให้เอง ไม่อยู่ในไฟล์) — ขยายขอบออกครึ่งพิกเซลแผ่น กันรอยต่อกับรูของต้นทาง
//   { k: 'xf', p, m: [a, b, c, d, e, f] }   ยกส่วนที่เลือกไปวางใหม่ (ย้าย/ย่อขยาย/หมุน/กลับด้าน = ตัวแปลง m ในพิกัดแก้)
//   { k: 'fill', p, c: '#rrggbb', a, top }  เติมสีทั้งส่วนที่เลือก (top = 1 → ทาเฉพาะบนเนื้อภาพ ไม่ล้นออกที่โปร่ง)
//   { k: 'brush', p | null, c | null, a, w, top, s: [[x, y, …], …] }   แปรงระบาย (c = null → ยางลบ) ในส่วนที่เลือก (p = null = ทั้งชั้น)
//   { k: 'warp', p, r: [x0, y0, x1, y1], n: [nx, ny], q: [x, y, …], s, v }   ดัดรูปส่วนที่เลือก (ผู้ใช้ 13 ธ.ค. "มุมมอง / ตาข่าย")
//       r = กรอบต้นทาง · q = จุดควบคุมปลายทาง (nx+1)×(ny+1) จุด เรียงแถวจากบนซ้าย
//       v = 1 มุมมอง (Perspective: nx = ny = 1 · 4 มุม ระนาบบิดจริง ไม่ใช่แค่เอียง)
//       v = 0 ตาข่าย (Mesh: s = ความนุ่มนวล 0 = หักตามจุดตรง ๆ (เส้นตรงระหว่างจุด) · 1 = โค้งไหลผ่านทุกจุด (Catmull-Rom))
//
// ค่าใช้จ่าย: ชั้นที่มีการแก้ = ล้าง + แปะแผ่นเท่าผ้าใบหนึ่งครั้งต่อการวาด (ชั้นที่ไม่แก้ = วาดตรงเหมือนเดิม ไม่เสียอะไรเพิ่ม)
//   ดัดรูป (warp) = ตัดภาพเป็นสามเหลี่ยมเล็ก (≤ ~1,600 ชิ้น) วาดทีละชิ้น — แพงสุดในชุดนี้ · เปิดในเกมจริงเมื่อไร ควรอบชั้นที่ดัดลงภาพชิ้นชุด
//   ตอนนี้ใช้แค่ชุดบนท่าวิ่งของโมจิ (ยังปิดในเกมจริง) — ถ้าจะเปิดในเกมแล้วเครื่องช้า ค่อยอบภาพชั้นที่แก้เก็บไว้ต่อจังหวะ

import { meshLayers, editMesh } from './layer-mesh.js';

// ความคม (ผู้ใช้ 13 ธ.ค. "ขยาย/บีบแล้วเส้นเบลอ"): แผ่นพักละเอียดกว่าผ้าใบ SS เท่า — วาดชั้นจากภาพต้นฉบับ (ละเอียดกว่าจอ) ลงแผ่นละเอียด
//   ทำทุกขั้นการแก้บนแผ่นละเอียด แล้วย่อลงผ้าใบครั้งเดียวตอนท้าย → ย่อ/ขยาย/ดัด ไม่เบลอสะสม เส้นที่โดนบีบยังคม
//   LAYER_EDIT.ss = 1 → แบบเดิม (เทียบ A/B ในหน้าแล็บ) · แผ่นใหญ่สุด 4096 พิกเซลต่อด้าน
//   ใช้แผ่นละเอียดเฉพาะชั้นที่มีขั้นดัด/ย้าย (warp/xf) · ชั้นที่มีแค่ตัด/แยก/เติม/แปรง = แผ่นขนาดจริง คุณภาพย่อภาพตามผ้าใบ
//     → พิกเซลเท่าวาดตรงทุกจุดนอกรอยแก้ (แยกเลเยอร์จากชั้นที่ไม่เคยแก้ ภาพไม่เปลี่ยน · วัด 13 ธ.ค. ต่าง ≤ 2/255 นอกขอบรอยตัด)
//   LAYER_EDIT.win = false → แผ่นละเอียดเท่าทั้งผ้าใบ (ไม่ใช้กรอบที่ผู้เรียกส่งมา · เทียบ A/B ความเร็ว)
//   LAYER_EDIT.fast = false → ดัดรูปแบบเดิมทุกขั้น (สามเหลี่ยมตามพิกเซลแผ่น · ไม่ใช้ทางลัดตัวแปลงเส้นตรง) — เทียบ A/B
//   ลองดัดรูปด้วย WebGL2 แล้ว (13 ธ.ค.) ช้ากว่า ~1.5 เท่า — ต้องส่งภาพผ้าใบ 2D ↔ การ์ดจอทุกขั้น เสียเวลามากกว่าที่ประหยัด จึงไม่ใช้
//   LAYER_EDIT.mesh = false → แบบเดิมทุกชั้น (วาดทับทีละขั้น) · true = ชั้นที่มีแต่ย้าย/ดัด/ตัด วาดครั้งเดียวจากภาพต้นฉบับ (layer-mesh.js · ผู้ใช้ 15 ธ.ค. "ลายเส้นให้ชัดขึ้น")
export const LAYER_EDIT = { ss: 2, win: true, fast: true, mesh: true };
const PAD_MAX = 4096;
// แผ่นพัก (i: 0 = ชั้นที่กำลังแก้ · 1 = ส่วนที่ยกออก) แยกตามช่วงขนาด (ปัดขึ้นทีละ 256) — ผู้เรียกใช้แค่มุมบนซ้าย w×h ของแผ่น
//   ผู้ใช้ 13 ธ.ค. "กระตุก": เดิมสร้างแผ่นต่อขนาดจริง → กล่อง "ตอนวิ่งจริง" ตัวเด้ง กรอบเปลี่ยนทุกเฟรม = สร้างแผ่นใหม่แทบทุกเฟรม
//   แต่ถ้าใช้แผ่นใหญ่แผ่นเดียวร่วมกัน กล่องเล็กต้องล้างแผ่นเท่าจอใหญ่ทุกครั้ง ก็ช้า → ช่วงขนาดเดียวกันใช้แผ่นเดิม · เก็บล่าสุด 12 แผ่น
const pads = new Map();
function pad(w, h, i) {
  const bw = Math.min(PAD_MAX, Math.ceil(w / 256) * 256), bh = Math.min(PAD_MAX, Math.ceil(h / 256) * 256), key = i + ':' + bw + 'x' + bh;
  let p = pads.get(key);
  if (p) { pads.delete(key); pads.set(key, p); return p; }   // ใช้ล่าสุด → ท้ายคิว
  if (pads.size >= 12) pads.delete(pads.keys().next().value);   // ทิ้งแผ่นที่ไม่ได้ใช้นานสุด
  const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(bw, bh) : Object.assign(document.createElement('canvas'), { width: bw, height: bh });
  p = { cv, g: cv.getContext('2d') };
  pads.set(key, p);
  return p;
}
const fresh = (g, w, h) => {
  if (g.reset) { g.reset(); return; }   // ล้างทั้งภาพ + สถานะค้าง (save/clip ที่ตัววาดชั้นลืมคืน)
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  g.clearRect(0, 0, w, h);
};
/** เส้นแลสโซ่ → path (พิกัดแก้) */
function lassoPath(g, p) {
  g.beginPath();
  for (let i = 0; i + 1 < p.length; i += 2) (i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]));
  g.closePath();
}
/**
 * กรอบพิกเซลบนแผ่น (จำนวนเต็ม) ที่ครอบจุดทุกชุดใน lists ([x, y, …] พิกัดแก้ → ผ่าน E) + ขอบเผื่อ m พิกเซล · ตัดให้อยู่ในแผ่น
 * → [x, y, กว้าง, สูง] · อยู่นอกแผ่นทั้งหมด = null — ขั้นแก้แต่ละขั้นล้าง/คัดลอกเฉพาะกรอบนี้ (ไม่ต้องทั้งแผ่น)
 */
function pxBox(lists, E, w, h, m) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of lists) for (let i = 0; i + 1 < p.length; i += 2) {
    const x = E.a * p[i] + E.c * p[i + 1] + E.e, y = E.b * p[i] + E.d * p[i + 1] + E.f;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  x0 = Math.max(0, Math.floor(x0 - m)); y0 = Math.max(0, Math.floor(y0 - m));
  x1 = Math.min(w, Math.ceil(x1 + m)); y1 = Math.min(h, Math.ceil(y1 + m));
  return x1 > x0 && y1 > y0 ? [x0, y0, x1 - x0, y1 - y0] : null;
}
/** ยกเนื้อในเส้นแลสโซ่ของแผ่น A → แผ่นพัก B (ล้าง/คัดลอกเฉพาะกรอบ r) แล้วลบที่เดิมใน A */
function liftTo(A, B, op, E, r) {
  const b = B.g, g = A.g;
  b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none';
  b.clearRect(r[0], r[1], r[2], r[3]);
  b.setTransform(E); lassoPath(b, op.p); b.clip(); b.setTransform(1, 0, 0, 1, 0, 0);
  b.drawImage(A.cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
  b.restore();
  g.save(); g.setTransform(E); lassoPath(g, op.p); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.restore();
}
const rgba = (c, a) => {
  const n = parseInt(String(c).slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a ?? 1})`;
};

// ── ดัดรูป ──
/** สี่เหลี่ยมจัตุรัสหน่วย → สี่เหลี่ยมใด ๆ (มุม บนซ้าย บนขวา ล่างขวา ล่างซ้าย) แบบมุมมองจริง (Heckbert) */
function homography(x0, y0, x1, y1, x2, y2, x3, y3) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  let g = 0, h = 0;
  const den = dx1 * dy2 - dx2 * dy1;
  if ((Math.abs(dx3) > 1e-9 || Math.abs(dy3) > 1e-9) && Math.abs(den) > 1e-12) { g = (dx3 * dy2 - dx2 * dy3) / den; h = (dx1 * dy3 - dx3 * dy1) / den; }
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3;
  return (u, v) => { const w = g * u + h * v + 1 || 1e-9; return [(a * u + b * v + x0) / w, (d * u + e * v + y0) / w]; };
}
const cr = (p0, p1, p2, p3, t) => {   // Catmull-Rom (ผ่านจุด p1 → p2)
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
};
/**
 * ขั้นดัดรูป → ฟังก์ชัน (u, v ∈ 0..1 บนกรอบต้นทาง) → จุดปลายทาง [x, y] (พิกัดแก้)
 * หน้าแล็บใช้ตัวเดียวกันวาดเส้นตาราง/ส่วนที่เลือก — ห้ามมีสูตรของตัวเอง
 */
export function warpFn(op) {
  const [nx, ny] = op.n, q = op.q, W = nx + 1;
  if (op.v) return homography(q[0], q[1], q[2], q[3], q[6], q[7], q[4], q[5]);
  const s = Math.max(0, Math.min(1, op.s ?? 0.7));
  // จุดนอกตาราง (ขอบ) = ต่อเส้นตรงออกไป
  const P = (i, j, k) => {
    const ci = Math.max(0, Math.min(nx, i)), cj = Math.max(0, Math.min(ny, j));
    let v = q[(cj * W + ci) * 2 + k];
    if (i < 0) v = 2 * v - q[(cj * W + 1) * 2 + k]; else if (i > nx) v = 2 * v - q[(cj * W + nx - 1) * 2 + k];
    if (j < 0) v += q[(cj * W + ci) * 2 + k] - q[((cj + 1) * W + ci) * 2 + k]; else if (j > ny) v += q[(cj * W + ci) * 2 + k] - q[((cj - 1) * W + ci) * 2 + k];
    return v;
  };
  // จุดทั้งตาราง + ขอบนอกหนึ่งช่อง คิดครั้งเดียว (เรียกต่อจุดถี่มากตอนเดินตาข่าย)
  const GW = nx + 3, Q = new Float64Array(GW * (ny + 3) * 2);
  for (let j = -1; j <= ny + 1; j++) for (let i = -1; i <= nx + 1; i++) for (let k = 0; k < 2; k++) Q[((j + 1) * GW + i + 1) * 2 + k] = P(i, j, k);
  return (u, v) => {
    const fx = Math.max(0, Math.min(1, u)) * nx, fy = Math.max(0, Math.min(1, v)) * ny;
    const i = Math.min(nx - 1, Math.floor(fx)), j = Math.min(ny - 1, Math.floor(fy)), tx = fx - i, ty = fy - j;
    const out = [0, 0];
    for (let k = 0; k < 2; k++) {
      const o = (j * GW + i) * 2 + k, r = GW * 2;   // มุมบนซ้ายของก้อน 4×4 จุดรอบช่องนี้
      const lin = (Q[o + r + 2] * (1 - tx) + Q[o + r + 4] * tx) * (1 - ty) + (Q[o + r * 2 + 2] * (1 - tx) + Q[o + r * 2 + 4] * tx) * ty;
      let cub = lin;
      if (s > 0) {
        const row = (p) => cr(Q[p], Q[p + 2], Q[p + 4], Q[p + 6], tx);
        cub = cr(row(o), row(o + r), row(o + r * 2), row(o + r * 3), ty);
      }
      out[k] = lin + (cub - lin) * s;
    }
    return out;
  };
}
const MESH_H = { pad, fresh, warpFn };
/** เตรียมหลายชั้นที่แก้แล้วในรอบเดียว → [ตัวแปะของแต่ละชั้น | null = ใช้ drawEditedLayer ตามเดิม] (ดู layer-mesh.js meshLayers) */
export const prepEditedLayers = (ctx, items) => (LAYER_EDIT.mesh && items.length ? meshLayers(ctx, items, LAYER_EDIT, MESH_H) : []);
/** ตาข่ายสำเร็จของชั้นที่แก้ (ชุดที่แปลงเป็นภาพแล้ว · outfit-gl.js) · ทำไม่ได้ = null */
export const editedMesh = (ed) => editMesh(ed, warpFn);
/** จุดตามกรอบต้นทาง (พิกัดแก้) → จุดปลายทาง */
export function warpPoint(op, F, x, y) {
  const [x0, y0, x1, y1] = op.r;
  return F((x - x0) / (x1 - x0 || 1), (y - y0) / (y1 - y0 || 1));
}
/** วาดสามเหลี่ยมหนึ่งชิ้นของภาพ src (s = จุดต้นทาง 3 จุด → d = ปลายทาง · พิกเซล) — ขยายขอบตัดออกนิดกันรอยต่อ */
function tri(g, src, s, d) {
  const [ax, ay, bx, by, cx, cy] = s, [Ax, Ay, Bx, By, Cx, Cy] = d;
  const den = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  if (Math.abs(den) < 1e-6) return;
  // ตัวแปลง affine: ต้นทาง → ปลายทาง
  const m11 = ((Bx - Ax) * (cy - ay) - (Cx - Ax) * (by - ay)) / den, m12 = ((Cx - Ax) * (bx - ax) - (Bx - Ax) * (cx - ax)) / den;
  const m21 = ((By - Ay) * (cy - ay) - (Cy - Ay) * (by - ay)) / den, m22 = ((Cy - Ay) * (bx - ax) - (By - Ay) * (cx - ax)) / den;
  const e = Ax - m11 * ax - m12 * ay, f = Ay - m21 * ax - m22 * ay;
  const gx = (Ax + Bx + Cx) / 3, gy = (Ay + By + Cy) / 3, grow = (x, y) => { const l = Math.hypot(x - gx, y - gy) || 1; return [x + ((x - gx) / l) * 0.7, y + ((y - gy) / l) * 0.7]; };
  const p0 = grow(Ax, Ay), p1 = grow(Bx, By), p2 = grow(Cx, Cy);
  const sx = Math.max(0, Math.floor(Math.min(ax, bx, cx) - 2)), sy = Math.max(0, Math.floor(Math.min(ay, by, cy) - 2));
  const sw = Math.min(src.width, Math.ceil(Math.max(ax, bx, cx) + 2)) - sx, sh = Math.min(src.height, Math.ceil(Math.max(ay, by, cy) + 2)) - sy;
  if (sw <= 0 || sh <= 0) return;
  g.save();
  g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.clip();
  g.setTransform(m11, m21, m12, m22, e, f);
  g.drawImage(src, sx, sy, sw, sh, sx, sy, sw, sh);
  g.restore();
}
/** ขั้นดัดรูปที่จริง ๆ เป็นแค่ตัวแปลงเส้นตรง (ทุกจุดอยู่บนตารางด้านขนานเดียวกัน) → DOMMatrix (พิกัดแก้ → พิกัดแก้) · ไม่ใช่ = null */
function warpAffine(op) {
  const [nx, ny] = op.n, q = op.q, W = nx + 1, [x0, y0, x1, y1] = op.r, rw = x1 - x0, rh = y1 - y0;
  if (!rw || !rh || q.length !== W * (ny + 1) * 2) return null;
  const tx = q[0], ty = q[1], ax = (q[nx * 2] - tx) / nx, ay = (q[nx * 2 + 1] - ty) / nx, bx = (q[ny * W * 2] - tx) / ny, by = (q[ny * W * 2 + 1] - ty) / ny;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const k = (j * W + i) * 2;
    if (Math.abs(q[k] - (tx + ax * i + bx * j)) > 0.02 || Math.abs(q[k + 1] - (ty + ay * i + by * j)) > 0.02) return null;
  }
  const a = (ax * nx) / rw, b = (ay * nx) / rw, c = (bx * ny) / rh, d = (by * ny) / rh;
  return new DOMMatrix([a, b, c, d, tx - a * x0 - c * y0, ty - b * x0 - d * y0]);
}
/**
 * จำนวนช่องสามเหลี่ยมที่น้อยที่สุดที่ยังวาดได้ตรงรูปจริง (ผู้ใช้ 13 ธ.ค. "กระตุก" — สามเหลี่ยมแต่ละชิ้น = ตัด + วาดหนึ่งครั้ง แพง)
 * เริ่มจากตารางหยาบ (2 ช่องต่อช่องตาข่าย) ละเอียดขึ้นทีละ ~1.5 เท่าจนรูปจากสามเหลี่ยมคลาดจากรูปจริงไม่เกิน tol พิกเซล (¼ พิกเซลจอ)
 * วัดที่กลางช่อง (บนเส้นทแยง) + กลางขอบบน/ซ้าย · ไม่เกินตารางเดิม (gx0 × gy0 ≈ 18 พิกเซลจอต่อช่อง) — ดัดน้อย = ชิ้นน้อย ภาพเท่าเดิม
 */
function warpGrid(op, F, px, gx0, gy0, tol) {
  const D = (u, v) => px(...F(u, v)), far = (p, a, b) => Math.hypot(p[0] - (a[0] + b[0]) / 2, p[1] - (a[1] + b[1]) / 2) > tol;
  // ช่องสามเหลี่ยมลงตรงเส้นตาข่ายเสมอ (จำนวนช่อง = ทวีคูณของช่องตาข่าย) — ตาข่ายหักมุมตามเส้นของมัน ถ้าเส้นหักอยู่กลางสามเหลี่ยม
  //   รูปจะคลาดหลายพิกเซล (ผู้ใช้ดึงจุดแรง ๆ คลาดได้ถึง ~15px) · ตารางสูงสุดปัดขึ้นเป็นทวีคูณด้วย
  const [nx, ny] = op.n, al = (g, n) => Math.ceil(g / n) * n;
  gx0 = al(gx0, nx); gy0 = al(gy0, ny);
  let gx = al(Math.min(gx0, Math.max(2, nx * 2)), nx), gy = al(Math.min(gy0, Math.max(2, ny * 2)), ny);
  for (;;) {
    const P = [];
    for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) P.push(D(i / gx, j / gy));
    let bad = false;
    for (let j = 0; j < gy && !bad; j++) for (let i = 0; i < gx; i++) {
      const k = j * (gx + 1) + i, u = (i + 0.5) / gx, v = (j + 0.5) / gy;
      if (far(D(u, v), P[k], P[k + gx + 2]) || far(D(u, j / gy), P[k], P[k + 1]) || far(D(i / gx, v), P[k], P[k + gx + 1])
        || (j === gy - 1 && far(D(u, 1), P[k + gx + 1], P[k + gx + 2])) || (i === gx - 1 && far(D(1, v), P[k + 1], P[k + gx + 2]))) { bad = true; break; }
    }
    if (!bad || (gx >= gx0 && gy >= gy0)) return [gx, gy];
    gx = Math.min(gx0, al(gx * 1.5, nx)); gy = Math.min(gy0, al(gy * 1.5, ny));
  }
}
function applyWarp(A, op, E, w, h) {
  const g = A.g, B = pad(A.cv.width, A.cv.height, 1), [x0, y0, x1, y1] = op.r;
  // ยกเนื้อในเส้น → แผ่นที่สอง · ลบที่เดิม (เหมือน xf) — กรอบต้องครอบกรอบต้นทาง r ด้วย (สามเหลี่ยมอ่านภาพจากทั้งกรอบ r)
  //   ตัดด้วยขนาดแผ่นจริง (ไม่ใช่ส่วนที่ใช้) — สามเหลี่ยมที่เลยส่วนที่ใช้ต้องอ่านเจอที่ว่าง ไม่ใช่ของค้างจากชั้นก่อน
  const r = pxBox([op.p, [x0, y0, x1, y0, x1, y1, x0, y1]], E, B.cv.width, B.cv.height, 4);
  if (!r) return;
  liftTo(A, B, op, E, r);
  // จุดปลายทางยังเป็นสี่เหลี่ยมด้านขนาน (ดัดแล้วแค่เลื่อน/ย่อ/เอียง ไม่บิดจริง) = ตัวแปลงเส้นตรงตัวเดียว
  //   วาดครั้งเดียวแบบ xf แทนสามเหลี่ยมนับพันชิ้น — ภาพเท่าเดิม (ไม่มีรอยต่อสามเหลี่ยมด้วย) เร็วกว่ามาก
  const M = LAYER_EDIT.fast ? warpAffine(op) : null;
  if (M) {
    g.save();
    g.setTransform(E.multiply(M).multiply(E.inverse()));
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(B.cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
    g.restore();
    return;
  }
  const F = warpFn(op);
  const px = (x, y) => [E.a * x + E.c * y + E.e, E.b * x + E.d * y + E.f];
  // ความละเอียดสูงสุดของสามเหลี่ยม ~18 พิกเซลแผ่นต่อช่อง (แผ่นละเอียด 2 เท่า = ~9 พิกเซลจอ) · มุมมองต้องละเอียดพอให้เส้นตรงไม่หัก
  //   แล้ว warpGrid ลดจำนวนช่องลงเท่าที่รูปยังตรง (ดัดน้อย = ชิ้นน้อย)
  const c0 = px(x0, y0), c1 = px(x1, y0), c3 = px(x0, y1), cell = 18;
  let GX = Math.max(op.n[0] * 2, Math.min(40, Math.ceil(Math.hypot(c1[0] - c0[0], c1[1] - c0[1]) / cell)));
  let GY = Math.max(op.n[1] * 2, Math.min(40, Math.ceil(Math.hypot(c3[0] - c0[0], c3[1] - c0[1]) / cell)));
  if (LAYER_EDIT.fast) [GX, GY] = warpGrid(op, F, px, GX, GY, 0.25 * (A.k || 1));
  const S = [], D = [];
  for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
    const u = i / GX, v = j / GY;
    S.push(px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * v));
    D.push(px(...F(u, v)));
  }
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
    const k = j * (GX + 1) + i, a = S[k], b = S[k + 1], c = S[k + GX + 2], d = S[k + GX + 1];
    const A_ = D[k], B_ = D[k + 1], C_ = D[k + GX + 2], D_ = D[k + GX + 1];
    tri(g, B.cv, [...a, ...b, ...c], [...A_, ...B_, ...C_]);
    tri(g, B.cv, [...a, ...c, ...d], [...A_, ...C_, ...D_]);
  }
  g.restore();
}

/** ทำการแก้หนึ่งขั้นบนแผ่นพัก A (E = ตัวแปลง พิกัดแก้ → พิกเซลแผ่น) */
function applyOp(A, op, E, w, h) {
  const g = A.g;
  if (op.k === 'cut') {
    g.save(); g.setTransform(E); lassoPath(g, op.p); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.restore();
    return;
  }
  if (op.k === 'keep') {
    // ขอบลายเส้นของ cut (ต้นทาง) กับ keep (ชั้นแยก) ต่างโปร่งครึ่งหนึ่ง → ซ้อนกันแล้วเห็นเส้นจาง ๆ ตามรอยแยก
    //   หน้ากาก = เติม + เส้นขอบหนา 1 พิกเซลแผ่น (ล้นออกครึ่งพิกเซล) ตัดทั้งส่วนที่ใช้ของแผ่น (นอกหน้ากาก = หาย)
    const B = pad(A.cv.width, A.cv.height, 1), b = B.g;
    b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none';
    b.clearRect(0, 0, w, h);
    b.setTransform(E); lassoPath(b, op.p); b.fillStyle = '#000'; b.fill();
    b.setTransform(1, 0, 0, 1, 0, 0); b.lineWidth = 1; b.lineJoin = 'round'; b.strokeStyle = '#000'; b.stroke();
    b.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in';
    g.drawImage(B.cv, 0, 0, w, h, 0, 0, w, h);
    g.restore();
    return;
  }
  if (op.k === 'tag') return;
  if (op.k === 'xf') {
    // ยกเนื้อในเส้น → แผ่นที่สอง · ลบที่เดิม · วางกลับด้วยตัวแปลง (พิกเซล) = E · m · E⁻¹ — ทำเฉพาะกรอบของเส้น (นอกกรอบ = ว่างอยู่แล้ว)
    const B = pad(A.cv.width, A.cv.height, 1), r = pxBox([op.p], E, w, h, 2);
    if (!r) return;
    liftTo(A, B, op, E, r);
    g.save();
    g.setTransform(E.multiply(new DOMMatrix(op.m)).multiply(E.inverse()));
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(B.cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
    g.restore();
    return;
  }
  if (op.k === 'warp') { applyWarp(A, op, E, w, h); return; }
  if (op.k === 'fill') {
    g.save(); g.setTransform(E); lassoPath(g, op.p);
    g.globalCompositeOperation = op.top ? 'source-atop' : 'source-over';
    g.fillStyle = rgba(op.c, op.a); g.fill(); g.restore();
    return;
  }
  if (op.k === 'brush') {
    // ทาทั้งเส้นในครั้งเดียว (เส้นทับตัวเองไม่เข้มซ้อน) → ตัดด้วยส่วนที่เลือก → ผสมลงชั้น
    // กรอบที่แปรงไปถึง = ส่วนที่เลือก (ถ้ามี — เส้นถูกตัดด้วยมัน) ไม่งั้น = เส้นแปรง + ครึ่งความหนา
    const r = op.p ? pxBox([op.p], E, w, h, 2) : pxBox(op.s, E, w, h, (op.w / 2) * Math.max(Math.hypot(E.a, E.b), Math.hypot(E.c, E.d)) + 2);
    if (!r) return;
    const B = pad(A.cv.width, A.cv.height, 1), b = B.g;
    b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; b.filter = 'none';
    b.clearRect(r[0], r[1], r[2], r[3]); b.beginPath(); b.rect(r[0], r[1], r[2], r[3]); b.clip();
    b.setTransform(E);
    b.lineCap = 'round'; b.lineJoin = 'round'; b.lineWidth = op.w; b.strokeStyle = '#000'; b.fillStyle = '#000';
    for (const s of op.s) {
      b.beginPath();
      if (s.length <= 2) { b.arc(s[0], s[1], op.w / 2, 0, Math.PI * 2); b.fill(); continue; }
      for (let i = 0; i + 1 < s.length; i += 2) (i ? b.lineTo(s[i], s[i + 1]) : b.moveTo(s[i], s[i + 1]));
      b.stroke();
    }
    if (op.p) { lassoPath(b, op.p); b.globalCompositeOperation = 'destination-in'; b.fill(); }
    b.restore();
    if (op.c) {   // ย้อมแปรงเป็นสีที่เลือก
      b.save(); b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rgba(op.c, 1); b.fillRect(r[0], r[1], r[2], r[3]); b.restore();
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = op.a ?? 1;
    g.globalCompositeOperation = !op.c ? 'destination-out' : op.top ? 'source-atop' : 'source-over';
    g.drawImage(B.cv, r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3]);
    g.restore();
  }
}

/**
 * วาดชั้นหนึ่งพร้อมการแก้ · ctx = ผ้าใบ (ตัวแปลงพร้อมวาดชั้นนี้แล้ว) · ed = { M: พิกัดแก้ → พิกัดชั้น (null = ตัวเดียวกัน), ops }
 * draw(c) = ตัววาดชั้นตามปกติ (วาดลง c ที่ส่งให้) — เรียกครั้งเดียวเสมอ (ชั้นชุดมีผ้าพลิ้ว/ประกายที่เดินตามการวาด)
 * win = [x0, y0, x1, y1] กรอบบนผ้าใบ (พิกเซล) ที่ชั้นนี้อยู่ได้ (ไม่ส่ง = ทั้งผ้าใบ) — แผ่นละเอียดครอบแค่กรอบนี้ ไม่ต้องเท่าทั้งจอ
 *   เนื้อชั้นที่เลยกรอบจะหาย ผู้เรียกต้องเผื่อกรอบให้กว้างพอ (ส่วนที่แก้ด้วยแลสโซ่ถูกรวมเข้ากรอบให้เองเสมอ)
 */
export function drawEditedLayer(ctx, ed, draw, win) {
  const cv = ctx.canvas, cw = cv?.width | 0, ch = cv?.height | 0;
  if (!ed?.ops?.length || !cw || !ch) { draw(ctx); return; }
  if (LAYER_EDIT.mesh) { const [put] = meshLayers(ctx, [{ ed, T: ctx.getTransform(), draw }], LAYER_EDIT, MESH_H); if (put) { put(); return; } }
  const T0 = ctx.getTransform(), E0 = ed.M ? T0.multiply(new DOMMatrix(ed.M)) : T0;
  // กรอบทำงาน (พิกเซลผ้าใบ) = win ∪ ทุกส่วนที่แก้ (ต้นทาง + ปลายทาง) ∩ ผ้าใบ
  let r = [0, 0, cw, ch];
  if (win && LAYER_EDIT.win) {
    let [x0, y0, x1, y1] = win;
    for (const op of ed.ops) {
      const L = [op.p || [], ...(op.k === 'warp' ? [op.q] : op.k === 'brush' && !op.p ? op.s : [])];
      if (op.k === 'xf' && op.p) { const [a, b, c, d, e, f] = op.m; L.push(op.p.map((v, i) => (i & 1 ? b * op.p[i - 1] + d * v + f : a * v + c * op.p[i + 1] + e))); }
      const q = pxBox(L, E0, cw, ch, 24);
      if (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0] + q[2]); y1 = Math.max(y1, q[1] + q[3]); }
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(cw, Math.ceil(x1)); y1 = Math.min(ch, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) { draw(ctx); return; }   // ตัวอยู่นอกจอทั้งหมด
    r = [x0, y0, x1 - x0, y1 - y0];
  }
  // แผ่นละเอียดช่วยเฉพาะขั้นที่ย่อขยาย/หมุนภาพ (ดัด/ย้าย) · ตัด/แยก/เติม/แปรงไม่แตะเนื้อภาพ → ขนาดจริง = พิกเซลเท่าวาดตรงทุกจุด
  //   (ชั้นที่ไม่เคยแก้แล้วแยกเลเยอร์ จะไม่เปลี่ยนหน้าตานอกรอยแยก)
  const rs = ed.ops.some((op) => op.k === 'xf' || op.k === 'warp');
  const k = rs ? Math.max(1, Math.min(LAYER_EDIT.ss || 1, PAD_MAX / r[2], PAD_MAX / r[3])) : 1;
  const w = Math.ceil(r[2] * k), h = Math.ceil(r[3] * k);
  const A = pad(w, h, 0), g = A.g;   // ขนาดแผ่นปัดเป็นช่วง (ดู pad) — ตัวขยับทุกเฟรมไม่ต้องสร้างแผ่นใหม่
  fresh(g, A.cv.width, A.cv.height);
  A.k = k;
  // ผ้าพลิ้ว/หางคทาของชั้นนี้ยังเป็นของผ้าใบจริง: $slot = สถานะผ้าชุดเดียวกับชั้นที่วาดตรง · $phys = พิกเซลแผ่น → พิกเซลผ้าใบ
  //   (เดิมผ้าคิดในพิกัดแผ่น — กรอบแผ่นเลื่อนตามตัว ผ้าเลยไม่รู้ว่าตัววิ่ง · ชั้นแยกต้องพลิ้วตรงกับต้นทาง)
  g.$slot = ctx.$slot || cv;
  const Pi = new DOMMatrix([1 / k, 0, 0, 1 / k, r[0], r[1]]);
  g.$phys = ctx.$phys ? ctx.$phys.multiply(Pi) : Pi;
  const T = new DOMMatrix([k, 0, 0, k, -r[0] * k, -r[1] * k]).multiply(T0);   // ตัวแปลงของชั้น บนแผ่นละเอียด
  g.save();
  g.setTransform(T);
  // คุณภาพย่อภาพ: ขนาดจริง = ตามผ้าใบ (ชิ้นชุดย่อจากภาพใหญ่ — 'high' กับค่าปกติได้เส้นต่างกันนิด ๆ → ชั้นที่แค่ตัด/แยกต้องเหมือนวาดตรงทุกพิกเซล)
  //   แผ่นละเอียด (ชั้นที่ดัด/ย้าย) = 'high' แบบเดิม
  g.imageSmoothingEnabled = ctx.imageSmoothingEnabled; g.imageSmoothingQuality = rs ? 'high' : ctx.imageSmoothingQuality || 'low';
  try { draw(g); } finally { g.restore(); }
  const E = ed.M ? T.multiply(new DOMMatrix(ed.M)) : T;
  for (const op of ed.ops) applyOp(A, op, E, w, h);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(A.cv, 0, 0, r[2] * k, r[3] * k, r[0], r[1], r[2], r[3]);   // ย่อแผ่นละเอียดลงผ้าใบครั้งเดียว
  ctx.restore();
}
