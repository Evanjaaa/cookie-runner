// tools/music/synth.mjs
// ─────────────────────────────────────────────────────────────
// วงดนตรีสังเคราะห์สำหรับเพลงประจำหน้า/ประจำที่ (ผู้ใช้ 23 ธ.ค. 2026) — ทำงานใน Node ตอนอัดเพลงเท่านั้น ไม่ติดไปกับเกม
// แต่งโน้ตไว้ใน songs.mjs → render.mjs เล่นด้วยเครื่องดนตรีในไฟล์นี้ → public/music/<ชื่อ>.m4a
//
// ทุกเครื่องคืนเสียงหนึ่งโน้ต { L, R } (โมโน = R ไม่มี) · ไม่มีไฟล์ตัวอย่างเสียง ไม่ติดลิขสิทธิ์
//   ตี/ดีด (modal): ผลรวมคลื่นที่จางไม่เท่ากัน — เปียโน ฮาร์ป กีตาร์ เซเลสตา กล่องดนตรี ไวบราโฟน มาริมบา ฯลฯ
//   สี/เป่า (table): คลื่นหนึ่งรอบที่ปรับเนื้อเสียงตามเครื่อง + สั่นเสียง + ลมหายใจ — เครื่องสาย ฟลุต คลาริเน็ต ฮอร์น ประสานเสียง หีบเพลง
//   กลอง: ซ่ากรองช่วง + คลื่นไถลง
// เพลงเป็น "วงกลม": หางเสียงท้ายเพลงไหลไปทับหัวเพลง จึงวนได้ไม่มีรอยต่อ
// ─────────────────────────────────────────────────────────────
export const SR = 44100;
const TAU = Math.PI * 2;
export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
export const db = (x) => 10 ** (x / 20);

/** ตัวสุ่มแบบกำหนดเมล็ด — อัดซ้ำได้ไฟล์เดิมเป๊ะ */
export function rng(seed) {
  let s = (seed >>> 0) || 1;
  const f = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  f.g = () => (f() + f() + f() + f() - 2) * 1.0;   // ใกล้ระฆังคว่ำ ช่วง ±2
  return f;
}

// ── ฟิลเตอร์ ──────────────────────────────────────────────
export function biquad(type, f, q = 0.707, gain = 0) {
  const w = TAU * Math.min(f, SR * 0.45) / SR, c = Math.cos(w), s = Math.sin(w), al = s / (2 * q), A = 10 ** (gain / 40);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else if (type === 'hs') {
    const r = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) + (A - 1) * c + r); b1 = -2 * A * ((A - 1) + (A + 1) * c); b2 = A * ((A + 1) + (A - 1) * c - r);
    a0 = (A + 1) - (A - 1) * c + r; a1 = 2 * ((A - 1) - (A + 1) * c); a2 = (A + 1) - (A - 1) * c - r;
  } else {   // ls
    const r = 2 * Math.sqrt(A) * al;
    b0 = A * ((A + 1) - (A - 1) * c + r); b1 = 2 * A * ((A - 1) - (A + 1) * c); b2 = A * ((A + 1) - (A - 1) * c - r);
    a0 = (A + 1) + (A - 1) * c + r; a1 = -2 * ((A - 1) + (A + 1) * c); a2 = (A + 1) + (A - 1) * c - r;
  }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
/** กรองทั้งก้อน · loop = เสียงเป็นวงกลม (วิ่งท้ายเพลงก่อนหนึ่งรอบสั้น ๆ ให้ฟิลเตอร์อยู่ตัว) */
export function filt(x, [b0, b1, b2, a1, a2], loop = 0) {
  let z1 = 0, z2 = 0;
  const N = x.length;
  for (let i = N - Math.min(N, loop); i < N && loop; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; }
  for (let i = 0; i < N; i++) { const v = x[i], y = b0 * v + z1; z1 = b1 * v - a1 * y + z2; z2 = b2 * v - a2 * y; x[i] = y; }
  return x;
}

