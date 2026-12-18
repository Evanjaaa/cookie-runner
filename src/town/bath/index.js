// src/town/bath/index.js — หน้าอาบน้ำน้องแมว (ผู้ใช้ 17 ธ.ค. 2026) · โครงเดียวกับหน้าให้อาหาร (town/feed/)
//   หน้า 1 เลือกน้อง (แตะตัว / เลือกทุกตัว · ตัวที่ยังสะอาดอยู่จาง + บอกเวลาที่เหลือ)
//   → หน้า 2 น้องอยู่ในอ่าง + กระเป๋าของใช้ เลือกสบู่ได้อย่างเดียวต่อรอบ (ก้อน / เหลว · 5 กลิ่น) แล้วกดตกลง กระเป๋าเด้งออก
//   → หน้า 3 เล่น: ฝักบัวฉีดให้เปียก → (แกะกล่อง) ถูสบู่ก้อน หรือ ปั๊มสบู่เหลว 3 ที → ฟองน้ำถูตัว → ฝักบัวล้างฟอง → น้องกระโดดออกจากอ่างเอง
// หักสบู่ตอนล้างเสร็จเท่านั้น (น้อง 1 ตัว = 1 ครั้ง) — ออกกลางคันไม่เสียของ
// ไฟล์นี้ = ปุ่ม/ตัวหนังสือ (DOM) + ลำดับการเล่น · ภาพเคลื่อนไหว = scene.js + paint.js · กติกา = logic.js · ข้อมูลน้อง/กระเป๋า = source.js (ส่งเข้ามาทาง opts.src)
import { quality, framePacer, onQuality } from '../../graphics.js';
import { scentOf } from '../../soaps.js';
import { ART, artUrl, loadArt, loadTub, loadSoap, loadRoom, rawImg, setArtLight, img, foamSet, toolNames, tubNames, soapNames, dropLit } from './art.js';
import { warmWater } from './water.js';
import { svgBitmap } from '../svg-bitmap.js';
import { readLight, roomNames, composeRoom, composeBeam } from '../care-light.js';
import { ALL, stockOf, needsNew, fmtWait, cleanWord } from './logic.js';
import { createScene } from './scene.js';
import { clearSprites } from '../feed/cat-sprites.js';
import '../feed/feed.css';
import './bath.css';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nong = (name) => (/^น้อง/.test(name) ? name : `น้อง${name}`);
/** วลีที่ตัดบรรทัดได้เฉพาะรอยต่อ (กันคำเดี่ยวตกบรรทัด) */
const parts = (...a) => a.filter(Boolean).map((t) => `<span>${t}</span>`).join(' ');
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8 10 18 19.5 6.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BACK = '<svg viewBox="0 0 24 24" width="56%" height="56%" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/** ไอคอนหัวเรื่อง: เป็ดยางในฟอง */
const DUCKY = '<svg viewBox="0 0 80 80" aria-hidden="true"><g fill="#BFE6FA"><circle class="st1" cx="13" cy="26" r="6"/><circle class="st2" cx="66" cy="20" r="8"/><circle class="st3" cx="24" cy="11" r="4.500"/></g><path d="M12 44c2 8 8 6 12 4 0-18 8-28 20-28 12 0 18 9 17 19-1 7 10 8 10 18 0 11-12 15-30 15S9 66 8 54c0-5 1-9 4-10Z" fill="#FFD75E"/><path d="M60 33c6-2 12 0 15 4-4 5-11 6-16 3Z" fill="#FF9D5C"/><circle cx="49" cy="32" r="3.600" fill="#5B2A6E"/><path d="M25 52c4 8 16 9 22 2" fill="none" stroke="#F3AE32" stroke-width="4.500" stroke-linecap="round"/><path d="M30 30c2-4 6-6 10-6" fill="none" stroke="#FFF4C6" stroke-width="4.500" stroke-linecap="round"/><g fill="#FFFFFF"><circle cx="13" cy="69" r="9"/><circle cx="28" cy="72" r="8"/><circle cx="44" cy="71" r="9"/><circle cx="60" cy="72" r="8"/><circle cx="71" cy="68" r="7"/></g></svg>';

/** ข้อความของแต่ละขั้น: ลำดับ (จาก 4) · หัวข้อ · คำข้างเครื่องมือ */
const SAY = {
  wet: [1, 'ฉีดน้ำให้น้องตัวเปียกก่อนนะ'], unbox: [2, 'สบู่ก้อนใหม่! แกะกล่องกันเลย'], bar: [2, 'ถูสบู่ให้ฟองขึ้นเต็มตัวน้อง'], pump: [2, 'ปั๊มสบู่เหลวใส่หัวน้อง 3 ครั้ง'],
  scrub: [3, 'ถูตัวน้องให้สะอาดเอี่ยมเลย'], rinse: [4, 'ล้างฟองออกให้หมดนะ'], happy: [4, 'หอมฟุ้งเลย!'],
};
const TIP = { box: 'แตะกล่องเพื่อแกะ', shower: 'ลากฝักบัวไปฉีดน้อง', bar: 'ลากสบู่ไปถูตัวน้อง', pump: 'แตะค้างเหนือหัวน้องเพื่อปั๊ม', sponge: 'ลากฟองน้ำไปถูตัวน้อง' };
const KINDS = [['bar', 'สบู่ก้อน'], ['liq', 'สบู่เหลว']];

