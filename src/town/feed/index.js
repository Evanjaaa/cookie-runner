// src/town/feed/index.js — หน้าให้อาหารน้องแมว (ผู้ใช้ 17 ธ.ค. 2026 ส่งแบบ 5 ภาพ)
//   หน้า 1 เลือกน้อง (แตะชาม / เลือกทุกตัว · ตัวที่ยังอิ่มอยู่จาง + บอกเวลาที่เหลือ) → หน้า 2 กระเป๋าคลังอาหาร + เทข้าวเม็ดจริง ๆ / หั่นปลาแบ่ง
//   → ครบทุกชาม "พร้อมเสิร์ฟ" → ม่านวงกลมหุบกลับไปเห็นน้องวิ่งมากินในห้อง
// ไฟล์นี้ = ปุ่ม/ตัวหนังสือ (DOM) + ลำดับการเล่น · ภาพเคลื่อนไหว = scene.js · กติกา = logic.js · ข้อมูลน้อง/กระเป๋า = source.js (ส่งเข้ามาทาง opts.src)
import { quality, framePacer, onQuality } from '../../graphics.js';
import { ART, artUrl, loadArt, loadRoom, rawImg, setArtLight, img, litReady, dropLit } from './art.js';
import { readLight, roomNames, composeRoom, composeBeam } from '../care-light.js';
import { MENU, stockOf, boxNow, fmtWait } from './logic.js';
import { createScene } from './scene.js';
import { clearSprites } from './cat-sprites.js';
import { svgBitmap } from '../svg-bitmap.js';
import './feed.css';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nong = (name) => (/^น้อง/.test(name) ? name : `น้อง${name}`);
/** สองวลีที่ตัดบรรทัดได้เฉพาะรอยต่อ (กันคำเดี่ยวตกบรรทัด) */
const two = (a, b) => `<span>${a}</span>${b ? ` <span>${b}</span>` : ''}`;
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8 10 18 19.5 6.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" width="56%" height="56%" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CLOCHE = '<svg viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="#FF8DB8" stroke-width="4" stroke-linecap="round"><path class="st1" d="M29 22c-5-5 4-8 0-14"/><path class="st2" d="M40 20c-5-5 4-9 0-16"/><path class="st3" d="M51 22c-5-5 4-8 0-14"/></g><circle cx="40" cy="31" r="5" fill="#FF7FAE"/><path d="M10 62a30 27 0 0 1 60 0Z" fill="#FF86B3"/><path d="M19 55a22 20 0 0 1 15-15" fill="none" stroke="#FFD3E4" stroke-width="5" stroke-linecap="round"/><rect x="4" y="65" width="72" height="8" rx="4" fill="#FF7FAE"/></svg>';

const HTML = `
<div class="fdp-bg" aria-hidden="true"><canvas width="1" height="1"></canvas></div>
<canvas class="fdp-cv"></canvas>
<div class="fdp-bg fdp-beam" aria-hidden="true"><canvas width="1" height="1"></canvas></div>
<header class="fdp-head h1"><h2>เวลาอาหารของน้อง ๆ<i>${CLOCHE}</i></h2><p class="fdp-sub"></p></header>
<header class="fdp-head h2"><b class="fdp-say" aria-live="polite"></b><button type="button" class="fdp-btn sun fdp-mode" aria-pressed="false"></button></header>
<div class="fdp-tags"></div>
<div class="fdp-foot"><button type="button" class="fdp-btn sun fdp-all"></button></div>
<button type="button" class="fdp-next" disabled><svg viewBox="0 0 300 128" aria-hidden="true"><defs><linearGradient id="fdpA" x1="0" x2="1"><stop offset="0" class="s0"/><stop offset=".55" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="fdpB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".8" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="fdpC" x1="0" x2="0" y1="0" y2="1"><stop offset=".46" class="d" stop-opacity="0"/><stop offset=".9" class="d" stop-opacity=".62"/><stop offset="1" class="d" stop-opacity=".42"/></linearGradient><radialGradient id="fdpD" cx=".5" cy="1.06" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<path id="fdpP" d="M16 7H226a13 13 0 0 1 9 4L290 57a10 10 0 0 1 0 14L235 117a13 13 0 0 1-9 4H16a8 8 0 0 1-7-12L37 70a10 10 0 0 0 0-12L9 19A8 8 0 0 1 16 7Z" fill="url(#fdpA)"/><use href="#fdpP" style="fill:url(#fdpC)"/><use href="#fdpP" style="fill:url(#fdpD)"/><path d="M16 7H226a13 13 0 0 1 9 4L290 57a10 10 0 0 1 0 14L235 117a13 13 0 0 1-9 4H16a8 8 0 0 1-7-12L37 70a10 10 0 0 0 0-12L9 19A8 8 0 0 1 16 7Z" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="4.5"/><path d="M29 15H221a11 11 0 0 1 8 3L258 43Q250 52 236 52H54Q46 52 42 46L25 22A4.500 4.500 0 0 1 29 15Z" fill="url(#fdpB)"/><circle cx="48" cy="26" r="5" fill="#fff" fill-opacity=".95"/><circle cx="63" cy="22" r="2.600" fill="#fff" fill-opacity=".85"/></svg><span>ไปให้อาหาร</span></button>
<section class="fdp-bag" aria-label="กระเป๋าคลังอาหาร"><div class="fdp-lid"><h3>กระเป๋าคลังอาหาร</h3><small>เสบียงอาหารน้องแมว แตะเลือกให้อาหารได้เลยนะ</small></div>
  <div class="fdp-body"><div class="fdp-in"><span class="fdp-chip"></span><div class="fdp-foods" role="group" aria-label="อาหารในกระเป๋า"></div><p class="fdp-none">ยังไม่มีอาหารเลย<br>สั่งจากเหมียวช็อปได้ที่ตะกร้าข้างล่าง</p><div class="fdp-shoprow"><button type="button" class="fdp-shop"><span>สั่งซื้ออาหารเพิ่มคลิกเลย</span><i aria-hidden="true"></i></button></div></div></div></section>
<div class="fdp-gauge" aria-live="off"><strong></strong><small></small><b></b><span class="bar"><i></i></span><em></em></div>
<span class="fdp-hold" aria-hidden="true"></span>
<div class="fdp-fin" aria-live="polite"><b>พร้อมเสิร์ฟแล้ว!</b><small>น้อง ๆ กำลังวิ่งมากินแล้วนะ</small></div>
<button type="button" class="backbtn fdp-back" aria-label="ย้อนกลับ">${BACK}</button>`;

