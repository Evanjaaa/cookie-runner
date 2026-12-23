// src/render/cat-light.js
// ─────────────────────────────────────────────────────────────
// แสงเงาบนตัวน้องส้มแบบมีปริมาตร (ผู้ใช้ 22 ธ.ค. 2026 "อัพเกรดแสงในเกมให้สวยและสมจริง เน้นเหมียวส้ม" · ดาดฟ้าชั้น 3 ก่อน)
//
// คิดละเอียดครั้งเดียวต่อท่า (ภาพนิ่งจากไฟล์นักวาด) แล้วเก็บเป็น "แผ่นแสงเงา" ต่อชิ้นส่วน — เฟรมจริงแค่แปะตามทิศแสง
//   ไม่ส่งภาพขึ้นการ์ดจอทุกเฟรม (วัดบน iPhone แล้วช้า — ดู rim-gl.js) และไม่ต้องสลับผืนวาดแบบ rim-light.js
// 1 ปริมาตร: เส้นขอบ/เส้นหมึกในไฟล์ = ขอบของแต่ละก้อน (หัว ตัว แขน ขา หาง) → พองเป็นทรงกลมมน (แก้สมการ Poisson) → ทิศผิว
// 2 เงาในตัว: ผิวที่หันหนีแสง + เงาที่ชิ้นหน้าทอดลงชิ้นหลัง (คางลงอก แขนลงพุง) เฉพาะตรงที่มีเส้นหมึกคั่นจริง
//   (หัวไหล่ที่นักวาดเกลี่ยสีกลืนไว้ = ไม่มีเส้นคั่น = ไม่มีเงาเป็นรอยต่อ)
// 3 แสง: แสงโทนสว่างนวลกว้าง ๆ ฝั่งรับแดด + เส้นแสงตามขอบตัวด้านใน · ฝั่งเงามีแสงนวลจากฟ้า/พื้นย้อนเข้ามา (ไม่มืดทึบ)
// 4 ดวงตาไม่ลงแสงเงา (ตาไม่หมอง) · ตอนหลับตาใช้แผ่นหัวอีกแผ่นที่ลงแสงเงาบนเปลือกตาด้วย (headShut · ผู้ใช้ 22 ธ.ค. "เปลือกตาน้องยังสว่างอยู่เลย")
// ทิศแสงแยกเก็บ 3 ทิศ (ขวา/ซ้าย/บน) → เฟรมจริงผสมตามทิศแสงตอนนั้น · สีตามเวลาย้อมใหม่เฉพาะตอนสีเปลี่ยน
// ─────────────────────────────────────────────────────────────

import { boxBlur } from './box-blur.js';

/** แสงของตัวที่กำลังวาด (ผู้เรียกตั้งก่อนวาด ล้างหลังวาด) · null = วาดแบบเดิม ไม่มีผลกับที่อื่น */
export const CAT_LIGHT = { L: null, body: false, head: false, pose: null, onHead: null, eyes: null, g: null, left: 0 };   // g = ผืนที่กำลังวาดตัว (ชิ้นที่ไม่เปลี่ยนรูปใช้ภาพจำได้ — drawStill ใน cat2.js) · left = เฟรมนี้ทำภาพจำใหม่ได้อีกกี่ชิ้น
/** ตัววาดเรียกก่อนวาดหัว (ตัว/หางวาดเสร็จแล้ว) — ท่าที่ไม่มีแผ่นแสงเงา: ผู้เรียกแยกก้อนตัวออกไปลงแสงต่างหาก (shape-light.js) */
export const catHeadNext = (ctx) => { if (CAT_LIGHT.L && !CAT_LIGHT.body) CAT_LIGHT.onHead?.(ctx); };
/** ตาที่เปิดอยู่ (กรอบในพิกัดของ ctx) — แสงเงาเว้นไว้ ตาไม่หมอง */
export const catEye = (ctx, x, y, rx, ry) => { if (!CAT_LIGHT.L || !CAT_LIGHT.eyes) return; const m = ctx.getTransform(), p = m.transformPoint({ x, y }), s = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)); CAT_LIGHT.eyes.push([p.x, p.y, rx * s, ry * s]); };
/** ทรงของแสงบนตัว (คิดตอนทำแผ่น) · wide = แสงนวลกว้าง [เริ่ม, เต็ม, แรง] · rim, width = เส้นแสงริมตัว แรง/กว้าง · line = แสงบนเส้นขอบ · v = เปลี่ยนแล้วคิดแผ่นใหม่ (ทดสอบ) */
export const FORM = { wide: [0.55, 1.03, 0.46], rim: 1, width: 18, line: 0.25, v: 0, off: false };   // off = ไม่ใช้แผ่น (ทดสอบเทียบกับ shape-light.js)

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };

// ทิศแสงสามทิศที่คิดเก็บไว้ (x ขวา · y ลง · z เข้าหาคนดู)
const DIRS = [[0.86, -0.36, 0.36], [-0.86, -0.36, 0.36], [0, -0.86, 0.5]].map((v) => { const l = Math.hypot(...v); return v.map((q) => q / l); });

/** ชิ้นหัวแบบไม่มีหน้า (ตา ปาก แก้ม หนวด) — เหลือแต่เส้นหมึกของรูปทรงจริง */
const noFace = (ops) => ops.filter((o) => !/^(face|eye|mouth|nose|whisker|cheek)/.test(o.id || '')).map((o) => (o.ops ? { ...o, ops: noFace(o.ops) } : o));
/** เฉพาะลูกตา (ในชิ้นหัว/หน้า) */
const onlyEyes = (ops) => ops.flatMap((o) => { if (/^eye/.test(o.id || '')) return [o]; const l = o.ops ? onlyEyes(o.ops) : []; return l.length ? [{ ...o, ops: l }] : []; });

const poses = new Map();   // key ท่า + ความคม → แผ่นแสงเงา
const MAX_POSES = 48;
let sharp = 0;

/** เสียงรบกวนแบบเส้นขน (ยาวตามแนวตั้ง) — ทำให้ขอบเงาบนตัวเป็นขนไม่ใช่เส้นเรียบ */
let FUR = null;
function furNoise() {
  if (FUR) return FUR;
  const N = 128, a = new Float32Array(N * N);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 900; i++) {
    const x = rnd() * N, y = rnd() * N, len = 7 + rnd() * 12, lean = (rnd() - 0.5) * 0.7, v = rnd() - 0.5;
    for (let j = 0; j < len; j++) {
      const w = Math.sin((j / len) * Math.PI), X = Math.floor(x + lean * j + N) % N, Y = Math.floor(y + j) % N;
      a[Y * N + X] += v * w; a[Y * N + ((X + 1) % N)] += v * w * 0.6;
    }
  }
  return (FUR = { N, a });
}

