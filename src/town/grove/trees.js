// src/town/grove/trees.js
// ─────────────────────────────────────────────────────────────
// ต้นไม้สองต้นของป่าหิ่งห้อย (ผู้ใช้ 25 ธ.ค. 2026 — ไฟล์ "ม้านั่งไม้ใต้ต้นไม้แสงหิ่งห้อย")
//   ซ้าย = ต้นดอกม่วง (ผู้ใช้ให้คงสีม่วงแบบต้นเดิม ไม่ใช้สีชมพูในแบบ) · ขวา = ต้นใบเขียวมิ้นต์
// พิกัดทั้งไฟล์ = พิกเซลของภาพแบบ (1774 × 887 · พื้นดิน y 850) — ย่อด้วย GROVE.k ใน index.js
// หนึ่งต้น = พุ่มหลัง → พุ่มบน → ลำต้นกับกิ่ง → พุ่มหน้า · แต่ละพุ่มเป็นภาพของตัวเอง ไหวรอบจุดเกาะกิ่ง (pivot)
// ไม่มีเส้นขอบตัด: แยกพุ่มด้วยเงานุ่มใต้ก้อนใบ + แสงบนก้อน
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, inside } from '../cafe/parts.js';
import { blob, feather } from '../sala-bridge.js';
import { rng } from '../picnic/bake.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join()})`; };
/** สีของพุ่ม [สว่างสุด, สว่าง, กลาง, เข้ม, ลึก] + เงา */
const LILAC = { q: ['#FCEBFF', '#E9CBFF', '#CDA2FA', '#AC7CEB', '#8A5CD0'], ink: (a) => `rgba(88,44,160,${a})` };
const ROSY = { q: ['#FFF1F6', '#FFD9F6', '#E6B4FB', '#BE89EF', '#9563D6'], ink: (a) => `rgba(104,48,164,${a})` };
const VIOLET = { q: ['#BE97F0', '#A97FE2', '#9168D1', '#7950BA', '#6440A2'], ink: (a) => `rgba(58,26,120,${a})` };
const MINT = { q: ['#F6FCB4', '#CBEFA0', '#93D79C', '#5EB995', '#409787'], ink: (a) => `rgba(14,84,88,${a})` };
const PINE = { q: ['#6CBB9A', '#54A791', '#429187', '#357D7B', '#2C6B72'], ink: (a) => `rgba(12,58,72,${a})` };
const tone = (q, t) => { const u = Math.max(0, Math.min(3.999, t * 4)), i = Math.floor(u); return mix(q[i], q[i + 1], u - i); };

