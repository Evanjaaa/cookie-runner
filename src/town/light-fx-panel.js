// src/town/light-fx-panel.js
// ─────────────────────────────────────────────────────────────
// แผงเทส: เครื่องพัฒนา + เว็บทดสอบ meowzing-test เท่านั้น (ผู้ใช้ 23 ธ.ค.) · ซ่อนได้ในตั้งค่า → สำหรับเทส (แยกเมือง/ปราสาท)
//   สลับเวลา + "เสกเงิน" เติมทอง/อัญมณีทดลอง — ล็อกอินอยู่ = ใช้เงินทดลอง ไม่แตะเงินจริง (wallet.js REAL)
//   ปุ่มตามกฎหน้าย่อย: วุ้นใส ไม่มีฐานเข้ม กดแล้วสว่างลดนิดเดียว · ปุ่มที่เลือก = ชมพู
// ─────────────────────────────────────────────────────────────
import { setForcedHour, forcedHour } from './castle-sky.js';

const CSS = `
.fxp { position: fixed; width: max-content; max-width: 94vw; left: 50%; top: calc(env(safe-area-inset-top, 0px) + max(48px, var(--ht, 0px) + var(--hs, 0px)) + 10px); transform: translateX(-50%); z-index: 6;   /* ใต้แถวปุ่มบนเสมอ (คอม/iPad ปุ่มสูงกว่ามือถือ เคยทับกัน) */
  display: flex; flex-direction: column; gap: 5px; padding: 7px 9px; border-radius: 16px;
  background: rgba(255,255,255,.55); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  box-shadow: 0 6px 18px -8px rgba(80,40,140,.45), inset 0 1px 1px rgba(255,255,255,.9); font-family: Mali, sans-serif; }
@media (min-aspect-ratio: 5/4) {
  body.scope .fxp, .fxp.at-plaza { left: max(14px, env(safe-area-inset-left)); top: 50%; transform: translateY(-50%); padding: 9px; }
  body.scope .fxp-row, .fxp.at-plaza .fxp-row { flex-direction: column; align-items: stretch; text-align: center; gap: 7px; }
}
.fxp.off, body.photo .fxp { display: none; }   /* โหมดถ่ายรูป = จอโล่ง */
body.fxp-two:has(.fxp:not(.off)) .cafe-bar { margin-top: calc(104px + max(0px, var(--ht, 0px) + var(--hs, 0px) - 48px)); }   /* มีแถวเสกเงิน = แถบโต๊ะอาหารลงมาต่ำกว่าแผงเทส */
@media (max-width: 1150px) { body.fxp-on .online { margin-top: calc(66px + max(0px, var(--ht, 0px) + var(--hs, 0px) - 70px)); } }   /* จอแคบ: กล่องแชตหลบลงใต้แผงเทส */
.fxp-row { display: flex; align-items: center; gap: 4px; white-space: nowrap; }
.fxp-row > b { min-width: 3.4em; color: #6B4FA0; font-size: 12px; font-weight: 700; }
.fxp button { border: 1px solid rgba(255,255,255,.85); border-radius: 999px; padding: 4px 10px; cursor: pointer;
  background: linear-gradient(180deg, rgba(240,232,255,.95), rgba(214,196,244,.9)); color: #5E3A8F; font: 700 12px Mali, sans-serif;
  box-shadow: inset 0 1px 2px rgba(255,255,255,.9), 0 3px 8px -5px rgba(90,50,150,.5); touch-action: manipulation; }
.fxp button.gold { background: linear-gradient(180deg, #FFF1BC, #FFCF5E); color: #7A4A00; }
.fxp button.gem1 { background: linear-gradient(180deg, #FFE6F3, #FFB9DC); color: #A81F66; }
.fxp button:active { filter: brightness(.93); }
.fxp button.on { background: radial-gradient(circle at 35% 25%, rgba(255,255,255,.55), rgba(255,160,200,.92) 45%, rgba(236,110,165,.97)); color: #FFFFFF; text-shadow: 0 1px 2px rgba(160,40,100,.45); }
@media (max-width: 430px) { .fxp-row > b { display:none; } .fxp button { padding:3px 5px; font-size:10px; } }
@media (max-height: 520px) { .fxp { top: calc(env(safe-area-inset-top, 0px) + 46px); padding: 5px 7px; } .fxp button { padding: 3px 8px; font-size: 11px; } .fxp-row > b { font-size: 11px; } }
`;
const CASH = [[1000, 0, '+1,000 ทอง'], [10000, 0, '+10,000 ทอง'], [0, 100, '+100 อัญมณี'], [0, 1000, '+1,000 อัญมณี']];
const TIMES = [[null, 'ตามจริง'], [6.6, 'เช้า'], [11, 'กลางวัน'], [17.6, 'แดดเย็น'], [21, 'กลางคืน']];

