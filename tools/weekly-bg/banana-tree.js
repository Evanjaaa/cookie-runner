// tools/weekly-bg/banana-tree.js — ต้นกล้วยแบบระบาย (ผู้ใช้ 28 ธ.ค. 2026: ให้สวยและเข้ากับฉากหลังใหม่)
//   ใบกว้างไล่แสงทีละเส้นใบ มีรอยฉีก · ลำต้นกาบซ้อน · เครือกล้วยเป็นหวีห้อย มีปลีสีม่วง · โคนมีหน่อ หญ้า ดอกไม้ หิน
//   ไม่มีเส้นขอบดำ แยกชั้นด้วยแสงเงาแบบเดียวกับหุบเขา
import { TAU, clamp, mix, smooth, rng, noise, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { TREES, BUSH, WOOD } from '/src/render/banana-vale.js';

const HAZE = rgb('#E6F6EC');
const GREEN = ramp([[0, '#176A4B'], [0.2, '#23844E'], [0.42, '#45A84B'], [0.62, '#7CC94C'], [0.8, '#B6E35C'], [1, '#F3FA9E']]);
const COOL = ramp([[0, '#1B6A5A'], [0.3, '#2F8C63'], [0.6, '#5DB569'], [0.85, '#9AD97C'], [1, '#D9F2A4']]);
/** ชุดสีใบ: top = หน้าใบ · back = หลังใบ/ใบแถวหลัง · rim = ขอบบน/ล่าง · rib = แกนใบ [เงาหลัง, เงาหน้า, แสงหลัง, แสงหน้า] (ด่านอื่นส่งชุดของตัวเองมาได้) */
const DAY = { top: GREEN, back: COOL, rim: ['#EAF79A', '#2C8A4C'], rib: ['#5CAE78', '#5FAE46', '#C4E6A4', '#F0F7B4'] };

/** ใบหนึ่งใบ: แกนโค้งจาก (x, y) มุมเงย el องศา ยาว L · ระบายเป็นริ้วตามเส้นใบ */
export function leaf(c, x, y, { el, side, L, drop, w, seed, back = 0, k = 0, tear = 1, pet = 0.05, mist = HAZE, fine = 1, lit = 0, pal = DAY }) {
  const N = Math.round(L * 0.9), P = []; let a = (el * Math.PI) / 180, px = x, py = y;
  for (let i = 0; i <= N; i++) { P.push([px, py, a]); const t = i / N; px += Math.cos(a) * side * (L / N); py -= Math.sin(a) * (L / N); a -= (drop * (0.35 + 1.5 * t)) / N; }
  const col = back ? pal.back : pal.top, wide = (t) => (t < pet ? 0.03 : Math.pow(Math.sin(Math.PI * Math.pow(clamp((t - pet) / (1 - pet)), 0.62)), 0.66) + 0.03) * w;
  const R = rng(seed), rips = [[], []];
  for (const s of [0, 1]) for (let t = 0.2 + R() * 0.1; t < 0.93; t += 0.09 + R() * 0.16) if (R() < 0.8 * tear) rips[s].push([t, 0.25 + R() * 0.5, 0.008 + R() * 0.012]);
  const at = (t) => { const f = clamp(t) * N, i = Math.min(N - 1, Math.floor(f)), u = f - i, A = P[i], B = P[i + 1]; return [mix(A[0], B[0], u), mix(A[1], B[1], u), mix(A[2], B[2], u)]; };
  // ปลายเส้นใบเอนไปทางปลายใบ · hem = 0 ชิดแกน 1 ขอบใบ
  const edge = (t, s, hem) => {
    const [bx, by, ba] = at(t), W = wide(t), rip = rips[s].reduce((m, [r, d, h]) => Math.max(m, d * smooth(h, 0, Math.abs(t - r))), 0), sg = s ? -1 : 1;
    const q = W * hem * (1 - rip) * (1 + 0.05 * Math.sin(t * 40 + seed)), lean = 0.42 * q, nx = Math.sin(ba) * side * -1, ny = -Math.cos(ba);
    // ครึ่งล่างห้อยตามน้ำหนัก
    return [bx + nx * q * sg + Math.cos(ba) * side * lean, by + ny * q * sg * (s ? 0.92 : 1) - Math.sin(ba) * lean + (s ? q * 0.12 : 0)];
  };
  const M = Math.round(L * 1.5 * fine), H = 6;
  for (const s of [1, 0]) {   // s = 0 ครึ่งบน (รับแดด) · 1 ครึ่งล่าง (ในร่ม)
    for (let i = 0; i < M; i++) {
      const t0 = i / M, t1 = (i + 1.7) / M, vein = noise(i * 0.9 + seed * 3, s * 7) - 0.5, rib = i % 3 === 0 ? -0.05 : 0;
      for (let h = 0; h < H; h++) {
        const a0 = edge(t0, s, h / H), a1 = edge(t0, s, (h + 1.12) / H), b0 = edge(t1, s, h / H), b1 = edge(t1, s, (h + 1.12) / H), hem = (h + 0.5) / H;
        let l = (s ? 0.3 : 0.56) + 0.2 * smooth(0.1, 0.95, t0) + (side < 0 ? 0.05 : -0.03) + (hem - 0.45) * (s ? 0.16 : 0.12) + vein * 0.15 + rib - 0.34 * Math.exp(-t0 * 7) + (s ? 0 : 0.1 * Math.exp(-(((t0 - 0.42) / 0.16) ** 2)) * (1 - hem));
        l += lit - (s ? 0.05 * smooth(0.3, 0, hem) : 0.07 * smooth(0.26, 0, hem));
        c.fillStyle = css(mixc(col(clamp(l - back * 0.08)), mist, k)); c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.lineTo(b1[0], b1[1]); c.lineTo(b0[0], b0[1]); c.closePath(); c.fill();
      }
    }
  }
  // ขอบใบบางเรืองแสง + แกนใบ
  c.lineCap = c.lineJoin = 'round';
  for (const s of [0, 1]) { c.beginPath(); for (let i = Math.round(M * 0.06); i <= M; i++) { const [X, Y] = edge(i / M, s, 1); i === Math.round(M * 0.06) ? c.moveTo(X, Y) : c.lineTo(X, Y); } c.strokeStyle = css(mixc(rgb(pal.rim[s]), mist, k), s ? 0.5 : 0.75); c.lineWidth = Math.max(0.5, w * 0.022); c.stroke(); }
  for (const [dy, wd, cc] of [[0.5, 1, pal.rib[back ? 0 : 1]], [0, 0.72, pal.rib[back ? 2 : 3]]]) {
    for (let i = 0; i < 24; i++) { const A = at(i / 24), B = at((i + 1) / 24); c.strokeStyle = css(mixc(rgb(cc), mist, k)); c.lineWidth = Math.max(0.45, w * 0.105 * wd * (1 - i / 25)); c.beginPath(); c.moveTo(A[0], A[1] + dy * w * 0.04); c.lineTo(B[0], B[1] + dy * w * 0.04); c.stroke(); }
  }
}

/** ลำต้นกาบซ้อน โค้งจากโคน (x, y) ถึงยอด (x + lean, y - h) */
const BARK = ramp([[0, '#7B5638'], [0.28, '#A87646'], [0.55, '#D2A062'], [0.8, '#F0CD8E'], [1, '#FFF0C4']]), MOSS = ramp([[0, '#5E7A3E'], [0.4, '#93AC52'], [0.75, '#CBD67A'], [1, '#F4F2AE']]);
export function stem(c, x, y, { lean, h, w, seed, k, bark = BARK, moss = MOSS, mist = HAZE }) {
  const N = Math.round(h * 1.6), U = 56, mid = (v) => [x + lean * v * v * 0.75 + lean * 0.25 * v, y - h * v], half = (v) => w * (0.5 - 0.17 * v + 0.13 * Math.pow(1 - v, 5));
  for (let i = 0; i < N; i++) for (let j = 0; j < U; j++) {
    const v = i / N, v1 = (i + 1.4) / N, u = (j / U) * 2 - 1, u1 = ((j + 1.3) / U) * 2 - 1, um = (u + u1) / 2, A = mid(v), B = mid(v1), a = half(v), b = half(v1);
    let l = 0.6 - 0.5 * Math.pow(clamp((um + 0.42) / 1.42), 1.5) - 0.3 * smooth(-0.62, -1, um) + (noise(um * 14 + seed, v * 9) - 0.5) * 0.2 + (noise(um * 34, seed) - 0.5) * 0.14;
    // กาบใบเก่าซ้อนเฉียง: ใต้ขอบกาบมีเงา ขอบกาบสว่าง
    for (const [sl, ph] of [[0.42, 0], [-0.42, 0.5]]) { const band = v * 3.1 + um * sl + ph + seed * 0.37, f = band - Math.floor(band), on = sl > 0 ? smooth(0.5, 0.1, um) : smooth(-0.5, -0.1, um); l += on * (0.15 * smooth(0.93, 0.985, f) * smooth(1, 0.99, f) - 0.2 * Math.exp(-f * 11)); }
    l -= 0.34 * smooth(0.82, 1, v);
    const cc = mixc(bark(clamp(l)), moss(clamp(l)), clamp(smooth(0.4, 1, v) * 0.72 + (noise(um * 5 + seed, v * 5) - 0.5) * 0.5));
    c.fillStyle = css(mixc(cc, mist, k)); c.beginPath(); c.moveTo(A[0] + u * a, A[1]); c.lineTo(A[0] + u1 * a, A[1]); c.lineTo(B[0] + u1 * b, B[1]); c.lineTo(B[0] + u * b, B[1]); c.closePath(); c.fill();
  }
  return mid(1);
}

/** ลูกกล้วยหนึ่งลูก: ขั้วที่ (x, y) ห้อยมุม a (0 = ตรงลง) ปลายงอนออก */
export function finger(c, x, y, L, w, a, bend, k, tone = 0) {
  c.save(); c.translate(x, y); c.rotate(a);
  const b = bend * L, path = () => { c.beginPath(); c.moveTo(-w * 0.2, -1); c.bezierCurveTo(-w * 0.62, L * 0.24, -w * 0.52 + b * 0.35, L * 0.72, b * 0.9 - w * 0.18, L * 0.98); c.quadraticCurveTo(b, L * 1.05, b * 0.98 + w * 0.2, L * 0.96); c.bezierCurveTo(w * 0.62 + b * 0.4, L * 0.7, w * 0.6, L * 0.24, w * 0.2, -1); c.closePath(); };
  const z = (h) => css(mixc(rgb(h), HAZE, k));
  path(); c.fillStyle = lg(c, -w * 0.6, 0, w * 0.66, 0, [[0, z(tone > 0 ? '#FFE877' : '#FFF09A')], [0.4, z(tone > 0 ? '#FBCF45' : '#FFDC55')], [0.78, z(tone > 0 ? '#EDAA32' : '#F7BC3A')], [1, z('#D98E2A')]]); c.fill();
  c.save(); path(); c.clip();
  c.fillStyle = lg(c, 0, 0, 0, L * 0.3, [[0, css(mixc(rgb('#A9C04A'), HAZE, k), 0.85)], [1, css(rgb('#A9C04A'), 0)]]); c.fillRect(-w * 2, -2, w * 4, L * 0.32);
  c.strokeStyle = css(mixc(rgb('#D88F2B'), HAZE, k), 0.5); c.lineWidth = w * 0.09; c.beginPath(); c.moveTo(w * 0.12, 0); c.bezierCurveTo(w * 0.34, L * 0.3, w * 0.28 + b * 0.36, L * 0.7, b * 0.95, L); c.stroke();
  c.strokeStyle = css(mixc(rgb('#FFFCE0'), HAZE, k), 0.85); c.lineWidth = w * 0.15; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * 0.26, L * 0.2); c.bezierCurveTo(-w * 0.36, L * 0.4, -w * 0.24 + b * 0.24, L * 0.6, -w * 0.06 + b * 0.5, L * 0.74); c.stroke();
  c.restore();
  c.fillStyle = z('#8A5A2C'); oval(c, b * 0.96, L * 0.995, w * 0.17, w * 0.13); c.restore();
}
/** เครือกล้วย: ก้านโค้งจากยอด หวีเรียงลงมา ปลายเป็นปลีม่วง */
function bunch(c, x, y, s, side, k, seed) {
  const R = rng(seed), z = (h) => css(mixc(rgb(h), HAZE, k)); c.save(); c.translate(x, y); c.scale(s * side, s);
  const path = (t) => [30 * Math.sin(t * 1.5) , -10 + 14 * t * (t - 0.62) * 4 + 62 * t * t];
  c.lineCap = 'round'; for (const [cc, w, o] of [['#6F8A3A', 6.6, 0.8], ['#A9C35C', 5, 0], ['#DDE99A', 1.6, -1.2]]) { c.strokeStyle = z(cc); c.lineWidth = w; c.beginPath(); c.moveTo(0, -10); for (let i = 1; i <= 20; i++) { const [X, Y] = path(i / 20); c.lineTo(X + o, Y); } c.stroke(); }
  const [ex, ey] = path(1);
  // ปลี
  c.strokeStyle = z('#93AE52'); c.lineWidth = 3.4; c.beginPath(); c.moveTo(ex, ey - 6); c.quadraticCurveTo(ex + 2, ey + 22, ex - 1, ey + 34); c.stroke();
  c.save(); c.translate(ex - 1, ey + 32); const bud = (g) => { c.beginPath(); c.moveTo(0, -3); c.bezierCurveTo(-10 * g, 3, -8 * g, 19, 0, 27); c.bezierCurveTo(8 * g, 19, 10 * g, 3, 0, -3); c.closePath(); };
  bud(1); c.fillStyle = lg(c, -8, 0, 9, 0, [[0, z('#E58BB4')], [0.45, z('#B5527F')], [1, z('#7E355F')]]); c.fill(); c.save(); bud(1); c.clip(); c.strokeStyle = css(mixc(rgb('#F7B9D2'), HAZE, k), 0.7); c.lineWidth = 1; for (const o of [-3, 1.5, 5]) { c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(o * 2.2, 10, o * 0.4, 27); c.stroke(); } c.restore();
  c.fillStyle = lg(c, 4, 0, 14, 0, [[0, z('#C9668F')], [1, z('#F0A2C2')]]); c.beginPath(); c.moveTo(1, -3); c.quadraticCurveTo(13, -4, 15, 6); c.quadraticCurveTo(8, 4, 4, 9); c.closePath(); c.fill(); c.restore();
  // หวี: บนใหญ่ ล่างเล็ก · แถวหลังก่อนแถวหน้า
  for (const [t, L, n] of [[0.88, 25, 5], [0.66, 30, 6], [0.42, 34, 7]]) {
    const [hx, hy] = path(t); glow(c, hx + 2, hy + L * 0.7, L * 0.9, L * 0.55, '#7A4E1E', 0.26);
    for (const row of [1, 0]) for (let i = 0; i < n - row; i++) { const u = ((i + 0.5) / (n - row)) * 2 - 1, order = Math.abs(u); finger(c, hx + u * 9, hy + 1 - row * 2, L * (row ? 0.86 : 1) * (0.93 + R() * 0.12), 12.2 - order * 0.9, -u * 1.0, -u * 0.34, k, row); }
    c.fillStyle = lg(c, hx - 9, 0, hx + 9, 0, [[0, z('#C9DB78')], [1, z('#8FA645')]]); c.beginPath(); c.roundRect(hx - 9, hy - 5, 18, 8.4, 4); c.fill();
  }
  c.restore();
}