// ── ตัวช่วยคิดแผ่น: ลูปหนักแยกเป็นฟังก์ชันธรรมดา ทำทีละช่วงแถว (perf · 23 ธ.ค. — สูตรเดิมทุกตัว ค่าที่ได้เท่าเดิมทุกจุด) ──
/** จุดมืด = เส้นหมึก (0..1) */
const inkOf = (d, k) => smooth(132, 88, 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]);
/** ภาพชิ้นหนึ่ง → เลขชิ้นบนสุด + เส้นหมึกของรูปทรง (plain · ไม่มี = เป็นหน้า) + เส้นที่เห็นจริง */
function putPart(r, plain, i, W, id, ink, line) {
  const d = r.d, e = plain && plain.d;
  for (let y = 0, k = 0; y < r.h; y++) for (let x = 0, q = (y + r.y) * W + r.x; x < r.w; x++, q++, k += 4) {
    if (d[k + 3] < 128) continue;
    const v = inkOf(d, k); line[q] = v;
    if (e) { id[q] = i; ink[q] = e === d ? v : inkOf(e, k); }
  }
}
/** ภาพชิ้นหนึ่ง → ค่าในตาราง A · kind 0 = จุดทึบเป็น 1 · 1 = ความทึบ 0..1 · 2 = เส้นหมึก */
function putMark(r, W, A, kind) {
  const d = r.d;
  for (let y = 0, k = 0; y < r.h; y++) for (let x = 0, q = (y + r.y) * W + r.x; x < r.w; x++, q++, k += 4) {
    const a = d[k + 3];
    if (kind === 1) { if (a) A[q] = a / 255; } else if (a >= 128) A[q] = kind ? inkOf(d, k) : 1;
  }
}
/** ย่อลงครึ่งหนึ่ง: กำแพงของก้อน (นอกตัว + เส้นหมึก) · ชั้นของชิ้น · มีเส้นหมึกไหม · จุดทึบรวม · รหัสสำหรับเดินหาเงา (ขอบ m กันหลุดตาราง) */
function halve(id, ink, over, solidAll, layer, W, H, w, h, m) {
  const M = w * h, wall = new Uint8Array(M), lay = new Int8Array(M), hot = new Uint8Array(M), all2 = new Uint8Array(M), kw = w + 2 * m, K = new Uint8Array(kw * (h + 2 * m)).fill(254);
  for (let y = 0, z = 0; y < h; y++) {
    const r0 = Math.min(H - 1, 2 * y) * W, r1 = Math.min(H - 1, 2 * y + 1) * W;
    for (let x = 0, k = (y + m) * kw + m; x < w; x++, z++, k++) {
      const a = Math.min(W - 1, 2 * x), b = Math.min(W - 1, 2 * x + 1), q = r0 + a, i = id[q];
      if ((i < 0 ? 1 : ink[q] * 0.75) + (id[r0 + b] < 0 ? 1 : ink[r0 + b] * 0.75) + (id[r1 + a] < 0 ? 1 : ink[r1 + a] * 0.75) + (id[r1 + b] < 0 ? 1 : ink[r1 + b] * 0.75) > 0.9) wall[z] = 1;
      const L = lay[z] = i < 0 ? -1 : layer[i], v = Math.max(ink[q], ink[r1 + b], ink[r0 + b]);
      hot[z] = v > 0.4 ? 1 : 0; all2[z] = solidAll[q];
      K[k] = over[q] ? 255 : L < 0 ? 254 : v > 0.35 ? L + 128 : L;   // 255 = ชิ้นหน้าที่มีแผ่นของตัวเอง (บังแสง) · 254 = ที่โล่งนอกตัว · +128 = เส้นหมึก
    }
  }
  return { wall, lay, hot, all2, K, kw };
}
/** ชั้นสูงสุดรอบ ๆ แต่ละช่อง 8×8 (รัศมี m) — รอบตัวไม่มีชิ้นที่อยู่หน้ากว่าเลย = ไม่มีเงา ไม่ต้องเดินหา */
function topAround(K, kw, w, h, m) {
  const tw = (w >> 3) + 1, th = (h >> 3) + 1, a = new Uint8Array(tw * th), b = new Uint8Array(tw * th), n = Math.ceil(m / 8);
  for (let y = 0; y < h; y++) for (let x = 0, k = (y + m) * kw + m, o = (y >> 3) * tw; x < w; x++, k++) { const c = K[k], v = c === 255 ? 127 : c === 254 ? 0 : c & 127; if (v > a[o + (x >> 3)]) a[o + (x >> 3)] = v; }
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { let v = 0; for (let i = Math.max(0, x - n); i <= Math.min(tw - 1, x + n); i++) v = Math.max(v, a[y * tw + i]); b[y * tw + x] = v; }
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) { let v = 0; for (let i = Math.max(0, y - n); i <= Math.min(th - 1, y + n); i++) v = Math.max(v, b[i * tw + x]); a[y * tw + x] = v; }
  return { a, tw };
}
const CAST_W = Float64Array.from({ length: 9 }, (_, k) => 1 - k / 9.5);
/** เดินจากผิวไปทางแสง 9 ก้าวต่อเส้น: เจอชิ้นที่อยู่หน้ากว่าหลังข้ามเส้นหมึก = โดนบัง (ใกล้ = เข้ม) */
function castRows(out, G, S, w, m, y0, y1) {
  const { K, kw, lay, hot, top } = G, rays = S.length / 9;
  for (let y = y0; y < y1; y++) for (let x = 0, q = y * w, p = (y + m) * kw + m, t = (y >> 3) * top.tw; x < w; x++, q++, p++) {
    const me = lay[q];
    if (me < 0 || me === 100 || top.a[t + (x >> 3)] <= me) continue;   // หัวอยู่หน้าสุด ไม่มีใครบัง
    let sum = 0;
    for (let i = 0; i < S.length; i += 9) {
      let crossed = hot[q] === 1;
      for (let j = 0; j < 9; j++) {
        const c = K[p + S[i + j]];
        if (c > 253) { if (c === 255) sum += CAST_W[j]; break; }   // ออกไปนอกตัวแล้ว (ช่องระหว่างขา) = ที่โล่ง ไม่มีใครบัง
        if (c > 127) crossed = true;
        if (crossed && (c & 127) > me) { sum += CAST_W[j]; break; }
      }
    }
    out[q] = sum / rays;
  }
}
/** ทิศผิวจากความชันของก้อน */
function normals(ht, nx, ny, w, h) {
  for (let y = 1; y < h - 1; y++) for (let x = 1, q = y * w + 1; x < w - 1; x++, q++) {
    const gx = (ht[q - 1] - ht[q + 1]) * 0.5, gy = (ht[q - w] - ht[q + w]) * 0.5, l = 1 / Math.sqrt(gx * gx + gy * gy + 0.78 * 0.78);
    nx[q] = gx * l; ny[q] = gy * l;
  }
}
/** รวมเป็นค่าต่อจุดเต็มความละเอียด (แถว y0..y1): เงา 3 ทิศ · แสง 3 ทิศ · ซอกมืด */
function mixRows(T, y0, y1) {
  const { W, w, h, id, layer, nx, ny, AO, C, eye, line, lineShut, near, rimIn, open, shut, at, ax, fx, fy, fur } = T, [w0, w1, wk] = FORM.wide, ln = 1 - FORM.line, rk = FORM.rim;
  for (let y = y0; y < y1; y++) {
    const Y = Math.max(0, Math.min(h - 1.001, y / 2 - 0.25)), yr = (Y | 0) * w, b = Y - (Y | 0), b1 = 1 - b, fr = fy[y];
    for (let x = 0, q = y * W; x < W; x++, q++) {
      const i0 = id[q]; if (i0 < 0) continue;
      const z = yr + at[x], a = ax[x], a1 = 1 - a;
      const NX = (nx[z] * a1 + nx[z + 1] * a) * b1 + (nx[z + w] * a1 + nx[z + w + 1] * a) * b, NY = (ny[z] * a1 + ny[z + 1] * a) * b1 + (ny[z + w] * a1 + ny[z + w + 1] * a) * b, NZ = Math.sqrt(Math.max(0, 1 - NX * NX - NY * NY));
      const hair = fur[fr + fx[x]] * 0.045, edge = smooth(0.985, 0.74, near[q]), rin = rimIn[q], body = smooth(0.42, 0.6, rin);
      // ผิวที่หันลงรับแสงสะท้อนจากพื้น → เงาด้านล่างเบาลง (หน้าไม่หมอง โคนขาด้านในไม่เป็นปื้น) · จางที่ริมนอกสุด (กันล้นขอบตอนหาง/แขนขยับ)
      const head = layer[i0] === 100, keep = smooth(0.55, 0.92, rin), low = head ? 1 - 0.62 * smooth(-0.1, 0.6, NY) : 1 - 0.72 * smooth(-0.05, 0.5, NY);
      const E = eye[q], aoV = 255 * clamp01(((AO[z] * a1 + AO[z + 1] * a) * b1 + (AO[z + w] * a1 + AO[z + w + 1] * a) * b) * 1.5 + smooth(0.35, 0.95, NY) * 0.3 * low) * keep, two = shut && head;
      open.ao[q] = aoV * (1 - 0.8 * E); open.on[q] = 255 * (1 - 0.7 * E); if (two) { shut.ao[q] = aoV; shut.on[q] = 255; }   // on = เนื้อตัว (สีอากาศย้อมทั้งตัว ยกเว้นตา)
      for (let i = 0; i < 3; i++) {
        const D = DIRS[i], A = C[i], flat = NX * D[0] + NY * D[1], nl = flat + NZ * D[2] + hair, c = ((A[z] * a1 + A[z + 1] * a) * b1 + (A[z + w] * a1 + A[z + w + 1] * a) * b) * (i === 2 ? 0.8 : 1);
        const shV = 255 * clamp01(1 - (1 - smooth(0.46, -0.42, nl) * 0.92 * low) * (1 - clamp01(c * 1.25))) * keep;
        const soft = smooth(w0, w1, nl) * wk, rim = edge * smooth(0.12, 0.6, Math.max(0, flat)) * rk;
        const hiV = 255 * (1 - (1 - soft) * (1 - rim)) * (1 - clamp01(c * 1.6)) * body;
        open.sh[i][q] = shV * (1 - 0.85 * E); open.hi[i][q] = hiV * (1 - 0.92 * E) * (1 - ln * line[q]);
        if (two) { shut.sh[i][q] = shV; shut.hi[i][q] = hiV * (1 - ln * lineShut[q]); }
      }
    }
  }
}
/** จุดของแผ่นหนึ่งในช่วง R = [x0, y0, x1, y1): ชิ้นที่ own[เลขชิ้น] = 1 หรือจุดเพิ่ม add · wt = น้ำหนักต่อจุด { a, x, y, w } (แผ่นแขน: เอาเฉพาะที่ > 0.004) → กรอบแน่น + หน้ากาก */
function pickOf(id, W, R, own, add, wt) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const rw = R[2] - R[0], m = new Uint8Array(Math.max(0, rw * (R[3] - R[1])));
  for (let y = R[1], z = 0; y < R[3]; y++) for (let x = R[0], q = y * W + x; x < R[2]; x++, q++, z++) {
    const i = id[q]; if (i < 0) continue;
    if (own ? !(own[i] || (add && add[q])) : !(wt.a[(y - wt.y) * wt.w + x - wt.x] > 0.004)) continue;
    m[z] = 1; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 ? null : { x0, y0, bw: x1 - x0 + 1, bh: y1 - y0 + 1, m, rw, o: (y0 - R[1]) * rw + x0 - R[0] };
}
/** ตัดค่าของแผ่นออกมาตามหน้ากาก */
function cutOf(A, W, c, wt) {
  const o = new Uint8Array(c.bw * c.bh), { m, rw, bw, bh } = c;
  for (let y = 0, k = 0; y < bh; y++) for (let x = 0, q = (y + c.y0) * W + c.x0, z = c.o + y * rw, v = wt ? (y + c.y0 - wt.y) * wt.w + c.x0 - wt.x : 0; x < bw; x++, k++, q++, z++, v++) if (m[z]) o[k] = wt ? A[q] * wt.a[v] : A[q];
  return o;
}

