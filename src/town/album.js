// src/town/album.js
// ─────────────────────────────────────────────────────────────
// สมุด "ลูกแมวของฉัน" — กดสมุดซ้ายบนในห้องน้องเหมียว (ผู้ใช้ 3 ธ.ค. 2026 ส่งแบบ public/หน้าลูกแมวของฉัน1-2.png)
//
// หน้าตา: สมุดห่วงสีชมพู (ห่วง 6 อันซ้าย) หน้ากระดาษขาว · หัวข้อ + หัวใจ + เส้นหยัก · แถบคั่นขวา 3 สี = 3 หน้า
//   ฟ้า   "ลูกแมวของฉัน" — ปุ่มสลับ [หน้าแมว] ดูทีละตัว / [สี่ช่อง] ดูการ์ดรวม
//         ทีละตัว: น้องนั่งบนเบาะ (ขยับหายใจ/กะพริบตา) · ลูกศรเหลืองเปลี่ยนตัว · ป้ายชื่อ + ดินสอแก้ชื่อ
//                  แบบใหม่ (ผู้ใช้ 4 ธ.ค. 2026 · public/สมุดเเมวเด็กใหม่1.png): ฟองความคิด = ความพอใจ · "♂ สายพันธุ์" เหนือป้ายชื่อ
//                  กล่องครีมล่าง = "วันนี้เหลือทำอะไรบ้าง?" + เหลือกี่วันจะโต · แท่งงาน 6 แท่ง (8 ภารกิจ · กล่องติ๊กตามจำนวน · ครบ = เขียว)
//                                  เส้นคั่น · ความผูกพัน + ยาเร่งโต + ปุ่มขยาย → การ์ดใหญ่ (สมุดเเมวเด็กใหม่2.png)
//                  (ผู้ใช้ 4 ธ.ค. 2026: เลิกโชว์หลอด % ความต้องการ — สิ่งที่น้องอยากได้ตอนนี้ดูจากฟองเหนือหัวในห้องแทน)
//                  (ผู้ใช้ 4 ธ.ค. 2026: เอาหลอด EXP ตั้งขวาออก — เหลือป้าย LV เล็กในแถวแท็ก · กล่องครีมกว้างเต็มแถว)
//         การ์ดรวม: การ์ดชมพู 3 ใบต่อแถว แตะ = ไปดูตัวนั้นทีละตัว
//   เหลือง "สมุดจดการเลี้ยง" — นับการดูแลแต่ละแบบ (cats.js careLogOf · ใช้ถ่วงสุ่มพรติดตัวตอนโต) + ความผูกพัน + อยู่ด้วยกันกี่วัน
//   ชมพู   เรื่องราว "เรื่องเดียว" (ผู้ใช้ 4 ธ.ค. 2026 เลิก 5 ตอน/เลเวล) — ลูกแมว = "จุดเริ่มต้นเรื่องราว" · โตแล้ว = "เรื่องราวของน้อง"
//          รูปตามสายพันธุ์ (ไม่มีรูป = วาดน้องบนเบาะ) + วันแรกที่พบ + เนื้อเรื่อง + อยู่ด้วยกันกี่วัน (src/cat-tale.js)
// ใครอยู่ในสมุด: น้องทุกตัวของเรา (กำลังเลี้ยง → โตแล้ว) · ทดสอบไม่มีน้อง: ?kits=5 = น้องตัวอย่าง (ไม่บันทึก)
// ─────────────────────────────────────────────────────────────
import { CAT_NAME_MAX, allCats, levelOf, heartsOf, careLogOf, nameOf, renameCat, LV_EXP, GROWN_LV, BREED_SEX, ACTIONS, NEEDS, needNow } from '../cats.js';
import { drawChibi } from '../render/chibi.js';
import { kitLook } from './home-cats.js';
import { SKINS } from '../skins.js';
import { now, dayKey } from '../clock.js';
import { TALE_PIC, taleTitle, taleParts, thDateShort } from '../cat-tale.js';