export function blossom(c, x, y, r, kind, k) {
  const [p, d, m] = { white: ['#FFFFFF', '#D6E6DE', '#FFC93F'], pink: ['#FFC0D9', '#EE8FB6', '#FFF0A0'] }[kind], z = (h) => css(mixc(rgb(h), HAZE, k));
  glow(c, x + 1, y + r * 0.7, r * 1.7, r * 1.2, '#2C7A4C', 0.4);
  for (const [g, cc] of [[1.12, d], [1, p]]) { c.fillStyle = z(cc); for (let i = 0; i < 5; i++) { const t = (i / 5) * TAU - 1.57; oval(c, x + Math.cos(t) * r * 0.62, y + Math.sin(t) * r * 0.56 + (g > 1 ? r * 0.12 : 0), r * 0.52 * g, r * 0.42 * g, t); } }
  c.fillStyle = z(m); oval(c, x, y, r * 0.34, r * 0.31); c.fillStyle = z('#FFF7D0'); oval(c, x - r * 0.1, y - r * 0.1, r * 0.13, r * 0.11);
}
export function stone(c, x, y, w, k) {
  const h = w * 0.56, z = (q) => css(mixc(rgb(q), HAZE, k)); c.fillStyle = lg(c, x - w / 2, y - h, x + w / 2, y, [[0, z('#F2EEE6')], [0.4, z('#C6CBCB')], [1, z('#8B98A2')]]);
  c.beginPath(); c.moveTo(x - w * 0.5, y); c.bezierCurveTo(x - w * 0.52, y - h * 0.8, x - w * 0.2, y - h * 1.08, x + w * 0.08, y - h); c.bezierCurveTo(x + w * 0.4, y - h * 0.9, x + w * 0.54, y - h * 0.3, x + w * 0.5, y); c.closePath(); c.fill();
  c.save(); c.clip(); glow(c, x - w * 0.16, y - h * 0.8, w * 0.3, h * 0.3, '#FFFFFF', 0.7); glow(c, x - w * 0.24, y, w * 0.4, h * 0.36, '#7FB35A', 0.5); c.restore();
}

