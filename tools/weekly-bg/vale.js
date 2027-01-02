// tools/weekly-bg/vale.js — ผืนหุบเขาไกล (ภูเขาหินปูนในหมอก · ดงกล้วยหน้าภูเขาเป็นอีกชั้นใน banana-tree.js paintWood) ยาวตลอดด่าน ไม่วนซ้ำ
//   ซ้าย → ขวา = ช่วง A–B กลางวันฟ้าใส · C แสงนวลทองอมม่วง
import { TAU, clamp, mix, smooth, rng, noise, fbm, rgb, mixc, ramp, sheet, lg, glow, css } from './brush.js';
import { VALE } from '/src/render/banana-vale.js';

const { W: PW, TOP, H: PH } = VALE, BOT = TOP + PH;
const late = (x) => smooth(2300, 3150, x);                     // 0 = กลางวันฟ้าใส · 1 = ช่วง C นวลทองอมม่วง
const mistAt = (x) => mixc(rgb('#F3FAFC'), rgb('#FFF5E6'), late(x));

// ── ภูเขา: ระบายทีละพิกเซล ร่องเขาแผ่จากยอดนุ่ม ๆ แสงมาจากซ้ายบน โคนจมหมอก ──
function range(img, q, list) {
  const { width: WW, height: HH, data: D } = img;
  for (const m of list) {
    const { cx, top, hw, base, seed, mist = 0, karst = 0, rough = 6 } = m, tall = base - top, col = ramp(m.col), alt = ramp(m.late), rock = ramp([[0, '#93A9C4'], [0.45, '#C6D0DA'], [1, '#FFF7E8']]);
    // เงาเขาลูกเดียว = ยอดหลัก + ไหล่เขาสองสามลูก รวมกันแบบนุ่ม
    const R = rng(seed + 300), bumps = [[0, 1, karst ? 0.62 : 0.5], [-(0.3 + R() * 0.26), 0.62 + R() * 0.22, 0.42], [0.3 + R() * 0.28, 0.58 + R() * 0.26, 0.4], [(R() - 0.5) * 1.3, 0.36 + R() * 0.16, 0.34]];
    const bell = (t) => (karst ? Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.5)), 0.6) : Math.pow(Math.max(0, 1 - t * t * 0.55), 3) * (Math.abs(t) < 1.34 ? 1 : 0));
    const shape = (u) => { let s = 0; for (const [o, h, w] of bumps) s += Math.pow(h * bell((u - o) / w), 9); return Math.min(1.02, Math.pow(s, 1 / 9)) * (1 - smooth(0.6, 1, Math.abs(u))); };
    const x0 = Math.max(0, Math.floor((cx - hw) * q)), x1 = Math.min(WW - 1, Math.ceil((cx + hw) * q));
    for (let X = x0; X <= x1; X++) {
      const x = X / q, u = (x - cx) / hw, L = late(x), mc = mistAt(x);
      const yT = base - tall * shape(u) + (fbm(x * 0.045 + seed * 7, seed, 3) - 0.5) * rough + (noise(x * 0.4 + seed, seed) - 0.5) * 1.3;
      for (let Y = Math.max(0, Math.floor((yT - TOP) * q)); Y < HH && Y / q + TOP < base + 12; Y++) {
        const y = Y / q + TOP, d = y - yT, v = clamp((y - top) / tall), cover = clamp(Y - (yT - TOP) * q + 0.5);
        const ang = (x - cx) / (26 + (y - top) * (karst ? 0.42 : 0.8)), f = karst ? 2.2 : 2.7;
        const g = fbm(ang * f + seed * 3, y * 0.02 + seed, 3), g2 = fbm((ang + 0.08) * f + seed * 3, y * 0.02 + seed + 0.03, 3);
        const l = 0.5 - u * 0.2 + (g - g2) * (karst ? 1.35 : 1.5) + (1 - v) * 0.1 + Math.exp(-d / 6) * 0.22;
        let c = mixc(col(l), alt(l), L);
        if (karst) {
          const r = smooth(0.52, 0.66, fbm(x * 0.05 + seed * 5, y * 0.026 + seed, 3) * 0.8 + smooth(0.1, 0.45, v) * 0.16 + Math.abs(u) * 0.08) * smooth(5, 14, d) * karst;
          const s = fbm(x * 0.36 + seed, y * 0.03, 3), rc = rock(0.62 - u * 0.36 + (s - 0.5) * 1.05);
          c = mixc(c, mixc(rc, rgb('#FFE9DA'), L * 0.3), r * 0.74);
        }
        const wisp = (fbm(x * 0.009 + seed, y * 0.04 + seed, 3) - 0.5) * 0.8 * smooth(0.12, 0.6, v);
        c = mixc(c, mc, clamp(mist + Math.pow(smooth(0.16, 1, v), 1.15) * 0.9 + wisp));
        const a = cover * (1 - smooth(base - (karst ? 58 : 18), base + (karst ? 0 : 12), y)), i = (Y * WW + X) * 4, A = D[i + 3] / 255, o = a + A * (1 - a);
        if (o <= 0) continue;
        for (let j = 0; j < 3; j++) D[i + j] = (c[j] * a + D[i + j] * A * (1 - a)) / o;
        D[i + 3] = o * 255;
      }
    }
  }
}
const FAR = { col: [[0, '#8FBCE6'], [0.5, '#A9D0EE'], [1, '#D2E8F6']], late: [[0, '#B3AEE4'], [0.5, '#CDC3EC'], [1, '#F6DFEA']] };
const MIDR = { col: [[0, '#62A3C4'], [0.4, '#7FBFCB'], [0.72, '#A6DACF'], [1, '#D8F2CF']], late: [[0, '#8E9BD2'], [0.4, '#A9BBD8'], [0.72, '#C9DCCB'], [1, '#FBF0C4']] };
const NEARR = { col: [[0, '#3F8F97'], [0.38, '#58B09E'], [0.7, '#8AD09B'], [1, '#CDEEA4']], late: [[0, '#5E8FA6'], [0.38, '#7CB6A0'], [0.7, '#B4D798'], [1, '#F8EFA8']] };

