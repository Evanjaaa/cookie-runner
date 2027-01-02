// src/town/town-shape-worker.js — เธรดเบื้องหลังของแสงเมือง: อ่านรูปทรงจากภาพย่อ แล้วคิดเงาทอด (เฟรมหลักไม่ต้องรอการ์ดจอ)
//   { n, bmp, w }                        → { n, shape }
//   { n, id, sx, sy, D, reach, fade }    → { n, id, cast }
//   { clear: true }                      ลืมทั้งหมด
import { readShape, castImage } from './town-shape.js';
const kept = new Map();
let g = null;
onmessage = ({ data: m }) => {
  if (m.clear) { kept.clear(); return; }
  if (m.bmp) {
    const { width: W, height: H } = m.bmp;
    g ||= new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
    if (g.canvas.width < W || g.canvas.height < H) { g.canvas.width = Math.max(g.canvas.width, W); g.canvas.height = Math.max(g.canvas.height, H); }
    g.globalCompositeOperation = 'copy'; g.drawImage(m.bmp, 0, 0); m.bmp.close();
    const shape = readShape(g.getImageData(0, 0, W, H).data, W, H);
    kept.set(m.n, { ...shape, w: m.w, P: shape.P.slice() });
    postMessage({ n: m.n, shape }, [shape.P.buffer]);
    return;
  }
  const s = kept.get(m.n); if (!s) return;
  const cast = castImage(s, m.sx, m.sy, m.D, m.reach, m.fade);
  postMessage({ n: m.n, id: m.id, cast }, [cast.data.buffer]);
};
