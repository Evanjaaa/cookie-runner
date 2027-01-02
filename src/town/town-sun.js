// src/town/town-sun.js
// ─────────────────────────────────────────────────────────────
// แสงเงาแบบใหม่ของเมือง (ผู้ใช้ 31 ธ.ค. 2026: "ทำแสงเงาแบบใหม่ให้หน้าเมือง แบบเดียวกับปราสาททั้ง 3 ชั้น · เก็บของเก่าไว้ · มีปุ่มเปลี่ยน")
//   ฟ้า        ดวงอาทิตย์นุ่ม + ไอแดดหลังร้าน + ลำแสงลอดหลังคา/ต้นไม้จริง + คุมโทนทั้งภาพ (ตัววาดชุดเดียวกับดาดฟ้า · roof-air.js)
//   พื้น        ทุกชิ้นที่ตั้งอยู่ทอดเงาจาง ๆ ลงถนนตามทิศแดดจริง (รูปเงาตัดจากภาพของชิ้นนั้นเอง ผ่าน lit-hook.js — ผังที่ผู้ใช้จัดใหม่ได้เงาเองทุกชิ้น)
//   ตัวตึก/ต้นไม้  แดดอาบกว้าง ๆ ข้ามทั้งชิ้น + ขอบฟุ้งด้านรับแดด (อบรวมเป็นภาพเดียวต่อช่วงแสง — เฟรมจริงแปะภาพเดียวเท่าเดิม)
//   เย็น/ค่ำ    "แผนที่แสง" คูณทับฉาก: ไกลโคมจมในสีม่วงคราม ใกล้โคม/หน้าต่างร้านเห็นสีจริง (แทนม่านสีทึบแบบเดิม)
//   ตัวน้อง    drawSunCat (sun-light.js) ชุดเดียวกับปราสาท · เดินเข้าเงาตึก = แสงบนตัวอ่อนลง
// ปิด (ค่าเดิม) = town-daylight.js + rim-light.js แบบเดิมทั้งหมด ไม่แตะแม้แต่พิกเซลเดียว
// ─────────────────────────────────────────────────────────────
import { GY, ROAD_B, BRIDGE, PLACES, walkDip } from './layout.js';
import { lightFxLevel } from './light-fx.js';
import { sunDir, propLight, FLOOR, drawSunCat } from './sun-light.js';
import { drawSunDisc, drawHaze, drawGlare, drawRays, drawGrade } from './roof-air.js';
import { LIT } from './lit-hook.js';
import { catBox } from './cat-box.js';
import { Q, smooth, readShape, solidAt, softAt, fadeAt, castImage } from './town-shape.js';
import { townLights } from './town-daylight.js';

const KEY = 'cookie-runner:town:newlight';
export const TOWN_SUN = { on: true };
try {
  const q = new URLSearchParams(location.search), v = q.get('townlight') ?? (q.get('sunlight') === '0' ? '0' : null);
  TOWN_SUN.on = v != null ? v !== '0' : localStorage.getItem(KEY) !== '0';
} catch { /* ค่าเริ่มต้น = แบบใหม่ */ }
/** สลับแบบใหม่/เดิม (จำไว้ในเครื่อง · แยกจากของปราสาท) */
export function setTownSun(v) { TOWN_SUN.on = !!v; if (!v) dropTownSun(); try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ } }
export const townSunOn = () => TOWN_SUN.on && lightFxLevel() > 0;

/**
 * ความแรงทั้งหมดของแสงเมือง (ปรับที่นี่ที่เดียว) [กลางวัน, แดดเย็น, กลางคืน]
 *   cast เงาบนถนน (ผู้ใช้ชอบจาง ๆ นุ่ม ๆ) · reach เงายาวลงมาบนถนนได้กี่หน่วย · tall ส่วนที่สูงเกินนี้เงาละลายหมด
 *   shade ฝั่งไกลแดดของตัวตึก/ต้นไม้จมในสีเงา · light ฝั่งรับแดดสว่างอุ่น · rim แดดฟุ้งตามขอบด้านรับแดด (กว้าง นุ่ม ไม่เป็นเส้น)
 *   cat เงาตัวน้องบนถนนเทียบกับค่าเต็ม · mirror ภาพสะท้อนบนหินขัด · lamp แสงโคม/หน้าต่างในแผนที่แสง
 *   rays ลำแสงเทียบกับดาดฟ้า (แดดเย็นเบาลงมาก: ร้านกับหม้อยาอยู่ตรงหน้าดวงอาทิตย์พอดี แรงเท่าดาดฟ้าแล้วสีของชิ้นเพี้ยนเป็นเหลือง)
 */