// ── เครื่องตี/ดีด: ผลรวมโมด ───────────────────────────────────
function modal(len, parts, att = 0.002) {
  const o = new Float32Array(len);
  for (const p of parts) {
    if (p.f >= SR * 0.42 || p.a < 1e-5) continue;
    const w = TAU * p.f / SR, r = 10 ** (-3 / (p.t * SR)), cr = Math.cos(w) * r, ci = Math.sin(w) * r;
    let re = Math.cos(p.ph || 0) * p.a, im = Math.sin(p.ph || 0) * p.a;
    const n = Math.min(len, Math.ceil(p.t * SR * 1.25));
    for (let i = 0; i < n; i++) { o[i] += im; const x = re * cr - im * ci; im = re * ci + im * cr; re = x; }
  }
  const a = Math.max(1, Math.round(att * SR));
  for (let i = 0; i < a && i < len; i++) o[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
  return o;
}
/** ยกนิ้ว/กดแป้นเบรก: จางเร็วหลังจบโน้ต แล้วตัดท้ายให้ถึงศูนย์จริง */
function damp(o, off, rel) {
  const s = Math.round(off * SR), k = Math.exp(-1 / (rel * SR));
  let g = 1;
  for (let i = s; i < o.length; i++) { g *= k; o[i] *= g; }
  const f = Math.min(o.length, 600);
  for (let i = 0; i < f; i++) o[o.length - 1 - i] *= i / f;
  return o;
}
/** เสียงเคาะ/ลมสั้น ๆ: ซ่ากรองช่วงแล้วจาง */
function burst(o, rand, { at = 0, dur = 0.03, f = 1000, q = 1, a = 0.1, att = 0.001, type = 'bp' }) {
  const n = Math.round(dur * SR * 1.6), s = Math.round(at * SR), x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = rand() * 2 - 1;
  filt(x, biquad(type, f, q));
  const aa = Math.max(1, att * SR), k = 6.9 / (dur * SR);
  for (let i = 0; i < n && s + i < o.length; i++) o[s + i] += x[i] * a * Math.min(1, i / aa) * Math.exp(-i * k);
  return o;
}
const stringParts = (f0, { p, pow, fc, t0, tk, B = 0, det = 0, max = 26, rand }) => {
  const out = [];
  for (let n = 1; n <= max; n++) {
    const f = n * f0 * Math.sqrt(1 + B * n * n);
    if (f > 11000) break;
    const a = Math.abs(Math.sin(Math.PI * n * p)) / n ** pow * Math.exp(-f / fc);
    const t = t0 / (1 + tk * (n - 1) + (f / 5200) ** 2);
    if (det) { out.push({ f: f * (1 + det), a: a * 0.55, t: t * 1.25, ph: rand() * 0.6 }, { f: f * (1 - det), a: a * 0.45, t, ph: rand() * 0.6 }); }
    else out.push({ f, a, t, ph: rand() * 0.5 });
  }
  return out;
};
const lenOf = (sec) => Math.max(64, Math.ceil(sec * SR));

export const INST = {
  // เปียโนสักหลาด (felt): นุ่ม หัวเสียงมน หางยาว — สองสายเพี้ยนกันนิด ๆ ให้เสียงมีชีวิต
  piano(m, dur, v, rand, o = {}) {
    const f0 = mtof(m), t0 = 9.5 * 2 ** (-(m - 48) / 16), ring = Math.min(dur + 0.9, t0 * 0.9);
    const parts = stringParts(f0, { p: 0.123, pow: 0.72, fc: (o.bright || 1) * (1100 + 2300 * v), t0, tk: 0.16, B: 7.5e-5 * Math.exp(0.055 * (m - 33)), det: 0.00022, rand });
    const x = modal(lenOf(ring), parts, 0.0045);
    burst(x, rand, { dur: 0.03, f: 260 + m * 4, q: 0.8, a: 0.05 + 0.05 * v, att: 0.002 });
    return { L: damp(x, dur, 0.13) };
  },
  // เปียโนไฟฟ้า (Rhodes): ระฆังนุ่ม ๆ ปนเสียงซอฟต์ แกว่งซ้ายขวาช้า ๆ
  rhodes(m, dur, v, rand) {
    const f = mtof(m), t0 = 5.5 * 2 ** (-(m - 48) / 20), n = lenOf(Math.min(dur + 0.6, t0));
    const x = modal(n, [{ f, a: 1, t: t0 }, { f: 2 * f, a: 0.2 + 0.22 * v, t: t0 * 0.5 }, { f: 3 * f, a: 0.05 + 0.1 * v, t: t0 * 0.3 }, { f: 4 * f, a: 0.03 * v, t: t0 * 0.2 },
      { f: f * 7.02, a: 0.05 + 0.05 * v, t: 0.35 }, { f: f * 1.0012, a: 0.25, t: t0 }], 0.003);
    damp(x, dur, 0.1);
    const L = new Float32Array(n), R = new Float32Array(n), ph = rand() * 6.28;
    for (let i = 0; i < n; i++) { const s = 0.17 * Math.sin(TAU * 4.1 * i / SR + ph); L[i] = x[i] * (1 + s); R[i] = x[i] * (1 - s); }
    return { L, R };
  },
  // ฮาร์ป: ดีดกลางสาย เสียงกลมใส หางยาวปานกลาง
  harp(m, dur, v, rand) {
    const f0 = mtof(m), t0 = 4.6 * 2 ** (-(m - 48) / 17), n = lenOf(Math.min(Math.max(dur, 1.2) + 1.2, t0));
    const x = modal(n, stringParts(f0, { p: 0.29, pow: 1.05, fc: 1500 + 2400 * v, t0, tk: 0.22, det: 0.0001, rand }), 0.0025);
    burst(x, rand, { dur: 0.018, f: 1500, q: 0.7, a: 0.03 * v });
    return { L: damp(x, Math.max(dur, 1.2), 0.35) };
  },
  // กีตาร์สายไนลอน: อุ่น มีเสียงตัวถัง
  nylon(m, dur, v, rand) {
    const f0 = mtof(m), t0 = 3.4 * 2 ** (-(m - 45) / 18), n = lenOf(Math.min(dur + 0.5, t0));
    const x = modal(n, [...stringParts(f0, { p: 0.19, pow: 1.0, fc: 1300 + 1900 * v, t0, tk: 0.3, det: 0.00012, rand }), { f: 104, a: 0.16, t: 0.16 }, { f: 212, a: 0.12, t: 0.13 }], 0.002);
    burst(x, rand, { dur: 0.012, f: 2300, q: 0.8, a: 0.05 * v });
    return { L: damp(x, dur, 0.07) };
  },
  // อูคูเลเล: สายสั้น สดใส จางไว
  uke(m, dur, v, rand) {
    const f0 = mtof(m), n = lenOf(Math.min(dur + 0.4, 1.7));
    const x = modal(n, [...stringParts(f0, { p: 0.23, pow: 0.95, fc: 1700 + 2200 * v, t0: 1.7 * 2 ** (-(m - 60) / 22), tk: 0.32, det: 0.0002, rand }), { f: 298, a: 0.12, t: 0.09 }], 0.0016);
    burst(x, rand, { dur: 0.01, f: 2800, q: 0.8, a: 0.05 * v });
    return { L: damp(x, dur, 0.06) };
  },
  // พิซซิกาโต: เครื่องสายทั้งกลุ่มดีดพร้อมกัน (สามคนเหลื่อมกันนิดเดียว)
  pizz(m, dur, v, rand) {
    const f0 = mtof(m), n = lenOf(0.95), L = new Float32Array(n), R = new Float32Array(n);
    for (let k = 0; k < 3; k++) {
      const x = modal(n, [...stringParts(f0 * (1 + (k - 1) * 0.0016), { p: 0.17, pow: 0.9, fc: 1000 + 1500 * v, t0: 0.8 * 2 ** (-(m - 55) / 26), tk: 0.36, rand }), { f: 280, a: 0.1, t: 0.07 }], 0.0022);
      burst(x, rand, { dur: 0.01, f: 1800, q: 0.8, a: 0.03 * v });
      const d = Math.round(rand() * 0.007 * SR), g = [0.8, 0.55, 0.35][k], h = [0.35, 0.55, 0.8][k];
      for (let i = 0; i + d < n; i++) { L[i + d] += x[i] * g; R[i + d] += x[i] * h; }
    }
    damp(L, 0.6, 0.12); damp(R, 0.6, 0.12);
    return { L, R };
  },
  // ดับเบิลเบสดีดนิ้ว
  upright(m, dur, v, rand) {
    const f0 = mtof(m), n = lenOf(Math.min(dur + 0.35, 2.6));
    const x = modal(n, stringParts(f0, { p: 0.16, pow: 0.75, fc: 420 + 620 * v, t0: 2.6, tk: 0.22, det: 0.0002, rand, max: 18 }), 0.006);
    burst(x, rand, { dur: 0.03, f: 420, q: 0.8, a: 0.05 * v });
    return { L: damp(x, dur, 0.06) };
  },
  // เบสกลม ๆ นุ่ม (ไม่มีหัวเสียง) — เพลงกล่อม/เพลงฝัน
  subbass(m, dur, v) {
    const f = mtof(m), n = lenOf(dur + 0.25), x = new Float32Array(n), a = 0.03 * SR, r = 0.09 * SR, off = dur * SR;
    for (let i = 0; i < n; i++) { const e = (1 - Math.exp(-i / a)) * (i > off ? Math.exp(-(i - off) / r) : 1), w = TAU * f * i / SR; x[i] = e * (Math.sin(w) + 0.22 * v * Math.sin(2 * w) + 0.07 * Math.sin(3 * w)); }
    return { L: x };
  },
  // เซเลสตา: ระฆังแก้วนุ่ม
  celesta(m, dur, v, rand) {
    const f = mtof(m), t = 2.1 * 2 ** (-(m - 72) / 26), x = modal(lenOf(t), [{ f, a: 1, t }, { f: 2.0 * f, a: 0.09, t: t * 0.5 }, { f: 4.0 * f, a: 0.1 + 0.12 * v, t: t * 0.22 }, { f: 6.83 * f, a: 0.03 * v, t: 0.12 }], 0.0022);
    burst(x, rand, { dur: 0.014, f: 1900, q: 0.8, a: 0.03 });
    return { L: x };
  },
  // กล่องดนตรี: ซี่เหล็กดีด
  box(m, dur, v, rand) {
    const f = mtof(m), t = 1.9 * 2 ** (-(m - 76) / 30), x = modal(lenOf(t), [{ f, a: 1, t }, { f: 2.0 * f, a: 0.17, t: t * 0.42 }, { f: 3.01 * f, a: 0.08, t: t * 0.22 }, { f: 5.42 * f, a: 0.05 + 0.04 * v, t: 0.16 }], 0.0014);
    burst(x, rand, { dur: 0.007, f: 5200, q: 0.9, a: 0.04 });
    return { L: x };
  },
  // กล็อกเคนสปีล / ระฆังแก้ว
  glock(m, dur, v) {
    const f = mtof(m), t = 1.7 * 2 ** (-(m - 84) / 30);
    return { L: modal(lenOf(t), [{ f, a: 1, t }, { f: 2.756 * f, a: 0.2 + 0.1 * v, t: t * 0.4 }, { f: 5.404 * f, a: 0.07 * v, t: t * 0.16 }], 0.0014) };
  },
  // ไวบราโฟน: แท่งโลหะตีด้วยไม้นวม + ใบพัดหมุนช้า ๆ
  vibes(m, dur, v, rand) {
    const f = mtof(m), t = 5.2 * 2 ** (-(m - 60) / 26), n = lenOf(Math.min(Math.max(dur, 0.5) + 0.7, t));
    const x = modal(n, [{ f, a: 1, t }, { f: 3.99 * f, a: 0.1 + 0.1 * v, t: t * 0.2 }, { f: 9.6 * f, a: 0.02 * v, t: 0.12 }], 0.004), ph = rand() * 6.28;
    damp(x, Math.max(dur, 0.5), 0.22);
    for (let i = 0; i < n; i++) x[i] *= 1 - 0.2 * (0.5 - 0.5 * Math.cos(TAU * 4.6 * i / SR + ph)) * Math.min(1, i / (0.25 * SR));
    return { L: x };
  },
  // มาริมบา: ไม้อุ่น ๆ จางไว
  marimba(m, dur, v, rand) {
    const f = mtof(m), t = 1.0 * 2 ** (-(m - 60) / 16), x = modal(lenOf(Math.max(0.35, t)), [{ f, a: 1, t }, { f: 3.93 * f, a: 0.16 + 0.12 * v, t: t * 0.16 }, { f: 9.4 * f, a: 0.05 * v, t: 0.04 }], 0.002);
    burst(x, rand, { dur: 0.012, f: 900, q: 0.8, a: 0.05 });
    return { L: x };
  },
  // เปียโนของเล่น
  toy(m, dur, v, rand) {
    const f = mtof(m), t = 0.95 * 2 ** (-(m - 72) / 30), x = modal(lenOf(t), [{ f, a: 0.8, t }, { f: 2.01 * f, a: 0.28, t: t * 0.6 }, { f: 3.02 * f, a: 0.3, t: t * 0.4 }, { f: 5.86 * f, a: 0.09, t: 0.14 }], 0.0014);
    burst(x, rand, { dur: 0.012, f: 1500, q: 0.7, a: 0.06 });
    return { L: x };
  },
  // เครื่องสายทั้งกลุ่ม (สีนุ่ม ๆ) — ผู้เล่นหลายคนเพี้ยนกันนิดเดียว สั่นเสียงคนละจังหวะ
  strings: (m, dur, v, rand, o = {}) => section(m, dur, v, rand, { n: 6, det: 7, vib: 9, att: 0.16, rel: 0.32, wide: 0.75, tone: violinTone, ...o }),
  pad: (m, dur, v, rand, o = {}) => section(m, dur, v, rand, { n: 5, det: 8, vib: 6, att: 0.42, rel: 0.55, wide: 0.85, tone: padTone, ...o }),
  cello: (m, dur, v, rand, o = {}) => section(m, dur, v, rand, { n: 3, det: 5, vib: 11, att: 0.13, rel: 0.26, wide: 0.35, tone: celloTone, ...o }),
  // ประสานเสียง "อู~"
  choir: (m, dur, v, rand, o = {}) => section(m, dur, v, rand, { n: 7, det: 13, vib: 15, att: 0.5, rel: 0.6, wide: 0.9, tone: oohTone, ...o }),
  // ฟลุต: คลื่นมน ๆ + ลมหายใจ + ไถขึ้นเข้าโน้ตนิดเดียว
  flute: (m, dur, v, rand) => wind(m, dur, v, rand, { tone: fluteTone, att: 0.055, rel: 0.085, vib: 13, vr: 5.1, breath: 0.05, scoop: 28 }),
  // คลาริเน็ต: ฮาร์มอนิกคี่ กลม อุ่น
  clar: (m, dur, v, rand) => wind(m, dur, v, rand, { tone: clarTone, att: 0.035, rel: 0.06, vib: 5, vr: 4.8, breath: 0.018, scoop: 16 }),
  // ฮอร์น: อุ่น ไกล ๆ
  horn: (m, dur, v, rand) => section(m, dur, v, rand, { n: 2, det: 4, vib: 3, att: 0.11, rel: 0.24, wide: 0.3, tone: hornTone }),
  // ตู้เกมนุ่ม ๆ: คลื่นพัลส์ลบเหลี่ยม สองเสียงเพี้ยนกันนิดเดียว ดีดแล้วค่อย ๆ จาง (สดใสแบบเกมตู้ ไม่แสบหู)
  chip(m, dur, v, rand, { dec = 0.42, hold = 0.45 } = {}) {
    const r = section(m, dur, v, rand, { n: 2, det: 5, vib: 5, att: 0.008, rel: 0.05, wide: 0.45, tone: chipTone, even: true, swell: 0 });
    for (const x of [r.L, r.R]) for (let i = 0; i < x.length; i++) x[i] *= hold + (1 - hold) * Math.exp(-i / (dec * SR * 0.5));
    return r;
  },
  // หีบเพลง (มูเซ็ต): สามลิ้นเพี้ยนกัน
  accord: (m, dur, v, rand) => section(m, dur, v, rand, { n: 3, det: 11, vib: 2, att: 0.035, rel: 0.07, wide: 0.4, tone: reedTone, even: true }),
};

// ── เนื้อเสียงของเครื่องสี/เป่า (ความดังของแต่ละฮาร์มอนิก) ──
const bump = (f, c, w, g) => 1 + g * Math.exp(-(((f - c) / w) ** 2));
const violinTone = (n, f, v) => (1 / n ** 1.05) * bump(f, 480, 220, 0.5) * bump(f, 1150, 420, 0.35) * bump(f, 2700, 800, 0.35) / (1 + (f / (2500 + 1500 * v)) ** 3);
const padTone = (n, f, v) => (1 / n ** 1.2) * bump(f, 420, 260, 0.4) / (1 + (f / (1500 + 900 * v)) ** 2.6);
const celloTone = (n, f, v) => (1 / n) * bump(f, 230, 110, 0.6) * bump(f, 620, 240, 0.4) / (1 + (f / (1500 + 900 * v)) ** 2.6);
const oohTone = (n, f) => (1 / n ** 0.8) * (0.03 + Math.exp(-(((f - 360) / 190) ** 2)) + 0.42 * Math.exp(-(((f - 760) / 220) ** 2)) + 0.05 * Math.exp(-(((f - 2500) / 500) ** 2)));
const fluteTone = (n, f, v) => [0, 1, 0.3 + 0.16 * v, 0.11 + 0.08 * v, 0.035, 0.015, 0.007][n] || 0;
const clarTone = (n, f, v) => ([0, 1, 0.035, 0.5, 0.05, 0.22 + 0.1 * v, 0.05, 0.1 + 0.08 * v, 0.03, 0.05, 0.02, 0.02][n] || 0) / (1 + (f / 3400) ** 3);
const hornTone = (n, f, v) => [0, 1, 0.75, 0.5, 0.26 + 0.12 * v, 0.13 + 0.1 * v, 0.06, 0.03, 0.015][n] * bump(f, 420, 200, 0.3) || 0;
const chipTone = (n, f, v) => Math.abs(Math.sin(Math.PI * n * 0.27)) / n ** 1.15 / (1 + (f / (2300 + 1300 * v)) ** 2.4);
const reedTone = (n, f) => (1 / n ** 0.85) * bump(f, 900, 400, 0.35) / (1 + (f / 2300) ** 3);

const TB = 2048, tables = new Map();
function table(tone, m, v) {
  const vq = Math.round(v * 4) / 4, key = tone.name + m + ':' + vq;
  let t = tables.get(key);
  if (t) return t;
  t = new Float32Array(TB + 1);
  const f0 = mtof(m), H = Math.max(1, Math.floor(Math.min(9500, SR * 0.42) / f0));
  for (let n = 1; n <= H; n++) {
    const a = tone(n, n * f0, vq);
    if (a < 1e-5) continue;
    for (let i = 0; i <= TB; i++) t[i] += a * Math.sin(TAU * n * i / TB);
  }
  let e = 0;
  for (let i = 0; i < TB; i++) e += t[i] * t[i];
  const g = 0.5 / Math.sqrt(e / TB + 1e-12);
  for (let i = 0; i <= TB; i++) t[i] *= g;
  tables.set(key, t);
  return t;
}
/** กลุ่มผู้เล่น (เครื่องสาย ประสานเสียง หีบเพลง) → สเตอริโอ */
function section(m, dur, v, rand, { n: K, det, vib, att, rel, wide, tone, even = false, swell = 0.14 }) {
  const T = table(tone, m, v), f0 = mtof(m), n = lenOf(dur + rel * 4), L = new Float32Array(n), R = new Float32Array(n), off = dur * SR;
  const a = Math.min(att, dur * 0.45) * SR, rl = rel * SR;
  for (let k = 0; k < K; k++) {
    const c = even ? (k - (K - 1) / 2) * det : (rand() * 2 - 1) * det, inc = f0 * 2 ** (c / 1200) * TB / SR;
    const pan = K > 1 ? ((k / (K - 1)) * 2 - 1) * wide : 0, gl = Math.cos((pan + 1) * Math.PI / 4) / Math.sqrt(K), gr = Math.sin((pan + 1) * Math.PI / 4) / Math.sqrt(K);
    const vr = TAU * (4.7 + rand() * 1.1) / SR, vd = vib * (0.7 + rand() * 0.6) * 0.0005778, late = even ? 0 : rand() * 0.02 * SR;
    // ซองเสียงและการสั่นคิดทีละ 32 ตัวอย่าง (0.7 มิลลิวินาที) แล้วไล่ตรงระหว่างจุด — หูแยกไม่ออก แต่เร็วกว่ามาก
    const envAt = (i) => { const x = i - late; return x <= 0 ? 0 : (1 - Math.exp(-3 * x / a)) * (i > off ? Math.exp(-(i - off) / rl) : 1) * (1 - swell + swell * Math.sin(Math.PI * Math.min(1, i / off))); };
    let ph = rand() * TB, vp = rand() * TAU, e = envAt(0);
    for (let s = 0; s < n; s += 32) {
      const end = Math.min(n, s + 32), e1 = envAt(end), de = (e1 - e) / (end - s), st = inc * (1 + vd * Math.min(1, s / (0.35 * SR)) * Math.sin(vp));
      for (let i = s; i < end; i++) {
        const j = ph | 0, y = (T[j] + (T[j + 1] - T[j]) * (ph - j)) * e;
        L[i] += y * gl; R[i] += y * gr;
        e += de; ph += st; if (ph >= TB) ph -= TB;
      }
      e = e1; vp += vr * 32;
    }
  }
  tailFade(L); tailFade(R);
  return { L, R };
}
function tailFade(x) { const f = Math.min(x.length, 1500); for (let i = 0; i < f; i++) x[x.length - 1 - i] *= i / f; }
/** เครื่องเป่าเดี่ยว */
function wind(m, dur, v, rand, { tone, att, rel, vib, vr, breath, scoop }) {
  const T = table(tone, m, v), f0 = mtof(m), n = lenOf(dur + rel * 5), x = new Float32Array(n), off = dur * SR, a = Math.min(att, dur * 0.4) * SR, rl = rel * SR, inc = f0 * TB / SR;
  const air = new Float32Array(n);
  for (let i = 0; i < n; i++) air[i] = rand() * 2 - 1;
  filt(air, biquad('bp', Math.min(6500, f0 * 2.2), 0.8));
  const envAt = (i) => (1 - Math.exp(-3 * i / a)) * (i > off ? Math.exp(-(i - off) / rl) : 1) * (0.9 + 0.1 * Math.sin(Math.PI * Math.min(1, i / off)));
  let ph = rand() * TB, vp = rand() * 0.6, e = 0;
  for (let b = 0; b < n; b += 16) {
    const end = Math.min(n, b + 16), e1 = envAt(end), de = (e1 - e) / (end - b), grow = Math.max(0, Math.min(1, (b / SR - 0.22) / 0.4)), s = Math.sin(vp);
    const am = 1 + 0.07 * grow * s, br = breath * (1 + 2.2 * Math.exp(-b / (0.05 * SR))), st = inc * (1 + (vib * grow * s - scoop * Math.exp(-b / (0.022 * SR))) * 0.0005778);
    for (let i = b; i < end; i++) {
      const j = ph | 0;
      x[i] = ((T[j] + (T[j + 1] - T[j]) * (ph - j)) * am + air[i] * br) * e;
      e += de; ph += st; while (ph >= TB) ph -= TB;
    }
    e = e1; vp += TAU * vr * 16 / SR;
  }
  tailFade(x);
  return { L: x };
}

// ── กลองและของกรุ๊งกริ๊ง (m = ไม่ใช้ ยกเว้นบางตัว) ──
Object.assign(INST, {
  kick(m, dur, v, rand) {
    const n = lenOf(0.34), x = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) { const t = i / SR; ph += TAU * (46 + 74 * Math.exp(-t / 0.024)) / SR; x[i] = Math.sin(ph) * Math.exp(-t / 0.085) * Math.min(1, i / 70); }
    burst(x, rand, { dur: 0.012, f: 1200, q: 0.7, a: 0.05 * v });
    return { L: damp(x, 0.28, 0.02) };
  },
  brush(m, dur, v, rand) { const x = new Float32Array(lenOf(0.2)); burst(x, rand, { dur: 0.1, f: 2600, q: 0.5, a: 0.8, att: 0.004 }); burst(x, rand, { dur: 0.05, f: 6500, q: 0.6, a: 0.35, att: 0.002 }); return { L: x }; },
  // แปรงปัดวน (ยาวตามโน้ต)
  swirl(m, dur, v, rand) {
    const n = lenOf(dur + 0.1), x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = (rand() * 2 - 1) * Math.sin(Math.PI * Math.min(1, i / (dur * SR))) ** 1.3;
    filt(x, biquad('bp', 3600, 0.55));
    return { L: x };
  },
  snare(m, dur, v, rand) { const x = new Float32Array(lenOf(0.26)); burst(x, rand, { dur: 0.13, f: 2100, q: 0.5, a: 0.8, att: 0.001 }); const b = modal(x.length, [{ f: 196, a: 0.5, t: 0.12 }, { f: 330, a: 0.2, t: 0.07 }], 0.001); for (let i = 0; i < x.length; i++) x[i] += b[i]; return { L: x }; },
  hat(m, dur, v, rand) { const x = new Float32Array(lenOf(0.1)); burst(x, rand, { dur: 0.04, f: 8200, q: 0.7, a: 0.9 }); return { L: x }; },
  shaker(m, dur, v, rand) { const x = new Float32Array(lenOf(0.14)); burst(x, rand, { dur: 0.06, f: 6400, q: 0.9, a: 0.9, att: 0.018 }); return { L: x }; },
  snap(m, dur, v, rand) { const x = new Float32Array(lenOf(0.2)); burst(x, rand, { dur: 0.012, f: 2400, q: 1.6, a: 0.7 }); burst(x, rand, { at: 0.009, dur: 0.075, f: 1900, q: 2.2, a: 1 }); return { L: x }; },
  tri(m, dur, v) { return { L: modal(lenOf(1.6), [{ f: 4180, a: 0.5, t: 1.5 }, { f: 6350, a: 0.35, t: 1.2 }, { f: 8900, a: 0.2, t: 0.8 }, { f: 2420, a: 0.12, t: 0.9 }], 0.001) }; },
  block(m, dur, v, rand) { const f = mtof(m || 84), x = modal(lenOf(0.14), [{ f, a: 1, t: 0.09 }, { f: f * 2.4, a: 0.3, t: 0.04 }], 0.0008); burst(x, rand, { dur: 0.006, f: 3200, q: 0.8, a: 0.2 }); return { L: x }; },
  tamb(m, dur, v, rand) { const x = new Float32Array(lenOf(0.2)); burst(x, rand, { dur: 0.09, f: 8600, q: 1.1, a: 0.8, att: 0.002 }); const b = modal(x.length, [{ f: 7100, a: 0.1, t: 0.12 }, { f: 9300, a: 0.08, t: 0.1 }], 0.001); for (let i = 0; i < x.length; i++) x[i] += b[i]; return { L: x }; },
  // ฉาบไล่เสียงขึ้น (เข้าท่อนใหม่)
  rise(m, dur, v, rand) {
    const n = lenOf(dur + 0.7), x = new Float32Array(n), top = dur * SR;
    for (let i = 0; i < n; i++) x[i] = (rand() * 2 - 1) * (i < top ? (i / top) ** 2.4 : Math.exp(-(i - top) / (0.2 * SR)));
    filt(x, biquad('hp', 4200, 0.6)); filt(x, biquad('lp', 11000, 0.6));
    return { L: x };
  },
  // เสียงซู่ของแผ่นเสียง + เม็ดฝุ่น
  vinyl(m, dur, v, rand) {
    const n = lenOf(dur), x = new Float32Array(n);
    for (let i = 0; i < n; i++) x[i] = (rand() * 2 - 1) * 0.1;
    filt(x, biquad('bp', 1500, 0.4));
    for (let k = 0; k < dur * 9; k++) { const at = Math.floor(rand() * (n - 60)), a = (0.15 + rand() ** 3) * (rand() < 0.5 ? -1 : 1); for (let i = 0; i < 40; i++) x[at + i] += a * Math.exp(-i / 6) * Math.cos(i * 0.9); }
    return { L: x };
  },
});

