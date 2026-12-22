// src/town/play/melody.js — มินิเกม "ท่วงทำนองเจ้าเหมียว" (Meow Melody · ผู้ใช้ 18 ธ.ค. 2026)
// เกมจังหวะ 4 ช่อง: ตัวโน้ตวุ้นรูปอุ้งเท้าไหลลงมาตามทางแบบมีมิติ (บนแคบ ล่างกว้าง) แตะปุ่มอุ้งเท้าให้ตรงจังหวะ
//   กดโดน = ได้ยินทำนองเพลงท่อนนั้น (ตัวโน้ตมาจากทำนองจริง songs.js) · Perfect / Great / Good / Miss (Miss = คอมโบเริ่มใหม่)
//   โน้ตกดค้าง (ปล่อยก่อนจบ = Miss) · โน้ตกดพร้อมกัน 2 ช่อง · คีย์บอร์ด D F J K · สัมผัสหลายนิ้วพร้อมกัน
//   น้องที่ลงเล่นนั่งเล่นดนตรีรอบห้อง ขยับตามจังหวะ คอมโบสูง = น้องยิ่งสนุก · จบเพลงน้องขอบคุณ
// เวลา: เพลงเดินตามนาฬิกาเสียง (AudioContext) จับคู่กับเวลาหน้าจอ — ภาพ เสียง และการกด ใช้เส้นเวลาเดียวกัน
// ไม่มีเสียง (เบราว์เซอร์ยังไม่ให้เปิด) = เกมเดินต่อด้วยนาฬิกาหน้าจอ
import { FIELD, ROOM, ROAD, LANE_COL, KEYS, KEY_LABEL, pOf, yOf, laneX, SEATS, PIANO_FRONT, LIGHTS } from './melody-layout.js';
import { songById, buildSong, LANES } from './songs.js';
import { createSynth } from './synth.js';
import { img } from './art.js';
import { catSprite, tickSprites, BOX_W, FOOT, PAD } from '../feed/cat-sprites.js';
import { CHIBI_LOOKS, drawChibi } from '../../render/chibi.js';

export const MELODY_ART = ['melody-room', 'melody-piano'];
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const easeOut = (k) => 1 - (1 - k) ** 3, outBack = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
const nowS = () => performance.now() / 1000;
/** ช่วงเวลาตัดสิน (วินาที ±) */
export const WIN = { perfect: 0.05, great: 0.095, good: 0.14 };
export const JUDGE = {
  perfect: { txt: 'PERFECT!', base: 300, acc: 1, fill: ['#FF86C8', '#B46CF2'] },
  great: { txt: 'GREAT!', base: 200, acc: 0.7, fill: ['#7EC8FF', '#7A8CF6'] },
  good: { txt: 'GOOD', base: 100, acc: 0.4, fill: ['#7FE3C4', '#3FB79A'] },
  miss: { txt: 'MISS', base: 0, acc: 0, fill: ['#C9BEDC', '#9C8EB6'] },
};
const NOTE_W = 214, NOTE_H = 96, BTN_W = 236, BTN_H = 132;