/** ต้นเต็มต้น · T ดู TREES ใน banana-vale.js */
export function paintTree(c, x, y, T) {
  const { h, lean, L, w, seed, k = 0, foot = 0, fruit, mist = HAZE, pal = DAY } = T, R = rng(seed * 7 + 1), tx = x + lean, ty = y - h, s = L / 140;
  glow(c, x + 4, y + 1, w * 1.9, w * 0.24, '#3C7F2E', 0.5 * (1 - k));
  // ใบแทงขึ้นจากยอดแล้วโค้งทิ้งปลายออกข้าง ๆ เป็นพุ่มน้ำพุ (ผู้ใช้ 28 ธ.ค. รอบสอง: เรียวและโค้งแบบต้นกล้วยจริง)
  const up = [[84, 1, 0.92, 0.75], [80, -1, 0.86, 0.85], [66, 1, 0.98, 1.35], [68, -1, 1, 1.3]], sideL = [[46, 1, 1.04, 1.9], [44, -1, 1.06, 1.95], [58, 1, 0.94, 2.2], [20, -1, 0.92, 1.6], [22, 1, 0.9, 1.6], [60, -1, 0.92, 2.25]];
  const sway = (R() - 0.5) * 14, draw = ([el, side, len, drop], i, back) => leaf(c, tx + side * 3 * s, ty + 4 * s, { el: el + (R() - 0.5) * 14 + sway * side, side, L: L * len * (0.9 + R() * 0.2), drop: drop + (R() - 0.3) * 0.4, w: L * 0.158 * (0.94 + R() * 0.14), seed: seed * 31 + i, back, k: k + (back ? 0.05 : 0), tear: 0.9, mist, pal });
  up.forEach((q, i) => draw(q, i, 1));
  draw(sideL[3], 13, 1); draw(sideL[4], 14, 1);
  stem(c, x, y, { lean, h, w, seed, k, bark: pal.bark, moss: pal.moss, mist: pal.bark ? mist : HAZE });
  T.wrap?.(c, x, y);   // เถาวัลย์พันต้น (ด่าน 2)
  if (pal.bark) c.globalCompositeOperation = 'source-atop';   // เงาใต้ยอดอยู่บนเนื้อต้นเท่านั้น ไม่ฟุ้งออกข้าง
  glow(c, tx, ty + 16 * s, w * 0.6, 20 * s, '#2E5E2C', 0.42 * (1 - k)); c.globalCompositeOperation = 'source-over';
  if (fruit) bunch(c, tx + fruit * w * 0.24, ty + 12 * s, s * T.fs, fruit, k, seed);
  [0, 1, 2, 5].forEach((i) => draw(sideL[i], i + 10, 0));
  // โคนใบรวมที่ยอด
  for (let i = 0; i < 5; i++) glow(c, tx + (i - 2) * 3 * s, ty + 3 * s, 7 * s, 8 * s, i % 2 ? '#CFE67E' : '#5DA547', 0.6 * (1 - k * 0.5));
  if (foot) {
    for (const [dx, h, z] of [[-30, 34, -0.1], [31, 36, -0.1], [-15, 46, -0.06], [17, 44, -0.06], [-38, 22, 0.05], [38, 23, 0.05], [-22, 30, 0.06], [23, 29, 0.06], [-6, 24, 0.1], [8, 25, 0.1]]) tussock(c, x + dx * s, y + 4 - Math.abs(dx) * 0.06, h * s * foot, R, { k, lit: z, n: 32 });
    const d = seed % 2 ? 1 : -1; stone(c, x + d * w * 1.05, y + 6, 30 * s * foot, k); stone(c, x + d * w * 1.5, y + 7, 17 * s * foot, k);
    blossom(c, x - d * 17 * s, y - 9, 9.5 * s * foot, 'white', k); blossom(c, x - d * 35 * s, y - 1, 7 * s * foot, 'pink', k); blossom(c, x + d * 9 * s, y - 2, 7.4 * s * foot, 'pink', k);
  }
}
/** ทุกต้นในแผ่นเดียวกันของแต่ละระยะ */
export function paintTrees(kind, q) {
  const S = TREES[kind], c = sheet(S.w * S.list.length, S.h, q);
  S.list.forEach((T, i) => { c.save(); c.beginPath(); c.rect(i * S.w, 0, S.w, S.h); c.clip(); paintTree(c, i * S.w + S.w / 2 - T.lean * 0.6, S.base, T); c.restore(); });
  return c.canvas;
}

