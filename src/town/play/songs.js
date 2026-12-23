// src/town/play/songs.js — เพลงของมินิเกม "ท่วงทำนองเจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 เลือก "แต่งเพลงใหม่ในเกม")
// แต่งเองทั้งหมด เล่นด้วยเสียงสังเคราะห์ (synth.js) · ตัวโน้ตในเกม = ทำนองหลักของเพลงเอง
//
// หลักของดนตรีประกอบ (ผู้ใช้ 23 ธ.ค. 2026 "ให้จังหวะเพลงตรงคีย์ตอนที่ต้องกด ... ตอนนี้เหมือนคนละเพลงกัน"):
//   1) ทำนองดังเองตลอดเพลง ตรงเวลาที่ต้องกดทุกตัว (เสียง 'lead' ใน acc เวลาเดียวกับ notes) — ฟังแล้วกดตามได้เลย ไม่ต้องกดโดนก่อนถึงจะได้ยิน
//   2) ไม่มีเสียงอื่นที่ฟังเหมือนทำนอง: ดนตรีประกอบมีแค่เบส คอร์ดเสียงต่ำ แพดนุ่ม กลอง (ลงบนจังหวะตบเท้า) — ห้ามเติมเสียงใสวิ่งถี่ ๆ (อาร์เปจจิโอ) ระหว่างโน้ต
//   3) ห้องสุดท้ายก่อนเข้าเพลงมีเสียงเคาะนับ 4 ครั้ง ให้จับจังหวะก่อนโน้ตตัวแรก
//
// เขียนเพลงใหม่: เพิ่มแถวใน SONGS
//   bars   ห้องละ 4 จังหวะ · "โน้ต/ยาว" คั่นช่องว่าง (C5/1 = โด กลาง 1 จังหวะ · r = พัก) — ผลรวมแต่ละห้องต้องเท่ากับ 4
//   chords คอร์ดของแต่ละห้อง คั่นช่องว่าง · ครึ่งห้องใช้ "C,D" · ไมเนอร์ = m (Am F#m)
//   form   ลำดับท่อน (ท่อนเดียวกันเล่นซ้ำได้) · style ลีลาดนตรีประกอบ (lullaby / parade / star)
//   level  1 ง่าย 2 กลาง 3 ยาก — ความถี่ของโน้ตกดค้าง/กดพร้อมกัน + ความเร็วโน้ต
//   shift  เลื่อนเสียงทั้งเพลง (ครึ่งเสียง) — ใช้เขียนโน้ตในช่วงอ่านง่ายแล้วเลื่อนลงไปเสียงที่ฟังสบาย

