// src/render/focus-light.js
// ─────────────────────────────────────────────────────────────
// แสงโฟกัสของมินิเกม: รอบข้างทั้งจอมืดลง เหลือแสงส่องอยู่ที่ตัวเอกของช่วงนั้น (ผู้ใช้ 2 ม.ค. 2027 ตอนต้นกล้วยสลับที่)
//
//   const F = focusLight({ x, half, top, foot })      กรอบของสิ่งที่ต้องการให้เด่น (หน่วยฉาก) · foot = แนวพื้น
//   F.back(ctx, k)   วาด "ก่อน" ตัวเอก: ฉากหลังกับพื้นมืด + วงแสงที่พื้น  → ตัวเอกวาดทับทีหลังจึงสว่างเต็มสี
//   F.front(ctx, k)  วาด "หลัง" ทุกอย่างในฉาก: ของรอบข้าง (ตัวน้อง ปลา หญ้า) มืดเท่ากับฉาก ไม่ทับตัวเอก
//   k 0..1 = เปิดแค่ไหน
//
// ความมืดเป็นภาพเล็กคำนวณครั้งเดียว (ขอบฟุ้งทุกทิศ ไม่มีเส้นตัด) แล้วขยายเต็มจอ เฟรมละไม่กี่คำสั่ง
// iPad: คลุมแถบที่ต่อบน-ล่างด้วย — แถบนั้นถูกต่อหลัง back() จึงลงความมืดให้อีกทีใน front()
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { coverExt } from './cover-ext.js';

const W = VIEW.W, H = VIEW.H, Q = 4, OVER = 12;      // Q = ภาพเล็กกว่าจอกี่เท่า · OVER = เผื่อขอบตอนฉากสั่น
const DARK = [26, 12, 50], WARM = [255, 236, 176];
/** far = มืดสุดรอบนอก · near = ฉากหลังตรงหลังตัวเอก · cat = ส่วนที่ทับของรอบข้าง เริ่มเต็มที่ห่างกรอบ edge หน่วย · soft = ขอบแสงฟุ้งกว้างแค่ไหน · beam / pool = ลำแสงจากบน / วงแสงที่พื้น ช่วยให้สว่างขึ้นเท่าไร */
const LOOK = { far: 0.82, near: 0.69, cat: 0.58, edge: 52, soft: 190, beam: 0.17, pool: 0.42 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

export function focusLight({ x: cx, half, top, foot }) {
  let made = null;
  /** ความสว่างของจุดหนึ่ง → [มืดรวม, มืดชั้นหน้า, แสงอุ่น] */
  const at = (x, y) => {
    // เหนือตัวเอกขึ้นไปแสงค่อย ๆ สอบแคบเป็นลำ (ส่องมาจากข้างบน) ใต้เท้าหายไปเร็ว
    const up = Math.max(0, top - y), dx = Math.max(0, Math.abs(x - cx) - half * (1 - 0.5 * smooth(up / 300))), dy = Math.max(up * 0.42, (y - foot - 18) * 1.25, 0), out = Math.hypot(dx, dy), lit = 1 - smooth(out / LOOK.soft);
    const wide = half * (0.5 + 0.56 * clamp((y + 120) / (foot + 120))), beam = (1 - smooth((Math.abs(x - cx) - wide + 110) / 220)) * clamp(1.15 - Math.max(0, y - foot) / 26);
    const pool = 1 - smooth(Math.hypot((x - cx) / (half + 78), (y - foot - 4) / 58) * 1.18 - 0.18);
    const all = LOOK.far + (LOOK.near - LOOK.far) * lit - LOOK.beam * beam - LOOK.pool * pool * (1 - 0.3 * beam), front = LOOK.cat * smooth(out / LOOK.edge);
    return [clamp(all), front, 0.5 * beam * lit + 0.8 * pool];
  };
  function paint(e) {
    const t = Math.ceil(e.top) + OVER, b = Math.ceil(e.bottom) + OVER; if (made?.t === t && made.b === b) return made;
    const w = Math.ceil((W + OVER * 2) / Q), h = Math.ceil((H + t + b) / Q), sheet = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
    const back = sheet(), front = sheet(), glow = sheet(), ims = [back, front, glow].map((cv) => cv.getContext('2d').createImageData(w, h));
    for (let j = 0, i = 0; j < h; j++) for (let n = 0; n < w; n++, i += 4) {
      const [all, f, warm] = at((n + 0.5) * Q - OVER, (j + 0.5) * Q - t), d = (n * 7 + j * 13) % 5 / 5 - 0.4;      // d = เกลี่ยเศษสีกันเห็นเป็นชั้น
      [[DARK, Math.max(0, 1 - (1 - all) / (1 - f))], [DARK, f], [WARM, warm]].forEach(([c, a], m) => { const o = ims[m].data; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = Math.round(clamp(a) * 255 + d); });
    }
    [back, front, glow].forEach((cv, m) => cv.getContext('2d').putImageData(ims[m], 0, 0));
    return (made = { t, b, back, front, glow, w: w * Q, h: h * Q });
  }
  const put = (c, M, cv, a) => { c.globalAlpha = a; c.drawImage(cv, -OVER, -M.t, M.w, M.h); };
  const wash = (c, M, k) => { c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; put(c, M, M.back, k); c.globalCompositeOperation = 'lighter'; put(c, M, M.glow, 0.15 * k); c.globalCompositeOperation = 'source-over'; };
  return {
    back(c, k) { if (k < 0.004) return; c.save(); wash(c, paint(coverExt(c)), k); c.restore(); },
    front(c, k) {
      if (k < 0.004) return; const e = coverExt(c), M = paint(e); c.save();
      if (e.top + e.bottom > 0) { 
        // ภาพที่ต่อไว้เหลื่อมเข้ามาในฉากนิดหนึ่งทั้งบน (game.js ROOF_ART) และล่าง (weekly-ground.js drawDeepSoil) ต้องคลุมถึงตรงนั้น ไม่งั้นเห็นเป็นเส้นสว่าง
        const m = c.getTransform(), lap = e.top > 0 ? 1.5 / m.d : 0, low = (Math.round(H * m.d + m.f) - 1 - m.f) / m.d;
        c.save(); c.beginPath(); c.rect(-OVER, -M.t, M.w, M.t + lap); if (e.bottom > 0) c.rect(-OVER, low, M.w, H + M.b - low); c.clip(); wash(c, M, k); c.restore();
      }
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; put(c, M, M.front, k); c.restore();
    },
  };
}