export const TOWN = { cast: [0.17, 0.2, 0.2], reach: 60, tall: 190, shade: [0.24, 0.34, 0.16], light: [0.5, 0.78, 0.34], rim: [0.3, 0.62, 0.3], cat: 0.6, mirror: 0.2, lamp: 0.86, rays: [1, 0.3, 1] };

const LVK = [0, 0.72, 1, 1.2], clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const at3 = (S, v) => v[0] * S.day + v[1] * S.dusk + v[2] * S.night, mix = (S, d, k, n) => d.map((v, i) => Math.round(v * S.day + k[i] * S.dusk + n[i] * S.night));
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };

/** ดวงอาทิตย์/จันทร์บนจอ (หน่วยฉาก) — ต่ำสุดแตะแนวเขา ไม่จมหายก่อนฟ้าแดง */
let skyAt = null;
export function townSky(S, vw) {
  if (skyAt?.S === S && skyAt.vw === vw) return skyAt;
  const p = 1 - Math.sin(S.sunU * Math.PI), sun = { x: vw * (0.08 + 0.84 * S.sunU), y: 52 + 70 * p + 40 * p ** 9, a: clamp01(S.day + Math.sqrt(S.dusk) * (1 - S.night)) };
  const moon = { x: vw * S.moonPos.x, y: S.moonPos.y - 14, a: smooth(0.35, 0.9, S.night) };
  return (skyAt = { S, vw, sun, moon, main: moon.a > sun.a ? moon : sun, night: moon.a > sun.a });
}
export const townDisc = (c, vw, S) => drawSunDisc(c, 0, vw, S, townSky(S, vw));
/** ไอแดดหลังร้าน: ภูเขา เนิน ต้นไม้ไกล ใกล้ดวงอาทิตย์จมในแสง ของบนถนนจึงลอยเด่น (พิกัดจอ) */
export const townHaze = (c, vw, S) => drawHaze(c, 0, vw, S, GY + 4, townSky(S, vw));
/** ทางแสงบนถนนหินขัดกับผิวน้ำ ใต้ดวงอาทิตย์/จันทร์ (พิกัดโลก) */
export function townGlare(c, camX, vw, S) {
  const L = townSky(S, vw);
  drawGlare(c, camX, vw, S, GY + 1, ROAD_B - GY, FLOOR.sun * 1.1, L);
  drawGlare(c, camX, vw, S, ROAD_B + 17, 60, 0.42, L);
}

// ── รูปทรงของแต่ละชิ้น (ตัดจากภาพของมันเองครั้งเดียว · คิดในเธรดเบื้องหลัง town-shape-worker.js) ───────
const MASK = 1 / 3;   // หน้ากากบังลำแสง: จุดต่อหน่วย
const shapes = new Map(), waits = new Map();   // ชื่อชิ้น → รูปทรง · เลขงาน → รูปทรง
let budget = 0, nth = 0;   // เฟรมนี้เริ่มตัดรูปทรงได้อีกกี่ชิ้น
let helper;   // undefined = ยังไม่ลอง · null = เครื่องนี้ไม่มีเธรดเบื้องหลัง (ทำในเฟรมทีละชิ้น)
function worker() {
  if (helper !== undefined) return helper;
  try {
    if (typeof OffscreenCanvas === 'undefined' || !window.createImageBitmap) return (helper = null);
    helper = new Worker(new URL('./town-shape-worker.js', import.meta.url), { type: 'module' });
    helper.onmessage = ({ data: m }) => { const s = waits.get(m.n); if (!s) return; if (m.shape) Object.assign(s, m.shape, { ready: true }); else castReady(s, m.id, m.cast); };
    helper.onerror = () => { helper = null; for (const [key, s] of shapes) if (!s.ready) shapes.delete(key); else for (const [id, e] of s.casts) if (!e.cv) s.casts.delete(id); };   // เริ่มไม่ได้ (เบราว์เซอร์เก่า) = ใช้ทางสำรอง
  } catch { helper = null; }
  return helper;
}
function shapeOf(key, w, h, cv) {
  let s = shapes.get(key);
  if (s) return s.ready ? s : null;
  const far = worker();
  if (budget <= 0) return null;
  budget -= far ? 1 : 3;
  const W = Math.max(1, Math.ceil(w * Q)), H = Math.max(1, Math.ceil(h * Q)), small = canvas(W, H), g = small.getContext('2d');
  g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w * Q, h * Q);
  const mask = canvas(w * MASK, h * MASK), m = mask.getContext('2d');
  m.imageSmoothingQuality = 'high'; m.drawImage(cv, 0, 0, w * MASK, h * MASK); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#000'; m.fillRect(0, 0, mask.width, mask.height);
  s = { n: ++nth, w, h, mask, casts: new Map(), last: null, ready: false };
  shapes.set(key, s); waits.set(s.n, s);
  if (far) createImageBitmap(small).then((bmp) => { small.width = 0; far.postMessage({ n: s.n, bmp, w }, [bmp]); }, () => shapes.delete(key));
  else { Object.assign(s, readShape(g.getImageData(0, 0, W, H).data, W, H), { ready: true }); small.width = 0; }
  return s.ready ? s : null;
}
/** เงาทอดของชิ้น ณ ขนาด/ทิศแดดนี้ · ยังคิดไม่เสร็จ = ใช้ของเดิมไปก่อน */
function castOf(s, sx, sy, D) {
  const id = [Math.round(sx * 20), D.sig].join(), e = s.casts.get(id);
  if (e) return e.cv ? e : s.last;
  if (!helper && budget <= 0) return s.last;
  if (s.casts.size > 6) { for (const v of s.casts.values()) if (v !== s.last && v.cv) v.cv.width = 0; s.casts.clear(); }
  s.casts.set(id, { cv: null });
  if (helper) helper.postMessage({ n: s.n, id, sx, sy, D, reach: TOWN.reach, fade: TOWN.tall });
  else { budget -= 3; castReady(s, id, castImage(s, sx, sy, D, TOWN.reach, TOWN.tall)); }
  return s.last;
}
function castReady(s, id, { data, w, h, x }) {
  const e = s.casts.get(id); if (!e) return;
  const cv = canvas(w, h); cv.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0);
  Object.assign(e, { cv, x, w, h, on: s.last ? 1 : 0 }); s.last = e;
}