// ═══════════════ รูปทรง (ใช้ทั้งในเกมและภาพตัวอย่างหน้าแรก) ═══════════════
function pawIcon(g, x, y, s, col, a = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; g.fillStyle = col;
  g.beginPath(); g.ellipse(0, 5, 9, 7.4, 0, 0, TAU); g.fill();
  for (const [dx, dy, r] of [[-10.5, -3, -0.5], [-4, -9.5, -0.15], [4, -9.5, 0.15], [10.5, -3, 0.5]]) { g.beginPath(); g.ellipse(dx, dy, 3.4, 4.6, r, 0, TAU); g.fill(); }
  g.restore();
}
function blobPath(w) {
  const p = new Path2D();
  p.ellipse(0, w * 0.06, w * 0.5, w * 0.17, 0, 0, TAU);
  p.ellipse(-w * 0.25, -w * 0.04, w * 0.19, w * 0.15, 0, 0, TAU);
  p.ellipse(0, -w * 0.08, w * 0.22, w * 0.16, 0, 0, TAU);
  p.ellipse(w * 0.25, -w * 0.04, w * 0.19, w * 0.15, 0, 0, TAU);
  return p;
}
/** ตัวโน้ตวุ้นรูปเมฆอุ้งเท้า กว้าง w กลางที่ 0,0 */
export function drawNoteShape(g, lane, w, glowA = 1) {
  const c = LANE_COL[lane], p = blobPath(w);
  g.save();
  if (glowA > 0) { g.shadowColor = c.glow; g.shadowBlur = w * 0.14; g.globalAlpha = glowA; g.fillStyle = c.glow; g.fill(p); g.globalAlpha = 1; g.shadowBlur = 0; }
  const gr = g.createLinearGradient(0, -w * 0.24, 0, w * 0.24); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.28, c.glow); gr.addColorStop(0.62, c.base); gr.addColorStop(1, c.deep);
  g.fillStyle = gr; g.fill(p); g.clip(p);
  g.filter = `blur(${Math.max(1, w * 0.025)}px)`;
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = w * 0.05; g.translate(w * 0.012, w * 0.018); g.stroke(p); g.translate(-w * 0.012, -w * 0.018);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-w * 0.2, -w * 0.1, w * 0.12, w * 0.045, -0.2, 0, TAU); g.fill();
  g.filter = 'none';
  pawIcon(g, 0, w * 0.01, w * 0.0085, '#FFFFFF', 0.92);
  g.restore();
}
/** ปุ่มอุ้งเท้า (สี่เหลี่ยมมนวุ้น) กลางที่ 0,0 · lit = กำลังกด */
export function drawPadShape(g, lane, w, h, lit) {
  const c = LANE_COL[lane], r = h * 0.34, box = new Path2D(); box.roundRect(-w / 2, -h / 2, w, h, r);
  g.save();
  g.shadowColor = lit ? c.glow : 'rgba(120,60,140,.35)'; g.shadowBlur = lit ? w * 0.22 : w * 0.08; g.shadowOffsetY = lit ? 0 : h * 0.08;
  g.fillStyle = lit ? c.glow : c.base; g.fill(box); g.shadowColor = 'transparent';
  const gr = g.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, lit ? '#FFFFFF' : c.glow); gr.addColorStop(0.55, lit ? c.glow : c.base); gr.addColorStop(1, lit ? c.base : c.deep);
  g.fillStyle = gr; g.fill(box); g.clip(box);
  g.filter = `blur(${Math.max(1, h * 0.06)}px)`; g.lineWidth = h * 0.16; g.strokeStyle = lit ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,.9)'; g.translate(h * 0.03, h * 0.05); g.stroke(box); g.translate(-h * 0.03, -h * 0.05);
  g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = h * 0.1; g.beginPath(); g.moveTo(-w * 0.32, -h * 0.28); g.lineTo(w * 0.1, -h * 0.28); g.stroke(); g.filter = 'none';
  pawIcon(g, 0, h * 0.04, h * 0.032, '#FFFFFF', lit ? 1 : 0.88);
  g.restore();
}
function laurel(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip * s, s);
  g.strokeStyle = '#E8B04A'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(-26, 4, -16, -34); g.stroke();
  for (let i = 0; i < 4; i++) { const k = i / 4, px = -4 - k * 18 + (k > 0.6 ? 6 : 0), py = 24 - k * 56; g.fillStyle = i % 2 ? '#F5CF6A' : '#EDBB52'; g.save(); g.translate(px, py); g.rotate(-0.9 + k * 0.6); g.beginPath(); g.ellipse(-8, 0, 10, 4.5, 0, 0, TAU); g.fill(); g.restore(); g.save(); g.translate(px + 2, py - 2); g.rotate(0.6 + k * 0.4); g.beginPath(); g.ellipse(8, 0, 9, 4, 0, 0, TAU); g.fill(); g.restore(); }
  g.restore();
}
function noteGlyph(g, s) {
  g.beginPath(); g.ellipse(0, 0, 11 * s, 8 * s, -0.4, 0, TAU); g.fill();
  g.fillRect(7 * s, -38 * s, 4 * s, 38 * s);
  g.beginPath(); g.moveTo(11 * s, -38 * s); g.quadraticCurveTo(30 * s, -28 * s, 26 * s, -10 * s); g.quadraticCurveTo(24 * s, -24 * s, 11 * s, -26 * s); g.closePath(); g.fill();
}
function star4(g, s) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? s * 0.32 : s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); }
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.95, -s * 1.05, 0, -s * 0.42); g.bezierCurveTo(s * 0.95, -s * 1.05, s * 1.5, -s * 0.1, 0, s * 0.9); g.closePath(); }
/** ทางตัวโน้ต (หน่วยแบบ) */
function roadPath(g, p0, p1) {
  g.beginPath();
  g.moveTo(ROAD.cx - ROAD.hw * p0, yOf(p0)); g.lineTo(ROAD.cx + ROAD.hw * p0, yOf(p0));
  g.lineTo(ROAD.cx + ROAD.hw * p1, yOf(p1)); g.lineTo(ROAD.cx - ROAD.hw * p1, yOf(p1)); g.closePath();
}
const P_TOP = pOf(ROAD.Z), P_BOT = (FIELD.h + 40 - ROAD.yh) / (ROAD.y1 - ROAD.yh);
function drawRoad(g) {
  g.save();
  roadPath(g, P_TOP, P_BOT);
  const gr = g.createLinearGradient(0, yOf(P_TOP), 0, FIELD.h); gr.addColorStop(0, 'rgba(92,56,120,.55)'); gr.addColorStop(0.5, 'rgba(98,58,128,.78)'); gr.addColorStop(1, 'rgba(120,70,140,.86)');
  g.fillStyle = gr; g.fill();
  g.clip();
  // แสงฟุ้งตรงกลางทาง + ประกายฝุ่นดาวนิ่ง ๆ
  const rg = g.createRadialGradient(ROAD.cx, ROAD.y1 - 80, 20, ROAD.cx, ROAD.y1 - 80, 700); rg.addColorStop(0, 'rgba(255,214,240,.3)'); rg.addColorStop(1, 'rgba(255,214,240,0)'); g.fillStyle = rg; g.fillRect(0, 0, FIELD.w, FIELD.h);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const pz = P_TOP + (P_BOT - P_TOP) * r() ** 0.7, x = ROAD.cx + (r() * 2 - 1) * ROAD.hw * pz * 0.95; g.fillStyle = `rgba(255,240,200,${0.25 + r() * 0.4})`; g.save(); g.translate(x, yOf(pz)); star4(g, (2 + r() * 5) * pz); g.restore(); }
  // แถบรับโน้ต (ทางที่เรืองแสงก่อนถึงปุ่ม)
  const z0 = 0.16, pa = pOf(z0), band = g.createLinearGradient(0, yOf(pa), 0, ROAD.y1);
  band.addColorStop(0, 'rgba(255,236,200,0)'); band.addColorStop(1, 'rgba(255,236,200,.32)');
  roadPath(g, pa, 1); g.fillStyle = band; g.fill();
  g.restore();
  // เส้นแบ่งช่อง + ขอบทางเรืองแสง
  g.save(); g.lineCap = 'round';
  for (let i = 0; i <= LANES; i++) {
    const k = i / LANES * 2 - 1, edge = i === 0 || i === LANES;
    const x0 = ROAD.cx + k * ROAD.hw * P_TOP, x1 = ROAD.cx + k * ROAD.hw * P_BOT;
    if (edge) { g.strokeStyle = 'rgba(255,214,236,.55)'; g.lineWidth = 16; g.filter = 'blur(6px)'; g.beginPath(); g.moveTo(x0, yOf(P_TOP)); g.lineTo(x1, yOf(P_BOT)); g.stroke(); g.filter = 'none'; }
    g.strokeStyle = edge ? 'rgba(255,240,250,.95)' : 'rgba(255,230,250,.38)'; g.lineWidth = edge ? 5 : 3;
    g.beginPath(); g.moveTo(x0, yOf(P_TOP)); g.lineTo(x1, yOf(P_BOT)); g.stroke();
  }
  g.restore();
}

