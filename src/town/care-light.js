// src/town/care-light.js — แสงเงาของหน้าเลี้ยงดูแบบกล้องนิ่ง (อาบน้ำ · ให้อาหาร) · ผู้ใช้ 18 ธ.ค. 2026: "เพิ่มแสงเงาแบบห้องเดินเล่น เวลายึดจากห้องเหมือนเดิม"
// เวลา = sky() ตัวเดียวกับในปราสาท (castle-sky.js · ทดสอบ ?hour=18) · ระดับแสง/เส้นแสงรอบตัว = เมนู "ภาพ" เดิม (light-fx.js · rim-light.js)
// กล้องนิ่ง เลยไม่ต้องทาแสงทับจอทุกเฟรม: อ่านแสงครั้งเดียวตอนเปิดหน้า → ห้อง = ภาพพร้อมแสง 3 เวลาที่อบไว้ ผสมตามน้ำหนักฟ้า
//   ของใช้/ภาพน้อง = ย้อมลงภาพครั้งเดียว (grade) แล้วแปะซ้ำเหมือนเดิม
import { sky, drawMoonPhase } from './castle-sky.js';
import { lightFxLevel } from './light-fx.js';
import { rimOn } from './rim-light.js';

const PAL = {   // [กลางวัน, เย็น, กลางคืน]
  lit: [[255, 253, 247], [255, 243, 230], [214, 208, 248]],      // ฝั่งรับแสง (คูณ)
  far: [[232, 226, 247], [206, 166, 200], [150, 140, 214]],      // ฝั่งไกลแสง (คูณ)
  key: [[255, 246, 214, 0.1], [255, 180, 92, 0.2], [186, 202, 255, 0.16]],   // แสงอุ่นอาบฝั่งรับแสง
  rim: [[255, 252, 230, 0.55], [255, 222, 138, 1], [214, 225, 255, 0.85]],  // เส้นแสงขอบตัว
  beam: [[255, 248, 220, 0.2], [255, 206, 132, 0.22], [198, 210, 255, 0.14]],
  line: [[255, 255, 255], [255, 240, 214], [218, 224, 255]],     // เส้นแสงขาวบนน้ำ/ขอบแก้ว
  shade: [[104, 58, 146], [92, 40, 96], [44, 30, 110]],          // สีเงาบนพื้น
  cloth: [[150, 50, 70], [128, 32, 66], [62, 34, 116]],          // สีเงาบนผ้าปูโต๊ะ
  // ผิวน้ำ (0..1): น้ำตื้น · ที่หายไปตามความลึก · ลายแสงใต้น้ำ · เงาฟ้าที่สะท้อน
  wBase: [[0.847, 0.953, 0.98], [0.97, 0.89, 0.8], [0.55, 0.62, 0.9]], wDeep: [[0.262, 0.098, 0.042], [0.2, 0.17, 0.1], [0.24, 0.24, 0.12]],
  wCau: [[1.05, 0.8, 0.62], [1.0, 0.72, 0.3], [0.62, 0.66, 0.92]], wRef: [[1, 0.933, 0.976], [1, 0.76, 0.5], [0.66, 0.64, 0.98]],
};
const BASE = { line: [255, 255, 255], shade: [104, 58, 146], cloth: [150, 50, 70], wBase: PAL.wBase[0], wDeep: PAL.wDeep[0], wCau: PAL.wCau[0], wRef: PAL.wRef[0] };