// ── พุ่มใบ ─────────────────────────────────────────────────────
/** ก้อนใบของพุ่ม: เรียงตามขอบของแกนแต่ละก้อน + ข้างใน (r = ขนาดก้อน) */
function lobesOf({ cores, r, seed }) {
  const R = rng(seed), out = [];
  for (const [cx, cy, rx, ry] of cores) {
    const n = Math.max(6, Math.round((Math.PI * (rx + ry)) / (r * 1.5)));
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R() * 0.3, k = 0.82 + R() * 0.42; out.push([cx + (rx - r * 0.42) * Math.cos(a), cy + (ry - r * 0.34) * Math.sin(a), r * k * 1.06, r * k * 0.76, (R() - 0.5) * 0.7]); }
    for (let y = cy - ry + r; y < cy + ry - r * 0.6; y += r * 0.98) { const w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / ry) ** 2)) - r; for (let x = cx - w; x <= cx + w; x += r * 1.5) out.push([x + (R() - 0.5) * r * 0.6, y + (R() - 0.5) * r * 0.4, r * (0.8 + R() * 0.34), r * (0.6 + R() * 0.2), (R() - 0.5) * 0.7]); }
  }
  return out.sort((a, b) => b[1] - a[1]);   // ก้อนล่างก่อน ก้อนบนทับ
}
function foliage(c, s) {
  const { q, ink } = s.pal, L = lobesOf(s), y0 = Math.min(...L.map((l) => l[1] - l[3])), y1 = Math.max(...L.map((l) => l[1] + l[3])), at = (y) => (y - y0) / (y1 - y0), u = new Path2D(), flat = s.flat || 0, N = rng(s.seed + 7), r0 = s.r;
  for (const [x, y, rx, ry, a] of L) { u.moveTo(x + rx * Math.cos(a), y + rx * Math.sin(a)); u.ellipse(x, y, rx, ry, a, 0, TAU); }
  for (const [x, y, rx, ry] of s.cores) { u.moveTo(x + rx * 0.9, y); u.ellipse(x, y, rx * 0.9, ry * 0.9, 0, 0, TAU); }
  P(c, u, G(c, 0, y0, 0, y1, tone(q, 0.22), tone(q, 0.55), tone(q, 0.96)));
  inside(c, u, () => {
    for (const [x, y, rx, ry, a] of L) {
      const t = at(y), top = Math.max(0, t * 0.98 - 0.12);
      blob(c, x + 1, y + ry * 0.46, rx * 1.24, ry * 1.2, ink, (0.36 - flat * 0.16) * (1.12 - 0.42 * t));
      c.save(); c.translate(x, y); c.rotate(a); c.scale(rx, ry);
      const g = c.createRadialGradient(-0.3, -0.52, 0.06, -0.06, -0.12, 1.16); g.addColorStop(0, tone(q, Math.max(0, top - 0.16 + flat * 0.1))); g.addColorStop(0.42, tone(q, top + 0.08)); g.addColorStop(1, tone(q, Math.min(1, top + 0.34)));
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
      // ใบเล็กแซมในก้อน (สว่างด้านบน เข้มด้านล่าง) ให้ผิวเป็นใบไม้ ไม่ใช่ลูกกลมเกลี้ยง
      if (!flat) for (let j = 0; j < 9; j++) {
        const w = N() * TAU, d = 0.2 + N() * 0.62, up = Math.sin(w) < 0.15, z = r0 * (0.13 + N() * 0.08); c.save(); c.translate(x + Math.cos(w) * rx * d, y + Math.sin(w) * ry * d); c.rotate(w * 0.5 + N() * 0.9 - 0.4);
        c.globalAlpha = up ? 0.34 * (1.15 - t * 0.7) : 0.16; P(c, `M${-z} 0 Q${-z * 0.2} ${-z * 0.72} ${z} 0 Q${-z * 0.2} ${z * 0.6} ${-z} 0Z`, up ? tone(q, Math.max(0, top - 0.22)) : tone(q, Math.min(1, top + 0.5))); c.restore();
      }
      // ขอบบนของก้อนรับแสงบาง ๆ แยกก้อนออกจากก้อนหลัง
      if (!flat) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = q[0]; for (const [w, k] of [[5, 0.12], [2.6, 0.16]]) { c.globalAlpha = k * (1.1 - t); c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, rx - 2.4, ry - 2.4, 0, -2.5, -0.7); c.stroke(); } c.restore(); }
      if (t < 0.72 && !flat) { c.save(); c.translate(x - rx * 0.24, y - ry * 0.36); c.rotate(a - 0.16); c.globalAlpha = 0.6 * (1 - t); E(c, 0, 0, rx * 0.4, ry * 0.27, q[0]); c.restore(); }
    }
    // ท้องพุ่มมืดลงหน่อย + แสงทาบสันบน
    c.fillStyle = G(c, 0, y0 + (y1 - y0) * 0.55, 0, y1, ink(0), ink(0.2)); c.fillRect(-400, y0, 2600, y1 - y0);
  });
}

