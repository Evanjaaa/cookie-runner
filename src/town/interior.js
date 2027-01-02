// src/town/interior.js
// ─────────────────────────────────────────────────────────────
// ฉากภายในร้าน (เมืองแมวเหมียว) — วาดบน canvas ตัวเดิมของหน้าเมือง ลูปเดิม ไม่สร้างระบบใหม่
//
// ผู้ใช้ 27 ต.ค. (บรีฟปรับร้าน): แตะร้าน → จางเข้าฉากในร้าน · มีเคาน์เตอร์ ชั้นวาง เจ้าของร้าน ของตกแต่งตามประเภท
// น้องไม่ต้องเดินในร้าน — ฉากเป็นพื้นหลังให้แผงสินค้า (HTML ใน town.html · ควบคุมใน main.js)
//
// ภาพฉากแต่ละร้าน (ผนัง ชั้นวาง ป้าย เคาน์เตอร์ ของขยับ) = interior-art.js · ไฟล์นี้ดูแลแคช + เจ้าของร้าน
// ประสิทธิภาพ: ส่วนนิ่ง (ผนัง ชั้นวาง ของบนชั้น / เคาน์เตอร์) วาดครั้งเดียวต่อร้าน/ขนาดจอ เก็บเป็นภาพสองชั้น (หลัง · หน้า)
// ทุกเฟรม: ภาพหลัง → เจ้าของร้าน (ขยับได้) → ภาพเคาน์เตอร์ → ของขยับไม่กี่ชิ้น (ฟองยา ไฟเตา ลูกโป่ง ประกาย ไอขนม)
// ออกจากร้าน = ทิ้งภาพ (clearInterior)
//
// เจ้าของร้าน = แม่ค้าประจำร้าน (CAT2_KEEPERS ใน cat2.js · shop = id ร้าน · ใส่ชุดประจำตัว) — ตัววาดน้องตัวเดียวกับเกม
// ร้านไหนยังไม่มีแม่ค้าออกแบบ → ใช้สกิน keeper ในตารางข้างล่างยืนแทน · ในเมืองไม่มีนั่งข้างร้านแล้ว
// keepX = กึ่งกลางพื้นที่ว่างทางซ้ายของแผงสินค้า (main.js วัดจากตำแหน่งแผงจริง) — เจ้าของร้านไม่โดนแผงบัง
// ─────────────────────────────────────────────────────────────
import { drawCat2, CAT2_KEEPERS } from '../render/cat2.js';
import { skinById } from '../skins.js';
import { newKeeper, glance, lookAtPlayer, keeperShape } from './keeper.js';
import { H } from './world.js';
import { SHOP_ART, COUNTER } from './interior-art.js';

/** สกินยืนแทนในร้าน (ใช้เมื่อร้านยังไม่มีแม่ค้าใน CAT2_KEEPERS) · ภาพฉากแต่ละร้านอยู่ใน interior-art.js */
export const INTERIOR = {
  food: { keeper: 'snow' },
  care: { keeper: 'midnight' },
  home: { keeper: 'grey' },
  toy: { keeper: 'calico' },
};

// ── แคช (ภาพหลัง + ภาพเคาน์เตอร์ ต่อร้าน/ขนาดจอ — ออกจากร้านแล้วทิ้ง) ──
let cache = null;
export function clearInterior() { cache = null; room = newKeeper(); }

// ── เจ้าของร้าน (ผู้ใช้ 1 พ.ย.) — ท่าทาง/สายตาอยู่ใน keeper.js ──
const KEEP_SCALE = 2.4;   // ผู้ใช้ 1 พ.ย.: ขยายจาก 1.9
/** ขอบบนหัวเจ้าของร้าน (รวมหมวก · หน่วยโลก) — main.js วางฟองคำพูดไว้เหนือจุดนี้ */
export const KEEP_TOP = COUNTER + 6 - 76 * KEEP_SCALE;   // เผื่อหมวก/ขนนกสูงสุด (ร้านแลกของรางวัล)
let room = newKeeper();   // ท่า+สายตาของแม่ค้าที่อยู่ในร้านตอนนี้ (keeper.js)