const INK = '#7E2477';
const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CUSHION = `<svg class="al-cushion" viewBox="0 0 200 90" aria-hidden="true">
  <path d="M10 44c-6-4-6-10 2-10 6 0 10 4 12 8M190 44c6-4 6-10-2-10-6 0-10 4-12 8" fill="#FFD3DE" stroke="#F7AFC4" stroke-width="2"/>
  <ellipse cx="100" cy="52" rx="86" ry="32" fill="#BFE0D2"/>
  <ellipse cx="100" cy="44" rx="80" ry="26" fill="#D3EDE2"/>
  <ellipse cx="100" cy="42" rx="56" ry="17" fill="#FFC9D6"/>
  <ellipse cx="100" cy="40" rx="44" ry="11" fill="#FFDCE5"/>
  <path d="M34 34c8-6 18-8 26-8M140 26c10 0 20 2 26 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  <path d="M94 80l6-6 6 6-6 6Z" fill="#FFC9D6"/>
</svg>`;
/** ปุ่มขยาย (มุมกล่องครีม) — ลูกศรสี่มุม */
const EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M4 4l5.4 5.4M20 4l-5.4 5.4M20 20l-5.4-5.4M4 20l5.4-5.4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** ติ๊กถูกในกล่องงาน */
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.4 12.6 10 17.2 19.6 6.4" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** แท่งงานประจำวัน: ไอคอน + ชื่อเต็ม (แถบเหลืองในการ์ดใหญ่) — ลำดับตาม DAY_GOALS ใน cats.js */
const COL = {
  feed: ['bowl', 'กินข้าว'], drink: ['drop', 'กินน้ำ'], play: ['yarn', 'เล่น'], bathe: ['bubble', 'อาบน้ำ'],
  sleep: ['moon', 'นอน'], game: ['game', 'มินิเกม'], pet: ['paw', 'ลูบหัว'],
};
/** แท่งงาน (li) จากรายการวันนี้ — กล่องติ๊กเรียงจากล่างขึ้นบน (ทำแล้วติ๊กจากล่าง) · ครบ = แท่งเขียว */
/** คำอธิบายแท่งงาน (แตะแท่ง = ป๊อปอัปเล็ก · ผู้ใช้ 5 ธ.ค. 2026) — want = นับเฉพาะตอนน้องอยากได้ (cats.js care) */
const TIP = {
  feed: ['เทข้าวใส่ชามให้น้องกิน', true], drink: ['เติมน้ำสะอาดให้น้อง', true], play: ['เล่นของเล่นกับน้อง', true],
  bathe: ['อาบน้ำให้น้องตัวหอม', true], sleep: ['พาน้องเข้านอน', true], game: ['เล่นมินิเกมด้วยกันกับน้อง', false],
  pet: ['ลูบหัวน้อง', false],
};
/**
 * เวลารอก่อนงานนี้นับได้อีก (ผู้ใช้ 5 ธ.ค. 2026: หลอดโหลด + เวลาคูลดาวน์กลางบล็อกไอคอน)
 *   งานดูแลนับเฉพาะตอนน้องอยากได้ (ความต้องการต่ำกว่า ACTIONS.below — cats.js care) → รอให้ค่าลดลงถึงเกณฑ์
 *   → { ms, p } (p = ความคืบหน้า 0..1 นับจากเพิ่งเติมเต็ม) · ไม่ต้องรอ = null · มินิเกมไม่มีรอ
 */
function coolOf(cat, key) {
  const a = ACTIONS[key];
  if (!a || !cat?.need?.[a.need]) return null;
  const v = needNow(cat, a.need);
  if (v < a.below) return null;
  const rate = NEEDS[a.need].perHour * (a.need === 'clean' && cat.cleanSlow ? 0.5 : 1);
  return { ms: ((v - a.below) / rate) * 3600e3, p: Math.max(0, Math.min(1, 1 - (v - a.below) / (100 - a.below))) };
}
/** เวลารอ: แบบสั้นบนบล็อก (15 นาที / 1:40 ชม.) · แบบยาวในป๊อปอัป (1 ชม. 40 นาที) */
const fmtCool = (ms) => {
  const m = Math.ceil(ms / 60e3);
  return m < 60 ? `${m}<small>นาที</small>` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}<small>ชม.</small>`;   // บรรทัดเดียว ตัวเลข + หน่วย อ่านปุ๊บเข้าใจ (ผู้ใช้ 5 ธ.ค.)
};
const fmtCoolLong = (ms) => {
  const m = Math.ceil(ms / 60e3), h = Math.floor(m / 60);
  return (h ? h + ' ชม. ' : '') + (m % 60 ? (m % 60) + ' นาที' : '');
};
function colsHTML(chk, cat) {
  return chk.rows.filter((r) => !r.bonus && COL[r.key]).map((r) => {
    const cd = r.done < r.goal ? coolOf(cat, r.key) : null;
    const cool = cd ? `<span class="cd" data-k="${r.key}"><i style="height:${((1 - cd.p) * 100).toFixed(1)}%"></i><b>${fmtCool(cd.ms)}</b></span>` : '';
    const box = Array.from({ length: r.goal }, (_, i) => `<i class="${i < r.done ? 'on' : ''}">${i < r.done ? TICK : ''}</i>`).join('');
    return `<li class="${r.done >= r.goal ? 'full' : ''}${cd ? ' cool' : ''}" role="button" tabindex="0" data-k="${r.key}" data-done="${r.done}" data-goal="${r.goal}" aria-label="${COL[r.key][1]} ทำแล้ว ${r.done} จาก ${r.goal}"><span class="bx">${box}</span><span class="ic">${IC[COL[r.key][0]]}${cool}</span></li>`;
  }).join('');
}
const heartsHTML = (h) => `<button type="button" class="al-info" aria-label="ความผูกพันคืออะไร">!</button><b>ความผูกพัน</b><span class="hearts" aria-label="หัวใจ ${h} จาก 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < h ? 'on' : ''}">${IC.heart}</i>`).join('')}</span>`;

import { IC } from './care-icons.js';
import { todayParts, mountPotion } from './today-card.js';   // รายการวันนี้ + ยาเร่งโต (ใช้ร่วมกับการ์ดลอยตอนแตะน้อง)

