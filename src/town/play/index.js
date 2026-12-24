// src/town/play/index.js — หน้า "เวลาเล่นของน้อง ๆ" (ผู้ใช้ 18 ธ.ค. 2026 ส่งแบบ 7 ภาพ)
//   หน้าแรก: ซ้าย = หีบของเล่น (แตะชิ้นไหน = ปิดหน้านี้แล้วน้องทุกตัวในห้องมาเล่นด้วยกัน · home-cats.js startToy)
//            ขวา = มินิเกม 3 เกม (เครื่องเกม/ตู้คีบ แตะแล้วไปหน้าเข้าเกม)
//   หน้าเข้าเกม: เลือกน้องที่จะลงเล่น (ทีละตัว / ทุกตัว) + เล่นเกม · คะแนนสูงสุด · อันดับ · วิธีเล่น
//   หน้าเล่น → หมดเวลา → สรุปคะแนน + รางวัลน้อง (source.js)
// ไฟล์นี้ = DOM + ลำดับหน้า · เกมแต่ละเกม = peek.js (melody.js / claw.js ตามมา) · ข้อมูลจริง = source.js (ส่งเข้ามาทาง opts.src)
import { quality, framePacer } from '../../graphics.js';
import { drawChibi } from '../../render/chibi.js';
import { load, img, artUrl } from './art.js';
import { createPeek, PEEK_ART, PEEK_TIME } from './peek.js';
import { SPOTS, ROOM as PEEK_ROOM } from './peek-layout.js';
import { createMelody, MELODY_ART, drawMelodyPreview, LAG_KEY } from './melody.js';
import { SONGS, songById } from './songs.js';
import { createClaw, CLAW_ART, drawClawPreview } from './claw.js';
import { clearSprites } from '../feed/cat-sprites.js';
import { menuSkin } from './lobby-skin.js';
import { loadPref, savePref } from '../../storage.js';
import { HUD_ICONS } from '../hud-icons.js';
import * as RS from './result-skin.js';
import './play.css';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const nong = (name) => (/^น้อง/.test(name) ? name : `น้อง${name}`);
const TAU = Math.PI * 2;
const BACK = '<svg viewBox="0 0 24 24" width="56%" height="56%" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8 10 18 19.5 6.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BELL = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="plBell" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#FFF4C4"/><stop offset=".45" stop-color="#F7C948"/><stop offset="1" stop-color="#C98A2E"/></radialGradient></defs><circle cx="32" cy="36" r="24" fill="url(#plBell)"/><path d="M8 34h48" stroke="#B57A22" stroke-width="4"/><path d="M9 31h46" stroke="#FFE7A0" stroke-width="2.4"/><circle cx="32" cy="46" r="5" fill="#6A4012"/><path d="M30 46h4v10h-4z" fill="#6A4012"/><rect x="26" y="7" width="12" height="9" rx="4" fill="#E9AE3A"/><ellipse cx="22" cy="24" rx="6" ry="4" fill="#fff" opacity=".7" transform="rotate(-30 22 24)"/></svg>';
/** จอยเกมหน้ายิ้ม (ช่องภารกิจมินิเกมประจำวันบนการ์ดน้อง) */
const PAD = '<svg viewBox="0 0 40 28" aria-hidden="true"><path d="M10 3.5h20a9 9 0 0 1 9 9v3a9 9 0 0 1-15.4 6.3L22 20h-4l-1.6 1.8A9 9 0 0 1 1 15.5v-3a9 9 0 0 1 9-9Z" fill="#EADFFF" stroke="#B08AE6" stroke-width="2"/><path d="M5 9.5q2-4 6-4.5" stroke="#FFF" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".9"/><path d="M10 10v7M6.5 13.5h7" stroke="#FF8FC0" stroke-width="2.8" stroke-linecap="round"/><circle cx="28.5" cy="10.5" r="2.1" fill="#FFB0D0"/><circle cx="32.5" cy="14" r="2.1" fill="#8FD6F4"/><circle cx="28.5" cy="17.5" r="2.1" fill="#FFE07A"/><circle cx="24.5" cy="14" r="2.1" fill="#9FE6C8"/><circle cx="17" cy="12.5" r="1.1" fill="#6E4FA8"/><circle cx="23" cy="12.5" r="1.1" fill="#6E4FA8"/><path d="M18.4 15q1.6 1.4 3.2 0" stroke="#6E4FA8" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
const CLOCK = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="19" y="2" width="10" height="6" rx="2" fill="#E87FA8"/><circle cx="24" cy="27" r="19" fill="#FFF" stroke="#E87FA8" stroke-width="5"/><path d="M24 27V15M24 27l7 4" stroke="#7A1F9A" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="27" r="2.6" fill="#7A1F9A"/></svg>';
const PAUSE = '<svg viewBox="0 0 24 24" width="50%" height="50%" aria-hidden="true"><path d="M8.5 6v12M15.5 6v12" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>';
/** อุ้งเท้าบอกระยะบนแถบความยาวเพลง (ขอบขาว · สีตามตัวหนังสือ) */
const MILE = '<svg viewBox="-17 -16 34 31" aria-hidden="true"><g stroke="#FFF8F0" stroke-width="5" stroke-linejoin="round" fill="#FFF8F0"><use href="#plPaw"/></g><g id="plPaw" fill="currentColor"><path d="M0-2.2C3.9-2.2 6 .6 8.1 3.4 10.9 7.1 9.5 12 5.5 12 3.2 12 2.1 10.7 0 10.7-2.1 10.7-3.2 12-5.5 12-9.5 12-10.9 7.1-8.1 3.4-6 .6-3.9-2.2 0-2.2Z"/><ellipse cx="11.3" cy="-1.9" rx="3.25" ry="4.5" transform="rotate(23 11.3 -1.9)"/><ellipse cx="-11.3" cy="-1.9" rx="3.25" ry="4.5" transform="rotate(-23 -11.3 -1.9)"/><ellipse cx="4.55" cy="-8.6" rx="3.5" ry="4.9" transform="rotate(7 4.55 -8.6)"/><ellipse cx="-4.55" cy="-8.6" rx="3.5" ry="4.9" transform="rotate(-7 -4.55 -8.6)"/></g></svg>';
const MILES = [32, 62, 91];   // ตำแหน่งอุ้งเท้า (% ของเพลง)
const NOTE = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 34V10l22-5v24" fill="none" stroke="#C0569A" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M18 15l22-5" stroke="#C0569A" stroke-width="7"/><ellipse cx="12.5" cy="35" rx="7.5" ry="6" fill="#FF8FC0" transform="rotate(-20 12.5 35)"/><ellipse cx="34.5" cy="30" rx="7.5" ry="6" fill="#C9A4F4" transform="rotate(-20 34.5 30)"/><ellipse cx="10" cy="33" rx="2.4" ry="1.6" fill="#FFF" opacity=".8"/><ellipse cx="32" cy="28" rx="2.4" ry="1.6" fill="#FFF" opacity=".8"/></svg>';

