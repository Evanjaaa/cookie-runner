// src/town-lab/stage.js — พื้นที่จัดวาง: วาดเมือง ซูม/เลื่อน ลากของ เลือกหลายชิ้น
import { GY, RIVER_B, ROAD_B } from '../town/layout.js';
import { LAND_UP, PIECES, BRIDGE_HALF, BANKS, WORLD_W, MID, LEVELS, depthOf, rowOf, levelOf, walkLine } from '../town/plan/pieces.js';
import { layerOf } from '../town/plan/decor.js';
import { drawGround } from '../town/world.js';
import { setRiverGaps } from '../town/river/index.js';
import { royalSpan } from '../town/town-paving.js';
import { festoonOf, drawFestoon, drawFestoonGlow } from '../town/playland/art-lights.js';
import { sky } from '../town/castle-sky.js';
import { townLight, townVeil, lampGlow } from '../town/town-daylight.js';
import { FIXED, TOP, shot, sizeOf, hit, sharpen, drawShot, drawGlow, drawBacks } from './art.js';
import { span, bound, bankOf, isBig, clampMove, snap, push, gaps, check, tidy } from './tools.js';
import { plan, begin, commit, cancel } from './store.js';

const cv = document.querySelector('#stage'), c = cv.getContext('2d');
export const opt = { tool: 'move', snap: true, push: true, names: true, dim: null };   // tool = move ลากของ · hand เลื่อนดูอย่างเดียว · multi เลือกหลายชิ้น · dim = ฟังก์ชันบอกว่าชิ้นนี้จางลงไหม (ตัวกรองจากคลัง)
export const view = { map: true, x: 0, z: 0.5, y: 0 };
let W = 0, Hs = 0, dpr = 1, dirty = true, drag = null, guide = null, box = null, flash = null, hover = null;
export const sel = new Set();
const subs = new Set(); export const onStage = (f) => subs.add(f); const tell = (w) => subs.forEach((f) => f(w));
export const redraw = () => { dirty = true; };