// ── ใบแหลมแซม ───────────────────────────────────────────────────
export function leaf(c, x, y, L, rot, cool) {
  const q = cool ? ['#BDEBA4', '#74C393', '#3F9684'] : ['#D7E9AE', '#9CCB97', '#6FA58C'], ink = (a) => `rgba(24,78,70,${a})`;
  c.save(); c.translate(x, y); c.rotate(rot); const p = P(c, `M0 0 C${L * 0.2} ${-L * 0.34} ${L * 0.66} ${-L * 0.34} ${L} 0 C${L * 0.66} ${L * 0.28} ${L * 0.24} ${L * 0.3} 0 0Z`, G(c, 0, -L * 0.3, 0, L * 0.28, ...q));
  inside(c, p, () => { P(c, `M0 0 C${L * 0.3} ${-L * 0.03} ${L * 0.7} ${-L * 0.03} ${L} 0 V${L * 0.4} H0Z`, ink(0.16)); P(c, `M2 0 C${L * 0.3} ${-L * 0.04} ${L * 0.7} ${-L * 0.03} ${L * 0.94} 0`, null, 'rgba(255,255,236,.6)', 1.8); P(c, `M${L * 0.2} ${-L * 0.17} Q${L * 0.5} ${-L * 0.27} ${L * 0.76} ${-L * 0.14}`, null, 'rgba(255,255,240,.5)', 2.6); });
  c.restore();
}
// ── ดอกไม้ (0 = ขาวนวล · 1 = ชมพูอมม่วง · หรือส่งชุดสี [ขอบกลีบ, กลาง, โคน]) ─────────────────────────────
export function flower(c, x, y, r, kind = 0, rot = 0) {
  const q = Array.isArray(kind) ? kind : kind ? ['#FFF0FC', '#FFD0F2', '#E6A4E4'] : ['#FFFFFF', '#FFF8FF', '#E3CDF8'];
  c.save(); c.translate(x, y); blob(c, 1, r * 0.24, r * 1.16, r * 1.1, (a) => `rgba(84,38,150,${a})`, 0.4); c.rotate(rot); c.scale(1, 0.95);
  for (let i = 0; i < 5; i++) {
    c.save(); c.rotate((i * TAU) / 5 - Math.PI / 2); const p = new Path2D(`M${r * 0.1} 0 C${r * 0.24} ${-r * 0.5} ${r * 0.84} ${-r * 0.54} ${r * 0.98} ${-r * 0.16} Q${r * 1.02} 0 ${r * 0.98} ${r * 0.16} C${r * 0.84} ${r * 0.54} ${r * 0.24} ${r * 0.5} ${r * 0.1} 0Z`);
    const g = c.createRadialGradient(r * 0.1, 0, 0, r * 0.3, 0, r * 0.86); g.addColorStop(0, q[2]); g.addColorStop(0.5, q[1]); g.addColorStop(1, q[0]);
    P(c, p, g); inside(c, p, () => { c.save(); c.translate(-r * 0.03, -r * 0.06); feather(c, p, (a) => `rgba(148,92,200,${a})`, 0.22, r * 0.16, 3); c.restore(); }); c.restore();
  }
  const g = c.createRadialGradient(-r * 0.07, -r * 0.09, 0, 0, 0, r * 0.27); g.addColorStop(0, '#FFF3B8'); g.addColorStop(0.55, '#FFCE5C'); g.addColorStop(1, '#EE9F3C'); E(c, 0, r * 0.03, r * 0.27, r * 0.25, 'rgba(150,84,60,.28)'); E(c, 0, 0, r * 0.24, r * 0.23, g);
  c.restore();
}

// ── กิ่งก้าน: เส้นกลาง [x, y, ครึ่งความหนา] ─────────────────────────────
function spine(q, n = 7) {
  const out = [];
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[Math.max(0, i - 1)], b = q[i], d = q[i + 1], e = q[Math.min(q.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const u = j / n, u2 = u * u, u3 = u2 * u; out.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u3))); }
  }
  out.push(q[q.length - 1]); return out;
}
/** ขอบของกิ่ง (f = คูณความหนา · off = เลื่อนไปทางแสงกี่เท่าของความหนา) ต่อท้าย p */
const SUN = [-0.62, -0.78];
function hull(p, S, f = 1, off = 0) {
  const L = [], R = [];
  S.forEach(([x, y, w], i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = dy / m, ny = -dx / m, h = Math.max(0.4, w) * f, ox = x + SUN[0] * w * off, oy = y + SUN[1] * w * off;
    L.push([ox + nx * h, oy + ny * h]); R.push([ox - nx * h, oy - ny * h]);
  });
  const q = [...L, ...R.reverse()]; q.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); return p;
}
const bark = (a) => `rgba(74,32,44,${a})`;
function trunkArt(c, limbs, cols, shade) {
  const all = limbs.map((q) => spine(q)), u = new Path2D(); for (const S of all) hull(u, S);
  P(c, u, G(c, 0, 250, 0, 850, ...cols));
  inside(c, u, () => {
    // แสงเงาของกิ่งย่อยค่อย ๆ โผล่จากโคนกิ่ง (ไม่เห็นรอยตัดตรงที่ต่อกับลำต้น)
    all.map((S, k) => (k ? S.map(([x, y, w], i) => { const v = Math.min(1, i / (S.length * 0.34)), e = v * v * (3 - 2 * v), z = Math.min(1, (S.length - 1 - i) / (S.length * 0.3)); return [x, y, w * (S[0][2] > S[S.length - 1][2] ? e : z * z * (3 - 2 * z))]; }) : S)).forEach((S) => {
      for (const [f, a] of [[0.8, 0.12], [0.62, 0.12], [0.44, 0.12], [0.26, 0.1]]) P(c, hull(new Path2D(), S, f, -0.72), bark(a));
      for (const [f, a] of [[0.5, 0.13], [0.34, 0.15], [0.2, 0.17]]) P(c, hull(new Path2D(), S, f, 0.42), `rgba(255,214,164,${a})`);
    });
    // ลายเปลือกไม้ไหลตามกิ่ง
    all.forEach((S, k) => {
      const R = rng(40 + k), w = Math.max(...S.map((s) => s[2])), n = Math.round(w / 7);
      for (let i = 0; i < n; i++) {
        const v = -0.72 + (1.44 * (i + 0.3 + R() * 0.4)) / n, a = Math.floor(R() * S.length * 0.35), b = Math.min(S.length - 1, a + Math.floor(S.length * (0.35 + R() * 0.4))), q = S.slice(a, b + 1);
        if (q.length < 4) continue;
        const L = q.map(([x, y, h], j) => { const p = q[Math.max(0, j - 1)], r = q[Math.min(q.length - 1, j + 1)], dx = r[0] - p[0], dy = r[1] - p[1], m = Math.hypot(dx, dy) || 1, vv = v + Math.sin(j * 0.32 + k + i) * 0.09; return [x + (dy / m) * h * vv, y - (dx / m) * h * vv, 1.9 * Math.sin((j / (q.length - 1)) * Math.PI)]; });
        P(c, hull(new Path2D(), L), bark(0.26)); P(c, hull(new Path2D(), L.map(([x, y, h]) => [x - 2.4, y, h * 0.8])), 'rgba(255,220,176,.3)');
      }
    });
    c.fillStyle = G(c, 0, shade[0], 0, shade[1], bark(0.34), bark(0)); c.fillRect(-100, 0, 2000, shade[1]);   // เงาพุ่มใบทาบลำต้น
    c.fillStyle = G(c, 0, 770, 0, 850, 'rgba(70,78,60,0)', 'rgba(70,78,60,.3)'); c.fillRect(-100, 760, 2000, 100);
  });
}