/** มินิเกมทั้งหมด (เพิ่มเกมใหม่ = เพิ่มแถว + ตัวเกม + การ์ดในหน้าแรก) · song = เพลงประจำเกมใน src/page-songs.js ดังเฉพาะหน้าเล่นเกมถึงสรุปผล (ผู้ใช้ 23 ธ.ค. 2026: หน้าเลือกตัวให้เป็นเพลงห้องเลี้ยงแมวอยู่) */
const GAMES = {
  peek: {
    en: 'Peek-a-Meow', th: 'จ๊ะเอ๋เจ้าเหมียว', ready: true, art: PEEK_ART,
    how: ['น้องที่ลงเล่นจะผลัดกันแอบโผล่ออกมาจากที่ซ่อน 6 จุด', 'แตะตัวน้องให้ทันก่อนน้องหลบกลับเข้าไป ได้ 10 คะแนน', 'แตะโดนติดกันได้คอมโบ ทุก 5 คอมโบได้คะแนนเพิ่ม', 'ระวังอึแมวหลอก! แตะโดนถูกหัก 10 คะแนนและคอมโบหาย ปล่อยไว้เฉย ๆ ไม่เป็นไร', 'ยิ่งใกล้หมดเวลา น้องยิ่งโผล่เร็วและโผล่พร้อมกันหลายจุด', 'แตะน้องไม่ทันไม่ถูกหักคะแนน แต่คอมโบจะเริ่มนับใหม่'],
    time: `${PEEK_TIME} วินาที`, make: createPeek, room: 'peek-room', song: 'peek',
    title: (r) => (r.score >= 300 ? 'เก่งสุด ๆ เลย!' : r.score >= 120 ? 'เก่งมาก!' : 'สนุกจังเลย!'),
    lines: (r) => [['แตะโดน', `${r.hits} ครั้ง`], ['คอมโบสูงสุด', r.best], ...(r.poops ? [['โดนอึหลอก', `${r.poops} ครั้ง`, 'poop']] : [])],
  },
  melody: {
    en: 'Meow Melody', th: 'ท่วงทำนองเจ้าเหมียว', ready: true, art: MELODY_ART, make: createMelody, room: 'melody-room', songs: true,
    how: ['เลือกเพลงก่อนเล่น มี 3 เพลง ง่าย · กลาง · ยาก', 'ก้อนเมฆตัวโน้ตไหลลงมาตามทาง 4 ช่อง แตะปุ่มอุ้งเท้าสีเดียวกันตอนก้อนเมฆไหลมาถึงปุ่มพอดี', 'ทำนองเพลงดังตรงจังหวะที่ต้องกดทุกตัว ฟังเพลงแล้วกดตามได้เลย', 'โน้ตที่มีหางยาว ต้องแตะค้างไว้จนหางหมด', 'โน้ตสองตัวที่มีเส้นเชื่อมกัน ต้องแตะพร้อมกันสองช่อง', 'ยิ่งตรงจังหวะยิ่งได้คะแนนมาก PERFECT · GREAT · GOOD พลาดแล้วคอมโบเริ่มนับใหม่', 'เล่นบนคอมพิวเตอร์ใช้ปุ่ม D F J K ได้'],
    time: 'ตามความยาวเพลง (ประมาณ 1–2 นาที)',
  },
  claw: {
    en: 'Meow Claw', th: 'คีบของให้เจ้าเหมียว', ready: true, art: CLAW_ART, make: createClaw, room: 'claw-room', song: 'claw',
    how: ['น้องแต่ละตัวที่ลงเล่นจะขอของคนละ 1 อย่าง ดูได้ที่รายการเควสด้านขวา', 'เลื่อนที่คีบด้วยคันโยกหรือลูกศร (คอมพิวเตอร์ใช้ ← → หรือ A D)', 'กด GRAB (หรือ Space) ที่คีบจะลงไปคีบ แล้วพาไปปล่อยที่ช่องรับของมุมซ้าย', 'ที่คีบห้อยสายเหมือนตู้จริง เลื่อนแล้วหยุดจะแกว่งไปมาและบิดหมุนได้ รอให้นิ่งหรือกะจังหวะก่อนกด GRAB', 'เล็งให้ตรงกลางชิ้นตอนขาที่คีบหันตรงจะคีบได้แน่น ถ้าเล็งเบี้ยว ขาหันเฉียง หรือมีของทับอยู่ ของอาจหลุดกลางทาง', 'คีบผิดชิ้นไม่เป็นไร ของจะกลับลงตู้ ลองใหม่ได้จนหมดเวลา', 'น้องที่ได้ของที่ขอจะได้ความสุขเต็ม ๆ ตัวที่ยังไม่ได้ก็ได้กำลังใจนิดหน่อย'],
    time: 'ตามจำนวนน้อง 1 ตัว 20 วินาที เพิ่มตัวละ 15 วินาที',
  },
};
/** ของเล่นในหีบ: ตำแหน่งภาพในหีบ (หน่วยภาพหีบ 1000×820) + ป้ายชื่อ */
const TOYS = [
  { id: 'feather', name: 'ไม้ตกแมว', at: [-50, -10, 460, 440], tag: [262, 210], how: 'โบกขนนก น้อง ๆ กระโดดตะปบ' },
  { id: 'ball', name: 'บอลกระดิ่ง', at: [135, 276, 200, 200], tag: [214, 500], how: 'กลิ้งบอล น้อง ๆ วิ่งไล่เขี่ย' },
  { id: 'yarn', name: 'ไหมพรม', at: [328, 252, 240, 220], tag: [500, 500], how: 'กลิ้งไหมพรม น้อง ๆ วิ่งไล่' },
  { id: 'mouse', name: 'หนูของเล่น', at: [560, 260, 380, 250], tag: [790, 500], how: 'หนูวิ่งวุ่น น้อง ๆ ย่องตะครุบ' },
];
const HUB_ART = ['sky-hub', 'cloud-far', 'cloud-park', 'cloud-mid', 'cloud-near', 'hub-chest-back', 'hub-chest-front', ...TOYS.map((t) => `hub-toy-${t.id}`), 'hub-card-peek', 'hub-card-melody', 'hub-card-claw'];
const SCREENS = { peek: [44, 40, 292, 236, 380, 450], melody: [44, 40, 292, 236, 380, 450], claw: [92, 150, 336, 440, 520, 760] };

// ป้ายชื่อเกม (หน้าเข้าเกม) = ภาพอบ banner-<เกม> จาก tools/play-art/banner.js · ตัวหนังสือเป็น HTML ทับ
// ฉากหลังหน้าแรก/หน้าเข้าเกม = ฟ้านิ่ง sky-<หน้า> + 4 ชั้นเลื่อนวน cloud-far / park (สวนสนุกบนเมฆ) / mid / near (tools/play-art/backdrop.js + park.js · เลื่อนด้วย CSS .pl-sky)
const SKY_ART = ['sky-hub', 'sky-peek', 'sky-melody', 'sky-claw', 'cloud-far', 'cloud-park', 'cloud-mid', 'cloud-near'];
const TWINKLE = [[8, 14, 0], [23, 31, 1.4], [37, 9, 2.6], [61, 22, 0.7], [76, 12, 2], [91, 27, 3.2], [52, 40, 1.8], [14, 46, 3.6]];

