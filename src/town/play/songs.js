// src/town/play/songs.js — เพลงของมินิเกม "ท่วงทำนองเจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 เลือก "แต่งเพลงใหม่ในเกม")
// แต่งเองทั้งหมด เล่นด้วยเสียงสังเคราะห์ (synth.js) · ตัวโน้ตในเกม = ทำนองหลักของเพลงเอง (กดโดน = ได้ยินทำนองท่อนนั้น)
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
    const head = { t, end, lane: n.lane, midi: n.midi, hold, id: notes.length }; notes.push(head);
    if (rule.chord(n.beat, n.bar, n.len)) {
      // เสียงประสาน: เสียงในคอร์ดที่ต่ำกว่าทำนองอย่างน้อย 3 ครึ่งเสียง · ช่องห่างจากทำนอง 2 ช่อง
      const ch = chordAt(n.b), cand = [];
      for (let m = n.midi - 3; m >= n.midi - 12; m--) if (ch.tones.includes((((m - ch.root) % 12) + 12) % 12)) { cand.push(m); break; }
      if (cand.length) notes.push({ t, end: t, lane: (n.lane + 2) % LANES, midi: cand[0], hold: false, id: notes.length, _p: head });
    }
    void i;
  });
  notes.sort((a, b) => a.t - b.t || a.lane - b.lane);
  notes.forEach((n, i) => { n.id = i; });
  for (const n of notes) if (n._p) { n.pair = n._p.id; n._p.pair = n.id; delete n._p; }   // โน้ตกดพร้อมกัน: ชี้หากันทั้งคู่
  // ── ดนตรีประกอบ ──
  const acc = [], ev = (b, k, m, d, v) => acc.push({ t: b * spb, k, m, d: d * spb, v });
  const near = (pc, center) => { let m = center - 6 + ((((pc - (center - 6)) % 12) + 12) % 12); return m; };
  for (const s of segs) {
    const { root, tones } = s.ch, pcs = tones.map((x) => (root + x) % 12), b0 = s.b, L = s.len;
    const bass = near(root, 45 + shift * 0), tri = pcs.map((pc) => near(pc, 66));
    tri.sort((a, b) => a - b);
    if (song.style === 'lullaby') {
      ev(b0, 'bass', bass, L * 0.95, 0.26);
      const seq = [tri[0], tri[1], tri[2], tri[0] + 12, tri[2], tri[1], tri[2], tri[1]];
      for (let k = 0; k < L * 2; k++) ev(b0 + k * 0.5, 'arp', seq[k % 8], 1.2, k % 2 ? 0.075 : 0.11);
      ev(b0, 'pad', tri, L, 0.028);
      for (let k = 1; k < L; k += 2) ev(b0 + k, 'shk', 0, 0.1, 0.03);
    } else if (song.style === 'parade') {
      for (let k = 0; k < L; k++) {
        const on = k % 2 === 0; ev(b0 + k, 'bass', on ? bass : bass + 7, 0.45, 0.3);
        if (!on) ev(b0 + k, 'stab', tri, 0.35, 0.06);
        ev(b0 + k, on ? 'kick' : 'snap', 0, 0.2, on ? 0.3 : 0.1);
      }
      for (let k = 0; k < L * 2; k++) ev(b0 + k * 0.5, 'shk', 0, 0.1, k % 2 ? 0.04 : 0.025);
      ev(b0, 'pad', tri, L, 0.024);
      if (!s.intro) for (let k = 0; k < L * 2; k += 4) ev(b0 + k * 0.5 + 0.5, 'arp', tri[2] + 12, 0.8, 0.05);
    } else {   // star
      for (let k = 0; k < L * 2; k++) ev(b0 + k * 0.5, 'bass', k % 2 ? bass + 12 : bass, 0.4, k % 2 ? 0.18 : 0.26);
      const seq = [tri[0], tri[1], tri[2], tri[0] + 12, tri[1] + 12, tri[2] + 12, tri[0] + 12, tri[2]];
      for (let k = 0; k < L * 2; k++) ev(b0 + k * 0.5, 'arp', seq[k % 8], 0.6, 0.065);
      ev(b0, 'pad', tri, L, 0.026);
      for (let k = 0; k < L; k++) { ev(b0 + k, 'kick', 0, 0.2, 0.3); if (k % 2) ev(b0 + k, 'snap', 0, 0.2, 0.11); ev(b0 + k + 0.5, 'shk', 0, 0.1, 0.05); }
    }
  }
  // ตอนจบ: คอร์ดสุดท้ายดังกังวาน + ระฆังเล็ก
  const endB = bars * 4, last = segs[segs.length - 1].ch, lt = last.tones.map((x) => near((last.root + x) % 12, 66)).sort((a, b) => a - b);
  ev(endB, 'bass', near(last.root, 45), 3, 0.24); ev(endB, 'pad', lt, 3, 0.03);
  lt.forEach((m, i) => ev(endB + i * 0.12, 'arp', m + 12, 2.5, 0.09)); ev(endB + 0.5, 'chime', lt[2] + 24, 2, 0.08);
  acc.sort((a, b) => a.t - b.t);
  const beats = []; for (let k = 0; k <= endB; k++) beats.push(k * spb);
  const total = notes.length + notes.filter((n) => n.hold).length;
  return { notes, acc, beats, beat: spb, bar: spb * 4, first: song.intro * 4 * spb, length: (endB + 3) * spb, songEnd: endB * spb, total };
}
