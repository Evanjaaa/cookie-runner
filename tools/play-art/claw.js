// tools/play-art/claw.js — ตู้คีบตุ๊กตาของเกม "คีบของให้เจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 · แบบ: ตู้คีบพาสเทลมองจากด้านหน้า อุ้งเท้า โบว์ ดาว ไม่มีชื่อเกมบนตู้)
// พู่กันชุดเดียวกับห้องเกมอื่น (ทรงอวบ ลงแสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-play-art.mjs claw
//   room()   ห้องทั้งผืน 2400×1250 + ตัวตู้ (ผนังในตู้ ราง กองเมฆ แผงควบคุม ฐานคันโยก ลูกศร) — ของในตู้/ที่คีบ/ปุ่ม GRAB วาดสดทับ
//   front()  ชั้นหน้าสุดของกระจก (เงาขอบกระจก แสงสะท้อน ขอบล่าง กล่องกระจกช่องรับของ) วาดทับของในตู้ — วางที่ FRONT_AT
//   items()  ภาพรวมของทุกชิ้น + ปุ่ม GRAB 2 ท่า + ก้านคันโยก (ตำแหน่งใน ATLAS)
// ⚠ ตำแหน่งทั้งหมดมาจาก src/town/play/claw-layout.js
import { THEMES } from '../level-bg/paint.js';
import { ROOM, M, BULBS, ITEMS, ATLAS, ATLAS_SIZE, FILLERS, FILL_ART, FRONT_AT } from '../../src/town/play/claw-layout.js';
import { yarnBall, yarnTail } from './hub.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, P, rr, el, vol, shadow, paw, heart, star5, cloud, yarn, pot } = K;
const WHITE = '#FFFFFF';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// ═══════════════ ห้องข้างหลัง (เบลอนิด ๆ ให้ตู้เด่น) ═══════════════
function backdrop(c) {
  const X0 = -ROOM.fx, Y0 = -ROOM.fy, W = ROOM.w, H = ROOM.h;
  c.fillStyle = vgrad(c, Y0, 1031, [[0, '#E4D2F6'], [0.55, '#F1D6EE'], [1, '#F8DCEB']]); c.fillRect(X0, Y0, W, H);
  c.save(); c.globalAlpha = 0.3; for (let x = X0; x < X0 + W; x += 90) { c.fillStyle = WHITE; c.fillRect(x, Y0, 34, 900); } c.restore();
  const r = rng(5); for (let i = 0; i < 60; i++) { c.fillStyle = rgba(WHITE, 0.45 + r() * 0.4); c.fill(star5(X0 + r() * W, Y0 + r() * 760, 3 + r() * 6, r())); }
  // หน้าต่างโค้งยามเย็น (ซ้ายไกล / ขวาหลังแผงเควส)
  for (const [x, w] of [[-160, 300], [1520, 420], [1980, 300]]) {
    const y = 150, h = 520, arch = P((p) => { p.moveTo(x - w / 2, y + h); p.lineTo(x - w / 2, y + w / 2); p.arc(x, y + w / 2, w / 2, Math.PI, 0); p.lineTo(x + w / 2, y + h); p.closePath(); });
    vol(c, P((p) => { p.moveTo(x - w / 2 - 26, y + h + 20); p.lineTo(x - w / 2 - 26, y + w / 2); p.arc(x, y + w / 2, w / 2 + 26, Math.PI, 0); p.lineTo(x + w / 2 + 26, y + h + 20); p.closePath(); }), [x - w / 2 - 26, y - 26, w + 52, h + 46], '#F7E4F4', { b: 8 });
    c.save(); c.clip(arch); c.fillStyle = vgrad(c, y, y + h, [[0, '#9C8BEA'], [0.45, '#D5A5EA'], [0.78, '#FFC6D6'], [1, '#FFE3C6']]); c.fillRect(x - w, y, w * 2, h);
    glow(c, x, y + h * 0.7, w, '#FFE6C8', 0.7);
    cloud(c, rng(Math.abs(x) | 0), x - w * 0.15, y + h * 0.55, w * 0.9, 70, ['#C9A0E0', '#D6AEE6', '#EBC2EC', '#FFE0F0', WHITE], { alpha: 0.85 });
    c.fillStyle = '#B794DB'; c.beginPath(); c.moveTo(x - w, y + h); c.quadraticCurveTo(x - w * 0.2, y + h - 110, x + w, y + h - 40); c.lineTo(x + w, y + h); c.fill();
    c.restore();
    c.save(); c.fillStyle = rgba('#FFF6FC', 0.9); c.fillRect(x - 5, y, 10, h); c.fillRect(x - w / 2, y + h * 0.52, w, 10); c.restore();
  }
  // พื้นไม้ชมพู
  const fy = 930; c.fillStyle = vgrad(c, fy, Y0 + H, [[0, '#F1BCD4'], [1, '#E7A9C7']]); c.fillRect(X0, fy, W, Y0 + H - fy);
  c.save(); c.globalAlpha = 0.25; c.strokeStyle = WHITE; c.lineWidth = 3; for (let y = fy + 40; y < Y0 + H; y += 56) { c.beginPath(); c.moveTo(X0, y); c.lineTo(X0 + W, y); c.stroke(); } c.restore();
  // ชั้นวางตุ๊กตาไกล ๆ
  for (const [x, y] of [[-170, 760], [1990, 760]]) {
    vol(c, rr(x - 130, y, 260, 22, 10), [x - 130, y, 260, 22], '#F9D6EA', { b: 5 });
    vol(c, el(x - 60, y - 40, 44, 42), [x - 104, y - 82, 88, 84], '#FFD9A6', { b: 8 });
    vol(c, el(x + 40, y - 34, 40, 36), [x, y - 70, 80, 72], '#C9B4F4', { b: 8 });
    for (const sg of [-1, 1]) vol(c, el(x - 60 + sg * 30, y - 78, 13, 15), [x - 60 + sg * 30 - 13, y - 93, 26, 30], '#FFC992', { b: 4 });
  }
  pot(c, -250, 1010, 1.25); pot(c, 2040, 1010, 1.25);
  // สายไฟประดับ
  for (const [x0, x1] of [[-320, 140], [1260, 2080]]) {
    c.save(); c.strokeStyle = rgba('#B894D8', 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(x0, 60); c.quadraticCurveTo((x0 + x1) / 2, 170, x1, 60); c.stroke(); c.restore();
    for (let i = 1; i < 8; i++) { const k = i / 8, x = x0 + (x1 - x0) * k, y = 60 + 110 * 4 * k * (1 - k) * 0.95; glow(c, x, y + 10, 46, '#FFE8A8', 0.8); vol(c, el(x, y + 12, 9, 12), [x - 9, y, 18, 24], '#FFF2C4', { b: 3, dark: '#F1B65A' }); }
  }
}

// ═══════════════ ตัวตู้ ═══════════════
const PINK = '#F9B9D5', PINK2 = '#FFD3E6', CREAM = '#FFF4E8';
function bow(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(0, 0); p.bezierCurveTo(sg * 40, -46, sg * 98, -36, sg * 90, 4); p.bezierCurveTo(sg * 84, 40, sg * 36, 30, 0, 0); }), [sg < 0 ? -98 : 0, -46, 98, 82], col, { b: 7 });
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(sg * 6, 8); p.lineTo(sg * 30, 62); p.lineTo(sg * 46, 50); p.lineTo(sg * 20, 4); p.closePath(); }), [sg < 0 ? -46 : 0, 4, 46, 58], mix(col, WHITE, 0.15), { b: 5 });
  vol(c, el(0, 2, 20, 18), [-20, -16, 40, 36], mix(col, WHITE, 0.2), { b: 5 });
  c.restore();
}
function cabinet(c) {
  const { x0, x1, win } = M, cx = (x0 + x1) / 2;
  shadow(c, cx, 1240, 640, 40, 0.3);
  vol(c, rr(x0, 124, x1 - x0, 1176, 40), [x0, 124, x1 - x0, 1176], PINK, { b: 14, lo: 0.3 });
  for (const sx of [x0 + 10, win.x + win.w + 6]) vol(c, rr(sx, 156, win.x - x0 - 16, 676, 30), [sx, 156, win.x - x0 - 16, 676], PINK2, { b: 9, lo: 0.25 });
  // หลอดไฟรอบตู้ (ภาพนิ่ง · ตัวเกมทำแสงวิ่งทับ)
  for (const [bx, by] of BULBS) { shadow(c, bx + 3, by + 6, 22, 10, 0.18); vol(c, el(bx, by, 22, 22), [bx - 22, by - 22, 44, 44], '#FFF6D8', { b: 5, dark: '#F2C26A', lo: 0.45 }); c.fillStyle = rgba(WHITE, 0.9); c.beginPath(); c.ellipse(bx - 7, by - 8, 6, 4, -0.5, 0, TAU); c.fill(); }
  // หลังคาโค้ง + หูแมว
  const top = 2, hood = P((p) => { p.moveTo(x0 - 30, 174); p.lineTo(x0 - 30, 94); p.quadraticCurveTo(x0 - 30, top, x0 + 90, top); p.lineTo(x1 - 90, top); p.quadraticCurveTo(x1 + 30, top, x1 + 30, 94); p.lineTo(x1 + 30, 174); p.closePath(); });
  for (const sg of [-1, 1]) {
    const ex = cx + sg * 470, ear = P((p) => { p.moveTo(ex - sg * 120, top + 30); p.quadraticCurveTo(ex + sg * 10, top - 150, ex + sg * 100, top - 120); p.quadraticCurveTo(ex + sg * 150, top - 70, ex + sg * 110, top + 40); p.closePath(); });
    vol(c, ear, [ex - 130, top - 150, 260, 190], PINK, { b: 10 });
    vol(c, P((p) => { p.moveTo(ex - sg * 70, top + 20); p.quadraticCurveTo(ex + sg * 14, top - 100, ex + sg * 80, top - 86); p.quadraticCurveTo(ex + sg * 112, top - 50, ex + sg * 84, top + 26); p.closePath(); }), [ex - 90, top - 104, 180, 130], '#FFE0EC', { b: 8, hi: 0.4 });
  }
  vol(c, hood, [x0 - 30, top, x1 - x0 + 60, 172], CREAM, { b: 12, dark: '#E9A6C6', lo: 0.3 });
  // แถบหลังคาชมพู + ดาว + โบว์กลาง
  vol(c, rr(x0 + 40, 50, x1 - x0 - 80, 64, 32), [x0 + 40, 50, x1 - x0 - 80, 64], '#FFC6DE', { b: 8, lo: 0.28 });
  for (const sx of [cx - 330, cx + 330]) { glow(c, sx, 82, 70, '#FFF0B0', 0.7); vol(c, star5(sx, 82, 38), [sx - 38, 44, 76, 76], '#FFE07A', { b: 6, dark: '#E9A12E' }); }
  bow(c, cx, 82, 1.15, '#FF9FC6');
  vol(c, star5(cx, 84, 26), [cx - 26, 58, 52, 52], '#FFE07A', { b: 5, dark: '#E9A12E' });
  // ระบายลอนขาว-ชมพูใต้หลังคา
  const n = 14, sw = (x1 - x0 + 40) / n;
  for (let i = 0; i < n; i++) { const sx = x0 - 20 + i * sw; vol(c, P((p) => { p.moveTo(sx, 138); p.lineTo(sx + sw, 138); p.arc(sx + sw / 2, 138, sw / 2, 0, Math.PI); p.closePath(); }), [sx, 138, sw, sw / 2 + 4], i % 2 ? '#FFFFFF' : '#FFB6D3', { b: 5, lo: 0.25 }); }
}
/** ข้างในตู้: ผนังม่วงลายอุ้งเท้า สายไฟดาว ราง กองเมฆ ช่องรับของ */
function inside(c) {
  const { win, chute } = M;
  c.save(); c.beginPath(); c.roundRect(win.x, win.y, win.w, win.h, 26); c.clip();
  c.fillStyle = vgrad(c, win.y, win.y + win.h, [[0, '#C3A8EE'], [0.5, '#D9C4F6'], [1, '#EBD2F2']]); c.fillRect(win.x, win.y, win.w, win.h);
  glow(c, win.x + win.w / 2, win.y + 120, 520, '#FFF2FB', 0.45);
  const r = rng(12);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) paw(c, win.x + 70 + i * 140 + (j % 2) * 70, win.y + 120 + j * 120, 2.2 + r() * 0.5, WHITE, 0.16, (r() - 0.5) * 0.6);
  // สายไฟดาวห้อย
  const gy = win.y + 54, sag = (x) => { const half = win.w / 2, a = x < win.x + half ? win.x + 40 : win.x + half + 40, k = (x - a) / (half - 80); return gy + 70 * 4 * k * (1 - k) * 0.5; };
  c.save(); c.strokeStyle = rgba('#FFF1C8', 0.9); c.lineWidth = 3;
  for (const [a, b] of [[win.x + 40, win.x + win.w / 2 - 40], [win.x + win.w / 2 + 40, win.x + win.w - 40]]) { c.beginPath(); c.moveTo(a, gy); c.quadraticCurveTo((a + b) / 2, gy + 70, b, gy); c.stroke(); }
  c.restore();
  for (const [sx, len] of [[330, 80], [430, 120], [560, 70], [840, 70], [960, 120], [1070, 80]]) {
    const sy = sag(sx);
    c.save(); c.strokeStyle = rgba('#FFF1C8', 0.85); c.lineWidth = 2; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy + len); c.stroke(); c.restore();
    glow(c, sx, sy + len + 4, 60, '#FFF0A8', 0.8); vol(c, star5(sx, sy + len + 4, 22), [sx - 22, sy + len - 18, 44, 44], '#FFE58A', { b: 4, dark: '#EDB04A' });
  }
  c.fillStyle = vgrad(c, win.y, win.y + 70, [[0, 'rgba(120,70,160,.32)'], [1, 'rgba(120,70,160,0)']]); c.fillRect(win.x, win.y, win.w, 70);
  // ราง + ตัวยึด
  vol(c, rr(win.x + 20, M.rail - 16, win.w - 40, 30, 15), [win.x + 20, M.rail - 16, win.w - 40, 30], '#F7C3DC', { b: 5, lo: 0.3 });
  for (const sx of [win.x + 40, win.x + win.w - 40]) vol(c, el(sx, M.rail - 1, 12, 12), [sx - 12, M.rail - 13, 24, 24], '#FFE7A8', { b: 3, dark: '#E2A54E' });
  // ช่องรับของ: ผนังหลังสีชมพู + ช่องมืดด้านล่าง
  vol(c, rr(chute.x0, chute.top, chute.x1 - chute.x0, chute.bot - chute.top + 40, 16), [chute.x0, chute.top, chute.x1 - chute.x0, 260], '#F5C9E2', { b: 8, lo: 0.25 });
  c.fillStyle = vgrad(c, chute.bot - 90, chute.bot - 10, [[0, 'rgba(120,50,110,0)'], [1, 'rgba(120,50,110,.45)']]); c.fillRect(chute.x0, chute.bot - 90, chute.x1 - chute.x0, 80);
  paw(c, (chute.x0 + chute.x1) / 2, chute.top + 88, 3.4, '#FFFFFF', 0.55);
  // ปุยเมฆรองกองของ
  const pal = ['#DDBDF0', '#E9C9F4', '#F6D6F2', '#FFE6F4', '#FFFFFF'];
  for (let i = 0; i < 6; i++) { const x = M.pile[0] + 40 + i * 120; cloud(c, rng(40 + i), x, M.floor + 48, 230, 96, pal, { alpha: 0.95 }); }
  c.restore();
  c.save(); c.lineWidth = 16; c.strokeStyle = '#FFE3EF'; c.beginPath(); c.roundRect(win.x - 8, win.y - 8, win.w + 16, win.h + 16, 32); c.stroke(); c.restore();
}
/** แผงควบคุม: พื้นโต๊ะ + ฐานดาวคันโยก + ลูกศร + อุ้งเท้าประดับ + ป้ายหน้าแมวด้านล่าง */
function panel(c) {
  const { x0, x1, panel: py, joy, arrows, grab } = M, cx = (x0 + x1) / 2;
  shadow(c, cx, py + 22, 560, 18, 0.3);
  vol(c, rr(x0 - 20, py, x1 - x0 + 40, 214, 46), [x0 - 20, py, x1 - x0 + 40, 214], '#FFC2DC', { b: 12, lo: 0.3 });
  vol(c, rr(x0 + 20, py + 20, x1 - x0 - 40, 166, 34), [x0 + 20, py + 20, x1 - x0 - 40, 166], '#FFEEF5', { b: 12, dark: '#E9A0C4', lo: 0.32 });
  for (const [px, s, dy] of [[205, 2.6, 0], [1170, 2.8, 0], [1110, 1.8, 60]]) paw(c, px, py + 92 + dy * 0.8, s, '#FFC2DA', 0.9);
  vol(c, star5(700, py + 132, 24), [676, py + 108, 48, 48], '#FFE07A', { b: 5, dark: '#E9A12E' });
  // ฐานดาวของคันโยก
  shadow(c, joy.x + 4, joy.y + 40, 92, 18, 0.3);
  vol(c, star5(joy.x, joy.y + 16, 82, -Math.PI / 2), [joy.x - 82, joy.y - 66, 164, 160], '#FFE07A', { b: 10, dark: '#E9A12E' });
  vol(c, el(joy.x, joy.y + 16, 34, 18), [joy.x - 34, joy.y - 2, 68, 36], '#E9B4CC', { b: 6, dark: '#B4709C' });
  // ลูกศร
  for (const [ax, ay] of arrows) {
    const sg = ax < joy.x ? -1 : 1;
    vol(c, P((p) => { p.moveTo(ax + sg * 34, ay); p.quadraticCurveTo(ax + sg * 38, ay + 4, ax + sg * 30, ay + 10); p.lineTo(ax - sg * 18, ay + 36); p.quadraticCurveTo(ax - sg * 30, ay + 40, ax - sg * 28, ay + 28); p.lineTo(ax - sg * 28, ay - 28); p.quadraticCurveTo(ax - sg * 30, ay - 40, ax - sg * 18, ay - 36); p.lineTo(ax + sg * 30, ay - 10); p.quadraticCurveTo(ax + sg * 38, ay - 4, ax + sg * 34, ay); p.closePath(); }), [ax - 40, ay - 40, 80, 80], '#FF8FBE', { b: 6 });
  }
  shadow(c, grab.x + 6, grab.y + 52, 136, 22, 0.3);
  // ตัวตู้ส่วนล่าง + ป้ายหน้าแมว
  vol(c, rr(x0 + 70, py + 250, x1 - x0 - 140, 260, 30), [x0 + 70, py + 250, x1 - x0 - 140, 260], '#FFE0EC', { b: 10, lo: 0.25 });
  const fx = cx, fy = py + 330;
  vol(c, rr(fx - 120, fy - 60, 240, 130, 26), [fx - 120, fy - 60, 240, 130], '#FFE08A', { b: 8, dark: '#E2A54E' });
  vol(c, P((p) => { p.ellipse(fx, fy + 10, 66, 52, 0, 0, TAU); p.moveTo(fx - 60, fy - 14); p.lineTo(fx - 50, fy - 62); p.lineTo(fx - 20, fy - 40); p.closePath(); p.moveTo(fx + 60, fy - 14); p.lineTo(fx + 50, fy - 62); p.lineTo(fx + 20, fy - 40); p.closePath(); }), [fx - 66, fy - 62, 132, 124], '#FFD6E4', { b: 6 });
  c.fillStyle = '#7A3A5A'; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(fx + sg * 24, fy + 4, 6, 8, 0, 0, TAU); c.fill(); }
  c.strokeStyle = '#7A3A5A'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(fx - 10, fy + 22); c.quadraticCurveTo(fx - 5, fy + 28, fx, fy + 22); c.quadraticCurveTo(fx + 5, fy + 28, fx + 10, fy + 22); c.stroke();
  c.fillStyle = rgba('#FF8FB5', 0.6); for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(fx + sg * 42, fy + 18, 11, 7, 0, 0, TAU); c.fill(); }
  for (const hx of [x0 + 170, x1 - 170]) vol(c, heart(hx, py + 340, 30), [hx - 32, py + 312, 64, 60], '#FFB3D0', { b: 5 });
}