/**
 * คิดแผ่นแสงเงาของท่า · P = { parts: [{role, ops, dy}], box(ops), draw(ctx, ops), shut() = หน้าตอนหลับตา (ถ้ามี) } · s = พิกเซลต่อหน่วยไฟล์
 * P.over = ชิ้นที่อยู่หน้ากว่าแต่มีแผ่นของตัวเอง (หัวหน้าตรง แขนที่กอดหัวใจ): ทอดเงาลงชุดนี้ + นับเป็นรูปทรงรวม · P.under = ชิ้นที่อยู่หลัง (นับเป็นรูปทรงรวมอย่างเดียว)
 */
function* bake(P, s) {   // yield = พักให้เฟรมเดินต่อ (เตรียมล่วงหน้าทีละก้อนเล็ก)
  const pad = 14, every = [...P.parts, ...[P.over, P.under].filter(Boolean).map((ops) => ({ ops }))], around = (box) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of every) { const b = box(p.ops), dy = p.dy || 0; if (b.x1 < b.x0) continue; x0 = Math.min(x0, b.x0); x1 = Math.max(x1, b.x1); y0 = Math.min(y0, b.y0 + dy); y1 = Math.max(y1, b.y1 + dy); }
    return [x0, y0, x1, y1];
  };
  // ไฟล์นักวาดมีสี่เหลี่ยมใหญ่วางใต้เส้นตัด (ตา ขา อก) → กรอบรวมใหญ่กว่าตัวจริง 5–8 เท่า · คิดเฉพาะกรอบที่เห็นจริง (P.seen) แต่ยึดตารางพิกเซลเดิม (ขยับทีละ 16) ผลจึงเท่าเดิม
  let [X0, Y0, X1, Y1] = around(P.box), ox = 0, oy = 0;
  X0 = Math.floor(X0 - pad); Y0 = Math.floor(Y0 - pad);
  if (P.seen) {
    const [a, b, c, d] = around(P.seen);
    ox = Math.max(0, Math.floor((a - pad - X0) * s / 16) * 16); oy = Math.max(0, Math.floor((b - pad - Y0) * s / 16) * 16);
    X0 += ox / s; Y0 += oy / s; X1 = Math.min(X1, c); Y1 = Math.min(Y1, d);
  }
  const W = Math.ceil((X1 + pad - X0) * s), H = Math.ceil((Y1 + pad - Y0) * s), N = W * H;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  /** วาดชิ้นแล้วอ่านกลับเฉพาะกรอบของชิ้นนั้น (แขน ขา หู = นิดเดียวของทั้งผืน) · at = ใช้กรอบเดียวกับอีกภาพ */
  const shot = (ops, dy, at = null) => {
    let r = at;
    if (!r) {
      const b = (P.seen || P.box)(ops), m = 18, lim = (v, top) => Math.max(0, Math.min(top, v)), x = lim(Math.floor((b.x0 - m - X0) * s), W), y = lim(Math.floor((b.y0 + dy - m - Y0) * s), H);
      r = { x, y, w: Math.max(0, lim(Math.ceil((b.x1 + m - X0) * s), W) - x), h: Math.max(0, lim(Math.ceil((b.y1 + dy + m - Y0) * s), H) - y) };
    }
    if (!r.w || !r.h) return { ...r, w: 0, h: 0, d: [] };
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.setTransform(s, 0, 0, s, -X0 * s, (dy - Y0) * s);
    P.draw(g, ops);
    return { x: r.x, y: r.y, w: r.w, h: r.h, d: g.getImageData(r.x, r.y, r.w, r.h).data };
  };

  // ── ชิ้นส่วน: ความทึบ เส้นหมึก และชิ้นบนสุดของแต่ละจุด ──
  //   ink = เส้นหมึกของรูปทรง (ไม่นับหน้า) · line = เส้นที่เห็นจริง (รวมปาก หนวด เส้นตา — แสงไม่ทับ) · eye = ลูกตา
  const id = new Int8Array(N).fill(-1), ink = new Float32Array(N), eye = new Float32Array(N), line = new Float32Array(N), rects = [];
  let lineShut = null;   // เส้นบนหน้าตอนหลับตา
  const layer = [];   // ลำดับก้อน: หน้า/หู/หัว = ก้อนเดียวกัน (ไม่ทอดเงาใส่กัน)
  const bodyAt = P.parts.findIndex((p) => p.role === 'body' || p.role === 'torso');
  for (const [i, p] of P.parts.entries()) {
    yield;
    const isFace = p.role === 'face', dy = p.dy || 0, r = shot(p.ops, dy); rects.push(r);
    // วาดหลังตัว = อยู่หน้าตัว · ขาที่วาดก่อนตัว = ก้อนเดียวกับตัว (นักวาดเกลี่ยสีสะโพกต่อเนื่องไว้ — ไม่มีเงาตัวพาดต้นขาเป็นปื้น)
    layer.push(/^(ear|head|face)/.test(p.role) ? 100 : p.role === 'belly' || i === bodyAt || (i < bodyAt && /^leg/.test(p.role)) ? 40 : i < bodyAt ? i : 50 + i);
    // หน้าอยู่ในชิ้นหัว (ภาพวิ่ง/กระโดด) → วาดซ้ำแบบไม่มีหน้า ใช้หาเส้นหมึกของรูปทรง
    if (p.role === 'head') yield;
    const plain = isFace ? null : p.role === 'head' ? shot(noFace(p.ops), dy, r) : r;
    if (isFace && P.shut) { const c = shot(P.shut(), dy); lineShut = line.slice(); putMark(c, W, lineShut, 2); yield; }
    putPart(r, plain, i, W, id, ink, line); r.d = null;
    const eyes = /^(head|face)$/.test(p.role) ? onlyEyes(p.ops) : [];
    if (eyes.length) { yield; putMark(shot(eyes, dy), W, eye, 1); }
  }
  const over = new Uint8Array(N), solidAll = new Uint8Array(N);   // over = มีชิ้นที่อยู่หน้ากว่าบังจุดนี้
  if (P.over) { yield; putMark(shot(P.over, 0), W, over, 0); }
  if (P.under) { yield; putMark(shot(P.under, 0), W, solidAll, 0); }
  for (let q = 0; q < N; q++) if (id[q] >= 0 || over[q]) solidAll[q] = 1;
  yield;

  // ── ปริมาตร: ตาข่ายครึ่งความละเอียด · กำแพง = นอกตัว + เส้นหมึก ──
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), M = w * h, reach = 62 * s / 2, m = Math.ceil(reach) + 1;   // reach = เงาทอดไกลสุด ~62 หน่วยไฟล์
  const G = halve(id, ink, over, solidAll, layer, W, H, w, h, m), ht = new Float32Array(M);
  yield;
  yield* inflate(ht, G.wall, w, h, 1);
  for (let q = 0; q < M; q++) ht[q] = 2 * Math.sqrt(ht[q]);
  blur(ht, w, h, Math.max(0.8, 5 * s));
  // ทิศผิว (nx, ny)
  const nx = new Float32Array(M), ny = new Float32Array(M);
  normals(ht, nx, ny, w, h);
  blur(nx, w, h, Math.max(0.6, 3 * s)); blur(ny, w, h, Math.max(0.6, 3 * s));
  yield;

  // ── เงาชิ้นหน้าลงชิ้นหลัง: เดินจากผิวไปทางแสง เจอชิ้นที่อยู่หน้ากว่าหลังข้ามเส้นหมึก = โดนบัง ──
  G.top = topAround(G.K, G.kw, w, h, m);
  const cast = function* (ang, spread, rays, far) {
    const out = new Float32Array(M), S = new Int32Array(rays * 9);
    for (let r = 0; r < rays; r++) for (let k = 1; k <= 9; k++) { const an = ang + (r / (rays - 1) - 0.5) * spread, t = (k / 9) ** 1.25 * (far * reach); S[r * 9 + k - 1] = Math.round(Math.sin(an) * t) * G.kw + Math.round(Math.cos(an) * t); }
    for (let y = 0; y < h; y += 64) { castRows(out, G, S, w, m, y, Math.min(h, y + 64)); yield; }
    blur(out, w, h, Math.max(0.8, 5 * s));
    return out;
  };
  const C = [];
  for (const an of [-0.7, Math.PI + 0.7, -Math.PI / 2]) C.push(yield* cast(an, an === -Math.PI / 2 ? 1.1 : 1, 5, 1));
  const AO = yield* cast(-Math.PI / 2, 5.2, 10, 0.62);   // แสงรอบทิศเข้าไม่ถึง (ใต้คาง ซอกแขน ซอกขา)

  // ── ระยะจากขอบตัว (ขอบนอกเท่านั้น) สำหรับเส้นแสงด้านใน ──
  const near = new Float32Array(N), rimIn = new Float32Array(N);
  for (let q = 0; q < N; q++) if (solidAll[q]) { rimIn[q] = 1; near[q] = 1 - (over[q] ? 0 : ink[q]); }   // นับจากขอบในของเส้น (ไม่งั้นเส้นขอบบังแสงไปครึ่งหนึ่ง)
  yield;
  blur(near, W, H, Math.max(2, FORM.width * s));
  yield;
  blur(rimIn, W, H, Math.max(1, 2.2 * s));   // จางออกที่ริมนอกสุด

  // ── รวมเป็นค่าต่อจุดเต็มความละเอียด: เงา 3 ทิศ · แสง 3 ทิศ · ซอกมืด ──
  const F = furNoise(), mk = () => ({ sh: [0, 1, 2].map(() => new Uint8Array(N)), hi: [0, 1, 2].map(() => new Uint8Array(N)), ao: new Uint8Array(N), on: new Uint8Array(N) });
  const open = mk(), shut = lineShut ? mk() : null, { sh, hi, ao } = open;   // ลืมตา · หลับตา (ต่างกันเฉพาะบนหัว)
  const cols = Float64Array.from({ length: W }, (_, x) => Math.max(0, Math.min(w - 1.001, x / 2 - 0.25))), T = { W, w, h, id, layer, nx, ny, AO, C, eye, line, lineShut, near, rimIn, open, shut, fur: F.a,
    at: Int32Array.from(cols), ax: cols.map((v) => v - (v | 0)), fx: Int32Array.from({ length: W }, (_, x) => ((((x + ox) / s) * 0.42) | 0) % F.N), fy: Int32Array.from({ length: H }, (_, y) => (((((y + oy) / s) * 0.42) | 0) % F.N) * F.N) };
  for (let y = 0; y < H; y += 24) { yield; mixRows(T, y, Math.min(H, y + 24)); }

  yield;
  // ── แสงฟุ้งรอบขอบที่โดนแดด (1/4 ความละเอียด ยื่นออกนอกตัว): ขอบขนสว่างล้นเป็นไอนุ่ม แบบถ่ายย้อนแสง ──
  const zm = Math.ceil(76 * s / 4), zw = Math.ceil(W / 4) + 2 * zm, zh = Math.ceil(H / 4) + 2 * zm;
  const halo = { bw: zw, bh: zh, x: X0 - 4 * zm / s, y: Y0 - 4 * zm / s, w: 4 * zw / s, h: 4 * zh / s, img: {}, g: hi.map((A) => {
    const a = new Float32Array(zw * zh);
    for (let y = 0, q = 0; y < H; y++) for (let x = 0, o = ((y >> 2) + zm) * zw + zm; x < W; x++, q++) { const v = A[q]; if (v > 150) a[o + (x >> 2)] += (v - 150) / 1700; }
    const b = a.slice(); blur(a, zw, zh, Math.max(1, 13 * s / 4)); blur(b, zw, zh, Math.max(1, 38 * s / 4));
    for (let q = 0; q < a.length; q++) a[q] = a[q] * 1.1 + b[q] * 2.1;
    return a;
  }) };
  yield;

  const isHead = (i) => layer[i] === 100, isTail = (i) => P.parts[i].role === 'tail', isEar = (i) => /^ear/.test(P.parts[i].role), own = (f) => Uint8Array.from(P.parts, (_, i) => (f(i) ? 1 : 0)), trunk = own((i) => !isHead(i) && !isTail(i));
  // ── แยกเป็น 3 แผ่นตามการขยับ: ตัว (ลำตัว แขน ขา) · หาง · หัว — แผ่นเดียวกันไม่มีรอยต่อระหว่างชิ้น ──
  // แขนที่แกว่งได้ (P.piv = จุดหมุนที่ไหล่) มีแผ่นของตัวเอง · ใกล้ไหล่ค่อย ๆ ส่งต่อให้แผ่นตัว = ไม่มีรอยต่อ
  const swing = {}, still = new Float32Array(N).fill(1);   // still = น้ำหนักของแผ่นตัว
  if (P.piv) for (const [i, p] of P.parts.entries()) {
    const v = P.piv[p.role]; if (!v) continue;
    // คิดเฉพาะรอบแขน: เบลอกว้าง R สองรอบ ผลไปไม่เกิน 2R · เนื้อตัว (inn) เผื่ออีก 2R ให้ขอบถูก
    const r = Math.max(1, 5 * s), R = 2 * Math.round(r), b = rects[i], x0 = Math.max(0, b.x - R), y0 = Math.max(0, b.y - R), aw = Math.min(W, b.x + b.w + R) - x0, ah = Math.min(H, b.y + b.h + R) - y0;
    const X = Math.max(0, x0 - R), Y = Math.max(0, y0 - R), iw = Math.min(W, x0 + aw + R) - X, ih = Math.min(H, y0 + ah + R) - Y, inn = new Float32Array(iw * ih), A = new Float32Array(aw * ah);
    for (let y = 0, z = 0; y < ih; y++) for (let x = 0, q = (y + Y) * W + X; x < iw; x++, q++, z++) if (id[q] >= 0 && trunk[id[q]]) inn[z] = 1;
    for (let y = 0, z = 0; y < ah; y++) for (let x = 0, q = (y + y0) * W + x0; x < aw; x++, q++, z++) if (id[q] === i) A[z] = smooth(20, 64, Math.hypot(X0 + (x + x0) / s - v[0], Y0 + (y + y0) / s - v[1]));
    blur(inn, iw, ih, r); blur(A, aw, ah, r);   // เกลี่ยเฉพาะในเนื้อตัว (ไม่นับที่ว่าง) — กลางแขนยังเป็นของแผ่นแขนเต็ม ๆ
    for (let y = 0, z = 0; y < ah; y++) for (let x = 0, q = (y + y0) * W + x0, e = (y + y0 - Y) * iw + x0 - X; x < aw; x++, q++, z++, e++) { A[z] = inn[e] > 0.01 && id[q] >= 0 && trunk[id[q]] ? Math.min(1, A[z] / inn[e]) : 0; still[q] = Math.max(0, still[q] - A[z]); }
    swing[p.role] = { a: A, x: x0, y: y0, w: aw, h: ah };
    yield;
  }
  // เงาบนอกยื่นเข้าใต้คางอีกนิด — หัวโยกขึ้นแล้วไม่เห็นช่องสว่างระหว่างคางกับเงา (ทับแค่ความหนาเส้นหมึก)
  const tuck = Math.max(1, Math.round(4.5 * s)), chin = new Uint8Array(N);
  for (let x = 0; x < W; x++) for (let y = tuck, q = tuck * W + x; y < H; y++, q += W) {
    if (id[q] < 0 || layer[id[q]] === 100 || id[q - W] < 0 || layer[id[q - W]] !== 100) continue;
    for (let k = 1; k <= tuck; k++) { const z = q - k * W, f = 1 - k / (tuck + 1); ao[z] = Math.max(ao[z], ao[q] * f); for (let i = 0; i < 3; i++) sh[i][z] = Math.max(sh[i][z], sh[i][q] * f); chin[z] = 1; still[z] = 1; }
  }
  const sheet = (has, dy, { add = null, wt = null, grow = 0, O = open } = {}) => {   // has = ชิ้นไหนอยู่ในแผ่นนี้ (null = ตามน้ำหนัก wt)
    let R = wt && !has ? [wt.x, wt.y, wt.x + wt.w, wt.y + wt.h] : [W, H, 0, 0];
    if (has) rects.forEach((r, i) => { if (has[i] && r.w) R = [Math.min(R[0], r.x), Math.min(R[1], r.y), Math.max(R[2], r.x + r.w), Math.max(R[3], r.y + r.h)]; });
    if (add) R[1] = Math.max(0, R[1] - tuck);
    const c = R[2] > R[0] ? pickOf(id, W, R, has, add, wt) : null; if (!c) return null;
    const cut = (A) => { const o = cutOf(A, W, c, wt); if (grow) spread(o, c.bw, c.bh, grow); return o; };
    return { bw: c.bw, bh: c.bh, x: X0 + c.x0 / s, y: Y0 + c.y0 / s - dy, w: c.bw / s, h: c.bh / s, sh: O.sh.map(cut), hi: O.hi.map(cut), ao: cut(O.ao), on: cut(O.on), img: {} };
  };
  yield;
  // ── เงาทอดของท่านี้ (ครึ่งความละเอียด): โคนคมเข้ม → ปลายนุ่มจาง ตามความสูงจากพื้น · ไม่มีพื้น (ตีลังกา) = นุ่มเท่ากันทั้งตัว ──
  const gm = 2 * Math.round(Math.max(1, 21 * s)) + 1, gw = w + 2 * gm, gh = h + 2 * gm, solid = new Float32Array(gw * gh);   // gm = เผื่อขอบให้เงาจางจนหมด (ไม่ขาดเป็นเส้น)
  for (let y = 0, z = 0; y < h; y++) for (let x = 0, o = (y + gm) * gw + gm; x < w; x++, z++) solid[o + x] = G.all2[z];
  const near1 = solid.slice(), far1 = solid.slice(); blur(near1, gw, gh, Math.max(1, 7 * s)); yield; blur(far1, gw, gh, Math.max(1, 21 * s));   // ปลายเงาละลายนุ่มแบบเงาแดดจริง
  const footY = P.foot == null ? null : (P.foot - Y0) * s / 2, tallY = 560 * s / 2, full = new Uint8Array(gw * gh);
  let cx0 = gw, cx1 = 0, cy0 = gh, cy1 = 0;
  for (let y = 0, q = 0; y < gh; y++) {
    const u2 = footY == null ? 0.7 : clamp01((footY - y + gm) / tallY), a = smooth(0.02, 0.3, u2), b = smooth(0.35, 0.8, u2);
    for (let x = 0; x < gw; x++, q++) if ((full[q] = 255 * clamp01((solid[q] * (1 - a) + near1[q] * a) * (1 - b) + far1[q] * b) * (1 - 0.2 * u2))) { if (x < cx0) cx0 = x; if (x > cx1) cx1 = x; if (y < cy0) cy0 = y; if (y > cy1) cy1 = y; }
  }
  cx0 = Math.max(0, cx0 - 1); cy0 = Math.max(0, cy0 - 1);   // เว้นขอบว่างไว้ 1 จุด (เกลี่ยขอบเนียน)
  const cw = Math.max(1, Math.min(gw, cx1 + 2) - cx0), ch = Math.max(1, Math.min(gh, cy1 + 2) - cy0), cast8 = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) cast8.set(full.subarray((y + cy0) * gw + cx0, (y + cy0) * gw + cx0 + cw), y * cw);
  yield;
  // ── ภาพสะท้อนบนพื้นขัดเงา: ภาพท่านี้ครึ่งความละเอียด จางตามความสูง ──
  let mirror = null, mbox = null;
  if (footY != null && !P.noGround) {
    const my = Math.max(0, Math.min(h - 1, Math.floor(footY - tallY * 0.42) - 1)), mh = h - my;   // สูงกว่านี้จางหมดแล้ว
    mirror = document.createElement('canvas'); mirror.width = w; mirror.height = mh; mbox = [X0, Y0 + 2 * my / s, 2 * w / s, 2 * mh / s];
    const mg = mirror.getContext('2d');
    for (const q of P.parts) { mg.setTransform(s / 2, 0, 0, s / 2, -X0 * s / 2, ((q.dy || 0) - Y0) * s / 2 - my); P.draw(mg, q.ops); }
    if (P.over) { mg.setTransform(s / 2, 0, 0, s / 2, -X0 * s / 2, -Y0 * s / 2 - my); P.draw(mg, P.over); }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'destination-in';
    const gr = mg.createLinearGradient(0, footY - my, 0, footY - my - tallY * 0.42);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    mg.fillStyle = gr; mg.fillRect(0, 0, w, mh);
  }
  const ground = { bw: cw, bh: ch, x: X0 + 2 * (cx0 - gm) / s, y: Y0 + 2 * (cy0 - gm) / s, w: 2 * cw / s, h: 2 * ch / s, cast: cast8, mirror, mbox, img: {} };
  yield;
  cv.width = cv.height = 0;
  const skull = own((i) => isHead(i) && !isEar(i)), out = { ground, halo, body: sheet(trunk, 0, { add: chin, wt: { a: still, x: 0, y: 0, w: W } }) };
  yield;
  out.tail = sheet(own(isTail), 0, { grow: Math.max(1, Math.round(5 * s)) });   // หางขยับพ้นอุ้งเท้าที่บังอยู่ → ขยายแผ่นเผื่อไว้
  out.ears = sheet(own(isEar), 0);   // ท่ายืนหันข้าง: หูกระดิกเอง → แผ่นแยก ขยายใต้ขอบหัวเผื่อไว้
  yield;
  out.head = sheet(skull, P.parts.find((p) => p.role === 'head')?.dy || 0);
  out.headShut = shut && sheet(skull, 0, { O: shut });
  yield;
  for (const r of Object.keys(swing)) out[r] = sheet(null, 0, { wt: swing[r] });
  return out;
}

