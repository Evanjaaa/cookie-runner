// tools/play-art/backdrop.js — ฉากฟ้าเมฆลอยของหน้าเวลาเล่น (หน้าแรก + หน้าเข้าเกม)
// ผู้ใช้ 18 ธ.ค. 2026 รอบ 2: "อยากให้ฉากหลังเคลื่อนไหวเบา ๆ ฟีลเหมือนเราเป็นก้อนเมฆลอยบนฟ้า ค่อย ๆ เคลื่อนตัว ฉากวนซ้ำได้"
//   skies()   ฟ้านิ่ง 4 ภาพ [hub, peek, melody, claw] — สีประจำหน้า + ลำแสง + ลายจาง + โบเก้ (วาง background-size: cover)
//   clouds()  ชั้นโปร่ง 4 ชั้น [far, park, mid, near] กว้าง W (2400) ต่อซ้ายขวาไม่มีรอย — play.css เลื่อนวนช้า ๆ คนละความเร็ว (.pl-sky)
//             park = สวนสนุกบนก้อนเมฆฟีล Dreamcore (park.js · รอบ 4 ผู้ใช้ขอลดเมฆ + ใส่สวนสนุก)
//             สูงเทียบฟ้า REF_H: far 900 · park 860 · mid 520 · near 360 (วางชิดขอบล่างจอ) ⚠ ถ้าเปลี่ยนต้องแก้ตัวเลขใน play.css ด้วย
import { THEMES } from '../level-bg/paint.js';
import { park } from './park.js';

const K = THEMES.room.kit;
const { W, TAU, rng, rgba, glow, cloud, cloudSea, wrap, starShape, heart, star5, paw } = K;
const WHITE = '#FFFFFF';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

