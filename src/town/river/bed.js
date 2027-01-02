// src/town/river/bed.js — ก้นแม่น้ำ (อบครั้งเดียว · ต่อซ้ายขวาไม่เห็นรอย): ทรายครีมเป็นริ้วนุ่ม + กรวดพาสเทลโปร่ง ๆ เป็นหย่อม ไม่เรียงแถว
//   ไกลเล็ก ใกล้ใหญ่ · ไม่มีเส้นขอบ แยกชิ้นด้วยแสงเงา — มองผ่านน้ำใสใน water.js
const TAU = Math.PI * 2, PW = 1024, PH = 256;
export const BED_W = 512;   // ความยาวที่ซ้ำ (หน่วยเมือง)
const TONE = [['#F3E4D2', '#C9AF9E'], ['#EADCF0', '#B7A3CC'], ['#F7D9DE', '#CFA3B4'], ['#DDE9E4', '#A3BFBC'], ['#E4E2EE', '#A9A7C4'], ['#F6EBCF', '#CDB78C']];
export function bedTile() {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const c = cv.getContext('2d'); let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const wrap = (x, r, fn) => { for (const o of [-PW, 0, PW]) if (x + o + r > 0 && x + o - r < PW) { c.save(); c.translate(x + o, 0); fn(); c.restore(); } };
  const g = c.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#DCD6E2'); g.addColorStop(0.62, '#EFE4DA'); g.addColorStop(1, '#FFF6E6'); c.fillStyle = g; c.fillRect(0, 0, PW, PH);
  // ริ้วทราย + หย่อมสว่าง/เข้ม
  const blot = (x, y, rx, ry, col) => wrap(x, rx, () => { c.save(); c.translate(0, y); c.scale(rx, ry); const q = c.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = q; c.fillRect(-1, -1, 2, 2); c.restore(); });
  for (let i = 0; i < 46; i++) { const y = R() * PH, k = 0.4 + y / PH; blot(R() * PW, y, (70 + R() * 130) * k, (7 + R() * 13) * k, i % 2 ? 'rgba(255,252,240,.55)' : 'rgba(176,150,158,.24)'); }
  // กรวด: หย่อมละ 2–6 ก้อน ขนาดต่างกัน เว้นช่องว่างทราย
  const list = [];
  for (let n = 0; n < 34; n++) { const cx = R() * PW, cy = 20 + R() * (PH - 24), m = 2 + Math.floor(R() * 5); for (let i = 0; i < m; i++) { const y = cy + (R() - 0.5) * 34, k = 0.42 + 0.62 * (y / PH); list.push([cx + (R() - 0.5) * 120 * k, y, (5 + R() * R() * 22) * k, Math.floor(R() * TONE.length), R()]); } }
  list.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r, t, u] of list) {
    const ry = r * (0.46 + u * 0.12);
    blot(x + r * 0.2, y + ry * 0.75, r * 1.45, ry * 0.95, 'rgba(98,78,112,.42)');
    wrap(x, r, () => {
      c.translate(0, y); c.rotate((u - 0.5) * 0.3); c.beginPath(); c.ellipse(0, 0, r, ry, 0, 0, TAU); c.save(); c.clip();
      const q = c.createLinearGradient(-r * 0.3, -ry, r * 0.3, ry); q.addColorStop(0, '#FFFDF8'); q.addColorStop(0.36, TONE[t][0]); q.addColorStop(1, TONE[t][1]); c.fillStyle = q; c.fillRect(-r, -ry, r * 2, ry * 2); c.restore();
    });
  }
  return cv;
}
