// src/town/delivery.js
// ─────────────────────────────────────────────────────────────
// พัสดุจากร้านค้าออนไลน์ (ห้องน้องเหมียว · ผู้ใช้ 3 ธ.ค. 2026)
//   สั่งของ (eshop.js) → รถส่งของออกเดินทาง SHIP_MS → กล่องพัสดุเด้งขึ้นมาหน้าประตูห้อง (ติ๊งต่อง!)
//   → เดินไปที่กล่อง "รับของ" → ฝากล่องเด้งเปิด ของเข้ากระเป๋าห้อง (ไอคอนของลอยขึ้น)
// กล่องวางเรียงข้างกันหน้าประตู สูงสุด MAX_PARCELS กล่อง (นับกล่องที่กำลังส่งด้วย) · ริบบิ้นแต่ละช่องคนละสี
//   ครบแล้วสั่งเพิ่มไม่ได้ — ร้านบอกให้ไปเปิดกล่องเก่าก่อน · ของรอบก่อนยังมาไม่ถึงก็สั่งไม่ได้ (orderBlock)
// ระหว่างยังไม่รับ ของถูกกันไว้ (wallet.js setHold) ใช้เทอาหาร/อาบน้ำ/เล่นไม่ได้ · ปิดเกมไปแล้วกลับมา กล่องยังรออยู่
// เก็บในเครื่อง (pref 'townParcels') — ยอดของจริงอยู่ที่เซิร์ฟเวอร์ตั้งแต่จ่ายเงินแล้ว ส่วนนี้เป็นแค่ฉากส่งของ
// ─────────────────────────────────────────────────────────────
import { loadPref, savePref } from '../storage.js';
import { setHold } from './wallet.js';

const PREF = 'townParcels';
/** เวลาส่งของ (มิลลิวินาที) — ส่งด่วนในเมือง */
export const SHIP_MS = 10000;   // ผู้ใช้ 4 ธ.ค. 2026: 20 → 10 วิ
/** จุดวางกล่องแรกหน้าประตูห้อง (พิกัดโลกห้องน้องเหมียว · ตรงที่เคยเป็นกล่องต้อนรับมุดเล่น N.box ใน home.js) */
export const PARCEL_X = 160;
/** กล่องพัสดุพร้อมกันได้สูงสุด (กำลังส่ง + รอเปิด) — ช่องวางเรียงไปทางขวาของประตู */
export const MAX_PARCELS = 3;
const SLOT_DX = 64;      // ระยะห่างช่องวางกล่อง (กล่องกว้าง ~60 หลังขยาย = เว้นช่องนิดเดียว)
const SZ = 1.3;          // ขนาดกล่องเทียบตัวน้อง (ขยายรอบจุดวางบนพื้น)
const OPEN_MS = 950;     // ฉากเปิดกล่อง
/** สีริบบิ้นตามช่อง [สด, เข้ม] — ชมพู · มิ้นต์ · ม่วงลาเวนเดอร์ */
const RIBBONS = [['#FF8FC0', '#D9578F'], ['#7FD8C0', '#2FA585'], ['#B99CFF', '#7656D2']];
/** สีริบบิ้นของช่อง (กระเป๋าห้องใช้แต้มสีให้ตรงกับกล่องจริง) */
export const ribbonOf = (slot) => RIBBONS[slot % RIBBONS.length];
/** ตำแหน่ง x ของช่องวางกล่อง */
export const slotX = (i) => PARCEL_X + i * SLOT_DX;

let list = load();
let opening = [];        // กล่องที่เพิ่งเปิด กำลังเล่นฉากเปิด { slot, at }
function load() {
  const d = loadPref(PREF, null);
  // กล่องเดียวกันซ้ำ (id ซ้ำ — ค้างจากบั๊กรวมลิสต์กับคลาวด์ก่อน 7 ธ.ค. 2026 ดู LOCAL_ONLY ใน storage.js) เก็บใบแรกใบเดียว
  const ids = new Set();
  const out = Array.isArray(d) ? d.filter((p) => p && p.id && p.gives && typeof p.eta === 'number' && !ids.has(p.id) && ids.add(p.id)) : [];
  // ข้อมูลรุ่นก่อนไม่มีช่อง → แจกช่องว่างให้ตามลำดับ
  const used = new Set();
  for (const p of out) if (Number.isInteger(p.slot) && p.slot >= 0 && p.slot < MAX_PARCELS && !used.has(p.slot)) used.add(p.slot); else p.slot = null;
  for (const p of out) if (p.slot == null) { const f = freeSlot(used); p.slot = f ?? 0; used.add(p.slot); }
  return out;
}
function freeSlot(used) {
  for (let i = 0; i < MAX_PARCELS; i++) if (!used.has(i)) return i;
  return null;
}
function save() {
  savePref(PREF, list);
  syncHold();
}
function syncHold() {
  const hold = {};
  for (const p of list) for (const [k, v] of Object.entries(p.gives)) hold[k] = (hold[k] || 0) + v;
  setHold(hold);
}
syncHold();

