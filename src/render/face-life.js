/**
 * สีหน้ามีชีวิตของลูกสมุนป่วนด่าน 1–4 (31 ธ.ค. 2026 ผู้ใช้สั่ง: หลับตา กระพริบตา อ้าปาก กวน ๆ)
 *   faceAt(kind, clock, seed)         ตอนนี้ทำหน้าอะไรอยู่ (กระพริบเป็นระยะ + ทำหน้ากวนสลับกันไม่ซ้ำ)
 *   eyeLife(c, eye, side, f, ink, open)   วาดตาหนึ่งข้าง: เปลือกตาเลื่อนลงมาปิด → หลับ / ยิ้มตาหยี / หลับตาปี๋
 *   mouthLife(c, mouth, f, ink, baked)    ปากตามไฟล์ ↔ ปากที่วาดเพิ่ม (หัวเราะ แลบลิ้น ยิงฟัน หาว)
 * ภาพของผู้ใช้ไม่ถูกแก้: ตาตอนลืมกับปากปกติยังเป็นภาพเดิม · ตัวละครใหม่เพิ่มแค่ชุดหน้าใน KIND แล้วเรียกสามตัวนี้
 */
import { clamp, ease, mix } from './act-kit.js';

const sin = Math.sin, abs = Math.abs, TAU = Math.PI * 2;
const hash = (i, s) => { const v = sin(i * 127.1 + s * 311.7 + 4.7) * 43758.5453; return v - Math.floor(v); };

/**
 * หน้ากวนแต่ละแบบ: [ยาวกี่เฟรม, (เวลา, น้ำหนัก 0..1, ข้างที่ขยิบ) → หน้า]
 *   l r = เปลือกตาปิดแค่ไหน · bend 1 หลับโค้งลง −1 ยิ้มตาหยี · sq หลับปี๋ > < · mouth ปากแบบไหน (ไม่มี = ปากตามไฟล์ ขยายด้วย big) · open อ้าแค่ไหน · wag ลิ้นแกว่ง · pop ตาอีกข้างโตขึ้น · nod ตัวกระเพื่อม
 */