// ── มุมมอง: แถวเดียวซูมได้ หรือทั้งเมืองแบ่งหลายแถว ──────────────
const FULL = RIVER_B - TOP, MAP_TOP = -46, MAP_H = RIVER_B - MAP_TOP, PAD = 12, GAPR = 14, Z_MAX = 4;
const zMin = () => mapRows()[0].z;   // ซูมออกสุดของแถวเดียว = ขนาดเดียวกับภาพทั้งเมือง (ออกต่อ = เปลี่ยนเป็นทั้งเมือง)
export const zFit = () => Hs / FULL;
function mapRows() {
  let best = null;
  for (let n = 1; n <= 9; n++) { const z = Math.min((W - PAD * 2) / (WORLD_W / n), ((Hs - PAD * 2 + GAPR) / n - GAPR) / MAP_H); if (!best || z > best.z) best = { n, z }; }
  const { n, z } = best, w = WORLD_W / n, h = MAP_H * z, y = (Hs - n * h - (n - 1) * GAPR) / 2, x = (W - w * z) / 2;
  return Array.from({ length: n }, (_, i) => ({ x0: i * w, x1: (i + 1) * w, z, px: x, py: y + i * (h + GAPR), h, top: MAP_TOP }));
}
let rows = [];
function layout() {
  if (view.map) { rows = mapRows(); return; }
  view.z = Math.max(zMin(), Math.min(Z_MAX, view.z)); const z = view.z, h = FULL * z, w = W / z;
  view.x = w >= WORLD_W ? (WORLD_W - w) / 2 : Math.max(-40 / z, Math.min(WORLD_W + 40 / z - w, view.x));
  const over = h - Hs; view.y = over > 0 ? Math.max(0, Math.min(over, view.y)) : 0;   // y = เลื่อนขึ้นจากชิดขอบล่างกี่จุด
  rows = [{ x0: view.x, x1: view.x + w, z, px: 0, py: over > 0 ? Hs - h + view.y : (Hs - h) / 2, h, top: TOP }];
}
const sx = (r, x) => r.px + (x - r.x0) * r.z, sy = (r, y) => r.py + (y - r.top) * r.z;
export function toWorld(px, py) {
  let r = rows[0], d = Infinity; for (const q of rows) { const v = py < q.py ? q.py - py : py > q.py + q.h ? py - q.py - q.h : 0; if (v < d) { d = v; r = q; } }
  return { r, x: r.x0 + (px - r.px) / r.z, y: r.top + (py - r.py) / r.z };
}
export function zoomTo(z, px = W / 2, py = Hs / 2) {
  const p = toWorld(px, py); if (view.map) { view.map = false; view.z = Math.max(z, zMin()); layout(); }
  z = Math.max(zMin(), Math.min(Z_MAX, z)); view.z = z; view.x = p.x - px / z;
  const h = FULL * z; view.y = h > Hs ? py - (p.y - TOP) * z + h - Hs : 0; layout(); dirty = true; tell('view');
}
/** ซูมเข้า/ออกทีละขั้น · ออกสุด = เห็นทั้งเมือง */
export function zoomBy(f, px, py) {
  if (view.map) { if (f > 1) zoomTo(rows[0].z * Math.max(f, 1.25), px, py); return; }
  if (f < 1 && view.z * f <= zMin()) showMap(true); else zoomTo(view.z * f, px, py);
}
export function showMap(on) { view.map = on; if (!on) view.z = zFit(); layout(); dirty = true; tell('view'); }
export const zoomRange = () => [zMin(), Z_MAX, view.map ? rows[0]?.z || zMin() : view.z];
/** เลื่อนไปให้ x อยู่กลางจอ */
export function goTo(x, z) { if (view.map) { view.map = false; view.z = z || zFit(); } else if (z) view.z = z; layout(); view.x = x - W / view.z / 2; layout(); dirty = true; tell('view'); }
export const windowNow = () => (view.map ? [0, WORLD_W] : [rows[0].x0, rows[0].x1]);
export const centre = () => (view.map ? null : (rows[0].x0 + rows[0].x1) / 2);
export function flashItems(items) { flash = { items: new Set(items), until: performance.now() + 1500 }; dirty = true; }
export function locate(items) {
  const [l, r] = bound(items, sizeOf), [a, b] = windowNow(); flashItems(items);
  if (!view.map && (l < a + 20 || r > b - 20)) goTo((l + r) / 2, r - l > (b - a) * 0.95 ? (W * 0.8) / (r - l) : undefined);
}
export const resize = () => {
  const b = cv.parentElement.getBoundingClientRect(); W = Math.max(120, b.width); Hs = Math.max(120, b.height); dpr = Math.min(2.5, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(Hs * dpr); layout(); dirty = true; tell('view');
};

// ── วาด ────────────────────────────────────────────────────────
let park = null, rose = null;   // x ของลานปิกนิก/ศาลากุหลาบในผังนี้ (เส้นที่น้องเดินต่างกัน → ของแถวไหนบังตัวน้องเปลี่ยนตาม)
const zOf = (q) => (PIECES[q.t].art ? layerOf(q, walkLine(q.x, park, rose)) : PIECES[q.t].z);
/** ชื่อชั้นความลึกของชิ้นนี้ */
export const deepName = (q) => (PIECES[q.t].water ? 'ในน้ำ' : PIECES[q.t].flat ? 'แบนบนทางเดิน' : levelOf(q).name);
/** ระดับโคนของชิ้นในเมือง · ระดับโคนตอนถ่ายภาพ (ค่าเริ่ม) · จุดบนภาพ → จุดในเมือง */
const footY = (q) => GY + depthOf(q), shotY = (q) => GY + (PIECES[q.t]?.y?.[2] || 0), upY = (q, v) => footY(q) + (v - shotY(q)) * (q.s || 1);
const fixed = [['bridge', 6], ['welcome', 31], ['endarch', 41]];
const sorted = () => { const it = plan().items; [park, rose] = ['picnic', 'roses'].map((t) => it.find((q) => q.t === t)?.x ?? null); return it.map((q, i) => [q, i]).sort((a, b) => zOf(a[0]) - zOf(b[0]) || a[1] - b[1]).map((e) => e[0]); };
const xOf = (t) => plan().items.find((q) => q.t === t)?.x ?? -1e6;
const festoon = () => festoonOf(plan().items);
function drawItem(q, k, f) { c.save(); c.translate(q.x, 0); const s = q.s || 1; if (q.f || s !== 1 || footY(q) !== shotY(q)) { c.translate(0, footY(q)); c.scale(q.f ? -s : s, s); c.translate(0, -shotY(q)); } f(c, shot(q.t, q.n), k * s); c.restore(); }
function drawRow(r, list, fest) {
  const k = r.z * dpr, S = sky(), vw = r.x1 - r.x0, night = S.night + 0.55 * S.dusk, cx = xOf('castle');
  c.save(); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.beginPath(); if (view.map) c.roundRect(r.px, r.py, vw * r.z, r.h, 9); else c.rect(0, r.py, W, r.h); c.clip();
  c.setTransform(k, 0, 0, k, (r.px - r.x0 * r.z) * dpr, (r.py - r.top * r.z) * dpr); c.lineCap = c.lineJoin = 'round';
  drawBacks(c, r.x0, r.x1, k); drawGround(c, r.x0, vw, 0, cx > 0 ? royalSpan(cx) : [1e9, 1e9]);
  const seen = (q) => { const s = shot(q.t, q.n), m = q.s || 1, a = Math.max(Math.abs(s.box[0]), Math.abs(s.box[0] + s.box[2])) * m; return q.x + a > r.x0 && q.x - a < r.x1; };
  const all = [...list.filter(seen).map((q) => [zOf(q), () => { c.globalAlpha = opt.dim?.(q) ? 0.22 : 1; drawItem(q, k, drawShot); c.globalAlpha = 1; }]), ...fixed.filter(([t]) => seen({ t, x: FIXED[t].x })).map(([t, z]) => [z, () => drawItem({ t, x: FIXED[t].x }, k, drawShot)]), [6.9, () => { c.globalAlpha = opt.dim?.({ t: 'pole' }) ? 0.22 : 1; drawFestoon(c, r.x0, vw, 0, { ...fest, poles: [] }); c.globalAlpha = 1; }]];
  all.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
  if (night > 0.01 && townVeil(c, r.x0, -LAND_UP, vw, townLight(vw))) {
    for (const q of list) if (seen(q) && !opt.dim?.(q) && !(q.t === 'pole' && fest.hidden.has(q.x))) drawItem(q, k, (g, s) => drawGlow(g, s, Math.min(1, night)));
    for (const [t] of fixed) if (seen({ t, x: FIXED[t].x })) drawItem({ t, x: FIXED[t].x }, k, (g, s) => drawGlow(g, s, Math.min(1, night)));
    c.save(); drawFestoonGlow(c, r.x0, vw, 0, night, 0, lampGlow, fest.strings, []); c.restore();
  }
  c.restore();
}
const HUE = { plant: '#8CBF4E', flower: '#F08AB4', clump: '#E583C0', single: '#F2A0B4', floor: '#C99A6B', water: '#57A9DE', river: '#4FB3C9', fence: '#C9A15A', path: '#B08BD6', stone: '#A8978C', food: '#F29A6B', care: '#A978E6', home: '#4FAE8E', mill: '#D9A13C', picnic: '#8FBF4A', pier: '#4D8FE0', rose: '#EE7FA8', gate: '#C68BE8', toy: '#FF8FB4', play: '#F3B53F', candy: '#F58CC4', exchange: '#5563B8', grove: '#7BB7A2', castle: '#9A7BE0', fountain: '#5CC4DC', deco: '#B9A2C8' };
export const colorOf = (t) => HUE[PIECES[t].g];
const font = (n, w = 600) => { c.font = `${w} ${n}px Mali, sans-serif`; };
function pill(x, y, text, bg, ink, n = 12) { font(n); const w = c.measureText(text).width + 16, h = n + 11; c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + 1.5); return w; }
/** กรอบบนจอของชิ้น (ในแถว r) */
function frame(r, q) { const s = shot(q.t, q.n), [l, e] = span(q, sizeOf), y0 = Math.max(r.top, upY(q, s.box[1])), y1 = q.t === 'land' ? ROAD_B : Math.min(RIVER_B, Math.max(footY(q) + (PIECES[q.t].y ? 3 : 8), upY(q, Math.min(s.box[1] + s.box[3], shotY(q) + 26)))); return [sx(r, l), sy(r, y0), (e - l) * r.z, (y1 - y0) * r.z]; }
function names(r) {
  if (!opt.names || r.z > 0.62) return; const n = view.map ? 11 : 12, used = [];
  for (const q of plan().items.filter((o) => PIECES[o.t].only && o.x >= r.x0 - 200 && o.x <= r.x1 + 200).sort((a, b) => a.x - b.x)) {
    if (opt.dim?.(q) || q.t === 'yarn' || (q.t === 'land' && r.z < 0.4)) continue; const [x, y, w] = frame(r, q); font(n); const text = short(q.t), tw = c.measureText(text).width + 28, cx = Math.max(r.px + tw / 2, Math.min(sx(r, r.x1) - tw / 2, x + w / 2));
    let ty = Math.max(r.py + 12, y - 4); while (used.some(([a, b, v]) => cx - tw / 2 < b && cx + tw / 2 > a && Math.abs(v - ty) < n + 11)) ty += n + 12;
    if (ty > r.py + r.h - 8) continue; used.push([cx - tw / 2, cx + tw / 2, ty]); const h = n + 11; c.fillStyle = 'rgba(255,255,255,.94)'; c.beginPath(); c.roundRect(cx - tw / 2, ty - h / 2, tw, h, h / 2); c.fill();
    c.fillStyle = '#6B3A86'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(text, cx - tw / 2 + 19, ty + 1.5); c.fillStyle = colorOf(q.t); c.beginPath(); c.arc(cx - tw / 2 + 11, ty, 4, 0, 7); c.fill();
  }
}
const SHORT = { food: 'ร้านอาหาร', cafe: 'ที่นั่งกิน', care: 'ร้านดูแล', 'pot-zoom': 'ซิ่ง', 'pot-giant': 'ยักษ์', 'pot-tiny': 'จิ๋ว', 'pot-soap': 'ฟองสบู่', home: 'ร้านอัปเกรด', mill: 'กังหัน', picnic: 'ปิกนิก', pierA: 'ท่าเรือ', pierB: 'ท่าเรือ', roses: 'ศาลากุหลาบ', gate: 'ซุ้มสวน', toy: 'ร้านของเล่น', gacha: 'กาช่า', seesaw: 'กระดานหก', swingset: 'ชิงช้า', condo: 'คอนโดแมว', shrooms: 'เห็ด', tunnel: 'อุโมงค์', land: 'พื้นลานเครื่องเล่น', candy: 'สายไหม', exchange: 'แลกของ', grove: 'ป่าหิ่งห้อย', castle: 'ปราสาท', fountain: 'น้ำพุ' };
const short = (t) => SHORT[t] || PIECES[t].name;
function overlay(r) {
  const vis = ([x, , w]) => x + w > r.px - 4 && x < sx(r, r.x1) + 4, clipX = () => { c.beginPath(); c.rect(r.px, r.py - 6, (r.x1 - r.x0) * r.z, r.h + 12); c.clip(); };
  c.save(); clipX();
  if (drag?.set) { c.fillStyle = 'rgba(120,50,140,.2)'; c.fillRect(sx(r, MID - BRIDGE_HALF), r.py, BRIDGE_HALF * 2 * r.z, r.h); }   // บนสะพานวางไม่ได้
  for (const [a, b, n] of check(plan().items, sizeOf).overlap) { const x = Math.max(span(a, sizeOf)[0], span(b, sizeOf)[0]); c.fillStyle = 'rgba(255,72,104,.26)'; c.fillRect(sx(r, x), r.py, n * r.z, r.h); if (n * r.z > 4 || r.z < 0.4) pill(sx(r, x + n / 2), r.py + r.h - 14, 'ทับกัน', '#FF5A78', '#fff', 11); }
  const now = performance.now(); if (flash && now > flash.until) flash = null;
  const line = (q, col, w, dash) => { const f = frame(r, q); if (!vis(f)) return; c.setLineDash(dash || []); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = w + 2.5; c.beginPath(); c.roundRect(f[0] - 4, f[1] - 4, f[2] + 8, f[3] + 8, 9); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.setLineDash([]); };
  if (flash) { const a = 0.5 + 0.5 * Math.sin(now * 0.014); c.globalAlpha = 0.35 + 0.65 * a; for (const q of flash.items) line(q, '#FFB02E', 3.5); c.globalAlpha = 1; dirty = true; }
  if (hover && !drag && !sel.has(hover)) line(hover, 'rgba(180,120,230,.9)', 1.6);
  for (const q of sel) line(q, q.k ? '#9A8AA8' : '#E0489A', 2.4, q.k ? [7, 5] : null);
  names(r);
  if (drag?.vert || drag?.fresh) { const q = drag.held; if (PIECES[q.t].y && !q.b && !view.map) {   // กำลังเลือกความลึก: เส้นระดับพื้น + ชื่อชั้น
    const f = frame(r, q), y = sy(r, footY(q)), x = f[0] + f[2] / 2; if (vis(f)) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.setLineDash([]); c.beginPath(); c.moveTo(x - 130, y); c.lineTo(x + 130, y); c.stroke(); c.strokeStyle = '#8A5BD0'; c.lineWidth = 2; c.setLineDash([7, 5]); c.stroke(); c.setLineDash([]); pill(x, Math.max(r.py + 14, f[1] - 20), 'ความลึก · ' + deepName(q), '#8A5BD0', '#fff', 13); }
  } }
  if (sel.size && !view.map) {   // ระยะห่างถึงเพื่อนบ้าน
    const first = [...sel][0], b = bound([...sel], sizeOf), others = plan().items.filter((q) => !sel.has(q) && q.t !== 'land' && rowOf(q) === rowOf(first) && bankOf(q) === bankOf(first)), y = sy(r, Math.min(RIVER_B - 6, footY(first) + (PIECES[first.t].y ? 6 : 26)));
    for (const g of gaps(b, others, sizeOf)) if (g && g[1] - g[0] > 0.5) { const [a, z] = g.map((x) => sx(r, x)); c.strokeStyle = '#E0489A'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a, y); c.lineTo(z, y); for (const v of [a, z]) { c.moveTo(v, y - 5); c.lineTo(v, y + 5); } c.stroke(); const mid = Math.max(40, Math.min(W - 40, (a + z) / 2)); if (mid > a && mid < z || z - a < 90) pill((z - a < 90 ? (a + z) / 2 : mid), y + (z - a < 60 ? 16 : 0), 'ห่าง ' + Math.round(g[1] - g[0]), '#E0489A', '#fff', 11.5); }
  }
  if (guide && guide.x >= r.x0 && guide.x <= r.x1) { const x = sx(r, guide.x); c.strokeStyle = '#19B4A0'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(x, r.py); c.lineTo(x, r.py + r.h); c.stroke(); c.setLineDash([]); pill(Math.max(r.px + 50, Math.min(r.px + (r.x1 - r.x0) * r.z - 50, x)), r.py + 15, guide.text, '#19B4A0', '#fff', 12); }
  c.restore();
}
function paint() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hs);
  const list = sorted(), fest = festoon();
  setRiverGaps(list.filter((q) => PIECES[q.t].g === 'pier').map((q) => q.x));   // น้ำใต้ท่าเรือตามผังที่กำลังจัด
  for (const r of rows) drawRow(r, list, fest);
  c.setTransform(dpr, 0, 0, dpr, 0, 0); for (const r of rows) overlay(r);
  if (box) { c.fillStyle = 'rgba(224,72,154,.14)'; c.strokeStyle = '#E0489A'; c.lineWidth = 1.5; const [a, b, x, y] = box; c.beginPath(); c.rect(Math.min(a, x), Math.min(b, y), Math.abs(x - a), Math.abs(y - b)); c.fill(); c.stroke(); }
}
function loop() { requestAnimationFrame(loop); if (dirty) { dirty = false; paint(); if (!drag && !moving && sharpen()) dirty = true; } }
let moving = 0; const settle = () => { moving = 0; dirty = true; };
const busy = () => { clearTimeout(moving); moving = setTimeout(settle, 140); };

