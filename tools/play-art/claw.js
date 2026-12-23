// tools/play-art/claw.js — ตู้คีบตุ๊กตาของเกม "คีบของให้เจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 · แบบ: ตู้คีบพาสเทลมองจากด้านหน้า อุ้งเท้า โบว์ ดาว ไม่มีชื่อเกมบนตู้)
// พู่กันชุดเดียวกับห้องเกมอื่น (ทรงอวบ ลงแสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-play-art.mjs claw
//   ห้อง + ตัวตู้ + ชั้นหน้ากระจก = claw-room.js (วาดใหม่ 23 ธ.ค.) · ไฟล์นี้เหลือของในตู้กับปุ่ม
//   items()  ภาพรวมของทุกชิ้น + ปุ่ม GRAB 2 ท่า + ก้านคันโยก (ตำแหน่งใน ATLAS)
// ⚠ ตำแหน่งทั้งหมดมาจาก src/town/play/claw-layout.js
import { THEMES } from '../level-bg/paint.js';
import { ITEMS, ATLAS, ATLAS_SIZE, FILLERS, FILL_ART } from '../../src/town/play/claw-layout.js';
import { yarnBall, yarnTail } from './hub.js';

const K = THEMES.room.kit;
const { TAU, rgba, mix, vgrad, P, rr, el, vol, paw, heart, star5 } = K;
const WHITE = '#FFFFFF';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ═══════════════ ของในตู้ (ภาพรวม) ═══════════════
// 18 ธ.ค. รอบ 7 (ผู้ใช้: "อัปเกรดวาดของที่คีบ สีชัดขึ้น มีออร่าหน่อย ๆ ให้เด่นกว่าตู้") → สีอิ่มขึ้น แสงเงาลึกขึ้น จุดแสงวิบวับ
//   ออร่าสีตามชิ้น + แสงขาวนุ่มรอบตัว (เงาฟุ้ง ไม่ใช่เส้นขอบตัด) ใส่ตอนประกอบภาพรวมใน items() · ไม่มีเงาตกพื้นในภาพ (ของกลิ้ง/หมุนในตู้)
/** ประกายสี่แฉก */
function glint(c, x, y, s, a = 0.95) {
  c.save(); c.translate(x, y); c.fillStyle = rgba(WHITE, a); c.beginPath();
  for (let i = 0; i < 8; i++) { const ang = (i * Math.PI) / 4 - Math.PI / 2, q = i % 2 ? s * 0.24 : s; c.lineTo(Math.cos(ang) * q, Math.sin(ang) * q); }
  c.closePath(); c.fill(); c.restore();
}
const shine = (c, x, y, rx, ry, rot = -0.6, a = 0.85) => { c.save(); c.filter = `blur(${Math.max(1, ry * 0.25)}px)`; c.fillStyle = rgba(WHITE, a); c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); };
function fish(c, x, y, r) {
  c.save(); c.translate(x, y); c.rotate(-0.12);
  const body = el(6, 0, r * 0.82, r * 0.58);
  const tail = P((p) => { p.moveTo(-r * 0.6, 0); p.quadraticCurveTo(-r * 0.95, -r * 0.66, -r * 1.06, -r * 0.52); p.quadraticCurveTo(-r * 0.88, 0, -r * 1.06, r * 0.52); p.quadraticCurveTo(-r * 0.95, r * 0.66, -r * 0.6, 0); });
  const fin = P((p) => { p.moveTo(-r * 0.14, -r * 0.5); p.quadraticCurveTo(r * 0.08, -r * 0.92, r * 0.38, -r * 0.52); p.closePath(); });
  vol(c, tail, [-r * 1.06, -r * 0.66, r * 0.5, r * 1.32], '#5A9BF7', { b: 5, dark: '#2650BC' });
  vol(c, fin, [-r * 0.14, -r * 0.92, r * 0.52, r * 0.42], '#6CA9FB', { b: 4, dark: '#2650BC' });
  vol(c, body, [-r * 0.76, -r * 0.58, r * 1.64, r * 1.16], '#76B4FF', { b: 7, dark: '#2C5CC8', lo: 0.42 });
  c.save(); c.clip(body);
  c.fillStyle = rgba('#EEF6FF', 0.92); c.beginPath(); c.ellipse(12, r * 0.36, r * 0.68, r * 0.27, 0, 0, TAU); c.fill();
  c.strokeStyle = rgba('#2C5CC8', 0.3); c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-r * 0.22 + i * r * 0.22, -3, r * 0.22, -1.1, 1.1); c.stroke(); }
  c.restore();
  vol(c, heart(-r * 0.05, -r * 0.02, r * 0.15), [-r * 0.28, -r * 0.18, r * 0.46, r * 0.32], '#FF7FB6', { b: 2 });
  c.fillStyle = '#1F2C5C'; c.beginPath(); c.arc(r * 0.5, -r * 0.1, r * 0.12, 0, TAU); c.fill();
  c.fillStyle = WHITE; c.beginPath(); c.arc(r * 0.46, -r * 0.15, r * 0.045, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.54, -r * 0.05, r * 0.022, 0, TAU); c.fill();
  c.strokeStyle = '#1F2C5C'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(r * 0.63, r * 0.13, r * 0.08, 0.2, 2.2); c.stroke();
  c.fillStyle = rgba('#FF7FB6', 0.7); c.beginPath(); c.ellipse(r * 0.38, r * 0.2, r * 0.1, r * 0.065, 0, 0, TAU); c.fill();
  shine(c, -r * 0.1, -r * 0.34, r * 0.3, r * 0.08, -0.15, 0.8);
  glint(c, -r * 0.42, -r * 0.4, r * 0.16);
  c.restore();
}
function bell(c, x, y, r) {
  vol(c, rr(x - 12, y - r - 8, 24, 20, 8), [x - 12, y - r - 8, 24, 20], '#F2B23A', { b: 3, dark: '#A4600C' });
  const b = el(x, y + 2, r, r * 0.96);
  vol(c, b, [x - r, y - r, r * 2, r * 2], '#FFCB2E', { b: r * 0.18, dark: '#BC6C06', lo: 0.5 });
  c.save(); c.clip(b);
  c.fillStyle = '#E8900C'; c.fillRect(x - r, y - 6, r * 2, 11); c.fillStyle = rgba('#FFF4B8', 0.95); c.fillRect(x - r, y - 10, r * 2, 4);
  c.fillStyle = '#6A3606'; c.beginPath(); c.arc(x, y + r * 0.46, r * 0.15, 0, TAU); c.fill(); c.fillRect(x - 3.5, y + r * 0.46, 7, r * 0.5);
  c.restore();
  shine(c, x - r * 0.42, y - r * 0.44, r * 0.22, r * 0.13);
  c.save(); c.translate(x, y - r * 0.92);
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(0, 0); p.bezierCurveTo(sg * 16, -19, sg * 40, -14, sg * 36, 3); p.bezierCurveTo(sg * 31, 17, sg * 12, 12, 0, 0); }), [sg < 0 ? -40 : 0, -19, 40, 34], '#FF5A9E', { b: 3, dark: '#B8226A' });
  vol(c, el(0, 0, 9, 8), [-9, -8, 18, 16], '#FF86B8', { b: 2 });
  c.restore();
  glint(c, x + r * 0.55, y - r * 0.5, r * 0.2);
}
function milk(c, x, y, r) {
  // ขวดนมเด็ก: จุกชมพู ฝาเกลียวบานเย็น ขวดใสมีนมขาวข้างใน ขีดบอกระดับ หัวใจ
  const w = r * 1.22, h = r * 1.56, top = y - h / 2 + 16, bot = y + h / 2 + 4;
  vol(c, P((p) => { p.moveTo(x - w * 0.2, top - 6); p.quadraticCurveTo(x - w * 0.2, top - 30, x, top - 32); p.quadraticCurveTo(x + w * 0.2, top - 30, x + w * 0.2, top - 6); p.closePath(); }), [x - w * 0.2, top - 32, w * 0.4, 28], '#FFC2DA', { b: 4, dark: '#D9649A' });
  vol(c, rr(x - w * 0.48, top - 10, w * 0.96, 24, 10), [x - w * 0.48, top - 10, w * 0.96, 24], '#FF6AA6', { b: 4, dark: '#B82468' });
  c.fillStyle = rgba(WHITE, 0.7); c.fillRect(x - w * 0.4, top - 5, w * 0.5, 4);
  const jar = rr(x - w / 2, top + 14, w, bot - top - 14, 22);
  c.save(); c.fillStyle = rgba('#EAF7FF', 0.88); c.fill(jar); c.clip(jar);
  c.fillStyle = vgrad(c, y - h * 0.12, bot, [[0, '#FFFFFF'], [1, '#E6EEFF']]); c.fillRect(x - w, y - h * 0.12, w * 2, h);
  c.fillStyle = rgba(WHITE, 1); c.beginPath(); c.ellipse(x, y - h * 0.12, w * 0.5, 6, 0, 0, TAU); c.fill();
  c.fillStyle = rgba('#5FB4F2', 0.35); c.fillRect(x + w / 2 - 12, top + 14, 12, h);
  c.strokeStyle = rgba('#4E9AE0', 0.75); c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ly = top + 30 + i * 14; c.beginPath(); c.moveTo(x + w / 2 - 18, ly); c.lineTo(x + w / 2 - (i % 2 ? 26 : 32), ly); c.stroke(); }
  c.fillStyle = rgba(WHITE, 0.95); c.fillRect(x - w / 2 + 8, top + 22, 7, h - 44);
  c.restore();
  vol(c, heart(x - 4, y + h * 0.1, 15), [x - 27, y + h * 0.1 - 14, 46, 30], '#FF6FAA', { b: 3, dark: '#C02E70' });
  glint(c, x - w * 0.5 + 4, top + 8, r * 0.2);
}
function bone(c, x, y, r) {
  c.save(); c.translate(x, y); c.rotate(-0.15);
  const col = '#FFFFFF', dk = '#7383D6';
  vol(c, rr(-r * 0.7, -6, r * 1.3, 12, 6), [-r * 0.7, -6, r * 1.3, 12], col, { b: 2, dark: dk });
  for (let i = 0; i < 4; i++) {
    const bx = -r * 0.45 + i * r * 0.27, L = r * (0.44 - Math.abs(i - 1.5) * 0.04);
    for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(bx - 5, 0); p.quadraticCurveTo(bx + 6, sg * L * 0.6, bx + 2, sg * L); p.lineTo(bx + 10, sg * L); p.quadraticCurveTo(bx + 15, sg * L * 0.5, bx + 6, 0); p.closePath(); }), [bx - 5, sg < 0 ? -L : 0, 20, L], col, { b: 2, dark: dk });
  }
  const head = P((p) => { p.moveTo(r * 0.55, -r * 0.36); p.quadraticCurveTo(r * 1.1, -r * 0.32, r * 1.08, 0); p.quadraticCurveTo(r * 1.1, r * 0.32, r * 0.55, r * 0.36); p.quadraticCurveTo(r * 0.43, 0, r * 0.55, -r * 0.36); });
  vol(c, head, [r * 0.43, -r * 0.36, r * 0.67, r * 0.72], col, { b: 4, dark: dk });
  c.fillStyle = '#3E3A7A'; c.beginPath(); c.arc(r * 0.82, -r * 0.08, r * 0.08, 0, TAU); c.fill();
  c.fillStyle = WHITE; c.beginPath(); c.arc(r * 0.8, -r * 0.11, r * 0.03, 0, TAU); c.fill();
  c.fillStyle = rgba('#FF7FB6', 0.75); c.beginPath(); c.ellipse(r * 0.74, r * 0.14, r * 0.08, r * 0.05, 0, 0, TAU); c.fill();
  vol(c, P((p) => { p.moveTo(-r * 0.66, 0); p.lineTo(-r * 1.04, -r * 0.36); p.quadraticCurveTo(-r * 0.92, 0, -r * 1.04, r * 0.36); p.closePath(); }), [-r * 1.04, -r * 0.36, r * 0.42, r * 0.72], col, { b: 3, dark: dk });
  glint(c, -r * 0.1, -r * 0.42, r * 0.17);
  c.restore();
}
function mouse(c, x, y, r) {
  const col = '#FFDCC6', dk = '#C27656';
  vol(c, el(x, y + r * 0.42, r * 0.7, r * 0.45), [x - r * 0.7, y, r * 1.4, r * 0.9], col, { b: 6, dark: dk });
  for (const sg of [-1, 1]) { const ex = x + sg * r * 0.56, ey = y - r * 0.44; vol(c, el(ex, ey, r * 0.38, r * 0.36), [ex - r * 0.38, ey - r * 0.36, r * 0.76, r * 0.72], col, { b: 5, dark: dk }); vol(c, el(ex, ey + 2, r * 0.25, r * 0.23), [ex - r * 0.25, ey - r * 0.21, r * 0.5, r * 0.46], '#FF9CC0', { b: 3, dark: '#D85C8E' }); }
  vol(c, el(x, y + 4, r * 0.66, r * 0.56), [x - r * 0.66, y - r * 0.52, r * 1.32, r * 1.12], col, { b: 7, dark: dk, lo: 0.4 });
  for (const sg of [-1, 1]) { c.fillStyle = '#3A2234'; c.beginPath(); c.ellipse(x + sg * r * 0.26, y - 2, r * 0.095, r * 0.12, 0, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(x + sg * r * 0.26 - 2, y - 6, r * 0.04, 0, TAU); c.fill(); }
  c.fillStyle = '#FF5F98'; c.beginPath(); c.ellipse(x, y + r * 0.16, r * 0.1, r * 0.075, 0, 0, TAU); c.fill();
  c.fillStyle = rgba('#FF7FAE', 0.7); for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * r * 0.43, y + r * 0.17, r * 0.11, r * 0.065, 0, 0, TAU); c.fill(); }
  c.strokeStyle = rgba('#A66F5C', 0.85); c.lineWidth = 2; c.lineCap = 'round';
  for (const sg of [-1, 1]) for (const dy of [-4, 4]) { c.beginPath(); c.moveTo(x + sg * r * 0.2, y + r * 0.2 + dy * 0.5); c.lineTo(x + sg * r * 0.62, y + r * 0.14 + dy * 1.4); c.stroke(); }
  // โบว์จิ๋วที่หูขวา
  c.save(); c.translate(x + r * 0.66, y - r * 0.74); c.rotate(0.35);
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(0, 0); p.bezierCurveTo(sg * 8, -10, sg * 20, -8, sg * 18, 2); p.bezierCurveTo(sg * 16, 10, sg * 6, 7, 0, 0); }), [sg < 0 ? -20 : 0, -10, 20, 18], '#FF5A9E', { b: 2, dark: '#B8226A' });
  vol(c, el(0, 0, 5, 4.5), [-5, -4.5, 10, 9], '#FF86B8', { b: 1 });
  c.restore();
  shine(c, x - r * 0.3, y - r * 0.28, r * 0.16, r * 0.08, -0.5, 0.7);
}
function starToy(c, x, y, r) {
  vol(c, star5(x, y + 4, r, -Math.PI / 2), [x - r, y - r, r * 2, r * 2], '#FFD232', { b: r * 0.16, dark: '#DC7C00', lo: 0.45 });
  c.fillStyle = '#5A3412'; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * r * 0.2, y + 2, r * 0.07, r * 0.09, 0, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(x + sg * r * 0.2 - 1.5, y - 1, r * 0.025, 0, TAU); c.fill(); c.fillStyle = '#5A3412'; }
  c.strokeStyle = '#5A3412'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * 0.12, r * 0.1, 0.3, Math.PI - 0.3); c.stroke();
  c.fillStyle = rgba('#FF7FAE', 0.75); for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * r * 0.37, y + r * 0.15, r * 0.11, r * 0.065, 0, 0, TAU); c.fill(); }
  shine(c, x - r * 0.18, y - r * 0.42, r * 0.14, r * 0.07, -0.4);
  glint(c, x + r * 0.5, y - r * 0.56, r * 0.2);
}
function candy(c, x, y, r) {
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(x + sg * r * 0.6, y); p.lineTo(x + sg * r * 1.2, y - r * 0.52); p.quadraticCurveTo(x + sg * r * 1.04, y, x + sg * r * 1.2, y + r * 0.52); p.closePath(); }), [x + (sg < 0 ? -r * 1.2 : r * 0.6), y - r * 0.52, r * 0.6, r * 1.04], '#FFB2D8', { b: 4, dark: '#D85696', hi: 0.7 });
  const b = el(x, y, r * 0.78, r * 0.78); vol(c, b, [x - r * 0.78, y - r * 0.78, r * 1.56, r * 1.56], '#FF66AC', { b: 6, dark: '#B8226E', lo: 0.42 });
  c.save(); c.clip(b); c.translate(x, y); c.lineWidth = r * 0.2; c.strokeStyle = rgba(WHITE, 0.92); c.lineCap = 'round';
  c.beginPath(); for (let a = 0; a < 12; a += 0.2) { const q = a * r * 0.07; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.stroke(); c.restore();
  shine(c, x - r * 0.3, y - r * 0.36, r * 0.16, r * 0.09, -0.5);
  glint(c, x + r * 0.42, y - r * 0.5, r * 0.2);
}
function cushion(c, x, y, r) {
  const w = r * 1.76, h = r * 1.5, pil = P((p) => { p.moveTo(x - w / 2, y - h * 0.42); p.quadraticCurveTo(x, y - h * 0.62, x + w / 2, y - h * 0.42); p.quadraticCurveTo(x + w * 0.56, y, x + w / 2, y + h * 0.44); p.quadraticCurveTo(x, y + h * 0.6, x - w / 2, y + h * 0.44); p.quadraticCurveTo(x - w * 0.56, y, x - w / 2, y - h * 0.42); });
  vol(c, pil, [x - w / 2, y - h / 2, w, h], '#BC8CFF', { b: 10, dark: '#5E36BE', lo: 0.42 });
  // ตะเข็บขาวรอบหมอน
  c.save(); c.translate(x, y); c.scale(0.84, 0.82); c.translate(-x, -y); c.setLineDash([7, 7]); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = rgba(WHITE, 0.6); c.stroke(pil); c.restore();
  paw(c, x + 2, y + 2, 2.3, '#FFFFFF', 0.95, 0.1);
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) vol(c, el(x + sx * w * 0.47, y + sy * h * 0.4, 9, 8), [x + sx * w * 0.47 - 9, y + sy * h * 0.4 - 8, 18, 16], '#FFD25E', { b: 2, dark: '#D08A12' });
  shine(c, x - w * 0.24, y - h * 0.28, w * 0.14, h * 0.06, -0.2, 0.7);
  glint(c, x + w * 0.3, y - h * 0.3, r * 0.17);
}
function yarnToy(c, x, y, r) {
  yarnTail(c, [x + r * 0.5, y + r * 0.62, x + r * 0.86, y + r * 0.96, x + r * 1.02, y + r * 0.6, x + r * 1.12, y + r * 0.42], '#FF8EC0', '#C23C86', 6);
  yarnBall(c, x, y, r * 0.92, '#FF8EC0', '#C23C86', 3);
  glint(c, x + r * 0.5, y - r * 0.56, r * 0.2);
}
function ball(c, x, y, r, col) {
  vol(c, el(x, y, r, r), [x - r, y - r, r * 2, r * 2], col, { b: r * 0.2, lo: 0.42 });
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.lineWidth = r * 0.16; c.strokeStyle = rgba(mix(col, WHITE, 0.55), 0.55); c.filter = `blur(${r * 0.08}px)`; c.beginPath(); c.arc(x - r * 0.08, y - r * 0.1, r * 0.98, 0.15, 1.45); c.stroke(); c.restore();
  shine(c, x - r * 0.36, y - r * 0.42, r * 0.24, r * 0.14, -0.6, 0.9);
  c.fillStyle = rgba(WHITE, 0.95); c.beginPath(); c.arc(x - r * 0.1, y - r * 0.6, r * 0.06, 0, TAU); c.fill();
}
const FILL_COL = { fPink: '#FF98C8', fLilac: '#B399FF', fMint: '#6FDCBB', fLemon: '#FFD650', fSky: '#80C0FF' };
/** สีออร่าของแต่ละชิ้น (ของที่น้องขอได้ = สีอิ่มตามตัว · ลูกบอลเติมกอง = แสงขาวจาง ๆ ให้ของเควสเด่นกว่า) */
const AURA = { yarn: '#FF64AE', fish: '#4A9CFF', bell: '#FFB81A', milk: '#5CC2FF', bone: '#8C96FF', mouse: '#FF9264', star: '#FFC21E', candy: '#FF56A6', cushion: '#B070FF' };
function grabBtn(c, x, y, down) {
  vol(c, el(x, y + 34, 132, 66), [x - 132, y - 32, 264, 132], '#C9A9EE', { b: 10, dark: '#8A62C4' });
  vol(c, el(x, y + 30, 116, 54), [x - 116, y - 24, 232, 108], '#B48FE4', { b: 8, dark: '#7A52B6', hi: 0.3 });
  const dy = down ? 18 : 0, H = down ? 50 : 70;
  vol(c, P((p) => { p.ellipse(x, y + 24 + dy * 0.4, 106, 46, 0, 0, Math.PI); p.lineTo(x - 106, y + 24 - H + dy); p.ellipse(x, y + 24 - H + dy, 106, 46, 0, Math.PI, 0, true); p.closePath(); }), [x - 106, y - H - 20 + dy, 212, H + 90], down ? '#F06AA4' : '#FF7FB4', { b: 9, dark: '#C2347A' });
  const top = el(x, y + 24 - H + dy, 106, 46);
  vol(c, top, [x - 106, y - 22 - H + dy, 212, 92], down ? '#FF8DBC' : '#FF9CC6', { b: 10, dark: '#D64A8E', hi: 0.7 });
  c.save(); c.clip(top); c.fillStyle = rgba(WHITE, 0.55); c.beginPath(); c.ellipse(x - 40, y + 6 - H + dy, 46, 14, -0.2, 0, TAU); c.fill(); c.restore();
  paw(c, x, y - 2 - H + dy, 1.3, '#FFFFFF', 0.95);
  c.save(); c.font = '700 36px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = '#D64A8E'; c.strokeText('GRAB', x, y + 36 - H + dy); c.fillStyle = WHITE; c.fillText('GRAB', x, y + 36 - H + dy); c.restore();
}
function knob(c, x, y) {
  // ก้านสั้นแบบคันโยกตู้เกมจริง (ลูกบอลต้องไม่ล้นขึ้นไปทับกระจกตู้)
  vol(c, rr(x - 12, y - 92, 24, 98, 12), [x - 12, y - 92, 24, 98], '#E6E2F0', { b: 4, dark: '#8E86A8' });
  vol(c, el(x, y - 108, 52, 50), [x - 52, y - 158, 104, 100], '#FF8FBE', { b: 12, dark: '#C2347A', hi: 0.7 });
  c.fillStyle = rgba(WHITE, 0.85); c.beginPath(); c.ellipse(x - 17, y - 128, 17, 10, -0.5, 0, TAU); c.fill();
}
export function items() {
  const [cv, c] = cvs(...ATLAS_SIZE);
  const draw = { yarn: yarnToy, fish, bell, milk, bone, mouse, star: starToy, candy, cushion };
  /** วาดชิ้นหนึ่งบนผืนแยก แล้ววางลงช่อง: ออร่าสี (เงาฟุ้งของรูปทรงอย่างเดียว ชิ้นใสยังใส) → แสงขาวนุ่มรอบตัว → ตัวชิ้น */
  const place = (k, paint, aura, a, blur, rim = 0.85) => {
    const [x0, y0, w, h] = ATLAS[k], [t, q] = cvs(w, h); paint(q, w / 2, h / 2);
    const halo = (col, al, bl) => { c.save(); c.shadowColor = rgba(col, al); c.shadowBlur = bl; c.shadowOffsetX = 4000; c.drawImage(t, x0 - 4000, y0); c.restore(); };
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    if (aura) { halo(aura, a, blur); halo(aura, a * 0.75, blur * 0.45); }
    halo(WHITE, rim, 5);
    c.drawImage(t, x0, y0); c.restore();
  };
  for (const k of Object.keys(ITEMS)) place(k, (q, x, y) => draw[k](q, x, y, ITEMS[k].art), AURA[k], 0.9, 26);
  for (const k of FILLERS) place(k, (q, x, y) => ball(q, x, y, FILL_ART, FILL_COL[k]), WHITE, 0.5, 12, 0.6);
  for (const [k, down] of [['grab0', false], ['grab1', true]]) { const [x, y, w, h] = ATLAS[k]; grabBtn(c, x + w / 2, y + h / 2 + 30, down); }
  { const [x, y, w, h] = ATLAS.knob; knob(c, x + w / 2, y + h / 2 + 112); }
  return cv;
}
