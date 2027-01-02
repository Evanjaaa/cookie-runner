// src/town-lab/store.js — เทมเพลตผังเมืองทั้งหมด: เก็บในเครื่อง + ลงไฟล์โปรเจกต์ (ตอนเปิดผ่าน npm run dev) + ย้อนกลับ/ทำซ้ำ
import { cleanPlan, MID } from '../town/plan/pieces.js';
import { PLAN_KEY } from '../town/plan/index.js';
import BASE from '../town/plan/base.js';
import ACTIVE from '../town/plan/active.js';

const LOCAL = new URLSearchParams(location.search).has('local');   // ?local = ไม่บันทึกลงไฟล์โปรเจกต์ (ใช้ทดสอบหน้า)
const URL_SAVE = './__town-plans', copy = (o) => JSON.parse(JSON.stringify(o));
/** สองผังที่มีให้เสมอ: แก้ได้ และกดคืนค่าเริ่มต้นได้ */
export const STARTER = { empty: { v: 1, id: 'empty', name: 'พื้นที่โล่ง', mid: MID, items: [] }, now: { ...BASE, id: 'now', name: 'แบบปัจจุบัน' } };
const S = { cur: 'empty', list: [], gone: {} }, hist = new Map(), subs = new Set();
export const store = S;
export const onChange = (f) => subs.add(f);
const tell = (why) => subs.forEach((f) => f(why));
export const status = { local: true, file: false, saving: false, active: ACTIVE.id };
const look = (p) => JSON.stringify(cleanPlan(p).items.map(({ g, k, ...q }) => q));   // กลุ่ม/ล็อกไม่มีผลในเกม ไม่ต้องเทียบ
let used = look(ACTIVE);   // ของในผังที่เกมใช้อยู่ตอนนี้
/** ผังนี้กับเกม: '' ไม่ได้ใช้ · 'same' ใช้อยู่ · 'old' ใช้อยู่ แต่แก้แล้วยังไม่ได้ส่งเข้าเกม */
export const inGame = (p) => (p.id !== status.active ? '' : look(p) === used ? 'same' : 'old');

const norm = (p) => { const q = cleanPlan(p); return { ...q, at: Number.isFinite(p.at) ? p.at : 0 }; };
/** รวมผังจากอีกที่หนึ่งเข้ามา: อันที่แก้ล่าสุดชนะ */
function merge(from) {
  let hit = false;
  for (const [id, t] of Object.entries(from?.gone || {})) if (!(S.gone[id] >= t)) S.gone[id] = t;
  for (const raw of from?.list || []) {
    let p; try { p = norm(raw); } catch { continue; }
    if (S.gone[p.id] >= p.at && !STARTER[p.id]) continue;
    const i = S.list.findIndex((o) => o.id === p.id);
    if (i < 0) { S.list.push(p); hit = true; } else if (p.at > S.list[i].at) { S.list[i] = p; hist.delete(p.id); hit = true; }
  }
  S.list = S.list.filter((p) => STARTER[p.id] || !(S.gone[p.id] >= p.at));
  return hit;
}
function order() { const rank = (p) => (p.id === 'empty' ? 0 : p.id === 'now' ? 1 : 2); S.list.sort((a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : 1)); if (!S.list.some((p) => p.id === S.cur)) S.cur = 'empty'; }