/** ขยายค่าออกนอกขอบ n จุด จางลงเรื่อย ๆ */
function spread(a, w, h, n) {
  const f = 1 - 1 / (n + 1);
  for (let k = 0; k < n; k++) {
    const b = a.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1, q = y * w + 1; x < w - 1; x++, q++) if (!b[q]) { const v = Math.max(b[q - 1], b[q + 1], b[q - w], b[q + w]); if (v) a[q] = v * f; }
  }
}
/** ∇²u = −k², u = 0 ที่กำแพง → u โค้งแบบลูกบอลในทุกก้อน · เริ่มจากตาข่ายหยาบก่อน (ก้อนใหญ่อย่างหัวจึงโค้งเต็ม ไม่แบนกลาง) */
function* inflate(u, wall, w, h, k) {
  if (Math.min(w, h) > 24) {
    const W = w >> 1, H = h >> 1, cu = new Float32Array(W * H), cw = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = 2 * y * w + 2 * x; cw[y * W + x] = wall[q] + wall[q + 1] + wall[q + w] + wall[q + w + 1] > 1 ? 1 : 0; }
    yield* inflate(cu, cw, W, H, k * 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (wall[y * w + x]) continue;
      const fx = Math.max(0, Math.min(W - 1.01, x / 2 - 0.25)), fy = Math.max(0, Math.min(H - 1.01, y / 2 - 0.25)), X = fx | 0, Y = fy | 0, a = fx - X, b = fy - Y, q = Y * W + X;
      u[y * w + x] = (cu[q] * (1 - a) + cu[q + 1] * a) * (1 - b) + (cu[q + W] * (1 - a) + cu[q + W + 1] * a) * b;
    }
  }
  // ช่องในตัวแยกเป็นสองสีแบบตาหมากรุก (สีเดียวกันไม่พึ่งกัน) — วนเฉพาะช่องพวกนี้ ไม่ต้องไล่ทั้งผืนทุกรอบ
  const cell = [0, 1].map((c) => { const l = new Int32Array(w * h); let n = 0; for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + c) & 1), o = y * w; x < w - 1; x += 2) if (!wall[o + x]) l[n++] = o + x; return l.subarray(0, n); });
  for (let it = 0; it < 90; it++) { relax(u, cell[it & 1], w, k * k, it < 80 ? 1.8 : 1); if (w > 100 && it % 30 === 29) yield; }
}
function relax(u, L, w, kk, om) {
  for (let i = 0; i < L.length; i++) { const q = L[i], v = u[q], n = v + om * ((u[q - 1] + u[q + 1] + u[q - w] + u[q + w] + kk) * 0.25 - v); u[q] = n < 0 ? 0 : n; }
}

