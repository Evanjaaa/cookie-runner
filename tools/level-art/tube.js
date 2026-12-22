// tools/level-art/tube.js — ต้นฉบับภาพหลอดเลเวล ดาวเลข ลูกแก้ว (เกมใช้ public/level/*.webp · แก้แล้วรัน node tools/bake-level-art.mjs)
import { kit, P, L, E, G, W, spark } from './kit.js';
import { PATH_D, PATH_BOX, BEAD_BOX, along, pathAt, turn } from '../../src/level-road/tube.js';
import { STAR_BOX } from '../../src/level-road/art.js';

const S = (d, col, w, a = 1) => L(d, col, w, `opacity="${a}"`);
/** หลังน้ำ: แสงเรือง → เงา → เนื้อแก้ว */
export const tubeBack = () => kit().done(PATH_BOX,
  S(PATH_D, W, 61, 0.14) + S(PATH_D, W, 52, 0.2) + S(along(-10), '#4A2080', 41, 0.2) + S(PATH_D, '#9A6ACB', 44, 0.42) + S(PATH_D, W, 41, 0.94) + S(PATH_D, '#DDBCF1', 35, 0.98) + S(along(9), '#9A54BE', 14, 0.26) + S(along(5), '#9A54BE', 10, 0.12) + S(along(-9), W, 12, 0.5));

/** ปลอกทองคาดหัวท้ายหลอด ฝังมุกหนึ่งเม็ด */
function collar(K, k) {
  const [x, y] = pathAt(k);
  return G(`transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn(k).toFixed(1)})"`, `<rect x="-8" y="-25" width="18" height="53" rx="8" fill="#6A2A80" opacity=".28"/><rect x="-8.5" y="-26.5" width="17" height="53" rx="8" fill="${K.gold()}"/><rect x="-8.5" y="-26.5" width="5.5" height="53" rx="2.7" fill="#FFFFFF" opacity=".55"/><path d="M-3-21H3" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/><circle r="7" fill="#B8641E" opacity=".45" cy="1.2"/>` + K.pearl(0, 0, 6.8));
}
/** หน้าน้ำ: ฟอง ประกาย แสงสะท้อนบนแก้ว ขอบแก้ว ปลอกทอง */
export function tubeFront() {
  const K = kit();
  const bub = [[0.12, -4, 2.6], [0.19, 5, 1.8], [0.27, -1, 3], [0.36, 6, 2], [0.43, -3, 2.4], [0.52, 4, 3], [0.6, -5, 1.8], [0.67, 2, 2.6], [0.76, 6, 2], [0.84, -2, 2.8], [0.91, 4, 1.8]];
  return K.done(PATH_BOX, bub.map(([k, o, r]) => { const [x, y] = pathAt(k, o); return E(x, y, r, r, W, 'opacity=".5"') + E(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.4, W, 'opacity=".95"'); }).join('')
    + [[0.23, 1, 1], [0.48, -2, 0.85], [0.72, 1, 1], [0.88, 0, 0.75]].map(([k, o, s]) => spark(...pathAt(k, o), s, 0.95)).join('')
    + S(along(11.5, 0.08, 0.3), W, 5.4, 0.95) + S(along(11.5, 0.335, 0.36), W, 5, 0.9) + S(along(11.5, 0.42, 0.66), W, 5, 0.88) + S(along(11.5, 0.72, 0.88), W, 5.4, 0.95) + S(along(11.5, 0.915, 0.925), W, 5, 0.9)
    + S(along(-14, 0.1, 0.46), W, 2.6, 0.6) + S(along(-14, 0.56, 0.86), W, 2.6, 0.6) + S(along(19), W, 2.4, 0.95) + S(along(-19), W, 2, 0.7) + collar(K, 0.035) + collar(K, 0.965));
}
/** ลูกแก้วหัวใจขอบทอง (ตำแหน่ง XP ตอนนี้) */
export function bead() {
  const K = kit(), h = 'M0 9C-9 3-11-2-9-6-7-10-2-9 0-5 2-9 7-10 9-6 11-2 9 3 0 9Z';
  return K.done(BEAD_BOX, K.glow(0, 0, 48, 48, '#FFDDF5', 1) + `<circle cy="2" r="27" fill="#8A3A9A" opacity=".3"/><circle r="27" fill="${K.gold()}"/><circle r="23.4" fill="${K.rad([[0, W], [0.4, '#EAF8FF'], [0.74, '#B5DCFB'], [0.92, '#8CB8F4'], [1, '#C9E6FF']], 0.4, 0.32, 0.72)}"/>`
    + G('transform="translate(0 1.6) scale(1.45)"', P(h, '#B4286F', 'opacity=".28" transform="translate(0 1.5)"') + P(h, K.lin([[0, '#FF9CCB'], [1, '#F0418F']])) + E(-4.6, -4.6, 2.3, 1.5, W, 'transform="rotate(-32 -4.6 -4.6)"'))
    + L('M-17.5-6A18.6 18.6 0 0 1-3-18.4', W, 5) + E(5.6, -18, 2.4, 2.4, W) + L('M4 19.4A19.8 19.8 0 0 0 18.6 6.6', W, 3, 'opacity=".75"') + spark(23, -23, 0.9) + spark(-27, 19, 0.6));
}
/** ดาวเลขเลเวล: เหลี่ยมสองโทนตามแบบ + ขอบรับแสง */
export function star() {
  const out = 'M0-47C5-47 9-43 12-35L18-22C20-19 22-17 26-17L40-16C50-14 51-9 45-3L32 9C29 12 28 15 29 19L33 34C35 43 30 46 22 43L6 34C2 32-2 32-6 34L-20 43C-28 47-34 43-33 35L-31 18C-30 14-32 11-35 8L-46-3C-52-9-49-15-41-17L-27-19C-23-19-20-21-18-24L-11-37C-8-44-5-47 0-47Z';
  const K = kit(), s = K.shape(out);
  return K.done(STAR_BOX, K.glow(0, 0, 52, 50, '#FFF3B8', 0.6) + P(out, '#D9791A', 'transform="translate(0 2.6)"') + P(out, K.lin([[0, '#FFE65C'], [1, '#FFB818']])) + K.inside(s,
    P('M0 2L-50-12-34-20-18-24Z', '#FFC51F') + P('M0 2L48-14 46 0 30 12Z', '#FFB010') + P('M0 2L30 12 34 48 4 34Z', '#FF9E00') + P('M0 2L-34 8-32 46Z', '#FFDD45') + P('M0 2L4 33-34 48Z', '#FFB91E') + P('M0 2L-18-22 0-50Z', '#FFF0A0') + P('M0 2L0-50 18-20 48-16Z', '#FFE04A'))
    + K.edge(s, '#F07A00', 12, 0.42, 0, -4) + K.edge(s, W, 6, 0.5, 0, 2, 4) + K.rim(s, 1.9, 1, 0.45) + K.inside(s, L('M-9-31C-7-37-4-41-1-42', W, 3.4, 'opacity=".9"') + L('M-41-9C-36-11-31-12-27-13', W, 3, 'opacity=".8"')) + spark(36, -30, 0.55) + spark(-38, 24, 0.42));
}
