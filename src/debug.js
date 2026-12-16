// src/debug.js
// ─────────────────────────────────────────────────────────────
// แผงปุ่มทดสอบ — ของชั่วคราว ไม่ใช่ส่วนหนึ่งของเกม
//
// วิธีลบทิ้งตอนไม่ต้องใช้แล้ว ทำแค่ 2 อย่าง ไม่มีอะไรพังตามมา:
//   1. ลบไฟล์นี้
//   2. ลบสองบรรทัดใน main.js — บรรทัด import กับบรรทัด setupDebug(game)
//
// ตั้งใจไม่แตะ index.html และ style.css เลยแม้แต่บรรทัดเดียว
// แผงนี้สร้าง DOM กับสไตล์ของตัวเองทั้งหมดตอนรัน ลบไฟล์ = หายเกลี้ยง
//
// ปุ่มทั้งสองไม่ได้เขียนตรรกะซ้ำ แต่ไปกดสวิตช์ตัวเดียวกับที่เกมใช้จริง
// ผลที่เห็นจึงตรงกับตอนเล่นจริงเป๊ะ ไม่ใช่ทางลัดที่ทำงานคนละทาง
// ─────────────────────────────────────────────────────────────
import { AVATARS, avatarRid } from './avatars.js';
import { BELLY, LIVES } from './config.js';
import { EVENTS } from './run-extras.js';
import { STATE } from './game.js';
import { STAGES } from './stages.js';
import { Level } from './level.js';
import { addGems, getGems } from './vault.js';
import { addGold, getGold, addTickets, addTokens, MACHINES, grantReward } from './gacha.js';
import { resetOwnedOutfits, grantOutfit, OUTFITS } from './outfits.js';
import { unlockAllSkills, clearTestSkills } from './skills.js';
import { xpAtLevel, xpToNext, levelFromXp, LEVEL_CAP } from './progress.js';
import { resetClaims } from './level-rewards.js';
import { loadXp, saveXp } from './storage.js';
import {
  debugAge, debugExp, debugAdopt, debugClearCats, roomCats, debugGrantGrown,
} from './cats.js';

// false = โผล่เฉพาะตอนรัน dev server ส่วนเว็บที่ deploy จริงจะไม่มี
// และ Vite ตัดโค้ดทั้งก้อนทิ้งตอน build ผู้เล่นจึงงัดมาใช้ไม่ได้เลย
// เปลี่ยนเป็น true ถ้าอยากเทสบนเว็บที่ deploy ด้วย
const SHOW_ON_LIVE = false;

// ── ปุ่มเทสบนเว็บทดสอบ ทุกไอดี (ผู้ใช้ 17 ธ.ค. 2026 · ชั่วคราว) ──
// เทสเสร็จแล้วปิด: เปลี่ยน true → false บรรทัดเดียว แล้ว deploy:test ใหม่ = หายทุกไอดีพร้อมกัน (ปุ่มอยู่ที่โค้ดของเว็บ ไม่ได้ติดไปกับบัญชี)
// ผูกกับชื่อเว็บ meowzing-test ตรงตัวเท่านั้น: เว็บจริง / ลิงก์ deploy รอบเก่า ๆ ของ Vercel ไม่ขึ้น แม้กด Promote เวอร์ชันนี้ขึ้นเว็บจริง
// ⚠ เว็บทดสอบใช้ฐานข้อมูลเดียวกับเกมจริง — ของที่เสก (เพชร ทอง สกิน เลเวล) เข้าบัญชีจริงของไอดีนั้น
const TEST_SITE_PANEL = true;
const ON_TEST_SITE = TEST_SITE_PANEL && location.hostname === 'meowzing-test.vercel.app';

// จำว่าพับอยู่หรือกางอยู่ ข้ามการรีเฟรช
// เวลาไล่แก้หน้าตาเวอร์ชันมือถือต้องรีโหลดบ่อยมาก ถ้าไม่จำไว้
// จะต้องมากดพับใหม่ทุกรอบซึ่งน่ารำคาญกว่าตัวแผงที่บังจออีก
const OPEN_KEY = 'cookie-runner:dbg-open';

