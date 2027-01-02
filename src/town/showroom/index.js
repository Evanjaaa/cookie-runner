// src/town/showroom/index.js
// ─────────────────────────────────────────────────────────────
// หน้าไอแพดโชว์รูมในเลานจ์ร้านอัปเกรดอุปกรณ์ (ผู้ใช้ 23 ธ.ค. 2026) — นั่งเก้าอี้แล้วดูเลือกซื้อของ
//   ซ้าย = โปสเตอร์โชว์รูม (รอรูปจากผู้ใช้ · ระหว่างนี้วาดเวทีโชว์ของชิ้นที่เลือกอยู่)
//   ขวา  = ของที่อัปเกรดได้ตอนนี้ (SHOP_ITEMS.home) ซื้อผ่าน wallet.buy ตัวเดียวกับในร้าน
//   ⚠ ซื้อแล้วของยังไม่ไปขึ้นในห้องน้อง — ผู้ใช้สั่งให้รอทำทีเดียวทีหลัง
// กรอบไอแพด หัวจอ ปุ่ม ใช้ชุดเดียวกับหน้าสั่งอาหาร (cafe/cafe.css) เปลี่ยนแค่โทนสีใน showroom.css
// ─────────────────────────────────────────────────────────────
import '../cafe/cafe.css';
import './showroom.css';
import { CLOSE, COIN } from '../cafe/tablet.js';
import { SHOP_ITEMS } from '../../shop.js';
import { wallet, catalogItem, buy } from '../wallet.js';
import { drawItemIcon } from '../../render/items.js';
import { setUpgradePoster } from '../town-upgrade.js';

/** โปสเตอร์โชว์รูม: วางไฟล์ไว้ใน public/ui/ แล้วใส่ที่อยู่ตรงนี้ที่เดียว (เช่น './ui/showroom-poster.webp')
 *  — ขึ้นทั้งหน้านี้และจอไอแพดเล็กบนโต๊ะ · null = ใช้เวทีวาดชั่วคราว */
const POSTER = null;
let poster = null;
/** โหลดโปสเตอร์ตอนเดินมาถึงร้าน (เรียกได้ทุกเฟรม) */
export function warmPoster() {
  if (!POSTER || poster) return;
  poster = new Image(); poster.alt = 'โปสเตอร์โชว์รูม';
  poster.onload = () => { setUpgradePoster(poster); if (showroomOpen()) paint(); };
  poster.src = POSTER;
}

const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="m10.300 2-.5 2.3a8 8 0 0 0-1.900.8L5.900 3.8 3.8 5.9l1.300 2a8 8 0 0 0-.8 1.9L2 10.3v3.400l2.300.5c.2.700.4 1.300.8 1.9l-1.3 2 2.1 2.1 2-1.3c.6.4 1.200.6 1.900.8l.5 2.3h3.400l.5-2.3c.7-.2 1.3-.4 1.9-.8l2 1.3 2.1-2.1-1.3-2c.4-.6.6-1.200.8-1.9l2.300-.5v-3.4l-2.3-.5a8 8 0 0 0-.8-1.9l1.300-2-2.1-2.1-2 1.3a8 8 0 0 0-1.9-.8L13.700 2ZM12 11.6c1.500 0 2.9 1.6 2.7 3-.2 1.3-1.5 1-2.7 1s-2.500.3-2.7-1c-.2-1.4 1.2-3 2.7-3Zm-3.6-.1a1.050 1.35 0 1 1 0-2.7 1.05 1.35 0 0 1 0 2.7Zm2.300-1.7a1.050 1.4 0 1 1 0-2.8 1.05 1.4 0 0 1 0 2.8Zm2.700 0a1.050 1.4 0 1 1 0-2.8 1.05 1.4 0 0 1 0 2.8Zm2.200 1.7a1.050 1.35 0 1 1 0-2.7 1.05 1.35 0 0 1 0 2.7Z"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.5 4 4 8-9" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const ITEMS = () => SHOP_ITEMS.home.filter((it) => catalogItem(it.id));   // เซิร์ฟเวอร์ยังไม่มีสินค้านี้ = ไม่โชว์

const NOTE = 'เร็ว ๆ นี้ ของจะไปอยู่ในห้องน้องจริง ๆ';

let hooks = { sfx() {}, pause() {}, paid() {} };
export function initShowroom(h) { hooks = { ...hooks, ...h }; }

let ov = null, el = null, sel = '', busy = false, msg = null, opener = null;
const $ = (s) => el.querySelector(s);
export const showroomOpen = () => !!ov && !ov.classList.contains('hidden');