function peaks() {
  const R = rng(23), L0 = [], L1 = [], L2 = [];
  for (let x = -80, i = 0; x < PW + 240; x += 205 + R() * 110, i++) L0.push({ cx: x, top: 78 + R() * 40, hw: 250 + R() * 130, base: 200, seed: i + 1, ...FAR, mist: 0.18, rough: 8 });
  const T1 = [[40, 112, 92], [168, 134, 74], [330, 120, 88], [470, 130, 70], [915, 116, 90], [1040, 136, 70], [1196, 122, 86], [1400, 102, 100], [1520, 128, 72], [1668, 112, 88], [1790, 96, 92], [2290, 94, 100], [2410, 120, 78], [2540, 104, 94], [2672, 90, 96], [2770, 116, 70], [3150, 84, 104], [3262, 112, 76], [3390, 92, 96], [3500, 118, 74], [3640, 88, 104], [3780, 110, 88]];
  T1.forEach(([cx, top, hw], i) => L1.push({ cx, top, hw, base: 206, seed: 31 + i, ...MIDR, mist: 0.2, karst: 0.7, rough: 11 }));
  const T2 = [[548, 112, 104], [836, 118, 104], [1310, 146, 92], [1828, 108, 118], [2254, 110, 122], [2600, 138, 92], [2822, 98, 104], [3118, 102, 108], [3560, 128, 104]];
  T2.forEach(([cx, top, hw], i) => L2.push({ cx, top, hw, base: 216, seed: 61 + i, ...NEARR, mist: 0.05, karst: 1, rough: 12 }));
  for (const L of [L0, L1, L2]) L.sort((a, b) => a.top - b.top);
  return [L0, L1, L2];
}

export function paintVale(q) {
  const c = sheet(PW, PH, q), t0 = performance.now(), [L0, L1, L2] = peaks(); c.translate(0, -TOP);
  const put = (list) => { const t = c.createImageData(c.canvas.width, c.canvas.height); range(t, q, list); const s = sheet(PW, PH, q); s.putImageData(t, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s.canvas, 0, 0); c.restore(); s.canvas.width = 0; };
  const sink = (y, h, a, sd) => { for (let x = 0; x < PW; x += 110) glow(c, x + 70 * noise(x, sd), y + 10 * (noise(x * 0.02, sd) - 0.5), 180, h, mistAt(x), a * (0.45 + 0.8 * noise(x * 0.012, sd))); };
  put(L0); sink(178, 30, 0.42, 1); put(L1); sink(190, 26, 0.5, 2);
  put(L2);
  sink(204, 20, 0.5, 3);
  // พื้นหุบเขา
  const floor = (x) => 207 + 4 * Math.sin(x * 0.011) + 2.5 * Math.sin(x * 0.027 + 1);
  c.save(); c.beginPath(); c.moveTo(0, BOT); for (let x = 0; x <= PW; x += 4) c.lineTo(x, floor(x)); c.lineTo(PW, BOT); c.closePath();
  c.fillStyle = lg(c, 0, 200, 0, BOT, [[0, '#E4F5E6'], [0.3, '#CDEDBF'], [0.7, '#B2E295'], [1, '#A0DA80']]); c.fill(); c.clip();
  const R = rng(5);
  for (let i = 0; i < 460; i++) { const x = R() * PW, y = 208 + Math.pow(R(), 0.8) * 58, k = (y - 200) / 64; glow(c, x, y, 26 + R() * 70 * k + 14, 2 + 5 * k, R() > 0.4 ? '#F4FBBE' : '#86CC92', 0.16 + R() * 0.2); }
  c.restore();
  sink(222, 22, 0.5, 5);
  return { cv: c.canvas, ms: Math.round(performance.now() - t0) };
}
