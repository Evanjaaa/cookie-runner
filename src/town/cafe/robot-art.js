// src/town/cafe/robot-art.js
// ─────────────────────────────────────────────────────────────
// หุ่นยนต์แมวประจำโต๊ะ (ผู้ใช้ 22 ธ.ค. 2026 · ตามแบบ "หุ่นยนต์แมวพาสเทล เสิร์ฟและเก็บจาน")
//   ร่างเสิร์ฟ = ตู้ชั้นวางอาหาร · ร่างเก็บจาน = ช่องจานเปื้อน + ตู้น้ำยา + ผ้าเช็ดโต๊ะ · สีเดียวกับโต๊ะ
//   แขนยืด-หดจากช่องข้างตัวได้อิสระ (arm: จุดมืออยู่ตรงไหนก็ได้ · out = 0 เก็บมือเข้าช่อง)
// วาดเป็นสองชั้น: ตัว (หลังโต๊ะ) / แขน + ของในมือ (หน้าโต๊ะ) · หน่วยโลก · ล้อแตะพื้น = 0,0
// หันซ้าย–ขวาแบบนุ่ม: f = -1..1 เลื่อนหน้าปัด/แผงข้างจริง ไม่ใช่พลิกภาพ
// ─────────────────────────────────────────────────────────────
import { G, P, E, R, inside, paw, catShape, THEMES, TAU } from './parts.js';
import { drawDish } from './food-art.js';
import { T, TABLES, BOT_HOME, MOVING, onTable } from './rules.js';
import { catOf } from './menu.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ramp = (u, a, b) => ease((u - a) / (b - a));
const back = (u) => { u = clamp(u); const k = 1.7; return 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2; };
const mix = (a, b, u) => a + (b - a) * u;

/** ที่วางของบนโต๊ะ (จากกลางโต๊ะ) ของที่นั่ง si ตามหมวด · s = สเกลภาพอาหาร */
export function slotPos(si, id) {
  const d = si ? 1 : -1, k = catOf(id)?.id;
  return k === 'main' ? { x: d * 30, y: -40.4, s: 0.156, z: 2 } : k === 'drink' ? { x: d * 47, y: -48, s: 0.148, z: 1 } : { x: d * 17, y: -49.6, s: 0.128, z: 0 };
}

/** ของที่เก็บแล้วในตู้: จาน/ชามซ้อนกันฝั่งซ้าย (คราบสีตามเมนู) · แก้วเปล่าตั้งฝั่งขวา ไม่กลายเป็นจาน (ผู้ใช้ 22 ธ.ค.) */
const STAIN = { omurice: '#F0B93E', salmon: '#F28E6C', curry: '#A8662F', ebi: '#E2A04A', steak: '#8A5239', pancake: '#E5A04C', fries: '#E4573F', taiyaki: '#C08150', cake: '#FF9DB8', mochi: '#B3CB7A',
  friedrice: '#F0C16C', ramen: '#C07C35', spaghetti: '#D6452F', pizza: '#EDA24A', chickenrice: '#D9B98C', donut: '#FF9CC0', pudding: '#B8641F', nugget: '#E8583F', icecream: '#FFB4C8', mangorice: '#7FB457' };
