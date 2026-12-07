// src/home-menu.js
// ─────────────────────────────────────────────────────────────
// หน้ารวมเมนู (ผู้ใช้ 7 ธ.ค. 2026): ปุ่มสามขีด (#btnMenu) → #menuPanel รวมทุกปุ่มของหน้าแรกไว้ที่เดียว
// ปุ่มสามขีดอยู่แถบบนขวา ที่เดิมของกระเป๋า (รอบ 2 — เดิมอยู่ใต้หัวใจ) · กระเป๋าซ่อนอยู่ ยังเข้าได้จากปุ่ม "คลังของ" ในหน้านี้
//
// ── ปุ่มในหน้านี้ไม่มีทางเปิดหน้าของตัวเอง ──
// แตะแล้วปิดหน้านี้ แล้ว .click() ปุ่มตัวจริงบนหน้าแรก (คลิกที่ส่งเองไม่ผ่านตัวหน่วงของ jelly-btn.js)
// ทุกอย่างจึงทำงานเหมือนกดจากหน้าแรกเป๊ะ — เปลี่ยนการทำงานของปุ่มไหน หน้านี้ตามไปเอง ไม่ต้องแก้สองที่
// ปุ่มที่อยู่ลึกกว่าหน้าแรก (อันดับ = ในหน้าเลือกโหมด) ใส่ via = ปุ่มที่ต้องกดก่อน
//
// ไอคอน: วุ้นชุดเดียวกับปุ่มหน้าแรก (lobby-icons.js) · ปุ่มกลมแถบบน (จดหมาย ข่าว เพื่อน ตั้งค่า กระเป๋า) ยืม SVG ตัวจริงบนปุ่มมาเป็นภาพ
// จุดแดง: ปุ่มไหนบนหน้าแรกมีจุดแดง ปุ่มในหน้านี้ก็มีด้วย (ตัวเลขเดียวกัน) + ปุ่มสามขีดมีจุดเมื่อมีอย่างน้อยหนึ่งจุด
// หน้าตา รอบ 2 (ผู้ใช้ 7 ธ.ค. 2026 ส่งภาพแบบ): แผ่นม่วงหม่น · กล่องพาสเทลต่อกลุ่ม สองคอลัมน์เยื้อง · ไอคอนไม่มีกรอบ — กฎ CSS "หน้ารวมเมนู" ใน src/style.css
// ─────────────────────────────────────────────────────────────
import { lobbyIconImage } from './render/lobby-icons.js';

/**
 * กลุ่มปุ่ม — รอบ 2 (ผู้ใช้ 7 ธ.ค. 2026 ส่งภาพแบบ): กล่องพาสเทลสองคอลัมน์ คอลัมน์ขวาเยื้องลง
 * col = คอลัมน์ (0 ซ้าย: เล่น · ร้านและคลัง · ไปเที่ยว / 1 ขวา: รางวัล · อื่น ๆ) · ในคอลัมน์เรียงตามลำดับในตารางนี้
 * tone = สีกล่อง + หัวกลุ่ม (กฎ #menuPanel .tone-* ท้าย src/style.css) · กล่องหนึ่งใส่ได้ไม่เกิน 5 ปุ่ม (แถวเดียว)
 * id = ปุ่มตัวจริงที่จะกด · icon = ไอคอนวุ้น (lobby-icons.js) · hud = ยืม SVG จากปุ่มตัวจริง · avatar = ผ้าใบรูปโปรไฟล์
 * dot = จุดแดงของปุ่มตัวจริง · via = ปุ่มที่ต้องกดก่อน (เปิดหน้าที่ปุ่มนี้อยู่)
 */
