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

/** แสงของตัวที่กำลังวาด (ผู้เรียกตั้งก่อนวาด ล้างหลังวาด) · null = วาดแบบเดิม ไม่มีผลกับที่อื่น */
export const CAT_LIGHT = { L: null, body: false, head: false, pose: null, onHead: null, eyes: null };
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

/**
 * คิดแผ่นแสงเงาของท่า · P = { parts: [{role, ops, dy}], box(ops), draw(ctx, ops), shut() = หน้าตอนหลับตา (ถ้ามี) } · s = พิกเซลต่อหน่วยไฟล์
 * P.over = ชิ้นที่อยู่หน้ากว่าแต่มีแผ่นของตัวเอง (หัวหน้าตรง แขนที่กอดหัวใจ): ทอดเงาลงชุดนี้ + นับเป็นรูปทรงรวม · P.under = ชิ้นที่อยู่หลัง (นับเป็นรูปทรงรวมอย่างเดียว)
 */
function* bake(P, s) {   // yield = พักให้เฟรมเดินต่อ (เตรียมล่วงหน้าทีละก้อนเล็ก)
  const n = P.parts.length, pad = 14;
  let X0 = 1e9, Y0 = 1e9, X1 = -1e9, Y1 = -1e9;
  for (const p of [...P.parts, ...[P.over, P.under].filter(Boolean).map((ops) => ({ ops }))]) {
    const b = P.box(p.ops), dy = p.dy || 0;
    X0 = Math.min(X0, b.x0); X1 = Math.max(X1, b.x1); Y0 = Math.min(Y0, b.y0 + dy); Y1 = Math.max(Y1, b.y1 + dy);
  }
  X0 = Math.floor(X0 - pad); Y0 = Math.floor(Y0 - pad);
  const W = Math.ceil((X1 + pad - X0) * s), H = Math.ceil((Y1 + pad - Y0) * s), N = W * H;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d', { willReadFrequently: true });
  const shot = (ops, dy) => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.setTransform(s, 0, 0, s, -X0 * s, (dy - Y0) * s);
    P.draw(g, ops);
    return g.getImageData(0, 0, W, H).data;
  };

  // ── ชิ้นส่วน: ความทึบ เส้นหมึก และชิ้นบนสุดของแต่ละจุด ──
  //   ink = เส้นหมึกของรูปทรง (ไม่นับหน้า) · line = เส้นที่เห็นจริง (รวมปาก หนวด เส้นตา — แสงไม่ทับ) · eye = ลูกตา
  const id = new Int8Array(N).fill(-1), ink = new Float32Array(N), eye = new Float32Array(N), line = new Float32Array(N), lum = (d, k) => 0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2];
  let lineShut = null;   // เส้นบนหน้าตอนหลับตา
  const layer = [];   // ลำดับก้อน: หน้า/หู/หัว = ก้อนเดียวกัน (ไม่ทอดเงาใส่กัน)
  const bodyAt = P.parts.findIndex((p) => p.role === 'body' || p.role === 'torso');
  for (const [i, p] of P.parts.entries()) {
    yield;
    const isFace = p.role === 'face', d = shot(p.ops, p.dy || 0);
    // วาดหลังตัว = อยู่หน้าตัว · ขาที่วาดก่อนตัว = ก้อนเดียวกับตัว (นักวาดเกลี่ยสีสะโพกต่อเนื่องไว้ — ไม่มีเงาตัวพาดต้นขาเป็นปื้น)
    layer.push(/^(ear|head|face)/.test(p.role) ? 100 : p.role === 'belly' || i === bodyAt || (i < bodyAt && /^leg/.test(p.role)) ? 40 : i < bodyAt ? i : 50 + i);
    // หน้าอยู่ในชิ้นหัว (ภาพวิ่ง/กระโดด) → วาดซ้ำแบบไม่มีหน้า ใช้หาเส้นหมึกของรูปทรง
    if (p.role === 'head') yield;
    const plain = isFace ? null : p.role === 'head' ? shot(noFace(p.ops), p.dy || 0) : d;
    if (isFace && P.shut) {
      const c = shot(P.shut(), p.dy || 0); lineShut = line.slice();
      for (let q = 0; q < N; q++) if (c[q * 4 + 3] >= 128) lineShut[q] = smooth(132, 88, lum(c, q * 4));
      yield;
    }
    for (let q = 0; q < N; q++) {
      const k = q * 4;
      if (d[k + 3] < 128) continue;
      line[q] = smooth(132, 88, lum(d, k));
      if (isFace) continue;
      id[q] = i;
      ink[q] = smooth(132, 88, lum(plain, k));
    }
    const eyes = /^(head|face)$/.test(p.role) ? onlyEyes(p.ops) : [];
    if (eyes.length) { yield; const e = shot(eyes, p.dy || 0); for (let q = 0; q < N; q++) if (e[q * 4 + 3]) eye[q] = e[q * 4 + 3] / 255; }
  }

  const over = new Uint8Array(N), solidAll = new Uint8Array(N);   // over = มีชิ้นที่อยู่หน้ากว่าบังจุดนี้
  if (P.over) { yield; const d = shot(P.over, 0); for (let q = 0; q < N; q++) if (d[q * 4 + 3] >= 128) over[q] = 1; }
  if (P.under) { yield; const d = shot(P.under, 0); for (let q = 0; q < N; q++) if (d[q * 4 + 3] >= 128) solidAll[q] = 1; }
  for (let q = 0; q < N; q++) if (id[q] >= 0 || over[q]) solidAll[q] = 1;

  // ── ปริมาตร: ตาข่ายครึ่งความละเอียด · กำแพง = นอกตัว + เส้นหมึก ──
  const w = Math.ceil(W / 2), h = Math.ceil(H / 2), M = w * h;
  const wall = new Uint8Array(M), u = new Float32Array(M);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let bad = 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const X = Math.min(W - 1, 2 * x + dx), Y = Math.min(H - 1, 2 * y + dy), q = Y * W + X;
      if (id[q] < 0) bad += 1; else bad += ink[q] * 0.75;
    }
    if (bad > 0.9) wall[y * w + x] = 1;
  }
  yield;
  inflate(u, wall, w, h, 1);
  yield;
  const ht = new Float32Array(M);
  for (let q = 0; q < M; q++) ht[q] = 2 * Math.sqrt(u[q]);
  blur(ht, w, h, Math.max(0.8, 5 * s));
  // ทิศผิว (nx, ny) · nz จากความชัน
  const nx = new Float32Array(M), ny = new Float32Array(M), nz = new Float32Array(M);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const q = y * w + x, gx = (ht[q - 1] - ht[q + 1]) * 0.5, gy = (ht[q - w] - ht[q + w]) * 0.5, l = 1 / Math.hypot(gx, gy, 0.78);
    nx[q] = gx * l; ny[q] = gy * l; nz[q] = 0.78 * l;
  }
  blur(nx, w, h, Math.max(0.6, 3 * s)); blur(ny, w, h, Math.max(0.6, 3 * s));

  // ── เงาชิ้นหน้าลงชิ้นหลัง: เดินจากผิวไปทางแสง เจอชิ้นที่อยู่หน้ากว่าหลังข้ามเส้นหมึก = โดนบัง ──
  const lay = new Int16Array(M).fill(-1), ink2 = new Float32Array(M), ov2 = new Uint8Array(M), all2 = new Uint8Array(M);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = Math.min(H - 1, 2 * y) * W + Math.min(W - 1, 2 * x), q2 = Math.min(H - 1, 2 * y + 1) * W + Math.min(W - 1, 2 * x + 1);
    lay[y * w + x] = id[q] < 0 ? -1 : layer[id[q]]; ov2[y * w + x] = over[q]; all2[y * w + x] = solidAll[q];
    ink2[y * w + x] = Math.max(ink[q], ink[q2], ink[Math.min(H - 1, 2 * y) * W + Math.min(W - 1, 2 * x + 1)]);
  }
  const reach = 62 * s / 2;   // เงาทอดไกลสุด ~62 หน่วยไฟล์
  const cast = function* (ang, spread, rays, far) {
    const out = new Float32Array(M), S = [];
    for (let r = 0; r < rays; r++) {
      const an = ang + (rays > 1 ? (r / (rays - 1) - 0.5) * spread : 0), L = far * reach;
      const st = []; for (let k = 1; k <= 9; k++) { const t = (k / 9) ** 1.25 * L; st.push([Math.cos(an) * t, Math.sin(an) * t, 1 - (k - 1) / 9.5]); }
      S.push(st);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!x && y % 48 === 47) yield;
      const q = y * w + x, me = lay[q];
      if (me < 0 || me === 100) continue;   // หัวอยู่หน้าสุด ไม่มีใครบัง
      let sum = 0;
      for (const st of S) {
        let crossed = ink2[q] > 0.4;
        for (const [dx, dy, wt] of st) {
          const X = Math.round(x + dx), Y = Math.round(y + dy);
          if (X < 0 || Y < 0 || X >= w || Y >= h) break;
          const z = Y * w + X;
          if (ov2[z]) { sum += wt; break; }   // ชิ้นหน้าที่มีแผ่นของตัวเอง (หัว) บังแสง
          if (lay[z] < 0) break;   // ออกไปนอกตัวแล้ว (ช่องระหว่างขา) = ที่โล่ง ไม่มีใครบัง
          if (ink2[z] > 0.35) crossed = true;
          if (lay[z] > me && crossed) { sum += wt; break; }
        }
      }
      out[q] = sum / S.length;
    }
    blur(out, w, h, Math.max(0.8, 5 * s));
    return out;
  };
  yield;
  const C = [];
  for (const an of [-0.7, Math.PI + 0.7, -Math.PI / 2]) { C.push(yield* cast(an, an === -Math.PI / 2 ? 1.1 : 1, 5, 1)); yield; }
  const AO = yield* cast(-Math.PI / 2, 5.2, 10, 0.62);   // แสงรอบทิศเข้าไม่ถึง (ใต้คาง ซอกแขน ซอกขา)

  // ── ระยะจากขอบตัว (ขอบนอกเท่านั้น) สำหรับเส้นแสงด้านใน ──
  const sil = new Float32Array(N);
  for (let q = 0; q < N; q++) sil[q] = solidAll[q];
  yield;
  const near = sil.map((v, q) => v * (1 - (over[q] ? 0 : ink[q]))); blur(near, W, H, Math.max(2, FORM.width * s));   // นับจากขอบในของเส้น (ไม่งั้นเส้นขอบบังแสงไปครึ่งหนึ่ง)
  const rimIn = Float32Array.from(sil); blur(rimIn, W, H, Math.max(1, 2.2 * s));
  const edge0 = (q) => smooth(0.55, 0.92, rimIn[q]);   // จางออกที่ริมนอกสุด

  // ── รวมเป็นค่าต่อจุดเต็มความละเอียด: เงา 3 ทิศ · แสง 3 ทิศ · ซอกมืด ──
  const F = furNoise(), mk = () => ({ sh: [0, 1, 2].map(() => new Uint8Array(N)), hi: [0, 1, 2].map(() => new Uint8Array(N)), ao: new Uint8Array(N), on: new Uint8Array(N) });
  const open = mk(), shut = lineShut ? mk() : null, { sh, hi, ao } = open;   // ลืมตา · หลับตา (ต่างกันเฉพาะบนหัว)
  const samp = (A, fx, fy) => {
    const x = Math.max(0, Math.min(w - 1.001, fx)), y = Math.max(0, Math.min(h - 1.001, fy)), x0 = x | 0, y0 = y | 0, a = x - x0, b = y - y0, q = y0 * w + x0;
    const r = Math.min(w - 1, x0 + 1) - x0, d = (Math.min(h - 1, y0 + 1) - y0) * w;
    return (A[q] * (1 - a) + A[q + r] * a) * (1 - b) + (A[q + d] * (1 - a) + A[q + d + r] * a) * b;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const q = y * W + x;
    if (!x && y % 40 === 0) yield;
    if (id[q] < 0) continue;
    const fx = x / 2 - 0.25, fy = y / 2 - 0.25;
    const NX = samp(nx, fx, fy), NY = samp(ny, fx, fy), NZ = Math.sqrt(Math.max(0, 1 - NX * NX - NY * NY));
    const ux = x / s, uy = y / s, fur = F.a[((uy * 0.42) | 0) % F.N * F.N + ((ux * 0.42) | 0) % F.N];
    const edge = smooth(0.985, 0.74, near[q]);
    // ผิวที่หันลงรับแสงสะท้อนจากพื้น → เงาด้านล่างเบาลง (หน้าไม่หมอง โคนขาด้านในไม่เป็นปื้น) · จางที่ริมนอกสุด (กันล้นขอบตอนหาง/แขนขยับ)
    const head = layer[id[q]] === 100, keep = edge0(q), low = head ? 1 - 0.62 * smooth(-0.1, 0.6, NY) : 1 - 0.72 * smooth(-0.05, 0.5, NY);
    const E = eye[q], aoV = 255 * clamp01(samp(AO, fx, fy) * 1.5 + smooth(0.35, 0.95, NY) * 0.3 * low) * keep;
    ao[q] = aoV * (1 - 0.8 * E); open.on[q] = 255 * (1 - 0.7 * E); if (shut && head) { shut.ao[q] = aoV; shut.on[q] = 255; }   // on = เนื้อตัว (สีอากาศย้อมทั้งตัว ยกเว้นตา)
    for (let i = 0; i < 3; i++) {
      const [lx, ly, lz] = DIRS[i], nl = NX * lx + NY * ly + NZ * lz + fur * 0.045;
      const form = smooth(0.46, -0.42, nl), c = samp(C[i], fx, fy) * (i === 2 ? 0.8 : 1);
      const shV = 255 * clamp01(1 - (1 - form * 0.92 * low) * (1 - clamp01(c * 1.25))) * keep;
      const flat = Math.max(0, NX * lx + NY * ly), soft = smooth(FORM.wide[0], FORM.wide[1], nl) * FORM.wide[2], rim = edge * smooth(0.12, 0.6, flat) * FORM.rim;
      const hiV = 255 * (1 - (1 - soft) * (1 - rim)) * (1 - clamp01(c * 1.6)) * smooth(0.42, 0.6, rimIn[q]), ln = 1 - FORM.line;
      sh[i][q] = shV * (1 - 0.85 * E); hi[i][q] = hiV * (1 - 0.92 * E) * (1 - ln * line[q]);
      if (shut && head) { shut.sh[i][q] = shV; shut.hi[i][q] = hiV * (1 - ln * lineShut[q]); }
    }
  }

  yield;
  // ── แสงฟุ้งรอบขอบที่โดนแดด (1/4 ความละเอียด ยื่นออกนอกตัว): ขอบขนสว่างล้นเป็นไอนุ่ม แบบถ่ายย้อนแสง ──
  const zm = Math.ceil(76 * s / 4), zw = Math.ceil(W / 4) + 2 * zm, zh = Math.ceil(H / 4) + 2 * zm;
  const halo = { bw: zw, bh: zh, x: X0 - 4 * zm / s, y: Y0 - 4 * zm / s, w: 4 * zw / s, h: 4 * zh / s, img: {}, g: hi.map((A) => {
    const a = new Float32Array(zw * zh);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = A[y * W + x]; if (v > 150) a[((y >> 2) + zm) * zw + (x >> 2) + zm] += (v - 150) / 1700; }
    const b = a.slice(); blur(a, zw, zh, Math.max(1, 13 * s / 4)); blur(b, zw, zh, Math.max(1, 38 * s / 4));
    return a.map((v, q) => v * 1.1 + b[q] * 2.1);
  }) };

  const isHead = (i) => layer[i] === 100, isTail = (i) => P.parts[i].role === 'tail', isEar = (i) => /^ear/.test(P.parts[i].role);
  // ── แยกเป็น 3 แผ่นตามการขยับ: ตัว (ลำตัว แขน ขา) · หาง · หัว — แผ่นเดียวกันไม่มีรอยต่อระหว่างชิ้น ──
  // แขนที่แกว่งได้ (P.piv = จุดหมุนที่ไหล่) มีแผ่นของตัวเอง · ใกล้ไหล่ค่อย ๆ ส่งต่อให้แผ่นตัว = ไม่มีรอยต่อ
  const swing = {}, still = new Float32Array(N).fill(1);   // still = น้ำหนักของแผ่นตัว
  if (P.piv) {
    const inn = new Float32Array(N), r = Math.max(1, 5 * s);
    for (let q = 0; q < N; q++) inn[q] = id[q] >= 0 && !isHead(id[q]) && !isTail(id[q]) ? 1 : 0;
    blur(inn, W, H, r);
    P.parts.forEach((p, i) => {
      const v = P.piv[p.role]; if (!v) return;
      const A = swing[p.role] = new Float32Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (id[y * W + x] === i) A[y * W + x] = smooth(20, 64, Math.hypot(X0 + x / s - v[0], Y0 + y / s - v[1]));
      blur(A, W, H, r);   // เกลี่ยเฉพาะในเนื้อตัว (ไม่นับที่ว่าง) — กลางแขนยังเป็นของแผ่นแขนเต็ม ๆ
      for (let q = 0; q < N; q++) { A[q] = inn[q] > 0.01 && id[q] >= 0 && !isHead(id[q]) && !isTail(id[q]) ? Math.min(1, A[q] / inn[q]) : 0; still[q] = Math.max(0, still[q] - A[q]); }
    });
  }
  yield;
  // เงาบนอกยื่นเข้าใต้คางอีกนิด — หัวโยกขึ้นแล้วไม่เห็นช่องสว่างระหว่างคางกับเงา (ทับแค่ความหนาเส้นหมึก)
  const tuck = Math.max(1, Math.round(4.5 * s)), chin = new Uint8Array(N);
  for (let x = 0; x < W; x++) for (let y = tuck; y < H; y++) {
    const q = y * W + x;
    if (id[q] < 0 || layer[id[q]] === 100 || id[q - W] < 0 || layer[id[q - W]] !== 100) continue;
    for (let k = 1; k <= tuck; k++) { const z = q - k * W, f = 1 - k / (tuck + 1); ao[z] = Math.max(ao[z], ao[q] * f); for (let i = 0; i < 3; i++) sh[i][z] = Math.max(sh[i][z], sh[i][q] * f); chin[z] = 1; still[z] = 1; }
  }
  const sheet = (own, dy, wt = null, grow = 0, O = open) => {
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = id[y * W + x]; if (i >= 0 && own(i, y * W + x)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, cut = (A) => {
      const o = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const q = (y + y0) * W + x + x0; if (id[q] >= 0 && own(id[q], q)) o[y * bw + x] = wt ? A[q] * wt[q] : A[q]; }
      if (grow) spread(o, bw, bh, grow);
      return o;
    };
    return { bw, bh, x: X0 + x0 / s, y: Y0 + y0 / s - dy, w: bw / s, h: bh / s, sh: O.sh.map(cut), hi: O.hi.map(cut), ao: cut(O.ao), on: cut(O.on), img: {} };
  };
  yield;
  // ── เงาทอดของท่านี้ (ครึ่งความละเอียด): โคนคมเข้ม → ปลายนุ่มจาง ตามความสูงจากพื้น · ไม่มีพื้น (ตีลังกา) = นุ่มเท่ากันทั้งตัว ──
  const solid = new Float32Array(M); for (let q = 0; q < M; q++) solid[q] = all2[q];
  const near1 = solid.slice(), far1 = solid.slice(); blur(near1, w, h, Math.max(1, 7 * s)); blur(far1, w, h, Math.max(1, 21 * s));   // ปลายเงาละลายนุ่มแบบเงาแดดจริง
  const footY = P.foot == null ? null : (P.foot - Y0) * s / 2, tallY = 560 * s / 2, cast8 = new Uint8Array(M);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = y * w + x, u2 = footY == null ? 0.7 : clamp01((footY - y) / tallY), a = smooth(0.02, 0.3, u2), b = smooth(0.35, 0.8, u2);
    cast8[q] = 255 * clamp01((solid[q] * (1 - a) + near1[q] * a) * (1 - b) + far1[q] * b) * (1 - 0.2 * u2);
  }
  // ── ภาพสะท้อนบนพื้นขัดเงา: ภาพท่านี้ครึ่งความละเอียด จางตามความสูง ──
  let mirror = null;
  if (footY != null && !P.noGround) {
    mirror = document.createElement('canvas'); mirror.width = w; mirror.height = h;
    const mg = mirror.getContext('2d');
    for (const q of P.parts) { mg.setTransform(s / 2, 0, 0, s / 2, -X0 * s / 2, ((q.dy || 0) - Y0) * s / 2); P.draw(mg, q.ops); }
    if (P.over) { mg.setTransform(s / 2, 0, 0, s / 2, -X0 * s / 2, -Y0 * s / 2); P.draw(mg, P.over); }
    mg.setTransform(1, 0, 0, 1, 0, 0); mg.globalCompositeOperation = 'destination-in';
    const gr = mg.createLinearGradient(0, footY, 0, footY - tallY * 0.42);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    mg.fillStyle = gr; mg.fillRect(0, 0, w, h);
  }
  const ground = { bw: w, bh: h, x: X0, y: Y0, w: 2 * w / s, h: 2 * h / s, cast: cast8, mirror, img: {} };
  yield;
  cv.width = cv.height = 0;
  return {
    ground, halo,
    body: sheet((i, q) => (!isHead(i) && !isTail(i)) || chin[q], 0, still),
    tail: sheet(isTail, 0, null, Math.max(1, Math.round(5 * s))),   // หางขยับพ้นอุ้งเท้าที่บังอยู่ → ขยายแผ่นเผื่อไว้
    ears: sheet(isEar, 0),   // ท่ายืนหันข้าง: หูกระดิกเอง → แผ่นแยก ขยายใต้ขอบหัวเผื่อไว้
    head: sheet((i) => isHead(i) && !isEar(i), P.parts.find((p) => p.role === 'head')?.dy || 0),
    headShut: shut && sheet((i) => isHead(i) && !isEar(i), 0, null, 0, shut),
    ...Object.fromEntries(Object.keys(swing).map((r) => [r, sheet((i, q) => swing[r][q] > 0.004, 0, swing[r])])),
  };
}

