// src/town-lab/main.js — หน้าตาและปุ่มทั้งหมดของหน้าจัดเมือง (พื้นที่จัดวางอยู่ใน stage.js · เทมเพลตใน store.js)
import { PIECES, GROUPS, DRESS, TYPES, WORLD_W, MID, BRIDGE_HALF, LEVELS, depthOf, rowOf, levelOf } from '../town/plan/pieces.js';
import { warmRiver } from '../town/river/index.js';
import { warmFalls } from '../town/river/falls.js';
import * as art from './art.js';
import { check, distribute, span, isBig, tidy, clampMove, bankOf, bound } from './tools.js';
import * as store from './store.js';
import * as stage from './stage.js';

const { FIXED, shot, sizeOf, drawShot, shootBacks, setHour } = art;
const $ = (s) => document.querySelector(s), plan = store.plan, { sel, opt, view } = stage, DEV = import.meta.env.DEV;
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
const I = (d, o = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${o}>${d}</svg>`;
const ICON = {
  undo: I('<path d="M4 9h10a6 6 0 0 1 0 12h-3M4 9l5-5M4 9l5 5"/>'), redo: I('<path d="M20 9H10a6 6 0 0 0 0 12h3M20 9l-5-5M20 9l-5 5"/>'),
  move: I('<path d="M6 3l12 9-6 1.2L9.4 19z"/>'), hand: I('<path d="M12 3v18M3 12h18M12 3L9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>'),
  multi: I('<rect x="3.500" y="3.500" width="17" height="17" rx="2" stroke-dasharray="3.600 3.200"/><path d="M8.500 12.200l2.500 2.500 4.800-5"/>'),
  snap: I('<path d="M5 4v8a7 7 0 0 0 14 0V4h-4.500v8a2.500 2.500 0 0 1-5 0V4zM5 8.500h4.500M14.500 8.500H19"/>'), push: I('<rect x="8.500" y="6" width="7" height="12" rx="2"/><path d="M5.500 9L2.500 12l3 3M18.500 9l3 3-3 3"/>'),
  name: I('<path d="M4 5h11l5 7-5 7H4zM8.500 12h4"/>'), dawn: I('<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 4v4M9.500 6L12 3.500 14.500 6M4 11l1.800 1.200M20 11l-1.800 1.200"/>'), dusk: I('<path d="M3 18h18M6.500 18a5.500 5.500 0 0 1 11 0M12 4v4M9.500 6L12 8.500 14.500 6M4 11l1.800 1.200M20 11l-1.800 1.200"/>'), moon: I('<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>'), sun: I('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>'),
  copy: I('<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'), bin: I('<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>'), box: I('<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>'),
  flip: I('<path d="M12 3v18M9 7L3.500 17H9zM15 7l5.500 10H15z"/>'), front: I('<rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor"/><path d="M5 15a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1"/>'), back: I('<rect x="4" y="4" width="11" height="11" rx="2"/><path d="M18.500 9H19a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1v-.500" fill="currentColor"/>'),
  lock: I('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'), open: I('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 7.600-1.700"/>'),
  group: I('<rect x="3.500" y="3.500" width="17" height="17" rx="3" stroke-dasharray="2.500 3"/><rect x="7" y="7" width="5" height="5" rx="1.200"/><rect x="12.500" y="12.500" width="5" height="5" rx="1.200"/>'), even: I('<path d="M3 4v16M21 4v16"/><rect x="6.500" y="8" width="4" height="8" rx="1"/><rect x="13.500" y="8" width="4" height="8" rx="1"/>'),
  left: I('<path d="M14.500 5.500L8 12l6.500 6.500"/>'), right: I('<path d="M9.500 5.500L16 12l-6.500 6.500"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'), map: I('<rect x="3" y="4" width="18" height="4.500" rx="1.500"/><rect x="3" y="10" width="18" height="4.500" rx="1.500"/><rect x="3" y="16" width="18" height="4.500" rx="1.500"/>'),
  more: I('<circle cx="5.500" cy="12" r="1.200" fill="currentColor"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/><circle cx="18.500" cy="12" r="1.200" fill="currentColor"/>'), pin: I('<path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'), help: I('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.600 2.300c-.800.400-1.100.900-1.100 1.700M12 16.800v.100"/>'), shelf: I('<rect x="3.500" y="4" width="17" height="16" rx="3"/><path d="M9.500 4v16"/>'),
};
const groupName = Object.fromEntries(GROUPS.map((g) => [g.id, g.name]));
/** คำที่เบราว์เซอร์ไม่รู้จักแล้วตัดกลางคำ ("คอสมอ/ส") — ใส่ตัวเชื่อมห้ามตัดให้ทั้งคำอยู่บรรทัดเดียวกัน */
const tie = (t) => t.replace(/คอสมอส|แทรมโพลีน|ลาเวนเดอร์|ไฮเดรนเยีย|คุณนายตื่นสาย|ดอกพุด|จิ๋ว|ผักตบชวา|ธูปฤาษี|ธรรมชาติ|สวนสาธารณะ|กุหลาบ|ริมคลอง/g, (w) => w.replace(/(?!^)(?=[ก-ฮเ-ไ])/g, '\u2060'));
let toastT = 0; export const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };

// ── กล่องถาม ─────────────────────────────────────────────────────
/** กล่องข้อความ: fields = [{ id, label, value }] · คืนค่าเมื่อกดปุ่ม (null = ยกเลิก) */
function ask({ title, html = '', field, ok = 'ตกลง', no = 'ยกเลิก' }) {
  const d = $('#dlg');
  d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${html}${field ? `<input name="v" maxlength="40" value="${esc(field)}" autocomplete="off">` : ''}<div class="row">${no ? `<button class="btn ghost" value="no" type="submit" formnovalidate>${no}</button>` : ''}<button class="btn okbtn" value="ok" type="submit">${ok}</button></div></form>`;
  d.showModal(); const i = d.querySelector('input[name=v]'); if (i) { i.focus(); i.select(); i.addEventListener('keydown', (e) => { if (e.code === 'Enter') { e.preventDefault(); d.close('ok'); } }); } else d.querySelector('.okbtn').focus();
  return new Promise((r) => { d.onclose = () => r(d.returnValue === 'ok' ? (i ? i.value : true) : null); d.returnValue = ''; });
}
/** เมนูเล็กใต้ปุ่ม: items = [[ข้อความ, ฟังก์ชัน, ชนิด]] */
function menu(btn, items) {
  const p = $('#pop'), b = btn.getBoundingClientRect(); p.innerHTML = ''; p.hidden = false;
  for (const [t, f, kind] of items) { const e = Object.assign(document.createElement('button'), { type: 'button', className: kind || '', textContent: t }); e.onclick = () => { p.hidden = true; f(); }; p.append(e); }
  const w = p.offsetWidth, h = p.offsetHeight; p.style.left = Math.max(8, Math.min(innerWidth - w - 8, b.left)) + 'px'; p.style.top = (b.bottom + h + 12 > innerHeight ? b.top - h - 6 : b.bottom + 6) + 'px';
}
addEventListener('pointerdown', (e) => { if (!e.target.closest('#pop')) $('#pop').hidden = true; }, true);