/** สถานะของสินค้าตอนนี้ */
function state(it) {
  const c = catalogItem(it.id), price = c?.price ?? it.price, own = !!(c?.max_own && (wallet().bag[c.gives] || 0) >= c.max_own);
  return { price, own, short: own ? 0 : Math.max(0, price - wallet().gold) };
}
function build() {
  ov = document.createElement('div');
  ov.className = 'ov hidden cafe-ov';
  ov.innerHTML = `
  <div class="ctab showtab" role="dialog" aria-modal="true" aria-labelledby="srTitle" tabindex="-1">
    <button type="button" class="xbtn ct-x" aria-label="ปิด">${CLOSE}</button>
    <i class="ct-cam" aria-hidden="true"></i>
    <div class="ct-scr">
      <header class="ct-head">
        <span class="ct-logo" aria-hidden="true">${GEAR}</span>
        <div><h2 id="srTitle">โชว์รูมแต่งห้องเหมียว</h2><small>ร้านอัปเกรดอุปกรณ์</small></div>
        <span class="ct-gold" aria-label="ทองที่มี">${COIN}<b></b></span>
      </header>
      <div class="sr-body">
        <div class="sr-poster"></div>
        <aside class="sr-side" aria-label="ของที่อัปเกรดได้">
          <h3>อัปเกรดของให้น้อง</h3>
          <div class="sr-list"></div>
          <button type="button" class="ct-btn gold sr-buy"></button>
          <p class="sr-note" role="status"></p>
        </aside>
      </div>
    </div>
  </div>`;
  document.body.appendChild(ov);
  el = ov.querySelector('.ctab');
  ov.addEventListener('click', (e) => { if (e.target === ov) closeShowroom(); });
  $('.ct-x').addEventListener('click', () => { hooks.sfx('click'); closeShowroom(); });
  $('.sr-list').addEventListener('click', (e) => {
    const b = e.target.closest('.sr-card');
    if (!b || busy || b.dataset.id === sel) return;
    hooks.sfx('pop'); sel = b.dataset.id; msg = null; paint();
  });
  $('.sr-buy').addEventListener('click', upgrade);
  window.addEventListener('keydown', (e) => {
    if (!showroomOpen()) return;
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); closeShowroom(); }
    else if (e.code === 'Tab') {   // วนอยู่ในไอแพด ไม่หลุดไปปุ่มข้างหลัง
      const f = [...el.querySelectorAll('button:not(:disabled)')], i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }, true);
  window.addEventListener('resize', () => { if (showroomOpen()) paintPoster(true); });
}
async function upgrade() {
  const it = ITEMS().find((x) => x.id === sel);
  if (!it || busy) return;
  busy = true; msg = null; paint();
  const r = await buy(it.id).catch(() => ({ ok: false, msg: 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้งนะ' }));
  busy = false;
  hooks.sfx(r.ok ? 'collect' : 'boop');
  msg = r.ok ? { good: true, text: `ได้${it.name}แล้ว!` } : { text: r.msg };
  hooks.paid();
  paint();
}
export function openShowroom() {
  if (!ov) build();
  if (showroomOpen()) return;
  warmPoster();
  sel = ITEMS().some((it) => it.id === sel) ? sel : ITEMS()[0]?.id || '';
  busy = false; msg = null; shown = ''; opener = document.activeElement;
  hooks.pause(true); hooks.sfx('tabletOn');
  ov.classList.remove('hidden');
  el.classList.remove('in'); void el.offsetWidth; el.classList.add('in');
  paint();
  el.focus({ preventScroll: true });
}
export function closeShowroom() {
  if (!showroomOpen()) return;
  ov.classList.add('hidden');
  if (opener?.isConnected && opener !== document.body) opener.focus?.({ preventScroll: true });
  hooks.pause(false);
}

// ── วาดหน้าจอ ──────────────────────────────────────────────────
function paint() {
  const items = ITEMS(), list = $('.sr-list');
  $('.ct-gold b').textContent = fmt(wallet().gold);
  if (list.children.length !== items.length) {
    list.replaceChildren(...items.map((it) => {
      const b = document.createElement('button'), cv = document.createElement('canvas');
      b.type = 'button'; b.className = 'sr-card'; b.dataset.id = it.id;
      b.innerHTML = `<span class="pic"></span><span class="tx"><b>${it.name}</b><small>${it.desc}</small></span><em></em>`;
      cv.width = cv.height = 192; const g = cv.getContext('2d'); g.scale(4.8, 4.8); drawItemIcon(g, it.icon);
      cv.setAttribute('aria-hidden', 'true'); b.firstChild.append(cv);
      return b;
    }));
  }
  for (const b of list.children) {
    const st = state(items.find((it) => it.id === b.dataset.id)), on = b.dataset.id === sel;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.classList.toggle('own', st.own);
    b.querySelector('em').innerHTML = st.own ? TICK + 'มีแล้ว' : COIN + fmt(st.price);
  }
  const it = items.find((x) => x.id === sel), st = it && state(it), go = $('.sr-buy'), m = $('.sr-note');
  go.disabled = !it || busy || st.own || st.short > 0;
  go.innerHTML = busy ? 'กำลังอัปเกรด…' : !it ? 'ยังไม่มีของขาย' : st.own ? 'มีแล้ว' : st.short ? `ทองขาดอีก ${fmt(st.short)}` : `อัปเกรด ${COIN}${fmt(st.price)}`;
  m.textContent = msg?.text || NOTE; m.classList.toggle('good', !!msg?.good); m.classList.toggle('bad', !!msg && !msg.good);   // ผลการซื้อขึ้นแทนบรรทัดหมายเหตุ รายการไม่ขยับ
  paintPoster();
}
let shown = '';
function paintPoster(force) {
  const box = $('.sr-poster');
  if (poster?.complete && poster.naturalWidth) { if (poster.parentNode !== box) box.replaceChildren(poster); return; }
  if (!force && shown === sel && box.firstChild) return;
  shown = sel;
  let cv = box.querySelector('canvas');
  if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); box.replaceChildren(cv); }
  const it = ITEMS().find((x) => x.id === sel);
  cv.setAttribute('aria-label', it ? it.name + ' บนแท่นโชว์' : 'เวทีโชว์ของ');
  stage(cv, it?.id);
}

// ── เวทีโชว์ชั่วคราว: ชิ้นที่เลือกอยู่บนแท่นกลางใต้ไฟ อีกสองชิ้นอยู่ข้างหลัง ───────────────
const TINT = { tub: ['#D3EDFA', '#A5D3EE'], bed: ['#E8DCFA', '#C4AEEB'], tree: ['#FFE6CC', '#F6BE93'] };
function stage(cv, id) {
  const r = cv.getBoundingClientRect(), W = 540, H = Math.max(300, W * r.height / Math.max(1, r.width)), s = Math.max(1, r.width * Math.min(3, window.devicePixelRatio || 1) / W);
  cv.width = Math.round(W * s); cv.height = Math.round(H * s);
  const g = cv.getContext('2d'), q = Math.min(1.15, H / 470), F = H - 118 * q, T = TINT[id] || TINT.tub, TAU = Math.PI * 2;
  g.scale(s, s); g.lineCap = 'round';
  const lin = (x0, y0, x1, y1, ...c) => { const k = g.createLinearGradient(x0, y0, x1, y1); c.forEach((col, i) => k.addColorStop(i / (c.length - 1), col)); return k; };
  const oval = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
  const soft = (x, y, a, b, col, al = 1) => { g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(1, b / a); const k = g.createRadialGradient(0, 0, 0, 0, 0, a); k.addColorStop(0, col); k.addColorStop(0.45, col + '88'); k.addColorStop(1, col + '00'); g.fillStyle = k; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); g.restore(); };
  // ผนังครีม แผงไม้นูนบาง ๆ
  g.fillStyle = lin(0, 0, 0, F, '#FFFDF4', '#F1F7E8'); g.fillRect(0, 0, W, F);
  for (let x = 0; x <= W; x += 54) { g.fillStyle = 'rgba(120,150,110,.1)'; g.fillRect(x - 1.5, 0, 1.5, F); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x, 0, 2, F); }
  // ซุ้มโค้งหลังของแต่ละชิ้น (ร่องเว้า: เงาขอบบน แสงขอบล่าง)
  const arch = (x, w, top, c) => {
    g.save(); g.beginPath(); g.roundRect(x - w / 2, top, w, F - top + 4, [w / 2, w / 2, 0, 0]); g.fillStyle = lin(0, top, 0, F, c[1], c[0], c[0]); g.fill(); g.clip();
    g.shadowColor = 'rgba(70,90,80,.38)'; g.shadowBlur = 16 * s; g.shadowOffsetY = 7 * s; g.lineWidth = 10; g.strokeStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2 - 5, top - 5, w + 10, F - top + 40, [w / 2 + 5, w / 2 + 5, 0, 0]); g.stroke(); g.restore();
  };
  const others = Object.keys(TINT).filter((k) => k !== id);
  arch(84, 128, F - 236 * q, TINT[others[0]]); arch(456, 128, F - 236 * q, TINT[others[1]]); arch(270, 236, F - 318 * q, T);
  // พื้นไม้
  g.fillStyle = lin(0, F, 0, H, '#F0CD98', '#FBE2B6', '#FFEFCF'); g.fillRect(0, F, W, H - F);
  g.fillStyle = lin(0, F, 0, F + 16, 'rgba(120,80,40,.24)', 'rgba(120,80,40,0)'); g.fillRect(0, F, W, 16);
  g.strokeStyle = 'rgba(170,112,52,.2)'; g.lineWidth = 1.5; for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(270 + i * 40, F); g.lineTo(270 + i * 74, H); g.stroke(); }
  g.fillStyle = '#FFFFFF'; g.fillRect(0, F - 7, W, 7); g.fillStyle = 'rgba(120,140,110,.22)'; g.fillRect(0, F - 1.5, W, 1.5);
  // แท่นกลม + ของบนแท่น
  const podium = (x, y, a, h, item, k) => {
    const b = a * 0.24;
    soft(x, y + h + 3, a * 1.2, b * 1.35, '#7A4E22', 0.5);
    g.fillStyle = lin(x - a, 0, x + a, 0, '#D9EBD8', '#FFFFFF', '#F3FAF0', '#BBD8C2'); g.beginPath(); g.moveTo(x - a, y); g.lineTo(x - a, y + h); g.ellipse(x, y + h, a, b, 0, Math.PI, 0, true); g.lineTo(x + a, y); g.closePath(); g.fill();
    g.fillStyle = lin(x - a, 0, x + a, 0, '#63B391', '#9FDBBE', '#86CDAC', '#4E9E7E'); g.beginPath(); g.ellipse(x, y + h * 0.62, a, b, 0, Math.PI, 0, true); g.lineTo(x + a, y + h * 0.62 + 6 * q); g.ellipse(x, y + h * 0.62 + 6 * q, a, b, 0, 0, Math.PI); g.closePath(); g.fill();
    oval(x, y, a, b, lin(0, y - b, 0, y + b, '#E3F2E0', '#FFFFFF')); oval(x, y + 0.5, a * 0.9, b * 0.88, lin(0, y - b, 0, y + b, '#F7FCF4', '#E4F1E0'));
    soft(x, y + 2, a * 0.86, b * 0.72, '#6D7F66', 0.42);
    if (item) { g.save(); g.translate(x - 20 * k, y + 5 * k * 0.5 - 35 * k); g.scale(k, k); drawItemIcon(g, item); g.restore(); }
  };
  podium(84, F - 8 * q, 60, 26 * q, others[0], 2.9 * q); podium(456, F - 8 * q, 60, 26 * q, others[1], 2.9 * q);
  g.fillStyle = lin(0, F - 210 * q, 0, F + 46 * q, 'rgba(250,252,242,0)', 'rgba(250,252,242,.34)', 'rgba(250,252,242,.3)', 'rgba(250,252,242,0)'); g.fillRect(0, F - 210 * q, 152, 256 * q); g.fillRect(388, F - 210 * q, 152, 256 * q);   // สองชิ้นข้างหลังจางลงนิด
  // ไฟส่องจากราวเพดานลงแท่นกลาง
  for (const [x, d] of [[132, 1], [408, -1]]) {
    // ลำแสงขอบฟุ้ง: วาดรูปลำแสงไว้นอกจอ ใช้แค่เงาเบลอของมัน (canvas filter ใช้ไม่ได้บน iPhone รุ่นเก่า)
    g.save(); g.beginPath(); g.rect(0, 0, W, F + 60 * q); g.clip(); g.shadowColor = 'rgba(255,248,206,.42)'; g.shadowBlur = 26 * s; g.shadowOffsetX = 2000 * s; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 6 * d - 2000, 30); g.lineTo(x + 9 * d - 2000, 24); g.lineTo(270 + 104 * d - 2000, F + 20 * q); g.lineTo(270 - 96 * d - 2000, F + 20 * q); g.closePath(); g.fill(); g.restore();
  }
  soft(270, F - 118 * q, 150, 132 * q, '#FFFBE2', 0.85);
  podium(270, F + 24 * q, 112, 40 * q, id, 5.3 * q);
  g.fillStyle = lin(0, 0, 0, 11, '#FFFFFF', '#CFE3D3'); g.beginPath(); g.roundRect(70, 5, 400, 9, 4.5); g.fill();
  for (const [x, d] of [[132, 1], [408, -1]]) { g.save(); g.translate(x, 20); g.rotate(-0.5 * d); g.fillStyle = lin(-12, 0, 12, 0, '#4E9E7E', '#A6E0C4', '#5BAA89'); g.beginPath(); g.roundRect(-11, -9, 22, 25, [9, 9, 4, 4]); g.fill(); oval(0, 16, 11, 3.6, '#FFF6C9'); g.restore(); }
  // ประกายวิ้งรอบชิ้นเด่น
  g.fillStyle = '#FFFFFF';
  for (const [x, y, z] of [[186, 226, 10], [362, 196, 12], [342, 262, 6], [172, 150, 7]]) { const Y = F - y * q; g.beginPath(); g.moveTo(x, Y - z); g.quadraticCurveTo(x, Y, x + z, Y); g.quadraticCurveTo(x, Y, x, Y + z); g.quadraticCurveTo(x, Y, x - z, Y); g.quadraticCurveTo(x, Y, x, Y - z); g.fill(); }
}
