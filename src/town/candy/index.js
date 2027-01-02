// src/town/candy/index.js
// ─────────────────────────────────────────────────────────────
// ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026): กด/แตะที่ร้าน = หน้าสั่ง (เลือกรูป+สีสายไหม หรือแบบลูกโป่ง) → จ่ายก่อน
//   → น้องหุ่นทำให้ในร้าน (stall.js) → ยื่นให้ → น้องถือเดินเล่นได้ (hold.js) กินสายไหม/ปล่อยลูกโป่งจากป้ายบนจอ
// main.js เรียก: initCandy (ครั้งเดียว) · candyReady (รู้บัญชีแล้ว) · candyStep ทุกเฟรม · openCandy ตอนใช้ร้าน
// ─────────────────────────────────────────────────────────────
import './candy.css';
import { SHAPES, COLORS, BALLOONS, PRICE, parseGood, flossCode, balloonCode, goodName } from './goods.js';
import { drawFloss, balloonIcon, HUE, soft, string, drawBalloon, KNOT } from './goods-art.js';
import { drawBot } from './bot-art.js';
import { initStall, stepStall, makeGood, botBusy, takePending, stallDebug } from './stall.js';
import { mine, restoreHeld, owe, put, flyIn, stepFly, stepHeld, release, releaseFrom, MAX_BALL } from './hold.js';
import { payCandy, wallet, gemCost, GEM_RATE } from '../wallet.js';
import { SWAP } from '../cafe/tablet.js';

const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
const COIN = '<svg class="po-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.4" fill="#FFD25E"/><circle cx="12" cy="12" r="10.4" fill="none" stroke="#E0A232" stroke-width="1.4"/><circle cx="12" cy="13.4" r="3.1" fill="#E79A2B"/><circle cx="7.9" cy="10.4" r="1.55" fill="#E79A2B"/><circle cx="10.5" cy="8" r="1.6" fill="#E79A2B"/><circle cx="13.5" cy="8" r="1.6" fill="#E79A2B"/><circle cx="16.1" cy="10.4" r="1.55" fill="#E79A2B"/></svg>';
const GEM = '<span class="gem po-gem" aria-hidden="true"></span>';
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let H = { sfx() {}, toast() {}, pause() {}, paid() {}, eat() {}, burst() {}, body: () => ({ x: 0, y: 0, dir: 1, size: 1 }) };
let ov = null, el = null, busy = false, raf = 0, opener = null, msg = '', payGem = false, t0 = 0, bounce = 0;
const pick = { tab: 'floss', shape: 'cat', hue: 'pink', ball: 'cat' };
const $ = (s) => el.querySelector(s);
const chosen = () => parseGood(pick.tab === 'floss' ? flossCode(pick.shape, pick.hue) : balloonCode(pick.ball));

export function initCandy(hooks) {
  H = { ...H, ...hooks };
  initStall({
    sfx: (...a) => H.sfx(...a),
    give(g, from) {   // หุ่นยื่นให้: สายไหมลอยเข้ามือ · ลูกโป่งลอยตามเชือกเลย
      H.sfx('candyGive');
      const land = () => { const out = put(g); if (g.kind === 'balloon') mine.balls[mine.balls.length - 1].from = from; if (out) release(out, H.body()); const b = H.body(); H.burst('spark', b.x + b.dir * 24, b.y - 54, 7); paintChips(); H.toast(`ได้${goodName(g)}แล้ว`); };
      if (g.kind === 'floss') flyIn(g, from, land); else land();
    },
  });
}
export function candyReady(uid) { restoreHeld(uid); paintChips(); }
export const candyOpen = () => !!ov && !ov.classList.contains('hidden');
/**
 * ทุกเฟรม · a = ตัวเรา { x, y, dir, size, moving, phase } · town = อยู่ถนนในเมือง (หุ่นมองเห็นเรา)
 */