const HTML = `
<div class="fdp-bg" aria-hidden="true"><canvas></canvas></div>
<canvas class="fdp-cv"></canvas>
<div class="fdp-bg bth-beam" aria-hidden="true"><canvas width="1" height="1"></canvas></div>
<header class="fdp-head h1"><h2>เวลาอาบน้ำของน้อง ๆ<i>${DUCKY}</i></h2><p class="fdp-sub"></p></header>
<header class="fdp-head h2"><b class="fdp-say">เลือกสบู่ให้น้อง ๆ ได้เลย</b></header>
<div class="fdp-tags"></div>
<div class="fdp-foot"><button type="button" class="fdp-btn sun fdp-all"></button></div>
<button type="button" class="fdp-next" disabled><svg viewBox="0 0 300 128" aria-hidden="true"><defs><linearGradient id="bthA" x1="0" x2="1"><stop offset="0" class="s0"/><stop offset=".55" class="s1"/><stop offset="1" class="s2"/></linearGradient><linearGradient id="bthB" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".8" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="bthC" x1="0" x2="0" y1="0" y2="1"><stop offset=".46" class="d" stop-opacity="0"/><stop offset=".9" class="d" stop-opacity=".62"/><stop offset="1" class="d" stop-opacity=".42"/></linearGradient><radialGradient id="bthD" cx=".5" cy="1.06" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<path id="bthP" d="M16 7H226a13 13 0 0 1 9 4L290 57a10 10 0 0 1 0 14L235 117a13 13 0 0 1-9 4H16a8 8 0 0 1-7-12L37 70a10 10 0 0 0 0-12L9 19A8 8 0 0 1 16 7Z" fill="url(#bthA)"/><use href="#bthP" style="fill:url(#bthC)"/><use href="#bthP" style="fill:url(#bthD)"/><path d="M16 7H226a13 13 0 0 1 9 4L290 57a10 10 0 0 1 0 14L235 117a13 13 0 0 1-9 4H16a8 8 0 0 1-7-12L37 70a10 10 0 0 0 0-12L9 19A8 8 0 0 1 16 7Z" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="4.5"/><path d="M29 15H221a11 11 0 0 1 8 3L258 43Q250 52 236 52H54Q46 52 42 46L25 22A4.500 4.500 0 0 1 29 15Z" fill="url(#bthB)"/><circle cx="48" cy="26" r="5" fill="#fff" fill-opacity=".95"/><circle cx="63" cy="22" r="2.600" fill="#fff" fill-opacity=".85"/></svg><span>พาไปอาบน้ำ</span></button>
<section class="fdp-bag" aria-label="กระเป๋าของใช้อาบน้ำ"><div class="fdp-lid"><h3>กระเป๋าของใช้</h3><small>เลือกสบู่หนึ่งอย่าง ใช้อาบน้ำน้องทั้งอ่างรอบนี้</small></div>
  <div class="fdp-body"><div class="fdp-in"><div class="bth-tabs" role="tablist" aria-label="ชนิดสบู่">${KINDS.map(([k, n]) => `<button type="button" role="tab" data-k="${k}">${n}<i></i></button>`).join('')}</div><div class="fdp-foods" role="group" aria-label="สบู่ในกระเป๋า"></div><p class="fdp-none"></p><div class="fdp-shoprow"><button type="button" class="fdp-shop"><span>สั่งซื้อสบู่เพิ่มคลิกเลย</span><i aria-hidden="true"></i></button></div></div></div></section>
<div class="bth-info" aria-live="polite"><span class="pic"><img alt="" draggable="false"></span><div class="tx"><strong></strong><b></b><span class="bar"><i></i></span><small></small></div><button type="button" class="fdp-btn mint bth-ok">ตกลง ใช้สบู่นี้</button></div>
<div class="bth-top"><b aria-live="polite"></b><div><small></small><span class="bar" role="progressbar" aria-label="ความคืบหน้าของขั้นนี้" aria-valuemin="0" aria-valuemax="100"><i></i></span></div></div>
<button type="button" class="fdp-btn sun bth-mode gone" aria-pressed="false"></button>
<span class="fdp-hold" aria-hidden="true"></span>
<div class="fdp-fin" aria-live="polite"><b>ตัวหอมสะอาดแล้ว!</b><small></small></div>
<button type="button" class="backbtn fdp-back" aria-label="ย้อนกลับ">${BACK}</button>`;