/** ขยายค่าออกนอกขอบ n จุด จางลงเรื่อย ๆ */
function spread(a, w, h, n) {
  for (let k = 0; k < n; k++) {
    const b = a.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const q = y * w + x;
      if (!b[q]) a[q] = Math.max(b[q - 1], b[q + 1], b[q - w], b[q + w]) * (1 - 1 / (n + 1));
    }
  }
}
/** ∇²u = −k², u = 0 ที่กำแพง → u โค้งแบบลูกบอลในทุกก้อน · เริ่มจากตาข่ายหยาบก่อน (ก้อนใหญ่อย่างหัวจึงโค้งเต็ม ไม่แบนกลาง) */
function inflate(u, wall, w, h, k) {
  if (Math.min(w, h) > 24) {
    const W = w >> 1, H = h >> 1, cu = new Float32Array(W * H), cw = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = 2 * y * w + 2 * x; cw[y * W + x] = wall[q] + wall[q + 1] + wall[q + w] + wall[q + w + 1] > 1 ? 1 : 0; }
    inflate(cu, cw, W, H, k * 2);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (wall[y * w + x]) continue;
      const fx = Math.max(0, Math.min(W - 1.01, x / 2 - 0.25)), fy = Math.max(0, Math.min(H - 1.01, y / 2 - 0.25)), X = fx | 0, Y = fy | 0, a = fx - X, b = fy - Y, q = Y * W + X;
      u[y * w + x] = (cu[q] * (1 - a) + cu[q + 1] * a) * (1 - b) + (cu[q + W] * (1 - a) + cu[q + W + 1] * a) * b;
    }
  }
  for (let it = 0; it < 90; it++) {
    for (let y = 1; y < h - 1; y++) for (let x = 1 + ((y + it) & 1), o = y * w; x < w - 1; x += 2) {
      const q = o + x;
      if (wall[q]) continue;
      const r = (u[q - 1] + u[q + 1] + u[q - w] + u[q + w] + k * k) * 0.25;
      u[q] += (it < 80 ? 1.8 : 1) * (r - u[q]); if (u[q] < 0) u[q] = 0;
    }
  }
}