function dirtyRack(c, cx, ids) {
  const cups = ids.filter((id) => catOf(id)?.id === 'drink'), flat = ids.filter((id) => catOf(id)?.id !== 'drink');
  const px = cups.length ? cx - (cups.length > 1 ? 9 : 7.5) : cx, rx = cups.length > 1 ? 8.8 : cups.length ? 10 : 13; let y = -55.6;
  flat.slice(0, 4).forEach((id, i) => {
    const x = px + (i % 2 ? 0.7 : -0.5), col = STAIN[id] || '#E5A04C';
    if (id === 'curry' || id === 'ramen') {   // ชามแกง ชามราเมน
      P(c, `M${x - rx * 0.8} ${y - 4.2} Q${x - rx * 0.62} ${y + 0.8} ${x} ${y + 0.8} Q${x + rx * 0.62} ${y + 0.8} ${x + rx * 0.8} ${y - 4.2}Z`, G(c, x - rx, 0, x + rx, 0, '#FFFDF9', '#E3CBD0')); E(c, x, y - 4.2, rx * 0.8, 1.7, id === 'ramen' ? '#F9BAC3' : '#FFFFFF'); E(c, x, y - 4, rx * 0.62, 1.1, col); y -= 4.6;
    } else { E(c, x, y, rx, 2.3, '#D3B4BC'); E(c, x, y - 0.9, rx, 2.1, '#FFFDF9'); E(c, x, y - 0.8, rx * 0.66, 1.2, '#F0E0E2'); E(c, x + (i % 2 ? -2.4 : 2), y - 0.9, rx * 0.3, 0.75, col); E(c, x + (i % 2 ? 2.8 : -3), y - 0.6, 0.8, 0.45, col); y -= 2.5; }
  });
  if (flat.length) { c.save(); c.translate(px - 1, y + 0.4); c.rotate(-0.12); R(c, -rx * 0.62, -0.7, rx * 1.1, 1.1, 0.5, '#B9A9BC'); R(c, rx * 0.4, -1.3, 3.6, 2.2, 1, '#D9CCDC'); c.restore(); }   // ส้อมพาดบนสุด
  cups.slice(0, 2).forEach((id, i) => { c.save(); c.translate(cx + (cups.length > 1 ? 5.2 + i * 8.8 : 10), -54.2 + (i ? 0.3 : 0)); c.scale(0.097, 0.097); drawDish(c, id, 1); c.restore(); });
}
// ── ตัวหุ่น ────────────────────────────────────────────────────
// โครงตามแบบ: เปลือกครีมทั้งตัว + ฝาครอบหัวสี (หูเป็นเนื้อเดียวกับหัว) + แผงข้างสี · หันข้าง = หน้ากับตู้เลื่อนไปทางที่หัน แผงข้างอีกฝั่งกว้างขึ้น
const CX = (f) => f * 7, FW = 21.5;   // กลางหน้าตู้ / ครึ่งความกว้างกรอบหน้าตู้
const farOf = (f, d) => clamp(f * d);   // 1 = ฝั่งที่หันไป (มองเห็นแคบ)
const SHOULDER = (f, d) => [d * 27.5 + f * 3.4, -62];
/** ตราหัวแมวกลม ๆ (ฐานตู้ · ประตูตู้) */
const BADGE = 'M-7 0.4 C-7.7 -3.6 -7.5 -7.4 -6.5 -8.5 C-5.8 -9.2 -4.2 -7.6 -3.1 -6.7 Q0 -7.6 3.1 -6.7 C4.2 -7.6 5.8 -9.2 6.5 -8.5 C7.5 -7.4 7.7 -3.6 7 0.4 C6.4 4.8 3.7 6.2 0 6.2 C-3.7 6.2 -6.4 4.8 -7 0.4Z';
function badge(c, x, y, k, col) { c.save(); c.translate(x, y); c.scale(k * 1.1, k); P(c, BADGE, col); c.restore(); }
/** จุดของหูข้าง d: ฐานนอก a → ปลาย t → ฐานใน i */
const earOf = (d, f, ear) => { const q = farOf(f, d); return { ax: d * (24.3 - q), tx: d * (17.6 - q * 1.6 + ear * 22 * (d > 0 ? 1 : 0.6)) + f * 2, ty: -121.5 + q * 1.8, ix: d * (6.2 + q * 2.6) + f * 1.6 }; };
function shell(hb, f, ear) {
  const L = earOf(-1, f, ear), Q = earOf(1, f, ear);
  return new Path2D(`M${-hb} -15 C${-hb - 1} -44 -29.6 -76 -26.6 -90 C-26 -94 ${L.ax - 0.6} -98 ${L.ax} -102 C${L.ax + 1.4} -110 ${L.tx - 4.2} ${L.ty + 6} ${L.tx - 2.6} ${L.ty + 2.1} Q${L.tx} ${L.ty - 1.8} ${L.tx + 2.8} ${L.ty + 1.9} C${L.tx + 6} ${L.ty + 6} ${L.ix - 3} -112.4 ${L.ix} -109.6 Q${f * 1.6} -110.8 ${Q.ix} -109.6 C${Q.ix + 3} -112.4 ${Q.tx - 6} ${Q.ty + 6} ${Q.tx - 2.8} ${Q.ty + 1.9} Q${Q.tx} ${Q.ty - 1.8} ${Q.tx + 2.6} ${Q.ty + 2.1} C${Q.tx + 4.2} ${Q.ty + 6} ${Q.ax - 1.4} -110 ${Q.ax} -102 C${Q.ax + 0.6} -98 26 -94 26.6 -90 C29.6 -76 ${hb + 1} -44 ${hb} -15 C${hb} -7.4 ${hb - 7} -4.8 0 -4.8 C${-hb + 7} -4.8 ${-hb} -7.4 ${-hb} -15Z`);
}
/** ขวดสเปรย์หัวฉีด (ก้นขวด = 0,0 · หัวฉีดชี้ +x · สูง 18) · press = 0..1 กดไก */
export const NOZZLE = [7.4, -16.4], GRIP = [0, -6.6];
function sprayBottle(c, th, press = 0) {
  const body = P(c, 'M-4.6 -1.6 Q-4.6 0 -3 0 H3 Q4.6 0 4.6 -1.6 V-7.4 C4.6 -9.8 2 -10 2 -11.8 H-2 C-2 -10 -4.6 -9.8 -4.6 -7.4Z', G(c, -4.6, 0, 4.6, 0, th.bot[0], th.bot[1], th.bot[2]));
  inside(c, body, () => { c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(-5, -9.6, 10, 2); R(c, -3.5, -8.6, 1.3, 6.4, 0.65, 'rgba(255,255,255,.72)'); });
  R(c, -2.6, -6.4, 5.4, 4.6, 1.4, '#FFFDF6'); badge(c, 0.1, -4, 0.24, th.pad);
  R(c, -2.5, -13, 5, 1.7, 0.6, th.trim[2]);
  P(c, `M${3.2 - press * 0.5} -15 Q${5 - press * 1.6} -13.6 ${4.4 - press * 1.8} -11`, null, th.trim[2], 1.5);
  P(c, 'M-2.4 -12.9 L-3.3 -16 Q-3.6 -18 -1.8 -18 H4.4 Q6 -18 6 -17 V-15.8 Q6 -14.9 5 -14.9 H2.7 L2.2 -12.9Z', G(c, 0, -18, 0, -13, '#FFFFFF', '#F6EFF7', '#D8C8DC'));
  R(c, 5.7, -17.4, 1.7, 1.9, 0.5, th.pad);
}
function smallBottle(c, th) {
  R(c, -2.5, -8.4, 5, 8.4, 1.5, G(c, -2.5, 0, 2.5, 0, '#FFF6D6', '#FFE39A', '#EDBE68')); R(c, -1.7, -10.8, 3.4, 2.7, 0.8, th.pad); R(c, -1.7, -5.8, 3.4, 2.6, 0.6, 'rgba(255,255,255,.85)');
}
/** ที่วางอาหารบนชั้น: กระจายสองชั้น ย่อให้พอดีช่องเสมอ · x จากกลางตู้ */
const WIDE = (id) => (catOf(id)?.id === 'drink' ? 10 : 21);
function shelfSpots(ids) {
  const n = ids.length, top = n < 2 ? n : Math.ceil(n / 2), out = [];
  [[0, top, -52.5], [top, n, -31.5]].forEach(([a, b, y]) => {
    const list = ids.slice(a, b), sum = list.reduce((w, id) => w + WIDE(id) + 1, -1), k = Math.min(1, 34 / Math.max(1, sum)); let x = -sum * k / 2;
    for (const id of list) { const w = WIDE(id) * k; out.push({ x: x + w / 2, y: y + 0.8, s: (catOf(id)?.id === 'drink' ? 0.09 : 0.105) * k }); x += w + k; }
  });
  return out;
}
function face(c, x, y, o) {
  c.save(); c.translate(x, y); c.lineCap = c.lineJoin = 'round';
  const ink = '#6B4552';
  for (const d of [-1, 1]) {
    const ex = d * 8.4;
    if (o.mood === 'happy') P(c, `M${ex - 3.6} 0.6 Q${ex} -5.4 ${ex + 3.6} 0.6`, null, ink, 1.9);
    else if (o.blink) P(c, `M${ex - 3} 0 H${ex + 3}`, null, ink, 1.7);
    else { E(c, ex, -1, 2.7, 3.7, ink); E(c, ex - 0.9, -2.6, 1.1, 1.3, '#fff'); E(c, ex + 0.8, 0.6, 0.6, 0.7, 'rgba(255,255,255,.8)'); }
    E(c, d * 12.6, 4.4, 2.9, 1.7, 'rgba(255,140,158,.6)');
    P(c, `M${d * 14.2} 0.4 l${d * 3.4} -1 M${d * 14.2} 2.8 l${d * 3.2} 0.7`, null, 'rgba(107,69,82,.75)', 0.9);
  }
  const m = clamp(o.mouth || 0);
  P(c, 'M-3.4 2.6 Q-1.8 5 0 3.2 Q1.8 5 3.4 2.6', null, ink, 1.4);
  if (m > 0.05) { const p = P(c, `M-2.6 3.9 Q0 ${4.4 + m} 2.6 3.9 Q2.6 ${5 + 4.6 * m} 0 ${5 + 4.8 * m} Q-2.6 ${5 + 4.6 * m} -2.6 3.9Z`, '#8A3F50'); inside(c, p, () => E(c, 0, 5.4 + 4.4 * m, 2, 1.9, '#FF93A2')); }
  c.restore();
}
/**
 * ตัวหุ่น (ไม่รวมแขน) — o = { form: 'serve'|'clear', f, roll, mood, blink, mouth, ear, shelf: [{ id, gone }], dirty: [รหัสที่เก็บแล้ว], bottleOut: ขวดสเปรย์อยู่ในมือ }
 */
