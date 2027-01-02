// src/town/potion/index.js
// ─────────────────────────────────────────────────────────────
// ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. 2026): เดินไปหน้าหม้อแล้วกด/แตะ = หน้าซื้อน้ำยาของหม้อนั้น → จ่ายทองหรืออัญมณีแล้วออกฤทธิ์ทันที 10 นาที
//   + ป้ายขวดนับถอยหลังบนจอ (แตะ = ดูเวลา/หยุดฤทธิ์)
// main.js เรียก: initPotion (ครั้งเดียว) · potionReady (รู้บัญชีแล้ว) · potionStep ทุกเฟรม · openPotion ตอนใช้หม้อ
// ─────────────────────────────────────────────────────────────
import './potion.css';
import { POTIONS, potion, speedOf, sizeOf, inBubble } from './potions.js';
import { newBub, stepBub, warmBub } from './bubble.js';
import { drawBrewShow, showH, drawVial, vialH, stepShrooms } from './art.js';
import { restore, left, active, canDrink, rival, drink, stopDrink, myFx, expired, stepSize, emitFx, stepFx, drawFx, clearFx, poof, fxCount } from './fx.js';
import { payPotion, wallet, gemCost, GEM_RATE } from '../wallet.js';
import { SWAP } from '../cafe/tablet.js';
export { drawFx as drawPotionFx } from './fx.js';

const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const COIN = '<svg class="po-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" fill="#FFD25E"/><circle cx="12" cy="12" r="10.4" fill="none" stroke="#E0A232" stroke-width="1.4"/><circle cx="12" cy="13.4" r="3.1" fill="#E79A2B"/><circle cx="7.9" cy="10.4" r="1.55" fill="#E79A2B"/><circle cx="10.5" cy="8" r="1.6" fill="#E79A2B"/><circle cx="13.5" cy="8" r="1.6" fill="#E79A2B"/><circle cx="16.1" cy="10.4" r="1.55" fill="#E79A2B"/></svg>';
const GEM = '<span class="gem po-gem" aria-hidden="true"></span>';
const CLOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.6" r="8.6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 7.8v5l3.4 2.1" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let H = { sfx() {}, toast() {}, pause() {}, paid() {} };
let ov = null, el = null, chips = null, id = null, fromChip = false, busy = false, raf = 0, opener = null, t0 = 0;
const me = { s: 1, v: 0, m: {}, bub: newBub() };
let world = '', shown = '', now = '';   // now = รหัสฤทธิ์ที่ออกอยู่ (คิดครั้งเดียวต่อเฟรม)
const $ = (s) => el.querySelector(s);

export function initPotion(hooks) { H = hooks; }
/** รู้แล้วว่าเป็นบัญชีไหน → เอาเวลาที่เหลือกลับมา (กลับเข้าเมืองใหม่ฤทธิ์ยังอยู่) */
export function potionReady(uid) { restore(uid); now = myFx(); if (!me.v && me.s === 1) me.s = sizeOf(now); }
export const potionSpeed = () => speedOf(now);
export const potionSize = () => me.s;
export const potionFx = () => now;
/** ฟองยักษ์: ออกฤทธิ์อยู่ไหม · สภาพฟองของตัวเรา (ภาพ/สปริงอยู่ใน bubble.js) */
export const bubbled = () => inBubble(now);
export const potionBub = () => me.bub;
export const potionOpen = () => !!ov && !ov.classList.contains('hidden');
/** ขนาดตัวของเพื่อนในห้อง (จากรหัสฤทธิ์ที่เขาส่งมา) · นั่ง/ขึ้นเรือ/เล่นเครื่องเล่น = คงขนาดเดิม ทั้งจิ๋วและยักษ์ (ผู้ใช้ 25 ธ.ค.) */
export function peerPotion(q, dt, b) {
  const z = (q.pot ||= { s: 1, v: 0, m: {} });
  stepSize(z, sizeOf(q.fx), dt);
  if (q.fx && !b.hide) emitFx(z.m, { ...b, size: z.s }, q.fx, dt);
  if (inBubble(q.fx)) z.bub ||= newBub();
  if (z.bub) stepBub(z.bub, inBubble(q.fx), { ...b, size: z.s }, dt);
  return z.s;
}
/**
 * ทุกเฟรม: หมดเวลา → แจ้ง · ขนาดตัว · เม็ดเอฟเฟกต์ · ป้ายนับถอยหลัง
 * b = { x, y, dir, moving, run, air, vy, n, sit, hide } (n = ดีดตัวในฟองครั้งที่ · hide = อยู่ในร้าน/บนเรือ ไม่ปล่อยเม็ด)
 */