export const MENU = [
  { title: 'เล่น', tone: 'blue', col: 0, items: [
    { id: 'startBtn', label: 'เล่นเลย', icon: 'paw' },
    { id: 'modeRank', label: 'อันดับ', icon: 'trophy', via: 'startBtn' },
  ] },
  { title: 'ร้านและคลัง', tone: 'gold', col: 0, items: [
    { id: 'btnShop', label: 'ร้านเหมียว', icon: 'shop' },
    { id: 'btnGacha', label: 'ตู้กาช่า', icon: 'gacha' },
    { id: 'btnStash', label: 'คลังน้อง', icon: 'stash', dot: 'stashDot' },
    { id: 'btnBag', label: 'คลังของ', hud: true },
    { id: 'btnTalent', label: 'แพคเกจพุงอิ่ม', icon: 'talent', dot: 'cardDot' },
  ] },
  { title: 'รางวัล', tone: 'pink', col: 1, items: [
    { id: 'evBanner', label: 'กิจกรรม', icon: 'event', dot: 'evBannerDot' },
    { id: 'btnDaily', label: 'เช็คอินรายวัน', icon: 'calendar', dot: 'dailyDot' },
    { id: 'btnLvGift', label: 'รางวัลเลเวล', icon: 'quest', dot: 'lvDot' },
  ] },
  { title: 'ไปเที่ยว', tone: 'purple', col: 0, items: [
    { id: 'btnMap', label: 'แผนที่', icon: 'map' },
    { id: 'btnWarp', label: 'ไปที่อื่นกัน', icon: 'warp', dot: 'warpDot' },   // ดาวสายรุ้ง → หน้าวาร์ป (ผู้ใช้ 7 ธ.ค. 2026) · สองปุ่มข้างล่างซ่อนจากหน้าแรกแล้ว แต่ยังเป็นทางลัดที่นี่
    { id: 'btnHomeBox', label: 'ห้องเลี้ยงลูกแมว', icon: 'khouse', dot: 'catRoomDot' },
    { id: 'btnMyHome', label: 'บ้านของฉัน', icon: 'myhome' },
    { id: 'btnCatStore', label: 'ปราสาทออนไลน์', icon: 'castle' },
  ] },
  { title: 'อื่น ๆ', tone: 'mint', col: 1, items: [
    { id: 'btnMail', label: 'จดหมาย', hud: true, dot: 'mailDot' },
    { id: 'btnNews', label: 'ข่าวสาร', hud: true, dot: 'newsDot' },
    { id: 'btnFriends', label: 'เพื่อนแมว', hud: true, dot: 'friendsDot' },
    { id: 'profileCard', label: 'โปรไฟล์', avatar: 'pfAvatar' },
    { id: 'btnSettings', label: 'ตั้งค่า', hud: true },
  ] },
];

const $ = (id) => document.getElementById(id);

/** SVG บนปุ่มกลมแถบบน → ภาพ (ถอดแถบแสงวิ่งที่ต้องใช้ CSS ออก · ใส่ xmlns ให้เปิดเป็นภาพเดี่ยวได้ · id ในตัวไม่ชนของหน้าเพราะเป็นภาพแยก) */
function hudIconSrc(btnId) {
  const svg = $(btnId)?.querySelector('svg');
  if (!svg) return '';
  const c = svg.cloneNode(true);
  c.querySelectorAll('.ico-sheen').forEach((n) => n.remove());
  c.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  c.removeAttribute('class');
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c));
}

/**
 * ต่อหน้ารวมเมนู · sound() = เสียงตอนเปิด/ปิด (main.js ส่ง unlockAudio + sfx มาให้ — ต้องเรียกในจังหวะกดจริงของ iOS)
 * คืน { open, close }
 */
