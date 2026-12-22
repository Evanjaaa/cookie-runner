// src/town/bath/paint.js — วาดฉากอาบน้ำลงผ้าใบ (อ่านสภาพจาก S ของ scene.js อย่างเดียว ไม่แก้กติกา ยกเว้น S.hint และตำแหน่งเป็ด)
// ลำดับชั้น: พรม → อ่างด้านหลัง → ผิวน้ำ (water.js) → น้อง+ฟอง → ตัวใต้น้ำ/เป็ด/ฟองลอย → อ่างด้านหน้า → ฟองล้น → น้องที่ออกมาแล้ว → กล่อง/เครื่องมือ → ประกาย
import { catSprite, tickSprites, idleSprites, BOX_W, FOOT, PAD } from '../feed/cat-sprites.js';
import { scentOf } from '../../soaps.js';
import { ART, img, tickArt, foamSet, FOAM, HOLES, pumpPose } from './art.js';
import { tone } from '../care-light.js';
import { clamp, lerp, ease, outBack, catW, CAT_H, CS, PUMPS } from './scene.js';

const TAU = Math.PI * 2, N = FOAM.length;
const heartPath = (g, s) => { g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.15, -s * 0.75, -s * 1.15, 0, -s * 0.38); g.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.5, -s * 0.15, 0, s * 0.9); };
const starPath = (g, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); };