export async function load() {
  for (const p of Object.values(STARTER)) S.list.push({ ...norm(p), at: 0 });
  if (!import.meta.env.DEV) merge((await import('../town/plan/saved.json')).default);
  try { const o = JSON.parse(localStorage.getItem(PLAN_KEY)); if (o) { merge(o); if (o.cur) S.cur = o.cur; } } catch { /* ยังไม่เคยเก็บ */ }
  if (!LOCAL) try { const r = await fetch(URL_SAVE); if (r.ok && /json/.test(r.headers.get('content-type') || '')) { const o = await r.json(); status.file = true; status.active = o.active || ''; merge(o); } } catch { /* ไม่มีตัวบันทึกไฟล์ = เก็บในเครื่องอย่างเดียว */ }
  order();
}
const keep = () => { try { localStorage.setItem(PLAN_KEY, JSON.stringify(S)); status.local = true; } catch { status.local = false; } };
let timer = 0;
/** เก็บทันทีในเครื่อง แล้วค่อยลงไฟล์หลังหยุดแก้ครู่หนึ่ง */
function save() {
  keep(); if (!status.file) { tell('saved'); return; }
  status.saving = true; tell('saving'); clearTimeout(timer); timer = setTimeout(flush, 900);
}
export async function flush(extra) {
  clearTimeout(timer); keep(); if (!status.file) return null;
  try {
    const r = await fetch(URL_SAVE, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ list: S.list, gone: S.gone, ...extra }) }), o = await r.json();
    if (!r.ok) throw new Error(o.error || 'บันทึกไม่สำเร็จ');
    status.active = o.active || status.active; status.saving = false; tell('saved'); return o;
  } catch (e) { status.saving = false; status.error = e.message; tell('error'); return null; }
}

export const plan = () => S.list.find((p) => p.id === S.cur);
const H = () => { let h = hist.get(S.cur); if (!h) hist.set(S.cur, (h = { undo: [], redo: [] })); return h; };
let mark = null;
/** ก่อนแก้ทุกครั้ง: จำผังเดิมไว้ย้อนกลับ */
export const begin = () => { mark = JSON.stringify(plan().items); };
/** แก้เสร็จ: ถ้าไม่มีอะไรเปลี่ยน = ไม่นับ */
export function commit() {
  const p = plan(), now = JSON.stringify(p.items); if (mark == null || mark === now) { mark = null; return false; }
  const h = H(); h.undo.push(mark); if (h.undo.length > 120) h.undo.shift(); h.redo.length = 0; mark = null; p.at = Date.now(); save(); tell('items'); return true;
}
/** ยกเลิกที่กำลังแก้อยู่ กลับไปเหมือนตอน begin() */
export function cancel() { if (mark == null) return; plan().items = JSON.parse(mark); mark = null; tell('swap'); }
export function edit(f) { begin(); f(plan().items); return commit(); }
export const canUndo = () => H().undo.length > 0, canRedo = () => H().redo.length > 0;
function step(from, to) { const p = plan(); if (!from.length) return false; to.push(JSON.stringify(p.items)); p.items = JSON.parse(from.pop()); p.at = Date.now(); save(); tell('swap'); return true; }
export const undo = () => step(H().undo, H().redo), redo = () => step(H().redo, H().undo);

const freshId = () => 'p' + Date.now().toString(36);
export const open = (id) => { if (S.cur === id || !S.list.some((p) => p.id === id)) return; S.cur = id; save(); tell('plan'); };
export function add(name, items) { const p = { v: 1, id: freshId(), name: name.trim().slice(0, 40) || 'ผังใหม่', mid: MID, items: copy(items), at: Date.now() }; S.list.push(p); S.cur = p.id; save(); tell('plan'); return p; }
export function rename(name) { const p = plan(), n = name.trim().slice(0, 40); if (n) { p.name = n; p.at = Date.now(); save(); tell('plan'); } }
export function remove() { const p = plan(); if (STARTER[p.id]) return; S.gone[p.id] = Date.now(); S.list = S.list.filter((o) => o !== p); S.cur = 'empty'; save(); tell('plan'); }
export function restore() { const p = plan(), o = STARTER[p.id]; if (!o) return; begin(); p.items = copy(o.items); p.name = o.name; commit(); tell('swap'); }
export const exportText = () => { const { at, ...p } = plan(); return JSON.stringify(p); };
export function importText(text) { const p = cleanPlan(JSON.parse(text)); return add(p.name, p.items); }
export async function useInGame() { const p = plan(), text = look(p), o = await flush({ use: p.id }); if (o) used = text; return o; }