// ── เทมเพลต ─────────────────────────────────────────────────────
function tabs() {
  const S = store.store; $('#tabs').innerHTML = S.list.map((p) => `<button type="button" class="tab${p.id === S.cur ? ' on' : ''}" data-id="${p.id}">${esc(p.name)}${store.status.active === p.id ? '<em></em>' : ''}${p.id === S.cur ? `<span class="dots">${ICON.more}</span>` : ''}</button>`).join('') + `<button type="button" class="tab add" aria-label="เพิ่มผังใหม่">${ICON.plus}<span>ผังใหม่</span></button>`;
  $('#tabs .on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); gameState();
}
/** ป้ายบนแท็บ + ปุ่มส่งเข้าเกม: บอกเมื่อแก้ผังที่เกมใช้อยู่แล้วยังไม่ได้ส่ง */
function gameState() {
  const p = store.store.list.find((o) => o.id === store.status.active), e = $('#tabs em'), old = p && store.inGame(p) === 'old';
  if (e) { e.textContent = old ? 'แก้แล้ว ยังไม่ส่งเข้าเกม' : 'ใช้อยู่'; e.classList.toggle('old', old); }
  $('#use').textContent = p === plan() && old ? 'อัปเดตในเกม' : 'ใช้ในเกม';
}
const newName = () => { for (let i = 1; ; i++) { const n = 'ผังของฉัน ' + i; if (!store.store.list.some((p) => p.name === n)) return n; } };
async function create(items) { const n = await ask({ title: 'ตั้งชื่อผังใหม่', field: newName(), ok: 'สร้างผัง' }); if (n != null) { store.add(n || newName(), items); toast('สร้างผังใหม่แล้ว จัดได้เลย'); } }
const down = (text, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
function pickFile() { const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' }); i.onchange = async () => { try { store.importText(await i.files[0].text()); toast('นำผังเข้ามาแล้ว'); } catch { toast('ไฟล์นี้ไม่ใช่ผังเมืองค่ะ'); } }; i.click(); }
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('.tab'); if (!b) return;
  if (b.classList.contains('add')) return menu(b, [['เริ่มจากพื้นที่โล่ง', () => create([])], ['เริ่มจากแบบปัจจุบัน', () => create(store.STARTER.now.items)], ['ทำสำเนาผังที่เปิดอยู่', () => create(plan().items)], ['เปิดจากไฟล์', pickFile]]);
  if (b.dataset.id !== store.store.cur) return store.open(b.dataset.id);
  const p = plan(), base = !!store.STARTER[p.id];
  menu(b, [
    ['ทำสำเนา', () => create(p.items)], ...(base ? [] : [['เปลี่ยนชื่อ', async () => { const n = await ask({ title: 'เปลี่ยนชื่อผัง', field: p.name }); if (n) store.rename(n); }]]),
    ['บันทึกเป็นไฟล์', () => down(store.exportText(), p.name)],
    base ? ['คืนค่าเริ่มต้น', async () => { if (await ask({ title: `คืน “${p.name}” เป็นแบบแรก?`, html: '<p>ที่แก้ไว้ในผังนี้จะหายไป ถ้าอยากเก็บให้ทำสำเนาก่อนนะคะ (กดย้อนกลับได้)</p>', ok: 'คืนค่า' })) store.restore(); }, 'warn']
      : ['ลบผังนี้', async () => { if (await ask({ title: `ลบ “${p.name}”?`, html: '<p>ลบแล้วเรียกคืนไม่ได้ค่ะ</p>', ok: 'ลบผัง' })) { store.remove(); toast('ลบผังแล้ว'); } }, 'warn'],
  ]);
});
function savedText() { const s = store.status; $('#saved').textContent = s.error ? 'บันทึกลงโปรเจกต์ไม่ได้ เก็บในเครื่องนี้แทน' : s.saving ? 'กำลังบันทึก…' : !s.local ? 'เครื่องนี้เก็บผังไม่ได้ บันทึกเป็นไฟล์ไว้ด้วยนะคะ' : s.file ? 'บันทึกในโปรเจกต์แล้ว' : 'บันทึกในเครื่องนี้แล้ว'; }

// ── คลังสถานที่ ───────────────────────────────────────────────────
const FILTERS = [['all', 'ทั้งหมด'], ['copy', 'ก๊อปวางได้'], ['only', 'มีชิ้นเดียว'], ['left', 'ยังไม่ได้วาง']];
const NOTE = { all: 'ลากมาวางบนเมือง หรือแตะเพื่อวางกลางจอ', copy: 'ไม่กระทบระบบเกม วางกี่ชิ้นก็ได้', only: 'ผูกกับระบบเกม มีได้ชิ้นเดียว', left: 'ร้านและโซนที่ยังไม่มีในผังนี้' };
let filter = 'all', word = '';
const count = () => { const m = {}; for (const q of plan().items) m[q.t] = (m[q.t] || 0) + 1; return m; };
function filters() { const n = count(), left = TYPES.filter((t) => PIECES[t].only && !n[t]).length; $('#filters').innerHTML = FILTERS.map(([id, t]) => `<button type="button" class="chip${id === filter ? ' on' : ''}" data-f="${id}">${id === 'only' ? ICON.lock : id === 'copy' ? ICON.copy : ''}${t}${id === 'left' && left ? `<b>${left}</b>` : ''}</button>`).join(''); $('#note').textContent = NOTE[filter]; }
function thumb(t) {
  const n = PIECES[t].n?.[0] && t === 'land' ? 3 : undefined, s = shot(t, n), k = Math.min(2, 118 / s.box[2], 74 / s.box[3]), cv = Object.assign(document.createElement('canvas'), { width: 256, height: 160 }), c = cv.getContext('2d');
  c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingQuality = 'high'; const w = s.box[2] * k, h = s.box[3] * k; c.translate(64 - w / 2 - s.box[0] * k, 77 - h - s.box[1] * k); c.scale(k, k); art.crisp(s, k * 2); drawShot(c, s, k * 2); return cv;
}
const thumbs = new Map(), thumbOf = (t) => { let v = thumbs.get(t); if (!v) thumbs.set(t, (v = thumb(t))); return v; };
function cards() {
  const n = count(), box = $('#cards'), key = word.trim().toLowerCase(), ok = (t) => { const P = PIECES[t]; return (filter === 'all' || (filter === 'copy' ? !P.only : filter === 'only' ? P.only : P.only && !n[t])) && (!key || (P.name + groupName[P.g] + (P.fit || '')).toLowerCase().includes(key)); };
  const keep = box.scrollTop; box.textContent = '';
  for (const g of filter === 'copy' ? [...GROUPS.filter((o) => DRESS.includes(o.id)), ...GROUPS.filter((o) => !DRESS.includes(o.id))] : GROUPS) {
    const list = TYPES.filter((t) => PIECES[t].g === g.id && ok(t)); if (!list.length) continue;
    const s = document.createElement('section'); s.innerHTML = `<h3><i style="background:${stage.colorOf(list[0])}"></i>${g.name}</h3><div class="grid"></div>`;
    for (const t of list) {
      const P = PIECES[t], b = document.createElement('button'); b.type = 'button'; b.className = 'card' + (P.only && n[t] ? ' used' : ''); b.dataset.t = t; b.title = P.only ? 'มีได้ชิ้นเดียว: ' + P.why : 'ก๊อปวางได้ไม่จำกัด ไม่กระทบระบบเกม' + (P.fit ? ' · เหมาะกับ ' + P.fit : '');
      b.append(thumbOf(t)); b.insertAdjacentHTML('beforeend', `<span>${tie(P.name)}</span>${P.fit ? `<em>${tie(P.fit)}</em>` : ''}<small class="${P.only ? 'only' : 'copy'}">${P.only ? ICON.lock + (n[t] ? 'ดูที่ตั้ง' : 'มีชิ้นเดียว') : ICON.copy + (n[t] ? `มี ${n[t]} ชิ้น` : 'ก๊อปวางได้')}</small>`); s.querySelector('.grid').append(b);
    }
    box.append(s);
  }
  if (!box.children.length) box.innerHTML = `<p class="none">${filter === 'left' && !key ? 'วางครบทุกร้านแล้วค่ะ' : 'ไม่เจอของที่ค้นหา'}</p>`;
  box.scrollTop = keep;
}
const shelf = () => { filters(); cards(); };
$('#filters').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; opt.dim = filter === 'copy' ? (q) => !!PIECES[q.t].only : filter === 'only' ? (q) => !PIECES[q.t].only : null; stage.redraw(); shelf(); $('#cards').scrollTop = 0; });
$('#find').addEventListener('input', (e) => { word = e.target.value; cards(); });
let pull = null; const ghost = $('#ghost');
$('#cards').addEventListener('pointerdown', (e) => { const b = e.target.closest('.card'); if (b && e.button === 0) pull = { t: b.dataset.t, b, x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; });
addEventListener('pointermove', (e) => {
  if (!pull || e.pointerId !== pull.id) return;
  if (!pull.on) {
    const dx = e.clientX - pull.x, dy = e.clientY - pull.y; if (Math.hypot(dx, dy) < 8 || (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx))) return;
    if (PIECES[pull.t].only && count()[pull.t]) { toast(`“${PIECES[pull.t].name}” วางไปแล้ว มีได้ชิ้นเดียวค่ะ`); stage.locate(plan().items.filter((q) => q.t === pull.t)); pull = null; return; }
    pull.on = true; ghost.textContent = ''; const s = thumbOf(pull.t), g = Object.assign(document.createElement('canvas'), { width: s.width, height: s.height }); g.getContext('2d').drawImage(s, 0, 0); ghost.append(g); document.body.classList.add('pulling');
  }
  ghost.hidden = stage.dragNew(pull.t, e.clientX, e.clientY); ghost.style.transform = `translate(${e.clientX - 64}px, ${e.clientY - 60}px)`;
});
const letGo = (e, ok) => {
  if (!pull || e.pointerId !== pull.id) return; const p = pull; pull = null; ghost.hidden = true; document.body.classList.remove('pulling');
  if (p.on) { if (!ok || !stage.dropNew()) stage.abortNew(); return; }
  if (!ok || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8 || !e.target.closest('.card')) return;
  const had = plan().items.filter((q) => q.t === p.t); if (PIECES[p.t].only && had.length) { stage.select(had); stage.locate(had); return; }
  const P = PIECES[p.t], mid = stage.centre() ?? (P.bank === 0 ? MID / 2 : MID + BRIDGE_HALF + 900); let q;
  store.edit((it) => { q = stage.placeAt(p.t, mid); it.push(q); }); stage.select([q]); stage.locate([q]);
};
addEventListener('pointerup', (e) => letGo(e, true)); addEventListener('pointercancel', (e) => letGo(e, false));

