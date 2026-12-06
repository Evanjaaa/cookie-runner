// src/perf-hud.js
// ─────────────────────────────────────────────────────────────
// ตัววัดความเร็วบนจอ (perf · 4 ธ.ค. 2026) — เปิดด้วย ?perf=1 ต่อท้ายที่อยู่หน้า (เช่น town.html?perf=1)
// ไว้ดูบนมือถือจริงโดยไม่ต้องต่อ Mac: FPS จริง · เวลาต่อเฟรมแยกตามส่วน (ตัวน้อง / แสงขอบ / แสงเต็มจอ / ฉาก ...)
//
// ไม่ใส่ ?perf = prof() คืนฟังก์ชันเดิมตัวเดียวกันเป๊ะ · begin/end/frame ไม่ทำอะไร → เกมทำงานเหมือนไม่มีไฟล์นี้
// เวลาที่วัด = เวลา CPU ที่โค้ดใช้สั่งวาด (ไม่รวมเวลาการ์ดจอทาสีจริง) — ถ้า FPS ต่ำแต่เวลารวมน้อย = การ์ดจอเป็นคอขวด
// เวลาแต่ละส่วนเป็นเวลา "ของตัวเอง" (หักส่วนย่อยที่อยู่ข้างในออกแล้ว) รวมกันจึงเท่ากับเวลารวมพอดี
// ─────────────────────────────────────────────────────────────
export const PERF = (() => {
  try { const v = new URLSearchParams(location.search).get('perf'); return v != null && v !== '0'; } catch { return false; }
})();

const now = () => performance.now();

/**
 * ?perf=gpu = โหมดวัดเวลาทาสีจริง (perf · 6 ธ.ค. 2026) — ก่อนจับเวลาทุกจุด บังคับให้ผ้าใบวาดงานที่ค้างให้เสร็จ (getImageData 1 พิกเซล)
 * เวลาของแต่ละส่วนจึงรวมเวลาที่การ์ดจอ/ตัวทาสีของ Safari ใช้จริง (โหมดปกติเห็นแค่เวลาสั่ง) · ทั้งเกมจะช้าลงมากในโหมดนี้ — ดูแค่สัดส่วนระหว่างส่วน
 * ส่วนย่อย (phase) เช่นขั้นต่าง ๆ ในตัววาดน้อง/แสงขอบ/แสงเต็มจอ โชว์เฉพาะโหมดนี้
 */
export const GPU = PERF && (() => { try { return new URLSearchParams(location.search).get('perf') === 'gpu'; } catch { return false; } })();
let flushMain = null;
/** ผ้าใบหลักของหน้า — โหมด gpu บังคับวาดผ้าใบนี้ทุกจุดจับเวลา */
export function setFlush(ctx) { flushMain = ctx; }
function flush(list) {
  if (!GPU) return;
  try { for (const g of list) g?.getImageData?.(0, 0, 1, 1); flushMain?.getImageData(0, 0, 1, 1); } catch { /* ผ้าใบติดข้อมูลข้ามโดเมน — ข้าม */ }
}

/**
 * ปุ่มปิดทีละส่วน (เฉพาะ ?perf) — วัดแบบ "ลองปิดแล้วดู FPS ขึ้นเท่าไร"
 * Safari ส่งงานวาดไปทำที่อื่น ตัวจับเวลาในหน้าเห็นแค่เวลาสั่ง ไม่เห็นเวลาทาสีจริง → ต้องวัดด้วยการปิดทีละอย่าง
 * เปลี่ยนภาพเฉพาะระหว่างกดทดสอบ ไม่บันทึกค่า (รีโหลด = กลับปกติ) · ผู้เรียกอ่าน off.xxx แล้วข้ามส่วนนั้นเอง
 */
export const off = {};
const TOGGLES = [];
/**
 * ลงทะเบียนปุ่ม: id · ป้าย · fn(ปิดอยู่ไหม) เรียกตอนกด (เช่น ตั้งขนาดผ้าใบใหม่)
 * label เป็น [ป้ายตอนเปิด, ป้ายตอนปิด] ได้ — ปุ่มสลับสองแบบ (เช่น ภาพแคช ↔ วาดสด) เขียนชัดว่ากำลังใช้แบบไหน
 */
