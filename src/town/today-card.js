// src/town/today-card.js
// ─────────────────────────────────────────────────────────────
// การ์ด "วันนี้ของน้อง" (ผู้ใช้ตกลง 3 ธ.ค. · ทำ 4 ธ.ค. 2026) — ตอบคำถาม "วันนี้เหลืออะไรที่ยังไม่ทำ"
//
//   น้องมาศน้อย   LV 3 ━━━━━░░░ เหลือ 2 วันจะโต
//   ♥ ผูกพัน 62/100   พอใจ   (ไม่โชว์ดาว x/y วัน — เดาแรงค์ได้ · ผู้ใช้ 4 ธ.ค.)
//   วันนี้  ข้าว ●○  น้ำ ●●  เล่น ●  อาบน้ำ ○  นอน ○  ลูบหัว ●●○   โบนัส ○
//   เหลือ: ข้าว 1 มื้อ · อาบน้ำ · เข้านอน · ลูบหัว 1
//
// เปิดได้สองทาง
//   1. แตะ (ลูบ) น้องในห้องเลี้ยง → การ์ดเล็กลอยบนจอ ไม่หยุดเกม หายเองใน ~4.5 วิ (peekToday)
//   2. สมุดลูกแมว หน้าน้อง — ผู้ใช้ 4 ธ.ค.: เลิกหลอด % แล้ววางรายการวันนี้ลงในกล่องครีมเลย (album.js ใช้ todayParts + mountPotion)
//      การ์ดเต็ม openToday ยังเก็บไว้ (ตอนนี้ไม่มีที่เรียกแล้ว)
// วงมีติ๊กถูก = ทำแล้ว (ผู้ใช้ 4 ธ.ค.) · วงว่าง = ยัง · นับตามกฎใน cats.js (DAY_GOALS — นับเฉพาะตอนน้องต้องการจริง)
// แรงค์เป็นความลับลุ้นตอนโต → โชว์แค่ "ความพอใจของน้อง" แบบคลุม ๆ จากสัดส่วนวันที่ได้ดาว
// ─────────────────────────────────────────────────────────────
import { dayChecklist, daysToGrow, starInfo, expInfo, levelOf, nameOf, catById, potionBlock, usePotion, POTION_DAYS, AFF_MAX, GROWN_LV, LV_EXP } from '../cats.js';
import { wallet, useItem } from './wallet.js';
import { drawChibi } from '../render/chibi.js';
import { kitLook } from './home-cats.js';
import { IC } from './care-icons.js';

const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z" fill="#FFD43B" stroke="#E0A000" stroke-width="1.2" stroke-linejoin="round"/></svg>';

/** ช่องในรายการ: ชื่อสั้นบนการ์ด · ไอคอน · คำในบรรทัด "เหลือ" (n = จำนวนที่ขาด) */
const ROW = {
  feed: { label: 'ข้าว', ic: 'bowl', left: (n, g) => (g > 1 ? `ข้าว ${n} มื้อ` : 'ข้าว') },
  drink: { label: 'น้ำ', ic: 'drop', left: (n, g) => (g > 1 ? `น้ำ ${n} ครั้ง` : 'น้ำ') },
  play: { label: 'เล่น', ic: 'yarn', left: () => 'เล่นด้วย' },
  bathe: { label: 'อาบน้ำ', ic: 'bubble', left: () => 'อาบ⁠น้ำ' },
  sleep: { label: 'นอน', ic: 'moon', left: () => 'เข้านอน' },
  pet: { label: 'ลูบหัว', ic: 'paw', left: (n, g) => (g > 1 ? `ลูบหัว ${n}` : 'ลูบหัว') },
  game: { label: 'โบนัส', ic: 'game', left: () => 'มินิเกม' },
};

/** ความพอใจของน้อง (คลุม ๆ ไม่เฉลยแรงค์) — สัดส่วนวันที่ได้ดาว จากวันที่จบไปแล้ว (วันนี้ยังไม่จบ = ไม่นับถ้ายังไม่ครบ) */
export function moodOfStars(cat, chk) {
  const { stars, days } = starInfo(cat);
  const ended = days - 1 + (chk.done ? 1 : 0);
  if (ended < 1) return { txt: 'เพิ่งมาอยู่ด้วยกัน', cls: 'new' };
  const r = stars / ended;
  if (r >= 0.85) return { txt: 'มีความสุขมาก', cls: 'great' };
  if (r >= 0.6) return { txt: 'พอใจ', cls: 'good' };
  if (r >= 0.35) return { txt: 'เฉย ๆ', cls: 'ok' };
  return { txt: 'อยากให้มาหาบ่อย ๆ', cls: 'low' };
}