function blur(a, w, h, r) {   // เบลอเฉลี่ยกรอบ 2 รอบ (ใกล้เกาส์) ทำที่เดิม
  const R = Math.max(1, Math.round(r)), t = new Float32Array(Math.max(w, h));
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0;
      for (let x = -R; x <= R; x++) s += a[o + Math.max(0, Math.min(w - 1, x))];
      for (let x = 0; x < w; x++) { t[x] = s / (2 * R + 1); s += a[o + Math.min(w - 1, x + R + 1)] - a[o + Math.max(0, x - R)]; }
      for (let x = 0; x < w; x++) a[o + x] = t[x];
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -R; y <= R; y++) s += a[Math.max(0, Math.min(h - 1, y)) * w + x];
      for (let y = 0; y < h; y++) { t[y] = s / (2 * R + 1); s += a[Math.min(h - 1, y + R + 1) * w + x] - a[Math.max(0, y - R) * w + x]; }
      for (let y = 0; y < h; y++) a[y * w + x] = t[y];
    }
  }
}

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
  for (let q = 0, z = 0; q < p.ao.length; q++, z += 4) {
    let sh = 0, hi = 0, fi = 0;
    for (let d = 0; d < 3; d++) { if (W[d]) { sh += p.sh[d][q] * W[d]; hi += p.hi[d][q] * W[d]; } if (Wo[d]) fi += p.hi[d][q] * Wo[d]; }
    if (!p.on[q] && !sh && !hi && !fi && !p.ao[q]) continue;
    hi = Math.min(255, hi * top);
    const v = p.on[q] / 255 * Math.min(1, k) * (1 - smooth(20, 150, hi));
    const a = p.ao[q] / 255 * aoK, b = Math.min(1, sh / 255 * dark), m = smooth(30, 170, sh);
    const c = [0, 0, 0];
    for (let i = 0; i < 3; i++) c[i] = (1 - v + v * L.air[i] / 255) * (1 - a + a * L.amb[i] / 255) * (1 - b + b * (S.warm[i] + (S.shade[i] - S.warm[i]) * m) / 255);
    const al = 1 - Math.min(c[0], c[1], c[2]);
    if (al > 0.004) { for (let i = 0; i < 3; i++) A.data[z + i] = 255 * clamp01((c[i] - 1 + al) / al); A.data[z + 3] = 255 * al; }
    const g1 = Math.min(1, hi / 255 * glow), g2 = Math.min(1, fi / 255 * fill) * (1 - g1), gs = g1 + g2, u = smooth(0.18, 0.8, hi / 255);   // แสงอ่อน = สีขนอุ่นอิ่ม (ไม่ซีด) → แสงแรง = สีแสงสว่าง
    if (gs > 0.004) { for (let i = 0; i < 3; i++) G.data[z + i] = ((mid[i] + (S.light[i] - mid[i]) * u) * g1 + S.sky[i] * g2) / gs; G.data[z + 3] = 255 * gs; }
  }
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
export function* primeCatPose(key, P, s) { const e = poseOf(key, P, s, true); while (!e.out) { advance(e); yield; } }

