// src/town/shape-light.js
// ─────────────────────────────────────────────────────────────
// แสงนุ่มบนตัวจาก "รูปทรงตอนนั้น" (ผู้ใช้ 22 ธ.ค. 2026 "ทำต่อได้เลย" — ท่าทางต่าง ๆ และตอนใส่ชุดให้แสงเข้าชุดกับท่ายืน)
//   ท่าที่มีแผ่นแสงเงาคิดไว้แล้ว (cat-light.js) ใช้แผ่นนั้น · ที่เหลือ (ใส่ชุด แมวพันธุ์อื่น ช่วงเปลี่ยนท่า) ใช้ไฟล์นี้
// วิธี: รูปเงาของก้อนนั้น (หัว / ตัว แยกกัน) เบลอหลายระดับด้วยการย่อ → เลื่อนไปทางแสงแล้วลบกัน
//   I(x) · (1 − I(x + d·ทิศแสง)) = ด้านที่หันหาแสง ไล่นุ่มจากขอบเข้าใน · กลับทิศ = ด้านเงา
//   ไม่อ่านพิกเซล ไม่ส่งภาพขึ้นการ์ดจอ ไม่ใช้ ctx.filter (Safari)
//   ที่กินแรงคือ "สลับผืน" ไม่ใช่จำนวนครั้งที่วาด → ทุกก้อนทำขั้นเดียวกันพร้อมกันบนผืนเดียว แบ่งเป็นช่อง (7 ผืนต่อตัว จากเดิม ~35)
// สี/ความแรงมาจากแสงชุดเดียวกับแผ่นที่คิดไว้ (lightOn ใน sun-light.js) → เข้าชุดกันทุกท่า
// ─────────────────────────────────────────────────────────────

/** ระยะเป็นหน่วยตัว (ตัวสูง ~560) · even = แสงเพิ่มความสว่างเท่ากันทุกสี (1) หรือเอนไปทางสีแสงบนขนส้ม (0) · tint = ย้อมสีแสงบนของสีขาว · wide = แสงนวลกว้าง [เบลอ, เลื่อน, แรง] · rim = เส้นแสงริมตัว · dark = ด้านเงา · low = ใต้ตัว · chin = เงาหัวลงตัว [เบลอ, ลง, ข้าง, แรง] */
export const SOFT = { wide: [26, 46, 0.85], rim: [8, 18, 2.4], dark: [30, 60, 0.95], low: [22, 34, 0.5], chin: [15, 26, 14, 0.85], halo: 0.5, eye: 0.9, fade: 70, even: 0.8, tint: 0.5 };

