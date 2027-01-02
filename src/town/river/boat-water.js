// src/town/river/boat-water.js
// ─────────────────────────────────────────────────────────────
// น้ำรอบเรือตอนพาย แบบเข้าชุดกับแม่น้ำในฝัน (ผู้ใช้ 31 ธ.ค. 2026: "ตอนพายเรือช่วยทำสไตล์น้ำแบบใหม่" — ของเดิมเป็นเม็ดขาวกลม ๆ)
//   ใต้เรือ   เงาสะท้อนตัวเรือพลิ้วตามคลื่น · ทางน้ำท้ายเรือเป็นฟองลูกไม้ (อยู่กับที่ในแม่น้ำ จางไปเอง)
//   หน้าเรือ  ฟองบางเกาะแนวน้ำ · น้ำแหวกหัวเรือเป็นแผ่นใส + ละออง · ใบพาย: จ้วงลง = ม่านน้ำกับหยดน้ำใส → ดึง = น้ำวนหลังใบ → ยก = น้ำหยด วงคลื่นค้างอยู่ตรงนั้น
// จังหวะทุกอย่างมาจากมุมพายจริง (boat-art.js sweep) · ไม่กวนผิวน้ำเพิ่มจากแบบเดิม (ผู้ใช้ 31 ธ.ค.: "ไม่ต้องเพิ่มความกระเพื่อม")
// เรือในเมืองใช้ทั้งแม่น้ำแบบใหม่และแบบเดิม (ผู้ใช้ 31 ธ.ค.: "เอาวงน้ำไปใส่ในกราฟิกแบบเดิมด้วย") · หน้าแรก/แผนที่/เครื่องที่ไม่มีน้ำใส = boatFoam, boatWake ใน boat-art.js
// ─────────────────────────────────────────────────────────────
import { river } from './on.js';