export function toggle(id, label, fn = null) { if (PERF) TOGGLES.push({ id, label, fn }); }

const acc = new Map();          // label → { self ms, calls } สะสมช่วงรายงาน
const stack = [];               // [label, t0, childMs]
let frames = 0, winT0 = 0, lastFrame = 0, gaps = [], frameMs = [], frameT0 = 0, info = '', rafN = 0;
let box = null, txt = null;

function slot(label) {
  let s = acc.get(label);
  if (!s) acc.set(label, (s = { self: 0, calls: 0 }));
  return s;
}
export function begin(label) {
  if (!PERF) return;
  flush([]);
  stack.push([label, now(), 0]);
}
export function end() {
  if (!PERF || !stack.length) return;
  flush([]);
  while (stack.length > 1 && stack[stack.length - 1][3]) endAt();   // ส่วนย่อยที่ค้าง (ฟังก์ชันออกกลางทาง) ปิดก่อน
  endAt();
}
function endAt() {
  const [label, t0, child] = stack.pop();
  const d = now() - t0;
  const s = slot(label);
  s.self += d - child;
  s.calls++;
  if (stack.length) stack[stack.length - 1][2] += d;
}
/**
 * ส่วนย่อยภายในส่วนที่กำลังจับเวลา (โหมด gpu เท่านั้น · ไม่ใช่โหมดนี้ = ไม่ทำอะไร) — เรียกต่อกันได้: ส่วนย่อยก่อนหน้าจบเอง
 * ctxs = ผ้าใบนอกจอที่ส่วนก่อนหน้าวาดลง (บังคับวาดให้เสร็จก่อนนับ ไม่งั้นงานไปโผล่ในส่วนที่เอาผ้าใบนั้นมาแปะ)
 * ต้องปิดด้วย phaseEnd() ก่อนออกจากฟังก์ชัน
 */
export function phase(label, ...ctxs) {
  if (!GPU) return;
  flush(ctxs);
  if (stack.length && stack[stack.length - 1][3]) endAt();
  stack.push([label, now(), 0, true]);
}
export function phaseEnd(...ctxs) {
  if (!GPU) return;
  flush(ctxs);
  if (stack.length && stack[stack.length - 1][3]) endAt();
}
/** ห่อฟังก์ชันให้จับเวลาเป็นชื่อ label — ไม่เปิด ?perf = คืนฟังก์ชันเดิมตัวเดียวกัน */
export function prof(label, fn) {
  if (!PERF) return fn;
  return function (...a) { begin(label); try { return fn.apply(this, a); } finally { end(); } };
}
/** ข้อมูลเพิ่มที่อยากโชว์ (เช่น ขนาดผ้าใบ เพดานเฟรม) */
export function setInfo(s) { if (PERF) info = s; }
/** เรียกทุกครั้งที่เบราว์เซอร์เรียกลูป (ก่อนตัวคุมเฟรม) — นับอัตราเฟรมดิบของเบราว์เซอร์ */
export function rafTick() { if (PERF) rafN++; }
/** ต้นเฟรมที่ผ่านตัวคุมเฟรมแล้ว (t = เวลาจาก requestAnimationFrame) */
export function frameStart(t) {
  if (!PERF) return;
  if (lastFrame) gaps.push(t - lastFrame);
  lastFrame = t;
  frameT0 = now();
  if (!winT0) winT0 = t;
}
/** ท้ายเฟรม — ทุก ~1 วิ อัปเดตกล่องตัวเลข */
export function frameEnd() {
  if (!PERF) return;
  frameMs.push(now() - frameT0);
  frames++;
  if (lastFrame - winT0 < 1000) return;
  paint();
  acc.clear(); gaps = []; frameMs = []; frames = 0; rafN = 0; winT0 = lastFrame;
}