// ── เครื่องมือด้านบน ────────────────────────────────────────────────
let hour = 12;
const TIMES = [['เช้า', 6.6, 'dawn'], ['กลางวัน', 12, 'sun'], ['เย็น', 17.6, 'dusk'], ['กลางคืน', 21, 'moon']];
$('#tools').innerHTML = `
  <div class="set"><button type="button" class="tool" data-a="undo">${ICON.undo}<span>ย้อนกลับ</span></button><button type="button" class="tool" data-a="redo">${ICON.redo}<span>ทำซ้ำ</span></button></div>
  <div class="set"><button type="button" class="tool" data-tool="move">${ICON.move}<span>ย้ายของ</span></button><button type="button" class="tool" data-tool="hand">${ICON.hand}<span>เลื่อนดู</span></button><button type="button" class="tool" data-tool="multi">${ICON.multi}<span>เลือกหลายชิ้น</span></button></div>
  <div class="set"><button type="button" class="tool" data-o="snap" title="ดูดให้ชิดหรืออยู่กลางช่องว่างพอดี">${ICON.snap}<span>แม่เหล็ก</span></button><button type="button" class="tool" data-o="push" title="ลากร้านไปชน ร้านข้าง ๆ จะขยับหลีกให้">${ICON.push}<span>ดันของข้าง ๆ</span></button><button type="button" class="tool" data-o="names">${ICON.name}<span>ป้ายชื่อ</span></button></div>
  <div class="set time">${TIMES.map(([t, , ic], i) => `<button type="button" class="tool" data-t="${i}">${ICON[ic]}<span>${t}</span></button>`).join('')}<label><output id="clockt"></output><input type="range" id="clock" min="0" max="24" step="0.25" aria-label="เวลา"></label></div>`;