const CSS = `
.dbg {
  position: fixed;
  left: 6px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 99;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  font-family: "IBM Plex Sans Thai", system-ui, sans-serif;
}

/* แท็บพับ/กาง — กลมเล็ก กดง่ายด้วยนิ้วโป้ง ตอนพับเหลือแค่ตัวนี้ตัวเดียว */
.dbg-toggle {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px dashed rgba(255,243,226,.4);
  background: rgba(27,15,43,.8);
  color: #FFF3E2;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
}
.dbg-toggle:active { background: rgba(78,205,196,.3); }

.dbg-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  /* ปุ่มเยอะขึ้นเรื่อย ๆ — ห้ามสูงเกินจอ ไม่งั้นแผงที่จัดกึ่งกลางแนวตั้งไว้
     จะล้นทั้งหัวและท้าย ปุ่มล่างสุดหลุดจอกดไม่ได้ (เจอจริงบนมือถือแนวนอน)
     เกินเมื่อไหร่ก็เลื่อนในแผงเอง */
  max-height: calc(100dvh - 56px);
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
}
.dbg-body::-webkit-scrollbar { display: none; }
/* จอเตี้ย (มือถือแนวนอน): เรียงสองคอลัมน์ ปุ่มเล็กลง — สูงเหลือครึ่งเดียว เห็นครบทุกปุ่ม */
@media (max-height: 560px) {
  .dbg-body {
    display: grid;
    grid-template-columns: repeat(2, auto);
    align-items: stretch;
    gap: 4px;
  }
  .dbg-tag { grid-column: 1 / -1; }
  .dbg-body button { padding: 5px 9px; font-size: 11px; text-align: left; }
}
.dbg-tag {
  font-size: 8px;
  letter-spacing: .16em;
  color: rgba(255,243,226,.42);
  padding-left: 4px;
}
.dbg-body button {
  padding: 8px 12px;
  border-radius: 10px;
  /* เส้นประบอกกลาย ๆ ว่าไม่ใช่ UI จริงของเกม */
  border: 1px dashed rgba(255,243,226,.38);
  background: rgba(27,15,43,.8);
  color: #FFF3E2;
  font-family: inherit;
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  white-space: nowrap;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
  transition: background .1s ease, border-color .1s ease;
}
.dbg-body button:active { background: rgba(78,205,196,.3); }

/* ปุ่มทดสอบเลเวลบนหน้ารางวัลเลเวล (มุมขวาล่าง ไม่ทับปุ่มกลับไปหาน้องตรงกลาง) */
.dbg-lv { position: absolute; right: max(10px, env(safe-area-inset-right, 0px)); bottom: max(10px, env(safe-area-inset-bottom, 0px)); z-index: 6; display: flex; gap: 6px; }
#stage .panel .dbg-lv button {
  all: unset; box-sizing: border-box; padding: 3px 12px; border-radius: 99px; border: 1px dashed rgba(255,240,252,.75); cursor: pointer; white-space: nowrap;
  background: rgba(74,36,104,.72); color: #FFF3FB; font: 600 12px/1.7 "Mali", "IBM Plex Sans Thai", sans-serif; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
}
#stage .panel .dbg-lv button:active { filter: brightness(.93); }
#stage .panel .dbg-lv button.no { border-color: #FF5C6E; color: #FF9BA6; }
.dbg-body button.no { border-color: #FF5C6E; color: #FF9BA6; }

/* ป้ายบอกผล — z-index สูงกว่าทุกอย่างในเกม เพราะจุดประสงค์เดียวคือ
   "ต้องเห็นแน่ ๆ" ไม่ว่ากำลังเปิดหน้าไหนค้างอยู่ */
.dbg-toast {
  position: fixed;
  left: 50%;
  top: 14%;
  transform: translateX(-50%);
  z-index: 9999;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid rgba(255,143,176,.65);
  background: rgba(27,15,43,.94);
  color: #FFE3EF;
  font-family: "IBM Plex Sans Thai", system-ui, sans-serif;
  font-size: 15px;
  white-space: nowrap;
  pointer-events: none;
  box-shadow: 0 6px 22px rgba(0,0,0,.45);

  /* ตั้งใจไม่ใส่แอนิเมชันค่อย ๆ จาง — งานเดียวของป้ายนี้คือ "ต้องเห็นแน่ ๆ"
     เคยใส่ @keyframes ที่เริ่มจาก opacity 0 แล้วเจอว่าถ้าแอนิเมชันไม่เดิน
     (แท็บอยู่หลัง เครื่องไม่วาดภาพ) ป้ายจะค้างที่เฟรมแรกคือ opacity 0
     และค่าจากแอนิเมชันชนะค่าปกติที่เขียนไว้ตรงนี้ด้วย ใส่ opacity: 1 ก็ไม่ช่วย
     ผลคือป้ายอยู่ครบทุกอย่างในหน้าเว็บแต่มองไม่เห็นเลย ซึ่งแย่กว่าไม่มีป้าย
     เพราะทำให้เข้าใจผิดว่าเสกไม่ติด แลกความสวยกับความแน่นอนไม่คุ้ม */
  opacity: 1;
}
`;