// ── ระหว่างวาดฉาก: ทุกชิ้นที่แปะผ่าน cached()/put() แวะมาที่นี่ก่อน ───────────────
// ของแบน/ของในน้ำ/ชิ้นย่อยของร้าน/ของบนสะพาน ไม่ทอดเงา
const FLAT = /^(critter|cb:|ball:|pk:(lawn|soil|mat|foot|petal|cup|halo|tuft)|land:(g|f\d|tunS|rope)|district|bridge|rail|sala|rose(P|In)|roseP|grove:ground|upg:|resto:|care:|toy:|xch:|pier(Sign|:)|tuft|decor:(soil|seam|petal|pawprint|paw-|turf|pebble|moss|leaffall|stone-(flat|two|one)|float|lily|lotus|duckweed|frog|ripple|bubble|bank|reed|cattail|rock-river|log|hyacinth|groundcover))|:over$/;
const HOSTED = /^(upg|resto|care|toy|xch|windmill):/;   // ชิ้นย่อยที่แปะบนตัวร้าน: อาบแดดตามกรอบของร้าน (สีต่อเนื่องกับผนัง)
const F = { c: null, k: 1, camX: 0, camY: 0, D: null, casts: [], was: [], seen: [], alpha: 0, host: null, front: false };
function onPiece(c, key, x, y, w, h, cv) {
  if (c !== F.c && !F.front) return cv;
  const m = c.getTransform(), k = F.k, long = Math.hypot(m.a, m.b); if (!long) return cv;
  const tilt = Math.abs(m.b) / long, sx = (m.a < 0 ? -long : long) / k, sy = (m.a * m.d - m.b * m.c) / (sx * k * k), W = w * Math.abs(sx), HH = h * sy;   // ช่อดอก/ชิงช้าที่ไหวเอียงอยู่ = ขนาดจริงคงที่
  if (HH < 26 || W < 14) return cv;
  const X = (m.a * (x + w / 2) + m.c * (y + h / 2) + m.e) / k - w * sx / 2, Y = (m.b * (x + w / 2) + m.d * (y + h / 2) + m.f) / k - HH / 2, X0 = sx < 0 ? X - W : X;
  const off = !F.front && (X0 > F.vw || X0 + W < 0);   // ยังไม่เข้าจอ: เตรียมไว้ก่อน แต่ยังไม่ทอดเงา
  const flat = FLAT.test(key), part = HOSTED.test(key) && key !== 'windmill:body';
  if (flat && !part) return cv;
  const s = shapeOf(key, w, h, cv); if (!s) return cv;
  const me = { x: X0, y: Y, w: W, h: HH };
  if (F.front) return part ? cv : litOf(cv, s, me, me, sx < 0, true);
  if (part) return F.host && X0 > F.host.x - 30 && X0 + W < F.host.x + F.host.w + 30 ? litOf(cv, s, me, F.host, sx < 0, false) : cv;
  if (W > 200 && HH > 150) F.host = me;
  if (HH > 60 && !off && tilt < 0.5) F.seen.push({ s, x: X, y: Y, w: w * sx, h: HH });
  const foot = Y + s.foot * sy - F.camY, tall = s.foot * sy;
  if (tilt < 0.12 && tall >= 30 && foot > GY - 24 && foot < GY + 30 && !(X0 + F.camX < BRIDGE.x1 && X0 + W + F.camX > BRIDGE.x0)) {
    if (!off) F.casts.push({ s, x: X + F.camX, foot, sx, sy });
    const e = castOf(s, sx, sy, F.D);
    if (e && !off) {
      e.on = Math.min(1, e.on + 0.06);   // เพิ่งตัดรูปเงาเสร็จ: ค่อย ๆ ปรากฏ
      c.save(); c.setTransform(k, 0, 0, k, -F.camX * k, F.camY * k); c.globalAlpha = F.alpha * e.on; c.imageSmoothingQuality = 'low';
      c.drawImage(e.cv, (sx < 0 ? X0 : X) + F.camX + e.x, foot - 1, e.w, e.h); c.restore();
    }
  }
  return litOf(cv, s, me, me, sx < 0, true);
}