const blur = (a, w, h, r) => boxBlur(a, w, h, Math.max(1, r));

/** แผ่นแสงของชิ้น ย้อมสีแล้ว (ย้อมใหม่เฉพาะตอนสีเปลี่ยน) · core = สีเงาแกน · warm = สีรอยต่อแสง-เงา (ขนอุ่นอิ่ม) */
function tinted(p, slot, A, core, warm) {
  const sig = core.join() + (warm ? '|' + warm.join() : '');
  let e = p.img[slot];
  if (e && e.sig === sig) return e.cv;
  if (!e) { const cv = document.createElement('canvas'); cv.width = p.bw; cv.height = p.bh; e = p.img[slot] = { cv, sig: '' }; }
  const g = e.cv.getContext('2d'), D = g.createImageData(p.bw, p.bh), d = D.data;
  for (let q = 0; q < A.length; q++) {
    const v = A[q]; if (!v) continue;
    const k = q * 4, m = warm ? smooth(30, 170, v) : 1;
    for (let c = 0; c < 3; c++) d[k + c] = warm ? warm[c] + (core[c] - warm[c]) * m : core[c];
    d[k + 3] = v;
  }
  g.putImageData(D, 0, 0);
  e.sig = sig;
  return e.cv;
}

const q20 = (v) => Math.round(v * 20) / 20;
/** ลูปย้อมสีของ combined (แยกออกมาให้เบราว์เซอร์เร่งได้เต็ม · ค่าเท่าเดิมทุกจุด) */
function tintInto(A, G, p, W, Wo, top, kk, aoK, dark, glow, fill, air, amb, warm, shade, mid, light, sky) {
  const { on, ao } = p, [s0, s1, s2] = p.sh, [h0, h1, h2] = p.hi, [W0, W1, W2] = W, [O0, O1, O2] = Wo, [r0, r1, r2] = air, [a0, a1, a2] = amb, [w0, w1, w2] = warm, [m0, m1, m2] = mid, [k0, k1, k2] = sky;
  const d0 = shade[0] - w0, d1 = shade[1] - w1, d2 = shade[2] - w2, l0 = light[0] - m0, l1 = light[1] - m1, l2 = light[2] - m2;
  for (let q = 0, z = 0; q < ao.length; q++, z += 4) {
    const sh = s0[q] * W0 + s1[q] * W1 + s2[q] * W2, hi = Math.min(255, (h0[q] * W0 + h1[q] * W1 + h2[q] * W2) * top), fi = h0[q] * O0 + h1[q] * O1 + h2[q] * O2;
    if (!on[q] && !sh && !hi && !fi && !ao[q]) continue;
    const v = on[q] / 255 * kk * (1 - smooth(20, 150, hi)), a = ao[q] / 255 * aoK, b = Math.min(1, sh / 255 * dark), m = smooth(30, 170, sh), v1 = 1 - v, n1 = 1 - a, b1 = 1 - b;
    const c0 = (v1 + v * r0 / 255) * (n1 + a * a0 / 255) * (b1 + b * (w0 + d0 * m) / 255), c1 = (v1 + v * r1 / 255) * (n1 + a * a1 / 255) * (b1 + b * (w1 + d1 * m) / 255), c2 = (v1 + v * r2 / 255) * (n1 + a * a2 / 255) * (b1 + b * (w2 + d2 * m) / 255);
    const al = 1 - Math.min(c0, c1, c2);
    if (al > 0.004) { A[z] = 255 * clamp01((c0 - 1 + al) / al); A[z + 1] = 255 * clamp01((c1 - 1 + al) / al); A[z + 2] = 255 * clamp01((c2 - 1 + al) / al); A[z + 3] = 255 * al; }
    const g1 = Math.min(1, hi / 255 * glow), g2 = Math.min(1, fi / 255 * fill) * (1 - g1), gs = g1 + g2;
    if (gs > 0.004) { const u = smooth(0.18, 0.8, hi / 255); G[z] = ((m0 + l0 * u) * g1 + k0 * g2) / gs; G[z + 1] = ((m1 + l1 * u) * g1 + k1 * g2) / gs; G[z + 2] = ((m2 + l2 * u) * g1 + k2 * g2) / gs; G[z + 3] = 255 * gs; }   // แสงอ่อน = สีขนอุ่นอิ่ม (ไม่ซีด) → แสงแรง = สีแสงสว่าง
  }
}
/**
 * รวมทุกชั้นของแสงหลักเป็น 2 แผ่น (ทิศแสงคงที่ทั้งฉาก = ใช้ซ้ำได้แทบทุกเฟรม)
 *   mul คูณ = สีอากาศจาง ๆ ทั้งตัว (เว้นตรงที่โดนแสง — แสงจึงเด่นโดยตัวไม่สว่างเกิน) + ซอกมืด + เงาในตัว · glow ทาทับเฉพาะบนตัว (source-atop ไม่ล้นออกนอกตัว) = แสงโทนสว่างฝั่งรับแดด + แสงนวลจากฟ้า/พื้นย้อนเข้าฝั่งเงา
 * W = น้ำหนักทิศ ขวา/ซ้าย/บน
 */
