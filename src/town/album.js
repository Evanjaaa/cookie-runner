// src/town/album.js
// ─────────────────────────────────────────────────────────────
// สมุด "ลูกแมวของฉัน" — กดสมุดซ้ายบนในห้องน้องเหมียว (ผู้ใช้ 3 ธ.ค. 2026 ส่งแบบ public/หน้าลูกแมวของฉัน1-2.png)
//
// หน้าตา: สมุดห่วงสีชมพู (ห่วง 6 อันซ้าย) หน้ากระดาษขาว · หัวข้อ + หัวใจ + เส้นหยัก · แถบคั่นขวา 3 สี = 3 หน้า
//   ฟ้า   "ลูกแมวของฉัน" — ปุ่มสลับ [หน้าแมว] ดูทีละตัว / [สี่ช่อง] ดูการ์ดรวม
//         ทีละตัว: น้องนั่งบนเบาะ (ขยับหายใจ/กะพริบตา) · ลูกศรเหลืองเปลี่ยนตัว · ป้ายชื่อ + ดินสอแก้ชื่อ
//                  กล่องครีมล่าง = เพศ/สายพันธุ์/วัย/ความพอใจ + "วันนี้ของน้อง" (รายการ 7 ช่อง · ดาว · เหลือกี่วันจะโต · ยาเร่งโต) + หัวใจความผูกพัน
//                  (ผู้ใช้ 4 ธ.ค. 2026: เลิกโชว์หลอด % ความต้องการ — สิ่งที่น้องอยากได้ตอนนี้ดูจากฟองเหนือหัวในห้องแทน)
//                  หลอดตั้งขวา = EXP ของเลเวลนี้ (45/120) หน้าน้องที่ก้นหลอด + LV
//         การ์ดรวม: การ์ดชมพู 3 ใบต่อแถว แตะ = ไปดูตัวนั้นทีละตัว
//   เหลือง "สมุดจดการเลี้ยง" — นับการดูแลแต่ละแบบ (cats.js careLogOf · ใช้ถ่วงสุ่มพรติดตัวตอนโต) + ความผูกพัน + อยู่ด้วยกันกี่วัน
//   ชมพู   "เรื่องราวของน้อง" — ที่มา (พบที่ไหน/ใครส่งต่อมา) + เรื่อง 5 ตอน ปลดตอนละเลเวล (cats.js storyOf)
// ใครอยู่ในสมุด: น้องทุกตัวของเรา (กำลังเลี้ยง → โตแล้ว) · ทดสอบไม่มีน้อง: ?kits=5 = น้องตัวอย่าง (ไม่บันทึก)
// ─────────────────────────────────────────────────────────────
import { CAT_NAME_MAX, allCats, levelOf, expInfo, heartsOf, careLogOf, nameOf, renameCat, storyOf, ageOf, LV_EXP, GROWN_LV } from '../cats.js';
import { drawChibi } from '../render/chibi.js';
import { kitLook } from './home-cats.js';
import { SKINS } from '../skins.js';
import { now, dayKey } from '../clock.js';

const INK = '#7E2477';
const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

import { IC } from './care-icons.js';
import { todayParts, mountPotion } from './today-card.js';   // รายการวันนี้ + ยาเร่งโต (ใช้ร่วมกับการ์ดลอยตอนแตะน้อง)

const CARE_UI = [
  ['feed', 'ป้อนข้าว', 'bowl'], ['drink', 'ให้น้ำ', 'drop'], ['play', 'เล่นด้วยกัน', 'yarn'], ['game', 'มินิเกม', 'game'],
  ['bathe', 'อาบน้ำ', 'bubble'], ['sleep', 'พาเข้านอน', 'moon'], ['pet', 'ลูบหัว', 'paw'],
];
const STATE_ORDER = { room: 0, grown: 1 };
const breedName = (id) => SKINS.find((s) => s.id === id)?.name || 'น้องแมว';
const ageName = (lv) => ({ baby: 'ลูกแมว', young: 'วัยรุ่น' })[ageOf(lv)] || 'โตเต็มวัย';
const fmtDate = (ms) => new Date(ms).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });

let ov = null, book = null, hooks = {}, getKits = () => null;
let list = [], idx = 0, tab = 'cat', view = 'one', raf = 0, tick = 0;
const $ = (sel) => book.querySelector(sel);