export function candyStep(dt, a, t, town, view) {
  if (town || botBusy()) stepStall(dt, { x: a.x, y: a.feet ?? a.y, here: town && !a.away }, view);
  if (!town && botBusy()) { const g = takePending(); if (g) { put(g); paintChips(); H.toast(`หุ่นยนต์ฝาก${goodName(g)}ไว้ให้แล้ว`); } }   // เดินออกจากเมืองระหว่างรอ = ของเข้ามือเลย
  stepFly(dt, a); stepHeld(mine, a, dt, t); paintChips();
}

// ── ป้ายของในมือ (แตะ = กิน / ปล่อย) ─────────────────────────────────
let chips = null, shown = '';
const pics = new Map();
function pic(code, h = 88) {
  const k = code + h; if (pics.has(k)) return pics.get(k);
  const g = parseGood(code), cv = document.createElement('canvas'); cv.width = cv.height = h; const c = cv.getContext('2d'), z = h / (g.kind === 'floss' ? 142 : 160); c.translate(h / 2, h * (g.kind === 'floss' ? 0.43 : 0.36)); c.scale(z, z);
  if (g.kind === 'floss') drawFloss(c, g.shape, g.hue); else balloonIcon(c, g.shape, g.hue);
  const u = cv.toDataURL(); pics.set(k, u); return u;
}
function paintChips() {
  const last = mine.balls[mine.balls.length - 1], pot = document.querySelectorAll('.po-chip').length, key = [mine.floss?.code, last?.code, mine.balls.length, pot].join();
  if (key === shown) return; shown = key;
  if (!chips) {
    if (!mine.floss && !last) return;
    chips = document.createElement('div'); chips.className = 'ca-chips'; chips.setAttribute('aria-label', 'ของที่ถืออยู่'); document.body.appendChild(chips);
    chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.id === 'floss') H.eat(); else { const g = releaseFrom(mine, H.body()); if (g) { H.sfx('candyFree'); H.toast('ลูกโป่งลอยขึ้นฟ้าไปแล้ว บ๊ายบาย~'); paintChips(); } } });
  }
  chips.style.setProperty('--n', pot);
  chips.innerHTML = (mine.floss ? `<button type="button" class="po-chip ca-chip" data-id="floss" aria-label="กินสายไหม"><img alt="" src="${pic(mine.floss.code)}"><b>กิน</b></button>` : '')
    + (last ? `<button type="button" class="po-chip ca-chip" data-id="ball" aria-label="ปล่อยลูกโป่ง"><img alt="" src="${pic(last.code)}"><b>${mine.balls.length > 1 ? `ปล่อย (${mine.balls.length})` : 'ปล่อย'}</b></button>` : '');
}