function build() {
  box = document.createElement('div');
  box.id = 'perfHud';
  box.style.cssText = 'position:fixed;left:6px;top:6px;z-index:2147483647;padding:6px 8px;border-radius:8px;'
    + 'background:rgba(20,10,30,.66);color:#fff;font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;pointer-events:none;';
  // ปุ่มย่อ/ขยาย: กล่องตอนขยายทับวงจอยมือถือ (ผู้ใช้ 6 ธ.ค.) — ย่อแล้วเหลือแค่ FPS 3 บรรทัด ลากจอยได้
  fold = document.createElement('button');
  fold.type = 'button';
  fold.style.cssText = 'display:block;margin:0 0 4px;font:12px/1.2 system-ui,sans-serif;color:#fff;border:0;border-radius:6px;padding:5px 9px;background:#5a3d7a;pointer-events:auto;';
  for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup']) fold.addEventListener(ev, (e) => e.stopPropagation());
  fold.addEventListener('click', (e) => { e.stopPropagation(); folded = !folded; setFold(); });
  box.appendChild(fold);
  if (TOGGLES.length) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;pointer-events:auto;max-width:360px;';
    for (const T of TOGGLES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.cssText = 'font:12px/1.2 system-ui,sans-serif;color:#fff;border:0;border-radius:6px;padding:6px 8px;';
      const paintBtn = () => {
        const two = Array.isArray(T.label);
        b.textContent = two ? T.label[off[T.id] ? 1 : 0] : (off[T.id] ? '✕ ปิด ' : '✓ ') + T.label;
        b.style.background = two ? (off[T.id] ? '#8a6a2c' : '#2c6a8a') : off[T.id] ? '#c0396b' : '#3d7a5c';
      };
      paintBtn();
      // กดปุ่มทดสอบ = ไม่ให้ไปเดิน/กระโดดในฉาก
      for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup']) b.addEventListener(ev, (e) => e.stopPropagation());
      b.addEventListener('click', (e) => { e.stopPropagation(); off[T.id] = !off[T.id]; paintBtn(); T.fn?.(!!off[T.id]); });
      row.appendChild(b);
    }
    rowEl = row;
    box.appendChild(row);
  }
  // ปุ่มอยู่บน รายการตัวเลขอยู่ล่าง (ผู้ใช้ 6 ธ.ค.: รายการยาวทับจอย) — ตัวเลขไม่รับนิ้ว (pointer-events:none) นิ้วทะลุไปจอยได้แม้ขยายกล่องอยู่
  txt = document.createElement('pre');
  txt.style.cssText = 'margin:0;font:inherit;pointer-events:none;';
  box.appendChild(txt);
  document.body.appendChild(box);
  setFold();
}
let fold = null, rowEl = null, folded = false, lastL = null;
function setFold() {
  fold.textContent = folded ? '▸ ขยายกล่องวัด' : '▾ ย่อ (ลากจอยได้)';
  if (rowEl) rowEl.style.display = folded ? 'none' : 'flex';
  if (lastL) txt.textContent = (folded ? lastL.slice(0, 4) : lastL).join('\n');
}

const pct = (arr, p) => { if (!arr.length) return 0; const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
function paint() {
  if (!box) build();
  const span = Math.max(1, lastFrame - winT0);
  const fps = gaps.length ? 1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length) : 0;
  const avg = frameMs.reduce((a, b) => a + b, 0) / (frames || 1);
  const rows = [...acc.entries()].map(([k, s]) => [k, s.self / (frames || 1), s.calls / (frames || 1)]).sort((a, b) => b[1] - a[1]);
  const L = [
    GPU ? 'โหมดวัดเวลาทาสีจริง (ช้ากว่าปกติ — ดูสัดส่วน)' : '',
    `FPS ${fps.toFixed(1)}  (เบราว์เซอร์เรียกลูป ${(rafN * 1000 / span).toFixed(0)} ครั้ง/วิ)`,
    `ช่วงห่างเฟรม p95 ${pct(gaps, 0.95).toFixed(1)} ms`,
    `โค้ดต่อเฟรม เฉลี่ย ${avg.toFixed(2)} ms · p95 ${pct(frameMs, 0.95).toFixed(2)} · สูงสุด ${Math.max(0, ...frameMs).toFixed(1)}`,
    info,
    '── เวลาต่อเฟรม (ms) · ครั้งต่อเฟรม ──',
    ...rows.slice(0, 18).map(([k, ms, n]) => `${ms.toFixed(2).padStart(6)}  ${n.toFixed(1).padStart(4)}×  ${k}`),
  ].filter(Boolean);
  lastL = L;
  txt.textContent = (folded ? L.slice(0, 4) : L).join('\n');
}
