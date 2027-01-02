// src/town/rim-light.js
// ─────────────────────────────────────────────────────────────
// แสงขอบรอบตัว (rim light) — ทดลองกับน้องส้มตัวหลักตัวเดียวที่ดาดฟ้าชั้น 3 (ผู้ใช้ 16 พ.ย. 2026)
//
// วิธี: วาดตัวน้องลงผืนแยก (O) แล้วหา "ขอบฝั่งที่หันหาแสง" จากรูปเงาของตัวเอง
//   ขอบสว่าง = เนื้อตัว − เนื้อตัวที่เลื่อนไปทางแหล่งแสงนิดเดียว → เหลือแถบบาง ๆ เฉพาะขอบด้านที่โดนแสง
//   ย้อมสีแสง (แดดกลางวันครีม · แดดเย็นส้มทอง · กลางคืนแสงจันทร์ฟ้าม่วง · ใกล้โคม = ส้มอุ่น) แล้วแปะแบบ screen
//   ทำที่ความละเอียดครึ่งหนึ่งแล้วขยายกลับ = ขอบนุ่มฟุ้งออกนิด ๆ (ไม่ใช้ ctx.filter — Safari ไม่รองรับ)
//   ฝั่งตรงข้ามแสง: เงาในตัวจาง ๆ (multiply ภายในเนื้อตัวเท่านั้น ไม่ลามออกนอกตัว = ไม่เป็นเส้นขอบ)
// ความแรงตามระดับแสงในตั้งค่า (light-fx.js) · ปิด = วาดตัวตามปกติ ไม่เสียแรงเครื่องเลย
// ─────────────────────────────────────────────────────────────
import { lightFxLevel, lightSources } from './light-fx.js';
import { RIM_GL, rimLayerGL } from './rim-gl.js';
import { phase as perfPhase, phaseEnd as perfPhaseEnd } from '../perf-hud.js';   // ?perf=gpu วัดเวลาทาสีทีละขั้น
export { RIM_GL };
// กรอบพอดีตัว (at.fit) เปิด/ปิด — ปิด = ทาสีทั้งผืนแบบเดิม (ปุ่มเทียบในกล่องวัด ?perf · dev: window.__noFit)
export const RIM_FIT = { on: true };

