// src/editor/easy.js
// ─────────────────────────────────────────────────────────────
// ส่วนควบคุมแบบง่ายของโหมดทั้งด่าน (ผู้ใช้ 28 ธ.ค. 2026 "ให้เราใช้งานง่ายขึ้นหน่อย")
//   แตะชิ้นในสนาม → ปุ่มลอยข้างชิ้น · ปุ่ม "ท่อน" = จัดการท่อน · "ลองเล่นตรงนี้" · "บันทึกลงเกม" · เมนู
// ไฟล์นี้มีแค่ปุ่ม การแก้ข้อมูลทั้งหมดอยู่ใน main.js (ED) — ไม่มีสูตรตำแหน่ง/ขนาดของตัวเอง
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, VIEW } from '../config.js';
import { TRY_KEY, cleanMap } from '../weekly-map.js';
import { ED } from './main.js';

const $ = (id) => document.getElementById(id), body = document.body;
const SAVE_URL = '/__weekly-map', SYNC_KEY = 'meowzing:editor:synced', HELP_KEY = 'meowzing:editor:help-seen';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = {
  left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', minus: 'M5 12h14', plus: 'M12 5v14M5 12h14',
  copy: 'M9 9h10v10H9zM5 15V5h10', del: 'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5',
  set: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', sky: 'M3.5 18c1.5-8 5-12 8.5-12s7 4 8.5 12M8 18c.8-4 2.2-6.5 4-6.5s3.200 2.500 4 6.500', more: 'M4 7h9M18 7h2M4 17h2M11 17h9M15.5 4.5v5M8.5 14.5v5',
};