const GRASS = ramp([[0, '#2F8A4A'], [0.25, '#4DA84C'], [0.5, '#7CC94E'], [0.75, '#ADE05C'], [1, '#EBF89A']]);
/** ใบหญ้าหนึ่งใบ: โคนอ้วนปลายแหลม โค้งทิ้งปลายตามน้ำหนัก · a = เอนจากแนวตั้ง · l = โทนสว่าง 0..1 */
function blade(c, x, y, L, a, bend, w, l, k, mist, tone) {
  const tx = x + Math.sin(a + bend) * L, ty = y - Math.cos(a + bend * 1.25) * L, mx = x + Math.sin(a * 0.55) * L * 0.56, my = y - Math.cos(a * 0.55) * L * 0.62, z = (v) => css(mixc(tone(clamp(v)), mist, k));
  c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(mx - w * 0.62, my, tx, ty); c.quadraticCurveTo(mx + w * 0.62, my, x + w / 2, y); c.closePath();
  c.fillStyle = lg(c, x, y, tx, ty, [[0, z(l - 0.3)], [0.45, z(l)], [1, z(l + 0.26)]]); c.fill();
}
/** กอหญ้าหนึ่งกอ: ใบแผ่จากโคนแคบเป็นพัด ใบกลางตั้งสูง ใบริมโค้งต่ำ · หลังเข้ม หน้าสว่าง */
export function tussock(c, x, y, h, R, { k = 0, mist = HAZE, n = 46, lit = 0, wide = 0.42, tone = GRASS } = {}) {
  const L = []; for (let i = 0; i < n; i++) { const z = i / n, u = (R() + R()) - 1 + (R() - 0.5) * 0.5; L.push([z, clamp(u, -1, 1)]); }
  for (const [z, u] of L) { const len = h * (1.02 - 0.34 * Math.abs(u) - z * 0.36) * (0.82 + R() * 0.3); blade(c, x + u * h * wide * 0.55, y - Math.abs(u) * 1.5 + z * 2, len, u * 0.72, u * 0.5 + (R() - 0.5) * 0.3, h * 0.052 + 1.1, 0.24 + z * 0.4 + (R() - 0.5) * 0.2 - u * 0.07 + lit, k, mist, tone); }
}
/** กองหญ้าแถวกลาง (ผู้ใช้ 28 ธ.ค.: ต้องเป็นหญ้าจริง ไม่ใช่ใบตอง): กอหญ้าสูงต่ำซ้อนกัน มีดอกเล็กแซม · ตำแหน่งตาม BUSH */
export function paintClumps(q) {
  const W = BUSH.at(-1).x + BUSH.at(-1).w, H = Math.max(...BUSH.map((b) => b.h)), c = sheet(W, H, q);
  BUSH.forEach((B, n) => {
    const R = rng(411 + n * 17), cx = B.x + B.w / 2, sp = B.w - 70, y = H - 3, m = Math.round(sp / 15); c.save(); c.beginPath(); c.rect(B.x, 0, B.w, H); c.clip();
    glow(c, cx, y, B.w * 0.42, 7, '#4E9A45', 0.5);
    const env = (u) => { let e = 0.34; for (const [f, h] of B.tufts) e = Math.max(e, h * Math.exp(-(((u - f) / 0.2) ** 2))); return e * (1 - 0.35 * Math.pow(Math.abs(u) * 2, 4)); };
    for (const [row, hk, k, lit] of [[0, 1, 0.2, -0.12], [1, 0.84, 0.1, 0], [2, 0.58, 0.04, 0.08]]) for (let i = 0; i < m + 1; i++) { const u = (i + (row % 2) * 0.5 + (R() - 0.5) * 0.5) / m - 0.5; if (Math.abs(u) > 0.52) continue; tussock(c, cx + u * sp, y - 4 * (2 - row) * (1 - Math.abs(u) * 2) - Math.abs(u) * 5 + 2, B.h * 0.86 * env(u) * hk * (0.92 + R() * 0.12), R, { k, lit, n: 34 }); }
    for (let i = 0; i < m * 0.6; i++) { const u = R() - 0.5, r = 2.5 + R() * 1.3; blossom(c, cx + u * sp * 0.94, y - 7 - R() * B.h * env(u) * 0.42, r, i % 3 === 1 ? 'pink' : 'white', 0.06); }
    c.restore();
  });
  return c.canvas;
}