/**
 * อ่านพัสดุจากเครื่องใหม่ — หน้าแรกเรียกตอนเปิดร้าน/กระเป๋า (ผู้ใช้ 7 ธ.ค. 2026)
 * หน้าเมืองเปิดกล่องไปแล้วระหว่างนั้นได้ (กลับมาด้วยปุ่มย้อนกลับ = หน้าเดิมจากแคช รายการในหน่วยความจำยังเป็นของเก่า)
 * ห้ามเรียกในหน้าเมืองระหว่างเล่นฉากเปิดกล่อง (popAt อยู่ในหน่วยความจำ)
 */
export function reloadParcels() {
  list = load();
  syncHold();
}

/** พัสดุทั้งหมด (กำลังส่ง + ถึงแล้ว) */
export const parcels = () => list.slice();
export const shipping = (t = Date.now()) => list.filter((p) => p.eta > t);
export const atDoor = (t = Date.now()) => list.filter((p) => p.eta <= t);
/**
 * สั่งเพิ่มได้ไหม → '' = ได้ · 'ship' = ของรอบก่อนกำลังมาส่ง ต้องรอถึงก่อน · 'full' = กล่องครบ MAX_PARCELS ต้องเปิดกล่องเก่าก่อน
 */
export function orderBlock(t = Date.now()) {
  if (list.some((p) => p.eta > t)) return 'ship';
  if (list.length >= MAX_PARCELS) return 'full';
  return '';
}

/** สั่งสำเร็จแล้ว → เพิ่มพัสดุลงช่องว่าง (gives = ของที่ได้ · items = รายการที่สั่ง ไว้โชว์) */
export function addParcel(gives, items, total) {
  const t = Date.now();
  const slot = freeSlot(new Set(list.map((p) => p.slot))) ?? 0;
  const p = { id: 'p' + t.toString(36) + Math.floor(Math.random() * 1e4).toString(36), at: t, eta: t + SHIP_MS, gives, items, total, slot, seen: false };
  list.push(p);
  save();
  return p;
}

/** รับพัสดุทุกกล่องที่ถึงหน้าประตูแล้ว (เล่นฉากเปิดกล่อง) → คืนของที่ได้รวม { รหัสของ: จำนวน } (ว่าง = ไม่มีกล่อง) */
export function claimAll(t = Date.now()) {
  const got = {};
  const keep = [];
  const now = performance.now();
  for (const p of list) {
    if (p.eta > t) { keep.push(p); continue; }
    for (const [k, v] of Object.entries(p.gives)) got[k] = (got[k] || 0) + v;
    opening.push({ slot: p.slot, at: now });
  }
  if (keep.length === list.length) return got;
  list = keep;
  save();
  return got;
}

/**
 * เรียกเป็นระยะ — คืนพัสดุที่เพิ่งมาถึง (ยังไม่เคยประกาศ) ให้หน้าจอเล่นฉากติ๊งต่อง
 * ประกาศครั้งเดียวต่อกล่อง (seen) แม้จะอยู่ห้องอื่นตอนของมาถึง
 */
export function stepParcels(t = Date.now()) {
  const fresh = list.filter((p) => !p.seen && p.eta <= t);
  if (fresh.length) {
    for (const p of fresh) { p.seen = true; p.popAt ??= performance.now(); }
    savePref(PREF, list);
  }
  return fresh;
}