let root = null, $ = null, scene = null, O = null, raf = 0, last = 0, timer = 0;
let page = 1, menu = null, together = false, covering = false, closing = false, ending = false, opened = 0;
let pend = {}, chain = Promise.resolve(), served = [], tags = [], gram = 0;
let bgs = [], light = null, bgKey = '', beamO = -1, still = false, jobs = [], rest = 0;
const pace = framePacer();
const sfx = (n, ...a) => O?.sfx?.(n, ...a);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount() {
  root = document.getElementById('feedOv');
  root.innerHTML = HTML;
  $ = (q) => root.querySelector(q);
  bgs = [...root.querySelectorAll('.fdp-bg')];
  scene = createScene({
    cv: $('.fdp-cv'), sfx,
    on: {
      tap: toggle,
      meals: (m) => mealsOf(m),
      half: (m) => O.src.half(m.id),
      frac: () => (menu?.kind === 'pour' ? boxNow(menu, nOf(menu), gram).frac || 1 : 1),
      progress: (g) => { gram = g; gauge(); },
      served: serve,
      turn: () => { gram = 0; layTags(); say(); gauge(); },
      touch: () => { modeBtn(); gauge(); },
      cut: () => { modeBtn(); },
      empty: ranOut,
      allDone: finish,
    },
  });
  $('.fdp-back').addEventListener('click', () => { sfx('click'); back(); });
  $('.fdp-all').addEventListener('click', pickAll);
  $('.fdp-next').addEventListener('click', toPour);
  $('.fdp-mode').addEventListener('click', (e) => { if (e.detail) e.currentTarget.blur(); toggleMode(); });
  $('.fdp-foods').addEventListener('click', (e) => { const b = e.target.closest('.fdp-food'); if (b) { if (e.detail) b.blur(); chooseFood(b.dataset.id, b); } });   // คลิกด้วยเมาส์แล้วปล่อยโฟกัส ไม่งั้นกด Space เทไม่ได้
  $('.fdp-shop').addEventListener('click', () => { if (ending) return; sfx('click'); const go = O.onShop; shut(() => go?.()); });
  const keys = (down) => (e) => {
    if (!feedOpen() || closing) return;
    if (e.code === 'Space' || e.code === 'Enter') { if (page !== 2 || e.target.closest?.('button')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) scene.hold(down); }
  };
  window.addEventListener('keydown', keys(true), true);
  window.addEventListener('keyup', keys(false), true);
  window.addEventListener('blur', () => scene.hold(false));
  window.addEventListener('resize', () => { if (feedOpen()) size(); });
  onQuality(() => { if (feedOpen()) size(); });
}

// ═══════════════ ขนาดจอ ═══════════════
function size() {
  const W = root.clientWidth, H = root.clientHeight, u = Math.min(H / 1031, W / 1760);
  root.style.setProperty('--u', `${u}px`);
  const bag = Math.round(Math.min(748, Math.max(640, (W / u) * 0.352)));
  root.style.setProperty('--bagw', bag); root.style.setProperty('--lift', Math.max(0, H / u - 1031) * 0.3);
  scene.resize(W, H, Math.min(quality('room').scale, window.devicePixelRatio || 1), (bag + 72) * u);
  const R = ART.kitchen, k = Math.max(1, (H / u) / R.h) * u;
  for (const el of bgs) { el.firstElementChild.style.width = `${R.w * k}px`; el.firstElementChild.style.height = `${R.h * k}px`; }
  bgK = { k, span: R.w * k - W }; bgX = null;
  const ico = Math.ceil(Math.max(24, 54 * u) * Math.min(3, window.devicePixelRatio || 1)); if (ico !== icoPx) { icoPx = ico; svgBitmap($('.fdp-shop i'), O.basket, ico); }
  layTags();
}
let bgK = { k: 1, span: 0 }, bgX = null, icoPx = 0;