let root = null, $ = null, O = null, raf = 0, last = 0, page = 'hub', game = null, opened = 0, closing = false, covering = false;
let picks = {}, G = null, phase = 'idle', paused = false, playIds = [], endT = 0, hudKey = '', resRows = null, playOpts = {}, hushed = false, tune = null;
const games = {};   // ตัวเกมที่สร้างแล้ว (ใช้ซ้ำทุกรอบ)
const pace = framePacer();
const sfx = (n, ...a) => O?.sfx?.(n, ...a);
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const HTML = `
<div class="pl-sky" aria-hidden="true"><b class="hub"></b><b class="peek"></b><b class="melody"></b><b class="claw"></b><i class="far"></i><i class="park"></i><i class="mid"></i><i class="near"></i>${TWINKLE.map(([x, y, d]) => `<s style="left:${x}%;top:${y}%;animation-delay:-${d}s"></s>`).join('')}</div>
<section class="pl-page pl-hub" data-page="hub">
  <div class="pl-stage">
    <header class="pl-title"><h2>เวลาเล่นของน้อง ๆ<i>${BELL}</i></h2><p>เลือกของเล่นหรือมินิเกมเพื่อเล่นกับน้องแมวได้เลยนะ</p></header>
    <div class="pl-tag l"><b>หยิบของเล่น</b><small>หยิบของเล่นออกมาเล่นกับน้อง ๆ ได้ทุกตัว</small></div>
    <div class="pl-tag r"><b>มินิเกม</b><small>เล่นกับน้องพร้อมกันหลายตัว หรือตัวเดียวก็ได้นะ</small></div>
    <div class="pl-chest"></div>
    <div class="pl-cards"></div>
  </div>
</section>
<section class="pl-page pl-lobby" data-page="lobby">
  <!-- ปุ่มตั้งค่า: มุมขวาบนของจอ ตำแหน่ง/ขนาดเดียวกับแถวไอคอนห้องเลี้ยงแมว (--hr/--ht/--hs ใน town.css) -->
  <button type="button" class="pl-gear" aria-label="ตั้งค่าเสียง"><span class="hico">${HUD_ICONS.gear}</span></button>
  <div class="pl-panel">
    <div class="pl-banner"><span class="pl-art"></span><b class="t"></b></div>
    <div class="pl-tag pick"><b>เลือกตัวที่จะลงเล่น</b></div>
    <div class="pl-kits" role="group" aria-label="น้องที่จะลงเล่น"></div>
    <p class="pl-none">ยังไม่มีน้องในห้องนี้ ไปรับเลี้ยงน้องก่อนนะ</p>
    <button type="button" class="pl-all"><span>เลือกน้องทุกตัว</span></button>
    <!-- ลำดับปุ่ม (ผู้ใช้ 18 ธ.ค.): เล่นเกม → วิธีเล่น → คะแนนสูงสุด → อันดับ -->
    <nav class="pl-menu"><button type="button" class="pl-mb play" data-go="play"><i class="skin"></i><span>เล่นเกม</span></button><button type="button" class="pl-mb" data-go="how"><i class="skin"></i><span>วิธีเล่น</span></button><button type="button" class="pl-mb" data-go="best"><i class="skin"></i><span>คะแนนสูงสุด</span></button><button type="button" class="pl-mb" data-go="rank"><i class="skin"></i><span>อันดับ</span></button></nav>
  </div>
</section>
<section class="pl-page pl-game" data-page="game">
  <img class="pl-room" alt="" draggable="false">
  <canvas class="pl-cv"></canvas>
  <div class="pl-hud">
    <div class="pl-sign"><b></b></div>
    <div class="pl-timer"><i>${CLOCK}</i><b>0:30</b></div>
    <div class="pl-prog" role="progressbar" aria-label="ความยาวเพลงที่เล่นไปแล้ว"><span><s></s></span><i>${NOTE}</i>${MILES.map((m) => `<em style="left:${m}%">${MILE}</em>`).join('')}</div>
    <div class="pl-score"><small>คะแนน</small><b>0</b></div>
    <div class="pl-combo"><b></b><small>คอมโบ</small></div>
    <button type="button" class="pl-pause" aria-label="พักเกม">${PAUSE}</button>
  </div>
  <div class="pl-count" aria-live="assertive"></div>
</section>
<div class="pl-modal" aria-live="polite"><div class="pl-sheet" role="dialog" aria-modal="true"></div></div>
<button type="button" class="backbtn pl-back" aria-label="ย้อนกลับ">${BACK}</button>`;

function mount() {
  root = document.getElementById('playOv');
  root.innerHTML = HTML;
  // ฉากฟ้าเมฆลอย (ภาพอบ backdrop.js) · ต้องเป็นที่อยู่เต็ม: ตอน build BASE_URL = './' และ url() ในตัวแปร CSS ถูกตีความเทียบไฟล์ CSS (/assets/) → รูปหาย
  for (const n of SKY_ART) root.style.setProperty(`--${n}`, `url("${new URL(artUrl(n), document.baseURI).href}")`);
  $ = (q) => root.querySelector(q);
  $('.pl-back').addEventListener('click', () => { sfx('click'); back(); });
  $('.pl-all').addEventListener('click', pickAll);
  $('.pl-menu').addEventListener('click', (e) => { const b = e.target.closest('.pl-mb'); if (b) { if (e.detail) b.blur(); menuGo(b.dataset.go); } });
  $('.pl-gear').addEventListener('click', soundSheet);
  $('.pl-pause').addEventListener('click', () => pause(true));
  $('.pl-modal').addEventListener('click', (e) => { if (e.target === e.currentTarget && $('.pl-sheet').dataset.soft) closeSheet(); });
  // แตะ/ลากบนจอเกม: เกมที่รับนิ้วหลายนิ้ว (pointer) ได้ทั้ง กด/ลาก/ปล่อย พร้อมเวลาที่กดจริง · เกมแตะธรรมดาได้แค่ tap
  const cvEl = $('.pl-cv');
  const fwd = (type) => (e) => {
    if (page !== 'game' || !G) return;
    const live = !paused && phase === 'play' && !sheetOpen();
    if (type === 'down' && !live) return;
    const r = cvEl.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (G.pointer) {
      if (type === 'down') { try { cvEl.setPointerCapture(e.pointerId); } catch { /* นิ้วหลุดไปแล้ว */ } }
      G.pointer(type, e.pointerId, x, y, e.timeStamp);
    } else if (type === 'down') G.tap(x, y);
  };
  cvEl.addEventListener('pointerdown', fwd('down'));
  cvEl.addEventListener('pointermove', fwd('move'));
  cvEl.addEventListener('pointerup', fwd('up'));
  cvEl.addEventListener('pointercancel', fwd('cancel'));
  cvEl.addEventListener('lostpointercapture', fwd('cancel'));
  cvEl.addEventListener('contextmenu', (e) => e.preventDefault());
  // คีย์บอร์ด: ดักก่อนเมือง (document ช่วงจับ) — ปุ่มที่เกมใช้ไม่ไหลไปเดินตัวละครในเมืองข้างหลัง
  const onKey = (down) => (e) => {
    if (!playOpen() || page !== 'game' || !G?.key || e.target?.matches?.('textarea, input')) return;
    if (down && (paused || phase !== 'play' || sheetOpen())) { if (G.keys?.includes(e.code)) { e.preventDefault(); e.stopPropagation(); } return; }
    if (G.key(e.code, down, e.timeStamp, e.repeat)) { e.preventDefault(); e.stopPropagation(); }
  };
  document.addEventListener('keydown', onKey(true), true);
  document.addEventListener('keyup', onKey(false), true);
  window.addEventListener('blur', () => { if (page === 'game' && phase === 'play') pause(true); });
  window.addEventListener('resize', () => { if (playOpen()) size(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playOpen() && page === 'game' && phase === 'play') pause(true); });
  buildHub();
}