let backT = 0;
function setTime(h, now) { hour = h; setHour(h % 24); $('#clock').value = h; const m = Math.round((h % 24) * 60); $('#clockt').textContent = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; $('#tools').querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', TIMES[+b.dataset.t][1] === h)); clearTimeout(backT); const go = () => { shootBacks(); stage.redraw(); }; if (now) go(); else backT = setTimeout(go, 60); }
$('#clock').addEventListener('input', (e) => setTime(+e.target.value));
function toolState() { const q = $('#tools'); q.querySelector('[data-a=undo]').disabled = !store.canUndo(); q.querySelector('[data-a=redo]').disabled = !store.canRedo(); q.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', opt.tool === b.dataset.tool)); q.querySelectorAll('[data-o]').forEach((b) => b.setAttribute('aria-pressed', opt[b.dataset.o])); issues(); }
const setTool = (t) => { opt.tool = t; toolState(); hint(); stage.redraw(); };
$('#tools').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.a === 'undo') store.undo(); else if (d.a === 'redo') store.redo(); else if (d.tool) setTool(d.tool); else if (d.o) { opt[d.o] = !opt[d.o]; toolState(); stage.redraw(); } else if (d.t) setTime(TIMES[+d.t][1], true);
});
$('#issue').addEventListener('click', (e) => issueMenu(e.currentTarget));
/** สรุปสิ่งที่ควรดู: ยังไม่ได้วาง / ทับกัน */
function issues() { const r = check(plan().items, sizeOf), b = $('#issue'), a = []; if (r.overlap.length) a.push(`ทับกัน ${r.overlap.length} จุด`); if (r.missing.length) a.push(`ยังไม่ได้วาง ${r.missing.length}`); b.textContent = a.join(' · ') || 'วางครบ ไม่ทับกัน'; b.classList.toggle('ok', !a.length); b.classList.toggle('bad', !!r.overlap.length); }
function issueMenu(b) {
  const r = check(plan().items, sizeOf), list = r.overlap.map(([x, y]) => [`${PIECES[x.t].name} ทับกับ ${PIECES[y.t].name}`, () => { stage.select([x, y]); stage.locate([x, y]); }]);
  if (r.missing.length) list.push([`ดูร้านที่ยังไม่ได้วาง (${r.missing.length})`, () => { showShelf(true); $('#filters [data-f=left]').click(); }]);
  if (list.length) menu(b, list);
}
function help() {
  ask({ title: 'วิธีจัดเมือง', no: '', html: `<ul>
    <li><b>วางของ</b> ลากจากคลังด้านซ้ายลงบนเมือง หรือแตะการ์ดให้วางกลางจอ</li>
    <li><b>ย้าย</b> ลากของในเมืองได้เลย เปิด “ดันของข้าง ๆ” ไว้ ร้านรอบ ๆ จะหลีกให้</li>
    <li><b>เลือกความลึก</b> ดอกไม้ ต้นหญ้า ก้อนหิน และของประดับชิ้นเล็ก ลากขึ้น = ไปอยู่หลังร้าน ลากลง = มาทางเดินหรือริมน้ำ หรือกดปุ่ม “หลังร้าน · แนวร้าน · ทางเดิน · ริมน้ำ” ที่แถบด้านล่าง (ซูมเข้ามาก่อนจึงลากขึ้น–ลงได้)</li>
    <li><b>ก๊อป</b> เลือกของแล้วกดก๊อปวาง (Ctrl+D) หรือกด Alt ค้างแล้วลาก</li>
    <li><b>เลื่อนดู</b> ลากพื้นว่าง · สองนิ้วบนจอสัมผัส · กดเว้นวรรคค้างแล้วลาก · แตะแผนที่ย่อด้านล่าง</li>
    <li><b>ซูม</b> ล้อเมาส์ หรือหุบ/กางสองนิ้ว ออกสุดจะเห็นทั้งเมือง</li>
    <li><b>เลือกหลายชิ้น</b> กด Shift แล้วคลิกหรือลากคลุม แล้วจัดกลุ่มหรือเว้นระยะเท่ากันได้</li>
    <li><b>ปุ่มลัด</b> ลูกศรขยับทีละ 1 รวมขึ้น–ลง (Shift = 10) · Delete ลบ · F กลับด้าน · Ctrl+Z ย้อนกลับ · Ctrl+Y ทำซ้ำ · Ctrl+G จัดกลุ่ม</li></ul>` });
}

