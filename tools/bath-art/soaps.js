// tools/bath-art/soaps.js — สบู่ 5 กลิ่น: ก้อน · กล่องหูแมว (ฝา/ตัว/โบว์) · ขวดปั๊ม — วาดใหม่จากภาพตัวอย่างของใช้ของผู้ใช้ (17 ธ.ค. 2026)
// สี/กลิ่น = SCENTS ใน src/soaps.js (เพิ่มกลิ่นใหม่ต้องเพิ่มลายใน MOTIF ด้วย) · ขนาดต้องตรงกับ ART ใน src/town/bath/art.js
import { THEMES } from '../level-bg/paint.js';
import { cvs, soft } from '../feed-art/items.js';
import { SCENTS } from '../../src/soaps.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, P, rr, el, vol, paw, heart } = K;
const WHITE = '#FFFFFF';
const leaf = (c, x, y, s, r, col = '#8CCB7A') => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); vol(c, P((p) => { p.moveTo(0, 0); p.quadraticCurveTo(10, -16, 30, -12); p.quadraticCurveTo(26, 8, 0, 0); }), [0, -16, 30, 18], col, { b: 3, dark: '#3E8A4E', lo: 0.4 }); c.restore(); };

// ── ลายประจำกลิ่น (กึ่งกลาง 0,0 · สูงราว 70) ──
const MOTIF = {
  rose(c) {
    leaf(c, 12, 20, 1.05, 0.5); leaf(c, -12, 20, 1.05, Math.PI - 0.5 + Math.PI * 0); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5, x = Math.cos(a) * 15, y = Math.sin(a) * 14 - 4; vol(c, el(x, y, 18, 17), [x - 18, y - 17, 36, 34], '#FF8FAD', { b: 5, dark: '#C93A62', lo: 0.45 }); }
    vol(c, el(0, -4, 17, 16), [-17, -20, 34, 32], '#FF7A9D', { b: 4, dark: '#C02F59', lo: 0.4 }); c.strokeStyle = '#C93A62'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.36, q = 1 + i * 0.5; c.lineTo(Math.cos(a) * q, -4 + Math.sin(a) * q * 0.94); } c.stroke();
  },
  lav(c) {
    c.strokeStyle = '#79B56C'; c.lineWidth = 4; c.lineCap = 'round'; for (const [x, r] of [[-15, -0.28], [15, 0.28], [0, 0]]) { c.save(); c.translate(x * 0.3, 32); c.rotate(r); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -30); c.stroke(); for (let k = 0; k < 5; k++) { const y = -24 - k * 9.5, q = 7.4 - k * 0.9; for (const s of k < 4 ? [-1, 1] : [0]) vol(c, el(s * q * 0.72, y, q * 0.82, q), [s * q * 0.72 - q, y - q, q * 2, q * 2], k % 2 ? '#B79AF2' : '#A283EA', { b: 2.5, dark: '#5F3BB0', lo: 0.4 }); } c.restore(); }
  },
  sea(c) {
    vol(c, P((p) => { p.moveTo(-10, 30); p.lineTo(10, 30); p.quadraticCurveTo(16, 24, 12, 20); p.bezierCurveTo(50, 2, 42, -22, 30, -24); p.quadraticCurveTo(24, -38, 12, -32); p.quadraticCurveTo(0, -44, -12, -32); p.quadraticCurveTo(-24, -38, -30, -24); p.bezierCurveTo(-42, -22, -50, 2, -12, 20); p.quadraticCurveTo(-16, 24, -10, 30); }), [-38, -38, 76, 68], '#FFC7D6', { b: 7, dark: '#E27B9C', lo: 0.42 });
    c.strokeStyle = 'rgba(226,120,152,.65)'; c.lineWidth = 3; c.lineCap = 'round'; for (const a of [-0.62, -0.3, 0, 0.3, 0.62]) { c.beginPath(); c.moveTo(Math.sin(a) * 8, 18); c.lineTo(Math.sin(a) * 46, 18 - Math.cos(a) * 46); c.stroke(); }
    vol(c, el(0, 16, 8, 8), [-8, 8, 16, 16], '#FFFDFB', { b: 3, dark: '#8AA6D8' });
  },
  peach(c) { c.rotate(0.2);
    leaf(c, 4, -24, 1.1, 0.1); leaf(c, -2, -24, 0.95, Math.PI + 0.5); const b = P((p) => { p.moveTo(0, -20); p.bezierCurveTo(18, -36, 42, -20, 34, 8); p.bezierCurveTo(28, 26, 12, 32, 0, 36); p.bezierCurveTo(-12, 32, -28, 26, -34, 8); p.bezierCurveTo(-42, -20, -18, -36, 0, -20); }); vol(c, b, [-36, -30, 72, 66], '#FFC08F', { b: 8, dark: '#E5663F', lo: 0.42 });
    c.save(); c.clip(b); soft(c, 8, 0.6, '#FF7F7A', (g) => { g.beginPath(); g.ellipse(20, 12, 22, 24, 0, 0, TAU); g.fill(); }); c.restore(); c.strokeStyle = 'rgba(214,92,64,.7)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(-15, -6, -14, 10); c.stroke();
  },
  apple(c) {
    c.strokeStyle = '#9A6A42'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(0, -30, 6, -36); c.stroke(); leaf(c, 4, -26, 1, 0.05);
    vol(c, P((p) => { p.moveTo(0, -18); p.bezierCurveTo(14, -30, 40, -24, 36, 4); p.bezierCurveTo(34, 26, 18, 38, 0, 32); p.bezierCurveTo(-18, 38, -34, 26, -36, 4); p.bezierCurveTo(-40, -24, -14, -30, 0, -18); }), [-36, -26, 72, 62], '#A9E085', { b: 8, dark: '#4E9A3C', lo: 0.42 }); soft(c, 2, 0.8, WHITE, (g) => { g.beginPath(); g.ellipse(-18, -8, 6, 10, 0.4, 0, TAU); g.fill(); });
  },
};
export const motif = (c, id, x, y, s = 1, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); MOTIF[id](c); c.restore(); };