// ── หน้าสั่ง ──────────────────────────────────────────────────────
function build() {
  ov = document.createElement('div'); ov.className = 'ov hidden po-ov ca-ov';
  const it = (k, id, name, src) => `<button type="button" class="ca-it" data-k="${k}" data-id="${id}" aria-label="${name}"><img alt="" src="${src}"><span>${name}</span></button>`;
  ov.innerHTML = `
  <div class="po-card ca-card" role="dialog" aria-modal="true" aria-labelledby="caName" tabindex="-1">
    <button type="button" class="xbtn po-x" aria-label="ปิด">${CLOSE}</button>
    <div class="po-stage ca-stage" aria-hidden="true"><canvas></canvas></div>
    <div class="po-info ca-info">
      <h2 id="caName">ร้านสายไหม &amp; ลูกโป่ง</h2>
      <div class="ca-tabs" role="tablist"><button type="button" role="tab" data-tab="floss"><img alt="" src="${pic('f:cloud:pink')}">สายไหม</button><button type="button" role="tab" data-tab="balloon"><img alt="" src="${pic('b:heart')}">ลูกโป่ง</button></div>
      <div class="ca-pane" data-pane="floss">
        <p class="ca-lab">เลือกรูป</p><div class="ca-row ca-shapes"></div>
        <p class="ca-lab">เลือกสี <b class="ca-hue"></b></p><div class="ca-row ca-cols">${COLORS.map((c) => `<button type="button" class="ca-col" data-k="hue" data-id="${c.id}" aria-label="สี${c.name}" style="--c:${c.dot};--d:${HUE[c.id].d}"></button>`).join('')}</div>
      </div>
      <div class="ca-pane" data-pane="balloon"><p class="ca-lab">เลือกลูกโป่งที่ชอบ</p><div class="ca-row ca-balls">${BALLOONS.map((b) => it('ball', b.id, b.name, pic('b:' + b.id, 120))).join('')}</div></div>
      <p class="po-note" role="status"></p>
      <div class="po-foot">
        <div class="po-have"><button type="button" class="po-swap" title="ทอง ${GEM_RATE} = อัญมณี 1"><i>${SWAP}</i><span></span></button><span></span></div>
        <div class="po-row"><button type="button" class="po-btn gold ca-buy"></button></div>
      </div>
    </div>
  </div>`;
  document.body.appendChild(ov); el = ov.querySelector('.po-card');
  $('.ca-shapes').innerHTML = SHAPES.map((s) => it('shape', s.id, s.name, pic(flossCode(s.id, pick.hue), 120))).join('');
  ov.addEventListener('click', (e) => { if (e.target === ov) closeCandy(); });
  $('.po-x').addEventListener('click', () => { H.sfx('click'); closeCandy(); });
  $('.ca-buy').addEventListener('click', buy);
  $('.po-swap').addEventListener('click', () => { if (busy) return; H.sfx('pop'); payGem = !payGem; msg = ''; paint(); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab], [data-k]'); if (!b || busy) return;
    if (b.dataset.tab) pick.tab = b.dataset.tab; else pick[b.dataset.k] = b.dataset.id;
    msg = ''; bounce = performance.now(); H.sfx('candyPick'); paint();
  });
  window.addEventListener('keydown', (e) => {
    if (!candyOpen()) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeCandy(); }
    else if (e.code === 'Tab') { const f = [...el.querySelectorAll('button:not(:disabled)')].filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); if (f.length && (e.shiftKey ? i <= 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  }, true);
}
export function openCandy() {
  if (busy) return;
  if (botBusy()) { H.toast('น้องหุ่นกำลังทำของให้อยู่ รอแป๊บนะเหมียว'); return; }
  if (!ov) build();
  opener = document.activeElement; msg = '';
  ov.classList.remove('hidden'); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  H.pause(true); H.sfx('candyHi'); paint(); el.focus({ preventScroll: true }); t0 = bounce = performance.now(); cancelAnimationFrame(raf); show();
}
export function closeCandy() {
  if (!candyOpen() || busy) return;
  ov.classList.add('hidden'); cancelAnimationFrame(raf); H.pause(false); if (opener?.isConnected) opener.focus?.({ preventScroll: true });
}
function paint() {
  const g = chosen(), W = wallet(), price = PRICE[g.kind], have = payGem ? W.gems || 0 : W.gold, cost = payGem ? gemCost(price) : price, unit = payGem ? 'อัญมณี' : 'ทอง', icon = payGem ? GEM : COIN, poor = have < cost;
  el.dataset.hue = g.hue; el.classList.toggle('pay-gem', payGem);
  for (const b of el.querySelectorAll('[data-tab]')) { b.classList.toggle('on', b.dataset.tab === pick.tab); b.setAttribute('aria-selected', b.dataset.tab === pick.tab); }
  for (const p of el.querySelectorAll('[data-pane]')) p.hidden = p.dataset.pane !== pick.tab;
  for (const b of el.querySelectorAll('[data-k]')) { const on = pick[b.dataset.k] === b.dataset.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (b.dataset.k === 'shape') b.firstElementChild.src = pic(flossCode(b.dataset.id, pick.hue), 120); }
  $('.ca-hue').textContent = 'รส' + COLORS.find((c) => c.id === pick.hue).name;
  $('.po-have > span').innerHTML = `${unit}ของฉัน ${icon}<b>${fmt(have)}</b>`; $('.po-swap span').textContent = payGem ? 'เปลี่ยนเป็นทอง' : 'เปลี่ยนเป็นอัญมณี';
  $('.po-note').textContent = msg || (poor ? `${unit}ไม่พอ ขาดอีก ${fmt(cost - have)}` : g.kind === 'floss' && mine.floss ? 'รับไม้ใหม่แล้วจะแทนไม้ที่ถืออยู่' : g.kind === 'balloon' && mine.balls.length >= MAX_BALL ? 'ถือครบ 3 ใบแล้ว ใบแรกจะลอยขึ้นฟ้า' : '');
  $('.po-note').classList.toggle('warn', !!msg || poor);
  const b = $('.ca-buy'); b.disabled = busy || poor; b.innerHTML = busy ? 'กำลังจ่าย…' : `<span>${g.kind === 'floss' ? 'จ่ายแล้วให้หุ่นปั่น' : 'จ่ายแล้วรับลูกโป่ง'}</span><span class="pr">${icon}${fmt(cost)}</span>`;
}
async function buy() {
  if (busy) return; const g = chosen(); busy = true; msg = ''; H.sfx('click'); paint();
  let r; try { r = await payCandy(g.kind, payGem ? 'gems' : 'gold'); } catch { r = { ok: false, msg: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้งนะ' }; }
  busy = false; if (!r.ok) { msg = r.msg; H.sfx('click'); paint(); return; }
  owe(g); H.paid(); closeCandy(); makeGood(g); H.sfx('candyPaid'); if (r.note) H.toast(r.note);
}
/** เวทีซ้าย: น้องหุ่นเต็มตัวถือของที่เลือก (ตัววาดเดียวกับในร้าน) */
function show() {
  if (!candyOpen()) return;
  const cv = $('.ca-stage canvas'), w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2.5, devicePixelRatio || 1);
  if (w && h) {
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const c = cv.getContext('2d'), now = performance.now(), t = calm() ? 0 : (now - t0) * 0.06, g = chosen(), k = Math.min(w / 548, h / 690), b = Math.sin(t * 0.09), u = Math.min(1, (now - bounce) / 420), s = calm() ? 1 : 1 + Math.sin(u * Math.PI * 2.4) * (1 - u) * 0.22, hi = t < 70 ? Math.sin(t * 0.3) : 0;
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.translate(w * 0.38, h - 34 * k); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
    c.fillStyle = 'rgba(120,60,130,.16)'; c.beginPath(); c.ellipse(0, 2, 150, 15, 0, 0, 7); c.fill();
    const floss = g.kind === 'floss', R = floss ? { x: 196, y: -252 + b * 5, grip: 1 } : { x: 196, y: -264 + b * 5, grip: 1 };
    drawBot(c, { look: 0.35, tilt: b * 0.045, lean: b * 0.03, hop: Math.abs(b) * 6, ant: Math.sin(t * 0.13) * 0.2, face: u < 1 ? 'happy' : Math.floor(t) % 190 < 7 ? 'blink' : 'open', mouth: 0.8, step: [0, 0], L: t < 70 && !calm() ? { x: -160 - hi * 14, y: -336, rot: hi * 0.4 } : { x: -158 - b * 6, y: -132 - Math.max(0, b) * 30, rot: 0.25 }, R,
      items: (q, side, hd) => {
        if (side !== 'R') return;
        q.save(); q.translate(hd.x, hd.y);
        if (floss) { q.rotate(0.3 + b * 0.03); q.scale(2, 2); q.translate(0, -64); q.scale(s, 2 - s); drawFloss(q, g.shape, g.hue); }
        else { const r = Math.sin(t * 0.05) * 0.06; string(q, 26 - r * 90, -218 + KNOT * 1.95, 0, 4, -8, 3.4, '#A8705C'); q.translate(26, -218); q.rotate(r); q.scale(1.95 * s, 1.95 * (2 - s)); drawBalloon(q, g.shape, g.hue); }
        q.restore();
      } });
    for (let i = 0; i < 5; i++) { const p = (t * 0.004 + i * 0.21) % 1; soft(c, Math.sin(i * 2.3) * 190 + 40, -60 - p * 560, 11, 11, HUE[g.hue].b, Math.sin(p * Math.PI) * 0.7); }
  }
  raf = requestAnimationFrame(show);
}
export const candyDebug = { ...stallDebug, mine, pick, put: (code) => { const g = parseGood(code); if (g) { put(g); paintChips(); } } };
