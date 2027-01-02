/**
 * ภาพตัวอย่างท่าปาไหมพรม (ผู้ใช้ส่ง 29 ธ.ค. 2026) — ใช้ดูจังหวะในหน้าทดลอง fish-lab.html เท่านั้น เกมจริงไม่ใช้
 * ภาพจริงคุณโมจิจะวาดใหม่ · throw-sample.png = 6 ช่อง (0 วิ่งถือ · 1 ย่อ · 2 ง้าง · 3 ปล่อย · 4 ตามแรง · 5 คืนตัว) ลบพื้นหลังแล้ว
 */
import url from './throw-sample.png';

const CW = 508, CH = 440, AX = 268, FEET = 415, K = 0.241;          // K = ภาพตัวอย่าง → หน่วยเกม (สูงเท่าน้องตัวจริง)
/** ลำดับท่า [ภาพ, ค้างกี่เฟรม (60 เฟรม = 1 วินาที)] */
export const THROW = [[1, 3], [2, 6], [3, 3], [4, 6], [5, 6]];
export const THROW_LEN = THROW.reduce((n, [, d]) => n + d, 0), RELEASE = 9;          // ปล่อยลูกตอนเริ่มภาพ 3
export const HAND = [46, -49];          // กลางลูกไหมพรมตอนปล่อย วัดจากเท้า
// แรงส่งที่เกมเติมให้: เอน เลื่อน ยืดหด ของแต่ละภาพ
const PUSH = { 0: [0, 0, 1, 1], 1: [-0.02, -1, 1.05, 0.93], 2: [-0.12, -4, 0.98, 1.03], 3: [0.14, 8, 1.06, 0.96], 4: [0.1, 5, 1.02, 0.98], 5: [0, 0, 1, 1] };
let img = null;
export async function loadThrow() { const i = new Image(); i.src = url; await i.decode(); img = i; }
export function frameAt(t) { let a = 0, was = 0; for (const [f, d] of THROW) { if (t < a + d) return { f, was, k: (t - a) / d }; a += d; was = f; } return { f: 5, was: 5, k: 1 }; }
/** t = เฟรมตั้งแต่กดปา (null = วิ่งถือรอ) · push = เติมแรงส่ง · tick = เวลาเกม */
export function drawThrow(c, x, feet, s, { t = null, push = true, tick = 0 } = {}) {
  if (!img) return; const { f, was, k } = t == null ? { f: 0, was: 0, k: 1 } : frameAt(t); c.save(); c.translate(x, feet);
  if (t == null) { c.translate(0, -Math.abs(Math.sin(tick * 0.18)) * 5 * s); c.rotate(Math.sin(tick * 0.36) * 0.02); }
  else if (push) { const e = Math.min(1, k * 1.6), q = e * e * (3 - 2 * e), [r, dx, sx, sy] = PUSH[f].map((v, i) => PUSH[was][i] + (v - PUSH[was][i]) * q); c.translate(dx * s, 0); c.rotate(r); c.scale(sx, sy); }
  c.scale(K * s, K * s); c.imageSmoothingQuality = 'high'; c.drawImage(img, f * CW, 0, CW, CH, -AX, -FEET, CW, CH); c.restore();
}