// ══ สบู่ก้อน ══ 320×240 · กลาง (160,116) เอียงนิดแบบภาพตัวอย่าง
export function bars() {
  return SCENTS.map(({ id, c: [lt, mid, dk] }) => {
    const [cv, c] = cvs(320, 240), w = 244, h = 148;
    c.save(); c.translate(160, 112); c.rotate(-0.13);
    const slab = (d) => rr(-w / 2, -h / 2 + d, w, h, 58);
    vol(c, P((p) => { p.addPath(slab(30)); p.addPath(slab(15)); p.rect(-w / 2, 0, w, 30); }), [-w / 2, -h / 2 + 10, w, h + 22], mix(mid, dk, 0.4), { b: 12, dark: dk, lo: 0.55 });   // ความหนา
    vol(c, slab(0), [-w / 2, -h / 2, w, h], mid, { b: 15, dark: dk, lo: 0.34, hi: 0.75 });
    soft(c, 5, 0.9, lt, (g) => { g.lineWidth = 9; g.beginPath(); g.roundRect(-w / 2 + 14, -h / 2 + 11, w - 28, h - 24, 47); g.stroke(); });   // ขอบมนรับแสง
    const dent = el(0, 2, 84, 46);   // ร่องวงรีกลางก้อน
    c.save(); c.fillStyle = vgrad(c, -46, 50, [[0, mix(mid, dk, 0.55)], [0.5, mix(mid, dk, 0.1)], [1, lt]]); c.fill(dent); c.clip(dent); soft(c, 9, 0.5, dk, (g) => { g.lineWidth = 15; g.beginPath(); g.ellipse(0, 0, 88, 50, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }); c.restore();
    soft(c, 2, 0.85, WHITE, (g) => { g.lineWidth = 4; g.beginPath(); g.ellipse(0, 3, 86, 48, 0, 0.25, Math.PI - 0.25); g.stroke(); });
    c.save(); c.scale(1, 0.86); soft(c, 2, 0.7, dk, (g) => paw(g, 0, 0, 3.5, dk, 0.9)); paw(c, 0, 4, 3.5, lt, 0.95); c.restore();   // อุ้งเท้าปั๊มจม
    soft(c, 3, 0.95, WHITE, (g) => { g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(-98, -28); g.quadraticCurveTo(-90, -54, -58, -58); g.stroke(); g.beginPath(); g.arc(-36, -59, 5, 0, TAU); g.fill(); });
    c.restore(); void id; return cv;
  });
}

// ══ กล่องสบู่หูแมว ══ ตัวกล่อง 340×250 · ฝา 360×190 · ปากกล่อง y=34 (ตัว) ตรงกับก้นฝา y=164
const BW = 268;
const carton = (c, id, [lt, mid, dk]) => {
  const x = 170 - BW / 2;
  soft(c, 10, 0.32, '#6A4AA6', (g) => { g.beginPath(); g.ellipse(170, 232, 132, 12, 0, 0, TAU); g.fill(); });
  return { x, lt, mid, dk, id };
};
export function boxes() {   // [หลัง (ในกล่อง), หน้า] ต่อกลิ่น
  return SCENTS.flatMap(({ id, name, c: col }) => {
    const [A, a] = cvs(340, 250), [B, b] = cvs(340, 250), q = carton(a, id, col), { x, lt, mid, dk } = q;
    vol(a, P((p) => { p.moveTo(x + 14, 12); p.lineTo(x + BW - 14, 12); p.lineTo(x + BW, 60); p.lineTo(x, 60); p.closePath(); }), [x, 12, BW, 50], mix(mid, dk, 0.55), { b: 6, dark: dk });
    a.fillStyle = rgba(WHITE, 0.5); a.fillRect(x + 22, 20, BW - 44, 34);
    const f = rr(x, 34, BW, 198, 20); vol(b, f, [x, 34, BW, 198], lt, { b: 14, dark: dk, lo: 0.4 });
    b.save(); b.clip(f); b.fillStyle = rgba(WHITE, 0.4); for (let i = -2; i < 12; i++) { b.beginPath(); b.moveTo(x + i * 38, 34); b.lineTo(x + i * 38 + 17, 34); b.lineTo(x + i * 38 - 23, 234); b.lineTo(x + i * 38 - 40, 234); b.fill(); }
    soft(b, 9, 0.4, dk, (g) => { g.fillRect(x, 28, BW, 12); }); b.restore();
    const lb = rr(170 - 98, 62, 196, 150, 60); soft(b, 5, 0.3, dk, (g) => { g.translate(0, 5); g.fill(lb); }); vol(b, lb, [72, 62, 196, 150], '#FFFDF9', { b: 6, dark: dk, lo: 0.2 });
    b.save(); b.strokeStyle = rgba(mid, 0.9); b.lineWidth = 3; b.setLineDash([8, 7]); b.beginPath(); b.roundRect(80, 70, 180, 134, 52); b.stroke(); b.restore();
    motif(b, id, 170, 116, 0.92);
    b.fillStyle = mix(dk, '#5A2A7A', 0.3); b.font = '700 26px Mali'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(name, 170, 181);
    return [A, B];
  });
}
export function lids() {
  return SCENTS.map(({ c: [lt, mid, dk] }) => {
    const [cv, c] = cvs(360, 190), w = BW + 30, x = 180 - w / 2;
    for (const s of [-1, 1]) { const ex = 180 + s * 92;
      vol(c, P((p) => { p.moveTo(ex - s * 44, 92); p.lineTo(ex + s * 4, 26); p.quadraticCurveTo(ex + s * 14, 14, ex + s * 24, 26); p.quadraticCurveTo(ex + s * 42, 56, ex + s * 46, 92); p.closePath(); }), [ex - 46, 18, 92, 76], mid, { b: 9, dark: dk, lo: 0.4 });
      vol(c, P((p) => { p.moveTo(ex - s * 18, 88); p.lineTo(ex + s * 9, 48); p.quadraticCurveTo(ex + s * 15, 41, ex + s * 20, 49); p.quadraticCurveTo(ex + s * 30, 68, ex + s * 31, 88); p.closePath(); }), [ex - 30, 42, 62, 48], '#FFC3D8', { b: 5 }); }
    vol(c, rr(x, 78, w, 86, 24), [x, 78, w, 86], mid, { b: 14, dark: dk, lo: 0.42, hi: 0.65 });
    for (const s of [-1, 1]) { c.strokeStyle = '#6A3A55'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(180 + s * 88, 118, 12, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); soft(c, 4, 0.75, '#FF8FB0', (g) => { g.beginPath(); g.ellipse(180 + s * 112, 138, 13, 7, 0, 0, TAU); g.fill(); }); }   // หน้าแมวหลับบนฝา
    soft(c, 3, 0.85, WHITE, (g) => { g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 22, 96); g.lineTo(x + 66, 90); g.stroke(); }); void lt;
    return cv;
  });
}
/** โบว์บนฝากล่อง: [แถบริบบิ้นพาดฝา 60×96, โบว์ 230×150 กลางโบว์ (115,70)] */
export function bow() {
  const [A, a] = cvs(60, 96), [B, b] = cvs(230, 150);
  vol(a, rr(10, 2, 40, 90, 6), [10, 2, 40, 90], '#FFF4FA', { b: 6, dark: '#C58AC8', lo: 0.35 }); a.fillStyle = 'rgba(255,140,186,.55)'; a.fillRect(17, 2, 4, 90); a.fillRect(39, 2, 4, 90);
  for (const s of [-1, 1]) { vol(b, P((p) => { p.moveTo(115 + s * 10, 72); p.quadraticCurveTo(115 + s * 46, 104, 115 + s * 60, 140); p.lineTo(115 + s * 36, 130); p.lineTo(115 + s * 24, 146); p.quadraticCurveTo(115 + s * 14, 110, 115, 80); p.closePath(); }), [115 + s * 34 - 32, 70, 64, 78], '#FFD3E6', { b: 6, dark: '#E0608F' });
    vol(b, P((p) => { p.moveTo(115, 66); p.bezierCurveTo(115 + s * 30, 10, 115 + s * 96, 2, 115 + s * 102, 46); p.bezierCurveTo(115 + s * 106, 92, 115 + s * 40, 98, 115, 74); p.closePath(); }), [115 + s * 52 - 52, 12, 104, 82], '#FFB3D2', { b: 11, dark: '#E0608F', lo: 0.45 });
    soft(b, 3, 0.45, '#D6487F', (g) => { g.beginPath(); g.ellipse(115 + s * 44, 56, 22, 9, s * -0.3, 0, TAU); g.fill(); }); }
  vol(b, rr(92, 46, 46, 46, 18), [92, 46, 46, 46], '#FF9CC4', { b: 8, dark: '#D6487F' }); paw(b, 115, 70, 1.1, WHITE, 0.95);
  return [A, B];
}
/** กล่องปิดผูกโบว์ (ภาพในกระเป๋า) 360×400 */
export function boxed() {
  const bx = boxes(), ld = lids(), [rb, bw] = bow();
  return SCENTS.map((_, i) => { const [cv, c] = cvs(360, 400); c.drawImage(bx[i * 2], 10, 144); c.drawImage(bx[i * 2 + 1], 10, 144); c.drawImage(ld[i], 0, 14); c.drawImage(rb, 150, 90); c.drawImage(bw, 180 - 92, 54, 184, 120); return cv; });
}