// ── ข้อความแจ้งด้านบน ──
const toastEl = document.createElement('div');
toastEl.className = 'toast'; toastEl.hidden = true; toastEl.setAttribute('role', 'status');
body.append(toastEl);
let toastT = 0;
/** acts = [[ข้อความปุ่ม, ทำอะไร], ...] — มีปุ่ม = ค้างไว้จนกว่าจะกด */
function toast(text, { sub = '', tone = '', acts = [] } = {}) {
  clearTimeout(toastT);
  toastEl.className = `toast ${tone}`;
  toastEl.replaceChildren();
  const p = document.createElement('div'); p.textContent = text;
  if (sub) { const s = document.createElement('small'); s.textContent = sub; p.append(s); }
  toastEl.append(p);
  acts.forEach(([t, fn], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (i ? ' ghost' : ''); b.textContent = t;
    b.onclick = () => { toastEl.hidden = true; fn?.(); };
    toastEl.append(b);
  });
  toastEl.hidden = false;
  if (!acts.length) toastT = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

// ── ปุ่มลอยบนสนาม ──
const ui = $('fieldUi');
const btn = (k, icon, label, title) => `<button type="button" data-do="${k}" aria-label="${title}">${svg(ICON[icon])}<span>${label}</span></button>`;
ui.innerHTML = `
  <button type="button" class="fieldgo l" aria-label="เลื่อนไปทางซ้าย">${svg(ICON.left)}</button>
  <button type="button" class="fieldgo r" aria-label="เลื่อนไปทางขวา">${svg(ICON.right)}</button>
  <div class="fieldhint"></div>
  <div class="selbar" hidden>${btn('l', 'left', 'ซ้าย', 'ขยับไปทางซ้าย')}${btn('r', 'right', 'ขวา', 'ขยับไปทางขวา')}<i></i>${
    btn('shrink', 'minus', 'ลด', 'ทำให้สั้นลงหรือลดจำนวน')}${btn('grow', 'plus', 'เพิ่ม', 'ทำให้ยาวขึ้นหรือเพิ่มจำนวน')}${btn('sky', 'sky', 'ลาย', 'เลือกลายปลากระโดดสองชั้น')}${
    btn('set', 'set', 'ทั้งชุด', 'เลือกทั้งชุดที่ผูกกัน')}${btn('copy', 'copy', 'สำเนา', 'ทำสำเนา')}${
    btn('del', 'del', 'ลบ', 'ลบ')}<i></i>${btn('more', 'more', 'ละเอียด', 'ปรับละเอียด')}</div>`;
const bar = ui.querySelector('.selbar'), hint = ui.querySelector('.fieldhint'), goL = ui.querySelector('.l'), goR = ui.querySelector('.r');
const act = (k) => bar.querySelector(`[data-do="${k}"]`);
const DO = {
  l: () => ED.nudge(-10), r: () => ED.nudge(10), shrink: () => ED.grow(-1), grow: () => ED.grow(1),
  set: () => ED.selectCluster(), copy: () => ED.copy(), del: () => ED.remove(), more: () => openSide('insp'),
};
/** กดค้าง = ทำซ้ำเรื่อย ๆ */
function holdable(el, fn) {
  let t = 0;
  const stop = () => { clearTimeout(t); t = 0; };
  el.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    stop(); fn();
    const again = () => { fn(); t = setTimeout(again, 70); };
    t = setTimeout(again, 380);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture']) el.addEventListener(ev, stop);
  addEventListener('blur', stop);
  el.addEventListener('click', (e) => { if (!e.detail) fn(); });   // กดด้วยแป้นพิมพ์
}
for (const k of ['l', 'r', 'shrink', 'grow']) holdable(act(k), DO[k]);
for (const k of ['set', 'copy', 'del', 'more']) act(k).onclick = DO[k];
bar.addEventListener('contextmenu', (e) => e.preventDefault());

let glide = null;
const glideTo = (x) => { glide = { x, t: 0 }; };
goL.onclick = () => glideTo((glide?.x ?? ED.cam) - VIEW.W * 0.6);
goR.onclick = () => glideTo((glide?.x ?? ED.cam) + VIEW.W * 0.6);
const field = $('view');
field.addEventListener('pointerdown', () => { glide = null; });

const HINT = 'ลากของจากถาดด้านล่างมาวาง · แตะของในสนามเพื่อย้ายหรือลบ';
const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };
ED.onFrame = () => {
  if (ED.mode !== 'stage') return;
  if (glide) {
    const from = ED.cam;
    ED.scrollTo(from + (glide.x - from) * 0.2);
    if (Math.abs(ED.cam - from) < 0.6 || ++glide.t > 60) glide = null;
  }
  const s = ED.dragging ? null : ED.selection(), W = ui.clientWidth, k = W / VIEW.W;
  // ชิ้นหลุดออกนอกจอ = ไม่ต้องโชว์ปุ่ม
  const on = !!s && s.x + s.w > 0 && s.x < VIEW.W;
  if (bar.hidden === on) bar.hidden = !on;
  if (on) {
    for (const [key, show] of [['shrink', s.size], ['grow', s.size], ['sky', s.sky], ['set', s.cluster], ['more', !s.pin]]) if (act(key).hidden === !!show) act(key).hidden = !show;
    const bw = bar.offsetWidth, bh = bar.offsetHeight, above = s.y * k - bh - 16;
    const x = Math.max(6, Math.min(W - bw - 6, (s.x + s.w / 2) * k - bw / 2));
    // ชิดบน = ย้ายไปใต้พื้น ไม่บังชิ้นที่เลือก
    const y = above > 6 ? above : ui.clientHeight - bh - 8;
    bar.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    hint.hidden = above <= 6;
  } else hint.hidden = false;
  setText(hint, s ? `${s.label}${s.n > 1 ? ` · ${s.n} ชิ้น` : ''}` : HINT);
  const a = ED.cam <= -50, b = ED.cam >= ED.width - VIEW.W * 0.6;
  if (goL.hidden !== a) goL.hidden = a;
  if (goR.hidden !== b) goR.hidden = b;
  const i = ED.slotAt(ED.cam + VIEW.W / 2);
  setText(slotBtn, `ท่อน ${i + 1} จาก ${ED.slots.length}`);
};