// ═══════════════ ขนาดจอ ═══════════════
function size() {
  const W = root.clientWidth, H = root.clientHeight, u = Math.min(H / 1031, W / 1760);
  root.style.setProperty('--u', `${u}px`); root.style.setProperty('--ox', `${(W - 1760 * u) / 2}px`); root.style.setProperty('--oy', `${H - 1031 * u}px`);
  if (G) {
    G.resize(W, H, Math.min(quality('room').scale, window.devicePixelRatio || 1));
    const b = G.roomBox(), im = $('.pl-room'); im.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`;
  }
  if (page === 'hub') paintCards();
  if (sheetOpen() && phase === 'result') fitRes();
}
/**
 * หน้าสรุปผลบนจอเตี้ย (มือถือแนวนอน · ผู้ใช้ 20 ธ.ค. 2026): กรอบ + มงกุฎต้องอยู่ในจอครบ ปุ่มล่างต้องกดได้
 * วัดกรอบรวมมงกุฎ/หูแมว → ไม่พอดีจอ = ย่อทั้งกรอบเท่า ๆ กัน (zoom) และจัดระยะบนให้มงกุฎไม่ชนขอบ · จอใหญ่ที่พอดีอยู่แล้วไม่เปลี่ยน
 * ริบบิ้นชื่อ: ชื่อยาวจนทับอุ้งเท้าชมพูสองข้าง = ซ่อนอุ้งเท้า (ผู้ใช้ 20 ธ.ค.: "น้อง ๆ ได้ของครบเลย!" โดนบัง)
 */
function fitRes() {
  const s = $('.pl-sheet'); if (!s.classList.contains('res')) return;
  s.style.zoom = ''; s.style.marginTop = '';
  const t = s.querySelector('.rs-title'), h3 = t?.querySelector('h3'), pl = t?.querySelector('.pa.l'), pr = t?.querySelector('.pa.r');
  if (h3 && pl && pr) { t.classList.remove('nopaw'); const a = h3.getBoundingClientRect(), L = pl.getBoundingClientRect(), R = pr.getBoundingClientRect(); if (a.left < L.right + 2 || a.right > R.left - 2) t.classList.add('nopaw'); }
  // วัดขนาดจริงไม่นับท่าเด้งตอนเปิด (scale) · มงกุฎ/หูเป็น SVG ไม่มี offsetTop → ใช้ระยะจากขอบบนกรอบหารด้วยสเกลของท่าเด้ง
  const mh = $('.pl-modal').clientHeight, sh = s.offsetHeight, mt = parseFloat(getComputedStyle(s).marginTop) || 0;
  const b = s.getBoundingClientRect(), sc = b.height / sh || 1;
  const over = Math.max(0, ...[...s.querySelectorAll('.rs-crown, .rs-ears, .rs-title')].map((e) => (b.top - e.getBoundingClientRect().top) / sc));
  const pad = 6, k = Math.min(1, (mh - pad * 2) / (sh + over)), top = (mh - mt - sh) / 2 + mt - over;
  if (k >= 1 && top >= pad && top + over + sh <= mh - pad) return;
  s.style.marginTop = `${over}px`;   // ระยะบน = ส่วนที่ยื่นเหนือกรอบ → กล่องรวม (มงกุฎ..ขอบล่าง) อยู่กลางจอพอดี
  if (k < 1) s.style.zoom = String(Math.floor(k * 1000) / 1000);
}

// ═══════════════ หน้าแรก: หีบของเล่น + มินิเกม ═══════════════
function buildHub() {
  const ch = $('.pl-chest');
  ch.innerHTML = `<img class="bk" alt="" draggable="false" src="${artUrl('hub-chest-back')}">${TOYS.map((t) => `<button type="button" class="pl-toy" data-id="${t.id}" style="--x:${t.at[0]};--y:${t.at[1]};--w:${t.at[2]};--h:${t.at[3]}" aria-label="${t.name}"><img alt="" draggable="false" src="${artUrl(`hub-toy-${t.id}`)}"></button>`).join('')}<img class="ft" alt="" draggable="false" src="${artUrl('hub-chest-front')}">${TOYS.map((t) => `<span class="pl-lab" data-id="${t.id}" style="--x:${t.tag[0]};--y:${t.tag[1]}">${t.name}</span>`).join('')}`;
  ch.addEventListener('click', (e) => { const b = e.target.closest('.pl-toy'); if (b) toy(b.dataset.id, b); });
  const cards = $('.pl-cards');
  cards.innerHTML = ['peek', 'melody', 'claw'].map((id) => { const [x, y, w, h, W, H] = SCREENS[id]; return `<button type="button" class="pl-card ${id}" data-id="${id}" style="--sx:${x / W};--sy:${y / H};--sw:${w / W};--sh:${h / H}" aria-label="มินิเกม ${GAMES[id].th}"><canvas class="pl-scr"></canvas><img alt="" draggable="false" src="${artUrl(`hub-card-${id}`)}"><span class="pl-name">${GAMES[id].th}</span>${GAMES[id].ready ? '' : '<span class="pl-soon">เร็ว ๆ นี้</span>'}</button>`; }).join('');
  cards.addEventListener('click', (e) => { const b = e.target.closest('.pl-card'); if (b) { if (e.detail) b.blur(); openLobby(b.dataset.id); } });
}
function paintToys() {
  for (const b of root.querySelectorAll('.pl-toy')) { const has = O.src.owns(b.dataset.id); b.classList.toggle('off', !has); b.setAttribute('aria-label', `${TOYS.find((t) => t.id === b.dataset.id).name}${has ? '' : ' · ยังไม่มี'}`); }
  for (const l of root.querySelectorAll('.pl-lab')) l.classList.toggle('off', !O.src.owns(l.dataset.id));
}
function toy(id, b) {
  if (closing) return;
  const t = TOYS.find((q) => q.id === id);
  if (!O.src.owns(id)) { sfx('boop'); b.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(0)' }], { duration: 320 }); O.toast?.(`ยังไม่มี${t.name} ซื้อได้ที่ร้านของเล่นในเมืองนะ`); return; }
  if (!O.cats().length) { sfx('boop'); O.toast?.('ยังไม่มีน้องในห้องนี้'); return; }
  sfx('pop'); sfx('kitMeow', 1.15);
  b.classList.add('go');
  setTimeout(() => shut(() => O.onToy?.(id)), 380);
}
/** จอตัวอย่างในเครื่องเกม: จ๊ะเอ๋ = ห้องจริง + น้องโผล่จากกล่อง · เกมที่ยังไม่เสร็จ = ภาพรอ */
function paintCards() {
  const u = parseFloat(root.style.getPropertyValue('--u')) || 1, dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const card of root.querySelectorAll('.pl-card')) {
    const cv = card.querySelector('.pl-scr'), w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'); g.clearRect(0, 0, w, h);
    const id = card.dataset.id;
    if (id === 'peek' && img('peek-room')) {
      const room = img('peek-room'), k = room.naturalWidth / PEEK_ROOM.w, box = SPOTS.find((s) => s.id === 'box'), bas = SPOTS.find((s) => s.id === 'basket');
      // ครอปห้องรอบกล่องกับตะกร้า (หน่วยสนาม)
      const fx = 215, fw = 970, fh = fw * (h / w), fy = Math.min(366, 1020 - fh), sc = w / fw;   // จอเกือบจัตุรัส = เลื่อนขึ้นให้เต็มจอพอดี
      g.drawImage(room, (fx + PEEK_ROOM.fx) * k, (fy + PEEK_ROOM.fy) * k, fw * k, fh * k, 0, 0, w, h);
      const kitten = (s, look, open, mouth) => { g.save(); g.translate((s.x - fx) * sc, (s.lip + 92 * s.s - fy) * sc); g.scale(sc * s.s, sc * s.s); drawChibi(g, 0, 0, 1, { view: 'sit', look, t: 40, act: 'idle', fx: { open, mouth } }); g.restore(); };
      const looks = O.cats().map((c) => c.look);
      g.save(); g.beginPath(); g.rect((box.clip.rect[0] - fx) * sc, 0, (box.clip.rect[2] - box.clip.rect[0]) * sc, (box.clip.rect[3] - fy) * sc); g.clip(); kitten(box, looks[0] || 'orange', 1, 0.2); g.restore();
      const fb = img('peek-front-box'); if (fb) g.drawImage(fb, (box.front[0] - fx) * sc, (box.front[1] - fy) * sc, box.front[2] * sc, box.front[3] * sc);
      g.save(); g.beginPath(); g.rect((bas.clip.rect[0] - fx) * sc, 0, (bas.clip.rect[2] - bas.clip.rect[0]) * sc, (bas.clip.rect[3] - fy) * sc); g.clip(); kitten({ ...bas, lip: bas.lip + 40 }, looks[1] || looks[0] || 'pearl', 0, 0.8); g.restore();
      const fbs = img('peek-front-basket'); if (fbs) g.drawImage(fbs, (bas.front[0] - fx) * sc, (bas.front[1] - fy) * sc, bas.front[2] * sc, bas.front[3] * sc);
    } else if (id === 'melody' && img('melody-room')) {
      drawMelodyPreview(g, w, h, O.cats().map((c) => c.look));
    } else if (id === 'claw' && img('claw-room')) {
      drawClawPreview(g, w, h);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, id === 'melody' ? '#FFD3E6' : '#E7D6FF'); gr.addColorStop(1, id === 'melody' ? '#FFB3CF' : '#FFD9EC'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.font = `${Math.round(h * 0.34)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.85; g.fillText(id === 'melody' ? '🎹' : '🧸', w / 2, h * 0.42);
    }
  }
  void u;
}