let root = null, $ = null, scene = null, O = null, raf = 0, last = 0, timer = 0;
let page = 1, soap = null, tab = 'bar', together = false, covering = false, closing = false, ending = false, opened = 0;
let bgs = [], light = null, bgKey = '', beamO = -1, icoPx = 0, still = false;
let pend = {}, chain = Promise.resolve(), washed = [], tags = [], bgK = { k: 1, span: 0 }, bgX = null, prog = -1;
const pace = framePacer();
const sfx = (n, ...a) => O?.sfx?.(n, ...a);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount() {
  root = document.getElementById('bathOv');
  root.innerHTML = HTML;
  $ = (q) => root.querySelector(q); bgs = [...root.querySelectorAll('.fdp-bg')];
  scene = createScene({
    cv: $('.fdp-cv'), sfx,
    on: {
      tap: toggle,
      stage: say,
      touch: () => {},
      catDone: () => {},
      opened: () => { if (soap) O.src.setOpened(soap.id, nOf(soap)); },
      bathed,
      out: finish,
    },
  });
  $('.fdp-back').addEventListener('click', () => { sfx('click'); back(); });
  $('.fdp-all').addEventListener('click', pickAll);
  $('.fdp-next').addEventListener('click', toTub);
  $('.bth-ok').addEventListener('click', confirm);
  $('.bth-mode').addEventListener('click', (e) => { if (e.detail) e.currentTarget.blur(); toggleMode(); });   // คลิกด้วยเมาส์แล้วปล่อยโฟกัส ไม่งั้นกด Space เล่นไม่ได้
  $('.bth-tabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && b.dataset.k !== tab) { sfx('click'); openTab(b.dataset.k); } });
  $('.fdp-foods').addEventListener('click', (e) => { const b = e.target.closest('.fdp-food'); if (b) choose(b.dataset.id); });
  $('.fdp-shop').addEventListener('click', () => { if (closing) return; sfx('click'); const go = O.onShop; shut(() => go?.()); });
  const keys = (down) => (e) => {
    if (!bathOpen() || closing) return;
    if (e.code === 'Space' || e.code === 'Enter') { if (page !== 3 || e.target.closest?.('button')) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) scene.hold(down); }
  };
  window.addEventListener('keydown', keys(true), true);
  window.addEventListener('keyup', keys(false), true);
  window.addEventListener('blur', () => scene.hold(false));
  window.addEventListener('resize', () => { if (bathOpen()) size(); });
  onQuality(() => { if (bathOpen()) size(); });
}

// ═══════════════ ขนาดจอ ═══════════════
function size(lay = true) {
  const W = root.clientWidth, H = root.clientHeight, u = Math.min(H / 1031, W / 1760);
  root.style.setProperty('--u', `${u}px`);
  const bag = Math.round(Math.min(748, Math.max(640, (W / u) * 0.352)));
  root.style.setProperty('--bagw', bag); root.style.setProperty('--lift', Math.max(0, H / u - 1031) * 0.3);
  scene.resize(W, H, Math.min(quality('room').scale, window.devicePixelRatio || 1), (bag + 72) * u);
  const k = Math.max(1, (H / u) / ART.room.h) * u;
  for (const c of root.querySelectorAll('.fdp-bg canvas')) { c.style.width = `${ART.room.w * k}px`; c.style.height = `${ART.room.h * k}px`; }
  bgK = { k, span: ART.room.w * k - W }; bgX = null;
  const ico = Math.ceil(Math.max(24, 54 * u) * Math.min(3, window.devicePixelRatio || 1)); if (ico !== icoPx) { icoPx = ico; svgBitmap($('.fdp-shop i'), O.basket, ico); }
  if (lay) layTags();
}

