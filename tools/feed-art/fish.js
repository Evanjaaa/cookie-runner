// tools/feed-art/fish.js — ปลาทู · แซลมอน (เต็มตัว + หั่นแล้ว 4 ชิ้น) · เขียงหูแมว · มีดอีโต้ · ข้าวรองจาน (หน้าให้อาหาร · ผู้ใช้ 17 ธ.ค. 2026)
// ชิ้นที่หั่นแล้วแต่ละชิ้นอยู่ในกรอบ 640×250 เดียวกับตัวเต็ม — วางทับกันได้พอดีก่อนแยกออกจากกัน
// ⚠ แนวหั่น CUT_X ต้องตรงกับ ART.cutX ใน src/town/feed/art.js
import { THEMES } from '../level-bg/paint.js';
import { cvs, soft } from './items.js';

const K = THEMES.room.kit;
const { TAU, rng, P, rr, el, vol, paw, heart } = K;
const WHITE = '#FFFFFF';
export const CUT_X = [0, 0.335, 0.525, 0.715, 1];

// ══ ปลาทู ══ 640×250
function fishWhole() {
  const [cv, c] = cvs(640, 250), Y = 128;
  // หาง + ครีบ
  vol(c, P((p) => { p.moveTo(496, Y); p.bezierCurveTo(530, Y - 12, 560, Y - 66, 604, Y - 82); p.quadraticCurveTo(620, Y - 84, 612, Y - 66); p.quadraticCurveTo(588, Y - 24, 590, Y); p.quadraticCurveTo(588, Y + 24, 612, Y + 66); p.quadraticCurveTo(620, Y + 84, 604, Y + 82); p.bezierCurveTo(560, Y + 66, 530, Y + 12, 496, Y); }), [496, Y - 84, 124, 168], '#8FB9D9', { b: 9, dark: '#3E6FA4' });
  vol(c, P((p) => { p.moveTo(206, Y - 70); p.quadraticCurveTo(240, Y - 118, 306, Y - 112); p.quadraticCurveTo(318, Y - 108, 310, Y - 96); p.quadraticCurveTo(312, Y - 78, 330, Y - 66); p.closePath(); }), [206, Y - 116, 124, 52], '#8FB9D9', { b: 7, dark: '#3E6FA4' });
  vol(c, P((p) => { p.moveTo(330, Y + 62); p.quadraticCurveTo(340, Y + 98, 376, Y + 100); p.quadraticCurveTo(388, Y + 98, 382, Y + 86); p.lineTo(388, Y + 52); p.closePath(); }), [330, Y + 52, 60, 50], '#A9CBE2', { b: 6, dark: '#4D7FB0' });
  const body = P((p) => { p.moveTo(34, Y + 8); p.bezierCurveTo(60, Y - 64, 168, Y - 88, 274, Y - 80); p.bezierCurveTo(380, Y - 72, 460, Y - 34, 512, Y - 12); p.quadraticCurveTo(522, Y, 512, Y + 13); p.bezierCurveTo(440, Y + 50, 360, Y + 78, 262, Y + 80); p.bezierCurveTo(150, Y + 82, 60, Y + 60, 34, Y + 8); });
  vol(c, body, [34, Y - 84, 484, 164], '#E9F1F8', { b: 17, dark: '#5E86B4', lo: 0.42 });
  c.save(); c.clip(body);
  c.save(); c.filter = 'blur(9px)'; c.fillStyle = '#5E97C9'; c.beginPath(); c.moveTo(20, Y - 10); c.bezierCurveTo(120, Y - 56, 330, Y - 46, 540, Y - 4); c.lineTo(540, Y - 120); c.lineTo(20, Y - 120); c.fill(); c.restore();
  c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(38,78,128,.5)'; c.lineWidth = 8; c.lineCap = 'round';
  for (let i = 0; i < 11; i++) { const x = 176 + i * 30; c.beginPath(); c.moveTo(x, Y - 84); c.quadraticCurveTo(x + 14, Y - 56, x - 2, Y - 34 + i * 1.4); c.stroke(); }
  c.restore();
  soft(c, 6, 0.75, WHITE, (g) => { g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(96, Y - 46); g.bezierCurveTo(190, Y - 72, 320, Y - 66, 430, Y - 32); g.stroke(); });
  soft(c, 10, 0.5, '#FFE2B8', (g) => { g.beginPath(); g.ellipse(250, Y + 58, 190, 22, 0, 0, TAU); g.fill(); });
  c.strokeStyle = 'rgba(90,130,175,.3)'; c.lineWidth = 3;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11; i++) { c.beginPath(); c.arc(206 + i * 27 + (j % 2) * 13, Y - 6 + j * 20, 11, 0.5, Math.PI - 0.5); c.stroke(); }
  c.restore();
  // เหงือก แก้ม ตายิ้มหลับ ปากยิ้ม ครีบข้าง
  soft(c, 4, 0.5, '#3E6FA4', (g) => { g.lineWidth = 7; g.beginPath(); g.arc(112, Y + 2, 54, -0.95, 0.95); g.stroke(); });
  soft(c, 5, 0.75, '#FF9DB4', (g) => { g.beginPath(); g.ellipse(108, Y + 30, 19, 11, 0, 0, TAU); g.fill(); });
  c.strokeStyle = '#2E3F66'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(98, Y + 2, 14, Math.PI + 0.25, -0.25); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(46, Y + 20); c.quadraticCurveTo(58, Y + 32, 70, Y + 24); c.stroke();
  vol(c, P((p) => { p.moveTo(172, Y + 12); p.quadraticCurveTo(220, Y + 8, 232, Y + 34); p.quadraticCurveTo(206, Y + 46, 172, Y + 12); }), [172, Y + 8, 60, 36], '#A9CBE2', { b: 5, dark: '#4D7FB0' });
  return cv;
}
// ══ แซลมอนชิ้นโต ══ 640×250
function salmonWhole() {
  const [cv, c] = cvs(640, 250), Y = 130;
  const body = P((p) => { p.moveTo(62, Y + 62); p.bezierCurveTo(40, Y + 10, 62, Y - 62, 120, Y - 76); p.bezierCurveTo(250, Y - 96, 420, Y - 92, 540, Y - 66); p.bezierCurveTo(592, Y - 48, 604, Y + 20, 582, Y + 58); p.quadraticCurveTo(572, Y + 78, 540, Y + 80); p.bezierCurveTo(400, Y + 92, 220, Y + 92, 96, Y + 82); p.quadraticCurveTo(70, Y + 80, 62, Y + 62); });
  vol(c, body, [50, Y - 88, 546, 176], '#FF9A68', { b: 18, dark: '#D94E2C', lo: 0.46, hi: 0.5 });
  c.save(); c.clip(body); c.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = 70 + i * 46;
    for (const [w, col, bl] of [[13, 'rgba(255,246,236,.9)', 1.5], [5, '#FFFFFF', 0.6]]) { c.save(); c.filter = `blur(${bl}px)`; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, Y - 98); c.bezierCurveTo(x + 40, Y - 44, x + 40, Y + 22, x - 4, Y + 96); c.stroke(); c.restore(); }
  }
  soft(c, 14, 0.5, '#D94E2C', (g) => { g.lineWidth = 26; g.beginPath(); g.moveTo(60, Y + 86); g.lineTo(590, Y + 86); g.stroke(); });
  soft(c, 8, 0.7, WHITE, (g) => { g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, Y - 56); g.bezierCurveTo(260, Y - 74, 400, Y - 72, 520, Y - 48); g.stroke(); });
  c.restore();
  return cv;
}
/** หน้าตัดของชิ้นที่หั่น (วงรีแคบ มองเฉียงจากขวา) */
function cutFace(c, x, y, rx, ry, kind) {
  const q = el(x, y, rx, ry), fishy = kind === 'fish';
  vol(c, q, [x - rx, y - ry, rx * 2, ry * 2], fishy ? '#FFE9E2' : '#FFA574', { b: 4, dark: fishy ? '#D97B86' : '#DB5A35', lo: 0.4 });
  c.save(); c.clip(q);
  if (fishy) { c.strokeStyle = 'rgba(232,140,140,.5)'; c.lineWidth = 3; for (const k of [0.72, 0.46]) { c.beginPath(); c.ellipse(x, y, rx * k, ry * k, 0, 0, TAU); c.stroke(); } c.fillStyle = WHITE; c.beginPath(); c.ellipse(x, y - 2, 4, 6, 0, 0, TAU); c.fill(); } else { c.strokeStyle = 'rgba(255,240,228,.85)'; c.lineWidth = 3.4; for (const k of [0.8, 0.54, 0.28]) { c.beginPath(); c.ellipse(x, y + ry * 0.2, rx * k, ry * k, 0, Math.PI, TAU); c.stroke(); } }
  c.restore();
}
function parts(F, kind, faces, ink) {
  const out = [F];
  for (let i = 0; i < 4; i++) {
    const [cv, c] = cvs(640, 250), a = CUT_X[i] * 640, b = CUT_X[i + 1] * 640;
    c.save(); c.beginPath(); c.rect(a, 0, b - a, 250); c.clip(); c.drawImage(F, 0, 0); c.restore();
    if (i < 3) cutFace(c, b, ...faces[i], kind);
    if (i) { c.save(); c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(a, 0, a + 26, 0); g.addColorStop(0, `rgba(${ink},.34)`); g.addColorStop(1, `rgba(${ink},0)`); c.fillStyle = g; c.fillRect(a, 0, 26, 250); c.restore(); }
    out.push(cv);
  }
  return out;
}
export const fishParts = () => parts(fishWhole(), 'fish', [[128, 15, 79], [128, 15, 72], [130, 13, 44]], '40,60,110');
export const salmonParts = () => parts(salmonWhole(), 'salmon', [[130, 17, 86], [130, 17, 88], [130, 17, 84]], '170,40,20');

