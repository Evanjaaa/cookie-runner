// tools/music/score.mjs
// ─────────────────────────────────────────────────────────────
// ตัวอ่านโน้ต + ลายเล่นประกอบ ของเพลงประจำหน้า (ดู songs.mjs / render.mjs)
//
// ทำนอง: mel('F#5:2 E5:1 | -:1 [D4,A4]:2 |', จังหวะต่อห้อง)
//   ชื่อโน้ต+อ็อกเทฟ : ความยาว (จังหวะ · ไม่ใส่ = ใช้ค่าก่อนหน้า) · - = หยุด · ~ = ลากโน้ตเดิมต่อ
//   > ต่อท้าย = เน้น · < ต่อท้าย = เบา · (E5)D5 = โน้ตประดับนำ
// คอร์ด: prog('Dmaj9 | Em7 A7 | D/F# |', จังหวะต่อห้อง) — หลายคอร์ดในห้องเดียวแบ่งเท่ากัน เว้นแต่ใส่ :จังหวะ
// ทุกห้องต้องรวมได้พอดี ไม่งั้นหยุดทันที (กันนับผิด)
// ─────────────────────────────────────────────────────────────
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pcOf = (s) => (PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12) % 12;
export const midi = (s) => {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
  if (!m) throw new Error(`อ่านโน้ต "${s}" ไม่ออก`);
  return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
};
const bars = (str) => str.split('|').map((s) => s.trim()).filter(Boolean);

export function mel(str, meter, { v = 0.62, oct = 0, at = 0 } = {}) {
  const out = [];
  let d = 1, bar = 0;
  for (const b of bars(str)) {
    let t = 0;
    for (const tok of b.split(/\s+/)) {
      const m = /^(?:\(([^)]+)\))?(\[[^\]]+\]|-|~|[A-G][#b]?\d)([><]?)(?::([\d.]+))?$/.exec(tok);
      if (!m) throw new Error(`ห้อง ${bar + 1}: อ่าน "${tok}" ไม่ออก`);
      if (m[4]) d = Number(m[4]);
      if (m[2] === '~') out[out.length - 1].d += d;
      else if (m[2] !== '-') {
        const ms = (m[2][0] === '[' ? m[2].slice(1, -1).split(',') : [m[2]]).map((s) => midi(s.trim()) + oct * 12);
        out.push({ t: at + bar * meter + t, d, m: ms, v: v + (m[3] === '>' ? 0.14 : m[3] === '<' ? -0.14 : 0), g: m[1] ? midi(m[1]) + oct * 12 : 0 });
      }
      t += d;
    }
    if (Math.abs(t - meter) > 1e-6) throw new Error(`ห้อง ${bar + 1} "${b}" รวมได้ ${t} จังหวะ (ต้อง ${meter})`);
    bar++;
  }
  out.beats = bar * meter;
  // ไดนามิกตามรูปทำนอง: โน้ตสูงดังกว่านิด หัวห้องเน้นนิด
  if (out.length) {
    const hs = out.map((n) => Math.max(...n.m)), mean = hs.reduce((a, b) => a + b, 0) / hs.length;
    out.forEach((n, i) => { const x = n.t % meter; n.v += Math.max(-0.08, Math.min(0.1, (hs[i] - mean) * 0.011)) + (x < 0.01 ? 0.035 : x % 1 > 0.01 ? -0.035 : 0); });
  }
  return out;
}