// ═══════════════ หน้าเข้าเกม ═══════════════
function openLobby(id) {
  if (closing) return;
  const G0 = GAMES[id];
  if (!G0.ready) { sfx('boop'); O.toast?.(`${G0.th} กำลังทำอยู่ อีกไม่นานได้เล่นแน่นอน`); return; }
  sfx('pop'); game = id; picks[id] ??= new Set();
  const ok = new Set(O.cats().map((c) => c.id)); for (const p of [...picks[id]]) if (!ok.has(p)) picks[id].delete(p);
  root.dataset.game = id;
  $('.pl-banner .pl-art').innerHTML = `<img alt="" draggable="false" src="${artUrl(`banner-${id}`)}">`;
  // ชื่อเกมบนป้าย: ภาษาไทยอย่างเดียว · ผู้เล่นตั้งเกมเป็นภาษาอังกฤษ (ตั้งค่าในเกมหลัก · i18n.js เก็บไว้ที่ pref 'lang') ค่อยเป็นชื่ออังกฤษแทน
  $('.pl-banner .t').textContent = loadPref('lang', 'th') === 'en' ? G0.en : G0.th;
  const skin = menuSkin(id); for (const el of root.querySelectorAll('.pl-mb .skin')) el.innerHTML = skin;
  buildKits(); setPage('lobby');
  load(G0.art); if (G0.song) O.preSong?.(G0.song);   // โหลดฉากเกม + เพลงรอไว้ระหว่างเลือกน้อง
}
function buildKits() {
  const box = $('.pl-kits'), list = O.cats(), sel = picks[game], dpr = Math.min(2, window.devicePixelRatio || 1);
  // น้องตัวเดียว (ผู้ใช้ 18 ธ.ค.): การ์ดใหญ่ ไม่มีปุ่มเลือก ลงเล่นให้เลย → กด "เล่นเกม" ได้ทันที
  const solo = list.length === 1, z = solo ? 2 : 1;
  if (solo) sel.add(list[0].id);
  $('.pl-tag.pick b').textContent = solo ? 'น้องที่จะลงเล่น' : 'เลือกตัวที่จะลงเล่น';
  box.replaceChildren(); box.dataset.n = list.length;
  list.forEach((c, i) => {
    // ทั้งการ์ดเป็นปุ่มเลือกลงเล่น · ช่องจอยเกมด้านขวา = ภารกิจวันนี้ "เล่นมินิเกม" ของน้องตัวนี้ (ผู้ใช้ 18 ธ.ค. รอบ 7 · ติ๊กถูก = เล่นแล้ว · paintPicks)
    const el = document.createElement('button'); el.type = 'button'; el.className = solo ? 'pl-kit solo' : 'pl-kit'; el.style.setProperty('--i', i);
    el.setAttribute('aria-label', solo ? `${nong(c.name)}ลงเล่น` : `เลือก${nong(c.name)}ลงเล่น`);
    el.innerHTML = `<canvas width="${Math.round(200 * z * dpr)}" height="${Math.round(212 * z * dpr)}"></canvas><b>${esc(c.name)}</b><span class="pl-q" role="img">${PAD}<i>${TICK}</i></span>`;
    const cv = el.querySelector('canvas'), g = cv.getContext('2d'); g.scale(dpr * 0.46 * z, dpr * 0.46 * z); drawChibi(g, 217, 452, 1, { view: 'sit', look: c.look, t: 40 + i * 37, act: 'idle' });
    el.addEventListener('click', (e) => {
      if (e.detail) el.blur();
      if (!solo) { togglePick(c.id); return; }
      sfx('kitMeow', 1.1 + Math.random() * 0.2); cv.classList.remove('hop'); void cv.offsetWidth; cv.classList.add('hop');
    });
    if (solo) cv.addEventListener('animationend', () => cv.classList.remove('hop'));
    box.append(el);
  });
  $('.pl-none').classList.toggle('on', !list.length);
  paintPicks();
}
function togglePick(id) {
  const sel = picks[game]; if (sel.has(id)) { sel.delete(id); sfx('tick'); } else { sel.add(id); sfx('pop'); sfx('kitMeow', 1.1 + Math.random() * 0.2); }
  paintPicks();
}
function pickAll() {
  const list = O.cats(), sel = picks[game]; if (!list.length) { sfx('boop'); return; }
  const on = !list.every((c) => sel.has(c.id));
  for (const c of list) if (on) sel.add(c.id); else sel.delete(c.id);
  sfx(on ? 'fillDone' : 'tick'); paintPicks();
}
function paintPicks() {
  const list = O.cats(), sel = picks[game], all = list.length > 0 && list.every((c) => sel.has(c.id));
  root.querySelectorAll('.pl-kit').forEach((el, i) => {
    const c = list[i], on = sel.has(c.id), done = !!O.src.gameToday?.(c.id), q = el.querySelector('.pl-q');
    el.classList.toggle('on', on); if (!el.classList.contains('solo')) el.setAttribute('aria-pressed', String(on));
    q.classList.toggle('done', done); q.setAttribute('aria-label', done ? 'ภารกิจวันนี้: เล่นมินิเกมแล้ว' : 'ภารกิจวันนี้: ยังไม่ได้เล่นมินิเกม');
  });
  const b = $('.pl-all'); b.innerHTML = `<span>${all ? 'เลือกครบแล้ว' : 'เลือกน้องทุกตัว'}</span>`; b.classList.toggle('on', all); b.hidden = list.length < 2;
  $('.pl-mb[data-go="play"]').classList.toggle('dim', !sel.size);
}
function menuGo(go) {
  if (go === 'play') {
    const ids = O.cats().filter((c) => picks[game].has(c.id)).map((c) => c.id);
    if (!ids.length) { sfx('boop'); O.toast?.('เลือกน้องที่จะลงเล่นอย่างน้อย 1 ตัวก่อนนะ'); return; }
    if (GAMES[game].songs) { songSheet(ids); return; }
    sfx('fillDone'); startGame(ids); return;
  }
  sfx('pop');
  if (go === 'best' && GAMES[game].songs) {
    const rows = SONGS.map((s) => { const b = O.src.best(`${game}-${s.id}`); return `<li><i>${'♪'.repeat(s.level)}</i><b>${esc(s.name)}</b><span>${b ? b.toLocaleString('th-TH') : '—'}</span></li>`; }).join('');
    sheet(`<h3>คะแนนสูงสุด</h3><ol class="pl-rank pl-songbest">${rows}</ol><p class="pl-note">สถิติของแต่ละเพลงในเครื่องนี้</p>`, [['ตกลง', 'ok', closeSheet]], true);
  } else if (go === 'best') {
    const b = O.src.best(game);
    sheet(`<h3>คะแนนสูงสุด</h3><p class="pl-big">${b.toLocaleString('th-TH')}</p><p>${b ? `สถิติของ${esc(GAMES[game].th)}ในเครื่องนี้` : 'ยังไม่เคยเล่นเลย ลองเล่นรอบแรกกันเถอะ'}</p>`, [['ตกลง', 'ok', closeSheet]], true);
  } else if (go === 'how') {
    const G0 = GAMES[game];
    sheet(`<h3>วิธีเล่น · ${esc(G0.th)}</h3><ol class="pl-how">${G0.how.map((t) => `<li>${esc(t)}</li>`).join('')}</ol><p class="pl-note">เวลาเล่น ${esc(G0.time)}<br>จบเกมน้องที่ลงเล่นได้ความสุขและ EXP ตามคะแนน</p>`, [['ตกลง', 'ok', closeSheet]], true, 'how');
  } else if (go === 'rank') rankSheet();
}
/** กระดานอันดับ — อ่านจากเซิร์ฟเวอร์เฉพาะตอนเปิดดู (เกมที่มีหลายเพลง = แท็บละเพลง อ่านเมื่อกดแท็บนั้น จำไว้จนปิดแผ่น) */
async function rankSheet() {
  const my = opened, g0 = game, songs = GAMES[g0].songs, cache = {};
  const tabs = songs ? `<div class="pl-tabs" role="tablist">${SONGS.map((s, i) => `<button type="button" role="tab" class="pl-tab" data-k="${g0}-${s.id}" aria-selected="${i === 0}">${esc(s.name)}</button>`).join('')}</div>` : '';
  sheet(`<h3>อันดับ</h3>${tabs}<div class="pl-rankbox"></div>`, [['ตกลง', 'ok', closeSheet]], true);
  const box = $('.pl-sheet .pl-rankbox'), seq = { n: 0 };
  const show = async (key) => {
    const n = ++seq.n;
    box.innerHTML = '<p class="pl-wait">กำลังโหลดอันดับ…</p>';
    let rows = cache[key];
    if (rows === undefined) { try { rows = await O.src.rank(key); } catch { rows = []; } cache[key] = rows; }
    if (my !== opened || g0 !== game || !sheetOpen() || n !== seq.n) return;
    box.innerHTML = rows == null ? '<p>เข้าสู่ระบบก่อนถึงจะเห็นอันดับกับเพื่อน ๆ นะ</p>' : !rows.length ? '<p>ยังไม่มีใครเล่นเกมนี้เลย มาเป็นคนแรกกัน!</p>'
      : `<ol class="pl-rank">${rows.map((r, i) => `<li><i>${i + 1}</i><b>${esc(r.name || 'ผู้เล่น')}</b><span>${Number(r.score || 0).toLocaleString('th-TH')}</span></li>`).join('')}</ol>`;
  };
  $('.pl-sheet').querySelectorAll('.pl-tab').forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-selected') === 'true') return;
    sfx('tick'); $('.pl-sheet').querySelectorAll('.pl-tab').forEach((q) => q.setAttribute('aria-selected', String(q === b))); show(b.dataset.k);
  }));
  show(songs ? `${g0}-${SONGS[0].id}` : g0);
}
/** เลือกเพลงก่อนเล่น (ท่วงทำนองเจ้าเหมียว) */
let lastSong = SONGS[0].id;
function songSheet(ids) {
  sfx('pop');
  const card = (s) => { const b = O.src.best(`${game}-${s.id}`); return `<button type="button" class="pl-song lv${s.level}" data-id="${s.id}" aria-pressed="${s.id === lastSong}"><i class="lv">${['ง่าย', 'กลาง', 'ยาก'][s.level - 1]}</i><b>${esc(s.name)}</b><small>${esc(s.blurb)}</small><span class="st">${'♪'.repeat(s.level)}<em>${'♪'.repeat(3 - s.level)}</em></span><span class="bs">${b ? `สูงสุด ${b.toLocaleString('th-TH')}` : 'ยังไม่เคยเล่น'}</span></button>`; };
  sheet(`<h3>เลือกเพลง</h3><div class="pl-songs">${SONGS.map(card).join('')}</div>`, [['เริ่มเล่น', 'mint', () => { sfx('fillDone'); startGame(ids, { song: lastSong }); }], ['ย้อนกลับ', 'ghost', closeSheet]], true, 'songs');
  $('.pl-sheet').querySelectorAll('.pl-song').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.id === lastSong) return;
    lastSong = b.dataset.id; sfx('tick');
    $('.pl-sheet').querySelectorAll('.pl-song').forEach((q) => q.setAttribute('aria-pressed', String(q === b)));
  }));
}
/** เกมเพลงมีแถว "จังหวะเสียง" เพิ่ม: หูฟังบลูทูธ/ลำโพงบางเครื่องเสียงมาช้ากว่าภาพ → เลื่อนเพลงให้เร็วขึ้นทีละ 20 มิลลิวินาที (จำไว้ในเครื่อง) */
const LAG_STEP = 20, LAG_MAX = 300, lagNow = () => Math.max(-LAG_MAX, Math.min(LAG_MAX, Number(loadPref(LAG_KEY, 0)) || 0)), lagText = (v) => (v ? `${v > 0 ? 'เร็วขึ้น' : 'ช้าลง'} ${Math.abs(v) / LAG_STEP} ขั้น` : 'ปกติ');
function soundSheet() {
  sfx('pop');
  const on = O.sound?.() ?? true, lag = game === 'melody' ? `<div class="pl-lag"><b>จังหวะเสียงเพลง</b><div><button type="button" class="pl-btn ghost" data-lag="-1" aria-label="เสียงช้าลง">−</button><output>${lagText(lagNow())}</output><button type="button" class="pl-btn ghost" data-lag="1" aria-label="เสียงเร็วขึ้น">+</button></div><p>ใส่หูฟังแล้วเสียงมาช้า<br>กด + ทีละขั้นจนตรงกับก้อนเมฆ</p></div>` : '';
  setTimeout(() => root?.querySelectorAll('.pl-lag button').forEach((b) => b.addEventListener('click', () => { const v = Math.max(-LAG_MAX, Math.min(LAG_MAX, lagNow() + b.dataset.lag * LAG_STEP)); savePref(LAG_KEY, v); root.querySelector('.pl-lag output').textContent = lagText(v); sfx('click'); })));
  sheet(`<h3>ตั้งค่าเสียง</h3><p>${on ? 'เสียงในเกมเปิดอยู่' : 'ปิดเสียงในเกมอยู่'}</p>${lag}`, [[on ? 'ปิดเสียง' : 'เปิดเสียง', 'ghost', () => { O.setSound?.(!on); closeSheet(); }], ['ตกลง', 'ok', closeSheet]], true);
}

