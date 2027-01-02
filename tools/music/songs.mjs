// tools/music/songs.mjs
// ─────────────────────────────────────────────────────────────
// เพลงประจำหน้า / ประจำที่ ของ MeowZing — แต่งใหม่ทั้งหมด (23 ธ.ค. 2026) ไม่ได้หยิบทำนองเพลงใครมา
// แก้โน้ตที่นี่ → node tools/music/render.mjs <ชื่อเพลง> → node tools/music/encode.mjs → public/music/<ชื่อ>.m4a
//
// lu   = ความดังของแต่ละเครื่องเทียบกับทำนองหลัก (0) — ตัวอัดวัดจริงแล้วปรับให้เอง
// room = ก้องของห้อง (rt วินาที · wet สัดส่วน) · rub = [ทุกกี่ห้อง, ลึก] จังหวะหายใจเข้าออกตามประโยคเพลง
// ─────────────────────────────────────────────────────────────
import { mel, prog, pad, comp, arp, bass, drum, only, shift, vel, octave } from './score.mjs';

export const SONGS = {
  // ═══ ปราสาทชั้น 1 ห้องโถงใหญ่ — วอลตซ์ช้า ฮาร์ป เครื่องสาย ฟลุต เปียโน ═══
  castle1() {
    const M = 3, A = 'Dmaj9 | D6 | Bm9 | Bm7 | Em9 | A13 | F#m7 | B7b9 | Em9 | Gm6 | D/F# | Bm7 | Em9 | A9sus4:2 A7:1 | D69 | D6 |';
    const B = 'Gmaj9 | Gmaj7 | F#m7 | F#m7 | Em9 | A13 | Dmaj9 | D7 | Gmaj7 | G#dim7 | D/A | Bm7 | Em9 | E9/G# | A9sus4 | A7 |';
    const H = prog(A + B + A, M);
    const a1 = 'F#5:2 E5:1 | C#5:1 D5 E5 | A5:2 F#5:1 | D5:3 | G5:2 F#5:1 | E5:1 F#5 G5 | C#6:2 A5:1 | F#5:3 |';
    const a2 = 'B5:2 A5:1 | G5:1 A5 Bb5 | A5:2 F#5:1 | D5:2 E5:1 | F#5:2 G5:1 | E5:2 C#5:1 | D5:3 | -:2 A4:1 |';
    const b = 'B4:1 D5 F#5 | A5:2 G5:1 | A4:1 C#5 E5 | F#5:2 E5:1 | G4:1 B4 D5 | F#5:2 E5:1 | C#5:1 D5 F#5 | A5:2 C6:1 | B5:2 A5:1 | G#5:1 B5 D6 | D6:1 C#6 A5 | F#5:3 | G5:2 F#5:1 | E5:1 F#5 G#5 | A5:3 | G5:1 E5 C#5 |';
    const T = mel(a1 + a2 + b + a1 + a2, M), sec = (s) => only(T, M, s);
    const cel = mel('D4:3 | B3:2 D4:1 | C#4:3 | A3:2 C#4:1 | B3:3 | G3:2 B3:1 | A3:3 | F#3:2 A3:1 | B3:3 | B3:2 D4:1 | F#4:3 | D4:2 B3:1 | G3:3 | G#3:3 | A3:3 | C#4:2 E4:1 |', M, { v: 0.55, at: 48 });
    const desc = mel('-:3 | -:3 | -:3 | -:.5 F#5 A5 B5 D6 C#6 | B5:2 -:1 | -:3 | -:3 | -:.5 D#5 F#5 A5 C6 B5 | E6:3 | D6:3 | D6:2 C#6:1 | B5:1 C#6 D6 | E6:2 D6:1 | D6:2 C#6:1 | -:3 | -:3 |', M, { v: 0.5, at: 96 });
    return {
      name: 'ห้องโถงแสงเทียน', bpm: 90, meter: M, lufs: -17.5, room: { rt: 2.7, pre: 0.028, hi: 0.36, wet: 0.34 }, rub: [8, 0.018], lead: [T, desc, cel], H,
      tracks: [
        { i: 'flute', n: sec([[1, 9]]), lu: 0, pan: -0.12, send: 0.42, leg: 0.97 },
        { i: 'strings', n: sec([[9, 17], [33, 49]]), lu: 0, pan: -0.15, send: 0.4, leg: 1.0, o: { n: 7, att: 0.1, wide: 0.6, vib: 12 } },
        { i: 'piano', n: sec([[17, 33]]), lu: 0, pan: 0.05, send: 0.34, leg: 1.25, hum: 0.01 },
        { i: 'cello', n: cel, lu: -5, pan: 0.28, send: 0.36, leg: 1.0 },
        { i: 'flute', n: desc, lu: -4.5, pan: 0.22, send: 0.46, leg: 0.97 },
        { i: 'harp', n: arp(H, ['0 2 3 4 5 4', '0 2 4 5 4 3', '0 2 3 5 4 2', '0 1 2 4 3 2'], { base: 38, lead: T, v: 0.46, ring: 1.6 }), lu: -5.5, pan: 0.3, send: 0.38, hum: 0.012 },
        { i: 'pad', n: pad(H, { n: 4, lo: 54, hi: 71, lead: T, v: 0.45 }), lu: -9.5, pan: 0, send: 0.4, leg: 1.02, env: [[1, -2], [9, 0], [17, -1.5], [32, 0.5], [49, 0.5]] },
        { i: 'upright', n: bass(H, ['R:2 5:1', 'R:3', 'R:2 5:1', 'R:2 A:1'], { base: 31, v: 0.52 }), lu: -7, pan: -0.05, send: 0.14, hum: 0.008 },
        { i: 'pizz', n: only(comp(H, ['1:0.4 2:0.4<'], { n: 3, lo: 57, hi: 70, lead: T, v: 0.42 }), M, [[9, 17], [33, 48]]), lu: -12.5, pan: 0.38, send: 0.4 },
        { i: 'celesta', n: only(arp(H, ['. . 3 . 5 .', '. 4 . 5 . .', '. . 4 . 3 .', '. 5 . 4 . .'], { base: 62, top: 96, lead: T, v: 0.42 }), M, [[33, 49]]), lu: -10, pan: -0.35, send: 0.5 },
        { i: 'celesta', n: mel('-:.5 A5 B5 D6 E6 F#6 | A6:2 -:1 |', M, { v: 0.45, at: 138 }), lu: -8, pan: -0.3, send: 0.5 },
        { i: 'rise', n: [{ t: 93, d: 3, m: [60], v: 0.5 }], lu: -25, pan: 0, send: 0.4 },
      ],
    };
  },

  // ═══ ปราสาทชั้น 2 เลานจ์ — แจ๊สช้า เปียโน ไวบราโฟน เบส แปรงปัดกลอง ═══
  castle2() {
    const M = 4, A = 'Fmaj9 | Em7b5 A7b9 | Dm9 | Cm9 F13 | Bbmaj9 | Bbm9 Eb13 |';
    const B = 'Cm9 | F13 | Bbmaj9 | Bb69 | Bbm9 | Eb13 | Abmaj9 | Gm9 C7b9 |';
    const H = prog(A + 'Am7 D7b9 | Gm9 C13 |' + A + 'Am7 D7b9 Gm9 C13 | F69 |' + B + A + 'Am7 D7b9 | Gm9 C13 |', M);
    const a = 'C5:.5 A5:1.5 G5:.5 E5:1.5 | D5:1.5 E5:.5 G5:1 C#5:1 | F5:3 -:.5 A4:.5 | Bb4:.5 Eb5:1 D5:.5 C5:1 D5:1 | A4:.5 F5:1.5 D5:.5 C5:1.5 |';
    const A1 = a + 'Db5:1.5 C5:.5 F5:1 G5:1 | E5:2 F#5:1 Eb5:1 | D5:1.5 Bb4:.5 A4:2 |';
    const A2 = 'C5:.5 A5:1.5 G5:.5 E5:1.5 | D5:1.5 E5:.5 G5:1 Bb5:1 | A5:2.5 F5:.5 D5:1 | Eb5:.5 G5:1 F5:.5 Eb5:1 D5:1 | A4:.5 F5:1.5 D5:.5 C5:1.5 | Db5:1.5 C5:.5 F5:1 G5:1 | A5:1 F#5 D5 E5 | F5:2.5 -:1.5 |';
    const Bm = 'G5:1.5 Eb5:.5 D5:1 C5:1 | D5:2 -:.5 C5:.5 D5 Eb5 | F5:1.5 D5:.5 C5:1 A4:1 | D5:3 -:1 | F5:1.5 Db5:.5 C5:1 Bb4:1 | C5:2 -:.5 Bb4:.5 C5 Db5 | Eb5:1.5 C5:.5 Bb4:1 G4:1 | Bb4:1 D5 E5 G5 |';
    const A3 = a + 'Db5:1.5 C5:.5 F5:1 Bb5:1 | A5:1.5 E5:.5 F#5:1 Eb5:1 | D5:1.5 Bb4:.5 G4:2 |';
    const T = mel(A1 + A2 + Bm + A3, M), sec = (s) => only(T, M, s);
    const fills = mel('-:3 F4:.5 G4:.5 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:2.5 C5:.5 D5 F5 |', M, { v: 0.46 }).slice(2);
    const vf = mel('-:3 F5:.5 D5:.5 | C5:.5 Db5:.5 -:3 | -:4 | -:2 Eb5:.5 G5 Ab5 C6 | -:4 |', M, { v: 0.42, at: 76 });
    return {
      name: 'เลานจ์กำมะหยี่', bpm: 76, meter: M, lufs: -18, swing: 0.62, room: { rt: 1.7, pre: 0.018, hi: 0.34, wet: 0.24 }, lead: [T], H,
      tracks: [
        { i: 'piano', n: sec([[1, 9], [17, 25]]), lu: 0, pan: -0.1, send: 0.3, leg: 1.15, hum: 0.014, late: 0.012 },
        { i: 'vibes', n: sec([[9, 17], [25, 33]]), lu: 0, pan: 0.18, send: 0.36, leg: 1.1, hum: 0.014, late: 0.012 },
        { i: 'piano', n: fills, lu: -4, pan: -0.1, send: 0.3, leg: 1.1, hum: 0.012 },
        { i: 'vibes', n: vf, lu: -5, pan: 0.18, send: 0.4, hum: 0.012 },
        { i: 'piano', n: comp(H, ['0:1.7 2.5:1.3<', '0:1.4 1.5:0.4< 2:1.8', '0:2.4 3:0.9<', '0.5:1.3 2:1.6<'], { n: 4, lo: 50, hi: 67, lead: T, v: 0.36 }), lu: -7.5, pan: -0.18, send: 0.26, roll: 0.012, hum: 0.012, o: { bright: 0.8 } },
        { i: 'upright', n: bass(H, ['R:2 5:1.5 A:.5', 'R:1.5 A:.5 R:1.5 A:.5', 'R:2 5:2', 'R:1.5 A:.5 R:1.5 A:.5'], { base: 29, v: 0.6 }), lu: -5, pan: 0.04, send: 0.1, hum: 0.01 },
        { i: 'pad', n: only(pad(H, { n: 4, lo: 55, hi: 72, lead: T, v: 0.4 }), M, [[17, 33]]), lu: -12, pan: 0, send: 0.4, env: [[17, -4], [19, 0], [31, 0], [33, -3]] },
        { i: 'swirl', n: drum(32, M, ['xxxx'], { v: 0.4, d: 0.8 }), lu: -21, pan: 0.12, send: 0.16 },
        { i: 'brush', n: drum(32, M, ['o.xoo.xo', 'o.xo..xo'], { v: 0.5 }), lu: -19, pan: 0.15, send: 0.18, hum: 0.006 },
        { i: 'hat', n: drum(32, M, ['.x.x'], { v: 0.4 }), lu: -27, pan: -0.2, send: 0.1 },
      ],
    };
  },

  // ═══ ปราสาทชั้น 3 ดาดฟ้าใต้แสงดาว — โนกเทิร์น ฮาร์ป เซเลสตา ฟลุต ประสานเสียง ═══
  castle3() {
    const M = 4, A = 'Ebmaj9 | Cm9 | Abmaj9 | Bb9sus4 | Gm7 | Cm9 |', H = prog(A + 'Fm9 | Bb9sus4 |' + 'Abmaj9 | Bb/Ab | Gm7 | Cm7 | Fm9 | Abm6 | Ebmaj9/G | Bb9sus4 |' + A + 'Fm9 Bb9sus4 | Ebmaj9 |', M);
    const a = 'G5:2 F5:1 Bb4:1 | Eb5:3 D5:1 | C5:1 G5:2 F5:1 | F5:3 -:1 | Bb5:2 F5:1 D5:1 | G5:2 Eb5:1 D5:1 |';
    const T = mel(a + 'C5:1 Eb5 G5 Ab5 | F5:4 |' + 'Eb5:1 G5 C6:2 | D6:1.5 C6:.5 Bb5:2 | D5:1 F5 Bb5:2 | C6:1.5 Bb5:.5 G5:2 | Ab5:1.5 G5:.5 F5:1 C5:1 | Eb5:2 F5:1 Ab5:1 | G5:3 F5:1 | F5:2 Eb5:1 F5:1 |' + a + 'C5:1 Eb5 F5 C5 | Eb5:4 |', M), sec = (s) => only(T, M, s);
    const desc = mel('-:2 Bb5:1 D6:1 | C6:2 G5:2 | -:4 | -:1 Ab5:.5 Bb5:.5 C6:2 | D6:4 | Eb6:2 D6:1 C6:1 | C6:2 Ab5:2 | G5:1 Bb5 D6:2 |', M, { v: 0.46, at: 64 });
    const stars = mel('-:4 | -:3 G6:.5 D6 | -:4 | -:3 C6:.5 F6 | -:4 | -:3.5 Bb6:.5 | -:4 | -:2 F6:.5 C6 Ab5 Eb5 | -:3 G6:1 | -:4 | -:3 F6:.5 D6 | -:4 | -:3.5 C7:.5 | -:4 | -:3 Bb6:.5 G6 | -:2 C6:.5 Eb6 F6 Ab6 | Bb6:1 -:3 | -:4 | -:3 Eb6:.5 G6 | -:4 | -:4 | -:3 G6:.5 Bb6 | -:4 | -:1 F6:.5 G6 Bb6:1 -:1 |', M, { v: 0.42 });
    const cel = mel('Ab3:4 | Ab3:2 D4:2 | G3:3 Bb3:1 | C4:2 Bb3:1 G3:1 | F3:4 | Ab3:2 Cb4:2 | G3:3 Bb3:1 | Bb3:2 Ab3:2 |'.replace('Cb4', 'B3'), M, { v: 0.5, at: 32 });
    return {
      name: 'ดาดฟ้าดาวพร่างพราว', bpm: 64, meter: M, lufs: -18, room: { rt: 3.3, pre: 0.035, hi: 0.42, wet: 0.42 }, rub: [4, 0.022], lead: [T, desc, cel], H,
      tracks: [
        { i: 'flute', n: sec([[1, 9]]), lu: 0, pan: -0.1, send: 0.5, leg: 0.98 },
        { i: 'piano', n: sec([[9, 17]]), lu: 0, pan: 0.05, send: 0.42, leg: 1.3, hum: 0.012 },
        { i: 'celesta', n: vel(octave(sec([[9, 17]]), 1), -0.15), lu: -9, pan: 0.2, send: 0.5, late: 0.01 },
        { i: 'strings', n: sec([[17, 25]]), lu: 0, pan: -0.12, send: 0.46, o: { n: 7, att: 0.14, vib: 11, wide: 0.6 } },
        { i: 'flute', n: desc, lu: -5, pan: 0.25, send: 0.52, leg: 0.98 },
        { i: 'cello', n: cel, lu: -7, pan: 0.25, send: 0.42 },
        { i: 'harp', n: arp(H, ['0 1 2 3 4 5 4 3', '0 1 3 4 5 4 3 2', '0 1 2 4 5 6 5 4', '0 1 3 5 4 3 2 3'], { base: 39, lead: T, v: 0.42, ring: 2.2, top: 86 }), lu: -5.5, pan: 0.22, send: 0.44, hum: 0.014 },
        { i: 'pad', n: pad(H, { n: 4, lo: 55, hi: 73, lead: T, v: 0.42 }), lu: -9, pan: 0, send: 0.45, leg: 1.03 },
        { i: 'choir', n: only(pad(H, { n: 3, lo: 58, hi: 74, lead: T, v: 0.4 }), M, [[9, 25]]), lu: -12, pan: 0, send: 0.6, env: [[9, -4], [13, 0], [25, -1]] },
        { i: 'subbass', n: bass(H, ['R:4'], { base: 32, v: 0.5 }), lu: -9.5, pan: 0, send: 0.05, leg: 1.0 },
        { i: 'glock', n: stars, lu: -12, pan: -0.4, send: 0.65 },
        { i: 'rise', n: [{ t: 28, d: 4, m: [60], v: 0.5 }, { t: 60, d: 4, m: [60], v: 0.5 }], lu: -27.5, pan: 0, send: 0.5 },
      ],
    };
  },

  // ═══ ร้านค้า — มาริมบา อูคูเลเล ดีดนิ้ว คลาริเน็ต ═══
  shop() {
    const M = 4, A = 'C6 | A7 | Dm7 | G7 | Em7 | A7 | Dm7 G7 | C6 |', H = prog(A + A + 'F6 | F#dim7 | C/G | A7 | Dm7 | Fm6 | C/E | D7 G7 |' + A, M);
    const a = 'E5:.5 G5 - A5 G5:1 E5:1 | C#5:.5 E5 - G5 E5:1 -:1 | D5:.5 F5 - A5 F5:1 D5:1 | B4:.5 D5 - F5 D5:1 -:1 | E5:.5 G5 B5:1 A5:.5 G5 E5:1 | C#5:.5 E5 G5:1 E5:2 | F5:.5 E5 D5 A4 B4:1 D5:1 |';
    const b = 'A5:1.5 G5:.5 F5:1 C5:1 | A5:1.5 G5:.5 F#5:1 C5:1 | G5:1.5 F5:.5 E5:1 C5:1 | E5:1 C#5 A4:2 | F5:1.5 E5:.5 D5:1 A4:1 | F5:1.5 Eb5:.5 D5:1 Ab4:1 | E5:1 G5 C6 A5 | A5:.5 F#5 D5:1 B4:.5 D5 F5:1 |';
    const T = mel(a + 'C5:1 -:1 G4:.5 A4 C5 D5 |' + a + 'C5:1 -:1 C5:.5 D5 E5 G5 |' + b + a + 'C5:1 -:1 G4:.5 A4 C5 D5 |', M), sec = (s) => only(T, M, s);
    const ans = mel('-:4 | -:3 C#6:.5 E6 | -:4 | -:3 B5:.5 D6 | -:4 | -:3 A5:.5 C#6 | -:4 | -:4 |', M, { v: 0.5 });
    return {
      name: 'ร้านเหมียวพุงอิ่ม', bpm: 116, meter: M, lufs: -17, swing: 0.57, room: { rt: 1.0, pre: 0.01, hi: 0.45, wet: 0.17 }, lead: [T], H,
      tracks: [
        { i: 'marimba', n: sec([[1, 17], [25, 33]]), lu: 0, pan: -0.12, send: 0.24, hum: 0.006 },
        { i: 'clar', n: vel(sec([[9, 17], [25, 33]]), -0.06), lu: -4.5, pan: 0.2, send: 0.26, leg: 0.86 },
        { i: 'flute', n: sec([[17, 25]]), lu: 0, pan: 0.1, send: 0.32, leg: 0.92 },
        { i: 'glock', n: [...shift(ans, 32), ...shift(ans, 96)], lu: -9, pan: -0.35, send: 0.4 },
        { i: 'uke', n: comp(H, ['0.5:0.35 1.5:0.35 2.5:0.35 3.5:0.35<', '0.5:0.35 1.5:0.35 2.5:0.35 3:0.3< 3.5:0.35'], { n: 4, lo: 60, hi: 76, lead: T, v: 0.44 }), lu: -7.5, pan: 0.32, send: 0.18, roll: 0.009, hum: 0.005 },
        { i: 'pizz', n: arp(H, ['. 2 . 3 . 4 . 3', '. 3 . 2 . 4 . 2'], { base: 48, lead: T, v: 0.4, ring: 0.3, top: 78 }), lu: -12, pan: -0.35, send: 0.26 },
        { i: 'upright', n: bass(H, ['R:1 -:.5 5:.5 R:1 5:1', 'R:1 -:.5 5:.5 R:1 A:1'], { base: 31, v: 0.62 }), lu: -4.5, pan: 0, send: 0.06, leg: 0.82, hum: 0.005 },
        { i: 'pad', n: only(pad(H, { n: 3, lo: 57, hi: 71, lead: T, v: 0.38 }), M, [[17, 25]]), lu: -12, pan: 0, send: 0.3 },
        { i: 'snap', n: drum(32, M, ['.x.x'], { v: 0.55 }), lu: -14, pan: 0.18, send: 0.26, hum: 0.004 },
        { i: 'kick', n: drum(32, M, ['x...xo..', 'x..ox...'], { v: 0.55 }), lu: -11, pan: 0, send: 0.05 },
        { i: 'shaker', n: drum(32, M, ['xoxoxoxo'], { v: 0.4 }), lu: -21, pan: -0.28, send: 0.12, hum: 0.004 },
        { i: 'block', n: drum(32, M, ['........', '......x.', '........', '....x.x.'], { v: 0.5, m: 86 }), lu: -20, pan: 0.4, send: 0.3 },
      ],
    };
  },

  // ═══ ตู้กาช่า — กล่องดนตรี เซเลสตา ลุ้นระยิบระยับ ═══
  gacha() {
    const M = 4, A = 'Gmaj7 | A/G | Gmaj7 | A/G | Cmaj7 | D |', B = 'Em7 | Bm7 | C6 | G/B | Am7 | Bm7 | Cmaj9 | D7sus4 D7 |', H = prog(A + 'Bm7 | Em7 D7sus4 |' + 'Gmaj7 | A/G | Gmaj7 | A/G | Cmaj7 | D7 | G6 | G6 |' + B + 'Gmaj7 | A/G | Gmaj7 | A/G | Cmaj7 | D7 | G6 | G6 D7sus4 |', M);
    const a = 'D5:.5 G5 B5 D6 - B5 A5 G5 | E5:.5 A5 C#6 E6 - C#6 B5 A5 | D5:.5 G5 B5 D6 - B5 D6 G6 | F#6:1 E6 C#6:2 |';
    const a1 = a + 'B5:.5 G5 E5 G5 B5:1 A5:1 | A5:.5 F#5 D5 F#5 A5:1 D6:1 | D6:.5 B5 F#5 B5 D6:1 C#6:1 | B5:1.5 A5:.5 G5:1 A5:1 |';
    const a2 = a + 'E6:1 D6:.5 B5 G5:1 B5:1 | C6:1 A5:.5 F#5 D5:1 F#5:1 | G5:.5 B5 D6 E6 D6:1 B5:1 | G5:2 -:2 |';
    const b = 'G5:1.5 F#5:.5 E5:1 B4:1 | D5:1.5 E5:.5 F#5:2 | E5:1.5 D5:.5 C5:1 G4:1 | B4:1.5 C5:.5 D5:2 | C5:1 D5:.5 E5 G5:1 E5:1 | D5:1 E5:.5 F#5 A5:1 F#5:1 | E5:1 G5:.5 B5 D6:1 B5:1 | C6:2 A5:1 F#5:1 |';
    const T = mel(a1 + a2 + b + a2, M), sec = (s) => only(T, M, s);
    return {
      name: 'ลูกแก้วมหาสนุก', bpm: 120, meter: M, lufs: -17, room: { rt: 1.7, pre: 0.015, hi: 0.5, wet: 0.24 }, lead: [T], H,
      tracks: [
        { i: 'box', n: sec([[1, 17], [25, 33]]), lu: 0, pan: -0.08, send: 0.34, hum: 0.004 },
        { i: 'celesta', n: vel(sec([[9, 17], [25, 33]]), -0.05), lu: -4, pan: 0.2, send: 0.36, late: 0.006 },
        { i: 'flute', n: sec([[17, 25]]), lu: 0, pan: 0.08, send: 0.38, leg: 0.95 },
        { i: 'box', n: only(arp(H, ['. . 4 5 . . 6 5', '. . 5 4 . . 5 6'], { base: 55, top: 93, lead: T, v: 0.4 }), M, [[17, 25]]), lu: -8, pan: -0.3, send: 0.42 },
        { i: 'harp', n: arp(H, ['0 2 3 4 3 4 5 4', '0 2 3 5 4 3 4 2'], { base: 43, lead: T, v: 0.42, ring: 0.9 }), lu: -7.5, pan: 0.3, send: 0.3, hum: 0.006 },
        { i: 'pad', n: pad(H, { n: 4, lo: 57, hi: 74, lead: T, v: 0.42 }), lu: -10.5, pan: 0, send: 0.38, env: [[1, -2], [9, 0], [33, 0]] },
        { i: 'upright', n: bass(H, ['R:1.5 R:.5 5:1 R:1', 'R:1.5 R:.5 5:1 A:1'], { base: 31, v: 0.58 }), lu: -5.5, pan: 0, send: 0.07, leg: 0.85 },
        { i: 'kick', n: only(drum(32, M, ['x..x.x..'], { v: 0.55 }), M, [[5, 17], [21, 33]]), lu: -11, pan: 0, send: 0.05 },
        { i: 'snap', n: only(drum(32, M, ['.x.x'], { v: 0.5 }), M, [[5, 17], [21, 33]]), lu: -15, pan: 0.15, send: 0.3 },
        { i: 'shaker', n: drum(32, M, ['oXooXoXo'.toLowerCase().replace(/x/g, 'x')], { v: 0.4 }), lu: -21, pan: -0.3, send: 0.15 },
        { i: 'tri', n: drum(32, M, ['x.......', '........', '....x...', '........'], { v: 0.4 }), lu: -22, pan: 0.42, send: 0.5 },
        { i: 'glock', n: mel('-:2 D6:.5 G6 B6 D7 | -:4 |', M, { v: 0.45, at: 60 }).concat(mel('-:2 D6:.5 G6 A6 D7 |', M, { v: 0.45, at: 124 })), lu: -9, pan: -0.35, send: 0.55 },
        { i: 'rise', n: [{ t: 28, d: 4, m: [60], v: 0.5 }, { t: 92, d: 4, m: [60], v: 0.6 }], lu: -20, pan: 0, send: 0.3 },
      ],
    };
  },

  // ═══ คลัง / แต่งตัว — บอสซาโนวา กีตาร์ไนลอน ฟลุต ไวบราโฟน ═══
  dress() {
    const M = 4, A = 'Dmaj9 | Bm9 | Em9 | A13 | F#m7 | B7b9 |', H = prog(A + 'Em9 | A13 |' + A + 'Em9 A13 | D69 |' + 'Gmaj7 | Gm6 | F#m7 | B7b9 | Em9 | A13 | Dmaj9 | Em9 A13 |' + A + 'Em9 A13 | D69 |', M);
    const a = '-:1 F#5:.5 A5:1 F#5:.5 E5:1 | D5:.5 E5:1 F#5:1.5 -:1 | -:1 G5:.5 B5:1 G5:.5 F#5:1 | E5:.5 F#5:1 G5:1.5 -:1 | -:1 A5:.5 C#6:1 A5:.5 E5:1 | D#5:.5 F#5:1 A5:1.5 C6:1 |';
    const e = 'B5:1.5 A5:.5 G5:.5 F#5 E5:1 | F#5:.5 E5:1 D5:2.5 |';
    const b = '-:.5 B5:1 A5:.5 F#5:1 D5:1 | -:.5 Bb5:1 A5:.5 G5:1 E5:1 | -:.5 A5:1 G#5:.5 E5:1 C#5:1 | D#5:1 F#5:.5 A5:1 C6:1.5 | B5:2 -:.5 G5:.5 F#5 G5 | F#5:2 -:.5 E5:.5 C#5 E5 | F#5:1.5 E5:.5 C#5:1 A4:1 | B4:1 D5 E5 G5 |';
    const T = mel(a + 'B5:1.5 A5:.5 G5:1 F#5:1 | E5:1 C#5:1 B4:2 |' + a + e + b + a + e, M), sec = (s) => only(T, M, s);
    return {
      name: 'ตู้เสื้อผ้าริมหน้าต่าง', bpm: 126, meter: M, lufs: -17.5, room: { rt: 1.3, pre: 0.014, hi: 0.4, wet: 0.2 }, lead: [T], H,
      tracks: [
        { i: 'flute', n: sec([[1, 17], [25, 33]]), lu: 0, pan: -0.08, send: 0.34, leg: 0.93, late: 0.008 },
        { i: 'vibes', n: sec([[17, 25]]), lu: 0, pan: 0.15, send: 0.34, leg: 1.0 },
        { i: 'vibes', n: vel(sec([[9, 17], [25, 33]]), -0.12), lu: -7, pan: 0.25, send: 0.36, late: 0.01 },
        { i: 'nylon', n: comp(H, ['0:0.9 1.5:0.5 2.5:0.9<', '0.5:0.5 1.5:0.5< 3:0.8', '0:0.9 1.5:0.5 2.5:0.9<', '0.5:0.5 2:0.5< 3:0.8'], { n: 4, lo: 54, hi: 71, lead: T, v: 0.46 }), lu: -5.5, pan: 0.28, send: 0.2, roll: 0.007, hum: 0.006 },
        { i: 'upright', n: bass(H, ['R:1.5 5:.5 5:1.5 R:.5'], { base: 31, v: 0.56 }), lu: -5, pan: -0.03, send: 0.06, leg: 0.9 },
        { i: 'pad', n: only(pad(H, { n: 4, lo: 57, hi: 73, lead: T, v: 0.4 }), M, [[9, 33]]), lu: -12, pan: 0, send: 0.36, env: [[9, -3], [17, 0], [33, -1]] },
        { i: 'shaker', n: drum(32, M, ['xoxoxoxo'], { v: 0.42 }), lu: -19, pan: -0.3, send: 0.12, hum: 0.003 },
        { i: 'block', n: drum(32, M, ['x..x..x.', '..x..x..'], { v: 0.42, m: 77 }), lu: -19, pan: 0.36, send: 0.26 },
        { i: 'kick', n: drum(32, M, ['x..xx..x'], { v: 0.4 }), lu: -15, pan: 0, send: 0.04 },
        { i: 'brush', n: drum(32, M, ['..o...o.'], { v: 0.4 }), lu: -22, pan: 0.1, send: 0.16 },
      ],
    };
  },

  // ═══ โปรไฟล์ / จดหมาย / เพื่อน — เปียโนอบอุ่น เครื่องสาย กล่องดนตรี ═══
  letter() {
    const M = 4, A = 'Cadd9 | G/B | Am7 | Em7 | Fmaj7 | C/E |', H = prog(A + 'Dm7 | Gsus4 G |' + 'Am7 | Em7 | Fmaj7 | C/E | Dm7 | Fm6 | C/G | Gsus4 G7 |' + A + 'Dm7 G9sus4 | Cadd9 |', M);
    const a = 'E5:1.5 G5:.5 C5:1 D5:1 | D5:2 -:.5 B4:.5 C5 D5 | C5:1.5 E5:.5 A4:1 B4:1 | B4:2 -:.5 G4:.5 A4 B4 | A4:1 C5 E5:1.5 D5:.5 | C5:1 E5 G5:2 |';
    const b = 'C5:1 E5 A5:1.5 G5:.5 | G5:1.5 E5:.5 B4:2 | A4:1 C5 F5:1.5 E5:.5 | E5:1.5 C5:.5 G4:2 | F5:1 A5 C6:1.5 A5:.5 | Ab5:2 F5:1 D5:1 | E5:2 G5:2 | D5:2 B4:1 D5:1 |';
    const T = mel(a + 'F5:1 E5:.5 D5 A5:1 F5:1 | G5:1.5 D5:.5 D5:1 B4:1 |' + b + a + 'F5:1 E5:.5 D5 C5:1 D5:1 | C5:3 -:1 |', M), sec = (s) => only(T, M, s);
    const cel = mel('A3:4 | G3:3 B3:1 | C4:3 A3:1 | G3:2 E3:2 | F3:2 A3:2 | Ab3:3 B3:1 | C4:4 | C4:2 B3:2 |', M, { v: 0.5, at: 32 });
    return {
      name: 'จดหมายถึงน้องเหมียว', bpm: 74, meter: M, lufs: -17.5, room: { rt: 2.0, pre: 0.02, hi: 0.38, wet: 0.27 }, rub: [4, 0.028], lead: [T, cel], H,
      tracks: [
        { i: 'piano', n: T, lu: 0, pan: 0.06, send: 0.34, leg: 1.2, hum: 0.01 },
        { i: 'piano', n: arp(H, ['0 1 2 3 4 3 2 3', '0 1 2 4 3 2 3 1'], { base: 36, lead: T, v: 0.36, ring: 1.5, top: 70 }), lu: -5.5, pan: -0.12, send: 0.28, hum: 0.01, o: { bright: 0.85 } },
        { i: 'box', n: vel(octave(sec([[17, 25]]), 1), -0.1), lu: -8, pan: -0.28, send: 0.48, late: 0.008 },
        { i: 'pad', n: pad(H, { n: 4, lo: 55, hi: 72, lead: T, v: 0.42 }), lu: -10.5, pan: 0, send: 0.4, env: [[1, -7], [7, -4], [9, 0], [25, 0]] },
        { i: 'cello', n: cel, lu: -5.5, pan: 0.25, send: 0.36 },
        { i: 'strings', n: mel('G5:4 | G5:2 B5:2 | C6:2 A5:2 | B5:2 G5:2 | A5:4 | G5:2 C6:2 | A5:2 G5:2 | G5:3 -:1 |', M, { v: 0.42, at: 64 }), lu: -8.5, pan: -0.25, send: 0.44, o: { att: 0.25 } },
        { i: 'upright', n: only(bass(H, ['R:2 5:2', 'R:4'], { base: 31, v: 0.45 }), M, [[9, 25]]), lu: -9.5, pan: 0, send: 0.08 },
      ],
    };
  },

  // ═══ แผนที่ / เลือกด่าน / เลือกโหมด — ออกผจญภัย ฮอร์น ฟลุต พิซซิกาโต ═══
  map() {
    const M = 4, A = 'G | C/G | G/B | D | Em | C | Am7 D7 | G |', H = prog(A + 'Em7 | D/F# | G | C6 | Am7 | C | Dsus4 | D7 |' + A, M);
    const a = 'D5:1.5 G5:.5 B5:1 A5:1 | G5:1.5 E5:.5 C5:1 E5:1 | D5:1 G5 B5 D6 | A5:3 -:.5 D5:.5 | B5:1.5 A5:.5 G5:1 F#5:1 | E5:1 G5 C6:2 | B5:.5 A5 G5:1 F#5:1 A5:1 | G5:3 -:1 |';
    const b = 'E5:1 G5:.5 B5 E6:1.5 D6:.5 | D6:1 A5 F#5:2 | D5:1 G5:.5 B5 D6:1.5 C6:.5 | C6:1 G5 E5:2 | C5:1 E5:.5 A5 C6:1.5 B5:.5 | A5:1 G5 E5 G5 | A5:3 G5:1 | F#5:1.5 E5:.5 F#5:1 A5:1 |';
    const T = mel(a + b + a, M), sec = (s) => only(T, M, s);
    const desc = mel('-:4 | -:2 C6:.5 D6 E6 G6 | -:4 | -:1 D6:.5 E6 F#6:1 -:1 | G6:2 -:2 | -:2 E6:1 G6:1 | -:4 | -:1 D6:.5 E6 G6:1 -:1 |', M, { v: 0.46, at: 64 });
    return {
      name: 'ลายแทงอุ้งเท้า', bpm: 108, meter: M, lufs: -17, room: { rt: 1.8, pre: 0.02, hi: 0.4, wet: 0.24 }, lead: [T, desc], H,
      tracks: [
        { i: 'flute', n: sec([[1, 9]]), lu: 0, pan: -0.1, send: 0.36, leg: 0.93 },
        { i: 'horn', n: octave(sec([[1, 9], [17, 25]]), -1), lu: -3.5, pan: 0.22, send: 0.4, leg: 0.95 },
        { i: 'strings', n: sec([[9, 25]]), lu: 0, pan: -0.15, send: 0.36, o: { n: 7, att: 0.07, vib: 10, wide: 0.6 } },
        { i: 'flute', n: desc, lu: -4, pan: 0.2, send: 0.42, leg: 0.92 },
        { i: 'pizz', n: arp(H, ['0 2 3 2 4 2 3 2', '0 3 2 3 4 3 2 3'], { base: 48, lead: T, v: 0.44, ring: 0.3, top: 76 }), lu: -7, pan: 0.32, send: 0.26, hum: 0.005 },
        { i: 'upright', n: bass(H, ['R:1 5:1 R:1 5:1', 'R:1 5:1 R:1 A:1'], { base: 31, v: 0.58 }), lu: -5.5, pan: 0, send: 0.1, leg: 0.75 },
        { i: 'pad', n: pad(H, { n: 4, lo: 55, hi: 72, lead: T, v: 0.42 }), lu: -10.5, pan: 0, send: 0.36, env: [[1, -4], [9, 0], [25, 0]] },
        { i: 'snare', n: drum(24, M, ['x..xx.x.', 'x..xx.xx'], { v: 0.4 }), lu: -20, pan: 0.1, send: 0.3, hum: 0.004 },
        { i: 'kick', n: drum(24, M, ['x.x.'], { v: 0.5 }), lu: -12, pan: 0, send: 0.12 },
        { i: 'glock', n: only(arp(H, ['. . . . 4 . . .', '. . . . . . 5 .'], { base: 62, top: 96, lead: T, v: 0.42 }), M, [[9, 25]]), lu: -13, pan: -0.38, send: 0.5 },
        { i: 'tamb', n: only(drum(24, M, ['.x.x'], { v: 0.4 }), M, [[17, 25]]), lu: -21, pan: -0.25, send: 0.2 },
      ],
    };
  },

  // ═══ รางวัล / ภารกิจ / อันดับ — สดใส ฉลองเบา ๆ ═══
  reward() {
    const M = 4, A = 'F | Bb/F | F/A | C7 | Dm7 | Bb | Gm7 C7 | F |', H = prog(A + A + 'Bbmaj7 | C/Bb | Am7 | Dm7 | Gm7 | C7 | F | C7sus4 C7 |' + A, M);
    const a = 'C5:.5 F5 A5:1 G5:.5 F5 A5:1 | Bb5:1 A5:.5 G5 F5:2 | C5:.5 F5 A5:1 C6:.5 A5 C6:1 | Bb5:1 G5 E5:2 | D5:.5 F5 A5:1 D6:.5 C6 A5:1 | Bb5:.5 A5 Bb5:1 D6:2 | D6:.5 C6 Bb5:1 A5:.5 G5 E5:1 | F5:3 -:1 |';
    const b = 'D6:1.5 C6:.5 Bb5:1 F5:1 | E5:1 G5 C6:2 | C6:1.5 Bb5:.5 A5:1 E5:1 | D5:1 F5 A5:2 | Bb5:1.5 A5:.5 G5:1 D5:1 | E5:1 G5 Bb5:2 | A5:1 C6 F6 C6 | Bb5:1 G5 E5 G5 |';
    const T = mel(a + a + b + a, M), sec = (s) => only(T, M, s);
    return {
      name: 'กล่องของขวัญดาวทอง', bpm: 118, meter: M, lufs: -17, room: { rt: 1.3, pre: 0.012, hi: 0.46, wet: 0.2 }, lead: [T], H,
      tracks: [
        { i: 'marimba', n: sec([[1, 17], [25, 33]]), lu: 0, pan: -0.1, send: 0.26, hum: 0.005 },
        { i: 'glock', n: vel(sec([[9, 17], [25, 33]]), -0.1), lu: -7, pan: 0.25, send: 0.4 },
        { i: 'strings', n: sec([[17, 25]]), lu: 0, pan: -0.12, send: 0.34, o: { n: 7, att: 0.07, wide: 0.6 } },
        { i: 'horn', n: vel(only(pad(H, { n: 2, lo: 53, hi: 65, lead: T, v: 0.45 }), M, [[17, 33]]), 0), lu: -10, pan: 0.25, send: 0.36 },
        { i: 'uke', n: comp(H, ['0:0.4 1:0.3 1.5:0.3< 2.5:0.3< 3:0.4', '0:0.4 1:0.3 1.5:0.3< 2.5:0.3< 3:0.3 3.5:0.3<'], { n: 4, lo: 60, hi: 76, lead: T, v: 0.46 }), lu: -7, pan: 0.32, send: 0.16, roll: 0.01, hum: 0.005 },
        { i: 'upright', n: bass(H, ['R:1.5 R:.5 5:1 R:1', 'R:1.5 R:.5 5:1 A:1'], { base: 29, v: 0.6 }), lu: -5, pan: 0, send: 0.06, leg: 0.8 },
        { i: 'pad', n: only(pad(H, { n: 3, lo: 57, hi: 72, lead: T, v: 0.4 }), M, [[9, 33]]), lu: -12.5, pan: 0, send: 0.3 },
        { i: 'pizz', n: arp(H, ['. . 3 . 4 . 3 .', '. . 4 . 3 . 5 .'], { base: 48, lead: T, v: 0.4, ring: 0.3 }), lu: -12, pan: -0.34, send: 0.26 },
        { i: 'kick', n: drum(32, M, ['x..xx...'], { v: 0.55 }), lu: -11, pan: 0, send: 0.05 },
        { i: 'snap', n: drum(32, M, ['.x.x'], { v: 0.55 }), lu: -14.5, pan: 0.14, send: 0.28 },
        { i: 'tamb', n: drum(32, M, ['..x...x.', '..x...xo'], { v: 0.4 }), lu: -21, pan: -0.28, send: 0.18 },
        { i: 'shaker', n: drum(32, M, ['xoxoxoxo'], { v: 0.36 }), lu: -23, pan: 0.3, send: 0.12 },
      ],
    };
  },

  // ═══ พรติดตัว — เวทมนตร์ใส ๆ ประสานเสียง เซเลสตา ฮาร์ป ═══
  bless() {
    const M = 3, A = 'Amaj9 | F#m9 | Dmaj9 | E9sus4 | C#m7 | F#m9 | Bm9 | E9sus4 |', H = prog(A + A + 'Dmaj9 | Dm6 | C#m7 | F#m7 | Fmaj7 | G6 | Aadd9 | E9sus4 |' + A, M);
    const a = 'E5:1 A5 C#6 | B5:2 A5:1 | F#5:1 A5 C#6 | B5:3 | G#5:1 B5 E6 | C#6:2 A5:1 | D6:1 C#6 B5 | A5:1 B5:2 |';
    const c = 'C#5:3 | A4:2 C#5:1 | F#5:3 | E5:3 | E5:2 B4:1 | A4:2 C#5:1 | D5:2 F#5:1 | E5:3 |', b = 'F#5:2 E5:1 | F5:2 D5:1 | E5:2 B4:1 | C#5:3 | C5:1 E5 A5 | D5:1 G5 B5 | C#6:3 | B5:2 A5:1 |';
    const T = mel(a + c + b + a, M), sec = (s) => only(T, M, s);
    return {
      name: 'พรจากดวงดาว', bpm: 74, meter: M, lufs: -18, room: { rt: 3.4, pre: 0.035, hi: 0.45, wet: 0.42 }, rub: [4, 0.025], lead: [T], H,
      tracks: [
        { i: 'celesta', n: sec([[1, 9], [25, 33]]), lu: 0, pan: -0.08, send: 0.5, hum: 0.008 },
        { i: 'flute', n: vel(sec([[25, 33]]), -0.1), lu: -5, pan: 0.18, send: 0.5, leg: 0.98 },
        { i: 'choir', n: sec([[9, 25]]), lu: 0, pan: 0, send: 0.55, o: { att: 0.18, n: 8 } },
        { i: 'celesta', n: only(arp(H, ['. 4 5 6 5 4', '. 5 4 6 5 6'], { base: 57, top: 96, lead: T, v: 0.38 }), M, [[9, 25]]), lu: -6.5, pan: 0.28, send: 0.55, hum: 0.008 },
        { i: 'harp', n: arp(H, ['0 1 2 3 4 3', '0 1 3 4 5 3', '0 1 2 4 5 6', '0 1 3 4 3 2'], { base: 40, lead: T, v: 0.42, ring: 2 }), lu: -5, pan: 0.25, send: 0.46, hum: 0.012 },
        { i: 'pad', n: pad(H, { n: 4, lo: 56, hi: 74, lead: T, v: 0.42 }), lu: -9, pan: 0, send: 0.46, leg: 1.03 },
        { i: 'subbass', n: bass(H, ['R:3'], { base: 33, v: 0.5 }), lu: -10, pan: 0, send: 0.05, leg: 1.0 },
        { i: 'glock', n: mel('-:3 | -:3 | -:3 | -:1.5 E6:.5 F#6 B6 | -:3 | -:3 | -:3 | -:1.5 F#6:.5 A6 B6 |', M, { v: 0.4 }).concat(mel('-:1 E6:.5 A6 C#7:1 |', M, { v: 0.42, at: 66 })), lu: -11, pan: -0.38, send: 0.6 },
        { i: 'rise', n: [{ t: 69, d: 3, m: [60], v: 0.5 }], lu: -26, pan: 0, send: 0.5 },
      ],
    };
  },

  // ═══ ร้านดูแลเหมียว — วอลตซ์แม่มดใจดี คลาริเน็ต เซเลสตา ═══
  care() {
    const M = 3, A = 'Em | Em | Am6 | Am6 | B7 | B7b9 | Em | B7 | Em | Em/G | C7 | C7 | F#m7b5 | B7b9 | Em6 | Em |', H = prog(A + 'G | Bm7 | C | G/B | Am7 | D7 | Gmaj7 | B7 | Em7 | Em/D | C6 | Cm6 | G/D | D#dim7 | Em | B7 |' + A, M);
    const a = 'B4:1 E5 F#5 | G5:2 F#5:1 | E5:1 C5 A4 | F#5:2 E5:1 | D#5:1 F#5 A5 | C6:2 B5:1 | G5:1 F#5 E5 | B4:3 | B4:1 E5 F#5 | G5:2 A5:1 | Bb5:2 A5:1 | G5:1 E5 C5 | E5:1 A5 C6 | B5:1 A5 F#5 | E5:3 | -:3 |';
    const b = 'D5:1 G5 B5 | A5:2 F#5:1 | G5:1 E5 C5 | D5:3 | C5:1 E5 A5 | C6:2 A5:1 | B5:3 | D#6:1 B5 A5 | G5:2 B5:1 | E6:2 B5:1 | C6:1 B5 A5 | G5:2 Eb5:1 | D5:1 G5 B5 | A5:2 F#5:1 | G5:2 E5:1 | F#5:2 D#5:1 |';
    const T = mel(a + b + a, M), sec = (s) => only(T, M, s);
    return {
      name: 'หม้อปรุงยาแสนกล', bpm: 132, meter: M, lufs: -17.5, room: { rt: 1.8, pre: 0.018, hi: 0.42, wet: 0.26 }, rub: [8, 0.02], lead: [T], H,
      tracks: [
        { i: 'clar', n: sec([[1, 17], [33, 49]]), lu: 0, pan: -0.1, send: 0.34, leg: 0.9 },
        { i: 'celesta', n: sec([[17, 33]]), lu: 0, pan: 0.05, send: 0.42 },
        { i: 'flute', n: vel(sec([[25, 33]]), -0.08), lu: -4, pan: 0.2, send: 0.4 },
        { i: 'celesta', n: vel(octave(sec([[33, 49]]), 1), -0.1), lu: -6, pan: 0.28, send: 0.46 },
        { i: 'pizz', n: comp(H, ['1:0.4 2:0.4<'], { n: 3, lo: 55, hi: 70, lead: T, v: 0.5 }), lu: -5.5, pan: 0.25, send: 0.28, hum: 0.006 },
        { i: 'upright', n: bass(H, ['R:3', '5:3', 'R:3', 'R:2 A:1'], { base: 28, v: 0.6 }), lu: -5, pan: -0.05, send: 0.1, leg: 0.7 },
        { i: 'pad', n: only(pad(H, { n: 4, lo: 55, hi: 72, lead: T, v: 0.4 }), M, [[9, 49]]), lu: -11, pan: 0, send: 0.4, env: [[9, -4], [17, 0], [49, 0]] },
        { i: 'harp', n: only(arp(H, ['0 2 3 4 5 4', '0 2 3 5 4 3'], { base: 43, lead: T, v: 0.42, ring: 0.9 }), M, [[17, 33]]), lu: -7, pan: 0.32, send: 0.36 },
        { i: 'marimba', n: mel('-:1 E4 B3 | E3:1 -:2 |', M, { v: 0.5, at: 42 }).concat(mel('-:1 E4 B3 | E3:1 -:2 |', M, { v: 0.5, at: 138 })), lu: -7, pan: -0.3, send: 0.34 },
        { i: 'block', n: drum(48, M, ['..x', '...', '.x.', '...'], { v: 0.42, m: 80 }), lu: -20, pan: 0.4, send: 0.36 },
        { i: 'tri', n: drum(48, M, ['x..', '...', '...', '...'], { v: 0.4 }), lu: -24, pan: -0.4, send: 0.5 },
        { i: 'glock', n: mel('-:1 B6:.5 G6 E6 B5 | -:3 |', M, { v: 0.42, at: 42 }).concat(mel('-:1 B6:.5 G6 E6 B5 | -:3 |', M, { v: 0.42, at: 138 })), lu: -10, pan: 0.38, send: 0.55 },
      ],
    };
  },

  // ═══ ร้านอาหาร / ลานคาเฟ่ — วอลตซ์หีบเพลงริมถนน ═══
  food() {
    const M = 3, A = 'G | G#dim7 | Am7 | D7 | G | Em7 | A7 | D7 | G | G7/B | C | C#dim7 | G/D | E7 | Am7:1 D7:2 | G |', H = prog(A + 'C | C6 | G/B | G | D7 | D7 | G6 | G7 | C | Cm6 | G/B | E7 | A7 | A7 | D7sus4 | D7 |' + A, M);
    const a = 'B5:1 A5:.5 B5 D6:1 | B5:1 G#5 F5 | E5:1 A5:.5 B5 C6:1 | A5:1 F#5 D5 | D5:1 G5:.5 A5 B5:1 | G5:1 E5 B4 | C#5:1 E5:.5 G5 A5:1 | F#5:1 A5 C6 | B5:1 A5:.5 B5 D6:1 | D6:1 B5 F5 | E5:1 G5:.5 C6 E6:1 | E6:1 C#6 Bb5 | B5:2 A5:1 | G#5:1 B5 D6 | C6:1 A5 F#5 | G5:2 -:1 |';
    const b = 'G5:2 E5:1 | C5:1 E5 G5 | D5:2 B4:1 | G4:1 B4 D5 | F#5:2 A5:1 | C6:1 A5 F#5 | B5:3 | F5:1 G5 B5 | C6:2 G5:1 | Eb5:1 G5 A5 | D6:2 B5:1 | G#5:1 B5 E6 | C#6:2 A5:1 | G5:1 E5 C#5 | D5:1 G5 A5 | C6:1 A5 F#5 |';
    const T = mel(a + b + a, M), sec = (s) => only(T, M, s);
    return {
      name: 'คาเฟ่ปลาทองยามบ่าย', bpm: 138, meter: M, lufs: -17.5, room: { rt: 1.2, pre: 0.012, hi: 0.4, wet: 0.18 }, rub: [8, 0.016], lead: [T], H,
      tracks: [
        { i: 'accord', n: sec([[1, 17], [33, 49]]), lu: 0, pan: -0.12, send: 0.26, leg: 0.92 },
        { i: 'clar', n: sec([[17, 33]]), lu: 0, pan: 0.1, send: 0.3, leg: 0.93 },
        { i: 'clar', n: vel(only(pad(H, { n: 1, lo: 62, hi: 74, lead: T, v: 0.42 }), M, [[33, 49]]), 0), lu: -7, pan: 0.22, send: 0.3 },
        { i: 'nylon', n: comp(H, ['1:0.5 2:0.5<'], { n: 4, lo: 55, hi: 71, lead: T, v: 0.48 }), lu: -5.5, pan: 0.3, send: 0.18, roll: 0.008, hum: 0.006 },
        { i: 'upright', n: bass(H, ['R:3', '5:3', 'R:3', 'R:2 A:1'], { base: 31, v: 0.6 }), lu: -4.5, pan: 0, send: 0.07, leg: 0.72 },
        { i: 'accord', n: only(pad(H, { n: 3, lo: 57, hi: 71, lead: T, v: 0.36 }), M, [[17, 33]]), lu: -10, pan: -0.25, send: 0.26 },
        { i: 'piano', n: only(comp(H, ['1:0.6 2:0.6<'], { n: 3, lo: 60, hi: 76, lead: T, v: 0.38 }), M, [[33, 49]]), lu: -11, pan: -0.3, send: 0.22 },
        { i: 'brush', n: drum(48, M, ['.xo', '.xo', '.xo', '.xx'], { v: 0.42 }), lu: -20, pan: 0.14, send: 0.14 },
        { i: 'glock', n: mel('-:1 D6 G6 | -:3 |', M, { v: 0.4, at: 45 }).concat(mel('-:1 D6 G6 |', M, { v: 0.4, at: 141 })), lu: -11, pan: 0.35, send: 0.4 },
      ],
    };
  },

  // ═══ ห้องเลี้ยงแมว — เพลงกล่อม เปียโนของเล่น กล่องดนตรี ═══
  nursery() {
    const M = 3, H = prog('F | F | Bb/F | F | Dm7 | Gm7 | C7sus4 | C7 | F | F/A | Bb | Bbm6 | F/C | C7 | Fadd9 | F |' + 'Bb | C/Bb | Am7 | Dm7 | Gm7 | C7 | F | F7 | Bb | Bdim7 | F/C | D7 | Gm7 | C7 | F6 | C7sus4 |', M);
    const T = mel('A5:1.5 G5:.5 F5:1 | C5:3 | D5:1.5 F5:.5 D5:1 | C5:3 | F5:1.5 G5:.5 A5:1 | Bb5:2 G5:1 | C5:1 F5 G5 | G5:3 | A5:1.5 G5:.5 F5:1 | C6:3 | D6:1.5 C6:.5 Bb5:1 | G5:2 F5:1 | A5:1.5 C6:.5 A5:1 | G5:1 E5 G5 | F5:3 | -:3 |'
      + 'F5:1 D5 F5 | G5:2 E5:1 | E5:1 C5 E5 | F5:3 | D5:1 Bb4 D5 | E5:2 G5:1 | A5:3 | C6:1 A5 Eb5 | D5:1 F5 Bb5 | Ab5:2 F5:1 | C6:2 A5:1 | F#5:2 A5:1 | Bb5:1.5 A5:.5 G5:1 | E5:1 G5 Bb5 | A5:3 | G5:3 |', M), sec = (s) => only(T, M, s);
    return {
      name: 'กล่อมเจ้าก้อนขน', bpm: 80, meter: M, lufs: -18.5, room: { rt: 1.8, pre: 0.02, hi: 0.36, wet: 0.28 }, rub: [4, 0.028], lead: [T], H,
      tracks: [
        { i: 'box', n: sec([[1, 17]]), lu: 0, pan: -0.06, send: 0.38, hum: 0.007 },
        { i: 'piano', n: sec([[17, 33]]), lu: 0, pan: 0.05, send: 0.34, leg: 1.2, hum: 0.01 },
        { i: 'toy', n: vel(sec([[9, 17]]), -0.1), lu: -8, pan: 0.25, send: 0.36, late: 0.008 },
        { i: 'nylon', n: arp(H, ['0 1 2 3 4 3', '0 1 3 2 4 2'], { base: 41, lead: T, v: 0.4, ring: 1.3, top: 74 }), lu: -5.5, pan: 0.22, send: 0.28, hum: 0.01 },
        { i: 'pad', n: pad(H, { n: 4, lo: 55, hi: 71, lead: T, v: 0.4 }), lu: -10, pan: 0, send: 0.4, env: [[1, -4], [9, -1], [17, 0], [33, -2]] },
        { i: 'subbass', n: bass(H, ['R:3'], { base: 34, v: 0.45 }), lu: -11, pan: 0, send: 0.04 },
        { i: 'box', n: only(arp(H, ['. . . 5 . .', '. . . . 5 .', '. . . 6 . .', '. . . . 4 .'], { base: 55, top: 93, lead: T, v: 0.38 }), M, [[17, 33]]), lu: -8.5, pan: -0.3, send: 0.5 },
        { i: 'glock', n: mel('-:1 C6:.5 F6 A6 C7 |', M, { v: 0.36, at: 45 }), lu: -10, pan: -0.35, send: 0.55 },
      ],
    };
  },

  // ═══ ล่องเรือ — บาร์คาโรล 6/8 กีตาร์ คลาริเน็ต คลื่นไหว ═══
  boat() {
    const M = 6, A = 'A | E/G# | F#m7 | C#m7 | D | A/C# |', H = prog(A + 'Bm7 | E7 |' + A + 'Bm7 E7 | A6 |' + 'F#m7 | C#m7 | Dmaj7 | A/C# | Bm7 | C#m7 | D6 | E7sus4 E7 |' + A + 'Bm7 E7 | A6 |', M);
    const a = 'C#5:2 E5:1 A5:3 | G#5:2 F#5:1 E5:3 | A4:2 C#5:1 F#5:3 | E5:2 C#5:1 G#4:3 | F#5:2 E5:1 D5:2 F#5:1 |', e = 'E5:3 C#6:3 | B5:2 A5:1 G#5:2 B5:1 | A5:5 -:1 |';
    const b = 'C#6:3 A5:2 F#5:1 | B5:3 G#5:3 | A5:3 F#5:2 D5:1 | E5:6 | D5:2 F#5:1 B5:3 | E5:2 G#5:1 C#6:3 | D6:3 C#6:2 B5:1 | B5:3 G#5:3 |';
    const T = mel(a + 'E5:3 A5:3 | D5:2 F#5:1 A5:2 G#5:1 | B5:3 G#5:3 |' + a + e + b + a + e, M), sec = (s) => only(T, M, s);
    return {
      name: 'ล่องเรือชมแสงดาว', bpm: 156, meter: M, lufs: -17.5, room: { rt: 2.0, pre: 0.02, hi: 0.4, wet: 0.26 }, rub: [4, 0.03], lead: [T], H,
      tracks: [
        { i: 'clar', n: sec([[1, 9], [25, 33]]), lu: 0, pan: -0.1, send: 0.34, leg: 0.96 },
        { i: 'flute', n: sec([[9, 17]]), lu: 0, pan: -0.08, send: 0.38, leg: 0.96 },
        { i: 'strings', n: sec([[17, 25]]), lu: 0, pan: -0.12, send: 0.4, o: { n: 7, att: 0.12, vib: 11, wide: 0.6 } },
        { i: 'accord', n: vel(sec([[25, 33]]), -0.1), lu: -6, pan: 0.2, send: 0.32 },
        { i: 'nylon', n: arp(H, ['0 1 2 3 2 1', '0 1 3 4 3 2', '0 1 2 4 3 2', '0 1 3 2 3 1'], { base: 40, step: 1, lead: T, v: 0.46, ring: 2.6, top: 76 }), lu: -4, pan: 0.24, send: 0.26, hum: 0.012 },
        { i: 'pad', n: pad(H, { n: 4, lo: 55, hi: 72, lead: T, v: 0.4 }), lu: -10, pan: 0, send: 0.4, env: [[1, -4], [9, -1], [17, 0], [33, -1]] },
        { i: 'upright', n: bass(H, ['R:3 5:3', 'R:3 R:3'], { base: 28, v: 0.52 }), lu: -7, pan: 0, send: 0.1, leg: 0.9 },
        { i: 'celesta', n: arp(H, ['. . . 5 . .', '. . . . . .', '. . . . 5 .', '. . . . . .'], { base: 57, top: 93, step: 1, lead: T, v: 0.38 }), lu: -11, pan: -0.34, send: 0.5 },
        { i: 'swirl', n: drum(32, M, ['x..x..'], { v: 0.4, d: 2.8 }), lu: -23, pan: 0.2, send: 0.3 },
      ],
    };
  },

  // ═══ มินิเกม จ๊ะเอ๋เจ้าเหมียว — ย่องเบา ๆ (พิซซิคาโต คลาริเน็ต) แล้ว "จ๊ะ-เอ๋!" (ระฆัง) · ท่อนกลางเจอตัวแล้ววิ่งเล่นกัน ═══
  peek() {
    const M = 4, A = 'Dm6 | A7/C# | Dm/C | G7/B | Bbmaj7 | F/A | ', H = prog(A + 'Gm7 | A7 |' + A + 'Gm7 C7 | F6 |' + 'Bbmaj7 | C7 | Am7 | Dm7 | Gm7 | C7 | F6 | A7 |' + A + 'Gm7 C7 | F6 |', M);
    const a = 'A4:.5 - D5 - F5 E5 D5 - | C#5:.5 - E5 - G5:1 -:1 | F5:.5 - A5 - D6 C6 A5 - | B5:.5 - G5 - F5:1 -:1 | D5:.5 F5 Bb5 A5 F5:1 D5:1 | C5:.5 F5 A5 G5 F5:1 C5:1 |';
    const a1 = a + 'Bb4:.5 D5 G5 F5 D5 Bb4 G4 Bb4 | A4:1 C#5:.5 E5 A5>:.5 -:1.5 |', a2 = a + 'G5:.5 Bb5 D6 Bb5 E5 G5 Bb5 G5 | F5:.5 - A5 - F5>:1 -:1 |';
    const b = 'D5:.5 F5 A5 - Bb5:1 A5:1 | G5:.5 - E5 - C5:1 E5:1 | C5:.5 E5 G5 - A5:1 G5:1 | F5:.5 - D5 - A4:1 D5:1 | Bb4:.5 D5 F5 - G5:1 A5:.5 Bb5 | C6:1 Bb5:.5 G5 E5:1 G5:1 | A5:.5 C6 - A5 F5:1 -:1 | E5:.5 C#5 A4 C#5 E5:1 -:1 |';
    const T = mel(a1 + a2 + b + a2, M), sec = (s) => only(T, M, s);
    // "จ๊ะ-เอ๋!" ตอบทุกครั้งที่ทำนองหยุดรอ
    const boo = mel('-:4 | -:3 E6:.5 C#6 | -:4 | -:3 D6:.5 B5 | -:4 | -:4 | -:4 | -:2.5 A5:.5 C#6 E6> |', M, { v: 0.55 }), boo2 = mel('-:4 | -:3 E6:.5 C#6 | -:4 | -:3 D6:.5 B5 | -:4 | -:4 | -:4 | -:3 C6:.5 F6> |', M, { v: 0.55 });
    const booB = mel('-:4 | -:4 | -:4 | -:4 | -:4 | -:4 | -:3 C6:.5 F6> | -:3 A5:.5 E6> |', M, { v: 0.52, at: 64 }), bell = [...boo, ...shift(boo2, 32), ...booB, ...shift(boo2, 96)];
    return {
      name: 'ย่องเบาจ๊ะเอ๋', bpm: 118, meter: M, lufs: -17, swing: 0.58, room: { rt: 1.1, pre: 0.01, hi: 0.45, wet: 0.18 }, lead: [T], H,
      tracks: [
        { i: 'clar', n: sec([[1, 9]]), lu: 0, pan: -0.1, send: 0.24, leg: 0.55 },
        { i: 'pizz', n: sec([[1, 9]]), lu: -3, pan: 0.22, send: 0.26, hum: 0.004 },
        { i: 'marimba', n: sec([[9, 17], [25, 33]]), lu: 0, pan: -0.12, send: 0.22, hum: 0.005 },
        { i: 'clar', n: vel(sec([[9, 17], [25, 33]]), -0.08), lu: -5.5, pan: 0.2, send: 0.24, leg: 0.55 },
        { i: 'flute', n: sec([[17, 25]]), lu: 0, pan: 0.08, send: 0.3, leg: 0.8 },
        { i: 'toy', n: vel(sec([[17, 25]]), -0.1), lu: -6, pan: -0.22, send: 0.26, late: 0.004 },
        { i: 'glock', n: bell, lu: -8, pan: 0.32, send: 0.4 },
        { i: 'box', n: bell, lu: -9, pan: -0.3, send: 0.4, late: 0.008 },
        { i: 'upright', n: [...only(bass(H, ['R:1 5:1 R:1 5:1', 'R:1 5:1 R:1 A:1'], { base: 31, v: 0.6 }), M, [[1, 17], [25, 33]]), ...only(bass(H, ['R:1 -:.5 5:.5 R:1 5:1', 'R:1 -:.5 5:.5 R:1 A:1'], { base: 31, v: 0.64 }), M, [[17, 25]])], lu: -4.5, pan: 0, send: 0.06, leg: 0.55, hum: 0.004 },
        { i: 'pizz', n: only(comp(H, ['1:0.3 3:0.3<'], { n: 3, lo: 57, hi: 71, lead: T, v: 0.42 }), M, [[1, 17]]), lu: -10.5, pan: 0.38, send: 0.28 },
        { i: 'uke', n: only(comp(H, ['0.5:0.35 1.5:0.35 2.5:0.35 3.5:0.35<'], { n: 4, lo: 60, hi: 76, lead: T, v: 0.44 }), M, [[17, 33]]), lu: -8.5, pan: 0.34, send: 0.18, roll: 0.009, hum: 0.005 },
        { i: 'pad', n: only(pad(H, { n: 3, lo: 57, hi: 71, lead: T, v: 0.36 }), M, [[17, 25]]), lu: -13, pan: 0, send: 0.3 },
        { i: 'block', n: drum(32, M, ['x.o.x.o.', 'x.o.x.oo'], { v: 0.45, m: 88 }), lu: -19, pan: -0.36, send: 0.24 },
        { i: 'snap', n: only(drum(32, M, ['.x.x'], { v: 0.55 }), M, [[5, 33]]), lu: -14.5, pan: 0.16, send: 0.26, hum: 0.004 },
        { i: 'kick', n: only(drum(32, M, ['x...x...', 'x...xo..'], { v: 0.5 }), M, [[9, 33]]), lu: -12, pan: 0, send: 0.05 },
        { i: 'shaker', n: only(drum(32, M, ['xoxoxoxo'], { v: 0.4 }), M, [[17, 33]]), lu: -22, pan: 0.28, send: 0.12, hum: 0.004 },
        { i: 'tamb', n: only(drum(32, M, ['.x.x'], { v: 0.4 }), M, [[17, 25]]), lu: -24, pan: -0.2, send: 0.2 },
      ],
    };
  },

  // ═══ มินิเกม คีบของให้เจ้าเหมียว — อาเขตยามค่ำ เสียงตู้เกมนุ่ม ๆ เปียโนของเล่น เบสเด้ง · ท่อนกลางลุ้นตอนที่คีบค่อย ๆ ลง ═══
  claw() {
    const M = 4, A = 'Ebmaj7 | F/Eb | Dm7 | Gm7 | Cm7 | F7 |', H = prog(A + 'Bbmaj7 | Bb7 |' + A + 'Bb69 | Bb69 |' + 'Gm7 | Dm7 | Ebmaj7 | Bb/D | Cm7 | Dm7 | Ebmaj7 | F7sus4 F7 |' + A + 'Bb69 | Bb69 Bb7 |', M);
    const a = 'G5:.5 Bb5 D6 Bb5 C6:1 Bb5:1 | A5:.5 C6 F6 C6 A5:1 -:.5 F5:.5 | F5:.5 A5 C6 A5 D6:1 C6:1 | Bb5:1.5 A5:.5 G5:1 -:.5 D5:.5 | Eb5:.5 G5 Bb5 G5 C6:1 Bb5:1 | A5:.5 G5 F5 A5 C6:1 Eb6:1 |';
    const a1 = a + 'D6:1 Bb5:.5 A5 F5:1 D5:1 | F5:.5 Ab5 Bb5 D6 -:1 Bb5:.5 - |', a2 = a + 'D6:.5 C6 Bb5 F5 G5:1 D6:1 | Bb5:1 -:1 F5:.5 G5 Bb5 - |';
    const b = 'D6:1.5 C6:.5 Bb5:1 G5:1 | A5:1.5 G5:.5 F5:1 A5:1 | G5:1.5 F5:.5 Eb5:1 G5:1 | F5:3 -:.5 D5:.5 | Eb5:1 G5:.5 Bb5 C6:1 Bb5:1 | A5:1 F5:.5 A5 D6:1 C6:1 | Bb5:.5 D6 Eb6 D6 Bb5:1 G5:1 | C6:1 Bb5:1 A5:.5 C6 Eb6 F6 |';
    const T = mel(a1 + a2 + b + a2, M), sec = (s) => only(T, M, s);
    // กรุ๊งกริ๊งแบบได้รางวัล ท้ายท่อน
    const win = [...mel('-:4 | -:2 F6:.5 Bb6 -:1 |', M, { v: 0.5, at: 24 }), ...mel('-:4 | -:1 F6:.25 G6 Bb6 D7 -:2 |', M, { v: 0.5, at: 56 }), ...mel('-:4 | -:1 F6:.25 G6 Bb6 D7 -:2 |', M, { v: 0.5, at: 120 })];
    return {
      name: 'ตู้คีบพราวแสง', bpm: 126, meter: M, lufs: -17, room: { rt: 1.3, pre: 0.012, hi: 0.48, wet: 0.19 }, lead: [T], H,
      tracks: [
        { i: 'chip', n: sec([[1, 17], [25, 33]]), lu: 0, pan: -0.06, send: 0.26, leg: 0.86 },
        { i: 'toy', n: vel(sec([[1, 17], [25, 33]]), -0.05), lu: -3.5, pan: 0.18, send: 0.26, late: 0.004 },
        { i: 'glock', n: vel(sec([[9, 17], [25, 33]]), -0.12), lu: -10, pan: -0.3, send: 0.36 },
        { i: 'vibes', n: sec([[17, 25]]), lu: 0, pan: 0.05, send: 0.34, leg: 1.05 },
        { i: 'chip', n: vel(sec([[17, 25]]), -0.12), lu: -8, pan: -0.25, send: 0.36, leg: 0.9 },
        { i: 'glock', n: win, lu: -9, pan: 0.36, send: 0.45 },
        { i: 'chip', n: arp(H, ['. . 3 . 4 . 5 . 4 . 3 . 4 . 5 .', '. . 4 . 3 . 5 . 4 . 5 . 3 . 4 .'], { base: 46, step: 0.25, lead: T, v: 0.4, ring: 0.22, top: 79 }), lu: -12.5, pan: 0.42, send: 0.3, o: { dec: 0.16, hold: 0.1 } },
        { i: 'rhodes', n: comp(H, ['0:0.9 1.5:0.4 2.5:0.9<', '0.5:0.4 1.5:0.4 2.5:0.4 3.5:0.4<'], { n: 4, lo: 55, hi: 72, lead: T, v: 0.46 }), lu: -7, pan: -0.28, send: 0.2, hum: 0.004 },
        { i: 'subbass', n: [...only(bass(H, ['R:.5 -:.5 8:.5 R:.5 -:.5 R:.5 8:.5 5:.5', 'R:.5 -:.5 8:.5 R:.5 -:.5 R:.5 8:.5 A:.5'], { base: 34, v: 0.62 }), M, [[1, 17], [25, 33]]), ...only(bass(H, ['R:1.5 R:.5 5:1 R:1'], { base: 34, v: 0.58 }), M, [[17, 25]])], lu: -5, pan: 0, send: 0.03, leg: 0.78 },
        { i: 'upright', n: only(bass(H, ['R:1 8:1 R:1 8:1'], { base: 34, v: 0.5 }), M, [[1, 17], [25, 33]]), lu: -11, pan: 0, send: 0.05, leg: 0.6 },
        { i: 'pad', n: only(pad(H, { n: 4, lo: 56, hi: 73, lead: T, v: 0.4 }), M, [[17, 25]]), lu: -10.5, pan: 0, send: 0.36, env: [[17, -3], [20, 0], [25, 1]] },
        { i: 'kick', n: [...only(drum(32, M, ['x.x.x.x.'], { v: 0.6 }), M, [[1, 17], [25, 33]]), ...only(drum(32, M, ['x...x...'], { v: 0.55 }), M, [[17, 25]])], lu: -9, pan: 0, send: 0.04 },
        { i: 'snap', n: drum(32, M, ['.x.x'], { v: 0.6 }), lu: -12.5, pan: 0.08, send: 0.24 },
        { i: 'brush', n: only(drum(32, M, ['.x.x'], { v: 0.5 }), M, [[9, 17], [25, 33]]), lu: -17, pan: -0.06, send: 0.2 },
        { i: 'hat', n: only(drum(32, M, ['.x.x.x.x', '.x.x.xox'], { v: 0.42 }), M, [[1, 17], [25, 33]]), lu: -21, pan: -0.24, send: 0.1 },
        { i: 'shaker', n: drum(32, M, ['ooxoooxoooxoooxo'], { v: 0.36 }), lu: -23, pan: 0.28, send: 0.12 },
        { i: 'rise', n: [{ t: 92, d: 4, m: [60], v: 0.5 }], lu: -26, pan: 0, send: 0.3 },
      ],
    };
  },

  // ═══ ห้องนอน — โลไฟนุ่ม ๆ เปียโนไฟฟ้า แผ่นเสียง ═══
  bedroom() {
    const M = 4, A = 'Abmaj9 | G7#5 | Cm9 | Bbm7 Eb9 | Abmaj9 | Gm7 | Fm9 | Bb13sus4 |', H = prog(A + A + A, M);
    const a = '-:1 C5:.5 Eb5 G5:1.5 F5:.5 | Eb5:1.5 F5:.5 B4:2 | -:1 G4:.5 Bb4 D5:1.5 C5:.5 | Db5:1 Ab4 G4:2 | -:1 C5:.5 Eb5 G5:1.5 Ab5:.5 | F5:1.5 D5:.5 Bb4:2 | -:.5 C5:.5 Eb5 F5 G5:1 Eb5:1 | F5:3 -:1 |';
    const b = 'C6:1.5 Bb5:.5 G5:1 Eb5:1 | F5:1 Eb5:.5 B4:.5 -:2 | Bb5:1.5 G5:.5 Eb5:1 D5:1 | Db5:1 F5 G5:2 | C6:1.5 Bb5:.5 G5:1 C6:1 | D6:1.5 Bb5:.5 F5:2 | Ab5:.5 G5 Eb5:1 C5:1 Eb5:1 | F5:2 -:2 |';
    const T = mel(a + b + a, M), sec = (s) => only(T, M, s);
    return {
      name: 'แผ่นเสียงก่อนนอน', bpm: 74, meter: M, lufs: -18.5, swing: 0.58, room: { rt: 1.3, pre: 0.012, hi: 0.28, wet: 0.2 }, dark: 5200, lead: [T], H,
      tracks: [
        { i: 'vibes', n: sec([[1, 9], [17, 25]]), lu: 0, pan: 0.12, send: 0.34, hum: 0.014, late: 0.015 },
        { i: 'nylon', n: sec([[9, 17]]), lu: 0, pan: -0.1, send: 0.3, leg: 1.1, hum: 0.014, late: 0.012 },
        { i: 'flute', n: vel(octave(sec([[17, 25]]), 0), -0.16), lu: -7, pan: -0.25, send: 0.4, late: 0.015 },
        { i: 'rhodes', n: comp(H, ['0:1.9 2.5:1.4<', '0:1.4 1.5:0.4< 2:1.9'], { n: 4, lo: 53, hi: 70, lead: T, v: 0.44 }), lu: -4, pan: -0.05, send: 0.24, roll: 0.012, hum: 0.012, late: 0.008 },
        { i: 'subbass', n: bass(H, ['R:1.5 R:.5 5:1.5 A:.5'], { base: 32, v: 0.6 }), lu: -6, pan: 0, send: 0.02, leg: 0.92 },
        { i: 'pad', n: only(pad(H, { n: 3, lo: 60, hi: 75, lead: T, v: 0.36 }), M, [[9, 25]]), lu: -13, pan: 0, send: 0.4 },
        { i: 'kick', n: drum(24, M, ['x..o.x..', 'x....x.o'], { v: 0.6 }), lu: -8, pan: 0, send: 0.06, hum: 0.006 },
        { i: 'brush', n: drum(24, M, ['.x.x'], { v: 0.6 }), lu: -13.5, pan: 0.06, send: 0.2, late: 0.014 },
        { i: 'hat', n: drum(24, M, ['xoxoxoxo', 'xoxoxoxx'], { v: 0.4 }), lu: -21, pan: 0.24, send: 0.1, hum: 0.006 },
        { i: 'vinyl', n: Array.from({ length: 12 }, (_, k) => ({ t: k * 8, d: 8, m: [60], v: 0.5 })), lu: -25, pan: 0, send: 0 },
      ],
    };
  },
};