// ── ลายปลากระโดดสองชั้น: แตะเปลี่ยนลายได้เลย เห็นผลในสนามทันที ──
const skyBtn = act('sky'), skyMenu = document.createElement('div');
skyMenu.className = 'popmenu skymenu hidden';
skyMenu.innerHTML = `<div class="skies">${Object.entries(ED.SKY_SHAPES).map(([k, s]) => `<button type="button" data-sky="${k}"><canvas></canvas><span>${s.name}</span></button>`).join('')}</div>
  <div class="skyrows">${[['lead', 'ก่อนกระโดด'], ['tail', 'ตอนลงพื้น']].map(([k, t]) => `<div data-row="${k}"><span>${t}</span><button type="button" data-k="${k}" data-by="-1" aria-label="${t} ลดหนึ่งตัว">${svg(ICON.minus)}</button><b></b><button type="button" data-k="${k}" data-by="1" aria-label="${t} เพิ่มหนึ่งตัว">${svg(ICON.plus)}</button></div>`).join('')}</div>`;
body.append(skyMenu);
function paintSky() {
  const s = ED.sky;
  if (!s) return closeMenus();
  for (const b of skyMenu.querySelectorAll('[data-sky]')) { b.classList.toggle('on', b.dataset.sky === s.kind); b.setAttribute('aria-pressed', String(b.dataset.sky === s.kind)); }
  for (const r of skyMenu.querySelectorAll('[data-row]')) r.querySelector('b').textContent = `${s[r.dataset.row]} ตัว`;
}
skyBtn.onclick = () => {
  openMenu(skyMenu, skyBtn);
  if (skyMenu.classList.contains('hidden')) return;
  for (const b of skyMenu.querySelectorAll('[data-sky]')) ED.skyThumb(b.firstElementChild, b.dataset.sky);
  paintSky();
  // วางบนแถบพื้นของสนาม ไม่บังปลาที่กำลังเลือกลาย
  const r = ui.getBoundingClientRect(), h = skyMenu.offsetHeight, w = skyMenu.offsetWidth, b = skyBtn.getBoundingClientRect();
  skyMenu.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2))}px`;
  skyMenu.style.top = `${Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height * (GROUND_Y + 34) / VIEW.H))}px`;
};
skyMenu.addEventListener('click', (e) => {
  const b = e.target.closest('button'), s = ED.sky;
  if (!b || !s) return;
  ED.setSky(b.dataset.sky ? { kind: b.dataset.sky } : { [b.dataset.k]: s[b.dataset.k] + Number(b.dataset.by) });
  paintSky();
});
ED.onSay = (t) => toast(t, { sub: 'ไม่ชอบกดย้อนกลับได้', tone: 'good' });

// ── เมนู ──
const moreMenu = $('moreMenu'), slotMenu = $('slotMenu'), moreBtn = $('moreBtn'), slotBtn = $('slotBtn');
function closeMenus() {
  for (const [m, b] of [[moreMenu, moreBtn], [slotMenu, slotBtn], [skyMenu, skyBtn]]) { m.classList.add('hidden'); b.setAttribute('aria-expanded', 'false'); }
}
function openMenu(m, b, up) {
  const was = !m.classList.contains('hidden');
  closeMenus();
  if (was) return;
  m.classList.remove('hidden');
  b.setAttribute('aria-expanded', 'true');
  const r = b.getBoundingClientRect(), h = m.offsetHeight;
  m.style.left = `${Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left))}px`;
  m.style.top = `${Math.max(8, up ? r.top - h - 8 : Math.min(r.bottom + 8, innerHeight - h - 8))}px`;
}
addEventListener('pointerdown', (e) => { if (!e.target.closest('.popmenu, #moreBtn, #slotBtn, [data-do="sky"]')) closeMenus(); }, true);
addEventListener('keydown', (e) => { if (e.code === 'Escape') { closeMenus(); closeTry(); } });

const openSide = (tab) => { body.classList.remove('check-open'); body.classList.add('side-open'); document.querySelector(`#rTabs [data-tab="${tab}"]`)?.click(); };
$('sideClose').onclick = () => body.classList.remove('side-open');
$('checkClose').onclick = () => body.classList.remove('check-open');
const MENU = {
  help: () => showHelp(),
  layers: () => openSide('list'),
  check: () => { body.classList.remove('side-open'); body.classList.add('check-open'); $('runCheck').click(); },
  skies: () => {
    const n = ED.tidySky();
    toast(n ? `จัดปลากระโดดสองชั้นใหม่ให้ ${n} จุด` : 'ด่านนี้ไม่มีจุดกระโดดสองชั้นที่ต้องจัดเพิ่มแล้ว', n ? { sub: 'เลื่อนดูทั้งด่านได้เลย', tone: 'good', acts: [['โอเค'], ['ย้อนกลับ', ED.undo]] } : {});
  },
  gaps: () => {
    const n = ED.tidyGaps();
    toast(n ? `เว้นระยะปลาเป็น ${ED.FISH_GAP} ให้ ${n} แถว` : `ปลาในด่านนี้ห่างกัน ${ED.FISH_GAP} ขึ้นไปทุกแถวแล้ว`, n ? { sub: 'เลื่อนดูทั้งด่านได้เลย', tone: 'good', acts: [['โอเค'], ['ย้อนกลับ', ED.undo]] } : { tone: 'good' });
  },
  arcs: () => $('optArc').click(),
  grid: () => $('optGrid').click(),
  file: () => $('dlJson').click(),
  open: () => $('upJson').click(),
  code: () => $('showCode').click(),
  json: () => { $('copyJson').click(); toast('คัดลอกแล้ว วางส่งในแชตได้เลย', { tone: 'good' }); },
  pull: async () => {
    if (!await fetchGame()) return toast('ยังอ่านแมพในเกมไม่ได้', { tone: 'bad' });
    const m = gameMap();
    if (!m) return toast('ยังไม่มีแมพที่บันทึกในเกม');
    if (sigOf(m) === sigOf(ED.map())) return toast('ตรงกับแมพในเกมอยู่แล้ว', { tone: 'good' });
    if (!confirm('เอาแมพที่บันทึกในเกมมาแทนแมพที่เห็นอยู่ตอนนี้?\n(กดย้อนกลับได้)')) return;
    ED.setMap(m); synced(sigOf(m)); ED.goSlot(0);
  },
  base: () => {
    if (!confirm(`กลับไปใช้แมพตั้งต้นของ “${ED.stage.name}”?\nแมพที่จัดไว้จะถูกแทนที่ (กดย้อนกลับได้)`)) return;
    ED.setMap(null); ED.goSlot(0);
  },
};
moreBtn.onclick = () => {
  for (const [k, id] of [['arcs', 'optArc'], ['grid', 'optGrid']]) moreMenu.querySelector(`[data-do="${k}"] i`).textContent = $(id).checked ? 'เปิดอยู่' : 'ปิดอยู่';
  openMenu(moreMenu, moreBtn);
};
moreMenu.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  closeMenus();
  MENU[b.dataset.do]?.();
});

