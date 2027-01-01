// src/render/river-water.js
// ─────────────────────────────────────────────────────────────
// น้ำหน้าเวทีของด่าน 3 ชุดเดียวใช้ทุกที่ (ผู้ใช้ 1 ม.ค. 2027: น้ำทุกจุดเป็นแบบเดียวกัน ไม่การ์ตูน แอบสมจริงหน่อย)
//   หลุมน้ำ = ช่องที่แม่น้ำของฉากหลังไหลลอดริมตลิ่งเข้ามา ไม่ใช่แอ่งสีทึบ · ผืนแม่น้ำของมินิเกมแพ = ช่องเดียวกันที่กว้างเต็มจอ
//   ฟองใต้แพ/แท่น/โขดหิน ก้อนน้ำแตก น้ำพุ ใช้ภาพแผ่นเดียวกัน (river/spray.webp) · ภาพอบจาก tools/weekly-bg/water.js
// ห้ามใส่เส้นขอบเข้มหรือแถบสีแบนกับน้ำ ของใหม่ที่เปียกน้ำให้ใช้ตัวช่วยในไฟล์นี้
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, VIEW } from '../config.js';
import { VW } from './lens.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { BANK, NEAR, SPRAY, bankEdge, pic } from './river-art.js';

const G = GROUND_Y, { H } = VIEW, TOP = NEAR.rows[0].y, LAST = NEAR.rows.at(-1).y + NEAR.rows.at(-1).h;
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp = (v) => Math.max(0, Math.min(1, v));

