// src/town/candy/bot-art.js
// ─────────────────────────────────────────────────────────────
// น้องหุ่นยนต์เหมียวสายไหม (Candy Bot) — เฉพาะการวาด (ผู้ใช้ 24 ธ.ค. 2026 ตามภาพ "หุ่นยนต์แมวขายลูกโป่งและสายไหม")
//   ตัวกลมป้อมสามชั้นแบบก้อนสายไหม (ชมพู ครีม ม่วง) · หัวแยกจากตัวด้วยคอทอง · แขนกลสองท่อนข้อศอกทอง ยืดได้
//   เสาอากาศดาวทองดุ๊กดิ๊กได้ · โบมิ้นต์+กระดิ่ง · สองขาเล็ก รองเท้ามิ้นต์
// พิกัด: 0,0 = กลางระหว่างเท้าบนพื้น · ขึ้นบน = ติดลบ · สูงราว 575 (หัวไหล่ SHO, คอ NECK) — คนเรียกย่อเอง
// ชิ้นส่วนนิ่งอบเป็นภาพ (stamp) แล้วประกอบด้วยการหมุน/ย้าย · หน้า เชือก และเสาอากาศวาดสด
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, inside, paw } from '../cafe/parts.js';
import { stamp, soft } from './goods-art.js';

export const TALL = 560, SHO = { x: 80, y: -224 }, NECK = -268;
const UP = 58, FORE = 104, INK = '#5B2B17';
const PK = ['#FFC4D2', '#FE9FB4', '#EB7C98', '#D7607F'], CR = ['#FFFEF6', '#FFF3DC', '#F6DDBC', '#E0B98F'], PU = ['#EBD5FC', '#D4B1F2', '#B58ADD'], MT = ['#C9F4DA', '#96DFB8', '#62BC90', '#459E75'], GD = ['#FFF2B4', '#FCD25F', '#E5A233'];
const SP = (a) => `rgba(176,58,92,${a})`, SB = (a) => `rgba(160,98,48,${a})`, SM = (a) => `rgba(20,104,76,${a})`;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** ขอบเข้มสีเดียวกับเนื้อ ฟุ้งเข้าด้านใน (แทนเส้นขอบ) */
const rim = (c, p, ink, k = 1, w = 1) => { for (const [a, b] of [[12, 0.1], [7, 0.14], [3, 0.22]]) P(c, p, null, ink(b * k), a * w); };
const off = (c, p, dx, dy, col) => { const q = new Path2D('M-700 -900H700V500H-700Z'); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); c.fillStyle = col; c.fill(q, 'evenodd'); };
const ball = (c, x, y, r) => { E(c, x + 1, y + 3, r, r, SB(0.35)); const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r); g.addColorStop(0, GD[0]); g.addColorStop(0.45, GD[1]); g.addColorStop(1, GD[2]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); E(c, x - r * 0.34, y - r * 0.42, r * 0.28, r * 0.18, 'rgba(255,255,255,.85)', -0.5); };