/** น้องตัวอย่าง (?kits=5 ไม่มีน้องจริง) — ค่าสุ่มคงที่ต่อตัว ไม่บันทึก */
function demoCat(c, i) {
  const t = now(), lv = c.demoLv || 1;
  const seed = (n) => ((i + 1) * 37 + n * 13) % 100;
  const need = {};
  ['food', 'water', 'sleep', 'clean', 'fun'].forEach((k, n) => { need[k] = [25 + seed(n) * 0.75, t]; });
  return {
    id: c.id, breed: c.breed, name: c.name, sex: i % 2 ? 'f' : 'm', demo: true,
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
            <svg class="al-cushion" viewBox="0 0 200 90" aria-hidden="true">
              <path d="M10 44c-6-4-6-10 2-10 6 0 10 4 12 8M190 44c6-4 6-10-2-10-6 0-10 4-12 8" fill="#FFD3DE" stroke="#F7AFC4" stroke-width="2"/>
              <ellipse cx="100" cy="52" rx="86" ry="32" fill="#BFE0D2"/>
              <ellipse cx="100" cy="44" rx="80" ry="26" fill="#D3EDE2"/>
              <ellipse cx="100" cy="42" rx="56" ry="17" fill="#FFC9D6"/>
              <ellipse cx="100" cy="40" rx="44" ry="11" fill="#FFDCE5"/>
              <path d="M34 34c8-6 18-8 26-8M140 26c10 0 20 2 26 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
              <path d="M94 80l6-6 6 6-6 6Z" fill="#FFC9D6"/>
            </svg>
            <canvas class="al-cat" aria-hidden="true"></canvas>
          </div>
          <button type="button" class="al-arrow next" aria-label="น้องตัวถัดไป"><svg viewBox="0 0 40 60"><path d="M6 4l28 26L6 56l6-26Z" fill="#FFD43B"/><path d="M6 4l28 26H12Z" fill="#FFE27A"/></svg></button>
          <div class="al-name">
            <b class="al-name-txt"></b>
            <input class="al-name-in hidden" maxlength="${CAT_NAME_MAX}" aria-label="ชื่อน้อง" aria-describedby="alNameRule">
            <small class="al-name-rule hidden" id="alNameRule" aria-live="polite"></small>
            <button type="button" class="al-pen" aria-label="แก้ชื่อน้อง">${IC.pencil}</button>
          </div>
          <div class="al-card">
            <div class="al-tags"></div>
            <div class="al-needs"></div>
            <div class="al-foot"><div class="al-aff"></div><div class="al-pot td-pot compact"></div></div>
          </div>
          <div class="al-exp">
            <b class="al-exp-num"></b>
            <div class="al-exp-tube"><i class="al-exp-fill"></i></div>
            <canvas class="al-exp-face" aria-hidden="true"></canvas>
            <b class="al-exp-lv"></b>
          </div>
        </section>

        <section class="al-grid" aria-label="การ์ดน้องทั้งหมด"></section>
        <section class="al-care"></section>
        <section class="al-story"></section>
        <div class="al-empty">
          <span>${IC.catface}</span>
          <p>ยังไม่มีน้องในสมุดเลย<br><span>เจอกล่องน้องแมวระหว่างวิ่งแล้ว</span> <span>น้องจะมาอยู่ในสมุดเล่มนี้นะ</span></p>
        </div>
      </div>
    </div>
    <button type="button" class="xbtn al-x" aria-label="ปิด">${CLOSE}</button>
  </div>`;
  document.body.appendChild(ov);
  book = ov.querySelector('.album');

  ov.addEventListener('click', (e) => { if (e.target === ov) closeAlbum(); });
  $('.al-x').addEventListener('click', () => closeAlbum());
  for (const b of book.querySelectorAll('.al-tab')) b.addEventListener('click', () => { hooks.sfx?.(); setTab(b.dataset.tab); });
  for (const b of book.querySelectorAll('.al-switch button')) b.addEventListener('click', () => { hooks.sfx?.(); setView(b.dataset.view); });
  const step = (d) => () => { if (list.length < 2) return; hooks.sfx?.(); idx = (idx + d + list.length) % list.length; paint(); };
  $('.al-arrow.prev').addEventListener('click', step(-1));
  $('.al-arrow.next').addEventListener('click', step(1));
  $('.al-mini-prev').addEventListener('click', step(-1));
  $('.al-mini-next').addEventListener('click', step(1));
  // แก้ชื่อ: แตะดินสอ = ป้ายชื่อกลายเป็นช่องพิมพ์ · Enter/แตะที่อื่น = บันทึก · Esc = ยกเลิก
  const inp = $('.al-name-in');
  const rule = $('.al-name-rule');
  // กฎตั้งชื่อ + ตัวนับ ขึ้นใต้ป้ายชื่อตอนกำลังแก้ (ผู้ใช้ 3 ธ.ค. 2026)
  const paintRule = () => {
    const n = inp.value.length;
    rule.innerHTML = `<span>ตั้งได้ไม่เกิน ${CAT_NAME_MAX} ตัวอักษร</span> <span>(สระกับวรรณยุกต์นับด้วย)</span> <b>${n}/${CAT_NAME_MAX}</b>`;
    rule.classList.toggle('full', n >= CAT_NAME_MAX);
  };
  inp.addEventListener('input', paintRule);
  const endEdit = (save) => {
    if (inp.classList.contains('hidden')) return;
    const c = list[idx];
    const v = inp.value.replace(/\s+/g, ' ').trim().slice(0, 16);
    if (save && c && v && v !== nameOf(c)) {
      if (c.demo) c.name = v; else renameCat(c.id, v);
      const k = (getKits() || []).find((x) => x.cat?.id === c.id);
      if (k) k.name = v;   // ป้ายชื่อเหนือหัวในห้องเปลี่ยนตาม
    }
    inp.classList.add('hidden');
    rule.classList.add('hidden');
    $('.al-name-txt').classList.remove('hidden');
    paint();
  };
  $('.al-pen').addEventListener('click', () => {
    if (!inp.classList.contains('hidden')) { endEdit(true); return; }
    hooks.sfx?.();
    inp.value = nameOf(list[idx]);
    $('.al-name-txt').classList.add('hidden');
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
  window.addEventListener('keydown', (e) => {
    if (!isOpen() || e.target === inp) return;
    if (e.code === 'Escape') { e.stopImmediatePropagation(); closeAlbum(); }
    else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.stopImmediatePropagation(); step(e.code === 'ArrowLeft' ? -1 : 1)(); }
  }, true);
  window.addEventListener('resize', () => { if (isOpen()) paint(); });
}

const isOpen = () => ov && !ov.classList.contains('hidden');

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
  const has = list.length > 0;
  book.dataset.tab = tab;
  book.dataset.view = view;
  book.classList.toggle('empty', !has);
  for (const b of book.querySelectorAll('.al-tab')) { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
  for (const b of book.querySelectorAll('.al-switch button')) b.setAttribute('aria-pressed', String(b.dataset.view === view));
  $('#alTitle').textContent = { cat: 'ลูกแมวของฉัน', care: 'สมุดจดการเลี้ยง', story: 'เรื่องราวของน้อง' }[tab];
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
  const lv = levelOf(c), xp = expInfo(c), grown = c.state === 'grown' || lv >= GROWN_LV;
  $('.al-name-txt').textContent = nameOf(c);
  const sex = c.sex === 'f' ? '<i class="sx f">♀</i>' : c.sex === 'm' ? '<i class="sx m">♂</i>' : '';
  const T = todayParts(c);
  // ความพอใจของน้อง (จากวันที่ได้ดาว · แรงค์ยังเป็นความลับ) แทนอารมณ์จากหลอด %
  const moodCls = { great: 'good', good: 'good', low: 'low' }[T.mood.cls] || 'ok';
  $('.al-tags').innerHTML = `<span class="tg">${sex}${breedName(c.breed)}</span><span class="tg">${ageName(lv)}</span>`
    + (grown ? '<span class="tg mood good">โตเต็มวัยแล้ว</span>' : `<span class="tg mood ${moodCls}">${T.mood.txt}</span>`);
  const needs = $('.al-needs');
  needs.classList.toggle('grown', grown);
  if (grown) {
    needs.innerHTML = `<p class="al-grown">น้องโตเต็มวัยแล้ว ไปลงวิ่งด้วยกันได้ที่หน้าแรก<br><small>เลี้ยงมาตั้งแต่ ${fmtDate(c.foundAt || now())}${c.grownAt ? ' · โตเมื่อ ' + fmtDate(c.grownAt) : ''}</small></p>`;
  } else {
    // วันนี้ของน้อง: หัวเรื่อง + เหลือกี่วันจะโต (ไม่โชว์ดาว x/y วัน — เดาแรงค์ได้ · ผู้ใช้ 4 ธ.ค. · ความพอใจอยู่ที่ป้ายบน) → 7 ช่อง (วงติ๊กถูก = ทำแล้ว) → บรรทัด "เหลือ"
    needs.innerHTML = `<div class="al-day-hd"><b>วันนี้ของน้อง</b><span class="gw">${T.grow}</span></div>
      <ul class="al-day">${T.rows}</ul>${T.left}`;
  }
  const h = heartsOf(c);
  $('.al-aff').innerHTML = `<b>ความผูกพัน</b><span class="hearts" aria-label="หัวใจ ${h} จาก 5">${
    Array.from({ length: 5 }, (_, i) => `<i class="${i < h ? 'on' : ''}">${IC.heart}</i>`).join('')}</span>`;
  mountPotion($('.al-pot'), c, { sfx: hooks.sfx, onPotion: () => { list = loadList(); paint(); } });
  // หลอด EXP ตั้ง: EXP ในเลเวลนี้ / ที่ต้องใช้ขึ้นเลเวลถัดไป
  $('.al-exp-num').textContent = grown ? 'MAX' : `${Math.floor(xp.into)}/${xp.need}`;
  const r = grown ? 1 : Math.max(0, Math.min(1, xp.ratio));
  $('.al-exp-fill').style.height = `calc(var(--u) * 3 + (100% - var(--u) * 3) * ${r.toFixed(3)})`;   // ก้นหลอดโดนหน้าน้องบัง 3u — เริ่มนับเหนือหน้า
  $('.al-exp-lv').textContent = 'LV.' + lv;
  book.querySelector('.al-exp').setAttribute('aria-label', `เลเวล ${lv} · EXP ${grown ? 'เต็ม' : Math.floor(xp.into) + ' จาก ' + xp.need}`);
  drawHead($('.al-exp-face'), c, 1.1);
  drawWhole($('.al-cat'), c, tick);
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
    <div class="cr-grid">${CARE_UI.map(([k, label, ic]) => `<div class="cr-tile${total && k === top[0] && log[k] ? ' best' : ''}"><span class="ic">${IC[ic]}</span><b>${label}</b><em>${log[k]}</em><small>ครั้ง</small></div>`).join('')}
      <div class="cr-tile fav"><b>น้องชอบที่สุด</b><span class="ic">${total ? IC[top[2]] : IC.heart}</span><em class="w">${total ? top[1] : 'ยังไม่มี'}</em></div>
    </div>
    <p class="cr-note"><span>จดเฉพาะตอนที่น้องต้องการจริง</span> · <span>นับได้ตลอด 24 ชั่วโมง</span><br><span>วิธีที่เลี้ยงบ่อยที่สุด</span><span>มีผลกับพรติดตัวตอนน้องโต</span></p>`;
}

function paintStory(c) {
  const lv = levelOf(c);
  const parts = storyOf(c, fmtDate);
  const from = c.from ? `ส่งต่อมาจาก ${c.from}` : `พบที่${c.where?.stageName || 'ริมทาง'}`;
  $('.al-story').innerHTML = `
    <div class="st-meta"><span>${from}</span><span>วันที่ ${fmtDate(c.foundAt || now())}</span><span>ปลดแล้ว ${Math.min(lv, GROWN_LV)}/${GROWN_LV} ตอน</span></div>
    <ol class="st-list">${parts.map((p) => `<li class="${p.open ? 'open' : 'lock'}"><i class="n">${p.open ? p.n : IC.lock}</i><div><b>ตอนที่ ${p.n}</b><p>${
      p.open ? escapeHtml(p.text) : 'ปลดล็อกเมื่อน้องถึง LV.' + p.n}</p></div></li>`).join('')}</ol>`;
}
const escapeHtml = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

// น้องในหน้าทีละตัวขยับ (หายใจ/กะพริบตา) เฉพาะตอนเปิดหน้านี้
function loop() {
  raf = 0;
  if (!isOpen()) return;
  tick++;
  if (tab === 'cat' && view === 'one' && list[idx]) drawWhole($('.al-cat'), list[idx], tick);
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
  ov.classList.add('hidden');
  cancelAnimationFrame(raf); raf = 0;
  hooks.onClose?.();
}
export const albumOpen = isOpen;