const CARE_UI = [
  ['feed', 'ป้อนข้าว', 'bowl'], ['drink', 'ให้น้ำ', 'drop'], ['play', 'เล่นด้วยกัน', 'yarn'], ['game', 'มินิเกม', 'game'],
  ['bathe', 'อาบน้ำ', 'bubble'], ['sleep', 'พาเข้านอน', 'moon'],   // ลูบหัวเอาออก (ผู้ใช้ 5 ธ.ค. 2026 — ไม่ใช่งานของวันแล้ว)
];
// สมุดลูกแมว = เฉพาะน้องที่ยังเลี้ยงอยู่ในห้อง (ผู้ใช้ 5 ธ.ค. 2026: ตัวที่โตแล้วไม่ต้องโชว์ — ดูได้ที่คลังน้องหน้าแรก)
const STATE_ORDER = { room: 0 };
const breedName = (id) => SKINS.find((s) => s.id === id)?.name || 'น้องแมว';
const fmtDate = (ms) => new Date(ms).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

let ov = null, book = null, bigEl = null, hooks = {}, getKits = () => null;
let list = [], idx = 0, tab = 'cat', view = 'one', raf = 0, tick = 0;
const $ = (sel) => book.querySelector(sel);

/** น้องตัวอย่าง (?kits=5 ไม่มีน้องจริง) — ค่าสุ่มคงที่ต่อตัว ไม่บันทึก */
function demoCat(c, i) {
  const t = now(), lv = c.demoLv || 1;
  const seed = (n) => ((i + 1) * 37 + n * 13) % 100;
  const need = {};
  ['food', 'water', 'sleep', 'clean', 'fun'].forEach((k, n) => { need[k] = [25 + seed(n) * 0.75, t]; });
  return {
    id: c.id, breed: c.breed, name: c.name, sex: BREED_SEX[c.breed] || (i % 2 ? 'f' : 'm'), demo: true,
    exp: LV_EXP[lv] + 45, aff: 20 + seed(9) * 0.7, need, state: lv >= GROWN_LV ? 'grown' : 'room',
    foundAt: t - (lv + i) * 86400e3, where: { stageName: 'สวนหลังบ้าน' }, from: i === 2 ? 'เพื่อนบ้าน' : null,
    log: { feed: 6 + seed(1) % 9, drink: 5 + seed(2) % 8, play: 2 + seed(3) % 6, game: seed(4) % 4, bathe: 1 + seed(5) % 3, sleep: 2 + seed(6) % 4, pet: 4 + seed(7) % 12 },
  };
}
function loadList() {
  let L = [];
  try { L = allCats().filter((c) => c.state in STATE_ORDER); } catch { L = []; }
  if (!L.length) {
    const kits = getKits() || [];
    if (kits.length && kits[0].cat?.demoLv) L = kits.map((k, i) => demoCat(k.cat, i));
  }
  L = L.filter((c) => levelOf(c) < GROWN_LV || c.demo);   // ถึงเลเวลโตแล้ว (รอพิธี) ก็ไม่โชว์
  L.sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state] || (a.foundAt || 0) - (b.foundAt || 0));
  return L;
}

// ── วาดน้อง (น้องจิบิตัวเดียวกับในห้อง) ──
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return [w, h];
}
/** ทั้งตัวนั่ง (หน้าทีละตัว) — ขนาดชีทน้อง ~314×357 ที่ s=1 เท้าอยู่ที่ y */
function drawWhole(cv, cat, t) {
  const [w, h] = fitCanvas(cv);
  const g = cv.getContext('2d');
  g.clearRect(0, 0, w, h);
  const s = (h * 0.97) / 360;
  drawChibi(g, w / 2, h * 0.97, s, { view: 'sit', look: kitLook(cat), t, act: 'idle' });
}
/** ครึ่งบน (การ์ด / หน้าก้นหลอด) — หัวเต็มกรอบ */
function drawHead(cv, cat, k = 1, fixed = false) {
  const [w, h] = fixed ? [cv.width, cv.height] : fitCanvas(cv);
  const g = cv.getContext('2d');
  g.clearRect(0, 0, w, h);
  const s = (w * 0.98 * k) / 320;
  drawChibi(g, w / 2, h * 0.5 + 250 * s, s, { view: 'front', look: kitLook(cat), t: 40, act: 'idle' });
}

