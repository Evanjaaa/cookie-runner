// src/town/light-fx.js
// ─────────────────────────────────────────────────────────────
// ชั้นแสงหน้าจอ (ต้นแบบ — ผู้ใช้ 15 พ.ย. 2026: "ภาพสวยขึ้นแบบมีแสงเงา แสงจากไฟ มีมิติ" · ลองที่ดาดฟ้าชั้น 3 ก่อน)
//
// วาดทับฉากทั้งหมด (หลังตัวละคร ก่อนปุ่ม/หน้าต่าง) เป็นชั้น ๆ — ทุกชั้นตามเวลาจริงของฟ้า (castle-sky.js day/dusk/night):
//   1 โทนสีทั้งฉาก (soft-light) — กลางวันครีมอุ่น · เย็นส้มทองชมพู · กลางคืนม่วงน้ำเงิน
//   2 แสงฟุ้งรอบโคม/ไฟ (screen) — กลางคืนสว่างกว่า
//   3 แสงดวงอาทิตย์/จันทร์ + ลำแสงเฉียง (god rays) ส่ายช้า ๆ
//   4 วงแสงลอย (bokeh) ด้านหน้าสุด เลื่อนตามกล้องเร็วกว่าฉาก (ดูมีระยะ)
//   5 ขอบจอมืดนิด ๆ (vignette) — สายตารวมกลางจอ
// เบาเครื่อง: แสงฟุ้ง/วงแสงใช้ภาพที่วาดเตรียมไว้ (sprite) แปะซ้ำ ไม่สร้างไล่สีใหม่ทีละดวงทุกเฟรม · ไม่ใช้ ctx.filter (Safari ไม่รองรับ)
// เปิด/ปิด: ปุ่ม L (e.code KeyL) · ?fx=0 / ?fx=1 · จำในเครื่อง — ต้นแบบยังไม่อยู่ในหน้าตั้งค่า (ผู้เล่นเลือกเองทีหลัง — ห้ามปรับเองอัตโนมัติ)
// ─────────────────────────────────────────────────────────────
import { sky } from './castle-sky.js';
import { phase as perfPhase, phaseEnd as perfPhaseEnd } from '../perf-hud.js';   // ?perf=gpu วัดเวลาทาสีทีละชั้น

const KEY = 'cookie-runner:town:lightfx';
// ระดับ: 0 ปิด · 1 อ่อน · 2 กลาง · 3 เข้ม (ผู้ใช้ 16 พ.ย.: "อ่อนไป แทบไม่ต่าง" → ทำสามระดับให้เลือกเทียบ)
let LV = 2;
try {
  const q = new URLSearchParams(location.search).get('fx');
  if (q != null && /^[0-3]$/.test(q)) LV = +q;
  else { const v = localStorage.getItem(KEY); if (v != null && /^[0-3]$/.test(v)) LV = +v; }
} catch { /* ค่าตั้งต้น */ }
export const lightFxLevel = () => LV;
export function setLightFxLevel(v) {
  LV = Math.max(0, Math.min(3, v | 0));
  try { localStorage.setItem(KEY, String(LV)); } catch { /* รอบนี้ยังใช้ได้ */ }
  return LV;
}
export const lightFxOn = () => LV > 0;
/** ปุ่ม L: ปิด ↔ ระดับที่ใช้ล่าสุด */
let lastOn = 2;
export function toggleLightFx() { if (LV > 0) { lastOn = LV; setLightFxLevel(0); } else setLightFxLevel(lastOn); return LV > 0; }