function combined(p, slot, L, S, W) {
  const k = L.K, aoK = Math.min(1, L.ao * Math.min(1.15, k)), dark = S.dark * S.a * k, glow = Math.min(0.95, S.glow * S.a * k), mid = S.mid || S.light, fill = Math.min(0.6, S.fill * k), Wo = [W[1], W[0], W[2] * 0.3], top = 0.85 / Math.max(...W);   // top: แสงเฉียง (ขวา+บน) ริมที่หันหาแสงยังสว่างเต็ม
  const sig = [W, q20(dark), q20(glow), q20(fill), q20(aoK), L.amb, L.air, S.shade, S.warm, S.light, mid, S.sky].join('|');
  let e = p.img[slot];
  if (e && e.sig === sig) return e;
  if (!e) { const mk = () => { const cv = document.createElement('canvas'); cv.width = p.bw; cv.height = p.bh; return cv; }; e = p.img[slot] = { mul: mk(), glow: mk() }; }
  const gm = e.mul.getContext('2d'), gg = e.glow.getContext('2d'), A = gm.createImageData(p.bw, p.bh), G = gg.createImageData(p.bw, p.bh);
  tintInto(A.data, G.data, p, W, Wo, top, Math.min(1, k), aoK, dark, glow, fill, L.air, L.amb, S.warm, S.shade, mid, S.light, S.sky);
  gm.putImageData(A, 0, 0); gg.putImageData(G, 0, 0);
  e.sig = sig;
  return e;
}
/** แสงฟุ้งรอบตัว ย้อมสีแสงหลักแล้ว */
function haloSheet(p, slot, S, W) {
  const a = q20((S.halo || 0) * S.a), sig = [W, a, S.light].join('|');
  let e = p.img[slot];
  if (e?.sig === sig) return e.cv;
  if (!e) { const cv = document.createElement('canvas'); cv.width = p.bw; cv.height = p.bh; e = p.img[slot] = { cv, sig: '' }; }
  const g = e.cv.getContext('2d'), D = g.createImageData(p.bw, p.bh);
  for (let q = 0, z = 0; q < p.bw * p.bh; q++, z += 4) {
    const v = (p.g[0][q] * W[0] + p.g[1][q] * W[1] + p.g[2][q] * W[2]) * a;
    if (v > 0.004) { for (let i = 0; i < 3; i++) D.data[z + i] = S.light[i]; D.data[z + 3] = 255 * Math.min(0.7, v); }
  }
  g.putImageData(D, 0, 0); e.sig = sig;
  return e.cv;
}
/** เงาทอดของท่าที่เพิ่งวาด ย้อมสีแล้ว */
export const castSprite = (g, rgb, slot, warm = null) => ({ cv: tinted(g, slot, g.cast, rgb, warm), x: g.x, y: g.y, w: g.w, h: g.h });