// ═══════════════ หน้า 1: เลือกน้อง ═══════════════
function listCats() {
  return O.src.cats().map((c) => ({ ...c, ...O.src.state(c) }));
}
function buildTags() {
  const box = $('.fdp-tags'); box.replaceChildren();
  tags = scene.actors.map((a) => {
    const el = document.createElement('div'); el.className = 'fdp-tag'; el.dataset.c = a.bowl % 5;
    el.innerHTML = `<div class="fdp-card"><p></p><span class="fdp-meals"></span></div><button type="button" class="fdp-hit"><i class="fdp-chk">${TICK}</i></button><span class="fdp-wait"></span><span class="fdp-pill"><i>${TICK}</i><b></b></span>`;
    const q = (s) => el.querySelector(s), t = { a, el, card: q('.fdp-card'), hit: q('.fdp-hit'), wait: q('.fdp-wait'), pill: q('.fdp-pill') };
    t.hit.addEventListener('click', () => toggle(a));
    box.append(el);
    return t;
  });
  tags.forEach(paintTag);
}
function paintTag(t) {
  const { a } = t, off = a.st !== 'ok', m = a.meals;
  t.el.classList.toggle('off', off); t.el.classList.toggle('on', !!a.sel);
  t.card.firstElementChild.innerHTML = `<span>${a.st === 'dish' ? 'มีข้าวในชามแล้ว' : m.left > 0 ? `เหลือกินข้าวอีก ${m.left} มื้อ` : `กินข้าวครบ ${m.goal} มื้อแล้ว`}</span>`;   // ชื่อน้องอยู่ที่ป้ายชามแล้ว (ผู้ใช้ 17 ธ.ค. ให้ตัด "วันนี้น้อง…" ออก)
  t.card.lastElementChild.innerHTML = Array.from({ length: m.goal }, (_, i) => `<i class="${i < m.done ? 'ok' : ''}">${i < m.done ? TICK : ''}</i>`).join('');
  t.wait.textContent = a.st === 'wait' ? fmtWait(a.wait) : a.st === 'dish' ? 'มีข้าวแล้ว' : '';
  t.pill.classList.toggle('done', !!a.fed && page === 2);
  t.hit.setAttribute('aria-pressed', String(!!a.sel));
  t.hit.setAttribute('aria-label', `${a.name} · ${a.st === 'wait' ? `ยังอิ่มอยู่ อีก ${fmtWait(a.wait)}` : a.st === 'dish' ? 'มีข้าวในชามแล้ว' : `วันนี้เหลืออีก ${m.left} มื้อ`}`);
}
/** ป้าย/การ์ดตามตำแหน่งชาม (เรียกทุกเฟรม — เขียนเฉพาะตอนขยับจริง) */
function placeTags() {
  const u = scene.u;
  for (const t of tags) {
    const { a } = t, s = a.s, B = ART.bowl, top = a.y - (B.bot - B.oy) * s, vis = a.alpha > 0.02 || page === 1;
    const cut = page === 2 && menu?.kind === 'cut' && !ending, key = `${a.x.toFixed(1)}|${a.y.toFixed(1)}|${s.toFixed(3)}|${a.cat.x.toFixed(1)}|${a.cat.y.toFixed(1)}|${vis}|${cut}|${u}|${page}|${ending}`;
    if (key === t.key) continue;
    t.key = key;
    t.el.style.visibility = vis ? '' : 'hidden';
    const at = (el, x, y) => { el.style.transform = `translate(${(x * u).toFixed(2)}px, ${(y * u).toFixed(2)}px)`; };
    at(t.pill, a.x, cut ? a.y - 96 * s : a.y + 12);   // ตอนหั่น: ป้ายเล็กอยู่บนตัวชาม ไม่ชนเขียงกับมีด
    t.pill.style.setProperty('--k', cut ? Math.max(0.56, Math.min(0.64, s)) : page === 2 && !ending ? Math.max(0.7, Math.min(0.92, s * 1.15)) : wide());
    if (page !== 1) continue;
    at(t.wait, a.x, top + 6 * s);
    at(t.hit, a.x, a.y); t.hit.style.setProperty('--s', s);
    if (a.side) at(t.card, a.tx - 124, a.ty - 302 * a.ts - t.ch + 10); else at(t.card, a.tx - t.cw / 2, Math.max(226, a.cat.ty - 352 * a.cat.ts - t.ch - 18));
  }
}
const MEAS = document.createElement('canvas').getContext('2d');
/** ขนาดป้ายชื่อหน้าเลือก/หน้าจบ: 4-5 ตัวย่อลงตามชาม */
const wide = () => ((ending ? scene.queue : scene.actors).length > 3 ? 0.8 : 0.94);
/** ป้ายชื่อชาม: ที่พอ = "ชามของน้องไข่มุก" · ที่แคบ (หลายตัว) = ชื่ออย่างเดียว ไม่ตัดคำด้วยจุดไข่ปลา */
function pillText() {
  const u = scene.u, k = page === 1 || ending ? wide() : 0.8, list = tags.filter((t) => page === 1 || t.a.q != null);
  MEAS.font = `700 ${Math.max(11, u * 34 * k)}px Mali, sans-serif`;
  const fit = ({ a }) => MEAS.measureText(`ชามของ${nong(a.name)}`).width + (56 * k + (page === 2 ? 52 : 0)) * u < (a.pitch - 12) * u;
  const all = list.every(fit), solo = page === 2 && !ending && !together && menu?.kind !== 'cut';   // เทีละชาม: ชามใต้ถุงใบใหญ่ = ชื่อเต็มได้ แม้ใบที่รอคิวจะแคบ
  for (const t of tags) t.pill.lastElementChild.textContent = (solo ? fit(t) : all) ? `ชามของ${nong(t.a.name)}` : t.a.name;
}
function layTags() {
  pillText();
  for (const t of tags) { const { a } = t; t.key = ''; t.card.classList.toggle('side', !!a.side); t.card.classList.toggle('big', tags.length < 4); t.el.style.setProperty('--pw', Math.max(150, a.pitch - 8)); }
  for (const t of tags) { t.cw = t.card.offsetWidth / scene.u; t.ch = t.card.offsetHeight / scene.u; }   // เขียนให้ครบก่อนค่อยวัดรวดเดียว
}
function toggle(a) {
  if (closing || page !== 1) return;
  if (a.st !== 'ok') {
    sfx('boop'); scene.shake(a);
    O.toast?.(a.st === 'wait' ? `${a.name}ยังอิ่มอยู่เลย อีก ${fmtWait(a.wait)} ค่อยมาให้ใหม่นะ` : `ในชามของ${nong(a.name)}ยังมีข้าวอยู่ รอน้องกินให้หมดก่อนนะ`);
    return;
  }
  scene.select(a, !a.sel);
  sfx(a.sel ? 'pop' : 'tick'); if (a.sel) sfx('kitMeow', 1 + (a.bowl % 3) * 0.08);
  paintTag(tags.find((t) => t.a === a)); foot();
}
const can = () => scene.actors.filter((a) => a.st === 'ok');
function pickAll() {
  const list = can(); if (!list.length) { sfx('boop'); O.toast?.('ตอนนี้น้อง ๆ ยังอิ่มกันอยู่เลย ไว้มาใหม่นะ'); return; }
  const on = !list.every((a) => a.sel);
  sfx(on ? 'fillDone' : 'tick');
  list.forEach((a, i) => { if (a.sel !== on) setTimeout(() => { if (page === 1 && feedOpen()) { scene.select(a, on); paintTag(tags.find((t) => t.a === a)); foot(); } }, on ? i * 70 : 0); });
}
function foot() {
  const list = can(), sel = list.filter((a) => a.sel), all = list.length > 0 && sel.length === list.length;
  const b = $('.fdp-all'); b.innerHTML = all ? `<i>${TICK}</i>เลือกครบทุกตัวแล้ว` : 'เลือกน้องทุกตัว'; b.classList.toggle('on', all); b.classList.toggle('dim', !list.length);
  b.setAttribute('aria-pressed', String(all));
  const n = $('.fdp-next'); n.disabled = !sel.length;
  b.parentElement.classList.toggle('gone', scene.actors.length < 2);
}
function subtitle() {
  const n = scene.actors.length, miss = O.src.noBowl?.() || [];
  $('.fdp-sub').textContent = !n ? 'ยังไม่มีน้องในห้องนี้ ไปเปิดตู้กาช่าหรือรับเลี้ยงน้องที่หน้าแรกของเกมก่อนนะ'
    : !can().length ? 'ตอนนี้น้อง ๆ อิ่มกันหมดแล้ว ไว้แวะมาใหม่ตอนน้องหิวนะ'
      : n === 1 ? 'แตะชามข้าวของน้อง แล้วไปให้อาหารกันเลย'
        : `เลือกน้องแมวเพื่อให้อาหารน้องหรือเลือกทั้งน้องแมวพร้อมกันทั้งหมดก็ได้นะ${miss.length ? ` (${miss.join(' ')} ยังไม่มีชาม)` : ''}`;
}
/** เวลาที่เหลือเดินจริงระหว่างเปิดหน้าค้างไว้ */
function refreshWait() {
  if (page !== 1 || closing) return;
  let ch = false;
  for (const t of tags) { const { a } = t; if (a.st !== 'wait') continue; const s = O.src.state(a); if (s.st !== a.st || s.wait !== a.wait) { Object.assign(a, s); paintTag(t); ch = true; } }
  if (ch) { foot(); subtitle(); }
}