// ── ท่อน ──
slotBtn.onclick = () => {
  const i = ED.slotAt(ED.cam + VIEW.W / 2), n = ED.slots.length, wk = ED.canSave, own = ED.slotDoc(i), held = ED.pinsAt(i);
  if (ED.slot !== i) ED.goSlot(i);
  const rows = [
    ['l', '← สลับกับท่อนก่อนหน้า', i > 0], ['r', '→ สลับกับท่อนถัดไป', i < n - 1],
    ...(wk ? [['add', 'แทรกท่อนว่างถัดจากท่อนนี้', n < 60], ['copy', 'ทำสำเนาท่อนนี้', n < 60]] : []),
    null,
    ['clear', 'เอาของออกทั้งท่อน', true, 'bad'],
    ...(own?.items && ED.canReset(i) ? [['reset', 'คืนท่อนนี้เป็นแบบตั้งต้น', true]] : []),
    ...(wk ? [['del', 'ลบท่อนนี้ทิ้ง', n > 1 && !held.length, 'bad']] : []),
  ];
  slotMenu.innerHTML = `<p>ท่อนที่ ${i + 1} จากทั้งหมด ${n} ท่อน</p>` + rows.map((r) => (r ? `<button type="button" data-do="${r[0]}" class="${r[3] || ''}"${r[2] ? '' : ' disabled'}>${r[1]}</button>` : '<hr>')).join('')
    + (wk && held.length ? '<p>ท่อนนี้มีดาว ไอเทม หรือลานมินิเกมอยู่ ลากออกไปท่อนอื่นก่อนถึงจะลบได้</p>' : '');
  slotMenu.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    closeMenus();
    ({
      l: () => ED.swapSlot(i, i - 1), r: () => ED.swapSlot(i, i + 1), add: () => ED.addSlot(i), copy: () => ED.copySlot(i),
      clear: () => ED.clearSlot(i), reset: () => ED.resetSlot(i), del: () => ED.removeSlot(i),
    })[b.dataset.do]?.();
    if (['clear', 'del', 'reset'].includes(b.dataset.do)) toast({ clear: 'เอาของออกแล้ว', del: 'ลบท่อนแล้ว', reset: 'คืนแบบตั้งต้นแล้ว' }[b.dataset.do], { acts: [['ย้อนกลับ', ED.undo], ['โอเค']] });
  };
  openMenu(slotMenu, slotBtn, true);
};

