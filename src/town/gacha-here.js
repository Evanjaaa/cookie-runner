// src/town/gacha-here.js
// ─────────────────────────────────────────────────────────────
// หน้าสุ่มกาช่าในเมือง (ผู้ใช้ 24 ธ.ค. 2026) — กดตู้กาช่าในลานเครื่องเล่น = หน้าสุ่มตัวเดียวกับหน้าแรกเปิดทับเมืองเลย
//   ข้างในเป็น index.html?embed=gacha ใน iframe (src/embed.js) · สร้างตอนกด ลบทิ้งตอนปิด ไม่กินเครื่องตอนเดินเล่น
//   เงินจริง: สุ่มแล้วเกมส่งขึ้นคลาวด์เอง → ปิดแล้วหน้าเมืองอ่านชุด/เงินใหม่ (H.done)
//   เงินทดลอง: เก็บผลใน bag (อยู่จนปิดหน้าเมือง) ชุดที่ได้ให้ยืมใส่ในเมืองได้ ไม่บันทึกลงบัญชี
// ─────────────────────────────────────────────────────────────
import { GUMBALL, createGumball, drawGumballFrame } from '../render/gumball.js';
import { KEYS } from '../storage.js';

const WAIT = 45000;   // โหลดเกินนี้ = บอกให้ลองใหม่ ไม่ค้างหน้ามืด
let ov = null, fr = null, open = false, at = 0, raf = 0, late = 0, closing = false, H = null;
const bag = new Map();   // ของที่สุ่มได้ระหว่างใช้เงินทดลอง
const post = (type) => fr?.contentWindow?.postMessage({ type }, location.origin);

export const gachaOpen = () => open;
/** เมืองข้างหลังหยุดวาด (ภาพค้างใต้ม่านมืด) ตั้งแต่กดตู้ — ให้เครื่องไปโหลดหน้าสุ่มเต็มที่ และตอนหน้าสุ่มบังทั้งจอ */
export const gachaCovers = () => open && !closing && performance.now() - at > 320;

/**
 * @param h { trial, gold, gems, ready() ก่อนโหลด (รอส่งชุดที่เพิ่งเปลี่ยนขึ้นคลาวด์), opened() หน้าสุ่มขึ้นแล้ว ยังไม่ได้สุ่ม, hush(on), done({ trial, gold, gems, owned }), saved(ok) ส่งขึ้นคลาวด์จบแล้ว, closed(), fail() }
 */
export async function openGachaHere(h) {
  if (open) return;
  open = true; closing = false; H = h; at = performance.now();
  if (fr) { shell(); post('gacha-show'); return; }   // ปิดไปแล้วแต่ยังส่งของขึ้นคลาวด์ไม่เสร็จ = เปิดหน้าเดิมต่อ
  shell();
  if (h.trial) { bag.set(KEYS.gold, String(Math.floor(h.gold))); bag.set(KEYS.gems, String(Math.floor(h.gems))); }
  window.meowGachaTrial = h.trial ? bag : null;
  try { await h.ready?.(); } catch { /* ส่งไม่ได้ก็เปิดต่อ */ }
  if (!open) return;
  fr = document.createElement('iframe');
  fr.title = 'หน้าสุ่มกาช่า'; fr.allow = 'autoplay'; fr.src = './index.html?embed=gacha';
  ov.appendChild(fr);
  clearTimeout(late); late = setTimeout(() => { if (open && !ov.classList.contains('on')) { drop(); shut(); h.fail?.(); } }, WAIT);
}
function shell() {
  if (!ov) { ov = document.createElement('div'); ov.className = 'gacha-ov'; ov.innerHTML = '<div class="gacha-wait" role="status" aria-label="กำลังเปิดตู้กาช่า"><canvas></canvas><i></i></div>'; }
  if (!ov.isConnected) document.body.appendChild(ov);
  ov.classList.remove('on', 'full', 'out'); wait();
}
/** ระหว่างโหลด: ตู้ใบเล็กจากลานเครื่องเล่นเด้งดุ๊กดิ๊กกลางจอ */
function wait() {
  const cv = ov.querySelector('canvas'), G = createGumball(1.6), t0 = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  cancelAnimationFrame(raf);
  const step = (now) => {
    if (!open || ov.classList.contains('full')) return;
    const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight, t = still ? 0 : (now - t0) * 0.06, b = Math.abs(Math.sin(t * 0.09)), k = Math.min(w / (GUMBALL.W + 30), h / 470);
    if (w && h) {
      if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
      const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.translate(w / 2, h - 20 * k); c.scale(k, k);
      c.fillStyle = `rgba(70,24,96,${0.34 - b * 0.12})`; c.beginPath(); c.ellipse(0, 4, 118 - b * 16, 12 - b * 2, 0, 0, 7); c.fill();
      c.translate(0, -b * 16); c.rotate(Math.sin(t * 0.09) * 0.045); c.scale(1 + (1 - b) * 0.02, 1 - (1 - b) * 0.03); c.translate(-GUMBALL.W / 2, -398); drawGumballFrame(c, G, t);
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}
function shut() {
  if (closing) return;
  closing = true; H.hush?.(false);
  const o = ov, end = () => { if (!closing) return; if (fr?.dataset.busy) o.className = 'gacha-ov idle'; else { drop(); o.remove(); } /* ยังส่งอยู่ = ซ่อนไว้กับที่ (ย้าย iframe = โหลดใหม่ การส่งขาด) */ open = false; closing = false; window.focus(); H.closed?.(); };
  o.classList.add('out');
  setTimeout(end, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 360);
}
function drop() { clearTimeout(late); fr?.remove(); fr = null; }

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !fr || e.source !== fr.contentWindow) return;
  const m = e.data || {};
  if (m.type === 'gacha-ready' && open) { clearTimeout(late); H.opened?.(); ov.classList.add('on'); setTimeout(() => { if (open && !closing) ov.classList.add('full'); }, 420); fr.focus(); }
  else if (m.type === 'gacha-music') { if (open && !closing) H.hush?.(true); }
  else if (m.type === 'gacha-close') {
    if (m.saved) delete fr.dataset.busy; else fr.dataset.busy = '1';   // ยังส่งขึ้นคลาวด์ไม่เสร็จ = ซ่อนไว้ก่อน อย่าเพิ่งลบ
    H.done(window.meowGachaTrial ? { trial: true, gold: Number(bag.get(KEYS.gold)) || 0, gems: Number(bag.get(KEYS.gems)) || 0, owned: JSON.parse(bag.get(KEYS.owned) || '[]') } : { trial: false });
    if (m.saved) H.saved?.(m.ok);
    shut();
  } else if (m.type === 'gacha-saved') { delete fr.dataset.busy; if (!open) { drop(); ov.remove(); } H.saved?.(m.ok); }
});