/**
 * แปะแสงเงาทับตัวที่วาดเสร็จแล้ว · T = { body, tail, head } ตัวแปลง (DOMMatrix) ของแต่ละกลุ่มตอนวาด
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
    if (name === 'halo') { const S = L.srcs[0]; if (S.halo) put(haloSheet(p, 'h' + mir + (turn ? 't' : ''), S, dirs(S)), 'screen', L.K); continue; }
    const main = L.srcs[0], C = combined(p, 'c' + mir + (turn ? 't' : ''), L, main, dirs(main));
    const all = () => {
      put(C.mul, 'multiply', 1); put(C.glow, 'source-atop', 1);
      // โคม: ทิศเปลี่ยนตามที่เดิน → แปะแยกตามทิศ
      for (const S of L.srcs.slice(1)) dirs(S).forEach((w, d) => { const a = w * S.a * L.K * S.glow; if (a > 0.04) put(tinted(p, 'h' + d, p.hi[d], S.light), 'source-atop', a); });
    };
    if (name === 'head' && typeof shut === 'string' && E.headShut) {   // ขยิบตา: ครึ่งที่ปิดใช้แผ่นเปลือกตา
      const q = Math.max(0, Math.min(1, (T.mid - p.x) / p.w)), at = shut === 'left' ? [0, q] : [q, 1];
      half = shut === 'left' ? [q, 1] : [0, q]; all();
      const Z = E.headShut, C2 = combined(Z, 'c' + mir + (turn ? 't' : ''), L, main, dirs(main));
      half = at; put(C2.mul, 'multiply', 1); put(C2.glow, 'source-atop', 1);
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