// ── ผืนน้ำหน้าเวทีของเฟรมนี้ ──
/** ช่วงบนจอที่เป็นน้ำ: แท่นลอยน้ำใช้เช็คว่าใต้ตัวเป็นน้ำจริงไหม · ฉากหลังล้างให้ทุกเฟรม */
let wet = [], now = { cam: 0, t: 0, rush: 0 };
export const dryUp = () => { wet = []; };
/** ผิวน้ำ: แถวตามระยะเหมือน river() ของฉากหลัง (ผู้เรียก clip ให้เอง) · cam = ระยะที่พื้นเลื่อนไป · rush 0..1 = กระแสแรง */
function surface(ctx, x0, x1, y0, y1, { cam, t, rush }) {
  const im = pic('near'), { Q: q, P, rows } = NEAR; if (!im) { ctx.fillStyle = '#25A9BF'; ctx.fillRect(x0, Math.max(y0, G - 6), x1 - x0, y1 - y0); return; }
  for (const r of rows) {
    if (r.y > y1 || r.y + r.h < y0) continue; const off = wrap(cam * r.d + t * r.v * (1 + 1.9 * rush), P);
    for (let x = x0 - wrap(x0 + off, P); x < x1; x += P) { const a = Math.max(x0, x), b = Math.min(x1, x + P + 0.5); if (b > a) ctx.drawImage(im, (a - x) * q, r.at * q, Math.min(P * q - (a - x) * q, (b - a) * q), r.h * q, a, r.y, b - a, r.h); }
  }
  if (y1 > LAST) { ctx.fillStyle = '#157795'; ctx.fillRect(x0, LAST - 0.5, x1 - x0, y1 - LAST + 1); }
}
/** ประกายแดดหนึ่งดวง: แสงนุ่มยาวตามผิวน้ำ ไม่ใช่ขีดทึบ · (rx, ry) = ครึ่งกว้าง ครึ่งสูง */
const GLINT = spriteStore(1);
export function glint(ctx, x, y, rx, ry, a) {
  const im = GLINT('glint', 64, 32, (c) => { c.translate(32, 16); c.scale(1, 0.5); const g = c.createRadialGradient(0, 0, 0, 0, 0, 32); for (const [p, k] of [[0, 1], [0.16, 0.9], [0.4, 0.4], [0.7, 0.1], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${k})`); c.fillStyle = g; c.fillRect(-32, -32, 64, 64); });
  ctx.globalAlpha = a; ctx.drawImage(im, x - rx * 1.5, y - ry * 2.4, rx * 3, ry * 4.8);
}
/** ประกายแดดดวงเล็กบนผิวน้ำ */
function sparkle(ctx, x0, x1, y0, y1, { cam, t, rush }) {
  const w = x1 - x0, n = Math.ceil(w / 52);
  for (let i = 0; i < n; i++) { const v = hash(i * 2.9), x = x0 + wrap(hash(i * 5.7) * w - cam - t * (0.5 + rush + 0.3 * v), w), a = Math.max(0, Math.sin(t * (0.045 + 0.03 * hash(i)) + i * 2.1)) ** 3; if (a < 0.05) continue; glint(ctx, x, y0 + v * (y1 - y0), 4 + 7 * v, 0.6 + 0.6 * v, a * 0.9); }
  ctx.globalAlpha = 1;
}

// ── ฟอง ──
/** ภาพหนึ่งชิ้นจากแผ่นฟอง · (x, y) = กลางชิ้น */
export function spray(ctx, k, x, y, w, h, a = 1, rot = 0) {
  const im = pic('spray'), M = SPRAY.list[k], q = SPRAY.Q; if (!im || a < 0.01 || x < -w || x > VW + w) return;
  const g = ctx.globalAlpha; ctx.globalAlpha = g * Math.min(1, a);
  if (rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, -w / 2, -h / 2, w, h); ctx.restore(); } else ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, x - w / 2, y - h / 2, w, h);
  ctx.globalAlpha = g;
}
/** ฟองเกาะแนวน้ำของสิ่งที่ลอย/ปักอยู่ กว้าง w กลางที่ x · flow = ไหลตามกระแสไปทางซ้าย · power = ฟองมากน้อย */
export function foamLine(ctx, x, y, w, t, seed = 0, power = 1, flow = 1) {
  const n = Math.max(2, Math.round(w / 26)), s = w / n;
  for (let i = 0; i < n; i++) {
    const r = hash(i * 7.7 + seed), p = wrap(t * 0.006 * (0.8 + 0.5 * r) + hash(i * 3.3 + seed), 1), L = s * (1.9 + 0.7 * r) * (0.8 + 0.4 * p), u = (i + 0.5) * s - w / 2;
    spray(ctx, 'lace' + ((i + (seed | 0)) & 3), x + u - flow * 12 * (p - 0.35), y + 1.5 * r + 1.4 * p, L, L * 0.2 + 1.6, Math.sin(Math.PI * p) ** 0.8 * (0.62 + 0.38 * r) * power);
  }
}
/** เงาของสิ่งที่อยู่บนน้ำ: แถบน้ำเข้มใต้แนวน้ำ จางลงล่าง ไหวตามริ้ว */
export function waterShade(ctx, x, y, w, h, t, a = 0.4) {
  for (let i = 0; i < 5; i++) { const k = i / 5, o = 1.6 * Math.sin(t * 0.045 + i * 1.5) * (0.5 + k); ctx.fillStyle = `rgba(6,66,92,${(a * (1 - k) * 0.5).toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x + o, y + h * k * 0.55, w / 2 * (1 - 0.06 * i), 2 + h * (0.3 + 0.1 * i) * 0.5, 0, 0, TAU); ctx.fill(); }
}
/** เงาสะท้อนในน้ำของภาพ im (กรอบ sw×sh พิกเซล ก้นอยู่ที่ sb) วางก้นที่ y กว้าง w · deep = ยาวลงมากี่ px · scale = px จอต่อพิกเซลภาพ */
export function mirror(ctx, im, x, y, w, sb, deep, scale, t, a = 0.34) {
  const g = ctx.globalAlpha, step = 3;
  for (let d = 0; d < deep; d += step) { const k = d / deep, src = sb - (d * 1.25 + step) / scale; if (src < 0) break; ctx.globalAlpha = g * a * (1 - k) ** 1.3; ctx.drawImage(im, 0, src, im.width, step / scale, x + (0.5 + 2 * k) * Math.sin(t * 0.06 + d * 0.5), y + d, w, step + 0.4); }
  ctx.globalAlpha = g;
}
/** หยดน้ำใส (vx, vy = ทิศที่พุ่ง) */
export function droplet(ctx, x, y, r, vx = 0, vy = 1, a = 1) {
  const v = Math.hypot(vx, vy) || 1, L = r * (1.1 + Math.min(1.1, v * 0.11)), g = ctx.globalAlpha; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(-vx, vy));
  ctx.globalAlpha = g * a * 0.9; ctx.fillStyle = '#E9FCFE'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, L, 0, 0, TAU); ctx.fill(); ctx.restore();
}

// ── ช่องน้ำระหว่างตลิ่งสองฝั่ง ──
const isWide = (a, b) => b - a >= BANK.wideAt;
/** กรอบน้ำของช่อง a..b ตามแนวน้ำจรดตลิ่ง (ถึงขอบล่างจอปกติ) · gap = ห่างจากตลิ่งเพิ่มอีกเท่าไร */
const mouth = (c, a, b, gap = 0) => {
  const wide = isWide(a, b); c.moveTo(a, TOP); for (let y = 0; y <= H - G + 2; y += 6) c.lineTo(a + bankEdge(y, wide, 1) + gap, G + y); for (let y = H - G + 2; y >= 0; y -= 6) c.lineTo(b - bankEdge(y, wide, -1) - gap, G + y); c.lineTo(b, TOP); c.closePath();
};
/** ตัดกรอบให้วาดได้เฉพาะเหนือเส้นน้ำกับในช่องน้ำของเฟรมนี้ (ฟอง/เงาของแพไม่เลยขึ้นไปบนตลิ่ง) */
export const inWater = (ctx) => { ctx.beginPath(); for (const [a, b] of wet) mouth(ctx, a, b, 4); ctx.clip(); };
/** ดินสองข้างของหลุม a..a+w มีที่ให้ภาพตลิ่งคลุมข้างละเท่าไร (สันดินแคบ ๆ ระหว่างสองหลุม: แบ่งกันคนละครึ่ง) · pits = [[a, w], …] */
export function landRoom(a, w, pits) { let l = Infinity, r = Infinity; for (const [x, v] of pits) { if (x + v <= a) l = Math.min(l, (a - x - v) / 2); else if (x >= a + w) r = Math.min(r, (x - a - w) / 2); } return [l, r]; }
/** ภาพริมตลิ่งช่วงลึก y0..y1 จากยอดหญ้า · x = ปากหลุม · side 1 = น้ำอยู่ขวา */
function drawBank(ctx, x, side, wide, room, y0, y1) {
  const im = pic('bank'), M = BANK.list[(wide ? 'wide' : 'slim') + (side > 0 ? 'L' : 'R')], q = BANK.Q; if (!im || x < -M.w || x > VW + M.w) return;
  const cut = Math.max(0, BANK.land - room), w = M.w - cut; ctx.drawImage(im, (M.x + (side > 0 ? cut : 0)) * q, y0 * q, w * q, (y1 - y0) * q, side > 0 ? x - BANK.land + cut : x + BANK.land - M.w, G - BANK.up + y0, w, y1 - y0);
}
/** น้ำซัดริมตลิ่ง: ฟองบาง ๆ ไหลเข้าออกตามแนวน้ำ · y0..y1 = ลึกจากเส้นพื้น */
function lap(ctx, x, side, wide, t, y0, y1) {
  if (x < -90 || x > VW + 90) return; const step = wide ? 13 : 17;
  for (let i = Math.ceil(y0 / step); i * step < y1; i++) {
    const r = hash(i * 4.3 + side), y = i * step + 9 * (hash(i * 7.9 + side) - 0.5), p = wrap(t * 0.0045 + 0.37 * i + r * 0.3, 1), L = (wide ? 20 : 12) * (0.8 + 1.5 * r * r) * (0.85 + 0.3 * p), out = (wide ? 12 : 5) * (p - 0.2);
    spray(ctx, 'lace' + ((i * 3 + side + 4) & 3), x + side * (bankEdge(y, wide, side) + L * 0.34 + out), G + y, L, L * 0.17 + 2, 0.58 * Math.sin(Math.PI * p));
  }
}
/**
 * น้ำในช่อง a..b บนจอ วาดหลังแผ่นพื้น · cam = กล้องของลายพื้น · t = เวลา (เฟรม) · room = landRoom()
 * ขอบบนจางเข้าแม่น้ำของฉากหลัง จึงเห็นเป็นน้ำผืนเดียวกัน · สองข้างเป็นภาพตลิ่งลาดลงน้ำ (ห้ามกลับไปใช้ขอบดินตัดตรง)
 */
export function drawChannel(ctx, a, b, cam, t, rush, [l, r] = [Infinity, Infinity]) {
  if (b < -80 || a > VW + 80) return; now = { cam, t, rush }; wet.push([a, b]); const wide = isWide(a, b), y1 = H - G + 1;
  surface(ctx, Math.max(a, -4), Math.min(b, VW + 4), TOP, H + 1, now); sparkle(ctx, a + 20, b - 20, G + 2, H - 8, now);
  for (const [x, side, room] of [[a, 1, l], [b, -1, r]]) { drawBank(ctx, x, side, wide, room, 0, BANK.up + y1); lap(ctx, x, side, wide, t, 12, y1); }
}
/** ตลิ่งอยู่ใกล้ช่วง x0..x1 ไหม */
export const nearBank = (x0, x1) => wet.some(([a, b]) => (x0 < a + 80 && x1 > a) || (x1 > b - 80 && x0 < b));
/** วาดน้ำกับตลิ่งของเฟรมนี้ซ้ำในกรอบที่ clip ไว้: ส่วนที่อยู่หน้าแพตอนจอดเทียบท่า (ตัดกรอบน้ำตามตลิ่งตรง ๆ จะเห็นเป็นรอยตัด) */
export function shoreAgain(ctx) { for (const [a, b] of wet) { const wide = isWide(a, b), y1 = H - G + 1; for (const [x, side] of [[a, 1], [b, -1]]) { drawBank(ctx, x, side, wide, BANK.land, BANK.up + 22, BANK.up + y1); lap(ctx, x, side, wide, now.t, 12, y1); } } }
/** iPad: ช่องเดิมต่อลงไปใต้ขอบล่างของฉาก · y = แถวพิกเซลที่เริ่มต่อ (เรียกผ่าน drawDeepSoil ซึ่งตัดกรอบและลงเงาให้) */
export function drawChannelDeep(ctx, a, b, cam, t, rush, deep, y, [l, r] = [Infinity, Infinity]) {
  if (deep <= 0 || b < -80 || a > VW + 80) return; const wide = isWide(a, b), st = { cam, t, rush };
  surface(ctx, Math.max(-4, a), Math.min(VW + 4, b), y - 1, H + deep + 2, st); sparkle(ctx, a + 30, b - 30, H + 6, H + deep * 0.7, st);
  for (const [x, side, room] of [[a, 1, l], [b, -1, r]]) { drawBank(ctx, x, side, wide, room, H - G + BANK.up - 3, BANK.H); lap(ctx, x, side, wide, t, H - G - 12, H - G + deep); }
}
/** น้ำทับส่วนที่จมของสิ่งที่ลอยอยู่ · path = รูปส่วนที่จม */
export function drown(ctx, path, x0, x1, y0, y1, a = 0.8) { ctx.save(); path(); ctx.clip(); ctx.globalAlpha *= a; surface(ctx, x0, x1, y0, y1, now); ctx.restore(); }

/**
 * แนวน้ำใต้แท่นลอย: เงาสะท้อน เงาเข้ม ฟองบาง ๆ — วาดเฉพาะช่วงที่ข้างใต้เป็นน้ำจริง (วางแท่นบนพื้นดินก็ไม่มีน้ำลอยบนหญ้า)
 * im = ภาพแท่น กว้าง iw บนจอเริ่มที่ ix · sb = แถวพิกเซลของแนวน้ำบนภาพ
 */
export function afloat(ctx, im, ix, iw, sb, x, y, w) {
  if (!wet.some(([a, b]) => b > x - 10 && a < x + w + 10)) return;
  const t = performance.now() * 0.06; ctx.save(); inWater(ctx);
  const wave = (v) => y + 1 + 0.9 * Math.sin(v * 0.09 + t * 0.05);
  drown(ctx, () => { ctx.beginPath(); ctx.moveTo(x - 12, y + 16); for (let v = x - 12; v <= x + w + 12; v += 12) ctx.lineTo(v, wave(v)); ctx.lineTo(x + w + 12, y + 16); ctx.closePath(); }, x - 12, x + w + 12, y - 1, y + 16, 0.94);      // ส่วนที่จมอยู่ใต้ผิวน้ำ
  mirror(ctx, im, ix, y + 1, iw, sb, 30, iw / im.width, t); waterShade(ctx, x + w / 2, y + 1, w + 2, 11, t, 0.42); foamLine(ctx, x + w / 2, y + 1, w + 16, t, Math.round(w) & 3, 0.95, 0.5);
  ctx.restore();
}

// ── น้ำพุ ──
/** ก้อนน้ำแตกหนึ่งก้อน สลับภาพตาม i */
const burst = (ctx, i, x, y, s, a, rot = 0) => spray(ctx, 'clump' + (i & 3), x, y, s * 1.08, s, a, rot);
/** ลำน้ำพุ่งขึ้นจากโคน (x, y) สูง high · k 0..1 = แรงดัน · bubble 0..1 = ผุดเตือนก่อนพุ่ง */
export function drawSpout(ctx, x, y, k, bubble, tick, high) {
  const im = pic('spray'), M = SPRAY.list.jet, q = SPRAY.Q; if (!im) return; ctx.save(); const g = ctx.globalAlpha;
  if (k > 0.02) {
    const top = y - 14 - (high - 14) * k + 1.6 * Math.sin(tick * 0.4), low = y - 5, n = Math.max(1, Math.ceil((low - top - 12) / 5)), step = (low - top - 12) / n;
    for (let i = 0; i < 3; i++) burst(ctx, i, x + (i - 1) * 9, top + 24 + i * 9, 40 + 18 * k, 0.22 * k, i);      // ละอองหลังลำน้ำ
    for (let i = 0; i < n; i++) {
      const v = i / n, yy = low - (i + 1) * step, w = 31 + 13 * v * v * k + 5 * (1 - v) ** 3, sh = (step + 0.5) * 1.3, src = Math.min(M.h - sh, wrap(yy * 1.3 + tick * 6.4, M.h)), dx = 0.8 * Math.sin(yy * 0.07 + tick * 0.3) * v;
      ctx.drawImage(im, M.x * q, (M.y + src) * q, M.w * q, sh * q, x - w / 2 + dx, yy, w, step + 0.5);
    }
    // ยอดน้ำ: ก้อนน้ำปะทุขึ้นแล้วร่วงออกสองข้าง
    for (let i = 0; i < 9; i++) { const p = wrap(tick * 0.021 + i / 9, 1), d = i % 2 ? 1 : -1, far = 7 + 15 * hash(i * 3.7); burst(ctx, i, x + d * far * (0.25 + p), top + 13 - Math.sin(Math.PI * Math.min(1, p * 1.25)) * 11 + p * p * 30, (17 + 11 * Math.sin(Math.PI * p)) * (0.6 + 0.4 * k), 1.05 * Math.sin(Math.PI * p) ** 0.6, d * (i + p * 1.2)); }
    burst(ctx, tick * 0.12 | 0, x - 3, top + 9, 27 * (0.6 + 0.4 * k), 0.95, 0.2 * Math.sin(tick * 0.2)); burst(ctx, (tick * 0.12 | 0) + 2, x + 5, top + 12, 24 * (0.6 + 0.4 * k), 0.9, 2);
    for (let i = 0; i < 10; i++) { const p = wrap(tick * 0.019 + hash(i * 5.9), 1), d = i % 2 ? 1 : -1, v = 12 + 20 * hash(i * 2.3), vy = -34 + 92 * p; droplet(ctx, x + d * (4 + v * p), top + 10 - 30 * p + 44 * p * p + (i % 3) * 4, 0.6 + hash(i) * 0.7, d * v * 0.1, vy * 0.1, Math.min(1, k * 1.4) * Math.sin(Math.PI * p) ** 0.5); }
  }
  // โคนน้ำเดือดปุด
  const f = Math.max(k, bubble);
  if (f > 0.02) {
    for (let i = 0; i < 6; i++) { const p = wrap(tick * 0.02 + i / 6, 1), u = ((i * 2.4) % 5) / 2 - 1; burst(ctx, i + 1, x + u * 17 * (0.7 + 0.5 * p), y - 8 - Math.sin(Math.PI * p) * (4 + 9 * f), (14 + 15 * f) * (0.8 + 0.3 * p), f ** 0.5 * Math.sin(Math.PI * p) ** 0.6, i); }
    for (let i = 0; i < 5; i++) { const p = wrap(tick * 0.03 + i / 5, 1); droplet(ctx, x - 15 + i * 7.5 + (i - 2) * 3 * p, y - 12 - Math.sin(Math.PI * p) * (8 + 12 * f), 0.8 + (i % 3) * 0.3, (i - 2) * 0.4, p * 6 - 3, Math.min(1, f * 1.4) * Math.sin(Math.PI * p) ** 0.5); }
  }
  ctx.globalAlpha = g; ctx.restore();
}
/** น้ำแตกรอบสิ่งที่ปักอยู่กลางน้ำ: ฟองเกาะแนวน้ำ น้ำกระเซ็นเล็ก ๆ ด้านรับกระแส (w = ครึ่งความกว้าง) */
export function wash(ctx, x, y, w, t, seed = 0, power = 1) {
  waterShade(ctx, x, y + 1, w * 2, 9, t, 0.34); foamLine(ctx, x, y + 2, w * 2.05, t, seed, 0.9 * Math.min(1, 0.6 + 0.4 * power));
  const n = Math.round(2 + 2.4 * power); for (let i = 0; i < n; i++) { const p = wrap(t * 0.017 + hash(i * 3.3 + seed), 1), u = hash(i * 7.7 + seed); spray(ctx, 'clump' + ((i + seed) & 3), x + w * (0.95 - 0.5 * u * u) - p * 9, y - 1 - Math.sin(Math.PI * p) * (2 + 4 * power), 11 + 8 * power * hash(i * 2.1), 8 + 6 * power * hash(i * 2.1), 0.85 * Math.sin(Math.PI * p), i); }
}
/** วงคลื่นแผ่จากของที่ลอยอยู่: เส้นสว่างคู่เส้นเข้ม บางและจาง */
export function rings(ctx, x, y, r, t, n = 3) {
  ctx.save(); for (let i = 0; i < n; i++) { const p = wrap(t * 0.011 + i / n, 1), a = Math.sin(Math.PI * p) * 0.5, w = r * (1 + 1.5 * p); for (const [o, col] of [[1.1, `rgba(8,92,120,${a * 0.6})`], [0, `rgba(240,255,255,${a})`]]) { ctx.strokeStyle = col; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.ellipse(x - p * 10, y + o, w, w * 0.2, 0, 0, TAU); ctx.stroke(); } } ctx.restore();
}