// ── โครงสมุด ──
function build() {
  ov = document.createElement('div');
  ov.className = 'ov hidden album-ov';
  ov.id = 'albumOv';
  ov.innerHTML = `
  <div class="album" role="dialog" aria-modal="true" aria-labelledby="alTitle">
    <div class="al-tabs" role="tablist" aria-label="หน้าในสมุด">
      <button type="button" class="al-tab t-cat" role="tab" data-tab="cat" title="ลูกแมวของฉัน" aria-label="ลูกแมวของฉัน">${IC.tabCat}</button>
      <button type="button" class="al-tab t-care" role="tab" data-tab="care" title="สมุดจดการเลี้ยง" aria-label="สมุดจดการเลี้ยง">${IC.tabCare}</button>
      <button type="button" class="al-tab t-story" role="tab" data-tab="story" title="เรื่องราวของน้อง" aria-label="เรื่องราวของน้อง">${IC.tabStory}</button>
    </div>
    <div class="al-frame">
      ${Array.from({ length: 6 }, (_, i) => `<i class="al-ring" style="--i:${i}"></i>`).join('')}
      <div class="al-page">
        <div class="al-head">
          <h2 id="alTitle">ลูกแมวของฉัน</h2>
          <svg class="al-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20C5.6 15.8 3 12.4 3 9.2a4.4 4.4 0 0 1 9-1.4 4.4 4.4 0 0 1 9 1.4C21 12.4 18.4 15.8 12 20Z" fill="none" stroke="#FFC0D6" stroke-width="1.6" stroke-linejoin="round"/></svg>
        </div>
        <svg class="al-wave" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 7c8-7 16-7 24 0s16 7 24 0 16-7 24 0 16 7 24 0 16-7 24 0 16 7 24 0 16-7 24 0 16 7 24 0" fill="none" stroke="#F49BC6" stroke-width="3" stroke-linecap="round"/></svg>
        <div class="al-switch" role="group" aria-label="รูปแบบการดู">
          <button type="button" data-view="one" aria-label="ดูทีละตัว">${IC.catface}</button>
          <button type="button" data-view="grid" aria-label="ดูการ์ดรวม">${IC.grid}</button>
        </div>
        <div class="al-pick">
          <button type="button" class="al-mini-prev" aria-label="น้องตัวก่อนหน้า"><svg viewBox="0 0 24 24"><path d="M15.4 4.4 6.6 12l8.8 7.6Z" fill="#FFD43B" stroke="#E0A800" stroke-width="1.4" stroke-linejoin="round"/></svg></button>
          <canvas class="al-pick-face" aria-hidden="true"></canvas><b class="al-pick-name"></b>
          <button type="button" class="al-mini-next" aria-label="น้องตัวถัดไป"><svg viewBox="0 0 24 24"><path d="M8.6 4.4 17.4 12l-8.8 7.6Z" fill="#FFD43B" stroke="#E0A800" stroke-width="1.4" stroke-linejoin="round"/></svg></button>
        </div>

        <section class="al-one">
          <button type="button" class="al-arrow prev" aria-label="น้องตัวก่อนหน้า"><svg viewBox="0 0 40 60"><path d="M34 4 6 30l28 26-6-26Z" fill="#FFD43B"/><path d="M34 4 6 30h22Z" fill="#FFE27A"/></svg></button>
          <div class="al-stage">
            ${CUSHION}
            <canvas class="al-cat" aria-hidden="true"></canvas>
          </div>
          <button type="button" class="al-arrow next" aria-label="น้องตัวถัดไป"><svg viewBox="0 0 40 60"><path d="M6 4l28 26L6 56l6-26Z" fill="#FFD43B"/><path d="M6 4l28 26H12Z" fill="#FFE27A"/></svg></button>
          <div class="al-think" aria-live="polite"><span class="al-mood"></span><i></i><i></i><i></i></div>
          <span class="al-sex"></span>
          <div class="al-name">
            <b class="al-name-txt"></b>
            <input class="al-name-in hidden" maxlength="${CAT_NAME_MAX}" aria-label="ชื่อน้อง" aria-describedby="alNameRule">
            <small class="al-name-rule hidden" id="alNameRule" aria-live="polite"></small>
            <button type="button" class="al-pen" aria-label="แก้ชื่อน้อง">${IC.pencil}</button>
          </div>
          <div class="al-card">
            <div class="al-needs"></div>
            <div class="al-foot"><div class="al-aff"></div><div class="al-pot td-pot compact"></div>
              <button type="button" class="al-expand" aria-label="ดูวันนี้ของน้องแบบใหญ่">${EXPAND}</button></div>
          </div>
        </section>

        <section class="al-grid" aria-label="การ์ดน้องทั้งหมด"></section>
        <section class="al-care"></section>
        <section class="al-story">
          <div class="st-pic"><img alt="" aria-hidden="true" hidden><canvas aria-hidden="true"></canvas></div>
          <p class="st-date"></p>
          <p class="st-text"></p>
          <p class="st-days"></p>
        </section>
        <div class="al-empty">
          <span>${IC.catface}</span>
          <p>ยังไม่มีน้องในสมุดเลย<br><span>เจอกล่องน้องแมวระหว่างวิ่งแล้ว</span> <span>น้องจะมาอยู่ในสมุดเล่มนี้นะ</span></p>
        </div>
      </div>
    </div>
    <button type="button" class="xbtn al-x" aria-label="ปิด">${CLOSE}</button>
    <div class="al-bigov hidden">
      <div class="al-big" role="dialog" aria-modal="true" aria-label="วันนี้ของน้อง">
        <div class="ab-left">
          <div class="al-think"><span class="al-mood"></span><i></i><i></i><i></i></div>
          <div class="ab-stage">${CUSHION}<canvas class="ab-cat" aria-hidden="true"></canvas></div>
          <span class="al-sex"></span>
          <div class="ab-name"><b class="ab-name-txt"></b>
            <input class="al-name-in hidden" maxlength="${CAT_NAME_MAX}" aria-label="ชื่อน้อง" aria-describedby="abNameRule">
            <small class="al-name-rule hidden" id="abNameRule" aria-live="polite"></small>
            <button type="button" class="al-pen ab-pen" aria-label="แก้ชื่อน้อง">${IC.pencil}</button></div>
        </div>
        <div class="ab-right">
          <div class="ab-hd"><b>วันนี้เหลือทำอะไรบ้าง?</b><span class="ab-cnt"></span></div>
          <ul class="al-cols ab-cols"></ul>
          <div class="ab-labels"></div>
          <div class="ab-foot"><div class="al-aff"></div><div class="ab-pot td-pot compact"></div><span class="ab-grow"></span></div>
        </div>
        <button type="button" class="xbtn ab-x" aria-label="ปิด">${CLOSE}</button>
      </div>
    </div>
  </div>`;
  document.body.appendChild(ov);
  book = ov.querySelector('.album');
  // การ์ดใหญ่ย้ายออกมาอยู่ใต้ฉากหลังตรง ๆ — ในสมุด (มีแอนิเมชัน transform) position: fixed จะยึดกรอบสมุดแทนจอ
  bigEl = book.querySelector('.al-bigov');
  ov.appendChild(bigEl);

  ov.addEventListener('click', (e) => { if (e.target === ov) closeAlbum(); });
  $('.al-x').addEventListener('click', () => closeAlbum());
  $('.al-expand').addEventListener('click', openBig);
  // แตะแท่งงาน = ป๊อปอัปบอกว่าคืออะไร · แตะที่อื่น = ปิด
  ov.addEventListener('click', (e) => { const inf = e.target.closest('.al-info'); if (inf) { showAffTip(inf); return; } const li = e.target.closest('.al-cols li'); if (li) showTip(li); else hideTip(); }, true);
  ov.addEventListener('keydown', (e) => { const li = e.target.closest?.('.al-cols li'); if (li && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); showTip(li); } });
  bigEl.querySelector('.ab-x').addEventListener('click', () => { hooks.sfx?.(); closeBig(); });
  bigEl.addEventListener('click', (e) => { if (e.target === e.currentTarget) { hooks.sfx?.(); closeBig(); } });
  for (const b of book.querySelectorAll('.al-tab')) b.addEventListener('click', () => { hooks.sfx?.(); setTab(b.dataset.tab); });
  for (const b of book.querySelectorAll('.al-switch button')) b.addEventListener('click', () => { hooks.sfx?.(); setView(b.dataset.view); });
  const step = (d) => () => { if (list.length < 2) return; hooks.sfx?.(); idx = (idx + d + list.length) % list.length; paint(); };
  $('.al-arrow.prev').addEventListener('click', step(-1));
  $('.al-arrow.next').addEventListener('click', step(1));
  $('.al-mini-prev').addEventListener('click', step(-1));
  $('.al-mini-next').addEventListener('click', step(1));
  // แก้ชื่อ: แตะดินสอ = ป้ายชื่อกลายเป็นช่องพิมพ์ · Enter/แตะที่อื่น = บันทึก · Esc = ยกเลิก
  // แก้ชื่อได้ทั้งป้ายในหน้าสมุดและในการ์ดใหญ่ (ผู้ใช้ 5 ธ.ค. 2026: แก้ในการ์ดใหญ่ได้เลย ไม่ต้องเด้งกลับหน้าสมุด)
  wireRename(book.querySelector('.al-name'), () => paint());
  wireRename(bigEl.querySelector('.ab-name'), () => { paint(); paintBig(); });
  window.addEventListener('keydown', (e) => {
    if (!isOpen() || e.target.classList?.contains('al-name-in')) return;
    if (e.code === 'Escape') { e.stopImmediatePropagation(); if (bigOpen()) closeBig(); else closeAlbum(); }
    else if (bigOpen()) return;
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.stopImmediatePropagation(); step(e.code === 'ArrowLeft' ? -1 : 1)(); }
  }, true);
  window.addEventListener('resize', () => { if (isOpen()) paint(); });
}