// เส้นแสงรอบตัว เปิด/ปิดแยกได้ในตั้งค่า (ผู้ใช้ 16 พ.ย.) · จำในเครื่อง · ค่าเริ่มต้น = เปิด
// ปิดแล้วยังมีเงาในตัว + เงาทอดบนพื้น ตามระดับ "แสงและเงา"
const RIM_KEY = 'cookie-runner:town:rim';
let RIM = true;
try { RIM = localStorage.getItem(RIM_KEY) !== '0'; } catch { /* ค่าเริ่มต้น */ }
export const rimOn = () => RIM;
export function setRimOn(v) { RIM = !!v; try { localStorage.setItem(RIM_KEY, RIM ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ } }
// เงาตัวบนพื้นแบบใหม่ (รูปตัวจริงทอดตามแสง) เปิด/ปิดในตั้งค่า (ผู้ใช้ 16 พ.ย.) · เปิด = ไม่วาดเงาวงรีใต้ตัวแบบเดิม (ห้ามซ้อนกัน)
const CAST_KEY = 'cookie-runner:town:castShadow';
let CAST = true;
try { CAST = localStorage.getItem(CAST_KEY) !== '0'; } catch { /* ค่าเริ่มต้น */ }
export const castOn = () => CAST;
export function setCastOn(v) { CAST = !!v; try { localStorage.setItem(CAST_KEY, CAST ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ } }

/** ใช้แถบแสงขอบซ้ำ n เฟรมตอนยืนนิ่ง (ทดลอง 6 ธ.ค. 2026 · รอผู้ใช้ดู) · n = 1 (ค่าเริ่ม) = คิดใหม่ทุกเฟรมแบบเดิม */
export const RIM_REUSE = { n: 1 };
const rimKeeps = new Map();
function rimKeep(m, dx0, dy0, W, Hh, sig) {
  const N = (import.meta.env.DEV && window.__abReuseN) || RIM_REUSE.n;   // __abReuseN = ทดสอบ headless เท่านั้น
  if (!(N > 1)) return null;
  const key = `${dx0},${dy0},${W},${Hh}`;   // แยกตามตัว (คนละตำแหน่งบนจอ)
  sig += `|${m.a},${m.d},${Math.round(m.e * 4)},${Math.round(m.f * 4)}`;
  let e = rimKeeps.get(key);
  if (!e || e.sig !== sig) {
    // เห็นครั้งแรก/เปลี่ยน = คิดแบบเดิม ยังไม่สร้างผืนเก็บ (ตัวที่กำลังเดินไม่เสียผืนใหม่ทุกเฟรม)
    if (!e) { if (rimKeeps.size > 16) rimKeeps.clear(); e = {}; rimKeeps.set(key, e); }
    e.sig = sig; e.uses = 0; e.ready = false;
    return null;
  }
  if (!e.cv) { e.cv = document.createElement('canvas'); e.cv.width = W; e.cv.height = Hh; }
  e.fresh = !e.ready || e.uses++ % N === 0;
  if (e.fresh) { e.ready = true; e.uses = 1; }
  return e;
}
const BUF = {};
// จุดแปะซ้ำของการเบลอเส้นแสง: กลาง 0.2 + วงรอบ 8 จุด (ห่างสลับ 1 / 0.55) จุดละ 0.1
const TAPS = [[0, 0, 0.2]];
for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? 1 : 0.55; TAPS.push([Math.cos(an) * rr, Math.sin(an) * rr, 0.1]); }
function buf(name, w, h) {
  let c = BUF[name];
  if (!c) { c = BUF[name] = document.createElement('canvas'); c.getContext('2d'); }
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  return c;
}
/** เข้าฉากที่ใช้แสงแบบใหม่ (sun-light.js): คืนผืนทำงานของแสงขอบ — ฉากไหนใช้อีกก็สร้างใหม่เอง */
export function dropRim() { for (const c of Object.values(BUF)) c.width = c.height = 0; rimKeeps.clear(); }

/**
 * วาดตัวละครพร้อมแสงขอบ
 * c: ctx หลัก (ตั้งกรอบโลกมาแล้ว) · box: {x0,y0,x1,y1} พิกัดโลกที่ครอบตัวทั้งหมด (เผื่อกว้าง — นอกกรอบจะโดนตัด)
 * draw(g): วาดตัวลง g ด้วยพิกัดโลกเดิม · at: {x,y} จุดกลางตัว (พิกัดโลก) ใช้หาทิศแสง · scene: {camX,camY,vw,H,lights}
 */
export function drawWithRim(c, box, draw, at, scene) {
  const LV = lightFxLevel();
  if (!LV || (import.meta.env.DEV && window.__rimOff)) { draw(c); return; }
  const m = c.getTransform();
  // กรอบกลับซ้าย-ขวาได้ (เรือหันซ้าย = scale −1) — ใช้ขนาดสเกลแบบไม่ติดลบ · พิกัดใน box/at.neck/at.cx = พิกัดของกรอบที่ส่งมา
  // at.x/at.y = พิกัดฉาก (หาทิศแสง) · at.lx/at.ly = จุดกลางตัวในพิกัดกรอบ (ไม่ส่ง = ใช้ at.x/at.y)
  const SX = Math.abs(m.a);
  // at.unit = ขนาดตัวเทียบน้องในเมือง (SC ≈ 1.41) — ความหนาเส้นแสง/ความเบลอ/ความเบลอเงาโตตามตัว (หน้าแรกตัวใหญ่กว่า ~2 เท่า)
  const SXU = SX * (at.unit ?? 1);
  const xa = m.a * box.x0 + m.e, xb = m.a * box.x1 + m.e;
  const dx0 = Math.floor(Math.min(xa, xb)), dy0 = Math.floor(m.d * box.y0 + m.f);
  const W = Math.ceil(Math.abs(xb - xa)) + 2, Hh = Math.ceil(m.d * (box.y1 - box.y0)) + 2;
  if (W < 4 || Hh < 4) { draw(c); return; }
  // ภาพตัวละครสำเร็จ (RIM_SPRITE · ทดลอง): เฟรมที่ไม่ต้องวาดใหม่ = แปะภาพเดิมแล้วจบ
  const SPL = at.sprite ? lightSources(at.x, at.y, scene) : null;
  const SP = SPL ? spriteOf(at, m, W, Hh, `${LV}|${RIM}|${CAST}|${at.gain}|${at.tint}|` + SPL.map((s) => s.col + '/' + s.shade).join('|'), SPL.flatMap((s) => [s.ux, s.uy, s.a])) : null;
  if (SP && !SP.fresh && SP.meta) { spriteBlit(c, SP, m); return; }

  // ── ตัวน้องลงผืนแยก ──
  const O = buf('o', W, Hh), og = O.getContext('2d');
  og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1;
  og.clearRect(0, 0, W, Hh);
  og.setTransform(m.a, m.b, m.c, m.d, m.e - dx0, m.f - dy0);
  draw(og);
  og.setTransform(1, 0, 0, 1, 0, 0);
  perfPhase('· แสงขอบ: รูปเงาครึ่ง/เตรียม', og);
  if (import.meta.env.DEV && window.__rimProbe) window.__rimProbe(O, { W, Hh, dx0, dy0, m, box, at });   // วัดกรอบ (เครื่องมือทดสอบ)

  // ── กรอบที่มีตัวน้องจริง (at.fit พิกัดโลก · perf 4 ธ.ค.) — box เผื่อกว้างไว้ แต่ตัวจริงกินที่แค่ ~12% ──
  // ทุกขั้นข้างล่างทาสีเฉพาะในกรอบนี้ (คำสั่งเดิม ผืนขนาดเดิม สูตรเดิม) · นอกกรอบไม่มีตัวน้อง = ค่าเป็นศูนย์อยู่แล้ว
  // ผู้เรียกต้องรับรองว่าตัวทั้งตัวอยู่ใน fit (วัดแล้วเผื่อขอบ) · ไม่ส่ง = ทั้งผืนแบบเดิม
  let tx0 = 0, ty0 = 0, tx1 = W, ty1 = Hh;
  if (at.fit && RIM_FIT.on && !(import.meta.env.DEV && window.__noFit)) {
    const fa = m.a * at.fit.x0 + m.e - dx0, fb = m.a * at.fit.x1 + m.e - dx0, PAD = 8;   // PAD = เผื่อการเกลี่ยสีตอนย่อ/ขยายผืน
    tx0 = Math.max(0, Math.floor(Math.min(fa, fb)) - PAD); tx1 = Math.min(W, Math.ceil(Math.max(fa, fb)) + PAD);
    ty0 = Math.max(0, Math.floor(m.d * at.fit.y0 + m.f - dy0) - PAD); ty1 = Math.min(Hh, Math.ceil(m.d * at.fit.y1 + m.f - dy0) + PAD);
    if (tx1 <= tx0 || ty1 <= ty0) { tx0 = 0; ty0 = 0; tx1 = W; ty1 = Hh; }
  }
  const tw = tx1 - tx0, th = ty1 - ty0;
  const clipT = (g) => { g.save(); g.beginPath(); g.rect(tx0, ty0, tw, th); g.clip(); };
  // แปะผืนขนาดเดียวกับ O ลง g เฉพาะส่วนในกรอบ (ox, oy = ตำแหน่งที่เดิมแปะทั้งผืน)
  const putT = (g, img, ox, oy) => g.drawImage(img, tx0, ty0, tw, th, ox + tx0, oy + ty0, tw, th);

  // รูปเงาความละเอียดครึ่งหนึ่ง (ขอบนุ่ม + เบาเครื่อง)
  const w2 = Math.ceil(W / 2), h2 = Math.ceil(Hh / 2);
  // (ทำทีหลัง ตอนรู้ว่าต้องใช้ทาง 2D — ต้องทำก่อนทาเงาในตัว เหมือนเดิม)
  let Mk = null, R = null;
  const half = () => {
    Mk = buf('m', w2, h2); const mg = Mk.getContext('2d');
    mg.clearRect(0, 0, w2, h2);
    mg.save(); mg.beginPath();
    mg.rect(Math.floor(tx0 * w2 / W) - 2, Math.floor(ty0 * h2 / Hh) - 2, Math.ceil(tw * w2 / W) + 4, Math.ceil(th * h2 / Hh) + 4); mg.clip();
    mg.drawImage(O, 0, 0, w2, h2);
    mg.restore();
    R = buf('r', w2, h2);
  };
  const px = SXU / 2;   // หน่วยโลก 1 = กี่พิกเซลบนผืนครึ่ง
  // แถบขอบ: จุดที่ยังอยู่ในตัวเมื่อขยับไปทางแสง ol หน่วย แต่หลุดออกนอกตัวเมื่อขยับ ol+thick
  // = แถบที่เริ่มถัดจากเส้นขอบเข้ามา (เส้นขอบน้ำตาลไม่โดนแสงทับจนซีด · หนวดเส้นบาง ๆ ไม่ติดแสง)
  // full = ทำที่ความละเอียดเต็ม (แถบบางคม ไม่ฟุ้งไปทับเส้นขอบ) · ไม่ full = ครึ่งความละเอียด (แถบกว้างนุ่ม)
  const OL = 2.2;
  // ── คิดแถบเฉพาะกรอบที่ถูกใช้จริง (ภาพเหมือนเดิมทุกพิกเซล · เทียบแล้ว tools/perf/parity.mjs) ──
  // แถบหัวกับแถบตัวคิดแยกกันคนละรอบ แต่รอบหัวใช้แค่แถวของหัว รอบตัวใช้แค่แถวของตัว และส่วนที่เลยขอบผ้าใบไม่มีใครเห็น
  // เดิมคิดเต็มผืนทุกรอบ (หน้าแรกมือถือ ผืนสูงเกินจอ ~20%) — ตอนนี้ตัด (clip) ให้เหลือกรอบที่ต้องใช้ + เผื่อระยะเยื้อง/เบลอ
  // พิกเซลในกรอบคิดด้วยคำสั่งเดิมทุกอย่าง จึงได้ค่าเดิม · นอกกรอบค้างของเก่าไว้แต่ไม่มีขั้นไหนอ่าน
  // (ตัวน้อง O กับรูปเงาครึ่ง Mk ยังวาดเต็มผืน — เงาทอดบนพื้นพับทั้งตัวลงมา ส่วนที่เลยขอบบนจึงยังโผล่เป็นปลายเงา)
  const band = (thick, ux, uy, col, a, full, rx0, ry0, rx1, ry1) => {
    const src = full ? O : Mk, D = full ? buf('rf', W, Hh) : R, dg = D.getContext('2d'), q = full ? SXU : px;
    const x0 = Math.max(0, rx0), y0 = Math.max(0, ry0), x1 = Math.min(D.width, rx1), y1 = Math.min(D.height, ry1);
    dg.save();
    dg.beginPath(); dg.rect(x0, y0, Math.max(0, x1 - x0), Math.max(0, y1 - y0)); dg.clip();
    dg.globalCompositeOperation = 'source-over'; dg.globalAlpha = 1;
    dg.clearRect(0, 0, D.width, D.height);
    dg.drawImage(src, -ux * OL * q, -uy * OL * q);
    dg.globalCompositeOperation = 'destination-out';
    dg.drawImage(src, -ux * (OL + thick) * q, -uy * (OL + thick) * q);
    dg.globalCompositeOperation = 'source-in';
    dg.fillStyle = `rgba(${col},${Math.min(1, a)})`; dg.fillRect(0, 0, D.width, D.height);
    dg.restore();
    return D;
  };
  // ส่วนของผืนที่ตกบนผ้าใบปลายทาง (ผืนแปะที่ dx0, dy0 แบบไม่มี transform)
  const cw = c.canvas.width, chh = c.canvas.height;
  const vx0 = Math.max(tx0, -dx0), vx1 = Math.min(tx1, cw - dx0), vy0 = Math.max(ty0, -dy0), vy1 = Math.min(ty1, chh - dy0);

  const src = lightSources(at.x, at.y, scene);
  // ทดสอบทีละชั้น (dev): 1 เงาในตัว · 2 ขอบสว่าง · 4 เงาทอดบนพื้น · 8 แสงตกบนพื้น
  let RM = (import.meta.env.DEV && window.__rimMask != null) ? window.__rimMask : 15;
  if (!RIM) RM &= ~2;
  if (!CAST) RM &= ~12;   // ปิดเงาแบบใหม่ = ไม่มีทั้งเงาทอดและแสงบนพื้น (ใช้วงรีเดิมแทน — main.js)
  const K = [0, 0.65, 1, 1.4][LV] * (at.gain ?? 1);   // gain = ตัวเล็ก/ขนสีอ่อน ขอแรงขึ้น (ลูกแมวห้องเลี้ยง)
  // หัวใช้แถบบางกว่าตัว (ผู้ใช้ 16 พ.ย.): ตาอยู่ชิดขอบหัว แถบหนา = แสงทับตา · ตัด/แขน/ขา/หาง คงความหนาเดิม
  const ny = at.neck != null ? Math.round(m.d * at.neck + m.f - dy0) : -1;
  // เบลอเส้นแสงนิด ๆ (ผู้ใช้ 16 พ.ย.: "ชัดไปหน่อย ใส่ความเบลอนิดนึง") — แปะซ้ำเยื้องรอบตัว 2 วง (9 ครั้ง) แทน ctx.filter (Safari ไม่มี)
  // ยังตัดด้วยรูปตัวทีหลัง = เบลอแค่ด้านใน ไม่ฟุ้งออกนอกตัว · BLUR = รัศมีหน่วยโลก (dev: window.__rimBlur)
  const BLUR = (import.meta.env.DEV && window.__rimBlur != null) ? window.__rimBlur : 1.3;
  // ── เส้นแสงแบบการ์ดจอคิดรวดเดียว (rim-gl.js · สูตรเดียวกัน) — คิดตอนนี้เพราะใช้ตัวน้องก่อนทาเงาในตัว ──
  let LG = null;
  if ((RM & 2) && RIM_GL.on && src.length) {
    LG = rimLayerGL(O, W, Hh, {
      srcs: src.slice(0, 2).map((s) => ({ ux: s.ux, uy: s.uy, col: s.col, a1: Math.min(1, 1.0 * s.a * K), a2: Math.min(1, 0.26 * s.a * K) })),
      ny, SXU, OL, BLUR, taps: TAPS, shade: !!(src[0] && (RM & 1)),
    });
  }
  // ใช้แถบแสงซ้ำ (RIM_REUSE · ทดลอง 6 ธ.ค.): ตอนยืนอยู่กับที่ แสง/ตำแหน่งเท่าเดิม — คิดแถบใหม่ทุก n เฟรม
  // เฟรมที่ใช้ซ้ำยังตัดด้วยรูปตัวของเฟรมนี้ (แสงไม่ล้นนอกตัว) · ต่างจากเดิมแค่แถบตามรูปทรงช้าไป ≤ n−1 เฟรม
  const rk = (RM & 2) && !LG ? rimKeep(m, dx0, dy0, W, Hh, [tx0, ty0, tw, th, vx0, vx1, vy0, vy1, ny, K, BLUR, SXU,
    src.map((s) => [s.ux, s.uy, s.a].map((v) => v.toFixed(3)).join(':') + s.col).join('|')].join(',')) : null;
  if (!LG && (RM & 2) && !(rk && !rk.fresh)) half();   // ใช้แถบซ้ำ = ไม่ต้องย่อรูปเงา

  perfPhase('· แสงขอบ: เงาทอดบนพื้น', og);
  // ── เงาทอดบนพื้น + แสงตกบนพื้น (ผู้ใช้ 16 พ.ย.: "เงาของที่ทอดตามทิศแสง" จากภาพตัวอย่าง) ──
  // เงา = รูปตัวจริงของน้อง พับลงพื้นแล้วเอียงไปฝั่งตรงข้ามแสง: แดดต่ำ (เย็น) ยาว · เที่ยงสั้น · ใกล้โคม = ทอดออกจากโคม
  // โคนเงาเข้มตรงเท้า ปลายจางลง · เบลอนิด ๆ ด้วยการแปะซ้ำเยื้อง · กระโดดสูง = เงาจางลง
  if (at.floor != null && src[0]) {
    const Fy = m.d * at.floor + m.f, fx = m.a * at.x + m.e;
    const Fd = m.d * (at.feet ?? at.floor) + m.f;   // เท้าตอนนี้ (กระโดด = สูงกว่าพื้น)
    const up = Math.max(0, Math.min(1, (at.floor - (at.feet ?? at.floor)) / 160));   // อัตราเดียวกับเงาวงรีเดิม (main.js)
    // ยืนบนของ (เห็ด โซฟา ชั้น บันได): เงา/แสงตกอยู่แค่บนผิวของชิ้นนั้น ไม่ลอยเลยขอบออกไปกลางอากาศ (ผู้ใช้ 16 พ.ย.)
    // at.surf = { x0, x1, y0, y1 } พิกัดฉาก — y1 = ขอบล่างหน้าของชิ้น (เงาเลื่อนลงหน้าชิ้นได้นิดเดียว) · ไม่ส่ง = พื้นห้อง/ถนน ไม่ตัด
    // at.surf = { pts: [[x, y], ...] เส้นผิวบนพิกัดฉาก, depth } → แถบตามรูปผิว (หมวกเห็ดโค้ง/บันไดลาด) หนาลงมา depth
    const clipSurf = (g) => {
      const S = at.surf;
      if (!S?.pts?.length) return;
      const P = S.pts, X = (x) => m.a * x + m.e, Y = (y) => m.d * y + m.f;
      g.setTransform(1, 0, 0, 1, 0, 0);   // พิกัดจอจริง (ข้างล่างตั้งกรอบใหม่เองทุกครั้ง)
      g.beginPath();
      g.moveTo(X(P[0][0]), Y(P[0][1]) - 3 * m.d);
      for (const [x, y] of P) g.lineTo(X(x), Y(y) - 3 * m.d);
      for (let i = P.length - 1; i >= 0; i--) g.lineTo(X(P[i][0]), Y(P[i][1] + S.depth));
      g.closePath(); g.clip();
    };
    if (RM & 4) {
      const Sh = buf('sh', W, Hh), sg = Sh.getContext('2d');
      sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1;
      sg.clearRect(0, 0, W, Hh);
      putT(sg, O, 0, 0);
      sg.globalCompositeOperation = 'source-in';
      const fy = Fy - dy0, gr = sg.createLinearGradient(0, fy, 0, 0);
      for (const L of src.slice(0, 1)) {
        gr.addColorStop(0, `rgba(${L.shade},1)`); gr.addColorStop(0.55, `rgba(${L.shade},.55)`); gr.addColorStop(1, `rgba(${L.shade},.12)`);
      }
      sg.fillStyle = gr; sg.fillRect(tx0, ty0, tw, th);
      c.save();
      clipSurf(c);
      for (const L of src) {
        // ความยาวเงา ∝ มุมแสง (แนวนอน / แนวตั้ง) · แสงอยู่ต่ำกว่าตัว = ถือว่าเอียงสุดเท่านั้น
        // พับลงพื้นด้านหน้า (เข้าหาคนดู) — พื้นดาดฟ้าเป็นแถบหน้าราวกันตก เงาทอดไปด้านหลังจะไปทับโซฟา/ราว
        const kx = Math.max(-1.5, Math.min(1.5, -L.ux / Math.max(0.32, -L.uy) * 0.42));
        const q = 0.3;   // แบนเหลือ 30%
        const a = Math.min(0.6, 0.42 * L.a * K) * (1 - up * 0.6);
        if (a < 0.01) continue;
        // พับรอบเท้า: x' = x + kx·(Fd − y) · y' = Fd + q·(Fd − y) แล้วเลื่อนลงไปวางบนพื้น (Fy − Fd)
        // = กระโดดแล้วเงายังติดพื้น รูปร่างเท่าเดิม แค่จางลงตามความสูง
        const T6 = [1, 0, -kx, -q, kx * Fd, Fd * (1 + q) + (Fy - Fd)];
        // เบลอ: แปะซ้ำ 9 จุดรอบวง (แนวตั้งกว้างกว่า เพราะโดนพับแบนลง) — ขอบเงานุ่ม ไม่เป็นเส้นซ้อน
        const bl = 1.8 * SXU;
        // กรอบพอดีตัว: ทาสีเฉพาะสี่เหลี่ยมบนจอที่ครอบเงาของกรอบ (ภาพยังแปะทั้งผืนเหมือนเดิม = เกลี่ยสีเหมือนเดิมทุกจุด)
        const fitted = tw < W || th < Hh;
        if (fitted) {
          let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
          for (const [u, v] of [[tx0 - bl, ty0 - bl * 2.5], [tx1 + bl, ty0 - bl * 2.5], [tx0 - bl, ty1 + bl * 2.5], [tx1 + bl, ty1 + bl * 2.5]]) {
            const px2 = dx0 + u, py2 = dy0 + v, X = T6[0] * px2 + T6[2] * py2 + T6[4], Y = T6[1] * px2 + T6[3] * py2 + T6[5];
            X0 = Math.min(X0, X); X1 = Math.max(X1, X); Y0 = Math.min(Y0, Y); Y1 = Math.max(Y1, Y);
          }
          c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
          c.beginPath(); c.rect(Math.floor(X0) - 2, Math.floor(Y0) - 2, Math.ceil(X1 - X0) + 4, Math.ceil(Y1 - Y0) + 4); c.clip();
        }
        c.setTransform(...T6);
        c.globalCompositeOperation = 'multiply';
        for (let i = 0; i < 9; i++) {
          const an = i * Math.PI / 4, rr = i === 8 ? 0 : (i % 2 ? 1 : 0.6);
          c.globalAlpha = a * (i === 8 ? 0.3 : 0.14);
          c.drawImage(Sh, dx0 + Math.cos(an) * rr * bl, dy0 + Math.sin(an) * rr * bl * 2.5);
        }
        if (fitted) c.restore();
      }
      c.restore();
    }
    // แสงตกบนพื้นฝั่งที่หันหาแสง (วงรีแบนอุ่น ๆ ใต้เท้า) — แหล่งหลักเท่านั้น
    if ((RM & 8) && src[0]) {
      const L = src[0], rx = W * 0.42, ry = rx * 0.16;
      const cx = fx + Math.sign(L.ux || 1) * rx * 0.45 * Math.min(1, Math.abs(L.ux) * 1.6 + 0.2);
      c.save();
      clipSurf(c);
      c.setTransform(1, 0, 0, ry / rx, 0, Fy + 2 * m.d - (Fy + 2 * m.d) * ry / rx);
      c.globalCompositeOperation = 'overlay';   // พื้นสีอ่อน: screen แทบไม่เห็น → overlay ย้อมอุ่นให้เห็น
      c.globalAlpha = Math.min(0.7, 0.45 * L.a * K) * (1 - up * 0.6);
      const g = c.createRadialGradient(cx, Fy + 2 * m.d, 0, cx, Fy + 2 * m.d, rx);
      g.addColorStop(0, `rgba(${L.col},1)`); g.addColorStop(0.5, `rgba(${L.col},.35)`); g.addColorStop(1, `rgba(${L.col},0)`);
      c.fillStyle = g; c.fillRect(cx - rx, Fy + 2 * m.d - rx, rx * 2, rx * 2);
      c.restore();
    }
  }

  at.over?.(c);   // ของที่บังเงาแต่ไม่บังตัว (เรือที่กำลังกระโดดขึ้น)
  perfPhase('· แสงขอบ: เงาในตัว', og);
  // ── เงาในตัวฝั่งตรงข้ามแสงหลัก: ไล่สีเนียนข้ามตัว (ฝั่งแสงใส → ฝั่งไกลเข้มนิด) ทาเฉพาะในเนื้อตัว ──
  // (เดิมทำเป็นแถบตามขอบ = เป็นปื้นด่างบนหน้า — ผู้ใช้ไม่ได้เห็น แก้ก่อนส่ง)
  if (src[0] && (RM & 1)) {
    // คูณ (multiply) = แค่เข้มลง สีส้มไม่ซีดเป็นม่วงเทา · ไล่จากขาว (ไม่เปลี่ยน) ฝั่งแสง → สีเงาฝั่งไกล · ตัดให้อยู่ในเนื้อตัว
    const s = src[0];
    const cx = m.a * (at.lx ?? at.x) + m.e - dx0, cy = m.d * (at.ly ?? at.y) + m.f - dy0, r = (box.x1 - box.x0) * 0.2 * SX;
    const f = Math.min(0.6, 0.38 * s.a * K);   // ผู้ใช้ 16 พ.ย.: "ยังไม่ค่อยชัด" → เงาฝั่งหลังเข้มขึ้น
    const dark = s.shade.split(',').map((v) => Math.round(255 - (255 - v) * f)).join(',');
    const G = buf('g', W, Hh), gg = G.getContext('2d');
    gg.globalCompositeOperation = 'source-over';
    const g = gg.createLinearGradient(cx + s.ux * r, cy + s.uy * r, cx - s.ux * r, cy - s.uy * r);
    g.addColorStop(0, 'rgb(255,255,255)'); g.addColorStop(1, `rgb(${dark})`);
    gg.fillStyle = g; gg.fillRect(tx0, ty0, tw, th);
    clipT(gg); gg.globalCompositeOperation = 'destination-in'; gg.drawImage(O, 0, 0); gg.restore();
    og.globalCompositeOperation = 'multiply'; putT(og, G, 0, 0);
    og.globalCompositeOperation = 'source-over';
  }
  perfPhase('· แสงขอบ: แถบขอบสว่าง', og);
  // ── ขอบสว่างฝั่งที่โดนแสง (แต่ละแหล่ง) — แถบบาง + แถบกว้างจาง = ขอบคมตรงริมแล้วฟุ้งเข้าในตัว ──
  // รวมทุกแถบลงชั้นเดียว แล้วตัดด้วยรูปตัว (destination-in) = แสงไม่ล้นออกนอกเส้นตัวน้อง (ผู้ใช้ 16 พ.ย.: "เส้นแสงเกินออกมา")
  const Lr = LG ? null : buf('lr', W, Hh), lg = LG ? null : Lr.getContext('2d');
  if (lg) { lg.globalCompositeOperation = 'source-over'; lg.globalAlpha = 1; lg.clearRect(0, 0, W, Hh); }
  if (rk && !rk.fresh) {
    lg.drawImage(rk.cv, tx0, ty0, tw, th, tx0, ty0, tw, th);
    clipT(lg);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(O, 0, 0);
    lg.restore();
  } else if ((RM & 2) && !LG) {
    lg.globalCompositeOperation = 'lighter';
    const soft = (D, rad) => {
      if (rad <= 0) { lg.drawImage(D, 0, 0); return; }
      const q = rad * SXU;
      for (const [ox, oy, w] of TAPS) { lg.globalAlpha = w; lg.drawImage(D, ox * q, oy * q); }
      lg.globalAlpha = 1;
    };
    const part = (y0, y1, t1, t2, s) => {
      if (y1 <= y0) return;
      // แถวที่เลยขอบผ้าใบ = ไม่ต้องคิดแสงเลย (ไม่ถูกแปะลงจอ) · ไม่เหลือแถวไหนบนจอ = ข้ามทั้งส่วน
      const a0 = Math.max(y0, vy0), a1 = Math.min(y1, vy1);
      if (a1 <= a0 || vx1 <= vx0) return;
      lg.save(); lg.beginPath(); lg.rect(vx0, a0, vx1 - vx0, a1 - a0); lg.clip();
      const rad = BLUR * (t1 < 2 ? 0.75 : 1);
      // เบลอแปะเยื้องได้ไกลสุด 0.71·rad·SXU พิกเซล + อ่านเพื่อนบ้านอีก 1 (เกลี่ยสี) → เผื่อ ceil(rad·SXU) + 2
      const mf = Math.ceil(Math.max(0, rad) * SXU) + 2;
      soft(band(t1, s.ux, s.uy, s.col, 1.0 * s.a * K, true, vx0 - mf, a0 - mf, vx1 + mf, a1 + mf), rad);
      // แถบครึ่งความละเอียดถูกขยาย 2 เท่า: แถว y ของผืนเต็มอ่านแถวราว y·h2/Hh ของผืนครึ่ง → เผื่อ 2 แถวรอบด้าน
      lg.drawImage(band(t2, s.ux, s.uy, s.col, 0.26 * s.a * K, false,
        Math.floor(vx0 * w2 / W) - 2, Math.floor(a0 * h2 / Hh) - 2, Math.ceil(vx1 * w2 / W) + 2, Math.ceil(a1 * h2 / Hh) + 2), 0, 0, W, Hh);
      lg.restore();
    };
    for (const s of src) {
      part(0, Math.max(0, ny), 1.5, 3.2, s);   // หัว
      part(Math.max(0, ny), Hh, 3, 7, s);      // ตัว
    }
    if (rk) {   // เก็บแถบก่อนตัดด้วยรูปตัว ไว้ใช้ซ้ำเฟรมถัดไป
      const kg = rk.cv.getContext('2d');
      kg.setTransform(1, 0, 0, 1, 0, 0); kg.globalCompositeOperation = 'copy'; kg.globalAlpha = 1;
      kg.drawImage(Lr, tx0, ty0, tw, th, tx0, ty0, tw, th);
      kg.globalCompositeOperation = 'source-over';
    }
    clipT(lg);
    lg.globalCompositeOperation = 'destination-in';
    lg.drawImage(O, 0, 0);
    lg.restore();
  }
  perfPhase('· แสงขอบ: แปะตัว+แสงลงจอ', og, lg);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  putT(c, O, dx0, dy0);
  // แปะแบบ overlay: ขน/สีสว่างสว่างขึ้นอิ่มขึ้น · สีเข้ม (ตาดำ เส้นขอบ) ยังเข้มอยู่ = ตาที่อยู่ชิดขอบหัวไม่ซีดเป็นฝ้า
  // แปะสองรอบ = แรงพอ ๆ กับ screen ตรงขน แต่ไม่ล้างตา (dev: window.__rimOp ลองโหมดอื่น)
  c.globalCompositeOperation = (import.meta.env.DEV && window.__rimOp) || 'overlay';
  const putL = LG ? () => c.drawImage(LG.cv, 0, LG.sy, W, Hh, dx0, dy0, W, Hh) : () => putT(c, Lr, dx0, dy0);
  if (RM & 2) { putL(); if (c.globalCompositeOperation === 'overlay') putL(); }
  // ย้อมสีแสงทับอีกชั้น (multiply) — ขนขาว/ครีม overlay แทบไม่เปลี่ยน แสงเลยมองไม่เห็น (ผู้ใช้ 16 พ.ย.: ลูกแมวแสงน้อยไป)
  if ((RM & 2) && at.tint) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = at.tint; putL(); c.globalAlpha = 1; }
  c.restore();
  if (SP?.fresh) spriteSave(SP, O, (RM & 2) && !LG ? Lr : null, { W, Hh, tx0, ty0, tw, th, dx0, dy0, me: m.e, mf: m.f, op: (import.meta.env.DEV && window.__rimOp) || 'overlay', L: !!(RM & 2), tint: at.tint || 0 });
  perfPhaseEnd();
}

