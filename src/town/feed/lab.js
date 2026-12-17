// src/town/feed/lab.js — หน้าทดลองหน้าให้อาหาร (feed-lab.html) · น้อง/อาหารเป็นของจำลองทั้งหมด ไม่แตะเซฟของผู้เล่น
// ?hour=18 เวลาในห้อง · ?fx=0..3 ระดับแสงเงา (ปุ่มในแผงไม่จำค่าลงเครื่อง ไม่กระทบเมนู "ภาพ" ในเกม)
// ?n=2 จำนวนน้อง · ?cd=1 ตัวที่ติดคูลดาวน์ (คั่นด้วย ,) · ?few / ?none ปริมาณอาหาร · ?clean ซ่อนแผง · ?open เปิดหน้าเลย
import { openFeed, closeFeed, feedOpen, feedDebug } from './index.js';
import { HUD_ICONS } from '../hud-icons.js';
import { TownSfx } from '../town-sfx.js';
import { setForcedHour, forcedHour } from '../castle-sky.js';
import { setLightFxLevel, lightFxLevel } from '../light-fx.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const CATS = [['pearl', 'ไข่มุก'], ['salid', 'ไข่หวาน'], ['calico', 'ขนมชั้น'], ['manee', 'มณี'], ['wilat', 'วิลาศ']];
const STOCK = { full: { kibble: 16, kibblem: 34, fish: 5, salmon: 2 }, few: { kibble: 2, kibblem: 0, fish: 1, salmon: 0 }, none: {} };
const S = { n: Number(q.get('n')) || 2, cats: [], bag: { ...STOCK[q.has('few') ? 'few' : q.has('none') ? 'none' : 'full'] }, half: {} };
const fresh = () => { S.cats = CATS.map(([look, name], i) => ({ id: `lab${i}`, look, name, bowl: i, done: 0, until: 0, dish: null })); };
fresh();
for (const i of (q.get('cd') || '').split(',').filter(Boolean)) Object.assign(S.cats[i - 1] || {}, { until: Date.now() + 30 * 60000, done: 1 });

const TIMES = [['ตามจริง', null], ['เช้า', 6.6], ['กลางวัน', 12], ['เย็น', 17.9], ['กลางคืน', 21]], LEVELS = ['ปิด', 'อ่อน', 'กลาง', 'เข้ม'], FX_KEY = 'cookie-runner:town:lightfx';
const setLevel = (v) => { const old = localStorage.getItem(FX_KEY); setLightFxLevel(v); if (old == null) localStorage.removeItem(FX_KEY); else localStorage.setItem(FX_KEY, old); };
if (q.has('fx')) setLevel(Number(q.get('fx')));

let kit = null, toastT = 0;
const sfx = (name, ...a) => kit?.play(name, ...a);
addEventListener('pointerdown', () => { if (!kit) { const c = new AudioContext(), out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination); kit = new TownSfx(c, out); } }, true);
const toast = (t) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2400); };
const find = (id) => S.cats.find((c) => c.id === id);
const src = {
  cats: () => S.cats.slice(0, S.n).map((c) => ({ id: c.id, name: c.name, look: c.look, bowl: c.bowl })),
  state: (a) => { const c = find(a.id), wait = Math.max(0, Math.ceil((c.until - Date.now()) / 60000)), meals = { done: c.done, goal: 2, left: 2 - c.done }; return c.dish ? { st: 'dish', wait: 0, dish: c.dish, meals } : { st: wait ? 'wait' : 'ok', wait, dish: null, meals }; },
  bag: (id) => S.bag[id] || 0, half: (id) => S.half[id] || 0, setHalf: (id, n) => { S.half[id] = n; },
  use: async (id) => { await new Promise((r) => setTimeout(r, 120)); if (!(S.bag[id] > 0)) return { ok: false, msg: 'ของหมดแล้ว' }; S.bag[id]--; return { ok: true }; },
  feed: (a, m) => { const c = find(a.id); c.dish = m.dish; const exp = c.done < 2 ? 15 : 0; c.done = Math.min(2, c.done + 1); return { exp }; },
};
const open = () => openFeed({
  src, toast, sfx, basket: HUD_ICONS.basket,
  onServe: (id) => { const c = find(id); c.dish = null; c.until = Date.now() + 120 * 60000; paint(); },
  onShop: () => { $('log').textContent = 'ในเกมจริง: ปิดหน้านี้แล้วเปิดเหมียวช็อปออนไลน์ให้'; },
  onClose: (n) => { if (n) $('log').textContent = `ในเกมจริง: ตัดกลับไปในห้อง น้อง ${n} ตัววิ่งมากินที่ชามของตัวเอง`; },
});
function paint() {
  $('n').innerHTML = [1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" class="${n === S.n ? 'on' : ''}">${n}</button>`).join('');
  $('cd').innerHTML = S.cats.slice(0, S.n).map((c, i) => `<button data-c="${i}" class="${c.until > Date.now() ? 'on' : ''}">${c.name}</button>`).join('');
  $('tm').innerHTML = TIMES.map(([t, h], i) => `<button data-t="${i}" class="${h === forcedHour() ? 'on' : ''}">${t}</button>`).join('');
  $('lv').innerHTML = LEVELS.map((t, i) => `<button data-l="${i}" class="${i === lightFxLevel() ? 'on' : ''}">${t}</button>`).join('');
}
/** เปิดหน้าใหม่ด้วยค่าชุดล่าสุด */
async function again() { $('feedOv').classList.add('hidden'); await new Promise((r) => setTimeout(r, 60)); open(); paint(); }
$('n').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.n = +b.dataset.n; again(); } };
$('cd').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const c = S.cats[b.dataset.c]; if (c.until > Date.now()) Object.assign(c, { until: 0 }); else Object.assign(c, { until: Date.now() + 30 * 60000, done: 1, dish: null }); again(); };
$('tm').onclick = (e) => { const b = e.target.closest('button'); if (b) { setForcedHour(TIMES[b.dataset.t][1]); again(); } };
$('lv').onclick = (e) => { const b = e.target.closest('button'); if (b) { setLevel(+b.dataset.l); again(); } };
document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { S.bag = { ...STOCK[b.dataset.s] }; S.half = {}; again(); }; });
document.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { const id = b.dataset.a; S.bag[id] = (S.bag[id] || 0) + (id === 'kibblem' ? 30 : 1); again(); }; });
$('again').onclick = () => { fresh(); S.half = {}; again(); };
$('open').onclick = open;
$('tog').onclick = () => { $('tog').textContent = $('bar').classList.toggle('hide') ? 'แผงทดลอง' : 'ซ่อนแผง'; };
addEventListener('keydown', (e) => { if (e.code === 'Escape') closeFeed(); });
if (q.has('clean')) { $('bar').classList.add('hide'); $('tog').style.display = 'none'; }
Object.assign(window, { S, lab: { open, again, feedOpen, dbg: feedDebug } });
paint();
if (q.has('open')) open();