// ── บันทึกลงเกม ──
const saveBtn = $('saveGame'), tryBtn = $('tryBtn');
let game = null, checkT = 0, issues = [];   // game = แมพทุกด่านที่บันทึกในเกม · null = ไม่ได้เปิดจากเครื่องคอม (บันทึกไม่ได้)
const gameMap = () => game?.[ED.stage.id] || null;
/** ลายเซ็นของแมพ: เลขประจำตัวชิ้นสุ่มใหม่ทุกครั้งที่โหลด จึงไล่เลขใหม่ตามลำดับก่อนเทียบ */
function sigOf(m) {
  const c = m && cleanMap(m, ED.stage.id), seen = new Map();
  return c && JSON.stringify(c, (k, v) => (['id', 'd', 'grp', 'runTo'].includes(k) && typeof v === 'string' ? (seen.has(v) || seen.set(v, seen.size), seen.get(v)) : v));
}
const synced = (sig) => write(SYNC_KEY, { ...read(SYNC_KEY), [ED.stage.id]: sig });
async function fetchGame() {
  try {
    const r = await fetch(SAVE_URL, { cache: 'no-store' });
    if (!r.ok || !/json/.test(r.headers.get('content-type') || '')) return null;
    return (game = await r.json());
  } catch { return null; }   // หลุดชั่วคราว = ใช้ค่าที่อ่านไว้ล่าสุด
}
const same = () => sigOf(ED.map()) === sigOf(gameMap() || ED.baseMap());
function paintSave() {
  const wk = ED.mode === 'stage' && ED.canSave;
  body.classList.toggle('has-map', wk);
  tryBtn.hidden = !wk;
  saveBtn.hidden = !wk || !game;
  if (!wk || !game) return;
  const ok = same();
  saveBtn.classList.toggle('saved', ok);
  saveBtn.textContent = ok ? 'บันทึกแล้ว' : 'บันทึกลงเกม';
}
const seeIssue = (q) => { ED.clear(); glideTo(q.x - VIEW.W * 0.45); };
saveBtn.onclick = async () => {
  issues = ED.problems();
  const stop = issues.find((q) => q.stop);
  if (stop) return toast('ยังบันทึกไม่ได้', { sub: stop.text, tone: 'bad', acts: [['พาไปดู', () => seeIssue(stop)], ['ปิด']] });
  const map = ED.map(), id = ED.stage.id, sig = sigOf(map);
  if (!sig) return toast('แมพนี้ยังบันทึกไม่ได้', { sub: 'มีท่อนที่เกมไม่รู้จัก ลองกดย้อนกลับ', tone: 'bad' });
  if (same()) return toast('บันทึกในเกมแล้ว', { tone: 'good' });
  saveBtn.disabled = true;
  try {
    // อ่านของล่าสุดก่อน — เครื่องอื่นอาจเพิ่งบันทึกไป
    const before = sigOf(gameMap());
    if (!await fetchGame()) throw new Error('ติดต่อเครื่องคอมไม่ได้');
    if (sigOf(gameMap()) !== before && sigOf(gameMap()) !== sig && !confirm('แมพในเกมเพิ่งถูกบันทึกจากอีกเครื่อง จะเขียนทับด้วยแมพที่เห็นอยู่ตอนนี้ไหม?')) return;
    const next = { ...game, [id]: map };
    const r = await fetch(SAVE_URL, { method: 'POST', headers: { 'content-type': 'application/json', 'x-banana-lab': '1' }, body: JSON.stringify(next) });
    if (!r.ok) throw new Error(await r.text());
    game = next; synced(sig);
    const bad = issues[0];
    toast('บันทึกลงเกมแล้ว', bad
      ? { sub: `มีจุดที่น่าดูอีก ${issues.length} จุด: ${bad.text}`, tone: 'good', acts: [['พาไปดู', () => seeIssue(bad)], ['โอเค']] }
      : { sub: 'เปิดเกมใหม่ก็เล่นแมพนี้ได้เลย', tone: 'good' });
  } catch (e) {
    toast('บันทึกไม่สำเร็จ', { sub: String(e.message || e).slice(0, 120), tone: 'bad', acts: [['ลองอีกครั้ง', () => saveBtn.click()], ['ปิด']] });
  } finally { saveBtn.disabled = false; paintSave(); }
};
let lastStage = '';
/** เปิดด่านมาแล้วแมพในเกมไม่ตรงกับในเครื่องนี้: ยังไม่เคยแก้ = ดึงมาให้เลย · แก้ค้างอยู่ = ถามก่อน */
function compare() {
  const gm = gameMap();
  if (ED.mode !== 'stage' || !ED.canSave || !gm) return;
  const mine = sigOf(ED.map()), theirs = sigOf(gm), pull = () => { ED.setMap(gm); synced(theirs); ED.goSlot(0); };
  if (mine === theirs) return synced(theirs);
  if (mine === sigOf(ED.baseMap()) || mine === read(SYNC_KEY)?.[ED.stage.id]) { pull(); return toast('เปิดแมพล่าสุดที่บันทึกในเกมให้แล้ว', { tone: 'good' }); }
  if (read(SYNC_KEY)?.[ED.stage.id] === theirs) return;   // แก้ต่อจากของในเกม ยังไม่ได้กดบันทึก
  toast('แมพในเกมไม่ตรงกับแมพในเครื่องนี้', { sub: 'น่าจะบันทึกจากอีกเครื่อง จะใช้อันไหนดี', acts: [['ใช้แมพในเกม', pull], ['ใช้แมพเครื่องนี้', () => synced(theirs)]] });
}
ED.onChange = () => {
  clearTimeout(checkT);
  checkT = setTimeout(() => {
    paintSave();
    const key = `${ED.mode}:${ED.stage.id}`;
    if (key !== lastStage) { lastStage = key; compare(); }
  }, 180);
};

