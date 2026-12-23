// src/render/box-blur.js
// ─────────────────────────────────────────────────────────────
// เบลอตารางตัวเลข (Float32Array w × h) ที่เดิม: เฉลี่ยกรอบ 2 รอบ ≈ เกาส์ · r = ครึ่งกว้าง (ช่อง) · ขอบใช้ค่าริมสุดต่อออกไป
// ใช้ร่วมกันของตัวคิดแสงเงา (cat-light.js แสงบนตัวน้อง · room-light.js แสงในห้องปราสาท)
// แนวตั้งไล่ทีละแถว ไม่ใช่ทีละคอลัมน์ — อ่านหน่วยความจำเรียงกัน เร็วกว่าหลายเท่า ค่าที่ได้เท่ากัน
// ─────────────────────────────────────────────────────────────
let BUF = new Float32Array(0), SUM = new Float64Array(0);   // ผืนพัก ใช้ซ้ำทุกครั้ง

export function boxBlur(a, w, h, r) {
  const R = Math.round(r), n = w * h;
  if (R < 1) return a;
  if (BUF.length < n) BUF = new Float32Array(n);
  if (SUM.length < w) SUM = new Float64Array(w);
  for (let pass = 0; pass < 2; pass++) { rows(a, BUF, w, h, R); cols(BUF, a, w, h, R, SUM); }
  return a;
}
function rows(a, b, w, h, R) {
  const D = 2 * R + 1, e0 = Math.min(w, R), e1 = Math.max(e0, w - R - 1);   // หัวแถว · กลางแถว (ไม่ต้องกันหลุดขอบ) · ท้ายแถว
  for (let y = 0, o = 0; y < h; y++, o += w) {
    const first = a[o], last = a[o + w - 1]; let s = 0, x = 0;
    for (let i = -R; i <= R; i++) s += a[o + Math.max(0, Math.min(w - 1, i))];
    for (; x < e0; x++) { b[o + x] = s / D; s += (x + R + 1 < w ? a[o + x + R + 1] : last) - first; }
    for (; x < e1; x++) { b[o + x] = s / D; s += a[o + x + R + 1] - a[o + x - R]; }
    for (; x < w; x++) { b[o + x] = s / D; s += last - a[o + Math.max(0, x - R)]; }
  }
}
function cols(b, a, w, h, R, S) {
  const D = 2 * R + 1;
  for (let x = 0; x < w; x++) S[x] = 0;
  for (let y = -R; y <= R; y++) for (let x = 0, o = Math.max(0, Math.min(h - 1, y)) * w; x < w; x++) S[x] += b[o + x];
  for (let y = 0, o = 0; y < h; y++, o += w) {
    const i = Math.min(h - 1, y + R + 1) * w, j = Math.max(0, y - R) * w;
    for (let x = 0; x < w; x++) { const v = S[x]; a[o + x] = v / D; S[x] = v + (b[i + x] - b[j + x]); }
  }
}
