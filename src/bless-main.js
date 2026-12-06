// src/bless-main.js
// ─────────────────────────────────────────────────────────────
// bless.html — หน้า "พรติดตัวของฉัน" เปิดซ้อนในห้องน้องเหมียว (ผู้ใช้ 5 ธ.ค. 2026)
//   town/main.js ปุ่มดาวบนแถบบน → <iframe src="bless.html"> เต็มจอ · ปุ่มกลับ = postMessage('bless-close') ให้เมืองปิด
//   โครง HTML (#blessPanel · #tpPop) ยืมจาก index.html ตอนเปิด — แก้หน้าตาที่ index.html/style.css ที่เดียว ทั้งสองที่ตามกัน
//   ข้อมูล/การ์ด/ป๊อปอัป = src/bless-page.js ชุดเดียวกับหน้าแรก
// ─────────────────────────────────────────────────────────────
import { buildBlessCards, openTraitPop, closeTraitPop, openRankTable, closeRankTable } from './bless-page.js';
import { lobbyIconImage } from './render/lobby-icons.js';
import { loadPref, savePref } from './storage.js';
import { unlockAudio, sfx } from './audio.js';
import { reloadCats } from './cats.js';

const tap = () => { try { unlockAudio(); sfx.fish(); } catch { /* ไม่มีเสียงก็ไม่เป็นไร */ } };
const inFrame = window.parent !== window;
// ?warm=1 = เมืองโหลดหน้านี้รอไว้ล่วงหน้าแบบซ่อน (ผู้ใช้ 5 ธ.ค.: กดดาวแล้วค้างหน้ามืดรอโหลด) — ยังไม่เล่นท่าเข้า รอเมืองส่ง 'bless-show'
const warm = inFrame && new URLSearchParams(location.search).has('warm');
function close() {
  closeTraitPop();
  closeRankTable();
  if (inFrame) window.parent.postMessage({ type: 'bless-close' }, location.origin);
  else location.href = './index.html';
}

async function boot() {
  const stage = document.getElementById('stage');
  const html = await (await fetch('./index.html', { cache: 'force-cache' })).text();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const panel = document.importNode(doc.getElementById('blessPanel'), true);
  const tp = document.importNode(doc.getElementById('tpPop'), true);
  panel.classList.remove('hidden');
  stage.appendChild(panel);
  document.getElementById('blPop').appendChild(tp);   // ป๊อปอัปพรเปิดทับหน้านี้ (แบบเดียวกับหน้าแรก)
  for (const im of panel.querySelectorAll('img[data-jicon]')) im.src = lobbyIconImage(im.dataset.jicon).src;

  // ตัวกรอง (ค่าเดียวกับหน้าแรก: bless-sort / bless-only)
  const bar = document.getElementById('blessFilter');
  const chips = [...bar.querySelectorAll('.fchip')];
  const only = document.getElementById('blessOnly');
  const saved = loadPref('bless-sort', null);
  const st = { sort: chips.some((c) => c.dataset.sort === saved) ? saved : chips[0].dataset.sort, only: loadPref('bless-only', false) === true };
  const paint = () => { for (const c of chips) c.classList.toggle('on', c.dataset.sort === st.sort); only.checked = st.only; };
  const redraw = () => buildBlessCards(st, '', tap);
  for (const c of chips) c.addEventListener('click', () => {
    if (st.sort === c.dataset.sort) return;
    st.sort = c.dataset.sort; savePref('bless-sort', st.sort); tap(); paint(); redraw();
  });
  only.addEventListener('change', () => { st.only = only.checked; savePref('bless-only', st.only); tap(); redraw(); });
  paint();
  redraw();

  document.getElementById('blBack').addEventListener('click', () => { tap(); close(); });
  document.getElementById('blBook').addEventListener('click', () => { tap(); openRankTable(''); });
  document.getElementById('rtClose').addEventListener('click', () => { tap(); closeRankTable(); });
  document.getElementById('rtPop').addEventListener('click', (e) => { if (e.target.id === 'rtPop') closeRankTable(); });
  document.getElementById('tpClose').addEventListener('click', () => { tap(); closeTraitPop(); });
  document.getElementById('tpPop').addEventListener('click', (e) => { if (e.target.id === 'tpPop') closeTraitPop(); });
  addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    if (!document.getElementById('rtPop').hidden) closeRankTable();
    else if (!document.getElementById('tpPop').hidden) closeTraitPop();
    else close();
  });

  // แอนิเมชันตอนเปิด (ชุดเดียวกับหน้าแรก · style.css .bl-enter)
  let enterT = 0;
  const enter = () => {
    panel.classList.remove('bl-enter');
    void panel.offsetWidth;   // เริ่มท่าใหม่ทุกครั้งที่เปิด
    panel.classList.add('bl-enter');
    clearTimeout(enterT);
    enterT = setTimeout(() => panel.classList.remove('bl-enter'), 2400);
  };
  if (warm) {
    // เปิดจริงทุกครั้ง: อ่านข้อมูลน้องใหม่ (เมืองอาจเพิ่งเลี้ยงจนได้พร) → วาดการ์ด → ท่าเข้า → บอกเมืองให้โชว์
    // ซ่อนอยู่ = หยุดแอนิเมชันทั้งหน้า (ไม่เปลืองเครื่องระหว่างรอ · style.css .bl-asleep)
    const root = document.documentElement;
    root.classList.add('bl-asleep');
    addEventListener('message', (e) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === 'bless-hide') { root.classList.add('bl-asleep'); closeTraitPop(); closeRankTable(); return; }
      if (e.data?.type !== 'bless-show') return;
      root.classList.remove('bl-asleep');
      closeTraitPop();
      closeRankTable();
      reloadCats();
      redraw();
      document.getElementById('blGrid').scrollTop = 0;
      enter();
      window.parent.postMessage({ type: 'bless-ready' }, location.origin);
    });
    window.parent.postMessage({ type: 'bless-booted' }, location.origin);
    return;
  }
  enter();
  if (inFrame) window.parent.postMessage({ type: 'bless-ready' }, location.origin);
}
boot();
