// src/town/cafe/tablet.js
// ─────────────────────────────────────────────────────────────
// หน้าจอไอแพดสั่งอาหารประจำโต๊ะ (ผู้ใช้ 22 ธ.ค. 2026)
//   เมนูแยกหมวด อาหาร / เครื่องดื่ม / ของกินเล่น → เลือก (หมวดละ 1) → เช็คบิล → จ่ายเงิน → หุ่นยนต์มาเสิร์ฟ
//   นั่งสองคน: "เลี้ยงเพื่อน" → เพื่อนกดยอมรับในจอของเขา → เลือกสองรายการ (ของฉัน / ของเพื่อน) จ่ายทีเดียว
//   + แถบเล็กบนจอระหว่างนั่ง (เปิดเมนู / จานที่กำลังกิน แตะสลับจาน)
//   หน้าตา MeowPad ตามไฟล์แบบของผู้ใช้ (2 ม.ค. 2027): สไตล์ meowpad.css · ไฟล์กรอบ/กระดาษ/โลโก้ pad/ · รูปอาหารจริงวางใน pics/<รหัสเมนู>.png แล้วใช้เอง
//   ใช้ร่วมกันสองร้าน (24 ธ.ค.): model.venue = { id, title, cats, menu, first (หมวดแรก), colors (สีโต๊ะ), bot (รูปหุ่น: ชื่อใน BOT หรือฟังก์ชันคืนผ้าใบ), icon, paid }
// วาดจาก model ก้อนเดียวที่ diner.js ส่งมา ไม่ถือสถานะของลานเอง (ถือแค่ของที่กำลังเลือกในจอนี้)
// ─────────────────────────────────────────────────────────────
import './cafe.css';
import './meowpad.css';
import FRAME from './pad/frame.webp';
import LOGO_CAFE from './pad/logo-cafe.webp';
import LOGO_PICNIC from './pad/logo-picnic.webp';
import { dish, priceOf } from './menu.js';
import { dishCanvas } from './food-art.js';
import { gemCost, GEM_RATE } from '../wallet.js';