// ══ ขวดปั๊ม ══ ตัวขวด 280×380 · ปากขวด (140,70) · หัวปั๊ม 250×190 จุดเสียบ (150,186) · หัวฉีดชี้ซ้าย ปลาย (24,62)
export function bottles() {
  return SCENTS.map(({ id, name, c: [lt, mid, dk] }) => {
    const [cv, c] = cvs(280, 380), X = 140, r = rng(6);
    soft(c, 10, 0.3, '#6A4AA6', (g) => { g.beginPath(); g.ellipse(X, 362, 98, 11, 0, 0, TAU); g.fill(); });
    for (const s of [-1, 1]) {   // หูแมวบนไหล่ขวด
      vol(c, P((p) => { p.moveTo(X + s * 46, 112); p.lineTo(X + s * 78, 66); p.quadraticCurveTo(X + s * 88, 54, X + s * 96, 68); p.quadraticCurveTo(X + s * 110, 98, X + s * 110, 140); p.closePath(); }), [X + s * 78 - 34, 58, 68, 80], mid, { b: 8, dark: dk, lo: 0.4 });
      vol(c, P((p) => { p.moveTo(X + s * 64, 108); p.lineTo(X + s * 82, 84); p.quadraticCurveTo(X + s * 88, 77, X + s * 92, 86); p.quadraticCurveTo(X + s * 100, 104, X + s * 100, 122); p.closePath(); }), [X + s * 82 - 20, 78, 40, 46], '#FFC3D8', { b: 4 }); }
    const body = P((p) => { p.moveTo(X - 50, 92); p.lineTo(X + 50, 92); p.bezierCurveTo(X + 108, 96, X + 118, 138, X + 118, 190); p.lineTo(X + 114, 312); p.quadraticCurveTo(X + 110, 358, X + 68, 360); p.lineTo(X - 68, 360); p.quadraticCurveTo(X - 110, 358, X - 114, 312); p.lineTo(X - 118, 190); p.bezierCurveTo(X - 118, 138, X - 108, 96, X - 50, 92); p.closePath(); });
    vol(c, body, [X - 118, 92, 236, 268], mid, { b: 18, dark: dk, lo: 0.5, hi: 0.6 });
    c.save(); c.clip(body); soft(c, 16, 0.7, lt, (g) => { g.beginPath(); g.ellipse(X - 10, 150, 74, 44, 0, 0, TAU); g.fill(); });
    vol(c, P((p) => { p.moveTo(0, 318); p.quadraticCurveTo(X, 334, 280, 318); p.lineTo(280, 380); p.lineTo(0, 380); p.closePath(); }), [X - 118, 318, 236, 44], '#D9C7FA', { b: 7, dark: '#8A67CC', lo: 0.4 });   // แถบม่วงอ่อนที่ก้นขวด (ตามภาพตัวอย่าง)
    for (let i = 0; i < 13; i++) { const x = 34 + r() * 212, y = 112 + r() * 190, q = 3 + r() * 6; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); }
    c.restore();
    const lb = rr(X - 78, 156, 156, 142, 56); soft(c, 5, 0.32, dk, (g) => { g.translate(0, 5); g.fill(lb); }); vol(c, lb, [X - 78, 156, 156, 142], '#FFFDFA', { b: 6, dark: dk, lo: 0.2 }); motif(c, id, X, 208, 0.9);
    c.fillStyle = mix(dk, '#5A2A7A', 0.3); c.font = `700 ${name.length > 9 ? 20 : 24}px Mali`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, X, 268);
    soft(c, 4, 0.9, WHITE, (g) => { g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 99, 170); g.quadraticCurveTo(X - 101, 230, X - 97, 282); g.stroke(); g.beginPath(); g.arc(X - 95, 304, 6, 0, TAU); g.fill(); });
    vol(c, rr(X - 46, 62, 92, 42, 13), [X - 46, 62, 92, 42], '#FF9CC2', { b: 8, dark: '#CC4F84', lo: 0.45 });   // คอขวด
    c.fillStyle = 'rgba(204,79,132,.3)'; for (let k = -3; k <= 3; k++) c.fillRect(X + k * 12 - 1.5, 70, 3, 28);
    return cv;
  });
}
export function pump() {
  const [cv, c] = cvs(250, 190);
  vol(c, rr(136, 88, 28, 100, 8), [136, 88, 28, 100], '#FFF4FA', { b: 6, dark: '#B77AC4' });
  vol(c, P((p) => { p.moveTo(118, 44); p.bezierCurveTo(70, 34, 22, 36, 12, 58); p.quadraticCurveTo(8, 72, 18, 76); p.lineTo(38, 74); p.quadraticCurveTo(42, 64, 60, 66); p.quadraticCurveTo(96, 68, 118, 84); p.closePath(); }), [10, 36, 110, 48], '#FFB3D2', { b: 8, dark: '#CC4F84', lo: 0.45 });   // หัวฉีด
  vol(c, P((p) => { p.moveTo(96, 44); p.bezierCurveTo(96, 10, 130, 8, 150, 8); p.bezierCurveTo(172, 8, 206, 10, 206, 44); p.bezierCurveTo(208, 84, 190, 100, 150, 100); p.bezierCurveTo(110, 100, 94, 84, 96, 44); }), [94, 8, 114, 92], '#FF9CC2', { b: 13, dark: '#CC4F84', lo: 0.45, hi: 0.7 });
  c.save(); c.translate(150, 34); c.scale(1, 0.6); paw(c, 0, 0, 2.4, WHITE, 0.9); c.restore();
  soft(c, 3, 0.9, WHITE, (g) => { g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(110, 50); g.quadraticCurveTo(110, 28, 128, 22); g.stroke(); });
  return cv;
}
/** ขวดเต็ม ๆ (ภาพในกระเป๋า) 300×500 */
export function bottled() { const b = bottles(), p = pump(); return b.map((q) => { const [cv, c] = cvs(300, 500); c.drawImage(p, 0, 38); c.drawImage(q, 10, 116); return cv; }); }
void heart;