/** เตรียมแผ่นของท่า (คืน null ถ้าขนาดเล็กเกินจะเห็น) */
function poseOf(key, P, s, step = false, near = 0.06) {
  s = Math.max(0.12, Math.min(0.62, s));
  if (Math.abs(s / sharp - 1) > near) sharp = s;   // ความคมร่วมของทุกท่า — หายใจ/ยุบตัวเปลี่ยนนิดเดียวไม่คิดแผ่นใหม่
  s = sharp;
  const k = key + '@' + s.toFixed(3) + '|' + FORM.v;
  let e = poses.get(k);
  if (!e) {
    if (poses.size >= MAX_POSES) poses.delete(poses.keys().next().value);
    e = { job: bake(typeof P === 'function' ? P() : P, s), out: null };
    poses.set(k, e);
  }
  if (!step) while (!e.out) advance(e);
  return step ? e : e.out;
}
function advance(e) { const r = e.job.next(); if (r.done) { e.out = r.value; e.job = null; } }
/** เตรียมล่วงหน้าทีละก้อน (generator) — ถ้าต้องใช้ท่านั้นก่อนเสร็จ จะทำต่อจากที่ค้างจนจบ */
export function* primeCatPose(key, P, s, L = null) {
  const e = poseOf(key, P, s, true); while (!e.out) { advance(e); yield; }
  const main = L?.srcs[0]; if (!main?.all) return;   // ห้องชั้น 1–2: ย้อมแผ่นของทิศหลักทุกทิศไว้เลย (all) — เดินไปเจอแสงทิศใหม่ไม่สะดุด
  for (const p of Object.values(e.out)) {
    if (!p?.sh) continue;
    if (!p.keyed) { p.img = {}; p.keyed = true; }
    for (const W of main.all) { combined(p, 'k' + W, L, { ...main, a: 1 }, W); yield; }
  }
}
/** น้ำหนักของแผ่นสามทิศ (ขวา/ซ้าย/บน) ตามทิศแสง — สูตรเดียวกับ litCat ตอนตัวไม่เอียง */
export const dirWeights = (ux, uy) => { const r = Math.max(0, ux), l = Math.max(0, -ux), t = Math.max(0, -uy), s = r + l + t || 1; return [q20(r / s), q20(l / s), q20(t / s)]; };