export const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
export const COIN = '<svg class="ct-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" fill="#FFD25E"/><circle cx="12" cy="12" r="10.4" fill="none" stroke="#E0A232" stroke-width="1.4"/><circle cx="12" cy="13.4" r="3.1" fill="#D98F1C"/><g fill="#D98F1C"><circle cx="7.6" cy="10.6" r="1.6"/><circle cx="10.3" cy="7.9" r="1.6"/><circle cx="13.7" cy="7.9" r="1.6"/><circle cx="16.4" cy="10.6" r="1.6"/></g></svg>';
const GEM = '<span class="gem ct-gem" aria-hidden="true"></span>';
export const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.2h14.4M14.6 4.6 18.4 8.2 14.6 11.8" fill="none" stroke="#F27FC8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 15.8H5.6M9.4 12.2 5.6 15.8 9.4 19.4" fill="none" stroke="#B98BF0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CAT_ICO = {
  main: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12.5h18c0 4.6-3.6 7.5-9 7.5s-9-2.9-9-7.5Z" fill="currentColor"/><path d="M6 11c.4-3.6 2.9-5.6 6-5.6s5.6 2 6 5.6Z" fill="currentColor" opacity=".55"/></svg>',
  drink: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1.5 11.2c-.1.9-.8 1.5-1.7 1.5H9.2c-.9 0-1.6-.6-1.7-1.5Z" fill="currentColor"/><path d="M12.5 7.5 14.2 3l3 .8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/></svg>',
  snack: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13 20 9.5V19a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 19Z" fill="currentColor"/><path d="M4.2 11.3C7 6.3 13 4.8 19.8 7.9Z" fill="currentColor" opacity=".55"/></svg>',
  bread: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.4c-.6-2.6-.4-5.4.5-7.8l4.1 2.5c2.2-.6 4.6-.6 6.8 0l4.1-2.5c.9 2.4 1.1 5.2.5 7.8Z" fill="currentColor"/><path d="M3 12.8h18v.9c0 .9-.8 1.5-1.6 1.2l-1.9-.7-2.6 1.1a2 2 0 0 1-1.5 0L12 14.6l-1.4.7a2 2 0 0 1-1.5 0l-2.6-1.1-1.9.7c-.8.3-1.6-.3-1.6-1.2Z" fill="currentColor" opacity=".55"/><path d="M4 16.9h16v1.3a2.4 2.4 0 0 1-2.4 2.4H6.4A2.4 2.4 0 0 1 4 18.2Z" fill="currentColor"/></svg>',
};
const ico = (c) => CAT_ICO[c.ico || c.id];
const LOGO = { cafe: LOGO_CAFE, picnic: LOGO_PICNIC };
/** รูปอาหารจริงที่วางไว้ใน pics/ → { รหัสเมนู: ที่อยู่ไฟล์ } · ไม่มีไฟล์ = ใช้ภาพที่วาดในเกม */
const PICS = Object.fromEntries(Object.entries(import.meta.glob('./pics/*.{webp,png,svg}', { eager: true, query: '?url', import: 'default' })).map(([f, url]) => [f.split('/').pop().replace(/\.\w+$/, ''), url]));
// หัวจอก้อนเมฆ: ขาวซ้อนฟ้า หยักเดียวกัน ฟ้าเลื่อนลง WAVE_BLUE หน่วย = ความหนาของแถบฟ้า (ผู้ใช้ให้บางลง 2 ม.ค.)
const WAVE_BLUE = 20, CLOUD = `M-4 -4V158Q4 166 12.5 169${'a151 151 0 0 0 180.5 0'.repeat(11)}V-4Z`;
const WAVE = `<svg class="mp-wave" viewBox="0 0 1838 248" preserveAspectRatio="none" aria-hidden="true"><path d="${CLOUD}" transform="translate(0 ${WAVE_BLUE})" fill="#A5D9EE"/><path d="${CLOUD}" fill="#fff"/></svg>`;
const ARROW_D = 'M20 73C23 66 47 42 72 27C84 20 95 19 94 28C94 35 88 44 90 50C125 49 175 45 215 44C224 44 229 60 229 75C229 90 227 102 223 106C216 112 195 113 180 112C150 111 120 107 90 106C87 110 92 122 92 127C92 133 82 131 74 126C52 112 24 86 20 73Z';
const ARROW = `<svg viewBox="4 6 242 138" aria-hidden="true"><path d="${ARROW_D}" fill="#FFFCF0" stroke="#FFFCF0" stroke-width="23" stroke-linejoin="round"/><path d="${ARROW_D}" fill="#E9A0FF"/><path d="M20 73C23 66 47 42 72 27C84 20 95 19 93 29C92 36 87 44 90 50C125 49 175 45 215 44C224 44 228 60 228 74C228 88 226 99 221 103C214 108 195 109 180 108C150 107 120 103 92 101C86 102 89 110 91 119C93 127 84 127 76 122C55 108 26 84 20 73Z" fill="#EFBCFF"/><g fill="#F8DDFF"><ellipse cx="60" cy="45.5" rx="9" ry="3.2" transform="rotate(-35 60 45.5)"/><ellipse cx="72" cy="38" rx="3" ry="2" transform="rotate(-35 72 38)"/><ellipse cx="163" cy="55" rx="13" ry="3.7"/><ellipse cx="186" cy="54.5" rx="4.6" ry="2.5"/></g></svg>`;
// หน้าหุ่นยนต์ยิ้มเล็ก ๆ ใช้ในหน้ารอ/จ่ายเสร็จ
const BOT = { cafe: '<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M22 48 18 12c0-5 4-6 7-3l20 17h30l20-17c3-3 7-2 7 3l-4 36Z" fill="var(--c1)"/><path d="m28 34-3-18 14 12ZM92 34l3-18-14 12Z" fill="#FFF0DC"/><rect x="12" y="26" width="96" height="78" rx="32" fill="var(--c1)"/><rect x="20" y="36" width="80" height="56" rx="25" fill="#FFFDF9"/><g fill="none" stroke="#6B4552" stroke-width="4" stroke-linecap="round"><path d="M36 62q7-10 14 0M70 62q7-10 14 0"/><path d="M53 70q3.5 5 7 1 3.5 4 7-1" stroke-width="3"/></g><path d="M55 74q5 3 10 0 0 9-5 9t-5-9Z" fill="#F0808F"/><ellipse cx="32" cy="72" rx="6" ry="3.6" fill="#FFB9C6"/><ellipse cx="88" cy="72" rx="6" ry="3.6" fill="#FFB9C6"/></svg>' };
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);