// ── สายตาตามผู้เล่น (ผู้ใช้ 1 พ.ย.) ── คอม = กรอกตามองตามเมาส์ · มือถือ = มองจุดที่จิ้มเลือกของ ค้างครู่หนึ่งแล้วกลับไปมองเล่น
// tx/ty = เป้า (-1..1) จากตำแหน่งชี้เทียบหัวน้อง · w = น้ำหนักการมองตาม (ค่อย ๆ เข้า/ออก ไม่ให้ตาวูบ)
const HEAD_Y = COUNTER + 6 - 38 * KEEP_SCALE;   // ระดับตาโดยประมาณ (หน่วยโลก)
let view = { s: 1, oy: 0 };   // มุมมองล่าสุดที่วาด (ใช้แปลงตำแหน่งที่ผู้เล่นชี้)
/** จุดที่ผู้เล่นชี้/จิ้ม (หน่วยโลก) · hold = จำนวนเฟรมที่มองค้างหลังชี้ครั้งล่าสุด */
export function keeperLook(wx, wy, hold) {
  // พิกัดจอ → พิกัดฉาก (ฉากอาจถูกย่อ/เลื่อน — drawInterior view)
  wx /= view.s; wy = (wy - view.oy) / view.s;
  glance(room, (wx - room.x) / 300, (wy - HEAD_Y) / 220, hold);
}
function drawKeeper(c, id, keepX, t) {
  const s = CAT2_KEEPERS.find((d) => d.shop === id) || skinById(INTERIOR[id].keeper);
  if (!s) return;
  room.t = t; room.x = keepX;
  const sh = lookAtPlayer(room, keeperShape(room, t), t);
  // ยืนสูงพอให้เห็นถึงอก (หัวโตแบบชิบิ — จมลึกกว่านี้เห็นแค่หัว) · lift = หน่วยตัวแมว (เด้งดีใจ)
  drawCat2(c, keepX, COUNTER + 6 - (sh.lift || 0) * KEEP_SCALE, KEEP_SCALE, s, t, { k: 1, shape: sh });
}

/**
 * วาดฉากในร้าน (พิกัดจอ: กว้าง vw สูง H) — ภาพนิ่งจากแคช + ของขยับ
 * v = { s, oy }: ย่อฉาก s เท่า แล้วเลื่อนลง oy (หน่วยจอ) — จอแนวตั้งที่แผงอยู่ล่าง ฉากต้องพอดีพื้นที่เหนือแผง (main.js measureKeep)
 * keepX เป็นพิกัดฉาก (ก่อนย่อ)
 */
export function drawInterior(c, id, vw, keepX, t, v = { s: 1, oy: 0 }) {
  const art = SHOP_ART[id];
  view = v;
  const k = c.getTransform().a * v.s;
  vw /= v.s;   // ความกว้างฉากที่เห็น (หน่วยฉาก)
  const key = `${id}|${Math.round(vw)}|${Math.round(keepX)}|${k.toFixed(3)}`;
  if (!cache || cache.key !== key) {
    const layer = (paint) => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(vw * k);
      cv.height = Math.ceil(H * k);
      const cc = cv.getContext('2d');
      cc.scale(k, k);
      paint(cc);
      return cv;
    };
    cache = { key, back: layer((cc) => art.back(cc, vw, keepX)), front: layer((cc) => art.front(cc, keepX)) };
  }
  if (v.s < 1) { c.fillStyle = '#2A1E3A'; c.fillRect(0, 0, vw * v.s, H); }   // ใต้ฉากที่ย่อ (หลังแผง)
  c.save();
  c.translate(0, v.oy);
  c.scale(v.s, v.s);
  c.drawImage(cache.back, 0, 0, vw, H);
  drawKeeper(c, id, keepX, t);
  c.drawImage(cache.front, 0, 0, vw, H);
  art.live(c, vw, keepX, t);
  c.restore();
}