// ═══════════════ หน้า 2: เท / หั่น ═══════════════
const nOf = (m) => Math.max(0, O.src.bag(m.id) - (pend[m.id] || 0));
const stock = (m) => stockOf(m, nOf(m), O.src.half(m.id));
const mealsOf = (m) => stock(m).meals;

function setPage(p) { page = p; root.dataset.page = p; $('.fdp-back').setAttribute('aria-label', p === 2 ? 'กลับไปเลือกน้อง' : 'ปิดหน้าให้อาหาร'); }
function toPour() {
  const list = scene.actors.filter((a) => a.sel); if (page !== 1 || !list.length || closing) return;   // กดรัวตอนกำลังเปลี่ยนหน้า = นับครั้งเดียว
  sfx('warp');
  together = false; menu = null; gram = 0;
  scene.setTogether(false); scene.feed(list); setPage(2);
  layTags(); tags.forEach(paintTag);
  bagList(); modeBtn(); say(); gauge();
  // เมนูแรก = ของที่มีอยู่ชิ้นแรก (ข้าวเม็ดก่อน) ลอยออกจากกระเป๋ามาให้เลย
  const first = MENU.find((m) => mealsOf(m) > 0);
  if (first) setTimeout(() => { if (page === 2 && !menu && feedOpen()) chooseFood(first.id, null, true); }, 520);
}
function back() {
  if (closing || ending) return;
  if (page === 1) { shut(); return; }
  setPage(1); menu = null; gram = 0; scene.back();
  for (const t of tags) { const { a } = t; Object.assign(a, O.src.state(a)); if (a.fed) { a.st = 'dish'; a.dish = a.fed.dish; a.meals = O.src.state(a).meals; } paintTag(t); }
  layTags(); foot(); subtitle(); modeBtn(); gauge();
}
function bagList() {
  const list = MENU.filter((m) => mealsOf(m) > 0), box = $('.fdp-foods');
  $('.fdp-chip').innerHTML = `อาหาร <i>${list.length}</i>`;
  $('.fdp-bag').classList.toggle('empty', !list.length);
  // อัปเดตการ์ดเดิม (ไม่สร้างใหม่ทุกครั้ง การ์ดจะได้ไม่กะพริบ)
  for (const b of [...box.children]) if (!list.some((m) => m.id === b.dataset.id)) b.remove();
  list.forEach((m, i) => {
    let b = box.querySelector(`[data-id="${m.id}"]`);
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'fdp-food'; b.dataset.id = m.id;
      const pic = m.kind === 'pour' ? `<img src="${artUrl(`${m.art}-shut`)}" alt="" draggable="false">` : `<img class="wide" src="${artUrl(`${m.art}-0`)}" alt="" draggable="false">`;
      b.innerHTML = `<span class="ic"><span class="pic">${pic}</span><b>${esc(m.name)}</b></span>`; b.firstElementChild.append(document.createElement('em'));   // รายละเอียดอยู่ในกรอบด้านข้างตอนกดเลือก (gauge · ผู้ใช้ 17 ธ.ค.)
    }
    if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null);
    const s = stock(m);
    b.setAttribute('aria-label', `${m.name} ${m.kind === 'pour' ? m.box : ''} ได้อีก ${s.meals} มื้อ`);
    b.querySelector('em').textContent = `×${m.kind === 'pour' ? s.boxes : s.n + (s.half ? 1 : 0)}`;
    b.classList.toggle('on', menu?.id === m.id); b.setAttribute('aria-pressed', String(menu?.id === m.id));
  });
}
function chooseFood(id, el, auto) {
  const m = MENU.find((q) => q.id === id);
  if (!m || closing || ending || m.id === menu?.id) return;
  if (scene.started && scene.cutPhase !== 'serve' && menu) { sfx('boop'); O.toast?.(menu.kind === 'pour' ? 'เทชามนี้ให้เต็มก่อน แล้วค่อยเปลี่ยนเมนูนะ' : 'หั่นชิ้นนี้ให้เสร็จก่อนนะ'); return; }
  if (scene.busy) return;
  if (together && mealsOf(m) < left()) { setMode(false); if (!auto) O.toast?.(`${m.name}เหลือ ${mealsOf(m)} มื้อ ไม่พอครบทุกชาม เลยให้ทีละชามนะ`); }
  menu = m; gram = 0;
  if (!auto) sfx('pop');
  const r = (el || root.querySelector(`.fdp-food[data-id="${id}"]`))?.getBoundingClientRect(), R = root.getBoundingClientRect();
  scene.setFood(m, r ? { x: (r.left + r.width / 2 - R.left) / scene.u, y: (r.top + r.height / 2 - R.top) / scene.u } : null);
  layTags(); bagList(); say(); gauge(); modeBtn();
}
const left = () => scene.queue.filter((a) => !a.fed).length;
function say() {
  const a = scene.cur, n = scene.queue.length, i = scene.queue.filter((q) => q.fed).length + 1, who = a && n > 1 && !together ? `<small>ชามที่ ${Math.min(i, n)} จาก ${n} · ${esc(nong(a.name))}</small>` : together && n > 1 ? `<small>ให้พร้อมกัน ${left()} ชาม</small>` : '';
  $('.fdp-say').innerHTML = (!menu && !MENU.some((m) => mealsOf(m) > 0) ? 'อาหารหมดแล้ว สั่งเพิ่มที่ตะกร้าได้เลยนะ' : menu?.kind === 'cut' ? `หั่น${menu.id === 'fish' ? 'ปลาทู' : 'แซลมอน'}แบ่งให้น้องแมวได้เลย &gt;&lt;` : 'เทอาหารให้น้องแมวได้เลย &gt;&lt;') + who;
}
function setMode(v) { together = v; scene.setTogether(v); modeBtn(); layTags(); say(); gauge(); }
function toggleMode() {
  if (closing || ending) return;
  if (scene.modeLock || scene.busy) { sfx('boop'); O.toast?.('เริ่มให้อาหารแล้ว เปลี่ยนแบบได้ตอนขึ้นชามใหม่นะ'); return; }
  const v = !together;
  if (v && menu && mealsOf(menu) < left()) { sfx('boop'); O.toast?.(`${menu.name}เหลือ ${mealsOf(menu)} มื้อ ไม่พอครบ ${left()} ชาม ให้ทีละชามก่อนนะ`); return; }
  sfx(v ? 'fillDone' : 'tick'); setMode(v);
}
let lockSeen = false;
function modeBtn() {
  const b = $('.fdp-mode'), n = page === 2 ? left() : 0;
  b.classList.toggle('gone', !menu || scene.queue.length < 2 || (n < 2 && !together)); b.classList.toggle('on', together); b.setAttribute('aria-pressed', String(together));
  b.innerHTML = together ? `<i>${TICK}</i>กำลังให้พร้อมกันทุกตัว` : 'ให้พร้อมกันทุกตัว';
  lockSeen = scene.modeLock; b.classList.toggle('dim', lockSeen);
}
/** ป้ายน้ำหนัก: เหลือกี่กรัม ได้อีกกี่มื้อ (เลขวิ่งตามเม็ดที่ไหลจริง) */
function gauge() {
  const el = $('.fdp-gauge'); el.classList.toggle('on', page === 2 && !!menu && !ending); el.classList.toggle('flat', menu?.kind === 'cut'); el.classList.toggle('side', menu?.kind === 'cut' && scene.queue.length > 1);
  if (!menu) return;
  const [nm, t, b, bar, e] = el.children;
  if (el.dataset.id !== menu.id) {   // เพิ่งกดเลือกเมนูนี้ → กรอบเด้งขึ้นมาพร้อมรายละเอียดของมัน
    el.dataset.id = menu.id; nm.textContent = menu.name;
    if (!reduced()) el.animate([{ opacity: 0, transform: `translateX(${-26 * scene.u}px) scale(.94)` }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  }
  if (menu.kind === 'pour') {
    const q = boxNow(menu, nOf(menu), gram);
    t.innerHTML = two(menu.box, q.more ? `+ อีก ${q.more} กล่อง` : ''); b.innerHTML = `เหลือ <i>${q.gram.toLocaleString('en-US')}</i> กรัม`; bar.firstElementChild.style.transform = `scaleX(${q.frac.toFixed(4)})`; e.textContent = q.gram ? `กล่องนี้ให้ได้อีก ${q.meals} มื้อ` : 'กล่องนี้หมดแล้ว';
  } else {
    const s = stock(menu); t.textContent = `1 ${menu.unit} = ${menu.parts} มื้อ`; b.innerHTML = `เหลือ <i>${s.n}</i> ${menu.unit}${s.half ? ' + ที่หั่นไว้' : ''}`; bar.firstElementChild.style.transform = `scaleX(${Math.min(1, s.meals / Math.max(8, s.meals)).toFixed(3)})`; e.textContent = `ให้ได้อีก ${s.meals} มื้อ`;
  }
  el.classList.toggle('low', menu.kind === 'pour' && mealsOf(menu) <= 2);
}
/** หนึ่งชามเสร็จ: หักของ + บันทึกให้น้อง (หักทีละชิ้นตามคิว — เซิร์ฟเวอร์ตอบช้าภาพก็ไม่สะดุด) */
function serve(a, m) {
  const src = O.src, log = served, half = src.half(m.id), boxes = m.kind === 'pour' ? stock(m).boxes : 0;
  gram = 0;
  const done = () => { const r = src.feed(a, m) || {}; log.push({ id: a.id, food: m.dish }); if (log.closed) log.closed(a.id, m.dish); else { scene.float(a, r.exp > 0 ? `+${r.exp} EXP` : 'อร่อย!'); } };
  const t = tags.find((q) => q.a === a); if (t) paintTag(t);
  if (m.kind === 'cut' && half > 0) { src.setHalf(m.id, half - 1); done(); } else {
    if (m.kind === 'cut') src.setHalf(m.id, m.parts - 1);
    pend[m.id] = (pend[m.id] || 0) + 1;
    chain = chain.then(() => src.use(m.id)).catch(() => ({ ok: false, msg: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' })).then((r) => {
      pend[m.id]--;
      if (r.ok) done(); else { if (m.kind === 'cut') src.setHalf(m.id, 0); O?.toast?.(`บันทึกชามของ${nong(a.name)}ไม่สำเร็จ — ${r.msg || 'ลองใหม่อีกครั้ง'}`); }
      if (feedOpen() && page === 2) { bagList(); gauge(); }
    });
  }
  bagList(); modeBtn(); gauge();
  // กล่องนี้หมดพอดี ยังมีกล่องใหม่ → แกะกล่องใหม่
  if (m.kind === 'pour' && boxes > 1 && stock(m).boxes < boxes && left() > 0) setTimeout(() => { if (page === 2 && menu === m && feedOpen()) { scene.newBox(); sfx('box'); O.toast?.('กล่องนี้หมดแล้ว แกะกล่องใหม่ให้เลย'); } }, 700);
}
/** ของเมนูนี้ไม่พอ → สลับไปเมนูที่ยังมี หรือเสิร์ฟเท่าที่ให้ไปแล้ว */
function ranOut(m, need) {
  if (mealsOf(m) > 0 && need > 1) { O.toast?.(`เหลือ ${mealsOf(m)} มื้อ ไม่พอ ${need} ชาม เลยให้ทีละชามนะ`); setMode(false); return; }
  const next = MENU.find((q) => q.id !== m.id && mealsOf(q) > 0);
  if (next) { O.toast?.(`${m.name}หมดแล้ว เปลี่ยนเป็น${next.name}ให้นะ`); setTimeout(() => { if (page === 2 && feedOpen()) chooseFood(next.id, null, true); }, 350); return; }
  menu = null; scene.setFood(null); bagList(); say(); gauge();
  if (scene.queue.some((a) => a.fed)) { O.toast?.('อาหารหมดแล้ว เสิร์ฟเท่าที่มีก่อนนะ'); setTimeout(() => { if (page === 2 && feedOpen()) finish(); }, 900); } else O.toast?.('อาหารหมดแล้ว สั่งเพิ่มที่ตะกร้าได้เลยนะ');
}
async function finish() {
  if (ending || closing) return;
  ending = true; root.classList.add('ending'); gauge(); sfx('yum');
  layTags();
  const p = scene.finale(); layTags();
  // เน็ตช้า: รอเซิร์ฟเวอร์บันทึกให้ครบทุกชามก่อนหุบม่าน (ไม่เกิน 4 วิ) น้องจะได้วิ่งมากินพร้อมกัน
  await p; await Promise.race([chain, new Promise((r) => setTimeout(r, 4000))]);
  shut();
}

// ═══════════════ แสงตามเวลา (care-light.js · ตัวเดียวกับหน้าอาบน้ำ) ═══════════════
/** อ่านครั้งเดียวตอนเปิดหน้า: เวลาเดียวกับห้องเลี้ยงน้อง + ระดับแสงในเมนู "ภาพ" · แสงเดิม = ใช้ครัวที่รวมไว้แล้วต่อ */
async function lightUp(my) {
  light = readLight(); setArtLight(light); scene.setLight(light); root.dataset.sky = light.night > 0.5 ? 'night' : light.dusk > 0.5 ? 'dusk' : 'day';
  const [room, beam] = bgs.map((el) => el.firstElementChild); if (bgKey === light.key) return;
  room.classList.remove('on'); beam.classList.remove('on');
  await loadRoom([...roomNames(light, ART.kitchen.base), ...(light.a > 0 ? ['suncloth'] : [])]); if (my !== opened) return;
  if (composeRoom(room, rawImg, light, ART.kitchen)) { bgKey = light.key; room.classList.add('on'); }
  composeBeam(beam, rawImg, light); beam.classList.toggle('on', light.a > 0);
}
/** ของที่ยังไม่อยู่บนจอ (ถุง เขียง มีด ปลา): ย้อมแสงทีละชิ้นตอนหน้าว่าง · กดไวกว่าที่เตรียมทัน = ทำตอนใช้ */
const LATER = ['pouch-s-shut', 'pouch-s-open', 'pouch-m-shut', 'pouch-m-open', 'board', 'knife', 'kibbles', ...['fish', 'salmon'].flatMap((f) => [`bed-${f}`, ...[0, 1, 2, 3, 4].map((i) => `${f}-${i}`)])];
function work(now) {
  if (now < rest || !covering || closing) return;
  while (jobs.length && litReady(jobs[0])) jobs.shift();
  if (!jobs.length) return;
  const t = performance.now(); img(jobs.shift()); rest = performance.now() + Math.max(50, (performance.now() - t) * 2);
}

// ═══════════════ วงจรเปิด/ปิด ═══════════════
function loop(now) {
  if (!feedOpen()) { raf = 0; return; }
  raf = requestAnimationFrame(loop);
  if (!pace(now, quality('room').fps)) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  scene.step(dt); scene.draw(); placeTags(); work(now);
  if (light?.a > 0) { const o = still ? 0.8 : Math.round((0.775 + 0.225 * Math.sin(now / 2865)) * 80) / 80; if (o !== beamO) { beamO = o; bgs[1].style.opacity = o; } }   // ลำแสงหายใจช้า ๆ (ไม่ใช้ CSS animation: เฟรมตก)
  if (page === 2 && scene.modeLock !== lockSeen) modeBtn();
  const x = -(40 * scene.u + Math.max(0, bgK.span - 80 * scene.u) * scene.pan);
  if (bgX == null || Math.abs(x - bgX) > 0.05) { bgX = x; for (const el of bgs) el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; }
  // ลากถุงมาทางซ้าย = ป้ายน้ำหนักย้ายไปฝั่งขวา (ไม่บังถุง) · ลากกลับ = ย้ายกลับ
  if (page === 2 && menu?.kind === 'pour') { const gl = $('.fdp-gauge'), bx = scene.bag.x, edge = (scene.SW + Number(root.style.getPropertyValue('--bagw')) + 72) / 2, r = gl.classList.contains('right'); if (!r && bx < edge - 40) gl.classList.add('right'); else if (r && bx > edge + 60) gl.classList.remove('right'); }
  const h = $('.fdp-hold'), k = scene.hint;
  if (k > 0.01) { const tx = scene.hintKind === 'pour' ? 'แตะค้างเพื่อเท · ลากได้' : scene.hintKind === 'cut' ? 'แตะหรือลากมีดไปหั่น' : 'แตะหรือลากใส่ชาม'; if (h.textContent !== tx) h.textContent = tx; h.style.transform = `translate(${scene.hx * scene.u}px, ${(scene.hy + 70) * scene.u}px)`; }
  h.style.opacity = k.toFixed(2);
}
/** ม่านวงกลม: เปิด = บานออก · ปิด = หุบเข้าเห็นห้องข้างหลัง */
function iris(open) {
  const r = Math.hypot(root.clientWidth, root.clientHeight) * 0.56, a = `circle(0px at 50% 58%)`, b = `circle(${r}px at 50% 58%)`;
  if (reduced()) return root.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration: 160, fill: 'forwards' });
  return root.animate([{ clipPath: open ? a : b }, { clipPath: open ? b : a }], { duration: open ? 520 : 560, easing: open ? 'cubic-bezier(.3,.7,.3,1)' : 'cubic-bezier(.6,0,.7,.4)', fill: 'forwards' });
}
/**
 * เปิดหน้าให้อาหาร
 * opts: { src (source.js), toast(msg), sfx(name,…), basket (svg), onServe(catId, food, unseen) เรียกน้องมากินที่ชามในห้อง, onShop(), onClose() }
 */
export async function openFeed(opts) {
  if (root && feedOpen()) return;
  O = opts;
  if (!root) mount();
  served = []; pend = {}; chain = Promise.resolve(); ending = closing = covering = false; menu = null; gram = 0; bgX = null; opened++;
  const my = opened;
  root.classList.remove('hidden', 'ending', 'ready'); setPage(1);
  const lit = lightUp(my); still = reduced(); jobs = []; scene.show(false);
  scene.back(); scene.setCats(listCats()); size(); buildTags(); layTags(); foot(); subtitle(); modeBtn(); gauge(); bagList();
  root.getAnimations().forEach((a) => a.cancel());
  iris(true).finished.then(() => { if (my === opened && !closing) covering = true; }).catch(() => {});
  last = performance.now(); if (!raf) raf = requestAnimationFrame(loop);
  clearInterval(timer); timer = setInterval(refreshWait, 10000);
  await Promise.all([loadArt(), lit]);
  // ย้อมแสงโต๊ะกับชามทีละชิ้นก่อนโชว์ (ม่านกำลังบานอยู่ ห้ามสะดุด)
  let t = performance.now();
  for (const n of ['table', 'kibbles', ...scene.actors.flatMap((a) => [`bowl-${a.bowl % 5}-back`, `bowl-${a.bowl % 5}-front`])]) { if (my !== opened || !feedOpen()) return; if (!litReady(n)) img(n); if (performance.now() - t > 7) { await new Promise((r) => setTimeout(r)); t = performance.now(); } }
  if (my !== opened || !feedOpen()) return;
  scene.show(true); scene.warm(); root.classList.add('ready'); jobs = LATER.slice();
}
/** ปิดหน้าไปสักพักแล้ว: คืนหน่วยความจำภาพที่ย้อมแสงกับผืนห้อง (มือถือ) · เปิดใหม่ก่อนนั้น = ใช้ของเดิมต่อทันที */
let freeT = 0;
const freeLater = () => { clearTimeout(freeT); freeT = setTimeout(() => { if (feedOpen()) return; dropLit(); bgKey = ''; for (const el of bgs) { const c = el.firstElementChild; c.width = c.height = 1; c.classList.remove('on'); } }, 15000); };
function shut(after) {
  if (closing || !feedOpen()) return;
  closing = true; covering = false; scene.hold(false); clearInterval(timer);
  const o = O, list = served;
  // ชามที่เซิร์ฟเวอร์ยังตอบไม่เสร็จตอนปิดหน้า = เรียกน้องทันทีที่บันทึกเสร็จ
  list.closed = (id, food) => o.onServe?.(id, food);
  list.forEach((s) => o.onServe?.(s.id, s.food, true));   // true = จอยังบังห้องอยู่ (ม่านเพิ่งเริ่มหุบ)
  o.onClose?.(list.length);
  root.classList.add('leaving'); if (list.length) sfx('warp');
  iris(false).finished.catch(() => {}).then(() => { root.classList.add('hidden'); root.classList.remove('leaving', 'ending'); root.getAnimations().forEach((a) => a.cancel()); closing = false; clearSprites(); freeLater(); after?.(); });   // คืนหน่วยความจำภาพน้อง (มือถือ)
}
/** ปุ่ม Esc / ปุ่มย้อนกลับของเครื่อง: หน้า 2 → หน้า 1 → ปิด · คืน true = จัดการแล้ว */
export function closeFeed() {
  if (!feedOpen()) return false;
  back();
  return true;
}
export const feedOpen = () => !!root && !root.classList.contains('hidden');
/** หน้านี้บังเมืองทั้งจออยู่ (เมืองไม่ต้องวาดฉากข้างหลัง) */
export const feedCovers = () => feedOpen() && covering;
/** น้องในห้องต้องหยุดรอไหม — ไม่งั้นตัวที่เทให้ชามแรก ๆ แอบวิ่งมากินหมดตั้งแต่หน้านี้ยังเปิดอยู่ กลับไปเห็นเป็นชามว่าง (ผู้ใช้ 17 ธ.ค.) */
export const feedHolds = () => feedOpen() && !closing && (covering || page === 2);
/** ทดสอบ (feed-lab / เทสอัตโนมัติ) */
export const feedDebug = () => ({ scene, root, get menu() { return menu; }, get page() { return page; }, get together() { return together; }, chooseFood, setMode, toPour, pickAll, finish, refreshWait });