const TAU = Math.PI * 2, clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const rnd = (n) => { const v = Math.sin(n * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
// สีน้ำตามเวลา [เนื้อใส, เงาในหยด, ขอบสว่าง] — กลางคืนหยดน้ำเรืองฟ้าเหมือนผิวน้ำ
export const TINT = { day: ['190,240,250', '70,168,206', '255,255,255'], dusk: ['246,214,240', '150,116,196', '255,248,250'], night: ['140,226,255', '62,92,206', '222,248,255'] };
const mode = () => (river.night > 0.5 ? 'night' : river.dusk > 0.45 ? 'dusk' : 'day');

const pics = new Map(), Z = 8;
export function sprite(key, w, h, draw) {
  let cv = pics.get(key); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = Math.ceil(w * Z); cv.height = Math.ceil(h * Z); const g = cv.getContext('2d'); g.scale(Z, Z); g.translate(w / 2, h / 2); draw(g); pics.set(key, cv); return cv;
}
/** หยดน้ำใส ปลายแหลมชี้ขึ้น: เนื้อโปร่ง ขอบล่างเข้มนิด จุดแสงบน */
export const drop = (m) => sprite('drop' + m, 4, 6, (g) => {
  const [a, b, hi] = TINT[m], q = g.createLinearGradient(0, -2.6, 0, 2.6); q.addColorStop(0, `rgba(${hi},.55)`); q.addColorStop(0.5, `rgba(${a},.72)`); q.addColorStop(1, `rgba(${b},.40)`);
  g.fillStyle = q; g.beginPath(); g.moveTo(0, -2.7); g.bezierCurveTo(0.5, -1.2, 1.5, -0.3, 1.5, 0.95); g.bezierCurveTo(1.5, 1.95, 0.8, 2.6, 0, 2.6); g.bezierCurveTo(-0.8, 2.6, -1.5, 1.95, -1.5, 0.95); g.bezierCurveTo(-1.5, -0.3, -0.5, -1.2, 0, -2.7); g.fill();
  g.fillStyle = `rgba(${hi},.95)`; g.beginPath(); g.ellipse(-0.5, 0.5, 0.42, 0.8, 0.25, 0, TAU); g.fill();
  g.fillStyle = `rgba(${hi},.45)`; g.beginPath(); g.ellipse(0.45, 1.75, 0.6, 0.3, -0.4, 0, TAU); g.fill();
});
/** ละอองฟุ้ง */
export const mist = (m) => sprite('mist' + m, 10, 10, (g) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, 5), c = TINT[m][2]; r.addColorStop(0, `rgba(${c},.75)`); r.addColorStop(0.4, `rgba(${c},.3)`); r.addColorStop(1, `rgba(${c},0)`); g.fillStyle = r; g.fillRect(-5, -5, 10, 10); });
/** ฟองลูกไม้: แผ่นฟองนุ่ม เจาะรูโปร่งขอบฟุ้งใหญ่เล็กสลับกัน ขอบแผ่นละลาย (สามลาย) */
export const lace = (m, v) => sprite(`lace${m}${v}`, 44, 12, (g) => {
  const [a, , hi] = TINT[m], soft = (x, y, rx, ry, stops) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [o, col] of stops) q.addColorStop(o, col); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (let i = 0; i < 30; i++) { const n = i + v * 60, u = rnd(n) * 2 - 1, col = i % 3 ? hi : a; soft(u * 16, (rnd(n + 0.4) * 2 - 1) * 2.7 * Math.sqrt(1 - u * u), 4.6 + 3 * rnd(n + 0.7), 1.7 + 1.1 * rnd(n + 0.7), [[0, `rgba(${col},.5)`], [0.5, `rgba(${col},.26)`], [1, `rgba(${col},0)`]]); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 15; i++) { const n = i + v * 60 + 200, u = ((i + 0.5 + 0.7 * (rnd(n) - 0.5)) / 15) * 2 - 1, r = 0.8 + 0.9 * rnd(n + 0.55); soft(u * 18, (rnd(n + 0.9) * 2 - 1) * 2.9, r * 2.5, r, [[0, 'rgba(0,0,0,.85)'], [0.6, 'rgba(0,0,0,.7)'], [1, 'rgba(0,0,0,0)']]); }
});
export const at = (c, cv, x, y, w, h, a, rot = 0) => { if (a < 0.02) return; c.globalAlpha = Math.min(1, a); if (!rot) { c.drawImage(cv, x - w / 2, y - h / 2, w, h); return; } c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(cv, -w / 2, -h / 2, w, h); c.restore(); };

/** เรือลำนี้ใช้น้ำแบบใหม่ไหม (เรือในเมืองที่ stepRiver ดูแล + เฟรมนี้น้ำใสวาดอยู่) */
export const dreamBoat = (b) => river.on && b.wv != null;

/** จำจังหวะ: จ้วง/ยกครั้งล่าสุด + แรงแล่น (ค่อย ๆ เพิ่ม/หมด) · ph 0–.5 ใบพายอยู่ในน้ำ .5–1 ยกกลับ */
export function boatBeat(b, t, moving, bx) {
  const f = b.fx ||= { go: 0, last: t, ph: 0, marks: [] }, dt = Math.max(0, Math.min(6, t - f.last)), ph = ((((t * 0.06 + Math.PI / 2) % TAU) + TAU) % TAU) / TAU, x = b.x + b.dir * bx;
  if (Math.abs(t - f.last) > 40) f.marks.length = 0;
  f.go += ((moving ? 1 : 0) - f.go) * (1 - Math.exp(-dt * 0.05));
  if (dt) for (const [edge, k] of [[0, 1], [0.5, 0.8]]) if (edge ? f.ph < edge && ph >= edge : ph < f.ph) { const p = k * (moving ? 1 : 0.55); f.marks.push({ x, t, k: p }); }
  f.marks = f.marks.filter((q) => t - q.t < 110); f.ph = ph; f.last = t; return f;
}