// ── แถบของที่เลือก ─────────────────────────────────────────────────
const act = (a, icon, text, o = '') => `<button type="button" class="tool" data-i="${a}" ${o}>${icon}<span>${text}</span></button>`;
function inspect() {
  const box = $('#inspect'), S = [...sel]; box.classList.toggle('on', S.length > 0); if (!S.length) { box.innerHTML = '<p class="tip">แตะของในเมืองเพื่อย้าย ก๊อป ปรับขนาด หรือเก็บเข้าคลัง</p>'; return; }
  const one = S.length === 1 ? S[0] : null, copies = S.filter((q) => !PIECES[q.t].only).length, locked = S.every((q) => q.k), grouped = S.some((q) => q.g), flips = S.some((q) => PIECES[q.t].flip), sized = S.filter((q) => PIECES[q.t].size), deep = S.filter((q) => PIECES[q.t].y && !q.b), backs = S.filter((q) => PIECES[q.t].back), P = one && PIECES[one.t];
  box.innerHTML = `<div class="bar"><div class="who"><b>${one ? tie(P.name) : `เลือก ${S.length} ชิ้น`}</b>${one ? `<small class="${P.only ? 'only' : 'copy'}">${P.only ? ICON.lock + 'มีได้ชิ้นเดียว · ' + P.why : ICON.copy + (P.fit ? 'เหมาะกับ ' + tie(P.fit) : 'ก๊อปวางได้ ไม่กระทบระบบเกม')}</small>` : `<small>${copies ? `ก๊อปได้ ${copies} ชิ้น` : 'ทุกชิ้นมีได้ชิ้นเดียว'}</small>`}</div>
    <div class="acts">${deep.length ? deepBar(deep[0], locked) : ''}${act('copy', ICON.copy, 'ก๊อปวาง', copies ? '' : 'disabled title="ของชิ้นนี้ผูกกับระบบเกม ก๊อปไม่ได้"')}${act('del', one && P.only ? ICON.box : ICON.bin, one && P.only ? 'เก็บเข้าคลัง' : 'ลบ', locked ? 'disabled' : '')}
    <span class="nudge">${act('l', ICON.left, 'ซ้าย', locked ? 'disabled' : '')}${one ? `<label>ตำแหน่ง<input type="number" id="posx" value="${Math.round(one.x)}" step="1" ${locked ? 'disabled' : ''}></label>` : ''}${act('r', ICON.right, 'ขวา', locked ? 'disabled' : '')}</span>
    ${flips ? act('flip', ICON.flip, 'กลับด้าน', locked ? 'disabled' : '') : ''}${sized.length ? `<label class="size">ขนาด<input type="range" id="size" min="${PIECES[sized[0].t].size[0]}" max="${PIECES[sized[0].t].size[1]}" step="0.05" value="${sized[0].s || 1}" ${locked ? 'disabled' : ''}></label>` : ''}
    ${backs.length ? act('back', backs[0].b ? ICON.back : ICON.front, backs[0].b ? 'อยู่หลังร้าน' : 'อยู่หน้าร้าน', locked ? 'disabled' : '') : ''}${one && P.n ? `<span class="nudge">${act('n-', ICON.minus, 'สั้นลง', locked || one.n <= P.n[0] ? 'disabled' : '')}${act('n+', ICON.plus, 'ยาวขึ้น', locked || one.n >= P.n[1] ? 'disabled' : '')}</span>` : ''}
    ${S.length > 1 ? act('even', ICON.even, 'เว้นระยะเท่ากัน', locked ? 'disabled' : '') + (grouped ? '' : act('group', ICON.group, 'จัดกลุ่ม')) : ''}${grouped ? act('ungroup', ICON.group, 'แยกกลุ่ม') : ''}${one && !grouped ? act('zone', ICON.group, 'เลือกทั้งหมวด') : ''}
    ${act('lock', locked ? ICON.lock : ICON.open, locked ? 'ปลดล็อก' : 'ล็อกไว้')}${one ? '' : act('none', ICON.move, 'เลิกเลือก')}</div></div>`;
}
/** เลือกความลึก: ปุ่มชั้น (หลังร้าน → ริมน้ำ) + แถบเลื่อนละเอียด · ของในน้ำ/ของแบนมีแค่แถบ */
function deepBar(q, locked) {
  const P = PIECES[q.t], off = locked ? 'disabled' : '', bar = `<input type="range" id="deep" aria-label="ความลึก" min="${P.y[0]}" max="${P.y[1]}" step="1" value="${depthOf(q)}" ${off}>`;
  if (P.water || P.flat) return `<label class="size">${P.water ? 'ใกล้–ไกลฝั่ง' : 'ความลึก'}${bar}</label>`;
  return `<div class="deep" role="group" aria-label="ความลึกในฉาก"><span>${LEVELS.map((l) => `<button type="button" data-i="lv" data-lv="${l.id}" class="${levelOf(q) === l ? 'on' : ''}" ${off}>${l.name}</button>`).join('')}</span>${bar}</div>`;
}
/** ลาก/เลื่อนอยู่: แถบกับปุ่มชั้นตามของจริง */
function syncDeep() { const q = [...sel].find((o) => PIECES[o.t].y && !o.b), e = $('#deep'); if (!q || !e) return; if (document.activeElement !== e) e.value = depthOf(q); const id = levelOf(q).id; document.querySelectorAll('.deep [data-lv]').forEach((b) => b.classList.toggle('on', b.dataset.lv === id)); }
const live = () => [...sel].filter((q) => !q.k);
function nudge(d) { const s = live(); if (!s.length) return; store.edit(() => { const v = clampMove(s, d, null, sizeOf); for (const q of s) q.x = tidy(q.x + v); }); }
/** เลื่อนขึ้น–ลงบนพื้น */
function sinkBy(d) { const s = live().filter((q) => PIECES[q.t].y && !q.b); if (s.length) store.edit(() => { for (const q of s) stage.setDepth(q, depthOf(q) + d); }); }
function copy() { let made; store.edit(() => { const src = [...sel].filter((q) => !PIECES[q.t].only); if (!src.length) return; const [l, r] = bound(src, sizeOf), w = r - l; made = stage.cloneItems(src, w + (src.every((q) => PIECES[q.t].join) ? 0 : 6)); const v = clampMove(made, 0, null, sizeOf); for (const q of made) q.x = tidy(q.x + v); }); if (made?.length) { stage.select(made); stage.locate(made); } else toast('ชิ้นนี้ผูกกับระบบเกม มีได้ชิ้นเดียวค่ะ'); }
function del() { const s = new Set(live()); if (!s.size) return; store.edit((it) => { plan().items = it.filter((q) => !s.has(q)); }); stage.clearSel(); }
const ACT = {
  lv: (e) => { const l = LEVELS.find((o) => o.id === e.target.closest('[data-lv]').dataset.lv), s = live().filter((q) => PIECES[q.t].y && !q.b && !PIECES[q.t].water && !PIECES[q.t].flat); store.edit(() => { for (const q of s) stage.setDepth(q, l.y); }); stage.redraw(); },
  copy, del, l: (e) => nudge(e.shiftKey ? -10 : -1), r: (e) => nudge(e.shiftKey ? 10 : 1), none: () => stage.clearSel(),
  flip: () => store.edit(() => { for (const q of live()) if (PIECES[q.t].flip) { if (q.f) delete q.f; else q.f = 1; } }),
  back: () => store.edit((it) => { const s = [...sel].filter((q) => PIECES[q.t].back), on = !s[0].b; for (const q of s) if (on) q.b = 1; else { delete q.b; it.splice(it.indexOf(q), 1); it.push(q); } }),   // กลับมาหน้าร้าน = อยู่หน้าสุดด้วย
  'n-': () => store.edit(() => { for (const q of sel) if (PIECES[q.t].n) q.n--; }), 'n+': () => store.edit(() => { for (const q of sel) if (PIECES[q.t].n) { q.n++; const v = clampMove([q], 0, null, sizeOf); q.x = tidy(q.x + v); } }),
  even: () => { let n = 0; store.edit(() => { n = distribute([...sel], sizeOf); }); toast(n < 3 ? 'เลือกอย่างน้อย 3 จุดที่ไม่ซ้อนกันนะคะ' : 'เว้นระยะเท่ากันแล้ว'); },
  group: () => { store.edit((it) => { const g = Math.max(0, ...it.map((q) => q.g || 0)) + 1; for (const q of sel) q.g = g; }); toast('จัดกลุ่มแล้ว ลากไปด้วยกันได้เลย'); }, ungroup: () => store.edit(() => { for (const q of sel) delete q.g; }),
  zone: () => { const q = [...sel][0], g = PIECES[q.t].g; stage.select(plan().items.filter((o) => (DRESS.includes(g) ? o.t === q.t : PIECES[o.t].g === g) && bankOf(o) === bankOf(q))); },
  lock: () => store.edit(() => { const on = ![...sel].every((q) => q.k); for (const q of sel) if (on) q.k = 1; else delete q.k; }),
};
$('#inspect').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { ACT[b.dataset.i](e); if (sel.size) inspect(); } });
$('#inspect').addEventListener('change', (e) => {
  if (e.target.id === 'posx') { const q = [...sel][0], v = +e.target.value; if (q && Number.isFinite(v)) store.edit(() => { q.x = tidy(q.x + clampMove([q], v - q.x, v < MID ? 0 : 1, sizeOf)); }); inspect(); }
  if (e.target.id === 'size' || e.target.id === 'deep') { store.commit(); inspect(); }
});
$('#inspect').addEventListener('input', (e) => { const deep = e.target.id === 'deep'; if (e.target.id !== 'size' && !deep) return; if (!e.target.dataset.on) { e.target.dataset.on = 1; store.begin(); } if (deep) { const s = live().filter((q) => PIECES[q.t].y && !q.b), d = +e.target.value - depthOf(s[0]); for (const q of s) stage.setDepth(q, depthOf(q) + d); stage.redraw(); syncDeep(); return; } for (const q of live()) if (PIECES[q.t].size) { const v = +e.target.value; if (v === 1) delete q.s; else q.s = v; } stage.redraw(); });