const isOpen = () => ov && !ov.classList.contains('hidden');

/**
 * แก้ชื่อที่ป้ายชื่อ box: แตะดินสอ = ป้ายกลายเป็นช่องพิมพ์ · Enter/แตะที่อื่น = บันทึก · Esc = ยกเลิก
 * กฎตั้งชื่อ + ตัวนับ ขึ้นติดป้ายตอนกำลังแก้ (ผู้ใช้ 3 ธ.ค. 2026) · after() = วาดหน้าใหม่หลังจบ
 */
function wireRename(box, after) {
  const txt = box.querySelector('b'), inp = box.querySelector('.al-name-in'), rule = box.querySelector('.al-name-rule');
  const paintRule = () => {
    const n = inp.value.length;
    rule.innerHTML = `<span>ตั้งได้ไม่เกิน ${CAT_NAME_MAX} ตัวอักษร</span> <span>(สระกับวรรณยุกต์นับด้วย)</span> <b>${n}/${CAT_NAME_MAX}</b>`;
    rule.classList.toggle('full', n >= CAT_NAME_MAX);
  };
  inp.addEventListener('input', paintRule);
  const endEdit = (save) => {
    if (inp.classList.contains('hidden')) return;
    const c = list[idx];
    const v = inp.value.replace(/s+/g, ' ').trim().slice(0, 16);
    if (save && c && v && v !== nameOf(c)) {
      if (c.demo) c.name = v; else renameCat(c.id, v);
      const k = (getKits() || []).find((x) => x.cat?.id === c.id);
      if (k) k.name = v;   // ป้ายชื่อเหนือหัวในห้องเปลี่ยนตาม
    }
    inp.classList.add('hidden');
    rule.classList.add('hidden');
    txt.classList.remove('hidden');
    after();
  };
  box.querySelector('.al-pen').addEventListener('click', () => {
    if (!inp.classList.contains('hidden')) { endEdit(true); return; }
    hooks.sfx?.();
    inp.value = nameOf(list[idx]);
    txt.classList.add('hidden');
    inp.classList.remove('hidden');
    paintRule();
    rule.classList.remove('hidden');
    inp.focus(); inp.select();
  });
  inp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Enter' || e.key === 'Enter') endEdit(true);
    else if (e.code === 'Escape') endEdit(false);
  });
  inp.addEventListener('blur', () => endEdit(true));
}