const ACT = {
  laugh: [56, (k, e) => { const b = abs(sin(k * 0.36)); return { l: e, r: e, bend: -1, mouth: 'open', open: 0.42 + 0.58 * b, nod: b * e }; }],
  bleh: [54, (k, e, s) => ({ [s]: e, bend: -1, mouth: 'bleh', open: 0.5, wag: sin(k * 0.5), pop: e })],
  squint: [46, (k, e) => ({ l: e, r: e, sq: 1, mouth: 'bleh', open: 0.7, wag: sin(k * 0.75), nod: abs(sin(k * 0.38)) * e * 0.6 })],
  yap: [50, (k, e) => ({ l: 0.34 * e, r: 0.34 * e, mouth: 'open', open: abs(sin(k * 0.5)) * (0.62 + 0.38 * sin(k * 0.21)) })],
  grin: [52, (k, e) => { const b = Math.max(0, sin(k * 0.36)); return { l: (0.52 - b * 0.4) * e, r: (0.52 - b * 0.4) * e, mouth: 'teeth', pop: b * e * 0.7 }; }],
  yawn: [72, (k, e) => { const o = sin(clamp((k - 6) / 56) * Math.PI) ** 0.7; return { l: e * clamp(o * 1.3), r: e * clamp(o * 1.3), bend: 1, mouth: 'yawn', open: o }; }],
  strain: [36, (k, e) => ({ l: e, r: e, sq: 1, mouth: 'teeth', nod: abs(sin(k * 0.8)) * e * 0.4 })],
  wink: [40, (k, e, s) => ({ [s]: e, bend: -1, pop: e, big: 0.5 * e })],
  nya: [44, (k, e) => ({ l: e, r: e, sq: 1, big: e, nod: abs(sin(k * 0.42)) * e * 0.6 })],
  peep: [48, (k, e) => ({ l: 1 - e, r: 1, bend: -1, mouth: 'bleh', open: 0.45, wag: sin(k * 0.5) })],
  giggle: [50, (k, e) => { const b = abs(sin(k * 0.4)); return { l: 1, r: 1, bend: -1, mouth: 'open', open: 0.35 + 0.65 * b, nod: b * e }; }],
  scream: [40, (k, e) => ({ l: e, r: e, sq: 1, big: e * (1 + 0.3 * sin(k * 1.1)) })],
  chat: [34, (k, e) => ({ mouth: 'open', open: 0.34 + 0.5 * abs(sin(k * 0.3)) * e })],          // ขยับแค่ปาก ตาลืมตลอด
  gasp: [34, (k, e) => ({ big: e * (0.8 + 0.2 * sin(k * 1.1)) })],
};
/** ชุดหน้าของแต่ละช่วง: acts วนตามลำดับ (เริ่มที่ไหนตาม seed) · wait = รอก่อนเริ่มหน้าแรก · gap = พักระหว่างหน้า (กระพริบตาในช่วงนี้) · still = ไม่กระพริบ · quick = กระพริบไวกี่เท่า · shut = ภาพเดิมหลับตาอยู่แล้ว */
const KIND = {
  sly: { acts: ['laugh', 'bleh', 'yap', 'grin', 'squint'], wait: 16, gap: 42 },
  lurk: { acts: ['grin', 'yap', 'bleh', 'yawn', 'laugh'], wait: 20, gap: 30 },
  brag: { acts: ['laugh', 'bleh', 'squint', 'grin', 'yap'], wait: 3, gap: 14 },
  busy: { acts: ['grin', 'yap', 'bleh', 'laugh'], wait: 4, gap: 16 },
  tease: { acts: ['wink', 'nya', 'laugh'], wait: 5, gap: 16 },
  shout: { acts: ['nya', 'wink'], wait: 8, gap: 12 },
  strain: { acts: ['strain'], wait: 0, gap: 20, still: true },
  peep: { acts: ['peep', 'giggle', 'peep'], wait: 8, gap: 26, still: true, shut: true },
  // ลูกกระจ๊อกด่าน 1: ลืมตากับกระพริบตาเท่านั้น ห้ามหลับตายิ้ม ขยิบ หรือตา > < (ผู้ใช้สั่ง 1 ม.ค. 2027)
  calm: { acts: ['chat'], wait: 30, gap: 44, once: true },
  startle: { acts: ['gasp'], wait: 14, gap: 24, quick: 1.9 },
  fear: { acts: ['scream'], wait: 14, gap: 24, quick: 1.9 },          // ตาโตก่อนเสมอ แล้วกระพริบไว ๆ
};
const LONG = Math.max(...Object.values(ACT).map((a) => a[0]));
/** กระพริบหนึ่งที: ปิดเร็ว ค้างนิด เปิดช้ากว่า */
const blinkAt = (x) => (x <= 0 || x >= 12 ? 0 : x < 3.5 ? x / 3.5 : x < 6 ? 1 : 1 - (x - 6) / 6);

/** clock = เวลาที่ใช้นับ (นาฬิกาเดินตลอด หรือเวลาตั้งแต่เริ่มท่า) · seed = เลขประจำรอบ (เลขถัดไป = เริ่มที่หน้าถัดไป ไม่ซ้ำรอบก่อน) · w 0..1 = น้ำหนัก (ค่อย ๆ คลายหน้าก่อนเปลี่ยนท่า) */
export function faceAt(kind, clock, seed = 0, w = 1) {
  const K = KIND[kind], f = { l: 0, r: 0, bend: 1, sq: 0, mouth: null, mk: 0, open: 0, wag: 0, pop: 0, big: 0, nod: 0 }; if (K.shut) { f.l = f.r = 1; f.bend = -1; } if (clock < 0 || w <= 0) return f;
  const slot = LONG * 0.72 + K.gap, i = Math.floor(clock / slot), first = Math.abs(Math.floor(seed)) % K.acts.length, actOf = (n) => ACT[K.acts[(first + n) % K.acts.length]], from = (n) => { const z = slot - actOf(n)[0]; return n * slot + (n ? hash(n, seed) * z * 0.9 : Math.min(K.wait, z)); };
  const [len, act] = actOf(i), at = clock - from(i);
  if (at > 0 && at < len) { const e = ease(clamp(at / 6)) * ease(clamp((len - at) / 7)) * w; Object.assign(f, act(at, e, hash(i + 9, seed) < 0.5 ? 'l' : 'r')); if (f.mouth) f.mk = e; }
  else if (!K.still) {          // พักระหว่างหน้า: กระพริบหนึ่งหรือสองที จบก่อนหน้าถัดไปเริ่มเสมอ
    const n = at < 0 ? i - 1 : i, a = n < 0 ? 0 : from(n) + actOf(n)[0], room = from(n + 1) - a, two = !K.once && room > 32, x = clock - a - (room - (two ? 25 : 12)) * (0.2 + 0.6 * hash(n + 9, seed + 3)); const z = K.quick || 1; if (room > 13 && !(K.quick && n < 0)) { f.l = f.r = Math.max(blinkAt(x * z), two ? blinkAt((x - 13) * z) : 0) * w; }
  }
  return f;
}