/** ใต้ลำเรือ (วาดก่อนตัวเรือ · พิกัดเรือ หัวชี้ +x · แนวน้ำ y ≈ 2) · hull = [ภาพลำเรือ, แปลง y ในพิกัดเรือ → พิกเซลภาพ, x ซ้าย, กว้าง] */
export function boatUnder(c, b, t, f, hull) {
  const m = mode(), [, dark] = TINT[m]; c.save();
  c.fillStyle = `rgba(${dark},.30)`; c.beginPath(); c.ellipse(0, 4, 88, 6, 0, 0, TAU); c.fill();
  // เงาสะท้อน: พลิกลำเรือลงน้ำ หดเหลือ 0.42 แบ่งเป็นแถบเหลื่อมตามคลื่น
  const [cv, toPx, x0, w] = hull, N = 9, H = 17, Q = 0.42;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * H, z = ((i + 1) / N) * H, s0 = toPx(2 - z / Q), s1 = toPx(2 - a / Q); if (s0 < 0) break;
    c.globalAlpha = 0.40 * (1 - i / N) ** 0.8; c.save(); c.translate(x0 + Math.sin(i * 0.9 + t * 0.055) * (0.5 + i * 0.28), 2 + z); c.scale(1, -1); c.drawImage(cv, 0, s0, cv.width, s1 - s0, 0, 0, w, z - a + 0.15); c.restore();
  }
  // ทางน้ำท้ายเรือ: ฟองลูกไม้เกาะอยู่กับแม่น้ำ (คิดจากพิกัดเมือง) เรือแล่นพ้นไปแล้วบานออกสองข้างและจางหาย
  if (f.go > 0.03) {
    const STEP = 19, LONG = 190, tail = b.x - b.dir * 66;
    for (let n = 0, i = Math.floor((tail * b.dir) / STEP); n < LONG / STEP; n++, i--) {
      const d = tail * b.dir - i * STEP, u = d / LONG; if (u > 1 || u < 0) continue;
      const X = -66 - d, fade = smooth(0, 0.05, u) * (1 - u) ** 1.3 * f.go, sway = Math.sin(t * 0.03 + i * 1.7) * 0.7;
      at(c, lace(m, Math.abs(i) % 3), X, 5.5 + sway * 0.5, 40 + 18 * u, 8 + 4 * u, 0.7 * fade * (1 - 0.5 * u));                         // กลางทาง
      for (const q of [-1, 1]) at(c, lace(m, Math.abs(i + q) % 3), X, 5 + q * (2 + 15 * u) * (q < 0 ? 0.75 : 1) + sway, 36 + 14 * u, 6.5 + 2 * u, 0.9 * fade, q * -0.10);   // สองข้างตัว V
    }
  }
  c.restore();
}

/** ผิวน้ำตรงใบพาย (พิกัดเรือ): ต่ำกว่าแนวน้ำของลำเรือนิดหนึ่ง = ไม้พายจุ่มน้ำหน้าลำ มีที่ว่างให้วงน้ำอ้อมหลังไม้ */
export const DIP = 4.6;
/** วงน้ำครึ่งเดียว: far = ครึ่งไกล (วาดก่อนไม้พาย = อยู่หลังไม้) · ไม่ far = ครึ่งใกล้ (วาดหลังไม้พาย) — วงจึงล้อมรอบไม้ ไม่ทับหน้าไม้ (ผู้ใช้ 31 ธ.ค.) */
function ring(c, X, R, al, w, far, m, flat = 0.2) {
  const [, dark, hi] = TINT[m], [a, z] = far ? [Math.PI, TAU] : [0, Math.PI]; if (al < 0.02) return;
  c.lineCap = 'butt'; c.strokeStyle = `rgb(${dark})`; c.globalAlpha = 0.26 * al; c.lineWidth = w * 1.3; c.beginPath(); c.ellipse(X, DIP + 0.8, R, R * flat, 0, a, z); c.stroke();
  c.strokeStyle = `rgb(${hi})`; c.globalAlpha = (far ? 0.62 : 0.85) * al; c.lineWidth = w * (far ? 0.75 : 1); c.beginPath(); c.ellipse(X, DIP, R, R * flat, 0, a, z); c.stroke(); c.lineCap = 'round';
}
/** วงทั้งหมดของไม้พาย: วงที่ใบทิ้งไว้ในแม่น้ำ (เรือแล่นผ่านไป) + ขอบน้ำแนบใบ · cut = ช่วงที่ผิวน้ำตัดใบพาย [ซ้าย, ขวา] / null = ยกพ้นน้ำ */
function rings(c, b, t, f, cut, far, m) {
  for (const q of f.marks) for (const [d, w] of [[0, 1], [0.17, 0.6]]) { const u = (t - q.t) / 110 - d; if (u > 0) ring(c, (q.x - b.x) * b.dir, 9 + 23 * (1 - (1 - u) ** 2), q.k * w * (1 - u) ** 1.4 * smooth(0, 0.08, u), 1.05 - u * 0.5, far, m); }
  if (cut) { const w = (cut[1] - cut[0]) / 2, X = (cut[0] + cut[1]) / 2, k = smooth(0.5, 4, w); for (const [r, al, lw] of [[2.2, 0.2, 2.6], [1.5, 0.34, 1.3], [1.1, 0.4, 0.6]]) ring(c, X, w + r + 0.3 * Math.sin(t * 0.09), al * k, lw, far, m, 0.17); }
}