// ══ เขียงหูแมว ══ 860×330
export function board() {
  const [cv, c] = cvs(860, 330), X = 430;
  const top = P((p) => { p.moveTo(72, 80); p.lineTo(92, 36); p.quadraticCurveTo(100, 16, 122, 26); p.lineTo(196, 58); p.lineTo(664, 58); p.lineTo(738, 26); p.quadraticCurveTo(760, 16, 768, 36); p.lineTo(788, 80); p.bezierCurveTo(846, 120, 850, 220, 806, 258); p.quadraticCurveTo(784, 276, 740, 278); p.lineTo(120, 278); p.quadraticCurveTo(76, 276, 54, 258); p.bezierCurveTo(10, 220, 14, 120, 72, 80); });
  soft(c, 14, 0.32, '#7A3A5E', (g) => { g.beginPath(); g.ellipse(X, 296, 380, 22, 0, 0, TAU); g.fill(); });
  c.save(); c.translate(0, 24); vol(c, top, [30, 20, 800, 260], '#D9975F', { b: 10, dark: '#8A4A2E' }); c.restore();
  vol(c, top, [30, 20, 800, 260], '#F6CF9E', { b: 15, dark: '#B8693C', lo: 0.4 });
  c.save(); c.clip(top); c.lineCap = 'round'; const r = rng(4);
  for (let i = 0; i < 13; i++) { const y = 50 + i * 19, w = 3 + r() * 5, d = [r(), r(), r()]; soft(c, 2.5, 0.3, i % 3 ? '#C98850' : '#FFF0D8', (g) => { g.lineWidth = w; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(240, y + (d[0] - 0.5) * 34, 560, y + (d[1] - 0.5) * 34, 860, y + (d[2] - 0.5) * 12); g.stroke(); }); }
  c.restore();
  for (const s of [-1, 1]) { c.fillStyle = 'rgba(255,170,190,.85)'; c.fill(heart(X + s * 318, 62, 13)); }
  c.save(); c.strokeStyle = 'rgba(160,90,50,.35)'; c.lineWidth = 6; c.stroke(rr(92, 92, 676, 162, 58)); c.restore();
  return cv;
}
// ══ มีดเชฟมุมเฉียง ══ 500×250 (ทรง/มุมตามแบบที่ผู้ใช้ส่ง 17 ธ.ค. 2026: ปลายแหลมซ้ายบน เห็นสันหนา แนวลับคม ส้นมีด ด้ามกลมเห็นก้นด้าม)
// จุดหมุนตอนหั่น = กลางคมช่วงตรง (199,159) — ตรงกับ ART.knife ใน src/town/feed/art.js
export function knife() {
  const [cv, c] = cvs(500, 250);
  // สันมีด (ความหนาด้านบน)
  vol(c, P((p) => { p.moveTo(44, 14); p.quadraticCurveTo(66, 13, 88, 18); p.lineTo(326, 113); p.lineTo(322, 126); p.lineTo(60, 26); p.closePath(); }), [44, 13, 282, 113], '#A9B4DC', { b: 3, dark: '#6A78B4', hi: 0.5 });
  // ส้นมีด (ความหนาด้านท้าย)
  vol(c, P((p) => { p.moveTo(296, 128); p.lineTo(311, 133); p.quadraticCurveTo(313, 178, 313, 212); p.quadraticCurveTo(312, 219, 306, 216); p.lineTo(294, 176); p.closePath(); }), [294, 128, 20, 92], '#A3AFDA', { b: 3, dark: '#6A78B4' });
  // หน้าใบ: ปลายมน คมโค้งแบบมีดเชฟ
  const blade = P((p) => { p.moveTo(22, 14); p.quadraticCurveTo(38, 11, 56, 16); p.lineTo(320, 119); p.lineTo(316, 139); p.lineTo(299, 132); p.lineTo(299, 176); p.lineTo(311, 214); p.quadraticCurveTo(311, 220, 304, 217); p.bezierCurveTo(212, 174, 128, 138, 78, 98); p.bezierCurveTo(48, 74, 28, 46, 15, 22); p.quadraticCurveTo(13, 16, 22, 14); });
  vol(c, blade, [13, 11, 307, 208], '#DDE5F7', { b: 10, dark: '#8290C8', lo: 0.34, hi: 0.85 });
  c.save(); c.clip(blade);
  // แนวลับคม: แถบขาวสว่างตามคม
  const bev = P((p) => { p.moveTo(36, 8); p.bezierCurveTo(52, 44, 84, 66, 128, 90); p.bezierCurveTo(190, 124, 248, 150, 300, 176); p.lineTo(320, 224); p.lineTo(0, 224); p.lineTo(0, 0); p.closePath(); });
  c.fillStyle = 'rgba(255,255,255,.78)'; c.fill(bev);
  soft(c, 2.2, 0.55, '#8B98CE', (g) => { g.lineWidth = 2.6; g.beginPath(); g.moveTo(36, 8); g.bezierCurveTo(52, 44, 84, 66, 128, 90); g.bezierCurveTo(190, 124, 248, 150, 300, 176); g.stroke(); });
  soft(c, 7, 0.3, '#9AA8DC', (g) => { g.lineWidth = 15; g.beginPath(); g.moveTo(14, 24); g.bezierCurveTo(28, 50, 48, 78, 78, 102); g.bezierCurveTo(128, 142, 212, 178, 310, 222); g.stroke(); });
  // แสงวาบสองเส้นพาดใบ
  for (const [x, w, al] of [[168, 20, 0.85], [202, 8, 0.7]]) soft(c, 2.5, al, WHITE, (g) => { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + w, 40); g.lineTo(x + w - 46, 210); g.lineTo(x - 46, 210); g.fill(); });
  c.restore();
  c.save(); c.translate(246, 119); c.transform(1, 0.39, -0.1, 0.94, 0, 0); paw(c, 0, 0, 1.25, '#AEB9E4', 0.95); c.restore();
  // คอมีดทอง
  vol(c, P((p) => { p.moveTo(318, 112); p.quadraticCurveTo(326, 108, 336, 112); p.lineTo(342, 115); p.quadraticCurveTo(326, 136, 336, 184); p.lineTo(326, 180); p.quadraticCurveTo(314, 172, 313, 148); p.quadraticCurveTo(312, 124, 318, 112); }), [312, 108, 30, 76], '#FFE09A', { b: 5, dark: '#D98E3C' });
  // ด้ามกลมม่วงวุ้น + ก้นด้าม
  const hd = P((p) => { p.moveTo(342, 111); p.lineTo(470, 162); p.quadraticCurveTo(489, 172, 488, 204); p.quadraticCurveTo(485, 236, 464, 237); p.lineTo(340, 188); p.quadraticCurveTo(326, 178, 327, 148); p.quadraticCurveTo(328, 116, 342, 111); });
  vol(c, hd, [326, 110, 162, 128], '#C9AFF7', { b: 12, dark: '#7F57CC', lo: 0.46, hi: 0.72 });
  c.save(); c.clip(hd); soft(c, 4, 0.75, WHITE, (g) => { g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(352, 128); g.lineTo(448, 167); g.stroke(); }); c.restore();
  vol(c, el(469, 200, 17, 35, -0.06), [452, 165, 34, 70], '#E3D3FF', { b: 6, dark: '#8E66D6', lo: 0.3 });
  vol(c, heart(469, 201, 12), [457, 189, 24, 24], '#FF9FC6', { b: 3 });
  for (const [x, y] of [[366, 155], [408, 172]]) vol(c, el(x, y, 7.5, 8.5, 0.2), [x - 8, y - 9, 16, 18], '#FFF4DC', { b: 2.5, dark: '#D9A066' });
  return cv;
}
// ══ ข้าวรองปลา/แซลมอนในชาม ══ 340×130
function bed(kind) {
  const [cv, c] = cvs(340, 130), r = rng(6);
  vol(c, P((p) => { p.moveTo(10, 84); p.bezierCurveTo(40, 34, 110, 20, 170, 20); p.bezierCurveTo(230, 20, 300, 34, 330, 84); p.bezierCurveTo(290, 122, 50, 122, 10, 84); }), [10, 20, 320, 100], '#FFF9EE', { b: 12, dark: '#E0A88C', lo: 0.34 });
  for (let i = 0; i < 84; i++) { const a = i * 2.39996 + r() * 0.5, q = Math.sqrt((i + 0.5) / 84), x = 170 + Math.cos(a) * q * 138, y = 70 + Math.sin(a) * q * 36; c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = 'rgba(214,160,130,.3)'; c.beginPath(); c.ellipse(0, 1.6, 8, 4.2, 0, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.ellipse(0, 0, 8, 4.2, 0, 0, TAU); c.fill(); c.restore(); }
  const leaf = (x, y, rot, s) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); vol(c, P((p) => { p.moveTo(0, 0); p.bezierCurveTo(12, -20, 40, -20, 54, 0); p.bezierCurveTo(40, 16, 12, 16, 0, 0); }), [0, -16, 54, 30], '#8CD3A4', { b: 5, dark: '#3E9A6C' }); c.restore(); };
  leaf(262, 66, -0.5, 1); leaf(268, 74, 0.35, 0.86);
  vol(c, kind === 'salmon' ? el(60, 70, 21, 17) : heart(60, 72, 18), [40, 52, 42, 38], kind === 'salmon' ? '#FFE17E' : '#FF9E5E', { b: 5, dark: '#D97A2C' });
  return cv;
}
export const beds = () => [bed('fish'), bed('salmon')];
