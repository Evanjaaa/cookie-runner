// src/editor/main.js
// ─────────────────────────────────────────────────────────────
// โต๊ะออกแบบด่าน — หน้าเครื่องมือสำหรับวาง "ท่อน" (chunk) ด้วยมือ
//
// หลักการเดียวที่ทั้งไฟล์นี้ยึด: ห้ามมีสูตรของตัวเอง
// ทุกพิกัด ทุกส่วนโค้ง ทุกรูปทรง ดึงมาจาก level.js/config.js ชุดเดียวกับเกมจริง
// (ผ่าน AUTHOR) และวาดด้วยฟังก์ชันวาดตัวเดียวกับเกมจริง
// ผลคือสิ่งที่เห็นบนหน้านี้ = สิ่งที่ได้เมื่อวางโค้ดลง PATTERNS แบบตรงตัว
//
// โครงเอกสารหนึ่งท่อน (doc):
//   { id, name, width, kind, diff, items: [...] }
// แต่ละ item เก็บ "ความตั้งใจ" ไม่ใช่ผลลัพธ์ เช่น
//   { t:'fishJump', link:{ id:<จุดกด>, key:'AT' }, n:11 }
// แปลว่า "ปลาเรียงตามโค้งกระโดดที่ออกจากจุดกดอันนั้น 11 เม็ด"
// พอเลื่อนจุดกด ของทุกชิ้นที่เกาะอยู่ขยับตามเอง และโค้ดที่ export ออกไป
// ก็เขียนเป็น j1 + HALF เหมือนที่คนเขียนเองในไฟล์ ไม่ใช่ตัวเลขดิบ
// ─────────────────────────────────────────────────────────────
import './editor.css';
import './easy.css';
import {
  GROUND_Y, VIEW, LEVEL, BODY, SPEED, PLAYER_X, PHYSICS, FALLER, HAZARD,
  SPEEDUP, BIGCAN, MAGNET, SHIELD, POTION, LETTER, WORD, TREATS, treatOf, BONUS, CAT_LOOK, CAT_ANIM,
  gravityAt,
} from '../config.js';
import { BONUS_LAYOUTS, bonusGeometry, buildBonusMagnets } from '../bonus-layouts.js';
import {
  AUTHOR, SKY_SHAPES, PATTERNS, PATTERN_META, PICKUPS, RETIRED_PICKUPS, Level, composeRoute, stepGeyser,
  highestTop, footing, thinFood, spreadChunk,
} from '../level.js';
import {
  ANCHORS, CENTERED, PLAT_T, itemW, byId, xOf, countOf, build, phaseOf, warnOf, topping,
} from '../chunk-doc.js';
import { drawPlats, PLAT_THEMES, LEDGE_SKINS } from '../render/platforms.js';
import { GATES, GATE_LIST, gateMarks } from '../gates.js';
import { gateViewAt, doorOpenAt } from '../gate-run.js';
import { drawGateBack, drawGateFront, warmGateArt } from '../render/gates/index.js';
import { STAGES as PUBLIC_STAGES, WEEKLY_STAGES } from '../stages.js';
import { drawSky, drawGround, drawStageBackdrop, GROUND_ART } from '../render/background.js';
import {
  drawObstacles, drawObstacleFronts, drawTreats, WET_SCENES, drawPlayer, drawFallers, drawHazards, drawClouds,
  drawNips, drawCans, drawMagnets, drawShields, drawPotions, drawLetters,
  drawShieldRing, drawSuction, catView,
} from '../render/entities.js';
import { drawOutlined, outlineSpans, splitFish } from '../render/outline.js';
import { CAT2, useCat2 } from '../render/cat2.js';
import { createRunAnim, stepRunAnim, drawCat2Run, drawRunShadow, RUN_K, RUN_SIZE } from '../render/cat2-run.js';
import { SKINS } from '../skins.js';
import { drawCatBoxes } from '../render/catbox.js';

/** หูลูกแมวที่โผล่จากกล่องในหน้าออกแบบ — ใช้สีปลาสลิดเป็นตัวแทน (ในเกมเป็นสีของตัวที่สุ่มได้) */
const BOX_EARS = SKINS.find((x) => x.id === 'tabby');
import { PROP_OBSTACLES, PROP_LIST, isLowObstacle } from '../obstacles.js';
import { SAVED_MAP } from '../weekly-map-saved.js';
import { autoFish, cleanMap, defaultPins, gladeOf, liveRoute, mapStage, sceneSpan } from '../weekly-map.js';
import { PICKUP_Y, drawFinishFlag } from '../weekly-adventure.js';
import { drawHopeStar } from '../render/hope-star.js';
import { drawBananaItem } from '../render/banana-kit.js';
import { PUFFER_Y } from '../fish-train.js';
import { drawPuffer } from '../render/puffer.js';
import { drawFishThief } from '../render/fish-thief.js';
import { blossomReady, drawBlossom, loadBlossom } from '../render/blossom-mage.js';
import { castRoom, MAGE } from '../blossom-mage.js';
import { drawFlyer, flyerReady, loadFlyer } from '../render/leaf-flyer.js';
import { dropRoom, FLYER } from '../leaf-flyer.js';
import { drawGuard, guardReady, loadGuard } from '../render/horn-guard.js';
import { drawSentryBox, loadPost, postReady } from '../render/castle-post.js';
import { GUARD, waveRoom } from '../horn-guard.js';
import { drawGoldFish } from '../render/gold-fish.js';
import { loadFishArt } from '../render/fish-art.js';

const A = AUTHOR;
const { spike, bar, crate, chunkW } = LEVEL;
const W = VIEW.W;
const H = VIEW.H;

// ─────────────────────────────────────────────────────────────
// จุดเกาะ — ตำแหน่งบนส่วนโค้งกระโดดที่ "มีความหมาย" ในการออกแบบ
// ตัวเลขมาจาก level.js ทั้งหมด ที่นี่แค่ตั้งชื่อไทยให้เลือกได้
// ─────────────────────────────────────────────────────────────
/** จุดเกาะที่ของแต่ละชนิดใช้ได้ — ชนิดไหนไม่มีในตารางนี้คือเกาะไม่ได้ */
const ANCHOR_SET = {
  obs:  ['AT', 'HALF', 'JUMP_PEAK', 'JUMP_SPAN', 'DBL_PEAK', 'DBL_SPAN'],
  // ไอเท็มวางที่ "จุดกึ่งกลาง" อยู่แล้ว (x ของไอเท็มคือกลางตัว) จึงไม่อยู่ใน CENTERED
  item: ['AT', 'HALF', 'JUMP_PEAK', 'JUMP_SPAN', 'DBL_PEAK', 'DBL_SPAN'],
  // ของพิเศษเกาะได้เหมือนของแข็ง — ประโยชน์หลักคือ "วางผึ้งไว้ตรงยอดโค้ง"
  // ซึ่งเป็นจุดที่ผู้เล่นลอยอยู่พอดี ถ้าไม่เกาะจุดกดจะจูนตำแหน่งแบบนั้นยากมาก
  sp:   ['AT', 'HALF', 'JUMP_PEAK', 'JUMP_SPAN', 'DBL_PEAK', 'DBL_SPAN'],
  arc:  ['AT'],
  jump: ['DOUBLE', 'JUMP_SPAN', 'DBL_SPAN'],
};

// ─────────────────────────────────────────────────────────────
// ไอเท็มตัวช่วย
//
// ⚠ กติกาถาวร — เพิ่มไอเท็มหรือของกินชนิดใหม่ในเกมเมื่อไหร่ ต้องมาเติมหน้านี้ด้วยเสมอ
//   ไอเท็ม:  1) PICKUPS ใน src/level.js (รูปร่างตอนเกิด + array ที่มันไปอยู่)
//            2) ITEM_DEFS ข้างล่าง (ชื่อ คำอธิบาย ภาพ ระยะเก็บ ผลในการจำลอง)
//            3) ถ้าผลของมันเปลี่ยนการเล่น (ชน/หลุม/เก็บของ) ให้สอน simulate() ด้วย
//   ของกิน:  ถ้าเป็นแค่หน้าตา/คะแนนใหม่บนเม็ดเดิม ให้เพิ่มเป็นตัวเลือกใน TOPS
//            ถ้าเป็นรูปแถวใหม่ ให้เพิ่มตัวช่วยใน AUTHOR แล้วเพิ่มชิปใน KIT + build() + toCode()
//   กล่องเครื่องมือสร้างชิปไอเท็มจากตารางนี้เอง เติมแถวเดียวก็โผล่ในกล่องทันที
// ─────────────────────────────────────────────────────────────
const ITEM_DEFS = {
  nip: {
    label: 'ต้นหญ้าแมว (สปีด)', sub: `เร็ว ×${SPEEDUP.mult} ${SPEEDUP.frames / 60} วิ · ชนของกระเด็น`,
    r: SPEEDUP.r, pickR: SPEEDUP.pickR, effect: 'boost', frames: SPEEDUP.frames, draw: drawNips,
  },
  can: {
    label: 'อาหารกระป๋อง (ตัวโต)', sub: `ตัวโต ${BIGCAN.frames / 60} วิ · ชนของกระเด็น ข้ามหลุม`,
    r: BIGCAN.r, pickR: BIGCAN.pickR, effect: 'big', frames: BIGCAN.frames, draw: drawCans,
  },
  magnet: {
    label: 'แม่เหล็ก', sub: `ดูดของกินรัศมี ${MAGNET.range}px ${MAGNET.frames / 60} วิ`,
    r: MAGNET.r, pickR: MAGNET.pickR, effect: 'magnet', frames: MAGNET.frames, draw: drawMagnets,
  },
  shield: {
    label: 'โล่', sub: 'กันการชนได้ 1 ครั้ง',
    // ระยะเก็บโล่ในเกมคือ r + 24 (ดู Game ส่วนเก็บโล่) ไม่มีค่า pickR แยก
    r: SHIELD.r, pickR: SHIELD.r + 24, effect: 'shield', draw: drawShields,
  },
  potion: {
    label: 'ขวดพลัง', sub: `ฟื้นพลัง +${POTION.heal}`,
    r: 26, pickR: POTION.pickR, effect: 'heal', draw: drawPotions,
  },
  letter: {
    label: 'ตัวอักษร MEOWZING', sub: 'ในเกมเป็นตัวถัดไปที่ยังไม่ได้เก็บ',
    r: LETTER.r, pickR: LETTER.pickR, effect: 'letter', draw: drawLetters,
  },
  // กล่องน้องแมว — ในเกมไม่ต้องเก็บ แค่วิ่งผ่านก็พบน้อง (ดู updateCatBox ใน game.js)
  // ระยะเก็บจึงกว้างมาก การจำลองจะนับว่า "พบ" ตั้งแต่เข้าใกล้ ซึ่งตรงกับในเกมที่พลาดไม่ได้
  // จุดที่วางเป็นแค่ "ที่ตั้งกล่อง" — ในเกมโผล่จริงเฉพาะรอบที่ระบบสุ่มให้เจอ (cats.js rollFind)
  // outline: false = ไม่อยู่ในชั้นเส้นขอบ วาดหลังของกินทุกชนิดเหมือน Game.drawWorld (ของกินต้องไม่บังกล่อง)
  box: {
    label: 'กล่องน้องแมว', sub: 'วิ่งผ่านก็พบน้อง · ในเกมโผล่เฉพาะรอบที่สุ่มให้เจอ',
    r: 32, pickR: 300, effect: 'box', outline: false,
    draw: (ctx, list, cam, tick) => drawCatBoxes(ctx, list, cam, tick, BOX_EARS),
  },
};

// ─────────────────────────────────────────────────────────────
// กล่องเครื่องมือ
// group บอกว่าชิ้นนั้นเกาะจุดกดแบบไหน และ export เป็นโค้ดท่าไหน
// ─────────────────────────────────────────────────────────────
/** ด่านทั้งหมดที่ออกแบบได้: ด่านหลัก + ด่านของผจญภัยรายสัปดาห์ (ต่อท้าย — ผู้เล่นยังไม่เห็นในรายการด่าน) */
const STAGES = [...PUBLIC_STAGES, ...WEEKLY_STAGES];

/** ชื่อไทยของประเภทสิ่งกีดขวางชุดใหม่ (ชิปในกล่องเครื่องมือ) */
const PROP_TYPE_TH = { singleJump: 'กระโดด', doubleJump: 'กระโดด 2 ชั้น', crouch: 'หมอบ' };
/** วงเล็บต่อท้ายชื่อชิป บอกวิธีผ่านแบบเห็นปุ๊บรู้ปั๊บ */
const PROP_TAG = { singleJump: '(กระโดด 1)', doubleJump: '(กระโดด 2)', crouch: '(หมอบ)' };

/** ชื่อพื้นเหยียบตามหน้าตาของแต่ละด่าน [เนิน, พื้นลอย] — คีย์ = stage.theme */
const PLAT_ART_NAME = {
  bakery: ['เนินแป้งอบ', 'ชั้นไม้'],
  garden: ['เนินหญ้า', 'กิ่งไม้'],
  cavern: ['เนินหินคริสตัล', 'หิ้งคริสตัล'],
  beach: ['เนินทราย', 'ท่าเรือไม้'],
  space: ['เนินหินอวกาศ', 'แผ่นพลังงาน'],
  snow: ['เนินหิมะ', 'หิ้งน้ำแข็ง'],
  grove: ['เนินมอส', 'ขอนไม้'],
  banana: ['เนินหญ้าทุ่งกล้วย', 'แท่นดินลอย'],
};

const KIT = [
  // ── ของระบบโหลเก็บปลา (เฉพาะด่านผจญภัยที่จัดแมพได้) — เป็นหมุดของด่าน ไม่ใช่ชิ้นในท่อน ดู fishPin ──
  { t: 'pin', group: 'pin', pal: 'pin', kind: 'puffer', label: 'ปลาปักเป้า', sub: 'รับการชนแทน 1 ครั้ง' },
  { t: 'pin', group: 'pin', pal: 'pin', kind: 'thief', label: 'ลูกสมุนแย่งปลา', sub: 'โผล่ตอนน้องวิ่งถึงตรงนี้' },
  { t: 'pin', group: 'pin', pal: 'pin', kind: 'thief', foe: 'blossom', label: 'เจ้าปลีกล้วย', sub: 'โผล่จากพุ่มตรงนี้ แล้ววิ่งนำหน้าวางกับดัก' },
  { t: 'pin', group: 'pin', pal: 'pin', kind: 'thief', foe: 'flyer', label: 'เจ้ากล้วยจอมบิน', sub: 'โฉบเข้ามาตรงนี้ แล้วทิ้งกล้วยลงมา' },
  { t: 'pin', group: 'pin', pal: 'pin', kind: 'thief', foe: 'guard', label: 'เจ้ากล้วยยาม', sub: 'น้องวิ่งถึงตรงนี้แล้วออกมาขวาง เป่าแตรปล่อยคลื่น' },
  { t: 'jump', group: 'jump', pal: 'mark', label: 'จุดกด', sub: 'กระโดด 1 ครั้ง' },

  { t: 'spike', group: 'obs', pal: 'obs', label: 'หนาม', sub: `${spike.w}×${spike.h}` },
  { t: 'spikeRow', group: 'obs', pal: 'obs', label: 'หนามคู่', sub: 'ยืดปลายขวาได้', n: 2, gap: 44 },
  { t: 'spikeRow', group: 'obs', pal: 'obs', label: 'หนามสามชิ้น', sub: 'กว้างเกินโค้งเดี่ยว', n: 3, gap: 44 },
  { t: 'crate', group: 'obs', pal: 'obs', label: 'กล่องลัง 1 ชั้น', sub: 'ข้ามสบาย', rows: 1 },
  { t: 'crate', group: 'obs', pal: 'obs', label: 'กล่องลัง 2 ชั้น', sub: 'ต้องกดตรงจังหวะ', rows: 2 },
  { t: 'crate', group: 'obs', pal: 'obs', label: 'กล่องลัง 3 ชั้น', sub: 'บังคับกดสองชั้น', rows: 3 },
  { t: 'bar', group: 'obs', pal: 'obs', label: 'คานเตี้ย', sub: 'หมอบลอดเท่านั้น' },
  { t: 'pit', group: 'obs', pal: 'obs', label: 'หลุม', sub: 'ยืดปลายขวาได้ · ด่านริมแม่น้ำ = แอ่งน้ำลึก', w: 132 },
  { t: 'pit', group: 'obs', pal: 'obs', label: 'หลุมกว้าง', sub: `${A.GAP_W}px ต้องกดสองชั้น`, w: A.GAP_W },

  // ── ของกิน — แบ่งโซนตามจำนวนครั้งที่ต้องกด (zone) ──
  //   run  วิ่งเก็บ ไม่ต้องกด (รวมหมอบลอด)
  //   j1   กระโดดครั้งเดียว
  //   j2   กระโดดสองชั้น (กดซ้ำกลางอากาศ)
  //   rare ของหายากโรยทับแถว
  // ชุดจัดวางสำเร็จ (SETS ข้างล่าง) ใช้โซนเดียวกันและขึ้นอยู่ใต้ชิ้นเดี่ยวของโซนนั้น
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'run', label: 'แถวพื้น', sub: 'วิ่งเก็บ ไม่ต้องกระโดด', n: 5, gap: A.FISH_GAP, wide: true },
  { t: 'fishWave', group: 'free', pal: 'food', zone: 'run', label: 'แถวคลื่น', sub: 'วิ่งเก็บ แต่ตาสวยขึ้น', n: 9, gap: A.FISH_GAP, humps: 2, wide: true },
  { t: 'fishLow', group: 'free', pal: 'food', zone: 'run', label: 'แถวลอดใต้คาน', sub: 'ระดับตอนหมอบ', n: 4, gap: A.FISH_GAP, wide: true },
  { t: 'fishJump', group: 'arc', pal: 'food', zone: 'j1', label: 'โค้งกระโดดเดี่ยว', sub: 'เต็มใบ เม็ดแรก = จุดกด', n: A.arcMax(), gap: A.FISH_GAP, wide: true },
  { t: 'arcMid', group: 'arc', pal: 'food', zone: 'j1', label: 'ซุ้มโค้งเดี่ยว', sub: 'ตัดหางล่างทิ้ง', n: 3, gap: A.FISH_GAP, wide: true },
  // ชิ้นเดียวครบ (จุดกดสองครั้ง + แถวก่อนกด + ลายบนฟ้า + แถวตอนลง) — ทุกลายมาจาก SKY_SHAPES ใน level.js
  ...Object.entries(SKY_SHAPES).map(([kind, s]) => ({ t: 'fishSky', kind, group: 'free', pal: 'food', zone: 'j2', label: s.name, sub: 'ปลากระโดดสองชั้น · วางใกล้สิ่งกีดขวางแล้วจัดกึ่งกลางให้เอง', n: s.n, lead: 2, tail: 2, wide: true })),
  // แบบเก่า (เรียงไม่เท่ากัน) — ไม่ขึ้นในกล่องแล้ว เก็บชื่อไว้ให้ท่อนที่วางไปก่อนหน้านี้ เปลี่ยนเป็นลายใหม่ได้จากปุ่ม "ลาย"
  // ช่อเกล็ดหิมะต้องเบียดกันถึงจะเป็นรูป เว้น 66 ไม่ได้ (ในเกมเหลือแค่ 3 จุดกระจัดกระจาย) → ใช้ซุ้มโค้งเดี่ยวแทน
  { t: 'fishFlake', group: 'arc', pal: 'food', zone: 'j1', old: true, label: 'ช่อเกล็ดหิมะ (แบบเก่า)', sub: 'เก้าเม็ดที่ยอดโค้งกระโดด', arm: 24 },
  { t: 'fishDouble', group: 'arc', pal: 'food', zone: 'j2', old: true, label: 'โค้งกระโดดสองชั้น (แบบเก่า)', sub: 'เต็มใบ', n: 11, wide: true },
  { t: 'arcHigh', group: 'arc', pal: 'food', zone: 'j2', old: true, label: 'ซุ้มโค้งสองชั้น (แบบเก่า)', sub: 'ชั้นบนสุด', n: 11, wide: true },

  // ── ของหายาก ──
  // ไม่ใช่ชนิดใหม่ แต่เป็น "แถวเดิม + ของหายากโรยทับ" ด้วยกฎชุดเดียวกับที่เกมโรยเอง
  // (makeShrimp / makeKibble) จึงได้ระยะห่างและจุดวางแบบเดียวกับท่อนที่มีอยู่เป๊ะ ๆ
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'rare', label: 'กุ้งทองเดี่ยว', sub: 'ของหายากที่สุด ท่อนละตัว', n: 1, gap: A.FISH_GAP, top: 'shrimp' },
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'rare', label: 'แถวอาหารเม็ด', sub: 'เม็ดกลมทั้งแถว', n: 5, gap: A.FISH_GAP, top: 'all' },
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'rare', label: 'แถวกุ้งทอง (โบนัส)', sub: 'กุ้งทองทั้งแถว · ตั้งชั้นได้ในแผงขวา', n: 5, gap: A.FISH_GAP, top: 'shrimpAll', wide: true },
  // เยลลี่จิ๋วกับคริสตัลดาวไม่มีระบบโรยให้อัตโนมัติ วางเองจากตรงนี้เท่านั้น (ดู withTreat ใน level.js)
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'rare', label: 'แถวเยลลี่จิ๋ว', sub: `คะแนนน้อยสุด (${TREATS.jelly.points}) · ทั้งแถว`, n: 5, gap: A.FISH_GAP, top: 'jellyAll', wide: true },
  { t: 'fishRun', group: 'free', pal: 'food', zone: 'rare', label: 'คริสตัลดาวเดี่ยว', sub: `ของตำนาน คะแนนสูงสุด (${TREATS.crystal.points})`, n: 1, gap: A.FISH_GAP, top: 'crystal' },

  // ── ของพิเศษ ──
  // สามอย่างนี้ "ขยับเอง" ต่างจากทุกชิ้นข้างบนที่อยู่นิ่ง
  // ปกติเกมเป็นคนโรยให้ตามฉาก (scene.faller / scene.hazard) วางเองได้เมื่ออยากคุมจังหวะ
  { t: 'faller', group: 'sp', pal: 'sp', label: 'ของร่วงจากเพดาน', sub: `เตือน ${FALLER.warnFrames} เฟรมก่อนตก`, warn: FALLER.warnFrames, wide: true },
  { t: 'bee', group: 'sp', pal: 'sp', label: 'ผึ้งแกว่ง', sub: 'หมอบลอดได้เสมอ', wide: true },
  { t: 'ball', group: 'sp', pal: 'sp', label: 'ลูกบอลกลิ้งสวน', sub: 'เร็วกว่าฉาก 35%', wide: true },
  { t: 'geyser', group: 'sp', pal: 'sp', label: 'สายน้ำพุ่ง', sub: 'ไปถึงตอนน้ำหยุด · กระโดดข้าม', phase: 0 },
  { t: 'geyser', group: 'sp', pal: 'sp', label: 'สายน้ำพุ่งสูง', sub: 'ไปถึงตอนน้ำพุ่ง · กดสองชั้น', phase: 180 },

  // ── ไอเท็มตัวช่วย — สร้างจาก ITEM_DEFS (ยกเว้นชนิดที่เกมเลิกใช้แล้ว RETIRED_PICKUPS · เกมเพลย์ใหม่ 25 ต.ค. 2026) ──
  ...Object.entries(ITEM_DEFS).filter(([kind]) => !RETIRED_PICKUPS.has(kind)).map(([kind, def]) => ({
    t: 'item', kind, group: 'item', pal: 'item', label: def.label, sub: def.sub, wide: true,
  })),

  // ── พื้นเหยียบได้ ──
  // ยังมีแค่ในหน้านี้ เกมจริงยังไม่รู้จัก — ไว้ลองจังหวะให้ลงตัวก่อนค่อยย้ายเข้าเครื่องเกม
  // ── ตามด่าน: หน้าตาเปลี่ยนเองตามด่านที่ท่อนนี้ไปอยู่ ──
  { t: 'hill', group: 'plat', pal: 'plat', label: 'เนิน', sub: 'เดินขึ้นได้เลย · หน้าตาตามด่าน', w: 320, h: 70, wide: true },
  { t: 'ledge', group: 'plat', pal: 'plat', label: 'พื้นลอย', sub: 'กระโดดขึ้นไปเหยียบ', w: 200, lift: 90 },
  { t: 'ledge', group: 'plat', pal: 'plat', label: 'พื้นลอยเหนือหลุม', sub: 'ไม่กระโดด = ตก', w: 260, lift: 90, under: true },
  // ── หน้าตาของด่านที่เลือก (art) — วางได้ทุกด่าน เหมือนสิ่งกีดขวางชุดใหม่ ──
  ...PLAT_THEMES.flatMap((art) => [
    { t: 'hill', group: 'plat', pal: 'platArt', art, label: PLAT_ART_NAME[art][0], sub: 'เดินขึ้นได้เลย', w: 320, h: 70, wide: true },
    { t: 'ledge', group: 'plat', pal: 'platArt', art, label: PLAT_ART_NAME[art][1], sub: 'กระโดดขึ้นไปเหยียบ', w: 200, lift: 90 },
    { t: 'ledge', group: 'plat', pal: 'platArt', art, label: PLAT_ART_NAME[art][1] + 'เหนือหลุม', sub: 'ไม่กระโดด = ตก', w: 260, lift: 90, under: true },
    ...LEDGE_SKINS.filter((k) => k.theme === art).map((k) => ({ t: 'ledge', group: 'plat', pal: 'platArt', art: k.id, theme: art, stage: k.stage, label: k.name, sub: k.water ? 'ลอยเหนือแอ่งน้ำ · ไม่กระโดด = ตก' : 'กระโดดขึ้นไปเหยียบ', w: k.water ? 240 : 200, lift: k.lift || 90, ...(k.water ? { under: true } : {}) })),
  ]),

  // ── สิ่งกีดขวางชุดใหม่ประจำด่าน ── สร้างจากทะเบียน src/obstacles.js ทั้งหมด (ชื่อ ขนาด ประเภท)
  ...PROP_LIST.map((p) => ({
    t: 'prop', group: 'obs', pal: 'prop', kind: p.id, stage: p.stage,
    label: `${p.name} ${PROP_TAG[p.type]}`,
    sub: `${PROP_TYPE_TH[p.type]} · ${['', 'ง่าย', 'กลาง', 'ยาก'][p.difficulty]} · ${p.note}`,
  })),
];

const HAZARD_NAME = { bee: 'ผึ้ง', ball: 'ลูกบอล', geyser: 'สายน้ำพุ่ง' };
/** ช่วงความสูงของพื้นลอย (ลอยสูงจากพื้น) — ใช้ทั้งช่องในแผงขวา การลากในสนาม และปุ่ม G */
const LIFT_MIN = 40;
const LIFT_MAX = 260;
const clampLift = (v) => Math.max(LIFT_MIN, Math.min(LIFT_MAX, Math.round(v)));
/** ช่วงความสูงของเนิน — ใช้ทั้งช่องในแผงขวา การลากในสนาม และปุ่ม G */
const HILL_MIN = 20;
const HILL_MAX = 140;
const clampHill = (v) => Math.max(HILL_MIN, Math.min(HILL_MAX, Math.round(v)));

/** หน้าตาพื้นเหยียบที่ตั้งเอง → ส่วนต่อท้ายในโค้ดที่ส่งออก (ไม่ตั้ง = ไม่ต่อท้าย ตามด่านเหมือนเดิม) */
const artCode = (it) => (it.art ? `, art: '${it.art}'` : '');

// ── ความสูงของชั้นต่าง ๆ — วัดจากส่วนโค้งจริงของเกม ไม่ได้ตั้งเลขเอง ──
// แถวเม็ดอาหารตามโค้งสุ่มหนาแน่นพอจะได้จุดสูงสุดเป๊ะ (y ของเม็ด = กลางกล่องชนของแมว)
const PEAK_HOP = Math.min(...A.fishJump(0, 400).map((f) => f.y));
const PEAK_DBL = Math.min(...A.fishDouble(0, 400).map((f) => f.y));
/** เท้ายกพ้นพื้นได้สูงสุดเท่าไหร่ — ใช้บอกว่าพื้นลอยสูงแค่ไหนยังกระโดดขึ้นถึง */
const REACH_HOP = Math.round(A.RUN_Y - PEAK_HOP);
const REACH_DBL = Math.round(A.RUN_Y - PEAK_DBL);

/** ระยะดูดเข้าชั้นตอนลากขึ้นลง — ลากเฉียด ๆ แล้วแถวยังตรงชั้นเป๊ะ ไม่เพี้ยนไปทีละพิกเซล */
const LANE_SNAP = 8;

/** ชั้นของแถวพื้น: rise = ยกขึ้นจากระดับวิ่งกี่ px */
const LANES = [
  ['run', 'ชั้นวิ่ง (พื้น)', 0],
  // ครึ่งทางขึ้นยอดโค้ง — กระโดดจังหวะไหนก็ผ่านชั้นนี้ ใช้วางแถวยาว ๆ ให้เก็บได้บางส่วน
  ['mid', 'ชั้นกลาง (กระโดดจังหวะไหนก็โดน)', Math.round(REACH_HOP / 2)],
  ['hop', 'ชั้นกระโดดเดี่ยว (ยอดโค้ง)', REACH_HOP],
  ['high', 'ชั้นกระโดดสองชั้น (ยอดโค้ง)', REACH_DBL],
  ['surface', 'เกาะผิวพื้นเหยียบ (เนิน/พื้นลอย)', null],
  ['custom', 'กำหนดเอง', null],
];

/**
 * ของหายากที่โรยทับแถวได้ — ค่าตรงกับที่ route ของเกมสั่งได้ทุกตัว
 * เว้น 'all' ที่เพิ่มเข้ามาให้ทำ "แถวอาหารเม็ดล้วน" ซึ่ง route ไม่มีให้สั่ง
 */
const TOPS = [
  ['', 'ปลาล้วน (ปกติ)'],
  ['shrimp', 'กุ้งทอง 1 ตัวที่จุดสูงสุด'],
  ['cluster', 'เม็ดกลมเกาะกลุ่มที่จุดสูงสุด'],
  ['alternate', 'เม็ดกลมสลับทุกเม็ดที่ 3'],
  ['all', 'เม็ดกลมทั้งแถว'],
  ['shrimpAll', 'กุ้งทองทั้งแถว (โบนัส)'],
  ['jellyAll', 'เยลลี่จิ๋วทั้งแถว (คะแนนน้อยสุด)'],
  ['crystal', 'คริสตัลดาว 1 เม็ดที่จุดสูงสุด (ตำนาน)'],
  ['crystalAll', 'คริสตัลดาวทั้งแถว (โบนัส)'],
];

// ─────────────────────────────────────────────────────────────
// ชุดจัดวางสำเร็จ — กดทีเดียวได้ทั้งชุดที่จัดไว้สวยแล้ว
//
// ── ต่อยอดจากชิ้นเดิม ไม่ใช่ของชนิดใหม่ ──
// ทุกชุดประกอบจากชิ้นในกล่องเครื่องมือที่มีอยู่แล้ว (จุดกด แถว โค้ง หนาม ลัง หลุม)
// ผูกกับจุดกดผ่าน ANCHORS ชุดเดียวกับที่คนลากเอง วางแล้วจึงแก้ได้ทีละชิ้นตามปกติ
// เลื่อนจุดกดแล้วโค้ง หนาม ลัง และแถวนำทางขยับตามเองทั้งหมด
// ไม่มีตัวเลขระยะของตัวเอง: ระยะหลังลงพื้นใช้ JUMP_SPAN / DBL_SPAN ของเกม
//
// zone เดียวกับชิปของกิน (run / j1 / j2) — ชุดขึ้นอยู่ใต้ชิ้นเดี่ยวของโซนนั้นในกล่องเครื่องมือ
// width = ความยาวชุด (หน่วยเกม) ใช้วางกลางจอและทำภาพตัวอย่าง — เทสแล้วว่าของทุกชิ้นอยู่ในช่วงนี้
// make() คืนชิ้นในพิกัดของชุด (ขอบซ้าย = 0) ตอนวางค่อยเลื่อนทั้งชุดไปที่จุดที่วาง
// ─────────────────────────────────────────────────────────────
// ปลาในชุดห่างกัน A.FISH_GAP ทุกตัว รวมรอยต่อระหว่างแถวพื้นกับโค้ง (A.HOP_IN / A.HOP_OUT)

const P = {
  jump: (x) => ({ id: uid(), t: 'jump', group: 'jump', x: Math.round(x) }),
  /** กดชั้นสองกลางอากาศ — เกาะจุดกดแรกด้วย DOUBLE เลื่อนจุดแรกแล้วตามไปเอง */
  jump2: (j) => ({ id: uid(), t: 'jump', group: 'jump', x: 0, link: { id: j.id, key: 'DOUBLE' } }),
  row: (x, n, extra = {}) => ({ id: uid(), t: 'fishRun', group: 'free', x: Math.round(x), n, gap: A.FISH_GAP, ...extra }),
  /** แถวนำทาง n ตัวที่ยืดไปจนถึงจุดกดเอง (runTo) — เม็ดสุดท้ายชี้ว่า "กดตรงนี้" */
  lead: (n, j, extra = {}) => ({ id: uid(), t: 'fishRun', group: 'free', x: Math.round(j.x + A.HOP_IN - (n - 1) * A.FISH_GAP), n: 0, gap: A.FISH_GAP, runTo: j.id, ...extra }),
  /** โค้งเต็มใบ n = A.arcMax() · ซุ้มที่ยอดโค้ง n = 3 */
  arc: (t, j, n, extra = {}) => ({ id: uid(), t, group: 'arc', x: 0, n, gap: A.FISH_GAP, link: { id: j.id, key: 'AT' }, ...extra }),
  on: (t, j, key, extra = {}) => ({ id: uid(), t, group: 'obs', x: 0, link: { id: j.id, key }, ...extra }),
  wave: (x, n, humps, extra = {}) => ({ id: uid(), t: 'fishWave', group: 'free', x: Math.round(x), n, gap: A.FISH_GAP, humps, ...extra }),
  /** แถวต่ำกึ่งกลางใต้คานที่ x */
  low: (x, n) => ({ id: uid(), t: 'fishLow', group: 'free', x: Math.round(x + bar.w / 2 - ((n - 1) * A.FISH_GAP) / 2), n, gap: A.FISH_GAP }),
  bar: (x) => ({ id: uid(), t: 'bar', group: 'obs', x: Math.round(x) }),
  /** ลายกระโดดสองชั้น x = จุดกดแรก */
  sky: (kind, x, extra = {}) => ({ id: uid(), t: 'fishSky', kind, group: 'free', x: Math.round(x), n: SKY_SHAPES[kind].n, lead: 2, tail: 2, ...extra }),
  /** ของแข็งไว้ใต้ลายกระโดดสองชั้นที่กดตรง x — กึ่งกลางตามกติกา skyMid */
  under: (t, x, extra) => { const it = { id: uid(), t, group: 'obs', x: 0, ...extra }; it.x = Math.round(x + skyMid(t === 'pit') - itemW(it) / 2); return it; },
};
/** กึ่งกลางของลายกระโดดสองชั้นนับจากจุดกดแรก: ของตั้งพื้นตรงยอดโค้ง · หลุมตรงกลางช่วงลอย */
const skyMid = (pit) => (pit ? A.DBL_SPAN / 2 : A.DBL_PEAK);
/** จุดเริ่มแถวหลังลงพื้น — ไม่ได้เกาะจุดกด (แถวเกาะได้แค่ runTo) จึงคิดจากตำแหน่งจุดกดตอนสร้าง */
const after = (j) => j.x + A.HOP_OUT;

const SETS = [
  // ── 🏃 วิ่งเก็บ ─────────────────────────────
  {
    zone: 'run', label: 'ขบวนของดีไล่ระดับ', sub: 'เยลลี่ → ปลา → เม็ดส้ม → กุ้งทอง', width: 766,
    make: () => [
      P.row(20, 3, { top: 'jellyAll' }),
      P.row(218, 3),
      P.row(416, 3, { top: 'all' }),
      P.row(614, 3, { top: 'shrimp' }),
    ],
  },
  {
    zone: 'run', label: 'คลื่นสามลอนกุ้งทอง', sub: 'แถวคลื่น + กุ้งทองที่ยอดลอน', width: 634,
    make: () => [P.wave(20, 10, 3, { top: 'shrimp' })],
  },
  {
    zone: 'run', label: 'คลื่นเยลลี่สู่คริสตัล', sub: 'เก็บง่ายยาว ๆ แล้วปิดท้ายด้วยของตำนาน', width: 640,
    make: () => [
      P.wave(20, 7, 2, { top: 'jellyAll' }),
      P.row(482, 3, { top: 'crystal' }),
    ],
  },
  {
    zone: 'run', label: 'ลอดคานสองรอบ', sub: 'หมอบลอด · แถวต่ำใต้คาน', width: 898,
    make: () => [
      P.row(20, 2),
      P.bar(166),
      P.low(166, 4),
      P.row(416, 3, { top: 'all' }),
      P.bar(628),
      P.low(628, 4),
      P.row(878, 1),
    ],
  },

  // ── ⤴ กระโดดครั้งเดียว ─────────────────────
  {
    zone: 'j1', label: 'สะพานปลา', sub: 'แถวนำทาง → โค้งเต็มใบ → แถวรับ', width: 660,
    make: () => {
      const j = P.jump(220);
      return [j, P.lead(3, j), P.arc('fishJump', j, A.arcMax()), P.row(after(j), 3)];
    },
  },
  {
    zone: 'j1', label: 'ข้ามหนามโค้งกุ้งทอง', sub: 'หนามกลางโค้ง · กุ้งทองที่ยอด', width: 660,
    make: () => {
      const j = P.jump(220);
      return [j, P.lead(3, j), P.on('spike', j, 'HALF'), P.arc('fishJump', j, A.arcMax(), { top: 'shrimp' }), P.row(after(j), 3)];
    },
  },
  {
    zone: 'j1', label: 'ข้ามลังเม็ดส้ม', sub: 'ลัง 1 ชั้น · เม็ดส้มเกาะกลุ่มที่ยอด', width: 660,
    make: () => {
      const j = P.jump(220);
      return [j, P.lead(3, j, { top: 'jellyAll' }), P.on('crate', j, 'HALF', { rows: 1 }), P.arc('fishJump', j, A.arcMax(), { top: 'cluster' }), P.row(after(j), 3)];
    },
  },
  {
    zone: 'j1', label: 'ซุ้มเม็ดส้มกลางฟ้า', sub: 'แถวนำทาง → ซุ้มเม็ดส้มที่ยอดโค้ง', width: 660,
    make: () => {
      const j = P.jump(220);
      return [j, P.lead(3, j), P.arc('arcMid', j, 3, { top: 'all' }), P.row(after(j), 3)];
    },
  },
  {
    zone: 'j1', label: 'คริสตัลยอดโค้ง', sub: 'เยลลี่นำทาง · ของตำนานที่ยอดโค้ง', width: 660,
    make: () => {
      const j = P.jump(220);
      return [j, P.lead(3, j, { top: 'jellyAll' }), P.arc('fishJump', j, A.arcMax(), { top: 'crystal' }), P.row(after(j), 3, { top: 'jellyAll' })];
    },
  },
  {
    zone: 'j1', label: 'สองก้าวข้ามหนาม', sub: 'กระโดดเดี่ยว × 2 · ซุ้มโค้งทุกก้าว', width: 660,
    make: () => {
      const j1 = P.jump(130);
      const j2 = P.jump(after(j1) + A.FISH_GAP - A.HOP_IN);
      return [
        j1, j2, P.lead(1, j1),
        P.on('spike', j1, 'HALF'), P.arc('arcMid', j1, 3),
        P.row(after(j1), 2),
        P.on('spike', j2, 'HALF'), P.arc('arcMid', j2, 3, { top: 'shrimp' }),
      ];
    },
  },

  // ── ⤴⤴ กระโดดสองชั้น ───────────────────────
  {
    zone: 'j2', label: 'หอลังสามชั้น + ปลา', sub: 'ลัง 3 ชั้นใต้ยอดโค้ง', width: 660,
    make: () => [P.sky('arch', 160), P.under('crate', 160, { rows: 3 })],
  },
  {
    zone: 'j2', label: 'ข้ามหลุมกว้าง + ปลา', sub: `หลุม ${A.GAP_W}px`, width: 660,
    make: () => [P.sky('twin', 160), P.under('pit', 160, { w: A.GAP_W })],
  },
  {
    zone: 'j2', label: 'สองชั้นต่อกันสองรอบ', sub: 'ลงพื้นสองตัว แล้วกระโดดต่อ', width: 1010,
    make: () => [P.sky('arch', 120, { lead: 1, tail: 2 }), P.sky('steps', 120 + A.DBL_SPAN + 130, { lead: 0, tail: 2 })],
  },
  {
    zone: 'j2', label: 'ยอดฟ้าคริสตัล', sub: 'คริสตัลบนยอดสองชั้น', width: 660, rare: true,
    make: () => [P.sky('arch', 160, { top: 'crystal' })],
  },
];

// ─────────────────────────────────────────────────────────────
// ท่อนโบนัส — วางของกินบนฟ้าโบนัสตัวอักษร (เก็บตัวอักษรครบ → ปลาทองพาขึ้นฟ้า)
//
// เป็นเอกสารธรรมดาที่ติดธง bonus: เครื่องมือทุกอย่างของหน้านี้ใช้ได้ทันที
// (ลากย้ายอิสระ ปุ่มลัด G/S ย้อนกลับ กล่องวาดลาย/ตัวอักษร รายการของ) ต่างกันแค่:
//   - ฉากเป็นท้องฟ้าชุดเดียวกับตอนบินในเกม ไม่มีพื้น ไม่มีจุดกด ไม่มีสิ่งกีดขวาง
//   - ความยาว = ระยะที่แมวบินผ่านจริง (bonusGeometry) ของที่วางเลยไปเก็บไม่ได้
//   - ตรวจด่าน = ดูว่าแต่ละเม็ดอยู่ในช่วงที่บินไปเก็บถึงไหม (บนฟ้าบินขึ้นลงได้อิสระ ไม่มีเฉลยการกด)
//   - ส่งออกเป็นแบบจัดวางใน BONUS_LAYOUTS (src/bonus-layouts.js) ไม่ใช่ PATTERNS
// ตัวเลขระยะทุกตัวมาจาก bonus-layouts.js / config.js ตัวเดียวกับเกม
// ─────────────────────────────────────────────────────────────
const BONUS_GEO = bonusGeometry(SPEED.run);
const BONUS_LEN = Math.round(BONUS_GEO.flyLen);

/** ช่วงความสูง (y ของเม็ด) ที่บินไปเก็บถึง — เท้าแมวอยู่ระหว่าง topY กับ floorY เก็บวัดจากกลางตัว */
function bonusBand(r) {
  const reach = r + BONUS.pickPad;
  return [BONUS.topY - BODY.standH / 2 - reach, BONUS.floorY - BODY.standH / 2 + reach];
}

/** กำลังแก้ท่อนโบนัสอยู่ไหม — โหมดทั้งด่านกับโหมดดูของเดิมไม่นับ */
function isBonus() {
  return view.mode !== 'stage' && view.refIdx < 0 && !!doc().bonus;
}

/**
 * ท่อนโบนัสใหม่ — ตั้งต้นด้วยสามแถวที่ความสูงเดียวกับสามเลนของแบบสุ่มเดิม + คริสตัลดาว
 * จะได้เห็นทันทีว่าบนฟ้าวางตรงไหนได้บ้าง แล้วแก้ต่อจากตรงนั้น
 */
function bonusDoc(name) {
  const d = blankDoc(name);
  d.bonus = true;
  d.width = BONUS_LEN;
  d.kind = 'recovery';
  d.diff = 1;
  const rise = (y) => Math.round(A.RUN_Y - y);   // ความสูงบนจอ → ค่ายก
  d.items = [
    { id: uid(), t: 'fishRun', group: 'free', x: 60, n: 20, gap: 40, lane: 'custom', rise: rise(118), top: 'jellyAll' },
    { id: uid(), t: 'fishWave', group: 'free', x: 60, n: 24, gap: 34, humps: 3, rise: rise(186) },
    { id: uid(), t: 'fishRun', group: 'free', x: 60, n: 20, gap: 40, lane: 'custom', rise: rise(254), top: 'all' },
    { id: uid(), t: 'fishRun', group: 'free', x: 960, n: 1, gap: 34, lane: 'custom', rise: rise(186), top: 'crystal' },
  ];
  return d;
}

/**
 * แบบโบนัสที่อยู่ในเกมแล้ว → ท่อนโบนัสที่แก้ต่อได้
 * รวมเม็ดชนิดเดียวกันเป็นลายวาดเองหนึ่งชิ้นต่อชนิด (แล้วตั้งหน้าตาเม็ดทั้งชิ้น)
 * ตำแหน่งทุกเม็ดตรงของเดิมเป๊ะ — ส่งออกกลับไปจะได้แบบเดิมทุกพิกเซล
 */
const TOP_OF_KIND = { jelly: 'jellyAll', kibble: 'all', shrimp: 'shrimpAll', crystal: 'crystalAll' };
function docFromBonusLayout(L) {
  const d = bonusDoc(L.name);
  d.items = [];
  const byKind = {};
  for (const [x, y, k] of L.treats) (byKind[k] = byKind[k] || []).push([x, y]);
  for (const [k, pts] of Object.entries(byKind)) {
    const x0 = Math.min(...pts.map((q) => q[0]));
    const it = { id: uid(), t: 'fishDots', group: 'free', x: x0, pts: pts.map(([x, y]) => [x - x0, A.RUN_Y - y]) };
    if (TOP_OF_KIND[k]) it.top = TOP_OF_KIND[k];
    d.items.push(it);
  }
  return d;
}

/** ตัวช่วยบนฉากฟ้า: ช่วงที่เก็บถึง เลนของแบบสุ่มเดิม แม่เหล็กที่เกมวางเอง จุดเริ่มบิน จุดที่ปลาพาลงมาส่ง */
function drawBonusGuides(cam) {
  const [top, bottom] = bonusBand(LEVEL.fishR);
  ctx.save();
  // นอกช่วงเก็บถึง — แรเงาจาง ๆ
  ctx.fillStyle = 'rgba(30,8,40,.3)';
  ctx.fillRect(0, 0, W, top);
  ctx.fillRect(0, bottom, W, H - bottom);
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1;
  for (const y of [top, bottom]) {
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
  }
  ctx.font = '600 11px system-ui';
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  ctx.fillText('เพดานที่บินไปเก็บถึง', 8, top - 5);
  ctx.fillText('ต่ำสุดที่บินไปเก็บถึง', 8, bottom + 14);

  // เลนสามเลนของแบบสุ่มเดิม — ไว้อ้างอิง (แม่เหล็กของเกมก็วางตามเลนนี้)
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  ctx.setLineDash([2, 6]);
  for (const y of [118, 186, 254]) {
    ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke();
  }
  ctx.setLineDash([]);

  // แม่เหล็กที่เกมโปรยให้เอง (ย้ายไม่ได้) — ดูดของรอบตัว ของที่วางใกล้แม่เหล็กจึงเก็บง่ายกว่า
  const mags = buildBonusMagnets(BONUS_GEO.catAt, BONUS_GEO.span, SPEED.run)
    .map((m) => ({ ...m, x: m.x - BONUS_GEO.fieldAt }));
  ctx.globalAlpha = 0.55;
  drawMagnets(ctx, mags, cam, tick);
  ctx.globalAlpha = 1;

  // เส้นเริ่มบิน / เส้นที่ปลาพาลงมาส่ง
  for (const [x, label, col] of [
    [0, 'เริ่มบิน — แมวอยู่ตรงนี้ตอนโผล่บนฟ้า', 'rgba(127,227,218,.95)'],
    [BONUS_LEN, 'ปลาพาลงมาส่ง — ของหลังเส้นนี้เก็บไม่ได้', 'rgba(255,143,184,.95)'],
  ]) {
    const sx = x - cam;
    if (sx < -200 || sx > W + 20) continue;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + 0.5, 0); ctx.lineTo(sx + 0.5, H); ctx.stroke();
    ctx.fillStyle = col;
    ctx.fillText(label, sx + 6, H - 10);
  }
  ctx.restore();
}

/** ตรวจท่อนโบนัส — บนฟ้าบินขึ้นลงได้อิสระ จึงตรวจแค่ว่าแต่ละเม็ดอยู่ในช่วงที่บินไปถึงไหม */
function runBonusCheck() {
  const d = doc();
  const sc = build(d);
  const out = sc.fish.filter((f) => {
    const [a, b] = bonusBand(f.r);
    return f.x < -f.r || f.x > BONUS_LEN || f.y < a || f.y > b;
  });
  sim = {
    frames: [], missed: out, eatAt: [], death: null, missedPress: [],
    total: sc.fish.length, got: sc.fish.length - out.length,
    clear: new Map(), scene: { ...sc, width: d.width }, items: [], itemAt: [], events: [],
  };
  const ok = sc.fish.filter((f) => !out.includes(f));
  const pts = ok.reduce((s, f) => s + treatOf(f.kind).points, 0);
  const count = {};
  for (const f of sc.fish) count[f.kind || 'fish'] = (count[f.kind || 'fish'] || 0) + 1;
  const names = { jelly: 'เยลลี่', fish: 'ปลา', kibble: 'เม็ดส้ม', shrimp: 'กุ้งทอง', crystal: 'คริสตัลดาว' };
  const rows = [
    `<b>ท่อนโบนัส “${esc(d.name)}”</b> — บินผ่านได้ ${BONUS_LEN}px`,
    `ของกิน ${sc.fish.length} เม็ด: ` + Object.entries(count).map(([k, n]) => `${names[k] || k} ${n}`).join(' · '),
    out.length
      ? `<b class="warn">เก็บไม่ถึง ${out.length} เม็ด</b> — สูง/ต่ำเกินช่วงบิน หรือวางเลยจุดที่ปลาพาลง (คาดวงแดงไว้แล้ว)`
      : '<b class="ok">ทุกเม็ดอยู่ในช่วงที่บินไปเก็บถึง</b>',
    `คะแนนถ้าเก็บครบ ${pts.toLocaleString('en-US')} (ยังไม่รวมโบนัสสมบัติ)`,
  ];
  reportEl.innerHTML = rows.join('<br>');
}

/** โค้ดของท่อนโบนัส — แบบจัดวางหนึ่งแบบใน BONUS_LAYOUTS (พิกัดจริงของทุกเม็ด เรียงซ้ายไปขวา) */
function bonusCode(d) {
  const list = build(d).fish.slice().sort((a, b) => a.x - b.x);
  const lines = [];
  for (let i = 0; i < list.length; i += 6) {
    lines.push('      ' + list.slice(i, i + 6)
      .map((f) => `[${Math.round(f.x)}, ${Math.round(f.y)}, '${f.kind || 'fish'}']`).join(', ') + ',');
  }
  const name = d.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `// ① ต่อท้าย BONUS_LAYOUTS ใน src/bonus-layouts.js — มีหลายแบบ เกมสุ่มหยิบรอบละแบบ\n`
    + `  // ${d.name} — ${list.length} เม็ด\n`
    + `  {\n    name: '${name}',\n    treats: [\n${lines.join('\n')}\n    ],\n  },\n`;
}

/** ชื่อโซนบนหัวกลุ่มในกล่องเครื่องมือ — ลำดับนี้คือลำดับที่ขึ้นจริง */
const FOOD_ZONES = [
  ['run', '🏃 วิ่งเก็บ — ไม่ต้องกด', 'วิ่งผ่านก็ได้ของ · แถวต่ำใต้คานต้องหมอบ'],
  ['j1', '⤴ กระโดดครั้งเดียว', 'กดหนึ่งที เม็ดแรกของโค้ง = จุดกด'],
  ['j2', '⤴⤴ กระโดดสองชั้น', 'กดครั้งแรก แล้วกดซ้ำกลางอากาศ'],
  ['rare', '✦ ของหายาก', 'แถวที่โรยของพิเศษไว้แล้ว'],
];

/**
 * วางชุดทั้งชุดทีเดียว — นับเป็นการย้อนกลับก้าวเดียว (Ctrl+Z ครั้งเดียวหายทั้งชุด)
 * x0 = ขอบซ้ายของชุดในพิกัดท่อน · ของที่เกาะจุดกดไม่ต้องเลื่อน เพราะ x ของมันคิดจากจุดกดอยู่แล้ว
 */
function addSet(set, x0) {
  const d = doc();
  // ดันชุดให้อยู่ในท่อนเท่าที่ทำได้ — ชุดที่วางเลยขอบจะไปโผล่ในท่อนถัดไป (ดู strayItems)
  const left = Math.round(Math.max(0, Math.min(x0, d.width - set.width)));
  const items = set.make();
  // ป้ายชุด — ลากชิ้นไหนก็ย้ายทั้งชุด (ดู drag 'group') · แยกชุดได้จากแผงขวา
  const grp = uid();
  for (const it of items) {
    if (!it.link) it.x += left;
    it.grp = grp;
    it.grpName = set.label;
  }
  mutate((dd) => { dd.items.push(...items); });
  const first = items.find((it) => it.t === 'jump') || items[0];
  sel = first ? first.id : null;
  renderInspector();
  renderItemList();
  return items;
}

/**
 * ภาพตัวอย่างจิ๋วบนชิปชุด — วาดด้วยตัววาดของเกมเอง (drawTreats / drawObstacles)
 * ตัวที่เห็นบนชิปจึงเป็นหน้าตาเดียวกับที่จะวางลงสนาม ไม่ใช่รูปวาดแยกที่อาจไม่ตรงกัน
 * จุดสีชมพูบนพื้น = จุดกด (เลข 1 / 2 = กดครั้งที่เท่าไร)
 */
function paintSetThumb(canvas, set) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = canvas.clientWidth || 220;
  const cssH = canvas.clientHeight || 58;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const c = canvas.getContext('2d');
  const tmp = { ...blankDoc('ตัวอย่าง'), items: set.make() };
  const sc = build(tmp);
  const top = 120;                                  // เหนือยอดโค้งสองชั้นเล็กน้อย
  const s = Math.min(cssW / set.width, cssH / (GROUND_Y + 14 - top));
  c.setTransform(dpr * s, 0, 0, dpr * s, 0, -top * dpr * s);
  c.fillStyle = '#241838';
  c.fillRect(0, top, set.width, GROUND_Y + 14 - top);
  // พื้น (เว้นช่องหลุม)
  c.fillStyle = '#7A4A2E';
  c.fillRect(0, GROUND_Y, set.width, 14);
  c.fillStyle = '#241838';
  for (const p of sc.pit) c.fillRect(p.x, GROUND_Y, p.w, 14);
  drawObstacles(c, sc.obs, 0, stage().theme);
  if (!drawWeeklyFish(c, sc.fish, stage(), 0, 30)) drawTreats(c, asPlayed(sc.fish, stage()), 0, 30);
  // จุดกด
  sc.jumps.forEach((jx, i) => {
    c.fillStyle = '#FF7AB6';
    c.beginPath();
    c.arc(jx, GROUND_Y + 7, 7, 0, Math.PI * 2);
    c.fill();
  });
}

/**
 * ภาพตัวอย่างบนชิปทุกใบ (แบบ Canva — เห็นหน้าตาของก่อนหยิบ)
 *
 * วางชิ้นนั้นลงท่อนชั่วคราว → build() → วาดด้วยตัววาดของเกมชุดเดียวกับสนาม
 * แล้วตัดกรอบเฉพาะส่วนที่มีภาพ ย่อให้พอดีชิป — ไม่มีรูปวาดแยก หน้าตาจึงตรงกับที่วางจริงเสมอ
 * (เปลี่ยนภาพสิ่งกีดขวาง/ของกินในเกม ชิปเปลี่ยนตามเอง)
 *
 * ของตระกูลโค้ง (group arc) ต้องมีจุดกดให้เกาะ ไม่งั้น build() ไม่รู้ว่าโค้งเริ่มตรงไหน — ใส่จุดกดให้หนึ่งจุด
 * สิ่งกีดขวางชุดใหม่ใช้หน้าตาของด่านเจ้าของ ของอื่นใช้ด่านที่เลือกอยู่ (เปลี่ยนด่าน = วาดใหม่)
 */
const THUMB_H = 46;
const thumbScratch = document.createElement('canvas');
thumbScratch.width = W / 2;
thumbScratch.height = H / 2;

/** ภาพของระบบโหลปลา (ปลา ปลาปักเป้า ลูกสมุน) ชุดเดียวกับตอนเล่น */
let fishArt = false;
loadFishArt().then(() => { fishArt = true; if (typeof document !== 'undefined') paintKitThumbs(); }).catch(() => { /* ไม่มีภาพ = เหลือป้ายชื่อ */ });
/** ปลาในด่านผจญภัย · false = ด่านปกติหรือภาพยังไม่พร้อม ให้วาดแบบเดิม */
function drawWeeklyFish(c, list, st, cam, t) {
  if (!fishArt || !mapStage(st.id)) return false;
  for (const f of list) { const x = f.x - cam; if (!f.got && x > -30 && x < W + 30) drawGoldFish(c, x, f.y, f.r, { t, phase: f.x * 0.013 }); }
  return true;
}
/** ลูกสมุนป่วนที่มีระบบของตัวเอง (stage.foe) — ชื่อ ภาพหมุด และที่โล่งที่ต้องใช้ · long = ช่วงที่ตัวหนึ่งอยู่ในด่าน (ตัวถัดไปต้องห่างกว่านี้) */
const LOOK = [-1, 0.2], FOES = {
  blossom: { name: 'เจ้าปลีกล้วย', room: castRoom, need: MAGE.need, long: 6500, tag: (n) => `ร่ายเวทได้ราว ${n} ครั้ง`, few: (n) => `มีที่โล่งให้ร่ายเวทแค่ ${n} ครั้ง น้องต้องหลบให้ครบ ${MAGE.need} ครั้ง`, load: loadBlossom,
    draw: (c, x, t) => blossomReady() && drawBlossom(c, x, GROUND_Y, { pose: 'peek', t, look: LOOK }), mini: (c) => drawBlossom(c, 0, 14, { pose: 'laugh', s: 0.36, look: LOOK }) },
  flyer: { name: 'เจ้ากล้วยจอมบิน', room: dropRoom, need: 2, long: 8000, tag: (n) => `ทิ้งกล้วยได้ราว ${n} รอบ`, few: (n) => `มีที่โล่งให้ทิ้งกล้วยแค่ ${n} รอบ จากทั้งหมด ${FLYER.rounds.length} รอบ`, load: loadFlyer,
    draw: (c, x, t) => flyerReady() && drawFlyer(c, x, GROUND_Y - 48 + Math.sin(t * 0.07) * 4, { pose: 'hover', t, look: LOOK }), mini: (c) => drawFlyer(c, 0, 0, { pose: 'laugh', s: 0.4 }) },
  guard: { name: 'เจ้ากล้วยยาม', room: waveRoom, need: GUARD.need, long: 9000, tag: (n) => `เป่าแตรได้ราว ${n} ครั้ง`, few: (n) => `มีที่โล่งให้เป่าแตรแค่ ${n} ครั้ง น้องต้องหลบให้ครบ ${GUARD.need} ครั้ง`, load: () => Promise.all([loadGuard(), loadPost()]),
    draw: (c, x, t) => { if (!guardReady() || !postReady()) return; drawSentryBox(c, x, GROUND_Y + 2); drawGuard(c, x, GROUND_Y, { t, look: LOOK }); }, mini: (c) => drawGuard(c, 0, 15, { pose: 'laugh', s: 0.38, look: LOOK }) },
};
for (const q of Object.values(FOES)) q.load().then(() => { if (typeof document !== 'undefined') paintKitThumbs(); }).catch(() => { /* ไม่มีภาพ = เหลือป้ายชื่อ */ });
/** ลูกสมุนป่วนประจำด่านที่เปิดอยู่ (weekly-boss.js foe) */
const foeOf = (id = stage().id) => mapStage(id)?.foe;
function fishPin(c, kind, x, t = 0, foe = foeOf()) {
  if (kind === 'puffer') drawPuffer(c, x, PUFFER_Y, 18, { t });
  else if (FOES[foe]) FOES[foe].draw(c, x, t);
  else drawFishThief(c, x, GROUND_Y, { pose: 'tongue', t, s: 1.06 });
}
/** ด่านผจญภัย: ของกินทุกอย่างเป็นปลาชนิดเดียวเหมือนตอนเล่นจริง */
const asPlayed = (list, st) => (mapStage(st.id) ? list.map((f) => (f.kind ? { ...f, kind: undefined } : f)) : list);

function paintKitThumb(canvas, kit, src = null) {
  const d = { id: 'thumb', name: '', width: chunkW, kind: 'obstacle', diff: 1, items: [] };
  // src = ชิ้นจริงในท่อน (แผงเลเยอร์) — คัดลอกมาวางที่ x 300 ตัดการเกาะ/กลุ่มออก
  let it;
  if (src) {
    it = JSON.parse(JSON.stringify(src));
    it.id = 'th'; it.x = 300;
    delete it.link; delete it.grp; delete it.grpName; delete it.runTo;
  } else {
    it = kitItem(kit, 'th', 300);
    if (it.t === 'fishSky') it.lead = it.tail = 0;      // ภาพย่อโชว์แค่ลายบนฟ้า ตัวจะได้ใหญ่พอเห็น
  }
  if (kit.group === 'arc') {
    d.items.push({ id: 'thj', t: 'jump', group: 'jump', x: 300 });
    it.link = { id: 'thj', key: 'AT' };
  }
  if (kit.t !== 'pin') d.items.push(it);
  let sc;
  try { sc = build(d); } catch { return; }
  if (kit.t === 'fishSky' && !src) for (const f of sc.fish) f.r *= 1.45;      // ลายกว้าง ภาพย่อเลยเล็ก — ขยายเฉพาะตัวปลาให้เห็นชัด

  const own = kit.pal === 'prop' ? STAGES.find((s) => s.id === kit.stage) : null;
  const st = own || stage();
  const theme = st.theme;
  const pal = st.palette;
  const paint = (c) => {
    if (kit.t === 'pin') return fishPin(c, kit.kind, 300, 0, kit.foe);
    drawPlats(c, sc.plats || [], 0, pal, theme, GROUND_ART[st.backdrop]?.turf);
    drawObstacles(c, sc.obs, 0, theme);
    drawFallers(c, (sc.fallers || []).map((f) => ({ ...f, warn: 0, y: FALL_Y })), 0, theme);
    drawHazards(c, (sc.hazards || []).map((h) => (h.kind === 'bee' ? { ...h, y: HAZARD.bee.midY } : h.kind === 'geyser' ? { ...h, k: h.t ? 1 : 0.62 } : h)), 0, 0, pal);
    if (!drawWeeklyFish(c, sc.fish, st, 0, 30)) drawTreats(c, asPlayed(sc.fish, st), 0, 30);
    const byKind = new Map();
    for (const p of sc.pickups || []) {
      if (!byKind.has(p.kind)) byKind.set(p.kind, []);
      byKind.get(p.kind).push(p);
    }
    for (const [kind, list] of byKind) ITEM_DEFS[kind]?.draw(c, list, 0, 0);
    // จุดกด: หมุดชมพูบนพื้น + เส้นโค้งกระโดดจาง ๆ บอกว่าเป็น "จุดเริ่มกระโดด"
    if (kit.t === 'jump') {
      for (const jx of sc.jumps) {
        c.save();
        c.strokeStyle = 'rgba(255,143,184,.8)';
        c.lineWidth = 4;
        c.setLineDash([10, 9]);
        c.beginPath();
        c.moveTo(jx, GROUND_Y - 6);
        c.quadraticCurveTo(jx + A.JUMP_PEAK, GROUND_Y - 260, jx + A.JUMP_SPAN, GROUND_Y - 6);
        c.stroke();
        c.restore();
        c.fillStyle = '#FF7AB6';
        c.beginPath();
        c.arc(jx, GROUND_Y - 4, 13, 0, Math.PI * 2);
        c.fill();
      }
    }
  };

  // ── หากรอบของภาพ: วาดครึ่งขนาดบนผ้าใบร่าง แล้วไล่หาพิกเซลที่ไม่ใส ──
  const sc2 = thumbScratch.getContext('2d', { willReadFrequently: true });
  sc2.setTransform(1, 0, 0, 1, 0, 0);
  sc2.clearRect(0, 0, thumbScratch.width, thumbScratch.height);
  sc2.setTransform(0.5, 0, 0, 0.5, 0, 0);
  paint(sc2);
  const px = sc2.getImageData(0, 0, thumbScratch.width, thumbScratch.height).data;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let y = 0; y < thumbScratch.height; y++) {
    for (let x = 0; x < thumbScratch.width; x++) {
      if (px[(y * thumbScratch.width + x) * 4 + 3] > 16) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  // กลับเป็นพิกัดสนาม · หลุมไม่มีภาพของตัวเอง (เป็นช่องในพื้น) ใช้กรอบหลุมแทน
  let bx0 = x0 * 2, by0 = y0 * 2, bx1 = x1 * 2 + 2, by1 = y1 * 2 + 2;
  for (const p of sc.pit) {
    bx0 = Math.min(bx0, p.x - 30); bx1 = Math.max(bx1, p.x + p.w + 30);
    by0 = Math.min(by0, GROUND_Y - 40);
  }
  // ไอเท็มวาดเงา/ฐานแปะพื้นไว้ด้วย กรอบจากพิกเซลเลยยืดลงไปถึงพื้นจนตัวไอเท็มเหลือจุดจิ๋ว
  // ใช้กรอบของตัวไอเท็มเอง (itemBox ตัวเดียวกับที่ใช้คลิกเลือก) แทน
  if (kit.group === 'item') {
    const b = itemBox(d, it);
    const r = (ITEM_DEFS[kit.kind]?.r || 18) + 6;       // รัศมีตัวภาพ ไม่ใช่ระยะเก็บ (ซึ่งกว้างกว่ามาก)
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    bx0 = cx - r; bx1 = cx + r; by0 = cy - r; by1 = cy + r;
  }
  if (!Number.isFinite(bx0)) return;
  // ของที่ห้อยมาจากขอบบนของจอ (เถาวัลย์): ตัดสายยาว ๆ ออก เหลือช่วงปลายที่บอกว่าเป็นอะไร ไม่งั้นภาพย่อจนมองไม่เห็น
  if (kit.group === 'obs' && by0 < 8 && sc.obs.length) by0 = Math.max(by0, Math.min(...sc.obs.map((o) => o.y)) - 46);
  // เห็นพื้นเมื่อพื้นช่วยบอกความหมาย — สิ่งกีดขวาง (คานลอยเหนือพื้นแค่ไหน) หลุม และของที่อยู่ใกล้พื้น
  // ไอเท็ม/ของพิเศษลอยสูง ถ้าดึงพื้นเข้ามาด้วยภาพจะถูกย่อจนเหลือจุดเดียว
  const withGround = kit.group !== 'item' && (kit.group === 'obs' || sc.pit.length || GROUND_Y - by1 < 90);
  if (withGround) by1 = Math.max(by1, GROUND_Y + 12);
  const pad = 10;
  bx0 -= pad; bx1 += pad; by0 -= pad;
  const bw = bx1 - bx0;
  const bh = by1 - by0;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = canvas.clientWidth || (src ? 84 : 110);
  const cssH = canvas.clientHeight || (src ? 36 : THUMB_H);
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const c = canvas.getContext('2d');
  const s = Math.min(cssW / bw, cssH / bh);
  const ox = (cssW - bw * s) / 2 - bx0 * s;
  const oy = (cssH - bh * s) / 2 - by0 * s;
  c.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  // แถบพื้นตามสีของด่าน เว้นช่องหลุม
  if (withGround) {
    c.fillStyle = pal.ground || '#7A4A2E';
    c.fillRect(bx0, GROUND_Y, bw, 12);
    c.fillStyle = pal.crustTop || '#EFA657';
    c.fillRect(bx0, GROUND_Y, bw, 3);
    for (const p of sc.pit) c.clearRect(p.x, GROUND_Y, p.w, 13);
  }
  paint(c);
}

/**
 * วาดชิปทีละใบเมื่อมัน "มีขนาดจริง" แล้วเท่านั้น
 * ชิปในหมวดที่ซ่อนอยู่กว้าง 0 — ถ้าวาดตอนนั้นจะได้ภาพผิดสัดส่วน พอเปิดหมวดภาพจะยืดเบี้ยว
 * ResizeObserver ยิงตอนหมวดถูกเปิด (0 → กว้างจริง) และตอนแผงเปลี่ยนความกว้าง จึงวาดตรงขนาดเสมอ
 */
function paintThumbOne(cvs) {
  const kit = KIT[Number(cvs.dataset.k)];
  const w = Math.round(cvs.clientWidth);
  if (!kit || !w) return;
  paintKitThumb(cvs, kit);
  cvs.dataset.w = String(w);
}
const thumbRO = new ResizeObserver((entries) => {
  for (const e of entries) {
    const cvs = e.target;
    if (cvs.clientWidth && cvs.dataset.w !== String(Math.round(cvs.clientWidth))) paintThumbOne(cvs);
  }
});

// ── ภาพย่อของชิ้นในแผงเลเยอร์ ──
// วาดด้วย paintKitThumb ตัวเดียวกับชิปในกล่องเครื่องมือ แล้วเก็บเป็นรูปไว้ใช้ซ้ำ
// (คีย์ = หน้าตาของชิ้น + ด่าน ไม่รวมตำแหน่ง) ลากย้ายของจึงไม่ต้องวาดภาพย่อใหม่ทุกครั้ง
const layerThumbCache = new Map();
function layerThumb(it, d) {
  // แถวที่ "วิ่งไปจนถึงจุดกด" (runTo, n = 0) นับเม็ดจากระยะถึงจุดกด — ตัดการเกาะทิ้งแล้วจะเหลือ 0 เม็ด
  // นับเม็ดจริงจากท่อนก่อน แล้วใส่เป็นจำนวนตายตัวให้ภาพย่อ
  if (it.runTo && !it.n && d) {
    let cnt = 0;
    try { cnt = build(soloDoc(d, it)).fish.length; } catch { /* นับไม่ได้ก็ใช้ค่าเดิม */ }
    if (cnt) it = { ...it, n: cnt };
  }
  const st = stage();
  const { id, x, link, grp, grpName, runTo, ...shape } = it;
  const key = st.id + '|' + JSON.stringify(shape);
  let url = layerThumbCache.get(key);
  if (url !== undefined) return url;
  const kit = {
    t: it.t, group: it.group, kind: it.kind,
    pal: it.t === 'prop' ? 'prop' : '',
    stage: it.t === 'prop' ? PROP_OBSTACLES[it.kind]?.stage : undefined,
  };
  const cv = document.createElement('canvas');
  try { paintKitThumb(cv, kit, it); } catch { /* วาดไม่ได้ก็เว้นภาพว่าง */ }
  url = cv.width ? cv.toDataURL() : '';
  if (layerThumbCache.size > 400) layerThumbCache.clear();
  layerThumbCache.set(key, url);
  return url;
}

/** ภาพชุดจัดวาง — วาดใหม่ตามด่านที่เลือก (ด่านผจญภัยเป็นปลาทอง) */
function paintSetThumbs() {
  document.querySelectorAll('#kitFood .chip.set canvas').forEach((cvs) => paintSetThumb(cvs, SETS[Number(cvs.dataset.s)]));
  for (const el of document.querySelectorAll('#kitFood .chip.set')) el.style.display = SETS[Number(el.querySelector('canvas').dataset.s)].rare && mapStage(stage().id) ? 'none' : '';
}
/** วาดภาพตัวอย่างชิปทั้งหมดใหม่ — ตอนสร้างกล่องเครื่องมือ และตอนเปลี่ยนด่าน (หน้าตาของเปลี่ยนตามด่าน) */
function paintKitThumbs() {
  paintSetThumbs();
  for (const cvs of document.querySelectorAll('canvas.kit-thumb')) {
    delete cvs.dataset.w;          // ใบที่ยังซ่อนอยู่จะถูกวาดใหม่ตอนหมวดเปิด
    paintThumbOne(cvs);
    thumbRO.observe(cvs);
  }
  // กลุ่มที่พับอยู่ (<details> ของด่านอื่น / โซนของกิน) — กางออกแล้วขนาดชิปไม่เปลี่ยน
  // ResizeObserver จึงไม่ยิง ต้องวาดตอนกางเอง
  for (const det of document.querySelectorAll('#kitPane details')) {
    if (det.dataset.thumbs) continue;
    det.dataset.thumbs = '1';
    det.addEventListener('toggle', () => {
      if (!det.open) return;
      requestAnimationFrame(() => det.querySelectorAll('canvas.kit-thumb').forEach((c) => {
        delete c.dataset.w;
        paintThumbOne(c);
      }));
    });
  }
}

const FOOD_T = new Set(['fishRun', 'fishJump', 'fishDouble', 'arcMid', 'arcHigh', 'fishWave', 'fishLow', 'fishFlake', 'fishDots', 'fishSky']);
const NEEDS_TWO = new Set(['fishJump', 'fishDouble', 'arcMid', 'arcHigh', 'fishWave']);
// ช่อเกล็ดหิมะผูกกับยอดโค้งของจุดกระโดด จึงวางเดี่ยว ๆ ได้โดยไม่ต้องบอกจำนวนเม็ด

// ─────────────────────────────────────────────────────────────
// เอกสาร
// ─────────────────────────────────────────────────────────────
const STORE_KEY = 'meowzing:editor:chunks';
let docs = [];
let cur = 0;
let sel = null;         // id ของชิ้นที่เลือก
/**
 * ชิ้นที่เลือกเพิ่มด้วย Shift+คลิก (นอกจาก sel ซึ่งเป็นชิ้นหลักที่แผงขวาโชว์)
 * ปล่อย Shift แล้วยังเลือกค้าง — ลาก / G / ลูกศร / Delete ทำกับทุกชิ้นพร้อมกัน
 * Ctrl+J รวมเป็นกลุ่ม (ใช้ป้าย grp ชุดเดียวกับชุดจัดวางสำเร็จ) · Ctrl+K ยกเลิกกลุ่ม
 */
const multi = new Set();
let undoStack = [];
let redoStack = [];
let nextId = 1;

/** โหมดกับด่านล่าสุดที่เปิดไว้ — ครั้งแรก = โหมดทั้งด่านของด่านประจำสัปดาห์ (งานจัดแมพตอนนี้) */
const LAST_KEY = 'meowzing:editor:last';
const last = (() => { try { return JSON.parse(localStorage.getItem(LAST_KEY)) || {}; } catch { return {}; } })();
function saveLast() {
  try { localStorage.setItem(LAST_KEY, JSON.stringify({ mode: view.mode, stage: stage().id })); } catch { /* ไม่เป็นไร */ }
}

const view = {
  cam: -100,
  stage: Math.max(0, STAGES.findIndex((s) => s.id === (last.stage || WEEKLY_STAGES[0].id))),
  refIdx: -1,           // >= 0 = กำลังดูท่อนเดิมของเกม (แก้ไม่ได้)
  arcs: true,
  next: true,
  grid: false,
  xray: true,           // ทางเข้าด่าน: ผนังหน้าอาคารจางไว้ให้เห็นข้างในตอนวางของ
  mode: 'chunk',        // 'chunk' = แก้ท่อนเดียว · 'stage' = จัดลำดับท่อนทั้งด่าน
  slot: 0,              // ท่อนที่เลือกอยู่บนไทม์ไลน์ (โหมดทั้งด่าน)
};

/**
 * ตอนนี้แก้ของในสนามได้ไหม
 *
 * ดูท่อนเดิมของเกม = ไม่ได้ ของพวกนั้นเป็นโค้ดใน level.js ไม่ใช่เอกสาร
 * โหมดทั้งด่าน = ได้เฉพาะท่อนที่กด "แก้ท่อนนี้ให้เป็นของฉัน" ไปแล้ว
 *   ท่อนที่ยังเป็นแพตเทิร์นของเกมอยู่ก็ยังแก้ไม่ได้เหมือนเดิม — แต่แปลงเป็นของเราได้ทุกท่อน
 */
function editing() {
  if (view.refIdx >= 0) return false;
  if (view.mode === 'stage') return !!slotDoc();
  return true;
}

function locked() { return !editing(); }

/**
 * กล้องในพิกัดของ "เอกสาร" ไม่ใช่พิกัดโลก
 *
 * โหมดท่อนเดี่ยววาดเอกสารไว้ที่ x=0 สองค่านี้จึงเท่ากัน
 * แต่โหมดทั้งด่านวางเอกสารไว้กลางด่าน (เช่น x=5016) การชี้เมาส์กับกรอบของชิ้นที่เลือก
 * ต้องหักระยะนั้นออกก่อน ไม่งั้นจะจับของผิดชิ้นไปทั้งท่อน
 */
function editOff() {
  if (view.mode !== 'stage' || !slotDoc()) return 0;
  const s = stageScene().slots[view.slot];
  return s ? s.x : 0;
}

function docCam() { return view.cam - editOff(); }

function uid() { return 'i' + (nextId++); }

function blankDoc(name) {
  return {
    // เลขประจำตัวของเอกสาร — ลำดับท่อนของด่านชี้มาที่ตัวนี้ ({ d: 'i12' })
    // ถ้าใช้ตำแหน่งใน array แทน พอลบท่อนอื่นทิ้งลำดับด่านจะชี้ผิดตัวทันที
    id: uid(),
    name: name || 'ท่อนใหม่',
    width: chunkW,
    kind: 'obstacle',
    diff: 3,
    items: [],
  };
}

/**
 * เอกสารที่กำลังแก้อยู่
 *
 * โหมดทั้งด่านคืนเอกสารของ "ท่อนที่เลือกบนไทม์ไลน์" ไม่ใช่ท่อนที่เลือกในช่องท่อน
 * ทำแบบนี้แล้วเครื่องมือแก้ของทั้งชุด (ลาก ดูดเข้าเกาะ ปุ่มลัด แผงขวา) ใช้ได้ทันที
 * โดยไม่ต้องแก้อะไรเลย เพราะทุกตัวถามหาเอกสารผ่านทางนี้ทางเดียว
 */
function doc() {
  if (view.mode === 'stage') {
    const d = slotDoc();
    if (d) return d;
  }
  return docs[cur];
}

function docById(id) { return docs.find((q) => q.id === id); }

/** เอกสารของท่อนที่เลือกบนไทม์ไลน์ — null = ท่อนนั้นยังเป็นแพตเทิร์นของเกม แก้ไม่ได้ */
function slotDoc() {
  const r = routes[stage().id];
  const s = r && r[view.slot];
  return s && s.d ? docById(s.d) : null;
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) docs = JSON.parse(raw);
  } catch { docs = []; }
  if (!Array.isArray(docs) || !docs.length) docs = [seedDoc()];
  // เลข id ต้องเดินต่อจากของเดิม ไม่งั้นชิ้นใหม่จะไปทับ id เก่า
  for (const d of docs) {
    for (const it of d.items || []) {
      const n = parseInt(String(it.id).slice(1), 10);
      if (n >= nextId) nextId = n + 1;
    }
    const n = parseInt(String(d.id || '').slice(1), 10);
    if (n >= nextId) nextId = n + 1;
  }
  // เอกสารที่บันทึกไว้ก่อนมีระบบลำดับท่อน ยังไม่มีเลขประจำตัว แจกให้ตรงนี้
  for (const d of docs) if (!d.id) d.id = uid();
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(docs));
    saveFailed(false);
  } catch { saveFailed(true); }
}

/**
 * บันทึกลงเครื่องไม่ผ่าน (ที่เก็บของเบราว์เซอร์เต็ม) — ต้องเห็น ห้ามเงียบ
 * เดิมกลืนข้อผิดพลาดทิ้ง ("เต็มก็ช่าง") งานที่ทำต่อจากนั้นอยู่แค่ในแท็บ พอรีโหลดก็หายทั้งหมด
 * ตอนนี้ขึ้นแถบแดงค้างไว้บนสุด บอกให้กด "บันทึกไฟล์" เก็บงานไว้ก่อนปิดหน้า
 */
function saveFailed(on) {
  let bar = document.getElementById('saveFailBar');
  if (!on) { if (bar) bar.remove(); return; }
  if (bar) return;
  bar = document.createElement('div');
  bar.id = 'saveFailBar';
  bar.className = 'savefail';
  bar.innerHTML = '⚠ บันทึกลงเครื่องไม่ได้ (ที่เก็บของเบราว์เซอร์เต็ม) — งานตอนนี้ยังไม่ถูกเก็บ '
    + '<b>กด “บันทึกไฟล์” ก่อนปิดหรือรีโหลดหน้านี้</b> '
    + '<button type="button" class="btn" id="saveFailDl">บันทึกไฟล์เลย</button>';
  document.body.prepend(bar);
  bar.querySelector('#saveFailDl').onclick = () => document.getElementById('dlJson').click();
}

// ─────────────────────────────────────────────────────────────
// ลำดับท่อนของแต่ละด่าน — ของโหมด "ทั้งด่าน"
//
// ── ทำไมต้องเก็บเอง ──
// เกมสร้างลำดับนี้สดทุกครั้งที่เริ่มด่าน (Level.routeFor → composeRoute สุ่มใหม่)
// ซึ่งดีสำหรับคนเล่น แต่จัดแมพด้วยมือไม่ได้เลย เพราะสิ่งที่เห็นบนจอรอบนี้
// ไม่ใช่สิ่งที่ผู้เล่นจะเจอรอบหน้า หน้านี้จึง "ตรึง" ผลครั้งแรกไว้เป็นของตัวเอง
// แก้ทีละท่อนได้ แล้วตอนจบค่อยส่งออกเป็น route: [...] ให้ stages.js ใช้ตรง ๆ
//
// จำนวนท่อนล็อกตามที่ด่านตั้งไว้ (segments) — เพิ่มลบท่อนไม่ได้ในหน้านี้
// เพราะความยาวด่านผูกกับจังหวะของทั้งตา (ทางเข้าด่านถัดไปโผล่ที่ระยะไหน)
// ซึ่งเป็นเรื่องของ stages.js ไม่ใช่ของคนจัดลำดับท่อน
// ─────────────────────────────────────────────────────────────
const ROUTE_KEY = 'meowzing:editor:routes';
let routes = {};

const deep = (o) => JSON.parse(JSON.stringify(o));

/** ชื่อไทยของชนิดท่อน — ใช้ทั้งบนไทม์ไลน์ แถบข้าง และในโค้ดที่ส่งออก */
const KIND_TH = {
  safe: 'ทางโล่ง',
  recovery: 'ช่วงพัก',
  obstacle: 'มีของหลบ',
  challenge: 'ท่อนยาก',
};

/** ของที่ระบบโรยให้ทั้งท่อน (ดู sprinklePickups ใน level.js) — ไอคอนไว้โชว์บนไทม์ไลน์ */
const SPRINKLE = [
  ['letter', '✉', 'ตัวอักษร'],
  ['shrimp', '🦐', 'กุ้งทอง'],
  ['nip', '🌿', 'หญ้าแมว (สปีด)'],
  ['can', '🥫', 'กระป๋อง (ตัวโต)'],
  ['shield', '🛡', 'โล่'],
  ['magnet', '🧲', 'แม่เหล็ก'],
];

function loadRoutes() {
  try { routes = JSON.parse(localStorage.getItem(ROUTE_KEY)) || {}; } catch { routes = {}; }
  if (!routes || typeof routes !== 'object') routes = {};
}

function saveRoutes() {
  try { localStorage.setItem(ROUTE_KEY, JSON.stringify(routes)); } catch { saveFailed(true); }
}

/** ลำดับท่อนที่กำลังแก้อยู่ของฉากหนึ่ง — ครั้งแรกดึงจากเกมมาตรึงไว้ */
/** เส้นทางลองระบบที่ฉากป่ากล้วยกับริมแม่น้ำเคยใช้ก่อนมีแมพตั้งต้นจริง — ร่างที่ยังไม่ได้แก้เลยให้เปลี่ยนเป็นของใหม่ */
const OLD_ROUTE = { jungle: '[{"p":0},{"p":2},{"p":0}]', river: '[{"p":0},{"p":3},{"p":0}]' };
const staleRoute = (st) => !!OLD_ROUTE[st.id] && JSON.stringify(routes[st.id]) === OLD_ROUTE[st.id];
function routeOf(st) {
  if (staleRoute(st)) { delete routes[st.id]; delete pins[st.id]; }
  if (!Array.isArray(routes[st.id]) || !routes[st.id].length) {
    const m = cleanMap(SAVED_MAP[st.id], st.id);
    if (m) { routes[st.id] = takeRoute(m); pins[st.id] = deep(m.pins); save(); savePins(); }
    else routes[st.id] = deep(Level.routeFor(st) || []);
    saveRoutes();
  }
  return routes[st.id];
}

// ── ของที่ปักไว้กับด่านประจำสัปดาห์ (ดาว ไอเทม ลานมินิเกม) — { step, x } ระยะจริงจากหัวท่อน ดู weekly-map.js ──
const PIN_KEY = 'meowzing:editor:pins';
let pins = {};
function loadPins() {
  try { pins = JSON.parse(localStorage.getItem(PIN_KEY)) || {}; } catch { pins = {}; }
}
function savePins() {
  try { localStorage.setItem(PIN_KEY, JSON.stringify(pins)); } catch { saveFailed(true); }
}
const foeSeen = new Set();
function pinsOf(st = stage()) {
  if (!mapStage(st.id)) return null;
  const route = routeOf(st);
  if (!pins[st.id] || !pins[st.id].puffers) {      // แมพที่จัดไว้ก่อนมีระบบโหลปลา = เติมจุดให้ ของเดิมไม่ขยับ
    const base = defaultPins(st.id, route, liveRoute(route, docById)), old = pins[st.id];
    pins[st.id] = old ? { ...old, puffers: base.puffers, thieves: base.thieves } : base; savePins();
  } else if (FOES[foeOf(st.id)] && !foeSeen.has(st.id)) {          // ร่างที่เปิดไว้ก่อนด่านนี้มีลูกสมุนของตัวเอง: หมุดลูกสมุนยังอยู่จุดเดิมเป๊ะ (ไม่เคยขยับ) = ใช้จุดใหม่ · ขยับแล้ว = ไม่แตะ
    foeSeen.add(st.id); const p = pins[st.id], steps = liveRoute(route, docById);
    if (JSON.stringify(p.thieves) === JSON.stringify(autoFish(st.id, steps, p, null).thieves)) { p.thieves = autoFish(st.id, steps, p).thieves; savePins(); }
  }
  return pins[st.id];
}
/** ทุกหมุดเป็นรายการเดียว: [ชนิด, หมุด] */
function pinList(p = pinsOf()) {
  return p ? [...p.stars.map((q) => ['star', q]), ...(p.itemAt ? [['item', p.itemAt]] : []), ...(p.glade ? [['glade', p.glade]] : []), ...(p.puffers || []).map((q) => ['puffer', q]), ...(p.thieves || []).map((q) => ['thief', q])] : [];
}
const FISH_PINS = { puffer: 'puffers', thief: 'thieves' }, PIN_NAME = { puffer: 'ปลาปักเป้า', thief: 'ลูกสมุนแย่งปลา' };
const pinName = (kind) => (kind === 'thief' && FOES[foeOf()]?.name || PIN_NAME[kind]);
let roomMemo = { sc: null, map: null };
/** ลูกสมุนที่ปักตรงนี้ มีที่โล่งให้ป่วนได้ราวกี่ครั้งก่อนถึงลานมินิเกม */
function roomFrom(q) {
  const sc = stageScene(), p = pinsOf(), x = pinX(q), end = p.glade ? pinX(p.glade) + gladeOf(stage().id).from : sc.width, key = x + '|' + end; if (roomMemo.sc !== sc) roomMemo = { sc, map: new Map() };
  if (!roomMemo.map.has(key)) roomMemo.map.set(key, FOES[foeOf()].room({ obstacles: sc.obs, pits: sc.pit, plats: sc.plats, hazards: sc.hazards }, x, end, [...p.stars, ...(p.itemAt ? [p.itemAt] : [])].map((v) => ({ x: pinX(v) })))); return roomMemo.map.get(key);
}
let selPin = null;      // หมุดที่เลือกอยู่ (เฉพาะชนิดที่เพิ่ม/ลบได้) — { kind, q }
/** วางหมุดใหม่ที่ระยะ wx ของด่าน */
function addPin(kind, wx) {
  const p = pinsOf(); if (!p || p[FISH_PINS[kind]].length >= 12) return null;
  pushUndo(); const q = {}; movePin(q, wx); pinsOf()[FISH_PINS[kind]].push(q); clearSel(); selPin = { kind, q }; return q;
}
function movePin(q, wx) { const x = Math.max(0, Math.min(stageScene().width - 1, wx)); q.step = slotAt(x); q.x = Math.round(x - stageScene().slots[q.step].x); }
function delPin() { pushUndo(); const l = pinsOf()[FISH_PINS[selPin.kind]]; l.splice(l.indexOf(selPin.q), 1); selPin = null; pinsDone(); }
function pinsDone() { savePins(); syncHistoryBtns(); ED.onChange?.(); }
/** ฉากหลังของด่านรายสัปดาห์ในหน้านี้เว้นลานมินิเกมให้โล่งและไล่ช่วงตามความยาวด่านจริงเหมือนในเกม
 *  (ด่านแพใช้ค่ากลาง เพราะฉากในเกมเลื่อนเพิ่มเองระหว่างอยู่บนแพ หน้านี้ไม่มีช่วงนั้น) */
function backdropSpan() {
  const g = view.mode === 'stage' ? pinsOf()?.glade : null;
  return g && !gladeOf(stage().id)?.shift ? sceneSpan(stage().id, pinX(g), stageScene().width) : undefined;
}
const pinX = (q) => { const s = stageScene().slots[Math.min(q.step, stageScene().slots.length - 1)]; return s.x + q.x; };

/** สุ่มลำดับใหม่ด้วยกฎเดียวกับเกม — ด่านที่เขียน route มือไว้จะได้ของเดิมคืน */
function rerollRoute(st) {
  pushUndo();
  routes[st.id] = st.pool ? deep(composeRoute(st.pool, st.segments || 20)) : deep(st.route || []);
  saveRoutes();
  stageDirty();
}

/**
 * เอกสารตั้งต้นของท่อนทางเข้า — ของชุดเดียวกับ GATES[id].chunk ในเกมตอนนี้
 * (ตรวจแล้วว่า build() ของเอกสารนี้ได้ตำแหน่งเม็ดตรงกับ chunk(0) ทุกเม็ด)
 * ทางเข้าที่ยังไม่มีชุดตั้งต้นจะเริ่มจากท่อนว่าง
 */
function gateStarter(id) {
  const def = GATES[id];
  if (!def) return [];
  const L = def.layout;
  const doorIn = L.approach;
  const doorOut = doorIn + L.interior;
  const row = (x, endX) => ({ id: uid(), t: 'fishRun', group: 'free', x: Math.round(x), n: Math.floor((endX - x) / 34), gap: 34 });

  if (id === 'garden') {
    const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 720 };
    const after1 = Math.round(j1.x + A.JUMP_SPAN + 30);
    return [
      j1,
      row(140, doorIn - 40),
      { id: uid(), t: 'fishWave', group: 'free', x: doorIn + 100, n: 16, gap: 34, humps: 3, top: 'shrimp' },
      { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j1.x + 41 },
      row(after1, doorOut + 200),
    ];
  }
  if (id === 'beach') {
    const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 860 };
    const after1 = Math.round(j1.x + A.JUMP_SPAN + 30);
    return [
      j1,
      row(140, doorIn - 40),
      { id: uid(), t: 'fishWave', group: 'free', x: doorIn + 90, n: 14, gap: 34, humps: 3, top: 'shrimp' },
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j1.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j1.x + 41 },
      row(after1, doorOut + 200),
    ];
  }
  if (id === 'snow') {
    const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 560 };
    const j2 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 2040 };
    const after1 = Math.round(j1.x + A.JUMP_SPAN + 30);
    const after2 = Math.round(j2.x + A.JUMP_SPAN + 30);
    return [
      j1, j2,
      row(140, doorIn - 40),
      row(doorIn + 80, j1.x - 60),
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j1.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'fishWave', group: 'free', x: after1, n: 20, gap: 34, humps: 4 },
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j2.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j2.x + 41 },
      row(after2, doorOut + 200),
    ];
  }
  if (id === 'space') {
    const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 620 };
    const j2 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 1900 };
    const after1 = Math.round(j1.x + A.JUMP_SPAN + 30);
    const after2 = Math.round(j2.x + A.JUMP_SPAN + 30);
    return [
      j1, j2,
      row(140, doorIn - 40),
      row(doorIn + 90, j1.x - 60),
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j1.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'fishWave', group: 'free', x: after1, n: 16, gap: 34, humps: 3 },
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j2.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j2.x + 41 },
      row(after2, doorOut + 200),
    ];
  }
  if (id === 'cavern') {
    const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 820 };
    const after1 = Math.round(j1.x + A.JUMP_SPAN + 30);
    return [
      j1,
      row(140, doorIn - 40),
      row(doorIn + 90, j1.x - 60),
      { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j1.id, key: 'AT' }, top: 'shrimp' },
      { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j1.x + 41 },
      row(after1, doorOut + 200),
    ];
  }
  if (id !== 'kitchen') return [];
  const j1 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 260 };
  const j2 = { id: uid(), t: 'jump', group: 'jump', x: doorIn + 700 };
  const after1 = j1.x + A.JUMP_SPAN + 30;
  const after2 = j2.x + A.JUMP_SPAN + 30;
  return [
    j1, j2,
    row(140, doorIn - 40),
    { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j1.id, key: 'AT' }, top: 'shrimp' },
    row(after1, j2.x - 40),
    row(after2, doorOut + 200),
    { id: uid(), t: 'item', kind: 'potion', group: 'item', x: j2.x + 41 },
  ];
}

/** ท่อนตัวอย่างตอนเปิดครั้งแรก — เป็นท่อนที่ 1 ของเกมเป๊ะ ๆ ไว้ให้ดูเป็นแบบ */
function seedDoc() {
  const d = blankDoc('ตัวอย่าง: หนามเดี่ยวกลางโค้ง');
  const j = { id: uid(), t: 'jump', group: 'jump', x: 230 };
  d.items = [
    j,
    { id: uid(), t: 'spike', group: 'obs', x: 0, link: { id: j.id, key: 'HALF' } },
    { id: uid(), t: 'fishRun', group: 'free', x: 40, n: 0, gap: 34, runTo: j.id },
    { id: uid(), t: 'fishJump', group: 'arc', x: 0, n: 11, link: { id: j.id, key: 'AT' } },
  ];
  d.kind = 'obstacle';
  d.diff = 2;
  return d;
}

// ─────────────────────────────────────────────────────────────
// จากเอกสาร → ของจริงในเกม
// ─────────────────────────────────────────────────────────────
// พื้นเหยียบได้: รูปผิว (platTop/highestTop) กับการหาที่ยืน (footing) มาจาก level.js
// ตัวเดียวกับที่เกมใช้ — หน้านี้จึงไม่มีสูตรของตัวเองตามกฎของโปรเจกต์
const LEDGE_THICK = LEVEL.ledgeThick;

/**
 * ตั้งความสูงของแถวพื้นจากตำแหน่ง y ที่ลากมา
 * ใกล้ชั้นไหนภายใน LANE_SNAP = ดูดเข้าชั้นนั้น ที่เหลือเป็น "กำหนดเอง"
 */
function setRise(it, wantRise) {
  const r = Math.round(Math.max(-20, Math.min(260, wantRise)));
  const near = LANES.find(([, , v]) => v !== null && Math.abs(v - r) <= LANE_SNAP);
  if (near && near[0] === 'run') { delete it.lane; delete it.rise; return; }
  if (near) { it.lane = near[0]; it.rise = near[2]; return; }
  it.lane = 'custom';
  it.rise = r;
}

// ─────────────────────────────────────────────────────────────
// การวาด
// ─────────────────────────────────────────────────────────────
const cv = document.getElementById('view');
const ctx = cv.getContext('2d');
const strip = document.getElementById('strip');
const sctx = strip.getContext('2d');
/**
 * น้องที่วิ่งในผลจำลอง = น้องส้มตัวหลัก ลายเส้นใหม่ ท่าวิ่งชุดเดียวกับเกม (render/cat2-run.js) ขนาดเท่าในเกม
 * noPhoto: ไม่ใช้รูปหน้าที่เคยอัปโหลดไว้ในเครื่องนี้ (มีรูปหน้า = เกมกลับไปใช้ตัววาดเดิม)
 */
const skin = { ...SKINS[0], noPhoto: true };

let tick = 0;
let scene = null;       // ของจริงที่ build ไว้รอบล่าสุด
let sim = null;         // ผลการจำลอง
let scrubAt = -1;       // เฟรมที่กำลังดูอยู่ (-1 = ไม่แสดงแมว)
let playing = false;

function stage() { return STAGES[view.stage]; }

/** ท่อนอ้างอิงลำดับ i — เลยท้าย PATTERNS คือท่อนของทางเข้าด่าน (GATE_LIST) */
function refChunk(i) {
  return i < PATTERNS.length ? PATTERNS[i] : GATE_LIST[i - PATTERNS.length].chunk;
}
function refGate(i) {
  return i < PATTERNS.length ? null : GATE_LIST[i - PATTERNS.length];
}

function active() {
  // โหมดดูของเดิม: เอาผลจาก PATTERNS / ทางเข้าด่าน ตรง ๆ ไม่ผ่านเอกสาร
  if (view.refIdx >= 0) {
    const p = refChunk(view.refIdx)(0);
    const g = refGate(view.refIdx);
    // แบบที่เกมปูจริงตอนนี้: ขยายท่อน (MAP_SPREAD) แล้วลดความแน่นของกิน (FOOD_SPACING)
    // ลำดับเดียวกับ Level.spawnChunk — ท่อนนี้ดูอย่างเดียว แก้ไม่ได้ จึงแสดงผลจริงได้ตรง ๆ
    const refW = spreadChunk(p, 0, p.width || chunkW);
    p.fish = thinFood(p.fish);
    // ไอเท็มในท่อนเก็บแค่ชนิดกับ x — แปลงเป็นรูปร่างตอนเกิดจริงก่อนวาด
    const pickups = (p.pickups || []).filter((q) => !RETIRED_PICKUPS.has(q.kind)).map((q) => ({ ...PICKUPS[q.kind].make(q.x, 0), kind: q.kind }));
    return {
      ...p, pickups, fallers: p.fallers || [], hazards: [], plats: p.plats || [],
      width: refW, partial: !!p.partial, readonly: true, gate: g ? g.id : null,
    };
  }
  if (view.mode === 'stage') return stageScene();
  const d = doc();
  return { ...build(d), width: d.width, partial: !!d.partial, readonly: false, gate: d.gate || null };
}

// ─────────────────────────────────────────────────────────────
// ทั้งด่านต่อกันเป็นฉากเดียว
//
// ไม่ได้ต่อท่อนเอง แต่ให้ Level ตัวเดียวกับเกมเป็นคนปูให้ทีละท่อน (spawnChunk)
// ของที่ระบบโรยเอง — แม่เหล็ก ตัวอักษร หญ้าแมว กระป๋อง โล่ — จึงไปลงจุดเดียวกับในเกมเป๊ะ
// ถ้าต่อเอง ต้องลอกสูตร "หาที่โล่ง" มาไว้ในไฟล์นี้ ซึ่งผิดกฎข้อเดียวของหน้าออกแบบ
//
// ปูยี่สิบท่อนพร้อมไล่หาที่โล่งไม่ใช่งานที่ทำทุกเฟรมไหว จึงเก็บผลไว้
// แล้วล้างทิ้งเมื่อลำดับท่อนหรือฉากเปลี่ยน (stageDirty)
// ─────────────────────────────────────────────────────────────
let stageCache = null;

function stageDirty() {
  stageCache = null;
  ED.onChange?.();
  sim = null;
  scrubAt = -1;
  const el = document.getElementById('scrub');
  if (el) el.disabled = true;
}

function stageScene() {
  if (stageCache) return stageCache;

  const st = stage();
  const route = routeOf(st);

  // ── ท่อนที่เราแก้เอง ──
  // spawnChunk รองรับ step.fn อยู่แล้ว (ทางเข้าด่านใช้ช่องนี้) ท่อนของเราจึงเสียบตรงนี้ได้เลย
  // ผลคือของที่ระบบโรยให้ทั้งท่อน — กุ้ง เม็ดขนม แม่เหล็ก ตัวอักษร — ทำงานกับท่อนของเรา
  // ด้วยกฎชุดเดียวกับท่อนของเกมทุกประการ ไม่ต้องเขียนทางแยกไว้ในหน้านี้เลย
  const runRoute = liveRoute(route, docById);

  const lvl = new Level(runRoute);
  lvl.restartAt(0, runRoute, st.theme);
  // ในเกม Game เป็นคนบอกว่าตัวอักษรถัดไปคือตัวไหน ที่นี่ไล่วนไปเรื่อย ๆ ให้เห็นครบทุกตัว
  let li = 0;
  lvl.nextLetter = () => li++ % WORD.length;

  const slots = [];
  const jumps = [];
  const taps = [];
  const fallers = [];
  const hazards = [];

  for (let i = 0; i < route.length; i++) {
    const p = route[i].p;
    const own = route[i].d ? docById(route[i].d) : null;
    const x0 = lvl.nextChunkX;
    // เรียกแพตเทิร์นซ้ำเพื่ออ่าน "จุดกด" กับของพิเศษ ซึ่ง spawnChunk ไม่ได้เก็บไว้
    // (เกมไม่ต้องใช้ แต่หน้านี้ต้องวาดส่วนโค้งกระโดด) แพตเทิร์นคืนของใหม่ทุกครั้ง
    // ไม่มีผลข้างเคียง เรียกซ้ำจึงปลอดภัย
    const c = own ? { ...build(own, x0), exact: !!own.exact } : (PATTERNS[p] ? PATTERNS[p](x0) : { jumps: [] });
    // ขยายท่อนด้วยตัวเดียวกับ spawnChunk — จุดกด/ของพิเศษที่วาดที่นี่จึงตรงกับของที่เกมปูจริง
    spreadChunk(c, x0, (own ? own.width : c.width) || LEVEL.chunkW);
    lvl.spawnChunk();

    jumps.push(...(c.jumps || []));
    taps.push(...(c.taps || []));
    // ของพิเศษเก็บรูปร่างชุดเดียวกับที่ build() ทำให้ท่อนของเรา drawSpecials จะได้วาดได้เหมือนกัน
    for (const f of c.fallers || []) {
      fallers.push({ x: f.x, w: FALLER.w, h: FALLER.h, warn: f.warn === undefined ? FALLER.warnFrames : f.warn });
    }
    for (const h of c.hazards || []) {
      if (h.kind === 'bee') {
        const b = HAZARD.bee;
        const t = h.phase || 0;
        hazards.push({ kind: 'bee', x: h.x, w: b.w, h: b.h, y: b.midY + Math.sin(t) * b.amp, t });
      } else if (h.kind === 'geyser') {
        const b = HAZARD.geyser;
        hazards.push({ kind: 'geyser', x: h.x, w: b.w, h: b.base, y: GROUND_Y - b.base, t: h.phase || 0, k: 0, bubble: 0 });
      } else {
        const r = HAZARD.ball.r;
        hazards.push({ kind: 'ball', x: h.x, w: r * 2, h: r * 2, y: GROUND_Y - r * 2, spin: 0 });
      }
    }

    slots.push({ i, p, x: x0, w: lvl.nextChunkX - x0, doc: own ? own.id : null });
  }

  // ไอเท็มทุกกองรวมเป็นรายการเดียวแบบที่ drawItems กับ simulate ใช้
  const pickups = [
    ...lvl.nips.map((q) => ({ ...q, kind: 'nip' })),
    ...lvl.cans.map((q) => ({ ...q, kind: 'can' })),
    ...lvl.magnets.map((q) => ({ ...q, kind: 'magnet' })),
    ...lvl.shields.map((q) => ({ ...q, kind: 'shield' })),
    ...lvl.letters.map((q) => ({ ...q, kind: 'letter' })),
    ...lvl.potions.map((q) => ({ ...q, kind: 'potion' })),
  ].sort((a, b) => a.x - b.x);

  stageCache = {
    obs: lvl.obstacles,
    pit: lvl.pits,
    fish: lvl.fishes,
    jumps: jumps.sort((a, b) => a - b),
    taps,
    fallers,
    hazards,
    // พื้นเหยียบมาจาก Level ที่ปูไว้ ได้ทั้งท่อนของเกมและท่อนที่เราแก้เอง
    // ถ้าเก็บเองตรงนี้จะเห็นเฉพาะท่อนของเรา ท่อนของเกมจะกลายเป็นพื้นล่องหน
    plats: lvl.plats,
    pickups,
    width: lvl.nextChunkX,
    partial: false,
    get readonly() { return !editing(); },
    cached: true,         // ฉากนี้ไม่ได้สร้างใหม่ทุกเฟรม ใครแตะของในนี้ต้องคืนค่าเอง
    gate: null,
    slots,
  };
  return stageCache;
}

// ─────────────────────────────────────────────────────────────
// ทางเข้าด่าน — วาดอาคารด้วยภาพชุดเดียวกับเกม และสูตรจางผนัง/เปิดประตูตัวเดียวกับเกม
// ─────────────────────────────────────────────────────────────
function gateView(cam) {
  const def = scene && scene.gate && GATES[scene.gate];
  if (!def) return null;
  const m = gateMarks(def, 0);
  // มีผลจำลองอยู่ = ใช้ตำแหน่งแมวจำลอง ไม่งั้นใช้ตำแหน่งแมวตามกล้องเหมือนในเกม
  const f = sim && scrubAt >= 0 && sim.frames[scrubAt];
  const px = f ? f.cx : cam + PLAYER_X;
  const v = gateViewAt(m, cam, tick, px, doorOpenAt(px, m.doorIn), doorOpenAt(px, m.doorOut));
  if (view.xray) {
    v.facadeIn = Math.min(v.facadeIn, 0.22);
    v.facadeOut = Math.min(v.facadeOut, 0.22);
  }
  return { def, v, m };
}

/** เส้นประตูหน้า/หลัง และช่วงที่เกมจะสลับฉาก (วัดจากตำแหน่งแมว) */
function drawGateMarks(cam, g) {
  const { m, def } = g;
  const L = def.layout;
  ctx.save();
  ctx.font = 'bold 11px system-ui';
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = 'rgba(255,214,102,.8)';
  ctx.fillStyle = 'rgba(255,214,102,.95)';
  for (const [x, label] of [[m.doorIn, 'ทางเข้า'], [m.doorOut, 'ทางออก']]) {
    const sx = Math.round(x - cam) + 0.5;
    ctx.beginPath();
    ctx.moveTo(sx, 30);
    ctx.lineTo(sx, GROUND_Y + 40);
    ctx.stroke();
    ctx.fillText(label, sx + 4, GROUND_Y + 36);
  }
  ctx.setLineDash([]);
  // ช่วงที่แมวอยู่แล้วจอถูกปิดเต็ม = จุดที่เกมสลับฉากได้โดยผู้เล่นไม่เห็น
  const a = m.coverFrom + PLAYER_X - cam;
  const b = m.coverTo + PLAYER_X - cam;
  ctx.fillStyle = 'rgba(127,227,218,.28)';
  ctx.fillRect(a, GROUND_Y + 44, b - a, 10);
  ctx.fillStyle = 'rgba(127,227,218,.95)';
  ctx.fillText(`ช่วงสลับฉาก ${L.cover}px`, a, GROUND_Y + 68);
  ctx.restore();
}

/**
 * ความละเอียดผ้าใบหลัก (พิกเซลจริงต่อหน่วยเกม) — แบบเดียวกับผ้าใบเกม (fitDPR ใน main.js):
 * ขนาดที่เห็นบนจอ × devicePixelRatio เทียบกับ W ไม่ต่ำกว่า 1 · เพดาน 2 เท่า (= ระดับกราฟิก "สูง" ของเกม)
 * ลายเส้นน้องแบบใหม่กับเส้นขอบของในด่านจึงคมเท่าในเกม — พิกัดทุกอย่างยังเป็นหน่วยเกม W×H
 * (เมาส์แปลงพิกัดด้วย W / ความกว้างบนจอ ไม่ได้อ่านขนาดผ้าใบ จึงไม่กระทบ)
 */
function viewScale() {
  const k = Math.min(2, Math.max(1, ((cv.clientWidth || W) * (window.devicePixelRatio || 1)) / W));
  const w = Math.round(W * k);
  const h = Math.round(H * k);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  return k;
}

function draw() {
  tick++;
  const st = stage();
  const pal = st.palette;
  scene = active();
  const cam = view.cam;

  const px = viewScale();
  ctx.setTransform(px, 0, 0, px, 0, 0);
  ctx.clearRect(0, 0, W, H);
  // ท่อนโบนัส = ฟ้าเปิดโล่งชุดเดียวกับตอนบินในเกม (Game.drawBonus) ไม่มีพื้น ไม่มีทางเข้าด่าน
  const bonusView = isBonus();
  if (bonusView) {
    drawSky(ctx, cam, pal, true);
    drawClouds(ctx, cam, pal);
  } else {
    // ฉากหลังชุดเดียวกับเกม (ครัว สวน ถ้ำ ทะเล อวกาศ หิมะ) — ไม่ใช่ท้องฟ้ากับเนินรุ่นแรกแบบเดิม
    drawStageBackdrop(ctx, cam, st, pal, tick, backdropSpan());
    drawGround(ctx, scene.pit, cam, pal, GROUND_ART[st.backdrop]);
  }
  const gate = bonusView ? null : gateView(cam);
  if (gate) drawGateBack(ctx, gate.def, gate.v);
  if (!bonusView) drawPlats(ctx, scene.plats || [], cam, pal, st.theme, GROUND_ART[st.backdrop]?.turf);

  // ทั้งด่านมีจุดกดหลายสิบจุด วาดส่วนโค้งทุกจุดทุกเฟรมคือเปลืองเปล่า ๆ
  // เอาเฉพาะที่อยู่ใกล้จอพอจะมองเห็น เผื่อข้างละ 400px ให้เส้นที่เริ่มนอกจอยังต่อเนื่อง
  // ลายกระโดดสองชั้นมีจุดกดในตัว บอกด้วยจุดเล็กบนพื้นแทนเส้นโค้งกับธง สนามจะได้ไม่รก
  const taps = scene.taps || [];
  const nearJumps = scene.jumps.filter((j) => !taps.includes(j) && (view.mode !== 'stage' || (j > cam - 400 && j < cam + W + 400)));

  if (view.grid) drawGrid(cam);
  if (view.arcs) drawArcs(cam, nearJumps);

  // ของทุกชิ้นในด่านวาดเป็นชั้นเดียวพร้อมเส้นขอบ ชุดและลำดับเดียวกับ Game.drawWorld (ดู render/outline.js)
  // ยกเว้นเม็ดอาหารรูปปลา (TREATS.outline) วาดนอกชั้นเส้นขอบ · กล่องน้องแมว (outline: false) อยู่หน้าของกินทุกชนิด
  const sp = drawSpecials(cam);
  hideEaten();
  const [plainFish, rareTreats] = splitFish(asPlayed(scene.fish, st));
  const items = itemGroups();
  const lined = [...items].filter(([kind]) => ITEM_DEFS[kind]?.outline !== false).map(([, list]) => list);
  drawOutlined(ctx, (c) => {
    drawObstacles(c, scene.obs, cam, st.theme);
    drawFallers(c, sp.fl, cam, st.theme);
    drawHazards(c, sp.hz, cam, tick, st.palette);
    drawTreats(c, rareTreats, cam, tick);
    drawItems(c, items, cam, true);
  }, outlineSpans([scene.obs, sp.fl, sp.hz, rareTreats, ...lined], cam, W));
  if (!drawWeeklyFish(ctx, plainFish, st, cam, tick)) drawTreats(ctx, plainFish, cam, tick, WET_SCENES.has(st.backdrop));
  drawItems(ctx, items, cam, false);

  // เงาท่อนถัดไปมีไว้ดูรอยต่อของท่อนเดียว — ทั้งด่านเห็นรอยต่อจริงอยู่แล้วไม่ต้องเดา
  if (bonusView) drawBonusGuides(cam);
  else if (view.next && view.mode !== 'stage') drawGhost(cam, scene);
  if (view.mode === 'stage') { drawSlotBounds(cam, scene); drawPins(cam); }
  else if (!bonusView) drawBounds(cam, scene.width);
  if (view.arcs || view.mode !== 'stage') { drawJumpMarks(cam, nearJumps); drawTaps(cam, taps); }
  if (sim) drawSimMarks(cam);
  if (!scene.readonly) drawLaneGuides();
  if (!scene.readonly) drawSelection();
  if (!scene.readonly) drawLayerHover();
  drawCat(cam);
  drawObstacleFronts(ctx, scene.obs, cam);
  if (gate) {
    drawGateFront(ctx, gate.def, gate.v);
    drawGateMarks(cam, gate);
  }

  if (view.mode === 'stage') markHere(cam);
  drawStrip();
  edgePan();
  ED.onFrame?.();
  requestAnimationFrame(draw);
}

/**
 * ของพิเศษบนโต๊ะออกแบบ
 *
 * สองชิ้นนี้ต่างจากของอื่นตรงที่ "ขยับเอง" ภาพนิ่งภาพเดียวจึงบอกความจริงไม่ครบ
 *   ผึ้ง     แกว่งขึ้นลงตลอด — วาดแถบคลุมช่วงที่มันกวาดถึง จะได้เห็นว่าชนอะไรได้บ้าง
 *   ของร่วง  ตกเป็นเส้นตรงลงพื้นเสมอ — เส้นประบอกว่าจะไปลงตรงไหน
 * วาดเส้นช่วยตรงนี้ (อยู่หลังของทุกชิ้น) แล้วคืนตำแหน่งของที่จะวาดเฟรมนี้ { fl: ของร่วง, hz: ผึ้ง/ลูกบอล }
 * ตัวของวาดในชั้นเส้นขอบพร้อมสิ่งกีดขวาง (ดู draw) ด้วยฟังก์ชันเดียวกับเกมจริงเหมือนของทุกชิ้นบนหน้านี้
 */
function drawSpecials(cam) {
  // ── กำลังเลื่อนดูผลจำลอง: วาดตำแหน่งจริง ณ เฟรมนั้น ──
  const fr = sim && scrubAt >= 0 && sim.frames[scrubAt];
  if (fr && fr.hz && fr.hz.length === (scene.hazards || []).length && fr.fl.length === (scene.fallers || []).length) {
    // ของร่วงที่ยังไม่เข้าจอ ในเกมยังมองไม่เห็นอะไรเลย แต่ในหน้าออกแบบวาดเงาจาง ๆ ไว้ให้รู้ว่ามี
    return {
      fl: fr.fl.filter((q) => !q.off).map((q) => (q.hold ? { ...q, warn: FALLER.warnFrames } : q)),
      hz: fr.hz.filter((q) => !q.off),
    };
  }

  const fs = scene.fallers || [];
  const hs = scene.hazards || [];
  if (!fs.length && !hs.length) return { fl: [], hz: [] };

  ctx.save();
  for (const h of hs) {
    if (h.kind !== 'bee') continue;
    const b = HAZARD.bee;
    ctx.fillStyle = 'rgba(255,214,102,.12)';
    ctx.fillRect(h.x - cam - 6, b.midY - b.amp, h.w + 12, b.amp * 2 + b.h);
  }
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  for (const f of fs) {
    const x = Math.round(f.x - cam + f.w / 2) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, FALL_Y + f.h);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  ctx.restore();

  // ยังไม่ได้ตรวจด่าน: ผึ้งแกว่งโชว์ไปเรื่อย ๆ จากเฟสที่ตั้งไว้ ให้เห็นว่ามันขยับยังไง
  // สำเนาสำหรับวาดเท่านั้น: ของร่วง warn=0 คือ "ร่วงอยู่" ซึ่งเป็นท่าที่ผู้เล่นเห็นตอนต้องหลบจริง
  const b = HAZARD.bee;
  return {
    fl: fs.map((f) => ({ ...f, warn: 0, y: FALL_Y })),
    hz: hs.map((h) => (h.kind === 'bee'
      ? { ...h, y: b.midY + Math.sin(h.t + tick * b.speed) * b.amp }
      : h.kind === 'geyser' ? stepGeyser({ ...h }, tick * SPEED.run)
      : { ...h, spin: -tick * 0.05 })),
  };
}

/**
 * ไอเท็มตัวช่วยแยกตามชนิด (kind → รายการ) สำหรับวาดด้วยฟังก์ชันของเกม (ดู ITEM_DEFS.draw)
 * ตอนเลื่อนดูผลจำลอง ชิ้นที่แมวเก็บไปแล้ว ณ เฟรมนั้นจะหายไปเหมือนในเกม
 */
function itemGroups() {
  const ps = scene.pickups || [];
  const groups = new Map();
  if (!ps.length) return groups;
  const showSim = sim && scrubAt >= 0 && sim.itemAt.length === ps.length;
  ps.forEach((p, i) => {
    const got = showSim && sim.itemAt[i] <= scrubAt;
    if (!groups.has(p.kind)) groups.set(p.kind, []);
    groups.get(p.kind).push({ ...p, got });
  });
  return groups;
}

/** วาดไอเท็ม — lined = true: ชนิดที่อยู่ในชั้นเส้นขอบ (ทุกชนิดยกเว้น outline: false) · false: ชนิดที่วาดนอกชั้น */
function drawItems(c, groups, cam, lined) {
  for (const [kind, list] of groups) {
    const def = ITEM_DEFS[kind];
    if (def && (def.outline !== false) === lined) def.draw(c, list, cam, tick);
  }
}

// พื้นเหยียบวาดด้วย drawPlats() จาก render/platforms.js ตัวเดียวกับเกม

/**
 * เส้นบอกชั้น — โผล่เฉพาะตอนเลือกแถวพื้นอยู่ บอกว่าลากขึ้นลงแล้วจะไปดูดเข้าชั้นไหน
 * เส้นของชั้นที่แถวอยู่ตอนนี้เข้มกว่าเส้นอื่น
 */
function drawLaneGuides() {
  const it = sel && !locked() && byId(doc(), sel);
  if (!it || it.t !== 'fishRun' || it.lane === 'surface') return;
  const cur = it.lane || 'run';
  ctx.save();
  ctx.font = '11px system-ui';
  for (const [key, label, rise] of LANES) {
    if (rise === null) continue;
    const y = Math.round(A.RUN_Y - rise) + 0.5;
    const on = key === cur;
    ctx.strokeStyle = on ? 'rgba(255,143,184,.9)' : 'rgba(255,214,102,.35)';
    ctx.setLineDash(on ? [] : [4, 6]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    ctx.fillStyle = on ? '#FF8FB8' : 'rgba(255,214,102,.7)';
    ctx.fillText(label.replace(/ \(.*\)$/, ''), 8, y - 4);
  }
  if (cur === 'custom') {
    const y = Math.round(A.RUN_Y - (it.rise || 0)) + 0.5;
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,143,184,.9)';
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    ctx.fillStyle = '#FF8FB8';
    ctx.fillText(`กำหนดเอง ${it.rise}px`, 8, y - 4);
  }
  ctx.restore();
}

/** ความสูงที่วาดของร่วงบนโต๊ะออกแบบ — กลางอากาศ เห็นทั้งตัวของและเงาบนพื้น */
const FALL_Y = GROUND_Y - FALLER.h - 130;

/**
 * ซ่อนของที่เก็บไปแล้ว ณ เฟรมที่กำลังเลื่อนดู
 *
 * scene ถูกสร้างใหม่ทุกเฟรมจากเอกสารเดิม ลำดับเม็ดจึงตรงกับตอนจำลองเสมอ
 * แต่ถ้าเพิ่งแก้อะไรไปแล้วยังไม่ได้ตรวจใหม่ จำนวนจะไม่ตรง ตอนนั้นให้โชว์ทั้งหมด
 */
function hideEaten() {
  if (!sim || scrubAt < 0 || sim.eatAt.length !== scene.fish.length) {
    // ฉากของโหมดทั้งด่านถูกเก็บไว้ใช้ซ้ำ ไม่ได้สร้างใหม่ทุกเฟรมเหมือนท่อนเดี่ยว
    // ถ้าไม่คืนค่าตรงนี้ เม็ดที่เคยถูกกินตอนเลื่อนดูผลจำลองจะหายไปถาวร
    if (scene.cached) for (const f of scene.fish) f.got = false;
    return;
  }
  scene.fish.forEach((f, i) => { f.got = sim.eatAt[i] <= scrubAt; });
}

/** เส้นบอกระยะทุก 100px + เพดานกระโดดทั้งสองแบบ */
function drawGrid(cam) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.10)';
  ctx.lineWidth = 1;
  ctx.font = '10px system-ui';
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  const from = Math.floor(cam / 100) * 100;
  for (let x = from; x < cam + W; x += 100) {
    const sx = Math.round(x - cam) + 0.5;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, GROUND_Y);
    ctx.stroke();
    ctx.fillText(String(x), sx + 3, 12);
  }
  // เพดาน = ขอบบนของกล่องชนตอนลอยสูงสุด สูงกว่านี้คือข้ามไม่ได้แน่นอน
  const ceilOne = GROUND_Y - peakHeight(A.JUMP);
  const ceilTwo = GROUND_Y - peakHeight(A.JUMP_DBL);
  markCeil(ceilOne, 'rgba(127,227,218,.5)', 'เพดานกระโดดเดี่ยว');
  markCeil(ceilTwo, 'rgba(196,164,255,.5)', 'เพดานกระโดดสองชั้น');
  ctx.restore();

  function markCeil(y, color, text) {
    ctx.strokeStyle = color;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = color;
    ctx.fillText(text, 6, y - 4);
  }
}

/** ความสูงที่ "ขอบบนของตัว" ขึ้นไปถึง วัดจากพื้น */
function peakHeight(path) {
  let top = GROUND_Y;
  for (const p of path) top = Math.min(top, p.y - BODY.standH / 2);
  return GROUND_Y - top;
}

function drawArcs(cam, jumps) {
  ctx.save();
  ctx.lineWidth = 1.5;
  for (const j of jumps) {
    arc(A.JUMP, j, 'rgba(127,227,218,.55)');
    arc(A.JUMP_DBL, j, 'rgba(196,164,255,.35)');
  }
  ctx.restore();

  function arc(path, j, color) {
    ctx.strokeStyle = color;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(j - cam, GROUND_Y - BODY.standH / 2);
    for (const p of path) ctx.lineTo(j + p.dx - cam, p.y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

/** เงาของ "ท่อนเดียวกันที่ต่อท้าย" — ไว้ดูว่าขอบซ้ายขวาชนกันหรือเปล่า */
function drawGhost(cam, sc) {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255,143,184,.45)';
  ctx.fillStyle = 'rgba(255,143,184,.12)';
  ctx.lineWidth = 1;
  for (const o of sc.obs) box(o.x + sc.width, o.y, o.w, o.h);
  for (const p of sc.pit) box(p.x + sc.width, GROUND_Y, p.w, 34);
  ctx.fillStyle = 'rgba(255,143,184,.35)';
  for (const f of sc.fish) {
    ctx.beginPath();
    ctx.arc(f.x + sc.width - cam, f.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  function box(x, y, w, h) {
    ctx.fillRect(x - cam, y, w, h);
    ctx.strokeRect(Math.round(x - cam) + 0.5, Math.round(y) + 0.5, w, h);
  }
}

/**
 * เส้นแบ่งท่อนในโหมดทั้งด่าน
 * ไทม์ไลน์ข้างล่างบอกว่าด่านมีท่อนอะไรบ้าง ส่วนเส้นพวกนี้บอกว่า
 * "ตรงที่มองอยู่ตอนนี้" เป็นท่อนที่เท่าไร — สองอย่างนี้ต้องตรงกันเสมอ
 */
function drawSlotBounds(cam, sc) {
  const here = sc.slots[view.slot];
  if (here) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,143,184,.06)';
    ctx.fillRect(here.x - cam, 0, here.w, H);
    ctx.restore();
  }

  ctx.save();
  ctx.font = '700 12px "IBM Plex Sans Thai", system-ui';
  for (const s of sc.slots) {
    const sx = Math.round(s.x - cam) + 0.5;
    if (sx < -80 || sx > W + 80) continue;
    const on = s.i === view.slot;
    const col = on ? 'rgba(214,72,128,.95)' : 'rgba(60,44,74,.55)';
    ctx.strokeStyle = col;
    ctx.lineWidth = on ? 2 : 1;
    ctx.setLineDash(on ? [] : [4, 6]);
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = col;
    // ป้ายชื่อท่อนอยู่บนฟ้า ไม่ใช่บนพื้น — พื้นของแต่ละฉากสีไม่เหมือนกัน
    // ตัวหนังสือบนทรายหิมะหรือพื้นส้มอ่อนอ่านไม่ออก ส่วนท้องฟ้ามืดทุกฉาก
    ctx.fillText(`ท่อน ${s.i + 1}`, sx + 6, 16);
  }
  ctx.restore();
}

/** หมุดของด่านประจำสัปดาห์: ดาว ไอเทม (ภาพตัวเดียวกับในเกม) ลานมินิเกม และธงเส้นชัย */
/** ป้ายของลานมินิเกมอยู่ตรงไหนบนจอ — จับป้ายนี้ลากเพื่อย้ายลาน */
const GLADE_TAG = { y: 52, hw: 138 };
const gladeTagX = (x, g = gladeOf(stage().id)) => Math.max(170, Math.min(W - 170, x + (g.from + g.to) / 2));

const PIN_BOX = { puffer: [PUFFER_Y - 26, PUFFER_Y + 26], thief: [GROUND_Y - 92, GROUND_Y + 2] };      // ช่วงสูงที่จับได้
function drawPins(cam) {
  const p = pinsOf();
  if (!p) return;
  const tag = (x, y, text) => {
    ctx.font = '600 12px "IBM Plex Sans Thai", system-ui';
    const w = ctx.measureText(text).width + 16;
    ctx.fillStyle = 'rgba(52,34,62,.78)';
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 23, 11.5); ctx.fill();
    ctx.fillStyle = '#FFF3D6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
  };
  const near = (x) => x > -140 && x < W + 140;
  ctx.save();
  if (p.glade) {
    const g = gladeOf(stage().id), x = pinX(p.glade) - cam, a = x + g.from, b = x + g.to;
    if (b > 0 && a < W) {
      ctx.fillStyle = 'rgba(255,214,102,.16)'; ctx.fillRect(a, 0, b - a, GROUND_Y);
      ctx.strokeStyle = 'rgba(214,150,40,.75)'; ctx.lineWidth = 2; ctx.setLineDash([8, 7]);
      ctx.beginPath(); for (const q of [a, b]) { ctx.moveTo(q, 0); ctx.lineTo(q, GROUND_Y); } ctx.stroke(); ctx.setLineDash([]);
      tag(gladeTagX(x), GLADE_TAG.y, `ลานมินิเกม${g.name} เว้นให้โล่ง · จับป้ายนี้ลากย้ายได้`);
    }
  }
  for (const [kind, q] of pinList(p)) {
    const x = pinX(q) - cam;
    if (kind === 'glade' || !near(x)) continue;
    if (FISH_PINS[kind]) {
      const top = kind === 'puffer' ? PUFFER_Y - 40 : GROUND_Y - 112;
      if (selPin?.q === q) { const [a, b] = PIN_BOX[kind]; ctx.strokeStyle = '#FFC24B'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - 34, a, 68, b - a, 12); ctx.stroke(); }
      fishPin(ctx, kind, x, tick); tag(x, top, kind === 'thief' && FOES[foeOf()] ? `${pinName(kind)} · ${FOES[foeOf()].tag(roomFrom(q))}` : PIN_NAME[kind]); continue;
    }
    if (kind === 'star') drawHopeStar(ctx, x, PICKUP_Y, 13, tick / 60); else drawBananaItem(ctx, x, PICKUP_Y);
    tag(x, PICKUP_Y - 42, kind === 'star' ? 'ดาวความหวัง' : 'ไอเทมประจำสัปดาห์');
  }
  if (near(scene.width - cam)) drawFinishFlag(ctx, scene.width - cam, tick);
  ctx.restore();
}

function drawBounds(cam, width) {
  ctx.save();
  ctx.font = '11px system-ui';
  line(0, 'rgba(255,255,255,.55)', 'เริ่มท่อน');
  line(width, 'rgba(255,143,184,.8)', 'จบท่อน ' + Math.round(width));   // ท่อนของเกมขยายตาม MAP_SPREAD = มีเศษทศนิยม
  ctx.restore();

  function line(x, color, text) {
    const sx = Math.round(x - cam) + 0.5;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.lineTo(sx, H);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(text, sx + 4, H - 8);
  }
}

function drawJumpMarks(cam, jumps) {
  ctx.save();
  ctx.font = 'bold 11px system-ui';
  jumps.forEach((j, i) => {
    const sx = Math.round(j - cam) + 0.5;
    ctx.strokeStyle = 'rgba(255,198,107,.85)';
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, 44);
    ctx.lineTo(sx, GROUND_Y + 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,198,107,.95)';
    ctx.beginPath();
    ctx.moveTo(sx, 44);
    ctx.lineTo(sx + 26, 51);
    ctx.lineTo(sx, 58);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2A1B06';
    ctx.fillText('j' + (i + 1), sx + 4, 55);
  });
  ctx.restore();
}

/** จุดกดของลายกระโดดสองชั้น: ปุ่มกลมเลข 1 กับ 2 บนพื้น */
function drawTaps(cam, taps) {
  ctx.save();
  ctx.font = '700 12px Mali, system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  taps.forEach((x, i) => {
    const sx = x - cam, y = GROUND_Y + 20;
    if (sx < -20 || sx > W + 20) return;
    ctx.fillStyle = '#FF8FB8';
    ctx.beginPath(); ctx.arc(sx, y, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFF';
    ctx.fillText(String((i % 2) + 1), sx, y + 1);
  });
  ctx.restore();
}

function drawSelection() {
  const cam = docCam();
  const d = doc();
  const it = sel && byId(d, sel);
  if (!it) return;
  const b = itemBox(d, it);
  ctx.save();
  // ชิ้นอื่นที่เลือกไว้ด้วย (Shift+คลิก) — กรอบบางกว่าชิ้นหลัก
  const ids = selIds(d);
  if (ids.length > 1) {
    ctx.strokeStyle = 'rgba(127,227,218,.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    for (const id of ids) {
      if (id === it.id) continue;
      const q = itemBox(d, byId(d, id));
      ctx.strokeRect(q.x - cam - 3, q.y - 3, q.w + 6, q.h + 6);
    }
    ctx.setLineDash([]);
  }
  // กรอบกลุ่มของทุกกลุ่มที่มีชิ้นถูกเลือก
  for (const g of new Set(ids.map((id) => byId(d, id).grp).filter(Boolean))) {
    // กรอบรวมทั้งชุด — เส้นจางกว่ากรอบชิ้นที่เลือก
    const members = d.items.filter((q) => q.grp === g);
    const boxes = members.map((q) => itemBox(d, q));
    const x0 = Math.min(...boxes.map((q) => q.x));
    const y0 = Math.min(...boxes.map((q) => q.y));
    const x1 = Math.max(...boxes.map((q) => q.x + q.w));
    const y1 = Math.max(...boxes.map((q) => q.y + q.h));
    ctx.strokeStyle = 'rgba(255,143,184,.45)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 5]);
    ctx.strokeRect(x0 - cam - 8, y0 - 8, x1 - x0 + 16, y1 - y0 + 16);
    ctx.fillStyle = 'rgba(255,143,184,.9)';
    ctx.font = '600 11px system-ui';
    const nm = members[0].grpName || '';
    ctx.fillText(nm.startsWith('กลุ่ม') ? nm : `ชุด: ${nm}`, x0 - cam - 6, y0 - 12);
  }
  // ดูดเข้ากึ่งกลางสิ่งกีดขวางแล้ว: เส้นตั้งบอกว่าตรงพอดี
  if (skySnap && it.t === 'fishSky' && it.x === skySnap.x) {
    const mx = Math.round(it.x + skyMid(skySnap.pit) - cam) + 0.5;
    ctx.strokeStyle = '#7FE3DA'; ctx.lineWidth = 2; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(mx, b.y - 14); ctx.lineTo(mx, GROUND_Y); ctx.stroke();
  }
  ctx.strokeStyle = '#FF8FB8';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(b.x - cam - 3, b.y - 3, b.w + 6, b.h + 6);
  ctx.setLineDash([]);

  // ที่จับสำหรับยืดปลายขวา (หลุม กับ แถวพื้นที่ไม่ได้ผูกกับจุดกด)
  const hx = handleX(d, it);
  if (hx !== null) {
    ctx.fillStyle = '#FF8FB8';
    ctx.fillRect(hx - cam - 5, b.y + b.h / 2 - 5, 10, 10);
  }
  ctx.restore();
}

function drawSimMarks(cam) {
  ctx.save();
  // เม็ดที่เก็บไม่ได้ — วงแดงคาดไว้ให้เห็นทันทีว่าวางเกินเอื้อม
  ctx.strokeStyle = '#FF7A7A';
  ctx.lineWidth = 2;
  for (const f of sim.missed) {
    ctx.beginPath();
    ctx.arc(f.x - cam, f.y, f.r + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (sim.death) {
    ctx.strokeStyle = '#FF7A7A';
    ctx.fillStyle = 'rgba(255,122,122,.25)';
    const b = sim.death.box;
    ctx.fillRect(b.x - cam, b.y, b.w, b.h);
    ctx.strokeRect(b.x - cam, b.y, b.w, b.h);
  }
  ctx.restore();
}

/**
 * ท่าของน้องแบบใหม่ทุกเฟรมของผลจำลอง — ตัวคุมท่าของเกม (stepRunAnim) มีความจำ (จังหวะขา ตัวกรองนุ่ม
 * ตีลังกาตอนกดชั้นสอง ตัวแบนตอนลงพื้น) จึงเดินเรียงจากเฟรมแรกครั้งเดียวแล้วเก็บไว้ เลื่อนดูย้อนไปมาได้ภาพเดิม
 * ข้อมูลเข้าเหมือน Player ในเกม: runPhase เดินตามระยะวิ่ง (CAT_ANIM.phaseK) · ติดสปีด = เวลาจริงต่อก้าวโลกสั้นลง
 * แม่เหล็ก = อ้าปากดูด · ตัวโต = ยิ้มสะใจ · เฟรมที่ชน = หน้าเจ็บ > < (ตายตกหลุมร่วงลงไปเฉย ๆ)
 * ไม่มีประกายจากชุด (น้องส้มไม่ใส่ชุด)
 */
function runFrames(s) {
  if (s.run) return s.run;
  const A = createRunAnim();
  const hitAt = s.death && s.death.what !== 'pit' ? s.death.frame : -1;
  s.run = s.frames.map((f, i) => stepRunAnim(A, {
    onGround: f.onGround, jumps: f.jumps, vy: f.vy, y: f.y, sliding: f.sliding, squash: f.squash,
    runPhase: i * SPEED.run * CAT_ANIM.phaseK, fainting: false,
  }, {
    catId: skin.id, dt: f.fx.boost > 0 ? 1 / SPEEDUP.mult : 1,
    mood: f.fx.big > 0 ? 'smug' : '', mouth: f.fx.magnet > 0, hurt: i === hitAt ? 1 : 0,
    speed: SPEED.run, scale: CAT_LOOK * RUN_K,
  }));
  return s.run;
}

function drawCat(cam) {
  if (!sim || scrubAt < 0 || scrubAt >= sim.frames.length) return;
  const f = sim.frames[scrubAt];
  // เส้นทางที่วิ่งผ่านมา ช่วยให้เห็นว่าโค้งจริงพาดตรงไหน
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  sim.frames.forEach((p, i) => {
    const y = p.y - (p.sliding ? BODY.slideH : BODY.standH) / 2;
    if (i === 0) ctx.moveTo(p.cx - cam, y); else ctx.lineTo(p.cx - cam, y);
  });
  ctx.stroke();
  ctx.restore();

  // กล่องชนบนจอ — กลางกล่องคือ cx ทั้งตอนยืนและหมอบ (ตรงกับ Player.box ที่หมอบแล้วเลื่อน slideOffsetX)
  const bw = f.sliding ? BODY.slideW : BODY.standW;
  const bh = f.sliding ? BODY.slideH : BODY.standH;
  const box = { x: f.cx - cam - bw / 2, y: f.y - bh, w: bw, h: bh };
  // ขนาดที่ตาเห็นเท่าในเกม (CAT_LOOK) — กล่องชนยังเท่าเดิม ช่องใต้คาน/ระยะเฉียดจึงดูได้ตรงกับที่ผู้เล่นเห็น
  // น้องแบบใหม่ใหญ่กว่าตัวเดิม RUN_SIZE — ของที่เกาะตัว (วงโล่ คลื่นดูด ป้ายบนหัว) โตตามแบบเดียวกับเกม
  const cat2 = CAT2.run && useCat2(skin);
  const lookS = cat2 ? CAT_LOOK * RUN_SIZE : CAT_LOOK;
  const s = f.fx;
  // วงโล่วาดก่อนตัว (เหมือน Game.drawWorld) — ตัววาดของเกม
  if (s && s.shielded) drawShieldRing(ctx, { box }, tick, lookS);

  if (cat2) {
    // ท่าวิ่ง/กระโดด/ตีลังกา/หมอบของน้องแบบใหม่ — ตัวคุมท่าเดียวกับเกม เดินเรียงทุกเฟรมไว้แล้ว (runFrames)
    const x = f.cx - cam;
    // เฟรมที่ตกหลุมพ้นจอ = เกมนับว่าตายแล้ว ไม่มีเงา (Game.drawRunCat วาดเงาเฉพาะตอนยังไม่ตาย)
    const fellOut = sim.death && sim.death.what === 'pit' && scrubAt === sim.death.frame;
    if (!fellOut) drawRunShadow(ctx, x, f.y, CAT_LOOK);
    drawCat2Run(ctx, x, f.y, CAT_LOOK * RUN_K, skin, scrubAt, runFrames(sim)[scrubAt]);
  } else {
    // ตัวเดิม (ปิด CAT2.run): drawPlayer วาดที่ PLAYER_X เสมอ จึงเลื่อนผ้าใบให้ไปตรงกับตำแหน่งจำลองแทน
    const shift = (f.cx - BODY.standW / 2 - cam) - PLAYER_X;
    ctx.save();
    ctx.translate(shift, 0);
    const ghost = {
      box: f.sliding
        ? { x: PLAYER_X + BODY.slideOffsetX, y: f.y - BODY.slideH, w: BODY.slideW, h: BODY.slideH }
        : { x: PLAYER_X, y: f.y - BODY.standH, w: BODY.standW, h: BODY.standH },
      y: f.y, vy: f.vy, onGround: f.onGround, sliding: f.sliding,
      runPhase: scrubAt * 0.4, squash: 0, tailLag: 0, tilt: 0,
    };
    drawPlayer(ctx, ghost, false, skin, false, 0, '', CAT_LOOK, 1, {});
    ctx.restore();
  }

  // ผลของไอเท็มที่ติดตัวอยู่ ณ เฟรมนี้ — คลื่นดูดของแม่เหล็ก (ตัววาดของเกม) + ป้ายเวลาที่เหลือเหนือหัว
  if (!s) return;
  if (s.magnet > 0) drawSuction(ctx, { box }, tick, lookS);
  const hx = f.cx - cam;
  const hy = catView({ box }, lookS).top - 12;
  ctx.save();
  const tags = [];
  if (s.boost > 0) tags.push(['สปีด', s.boost, '#7CFF8A']);
  if (s.big > 0) tags.push(['ตัวโต', s.big, '#FFC66B']);
  if (s.magnet > 0) tags.push(['แม่เหล็ก', s.magnet, '#7FE3DA']);
  ctx.font = 'bold 11px system-ui';
  ctx.textAlign = 'center';
  tags.forEach(([label, left, color], i) => {
    ctx.fillStyle = color;
    ctx.fillText(`${label} ${(left / 60).toFixed(1)}วิ`, hx, hy - i * 14);
  });
  ctx.restore();
}

// ── แถบภาพรวมด้านล่าง ─────────────────────────────────
function drawStrip() {
  const SW = strip.width;
  const SH = strip.height;
  const sc = scene;
  const span = Math.max(sc.width + 240, W + 240);
  const k = SW / span;
  const ox = 120;                       // เผื่อพื้นที่ก่อนเริ่มท่อน
  const gy = SH - 22;

  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.fillStyle = '#211B2A';
  sctx.fillRect(0, 0, SW, SH);

  // พื้น + หลุม
  sctx.fillStyle = '#3B3149';
  sctx.fillRect(0, gy, SW, 4);
  sctx.fillStyle = '#16121C';
  for (const p of sc.pit) sctx.fillRect((p.x + ox) * k, gy, p.w * k, 4);

  // ขอบท่อน
  sctx.fillStyle = 'rgba(255,143,184,.7)';
  sctx.fillRect(ox * k, 0, 1.5, SH);
  sctx.fillRect((sc.width + ox) * k, 0, 1.5, SH);

  // โหมดทั้งด่าน: ขีดแบ่งทุกท่อน + แรเงาท่อนที่กำลังแก้
  if (sc.slots) {
    const here = sc.slots[view.slot];
    if (here) {
      sctx.fillStyle = 'rgba(255,143,184,.14)';
      sctx.fillRect((here.x + ox) * k, 0, here.w * k, SH);
    }
    sctx.fillStyle = 'rgba(255,255,255,.16)';
    for (const s of sc.slots) sctx.fillRect((s.x + ox) * k, 0, 1, SH);
  }

  // ของกิน
  sctx.fillStyle = '#7FE3DA';
  for (const f of sc.fish) {
    const y = gy - (GROUND_Y - f.y) * 0.32;
    sctx.fillRect((f.x + ox) * k - 1, y, 2, 2);
  }

  // สิ่งกีดขวาง
  for (const o of sc.obs) {
    sctx.fillStyle = isLowObstacle(o) ? '#C4A4FF' : '#FFC66B';
    const h = Math.max(3, o.h * 0.32);
    sctx.fillRect((o.x + ox) * k, gy - h, Math.max(2, o.w * k), h);
  }

  // ไอเท็ม
  sctx.fillStyle = '#9DFFB0';
  for (const p of sc.pickups || []) sctx.fillRect((p.x + ox) * k - 2, gy - 52, 4, 4);

  // พื้นเหยียบ
  sctx.fillStyle = '#E8B06A';
  for (const p of sc.plats || []) {
    const h = p.kind === 'hill' ? p.h : GROUND_Y - p.top;
    sctx.fillRect((p.x + ox) * k, gy - h * 0.32, Math.max(2, p.w * k), 3);
  }

  // ของพิเศษ — สีเดียวกันทั้งสามชนิด สิ่งที่ต้องรู้จากแถบนี้คือ "มีของขยับได้ตรงไหนบ้าง"
  sctx.fillStyle = '#FF6E6E';
  for (const s of [...(sc.fallers || []), ...(sc.hazards || [])]) {
    sctx.fillRect((s.x + ox) * k, gy - 34, Math.max(2, s.w * k), 4);
  }

  // จุดกด
  sctx.fillStyle = '#FF8FB8';
  for (const j of sc.jumps) sctx.fillRect((j + ox) * k - 1, gy - 40, 2, 40);

  if (sc.slots) {
    sctx.textAlign = 'center'; sctx.textBaseline = 'middle';
    sctx.font = '600 15px "IBM Plex Sans Thai", system-ui';
    for (const s of sc.slots) {
      if (s.w * k < 20) continue;
      sctx.fillStyle = s.i === view.slot ? '#FF8FB8' : 'rgba(242,236,248,.72)';
      sctx.fillText(String(s.i + 1), (s.x + s.w / 2 + ox) * k, 13);
    }
    for (const [kind, q] of pinList()) {
      const x = (pinX(q) + ox) * k;
      if (kind === 'glade') {
        sctx.fillStyle = 'rgba(255,214,102,.3)';
        const g = gladeOf(stage().id); sctx.fillRect(x + g.from * k, 0, (g.to - g.from) * k, SH);
      } else if (FISH_PINS[kind]) { sctx.save(); sctx.translate(x, 38); if (kind === 'puffer') drawPuffer(sctx, 0, 0, 9, {}); else if (FOES[foeOf()]) FOES[foeOf()].mini(sctx); else drawFishThief(sctx, 0, 14, { pose: 'tongue', s: 0.38 }); sctx.restore(); }
      else if (kind === 'star') drawHopeStar(sctx, x, 36, 11, 0, { fx: false, bob: false });
      else { sctx.save(); sctx.translate(x, 38); sctx.scale(.8, .8); drawBananaItem(sctx, 0, 0); sctx.restore(); }
    }
    sctx.textAlign = 'start'; sctx.textBaseline = 'alphabetic';
  }

  // กรอบบอกว่าตอนนี้จอหลักมองอยู่ช่วงไหน
  sctx.strokeStyle = 'rgba(255,255,255,.7)';
  sctx.lineWidth = 2;
  sctx.strokeRect((view.cam + ox) * k, 1, W * k, SH - 2);
}

// ─────────────────────────────────────────────────────────────
// กล่องของแต่ละชิ้น — ใช้ทั้งตอนเลือกและตอนวาดกรอบ
// ─────────────────────────────────────────────────────────────
/**
 * เอกสารจำลองที่มีของชิ้นเดียว — แต่ต้องพกจุดกดทุกอันไปด้วย
 * ไม่งั้นของที่เกาะจุดกดอยู่จะหาที่เกาะไม่เจอแล้วตกกลับไปใช้ x เก่าที่ไม่ตรงจริง
 */
function soloDoc(d, it) {
  const marks = d.items.filter((q) => q.t === 'jump' && q.id !== it.id);
  return { ...d, items: [...marks, it] };
}

function itemBox(d, it) {
  const x = xOf(d, it);
  if (it.t === 'jump') return { x: x - 9, y: 44, w: 18, h: GROUND_Y - 30 };
  if (it.t === 'spike') return { x, y: GROUND_Y - spike.h, w: spike.w, h: spike.h };
  if (it.t === 'spikeRow') return { x, y: GROUND_Y - spike.h, w: itemW(it), h: spike.h };
  if (it.t === 'faller') return { x, y: FALL_Y, w: FALLER.w, h: FALLER.h };
  if (it.t === 'hill') return { x, y: GROUND_Y - it.h, w: it.w, h: it.h };
  if (it.t === 'item') {
    const def = ITEM_DEFS[it.kind];
    const p = PICKUPS[it.kind] && PICKUPS[it.kind].make(x, 0);
    const r = (def ? def.r : 18) + 4;
    return { x: x - r, y: (p ? p.y : GROUND_Y - 92) - r, w: r * 2, h: r * 2 };
  }
  if (it.t === 'ledge') return { x, y: GROUND_Y - it.lift, w: it.w, h: LEDGE_THICK };
  // ผึ้งจับได้ทั้งช่วงที่มันแกว่งถึง ไม่ใช่แค่ตรงกลาง — ตรงกับแถบที่วาดให้เห็น
  if (it.t === 'bee') return { x, y: HAZARD.bee.midY - HAZARD.bee.amp, w: HAZARD.bee.w, h: HAZARD.bee.amp * 2 + HAZARD.bee.h };
  if (it.t === 'ball') return { x, y: GROUND_Y - HAZARD.ball.r * 2, w: HAZARD.ball.r * 2, h: HAZARD.ball.r * 2 };
  if (it.t === 'geyser') { const b = HAZARD.geyser, h = it.phase ? b.col : 60; return { x, y: GROUND_Y - h, w: b.w, h }; }
  if (it.t === 'bar') return { x, y: bar.top, w: bar.w, h: bar.h };
  if (it.t === 'crate') return { x, y: GROUND_Y - crate.h * it.rows, w: crate.w, h: crate.h * it.rows };
  if (it.t === 'prop') { const o = A.propObs(x, it.kind); return { x, y: o.y, w: o.w, h: o.h }; }
  if (it.t === 'pit') return { x, y: GROUND_Y, w: it.w, h: 34 };

  // ของกิน: กรอบรวมของเม็ดทั้งหมด เผื่อขอบให้จิ้มโดนง่าย
  const one = build(soloDoc(d, it));
  if (!one.fish.length) return { x: x - 10, y: GROUND_Y - 40, w: 20, h: 40 };
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const f of one.fish) {
    x0 = Math.min(x0, f.x - f.r); x1 = Math.max(x1, f.x + f.r);
    y0 = Math.min(y0, f.y - f.r); y1 = Math.max(y1, f.y + f.r);
  }
  return { x: x0 - 4, y: y0 - 4, w: x1 - x0 + 8, h: y1 - y0 + 8 };
}

/** x ของที่จับยืดปลายขวา — null = ชิ้นนี้ยืดไม่ได้ */
function handleX(d, it) {
  if (it.t === 'pit') return xOf(d, it) + it.w;
  if (it.t === 'spikeRow') return xOf(d, it) + Math.max(0, it.n - 1) * it.gap;
  if (PLAT_T.has(it.t)) return xOf(d, it) + it.w;
  if (it.t === 'fishRun' && !it.runTo) return xOf(d, it) + Math.max(0, countOf(d, it) - 1) * it.gap;
  if (it.t === 'fishLow') return xOf(d, it) + Math.max(0, it.n - 1) * it.gap;
  if (it.t === 'fishWave') return xOf(d, it) + Math.max(0, it.n - 1) * it.gap;
  if (it.t === 'fishFlake') return xOf(d, it) + A.JUMP_PEAK + (it.arm || 24);
  return null;
}

// ─────────────────────────────────────────────────────────────
// จำลองการเล่น — ฟิสิกส์ชุดเดียวกับ Player.update เป๊ะ ๆ
//
// นี่คือหัวใจของเครื่องมือ: ไม่ได้เดาว่าด่านผ่านได้ไหม แต่ให้แมวลองวิ่งจริง
// ตาม "เฉลย" ที่ผู้ออกแบบประกาศไว้ (จุดกดทุกอัน) แล้วรายงานว่าเกิดอะไรขึ้น
// ─────────────────────────────────────────────────────────────
function simulate(d, scIn) {
  // scIn = ฉากที่ประกอบมาแล้ว (โหมดทั้งด่านส่งเข้ามา) ไม่งั้นสร้างจากเอกสารเหมือนเดิม
  const sc = scIn || (view.refIdx >= 0 ? active() : { ...build(d), width: d.width, partial: !!d.partial, gate: d.gate || null });
  const bars = sc.obs.filter(isLowObstacle);
  const solids = sc.obs;
  const press = sc.jumps.slice().sort((a, b) => a - b);

  // ── ทำไมต้องจัดเฟสก่อนเริ่ม ──
  // กล้องเดิน 6.8px ต่อเฟรม ผู้เล่นจึงกดได้เฉพาะบนตะแกรงทุก 6.8px เท่านั้น
  // ถ้าจุดเริ่มเป็นเลขมั่ว ๆ การกดครั้งแรกจะช้ากว่าจุดกดจริงได้ถึง 6.8px
  // ซึ่งกินระยะลอยพ้นไปหลายพิกเซล มากพอจะเฉี่ยวลังสองชั้นที่ตั้งใจว่าข้ามได้
  // จึงถอยจุดเริ่มให้ตกลงบนจุดกดแรกพอดี แล้วให้ที่เหลือกดเฟรมที่ใกล้ที่สุด
  let cx = press.length
    ? press[0] - SPEED.run * Math.ceil((press[0] + 80) / SPEED.run)
    : -80;                      // กึ่งกลางกล่องชนในพิกัดโลก
  let y = GROUND_Y;
  let vy = 0;
  let onGround = true;
  let jumpsUsed = 0;
  let heldAir = false;          // กดชั้นสองเร็วเกิน = รอแรงพุ่งลดก่อนปล่อย (กติกาเดียวกับ Player.jump)
  let slideHeld = false;
  let sliding = false;
  let pi = 0;
  // ตัวแบน/ยืด — ภาพล้วน ไม่แตะฟิสิกส์ (ค่าชุดเดียวกับ Player: CAT_ANIM.squash) ส่งต่อให้ท่าวิ่งของน้อง (runFrames)
  const SQ = CAT_ANIM.squash;
  let squash = 0;

  // ── ของที่ขยับได้ — สำเนาแยก ไม่แตะของที่วาดอยู่ในสนาม ──
  // hold = ยังไม่เข้าจอ ยังไม่เริ่มขยับ (กติกาเดียวกับ Level.updateFallers/updateHazards)
  const hz = (sc.hazards || []).map((h) => ({ ...h, hold: true, smashed: false, gone: false, spin: 0 }));
  const fl = (sc.fallers || []).map((f) => ({ ...f, y: -40, vy: 0, hold: true, dead: false, smashed: false }));
  const items = sc.pickups || [];
  const itemAt = items.map(() => Infinity);
  const eatAt = sc.fish.map(() => Infinity);
  const smashed = new Set();

  // ผลของไอเท็มที่ติดตัว — หน่วยเป็น "เฟรมจริง" เหมือนตัวจับเวลาในเกม
  const fx = { boost: 0, big: 0, magnet: 0, shielded: false, invuln: 0 };
  const events = [];
  let smashCount = 0;

  const frames = [];
  const missedPress = [];
  const clear = new Map();      // ชิ้น → ระยะที่ลอยพ้นน้อยที่สุด
  let death = null;
  const endX = sc.width + 240;

  // เพดานเฟรม: ท่อนเดียวใช้ไม่ถึงพันเฟรม แต่ทั้งด่านยี่สิบท่อนราวสามพัน
  // ตั้งไว้เผื่อด่านที่ท่อนกว้างกว่าปกติ ไม่ใช่ตัวเลขที่ตั้งใจให้ถึง
  for (let f = 0; f < 20000 && cx < endX && !death; f++) {
    // ── เวลาจริงต่อหนึ่งก้าวโลก ──
    // ติดสปีดแล้วโลกเดินเร็วขึ้น 1.8 เท่า แต่ฟิสิกส์ยังก้าวทีละ 1 เฟรมอ้างอิง (ดู Game.update)
    // หนึ่งก้าวโลกจึงกินเวลาจริงแค่ 1/1.8 เฟรม ตัวจับเวลาและของที่ขยับเองต้องเดินตามเวลาจริง
    const rdt = fx.boost > 0 ? 1 / SPEEDUP.mult : 1;
    const camera = cx - BODY.standW / 2 - PLAYER_X;

    // 1) รับอินพุตตามเฉลย
    const holdV = Math.max(PHYSICS.doubleJumpV, PHYSICS.airHoldV);   // กติกาเดียวกับ Player.holdUntil
    if (heldAir && vy >= holdV) { heldAir = false; vy = PHYSICS.doubleJumpV; jumpsUsed = 2; squash = SQ.double; }
    while (pi < press.length && cx + SPEED.run / 2 >= press[pi]) {
      if (jumpsUsed === 0) { vy = PHYSICS.jumpV; jumpsUsed = 1; onGround = false; sliding = false; slideHeld = false; squash = SQ.jump; }
      else if (heldAir) { /* กดซ้ำระหว่างรอ = ไม่นับ */ }
      else if (jumpsUsed === 1 && vy < holdV) heldAir = true;
      else if (jumpsUsed === 1) { vy = PHYSICS.doubleJumpV; jumpsUsed = 2; squash = SQ.double; }
      else missedPress.push(Math.round(press[pi]));
      pi++;
    }

    // 2) หมอบอัตโนมัติเมื่อมีคานอยู่ข้างหน้า (ผู้เล่นจริงกดค้างไว้)
    // ลุกได้ก็ต่อเมื่อขอบซ้ายของตัวตอนยืนพ้นคานแล้วจริง ไม่ใช่แค่กึ่งกลางพ้น
    // ตอนยืนตัวกว้าง 40 ขอบซ้ายจึงอยู่หลังกึ่งกลาง 20px เผื่ออีก 12 กันเฟรมคาบเกี่ยว
    slideHeld = bars.some((b) => !smashed.has(b) && cx > b.x - 70 && cx < b.x + b.w + BODY.standW / 2 + 12);
    sliding = slideHeld && onGround;

    // 3) เดินของที่ขยับได้หนึ่งก้าว
    stepMovers(hz, fl, camera, rdt, bars);

    const h = sliding ? BODY.slideH : BODY.standH;
    const bw = sliding ? BODY.slideW : BODY.standW;
    const box = { x: cx - bw / 2, y: y - h, w: bw, h };
    const cy = y - h / 2;

    frames.push({
      cx, y, vy, onGround, sliding, jumps: jumpsUsed, squash,
      fx: { boost: fx.boost, big: fx.big, magnet: fx.magnet, shielded: fx.shielded },
      hz: hz.map((q) => ({ kind: q.kind, x: q.x, y: q.y, w: q.w, h: q.h, t: q.t, spin: q.spin, k: q.k, bubble: q.bubble, off: q.gone || q.smashed })),
      fl: fl.map((q) => ({ x: q.x, y: q.y, w: q.w, h: q.h, warn: q.warn, off: q.dead || q.smashed, hold: q.hold })),
    });

    // 4) ชนอะไรหรือยัง — กติกาเดียวกับเกม: ตัวโต/สปีด = พุ่งชนกระเด็น, อมตะ = ผ่าน, โล่ = แตกแทน
    const hit = (what, onSmash) => {
      if (fx.boost > 0 || fx.big > 0) { onSmash(); smashCount++; return false; }
      if (fx.invuln > 0) return false;
      if (fx.shielded) {
        fx.shielded = false;
        fx.invuln = SHIELD.invulnFrames;
        events.push(`โล่รับแรงชนแทนที่ x=${Math.round(cx)}`);
        return false;
      }
      death = { at: Math.round(cx), what, frame: f, box };
      return true;
    };
    const overlap = (o) => box.x < o.x + o.w && o.x < box.x + box.w && box.y < o.y + o.h && o.y < box.y + box.h;

    for (const o of solids) {
      if (smashed.has(o)) continue;
      if (overlap(o)) {
        if (hit(o.kind, () => smashed.add(o))) break;
        continue;
      }
      // ระยะลอยพ้น: นับเฉพาะตอนอยู่เหนือชิ้นนั้นจริง ๆ
      if (!isLowObstacle(o) && box.x < o.x + o.w && o.x < box.x + box.w) {
        const gap = o.y - (box.y + box.h);
        if (gap >= 0) clear.set(o, Math.min(clear.has(o) ? clear.get(o) : Infinity, gap));
      }
    }
    if (death) break;
    for (const q of hz) {
      if (q.gone || q.smashed || q.hold || !overlap(q)) continue;
      if (hit(q.kind, () => { q.smashed = true; })) break;
    }
    if (death) break;
    for (const q of fl) {
      if (q.dead || q.smashed || q.hold || q.warn > 0 || !overlap(q)) continue;
      if (hit('faller', () => { q.smashed = true; })) break;
    }
    if (death) break;

    // 5) เก็บไอเท็มและของกิน — ระยะเก็บชุดเดียวกับ Game
    items.forEach((p, i) => {
      if (itemAt[i] < Infinity || Math.hypot(cx - p.x, cy - p.y) >= ITEM_DEFS[p.kind].pickR) return;
      itemAt[i] = f;
      const def = ITEM_DEFS[p.kind];
      if (def.effect === 'boost') fx.boost = def.frames;
      else if (def.effect === 'big') fx.big = def.frames;
      else if (def.effect === 'magnet') fx.magnet = def.frames;
      else if (def.effect === 'shield') fx.shielded = true;
    });
    sc.fish.forEach((t, i) => {
      if (eatAt[i] < Infinity) return;
      const d0 = Math.hypot(cx - t.x, cy - t.y);
      // ของที่วาดใหญ่ (กุ้ง คริสตัล) เก็บได้กว้างกว่า — ตาราง TREATS ตัวเดียวกับ Game.pickTreats
      const pad = treatOf(t.kind).pickPad;
      // แม่เหล็ก: ของที่เข้ารัศมีดูดถือว่าได้แล้ว (ในเกมมันบินเข้าปากเร็วกว่ากล้องเสมอ ดู MAGNET.minPull)
      if (d0 < t.r + pad || (fx.magnet > 0 && d0 < MAGNET.range)) eatAt[i] = f;
    });

    if (y > H + 100) { death = { at: Math.round(cx), what: 'pit', frame: f, box }; break; }

    // 6) ตัวจับเวลา
    fx.boost = Math.max(0, fx.boost - rdt);
    fx.big = Math.max(0, fx.big - rdt);
    fx.magnet = Math.max(0, fx.magnet - rdt);
    fx.invuln = Math.max(0, fx.invuln - rdt);

    // 7) เดินหน้าหนึ่งเฟรม
    const impactV = vy;   // ความเร็วตกก่อนเฟรมนี้ — ตกแรงแค่ไหนตัวแบนแค่นั้น (ลำดับเดียวกับ Player.update)
    cx += SPEED.run;
    vy += gravityAt(vy, jumpsUsed, slideHeld);
    y += vy;
    squash += (0 - squash) * SQ.decay;

    const stand = footingOf(sc, cx, y - vy, y, onGround, fx.boost > 0 || fx.big > 0);
    if (stand !== null) {
      if (!onGround) squash = SQ.land(impactV);
      y = stand; vy = 0; onGround = true; jumpsUsed = 0; heldAir = false;
    } else {
      onGround = false;
      if (jumpsUsed === 0) jumpsUsed = 1;   // เดินตกหลุม = เสียสิทธิ์กระโดดแรก
    }
  }

  if (smashCount) events.push(`พุ่งชนกระเด็น ${smashCount} ชิ้น (ติดสปีด/ตัวโต)`);
  const missed = sc.fish.filter((_, i) => eatAt[i] === Infinity);

  return {
    frames, missed, eatAt, death, missedPress,
    total: sc.fish.length,
    got: sc.fish.length - missed.length,
    clear,
    scene: sc,
    items, itemAt, events,
  };
}

/**
 * เดินผึ้ง ลูกบอล และของร่วงหนึ่งก้าว — สูตรชุดเดียวกับ Level.updateHazards / updateFallers
 * rdt = เวลาจริงของก้าวนี้ (ติดสปีดแล้วของพวกนี้ดูช้าลงเมื่อเทียบกับระยะทาง เหมือนในเกม)
 */
function stepMovers(hz, fl, camera, rdt, bars) {
  const underBar = (x, w) => bars.some((b) => x < b.x + b.w && b.x < x + w);
  for (const q of hz) {
    if (q.gone || q.smashed) continue;
    if (q.hold) {
      if (q.x > camera + W) continue;
      q.hold = false;
    }
    if (q.kind === 'bee') {
      const b = HAZARD.bee;
      q.t += b.speed * rdt;
      q.y = b.midY + Math.sin(q.t) * b.amp;
    } else if (q.kind === 'geyser') stepGeyser(q, camera);
    else if (q.kind === 'ball') {
      q.x -= HAZARD.ball.speed * rdt;
      q.spin -= 0.12 * rdt;
    }
    // เกมลบชิ้นที่ไปอยู่ใต้คานทิ้ง (ดู Level.underBar)
    if (underBar(q.x, q.w)) q.gone = true;
  }
  for (const q of fl) {
    if (q.dead || q.smashed) continue;
    if (underBar(q.x, q.w)) { q.dead = true; continue; }
    if (q.hold) {
      if (q.x > camera + W) continue;
      q.hold = false;
    }
    if (q.warn > 0) { q.warn -= rdt; continue; }
    q.vy += FALLER.gravity * rdt;
    q.y += q.vy * rdt;
    if (q.y + q.h >= GROUND_Y) { q.y = GROUND_Y - q.h; q.dead = true; }
  }
}

/**
 * เท้าควรยืนอยู่ที่ y ไหนหลังเดินหนึ่งเฟรม — null = ลอยอยู่
 *
 * พื้นปกติกับพื้นเหยียบใช้กติกาเดียวกัน: "เฟรมก่อนเท้าอยู่เหนือผิว และตอนนี้ถึงผิวแล้ว"
 * พื้นปกติจึงได้ผลเท่าเดิมทุกกรณี ท่อนเก่าทั้งหมดจำลองออกมาเหมือนเดิม
 *
 * สองข้อที่เพิ่มมาเพราะผิวไม่เรียบ:
 *   ผิวของเฟรมก่อน  เทียบกับผิว ณ x เดิม ไม่ใช่ x ใหม่ ไม่งั้นเดินขึ้นเนินจะดูเหมือน
 *                  "มุดใต้ผิว" แล้วไม่ถูกยกขึ้น
 *   ดูดติดขาลง     ตอนยืนอยู่แล้วผิวลาดลงเร็วกว่าแรงโน้มถ่วงของเฟรมเดียว (0.86)
 *                  ถ้าไม่ดูดไว้แมวจะเด้งหลุดจากผิวทุกเฟรมตอนลงเนินเหมือนวิ่งลงบันได
 * พื้นลอยเป็นแบบทะลุจากข้างล่างได้ — กระโดดลอดขึ้นไปยืนข้างบนได้ ไม่ชนหัว
 */
// ตัวจำลองเรียกของเกมตรง ๆ ก้าวละหนึ่งเฟรมอ้างอิง (step = 1) เหมือนที่เกมเดินจริง
const footingOf = (sc, cx, prevY, y, wasOnGround, pitsSolid = false) =>
  footing(sc.pit, sc.plats || [], cx, cx - SPEED.run, prevY, y, wasOnGround, pitsSolid);

// ─────────────────────────────────────────────────────────────
// ตรวจแบบไม่ต้องวิ่ง — กฎที่ดูจากผังก็รู้ว่าผิด
// ─────────────────────────────────────────────────────────────
function staticIssues(sc) {
  const out = [];
  const bars = sc.obs.filter(isLowObstacle);
  const solids = sc.obs.filter((o) => !isLowObstacle(o));

  for (const b of bars) {
    for (const o of solids) {
      if (b.x < o.x + o.w && o.x < b.x + b.w) {
        out.push({ bad: true, msg: `คานที่ x=${Math.round(b.x)} คร่อม${name(o.kind)}ที่ x=${Math.round(o.x)} — ใต้คานต้องหมอบ แต่หมอบแล้วชน ผ่านไม่ได้เลย` });
      }
    }
    for (const p of sc.pit) {
      if (b.x < p.x + p.w && p.x < b.x + b.w) {
        out.push({ bad: true, msg: `คานที่ x=${Math.round(b.x)} คร่อมปากหลุม — หมอบแล้วตกหลุม กระโดดก็ชนคาน` });
      }
    }
  }

  for (const o of solids) {
    for (const p of sc.pit) {
      if (o.x < p.x + p.w && p.x < o.x + o.w) {
        out.push({ bad: true, msg: `${name(o.kind)}ที่ x=${Math.round(o.x)} ตั้งคร่อมปากหลุม — ไม่มีพื้นรองรับ` });
      }
    }
  }

  for (const o of sc.obs) {
    if (o.x < 0 || o.x + o.w > sc.width) {
      out.push({ bad: false, msg: `${name(o.kind)}ที่ x=${Math.round(o.x)} ล้นขอบท่อน จะไปทับท่อนที่ต่อมา` });
    }
  }
  for (const p of sc.pit) {
    if (p.x < 0 || p.x + p.w > sc.width) {
      out.push({ bad: false, msg: `หลุมที่ x=${Math.round(p.x)} ล้นขอบท่อน` });
    }
  }
  // ── ของพิเศษ ──
  // สองข้อนี้คือกฎเดียวกับที่ Level ใช้ตอนหาที่วางให้เอง แค่ย้ายมาบอกตั้งแต่ตอนออกแบบ
  // (ใต้คานหมอบอย่างเดียว ของที่หย่อนลงตรงนั้นจึงหลบไม่ได้ — เกมจะลบทิ้งให้ ดู underBar)
  const specials = [
    ...(sc.fallers || []).map((f) => ({ x: f.x, w: f.w, what: 'ของร่วง' })),
    ...(sc.hazards || []).map((h) => ({ x: h.x, w: h.w, what: HAZARD_NAME[h.kind] })),
  ];
  for (const s of specials) {
    for (const b of bars) {
      if (b.x < s.x + s.w && s.x < b.x + b.w) {
        out.push({ bad: true, msg: `${s.what}ที่ x=${Math.round(s.x)} อยู่ในช่วงคาน — ใต้คานต้องหมอบ หลบไม่ได้ เกมจะลบชิ้นนี้ทิ้งเองตอนวิ่งถึง` });
      }
    }
    for (const p of sc.pit) {
      if (p.x < s.x + s.w && s.x < p.x + p.w) {
        out.push({ bad: false, msg: `${s.what}ที่ x=${Math.round(s.x)} อยู่เหนือปากหลุม — ต้องข้ามหลุมพร้อมหลบของไปด้วย ดูให้แน่ว่ายังมีทางออก` });
      }
    }
    if (s.x < 0 || s.x + s.w > sc.width) {
      out.push({ bad: false, msg: `${s.what}ที่ x=${Math.round(s.x)} ล้นขอบท่อน` });
    }
  }
  for (const h of sc.hazards || []) {
    if (h.kind !== 'bee') continue;
    const low = sc.fish.some((f) => f.y > GROUND_Y - BODY.slideH && Math.abs(f.x - (h.x + h.w / 2)) < 130);
    if (!low) {
      out.push({ bad: false, msg: `ผึ้งที่ x=${Math.round(h.x)} ยังไม่มีแถวเตี้ยลอดใต้ตัว — ผึ้งที่เกมโรยเองจะได้เส้นนำทางอัตโนมัติ แต่ตัวที่วางเองไม่ได้ ควรวาง “แถวลอดใต้คาน” ไว้ใต้มัน` });
    }
  }

  for (const p of sc.pickups || []) {
    for (const b of bars) {
      if (p.x > b.x - 20 && p.x < b.x + b.w + 20) {
        out.push({ bad: false, msg: `${ITEM_DEFS[p.kind].label}ที่ x=${Math.round(p.x)} อยู่ในช่วงคาน — ลอยสูงระดับเดียวกับคาน เก็บไม่ได้ถ้าไม่ชน` });
      }
    }
  }

  // ── ท่อนทางเข้าด่าน ──
  if (sc.gate && GATES[sc.gate]) {
    const m = gateMarks(GATES[sc.gate], 0);
    const busy = sc.obs.length + (sc.hazards || []).length + (sc.fallers || []).length;
    if (busy) {
      out.push({ bad: false, msg: `ทางเข้าด่านมีสิ่งกีดขวาง ${busy} ชิ้น — ช่วงนี้เกมกำลังเตรียมฉากใหม่และผู้เล่นกำลังมองสถานที่ ควรเป็นทางโล่ง` });
    }
    for (const p of sc.pit) {
      if (p.x < m.doorOut && m.doorIn < p.x + p.w) {
        out.push({ bad: true, msg: `หลุมที่ x=${Math.round(p.x)} อยู่ในตัวร้าน — พื้นร้านวาดทับหลุมจนมองไม่เห็น ผู้เล่นจะตกโดยไม่รู้ตัว` });
      }
    }
  }

  // ── พื้นเหยียบ ──
  for (const p of sc.plats || []) {
    if (p.kind === 'ledge') {
      const lift = GROUND_Y - p.top;
      if (lift > REACH_DBL) {
        out.push({ bad: true, msg: `พื้นลอยที่ x=${Math.round(p.x)} สูง ${lift}px — กระโดดสองชั้นยกเท้าได้แค่ ${REACH_DBL}px ขึ้นไม่ถึง` });
      } else if (lift > REACH_HOP) {
        out.push({ bad: false, msg: `พื้นลอยที่ x=${Math.round(p.x)} สูง ${lift}px — เกินกระโดดเดี่ยว (${REACH_HOP}px) ต้องกดสองชั้นทุกครั้ง` });
      }
    } else {
      for (const o of sc.obs) {
        if (!isLowObstacle(o) && o.x < p.x + p.w && p.x < o.x + o.w) {
          out.push({ bad: false, msg: `${name(o.kind)}ที่ x=${Math.round(o.x)} อยู่บนเนิน — สิ่งกีดขวางยังตั้งที่ระดับพื้นเสมอ จะจมอยู่ในเนิน` });
        }
      }
    }
    if (p.x < 0 || p.x + p.w > sc.width) {
      out.push({ bad: false, msg: `พื้นเหยียบที่ x=${Math.round(p.x)} ล้นขอบท่อน` });
    }
  }
  const surf = sc.fish.filter((f) => highestTop(sc.plats || [], f.x) !== null);
  for (const f of surf) {
    const top = highestTop(sc.plats, f.x);
    if (f.y > top) { out.push({ bad: false, msg: `ของกินที่ x=${Math.round(f.x)} จมอยู่ใต้ผิวพื้นเหยียบ — ลองตั้งชั้นเป็น “เกาะผิวพื้นเหยียบ”` }); break; }
  }

  if (!sc.jumps.length && sc.obs.some((o) => !isLowObstacle(o))) {
    out.push({ bad: false, msg: 'มีของให้ข้ามแต่ไม่ได้ประกาศจุดกดเลย ตรวจด่านจะจำลองไม่ได้' });
  }
  return out;

  function name(k) {
    return k === 'spike' ? 'หนาม' : k === 'crate' ? 'ลัง' : k === 'bar' ? 'คาน' : k === 'prop' ? 'สิ่งกีดขวาง' : k;
  }
}

/** เอาท่อนนี้ไปต่อกับทุกท่อนที่มีอยู่ แล้วดูว่าคานไปคร่อมของแข็งเข้าไหม */
function joinIssues(sc) {
  const after = [];
  const before = [];
  for (let b = 0; b < PATTERNS.length; b++) {
    const B = PATTERNS[b](sc.width);
    if (clash(sc.obs, B.obs)) after.push(b);
  }
  for (let a = 0; a < PATTERNS.length; a++) {
    const Aa = PATTERNS[a](0);
    const off = Aa.width || chunkW;
    const mine = sc.obs.map((o) => ({ ...o, x: o.x + off }));
    if (clash(Aa.obs, mine)) before.push(a);
  }
  return { after, before };

  function clash(l1, l2) {
    const all = [...l1, ...l2];
    const bars = all.filter(isLowObstacle);
    const solids = all.filter((o) => !isLowObstacle(o));
    return bars.some((b) => solids.some((o) => b.x < o.x + o.w && o.x < b.x + b.w));
  }
}

// ─────────────────────────────────────────────────────────────
// รายงานผล
// ─────────────────────────────────────────────────────────────
const reportEl = document.getElementById('report');

function runCheck() {
  if (isBonus()) { runBonusCheck(); return; }
  const whole = view.mode === 'stage';
  const sc = whole || view.refIdx >= 0
    ? active()
    : { ...build(doc()), width: doc().width, partial: !!doc().partial, gate: doc().gate || null };
  sim = simulate(doc(), whole ? sc : null);
  const statics = staticIssues(sc);
  // ท่อนทางเข้าไม่ถูกสุ่มต่อกับท่อนอื่น ไม่ต้องตรวจการต่อท่อน
  // ส่วนโหมดทั้งด่าน joinIssues ยังมีความหมาย: มันตรวจ "ท่อนสุดท้ายต่อกับท่อนแรก"
  // ซึ่งคือรอยวนจริงของด่าน เพราะเกมอ่าน route ด้วย chunkIndex % route.length
  const join = sc.gate ? { after: [], before: [], gate: true } : joinIssues(sc);

  const rows = [];
  if (whole) {
    rows.push(`<b>ทั้งด่าน “${esc(stage().name)}”</b> — ${sc.slots.length} ท่อน ยาวรวม ${Math.round(sc.width)}px`);
  }
  if (sim.death) {
    const what = {
      pit: 'ตกหลุม', bar: 'ชนคาน', spike: 'ชนหนาม', crate: 'ชนลัง',
      bee: 'ชนผึ้ง', ball: 'โดนลูกบอลชน', geyser: 'โดนสายน้ำพุ่ง', faller: 'โดนของร่วงทับ',
    }[sim.death.what] || 'ชน';
    rows.push(`<b class="bad">เล่นตามเฉลยแล้วตาย</b> — ${what} ที่ x=${sim.death.at}`);
  } else {
    rows.push('<b class="ok">เล่นตามเฉลยแล้วรอดจนจบท่อน</b>');
  }

  const pct = sim.total ? Math.round((sim.got / sim.total) * 100) : 100;
  // ท่อนที่ตั้งใจให้เลือกเก็บชั้นใดชั้นหนึ่ง เก็บไม่ครบคือถูกแล้ว
  const cls = sim.scene.partial ? 'ok' : pct === 100 ? 'ok' : pct >= 90 ? 'warn' : 'bad';
  rows.push(`ของกิน <b class="${cls}">${sim.got}/${sim.total}</b> (${pct}%)` +
    (sim.scene.partial ? ' — ท่อนนี้ตั้งใจให้เก็บได้ไม่ครบในรอบเดียว'
      : sim.missed.length ? ' — เม็ดที่เก็บไม่ได้คาดวงแดงไว้ในสนามแล้ว' : ''));

  // ระยะลอยพ้นที่ฉิวเฉียดที่สุด บอกว่าจังหวะกดต้องเป๊ะแค่ไหน
  let tight = null;
  for (const [o, gap] of sim.clear) {
    if (!tight || gap < tight.gap) tight = { o, gap };
  }
  if (tight) {
    const frames = (tight.gap / (PHYSICS.gravity * 8)).toFixed(1);
    const c = tight.gap < 10 ? 'bad' : tight.gap < 26 ? 'warn' : 'ok';
    rows.push(`ลอยพ้นของที่เฉียดที่สุด <b class="${c}">${tight.gap.toFixed(1)}px</b>` +
      ` (ราว ${frames} เฟรม) — ต่ำกว่า 10px ถือว่าโหดเกินไป`);
  }

  if (sim.items.length) {
    const list = sim.items.map((p, i) => {
      const ok = sim.itemAt[i] < Infinity;
      return `<span class="${ok ? 'ok' : 'warn'}">${ITEM_DEFS[p.kind].label} ${ok ? '✓' : '✗ เก็บไม่ถึง'}</span>`;
    });
    rows.push('ไอเท็ม: ' + list.join(' · '));
  }
  for (const ev of sim.events) rows.push(`<span class="ok">${ev}</span>`);
  if ((sc.fallers || []).length || (sc.hazards || []).length) {
    rows.push('<span class="tip">ผึ้ง ลูกบอล และของร่วง ขยับตามเวลาจริงและเริ่มทำงานตอนเข้าจอเหมือนในเกม — เลื่อนแถบเฟรมหรือกด “เล่นดู” เพื่อดูจังหวะ</span>');
  }

  if (sim.missedPress.length) {
    rows.push(`<span class="warn">จุดกดที่ใช้ไม่ได้: x=${sim.missedPress.join(', ')} — กระโดดครบสองครั้งไปแล้วยังไม่แตะพื้น</span>`);
  }

  const bad = statics.filter((s) => s.bad);
  const warn = statics.filter((s) => !s.bad);
  if (bad.length) rows.push('<b class="bad">ผิดกฎ</b><ul>' + bad.map((s) => `<li>${s.msg}</li>`).join('') + '</ul>');
  if (warn.length) rows.push('<b class="warn">ควรดูอีกที</b><ul>' + warn.map((s) => `<li>${s.msg}</li>`).join('') + '</ul>');

  if (join.gate) {
    const L = GATES[sc.gate].layout;
    const w = L.why;
    rows.push(`<span class="ok">ทางเข้าด่าน: ${GATES[sc.gate].name}</span> — ยาว ${L.length}px (${L.chunks} ท่อน ≈ ${(w.totalFrames / 60).toFixed(1)} วิ)` +
      ` · ชานหน้าร้าน ${L.approach}px · ในร้าน ${L.interior}px · หลังออกประตู ${L.exit}px`);
    rows.push(`<span class="tip">ช่วงสลับฉาก ${L.cover}px = (ขั้นเตรียมฉาก ${w.preloadSteps} + สลับ 1 + สำรอง ${w.framesNeeded - w.preloadSteps - 1}) เฟรม` +
      ` × ${w.vMax.toFixed(2)}px/เฟรม (ติดสปีด) × ${w.dtBudget} (เผื่อเครื่องเฟรมตก) — คำนวณจากค่าจริงของเกม (gates.js)</span>`);
  } else if (join.after.length || join.before.length) {
    const t = [];
    if (join.after.length) t.push(`วางต่อหน้าท่อน ${join.after.join(', ')} ไม่ได้`);
    if (join.before.length) t.push(`วางต่อหลังท่อน ${join.before.join(', ')} ไม่ได้`);
    rows.push(`<span class="warn">การต่อท่อน: ${t.join(' · ')}</span>` +
      ' — เกมมีตารางกันคู่พวกนี้อยู่แล้ว (BAD_JOIN) ท่อนจะยังใช้ได้ แต่ยิ่งชนกันมาก ลำดับที่สุ่มได้ก็ยิ่งแคบ');
  } else {
    rows.push('<span class="ok">ต่อกับท่อนอื่นได้ทุกท่อน</span>');
  }

  reportEl.innerHTML = rows.join('<br>');

  const scrub = document.getElementById('scrub');
  scrub.max = String(Math.max(0, sim.frames.length - 1));
  scrub.value = String(sim.death ? sim.death.frame : 0);
  scrub.disabled = false;
  scrubAt = Number(scrub.value);
  updateScrubTxt();
  if (sim.death) centerOn(sim.death.at);
}

function updateScrubTxt() {
  const el = document.getElementById('scrubTxt');
  if (!sim || scrubAt < 0) { el.textContent = '—'; return; }
  const f = sim.frames[scrubAt];
  el.textContent = `เฟรม ${scrubAt} · x=${Math.round(f.cx)}`;
}

function centerOn(x) { view.cam = clampCam(x - W / 2); }

function clampCam(c) {
  // ── ทำไมไม่ใช้ scene.width ตรง ๆ ──
  // scene คือของที่วาดไปเมื่อเฟรมที่แล้ว ตอนเพิ่งสลับโหมดมันยังเป็นของโหมดก่อนหน้าอยู่
  // สลับจากท่อนเดี่ยวมาทั้งด่านแล้วสั่งเลื่อนไปท่อนที่ 6 กล้องจะโดนหนีบด้วยความกว้าง
  // ของท่อนเดียว (900px) แล้วเด้งกลับไปต้นด่านทันที — เจอมาจริงจากการทดสอบ
  const w = view.mode === 'stage' ? stageScene().width
    : (scene && !scene.slots ? scene.width : chunkW);
  return Math.max(-160, Math.min(w + 160 - W, c));
}

// ─────────────────────────────────────────────────────────────
// แก้เอกสาร
// ─────────────────────────────────────────────────────────────
/** มีอะไรเปลี่ยนแล้ว ผลตรวจเดิมใช้ไม่ได้อีก */
function dirty() {
  save();
  ED.onChange?.();
  // แก้ของในท่อนเดียว = ตำแหน่งของทั้งด่านหลังจากนั้นเลื่อนตามได้ ต้องปูใหม่ทั้งด่าน
  // ล้างของเก่าทิ้งเฉย ๆ เท่านั้น เดี๋ยว stageScene() ปูใหม่เองตอนวาดเฟรมถัดไป
  // ห้ามสั่งวาดหน้าตาใหม่ตรงนี้ — ตัวนี้ถูกเรียกทุกเฟรมระหว่างลากของ
  if (view.mode === 'stage') stageCache = null;
  sim = null;
  scrubAt = -1;
  const el = document.getElementById('scrub');
  if (el) el.disabled = true;
}

// ─────────────────────────────────────────────────────────────
// ย้อนกลับ / ทำซ้ำ
//
// เก็บเป็น "ภาพถ่ายสถานะทั้งก้อน" (เอกสารทุกท่อน + ลำดับท่อนทุกด่าน) ไม่ใช่เก็บเป็นคำสั่ง
// เพราะการแก้ในหน้านี้มีหลายแบบมาก (ลากของ เปลี่ยนแพตเทิร์น สลับท่อน แปลงท่อน โรยไอเท็ม)
// ถ้าเก็บเป็นคำสั่งต้องเขียนวิธีย้อนของแต่ละแบบแยกกัน แล้วพลาดง่ายเวลาเพิ่มของใหม่
// ก้อนละไม่กี่สิบ KB และเก็บไว้แค่ 60 ก้าว จึงคุ้มกว่ามาก
// ─────────────────────────────────────────────────────────────
function snapshot() {
  return JSON.stringify({ cur, docs, routes, pins });
}

function applySnapshot(s) {
  const o = JSON.parse(s);
  docs = o.docs;
  cur = Math.min(o.cur, docs.length - 1);
  if (o.routes) { routes = o.routes; saveRoutes(); }
  if (o.pins) { pins = o.pins; savePins(); }
  stageCache = null;
  sel = null; selPin = null;
  sim = null;
  scrubAt = -1;
  save();
  refreshAll();
  syncHistoryBtns();
}

function pushUndo(before = snapshot()) {
  undoStack.push(before);
  if (undoStack.length > 60) undoStack.shift();
  // ลงมือทำอะไรใหม่ = ทางเดินไปข้างหน้าเส้นเดิมใช้ไม่ได้แล้ว (กติกาเดียวกับทุกโปรแกรม)
  redoStack.length = 0;
  syncHistoryBtns();
}

function undo() {
  const s = undoStack.pop();
  if (!s) return;
  redoStack.push(snapshot());
  const keep = sel;
  applySnapshot(s);
  keepSel(keep);
}

function redo() {
  const s = redoStack.pop();
  if (!s) return;
  undoStack.push(snapshot());
  const keep = sel;
  applySnapshot(s);
  keepSel(keep);
}

/** ย้อน/ทำซ้ำแล้วชิ้นเดิมยังอยู่ = เลือกค้างไว้ (G → Ctrl+Z → G ต่อได้เลย ไม่ต้องคลิกเลือกใหม่) */
function keepSel(id) {
  if (id && byId(doc(), id)) {
    sel = id;
    renderInspector();
  }
}

/** ปุ่มต้องบอกได้ว่าตอนนี้ย้อนได้หรือไม่ได้ ไม่ใช่กดแล้วเงียบ */
function syncHistoryBtns() {
  const u = document.getElementById('undoBtn');
  const r = document.getElementById('redoBtn');
  if (u) u.disabled = !undoStack.length;
  if (r) r.disabled = !redoStack.length;
}

function mutate(fn) {
  if (locked()) return;
  pushUndo();
  fn(doc());
  dirty();
  renderInspector();
  updateCount();
}

function addItem(kit, x, y) {
  const it = kitItem(kit, uid(), x);
  mutate((d) => {
    d.items.push(it);
    snapTo(d, it, Math.round(x - gripX(kit)));
    liftTo(it, y);
  });
  sel = it.id;
  return it;
}

/** ลายกระโดดสองชั้น: นิ้วจับอยู่ใต้ยอดโค้ง ไม่ใช่ที่จุดกด */
const gripX = (kit) => (kit.t === 'fishSky' ? A.DBL_PEAK : 0);

/** สิ่งกีดขวาง/หลุมที่จัดลายกระโดดสองชั้นให้อยู่กึ่งกลางได้ → { x: จุดกดแรก (พิกัดท่อน), pit, need: ต้องกดสองชั้นถึงผ่าน } */
function skySpots() {
  const sc = active(), o = editOff();
  const spot = (q, pit, need) => ({ x: Math.round(q.x + q.w / 2 - skyMid(pit) - o), pit, need, at: q.x + q.w / 2 });
  return [
    ...sc.obs.filter((q) => !isLowObstacle(q)).map((q) => spot(q, false, q.kind === 'prop' ? PROP_OBSTACLES[q.art]?.type === 'doubleJump' : q.h > REACH_HOP - 24)),
    ...(sc.hazards || []).filter((q) => q.kind === 'geyser' && q.t > 1).map((q) => spot(q, false, true)),       // สายน้ำที่ไปถึงตอนกำลังพุ่ง
    ...sc.pit.map((q) => spot(q, true, q.w > A.JUMP_SPAN - BODY.standW && !sc.plats.some((p) => p.x < q.x + q.w && p.x + p.w > q.x))),   // มีพื้นลอยให้เหยียบ = ไม่ต้องกดสองชั้น
  ];
}
let skySnap = null;      // จุดที่ลายเพิ่งดูดเข้า (วาดเส้นตั้งบอกว่าตรงกลางพอดี)

/** ชิปลายกระโดดสองชั้นถูกแตะ: หาของที่ต้องกระโดดสองชั้นในจอที่ยังไม่มีลาย แล้ววางคร่อมให้เลย · ไม่มี = null */
const bareSpots = () => { const taps = active().taps || [], o = editOff(); return skySpots().filter((s) => s.need && !taps.some((t) => Math.abs(t - o - s.x) < 60)); };
function skyFor() {
  const mid = view.cam + W / 2;
  return bareSpots().filter((s) => s.at > view.cam + 40 && s.at < view.cam + W - 40)
    .sort((a, b) => Math.abs(a.at - mid) - Math.abs(b.at - mid))[0] || null;
}

/** ลายใหม่มาแทนปลาโค้งกับจุดกดเดิมที่ซ้อนอยู่ตรงเดียวกัน (ของแข็งไม่แตะ) — คืนจำนวนลายที่ถูกแทน */
function takeOver(d, sky) {
  const a = sky.x, b = a + A.DBL_SPAN, gone = new Set();
  let n = 0;
  for (const q of d.items) {
    if (q === sky) continue;
    if (q.t === 'fishSky' ? Math.abs(q.x - a) < A.DBL_SPAN * 0.6 : q.group === 'arc') {
      const m = q.t === 'fishSky' ? a : (() => { const k = itemBox(d, q); return k.x + k.w / 2; })();
      if (m > a - 10 && m < b + 10) { gone.add(q.id); n++; }
    } else if (q.t === 'jump') { const x = xOf(d, q); if (x > a - 70 && x < b - 40) gone.add(q.id); }
  }
  if (!gone.size) return 0;
  const at = new Map(d.items.filter((q) => !gone.has(q.id) && q.link && gone.has(q.link.id)).map((q) => [q.id, Math.round(xOf(d, q))]));
  for (const q of d.items) if (q.runTo && gone.has(q.runTo) && !gone.has(q.id)) { q.n = countOf(d, q); delete q.runTo; }
  d.items = d.items.filter((q) => !gone.has(q.id));
  for (const q of d.items) if (at.has(q.id)) { q.x = at.get(q.id); delete q.link; }
  return n;
}
/** หลังวางลายลงสนามแล้ว (ก้าวย้อนกลับเดียวกับการวาง) */
function skyPlaced(it) {
  const d = doc(), n = it && byId(d, it.id) === it ? takeOver(d, it) : 0;
  if (n) { dirty(); ED.onSay?.('เปลี่ยนปลาตรงนี้เป็นลายใหม่ให้แล้ว'); }
}

/** ปล่อยของที่ความสูงไหน ก็ลอยอยู่ที่ความสูงนั้น (พื้นลอย + แถวของกิน) · ใกล้พื้น = วางบนพื้น */
function liftTo(it, y) {
  if (y === undefined) return;
  if (it.t === 'ledge') it.lift = clampLift(Math.max(LIFT_MIN + 20, GROUND_Y - y));
  if (it.t === 'fishRun') { delete it.lane; delete it.rise; if (A.RUN_Y - y > 26) setRise(it, A.RUN_Y - y); }
}

/** ที่ว่างใกล้ ๆ สำหรับของแข็งที่กดวางกลางจอ — ไม่ให้ไปซ้อนชิ้นเดิม */
function freeX(kit, x) {
  if (kit.group !== 'obs') return x;
  const it = kitItem(kit, 'new', x), w = itemW(it), o = editOff(), sc = active();
  const busy = (q) => [...sc.obs, ...sc.pit].some((s) => s.x - o < q + w + 24 && q - 24 < s.x - o + s.w);
  for (let k = 0; k < 40; k++) for (const q of [x + k * 20, x - k * 20]) if (!busy(q)) return q;
  return x;
}

/** ชิ้นใหม่จากชิปหนึ่งใบ — ใช้ทั้งตอนวางจริง (addItem) และภาพตัวอย่างบนชิป (paintKitThumb) */
function kitItem(kit, id, x) {
  const it = { id, t: kit.t, group: kit.group, x: Math.round(x) };
  if (kit.rows) it.rows = kit.rows;
  if (kit.w) it.w = kit.w;
  if (kit.n !== undefined) it.n = kit.n;
  if (kit.gap !== undefined) it.gap = kit.gap;
  if (kit.humps !== undefined) it.humps = kit.humps;
  if (kit.warn !== undefined) it.warn = kit.warn;
  if (kit.top) it.top = kit.top;
  if (kit.h !== undefined) it.h = kit.h;
  if (kit.lift !== undefined) it.lift = kit.lift;
  if (kit.under) it.under = true;
  if (kit.phase !== undefined) it.phase = kit.phase;
  if (kit.art) it.art = kit.art;
  if (kit.kind) it.kind = kit.kind;
  if (kit.lead !== undefined) { it.lead = kit.lead; it.tail = kit.tail; }
  return it;
}

/** ดูดเข้าเกาะจุดกดที่ใกล้ที่สุด ถ้าไม่มีอันไหนใกล้พอก็ปล่อยเป็นพิกัดอิสระ */
const SNAP = 12;

/**
 * @param tol ระยะที่ยอมให้ห่างแล้วยังนับว่า "เกาะ" — ปกติ 12px เพื่อให้ลากแล้วดูดติดง่าย
 *   แต่ตอนแปลงท่อนของเกมมาเป็นเอกสาร ต้องส่ง 0 เข้ามา เพราะการดูดคือการ "ย้ายของ"
 *   ของที่อยู่ห่างจุดเกาะ 5px จะถูกดึงไปชิดจุดเกาะ = ท่อนที่แปลงมาไม่เหมือนต้นฉบับอีกต่อไป
 *   (วัดแล้ว: คานกับหลุมในเก้าท่อนเลื่อนตำแหน่งเพราะเหตุนี้)
 */
function snapTo(d, it, wantX, tol = SNAP) {
  const near = (list) => list.map((s) => ({ ...s, dist: Math.abs(s.x - wantX) })).filter((s) => s.dist <= (s.need ? 52 : tol + 6)).sort((a, b) => a.dist - b.dist)[0];
  if (it.t === 'fishSky') {              // ลายกระโดดสองชั้น: ดูดเข้ากึ่งกลางสิ่งกีดขวางหรือหลุมที่ใกล้สุด
    skySnap = tol === SNAP ? near(skySpots()) || null : null;
    it.x = skySnap ? skySnap.x : wantX;
    delete it.link;
    return;
  }
  const keys = ANCHOR_SET[it.group];
  if (!keys) { it.x = wantX; delete it.link; return; }

  let best = null;
  for (const j of d.items) {
    if (j.t !== 'jump' || j.id === it.id) continue;
    const base = xOf(d, j);
    for (const key of keys) {
      const a = ANCHORS[key];
      const cand = CENTERED.has(it.group) ? base + a.v - itemW(it) / 2 : base + a.v;
      const dist = Math.abs(cand - wantX);
      if (dist <= tol && (!best || dist < best.dist)) best = { dist, id: j.id, key };
    }
  }

  if (best) { it.link = { id: best.id, key: best.key }; }
  else {
    // ลากสิ่งกีดขวางมาใต้ลายกระโดดสองชั้น = ดูดเข้ากึ่งกลางลายเหมือนกัน
    const mid = it.group === 'obs' && tol === SNAP
      && near(d.items.filter((q) => q.t === 'fishSky').map((q) => ({ x: Math.round(q.x + skyMid(it.t === 'pit') - itemW(it) / 2), need: true })));
    delete it.link; it.x = mid ? mid.x : wantX;
  }
}

function delItem(id) {
  mutate((d) => {
    d.items = d.items.filter((q) => q.id !== id);
    // ของที่เกาะชิ้นที่ถูกลบอยู่ ต้องกลายเป็นพิกัดอิสระที่เดิม ไม่ใช่กระเด็นไป 0
    for (const q of d.items) {
      if (q.link && q.link.id === id) { q.x = Math.round(xOf(d, q)); delete q.link; }
      if (q.runTo === id) delete q.runTo;
    }
  });
  if (sel === id) sel = null;
}

/**
 * ทุกชิ้นที่ถูกเลือกอยู่ตอนนี้ — ชิ้นหลัก + ที่ Shift+คลิกเพิ่ม และชิ้นในกลุ่มเดียวกันทั้งหมด
 * (เลือกชิ้นหนึ่งในกลุ่ม = เลือกทั้งกลุ่ม) · ของที่ถูกลบไปแล้วตัดทิ้งเอง
 */
function selIds(d = doc()) {
  const out = new Set([...multi, ...(sel ? [sel] : [])].filter((id) => byId(d, id)));
  const grps = new Set([...out].map((id) => byId(d, id).grp).filter(Boolean));
  if (grps.size) for (const q of d.items) if (q.grp && grps.has(q.grp)) out.add(q.id);
  return [...out];
}

/** กำลังเลือกหลายชิ้นแบบตั้งใจ (Shift+คลิก) อยู่ไหม — ไว้เลือกว่าแผงขวาจะโชว์แบบไหน */
function isMulti(d = doc()) {
  return multi.size > 0 && selIds(d).length > 1;
}

/** Shift+คลิก: เพิ่ม/เอาออกทีละชิ้น (ชิ้นในกลุ่ม = ทั้งกลุ่ม) */
function toggleSel(d, hit) {
  if (sel) multi.add(sel);
  const ids = hit.grp ? d.items.filter((q) => q.grp === hit.grp).map((q) => q.id) : [hit.id];
  const picked = selIds(d);
  if (ids.some((id) => picked.includes(id))) {
    for (const id of ids) multi.delete(id);
    if (ids.includes(sel)) sel = [...multi].pop() || null;
  } else {
    for (const id of ids) multi.add(id);
    sel = hit.id;
  }
  if (multi.size === 1 && multi.has(sel)) multi.clear();   // เหลือชิ้นเดียว = กลับเป็นเลือกปกติ
}

function clearSel() {
  selPin = null;
  multi.clear();
  sel = null;
}

/** ข้อความสั้น ๆ บนแถบสถานะล่างจอ แล้วหายเอง */
function flashBar(html) {
  showModalBar(html);
  clearTimeout(flashBar.t);
  flashBar.t = setTimeout(() => { if (!gmod) modalBar.classList.add('hidden'); }, 1800);
}

/**
 * รวมกลุ่ม (Ctrl+J) — ทุกชิ้นที่เลือกเป็นกลุ่มเดียว
 * ถ้าในนั้นมีกลุ่มเดิมอยู่ กลุ่มเดิมถูกรวมเข้ามาทั้งกลุ่ม = "จับกลุ่มเพิ่ม"
 */
function groupSel() {
  const d = doc();
  const ids = selIds(d);
  if (ids.length < 2) { flashBar('<b>รวมกลุ่ม</b> เลือกอย่างน้อย 2 ชิ้นก่อน — กด <kbd>Shift</kbd> ค้างแล้วคลิกทีละชิ้น'); return; }
  const olds = new Set(ids.map((id) => byId(d, id).grp).filter(Boolean));
  if (olds.size === 1 && ids.every((id) => byId(d, id).grp)) { flashBar('<b>รวมกลุ่ม</b> ทุกชิ้นอยู่กลุ่มเดียวกันอยู่แล้ว'); return; }
  // จับกลุ่มเพิ่ม = ขยายกลุ่มเดิม ใช้ป้ายกับชื่อของกลุ่มแรกที่มีอยู่ (ไม่ตั้งชื่อใหม่ให้งง)
  const firstOld = ids.map((id) => byId(d, id)).find((q) => q.grp);
  let g;
  let name;
  if (firstOld) {
    g = firstOld.grp;
    name = firstOld.grpName || 'กลุ่ม';
  } else {
    const used = new Set(d.items.map((q) => q.grpName).filter(Boolean));
    let n = 1;
    while (used.has(`กลุ่ม ${n}`)) n++;
    g = uid();
    name = `กลุ่ม ${n}`;
  }
  mutate((dd) => {
    for (const id of ids) {
      const q = byId(dd, id);
      q.grp = g;
      q.grpName = name;
    }
  });
  multi.clear();
  if (!sel || !ids.includes(sel)) sel = ids[0];
  renderInspector();
  flashBar(`<b>${olds.size ? 'จับกลุ่มเพิ่ม' : 'รวมกลุ่ม'}</b> ${esc(name)} · ${ids.length} ชิ้น — ลากชิ้นไหนก็ย้ายทั้งกลุ่ม`);
}

/** ยกเลิกกลุ่ม (Ctrl+K) — ทุกกลุ่มที่มีชิ้นถูกเลือกอยู่ แยกเป็นชิ้นอิสระ */
function ungroupSel() {
  const d = doc();
  const grps = new Set(selIds(d).map((id) => byId(d, id).grp).filter(Boolean));
  if (!grps.size) { flashBar('<b>ยกเลิกกลุ่ม</b> ชิ้นที่เลือกไม่ได้อยู่ในกลุ่มไหน'); return; }
  mutate((dd) => {
    for (const q of dd.items) if (q.grp && grps.has(q.grp)) { delete q.grp; delete q.grpName; }
  });
  multi.clear();
  renderInspector();
  flashBar(`<b>ยกเลิกกลุ่ม</b> แยก ${grps.size} กลุ่มแล้ว — ทุกชิ้นย้ายอิสระ`);
}

/** ลบทุกชิ้นที่เลือก — ก้าวย้อนกลับก้าวเดียว */
function delSel() {
  if (selPin) return delPin();
  const d = doc();
  const ids = new Set(selIds(d));
  if (!ids.size) return;
  if (ids.size === 1) { delItem([...ids][0]); multi.clear(); return; }
  mutate((dd) => {
    // ของที่เกาะชิ้นที่ถูกลบ ต้องกลายเป็นพิกัดอิสระ "ที่เดิม" — จดตำแหน่งก่อนลบ
    const keep = new Map(dd.items.filter((q) => !ids.has(q.id) && q.link && ids.has(q.link.id)).map((q) => [q.id, Math.round(xOf(dd, q))]));
    dd.items = dd.items.filter((q) => !ids.has(q.id));
    for (const q of dd.items) {
      if (keep.has(q.id)) { q.x = keep.get(q.id); delete q.link; }
      if (q.runTo && ids.has(q.runTo)) delete q.runTo;
    }
  });
  clearSel();
  renderInspector();
}

/** ปรับความสูงได้ไหม — พื้นลอย (ลอยสูงจากพื้น) กับของกิน (ยกสูง) · ที่เหลืออยู่ระดับพื้นเสมอ */
const canRaise = (q) => q.t === 'ledge' || q.t === 'hill' || canLift(q);

/**
 * เตรียมข้อมูลลากขึ้นลงของทั้งชุด — ทุกชิ้นต้องปรับความสูงได้ ถึงจะยอมให้ลากขึ้นลง
 * (ชิ้นเดียวที่ปรับไม่ได้ = ทั้งชุดขึ้นลงไม่ได้ ไม่งั้นระยะในกลุ่มจะเบี้ยวจากที่วางไว้)
 * คืน { ok, start: [[id, lift, rise]], stuck: ชื่อชิ้นที่ปรับไม่ได้ }
 */
function raiseInfo(d, ids) {
  const qs = ids.map((id) => byId(d, id)).filter(Boolean);
  const stuck = qs.filter((q) => !canRaise(q));
  return {
    ok: stuck.length === 0,
    start: qs.map((q) => [q.id, q.t === 'hill' ? q.h : q.lift, q.rise || 0]),
    stuck: [...new Set(stuck.map((q) => itemLabel(d, q).split(' ·')[0]))].slice(0, 3).join(', '),
  };
}

/** ยกทั้งชุดขึ้น/ลง up px จากค่าเริ่ม (บวก = สูงขึ้น) */
function raiseAll(d, start, up) {
  for (const [id, lift, rise] of start) {
    const q = byId(d, id);
    if (!q) continue;
    if (q.t === 'ledge') q.lift = clampLift(lift + up);
    else if (q.t === 'hill') q.h = clampHill(lift + up);
    else if (q.t === 'fishRun' && !d.bonus) setRise(q, rise + up);
    else q.rise = Math.round(rise + up);
  }
}

/** แจ้งเตือนเล็ก ๆ ว่าชุดนี้ขึ้นลงไม่ได้ — ครั้งเดียวต่อการลากหนึ่งครั้ง */
function warnNoRaise(info) {
  flashBar(`<b>ลากขึ้นลงไม่ได้</b> ในกลุ่มมี <em>${esc(info.stuck)}</em> ที่ปรับความสูงไม่ได้`
    + '<span>ย้ายซ้าย-ขวาได้ตามปกติ · อยากปรับความสูงเฉพาะบางชิ้น: Alt+ลาก หรือ Ctrl+K แยกกลุ่มก่อน</span>');
}

/** ชิ้นที่ย้ายได้ตรง ๆ ในชุดที่เลือก — ชิ้นที่เกาะจุดกดตามจุดกดไปเอง (ระยะในกลุ่มจึงไม่เพี้ยน) */
function movableIn(d, ids) {
  return ids.map((id) => byId(d, id)).filter((q) => q && !q.link);
}

// ─────────────────────────────────────────────────────────────
// เมาส์บนสนาม
// ─────────────────────────────────────────────────────────────
let drag = null;

function worldAt(ev) {
  const r = cv.getBoundingClientRect();
  return {
    x: docCam() + (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}

/**
 * คลิกอยู่ห่างจาก "ตัวของจริง" ของชิ้นนี้เท่าไร — null = ไม่โดนตัวมัน
 *
 * ของแต่ละชนิดมีตัวจริงคนละแบบ จึงวัดคนละวิธี:
 *   ของกิน  = ระยะถึงเม็ดที่ใกล้ที่สุด (กรอบของมันคือกรอบรวมทั้งแถว ข้างในโล่ง)
 *   ไอเท็ม   = ระยะถึงกึ่งกลางชิ้น (วาดเป็นวงกลม ไม่ใช่สี่เหลี่ยมเต็มกรอบ)
 *   ที่เหลือ = ก้อนทึบเต็มกรอบอยู่แล้ว ให้ค่าคงที่เล็ก ๆ
 *
 * ── ทำไมของทึบไม่ใช่ 0 ──
 * ถ้าให้ 0 ก้อนทึบจะชนะทุกอย่างเสมอ เม็ดปลาที่วางทับลังอยู่จะคลิกไม่โดนเลย
 * ให้ 6 แทน = เม็ดที่คลิกตรงกลางเป๊ะ (ห่างไม่ถึง 6) ยังชนะได้ ส่วนคลิกห่าง ๆ ก้อนทึบชนะ
 */
const SOLID_DIST = 6;

/**
 * ระยะเผื่อรอบของที่ยังนับว่า "คลิกโดน" (พิกเซลสนาม)
 * เดิม 7 (เม็ด) / 4 (กรอบ) — เม็ดของกินรัศมีราว 9 บนจอโน้ตบุ๊กเหลือไม่กี่พิกเซลจริง คลิกพลาดบ่อย
 * ขยายขึ้นเพื่อให้ "กดติด" ง่าย ของที่ซ้อนกันยังตัดสินด้วยระยะใกล้สุดเหมือนเดิม จึงไม่เลือกผิดชิ้น
 */
const HIT_PAD = 11;
const BOX_PAD = 8;

function hitDist(d, it, p) {
  if (FOOD_T.has(it.t)) {
    const one = build(soloDoc(d, it));
    let best = null;
    for (const f of one.fish) {
      const dist = Math.hypot(f.x - p.x, f.y - p.y);
      if (dist <= f.r + HIT_PAD && (best === null || dist < best)) best = dist;
    }
    return best;
  }
  if (it.t === 'item') {
    const def = ITEM_DEFS[it.kind];
    const b = itemBox(d, it);
    const dist = Math.hypot(b.x + b.w / 2 - p.x, b.y + b.h / 2 - p.y);
    return dist <= (def ? def.r : 18) + HIT_PAD ? dist : null;
  }
  return SOLID_DIST;
}

/**
 * ของที่อยู่ใต้จุดที่คลิก
 *
 * ── ทำไมไม่ตัดสินด้วย "กรอบเล็กสุด" อย่างเดียวเหมือนเดิม ──
 * กรอบของของกินคือกรอบรวมของเม็ดทั้งแถว ซึ่งข้างในโล่งเป็นส่วนใหญ่
 * ลายที่วาดเอง (fishDots) กรอบยิ่งใหญ่และยิ่งโล่ง ของชิ้นเล็กที่บังเอิญซ้อนอยู่จึงชนะตลอด
 * ผลคือคลิกตรงเม็ดของลายแล้วไปเลือกของชิ้นอื่น กด Delete ก็ลบผิดชิ้น
 * (ผู้ใช้เจอจริง: คลิกตัว M แล้วเลือกไปโดนแถวปลาที่ทับอยู่ ลบเท่าไรตัว M ก็ไม่หาย
 *  วัดแล้ว: คลิกตรงเม็ดของลาย 19 เม็ด กติกาเก่าเลือกถูกแค่ 9 เม็ด)
 *
 * กติกาใหม่: ใครอยู่ใกล้จุดที่คลิกที่สุดคนนั้นชนะ ถ้าไม่โดนตัวใครเลยค่อยใช้กรอบเล็กสุด
 */
function pick(d, p) {
  let near = null;
  let box = null;
  for (const it of d.items) {
    // โหมดทั้งด่าน: จุดกดจับได้ที่ธงข้างบนเท่านั้น เส้นยาวกลางจอไม่แย่งนิ้วตอนลากพื้นหลัง
    if (it.t === 'jump' && view.mode === 'stage' && (p.y > 72 || !view.arcs)) continue;
    const b = itemBox(d, it);
    if (p.x < b.x - BOX_PAD || p.x > b.x + b.w + BOX_PAD || p.y < b.y - BOX_PAD || p.y > b.y + b.h + BOX_PAD) continue;
    const area = b.w * b.h;
    const dist = hitDist(d, it, p);
    if (dist !== null) {
      if (!near || dist < near.dist || (dist === near.dist && area < near.area)) near = { it, dist, area };
    } else if (!box || area < box.area) box = { it, area };
  }
  return (near && near.it) || (box && box.it) || null;
}

/** ท่อนที่ยังเป็นของเกม: มีของอยู่ใต้นิ้วไหม (ตำแหน่งจากฉากที่ปูจริง) */
function sceneHit(i, wx, y) {
  const sc = stageScene(), sl = sc.slots[i];
  const mine = (x) => x >= sl.x - 1 && x < sl.x + sl.w;
  const box = (q, top, h) => mine(q.x) && wx > q.x - BOX_PAD && wx < q.x + q.w + BOX_PAD && y > top - BOX_PAD && y < top + h + BOX_PAD;
  const dot = (q, r) => mine(q.x) && Math.hypot(q.x - wx, q.y - y) <= r + HIT_PAD;
  return sc.obs.some((o) => box(o, o.y, o.h)) || sc.pit.some((p) => box(p, GROUND_Y, 34))
    || sc.plats.some((p) => (p.kind === 'hill' ? box(p, GROUND_Y - p.h, p.h) : box(p, p.top, LEDGE_THICK)))
    || sc.fallers.some((f) => box(f, FALL_Y, f.h)) || sc.hazards.some((h) => box(h, h.y - 30, h.h + 60))
    || sc.fish.some((f) => dot(f, f.r)) || sc.pickups.some((p) => dot(p, ITEM_DEFS[p.kind]?.r || 18))
    || (view.arcs && y < 72 && sc.jumps.some((j) => mine(j) && Math.abs(wx - j) < 14));
}

/** แตะของชิ้นไหนก็ได้บนจอ: หาว่าอยู่ท่อนไหน (ดูท่อนข้าง ๆ ด้วย ของยื่นข้ามขอบได้) แล้วทำให้ท่อนนั้นแก้ได้เลย */
function grabStage(wx, y) {
  const at = slotAt(wx);
  for (const i of [at, at - 1, at + 1]) {
    let sl = stageScene().slots[i];
    if (!sl) continue;
    if (sl.doc && !docById(sl.doc).exact) { ownSlot(i); sl = stageScene().slots[i]; }
    const own = sl.doc && docById(sl.doc);
    if (own ? !pick(own, { x: wx - sl.x, y }) : !sceneHit(i, wx, y)) continue;
    ownSlot(i);
    return true;
  }
  return false;
}

function pinAt(wx, y) {
  return pinList().find(([kind, q]) => {
    const x = pinX(q);
    if (FISH_PINS[kind]) return Math.abs(x - wx) < 34 && y > PIN_BOX[kind][0] && y < PIN_BOX[kind][1];
    if (kind !== 'glade') return Math.abs(x - wx) < 24 && Math.abs(y - PICKUP_Y) < 26;
    const s = x - view.cam;
    return s + gladeOf(stage().id).to > 0 && s + gladeOf(stage().id).from < W && Math.abs(gladeTagX(s) - (wx - view.cam)) < GLADE_TAG.hw && Math.abs(y - GLADE_TAG.y) < 18;
  });
}

cv.addEventListener('pointerdown', (ev) => {
  // คลิกขวาไว้ยกเลิก G/S (ดักไว้ที่คีย์ลัดแบบ Blender) นอกนั้นไม่ทำอะไร ไม่ไปเลือกชิ้น
  if (ev.button === 2) return;
  cv.setPointerCapture(ev.pointerId);
  let p = worldAt(ev);
  const wide = ev.pointerType === 'touch' ? 24 : 12;
  const start = { px: ev.clientX, py: ev.clientY, before: null };
  if (view.mode === 'stage' && ev.button !== 1) {
    const wx = p.x + editOff();
    const pin = pinAt(wx, p.y);
    if (pin) { clearSel(); if (FISH_PINS[pin[0]]) selPin = { kind: pin[0], q: pin[1] }; renderInspector(); drag = { kind: 'pin', pin: pin[1], glade: pin[0] === 'glade', off: wx - pinX(pin[1]), ...start, before: snapshot() }; return; }
    const own = sel && slotDoc(), cur0 = own && byId(own, sel), hx = cur0 ? handleX(own, cur0) : null, hb = cur0 && itemBox(own, cur0);
    const onHandle = hx !== null && Math.abs(p.x - hx) < wide && Math.abs(p.y - (hb.y + hb.h / 2)) < wide + 4;
    if (!onHandle && !grabStage(wx, p.y)) {
      if (!ev.shiftKey) clearSel();
      renderInspector();
      drag = { kind: 'pan', sx: ev.clientX, cam: view.cam };
      return;
    }
    p = worldAt(ev);
  }
  // คลิกกลางค้าง = เลื่อนจอเสมอ แม้กดโดนชิ้นอยู่ (แบบ Blender)
  if (locked() || ev.button === 1) { ev.preventDefault(); drag = { kind: 'pan', sx: ev.clientX, cam: view.cam }; return; }
  const d = doc();

  // ที่จับยืดปลายขวาของชิ้นที่เลือกอยู่ มาก่อนเสมอ
  const it = sel && byId(d, sel);
  if (it) {
    const hx = handleX(d, it);
    const b = itemBox(d, it);
    if (hx !== null && Math.abs(p.x - hx) < wide && Math.abs(p.y - (b.y + b.h / 2)) < wide + 4) {
      drag = { kind: 'resize', id: it.id, ...start, before: snapshot() };
      return;
    }
  }

  const hit = pick(d, p);
  if (hit) {
    // Shift+คลิก = เลือกเพิ่ม / เอาออก ไม่ลาก (ปล่อย Shift แล้วยังเลือกค้าง)
    if (ev.shiftKey) {
      toggleSel(d, hit);
      renderInspector();
      return;
    }
    // คลิกชิ้นที่อยู่ในชุดที่เลือกไว้หลายชิ้น = ลากทั้งชุด ไม่ล้างการเลือก
    const picked = selIds(d);
    const keepMulti = multi.size > 0 && picked.includes(hit.id) && picked.length > 1;
    if (!keepMulti) multi.clear();
    sel = hit.id;
    renderInspector();
    // ── ย้ายหลายชิ้นพร้อมกัน: ชุดที่ Shift เลือกไว้ หรือกลุ่ม/ชุดจัดวาง (กด Alt ค้าง = ย้ายชิ้นเดียว) ──
    // ย้ายเฉพาะชิ้นที่เป็นพิกัดอิสระ ชิ้นที่เกาะจุดกดตามจุดกดไปเอง ระยะในชุดจึงไม่เพี้ยน
    const many = ev.altKey ? [] : keepMulti ? picked : hit.grp ? selIds(d) : [];
    if (many.length > 1) {
      const orig = new Map(movableIn(d, many).map((q) => [q.id, q.x]));
      drag = { kind: 'group', grp: hit.grp, sx: p.x, sy: p.y, orig, raise: raiseInfo(d, many), ...start, before: snapshot() };
      if (view.mode === 'stage') drag.warned = true;
      return;
    }
    // ของกินลากขึ้นลงได้ด้วย จึงต้องจำระยะแนวตั้งจากจุดที่จับไว้ ไม่งั้นแถวจะกระตุกมาอยู่ใต้นิ้ว
    // พื้นลอยจำระยะจากผิวบนที่จับ — ลากขึ้นลงแล้วแผ่นไม่กระตุกมาอยู่ใต้นิ้ว
    const offY = hit.t === 'ledge' ? p.y - (GROUND_Y - hit.lift)
      : hit.t === 'hill' ? p.y - (GROUND_Y - hit.h)
      : canLift(hit) ? p.y - (A.RUN_Y - (hit.rise || 0)) : 0;
    drag = { kind: 'move', id: hit.id, off: p.x - xOf(d, hit), offY, sy: p.y, ...start, before: snapshot() };
    return;
  }

  // คลิกที่ว่าง = เลิกเลือกทั้งหมด (Shift ค้างอยู่ = คงการเลือกไว้ แค่เลื่อนจอ)
  if (!ev.shiftKey) clearSel();
  renderInspector();
  drag = { kind: 'pan', sx: ev.clientX, cam: view.cam };
});

cv.addEventListener('pointermove', (ev) => onDrag(ev));

/** ลากของใกล้ขอบซ้าย/ขวาของสนาม = จอเลื่อนตามให้เอง */
function edgePan() {
  if (!drag || !drag.last || view.mode !== 'stage' || drag.kind === 'pan' || drag.kind === 'resize') return;
  const r = cv.getBoundingClientRect(), x = (drag.last.clientX - r.left) / r.width;
  const v = x < .06 ? x / .06 - 1 : x > .94 ? (x - .94) / .06 : 0;
  if (!v) return;
  view.cam = clampCam(view.cam + Math.max(-1, Math.min(1, v)) * 9);
  onDrag(drag.last);
}

function onDrag(ev) {
  if (!drag) return;
  const d = doc();

  if (drag.kind === 'pan') {
    const r = cv.getBoundingClientRect();
    view.cam = clampCam(drag.cam - (ev.clientX - drag.sx) * (W / r.width));
    return;
  }

  // แตะเฉย ๆ มือสั่นนิดหน่อย = แค่เลือก ของไม่ขยับ และไม่กินก้าวย้อนกลับ
  if (drag.before) {
    if (Math.hypot(ev.clientX - drag.px, ev.clientY - drag.py) < (ev.pointerType === 'touch' ? 7 : 3)) return;
    pushUndo(drag.before);
    drag.before = null;
  }
  drag.last = { clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType };

  const p = worldAt(ev);

  if (drag.kind === 'pin') {
    // ลานมินิเกมต้องมีทางวิ่งเข้าก่อนถึงลาน และจบก่อนเส้นชัย
    const [lo, hi] = drag.glade ? [480 - gladeOf(stage().id).from, stageScene().width - gladeOf(stage().id).to] : [0, stageScene().width - 1];
    const wx = Math.max(lo, Math.min(hi, p.x + editOff() - drag.off)), i = slotAt(wx);
    drag.pin.step = i;
    drag.pin.x = Math.round(wx - stageScene().slots[i].x);
    return;
  }

  if (drag.kind === 'group') {
    const dx = Math.round(p.x - drag.sx);
    for (const [id, x0] of drag.orig) {
      const q = byId(d, id);
      if (q) q.x = x0 + dx;
    }
    // ขึ้นลง: ต้องขยับแนวตั้งเกิน 6px ก่อน ลากแนวนอนมือสั่นแล้วความสูงไม่เพี้ยน
    const dy = p.y - drag.sy;
    if (drag.lifting || Math.abs(dy) > 6) {
      if (drag.raise.ok) {
        drag.lifting = true;
        raiseAll(d, drag.raise.start, Math.round(-dy));
      } else if (!drag.warned && Math.abs(dy) > 14) {
        drag.warned = true;
        warnNoRaise(drag.raise);
      }
    }
    dirty();
    renderInspector();
    return;
  }

  const it = byId(d, drag.id);
  if (!it) return;

  if (drag.kind === 'move') {
    snapTo(d, it, Math.round(p.x - drag.off));
    // ต้องขยับแนวตั้งเกิน LANE_SNAP ก่อนถึงนับว่าตั้งใจลากขึ้นลง — ลากแนวนอนมือสั่นนิดหน่อยแถวไม่หลุดชั้น
    if (it.t === 'fishRun' && !d.bonus && (drag.lifting || Math.abs(p.y - drag.sy) > LANE_SNAP)) {
      drag.lifting = true;
      setRise(it, A.RUN_Y - (p.y - drag.offY));
    }
    // พื้นลอย: ลากขึ้นลงได้อิสระ = ปรับ "ลอยสูงจากพื้น" (ช่องในแผงขวาขยับตาม) — ต้องขยับเกิน 6px ก่อน
    // ลากแนวนอนมือสั่นนิดหน่อยความสูงไม่เพี้ยน
    if (it.t === 'ledge' && (drag.lifting || Math.abs(p.y - drag.sy) > 6)) {
      drag.lifting = true;
      it.lift = clampLift(GROUND_Y - (p.y - drag.offY));
    }
    // เนิน: ลากขึ้นลง = ปรับความสูงยอดเนิน (ช่อง "สูง" ในแผงขวาขยับตาม)
    if (it.t === 'hill' && (drag.lifting || Math.abs(p.y - drag.sy) > 6)) {
      drag.lifting = true;
      it.h = clampHill(GROUND_Y - (p.y - drag.offY));
    }
    // ของกินชนิดอื่น (ลายวาดเอง โค้ง ซุ้ม คลื่น เกล็ดหิมะ) เลื่อนขึ้นลงได้ทุกพิกเซล ไม่ดูดเข้าชั้น
    if ((it.t !== 'fishRun' || d.bonus) && canLift(it) && (drag.lifting || Math.abs(p.y - drag.sy) > 6)) {
      drag.lifting = true;
      it.rise = Math.round(A.RUN_Y - (p.y - drag.offY));
    }
    dirty();
    renderInspector();
    return;
  }

  if (drag.kind === 'resize') {
    const left = xOf(d, it);
    if (it.t === 'pit') it.w = Math.max(40, Math.round(p.x - left));
    else if (PLAT_T.has(it.t)) it.w = Math.max(80, Math.round(p.x - left));
    else {
      if (it.runTo) delete it.runTo;
      it.n = Math.max(1, Math.round((p.x - left) / it.gap) + 1);
    }
    dirty();
    renderInspector();
  }
}

/**
 * ลากของข้ามเส้นแบ่งท่อน = ย้ายไปเป็นของท่อนนั้นจริง ๆ (ของที่เกาะจุดกดไปทั้งชุด)
 * ตำแหน่งบนจอไม่ขยับ · ชิ้นที่แยกจากจุดกดเดิมกลายเป็นพิกัดอิสระที่เดิม
 */
function settleSel() {
  const from = view.slot, d = view.mode === 'stage' && slotDoc();
  if (!d) return;
  const ids = new Set(selIds(d));
  for (const q of d.items) if (q.link && ids.has(q.link.id)) ids.add(q.id);
  const its = d.items.filter((q) => ids.has(q.id));
  if (!its.length) return;
  const boxes = its.map((q) => itemBox(d, q));
  const mid = (Math.min(...boxes.map((b) => b.x)) + Math.max(...boxes.map((b) => b.x + b.w))) / 2;
  const sl = stageScene().slots, wx = sl[from].x + mid, to = slotAt(wx);
  if (to === from) return;
  const keep = [...multi], main = sel, dx = sl[from].x - sl[to].x;
  for (const q of its) if (q.link && !ids.has(q.link.id)) { q.x = xOf(d, q); delete q.link; }
  for (const q of d.items) {
    if (q.runTo && ids.has(q.runTo) !== ids.has(q.id)) { q.n = countOf(d, q); delete q.runTo; }
  }
  d.items = d.items.filter((q) => !ids.has(q.id));
  const t = ownSlot(to);
  for (const q of its) { if (!q.link) q.x += dx; t.items.push(q); }
  sel = main; keep.forEach((id) => multi.add(id));
  dirty();
  renderInspector();
}

function endDrag() {
  skySnap = null;
  if (drag && drag.kind === 'pin') {
    if (!drag.before) { savePins(); ED.onChange?.(); }
    drag = null;
    return;
  }
  if (drag && drag.before) { drag = null; return; }        // แค่แตะเลือก
  if (drag && drag.kind !== 'pan') {
    if (drag.kind !== 'resize') settleSel();
    updateCount();
    // ความกว้างท่อนกับไอคอนบนไทม์ไลน์อาจเปลี่ยน — อัปเดตทีเดียวตอนปล่อยมือ
    // ไม่ใช่ทุกเฟรมระหว่างลาก เพราะมันสร้างปุ่มใหม่ทั้งแถบ
    if (view.mode === 'stage') renderStageUI();
  }
  drag = null;
}

cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', endDrag);

// ── ลากจากกล่องเครื่องมือ ─────────────────────────────
/**
 * ลากชิปลงสนาม / แตะชิปเพื่อวางกลางจอ
 * นิ้วปัดกล่องของตามแนวเลื่อน = เบราว์เซอร์เลื่อนกล่องให้ (touch-action ใน editor.css) แล้วยกเลิกการลากมาเอง ไม่วางของ
 *   place(wx, y) = ลงสนามครั้งแรก · follow(wx, y) = ลากต่อในสนาม · tap() = แตะเฉย ๆ · done() = ปล่อย
 */
function wireDrag(el, { place, follow, tap, done }) {
  el.addEventListener('pointerdown', (ev) => {
    if (ev.button || view.refIdx >= 0 || (view.mode !== 'stage' && locked())) return;
    if (ev.pointerType === 'mouse') ev.preventDefault();
    const x0 = ev.clientX, y0 = ev.clientY;
    let ghost = null, placed = false;
    const end = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel);
      ghost?.remove();
    };
    const move = (e) => {
      if (e.pointerId !== ev.pointerId) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return;
        ghost = document.createElement('div');
        ghost.className = 'dragghost';
        const pic = el.querySelector('canvas'), c = document.createElement('canvas');
        if (pic) { c.width = pic.width; c.height = pic.height; c.style.width = pic.clientWidth + 'px'; c.style.height = pic.clientHeight + 'px'; if (pic.width) c.getContext('2d').drawImage(pic, 0, 0); ghost.append(c); }
        document.body.append(ghost);
      }
      const r = cv.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      ghost.hidden = placed;
      ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -70%)`;
      if (!inside) return;
      const wx = view.cam + (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
      if (!placed) { placed = true; ghost.hidden = true; place(wx, y); } else follow?.(wx, y);
    };
    const up = (e) => { if (e.pointerId !== ev.pointerId) return; const moved = !!ghost; end(); if (placed) done?.(); else if (!moved) tap(); };
    const cancel = (e) => { if (e.pointerId === ev.pointerId) { end(); if (placed) done?.(); } };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
  });
}

function wireChip(el, kit) {
  if (kit.t === 'pin') {
    let q = null;
    return wireDrag(el, {
      place(wx) { q = addPin(kit.kind, wx); }, follow(wx) { if (q) movePin(q, wx); },
      tap() { addPin(kit.kind, view.cam + W / 2); pinsDone(); }, done: pinsDone,
    });
  }
  let made = null;
  const finish = () => {
    if (kit.t === 'fishSky') skyPlaced(made);
    skySnap = null;
    settleSel();
    updateCount();
    renderInspector();
    if (view.mode === 'stage') renderStageUI();
  };
  wireDrag(el, {
    // พิกัดต้องหัก editOff เสมอ — โหมดทั้งด่านวางเอกสารไว้กลางด่าน
    place(wx, y) { multi.clear(); aimAt(wx); made = addItem(kit, wx - editOff(), y); },
    follow(wx, y) {
      // ระหว่างลากไม่ผ่าน mutate เพราะไม่อยากได้ก้อนย้อนกลับหนึ่งก้อนต่อหนึ่งเฟรม
      const d = doc(), it = byId(d, made.id);
      if (!it) return;
      snapTo(d, it, Math.round(wx - editOff() - gripX(kit)));
      liftTo(it, y);
      dirty();
    },
    // แตะเฉย ๆ = วางกลางจอ (ของแข็งเลี่ยงไปที่ว่างข้าง ๆ)
    tap() {
      multi.clear();
      const spot = kit.t === 'fishSky' ? skyFor() : null;
      aimAt(spot ? spot.at : view.cam + W / 2);
      made = addItem(kit, spot ? spot.at - editOff() + A.DBL_PEAK - skyMid(spot.pit) : Math.round(freeX(kit, docCam() + W / 2)));
      finish();
      if (spot) ED.onSay?.('วางลายคร่อมสิ่งกีดขวางให้แล้ว');
    },
    done: finish,
  });
}

// ── แถบภาพรวมใช้เลื่อนจอ ──────────────────────────────
let stripDrag = false;

function stripSeek(ev) {
  const r = strip.getBoundingClientRect();
  const span = Math.max(scene.width + 240, W + 240);
  const world = ((ev.clientX - r.left) / r.width) * span - 120;
  view.cam = clampCam(world - W / 2);
}

strip.addEventListener('pointerdown', (ev) => { stripDrag = true; strip.setPointerCapture(ev.pointerId); stripSeek(ev); });
strip.addEventListener('pointermove', (ev) => { if (stripDrag) stripSeek(ev); });
strip.addEventListener('pointerup', () => { stripDrag = false; });

// ── ปุ่มลัด ───────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
// คีย์ลัดแบบ Blender
//
// ── G / S เป็น "โหมดค้าง" ไม่ใช่การลาก ──
// กด G แล้วของที่เลือกจะเดินตามเมาส์ทันทีโดยไม่ต้องกดค้าง จนกว่าจะคลิกซ้าย/Enter (ยืนยัน)
// หรือคลิกขวา/Esc (ยกเลิก คืนที่เดิมเป๊ะ) ระหว่างนั้นกด X/Y ล็อกแกน พิมพ์ตัวเลขใส่ระยะตรง ๆ ได้
// ทั้งหมดนับเป็นก้าวย้อนกลับก้าวเดียว (Ctrl+Z ทีเดียวกลับที่เดิม)
//
// รายการคีย์ทั้งหมดอยู่ใน KEYS ข้างล่าง — แผง ? กับไฟล์ EDITOR_KEYS.txt สร้างจากชุดเดียวกัน
// เพิ่มคีย์ใหม่ต้องเพิ่มใน KEYS ด้วย ไม่งั้นแผงช่วยจำจะไม่รู้จัก
// ─────────────────────────────────────────────────────────────

/** ตำแหน่งเมาส์ล่าสุดบนสนาม (พิกัดเอกสาร) — G/S ใช้เป็นจุดตั้งต้น */
let lastP = { x: 0, y: 0 };
/** โหมดค้างที่กำลังทำอยู่ (G ย้าย / S ยืด) — null = ไม่มี */
let gmod = null;

const KEYS = [
  ['ย้าย / ยืด (แบบ Blender)', [
    ['G', 'ย้ายชิ้นที่เลือก — ของเดินตามเมาส์เลย ไม่ต้องกดค้าง'],
    ['S', 'ยืด/หด (ความกว้างหลุม-พื้นลอย หรือจำนวนเม็ด/หนาม) ตามระยะเมาส์'],
    ['X · Y', 'ระหว่าง G: ล็อกให้ขยับแนวนอนอย่างเดียว / แนวตั้งอย่างเดียว (กดซ้ำ = ปลดล็อก)'],
    ['พิมพ์ตัวเลข', 'ระหว่าง G: ระยะเป๊ะเป็นพิกเซล เช่น G 40 Enter, G - 1 2 Enter · ระหว่าง S: ตัวคูณ เช่น S 2 Enter'],
    ['Ctrl (ค้าง)', 'ระหว่าง G: ไม่ดูดเข้าจุดกด วางตรงไหนก็อยู่ตรงนั้น'],
    ['Shift (ค้าง)', 'ระหว่าง G/S: ขยับละเอียด ช้าลง 10 เท่า'],
    ['คลิกซ้าย · Enter · Space', 'ยืนยัน'],
    ['คลิกขวา · Esc', 'ยกเลิก คืนที่เดิม (ระหว่าง G/S)'],
  ]],
  ['เลือก / แก้ชิ้น', [
    ['คลิก', 'เลือกชิ้น (คลิกค้างแล้วลากก็ยังได้เหมือนเดิม)'],
    ['Tab · Shift+Tab', 'เลือกชิ้นถัดไป / ก่อนหน้า (เรียงซ้ายไปขวา)'],
    ['Esc', 'เลิกเลือกทั้งหมด'],
    ['Shift+คลิก', 'เลือกหลายชิ้น (คลิกซ้ำ = เอาออก) — ปล่อย Shift แล้วยังเลือกค้าง ลาก / G / ลูกศร / Delete ทำพร้อมกัน'],
    ['Ctrl+J', 'รวมที่เลือกเป็นกลุ่ม · เลือกกลุ่มเดิม + ชิ้นอื่นแล้วกด = จับกลุ่มเพิ่ม'],
    ['Ctrl+K', 'ยกเลิกกลุ่มของชิ้นที่เลือก'],
    ['คลิกขวา', 'เมนู: รวมกลุ่ม / จับกลุ่มเพิ่ม / ยกเลิกรวมกลุ่ม / ลบ / เลิกเลือก'],
    ['Alt+ลาก', 'ย้ายชิ้นเดียวในกลุ่ม โดยไม่ลากทั้งกลุ่ม'],
    ['Shift+D', 'ทำสำเนาแล้วย้ายต่อทันที (เหมือน Blender)'],
    ['Ctrl+D', 'ทำสำเนาวางถัดไปทางขวา 60px'],
    ['X · Delete', 'ลบที่เลือกทั้งหมด (รวมทั้งกลุ่ม) · Ctrl+Z เอาคืนได้'],
    ['← →', 'ขยับทีละ 1px · Shift = ทีละ 10px'],
  ]],
  ['มุมมอง', [
    ['F · Numpad .', 'เลื่อนจอไปที่ชิ้นที่เลือก'],
    ['Home', 'กลับไปต้นท่อน'],
    ['ลูกกลิ้งเมาส์', 'เลื่อนจอซ้าย-ขวา'],
    ['คลิกกลางค้าง', 'ลากเลื่อนจอ (คลิกค้างที่ที่ว่างก็ได้)'],
    ['Space', 'เล่น / หยุด การวิ่งทดสอบ'],
  ]],
  ['ทั่วไป', [
    ['Ctrl+Z', 'ย้อนกลับ'],
    ['Ctrl+Shift+Z · Ctrl+Y', 'ทำซ้ำ'],
    ['? · F1', 'เปิด/ปิดแผงคีย์ลัดนี้'],
  ]],
];

// ── แถบบอกสถานะระหว่าง G/S (มุมล่างเหมือนแถบสถานะของ Blender) ──
const modalBar = document.createElement('div');
modalBar.className = 'modalbar hidden';
document.body.appendChild(modalBar);

function showModalBar(text) {
  modalBar.innerHTML = text;
  modalBar.classList.remove('hidden');
}

/** ชิ้นนี้ยืดได้ไหม (มีที่จับปลายขวา = ยืดได้) */
function scalable(d, it) {
  return handleX(d, it) !== null && !(it.t === 'fishRun' && it.runTo);
}

/**
 * ชิ้นนี้ขยับขึ้นลงได้ไหม — ของกินทุกชนิด
 * เดิมได้แค่แถวพื้นกับลายวาดเอง โค้งกับคลื่นติดอยู่ระดับเดียวตลอด ย้ายไปวางสูงต่ำตามใจไม่ได้
 * แถวพื้นยังดูดเข้าชั้นมาตรฐานเหมือนเดิม (setRise) ส่วนชนิดอื่นยกได้ทุกพิกเซล
 */
const canLift = (it) => FOOD_T.has(it.t) && it.t !== 'fishSky';     // ลายกระโดดสองชั้นอยู่ตรงทางกระโดดเสมอ ยกแล้วเก็บไม่ได้

function startModal(kind) {
  const d = doc();
  const it = sel && byId(d, sel);
  if (!it || locked()) return;
  if (kind === 'scale' && !scalable(d, it)) {
    showModalBar('<b>S</b> ชิ้นนี้ยืดไม่ได้ — ยืดได้เฉพาะหลุม พื้นลอย แถวหนาม และแถวของกิน');
    setTimeout(() => { if (!gmod) modalBar.classList.add('hidden'); }, 1800);
    return;
  }
  playing = false;
  pushUndo();
  const left = xOf(d, it);
  // หลายชิ้น (Shift เลือก / กลุ่ม) — G ย้ายทุกชิ้นพร้อมกันแนวนอน · S ยังยืดเฉพาะชิ้นหลัก
  const group = kind === 'grab' ? selIds(d) : [];
  gmod = {
    kind,
    id: it.id,
    many: group.length > 1 ? movableIn(d, group).map((q) => [q.id, q.x]) : null,
    raise: group.length > 1 ? raiseInfo(d, group) : null,
    snap: undoStack[undoStack.length - 1],   // ก้อนที่ pushUndo เพิ่งเก็บ = สถานะก่อนเริ่ม
    startX: left,
    startRise: it.rise || 0,
    startLift: it.lift,
    startH: it.h,
    startW: it.w,
    startN: it.n,
    startArm: it.arm || 24,
    startP: { ...lastP },
    // เคอร์เซอร์เสมือน: สะสมระยะที่เมาส์ขยับ (คูณ 0.1 ตอนกด Shift) — กด/ปล่อย Shift แล้วของไม่กระโดด
    cur: { ...lastP },
    // ยืด: วัดจากขอบซ้ายของชิ้น เมาส์ห่างขอบซ้ายเท่าเดิม = ขนาดเดิม (แบบ S ของ Blender)
    pivot: left,
    axis: null,
    typed: '',
    free: false,
  };
  updateModal();
}

/** คำนวณตำแหน่ง/ขนาดใหม่จากจุดตั้งต้นทุกครั้ง (ไม่สะสม) — ยกเลิกแล้วจึงกลับที่เดิมเป๊ะ */
function updateModal() {
  const m = gmod;
  const d = doc();
  const it = byId(d, m.id);
  if (!it) { gmod = null; return; }
  const typed = m.typed === '' || m.typed === '-' ? null : Number(m.typed);

  if (m.kind === 'grab') {
    let dx = m.cur.x - m.startP.x;
    let dy = m.cur.y - m.startP.y;
    if (typed !== null && Number.isFinite(typed)) {
      // พิมพ์ตัวเลข = ระยะตรง ๆ ตามแกนที่ล็อก (ไม่ล็อก = แนวนอน) · แนวตั้งนับขึ้นเป็นบวก
      if (m.axis === 'y') { dx = 0; dy = -typed; } else { dx = typed; dy = 0; }
    }
    if (m.axis === 'x') dy = 0;
    if (m.axis === 'y') dx = 0;

    if (m.many) {
      // ย้ายทั้งชุด ระยะห่างในชุดคงเดิม (ไม่ดูดเข้าจุดกด — ชุดทั้งชุดจะเบี้ยว)
      const step = Math.round(dx);
      for (const [id, x0] of m.many) { const q = byId(d, id); if (q) q.x = x0 + step; }
      // ขึ้นลงได้เฉพาะชุดที่ทุกชิ้นปรับความสูงได้ — ไม่งั้นเตือนแทน (ซ้ายขวายังได้)
      const up = Math.round(-dy);
      let upTxt = '';
      if (m.raise.ok) {
        raiseAll(d, m.raise.start, up);
        upTxt = ` · สูง ${up >= 0 ? '+' : ''}${up}`;
      } else if (Math.abs(dy) > 14 || m.axis === 'y') {
        upTxt = ` · <em>ขึ้นลงไม่ได้ — มี ${esc(m.raise.stuck)} ที่ปรับความสูงไม่ได้</em>`;
      }
      showModalBar(`<b>G ย้าย ${selIds(d).length} ชิ้น</b> x ${step >= 0 ? '+' : ''}${step}${upTxt}`
        + (m.typed ? ` · พิมพ์: <kbd>${m.typed}</kbd>` : '')
        + '<span>คลิกซ้าย/Enter ยืนยัน · คลิกขวา/Esc ยกเลิก · X/Y ล็อกแกน · พิมพ์ระยะได้ · Shift ละเอียด</span>');
      dirty();
      renderInspector();
      return;
    }

    const want = Math.round(m.startX + dx);
    if (m.free) { it.x = want; delete it.link; } else snapTo(d, it, want);

    if (it.t === 'ledge') it.lift = clampLift(m.startLift - dy);
    if (it.t === 'hill') it.h = clampHill(m.startH - dy);
    if (canLift(it)) {
      const rise = m.startRise - dy;
      if (it.t === 'fishRun' && !d.bonus) {
        if (dy === 0) it.rise = m.startRise; else setRise(it, rise);
      } else {
        if (it.t === 'fishRun') it.lane = 'custom';
        it.rise = Math.round(rise);
      }
    }

    const nx = Math.round(xOf(d, it) - m.startX);
    const ny = it.t === 'ledge' ? it.lift - m.startLift
      : it.t === 'hill' ? it.h - m.startH : Math.round((it.rise || 0) - m.startRise);
    const upDown = canRaise(it);
    const ax = m.axis === 'x' ? ' · <em>ล็อกแนวนอน</em>' : m.axis === 'y' ? ' · <em>ล็อกแนวตั้ง</em>' : '';
    const snapTxt = it.link ? ' · <em>เกาะจุดกด</em>' : '';
    showModalBar(`<b>G ย้าย</b> x ${nx >= 0 ? '+' : ''}${nx}${upDown ? ` · สูง ${ny >= 0 ? '+' : ''}${ny}` : ''}`
      + (m.typed ? ` · พิมพ์: <kbd>${m.typed}</kbd>` : '') + ax + snapTxt
      + '<span>คลิกซ้าย/Enter ยืนยัน · คลิกขวา/Esc ยกเลิก · X/Y ล็อกแกน · Ctrl ไม่ดูด · Shift ละเอียด</span>');
  } else {
    const base = Math.max(40, Math.abs(m.startP.x - m.pivot));
    let f = 1 + (m.cur.x - m.startP.x) / base;
    if (typed !== null && Number.isFinite(typed)) f = typed;
    f = Math.max(0.05, f);

    let label = '';
    if (it.t === 'pit' || PLAT_T.has(it.t)) {
      it.w = Math.max(it.t === 'pit' ? 40 : 80, Math.round(m.startW * f));
      label = `กว้าง ${it.w}px`;
    } else if (it.t === 'fishFlake') {
      it.arm = Math.max(8, Math.min(90, Math.round(m.startArm * f)));
      label = `แขน ${it.arm}px`;
    } else {
      it.n = Math.max(1, Math.round(m.startN * f));
      label = `${it.n} ชิ้น`;
    }
    showModalBar(`<b>S ยืด</b> ×${f.toFixed(2)} · ${label}`
      + (m.typed ? ` · พิมพ์: <kbd>${m.typed}</kbd>` : '')
      + '<span>คลิกซ้าย/Enter ยืนยัน · คลิกขวา/Esc ยกเลิก · พิมพ์ตัวคูณได้ เช่น 2 · Shift ละเอียด</span>');
  }
  dirty();
  renderInspector();
}

function endModal(ok) {
  const m = gmod;
  gmod = null;
  modalBar.classList.add('hidden');
  if (!m) return;
  if (ok) {
    updateCount();
    if (view.mode === 'stage') renderStageUI();
    return;
  }
  // ยกเลิก = คืนสถานะก่อนเริ่ม และถอนก้าวย้อนกลับที่เพิ่งเก็บทิ้ง (ไม่ได้ทำอะไรจริง)
  undoStack.pop();
  syncHistoryBtns();
  applySnapshot(m.snap);
  sel = m.id;
  renderInspector();
}

/**
 * ปุ่มที่กด "ตามตำแหน่งบนแป้น" ไม่ใช่ตัวอักษรที่พิมพ์ออกมา
 *
 * ── ทำไมไม่ใช้ ev.key ตรง ๆ ──
 * แป้นพิมพ์ภาษาไทย (เกษมณี) ปุ่ม G พิมพ์ออกมาเป็น "เ" ปุ่ม Z เป็น "ผ" แถวตัวเลขเป็น ๅ / - ภ ถ
 * ev.key จึงไม่เคยเป็น 'g' / 'z' / '1' เลยตราบที่เปิดภาษาไทยค้างไว้ = คีย์ลัดทุกตัวตาย
 * ev.code บอกตำแหน่งปุ่มจริง (KeyG, Digit1) ไม่ขึ้นกับภาษาที่เปิดอยู่ แปลงกลับเป็นตัวอังกฤษที่นี่ที่เดียว
 * ปุ่มพิเศษ (Delete, ลูกศร, Escape, Enter ...) ev.key เป็นชื่ออังกฤษทุกภาษาอยู่แล้ว ใช้ตามเดิม
 */
function keyOf(ev) {
  const c = ev.code || '';
  let m = /^Key([A-Z])$/.exec(c);
  if (m) return ev.shiftKey ? m[1] : m[1].toLowerCase();
  m = /^(?:Digit|Numpad)([0-9])$/.exec(c);
  if (m && !(c.startsWith('Digit') && ev.shiftKey)) return m[1];
  if (c === 'Slash' && ev.shiftKey) return '?';
  if (c === 'Period' || c === 'NumpadDecimal') return '.';
  if ((c === 'Minus' && !ev.shiftKey) || c === 'NumpadSubtract') return '-';
  if (c === 'Space') return ' ';
  return ev.key;
}

/** คีย์ระหว่างโหมดค้าง — คืน true ถ้ากินคีย์นี้ไปแล้ว */
function modalKey(ev) {
  if (!gmod) return false;
  const k = keyOf(ev);
  ev.preventDefault();
  if (k === 'Escape') { endModal(false); return true; }
  if (k === 'Enter' || k === ' ') { endModal(true); return true; }
  if (gmod.kind === 'grab' && (k === 'x' || k === 'X' || k === 'y' || k === 'Y')) {
    const a = k.toLowerCase();
    gmod.axis = gmod.axis === a ? null : a;
    updateModal();
    return true;
  }
  if (/^[0-9.]$/.test(k)) { gmod.typed += k; updateModal(); return true; }
  if (k === '-' ) { gmod.typed = gmod.typed.startsWith('-') ? gmod.typed.slice(1) : '-' + gmod.typed; updateModal(); return true; }
  if (k === 'Backspace') { gmod.typed = gmod.typed.slice(0, -1); updateModal(); return true; }
  if (k === 'Control' || k === 'Meta') { gmod.free = true; updateModal(); return true; }
  return true;   // คีย์อื่นระหว่างโหมดค้างไม่ทำอะไร (กันพลาดไปสั่งอย่างอื่น)
}

window.addEventListener('keyup', (ev) => {
  if (gmod && (ev.key === 'Control' || ev.key === 'Meta')) { gmod.free = false; updateModal(); }
});

// ── เมาส์ระหว่างโหมดค้าง ──
// ฟังทั้งหน้าต่าง ไม่ใช่แค่ผ้าใบ — เมาส์หลุดขอบสนามไประหว่าง G ของยังตามอยู่
window.addEventListener('pointermove', (ev) => {
  const p = worldAt(ev);
  if (gmod) {
    const k = ev.shiftKey ? 0.1 : 1;
    gmod.cur.x += (p.x - lastP.x) * k;
    gmod.cur.y += (p.y - lastP.y) * k;
    lastP = p;
    updateModal();
    return;
  }
  lastP = p;
});
// คลิกที่ไหนก็ได้ระหว่างโหมดค้าง = ซ้ายยืนยัน ขวายกเลิก — ดักตั้งแต่ขาลง ไม่ให้คลิกไปเลือกชิ้นอื่นต่อ
window.addEventListener('pointerdown', (ev) => {
  if (!gmod) return;
  ev.preventDefault();
  ev.stopPropagation();
  if (ev.button === 2) noMenuOnce = true;   // คลิกขวานี้ใช้ยกเลิกแล้ว ไม่ต้องเปิดเมนู
  endModal(ev.button !== 2);
}, true);

/** ชิ้นทั้งหมดเรียงซ้ายไปขวา — Tab เลือกทีละชิ้น */
function itemsInOrder(d) {
  return [...d.items].sort((a, b) => xOf(d, a) - xOf(d, b) || itemBox(d, a).y - itemBox(d, b).y);
}

function frameSelected() {
  const d = doc();
  const it = sel && byId(d, sel);
  if (!it) return;
  const b = itemBox(d, it);
  view.cam = clampCam(editOff() + b.x + b.w / 2 - W / 2);
}

function duplicateSel(offset) {
  const d = doc();
  const src = byId(d, sel);
  if (!src) return null;
  const copy = { ...src, id: uid(), x: Math.round(xOf(d, src)) + offset };
  delete copy.link;
  delete copy.runTo;
  mutate((dd) => dd.items.push(copy));
  sel = copy.id;
  renderInspector();
  return copy;
}

// ── แผงคีย์ลัด (? / F1) ──
const keysPanel = document.createElement('div');
keysPanel.className = 'keyspanel hidden';
keysPanel.innerHTML = `
  <div class="keysbox" role="dialog" aria-gmod="true" aria-labelledby="keysTitle">
    <button type="button" class="xbtn keys-close" id="keysClose" aria-label="ปิด">
      <svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>
    <h2 id="keysTitle">คีย์ลัด</h2>
    <p class="tip">แบบเดียวกับ Blender · รายการเต็มอยู่ในไฟล์ EDITOR_KEYS.txt</p>
    <div class="keysgrid">
      ${KEYS.map(([title, rows]) => `<section><h3>${title}</h3><dl>${
        rows.map(([k, v]) => `<dt>${k.split(' · ').map((x) => `<kbd>${x}</kbd>`).join(' ')}</dt><dd>${v}</dd>`).join('')
      }</dl></section>`).join('')}
    </div>
  </div>`;
document.body.appendChild(keysPanel);
const toggleKeys = (on = keysPanel.classList.contains('hidden')) => keysPanel.classList.toggle('hidden', !on);
keysPanel.addEventListener('click', (e) => { if (e.target === keysPanel) toggleKeys(false); });
document.getElementById('keysClose').addEventListener('click', () => toggleKeys(false));
document.getElementById('keysBtn')?.addEventListener('click', () => toggleKeys());

window.addEventListener('keydown', (ev) => {
  const tag = ev.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (modalKey(ev)) return;

  const mod = ev.ctrlKey || ev.metaKey;
  const k = keyOf(ev).toLowerCase();

  if (keyOf(ev) === '?' || ev.key === 'F1') { ev.preventDefault(); toggleKeys(); return; }
  if (!keysPanel.classList.contains('hidden')) {
    if (ev.key === 'Escape') toggleKeys(false);
    return;
  }

  // Ctrl+Y กับ Ctrl+Shift+Z ใช้ได้ทั้งคู่ — คนละสำนักแต่เจอบ่อยพอกัน
  if (mod && (k === 'y' || (k === 'z' && ev.shiftKey))) { ev.preventDefault(); redo(); return; }
  if (mod && k === 'z') { ev.preventDefault(); undo(); return; }

  // ── มุมมอง (ไม่ต้องเลือกชิ้นก่อน) ──
  if (ev.key === ' ') { ev.preventDefault(); document.getElementById('playBtn').click(); return; }
  if (ev.key === 'Home') { ev.preventDefault(); view.cam = clampCam(editOff() - 40); return; }
  if (ev.key === 'Tab' && !mod) {
    ev.preventDefault();
    if (locked()) return;
    const list = itemsInOrder(doc());
    if (!list.length) return;
    const i = list.findIndex((q) => q.id === sel);
    const next = i < 0 ? (ev.shiftKey ? list.length - 1 : 0) : (i + (ev.shiftKey ? -1 : 1) + list.length) % list.length;
    sel = list[next].id;
    renderInspector();
    frameSelected();
    return;
  }
  if (ev.key === 'Escape') { if (sel || multi.size) { clearSel(); renderInspector(); } return; }

  if (!sel || locked()) return;

  // ── รวมกลุ่ม / ยกเลิกกลุ่ม ── (Ctrl+J / Ctrl+K — ต้องกันไม่ให้เบราว์เซอร์เปิดหน้าดาวน์โหลด/ช่องค้นหา)
  if (mod && k === 'j') { ev.preventDefault(); groupSel(); return; }
  if (mod && k === 'k') { ev.preventDefault(); ungroupSel(); return; }

  if ((k === 'f' && !mod) || (ev.code === 'NumpadDecimal')) { ev.preventDefault(); frameSelected(); return; }
  if (k === 'g' && !mod) { ev.preventDefault(); startModal('grab'); return; }
  if (k === 's' && !mod) { ev.preventDefault(); startModal('scale'); return; }
  if (k === 'd' && ev.shiftKey && !mod) {
    ev.preventDefault();
    if (duplicateSel(0)) startModal('grab');
    return;
  }
  if (k === 'd' && mod) { ev.preventDefault(); duplicateSel(60); return; }

  // ลบทุกชิ้นที่เลือก — รวมทั้งกลุ่มถ้าคลิกชิ้นในกลุ่ม (ลากก็ย้ายทั้งกลุ่ม ลบจึงต้องไปด้วยกัน)
  // อยากลบชิ้นเดียวในกลุ่ม: Ctrl+K แยกกลุ่มก่อน
  if (ev.key === 'Delete' || ev.key === 'Backspace' || (k === 'x' && !mod)) {
    ev.preventDefault();
    delSel();
    return;
  }

  if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
    ev.preventDefault();
    const step = (ev.key === 'ArrowLeft' ? -1 : 1) * (ev.shiftKey ? 10 : 1);
    const ids = selIds();
    mutate((d) => {
      for (const id of ids) {
        const it = byId(d, id);
        if (!it) continue;
        // หลายชิ้น: ชิ้นที่เกาะจุดกดตามจุดกดไปเอง / ชิ้นเดียว: ปลดเกาะแล้วขยับ (แบบเดิม)
        if (it.link) { if (ids.length > 1) continue; it.x = Math.round(xOf(d, it)); delete it.link; }
        it.x += step;
      }
    });
  }
});

// ลูกกลิ้ง = เลื่อนจอซ้ายขวา (หน้านี้ไม่มีซูม) · คลิกขวาบนสนามไม่เปิดเมนูของเบราว์เซอร์ (ใช้ยกเลิก G/S)
cv.addEventListener('wheel', (ev) => {
  ev.preventDefault();
  const r = cv.getBoundingClientRect();
  const delta = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY;
  view.cam = clampCam(view.cam + delta * (W / r.width) * 0.9);
  if (gmod) updateModal();
}, { passive: false });
cv.addEventListener('contextmenu', (ev) => {
  ev.preventDefault();
  // คลิกขวาที่เพิ่งใช้ยกเลิก G/S — ไม่ต้องเปิดเมนูต่อ
  if (noMenuOnce) { noMenuOnce = false; return; }
  if (locked()) return;
  const d = doc();
  const hit = pick(d, worldAt(ev));
  // คลิกขวาที่ชิ้นที่ยังไม่ได้เลือก = เลือกชิ้นนั้นก่อน (Shift ค้าง = เลือกเพิ่ม) แบบโปรแกรมทั่วไป
  if (hit && !selIds(d).includes(hit.id)) {
    if (ev.shiftKey) toggleSel(d, hit); else { multi.clear(); sel = hit.id; }
    renderInspector();
  }
  openCtxMenu(ev.clientX, ev.clientY);
});

// ── เมนูคลิกขวา ──
let noMenuOnce = false;
const ctxMenu = document.createElement('div');
ctxMenu.className = 'ctxmenu hidden';
ctxMenu.setAttribute('role', 'menu');
document.body.appendChild(ctxMenu);

function openCtxMenu(x, y) {
  const d = doc();
  const ids = selIds(d);
  const grps = new Set(ids.map((id) => byId(d, id).grp).filter(Boolean));
  const allOneGroup = grps.size === 1 && ids.every((id) => byId(d, id).grp);
  const items = [
    ids.length
      ? `<div class="ctx-head">เลือก ${ids.length} ชิ้น${grps.size ? ` · ${grps.size} กลุ่ม` : ''}</div>`
      : '<div class="ctx-head">ยังไม่ได้เลือกอะไร — Shift+คลิกเพื่อเลือกหลายชิ้น</div>',
    `<button type="button" data-act="group"${ids.length >= 2 && !allOneGroup ? '' : ' disabled'}>`
      + `${grps.size ? 'จับกลุ่มเพิ่ม' : 'รวมกลุ่ม'}<kbd>Ctrl+J</kbd></button>`,
    `<button type="button" data-act="ungroup"${grps.size ? '' : ' disabled'}>ยกเลิกรวมกลุ่ม<kbd>Ctrl+K</kbd></button>`,
    '<hr>',
    `<button type="button" data-act="del"${ids.length ? '' : ' disabled'}>ลบ${ids.length > 1 ? ` ${ids.length} ชิ้น` : ''}<kbd>Delete</kbd></button>`,
    `<button type="button" data-act="clear"${ids.length ? '' : ' disabled'}>เลิกเลือก<kbd>Esc</kbd></button>`,
  ];
  ctxMenu.innerHTML = items.join('');
  ctxMenu.classList.remove('hidden');
  // ไม่ให้เมนูล้นขอบจอ
  const r = ctxMenu.getBoundingClientRect();
  ctxMenu.style.left = Math.min(x, innerWidth - r.width - 8) + 'px';
  ctxMenu.style.top = Math.min(y, innerHeight - r.height - 8) + 'px';
}
function closeCtxMenu() { ctxMenu.classList.add('hidden'); }

ctxMenu.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-act]');
  if (!b || b.disabled) return;
  closeCtxMenu();
  const act = b.dataset.act;
  if (act === 'group') groupSel();
  else if (act === 'ungroup') ungroupSel();
  else if (act === 'del') { if (selIds().length > 1) delSel(); else if (sel) delItem(sel); renderInspector(); }
  else if (act === 'clear') { clearSel(); renderInspector(); }
});
// คลิกที่อื่น / Esc / เลื่อนจอ = ปิดเมนู
window.addEventListener('pointerdown', (ev) => { if (!ctxMenu.contains(ev.target)) closeCtxMenu(); });
window.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closeCtxMenu(); });
cv.addEventListener('wheel', closeCtxMenu, { passive: true });

// ─────────────────────────────────────────────────────────────
// แผงรายละเอียดชิ้นที่เลือก
// ─────────────────────────────────────────────────────────────
const inspBody = document.getElementById('inspBody');

// เลือกบนสนามแล้วแผงเลเยอร์ต้องไฮไลต์ตาม — รวบหลายครั้งในจังหวะเดียวเป็นครั้งเดียว
let layerSync = false;
function renderInspector() {
  if (!layerSync) {
    layerSync = true;
    queueMicrotask(() => { layerSync = false; renderItemList(); });
  }
  if (view.refIdx >= 0) {
    inspBody.innerHTML = '<p class="tip">กำลังดูท่อนที่มีอยู่ในเกม แก้ไม่ได้ — เลือก “—” ในช่องดูของเดิมเพื่อกลับไปแก้ท่อนของตัวเอง</p>' +
      '<button class="btn ghost" id="grabRef">คัดลอกสิ่งกีดขวาง+จุดกดมาเป็นท่อนใหม่</button>';
    document.getElementById('grabRef').onclick = grabRef;
    return;
  }

  const d = doc();
  const it = sel && byId(d, sel);
  if (!it) {
    inspBody.innerHTML = '<p class="tip">ยังไม่ได้เลือกชิ้นไหน — คลิกที่ของในสนาม · Shift+คลิก = เลือกหลายชิ้น</p>';
    return;
  }
  if (isMulti(d)) {
    const ids = selIds(d);
    const grps = new Set(ids.map((id) => byId(d, id).grp).filter(Boolean));
    const allOne = grps.size === 1 && ids.every((id) => byId(d, id).grp);
    inspBody.innerHTML = `<p class="pill">เลือก ${ids.length} ชิ้น${grps.size ? ` · ${grps.size} กลุ่ม` : ''}</p>`
      + '<p class="tip">ลากชิ้นไหนก็ได้ = ย้ายทั้งหมด · G / ลูกศร / Delete ทำพร้อมกันทุกชิ้น · Shift+คลิก = เพิ่ม/เอาออก</p>'
      + `<button class="btn" id="mGroup" style="width:100%;margin-bottom:6px"${allOne ? ' disabled' : ''}>${grps.size ? 'จับกลุ่มเพิ่ม' : 'รวมกลุ่ม'} (Ctrl+J)</button>`
      + `<button class="btn ghost" id="mUngroup" style="width:100%;margin-bottom:6px"${grps.size ? '' : ' disabled'}>ยกเลิกรวมกลุ่ม (Ctrl+K)</button>`
      + `<button class="btn ghost danger" id="mDel" style="width:100%">ลบทั้ง ${ids.length} ชิ้น</button>`;
    document.getElementById('mGroup').onclick = groupSel;
    document.getElementById('mUngroup').onclick = ungroupSel;
    document.getElementById('mDel').onclick = () => { delSel(); };
    return;
  }

  const kit = KIT.find((k) => k.t === it.t && (k.rows === undefined || k.rows === it.rows)
    && (k.kind === undefined || k.kind === it.kind)
    && (!PLAT_T.has(it.t) || ((k.art || null) === (it.art || null) && Boolean(k.under) === Boolean(it.under))));
  const rows = [];
  // ชื่อบนหัวแผงต้องบอกของชิ้นนี้จริง ๆ ไม่ใช่ชื่อชิปที่ลากมา
  // ชิปเดียวกันทำของได้หลายหน้าตา (หนามคู่ยืดเป็นสี่ได้ แถวพื้นโรยกุ้งได้)
  const top = it.top && TOPS.find(([v]) => v === it.top);
  const extra = it.t === 'spikeRow' ? ` ×${it.n}` : top ? ` · ${top[1]}` : '';
  rows.push(`<p class="pill">${kit ? kit.label : it.t}${extra} · x = ${Math.round(xOf(d, it))}</p>`);

  // จุดเกาะ
  const keys = ANCHOR_SET[it.group];
  const jumpList = d.items.filter((q) => q.t === 'jump' && q.id !== it.id);
  if (keys && jumpList.length) {
    const names = jumpNames(d);
    const opts = ['<option value="">— ไม่เกาะ (พิกัดอิสระ) —</option>'];
    for (const j of jumpList) {
      for (const k of keys) {
        const v = `${j.id}|${k}`;
        const on = it.link && it.link.id === j.id && it.link.key === k;
        opts.push(`<option value="${v}"${on ? ' selected' : ''}>${names.get(j.id)} · ${ANCHORS[k].label}</option>`);
      }
    }
    rows.push('<div class="anchorbox"><p class="tip">เกาะจุดกด — เลื่อนจุดกดแล้วชิ้นนี้ตามไปเอง</p>' +
      `<select id="fAnchor" style="width:100%">${opts.join('')}</select></div>`);
  }

  rows.push('<div class="inspgrid">');
  if (!it.link) rows.push(num('fX', 'x', Math.round(it.x), 1));
  if (it.t === 'crate') rows.push(num('fRows', 'จำนวนชั้น', it.rows, 1, 1, 3));
  if (it.t === 'spikeRow') rows.push(num('fN', 'จำนวนหนาม', it.n, 1, 1, 8));
  if (it.t === 'faller') rows.push(num('fWarn', 'เตือนก่อนตก (เฟรม)', warnOf(it), 5, 10, 180));
  if (it.t === 'bee') rows.push(num('fPhase', 'เฟสเริ่มแกว่ง (องศา)', it.phase || 0, 15, 0, 345));
  if (it.t === 'geyser') rows.push(`<label>ตอนน้องไปถึง<select id="fSpout"><option value="0"${it.phase ? '' : ' selected'}>น้ำหยุดพุ่ง — กระโดดข้าม</option><option value="180"${it.phase ? ' selected' : ''}>น้ำกำลังพุ่ง — กดสองชั้น</option></select></label>`);
  if (it.t === 'pit') rows.push(num('fW', 'กว้าง', it.w, 2, 40, 600));
  if (PLAT_T.has(it.t)) rows.push(num('fW', 'กว้าง', it.w, 10, 80, 1200));
  if (it.t === 'hill') rows.push(num('fH', 'สูง', it.h, 5, HILL_MIN, HILL_MAX));
  if (it.t === 'ledge') rows.push(num('fLift', 'ลอยสูงจากพื้น', it.lift, 5, LIFT_MIN, LIFT_MAX));
  if (it.t === 'fishRun' && (it.lane === 'custom' || d.bonus)) rows.push(num('fRise', 'ยกสูง (px)', it.rise || 0, 5, -20, 260));
  // ลายวาดเองไม่มี "จำนวนเม็ด" ให้ปรับ — จำนวนมาจากตัวลายเอง แก้ที่กล่องวาดลาย
  if (it.t === 'fishSky') {
    const S = SKY_SHAPES[it.kind] || SKY_SHAPES.arch;
    rows.push(`<label>ลาย<select id="fSky">${Object.entries(SKY_SHAPES).map(([k, s]) => `<option value="${k}"${k === it.kind ? ' selected' : ''}>${s.name}</option>`).join('')}</select></label>`);
    if (S.min < S.max) rows.push(num('fN', 'จำนวนบนฟ้า', it.n, 1, S.min, S.max));
    rows.push(num('fLead', 'ตัวก่อนกระโดด', it.lead || 0, 1, 0, 12), num('fTail', 'ตัวตอนลงพื้น', it.tail || 0, 1, 0, 12));
  } else if (FOOD_T.has(it.t) && it.t !== 'fishDots' && !(it.t === 'fishRun' && it.runTo)) {
    rows.push(num('fN', 'จำนวนเม็ด', it.n, 1, NEEDS_TWO.has(it.t) ? 2 : 1, 40));
  }
  if (canLift(it) && it.t !== 'fishRun') rows.push(num('fRise', 'ยกสูง (px)', it.rise || 0, 5, -20, 260));
  if (it.gap !== undefined) rows.push(num('fGap', 'ระยะห่าง', it.gap, 1, gapMin(it), 120));
  if (it.humps !== undefined) rows.push(num('fHumps', 'จำนวนลูกคลื่น', it.humps, 1, 1, 8));
  rows.push('</div>');

  if (it.grp) {
    rows.push(`<div class="anchorbox"><p class="tip">อยู่ในชุด “${esc(it.grpName || 'ชุดจัดวาง')}” — ลากชิ้นไหนก็ย้ายทั้งชุด`
      + ' · กด <b>Alt</b> ค้างแล้วลาก = ย้ายชิ้นนี้ชิ้นเดียว</p>'
      + '<button class="btn ghost" id="fUngroup" style="width:100%">แยกชุด — ให้ทุกชิ้นย้ายอิสระ</button></div>');
  }

  if (it.t === 'fishDots') {
    rows.push(`<p class="tip">ลายวาดเอง ${(it.pts || []).length} เม็ด — กดปุ่มข้างล่างเพื่อเพิ่ม/ลบเม็ดทีละเม็ด</p>`);
    rows.push('<button class="btn ghost" id="fArtEdit" style="width:100%">✎ แก้ลายนี้</button>');
  }

  if (it.t === 'bee') {
    rows.push('<p class="tip">0° = กลางวงแกว่งกำลังลง · 90° = ต่ำสุด · 270° = สูงสุด — ตอนตรวจด่านผึ้งเริ่มแกว่งตอนเข้าจอ เหมือนในเกม</p>');
  }
  if (it.t === 'item' && it.kind === 'letter') {
    const opts = [...WORD].map((ch, i) => `<option value="${i}"${(it.letter || 0) === i ? ' selected' : ''}>${ch}</option>`).join('');
    rows.push('<div class="anchorbox"><p class="tip">ตัวที่โชว์ในหน้านี้ — ในเกมจะเป็นตัวถัดไปที่ผู้เล่นยังไม่ได้เก็บเสมอ</p>' +
      `<select id="fLetter" style="width:100%">${opts}</select></div>`);
  }
  if (it.t === 'item' && ITEM_DEFS[it.kind]) {
    rows.push(`<p class="tip">${ITEM_DEFS[it.kind].sub} · ระยะเก็บ ${ITEM_DEFS[it.kind].pickR}px</p>`);
  }

  if (PLAT_T.has(it.t)) {
    // หน้าตา: ตามด่านที่ท่อนนี้ไปอยู่ หรือล็อกเป็นของด่านใดด่านหนึ่ง (ภาพอย่างเดียว การชนเหมือนกันทุกแบบ)
    const cur = it.art || '';
    const opts = [`<option value=""${cur ? '' : ' selected'}>ตามด่านที่วาง</option>`]
      .concat(PLAT_THEMES.map((a) => {
        const st = STAGES.find((x) => x.theme === a);
        const nm = PLAT_ART_NAME[a][it.t === 'hill' ? 0 : 1];
        return `<option value="${a}"${cur === a ? ' selected' : ''}>${nm} (${st ? st.name : a})</option>`;
      }))
      .concat(it.t === 'ledge' ? LEDGE_SKINS.map((k) => `<option value="${k.id}"${cur === k.id ? ' selected' : ''}>${k.name} (${STAGES.find((x) => x.id === k.stage)?.name || k.theme})</option>`) : []);
    rows.push(`<div class="anchorbox"><p class="tip">หน้าตา — วางของด่านไหนก็ได้ ภาพเปลี่ยนอย่างเดียว เหยียบได้เหมือนเดิม</p>`
      + `<select id="fArt" style="width:100%">${opts.join('')}</select></div>`);
    if (it.t === 'ledge') {
      rows.push(`<label class="chk" style="margin:4px 0 8px"><input type="checkbox" id="fUnder"${it.under ? ' checked' : ''}> มีหลุมข้างใต้ (บังคับให้กระโดด)</label>`);
      rows.push(`<p class="tip">กระโดดเดี่ยวยกเท้าได้ ${REACH_HOP}px · สองชั้น ${REACH_DBL}px</p>`);
    }
  }

  if (it.t === 'fishRun' && !d.bonus) {
    const cur = it.lane || 'run';
    const opts = LANES.map(([v, label]) => `<option value="${v}"${cur === v ? ' selected' : ''}>${label}</option>`).join('');
    rows.push('<div class="anchorbox"><p class="tip">ชั้นของแถวนี้ — หรือ <b>ลากแถวขึ้นลงในสนาม</b> ได้เลย ใกล้ชั้นไหนจะดูดเข้าชั้นนั้น</p>' +
      `<select id="fLane" style="width:100%">${opts}</select></div>`);
  }

  if (FOOD_T.has(it.t)) {
    const opts = TOPS.map(([v, label]) =>
      `<option value="${v}"${(it.top || '') === v ? ' selected' : ''}>${label}</option>`).join('');
    rows.push('<div class="anchorbox"><p class="tip">ของหายากในแถวนี้ — ใช้กฎเดียวกับที่เกมโรยให้เอง</p>' +
      `<select id="fTop" style="width:100%">${opts}</select></div>`);
  }

  if (it.t === 'fishRun') {
    const names = jumpNames(d);
    const opts = ['<option value="">— จำนวนเม็ดคงที่ —</option>'];
    for (const j of jumpList) {
      opts.push(`<option value="${j.id}"${it.runTo === j.id ? ' selected' : ''}>ยืดไปจนถึง ${names.get(j.id)}</option>`);
    }
    rows.push('<div class="anchorbox"><p class="tip">ทางวิ่งนำเข้าจุดกด — เม็ดสุดท้ายคือสัญญาณให้กด</p>' +
      `<select id="fRunTo" style="width:100%">${opts.join('')}</select></div>`);
  }

  rows.push('<div class="row"><button class="btn ghost" id="bDup">ทำสำเนา</button>' +
    '<button class="btn ghost danger" id="bDel">ลบชิ้นนี้</button></div>');

  inspBody.innerHTML = rows.join('');

  const skySel = document.getElementById('fSky');
  if (skySel) skySel.onchange = () => ED.setSky({ kind: skySel.value });
  bind('fLead', (v) => ED.setSky({ lead: v }));
  bind('fTail', (v) => ED.setSky({ tail: v }));
  bind('fX', (v) => mutate((dd) => { byId(dd, it.id).x = v; }));
  bind('fRows', (v) => mutate((dd) => { byId(dd, it.id).rows = Math.max(1, Math.min(3, v)); }));
  bind('fW', (v) => mutate((dd) => { byId(dd, it.id).w = Math.max(PLAT_T.has(it.t) ? 80 : 40, v); }));
  bind('fN', (v) => mutate((dd) => { byId(dd, it.id).n = topN(it, Math.max(1, v)); }));
  bind('fGap', (v) => mutate((dd) => { const q = byId(dd, it.id); q.gap = Math.max(gapMin(it), v); q.n = topN(q, q.n); }));
  bind('fWarn', (v) => mutate((dd) => { byId(dd, it.id).warn = Math.max(10, Math.min(180, v)); }));
  bind('fH', (v) => mutate((dd) => { byId(dd, it.id).h = Math.max(20, Math.min(140, v)); }));
  bind('fSpout', (v) => mutate((dd) => { byId(dd, it.id).phase = v ? 180 : 0; }));
  bind('fPhase', (v) => mutate((dd) => { byId(dd, it.id).phase = ((Math.round(v) % 360) + 360) % 360; }));
  const lt = document.getElementById('fLetter');
  if (lt) lt.onchange = () => mutate((dd) => { byId(dd, it.id).letter = Number(lt.value); });
  bind('fLift', (v) => mutate((dd) => { byId(dd, it.id).lift = Math.max(40, Math.min(260, v)); }));
  bind('fRise', (v) => {
    mutate((dd) => {
      const q = byId(dd, it.id);
      // lane เป็นเรื่องของแถวพื้นเท่านั้น ลายวาดเองยกได้อิสระอยู่แล้วไม่ต้องมีชั้น
      if (q.t === 'fishRun') q.lane = 'custom';
      q.rise = Math.max(-20, Math.min(260, Math.round(v)));
    });
  });

  const ae = document.getElementById('fArtEdit');
  if (ae) ae.onclick = () => artEditItem(it.id);

  const ug = document.getElementById('fUngroup');
  if (ug) {
    ug.onclick = () => mutate((dd) => {
      for (const q of dd.items) if (q.grp === it.grp) { delete q.grp; delete q.grpName; }
    });
  }

  const un = document.getElementById('fUnder');
  if (un) un.onchange = () => mutate((dd) => { byId(dd, it.id).under = un.checked; });

  const ln = document.getElementById('fLane');
  if (ln) {
    ln.onchange = () => {
      mutate((dd) => {
        const q = byId(dd, it.id);
        const lane = LANES.find(([v]) => v === ln.value);
        q.lane = ln.value;
        if (lane[2] !== null) q.rise = lane[2];
        // กำหนดเอง: เริ่มจากความสูงที่แถวอยู่ตอนนี้ แล้วให้ปรับต่อด้วยช่องตัวเลขหรือลากในสนาม
        if (ln.value === 'custom') q.rise = q.rise || 0;
        if (ln.value === 'run') { delete q.lane; delete q.rise; }
      });
      renderInspector();
    };
  }
  bind('fHumps', (v) => mutate((dd) => { byId(dd, it.id).humps = Math.max(1, v); }));
  const artSel = document.getElementById('fArt');
  if (artSel) {
    artSel.onchange = () => {
      mutate((dd) => {
        const q = byId(dd, it.id);
        if (artSel.value) q.art = artSel.value; else delete q.art;
      });
      renderInspector();
    };
  }

  const anc = document.getElementById('fAnchor');
  if (anc) {
    anc.onchange = () => {
      mutate((dd) => {
        const q = byId(dd, it.id);
        if (!anc.value) { q.x = Math.round(xOf(dd, q)); delete q.link; }
        else {
          const [id, key] = anc.value.split('|');
          q.link = { id, key };
        }
      });
      renderInspector();
    };
  }

  const tp = document.getElementById('fTop');
  if (tp) {
    tp.onchange = () => {
      mutate((dd) => {
        const q = byId(dd, it.id);
        if (tp.value) q.top = tp.value;
        else delete q.top;
      });
      renderInspector();
    };
  }

  const rt = document.getElementById('fRunTo');
  if (rt) {
    rt.onchange = () => {
      mutate((dd) => {
        const q = byId(dd, it.id);
        if (!rt.value) { q.n = Math.max(1, countOf(dd, q)); delete q.runTo; }
        else q.runTo = rt.value;
      });
      renderInspector();
    };
  }

  document.getElementById('bDel').onclick = () => { delItem(it.id); renderInspector(); };
  document.getElementById('bDup').onclick = () => {
    const copy = { ...it, id: uid(), x: Math.round(xOf(d, it)) + 60 };
    delete copy.link;
    delete copy.runTo;
    mutate((dd) => dd.items.push(copy));
    sel = copy.id;
    renderInspector();
  };

  /** ระยะห่างต่ำสุดของแต่ละชนิด — หนามกว้าง 32px ถ้าชิดกว่านี้จะซ้อนกันเป็นก้อนเดียว */
  function gapMin(q) {
    return q.t === 'spikeRow' ? spike.w + 2 : 16;
  }

  function num(id, label, val, step, min, max) {
    const a = min === undefined ? '' : ` min="${min}"`;
    const b = max === undefined ? '' : ` max="${max}"`;
    return `<label class="field">${label}<input id="${id}" type="number" step="${step}"${a}${b} value="${val}"></label>`;
  }

  function bind(id, fn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.onchange = () => { const v = Number(el.value); if (Number.isFinite(v)) fn(v); };
  }
}

function jumpNames(d) {
  const js = d.items.filter((q) => q.t === 'jump').slice().sort((a, b) => xOf(d, a) - xOf(d, b));
  const m = new Map();
  js.forEach((j, i) => m.set(j.id, 'j' + (i + 1)));
  return m;
}


// ─────────────────────────────────────────────────────────────
// แปลงท่อนของเกมกลับมาเป็น "เอกสารที่แก้ได้"
//
// ── ปัญหาที่ต้องแก้ ──
// ท่อนในเกมเป็นโค้ด ไม่ใช่ข้อมูล — fishJump(j1, 11) คืนมาเป็นเม็ดปลาสิบเอ็ดเม็ด
// ของแข็งกับจุดกดคัดกลับมาได้ตรง ๆ เพราะมันคือ x/y ล้วน แต่ของกินคัดกลับไม่ได้
// เพราะสิ่งที่หายไปคือ "ความตั้งใจ" (นี่คือแถวโค้งกระโดดที่ออกจากจุดกดนั้น)
// ถ้าปล่อยให้หาย คนแก้ต้องวางปลาใหม่ทั้งท่อนทุกครั้งที่แตะท่อนเดิม = ใช้งานจริงไม่ได้
//
// ── วิธี ──
// เดาย้อนด้วยการ "สร้างแล้วเทียบ": เรียกสูตรเดียวกับที่เกมใช้ ทุกจำนวนเม็ด ทุกจุดกด
// แล้วดูว่าชุดไหนได้ x/y/ชนิด ตรงกับของจริงเป๊ะ — ตรงแปลว่านั่นแหละคือสูตรที่เขาเขียนไว้
// ไม่ใช่การประมาณ เพราะทั้งสองฝั่งมาจากฟังก์ชันตัวเดียวกัน เทียบกันได้ระดับทศนิยม
// เม็ดที่เข้าสูตรไหนไม่ได้จริง ๆ กลายเป็นแถวเม็ดเดียว ยังลากยังลบได้ ไม่มีอะไรหาย
// ─────────────────────────────────────────────────────────────
const ARC_GENS = [
  ['fishJump', A.fishJump],
  ['fishDouble', A.fishDouble],
  ['arcMid', A.arcMid],
  ['arcHigh', A.arcHigh],
];

const LOW_Y = GROUND_Y - BODY.slideH / 2;

function sameFish(gen, list, at) {
  if (!gen.length || at + gen.length > list.length) return false;
  for (let k = 0; k < gen.length; k++) {
    const a = gen[k];
    const b = list[at + k];
    if (Math.abs(a.x - b.x) > 0.02 || Math.abs(a.y - b.y) > 0.02) return false;
    if ((a.kind || 'fish') !== (b.kind || 'fish')) return false;
  }
  return true;
}

/**
 * เทียบแถวหนึ่งกับของจริง โดยลอง "ของหายากที่โรยทับ" ด้วย
 * จำเป็นเพราะ withShrimp ตัดเม็ดข้างกุ้งทิ้ง แถวที่มีกุ้งจึงไม่เท่ากับแถวเปล่าแล้ว
 * make ต้องสร้างชุดใหม่ทุกครั้ง เพราะ topping แก้ของเดิมในที่
 */
function matchRow(make, list, at, tops) {
  for (const top of tops) {
    const g = top ? topping(make(), top) : make();
    if (sameFish(g, list, at)) return { n: g.length, top };
  }
  return null;
}

/** ลองเฉพาะของหายากที่โผล่อยู่แถวนั้นจริง ๆ — ไม่งั้นเสียเวลาไล่ครบหกแบบทุกรอบ */
function topsNear(list, at) {
  const kinds = new Set();
  for (let k = at; k < Math.min(list.length, at + 48); k++) kinds.add(list[k].kind || 'fish');
  const out = [''];
  if (kinds.has('shrimp')) out.push('shrimp', 'shrimpAll');
  if (kinds.has('kibble')) out.push('cluster', 'alternate', 'all');
  if (kinds.has('jelly')) out.push('jellyAll');
  if (kinds.has('crystal')) out.push('crystal', 'crystalAll');
  return out;
}

function harvestFish(p, jumpItems, push) {
  const list = p.fish || [], tops0 = (p.plats || []).map((q) => (q.kind === 'ledge' && q.top === undefined ? { ...q, top: GROUND_Y - q.lift } : q));
  const surf = (x) => { const t = highestTop(tops0, x); return t === null ? null : t - BODY.standH / 2; };
  const MAXN = 44;
  let i = 0;

  while (i < list.length) {
    const hit = bestAt(i);
    if (hit) { push(hit.item); i += hit.n; }
    else {
      // เม็ดที่เข้าสูตรไหนไม่ได้ — เก็บไว้เป็นแถวเม็ดเดียว ดีกว่าทำหาย
      const f = list[i];
      const it = { t: 'fishRun', group: 'free', x: f.x, n: 1, gap: A.FISH_GAP };
      if (Math.abs(f.y - A.RUN_Y) > 0.001) exactRise(it, A.RUN_Y - f.y);
      if (f.kind === 'shrimp') it.top = 'shrimpAll';
      else if (f.kind === 'kibble') it.top = 'all';
      else if (f.kind === 'jelly') it.top = 'jellyAll';
      else if (f.kind === 'crystal') it.top = 'crystalAll';
      push(it);
      i += 1;
    }
  }

  function bestAt(at) {
    const left = list.length - at;
    const tops = topsNear(list, at);
    let best = null;
    const keep = (n, item) => { if (!best || n > best.n) best = { n, item }; };

    // ── แถวที่เกาะจุดกด: ส่วนโค้ง กับ ช่อเกล็ดหิมะ ──
    jumpItems.forEach((jit) => {
      const j = jit.x;
      for (const [t, fn] of ARC_GENS) {
        for (let n = Math.min(MAXN, left); n >= 2; n--) {
          const m = matchRow(() => fn(j, n), list, at, tops);
          if (m) { keep(m.n, arcItem(t, jit, { n }, m.top)); break; }
        }
      }
      for (let n = Math.min(A.arcMax(), left); n >= 2; n--) {
        const m = matchRow(() => A.fishArc(j, n), list, at, tops);
        if (m) { keep(m.n, arcItem('fishJump', jit, { n, gap: A.FISH_GAP }, m.top)); break; }
      }
      for (const [kind, S] of Object.entries(SKY_SHAPES)) for (let n = S.max; n >= S.min; n--) {
        const m = matchRow(() => A.fishSky(j, kind, n), list, at, tops);
        if (m) keep(m.n, rowItem('fishSky', j, { kind, n, lead: 0, tail: 0 }, m.top, 0));
      }
      for (let arm = Math.round(A.RUN_REACH); arm >= 6; arm--) {
        const m = matchRow(() => A.fishFlake(j, arm), list, at, tops);
        if (m) { keep(m.n, arcItem('fishFlake', jit, { arm }, m.top)); break; }
      }
    });

    // ── แถวอิสระ: แถวพื้น (ยกชั้นได้) แถวลอดคาน แถวคลื่น ──
    const x0 = list[at].x;
    const rise = A.RUN_Y - list[at].y;
    const d0 = list[at + 1] ? list[at + 1].x - x0 : 34;
    const gaps = [...new Set([d0, d0 / 2, d0 / 3, 34, 32, 56]
      .map((g) => Math.round(g * 1000) / 1000).filter((g) => g > 4))];

    for (const gap of gaps) {
      for (let n = Math.min(MAXN, left); n >= 2; n--) {
        const m = matchRow(() => (rise ? A.lift(A.fishRun(x0, n, gap), rise) : A.fishRun(x0, n, gap)), list, at, tops);
        if (m) { keep(m.n, rowItem('fishRun', x0, { n, gap }, m.top, rise)); break; }
      }
      // แถวบนเนิน: สูงต่ำตามผิว = แถวเดียวที่เกาะผิว ไม่ใช่เม็ดเดี่ยวทีละตัว
      if (surf(x0) !== null && Math.abs(surf(x0) - list[at].y) < 0.02) for (let n = Math.min(MAXN, left); n >= 2; n--) {
        const m = matchRow(() => { const r = A.fishRun(x0, n, gap); for (const f of r) f.y = surf(f.x) ?? -999; return r; }, list, at, tops);
        if (m) { keep(m.n, { ...rowItem('fishRun', x0, { n, gap }, m.top, 0), lane: 'surface' }); break; }
      }
      if (Math.abs(list[at].y - LOW_Y) < 0.5) {
        for (let n = Math.min(MAXN, left); n >= 2; n--) {
          const m = matchRow(() => A.fishLow(x0, n, gap), list, at, tops);
          if (m) { keep(m.n, rowItem('fishLow', x0, { n, gap }, m.top, 0)); break; }
        }
      }
      for (let humps = 1; humps <= 6; humps++) {
        for (let n = Math.min(MAXN, left); n >= 3; n--) {
          const m = matchRow(() => A.fishWave(x0, n, gap, humps), list, at, tops);
          if (m) { keep(m.n, rowItem('fishWave', x0, { n, gap, humps }, m.top, 0)); break; }
        }
      }
    }

    return best;
  }

  function arcItem(t, jit, extra, top) {
    const it = { t, group: 'arc', x: 0, ...extra, link: { id: jit.id, key: 'AT' } };
    if (top) it.top = top;
    return it;
  }

  function rowItem(t, x0, extra, top, rise) {
    const it = { t, group: 'free', x: x0, ...extra };
    if (top) it.top = top;
    if (rise) exactRise(it, rise);
    return it;
  }
}

/**
 * ตั้งชั้นของแถวให้ตรงกับของเดิมเป๊ะ
 * ใช้แทน setRise ตอนแปลงท่อน เพราะ setRise ดูดเข้าชั้นมาตรฐานที่ใกล้ที่สุด (คลาด 8px ได้)
 * ซึ่งเป็นพฤติกรรมที่ถูกตอนคนลากเอง แต่ผิดตอนคัดลอกของเดิม
 */
function exactRise(it, rise) {
  const lane = LANES.find(([, , v]) => v !== null && Math.abs(v - rise) < 0.001);
  if (lane && lane[0] === 'run') return;
  it.lane = lane ? lane[0] : 'custom';
  it.rise = lane ? lane[2] : rise;
}

/**
 * ท่อนของเกมลำดับที่ idx → เอกสารของเราที่หน้าตาเหมือนเดิมทุกเม็ด
 * ใช้ทั้งปุ่ม "คัดลอกมาเป็นท่อนใหม่" และปุ่ม "แก้ท่อนนี้ให้เป็นของฉัน" บนไทม์ไลน์
 */
function docFromPattern(idx, name, exact = false) {
  const p = PATTERNS[idx](0);
  const d = blankDoc(name || `ท่อน ${idx} (ของฉัน)`);
  // exact = ขยายท่อนแบบเดียวกับที่เกมทำให้เรียบร้อยก่อน แล้วไม่ให้เกมขยายซ้ำ: ของอยู่ตรงที่เห็น ลากไปตรงไหนอยู่ตรงนั้น
  d.width = exact ? spreadChunk(p, 0, p.width || chunkW) : p.width || chunkW;
  if (exact) d.exact = true;
  d.kind = PATTERN_META[idx].kind;
  d.diff = PATTERN_META[idx].diff;
  if (p.partial) d.partial = true;

  // ── ห้ามปัดเศษตรงนี้ ──
  // ท่อนของเกมคิดพิกัดจากความเร็ววิ่ง (เช่น DOUBLE_AT * SPEED.run) จุดกดจึงเป็นเลขทศนิยม
  // อย่าง 480.79999... ปัดเป็น 481 แล้วทุกอย่างที่เกาะจุดกดนั้นเลื่อนตาม 0.2px
  // ผลคือแถวปลาที่สร้างจากสูตรเดิมไม่ตรงกับของจริงอีกต่อไป แล้วการจับแถวพังทั้งท่อน
  // (วัดแล้ว: ปัดเศษ = 19 ใน 31 ท่อนประกอบกลับไม่ตรง ปลาหลุดเป็นเม็ดเดี่ยว 174 แถว)
  // ค่าทศนิยมอยู่ในเอกสารได้ไม่มีปัญหา พอคนลากแก้เองค่อยกลายเป็นจำนวนเต็มตามปกติ
  const jumpItems = (p.jumps || []).map((x) => ({ id: uid(), t: 'jump', group: 'jump', x }));
  d.items.push(...jumpItems);

  for (const o of p.obs) {
    const base = { id: uid(), group: 'obs', x: o.x };
    if (o.kind === 'spike') d.items.push({ ...base, t: 'spike' });
    else if (o.kind === 'bar') d.items.push({ ...base, t: 'bar' });
    else if (o.kind === 'prop') d.items.push({ ...base, t: 'prop', kind: o.art });
    else d.items.push({ ...base, t: 'crate', rows: o.rows || 1 });
  }
  for (const q of p.pit) d.items.push({ id: uid(), t: 'pit', group: 'obs', x: q.x, w: q.w });
  // เนิน/แท่นลอย: เดิมไม่ได้คัดมาด้วย แก้ท่อนไหนแท่นหาย ของกินลอยค้างกลางอากาศ
  for (const q of p.plats || []) {
    const it = { id: uid(), t: q.kind, group: 'plat', x: q.x, w: q.w, ...(q.art ? { art: q.art } : {}) };
    if (q.kind === 'hill') it.h = q.h; else it.lift = q.lift ?? GROUND_Y - q.top;
    d.items.push(it);
  }
  for (const f of p.fallers || []) {
    d.items.push({ id: uid(), t: 'faller', group: 'sp', x: f.x, warn: f.warn === undefined ? FALLER.warnFrames : f.warn });
  }
  for (const h of p.hazards || []) {
    const it = { id: uid(), t: h.kind, group: 'sp', x: h.x };
    if (h.kind !== 'ball' && h.phase) it.phase = (h.phase * 180) / Math.PI;
    d.items.push(it);
  }
  for (const q of p.pickups || []) {
    d.items.push({ id: uid(), t: 'item', group: 'item', kind: q.kind, x: q.x });
  }

  harvestFish(p, jumpItems, (it) => d.items.push({ id: uid(), ...it }));

  // ของที่อยู่ตรงจุดเกาะ "พอดีเป๊ะ" ให้เกาะเลย โค้ดที่ export จะได้อ่านเป็น j1 + HALF เหมือนต้นฉบับ
  // ต้องเป๊ะเท่านั้น (tol 0.05) ไม่ใช่ใกล้ ๆ — ดูเหตุผลที่ snapTo
  for (const it of d.items) if (CENTERED.has(it.group)) snapTo(d, it, it.x, 0.05);
  return d;
}

/** ดึงผังของท่อนเดิมมาเป็นจุดตั้งต้น — ตอนนี้ได้ของกินกลับมาครบด้วย (ดู harvestFish) */
function grabRef() {
  const i = view.refIdx;
  const g = refGate(i);
  if (g) {
    // ท่อนทางเข้าคัดมาได้ครบทั้งของกินและไอเท็ม (ดู gateStarter) ไม่ใช่แค่ของแข็งแบบท่อนปกติ
    const d = blankDoc(`คัดมาจาก ${g.name}`);
    d.gate = g.id;
    d.width = g.layout.length;
    d.kind = 'safe';
    d.diff = 1;
    d.items = gateStarter(g.id);
    pushUndo();
    docs.push(d);
    cur = docs.length - 1;
    view.refIdx = -1;
    document.getElementById('refPick').value = '-1';
    sel = null;
    sim = null;
    save();
    refreshAll();
    return;
  }
  const d = docFromPattern(i, `คัดมาจากท่อน ${i}`);

  pushUndo();
  docs.push(d);
  cur = docs.length - 1;
  view.refIdx = -1;
  document.getElementById('refPick').value = '-1';
  sel = null;
  sim = null;
  save();
  refreshAll();
}

// ─────────────────────────────────────────────────────────────
// ออกเป็นโค้ด
// ─────────────────────────────────────────────────────────────
function toCode(d, idxIn) {
  const names = jumpNames(d);
  const js = d.items.filter((q) => q.t === 'jump').slice().sort((a, b) => xOf(d, a) - xOf(d, b));
  const L = [];
  // ส่งออกทีละท่อนได้เลข "ต่อท้ายคลัง" ส่วนตอนส่งทั้งด่านต้องไล่เลขให้เองจากข้างนอก
  const idx = idxIn === undefined ? PATTERNS.length : idxIn;

  L.push(`  // ${idx} — ${d.name}`);

  const consts = js.map((j) => `    const ${names.get(j.id)} = ${anchorExpr(d, j, names, 'x')};`);
  const body = [];

  const obs = [];
  const pit = [];
  const fish = [];
  const fallers = [];
  const hazards = [];
  const plats = [];
  const pickups = [];
  const taps = [];

  for (const it of d.items) {
    const e = anchorExpr(d, it, names, 'x');
    // แถวของกินที่โรยของหายากไว้ เขียนเป็นการห่อฟังก์ชันเดิม ไม่ใช่รายการเม็ดดิบ
    const liftable = canLift(it) && !(it.t === 'fishRun' && it.lane === 'surface');
    const lifted = (call) => (!liftable || !it.rise ? call : `lift(${call}, ${it.rise})`);
    const wrap = (raw) => {
      const call = lifted(raw);
      if (!it.top) return `...${call}`;
      if (it.top === 'shrimp') return `...withShrimp(${call})`;
      if (it.top === 'shrimpAll') return `...withShrimp(${call}, 'all')`;
      if (it.top === 'jellyAll') return `...withTreat(${call}, 'jelly')`;
      if (it.top === 'crystal') return `...withTreat(${call}, 'crystal', 'top')`;
      if (it.top === 'crystalAll') return `...withTreat(${call}, 'crystal')`;
      return `...withKibble(${call}, '${it.top}')`;
    };

    switch (it.t) {
      case 'spike': obs.push(`groundSpike(${off(e, 'spike.w / 2', it)})`); break;
      case 'spikeRow': {
        const base = off(e, String(itemW(it) / 2), it);
        for (let i = 0; i < it.n; i++) obs.push(`groundSpike(${i ? `${base} + ${i * it.gap}` : base})`);
        break;
      }
      case 'bar': obs.push(`lowBar(${off(e, 'bar.w / 2', it)})`); break;
      case 'crate': obs.push(`crateStack(${off(e, 'crate.w / 2', it)}, ${it.rows})`); break;
      case 'prop': obs.push(`propObs(${off(e, String(itemW(it) / 2), it)}, '${it.kind}')`); break;
      case 'pit': pit.push(`{ x: ${off(e, String(it.w / 2), it)}, w: ${it.w} }`); break;
      case 'fishJump': fish.push(wrap(it.gap ? `fishArc(${e}, ${it.n}, ${it.gap})` : `fishJump(${e}, ${it.n})`)); break;
      case 'fishDouble': fish.push(wrap(`fishDouble(${e}, ${it.n})`)); break;
      case 'arcMid': fish.push(wrap(it.gap ? `fishArc(${e}, ${it.n}, ${it.gap})` : `arcMid(${e}, ${it.n})`)); break;
      case 'arcHigh': fish.push(wrap(`arcHigh(${e}, ${it.n})`)); break;
      case 'fishSky': {
        // ตัวบนพื้นที่ทับสิ่งกีดขวางถูกเอาออกตอนประกอบท่อน (build) — เขียนเฉพาะตัวที่เหลือ
        const sc = build(d), edge = A.fishSky(it.x, it.kind, it.n, it.lead, it.tail).filter((f) => f.edge), left = edge.filter((f) => sc.fish.some((q) => q.edge && Math.abs(q.x - f.x) < 0.5)), all = left.length === edge.length;
        fish.push(wrap(`fishSky(${e}, '${it.kind}', ${it.n}${all ? `, ${it.lead || 0}, ${it.tail || 0}` : ''})`));
        if (!all && left.length) fish.push(`...fishDots(${e}, ${dotsCode(left.map((f) => [f.x - it.x, 0]))})`);
        taps.push(e, `${e} + DOUBLE_AT * SPEED.run`);
        break;
      }
      case 'fishWave': fish.push(wrap(`fishWave(${e}, ${it.n}, ${it.gap}, ${it.humps})`)); break;
      case 'fishFlake': fish.push(wrap(`fishFlake(${e}, ${it.arm})`)); break;
      // ลายวาดเอง: จุดทั้งชุดเขียนติดกันบรรทัดเดียว อ่านไม่เอาแต่แก้ในหน้านี้ได้เสมอ
      case 'fishDots': fish.push(wrap(`fishDots(${e}, ${dotsCode(it.pts)})`)); break;
      case 'fishLow': fish.push(wrap(`fishLow(${e}, ${it.n}, ${it.gap})`)); break;
      case 'fishRun':
        if (it.runTo && names.has(it.runTo)) {
          fish.push(wrap(`fishRunTo(${e}, ${names.get(it.runTo)}${it.gap === 34 ? '' : ', ' + it.gap})`));
        } else {
          fish.push(wrap(`fishRun(${e}, ${countOf(d, it)}, ${it.gap})`));
        }
        break;
      case 'faller': fallers.push(`{ x: ${off(e, 'FALLER.w / 2', it)}, warn: ${warnOf(it)} }`); break;
      case 'bee': hazards.push(`{ kind: 'bee', x: ${off(e, 'HAZARD.bee.w / 2', it)}, phase: ${phaseOf(it).toFixed(3)} }`); break;
      case 'geyser': hazards.push(`{ kind: 'geyser', x: ${off(e, 'HAZARD.geyser.w / 2', it)}, phase: ${phaseOf(it).toFixed(3)} }`); break;
      case 'item': pickups.push(`{ kind: '${it.kind}', x: ${e} }`); break;
      case 'ball': hazards.push(`{ kind: 'ball', x: ${off(e, 'HAZARD.ball.r', it)} }`); break;
      // พื้นเหยียบยังไม่มีในเกม — เขียนเป็นหมายเหตุไว้ให้เห็นว่ามีอะไรอยู่ แต่ไม่ให้โค้ดพัง
      case 'hill': plats.push(`{ kind: 'hill', x: ${e}, w: ${it.w}, h: ${it.h}${artCode(it)} }`); break;
      case 'ledge':
        plats.push(`{ kind: 'ledge', x: ${e}, w: ${it.w}, lift: ${it.lift}${artCode(it)} }`);
        if (it.under && it.w > 60) pit.push(`{ x: ${e} + 24, w: ${it.w - 48} }`);
        break;
      default: break;
    }
  }

  body.push(`      obs: [${obs.join(', ')}],`);
  body.push(`      pit: [${pit.join(', ')}],`);
  if (fish.length <= 2) body.push(`      fish: [${fish.join(', ')}],`);
  else body.push('      fish: [', ...fish.map((f) => `        ${f},`), '      ],');
  body.push(`      jumps: [${[...js.map((j) => names.get(j.id)), ...taps].join(', ')}],`);
  if (fallers.length) body.push(`      fallers: [${fallers.join(', ')}],`);
  if (hazards.length) body.push(`      hazards: [${hazards.join(', ')}],`);
  if (pickups.length) body.push(`      pickups: [${pickups.join(', ')}],`);
  if (plats.length) body.push(`      plats: [${plats.join(', ')}],`);
  if (d.partial) body.push('      partial: true,');
  if (d.exact) body.push('      exact: true,');
  if (d.width !== chunkW) body.push(`      width: ${d.width},`);

  if (consts.length) {
    L.push('  (x) => {');
    L.push(...consts);
    L.push('    return {');
    L.push(...body.map((s) => '  ' + s.slice(2)));
    L.push('    };');
    L.push('  },');
  } else {
    L.push('  (x) => ({');
    L.push(...body.map((s) => s.slice(2)));
    L.push('  }),');
  }

  const meta = `  { kind: '${d.kind}', diff: ${d.diff} },    // ${idx}  ${d.name}`;

  return { code: L.join('\n'), meta, idx };

  /** จุดของลาย — เขียนสั้นที่สุดเท่าที่ยังอ่านออก */
  function dotsCode(pts) {
    return '[' + (pts || []).map(([dx, dy]) => `[${Math.round(dx)},${Math.round(dy)}]`).join(',') + ']';
  }

  /** พิกัดของชิ้น เขียนเป็นสูตรถ้ามันเกาะจุดกดอยู่ ไม่งั้นเป็นตัวเลขดิบ */
  function anchorExpr(dd, it, nm, root) {
    if (it.link && nm.has(it.link.id)) {
      const a = ANCHORS[it.link.key];
      return a.code ? `${nm.get(it.link.id)} + ${a.code}` : nm.get(it.link.id);
    }
    return `${root} + ${Math.round(it.x)}`;
  }

  /** ของแข็งวางกึ่งกลางจุดเกาะ จึงต้องถอยครึ่งความกว้างเสมอ */
  function off(expr, halfW, it) {
    if (!it.link) return expr;                    // พิกัดอิสระคือขอบซ้ายอยู่แล้ว
    return `${expr} - ${halfW}`;
  }
}

// ─────────────────────────────────────────────────────────────
// หน้าตา / การผูกปุ่ม
// ─────────────────────────────────────────────────────────────
/** ชิปหนึ่งใบ — ภาพตัวอย่างวาดทีหลัง (paintKitThumb) data-k ชี้กลับไปหาแถวใน KIT */
function makeChip(kit) {
  const el = document.createElement('div');
  el.className = 'chip' + (kit.wide ? ' wide' : '');
  el.innerHTML = `<canvas class="kit-thumb${kit.t === 'fishSky' ? ' sky' : ''}" data-k="${KIT.indexOf(kit)}" aria-hidden="true"></canvas><span class="nm">${kit.label}</span><em>${kit.sub}</em>`;
  el.title = `${kit.label} — ${kit.sub}`;
  wireChip(el, kit);
  return el;
}

/** หมวด "ของด่านนี้" (โหมดทั้งด่าน): ของที่ใช้บ่อยของด่านที่เลือก แบ่งตามวิธีผ่าน */
function buildHere() {
  const box = document.getElementById('kitHere');
  if (!box) return;
  const st = stage(), way = (k) => PROP_OBSTACLES[k.kind].type, props = KIT.filter((k) => k.pal === 'prop' && k.stage === st.id);
  const groups = [
    ['กระโดดข้าม', props.filter((k) => way(k) === 'singleJump')],
    ['กระโดดสองชั้น', props.filter((k) => way(k) === 'doubleJump')],
    ['หมอบลอด', props.filter((k) => way(k) === 'crouch')],
    ['จับจังหวะ', KIT.filter((k) => k.t === 'geyser' && st.id === 'river')],
    ['พื้นเหยียบ', KIT.filter((k) => k.pal === 'platArt' && (k.stage ? k.stage === st.id : k.art === st.theme))],
    ['พื้นฐาน', KIT.filter((k) => k.pal === 'obs')],
    ['โหลเก็บปลา', KIT.filter((k) => k.pal === 'pin' && mapStage(st.id) && (k.kind !== 'thief' || k.foe === foeOf(st.id)))],
    ['ปลากระโดดสองชั้น', KIT.filter((k) => k.t === 'fishSky')],
    ['ของกิน', KIT.filter((k) => k.pal === 'food' && !k.old && k.zone !== 'j2' && !(k.zone === 'rare' && mapStage(st.id)))],      // ด่านผจญภัยมีปลาชนิดเดียว
  ].filter(([, list]) => list.length);
  box.replaceChildren(...groups.map(([name, list]) => {
    const g = document.createElement('div'), kit = document.createElement('div');
    g.className = 'heregroup';
    g.innerHTML = `<b>${name}</b>`;
    kit.className = 'kit';
    kit.append(...list.map(makeChip));
    g.append(kit);
    return g;
  }));
}

function buildKit() {
  const map = { mark: 'kitMark', obs: 'kitObs', food: 'kitFood', sp: 'kitSpecial', item: 'kitItem', plat: 'kitPlat' };
  for (const key of Object.keys(map)) document.getElementById(map[key]).innerHTML = '';

  // ── ของกินแบ่งโซนตามจำนวนครั้งที่กด ──
  // แต่ละโซน: ชิ้นเดี่ยวก่อน แล้วตามด้วยชุดจัดวางสำเร็จของโซนนั้น (มีภาพตัวอย่าง)
  const foodBox = document.getElementById('kitFood');
  const zoneBox = {};
  for (const [id, title, hint] of FOOD_ZONES) {
    const det = document.createElement('details');
    det.className = 'kit-group food-zone zone-' + id;
    det.open = true;
    const sets = SETS.filter((st) => st.zone === id);
    det.innerHTML = `<summary>${title}<small>${hint}</small></summary><div class="kit"></div>`
      + (sets.length ? `<p class="set-head">ชุดจัดวางสำเร็จ · ${sets.length} แบบ</p><div class="kit sets"></div>` : '');
    foodBox.appendChild(det);
    zoneBox[id] = det.querySelector('.kit');
    const setBox = det.querySelector('.kit.sets');
    for (const st of sets) {
      const el = document.createElement('div');
      el.className = 'chip wide set';
      el.title = `${st.label} — ${st.sub}`;
      el.innerHTML = `<canvas class="set-thumb" data-s="${SETS.indexOf(st)}"></canvas>${st.label}<em>${st.sub}</em>`;
      setBox.appendChild(el);
      wireSet(el, st);
    }
  }
  const propBox = document.getElementById('kitProps');
  propBox.innerHTML = '';
  const propGroups = {};
  // พื้นเหยียบตามหน้าตาของแต่ละด่าน — พับเป็นกลุ่มต่อจากชิป "ตามด่าน" สามใบบนสุด
  const platBox = document.getElementById('kitPlat');
  const platGroups = {};
  for (const kit of KIT) {
    if (kit.old) continue;
    if (kit.pal === 'pin') continue;      // อยู่เฉพาะโหมดทั้งด่าน (buildHere)
    const el = makeChip(kit);
    if (kit.pal === 'prop') {
      // ชุดใหม่ 54 ชิ้น — พับเป็นกลุ่มตามด่าน ไม่งั้นกล่องเครื่องมือยาวจนหาอย่างอื่นไม่เจอ
      if (!propGroups[kit.stage]) {
        const st = STAGES.find((x) => x.id === kit.stage);
        const det = document.createElement('details');
        det.className = 'kit-group';
        det.innerHTML = `<summary>${st ? st.name : kit.stage}</summary><div class="kit"></div>`;
        propBox.appendChild(det);
        propGroups[kit.stage] = det.querySelector('.kit');
      }
      propGroups[kit.stage].appendChild(el);
    } else if (kit.pal === 'platArt') {
      const theme = kit.stage || kit.art;
      if (!platGroups[theme]) {
        const st = STAGES.find((x) => (kit.stage ? x.id : x.theme) === theme);
        const det = document.createElement('details');
        det.className = 'kit-group';
        det.innerHTML = `<summary>${st ? st.name : theme}</summary><div class="kit"></div>`;
        // กล่อง #kitPlat เป็นกริดสองคอลัมน์ — กลุ่มต้องกินเต็มแถว
        det.style.gridColumn = '1 / -1';
        platBox.appendChild(det);
        platGroups[theme] = det.querySelector('.kit');
      }
      platGroups[theme].appendChild(el);
    } else if (kit.pal === 'food' && zoneBox[kit.zone]) {
      zoneBox[kit.zone].appendChild(el);
    } else {
      document.getElementById(map[kit.pal]).appendChild(el);
    }
  }
  buildHere();
  // ภาพตัวอย่างต้องวาดหลังชิปอยู่ในหน้าแล้ว (ต้องรู้ขนาดจริงของผ้าใบ)
  requestAnimationFrame(() => {
    paintKitThumbs();
  });
}

/**
 * ชิปชุด: ลากไปปล่อยในสนาม = ชุดเริ่มตรงจุดที่ปล่อย (กลางชุดอยู่ใต้นิ้ว)
 * กดเฉย ๆ = วางกลางจอ — ไม่ลากตามเมาส์ระหว่างลากเหมือนชิ้นเดี่ยว
 * เพราะชุดมีหลายชิ้น ขยับทั้งกลุ่มทุกเฟรมแล้วสะดุดตาและกินแรงโดยไม่จำเป็น
 */
function wireSet(el, set) {
  const at = (wx) => {
    multi.clear();
    aimAt(wx);
    addSet(set, wx - editOff() - set.width / 2).filter((q) => q.t === 'fishSky').forEach(skyPlaced);
    updateCount();
    if (view.mode === 'stage') renderStageUI();
  };
  wireDrag(el, { place: at, tap: () => at(view.cam + W / 2) });
}

function refreshDocPick() {
  const el = document.getElementById('docPick');
  el.innerHTML = docs.map((d, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${i + 1}. ${d.bonus ? '☁ ' : ''}${esc(d.name)}</option>`).join('');
}

function refreshMeta() {
  const d = doc();
  document.getElementById('docName').value = d.name;
  document.getElementById('docWidth').value = d.width;
  document.getElementById('docKind').value = d.kind;
  document.getElementById('docDiff').value = d.diff;
  document.getElementById('docPartial').checked = !!d.partial;
  document.getElementById('docGate').value = d.gate || '';
  document.getElementById('docWidth').disabled = !!d.gate || !!d.bonus;
  updateCount();
}

function updateCount() {
  renderItemList();
  const d = doc();
  const sc = build(d);
  const rare = sc.fish.filter((f) => f.kind && f.kind !== 'fish').length;
  const sp = sc.fallers.length + sc.hazards.length;
  document.getElementById('docCount').textContent =
    `จุดกด ${sc.jumps.length} · สิ่งกีดขวาง ${sc.obs.length} · หลุม ${sc.pit.length}` +
    ` · ของกิน ${sc.fish.length} เม็ด${rare ? ` (ของหายาก ${rare})` : ''}` +
    `${sp ? ` · ของพิเศษ ${sp}` : ''}` +
    `${sc.plats.length ? ` · พื้นเหยียบ ${sc.plats.length}` : ''}` +
    `${sc.pickups.length ? ` · ไอเท็ม ${sc.pickups.length}` : ''}`;
}

function refreshAll() {
  refreshDocPick();
  refreshMeta();
  renderInspector();
  renderItemList();
  if (view.mode === 'stage') renderStageUI();
  syncEditClass();
  ED.onChange?.();
  view.cam = clampCam(view.cam);
}

/**
 * บอก CSS ว่าตอนนี้มีอะไรให้แก้ไหม
 * กล่องเครื่องมือกับแผงรายละเอียดจะได้ไม่ต้องโผล่มาให้กดไม่ได้ตอนที่ยังไม่แปลงท่อน
 */
function syncEditClass() {
  document.body.classList.toggle('can-edit', view.mode === 'stage' || editing());
  document.body.classList.toggle('bonus-doc', isBonus());
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}


// ─────────────────────────────────────────────────────────────
// โหมดทั้งด่าน — ไทม์ไลน์ แถบเลือกท่อน และแผงแก้ท่อน
//
// ── ทำไมต้องมีโหมดนี้ ──
// โหมดท่อนเดี่ยวตอบคำถามว่า "ท่อนนี้เล่นสนุกไหม" ได้ดี แต่ตอบไม่ได้เลยว่า
// "ทั้งด่านมีจังหวะยังไง" — ท่อนยากสามท่อนติดกันจะรู้ก็ต่อเมื่อเห็นทั้งแถว
// หน้านี้จึงเรียงท่อนทั้งหมดให้ดูพร้อมกันแบบแถบตัดคลิป สีบอกชนิด ความกว้างบอกความยาวจริง
// ─────────────────────────────────────────────────────────────
const timelineEl = document.getElementById('timeline');
const slotListEl = document.getElementById('slotList');
const slotEditEl = document.getElementById('slotEdit');
const slotHeadEl = document.getElementById('slotHead');

/** ไอคอนของที่ระบบโรยในท่อนนี้ — เม็ดขนมเก็บเป็นชื่อสไตล์ ไม่ใช่ true/false จึงแยกออกมา */
function slotBadges(s) {
  return (s.kibble ? '●' : '') + SPRINKLE.filter(([k]) => s[k]).map(([, ic]) => ic).join('');
}

function metaOf(p) {
  return PATTERN_META[p] || { kind: 'obstacle', diff: 0 };
}

/**
 * ท่อนที่แก้ไว้ (ชื่อ "<ด่าน> · ท่อน N") แต่ตอนนี้ไม่ได้อยู่ในลำดับท่อนของด่าน
 *
 * เกิดได้จากการเลือกเทมเพลตที่เก็บไว้ก่อนแก้ท่อนพวกนั้น (ลำดับถูกแทนที่ทั้งชุด)
 * ตัวท่อนยังอยู่ครบในที่เก็บ แค่ไม่มีช่องไหนชี้หา — คืนเฉพาะช่องที่ตอนนี้ยังไม่ใช่ท่อนของเรา
 * ช่องที่มีท่อนของเราอยู่แล้วไม่แตะ ไม่เสี่ยงทับงานที่อยู่ในลำดับตอนนี้
 * ช่องเดียวมีหลายฉบับ = เลือกฉบับที่มีของเยอะสุด (เสมอกันเอาฉบับล่าสุด)
 */
function orphanSlots(st) {
  const route = routeOf(st);
  const used = new Set(route.filter((s) => s.d).map((s) => s.d));
  const re = new RegExp('^' + st.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ' · ท่อน (\\d+)$');
  const best = new Map();
  for (const d of docs) {
    if (used.has(d.id)) continue;
    const m = re.exec(d.name || '');
    if (!m) continue;
    const i = Number(m[1]) - 1;
    if (i < 0 || i >= route.length) continue;
    const n = (d.items || []).length;
    const idn = parseInt(String(d.id).slice(1), 10) || 0;
    const cur = best.get(i);
    if (!cur || n > cur.n || (n === cur.n && idn > cur.idn)) best.set(i, { d, n, idn });
  }
  // ช่องว่าง (ยังไม่ใช่ท่อนของเรา) = เสนอคืนเสมอ
  // ช่องที่มีท่อนของเราอยู่แล้ว = เสนอเฉพาะเมื่อฉบับที่หลุดมี "ของมากกว่า" ฉบับในลำดับตอนนี้
  //   (เจอจริง: เทมเพลตเก็บตอนท่อน 5-8 เพิ่งแปลงเป็นของเรายังว่าง ใช้เทมเพลตแล้วได้ท่อนว่าง
  //    ส่วนฉบับที่จัดของไว้เต็มหลุดออกไป — กติกาเดิมข้ามช่องพวกนี้เพราะ "มีท่อนของเราอยู่แล้ว")
  const out = [];
  for (const [i, v] of best) {
    const curDoc = route[i].d ? docById(route[i].d) : null;
    const cur = curDoc ? (curDoc.items || []).length : -1;
    if (v.n > cur && v.n > 0) out.push({ i, d: v.d, n: v.n, cur });
  }
  return out.sort((a, b) => a.i - b.i);
}

let orphanOff = '';   // ด่านที่กด "ไว้ทีหลัง" — เปิดหน้าใหม่ค่อยเตือนอีก
function renderOrphans(st) {
  const box = document.getElementById('orphanBox');
  if (!box) return;
  const list = orphanSlots(st);
  if (!list.length || orphanOff === st.id) { box.innerHTML = ''; box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<b>🛟 เจอท่อนที่แก้ไว้แต่หลุดจากลำดับ ${list.length} ท่อน</b>`
    + (list.some((o) => o.cur >= 0) ? '<small>ช่องที่มีท่อนอยู่แล้ว จะสลับเป็นฉบับที่มีของมากกว่า (ฉบับเดิมไม่ถูกลบ · กดย้อนกลับได้)</small>' : '')
    + `<small>${list.map((o) => (o.cur >= 0
      ? `ท่อน ${o.i + 1} (ตอนนี้ ${o.cur} ชิ้น → ฉบับที่หลุด ${o.n} ชิ้น)`
      : `ท่อน ${o.i + 1} (${o.n} ชิ้น)`)).join(' · ')}</small>`
    + '<button type="button" class="btn" id="orphanFix">เอากลับเข้าลำดับ</button><button type="button" class="btn ghost" id="orphanHide">ไว้ทีหลัง</button>';
  document.getElementById('orphanHide').onclick = () => { orphanOff = st.id; box.hidden = true; };
  document.getElementById('orphanFix').onclick = () => {
    pushUndo();
    const route = routeOf(st);
    for (const o of list) route[o.i] = { ...route[o.i], d: o.d.id };
    saveRoutes();
    stageDirty();
    renderStageUI();
    gotoSlot(list[0].i);
  };
}

function renderStageUI() {
  const st = stage();
  const route = routeOf(st);
  const sc = stageScene();
  if (view.slot >= route.length) view.slot = Math.max(0, route.length - 1);
  renderOrphans(st);

  slotHeadEl.textContent = `${st.name} · ${route.length} ท่อน (ล็อกไว้) · ยาวรวม ${Math.round(sc.width)}px`;

  timelineEl.innerHTML = route.map((s, i) => {
    const m = metaOf(s.p);
    const w = sc.slots[i] ? sc.slots[i].w : chunkW;
    const own = s.d ? docById(s.d) : null;
    return `<button type="button" class="tl k-${m.kind}${i === view.slot ? ' on' : ''}${own ? ' mine' : ''}" data-i="${i}"`
      + ` style="flex-grow:${w}" title="ท่อนที่ ${i + 1} · ${own ? 'ท่อนของฉัน: ' + own.name : 'แพตเทิร์น #' + s.p} · ${KIND_TH[m.kind]} ระดับ ${m.diff} · กว้าง ${Math.round(w)}px">`
      + `<span class="no">${i + 1}</span><span class="pat">${own ? '<span class="mk">✎</span>' : '#' + s.p}</span>`
      // ช่องแคบเกินกว่าจะใส่คำว่า "มีของหลบ" ได้ครบ — ชนิดบอกด้วยสีอยู่แล้ว
      // เหลือที่ให้ความยากซึ่งสีบอกไม่ได้ จุดยิ่งเยอะยิ่งหนัก อ่านเป็นจังหวะของทั้งด่านได้ในแวบเดียว
      + `<span class="kd">${'●'.repeat(m.diff)}</span>`
      + `<span class="bd">${slotBadges(s)}</span></button>`;
  }).join('');

  slotListEl.innerHTML = route.map((s, i) => {
    const m = metaOf(s.p);
    const own = s.d ? docById(s.d) : null;
    return `<button type="button" class="slot k-${m.kind}${i === view.slot ? ' on' : ''}${own ? ' mine' : ''}" data-i="${i}">`
      + `<span class="no">${i + 1}</span><span class="pat">${own ? '<span class="mk">✎</span>' : '#' + s.p}</span>`
      + `<span class="kd">${own ? esc(own.name) : KIND_TH[m.kind] + ' ' + m.diff}</span>`
      + `<span class="bd">${slotBadges(s)}</span></button>`;
  }).join('');

  renderSlotEdit();
  syncEditClass();
  hereAt = -1;      // ให้ markHere ทาสีตัวชี้ใหม่บนปุ่มชุดที่เพิ่งสร้าง
}

/** ตัวเลือกแพตเทิร์น — ของที่ด่านนี้ประกาศไว้ใน pool มาก่อน ที่เหลือตามหลัง */
function patOptions(cur, st) {
  const pool = [...new Set(st.pool || [])];
  const one = (i) => `<option value="${i}"${i === cur ? ' selected' : ''}>#${i} · ${KIND_TH[metaOf(i).kind]} ${metaOf(i).diff}</option>`;
  const inPool = pool.filter((i) => PATTERNS[i]).map(one).join('');
  const rest = PATTERNS.map((_, i) => i).filter((i) => !pool.includes(i)).map(one).join('');
  return (inPool ? `<optgroup label="คลังของด่านนี้">${inPool}</optgroup>` : '')
    + `<optgroup label="ท่อนอื่นทั้งหมด">${rest}</optgroup>`;
}

function renderSlotEdit() {
  const st = stage();
  const route = routeOf(st);
  const i = view.slot;
  const s = route[i];
  if (!s) { slotEditEl.innerHTML = '<p class="tip">ด่านนี้ยังไม่มีลำดับท่อน</p>'; return; }

  const own = s.d ? docById(s.d) : null;
  const m = metaOf(s.p);
  const sl = stageScene().slots[i] || { x: 0, w: chunkW };
  // ท่อนของเรา: ไอเท็มอยู่ในเอกสารแล้ว (ลาก/ลบเองได้) เหลือแต่กุ้งทองซึ่งไปเปลี่ยนชนิด
  // ของเม็ดอาหารที่มีอยู่ ไม่ได้วางไอเท็มเพิ่ม จึงยังเป็นธงระดับท่อนต่อไป
  const ticks = SPRINKLE.filter(([k]) => !own || !OWNABLE.includes(k))
    .map(([k, ic, label]) => `<label class="chk"><input type="checkbox" data-sp="${k}"`
      + `${s[k] ? ' checked' : ''}> ${ic} ${label}</label>`).join('');

  // ── หัวแผง: ท่อนของเกมเลือกแพตเทิร์นได้ ท่อนของเราบอกว่าเป็นของเราและแก้ได้เลย ──
  const head = own
    ? `<p class="tip owned">✎ <b>ท่อนของฉัน</b> — ลากของในสนามได้เลย แก้ชื่อ/ความกว้าง/ชนิด ได้ที่แผง “ท่อนนี้” ข้างล่าง</p>
       <p class="tip">สร้างจากแพตเทิร์น #${s.p} · ${esc(own.name)}</p>
       <button class="btn ghost" id="slotRelease">↩ เปลี่ยนกลับเป็นท่อนของเกม</button>`
    : `<label class="field">แพตเทิร์นที่ใช้<select id="slotPat">${patOptions(s.p, st)}</select></label>
       <p class="tip">ชนิด <b class="kt k-${m.kind}">${KIND_TH[m.kind]}</b> · ความยาก ${m.diff}</p>
       <button class="btn adopt" id="slotAdopt">✎ แก้ท่อนนี้ให้เป็นของฉัน</button>
       <p class="tip">กดแล้วท่อนนี้จะกลายเป็นของเรา ลากแก้ได้ทุกชิ้น — ของกิน ของแข็ง จุดกด มาครบเหมือนเดิมทุกเม็ด</p>`;

  slotEditEl.innerHTML = `
    <p class="tip">ท่อนที่ <b>${i + 1}</b> จาก ${route.length} · กว้าง ${Math.round(sl.w)}px · เริ่มที่ x=${Math.round(sl.x)}</p>
    ${head}
    <div class="row">
      <button class="btn ghost" id="slotLeft">◀ สลับกับท่อนก่อน</button>
      <button class="btn ghost" id="slotRight">สลับกับท่อนถัดไป ▶</button>
    </div>
    <h3>ของที่โรยในท่อนนี้</h3>
    <label class="field">เม็ดขนม<select id="slotKibble">
      <option value="">— ไม่ใส่ —</option>
      <option value="cluster"${s.kibble === 'cluster' ? ' selected' : ''}>cluster — เกาะกลุ่ม</option>
      <option value="alternate"${s.kibble === 'alternate' ? ' selected' : ''}>alternate — สลับเม็ด</option>
    </select></label>
    <div class="sprinkle">${ticks}</div>
    <p class="tip">กุ้งทองเขียนทับเม็ดขนมเสมอ (กติกาของ spawnChunk) ใส่พร้อมกันจะเห็นแค่กุ้ง</p>
    ${own ? '<p class="tip owned">ตัวอักษร หญ้าแมว กระป๋อง โล่ แม่เหล็ก กลายเป็นของในท่อนนี้แล้ว — ลากย้ายหรือกด Delete ลบได้เลย ถ้าจะเพิ่มใหม่ใช้ชิปในกล่อง “ไอเท็มตัวช่วย”</p>' : ''}
    ${own ? '' : '<button class="btn ghost" id="slotGrab">คัดไปเป็นท่อนใหม่ในโหมดท่อนเดี่ยว</button>'}
  `;

  if (own) document.getElementById('slotRelease').onclick = releaseSlot;
  else {
    document.getElementById('slotAdopt').onclick = adoptSlot;
    document.getElementById('slotPat').onchange = (e) => {
      const p = Number(e.target.value);
      mutRoute((r) => { r[i].p = p; });
    };
  }
  document.getElementById('slotKibble').onchange = (e) => {
    const v = e.target.value;
    mutRoute((r) => { if (v) r[i].kibble = v; else delete r[i].kibble; });
  };
  for (const el of slotEditEl.querySelectorAll('[data-sp]')) {
    el.onchange = () => {
      const k = el.dataset.sp;
      mutRoute((r) => { if (el.checked) r[i][k] = true; else delete r[i][k]; });
    };
  }
  document.getElementById('slotLeft').onclick = () => swapSlot(i, i - 1);
  document.getElementById('slotRight').onclick = () => swapSlot(i, i + 1);

  // คัดแพตเทิร์นออกไปเป็นท่อนใหม่ในโหมดท่อนเดี่ยว — คนละอย่างกับ "แก้ท่อนนี้ให้เป็นของฉัน"
  // อันนั้นผูกกับช่องนี้ในด่าน อันนี้ได้ท่อนลอย ๆ ไว้เอาไปใช้ที่ไหนก็ได้
  const grab = document.getElementById('slotGrab');
  if (grab) {
    grab.onclick = () => {
      setMode('chunk');
      view.refIdx = s.p;
      document.getElementById('refPick').value = String(s.p);
      grabRef();
    };
  }
}

function mutRoute(fn) {
  const st = stage();
  const route = routeOf(st);
  pushUndo();
  fn(route, st);
  saveRoutes();
  stageDirty();
  renderStageUI();
}

function swapSlot(a, b) {
  const route = routeOf(stage());
  if (b < 0 || b >= route.length) return;
  view.slot = b;
  mutRoute((r) => {
    const t = r[a]; r[a] = r[b]; r[b] = t;
    for (const [, q] of pinList()) q.step = q.step === a ? b : q.step === b ? a : q.step;
    savePins();
  });
  gotoSlot(b);
}

function pickSlot(i) {
  view.slot = i;
  // ท่อนที่เป็นของเราแล้วแต่ยังมีธงไอเท็มค้างอยู่ (แปลงไว้ก่อนมีระบบนี้) — ดึงมาให้แก้ได้
  materializeSprinkles(i);
  gotoSlot(i);
  renderStageUI();
  const b = timelineEl.querySelector(`.tl[data-i="${i}"]`);
  if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

/** เลื่อนจอไปที่ต้นท่อน เผื่อที่ว่างข้างหน้านิดหน่อยให้เห็นรอยต่อกับท่อนก่อน */
function gotoSlot(i) {
  const s = stageScene().slots[i];
  if (s) view.cam = clampCam(s.x - 60);
}

timelineEl.onclick = (e) => {
  const b = e.target.closest('.tl');
  if (b) pickSlot(Number(b.dataset.i));
};
slotListEl.onclick = (e) => {
  const b = e.target.closest('.slot');
  if (b) pickSlot(Number(b.dataset.i));
};

/** ตัวชี้บนไทม์ไลน์ว่ากล้องกำลังมองท่อนไหน — แตะ DOM เฉพาะตอนเปลี่ยนท่อนเท่านั้น */
let hereAt = -1;
let midAt = -1;      // ท่อนกลางจอล่าสุด — สลับท่อนที่แก้เฉพาะตอนเลื่อนจอข้ามท่อนจริง ๆ

function markHere(cam) {
  if (!scene.slots) return;
  const mid = cam + W / 2;
  const s = scene.slots.find((q) => mid >= q.x && mid < q.x + q.w);
  const i = s ? s.i : -1;
  if (i !== hereAt) {
    hereAt = i;
    for (const el of timelineEl.children) el.classList.toggle('here', Number(el.dataset.i) === i);
  }
  if (i === midAt || (drag && drag.kind !== 'pan')) return;
  midAt = i;
  if (selOnScreen()) return;       // ของที่เลือกอยู่ยังเห็นบนจอ = ยังแก้ท่อนเดิม

  // ── ท่อนที่กำลังมองอยู่ ต้องเป็นท่อนที่กำลังแก้อยู่เสมอ ──
  // ถ้าปล่อยให้ต่างกันได้ ของที่วางจะไปตกในเอกสารของท่อนที่ "เลือกไว้" แต่ไปวาดตรงที่ "มองอยู่"
  // เจอจริง: เลือกท่อน 5 ไว้แล้วเลื่อนจอมาดูท่อน 1 พอวางลาย ลายไปอยู่ในท่อน 5 ที่ x=-3567
  // แล้วไปโผล่ทับท่อน 1 — หาในรายการของท่อน 1 ไม่เจอ คลิกก็ไม่โดน เพราะคนละเอกสารกัน
  if (i >= 0 && i !== view.slot) {
    view.slot = i;
    clearSel();
    materializeSprinkles(i, true);
    refreshAll();
  }
}

function selOnScreen() {
  const d = sel && slotDoc();
  const it = d && byId(d, sel);
  if (!it) return false;
  const b = itemBox(d, it), x = b.x - docCam();
  return x + b.w > 0 && x < W;
}

function setMode(m) {
  view.mode = m;
  saveLast();
  document.body.classList.toggle('mode-stage', m === 'stage');
  for (const b of document.querySelectorAll('#modeSw .mode')) b.classList.toggle('on', b.dataset.mode === m);

  sel = null;
  sim = null;
  scrubAt = -1;
  const sb = document.getElementById('scrub');
  if (sb) sb.disabled = true;

  if (m === 'stage') {
    // โหมดดูของเดิมเป็นของฝั่งท่อนเดี่ยว ถ้าค้างไว้จะกลับไปเจอสภาพที่งงว่าทำไมแก้ไม่ได้
    view.refIdx = -1;
    document.getElementById('refPick').value = '-1';
    stageDirty();
    renderStageUI();
    gotoSlot(view.slot);
  } else {
    view.cam = -100;
  }
  refreshAll();
}

document.getElementById('modeSw').onclick = (e) => {
  const b = e.target.closest('.mode');
  if (b) setMode(b.dataset.mode);
};

document.getElementById('reRoll').onclick = () => {
  const st = stage();
  if (!window.confirm(`สุ่มลำดับท่อนของ “${st.name}” ใหม่ทั้งด่าน — ที่จัดไว้เองจะหายหมด`)) return;
  rerollRoute(st);
  view.slot = 0;
  renderStageUI();
  gotoSlot(0);
};


// ─────────────────────────────────────────────────────────────
// เทมเพลตของด่าน — เก็บ "ลำดับท่อน + ท่อนที่เราแก้เอง" ไว้ทั้งชุด
//
// ต่างจากการบันทึกท่อนเดี่ยวตรงที่มันเก็บทั้งด่าน ทั้งลำดับ ทั้งของที่โรย
// และเอกสารของทุกท่อนที่แปลงเป็นของเราแล้ว — เปิดขึ้นมาก็ได้ด่านทั้งด่านกลับคืน
// เก็บแยกจากลำดับท่อนที่กำลังแก้อยู่ จะลองมั่ว ๆ แล้วค่อยเรียกของเดิมกลับก็ได้
// ─────────────────────────────────────────────────────────────
const TPL_KEY = 'meowzing:editor:templates';
let tpls = [];

function loadTpls() {
  try { tpls = JSON.parse(localStorage.getItem(TPL_KEY)) || []; } catch { tpls = []; }
  if (!Array.isArray(tpls)) tpls = [];
}

function saveTpls() {
  try { localStorage.setItem(TPL_KEY, JSON.stringify(tpls)); } catch { saveFailed(true); }
}

/** ท่อนที่เราแก้เองซึ่งลำดับนี้ใช้อยู่ — ต้องติดไปกับเทมเพลตด้วย ไม่งั้นเปิดมาแล้วท่อนหาย */
function ownDocsOf(route) {
  const ids = [...new Set(route.filter((s) => s.d).map((s) => s.d))];
  return ids.map((id) => docById(id)).filter(Boolean);
}

function makeTpl(name) {
  const st = stage();
  const route = routeOf(st);
  return {
    id: uid(),
    name,
    stage: st.id,
    stageName: st.name,
    at: Date.now(),
    route: deep(route),
    docs: deep(ownDocsOf(route)),
    ...(pinsOf(st) ? { pins: deep(pinsOf(st)) } : {}),
  };
}

/**
 * เอาเทมเพลตมาใช้
 * เอกสารในเทมเพลตต้องได้เลขประจำตัวใหม่ทั้งชุด (ทั้งตัวท่อนและของในท่อน)
 * ไม่งั้นมันจะไปทับท่อนที่มีอยู่แล้วซึ่งใช้เลขเดียวกัน แล้วสองด่านจะแก้พร้อมกันโดยไม่ตั้งใจ
 */
function applyTpl(t) {
  const st = STAGES.find((s) => s.id === t.stage) || stage();
  routes[st.id] = takeRoute(t);
  if (mapStage(st.id)) { if (t.pins) pins[st.id] = deep(t.pins); else delete pins[st.id]; savePins(); }

  view.stage = Math.max(0, STAGES.indexOf(st));
  document.getElementById('stagePick').value = String(view.stage);
  view.slot = 0;
  sel = null;
  save();
  saveRoutes();
  stageDirty();
  setMode('stage');
  gotoSlot(0);
}

function refreshTplPick() {
  const el = document.getElementById('tplPick');
  el.innerHTML = '<option value="">— เทมเพลตที่เก็บไว้ —</option>' +
    tpls.map((t) => `<option value="${t.id}">${esc(t.name)} · ${esc(t.stageName || t.stage)}</option>`).join('');
}

let tplLast = '';   // ชุดที่เพิ่งเลือก/เก็บ — ปุ่มลบใช้
document.getElementById('tplPick').onchange = (e) => {
  const t = tpls.find((q) => q.id === e.target.value);
  // คืนช่องเป็น "— เทมเพลตที่เก็บไว้ —" เสมอ — ค้างชื่อไว้แล้วดูเหมือนกำลังใช้เทมเพลตนั้นอยู่
  e.target.value = '';
  if (!t) return;
  // เดิมเลือกปุ๊บแทนที่ลำดับท่อนทั้งด่านทันที ท่อนที่แก้หลังจากเก็บเทมเพลตหลุดออกจากลำดับเงียบ ๆ
  tplLast = t.id;
  const when = new Date(t.at || Date.now()).toLocaleString('th-TH');
  if (!window.confirm(`ใช้เทมเพลต “${t.name}” (เก็บไว้ ${when})?\n\n`
    + 'ลำดับท่อนของด่านนี้ตอนนี้จะถูกแทนที่ด้วยของในเทมเพลต\n'
    + '(ท่อนที่แก้ไว้ไม่ถูกลบ — กู้กลับเข้าลำดับได้จากกล่อง “ท่อนที่แก้ไว้แต่หลุดจากลำดับ”)')) return;
  pushUndo();
  applyTpl(t);
};

document.getElementById('tplSave').onclick = () => {
  const st = stage();
  const name = window.prompt('ตั้งชื่อเทมเพลต', `${st.name} ${new Date().toLocaleDateString('th-TH')}`);
  if (!name) return;
  const t = makeTpl(name.trim());
  // ชื่อซ้ำ = เขียนทับของเดิม ไม่งั้นรายการจะรกด้วยชื่อเดียวกันหลายอัน
  const at = tpls.findIndex((q) => q.name === t.name && q.stage === t.stage);
  if (at >= 0) tpls[at] = t; else tpls.push(t);
  saveTpls();
  refreshTplPick();
  tplLast = t.id;
  window.alert(`เก็บ “${t.name}” ไว้แล้ว`);
};

document.getElementById('tplDel').onclick = () => {
  const el = document.getElementById('tplPick');
  const t = tpls.find((q) => q.id === (el.value || tplLast));
  if (!t) { window.alert('เลือกชุดที่จะลบจากช่อง “แมพที่เก็บไว้” ก่อน แล้วค่อยกดลบ'); return; }
  if (!window.confirm(`ลบเทมเพลต “${t.name}” ทิ้ง?`)) return;
  tpls = tpls.filter((q) => q.id !== t.id);
  saveTpls();
  refreshTplPick();
};


// ─────────────────────────────────────────────────────────────
// ไอเท็มที่ "ระบบโรยให้ทั้งท่อน" → ของในเอกสารที่แก้ได้
//
// ── ปัญหาที่แก้ ──
// route เก็บไอเท็มเป็น "ธง" ระดับท่อน ({ p: 6, shield: true }) แล้วเกมเป็นคนหาที่วางเอง
// ตอนรันจริง (spawnShield/spawnMagnet/spawnLetter/...) ของพวกนี้จึงไม่มีตัวตนในเอกสาร
// ผลคือในหน้าออกแบบ มันโผล่บนสนามให้เห็น แต่คลิกไม่โดน ลบไม่ได้ ย้ายไม่ได้
//
// ── วิธี ──
// พอท่อนกลายเป็น "ท่อนของฉัน" แล้ว ทุกอย่างในท่อนควรเป็นของเรา — ย้ายธงพวกนี้มาเป็น
// ไอเท็มจริงในเอกสาร โดยวางที่ "ตำแหน่งเดิมที่เกมเลือกไว้" ภาพจึงไม่ขยับสักพิกเซล
// แล้วถอดธงออกจาก route ไม่ให้ระบบโรยซ้ำอีกชั้น
//
// ── ทำไมต้องเทียบก่อน-หลัง ไม่ใช่กวาดไอเท็มทั้งช่วงท่อน ──
// ไอเท็มในช่วงนั้นมีสองแหล่ง: ธงของ route กับของที่เอกสารวางเอง (c.pickups)
// ถ้ากวาดทั้งหมดมาใส่เอกสาร ของที่เอกสารมีอยู่แล้วจะถูกใส่ซ้ำเป็นสองชิ้นทับกัน
// จึงประกอบด่านสองรอบ (มีธง / ไม่มีธง) แล้วเอาเฉพาะส่วนต่าง ซึ่งคือของที่ธงเป็นคนวาง
//
// เม็ดขนมกับกุ้งทองไม่อยู่ในนี้ เพราะสองตัวนั้นไม่ได้ "วางไอเท็มเพิ่ม" แต่ไป
// เปลี่ยนชนิดของเม็ดอาหารที่มีอยู่แล้ว (makeKibble/makeShrimp) ซึ่งยังทำงานกับท่อนของเราได้ปกติ
// ─────────────────────────────────────────────────────────────
const OWNABLE = ['letter', 'nip', 'can', 'shield', 'magnet'];

/** ไอเท็มที่อยู่ในช่วงของท่อน i — คืนพิกัดเทียบกับต้นท่อน (พิกัดแบบที่เอกสารใช้) */
function pickupsIn(i) {
  const sc = stageScene();
  const sl = sc.slots[i];
  if (!sl) return [];
  return sc.pickups
    .filter((p) => p.x >= sl.x && p.x < sl.x + sl.w)
    .map((p) => ({ kind: p.kind, x: Math.round(p.x - sl.x), idx: p.idx }));
}

function materializeSprinkles(i, quiet = false) {
  const route = routeOf(stage());
  const s = route[i];
  const d = s && s.d ? docById(s.d) : null;
  if (!d) return false;
  const flags = OWNABLE.filter((k) => s[k]);
  if (!flags.length) return false;

  if (!quiet) pushUndo();
  stageCache = null;
  const before = pickupsIn(i);
  for (const k of flags) delete s[k];
  stageCache = null;
  const after = pickupsIn(i);

  const left = after.slice();
  for (const b of before) {
    const k = left.findIndex((a) => a.kind === b.kind && Math.abs(a.x - b.x) < 2);
    if (k >= 0) { left.splice(k, 1); continue; }   // ของที่เอกสารวางเองอยู่แล้ว
    const it = { id: uid(), t: 'item', group: 'item', kind: b.kind, x: b.x };
    if (b.idx !== undefined && b.idx !== null) it.letter = b.idx;
    d.items.push(it);
  }

  save();
  saveRoutes();
  stageCache = null;
  return true;
}

// ─────────────────────────────────────────────────────────────
// แปลงท่อนของเกมให้เป็นท่อนของเรา (และกลับ)
// ─────────────────────────────────────────────────────────────
/** ท่อนที่แก้ไว้ก่อนมีระบบความกว้างจริง → ตรึงระยะที่เกมขยายให้ลงในเอกสาร (หน้าตาเหมือนเดิม แต่ลากแล้วไม่เลื่อนเอง) */
function makeExact(d) {
  const shiftOf = (xs) => {
    const c = build(d);
    c.pickups = xs.map((x) => ({ x }));
    const w = spreadChunk(c, 0, d.width || chunkW);
    return { w, d: c.pickups.map((p, i) => p.x - xs[i]) };
  };
  const more = [];
  const moves = [];
  for (const it of d.items) {
    if (it.link) continue;                          // เกาะจุดกดอยู่ = ตามจุดกดไปเอง
    const n = it.t === 'fishRun' || it.t === 'fishLow' ? Math.max(1, countOf(d, it)) : 1;
    const s = shiftOf(Array.from({ length: n }, (_, k) => it.x + k * (it.gap || 0))).d;
    // แถวพื้นที่คร่อมจุดขยาย = แยกเป็นสองแถว ช่องว่างจึงอยู่ที่เดิม
    const cuts = [0, ...s.flatMap((v, k) => (k && Math.abs(v - s[k - 1]) > 0.5 ? [k] : [])), n];
    moves.push(() => {
      const x0 = it.x;
      for (let k = 1; k < cuts.length - 1; k++) more.push({ ...it, id: uid(), x: x0 + cuts[k] * it.gap + s[cuts[k]], n: cuts[k + 1] - cuts[k], runTo: undefined });
      it.x = x0 + s[0];
      if (cuts.length > 2) { it.n = cuts[1]; delete it.runTo; }
    });
  }
  const { w } = shiftOf([]);
  moves.forEach((f) => f());
  d.items.push(...more);
  d.width = w;
  d.exact = true;
}

/** ท่อนที่เท่าไหร่ของด่านอยู่ตรงพิกัดโลกนี้ */
function slotAt(wx) {
  const list = stageScene().slots;
  const s = list.find((q) => wx >= q.x && wx < q.x + q.w);
  return s ? s.i : wx < 0 ? 0 : list.length - 1;
}

/**
 * ทำให้ท่อนนี้แก้ได้ แล้วเลือกเป็นท่อนที่กำลังแก้ — เรียกเองทุกครั้งที่แตะของหรือวางของ
 * ผู้ใช้จึงไม่ต้องกดแปลงท่อนก่อน (หน้าตาเหมือนเดิมทุกชิ้น ไม่นับเป็นก้าวย้อนกลับ)
 */
function ownSlot(i) {
  const st = stage();
  const route = routeOf(st);
  const s = route[i];
  if (!s) return null;
  if (view.slot !== i) { view.slot = i; clearSel(); }
  let d = s.d && docById(s.d);
  let changed = false;
  if (d && route.some((q, k) => k !== i && q.d === s.d)) {      // ท่อนเดียวกันอยู่สองช่อง: แยกฉบับ แก้ช่องนี้แล้วอีกช่องไม่ขยับ
    d = cloneDoc(d);
    docs.push(d); s.d = d.id; changed = true;
  }
  if (!d) {
    d = docFromPattern(s.p, `${st.name} · ท่อน ${i + 1}`, true);
    docs.push(d); s.d = d.id; changed = true;
  }
  if (!d.exact) { makeExact(d); changed = true; }
  if (changed) { save(); saveRoutes(); stageCache = null; }
  if (materializeSprinkles(i, true)) changed = true;
  if (changed) renderStageUI();
  return d;
}
/** ก่อนวางของที่พิกัดโลกนี้: ท่อนตรงนั้นต้องเป็นของเราก่อน */
function aimAt(wx) { if (view.mode === 'stage') ownSlot(slotAt(wx)); }

/** สำเนาท่อนพร้อมเลขประจำตัวชุดใหม่ */
function cloneDoc(src) {
  const d = deep(src);
  d.id = uid();
  const rm = new Map();
  for (const it of d.items || []) { const n = uid(); rm.set(it.id, n); it.id = n; }
  for (const it of d.items || []) {
    if (it.link) it.link.id = rm.get(it.link.id) || it.link.id;
    if (it.runTo) it.runTo = rm.get(it.runTo) || it.runTo;
  }
  return d;
}

/** เอาลำดับท่อน + ท่อนที่จัดเองจากไฟล์/เทมเพลต/แมพในเกมเข้ามา (ออกเลขใหม่ทั้งชุด ไม่ทับของที่มีอยู่) */
function takeRoute(t) {
  const map = new Map();
  for (const src of t.docs || []) { const d = cloneDoc(src); docs.push(d); map.set(src.id, d.id); }
  return (t.route || []).map((s) => {
    const q = { ...s };
    if (q.d) { if (map.has(q.d)) q.d = map.get(q.d); else delete q.d; }
    return q;
  });
}

function adoptSlot() {
  const st = stage();
  const route = routeOf(st);
  const s = route[view.slot];
  if (!s || s.d) return;
  pushUndo();
  const d = docFromPattern(s.p, `${st.name} · ท่อน ${view.slot + 1}`, true);
  docs.push(d);
  s.d = d.id;
  save();
  saveRoutes();
  stageDirty();
  // ไอเท็มที่ระบบโรยให้ท่อนนี้ ต้องกลายเป็นของในเอกสารด้วย ไม่งั้นมันจะลบไม่ได้ย้ายไม่ได้
  materializeSprinkles(view.slot);
  sel = null;
  renderStageUI();
  refreshAll();
}

/** คืนช่องนี้ให้เป็นแพตเทิร์นของเกม — เอกสารยังอยู่ในช่องท่อน ไม่ได้ถูกลบ */
function releaseSlot() {
  const route = routeOf(stage());
  const s = route[view.slot];
  if (!s || !s.d) return;
  if (!window.confirm('เปลี่ยนช่องนี้กลับไปใช้ท่อนของเกม? ท่อนที่แก้ไว้ยังอยู่ในช่อง “ท่อน” ของโหมดท่อนเดี่ยว')) return;
  pushUndo();
  delete s.d;
  saveRoutes();
  stageDirty();
  sel = null;
  renderStageUI();
  refreshAll();
}

/**
 * โค้ดของทั้งด่าน
 *
 * ท่อนที่เราแก้เองไม่มีเลขในคลัง PATTERNS จึงต้องส่งออกเป็นแพตเทิร์นใหม่ต่อท้ายคลังก่อน
 * แล้ว route ค่อยอ้างเลขใหม่นั้น — ถ้าส่งแต่ route ไป ปลายทางจะไม่มีท่อนให้อ้างถึงเลย
 */
function stageOwnCode(st) {
  const route = routeOf(st);
  const own = ownDocsOf(route);
  if (!own.length) return null;

  const at = new Map();
  own.forEach((d, k) => at.set(d.id, PATTERNS.length + k));
  const parts = own.map((d, k) => toCode(d, PATTERNS.length + k));
  return {
    at,
    code: parts.map((q) => q.code).join('\n'),
    meta: parts.map((q) => q.meta).join('\n'),
    names: own.map((d, k) => `#${PATTERNS.length + k} = ${d.name}`).join(' · '),
  };
}

/** โค้ดลำดับท่อนทั้งด่าน สำหรับวางลง stages.js */
function stageRouteCode(st, at) {
  const route = routeOf(st);
  const lines = route.map((s, i) => {
    const p = s.d && at && at.has(s.d) ? at.get(s.d) : s.p;
    const parts = [`p: ${p}`];
    if (s.kibble) parts.push(`kibble: '${s.kibble}'`);
    if (s.shrimp) parts.push('shrimp: true');
    if (s.shield) parts.push('shield: true');
    if (s.magnet) parts.push('magnet: true');
    if (s.letter) parts.push('letter: true');
    if (s.nip) parts.push('nip: true');
    if (s.can) parts.push('can: true');
    const m = metaOf(s.p);
    const body = `      { ${parts.join(', ')} },`;
    const note = s.d ? 'ท่อนของฉัน' : `${m.kind} ${m.diff}`;
    // ท่อนที่ใส่ของเยอะจนยาวเกินคอลัมน์หมายเหตุ ยังต้องมีช่องว่างคั่นก่อน //
    return (body.length < 64 ? body.padEnd(64) : body + '  ')
      + `// ${String(i + 1).padStart(2)} · ${note}`;
  });
  return `    route: [\n${lines.join('\n')}\n    ],`;
}

// ── แถบบน ────────────────────────────────────────────
document.getElementById('docPick').onchange = (e) => {
  cur = Number(e.target.value);
  sel = null; sim = null; scrubAt = -1;
  refreshAll();
};

document.getElementById('newDoc').onclick = () => {
  pushUndo();
  docs.push(blankDoc('ท่อนใหม่ ' + (docs.length + 1)));
  cur = docs.length - 1;
  sel = null; sim = null;
  save();
  refreshAll();
};

document.getElementById('newBonus').onclick = () => {
  pushUndo();
  docs.push(bonusDoc('โบนัสฟ้า ' + (docs.filter((q) => q.bonus).length + 1)));
  cur = docs.length - 1;
  view.cam = 0;
  sel = null; sim = null;
  save();
  refreshAll();
};

// แบบโบนัสที่อยู่ในเกมแล้ว → ท่อนโบนัสที่แก้ต่อได้ (ปุ่มโผล่เฉพาะตอนมีแบบในเกม)
{
  const imp = document.getElementById('bonusImport');
  if (imp) {
    // ซ่อนด้วย style ตรง ๆ — หน้านี้ไม่มีกฎ .hidden กลาง (มีแต่ของกล่องโค้ด)
    imp.style.display = BONUS_LAYOUTS.length ? '' : 'none';
    imp.textContent = `นำแบบโบนัสในเกมมาแก้ (${BONUS_LAYOUTS.length} แบบ)`;
    imp.onclick = () => {
      pushUndo();
      for (const L of BONUS_LAYOUTS) docs.push(docFromBonusLayout(L));
      cur = docs.length - 1;
      view.cam = 0;
      sel = null; sim = null;
      save();
      refreshAll();
    };
  }
}

document.getElementById('dupDoc').onclick = () => {
  pushUndo();
  const copy = JSON.parse(JSON.stringify(doc()));
  copy.name = doc().name + ' (สำเนา)';
  // id ต้องไม่ซ้ำกับต้นฉบับ ไม่งั้นการเกาะจุดกดจะข้ามท่อนกันมั่ว
  const remap = new Map();
  for (const it of copy.items) { const n = uid(); remap.set(it.id, n); it.id = n; }
  for (const it of copy.items) {
    if (it.link) it.link.id = remap.get(it.link.id) || it.link.id;
    if (it.runTo) it.runTo = remap.get(it.runTo) || it.runTo;
  }
  docs.push(copy);
  cur = docs.length - 1;
  sel = null; sim = null;
  save();
  refreshAll();
};

document.getElementById('delDoc').onclick = () => {
  if (docs.length === 1) { docs[0] = blankDoc('ท่อนใหม่'); }
  else { pushUndo(); docs.splice(cur, 1); cur = Math.max(0, cur - 1); }
  sel = null; sim = null;
  save();
  refreshAll();
};

document.getElementById('docName').onchange = (e) => { mutate((d) => { d.name = e.target.value; }); refreshDocPick(); };
document.getElementById('docWidth').onchange = (e) => { mutate((d) => { d.width = Math.max(400, Number(e.target.value) || chunkW); }); };
document.getElementById('docKind').onchange = (e) => { mutate((d) => { d.kind = e.target.value; }); };
document.getElementById('docDiff').onchange = (e) => { mutate((d) => { d.diff = Math.max(1, Math.min(5, Number(e.target.value) || 3)); }); };
document.getElementById('docPartial').onchange = (e) => { mutate((d) => { d.partial = e.target.checked; }); };

const stagePick = document.getElementById('stagePick');
stagePick.innerHTML = STAGES.map((s, i) => `<option value="${i}">${s.name}</option>`).join('');
stagePick.value = String(view.stage);
stagePick.onchange = (e) => {
  view.stage = Number(e.target.value);
  // หน้าตาสิ่งกีดขวาง/พื้นเหยียบบนชิปเปลี่ยนตามด่าน — วาดตัวอย่างใหม่
  buildHere();
  requestAnimationFrame(paintKitThumbs);
  saveLast();
  if (view.mode !== 'stage') return;
  view.slot = 0;
  stageDirty();
  renderStageUI();
  gotoSlot(0);
};

const refPick = document.getElementById('refPick');
refPick.innerHTML = '<option value="-1">— ท่อนของฉัน —</option>' +
  PATTERNS.map((_, i) => `<option value="${i}">ท่อน ${i} · ${PATTERN_META[i].kind} ${PATTERN_META[i].diff}</option>`).join('') +
  GATE_LIST.map((g, i) => `<option value="${PATTERNS.length + i}">🚪 ${g.name}</option>`).join('');
refPick.onchange = (e) => {
  view.refIdx = Number(e.target.value);
  sel = null; sim = null; scrubAt = -1;
  document.getElementById('scrub').disabled = true;
  view.cam = -100;
  renderInspector();
};

document.getElementById('optArc').onchange = (e) => { view.arcs = e.target.checked; };
document.getElementById('optNext').onchange = (e) => { view.next = e.target.checked; };
document.getElementById('optGrid').onchange = (e) => { view.grid = e.target.checked; };
document.getElementById('optXray').onchange = (e) => { view.xray = e.target.checked; };

// ── ใช้ท่อนนี้เป็นทางเข้าด่าน ──
const docGate = document.getElementById('docGate');
docGate.innerHTML = '<option value="">— ท่อนปกติ (สุ่มในด่าน) —</option>' +
  GATE_LIST.map((g) => `<option value="${g.id}">🚪 ${g.name}</option>`).join('');
docGate.onchange = (e) => {
  const id = e.target.value;
  mutate((d) => {
    if (!id) { delete d.gate; return; }
    d.gate = id;
    // ความยาวทางเข้าคำนวณจากเกม (gates.js) แก้เองไม่ได้ — ตัวอาคารกับจังหวะสลับฉากผูกกับความยาวนี้
    d.width = GATES[id].layout.length;
    if (!d.items.length) d.items = gateStarter(id);
  });
  warmGateArt(GATES[id] || GATE_LIST[0]);
  view.cam = -100;
  refreshMeta();
};

document.getElementById('undoBtn').onclick = undo;
document.getElementById('redoBtn').onclick = redo;

document.getElementById('runCheck').onclick = runCheck;

const scrubEl = document.getElementById('scrub');
scrubEl.oninput = () => {
  if (!sim) return;
  playing = false;
  scrubAt = Number(scrubEl.value);
  updateScrubTxt();
  centerOn(sim.frames[scrubAt].cx);
};

document.getElementById('playBtn').onclick = () => {
  if (!sim) runCheck();
  playing = !playing;
  if (playing) step();
};

function step() {
  if (!playing || !sim) return;
  scrubAt++;
  if (scrubAt >= sim.frames.length) { scrubAt = 0; }
  scrubEl.value = String(scrubAt);
  updateScrubTxt();
  centerOn(sim.frames[scrubAt].cx);
  setTimeout(step, 1000 / 60);
}

// ── ไฟล์ ─────────────────────────────────────────────
document.getElementById('dlJson').onclick = () => {
  const st = stage();
  const whole = view.mode === 'stage';
  const data = whole
    ? { stage: st.id, name: st.name, route: routeOf(st), docs: ownDocsOf(routeOf(st)), ...(pinsOf(st) ? { pins: pinsOf(st) } : {}) }
    : doc();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (whole ? `ลำดับท่อน-${st.id}` : (doc().name || 'chunk')).replace(/[\\/:*?"<>|]/g, '_') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

document.getElementById('upJson').onclick = () => document.getElementById('fileIn').click();
document.getElementById('fileIn').onchange = (e) => {
  const f = e.target.files[0];
  if (!f) return;
  f.text().then((txt) => {
    try {
      const d = JSON.parse(txt);
      // ไฟล์ลำดับท่อนทั้งด่าน — คนละรูปแบบกับไฟล์ท่อนเดียว แยกที่ชื่อฟิลด์
      if (d && Array.isArray(d.route)) {
        // ไฟล์ทั้งด่านมีหน้าตาเดียวกับเทมเพลต ใช้ทางเดียวกันได้เลย
        pushUndo();
        applyTpl(d);
        return;
      }
      if (!d || !Array.isArray(d.items)) throw new Error('รูปแบบไม่ถูก');
      // id ในไฟล์อาจชนกับที่มีอยู่ ออกเลขใหม่ให้ทั้งชุด
      const remap = new Map();
      for (const it of d.items) { const n = uid(); remap.set(it.id, n); it.id = n; }
      for (const it of d.items) {
        if (it.link) it.link.id = remap.get(it.link.id) || it.link.id;
        if (it.runTo) it.runTo = remap.get(it.runTo) || it.runTo;
      }
      pushUndo();
      docs.push(d);
      cur = docs.length - 1;
      sel = null; sim = null;
      save();
      refreshAll();
    } catch (err) {
      alert('เปิดไฟล์ไม่ได้: ' + err.message);
    }
  });
  e.target.value = '';
};



// ─────────────────────────────────────────────────────────────
// รายการของทุกชิ้นในท่อน — ทางเลือกที่ "กดพลาดไม่ได้"
//
// ── ทำไมต้องมี ──
// การคลิกในสนามต้องเดาว่าของชิ้นไหนอยู่บนสุด ณ จุดนั้น ซึ่งพลาดได้เสมอเมื่อของซ้อนกัน
// (ผู้ใช้เจอจริงกับลายที่วาดเอง: คลิกเท่าไรก็ไปโดนแถวปลาที่ทับอยู่ ลบไม่ได้สักที)
// รายการนี้อ้างถึงของ "ตามตัวตน" ไม่ใช่ตามตำแหน่งบนจอ จึงเลือกผิดไม่ได้เลย
// ─────────────────────────────────────────────────────────────
const itemListEl = document.getElementById('itemList');

/** ชื่อสั้น ๆ ของชิ้นหนึ่ง พร้อมข้อมูลที่ช่วยแยกแยะเมื่อมีของชนิดเดียวกันหลายชิ้น */
function itemLabel(d, it) {
  // ชิปที่หน้าตาเม็ดตรงกันก่อน (แถวเยลลี่จิ๋ว / คริสตัลดาวเดี่ยว / แถวกุ้งทอง) ไม่งั้นทุกแถวที่โรยของ
  // จะได้ชื่อ "แถวพื้น" เหมือนกันหมด เพราะชิปแถวพื้นมาก่อนในรายการและไม่ระบุหน้าตาเม็ด
  // พื้นเหยียบต้องจับคู่ทั้งหน้าตา (art) และหลุมข้างใต้ด้วย ไม่งั้นทุกแบบขึ้นว่า "เนิน" / "พื้นลอย" เหมือนกันหมด
  const kit = (it.top && KIT.find((k) => k.t === it.t && k.top === it.top))
    || KIT.find((k) => k.t === it.t && (k.rows === undefined || k.rows === it.rows)
    && (k.kind === undefined || k.kind === it.kind)
    && (!PLAT_T.has(it.t) || ((k.art || null) === (it.art || null) && Boolean(k.under) === Boolean(it.under))));
  let name = kit ? kit.label : it.t;
  if (it.t === 'fishDots') name = `ลายวาดเอง ${(it.pts || []).length} เม็ด`;
  else if (it.t === 'jump') name = 'จุดกด';
  else if (FOOD_T.has(it.t) && it.n) name += ` ×${it.n}`;
  return name;
}

/**
 * ของที่หลุดออกนอกท่อนของตัวเอง — ค้นทั้งด่าน ไม่ใช่แค่ท่อนที่เปิดอยู่
 *
 * ของพวกนี้ยังถูกวาดบนจอ (ตามพิกัดของมัน) แต่ไปโผล่คร่อมท่อนอื่น
 * จึงหาไม่เจอในรายการของท่อนที่เห็น และคลิกในสนามก็ไม่โดนเพราะคนละเอกสารกัน
 * ต้องมีทางเก็บกวาดจากที่เดียว ไม่งั้นมันค้างอยู่ตลอดไปโดยลบไม่ได้
 */
function strayItems() {
  if (view.mode !== 'stage') return [];
  const route = routes[stage().id];
  if (!route) return [];
  const out = [];
  route.forEach((s, i) => {
    const dd = s.d && docById(s.d);
    if (!dd) return;
    for (const it of dd.items) {
      const x = Math.round(xOf(dd, it));
      if (x < -20 || x > dd.width + 20) out.push({ slot: i, doc: dd, it, x });
    }
  });
  return out;
}

function renderItemList() {
  if (!itemListEl) return;

  // ── ของที่หลุดไปอยู่ในท่อนอื่น ต้องเห็นเสมอ ──
  // แม้ท่อนที่เปิดอยู่จะยังแก้ไม่ได้ ของพวกนี้ก็ยังวาดทับมันอยู่ดี
  // ถ้าไม่โชว์ตรงนี้จะไม่มีที่ไหนให้เก็บกวาดมันได้เลย
  const mine = view.mode === 'stage' && slotDoc() ? slotDoc().id : (locked() ? null : doc().id);
  const stray = strayItems().filter((q) => q.doc.id !== mine);
  const strayHtml = stray.length
    ? '<p class="tip warnrow">⚠ ของที่หลุดไปอยู่ในท่อนอื่น — มันจะไปวาดทับท่อนที่ไม่ใช่ของมัน</p>'
      + stray.map((q) => `<div class="irow stray" data-stray="${q.doc.id}|${q.it.id}|${q.slot}">`
        + `<span class="nm">${esc(itemLabel(q.doc, q.it))}</span>`
        + `<span class="xx out">ท่อน ${q.slot + 1} · x=${q.x}</span>`
        + `<button type="button" class="del" data-delstray="${q.doc.id}|${q.it.id}" title="ลบชิ้นนี้">✕</button></div>`).join('')
    : '';

  if (locked()) {
    itemListEl.innerHTML = '<p class="tip">ท่อนนี้ยังแก้ไม่ได้ — กด “แก้ท่อนนี้ให้เป็นของฉัน” ก่อน</p>' + strayHtml;
    return;
  }

  // ── แผงเลเยอร์ (แบบ Canva) ──
  // เรียงตามชั้นที่วาดจริงบนสนาม บนสุด = อยู่หน้าสุด แต่ละชั้นเรียงซ้ายไปขวาตามตำแหน่ง
  // แถวมีภาพย่อของชิ้นนั้นจริง · คลิก = เลือก + เลื่อนจอไปหา · Shift/Ctrl+คลิก = เลือกหลายชิ้น
  // ชี้เมาส์ที่แถว = ชิ้นนั้นมีกรอบเรืองบนสนาม (drawLayerHover)
  const d = doc();
  const picked = new Set(selIds(d));
  const rowsHtml = LAYER_GROUPS.map(([key, title]) => {
    const list = d.items.filter((it) => layerOf(it) === key)
      .sort((a2, b2) => xOf(d, a2) - xOf(d, b2));
    if (!list.length) return '';
    return `<p class="lhead">${title}<b>${list.length}</b></p>` + list.map((it) => {
      const x = Math.round(xOf(d, it));
      const out = x < -20 || x > d.width + 20;      // เตือนของที่หลุดออกนอกท่อน
      const url = layerThumb(it, d);
      const extra = (it.grp ? ' · 🔗 ' + esc(it.grpName || 'กลุ่ม') : '') + (it.link ? ' · เกาะจุดกด' : '');
      return `<div class="irow lrow${picked.has(it.id) ? ' on' : ''}${it.id === sel ? ' main' : ''}" data-id="${it.id}">`
        + `<span class="lthumb">${url ? `<img src="${url}" alt="">` : ''}</span>`
        + `<span class="lmeta"><span class="nm">${esc(itemLabel(d, it))}</span>`
        + `<span class="xx${out ? ' out' : ''}">x=${x}${extra}</span></span>`
        + `<button type="button" class="del" data-del="${it.id}" title="ลบชิ้นนี้">✕</button></div>`;
    }).join('');
  }).join('');

  itemListEl.innerHTML = (d.items.length ? rowsHtml : '<p class="tip">ยังไม่มีของในท่อนนี้</p>') + strayHtml;
  itemListEl.querySelector('.irow.main')?.scrollIntoView({ block: 'nearest' });
}

/** ชั้นบนสนาม เรียงจากหน้าสุดไปหลังสุด — ตรงกับลำดับวาดใน draw() */
const LAYER_GROUPS = [
  ['item', '⭐ ไอเท็มตัวช่วย'],
  ['food', '🐟 ของกิน'],
  ['sp', '⚡ ของพิเศษ'],
  ['obs', '🧱 สิ่งกีดขวาง / หลุม'],
  ['plat', '⛰ พื้นเหยียบ'],
  ['jump', '🎯 จุดกด'],
];
function layerOf(it) {
  if (it.t === 'jump') return 'jump';
  if (it.group === 'item') return 'item';
  if (it.group === 'sp') return 'sp';
  if (it.group === 'plat' || PLAT_T.has(it.t)) return 'plat';
  if (it.group === 'obs') return 'obs';
  return 'food';
}

/** ชิ้นที่เมาส์ชี้อยู่ในแผงเลเยอร์ — วาดกรอบเรืองบนสนามให้รู้ว่าแถวนั้นคือชิ้นไหน */
let layerHover = null;
function drawLayerHover() {
  if (!layerHover || locked()) return;
  const d = doc();
  const it = byId(d, layerHover);
  if (!it) return;
  const b = itemBox(d, it);
  const cam = docCam();
  ctx.save();
  ctx.fillStyle = 'rgba(127,227,218,.14)';
  ctx.fillRect(b.x - cam - 6, b.y - 6, b.w + 12, b.h + 12);
  ctx.strokeStyle = '#7FE3DA';
  ctx.lineWidth = 2;
  ctx.setLineDash([]);
  ctx.strokeRect(b.x - cam - 6, b.y - 6, b.w + 12, b.h + 12);
  ctx.restore();
}
itemListEl.addEventListener('mouseover', (e) => {
  const row = e.target.closest('.irow[data-id]');
  layerHover = row ? row.dataset.id : null;
});
itemListEl.addEventListener('mouseleave', () => { layerHover = null; });

itemListEl.onclick = (e) => {
  const ds = e.target.closest('[data-delstray]');
  if (ds) {
    const [docId, itemId] = ds.dataset.delstray.split('|');
    const dd = docById(docId);
    if (dd) {
      pushUndo();
      dd.items = dd.items.filter((q) => q.id !== itemId);
      dirty();
      renderItemList();
    }
    return;
  }
  const goStray = e.target.closest('[data-stray]');
  if (goStray) {
    // พาไปที่ท่อนเจ้าของ แล้วเลือกชิ้นนั้นให้ จะได้แก้ต่อได้ตามปกติ
    const [, itemId, slot] = goStray.dataset.stray.split('|');
    pickSlot(Number(slot));
    sel = itemId;
    const dd = doc();
    const it = byId(dd, itemId);
    if (it) { const b = itemBox(dd, it); centerOn(editOff() + b.x + b.w / 2); }
    renderInspector();
    renderItemList();
    return;
  }
  const del = e.target.closest('[data-del]');
  if (del) {
    delItem(del.dataset.del);
    renderItemList();
    return;
  }
  const row = e.target.closest('.irow');
  if (!row) return;
  const d = doc();
  const it = byId(d, row.dataset.id);
  if (!it) return;
  // Shift/Ctrl+คลิก = เพิ่ม/เอาออกจากชุดที่เลือก (ท่าเดียวกับบนสนาม)
  if (e.shiftKey || e.ctrlKey || e.metaKey) {
    toggleSel(d, it);
    renderInspector();
    renderItemList();
    return;
  }
  multi.clear();
  sel = it.id;
  // เลื่อนจอไปหาของชิ้นนั้น จะได้เห็นว่ากำลังเลือกอะไรอยู่
  const b = itemBox(d, it);
  centerOn(editOff() + b.x + b.w / 2);
  renderInspector();
  renderItemList();
};

// ─────────────────────────────────────────────────────────────
// วาดลายของกิน — วาดรูปหรือพิมพ์ข้อความ แล้วแปลงเป็นเม็ดอาหารทั้งลาย
//
// ── ทำไมไม่ใช้ฟอนต์แบบจุด (bitmap font) ที่เขียนเอง ──
// เกมนี้เป็นภาษาไทย ซึ่งมีสระบน สระล่าง วรรณยุกต์ซ้อนกันได้สามชั้น
// ฟอนต์จุดที่เขียนเองจะรองรับไม่ครบ และต้องมาไล่เพิ่มทีละตัวตลอดไป
// วิธีที่ใช้คือให้เบราว์เซอร์วาดข้อความด้วยฟอนต์จริงลงผ้าใบซ่อน แล้วค่อย "สุ่มจุด"
// จากพิกเซลที่ทึบ — ได้ทั้งไทย อังกฤษ ตัวเลข อิโมจิ โดยไม่ต้องรู้จักตัวอักษรเลยสักตัว
// การวาดเองก็ใช้ทางเดียวกัน ต่างกันแค่ใครเป็นคนทำให้พิกเซลทึบ
//
// ── กติกาที่ยังต้องรักษา ──
// เม็ดทุกเม็ดต้องเก็บได้จริง ลายจึงถูกจำกัดความสูงไม่ให้เกินเพดานกระโดดสองชั้น
// และมีเส้นบอกเพดานทั้งสองแบบให้เห็นในกล่องนี้ตั้งแต่ตอนวาด ไม่ต้องรอไปตรวจทีหลัง
// ─────────────────────────────────────────────────────────────
const artModal = document.getElementById('artModal');
const artPad = document.getElementById('artPad');
const artCtx = artPad.getContext('2d', { willReadFrequently: true });
const PAD_W = artPad.width;
const PAD_H = artPad.height;

/** เพดานที่เอื้อมถึงจริง วัดจากส่วนโค้งกระโดดของเกม ไม่ได้ตั้งเลขเอง */
const ART_CEIL = REACH_DBL;

const art = {
  mode: 'text',
  strokes: [],          // [[x,y], ...] ต่อหนึ่งเส้น
  drawing: null,
  pts: [],              // ผลลัพธ์ [[dx,dy], ...]
  w: 0,
  gap: 26,              // ระยะห่างที่เม็ดชุดปัจจุบันวางอยู่บนตาราง
  paint: null,          // ระหว่างลากในโหมดแก้เม็ด: 'on' = เติม, 'off' = ลบ
  editId: null,         // แก้ลายเดิมอยู่ = id ของชิ้นนั้น · null = สร้างใหม่
};

/** จุดบนจอของเม็ดที่ช่อง (c, r) — ใช้ร่วมกันทั้งตอนวาดพรีวิวและตอนคลิกแก้ */
const ART_X0 = 12;
function artBaseY() { return PAD_H - 24; }
function artMaxRow(gap) { return Math.floor(ART_CEIL / gap); }

/** ช่องบนตารางที่ตรงกับจุดบนผ้าใบ — คืน null ถ้าอยู่นอกเขตที่วางได้ */
function artCellAt(px, py, gap) {
  const c = Math.round((px - ART_X0) / gap);
  const r = Math.round((artBaseY() - py) / gap);
  if (c < 0 || r < 0 || r > artMaxRow(gap)) return null;
  return [c * gap, r * gap];
}

function artNum(id, dflt) {
  const v = Number(document.getElementById(id).value);
  return Number.isFinite(v) ? v : dflt;
}

/** วาดสิ่งที่ผู้ใช้ป้อนลงผ้าใบ (ทึบ = มีเม็ด) แล้วคืนช่วงที่ใช้จริง */
function artPaintSource(g) {
  g.clearRect(0, 0, PAD_W, PAD_H);
  g.fillStyle = '#FFFFFF';
  if (art.mode === 'text') return;   // ตัวอักษรคิดจุดเองใน artTextDots ไม่ผ่านผ้าใบนี้
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#FFFFFF';
  g.lineWidth = Math.max(10, artNum('artGap', 28) * 0.7);
  for (const s of art.strokes) {
    if (s.length < 2) {
      g.beginPath();
      g.arc(s[0][0], s[0][1], g.lineWidth / 2, 0, Math.PI * 2);
      g.fill();
      continue;
    }
    g.beginPath();
    g.moveTo(s[0][0], s[0][1]);
    for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1]);
    g.stroke();
  }
}

/**
 * แปลงลายบนผ้าใบเป็นจุดวางเม็ด
 *
 * ── ทำไมต้องวัด "พื้นที่ทึบทั้งช่อง" ไม่ใช่จิ้มทีละพิกเซล ──
 * ของเดิมเช็กพิกเซลเดียวตรงกลางช่อง ซึ่งพลาดง่ายมากกับเส้นบาง ๆ อย่างตัวอักษร
 * วัดจริงแล้ว "แมว" ได้ 7 เม็ด และพอเปลี่ยนระยะห่างเป็น 40 ได้ศูนย์เม็ด
 * เพราะแถวที่สุ่มดันไปตกในช่องว่างระหว่างเส้นพอดี
 * ตอนนี้นับพิกเซลทึบทั้งช่องแล้วดูสัดส่วน ช่องไหนมีหมึกพอก็ลงเม็ด — ไม่มีจุดบอดอีก
 *
 * ── ทำไมต้องปูตารางจาก "กรอบของหมึก" ──
 * ปูจากขอบผ้าใบจะได้แถวบน/ล่างที่ไม่ตรงกับตัวอักษร ลายเลยดูเบี้ยว
 * ปูจากกรอบหมึกแทน แถวล่างสุดจึงอยู่ที่ dy = 0 พอดีเสมอ (ลายนั่งบนเส้นวิ่ง)
 * และแถวบนสุดอยู่ที่ยอดลายพอดี
 *
 * ── ย่อให้พอดีเพดานเอง ──
 * ลายที่สูงเกินเพดานกระโดดสองชั้นจะเก็บไม่ได้ทั้งแถวบน แทนที่จะตัดหัวทิ้ง
 * ให้ย่อทั้งลายตามสัดส่วนลงมา ตัวอักษรจึงยังครบตัว แค่เตี้ยลง
 */
/**
 * ตัวอักษร → จุด
 *
 * ── ทำไมไม่ย่อฟอนต์ใหญ่ลงมา ──
 * เพดานกระโดดกับระยะห่างเม็ดจำกัดให้ลายสูงได้แค่ 5-7 แถว
 * ย่อฟอนต์ 220px ลงเหลือ 6 แถวยังไงก็เบลอ ตัวอักษรติดกันเป็นก้อน (ลองแล้วทั้งถมทึบและลายเส้น)
 *
 * วิธีที่ได้ผลคือเรนเดอร์ตัวอักษรที่ "ขนาดเท่าจำนวนแถว" ตั้งแต่แรก — ฟอนต์ 6px
 * แล้วอ่านทีละพิกเซล หนึ่งพิกเซลคือหนึ่งเม็ด ได้หน้าตาแบบป้ายไฟ LED ซึ่งอ่านออกจริง
 * (ตัวเรนเดอร์ของเบราว์เซอร์จัดการ hinting ให้เองที่ขนาดเล็ก ดีกว่าที่เราย่อเอง)
 *
 * ── ข้อจำกัดที่ต้องยอมรับ ──
 * 6 แถวพอสำหรับตัวพิมพ์ใหญ่อังกฤษกับตัวเลข แต่ภาษาไทยที่มีสระบน-ล่างจะอ่านไม่ออก
 * เป็นข้อจำกัดของ "จำนวนเม็ดที่เอื้อมถึง" ไม่ใช่ของโค้ด
 */
function artTextDots(gap, want) {
  const txt = document.getElementById('artText').value || '';
  if (!txt.trim()) return [];
  const rows = Math.max(3, Math.min(9, Math.floor(want / gap) + 1));

  // ── ค่าสองตัวนี้มาจากการทดลอง ไม่ได้เดา ──
  // ตัวหนา (700) + เกณฑ์ต่ำ (90) ทำให้ตัวอักษรกลายเป็นก้อนทึบติดกันหมด อ่านไม่ออกสักตัว
  // ตัวปกติ (400) + เกณฑ์สูง (160) ตัดขอบที่เบลอทิ้ง เหลือแต่แกนของเส้น ตัวอักษรจึงแยกออกจากกัน
  // และต้องเรนเดอร์ที่ฟอนต์ "ใหญ่กว่าจำนวนแถวราวครึ่งเท่า" แล้วค่อยได้ความสูงเท่าที่ต้องการ
  const WEIGHT = 400;
  const THRESHOLD = 160;

  const read = (fontPx) => {
    const cv = document.createElement('canvas');
    let g = cv.getContext('2d', { willReadFrequently: true });
    const font = `${WEIGHT} ${fontPx}px 'IBM Plex Sans Thai', system-ui, sans-serif`;
    g.font = font;
    cv.width = Math.max(4, Math.ceil(g.measureText(txt).width) + 6);
    cv.height = fontPx * 2 + 6;
    g = cv.getContext('2d', { willReadFrequently: true });
    g.font = font;                     // ตั้งขนาดผ้าใบแล้วค่าเดิมถูกล้าง ต้องตั้งใหม่
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#FFFFFF';
    g.fillText(txt, 3, fontPx * 1.5);

    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    const on = [];
    let y0 = cv.height, y1 = -1, x0 = cv.width;
    for (let y = 0; y < cv.height; y++) {
      for (let x = 0; x < cv.width; x++) {
        if (d[(y * cv.width + x) * 4 + 3] > THRESHOLD) {
          on.push([x, y]);
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          if (x < x0) x0 = x;
        }
      }
    }
    return { on, y1, x0, h: y1 < 0 ? 0 : (y1 - y0 + 1) };
  };

  // ไล่ขนาดฟอนต์ลงมาจนกว่าจะได้จำนวนแถวที่ไม่เกินเพดาน — ได้รายละเอียดมากที่สุดเท่าที่ใส่ได้
  let best = null;
  for (let fp = Math.round(rows * 1.7); fp >= 5; fp--) {
    const r = read(fp);
    if (!r.on.length) continue;
    best = r;
    if (r.h <= rows) break;
  }
  if (!best || !best.on.length) return [];
  return best.on.map(([x, y]) => [(x - best.x0) * gap, (best.y1 - y) * gap]);
}

function artSample() {
  const gap = Math.min(60, Math.max(20, artNum('artGap', 28)));

  // ── โหมดแก้เม็ดเอง ──
  // ไม่สร้างลายใหม่ ใช้เม็ดชุดที่มีอยู่ตรง ๆ เพราะคนกำลังแก้มันอยู่
  // ถ้าเปลี่ยนระยะห่าง ให้ย้ายเม็ดทั้งชุดไปลงตารางใหม่ ไม่งั้นเม็ดจะหลุดออกนอกช่อง
  if (art.mode === 'edit') {
    if (gap !== art.gap && art.gap > 0) {
      const seen = new Set();
      const moved = [];
      for (const [dx, dy] of art.pts) {
        const k = `${Math.round(dx / art.gap)},${Math.round(dy / art.gap)}`;
        if (seen.has(k)) continue;
        seen.add(k);
        moved.push([Math.round(dx / art.gap) * gap, Math.round(dy / art.gap) * gap]);
      }
      art.pts = moved.filter(([, dy]) => dy <= ART_CEIL);
    }
    art.gap = gap;
    art.w = art.pts.length ? Math.max(...art.pts.map((p) => p[0])) : 0;
    return;
  }
  art.gap = gap;
  const wantH = Math.min(ART_CEIL, Math.max(gap, artNum('artH', 150)));
  if (art.mode === 'text') {
    const pts = artTextDots(gap, wantH);
    art.pts = pts;
    art.w = pts.length ? Math.max(...pts.map((p) => p[0])) : 0;
    return;
  }

  const src = document.createElement('canvas');
  src.width = PAD_W;
  src.height = PAD_H;
  const sg = src.getContext('2d', { willReadFrequently: true });
  artPaintSource(sg);
  const d = sg.getImageData(0, 0, PAD_W, PAD_H).data;
  const A_AT = (x, y) => d[(y * PAD_W + x) * 4 + 3];

  // 1) กรอบของหมึก
  let x0 = PAD_W, x1 = -1, y0 = PAD_H, y1 = -1;
  for (let y = 0; y < PAD_H; y++) {
    for (let x = 0; x < PAD_W; x++) {
      if (A_AT(x, y) > 128) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) { art.pts = []; art.w = 0; return; }

  // 2) ย่อถ้าสูงเกินเพดาน — เก็บสัดส่วนไว้ ลายจึงไม่เบี้ยว
  const inkH = y1 - y0;
  const k = inkH > 0 ? wantH / inkH : 1;
  const cell = gap / k;                       // ขนาดช่องในพิกัดของผ้าใบต้นฉบับ

  const cols = Math.max(1, Math.round((x1 - x0) / cell) + 1);
  const rows = Math.max(1, Math.round(inkH / cell) + 1);

  // 3) ช่องไหนมีหมึกเกิน 28% ของพื้นที่ ถือว่ามีเม็ด
  const out = [];
  const half = cell / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x0 + c * cell;
      const cy = y1 - r * cell;
      let hit = 0, seen = 0;
      const ax = Math.max(0, Math.round(cx - half));
      const bx = Math.min(PAD_W - 1, Math.round(cx + half));
      const ay = Math.max(0, Math.round(cy - half));
      const by = Math.min(PAD_H - 1, Math.round(cy + half));
      for (let y = ay; y <= by; y += 2) {
        for (let x = ax; x <= bx; x += 2) { seen++; if (A_AT(x, y) > 128) hit++; }
      }
      if (seen && hit / seen > 0.3) out.push([c * gap, r * gap]);
    }
  }

  art.pts = out;
  art.w = out.length ? Math.max(...out.map((p) => p[0])) : 0;
}

/** ภาพตัวอย่าง: โชว์เม็ดจริง ๆ พร้อมเส้นเพดานกระโดด จะได้รู้ตั้งแต่ตอนวาดว่าเอื้อมถึงไหม */
function artDraw() {
  artSample();
  const g = artCtx;
  g.clearRect(0, 0, PAD_W, PAD_H);
  g.fillStyle = '#16121C';
  g.fillRect(0, 0, PAD_W, PAD_H);

  const base = PAD_H - 24;                      // เส้นวิ่ง
  const line = (dy, col, text) => {
    const y = base - dy;
    g.strokeStyle = col;
    g.setLineDash([5, 4]);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(PAD_W, y + 0.5);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = col;
    g.font = '10px system-ui';
    g.fillText(text, 6, y - 3);
  };
  line(0, 'rgba(255,255,255,.35)', 'เส้นวิ่ง');
  line(REACH_HOP, 'rgba(127,227,218,.55)', 'เพดานกระโดดเดี่ยว');
  line(REACH_DBL, 'rgba(196,164,255,.55)', 'เพดานกระโดดสองชั้น');

  // ตารางช่องวางเม็ด — มีเฉพาะตอนแก้เม็ดเอง จะได้รู้ว่าคลิกตรงไหนเม็ดจะไปลงช่องไหน
  if (art.mode === 'edit') {
    const gap = art.gap;
    g.strokeStyle = 'rgba(255,255,255,.07)';
    g.lineWidth = 1;
    const maxR = artMaxRow(gap);
    for (let c = 0; ART_X0 + c * gap < PAD_W; c++) {
      const x = ART_X0 + c * gap;
      g.beginPath();
      g.moveTo(x + 0.5, base - maxR * gap);
      g.lineTo(x + 0.5, base);
      g.stroke();
    }
    for (let r = 0; r <= maxR; r++) {
      const y = base - r * gap;
      g.beginPath();
      g.moveTo(ART_X0, y + 0.5);
      g.lineTo(PAD_W, y + 0.5);
      g.stroke();
    }
  }

  // ลายที่วาดไว้ (จาง ๆ) ให้เห็นว่าเม็ดเกาะตามอะไร
  if (art.mode === 'draw') {
    g.save();
    g.globalAlpha = 0.16;
    artPaintSource(g);
    g.restore();
  }

  for (const [dx, dy] of art.pts) {
    g.fillStyle = dy > REACH_DBL ? '#FF7A7A' : '#7FE3DA';
    g.beginPath();
    g.arc(ART_X0 + dx, base - dy, LEVEL.fishR * 0.8, 0, Math.PI * 2);
    g.fill();
  }

  const info = document.getElementById('artInfo');
  const hint = art.mode === 'edit' ? ' — คลิกช่องว่างเพื่อเติมเม็ด คลิกเม็ดเพื่อลบ ลากค้างได้' : '';
  info.textContent = art.pts.length
    ? `${art.pts.length} เม็ด · กว้าง ${art.w}px · สูง ${Math.max(...art.pts.map((p) => p[1]))}px`
      + ` (เพดานที่เอื้อมถึง ${ART_CEIL}px)${hint}`
    : (art.mode === 'edit'
      ? 'ตารางว่าง — คลิกในตารางเพื่อวางเม็ดเอง'
      : 'ยังไม่มีลาย — พิมพ์ข้อความ หรือสลับไปโหมด “วาดเอง” แล้วลากในกรอบ');
}

function artSyncMode() {
  document.body.classList.toggle('art-draw', art.mode === 'draw');
  document.body.classList.toggle('art-edit', art.mode === 'edit');
  for (const b of document.querySelectorAll('#artMode .mode')) b.classList.toggle('on', b.dataset.m === art.mode);
  document.getElementById('artPlace').textContent = art.editId ? 'บันทึกลาย' : 'วางลงท่อน';
  artDraw();
}

document.getElementById('openArt').onclick = () => {
  if (locked()) return;
  art.editId = null;
  artModal.classList.remove('hidden');
  artSyncMode();
};

/** เปิดกล่องมาแก้ลายที่วางไว้แล้ว — เข้าโหมดแก้เม็ดพร้อมเม็ดชุดเดิม */
function artEditItem(id) {
  const it = byId(doc(), id);
  if (!it || it.t !== 'fishDots') return;
  art.editId = id;
  art.pts = (it.pts || []).map((p) => p.slice());
  // เดาระยะห่างจากเม็ดจริง — ผู้ใช้อาจเคยตั้งไว้คนละค่ากับช่องในกล่องตอนนี้
  const xs = [...new Set(art.pts.map((p) => p[0]))].sort((a, b) => a - b);
  let g = 0;
  for (let i = 1; i < xs.length; i++) { const d2 = xs[i] - xs[i - 1]; if (d2 > 0 && (!g || d2 < g)) g = d2; }
  art.gap = g || artNum('artGap', 26);
  document.getElementById('artGap').value = art.gap;
  art.mode = 'edit';
  artModal.classList.remove('hidden');
  artSyncMode();
}
document.getElementById('closeArt').onclick = () => artModal.classList.add('hidden');
artModal.onclick = (e) => { if (e.target === artModal) artModal.classList.add('hidden'); };

document.getElementById('artMode').onclick = (e) => {
  const b = e.target.closest('.mode');
  if (!b) return;
  art.mode = b.dataset.m;
  artSyncMode();
};

for (const id of ['artText', 'artH', 'artGap']) {
  document.getElementById(id).oninput = artDraw;
}

document.getElementById('artClear').onclick = () => { art.strokes = []; artDraw(); };
document.getElementById('artWipe').onclick = () => { art.pts = []; artDraw(); };

// ── วาดด้วยเมาส์/นิ้วในกรอบ ──
const artAt = (ev) => {
  const r = artPad.getBoundingClientRect();
  return [(ev.clientX - r.left) * (PAD_W / r.width), (ev.clientY - r.top) * (PAD_H / r.height)];
};
artPad.addEventListener('pointerdown', (ev) => {
  if (art.mode === 'edit') {
    artPad.setPointerCapture(ev.pointerId);
    const cell = artCellAt(...artAt(ev), art.gap);
    if (!cell) return;
    // ช่องแรกที่จิ้มเป็นตัวตัดสินว่าการลากครั้งนี้คือ "เติม" หรือ "ลบ"
    // (แบบเดียวกับโปรแกรมวาดจุดทั่วไป ลากทีเดียวได้ทั้งแถวโดยไม่สลับไปมา)
    art.paint = artHasDot(cell) ? 'off' : 'on';
    artApplyDot(cell);
    return;
  }
  if (art.mode !== 'draw') return;
  artPad.setPointerCapture(ev.pointerId);
  if (document.getElementById('artErase').checked) {
    // ยางลบ: ทิ้งเส้นที่ลากผ่าน ง่ายกว่าและเดาง่ายกว่าการลบทีละพิกเซล
    art.drawing = 'erase';
    artErasePt(artAt(ev));
    return;
  }
  art.drawing = [artAt(ev)];
  art.strokes.push(art.drawing);
  artDraw();
});
artPad.addEventListener('pointermove', (ev) => {
  if (art.paint) {
    const cell = artCellAt(...artAt(ev), art.gap);
    if (cell) artApplyDot(cell);
    return;
  }
  if (!art.drawing) return;
  if (art.drawing === 'erase') { artErasePt(artAt(ev)); return; }
  art.drawing.push(artAt(ev));
  artDraw();
});
const artUp = () => { art.drawing = null; art.paint = null; };

function artHasDot([dx, dy]) {
  return art.pts.some((p) => p[0] === dx && p[1] === dy);
}

function artApplyDot(cell) {
  const has = artHasDot(cell);
  if (art.paint === 'on' && !has) art.pts.push(cell);
  else if (art.paint === 'off' && has) art.pts = art.pts.filter((p) => !(p[0] === cell[0] && p[1] === cell[1]));
  else return;
  artDraw();
}
artPad.addEventListener('pointerup', artUp);
artPad.addEventListener('pointercancel', artUp);

function artErasePt(p) {
  const r = Math.max(14, artNum('artGap', 28) * 0.7);
  const before = art.strokes.length;
  art.strokes = art.strokes.filter((s) => !s.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < r));
  if (art.strokes.length !== before) artDraw();
}

document.getElementById('artPlace').onclick = () => {
  if (!art.pts.length) { artFlash('ยังไม่มีลายให้วาง'); return; }
  if (!art.editId) aimAt(view.cam + W / 2);
  if (locked()) { artFlash('ท่อนนี้แก้ไม่ได้'); return; }

  // กำลังแก้ลายเดิม — เขียนทับเม็ดชุดเดิมของชิ้นนั้น ไม่สร้างชิ้นใหม่
  if (art.editId) {
    const id = art.editId;
    mutate((dd) => {
      const q = byId(dd, id);
      if (q) q.pts = art.pts.map((p) => p.slice());
    });
    renderInspector();
    updateCount();
    artFlash(`บันทึกแล้ว ${art.pts.length} เม็ด`);
    return;
  }

  const it = {
    id: uid(),
    t: 'fishDots',
    group: 'free',
    x: Math.round(docCam() + W / 2 - art.w / 2),
    pts: art.pts.map((p) => p.slice()),
  };
  mutate((d) => { d.items.push(it); });
  sel = it.id;
  renderInspector();
  updateCount();
  artFlash(`วางแล้ว ${art.pts.length} เม็ด`);
};

function artFlash(msg) {
  const el = document.getElementById('artMsg');
  el.textContent = msg;
  setTimeout(() => { el.textContent = ''; }, 1800);
}

// ── กล่องโค้ด ────────────────────────────────────────
const modal = document.getElementById('codeModal');

document.getElementById('showCode').onclick = () => {
  // โหมดทั้งด่าน: ส่งออกเป็นลำดับท่อนของฉาก ไม่ใช่ตัวท่อน
  if (view.mode === 'stage') {
    const st = stage();
    const route = routeOf(st);
    const own = stageOwnCode(st);
    const head = own
      ? `// ① ต่อท้าย PATTERNS ใน src/level.js — เรียงตามนี้ ห้ามสลับ เพราะ route ข้างล่างอ้างเลขนี้\n` +
        `${own.code}\n\n` +
        `// ② ต่อท้าย PATTERN_META ใน src/level.js (ต้องยาวเท่ากับ PATTERNS เสมอ)\n${own.meta}\n\n` +
        `// ③ src/stages.js → ในฉาก “${st.name}” (id: '${st.id}')\n` +
        `//    ลบ pool: [...] กับ segments: ${st.segments || route.length} ทิ้งก่อน แล้ววาง route นี้แทน\n` +
        `//    (Level.routeFor อ่าน pool ก่อนเสมอ ถ้า pool ยังอยู่ route จะไม่ถูกใช้เลย)\n`
      : `// src/stages.js → ในฉาก “${st.name}” (id: '${st.id}')\n` +
        `//\n` +
        `// ① ลบ pool: [...] กับ segments: ${st.segments || route.length} ของฉากนี้ทิ้งก่อน\n` +
        `//    Level.routeFor อ่าน pool ก่อนเสมอ ถ้า pool ยังอยู่ ก้อนข้างล่างจะไม่ถูกใช้เลย\n` +
        `// ② วางก้อนนี้แทน — ลำดับท่อนจะตรงกับที่เห็นบนไทม์ไลน์ทุกครั้งที่เล่น ไม่สุ่มอีก\n`;

    document.getElementById('codeOut').value = head + stageRouteCode(st, own && own.at) + '\n';
    document.getElementById('codeHint').textContent =
      `ทั้งด่าน ${route.length} ท่อน · ยาวรวม ${Math.round(stageScene().width)}px` +
      (own ? ` · มีท่อนของฉัน ${own.names}` : '') +
      ' — ปุ่ม “คัดลอกเป็น JSON” ได้ก้อนที่ส่งให้เคลาด์แก้ต่อได้ทันที';
    modal.classList.remove('hidden');
    return;
  }

  if (isBonus()) {
    const d = doc();
    document.getElementById('codeOut').value = bonusCode(d);
    document.getElementById('codeHint').textContent =
      `ท่อนโบนัส — x นับจากจุดเริ่มบิน · บินผ่านได้ ${BONUS_LEN}px · ยังไม่มีแบบใน BONUS_LAYOUTS เกมใช้แนวคลื่นสามเลนแบบเดิม`;
    modal.classList.remove('hidden');
    return;
  }

  const out = toCode(doc());
  const gd = doc().gate && GATES[doc().gate];
  if (gd) {
    // ท่อนทางเข้าไม่ได้ต่อท้าย PATTERNS — แทนที่ chunk ของทางเข้านั้นใน gates.js ตรง ๆ
    const body = out.code.split('\n').slice(1).join('\n').replace(/^ {2}\(x\) =>/, '    chunk: (x) =>');
    document.getElementById('codeOut').value =
      `// ① src/gates.js → ใน GATES.${gd.id} แทนที่ทั้งก้อน chunk: (x) => { ... }, ด้วยก้อนนี้\n${body}\n\n` +
      `// ไม่ต้องแก้ PATTERN_META หรือ pool — ทางเข้าด่านไม่ถูกสุ่มปนกับท่อนปกติ`;
    document.getElementById('codeHint').textContent =
      `ท่อนนี้ใช้เป็น “${gd.name}” — ตำแหน่ง x นับจากจุดเริ่มทางเข้า ความยาวคงที่ ${gd.layout.length}px`;
    modal.classList.remove('hidden');
    return;
  }
  document.getElementById('codeOut').value =
    `// ① ต่อท้าย PATTERNS ใน src/level.js\n${out.code}\n\n` +
    `// ② ต่อท้าย PATTERN_META ใน src/level.js (ต้องยาวเท่ากับ PATTERNS เสมอ)\n${out.meta}\n\n` +
    `// ③ เติมเลข ${out.idx} ลงใน pool ของฉากที่อยากให้ท่อนนี้โผล่ (src/stages.js)`;
  document.getElementById('codeHint').textContent =
    `ท่อนนี้จะเป็นลำดับที่ ${out.idx} — ตัวเลขนี้คิดจากจำนวนท่อนที่มีอยู่ตอนนี้ ถ้าเพิ่มหลายท่อนรวดต้องไล่เลขเอง`;
  modal.classList.remove('hidden');
};

document.getElementById('closeCode').onclick = () => modal.classList.add('hidden');
modal.onclick = (e) => { if (e.target === modal) modal.classList.add('hidden'); };

document.getElementById('copyCode').onclick = () => {
  navigator.clipboard.writeText(document.getElementById('codeOut').value)
    .then(() => flash('คัดลอกแล้ว'));
};

document.getElementById('copyJson').onclick = () => {
  const st = stage();
  const data = view.mode === 'stage'
    ? { stage: st.id, name: st.name, route: routeOf(st), docs: ownDocsOf(routeOf(st)), ...(pinsOf(st) ? { pins: pinsOf(st) } : {}) }
    : doc();
  navigator.clipboard.writeText(JSON.stringify(data))
    .then(() => flash('คัดลอก JSON แล้ว'));
};

function flash(msg) {
  const el = document.getElementById('copyMsg');
  el.textContent = msg;
  setTimeout(() => { el.textContent = ''; }, 1600);
}

// ─────────────────────────────────────────────────────────────
// ช่องทางให้หน้าตาแบบง่ายของโหมดทั้งด่าน (easy.js) — ปุ่มอยู่ที่นั่น การแก้ข้อมูลอยู่ที่นี่
// ─────────────────────────────────────────────────────────────
/** ชิ้นที่ผูกกับจุดกดเดียวกัน (สิ่งกีดขวาง + โค้งของกิน + จุดกด) */
function clusterOf(d, it) {
  // ลายกระโดดสองชั้น = ลาย + สิ่งกีดขวางที่อยู่ใต้ลาย
  const under = (s, q) => (q.group === 'obs' || q.t === 'pit') && xOf(d, q) + itemW(q) / 2 > s.x && xOf(d, q) + itemW(q) / 2 < s.x + A.DBL_SPAN;
  const s = it.t === 'fishSky' ? it : d.items.find((q) => q.t === 'fishSky' && under(q, it));
  if (s) return d.items.filter((q) => q === s || under(s, q)).map((q) => q.id);
  const j = it.t === 'jump' ? it : it.link && byId(d, it.link.id);
  return j ? d.items.filter((q) => q === j || q.link?.id === j.id).map((q) => q.id) : [it.id];
}

/** โค้งเดี่ยวรับปลาได้จำกัดตามระยะห่าง — แถวอื่นไม่จำกัด */
function topN(it, n) { return it.group === 'arc' && it.gap ? Math.min(A.arcMax(it.gap), n) : n; }

/** ปลาทุกแถวในเอกสารห่างกันอย่างน้อย A.FISH_GAP (ช่วงที่แถวกินที่อยู่เท่าเดิม จำนวนตัวลดลงเอง) — คืนจำนวนแถวที่เปลี่ยน */
function respace(d) {
  const G = A.FISH_GAP, plats = build(d).plats, gone = new Set();
  let k = 0;
  // เม็ดเดี่ยวเรียงตามผิวเนิน (ท่อนที่แปลงมาก่อนมีแถวเกาะผิว) → แถวเดียวที่เกาะผิว
  for (const p of plats) {
    const on = d.items.filter((q) => q.t === 'fishRun' && q.n === 1 && !q.runTo && !q.grp && q.lane === 'custom' && q.x > p.x && q.x < p.x + p.w && Math.abs(A.RUN_Y - (q.rise || 0) - (highestTop(plats, q.x) - BODY.standH / 2)) < 2).sort((a, b) => a.x - b.x);
    if (on.length < 3) continue;
    const len = on[on.length - 1].x - on[0].x, n = Math.max(2, Math.floor(len / G + 0.3) + 1);
    if (len / (on.length - 1) >= G - 1) continue;
    const { rise, ...one } = on[0];
    on.forEach((q) => gone.add(q.id));
    d.items.push({ ...one, id: uid(), lane: 'surface', n, gap: G, x: Math.round(on[0].x + (len - (n - 1) * G) / 2) });
    k++;
  }
  d.items = d.items.filter((q) => !gone.has(q.id));
  for (const it of d.items.filter((q) => q.t === 'fishDouble' || q.t === 'arcHigh')) {
    Object.assign(it, { t: 'fishSky', group: 'free', x: Math.round(xOf(d, it)), kind: 'arch', n: SKY_SHAPES.arch.n, lead: 0, tail: 0 });
    delete it.link; delete it.rise;
    takeOver(d, it); k++;
  }
  for (const it of d.items) {
    if ((it.t === 'fishJump' || it.t === 'arcMid') && !(it.gap >= G)) { it.gap = G; it.n = it.t === 'arcMid' ? 3 : A.arcMax(); k++; }
    if (!['fishRun', 'fishWave', 'fishLow'].includes(it.t) || it.gap >= G) continue;
    if (it.runTo) { it.gap = G; k++; continue; }
    if (it.n < 2) { it.gap = G; continue; }
    const len = (it.n - 1) * it.gap, n = Math.max(2, Math.floor(len / G + (it.t === 'fishLow' ? 0.5 : 0.15)) + 1);
    // แถวใต้คาน/แถวที่ลอยอยู่ (บนแท่น) จัดกึ่งกลางที่เดิม แถวพื้นเริ่มที่ตัวแรกเหมือนเดิม
    if (it.t === 'fishLow' || it.rise) it.x = Math.round(it.x + (len - (n - 1) * G) / 2);
    if (it.t === 'fishWave') it.humps = Math.max(1, Math.min(it.humps, Math.round((n - 1) / 3)));
    it.n = n; it.gap = G; k++;
  }
  return k;
}

/** แก้ลำดับท่อนพร้อมหมุด แล้ววาดหน้าใหม่ */
function mutSlots(fn, go) {
  mutRoute((r, st) => { fn(r, st); savePins(); });
  save();
  clearSel();
  if (go !== undefined) pickSlot(Math.max(0, Math.min(go, routeOf(stage()).length - 1)));
  refreshAll();
}
function dropDocs(gone) {
  docs = docs.filter((d) => !gone(d));
  if (!docs.length) docs = [seedDoc()];
  cur = Math.max(0, Math.min(cur, docs.length - 1));
}
const pinsAt = (i) => pinList().filter(([, q]) => q.step === i).map(([k]) => k);
const shiftPins = (from, by) => { for (const [, q] of pinList()) if (q.step >= from) q.step += by; };
function emptyDoc(name) {
  const d = blankDoc(name);
  return Object.assign(d, { exact: true, blank: true, kind: 'safe', diff: 1, width: Math.round(chunkW) });
}

/** ลายกระโดดสองชั้นที่ปุ่ม "ลาย" จะแก้: ชิ้นที่เลือก หรือชิ้นเดียวในชุดที่เลือก (รวมโค้งแบบเก่า) */
const SKY_T = new Set(['fishSky', 'fishDouble', 'arcHigh']);
function skyOf(d) {
  const it = d && byId(d, sel);
  if (!it || SKY_T.has(it.t)) return it || null;
  const all = selIds(d).map((id) => byId(d, id)).filter((q) => SKY_T.has(q.t));
  return all.length === 1 ? all[0] : null;
}

export const ED = {
  onSay: null,            // ข้อความสั้น ๆ ถึงคนจัด
  get sky() { const it = view.mode === 'stage' ? skyOf(slotDoc()) : null; return it && { kind: it.kind, n: it.n, lead: it.lead || 0, tail: it.tail || 0, old: it.t !== 'fishSky' }; },
  SKY_SHAPES,
  /** เปลี่ยนลาย / จำนวนตัวก่อนกดกับตอนลง */
  setSky(p) {
    const id = skyOf(doc())?.id;
    if (!id) return;
    mutate((d) => {
      const it = byId(d, id), was = it.t !== 'fishSky';
      if (was) { Object.assign(it, { t: 'fishSky', group: 'free', x: Math.round(xOf(d, it)), kind: 'arch', lead: 0, tail: 0 }); delete it.link; delete it.rise; }
      if (p.kind && (was || p.kind !== it.kind)) { it.kind = p.kind; it.n = SKY_SHAPES[p.kind].n; }
      for (const k of ['lead', 'tail']) if (p[k] !== undefined) it[k] = Math.max(0, Math.min(12, Math.round(p[k])));
      if (was) takeOver(d, it);
    });
  },
  /** วางลายกระโดดสองชั้นคร่อมทุกจุดของด่านที่ยังไม่มีลาย สลับลายไปเรื่อย ๆ (ย้อนกลับก้าวเดียว) — คืนจำนวนจุด */
  tidySky() {
    if (!bareSpots().length) return 0;
    const back = view.slot, kinds = ['arch', 'steps', 'twin', 'trio', 'pairs'];
    let n = 0;
    pushUndo();
    for (const at of bareSpots().map((s) => s.at).sort((a, b) => a - b)) {
      const d = ownSlot(slotAt(at)), s = bareSpots().find((q) => Math.abs(q.at - at) < 1);
      if (!d || !s) continue;
      const it = P.sky(kinds[n % kinds.length], s.x, { lead: 2, tail: 2 });
      d.items.push(it);
      takeOver(d, it);
      n++;
      dirty();
    }
    ownSlot(back);
    clearSel(); renderStageUI(); refreshAll();
    return n;
  },
  /** ปลาทุกแถวในท่อนที่จัดเองของด่านนี้ห่างเท่าค่าตั้งต้น (ย้อนกลับก้าวเดียว) — คืนจำนวนแถวที่เปลี่ยน */
  tidyGaps() {
    const own = routeOf(stage()).map((s) => s.d && docById(s.d)).filter(Boolean), was = own.map((d) => JSON.stringify(d.items));
    if (!own.some((d) => respace(deep(d)))) return 0;
    pushUndo();
    let n = 0;
    own.forEach((d, i) => { if (JSON.stringify(d.items) === was[i]) n += respace(d); });
    dirty(); clearSel(); renderStageUI(); refreshAll();
    return n;
  },
  FISH_GAP: A.FISH_GAP,
  skyThumb(canvas, kind) { paintKitThumb(canvas, KIT.find((k) => k.t === 'fishSky' && k.kind === kind)); },
  onFrame: null,          // หลังวาดทุกเฟรม — วางปุ่มลอยให้ตรงชิ้น
  onChange: null,         // ข้อมูลเปลี่ยน
  get mode() { return view.mode; },
  get stage() { return stage(); },
  get canSave() { return !!mapStage(stage().id); },
  /** แมพตั้งต้นของด่านนี้ (ที่เกมใช้ตอนยังไม่มีแมพบันทึก) */
  baseMap() { const st = stage(), route = Level.routeFor(st) || []; return { route, docs: [], pins: defaultPins(st.id, route, route) }; },
  canReset: (i) => !docById(routeOf(stage())[i]?.d)?.blank,
  /** กล้องตอนเริ่ม "ลองเล่น": จุดโล่งใกล้ที่มองอยู่ · เห็นลานมินิเกมอยู่ = ถอยไปก่อนถึงลาน */
  tryFrom() {
    const sc = stageScene(), g = pinsOf()?.glade, gx = g ? pinX(g) : null;
    let x = view.cam + PLAYER_X;
    if (gx !== null && Math.abs(gx - x) < VIEW.W) x = gx - 580 + gladeOf(stage().id).from;
    const all = [...sc.obs, ...sc.pit, ...sc.plats, ...sc.fallers, ...sc.hazards];
    while (x > 0 && all.some((o) => o.x < x + 330 && o.x + o.w > x - 60)) x -= 30;
    return Math.max(0, Math.round(x)) - PLAYER_X;
  },
  get slot() { return view.slot; },
  get slots() { return stageScene().slots; },
  get width() { return stageScene().width; },
  get cam() { return view.cam; },
  get view() { return view; },
  get dragging() { return !!drag && drag.kind !== 'pan' && !drag.before; },
  slotAt, undo, redo,
  /** หมุดที่ต้องมีเสมอในท่อนนี้ (ดาว ไอเทม ลาน) — ปลาปักเป้ากับลูกสมุนลบไปพร้อมท่อนได้ */
  pinsAt: (i) => pinsAt(i).filter((k) => !FISH_PINS[k]),
  slotDoc: (i) => { const s = routeOf(stage())[i]; return s?.d ? docById(s.d) : null; },
  scrollTo(x) { view.cam = clampCam(x); },
  goSlot: pickSlot,

  /** ชิ้นที่เลือกอยู่: กรอบบนสนาม (หน่วยเกม) + ทำอะไรกับมันได้บ้าง */
  selection() {
    if (selPin && view.mode === 'stage') { const [a] = PIN_BOX[selPin.kind]; return { x: pinX(selPin.q) - view.cam - 34, w: 68, y: a - 26, n: 1, label: pinName(selPin.kind), pin: true }; }
    const d = view.mode === 'stage' && sel && slotDoc();
    const it = d && byId(d, sel);
    if (!it) return null;
    const ids = selIds(d), bs = ids.map((id) => itemBox(d, byId(d, id)));
    const x0 = Math.min(...bs.map((b) => b.x)) - docCam(), x1 = Math.max(...bs.map((b) => b.x + b.w)) - docCam();
    return {
      x: x0, w: x1 - x0, y: Math.min(...bs.map((b) => b.y)), n: ids.length,
      label: itemLabel(d, it).split(' ·')[0],
      cluster: clusterOf(d, it).length > ids.length,
      sky: !!skyOf(d),
      size: (skyOf(d)?.t === 'fishSky' && SKY_SHAPES[skyOf(d).kind]?.min < SKY_SHAPES[skyOf(d).kind]?.max) || (ids.length === 1 && it.group === 'arc' && !!it.gap) || (ids.length === 1 && handleX(d, it) !== null && it.t !== 'fishFlake'),
    };
  },
  selectCluster() {
    const d = slotDoc(), it = d && byId(d, sel);
    if (!it) return;
    multi.clear();
    for (const id of clusterOf(d, it)) multi.add(id);
    renderInspector();
  },
  /** ขยับซ้าย/ขวา — ชิ้นที่เกาะจุดกดไปด้วยกันทั้งชุดเมื่อเลือกทั้งชุด ไม่งั้นปลดเกาะแล้วขยับชิ้นเดียว */
  nudge(dx) {
    if (selPin) { pushUndo(); movePin(selPin.q, pinX(selPin.q) + dx); return pinsDone(); }
    const ids = selIds();
    if (!ids.length) return;
    mutate((d) => {
      for (const id of ids) {
        const it = byId(d, id);
        if (it.link) { if (ids.length > 1) continue; it.x = Math.round(xOf(d, it)); delete it.link; }
        it.x += dx;
      }
    });
    settleSel();
  },
  /** ยาวขึ้น/สั้นลงหนึ่งขั้น */
  grow(k) {
    mutate((d) => {
      const it = skyOf(d) || byId(d, sel);
      if (it.t === 'fishSky') { const S = SKY_SHAPES[it.kind] || SKY_SHAPES.arch; it.n = Math.max(S.min, Math.min(S.max, it.n + k)); }
      else if (it.t === 'pit') it.w = Math.max(40, it.w + k * 20);
      else if (PLAT_T.has(it.t)) it.w = Math.max(80, it.w + k * 20);
      else { if (it.runTo) { it.n = countOf(d, it); delete it.runTo; } it.n = topN(it, Math.max(NEEDS_TWO.has(it.t) && !(it.group === 'arc' && it.gap) ? 2 : 1, it.n + k)); }
    });
  },
  copy() {
    if (selPin) { addPin(selPin.kind, pinX(selPin.q) + 90); return pinsDone(); }
    const d = slotDoc(), ids = d && new Set(selIds(d));
    if (!ids?.size) return;
    const bs = [...ids].map((id) => itemBox(d, byId(d, id)));
    const step = Math.round(Math.max(...bs.map((b) => b.x + b.w)) - Math.min(...bs.map((b) => b.x)) + 24);
    const map = new Map([...ids].map((id) => [id, uid()])), grp = new Map(), made = [];
    for (const id of ids) {
      const src = byId(d, id), q = { ...deep(src), id: map.get(id), x: xOf(d, src) + step };
      if (q.link) { if (map.has(q.link.id)) q.link.id = map.get(q.link.id); else delete q.link; }
      if (q.runTo) { q.n = countOf(d, src); delete q.runTo; }
      if (q.grp) { if (!grp.has(q.grp)) grp.set(q.grp, uid()); q.grp = grp.get(q.grp); }
      made.push(q);
    }
    const main = map.get(sel);
    mutate((dd) => dd.items.push(...made));
    multi.clear();
    if (made.length > 1) made.forEach((q) => multi.add(q.id));
    sel = main;
    settleSel();
    renderInspector();
  },
  remove() { delSel(); },
  clear() { clearSel(); renderInspector(); },

  // ── ท่อน ──
  clearSlot(i) { pushUndo(); const d = ownSlot(i); d.items = []; clearSel(); dirty(); renderStageUI(); refreshAll(); },
  resetSlot(i) { mutSlots((r) => { const id = r[i].d; delete r[i].d; dropDocs((d) => d.id === id); }, i); },
  addSlot(i) { mutSlots((r) => { const d = emptyDoc('ท่อนว่าง'); docs.push(d); shiftPins(i + 1, 1); r.splice(i + 1, 0, { p: 0, d: d.id }); }, i + 1); },
  copySlot(i) { mutSlots((r) => { const d = cloneDoc(ownSlot(i)); docs.push(d); shiftPins(i + 1, 1); r.splice(i + 1, 0, { ...r[i], d: d.id }); }, i + 1); },
  removeSlot(i) { mutSlots((r) => { const p = pinsOf(); for (const k of Object.values(FISH_PINS)) if (p) p[k] = p[k].filter((q) => q.step !== i); const id = r[i].d; r.splice(i, 1); dropDocs((d) => d.id === id); shiftPins(i + 1, -1); }, i); },
  swapSlot,

  // ── แมพ ──
  map() { const st = stage(), route = routeOf(st); return deep({ route, docs: ownDocsOf(route), pins: pinsOf(st) }); },
  setMap(m) {
    pushUndo();
    const st = stage(), old = routeOf(st);
    // ของเดิมเก็บไว้ใน "แมพที่เก็บไว้" หนึ่งชุดเสมอ แล้วเอาท่อนเก่าออก ไม่ให้ค้างเป็นท่อนหลุดลำดับ
    if (old.some((s) => s.d)) {
      const name = `ก่อนเปลี่ยนแมพ · ${st.name}`, keep = { ...makeTpl(name), auto: true };
      tpls = [...tpls.filter((q) => !(q.auto && q.name === name)), keep];
      saveTpls(); refreshTplPick();
      const mine = new Set(old.map((s) => s.d)), other = new Set(Object.entries(routes).filter(([k]) => k !== st.id).flatMap(([, r]) => r.map((s) => s.d)));
      dropDocs((d) => mine.has(d.id) && !other.has(d.id));
    }
    if (m) { routes[st.id] = takeRoute(m); pins[st.id] = deep(m.pins); }
    else { routes[st.id] = deep(Level.routeFor(st) || []); delete pins[st.id]; }
    save(); saveRoutes(); savePins(); stageDirty(); clearSel();
    renderStageUI();
    refreshAll();
  },
  /** ของที่ทำให้เล่นไม่ได้: [{ x, text }] — ลานมินิเกมต้องโล่ง + กฎเดียวกับ "ตรวจด่าน" */
  problems() {
    const sc = stageScene(), p = pinsOf(), out = [];
    if (p?.glade) {
      const g = gladeOf(stage().id), a = pinX(p.glade) + g.from, b = pinX(p.glade) + g.to;
      const hit = [...sc.obs, ...sc.pit, ...sc.plats, ...sc.fallers, ...sc.hazards].find((o) => o.x + o.w > a && o.x < b);
      if (hit) out.push({ stop: true, x: hit.x, text: `มีของอยู่ในลานมินิเกม${g.name} ต้องย้ายออกก่อน` });
      const F = FOES[foeOf()], seen = [];
      if (F) for (const q of [...(p.thieves || [])].sort((m, n) => pinX(m) - pinX(n))) {
        const x = pinX(q); if (x > b) continue; const n = roomFrom(q);
        if (seen.length && x - seen.at(-1) < F.long) out.push({ x, text: `${F.name}สองตัวอยู่ใกล้กันเกินไป ตัวหลังจะไม่ออกมา` });
        else if (n < F.need) out.push({ x, text: `ตั้งแต่${F.name}ถึงลานมินิเกม${F.few(n)} ลากไปทางซ้ายหรือเว้นที่โล่งเพิ่ม` });
        seen.push(x);
      }
      else for (const q of p.thieves || []) { const d = a - pinX(q); if (d > -(b - a) && d < 3000) out.push({ x: pinX(q), text: `ลูกสมุนแย่งปลาโผล่ใกล้ลานมินิเกม${g.name}เกินไป ลากไปทางซ้ายอีกหน่อย` }); }
      if (a < 0) out.push({ stop: true, x: 0, text: 'ลานมินิเกมอยู่ใกล้ต้นด่านเกินไป ลากไปทางขวาอีกหน่อย' });
    }
    for (const q of p?.puffers || []) { const x = pinX(q); if (sc.obs.some((o) => o.x < x + 30 && o.x + o.w > x - 30 && o.y < PUFFER_Y + 20)) out.push({ x, text: 'ปลาปักเป้าทับสิ่งกีดขวางอยู่ ลากออกมาให้เก็บได้' }); }
    for (const q of staticIssues(sc)) if (q.bad) out.push({ x: Number(/x=(-?\d+)/.exec(q.msg)?.[1] || 0), text: q.msg.replace(/(ที่)? x=-?\d+/g, '').replace(/\s+/g, ' ') });
    return out;
  },
};

load();
loadRoutes();
loadPins();
loadTpls();
syncHistoryBtns();
refreshTplPick();
buildKit();
if (last.mode === 'chunk') refreshAll(); else setMode('stage');
draw();

// Vite แทน import.meta.env.DEV ด้วย false ตอน build จริง ก้อนนี้จึงถูกตัดทิ้งทั้งก้อน
// มีไว้เพื่อตรวจจากนอกว่าโค้ดที่ export ออกไปสร้างท่อนหน้าตาเดียวกับที่เห็นบนหน้าจอจริงหรือไม่
if (import.meta.env.DEV) {
  window.__ed = {
    get docs() { return docs; },
    get cur() { return cur; },
    get view() { return view; },
    get sel() { return sel; },
    xOf, itemBox, docCam, pick, worldAt,
    get sim() { return sim; },
    get routes() { return routes; },
    doc, build, toCode, simulate, staticIssues, joinIssues, runCheck, addItem, KIT, A, SETS, addSet, isBonus, bonusDoc, bonusCode, docFromBonusLayout, BONUS_LEN,
    PATTERNS, PATTERN_META,
    get tpls() { return tpls; },
    artPts: () => art.pts,
    ED, ownSlot, pinX, pinsOf, stageScene, routeOf, rerollRoute, setMode, pickSlot, stageRouteCode,
    adoptSlot, releaseSlot, docFromPattern, harvestFish, makeTpl, applyTpl, slotDoc,
  };
}