const SHUT = 0.72;          // ปิดเกินนี้ = วาดเป็นเส้นตาหลับ
/** กรอบของรูปทรงในไฟล์ → { x, y กลาง, w, h ครึ่งกว้าง/สูง } (ไม่รวม transform ของตัวมันเอง) */
export function boxOf(el) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden'; const q = el.cloneNode(true); s.append(q); document.body.append(s); const b = q.getBBox(); s.remove();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width / 2, h: b.height / 2 };
}

/**
 * ตาหลับอยู่ตรงตาเดิมเป๊ะ (ผู้ใช้ 31 ธ.ค.: "ยึดตำแหน่งตา ปาก ตามตำแหน่งเดิม เปลี่ยนแค่หลับตา") — กลางตา ความกว้าง และแนวเอียงของหน้าตามที่นักวาดวางไว้ ไม่เลื่อน ไม่ย่อ
 * sly = เส้นตาเฉียงแบบตาดุ หัวตาต่ำกว่าหางตากี่เรเดียน (ผู้ใช้วาดเส้นแดงให้ 1 ม.ค. 2027: ตาหลับต้องเฉียงเหมือนตาตอนลืม ไม่ใช่เส้นนอน) · thick = เส้นหนาขึ้นกี่เท่า · far = ขยับตาข้างไกลเข้าหาจมูก (ไม่ให้เส้นชนขอบหน้า)
 * even = ให้ตาเล็กข้างไกลกว้างเข้าใกล้ค่าเฉลี่ยแค่ไหน · tilt = เส้นตาเอียงตามแนวหน้าแค่ไหน (0 = นอนราบ) · dy = เลื่อนลงกี่ส่วนของความสูงตา (ท่าที่ผมชิดตา) · ใช้คู่กับปาก own (ดู mouthLife)
 */
export function pinEyes([L, R], { even = 0.3, tilt = 1, dy = 0.1, sly = 0, thick = 1, size = 1, far = 0, fix, arc } = {}) {
  const a = Math.atan2(R.y - L.y, R.x - L.x), w = (L.w + R.w) / 2, h = (L.h + R.h) / 2;
  [L, R].forEach((e, i) => { e.shut = { x: e.x - i * far, y: e.y + h * dy, w: mix(e.w, w, even) * size, h, rot: a * tilt + (i ? -sly : sly), sly, thick, pin: true }; });
  // จูนทีละข้าง [ตาใกล้, ตาไกล] = [เลื่อน x, เลื่อน y, กว้างกี่เท่า, เอียงเพิ่ม] · fix = ทุกแบบที่หลับ · arc = เฉพาะตายิ้มโค้ง (ปกติเอียงตามแนวหน้า ไม่เฉียงแบบตาดุ)
  const tune = (s, q) => (q ? { ...s, x: s.x + q[0], y: s.y + q[1], w: s.w * q[2], rot: s.rot + q[3] } : s);
  [L, R].forEach((e, i) => { e.shut = tune(e.shut, fix?.[i]); if (arc) e.shut.arc = tune(e.shut, arc[i]); }); return [L, R];
}

/**
 * ตาหนึ่งข้าง e = { x, y, w, h, rot เอียง, path กรอบตา (ถ้ามี), flat ขอบบนเป็นเส้นตรง, shut ที่ของเส้นตาหลับจาก pinEyes() } · side 0 ซ้าย 1 ขวา · ink = { line สีเส้น, lw หนา } · open() = วาดตาตอนลืมตามเดิม
 * ปิดตา = ตัดส่วนบนของตาออกตามแนวเปลือกตา หนังหน้าจริงข้างหลังจึงโผล่มาเป็นเปลือกตาเอง สีเข้ากันเสมอ
 */