// ── จิ้มโดนชิ้นไหน ──────────────────────────────────────────────
function pick(px, py) {
  const { r, x, y } = toWorld(px, py), list = sorted().reverse().filter((q) => !opt.dim?.(q));
  for (const q of list) { const s = q.s || 1, dx = ((x - q.x) / s) * (q.f ? -1 : 1); if (hit(shot(q.t, q.n), dx, shotY(q) + (y - footY(q)) / s) && (q.t !== 'land' || y > GY - 4)) return q; }
  const near = 13 / r.z; let best = null, d = near;   // ของเล็กตอนซูมออก: จิ้มใกล้ ๆ ก็ได้
  for (const q of list) { if (q.t === 'land') continue; const [a, b] = span(q, sizeOf), t = upY(q, shot(q.t, q.n).box[1]), v = Math.max(a - x, x - b, t - y, y - footY(q) - (PIECES[q.t].y ? 6 : 14), 0); if (v < d) { d = v; best = q; } }
  return best;
}
const withGroup = (q) => (q.g ? plan().items.filter((o) => o.g === q.g) : [q]);
export function select(items, add) { if (!add) sel.clear(); for (const q of items) sel.add(q); dirty = true; tell('sel'); }
export function clearSel() { if (sel.size) { sel.clear(); dirty = true; tell('sel'); } }