// ── วาดกล่องพัสดุ (พิกัดโลก · ระบบพิกัดของกล่อง: (0,0) = กลางเท้ากล่องบนพื้น) ──
// ไม่มีเส้นขอบตัด ใช้แสงเงาแทน (กฎฉาก)
const KRAFT = '#E8B987', KRAFT_D = '#C98E5A', KRAFT_L = '#F6D6AE';
const W0 = 46, H0 = 30;
/** ตัวกล่อง (ไม่รวมฝา) */
function body(c, rib) {
  const g = c.createLinearGradient(0, -H0, 0, 0);
  g.addColorStop(0, KRAFT_L); g.addColorStop(0.5, KRAFT); g.addColorStop(1, KRAFT_D);
  c.fillStyle = g;
  c.beginPath(); c.roundRect(-W0 / 2, -H0, W0, H0, 4); c.fill();
  // ริบบิ้นแนวตั้งบนตัวกล่อง
  c.fillStyle = rib[0]; c.fillRect(-4, -H0, 8, H0);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-3, -H0, 2, H0);
  // ป้ายอุ้งเท้า (ร้านออนไลน์) สีตามริบบิ้น
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath(); c.roundRect(7, -H0 * 0.62, W0 / 2 - 12, H0 * 0.38, 3); c.fill();
  c.fillStyle = rib[1];
  const px = 7 + (W0 / 2 - 12) / 2, py = -H0 * 0.43;
  c.beginPath(); c.ellipse(px, py + 1.5, 3, 2.3, 0, 0, Math.PI * 2); c.fill();
  for (const [dx, dy] of [[-3.2, -1.8], [-1.1, -3.4], [1.1, -3.4], [3.2, -1.8]]) { c.beginPath(); c.arc(px + dx, py + dy, 1.05, 0, Math.PI * 2); c.fill(); }
  // เงาในกล่องขอบล่าง
  c.fillStyle = 'rgba(120,70,30,.18)';
  c.fillRect(-W0 / 2, -4, W0, 4);
}
/** ด้านในกล่อง (เห็นตอนฝาเปิด) */
function inside(c) {
  c.fillStyle = '#9A6438';
  c.beginPath(); c.roundRect(-W0 / 2 + 2, -H0 - 2, W0 - 4, 6, 2); c.fill();
}
/** ฝากล่อง + ริบบิ้น + โบว์ (จุดหมุน = กลางขอบล่างของฝา ที่ระดับปากกล่อง) */
function lid(c, rib) {
  c.fillStyle = '#F2C995';
  c.beginPath(); c.roundRect(-W0 / 2 - 2, -5, W0 + 4, 9, 3); c.fill();
  c.fillStyle = 'rgba(255,255,255,.45)';
  c.fillRect(-W0 / 2 + 2, -4, W0 - 4, 2);
  c.fillStyle = rib[0]; c.fillRect(-4, -5, 8, 9);
  c.fillStyle = rib[1];
  c.beginPath(); c.ellipse(-7, -8, 7, 4.5, -0.5, 0, Math.PI * 2); c.ellipse(7, -8, 7, 4.5, 0.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = rib[0];
  c.beginPath(); c.ellipse(-6.5, -8.5, 5, 3, -0.5, 0, Math.PI * 2); c.ellipse(6.5, -8.5, 5, 3, 0.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = rib[1]; c.beginPath(); c.arc(0, -7, 3, 0, Math.PI * 2); c.fill();
}
function star(c, x, y, r) {
  c.beginPath();
  c.moveTo(x, y - r); c.lineTo(x + r * 0.33, y - r * 0.33); c.lineTo(x + r, y); c.lineTo(x + r * 0.33, y + r * 0.33);
  c.lineTo(x, y + r); c.lineTo(x - r * 0.33, y + r * 0.33); c.lineTo(x - r, y); c.lineTo(x - r * 0.33, y - r * 0.33);
  c.fill();
}
const ease = (x) => 1 - (1 - x) * (1 - x);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

/** กล่องปิดอยู่ · a = ความคืบหน้าฉากเด้งตอนมาถึง (1 = นิ่ง) */
function closedBox(c, x, gy, rib, a) {
  const s = a >= 1 ? 1 : a < 0.45 ? (a / 0.45) * 1.18 : 1.18 - Math.sin(((a - 0.45) / 0.55) * Math.PI) * 0.12 - ((a - 0.45) / 0.55) * 0.18;
  const sy = a >= 1 ? 1 : a < 0.45 ? s * 1.1 : s * (1 - Math.sin(((a - 0.45) / 0.55) * Math.PI) * 0.08);
  c.save();
  c.translate(x, gy);
  c.fillStyle = 'rgba(80,40,60,.18)';
  c.beginPath(); c.ellipse(0, 1, 28, 5, 0, 0, Math.PI * 2); c.fill();
  c.scale(Math.max(0.01, s), Math.max(0.01, sy));
  body(c, rib);
  c.translate(0, -H0);
  lid(c, rib);
  c.restore();
  if (a < 1) burst(c, x, gy - H0 / 2, a, 26, 26, '#FFE27A');
}
/** ประกายกระจายรอบจุด */
function burst(c, x, y, a, r0, dr, col) {
  c.save();
  c.globalAlpha = 1 - a;
  c.fillStyle = col;
  for (let k = 0; k < 6; k++) {
    const ang = (k / 6) * Math.PI * 2 + a, r = r0 + a * dr;
    star(c, x + Math.cos(ang) * r, y + Math.sin(ang) * r * 0.7, 4);
  }
  c.restore();
}
/**
 * ฉากเปิดกล่อง (a 0→1): ฝาเด้งหลุดลอยเอียงขึ้นแล้วจาง · แสงอุ่นพุ่งออกจากปากกล่อง + ประกาย
 * → ตัวกล่องยุบตัวจางหายไป (ของลอยเข้ากระเป๋าเป็นไอคอน HTML ใน main.js)
 */
function openBox(c, x, gy, rib, a) {
  const lidA = ease(clamp01(a / 0.45));
  const fadeBox = clamp01((a - 0.55) / 0.45);
  c.save();
  c.translate(x, gy);
  c.globalAlpha = 1 - fadeBox;
  c.fillStyle = 'rgba(80,40,60,.18)';
  c.beginPath(); c.ellipse(0, 1, 28, 5, 0, 0, Math.PI * 2); c.fill();
  // ตัวกล่อง: กระตุกยุบนิดตอนฝาเด้ง แล้วยุบลงตอนจาง
  const kick = a < 0.18 ? Math.sin((a / 0.18) * Math.PI) * 0.08 : 0;
  c.scale(1 + kick, (1 - kick) * (1 - fadeBox * 0.5));
  body(c, rib);
  inside(c);
  c.restore();
  // แสงอุ่นจากปากกล่อง
  const glowA = clamp01(a / 0.2) * (1 - clamp01((a - 0.5) / 0.4));
  if (glowA > 0) {
    c.save();
    c.translate(x, gy - H0);
    const g = c.createRadialGradient(0, -6, 2, 0, -6, 34);
    g.addColorStop(0, `rgba(255,240,180,${0.85 * glowA})`);
    g.addColorStop(1, 'rgba(255,240,180,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(0, -10, 26, 30, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  // ฝาลอยหลุด
  if (lidA < 1 || a < 0.8) {
    c.save();
    c.translate(x + lidA * 16, gy - H0 - lidA * 30);
    c.rotate(lidA * 0.7);
    c.globalAlpha = 1 - clamp01((a - 0.45) / 0.35);
    lid(c, rib);
    c.restore();
  }
  burst(c, x, gy - H0 - 6, clamp01(a / 0.8), 10, 34, '#FFE27A');
  burst(c, x, gy - H0 - 12, clamp01((a - 0.12) / 0.8), 6, 26, rib[0]);
}

/** กล่องพัสดุหน้าประตู (เรียงข้างกันตามช่อง) + ฉากเปิดกล่อง · now = performance.now() */
export function drawParcels(c, gy, now = performance.now()) {
  const here = atDoor();
  opening = opening.filter((o) => now - o.at < OPEN_MS);
  if (!here.length && !opening.length) return;
  c.save();
  c.translate(PARCEL_X, gy); c.scale(SZ, SZ); c.translate(-PARCEL_X, -gy);
  // ช่องวางขยายตาม SZ ด้วย — ใช้ระยะช่องหารกลับ ให้ตำแหน่งจริงบนพื้นตรงกับ slotX (จุดรับของ)
  const sx = (slot) => PARCEL_X + (slotX(slot) - PARCEL_X) / SZ;
  for (const p of here) {
    // เพิ่งมาถึง (ยังไม่ได้ประกาศ) = เริ่มเด้งตั้งแต่เฟรมแรกที่เห็น — ไม่โผล่เต็มใบก่อนแล้วค่อยเด้ง
    if (!p.seen && p.popAt == null) p.popAt = now;
    const a = p.popAt ? Math.min(1, (now - p.popAt) / 700) : 1;
    closedBox(c, sx(p.slot), gy, RIBBONS[p.slot % RIBBONS.length], a);
  }
  for (const o of opening) openBox(c, sx(o.slot), gy, RIBBONS[o.slot % RIBBONS.length], Math.max(0, (now - o.at) / OPEN_MS));
  c.restore();
}