// ═══════════════ หน้า 1: เลือกน้อง ═══════════════
const listCats = () => O.src.cats().map((c) => ({ ...c, ...O.src.state(c) }));
function buildTags() {
  const box = $('.fdp-tags'); box.replaceChildren();
  tags = scene.actors.map((a) => {
    const el = document.createElement('div'); el.className = 'fdp-tag'; el.dataset.c = a.bowl % 5;
    el.innerHTML = `<div class="fdp-card"><p></p><span class="bth-clean"><span class="bar"><i></i></span><em></em></span></div><button type="button" class="fdp-hit"><i class="fdp-chk">${TICK}</i></button><span class="fdp-wait"></span><span class="fdp-pill"><b></b></span>`;
    const q = (s) => el.querySelector(s), t = { a, el, card: q('.fdp-card'), hit: q('.fdp-hit'), wait: q('.fdp-wait'), pill: q('.fdp-pill') };
    t.hit.addEventListener('click', () => toggle(a));
    box.append(el);
    return t;
  });
  tags.forEach(paintTag);
}
function paintTag(t) {
  if (!t) return;
  const { a } = t, off = a.st !== 'ok';
  t.el.classList.toggle('off', off); t.el.classList.toggle('on', !!a.sel);
  t.card.firstElementChild.innerHTML = `<span>${cleanWord(a.clean)}</span>`;
  const bar = t.card.querySelector('.bar'); bar.classList.toggle('low', a.clean < 45); bar.firstElementChild.style.width = `${a.clean}%`; t.card.querySelector('em').textContent = `${a.clean}%`;
  t.wait.textContent = off ? `อีก ${fmtWait(a.wait)}` : '';
  t.hit.setAttribute('aria-pressed', String(!!a.sel));
  t.hit.setAttribute('aria-label', `${a.name} · ความสะอาด ${a.clean}%${off ? ` · ยังสะอาดอยู่ อีก ${fmtWait(a.wait)}` : ''}`);
}
/** ป้าย/การ์ดตามตัวน้อง เฉพาะหน้าเลือกน้อง — ลงอ่างแล้วไม่มีชื่อ (ผู้ใช้ 17 ธ.ค. 2026) · เรียกทุกเฟรม เขียนเฉพาะตอนขยับจริง */
function placeTags() {
  const { u } = scene, show = page === 1;
  for (const t of tags) {
    const { a } = t, key = show ? `${a.tx.toFixed(1)}|${a.ty.toFixed(1)}|${a.ts.toFixed(3)}|${u}` : 'off';
    if (key === t.key) continue;
    t.key = key;
    t.el.style.visibility = show ? '' : 'hidden'; if (!show) continue;
    const at = (el, px, py) => { el.style.transform = `translate(${(px * u).toFixed(2)}px, ${(py * u).toFixed(2)}px)`; };
    at(t.pill, a.tx, a.ty + 66 * a.ts); t.pill.style.setProperty('--k', pillK());
    at(t.wait, a.tx, a.ty - 372 * a.ts); at(t.hit, a.tx, a.ty); t.hit.style.setProperty('--s', a.ts);
    at(t.card, a.tx - t.cw / 2, Math.max(226, a.ty - 384 * a.ts - t.ch - (a.st === 'ok' ? 14 : 50)));
  }
}
const MEAS = document.createElement('canvas').getContext('2d');
/** ขนาดป้ายชื่อ: หลายตัว = เล็กลง */
const pillK = () => (scene.actors.length > 3 ? 0.8 : 0.94);
/** ป้ายชื่อ: ที่พอทุกตัว = "น้องไข่มุก" · ที่แคบ = ชื่ออย่างเดียว ไม่ตัดคำด้วยจุดไข่ปลา */
function pillText() {
  const u = scene.u, k = pillK();
  MEAS.font = `700 ${Math.max(11, u * 34 * k)}px Mali, sans-serif`;
  const all = tags.every(({ a }) => MEAS.measureText(nong(a.name)).width + 62 * k * u < (a.pitch - 20) * u);
  for (const t of tags) t.pill.lastElementChild.textContent = all ? nong(t.a.name) : t.a.name;
}
function layTags() {
  if (page !== 1) return;
  pillText();
  for (const t of tags) { t.key = ''; t.card.classList.toggle('big', tags.length < 4); t.el.style.setProperty('--pw', Math.max(150, t.a.pitch - 14)); }
  for (const t of tags) { t.cw = t.card.offsetWidth / scene.u; t.ch = t.card.offsetHeight / scene.u; }   // เขียนให้ครบก่อนค่อยวัดรวดเดียว ไม่ให้จัดหน้าซ้ำทุกป้าย
}
function toggle(a) {
  if (closing || page !== 1) return;
  if (a.st !== 'ok') { sfx('boop'); scene.shake(a); O.toast?.(`${nong(a.name)}ยังสะอาดอยู่เลย อีก ${fmtWait(a.wait)} ค่อยมาอาบใหม่นะ`); return; }
  scene.select(a, !a.sel);
  sfx(a.sel ? 'pop' : 'tick'); if (a.sel) sfx('kitMeow', 1 + (a.bowl % 3) * 0.08);
  paintTag(tags.find((t) => t.a === a)); foot();
}
const can = () => scene.actors.filter((a) => a.st === 'ok');
function pickAll() {
  const list = can(); if (!list.length) { sfx('boop'); O.toast?.('ตอนนี้น้อง ๆ ยังสะอาดกันอยู่เลย ไว้มาใหม่นะ'); return; }
  const on = !list.every((a) => a.sel);
  sfx(on ? 'fillDone' : 'tick');
  list.forEach((a, i) => { if (a.sel !== on) setTimeout(() => { if (page === 1 && bathOpen()) { scene.select(a, on); paintTag(tags.find((t) => t.a === a)); foot(); } }, on ? i * 70 : 0); });
}
function foot() {
  const list = can(), sel = list.filter((a) => a.sel), all = list.length > 0 && sel.length === list.length;
  const b = $('.fdp-all'); b.innerHTML = all ? `<i>${TICK}</i>เลือกครบทุกตัวแล้ว` : 'เลือกน้องทุกตัว'; b.classList.toggle('on', all); b.classList.toggle('dim', !list.length);
  b.setAttribute('aria-pressed', String(all));
  $('.fdp-next').disabled = !sel.length;
  b.parentElement.classList.toggle('gone', scene.actors.length < 2);
  if (sel.length) tubReady(sel.length, 130);   // เตรียมอ่างขนาดพอดีจำนวนน้องไว้ก่อนกดไปต่อ
}
function subtitle() {
  const n = scene.actors.length;
  $('.fdp-sub').textContent = !n ? 'ยังไม่มีน้องในห้องนี้ ไปเปิดตู้กาช่าหรือรับเลี้ยงน้องที่หน้าแรกของเกมก่อนนะ'
    : !can().length ? 'ตอนนี้น้อง ๆ ตัวสะอาดกันหมดแล้ว ไว้แวะมาใหม่ตอนน้องมอมแมมนะ'
      : n === 1 ? 'แตะที่ตัวน้อง แล้วพาไปอาบน้ำกันเลย'
        : 'แตะเลือกน้องที่จะพาไปอาบน้ำ หรือเลือกทุกตัวลงอ่างพร้อมกันเลยก็ได้นะ';
}
/** เวลาที่เหลือเดินจริงระหว่างเปิดหน้าค้างไว้ */
function refreshWait() {
  if (page !== 1 || closing) return;
  let ch = false;
  for (const t of tags) { const { a } = t; if (a.st !== 'wait') continue; const s = O.src.state(a); if (s.st !== a.st || s.wait !== a.wait || s.clean !== a.clean) { Object.assign(a, s); paintTag(t); ch = true; } }
  if (ch) { foot(); subtitle(); layTags(); }
}