// ── ลำตัวสามชั้น ─────────────────────────────────────────────────
/** ชายหยักโค้งจาก x0 ถึง x1 (ซ้าย→ขวา) ระดับ y โค้งลงตรงกลาง sag หยักลึก dip */
const hem = (x0, x1, y, sag, n, dip) => { const o = [], w = (x1 - x0) / n, yy = (x) => y + sag * (1 - ((2 * (x - x0)) / (x1 - x0) - 1) ** 2); for (let i = 0; i < n; i++) { const a = x0 + i * w, b = a + w; o.push(`C${a + w * 0.12} ${yy(a) + dip * 1.3} ${b - w * 0.12} ${yy(b) + dip * 1.3} ${b} ${yy(b)}`); } return o.join(''); };
const LILAC = 'M-120 -106 C-124 -66 -92 -38 0 -36 C92 -38 124 -66 120 -106Z';
const CREAM = `M-108 -176 C-138 -156 -142 -122 -134 -100 ${hem(-134, 134, -100, 14, 5, 13)} C142 -122 138 -156 108 -176Z`;
const PINK = `M-30 -262 C-84 -258 -122 -214 -130 -158 ${hem(-130, 130, -154, 10, 4, 14)} C122 -214 84 -258 30 -262 Q0 -266 -30 -262Z`;
function torso(c) {
  const lay = (d, cols, y0, y1, ink) => {
    const p = P(c, d, G(c, 0, y0, 0, y1, ...cols));
    inside(c, p, () => { off(c, p, -7, -10, ink(0.13)); off(c, p, -3, -5, ink(0.12)); c.fillStyle = G(c, -140, 0, 140, 0, ink(0.2), [0.22, ink(0)], [0.8, ink(0)], ink(0.22)); c.fillRect(-150, -280, 300, 260); rim(c, p, ink, 0.7); });
    return p;
  };
  const under = (d, ink, a) => { c.save(); c.translate(0, 11); P(c, d, ink(a)); c.restore(); };
  const a = lay(LILAC, PU, -110, -34, (x) => `rgba(120,64,176,${x})`);
  inside(c, a, () => { under(CREAM, (x) => `rgba(120,64,176,${x})`, 0.34); for (const [x, y, r] of [[-70, -66, 28], [-8, -56, 34], [58, -64, 28]]) soft(c, x, y, r, 12, '#F6E8FF', 0.6); });
  const b = lay(CREAM, CR.slice(0, 3), -178, -84, SB);
  inside(c, b, () => { under(PINK, SB, 0.3); for (const [x, y, r] of [[-92, -114, 24], [-40, -104, 26], [16, -102, 26], [70, -106, 26]]) soft(c, x, y, r, 11, '#FFFFFF', 0.75); });
  const p = lay(PINK, PK.slice(0, 3), -264, -138, SP);
  inside(c, p, () => {
    for (const [x, y, rx, ry, o] of [[-88, -178, 26, 14, 0.5], [-30, -162, 30, 13, 0.42], [40, -160, 30, 13, 0.42], [94, -176, 22, 13, 0.34], [-60, -218, 26, 13, 0.4], [40, -214, 30, 13, 0.3]]) soft(c, x, y, rx, ry, '#FFE4EB', o);
    c.fillStyle = G(c, 0, -268, 0, -226, SP(0.36), SP(0)); c.fillRect(-90, -270, 180, 46); E(c, -98, -190, 5, 10, 'rgba(255,255,255,.75)', 0.5);
  });
}
/** ป้ายอุ้งเท้าทองกลางตัว */
function badge(c) { E(c, 1, 4, 29, 29, SB(0.36)); E(c, 0, 0, 29, 29, G(c, -20, -26, 20, 26, GD[0], GD[1], GD[2])); E(c, 0, 0.6, 23.4, 23.4, SB(0.3)); E(c, 0, 1.4, 22.6, 22.6, G(c, 0, -22, 0, 24, '#F8C553', '#FFE492')); paw(c, 0, 1.4, 1.62, '#6E3A18'); P(c, 'M-21 -14 Q-13 -25 1 -26', null, 'rgba(255,255,255,.8)', 3); }
function bow(c) {
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    const p = new Path2D('M4 -6 C18 -20 42 -34 55 -31 C66 -28 66 20 57 27 C44 32 20 16 4 8Z'); c.save(); c.translate(2, 7); P(c, p, SP(0.34)); c.restore();
    P(c, p, G(c, 0, -34, 0, 30, MT[0], MT[1], MT[2]));
    inside(c, p, () => { off(c, p, -2, -6, SM(0.2)); P(c, 'M2 -1 C16 -8 28 -11 40 -10 M3 4 C16 4 26 9 35 15', null, SM(0.34), 4.4); P(c, 'M22 -24 C32 -30 44 -32 52 -27', null, 'rgba(255,255,255,.75)', 5); rim(c, p, SM, 0.7, 0.8); }); c.restore();
  }
  const k = new Path2D(); k.roundRect(-11, -14, 22, 27, 9); c.save(); c.translate(0, 3); P(c, k, SM(0.4)); c.restore(); P(c, k, G(c, -11, 0, 11, 0, GD[1], GD[0], GD[1], GD[2])); inside(c, k, () => rim(c, k, SB, 0.7, 0.6));
}
function bell(c) { ball(c, 0, 0, 21); P(c, 'M-20 -2 Q0 7 20 -2', null, SB(0.5), 3); P(c, 'M-20 -4.6 Q0 4.4 20 -4.6', null, 'rgba(255,250,210,.8)', 2); E(c, 0, 8, 4.6, 4.6, '#7A4618'); P(c, 'M0 9 V18', null, '#7A4618', 3.6); }
function boot(c) {   // ข้างขวา (ซ้ายใช้กลับด้าน)
  const p = P(c, 'M-40 -34 C-38 -58 -8 -66 14 -58 C36 -52 44 -36 42 -20 C40 -4 22 0 0 0 C-24 0 -40 -8 -40 -34Z', G(c, -20, -60, 14, 4, MT[0], MT[1], MT[2]));
  inside(c, p, () => { off(c, p, -4, -8, SM(0.22)); c.fillStyle = G(c, 0, -66, 0, -40, 'rgba(120,64,176,.34)', 'rgba(120,64,176,0)'); c.fillRect(-50, -68, 100, 30); E(c, -14, -40, 14, 7, 'rgba(255,255,255,.62)', -0.3); rim(c, p, SM, 0.8);
    const t = new Path2D('M30 -46 C24 -34 24 -18 30 -6 L52 -4 L52 -46Z'); P(c, t, G(c, 24, -46, 46, -6, GD[0], GD[1], GD[2])); P(c, 'M30 -47 C24 -34 24 -18 30 -5', null, SB(0.4), 2.6); });
}
// ── แขนกล ──────────────────────────────────────────────────────
function sleeve(c) { const p = P(c, 'M-34 4 C-36 -20 -14 -34 8 -30 C30 -26 40 -8 34 10 C28 28 6 32 -12 28 C-26 25 -33 16 -34 4Z', G(c, 0, -32, 0, 30, PK[0], PK[1], PK[2])); inside(c, p, () => { off(c, p, -4, -7, SP(0.2)); soft(c, -4, -14, 18, 10, '#FFE4EB', 0.75); rim(c, p, SP, 0.75); }); }
const limb = (c, w, L) => { const p = new Path2D(); p.roundRect(-8, -w, L + 14, w * 2, w); P(c, p, G(c, 0, -w, 0, w, CR[0], CR[1], CR[2])); inside(c, p, () => { off(c, p, 0, -5, SB(0.18)); rim(c, p, SB, 0.6, 0.7); }); };
const band = (c, x, w, h) => { const p = new Path2D(); p.roundRect(x - w / 2, -h, w, h * 2, 5); P(c, p, G(c, 0, -h, 0, h, GD[0], GD[1], GD[2])); inside(c, p, () => rim(c, p, SB, 0.7, 0.5)); };
function hand(c, grip) {   // 0,0 = ข้อมือ · ชี้ไปทาง +x
  const p = new Path2D(grip ? 'M-8 -17 C2 -27 28 -28 36 -14 C44 0 38 20 20 24 C6 27 -8 20 -10 8Z' : 'M-8 -15 C2 -23 12 -26 18 -20 C24 -30 41 -25 40 -11 C52 -10 52 9 41 10 C42 24 26 29 18 20 C10 25 -4 22 -9 13Z');
  P(c, p, G(c, 0, -26, 0, 26, CR[0], CR[1], CR[2]));
  inside(c, p, () => { off(c, p, -3, -5, SB(0.16)); if (grip) P(c, 'M34 -9 C26 -10 21 -8 19 -4 M37 1 C29 0 24 1 21 5 M33 13 C27 11 23 12 20 15', null, SB(0.42), 2.6); else P(c, 'M18 -19 C21 -14 22 -11 21 -8 M41 -10 C36 -10 33 -8 31 -6 M20 19 C22 15 24 13 27 12', null, SB(0.4), 2.6); rim(c, p, SB, 0.8, 0.7); });
}
/** ข้อศอก: s = ข้าง −1/1 · h = มือ · b = +1/−1 งอไปทางไหน (ค่าระหว่างกลาง = กำลังสลับข้าง ข้อศอกเลื่อนผ่านหัวไหล่ ไม่กระตุก) */
export function elbow(s, h, b) {
  const sx = s * SHO.x, sy = SHO.y, dx = h.x - sx, dy = h.y - sy, d = Math.max(20, Math.hypot(dx, dy)), a = Math.atan2(dy, dx), F = d > UP + FORE - 2 ? d - UP + 2 : FORE, k = Math.acos(clamp((d * d + UP * UP - F * F) / (2 * d * UP), -1, 1)), w = (clamp(b, -1, 1) + 1) / 2;
  return { x: sx + UP * (Math.cos(a - k) * w + Math.cos(a + k) * (1 - w)), y: sy + UP * (Math.sin(a - k) * w + Math.sin(a + k) * (1 - w)) };
}
/** เลือกข้างที่ข้อศอกดูธรรมชาติ: ห้ามลอยเหนือไหล่ไปชิดคอ ห้ามหุบเข้าในตัว · now = ข้างที่ใช้อยู่ (ต่างกันนิดเดียวไม่สลับ) — ผู้ใช้ 25 ธ.ค. "ระวังแขนผิดรูป" */
export function bendOf(s, h, now) {
  const bad = (b) => { const e = elbow(s, h, b); return Math.max(0, SHO.y + 8 - e.y) * 1.3 + Math.max(0, 96 - s * e.x) - (now * b > 0 ? 8 : 0); };
  return bad(1) <= bad(-1) ? 1 : -1;
}
/** แขนสองท่อน: ไหล่ → ข้อศอก → มือ (hx,hy) · ไกลเกินระยะ = ท่อนล่างยืดออก */
function arm(c, s, h, part) {
  const sx = s * SHO.x, sy = SHO.y, { x: ex, y: ey } = elbow(s, h, h.bend ?? bendOf(s, h, 0)), U = Math.hypot(ex - sx, ey - sy), e = Math.atan2(ey - sy, ex - sx), F = Math.hypot(h.x - ex, h.y - ey), f = Math.atan2(h.y - ey, h.x - ex);
  if (part === 0) {
    c.save(); c.translate(sx, sy); c.rotate(e); if (Math.abs(U - UP) > 1) limb(c, 17, U); else stamp(c, 'cb:limb', [-14, -26, 90, 52], (g) => limb(g, 17, UP)); c.restore();
    // แขนเสื้อคลุมต้นแขนเท่านั้น: ท่อนล่างที่พับกลับขึ้นมา (ยกมือแตะแก้ม) อยู่หน้าแขนเสื้อ (ผู้ใช้ 25 ธ.ค. 2026)
    c.save(); c.translate(sx - s * 3, sy); c.scale(s, 1); stamp(c, 'cb:sleeve', [-42, -40, 84, 78], sleeve); c.restore();
    c.save(); c.translate(ex, ey); c.rotate(f);
    if (Math.abs(F - FORE) > 1) limb(c, 16, Math.max(18, F - 22)); else stamp(c, 'cb:limb2', [-14, -26, FORE + 14, 52], (g) => limb(g, 16, FORE - 22));
    band(c, F - 24, 13, 20); c.restore();
    stamp1(c, 'cb:elbow', ex, ey, [-24, -24, 48, 50], (g) => ball(g, 0, 0, 19));
  } else {
    c.save(); c.translate(h.x, h.y); c.rotate(f + (h.rot || 0)); c.scale(1.16, h.flip ? -1.16 : 1.16); c.translate(-18, 0); stamp(c, h.grip ? 'cb:grip' : 'cb:open', [-20, -34, 78, 68], (g) => hand(g, h.grip)); c.restore();
  }
}
const stamp1 = (c, key, x, y, box, fn) => { c.save(); c.translate(x, y); stamp(c, key, box, fn); c.restore(); };