/**
 * ภาพตัวละครสำเร็จ (ทดลอง 6 ธ.ค. 2026 · RIM_SPRITE · รอผู้ใช้ดู): ตัวประกอบที่อยู่กับที่ (กัปตันเรือ) — at.sprite = ชื่อ
 * iPhone วัดจริง: กัปตันเรือวาดสดทุกเฟรม (ตัวแมว 3 ชั้น + แสงขอบ) หนักกว่าน้องตัวหลักที่ใช้ภาพแคชแล้ว
 * วาดเต็ม (ตัว + เงาในตัว + แถบแสง) ทุก n เฟรม เก็บสองผืนไว้ · เฟรมระหว่างนั้นแปะสองผืนเดิมตามตำแหน่งใหม่ (เรือโยก/กล้องเลื่อน)
 * ด้วยวิธีแปะลงจอแบบเดียวกัน (overlay สองรอบ + ย้อมสี) — ต่างจากเดิม: ท่าขยับ (หายใจ/กะพริบ) อัปเดตทุก n เฟรม + เลื่อนเศษพิกเซล
 * ใช้ได้เฉพาะตัวที่ไม่มีเงาทอดบนพื้น (at.floor) · ขนาด/ทิศ/แสงเปลี่ยน = วาดเต็มใหม่ทันที · n = 1 (ค่าเริ่ม) = วาดสดแบบเดิม
 */
