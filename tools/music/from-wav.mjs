// tools/music/from-wav.mjs — เตรียมเพลงที่ผู้ใช้ส่งมาเป็น WAV (เพลงด่าน 1–5 ผจญภัยรายสัปดาห์ · 1 ม.ค. 2027) ให้วนไม่มีรอยต่อ
// ใช้: node tools/music/from-wav.mjs <โฟลเดอร์ต้นฉบับ> <โฟลเดอร์พัก> [ชื่อเพลง …]   แล้ว  node tools/music/encode.mjs <โฟลเดอร์พัก> --rate=128000
//
// อ่านต้นฉบับอย่างเดียว ไม่แก้ ไม่ปรับเสียง — แค่เลือกช่วงวนให้ลงห้องเพลงพอดี แล้วเผื่อหัว-ท้ายข้างละ PAD วินาที (แบบเดียวกับ render.mjs)
//   len  = ความยาวช่วงวน (วินาที) · from = จุดที่วนกลับมา (ช่วงก่อนหน้านั้นเป็นท่อนเปิด ได้ยินครั้งเดียว) → ต้องตรงกับ PAGE_SONGS ใน src/page-songs.js
//   mix  = ช่วงไขว้เสียงตรงรอยต่อ (วินาที)
// พิมพ์ความดัง (LUFS) ออกมาให้ด้วย เอาไปตั้ง gain ใน PAGE_SONGS
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loudness } from './synth.mjs';

const PAD = 0.3, [src, out, ...only] = process.argv.slice(2);
const BAR5 = 240 / 74;
export const CUTS = {
  adv1: { no: '01', len: 120 * 60 / 112 },              // 112 bpm · 30 ห้อง (ไฟล์สั้นกว่าห้องสุดท้าย 0.29 วิ เสียงจางหมดแล้ว = เติมความเงียบให้ครบห้อง)
  adv2: { no: '02', len: 64 },                           // 120 bpm · 32 ห้อง พอดีไฟล์
  adv3: { no: '03', len: 45, mix: 1 },                   // 128 bpm · 24 ห้อง (วินาทีที่ 45 เป็นต้นไป = ต้นเพลงซ้ำ ตรงกันระดับคลื่นเสียง)
  adv4: { no: '04', len: 60 },                           // 136 bpm · 34 ห้อง
  adv5: { no: '05', len: 16 * BAR5, from: BAR5, mix: 0.05 },   // 74 bpm · เปิด 1 ห้อง + วน 16 ห้อง (ต้นฉบับจบกลางห้อง วนทั้งไฟล์แล้วจังหวะสะดุด)
  // เพลงมินิเกมด่าน 1–4: ผู้ใช้ทำมาเป็นช่วงวน 16 ห้องพอดีไฟล์ วนทั้งไฟล์ได้เลย
  mini1: { no: 'Mini-01', len: 32 },                     // 120 bpm
  mini2: { no: 'Mini-02', len: 30 },                     // 128 bpm
  mini3: { no: 'Mini-03', len: 26.7 },                   // 143.8 bpm
  mini4: { no: 'Mini-04', len: 26.7 },                   // 143.8 bpm
};

mkdirSync(out, { recursive: true });
for (const [id, { no, len, from = 0, mix = 0.1 }] of Object.entries(CUTS)) {
  if (only.length && !only.includes(id)) continue;
  const name = readdirSync(src).find((f) => f.startsWith(no) && f.endsWith('.wav')), b = readFileSync(join(src, name)), sr = b.readUInt32LE(24), at = b.indexOf('data', 12, 'latin1') + 8;
  if (b.readUInt16LE(22) !== 2 || b.readUInt16LE(34) !== 16) throw new Error(name + ': ต้องเป็นสเตอริโอ 16 บิต');
  const N = Math.floor((b.length - at) / 4), S = Math.round(from * sr), E = S + Math.round(len * sr), M = Math.round(mix * sr), P = Math.round(PAD * sr), ch = [0, 1].map((c) => {
    const x = (i) => (i >= 0 && i < N ? b.readInt16LE(at + i * 4 + c * 2) / 32768 : 0), y = new Float32Array(E);
    for (let i = 0; i < E; i++) y[i] = x(i);
    // วนกลับต้นเพลง: เสียงที่ยังค้างหลังจุดวนจางออกทับต้นเพลง · วนกลับกลางเพลง: ไขว้เข้าหาเสียงก่อนจุดวนกลับ ตรงปลายช่วง
    const same = mix >= 1;   // สองช่วงเป็นคลื่นเดียวกัน = ไขว้แบบเส้นตรง
    if (!S) for (let i = 0; i < M; i++) { const k = i / M; y[i] = same ? x(E + i) * (1 - k) + x(i) * k : x(i) + x(E + i) * (1 - k); }
    else for (let i = 0; i < M; i++) { const k = i / M; y[E - M + i] = x(E - M + i) * Math.cos(k * Math.PI / 2) + x(S - M + i) * Math.sin(k * Math.PI / 2); }
    return y;
  });
  const T = E + P * 2, w = Buffer.alloc(44 + T * 4);
  w.write('RIFF', 0); w.writeUInt32LE(36 + T * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(sr, 24); w.writeUInt32LE(sr * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(T * 4, 40);
  let peak = 0;
  for (let i = 0; i < T; i++) for (const c of [0, 1]) {
    const k = i - P, v = k < 0 ? (S ? 0 : ch[c][E + k]) : k < E ? ch[c][k] : ch[c][S + k - E];
    peak = Math.max(peak, Math.abs(v)); w.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32768))), 44 + i * 4 + c * 2);
  }
  writeFileSync(join(out, id + '.wav'), w);
  // loudness() คิดที่ 44.1 kHz — ลดอัตราแบบเส้นตรงพอสำหรับวัดความดัง
  const n = Math.floor(E * 44100 / sr), lo = ch.map((y) => Float32Array.from({ length: n }, (_, i) => { const p = i * sr / 44100, j = Math.floor(p); return y[j] + ((y[j + 1] ?? 0) - y[j]) * (p - j); }));
  const L = loudness(lo[0], lo[1]), lu = typeof L === 'number' ? L : L.lufs ?? L.I;
  console.log(`${id} ← ${name} · ${sr} Hz · from ${(S / sr).toFixed(4)} len ${((E - S) / sr).toFixed(4)} · ยอด ${peak.toFixed(2)} · ${lu.toFixed(1)} LUFS → gain ${(10 ** ((-17.5 - lu) / 20)).toFixed(2)}`);
}