/** ระหว่างลำเรือกับไม้พาย: ทุกอย่างที่ต้องอยู่หลังไม้ — แนวน้ำข้างลำ · วงน้ำครึ่งไกล · ฟองกับน้ำที่ใบดัน */
export function boatMid(c, b, t, f, bx, cut) {
  const m = mode(), [body, , hi] = TINT[m], go = f.go, pw = 0.4 + 0.6 * go, ph = f.ph; c.save(); c.lineCap = 'round';
  // แนวน้ำแตะลำเรือ (ลำแตะน้ำช่วง x −72..58): แสงบางเกาะขอบ ไล่ละลายลงน้ำ + ฟองลูกไม้ไหลไปท้ายเรือช้า ๆ
  const line = (y, h, a) => {
    const top = (u) => y - Math.pow(Math.abs(u), 2.8) * 3.4 + 0.35 * Math.sin(u * 9 + t * 0.045), q = c.createLinearGradient(0, y - 3.4, 0, y + h); q.addColorStop(0, `rgba(${hi},${a})`); q.addColorStop(0.55, `rgba(${hi},${a * 0.55})`); q.addColorStop(1, `rgba(${body},0)`);
    c.globalAlpha = 1; c.fillStyle = q; c.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; c.lineTo(u * 67 - 7, top(u)); } for (let i = 26; i >= 0; i--) { const u = i / 13 - 1; c.lineTo(u * 67 - 7, top(u) + Math.cos(u * 1.57) * h * (0.62 + 0.38 * Math.sin(i * 1.35 - t * 0.05) * Math.sin(i * 0.6 + t * 0.031))); } c.fill();
  };
  line(2, 3.4, m === 'night' ? 0.65 : 0.85);
  for (let i = 0; i < 6; i++) { const u = (i / 6 + t * (0.0008 + 0.0026 * go)) % 1, X = 56 - u * 124; at(c, lace(m, i % 3), X, 4.8 - ((X + 7) / 72) ** 2 * 2, 32, 6, 0.85 * Math.sin(u * Math.PI) ** 0.7 * (0.5 + 0.5 * go)); }
  for (const q of f.marks) { const a = (t - q.t) / 110; at(c, lace(m, 1), (q.x - b.x) * b.dir, DIP + 0.4, 22 + 16 * a, 4.4 + 3 * a, 0.7 * q.k * (1 - a) ** 1.5 * smooth(0, 0.06, a)); }
  c.save(); c.beginPath(); c.rect(-400, 1.9, 800, 60); c.rect(-400, -30, 326, 32); c.rect(62, -30, 340, 32); c.clip(); rings(c, b, t, f, cut, true, m); c.restore();   // วงไปถึงข้างลำแล้วหยุด ไม่ปีนขึ้นตัวเรือ
  if (ph < 0.5 && go > 0.03) {   // ดึงพาย: น้ำนูนที่ใบดันไปท้ายเรือ
    const s = Math.sin(ph * TAU) * go, q = c.createLinearGradient(bx - 21, 0, bx + 8, 0); q.addColorStop(0, `rgba(${body},0)`); q.addColorStop(0.35, `rgba(${hi},.95)`); q.addColorStop(0.62, `rgba(${body},.6)`); q.addColorStop(1, `rgba(${body},0)`);
    c.globalAlpha = s; c.fillStyle = q; c.beginPath(); c.moveTo(bx - 21, 5); c.bezierCurveTo(bx - 14, 1 - 6 * s, bx - 4, 0.4 - 4.4 * s, bx + 8, 3.6); c.bezierCurveTo(bx, 7.6, bx - 12, 8, bx - 21, 5); c.fill();
    at(c, lace(m, 2), bx - 7, 5.4, 30, 6.6, s * pw);
  }
  splash(c, f, bx, m, true); c.restore();
}
/** น้ำแตกตอนจ้วง: ครึ่งหนึ่งแตกหลังไม้ (far) อีกครึ่งหน้าไม้ */
function splash(c, f, bx, m, far) {
  const { go, ph } = f, a = ph / 0.26, e = ph / 0.42; if (go <= 0.2) return;
  if (a < 1) {
    const h = 15 * Math.sin(Math.min(1, a * 1.1) * Math.PI) ** 0.8 * go * (far ? 1.1 : 0.62), y = DIP + (far ? -0.6 : 0.8);
    for (let i = far ? 0 : 1; i < 13; i += 2) { const v = (i / 12) * 2 - 1, k = (1 - 0.45 * v * v) * (0.7 + 0.5 * rnd(i + 2.2)), th = v * (0.45 + 0.3 * a), l = h * k; at(c, mist(m), bx + v * 9 + Math.sin(th) * l * 0.6, y - Math.cos(th) * l * 0.55, 7.5 + 3 * a, l * 1.7 + 4, 0.95 * (1 - a ** 2.5), th); }   // เส้นน้ำฟุ้งบานออก
    if (far) at(c, mist(m), bx, -1, 36, 21, 0.75 * (1 - a));
  }
  if (e < 1) for (let i = far ? 0 : 1; i < 15; i += 2) {
    const r = rnd(i + 3.3) * 2 - 1, vx = r * 17, vy = (15 + 13 * rnd(i + 7.7)) * go * (1 - 0.3 * Math.abs(r)), X = bx + r * 11 + vx * e, Y = 3.5 - 5 * rnd(i + 5.5) - vy * e * 1.9 + 31 * e * e; if (Y > DIP) continue;
    at(c, drop(m), X, Y, 1.9 + 2 * rnd(i + 1.1), 3 + 2.8 * rnd(i + 1.1), smooth(0, 0.06, e) * (1 - smooth(0.8, 1, e)), Math.atan2(-vy * 1.9 + 62 * e, vx) + Math.PI * 1.5);
  }
}