/** ใบแบบเงาแบน สองสี มีรอยแหว่ง — ดงกล้วยไกลในหมอก */
export function flatLeaf(c, x, y, el, side, L, drop, w, hi, lo, seed) {
  const N = 22, P = []; let a = (el * Math.PI) / 180, px = x, py = y;
  for (let i = 0; i <= N; i++) { P.push([px, py, a]); px += Math.cos(a) * side * L / N; py -= Math.sin(a) * L / N; a -= drop * (0.35 + 1.5 * i / N) / N; }
  for (const [sg, col] of [[1, hi], [-1, lo]]) { c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= N; i++) { const [X, Y, b] = P[i], t = i / N, q = w * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.62)), 0.7) * (noise(i * 0.8 + seed, sg * 5) < 0.26 ? 0.5 : 1); c.lineTo(X - Math.sin(b) * side * q * sg, Y - Math.cos(b) * q * sg); } for (let i = N; i >= 0; i--) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fillStyle = col; c.fill(); }
}
export function flatTree(c, x, y, h, trunk, hi, lo, seed) {
  const R = rng(seed), lean = (R() - 0.5) * h * 0.2, ty = y - h * 0.5, L = h * 0.56;
  c.strokeStyle = trunk; c.lineCap = 'round'; c.lineWidth = h * 0.052; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + lean * 0.2, y - h * 0.3, x + lean, ty); c.stroke();
  for (const [el, side, l, d] of [[86, 1, 0.94, 0.5], [78, -1, 0.94, 0.7], [66, 1, 1, 1.2], [64, -1, 1, 1.2], [44, 1, 1, 1.8], [42, -1, 1, 1.8], [22, 1, 0.8, 1.5]]) flatLeaf(c, x + lean, ty, el + (R() - 0.5) * 16, side, L * l * (0.88 + R() * 0.22), d, L * 0.165, el > 50 ? hi : lo, lo, seed + el);
}

