// tools/weekly-bg/keep.js — ด่านหน้าปราสาทราชากล้วย ที่เฝ้าของ "เจ้ากล้วยยาม" ลูกสมุนป่วนด่าน 4 (30 ธ.ค. 2026)
//   fort = ป้อมประตูหน้าปราสาท (เว้นช่องประตูโปร่ง แสงข้างในกับบานประตูวาดสดใน render/castle-post.js) · leaves = บานประตูสองบานตอนปิด · box = ป้อมยามไม้
//   ใช้หินสลัก มอส เถา พุ่ม ชุดเดียวกับซุ้มประตูท้ายด่าน (valley.js) แบบระบาย ไม่มีเส้นขอบ
import { TAU, clamp, mix, rng, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { GOLD, VIOLET, box, boulder, carve, crystal, drape, edge, hangs, shoots, shrubs, slab, voussoirs } from './valley.js';
import { form, hornBanana } from './throne.js';
import { KEEP } from '/src/render/valley-art.js';

const AMBER = ramp([[0, '#7A3E2A'], [0.25, '#B8702E'], [0.5, '#EDA638'], [0.75, '#FFD562'], [1, '#FFF7C4']]), PLUM = ramp([[0, '#2E1056'], [0.28, '#4C2180'], [0.52, '#7239AC'], [0.76, '#A066D2'], [1, '#DDB2F4']]), PLANK = ramp([[0, '#2A1440'], [0.3, '#47275F'], [0.55, '#6B3F82'], [0.8, '#9464A6'], [1, '#CDA2CE']]);
const rr = (c, x, y, w, h, r) => () => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const ball = (c, x, y, r) => form(c, () => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, [x - r, y - r, x + r, y + r], AMBER, { hi: 1, lo: 0.4, e: r * 0.5 });
const arch = (c, r, y, i = 0) => () => { c.beginPath(); c.moveTo(-r + i, 3); c.lineTo(-r + i, y); c.arc(0, y, r - i, Math.PI, 0); c.lineTo(r - i, 3); c.closePath(); };

/** หลังคากรวยมุงเกล็ดม่วง ชายทอง ยอดลูกทอง · (x, y) = กลางชายคา */
function cone(c, x, y, w, h, seed, { flag = 0 } = {}) {
  const at = (v) => w / 2 * (1 - v) ** 1.22 * (1 + 0.16 * (1 - v)), path = () => { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(x - at(i / 20), y - h * i / 20); for (let i = 20; i >= 0; i--) c.lineTo(x + at(i / 20), y - h * i / 20); c.quadraticCurveTo(x, y + 8, x - at(0), y); c.closePath(); };
  if (flag) pennant(c, x, y - h + 2, 20, flag);
  form(c, path, [x - w * 0.5, y - h * 0.4, x + w * 0.42, y], PLUM, { hi: 0.94, lo: 0.12, e: 4 }); c.save(); path(); c.clip(); const R = rng(seed), rows = Math.round(h / 10);
  for (let r = rows; r >= 0; r--) { const v = r / rows, Y = y - h * v + 4 * (1 - v), W2 = at(v), n = Math.max(2, Math.round(W2 / 4.6)); for (let i = -n; i <= n; i++) { const u = (i + (r % 2) * 0.5) / n, X = x + Math.sin(u * 1.35) / Math.sin(1.35) * W2, l = 0.82 - 0.42 * (u * 0.5 + 0.5) - 0.12 * Math.max(0, -u - 0.6) + (R() - 0.5) * 0.12, s = 6 * Math.cos(u * 1.2) + 1.4, d = Y + 3 * Math.cos(u * 1.5);
    c.fillStyle = css(PLUM(0.03), 0.3); c.beginPath(); c.ellipse(X + 0.6, d + 1.4, s, 6.6, 0, 0, Math.PI); c.fill(); c.fillStyle = lg(c, 0, d - 4, 0, d + 6, [[0, css(PLUM(clamp(l - 0.14)))], [1, css(PLUM(clamp(l + 0.12)))]]); c.beginPath(); c.moveTo(X - s, d - 8); c.lineTo(X + s, d - 8); c.lineTo(X + s, d); c.quadraticCurveTo(X + s * 0.8, d + 6, X, d + 6.4); c.quadraticCurveTo(X - s * 0.8, d + 6, X - s, d); c.closePath(); c.fill(); } }
  c.fillStyle = lg(c, x - w * 0.5, 0, x + w * 0.5, 0, [[0, css(PLUM(1), 0.22)], [0.32, css(PLUM(1), 0.1)], [0.6, css(PLUM(0), 0)], [1, css(PLUM(0), 0.5)]]); c.fillRect(x - w, y - h, w * 2, h + 12); c.restore();
  form(c, () => { c.beginPath(); c.moveTo(x - at(0) - 2, y - 3); c.quadraticCurveTo(x, y + 6, x + at(0) + 2, y - 3); c.lineTo(x + at(0) + 1, y + 3); c.quadraticCurveTo(x, y + 12, x - at(0) - 1, y + 3); c.closePath(); }, [x - w / 2, y - 4, x + w / 2, y + 9], AMBER, { hi: 0.96, lo: 0.3, e: 1.6 }); ball(c, x, y - h - 1, 4.6);
}
function pennant(c, x, y, h, side) {
  form(c, rr(c, x - 1.2, y - h, 2.4, h + 2, 1), [x - 2, y - h, x + 2, y], AMBER, { e: 0.8 }); const p = () => { c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + side * 10, y - h - 5, x + side * 17, y - h + 6, x + side * 30, y - h + 1); c.bezierCurveTo(x + side * 24, y - h + 8, x + side * 14, y - h + 17, x, y - h + 14); c.closePath(); };
  form(c, p, [x, y - h - 4, x + side * 20, y - h + 16], PLUM, { hi: 0.86, lo: 0.34, e: 1.6 }); ball(c, x, y - h - 1, 2.4);
}
/** หอกลมก่อหิน + หลังคากรวย */
function turret(c, x, w, h, seed, { roof = 74, flag = 0, lamp = 0 } = {}) {
  const R = rng(seed), rows = Math.round(h / 17), rh = h / rows, shade = (u) => 0.62 - 0.32 * u - 0.14 * u * u - 0.12 * Math.max(0, -u - 0.72) * 3;
  form(c, rr(c, x - w / 2, -h, w, h + 2, 2), [x - w / 2, -h, x + w / 2, 0], ramp([[0, '#5A3E66'], [1, '#B48FA6']]), { hi: 0.8, lo: 0.1, e: 2 });
  for (let r = 0; r < rows; r++) { const y1 = -r * rh, y0 = y1 - rh, off = r % 2 ? 0.5 : 0; let a = -1; for (let i = 0; i <= 3; i++) { const b = Math.min(1, -1 + 2 * (i + 1 - off) / 3); if (b <= a) continue; const X0 = x + Math.sin(a * 1.42) / Math.sin(1.42) * w / 2, X1 = x + Math.sin(b * 1.42) / Math.sin(1.42) * w / 2, m = (a + b) / 2; if (X1 - X0 > 3) slab(c, box(X0 + 0.5, y0 + 0.6, X1 - 0.5, y1 - 0.4), seed * 31 + r * 7 + i, { k: 0.05, r: 3, crack: 0.1, tex: 0.7, lit: (shade(m) + (R() - 0.5) * 0.1 - 0.56) * 0.9 }); a = b; } }
  slab(c, box(x - w * 0.6, -h - 12, x + w * 0.6, -h + 3, 1), seed + 901, { k: 0.04, r: 3, crack: 0.1, tex: 0.6, lit: 0.08 }); c.fillStyle = lg(c, 0, -h + 3, 0, -h + 24, [[0, 'rgba(58,30,74,.5)'], [1, 'rgba(58,30,74,0)']]); c.fillRect(x - w / 2, -h + 3, w, 21);
  if (lamp) { const y = -lamp, ww = 8.5; glow(c, x, y - 8, 26, 28, '#FFB95A', 0.55); const win = (i) => () => { c.beginPath(); c.moveTo(x - ww + i, y + 8 - i); c.lineTo(x - ww + i, y - 8); c.arc(x, y - 8, ww - i, Math.PI, 0); c.lineTo(x + ww - i, y + 8 - i); c.closePath(); }; form(c, win(-3), [x - 11, y - 20, x + 11, y + 10], ramp([[0, '#4A2F5A'], [1, '#E9CBCB']]), { hi: 0.9, lo: 0.3, e: 1.4 }); win(0)(); c.fillStyle = lg(c, 0, y - 16, 0, y + 8, [[0, '#FFF6CF'], [0.5, '#FFD77E'], [1, '#F29A48']]); c.fill(); c.strokeStyle = 'rgba(96,48,70,.85)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y - 17); c.lineTo(x, y + 8); c.moveTo(x - ww, y - 4); c.lineTo(x + ww, y - 4); c.stroke(); }
  c.fillStyle = lg(c, 0, -h - 12, 0, -h, [[0, 'rgba(50,24,70,.55)'], [1, 'rgba(50,24,70,0)']]); c.fillRect(x - w * 0.6, -h - 12, w * 1.2, 12); cone(c, x, -h - 12, w * 1.36, roof, seed + 5, { flag });
}
const art = {
  fort(c, { door: { r, y } }) {
    const o = { k: 0.05 }, top = -154;
    shrubs(c, [[-136, 2, 72, 42, 1], [136, 2, 72, 42, 2]], 0.18); turret(c, -98, 54, 150, 21, { roof: 80, flag: -1, lamp: 92 }); turret(c, 98, 54, 150, 22, { roof: 80, flag: 1, lamp: 92 });
    // กำแพงกลางก่อหินเป็นแถว
    c.fillStyle = lg(c, 0, top, 0, 0, [[0, '#9A7590'], [1, '#5E4266']]); c.fillRect(-72, top, 144, 156); const R = rng(71); for (let q = 0; q < 9; q++) for (let x = -72 - (q % 2) * 15; x < 72;) { const w = 25 + R() * 13, a = Math.max(-72, x), b = Math.min(72, x + w); if (b - a > 6) slab(c, box(a + 0.5, top + q * 17.4 + 0.5, b - 0.5, top + (q + 1) * 17.4 - 0.4), 500 + q * 31 + Math.round(x), { ...o, r: 3.4, crack: 0.12, tex: 0.7, lit: 0.04 - 0.1 * (x + 72) / 144 + (R() - 0.5) * 0.08 }); x += w; }
    c.fillStyle = lg(c, 0, top, 0, top + 30, [[0, 'rgba(58,30,74,.42)'], [1, 'rgba(58,30,74,0)']]); c.fillRect(-72, top, 144, 30);
    slab(c, box(-78, top - 10, 78, top + 4), 610, { ...o, r: 3, crack: 0, lit: 0.08 }); for (let i = 0; i < 5; i++) slab(c, box(-74 + i * 31.4, top - 28, -52 + i * 31.4, top - 8, 1), 620 + i, { ...o, r: 3.4, crack: 0.14, lit: 0.1 - 0.02 * i });
    // ซุ้มประตู + ป้ายตรากล้วยบนยอดซุ้ม มีเขากล้วยสองข้าง
    arch(c, r + 7, y)(); c.fillStyle = lg(c, 0, y - r, 0, 0, [[0, '#6A478E'], [1, '#3F2A64']]); c.fill(); c.clearRect(-r - 9, 0, r * 2 + 18, 6); for (const g of [-1, 1]) for (let i = 0; i < 4; i++) slab(c, box(g * (r + 7) - 8, y + 2 - i * y / 4 - y * 0 - 0.4, g * (r + 7) + 8, y + 2 - (i + 1) * y / 4 - 0.8), 640 + i + g * 9, { ...o, r: 3, lit: 0.1, crack: 0.16 }); voussoirs(c, 0, y, r + 1, 17, Math.PI, 0, 9, 660, { ...o, lit: 0.12 });
    for (const g of [-1, 1]) hornBanana(c, g * 33, -154, 0.5, g, AMBER); slab(c, [[-27, -176], [27, -176], [34, -122], [-34, -122]], 680, { ...o, r: 7, lit: 0.12, crack: 0 }); carve(c, 0, -149, 18, { glowing: 0.5 });
    drape(c, () => top - 9, 26, 72, 20, 691, { k: 0.04 }); drape(c, () => top - 9, -74, -44, 15, 692, { k: 0.04 }); drape(c, () => -162, -126, -92, 18, 693, { k: 0.04 }); hangs(c, -78, -140, 84, 31, 4, 0.06, 11); hangs(c, 122, -146, 74, 32, 4, 0.06, 11);
    for (const g of [-1, 1]) { boulder(c, g * 132, 3, 40, 22, 700 + g); crystal(c, g * 80, 3, 11, 30, g * 0.1, { tone: VIOLET }); crystal(c, g * 90, 3, 9, 20, g * 0.36, { tone: VIOLET }); crystal(c, g * 71, 3, 7, 15, g * -0.24, { tone: GOLD }); shoots(c, g * 110, 3, 30, 710 + g, { n: 6 }); edge(c, g < 0 ? -168 : r + 14, g < 0 ? -r - 14 : 168, 4, 14, 9, 720 + g, 0.05); }
    c.globalCompositeOperation = 'destination-out'; arch(c, r, y)(); c.fill(); c.globalCompositeOperation = 'source-over';
  },
  leaves(c, { door: { r, y } }) {
    c.save(); arch(c, r, y)(); c.clip(); c.fillStyle = css(PLANK(0.2)); c.fillRect(-r, y - r, r * 2, r - y + 4); const n = 8, w = r * 2 / n;
    for (let i = 0; i < n; i++) { const x = -r + i * w; form(c, rr(c, x + 0.4, y - r - 4, w - 0.8, r - y + 12, 1.6), [x, 0, x + w, 0], PLANK, { hi: 0.78 - (i % 4) * 0.04, lo: 0.4, e: 1.4 }); const R = rng(90 + i); c.strokeStyle = css(PLANK(0.08), 0.32); c.lineWidth = 0.8; for (let j = 0; j < 3; j++) { const X = x + 2 + R() * (w - 4), Y = mix(y - r * 0.4, -30, R()); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 1.4, Y + 12, X, Y + 24); c.stroke(); } }
    for (const Y of [y + 4, -24]) { form(c, rr(c, -r - 2, Y - 5, r * 2 + 4, 9, 2), [0, Y - 5, 0, Y + 5], AMBER, { hi: 0.88, lo: 0.3, e: 1.6 }); for (let i = 0; i < n; i++) ball(c, -r + (i + 0.5) * w, Y - 0.6, 1.9); }
    c.strokeStyle = css(AMBER(0.5)); c.lineWidth = 5; arch(c, r, y, 1)(); c.stroke(); c.strokeStyle = css(AMBER(0.9), 0.8); c.lineWidth = 1.5; arch(c, r, y, 2)(); c.stroke();
    c.fillStyle = css(PLANK(0), 0.75); c.fillRect(-0.9, y - r, 1.8, r - y + 4); c.restore(); for (const g of [-1, 1]) { c.strokeStyle = css(AMBER(0.3)); c.lineWidth = 4; c.beginPath(); c.arc(g * 9, -46, 5.6, 0, TAU); c.stroke(); c.strokeStyle = css(AMBER(0.82)); c.lineWidth = 2.2; c.stroke(); ball(c, g * 9, -52, 2.8); }
  },
  box(c) {
    const W2 = 45, top = -122; shrubs(c, [[-54, 2, 40, 24, 5], [56, 2, 40, 24, 6]], 0.16); glow(c, 0, 1, 66, 8, '#3A1E4A', 0.5);
    form(c, rr(c, -W2, top, W2 * 2, -top, 3), [0, top, 0, 0], PLANK, { hi: 0.3, lo: 0.06, e: 4 }); c.save(); rr(c, -W2, top, W2 * 2, -top, 3)(); c.clip(); for (let i = -5; i < 6; i++) { c.fillStyle = css(PLANK(0.4), 0.28); c.fillRect(i * 11, top, 1, -top); } glow(c, 0, -78, 42, 52, '#FFB95A', 0.38); c.restore();
    // เสาลายเฉียงม่วงทอง
    for (const g of [-1, 1]) { const x = g * W2, p = rr(c, x - 8, top - 2, 16, -top + 2, 3); form(c, p, [x - 8, 0, x + 8, 0], AMBER, { hi: 0.92, lo: 0.42, e: 2 }); c.save(); p(); c.clip(); for (let i = -1; i < 9; i++) { const Y = top + i * 18 + (g > 0 ? 0 : 9); c.beginPath(); c.moveTo(x - 10, Y); c.lineTo(x + 10, Y - g * 9); c.lineTo(x + 10, Y - g * 9 + 9); c.lineTo(x - 10, Y + 9); c.closePath(); c.fillStyle = lg(c, x - 8, 0, x + 8, 0, [[0, css(PLUM(0.78))], [0.4, css(PLUM(0.6))], [1, css(PLUM(0.24))]]); c.fill(); } c.fillStyle = lg(c, x - 8, 0, x + 8, 0, [[0, 'rgba(255,250,226,.28)'], [0.4, 'rgba(255,250,226,0)'], [1, 'rgba(44,16,70,.34)']]); c.fillRect(x - 8, top - 4, 16, -top + 8); c.fillStyle = lg(c, 0, top, 0, top + 20, [[0, 'rgba(44,16,70,.5)'], [1, 'rgba(44,16,70,0)']]); c.fillRect(x - 8, top, 16, 20); c.restore(); form(c, rr(c, x - 11, -10, 22, 12, 3), [x - 10, -10, x + 10, 2], AMBER, { hi: 0.86, lo: 0.3, e: 1.8 }); }
    // คานหน้า ป้ายตรากล้วย หลังคา
    form(c, rr(c, -W2 - 10, top - 10, W2 * 2 + 20, 14, 4), [0, top - 10, 0, top + 4], PLUM, { hi: 0.82, lo: 0.3, e: 2 }); cone(c, 0, top - 8, 112, 58, 55); c.save(); c.translate(0, top - 2); form(c, () => { c.beginPath(); c.moveTo(-15, -11); c.quadraticCurveTo(0, -16, 15, -11); c.quadraticCurveTo(16, 6, 0, 14); c.quadraticCurveTo(-16, 6, -15, -11); c.closePath(); }, [-14, -12, 14, 12], AMBER, { hi: 1, lo: 0.34, e: 2 }); c.save(); c.rotate(0.72); hornBanana(c, -2, 6, 0.17, 1, PLUM); c.restore(); c.restore();
    edge(c, -66, 66, 4, 11, 8, 730, 0.05);
  },
};
export function paintPost() { const L = Object.entries(KEEP.list), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), KEEP.Q); for (const [k, m] of L) { const s = sheet(m.w, m.h, KEEP.Q); s.translate(m.w / 2, m.h - m.low); art[k](s, KEEP); c.drawImage(s.canvas, m.x, m.y, m.w, m.h); s.canvas.width = 0; } return c.canvas; }