// ═══════════════ หน้า 2: เลือกสบู่ ═══════════════
const nOf = (s) => Math.max(0, O.src.bag(s.id) - (pend[s.id] || 0));
const stock = (s) => stockOf(s, nOf(s), O.src.opened(s.id));
const have = (k) => ALL.filter((s) => s.kind === k && nOf(s) > 0);
const need = () => scene.queue.length;

function setPage(p) { page = p; root.dataset.page = p; $('.fdp-back').setAttribute('aria-label', p === 1 ? 'ปิดหน้าอาบน้ำ' : 'กลับไปเลือกน้อง'); }
function toTub() {
  const list = scene.actors.filter((a) => a.sel); if (page !== 1 || !list.length || closing) return;   // กดรัวตอนกำลังเปลี่ยนหน้า = นับครั้งเดียว
  sfx('warp');
  tubReady(list.length); soap = null; scene.toTub(list); setPage(2);
  layTags(); tags.forEach(paintTag);
  // เลือกให้ก่อนเลย: ที่ใช้ล่าสุด → ที่พอสำหรับทุกตัว → ที่มี
  const all = [...have('bar'), ...have('liq')], best = all.find((s) => s.id === O.src.last?.() && nOf(s) >= need()) || all.find((s) => nOf(s) >= need()) || all[0];
  tab = best?.kind || 'bar'; openTab(tab); if (best) choose(best.id, true); else info();
}
function back() {
  if (closing || ending || scene.stage === 'happy') return;
  if (page === 1) { shut(); return; }
  if (page === 3) O.toast?.('ยังไม่ได้ใช้สบู่ ไว้ค่อยอาบใหม่ได้เลยนะ');
  setPage(1); soap = null; together = false; scene.back();
  for (const t of tags) { Object.assign(t.a, O.src.state(t.a)); paintTag(t); }
  layTags(); foot(); subtitle(); modeBtn(); info();
}
function openTab(k) {
  tab = k;
  for (const b of $('.bth-tabs').children) { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); b.lastElementChild.textContent = have(b.dataset.k).length; }
  bagList();
}
function bagList() {
  const list = have(tab), box = $('.fdp-foods'), none = !have('bar').length && !have('liq').length;
  $('.fdp-say').innerHTML = none ? parts('ยังไม่มีสบู่ในกระเป๋าเลย', 'สั่งมาก่อนนะ') : 'เลือกสบู่ให้น้อง ๆ ได้เลย';
  $('.fdp-bag').classList.toggle('empty', !list.length);
  $('.fdp-none').innerHTML = `ยังไม่มี${tab === 'bar' ? 'สบู่ก้อน' : 'สบู่เหลว'}เลย<br>สั่งจากเหมียวช็อปได้ที่ตะกร้าข้างล่าง`;
  for (const b of [...box.children]) if (!list.some((s) => s.id === b.dataset.id)) b.remove();   // อัปเดตการ์ดเดิม ไม่สร้างใหม่ทุกครั้ง การ์ดจะได้ไม่กะพริบ
  list.forEach((s, i) => {
    let b = box.querySelector(`[data-id="${s.id}"]`);
    if (!b) {
      b = document.createElement('button'); b.type = 'button'; b.className = 'fdp-food'; b.dataset.id = s.id;
      b.innerHTML = `<span class="ic"><span class="pic"><img alt="" draggable="false"></span><b>${esc(s.old ? 'แชมพูหอม' : scentOf(s.scent).name)}</b><em></em></span>`;
    }
    if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null);
    const q = stock(s), im = b.querySelector('img'), src = artUrl(picOf(s, q));
    if (im.getAttribute('src') !== src) im.src = src;
    b.setAttribute('aria-label', `${s.name} ${q.pcs} ${s.unit} ใช้ได้อีก ${q.n} ครั้ง`);
    b.querySelector('em').textContent = `×${q.pcs}`;
    b.classList.toggle('on', soap?.id === s.id); b.setAttribute('aria-pressed', String(soap?.id === s.id));
  });
}
/** ก้อนที่ยังไม่แกะ = ภาพกล่อง · แกะแล้ว = ก้อนเปลือย · ขวด = ขวดปั๊ม */
const picOf = (s, q) => (s.kind === 'liq' ? `bottled-${s.scent}` : `${q.fresh ? 'boxed' : 'bar'}-${s.scent}`);
function choose(id, auto) {
  const s = ALL.find((q) => q.id === id);
  if (!s || closing || page !== 2 || s.id === soap?.id) return;
  soap = s; soapReady(s); if (!auto) sfx('pop');
  bagList(); info(true);
}
/** กรอบรายละเอียดสบู่ที่เลือก + ปุ่มตกลง */
function info(pop) {
  const el = $('.bth-info'); el.classList.toggle('on', page === 2 && !!soap);
  if (!soap || page !== 2) return;
  const q = stock(soap), n = need(), ok = q.n >= n, u = soap.unit;
  el.querySelector('img').src = artUrl(picOf(soap, q));
  el.querySelector('strong').textContent = soap.name;
  el.querySelector('b').innerHTML = parts(soap.uses > 1 ? `${u}นี้เหลือ <i>${q.open}</i> จาก ${soap.uses} ครั้ง` : `เหลือ <i>${q.n}</i> ${u}`, soap.uses > 1 && q.pcs > 1 ? `+ อีก ${q.pcs - 1} ${u}` : '');
  el.querySelector('.bar i').style.transform = `scaleX(${(soap.uses > 1 ? q.frac : Math.min(1, q.n / 5)).toFixed(3)})`;
  el.querySelector('small').innerHTML = ok ? parts(`อาบน้อง ${n} ตัว ใช้ ${n} ครั้ง`, soap.kind === 'liq' ? 'ตัวหอมอยู่ได้นานกว่า' : '') : parts(`เหลือไม่พออาบน้อง ${n} ตัว`, 'เลือกอันอื่นก่อนนะ');
  el.classList.toggle('low', !ok); el.querySelector('.bth-ok').classList.toggle('dim', !ok);
  if (pop && !reduced()) el.animate([{ opacity: 0, transform: `translateY(${-20 * scene.u}px) scale(.96)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.3,1.3,.5,1)' });
}

// ═══════════════ หน้า 3: เล่น ═══════════════
async function confirm() {
  if (page !== 2 || !soap || closing) return;
  const n = need(), s = soap, my = opened;
  if (nOf(s) < n) { sfx('boop'); O.toast?.(`${s.name}เหลือ ${nOf(s)} ครั้ง ไม่พออาบน้อง ${n} ตัว เลือกอันอื่นหรือสั่งเพิ่มก่อนนะ`); return; }
  setPage(3); sfx('warp'); info(); O.src.setLast?.(s.id);   // กระเป๋าเด้งออกจากฉาก
  together = false; prog = -1; root.dataset.kind = s.kind; modeBtn(); say('wet');
  scene.start({ id: s.id, kind: s.kind, scent: s.scent, fresh: s.kind === 'bar' && needsNew(s, nOf(s), n, O.src.opened(s.id)) });
  layTags(); tags.forEach(paintTag);
  await loadSoap(s.id); if (my !== opened) return;
}
function say(key) {
  const [i, tx] = SAY[key] || SAY.wet, el = $('.bth-top');
  el.querySelector('small').textContent = `ขั้นที่ ${i} จาก 4`; el.querySelector('b').textContent = tx; el.classList.toggle('off', key === 'happy');
  root.dataset.stage = key;
  tags.forEach(paintTag); modeBtn(); if (key === 'happy') scene.hold(false);
  if (!reduced()) el.querySelector('b').animate([{ opacity: 0, transform: 'translateY(40%)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.2,.5,1)' });
}
function toggleMode() {
  if (closing || ending || page !== 3) return;
  together = !together; scene.setTogether(together); sfx(together ? 'fillDone' : 'tick'); modeBtn();
}
function modeBtn() {
  const b = $('.bth-mode'), st = scene.stage;
  b.classList.toggle('gone', page !== 3 || scene.queue.length < 2 || st === 'happy' || st === 'unbox'); b.classList.toggle('on', together); b.setAttribute('aria-pressed', String(together));
  b.innerHTML = together ? `<i>${TICK}</i>กำลังอาบพร้อมกันทุกตัว` : 'อาบพร้อมกันทุกตัว';
}
/** ล้างฟองเสร็จทุกตัว: หักสบู่ตัวละครั้ง + บันทึกให้น้อง (ต่อคิวกัน — เซิร์ฟเวอร์ตอบช้าภาพก็ไม่สะดุด) */
function bathed(list) {
  const s = soap, src = O.src, log = washed;
  pend[s.id] = (pend[s.id] || 0) + list.length;
  for (const a of list) {
    chain = chain.then(() => src.use(s.id)).catch(() => ({ ok: false, msg: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' })).then((r) => {
      pend[s.id]--;
      if (!r.ok) { O?.toast?.(`บันทึกการอาบน้ำของ${nong(a.name)}ไม่สำเร็จ — ${r.msg || 'ลองใหม่อีกครั้ง'}`); return; }
      const q = src.bathe(a, s) || {}; log.push(a.id);
      if (log.closed) log.closed(a.id); else scene.float(a, q.exp > 0 ? `+${q.exp} EXP` : 'หอมจัง!');
    });
  }
}
async function finish() {
  if (ending || closing) return;
  ending = true; root.classList.add('ending'); sfx('yum'); layTags();
  $('.fdp-fin small').textContent = `${scene.queue.length > 1 ? 'น้อง ๆ ' : nong(scene.queue[0].name)}หอมกลิ่น${scentOf(soap.scent).name}ทั้งตัวเลย`;
  // เน็ตช้า: รอเซิร์ฟเวอร์บันทึกให้ครบก่อนหุบม่าน (ไม่เกิน 4 วิ)
  await new Promise((r) => setTimeout(r, 2600)); await Promise.race([chain, new Promise((r) => setTimeout(r, 4000))]);
  shut();
}

// ═══════════════ เตรียมของล่วงหน้า ═══════════════
// ย้อมแสงลงภาพ · การ์ดจอของผิวน้ำ · ฟองสีกลิ่น — ทำทีละชิ้นตอนหน้าว่าง เว้นให้ฉากวิ่งคั่นเสมอ · กดไวกว่าที่เตรียมทัน = ทำตอนใช้ตามเดิม
let jobs = [], rest = 0, splash = 0, tubN = 0, tubT = 0;
const readyPic = (n) => () => { img(n); return true; };
/** อ่างของน้อง n ตัว · wait = รอให้เลือกน้องนิ่งก่อน (กดเลือกทุกตัวไล่ทีละตัว จะได้ไม่โหลดอ่างขนาดที่ไม่ได้ใช้) */
function tubReady(n, wait = 0) {
  if (n === tubN) return;
  clearTimeout(tubT); const my = opened, go = () => { if (my !== opened) return; tubN = n; loadTub(n).then(() => { if (my === opened && tubN === n) jobs.unshift(...tubNames(n).map(readyPic)); }); };
  if (wait) tubT = setTimeout(go, wait); else go();
}
const soapReady = (s) => { const my = opened; loadSoap(s.id).then(() => { if (my === opened && soap?.id === s.id) jobs.unshift(...soapNames(s.id).map(readyPic), () => foamSet(s.scent, true)); }); };
function work(now) {
  if (now < rest || !covering || closing) return;
  const t = performance.now();
  if (splash > 0) { if (warmWater(() => rawImg('caustics'))) splash = 0; else splash--; } else if (jobs.length) { if (jobs[0]() !== false) jobs.shift(); } else return;
  rest = performance.now() + Math.max(50, (performance.now() - t) * 2);
}

// ═══════════════ วงจรเปิด/ปิด ═══════════════
function loop(now) {
  if (!bathOpen()) { raf = 0; return; }
  raf = requestAnimationFrame(loop);
  if (!pace(now, quality('room').fps)) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  scene.step(dt); scene.draw(); placeTags(); work(now);
  if (light?.a > 0) { const o = still ? 0.8 : Math.round((0.775 + 0.225 * Math.sin(now / 2865)) * 80) / 80; if (o !== beamO) { beamO = o; bgs[1].style.opacity = o; } }
  const x = -(40 * scene.u + Math.max(0, bgK.span - 80 * scene.u) * scene.pan);
  if (bgX == null || Math.abs(x - bgX) > 0.05) { bgX = x; for (const el of bgs) el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`; }
  if (page === 3) { const p = Math.round(scene.prog * 500) / 500; if (p !== prog) { prog = p; const b = $('.bth-top .bar'); b.firstElementChild.style.transform = `scaleX(${p})`; b.setAttribute('aria-valuenow', String(Math.round(p * 100))); b.classList.toggle('full', p >= 1); } }
  const h = $('.fdp-hold'), H = scene.hint;
  if (H.k > 0.01) { const tx = TIP[H.kind] || ''; if (h.textContent !== tx) h.textContent = tx; h.style.transform = `translate(${(H.x * scene.u).toFixed(1)}px, ${(H.y * scene.u).toFixed(1)}px)`; }
  h.style.opacity = H.k.toFixed(2);
}
/** ม่านวงกลม: เปิด = บานออก · ปิด = หุบเข้าเห็นห้องข้างหลัง */
function iris(open) {
  const r = Math.hypot(root.clientWidth, root.clientHeight) * 0.56, a = 'circle(0px at 50% 58%)', b = `circle(${r}px at 50% 58%)`;
  if (reduced()) return root.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration: 160, fill: 'forwards' });
  return root.animate([{ clipPath: open ? a : b }, { clipPath: open ? b : a }], { duration: open ? 520 : 560, easing: open ? 'cubic-bezier(.3,.7,.3,1)' : 'cubic-bezier(.6,0,.7,.4)', fill: 'forwards' });
}
/** แสงตามเวลา+ระดับแสงในเมนู "ภาพ" — อ่านครั้งเดียวตอนเปิดหน้า (เวลาเดียวกับห้องเลี้ยงน้อง) · แสงเดิม = ใช้ห้องที่รวมไว้แล้วต่อ */
async function lightUp(my) {
  light = readLight(); setArtLight(light); scene.setLight(light); root.dataset.sky = light.night > 0.5 ? 'night' : light.dusk > 0.5 ? 'dusk' : 'day';
  const [room, beam] = bgs.map((el) => el.firstElementChild); if (bgKey === light.key) return;
  room.classList.remove('on'); beam.classList.remove('on');
  await loadRoom(roomNames(light)); if (my !== opened) return;
  if (composeRoom(room, rawImg, light, ART.room)) { bgKey = light.key; room.classList.add('on'); }
  composeBeam(beam, rawImg, light); beam.classList.toggle('on', light.a > 0);
}
/**
 * เปิดหน้าอาบน้ำ
 * opts: { src (source.js), toast(msg), sfx(name,…), basket (svg), onBathed(catId, i, scent) น้องตัวนี้อาบเสร็จ กลับไปอยู่ข้างอ่างในห้อง, onShop(), onClose(n) }
 */
