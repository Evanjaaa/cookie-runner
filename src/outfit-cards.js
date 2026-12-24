// src/outfit-cards.js
// ─────────────────────────────────────────────────────────────
// รูปบนการ์ดชุด (รูปที่แอดมินอัปโหลดในหลังบ้าน · ไม่มี = ภาพวาดเดิม drawOutfitArt)
// ใช้ร่วมกัน: หน้าชุดแมว/สกินในตู้ (main.js) + ห้องแต่งตัวในเมือง (town/main.js — ผู้ใช้ขอ 4 ธ.ค. 2026)
// ─────────────────────────────────────────────────────────────
import { fetchOutfitCards } from './net/cloud.js';
import { cropRect, cropStyle } from './crop.js';
import { OC_W, OC_H, drawOutfitArt } from './render/outfit-art.js';
import { s2Ready } from './render/cat2.js';
/**
 * รูปบนการ์ดชุด — ตอนนี้ใช้ตัววาดจากหน้าทดสอบ (cat-lab) ไปก่อน ผู้ใช้จะทำรูปจริงมาแปะทีหลัง
 *
 * ชุดที่มีฉากหลังประจำสกิน (sweet / princess) ใช้ฉากนั้นเลยแบบในหน้าทดสอบ
 * ชุดอื่นเป็นห้องลาเวนเดอร์ + พื้นไม้อ่อน (ระดับ S เป็นชมพูอมม่วงมีประกาย)
 *
 * เก็บรูปที่วาดแล้วไว้ (ตัวแมว × ชุด × ความละเอียด) — กริดถูกสร้างใหม่บ่อย (กลับจากหน้ารายละเอียด
 * กดเรียง/กรอง) วาดน้อง 18 ตัวใหม่ทุกรอบเปลืองเครื่องโดยไม่ได้อะไร
 */
const ocCache = new Map();
/** ชุดขนมหวานเป็นภาพทีละชั้นที่ต้องโหลดก่อน — ยังไม่ครบ = รอ (กรอบโหลดน่ารัก) แล้ววาดใหม่เองตอนครบ ไม่จำภาพน้องไม่ใส่ชุดไว้ */
const artPending = (o) => o.id === 'sweet' && !s2Ready(repaintOutfitCards);

// ── รูปการ์ดที่แอดมินอัปโหลดเอง (หลังบ้าน แท็บ "รูปการ์ดชุด" · supabase/outfit-cards.sql — ผู้ใช้ขอ 18 ต.ค.) ──
// สกินละหนึ่งรูป ครอบตัดตามที่จัดไว้ (src/crop.js) · ไม่มีรูป / อ่านไม่ได้ = ภาพเดิมที่วาดเอง
// จำรายการล่าสุดไว้ในเครื่อง เปิดหน้าครั้งหน้าขึ้นทันที · ระหว่างโหลดรูปโชว์ภาพเดิมไปก่อน แล้ววาดทับเมื่อรูปมา
const OCARD_KEY = 'cookie-runner:outfit-cards';
let ocCustom = (() => {
  try { const c = JSON.parse(localStorage.getItem(OCARD_KEY) || 'null'); return c && typeof c === 'object' ? c : {}; } catch { return {}; }
})();
let ocSyncAt = 0;
const ocImgs = new Map();
/**
 * รูปการ์ดจากลิงก์ (โหลดครั้งเดียว) — โหลดเสร็จ/พลาดแล้ววาดการ์ดที่ยังรออยู่บนจอใหม่
 * คืนตัว Image เสมอ (ดูสถานะเอง: พร้อม = complete + naturalWidth · พลาด = failed)
 * ── รูปเก่าโผล่ (ผู้ใช้ 5 พ.ย. 2026: "เข้าเกมไปบางทีขึ้นรูปน้องยืนนิ่ง ๆ แบบเก่า") ──
 * เดิมระหว่างรอรูป วาดภาพน้องยืนแบบเก่าแทนไปก่อน และถ้าโหลดพลาดก็ค้างแบบเก่า
 * → ระหว่างรอ = กรอบโหลดน่ารัก (.oc-art.loading) · พลาด = ลองใหม่อีกครั้งก่อนค่อยยอมใช้ภาพวาด
 */