/** ดงกล้วยในหมอก ต่อซ้ำได้ · far = เงาแบนจาง · near = เห็นใบเห็นเครือ แต่ยังอมหมอก — ชายล่างละลายหายเข้าหมอก */
export function paintWood(kind, q) {
  const { P, h: H, base } = WOOD[kind], c = sheet(P, H, q), R = rng(kind === 'far' ? 71 : 72), near = kind === 'near';
  const both = (x, r, f) => { for (const o of [-P, 0, P]) if (x + o + r > 0 && x + o - r < P) f(x + o); };
  const wave = (x, s) => 0.5 + 0.3 * Math.sin((x / P) * TAU * 2 + s) + 0.2 * Math.sin((x / P) * TAU * 5 + s * 2);   // ยอดดงสูงต่ำเป็นคลื่น
  const veil = (col, y0, y1, a) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lg(c, 0, y0, 0, y1, [[0, css(rgb(col), 0)], [1, css(rgb(col), a)]]); c.fillRect(0, 0, P, H); c.restore(); };
  const line = (n, f) => { for (let i = 0; i < n; i++) { const x = (i + 0.2 + R() * 0.6) * P / n; f(x, i); } };
  if (!near) {
    for (const [n, h0, h1, hi, lo, tr] of [[40, 58, 40, '#CBE9E4', '#BCE1DE', '#BFDEDA'], [34, 48, 36, '#A9DCCB', '#93D0C1', '#A0CEC1']]) {
      line(Math.round(n * 1.6), (x, i) => { const r = 14 + R() * 12, y = base - 4 - wave(x, h0) * 14; both(x, r * 2, (X) => { c.fillStyle = lo; for (let j = 0; j < 5; j++) flatLeaf(c, X, y + 14, 22 + j * 32, j > 2 ? -1 : 1, r * 1.7, 1, r * 0.3, hi, lo, i * 9 + j); }); });
      line(n, (x, i) => { const h = h0 + wave(x, h0) * h1 + R() * 10; both(x, h, (X) => flatTree(c, X, base + 4, h, tr, hi, lo, i * 13 + n)); });
      veil('#EAF8F4', base - 58, base, 0.8);
    }
  } else {
    const mist = rgb('#BFE6D8');
    line(34, (x, i) => { const h = 78 + wave(x, 4) * 42 + R() * 12; both(x, h, (X) => flatTree(c, X, base + 4, h, '#A6CCBA', '#A6DABD', '#8CCDB4', i * 17 + 5)); });
    veil('#D9F2E6', base - 70, base, 0.75);
    line(17, (x, i) => { const h = 38 + wave(x, 1.6) * 30 + R() * 10, T = { h, lean: (R() - 0.5) * 22, L: 52 + R() * 12, w: 9, seed: 60 + i, k: 0.47, fruit: i % 3 === 1 ? 0 : i % 2 ? 1 : -1, fs: 1.05, mist }; both(x, 80, (X) => paintTree(c, X, base + 2, T)); });
    // พงหญ้าเตี้ยปิดโคนต้น ต่อเนื่องทั้งแถบ
    line(120, (x, i) => { const L = 17 + R() * 13; both(x, 40, (X) => tussock(c, X, base + 5, L, rng(900 + i), { k: 0.42, mist, n: 22 })); });
    veil('#E2F5DC', base - 44, base, 0.62);
  }
  return c.canvas;
}