/** ภาพตัวอย่างบนจอเครื่องเกมหน้าแรก (ห้อง + ทาง + โน้ต + ปุ่ม + น้องเล่นเปียโน) */
export function drawMelodyPreview(g, w, h, looks = []) {
  const room = img('melody-room'), k = room ? room.naturalWidth / ROOM.w : 1;
  const fx = 0, fy = 150, fw = FIELD.w, fh = fw * (h / w), sc = w / fw;
  if (room) g.drawImage(room, (fx + ROOM.fx) * k, (fy + ROOM.fy) * k, fw * k, fh * k, 0, 0, w, h);
  g.save(); g.scale(sc, sc); g.translate(-fx, -fy);
  const seat = SEATS[0]; g.save(); g.translate(seat.x, seat.y); g.scale(seat.s, seat.s); drawChibi(g, 0, 0, 1, { view: 'sit', look: looks[0] || 'orange', t: 40, act: 'idle', fx: { open: 0, mouth: 0.8 } }); g.restore();
  const pf = img('melody-piano'); if (pf) g.drawImage(pf, ...PIANO_FRONT);
  drawRoad(g);
  for (const [lane, z] of [[0, 2.6], [2, 1.5], [1, 0.7], [3, 3.4]]) { const p = pOf(z); g.save(); g.translate(laneX(lane, p), yOf(p)); drawNoteShape(g, lane, NOTE_W * p, 0.8); g.restore(); }
  for (let l = 0; l < LANES; l++) { g.save(); g.translate(laneX(l, 1), ROAD.y1); g.transform(1, 0, (laneX(l, 1) - ROAD.cx) / (ROAD.y1 - ROAD.yh), 1, 0, 0); drawPadShape(g, l, BTN_W, BTN_H, l === 1); g.restore(); }
  g.restore();
}

/**
 * cats: [{ id, name, look }] · on: { score(score, combo), end(result) }
 * audio(): { ctx, out } | null — ช่องเสียงของเกม (ไม่มี = เล่นเงียบ)
 */
