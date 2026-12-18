// src/level-road/tube.js
// ══ หลอดเลเวลระหว่างแท่น (หลอดแก้วใส + น้ำวุ้นไล่สี + ปลอกทอง + ลูกแก้วหัวใจ · 16 ธ.ค. 2026) ══
// ตัวหลอด/แสงบนแก้ว/ลูกแก้ว = ภาพ public/level/tube-back|tube-front|bead.webp (ต้นฉบับ tools/level-art/tube.js) · ที่วาดสดมีแค่น้ำสามเส้นกับเลข

/** เส้นกลางหลอด (พิกัดเทียบจุดยืนของแท่นล่าง): จุดเริ่ม แล้วตามด้วยจุดควบคุม 2 + จุดจบ ของแต่ละช่วงโค้ง */
const BEZ = [[216, 86], [246, 26, 306, 10, 376, 12], [446, 14, 486, 28, 541, 26], [611, 24, 661, -9, 676, -64]];
export const PATH_D = `M${BEZ[0].join(' ')}` + BEZ.slice(1).map((s) => `C${s.join(' ')}`).join('');
export const PATH_BOX = [160, -140, 660, 300];
export const BEAD_BOX = [-50, -50, 100, 100];

// จุดตามความยาวจริง 0..1 พร้อมทิศตั้งฉาก (คำนวณเอง ไม่ต้องสร้าง <path> มาวัด)
const N = 80, TAB = (() => {
  const raw = []; let [x0, y0] = BEZ[0];
  for (const [a, b, c, d, e, f] of BEZ.slice(1)) {
    for (let i = raw.length ? 1 : 0; i <= 60; i++) { const t = i / 60, u = 1 - t; raw.push([u * u * u * x0 + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y0 + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]); }
    x0 = e; y0 = f;
  }
  const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const all = len[len.length - 1], out = [];
  for (let i = 0, j = 0; i <= N; i++) {
    const q = all * i / N; while (j < len.length - 2 && len[j + 1] < q) j++;
    const t = (q - len[j]) / (len[j + 1] - len[j]), p = raw[j], r = raw[j + 1], h = Math.hypot(r[0] - p[0], r[1] - p[1]);
    out.push([p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, (r[1] - p[1]) / h, -(r[0] - p[0]) / h]);   // x, y, ตั้งฉาก (ชี้ขึ้น)
  }
  return out;
})();
/** จุดบนหลอดตามความยาว 0..1 · off = เลื่อนออกตั้งฉาก (บวก = ฝั่งบน) */
export function pathAt(k, off = 0) {
  const f = Math.max(0, Math.min(1, k)) * N, i = Math.min(N - 1, Math.floor(f)), t = f - i, a = TAB[i], b = TAB[i + 1];
  return [a[0] + (b[0] - a[0]) * t + (a[2] + (b[2] - a[2]) * t) * off, a[1] + (b[1] - a[1]) * t + (a[3] + (b[3] - a[3]) * t) * off];
}
/** มุมของหลอด ณ จุด k (องศา) */
export const turn = (k) => { const [x, y] = pathAt(k - 0.004), [p, q] = pathAt(k + 0.004); return Math.atan2(q - y, p - x) * 180 / Math.PI; };
const n1 = (v) => v.toFixed(1);
/** เส้นขนานกับหลอด ห่างจากกลาง off ช่วง a..b (เส้นแสง/เงาจึงตามความโค้งจริง ไม่เบี้ยวตรงช่วงชัน) */
export const along = (off, a = 0, b = 1) => { const m = Math.max(2, Math.round((b - a) * 40)); return Array.from({ length: m + 1 }, (_, i) => { const [x, y] = pathAt(a + (b - a) * i / m, off); return `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`; }).join(''); };

/** สีน้ำในหลอด — วางครั้งเดียวในหน้า ทุกหลอดใช้ร่วมกัน */
export const TUBE_DEFS = '<svg class="lvr-defs" width="0" height="0" aria-hidden="true"><defs><linearGradient id="lvrLq" gradientUnits="userSpaceOnUse" x1="206" y1="90" x2="690" y2="-60"><stop offset="0" stop-color="#FFB0DC"/><stop offset=".28" stop-color="#FF74C2"/><stop offset=".62" stop-color="#EE5FDC"/><stop offset="1" stop-color="#A878FF"/></linearGradient></defs></svg>';

const pic = (href, [x, y, w, h], more = '') => `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" ${more}/>`;
const PILL = (cls) => `<g class="xp ${cls}"><rect y="-25" height="50" rx="25"/><rect class="hi" y="-21" height="17" rx="8.5"/><text y="12.5"></text></g>`;
const LIQ = `<g class="liq"><path d="${PATH_D}" pathLength="100" stroke="url(#lvrLq)" stroke-width="27"/><path d="${along(-7)}" pathLength="100" stroke="#8A1FA6" stroke-width="11" opacity=".26"/><path d="${along(5)}" pathLength="100" stroke="#FFE9F8" stroke-width="8" opacity=".6"/></g>`;
/** หลอดของหนึ่งแท่น · url(ชื่อภาพ) → ที่อยู่ไฟล์ */
export const tubeSvg = (style, url) => `<svg class="lvr-path" style="${style}" viewBox="${PATH_BOX.join(' ')}" aria-hidden="true">${pic(url('tube-back'), PATH_BOX)}${LIQ}${pic(url('tube-front'), PATH_BOX)}${pic(url('bead'), BEAD_BOX, 'class="bead"')}${PILL('need')}${PILL('into')}</svg>`;

/** เติมน้ำถึง k (0..1) */
export function fillTube(liq, k) {
  liq.style.display = k > 0.004 ? '' : 'none';
  [0, 0.4, 1.4].forEach((cut, i) => { liq.children[i].style.strokeDasharray = `${Math.max(0.01, k * 100 - cut).toFixed(2)} 200`; });
}
/** ป้ายเลขบนแคปซูลใส กว้างตามจำนวนตัวเลข */
export function setPill(g, text, x, y) {
  const t = g.lastElementChild;
  if (t.textContent !== text) {
    t.textContent = text; const w = [...text].reduce((s, c) => s + (c === ',' ? 10 : 21.5), 34);
    [...g.querySelectorAll('rect')].forEach((r, i) => { const q = w - i * 20; r.setAttribute('width', q); r.setAttribute('x', -q / 2); });
  }
  g.setAttribute('transform', `translate(${n1(x)} ${n1(y)})`);
}