export function room() {
  const [cv, c] = cvs(ROOM.w, ROOM.h); c.translate(ROOM.fx, ROOM.fy);
  const [bg, b] = cvs(ROOM.w, ROOM.h); b.translate(ROOM.fx, ROOM.fy); backdrop(b);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'blur(5px)'; c.drawImage(bg, 0, 0); c.restore();
  c.fillStyle = rgba('#F6E2F4', 0.18); c.fillRect(-ROOM.fx, -ROOM.fy, ROOM.w, ROOM.h);
  cabinet(c);
  inside(c);
  panel(c);
  return cv;
}

/** ชั้นหน้าสุด: เงาในขอบกระจก + แสงสะท้อนเฉียง + ขอบล่าง + กล่องกระจกช่องรับของ */
export function front() {
  const [fx, fy, fw, fh] = FRONT_AT, [cv, c] = cvs(fw, fh); c.translate(-fx, -fy);
  const { win, chute } = M;
  c.save(); c.beginPath(); c.roundRect(win.x, win.y, win.w, win.h, 26); c.clip();
  c.lineWidth = 40; c.filter = 'blur(14px)'; c.strokeStyle = 'rgba(150,80,150,.28)'; c.beginPath(); c.roundRect(win.x - 10, win.y - 10, win.w + 20, win.h + 20, 34); c.stroke(); c.filter = 'none';
  c.globalCompositeOperation = 'screen';
  for (const [x, w, a] of [[win.x + 150, 70, 0.22], [win.x + 260, 26, 0.18], [win.x + win.w - 230, 90, 0.14]]) {
    c.save(); c.translate(x, win.y); c.transform(1, 0, -0.42, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, win.h); c.restore();
  }
  const tg = c.createLinearGradient(win.x, win.y, win.x + 300, win.y + 300); tg.addColorStop(0, 'rgba(255,255,255,.3)'); tg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = tg; c.fillRect(win.x, win.y, 400, 400);
  c.restore();
  // กล่องกระจกช่องรับของ
  const bx = chute.x0 + 6, bw = chute.x1 - chute.x0 + 4, by = chute.top, bh = M.floor - chute.top + 16;
  c.save();
  c.fillStyle = 'rgba(255,246,252,.16)'; c.beginPath(); c.roundRect(bx, by, bw, bh, 14); c.fill();
  c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(bx + 8, by); c.lineTo(bx + bw - 8, by); c.stroke();
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.moveTo(bx + bw, by + 10); c.lineTo(bx + bw, by + bh); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(bx + 22, by + 20); c.lineTo(bx + 22, by + bh - 20); c.stroke();
  const ax = bx + bw / 2, ay = by + 36; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(ax - 22, ay); c.lineTo(ax + 22, ay); c.lineTo(ax, ay + 24); c.closePath(); c.fill();
  c.restore();
  // ขอบล่างของกรอบกระจก (บังก้นกองของ)
  vol(c, rr(win.x - 14, win.y + win.h - 14, win.w + 28, 48, 24), [win.x - 14, win.y + win.h - 14, win.w + 28, 48], '#FFCFE3', { b: 7, lo: 0.3 });
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.roundRect(win.x + 30, win.y + win.h - 8, win.w - 60, 6, 3); c.fill();
  return cv;
}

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