export function createMelody({ cv, sfx = () => {}, on = {}, audio = () => null }) {
  const g = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, u = 1, ox = 0, oy = 0;
  let song = null, D = null, notes = [], cats = [], kits = [];
  let running = false, over = false, started = false, startPerf = 0, pausedAt = -1, accIdx = 0, cursor = 0, overAt = 0;
  let ctx = null, synth = null, off = null;
  let score = 0, combo = 0, best = 0, counts = { perfect: 0, great: 0, good: 0, miss: 0 };
  let fx = [], judgeShow = null, comboBump = 0, lastT = 0;
  const down = [0, 0, 0, 0], flash = [-9, -9, -9, -9], holding = [null, null, null, null], voices = [null, null, null, null], ptr = new Map();
  let roadCv = null, noteSpr = [], padSpr = [], sprPx = 0;
  const hover = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  function resize(w, h, d) {
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    u = Math.min(h / FIELD.h, w / FIELD.w); ox = (w - FIELD.w * u) / 2; oy = h - FIELD.h * u;
    bake();
  }
  const roomBox = () => ({ x: ox - ROOM.fx * u, y: oy - ROOM.fy * u, w: ROOM.w * u, h: ROOM.h * u });
  const toField = (x, y) => [(x - ox) / u, (y - oy) / u];
  /** ทาง + ภาพโน้ต/ปุ่มที่ความละเอียดจอนี้ (ทำใหม่เฉพาะตอนเปลี่ยนขนาด) */
  function bake() {
    roadCv ??= document.createElement('canvas'); roadCv.width = cv.width; roadCv.height = cv.height;
    const r = roadCv.getContext('2d'); r.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr); drawRoad(r);
    const px = u * dpr * 1.15; if (Math.abs(px - sprPx) < 0.01 && noteSpr.length) return; sprPx = px;
    const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * px); c.height = Math.ceil(h * px); const q = c.getContext('2d'); q.setTransform(px, 0, 0, px, c.width / 2, c.height / 2); fn(q); return c; };
    noteSpr = LANE_COL.map((_, l) => mk(NOTE_W * 1.3, NOTE_H * 1.5, (q) => drawNoteShape(q, l, NOTE_W)));
    padSpr = LANE_COL.map((_, l) => [false, true].map((lit) => mk(BTN_W * 1.5, BTN_H * 1.7, (q) => drawPadShape(q, l, BTN_W, BTN_H, lit))));
  }

  function reset(list, opts = {}) {
    song = songById(opts.song); D = buildSong(song);
    notes = D.notes.map((n) => ({ ...n, judged: false, res: null, hit: false, held: false, tail: null }));
    cats = list.slice(); kits = cats.slice(0, SEATS.length).map((c, i) => ({ cat: c, seat: SEATS[i], mem: {}, sad: -9, hop: 0, wig: rnd(0, TAU) }));
    running = over = started = false; pausedAt = -1; accIdx = cursor = lo = 0; overAt = 0;
    score = combo = best = 0; counts = { perfect: 0, great: 0, good: 0, miss: 0 }; fx = []; judgeShow = null; comboBump = 0; lastT = 0;
    down.fill(0); flash.fill(-9); holding.fill(null); voices.forEach((v) => v?.release()); voices.fill(null); ptr.clear();
    synth?.cut();
  }

  // ── นาฬิกา ──
  const songT = (perf = nowS()) => (running ? perf - startPerf : pausedAt >= 0 ? pausedAt : -9);
  function syncClock() {
    if (!ctx || ctx.state !== 'running') return;
    const ts = ctx.getOutputTimestamp?.();
    const m = ts && ts.contextTime > 0 && ts.performanceTime > 0 ? ts.contextTime - ts.performanceTime / 1000 : ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) - nowS();
    if (off == null || Math.abs(m - off) > 0.06) off = m; else off += (m - off) * 0.04;
  }
  function ensureAudio() {
    if (synth) { if (ctx.state !== 'running') ctx.resume?.().catch(() => {}); return; }
    const a = audio?.(); if (!a?.ctx) return;
    ctx = a.ctx; synth = createSynth(ctx, a.out || ctx.destination);
    if (ctx.state !== 'running') ctx.resume?.().catch(() => {});
  }
  function schedule() {
    if (!synth || !ctx || ctx.state !== 'running') return;
    syncClock();
    const T = songT(), horizon = T + 0.3;
    while (accIdx < D.acc.length && D.acc[accIdx].t <= horizon) {
      const e = D.acc[accIdx++], at = startPerf + e.t + off;
      if (at >= ctx.currentTime - 0.02) synth.play(e, Math.max(ctx.currentTime + 0.002, at));
    }
  }

  // ── ตัดสิน ──
  function judge(n, kind, x) {
    counts[kind]++;
    const J = JUDGE[kind];
    if (kind === 'miss') { if (combo >= 10) sfx('boop'); combo = 0; for (const k of kits) k.sad = nowS(); }
    else { combo++; best = Math.max(best, combo); comboBump = nowS(); score += Math.round(J.base * (1 + Math.min(combo, 100) / 100)); }
    judgeShow = { kind, t: nowS() };
    on.score?.(score, combo);
    void x; void n;
  }
  function burst(lane, big) {
    const x = laneX(lane, 1), y = ROAD.y1, c = LANE_COL[lane];
    fx.push({ k: 'ring', x, y, t: 0, life: 0.35, c: c.glow });
    for (let i = 0; i < (big ? 7 : 4); i++) { const a = -Math.PI / 2 + rnd(-1.2, 1.2), v = rnd(260, 520); fx.push({ k: 'star', x: x + rnd(-40, 40), y: y - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, t: 0, life: rnd(0.45, 0.7), s: rnd(10, 18), c: i % 2 ? '#FFE58A' : '#FFFFFF' }); }
    if (big || Math.random() < 0.5) fx.push({ k: 'note', x: x + rnd(-30, 30), y: y - 60, vx: rnd(-40, 40), vy: rnd(-260, -200), g: 0, t: 0, life: 0.9, s: rnd(1.1, 1.5), c: c.deep, r: rnd(-0.3, 0.3) });
  }
  function press(lane, perf) {
    down[lane]++; flash[lane] = nowS();
    if (!running) return;
    const T = songT(perf); let n = null;
    for (let i = cursor; i < notes.length; i++) { const q = notes[i]; if (q.t - T > WIN.good) break; if (q.judged || q.lane !== lane) continue; if (Math.abs(q.t - T) <= WIN.good) { n = q; break; } }
    if (!n) return;
    const d = Math.abs(n.t - T), kind = d <= WIN.perfect ? 'perfect' : d <= WIN.great ? 'great' : 'good';
    n.judged = true; n.hit = true; n.res = kind;
    const v = synth?.note(n.midi, n.pair != null ? 0.32 : 0.46, n.hold) || null;
    if (n.hold) { n.held = true; holding[lane] = n; voices[lane]?.release(); voices[lane] = v; }
    judge(n, kind); burst(lane, kind === 'perfect');
  }
  function endHold(lane, ok) {
    const n = holding[lane]; if (!n) return;
    holding[lane] = null; n.held = false; n.tail = ok ? 'perfect' : 'miss';
    voices[lane]?.release(); voices[lane] = null;
    judge(n, n.tail); if (ok) burst(lane, true);
  }
  function release(lane, perf) {
    down[lane] = Math.max(0, down[lane] - 1);
    if (down[lane] || !holding[lane] || !running) return;
    const n = holding[lane], T = songT(perf);
    endHold(lane, T >= n.end - 0.16);
  }

  function step(dt) {
    for (const f of fx) { f.t += dt; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.g) f.vy += f.g * dt; }
    fx = fx.filter((f) => f.t < f.life);
    if (!running) return;
    schedule();
    const T = songT();
    while (cursor < notes.length && notes[cursor].judged && !notes[cursor].held) cursor++;
    for (let i = cursor; i < notes.length; i++) {
      const n = notes[i]; if (n.t > T) break;
      if (!n.judged && T - n.t > WIN.good) { n.judged = true; n.res = 'miss'; judge(n, 'miss'); if (n.hold) { n.tail = 'miss'; judge(n, 'miss'); } }
    }
    for (let l = 0; l < LANES; l++) if (holding[l] && T >= holding[l].end) endHold(l, true);
    // จังหวะ: ไฟประดับ/น้องกระโดดตอนคอมโบสูง (ทุกห้อง)
    const beatI = Math.floor((T) / D.beat);
    if (beatI !== Math.floor(lastT / D.beat) && T > 0) {
      if (combo >= 30 && beatI % 4 === 0) for (const k of kits) k.hop = nowS();
      if (combo >= 10 && kits.length) { const k = kits[beatI % kits.length]; fx.push({ k: 'note', x: k.seat.x + rnd(-40, 40), y: k.seat.y - 380 * k.seat.s, vx: rnd(-30, 30), vy: -90, g: 0, t: 0, life: 1.6, s: rnd(1, 1.4), c: LANE_COL[beatI % 4].deep, r: rnd(-0.3, 0.3) }); }
    }
    lastT = T;
    if (T > D.songEnd + 1.4) finish();
  }
  function finish() {
    if (over) return;
    overAt = nowS(); pausedAt = Math.max(0, songT(overAt)); over = true; running = false;
    for (let l = 0; l < LANES; l++) if (holding[l]) endHold(l, true);
    const total = D.total, acc = total ? (counts.perfect + counts.great * 0.7 + counts.good * 0.4) / total : 0, pct = Math.round(acc * 1000) / 10;
    const grade = pct >= 95 ? 'S' : pct >= 85 ? 'A' : pct >= 70 ? 'B' : pct >= 50 ? 'C' : 'D';
    const full = counts.miss === 0;
    for (const k of kits) for (let i = 0; i < 6; i++) fx.push({ k: 'heart', x: k.seat.x + rnd(-60, 60), y: k.seat.y - 330 * k.seat.s, vx: rnd(-70, 70), vy: rnd(-200, -120), g: 60, t: -i * 0.18, life: 1.8, s: rnd(14, 22), c: ['#FF7FAE', '#FFA6C9', '#FF5C96'][i % 3], r: rnd(-0.4, 0.4) });
    sfx('kitHappy'); setTimeout(() => sfx('kitMeow', 1.2), 350);
    on.end?.({
      score, best, counts, acc: pct, grade, full, song: song.id,
      bestKey: `melody-${song.id}`, reward: pct, wait: 2900, endText: full ? 'ฟูลคอมโบ!' : 'จบเพลงแล้ว!', endSfx: null,
      title: grade === 'S' ? 'สุดยอดนักดนตรี!' : grade === 'A' ? 'เพราะมากเลย!' : grade === 'B' ? 'เก่งมาก!' : 'สนุกจังเลย!',
      big: grade, sub: `แม่นยำ ${pct}%`,
      lines: [['เป๊ะ · ดีมาก', `${counts.perfect} · ${counts.great}`], ['ดี · พลาด', `${counts.good} · ${counts.miss}`], [full ? 'ฟูลคอมโบ!' : 'คอมโบสูงสุด', best, 'combo']],
    });
  }

  // ═══════════════ วาด ═══════════════
  function beatPulse(T) { if (!D || T < 0) return 0; const ph = (T / D.beat) % 1; return Math.exp(-ph * 5); }
  function drawKit(k, T, pulse) {
    const { seat } = k, s = seat.s, px = s * u * dpr, t = nowS(), sad = t - k.sad < 0.7 && !over, mood = over ? 3 : combo >= 30 ? 2 : combo >= 10 ? 1 : 0;
    const e = catSprite(k.mem, {
      look: k.cat.look, t: t * 60, tb: t * 60 + k.wig * 40, px, right: !!seat.right,
      open: mood >= 2 ? 0 : sad ? 1 : undefined, mouth: mood >= 2 ? 0.85 : mood === 1 ? 0.5 : sad ? 0 : 0.18,
      ear: sad ? -0.06 : 0, gaze: sad ? { x: 0, y: 0.6 } : mood < 2 ? { x: (ROAD.cx - seat.x) / 2000, y: 0.1 } : null,
    });
    if (!e) return;
    const beatI = Math.floor(Math.max(0, T) / (D?.beat || 1)), sw = running || over ? (beatI % 2 ? 1 : -1) : 0, amp = mood >= 1 ? 1 : 0.6;
    const hop = clamp((t - k.hop) / 0.36, 0, 1), hy = hop < 1 ? -Math.sin(hop * Math.PI) * 60 * s : 0;
    const sq = pulse * 0.05 * amp * (running ? 1 : 0);
    g.save(); g.translate(seat.x, seat.y + hy); g.rotate(sw * 0.035 * amp * (1 - pulse * 0.5)); g.scale(1 + sq, 1 - sq);
    g.scale(1 / (u * dpr), 1 / (u * dpr)); g.drawImage(e.cv, -(PAD + BOX_W / 2) * px, -(PAD + FOOT) * px);
    g.restore();
    if (seat.prop === 'phones') drawPhones(seat, hy, sw * 0.035 * amp, sq);
    else if (seat.prop && seat.prop !== 'piano') drawProp(seat, hy, sw * 0.035 * amp, sq, T, pulse);
  }
  /** เครื่องดนตรีที่อุ้งเท้า (หน่วยจิบิ: อุ้งเท้าหน้าที่ ±9, −14) — เขย่าตามจังหวะ */
  function drawProp(seat, hy, rot, sq, T, pulse) {
    const play = running || over, beatI = D ? Math.floor(Math.max(0, T) / (D.beat / 2)) : 0, sh = play ? (beatI % 2 ? 1 : -1) * (0.25 + pulse * 0.25) : 0;
    g.save(); g.translate(seat.x, seat.y + hy); g.rotate(rot); g.scale(seat.s * (1 + sq), seat.s * (1 - sq)); g.translate(0, -14);
    if (seat.prop === 'shaker') {
      for (const sg of [-1, 1]) {
        g.save(); g.rotate(sg * 0.5 + sh * sg * 0.35); g.translate(0, -18);
        g.fillStyle = '#E9B87A'; g.beginPath(); g.roundRect(-5, -10, 10, 46, 5); g.fill();
        const gr = g.createRadialGradient(-12, -62, 4, 0, -50, 40); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.3, sg < 0 ? '#FFC4DE' : '#C4F5E6'); gr.addColorStop(1, sg < 0 ? '#E25C98' : '#36B394');
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, -48, 30, 36, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 13, -48 + Math.abs(i) * 6, 4.5, 0, TAU); g.fill(); }
        g.restore();
      }
      pawPair(seat);
    } else if (seat.prop === 'bell') {
      g.save(); g.rotate(sh * 0.7);
      g.fillStyle = '#C79AE8'; g.beginPath(); g.roundRect(-7, -66, 14, 44, 7); g.fill();
      const gr = g.createLinearGradient(-40, 0, 40, 0); gr.addColorStop(0, '#E9A12E'); gr.addColorStop(0.35, '#FFF1B8'); gr.addColorStop(0.6, '#FFD66E'); gr.addColorStop(1, '#C98A2E');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-18, -24); g.quadraticCurveTo(-22, 8, -42, 30); g.lineTo(42, 30); g.quadraticCurveTo(22, 8, 18, -24); g.quadraticCurveTo(0, -36, -18, -24); g.fill();
      g.fillStyle = '#F7C94A'; g.beginPath(); g.ellipse(0, 30, 42, 9, 0, 0, TAU); g.fill();
      g.fillStyle = '#B57A22'; g.beginPath(); g.arc(sh * 20, 38, 8, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-12, -4, 4, 14, 0.25, 0, TAU); g.fill();
      g.restore();
      pawPair(seat, -40);
    } else if (seat.prop === 'tambo') {
      g.save(); g.translate(0, -30); g.rotate(-0.25 + sh * 0.35);
      g.lineWidth = 16; const gr = g.createLinearGradient(0, -60, 0, 60); gr.addColorStop(0, '#FFC4DE'); gr.addColorStop(1, '#E25C98'); g.strokeStyle = gr;
      g.fillStyle = 'rgba(255,246,232,.95)'; g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 60, -2.6, -1.3); g.stroke();
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3, j = play ? Math.sin(T * 30 + i) * 2 : 0; g.save(); g.translate(Math.cos(a) * 58, Math.sin(a) * 58 + j); g.fillStyle = '#FFD66E'; g.beginPath(); g.ellipse(0, 0, 12, 7, a, 0, TAU); g.fill(); g.fillStyle = '#FFF6C8'; g.beginPath(); g.ellipse(-2, -2, 5, 3, a, 0, TAU); g.fill(); g.restore(); }
      pawIcon(g, 0, 4, 2.4, '#FFB3D2', 0.9);
      g.restore();
      pawPair(seat, -30);
    }
    g.restore();
  }
  /** อุ้งเท้าหน้าทับด้ามเครื่องดนตรี (สีขนของน้องตัวนั้น) */
  function pawPair(seat, dy = 0) {
    const k = kits.find((q) => q.seat === seat), look = CHIBI_LOOKS[k?.cat.look] || CHIBI_LOOKS.soft, fur = look.cream || look.fur || '#FFF', rim = look.rim || '#E8C8C0';
    for (const sg of [-1, 1]) {
      g.save(); g.translate(sg * 14, dy);
      const gr = g.createLinearGradient(0, -14, 0, 14); gr.addColorStop(0, fur); gr.addColorStop(1, rim); g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 17, 14, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-5, -5, 5, 3, -0.3, 0, TAU); g.fill();
      g.restore();
    }
  }
  function drawPhones(seat, hy, rot, sq) {
    const s = seat.s;
    g.save(); g.translate(seat.x, seat.y + hy); g.rotate(rot); g.scale(s * (1 + sq), s * (1 - sq));
    g.lineCap = 'round'; g.strokeStyle = '#E6D6FF'; g.lineWidth = 24; g.beginPath(); g.moveTo(-132, -228); g.quadraticCurveTo(0, -440, 132, -228); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-110, -270); g.quadraticCurveTo(0, -420, 90, -290); g.stroke();
    for (const sg of [-1, 1]) {
      g.save(); g.translate(sg * 136, -206);
      const gr = g.createLinearGradient(0, -48, 0, 48); gr.addColorStop(0, '#FFF0F7'); gr.addColorStop(1, '#F3B6D2'); g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 38, 50, 0, 0, TAU); g.fill();
      g.fillStyle = '#FFD27A'; g.beginPath(); g.ellipse(sg * 6, 0, 24, 34, 0, 0, TAU); g.fill();
      pawIcon(g, sg * 6, 2, 1.3, '#FFFFFF', 0.95);
      g.restore();
    }
    g.restore();
  }
  function drawPianoPaws(k, T) {
    const seat = k.seat, s = seat.s, look = CHIBI_LOOKS[k.cat.look] || CHIBI_LOOKS.soft, fur = look.cream || look.fur, rim = look.rim || 'rgba(200,150,140,1)';
    const half = D ? Math.floor(Math.max(0, T) / (D.beat / 2)) : 0, play = running || over;
    for (const sg of [-1, 1]) {
      const downNow = play && (half % 2 === 0) === (sg < 0), x = seat.x + sg * 50 * s + (play ? Math.sin(half * 1.7 + sg) * 14 : 0), y = 646 + (downNow ? 6 : -6);
      g.save(); g.translate(x, y); g.rotate(sg * -0.15);
      const gr = g.createLinearGradient(0, -14, 0, 14); gr.addColorStop(0, fur); gr.addColorStop(1, rim); g.fillStyle = gr;
      g.beginPath(); g.ellipse(0, 0, 17, 12, 0, 0, TAU); g.fill();
      g.fillStyle = fur; g.beginPath(); g.ellipse(0, -2, 15, 9, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-6, -5, 5, 3, -0.3, 0, TAU); g.fill();
      g.restore();
    }
  }
  let lo = 0;   // โน้ตตัวแรกที่อาจยังเห็นบนจอ (หัวที่พลาดยังไหลผ่านเส้นตี · หางโน้ตค้างยาว)
  function drawNotes(T) {
    const L = song.speed;
    if (lo > cursor) lo = 0;
    while (lo < cursor && Math.max(notes[lo].t, notes[lo].end) < T - 0.6) lo++;
    // ตัวค้างก่อน (ใต้หัวโน้ต) แล้วหัวโน้ตจากไกลมาใกล้
    for (let i = lo; i < notes.length; i++) {
      const n = notes[i]; if (n.t - T > L) break;
      if (!n.hold || n.tail === 'perfect') continue;
      const dead = n.res === 'miss' || n.tail === 'miss';
      if (n.judged && !n.held && !dead) continue;
      const zh = Math.max(n.held ? 0 : (n.t - T) / L * ROAD.Z, -0.12), zt = clamp((n.end - T) / L * ROAD.Z, -0.12, ROAD.Z); if (zt <= zh) continue;
      const ph = pOf(zh), pt = pOf(zt), c = LANE_COL[n.lane], hw = (ROAD.hw * 2) / LANES * 0.3, a = dead ? 0.32 : 1;
      g.save(); g.globalAlpha = a;
      g.beginPath(); g.moveTo(laneX(n.lane, ph) - hw * ph, yOf(ph)); g.lineTo(laneX(n.lane, pt) - hw * pt, yOf(pt)); g.lineTo(laneX(n.lane, pt) + hw * pt, yOf(pt)); g.lineTo(laneX(n.lane, ph) + hw * ph, yOf(ph)); g.closePath();
      const gr = g.createLinearGradient(0, yOf(pt), 0, yOf(ph)); gr.addColorStop(0, c.glow); gr.addColorStop(1, n.held ? '#FFFFFF' : c.base); g.fillStyle = gr; g.globalAlpha = a * 0.78; g.fill();
      g.globalAlpha = a * 0.9; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(laneX(n.lane, ph), yOf(ph)); g.lineTo(laneX(n.lane, pt), yOf(pt)); g.stroke();
      g.globalAlpha = a; g.fillStyle = c.glow; g.beginPath(); g.ellipse(laneX(n.lane, pt), yOf(pt), hw * pt * 1.05, hw * pt * 0.4, 0, 0, TAU); g.fill();
      g.restore();
    }
    let hi = lo; while (hi < notes.length && notes[hi].t - T <= L) hi++;
    for (let i = hi - 1; i >= lo; i--) {
      const n = notes[i];
      if (n.hit) continue;
      const z = (n.t - T) / L * ROAD.Z; if (z < -0.35) continue;
      const p = pOf(Math.max(z, -0.35)), a = n.res === 'miss' ? clamp(1 + z * 3, 0, 0.6) : z < 0 ? clamp(1 + z * 2.5, 0, 1) : clamp((ROAD.Z - z) * 1.6, 0, 1);
      const sp = noteSpr[n.lane], w = (NOTE_W * 1.3) * p, h = (NOTE_H * 1.5) * p;
      g.globalAlpha = a; g.drawImage(sp, laneX(n.lane, p) - w / 2, yOf(p) - h / 2, w, h); g.globalAlpha = 1;
      if (n.pair != null) {   // โน้ตกดพร้อมกัน: แถบแสงเชื่อมสองตัว
        const m = notes[n.pair];
        if (m && !m.hit && n.lane < m.lane) { g.save(); g.globalAlpha = a * 0.55; g.strokeStyle = '#FFF4C8'; g.lineWidth = 7 * p; g.setLineDash([12 * p, 10 * p]); g.beginPath(); g.moveTo(laneX(n.lane, p) + 60 * p, yOf(p)); g.lineTo(laneX(m.lane, p) - 60 * p, yOf(p)); g.stroke(); g.restore(); }
      }
    }
  }
  function drawPads() {
    const t = nowS();
    for (let l = 0; l < LANES; l++) {
      const lit = down[l] > 0 || !!holding[l], fl = clamp(1 - (t - flash[l]) / 0.25, 0, 1);
      if (lit || fl > 0) {   // ลำแสงของช่องที่กด
        const p1 = 1, p0 = pOf(1.6), hw = (ROAD.hw * 2) / LANES / 2 * 0.92, c = LANE_COL[l];
        g.save(); g.globalAlpha = Math.max(lit ? 0.55 : 0, fl * 0.7);
        g.beginPath(); g.moveTo(laneX(l, p1) - hw * p1, yOf(p1)); g.lineTo(laneX(l, p0) - hw * p0, yOf(p0)); g.lineTo(laneX(l, p0) + hw * p0, yOf(p0)); g.lineTo(laneX(l, p1) + hw * p1, yOf(p1)); g.closePath();
        const gr = g.createLinearGradient(0, yOf(p0), 0, yOf(p1)); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, c.glow); g.fillStyle = gr; g.fill(); g.restore();
      }
      const sp = padSpr[l][lit || fl > 0.5 ? 1 : 0], w = BTN_W * 1.5, h = BTN_H * 1.7, x = laneX(l, 1);
      g.save(); g.translate(x, ROAD.y1); g.transform(1, 0, (x - ROAD.cx) / (ROAD.y1 - ROAD.yh), 1, 0, 0);
      g.drawImage(sp, -w / 2, -h / 2, w, h);
      if (hover) { g.font = '700 26px Mali, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(KEY_LABEL[l], 0, BTN_H * 0.62); }
      g.restore();
    }
  }
  function drawText(txt, x, y, size, fill, strokeW = 12) {
    g.font = `700 ${size}px Mali, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(110,40,140,.35)'; g.shadowBlur = 14; g.shadowOffsetY = 4;
    g.lineWidth = strokeW; g.strokeStyle = '#FFFFFF'; g.strokeText(txt, x, y); g.shadowColor = 'transparent';
    g.fillStyle = fill; g.fillText(txt, x, y);
  }
  function drawHudText(T) {
    const t = nowS();
    if (combo >= 3 && !over) {
      const b = clamp(1 - (t - comboBump) / 0.18, 0, 1), s = 1 + b * 0.16;
      g.save(); g.translate(ROAD.cx, 318); g.scale(s, s);
      // เลขคอมโบชมพูเข้มไล่ลงบานเย็น ขอบขาว (เดิมขาวล้วนกลืนกับทางสีม่วง · ผู้ใช้ 18 ธ.ค.)
      const gr = g.createLinearGradient(0, -56, 0, 30); gr.addColorStop(0, '#FFA6D2'); gr.addColorStop(0.5, '#FF5CA8'); gr.addColorStop(1, '#D63E8C');
      drawText(String(combo), 0, -14, 96, gr, 16);
      laurel(g, -112, 56, 1.15, 1); laurel(g, 112, 56, 1.15, -1);
      drawText('COMBO', 0, 62, 40, '#D9668F', 10);
      g.restore();
    }
    if (judgeShow) {
      const k = (t - judgeShow.t) / 0.62; if (k > 1) { judgeShow = null; return; }
      const J = JUDGE[judgeShow.kind], s = outBack(Math.min(1, k * 5)) * (judgeShow.kind === 'miss' ? 0.86 : 1), a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      g.save(); g.globalAlpha = a; g.translate(ROAD.cx, 600 - (judgeShow.kind === 'miss' ? k * 20 : 0)); g.scale(s, s);
      const gr = g.createLinearGradient(-160, 0, 160, 0); gr.addColorStop(0, J.fill[0]); gr.addColorStop(1, J.fill[1]);
      drawText(J.txt, 0, 0, judgeShow.kind === 'perfect' ? 76 : 66, gr, 14);
      if (judgeShow.kind === 'perfect') for (const sg of [-1, 1]) pawIcon(g, sg * 220, -4, 2.2, '#C77BEA', 0.95);
      g.restore();
    }
    void T;
  }
  function drawFx() {
    for (const f of fx) {
      if (f.t < 0) continue;
      const k = f.t / f.life;
      if (f.k === 'ring') { g.save(); g.globalAlpha = 0.85 * (1 - k); g.strokeStyle = f.c; g.lineWidth = 10 * (1 - k) + 2; g.beginPath(); g.ellipse(f.x, f.y, 90 + k * 110, 40 + k * 46, 0, 0, TAU); g.stroke(); g.restore(); }
      else if (f.k === 'star') { g.save(); g.globalAlpha = 1 - k; g.translate(f.x, f.y); g.rotate(k * 4); g.fillStyle = f.c; star4(g, f.s * (1 - k * 0.4)); g.restore(); }
      else if (f.k === 'note') { g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; g.translate(f.x + Math.sin(f.t * 5) * 8, f.y); g.rotate(f.r + Math.sin(f.t * 4) * 0.15); g.fillStyle = f.c; noteGlyph(g, f.s); g.restore(); }
      else if (f.k === 'heart') { g.save(); g.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; g.translate(f.x, f.y); g.rotate(f.r); heartPath(g, f.s); g.fillStyle = f.c; g.fill(); g.restore(); }
    }
  }
  function drawLights(pulse) {
    g.save(); g.globalCompositeOperation = 'lighter';
    LIGHTS.forEach(([x, y], i) => { const a = 0.18 + pulse * 0.4 * ((i % 2) ? 1 : 0.7); const gr = g.createRadialGradient(x, y, 0, x, y, 80); gr.addColorStop(0, `rgba(255,236,170,${a})`); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.fillRect(x - 80, y - 80, 160, 160); });
    g.restore();
  }
  function drawThanks() {
    const k0 = nowS() - overAt;
    kits.forEach((k, i) => {
      const kk = clamp((k0 - 0.25 - i * 0.15) / 0.3, 0, 1); if (kk <= 0) return;
      const s = outBack(kk), x = k.seat.x + (k.seat.x > ROAD.cx ? -20 : 30), y = k.seat.y - 470 * k.seat.s;
      g.save(); g.translate(x, y); g.scale(s, s);
      g.font = '700 34px Mali, sans-serif'; const txt = i % 2 ? 'สนุกจัง ♥' : 'ขอบคุณนะ ♥', w = g.measureText(txt).width + 44;
      g.shadowColor = 'rgba(120,50,140,.3)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = '#FFFFFF';
      g.beginPath(); g.roundRect(-w / 2, -34, w, 64, 32); g.moveTo(-14, 28); g.lineTo(0, 50); g.lineTo(14, 28); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#B0458A'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 0);
      g.restore();
    });
  }
  function draw() {
    tickSprites();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    if (!D) return;
    const T = songT(), pulse = running ? beatPulse(T) : 0;
    g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr); g.imageSmoothingQuality = 'high';
    drawLights(pulse);
    const order = kits.slice().sort((a, b) => a.seat.y - b.seat.y);
    for (const k of order) {
      drawKit(k, T, pulse);
      if (k.seat.prop === 'piano') { const pf = img('melody-piano'); if (pf) g.drawImage(pf, ...PIANO_FRONT); drawPianoPaws(k, T); }
    }
    if (!kits.some((k) => k.seat.prop === 'piano')) { const pf = img('melody-piano'); if (pf) g.drawImage(pf, ...PIANO_FRONT); }
    g.setTransform(1, 0, 0, 1, 0, 0); if (roadCv) g.drawImage(roadCv, 0, 0);
    g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr);
    // เส้นจังหวะบนทาง (ไหลลงมาพร้อมโน้ต ทุกห้อง)
    if (running || pausedAt >= 0) {
      const L = song.speed;
      for (let b = Math.ceil(T / D.bar) * D.bar; b - T < L; b += D.bar) { const z = (b - T) / L * ROAD.Z, p = pOf(z); g.strokeStyle = `rgba(255,230,250,${0.28 * clamp((ROAD.Z - z) * 1.5, 0, 1)})`; g.lineWidth = 3 * p; g.beginPath(); g.moveTo(ROAD.cx - ROAD.hw * p, yOf(p)); g.lineTo(ROAD.cx + ROAD.hw * p, yOf(p)); g.stroke(); }
      drawNotes(T);
    }
    drawPads();
    drawFx();
    drawHudText(T);
    if (over) drawThanks();
  }

  // ═══════════════ อินพุต ═══════════════
  function laneAt(sx, sy) {
    const [x, y] = toField(sx, sy); if (y < 330) return -1;
    const p = clamp((y - ROAD.yh) / (ROAD.y1 - ROAD.yh), 0.5, 1.2), rel = (x - ROAD.cx) / (ROAD.hw * p);
    if (Math.abs(rel) > 1.35) return -1;
    return clamp(Math.floor(((rel + 1) / 2) * LANES), 0, LANES - 1);
  }
  return {
    resize, reset, step, draw, roomBox,
    /** เรียกตอนผู้เล่นกดปุ่ม (เบราว์เซอร์ให้เปิดเสียงเฉพาะตอนนั้น) */
    prime: ensureAudio,
    start() { ensureAudio(); startPerf = nowS() + 0.06; running = true; over = false; started = true; pausedAt = -1; syncClock(); schedule(); },
    pause() {
      if (!running) return;
      pausedAt = songT(); running = false; synth?.cut();
      for (let l = 0; l < LANES; l++) if (holding[l]) endHold(l, true);
      down.fill(0); ptr.clear();
    },
    resume() {
      if (running || over || !started) return;
      ensureAudio();
      const back = Math.max(-0.2, pausedAt - D.beat * 2);
      startPerf = nowS() - back; running = true; pausedAt = -1;
      accIdx = D.acc.findIndex((e) => e.t >= back); if (accIdx < 0) accIdx = D.acc.length;
      syncClock();
    },
    stop() { running = false; synth?.cut(); voices.forEach((v) => v?.release()); voices.fill(null); },
    close() { this.stop(); synth?.close(); synth = null; ctx = null; },
    /** สัมผัส/เมาส์: type down | up | cancel · perf = event.timeStamp (มิลลิวินาที) */
    pointer(type, id, sx, sy, perf) {
      const at = (perf || performance.now()) / 1000;
      if (type === 'move') return;
      if (type === 'down') { const l = laneAt(sx, sy); if (l < 0) return; ptr.set(id, l); press(l, at); }
      else if (ptr.has(id)) { const l = ptr.get(id); ptr.delete(id); release(l, at); }
    },
    keys: KEYS,
    key(code, isDown, perf, rep) {
      const l = KEYS.indexOf(code); if (l < 0) return false;
      if (rep) return true;
      const at = (perf || performance.now()) / 1000;
      if (isDown) press(l, at); else release(l, at);
      return true;
    },
    get running() { return running; }, get over() { return over; },
    get left() { return D ? Math.max(0, D.songEnd - Math.max(0, songT())) : 0; },
    get progress() { return D ? clamp(songT() / D.songEnd, 0, 1) : 0; },
    get score() { return score; }, get combo() { return combo; }, get best() { return best; }, get song() { return song; },
    get u() { return u; },
    /** ทดสอบ: โน้ตที่ใกล้เส้นตีที่สุดที่ยังไม่ตัดสิน → { lane, dt } */
    upcoming: () => { const T = songT(); return notes.filter((n) => !n.judged && n.t - T < 0.5).slice(0, 4).map((n) => ({ lane: n.lane, dt: n.t - T, hold: n.hold, end: n.end - T })); },
    padAt: (lane) => ({ x: ox + laneX(lane, 1) * u, y: oy + ROAD.y1 * u }),
  };
}