/** วงทำแล้ว = วงกลมมีติ๊กถูกขาว (ผู้ใช้ 4 ธ.ค.) */
const CHECK = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3.1 6.3 5.2 8.4 9 4.2" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export { STAR };
/**
 * ส่วนประกอบรายการวันนี้ (การ์ดลอย + สมุดลูกแมวใช้ร่วมกัน) — cat = น้องจริงจาก cats.js (น้องตัวอย่าง ?kits ก็ได้: ค่าที่ไม่มีถือเป็นศูนย์)
 * → { lv, xp, grown, chk, stars, days, mood, aff, grow, rows (li ทั้ง 7 ช่อง), left (บรรทัด "เหลือ") }
 */
export function todayParts(cat) {
  const c = { ...cat, exp: Number(cat.exp) || (cat.demoLv ? LV_EXP[cat.demoLv] + 45 : 0), state: cat.state || 'room' };
  const lv = levelOf(c), xp = expInfo(c), grown = c.state === 'grown' || lv >= GROWN_LV;
  const chk = dayChecklist(c);
  const { stars, days } = starInfo(c);
  const mood = moodOfStars(c, chk);
  const aff = Math.round(Number(c.aff) || 0);
  const grow = grown ? 'โตเต็มวัยแล้ว' : `เหลือ ${daysToGrow(c)} วันจะโต`;
  const dots = (r) => Array.from({ length: r.goal }, (_, i) => (i < r.done ? `<i class="on">${CHECK}</i>` : '<i></i>')).join('');
  const rows = chk.rows.map((r) => `<li class="${r.bonus ? 'bonus ' : ''}${r.done >= r.goal ? 'full' : ''}" aria-label="${ROW[r.key].label} ทำแล้ว ${r.done} จาก ${r.goal}"><span class="ic">${IC[ROW[r.key].ic]}</span><b>${ROW[r.key].label}</b><span class="dots">${dots(r)}</span></li>`).join('');
  const left = grown ? '<p class="td-left done">น้องโตแล้ว ไม่ต้องทำรายการประจำวันแล้วนะ</p>'
    : chk.done ? `<p class="td-left done">${STAR}<span>วันนี้ดูแลครบแล้ว!</span> <span>พรุ่งนี้มาเลี้ยงกันต่อนะ</span></p>`
      : `<p class="td-left"><b>เหลือ:</b> ${chk.left.map((x) => `<span>${ROW[x.key].left(x.n, chk.rows.find((r) => r.key === x.key).goal)}</span>`).join(' · ')}</p>`;
  return { lv, xp, grown, chk, stars, days, mood, aff, grow, rows, left };
}

/** เนื้อการ์ด (HTML) */
function cardHTML(cat) {
  const { lv, xp, grown, mood, aff, grow, rows, left } = todayParts(cat);
  return `
    <div class="td-top">
      <canvas class="td-face" aria-hidden="true"></canvas>
      <div class="td-id">
        <b class="td-name"></b>
        <div class="td-lv"><em>LV.${lv}</em><i class="td-bar"><i style="width:${(grown ? 100 : Math.max(0, Math.min(1, xp.ratio)) * 100).toFixed(1)}%"></i></i><small>${grow}</small></div>
      </div>
    </div>
    <div class="td-chips">
      <span class="td-chip aff"><span class="ic">${IC.heart}</span>ผูกพัน <b>${aff}/${AFF_MAX}</b></span>
      <span class="td-chip mood ${mood.cls}">${mood.txt}</span>
    </div>
    ${grown ? '' : `<div class="td-today"><h4>วันนี้</h4><ul>${rows}</ul></div>`}
    ${left}`;
}

function drawFace(cv, cat) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
  const g = cv.getContext('2d');
  const s = (cv.width * 1.08) / 320;
  drawChibi(g, cv.width / 2, cv.height * 0.5 + 250 * s, s, { view: 'front', look: kitLook(cat), t: 40, act: 'idle' });
}

function fill(box, cat) {
  box.innerHTML = cardHTML(cat);
  box.querySelector('.td-name').textContent = nameOf(cat);
  drawFace(box.querySelector('.td-face'), cat);
}