// ── ซูม + แผนที่ย่อ ─────────────────────────────────────────────────
$('#zoom [data-z="-1"]').innerHTML = ICON.minus; $('#zoom [data-z="1"]').innerHTML = ICON.plus;
$('#zoom').addEventListener('click', (e) => { const b = e.target.closest('[data-z]'); if (b) stage.zoomBy(+b.dataset.z > 0 ? 1.35 : 1 / 1.35); });
$('#zoombar').addEventListener('input', (e) => { const [a, b] = stage.zoomRange(), v = +e.target.value; if (v < 1) stage.showMap(true); else stage.zoomTo(a * (b / a) ** (v / 100)); });
$('#allmap').addEventListener('click', () => { if (view.map) stage.goTo([...sel][0]?.x ?? MID); else stage.showMap(true); });
const mini = $('#mini'), mc = mini.getContext('2d'); let miniW = 0, miniH = 0;
const miniSize = () => { const b = mini.getBoundingClientRect(); miniW = b.width; miniH = b.height; mini.width = miniW * 2; mini.height = miniH * 2; };
function drawMini() {
  if (!miniW) return; const k = miniW / WORLD_W, y = miniH - 9; mc.setTransform(2, 0, 0, 2, 0, 0); mc.clearRect(0, 0, miniW, miniH);
  mc.fillStyle = '#EBD9F6'; mc.beginPath(); mc.roundRect(0, y - 3, miniW, 8, 4); mc.fill(); mc.fillStyle = '#A98BD6'; mc.beginPath(); mc.roundRect((MID - BRIDGE_HALF) * k, y - 9, BRIDGE_HALF * 2 * k, 14, 4); mc.fill();
  for (const q of plan().items) { const [l, r] = span(q, sizeOf), only = PIECES[q.t].only; mc.fillStyle = stage.colorOf(q.t); mc.globalAlpha = q.t === 'land' ? 0.35 : sel.has(q) ? 1 : 0.88; const h = q.t === 'land' ? 5 : isBig(q) ? 15 : only ? 9 : 6; mc.beginPath(); mc.roundRect(l * k, y - h, Math.max(1.6, (r - l) * k), h + 2, 2.5); mc.fill(); if (sel.has(q)) { mc.globalAlpha = 1; mc.strokeStyle = '#E0489A'; mc.lineWidth = 1.6; mc.stroke(); } }
  mc.globalAlpha = 1; if (!view.map) { const [a, b] = stage.windowNow(); mc.fillStyle = 'rgba(224,72,154,.12)'; mc.strokeStyle = '#E0489A'; mc.lineWidth = 2; mc.beginPath(); mc.roundRect(Math.max(1, a * k), 1.5, Math.min(miniW - 2, (b - a) * k), miniH - 3, 6); mc.fill(); mc.stroke(); }
}
let miniOn = false; const jump = (e) => { const b = mini.getBoundingClientRect(); stage.goTo(((e.clientX - b.left) / b.width) * WORLD_W); };
mini.addEventListener('pointerdown', (e) => { mini.setPointerCapture(e.pointerId); miniOn = true; jump(e); }); mini.addEventListener('pointermove', (e) => { if (miniOn) jump(e); }); mini.addEventListener('pointerup', () => { miniOn = false; }); mini.addEventListener('pointercancel', () => { miniOn = false; });
function viewState() { const [a, b, z] = stage.zoomRange(); $('#zoombar').value = view.map ? 0 : (100 * Math.log(z / a)) / Math.log(b / a); $('#allmap').innerHTML = view.map ? ICON.pin + '<span>ซูมเข้าไปจัด</span>' : ICON.map + '<span>ดูทั้งเมือง</span>'; drawMini(); }
const HINT = { move: '', hand: 'กำลังเลื่อนดู ของจะไม่ขยับ', multi: 'แตะของทีละชิ้น หรือลากคลุมเพื่อเลือกหลายชิ้น' };
function hint() { const h = $('#hint'), empty = !plan().items.length; h.textContent = empty ? 'ลากสถานที่จากคลังด้านซ้ายมาวางบนเมืองได้เลยค่ะ' : HINT[opt.tool]; h.classList.toggle('on', !!h.textContent); }
const showShelf = (on) => { document.body.classList.toggle('noshelf', !on); };
$('#top h1').insertAdjacentHTML('beforebegin', `<button type="button" class="tool" id="fold" aria-label="เปิดปิดคลัง">${ICON.shelf}</button>`); $('#help').innerHTML = ICON.help; $('#help').onclick = help; $('#fold').onclick = () => showShelf(document.body.classList.contains('noshelf'));