export function drawBotBody(c, th, o) {
  const f = o.f, serve = o.form !== 'clear', hb = serve ? 33 : 36.5, cx = CX(f);
  c.lineCap = c.lineJoin = 'round';
  // ล้อสามล้อ (หมุนตามระยะ) โผล่ใต้ฐานครึ่งล้อ
  for (const x of [-20, 0, 20]) {
    const wx = x + f * 1.5;
    E(c, wx, -4.4, 5.8, 5.8, '#7E6A7A'); E(c, wx, -4.4, 3.5, 3.5, '#A995A6');
    c.save(); c.translate(wx, -4.4); c.rotate((o.roll || 0) / 6); P(c, 'M-2.6 0 H2.6 M0 -2.6 V2.6', null, '#D9CBD6', 1); c.restore();
  }
  const body = shell(hb, f, o.ear || 0);
  P(c, body, G(c, 0, -108, 0, -6, th.trim[0], th.trim[1], th.trim[1], th.trim[2]));
  inside(c, body, () => {
    const xl = cx - FW - farOf(f, -1) * 11, xr = cx + FW + farOf(f, 1) * 11, skin = G(c, -hb, -118, hb * 0.7, -24, ...th.bot), edge = th.bot[2] + '8C';   // ตะเข็บนุ่ม ๆ ไม่ใช่เส้นขอบเข้ม
    // ฝาครอบหัว + หู โอบกรอบหน้า
    const cap = new Path2D(`M-60 -75 H${xl} V-91 C${xl} -100.5 ${xl + 6} -104.4 ${xl + 15} -104.4 H${xr - 15} C${xr - 6} -104.4 ${xr} -100.5 ${xr} -91 V-75 H60 V-140 H-60Z`);
    P(c, cap, skin); P(c, `M-60 -75 H${xl} V-91 C${xl} -100.5 ${xl + 6} -104.4 ${xl + 15} -104.4 H${xr - 15} C${xr - 6} -104.4 ${xr} -100.5 ${xr} -91 V-75 H60`, null, edge, 0.9);
    for (const d of [-1, 1]) {
      const e = earOf(d, f, o.ear || 0), bo = mix(e.ax, e.ix, 0.24), bi = mix(e.ax, e.ix, 0.74), ax = e.tx, ay = e.ty + 5.8;
      P(c, `M${bo} -105.2 C${bo + d * 0.4} -110 ${ax + d * 2.8} ${ay + 3.4} ${ax + d * 1.3} ${ay + 1} Q${ax} ${ay - 0.9} ${ax - d * 1.5} ${ay + 1} C${ax - d * 3.6} ${ay + 4} ${bi + d * 0.8} -110.6 ${bi} -108.2 Q${mix(bo, bi, 0.5)} -104.4 ${bo} -105.2Z`, G(c, 0, ay, 0, -103, th.trim[2], th.trim[1], th.trim[0]));
      // แผงข้าง: โชว์กว้างฝั่งที่หันหลังให้ + รอยอุ้งเท้าเต็มรอย
      const xi = cx + d * (FW + 1.3 + farOf(f, d) * 11), w = hb - d * xi;
      if (w > 1.5) {
        const p = new Path2D(); p.roundRect(d > 0 ? xi : -60, -73.2, d > 0 ? 60 - xi : 60 + xi, 46.4, d > 0 ? [6.5, 0, 0, 4.5] : [0, 6.5, 4.5, 0]); P(c, p, skin, edge, 0.9);
        if (w > 11) { c.save(); c.globalAlpha *= clamp((w - 11) / 3); paw(c, (xi + d * (hb - 0.6)) / 2 - d * 0.6, -34.4, Math.min(0.6, w / 27), th.trim[1]); c.restore(); }
      }
      // แสงนุ่มบนไหล่ฝาครอบ (อยู่ในเนื้อ)
      const lit = clamp(-f * d) * 0.62;
      if (lit > 0.05) P(c, `M${d * 24} -84.5 C${d * 23.7} -89 ${d * 23} -93 ${d * 22} -96.6`, null, `rgba(255,255,255,${lit})`, 1.9);
    }
    E(c, f * 1.6, -107.4, 5.6, 0.95, 'rgba(255,255,255,.55)');
    // ฐานครีม: ขอบบนนูน + เงาใต้ขอบ
    c.fillStyle = G(c, 0, -26, 0, -4.8, th.trim[0], th.trim[1], th.trim[2]); c.fillRect(-44, -26, 88, 23); c.fillStyle = G(c, 0, -26.8, 0, -24.4, 'rgba(150,95,95,.26)', 'rgba(150,95,95,0)'); c.fillRect(-44, -26.8, 88, 2.6);
    badge(c, cx + f * 8, -15, 0.66, th.pad);
    c.fillStyle = G(c, -hb, 0, hb, 0, [0, 'rgba(120,56,104,.17)'], [0.26, 'rgba(120,56,104,0)'], [0.76, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.22)']); c.fillRect(-44, -126, 88, 124);
  });
  // จอหน้า (ฝังในกรอบครีม)
  const fx = f * 6.2;
  R(c, fx - 19.7, -101.1, 39.4, 26.2, 12.7, G(c, 0, -101, 0, -75, th.bot[2] + 'CC', th.bot[1])); R(c, fx - 18.6, -100, 37.2, 24, 11.6, G(c, 0, -100, 0, -76, '#FFFFFF', '#FFFBF4', '#F9ECE6'));
  face(c, fx, -88.5, o);
  // ช่องกลางตัว
  const ox = cx - 18.5, W = 37, dark = [[0, '#7A6069'], [0.55, '#917680'], [1, '#A98E92']];
  const hole = (x, y, w, h, r, draw) => {   // ช่องเว้า: ขอบครีมนูน + เงาใน + แสงอุ่นจากด้านบน
    R(c, x - 1.1, y - 1.1, w + 2.2, h + 2.2, r + 1.1, th.trim[2]);
    const p = new Path2D(); p.roundRect(x, y, w, h, r); P(c, p, G(c, 0, y, 0, y + h, ...dark));
    inside(c, p, () => {
      const side = f * 4.4; c.fillStyle = 'rgba(255,228,214,.2)'; if (side > 0) c.fillRect(x + w - side, y, side, h); else c.fillRect(x, y, -side, h);   // ผนังข้างในฝั่งที่หันไป
      c.fillStyle = G(c, 0, y, 0, y + 11, 'rgba(255,226,172,.72)', 'rgba(255,226,172,0)'); c.fillRect(x, y, w, 11);
      draw();
    });
  };
  const board = (y) => { c.fillStyle = G(c, 0, y + 3, 0, y + 7, 'rgba(58,34,48,.34)', 'rgba(58,34,48,0)'); c.fillRect(ox, y + 3, W, 4); R(c, ox - 2, y, W + 4, 3.3, 1.2, G(c, 0, y, 0, y + 3.3, '#FFFFFF', th.trim[1], th.trim[2])); };
  if (serve) {
    hole(ox, -71, W, 42.6, 5, () => {
      const list = (o.shelf || []).map((q) => (typeof q === 'string' ? { id: q } : q)), at = shelfSpots(list.map((q) => q.id));
      board(-52.5); board(-31.5);
      list.forEach((q, i) => { if (q.gone) return; c.save(); c.translate(cx + at[i].x, at[i].y); c.scale(at[i].s, at[i].s); drawDish(c, q.id, 0); c.restore(); });
    });
  } else {
    hole(ox, -71, W, 17.6, 5, () => dirtyRack(c, cx, o.dirty || []));
    R(c, ox - 2.6, -54.2, W + 5.2, 4, 2, G(c, 0, -54.2, 0, -50.2, ...th.bot)); R(c, ox - 0.6, -53.5, W * 0.6, 0.9, 0.45, 'rgba(255,255,255,.6)');
    hole(ox + 23.2, -48.6, 13.8, 20.4, 3.2, () => {
      if (!o.bottleOut) { c.save(); c.translate(ox + 28, -28.8); c.scale(0.98, 0.98); sprayBottle(c, th); c.restore(); }
      c.save(); c.translate(ox + 34.2, -28.8); smallBottle(c, th); c.restore();
    });
    R(c, ox - 1.1, -49.7, 22.8, 22.6, 4, th.trim[2]); R(c, ox - 0.2, -48.8, 21, 20.8, 3.4, G(c, 0, -49, 0, -28, th.trim[0], th.trim[1]));
    badge(c, ox + 9, -37.6, 0.72, th.pad); R(c, ox + 17.4, -41.8, 1.7, 7, 0.85, '#A78D96');
  }
  // ช่องแขนบนแผงข้าง (ฝั่งที่หันไป แขนออกมาจากหลังตัว ไม่เห็นช่อง)
  for (const d of [-1, 1]) {
    const [sx, sy] = SHOULDER(f, d), a = 1 - clamp((f * d - 0.12) * 5); if (a < 0.02) continue;
    c.save(); c.globalAlpha *= a; E(c, sx, sy, 5.8, 6.6, th.trim[2]); E(c, sx, sy, 5, 5.8, '#8D7785'); E(c, sx, sy + 0.5, 4.1, 4.8, '#6A5564'); c.restore();
  }
}
/**
 * แขนยืด-หดได้: จากช่องข้างตัว d (-1 ซ้าย · 1 ขวา) ไปถึงมือ (hx, hy) · bend = ระยะข้อศอกโค้งลง · hold = วาดของในมือก่อนอุ้งมือ
 */
export function drawBotArm(c, th, f, d, hx, hy, bend = 9, hold = null, rot = 0) {
  const [sx, sy] = SHOULDER(f, d), dist = Math.hypot(hx - sx, hy - sy);
  c.lineCap = c.lineJoin = 'round';
  if (dist > 3) {
    const mx = (sx + hx) / 2 + d * Math.min(10, dist * 0.2), my = (sy + hy) / 2 + bend * Math.min(1, dist / 18);
    const at = (u) => { const v = 1 - u; return [v * v * sx + 2 * v * u * mx + u * u * hx, v * v * sy + 2 * v * u * my + u * u * hy]; };
    const part = (a, b) => { const p = at(a), q = at(b), k = (m0, m1, m2) => (1 - a) * (1 - b) * m0 + (a * (1 - b) + b * (1 - a)) * m1 + a * b * m2; return `M${p[0]} ${p[1]} Q${k(sx, mx, hx)} ${k(sy, my, hy)} ${q[0]} ${q[1]}`; };
    const all = new Path2D(part(0, 1));
    P(c, all, null, th.trim[2], 8); P(c, all, null, th.trim[1], 6.4);
    c.save(); c.translate(-0.9, -1); P(c, part(0.14, 0.9), null, 'rgba(255,255,255,.75)', 1.7); c.restore();
    const n = Math.max(3, Math.round(dist / 6));   // ปล้องแขน ยิ่งยืดยิ่งหลายปล้อง (โค้งตามท่อ)
    for (let i = 1; i < n; i++) {
      const u = i / n, v = 1 - u, [x, y] = at(u), tx = 2 * v * (mx - sx) + 2 * u * (hx - mx), ty = 2 * v * (my - sy) + 2 * u * (hy - my), l = Math.hypot(tx, ty) || 1, ex = tx / l, ey = ty / l;
      P(c, `M${x - ey * 3.3} ${y + ex * 3.3} Q${x + ex * 1.7} ${y + ey * 1.7} ${x + ey * 3.3} ${y - ex * 3.3}`, null, 'rgba(176,128,122,.5)', 0.9);
    }
  }
  if (hold) hold(c);
  E(c, hx, hy, 6.9, 6.7, th.trim[2]); E(c, hx - 0.2, hy - 0.3, 6.2, 6, G(c, hx - 5, hy - 6, hx + 5, hy + 6, ...th.trim));
  paw(c, hx, hy - 0.8, 0.44, th.pad, rot);
}
function cloth(c, th, x, y, wave) {
  P(c, `M${x - 9} ${y - 3} C${x - 4} ${y - 6} ${x + 5} ${y - 6} ${x + 9} ${y - 3} C${x + 13} ${y} ${x + 11 + wave} ${y + 3} ${x + 6} ${y + 2.6} C${x + 2} ${y + 5} ${x - 4} ${y + 4.6} ${x - 7} ${y + 2.6} C${x - 13} ${y + 3} ${x - 12} ${y - 1} ${x - 9} ${y - 3}Z`, G(c, x, y - 6, x, y + 5, ...th.cloth));
  P(c, `M${x - 6} ${y - 1} Q${x} ${y - 4} ${x + 6} ${y - 1}`, null, 'rgba(255,255,255,.7)', 1.2);
}

// ── ท่าทางตามเส้นเวลา ───────────────────────────────────────────
const SAY = { serve: { greet: 'มาแล้วเมี้ยว!', bye: 'ทานให้อร่อยนะ~' }, clear: { greet: 'ขอเก็บจานน้า', spray: ['ฟื้ด', 'ฟื้ด ฟื้ด'], wipe: 'ขัดๆ ถูๆ', bye: 'สะอาดวิ้ง!' } };
/** จังหวะกดสเปรย์สองที (สัดส่วนของขั้น spray) — เสียงใน index.js ใช้ค่าเดียวกัน */
export const SQUIRT = [0.4, 0.58];
/** ท่าของหุ่นตอนนี้จาก botAt() — ใช้ทั้งตัว แขน ของในมือ ฟองคำพูด เสียง */
export function botPose(b, ti, now) {
  const { job, step, u, steps } = b, tx = TABLES[ti].x, serve = job.k === 'serve', ms = now - step.t0;
  const p = { form: serve ? 'serve' : 'clear', x: b.x, y: -2, sc: 1, a: 1, f: step.si ? 0.75 : -0.75, lean: 0, hop: 0, sq: 0, mood: 'open', mouth: 0, ear: Math.sin(now * 0.004) * 0.03, blink: now % 3300 < 130, roll: b.x, say: '', shelf: [], dirty: [], arms: [null, null], carry: null, spark: null, bottle: null, mists: [], wet: null, k: step.k };
  // ของที่ยังอยู่บนชั้น / จานที่เก็บเข้าตู้แล้ว
  for (const s of steps) {
    if (s.k === 'place') p.shelf.push({ id: s.id, gone: !(now < s.t0 || (s === step && u < 0.14)), of: s });
    if (s.k === 'pick' && (now >= s.t1 || (s === step && u > 0.86))) p.dirty.push(s.id);
  }
  const rest = (d, k = 0) => [d * (33.5 + k), -44 + k * 0.4];   // แขนปล่อยข้างตัวตอนเดินทาง
  const near = (si, i) => { const d = si ? 1 : -1, q = i ? 1 : -1; return q === d ? rest(q) : [q * 24, -58]; };   // ยืนที่โต๊ะ: มือฝั่งเสาร่มเก็บชิดช่องแขน ไม่พาดเสา (ผู้ใช้ 22 ธ.ค.)
  const to = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
  if (MOVING.has(step.k)) {
    if (step.k === 'in') {   // กลับเข้าร้าน: ถอยลึกเข้าประตูช้า ๆ ทั้งที่ยังเห็นเต็มตัว แล้วค่อยกลืนไปกับแสงในร้านตอนท้าย (ผู้ใช้ 22 ธ.ค.: จางเร็วไป)
      const k = ramp(u, 0.04, 0.9); p.sc = mix(1, 0.78, k); p.y = mix(-2, -8, k); p.a = 1 - ramp(u, 0.6, 1);
      p.f = mix(-0.4, 0, ramp(u, 0, 0.35)); p.mood = 'happy'; p.mouth = 0.35; p.lean = Math.sin(ms * 0.011) * 0.012 * (1 - k); p.arms = [rest(-1), rest(1)];
      return p;
    }
    const dir = Math.sign(step.b - step.a) || 1, v = 6 * u * (1 - u) / 1.5;   // เร็วสุดกลางทาง
    p.f = step.k === 'shift' ? mix(step.si ? -0.75 : 0.75, step.si ? 0.75 : -0.75, ease(u)) : dir * mix(0.4, 1, Math.min(1, v * 1.6));
    p.lean = dir * (0.055 * (1 - 2 * u) * 2 * Math.min(1, v * 2)) + Math.sin(ms * 0.011) * 0.014;
    p.hop = Math.abs(Math.sin(ms * 0.0105)) * 1.7 * Math.min(1, v * 1.4);
    p.sq = Math.sin(ms * 0.021) * 0.012 * v;
    const sw = Math.sin(ms * 0.0085) * 3.4 * Math.min(1, v), left = step.t1 - now;
    p.arms = [0, 1].map((i) => {   // ออกจากโต๊ะ/ถึงโต๊ะ: มือค่อย ๆ เปลี่ยนท่า ไม่กระโดด
      let h = rest(i ? 1 : -1, i ? -sw : sw);
      if (step.k !== 'go') h = to(near(step.k === 'shift' ? 1 - step.si : step.si, i), h, ramp(ms, 0, 240));
      if (step.k !== 'back') h = to(h, near(step.si, i), ramp(-left, -240, 0));
      return h;
    });
    p.mood = (ms % 2600) < 900 ? 'happy' : 'open';
    if (step.k === 'go' && (step.a === BOT_HOME || step.home)) {   // โผล่จากแสงในร้านตรงช่องประตู
      const home = ramp(ms, 0, 620); p.sc = mix(0.8, 1, home); p.y = mix(-7, -2, home); p.a = Math.min(1, home * 5);
      if (home < 0.5) { p.hop = 0; p.lean *= home * 2; }
    }
    if (step.k === 'go') p.f = mix(p.f, step.si ? 0.75 : -0.75, ramp(u, 0.84, 1));
    else if (step.k === 'back') p.f = mix(step.si ? 0.75 : -0.75, p.f, ramp(u, 0, 0.12));
    return p;
  }
  // แขนฝั่งที่น้องนั่ง (armI) อยู่ชั้นหลังน้องเสมอ — แขนฝั่งในโต๊ะ (inI) เท่านั้นที่ยื่นมาหน้าโต๊ะ (ผู้ใช้ 22 ธ.ค.: แขนทับหน้าน้อง)
  const d = step.si ? 1 : -1, inI = d < 0 ? 1 : 0, breathe = Math.sin(now * 0.005) * 0.5, R0 = near(step.si, inI), cx = CX(p.f);
  p.arms = [0, 1].map((i) => { const h = near(step.si, i); return [h[0], h[1] + breathe]; });
  p.front = step.k === 'greet' || step.k === 'bye' ? -1 : inI;   // โบกมือ = แขนอยู่หลังโต๊ะกับเสาร่ม · ทำงานบนโต๊ะ = แขนมาหน้าโต๊ะ
  if (step.k === 'greet') {
    p.hop = Math.sin(Math.min(1, u * 1.5) * Math.PI) * 6; p.sq = -Math.sin(Math.min(1, u * 1.5) * TAU) * 0.05;
    p.mood = 'happy'; p.mouth = Math.abs(Math.sin(ms * 0.013)); p.ear = Math.sin(ms * 0.03) * 0.16;
    const w = ramp(u, 0, 0.3) * (1 - ramp(u, 0.8, 1)); p.arms[inI] = [mix(R0[0], -d * 27.5, w), mix(R0[1], -92 + Math.sin(ms * 0.022) * 4, w)];
    p.say = SAY[job.k].greet;
  } else if (step.k === 'bye') {
    const w = ramp(u, 0, 0.2) * (1 - ramp(u, 0.86, 1));
    p.hop = Math.abs(Math.sin(u * Math.PI * 2)) * 4 * (1 - u); p.mood = 'happy'; p.mouth = Math.abs(Math.sin(ms * 0.011)) * 0.8; p.ear = Math.sin(ms * 0.025) * 0.14 * w;
    p.lean = Math.sin(ms * 0.008) * 0.05 * w;
    for (const i of [0, 1]) { const q = i ? 1 : -1, h = near(step.si, i); p.arms[i] = [mix(h[0], q * (i === inI ? 27.5 : 38), w), mix(h[1], -91 + Math.sin(ms * 0.02 + i * 2) * 4.5, w)]; }
    p.say = SAY[job.k].bye;
  } else if (step.k === 'place' || step.k === 'pick') {
    // จุดบนชั้น (ในตัวหุ่น) ↔ จุดบนโต๊ะ · ทั้งคู่เป็นพิกัดสัมพัทธ์กับหุ่น
    const s = slotPos(step.si, step.id), T1 = { x: tx + s.x - b.x, y: s.y - p.y }, i0 = p.shelf.findIndex((q) => q.of === step), from = i0 >= 0 ? shelfSpots(p.shelf.map((q) => q.id))[i0] : null, S0 = { x: cx + (from ? from.x : catOf(step.id)?.id === 'drink' ? 10 : 0), y: -54 };
    const drink = catOf(step.id)?.id === 'drink', ai = inI;
    const grip = drink ? { x: -d * 6.5, y: -8 } : { x: -d * (catOf(step.id)?.id === 'snack' ? 9 : 11), y: 0.5 };   // จับขอบจานฝั่งในโต๊ะ
    let v, g;   // v = 0 บนชั้น → 1 บนโต๊ะ · g = มือจับของอยู่แค่ไหน
    if (step.k === 'place') { v = ramp(u, 0.16, T.land); g = ramp(u, 0, 0.14) * (1 - ramp(u, T.land + 0.05, T.land + 0.24)); }
    else { v = 1 - ramp(u, T.grab, 0.86); g = ramp(u, 0, T.grab - 0.06) * (1 - ramp(u, 0.88, 1)); }
    const arc = Math.sin(v * Math.PI) * 17, x = mix(S0.x, T1.x, v), y = mix(S0.y, T1.y, v) - arc - (step.k === 'place' ? Math.sin(ramp(u, 0.14, 0.26) * Math.PI) * 2 : 0), sc = mix(from ? from.s : drink ? 0.097 : 0.105, s.s, v);
    const held = step.k === 'place' ? u >= 0.14 && u < T.land : u >= T.grab && u <= 0.86;
    p.carry = held ? { id: step.id, slot: step.slot, x, y, s: sc, r: Math.sin(ms * 0.012) * 0.05 * Math.sin(v * Math.PI), flip: step.si === 0 } : null;
    const nr = step.k === 'place' ? (u < 0.14 ? S0 : { x, y }) : (u < T.grab ? T1 : { x, y });
    p.arms[ai] = [mix(R0[0], nr.x + grip.x, g), mix(R0[1], nr.y + grip.y, g)]; p.hand = ai;
    p.lean = d * 0.045 * Math.sin(clamp(v) * Math.PI) + d * 0.03 * g;
    p.hop = step.k === 'place' ? Math.sin(ramp(u, T.land, T.land + 0.3) * Math.PI) * 2.4 : 0;
    p.mood = step.k === 'place' && u > T.land - 0.04 ? 'happy' : 'open'; p.mouth = step.k === 'place' && u > T.land ? Math.abs(Math.sin(ms * 0.014)) * 0.7 : 0.12;
    if (step.k === 'place' && u > T.land) p.spark = { x: tx + s.x, y: s.y - 14, u: (u - T.land) / (1 - T.land) };
  } else if (step.k === 'spray') {
    // หยิบขวดสเปรย์จากตู้ → ฉีดลงโต๊ะสองที "ฟื้ด ฟื้ด" (หันหัวฉีดออกจากน้อง) → เก็บขวดเข้าตู้ (ผู้ใช้ 22 ธ.ค.)
    const v = ramp(u, 0.15, 0.33) * (1 - ramp(u, 0.76, 0.92)), g = ramp(u, 0, 0.14) * (1 - ramp(u, 0.92, 1)), S0 = [cx + 9.5, -35.2], H = [tx + d * 48 - b.x, -61], held = u >= 0.14 && u < 0.92;
    const kick = SQUIRT.reduce((m, s) => Math.max(m, Math.sin(clamp((u - s) / 0.11) * Math.PI)), 0), h = [mix(S0[0], H[0], v) + d * kick * 1.6, mix(S0[1], H[1], v) - Math.sin(v * Math.PI) * 9 - kick * 0.8], rot = 0.42 * v + kick * 0.05, k = mix(0.98, 1.45, v);
    p.arms[inI] = to(R0, h, g); p.hand = inI; p.bottleOut = held; p.bottle = held ? { x: h[0], y: h[1], k, r: rot, d: v > 0.02 ? -d : 1, press: kick } : null;
    // ละออง: จากปลายหัวฉีด (คิดจากท่าขวดจริง) ลงหน้าโต๊ะ
    const nx = (NOZZLE[0] - GRIP[0]) * k, ny = (NOZZLE[1] - GRIP[1]) * k;
    for (const s of SQUIRT) { const m = (u - s) / 0.19; if (m > 0 && m < 1) p.mists.push({ u: m, x: b.x + h[0] - d * (nx * Math.cos(rot) - ny * Math.sin(rot)), y: p.y + h[1] + nx * Math.sin(rot) + ny * Math.cos(rot), tx: tx + d * 17, ty: -46 }); }
    p.wet = u > SQUIRT[0] + 0.06 ? { x: tx + d * 21, d, a: 0.6 * ramp(u, SQUIRT[0] + 0.06, SQUIRT[0] + 0.14) + 0.4 * ramp(u, SQUIRT[1] + 0.06, SQUIRT[1] + 0.14) } : null;
    p.sq = -kick * 0.018; p.ear = kick * 0.12 + Math.sin(ms * 0.004) * 0.03; p.mood = kick > 0.15 || u > 0.78 ? 'happy' : 'open'; p.mouth = 0.15 + kick * 0.7;
    if (u > SQUIRT[0] && u < 0.84) p.say = SAY.clear.spray[u > SQUIRT[1] ? 1 : 0];
  } else if (step.k === 'wipe') {
    // หยิบผ้า เช็ดวนฝั่งที่นั่งนี้ (ไม่ชนเสาร่ม) แล้ววิ้ง
    const k = ramp(u, 0, 0.14) * (1 - ramp(u, 0.84, 0.98)), a = ms * 0.0095, cxw = tx + d * 31 - b.x, hx = cxw + Math.cos(a) * 14, hy = -46.5 - p.y + Math.sin(a * 2) * 2.6;
    p.arms[inI] = [mix(R0[0], hx, k), mix(R0[1], hy, k)]; p.hand = inI; p.cloth = k > 0.05 ? { x: p.arms[inI][0], y: p.arms[inI][1] + 3.4, w: Math.sin(a) * 2 } : null;
    p.wet = u < 0.62 ? { x: tx + d * 21, d, a: 1 - ramp(u, 0.14, 0.6) } : null;
    p.lean = d * 0.03 * k + Math.cos(a) * 0.02 * k; p.mood = u > 0.7 ? 'happy' : 'open'; p.mouth = 0.2; p.ear = Math.sin(a * 2) * 0.05;
    if (u < 0.8) p.say = SAY.clear.wipe;
    if (u > 0.62) p.spark = { x: tx + d * 28, y: -56, u: (u - 0.62) / 0.38, big: 1 };
  }
  return p;
}
const enter = (c, p) => { c.translate(p.x, p.gy + p.y - p.hop); c.scale(p.sc * (1 + p.sq), p.sc * (1 - p.sq)); c.rotate(p.lean); };
/** ชั้นหลัง: ตัวหุ่น (หลังเก้าอี้/โต๊ะ) · gy = ระดับพื้น */
export function drawBot(c, p, ti, gy) {
  const th = THEMES[ti]; p.gy = gy;
  c.save(); c.globalAlpha *= p.a;
  E(c, p.x, gy + 0.5, 33 * p.sc * (1 - p.hop * 0.02), 4.6 * p.sc, 'rgba(84,44,108,.22)');
  enter(c, p);
  // แขนฝั่งที่หันไป = ออกมาจากหลังตัว · แขนที่กำลังทำงานหน้าโต๊ะไปวาดใน drawBotFront
  const far = p.f > 0.35 ? 1 : p.f < -0.35 ? 0 : -1;
  if (far >= 0 && far !== p.front) drawArms(c, th, p, [far]);
  drawBotBody(c, th, p);
  drawArms(c, th, p, [0, 1].filter((i) => i !== far && i !== p.front));
  c.restore();
}
function drawArms(c, th, p, order) {
  for (const i of order) {
    const h = p.arms[i]; if (!h) continue;
    const mine = i === p.hand, hold = !mine ? null : p.carry ? (g) => { g.save(); g.translate(p.carry.x, p.carry.y); g.rotate(p.carry.r); g.scale(p.carry.s * (p.carry.flip ? -1 : 1), p.carry.s); drawDish(g, p.carry.id, p.carry.e || 0); g.restore(); }
      : p.bottle ? (g) => { const q = p.bottle; g.save(); g.translate(q.x, q.y); g.scale(q.k * q.d, q.k); g.rotate(q.r); g.translate(-GRIP[0], -GRIP[1]); sprayBottle(g, th, q.press); g.restore(); }
        : p.cloth ? (g) => cloth(g, th, p.cloth.x, p.cloth.y, p.cloth.w) : null;
    drawBotArm(c, th, p.f, i ? 1 : -1, h[0], h[1], hold ? 4 : 8, hold, (i ? 1 : -1) * 0.2);
  }
}
/** ชั้นหน้า: หยดน้ำบนโต๊ะ + แขน + ของในมือ (หน้าโต๊ะ · เสาร่มวาดทับทีหลังใน index.js) */
export function drawBotFront(c, p, ti) {
  if (MOVING.has(p.k)) return;
  if (p.wet && p.wet.a > 0.02) {
    c.save(); c.globalAlpha *= p.wet.a * p.a;
    for (const [dx, dy, r] of [[-9, -1.5, 1.5], [-4, 2.6, 2.1], [1, -2.6, 1.3], [5, 1.2, 1.8], [10, -1.2, 2.2], [13, 3, 1.4], [17, 0.4, 1.6]]) { const x = p.wet.x + p.wet.d * dx, y = p.gy - 46.5 + dy; E(c, x, y, r * 1.35, r * 0.72, 'rgba(150,206,236,.75)'); E(c, x - r * 0.3, y - r * 0.2, r * 0.5, r * 0.24, '#FFFFFF'); }
    c.restore();
  }
  if (p.front < 0) return;
  c.save(); c.globalAlpha *= p.a; enter(c, p); drawArms(c, THEMES[ti], p, [p.front]); c.restore();
}
/** ประกายตอนวางของ / เช็ดเสร็จ + ฟองคำพูด (บนสุด) */
export function drawBotFx(c, p, gy) {
  for (const m of p.mists) {   // ละอองน้ำ: เม็ดพุ่งเป็นกรวยลงโต๊ะ + ไอฟุ้งนุ่ม
    c.save(); const dx = m.tx - m.x, dy = m.ty - m.y, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L, fade = Math.min(1, m.u * 7) * (1 - ramp(m.u, 0.55, 1));
    for (let i = 0; i < 3; i++) { const k = Math.min(1, ease(m.u * 1.5) * (0.42 + i * 0.3)), r = 3 + 11 * k * (0.7 + m.u * 0.5), x = m.x + dx * k, y = gy + m.y + dy * k, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(190,230,250,${0.8 * fade})`); g.addColorStop(1, 'rgba(205,237,252,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 26; i++) {
      const h = (i * 0.618034) % 1, w = (i * 0.754878) % 1, k = clamp(m.u * (1.5 + w * 0.9) - h * 0.42); if (k <= 0) continue;
      const q = (w - 0.5) * 27 * k, x = m.x + dx * k + px * q, y = gy + m.y + dy * k + py * q + k * k * 2, r = 0.55 + h * 0.65;
      c.globalAlpha = fade * (k >= 1 ? 1 - m.u : 0.95); E(c, x, y, r, r, i % 3 ? '#8FD0F0' : '#FFFFFF');
    }
    c.restore();
  }
  if (p.spark) {
    const { x, y, u, big } = p.spark, n = big ? 6 : 4;
    c.save(); c.fillStyle = '#FFF2B0'; c.globalAlpha = Math.sin(clamp(u) * Math.PI);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5, r = (big ? 20 : 13) * ease(u) + 3, s = (big ? 3.4 : 2.6) * (1 - u * 0.4), px = x + Math.cos(a) * r * 1.25, py = gy + y + Math.sin(a) * r * 0.62; P(c, `M${px} ${py - s} Q${px} ${py} ${px + s} ${py} Q${px} ${py} ${px} ${py + s} Q${px} ${py} ${px - s} ${py} Q${px} ${py} ${px} ${py - s}Z`, i % 2 ? '#FFFFFF' : '#FFE48A'); }
    c.restore();
  }
  if (p.say) {
    const y = gy - 137 - p.hop;
    c.save(); c.font = '700 10.5px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(p.say).width + 18;
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.roundRect(p.x - w / 2, y - 10, w, 20, 10); c.fill(); c.beginPath(); c.moveTo(p.x - 5, y + 9); c.lineTo(p.x, y + 15); c.lineTo(p.x + 5, y + 9); c.fill();
    c.fillStyle = '#7A4BB8'; c.fillText(p.say, p.x, y + 0.8); c.restore();
  }
}
/** อาหารบนโต๊ะของทั้งสองที่นั่ง (ลำดับหลัง → หน้า) */
export function dishesOn(tb, ti, now, eatenOf) {
  const out = [];
  tb.s.forEach((st, si) => st.food.forEach((f, i) => { if (onTable(tb, ti, si, i, now)) out.push({ si, i, id: f.id, e: eatenOf(st, i), land: now - f.tb, ...slotPos(si, f.id) }); }));
  return out.sort((a, b) => a.z - b.z);
}
export function drawDishes(c, list, gy, tx) {
  for (const q of list) {
    const u = clamp(q.land / 260), sq = Math.sin(u * Math.PI) * 0.12;   // วางลงแล้วเด้งนิดเดียว
    c.save(); c.translate(tx + q.x, gy + q.y + (q.dy || 0)); c.scale(q.s * (1 + sq) * (q.si ? 1 : -1), q.s * (1 - sq)); if (q.r) c.rotate(q.r); drawDish(c, q.id, q.e); c.restore();
  }
}
export { back as easeBack };