// ── ลองเล่นจากตรงที่มองอยู่ ──
let tryBox = null;
function closeTry() { tryBox?.remove(); tryBox = null; }
tryBtn.onclick = () => {
  const stop = ED.problems().find((q) => q.stop);
  if (stop) return toast('ยังลองเล่นไม่ได้', { sub: stop.text, tone: 'bad', acts: [['พาไปดู', () => seeIssue(stop)], ['ปิด']] });
  if (!write(TRY_KEY, { id: ED.stage.id, map: ED.map(), from: ED.tryFrom() })) return toast('พื้นที่เก็บในเครื่องเต็ม', { tone: 'bad' });
  closeTry();
  tryBox = document.createElement('div');
  tryBox.className = 'trybox';
  tryBox.innerHTML = `<header><span>กำลังลองเล่นแมพที่จัดอยู่ ยังไม่บันทึกลงเกม</span><button type="button" class="btn ghost" data-do="again">เริ่มตรงเดิมอีกครั้ง</button><button type="button" class="xbtn" aria-label="ปิด">${
    '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'}</button></header><iframe title="ลองเล่น" allow="autoplay" src="./?weekly=1&try=1"></iframe>`;
  const frame = tryBox.querySelector('iframe');
  tryBox.querySelector('.xbtn').onclick = closeTry;
  tryBox.querySelector('[data-do]').onclick = () => { frame.contentWindow.postMessage('mz-try-again', location.origin); frame.focus(); };
  frame.onload = () => frame.focus();
  body.append(tryBox);
};

