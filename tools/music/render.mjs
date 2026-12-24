// tools/music/render.mjs — อัดเพลงประจำหน้าเป็น WAV (ขั้นแรก) แล้วบอกค่าที่วัดได้
// ใช้: node tools/music/render.mjs <โฟลเดอร์ออก> [ชื่อเพลง …]   (ไม่ใส่ชื่อ = ทุกเพลง)
//      node tools/music/render.mjs --lint                       ตรวจโน้ตอย่างเดียว ไม่อัด
// จากนั้น node tools/music/encode.mjs <โฟลเดอร์ออก> → public/music/*.m4a
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { SONGS } from './songs.mjs';
import { INST, SR, rng, db, biquad, filt, makeIR, reverbInto, loudness } from './synth.mjs';

export const PAD = 0.3;   // วินาทีที่ต่อหัว-ท้ายไว้รอบวง (ตัวเล่นวนเฉพาะช่วงใน)
const args = process.argv.slice(2), lintOnly = args[0] === '--lint', outDir = args[0], names = args.slice(1).length ? args.slice(1) : Object.keys(SONGS);

/** ตรวจโน้ตกัดหู: ทำนอง/แนวประสานที่ค้าง ≥ 0.9 จังหวะ แล้วอยู่เหนือเสียงคอร์ด (รากหรือสาม/ห้า) ครึ่งเสียง หรือไม่อยู่ในคอร์ดเลย */
export function lint(S) {
  const bad = [];
  for (const [li, line] of S.lead.entries()) for (const n of line) for (const ch of S.H) {
    const over = Math.min(n.t + n.d, ch.t + ch.d) - Math.max(n.t, ch.t);
    if (over < 0.9) continue;
    for (const m of n.m) {
      const iv = ((m - ch.root) % 12 + 12) % 12, set = ch.iv.map((x) => x % 12), rub = [0, 3, 4, 7].filter((x) => set.includes(x)).some((x) => (iv - x + 12) % 12 === 1);
      if (rub && !set.includes(iv)) bad.push(`แนว ${li} ห้อง ${Math.floor(n.t / S.meter) + 1} จังหวะ ${(n.t % S.meter) + 1}: ${m} บน ${ch.name} (ห่างราก ${iv}) ยาว ${over}`);
      else if (!set.includes(iv) && ![2, 9, 5].includes(iv) && over >= 1.4) bad.push(`แนว ${li} ห้อง ${Math.floor(n.t / S.meter) + 1}: นอกคอร์ด ${ch.name} (ห่างราก ${iv}) ยาว ${over}`);
    }
  }
  // แนวต่อแนว: ค้างพร้อมกันห่างครึ่งเสียง/เก้าไมเนอร์
  for (let a = 0; a < S.lead.length; a++) for (let b = a + 1; b < S.lead.length; b++) for (const x of S.lead[a]) for (const y of S.lead[b]) {
    const over = Math.min(x.t + x.d, y.t + y.d) - Math.max(x.t, y.t);
    if (over < 0.9) continue;
    for (const p of x.m) for (const q of y.m) if ([1, 13].includes(Math.abs(p - q))) bad.push(`แนว ${a}×${b} ห้อง ${Math.floor(Math.max(x.t, y.t) / S.meter) + 1}: ${p}/${q} ยาว ${over}`);
  }
  return bad;
}