// ═══════════════ แผ่นข้อความ (พัก / สรุป / คะแนน / วิธีเล่น) ═══════════════
function sheet(html, buttons, soft = false, cls = '') {
  const s = $('.pl-sheet'); s.className = `pl-sheet ${cls}`; s.style.zoom = s.style.marginTop = ''; s.innerHTML = html + `<div class="pl-row${buttons.length === 3 ? ' n3' : ''}">${buttons.map(([t, k], i) => `<button type="button" class="pl-btn ${k}${t === 'ตกลง' ? ' okbtn' : ''}" data-i="${i}">${t}</button>`).join('')}</div>`;
  s.dataset.soft = soft ? '1' : '';
  s.querySelectorAll('.pl-row button').forEach((b) => b.addEventListener('click', () => { sfx('click'); buttons[+b.dataset.i][2](); }));
  $('.pl-modal').classList.add('on');
  s.animate([{ transform: 'translateY(18px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: reduced() ? 1 : 260, easing: 'cubic-bezier(.3,1.3,.5,1)' });
}
const closeSheet = () => $('.pl-modal').classList.remove('on');
const sheetOpen = () => $('.pl-modal').classList.contains('on');

// ═══════════════ เล่นเกม ═══════════════
async function startGame(ids, opts = playOpts) {
  playIds = ids; playOpts = opts; const my = opened, g0 = game, def = GAMES[g0];
  if (G && G !== games[g0]) G.stop?.();
  G = games[g0] ??= def.make({ cv: $('.pl-cv'), sfx, on: { score: onScore, end: onEnd }, audio: () => O.audio?.(), hud: $('.pl-hud') });
  G.prime?.();   // ยังอยู่ในจังหวะที่ผู้เล่นกดปุ่ม = เปิดเสียงได้
  await load(def.art); if (my !== opened || !playOpen() || game !== g0) return;
  $('.pl-room').src = artUrl(def.room);
  $('.pl-sign b').textContent = def.songs ? songById(opts.song).name : def.th;
  const cats = O.cats().filter((c) => ids.includes(c.id));
  G.reset(cats, opts); setPage('game'); size(); hud(true); closeSheet();
  hush(!!def.songs);   // เกมดนตรี: พักเพลงของเมืองไว้ก่อน
  countdown();
}
/** พัก/เปิดเพลงพื้นหลังของเมือง (เกมที่มีดนตรีของตัวเอง) */
function hush(on) { if (hushed === on) return; hushed = on; O?.bgm?.(!on); }
/** เพลงประจำเกม: เล่น → พัก → สรุปผล → เล่นอีกครั้ง เป็นเพลงเดียวต่อเนื่อง · null = กลับไปเพลงของที่ที่อยู่ */
function setTune(id) { if (tune === id) return; tune = id; O?.song?.(id); }
async function countdown() {
  phase = 'count'; paused = false; const my = opened, el = $('.pl-count');
  for (const t of ['3', '2', '1', 'เริ่ม!']) {
    if (my !== opened || page !== 'game' || phase !== 'count') return;
    while (paused) { await new Promise((r) => setTimeout(r, 120)); if (my !== opened || page !== 'game') return; }
    el.textContent = t; el.classList.toggle('go', t.length > 1); sfx(t.length > 1 ? 'fillDone' : 'tick');
    el.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.12)', opacity: 1, offset: 0.35 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-50%) scale(1.08)', opacity: 0 }], { duration: 760, easing: 'ease-out' });
    await new Promise((r) => setTimeout(r, 780));
  }
  if (my !== opened || page !== 'game' || phase !== 'count') return;
  el.textContent = ''; phase = 'play'; G.start();
}
function onScore(score, combo, pts) {
  hud();
  if (pts > 0) { const s = $('.pl-score'); s.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 240 }); }
  else if (pts < 0) $('.pl-score').animate([{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-3deg)', filter: 'hue-rotate(-40deg) saturate(.6)' }, { transform: 'translateX(6px) rotate(2deg)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 380 });   // โดนอึหลอก = ตัวเลขสั่น
  const c = $('.pl-combo'); c.classList.toggle('on', combo >= 2);
  if (combo >= 2) { c.querySelector('b').textContent = `x${combo}`; c.animate([{ transform: 'scale(.7) rotate(-6deg)' }, { transform: 'scale(1.15) rotate(3deg)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }
}
function onEnd(r) {
  phase = 'end'; endT = performance.now(); $('.pl-combo').classList.remove('on');
  const wait = r.wait ?? 1500, el = $('.pl-count'); el.textContent = r.endText ?? 'หมดเวลา!'; el.classList.add('go'); if (r.endSfx !== null) sfx(r.endSfx ?? 'bell');
  el.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.1)', opacity: 1, offset: 0.3 * 1400 / (wait - 100) }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: wait - 100, easing: 'ease-out', fill: 'forwards' });
  const my = opened; setTimeout(() => { if (my === opened && page === 'game' && phase === 'end') results(r); }, wait);
}
/**
 * สรุปผล · r จากตัวเกม: score · title / lines (ไม่ส่ง = ใช้ของตาราง GAMES) · big (ป้ายเกรด) · bestKey (คะแนนสูงสุดแยกเพลง)
 *   lines = แถวในการ์ดสถิติ: [ชื่อ, ค่า, ไอคอน?] (ไอคอนใน result-skin.js ICONS · ไม่ส่ง = เดาจากชื่อ) · ข้อความล้วน = บรรทัดหมายเหตุเต็มแถว
 *   หน้าตาตามแบบผู้ใช้ 18 ธ.ค. รอบ 7: กรอบชมพูหูแมว + มงกุฎ + ริบบิ้นชื่อ · คะแนนใหญ่ซ้าย การ์ดสถิติขวา · น้องพร้อมป้ายชื่อ/สถานะ · ปุ่มมีไอคอน
 *   reward (ค่าที่ใช้แบ่งขั้นรางวัล ไม่ส่ง = score) · per { id: ค่าของตัวนั้น } (รางวัลแยกตัว)
 */
function results(r) {
  phase = 'result';
  const def = GAMES[game], key = r.bestKey ?? game;
  const isNew = O.src.saveBest(key, r.score), best = O.src.best(key), rew = O.src.reward(game, playIds, r.reward ?? r.score, r.per ?? null), cats = O.cats();
  resRows = rew;
  const rows = rew.map((x) => { const c = cats.find((q) => q.id === x.id) || { name: '' }; return `<li><canvas data-look="${esc(c.look || 'soft')}" width="96" height="96"></canvas><i class="rsp">${RS.SPARK}</i><div><b>${esc(nong(c.name))}</b><span>${x.demo ? 'น้องตัวอย่าง' : x.full ? `ได้เล่นแล้ว${x.exp ? ` <i class="e">+${x.exp} EXP</i>` : ''}` : `<i class="h">♥ +${x.aff}</i>${x.exp ? ` <i class="e">+${x.exp} EXP</i>` : ''}`}</span></div></li>`; }).join('');
  const title = r.title ?? def.title(r), lines = r.lines ?? def.lines(r), num = (v) => (typeof v === 'number' ? v.toLocaleString('th-TH') : String(v));
  const stat = (l) => (Array.isArray(l) ? `<li><i>${RS.ICONS[l[2] || RS.iconFor(l[0])]}</i><span>${esc(l[0])}</span><b>${esc(num(l[1]))}</b></li>` : `<li class="note"><i>${RS.ICONS.heart}</i><span>${esc(l)}</span></li>`);
  const stats = [['สูงสุด', best, 'star'], ...lines].map(stat).join('');
  const paws = [[6, 20, 1.1, -0.3], [90, 16, 1, 0.3], [4, 62, 0.9, 0.2], [93, 70, 1.1, -0.2], [12, 86, 0.8, 0.4], [86, 90, 0.9, -0.4]].map(([x, y, s, r]) => `<i class="pw" style="left:${x}%;top:${y}%;--s:${s};--r:${r}rad">${RS.PAWBG}</i>`).join('');
  sheet(`<div class="rs-deco" aria-hidden="true">${paws}${RS.EARS}${RS.CROWN}</div>
    <div class="rs-title">${RS.RIBBON}<i class="pa l">${RS.PAWBG}</i><h3>${esc(title)}</h3><i class="pa r">${RS.PAWBG}</i></div>
    <div class="rs-top"><div class="rs-score"><div class="rs-num${r.score.toLocaleString('th-TH').length >= 6 ? ' long' : ''}"><i class="glow"></i>${[[-8, 14, 1], [96, 4, 0.8], [100, 70, 1], [-4, 74, 0.7], [88, 40, 0.55]].map(([x, y, s]) => `<i class="rsp" style="left:${x}%;top:${y}%;--s:${s}">${RS.SPARK}</i>`).join('')}<p class="pl-big">${r.score.toLocaleString('th-TH')}</p>${isNew && r.score > 0 ? '<em class="pl-new">สถิติใหม่!</em>' : ''}<span class="rs-pill"><i>${RS.PAWBG}</i>คะแนน<i>${RS.PAWBG}</i></span>${r.big ? `<p class="pl-grade rs-gr g${esc(r.big)}"><b>${esc(r.big)}</b><small>${esc(r.sub || '')}</small></p>` : ''}</div></div>
    <ul class="rs-stats">${stats}</ul></div><ul class="pl-rew" data-n="${rew.length}">${rows}</ul>`,
  [[`${RS.BTN_PAW}เล่นอีกครั้ง`, 'mint', () => startGame(playIds)], [`${RS.BTN_HOME}กลับหน้าเกม`, 'ghost', () => { closeSheet(); setPage('lobby'); }]], false, 'res');
  fitRes();
  sfx(isNew && r.score > 0 ? 'fillDone' : 'kitHappy');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const cv of $('.pl-sheet').querySelectorAll('canvas[data-look]')) { cv.width = cv.height = Math.round(96 * dpr); const g = cv.getContext('2d'); g.scale(dpr * 0.205, dpr * 0.205); drawChibi(g, 234, 450, 1, { view: 'sit', look: cv.dataset.look, t: 40, act: 'idle', fx: { open: 0, mouth: 0.7 } }); }
  O.onPlayed?.(playIds, game);
}
function pause(on) {
  if (page !== 'game' || (phase !== 'play' && phase !== 'count')) return;
  if (on && !paused) {
    paused = true; sfx('pop'); G?.pause?.();
    sheet('<h3>พักเกม</h3><p>พักหายใจแป๊บนึง น้อง ๆ รออยู่นะ</p>', [['เล่นต่อ', 'mint', () => pause(false)], ['เริ่มใหม่', 'ghost', () => { paused = false; startGame(playIds); }], ['ออกจากเกม', 'ghost', () => { paused = false; phase = 'idle'; closeSheet(); setPage('lobby'); }]]);
  } else if (!on && paused) { paused = false; closeSheet(); last = performance.now(); G?.prime?.(); G?.resume?.(); }
}
function hud(force = false) {
  if (!G) return;
  const s = Math.ceil(G.left), pr = G.progress == null ? -1 : Math.round(G.progress * 500), key = `${s}|${G.score}|${pr}`;
  if (!force && key === hudKey) return; hudKey = key;
  $('.pl-timer b').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  $('.pl-timer').classList.toggle('hot', s <= (G.hot ?? 5) && phase === 'play');
  $('.pl-score b').textContent = G.score.toLocaleString('th-TH');
  if (pr >= 0) { const p = pr / 5; $('.pl-prog s').style.setProperty('--p', p); root.querySelectorAll('.pl-prog em').forEach((m, i) => m.classList.toggle('on', p >= MILES[i] - 0.4)); }
  if (force) $('.pl-combo').classList.remove('on');
}

// ═══════════════ หน้า / วงจรเปิดปิด ═══════════════
function setPage(p) {
  page = p; root.dataset.page = p;
  if (p !== 'game') { phase = 'idle'; paused = false; G?.stop?.(); hush(false); }
  setTune(p === 'game' ? GAMES[game]?.song ?? null : null);
  if (p === 'hub') { paintToys(); paintCards(); }
  if (p === 'lobby' && game) paintPicks();
}
function back() {
  if (closing) return;
  if (sheetOpen()) { if (page === 'game' && paused) pause(false); else if (page === 'game' && phase === 'result') { closeSheet(); setPage('lobby'); } else closeSheet(); return; }
  if (page === 'game') { if (phase === 'result') setPage('lobby'); else pause(true); return; }
  if (page === 'lobby') { setPage('hub'); return; }
  shut();
}
function loop(now) {
  if (!playOpen()) { raf = 0; return; }
  raf = requestAnimationFrame(loop);
  if (page !== 'game' || !G) { last = now; return; }
  if (!pace(now, quality('room').fps)) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  if (!paused) G.step(phase === 'play' || phase === 'end' || phase === 'result' ? dt : 0);
  G.draw(); hud();
}
function iris(open) {
  const r = Math.hypot(root.clientWidth, root.clientHeight) * 0.56, a = 'circle(0px at 50% 55%)', b = `circle(${r}px at 50% 55%)`;
  if (reduced()) return root.animate([{ opacity: open ? 0 : 1 }, { opacity: open ? 1 : 0 }], { duration: 160, fill: 'forwards' });
  return root.animate([{ clipPath: open ? a : b }, { clipPath: open ? b : a }], { duration: open ? 520 : 520, easing: open ? 'cubic-bezier(.3,.7,.3,1)' : 'cubic-bezier(.6,0,.7,.4)', fill: 'forwards' });
}
/**
 * เปิดหน้าเวลาเล่น
 * opts: { src (source.js), cats() → น้องในห้อง [{ id, name, look }], toast(msg), sfx(name,…), onToy(id) เล่นของเล่นในห้อง, onPlayed(ids, game), onClose(), sound() / setSound(on)
 *         audio() → { ctx, out } ช่องเสียงสำหรับเกมดนตรี · bgm(on) พัก/เล่นเพลงพื้นหลังของเมือง
 *         song(id | null) เปลี่ยนเพลงพื้นหลังเป็นเพลงของเกม / กลับเพลงเดิม · preSong(id) โหลดรอไว้ก่อน (ระหว่างเลือกน้อง — กดเล่นแล้วดังทันที) }
 */
export async function openPlay(opts) {
  if (root && playOpen()) return;
  O = { cats: () => opts.src.cats(), ...opts };
  if (!root) mount();
  opened++; closing = covering = false; game = null;
  root.classList.remove('hidden', 'leaving'); closeSheet(); setPage('hub'); size();
  root.getAnimations().forEach((a) => a.cancel());
  iris(true).finished.then(() => { if (!closing) covering = true; }).catch(() => {});
  last = performance.now(); if (!raf) raf = requestAnimationFrame(loop);
  const my = opened;
  await load([...HUB_ART, 'peek-room', 'peek-front-box', 'peek-front-basket', ...MELODY_ART, ...CLAW_ART, 'sky-peek', 'sky-melody', 'sky-claw', 'banner-peek', 'banner-melody', 'banner-claw']); if (my === opened && page === 'hub') paintCards();
}
function shut(after) {
  if (closing || !playOpen()) return;
  closing = true; covering = false; phase = 'idle';
  for (const k in games) games[k].close?.();
  hush(false); setTune(null);
  root.classList.add('leaving'); O.onClose?.();
  iris(false).finished.catch(() => {}).then(() => { root.classList.add('hidden'); root.classList.remove('leaving'); root.getAnimations().forEach((a) => a.cancel()); closing = false; clearSprites(); after?.(); });
}
/** Esc / ปุ่มย้อนกลับของเครื่อง: ถอยทีละหน้า · คืน true = จัดการแล้ว */
export function closePlay() { if (!playOpen()) return false; back(); return true; }
export const playOpen = () => !!root && !root.classList.contains('hidden');
/** หน้านี้บังเมืองทั้งจออยู่ (เมืองไม่ต้องวาดฉากข้างหลัง) */
export const playCovers = () => playOpen() && covering;
/** ทดสอบ (play-lab / เทสอัตโนมัติ) */
export const playDebug = () => ({ root, get G() { return G; }, get page() { return page; }, get phase() { return phase; }, openLobby, startGame, songSheet, pickAll, menuGo, back, pause, get picks() { return picks; }, ...(import.meta.env.DEV ? { endNow: onEnd } : {}) });   // endNow = ทดสอบหน้าสรุปผล (เฉพาะตอนพัฒนา ไม่เข้าเว็บจริง)