// ── ลาก ────────────────────────────────────────────────────────
const pts = new Map(); let pinch = null, space = false;
const at = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
/** held = ชิ้นที่จับอยู่ (มีระดับบนพื้น = ลากขึ้น–ลงได้ด้วย) */
function startMove(set, wx, wy, held) { drag = { set, at: new Map(plan().items.map((q) => [q, q.x])), deep: new Map(set.map((q) => [q, depthOf(q)])), grab: wx, gy: wy, held, moved: false }; }
/** ลากขึ้น–ลงบนพื้น: ทั้งชุดเลื่อนเท่ากัน แต่ละชิ้นไม่หลุดแถวของตัวเอง · ใกล้เส้นเดิม/เส้นเท้า = ดูดเข้าพอดี */
function sink(free, wy, z) {
  if (!drag.held || !PIECES[drag.held.t].y || view.map || z < 0.24) return; const set = free.filter((q) => PIECES[q.t].y && !q.b); if (!set.length) return;
  let d = wy - drag.gy; if (!drag.fresh && !drag.vert) { if (Math.abs(d) * z < 7) return; drag.vert = true; }
  const lim = set.map((q) => { const [a, b] = PIECES[q.t].y, v = drag.deep.get(q); return [a - v, b - v]; }), lo = Math.max(...lim.map((v) => v[0])), hi = Math.min(...lim.map((v) => v[1])); d = lo > hi ? 0 : Math.max(lo, Math.min(hi, d));
  const at = drag.deep.get(drag.held) + d; if (opt.snap && !space) for (const v of [...LEVELS.map((l) => l.y), PIECES[drag.held.t].y[2]]) if (Math.abs(at - v) * z < 4 && v - drag.deep.get(drag.held) >= lo && v - drag.deep.get(drag.held) <= hi) d = v - drag.deep.get(drag.held);
  for (const q of set) setDepth(q, drag.deep.get(q) + d);
}
export function setDepth(q, v) { const [a, b, d] = PIECES[q.t].y; v = tidy(Math.max(a, Math.min(b, v))); if (v === d) delete q.y; else q.y = v; }
function moveTo(px, py) {
  const p = toWorld(px, py), free = drag.set.filter((q) => !q.k); if (!free.length) return;
  const others = plan().items.filter((q) => !drag.set.includes(q)), bank = p.x < MID ? 0 : 1, base = free.map((q) => ({ ...q, x: drag.at.get(q) }));
  let dx = clampMove(base, p.x - drag.grab, bank, sizeOf); guide = null;
  for (const q of others) q.x = drag.at.get(q);
  if (opt.snap && !space) {
    const [l, r] = bound(base, sizeOf), s = snap([l + dx, r + dx], others.filter((q) => q.t !== 'land' && rowOf(q) === rowOf(drag.held || free[0])), sizeOf, (rowOf(drag.held || free[0]) === 'road' ? 9 : 5) / p.r.z), v = clampMove(base, dx + s.dx, bank, sizeOf);
    if (s.guide && Math.abs(v - dx - s.dx) < 0.01) { dx = v; guide = s.guide; }
  }
  if (opt.push && free.some(isBig)) { const r = push(free, dx, others, drag.at, sizeOf); if (r.dx !== dx) guide = null; dx = r.dx; for (const [q, x] of r.moved) q.x = tidy(x); }
  for (const q of free) q.x = tidy(drag.at.get(q) + dx);
  sink(free, p.y, p.r.z);
  drag.moved = true; dirty = true; busy(); tell('move');
}
function endMove() { guide = null; drag = null; commit(); dirty = true; tell('sel'); }
cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId); const [x, y] = at(e); pts.set(e.pointerId, [x, y]); document.activeElement?.blur?.();
  if (pts.size === 2) { if (drag?.set) cancel(); drag = null; guide = null; box = null; const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.map ? rows[0].z : view.z, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
  if (pts.size > 2) return;
  const pan = space || opt.tool === 'hand' || e.button === 1 || e.button === 2, q = pan ? null : pick(x, y), more = e.shiftKey || e.ctrlKey || e.metaKey || opt.tool === 'multi';
  if (q) {
    const g = withGroup(q);
    if (more && sel.has(q) && !e.altKey) { drag = { tap: g, x, y }; if (opt.tool !== 'multi') { for (const o of g) sel.delete(o); dirty = true; tell('sel'); return; } } else if (!sel.has(q)) select(g, more);
    begin(); const tap = drag?.tap; if (e.altKey) { const n = cloneItems([...sel]); if (n.length) select(n); } const w = toWorld(x, y); startMove([...sel], w.x, w.y, sel.has(q) ? q : [...sel][0]); Object.assign(drag, { x, y, tap });
  } else if (more && !pan) { box = [x, y, x, y]; drag = { box: true, keep: [...sel] }; } else drag = { pan: true, x, y, vx: view.x, vy: view.y, moved: false };
});
cv.addEventListener('pointermove', (e) => {
  const [x, y] = at(e); if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') { const hand = space || opt.tool === 'hand', q = hand ? null : pick(x, y); if (q !== hover) { hover = q; dirty = true; } cv.style.cursor = hand ? 'grab' : q ? (q.k ? 'not-allowed' : 'move') : opt.tool === 'multi' ? 'crosshair' : 'grab'; } return; }
  pts.set(e.pointerId, [x, y]);
  if (pinch && pts.size >= 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (view.map && d < pinch.d * 1.08) return; if (!view.map) { view.x -= (m[0] - pinch.m[0]) / view.z; view.y += m[1] - pinch.m[1]; } pinch.m = m; busy(); zoomTo(pinch.z * d / pinch.d, m[0], m[1]); return; }
  if (!drag) return;
  if (drag.set) { if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 5) return; drag.last = [x, y]; moveTo(x, y); edgePan(); }
  else if (drag.box) { box[2] = x; box[3] = y; const a = toWorld(Math.min(box[0], x), Math.min(box[1], y)), b = toWorld(Math.max(box[0], x), Math.max(box[1], y)); select(drag.keep); if (Math.abs(x - box[0]) > 4) select(plan().items.filter((q) => { if (opt.dim?.(q)) return false; const [l, r] = span(q, sizeOf); if (view.map) return rows.some((w) => { const f = frame(w, q); return f[0] + f[2] / 2 > Math.min(box[0], x) && f[0] + f[2] / 2 < Math.max(box[0], x) && f[1] + f[3] > Math.min(box[1], y) && f[1] < Math.max(box[1], y) && (l + r) / 2 >= w.x0 && (l + r) / 2 < w.x1; }); return l < b.x && r > a.x && upY(q, shot(q.t, q.n).box[1]) < b.y && footY(q) + (PIECES[q.t].y ? 4 : 10) > a.y; }).flatMap(withGroup), true); }
  else if (drag.pan) { if (Math.hypot(x - drag.x, y - drag.y) > 4) drag.moved = true; if (!view.map) { view.x = drag.vx - (x - drag.x) / view.z; view.y = drag.vy + (y - drag.y); layout(); busy(); dirty = true; tell('view'); } }
});
/** ลากไปชิดขอบจอ = เมืองเลื่อนตาม */
let edge = 0;
function edgePan() {
  const pull = () => { const x = drag?.last?.[0]; return view.map || x == null ? 0 : x < 46 ? x - 46 : x > W - 46 ? x - W + 46 : 0; };
  if (edge || !pull()) return;
  edge = setInterval(() => { const v = pull(); if (!v) { clearInterval(edge); edge = 0; return; } view.x += (Math.max(-60, Math.min(60, v)) * 0.4) / view.z; layout(); moveTo(...drag.last); tell('view'); }, 16);
}
const up = (e) => {
  if (!pts.delete(e.pointerId)) return; clearInterval(edge); edge = 0;
  if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
  const d = drag; if (!d) return;
  if (d.set) { const same = !d.moved; if (same) { drag = null; commit(); if (d.tap) { for (const o of d.tap) sel.delete(o); } dirty = true; tell('sel'); } else endMove(); }
  else { if (d.pan && !d.moved && opt.tool === 'move') clearSel(); drag = null; box = null; dirty = true; }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', (e) => { if (drag?.set) cancel(); up(e); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
cv.addEventListener('pointerleave', () => { if (hover) { hover = null; dirty = true; } });
cv.addEventListener('dblclick', (e) => { const [x, y] = at(e); if (view.map) goTo(toWorld(x, y).x); });
cv.addEventListener('wheel', (e) => {
  e.preventDefault(); const [x, y] = at(e); busy();
  if (!e.ctrlKey && (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY))) { if (!view.map) { view.x += (e.deltaX || e.deltaY) / view.z; layout(); dirty = true; tell('view'); } return; }
  zoomBy(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * (e.ctrlKey ? 0.008 : 0.0022)), x, y);
}, { passive: false });
export const setSpace = (on) => { space = on; cv.style.cursor = on ? 'grab' : ''; };

