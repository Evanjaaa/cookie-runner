// src/town/bath/lab.js — หน้าทดลองหน้าอาบน้ำ (bath-lab.html) · น้อง/สบู่เป็นของจำลองทั้งหมด ไม่แตะเซฟของผู้เล่น
// ?hour=18 เวลาในห้อง · ?fx=0..3 ระดับแสงเงา (ปุ่มในแผงไม่จำค่าลงเครื่อง ไม่กระทบเมนู "ภาพ" ในเกม)
// ?n=2 จำนวนน้อง · ?cd=1 ตัวที่ยังสะอาดอยู่ (คั่นด้วย ,) · ?few / ?none ปริมาณสบู่ · ?clean ซ่อนแผง · ?open เปิดหน้าเลย
import { openBath, closeBath, bathOpen, bathDebug } from './index.js';
import { SOAPS, SCENTS } from '../../soaps.js';
import { HUD_ICONS } from '../hud-icons.js';
import { TownSfx } from '../town-sfx.js';
import { setForcedHour, forcedHour } from '../castle-sky.js';
import { setLightFxLevel, lightFxLevel } from '../light-fx.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const CATS = [['pearl', 'ไข่มุก'], ['salid', 'ไข่หวาน'], ['calico', 'ขนมชั้น'], ['manee', 'มณี'], ['wilat', 'วิลาศ']], DIRT = [18, 36, 52, 30, 8];
const STOCK = {
  full: { ...Object.fromEntries(SOAPS.map((s, i) => [s.id, s.uses + (i % 5 === 1 ? -7 : i % 5 === 3 ? s.uses : 0)])) },
  few: { soaprose: 1, soapsea: 22, liqlav: 2 }, none: {},
};
const S = { n: Number(q.get('n')) || 2, cats: [], bag: { ...STOCK[q.has('few') ? 'few' : q.has('none') ? 'none' : 'full'] }, opened: {}, last: null };
const fresh = () => { S.cats = CATS.map(([look, name], i) => ({ id: `lab${i}`, look, name, bowl: i, clean: DIRT[i], until: 0 })); };
const tidy = (c) => Object.assign(c, { clean: 100, until: Date.now() + 8 * 3600000 });
fresh();
for (const i of (q.get('cd') || '').split(',').filter(Boolean)) if (S.cats[i - 1]) tidy(S.cats[i - 1]);

const TIMES = [['ตามจริง', null], ['เช้า', 6.6], ['กลางวัน', 12], ['เย็น', 17.9], ['กลางคืน', 21]], LEVELS = ['ปิด', 'อ่อน', 'กลาง', 'เข้ม'], FX_KEY = 'cookie-runner:town:lightfx';
const setLevel = (v) => { const old = localStorage.getItem(FX_KEY); setLightFxLevel(v); if (old == null) localStorage.removeItem(FX_KEY); else localStorage.setItem(FX_KEY, old); };

let kit = null, toastT = 0;
const sfx = (name, ...a) => kit?.play(name, ...a);
addEventListener('pointerdown', () => { if (!kit) { const c = new AudioContext(), out = c.createGain(); out.gain.value = 0.8; out.connect(c.destination); kit = new TownSfx(c, out); } }, true);
const toast = (t) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2400); };
const find = (id) => S.cats.find((c) => c.id === id);
const src = {
  cats: () => S.cats.slice(0, S.n).map((c) => ({ id: c.id, name: c.name, look: c.look, bowl: c.bowl })),
  state: (a) => { const c = find(a.id), wait = Math.max(0, Math.ceil((c.until - Date.now()) / 60000)); return { st: wait ? 'wait' : 'ok', wait, clean: c.clean }; },
  bag: (id) => S.bag[id] || 0, opened: (id) => S.opened[id] ?? null, setOpened: (id, n) => { S.opened[id] = n; }, last: () => S.last, setLast: (id) => { S.last = id; },
  use: async (id) => { await new Promise((r) => setTimeout(r, 120)); if (!(S.bag[id] > 0)) return { ok: false, msg: 'ของหมดแล้ว' }; S.bag[id]--; return { ok: true }; },
  bathe: (a) => { const c = find(a.id), exp = c.clean < 60 ? 20 : 0; tidy(c); return { exp }; },
};
const open = () => openBath({
  src, toast, sfx, basket: HUD_ICONS.basket,
  onBathed: () => {},
  onShop: () => { $('log').textContent = 'ในเกมจริง: ปิดหน้านี้แล้วเปิดเหมียวช็อปออนไลน์ให้'; },
  onClose: (n) => { if (n) $('log').textContent = `ในเกมจริง: ตัดกลับไปในห้อง น้อง ${n} ตัวตัวหอมอยู่ข้างอ่าง`; paint(); },
});
function paint() {
  $('n').innerHTML = [1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" class="${n === S.n ? 'on' : ''}">${n}</button>`).join('');
  $('cd').innerHTML = S.cats.slice(0, S.n).map((c, i) => `<button data-c="${i}" class="${c.until > Date.now() ? 'on' : ''}">${c.name}</button>`).join('');
  $('tm').innerHTML = TIMES.map(([t, h], i) => `<button data-t="${i}" class="${h === forcedHour() ? 'on' : ''}">${t}</button>`).join('');
  $('lv').innerHTML = LEVELS.map((t, i) => `<button data-l="${i}" class="${i === lightFxLevel() ? 'on' : ''}">${t}</button>`).join('');
  $('add').innerHTML = SCENTS.map((s) => `<button data-a="soap${s.id}">+ก้อน${s.name}</button>`).join('') + SCENTS.map((s) => `<button data-a="liq${s.id}">+ขวด${s.name}</button>`).join('');
}
/** เปิดหน้าใหม่ด้วยค่าชุดล่าสุด */
async function again() { $('bathOv').classList.add('hidden'); await new Promise((r) => setTimeout(r, 60)); open(); paint(); }
$('n').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.n = +b.dataset.n; again(); } };
$('cd').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const c = S.cats[b.dataset.c]; if (c.until > Date.now()) Object.assign(c, { until: 0, clean: DIRT[b.dataset.c] }); else tidy(c); again(); };
$('add').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.a; S.bag[id] = (S.bag[id] || 0) + SOAPS.find((s) => s.id === id).uses; again(); };
document.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { S.bag = { ...STOCK[b.dataset.s] }; S.opened = {}; again(); }; });
$('tm').onclick = (e) => { const b = e.target.closest('button'); if (b) { setForcedHour(TIMES[b.dataset.t][1]); again(); } };
$('lv').onclick = (e) => { const b = e.target.closest('button'); if (b) { setLevel(+b.dataset.l); again(); } };
$('again').onclick = () => { fresh(); S.opened = {}; again(); };
$('open').onclick = open;
$('tog').onclick = () => { $('tog').textContent = $('bar').classList.toggle('hide') ? 'แผงทดลอง' : 'ซ่อนแผง'; };
addEventListener('keydown', (e) => { if (e.code === 'Escape') closeBath(); });
if (q.has('clean')) { $('bar').classList.add('hide'); $('tog').style.display = 'none'; }
Object.assign(window, { S, lab: { open, again, bathOpen, dbg: bathDebug } });
paint();
if (q.has('open')) open();