/** แสงตอนนี้ → { key, a (แรง 0..1 · 0 = ผู้เล่นปิดแสงเงา), day, dusk, night, rim, ...สีที่ผสมแล้ว } · น้ำหนักฟ้าปัดเป็น 1/8 ให้ภาพที่ย้อมไว้ใช้ซ้ำได้ */
export function readLight() {
  const S = sky(), lv = lightFxLevel(), a = [0, 0.5, 0.8, 1][lv], night = Math.round(S.night * 8) / 8, dusk = Math.min(1 - night, Math.round(S.dusk * 8) / 8), day = 1 - night - dusk, rim = a > 0 && rimOn();
  const m = (k) => PAL[k][0].map((v, i) => v * day + PAL[k][1][i] * dusk + PAL[k][2][i] * night), soft = (k) => m(k).map((v, i) => BASE[k][i] + (v - BASE[k][i]) * a), mul = (k) => m(k).map((v) => Math.round(255 - (255 - v) * a));
  return {
    key: `${lv}|${day}|${dusk}|${night}|${rim ? 1 : 0}`, a, day, dusk, night, rim, moon: S.moon,
    lit: mul('lit'), far: mul('far'), glow: m('key'), edge: m('rim'), beam: m('beam').map((v, i) => (i === 3 ? v * a : Math.round(v))),
    line: `rgb(${soft('line').map(Math.round)})`, shade: soft('shade').map(Math.round).join(','), cloth: soft('cloth').map(Math.round).join(','),
    water: { base: soft('wBase'), deep: soft('wDeep'), cau: soft('wCau'), ref: soft('wRef') },
  };
}
/** สี '#RRGGBB' ของที่วาดสด (เจลสบู่ ฯลฯ) ให้เข้ากับแสงห้อง */
export function tone(L, hex) {
  if (!L?.a) return hex;
  const n = parseInt(hex.slice(1), 16); return `#${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round((v * (L.lit[i] * 0.65 + L.far[i] * 0.35)) / 255).toString(16).padStart(2, '0')).join('')}`;
}

let TM = null, OT = null, SK = null;
const size = (c, w, h) => { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); return g; };
/**
 * ย้อมภาพหนึ่งชิ้นตามแสง L → ผืนใหม่ขนาดเท่าเดิม (out ไม่ส่ง = ผืนกลางที่ใช้ซ้ำ ต้องแปะต่อทันที)
 * skip = [[x, y, กว้าง, สูง], …] (พิกเซล) บริเวณที่ไม่ใส่เส้นแสง (หนวดน้อง — เส้นเล็ก โดนแล้วกลายเป็นสีแสงทั้งเม็ด)
 * ends = ช่วงปลายซ้ายขวา (พิกเซล) ที่ไม่มีเส้นแสง (อ่างชิ้นหน้าต่อกับชิ้นหลัง) · ux = แสงมาจากทางไหน (−1 ซ้าย .. 1 ขวา · มาจากข้างบนเสมอ) · rim = ความหนาเส้นแสงขอบ (พิกเซลของภาพ · 0 = ไม่ใส่) · k = ความแรง
 */