function render(id) {
  const S = SONGS[id](), beats = S.H.beats;
  // ปรับจังหวะนิดเดียวให้ความยาวเพลงลงตัว 0.01 วินาที (= จำนวนเต็มตัวอย่างทั้ง 32/44.1/48 kHz)
  const len = Math.round(beats * 60 / S.bpm * 100) / 100, spb = len / beats, N = Math.round(len * SR);
  const sw = S.swing || 0.5, [rb, rd] = S.rub || [1, 0], phr = rb * S.meter;
  const time = (b) => {
    const f = b - Math.floor(b), w = sw === 0.5 ? f : f < 0.5 ? f * 2 * sw : sw + (f - 0.5) * 2 * (1 - sw), x = Math.floor(b) + w;
    return (x + rd * phr / (2 * Math.PI) * Math.sin(2 * Math.PI * x / phr)) * spb;
  };
  const T0 = performance.now(), lap = (k) => { if (process.env.LAP) console.error('  ', k, ((performance.now() - T0) / 1000).toFixed(1)); };
  const L = new Float32Array(N), R = new Float32Array(N), send = new Float32Array(N), rand = rng([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7));
  const TL = new Float32Array(N), TR = new Float32Array(N), info = [];
  for (const tr of S.tracks) {
    if (!tr.n.length) continue;
    TL.fill(0); TR.fill(0);
    const make = INST[tr.i], env = tr.env, pan = tr.pan || 0, gl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
    for (const n of tr.n) {
      const t0 = time(n.t), t1 = time(n.t + n.d), dur = Math.max(0.05, (t1 - t0) * (tr.leg ?? 1)), v = Math.max(0.12, Math.min(1, n.v + (rand() - 0.5) * 0.07));
      let g = v ** 1.35;
      if (env) { const bar = n.t / S.meter + 1; let k = 0; while (k < env.length - 1 && env[k + 1][0] <= bar) k++; const a = env[k], b = env[Math.min(k + 1, env.length - 1)], u = b[0] > a[0] ? (bar - a[0]) / (b[0] - a[0]) : 0; g *= db(a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, u))); }
      const put = (m, at, d, gg) => {
        const y = make(m, d, v, rand, tr.o || {}), l = y.L, r = y.R || y.L, s = ((Math.round(at * SR) % N) + N) % N;
        for (let i = 0, j = s; i < l.length; i++) { TL[j] += l[i] * gg * gl; TR[j] += r[i] * gg * gr; if (++j === N) j = 0; }
      };
      const at = t0 + (tr.late || 0) + (rand() - 0.5) * 2 * (tr.hum || 0);
      if (n.g) put(n.g, at - 0.075, 0.09, g * 0.6);
      n.m.forEach((m, k) => put(m, at + k * (tr.roll || 0), dur, g));
    }
    if (tr.hp !== 0) for (const x of [TL, TR]) filt(x, biquad('hp', tr.hp || (['kick', 'upright', 'subbass', 'cello'].includes(tr.i) ? 32 : 110), 0.7), SR);
    const lu = loudness(TL, TR), k = db(-20 + tr.lu - lu), sd = (tr.send ?? 0.3) * k * 0.7;
    for (let i = 0; i < N; i++) { L[i] += TL[i] * k; R[i] += TR[i] * k; send[i] += (TL[i] + TR[i]) * sd; }
    lap(tr.i);
    info.push(`${tr.i} ${tr.lu}`);
  }
  const rm = S.room;
  filt(send, biquad('hp', 190, 0.7), SR);
  reverbInto(send, makeIR({ rt: rm.rt, pre: rm.pre, hi: rm.hi }), L, R, rm.wet * 2.2);
  lap('ก้อง');
  // ── มาสเตอร์: ตัดต่ำใต้ 28 Hz · อุ่นนิด · ลดแหลมบาดหู · ความดังตามเป้า · จำกัดยอด ──
  // เนื้อเสียงรวมอิงจากเพลงในเกมที่ฟังสบายอยู่แล้ว (Sunset Amber Chill / Ocean Morning): วัดห้าย่าน แล้วดันเข้าหาเป้าทีละนิด
  for (const x of [L, R]) filt(x, biquad('hp', 28, 0.7), SR);
  const now = bandsOf(L, R, N), aim = S.tone || [-8.5, -6, -7.2, -13, -22.5], cap = (d, k, m) => Math.max(-m, Math.min(m, d * k)), d = aim.map((t, i) => t - now[i]);
  const eq = [['ls', 120, 0.7, cap(d[0], 0.7, 5)], ['peak', 230, 0.8, cap(d[1], 0.6, 4)], ['peak', 720, 0.8, cap(d[2], 0.7, 4)], ['peak', 2200, 0.8, cap(d[3], 0.6, 4)], ['hs', 4800, 0.7, cap(d[4], 0.6, 6)]];
  for (const x of [L, R]) { for (const [t, f, q, gn] of eq) filt(x, biquad(t, f, q, gn), SR); if (S.dark) filt(x, biquad('lp', S.dark, 0.6), SR); }
  info.push('eq ' + eq.map((e) => e[3].toFixed(1)).join('/'));
  let g = db(S.lufs - loudness(L, R));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < N; i++) { L[i] *= g; R[i] *= g; }
    limit(L, R, db(-1.6));
    g = db(S.lufs - loudness(L, R));
  }
  lap('มาสเตอร์');
  return { S, L, R, N, len, info };
}
/** จำกัดยอดแบบมองล่วงหน้า (วงกลม) — โค้งนุ่ม ไม่แตก */
function limit(L, R, top) {
  const N = L.length, look = Math.round(0.004 * SR), rel = Math.exp(-1 / (0.09 * SR)), need = new Float32Array(N);
  let any = false;
  for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(L[i]), Math.abs(R[i])); need[i] = p > top ? top / p : 1; if (p > top) any = true; }
  if (!any) return;
  // ค่าต่ำสุดในช่วงมองล่วงหน้า: กระจายจากเฉพาะจุดที่เกินจริง (มีไม่มาก)
  const min = new Float32Array(N).fill(1);
  for (let i = 0; i < N; i++) if (need[i] < 1) for (let k = 0, j = i; k <= look; k++) { if (need[i] < min[j]) min[j] = need[i]; if (--j < 0) j = N - 1; }
  let e = 1; const sm = new Float32Array(N);
  for (let k = 0; k < N * 2; k++) { const i = k < N ? k : k - N; e = 1 - (1 - e) * rel; if (min[i] < e) e = min[i]; sm[i] = e; }
  // เกลี่ยขาลงให้เนียนด้วยค่าเฉลี่ยเคลื่อนที่
  let s = 0; for (let k = -look; k < 0; k++) s += sm[(k + N) % N];
  for (let i = 0; i < N; i++) { s += sm[i] - sm[(i - look + N) % N]; const gg = Math.min(sm[i], s / look); L[i] *= gg; R[i] *= gg; }
}

