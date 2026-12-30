/** ทางวิ่งของลูกสมุนป่วน: กระโดดข้ามของ/หลุม หมอบลอดของแขวนเอง — คืน { up, duck } ที่พิกัดสนาม wx */
import { GROUND_Y } from './config.js';

const clamp = (v) => Math.max(0, Math.min(1, v)), lowHang = (o) => o.y + o.h < GROUND_Y - 18;
export function wayAt(level, wx) {
  let up = 0, duck = 0;
  for (const o of [...level.obstacles, ...level.pits.map((p) => ({ ...p, y: GROUND_Y, h: 4 }))]) {
    if (o.smashed || o.x > wx + 200 || o.x + o.w < wx - 200) continue;
    const k = clamp(1 - Math.max(0, Math.abs(wx - o.x - o.w / 2) - o.w * 0.3) / (o.w * 0.35 + 78)), e = Math.sin(k * Math.PI / 2);
    if (lowHang(o)) duck = Math.max(duck, e); else up = Math.max(up, (GROUND_Y - o.y + 34) * e);
  }
  return { up, duck };
}