// ── ก้องของห้อง ───────────────────────────────────────────
/** แรงดลของห้อง (สเตอริโอไม่ซ้ำกัน): เสียงสะท้อนช่วงต้น + ซ่าที่จางตามช่วงความถี่ (แหลมจางก่อน) */
export function makeIR({ rt = 2, pre = 0.02, hi = 0.45, seed = 7, early = 0.5 }) {
  const n = Math.min(262144, Math.ceil((rt * 1.15 + pre) * SR)), rand = rng(seed), out = [];
  for (let ch = 0; ch < 2; ch++) {
    const h = new Float32Array(n), p = Math.round(pre * SR);
    for (const [lo, up, k] of [[120, 420, 1.12], [420, 1600, 1], [1600, 4200, 0.5 + hi * 0.6], [4200, 9000, hi]]) {
      const x = new Float32Array(n);
      for (let i = p; i < n; i++) x[i] = rand() * 2 - 1;
      filt(x, biquad('hp', lo, 0.6)); filt(x, biquad('lp', up, 0.6));
      const d = 6.908 / (rt * k * SR);
      for (let i = p; i < n; i++) h[i] += x[i] * Math.exp(-(i - p) * d) * Math.min(1, (i - p) / (0.012 * SR));
    }
    for (let e = 0; e < 9; e++) { const at = p + Math.round((0.004 + rand() * 0.055) * SR); h[at] += early * (rand() < 0.5 ? -1 : 1) * (1 - e / 12); }
    let s = 0;
    for (let i = 0; i < n; i++) s += h[i] * h[i];
    const g = 1 / Math.sqrt(s);
    for (let i = 0; i < n; i++) h[i] *= g;
    out.push(h);
  }
  return out;
}
const twid = new Map();
function twiddle(h, inv) {
  const key = inv ? -h : h; let t = twid.get(key);
  if (!t) { t = [new Float64Array(h), new Float64Array(h)]; const a = (inv ? Math.PI : -Math.PI) / h; for (let k = 0; k < h; k++) { t[0][k] = Math.cos(a * k); t[1][k] = Math.sin(a * k); } twid.set(key, t); }
  return t;
}
function fft(re, im, inv) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, a = (inv ? TAU : -TAU) / len, wr = Math.cos(a), wi = Math.sin(a);
    if (h < 64) {
      for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * cr - im[q] * ci, xi = re[q] * ci + im[q] * cr; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
    } else {
      const [c, s] = twiddle(h, inv);
      for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, xr = re[q] * c[k] - im[q] * s[k], xi = re[q] * s[k] + im[q] * c[k]; re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi; }
    }
  }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** ก้องแบบวงกลม: หางของท้ายเพลงไหลไปทับหัวเพลง · send = โมโน → บวกเข้า L/R */