// ── ลองเดิน / ใช้ในเกม ───────────────────────────────────────────────
$('#walk').hidden = !DEV; $('#walk').onclick = async () => { await store.flush(); open(`./town.html?demo&plan=${plan().id}&hour=${hour % 24}`, '_blank'); };
$('#use').onclick = async () => {
  const p = plan(), r = check(p.items, sizeOf);
  if (!store.status.file) { if (await ask({ title: 'ส่งผังนี้ไปใช้ในเกม', html: '<p>หน้านี้เปิดบนเว็บ จึงเขียนลงเกมตรง ๆ ไม่ได้ บันทึกเป็นไฟล์แล้วส่งให้ผู้ช่วยใส่ในเกมได้เลยค่ะ</p>', ok: 'บันทึกเป็นไฟล์' })) down(store.exportText(), p.name); return; }
  const warn = [...(r.missing.length ? [`ยังไม่ได้วาง ${r.missing.length} อย่าง (${r.missing.slice(0, 4).map((t) => PIECES[t].name).join(' · ')}${r.missing.length > 4 ? ' …' : ''}) ผู้เล่นจะใช้ไม่ได้`] : []), ...(r.overlap.length ? [`มีของทับกัน ${r.overlap.length} จุด`] : [])];
  if (await ask({ title: `ใช้ “${p.name}” ในเกม?`, html: `<p>เมืองในเครื่องนี้จะเปลี่ยนตามทันที ส่วนผู้เล่นจะเห็นหลังนำขึ้นเว็บค่ะ</p>${warn.map((t) => `<p class="warn">${esc(t)}</p>`).join('')}`, ok: 'ใช้ผังนี้' })) { const o = await store.useInGame(); toast(o ? 'ใช้ผังนี้ในเกมแล้ว' : 'บันทึกไม่สำเร็จ ลองใหม่อีกครั้งนะคะ'); tabs(); }
};

