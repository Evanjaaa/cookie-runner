// src/warp.js
// ─────────────────────────────────────────────────────────────
// หน้าวาร์ป (ผู้ใช้ 7 ธ.ค. 2026): ปุ่มดาวสายรุ้ง "ไปที่อื่นกัน" แถวล่างหน้าแรก (#btnWarp) → #warpPanel
// แทนปุ่มบ้านของฉัน + ห้องเลี้ยงลูกแมว — ไปได้ทุกที่จากหน้าเดียว (เมือง ห้องนอน ห้องเลี้ยงลูกแมว ...)
//
// ── เพิ่มที่ใหม่ = เพิ่มแถวใน WARPS ที่เดียว ──
//   spot = ค่า ?spot= ของหน้าเมือง (main.js goTown · town/main.js อ่านต่อ) · art = ภาพใน src/render/dock-art.js (DOCK_ART)
//   dot  = id จุดแดงของปุ่มเดิม (ซ่อนอยู่บนหน้าแรก) — การ์ดลอกตาม แล้วปุ่มดาวรุ้งได้ผลรวม
//   soon = การ์ด "เร็ว ๆ นี้" กดไม่ได้ (จองที่ไว้บอกว่ายังมีที่ใหม่มาอีก)
//
// แตะการ์ด = go(spot, การ์ด) → main.js goTown: ม่านอุ้งเท้าขยายจากการ์ดที่แตะ แล้วเปลี่ยนหน้า
// หน้าตา: กระจกใสคลุมหน้าแรก (แบบหน้ารวมเมนู) · การ์ดฟ้าพาสเทล สายรุ้งจางหลังหัวเรื่อง ดาวกะพริบ — กฎท้าย src/style.css
// ─────────────────────────────────────────────────────────────
import { dockArtURL } from './render/dock-art.js';
import { lobbyIconImage } from './render/lobby-icons.js';

export const WARPS = [
  { spot: 'town', art: 'town', name: 'เมืองแมว', desc: 'ออกไปเดินเล่นรอบเมือง', tone: 'mint' },
  { spot: 'home', art: 'myhome', name: 'ห้องนอนของฉัน', desc: 'ห้องส่วนตัวแสนอุ่น', tone: 'blue' },
  { spot: 'nursery', art: 'nursery', name: 'ห้องเลี้ยงลูกแมว', desc: 'ดูแลและเล่นกับลูกแมว', tone: 'pink', dot: 'catRoomDot' },
  { soon: true, name: 'เร็ว ๆ นี้', desc: 'ที่เที่ยวใหม่กำลังมา', tone: 'lav' },
];

const $ = (id) => document.getElementById(id);

/**
 * ต่อหน้าวาร์ป · sound() = เสียงตอนเปิด/ปิด (ต้องเรียกในจังหวะกดจริงของ iOS) · go(spot, el) = ไปที่นั้น (main.js goTown)
 * คืน { open, close }
 */
export function initWarp({ sound = () => {}, go = () => {} } = {}) {
  const panel = $('warpPanel'), list = $('warpList'), btn = $('btnWarp'), btnDot = $('warpDot');
  if (!panel || !list || !btn) return { open() {}, close() {} };
  const ic = $('warpIc');
  if (ic) ic.src = lobbyIconImage('warp').src;
  const cards = [];   // { w, el, dot }

  WARPS.forEach((w, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `warp-card tone-${w.tone}${w.soon ? ' soon' : ''}`;
    el.style.setProperty('--i', i);
    if (w.soon) el.disabled = true;
    const art = document.createElement('span');
    art.className = 'wc-art';
    art.setAttribute('aria-hidden', 'true');
    if (w.art) {
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      img.src = dockArtURL(w.art);
      art.appendChild(img);
    } else {
      art.innerHTML = '<span class="wc-q">?</span>';
    }
    const name = document.createElement('b');
    name.className = 'wc-name';
    name.textContent = w.name;
    const desc = document.createElement('small');
    desc.className = 'wc-desc';
    desc.textContent = w.desc;
    el.append(art, name, desc);
    if (!w.soon) {
      const goTxt = document.createElement('span');
      goTxt.className = 'wc-go';
      goTxt.setAttribute('aria-hidden', 'true');
      goTxt.textContent = 'วาร์ปเลย';
      el.appendChild(goTxt);
    }
    let dot = null;
    if (w.dot) {
      dot = document.createElement('i');
      dot.className = 'dot hidden';
      dot.setAttribute('aria-hidden', 'true');
      el.appendChild(dot);
    }
    if (!w.soon) el.addEventListener('click', () => warp(w, el));
    list.appendChild(el);
    cards.push({ w, el, dot });
  });

  /** จุดแดงตามปุ่มเดิม → การ์ด + ปุ่มดาวรุ้ง (ตัวเลขรวม · มีจุดแต่ไม่มีตัวเลข = จุดเปล่า) */
  function syncDots() {
    let any = false, sum = 0;
    for (const c of cards) {
      if (!c.dot) continue;
      const src = $(c.w.dot);
      const on = !!src && !src.classList.contains('hidden');
      const txt = on ? src.textContent : '';
      c.dot.classList.toggle('hidden', !on);
      c.dot.textContent = txt;
      any ||= on;
      sum += parseInt(txt, 10) || 0;
    }
    if (btnDot) {
      btnDot.classList.toggle('hidden', !any);
      btnDot.textContent = sum > 9 ? '9+' : sum > 0 ? String(sum) : '';
    }
  }
  const mo = new MutationObserver(syncDots);
  for (const c of cards) {
    const src = c.w.dot && $(c.w.dot);
    if (src) mo.observe(src, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });
  }
  syncDots();

  let lastFocus = null;
  function open() {
    syncDots();
    lastFocus = document.activeElement;
    panel.classList.remove('hidden');   // การ์ดผุดไล่กันใหม่ทุกครั้ง (CSS #warpPanel:not(.hidden) .warp-card)
    btn.setAttribute('aria-expanded', 'true');
    $('warpClose')?.focus({ preventScroll: true });
  }
  function close(refocus = true) {
    if (panel.classList.contains('hidden')) return;
    panel.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (refocus && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  }
  function warp(w, el) {
    go(w.spot, el);   // วัดตำแหน่งการ์ดตอนนี้ — ม่านขยายออกจากการ์ดที่แตะ
  }

  btn.addEventListener('click', () => { sound(); open(); });
  $('warpClose')?.addEventListener('click', () => { sound(); close(); });
  // แตะพื้นกระจกรอบการ์ด = ปิด (แตะในการ์ดไม่ปิด)
  panel.addEventListener('click', (e) => { if (e.target === panel) { sound(); close(); } });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !panel.classList.contains('hidden')) { e.stopPropagation(); close(); }
  }, true);
  // กลับมาจากหน้าเมืองด้วยปุ่มย้อนกลับ (หน้าเดิมจากแคช) = กลับมาที่หน้าแรก ไม่ค้างหน้าวาร์ป
  addEventListener('pageshow', (e) => { if (e.persisted) close(false); });
  return { open, close };
}