// ── แดดอาบตัวตึก/ต้นไม้ ──────────────────────────────────────────
//   ไล่กว้างข้ามทั้งชิ้นตามทิศแดด (ฝั่งรับแดดอุ่น ฝั่งไกลจมสีเงา) + แดดฟุ้งตามขอบด้านรับแดด — ไม่ยุ่งกับลายข้างใน (ปั๊มนูน = ผู้ใช้ไม่ชอบ)
//   อบรวมกับภาพของชิ้นนั้นเป็นภาพใหม่ใบเดียว · ชิ้นที่ไม่เห็นเกิน 4 วิ คืนหน่วยความจำ
//   ภาพใบเดียวถูกแปะได้หลายแบบในเฟรมเดียว (ช่อดอกกลับด้าน · ชิ้นย่อยคนละจุดของร้าน) → แยกช่องเก็บต่อแบบ ไม่งั้นแย่งช่องกัน อบใหม่ทุกเฟรม ภาพกะพริบ
const lits = new Map();   // ภาพต้นทาง → { all: แบบที่แปะ → ภาพอาบแดด, last: ใบที่อบเสร็จล่าสุด }
let frame = 0, lastAt = 0, rush = 0, T = null;
const line = [];   // คิวรออบ
const GQ = 0.25, GP = 12;   // แผ่นขอบแดด: จุดต่อหน่วย · ขอบเผื่อ (จุด)
const rgba = (c, a) => `rgba(${c.map(Math.round).join()},${clamp01(a).toFixed(3)})`;
function litOf(cv, s, me, box, flip, own) {
  const L = F.L, q = (v) => Math.round(v * 10), at = own ? '' : [q((me.x - box.x) / box.w), q((me.y - box.y) / box.h), q(me.w / box.w)].join(), sig = [L.sig, F.lv].join('|'), way = (flip ? '-' : '+') + at;
  let of = lits.get(cv), e = of?.all.get(way);
  if (e) e.at = frame;
  if (e?.sig === sig) return e.cv;
  if (!e) {
    if (me.w * me.h < 3600) return cv;   // ดอกไม้/ของจิ๋ว: ไล่แสงข้ามชิ้นมองไม่เห็นอยู่แล้ว
    if (!of) lits.set(cv, (of = { all: new Map(), last: null }));
    of.all.set(way, (e = { of, cv: null, sig: '', want: '', at: frame }));
  }
  if (e.want !== sig) { e.want = sig; e.job = bakeLit(cv, s, me, box, flip, own, L); if (!line.includes(e)) line.push(e); }
  return e.cv || of.last?.cv || cv;
}
/** อบต่ออีกนิด (ท้ายการวาดของบนถนนทุกเฟรม): นับเป็นพิกเซลที่ทา — ชิ้นเล็กเสร็จในเฟรมเดียว ตึกใหญ่ทำทีละชั้น เฟรมไม่สะดุด */
function bakeOn(room) {
  while (line.length && room > 0) {
    const e = line[0], r = e.job.next();   // (ภาพต้นทางถูกคืนไประหว่างรอ = bakeLit จบเอง)
    if (!r.done) { room -= r.value; continue; }
    line.shift(); e.job = null; if (!r.value) { e.want = ''; continue; }
    if (e.cv) e.cv.width = 0; e.cv = r.value; e.sig = e.want; e.of.last = e;
  }
}
/** แผ่นขอบแดด: สว่างเฉพาะแถบกว้างข้างในขอบด้านที่หันหาแดด (1 − ความทึบเบลอที่เลื่อนมาจากทางแดด) */
const pads = {};
function pad(name, w, h) {   // ผืนเล็กใช้ซ้ำ (สร้างผ้าใบใหม่ทุกชิ้นแพงกว่าทา)
  const e = pads[name] ||= canvas(1, 1).getContext('2d'); if (e.canvas.width < w || e.canvas.height < h) { e.canvas.width = Math.max(e.canvas.width, w); e.canvas.height = Math.max(e.canvas.height, h); }
  e.globalCompositeOperation = 'source-over'; e.globalAlpha = 1; e.clearRect(0, 0, e.canvas.width, e.canvas.height); return e;
}
function rimOf(cv, s, ux, uy, col) {
  const w = Math.ceil(s.w * GQ), h = Math.ceil(s.h * GQ), W = w + GP * 2, H = h + GP * 2, m = pad('m', W, H), b = pad('b', W, H), g = pad('g', W, H), M = m.canvas, N = 20;
  m.imageSmoothingQuality = 'high'; m.drawImage(cv, GP, GP, w, h);
  if (s.tile[0]) m.drawImage(M, GP + 1, 0, 1, H, 0, 0, GP + 1, H);   // แผ่นต่อกัน: ถือว่าเนื้อยาวต่อออกไป ไม่มีขอบตรงรอยต่อ
  if (s.tile[1]) m.drawImage(M, GP + w - 2, 0, 1, H, GP + w - 1, 0, GP + 1, H);
  m.drawImage(M, 0, GP + h - 2, W, 1, 0, GP + h - 1, W, GP + 1);
  b.globalCompositeOperation = 'lighter'; b.globalAlpha = 1 / N;   // เบลอ: เฉลี่ย 20 จุดในวงกลมรัศมี 5 จุด (20 หน่วย)
  for (let i = 0; i < N; i++) { const r = 5 * Math.sqrt((i + 0.5) / N), an = i * 2.39996; b.drawImage(M, 0, 0, W, H, r * Math.cos(an), r * Math.sin(an), W, H); }
  g.fillStyle = rgba(col, 1); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; g.drawImage(b.canvas, 0, 0, W, H, -ux * 5, -uy * 5, W, H);
  return [g.canvas, W, H];
}
function* bakeLit(cv, s, me, box, flip, own, L) {
  const W = cv.width, H = cv.height, out = canvas(W, H), g = out.getContext('2d'), k = W / me.w, S = L.S, px = W * H;
  if (!W) return null;
  g.drawImage(cv, 0, 0);
  yield px;
  if (!cv.width) return null;
  const fit = () => { T ||= canvas(1, 1); if (T.width < W || T.height < H) { T.width = Math.max(T.width, W); T.height = Math.max(T.height, H); } return T.getContext('2d'); };
  const side = flip ? -1 : 1, tile = own && (s.tile[0] || s.tile[1]);
  let ux = L.ux * side, uy = L.uy; const rx = ux, ry = uy;
  if (tile) { ux = 0; uy = -1; }
  const X = (flip ? me.x + me.w - box.x - box.w : box.x - me.x) * k, Y = (box.y - me.y) * k, w = box.w * k, h = box.h * k, cx = X + w / 2, cy = Y + h / 2, R = (Math.abs(ux) * w + Math.abs(uy) * h) / 2, n = lightFxLevel(), K = LVK[n];
  const across = (t, stops) => { const f = t.createLinearGradient(cx - ux * R, cy - uy * R, cx + ux * R, cy + uy * R); for (const [p, c] of stops) f.addColorStop(p, c); return f; };
  const layer = (op, paint) => {
    const t = fit(); t.globalAlpha = 1; t.globalCompositeOperation = 'source-over'; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); paint(t);
    t.globalAlpha = 1; t.globalCompositeOperation = 'destination-in'; t.drawImage(cv, 0, 0, W, H, 0, 0, W, H);
    g.globalCompositeOperation = op; g.drawImage(T, 0, 0, W, H, 0, 0, W, H);
  };
  const a = at3(S, TOWN.shade) * K, b = at3(S, TOWN.light) * K, r = at3(S, TOWN.rim) * K;
  layer('multiply', (t) => { t.fillStyle = across(t, [[0, rgba(L.shade, a)], [0.3, rgba(L.shade, a * 0.6)], [0.6, rgba(L.shade, 0)]]); t.fillRect(0, 0, W, H); });
  yield px * 3;
  if (!cv.width) return null;
  layer('soft-light', (t) => { t.fillStyle = across(t, [[0.3, rgba(L.light, 0)], [0.62, rgba(L.light, b * 0.45)], [1, rgba(L.light, b)]]); t.fillRect(0, 0, W, H); });
  yield px * 3;
  if (!cv.width) return null;
  if (own && Math.min(me.w, me.h) > 40) layer('screen', (t) => { const [m, mw, mh] = rimOf(cv, s, rx, ry, L.light), z = W / (s.w * GQ); t.globalAlpha = clamp01(r); t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high'; t.drawImage(m, 0, 0, mw, mh, -GP * z, -GP * z, mw * z, mh * z); });
  return out;
}
function sweepLits() {
  for (const [cv, of] of lits) {
    for (const [way, e] of of.all) if (frame - e.at > 240 && !e.job) { if (e.cv) e.cv.width = 0; of.all.delete(way); if (of.last === e) of.last = null; }
    if (!of.all.size) lits.delete(cv);
  }
  if (T && !line.length) { T.width = 0; T = null; }
}
/** เริ่มวาดของบนถนน (หลังพื้น ก่อนร้าน) */
export function townWorld(c, k, camX, camY, vw, S) {
  const D = sunDir(S), LV = lightFxLevel(), kx = Math.round(D.kx * 12) / 12, q = Math.round(Math.min(0.42, D.q) * 40) / 40;
  const sig = [kx, q, S.key].join();
  if (F.D?.sig !== sig) F.D = { kx, q, sig, core: mix(S, [122, 96, 178], [118, 66, 138], [46, 40, 116]), edge: mix(S, [196, 134, 172], [206, 112, 118], [84, 68, 148]) };
  Object.assign(F, { c, k, camX, camY, vw, alpha: at3(S, TOWN.cast) * D.clear * LVK[LV] });
  F.was = F.casts; F.casts = []; F.seen = [];
  if (++frame % 120 === 0) sweepLits();
  const now = performance.now(), fresh = now - lastAt > 700; lastAt = now;   // เพิ่งเข้าเมือง (หน้าจอยังโหลดอยู่): ทำให้ครบตั้งแต่เฟรมแรก ไม่ค่อย ๆ โผล่
  if (fresh) rush = now + 2500;
  budget = fresh ? 1e4 : 1;   // ระหว่างเดิน: เฟรมละชิ้น ไม่กองในเฟรมเดียว
  F.L = propLight(); F.lv = LV; F.host = null;
  LIT.on = onPiece;
}
/** ของบนถนนครบแล้ว (ก่อนวาดตัวน้อง) */
export function townWorldEnd() { LIT.on = null; bakeOn(lastAt < rush ? 24e6 : budget > 0 ? 3e6 : 0); }
/** ของตกแต่งที่ตั้งหน้าทางเดิน (วาดหลังตัวน้อง อาจผ่านผืนแยก): อาบแดดอย่างเดียว ไม่ทอดเงาทับตัวน้อง */
export function townFront(on) { F.front = on; LIT.on = on ? onPiece : null; }
/** น้องยืนอยู่ในเงาตึก/ต้นไม้แค่ไหน 0..1 */
export function shadeAt(x, y) {
  const D = F.D; if (!D) return 0;
  let light = 1;
  for (const { s, x: X, foot, sx, sy } of F.casts) {
    const u = (y - foot) / D.q; if (u < 0 || u > s.foot * sy) continue;
    light *= 1 - fadeAt(u, TOWN.tall) * solidAt(s, (x - X - D.kx * u) / sx, s.foot - 1 - u / sy, softAt(u) + 6);
  }
  return 1 - light;
}

// ── แผนที่แสงตอนเย็น/ค่ำ (คูณทับฉาก) ──────────────────────────────────
const SEG = 640, TOP = -70, LOW = 450, MR = 0.5, EDGE = 2;
/** สีแสงรอบ ๆ ตามความสูง [y, เย็น, ค่ำ] — บนฟ้าแทบไม่แตะ แนวร้านจมเป็นสีเย็น บนถนนสว่างขึ้นนิด */
const DIM = [
  [-70, [255, 252, 250], [246, 245, 255]], [60, [255, 246, 240], [220, 216, 244]], [170, [252, 226, 226], [168, 160, 212]], [270, [248, 216, 222], [160, 151, 204]],
  [334, [254, 226, 222], [168, 158, 208]], [378, [254, 232, 226], [178, 167, 212]], [402, [240, 214, 226], [164, 160, 196]], [450, [234, 206, 224], [156, 152, 186]],
];
const dimAt = (S, [, d, n]) => d.map((v, i) => 255 - (255 - v) * S.dusk - (255 - n[i]) * S.night);
const maps = new Map(), spots = new Map(), blobs = new Map();
let dry = null, stamp = 0;
/** ดวงไฟทุกดวงในช่วงนี้ (เก็บครั้งเดียว): เดินผ่านตัววาดไฟกลางคืนของเกมเอง แล้วจดว่าทาแสงตรงไหนบ้าง — ร้าน/ของใหม่ได้เองไม่ต้องลงทะเบียน */
function spotsOf(i, k, L) {
  let e = spots.get(i); if (e) return e;
  e = [];
  dry ||= canvas(1, 1).getContext('2d'); dry.setTransform(k, 0, 0, k, 0, 0);
  const x0 = i * SEG - 170, w = SEG + 340, night = { ...L.env.S, day: 0, dusk: 0, night: 1 };
  townLights(dry, x0, 0, w, { ...L, env: { ...L.env, S: night } }, 0, 2, (c, x, y, a, b, rgb, al) => {
    const m = c.getTransform(), X = (m.a * x + m.e) / k, Y = (m.d * y + m.f) / k, A = a * Math.abs(m.a) / k, B = b * m.d / k;
    if (A >= 26 && B >= 9 && al > 0.05 && X > x0 - A && X < x0 + w + A) e.push([X, Y, A * 1.45 + 10, B * 1.5 + 10, rgb, Math.min(0.8, al * 1.05)]);
  });
  for (const { x, y, r, w: W, floor = GY } of L.lights) {
    if (x < x0 - 200 || x > x0 + w + 200) continue;
    e.push([x, y, r * 1.9, r * 1.75, '255,190,110', 0.82 * W]);   // แสงกระจายรอบโคม: ผนัง ต้นไม้ ใกล้ ๆ เห็นสีจริง
    if (floor - y > 40 && r > 60) e.push([x, floor + 16, r * 1.35, 40, '255,196,120', 0.7 * W]);   // วงแสงบนพื้น
  }
  spots.set(i, e); return e;
}
function blob(rgb) {
  let cv = blobs.get(rgb); if (cv) return cv;
  cv = canvas(96, 96); const g = cv.getContext('2d'), col = rgb.split(',').map((v) => Math.round(+v + (255 - v) * 0.5)).join(), r = g.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [p, a] of [[0, 1], [0.16, 0.86], [0.36, 0.52], [0.6, 0.2], [0.82, 0.05], [1, 0]]) r.addColorStop(p, `rgba(${col},${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 96, 96); blobs.set(rgb, cv); return cv;
}
function mapOf(i, S, L, k) {
  const sig = [Math.round(S.night * 24), Math.round(S.dusk * 24)].join();
  let e = maps.get(i);
  if (!e) maps.set(i, (e = { cv: canvas(SEG * MR + EDGE * 2, (LOW - TOP) * MR), sig: '' }));
  e.at = ++stamp;
  if (e.sig === sig) return e.cv;
  const g = e.cv.getContext('2d'), x0 = i * SEG, a = S.night + 0.5 * S.dusk;
  g.setTransform(MR, 0, 0, MR, EDGE - x0 * MR, -TOP * MR); g.globalAlpha = 1;
  const f = g.createLinearGradient(0, TOP, 0, LOW);
  for (const row of DIM) f.addColorStop((row[0] - TOP) / (LOW - TOP), `rgb(${dimAt(S, row).map(Math.round).join()})`);
  g.fillStyle = f; g.fillRect(x0 - 10, TOP, SEG + 20, LOW - TOP);
  for (const [x, y, w, h, rgb, al] of spotsOf(i, k, L)) { const v = al * a * TOWN.lamp; if (v < 0.01 || x + w < x0 - 6 || x - w > x0 + SEG + 6) continue; g.globalAlpha = Math.min(1, v); g.drawImage(blob(rgb), x - w, y - h, w * 2, h * 2); }
  e.sig = sig;
  if (maps.size > 7) { const old = [...maps].sort((p, q) => p[1].at - q[1].at)[0]; old[1].cv.width = 0; maps.delete(old[0]); }
  return e.cv;
}
/** เย็น/ค่ำ: คูณแผนที่แสงทั้งฉาก แล้วเปิดไฟ (แทน townDusk แบบเดิม) */
export function townNight(c, camX, camY, vw, L, t, level) {
  const S = L.env.S; if (S.night + S.dusk < 0.001) return;
  const k = c.getTransform().a;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'low';
  const px = (x) => Math.round((x - camX) * k), y0 = Math.round((TOP + camY) * k), y1 = Math.round((LOW + camY) * k);   // ขอบแผ่นตรงพิกเซลจอ = ไม่มีรอยต่อ
  for (let i = Math.floor(camX / SEG); i * SEG < camX + vw; i++) { const cv = mapOf(i, S, L, k), a = px(i * SEG), b = px((i + 1) * SEG); c.drawImage(cv, EDGE, 0, SEG * MR, cv.height, a, y0, b - a, y1 - y0); }
  c.restore();
  townLights(c, camX, camY, vw, L, t, level);
}
/**
 * แสงเย็น/ค่ำสำหรับของที่วาดทีหลัง (หน้าตัวน้อง) — ผู้เรียกทาแบบ source-atop บนผืนของชิ้นนั้น จึงคูณตรง ๆ ไม่ได้:
 * ใช้สีทึบที่ให้ผลเท่าการคูณบนสีกลาง ๆ ของฉาก (0.65)
 */
const flatOf = (M) => { const a = 1 - Math.min(...M) / 255; return a < 0.004 ? [0, 0, 0, 0] : [...M.map((v) => Math.round(0.65 * 255 * (v / 255 - 1 + a) / a)), a]; };
let veilS = null, veilStops = null;
export function townShade(c, camX, vw, S) {
  if (veilS !== S) { veilS = S; veilStops = DIM.map((r) => { const [R, G, B, a] = flatOf(dimAt(S, r)); return [(r[0] - TOP) / (LOW - TOP), `rgba(${R},${G},${B},${a.toFixed(3)})`]; }); }
  const f = c.createLinearGradient(0, TOP, 0, LOW); for (const [p, col] of veilStops) f.addColorStop(p, col);
  c.fillStyle = f; c.fillRect(camX - 4, TOP - 400, vw + 8, LOW - TOP + 400);
}
export function townBoatShade(S) { if (S.night + S.dusk < 0.01) return null; const [r, g, b, a] = flatOf(dimAt(S, DIM[6])); return `rgba(${r},${g},${b},${(a * 0.92).toFixed(2)})`; }

// ── บรรยากาศทับทั้งภาพ (light-fx.js เรียก · พิกัดจอ) ─────────────────────────
export const TOWN_AIR = {
  rays(c, o) {
    const S = o.S || skyAt?.S; if (!S) return;
    drawRays(c, { ...o, S, L: townSky(S, o.vw), gain: at3(S, TOWN.rays), occluders: F.seen.map(({ s, x, y, w, h }) => ({ img: s.mask, x, y, w, h })) });
  },
  grade(c, o) { const S = o.S || skyAt?.S; if (S) drawGrade(c, { ...o, S, L: townSky(S, o.vw) }); },
};
/** พื้นตรงนี้สะท้อนแค่ไหน: หินขัดเงา · หญ้า/สะพานไม่สะท้อน · พื้นไม้ท่าเรือนิดเดียว */
const PIERS = PLACES.filter((p) => p.kind === 'pier');
const shine = (x) => TOWN.mirror * smooth(18, 28, walkDip(x)) * (PIERS.some((p) => x > p.x && x < p.x + p.w) ? 0.3 : 1);
/** แสงของเมืองสำหรับ drawLightFx / drawSunCat */
let scene = null;
export function townScene(L) {
  if (scene?.of !== L) scene = { ...L, of: L, sun: true, air: TOWN_AIR, gy: GY, soft: TOWN.cat, shine, dim: (at) => (at.floor == null ? 0 : 0.8 * shadeAt(at.x, at.feet ?? at.floor)) };
  return scene;
}
/**
 * คนในเรือ (กัปตัน/ผู้โดยสาร): ผืนของเรือกลับซ้ายขวาได้ — คลี่กลับก่อน แล้วลงแสงชุดเดียวกับน้องบนถนน (ไม่มีเงาทอด อยู่บนน้ำ)
 * at.x, at.y = พิกัดโลก (หาโคมใกล้ตัว) · at.lx, at.ly = กลางตัวในพิกัดเรือ · at.snug / at.sit = [สกิน, x, y, ขนาด] ที่นั่ง → รัดกรอบให้พอดีตัว
 */
export function sunRider(c, box, draw, at, scene) {
  const fit = at.snug || at.sit && catBox(at.sit[0], 'pose', at.sit[1], at.sit[2], 1, at.sit[3]); if (fit) box = fit;
  const flip = c.getTransform().a < 0, B = flip ? { ...box, x0: -box.x1, x1: -box.x0 } : box, me = { ...at, wx: at.x, wy: at.y, x: flip ? -at.lx : at.lx, y: at.ly, feet: at.ly + 28, floor: null };
  const body = flip ? (g) => { g.save(); g.scale(-1, 1); draw(g); g.restore(); } : draw;
  c.save(); if (flip) c.scale(-1, 1);
  drawSunCat(c, B, body, me, scene);
  c.restore();
}
/** ออกจากเมือง: คืนหน่วยความจำของภาพใหญ่ (รูปทรงกับเงาชิ้นเล็กเก็บไว้ กลับมาไม่ต้องตัดใหม่) */
export function restTownSun() {
  LIT.on = null; F.casts = F.was = F.seen = [];
  for (const e of maps.values()) e.cv.width = 0; maps.clear();
  for (const of of lits.values()) for (const e of of.all.values()) if (e.cv) e.cv.width = 0; lits.clear(); line.length = 0; if (T) T.width = 0; T = null;
}
/** กลับไปใช้แบบเดิม: คืนทั้งหมด */
export function dropTownSun() {
  restTownSun();
  for (const s of shapes.values()) { s.mask.width = 0; for (const e of s.casts.values()) if (e.cv) e.cv.width = 0; } shapes.clear(); waits.clear();
  helper?.postMessage({ clear: true });
}