export async function openBath(opts) {
  if (root && bathOpen()) return;
  O = opts;
  if (!root) mount();
  washed = []; pend = {}; chain = Promise.resolve(); ending = closing = covering = together = false; soap = null; bgX = null; opened++;
  const my = opened;
  root.classList.remove('hidden', 'ending', 'ready'); setPage(1);
  lightUp(my);
  jobs = []; tubN = 0; splash = 60; still = reduced();
  scene.back(); scene.setCats(listCats()); size(false); buildTags(); layTags(); foot(); subtitle(); modeBtn(); info();
  root.getAnimations().forEach((a) => a.cancel());
  iris(true).finished.then(() => { if (my === opened && !closing) covering = true; }).catch(() => {});
  last = performance.now(); if (!raf) raf = requestAnimationFrame(loop);
  clearInterval(timer); timer = setInterval(refreshWait, 10000);
  await loadArt();
  if (my !== opened || !bathOpen()) return;
  root.classList.add('ready'); jobs.push(...toolNames().map(readyPic));
}
/** ปิดหน้าไปสักพักแล้ว: คืนหน่วยความจำภาพที่ย้อมแสงกับผืนห้อง (มือถือ) · เปิดใหม่ก่อนนั้น = ใช้ของเดิมต่อทันที */
let freeT = 0;
const freeLater = () => { clearTimeout(freeT); freeT = setTimeout(() => { if (bathOpen()) return; dropLit(); bgKey = ''; for (const el of bgs) { const c = el.firstElementChild; c.width = c.height = 1; c.classList.remove('on'); } }, 15000); };
function shut(after) {
  if (closing || !bathOpen()) return;
  closing = true; covering = false; scene.hold(false); sfx('shower', 0); clearInterval(timer);
  const o = O, list = washed, scent = soap?.scent;
  list.closed = (id) => o.onBathed?.(id, 0, scent);   // ตัวที่เซิร์ฟเวอร์ยังตอบไม่เสร็จตอนปิดหน้า
  list.forEach((id, i) => o.onBathed?.(id, i, scent));
  o.onClose?.(list.length);
  root.classList.add('leaving'); if (list.length) sfx('warp');
  iris(false).finished.catch(() => {}).then(() => { root.classList.add('hidden'); root.classList.remove('leaving', 'ending'); root.getAnimations().forEach((a) => a.cancel()); closing = false; clearSprites(); freeLater(); after?.(); });   // คืนหน่วยความจำภาพน้อง (มือถือ)
}
/** ปุ่ม Esc / ปุ่มย้อนกลับของเครื่อง: หน้า 2–3 → หน้า 1 → ปิด · คืน true = จัดการแล้ว */
export function closeBath() {
  if (!bathOpen()) return false;
  back();
  return true;
}
export const bathOpen = () => !!root && !root.classList.contains('hidden');
/** หน้านี้บังเมืองทั้งจออยู่ (เมืองไม่ต้องวาดฉากข้างหลัง) */
export const bathCovers = () => bathOpen() && covering;
/** น้องในห้องหยุดรอไว้ก่อน (ตัวเดียวกันกำลังอาบอยู่ในหน้านี้) */
export const bathHolds = () => bathOpen() && !closing && covering;
/** ทดสอบ (bath-lab / เทสอัตโนมัติ) */
export const bathDebug = () => ({ scene, root, get soap() { return soap; }, get page() { return page; }, get together() { return together; }, get ending() { return ending; }, choose, confirm, toTub, pickAll, toggleMode, finish, refreshWait });
