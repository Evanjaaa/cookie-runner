// src/profile.js
// ─────────────────────────────────────────────────────────────
// สเตตัสของผู้เล่น — ข้อความสั้น ๆ ที่เขียนเองได้ โผล่ในหน้าโปรไฟล์
//
// ── ทำไมจำกัดที่ 100 ตัวอักษร ไม่ใช่ 100 บรรทัด ──
// 100 บรรทัดคือราวห้าพันตัวอักษร ยาวกว่าที่กรอบในเกมจะโชว์ได้หลายเท่า
// และยาวกว่าที่ใครจะอ่านจบในจังหวะที่เปิดหน้าโปรไฟล์ดูแวบเดียว
//
// สเตตัสทำหน้าที่เดียวคือ "ประโยคที่ติดอยู่ใต้ชื่อ" คนอ่านต้องกวาดตาทีเดียวจบ
// ถ้ายาวกว่านี้มันจะกลายเป็นบันทึกประจำวัน ซึ่งเป็นของคนละอย่างและต้องการ
// หน้าจอคนละแบบ (เลื่อนได้ มีหัวข้อ มีวันที่)
//
// ตัวเลขทั้งสองตัวอยู่ตรงนี้ที่เดียว อยากให้ยาวขึ้นก็แก้บรรทัดเดียวจบ
// ทั้งกล่องพิมพ์ ตัวนับ และการตัดข้อความจะตามไปเอง
//
// ── เก็บในเครื่องอย่างเดียว ──
// ชั้นซิงก์จับคู่คีย์ pref กับคอลัมน์ในฐานข้อมูลแบบระบุชื่อทีละตัว (ดู net/sync.js)
// ตัวนี้ไม่อยู่ในรายการ สเตตัสจึงอยู่กับเครื่องนี้ ไม่ตามไปเครื่องอื่น
// ยังไม่มีใครเห็นสเตตัสของคนอื่นได้อยู่แล้ว จึงยังไม่คุ้มที่จะย้ายสคีมา
// ─────────────────────────────────────────────────────────────
import { loadPref, savePref } from './storage.js';

const KEY = 'status';

/**
 * กติกาความยาวสเตตัส (ผู้ใช้ 12 ธ.ค.: เดิมนับเป็น "คำ" — ตัวเลข/ตัวอักษรติดกันยาว ๆ นับเป็นคำเดียว + กด Enter ขึ้นบรรทัดใหม่ได้ไม่จำกัดระหว่างพิมพ์
 * ข้อความเลยล้นลูกโป่งความคิด) → นับเป็นตัวอักษร (สระ/วรรณยุกต์นับด้วย เหมือนชื่อ) ไม่เกิน 40 · ไม่เกิน 3 บรรทัด · กันตั้งแต่ตอนพิมพ์
 * STATUS_WORDS เก็บไว้เป็นเพดานสำรอง (สเตตัสเก่าที่บันทึกไว้)
 */
export const STATUS_WORDS = 20;
export const STATUS_MAX = 40;
export const STATUS_LINES = 3;
/** จำนวนตัวอักษร (ไม่นับการขึ้นบรรทัด) */
export const statusChars = (text) => Array.from(String(text || '').replace(/\r?\n/g, '')).length;
/** ตัดให้เหลือไม่เกิน 3 บรรทัด + ไม่เกิน 40 ตัวอักษร (ไม่นับการขึ้นบรรทัด) — ไม่ตัดบรรทัดว่างท้าย เพิ่งกด Enter จะได้ขึ้นบรรทัดใหม่ได้ */
export function limitStatusTyping(raw) {
  const text = String(raw || '').replace(/\r\n?/g, '\n').split('\n').slice(0, STATUS_LINES).join('\n');
  let n = 0, out = '';
  for (const ch of text) { if (ch !== '\n') { if (n >= STATUS_MAX) break; n++; } out += ch; }
  return out;
}

// ── นับคำภาษาไทย ──
// ไทยไม่เว้นวรรคระหว่างคำ นับช่องว่างไม่ได้ ใช้ตัวตัดคำของเบราว์เซอร์ (Intl.Segmenter)
// ซึ่งรู้จักพจนานุกรมไทย — เครื่องเก่าที่ไม่มีตัวนี้ถอยไปนับตามช่องว่าง
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter
  ? new Intl.Segmenter('th', { granularity: 'word' })
  : null;

/** ตำแหน่งสิ้นสุดของแต่ละคำ (นับเฉพาะส่วนที่เป็นคำจริง ไม่นับช่องว่าง/เครื่องหมาย) */
function wordEnds(text) {
  const ends = [];
  if (segmenter) {
    for (const seg of segmenter.segment(text)) {
      if (seg.isWordLike) ends.push(seg.index + seg.segment.length);
    }
  } else {
    const re = /\S+/g;
    let m;
    while ((m = re.exec(text))) ends.push(m.index + m[0].length);
  }
  return ends;
}

export function statusWords(text) {
  return wordEnds(typeof text === 'string' ? text : '').length;
}

/**
 * ตัดข้อความให้อยู่ในกติกา — เรียกทั้งตอนบันทึกและตอนอ่านกลับ
 *
 * ── ทำไมนับด้วย Array.from ไม่ใช่ .length ──
 * อีโมจิหนึ่งตัวยาวสองหน่วยใน .length การตัดด้วย slice ตรง ๆ จึงตัดกลางอีโมจิได้
 * แล้วเหลือครึ่งตัวที่แสดงผลไม่ออกค้างไว้ Array.from ตัดตามจุดโค้ด
 * ซึ่งไม่แยกคู่แทนออกจากกัน
 */
export function cleanStatus(raw) {
  if (typeof raw !== 'string') return '';
  const lines = raw
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''))
    .slice(0, STATUS_LINES);
  // ตัดบรรทัดว่างหัวท้ายทิ้ง แต่เก็บบรรทัดว่างที่อยู่ตรงกลางไว้ตามที่พิมพ์
  while (lines.length && !lines[0].trim()) lines.shift();
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  let text = lines.join('\n');
  // เกิน 20 คำ = ตัดตรงท้ายคำที่ 20 พอดี (ไม่ตัดกลางคำ)
  const ends = wordEnds(text);
  if (ends.length > STATUS_WORDS) text = text.slice(0, ends[STATUS_WORDS - 1]).replace(/\s+$/, '');
  return limitStatusTyping(text);
}

export function loadStatus() {
  return cleanStatus(loadPref(KEY, ''));
}

/** คืนข้อความที่บันทึกจริง ซึ่งอาจสั้นกว่าที่ส่งเข้ามาถ้ายาวเกินกติกา */
export function saveStatus(text) {
  const out = cleanStatus(text);
  savePref(KEY, out);
  return out;
}