const BUF = {}, PAD = 6, HALO = 3;   // PAD = เว้นระหว่างช่อง · HALO = แสงฟุ้งล้นกรอบได้กี่พิกเซล (ผืน 1/8)
/** ผืนที่แบ่งเป็นช่อง: ล้างทั้งผืนทุกครั้ง (เบราว์เซอร์ไม่ต้องก๊อปภาพเก่าไว้) */
export function buf(name, w, h) {
  w = Math.max(1, Math.ceil(w)); h = Math.max(1, Math.ceil(h));
  let e = BUF[name];
  if (!e) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; e = BUF[name] = { cv, g: cv.getContext('2d') }; }
  if (e.cv.width < w || e.cv.height < h) { const a = Math.max(e.cv.width, w), b = Math.max(e.cv.height, h); e.cv.width = a; e.cv.height = b; }
  const g = e.g;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, e.cv.width, e.cv.height);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';   // ย่อทีละครึ่ง/หลายจุดเอง
  return e;
}
/** วาดในช่อง (x, y, w, h) เท่านั้น */
export function cell(g, x, y, w, h, f) {
  g.save(); g.beginPath(); g.rect(x, y, Math.ceil(w), Math.ceil(h)); g.clip(); f(); g.restore();
}
/** แปะช่อง m ลงกรอบ */
export const put = (g, m, x, y, w, h) => g.drawImage(m.cv, m.x, m.y, m.w, m.h, x, y, w, h);
/** ย่อแบบเฉลี่ยจริง 4 จุด */
const mean = (g, m, x, y, w, h, t = 0.25, a = 1) => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.25 * a; for (const [a, b] of [[-t, -t], [t, -t], [-t, t], [t, t]]) put(g, m, x + a, y + b, w, h); };
/** สีของชั้น color-dodge ที่ทำให้ขนส้มสว่างขึ้นเป็นสีแสง col พอดี (สีอื่นสว่างขึ้นในสัดส่วนเดียวกัน) */
const FUR = [235, 158, 98], lift = (col) => { const s = col.map((v, i) => Math.max(0, 1 - FUR[i] / v)), a = (s[0] + s[1] + s[2]) / 3; return s.map((v) => Math.round(255 * Math.min(0.6, v + (a - v) * SOFT.even))); };
/** ระดับย่อ (1/2 1/4 1/8 1/16) ที่พอดีกับการเบลอราว r พิกเซล */
const levelOf = (r) => 2 ** Math.max(1, Math.min(4, Math.round(Math.log2(Math.max(2, r * 0.9)))));
/** จางขอบช่องสามด้าน (ซ้าย ขวา บน) กว้าง f */
function fade(g, x, y, w, h, f) {
  g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
  for (const [x0, y0, x1, y1, a, b, c, d] of [[x, y, x + f, y, x, y, f, h], [x + w, y, x + w - f, y, x + w - f, y, f + 1, h], [x, y, x, y + f, x, y, w, f]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#000'); q.addColorStop(0.35, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(a, b, c, d); }
}
const CROSS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];

/** เงาทอดสามระดับ (โคนคม → ปลายนุ่มจาง): ความเข้มตามความสูงของตัว */
const FADE = [[[0, 1], [0.12, 0.92], [0.4, 0], [1, 0]], [[0, 0], [0.12, 0.06], [0.4, 0.8], [0.62, 0.42], [0.85, 0], [1, 0]], [[0, 0], [0.4, 0], [0.62, 0.3], [0.85, 0.56], [1, 0.44]]];

/**
 * ลงแสงทั้งตัว: shapeStart → shapeAdd ทีละก้อนจากหลังไปหน้า (ตัว → หัว ไม่เกิน 2) → shapeEnd
 * FW, FH = กรอบเต็ม (พิกเซล) · { x, y, w, h } = เฉพาะรอบตัวน้องในกรอบนั้น: คิดแสงแค่ตรงนี้ (ของที่ยื่นเลยออกไป แสงค่อย ๆ จาง ไม่ขาดเป็นเส้น)
 * u = พิกเซลต่อหน่วยตัว · q = กรอบที่มีเนื้อภาพจริงในผืน (นอกนั้นว่างเปล่า): ขั้นที่ทำละเอียดเต็มจอทำแค่ในนี้ ภาพเท่าเดิมทุกพิกเซล
 * shapeAdd(…, more = true) = ยังมีก้อนถัดไป: เก็บภาพก้อนนี้ไว้ผืนหนึ่ง ผู้เรียกล้างผืนเดิมไปวาดก้อนถัดไปได้เลย (ที่เหลือทำรวดเดียวใน shapeEnd — สลับผืนน้อยลง 4 ครั้ง)
 *   lit = false: วาดเฉย ๆ (มีแสงจากแผ่นที่คิดไว้แล้ว) แต่ยังทอดเงาลงก้อนหลัง · eyes = [[x, y, rx, ry]] ดวงตาที่เปิดอยู่ (ไม่ลงแสงเงา)
 */
export function shapeStart(FW, FH, { x, y, w: W, h: H }, u, q = { x: 0, y: 0, w: FW, h: FH }) {
  const z0 = u > 0.45 ? 4 : 2, X = Math.ceil(W / z0) + PAD, Y = Math.ceil(H / z0) + PAD;   // จอละเอียดขึ้น = ย่อมากขึ้น → ความละเอียดของแสงเทียบกับตัวเท่าเดิม
  const tx = Math.max(x, q.x), ty = Math.max(y, q.y), t = { x: tx, y: ty, w: Math.max(1, Math.min(x + W, q.x + q.w) - tx), h: Math.max(1, Math.min(y + H, q.y + q.h) - ty) };   // กรอบคิดแสง ∩ เนื้อภาพ
  return { FW, FH, x, y, W, H, X, Y, z0, u, q, t, list: [] };
}
export function shapeAdd(s, cv, lit, eyes = [], more = false) {
  if (more) { const { FW, FH, q } = s, b = buf('part', FW, FH); b.g.drawImage(cv, q.x, q.y, q.w, q.h, q.x, q.y, q.w, q.h); cv = b.cv; }
  s.list.push({ cv, lit, eyes });
}
/**
 * L = แสงจาก lightOn() · cast = { f: ระดับเท้า, t: ความสูงตัว } (พิกเซลในกรอบเต็ม) → ทำรูปเงาทอดให้ด้วย
 * คืน { cv, g, halo, mask, soft, at, far = รูปเงานุ่มฟุ้งเลยเนื้อภาพไม่เกินกี่พิกเซล } ภาพที่ลงแสงแล้ว (กรอบเต็ม) + แผ่นแสงฟุ้ง + รูปเงาทอดสามระดับ + รูปเงานุ่ม (สองอันหลังครอบแค่กรอบ at)
 */
export function shapeEnd({ FW, FH, x: ox, y: oy, W, H, X, Y, z0, u, q, t: T, list }, L, cast = null) {
  const S = L.srcs[0], k = L.K, F = SOFT, n = list.length, w2 = W / z0, h2 = H / z0, at = { x: ox, y: oy, w: W, h: H }, far = z0 * 14;
  const rW = F.wide[0] * u, rT = F.rim[0] * u, rC = F.chin[0] * u, zs = [...new Set([...(cast ? [z0 * 2, z0 * 4] : []), ...[rW, rT, rC].map(levelOf)])].filter((z) => z > z0);

  // 1–2 · รูปเงาย่อ: 1/z0 แล้วต่อเป็นระดับที่เล็กลงเท่าที่ใช้
  const A = buf('half', X * 2, Y);
  list.forEach((o, i) => { const m = { cv: o.cv, x: ox, y: oy, w: W, h: H }; if (z0 > 2) cell(A.g, X * i, 0, w2, h2, () => mean(A.g, m, X * i, 0, w2, h2)); else put(A.g, m, X * i, 0, w2, h2); });
  const at2 = list.map((o, i) => ({ cv: A.cv, x: X * i, y: 0, w: w2, h: h2 })), small = {};
  if (zs.length) {
    let y = 0; const rows = zs.map((z) => { const v = y; y += Math.ceil(H / z) + PAD; return v; }), step = Math.ceil(W / Math.min(...zs)) + PAD, D = buf('small', step * 2, y), g = D.g;
    zs.forEach((z, r) => { small[z] = at2.map((m, i) => {
      const x = step * i, w = W / z, h = H / z;   // ย่อเกินครึ่ง: เฉลี่ย 4 จุด (ไม่พึ่ง mipmap — Safari ไม่มี)
      cell(g, x, rows[r], w, h, () => (z > z0 * 2 ? mean(g, m, x, rows[r], w, h) : put(g, m, x, rows[r], w, h)));
      return { cv: D.cv, x, y: rows[r], w, h }; }); });
  }
  const shape = (i, r) => { const z = levelOf(r); return z > z0 ? small[z][i] : at2[i]; };

  const lit = list.some((o) => o.lit);
  // 3 · เบลอ: แปะ 5 จุดเกลี่ยให้เนียน (กว้าง · บาง · เงาหัว)
  const I = buf('blur', X * 3, Y * 2), chin = `rgb(${S.shade.map((v, i) => Math.round((v + L.amb[i]) / 2)).join()})`;
  const blur = (m, r, q, x, y, col) => {
    const w = W / q, h = H / q, t = r * 0.55 / q, g = I.g;
    cell(g, x, y, w, h, () => { CROSS.forEach(([a, b], i) => { g.globalAlpha = 1 / (i + 1); put(g, m, x + a * t, y + b * t, w, h); }); if (col) { g.globalAlpha = 1; g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(x, y, w + 1, h + 1); } });
    return { cv: I.cv, x, y, w, h, q };
  };
  const B = list.map((o, i) => o.lit && { wide: blur(shape(i, rW), rW, z0, 0, Y * i), thin: blur(shape(i, rT), rT, z0, X, Y * i), over: i < n - 1 ? blur(shape(n - 1, rC), rC, z0, X * 2, Y * i, chin) : null });

  // 4 · ด้านที่หันไปทาง (ux, uy): I · (1 − I เลื่อน) ย้อมสี
  const glow = S.glow * S.a * k, mid = S.mid || S.light, lamps = L.srcs.slice(1), N = 6 + lamps.length, y4 = Y * (cast ? 3 : 2), V = buf('face', Math.max(X * N, lit ? (T.w + 1) * n : 0), y4 + (lit ? T.h : 0)), v = V.g;
  const facing = (m, c, i, ux, uy, d, col) => {
    const x = X * c, y = Y * i, s = d / m.q;
    cell(v, x, y, m.w, m.h, () => { put(v, m, x, y, m.w, m.h); v.globalCompositeOperation = 'destination-out'; put(v, m, x - ux * s, y - uy * s, m.w, m.h); v.globalCompositeOperation = 'source-atop'; v.fillStyle = `rgb(${col.join()})`; v.fillRect(x, y, m.w + 1, m.h + 1); });
    return { cv: V.cv, x, y, w: m.w, h: m.h };
  };
  const face = B.map((b, i) => b && {
    dark: facing(b.wide, 0, i, -S.ux, -S.uy * 0.6, F.dark[1] * u, S.shade), low: facing(b.wide, 1, i, 0, 1, F.low[1] * u, L.amb),
    fill: facing(b.thin, 2, i, -S.ux, S.uy * 0.3, F.rim[1] * u, lift(S.sky)), wide: facing(b.wide, 3, i, S.ux, S.uy, F.wide[1] * u, lift(mid)),
    rim: facing(b.thin, 4, i, S.ux, S.uy, F.rim[1] * u, lift(S.light)), tint: facing(b.thin, 5, i, S.ux, S.uy, F.rim[1] * u, S.light),
    lamps: lamps.map((s, j) => facing(b.thin, 6 + j, i, s.ux, s.uy, F.rim[1] * u, lift(s.light))),
  });

  // แถวล่าง: รูปเงาทอด (ทุกก้อนรวมกัน) สามระดับไล่จางตามความสูง + รูปเงานุ่ม — ใช้ใน sun-light.js
  let mask = null, soft = null;
  if (cast) {
    const y = Y * 2;
    mask = [z0, z0 * 2, z0 * 4].map((z, j) => {
      const x = X * j, w = W / z, h = H / z, f = y + (cast.f - oy) / z, gr = v.createLinearGradient(0, f, 0, f - cast.t / z);
      for (const [q, a] of FADE[j]) gr.addColorStop(q, `rgba(0,0,0,${1 - a})`);
      cell(v, x, y, w, h, () => { for (const m of z > z0 ? small[z] : at2) put(v, m, x, y, w, h); v.globalCompositeOperation = 'destination-out'; v.fillStyle = gr; v.fillRect(x, y, w + 1, h + 1); });
      return { cv: V.cv, x, y, w, h };
    });
    soft = { cv: V.cv, x: X * 3, y, w: W / z0 / 2, h: H / z0 / 2 };
    cell(v, soft.x, y, soft.w, soft.h, () => { v.globalCompositeOperation = 'lighter'; v.globalAlpha = 0.5; for (const z of [z0 * 2, z0 * 4]) for (const m of small[z]) put(v, m, soft.x, y, soft.w, soft.h); });
  }

  if (!lit) return { cv: list[0].cv, g: list[0].cv.getContext('2d'), halo: null, mask, soft, at, far };   // ต้องการแค่รูปเงา

  // รูปกลับของแต่ละก้อน (ทึบตรงที่ว่าง) ไว้ลบแสงที่ล้นตัวในขั้น 6
  const bare = list.map((o, i) => {
    if (!o.lit) return null;
    const x = (T.w + 1) * i;
    cell(v, x, y4, T.w, T.h, () => { v.fillStyle = '#000'; v.fillRect(x, y4, T.w, T.h); v.globalCompositeOperation = 'destination-out'; v.drawImage(o.cv, T.x, T.y, T.w, T.h, x, y4, T.w, T.h); });
    return { cv: V.cv, x, y: y4, w: T.w, h: T.h };
  });

  // 5 · รวมเป็นสองช่องต่อก้อน: คูณ (สีอากาศ ด้านเงา ใต้ตัว เงาหัว) · แสง (ฟ้าฝั่งเงา แสงนวลกว้าง เส้นแสงริมตัว)
  //   แสงลงแบบ "ผิวสว่างขึ้นตามสีของมันเอง" (color-dodge) — ขนส้มสว่างเป็นสีแสงพอดี เส้นหมึก/หนวด/ผ้าสีเข้มยังเข้ม ไม่ซีดเป็นสีทอง
  const M = buf('mix', X * 2, Y * 2), m = M.g, al = 1 - Math.min(...L.air) / 255, air = al > 0.004 ? `rgba(${L.air.map((c) => Math.max(0, Math.round((c / 255 - 1 + al) / al * 255))).join()},${al * Math.min(1, k)})` : '';
  const f0 = F.fade * u / z0, mixed = face.map((f, i) => {
    if (!f) return null;
    const y = Y * i, over = B[i].over, cx = -S.ux * F.chin[2] * u / z0, cy = F.chin[1] * u / z0;
    const lay = (x, t, a) => { for (; a > 0.01; a -= 1) { m.globalAlpha = Math.min(1, a); put(m, t, x, y, w2, h2); } m.globalAlpha = 1; };
    const eyes = (x, a) => { for (const [ex, ey, rx, ry] of list[i].eyes || []) { m.save(); m.transform(rx / z0, 0, 0, ry / z0, x + (ex - ox) / z0, y + (ey - oy) / z0); const r = m.createRadialGradient(0, 0, 0.55, 0, 0, 1.25); r.addColorStop(0, `rgba(0,0,0,${a})`); r.addColorStop(1, 'rgba(0,0,0,0)'); m.globalCompositeOperation = 'destination-out'; m.fillStyle = r; m.fillRect(-1.3, -1.3, 2.6, 2.6); m.restore(); } };
    cell(m, 0, y, w2, h2, () => {
      if (air) { m.fillStyle = air; m.fillRect(0, y, w2 + 1, h2 + 1); }
      lay(0, f.dark, S.dark * S.a * k * F.dark[2]); lay(0, f.low, L.ao * k * F.low[2]);
      if (over) { m.globalAlpha = Math.min(1, (S.dark * S.a * 0.6 + L.ao) * k * F.chin[3]); put(m, over, cx, y + cy, w2, h2); }
      lay(0, f.tint, glow * F.rim[2] * F.tint);   // ย้อมสีแสงบาง ๆ — ขนครีม/ผ้าขาวที่โดนแดดเป็นสีแสง ไม่ขาวโพลน
      eyes(0, 0.8); fade(m, 0, y, w2, h2, f0);
    });
    cell(m, X, y, w2, h2, () => {
      lay(X, f.fill, S.fill * k * 1.2); lay(X, f.wide, glow * F.wide[2]); lay(X, f.rim, glow * F.rim[2]);
      f.lamps.forEach((t, j) => lay(X, t, lamps[j].a * k * lamps[j].glow * F.rim[2] * 0.7));
      if (over) { m.globalCompositeOperation = 'destination-out'; m.globalAlpha = 0.85; put(m, over, X + cx, y + cy, w2, h2); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; }   // ใต้คาง แสงส่องไม่ถึง
      eyes(X, F.eye); fade(m, X, y, w2, h2, f0);
    });
    return [{ cv: M.cv, x: 0, y, w: w2, h: h2 }, { cv: M.cv, x: X, y, w: w2, h: h2 }];
  });

  // 6 · ตัดตามรูปตัว ไม่ล้นขอบ (+ แผ่นแสงฟุ้ง 1/8 ไว้แถวล่าง)
  const hw = W / 8 + HALO * 2, hh = H / 8 + HALO * 2, C = buf('clip', Math.max(T.w * 2, hw + 1), T.h * 2 + Math.ceil(H / 8) + HALO * 2 + 2), c = C.g;
  list.forEach((o, i) => { if (mixed[i]) mixed[i].forEach((t, j) => cell(c, T.w * j, T.h * i, T.w, T.h, () => { put(c, t, T.w * j - T.x + ox, T.h * i - T.y + oy, W, H); c.globalCompositeOperation = 'destination-out'; put(c, bare[i], T.w * j, T.h * i, T.w, T.h); })); });
  const ha = Math.min(1, (S.halo || 0) * S.a * k * F.halo), y0 = T.h * 2 + 1, r8 = 13 * u / 8;
  if (ha >= 0.02) cell(c, 0, y0, hw, hh, () => { for (const f of face) if (f) for (const [a, b, q] of [[0, 0, 0.3], [1, 0, 0.18], [-1, 0, 0.18], [0, 1, 0.18], [0, -1, 0.18], [1.9, -1.4, 0.1], [-1.9, -1.4, 0.1]]) mean(c, f.tint, HALO + a * r8, y0 + HALO + b * r8, W / 8, H / 8, 0.25, q); });

  // 7 · ลงบนตัว จากก้อนหลังไปก้อนหน้า
  const R = buf('out', FW, FH), r = R.g;
  list.forEach((o, i) => {
    r.globalCompositeOperation = 'source-over'; r.drawImage(o.cv, q.x, q.y, q.w, q.h, q.x, q.y, q.w, q.h);
    if (mixed[i]) ['multiply', 'color-dodge'].forEach((op, j) => { r.globalCompositeOperation = op; r.drawImage(C.cv, T.w * j, T.h * i, T.w, T.h, T.x, T.y, T.w, T.h); });
  });
  r.globalCompositeOperation = 'source-over';
  // แสงฟุ้งไปไกลจากเนื้อภาพได้ไม่เกิน e ช่อง (ช่องละ 8 พิกเซล) → แปะแค่นั้น
  const e = 1.9 * r8 + 4, hx = Math.max(0, Math.floor(HALO + (T.x - ox) / 8 - e)), hy = Math.max(0, Math.floor(HALO + (T.y - oy) / 8 - e)), hr = Math.min(hw, Math.ceil(HALO + (T.x + T.w - ox) / 8 + e)), hb = Math.min(hh, Math.ceil(HALO + (T.y + T.h - oy) / 8 + e));
  return { cv: R.cv, g: r, halo: ha >= 0.02 ? { cv: C.cv, x: hx, y: y0 + hy, w: hr - hx, h: hb - hy, a: ha, dx: hx - HALO, dy: hy - HALO } : null, mask, soft, at, far };
}
/** แปะแสงฟุ้งรอบตัว (หลังวาดตัวลงฉากแล้ว) */
export function shapeHalo(c, m, dx, dy) {
  if (!m) return;
  c.save(); c.setTransform(1, 0, 0, 1, dx, dy); c.globalCompositeOperation = 'screen'; c.imageSmoothingQuality = 'low'; c.globalAlpha = m.a;
  put(c, m, m.dx * 8, m.dy * 8, m.w * 8, m.h * 8); c.restore();
}