export function eyeLife(c, e, side, f, ink, open) {
  const k = f ? (side ? f.r : f.l) : 0, rot = e.rot || 0, big = f && k < 0.05 && f.pop ? 1 + f.pop * 0.1 : 1; if (k < 0.03) { if (big === 1) return open(); c.save(); c.translate(e.x, e.y); c.scale(big, big); c.translate(-e.x, -e.y); open(); c.restore(); return; }
  const { w, h } = e;
  if (k < SHUT) {          // เปลือกตาเลื่อนลง (หยุดก่อนถึงขอบล่างของตา เส้นจะได้ไม่โดนตัดขาด)
    const q = k / SHUT, y = mix(-h * 0.92, h * (e.path ? 0.18 : 0.42), q), b = mix(-0.3, e.path ? 0.16 : 0.34, q) * h, R = (w + h) * 2, half = e.flat ? w : e.path ? w * 1.3 : w * Math.sqrt(Math.max(0, 1 - (y / h) ** 2)), bow = b * (half / w) ** 2;
    c.save(); c.translate(e.x, e.y); c.rotate(rot); c.beginPath(); c.moveTo(-R, R); c.lineTo(-R, y + (bow - b)); c.lineTo(-half, y); c.quadraticCurveTo(0, y + bow * 2, half, y); c.lineTo(R, y + (bow - b)); c.lineTo(R, R); c.closePath(); c.clip(); c.rotate(-rot); c.translate(-e.x, -e.y); open(); c.restore();
    c.save(); if (e.path) c.clip(e.path); c.translate(e.x, e.y); c.rotate(rot); c.strokeStyle = ink.line; c.lineWidth = ink.lw * 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-half, y); c.quadraticCurveTo(0, y + bow * 2, half, y); c.stroke(); c.restore(); return;
  }
  // ตาหลับ: เข้าคู่กันทันทีที่ปิด (u2)
  const q = clamp((k - SHUT) / (1 - SHUT)), t = ink.lw * (e.shut?.thick || 1), p = (f.bend < 0 && !f.sq && e.shut?.arc) || e.shut || { x: e.x, y: e.y + h * 0.18, w, h, rot: rot * 0.35 }, u2 = clamp(0.4 + q * 1.8), W = mix(w, p.w, u2), H = mix(h, p.h, u2); c.save(); c.translate(mix(e.x, p.x, u2), mix(e.y + h * 0.18, p.y, u2)); c.rotate(mix(rot * 0.35, p.rot, u2)); const soft = p.pin ? (f.l > 0.5 && f.r > 0.5 ? 1.02 : 0.52) : 1; c.strokeStyle = c.fillStyle = ink.line; c.lineCap = c.lineJoin = 'round';
  if (f.sq) { if (p.pin) { c.rotate((side ? p.sly : -p.sly) * 0.75 * u2); c.scale(0.9, 0.9); } const d = side ? -1 : 1, v = Math.min(W * 0.62, H * 0.85) * (0.55 + 0.45 * q), u = W * 0.82; c.lineWidth = t * 1.55; c.beginPath(); c.moveTo(-u * d, -v); c.quadraticCurveTo(0, -v * 0.3, u * d * 0.86, 0); c.quadraticCurveTo(0, v * 0.36, -u * d, v); c.stroke(); }          // > <
  else {          // เส้นตาหลับเรียวหัวท้าย หนาตรงกลาง
    const up = f.bend < 0, b = up ? mix(0.3 * H, -1.25 * W * soft, q) : mix(0.3 * H, (p.pin ? (p.sly ? 0.22 : 0.4) : 0.62) * W, q), z = t * (p.pin ? 0.9 : up ? 2.5 : 1.7) * (up ? 1 : -1), y = up ? H * (p.pin ? 0.12 : 0.2) * q : 0, u = W * (p.pin ? 0.86 : 0.94); c.lineWidth = t * (p.pin ? 1.3 : 0.8);
    c.beginPath(); c.moveTo(-u, y); c.quadraticCurveTo(0, y + b, u, y); c.quadraticCurveTo(0, y + b + z, -u, y); c.closePath(); c.fill(); c.stroke();
  }
  c.restore();
}