export const LANES = 4;
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "F#5" → เลข MIDI */
export function midiOf(s) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error(`โน้ตอ่านไม่ออก: ${s}`);
  return 12 * (Number(m[3]) + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
/** "F#m" → { root (0–11), tones [ครึ่งเสียงจากราก] } */
function chordOf(s) {
  const m = /^([A-G])([#b]?)(m?)$/.exec(s); if (!m) throw new Error(`คอร์ดอ่านไม่ออก: ${s}`);
  const root = (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  return { root, tones: m[3] ? [0, 3, 7] : [0, 4, 7] };
}

export const SONGS = [
  {
    id: 'lullaby', name: 'เพลงกล่อมเจ้าเหมียว', en: 'Kitty Lullaby', level: 1, bpm: 92, intro: 2, style: 'lullaby', speed: 1.9,
    blurb: 'เพลงช้า ๆ นุ่ม ๆ เหมาะกับการเริ่มเล่น',
    parts: {
      A: { chords: 'C G Am F C F G C', bars: ['E5/1 E5/.5 F5/.5 G5/1 E5/1', 'D5/1 B4/.5 C5/.5 D5/2', 'C5/1 E5/1 A5/1 G5/1', 'F5/1.5 E5/.5 C5/2', 'E5/1 G5/1 C6/1 G5/1', 'A5/1 G5/.5 F5/.5 E5/2', 'D5/1 E5/.5 F5/.5 G5/1 B4/1', 'C5/3 r/1'] },
      B: { chords: 'F C G Am F G C C', bars: ['A4/1 C5/1 F5/2', 'E5/1 D5/.5 C5/.5 G4/2', 'B4/1 D5/1 G5/1.5 F5/.5', 'E5/1 C5/1 A4/2', 'F5/1 E5/1 D5/1 C5/1', 'D5/1 E5/.5 D5/.5 B4/2', 'E5/1 G5/1 E5/.5 D5/.5 C5/1', 'C5/4'] },
    },
    form: ['A', 'B'],
  },
  {
    id: 'candy', name: 'ขบวนขนมหวาน', en: 'Candy Parade', level: 2, bpm: 112, intro: 2, style: 'parade', speed: 1.6,
    blurb: 'จังหวะเดินขบวนสนุก ๆ มีโน้ตกดค้างกับกดพร้อมกันบ้าง',
    parts: {
      A: { chords: 'G Em C D', bars: ['B4/.5 D5/.5 G5/1 F#5/.5 G5/.5 A5/1', 'G5/.5 E5/.5 B4/1 E5/1 G5/1', 'E5/.5 G5/.5 C6/1 B5/.5 A5/.5 G5/1', 'F#5/1 A5/1 D5/2'] },
      A2: { chords: 'G Em C,D G', bars: ['B4/.5 D5/.5 G5/1 F#5/.5 G5/.5 A5/1', 'B5/.5 A5/.5 G5/1 E5/1 G5/1', 'E5/.5 F#5/.5 G5/1 A5/1 F#5/1', 'G5/3 r/1'] },
      B: { chords: 'C D Bm Em C D G D', bars: ['E5/1 E5/.5 F#5/.5 G5/1 E5/1', 'F#5/1 F#5/.5 G5/.5 A5/2', 'B5/.5 A5/.5 F#5/1 D5/1 F#5/1', 'G5/1.5 F#5/.5 E5/2', 'C5/.5 E5/.5 G5/.5 C6/.5 B5/1 G5/1', 'A5/.5 B5/.5 A5/.5 F#5/.5 D5/2', 'G5/.5 A5/.5 B5/1 D6/1 B5/1', 'A5/2 D5/2'] },
      END: { chords: 'G Em C,D G', bars: ['B4/.5 D5/.5 G5/1 F#5/.5 G5/.5 A5/1', 'B5/.5 A5/.5 G5/1 E5/1 G5/1', 'E5/.5 F#5/.5 G5/1 A5/1 F#5/1', 'G5/4'] },
    },
    form: ['A', 'A2', 'B', 'A', 'END'],
  },
  {
    id: 'star', name: 'เหมียวกระโดดดวงดาว', en: 'Star Hop', level: 3, bpm: 136, intro: 2, style: 'star', speed: 1.35, shift: -12,
    blurb: 'เร็วและซน โน้ตถี่ กดพร้อมกันบ่อย สำหรับมือโปร',
    parts: {
      A: { chords: 'D A Bm G D A G A', bars: ['F#5/.5 A5/.5 D6/.5 A5/.5 F#5/.5 A5/.5 D6/1', 'E5/.5 A5/.5 C#6/.5 A5/.5 E6/1 C#6/1', 'D6/.5 C#6/.5 B5/1 F#5/.5 B5/.5 D6/1', 'B5/.5 A5/.5 G5/.5 F#5/.5 G5/2', 'F#5/.5 A5/.5 D6/.5 A5/.5 F#5/.5 A5/.5 D6/.5 E6/.5', 'F#6/1 E6/.5 D6/.5 C#6/1 A5/1', 'B5/.5 D6/.5 B5/.5 G5/.5 A5/.5 B5/.5 C#6/1', 'C#6/1 E6/1 A5/2'] },
      B: { chords: 'Bm G D A Bm G Em A', bars: ['B5/1 F#5/.5 B5/.5 D6/1 C#6/1', 'B5/1 G5/.5 B5/.5 D6/2', 'A5/.5 F#5/.5 A5/.5 D6/.5 F#6/1 E6/1', 'E6/1.5 D6/.5 C#6/2', 'B5/.5 C#6/.5 D6/.5 B5/.5 F#5/1 B5/1', 'G5/.5 B5/.5 D6/.5 G6/.5 F#6/1 D6/1', 'E6/.5 D6/.5 B5/.5 G5/.5 E5/1 G5/1', 'A5/.5 B5/.5 C#6/.5 E6/.5 A6/2'] },
      C: { chords: 'G A F#m Bm G A D D', bars: ['D6/.75 B5/.75 G5/.5 B5/1 D6/1', 'C#6/.75 A5/.75 E5/.5 A5/1 C#6/1', 'C#6/.5 D6/.5 C#6/.5 A5/.5 F#5/2', 'D6/.5 E6/.5 F#6/.5 D6/.5 B5/2', 'G6/.75 F#6/.75 D6/.5 B5/1 D6/1', 'E6/.75 D6/.75 C#6/.5 A5/1 E6/1', 'F#6/1 E6/.5 D6/.5 A5/1 F#5/1', 'D6/2 r/2'] },
      END: { chords: 'D A Bm G D A G D', bars: ['F#5/.5 A5/.5 D6/.5 A5/.5 F#5/.5 A5/.5 D6/1', 'E5/.5 A5/.5 C#6/.5 A5/.5 E6/1 C#6/1', 'D6/.5 C#6/.5 B5/1 F#5/.5 B5/.5 D6/1', 'B5/.5 A5/.5 G5/.5 F#5/.5 G5/2', 'F#5/.5 A5/.5 D6/.5 A5/.5 F#5/.5 A5/.5 D6/.5 E6/.5', 'F#6/1 E6/.5 D6/.5 C#6/1 A5/1', 'B5/.5 D6/.5 B5/.5 G5/.5 A5/.5 B5/.5 C#6/1', 'A5/.5 C#6/.5 D6/3'] },
    },
    form: ['A', 'B', 'C', 'END'],
  },
];
export const songById = (id) => SONGS.find((s) => s.id === id) || SONGS[0];

// ── ระดับความยาก: โน้ตกดค้าง (จังหวะขึ้นไป) / กดพร้อมกัน (ตำแหน่งในห้อง) ──
const RULES = {
  1: { hold: 2, chord: () => false },
  2: { hold: 1.5, chord: (beat, bar, dur) => (beat === 0 || beat === 2) && bar % 2 === 0 && dur >= 1 },
  3: { hold: 1.5, chord: (beat, bar, dur) => (beat === 0 || beat === 2) && dur >= 1 },
};

/**
 * แปลงเพลงเป็นข้อมูลเล่น (หน่วยวินาที นับจากต้นเพลง)
 * → { notes [{ t, end, lane, midi, hold, id }], acc [{ t, k, m, d, v }] ดนตรีประกอบ, beats [เวลาจังหวะ], bar, beat, length, total (จำนวนครั้งตัดสิน) }
 */
export function buildSong(song) {
  const spb = 60 / song.bpm, shift = song.shift || 0, rule = RULES[song.level] || RULES[1];
  const mel = [], segs = [];   // ทำนอง (หน่วยจังหวะ) · คอร์ดเป็นช่วง
  let bar = song.intro;
  const first = chordOf(song.parts[song.form[0]].chords.split(' ')[0].split(',')[0]);
  for (let i = 0; i < song.intro; i++) segs.push({ b: i * 4, len: 4, ch: first, intro: true });
  for (const name of song.form) {
    const part = song.parts[name], chords = part.chords.split(' ');
    part.bars.forEach((txt, i) => {
      let at = 0;
      for (const tok of txt.trim().split(/\s+/)) {
        const [n, d] = tok.split('/'), len = Number(d);
        if (n !== 'r') mel.push({ b: bar * 4 + at, len, midi: midiOf(n) + shift, bar: bar - song.intro, beat: at });
        at += len;
      }
      if (Math.abs(at - 4) > 1e-6 && import.meta.env?.DEV) console.warn(`[songs] ${song.id} ท่อน ${name} ห้อง ${i + 1} ยาว ${at} จังหวะ (ต้อง 4)`);
      const cs = (chords[i] || chords[chords.length - 1]).split(',');
      cs.forEach((c, k) => segs.push({ b: bar * 4 + (k * 4) / cs.length, len: 4 / cs.length, ch: chordOf(c) }));
      bar++;
    });
  }
  const bars = bar;
  // ── ช่องโน้ต: สูงไปขวา ต่ำไปซ้าย ตามทำนอง (โน้ตซ้ำ = ช่องเดิม) · แบ่งช่องตามสัดส่วนเสียงที่ใช้จริง ทุกช่องได้โน้ตใกล้ ๆ กัน ──
  const cdf = (m) => (mel.filter((n) => n.midi < m).length + mel.filter((n) => n.midi === m).length / 2) / mel.length;
  let prev = null;
  for (const n of mel) {
    let lane = Math.min(LANES - 1, Math.floor(cdf(n.midi) * LANES));
    if (prev) {
      const d = n.midi - prev.midi;
      if (d === 0) lane = prev.lane;
      else if (d > 0 && lane <= prev.lane) lane = Math.min(LANES - 1, prev.lane + 1);
      else if (d < 0 && lane >= prev.lane) lane = Math.max(0, prev.lane - 1);
      if (lane === prev.lane && d !== 0) lane = d > 0 ? Math.max(0, lane - 1) : Math.min(LANES - 1, lane + 1);
    }
    n.lane = lane; prev = n;
  }
  const notes = [];
  const chordAt = (b) => { let c = segs[0].ch; for (const s of segs) if (s.b <= b + 1e-6) c = s.ch; return c; };
  mel.forEach((n, i) => {
    const t = n.b * spb, hold = n.len >= rule.hold, end = hold ? (n.b + n.len - 0.5) * spb : t;
    const head = { t, end, len: n.len * spb, lane: n.lane, midi: n.midi, hold, id: notes.length }; notes.push(head);
    if (rule.chord(n.beat, n.bar, n.len)) {
      // เสียงประสาน: เสียงในคอร์ดที่ต่ำกว่าทำนองอย่างน้อย 3 ครึ่งเสียง · ช่องห่างจากทำนอง 2 ช่อง
      const ch = chordAt(n.b), cand = [];
      for (let m = n.midi - 3; m >= n.midi - 12; m--) if (ch.tones.includes((((m - ch.root) % 12) + 12) % 12)) { cand.push(m); break; }
      if (cand.length) notes.push({ t, end: t, len: n.len * spb, lane: (n.lane + 2) % LANES, midi: cand[0], hold: false, second: true, id: notes.length, _p: head });
    }
    void i;
  });
  notes.sort((a, b) => a.t - b.t || a.lane - b.lane);
  notes.forEach((n, i) => { n.id = i; });
  for (const n of notes) if (n._p) { n.pair = n._p.id; n._p.pair = n.id; delete n._p; }   // โน้ตกดพร้อมกัน: ชี้หากันทั้งคู่
  const acc = [], ev = (b, k, m, d, v) => acc.push({ t: b * spb, k, m, d: d * spb, v });
  const near = (pc, center) => { let m = center - 6 + ((((pc - (center - 6)) % 12) + 12) % 12); return m; };
  // ── ทำนอง: เวลาเดียวกับที่ต้องกดเป๊ะทุกตัว (โน้ตค้าง = เสียงลากยาวถึงปลายหาง ปล่อยตอนเสียงจบพอดี) · id = โน้ตเจ้าของเสียง (พลาด = หรี่หางเสียงตัวนั้น) ──
  const LEAD = { lullaby: 0.4, parade: 0.38, star: 0.36 }[song.style] ?? 0.38;
  for (const n of notes) acc.push({ t: n.t, k: 'lead', m: n.midi, d: n.hold ? n.end - n.t : n.len * 0.92, v: n.second ? LEAD * 0.55 : LEAD, id: n.id, tone: song.style });
  // ── ดนตรีประกอบ ──
  for (const s of segs) {
    const { root, tones } = s.ch, pcs = tones.map((x) => (root + x) % 12), b0 = s.b, L = s.len;
    // เบสต่ำสุด · คอร์ดดีดเบา (keys) กับแพดอยู่ใต้ช่วงเสียงทำนองเสมอ → ทำนองลอยเด่นอยู่ข้างบนเสียงเดียว
    const bass = near(root, 45), fifth = bass + 7 > 52 ? bass - 5 : bass + 7;
    const low = pcs.map((pc) => near(pc, 57)).sort((a, b) => a - b), mid = pcs.map((pc) => near(pc, 60)).sort((a, b) => a - b);
    if (song.style === 'lullaby') {        // ไกวเปล: เบส–คอร์ด–เบส–คอร์ด
      ev(b0, 'bass', bass, Math.min(L, 2) * 0.9, 0.24);
      if (L >= 4) ev(b0 + 2, 'bass', fifth, 1.7, 0.17);
      for (let k = 1; k < L; k += 2) ev(b0 + k, 'keys', low, 0.7, 0.12);
      ev(b0, 'pad', mid, L, 0.034);
      for (let k = 0; k < L; k++) ev(b0 + k, 'shk', 0, 0.1, k % 2 ? 0.034 : 0.02);
    } else if (song.style === 'parade') {  // เดินขบวน: ตึง–ฉับ–ตึง–ฉับ
      for (let k = 0; k < L; k++) {
        const on = k % 2 === 0; ev(b0 + k, 'bass', k % 4 === 2 ? fifth : bass, on ? 0.55 : 0.3, on ? 0.27 : 0.12);
        if (!on) ev(b0 + k, 'keys', low, 0.36, 0.13);
        ev(b0 + k, on ? 'kick' : 'snap', 0, 0.2, on ? 0.26 : 0.09);
      }
      for (let k = 0; k < L * 2; k++) ev(b0 + k * 0.5, 'shk', 0, 0.1, k % 2 ? 0.02 : 0.03);
      ev(b0, 'pad', mid, L, 0.03);
    } else {                               // กระโดด: กลองทุกจังหวะ คอร์ดเด้งจังหวะคู่
      for (let k = 0; k < L; k++) {
        ev(b0 + k, 'bass', k % 4 === 2 ? fifth : bass, 0.42, 0.25); ev(b0 + k + 0.5, 'bass', bass + 12, 0.22, 0.09);
        ev(b0 + k, 'kick', 0, 0.2, 0.25);
        if (k % 2) { ev(b0 + k, 'snap', 0, 0.2, 0.09); ev(b0 + k, 'keys', low, 0.3, 0.12); }
        ev(b0 + k + 0.5, 'shk', 0, 0.1, 0.03);
      }
      ev(b0, 'pad', mid, L, 0.03);
    }
  }
  // เคาะนับ 1–2–3–4 ก่อนโน้ตตัวแรก
  for (let k = 0; k < 4; k++) ev(song.intro * 4 - 4 + k, 'tick', k === 0 ? 1 : 0, 0.1, k === 0 ? 0.2 : 0.15);
  // ตอนจบ: คอร์ดสุดท้ายดังกังวาน + ระฆังเล็ก
  const endB = bars * 4, last = segs[segs.length - 1].ch, lt = last.tones.map((x) => near((last.root + x) % 12, 66)).sort((a, b) => a - b);
  ev(endB, 'bass', near(last.root, 45), 3, 0.24); ev(endB, 'pad', lt, 3, 0.03);
  lt.forEach((m, i) => ev(endB + i * 0.12, 'arp', m + 12, 2.5, 0.09)); ev(endB + 0.5, 'chime', lt[2] + 24, 2, 0.08);
  acc.sort((a, b) => a.t - b.t);
  const beats = []; for (let k = 0; k <= endB; k++) beats.push(k * spb);
  const total = notes.length + notes.filter((n) => n.hold).length;
  return { notes, acc, beats, beat: spb, bar: spb * 4, first: song.intro * 4 * spb, length: (endB + 3) * spb, songEnd: endB * spb, total };
}