/** กะพริบแดงสั้น ๆ บอกว่ากดตอนนี้ยังไม่ได้ */
function reject(btn) {
  btn.classList.add('no');
  setTimeout(() => btn.classList.remove('no'), 280);
}

const GEM_GOAL = 999999;

/**
 * ป้ายบอกผลกลางจอ — ของแผงทดสอบเอง ไม่ใช้ระบบข้อความของเกม
 *
 * มีไว้เพราะแถบเพชรโผล่แค่ตอนอยู่หน้าแรก (ดู .hud-top ใน style.css)
 * ถ้าเสกตอนอยู่หน้าอื่นจะไม่เห็นอะไรขยับเลย แล้วแยกไม่ออกว่า
 * "เสกไม่ติด" หรือ "เสกติดแล้วแต่มองไม่เห็นตัวเลข" ซึ่งคนละเรื่องกัน
 */
function toast(text) {
  const el = document.createElement('div');
  el.className = 'dbg-toast';
  el.textContent = text;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/**
 * เสกเพชรให้ครบ GEM_GOAL พอดี ไม่ใช่บวกเพิ่มทุกครั้งที่เรียก
 * คืน false ถ้ามีครบอยู่แล้ว เพื่อให้ปุ่มกะพริบแดงบอกว่าไม่ต้องกดซ้ำ
 */
function fillGems(hooks) {
  const need = GEM_GOAL - getGems();
  if (need <= 0) {
    toast('💎 มีครบ ' + getGems().toLocaleString('en-US') + ' อยู่แล้ว');
    return false;
  }
  addGems(need);
  hooks.refreshCurrency?.();
  toast('💎 เสกเพชรแล้ว ' + getGems().toLocaleString('en-US'));
  return true;
}

/** เสกทองให้ครบ GOLD_GOAL พอดี — ท่าเดียวกับ fillGems (ทองผ่าน addGold ของ gacha.js เท่านั้น) */
const GOLD_GOAL = 999999;
function fillGold(hooks) {
  const need = GOLD_GOAL - getGold();
  if (need <= 0) {
    toast('🪙 มีครบ ' + getGold().toLocaleString('en-US') + ' อยู่แล้ว');
    return false;
  }
  addGold(need);
  hooks.refreshCurrency?.();
  toast('🪙 เสกทองแล้ว ' + getGold().toLocaleString('en-US'));
  return true;
}

/**
 * @param game  ตัวเกม
 * @param hooks { refreshCurrency } — ให้ main.js ส่งฟังก์ชันวาดแถบทอง/เพชรใหม่มา
 *              ไม่ใช้ก็ได้ ปุ่มยังทำงาน แค่ตัวเลขบนจอจะรอรอบวาดถัดไป
 */
/**
 * ไอดีผู้ทดสอบ — รหัสแมวน้อย (รหัสเพื่อน) ที่ได้แผงนี้บนเว็บจริงด้วย
 * คนอื่นทุกคนบนเว็บจริงไม่เห็นแผงนี้เหมือนเดิม (main.js เช็ครหัสหลังเข้าสู่ระบบแล้วเรียก setupDebug ด้วย force)
 */
export const TESTER_CODES = ['8QQMVX2X', 'ZRTKTQD8'];   // ZRTKTQD8 เพิ่ม 25 ต.ค. 2026 (ผู้ใช้สั่ง)

let mounted = false;

export function setupDebug(game, hooks = {}, { force = false } = {}) {
  if (!force && !SHOW_ON_LIVE && !ON_TEST_SITE && !import.meta.env.DEV) return;
  // เรียกซ้ำได้ (เช่น dev + ไอดีผู้ทดสอบพร้อมกัน) แต่สร้างแผงครั้งเดียว
  if (mounted) return;
  mounted = true;

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  // ── ทางลัดผ่าน URL: เปิด ?gems ก็ได้เพชรเลย ──
  // มีทางนี้เพราะปุ่มในแผงต้องกดถูกที่ ซึ่งบนมือถือแผงพับอยู่และปุ่มเล็กมาก
  // ส่วนลิงก์แค่เปิดก็จบ ใช้ได้ทุกเครื่องโดยไม่ต้องหาปุ่ม
  //
  // ต้องอยู่หลังใส่ CSS เสมอ — toast() ใช้คลาสในนั้น ถ้าเรียกก่อนจะได้
  // ป้ายเปล่า ๆ ไม่มีสไตล์ กลืนไปกับพื้นหลังจนนึกว่าไม่ทำงาน
  //
  // ลบ ?gems ออกจากแถบที่อยู่หลังทำงานเสร็จ ไม่งั้นกดรีเฟรชทีก็เสกซ้ำทุกที
  // จนแยกไม่ออกว่าตัวเลขที่เห็นมาจากการเล่นจริงหรือมาจากทางลัด
  if (new URLSearchParams(location.search).has('gems')) {
    fillGems(hooks);
    const clean = new URL(location.href);
    clean.searchParams.delete('gems');
    history.replaceState(null, '', clean);
  }

  const box = document.createElement('div');
  box.className = 'dbg';

  // ── แท็บพับ/กาง ──
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'dbg-toggle';
  box.appendChild(toggle);

  const body = document.createElement('div');
  body.className = 'dbg-body';
  box.appendChild(body);

  // ตั้งต้นเป็น "พับไว้" — ตอนกางอยู่มันทับปุ่มเมนูในล็อบบี้ (แมวน้อย) จนกดไม่ได้
  // ซึ่งเป็นปัญหาจริงเวลาไล่เทสหน้าล็อบบี้ ไม่ใช่แค่บังตา
  // อยากกางค้างไว้ก็กดครั้งเดียว มันจำให้ข้ามการรีเฟรชอยู่แล้ว
  let open = false;
  try {
    open = localStorage.getItem(OPEN_KEY) === '1';
  } catch {
    /* อ่านไม่ได้ก็ถือว่าพับไว้ */
  }

  function paint() {
    // ตอนกาง ปล่อยให้ CSS ตัดสินว่าเป็น flex (จอสูง) หรือ grid สองคอลัมน์ (จอเตี้ย)
    body.style.display = open ? '' : 'none';
    toggle.textContent = open ? '✕' : '🐞';
    toggle.setAttribute('aria-label', open ? 'ซ่อนปุ่มทดสอบ' : 'แสดงปุ่มทดสอบ');
  }

  toggle.addEventListener('click', () => {
    open = !open;
    try {
      localStorage.setItem(OPEN_KEY, open ? '1' : '0');
    } catch {
      /* เซฟไม่ได้ก็แค่ไม่จำ ไม่ใช่เหตุให้พับไม่ได้ */
    }
    paint();
  });

  const tag = document.createElement('span');
  tag.className = 'dbg-tag';
  tag.textContent = 'TEST';
  body.appendChild(tag);

  const add = (label, run, into = body) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      if (!run()) reject(b);
    });
    into.appendChild(b);
  };

  // ── ความสามารถประจำตัว ──
  // ดันหลอดชาร์จให้เต็มแทนการตั้ง skill เอง เกมจะได้ยิงเข้าช่วงออกฤทธิ์
  // ผ่านทางเดิมของมันเองทุกขั้น ทั้งเสียง เพลง และการรีเซ็ตตัวนับเม็ดที่โปรย
  // เกมเพลย์ใหม่ (25 ต.ค. 2026): เกจพุงอิ่มเต็มทันที แล้วกดปุ่มสกิลเอง
  add('⚡ เกจพุงอิ่มเต็ม', () => {
    if (game.state !== STATE.RUN || game.bonus > 0 || game.skillOn) return false;
    game.belly = BELLY.full;
    toast('⚡ เกจเต็มแล้ว — กดปุ่มสกิลได้เลย');
    return true;
  });
  // ── เกมเพลย์ใหม่: ของระหว่างวิ่ง (run-extras.js) ──
  const running = () => game.state === STATE.RUN && game.bonus <= 0;
  // อันตราย (หมา/ฝน/กลางคืน) = ขึ้นป้ายเตือน + เสียงหวอ 3 วิก่อนเหมือนในเกมจริง
  const startEvent = (id) => {
    if (!running() || !EVENTS.list[id]) return false;
    game.extras.startEvent(game, id);
    return true;
  };
  add('🐕 เหตุการณ์: หมาไล่', () => startEvent('dog'));
  add('🌧 เหตุการณ์: ฝนตก', () => startEvent('rain'));
  add('🛍 เหตุการณ์: ตลาดนัด', () => startEvent('market'));
  add('🌙 เหตุการณ์: กลางคืน', () => startEvent('night'));
  add('⏹ จบเหตุการณ์', () => {
    const x = game.extras;
    if (x.warn) { x.warn = null; return true; }
    if (!x.ev) return false;
    x.ev.t = x.ev.dur - 1;
    return true;
  });
  add('🔴 จุดเลเซอร์แดงโผล่', () => {
    if (!running() || game.extras.laser) return false;
    game.extras.ev = null;
    game.extras.laserAt = game.extras.t;
    return true;
  });
  add('🐟 ปลาทองโผล่', () => {
    if (!running() || game.extras.fish) return false;
    game.extras.fishAt = game.extras.t;
    return true;
  });
  add('🎯 ภารกิจสำเร็จทันที', () => {
    const m = game.extras.mission;
    if (!running() || !m) return false;
    m.n = m.goal;
    if (m.kind === 'nohit') game.extras.noHit = m.goal;
    if (m.kind === 'combo') game.combo = Math.max(game.combo, m.goal);
    return true;
  });
  add('💔 หัวใจเหลือ 1', () => {
    if (!running()) return false;
    game.lives = 1;
    return true;
  });
  add('💖 หัวใจคืน 1 (ดูแอนิเมชัน)', () => {
    if (!running()) return false;
    if (game.lives >= LIVES.max) game.lives = LIVES.max - 1;
    return game.gainLife({ x: 300, y: 200, world: false });
  });
  add('❤️ หัวใจเต็ม', () => {
    if (!running()) return false;
    game.lives = LIVES.max;
    return true;
  });
  add('🔥 คอมโบ +40', () => {
    if (!running()) return false;
    game.combo += 40;
    game.comboBest = Math.max(game.comboBest, game.combo);
    return true;
  });

  // ── โบนัสตัวอักษร SPEEDCAT ──
  // เรียกจุดเริ่มตัวจริง ไม่ใช่แค่ยัดตัวอักษรให้ครบ เพราะการนับครบ
  // เกิดในลูปเก็บของ ซึ่งจะไม่ทำงานถ้าไม่มีตัวอักษรอยู่บนจอพอดี
  add('⭐ เข้าโบนัสทันที', () => {
    if (game.state !== STATE.RUN || game.bonus > 0) return false;
    game.startBonus();
    return true;
  });

  // ── ข้ามไปฉากถัดไป ──
  // ดันนาฬิกาให้ถึงเส้นเปลี่ยนฉากแทนการสลับฉากเอง เกมจะได้เดินผ่านทางเดิม
  // ของมันทุกขั้น (ปล่อยขวดพลัง เปลี่ยนลำดับท่อน ไล่สี) ผลที่เห็นจึงตรงกับ
  // ตอนวิ่งครบนาทีจริงเป๊ะ ไม่ใช่ทางลัดที่ทำงานคนละทาง
  //
  // มีปุ่มนี้เพราะไม่งั้นต้องนั่งวิ่งจริงนาทีละฉาก กว่าจะเห็นฉากที่หกคือหกนาที
  add('⏭ ข้ามฉาก', () => {
    if (game.state !== STATE.RUN || game.bonus > 0) return false;
    if (game.nextScene || game.gate) return false;   // กำลังเปลี่ยนฉากอยู่ กดซ้ำจะเปลี่ยนซ้อนกัน
    game.nextSceneAt = game.tick;
    return true;
  });

  // ── ทดสอบทางเข้าด่าน ──
  // ทางเข้าของด่านไหน อยู่ "ท้ายฉากที่มาก่อนด่านนั้น" เสมอ (หิมะ → ประตูร้านขนม → ครัวกลางคืน,
  // ครัวกลางคืน → พุ่มดอกไม้ → สวนกลางวัน) ปุ่มจึงพาไปอยู่ในฉากก่อนหน้าจริงก่อน
  // แล้วดันนาฬิกาเหมือนปุ่มข้ามฉาก เกมเดินทางจริงของมันทุกขั้น ไม่ใช่ทางลัด
  // (ถ้าไม่ย้ายฉากก่อน จะได้ภาพแปลก ๆ อย่างวิ่งออกจากครัวแล้วเข้าประตูครัวอีกรอบ)
  for (const [targetId, icon] of [['night', '🚪'], ['garden', '🌸'], ['cavern', '💎'], ['beach', '🌅'], ['space', '🚀'], ['snow', '❄️']]) {
    const target = STAGES.find((s) => s.id === targetId);
    add(`${icon} ทางเข้า${target.name}`, () => {
      if (game.state !== STATE.RUN || game.bonus > 0 || game.nextScene || game.gate) return false;
      const n = STAGES.length;
      const start = STAGES.findIndex((s) => s.id === game.stage.id);
      const ti = STAGES.indexOf(target);
      const prev = STAGES[(ti - 1 + n) % n];
      // ย้ายไปอยู่ในฉากก่อนหน้าทันที (จานสี/ของประกอบ/ท่อนที่จะปูต่อจากนี้)
      game.scene = prev;
      game.pal = prev.palette;
      game.level.switchRoute(Level.routeFor(prev), prev.theme, Level.loops(prev));
      game.syncMusic();
      // ฉากถัดไป = ด่านเป้าหมาย
      game.sceneIndex = (((ti - start - 1) % n) + n) % n;
      game.nextSceneAt = game.tick;
      return true;
    });
  }

  // ── เพชรชมพู ──
  add('💎 เพชร 999,999', () => fillGems(hooks));
  add('🪙 ทอง 999,999', () => fillGold(hooks));
  // ── ตู้กาช่าแยกตู้ (8 ธ.ค. 2026) — ลองระบบตั๋ว/แลกโทเคนก่อนมีกิจกรรมแจกจริง ──
  add('🎟️ ตั๋วกาช่า +5 ทุกตู้', () => {
    for (const m of MACHINES) addTickets(m.id, 5);
    hooks.refreshCurrency?.();
    toast('🎟️ ได้ตั๋วตู้ละ 5 ใบแล้ว');
    return true;
  });
  // เสกสกินทุกตัว (ผู้ใช้ 11 ธ.ค. 2026): ได้ทุกชุดที่เปิดอยู่ในเกม รวมชุดฟรี (สไบไทย/โจงกระเบน) — ชุดที่ซ่อนอยู่ไม่ให้
  add('👗 เสกสกินทุกตัว', () => {
    let n = 0;
    for (const o of OUTFITS) if (o.rarity && grantOutfit(o.id)) n++;
    hooks.refreshOutfits?.();
    toast(n ? `👗 ได้สกินเพิ่ม ${n} ชุด — ครบทุกตัวแล้ว` : '👗 มีสกินครบทุกตัวอยู่แล้ว');
    return true;
  });
  // รีเซ็ตสกิน (ผู้ใช้ 8 ธ.ค. 2026): ไม่มีชุดสักชุด — ไว้ลองสุ่ม/แลกโทเคนใหม่ตั้งแต่ต้น · ถามก่อน (ล้างแล้วคืนไม่ได้)
  add('🧥 รีเซ็ตสกิน (ไม่มีสักชุด)', () => {
    if (!window.confirm('ล้างสกินที่มีทั้งหมด? (ถอดชุดที่ใส่อยู่ด้วย ย้อนกลับไม่ได้)')) return false;
    resetOwnedOutfits();
    hooks.refreshOutfits?.();
    toast('🧥 ล้างสกินทั้งหมดแล้ว');
    return true;
  });
  add('🖼️ กรอบ + พื้นหลังโปรไฟล์ครบ 4 แบบ', () => {
    for (const m of MACHINES) { grantReward(m.id + ':frame'); grantReward(m.id + ':bg'); }
    toast('🖼️ ได้กรอบและพื้นหลังโปรไฟล์ครบแล้ว — เลือกใส่ที่หน้าโปรไฟล์');
    return true;
  });
  add('🖼️ รูปโปรไฟล์ครบทุกรูป (รูปตัวอย่าง)', () => {
    for (const a of AVATARS) grantReward(avatarRid(a.id));
    toast('🖼️ ได้รูปโปรไฟล์ครบแล้ว — แตะรูปหน้าในหน้าโปรไฟล์ (ตอนกดแก้ไข) เพื่อเปลี่ยน');
    return true;
  });
  add('🎀 โทเคน +30 ทุกตู้', () => {
    for (const m of MACHINES) addTokens(m.id, 30);
    hooks.refreshCurrency?.();
    toast('🎀 ได้โทเคนตู้ละ 30 อันแล้ว');
    return true;
  });

  // ── น้องแมวจากกล่อง (cats.js) ──
  // ปุ่ม "📦 รอบหน้าเจอกล่อง" ถอดแล้ว (1 ธ.ค. 2026) — โหมดวิ่งไม่รู้จบไม่มีกล่องน้องแมวแล้ว (เจอน้องได้เฉพาะโหมดบอส)
  // เสกลูกแมวลายเส้นใหม่ (ผู้ใช้ 14 พ.ย. 2026): สุ่มสีที่วาดน้องจิบิไว้แล้ว · ไปดูที่บ้านลูกเหมียว (ห้องเลี้ยงแมวใหม่)
  add('🐱 เสกลูกแมวลายเส้นใหม่', () => {
    const NEW = ['pearl', 'calico', 'siamese', 'konja', 'wilat', 'supha', 'korat', 'salid', 'tortie', 'cow', 'manee', 'somsa', 'suea'];
    const c = debugAdopt({ breed: NEW[Math.floor(Math.random() * NEW.length)], chibi: true });
    if (!c) { toast('🐱 บ้านเต็มแล้ว (ห้อง 3 + กล่องรอ 1)'); return false; }
    hooks.refreshCats?.();
    toast('🐱 ได้ลูกแมวลายเส้นใหม่แล้ว — ไปดูที่บ้านลูกเหมียว');
    return true;
  });
  // แมวแบบใหม่สิบตัว (ไข่มุก · ขนมชั้น · วิเชียรมาศ · โกนจา · วิลาศ · ศุภลักษณ์ · โคราช · ลายสลิด · สีเปรอะ · ลายวัว) โตเต็มวัย — เลือกลงวิ่งได้ที่คลังน้อง
  add('✨ เสกแมวใหม่ 13 ตัว', () => {
    for (const [b, sx] of [['pearl', 'f'], ['calico', 'f'], ['siamese', 'm'], ['konja', 'f'], ['wilat', 'f'], ['supha', 'm'], ['korat', 'm'], ['salid', 'f'], ['tortie', 'm'], ['cow', 'f'], ['manee', 'm'], ['somsa', 'm'], ['suea', 'm']]) debugGrantGrown(b, sx);
    hooks.refreshCats?.();
    toast('✨ ได้ ไข่มุก · ขนมชั้น · วิเชียรมาศ · โกนจา · วิลาศ · ศุภลักษณ์ · โคราช · ลายสลิด · สีเปรอะ · ลายวัว · ขาวมณี · ส้มซ่า · เสือน้อย (โตแล้ว) — ไปเลือกที่คลังน้อง > น้องแมว');
    return true;
  });
  // น้องจิบิส้ม (ทดสอบ 14 พ.ย. — ผู้ใช้สั่ง): น้องส้มตัวหลักแบบเด็ก วาดด้วย render/chibi.js · โตแล้ว (เลือกขึ้นหน้าแรกได้ที่คลังน้อง)
  add('🍼 แอดน้องจิบิส้ม', () => {
    debugGrantGrown('orange', 'm', { chibi: true, name: 'จิบิส้ม' });
    hooks.refreshCats?.();
    toast('🍼 ได้น้องจิบิส้มแล้ว — ไปเลือกให้อยู่หน้าแรกที่คลังน้อง > น้องแมว');
    return true;
  });
  add('⏩ เวลาผ่านไป 6 ชม.', () => {
    debugAge(6);
    hooks.refreshCats?.();
    toast('⏩ น้องทุกตัวหิว/ง่วงขึ้นเหมือนผ่านไป 6 ชั่วโมง (เพดาน EXP วันนี้รีเซ็ตด้วย)');
    return true;
  });
  add('⬆️ น้องในห้อง +200 EXP', () => {
    const list = roomCats();
    if (!list.length) { toast('⬆️ ยังไม่มีน้องในห้อง'); return false; }
    for (const c of list) debugExp(c.id, 200);
    hooks.refreshCats?.();
    toast('⬆️ +200 EXP ทุกตัวในห้อง — ถึง Lv5 แล้วเปิดบ้านน้องเพื่อฉลอง');
    return true;
  });
  // ── น้องในห้องเล่นด้วยกัน ── วงเล่นตัวเดียวกับที่ห้องสุ่มเองทุกขั้น (วิ่งไล่ เล็ง กระโจน ตบ ดีใจ)
  add('🐾 น้องเล่นด้วยกัน', () => {
    const room = game.catRoom;
    if (!room) { toast('🐾 เปิดบ้านน้องก่อนนะ'); return false; }
    const n = room.debugSocial();
    if (n < 2) { toast('🐾 ต้องมีน้องว่างอย่างน้อย 2 ตัว'); return false; }
    toast(`🐾 น้อง ${n} ตัวมาเล่นด้วยกันแล้ว`);
    return true;
  });
  add('🗑 ล้างน้องทั้งหมด', () => {
    debugClearCats();
    hooks.refreshCats?.();
    toast('🗑 ล้างน้องจากกล่องทั้งหมดแล้ว');
    return true;
  });

  // ── เลเวล: ขึ้นทีละ 1 / ล้างทั้งหมด / ดันไป 50 ── (ผู้ใช้ 16 ธ.ค. 2026 — ไว้ดูหน้ารางวัลเลเวล กดตอนเปิดหน้านั้นค้างไว้ได้ น้องกระโดดให้ดูทันที)
  // ขึ้นทีละ 1: หลอด XP ค้างสัดส่วนเดิมไว้ (ไม่ใช่เริ่มจากศูนย์) จะได้เห็นน้ำในหลอดทุกเลเวล
  const lvUp = () => {
    const s = levelFromXp(loadXp());
    if (s.level >= LEVEL_CAP) { toast('⬆️ เลเวลตันแล้ว (' + LEVEL_CAP + ')'); return false; }
    const n = s.level + 1;
    saveXp(xpAtLevel(n) + (n < LEVEL_CAP ? Math.floor(xpToNext(n) * Math.min(0.95, s.ratio || 0)) : 0));
    hooks.refreshLevel?.();
    toast('⬆️ เลเวล ' + n + ' แล้ว');
    return true;
  };
  // กลับไปเลเวล 1 และคืนกล่องรางวัลทุกเลเวลให้กดรับใหม่ได้ (ทอง/เพชรที่รับไปแล้วไม่ถูกหัก)
  const lvZero = () => {
    saveXp(0);
    resetClaims();
    clearTestSkills();   // สกิลจากรางวัลเลเวลกลับไปล็อก เหลือเต้นฉลอง
    hooks.resetLevelSeen?.();
    hooks.refreshLevel?.();
    hooks.refreshSkills?.();
    toast('🗑 กลับไปเลเวล 1 แล้ว — รับกล่องรางวัล/สกิลใหม่ได้ทุกเลเวล');
    return true;
  };
  add('⬆️ เลเวล +1', lvUp);
  add('🗑 ล้างเลเวลทั้งหมด', lvZero);
  // สองปุ่มเดียวกันวางมุมขวาล่างของหน้ารางวัลเลเวลด้วย — แผงหลักกางแล้วบังน้องพอดี กดแล้วไม่เห็นตอนกระโดด
  const lvBar = document.createElement('div');
  lvBar.className = 'dbg-lv';
  add('🗑 ล้างเลเวลทั้งหมด', lvZero, lvBar);
  add('⬆️ เลเวล +1', lvUp, lvBar);
  document.getElementById('lvPanel')?.appendChild(lvBar);
  // ดันไป 50: ให้ XP พอถึงเลเวล 50 พอดี แล้วไปกดรับที่หน้ารางวัลเลเวลเอง (จะได้เทสทางรับรางวัลจริงทั้งเส้น: ป้ายแดง กล่อง กล่องฉลอง)
  add('⬆️ เลเวล 50', () => {
    const goal = xpAtLevel(50);
    if (loadXp() >= goal) {
      toast('⬆️ เลเวล ' + levelFromXp(loadXp()).level + ' อยู่แล้ว');
      return false;
    }
    saveXp(goal);
    hooks.refreshLevel?.();
    toast('⬆️ ถึงเลเวล 50 แล้ว — ไปกดรับที่รางวัลเลเวล');
    return true;
  });

  // ── ปลดสกิลทั้งหมด ──
  // ดันตัวนับภารกิจ (วิ่งผ่านด่าน X ครั้ง) ให้ถึงเป้า — ทางเดียวกับเล่นจริง ไม่ใช่ธงลัด
  // ติดตั้งสกิลไหนก็มีผลตั้งแต่ตาถัดไปที่เริ่มวิ่งเหมือนปกติ
  add('🔓 ปลดสกิลทั้งหมด', () => {
    const n = unlockAllSkills();
    if (!n) {
      toast('🔓 ปลดสกิลครบทุกอันอยู่แล้ว');
      return false;
    }
    hooks.refreshSkills?.();
    toast(`🔓 ปลดสกิลแล้ว ${n} อัน`);
    return true;
  });

  paint();
  document.body.appendChild(box);
}