export const RIM_SPRITE = { n: 1 };
const sprites = new Map();
let spriteAt = -1;   // เฟรมที่เพิ่งวาดเต็มไปแล้วหนึ่งตัว — เรือหลายลำในจอผลัดกันวาดคนละเฟรม ไม่กองในเฟรมเดียวจนสะดุด (24 ธ.ค.)
function spriteOf(at, m, W, Hh, sig, lv) {
  const N = (import.meta.env.DEV && window.__spriteN) || RIM_SPRITE.n;   // __spriteN = ทดสอบ headless เท่านั้น
  // แยกช่องตามขนาด/ทิศบนจอ: ตัวเดียวกันอาจถูกวาดหลายแบบในเฟรมเดียว (เช่น เงาสะท้อนน้ำ) — ใช้ช่องเดียวกัน = ล้างทิ้งทุกครั้ง
  const key = `${at.sprite}|${W}x${Hh}|${m.a.toFixed(3)},${m.d.toFixed(3)},${m.b.toFixed(3)},${m.c.toFixed(3)}`;
  let e = sprites.get(key);
  if (!e) { e = { o: document.createElement('canvas'), l: document.createElement('canvas') }; if (sprites.size > 8) sprites.clear(); sprites.set(key, e); }
  sig += `|${W}x${Hh}|${m.a.toFixed(4)},${m.d.toFixed(4)},${m.b.toFixed(4)},${m.c.toFixed(4)}`;
  // ทิศ/แรงแสง: กล้องเลื่อน = ทิศแดดเทียบตัวค่อย ๆ เปลี่ยน — ยอมต่างจากตอนวาดเต็มได้นิดเดียว (ทิศ ±0.04 · แรง ±0.03) เกินนั้นวาดใหม่
  const near = e.lv && e.lv.length === lv.length && lv.every((v, i) => Math.abs(v - e.lv[i]) < (i % 3 === 2 ? 0.03 : 0.04));
  if (e.sig !== sig || !e.meta || !near) { e.sig = sig; e.uses = 0; e.meta = null; }
  const due = e.uses % N === 0, now = document.timeline?.currentTime ?? performance.now();
  e.fresh = N === 1 || !e.meta || (due && spriteAt !== now);
  if (e.fresh) { e.lv = lv; spriteAt = now; }
  if (e.fresh || !due) e.uses++;
  return e;
}
function spriteSave(e, O, Lr, meta) {
  const cp = (dst, src) => {
    if (dst.width !== meta.W || dst.height !== meta.Hh) { dst.width = meta.W; dst.height = meta.Hh; }
    const g = dst.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1;
    g.drawImage(src, meta.tx0, meta.ty0, meta.tw, meta.th, meta.tx0, meta.ty0, meta.tw, meta.th);
    g.globalCompositeOperation = 'source-over';
  };
  cp(e.o, O);
  if (Lr) cp(e.l, Lr);
  e.meta = { ...meta, L: meta.L && !!Lr };
}
function spriteBlit(c, e, m) {
  // ปัดเป็นพิกเซลเต็ม: แปะเศษพิกเซล = เกลี่ยทั้งภาพ ขอบนุ่ม/เบลอลง · ปัด = คมเท่าภาพที่วาด (ตำแหน่งต่างไม่เกินครึ่งพิกเซล)
  const M = e.meta, ox = M.dx0 + Math.round(m.e - M.me), oy = M.dy0 + Math.round(m.f - M.mf);
  const put = (img) => c.drawImage(img, M.tx0, M.ty0, M.tw, M.th, ox + M.tx0, oy + M.ty0, M.tw, M.th);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingEnabled = true;
  put(e.o);
  if (M.L) {
    c.globalCompositeOperation = M.op;
    put(e.l); if (M.op === 'overlay') put(e.l);
    if (M.tint) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = M.tint; put(e.l); c.globalAlpha = 1; }
  }
  c.restore();
}