export function createPainter({ cv, S, toolS, boxAt, face, waterY, inner, canWork, tubW }) {
  const g = cv.getContext('2d'), { tub, L, B } = S, inks = () => scentOf(S.scent).c.map((c) => tone(S.light, c));   // สีเจลตามแสงห้อง
  /** ชิ้นที่หน้าตาเดิมทุกเฟรม (ไล่สี/เงาเบลอ) วาดเก็บไว้ครั้งเดียวแล้วแปะซ้ำ */
  const BK = new Map(), baked = (key, w, h, fn) => { let c = BK.get(key); if (!c) { if (BK.size > 40) BK.clear(); c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); fn(c.getContext('2d')); BK.set(key, c); } return c; };
  const pic = (n, x, y, w, h) => { const im = img(n); if (im) g.drawImage(im, x, y, w, h); };
  /** เงานุ่มสีม่วงพลัมหลังน้อง ให้ตัดกับฉาก (แบบเดียวกับหน้าให้อาหาร) */
  function shade(x, y, rx, ry, a) {
    if (a <= 0.005) return;
    const s = S.light.shade, c = baked(`shade${s}`, 256, 256, (d) => { const q = d.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, `rgba(${s},1)`); q.addColorStop(0.45, `rgba(${s},.62)`); q.addColorStop(0.75, `rgba(${s},.2)`); q.addColorStop(1, `rgba(${s},0)`); d.fillStyle = q; d.fillRect(0, 0, 256, 256); });
    const was = g.globalAlpha; g.globalAlpha = a; g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = was;
  }
  /** เงาฟุ้งของของชิ้นนั้น (ภาพ name วางที่ x,y,w,h ในพิกัดที่หมุน r ย่อ s อยู่) — เงาเบลออบครั้งเดียวต่อขนาด ไม่เบลอใหม่ทุกเฟรม · blur/off = หน่วยฉาก */
  function cast(name, x, y, w, h, s, r, blur, off, col) {
    const im = img(name); if (!im) return;
    const dv = S.u * S.dpr, k = s * dv, b = blur * dv, pad = Math.ceil(b * 1.3) + 2, W = w * k + pad * 2, H = h * k + pad * 2;
    const c = baked(`cast|${name}|${Math.round(k * 400)}|${Math.round(b * 4)}`, W, H, (d) => { d.imageSmoothingQuality = 'high'; d.shadowColor = col; d.shadowBlur = b; d.shadowOffsetX = W + 50; d.drawImage(im, pad - W - 50, pad, w * k, h * k); });
    g.drawImage(c, x - pad / k + Math.sin(r) * off / s, y - pad / k + Math.cos(r) * off / s, c.width / k, c.height / k);
  }
  /** ก้อนฟองหนึ่งก้อน กลางอยู่ที่ x,y */
  const puff = (set, i, x, y, s) => { const F = ART.foam; g.drawImage(set[i % 6], x - F.cx * s, y - F.cy * s, F.w * s, F.h * s); };

  // ═══════════════ น้อง ═══════════════
  const hopK = (a) => { const t = S.T - a.hop; return a.mode !== 'leap' && t < 0.9 ? Math.abs(Math.sin(clamp(t / 0.45, 0, 2) * Math.PI)) * (t < 0.45 ? 1 : 0.5) : 0; };
  /** พิกัดตัวน้อง (หน่วยจิบิ จากเท้า) — ของที่เกาะตัว (ฟอง เจล ผ้า คราบ) วาดในนี้ ไหวไปด้วยกันทั้งก้อน */
  function onCat(a, fn) {
    const sh = S.T - a.shake, tr = sh < 0.8 ? Math.sin(sh * 46) * 0.13 * Math.sin((sh / 0.8) * Math.PI) : 0, tub0 = a.mode === 'tub', k = a.sy * (1 + a.sq) * (tub0 ? 1 + Math.sin(S.T * 2.3 + a.bowl * 1.9) * 0.012 : 1);   // แช่น้ำอยู่ = หายใจด้วยการยืดหดทั้งตัว + โยกเบา ๆ ตามน้ำ (ลื่นทุกเฟรม ไม่ต้องสร้างภาพใหม่)
    g.save(); g.translate(a.x, a.y - hopK(a) * (a.mode === 'tub' ? 30 : 58) * a.s); g.rotate(a.rot + a.lean + tr + (tub0 ? Math.sin(S.T * 1.15 + a.bowl * 2.4) * 0.009 : 0)); g.scale(a.s * (1 + (1 - k) * 0.7), a.s * k); fn(); g.restore();
  }
  const HIT = { open: 0, ear: -0.15, mouth: 0.25 }, RUB = (m) => ({ open: 0, ear: 0.05, mouth: m }), SHAKE = (e) => ({ open: 0, mouth: 0.25, ear: e * 0.15 });
  function faceOf(a) {
    const { T } = S, hit = T - a.hitT < 0.3, rubd = T - a.rubT < 0.45, hap = T - a.happy < 1.7 || S.ended, up = T - a.hop < 1.3;
    if (a.mode === 'leap') return { mouth: 0.5 };
    if (hap) return { open: up || S.ended ? 0 : undefined, mouth: up ? 0.55 + Math.sin(T * 14) * 0.25 : 0.3 };
    if (T - a.shake < 0.85) return SHAKE(Math.round(Math.sin((T - a.shake) * 40)));
    if (S.page === 1) return { ear: a.sel ? 0.05 : 0, mouth: a.meow != null && T - a.meow < 0.75 ? Math.sin(((T - a.meow) / 0.75) * Math.PI) * 1.05 : 0 };
    if (hit) return HIT;
    if (rubd) return RUB(0.3 + Math.sin(T * 9 + a.bowl) * 0.25);
    if (S.page !== 3) return {};
    const b = B.ph !== 'off' ? boxAt() : L.k ? L : a, soggy = a.wet > 0.5;
    return { gaze: { x: clamp((b.x - a.x) / 420, -1, 1), y: clamp((b.y - a.y + 200 * a.s) / 320, -1, 1) }, puppy: soggy && S.stage !== 'scrub' ? 1 : 0, ear: soggy ? -0.05 : 0 };
  }
  /** แสงเข้าตัวน้องจากทางไหน (หน้าต่างอยู่หลังอ่างเยื้องขวา) — ปัดเป็นขั้น คิดจากที่นั่งปลายทาง ภาพน้องจะได้ไม่ต้องทำใหม่ระหว่างเดิน */
  function litOf(a) {
    const E = S.light; if (!(E.a > 0)) return null;
    const R = ART.room, k = Math.max(1, S.SH / R.h), n = S.queue.length, i = S.queue.indexOf(a), x = S.page === 1 || i < 0 ? a.tx : S.SW / 2 + (i - (n - 1) / 2) * 300 * tub.tz, wx = R.wx * k - 40 - (S.page === 1 ? 0 : R.w * k - S.SW - 80);
    const q = Math.round(clamp((wx - x) / 720, -0.75, 0.75) * 4) / 4; return (LT[q] ??= { ux: q, L: E }).L === E ? LT[q] : (LT[q] = { ux: q, L: E });
  }
  const LT = {};
  /** คำสั่งขอภาพน้องตอนนี้ · แช่น้ำ/กำลังเด้ง = หยุดท่าหายใจ-หางไว้ที่ภาพเดิม (a.ct) แล้วเดินต่อจากจุดเดิม ไม่กระตุก */
  function want(a, fx) {
    const k = S.u * S.dpr, to = a.mode === 'mat' ? a.ts : a.mode === 'floor' ? a.s : CS[tub.n] * tub.tz;
    return { lit: litOf(a), look: a.look, t: a.ct, tb: S.T * 60 + a.bowl * 137, px: to * k, shadow: a.alpha < 0.98 ? 0 : 18 * k, ...fx };
  }
  /** ทำภาพหน้าที่กำลังจะใช้ไว้ก่อนทีละภาพ ตอนที่เฟรมนั้นว่าง — เริ่มฉีด/ถู/สะบัดตัวแล้วไม่สะดุด */
  let wi = 0, odd = 0, wkey = '', left = 0;
  function warm() {
    if (S.page !== 3 || !idleSprites() || (odd = (odd + 1) % 3) || Math.abs(tub.z - tub.tz) > 0.004) return;
    const st = S.stage, list = st === 'wet' ? [[HIT, 0], [HIT, 1]] : st === 'bar' || st === 'pump' || st === 'unbox' || st === 'scrub' ? [[RUB(0.05), 1], [RUB(0.25), 1], [RUB(0.5), 1], [HIT, 1]] : st === 'rinse' ? [-1, 0, 1].flatMap((e) => [[SHAKE(e), 1], [SHAKE(e), 0]]) : [];
    const n = list.length * S.queue.length, key = `${st}|${S.u}|${S.queue.length}`; if (key !== wkey) { wkey = key; left = n; }
    while (left > 0 && idleSprites()) { left--; wi = (wi + 1) % n; const a = S.queue[wi % S.queue.length], [fx, wet] = list[Math.floor(wi / S.queue.length)]; if (a.mode === 'tub') catSprite({}, { ...want(a, fx), wet: !!wet }); }
  }
  function drawCat(a) {
    if (a.alpha < 0.01 || !(a.s > 0)) return;
    const fx = faceOf(a), sleepy = a.st === 'wait' && S.page === 1;
    a.ct ??= S.T * 60 + a.bowl * 137; if (a.mode !== 'tub' && !(a.mode === 'floor' && S.T - a.hop < 1.3)) a.ct += Math.max(0, S.T - (a.lt ?? S.T)) * 60; a.lt = S.T;
    const o = { ...want(a, fx), sleep: sleepy, leap: a.leap, right: a.leap && a.right };
    // ภาพสำเร็จจาก cat-sprites.js: ตัวแห้ง + ตัวเปียกซ้อนกัน จางข้ามกันตามความเปียก
    a.o = o; const dry = a.wet < 0.99 ? catSprite(a.m0, o) : null, wet = a.wet > 0.01 ? catSprite(a.m1, { ...o, wet: true }) : null;
    onCat(a, () => {
      const al = a.alpha, put = (sp, q) => { if (!sp) return; g.globalAlpha = al * q; g.drawImage(sp.cv, -(BOX_W / 2 + PAD), -(FOOT + PAD), sp.cv.width / sp.px, sp.cv.height / sp.px); };
      put(dry, 1); put(wet, dry ? ease(a.wet) : 1);
      if (a.dirt > 0.02 && !a.leap) { g.globalAlpha = al * a.dirt * (sleepy ? 0 : 1); smudge(); }
      if (a.cap > 0.01 && !a.leap) { const C = ART.cap, s = 0.66; g.globalAlpha = al * Math.min(1, a.cap * 1.6); pic(`cap-${a.bowl % 5}`, -(C.w / 2) * s, -298 - C.by * s - (1 - a.cap) * 150, C.w * s, C.h * s); }
      g.globalAlpha = al; drawRuns(a); g.globalAlpha = al; if (a.gel > 0.02) drawGel(a); drawFoam(a);
    });
    if (!sleepy) return;
    g.save(); g.fillStyle = '#7A1F9A'; g.textAlign = 'center';
    for (let i = 0; i < 3; i++) { const q = (S.T * 0.42 + i / 3) % 1; g.globalAlpha = a.alpha * Math.sin(q * Math.PI) * 0.9; g.font = `700 ${18 + q * 18}px Mali, sans-serif`; g.fillText('z', a.x - 110 * a.s - q * 34, a.y - CAT_H * a.s * 0.86 - q * 62); }
    g.restore();
  }
  /** คราบมอมแมม (จางไปตอนถู) */
  function smudge() {
    const c = baked('smudge', 260, 300, (d) => {
      for (const [x, y, rx, ry, r] of [[-92, -252, 24, 16, -0.4], [98, -158, 22, 14, 0.3], [34, -292, 22, 12, 0.2], [-104, -158, 14, 10, 0], [-46, -70, 24, 15, 0.5], [52, -44, 20, 14, -0.3]]) {
        d.save(); d.translate(x + 130, y + 315); d.rotate(r); d.scale(rx, ry); const q = d.createRadialGradient(0, 0, 0.1, 0, 0, 1); q.addColorStop(0, 'rgba(128,88,66,.62)'); q.addColorStop(0.6, 'rgba(128,88,66,.4)'); q.addColorStop(1, 'rgba(128,88,66,0)'); d.fillStyle = q; d.beginPath(); d.arc(0, 0, 1, 0, TAU); d.fill(); d.restore();
      }
    });
    g.drawImage(c, -130, -315);
  }
  /** สบู่เหลวบนหัว: ก้อนเจลย้วย ๆ ใหญ่ขึ้นตามจำนวนปั๊ม */
  function drawGel(a) {
    const [lt, mid, dk] = inks(), k = clamp(a.gel / PUMPS, 0, 1), w = 26 + 46 * k, h = 12 + 22 * k, wob = Math.sin(S.T * 7 + a.bowl) * 1.5;
    g.save(); g.translate(0, -306); const q = g.createLinearGradient(0, -h, 0, h + 24); q.addColorStop(0, lt); q.addColorStop(0.5, mid); q.addColorStop(1, dk); g.fillStyle = q; g.globalAlpha *= 0.94;
    g.beginPath(); g.moveTo(-w, 4); g.bezierCurveTo(-w, -h * 0.9, -w * 0.4, -h * 1.5 + wob, 0, -h * 1.6 + wob); g.bezierCurveTo(w * 0.4, -h * 1.5 + wob, w, -h * 0.9, w, 4);
    g.bezierCurveTo(w * 1.02, 12 + 18 * k, w * 0.72, 14 + 24 * k, w * 0.62, 10); g.bezierCurveTo(w * 0.4, 8, w * 0.36, 16 + 30 * k + wob, w * 0.16, 14 + 24 * k); g.bezierCurveTo(0, 8, -w * 0.14, 10, -w * 0.3, 12 + 12 * k); g.bezierCurveTo(-w * 0.46, 20 + 16 * k, -w * 0.92, 18 + 12 * k, -w, 4); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.88)'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w * 0.66, -h * 0.5); g.quadraticCurveTo(-w * 0.44, -h * 1.12, -w * 0.12, -h * 1.22); g.stroke(); g.restore();
  }
  /** น้ำใสหนึ่งชุดเส้น: ขอบเข้มโปร่ง → เนื้อใส → แสงสะท้อนเส้นบาง · path(dx) วาดเส้นทางเลื่อนไป dx */
  function clear(w, al, path) {
    const a = g.globalAlpha; g.globalAlpha = a * al;
    g.strokeStyle = 'rgba(92,150,204,.34)'; g.lineWidth = w + 1.1; path(0.3);
    g.strokeStyle = 'rgba(222,242,252,.7)'; g.lineWidth = w; path(0);
    g.strokeStyle = 'rgba(255,255,255,.98)'; g.lineWidth = Math.max(0.8, w * 0.36); path(-w * 0.2);
    g.globalAlpha = a;
  }
  const DROP = (d) => {   // หยดน้ำใส: กลางโปร่ง ขอบเข้มบาง แสงสะท้อนบนซ้าย + แสงหักเหล่างขวา
    const q = d.createRadialGradient(36, 36, 0, 36, 36, 32); q.addColorStop(0, 'rgba(236,249,255,.3)'); q.addColorStop(0.6, 'rgba(204,232,249,.36)'); q.addColorStop(0.9, 'rgba(120,176,220,.58)'); q.addColorStop(1, 'rgba(104,160,208,.34)'); d.fillStyle = q; d.beginPath(); d.arc(36, 36, 32, 0, TAU); d.fill();
    d.lineCap = 'round'; d.strokeStyle = 'rgba(255,255,255,.85)'; d.lineWidth = 6; d.beginPath(); d.arc(36, 36, 21, 0.2, 1.4); d.stroke(); d.fillStyle = '#FFFFFF'; d.beginPath(); d.ellipse(25, 23, 9, 6, -0.7, 0, TAU); d.fill();
  };
  /** สายน้ำไหลลงตามตัว */
  function drawRuns(a) {
    if (!a.runs.length) return;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const X = (q, y) => q.r * catW(y) + Math.sin(y * 0.05 + q.p) * 4.5 + Math.sin(y * 0.017 + q.p * 3) * 5, path = (k0) => (dx) => { g.beginPath(); for (const q of a.runs) { const y1 = Math.min(q.end, q.y), y0 = Math.min(y1, lerp(q.y - q.l, y1, k0)); for (let i = 0; i <= 5; i++) { const y = lerp(y0, y1, i / 5), x = X(q, y) + dx; if (i) g.lineTo(x, y); else g.moveTo(x, y); } } g.stroke(); };
    clear(1.5, 0.5, path(0)); clear(2.8, 0.55, path(0.55));   // หางเรียว → หัวหนา
    const m = baked('drop', 72, 72, DROP); g.globalAlpha *= 0.9; for (const q of a.runs) if (q.y < q.end) { const s = 4.4 * q.w; g.drawImage(m, X(q, q.y) - s, q.y - s * 1.25, s * 2, s * 2.5); }
    g.restore();
  }
  /** ก้อนฟองบนตัว: แต่ละก้อนหยุ่นตามสปริงของมัน (scene.js stepFoam) · ตอนล้างมีก้อนไหลลงตามตัว · เม็ดฟองใสผุดแล้วแตก */
  function drawFoam(a) {
    const set = a.fsum > 0.02 || a.slips.length || a.foam.some((f) => f.f > 0.03) ? foamSet(S.scent) : null; if (!set) return;
    for (let i = 0; i < N; i++) {
      const q = a.foam[i], f = q.f; if (f < 0.03) continue;
      const [x, y, r] = FOAM[i], s = (r / ART.foam.r) * 1.3 * (0.35 + 0.65 * Math.min(1.08, outBack(Math.min(1, f), 1.2))), j = Math.sin(S.T * 2.2 + i * 1.7) * 1.6;
      g.globalAlpha = a.alpha * Math.min(1, f * 2.6) * 0.96; puff(set, i * 5 + a.bowl, x + j + q.ox, y + j * 0.6 + q.oy, s);
    }
    for (const q of a.slips) { const k = clamp((q.y - q.y0) / (-50 - q.y0 || 1), 0, 1), F = ART.foam, s = (q.s / F.r) * 1.2 * (1 - k * 0.35); g.globalAlpha = a.alpha * (0.95 - k * 0.45); g.save(); g.translate(q.r * catW(q.y), q.y); g.scale(1 - k * 0.12, 1 + q.v / 900); g.drawImage(set[q.i % 6], -F.cx * s, -F.cy * s, F.w * s, F.h * s); g.restore(); }
    for (const p of a.pops) {
      const q = a.foam[p.i]; if (q.f < 0.3) continue; const k = p.t / p.life, pop = k > 0.93, s = p.s * outBack(Math.min(1, p.t / 0.35)) * (pop ? 1.25 : 1) * (1 + Math.sin(p.t * 9) * 0.04);
      g.globalAlpha = a.alpha * (pop ? 0.45 : 0.95); pic('bubble', FOAM[p.i][0] + p.dx + q.ox - s, FOAM[p.i][1] + p.dy + q.oy - s - p.t * 5, s * 2, s * 2);
    }
  }
  function drawMat(a) {
    const al = a.alpha * (a.matA ?? 1); if (al < 0.01) return;
    const M = ART.mat, s = a.ts * 0.8, y = a.ty - 14 * a.ts;
    if (a.glow > 0.01) {   // เลือกแล้ว: วงแสงมิ้นต์รอบพรม
      g.save(); g.translate(a.tx, y); g.scale(1, 0.36); g.globalAlpha = a.glow * (0.85 + Math.sin(S.T * 4) * 0.12); const r = g.createRadialGradient(0, 0, 120 * s, 0, 0, 300 * s); r.addColorStop(0, 'rgba(120,240,214,.95)'); r.addColorStop(0.6, 'rgba(150,246,226,.6)'); r.addColorStop(1, 'rgba(170,250,235,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 300 * s, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 7 * s; g.setLineDash([26 * s, 20 * s]); g.lineDashOffset = -S.T * 40; g.beginPath(); g.arc(0, 0, 250 * s, 0, TAU); g.stroke(); g.restore();
    }
    g.save(); g.globalAlpha = al; pic(`mat-${a.bowl % 5}`, a.tx - M.cx * s, y - M.cy * s, M.w * s, M.h * s); g.restore();
  }

  // ═══════════════ อ่าง / น้ำ / ฟองในอ่าง ═══════════════
  function tubPic(side) { const A = ART.tub, w = A.rx[tub.n] * 2 + A.pad * 2, z = tub.z; pic(`tub-${tub.n}-${side}`, tub.x - (w / 2) * z, tub.y - A.y * z + tub.bump, w * z, A.h * z); }
  /** วงรีปลายมนยาวตามอ่าง */
  function capsule(x, y, rx, ry) {
    const e = Math.min(rx, 190 * tub.z), k = e * 0.45;
    g.beginPath(); g.moveTo(x - rx, y); g.bezierCurveTo(x - rx, y - ry * 0.55, x - rx + k, y - ry, x - rx + e, y - ry); g.lineTo(x + rx - e, y - ry); g.bezierCurveTo(x + rx - k, y - ry, x + rx, y - ry * 0.55, x + rx, y); g.bezierCurveTo(x + rx, y + ry * 0.55, x + rx - k, y + ry, x + rx - e, y + ry); g.lineTo(x - rx + e, y + ry); g.bezierCurveTo(x - rx + k, y + ry, x - rx, y + ry * 0.55, x - rx, y); g.closePath();
  }
  const RING = (a) => (97 + Math.sin(S.T * 2 + a.bowl) * 2) * a.s, sitting = () => S.queue.filter((a) => a.mode === 'tub').sort((a, b) => a.x - b.x);
  /** ผิวน้ำทั้งอ่าง (วาดก่อนน้อง) */
  function drawSurface() {
    const z = tub.z, cx = tub.x, cy = tub.y + 20 * z + tub.bump, rx = inner(), ry = 40 * z, lt = S.scent ? scentOf(S.scent).c[0] : '#FFFFFF', mix = (i) => 1 - (1 - parseInt(lt.slice(i, i + 2), 16) / 255) * 0.55, dv = S.u * S.dpr;
    const c = S.water.paint(rx * 2 * dv, ry * 2 * dv, tub.foam, [mix(1), mix(3), mix(5)], S.light.water), hi = S.light.line;
    g.save(); capsule(cx, cy, rx, ry); g.clip();
    if (c) g.drawImage(c, cx - rx, cy - ry, rx * 2, ry * 2); else { const f = g.createLinearGradient(0, cy - ry, 0, cy + ry), { base, deep } = S.light.water, at = (d, al) => `rgba(${base.map((v, i) => Math.round((v - deep[i] * d) * 255))},${al})`; f.addColorStop(0, at(0.85, 0.86)); f.addColorStop(1, at(0.1, 0.7)); g.fillStyle = f; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); }
    const q = g.createLinearGradient(0, cy - ry, 0, cy + ry); q.addColorStop(0, 'rgba(84,120,190,.3)'); q.addColorStop(0.2, 'rgba(110,160,215,0)'); q.addColorStop(0.9, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.5)'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);   // เงาขอบอ่างด้านใน / แสงขอบหน้า
    g.restore();
    g.save(); g.globalAlpha = 0.8; g.strokeStyle = hi; g.lineWidth = 2.4 * z; capsule(cx, cy, rx - 1.5 * z, ry - 1.5 * z); g.stroke(); g.restore();   // น้ำเกาะขอบ
  }
  /** น้องที่แช่อยู่ = เห็นแค่เหนือผิวน้ำ (น้ำโค้งรอบพุง) ส่วนใต้น้ำวาดแยกใน drawSunk */
  function aboveWater(a) { const wy = waterY(); g.beginPath(); g.rect(-60, wy - 1400, S.SW + 120, 1400); g.ellipse(a.x, wy, RING(a), 19 * tub.z, 0, 0, TAU); g.clip(); }
  /** ตัวส่วนที่จมน้ำ: มองผ่านน้ำใส — หักเหให้ดูตื้นขึ้นนิด ส่ายตามคลื่น */
  function drawSunk(a) {
    const z = tub.z, wy = waterY(), w = RING(a), l = a.x - 170 * a.s, r = a.x + 170 * a.s, o = a.o; if (!o) return;
    const sp = catSprite(a.wet > 0.5 ? a.m1 : a.m0, a.wet > 0.5 ? { ...o, wet: true } : o); if (!sp) return;
    g.save(); g.beginPath(); g.moveTo(l, wy); g.lineTo(a.x - w, wy); g.ellipse(a.x, wy, w, 19 * z, 0, Math.PI, 0, true); g.lineTo(r, wy); g.lineTo(r, wy + 60 * z); g.lineTo(l, wy + 60 * z); g.closePath(); g.clip();
    capsule(tub.x, tub.y + 20 * z + tub.bump, inner(), 40 * z); g.clip();
    const X = -(BOX_W / 2 + PAD), Y = FOOT + PAD, y0 = -62, k = 1.15, lx = (a.x - tub.x) / z, sy = (Y + y0) * sp.px, sh = Math.min(sp.cv.height - sy, 92 * sp.px), tl = S.water.level(lx - 70, 16) - S.water.level(lx + 70, 16);
    onCat(a, () => { g.globalAlpha = a.alpha * 0.56; g.translate(0, y0); g.transform(1 + Math.sin(S.T * 1.7 + a.bowl) * 0.012, 0, Math.sin(S.T * 2.3 + a.bowl * 1.3) * 0.045 + clamp(tl * 0.05, -0.14, 0.14), 1 / k, 0, 0); g.drawImage(sp.cv, 0, sy, sp.cv.width, sh, X, 0, sp.cv.width / sp.px, sh / sp.px); });
    g.restore();
  }
  function drawWater() {
    const { T } = S, z = tub.z, wy = waterY(), cx = tub.x, cy = tub.y + 20 * z + tub.bump, rx = inner(), ry = 40 * z, sit = sitting(), at = (x, y) => S.water.level((x - cx) / z, (y - cy) / z) * z;
    for (const a of sit) drawSunk(a);
    g.save(); capsule(cx, cy, rx, ry); g.clip(); g.lineCap = 'round';
    for (const a of sit) {   // น้ำตึงผิวรอบตัว: เส้นเงาบาง + เส้นแสง
      const w = RING(a), up = at(a.x - w, wy) * 0.5;
      g.globalAlpha = 1; g.strokeStyle = 'rgba(70,132,186,.24)'; g.lineWidth = 4.5 * z; g.beginPath(); g.ellipse(a.x, wy + 2.6 * z + up, w, 19 * z, 0, 0.3, Math.PI - 0.3); g.stroke();
      g.strokeStyle = S.light.line; g.globalAlpha = 0.5; g.lineWidth = 3 * z; g.beginPath(); g.ellipse(a.x, wy + up, w, 19 * z, 0, 0.08, Math.PI - 0.08); g.stroke(); g.globalAlpha = 0.95; g.lineWidth = 2 * z; g.beginPath(); g.ellipse(a.x, wy + up, w, 19 * z, 0, 0.5, Math.PI - 0.9); g.stroke();
    }
    g.restore();
    // เป็ดยางลอยตามคลื่นจริง (แตะ = ร้อง)
    const D = ART.duck, ds = 0.64 * z, dx = cx + Math.min(rx - 58 * z, rx * 0.92) + Math.sin(T * 0.7) * 7 * z, lv = at(dx, wy + 20 * z), sl = at(dx + 26 * z, wy + 20 * z) - at(dx - 26 * z, wy + 20 * z), dy = wy + 22 * z + Math.sin(T * 1.8) * 2 * z + lv, qk = T - (tub.quack ?? -9);
    tub.dt = lerp(tub.dt || 0, clamp(sl / (52 * z), -0.2, 0.2), 0.2);
    g.save(); g.translate(dx, dy); g.rotate(Math.sin(T * 1.8 + 0.8) * 0.035 + tub.dt + (qk < 0.6 ? Math.sin(qk * 24) * 0.14 * (1 - qk / 0.6) : 0)); g.scale(-ds, ds); pic('duck', -D.w / 2, -D.wl, D.w, D.h); g.restore(); tub.dx = dx; tub.dy = dy - 60 * ds;
    const sf = tub.foam, set = sf < 0.02 ? null : foamSet(S.scent); if (!set) return;
    for (const a of sit) { const w = RING(a); for (let i = 0; i < 5; i++) { const t = 0.35 + i * 0.61, h = ((i * 53 + a.bowl * 17) % 10) / 10, k = clamp((sf * 1.3 - h * 0.5) * 1.6, 0, 1); if (k <= 0.02) continue; const x = a.x + Math.cos(t) * w, y = wy + Math.sin(t) * 19 * z; g.globalAlpha = k * 0.95; puff(set, i + a.bowl, x, y + at(x, y), (0.3 + h * 0.2) * z * (0.5 + 0.5 * k)); } }   // ฟองเกาะรอบตัว
    const n = Math.round(rx / (34 * z));   // ฟองลอยเรียงตามขอบน้ำด้านหน้า
    for (let i = 0; i <= n; i++) { const k = (i / n) * 2 - 1, h = ((i * 37) % 10) / 10, a = clamp((sf * 1.35 - h * 0.6) * 1.6, 0, 1); if (a <= 0.02) continue; const x = cx + k * (rx - 20 * z), y = cy + (ry - 4 * z) * Math.sqrt(Math.max(0, 1 - k * k * 0.82)); g.globalAlpha = a * 0.96; puff(set, i, x, y + at(x, y - 8 * z) + Math.sin(T * 1.4 + i) * 1.5 * z, (0.52 + h * 0.26) * z * (0.5 + 0.5 * a)); }
    g.globalAlpha = 1;
  }
  /** ฟองฟูล้นขอบอ่าง */
  function drawOver() {
    const k = clamp((tub.foam - 0.45) / 0.5, 0, 1), set = k <= 0.01 ? null : foamSet(S.scent); if (!set) return;
    const z = tub.z, rx = ART.tub.rx[tub.n] * z;
    [[-0.93, 34, 0.62], [-0.8, 58, 0.78], [-0.69, 72, 0.5], [0.12, 74, 0.5], [0.22, 78, 0.6], [0.62, 72, 0.56]].forEach(([px, dy, s0], i) => { const q = clamp(k * 1.5 - i * 0.08, 0, 1); if (q < 0.02) return; g.globalAlpha = Math.min(1, q * 2); puff(set, i * 2 + 1, tub.x + Math.min(px * rx, rx - 136 * z), tub.y + dy * z + tub.bump + Math.sin(S.T * 1.3 + i) * 1.5, s0 * z * outBack(q, 1.4)); });
    g.globalAlpha = 1;
  }

  // ═══════════════ เครื่องมือ ═══════════════
  /** สายน้ำจากรูฝักบัว: ใกล้รู = เส้นใสต่อเนื่อง → ไกลออกไปยืดขาดเป็นเม็ด (แต่ละท่อนย้อนตามทางที่ตกจริง) */
  function drawDrops() {
    if (!S.drops.length) return;
    const G = 1900, set = [[], [], []]; for (const d of S.drops) set[d.drip ? 2 : d.t < 0.07 ? 0 : d.t < 0.17 ? 1 : 2].push(d);
    g.save(); g.lineCap = 'round';
    set.forEach((list, i) => {
      if (!list.length) return;
      const path = (k) => (dx) => { g.beginPath(); for (const d of list) { const sp = Math.hypot(d.vx, d.vy) || 1, len = (d.drip ? Math.min(13, 4 + sp * 0.02) : lerp(60, 20, clamp((d.t - 0.05) / 0.2, 0, 1))) * k * d.w, q = Math.min(d.t, len / sp); g.moveTo(d.x + dx, d.y); g.lineTo(d.x - d.vx * q + dx, d.y - d.vy * q + 0.5 * G * q * q); } g.stroke(); };
      clear([2, 1.7, 1.7][i], [0.9, 0.85, 0.8][i], path(1)); if (i) clear([2.6, 3.6][i - 1], 0.92, path(0.42));   // หัวหยดหนากว่าหาง
    });
    g.restore();
  }
  function drawShower() {
    const A = ART.shower, M = ART.mount, s = toolS('shower'), k = outBack(clamp(L.in, 0, 1), 1.1), c = Math.cos(L.r), n = Math.sin(L.r), hx = (A.hx - A.w / 2) * s, hy = (A.hy - A.h / 2) * s;
    // สายฝักบัวอ่อน ๆ จากผนังขวา → ด้าม (ห้อยตามระยะ)
    const ex = L.x + hx * c - hy * n, ey = L.y + hx * n + hy * c, mx = S.SW - 34 + (1 - clamp(L.in * 1.6, 0, 1)) * 180 + L.out * 320, my = 214, far = Math.hypot(mx - ex, my - ey), sag = clamp(330 - far * 0.18, 60, 330);
    const hose = (col, w, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(ex + dx, ey + dy); g.bezierCurveTo(ex + dx + 90 * Math.cos(L.r - 0.9), ey + dy + 90 * Math.sin(L.r - 0.9), mx + dx - 60 - far * 0.1, my + dy + sag, mx + dx - 10, my + dy + 26); g.stroke(); };
    g.save(); g.lineCap = 'round'; hose('rgba(110,70,170,.2)', 24, 4, 10); hose(tone(S.light, '#C6A4E4'), 22); hose(tone(S.light, '#F8E9FB'), 16); g.setLineDash([3, 10]); g.lineCap = 'butt'; hose(tone(S.light, '#DDBFF0'), 16); g.setLineDash([]); g.lineCap = 'round'; hose('rgba(255,255,255,.85)', 3.5, -3, -3);
    pic('mount', mx - M.w / 2 - 14, my - M.h / 2, M.w, M.h); g.restore();
    g.save(); g.translate(L.x + (L.flow > 0.5 ? Math.sin(S.T * 60) * 0.9 : 0), L.y); g.rotate(L.r); g.scale(s * k, s * k); g.globalAlpha = L.out ? 1 - ease(L.out) : 1; cast('shower', -A.w / 2, -A.h / 2, A.w, A.h, s, L.r, 20, 12, 'rgba(96,60,160,.34)'); pic('shower', -A.w / 2, -A.h / 2, A.w, A.h); g.restore();
    drawDrops();   // น้ำอยู่หน้าหัวฝักบัว: ออกจากรูแล้วตกผ่านหน้าลงมา
    if (L.flow < 0.05) return;
    const F = face(), cs = Math.cos(F.a), sn = Math.sin(F.a); g.save(); g.globalAlpha = L.flow; g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath();   // น้ำปูดที่ปากรู
    for (const q of HOLES) { const x = F.x + (q[0] * cs - q[1] * sn) * F.s, y = F.y + (q[0] * sn + q[1] * cs) * F.s; g.moveTo(x + 3.2, y); g.ellipse(x, y, 3.4 * F.s, 2.2 * F.s, F.a, 0, TAU); } g.fill(); g.restore();
  }
  function drawTool() {
    if (L.k === 'shower') { drawShower(); return; }
    drawDrops(); if (!L.k) return;
    const s0 = toolS(), s = s0 * outBack(clamp(L.in, 0, 1), 1.3), held = L.hold && L.f, al = L.out ? 1 - ease(L.out) : 1, put = (n, x, y, w, h, r = L.r) => { cast(n, x, y, w, h, s0, r, held ? 12 : 22, held ? 6 : 16, 'rgba(96,50,140,.36)'); pic(n, x, y, w, h); };
    g.save(); g.translate(L.x, L.y); g.rotate(L.r); g.scale(s, s); g.globalAlpha = al;
    if (L.k === 'bar') { const A = ART.bar, p = L.pop != null ? clamp((S.T - L.pop) / 0.6, 0, 1) : 1; const r = (1 - ease(p)) * -TAU; if (p < 1) g.rotate(r); put(`bar-${S.scent}`, -A.cx, -A.cy, A.w, A.h, L.r + r); } else if (L.k === 'sponge') { const A = ART.sponge, q = clamp(Math.abs(L.vx) / 5000, 0, 0.12); g.scale(1 + q, 1 - q); put('sponge', -A.cx, -A.cy, A.w, A.h); } else { const Q = ART.pump, I = ART.liq, ox = -I.w / 2, oy = -I.h / 2, O = pumpPose(L.r, L.press); g.rotate(O.r - L.r); g.translate(0, O.dy - oy); g.scale(O.kx, O.ky); g.translate(0, oy); put('pump', ox + I.mx - Q.px, oy + I.my - Q.py + L.press * 34, Q.w, Q.h, O.r); put(`liq-${S.scent}`, ox, oy, I.w, I.h, O.r); }
    g.restore();
    const k = clamp(L.dist / 900, 0, 1) * al, set = L.k === 'pump' || k < 0.02 ? null : foamSet(S.scent); if (!set) return;   // ถูไปแล้วฟองติดขึ้นมากับของในมือ
    g.globalAlpha = k; [[-96, 46, 0.5], [-40, 66, 0.6], [26, 64, 0.52], [86, 42, 0.58], [112, -6, 0.36]].forEach(([x, y, q], i) => puff(set, i, L.x + x * s0, L.y + y * s0, q * k * s0)); g.globalAlpha = 1;
  }
  /** สบู่เหลวที่กำลังพุ่งจากหัวปั๊มไปหัวน้อง */
  function drawSquirts() {
    if (!S.squirts.length) return; const [lt, mid, dk] = inks();
    for (const q of S.squirts) {
      const b = q.b, R = 13 * b.s + 4, grow = q.t < q.g, k = grow ? ease(q.t / q.g) : (q.t - q.g) / (q.s - q.g), y1 = b.y - 320 * b.s; let x = q.x0, y = q.y0 + R * 0.9 * k, r = R * (0.25 + 0.75 * k), st = 1 + 0.25 * k;
      if (!grow) { x = lerp(q.x0, b.x, q.arc ? k : ease(k)); y = lerp(q.y0 + R * 0.9, y1, q.arc ? k : k * k) - Math.sin(k * Math.PI) * q.arc; r = R; st = q.arc ? 1.1 : 1.25 + 0.4 * Math.sin(k * Math.PI); }
      g.save(); g.fillStyle = mid;
      if (!q.arc) { const w = grow ? r * 0.62 : R * 0.5 * Math.max(0, 1 - k * 1.9); if (w > 0.6) { g.beginPath(); g.moveTo(q.x0 - w, q.y0 - 2); g.quadraticCurveTo((q.x0 + x) / 2 - w * 0.3, (q.y0 + y) / 2, x - r * 0.5, y); g.lineTo(x + r * 0.5, y); g.quadraticCurveTo((q.x0 + x) / 2 + w * 0.3, (q.y0 + y) / 2, q.x0 + w, q.y0 - 2); g.fill(); } }   // สายเจลยืดจากปลายหัวฉีดแล้วขาด
      g.translate(x, y); const f = g.createLinearGradient(0, -r * st, 0, r * st); f.addColorStop(0, lt); f.addColorStop(0.55, mid); f.addColorStop(1, dk); g.fillStyle = f; g.globalAlpha = 0.96;
      g.beginPath(); g.moveTo(0, -r * st * 1.25); g.bezierCurveTo(r * 0.55, -r * st * 0.7, r, -r * 0.2, r, r * 0.25); g.bezierCurveTo(r, r * st, -r, r * st, -r, r * 0.25); g.bezierCurveTo(-r, -r * 0.2, -r * 0.55, -r * st * 0.7, 0, -r * st * 1.25); g.fill();
      g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.ellipse(-r * 0.36, -r * 0.05, r * 0.17, r * 0.3, 0.35, 0, TAU); g.fill(); g.restore();
    }
  }

  // ═══════════════ กล่องสบู่ ═══════════════
  function drawBox() {
    if (B.ph === 'off' || !S.soap) return;
    const { x, y, s } = boxAt(), X = ART.box, D = ART.lid, W = ART.bow, id = S.soap.scent, al = 1 - B.gone;
    shade(x, y - B.y + 128 * s, 190 * s, 34 * s, 0.4 * al * clamp(1 + B.y / 400, 0, 1));
    g.save(); g.globalAlpha = al; g.translate(x, y + 110 * s + B.gone * 120); g.rotate(B.wob * 0.22); g.scale(s * (1 - B.sq * 0.7), s * (1 + B.sq)); g.translate(0, -222);
    pic(`box-${id}-back`, -X.w / 2, 0, X.w, X.h);
    if (B.up > 0 && !B.out) {   // สบู่เด้งขึ้นมาจากกล่อง (ขอบหน้ากล่องบังส่วนที่ยังไม่พ้น) · ขนาด/ที่ตอนลอยสุด = ตรงกับสบู่ในมือพอดี
      const A = ART.bar, z = toolS('bar') / s, r = B.rot, k = clamp(B.up * 1.4 - 0.4, 0, 1);
      g.save(); g.translate(0, 130 - 293 * B.up); g.rotate(r); g.scale(z * (1 - B.st * 0.7), z * (1 + B.st));
      if (k > 0.02) cast(`bar-${id}`, -A.cx, -A.cy, A.w, A.h, z * s, r, 22, 16, `rgba(96,50,140,${(0.36 * k).toFixed(2)})`);
      pic(`bar-${id}`, -A.cx, -A.cy, A.w, A.h); g.restore();
    }
    pic(`box-${id}-front`, -X.w / 2, 0, X.w, X.h);
    if (B.lid < 1) {   // ฝาหูแมว + โบว์
      g.save(); g.globalAlpha = al * (1 - clamp((B.lid - 0.7) / 0.3, 0, 1)); g.translate(Math.max(0, B.lidR - 0.15) * 230, -Math.sin(Math.min(1, B.lid) * Math.PI * 0.62) * 300); g.rotate(B.lidR); pic(`lid-${id}`, -D.w / 2, -130, D.w, D.h);
      const b = B.bow; if (b < 1) { g.globalAlpha *= 1 - ease(clamp((b - 0.5) / 0.5, 0, 1)); pic('bow-band', -30, -54 + b * 30, 60, 96); g.translate(b * 130, -18 - Math.sin(b * Math.PI) * 130 + b * 60); g.rotate(b * 1.6); pic('bow-top', -W.w * 0.4, -56, W.w * 0.8, W.h * 0.8); }
      g.restore();
    }
    g.restore();
  }

  // ═══════════════ ประกาย / ตัวหนังสือลอย / อุ้งเท้าสาธิต ═══════════════
  const MIST = (d) => { const q = d.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(0.5, 'rgba(240,250,255,.3)'); q.addColorStop(1, 'rgba(240,250,255,0)'); d.fillStyle = q; d.fillRect(0, 0, 64, 64); };
  /** หยดน้ำกระเด็น + ละออง: มีทีละหลายสิบเม็ด เลยตั้งพิกัดตรง ๆ ครั้งเดียวต่อเม็ด (ไม่ save/rotate/restore) · เม็ดที่พุ่งเร็วยืดตามทาง */
  function drawWet() {
    const k0 = S.u * S.dpr, dm = baked('drop', 72, 72, DROP), mm = baked('mist', 64, 64, MIST); let any = false;
    for (const b of S.bits) {
      if (b.t < 0 || (b.ty !== 'drop' && b.ty !== 'mist')) continue; any = true;
      const k = b.t / b.life;
      if (b.ty === 'mist') { const s = b.s * (0.6 + k) * k0; g.globalAlpha = 0.34 * Math.sin(Math.PI * Math.min(1, k + 0.12)); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mm, b.x * k0 - s, b.y * k0 - s, s * 2, s * 2); continue; }
      const sp = Math.hypot(b.vx, b.vy) || 1, q = Math.min(0.6, sp / 1100), c = b.vx / sp, n = b.vy / sp, e = 1 + q, f = 1 - q * 0.35, s = b.s * 1.06 * k0;
      g.globalAlpha = (b.flat || k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3) * 0.96;
      g.setTransform(c * c * e + n * n * f, c * n * (e - f), c * n * (e - f), n * n * e + c * c * f, b.x * k0, b.y * k0); g.drawImage(dm, -s, -s, s * 2, s * 2);
    }
    if (any) { g.setTransform(k0, 0, 0, k0, 0, 0); g.globalAlpha = 1; }
  }
  function drawBits(back) {
    const set = S.bits.some((b) => b.ty === 'sud') ? foamSet(S.scent) : null; if (!back) drawWet();
    for (const b of S.bits) {
      if (b.t < 0 || (b.ty === 'bub') !== back || b.ty === 'drop' || b.ty === 'mist') continue;
      const k = b.t / b.life, al = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3; g.save(); g.globalAlpha = (b.flat ? 1 : al) * 0.96; g.translate(b.x + (b.ty === 'heart' ? Math.sin(b.w + b.t * 5) * 10 : 0), b.y);
      if (b.ty === 'bub') { const s = b.s * outBack(Math.min(1, b.t / 0.3)) * (k > 0.94 ? 1 + (k - 0.94) * 6 : 1); pic('bubble', -s, -s, s * 2, s * 2); } else if (b.ty === 'sud') { if (set) puff(set, b.i || 0, 0, 0, (b.s / ART.foam.r) * (1 - k * 0.4)); } else if (b.ty === 'heart') { const s = b.s * outBack(Math.min(1, b.t / 0.25)); g.fillStyle = b.c; heartPath(g, s); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-s * 0.42, -s * 0.3, s * 0.2, s * 0.14, -0.6, 0, TAU); g.fill(); } else { g.rotate(b.t * 4); g.fillStyle = b.c; if (b.ty === 'star') starPath(g, b.s); else { g.beginPath(); g.arc(0, 0, b.s * 0.45, 0, TAU); } g.fill(); }
      g.restore();
    }
    if (back) return;
    g.textAlign = 'center';
    for (const f of S.floats) { const k = f.t / 1.7, c = f.a, s = outBack(Math.min(1, f.t / 0.24)); g.save(); g.globalAlpha = k < 0.72 ? 1 : 1 - (k - 0.72) / 0.28; g.translate(c.x, c.y - CAT_H * c.s - 12 - k * 46); g.scale(s, s); g.font = '700 36px Mali, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#9246BC'; g.strokeText(f.txt, 0, 0); g.fillStyle = '#FFF3D6'; g.fillText(f.txt, 0, 0); g.restore(); }
  }
  /** อุ้งเท้าสาธิตท่า — โผล่เมื่อยังไม่จับ (ข้อความข้างใต้เป็น DOM อ่านจาก S.hint) */
  function drawHint() {
    const H = S.hint, box = B.ph === 'wait', k = clamp(((box ? B.idle : L.k && L.in > 0.99 && canWork() ? L.idle : 0) - 0.7) / 0.4, 0, 1), a = S.queue.find((q) => !q.done); H.k = a && !S.ended ? k : 0; if (H.k <= 0) return;
    const { T } = S, tap = Math.sin(((T * 1.1) % 1) * Math.PI) ** 2, s1 = L.k ? toolS() : 1; let x, y, press = tap, fade = 1;
    if (box) { const b = boxAt(); x = b.x + 96 * b.s; y = b.y + 60 * b.s; Object.assign(H, { x: b.x, y: b.y + 122 * b.s, kind: 'box' }); } else if (L.k === 'pump') { const Y = (-205 + tap * 12) * s1, on = L.r < -0.12; x = L.x - Y * Math.sin(L.r) + 14; y = L.y + Y * Math.cos(L.r); Object.assign(H, { x: on ? a.x : L.x, y: on ? tub.y + 100 * tub.z : L.y + 196 * s1, kind: 'pump' }); } else {
      const q = (T * 0.36) % 1, mv = ease(clamp((q - 0.2) / 0.36, 0, 1)), sw = q > 0.52 ? Math.sin((q - 0.52) * 26) * 90 * a.s : 0, shw = L.k === 'shower'; press = q > 0.14 && q < 0.92 ? 1 : 0; fade = q > 0.9 ? (1 - q) * 10 : q < 0.1 ? q * 10 : 1;
      x = lerp(L.x + 30, a.x + (shw ? 130 * a.s : 0), mv) + sw; y = lerp(L.y + 50, a.y - (shw ? 420 : 210) * a.s, mv); Object.assign(H, { x: L.x, y: L.y + (shw ? 168 : 112) * s1, kind: L.k });
    }
    const A = ART.hint, s = 0.46 - press * 0.06; g.save(); g.globalAlpha = 0.95 * k * fade; g.translate(x, y); g.rotate(-0.12); g.scale(s, s); cast('hint', -A.tx, -A.ty, A.w, A.h, 0.46, -0.12, 14, 0, 'rgba(110,50,130,.35)'); pic('hint', -A.tx, -A.ty, A.w, A.h); g.restore();
  }

  return function draw() {
    const k = S.u * S.dpr;
    tickSprites(); tickArt();
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    if (!img('shower')) return;
    g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
    const shown = tub.x - tubW() * tub.z * 0.6 < S.SW, order = S.actors.slice().sort((a, b) => a.s - b.s);
    for (const a of S.actors) drawMat(a);
    for (const a of S.actors) if (a.alpha > 0.01) shade(a.x, a.y - CAT_H * a.s * 0.5, 215 * a.s + 22, 235 * a.s + 14, 0.2 * a.alpha);
    if (shown) { const E = S.light, far = E.a * (0.35 + 0.65 * E.dusk); shade(tub.x - 70 * far * tub.z, tub.y + (ART.tub.bot - ART.tub.y + 14 * far) * tub.z, tubW() * (0.56 + 0.06 * far) * tub.z, 100 * tub.z, 0.16 + 0.22 * far); tubPic('back'); drawSurface(); }
    for (const a of order) if (a.mode !== 'floor' && !a.front) {
      if (a.mode !== 'tub') { drawCat(a); continue; }
      g.save(); aboveWater(a); drawCat(a); g.restore();
    }
    if (shown) { drawWater(); tubPic('front'); drawOver(); }
    for (const a of order) if (a.mode === 'floor' || a.front) { if (a.mode === 'floor') shade(a.x, a.y - 4, 130 * a.s, 22 * a.s, 0.4); drawCat(a); }
    drawBits(true);
    if (S.page === 3) { drawBox(); drawTool(); drawSquirts(); }
    drawBits(false);
    if (S.page === 3) drawHint(); else S.hint.k = 0;
    warm();
  };
}