// ── 1. การ์ดเล็กลอย (แตะน้องในห้องเลี้ยง) ──
let peek = null, peekT = 0, peekId = null;
/** โชว์การ์ดของน้องตัวนี้บนจอสักพัก (แตะซ้ำ = อัปเดต + นับเวลาใหม่) · ไม่หยุดเกม แตะทะลุได้ */
export function peekToday(cat) {
  if (!cat) return;
  if (!peek) {
    peek = document.createElement('div');
    peek.className = 'td-card td-peek';
    peek.setAttribute('role', 'status');
    peek.setAttribute('aria-live', 'polite');
    document.body.appendChild(peek);
  }
  const fresh = peekId !== cat.id || !peek.classList.contains('on');
  peekId = cat.id;
  fill(peek, cat);
  if (fresh) { peek.classList.remove('on'); void peek.offsetWidth; }
  peek.classList.add('on');
  clearTimeout(peekT);
  peekT = setTimeout(hidePeek, 4500);
}
export function hidePeek() {
  clearTimeout(peekT);
  peek?.classList.remove('on');
  peekId = null;
}

// ── 2. การ์ดเต็ม (ปุ่มในสมุดลูกแมว) ──
// ใต้การ์ด: ยาเร่งโต (ผู้ใช้ตกลง 3 ธ.ค.) — มีขวดในกระเป๋าห้อง + น้องยังไม่เคยใช้ = ปุ่มทอง "ใช้ยาเร่งโต"
//   แตะ = แถวยืนยัน (ใช้เลย / ยกเลิก) → หักขวด (wallet.useItem — โหมดเซิร์ฟเวอร์ให้ฐานข้อมูลหัก) → โตขึ้นทันที POTION_DAYS วัน
let ov = null;
const POTION_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.2 2.8h5.6v2.4h-1v3.2l4.4 6.6a4.4 4.4 0 0 1-3.7 6.8H9.5a4.4 4.4 0 0 1-3.7-6.8l4.4-6.6V5.2h-1Z" fill="#E9DDFF" stroke="#7A4FC9" stroke-width="1.2" stroke-linejoin="round"/><path d="M7.4 14.6h9.2l1 1.6a3 3 0 0 1-2.5 4.4H8.9a3 3 0 0 1-2.5-4.4Z" fill="#7FE0B6"/><circle cx="10.4" cy="17" r=".9" fill="#fff"/><circle cx="13.6" cy="16.2" r=".6" fill="#fff"/></svg>';
function paintPotion(box, confirm = false, msg = '') {
  const { cat: cur } = box._pot;
  const compact = box.classList.contains('compact');
  if (msg) { box.innerHTML = `<p class="td-pot-note done">${POTION_ICO}<span></span></p>`; box.querySelector('span').textContent = msg; return; }
  const c = cur && (catById(cur.id) || cur);
  const have = Number(wallet().bag?.grow) || 0;
  const block = c && !c.demo ? potionBlock(c) : 'ตัวอย่าง';
  if (!c || block === 'น้องโตแล้ว' || block === 'ตัวอย่าง') { box.innerHTML = ''; return; }
  if (block) { box.innerHTML = `<p class="td-pot-note">${POTION_ICO}<span>${compact ? 'ใช้ยาเร่งโตแล้ว' : block}</span></p>`; return; }
  if (!have) { box.innerHTML = compact ? '' : `<p class="td-pot-note">${POTION_ICO}<span>ยาเร่งโต: โตขึ้นทันที ${POTION_DAYS} วัน</span> <span>ซื้อได้ที่ร้านยา & ดูแล</span></p>`; return; }
  if (compact) {
    box.innerHTML = confirm
      ? `<div class="td-pot-row"><span class="td-pot-q">ใช้ยาเร่งโต?<span class="long"> โตขึ้นทันที ${POTION_DAYS} วัน</span></span><button type="button" class="td-btn ghost" data-pot="no">ยกเลิก</button><button type="button" class="td-btn mint" data-pot="go">ใช้เลย</button></div>`
      : `<button type="button" class="td-btn gold" data-pot="ask" aria-label="ใช้ยาเร่งโต มี ${have} ขวด">${POTION_ICO}ยาเร่งโต <small>×${have}</small></button>`;
    return;
  }
  box.innerHTML = confirm
    ? `<p class="td-pot-ask"><span>ใช้ยาเร่งโตกับ<b></b>?</span> <span>โตขึ้นทันที ${POTION_DAYS} วัน · ตัวละ 1 ขวด</span></p>
       <div class="td-pot-row"><button type="button" class="td-btn ghost" data-pot="no">ยกเลิก</button><button type="button" class="td-btn mint" data-pot="go">ใช้เลย</button></div>`
    : `<button type="button" class="td-btn gold" data-pot="ask">${POTION_ICO}ใช้ยาเร่งโต <small>มี ${have} ขวด</small></button>`;
  const nm = box.querySelector('.td-pot-ask b');
  if (nm) nm.textContent = nameOf(c);
}
async function potionClick(e) {
  const box = e.currentTarget, { cat: cur, hk } = box._pot;
  const b = e.target.closest('[data-pot]');
  if (!b || b.disabled) return;
  hk.sfx?.();
  if (b.dataset.pot === 'ask') return paintPotion(box, true);
  if (b.dataset.pot === 'no') return paintPotion(box, false);
  const c = catById(cur?.id);
  if (!c || potionBlock(c)) return paintPotion(box, false);
  b.disabled = true; b.textContent = 'กำลังใช้…';
  const r = await useItem('grow');
  if (!r.ok) return paintPotion(box, false, 'ใช้ไม่สำเร็จ · ' + r.msg);
  const res = usePotion(c.id);
  hk.onPotion?.(c.id, res);   // ผู้เรียกวาดหน้าใหม่ (สมุดวาดกล่องนี้ใหม่ด้วย) แล้วค่อยขึ้นข้อความผลทับ
  // ผลขึ้นในกล่องเลย (ป้ายแจ้งเตือนของเมืองอยู่ใต้หน้าต่างที่ซ้อนอยู่ มองไม่เห็น)
  const compact = box.classList.contains('compact');
  paintPotion(box, false, res?.grew ? (compact ? 'โตเต็มวัยแล้ว!' : `ใช้ยาเร่งโตแล้ว! ${nameOf(c)}โตเต็มวัยแล้ว`)
    : compact ? `ใช้แล้ว! เหลือ ${res?.days ?? '-'} วันจะโต` : `ใช้ยาเร่งโตแล้ว! ${nameOf(c)}เหลือ ${res?.days ?? '-'} วันจะโต`);
}
/** วางส่วนยาเร่งโตลงกล่อง box (คลาส compact = แบบย่อในสมุด) · hooks: { sfx(), onPotion(catId, res) } */
export function mountPotion(box, cat, hooks = {}) {
  box._pot = { cat, hk: hooks };
  if (!box._potOn) { box.addEventListener('click', potionClick); box._potOn = true; }
  paintPotion(box, false);
}
/** การ์ดเต็มเปิดอยู่ไหม (สมุดใช้กัน Esc ปิดสมุดทั้งเล่มตอนการ์ดเปิดอยู่) */
export const todayOpen = () => !!ov && !ov.classList.contains('hidden');
/** เปิดการ์ดเต็มทับหน้าจอ (มีปุ่มปิด · แตะพื้นหลัง/Esc = ปิด) · hooks: { toast(msg), onPotion(catId, res) } */
export function openToday(cat, sfx, hooks = {}) {
  if (!cat) return;
  hidePeek();
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'ov hidden td-ov';
    ov.innerHTML = `<div class="td-card td-full" role="dialog" aria-modal="true" aria-label="วันนี้ของน้อง">
      <h3 class="td-title">วันนี้ของน้อง</h3>
      <button type="button" class="xbtn td-x" aria-label="ปิด">${CLOSE}</button>
      <div class="td-body"></div><div class="td-pot"></div></div>`;
    document.body.appendChild(ov);
    const close = () => { sfx?.(); ov.classList.add('hidden'); };
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); });
    ov.querySelector('.td-x').addEventListener('click', close);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && !ov.classList.contains('hidden')) { e.stopImmediatePropagation(); close(); }
    }, true);
  }
  ov.classList.remove('hidden');
  fill(ov.querySelector('.td-body'), cat);
  mountPotion(ov.querySelector('.td-pot'), cat, { ...hooks, sfx, onPotion: (id, res) => { fill(ov.querySelector('.td-body'), catById(id)); hooks.onPotion?.(id, res); } });
}