function setTab(t) {
  tab = t;
  paint();
}
function setView(v) {
  view = v;
  paint();
}

// ── วาดหน้า ──
function paint() {
  hideTip();
  const has = list.length > 0;
  book.dataset.tab = tab;
  book.dataset.view = view;
  book.classList.toggle('empty', !has);
  for (const b of book.querySelectorAll('.al-tab')) { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
  for (const b of book.querySelectorAll('.al-switch button')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  $('#alTitle').textContent = tab === 'story' && list[idx] ? taleTitle(list[Math.max(0, Math.min(idx, list.length - 1))]) : { cat: 'ลูกแมวของฉัน', care: 'สมุดจดการเลี้ยง', story: 'เรื่องราวของน้อง' }[tab];
  book.classList.toggle('solo', list.length < 2);
  if (!has) return;
  idx = Math.max(0, Math.min(idx, list.length - 1));
  const c = list[idx];
  if (tab === 'cat' && view === 'one') paintOne(c);
  else if (tab === 'cat') paintGrid();
  else {
    $('.al-pick-name').textContent = nameOf(c);
    drawHead($('.al-pick-face'), c, 1.15);
    if (tab === 'care') paintCare(c); else paintStory(c);
  }
}

function paintOne(c) {
  const lv = levelOf(c), grown = c.state === 'grown' || lv >= GROWN_LV;
  $('.al-name-txt').textContent = nameOf(c);
  const T = todayParts(c);
  paintIdent(book.querySelector('.al-one'), c, T, grown);
  const needs = $('.al-needs');
  needs.classList.toggle('grown', grown);
  if (grown) {
    needs.innerHTML = `<p class="al-grown">น้องโตเต็มวัยแล้ว ไปลงวิ่งด้วยกันได้ที่หน้าแรก<br><small>เลี้ยงมาตั้งแต่ ${fmtDate(c.foundAt || now())}${c.grownAt ? ' · โตเมื่อ ' + fmtDate(c.grownAt) : ''}</small></p>`;
  } else {
    // ผู้ใช้ 4 ธ.ค. 2026: หัว "วันนี้เหลือทำอะไรบ้าง?" + เหลือกี่วันจะโต → แท่งงาน 6 แท่ง (ไม่มีบรรทัด "เหลือ:" แล้ว)
    needs.innerHTML = `<div class="al-day-hd"><b>วันนี้เหลือทำอะไรบ้าง?</b><span class="gw">${T.grow}</span></div>
      <ul class="al-cols">${colsHTML(T.chk, c)}</ul>`;
  }
  $('.al-card').classList.toggle('grown', grown);
  $('.al-aff').innerHTML = heartsHTML(heartsOf(c));
  mountPotion($('.al-pot'), c, { sfx: hooks.sfx, onPotion: () => { list = loadList(); paint(); } });
  drawWhole($('.al-cat'), c, tick);
}

/** ฟองความคิด (ความพอใจ) + "♂ สายพันธุ์" — หน้าสมุดกับการ์ดใหญ่ใช้ร่วมกัน */
function paintIdent(root, c, T, grown) {
  const sex = c.sex === 'f' ? '<i class="sx f">♀</i>' : c.sex === 'm' ? '<i class="sx m">♂</i>' : '';
  root.querySelector('.al-sex').innerHTML = sex + '<span></span>';
  root.querySelector('.al-sex span').textContent = breedName(c.breed);
  const mood = grown ? { txt: 'โตเต็มวัยแล้ว', cls: 'great' } : T.mood;
  const m = root.querySelector('.al-mood');
  m.textContent = mood.txt;
  root.querySelector('.al-think').dataset.mood = mood.cls;
}

// ── การ์ด "วันนี้ของน้อง" แบบใหญ่ (ปุ่มขยายในกล่องครีม · ผู้ใช้ 4 ธ.ค. 2026 · public/สมุดเเมวเด็กใหม่2.png) ──
const bigOpen = () => !!bigEl && !bigEl.classList.contains('hidden');
function paintBig() {
  const c = list[idx];
  if (!c) return closeBig();
  const root = bigEl.querySelector('.al-big');
  const T = todayParts(c);
  paintIdent(root, c, T, false);
  root.querySelector('.ab-name-txt').textContent = nameOf(c);
  root.querySelector('.ab-cnt').textContent = `${T.chk.ticks}/${T.chk.total}`;
  root.querySelector('.ab-cols').innerHTML = colsHTML(T.chk, c);
  root.querySelector('.ab-labels').innerHTML = T.chk.rows.filter((r) => !r.bonus && COL[r.key]).map((r) => `<span>${COL[r.key][1]}</span>`).join('');
  root.querySelector('.al-aff').innerHTML = heartsHTML(heartsOf(c));
  root.querySelector('.ab-grow').textContent = T.grow;
  mountPotion(root.querySelector('.ab-pot'), c, { sfx: hooks.sfx, onPotion: () => { list = loadList(); paint(); paintBig(); } });
  requestAnimationFrame(() => drawWhole(root.querySelector('.ab-cat'), c, tick));
}
function openBig() {
  hooks.sfx?.();
  bigEl.classList.remove('hidden');
  const card = bigEl.querySelector('.al-big');
  card.classList.remove('ab-in'); void card.offsetWidth; card.classList.add('ab-in');
  paintBig();
}
// ── ป๊อปอัปเล็กเหนือแท่งงาน ──
let tipEl = null, tipT = 0;
function showTip(li) {
  const k = li.dataset.k, done = +li.dataset.done, goal = +li.dataset.goal;
  if (!COL[k]) return;
  hooks.sfx?.();
  tipBox();
  const [how, want] = TIP[k] || ['', false];
  tipEl.innerHTML = `<b></b><p></p><small></small><em></em>`;
  tipEl.querySelector('b').textContent = COL[k][1];
  const p = tipEl.querySelector('p');
  p.innerHTML = '<span></span> <span></span>';   // สองท่อนไม่ตัดกลางคำ (คำอธิบาย / วันละกี่ครั้ง)
  p.children[0].textContent = how;
  p.children[1].textContent = `วันละ ${goal} ครั้ง`;
  tipEl.querySelector('small').textContent = want ? 'นับเฉพาะตอนที่น้องอยากได้' : '';
  const em = tipEl.querySelector('em');
  const cd = done < goal ? coolOf(list[idx], k) : null;
  em.textContent = done >= goal ? 'วันนี้ครบแล้ว!' : cd ? `ทำแล้ว ${done}/${goal} · น้องยังไม่อยากได้ รออีก ${fmtCoolLong(cd.ms)}` : `ทำแล้ว ${done}/${goal}`;
  em.classList.toggle('ok', done >= goal);
  placeTip(li);
}
function tipBox() {
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'al-tip'; tipEl.setAttribute('role', 'status'); ov.appendChild(tipEl); }
  return tipEl;
}
/** ป๊อปอัปปุ่ม ! หน้า "ความผูกพัน" — บอกเป็นนัย ๆ ไม่บอกตัวเลข (ผู้ใช้ 5 ธ.ค. 2026) */
function showAffTip(btn) {
  hooks.sfx?.();
  const t = tipBox();
  t.innerHTML = '<b>ความผูกพัน</b><p><span>หัวใจที่น้องมีให้เธอ</span> <span>ยิ่งดูแลตอนน้องอยากได้</span> <span>เล่นด้วย ลูบหัวบ่อย ๆ</span> <span>หัวใจจะค่อย ๆ เต็มขึ้น</span></p><small><span>ถ้าหัวใจเต็มตอนน้องโต</span> <span>อาจมีเรื่องดี ๆ รออยู่นะ</span></small>';
  placeTip(btn, 5500);
}
function placeTip(li, ms = 3200) {
  tipEl.classList.remove('on'); void tipEl.offsetWidth;
  // วางเหนือจุดที่แตะ กึ่งกลาง (ไม่ล้นขอบจอ)
  const r = li.getBoundingClientRect();
  tipEl.style.left = '0px'; tipEl.style.top = '0px';
  tipEl.classList.add('on');
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const y = r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8;
  tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  tipEl.style.setProperty('--ax', (r.left + r.width / 2 - x) + 'px');
  tipEl.classList.toggle('below', y > r.top);
  clearTimeout(tipT);
  tipT = setTimeout(hideTip, ms);
}
function hideTip() { clearTimeout(tipT); tipEl?.classList.remove('on'); }

function closeBig() {
  hideTip();
  const inp = bigEl?.querySelector('.al-name-in');
  if (inp && !inp.classList.contains('hidden')) inp.blur();
  bigEl?.classList.add('hidden');
}

function paintGrid() {
  const grid = $('.al-grid');
  grid.replaceChildren();
  list.forEach((c, i) => {
    const lv = levelOf(c), grown = c.state === 'grown' || lv >= GROWN_LV;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'al-gcard' + (grown ? ' grown' : '');
    b.innerHTML = `<span class="pic"><img alt="" aria-hidden="true"><i class="lv">${grown ? 'โตแล้ว' : 'LV.' + lv}</i></span><b></b>`;
    b.querySelector('b').textContent = nameOf(c);
    b.setAttribute('aria-label', `${nameOf(c)} · ${grown ? 'โตแล้ว' : 'เลเวล ' + lv} — ดูทีละตัว`);
    b.addEventListener('click', () => { hooks.sfx?.(); idx = i; setView('one'); });
    grid.appendChild(b);
  });
  // วาดลงผืนนอกจอแล้วใส่เป็นรูปนิ่ง — canvas ในกล่องเลื่อนขอบมนเลื่อนช้ากว่ากรอบตอนปัดขึ้นลง (ผู้ใช้ 3 ธ.ค.: รูปกับกรอบแยกกัน)
  requestAnimationFrame(() => grid.querySelectorAll('.pic').forEach((pic, i) => {
    const r = pic.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    drawHead(cv, list[i], 1, true);
    pic.querySelector('img').src = cv.toDataURL();
  }));
}

function paintCare(c) {
  const log = careLogOf(c);
  const total = Object.values(log).reduce((a, b) => a + b, 0);
  const top = CARE_UI.reduce((a, x) => (log[x[0]] > (log[a[0]] || 0) ? x : a), CARE_UI[0]);
  // นับวันแบบตัดเที่ยงคืนเวลาไทย (ผู้ใช้ 3 ธ.ค.): วันที่รับมา = วันที่ 1 · ข้ามเที่ยงคืน = +1 วัน
  const days = Math.max(1, Math.round((Date.parse(dayKey()) - Date.parse(dayKey(c.foundAt || now()))) / 86400e3) + 1);
  const h = heartsOf(c);
  $('.al-care').innerHTML = `
    <div class="cr-top">
      <div class="cr-chip"><b>อยู่ด้วยกันมา</b><span>${days} วัน</span></div>
      <div class="cr-chip"><b>ความผูกพัน</b><span class="hearts">${Array.from({ length: 5 }, (_, i) => `<i class="${i < h ? 'on' : ''}">${IC.heart}</i>`).join('')}</span></div>
      <div class="cr-chip"><b>ดูแลรวม</b><span>${total} ครั้ง</span></div>
    </div>
    <div class="cr-grid">${CARE_UI.map(([k, label, ic]) => `<div class="cr-tile${total && k === top[0] && log[k] ? ' best' : ''}"><span class="ic">${IC[ic]}</span><b>${label}</b><span class="n"><em>${log[k]}</em><small>ครั้ง</small></span></div>`).join('')}
      <div class="cr-tile fav"><b>น้องชอบที่สุด</b><span class="ic">${total ? IC[top[2]] : IC.heart}</span><em class="w">${total ? top[1] : 'ยังไม่มี'}</em></div>
    </div>
    <p class="cr-note"><span><i>จดเฉพาะตอนที่น้องต้องการจริง ·</i> <i>นับได้ตลอด 24 ชั่วโมง</i></span><span><i>วิธีที่เลี้ยงบ่อยที่สุด</i><i>มีผลกับพรติดตัวตอนน้องโต</i></span></p>`;
}

function paintStory(c) {
  // รูปตามสายพันธุ์ (ชุดเดียวกับหน้าเรื่องราวในคลังน้อง) · ยังไม่มีรูป = วาดน้องตัวนี้นั่งบนพื้นชมพูแทน
  const pic = TALE_PIC[c.breed], img = $('.st-pic img'), cv = $('.st-pic canvas');
  img.hidden = !pic; cv.hidden = !!pic;
  if (pic) img.src = pic;
  $('.st-pic').classList.toggle('has-pic', !!pic);
  $('.st-date').textContent = 'วันแรกที่พบน้อง : ' + thDateShort(c.foundAt || now());
  const story = $('.st-text');
  story.textContent = '';
  for (const [text, cls] of taleParts(c)) {
    if (!cls) { story.append(text); continue; }
    const sp = document.createElement('span');
    sp.className = cls;
    sp.textContent = text;
    story.append(sp);
  }
  // นับวันแบบเดียวกับหน้าจดการเลี้ยง (ตัดเที่ยงคืนเวลาไทย · วันที่รับมา = วันที่ 1)
  const days = Math.max(1, Math.round((Date.parse(dayKey()) - Date.parse(dayKey(c.foundAt || now()))) / 86400e3) + 1);
  $('.st-days').textContent = 'อยู่ด้วยกันกับน้องมา ' + days + ' วัน';
  $('.al-story').scrollTop = 0;
  if (!pic) requestAnimationFrame(() => drawWhole(cv, c, 40));
}

// น้องในหน้าทีละตัวขยับ (หายใจ/กะพริบตา) เฉพาะตอนเปิดหน้านี้
/** อัปเดตหลอดรอทุกวินาที · หมดเวลารอ = วาดหน้าใหม่ (แท่งกลับมาพร้อมทำ) */
let coolAt = 0;
function tickCool() {
  const c = list[idx];
  if (!c) return;
  for (const el of ov.querySelectorAll('.cd')) {
    const cd = coolOf(c, el.dataset.k);
    if (!cd) { paint(); if (bigOpen()) paintBig(); return; }
    el.querySelector('i').style.height = ((1 - cd.p) * 100).toFixed(1) + '%';
    el.querySelector('b').innerHTML = fmtCool(cd.ms);
  }
}
function loop() {
  raf = 0;
  if (!isOpen()) return;
  tick++;
  if (performance.now() - coolAt > 1000) { coolAt = performance.now(); tickCool(); }
  if (bigOpen() && list[idx]) drawWhole(bigEl.querySelector('.ab-cat'), list[idx], tick);
  else if (tab === 'cat' && view === 'one' && list[idx]) drawWhole($('.al-cat'), list[idx], tick);
  raf = requestAnimationFrame(loop);
}

/** hooks: { onOpen(), onClose(), sfx() } · kits = () => น้องในห้อง (ใช้ตอนทดสอบ ?kits) */
export function openAlbum(h = {}, kits = () => null) {
  hooks = h; getKits = kits;
  if (!ov) build();
  list = loadList();
  idx = Math.min(idx, Math.max(0, list.length - 1));
  ov.classList.remove('hidden');
  book.classList.remove('al-enter'); void book.offsetWidth; book.classList.add('al-enter');
  hooks.onOpen?.();
  requestAnimationFrame(() => { paint(); if (!raf) raf = requestAnimationFrame(loop); });
}
export function closeAlbum() {
  if (!isOpen()) return;
  const inp = $('.al-name-in');
  if (!inp.classList.contains('hidden')) inp.blur();
  closeBig();
  ov.classList.add('hidden');
  cancelAnimationFrame(raf); raf = 0;
  hooks.onClose?.();
}
export const albumOpen = isOpen;