// ── ต้นซ้าย (ม่วง) ───────────────────────────────────────────────
const LIMBS_L = [
  [[232, 838, 4], [262, 818, 16], [300, 770, 34], [307, 700, 34], [301, 630, 34], [292, 560, 33], [283, 510, 28], [262, 455, 20], [262, 405, 17], [284, 365, 13], [322, 342, 9], [346, 306, 4]],
  [[176, 841, 2], [214, 826, 11], [268, 792, 24], [296, 742, 22], [306, 680, 6]], [[437, 841, 3], [394, 824, 13], [345, 784, 28], [318, 720, 26], [310, 640, 26]], [[376, 844, 3], [348, 826, 14], [322, 780, 26]],
  [[300, 610, 24], [308, 540, 24], [326, 480, 22], [368, 432, 19], [424, 396, 16], [478, 366, 12], [540, 336, 9], [600, 317, 7], [664, 300, 2]],
  [[540, 336, 8], [576, 316, 6], [594, 288, 2]], [[440, 392, 13], [486, 380, 11], [530, 386, 8], [572, 389, 6], [616, 374, 2]], [[470, 290, 9], [440, 312, 10], [420, 322, 8]], [[448, 300, 8], [500, 282, 8], [536, 260, 6], [556, 232, 3]], [[356, 440, 9], [366, 410, 5], [370, 394, 2]],
  [[268, 372, 9], [254, 344, 7], [230, 324, 3]], [[262, 440, 11], [222, 416, 8], [196, 398, 6], [180, 372, 2]], [[286, 520, 20], [250, 484, 12], [200, 470, 8], [150, 474, 7], [112, 466, 5], [83, 452, 2]],
  [[288, 590, 20], [250, 546, 12], [214, 526, 8], [166, 516, 3]], [[236, 538, 8], [206, 500, 6], [177, 462, 3]], [[312, 650, 18], [344, 616, 11], [374, 588, 7], [406, 565, 2]],
];
/** จุดเกาะบนกิ่ง: โคม ดาว สายไฟ [x, y] (พิกเซลแบบ) */
export const LEFT = {
  id: 'L', base: 306, trunk: (c) => trunkArt(c, LIMBS_L, ['#A5777E', '#B08078', '#9A6660'], [330, 590]),
  back: [
    { pivot: [300, 480], pal: VIOLET, flat: 1, r: 40, seed: 11, cores: [[300, 330, 226, 150], [470, 290, 226, 126], [170, 430, 128, 82], [560, 368, 120, 56], [330, 440, 150, 60]], leaves: [[104, 500, 34, 2.7], [126, 510, 26, 1.9], [372, 470, 30, 1.2], [688, 370, 34, 0.9], [676, 348, 30, 0.2], [700, 306, 38, 0.5]] },
    { pivot: [330, 300], pal: LILAC, r: 34, seed: 23, cores: [[372, 116, 190, 74], [196, 146, 82, 46], [400, 66, 66, 36], [540, 112, 66, 44], [126, 210, 56, 34]], leaves: [[276, 62, 40, 3.5], [282, 58, 34, -1.6], [120, 152, 36, -2.4], [112, 170, 40, 3.2], [66, 224, 36, 2.2]], flowers: [[256, 100, 29, 0, 0.1], [349, 122, 27, 0, 0.5], [462, 128, 34, 0, -0.1], [157, 163, 24, 1, 0.3], [115, 213, 23, 1, 0.8], [80, 214, 19, 1, 0.2]] },
    { pivot: [560, 320], pal: ROSY, r: 32, seed: 37, cores: [[566, 204, 124, 52], [684, 252, 86, 62], [512, 208, 84, 38], [600, 286, 92, 34]], leaves: [[640, 162, 40, -0.5], [636, 160, 30, -1.4]], flowers: [[508, 208, 24, 0, 0.3], [625, 212, 27, 0, 0], [680, 283, 28, 0, 0.6], [655, 360, 22, 1, 0.4]] },
  ],
  front: [
    { pivot: [420, 392], pal: LILAC, r: 15, seed: 5, cores: [], leaves: [[398, 352, 28, -2.2], [492, 300, 28, -0.9], [536, 330, 26, 0.6]], flowers: [[415, 373, 24, 1, 0.4], [510, 315, 27, 1, 0.1], [375, 368, 31, 0, 0], [455, 325, 34, 0, 0.3]] },
    { pivot: [300, 350], pal: LILAC, r: 33, seed: 51, cores: [[250, 262, 184, 76], [226, 212, 76, 38], [344, 226, 82, 46], [124, 292, 66, 44]], leaves: [[96, 332, 30, 2.4]], flowers: [[343, 187, 22, 1, 0.2], [335, 248, 29, 0, 0.1], [176, 267, 33, 0, 0.5], [133, 322, 25, 1, 0.1], [305, 325, 26, 1, 0.4]] },
    { pivot: [200, 470], pal: ROSY, r: 28, seed: 67, cores: [[108, 420, 94, 46], [140, 396, 56, 28]], leaves: [], flowers: [[128, 392, 21, 1, 0.2], [102, 396, 26, 0, 0.2], [130, 448, 26, 0, 0.6], [222, 380, 20, 1, 0.3]] },
  ],
  hang: [{ kind: 'star', x: 177, y: 462, L: 104, r: 30 }, { kind: 'lamp', x: 446, y: 392, L: 138 }, { kind: 'lamp', x: 526, y: 386, L: 64 }],
  line: [530, 388],
};
// ── ต้นขวา (เขียวมิ้นต์) ────────────────────────────────────────────
const LIMBS_R = [
  [[1420, 838, 10], [1440, 800, 44], [1430, 740, 46], [1428, 690, 41], [1444, 640, 36], [1468, 596, 33], [1479, 550, 30], [1475, 505, 30], [1458, 460, 26], [1440, 415, 18], [1424, 370, 15], [1408, 300, 5]],
  [[1291, 842, 2], [1332, 828, 12], [1390, 790, 26], [1420, 738, 26], [1430, 680, 8]], [[1574, 843, 3], [1530, 828, 14], [1484, 790, 28], [1452, 742, 22], [1436, 690, 8]], [[1501, 846, 3], [1484, 828, 14], [1460, 776, 30]],
  [[1466, 470, 22], [1464, 420, 20], [1478, 378, 17], [1514, 348, 14], [1560, 316, 11], [1602, 280, 9], [1626, 238, 3]], [[1600, 284, 7], [1630, 262, 5], [1668, 238, 2]], [[1490, 362, 12], [1500, 312, 9], [1486, 266, 4]], [[1540, 330, 8], [1553, 296, 5], [1556, 258, 2]],
  [[1470, 510, 22], [1436, 466, 21], [1398, 424, 17], [1352, 398, 15], [1304, 384, 12], [1250, 384, 9], [1212, 396, 5], [1182, 392, 2]], [[1368, 404, 11], [1330, 378, 10], [1288, 354, 8], [1232, 334, 6], [1198, 314, 2]], [[1240, 338, 5], [1200, 328, 4], [1156, 314, 2]], [[1290, 356, 7], [1264, 330, 5], [1252, 302, 2]],
  [[1420, 700, 20], [1452, 640, 22], [1490, 598, 17], [1524, 572, 11], [1550, 540, 8], [1566, 510, 5]],
];
export const RIGHT = {
  id: 'R', base: 1446, trunk: (c) => trunkArt(c, LIMBS_R, ['#A87468', '#B27E68', '#9A6654'], [400, 600]),
  back: [
    { pivot: [1450, 480], pal: PINE, flat: 1, r: 40, seed: 101, cores: [[1410, 250, 226, 150], [1580, 310, 160, 150], [1260, 360, 190, 66], [1570, 480, 128, 58], [1440, 480, 72, 56], [1450, 400, 220, 70]], leaves: [[1680, 498, 40, 0], [1660, 520, 34, 0.7], [1376, 510, 32, 2.6]] },
    { pivot: [1400, 300], pal: PINE, r: 27, seed: 113, cores: [[1214, 106, 76, 36], [1280, 86, 40, 26]], leaves: [[1150, 116, 46, 2.5]] },
    { pivot: [1430, 300], pal: MINT, r: 35, seed: 127, cores: [[1430, 98, 124, 62], [1308, 136, 88, 50], [1442, 50, 82, 34]], leaves: [] },
    { pivot: [1600, 290], pal: MINT, r: 30, seed: 139, cores: [[1644, 160, 108, 48], [1566, 130, 54, 28]], leaves: [[1584, 116, 34, -1.5], [1594, 118, 44, -0.6]] },
    { pivot: [1240, 380], pal: MINT, r: 33, seed: 149, cores: [[1140, 268, 142, 64], [1060, 326, 82, 46], [1160, 222, 78, 32]], leaves: [[1036, 288, 40, 3.4], [1042, 378, 34, 2]] },
  ],
  front: [
    { pivot: [1250, 384], pal: MINT, r: 18, seed: 151, cores: [[1186, 374, 46, 26]], leaves: [[1156, 394, 30, 2.5]] },
    { pivot: [1490, 330], pal: MINT, r: 31, seed: 163, cores: [[1440, 236, 134, 54], [1466, 196, 66, 32], [1356, 272, 66, 32]], leaves: [] },
    { pivot: [1410, 350], pal: MINT, r: 21, seed: 173, cores: [[1366, 334, 66, 32]], leaves: [] },
    { pivot: [1570, 420], pal: MINT, r: 31, seed: 181, cores: [[1672, 380, 92, 60], [1584, 396, 66, 36]], leaves: [] },
    { pivot: [1540, 540], pal: MINT, r: 29, seed: 193, cores: [[1540, 470, 98, 44]], leaves: [] },
  ],
  hang: [{ kind: 'lamp', x: 1228, y: 388, L: 67 }, { kind: 'star', x: 1325, y: 394, L: 104, r: 27 }, { kind: 'star', x: 1576, y: 290, L: 56, r: 36 }, { kind: 'lamp', x: 1587, y: 512, L: 42 }],
  line: [1226, 390],
};