let ov = null, el = null, bar = null, hooks = {}, M = null, VN = null;
let payGem = false;   // จ่ายด้วยอัญมณีชมพู (ปุ่มลูกศรสลับข้างยอดรวม แบบเดียวกับร้านออนไลน์ · ผู้ใช้ 22 ธ.ค.)
const amt = (gold) => (payGem ? gemCost(gold) : gold), IC = () => (payGem ? GEM : COIN), money = (gold) => IC() + fmt(amt(gold));
const swapBtn = `<button type="button" class="ct-swap" title="ทอง ${GEM_RATE} = อัญมณี 1">${SWAP}</button>`;
let page = 'menu', cat = '', who = 'mine', pick = { mine: {}, gift: {} }, busy = false, note = '', doneT = 0, opener = null;
const $ = (s) => el.querySelector(s);
const list = (side) => VN.cats.map((c) => pick[side][c.id]).filter(Boolean);
export const tabletOpen = () => !!ov && !ov.classList.contains('hidden');
/** กำลังโชว์หน้า "จ่ายเงินแล้ว" อยู่ (ปิดเองในครู่เดียว) */
export const tabletDone = () => page === 'done' || busy;

function build() {
  ov = document.createElement('div');
  ov.className = 'ov hidden mpad-ov';
  ov.innerHTML = `
  <div class="mpad" role="dialog" aria-modal="true" aria-labelledby="ctTitle" tabindex="-1">
    <div class="mp-scr">
      ${WAVE}
      <header class="mp-head">
        <img class="mp-logo" alt="" draggable="false">
        <div><h2 id="ctTitle"></h2><small class="mp-table"></small></div>
        <span class="ct-gold"><i></i><b></b></span>
      </header>
      <section class="mp-menu">
        <nav class="mp-cats" role="tablist" aria-label="หมวดเมนู"></nav>
        <div class="mp-grid" role="tabpanel"></div>
        <aside class="mp-note mp-tray" aria-label="รายการที่เลือก">
          <h3>รายการที่เลือก</h3><small>เลือกได้หมวดละ 1 อย่าง</small>
          <i class="mp-bow" aria-hidden="true"></i>
          <div class="mp-seg" role="tablist" aria-label="สั่งให้ใคร"><button type="button" role="tab" data-who="mine">ของฉัน</button><button type="button" role="tab" data-who="gift">ของเพื่อน</button></div>
          <ul class="mp-slots"></ul>
          <div class="mp-friend"></div>
          <p class="mp-msg" role="alert"></p>
          <div class="mp-sum"><span>รวม</span><span class="ct-pr">${swapBtn}<b></b></span></div>
          <button type="button" class="ct-btn mint mp-check">เช็คบิล</button>
        </aside>
      </section>
      <section class="mp-bill">
        <button type="button" class="mp-back">${ARROW}<span>แก้เมนู</span></button>
        <div class="mp-note mp-paper">
          <h3>ใบเช็คบิล</h3>
          <i class="mp-bow" aria-hidden="true"></i>
          <div class="mp-lines"></div>
          <p class="mp-msg" role="alert"></p>
          <div class="mp-tot"><span>รวมทั้งหมด</span><span class="ct-pr">${swapBtn}<b></b></span></div>
          <div class="mp-left"><span></span><b></b></div>
          <button type="button" class="ct-btn gold mp-pay"></button>
        </div>
      </section>
      <section class="mp-info">
        <span class="mp-bot"></span>
        <h3></h3><p></p>
        <div class="ct-row"></div>
      </section>
    </div>
    <img class="mp-frame" src="${FRAME}" alt="" draggable="false">
    <button type="button" class="mp-home" aria-label="ปิด" title="ปิด"></button>
    <button type="button" class="xbtn mp-x" aria-label="ปิด">${CLOSE}</button>
  </div>`;
  document.body.appendChild(ov);
  el = ov.querySelector('.mpad');
  ov.addEventListener('click', (e) => { if (e.target === ov && page !== 'done') closeTablet(); });
  new ResizeObserver(fitNames).observe($('.mp-slots')); document.fonts?.ready.then(fitNames);   // หมุนจอ / ฟอนต์มาทีหลัง: วัดใหม่
  const g = $('.mp-grid'); g.addEventListener('scroll', () => g.classList.toggle('end', g.scrollTop + g.clientHeight > g.scrollHeight - 8), { passive: true });
  for (const q of ['.mp-home', '.mp-x']) $(q).addEventListener('click', () => { hooks.sfx('click'); closeTablet(); });
  el.addEventListener('click', onClick);
  window.addEventListener('keydown', (e) => {
    if (!tabletOpen()) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (page === 'bill') go('menu'); else closeTablet(); }
    else if (e.code === 'Tab') trap(e);
  }, true);
}
/** แต่งแท็บเล็ตเป็นของร้าน v (ชื่อร้าน หมวด รูปหุ่น) */
function dress(v) {
  if (VN === v) return;
  VN = v; painted.cat = '';
  el.dataset.venue = v.id;
  $('#ctTitle').textContent = $('#ctTitle').dataset.t = v.title;
  const lg = $('.mp-logo'); if (lg.getAttribute('src') !== LOGO[v.id]) { const n = lg.cloneNode(); n.src = LOGO[v.id]; lg.replaceWith(n); }   // เปลี่ยนร้าน: ใช้ป้ายใหม่ทั้งชิ้น (เปลี่ยนแค่ src ตราร้านเดิมจะค้างจนกว่ารูปใหม่โหลดเสร็จ)
  $('.mp-cats').innerHTML = v.cats.map((c) => `<button type="button" role="tab" data-cat="${c.id}">${ico(c)}<span>${c.name}</span><i aria-hidden="true"></i></button>`).join('');
  $('.mp-cats').style.setProperty('--n', v.cats.length);
  if (typeof v.bot === 'function') $('.mp-bot').replaceChildren(v.bot()); else $('.mp-bot').innerHTML = BOT[v.bot];
}
/** Tab วนอยู่ในแท็บเล็ต ไม่หลุดไปปุ่มข้างหลัง */
function trap(e) {
  const f = [...el.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent);
  if (!f.length) return;
  const i = f.indexOf(document.activeElement);
  if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
}
function onClick(e) {
  const b = e.target.closest('button');
  if (!b || b.disabled || busy) return;
  const d = b.dataset;
  if (d.cat) { hooks.sfx('click'); cat = d.cat; $('.mp-grid').scrollTop = 0; $('.mp-grid').classList.remove('end'); paint(); }
  else if (d.who) { hooks.sfx('click'); who = d.who; paint(); }
  else if (d.dish) toggle(d.dish);
  else if (d.drop) { hooks.sfx('click'); delete pick[who][d.drop]; note = ''; paint(); }
  else if (d.slot) { hooks.sfx('click'); cat = d.slot; paint(); }
  else if (d.go) {
    hooks.sfx('click');
    if (d.go === 'close') closeTablet();
    else { if (d.go === 'off') { pick.gift = {}; who = 'mine'; } hooks.send({ a: d.go }); }
  } else if (b.matches('.ct-swap')) { hooks.sfx('pop'); payGem = !payGem; note = ''; painted.cat = ''; paint(); }
  else if (b.matches('.mp-check')) { hooks.sfx('click'); go('bill'); }
  else if (b.matches('.mp-back')) { hooks.sfx('click'); go('menu'); }
  else if (b.matches('.mp-pay')) pay();
}
function toggle(id) {
  const c = dish(id).cat, on = pick[who][c] === id;
  hooks.sfx(on ? 'click' : 'pop');
  if (on) delete pick[who][c]; else pick[who][c] = id;
  note = '';
  paint();
}
function go(p) { page = p; note = ''; paint(); (p === 'bill' ? $('.mp-pay') : $('.mp-check')).focus?.({ preventScroll: true }); }
async function pay() {
  busy = true; note = ''; paint();
  const r = await hooks.checkout(list('mine'), M?.inv === 'ok' ? list('gift') : [], payGem ? 'gems' : 'gold').catch(() => ({ ok: false, msg: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้งนะ' }));
  busy = false;
  if (!r.ok) { note = r.msg; hooks.sfx('boop'); paint(); return; }
  hooks.sfx('yum');
  page = 'done'; note = r.note || ''; pick = { mine: {}, gift: {} }; who = 'mine';
  paint();
  clearTimeout(doneT);
  doneT = setTimeout(() => { if (page === 'done') closeTablet(); }, note ? 2600 : 1500);
}

export function openTablet(model, h) {
  hooks = h; M = model;
  if (!ov) build();
  dress(M.venue);
  if (tabletOpen()) { paint(); return; }
  clearTimeout(doneT);
  page = 'menu'; cat = VN.first; who = 'mine'; note = ''; busy = false; pick = { mine: {}, gift: {} };
  opener = document.activeElement;
  hooks.onOpen();
  hooks.sfx('tabletOn');
  ov.classList.remove('hidden');
  el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  paint();
  el.focus({ preventScroll: true });
}
export function closeTablet() {
  if (!tabletOpen()) return;
  clearTimeout(doneT);
  page = 'menu'; busy = false;
  ov.classList.add('hidden');
  if (opener?.isConnected && opener !== document.body) opener.focus?.({ preventScroll: true });
  hooks.onClose();
}
/** สถานะลานเปลี่ยน (เพื่อนตอบ/ลุก/สั่งให้ · ทองเปลี่ยน) */
export function paintTablet(model) {
  M = model;
  if (M.inv !== 'ok' && (who === 'gift' || Object.keys(pick.gift).length)) { pick.gift = {}; who = 'mine'; if (page === 'bill' && !busy) { page = 'menu'; note = 'เพื่อนไม่ได้รอให้เลี้ยงแล้ว เช็ครายการใหม่อีกทีนะ'; } }
  if (M.inv === 'ok' && painted.inv === 'sent') who = 'gift';   // เพื่อนเพิ่งยอม = พาไปเลือกของเพื่อนเลย
  paint();
}

/** ชื่อเมนูในรายการที่เลือกอยู่บรรทัดเดียวเสมอ: อันไหนยาวเกินช่องย่อตัวหนังสือเฉพาะอันนั้น (ผู้ใช้ 2 ม.ค.) */
function fitNames() {
  for (const b of el.querySelectorAll('.mp-slots .nm b')) {
    b.style.fontSize = '';
    const w = b.clientWidth, need = b.scrollWidth;
    if (w && need > w) b.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(b).fontSize) * (w - 1) / need * 20) / 20}px`;
  }
}
const painted = { inv: '', cat: '' }, arts = new Map();
/** ภาพอาหาร: รูปจริงใน pics/ ก่อน · ยังไม่มี = ภาพที่วาดในเกม (อบครั้งเดียวต่อขนาด แล้วคัดลอก) */
function art(id, w) {
  if (PICS[id]) { const im = new Image(); im.src = PICS[id]; im.alt = ''; im.draggable = false; return im; }
  const key = id + w;
  let src = arts.get(key);
  if (!src) arts.set(key, (src = dishCanvas(id, w)));
  const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height; cv.getContext('2d').drawImage(src, 0, 0);
  cv.setAttribute('aria-hidden', 'true');
  return cv;
}
const setHTML = (n, h) => { if (n.__h !== h) { n.__h = h; n.innerHTML = h; return true; } return false; };
function paint() {
  if (!M) return;
  const f = M.friend, wait = page !== 'done' && !busy && (M.inv === 'asked' || M.inv === 'host'), pg = wait ? 'info' : page === 'done' ? 'info' : page;
  el.dataset.page = pg;
  el.dataset.t = M.ti;
  el.style.setProperty('--c1', VN.colors[M.ti]);
  $('.mp-table').textContent = M.table;
  el.classList.toggle('pay-gem', payGem); el.classList.toggle('two', M.inv === 'ok'); el.classList.toggle('pal', !!f);
  $('.ct-gold').setAttribute('aria-label', payGem ? 'อัญมณีที่มี' : 'ทองที่มี');
  setHTML($('.ct-gold i'), IC());
  $('.ct-gold b').textContent = fmt(payGem ? M.gems : M.gold);
  for (const b of el.querySelectorAll('.ct-swap')) { b.setAttribute('aria-pressed', String(payGem)); b.setAttribute('aria-label', payGem ? 'สลับไปจ่ายด้วยทอง' : 'สลับไปจ่ายด้วยอัญมณีชมพู'); b.disabled = busy; }
  if (pg === 'info') paintInfo(f);
  else if (pg === 'bill') paintBill(f);
  else paintMenu(f);
  painted.inv = M.inv;
}
function paintInfo(f) {
  const nm = esc(f?.name || 'เพื่อน'), S = page === 'done'
    ? ['จ่ายเงินเรียบร้อย!', note ? esc(note) : VN.paid, '']
    : M.inv === 'asked'
      ? [`${nm} อยากเลี้ยงอาหารคุณ`, 'ให้เพื่อนเลือกเมนูและจ่ายเงินให้ไหม?', '<button type="button" class="ct-btn plum" data-go="no">ขอสั่งเอง</button><button type="button" class="ct-btn pink" data-go="yes">ยอมรับ</button>']
      : ['เพื่อนของคุณกำลังจะสั่งอาหารให้', `รอ ${nm} เลือกเมนูสักครู่นะ`, '<button type="button" class="ct-btn plum" data-go="off">เปลี่ยนใจ ขอสั่งเอง</button>'];
  $('.mp-info h3').textContent = ''; $('.mp-info h3').insertAdjacentHTML('beforeend', S[0]);
  $('.mp-info p').innerHTML = S[1];
  setHTML($('.mp-info .ct-row'), S[2]);
  $('.mp-info').classList.toggle('wait', page !== 'done' && M.inv === 'host');
}
function paintMenu(f) {
  const two = M.inv === 'ok', mine = pick[who];
  for (const b of el.querySelectorAll('.mp-cats button')) { const on = b.dataset.cat === cat; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); b.classList.toggle('has', !!mine[b.dataset.cat]); }
  const grid = $('.mp-grid');
  if (painted.cat !== cat || !grid.firstChild) {
    painted.cat = cat;
    const cards = VN.menu.filter((m) => m.cat === cat);
    grid.classList.toggle('many', cards.length > 6);
    grid.replaceChildren(...cards.map((m) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mp-card'; b.dataset.dish = m.id; b.title = m.desc;
      b.innerHTML = `<span class="pic"></span><b${m.name.length > 22 ? ' class="long"' : ''}>${m.name}</b><em>${money(m.price)}</em><i class="tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m6 12.5 4 4 8-9" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i>`;
      b.querySelector('.pic').append(art(m.id, 260));
      return b;
    }));
  }
  for (const b of grid.children) { const on = mine[cat] === b.dataset.dish; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }
  // ใครเป็นเจ้าของรายการ
  for (const b of el.querySelectorAll('.mp-seg button')) {
    const on = b.dataset.who === who, n = list(b.dataset.who).length;
    b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on));
    b.textContent = (b.dataset.who === 'mine' ? 'ของฉัน' : 'ของเพื่อน') + (n ? ` (${n})` : '');
  }
  const slots = VN.cats.map((c) => { const m = dish(mine[c.id]); return m
    ? `<li class="full"><span class="th" data-art="${m.id}"></span><span class="nm"><b>${m.name}</b><em>${money(m.price)}</em></span><button type="button" class="mp-del" data-drop="${c.id}" aria-label="เอา${m.name}ออก">${CLOSE}</button></li>`
    : `<li><button type="button" data-slot="${c.id}"><span class="ic">${ico(c)}</span><span>เลือก${c.name}</span></button></li>`; }).join('');
  if (setHTML($('.mp-slots'), slots)) { for (const n of el.querySelectorAll('.mp-slots [data-art]')) n.append(art(n.dataset.art, 84)); fitNames(); }
  // เลี้ยงเพื่อน
  const all = [...list('mine'), ...(two ? list('gift') : [])], short = two && !list('gift').length;
  const nm = esc(f?.name || '');
  setHTML($('.mp-friend'), !f ? '' : f.eating ? `<p>${nm} กำลังทานอยู่</p>`
    : M.inv === 'sent' ? `<p class="dots">รอ ${nm} กดยอมรับ</p><button type="button" class="ct-btn plum sm" data-go="off">ยกเลิก</button>`
      : two ? `<p>${short ? 'เลือกให้เพื่อน อย่างน้อย 1 อย่าง' : 'เลี้ยง ' + nm}</p><button type="button" class="ct-btn plum sm" data-go="off">ไม่เลี้ยงแล้ว</button>`
        : `<p>นั่งกับ ${nm}</p><button type="button" class="ct-btn pink sm" data-go="ask">สั่งให้เพื่อนด้วย</button>`);
  $('.mp-sum b').innerHTML = money(priceOf(all));
  $('.mp-check').disabled = !all.length || short || M.inv === 'sent';
  const m = $('.mp-tray .mp-msg'); m.textContent = note; m.classList.toggle('on', !!note);
}
function paintBill(f) {
  const two = M.inv === 'ok', groups = [['ของฉัน', list('mine')], ...(two ? [[`ของ ${f?.name || 'เพื่อน'}`, list('gift')]] : [])].filter(([, l]) => l.length), sum = priceOf(groups.flatMap(([, l]) => l)), have = payGem ? M.gems : M.gold, unit = payGem ? 'อัญมณี' : 'ทอง', poor = have < amt(sum);
  setHTML($('.mp-lines'), groups.map(([h, l]) => `${groups.length > 1 || two ? `<h4>${esc(h)}</h4>` : ''}<ul>${l.map((id) => `<li><span>${dish(id).name}</span><b>${fmt(amt(dish(id).price))}</b></li>`).join('')}</ul>`).join(''));
  $('.mp-tot b').innerHTML = money(sum);
  $('.mp-left').classList.toggle('poor', poor);
  $('.mp-left span').textContent = unit + (poor ? 'ยังขาดอีก' : 'คงเหลือหลังจ่าย');
  $('.mp-left b').textContent = fmt(Math.abs(have - amt(sum)));
  const p = $('.mp-pay'); p.disabled = poor || busy; p.innerHTML = busy ? 'กำลังจ่าย…' : `จ่ายเงิน ${money(sum)}`;
  $('.mp-back').disabled = busy;
  const m = $('.mp-bill .mp-msg'); m.textContent = note; m.classList.toggle('on', !!note);
}

// ── แถบเล็กบนจอระหว่างนั่งโต๊ะ ─────────────────────────────────────
let barKey = '', barOwner = '';
/** owner = ร้านที่เรียก — ร้านที่น้องไม่ได้นั่งอยู่ (m ว่าง) ต้องไม่ไปซ่อนแถบของอีกร้าน */
export function paintBar(m, h, owner = '') {
  if (!m && owner !== barOwner) return;
  barOwner = owner; barH = h;
  if (!m) { if (bar && barKey) { barKey = ''; bar.classList.add('hidden'); document.body.classList.remove('cafe-bar-on'); } return; }
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'cafeBar'; bar.className = 'cafe-bar hidden'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'โต๊ะอาหารของฉัน');
    document.body.appendChild(bar);
    for (const u of [FRAME, ...Object.values(LOGO)]) new Image().src = u;   // นั่งโต๊ะแล้ว: โหลดกรอบเครื่องกับตราร้านไว้ก่อน เปิดเมนูแล้วขึ้นพร้อมกัน
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.dataset.open) { barH.sfx('click'); openTablet(barM, barH); }
      else if (b.dataset.i != null) { barH.sfx('pop'); barH.send({ a: 'pick', i: +b.dataset.i }); }
    });
  }
  barM = m;
  const key = m.venue.id + m.ti + m.phase + m.say + m.food.map((f) => f.id + +f.on).join();
  if (key !== barKey) {
    barKey = key;
    bar.classList.remove('hidden'); document.body.classList.add('cafe-bar-on');
    bar.innerHTML = m.phase === 'menu' ? `<button type="button" class="ct-btn mint cb-open" data-open="1">${ico(m.venue.cats.find((c) => c.id === m.venue.first))}สั่งอาหาร</button>`
      : `<span class="cb-say">${m.phase === 'serve' ? m.say || 'หุ่นยนต์กำลังมาเสิร์ฟ' : m.phase === 'eat' ? (m.food.length > 1 ? 'แตะเพื่อเลือกจานที่จะกิน' : 'กำลังทาน') : 'อิ่มแล้ว! หุ่นยนต์จะมาเก็บโต๊ะ'}</span>${m.food.map((f) => `<button type="button" class="cb-dish" data-i="${f.i}" aria-label="กิน${dish(f.id).name}"><span></span></button>`).join('')}`;
    m.food.forEach((f, i) => bar.querySelectorAll('.cb-dish span')[i]?.append(art(f.id, 64)));
  }
  bar.querySelectorAll('.cb-dish').forEach((b, i) => {
    const f = m.food[i], p = String(Math.round(f.e * 100));
    if (b.dataset.p !== p) { b.dataset.p = p; b.style.setProperty('--p', p); }
    b.classList.toggle('cur', f.cur); b.classList.toggle('off', !f.on); b.classList.toggle('fin', f.e >= 1);
    b.disabled = m.phase !== 'eat' || !f.on || f.cur || f.e >= 1;
  });
}
let barM = null, barH = null;