// ── หัว (0,0 = คอ) ────────────────────────────────────────────────
const HELM = 'M0 -194 C66 -195 112 -158 120 -100 C126 -50 108 -14 72 -6 C40 0 -40 0 -72 -6 C-108 -14 -126 -50 -120 -100 C-112 -158 -66 -195 0 -194Z';
const EAR = 'M-108 -122 C-112 -168 -112 -204 -102 -216 C-90 -226 -50 -206 -26 -178Z', EAR_IN = 'M-92 -140 C-95 -168 -95 -188 -89 -195 C-79 -198 -58 -184 -46 -170Z';
const PLATE = 'M0 -152 C52 -152 94 -136 95 -88 C95 -42 52 -24 0 -24 C-52 -24 -95 -42 -95 -88 C-94 -136 -52 -152 0 -152Z';
function helmet(c) {
  for (const s of [-1, 1]) {
    c.save(); c.scale(-s, 1); const p = P(c, EAR, G(c, -110, -200, -30, -130, CR[0], CR[1], CR[2]));
    inside(c, p, () => { off(c, p, -3, -5, SB(0.14)); P(c, EAR_IN, G(c, 0, -196, 0, -140, PK[1], PK[0])); P(c, EAR_IN, null, SP(0.3), 4); c.fillStyle = G(c, -60, -170, -74, -140, SP(0), SP(0.3)); c.fillRect(-120, -230, 110, 110); rim(c, p, SB, 0.8); }); c.restore();
  }
  const d = P(c, HELM, G(c, -60, -190, 60, 4, PK[0], PK[1], [0.72, PK[1]], PK[2]));
  inside(c, d, () => {
    off(c, d, -7, -13, SP(0.16)); off(c, d, -3, -6, SP(0.14)); soft(c, -50, -160, 60, 26, '#FFDDE6', 0.75); rim(c, d, SP, 0.8);
    E(c, 40, -174, 19, 7, 'rgba(255,255,255,.92)', 0.22); E(c, 8, -178, 4.4, 3.6, 'rgba(255,255,255,.8)');
  });
}
function plate(c) {
  c.save(); c.translate(0, -88); c.scale(1.055, 1.07); c.translate(0, 88); P(c, PLATE, G(c, 0, -152, 0, -24, SP(0.62), SP(0.24), 'rgba(255,214,224,.9)')); c.restore();
  const p = P(c, PLATE, G(c, 0, -152, 0, -24, '#FFF4DA', '#FFFBEC', '#FFF3DA'));
  inside(c, p, () => { off(c, p, 0, 8, SB(0.16)); off(c, p, 0, 4, SB(0.12)); rim(c, p, SB, 0.45); P(c, 'M44 -146 L82 -110 L68 -100 L20 -148Z', 'rgba(255,255,255,.5)'); });
}
function phone(c) { E(c, 2, 4, 21, 39, SP(0.34)); E(c, 0, 0, 20, 38, G(c, -20, 0, 20, 0, GD[2], GD[0], GD[1], GD[2])); E(c, -9, 1, 15, 29, 'rgba(112,60,160,.45)'); E(c, -11, 0, 14.4, 28, G(c, -24, -20, 4, 24, PU[0], PU[1], PU[2])); E(c, -15, -11, 4, 8, 'rgba(255,255,255,.75)', 0.2); }
const starD = (() => { const o = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5, b = a + TAU / 10, n = a + TAU / 5, T = [Math.cos(a) * 36, Math.sin(a) * 36], V = [Math.cos(b) * 20, Math.sin(b) * 20], N = [Math.cos(n) * 36, Math.sin(n) * 36], L = (p, q, u) => `${(p[0] + (q[0] - p[0]) * u).toFixed(1)} ${(p[1] + (q[1] - p[1]) * u).toFixed(1)}`; o.push(`${i ? 'L' : 'M'}${L(T, V, 0.36)} L${L(T, V, 0.82)} Q${L(V, V, 0)} ${L(V, N, 0.18)} L${L(V, N, 0.64)} Q${L(N, N, 0)} ${L(N, [Math.cos(n + TAU / 10) * 20, Math.sin(n + TAU / 10) * 20], 0.36)}`); } return o.join('') + 'Z'; })();
function starArt(c) { const p = new Path2D(starD); P(c, p, G(c, -20, -30, 18, 32, GD[0], GD[1], GD[2])); inside(c, p, () => { off(c, p, -3, -5, SB(0.24)); soft(c, -8, -12, 14, 12, '#FFFFFF', 0.7); rim(c, p, SB, 0.8, 0.7); }); }
/** เสาอากาศ: ฐานทอง → ลวดโค้ง → ดาว · a = เอียงซ้ายขวา (สปริง) */
function antenna(c, a) {
  const x = Math.sin(a) * 52, y = -206 - Math.cos(a) * 34;
  c.lineCap = 'round'; const d = `M0 -204 C${-13 + x * 0.1} -215 ${15 + x * 0.3} -221 ${x * 0.62 - 3} -230 S${x * 0.9 + 4} ${y + 8} ${x} ${y}`;
  P(c, d, null, '#C08A2C', 11); P(c, d, null, '#F8CF62', 7.4); c.save(); c.translate(-1.6, -1); P(c, d, null, 'rgba(255,248,206,.85)', 2.4); c.restore();
  c.save(); c.translate(x + Math.sin(a) * 26, y - 26); c.rotate(a * 1.3); stamp(c, 'cb:star', [-42, -42, 84, 84], starArt); c.restore();
  stamp1(c, 'cb:cap', 0, -192, [-34, -26, 68, 34], (g) => { const p = P(g, 'M-29 6 C-30 -26 30 -26 29 6 Q0 -2 -29 6Z', G(g, -28, -20, 26, 4, GD[0], GD[1], GD[2])); inside(g, p, () => rim(g, p, SB, 0.8, 0.7)); E(g, -10, -11, 7, 3.4, 'rgba(255,255,255,.8)', -0.3); });
}
/** สีหน้า: f = 'open' | 'happy' | 'blink' | 'wow' · x = เลื่อนตามการหัน · m = ปากอ้า 0–1 */
function face(c, f, x, m) {
  c.save(); c.translate(x, 0); c.lineCap = c.lineJoin = 'round';
  for (const s of [-1, 1]) {
    soft(c, s * 58, -66, 18, 10, '#FF9FB0', 0.62);
    if (f === 'happy') P(c, `M${s * 40 - 14} -90 C${s * 40 - 10} -107 ${s * 40 + 10} -107 ${s * 40 + 14} -90`, null, INK, 6.4);
    else if (f === 'blink') P(c, `M${s * 40 - 12} -95 Q${s * 40} -88 ${s * 40 + 12} -95`, null, INK, 6);
    else { const k = f === 'wow' ? 1.18 : 1; E(c, s * 40, -97, 9.6 * k, 13.4 * k, INK); E(c, s * 40 - 3, -103, 3.6 * k, 4.6 * k, '#FFFDF4'); E(c, s * 40 + 3, -91, 1.9, 2.3, 'rgba(255,253,244,.85)'); }
    for (const [y, e] of [[0, -3], [13, 4]]) P(c, `M${s * 65} ${-84 + y} L${s * 82} ${-84 + y + e}`, null, INK, 4.6);
  }
  const h = 6 + 22 * m, w = 11 + 4 * m;
  P(c, `M${-w} -82 C${-w + 1} ${-82 + h * 1.36} ${w - 1} ${-82 + h * 1.36} ${w} -82 C${w * 0.55} -79.6 3 -81 0 -85 C-3 -81 ${-w * 0.55} -79.6 ${-w} -82Z`, INK);
  if (m > 0.3) E(c, 0, -82 + h * 0.74, w * 0.52, h * 0.24, '#FF8093');
  P(c, 'M-15 -86 C-14 -78 -3 -77 0 -86 C3 -77 14 -78 15 -86', null, INK, 5); E(c, 0, -88.6, 5, 3.4, INK);
  c.restore();
}
/**
 * หุ่นทั้งตัว · o = { face, mouth, look −1..1, tilt, ant, squash, lean, hop, step:[ซ้าย,ขวา ยกเท้า], part: 'body' ตัวกับหัว | 'arms' แขนกับของในมือ (แขนอยู่หน้าเคาน์เตอร์ · bare = ไม่วาดของ) | 'items' ของในมืออย่างเดียว, L, R:{x,y,grip,rot,flip,bend}, items(c, 'L'|'R') = ของในมือ (วาดใต้ฝ่ามือ), noLegs }
 */