// ── วิธีใช้ ──
const help = document.createElement('div');
help.className = 'helpbox'; help.hidden = true;
help.innerHTML = `<div role="dialog" aria-label="วิธีใช้"><h2>จัดแมพยังไง</h2><ol>
  <li>เลือกของจากถาดด้านล่าง แล้วลากขึ้นไปวางในสนาม</li>
  <li>แตะของในสนามเพื่อเลือก ลากเพื่อย้าย มีปุ่มสำเนาและลบขึ้นข้าง ๆ</li>
  <li>เลื่อนดูทั้งด่านด้วยแถบยาวใต้สนาม หรือลากตรงที่ว่าง</li>
  <li>ปลากระโดดสองชั้น: แตะชิปหนึ่งที ระบบวางคร่อมสิ่งกีดขวางที่ต้องกระโดดสองชั้นให้เอง กดปุ่ม “ลาย” เพื่อเปลี่ยนแบบ</li>
  <li>ดาว ไอเทม และลานมินิเกม ลากย้ายได้เหมือนกัน</li>
  <li>ปลาปักเป้ากับลูกสมุนป่วน อยู่ในถาดหมวด “โหลเก็บปลา” เพิ่มหรือลบได้</li>
  <li>กด “ลองเล่นตรงนี้” เพื่อเล่นจากจุดที่มองอยู่</li>
  <li>พอใจแล้วกด “บันทึกลงเกม” วางพลาดก็กดย้อนกลับได้</li>
</ol><button type="button" class="btn">เข้าใจแล้ว</button></div>`;
body.append(help);
const showHelp = () => { help.hidden = false; };
help.onclick = (e) => { if (e.target === help || e.target.closest('.btn')) { help.hidden = true; write(HELP_KEY, 1); } };
if (ED.mode === 'stage' && !read(HELP_KEY)) showHelp();

// ถาดของ: ล้อเมาส์ = เลื่อนซ้ายขวา
$('kitPane').addEventListener('wheel', (e) => {
  if (ED.mode !== 'stage' || !e.deltaY || e.shiftKey) return;
  e.preventDefault(); e.currentTarget.scrollLeft += e.deltaY;
}, { passive: false });
addEventListener('focus', () => fetchGame().then(() => { paintSave(); if (!tryBox) compare(); }));

paintSave();
fetchGame().then(() => { lastStage = ''; ED.onChange(); });