/** ภาพแสงฟุ้งกลมสีขาว (ย้อมสีตอนแปะด้วย globalAlpha + ชั้นสี) — วาดครั้งเดียว */
const SPR = {};
function glowSprite(col) {
  if (SPR[col]) return SPR[col];
  const S = 128, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(0.25, `rgba(${col},.55)`); gr.addColorStop(0.6, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return (SPR[col] = cv);
}
/** วงแสงโบเก้ (ขอบชัดกว่าแสงฟุ้ง ข้างในจาง) */
function bokehSprite(col) {
  const key = 'b' + col;
  if (SPR[key]) return SPR[key];
  const S = 96, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, `rgba(${col},.35)`); gr.addColorStop(0.78, `rgba(${col},.5)`); gr.addColorStop(0.9, `rgba(${col},.75)`); gr.addColorStop(1, `rgba(${col},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return (SPR[key] = cv);
}
/**
 * แคชไล่สี (perf H1 · 4 ธ.ค. 2026) — ไล่สีเต็มจอ 3 ตัว (โทนทิศแสง · แสงอุ่น · ขอบจอมืด) ขึ้นกับสีฟ้า + ตำแหน่งแสง + ขนาดจอเท่านั้น
 * ฟ้าคำนวณใหม่ทุก ~1 วิ (castle-sky.js) → เฟรมส่วนใหญ่ได้ค่าเดิม ใช้ตัวเดิมซ้ำ · ค่าเปลี่ยนแม้นิดเดียว = สร้างใหม่ (ภาพเท่าเดิมทุกพิกเซล)
 * แยกตามผ้าใบ (เกมหลัก/เมือง) · ลำแสงส่ายตามเวลาทุกเฟรม แคชไม่ได้ — ยังสร้างใหม่ทุกเฟรมเหมือนเดิม
 */
const GRAD = new WeakMap();
function cachedGrad(c, slot, key, make) {
  let m = GRAD.get(c);
  if (!m) GRAD.set(c, (m = {}));
  const e = m[slot];
  if (e && e.k === key) return e.g;
  const g = make();
  m[slot] = { k: key, g };
  return g;
}
/**
 * ทาสี่เหลี่ยม (x0, y0)–(x1, y1) เว้นบริเวณที่ชั้นนี้ไม่เปลี่ยนสีของข้างใต้อยู่แล้ว (perf · 6 ธ.ค. 2026)
 *   inside = true  → เว้น "ในวงกลม" (cx, cy, r) เช่น ย้อมคูณด้วยขาวล้วน (×1) · ขอบจอมืดตรงกลางที่โปร่งใส 100%
 *   inside = false → เว้น "นอกวงกลม" เช่น แสงอุ่นที่จางหมดเป็นโปร่งใส 100% ที่รัศมี r
 * ทาก็ได้สีเดิม แต่การ์ดจอยังต้องผสมสีทุกพิกเซล — เว้นแล้วงานลดตามพื้นที่
 * แบ่งเป็นแถบแนวนอน 16 แถบ แต่ละแถบทาเฉพาะช่วงที่ต้องทา · ขอบด้านในทุกเส้นตรงพิกเซลจอพอดี (ไม่มีพิกเซลเกลี่ยขอบซ้อน)
 * เผื่อขอบวงกลมไว้ 2 หน่วย (ไม่ไปแตะช่วงที่ไล่สีเริ่มเปลี่ยน) · ขอบนอกยังเป็นพิกัดเดิม → ภาพเท่าเดิม (เทียบพิกเซลทั้งจอแล้ว)
 */
export const FX_SKIP = { on: true };   // ปุ่มทดสอบ ?perf (town/main.js) สลับกับทาเต็มแบบเดิม
function fillCirc(c, x0, y0, x1, y1, cx, cy, r, inside) {
  const m = c.getTransform();
  if (!(r > 8) || !FX_SKIP.on || m.b || m.c || m.a <= 0 || m.d <= 0 || (import.meta.env.DEV && window.__fxNoSkip)) { c.fillRect(x0, y0, x1 - x0, y1 - y0); return; }
  const X = (px) => (px - m.e) / m.a, Y = (py) => (py - m.f) / m.d;   // พิกเซลจอ → หน่วยฉาก
  const PX = (x) => m.a * x + m.e, PY = (y) => m.d * y + m.f;         // หน่วยฉาก → พิกเซลจอ
  const rr = inside ? r - 2 : r + 2;
  const top = PY(y0), bot = PY(y1), L0 = PX(x0), R0 = PX(x1);
  const s = Math.max(top, PY(cy - rr)), e = Math.min(bot, PY(cy + rr));
  // แถวบน/ล่างของแถบวงกลม (แถวเต็มพิกเซล — ถ้าวงเลยขอบนอก ใช้ขอบนอกเดิม)
  const ra = s <= top ? top : Math.ceil(s), rb = e >= bot ? bot : Math.floor(e);
  if (rb - ra < 2) { if (inside || rb > ra) c.fillRect(x0, y0, x1 - x0, y1 - y0); return; }
  const band = (ya, yb, xa, xb) => { if (xb > xa && yb > ya) c.fillRect(xa, ya, xb - xa, yb - ya); };
  // นอกช่วงความสูงของวง: ในวง = ทาเต็มความกว้าง · นอกวง = ไม่ต้องทา
  if (inside) { band(y0, Y(ra), x0, x1); band(Y(rb), y1, x0, x1); }
  const hw = (y) => { const d = y - cy; return d * d < rr * rr ? Math.sqrt(rr * rr - d * d) : 0; };
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = i ? Math.round(ra + (rb - ra) * i / N) : ra, b = i < N - 1 ? Math.round(ra + (rb - ra) * (i + 1) / N) : rb;
    if (b <= a) continue;
    const ya = a === top ? y0 : Y(a), yb = b === bot ? y1 : Y(b);
    if (inside) {
      // ช่วงที่เว้น = คอร์ดที่แคบสุดในแถบ หดเข้าหาพิกเซลเต็ม
      const w = Math.min(hw(ya), hw(yb)), L = Math.ceil(PX(cx - w)), R = Math.floor(PX(cx + w));
      if (!(w > 0) || R <= L || R <= L0 || L >= R0) { band(ya, yb, x0, x1); continue; }
      band(ya, yb, x0, L > L0 ? X(L) : x0);
      band(ya, yb, R < R0 ? X(R) : x1, x1);
    } else {
      // ช่วงที่ต้องทา = คอร์ดที่กว้างสุดในแถบ ขยายออกเป็นพิกเซลเต็ม
      const w = ya <= cy && cy <= yb ? rr : Math.max(hw(ya), hw(yb));
      if (!(w > 0)) continue;
      const L = Math.floor(PX(cx - w)), R = Math.ceil(PX(cx + w));
      band(ya, yb, L > L0 ? X(L) : x0, R < R0 ? X(R) : x1);
    }
  }
}
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const mix = (S, d, k, n) => d.map((v, i) => Math.round(v * S.day + k[i] * S.dusk + n[i] * S.night));

/**
 * ฉากแต่ละแบบ (env) — ผู้ใช้ 16 พ.ย. 2026 "ใส่แสงทุกฉาก"
 *   ไม่ส่ง env = ฟ้าจริงตามเวลา (ดาดฟ้า)
 *   env.S = สภาพฟ้าคงที่ของฉากนั้น ({day,dusk,night,sunU}) · env.pt = [x, y] ดวงอาทิตย์ที่วาดอยู่ในฉาก (พิกัดจอ) — เมือง/สวนฝันที่ฟ้าไม่เปลี่ยนตามเวลา
 *   env.wins = ในร่ม: หน้าต่าง [{x,y,w}] พิกัดโลก — ไม่มีดวงอาทิตย์บนจอ · แสงหลักมาจากหน้าต่างที่ใกล้สุด · กลางคืนห้องมืดลง โคมเด่น
 */
const skyOf = (env) => env?.S || sky();
/** จุดแหล่งแสงบนจอ: ดวงอาทิตย์ตามเวลา · กลางคืน = ตำแหน่งดวงจันทร์ */
function skyPoint(S, vw, camY, env, blend = false) {
  if (env?.pt) return env.pt;
  // ทิศแสงบนตัวละครและสีพื้นค่อย ๆ เปลี่ยน แต่ลำแสงต้องออกจากดวงจริง
  const m = env ? null : S.moonPos;
  const w = blend && m?.east ? S.night : (S.night > .5 ? 1 : 0);
  if (w === 1) return m ? [vw * m.x, m.y - 8 + camY] : [vw * .78, 70 + camY];
  const x = vw * (.08 + .84 * S.sunU), y = 60 + (1 - Math.sin(S.sunU * Math.PI)) * 150 + camY;
  if (!w) return [x, y];
  return [x + (vw * m.x - x) * w, y + (m.y - 8 + camY - y) * w];
}

/**
 * แหล่งแสงที่ส่องตัวละคร ณ จุด (x, y) พิกัดโลก — ใช้กับแสงขอบ (rim-light.js)
 * คืน [{ux, uy (ทิศจากตัวไปหาแสง บนจอ), col, shade (สีเงาฝั่งตรงข้าม), a (แรง 0..1)}] เรียงแรงสุดก่อน · สูงสุด 2 แหล่ง (ฟ้า + โคมที่ใกล้สุด)
 */
export function lightSources(x, y, { camX, camY = 0, vw, lights = [], env = null }) {
  const S = skyOf(env), n = S.night, d = S.dusk, day = S.day;
  const out = [];
  const col = mix(S, [255, 240, 205], [255, 168, 92], [178, 196, 255]).join(',');
  const shade = mix(S, [150, 110, 170], [140, 80, 150], [70, 60, 140]).join(',');
  if (env?.wins) {
    // ในร่ม: หน้าต่างที่ใกล้สุด (แรงลดตามระยะ) — กลางวัน/เย็นแสงแดดเข้ามา · กลางคืนแสงจันทร์จาง
    let best = null, bw = 0;
    for (const w of env.wins) {
      const dx = w.x - x, dy = w.y - y, dist = Math.hypot(dx, dy), R = 900;
      if (dist > R) continue;
      const k = (1 - dist / R) * w.w;
      if (k > bw) { bw = k; best = { ux: dx / (dist || 1), uy: dy / (dist || 1) }; }
    }
    if (best) out.push({ ...best, col, shade, a: Math.min(1, bw * (0.7 * day + 0.95 * d + 0.35 * n)) });
  } else {
    const [lx, ly] = skyPoint(S, vw, camY, env, true);
    const sx = x - camX, sy = y + camY;
    const ux = lx - sx, uy = ly - sy;
    const l = Math.hypot(ux, uy) || 1;
    out.push({ ux: ux / l, uy: uy / l, col, shade, a: 0.55 * day + 0.95 * d + 0.6 * n });
  }
  // โคมที่ใกล้สุด: กลางคืน/แดดเย็นเด่น กลางวันจาง
  let best = null, bw = 0;
  for (const L of lights) {
    const dx = L.x - x, dy = L.y - y, dist = Math.hypot(dx, dy), R = L.r * 1.6;
    if (dist > R) continue;
    const w = (1 - dist / R) * L.w * (0.15 + 0.85 * n + 0.5 * d);
    if (w > bw) { bw = w; best = { ux: dx / (dist || 1), uy: dy / (dist || 1) }; }
  }
  if (best && bw > 0.05) out.push({ ...best, col: '255,196,120', shade: '120,70,120', a: Math.min(1, bw * 1.4) });
  out.sort((a, b) => b.a - a.a);
  return out;
}

// ดาดฟ้าเปิดโล่ง: เก็บเฉพาะค่าสีโปร่งใสที่เปลี่ยนอย่างช้า ๆ ไม่ย่อภาพเกม
// รวมแสงฝั่งใกล้ เงาฝั่งไกล และเงาขอบจอเป็นชั้นเดียว ใช้ซ้ำจนทิศแสงหรือขนาดจอเปลี่ยน
let roofTint, roofTintKey;
function drawRoofTint(c, S, vw, H, lx, ly, K, mask) {
  const key = [vw, H, lx, ly, S.day, S.night, K, mask].join();
  if (roofTintKey !== key) {
    roofTint ??= document.createElement('canvas');
    const w = Math.ceil(vw / 3), h = Math.ceil(H / 3);
    if (roofTint.width !== w || roofTint.height !== h) {
      roofTint.width = w; roofTint.height = h;
    }
    const g = roofTint.getContext('2d');
    g.setTransform(w / vw, 0, 0, h / H, 0, 0);
    g.clearRect(0, 0, vw, H);
    if (mask & 1) {
      const warm = mix(S, [255, 236, 170], [255, 179, 102], [185, 202, 255]);
      const cool = mix(S, [122, 106, 188], [131, 68, 149], [48, 38, 124]);
      const tint = g.createRadialGradient(lx, ly, 16, lx, ly, Math.hypot(vw, H));
      tint.addColorStop(0, 'rgba(' + warm + ',' + (.06 + .05 * S.dusk) * K + ')');
      tint.addColorStop(.32, 'rgba(' + warm + ',0)');
      tint.addColorStop(.46, 'rgba(' + cool + ',' + .04 * S.night * K + ')');
      tint.addColorStop(1, 'rgba(' + cool + ',' + (.085 + .12 * S.night) * K + ')');
      g.fillStyle = tint; g.fillRect(0, 0, vw, H);
    }
    if (mask & 16) {
      const shade = mix(S, [90, 50, 70], [90, 40, 70], [20, 15, 50]);
      const edge = g.createRadialGradient(vw / 2, H * .55, Math.min(vw, H) * .5, vw / 2, H * .55, Math.max(vw, H) * .75);
      edge.addColorStop(0, 'rgba(' + shade + ',0)');
      edge.addColorStop(1, 'rgba(' + shade + ',' + (.24 + .072 * S.night) * (.75 + .25 * K) + ')');
      g.fillStyle = edge; g.fillRect(0, 0, vw, H);
    }
    roofTintKey = key;
  }
  c.drawImage(roofTint, 0, 0, vw, H);
}

/**
 * วาดชั้นแสง (พิกัดจอ หน่วยฉาก — ctx ตั้ง setTransform(k,0,0,k,0,0) มาแล้ว)
 * o: { camX, camY, vw, H, t, roof: เปิดการย้อมสีเฉพาะดาดฟ้า, air: { rays, grade } ใช้แทนลำแสง/โทนสีแบบเดิม, lights: [{x, y, r, w}] (พิกัดโลก), sun: true = มีดวงอาทิตย์/จันทร์ในฉากนี้ }
 */
export function drawLightFx(c, { camX, camY = 0, vw, H, t, lights = [], sun = true, env = null, roof = false, air = null, extTop = 0, extBottom = 0 }) {
  if (!LV) return;
  // extTop/extBottom = จอที่ต่อเกินกรอบฉากบน/ล่าง (หน้าแรกบน iPad) — ทาชั้นแสงให้คลุมถึงขอบจอจริง
  const Y0 = -extTop, YH = H + extTop + extBottom;
  const S = skyOf(env), n = S.night, d = S.dusk, day = S.day;
  const indoor = !!env?.wins;
  if (indoor) sun = false;
  if (air?.room) { air.room.fx(c, { camX, camY, vw, H, t }); return; }   // ชั้น 1–2 ของปราสาทแบบใหม่: แผนที่แสงทั้งห้อง (room-light.js)
  const K = [0, 1, 1.9, 2.9][LV];   // ตัวคูณความแรง
  const M = (import.meta.env.DEV && window.__fxMask != null) ? window.__fxMask : 31;   // ทดสอบทีละชั้น (dev)
  c.save();

  // ── 1 โทนสีทั้งฉาก: ย้อมแบบคูณ (multiply) = สีอิ่มขึ้น ไม่ซีดเป็นหมอก · บนอุ่นกว่า ล่างมีน้ำหนัก ──
  // จุดแหล่งแสงบนจอ (ดวงอาทิตย์ตามเวลา · กลางคืน = ตำแหน่งดวงจันทร์)
  const changing = roof && !env && S.moonPos.east > 0 && n > 0 && n < 1;
  const source = skyPoint(S, vw, camY, env);
  const [lx, ly] = source;
  perfPhase('· แสง: ย้อมทั้งจอ (คูณ)');
  if ((M & 1) && indoor) {
    // ── ในร่ม: ไม่มีทิศแดดบนจอ — ทั้งห้องย้อมตามเวลา (กลางวันแทบไม่เปลี่ยน · เย็นอุ่นขึ้น · กลางคืนมืดลงอมม่วง โคมเด่นขึ้น) ──
    c.globalCompositeOperation = 'multiply';
    const tone = mix(S, [253, 250, 255], [248, 232, 234], [228, 220, 248]).map((v) => Math.round(255 - (255 - v) * Math.min(1.6, K)));   // ห้องยังต้องมองเห็นชัด — มืดลงแค่นิดเดียว
    c.fillStyle = `rgb(${tone})`; c.fillRect(0, Y0, vw, YH);
    // ปิดโคมยามค่ำ (ชั้น 2) = ห้องมืดลงอีก · ไฟโคมระย้ายังเรืองอยู่ (ชั้น 2 ด้านล่าง)
    if (env.dark > 0.01) { c.fillStyle = `rgba(150,140,210,${Math.min(0.55, env.dark * 0.5 * (0.7 + 0.3 * K)).toFixed(3)})`; c.fillRect(0, Y0, vw, YH); }
  } else if (!roof && (M & 1)) {
  // ── 1 แสงทิศทางเดียว: ฝั่งแหล่งแสงสว่างเท่าเดิม → อีกฝั่งค่อย ๆ มืดและอมสี (multiply) = ภาพมีมิติ ไม่แบน ──
  c.globalCompositeOperation = 'multiply';
  const far = mix(S, [236, 228, 246], [214, 176, 206], [168, 156, 220]).map((v) => Math.round(255 - (255 - v) * Math.min(2.2, K)));
  const farR = Math.hypot(vw, H) * 0.95, farW = 0.45 - 0.08 * (K - 1);   // ไล่จากขาวล้วน (ถึงสัดส่วน farW) → สีฝั่งไกล
  const gx = cachedGrad(c, 'far', `${lx},${ly},${vw},${H},${K},${far}`, () => {
    const g = c.createRadialGradient(lx, ly, 40, lx, ly, farR);
    g.addColorStop(0, 'rgb(255,255,255)'); g.addColorStop(farW, 'rgb(255,255,255)'); g.addColorStop(1, `rgb(${far})`);
    return g;
  });
  // รอบแหล่งแสงคูณด้วยขาวล้วน = สีเดิม → เว้นไม่ทา
  c.fillStyle = gx; fillCirc(c, 0, Y0, vw, Y0 + YH, lx, ly, farW > 0 ? 40 + (farR - 40) * farW : 0, true);
  perfPhase('· แสง: แสงอุ่น (soft-light)');
  // ── แสงอุ่นรอบแหล่งแสง (soft-light — เพิ่มสีอิ่มฝั่งสว่าง: เย็นส้มทอง กลางคืนอมฟ้าม่วง) ──
  c.globalCompositeOperation = 'soft-light';
  const wc = mix(S, [255, 196, 110], [255, 120, 40], [140, 120, 255]);
  const wa = Math.min(0.9, (0.18 + 0.3 * d + 0.1 * n) * K);
  const warmR = Math.max(vw, H) * 0.7;
  const gw = cachedGrad(c, 'warm', `${lx},${ly},${vw},${H},${wa},${wc}`, () => {
    const g = c.createRadialGradient(lx, ly, 20, lx, ly, warmR);
    g.addColorStop(0, `rgba(${wc},${wa})`); g.addColorStop(1, `rgba(${wc},0)`);   // ห้ามเข้มเกิน — soft-light สีอ่อนทาทั้งจอ = ภาพซีดเป็นหมอก
    return g;
  });
  // นอกวง warmR โปร่งใส 100% = สีเดิม → เว้นไม่ทา
  c.fillStyle = gw; fillCirc(c, 0, Y0, vw, Y0 + YH, lx, ly, warmR, false);
  }

  // ── 3 ดวงอาทิตย์/จันทร์: แสงฟุ้งใหญ่ + ลำแสงเฉียง ──
  perfPhase('· แสง: ดวงอาทิตย์+ลำแสง');
  c.globalCompositeOperation = 'screen';
  if (air && (M & 2)) air.rays(c, { camX, camY, vw, H, t });   // บรรยากาศแบบ shader ของฉาก (roof-air.js): ลำแสงโดนบังจริง แทนลำแสงสามเหลี่ยม
  else if (sun && (M & 2)) {
    const sunVis = day + d;
    const fade = changing ? Math.min(1, Math.abs(n - .5) * 4) : 1;
    const col = n > 0.5 ? '190,200,255' : d > day ? '255,190,130' : '255,236,190';
    const a = fade * Math.min(1, (n > 0.5 ? 0.18 : 0.45 * sunVis) * (0.6 + 0.4 * K)), gs = 190 * (0.8 + 0.25 * K);
    c.globalAlpha = a; c.drawImage(glowSprite(col), lx - gs, ly - gs, gs * 2, gs * 2);
    c.globalAlpha = a * 0.5; c.drawImage(glowSprite('255,255,240'), lx - 60, ly - 60, 120, 120);
    // ลำแสง: ลิ่มยาวส่องลงเฉียงจากแหล่งแสง ส่ายช้า ๆ คนละจังหวะ
    for (let i = 0; i < 6; i++) {
      const ang = Math.PI * 0.5 + (lx < vw / 2 ? -0.55 : 0.55) + (i - 2.5) * 0.16 + Math.sin(t * 0.004 + i * 1.7) * 0.04;
      const len = H * 1.6, wid = (0.012 + 0.014 * hash(i + 3)) * (0.7 + 0.4 * K);   // ลำแสงเรียว (กว้างไป = ฉากจางเป็นหมอก)
      const ra = fade * (n > 0.5 ? 0.025 * (K - 1) : 0.07 * sunVis * K) * (0.6 + 0.4 * Math.sin(t * 0.006 + i * 2.1));
      const gr = c.createLinearGradient(lx, ly, lx + Math.cos(ang) * len, ly + Math.sin(ang) * len);
      gr.addColorStop(0, `rgba(${col},${ra})`); gr.addColorStop(0.55, `rgba(${col},${ra * 0.5})`); gr.addColorStop(1, `rgba(${col},0)`);
      c.globalAlpha = 1; c.fillStyle = gr;
      c.beginPath(); c.moveTo(lx, ly);
      c.lineTo(lx + Math.cos(ang - wid) * len, ly + Math.sin(ang - wid) * len);
      c.lineTo(lx + Math.cos(ang + wid) * len, ly + Math.sin(ang + wid) * len);
      c.closePath(); c.fill();
    }
  }

  perfPhase('· แสง: แสงโคม');
  // ── 2 แสงฟุ้งรอบโคม/ไฟ (กลางคืนสว่าง · กลางวันจาง) ──
  // ในร่ม: โคมในฉากมีแสงฟุ้งของตัวเองอยู่แล้ว — กลางวันไม่เติม (ไม่งั้นทั้งห้องเป็นหมอก) · เย็น/กลางคืนค่อยเติม
  const la = (indoor ? 0.7 * n + 0.3 * d : 0.12 + 0.55 * n + 0.35 * d) * (0.7 + 0.4 * K);
  const lspr = glowSprite('255,214,150');
  for (const L of (M & 4) ? lights : []) {
    const x = L.x - camX, y = L.y + camY;
    if (x < -L.r || x > vw + L.r) continue;
    const fl = 0.85 + 0.15 * Math.sin(t * 0.05 + L.x * 0.01);
    c.globalAlpha = Math.min(1, la * L.w * fl);
    const rr = L.r * (0.6 + 0.2 * K); c.drawImage(lspr, x - rr, y - rr, rr * 2, rr * 2);
  }

  perfPhase('· แสง: วงแสงลอย');
  // ── 4 วงแสงลอย (โบเก้) — ชั้นหน้าสุด เลื่อนเร็วกว่ากล้อง ──
  const bcols = ['255,214,170', '255,190,220', '255,240,200', '220,210,255'];
  for (let i = 0; i < ((M & 8) ? (indoor ? 0 : 9) : 0); i++) {   // ในร่ม = ไม่มีวงแสงลอย (บนผนังดูเป็นคราบ)
    const sz = 10 + 26 * hash(i + 11), par = 1.2 + 0.6 * hash(i + 5);
    const span = vw + 200;
    const x = ((((hash(i) * 3000 - camX * par + t * (0.08 + 0.1 * hash(i + 2))) % span) + span) % span) - 100;
    const y = H * (0.12 + 0.8 * hash(i + 7)) + Math.sin(t * 0.01 + i) * 10 + camY * 0.3;
    c.globalAlpha = (0.08 + 0.12 * hash(i + 9)) * (0.6 + 0.4 * K) * (0.6 + 0.4 * Math.sin(t * 0.02 + i * 2)) * (0.55 + 0.45 * (n + d));
    c.drawImage(bokehSprite(bcols[i % 4]), x - sz, y - sz, sz * 2, sz * 2);
  }

  // ── 5 ขอบจอมืดนิด ๆ ──
  perfPhase('· แสง: ขอบจอมืด');
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  if (roof) {
    if (air && (M & 17)) air.grade(c, { camX, camY, vw, H, t });
    else if (M & 17) {
      const [tx, ty] = changing ? skyPoint(S, vw, camY, env, true) : source;
      drawRoofTint(c, S, vw, H, tx, ty, K, M & 17);
    }
    c.restore(); perfPhaseEnd(); return;
  }
  if (!(M & 16)) { c.restore(); perfPhaseEnd(); return; }
  const vc = mix(S, [90, 50, 70], [90, 40, 70], [20, 15, 50]);
  const va = Math.min(0.85, (0.5 + 0.15 * n) * (0.75 + 0.25 * K));
  const vg = cachedGrad(c, 'vign', `${vw},${H},${va},${vc}`, () => {
    const g = c.createRadialGradient(vw / 2, H * 0.55, Math.min(vw, H) * 0.5, vw / 2, H * 0.55, Math.max(vw, H) * 0.75);
    g.addColorStop(0, `rgba(${vc},0)`); g.addColorStop(1, `rgba(${vc},${va})`);
    return g;
  });
  // กลางจอโปร่งใส 100% (ในวงใน) = สีเดิม → เว้นไม่ทา
  c.fillStyle = vg; fillCirc(c, 0, Y0, vw, Y0 + YH, vw / 2, H * 0.55, Math.min(vw, H) * 0.5, true);
  c.restore();
  perfPhaseEnd();
}
