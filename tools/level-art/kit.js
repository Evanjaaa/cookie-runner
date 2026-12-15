// tools/level-art/kit.js
// ══ กล่องเครื่องมือวาด SVG ของหน้ารางวัลเลเวล ══
// เนื้อวุ้นแก้วใส + แสงเงานุ่ม โดยไม่ใช้ฟิลเตอร์เลย (เบลอจริงหนักและเพี้ยนบน Safari)
// เงานุ่ม = เส้นตามขอบซ้อนหลายความกว้าง ตัดให้อยู่ในรูปเสมอ → แสงขาวไม่มีทางเลยขอบ

let gid = 0;
const num = (v) => Math.round(v * 100) / 100;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** ผสมสองสี (t = 0 → a, 1 → b) */
export const mx = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const svg = (box, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
export const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const L = (d, col, w, more = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const E = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${num(x)}" cy="${num(y)}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const G = (more, body) => `<g ${more}>${body}</g>`;
export const W = '#FFFFFF';
export const GOLD = [[0, '#FFF6CF'], [0.4, '#FFDC80'], [0.72, '#F0AE48'], [1, '#FFE39A']];

// ── ลายเล็ก ── (x, y, ขนาด, มุม, สี)
export const at = (x, y, s, r) => `transform="translate(${num(x)} ${num(y)}) rotate(${r}) scale(${s})"`;
const HEART = 'M0 9C-9 3-11-2-9-6-7-10-2-9 0-5 2-9 7-10 9-6 11-2 9 3 0 9Z';
export const heart = (x, y, s, r, c) => `<path ${at(x, y, s, r)} d="${HEART}" fill="${c}"/>`;
export const flower = (x, y, s, r, c, eye = '#FFE28A') => `<g ${at(x, y, s, r)}>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.6" rx="4.1" ry="5.2" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="3" fill="${eye}"/></g>`;
export const star5 = (x, y, s, r, c) => `<path ${at(x, y, s, r)} d="M0-10C1-10 2.6-4.4 3.4-3.6 4.4-2.8 9.6-3.4 10-2.4 10.2-1.4 5.8 1.4 5.5 2.6 5.2 3.8 7 8.4 6.2 9 5.2 9.6 1.4 6 0 6-1.4 6-5.2 9.6-6.2 9-7 8.4-5.2 3.8-5.5 2.6-5.8 1.4-10.2-1.4-10-2.4-9.6-3.4-4.4-2.8-3.4-3.6-2.6-4.4-1-10 0-10Z" fill="${c}"/>`;
export const puff = (x, y, s, r, c) => `<path ${at(x, y, s, r)} d="M-9 5C-13 5-13-1-9-1-9-7-1-8 1-4 5-7 10-4 9 0 13 0 13 5 9 5Z" fill="${c}"/>`;
export const sunny = (x, y, s, r, c) => `<g ${at(x, y, s, r)} fill="${c}"><circle r="4.6"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-1.1" y="-10" width="2.2" height="4" rx="1.1" transform="rotate(${a})"/>`).join('')}</g>`;
export const paw = (x, y, s, r, c) => `<g ${at(x, y, s, r)} fill="${c}"><path d="M0-1C4-1 8 4 7 7.4 6 10.4 2.6 8.8 0 8.8S-6 10.4-7 7.4C-8 4-4-1 0-1Z"/><ellipse cx="-8" cy="-1.4" rx="2.3" ry="3.1" transform="rotate(-24 -8 -1.4)"/><ellipse cx="8" cy="-1.4" rx="2.3" ry="3.1" transform="rotate(24 8 -1.4)"/><ellipse cx="-3.2" cy="-6" rx="2.4" ry="3.3"/><ellipse cx="3.2" cy="-6" rx="2.4" ry="3.3"/></g>`;
/** ประกายสี่แฉก */
export const spark = (x, y, s, a = 1, c = W) => `<path ${at(x, y, s, 0)} d="M0-10C.8-2.4 2.4-.8 10 0 2.4.8.8 2.4 0 10-.8 2.4-2.4.8-10 0-2.4-.8-.8-2.4 0-10Z" fill="${c}" opacity="${a}"/>`;
export const PAT = { heart, flower, star: star5, puff, sun: sunny, paw };

/** ความใสของเนื้อวุ้นทั้งชุด: 1 = ใสสุด (รอบแรก) · 0 = ทึบ — ผู้ใช้ 16 ธ.ค. ขอลดลงนิดนึง */
const SEE = 0.35;
/** กระดานวาดหนึ่งชิ้น — เก็บ defs ให้เอง ชื่อ id ไม่ซ้ำกันทั้งหน้า */
export function kit() {
  const g = 'q' + (++gid).toString(36) + '_'; let n = 0, defs = '';
  const id = () => g + (n++).toString(36);
  const K = {
    done: (box, body) => svg(box, body, defs),
    lin(list, x1 = 0, y1 = 0, x2 = 0, y2 = 1, user = false) { const i = id(); defs += `<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(list)}</linearGradient>`; return `url(#${i})`; },
    rad(list, cx = 0.5, cy = 0.5, r = 0.5) { const i = id(); defs += `<radialGradient id="${i}" cx="${cx}" cy="${cy}" r="${r}">${stops(list)}</radialGradient>`; return `url(#${i})`; },
    /** จำรูปไว้ใช้ซ้ำ (เส้นขอบ + ที่ตัด) */
    shape(d) { const i = id(); defs += `<path id="${i}" d="${d}"/><clipPath id="${i}c"><path d="${d}"/></clipPath>`; return { i, d }; },
    inside: (s, body, more = '') => `<g clip-path="url(#${s.i}c)" ${more}>${body}</g>`,
    /** แสง/เงานุ่มไล่จากขอบเข้ามา (กว้าง w) — เลื่อน dx dy = หนาข้างเดียว */
    edge(s, col, w, a, dx = 0, dy = 0, m = Math.max(6, Math.round(w / 2.6))) {
      let u = ''; for (let i = 1; i <= m; i++) u += `<use href="#${s.i}" stroke-width="${num(w * 2 * Math.pow(i / m, 1.25))}"/>`;
      return K.inside(s, `<g fill="none" stroke="${col}" stroke-linejoin="round" stroke-opacity="${(1 - Math.pow(1 - a, 1 / (m * 0.8))).toFixed(3)}" transform="translate(${dx} ${dy})">${u}</g>`);
    },
    /** เส้นแสงคมชิดขอบด้านใน สว่างบน จางล่าง */
    rim: (s, w = 3, top = 0.95, low = 0.35) => K.inside(s, `<use href="#${s.i}" fill="none" stroke="${K.lin([[0, W, top], [0.42, W, top * 0.28], [0.7, W, 0.06], [1, W, low]])}" stroke-width="${w * 2}" stroke-linejoin="round"/>`),
    /** แสงฟุ้งวงรี */
    glow: (x, y, rx, ry, col, a = 1, more = '') => E(x, y, rx, ry, K.rad([[0, col, a], [0.35, col, a * 0.68], [0.7, col, a * 0.2], [1, col, 0]]), more),
    /** แถบเงาวาวขาวบนผิวแก้ว (ไล่จางลงล่าง) */
    gloss: (d, a = 0.85, b = 0.08) => P(d, K.lin([[0, W, a * 0.86], [1, W, b * 0.7]])),
    /**
     * เนื้อวุ้นแก้วหนึ่งก้อน: ตัวโปร่ง → เงาในก้อน → แสงลอดก้นก้อน → ของที่ฝังในเนื้อ → แสงบน → ขอบคม
     * c = { top, mid, deep } · o = { a: ความทึบ, sink: [x, y, rx, ry] แสงลอด, body: ของในเนื้อ, dark, rim, w }
     */
    jelly(d, c, o = {}) {
      const s = K.shape(d), a = 1 - (1 - (o.a ?? 0.88)) * SEE, lite = c.lite || mx(c.top, W, 0.34), w = o.w ?? 34;
      return P(d, K.lin([[0, lite, a], [0.4, c.top, a * 0.96], [1, c.mid, Math.min(1, a + 0.06)]]))
        + K.edge(s, c.deep, w, o.dark ?? 0.62, 0, -w * 0.26)
        + K.inside(s, (o.sink ? K.glow(...o.sink, c.sink || lite, 0.95) : '') + (o.body || ''))
        + K.edge(s, W, w * 0.36, 0.48, 0, w * 0.12, 5)
        + K.rim(s, o.rim ?? 2.8);
    },
    /** เบาะผ้านุ่มฟู */
    plush(d, c, o = {}) {
      const s = K.shape(d), dk = c.cushDk || mx(c.cush, '#B070B0', 0.2);
      return P(d, K.lin([[0, dk], [0.5, c.cush], [1, mx(c.cush, dk, 0.5)]])) + K.edge(s, mx(dk, c.cushLn || '#9A5AA8', 0.3), o.w ?? 20, 0.5, 0, o.dy ?? -5)
        + K.inside(s, (o.shade ? K.glow(...o.shade, c.cushLn || '#8A4A98', 0.42) : '') + (o.lit ? K.glow(...o.lit, W, 0.95) : '') + (o.body || ''));
    },
    /** เบาะขนฟู ขอบหยักนุ่มเป็นปุย + รอยเย็บ + ลายกลางเบาะ */
    fluff(cx, cy, rx, ry, c, o = {}) {
      const m = o.n || 20, q = []; for (let i = 0; i < m; i++) { const a = (i / m) * Math.PI * 2 - Math.PI / 2; q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      const d = q.map((p, i) => { const r = q[(i + 1) % m], mxx = (p[0] + r[0]) / 2 - cx, my = (p[1] + r[1]) / 2 - cy; return `${i ? '' : `M${num(p[0])} ${num(p[1])}`}Q${num(cx + mxx * (1 + 15 / rx))} ${num(cy + my * (1 + 11 / ry))} ${num(r[0])} ${num(r[1])}`; }).join('') + 'Z';
      const ln = c.cushLn || mx(c.cushDk, '#A060A0', 0.3), s = K.shape(d);
      return P(d, K.lin([[0, c.cushDk], [0.42, c.cush], [1, mx(c.cush, c.cushDk, 0.7)]])) + K.edge(s, mx(c.cushDk, ln, 0.5), 13, 0.5, 0, -4)
        + K.inside(s, K.glow(cx, cy - ry, rx, ry * 0.5, ln, 0.4) + K.glow(cx, cy + 2, rx * 0.72, ry * 0.66, W, 0.95)
          + `<ellipse cx="${cx}" cy="${cy + 1}" rx="${num(rx * 0.82)}" ry="${num(ry * 0.74)}" fill="none" stroke="${ln}" stroke-width="2.2" stroke-dasharray="7 6" stroke-linecap="round" opacity=".5"/>` + (o.body || ''));
    },
    /** มุกเม็ดเล็ก */
    pearl(x, y, r) { K._p ||= K.rad([[0, W], [0.34, '#FFF6FB'], [0.7, '#F3D3EC'], [1, '#C79AD8']], 0.36, 0.3, 0.78); return `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="${K._p}"/>` + E(x - r * 0.32, y - r * 0.4, num(r * 0.3), num(r * 0.2), W); },
    gold: () => (K._g ||= K.lin(GOLD)),
    /** เม็ดลายฝังในวุ้น: เงาใต้เม็ด + ตัวเม็ด + จุดวาว */
    candy(kind, x, y, s, r, col) { const f = PAT[kind]; return G('opacity=".35"', f(x + 1, y + 2.6, s, r, mx(col, '#6A2A7A', 0.55))) + f(x, y, s, r, col) + (kind === 'flower' || kind === 'puff' ? '' : E(x - 3 * s, y - 4 * s, num(2.4 * s), num(1.5 * s), W, `opacity=".85" transform="rotate(-30 ${num(x - 3 * s)} ${num(y - 4 * s)})"`)); },
  };
  return K;
}