// ── วางของใหม่จากคลัง ────────────────────────────────────────────
/** ก๊อปเฉพาะชิ้นที่ก๊อปได้ ใส่ลงผัง (อยู่ระหว่าง begin/commit) */
export function cloneItems(list, dx = 0) { const it = plan().items, top = Math.max(0, ...it.map((q) => q.g || 0)), map = new Map(), out = []; for (const q of list) { if (PIECES[q.t].only) continue; const n = { ...q, x: tidy(q.x + dx) }; delete n.k; if (n.g) { if (!map.has(n.g)) map.set(n.g, top + map.size + 1); n.g = map.get(n.g); } it.push(n); out.push(n); } return out; }
export const fresh = (t) => ({ t, x: 0, ...(PIECES[t].n && { n: PIECES[t].n[2] }) });
/** ลากจากคลังเข้ามา: เรียกทุกครั้งที่นิ้วขยับ · คืน true = อยู่บนพื้นที่จัดวาง */
export function dragNew(t, clientX, clientY) {
  const b = cv.getBoundingClientRect(), x = clientX - b.left, y = clientY - b.top, on = x > 0 && y > 0 && x < b.width && y < b.height;
  if (!on) { if (drag?.fresh) { cancel(); drag = null; guide = null; sel.clear(); dirty = true; } return false; }
  if (!drag?.fresh) { begin(); const q = fresh(t), p = toWorld(x, y); q.x = p.x < MID ? (BANKS[0][0] + BANKS[0][1]) / 2 : (BANKS[1][0] + BANKS[1][1]) / 2; if (PIECES[t].bank != null) q.x = (BANKS[PIECES[t].bank][0] + BANKS[PIECES[t].bank][1]) / 2; plan().items.push(q); const [l, r] = sizeOf(q); startMove([q], q.x + (l + r) / 2, GY, q); if (PIECES[t].y) drag.deep.set(q, 0); drag.fresh = true; sel.clear(); sel.add(q); }
  // ของใหม่คิดจากฝั่งที่ชี้อยู่เสมอ (ไม่มีตำแหน่งเดิม)
  drag.last = [x, y]; moveTo(x, y); edgePan(); return true;
}
export function dropNew() { clearInterval(edge); edge = 0; if (!drag?.fresh) return false; endMove(); return true; }
export function abortNew() { if (drag?.fresh) { cancel(); drag = null; guide = null; sel.clear(); dirty = true; tell('sel'); } }
/** แตะการ์ดในคลัง = วางกลางจอ (ถ้าเต็มจะวางที่ใกล้ที่สุดในฝั่งนั้น) */
export function placeAt(t, x) { const q = fresh(t); q.x = x; const b = PIECES[t].bank ?? (x < MID ? 0 : 1); q.x = (BANKS[b][0] + BANKS[b][1]) / 2; const [l, r] = sizeOf(q); q.x = tidy(q.x + clampMove([q], x - (l + r) / 2 - q.x, b, sizeOf)); return q; }

/** ทิ้งการลาก/ตัวเลือกหลังผังถูกเปลี่ยนทั้งชุด (ย้อนกลับ เปลี่ยนเทมเพลต) */
export function reset() { drag = null; guide = null; hover = null; flash = null; sel.clear(); dirty = true; tell('sel'); }
export function start() { new ResizeObserver(resize).observe(cv.parentElement); resize(); loop(); }