/** พุ่มหนึ่งก้อน (ใบแซมอยู่หลัง ดอกอยู่หน้า) */
export function clumpArt(c, s) {
  const cool = s.pal === MINT || s.pal === PINE;
  for (const [x, y, L, a] of s.leaves) leaf(c, x, y, L, a, cool);
  if (s.cores.length) foliage(c, s);
  for (const f of s.flowers || []) flower(c, ...f);
}
/** กรอบภาพของพุ่ม [x, y, w, h] */
export function clumpBox(s) {
  const X = [], Y = []; for (const [x, y, rx, ry] of s.cores) { X.push(x - rx - s.r, x + rx + s.r); Y.push(y - ry - s.r, y + ry + s.r); }
  for (const [x, y, L] of s.leaves) { X.push(x - L, x + L); Y.push(y - L, y + L); } for (const [x, y, r] of s.flowers || []) { X.push(x - r * 1.3, x + r * 1.3); Y.push(y - r * 1.3, y + r * 1.4); }
  const x = Math.min(...X) - 3, y = Math.min(...Y) - 3; return [x, y, Math.max(...X) + 3 - x, Math.max(...Y) + 3 - y];
}
export const trunkBox = (T) => (T === LEFT ? [68, 220, 612, 634] : [1146, 226, 536, 630]);