const Q = {
  '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 69: [0, 4, 7, 9, 14], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], mM7: [0, 3, 7, 11],
  9: [0, 4, 7, 10, 14], maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], 13: [0, 4, 10, 14, 21], m11: [0, 3, 7, 10, 17], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14],
  sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], '9sus4': [0, 5, 7, 10, 14], '13sus4': [0, 5, 10, 14, 21], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], dim: [0, 3, 6],
  aug: [0, 4, 8], '7b9': [0, 4, 7, 10, 13], '7#5': [0, 4, 8, 10], 'maj7#11': [0, 4, 11, 14, 18], '7b13': [0, 4, 10, 20],
};
export function prog(str, meter) {
  const out = [];
  let bar = 0;
  for (const b of bars(str)) {
    const toks = b.split(/\s+/);
    let t = 0;
    for (const tok of toks) {
      const [sym, len] = tok.split(':'), [main, slash] = sym.split('/');
      const m = /^([A-G][#b]?)(.*)$/.exec(main);
      if (!m || !Q[m[2]]) throw new Error(`ห้อง ${bar + 1}: ไม่รู้จักคอร์ด "${sym}"`);
      const d = len ? Number(len) : meter / toks.length;
      out.push({ t: bar * meter + t, d, name: sym, root: pcOf(m[1]), bass: slash ? pcOf(slash) : pcOf(m[1]), iv: Q[m[2]] });
      t += d;
    }
    if (Math.abs(t - meter) > 1e-6) throw new Error(`คอร์ดห้อง ${bar + 1} "${b}" รวมได้ ${t}`);
    bar++;
  }
  out.beats = bar * meter; out.meter = meter;
  return out;
}

/** ระดับเสียงที่ใช้ได้ของคอร์ด — ตัดเสียงเติม (6 7 9 …) ที่อยู่ใต้โน้ตทำนองครึ่งเสียงพอดี (กัดหู) */
export function fit(ch, lead = []) {
  const bad = new Set();
  for (const n of lead) {
    const over = Math.min(n.t + n.d, ch.t + ch.d) - Math.max(n.t, ch.t);
    if (over >= 0.7) for (const m of n.m) bad.add((m + 11) % 12);
  }
  let iv = ch.iv.filter((i) => i < 9 || !bad.has((ch.root + i) % 12));
  if (iv.length < 3) iv = ch.iv.slice(0, 3);
  // เมเจอร์เซเวนใต้โน้ตราก → ใช้หกแทน
  if (ch.iv.includes(11) && !iv.includes(11) && !iv.includes(9) && !bad.has((ch.root + 9) % 12)) iv = [...iv, 9];
  return iv.map((i) => (ch.root + i) % 12);
}
/** เสียงชั้นบน (ไม่เอารากเมื่อเบสเล่นแล้วและมีเสียงอื่นพอ) */
const upper = (ch, lead, keepRoot) => { const p = [...new Set(fit(ch, lead))]; return !keepRoot && p.length >= 4 ? p.filter((x) => x !== ch.root) : p; };

/** โน้ตเบสของคอร์ด ในช่วง 12 เสียงจาก lo */
export const low = (pc, lo) => lo + ((pc - lo) % 12 + 12) % 12;

/**
 * เสียงประสานยืน (เครื่องสาย/ประสานเสียง/มือซ้ายเปียโน): เลือกการวางเสียงที่ขยับน้อยสุดจากคอร์ดก่อน
 * hold = เสียงที่ซ้ำกับคอร์ดก่อนให้ลากต่อ ไม่สีใหม่
 */
export function pad(chs, { n = 4, lo = 53, hi = 72, lead = [], v = 0.5, hold = true, root = false } = {}) {
  const V = voicings(chs, { n, lo, hi, lead, root }), out = [], live = new Map();
  chs.forEach((ch, i) => {
    const next = new Map();
    for (const m of V[i]) {
      const old = hold && live.get(m);
      if (old && Math.abs(old.t + old.d - ch.t) < 1e-6 && old.d < 14) { old.d += ch.d; next.set(m, old); } else { const e = { t: ch.t, d: ch.d, m: [m], v }; out.push(e); next.set(m, e); }
    }
    live.clear(); for (const [k, e] of next) live.set(k, e);
  });
  return out;
}
export function voicings(chs, { n = 4, lo = 53, hi = 72, lead = [], root = false } = {}) {
  let prev = null;
  const mid = (lo + hi) / 2;
  return chs.map((ch) => {
    let p = upper(ch, lead, root);
    while (p.length > n) { const k = p.findIndex((x) => x === (ch.root + 7) % 12); p.splice(k >= 0 ? k : p.length - 1, 1); }
    while (p.length < n) p = [...p, p[p.length - (n - p.length)] ?? p[0]];
    const opts = p.map((pc) => { const a = []; for (let m = low(pc, lo); m <= hi; m += 12) a.push(m); return a; });
    let best = null, bc = 1e9;
    const walk = (i, cur) => {
      if (i === opts.length) {
        const s = [...cur].sort((a, b) => a - b);
        let c = Math.abs(s.reduce((a, b) => a + b, 0) / s.length - mid) * 0.6;
        for (let k = 1; k < s.length; k++) { const g = s[k] - s[k - 1]; if (g === 0) c += 30; else if (g === 1) c += s[k] < 60 ? 12 : 4; else if (g === 2 && s[k] < 57) c += 3; if (g > 10) c += (g - 10) * 1.2; }
        if (prev) s.forEach((m, k) => { c += Math.abs(m - (prev[k] ?? prev[prev.length - 1])); });
        if (c < bc) { bc = c; best = s; }
        return;
      }
      for (const m of opts[i]) walk(i + 1, [...cur, m]);
    };
    walk(0, []);
    prev = best;
    return best;
  });
}
/** ลายกดคอร์ดเป็นจังหวะ · pats = ['0:1.5 2.5:1.2', …] (ตำแหน่ง:ยาว) วนตามคอร์ด ตัดที่เกินความยาวคอร์ด */
export function comp(chs, pats, o = {}) {
  const V = voicings(chs, o), out = [];
  chs.forEach((ch, i) => {
    const p = pats[Math.floor(ch.t / chs.meter) % pats.length];
    for (const tok of p.split(/\s+/)) {
      const [, at, len, ac] = /^([\d.]+):([\d.]+)([><]?)$/.exec(tok), x = Number(at) - (ch.t % chs.meter);
      if (x < -1e-6 || x >= ch.d - 1e-6) continue;
      out.push({ t: ch.t + x, d: Math.min(Number(len), ch.d - x), m: V[i], v: (o.v ?? 0.5) + (ac === '>' ? 0.1 : ac === '<' ? -0.12 : 0) });
    }
  });
  return out;
}
/** กระจายคอร์ด (ฮาร์ป/กีตาร์/เปียโน): เลข = ลำดับเสียง 0 = เบส 1 = ห้าเหนือเบส 2+ = เสียงชั้นบนไล่ขึ้น · . = หยุด */
export function arp(chs, pats, { base = 38, step = 0.5, lead = [], v = 0.5, ring = 0, top = 88 } = {}) {
  const out = [];
  chs.forEach((ch) => {
    const b = low(ch.bass, base), up = upper(ch, lead, false), list = [b, b + (ch.iv.includes(7) || !ch.iv.includes(6) ? 7 : 6)];
    if (!fit(ch, []).includes(list[1] % 12)) list[1] = b + 12;
    for (let m = b + 13; m <= top; m++) if (up.includes(m % 12) && m > list[1] + 1) list.push(m);
    const p = pats[Math.floor(ch.t / chs.meter) % pats.length].split(/\s+/);
    for (let k = 0; k * step < ch.d - 1e-6; k++) {
      const tok = p[(k + Math.round((ch.t % chs.meter) / step)) % p.length];
      if (tok === '.') continue;
      // คอร์ดที่เริ่มกลางห้องให้ขึ้นเบสใหม่เสมอ
      const idx = k === 0 ? 0 : Number(tok);
      for (const m of [list[Math.min(idx, list.length - 1)]]) out.push({ t: ch.t + k * step, d: ring || step * 1.6, m: [m], v: v + (k === 0 ? 0.1 : k * step % 1 > 0.01 ? -0.05 : 0) + (idx - 3) * 0.012 });
    }
  });
  return out;
}
/** เบส: R ราก · 5 ห้า · 3 สาม · 8 อ็อกเทฟ · A ก้าวเข้าหารากคอร์ดถัดไป · - หยุด — ลายวนตามห้อง (คอร์ดสั้นตัดตามความยาว) */
export function bass(chs, pats, { base = 33, v = 0.6 } = {}) {
  const out = [];
  chs.forEach((ch, i) => {
    const nx = chs[(i + 1) % chs.length], b = low(ch.bass, base), nb = low(nx.bass, base), third = (ch.root + (ch.iv.includes(3) ? 3 : ch.iv.includes(4) ? 4 : 5)) % 12;
    const p = pats[Math.floor(ch.t / chs.meter) % pats.length].split(/\s+/);
    let t = 0;
    for (const tok of p) {
      const [k, len] = tok.split(':');
      let d = Number(len);
      if (t >= ch.d - 1e-6) break;
      d = Math.min(d, ch.d - t);
      if (k !== '-') {
        const fifth = ch.iv.includes(6) && !ch.iv.includes(7) ? 6 : ch.iv.includes(8) && !ch.iv.includes(7) ? 8 : 7, f = low((ch.root + fifth) % 12, base);
        const m = k === 'R' ? b : k === '5' ? (f > b + 7 ? f - 12 : f) : k === '3' ? low(third, base) : k === '8' ? b + 12 : nb + (nb >= b ? -1 : 1);
        out.push({ t: ch.t + t, d: d * 0.96, m: [m < base - 5 ? m + 12 : m], v: v + (t === 0 ? 0.06 : -0.04) });
      }
      t += d;
    }
  });
  return out;
}
/** กลอง: 'x.x.' ต่อห้อง (X ดัง x ปกติ o เบา) */
export function drum(nBars, meter, pats, { v = 0.6, m = 60, d = 0.4 } = {}) {
  const out = [];
  for (let b = 0; b < nBars; b++) {
    const p = pats[b % pats.length].replace(/\s/g, ''), st = meter / p.length;
    [...p].forEach((c, i) => { if (c !== '.') out.push({ t: b * meter + i * st, d, m: [m], v: v * (c === 'X' ? 1.2 : c === 'o' ? 0.55 : 0.9) }); });
  }
  return out;
}
/** เล่นเฉพาะช่วงห้อง [[จาก, ถึง(ไม่รวม)], …] เริ่มนับที่ 1 */
export const only = (notes, meter, spans) => notes.filter((n) => spans.some(([a, b]) => n.t >= (a - 1) * meter - 1e-6 && n.t < (b - 1) * meter - 1e-6));
export const shift = (notes, beats) => notes.map((n) => ({ ...n, t: n.t + beats }));
export const vel = (notes, dv) => notes.map((n) => ({ ...n, v: n.v + dv }));
export const octave = (notes, k) => notes.map((n) => ({ ...n, m: n.m.map((x) => x + 12 * k) }));