function ocUrlImg(url) {
  let im = ocImgs.get(url);
  if (!im) {
    im = new Image();
    im.decoding = 'async';
    im.onload = () => repaintOutfitCards();
    im.onerror = () => {
      if (!im.retried) {
        im.retried = true;
        setTimeout(() => { im.src = url + (url.includes('?') ? '&' : '?') + 'r=' + Date.now(); }, 1500);
        return;
      }
      im.failed = true;
      repaintOutfitCards();
    };
    im.src = url;
    ocImgs.set(url, im);
  }
  return im;
}
// เลิกโหลดรูปการ์ดทุกใบรอตอนเปิดเกมแล้ว (ผู้ใช้ 6 ธ.ค. 2026 — Supabase เตือน cached egress เกินโควตา: เปิดเกมหนึ่งครั้ง = ~22MB)
//   รูปโหลดตอนการ์ดใบนั้นถูกวาดจริง (ocUrlImg ใน paintOutfitArt/paintOutfitImg) ระหว่างรอ = กรอบโหลดน่ารักเดิม
/** วาดรูปการ์ดทุกใบที่อยู่บนจอใหม่ (ไม่สร้างกริดใหม่ — ตำแหน่งเลื่อนไม่หาย) */
function repaintOutfitCards() {
  for (const cv of document.querySelectorAll('canvas')) if (cv.__oc) paintOutfitArt(cv, ...cv.__oc);   // ทุกหน้าที่วาดรูปการ์ดชุด (คลัง ร้าน ตู้กาช่า แลกโทเคน)
  for (const im of document.querySelectorAll('img.oc-img')) if (im.__oc) paintOutfitImg(im, ...im.__oc);
}
setTimeout(() => { syncOutfitCards(); }, 4000);
export async function syncOutfitCards() {
  if (Date.now() - ocSyncAt < 60_000) return;
  ocSyncAt = Date.now();
  const got = await fetchOutfitCards();
  if (!got || JSON.stringify(got) === JSON.stringify(ocCustom)) return;
  ocCustom = got;
  try { localStorage.setItem(OCARD_KEY, JSON.stringify(got)); } catch {}
  repaintOutfitCards();
}
export function paintOutfitArt(canvas, s, o) {
  canvas.__oc = [s, o];   // วาดใหม่ได้เมื่อรูปของแอดมินโหลดเสร็จ/เปลี่ยน (repaintOutfitCards)
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cus = ocCustom[o.id];
  const im = cus ? ocUrlImg(cus.image) : null;
  const pic = im && im.complete && im.naturalWidth ? im : null;
  // มีรูปจากหลังบ้านแต่ยังโหลดไม่เสร็จ = กรอบโหลดน่ารัก (ไม่วาดภาพเก่าแทน) — โหลดเสร็จ repaintOutfitCards วาดทับเอง
  const box = canvas.parentElement;
  const waiting = Boolean(im && !pic && !im.failed) || (!pic && artPending(o));
  box?.classList.toggle('loading', waiting);
  if (waiting) {
    canvas.width = OC_W * dpr;
    canvas.height = OC_H * dpr;
    const c = canvas.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, '#FBEAFF');
    g.addColorStop(1, '#EBD6FA');
    c.fillStyle = g;
    c.fillRect(0, 0, canvas.width, canvas.height);
    return true;
  }
  const key = pic ? `img|${o.id}|${cus.image}|${JSON.stringify(cus.crop)}|${dpr}` : s.id + '|' + o.id + '|' + dpr;
  let img = ocCache.get(key);
  if (!img) {
    if (ocCache.size > 60) ocCache.clear();
    img = document.createElement('canvas');
    img.width = OC_W * dpr;
    img.height = OC_H * dpr;
    const c = img.getContext('2d');
    if (pic) {
      // รูปของแอดมิน: ปูเต็มกรอบการ์ดตามค่าครอบตัด (สูตรเดียวกับตัวอย่างในหลังบ้าน)
      const r = cropRect(pic.naturalWidth, pic.naturalHeight, img.width, img.height, cus.crop);
      c.drawImage(pic, r.x, r.y, r.w, r.h);
    } else {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawOutfitArt(c, s, o);
    }
    ocCache.set(key, img);
  }
  canvas.width = img.width;
  canvas.height = img.height;
  canvas.getContext('2d').drawImage(img, 0, 0);
  return false;
}
/**
 * แบบรูปนิ่ง <img class="oc-img"> — สำหรับกริดในกล่องเลื่อนขอบมน (ห้องแต่งตัวในเมือง)
 * canvas ในกล่องเลื่อนเลื่อนช้ากว่ากรอบตอนปัด รูปกับกรอบแยกกัน (ผู้ใช้ 3–4 ธ.ค. · แก้แบบเดียวกับสมุดน้อง album.js)
 * วาดลงผืนนอกจอแล้วใส่เป็นรูป · ระหว่างรอรูปจากหลังบ้าน = ซ่อนรูป กล่องแม่ติดคลาส loading
 */
export function paintOutfitImg(im, s, o) {
  im.__oc = [s, o];
  const cus = ocCustom[o.id];
  const u = cus ? ocUrlImg(cus.image) : null;
  const ready = Boolean(u && u.complete && u.naturalWidth);
  const waiting = Boolean(u && !ready && !u.failed) || (!ready && artPending(o));
  im.parentElement?.classList.toggle('loading', waiting);
  if (waiting) { im.removeAttribute('src'); return; }
  if (ready) {
    // รูปจากหลังบ้านอยู่คนละโดเมน (วาดลง canvas แล้วแปลงเป็นรูปไม่ได้) → ใส่ลิงก์ตรง ครอบตัดด้วย CSS สูตรเดียวกับ cropRect
    im.style.cssText = cropStyle(cus.crop);
    if (im.getAttribute('src') !== cus.image) im.src = cus.image;
    return;
  }
  im.style.cssText = '';
  const cv = im.__cv || (im.__cv = document.createElement('canvas'));
  paintOutfitArt(cv, s, o);
  im.src = cv.toDataURL();
}