const BAR_KEY = 'meowTown.testBar';
const bar = (() => { try { return { town: true, castle: true, ...JSON.parse(localStorage.getItem(BAR_KEY) || '{}') }; } catch { return { town: true, castle: true }; } })();
/** ที่ = 'town' (เมือง/บ้าน) | 'castle' — โชว์แถบเทสไหม */
export const testBar = (at) => bar[at] !== false;
export function setTestBar(at, on) { bar[at] = !!on; try { localStorage.setItem(BAR_KEY, JSON.stringify(bar)); } catch { /* รอบนี้ยังใช้ได้ */ } }

/** hooks.visible() is true only for scenes that use the shared clock. */
export function mountLightPanel(hooks) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const box = document.createElement('div');
  box.className = 'fxp off';
  box.setAttribute('aria-label', 'ทดลองเอฟเฟกต์แสง');
  const row = (title, list, cur, set) => {
    const r = document.createElement('div');
    r.className = 'fxp-row';
    const b = document.createElement('b'); b.textContent = title; r.append(b);
    const btns = list.map(([v, label]) => {
      const x = document.createElement('button');
      x.type = 'button'; x.textContent = label;
      x.addEventListener('click', (e) => { e.stopPropagation(); set(v); paint(); });
      x.addEventListener('pointerdown', (e) => e.stopPropagation());
      r.append(x);
      return [v, x];
    });
    return { r, paint: () => { for (const [v, x] of btns) x.classList.toggle('on', v === cur()); } };
  };
  // ระดับแสงย้ายไปหน้าตั้งค่าแล้ว (ผู้ใช้ 16 พ.ย.) — แผงนี้เหลือแค่สลับเวลาไว้เทส
  const b = row('เวลา', TIMES, forcedHour, setForcedHour);
  // เทียบแสงเงาแบบใหม่/เดิม (ผู้ใช้ 22 ธ.ค.) — ปราสาทสามชั้น (sun-light.js · room-light.js) กับเมือง (town-sun.js · 31 ธ.ค.) จำแยกกัน · hooks.sun() = { on, set } ของฉากที่อยู่
  const s = row('แสงเงา', [[true, 'ใหม่'], [false, 'เดิม']], () => hooks.sun?.()?.on, (v) => hooks.sun?.()?.set(v));
  // แม่น้ำหน้าเมือง (river/dream.js · ผู้ใช้ 31 ธ.ค.)
  const w = row('แม่น้ำ', [[true, 'ใหม่'], [false, 'เดิม']], () => hooks.river?.()?.on, (v) => hooks.river?.()?.set(v));
  // เสกเงินทดลอง (hooks.money = { ok(), add(ทอง, อัญมณี) })
  const cash = row('เสกเงิน', CASH.map((v) => [v, v[2]]), () => null, ([g, j]) => hooks.money?.add(g, j));
  cash.r.querySelectorAll('button').forEach((x, i) => x.classList.add(CASH[i][0] ? 'gold' : 'gem1'));
  // ล็อกอินแล้วเสกเงิน = เงินทดลอง → มีปุ่มกลับไปใช้เงินจริง
  const real = document.createElement('button');
  real.type = 'button'; real.textContent = 'กลับเงินจริง';
  real.addEventListener('click', (e) => { e.stopPropagation(); hooks.money?.real(); paint(); });
  real.addEventListener('pointerdown', (e) => e.stopPropagation());
  cash.r.append(real);
  s.r.append(w.r); w.r.style.marginLeft = '8px';   // แถวเดียวกับแสงเงา: แผงไม่สูงขึ้นบังจอมือถือ
  box.append(b.r, s.r, cash.r);
  document.body.appendChild(box);
  function paint() { b.paint(); s.paint(); s.r.style.display = hooks.sun?.() ? '' : 'none'; w.paint(); w.r.style.display = hooks.river?.() ? '' : 'none'; const m = !!hooks.money?.ok(); cash.r.style.display = m ? '' : 'none'; const t = !!hooks.money?.trial(); real.style.display = t ? '' : 'none'; const cap = t ? 'เงินทดลอง' : 'เสกเงิน'; if (cash.r.firstChild.textContent !== cap) cash.r.firstChild.textContent = cap; const on = !box.matches('.off, .at-plaza'); document.body.classList.toggle('fxp-two', m && on); document.body.classList.toggle('fxp-on', on); }
  paint();
  const sync = () => { box.classList.toggle('off', !hooks.visible()); box.classList.toggle('at-plaza', !!hooks.atPlaza?.()); paint(); };
  setInterval(sync, 300);
  sync();
}