/** ปาก m = { x, y (แนวริมฝีปากบน), w ครึ่งกว้าง, rot, own ใช้ปากจากไฟล์ตลอด แค่อ้า/หุบอยู่กับที่ } · ink = { line, lw, dark ในปาก, tongue } · baked() = ปากตามไฟล์ */
export function mouthLife(c, m, f, ink, baked) {
  const k = f?.mk || 0, scale = (sx, sy) => { c.save(); c.translate(m.x, m.y); c.scale(sx, sy); c.translate(-m.x, -m.y); baked(); c.restore(); };
  if (m.own) {
    if (!f) return baked(); const o = k * (f.mouth === 'teeth' ? -0.16 : (f.open - 0.34) * 0.62) + f.big * 0.3; if (abs(o) < 0.004) return baked(); const r = m.rot || 0;
    c.save(); c.translate(m.x, m.y); c.rotate(r); c.scale(1 + abs(o) * 0.14, 1 + o); c.rotate(-r); c.translate(-m.x, -m.y); baked(); c.restore(); return;
  }
  if (!k) { if (f?.big) scale(1 + f.big * 0.2, 1 + f.big * 0.34); else baked(); return; }
  if (k < 0.45) return scale(1, 1 - k * 1.5);          // หุบก่อน แล้วค่อยเปลี่ยนเป็นปากใหม่
  const z = 0.5 + 0.5 * clamp((k - 0.45) / 0.55); c.save(); c.translate(m.x, m.y); c.rotate(m.rot || 0); c.scale(m.w * mix(0.86, 1, z), m.w * z); c.lineJoin = c.lineCap = 'round'; c.lineWidth = ink.lw / m.w; c.strokeStyle = ink.line; MOUTH[f.mouth](c, f, ink); c.restore();
}
const lips = (c, d, w = 1) => { c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, 0.3, w, -0.06); c.bezierCurveTo(w * 0.94, d * 1.3, -w * 0.78, d * 1.42, -w, 0); c.closePath(); };
const MOUTH = {
  /** อ้าปากยิ้ม/หัวเราะ/พูดจ้อ */
  open(c, f, ink) { const d = 0.42 + 1.05 * f.open; lips(c, d); c.fillStyle = ink.dark; c.fill(); c.save(); c.clip(); c.fillStyle = ink.tongue; c.beginPath(); c.ellipse(0.04, d * 1.06, 0.66, 0.24 + d * 0.32, 0, 0, TAU); c.fill(); c.restore(); lips(c, d); c.stroke(); },
  /** แลบลิ้น แบร่ */
  bleh(c, f, ink) {
    const d = 0.62, g = f.wag * 0.16, L = 1.42 + 0.2 * abs(f.wag); lips(c, d, 1.04); c.fillStyle = ink.dark; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.44, 0.3); c.bezierCurveTo(-0.5, 0.8, -0.56 + g, L, 0.02 + g, L); c.bezierCurveTo(0.6 + g, L, 0.56, 0.8, 0.5, 0.26); c.closePath(); c.fillStyle = ink.tongue; c.fill(); c.stroke();
    c.save(); c.globalAlpha *= 0.55; c.strokeStyle = ink.dark; c.lineWidth *= 0.8; c.beginPath(); c.moveTo(0.03, 0.4); c.quadraticCurveTo(0.04, 0.8, 0.03 + g * 0.7, L * 0.72); c.stroke(); c.restore();
    c.beginPath(); c.moveTo(-1.04, 0); c.quadraticCurveTo(0, 0.3, 1.04, -0.06); c.stroke();
  },
  /** ยิงฟัน */
  teeth(c, f, ink) {
    const edge = () => { c.beginPath(); c.moveTo(-1.12, -0.1); c.quadraticCurveTo(0, 0.26, 1.12, -0.18); c.quadraticCurveTo(1.0, 0.98, -0.02, 1.0); c.quadraticCurveTo(-1.02, 0.98, -1.12, -0.1); c.closePath(); };
    edge(); c.fillStyle = '#fffdf4'; c.fill(); c.save(); c.clip(); c.lineWidth *= 0.62; c.beginPath(); c.moveTo(-1.2, 0.36); c.quadraticCurveTo(0, 0.74, 1.2, 0.3); for (const x of [-0.52, 0, 0.52]) { c.moveTo(x, 0); c.lineTo(x * 0.9, 1); } c.stroke(); c.restore(); edge(); c.stroke();
  },
  /** หาว */
  yawn(c, f, ink) { const o = f.open, ry = 0.22 + 0.72 * o, rx = 0.5 + 0.2 * o, y = ry * 0.86; c.beginPath(); c.ellipse(0, y, rx, ry, 0, 0, TAU); c.fillStyle = ink.dark; c.fill(); c.save(); c.clip(); c.fillStyle = ink.tongue; c.beginPath(); c.ellipse(0, y + ry * 0.92, rx * 0.86, ry * 0.62, 0, 0, TAU); c.fill(); c.restore(); c.beginPath(); c.ellipse(0, y, rx, ry, 0, 0, TAU); c.stroke(); },
};