export function potionStep(dt, b, w, zone) {
  if (w !== world) { world = w; clearFx(); }
  for (const x of expired()) { const p = potion(x); H.toast(`${p.name}หมดฤทธิ์แล้ว`); H.sfx('potionEnd'); if (!b.hide) poof(b.x, b.y, x, me.s, 12); if (potionOpen()) paint(); }
  const f = now = myFx();
  stepSize(me, sizeOf(f), dt);
  if (f && !b.hide) emitFx(me.m, { ...b, size: me.s }, f, dt);
  const had = me.bub.a > 0;
  stepBub(me.bub, inBubble(f), { ...b, size: me.s }, dt);
  if (had && !me.bub.a) H.sfx('bubbleBurst');
  stepFx(dt);
  if (zone) stepShrooms(dt, b.x, b.moving && !b.air);
  paintChips();
}

// ── ป้ายขวดนับถอยหลัง ───────────────────────────────────────────
const pics = new Map();
function pic(x, h = 92) {
  const k = x + h;
  if (!pics.has(k)) { const cv = document.createElement('canvas'); cv.width = Math.round(h * 0.8); cv.height = h; const c = cv.getContext('2d'), z = (h - 4) / (vialH(x) + 12); c.translate(cv.width / 2, h - 2); c.scale(z, z); drawVial(c, x); pics.set(k, cv.toDataURL()); }
  return pics.get(k);
}
function paintChips() {
  const list = active(), key = list.map((x) => x + Math.ceil(left(x) / 1000)).join();
  if (key === shown) return;
  shown = key;
  if (!chips) {
    if (!list.length) return;
    chips = document.createElement('div'); chips.className = 'po-chips'; chips.setAttribute('aria-label', 'น้ำยาที่ออกฤทธิ์อยู่');
    chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { H.sfx('click'); openPotion(b.dataset.id, true); } });
    document.body.appendChild(chips);
  }
  for (const b of [...chips.children]) if (!list.includes(b.dataset.id)) b.remove();
  for (const x of list) {
    let b = [...chips.children].find((q) => q.dataset.id === x);
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'po-chip'; b.dataset.id = x; b.innerHTML = `<img alt="" src="${pic(x)}"><b></b>`; chips.appendChild(b); }
    const ms = left(x);
    b.lastChild.textContent = mmss(ms); b.classList.toggle('low', ms < 30000);
    b.setAttribute('aria-label', `${potion(x).name} เหลือเวลา ${mmss(ms)} แตะเพื่อดู`);
  }
  if (potionOpen()) paintTime();
}

