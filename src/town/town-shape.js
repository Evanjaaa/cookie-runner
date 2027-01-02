// src/town/town-shape.js
// ─────────────────────────────────────────────────────────────
// รูปทรงของชิ้นในเมือง + เงาทอดบนพื้น (คำนวณล้วน ไม่แตะจอ) — ใช้ร่วมกันสองที่
//   town-shape-worker.js  เธรดเบื้องหลัง (ปกติ): อ่านพิกเซลกลับจากการ์ดจอต้องรอ 10–30 มิลลิวินาทีต่อชิ้น ถ้าทำในเฟรมจะสะดุด
//   town-sun.js           เครื่องที่ไม่มีเธรดเบื้องหลัง: ทำในเฟรมทีละชิ้น + น้องยืนในเงาตึกแค่ไหน (solidAt)
// ─────────────────────────────────────────────────────────────
export const Q = 0.5;   // ตารางความทึบ: กี่จุดต่อหน่วยฉาก
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

/** d = พิกเซล RGBA ขนาด W × H (จุดละ 1/Q หน่วย) → P ผลรวมสะสมต่อแถว (เบลอแนวนอนกว้างเท่าไรก็ได้ ราคาเท่ากัน) · foot โคนอยู่ตรงไหน · tile เนื้อเต็มถึงขอบภาพ */
export function readShape(d, W, H) {
  const P = new Uint32Array((W + 1) * H);
  let foot = 0;
  for (let y = 0; y < H; y++) {
    let sum = 0, on = 0;
    for (let x = 0; x < W; x++) { const a = d[(y * W + x) * 4 + 3], v = a <= 110 ? 0 : a >= 225 ? 255 : (a - 110) * 2.217; if (v > 120) on++; sum += v; P[y * (W + 1) + x + 1] = sum; }
    if (on > 1) foot = y + 1;
  }
  const solidEdge = (x) => { let n = 0; for (let y = 0; y < foot; y++) if (d[(y * W + x) * 4 + 3] > 120) n++; return n > foot * 0.16; };
  // เนื้อเต็มถึงขอบภาพ = แผ่นที่ต่อกับชิ้นข้าง ๆ (รั้ว กำแพง): ห้ามไล่แสงข้ามแผ่น ไม่งั้นเห็นรอยต่อ
  return { W, H, P, foot: foot / Q, tile: [solidEdge(1 < W ? 1 : 0), solidEdge(Math.max(0, W - 2))] };
}
/** ความทึบเฉลี่ยรอบ (x, y) หน่วยของชิ้น กว้างข้างละ r */
export function solidAt(s, x, y, r) {
  const row = Math.round(y * Q); if (row < 0 || row >= s.H) return 0;
  const o = row * (s.W + 1), a = Math.max(0, Math.min(s.W, (x - r) * Q)), b = Math.max(0, Math.min(s.W, (x + r) * Q)); if (b <= a) return 0;
  const i = a | 0, j = b | 0, P = s.P, lo = P[o + i] + (i < s.W ? (P[o + i + 1] - P[o + i]) * (a - i) : 0), hi = P[o + j] + (j < s.W ? (P[o + j + 1] - P[o + j]) * (b - j) : 0);
  return (hi - lo) / (2 * r * Q * 255);
}
export const softAt = (u) => 1.1 + u * 0.075 + u * u * 0.00022;   // ห่างจุดสัมผัสเท่าไร ขอบเงายิ่งกว้าง (ดวงอาทิตย์ไม่ใช่จุดเล็ก)
export const fadeAt = (u, tall) => 1 - smooth(24, tall, u);
/**
 * เงาของชิ้นบนพื้น: พับลงมาจากโคน เอียงตามแดด โคนคม ปลายละลาย ขอบอมสีอุ่น (แสงลามเข้าเงา) — 1 จุดต่อหน่วย พอดีกับความนุ่ม
 * s = รูปทรง + w กว้างกี่หน่วย · sx, sy = ขนาดที่วาดจริง (sx ลบ = กลับด้าน) · D = { kx, q, core, edge } · คืน { data RGBA, w, h, x }
 */
export function castImage(s, sx, sy, { kx, q, core, edge }, reach, fade) {
  const ax = Math.abs(sx), tall = s.foot * sy, deep = Math.min(reach, tall * q), far = kx * (deep / q), pad = 12;
  const x0 = Math.floor(Math.min(0, far) - pad), w = Math.ceil(s.w * ax + Math.max(0, far) + pad) - x0, h = Math.max(2, Math.ceil(deep) + 3), d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0, k = 0; y < h; y++) {
    const u = y / q, r = softAt(u), g = fadeAt(u, fade) * smooth(-0.5, 2, y) * smooth(h, h - 9, y), dy = r * 0.6 / sy;
    for (let x = 0; x < w; x++, k += 4) {
      if (g < 0.01) continue;
      let X = (x + x0 + 0.5 - kx * u) / ax; if (sx < 0) X = s.w - X;
      const Y = s.foot - 1 - u / sy, R = r / ax;
      const a = g * (solidAt(s, X, Y, R) * 0.36 + solidAt(s, X, Y, R * 0.5) * 0.2 + solidAt(s, X, Y - dy, R) * 0.22 + solidAt(s, X, Y + dy, R) * 0.22);
      if (a < 0.004) continue;
      const m = smooth(0.1, 0.7, a);
      for (let i = 0; i < 3; i++) d[k + i] = edge[i] + (core[i] - edge[i]) * m;
      d[k + 3] = 255 * Math.min(1, a);
    }
  }
  return { data: d, w, h, x: x0 };
}