export function reverbInto(send, [hL, hR], L, R, wet) {
  // หั่นแรงดลเป็นท่อนเล็ก ๆ (อยู่ในแคชของเครื่อง) — ผลเท่าการคูณตรง ๆ แต่เร็วกว่ามาก
  const N = send.length, B = 16384, F = B * 2, P = Math.ceil(hL.length / B), K = Math.ceil(N / B), H = [], X = [];
  for (let p = 0; p < P; p++) { const re = new Float64Array(F), im = new Float64Array(F); re.set(hL.subarray(p * B, (p + 1) * B)); im.set(hR.subarray(p * B, (p + 1) * B)); fft(re, im, false); H.push([re, im]); X.push(null); }
  const yr = new Float64Array(F), yi = new Float64Array(F);
  for (let n = 0; n < K + P; n++) {
    let cur = null;
    if (n < K) { const re = new Float64Array(F), im = new Float64Array(F); for (let i = 0, j = n * B; i < B && j < N; i++, j++) re[i] = send[j]; fft(re, im, false); cur = [re, im]; }
    X.unshift(cur); X.length = P;
    yr.fill(0); yi.fill(0);
    for (let p = 0; p < P; p++) { if (!X[p]) continue; const [a, b] = X[p], [c, d] = H[p]; for (let i = 0; i < F; i++) { yr[i] += a[i] * c[i] - b[i] * d[i]; yi[i] += a[i] * d[i] + b[i] * c[i]; } }
    fft(yr, yi, true);
    for (let i = 0, j = (n * B) % N; i < F; i++) { L[j] += yr[i] * wet; R[j] += yi[i] * wet; if (++j === N) j = 0; }
  }
}

// ── วัดความดังแบบที่หูได้ยิน (ITU BS.1770 ย่อ: กรอง K + ตัดช่วงเงียบ) ──
export function loudness(L, R) {
  const N = L.length, hop = Math.round(0.1 * SR), nb = Math.floor(N / hop), e = new Float64Array(nb);
  for (const src of [L, R]) {
    const x = Float32Array.from(src);
    filt(x, biquad('hs', 1500, 0.707, 4), SR); filt(x, biquad('hp', 38, 0.5), SR);
    for (let b = 0; b < nb; b++) { let s = 0; for (let i = b * hop, k = i + hop; i < k; i++) s += x[i] * x[i]; e[b] += s / hop; }
  }
  const blk = [];
  for (let b = 0; b < nb; b++) blk.push((e[b] + e[(b + 1) % nb] + e[(b + 2) % nb] + e[(b + 3) % nb]) / 4);
  const LU = (p) => -0.691 + 10 * Math.log10(p + 1e-15), mean = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
  const g1 = blk.filter((p) => LU(p) > -70);
  if (!g1.length) return -99;
  const rel = LU(mean(g1)) - 10;
  return LU(mean(g1.filter((p) => LU(p) > rel)));
}