export function grade(src, L, { ux = 0.4, rim = 0, k = 1, ends = 0, skip = null, out = null } = {}) {
  const w = src.width, h = src.height, uy = -Math.sqrt(1 - ux * ux), o = out || (OT ??= document.createElement('canvas')), g = size(o, w, h); TM ??= document.createElement('canvas');
  g.drawImage(src, 0, 0); const cx = w / 2, cy = h / 2, R = (Math.abs(ux) * w + Math.abs(uy) * h) / 2, mix = (c) => c.map((v) => Math.round(255 - (255 - v) * k));
  const ramp = (t, st) => { const q = t.createLinearGradient(cx + ux * R, cy + uy * R, cx - ux * R, cy - uy * R); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const lay = (op, al, paint, mask = src) => { const t = size(TM, w, h); paint(t); t.globalAlpha = 1; t.globalCompositeOperation = 'destination-in'; t.drawImage(mask, 0, 0); g.globalCompositeOperation = op; g.globalAlpha = al; g.drawImage(TM, 0, 0); };   // ทาเฉพาะในรูป
  lay('multiply', 1, (t) => { t.fillStyle = ramp(t, [[0, `rgb(${mix(L.lit)})`], [0.35, `rgb(${mix(L.lit)})`], [1, `rgb(${mix(L.far)})`]]); t.fillRect(0, 0, w, h); });
  const [r, gg, b, ga] = L.glow; lay('screen', 1, (t) => { t.fillStyle = ramp(t, [[0, `rgba(${r | 0},${gg | 0},${b | 0},${(ga * L.a * k).toFixed(3)})`], [0.6, `rgba(${r | 0},${gg | 0},${b | 0},0)`]]); t.fillRect(0, 0, w, h); });
  if (rim > 0 && L.rim) {   // เส้นแสง = รูปเดิมหักรูปที่เลื่อนหนีแสง (หักสองชั้นให้ด้านในจาง ไม่เป็นขอบตัด)
    let sil = src; if (skip) { sil = SK ??= document.createElement('canvas'); const s = size(sil, w, h); s.drawImage(src, 0, 0); for (const q of skip) s.clearRect(...q); }   // รูปที่ตัดหนวดออก (หนวดไม่รับแสง และไม่บังแสงขอบหัว)
    const [er, eg, eb, ea] = L.edge, band = (op, al, cuts, up = 0) => lay(op, Math.min(1, al * ea * (0.55 + 0.45 * L.a) * k), (t) => {
      t.fillStyle = `rgb(${[er, eg, eb].map((v) => Math.round(v + (255 - v) * up))})`; t.fillRect(0, 0, w, h); t.globalCompositeOperation = 'destination-out'; for (const [d, q] of cuts) { t.globalAlpha = q; t.drawImage(sil, -ux * rim * d, -uy * rim * d); }
      if (ends) { t.globalAlpha = 1; const f = t.createLinearGradient(0, 0, w, 0), e = ends / w; for (const [p, q] of [[0, 1], [e * 0.6, 1], [e, 0], [1 - e, 0], [1 - e * 0.6, 1], [1, 1]]) f.addColorStop(p, `rgba(0,0,0,${q})`); t.fillStyle = f; t.fillRect(0, 0, w, h); }
    }, sil);
    band('screen', 0.42, [[1.6, 0.35], [2.6, 0.4], [3.8, 0.5], [5, 1]]);   // แสงนุ่มด้านในขอบ
    band('source-atop', 1, [[0.8, 0.3], [1.1, 0.5], [1.5, 1]], 0.3);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-over';
  return o;
}

/** ชื่อภาพห้องที่ต้องโหลดสำหรับแสงนี้ (โหลดเฉพาะเวลาที่ใช้) · base = ชื่อภาพห้องตอนไม่ใส่แสง */
export const roomNames = (L, base = 'room') => [base, L.dusk > 0 && 'win-dusk', L.night > 0 && 'win-night', ...(L.a > 0 ? ['day', 'dusk', 'night'].map((p) => L[p] > 0 && `lit-${p}`) : []), L.a > 0 && 'beam'].filter(Boolean);
/** รวมห้องเป็นผืนเดียว: ห้องเดิม + ฟ้าตามเวลา + ห้องพร้อมแสงตามระดับ + ดวงจันทร์ข้างขึ้นข้างแรมจริง · R = { base ชื่อภาพห้อง, k (ย่อจากหน่วยห้อง), win: [x, y] มุมแผ่นหน้าต่าง, moon: [x, y, r] } */
export function composeRoom(cv, get, L, R) {
  const base = get(R.base || 'room'); if (!base) return false;
  const W = base.naturalWidth, H = base.naturalHeight, g = size(cv, W, H), put = (n, al, x = 0, y = 0) => { const im = get(n); if (im && al > 0.004) { g.globalAlpha = Math.min(1, al); g.drawImage(im, x, y); } };
  put(R.base || 'room', 1); put('win-dusk', L.dusk / (L.day + L.dusk || 1), R.win[0] * R.k, R.win[1] * R.k); put('win-night', L.night, R.win[0] * R.k, R.win[1] * R.k);
  let sum = 1 - L.a; for (const p of ['day', 'dusk', 'night']) if (L[p] > 0 && get(`lit-${p}`)) { const w = L.a * L[p]; sum += w; put(`lit-${p}`, w / sum); }
  if (L.night > 0.3) { const [x, y, r] = R.moon.map((v) => v * R.k); g.globalAlpha = L.night; g.save(); g.shadowColor = 'rgba(255,240,200,.75)'; g.shadowBlur = r * 1.1; drawMoonPhase(g, x, y, r, L.moon, '#FFF3CF', false, 0); g.restore(); g.globalAlpha = L.night; drawMoonPhase(g, x, y, r, L.moon, '#FFF3CF', true, 0.1); }
  g.globalAlpha = 1; return true;
}
/** ลำแสงหน้าจอ (อยู่หน้าน้อง หลังปุ่ม) — ภาพเล็กขยาย ขยับด้วยความโปร่งของ CSS อย่างเดียว */
export function composeBeam(cv, get, L) {
  const im = L.a > 0 && get('beam'); if (!im) { cv.width = cv.height = 1; return; }
  const g = size(cv, im.naturalWidth, im.naturalHeight); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; const [r, gg, b, a] = L.beam; g.fillStyle = `rgba(${r},${gg},${b},${a.toFixed(3)})`; g.fillRect(0, 0, cv.width, cv.height);
}