export function initHomeMenu({ sound = () => {} } = {}) {
  const panel = $('menuPanel'), groups = $('menuGroups'), btn = $('btnMenu'), menuDot = $('menuDot');
  if (!panel || !groups || !btn) return { open() {}, close() {} };
  const tiles = [];   // { item, el, img, dot }

  // สร้างปุ่มครั้งเดียว — ไอคอนแถบบน/รูปโปรไฟล์เติมตอนเปิด (ตอนนั้นปุ่มตัวจริงวาดเสร็จแล้ว)
  // สองคอลัมน์ (col ใน MENU) · จอแคบ CSS เรียงคอลัมน์ต่อกันเป็นแถวเดียว
  const cols = [0, 1].map(() => {
    const c = document.createElement('div');
    c.className = 'menu-col';
    groups.appendChild(c);
    return c;
  });
  let n = 0;
  for (const g of MENU) {
    const sec = document.createElement('section');
    sec.className = `menu-group tone-${g.tone}`;
    const h = document.createElement('h3');
    h.className = 'menu-gtitle';
    h.textContent = g.title;
    const grid = document.createElement('div');
    grid.className = 'menu-grid';
    for (const item of g.items) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'menu-tile';
      el.style.setProperty('--i', n++);
      el.dataset.target = item.id;
      const ic = document.createElement('span');
      ic.className = 'mt-ic';
      ic.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img');
      img.alt = '';
      img.draggable = false;
      if (item.icon) img.src = lobbyIconImage(item.icon).src;
      if (item.avatar) ic.classList.add('avatar');
      ic.appendChild(img);
      const b = document.createElement('b');
      b.textContent = item.label;
      el.append(ic, b);
      let dot = null;
      if (item.dot) {
        dot = document.createElement('i');
        dot.className = 'dot hidden';
        dot.setAttribute('aria-hidden', 'true');
        el.appendChild(dot);
      }
      el.addEventListener('click', () => go(item));
      grid.appendChild(el);
      tiles.push({ item, el, img, dot });
    }
    sec.append(h, grid);
    cols[g.col ? 1 : 0].appendChild(sec);
  }

  /** จุดแดงตามปุ่มตัวจริง + ปุ่มสามขีด */
  function syncDots() {
    let any = false;
    for (const t of tiles) {
      if (!t.dot) continue;
      const src = $(t.item.dot);
      const on = !!src && !src.classList.contains('hidden');
      t.dot.classList.toggle('hidden', !on);
      t.dot.textContent = on ? src.textContent : '';
      any ||= on;
    }
    menuDot?.classList.toggle('hidden', !any);
  }
  const mo = new MutationObserver(syncDots);
  for (const t of tiles) {
    const src = t.item.dot && $(t.item.dot);
    if (src) mo.observe(src, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });
  }
  syncDots();

  /** ภาพที่ต้องยืมจากหน้าแรกตอนเปิด (รูปโปรไฟล์เปลี่ยนได้ · SVG แถบบนเป็นของคงที่ เติมครั้งเดียว) */
  function fillIcons() {
    for (const t of tiles) {
      if (t.item.hud && !t.img.src) t.img.src = hudIconSrc(t.item.id);
      if (t.item.avatar) {
        const cv = $(t.item.avatar);
        try { if (cv?.width) t.img.src = cv.toDataURL(); } catch { /* ผ้าใบติดภาพข้ามโดเมน — เว้นว่าง */ }
      }
    }
  }

  let lastFocus = null;
  function open() {
    fillIcons();
    syncDots();
    lastFocus = document.activeElement;
    panel.classList.remove('hidden');   // ปุ่มผุดไล่กันใหม่ทุกครั้ง (CSS #menuPanel:not(.hidden) .menu-tile)
    btn.setAttribute('aria-expanded', 'true');
    $('menuClose')?.focus({ preventScroll: true });
  }
  function close(refocus = true) {
    if (panel.classList.contains('hidden')) return;
    panel.classList.add('hidden');
    btn.setAttribute('aria-expanded', 'false');
    if (refocus && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  }
  function go(item) {
    sound();
    close(false);
    if (item.via) $(item.via)?.click();
    $(item.id)?.click();
  }

  btn.addEventListener('click', () => { sound(); open(); });
  $('menuClose')?.addEventListener('click', () => { sound(); close(); });
  // แตะพื้นกระจกรอบการ์ด = ปิด (แตะในการ์ดไม่ปิด)
  panel.addEventListener('click', (e) => { if (e.target === panel) { sound(); close(); } });
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && !panel.classList.contains('hidden')) { e.stopPropagation(); close(); }
  }, true);
  return { open, close };
}
