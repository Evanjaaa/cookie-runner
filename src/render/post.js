// src/render/post.js
// ─────────────────────────────────────────────────────────────
// เอฟเฟกต์หลังวาดฉากเสร็จ (post-processing) — ทำงานกับ "ภาพทั้งเฟรม"
// ไม่ใช่กับวัตถุทีละชิ้น จึงเปลี่ยนอารมณ์ภาพทั้งเกมได้จากที่เดียว
//
// เรียกหลังวาดฉากแต่ก่อนวาด HUD เสมอ — ถ้าเรียกทีหลัง ตัวเลขคะแนน
// จะฟุ้งจนอ่านไม่ออก ซึ่งแลกไม่คุ้มกับความสวยที่ได้
// ─────────────────────────────────────────────────────────────
import { VIEW, POST } from '../config.js';
import { coverExt } from './cover-ext.js';
import { quality } from '../graphics.js';

const { W, H } = VIEW;

let buf = null;
let bufCtx = null;
let blurRadius;
// เก็บเฉพาะขนาดล่าสุดของแต่ละผืน ไม่รั้ง canvas ที่เลิกใช้แล้ว
const vignettes = new WeakMap();
let bloomTick = 0;

/**
 * บัฟเฟอร์ย่อส่วนสำหรับเบลอ
 *
 * ย่อก่อนเบลอไม่ใช่แค่เรื่องความเร็ว — การย่อแล้วขยายกลับด้วยการ
 * ปรับเรียบภาพก็เป็นการเบลอในตัวอยู่แล้ว เบราว์เซอร์ที่ไม่รองรับ
 * ctx.filter จึงยังได้แสงฟุ้งอยู่ แค่ขอบแข็งกว่านิดหน่อย
 */
function buffer() {
  if (!buf) {
    buf = document.createElement('canvas');
    buf.width = Math.max(1, Math.round(W / POST.bloomScale));
    buf.height = Math.max(1, Math.round(H / POST.bloomScale));
    bufCtx = buf.getContext('2d');
  }
  return buf;
}

/**
 * แสงฟุ้ง — ย่อภาพทั้งเฟรม เบลอ แล้วซ้อนกลับแบบบวกสี
 *
 * ที่ใช้ 'lighter' เพราะมันบวกค่าสีตรง ๆ จุดสว่างอยู่แล้ว (ปลา เจลลี่
 * ประกายชุดระดับสูง) จึงเรืองออกมานอกขอบตัวเอง ส่วนพื้นหลังมืดแทบไม่ขยับ
 * เลยได้แสงฟุ้งเฉพาะที่ควรฟุ้งโดยไม่ต้องแยกวาดของสว่างเป็นชั้นต่างหาก
 */
function bloom(ctx, stride, strength) {
  const b = buffer();

  // ── ภาพเบลออัปเดตเฟรมเว้นเฟรม แต่ซ้อนกลับทุกเฟรม ──
  // ขั้นที่แพงคือ "อ่านภาพทั้งจอกลับมาย่อ+เบลอ" (drawImage จากผ้าใบหลัก)
  // ซึ่งบังคับให้การ์ดจอหยุดรอส่งภาพกลับมาทุกเฟรม — เป็นตัวทำให้มือถือร้อนที่สุดในเกม
  // ใช้ภาพของเฟรมก่อนหน้าแทนในเฟรมคี่ แสงฟุ้งช้ากว่าภาพจริงหนึ่งเฟรม (16 มิลลิวินาที)
  // ซึ่งมองไม่ออกด้วยตา เพราะมันเป็นแสงฟุ้งอยู่แล้ว ไม่ใช่ขอบคม
  // ระดับกราฟิกบอกว่าอัปเดตทุกกี่เฟรม (ประหยัดแบต = ไม่มีแสงฟุ้งเลย ตัดตั้งแต่ผู้เรียก)
  if (bloomTick++ % stride === 0) {
    // ผืนนี้ใช้ย่อภาพอย่างเดียว transform เป็นค่าเริ่มต้นเสมอ และ clearRect ไม่ผ่าน filter
    if (blurRadius !== POST.bloomBlur || bufCtx.filter === 'none') {
      blurRadius = POST.bloomBlur;
      bufCtx.filter = `blur(${blurRadius}px)`;
    }
    bufCtx.clearRect(0, 0, b.width, b.height);
    bufCtx.drawImage(ctx.canvas, 0, 0, b.width, b.height);
  }

  // แปะทั้งผืนผ้าใบตรง ๆ (ไม่ผ่านพิกัดฉาก) — หน้าแรกบน iPad ผ้าใบไม่ใช่สัดส่วน 960:420 แล้ว
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = strength;
  ctx.drawImage(b, 0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

/** ขอบจอมืดลง ดึงสายตาเข้ากลางจอที่ตัวละครกับของกินอยู่ */
function darkenEdges(ctx) {
  // iPad: จอสูงกว่าฉาก (ต่อบน-ล่าง) — ขอบมืดคิดจากจอจริง ไม่ใช่กรอบ 960×420 (ไม่งั้นส่วนต่อมืดทึบเป็นแถบ)
  const e = coverExt(ctx);
  const extended = e.top > 0 || e.bottom > 0;
  const vh = extended ? H + e.top + e.bottom : H;
  let entry = vignettes.get(ctx);
  if (!entry || entry.top !== e.top || entry.bottom !== e.bottom || entry.strength !== POST.vignette) {
    const cy = (H + e.bottom - e.top) / 2;
    const g = extended
      ? ctx.createRadialGradient(W / 2, cy - vh * 0.04, vh * 0.36, W / 2, cy, Math.max(W * 0.62, vh * 0.98))
      : ctx.createRadialGradient(W / 2, H * 0.46, H * 0.36, W / 2, H * 0.5, H * 0.98);
    g.addColorStop(0, 'rgba(6,2,14,0)');
    g.addColorStop(0.6, `rgba(6,2,14,${POST.vignette * 0.3})`);
    g.addColorStop(1, `rgba(6,2,14,${POST.vignette})`);
    entry = { top: e.top, bottom: e.bottom, strength: POST.vignette, gradient: g };
    vignettes.set(ctx, entry);
  }
  ctx.fillStyle = entry.gradient;
  ctx.fillRect(0, extended ? -e.top : 0, W, vh);
}

/**
 * @param {object} [opts]
 * @param {boolean} [opts.edges] false = ไม่ต้องหรี่ขอบ
 * @param {number} [opts.glow] ตัวคูณแสงฟุ้งของฉากนั้น (stage.glow) — ฉากกลางวันสว่างจัดใช้ค่าน้อย
 *   เพราะแสงฟุ้งเป็นการบวกสีทั้งจอ ฉากที่สว่างอยู่แล้วจะซีดขาว · ไม่ส่ง = 1 เท่าเดิม
 *
 * ตอนเล่นจริงขอบมืดช่วยดึงสายตาเข้ากลางจอที่ตัวละครวิ่งอยู่
 * แต่หน้าแรกเป็นภาพวาดเต็มกรอบ ปราสาทกับกำแพงอยู่ริมสองข้างพอดี
 * หรี่ขอบตรงนั้นเลยกลายเป็นคราบดำฟุ้ง ๆ ทับรูป ไม่ได้ช่วยอะไร
 */
export function postProcess(ctx, { edges = true, glow = 1 } = {}) {
  if (!POST.on) return;
  const strength = POST.bloomStrength * glow;
  const stride = strength > 0 ? quality().bloom : 0;
  if (stride > 0) bloom(ctx, stride, strength);
  if (edges && POST.vignette > 0) darkenEdges(ctx);
}