// ── ปุ่มลัด (e.code — ใช้ได้ทั้งแป้นไทยและอังกฤษ) ─────────────────────────
addEventListener('keydown', (e) => {
  if ($('#dlg').open || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range') return;
  const cmd = e.ctrlKey || e.metaKey, k = e.code, go = (f) => { e.preventDefault(); f(); };
  if (k === 'Space') return go(() => stage.setSpace(true));
  if (cmd && k === 'KeyZ') return go(e.shiftKey ? store.redo : store.undo); if (cmd && k === 'KeyY') return go(store.redo);
  if (cmd && k === 'KeyA') return go(() => stage.select(plan().items)); if (cmd && k === 'KeyD') return go(() => sel.size && copy()); if (cmd && k === 'KeyG') return go(() => sel.size > 1 && ACT[e.shiftKey ? 'ungroup' : 'group']());
  if (cmd || e.altKey) return;
  if (k === 'ArrowLeft' || k === 'ArrowRight') return go(() => { const d = (k === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 10 : 1); if (sel.size) nudge(d); else if (!view.map) stage.goTo(stage.centre() + d * 120); });
  if ((k === 'ArrowUp' || k === 'ArrowDown') && sel.size) return go(() => sinkBy((k === 'ArrowUp' ? -1 : 1) * (e.shiftKey ? 10 : 1)));
  if ((k === 'Delete' || k === 'Backspace') && sel.size) return go(del); if (k === 'KeyF' && sel.size) return go(() => { ACT.flip(); inspect(); }); if (k === 'Escape') return go(() => { stage.clearSel(); setTool('move'); });
  if (k === 'Equal' || k === 'NumpadAdd') return go(() => stage.zoomBy(1.35)); if (k === 'Minus' || k === 'NumpadSubtract') return go(() => stage.zoomBy(1 / 1.35)); if (k === 'Digit0') return go(() => stage.showMap(!view.map));
});
addEventListener('keyup', (e) => { if (e.code === 'Space') stage.setSpace(false); });

// ── เริ่ม ──────────────────────────────────────────────────────────
store.onChange((why) => {
  savedText(); if (why === 'saved' || why === 'saving' || why === 'error') return;
  if (why === 'plan' || why === 'swap') stage.reset(); if (why === 'plan') tabs();
  stage.redraw(); shelf(); toolState(); hint(); drawMini(); gameState();
});
stage.onStage((w) => { if (w === 'view') viewState(); else if (w === 'sel') { inspect(); drawMini(); } else if (w === 'move') { drawMini(); const p = $('#posx'); if (p && sel.size === 1) p.value = Math.round([...sel][0].x); syncDeep(); } });
async function boot() {
  await Promise.all([store.load(), warmRiver(2500), warmFalls(2500), document.fonts?.load?.('600 14px Mali').catch(() => {})]); setTime(12); clearTimeout(backT);
  const list = [...Object.keys(FIXED), ...TYPES.filter((t) => t !== 'land')], bar = $('#load s'); let i = 0, t0 = performance.now();
  const rest = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });   // คืนจังหวะให้จอวาดแถบ (แท็บอยู่หลังก็ยังเดินต่อ)
  for (const t of list) { shot(t); i++; if (performance.now() - t0 > 40) { bar.style.width = (100 * i) / list.length + '%'; await rest(); t0 = performance.now(); } }
  shootBacks(); tabs(); savedText(); shelf(); toolState(); hint(); miniSize(); new ResizeObserver(() => { miniSize(); drawMini(); }).observe(mini); inspect(); stage.start(); viewState(); $('#load').classList.add('out'); setTimeout(() => $('#load').remove(), 400);
  if (DEV) window.__lab = { store, stage, art, plan, sel };
}
boot();