/** สัดส่วนพลังงานห้าย่าน (dB เทียบทั้งหมด): <120 · 120–400 · 400–1.2k · 1.2–4k · >4k — วัดจากทุก ๆ 1 ใน 3 ช่วง (2 วินาที) ให้เร็ว */
function bandsOf(L, R, N) {
  const W = 2 * SR, xs = [];
  for (let s = 0; s + W <= N; s += W * 3) { const x = new Float32Array(W); for (let i = 0; i < W; i++) x[i] = (L[s + i] + R[s + i]) / 2; xs.push(x); }
  const e = (lo, hi) => { let q = 0; for (const src of xs) { const x = Float32Array.from(src); if (lo) for (let k = 0; k < 2; k++) filt(x, biquad('hp', lo, 0.7)); if (hi) for (let k = 0; k < 2; k++) filt(x, biquad('lp', hi, 0.7)); for (const v of x) q += v * v; } return q; };
  const tot = e(0, 0);
  return [[0, 120], [120, 400], [400, 1200], [1200, 4000], [4000, 0]].map(([a, b]) => 10 * Math.log10(e(a, b) / tot + 1e-12));
}
/** ค่าที่วัดได้: ยอด · ความต่างหัว-ท้ายวง · สัดส่วนย่านเสียง · ซ้ายขวาเข้ากันไหม */
function stats({ L, R, N }) {
  let peak = 0, seam = 0, jump = 0, lr = 0, ll = 0, rr = 0;
  for (let i = 0; i < N; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); lr += L[i] * R[i]; ll += L[i] * L[i]; rr += R[i] * R[i]; if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1])); }
  seam = Math.abs(L[0] - L[N - 1]);
  const bn = bandsOf(L, R, N).map((v) => v.toFixed(1));
  return { peak: (20 * Math.log10(peak)).toFixed(2) + 'dB', lufs: loudness(L, R).toFixed(1), seam: seam.toFixed(4), jump: jump.toFixed(3), corr: (lr / Math.sqrt(ll * rr)).toFixed(2), bands: `<120:${bn[0]} 120-400:${bn[1]} 400-1.2k:${bn[2]} 1.2-4k:${bn[3]} >4k:${bn[4]}` };
}
function wav(path, L, R, N) {
  const pad = Math.round(PAD * SR), T = N + pad * 2, b = Buffer.alloc(44 + T * 4), rand = rng(99);
  b.write('RIFF', 0); b.writeUInt32LE(36 + T * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(T * 4, 40);
  for (let i = 0; i < T; i++) { const j = ((i - pad) % N + N) % N; for (const [c, x] of [[0, L], [1, R]]) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x[j] * 32767 + rand() - rand()))), 44 + i * 4 + c * 2); }
  writeFileSync(path, b);
}

if (lintOnly) {
  for (const id of Object.keys(SONGS)) { const S = SONGS[id](), bad = lint(S); console.log(`${id}: ${S.H.beats / S.meter} ห้อง ${(S.H.beats * 60 / S.bpm).toFixed(1)} วิ · โน้ต ${S.tracks.reduce((a, t) => a + t.n.length, 0)} · จุดที่ต้องดู ${bad.length}`); for (const b of bad) console.log('   ' + b); }
} else {
  mkdirSync(outDir, { recursive: true });
  for (const id of names) {
    const t = Date.now(), r = render(id), st = stats(r);
    wav(join(outDir, id + '.wav'), r.L, r.R, r.N);
    writeFileSync(join(outDir, id + '.json'), JSON.stringify({ id, name: r.S.name, len: r.len, lufs: Number(st.lufs) }));
    console.log(`${id} "${r.S.name}" [${r.info[r.info.length - 1]}] ${r.len}s (${((Date.now() - t) / 1000).toFixed(1)}s) ${JSON.stringify(st)}`);
  }
}