// ── หน้าซื้อน้ำยา ────────────────────────────────────────────────
function build() {
  ov = document.createElement('div'); ov.className = 'ov hidden po-ov';
  ov.innerHTML = `
  <div class="po-card" role="dialog" aria-modal="true" aria-labelledby="poName" tabindex="-1">
    <button type="button" class="xbtn po-x" aria-label="ปิด">${CLOSE}</button>
    <div class="po-stage" aria-hidden="true"><canvas></canvas></div>
    <div class="po-info">
      <h2 id="poName"></h2>
      <p class="po-lead"></p>
      <p class="po-more"></p>
      <p class="po-time">${CLOCK}<span></span></p>
      <p class="po-note" role="status"></p>
      <div class="po-foot">
        <div class="po-have"><button type="button" class="po-swap" title="ทอง ${GEM_RATE} = อัญมณี 1"><i>${SWAP}</i><span></span></button><span></span></div>
        <div class="po-row"><button type="button" class="po-btn plum po-stop">หยุดฤทธิ์</button><button type="button" class="po-btn gold po-buy"></button></div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(ov);
  el = ov.querySelector('.po-card');
  ov.addEventListener('click', (e) => { if (e.target === ov) closePotion(); });
  $('.po-x').addEventListener('click', () => { H.sfx('click'); closePotion(); });
  $('.po-buy').addEventListener('click', buy);
  $('.po-swap').addEventListener('click', () => { if (busy) return; H.sfx('pop'); payGem = !payGem; msg = ''; paint(); });
  $('.po-stop').addEventListener('click', () => { if (busy) return; H.sfx('click'); stopDrink(id); H.toast(`หยุดฤทธิ์${potion(id).name}แล้ว`); closePotion(); });
  window.addEventListener('keydown', (e) => {
    if (!potionOpen()) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closePotion(); }
    else if (e.code === 'Tab') {
      const f = [...el.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement);
      if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }, true);
}
/** chip = เปิดจากป้ายเวลา (ไม่ได้อยู่หน้าหม้อ): ดูเวลา/หยุดฤทธิ์ได้ ซื้อเพิ่มต้องไปที่หม้อ */
export function openPotion(x, chip = false) {
  if (!potion(x) || busy) return;
  if (!ov) build();
  id = x; fromChip = chip; opener = document.activeElement; msg = '';
  ov.classList.remove('hidden'); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  el.dataset.id = x;
  H.pause(true); H.sfx('potionOpen');
  paint(); el.focus({ preventScroll: true });
  t0 = performance.now(); cancelAnimationFrame(raf); show();
  if (x === 'soap') setTimeout(warmBub, 260);
}
export function closePotion() {
  if (!potionOpen() || busy) return;
  ov.classList.add('hidden'); cancelAnimationFrame(raf); H.pause(false);
  if (opener?.isConnected) opener.focus?.({ preventScroll: true });
}
let msg = '', payGem = false;   // จ่ายด้วยอัญมณีชมพู (ปุ่มลูกศรสลับแบบเดียวกับลานอาหาร · ผู้ใช้ 23 ธ.ค.)
function paint() {
  const p = potion(id), ms = left(id), r = rival(id), W = wallet(), have = payGem ? W.gems || 0 : W.gold, cost = payGem ? gemCost(p.price) : p.price, unit = payGem ? 'อัญมณี' : 'ทอง', icon = payGem ? GEM : COIN, buyB = $('.po-buy');
  $('#poName').textContent = p.name; $('.po-lead').textContent = p.lead; $('.po-more').textContent = p.more;
  el.classList.toggle('pay-gem', payGem);
  $('.po-have > span').innerHTML = `${unit}ของฉัน ${icon}<b>${fmt(have)}</b>`;
  $('.po-swap span').textContent = payGem ? 'เปลี่ยนเป็นทอง' : 'เปลี่ยนเป็นอัญมณี';
  const full = !canDrink(id), poor = have < cost;
  $('.po-note').textContent = msg || (fromChip ? 'อยากต่อเวลา ไปซื้อเพิ่มที่หม้อน้ำยาในเมืองได้เลย' : full ? 'ดื่มต่อกันได้ไม่เกิน 1 ชั่วโมง รอให้เวลาลดลงก่อนนะ'
    : poor ? `${unit}ไม่พอ ขาดอีก ${fmt(cost - have)}` : r ? `ดื่มแล้วจะเปลี่ยนจาก${r.short}เป็น${p.short}แทน` : ms ? 'ดื่มเพิ่มอีกขวดเพื่อต่อเวลาอีก 10 นาที' : '');
  $('.po-note').classList.toggle('warn', !!msg || (!fromChip && (full || poor)));
  buyB.hidden = fromChip; buyB.disabled = busy || full || poor;
  buyB.innerHTML = busy ? 'กำลังจ่าย…' : `<span>${ms ? 'ซื้อเพิ่ม' : 'ซื้อแล้วดื่มเลย'}</span><span class="pr">${icon}${fmt(cost)}</span>`;
  $('.po-stop').hidden = !ms; $('.po-have').hidden = fromChip;
  paintTime();
}
function paintTime() {
  const ms = left(id);
  $('.po-time').classList.toggle('on', ms > 0);
  $('.po-time span').textContent = ms ? `ออกฤทธิ์อยู่ เหลือ ${mmss(ms)}` : 'ออกฤทธิ์ 10 นาที';
  if (!ms && !$('.po-stop').hidden) paint();
}
async function buy() {
  if (busy || fromChip) return;
  const p = potion(id);
  busy = true; msg = ''; H.sfx('click'); paint();
  let r;
  try { r = await payPotion(id, payGem ? 'gems' : 'gold'); } catch { r = { ok: false, msg: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้งนะ' }; }
  busy = false;
  if (!r.ok) { msg = r.msg; H.sfx('click'); paint(); return; }
  drink(id); now = myFx(); H.paid();
  closePotion();
  const b = H.body(); poof(b.x, b.y, id, me.s, 20);
  H.sfx('potionDrink', p.id);
  H.toast(r.note || p.done);
}
/** ภาพหม้อ + ขวดลอยในหน้าซื้อ (ตัววาดเดียวกับในเมือง) */
function show() {
  if (!potionOpen()) return;
  const cv = $('.po-stage canvas'), w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2.5, devicePixelRatio || 1);
  if (w && h) {
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const c = cv.getContext('2d'), k = Math.min(w / 176, h / (Math.max(196, showH(id)) + 30)), t = calm() ? 40 : (performance.now() - t0) * 0.06 + 40;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h - 17 * k);
    drawBrewShow(c, id, k, t, calm());
  }
  raf = requestAnimationFrame(show);
}
export const potionDebug = { drink: (x) => drink(x), stop: (x) => stopDrink(x), left, active, fxCount, me, POTIONS };