/** ทับลำเรือและไม้พาย (วาดหลังสุด): น้ำแหวกหัวเรือ · วงน้ำครึ่งใกล้ · หยดน้ำหน้าไม้ · bx = กลางใบพายที่ผิวน้ำ */
export function boatOver(c, b, t, f, bx, cut) {
  const m = mode(), [body, , hi] = TINT[m], go = f.go; c.save(); c.lineCap = 'round';
  // น้ำแหวกหัวเรือ: คลื่นใสม้วนขึ้นแนบหัวเรือแล้วลาดไปข้างลำ เต้นตามแรงพาย
  if (go > 0.03) {
    const p = go * (0.84 + 0.16 * Math.sin(t * 0.06 + 0.8)), wob = Math.sin(t * 0.13) * 0.6, tip = 59 + 2 * p;
    // เนื้อน้ำ: ซ้อนสามชั้นเล็กลงทีละนิด = ขอบนุ่ม ไม่มีเส้นขอบ · สว่างที่สัน ใสที่โคน
    const q = c.createLinearGradient(0, -7 * p, 0, 9.5); q.addColorStop(0, `rgba(${hi},.62)`); q.addColorStop(0.3, `rgba(${body},.46)`); q.addColorStop(0.6, `rgba(${hi},.34)`); q.addColorStop(1, `rgba(${body},0)`); c.fillStyle = q; c.globalAlpha = Math.min(1, p * 1.1);
    for (const k of [1, 0.8, 0.58]) { const X = tip - 6, x = (v) => X + (v + 6) * (0.55 + 0.45 * k), h = p * k; c.beginPath(); c.moveTo(x(20), 3.8); c.bezierCurveTo(x(10), 3.2, x(7), -5.4 * h + wob, x(-2), -6.6 * h); c.bezierCurveTo(x(-11), -7 * h, x(-20), 0.2, x(-36), 1.8); c.bezierCurveTo(x(-48), 3, x(-58), 3.4, x(-70), 4); c.bezierCurveTo(x(-48), 8.4, x(-20), 10.6, x(-4), 8.8); c.bezierCurveTo(x(8), 7.8, x(24), 5.4, x(20), 3.8); c.fill(); }
    for (let i = 0; i < 9; i++) { const u = (t * 0.012 + i / 9) % 1, y = u < 0.3 ? 2 - 7.2 * p * Math.sin((u / 0.3) * 1.57) : -5.2 * p + (7.4 * p + 1) * smooth(0.3, 1, u), z = 7 + 5 * rnd(i) + 4 * u; at(c, mist(m), tip + 10 - u * 46, y + wob * 0.5, z * 1.5, z, 0.8 * p * Math.sin(u * Math.PI) ** 0.5); }   // ฟองฟุ้งไหลข้ามสันคลื่นไปข้างลำ
    for (let i = 0; i < 4; i++) { const u = (t * 0.016 + i / 4) % 1; at(c, lace(m, i % 3), tip + 4 - u * 44, 4.6 + u * 1.6, 24 + 8 * u, 6.4, 0.95 * p * Math.sin(u * Math.PI) ** 0.6); }   // ฟองไหลตามข้างลำ
    for (let i = 0; i < 2; i++) { const u = (t * 0.011 + i * 0.5) % 1; c.globalAlpha = 0.7 * go * Math.sin(u * Math.PI); c.strokeStyle = `rgb(${hi})`; c.lineWidth = 1 - u * 0.4; c.beginPath(); c.ellipse(tip - 6 - u * 10, 4.4 + u * 2, 21 + u * 24, 3.6 + u * 5, 0, -1.05, 0.8); c.stroke(); }   // คลื่นนำหน้าเรือ
    at(c, mist(m), tip + 2, -3, 34, 20, 0.45 * p);
    for (let i = 0; i < 12; i++) {
      const L = 34 + 18 * rnd(i), n = Math.floor(t / L + i * 0.37), a = (t / L + i * 0.37) % 1, r = rnd(n * 9 + i), vx = (i % 3 ? 1 : -0.5) * (6 + 13 * r), vy = (12 + 10 * rnd(n + i * 5.1)) * p, X = tip - 9 + 18 * rnd(n * 3 + i * 1.9) + vx * a, Y = -1 - vy * a * 1.9 + 27 * a * a;
      at(c, drop(m), X, Y, 2 + 1.6 * rnd(i + n), 3 + 2.4 * rnd(i + n), go * smooth(0, 0.12, a) * (1 - smooth(0.78, 1, a)), Math.atan2(-vy * 1.9 + 54 * a, vx) + Math.PI * 1.5);
    }
  }
  rings(c, b, t, f, cut, false, m); splash(c, f, bx, m, false); const pw = 0.4 + 0.6 * go, ph = f.ph;
  if (ph > 0.5 && ph < 0.92) for (let i = 0; i < 5; i++) {   // ยกพาย: น้ำหยดจากใบ
    const u = (ph - 0.5) / 0.42 * 2.2 - i * 0.3; if (u < 0 || u > 1) continue; at(c, drop(m), bx - 6 + i * 3.2, -5 + 9.6 * u * u, 2.2, 3.6, 0.9 * pw * (1 - smooth(0.85, 1, u)));
  }
  c.restore();
}