/** ประกายสี่แฉกเรือง */
function sparkle(c, x, y, r, a = 1, col = WHITE) {
  c.save(); c.globalAlpha *= a;
  glow(c, x, y, r * 2.4, col, 0.55);
  c.fillStyle = col; c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y); c.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  c.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y); c.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r); c.fill();
  c.restore();
}
/** วงโบเก้ (ขอบนุ่ม ตรงกลางใส) */
function bokeh(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, rgba(col, a * 0.55)); g.addColorStop(0.72, rgba(col, a * 0.75)); g.addColorStop(0.9, rgba(col, a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
/** ลำแสงนุ่มกระจายจากจุดเดียว */
function rays(c, x, y, n, a0, step, len, col, a) {
  c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) {
    const t = a0 + i * step, bx = Math.sin(t) * len, by = Math.cos(t) * len, nx = Math.cos(t), ny = -Math.sin(t), w0 = 22, w1 = 140;
    const lg = c.createLinearGradient(x, y, x + bx, y + by); lg.addColorStop(0, rgba(col, a)); lg.addColorStop(1, rgba(col, 0));
    c.fillStyle = lg; c.beginPath(); c.moveTo(x - nx * w0, y - ny * w0); c.lineTo(x + nx * w0, y + ny * w0); c.lineTo(x + bx + nx * w1, y + by + ny * w1); c.lineTo(x + bx - nx * w1, y + by - ny * w1); c.fill();
  }
  c.restore();
}
/** โน้ตดนตรีตัวเล็ก (ลายจาง) */
function note(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.ellipse(-4, 6, 5, 4, -0.4, 0, TAU); c.fill(); c.fillRect(0, -14, 2.4, 20); c.beginPath(); c.moveTo(2.4, -14); c.quadraticCurveTo(9, -10, 8, -3); c.quadraticCurveTo(7, -8, 2.4, -8); c.fill(); c.restore(); }

// ═══════════════ ฟ้า (นิ่ง) ═══════════════
/** หน้าแรก: สองฝั่งตามแบบเดิม (ฟ้า→ม่วง | ชมพู) + ลำแสงจากหัวเรื่อง + ลายจาง */
function hubSky() {
  const W2 = 2200, H = 1120, cx = W2 / 2, [cv, c] = cvs(W2, H);
  const g = c.createLinearGradient(0, 0, W2, 0);
  for (const [k, col] of [[0, '#BCE6F6'], [0.24, '#DCE3F8'], [0.48, '#A9A6E6'], [0.4999, '#A9A6E6'], [0.5, '#F48EAE'], [0.7, '#F9BFD0'], [1, '#FFE7EE']]) g.addColorStop(k, col);
  c.fillStyle = g; c.fillRect(0, 0, W2, H);
  const v = c.createLinearGradient(0, 0, 0, H); v.addColorStop(0, rgba(WHITE, 0.34)); v.addColorStop(0.35, rgba(WHITE, 0.08)); v.addColorStop(1, rgba('#FFE9F4', 0.16));
  c.fillStyle = v; c.fillRect(0, 0, W2, H);
  rays(c, cx, 120, 9, -0.95, 0.24, 1100, '#FFF6FB', 0.2);
  glow(c, cx, 150, 560, '#FFF4FA', 0.55, 200);
  const r = rng(11);
  for (let y = 60; y < H * 0.8; y += 120) for (let x = 40 + ((y / 120) % 2) * 60; x < W2; x += 120) {
    const px = x + (r() - 0.5) * 30, py = y + (r() - 0.5) * 30, left = px < cx, a = 0.12 + r() * 0.1;
    if (Math.abs(px - cx) < 30) continue;
    if ((x / 120 + y / 120) % 2 < 1) { c.fillStyle = rgba(WHITE, a); c.fill(left ? star5(px, py, 9 + r() * 5, r()) : heart(px, py, 8 + r() * 4)); }
    else if (left) paw(c, px, py, 0.55 + r() * 0.2, WHITE, a * 0.9, (r() - 0.5) * 0.8);
    else { c.fillStyle = rgba(WHITE, a); c.beginPath(); c.arc(px, py, 4 + r() * 3, 0, TAU); c.fill(); }
  }
  const b = rng(23);
  for (let i = 0; i < 30; i++) { const x = b() * W2, y = b() * H * 0.75; bokeh(c, x, y, 14 + b() * 40, x < cx ? (b() < 0.5 ? WHITE : '#E8F6FF') : (b() < 0.5 ? WHITE : '#FFE3EE'), 0.1 + b() * 0.18); }
  const s = rng(31);
  for (let i = 0; i < 16; i++) { const x = s() * W2, y = 40 + s() * H * 0.6; if (Math.abs(x - cx) < 40) continue; sparkle(c, x, y, 7 + s() * 11, 0.5 + s() * 0.4); }
  return cv;
}
/** หน้าเข้าเกม: ฟ้าพาสเทลไล่ลงขอบฟ้า สีตามเกม + แดดนุ่ม + ลายจางของเกมนั้น */
const SKY = {
  peek: { st: [[0, '#F5B9DA'], [0.3, '#FACDE5'], [0.58, '#FFE2EF'], [0.8, '#FFEFF4'], [1, '#FFF5EE']], sun: [0.8, 0.16, '#FFF2E4'], icon: 'heart', bok: [WHITE, '#FFD3E6', '#FFF0C8'] },
  melody: { st: [[0, '#B7B6F2'], [0.3, '#CEC9F7'], [0.58, '#E6DAF8'], [0.8, '#F8E6F4'], [1, '#FFF0EE']], sun: [0.18, 0.14, '#FFF0FA'], icon: 'note', bok: [WHITE, '#DAD2FF', '#FFD9EC'] },
  claw: { st: [[0, '#A2D8F2'], [0.32, '#C6E8F8'], [0.6, '#E9E4F8'], [0.8, '#FFE8F0'], [1, '#FFF3E4']], sun: [0.82, 0.18, '#FFF6D8'], icon: 'star', bok: [WHITE, '#FFE9A8', '#D6F2FF'] },
};
function lobbySky(id) {
  const L = SKY[id], H = 1130, [cv, c] = cvs(W, H);
  const g = c.createLinearGradient(0, 0, 0, H); for (const [k, col] of L.st) g.addColorStop(k, col);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const [sx, sy, sc] = L.sun;
  glow(c, W * sx, H * sy, 900, sc, 0.7, 700); glow(c, W * sx, H * sy, 200, WHITE, 0.75);
  rays(c, W * sx, H * sy, 8, sx > 0.5 ? 0.35 : -1.25, 0.13, 1300, '#FFFFFF', 0.16);
  glow(c, W * 0.5, H * 0.12, 700, WHITE, 0.4, 260);   // ข้างหลังป้ายชื่อเกม
  const r = rng(id.length * 31 + 7);
  for (let y = 70; y < H * 0.72; y += 116) for (let x = 50 + ((y / 116) % 2) * 58; x < W; x += 116) {
    const px = x + (r() - 0.5) * 34, py = y + (r() - 0.5) * 34, a = 0.12 + r() * 0.1; c.fillStyle = rgba(WHITE, a);
    if ((x / 116 + y / 116) % 2 < 1) {
      if (L.icon === 'heart') c.fill(heart(px, py, 8 + r() * 4)); else if (L.icon === 'note') note(c, px, py, 1 + r() * 0.4); else c.fill(star5(px, py, 9 + r() * 5, r()));
    } else { c.beginPath(); c.arc(px, py, 3.5 + r() * 3, 0, TAU); c.fill(); }
  }
  for (let i = 0; i < 26; i++) bokeh(c, r() * W, r() * H * 0.78, 16 + r() * 44, L.bok[i % 3], 0.1 + r() * 0.18);
  for (let i = 0; i < 14; i++) sparkle(c, r() * W, 40 + r() * H * 0.6, 7 + r() * 11, 0.5 + r() * 0.4);
  return cv;
}
export const SKY_IDS = ['hub', 'peek', 'melody', 'claw'];
export const skies = () => [hubSky(), lobbySky('peek'), lobbySky('melody'), lobbySky('claw')];

// ═══════════════ เมฆ (เลื่อนวน) ═══════════════
// เมฆขาวเงาชมพูม่วงพาสเทล เข้ากับฟ้าทุกหน้า · แสงจากซ้ายบน
const PF = ['#C9B8EC', '#DDCEF5', '#F1E5FA', '#FFF7FC', WHITE];
const PM = ['#C8A9E6', '#DBBFF0', '#EFD8F6', '#FDEDF7', WHITE];
const PN = ['#E2A4CE', '#EFBDDC', '#F9D7EA', '#FFEEF6', WHITE];
export const CLOUD_IDS = ['far', 'park', 'mid', 'near'];
export function clouds() {
  // ไกล: ก้อนเมฆลอยเดี่ยว ๆ บนฟ้าแค่ไม่กี่ก้อน (รอบ 4 ผู้ใช้ขอลดเมฆ · เดิม 10 ก้อน)
  const [far, f] = cvs(W, 900);
  for (const [x, y, w, h, a] of [[330, 230, 360, 118, 0.78], [1060, 140, 260, 84, 0.66], [1720, 260, 400, 130, 0.8], [2260, 120, 220, 72, 0.6]]) {
    wrap(f, x, w, (g) => cloud(g, rng(x * 7 + y), 0, y, w, h, PF, { alpha: a }));
  }
  // กลาง: ทะเลเมฆแถวเดียว (ม่วงชมพู) — กลบโคนสวนสนุก
  const [mid, m] = cvs(W, 520);
  cloudSea(m, rng(57), 520, 250, 96, PM, { rows: 1, amp: 30, peaks: 0.14, sink: 0.4 });
  // ใกล้: ทะเลเมฆแถวหน้า (ชมพูขาว) + ดาวประกายบนยอดเมฆ
  const [near, n] = cvs(W, 360);
  cloudSea(n, rng(69), 360, 176, 124, PN, { rows: 1, amp: 28, sink: 0.45 });
  const s = rng(19);
  for (let i = 0; i < 12; i++) { const x = s() * W, y = 150 + s() * 100, rr = 5 + s() * 8; wrap(n, x, 20, (g) => starShape(g, 0, y, rr, ['#FFF2A8', WHITE, '#FFC1DE'][i % 3], 0.85)); }
  return [far, park(), mid, near];
}
