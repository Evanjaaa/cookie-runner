// tools/weekly-bg/meadow.js — ทุ่งหญ้าสองแถบหน้าหุบเขา (ต่อซ้ำได้ ขอบซ้าย-ขวาชนกันสนิท)
//   back = ทุ่งที่บ้าน บ่อน้ำ ต้นไม้ยืน · front = ทุ่งหลังตัวน้อง ตั้งใจให้ลายเบา สิ่งกีดขวางกับของกินจะได้เด่น
import { TAU, clamp, rng, noise, rgb, mixc, css, sheet, lg, glow, oval } from './brush.js';
import { MEADOW } from '/src/render/banana-vale.js';

/** ชุดสีทุ่ง (ด่านอื่นส่งชุดของตัวเองมาได้) */
const DAY = {
  back: [[0, '#C9ECA0'], [0.4, '#C4EC8C'], [1, '#C2EB74']], front: [[0, '#CBEE7E'], [0.28, '#C2EB6E'], [0.7, '#B2E45C'], [1, '#A2DB4C']],
  sun: '#F2FBA8', shade: '#7FC95C', tip: '#E4F8A6', hi: '#EEFBA2', lo: '#74C04E', stalk: '#5BA845', seed: 0,
  pet: [['#FFFFFF', '#FFD95A'], ['#FFC4DA', '#FFF1A8'], ['#FFF0A0', '#FFB648'], ['#FFFFFF', '#FFD95A']],
};
export function paintMeadow(kind, q, S = DAY) {
  const { P, top, h, soft } = MEADOW[kind], c = sheet(P, h, q), R = rng((kind === 'back' ? 41 : 87) + S.seed), U = (x) => (x / P) * TAU; c.translate(0, -top);
  const near = kind === 'front', bot = top + h;
  const line = (x) => top + soft + (near ? 3.2 * Math.sin(3 * U(x) + 1) + 1.8 * Math.sin(8 * U(x)) : 4.2 * Math.sin(2 * U(x)) + 2.4 * Math.sin(5 * U(x) + 2) + 1 * Math.sin(11 * U(x)));
  const both = (x, r, f) => { for (const o of [-P, 0, P]) if (x + o + r > 0 && x + o - r < P) f(x + o); };
  const base = S[kind];
  const at = (y) => { const t = clamp((y - top) / h); for (let i = 1; i < base.length; i++) if (t <= base[i][0]) return mixc(rgb(base[i - 1][1]), rgb(base[i][1]), (t - base[i - 1][0]) / (base[i][0] - base[i - 1][0])); return rgb(base.at(-1)[1]); };
  c.beginPath(); c.moveTo(0, bot); for (let x = 0; x <= P; x += 2) c.lineTo(x, line(x)); c.lineTo(P, bot); c.closePath();
  c.fillStyle = lg(c, 0, top, 0, bot, base); c.fill(); c.save(); c.clip();
  // แดดเป็นหย่อม กับเงาร่องทุ่งนุ่ม ๆ
  for (let i = 0; i < 54; i++) { const x = R() * P, y = line(x) + 4 + R() * h, k = (y - top) / h, r = 60 + R() * 130; both(x, r, (X) => glow(c, X, y, r, 4 + 8 * k, i % 3 ? S.sun : S.shade, i % 3 ? 0.34 : 0.2)); }
  c.restore();
  // กอหญ้า: ไล่หลังมาหน้า สีห่างจากพื้นนิดเดียว
  const tufts = [];
  for (let i = 0; i < (near ? 430 : 420); i++) { const x = R() * P, y = line(x) + Math.pow(R(), 1.2) * (h - soft); if (noise((x / P) * 26, y * 0.09) < 0.42 && i % 5) continue; tufts.push([x, y, R()]); }
  for (let x = 0; x < P; x += near ? 5 : 4) tufts.push([x + R() * 4, line(x) + 1.4, 0.5 + R() * 0.5, 1]);   // ขอบบนฟูด้วยปลายหญ้า
  tufts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, t, edge] of tufts) {
    const k = clamp((y - top) / h), s = (near ? 3.4 : 2.4) + k * (near ? 4 : 2.4), g = at(y), col = edge ? mixc(g, rgb(S.tip), 0.3) : t > 0.5 ? mixc(g, rgb(S.hi), near ? 0.5 : 0.62) : mixc(g, rgb(S.lo), near ? 0.24 : 0.36), n = edge ? 2 : 4 + Math.floor(t * 3);
    c.strokeStyle = css(col); c.lineWidth = 0.7 + k * 0.6;
    both(x, 12, (X) => { for (let j = 0; j < n; j++) { const a = (j - (n - 1) / 2) * 0.34 + (t - 0.5) * 0.3, l = s * (0.75 + 0.5 * noise(x + j * 3, y)); c.beginPath(); c.moveTo(X + (j - n / 2) * 0.8, y); c.quadraticCurveTo(X + (j - n / 2) * 0.9 + a * l * 0.3, y - l * 0.6, X + (j - n / 2) + a * l, y - l); c.stroke(); } });
  }
  // ดอกไม้เป็นหย่อม
  for (let i = 0; i < (near ? 15 : 22); i++) {
    const gx = R() * P, gy = line(gx) + 5 + R() * (h - soft - 12), n = 2 + Math.floor(R() * 4);
    for (let j = 0; j < n; j++) {
      const x = gx + (R() - 0.5) * 44, y = Math.max(line(gx) + 3, gy + (R() - 0.5) * 9), k = clamp((y - top) / h), r = (near ? 1.7 : 1.2) + k * 1.1, [p, m] = S.pet[(i + (j ? 0 : 1)) % 4];
      both(x, 8, (X) => { c.strokeStyle = css(mixc(at(y), rgb(S.stalk), 0.55)); c.lineWidth = 0.7; c.beginPath(); c.moveTo(X, y + r * 1.6); c.lineTo(X, y); c.stroke(); c.fillStyle = css(mixc(rgb(p), at(y), 0.1)); for (let a = 0; a < 5; a++) oval(c, X + Math.cos(a * TAU / 5 - 1.57) * r * 0.72, y + Math.sin(a * TAU / 5 - 1.57) * r * 0.6, r * 0.52, r * 0.44); c.fillStyle = m; oval(c, X, y, r * 0.4, r * 0.34); });
    }
  }
  return c.canvas;
}