/**
 * แปะแสงเงาทับตัวที่วาดเสร็จแล้ว · T = { body, tail, head } ตัวแปลง (DOMMatrix) ของแต่ละกลุ่มตอนวาด
 * srcs[0].keys = [{ ux, uy, w }] (ห้องชั้น 1–2 · room-light.js): ทิศแสงเปลี่ยนตามที่เดิน → แผ่นของทิศตายตัวสองทิศผสมกันตามน้ำหนัก w ไม่ต้องย้อมแผ่นใหม่ระหว่างเดิน · ความแรง = srcs[0].a ตอนแปะ
 * CAT_LIGHT.L = { K ความแรงรวม, air: [r,g,b] สีอากาศ (ย้อมทั้งตัวบาง ๆ), amb: สีซอกมืด, ao, srcs: [{ ux, uy (ทิศไปหาแสง), a, light: [r,g,b], glow, · เฉพาะดวงแรก: mid สีแสงตอนอ่อน, shade, warm, sky, dark, fill, halo }] }
 * shut = หลับตาอยู่ → หัวใช้แผ่นที่ลงแสงเงาบนเปลือกตาด้วย · 'left' / 'right' = ปิดข้างเดียว (ขยิบตา) แบ่งครึ่งแผ่นที่ T.mid
 * T มีแค่บางกลุ่มได้: ผู้เรียกแปะทีละกลุ่มตามลำดับวาด (หางก่อนลงเส้นขอบหาง · หูก่อนวาดหัว) — มี body = รอบหลัก (เงาทอด + แสงฟุ้ง)
 * T.twitch = หูที่กำลังกระดิก [{ p: โคนหู, ang, left }] → แสงบนหูข้างนั้นหมุนตาม (แผ่นหูแบ่งครึ่งซ้าย/ขวาที่ mid)
 */
export function litCat(ctx, key, P, s, T, shut = false, near = 0.06) {
  const L = CAT_LIGHT.L;
  if (!L || FORM.off) return;
  if (T.body) CAT_LIGHT.body = true; if (T.head) CAT_LIGHT.head = true;   // บอกผู้เรียกว่าส่วนนี้มีแผ่นแสงเงาแล้ว
  const E = poseOf(key, P, s, false, near);   // near = ความคมต่างจากที่มีได้แค่ไหนก่อนคิดแผ่นใหม่ (ท่าทางที่ตัวยืด/ยุบเอง = กว้างกว่า)
  if (T.body && T.ground !== false) CAT_LIGHT.pose = { ground: E.ground, T: T.body };   // เงาทอด/ภาพสะท้อนใช้ต่อ (sun-light.js)
  ctx.save();
  for (const name of ['tail', 'ears', 'leg-right', 'leg-left', 'body', 'arm-right', 'arm-left', 'head', 'halo']) {
    const p = (shut === true && name === 'head' && E.headShut) || E[name], m = name === 'halo' && T.halo !== undefined ? T.halo : T[name === 'halo' ? 'body' : name];
    if (!p || !m) continue;
    ctx.setTransform(m);
    const mir = m.a * m.d - m.b * m.c < 0 ? -1 : 1;                 // กลับภาพ (หันซ้าย) = ทิศซ้ายขวาสลับ
    let turn = Math.atan2(m.b * mir, m.a * mir);
    turn = Math.abs(turn) < 0.3 ? 0 : Math.round(turn / 0.35) * 0.35;   // เอียงนิดหน่อยไม่ต้องคิดใหม่ · ตีลังกา = หมุนทิศแสงกลับเป็นขั้น
    const co = Math.cos(-turn), si = Math.sin(-turn);
    const dirs = (S) => {
      const ux = (S.ux * co - S.uy * si) * mir, uy = S.ux * si + S.uy * co, wR = Math.max(0, ux), wL = Math.max(0, -ux), wT = Math.max(0, -uy), sum = wR + wL + wT || 1;
      return [q20(wR / sum), q20(wL / sum), q20(wT / sum)];
    };
    let half = null;   // วาดเฉพาะบางส่วนของแผ่น [เริ่ม, จบ] ตามแนวนอน 0..1
    const put = (cv, op, a) => {
      if (a < 0.02) return;
      ctx.globalCompositeOperation = op; ctx.globalAlpha = Math.min(1, a);
      if (half) ctx.drawImage(cv, half[0] * p.bw, 0, (half[1] - half[0]) * p.bw, p.bh, p.x + half[0] * p.w, p.y, (half[1] - half[0]) * p.w, p.h); else ctx.drawImage(cv, p.x, p.y, p.w, p.h);
    };
    const main = L.srcs[0], keys = main.keys && (turn ? [{ ux: main.ux, uy: main.uy, w: 1 }] : main.keys), most = keys && Math.max(...keys.map((K) => K.w)), slot = (h, W) => h + (turn ? 't' : W);   // ตีลังกา: ทิศเปลี่ยนทุกขั้น → แผ่นเดียวย้อมซ้ำ (ไม่เก็บทุกมุม)
    if (keys && !p.keyed) { p.img = {}; p.keyed = true; } else if (!keys && p.keyed) { p.img = {}; p.keyed = false; }   // เข้า/ออกห้อง: ทิ้งแผ่นย้อมของอีกแบบ (ไม่กินที่สองชุด)
    if (name === 'halo') {
      if (main.halo && keys) for (const K of keys) { const W = dirs(K); put(haloSheet(p, slot('h', W), { ...main, a: 1 }, W), 'screen', L.K * main.a * K.w); }
      else if (main.halo) put(haloSheet(p, 'h' + mir + (turn ? 't' : ''), main, dirs(main)), 'screen', L.K);
      continue;
    }
    const sheets = (q) => (keys ? keys.map((K) => { const W = dirs(K); return [combined(q, slot('k', W), L, { ...main, a: 1 }, W), (0.45 + 0.55 * main.a) * K.w, main.a * Math.min(1, K.w / most)]; }) : [[combined(q, 'c' + mir + (turn ? 't' : ''), L, main, dirs(main)), 1, 1]]);
    const C = sheets(p);
    const all = () => {
      for (const [e, m] of C) put(e.mul, 'multiply', m);
      for (const [e, , a] of C) put(e.glow, 'source-atop', a);
      // โคม: ทิศเปลี่ยนตามที่เดิน → แปะแยกตามทิศ
      for (const S of L.srcs.slice(1)) dirs(S).forEach((w, d) => { const a = w * S.a * L.K * S.glow; if (a > 0.04) put(tinted(p, 'h' + d, p.hi[d], S.light), 'source-atop', a); });
    };
    if (name === 'head' && typeof shut === 'string' && E.headShut) {   // ขยิบตา: ครึ่งที่ปิดใช้แผ่นเปลือกตา
      const q = Math.max(0, Math.min(1, (T.mid - p.x) / p.w)), at = shut === 'left' ? [0, q] : [q, 1];
      half = shut === 'left' ? [q, 1] : [0, q]; all();
      const Z = E.headShut; if (keys && !Z.keyed) { Z.img = {}; Z.keyed = true; }
      half = at; const C2 = sheets(Z); for (const [e, m] of C2) put(e.mul, 'multiply', m); for (const [e, , a] of C2) put(e.glow, 'source-atop', a);
      continue;
    }
    if (name !== 'ears' || !T.twitch) { all(); continue; }
    const mid = Math.max(0, Math.min(1, (T.mid - p.x) / p.w));   // หูกระดิก: ข้างที่กระดิกหมุนตามหูจริง (โคนบิดน้อยกว่าปลาย → ใช้มุมราว 0.8)
    for (const left of [true, false]) {
      const e = T.twitch.find((q) => q.left === left);
      half = left ? [0, mid] : [mid, 1];
      ctx.save(); if (e) { ctx.translate(e.p[0], e.p[1]); ctx.rotate(e.ang * 0.8); ctx.translate(-e.p[0], -e.p[1]); } all(); ctx.restore();
    }
  }
  ctx.restore();
}