const ribbon = (c, look, o) => { c.save(); c.translate(look * 12, -222); stamp(c, 'cb:bow', [-72, -42, 144, 86], bow); c.translate(0, 20); c.rotate((o.ant || 0) * 0.5); c.translate(0, 10); stamp(c, 'cb:bell', [-26, -26, 52, 54], bell); c.restore(); };
export function drawBot(c, o) {
  const k = o.squash || 0, look = o.look || 0, st = o.step || [0, 0];
  c.save(); c.translate(0, -(o.hop || 0));
  const both = !o.part, body = both || o.part === 'body', arms = both || o.part === 'arms';
  if (body && !o.noLegs) for (const s of [-1, 1]) { c.save(); c.translate(s * 54, -st[s < 0 ? 0 : 1]); c.scale(s, 1); stamp(c, 'cb:boot', [-48, -70, 100, 76], boot); c.restore(); }
  c.translate(0, -36); c.rotate(o.lean || 0); c.scale(1 + k * 0.5, 1 - k); c.translate(0, 36);
  if (both) arm(c, look > 0 ? 1 : -1, o[look > 0 ? 'R' : 'L'], 0);
  if (body) {
  stamp(c, 'cb:torso', [-150, -276, 300, 250], torso);
  stamp1(c, 'cb:neck', 0, NECK + 4, [-46, -30, 92, 46], (g) => { const q = new Path2D(); q.roundRect(-30, -24, 60, 34, 12); P(g, q, G(g, -30, 0, 30, 0, '#E8B9A0', '#FFE6D2', '#F3C9AE')); const r = new Path2D(); r.roundRect(-38, -14, 76, 19, 9); P(g, r, G(g, -38, 0, 38, 0, GD[2], GD[1], GD[0], GD[1], GD[2])); inside(g, r, () => rim(g, r, SB, 0.8, 0.6)); });
  if (both) arm(c, look > 0 ? -1 : 1, o[look > 0 ? 'L' : 'R'], 0);
  stamp1(c, 'cb:badge', 12 + look * 20, -128, [-34, -34, 68, 72], badge);
  ribbon(c, look, o);
  // หัว
  c.save(); c.translate(look * 5, NECK); c.rotate(o.tilt || 0); c.translate(0, o.nod || 0);
  antenna(c, o.ant || 0);
  stamp(c, 'cb:helmet', [-134, -232, 268, 246], helmet);
  for (const s of [-1, 1]) { c.save(); c.translate(s * (121 - s * look * 7), -80); c.scale(-s * (1 - s * look * 0.42), 1); stamp(c, 'cb:phone', [-34, -44, 62, 92], phone); c.restore(); }
  c.save(); c.translate(look * 13, 0); stamp(c, 'cb:plate', [-106, -166, 212, 152], plate); c.restore();
  c.save(); c.beginPath(); c.ellipse(look * 13, -88, 95, 64, 0, 0, TAU); c.clip(); face(c, o.face || 'open', look * 20, o.mouth ?? 0.8); c.restore();
  c.restore();
  }
  if (o.part === 'items') for (const s of ['L', 'R']) o.items?.(c, s, o[s]);
  if (arms) {
    if (!both) { for (const s of ['L', 'R']) arm(c, s === 'L' ? -1 : 1, o[s], 0); ribbon(c, look, o); }   // โบอยู่หน้าแขนเสมอ
    for (const s of ['L', 'R']) { if (o.items && !o.bare) o.items(c, s, o[s]); arm(c, s === 'L' ? -1 : 1, o[s], 1); }
  }
  c.restore();
}
/** ท่าพัก: มือวางบนเคาน์เตอร์ */
export const REST = { L: { x: -144, y: -92, rot: 0.2, at: 1 }, R: { x: 144, y: -92, rot: -0.2, at: 1 } };

