// src/game.js
import {
  VIEW, GROUND_Y, PLAYER_X, SPEED, SCORING, SHIELD, HEALTH, POTION, MAGNET, BODY,
  LEVEL, LETTER, WORD, BONUS, SKILL, SPEEDUP, BIGCAN, BONUS_MAGNET, BONUS_PULL, PHYSICS, SCENE, FALLER, HAZARD, REVIVE,
  CAT_LOOK, treatOf, foodLook, LIVES, COMBO, comboMult, BELLY,
} from './config.js';
import { rectHit, seek } from './utils.js';
import { buildBonusField, buildBonusMagnets, bonusGeometry } from './bonus-layouts.js';
import { Player } from './player.js';
import { Level } from './level.js';
import { Particles } from './particles.js';
import { loadBest, saveBest } from './storage.js';
import { sfx, tagged, hushTag, setMusicFade } from './audio.js';
import { setMusicTrack, rewindTrack, preloadTrack, SILENT } from './music.js';
import { drawSky, drawHills, drawGround, drawProps, BACKDROPS, GROUND_ART, ROOF_ART } from './render/background.js';
import { drawPlats, turfTop } from './render/platforms.js';
import {
  drawObstacles, drawObstacleFronts, drawTreats, WET_SCENES, drawPlayer, drawShields, drawShieldRing, drawPotions,
  drawCatPose, drawMagnets, drawSuction, drawLetters, drawClouds,
  drawBigFish,
  drawBonusSparkle,
  drawRain, drawSkillGauge, drawNips, drawCans, drawFallers, drawHazards,
  drawHeart, poseMouthOpen, poseSpeaks, poseShape, star4,
} from './render/entities.js';
import { pickMove, mixShape, scaleShape, E as EASE, LOVE_MOVE } from './home-moves.js';
import { MANEE_IDLES, MANEE_TAPS, MANEE_GAP, pickManeeTap, maneeStand, maneeWeight, drawManeeProp, cutManee } from './home-manee.js';
import { getSkin, skinById } from './skins.js';
import { FACES } from './faces.js';
import { drawCatBoxes, drawHomeBox, drawCarrierBack, drawCarrierFront, drawBoxScene } from './render/catbox.js';
import { getStage, sceneAt, stageById } from './stages.js';
import { mixPalette } from './render/palette.js';
import { TreasureRun, catAnchor } from './treasure-run.js';
import { drawTreasureShows, drawScorePops, drawMilkBubble } from './render/treasure-fx.js';
import { drawTreasureSlots } from './render/treasure-hud.js';
import { TalentRun } from './talent-run.js';
import { RunExtras, drawScared, dogBark } from './run-extras.js';
import { WeeklyAdventure } from './weekly-adventure.js';
import { warmBananaArt } from './render/banana-grove.js';
import { warmJungleArt } from './render/jungle.js';
import { warmRiverArt } from './render/river.js';
import { warmValleyArt } from './render/valley.js';
import { getEquippedSkill } from './skills.js';
import { drawSkillBack, drawSkillWorld, drawSkillScreen, skillLift, skillWash } from './render/skill-fx.js';
import { drawTalentBack, drawTalentFront, drawTalentScreen } from './render/talent-fx.js';
import { drawHUD } from './render/hud.js';
import { StarTray } from './render/star-tray.js';
import { drawWarpBack, drawWarpFront, drawWarpArrive } from './render/warp.js';
import { postProcess } from './render/post.js';
import { drawOutlined, outlineSpans, splitFish } from './render/outline.js';
import { GateRun } from './gate-run.js';
import { gateFor, GATE_LIST } from './gates.js';
import { drawGateBack, drawGateFront, warmGateArt } from './render/gates/index.js';
import { drawKingdom, lanternLightMask } from './render/kingdom/index.js';
import { drawRiverside, riversideLightMask, riversideLights, riversideSunPoint } from './render/riverside.js';
// แสงและเงาแบบเมือง (ผู้ใช้ 16 พ.ย. 2026: ใส่หน้าแรกด้วย) — ระดับ/สวิตช์ชุดเดียวกับเมือง (จำในเครื่อง) · เวลาหน้าแรกเลือกเองได้ (home-time.js)
import { drawLightFx, lightFxOn } from './town/light-fx.js';
import { drawWithRim, castOn } from './town/rim-light.js';
import { homeSky } from './home-time.js';
/**
 * ฉากหลังหน้าแรก — 'riverside' = ริมแม่น้ำหน้าสะพานหลวง มองข้ามน้ำไปปราสาท+เมือง (ผู้ใช้ 1 พ.ย. 2026 · render/riverside.js)
 * 'kingdom' = อาณาจักรแมวขนมหวานแบบเดิม (render/kingdom/) — ยังใช้ในคลิปเปิดเกม · สลับกลับได้ที่บรรทัดนี้บรรทัดเดียว
 */
const HOME_SCENE = 'riverside';
const drawHomeScene = HOME_SCENE === 'riverside' ? drawRiverside : drawKingdom;
import { setCatEdgeScale } from './render/entities.js';
import { CAT2, drawCat2, primeMojiOutfit, drawCatAuto, cat2Act, useCat2, useCat2Run, MOJI_STYLE, mojiSkin, mojiLoveFile, mojiGiveFile, coatOf, withHomeCoat } from './render/cat2.js';
import { createRunAnim, stepRunAnim, drawCat2Run, drawRunShadow, drawContactShadow, RUN_K, RUN_SIZE } from './render/cat2-run.js';
import { drawTrail } from './render/cat2.js';
import { LIGHTS } from './render/props/kit.js';
import { stageScore } from './journey-log.js';
import { solidSpans } from './render/weekly-ground.js';
import { GrassRow, grassCat, standing } from './render/weekly-grass.js';
import { fillCoverExt, fillFullView, coverExt, HANG, beginEdges, markEdge, markPits, mixEdges } from './render/cover-ext.js';
import { beginLens, endLens } from './render/lens.js';
import { gfxLevel, catStride } from './graphics.js';
import { drawRoomScene } from './render/room/index.js';

/* จอสัมผัสหรือเปล่า — ใช้เกณฑ์เดียวกับ input.js กับ main.js และตรงกับ
   @media (pointer: coarse) ใน style.css ที่บีบปุ่มล็อบบี้เข้ามาจากขอบจอ
   พอที่ว่างกลางจอกว้างขึ้น น้องขนาดเดิมเลยดูเล็กไปเมื่อเทียบกับของรอบตัว */
const coarsePointer = window.matchMedia('(hover: none) and (pointer: coarse)');

export const STATE = { READY: 0, RUN: 1, DEAD: 2, PAUSE: 3 };

/**
 * ท่าว่างของแมวหน้าแรก — ยืนเฉย ๆ ครบ IDLE_GAP แล้วทำท่าหนึ่งท่า วนไปเรื่อย ๆ
 *
 * เรียงตามลำดับ ไม่สุ่ม เพราะสุ่มแล้วมีโอกาสออกท่าเดิมซ้ำติดกัน
 * ซึ่งอ่านเป็น "ค้าง" ไม่ใช่ "ทำท่า" ส่วนการวนตามลำดับรับประกันว่าเห็นครบทุกท่า
 *
 * hold นับรวมช่วงเปลี่ยนท่าเข้า-ออกด้วย จึงต้องมากกว่า IDLE_EASE * 2 เสมอ
 * ไม่งั้นท่าจะยังไม่ทันเข้าเต็มที่ก็ต้องคลายกลับแล้ว
 */
const IDLE_GAP = 180;    // 3 วินาทีที่ยืนเฉย ๆ ก่อนจะทำท่าถัดไป
const IDLE_EASE = 26;    // เฟรมที่ใช้ค่อย ๆ เข้าและออกจากท่า
const IDLE_HOLD = 300;   // ค้างท่าละ 5 วินาที (รวมช่วงเข้า-ออกแล้ว)
const IDLE_ACTS = [
  // หาวสั้นกว่าท่าอื่น — ปากอ้าค้างนานกว่านี้อ่านเป็นภาพค้าง ไม่ใช่การหาว
  // ส่วนท่าอื่นเป็นท่าพักอยู่แล้ว ค้างนานเท่าไหร่ก็ยังดูเป็นธรรมชาติ
  { pose: 'yawn', hold: 180, voice: 'yawn' },            // หาว 3 วินาที
  // นั่ง — ค้าง 7 วินาที (นานกว่าท่าอื่น ผู้ใช้ขอ) · ยืน↔นั่งค่อย ๆ ลง 0.8 วิ (ช่วงเปลี่ยนตัวทั้งตัว 26 เฟรมดูรีบไป)
  { pose: 'sit', hold: 420, ease: 48, voice: 'mew' },
  { pose: 'groom', hold: 480, voice: 'purr' },           // นั่งเลียอุ้งเท้า — ยาวกว่าท่าอื่น (8 วิ): แลบลิ้น เลีย เก็บลิ้นกลางท่า เลียต่อ เก็บลิ้นแล้วนิ่งก่อนเปลี่ยนท่า ไม่ให้รีบ (ผู้ใช้ 20 ธ.ค.)
  { pose: 'loaf', hold: IDLE_HOLD, voice: 'snooze' },    // หมอบเป็นก้อนขนมปัง
];

/**
 * ท่าตอบตอนผู้เล่นแตะตัวน้องบนหน้าแรก — อยู่ใน src/home-moves.js ทั้งหมด
 *
 * ── ทำไมไม่ใช้ตารางท่าสำเร็จแบบ IDLE_ACTS ──
 * ท่าว่างตอบว่า "น้องทำอะไรอยู่ตอนไม่มีใครยุ่ง" ท่าพักค้างนาน ๆ จึงเป็นธรรมชาติ
 * ส่วนท่าตอบการแตะตอบว่า "น้องเล่นกับเรายังไง" ต้องเคลื่อนไหวจริงตลอดท่า
 * (เตรียมตัว → ออกท่า → ส่วนปลายตามทีหลัง → คลาย) ซึ่งรูปร่างก้อนเดียวทำไม่ได้
 * จึงเขียนเป็นไทม์ไลน์รายเฟรม แต่ยังวาดด้วยตัววาดเดิม (drawCatPose รับรูปร่างรายเฟรมได้)
 *
 * REACT_BLEND  เฟรมที่ใช้ผสมจากท่าที่ค้างอยู่ (นั่ง/หมอบของท่าว่าง) เข้าไทม์ไลน์
 * REACT_FADE   เฟรมที่ใช้คลายท่าปัจจุบันทิ้งตอนถูกแตะซ้ำกลางท่า ก่อนเข้าท่าใหม่
 */
const REACT_BLEND = 14;
const REACT_FADE = 16;

/**
 * ท่าดีใจตอนได้หัวใจ — ไม่ได้อยู่ในตารางไหนเพราะเล่นได้ทางเดียวคือกดปุ่มหัวใจ
 * แต่ต้องมีช่อง voice เหมือนท่าอื่น ฝั่งเสียงจะได้ไม่ต้องรู้ว่าท่าไหนมาจากตารางไหน
 */
const LOVE_ACT = { pose: 'love', voice: 'mew' };

/**
 * ท่ายืนพื้นตอนใส่สกินระดับ S ที่มีท่าแอ็ค (CAT2_OUTFITS[id].act — ขนมหวาน / องค์หญิงหิมะ)
 * ผู้ใช้สั่ง 15 ต.ค.: ใส่สกิน S แล้วหน้าแรกยืนท่าแอ็คเป็นค่าเริ่มต้น ท่าอื่น (ท่าว่าง แตะตัว หัวใจ) ยังเล่นได้ตามเดิม
 * ท่าว่างผสมออกจาก/กลับเข้าท่าแอ็คแทนท่ายืนเฉย · จบท่าแตะ/หัวใจแล้วค่อย ๆ กลับเข้าท่าแอ็คใน REST_IN เฟรม
 */
const REST_ACT = { pose: 'act' };
const REST_IN = 30;
/** ท่ายืนของน้องแมวขาว (home-manee.js) — ยืนเฉยก็มองนั่นมองนี่ หูกระดิก หางพลิ้ว */
const MANEE_ACT = { pose: 'stand' };
const PROP_FADE = 14;   // เฟรมที่ของเล่น (ผีเสื้อ) จางหายเมื่อท่าถูกขัด

/**
 * น้ำหนักของท่า 0→1→0 ตามเวลาที่อยู่ในท่านั้น
 *
 * ใช้ร่วมกันระหว่างท่าว่างกับท่าตอบการแตะ เพราะสองชุดต้องเข้า-ออกเหมือนกันเป๊ะ
 * เคยเขียนสูตรนี้ซ้ำสองที่ ซึ่งแปลว่าวันที่ใครไปจูนความนุ่มข้างเดียว
 * ท่าสองชุดจะเข้าออกคนละแบบโดยไม่มีใครสังเกต
 *
 * smoothstep ท้ายสุดสำคัญ — เข้า-ออกแบบเส้นตรงจะเห็นหัวท้ายกระตุกเป็นจังหวะ
 */
function poseWeight(t, hold, ease) {
  const k = Math.min(1, t / ease, (hold - t) / ease);
  const e = Math.max(0, Math.min(1, k));
  return e * e * (3 - 2 * e);
}

/**
 * กรอบที่ถือว่า "แตะโดนตัวน้อง" ในพิกัดฉาก วัดจากจุดกึ่งกลางกรอบ
 * กว้างพอคลุมทั้งหางด้านซ้ายและแขนที่ยกโบกด้านขวา ตอนน้องตัวโตสุด (สเกล 3)
 * main.js เอาไปทำเป็นปุ่มใส ๆ ทับบน canvas — เหตุผลเดียวกับปุ่มหัวใจ
 */
export const CAT_TAP = { x: 480, y: 242, w: 124, h: 180 };

/**
 * กล่องแมวบนหน้าแรก = ทางเข้าบ้านลูกเหมียว (พิกัดฉาก 960x420, x/y = กลางฐานกล่อง)
 * วางขวาของพรม หน้าพุ่มไม้ ไม่บังตัวน้องกับปุ่มเล่น
 * ปุ่มใสใน index.html (#btnHomeBox) วางทับตำแหน่งนี้ผ่านตัวแปร CSS ที่ main.js เขียนลงมา
 * จอเตี้ย (มือถือแนวนอน) ปุ่มเล่นใหญ่จนทับมุมขวา — main.js ย้าย x/y ไปจุด SHORT ทางซ้ายของพรมแทน
 */
// s = สเกลวาดกล่อง (w/h ของปุ่มใสคิดจากสเกลนี้) — โหมดขยายเต็มจอบน iPad ย่อกล่องลงให้พอที่ว่างข้างตะเกียง
export const HOME_BOX = { x: 712, y: 372, w: 130, h: 120, s: 0.88 };
export const HOME_BOX_SPOTS = { wide: { x: 712, y: 372 }, short: { x: 252, y: 398 } };

/**
 * ตำแหน่งปุ่มหัวใจในพิกัดฉาก 960x420 — จุดกึ่งกลางปุ่ม
 *
 * ── ทำไมตัวเลขต้องอยู่ที่นี่ ไม่ใช่ใน CSS ที่เดียว ──
 * ปุ่มเป็น HTML (จะได้กดด้วยคีย์บอร์ด มีป้ายเวลา และหรี่ตัวเองตอนคูลดาวน์ได้ฟรี)
 * แต่หัวใจที่ลอยออกจากปุ่มวาดบน canvas เพราะปลายทางคือหัวน้องซึ่งอยู่บน canvas
 * ถ้าสองฝั่งถือตัวเลขคนละชุด หัวใจจะออกจากจุดที่ไม่ใช่ตัวปุ่มทันทีที่ใครแก้ข้างเดียว
 *
 * CSS อ่านค่านี้ผ่านตัวแปร --love-x / --love-y ที่ main.js เขียนลงไปตอนเริ่ม
 * เวทีมีอัตราส่วน 960:420 ตายตัว เปอร์เซ็นต์จึงตรงกับพิกัดฉากแบบหารตรง ๆ ได้เลย
 *
 * ── ทำไมเยื้องขึ้นไปเสมอหัว ไม่ใช่ระดับกลางหัวพอดี ──
 * ระดับกลางหัวคือระดับหนวด ซึ่งยื่นออกมาทางขวาไกลกว่าที่คิด และยื่นไกลขึ้นอีก
 * บนจอสัมผัสที่น้องตัวโตกว่า (สเกล 3 แทน 2.6) ปุ่มจึงไปคาบเส้นหนวดพอดีบนมือถือ
 * ทั้งที่บนคอมดูห่างดี เยื้องขึ้นมาระดับปลายหูแล้วพ้นทั้งสองขนาด
 */
export const LOVE_BTN = { x: 585, y: 182 };

/**
 * ลำดับเวลาของการให้หัวใจ หน่วยเป็นเฟรมที่ 60fps
 *
 * hold นับรวมช่วงเข้า-ออกจากท่าแล้ว เหมือนกติกาของ IDLE_ACTS ข้างบน
 */
// ท่าของน้องอยู่ใน LOVE_MOVE (src/home-moves.js) — ที่นี่เหลือแค่จังหวะของหัวใจที่ลอยมา
// fly ต้องเท่ากับ lead ของท่า ไม่งั้นน้องจะกระโดดดีใจก่อน/หลังหัวใจถึงตัว
const LOVE = {
  fly: LOVE_MOVE.lead,                  // หัวใจลอยจากปุ่มไปถึงหัวน้อง
  ease: 20,                             // หยุดปล่อยหัวใจดวงเล็กก่อนจบท่าเท่านี้
  hold: LOVE_MOVE.dur - LOVE_MOVE.lead, // ช่วงดีใจหลังหัวใจถึงตัว
};
const LOVE_TOTAL = LOVE.fly + LOVE.hold;


/**
 * แต่งแสงฉากหลังหน้าแรก
 *
 * เรียกก่อนวาดตัวละคร ทุกอย่างในนี้จึงลงบน "ฉากหลัง" อย่างเดียว
 * ตัวน้องแมวที่วาดทีหลังยังสว่างเต็มที่เสมอ
 *
 * ครั้งแรกเคยไล่สีให้ขอบซ้าย-ขวา-บนมืด แล้วมันอ่านเป็นคราบดำฟุ้งทับรูป เลยถอดออกไป
 * รอบนี้กลับมาใหม่แต่คนละทรง — ถ่วงน้ำหนักไปทางล่างแทนที่จะมืดเท่ากันทุกด้าน
 * ซึ่งเป็นทิศทางที่ตาคนอ่านว่า "แสงมาจากข้างบน" ไม่ใช่ "รูปเปื้อน"
 * และช่วยให้ปุ่มเล่นกับปุ่มกระโดด/หมอบที่ลอยอยู่มุมล่างมีพื้นเข้มรองรับ
 */
/**
 * หรี่ฉากหลังให้ UI อ่านออก
 *
 * @param k ความแรง 1 = เต็มที่ (ใช้กับภาพถ่าย)
 *
 * ── ทำไมต้องมีตัวคูณ ──
 * ค่าเดิมถูกจูนไว้สำหรับ "ภาพถ่าย" ซึ่งคุมคอนทราสต์เองไม่ได้เลย จึงต้องกดแรง
 * ฉากที่วาดด้วยโค้ดคุมได้ตั้งแต่ต้นทาง กดแรงเท่าเดิมแล้วสีจะจมหมด
 * (วัดด้วยตาแล้ว: ขอบมืด 46% ทำให้พื้นทรายสีครีมกลายเป็นน้ำตาลโคลน)
 */
/** ฉากหลังหน้าแรกวาดใหม่ทุกกี่หน่วยเวลาเกม (1 = หนึ่งเฟรมที่ 60fps) — 1.9 ≈ 30 ครั้งต่อวินาที (ดู drawHomeBackdrop) */
/** แปะผ้าใบชั้นแยก (ขนาดเท่าจอ) ลงจอตรงพิกเซลต่อพิกเซล */
function blitLayer(ctx, layer, op = 'source-over', r = null) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = op;
  // r = เฉพาะบริเวณนั้น (พิกเซลจริง) — แปะทั้งจอทุกเฟรมแพงบนมือถือ ทั้งที่ของอยู่แค่มุมเดียว
  if (r) ctx.drawImage(layer, r.x, r.y, r.w, r.h, r.x, r.y, r.w, r.h);
  else ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

/**
 * กรอบ r (พิกเซลจริงในชั้นแยก) ที่จะแปะเลื่อนไป dx, dy บนจอ — ตัดส่วนที่ล้นขอบผ้าใบ (W×H) ทิ้ง
 * คืน { sx, sy } = มุมต้นทางในชั้นแยก · { x, y, w, h } = ปลายทางบนจอ · null = หลุดจอทั้งกรอบ
 */
function clipShift(r, dx, dy, W, H) {
  // ตัดทั้งฝั่งปลายทาง (จอ 0..W) และต้นทาง (ชั้นแยกขนาดเท่าจอ 0..W) — Safari รุ่นเก่าไม่วาดเลยถ้ากรอบต้นทางล้นภาพ
  const x0 = Math.max(0, r.x + dx, dx), y0 = Math.max(0, r.y + dy, dy);
  const x1 = Math.min(W, r.x + r.w + dx, W + dx), y1 = Math.min(H, r.y + r.h + dy, H + dy);
  if (x1 <= x0 || y1 <= y0) return null;
  return { sx: x0 - dx, sy: y0 - dy, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** แปะกรอบ r ของชั้นแยกลงจอ เลื่อนไป dx, dy พิกเซล (ภาพตัวน้องที่วาดไว้เฟรมก่อน ณ ตำแหน่งตอนนี้) */
function blitLayerAt(ctx, layer, op, r, dx, dy) {
  const d = clipShift(r, dx, dy, ctx.canvas.width, ctx.canvas.height);
  if (!d) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = op;
  ctx.drawImage(layer, d.sx, d.sy, d.w, d.h, d.x, d.y, d.w, d.h);
  ctx.restore();
}

/**
 * หรี่แสงที่ตัวน้องแบบใหม่ตอนวิ่ง — k = ความเข้มที่ทาบนตัว (0 = ปิด) · tint = สี
 * ผู้ใช้ 18 ต.ค.: รอบแรกทาโทนม่วงกลางคืน 0.12 + ย้ายแสงฟุ้งไปก่อนวาดน้อง → "มืดไป" (ด่านกลางวันยิ่งชัด)
 * → คืนแสงฟุ้งแบบเดิม (ลงหลังน้อง) แล้วหรี่ลงนิดเดียวแบบไม่เปลี่ยนสี (ดำ 5%)
 */
const RUN_DIM = { k: 0.05, tint: '0,0,0' };
/** แสงจากสิ่งกีดขวางที่เรือง ส่องตัวน้องตอนวิ่งผ่าน (ผู้ใช้ 18 ต.ค.) — k = ความแรงรวม (0 = ปิด) */
const RUN_LIGHT = { k: 0.85, max: 0.45 };   // max = ความแรงรวมสูงสุดเมื่อหลายดวงซ้อนกัน (เกินนี้ตัวน้องขาวโพลน)

const HOME_BG_STEP = 1.9;
/** ส่วนไกลของฉาก (ฟ้า เมฆ ปราสาท เนิน) วาดใหม่ทุกกี่หน่วยเวลาเกม — 15 ≈ 4 ครั้ง/วิ (ดู drawHomeBackdrop) */
const HOME_FAR_STEP = 15;

function dimForUi(ctx, k = 1, extBottom = 0) {
  const { W, H } = VIEW;
  const INK = '18,7,30';
  const a = (v) => (v * k).toFixed(3);

  // 1) หรี่เรียบบาง ๆ ทั้งผืน แค่พอกลบความจัดของสีให้เข้ากับโทนม่วงของเกม
  // (ทาเลยกรอบฉากขึ้นไปด้วย — หน้าแรกบน iPad ต่อฟ้าเหนือขอบบน ส่วนนั้นต้องหรี่เท่ากัน ไม่งั้นเห็นรอยต่อ)
  ctx.fillStyle = `rgba(${INK},${a(0.08)})`;
  ctx.fillRect(0, -H, W, H * 3);

  // 2) ขอบมืดนุ่ม — ยกจุดศูนย์กลางขึ้นไปเหนือกลางจอ (0.34H)
  //    ขอบล่างจึงอยู่ไกลจากศูนย์กลางกว่าขอบบน แล้วมืดกว่าเองโดยไม่ต้องวาดแยก
  const edge = ctx.createRadialGradient(W / 2, H * 0.34, H * 0.30, W / 2, H * 0.34, H * 1.15);
  edge.addColorStop(0, `rgba(${INK},0)`);
  edge.addColorStop(0.62, `rgba(${INK},${a(0.10)})`);
  edge.addColorStop(1, `rgba(${INK},${a(0.46)})`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, -H, W, H * 3);

  // 3) แถบล่างอีกชั้น เริ่มจากครึ่งจอลงไป ให้พื้นจมหายเข้าไปในกรอบแทนที่จะโดนตัดห้วน ๆ
  //    (extBottom = พื้นที่ต่อลงไปใต้ขอบล่างบน iPad — ไล่มืดไปจบที่ขอบล่างจริง ไม่งั้นเห็นรอยตัดที่ขอบเดิม)
  const floor = ctx.createLinearGradient(0, H * 0.52, 0, H + extBottom);
  floor.addColorStop(0, `rgba(${INK},0)`);
  floor.addColorStop(1, `rgba(${INK},${a(0.42)})`);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 0, W, H + extBottom);
}

/**
 * ม่านหรี่ใต้เมนูแบบภาพสำรอง — ม่านนี้ไม่เคยขยับ (ขึ้นกับความแรงกับขนาดจอเท่านั้น)
 * แต่เดิมทาไล่สีเต็มจอสามชั้นใหม่ทุกครั้งที่ฉากส่วนใกล้อัปเดต (~30 ครั้ง/วิ)
 * ทาครั้งเดียวลงผ้าใบใสขนาดเท่าจอ แล้วแปะทับ — ผลเท่าเดิม (ทับซ้อนแบบปกติรวมเป็นชั้นเดียวได้)
 */
let dimCache = null;
function dimForUiCached(ctx, k, extBottom) {
  const m = ctx.getTransform();
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  const key = [m.a, m.b, m.c, m.d, m.e, m.f, cw, ch, k, extBottom].join('|');
  if (!dimCache || dimCache.key !== key) {
    const cv = dimCache?.cv || document.createElement('canvas');
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cw, ch);
    c.setTransform(m);
    dimForUi(c, k, extBottom);
    dimCache = { cv, key };
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(dimCache.cv, 0, 0);
  ctx.restore();
}

/**
 * จำจังหวะที่เก็บเม็ดได้ — ให้ตัววาดเล่นท่า "ถูกเก็บ" (เด้งแล้วหดหายเป็นประกาย) แทนการหายวับ (ดู drawTreats)
 * คะแนน/เสียงยังเกิดทันทีที่แตะ — แอนิเมชันเป็นภาพล้วน ไม่หน่วงการเก็บ
 */
function markGot(f, tick) {
  f.gotT = tick;
}

/** วงกลมแตะสี่เหลี่ยมไหม (แตะแค่ขอบก็นับ) */
function circleHitsRect(x, y, r, rc) {
  const nx = Math.max(rc.x, Math.min(x, rc.x + rc.w));
  const ny = Math.max(rc.y, Math.min(y, rc.y + rc.h));
  return (x - nx) * (x - nx) + (y - ny) * (y - ny) <= r * r;
}

/** น้องหยุดยืนห่างจากกล่องเท่านี้ (px) ตอนฉากพบน้อง — กล่องอยู่ราวกลางจอ น้องยืนหน้ากล่อง */
const BOX_STAND = 70;
/** วิ่งฉลองหลังเส้นชัยของด่าน Weekly กี่เฟรมก่อนขึ้นหน้าสรุป */
const WEEKLY_CLEAR_FRAMES = 80;

/** ของที่แขวนลงมาจากขอบบนของฉาก (ชิ้นที่ถูกชนกระเด็นแล้วไม่นับ) */
const hangs = (o) => !o.smashed && (o.kind === 'bar' || o.low);

export class Game {
  constructor({ onGameOver, onPitFall, onWeeklyEnd } = {}) {
    this.player = new Player();
    this.level = new Level();
    this.particles = new Particles();
    this.treasures = new TreasureRun();
    // พรสวรรค์ — เปลี่ยน "วิธีเคลื่อนที่" ของตัวน้อง คนละหน้าที่กับสมบัติ (ดู talent-run.js)
    this.talents = new TalentRun();
    // ของใหม่ระหว่างวิ่ง: จุดเลเซอร์แดง (ทางเข้าโบนัส) · ปลาทอง (หัวใจคืน) · ภารกิจในรอบ (ดู run-extras.js)
    this.extras = new RunExtras();
    this.onGameOver = onGameOver || (() => {});
    this.onWeeklyEnd = onWeeklyEnd || (() => {});
    // ตกหลุมแล้วมีคนรับช่วงต่อไหม — ผู้เรียกจะถามผู้เล่นว่าจ่ายทองดึงขึ้นมาไหม
    // แล้วตัดสินใจเองว่าจะเรียก revive() หรือ onGameOver()
    // Game ไม่รู้จักทองและไม่รู้จักกล่องยืนยัน มันแค่บอกว่า "ตายด้วยการตกหลุมนะ"
    this.onPitFall = onPitFall || null;
    this.stage = getStage();
    this.best = loadBest(this.stage.id);
    this.reset();
    // นาฬิกาของหน้าแรกโดยเฉพาะ แยกจาก tick ของรอบเล่น
    // เพราะ tick หยุดเดินตอนไม่ได้อยู่ในสถานะ RUN แต่แมวหน้าแรกต้องขยับตลอด
    this.homeTick = 0;

    // คิวท่าว่าง — อยู่ในตัว Game ไม่ใช่ในฟังก์ชันวาด เพราะมันคือ "สถานะ"
    // ที่ต้องเดินต่อทุกเฟรม ส่วนฟังก์ชันวาดควรอ่านอย่างเดียวไม่จำอะไร
    this.idleAt = 0;      // ท่าถัดไปในตาราง
    this.idleWait = 0;    // ยืนเฉย ๆ มากี่เฟรมแล้ว
    this.idleT = -1;      // เฟรมในท่าปัจจุบัน (-1 = ยังไม่ได้ทำท่าอะไร)

    // ท่าตอบตอนถูกแตะ — จำท่าล่าสุดไว้นอก this.react เพราะต้องจำข้ามการแตะ
    // (สุ่มท่าถัดไปห้ามซ้ำท่านี้) ส่วน react เกิดใหม่ทุกครั้งที่แตะ
    this.lastMove = null;
    // ของประกอบท่า (หัวใจ ประกาย zzz) — ลอยต่อได้แม้ท่าจบแล้ว จึงแยกจาก react
    this.homeFx = [];
    // เฟรมก่อนปากอ้าอยู่ไหม — ใช้หาจังหวะที่ปากเพิ่งเปิด ซึ่งคือจังหวะที่ต้องออกเสียง
    this.mouthWas = false;

    // ฉากห้องก่อนเริ่มวิ่ง — เป็นแค่ "โหมดวาด" ไม่ใช่สถานะเกม
    // สถานะยังเป็น READY อยู่ ระบบหยุด/นับคะแนน/อินพุตจึงไม่ต้องรู้จักมันเลย
    this.inRoom = false;

    // บ้านน้องแมว (src/catroom.js) — ไม่ใช่ null = กำลังเปิดอยู่ วาดแทนหน้าแรก
    // เป็นโหมดวาดเหมือน inRoom ไม่ใช่สถานะเกม main.js เป็นคนเปิด/ปิด
    this.catRoom = null;
  }

  /**
   * ตัวอักษรถัดไปที่ต้องเก็บ — null = ไม่ต้องวางแล้ว
   * Level เรียกฟังก์ชันนี้ตอนสร้างท่อน จึงวางเฉพาะตัวที่ผู้เล่นยังขาดจริง ๆ
   */
  nextLetterIndex() {
    if (this.bonus > 0 || this.letters >= WORD.length) return null;
    return this.letters;
  }

  /**
   * แตะสิ่งกีดขวางและหลุมไม่ได้ทั้งช่วงออกฤทธิ์และช่วงกะพริบ
   * ถ้าตัดฤทธิ์พร้อมกับที่เริ่มกะพริบ ผู้เล่นจะโดนชนตรงเฟรมที่เพิ่งเห็นสัญญาณ
   * ซึ่งรู้สึกเหมือนโดนโกง — สัญญาณเตือนต้องมาก่อนผลจริงเสมอ
   */
  get skillOn() {
    return this.skill > 0 || this.skillBlink > 0;
  }

  /** สกิลชุดใหม่: อมตะ + เหยียบหลุมได้ เฉพาะสกิลที่ตั้ง tune.invuln (เดิมทุกสกิลอมตะหมด) */
  get skillSafe() {
    return this.skillOn && !!this.skillDef.tune.invuln;
  }

  /**
   * สถานะเกจพุงอิ่มสำหรับปุ่มท่าพิเศษ (main.js updateSkillPad) — รูปแบบเดียวกับ talents.gauge() เดิม
   * active = กำลังออกฤทธิ์ · cool = กำลังกินให้เต็ม · ready = เต็มแล้ว กดใช้ได้
   */
  skillGauge() {
    if (this.weekly) return null;
    const sk = this.skillDef;
    const t = { id: sk.id, icon: sk.icon, name: sk.name, button: sk.button || sk.name, type: 'active' };
    if (this.skill > 0) return { state: 'active', ratio: this.skill / Math.max(1, sk.tune.active), t };
    if (this.belly >= BELLY.full && this.skillBlink <= 0) return { state: 'ready', ratio: 1, t };
    return { state: 'cool', ratio: this.belly / BELLY.full, t };
  }

  /**
   * กดใช้สกิล (ปุ่มท่าพิเศษ / E X Shift) — ต้องเกจพุงอิ่มเต็ม และไม่ได้ออกฤทธิ์/กะพริบอยู่
   * ฤทธิ์ที่เกิดทันทีตอนกด: กระโจน (leap) · ร้องคลื่น (shout) · ปิดยอดคอมโบ (cash) · กันชน (hits)
   */
  useSkill() {
    if (this.weeklyBoss) return this.state === STATE.RUN && this.weeklyBoss.tapAim();
    if (this.weekly) return false;
    if (this.state !== STATE.RUN || this.bonus > 0 || this.boxScene) return false;
    if (this.skill > 0 || this.skillBlink > 0 || this.belly < BELLY.full) return false;
    const tn = this.skillDef.tune;
    this.belly = 0;
    this.skill = tn.active;
    this.rainTick = 0;
    this.skyTrain = tn.trainEvery || 0;
    this.skyLane = 1;
    this.pulseT = tn.pulse ? tn.pulse.every : 0;   // ร้องทันทีที่กด
    this.skillHits = tn.hits || 0;
    if (tn.leap) {
      const p = this.player;
      p.vy = BELLY.leapV;
      p.jumps = 2;
      p.onGround = false;
      p.sliding = false;
      this.particles.dust(PLAYER_X + this.camera, GROUND_Y, 10);
    }
    if (tn.cash) {
      const pts = Math.round(this.combo * tn.cash * this.comboMult);
      this.treat += pts;
      this.noticeText = pts > 0 ? 'ฉลอง! +' + pts.toLocaleString('en-US') : 'ฉลอง!';
      this.notice = 90;
      this.combo = 0;
      this.comboMiss = 0;
      this.particles.burst(this.camera + PLAYER_X, this.player.y - 40, 26, 'letter', 7);
    }
    this.extras.onSkill();
    sfx.skill();
    this.syncMusic();
    return true;
  }

  /**
   * กำลัง "พุ่ง" อยู่ไหม — โลกเร็วขึ้น และชนของแล้วของกระเด็นแตก
   *
   * เดิมมีแหล่งเดียวคือต้นหญ้าแมว (boost) ตอนนี้สกิลฮีโร่ก็พุ่งได้ด้วย
   * รวมเป็นคำถามเดียว ทุกจุดที่เคยถาม boost (ความเร็วโลก ชนกระเด็น ของร่วงแตก
   * ผึ้งกระเด็น) จึงรองรับสกิลพุ่งเองโดยไม่ต้องรู้ว่ามีสกิลอยู่ในเกม
   * ติดสปีดพร้อมใช้สกิลพุ่ง = เร็วเท่าเดิม ไม่คูณซ้อนกัน (เป็นสถานะ ไม่ใช่ตัวคูณ)
   */
  get dashing() {
    return this.boost > 0 || (this.skill > 0 && this.skillDef.tune.dash);
  }

  /**
   * กำลังบินด้วยสกิลอยู่ไหม — เฉพาะช่วงออกฤทธิ์ ไม่รวมช่วงกะพริบ
   * ช่วงกะพริบคืนแรงโน้มถ่วงให้ร่วงลงมาเองแบบฟิสิกส์ปกติ (หลุมยังแข็งอยู่เพราะ skillOn)
   * จะได้ลงบนเนิน/พื้นลอยตรงนั้นได้ถูก ไม่ใช่ไหลลงไปหาพื้นราบที่อาจจมอยู่ในเนิน
   */
  get skillFlying() {
    return this.skill > 0 && !!this.skillDef.tune.fly && this.bonus <= 0;
  }

  /** ระยะเก็บของกินที่สกิลบวกให้ (บอลหิมะ: โตจาก grab[0] ไป grab[1] ตามเวลาที่ผ่านไป) */
  get skillGrab() {
    const g = this.skill > 0 && this.skillDef.tune.grab;
    if (!g) return 0;
    const p = 1 - this.skill / this.skillDef.tune.active;
    return g[0] + (g[1] - g[0]) * p;
  }

  /** ตัวคูณคะแนนของกินจากสกิล (อุ้งเท้าทองคำ = 2) — นอกช่วงออกฤทธิ์เป็น 1 */
  get skillTreatMult() {
    return this.skill > 0 ? this.skillDef.tune.treatMult || 1 : 1;
  }

  /** สกิลที่กำลังออกฤทธิ์อยู่ดูดของรอบตัวไหม (เต้น = ดูด / ฮีโร่ = ไม่ดูด ต้องพุ่งผ่านเอง) */
  get skillMagnet() {
    return this.skill > 0 && this.skillDef.tune.magnet;
  }

  /**
   * ตอนนี้เหยียบหลุมได้เหมือนพื้นแข็งรึยัง
   *
   * มีสองอย่างที่ทำให้หลุมหาย: ความสามารถประจำตัว กับไอเทมสปีด
   * รวมไว้ที่เดียวเพื่อให้ player.js ถามคำถามเดียว ไม่ต้องไล่เช็คทีละแหล่ง
   * เพิ่มของใหม่ที่ทำให้ข้ามหลุมได้ในอนาคต ก็มาต่อเงื่อนไขที่นี่ที่เดียว
   */
  /**
   * กำลังอยู่ในฉากฟ้าหรือยัง — ของที่ปูไว้บนฟ้าวาดได้เฉพาะตอนนี้เท่านั้น
   * ช่วงปลารับตัวกับพาลงเป็นฉากพื้น ถ้าเผลอวาดของบนฟ้าตอนนั้นจะทับกันสองชั้น
   */
  get skyScene() {
    return this.bonusPhase === 'fly';
  }

  get pitsSolid() {
    // แมวลอยไม่เคยแตะพื้น หลุมจึงไม่มีความหมายสำหรับมัน
    // หลังดึงขึ้นจากหลุม: หลุมแข็งจนตัวกระพริบหมด (ดู reviveGuard) — ขึ้นมาแล้วต้องไม่ร่วงซ้ำทันที
    return this.skillSafe || this.boost > 0 || this.big > 0 || this.talents.floating || this.reviveGuard;
  }

  /**
   * ตัวคูณขนาดตัวตอนนี้ — 1 = ปกติ, สูงสุด BIGCAN.scale ตอนโตเต็มที่
   *
   * ทุกอย่างที่เกาะตัวแมว (วงโล่ คลื่นดูด หลอดความสามารถ ฤทธิ์สมบัติ) ต้องอ่านค่านี้
   * ไม่งั้นมันจะยึดกล่องชนซึ่งไม่โตตามตัว แล้วไปโผล่ผ่ากลางตัวแมวตอนตัวใหญ่
   */
  get catScale() {
    // ปกติเริ่มที่ CAT_LOOK แต่ตอนโตเต็มที่ยังจบที่ BIGCAN.scale เท่าเดิม (ไม่คูณทับกัน)
    const s = CAT_LOOK + (BIGCAN.scale - CAT_LOOK) * this.bigK;
    // ตัวโตใหญ่มาก (3.45 เท่า) กระโดดแล้วหัวจะทะลุขึ้นไปทับแถบพลังด้านบนจอ
    // จึงย่อภาพลงตามความสูงที่ลอยอยู่ ให้หัวไม่เกิน BIGCAN.topRoom — เท้ายังอยู่ที่เดิม
    // ค่านี้ต่อเนื่องตามตำแหน่งตัว จึงย่อ/ขยายลื่น ๆ ระหว่างกระโดด ไม่กระตุก
    // บนพื้นที่ว่างเหนือหัวพอ = ใหญ่เต็มที่เสมอ
    const room = (this.player.y - BIGCAN.topRoom) / (BODY.standH + 6);
    return Math.max(CAT_LOOK, Math.min(s, room));
  }

  /**
   * ความ "โตเต็มที่" ตอนนี้ 0-1 — ใช้ทั้งขนาดตัวและจังหวะขา
   *
   * ค่อย ๆ ขยายตอนกินและค่อย ๆ ยุบก่อนหมดฤทธิ์ ไม่ใช่สลับขนาดทันที
   * ช่วงยุบสำคัญกว่าช่วงขยาย เพราะมันคือสัญญาณเดียวที่บอกว่า "กำลังจะหมดแล้ว"
   * ถ้าหดวูบตอนหมดพอดี ผู้เล่นที่กำลังพุ่งใส่สิ่งกีดขวางจะตายโดยไม่ทันตั้งตัว
   */
  get bigK() {
    if (this.big <= 0) return 0;
    const g = BIGCAN.grow;
    // ── ขาขยายนับจาก "เวลาที่โตมาแล้ว" ไม่ใช่จาก (frames - big) ──
    // สูตรเดิมอ่านความคืบหน้าจากตัวจับเวลาที่เหลือ พอเก็บกระป๋องซ้ำตอนยังโตอยู่
    // big ถูกตั้งกลับเป็นเต็ม ค่าที่คำนวณได้จึงเด้งกลับไปเป็น 0 = ตัวยุบเล็กวูบ
    // แล้วค่อยขยายใหม่ ทั้งที่ควรจะโตค้างไว้เฉย ๆ แล้วแค่ต่อเวลา
    // (กระป๋องเกิดห่างกันน้อยสุด 3.7 วินาที ส่วนฤทธิ์อยู่ 5 วินาที จึงเจอได้จริง)
    return Math.max(0, Math.min(1, this.bigGrow / g, this.big / g)) * (this.journey?.bigK ?? 1);
  }

  /**
   * จุดตัดสินใจเดียวว่าตอนนี้ควรเล่นเพลงอะไร
   *
   * เดิมสั่ง setMusicTrack กระจายอยู่หลายจุด ซึ่งชนกันแน่เมื่อสถานะซ้อนกัน
   * เช่นความสามารถกำลังทำงานอยู่แล้วเข้าโบนัสบนฟ้าพอดี — ใครสั่งทีหลังชนะ
   * ตอนนี้ทุกที่เรียก syncMusic() แล้วให้ฟังก์ชันนี้ตัดสินจากสถานะจริงแทน
   * ลำดับความสำคัญ: บนฟ้า > ความสามารถ > ปกติ
   */
  syncMusic() {
    if (this.state === STATE.READY) {
      // ฉากห้องก่อนเริ่มวิ่งต้องเงียบสนิท เหลือแค่เสียงน้องแมวร้องตอนพูด
      // เพลงหน้าแรกดังทับเสียงร้องจนฟังไม่ออกว่าน้องส่งเสียงอะไร
      // บ้านน้องแมวมีเพลงของตัวเอง (public/Music_room.mp3)
      if (this.handoff || this.weekly) return;      // กำลังเริ่มด่าน / ต่อเข้าด่านถัดไป (stage-journey.js) ไม่ใช่กลับหน้าแรก — start() สั่งเพลงของด่านเองต่อจากนี้
      // หน้าที่เปิดทับหน้าแรกอยู่มีเพลงของตัวเอง (pageSong — main.js บอกมา ดู PANEL_SONG)
      setMusicTrack(this.catRoom ? 'room' : this.inRoom ? SILENT : this.pageSong ? 'page-' + this.pageSong : 'home');
    } else if (this.weeklyBoss) {
      const { boss } = this.weeklyBoss.state, own = this.scene.track?.startsWith('page-') && this.scene.track;      // สนามที่มีเพลงของตัวเองใช้เพลงเดียวทั้งไฟต์
      setMusicTrack(this.weekly.outcome || boss.state === 'defeat' ? SILENT : own || (boss.rage ? 'stumpRage' : 'stump'));
    } else if (this.weekly?.stage.boss && this.journey?.trip) {
      setMusicTrack(SILENT);      // เพิ่งผ่านประตูเข้ามา บอสยังไม่โผล่ — เพลงของสนามขึ้นต้นพร้อมบอส (callBoss)
    } else if (this.mini?.live && this.mini.tune !== 'stage') setMusicTrack(this.mini.tune === 'hush' ? SILENT : 'page-' + this.mini.constructor.SONG);      // มินิเกมกลางด่านมีเพลงของตัวเอง · บอสมาขู่ = เงียบ
    else if (this.bonus > 0) setMusicTrack(this.scene.bonusTrack);
    else if (this.skill > 0) setMusicTrack(this.skillDef.tune.music);
    // เพลงประจำแมพ — ด่านที่ยังไม่ได้ประกาศ track ไว้ใช้เพลงกลางเหมือนเดิม
    // ปล่อยให้ตกกลับไป 'main' แทนที่จะบังคับให้ทุกด่านต้องมีเพลงของตัวเอง
    else setMusicTrack(this.scene.track || 'main', this.mini?.tune === 'stage' ? 'soft' : undefined);
  }

  reset(week = null, saved = null) {
    this.cancelGameOver();
    // saved = ของที่ถือเข้าด่าน (weekly-save.js / save ของด่านก่อน) · null = เริ่มการผจญภัยใหม่
    this.weekly = week ? new WeeklyAdventure(week, saved) : null;
    this.weeklyBoss = null;
    if (this.mini) setMusicFade(1);      // ออกกลางมินิเกมตอนเพลงยังเบาอยู่
    this.mini = null;         // ฉากมินิเกมในด่านประจำสัปดาห์ (banana-shuffle-scene.js)
    this.starTray = null;     // แถบดาวของด่านประจำสัปดาห์ (render/star-tray.js)
    this.fish = null;         // โหลเก็บปลาของด่านประจำสัปดาห์ (fish-train.js) — ตัวคลาสมากับ loadWeeklyParts ใน main.js
    this.clockOff = 0;        // เวลาที่ไม่นับบนนาฬิกา (ช่วงมินิเกม)
    // อ่านด่านใหม่ทุกครั้งที่รีเซ็ต ผู้เล่นอาจเพิ่งเลือกด่านอื่นจากหน้าแรก
    // ด่านที่เลือกจากหน้าแรก = "ฉากเริ่มต้น" ของตานี้ ไม่ใช่ฉากเดียวทั้งตา
    // ครบเวลาแล้วจะไล่ไปฉากถัดไปเอง (ดู updateScene)
    this.stage = this.weekly ? stageById(this.weekly.stage.scene) : getStage();
    this.sceneIndex = 0;
    this.scene = this.stage;          // ฉากที่กำลังวิ่งอยู่จริง
    this.nextScene = null;            // ฉากปลายทางระหว่างไล่สี (null = ไม่ได้กำลังเปลี่ยน)
    this.fade = 0;                    // เฟรมที่ไล่สีไปแล้ว
    this.nextSceneAt = SCENE.frames;  // ครบเมื่อไหร่ถึงเปลี่ยนฉาก
    // ทางเชื่อมระหว่างฉาก — ตั้งเป็น -Infinity แปลว่า "ตอนนี้ไม่ได้อยู่บนทางเชื่อม"
    // ใช้ค่านี้แทน null เพราะ onBridge เทียบด้วย < ตรง ๆ ได้เลยโดยไม่ต้องเช็ค null ก่อน
    this.bridgeAt = -Infinity;
    this.bridgeEnd = -Infinity;
    this.gate = null;   // ทางเข้าด่านที่กำลังวิ่งผ่าน (GateRun) — null = ไม่ได้อยู่ในทางเข้า
    // ภาพทางเข้าบางแบบมีชั้นแคชขนาดใหญ่ (พุ่มดอกไม้) — สร้างตอนเริ่มรอบซึ่งยังไม่มีอะไรให้หลบ
    // ดีกว่าไปสร้างตอนตัดสินใจเปลี่ยนฉาก ซึ่งผู้เล่นอาจกำลังกระโดดข้ามของอยู่
    if (!this.handoff) for (const def of GATE_LIST) warmGateArt(def, this.renderScale);
    this.clearedScenes = 0;           // ผ่านด่านย่อยไปกี่ฉากแล้วในตานี้
    // ผ่านด่านไหนไปกี่ครั้งในตานี้ { space: 1, ... } — จบตาแล้วส่งเข้า stats.js
    // ภารกิจปลดสกิลประจำด่านนับจากตรงนี้ (ดู skills.js)
    this.clears = {};

    this.pal = this.stage.palette;
    this.best = this.weekly ? 0 : loadBest(this.stage.id);
    // สถิติก่อนตานี้ — หน้าสรุปเอาไปโชว์เป็น "สถิติเดิม" ตอนทำสถิติใหม่ได้
    // ต้องเก็บแยกไว้ เพราะ this.best ถูกทับด้วยคะแนนใหม่ตั้งแต่ตอนตาย
    this.prevBest = this.best;
    this.level.reset(this.weekly?.route ?? Level.routeFor(this.stage), this.stage.theme, !this.weekly && Level.loops(this.stage));
    if (this.weekly) {
      this.weekly.place(this.level.routeSpan.from);
      if (this.stage.backdrop === 'banana') warmBananaArt();   // วาดภาพฉากเก็บไว้ก่อนออกวิ่ง ไม่ให้สะดุดกลางทาง
      if (this.stage.backdrop === 'jungle') warmJungleArt();
      if (this.stage.backdrop === 'river') warmRiverArt();
      if (this.stage.backdrop === 'valley') warmValleyArt();
      this.minigames?.[this.weekly.minigame?.id]?.warm?.();
    }
    this.armSceneClock(this.stage);
    this.level.nextLetter = () => this.nextLetterIndex();

    this.state = STATE.READY;

    // ลำดับ "ให้หัวใจ" ที่กำลังเล่นอยู่ — null คือไม่ได้เล่นอยู่
    // ล้างที่นี่ด้วย เพราะคนกดเล่นระหว่างแอนิเมชันยังเล่นไม่จบได้เสมอ
    // ถ้าไม่ล้าง หัวใจจะค้างลอยทับฉากด่านจริง แล้วท่านั่งจะทับท่าวิ่ง
    // ส่วนของขวัญที่ค้างอยู่ไม่หาย — main.js จ่ายให้เองตอนเริ่มรอบ (ดู settleLove)
    this.love = null;
    // ท่าตอบตอนถูกแตะก็ต้องล้างด้วยเหตุผลเดียวกัน — ท่านอนตะแคงที่ค้างอยู่
    // จะกลายเป็นน้องวิ่งตะแคงข้างไปทั้งด่าน
    this.react = null;
    this.homeFx = [];
    this.reviveGuard = false;   // อมตะหลังดึงขึ้นจากหลุม (ดู revive) — ตาใหม่ต้องเริ่มแบบปกติ
    // ตัวจำสถานะปากต้องล้างด้วย ไม่งั้นรอบหน้าที่กลับมาล็อบบี้ จะค้างว่าปากยังอ้าอยู่
    // แล้วกลืนเสียงแรกของท่าถัดไปหนึ่งครั้ง
    this.mouthWas = false;

    this.camera = 0;
    this.speed = SPEED.run;   // คงที่ตลอดรอบ ระยะกระโดดจึงเท่าเดิมเสมอ
    this.distance = 0;
    // สะสมคะแนนตรง ๆ ไม่นับจำนวนเม็ด เพราะของเก็บมีหลายราคาแล้ว
    this.treat = 0;
    this.score = 0;
    this.shake = 0;
    this.tick = 0;
    this.shielded = false;
    this.magnet = 0;      // เฟรมที่แม่เหล็กยังทำงานเหลืออยู่
    this.letters = 0;     // เก็บตัวอักษร SPEEDCAT ได้กี่ตัวแล้ว
    this.bonus = 0;       // เฟรมที่เหลือของโหมดโบนัส (0 = ไม่ได้อยู่ในโบนัส)
    this.bonusPhase = '';
    // กล้องของ "ฉากฟ้า" ระหว่างโบนัส — เดินหน้าแทน this.camera ซึ่งถูกแช่ไว้ทั้งช่วง
    // ด่านข้างล่างจึงค้างอยู่ที่เดิม แล้วปลาพาลงมาส่งจุดเดิมที่ขึ้นไปพอดี
    this.bonusCam = 0;
    this.catMood = '';
    this.bonusTreats = [];
    this.bonusMagnets = [];
    // ตำแหน่งปลาเก็บเป็นพิกัดจอ ไม่ใช่พิกัดโลก เพราะมันเกาะอยู่กับตัวแมว
    // ซึ่งตรึงอยู่ที่ PLAYER_X ตลอด ไม่ต้องแปลงกลับไปกลับมาให้ยุ่ง
    this.fishX = VIEW.W + 140;
    this.fishY = GROUND_Y - 60;
    this.fishDir = -1;
    this.flash = 0;        // ความเข้มแสงวาบตอนสลับฉาก 0-1
    this.flashInk = false; // true = วาบดำ (ขากลับ) / false = วาบขาว (ขาขึ้น)

    // ความสามารถประจำตัว (สกิล): ชาร์จ → ออกฤทธิ์ → กะพริบ → ชาร์จใหม่
    // อ่านสกิลที่ติดตั้งใหม่ทุกตา เหมือนพรสวรรค์ — เปลี่ยนในเมนูแล้วมีผลตาถัดไป
    this.skillDef = getEquippedSkill();
    this.charge = 0;       // เฟรมที่ชาร์จไปแล้ว
    this.skill = 0;        // เฟรมที่เหลือของช่วงออกฤทธิ์
    this.belly = 0;        // เกจพุงอิ่ม (ของกินที่กินไปตั้งแต่ใช้สกิลครั้งล่าสุด · เต็มที่ BELLY.full)
    this.skillHits = 0;    // บอลหิมะ: กันชนได้อีกกี่ครั้ง
    this.skillBlink = 0;   // เฟรมที่เหลือของช่วงกะพริบ (ยังอมตะ)
    this.rain = [];        // เม็ดที่โปรยลงมา
    this.skyLane = 1;      // ระดับบินของสกิลบิน (ดัชนีใน tune.lanes) — เริ่มกลาง
    this.skyTrain = 0;     // เฟรมสะสมก่อนปล่อยขบวนขนมถัดไป (สกิลบิน)
    this.skyMods = false;  // สกิลบินกำลังยืม mods ของตัวละครอยู่ไหม (ต้องคืนตอนเลิก)
    this.pulseT = 0;       // เฟรมสะสมก่อนคลื่นเสียงลูกถัดไป (สกิลคริสตัล)
    this.pulseR = -1;      // รัศมีคลื่นที่กำลังวิ่งอยู่ (px) — ติดลบ = ไม่มีคลื่น
    this.boost = 0;        // เฟรมที่เหลือของสปีดจากต้นหญ้าแมว
    this.big = 0;          // เฟรมที่เหลือของช่วงตัวโตจากอาหารกระป๋อง
    this.revives = 0;      // ดึงขึ้นจากหลุมไปแล้วกี่ครั้งในตานี้ — คุมราคาครั้งถัดไป
    this.bigGrow = 0;      // โตมาแล้วกี่เฟรม ใช้คุมขาขยาย (ดู bigK)
    this.glide = false;
    this.stepAcc = 0;      // เศษเวลาที่ยังไม่ครบหนึ่งก้าวฟิสิกส์
    this.syncMusic();      // เผื่อรอบก่อนจบตอนกำลังออกฤทธิ์หรืออยู่บนฟ้า
    this.invuln = 0;
    // แมวเก้าชีวิต (แทนหลอดพลังไหล — ดู LIVES ใน config.js) · hp เหลือไว้ให้โค้ดเก่าที่ยังอ่าน (ไม่ได้ใช้ตัดสินแล้ว)
    this.lives = this.weekly ? this.weekly.lives : LIVES.max;
    this.lifeLost = 0;     // เฟรมนับถอยหลังของแอนิเมชันหัวใจแตกบน HUD
    this.heartFx = null;   // หัวใจคืนกำลังบินกลับช่อง { t, src: {x, y, world}, slot } — HUD วาด (drawHeartFx)
    this.hp = HEALTH.max;
    // คอมโบความอร่อย (ดู COMBO)
    this.combo = 0;
    this.comboBest = 0;
    this.extras?.reset();
    this.comboMiss = 0;    // ของกินที่หลุดผ่านตัวไปติดกันตั้งแต่ชิ้นที่เก็บล่าสุด
    this.comboPop = 0;     // เฟรมเด้งของตัวเลขคอมโบบน HUD
    this.comboBreak = 0;   // เฟรมนับถอยหลังของ "คอมโบหลุด" บน HUD
    this.dying = 0;   // นับเฟรมที่พลังแตะศูนย์แล้วแต่ยังไม่ตาย
    this.hurtFlash = 0;
    this.notice = 0;                          // เฟรมที่เหลือของข้อความแจ้งเตือน
    this.noticeText = '';                     // ข้อความที่จะโชว์ (ขวดพลัง / ผ่านด่าน)
    this.nextFallerAt = FALLER.everyFrames;   // ของร่วงชิ้นแรกของฉาก
    this.nextHazardAt = HAZARD.everyFrames;   // อันตรายที่ขยับได้ชิ้นแรก
    // เข้าหน้าแรกใหม่ให้ยืนตั้งหลักก่อนเสมอ ไม่ใช่โผล่มากลางท่าที่ค้างจากรอบก่อน
    this.idleWait = 0;
    this.idleT = -1;
    this.homeProp = null;

    this.player.reset();
    // ท่าวิ่งตัวใหม่ (cat2-run.js) มีสถานะของตัวเอง (จังหวะขา ตีลังกา ประกายจากชุด) — เริ่มใหม่ทุกตา
    this.runAnim = createRunAnim();
    this.runAnimTick = null;
    this.runAnimR = null;
    this.particles.clear();
    // อ่านสมบัติที่ติดตั้งไว้ใหม่ทุกตา ผู้เล่นอาจเพิ่งสลับชุดจากหน้าเลือกด่าน
    this.treasures.reset();
    // พรสวรรค์ก็อ่านใหม่ทุกตาด้วยเหตุผลเดียวกัน แล้วผูกตัวปรับการเคลื่อนที่เข้ากับตัวละครทันที
    // Weekly ยังไม่รวมสกิล/พรสวรรค์ (ผู้ใช้ 28 ธ.ค.) — ทุกด่านวิ่งด้วยตัวน้องค่ากลาง
    this.talents.reset(this.player, !this.weekly);

    // ── กล่องน้องแมว ──
    // รอบนี้จะเจอไหม main.js ตัดสินตอนกดเล่น (cats.js rollFind) แล้วฝากไว้ที่ pendingBox
    // Game ไม่รู้จักเลเวลผู้เล่นหรือจำนวนน้องในบ้าน — รู้แค่ "รอบนี้มีกล่องไหม ตั้งที่ไหน"
    this.boxPlan = null;      // { at: เฟรมที่เริ่มหาที่ตั้ง, breed, sex }
    this.boxFound = null;     // พบแล้ว = แผนเดิม (main.js อ่านตอนจบรอบ)
    this.rider = null;        // ลูกแมวในเป้อุ้มบนหลังน้อง (หลังฉากพบน้อง)
    this.boxScene = null;     // ฉากพบน้อง — โลกหยุดชั่วคราว (ดู stepBoxScene)
    this.boxRetry = 0;
    this.level.wantBox = () => this.needBox(240);
    this.level.boxPlaced = () => {};
    this.level.ensureAhead(this.camera);
  }

  /** ยังต้องตั้งกล่องอยู่ไหม — lead = ยอมให้ท่อนที่ออกแบบไว้วางล่วงหน้าได้กี่เฟรม */
  needBox(lead = 0) {
    return !!this.boxPlan && !this.boxFound && !this.level.boxes.length
      && this.tick >= this.boxPlan.at - lead;
  }

  /**
   * กล่องหนึ่งเฟรม: ถึงเวลาแล้วหาที่ตั้ง / วิ่งผ่านกล่อง = พบน้อง / ลูกแมววิ่งตาม
   * วิ่งผ่านก็พบเลย ไม่ต้องกระโดดเก็บ — กล่องหายาก ต้องพลาดไม่ได้
   */
  updateCatBox(dt) {
    if (this.needBox() && this.bonus <= 0 && !this.gate) {
      this.boxRetry -= dt;
      if (this.boxRetry <= 0) {
        // ตั้งไว้นอกจอขวา ผู้เล่นจะเห็นกล่องวิ่งเข้ามาหา ไม่ใช่โผล่ตรงหน้า
        if (!this.level.spawnBox(this.camera + VIEW.W + 40)) this.boxRetry = 30;
      }
    }
    // วิ่งมาถึงหน้ากล่อง = หยุดเล่นฉากพบน้อง (รอให้เท้าแตะพื้นก่อน ฉากจะได้เริ่มจากท่ายืน
    // ถ้าวิ่งเลยไปไกลแล้วยังลอยอยู่ ก็เริ่มเลย กล่องหายาก ห้ามพลาด)
    // ── พบกล่องตอนกล่องเลื่อนมาถึงกลางจอ ──
    // โลกหยุด แล้วน้องวิ่งต่อไปหยุดหน้ากล่องเอง (ดู stepBoxScene ช่วง walk) — ฉากทั้งหมดจึงเล่นกลางจอ
    // ไม่ใช่ชิดขอบซ้ายตรงจุดวิ่งปกติ และไม่ใช่วาร์ป: ตัวน้องเลื่อนไปจริงทีละเฟรมด้วยท่าวิ่ง
    const px = this.camera + PLAYER_X + this.player.ox + 24;
    const mid = this.camera + VIEW.W / 2 + BOX_STAND;
    for (const b of this.level.boxes) {
      if (b.got) { b.open = Math.min(1, b.open + 0.08 * dt); continue; }
      if (b.x > mid && px < b.x - BOX_STAND) continue;
      // รอเท้าแตะพื้นก่อน ฉากจะได้เริ่มจากท่าวิ่งบนพื้น — ถ้าลอยเลยกล่องไปแล้วก็เริ่มเลย ห้ามพลาด
      if (!this.player.onGround && px < b.x + 60) continue;
      b.got = true;
      this.boxFound = this.boxPlan;
      // ระยะที่ต้องวิ่งไปหยุดหน้ากล่อง (พิกัดจอ) — กล่องเลยตัวไปแล้ว = ไม่ต้องเดิน
      const go = Math.max(0, b.x - BOX_STAND - px);
      this.boxScene = { t: 0, box: b, kit: null, walk: go };
      this.player.setSlide(false);
      this.player.sliding = false;   // ฉากเริ่มจากท่ายืนเสมอ (อัปเดตตัวละครหยุดระหว่างฉาก จึงต้องตั้งเอง)
      this.notice = 150;
      this.noticeText = 'พบน้องแมวในกล่อง!';
    }
  }

  /**
   * ฉากพบน้อง (เฟรมนับจาก boxScene.t) — โลกทั้งโลกหยุด มีแค่ฉากนี้ที่ขยับ
   *   0-40     น้องสะดุ้งตาโต กระโดดตัวลอยนิด ๆ มี "!" เหนือหัว
   *   40-64    ฝากล่องเด้งเปิด ลูกแมวโผล่พรวด "จ๊ะเอ๋!" (เด้งเกินแล้วดึงกลับ)
   *   64-130   ลูกแมวตาแป๋วเป็นประกาย ร้องดีใจ หัวใจลอย — ดีใจที่มีคนรับเลี้ยง
   *   130-162  ลูกแมวกระโดดโค้งขึ้นขี่คอน้อง
   *   162-188  ขี่คอแล้วดุ๊กดิ๊กเข้าที่ น้องยิ้ม → วิ่งต่อพร้อมกัน
   */
  stepBoxScene(dt) {
    const sc = this.boxScene;
    // ── ช่วงวิ่งเข้าหากล่อง ── โลกหยุดแล้ว ตัวน้องวิ่งไปข้างหน้าเอง (ox) ด้วยความเร็ววิ่งปกติ
    // ชะลอช่วงท้ายให้หยุดนุ่ม ๆ หน้ากล่อง แล้วค่อยเริ่มฉากจริง (t ยังไม่เดิน)
    if (sc.walk > 0) {
      const p = this.player;
      const v = Math.max(1.6, Math.min(this.speed, sc.walk * 0.12)) * dt;
      const step = Math.min(sc.walk, v);
      p.ox += step;
      sc.walk -= step;
      p.runPhase += step * 0.06;
      p.tailLag += (0.4 - p.tailLag) * 0.1 * dt;
      return;
    }
    const prev = sc.t;
    sc.t += dt;
    const t = sc.t;
    const at = (f) => prev < f && t >= f;
    const b = sc.box;
    if (b.open < 1 && t > 40) b.open = Math.min(1, b.open + 0.12 * dt);

    // ── รูปทรงตัวต้องคลายกลับเป็นปกติ ── (ปัญหาเดียวกับช่วงโบนัสปลา ดู updateBonus)
    // squash คือสปริงยืด/แบนที่ Player.update คลายกลับทุกเฟรม แต่ระหว่างฉากนี้ไม่ได้เรียก
    // ค่าที่ค้าง ณ วินาทีที่เจอกล่อง (เพิ่งลงพื้น = แบนบวม / เพิ่งถีบขึ้น = ยืดหด) จึงถูกแช่ทั้งฉาก
    // คลายด้วยสปริงตัวเดียวกับตอนวิ่ง หางกับความเอียงก็คลายกลับด้วย
    const p = this.player;
    p.squash += (0 - p.squash) * 0.16 * dt;
    p.tailLag += (0 - p.tailLag) * 0.12 * dt;
    if (p.tilt) p.tilt += (0 - p.tilt) * 0.2 * dt;
    if (at(1)) sfx.startle();
    if (at(40)) { sfx.bubblePop(); this.particles.burst(b.x, GROUND_Y - 40, 14, 'letter', 5); }
    if (at(46)) sfx.trill();
    if (at(80)) sfx.chirp();
    if (at(108)) sfx.mew();
    if (at(130)) sfx.bounce();
    if (at(162)) { sfx.purr(); this.particles.burst(this.camera + PLAYER_X + 20, this.player.y - 70, 10, 'letter', 3); }
    if (t >= 188) {
      this.boxScene = null;
      this.rider = { t: 0 };
      // วิ่งต่อแล้วค่อย ๆ ถอยกลับจุดวิ่งปกติ (ox → 0) ไม่ใช่วาร์ปกลับซ้ายทันที
      this.boxReturn = true;
      this.invuln = Math.max(this.invuln, 60);   // กันชนของทันทีที่ออกตัวต่อ
    }
  }

  /**
   * เป้อุ้มลูกแมวเป็นชั้นหลัง/หน้าของ drawPlayer (fx.back / fx.front) — วาดในพิกัดตัวน้อง
   * จึงเอียง หมุน ยืดตามตัวทุกท่า ทั้งตอนวิ่ง ตอนโบนัสขี่ปลา และตอนใช้สกิล
   */
  carrierFx() {
    if (!this.riding) return {};
    const skin = this.kittenSkin();
    const t = this.boxScene ? this.boxScene.t : this.tick;
    const land = this.boxScene ? 1 - Math.min(1, (this.boxScene.t - 162) / 26) : 0;
    const phase = this.player.runPhase;
    return {
      // ลูกแมวในเป้อยู่หลังตัวน้องหลัก (ผู้ใช้เลือกแบบนี้ หลังลองให้อยู่หน้าสุดแล้วบังตัวหลักมากไป)
      back: (c, feetY, sliding) => drawCarrierBack(c, feetY, sliding, skin, t, phase, land),
      front: (c, feetY, sliding) => drawCarrierFront(c, feetY, sliding),
    };
  }

  /** ลูกแมวอยู่ในเป้บนหลังไหม (ใช้ทั้งตอนวิ่งและช่วงท้ายฉากพบน้อง) */
  get riding() {
    return !!this.rider || (this.boxScene && this.boxScene.t >= 162);
  }

  /** ภาพลูกแมว: พันธุ์ที่สุ่มไว้ วัยลูกแมว (age = baby) */
  kittenSkin() {
    const p = this.boxPlan;
    if (!p) return null;
    if (!this.kittenView || this.kittenView.palette !== p.breed) {
      this.kittenView = { ...skinById(p.breed), palette: p.breed, age: 'baby', noPhoto: true, face: FACES[p.face] || null };
    }
    return this.kittenView;
  }

  start(week = null, createWeeklyBoss = null, saved = null) {
    this.weekly?.finish('quit');
    this.reset(week, saved);
    this.boxPlan = this.weekly ? null : this.pendingBox || null;
    this.pendingBox = null;
    this.state = STATE.RUN;
    if (this.weekly) {
      this.score = this.weekly.score;
      const { boss } = this.weekly.stage;
      if (boss && createWeeklyBoss) this.weeklyBoss = createWeeklyBoss(this, boss);
      this.starTray = boss ? null : new StarTray(this.weekly);
      if (!boss && this.FishTrain) this.fish = new this.FishTrain(this, { plan: this.weekly.fishPlan() });
    }
    // ต้องเรียกซ้ำหลังตั้ง RUN — reset() รันตอน state ยังเป็น READY
    // ถ้าไม่เรียก เพลงหน้าแรกจะค้างเล่นต่อไปทั้งที่เริ่มวิ่งแล้ว
    if (this.weekly) rewindTrack(this.scene.track);
    this.syncMusic();
    if (!this.handoff) this.journey?.begin();
  }

  // ── อินพุต ─────────────────────────────────────────────────

  jump() {
    if (this.state !== STATE.RUN || this.boxScene || this.journey?.locked) return;
    if (this.mini?.live) return void this.mini.jump?.();     // มินิเกมที่เล่นด้วยปุ่มกระโดด (เถาวัลย์ด่าน 2)
    if (this.weeklyBoss) return this.weeklyBoss.action();

    // ระหว่างโบนัส ปุ่มเดียวกันเปลี่ยนหน้าที่เป็น "ตีปีก" ไม่ใช่กระโดด
    // คุมได้เฉพาะช่วงลอยอยู่แล้ว ช่วงทะยานขึ้นกับร่อนลงเป็นแอนิเมชันล้วน
    if (this.bonus > 0) {
      if (this.bonusPhase !== 'fly') return;
      this.player.vy = BONUS.flapV;
      this.particles.dust(PLAYER_X + this.camera, this.player.y + 16, 4);
      sfx.jump();
      return;
    }

    // สกิลบิน: ปุ่มกระโดด = ขึ้นหนึ่งระดับ (มาก่อนพรสวรรค์ — ระหว่างบินสกิลเป็นเจ้าของตัว)
    if (this.skillFlying) {
      this.shiftSkyLane(+1);
      return;
    }

    // พรสวรรค์บางใบยืมปุ่มกระโดดไปทำอย่างอื่น (แมวลอยใช้เปลี่ยนระดับ)
    if (this.talents.onJumpPress(this)) return;

    const kind = this.player.jump();
    if (kind === 'held') {
      // กดรัว: ชั้นถัดไปรอแรงพุ่งลดก่อน แล้วปล่อยเองผ่าน pendingJump (ดู "กดรัว = ล็อกจังหวะ" ใน player.js)
    } else if (kind === 'extra') {
      // จังหวะที่เพิ่มมาจากพรสวรรค์ — ประกายสีทองคนละสีกับชั้นสอง ให้รู้ว่าเป็นของพิเศษ
      const b = this.player.box;
      this.particles.burst(b.x + this.camera + b.w / 2, this.player.y - 10, 12, 'letter', 4.5);
      sfx.double();
    } else if (kind === 'single') {
      this.particles.dust(PLAYER_X + 12 + this.camera, GROUND_Y, 6);
      sfx.jump();
    } else if (kind === 'double') {
      this.particles.burst(PLAYER_X + 20 + this.camera, this.player.y - 10, 8, 'mint', 3);
      sfx.double();
    } else if (this.treasures.tryExtraJump(this)) {
      // กระโดดหมดสิทธิ์แล้ว แต่ลูกโป่งพร้อมใช้ — ยกให้อีกครั้ง
      // ทำที่นี่ไม่ใช่ใน player.js เพื่อให้ตัวละครไม่ต้องรู้จักระบบสมบัติเลย
      this.player.vy = PHYSICS.doubleJumpV;
      this.particles.burst(PLAYER_X + 20 + this.camera, this.player.y - 10, 10, 'letter', 4);
      sfx.double();
    }
    // หมดทุกสิทธิ์แล้ว = ไม่นับ ต้องแตะพื้นแล้วกดใหม่ (ผู้ใช้ 27 พ.ย. · ดู player.js)
  }

  setSlide(on, repeat = false) {
    if (this.state !== STATE.RUN || this.boxScene || this.journey?.locked) return;
    if (this.mini?.live) return void this.mini.slide?.(on);  // แพด่าน 3 ใช้ปุ่มหมอบด้วย
    if (this.weeklyBoss) return repeat ? undefined : this.weeklyBoss.slide(on);
    // สกิลบิน: กดหมอบ = ลงหนึ่งระดับ ปล่อยปุ่มไม่ทำอะไร (ไม่ส่งต่อให้ตัวละครหมอบกลางฟ้า)
    if (this.skillFlying) {
      if (on) this.shiftSkyLane(-1);
      return;
    }
    // แมวลอย: กดหมอบตอนอยู่สูง = ลดระดับ ไม่ใช่หมอบ
    if (this.talents.onSlide(this, on)) return;
    this.player.setSlide(on);
  }

  /** เปลี่ยนระดับบินของสกิลบิน — ชนเพดาน/พื้นแล้วไม่ทำอะไร (ไม่มีเสียงผิดให้รำคาญระหว่างบินรัว ๆ) */
  shiftSkyLane(dir) {
    const lanes = this.skillDef.tune.lanes;
    const to = Math.max(0, Math.min(lanes.length - 1, this.skyLane + dir));
    if (to === this.skyLane) return;
    this.skyLane = to;
    const b = this.player.box;
    this.particles.burst(b.x + this.camera + b.w / 2, b.y + b.h / 2, 6, 'mint', 3);
    sfx.jump();
  }

  /**
   * สกิลบินยืมโหมดลอยของตัวละคร (mods.laneY ตัวเดียวกับพรสวรรค์แมวลอย)
   * เรียกทุกเฟรมหลังพรสวรรค์เขียน mods ของมันเสร็จ สกิลจึงทับได้ชั่วคราวโดยไม่แก้ talent-run.js
   * เลิกบินแล้วให้พรสวรรค์เขียน mods ของมันคืนหนึ่งครั้ง — ไม่ติดพรสวรรค์ก็ได้ค่าปกติ
   * (ตอนไม่ติดพรสวรรค์ talent-run ไม่เขียน mods ทุกเฟรม ถ้าไม่คืนเอง ตัวจะลอยค้าง)
   */
  applySkyMods() {
    const m = this.player.mods;
    if (this.skillFlying) {
      const tn = this.skillDef.tune;
      m.laneY = tn.lanes[this.skyLane];
      m.laneEase = tn.flyEase;
      this.player.slideHeld = false;
      this.skyMods = true;
    } else if (this.skyMods) {
      this.skyMods = false;
      this.talents.writeMods(this.player, this.bonus > 0);
    }
  }

  /** ปล่อยปุ่มกระโดด — ใช้กับพรสวรรค์ที่ต้องกดค้าง (ร่อน / บังคับกลางอากาศ) */
  jumpRelease() {
    if (!this.weeklyBoss) this.talents.onJumpRelease();
  }

  /** ปุ่มท่าพิเศษของพรสวรรค์ */
  useTalent() {
    if (this.state !== STATE.RUN || this.journey?.locked) return false;
    return this.talents.useSkill(this);
  }

  // ── หยุด/เล่นต่อ ───────────────────────────────────────────
  // update() มี `if (this.state !== STATE.RUN) return` อยู่แล้ว
  // แค่เปลี่ยน state เกมก็หยุดเอง ส่วน draw() ยังวาดเฟรมค้างไว้ตามปกติ

  pause() {
    if (this.state !== STATE.RUN) return false;
    this.state = STATE.PAUSE;
    return true;
  }

  resume() {
    if (this.state !== STATE.PAUSE) return false;
    this.state = STATE.RUN;
    // ปล่อยหมอบทิ้ง เพราะถ้าปล่อยนิ้ว/คีย์ตอนหยุดอยู่ setSlide จะถูกบล็อก
    // ไม่งั้นกลับมาเล่นต่อแล้วแมวหมอบค้างโดยไม่ได้กดอะไร
    this.player.setSlide(false);
    this.talents.onJumpRelease();
    this.talents.slideHeld = false;
    return true;
  }

  // ── ลูปอัปเดต ──────────────────────────────────────────────

  update(dt) {
    if (this.state === STATE.DEAD) {
      if (!this.weekly || this.weekly.outcome === 'lost') this.player.updateDead(dt);
      this.shake *= 0.88;
      this.hurtFlash = Math.max(0, this.hurtFlash - 0.06 * dt);
      this.particles.update(dt);
      return;
    }
    if (this.state === STATE.READY) {
      // บ้านน้องแมวเปิดอยู่ — ห้องมีนาฬิกากับตัวละครของตัวเอง หน้าแรกข้างหลังพักไว้
      if (this.catRoom) {
        this.catRoom.update(dt);
        return;
      }
      this.homeTick += dt;
      this.stepLove(dt);
      this.stepReact(dt);
      this.stepHomeFx(dt);
      this.stepIdle(dt);
      this.stepVoice();
    }
    if (this.state !== STATE.RUN) return;
    const J = this.journey, trip = !!J?.busy;      // trip = กำลังเดินทางระหว่างด่าน (stage-journey.js)
    if (this.weeklyBoss) { if (J?.finale) return J.stepFinale(dt); this.weeklyBoss.update(dt); if (trip) J.step(dt); return; }

    // ฉากพบน้องในกล่อง — โลกหยุดทั้งโลก (ไม่เลื่อน ไม่ชน ไม่นับเวลาด่าน) จนฉากจบ
    if (this.boxScene) {
      this.stepBoxScene(dt);
      this.particles.update(dt);
      if (this.notice > 0) this.notice -= dt;
      return;
    }
    if (this.rider) this.rider.t += dt;
    // หลังฉากพบน้อง: ตัวน้องอยู่กลางจอ ค่อย ๆ ไหลกลับจุดวิ่งปกติ (ox → 0) ราว 2 วินาที
    if (this.boxReturn) {
      const p = this.player;
      p.ox = Math.max(0, p.ox - 2.4 * dt);
      if (p.ox <= 0) this.boxReturn = false;
    }

    this.tick += dt;
    if (this.invuln > 0) this.invuln -= dt;
    // ── อมตะหลังดึงขึ้นจากหลุม ── ครอบทั้งชนและหลุม จบพร้อมกับที่ตัวเลิกกะพริบ (invuln หมด)
    // ถ้ากะพริบจะหมดตอนยืนอยู่เหนือหลุมพอดี ยืดไปจนพ้นปากหลุม — ไม่งั้นหมดกลางอากาศแล้วร่วงอยู่ดี
    if (this.reviveGuard) {
      // กะพริบ (= อมตะ) ต่อไปเรื่อย ๆ จนกว่าจะพ้นหลุมที่เพิ่งตก — ขึ้นมาไกลจากปากหลุมกว่าช่วงกะพริบ
      // ถ้าปล่อยให้หมดตามเวลา น้องจะวิ่งไปถึงหลุมเดิมตอนเลิกกะพริบพอดีแล้วร่วงซ้ำ
      const pb = this.player.box;
      const px = pb.x + this.camera + pb.w / 2;
      if (px < this.reviveUntil || this.level.isOverPit(px)) this.invuln = Math.max(this.invuln, 20);
      if (this.invuln <= 0) this.reviveGuard = false;
    }
    if (this.notice > 0) this.notice -= dt;
    this.hurtFlash = Math.max(0, this.hurtFlash - 0.06 * dt);
    this.flash = Math.max(0, this.flash - BONUS.flashFade * dt);

    // เร่งเวลาเฉพาะ "โลก" ไม่ใช่ตัวจับเวลา
    // ตัวจับเวลาทุกตัว (พลัง ความสามารถ แม่เหล็ก โบนัส สปีด) ยังเดินด้วย dt จริง
    // ไม่งั้นของดีที่เก็บมาจะหมดอายุเร็วขึ้นตามไปด้วย กลายเป็นโทษแทนรางวัล
    const hold = !!this.mini?.live;       // ระหว่างมินิเกม ของที่เก็บมาไม่หมดเวลา
    if (trip) this.clockOff += dt;        // ระหว่างเดินทาง: ไม่นับเวลาเล่น บัฟไม่ลด
    if (this.boost > 0 && !hold && !trip) this.boost -= dt;
    if (this.big > 0 && !hold && !trip) {
      this.big -= dt;
      this.bigGrow = Math.min(BIGCAN.grow, this.bigGrow + dt);
    }
    // พรสวรรค์คูณเวลาโลกเพิ่มอีกชั้น (พุ่ง = เร็วขึ้นช่วงสั้น / หยุดจังหวะ = ช้าลง)
    // ใช้กลไกเดียวกับสปีดจากต้นหญ้าแมว ตัวจับเวลาทุกตัวจึงยังเดินด้วยเวลาจริงเหมือนเดิม
    // เหตุการณ์สุ่ม "หมาไล่" เร่งโลกด้วยกลไกเดียวกัน (run-extras.js speedK)
    // ลูกสมุนเกาะหัวน้อง (ด่าน 3 · leaf-flyer.js) = ทั้งโลกช้าลงด้วยกลไกเดียวกัน ระยะกระโดดในสนามจึงเท่าเดิม
    const slow = (this.fish?.slowK ?? 1) * (J?.pace ?? 1);
    const gdt = dt * (this.dashing && !trip ? SPEEDUP.mult : 1) * this.talents.timeK * this.extras.speedK * slow;

    if (this.bonus > 0) return this.updateBonus(dt, gdt);

    // พลังไหลลงตลอด ไม่ว่าจะหลบเก่งแค่ไหน — นี่คือตัวกำหนดความยาวของรอบ
    //
    // ยิ่งฉากลึก ยิ่งไหลเร็ว (ดูเหตุผลใน HEALTH) ฉากแรกไหลน้อยกว่าที่ขวดฟื้นให้
    // ผู้เล่นจึงมีพลังเหลือไว้พลาดได้บ้างตอนต้น แล้วโดนบีบขึ้นเรื่อย ๆ ตอนท้าย
    //
    // หารด้วย SCENE.frames ตรงนี้ ค่าที่ตั้งไว้จึงเป็น "พลังต่อฉาก" เสมอ
    // เปลี่ยนความยาวฉากเมื่อไหร่ สมดุลก็ยังเท่าเดิมโดยไม่ต้องแก้ตัวเลขตาม
    // ── เลิกแล้ว (เกมเพลย์ใหม่ 25 ต.ค. 2026): หลอดพลังไหลลงเองตามเวลา ──
    // เปลี่ยนเป็นแมวเก้าชีวิต (LIVES) — หัวใจลดเฉพาะตอนชน/ตกหลุม ความยาวรอบขึ้นกับฝีมือ
    if (this.lifeLost > 0) this.lifeLost = Math.max(0, this.lifeLost - dt);
    if (this.heartFx) {
      const f = this.heartFx, fx = LIVES.fx, at = fx.revive + fx.fly;
      if (f.t < at && f.t + dt >= at) sfx.heartLand();
      f.t += dt;
      if (f.t >= at + fx.land) this.heartFx = null;
    }
    if (this.comboPop > 0) this.comboPop = Math.max(0, this.comboPop - dt);
    if (this.comboBreak > 0) this.comboBreak = Math.max(0, this.comboBreak - dt);

    // มินิเกมกลางด่าน — กล้องกับตัวน้องเดินตามฉาก ไม่ชน ไม่เก็บของ จนเลือกเสร็จ
    if (hold) {
      this.clockOff += dt;    // นาฬิกาบนจอหยุดรอระหว่างมินิเกม
      const { tune } = this.mini; this.mini.step(dt); setMusicFade(this.mini.live ? this.mini.volume ?? 1 : 1); if (!this.mini.live || this.mini.tune !== tune) this.syncMusic();      // เล่นจบ = กลับเพลงของด่าน
      this.fish?.step(dt);
      this.level.ensureAhead(this.camera);
      this.particles.update(dt);
      this.shake *= 0.9;
      return;
    }

    // เดินโลกด้วยก้าวขนาด 1 เฟรมอ้างอิงเป๊ะ ๆ เศษที่เหลือเก็บไว้เฟรมถัดไป
    //
    // ห้ามส่ง gdt ก้อนเดียวเข้า player.update เด็ดขาด เกมอินทิเกรตแบบ Euler
    // ซึ่งมีค่าคลาดเคลื่อนแปรตามขนาดก้าว (y เพี้ยนไป g·t·h/2)
    // ก้าว 1.4 เท่าทำให้แมวตกต่ำกว่าเส้นอ้างอิง ~3px ที่ยอดโค้ง
    // ขณะที่กล่องซ้อนสามชั้นมีระยะเผื่อแค่ 2.3px → ชนทั้งที่กดถูกจังหวะ
    // (ซอยเป็น 1.0+0.4 ก็ยังไม่พอ ขนาดก้าวไม่เท่าเดิมก็เพี้ยนคนละทิศแทน)
    //
    // ก้าวคงที่ = 1 เท่านั้น เส้นทางในพิกัดโลกจึงตรงกับ jumpPath() ใน level.js
    // ที่ใช้วางอาหารทุกเม็ด ไม่ว่าจะติดสปีดอยู่หรือเฟรมจะตกแค่ไหน
    // ท่าเดินช้าลงตอนร่างยักษ์ หางต้องแกว่งช้าลงตามด้วย ไม่งั้นหางจะสะบัดถี่
    // อยู่คนละจังหวะกับขาที่ค่อย ๆ ก้าว
    this.player.gaitK = 1 + (BIGCAN.gait - 1) * this.bigK;

    // เดินพรสวรรค์ก่อนก้าวฟิสิกส์ ตัวปรับการเคลื่อนที่ของเฟรมนี้จึงมีผลทันเฟรมนี้เลย
    this.talents.update(dt, this);
    this.applySkyMods();

    let justLanded = false, justSlid = false, fellOut = false;
    this.stepAcc += gdt;
    // ช่วงโลกช้า ก้าวฟิสิกส์ไม่ได้ลงทุกเฟรม ภาพจึงเลื่อนตามเศษก้าว (glide ใน draw) ไม่ให้กระตุก
    // กลับมาเร็วปกติแล้วค่อย ๆ เติมเศษจนครบก้าวก่อนเลิก จะได้ไม่เห็นฉากสะดุด
    if (slow < 1) this.glide = true;
    else if (this.glide) this.stepAcc += Math.min(0.03, Math.ceil(this.stepAcc) - this.stepAcc);
    // 45/90 Hz สะสมเศษ 1/3 แล้วอาจขาดไปเพียง 1e-16 จนก้าวเต็มเลื่อนไปเฟรมหน้า
    // ปัดเฉพาะจุดที่เกือบครบก้าว เก็บเศษเวลาจริงไว้ตามเดิม
    const nextStep = Math.ceil(this.stepAcc);
    if (nextStep - this.stepAcc < 1e-12) this.stepAcc = nextStep;
    for (; this.stepAcc >= 1; this.stepAcc -= 1) {
      this.lastY = this.player.y;
      this.camera += this.speed;
      if (!trip) this.distance += this.speed;      // ทางเชื่อมระหว่างด่านไม่คิดเป็นระยะของด่านไหน
      const r = this.player.update(1, this);
      // ปุ่มที่กดค้างไว้ก่อนแตะผิว — กระโดดในเฟรมที่แตะเลย ผ่านทางเดียวกับการกดจริง (เสียง/ฝุ่นครบ)
      if (this.player.pendingJump) { this.player.pendingJump = false; this.jump(); }
      justLanded = justLanded || r.justLanded;
      justSlid = justSlid || r.justSlid;
      fellOut = fellOut || r.fellOut;
    }
    if (slow === 1 && this.stepAcc < 1e-9) this.glide = false;
    if (justLanded) {
      this.particles.dust(PLAYER_X + this.player.ox + this.camera, GROUND_Y, 5);
      sfx.land();
      // แมวหนัก: ลงพื้นทีจอสั่นนิด ๆ กับฝุ่นฟุ้งเพิ่ม — ความหนักต้อง "รู้สึก" ได้ ไม่ใช่แค่ตกเร็ว
      if (this.talents.landShake) {
        this.shake = Math.max(this.shake, this.talents.landShake);
        this.particles.dust(PLAYER_X + this.player.ox + this.camera, GROUND_Y, 7);
      }
    }
    if (justSlid) {
      this.particles.dust(PLAYER_X + this.camera, GROUND_Y, 4);
      sfx.slide();
    }
    if (fellOut) {
      // ตกหลุม = เสียหัวใจ 1 ดวง แล้วเด้งกลับขึ้นมาก่อนปากหลุมเดิม (ฟรี) · ดวงสุดท้าย = จบรอบ
      if (this.lives > 1) return this.pitBounce();
      this.lives = 0;
      return this.die('fall');
    }

    const b = this.player.box;
    const bx = b.x + this.camera;

    // ชิ้นที่ถูกชนไปแล้ว: ปลิวตามแรงที่ได้รับ หมุนไปด้วย แล้วจางหาย
    // อัปเดตก่อนเช็คชน จะได้ไม่มีเฟรมไหนที่มันยังอยู่ที่เดิมแต่ชนไม่ได้
    for (const o of this.level.obstacles) {
      if (!o.smashed) continue;
      o.x += o.vx * dt;
      o.y += o.vy * dt;
      o.vy += SPEEDUP.smash.gravity * dt;
      o.rot += o.spin * dt;
      o.life -= dt;
    }

    // ชนสิ่งกีดขวาง
    for (const o of this.level.obstacles) {
      // ต้องข้ามก่อนบรรทัด break ข้างล่าง ชิ้นที่ปลิวไปข้างหน้าจะได้ไม่ไปตัดลูป
      // ทิ้งทั้งที่ยังมีสิ่งกีดขวางจริงรออยู่ถัดไป
      if (trip) break;                       // ช่วงเดินทางไม่มีการชน
      if (o.smashed) continue;
      if (o.x + o.w < this.camera - 60) continue;
      if (o.x > this.camera + VIEW.W) break;
      if (rectHit(bx, b.y, b.w, b.h, o.x, o.y, o.w, o.h)) {
        // ติดสปีด หรือตัวโตจากกระป๋อง = พุ่งชนกระเด็น ไม่ใช่ทะลุผ่านเฉย ๆ
        //
        // ── ทำไมตัวโตต้องชนให้กระเด็น ไม่ใช่ผ่านทะลุ ──
        // ทะลุผ่านแบบไม่มีอะไรเกิดขึ้นเลยอ่านเป็น "ชนไม่โดน" ซึ่งดูเหมือนบั๊ค
        // มากกว่าดูเหมือนพลัง ทั้งที่ภาพบนจอคือแมวตัวเท่าบ้านเดินชนหนามอยู่
        // ให้ของกระเด็นออกไปแทน ภาพกับความรู้สึกจึงตรงกัน และได้คะแนนพุ่งชนด้วย
        if (this.dashing || this.big > 0) {
          this.smashObstacle(o);
          continue;
        }
        if (this.skillSafe) break;             // สกิลที่อมตะ (tune.invuln) ทะลุผ่านได้เลย
        if (this.talents.phasing) break;       // พรสวรรค์แมวเงา ทะลุผ่านได้
        if (this.invuln > 0) break;            // กำลังอมตะ ผ่านได้
        if (this.shielded) {                   // มีโล่ → โล่แตกแทนที่จะตาย
          this.shielded = false;
          this.invuln = SHIELD.invulnFrames;
          this.shake = 10;
          this.particles.burst(bx + b.w / 2, b.y + b.h / 2, 16, 'dust', 6);
          sfx.shieldBreak();
          break;
        }
        // แมวสะท้อน: เด้งกลับแทนการเจ็บ (มาหลังโล่ ของที่เก็บได้ในด่านจึงถูกใช้ก่อนเสมอ)
        if (this.talents.tryReflect(this, bx + b.w / 2, b.y + b.h / 2)) break;
        this.takeHit(bx + b.w / 2, b.y + b.h / 2);
        break;
      }
    }

    // takeHit อาจทำให้พลังหมดแล้วตายไปแล้ว ต้องหยุดก่อนไปเก็บของ
    if (this.state !== STATE.RUN) return;

    const cx = bx + b.w / 2;
    const cy = b.y + b.h / 2;

    this.updateSkill(dt, cx, cy);

    // แม่เหล็กทำงาน: ลากของกินที่อยู่ในรัศมีเข้าหาปากแมว
    // ต้องทำก่อนลูปเก็บ ของที่ถูกลากมาจนถึงตัวจะได้ถูกเก็บในเฟรมเดียวกันเลย
    if (this.magnet > 0 && !trip) this.magnet -= dt;

    // ดูดของในแมพเข้าหาตัว — เกิดได้สองทาง: เก็บไอเทมแม่เหล็ก
    // หรือกำลังใช้ความสามารถประจำตัว (ซึ่งมีแม่เหล็กติดตัวอยู่ในนั้น)
    // ระยะของความสามารถแคบกว่าไอเทมนิดหน่อย ไอเทมที่ต้องออกแรงเก็บจึงยังคุ้มกว่า
    // แรงแม่เหล็กติดตัวจากสมบัติ (ดอกไม้ม่วง) — อ่อนกว่าไอเทมเสมอ
    // ใช้เฉพาะตอนไม่มีไอเทมและไม่ได้ใช้ความสามารถ ของแรงกว่าจึงชนะเสมอ
    // ไม่ได้บวกทับกัน ไม่งั้นคนที่พกดอกไม้จะได้แม่เหล็กแรงกว่าคนที่เก็บไอเทมมาได้
    const petal = this.treasures.magnetPull;
    if (this.magnet > 0 || this.skillMagnet || petal > 0) {
      // ── ตัวคูณความอ่อนของแม่เหล็กดอกไม้ ──
      //
      // แยกตัวคูณ "ระยะ" ออกจาก "ความเร็ว" เพราะสองอย่างนี้มีข้อจำกัดคนละแบบ:
      //
      //   ความเร็ว มีพื้นตายตัวที่ 6.8 (ความเร็วกล้อง) ต่ำกว่านั้นของที่อยู่ข้างหลัง
      //            ไม่มีวันตามทัน = ดูดไม่ได้สักชิ้น จึงลดได้แค่ในกรอบแคบ ๆ
      //   ระยะ     ไม่มีพื้น ลดได้เต็มที่ตามต้องการ
      //
      // เดิมใช้ตัวคูณเดียวกันทั้งคู่ (0.45 + petal x 0.55) ซึ่งถูกพื้นของความเร็ว
      // ดึงให้ระยะลดตามไม่ได้ — ลด pull จาก 0.26 ลงไปถึง 0.08 ระยะขยับแค่ 249->207px
      // แยกออกจากกันแล้วจึงลดพลังได้จริงโดยที่ยังดูดของเข้ามาได้อยู่
      const weak = this.magnet > 0 || this.skillMagnet ? 1 : 0.5 + petal * 0.55;
      const reach = this.magnet > 0 || this.skillMagnet ? 1 : 0.3 + petal * 0.6;
      const range = this.magnet > 0 ? MAGNET.range
        : this.skillMagnet ? SKILL.magnetRange
        : MAGNET.range * reach;
      // สร้างครั้งเดียวนอกลูป ของในระยะมีได้หลายสิบชิ้นต่อเฟรม
      const cfg = {
        range,
        base: MAGNET.minPull * weak,
        rush: MAGNET.rush * weak,
        turn: MAGNET.turn,
        ease: MAGNET.ease,
        swirl: MAGNET.swirl,
        vary: MAGNET.vary,
      };
      // ── ใครดูดอะไรได้บ้าง ──
      // ความสามารถประจำตัว กับ ดอกไม้ม่วง = ดูดได้ทุกอย่างในสนาม ทั้งไอเทมสปีด
      // แม่เหล็ก โล่ ขวดยา อาหารกระป๋อง และของชนิดใหม่ที่จะเพิ่มทีหลัง
      // (ดู Level.pullables — เพิ่มของใหม่ที่นั่นที่เดียว ที่นี่ตามไปเอง)
      //
      // ส่วนไอเทมแม่เหล็กที่เก็บได้ในด่านดูดแค่ของกินกับตัวอักษร ตั้งใจให้ต่างกัน:
      // มันแลกด้วยระยะที่กว้างเกือบครึ่งจอ ส่วนดอกไม้แลกด้วยระยะที่แคบกว่าครึ่ง
      // สองอย่างจึงไม่ใช่ของชิ้นเดียวกันที่แรงไม่เท่ากัน แต่เป็นคนละเครื่องมือ
      const lists = this.skillMagnet || petal > 0
        ? this.level.pullables
        : [this.level.fishes, this.level.letters];

      // รอบนี้ทำหน้าที่เดียว: ตัดสินว่าชิ้นไหน "เข้าเขตดูด" แล้วบ้าง
      // ไม่ได้ขยับของเอง การขยับไปอยู่ในรอบดึงเข้าตัวข้างล่างทั้งหมด
      for (const list of lists) {
        for (const f of list) {
          // mvx มีค่าแล้ว = เคยถูกจับไปแล้ว ไม่ต้องจับซ้ำและห้ามรีเซ็ตความเร็วมัน
          if (f.got || f.mvx !== undefined) continue;
          const d = Math.hypot(cx - f.x, cy - f.y);
          if (d > range || d < 1) continue;
          // dt = 0 คือ "ตั้งค่าเริ่มต้นโดยไม่ขยับ" — seek() ตั้ง mvx/mvy/msw/mrnd
          // ให้ในบล็อกแรก แล้วส่วนที่เหลือคูณด้วย dt จึงไม่มีผลอะไร
          seek(f, cx, cy, d, cfg, 0);
        }
      }
    }

    // ── ของที่ถูกจับแล้วต้องเข้าตัวเสมอ ──
    //
    // รอบนี้เดินทุกเฟรมไม่ว่าแม่เหล็กจะยังทำงานอยู่หรือไม่ และไม่สนระยะทางเลย
    //
    // เดิมการดูดอยู่ในเงื่อนไข "แม่เหล็กติดอยู่ และ ของอยู่ในรัศมี" ผลคือของที่
    // กำลังบินตามหลังอยู่จะค้างกลางอากาศทันทีที่แม่เหล็กหมดอายุ หรือทันทีที่มัน
    // ถูกทิ้งจนหลุดรัศมี — ซึ่งเกิดตลอดตอนติดสปีด เพราะกล้องวิ่งเร็วขึ้น 1.8 เท่า
    // แต่แรงดูดเท่าเดิม ของจึงตามไม่ทันแล้วหลุดขอบไปนิ่งอยู่กลางจอ
    //
    // แก้ด้วยการทำให้ "การถูกจับ" เป็นประตูทางเดียว: เข้าเขตดูดเมื่อไหร่ก็ถือว่า
    // เป็นของผู้เล่นแล้ว ที่เหลือคือเดินทางมาให้ถึงเท่านั้น
    //
    // แรงในรอบนี้ใช้ของแม่เหล็กเต็มกำลังเสมอ ไม่ว่าจะถูกจับมาด้วยอะไร
    // ความอ่อนของดอกไม้จึงไปแสดงออกที่ "รัศมีที่จับได้" อย่างเดียว ไม่ใช่ที่
    // ความเร็วตอนบินเข้า — ซึ่งตรงกับที่ควรเป็น เพราะของที่ดูดติดแล้ว
    // ไม่มีเหตุผลอะไรให้บินช้าจนผู้เล่นต้องมองมันไล่ตามอยู่ครึ่งจอ
    const worldMult = this.dashing ? SPEEDUP.mult : 1;
    const reel = {
      range: MAGNET.range,
      // คูณเฉพาะ "ความเร็วพื้น" ด้วยความเร็วโลกตอนติดสปีด ของที่อยู่ข้างหลัง
      // จึงไล่ทันเท่าเดิมเสมอ (ตัวจับเวลาเดินด้วย dt จริง แต่กล้องเดินด้วย gdt)
      base: MAGNET.minPull * worldMult,
      // ── ทำไม rush ไม่คูณตาม ──
      // rush คือแรงที่เพิ่มตอนจ่อตัว ซึ่งเป็นระยะที่ไล่ทันไปแล้ว ไม่ต้องเร่งอีก
      // และถ้าคูณด้วย ความเร็วสูงสุดจะพุ่งเป็น 68 px/เฟรม ซึ่งชนเพดาน
      // "พุ่งข้ามระยะเก็บในเฟรมเดียว" พอดี (ระยะเก็บปลา 33px ทั้งสองฝั่ง = 66)
      // ที่โค้ดเดิมจงใจกันไว้ตอนตั้งค่าชุดนี้ — ไม่คูณแล้วพีคอยู่ที่ 51.6 ยังปลอดภัย
      rush: MAGNET.rush,
      // ล็อกเป้าแล้วเข้าเลย ไม่ไต่แรงตามระยะเหมือนตอนกำลังจับ (ดู MAGNET.reel)
      turn: MAGNET.reel.turn,
      ease: MAGNET.reel.ease,
      swirl: MAGNET.swirl,
      vary: MAGNET.vary,
    };
    for (const list of this.level.pullables) {
      for (const f of list) {
        if (f.got || f.mvx === undefined) continue;
        const d = Math.hypot(cx - f.x, cy - f.y);
        if (d < 1) continue;

        // ── กันพุ่งข้ามตัวแมวไปในเฟรมเดียว ──
        // เพดานความเร็วข้างบนคิดจาก dt = 1 แต่เครื่องที่เฟรมตกจะได้ dt โตกว่านั้น
        // ก้าวเดียวอาจข้ามจากนอกระยะเก็บฝั่งหนึ่งไปนอกระยะอีกฝั่ง แล้วเด้งวนอยู่
        // รอบตัวแมวโดยไม่ถูกเก็บสักที — ซึ่งเป็นอาการเดียวกับที่กำลังแก้อยู่นี่เอง
        // ถ้าก้าวนี้จะเลยเป้าอยู่แล้ว วางลงบนตัวแมวเลย รอบเก็บของข้างล่างรับต่อเอง
        if (Math.hypot(f.mvx, f.mvy) * dt >= d) {
          f.x = cx;
          f.y = cy;
          f.mvx = 0;
          f.mvy = 0;
          continue;
        }
        seek(f, cx, cy, d, reel, dt);
      }
    }

    // เก็บของกิน — คะแนนล้วน (คูณคอมโบ)
    this.pickTreats(cx, cy, !this.player.onGround);
    this.checkComboMiss();
    // แมวสองโลก: ร่างเงาเก็บของพร้อมกับตัวจริงด้วยกติกาเดียวกันทุกข้อ (คะแนน สมบัติ เสียง)
    // นับเป็น "เก็บกลางอากาศ" เสมอ เพราะร่างเงาไม่เคยแตะพื้น
    if (this.talents.twinCollects) {
      const tc = this.talents.twinCenter;
      this.pickTreats(tc.x + this.camera, tc.y, true);
    }

    // เก็บขวดพลัง
    for (const p of this.level.potions) {
      if (p.got || p.x < this.camera - 40) continue;
      if (Math.hypot(cx - p.x, cy - p.y) < POTION.pickR) {
        p.got = true;
        this.hp = Math.min(HEALTH.max, this.hp + POTION.heal);
        this.particles.burst(p.x, p.y, 20, 'crumb', 6);
        this.notice = 0;   // เก็บได้แล้ว ข้อความเตือนไม่ต้องค้างต่อ
        sfx.potion();
      }
    }

    // เก็บแม่เหล็ก — เก็บซ้ำระหว่างที่ยังมีผลอยู่ = ต่อเวลาใหม่เต็ม ไม่ใช่สะสม
    for (const m of this.level.magnets) {
      if (m.got || m.x < this.camera - 40) continue;
      if (Math.hypot(cx - m.x, cy - m.y) < MAGNET.pickR) {
        m.got = true;
        this.magnet = MAGNET.frames;
        this.particles.burst(m.x, m.y, 16, 'mint', 5);
        sfx.magnet();
      }
    }

    // เก็บต้นหญ้าแมว — เก็บซ้ำระหว่างที่ยังติดอยู่ = ต่อเวลาใหม่เต็ม
    // และซ้อนกับแม่เหล็ก ความสามารถ หรือโบนัสได้หมด เพราะเป็นคนละตัวจับเวลากัน
    for (const n of this.level.nips) {
      if (n.got || n.x < this.camera - 40) continue;
      if (Math.hypot(cx - n.x, cy - n.y) < SPEEDUP.pickR) {
        n.got = true;
        this.boost = SPEEDUP.frames;
        this.particles.burst(n.x, n.y, 18, 'nip', 6);
        sfx.nip();
      }
    }

    // เก็บอาหารกระป๋อง — เก็บซ้ำระหว่างที่ยังโตอยู่ = ต่อเวลาใหม่เต็ม
    // ซ้อนกับสปีดหรือความสามารถได้ เพราะเป็นคนละตัวจับเวลากัน
    for (const k of this.level.cans) {
      if (k.got || k.x < this.camera - 40) continue;
      if (Math.hypot(cx - k.x, cy - k.y) < BIGCAN.pickR) {
        k.got = true;
        // เก็บซ้ำตอนยังโตอยู่ = ต่อเวลาเฉย ๆ ไม่ต้องเริ่มขาขยายใหม่
        // ถ้ารีเซ็ต bigGrow ทุกครั้ง ตัวจะยุบวูบแล้วโตใหม่ทั้งที่ควรโตค้างไว้
        if (this.big <= 0) this.bigGrow = 0;
        this.big = BIGCAN.frames;
        this.particles.burst(k.x, k.y, 18, 'dust', 6);
        sfx.nip();
      }
    }

    // ฝุ่นใต้เท้าตอนตัวโตเหยียบพื้น — ตัวใหญ่ต้องรู้สึกหนัก ไม่ใช่แค่ภาพใหญ่ขึ้น
    if (this.big > 0 && this.player.onGround
        && Math.floor(this.tick) % BIGCAN.trailEvery === 0) {
      this.particles.dust(PLAYER_X + this.camera, GROUND_Y, 2);
    }

    // ประกายเขียวตามหลังตอนติดสปีด ปล่อยจากด้านหลังตัวเพื่อให้อ่านเป็น "เส้นทางที่ผ่านมา"
    if (this.boost > 0 && Math.floor(this.tick) % SPEEDUP.trailEvery === 0) {
      this.particles.burst(bx + 4, b.y + b.h * 0.7, 3, 'nip', 3);
    }

    // วิ่งข้ามปากหลุมอยู่: โปรยประกายใต้เท้าตรงที่ควรจะไม่มีพื้น
    // ถ้าไม่มีสัญญาณอะไรเลย ภาพที่เห็นคือแมวลอยอยู่เหนือช่องว่าง
    // ซึ่งอ่านเป็นบั๊กมากกว่าอ่านเป็น "เร็วจนไม่ตก"
    if (this.boost > 0 && this.player.onGround
      && this.level.isOverPit(bx + b.w / 2)) {
      this.particles.burst(bx + b.w / 2, GROUND_Y - 2, 3, 'nip', 4);
    }

    // เก็บตัวอักษร SPEEDCAT
    for (const l of this.level.letters) {
      if (l.got || l.x < this.camera - 40) continue;
      if (Math.hypot(cx - l.x, cy - l.y) < LETTER.pickR) {
        l.got = true;
        this.letters = Math.min(WORD.length, this.letters + 1);
        this.treat += SCORING.pointsPerLetter;
        this.particles.burst(l.x, l.y, 16, 'letter', 5);
        sfx.letter(this.letters);
        if (this.letters >= WORD.length) this.startBonus();
      }
    }

    // เก็บโล่
    for (const s of this.level.shields) {
      if (s.got || s.x < this.camera - 40) continue;
      if (Math.hypot(cx - s.x, cy - s.y) < s.r + 24) {
        s.got = true;
        this.shielded = true;
        this.particles.burst(s.x, s.y, 12, 'dust', 5);
        sfx.shield();
      }
    }

    this.level.cull(this.camera);
    this.level.ensureAhead(this.camera);

    // ต้องอยู่หลัง ensureAhead เสมอ เพราะ spawnPotion อ่านหนาม/หลุมข้างหน้า
    // เพื่อหาจุดโล่ง ถ้าเรียกก่อนจะได้จุด "โล่ง" ปลอมที่พอวิ่งถึงจริงกลับมีหนามอยู่
    if (!this.weekly) {
      this.updateScene(dt);
      this.extras.update(this, dt, cx, cy);
    }
    if (!trip) {
      this.updateFallers(dt, cx, cy);
      this.updateHazards(dt, cx, cy);
    }
    this.updateCatBox(dt);

    // เดินเวลาของสมบัติหลังเก็บของครบแล้ว ตัวนับในเฟรมนี้จึงถูกนับก่อนเช็คเงื่อนไข
    this.treasures.update(dt, this);

    // โหมดผจญภัย: คะแนน = จำนวนปลาในโหล ไม่มีคอมโบ ตัวคูณ หรือระยะทาง (ผู้ใช้ 1 ม.ค. 2027)
    this.score = this.weekly ? this.weekly.score + (this.fish?.count || 0)
      : Math.floor(this.distance / SCORING.pxPerScorePoint) + this.treat;

    if (this.weekly && this.state === STATE.RUN) this.updateWeekly(cx, cy, dt);
    this.emitTrail(dt);
    this.particles.update(dt);
    this.shake *= 0.9;
  }

  /**
   * เก็บของกินรอบจุดหนึ่ง (พิกัดโลก)
   *
   * แยกออกมาจาก update() เพื่อให้ร่างเงาของแมวสองโลกเรียกใช้ซ้ำได้
   * ถ้าก๊อปลูปไปอีกชุด วันหนึ่งจะมีคนแก้คะแนนหรือตัวคูณสมบัติที่เดียวแล้วอีกตัวไม่ตาม
   */
  pickTreats(cx, cy, midAir) {
    const body = this.bodyRect(cx, cy);
    if (this.fish) for (const f of this.level.fishes) if (f.kind) f.kind = undefined;      // โหมดผจญภัย: ของกินทุกอย่างเป็นปลาชนิดเดียว
    for (const f of this.level.fishes) {
      if (f.got || f.x < this.camera - 40) continue;
      // ของที่วาดใหญ่ (กุ้ง คริสตัล) เก็บได้กว้างกว่าให้สมกับที่ตาเห็น — ดู TREATS.pickPad
      const def = treatOf(f.kind);
      const pad = def.pickPad + this.skillGrab;
      // เก็บได้สองทาง: วงรอบกลางตัวแบบเดิม (ระยะเผื่อ + สกิลดูดของ) หรือ "ตัวที่ตาเห็นแตะเม็ด"
      // แม้แค่เสี้ยวเดียว — ตัวน้องวาดใหญ่กว่ากล่องชน (CAT_LOOK / ร่างโต 2.3 เท่า) ถ้าใช้แค่วงเดิม
      // เม็ดที่ไหลผ่านหัว หาง หรือขอบตัวจะไม่ถูกเก็บทั้งที่ตาเห็นว่าโดนเต็ม ๆ
      const touch = circleHitsRect(f.x, f.y, f.r * (def.scale || 1) * foodLook(f.kind) + 2, body);
      if (touch || Math.hypot(cx - f.x, cy - f.y) < f.r + pad) {
        f.got = true;
        if (this.fish) this.fish.add(f.x - this.camera, f.y, 1, 0, this.fish.kindAt(f.x)); else markGot(f, this.tick);      // เข้าโหล = ไม่หายวับ แต่ลอยไปหาโหล
        // อุ้งเท้าแมวคูณคะแนนของกินทุกชิ้น คูณหลังบวกโบนัสชุดแล้ว
        // ทั้งสองอย่างจึงทบกันได้จริงตามที่ตั้งใจ
        // คอมโบความอร่อย: เก็บต่อเนื่อง ตัวคูณขึ้นเป็นขั้น (ดู COMBO) — โหมดผจญภัยไม่มีคอมโบ
        if (!this.weekly) {
          this.combo++;
          this.comboMiss = 0;
          if (this.combo > this.comboBest) this.comboBest = this.combo;
          if (COMBO.tiers.some(([at]) => at > 0 && at === this.combo)) this.comboPop = 30;
        }
        const m = this.treasures.treatMult * this.skillTreatMult * this.comboMult * this.skillComboX;
        // เกจพุงอิ่ม: ระหว่างออกฤทธิ์/กะพริบไม่ชาร์จ
        if (!this.weekly && this.skill <= 0 && this.skillBlink <= 0 && this.belly < BELLY.full) {
          this.belly++;
          if (this.belly === BELLY.full) sfx.double();
        }
        // อุ้งเท้าทองคำ: ประกายทองเพิ่มตอนเก็บ ให้รู้ว่าชิ้นนี้ได้คะแนนคูณ
        if (this.skillTreatMult > 1) this.particles.burst(f.x, f.y, 8, 'letter', 4);
        this.treat += Math.round((def.points + this.foodBonus) * m);
        this.particles.burst(f.x, f.y, def.burst[1], this.fish ? 'goldfish' : def.burst[0], def.burst[2], this.fish?.tint(this.fish.kindAt(f.x))[1]);
        sfx[def.sfx]();
        // นับให้สมบัติที่ผูกกับการเก็บของ — midAir ตัดสินจากเท้าลอยพ้นพื้นจริง ๆ
        this.treasures.onTreat(this, midAir);
        this.extras.onTreat(midAir);
      }
    }
  }

  /**
   * กรอบตัวน้องที่ "ตาเห็น" รอบจุดกลางกล่องชน (พิกัดโลก) — ใช้เฉพาะการเก็บของกิน
   * ขยายกล่องชนตามขนาดที่วาดจริง (catScale) โดยตรึงเท้าไว้ เหมือนที่ drawPlayer ขยายภาพ
   * +6 ด้านบนเผื่อหูที่โผล่พ้นหัว · การชนสิ่งกีดขวางยังใช้กล่องเดิม (เฉียดแล้วรอดยังเป็นของดี)
   */
  bodyRect(cx, cy) {
    const b = this.player.box;
    const s = this.catScale;
    const feet = cy + b.h / 2;
    // หางยื่นออกไปข้างหลัง (ซ้าย) อีกราว 12 หน่วย — เม็ดที่ปัดโดนหางก็นับด้วย
    const w = (b.w + 12) * s, h = (b.h + 6) * s;
    return { x: cx - (b.w / 2 + 12) * s, y: feet - h, w, h };
  }

  /**
   * หางเม็ดประจำชุด — ชุดที่ไม่ได้ประกาศ trail ไว้จะไม่มีอะไรเกิดขึ้นเลย
   *
   * ปล่อยจากท้ายตัวแมว ไม่ใช่กลางตัว เม็ดจะได้โผล่จาก "ข้างหลัง" ตั้งแต่เฟรมแรก
   * ไม่ใช่โผล่ทับตัวแล้วค่อยไหลออกมา ซึ่งจะเห็นเป็นเม็ดผุดกลางตัวละคร
   */
  emitTrail(dt) {
    const cfg = getSkin().outfit?.trail;
    if (!cfg) return;

    this.trailTick = (this.trailTick || 0) + dt;
    if (this.trailTick < cfg.every) return;
    this.trailTick = 0;

    const b = this.player.box;
    this.particles.trail(b.x + this.camera + b.w * 0.25, b.y + b.h * 0.55, cfg);
  }

  /**
   * พุ่งชนสิ่งกีดขวางตอนติดสปีด — ไม่เจ็บ ได้คะแนน แล้วชิ้นนั้นปลิวออกไป
   * สุ่มแรงในช่วงที่ตั้งไว้ ชิ้นที่โดนชนติด ๆ กันจึงไม่ปลิวทางเดียวกันเป๊ะ
   */
  smashObstacle(o) {
    this.knockAway(o);
    this.treat += SCORING.pointsPerSmash;
    this.shake = 9;
    this.particles.burst(o.x + o.w / 2, o.y + o.h / 2, 18, 'nip', 7);
    sfx.smash();
  }

  /**
   * ใส่แรงกระเด็นให้ของชิ้นหนึ่ง — ใช้ได้กับทั้งสิ่งกีดขวางและของอันตราย
   *
   * แยกออกมาจาก smashObstacle เพราะของอันตราย (ผึ้ง/ลูกบอล/ไฟ) ต้องกระเด็น
   * ด้วยกติกาเดียวกันเป๊ะ ถ้าเขียนแยกกัน วันหนึ่งจะปรับแรงที่เดียวแล้วอีกฝั่งไม่ตาม
   * แล้วผู้เล่นจะรู้สึกว่า "ชนของสองชนิดนี้ให้ผลไม่เหมือนกัน" โดยบอกไม่ถูกว่าทำไม
   */
  knockAway(o) {
    const s = SPEEDUP.smash;
    const rnd = (a, b) => a + Math.random() * (b - a);

    o.smashed = true;
    o.vx = rnd(s.vx[0], s.vx[1]);
    o.vy = rnd(s.vy[0], s.vy[1]);
    o.rot = 0;
    // สุ่มทิศหมุน แต่บังคับความเร็วขั้นต่ำไว้ 35% ของเพดาน
    // ถ้าปล่อยให้สุ่มได้ทั้งช่วง บางชิ้นจะได้ค่าใกล้ศูนย์แล้วปลิวไปแบบไม่หมุนเลย
    // ซึ่งดูเหมือนของค้างกลางอากาศมากกว่าของที่เพิ่งโดนชน
    o.spin = (Math.random() < 0.5 ? -1 : 1) * rnd(s.spin * 0.35, s.spin);
    o.life = s.life;
  }

  /**
   * พุ่งชนของอันตรายตอนติดสปีดหรือตัวโต
   *
   * ── ทำไมต้องมี ──
   * ของกีดขวางธรรมดาชนแล้วกระเด็นแตกมาตั้งแต่แรก (ดูเหตุผลที่ smashObstacle)
   * แต่ของอันตรายกลับ "ทะลุผ่านเงียบ ๆ" ไม่มีอะไรเกิดขึ้นเลยสักอย่าง
   * ซึ่งเป็นอาการเดียวกับที่คอมเมนต์ตรงนั้นบอกว่าอ่านเป็นบั๊คมากกว่าอ่านเป็นพลัง
   * กติกาถูกเขียนไว้แล้วแต่ไม่เคยถูกเอามาใช้กับของกลุ่มนี้
   */
  smashHazard(h) {
    if (h.smashed) return;
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    this.knockAway(h);

    this.treat += SCORING.pointsPerSmash;
    this.shake = 9;
    this.particles.burst(cx, cy, 18, 'nip', 7);
    sfx.smash();
  }

  /** เสียหัวใจ 1 ดวง + คอมโบหาย (ชน / ตกหลุม) */
  loseLife() {
    this.journey?.lost();
    this.extras.onHit();
    this.lives = Math.max(0, this.lives - 1);
    this.lifeLost = 40;
    this.breakCombo();
  }

  /**
   * ได้หัวใจคืน 1 ดวง — นับทันที แต่บน HUD ช่องจะยังว่างจนหัวใจบินกลับไปถึง
   * src = จุดที่ได้: { x, y, world: true } = พิกัดโลก (ปลาทอง) · world: false = พิกัด HUD (การ์ดภารกิจ)
   */
  gainLife(src) {
    if (this.lives >= LIVES.max) return false;
    this.lives++;
    this.heartFx = { t: 0, src, slot: this.lives - 1 };
    sfx.heartRevive();
    return true;
  }

  /** คอมโบหาย — จำยอดสูงสุดของรอบไว้ */
  breakCombo() {
    if (this.combo >= 5) this.comboBreak = 50;
    this.combo = 0;
    this.comboMiss = 0;
  }

  /** ตัวคูณคะแนนของกินจากคอมโบตอนนี้ */
  get comboMult() { return comboMult(this.combo); }

  /** สกิลคูณคอมโบเพิ่ม (พุ่งตะครุบ ×2) — นอกช่วงออกฤทธิ์เป็น 1 */
  get skillComboX() { return this.skill > 0 ? this.skillDef.tune.comboX || 1 : 1; }

  /**
   * ของกินที่ไหลเลยตัวน้องไปโดยไม่ถูกเก็บ — หลุดติดกันเกิน COMBO.missBreak ชิ้น = คอมโบหาย
   * นับครั้งเดียวต่อชิ้น (f.missed) · ของที่ปลิว/ถูกดูดอยู่ไม่นับ
   */
  checkComboMiss() {
    if (this.combo <= 0) return;
    if (this.skill > 0 && this.skillDef.tune.comboLock) return;   // อุ้งเท้าทอง: หลุดผ่านตัวไม่นับ
    const line = this.camera + PLAYER_X - COMBO.missBehind;
    for (const f of this.level.fishes) {
      if (f.got || f.missed || f.x > line || f.x < line - 200) continue;
      f.missed = true;
      if (++this.comboMiss >= COMBO.missBreak) { this.breakCombo(); return; }
    }
  }

  /**
   * ตกหลุมแต่ยังมีหัวใจเหลือ: เสีย 1 ดวงแล้วเด้งกลับขึ้นมายืนก่อนปากหลุมเดิม วิ่งต่อทันที
   * ใช้ตัววางจุดเดียวกับการดึงขึ้นจากหลุมแบบเดิม (placeBackAtPit) — ด่านไม่ถูกปูใหม่
   */
  pitBounce() {
    this.loseLife();
    this.placeBackAtPit();
    this.hurtFlash = 1;
    this.shake = 10;
    this.notice = LIVES.pitNoticeFrames;
    this.noticeText = 'ตกหลุม! หัวใจ -1';
    sfx.hurt();
    this.fish?.scatter();
  }

  /** ชนแล้วเจ็บ ไม่ตายทันที — ตายก็ต่อเมื่อหัวใจหมด */
  takeHit(x, y) {
    if (this.journey?.busy) return;
    // บอลหิมะ: ก้อนหิมะรับแทน (ไม่เสียหัวใจ ไม่เสียคอมโบ) — รับครบแล้วแตก หมดฤทธิ์
    if (this.skill > 0 && this.skillHits > 0) {
      this.skillHits--;
      this.invuln = 60;
      this.shake = 8;
      this.particles.burst(x, y, 18, 'dust', 7);
      sfx.shield();
      if (this.skillHits <= 0) { this.skill = 0; this.skillBlink = SKILL.blinkFrames; }
      return;
    }
    // นมวิเศษรับไว้ให้ครั้งแรกของตา — ไม่เสียพลังเลย แถมได้โล่ต่อ
    // เช็คก่อนหักพลังเสมอ ไม่งั้นจะเจ็บไปแล้วค่อยรู้ว่ากันได้
    if (this.treasures.onHit(this)) {
      this.invuln = HEALTH.invulnAfterHit;
      this.shake = 8;
      this.particles.burst(x, y, 14, 'dust', 6);
      sfx.shield();
      return;
    }

    if (this.fish?.absorb()) return;      // ปลาปักเป้าพองรับแทน
    this.loseLife();
    this.invuln = HEALTH.invulnAfterHit;
    this.shake = 12;
    this.hurtFlash = 1;
    this.particles.burst(x, y, 14, 'crumb', 6);
    sfx.hurt();

    if (this.lives <= 0) this.die(); else this.fish?.scatter();
  }

  /**
   * ของประกอบฉากของแมพที่กำลังวิ่งอยู่
   *
   * ระหว่างเปลี่ยนฉาก จานสีไล่ทีละเฟรมอยู่แล้ว แต่ของประกอบฉากเป็นรูปทรงคนละชุด
   * ไล่สีให้ไม่ได้ — ถ้าสลับดื้อ ๆ ตอนไล่สีจบ หินย้อยทั้งจอจะโผล่พรึบในเฟรมเดียว
   * จึงค่อย ๆ จางของเก่าออกพร้อมจางของใหม่เข้า ใช้ตัวเดียวกับที่คุมการไล่สี
   */
  /**
   * ของประดับฉากหลัง ระหว่างเปลี่ยนฉากต้อง "ผลัดกัน" ไม่ใช่ "ทับกัน"
   *
   * ── ทำไมจางไขว้พร้อมกันไม่ได้ ──
   * เดิมวาดฉากเก่าที่ alpha 1-t และฉากใหม่ที่ alpha t พร้อมกัน
   * ตรงกลางทางจึงเป็นของสองชุดซ้อนกันชุดละครึ่งจาง มองทะลุกันไปมา
   * ชั้นวางกับเตาอบของครัวลอยทับก้อนเมฆกับต้นไม้ของสวน อ่านไม่ออกว่าอะไรเป็นอะไร
   *
   * ปัญหาไม่ได้อยู่ที่ค่า alpha แต่อยู่ที่ "ของทึบสองชิ้นอยู่ที่เดียวกันพร้อมกัน"
   * ลดความจางแค่ไหนก็ยังซ้อนอยู่ดี ต้องไม่ให้มันอยู่พร้อมกันตั้งแต่แรก
   *
   * ครึ่งแรกจึงจางฉากเก่าออกจนหมดก่อน แล้วครึ่งหลังค่อยจางฉากใหม่เข้ามา
   * ช่วงรอยต่อจะเหลือแค่ฟ้ากับเนินเขา ซึ่งยังไล่สีต่อเนื่องอยู่ตลอดผ่าน mixPalette
   * ภาพที่ได้จึงเป็น "ที่เดิมสลายไป แล้วที่ใหม่ก่อตัวขึ้น" ไม่ใช่ภาพซ้อน
   */
  /**
   * เริ่มทางเข้าด่าน — ต่อท่อนของทางเข้าไว้หน้าเส้นทางของฉากใหม่
   *
   * เส้นทางของฉากใหม่ต้องใส่ "ตอนนี้" ไม่ใช่ตอนสลับฉาก เพราะ Level ปูท่อนล่วงหน้าเกือบสองจอ
   * ท่อนแรกหลังทางเข้าจะถูกปูตั้งแต่แมวยังอยู่ในร้าน (ท่อนนั้นเป็นท่อนปลอดภัยเสมอ ดู composeRoute)
   * nextChunkX ตอนนี้ = จุดต่อจากของฉากเก่าที่ปูไว้แล้ว ทางเข้าจึงเริ่มหลังของเดิมพอดี
   */
  beginGate(def, next) {
    this.level.switchRoute([{ fn: def.chunk }, ...Level.routeFor(next)], next.theme, Level.loops(next));
    this.placeGate(def, next, this.level.nextChunkX);
    this.noticeText = 'ผ่านด่าน! กำลังเข้า' + next.name;
    this.notice = SCENE.noticeFrames;
    sfx.bonus();
  }

  placeGate(def, next, x0) {
    this.gate = new GateRun(def, x0, next);
    // ใช้ช่วงเดียวกับทางเชื่อมเดิม — ของประจำแมพ (ผึ้ง/ของร่วง) จึงไม่โผล่ในทางเข้า (ดู onBridge)
    this.bridgeAt = x0;
    this.bridgeEnd = x0 + def.layout.length;
    // สร้างสไปรต์ของอาคารไว้ก่อน — ตอนนี้อาคารยังอยู่นอกจอไกลอย่างน้อยหนึ่งจอ
    // (ปกติสร้างเสร็จแล้วตั้งแต่เริ่มรอบ ตรงนี้เป็นประกันกรณีสเกลจอเปลี่ยนระหว่างเล่น)
    warmGateArt(def, this.renderScale);
  }

  updateGate(dt) {
    const g = this.gate;
    if (g.update(this.camera, dt)) this.activateGate();
    if (g.activated && g.isDone(this.camera)) this.gate = null;
  }

  /** สลับฉากจริง — เรียกเฉพาะตอนอาคารปิดจอเต็ม ผู้เล่นจึงไม่เห็นฉากเปลี่ยนต่อหน้า */
  activateGate() {
    const g = this.gate;
    this.scene = g.to;
    this.pal = g.to.palette;
    this.armSceneClock(g.to);
    this.syncMusic();
  }

  /**
   * ฟ้า + เนิน + ของประกอบฉาก
   *
   * ด่านที่ประกาศ backdrop ไว้ (เช่นชายหาดยามเย็น) ใช้ภาพฉากหลังของตัวเองแทนฟ้ากับเนิน
   * เพื่อให้ต่อกับทางเข้าด่านได้สนิท (ดู BACKDROPS ใน render/background.js)
   *
   * ── ระหว่างไล่สีไปฉากถัดไป ──
   * ฉากหลังพิเศษไม่ได้คุมด้วยจานสี ถ้าปล่อยไว้เฉย ๆ มันจะดับวูบตอนสลับฉากจริง
   * จึงค่อย ๆ เอาฟ้า/เนินของจานสีผสมมาทับตามความคืบหน้าของการไล่สี — ได้รอยต่อนุ่มเหมือนด่านอื่น
   */
  /** กล้องของฉากหลัง: มินิเกมแพเลื่อนฉากต่อไปโดยระยะของด่านหยุดรอ (weekly.shift) */
  get sceneCam() { return this.camera + (this.weekly?.shift || 0); }

  drawBackdrop(ctx) {
    const paint = BACKDROPS[this.scene.backdrop];
    if (!paint) {
      drawSky(ctx, this.camera, this.pal);
      this.drawProps(ctx, 'far');
      drawHills(ctx, this.camera, this.pal);
      this.drawProps(ctx, 'near');
      return;
    }
    if (this.weekly?.span) this.weekly.span.gaps = { level: this.level, pits: this.level.pits, off: this.weekly.shift || 0 };      // ฉากริมแม่น้ำ: ต้นไม้ไม่ขึ้นกลางหลุมน้ำ
    paint(ctx, this.sceneCam, this.tick, this.weekly?.span);
    const t = this.nextScene ? Math.min(1, this.fade / SCENE.fadeFrames) : 0;
    if (t > 0) {
      ctx.save();
      ctx.globalAlpha = t;
      drawSky(ctx, this.camera, this.pal);
      drawHills(ctx, this.camera, this.pal);
      ctx.restore();
    }
    this.drawProps(ctx, 'far');
    this.drawProps(ctx, 'near');
  }

  drawProps(ctx, band) {
    const t = this.nextScene ? Math.min(1, this.fade / SCENE.fadeFrames) : 0;

    // ครึ่งแรก: 1 -> 0   ครึ่งหลัง: 0 ตลอด
    const oldA = Math.max(0, 1 - t / 0.5);
    // ครึ่งแรก: 0 ตลอด   ครึ่งหลัง: 0 -> 1
    const newA = Math.max(0, (t - 0.5) / 0.5);

    if (oldA > 0 && this.scene.layers) {
      ctx.save();
      ctx.globalAlpha = oldA;
      drawProps(ctx, this.camera, this.scene.layers, band, this.pal, this.tick);
      ctx.restore();
    }
    if (newA > 0 && this.nextScene?.layers) {
      ctx.save();
      ctx.globalAlpha = newA;
      drawProps(ctx, this.camera, this.nextScene.layers, band, this.pal, this.tick);
      ctx.restore();
    }
  }

  // ── ของร่วงจากเพดาน ────────────────────────────────────────

  /**
   * เดินของร่วง แล้วเช็คว่าโดนแมวไหม
   *
   * ฉากที่ไม่ได้ประกาศ faller ไว้จะไม่มีอะไรเกิดขึ้นเลย — ของชิ้นนี้เป็น
   * "ของประจำแมพ" ไม่ใช่ของกลางที่ทุกแมพต้องเจอ
   *
   * กติกาการโดนใช้ชุดเดียวกับสิ่งกีดขวางทุกข้อ (สปีด/สกิล/อมตะ/โล่)
   * ไม่ได้เขียนกฎใหม่ ผู้เล่นจึงไม่ต้องเรียนรู้ข้อยกเว้นเพิ่ม
   */
  updateFallers(dt, cx, cy) {
    const cfg = this.scene.faller;
    // ฉากที่ไม่ได้ประกาศ faller ยังต้องเดินของร่วงที่ "ท่อน" วางมาเองด้วย
    // ไม่งั้นของที่คนออกแบบวางไว้จะค้างอยู่บนเพดาน ไม่ร่วง ไม่ชน ไม่หายไปไหน
    if (!cfg && !this.level.fallers.length) return;

    if (cfg && this.tick >= this.nextFallerAt) {
      // กติกาเดียวกับของประจำแมพชนิดอื่น — ทางเชื่อมต้องโล่งจริง (ดู updateHazards)
      if (!this.onBridge) this.level.spawnFaller(this.camera + VIEW.W + 80, FALLER.warnFrames);
      this.nextFallerAt = this.tick + (cfg.every || FALLER.everyFrames);
    }

    const hdt = dt * Math.min(1, this.talents.timeK * (this.fish?.slowK ?? 1));
    if (this.level.updateFallers(hdt, this.camera)) this.shake = Math.max(this.shake, 5);

    const b = this.player.box;   // getter ไม่ใช่เมธอด
    const bx = b.x + this.camera;
    for (const f of this.level.fallers) {
      if (f.warn > 0) continue;                   // ยังไม่ร่วง ยังไม่อันตราย
      if (!rectHit(bx, b.y, b.w, b.h, f.x, f.y, f.w, f.h)) continue;

      if (this.skillSafe || this.talents.phasing || this.invuln > 0) break;
      // ของร่วงเป็นก้อนแข็งเหมือนสิ่งกีดขวาง ตัวโตจึงต้องทุบแตกด้วยกติกาเดียวกัน
      if (this.dashing || this.big > 0) { f.dead = true; break; }
      if (this.shielded) {
        this.shielded = false;
        this.invuln = SHIELD.invulnFrames;
        this.shake = 10;
        f.dead = true;
        sfx.shieldBreak();
        break;
      }
      if (this.talents.tryReflect(this, cx, cy)) { f.dead = true; break; }
      f.dead = true;
      this.takeHit(cx, cy);
      break;
    }
  }

  /**
   * เดินอันตรายที่ขยับได้ แล้วเช็คว่าโดนแมวไหม
   *
   * ฉากที่ไม่ได้ประกาศ hazard ไว้จะไม่มีอะไรเกิดขึ้นเลย — เป็นของประจำแมพ
   * กติกาการโดนใช้ชุดเดียวกับสิ่งกีดขวางทุกข้อ (สปีด/สกิล/อมตะ/โล่)
   * ผู้เล่นจึงไม่ต้องเรียนรู้ข้อยกเว้นใหม่
   */
  updateHazards(dt, cx, cy) {
    const cfg = this.scene.hazard;
    // เหตุผลเดียวกับของร่วง — ท่อนวางผึ้ง/ลูกบอลเองได้แม้ฉากไม่ได้ประกาศไว้
    if (!cfg && !this.level.hazards.length) return;

    if (cfg && this.tick >= this.nextHazardAt) {
      // ทางเชื่อมต้องโล่งจริง — เลื่อนนัดหน้าออกไปแทนที่จะปล่อยของ
      // ถ้าแค่ข้ามเฉย ๆ นัดจะค้างอยู่ในอดีต แล้วพอพ้นทางเชื่อมจะโผล่รัวติดกันทันที
      if (this.onBridge) {
        this.nextHazardAt = this.tick + (cfg.every || HAZARD.everyFrames);
      } else {
        this.level.spawnHazard(cfg.kind, this.camera + VIEW.W + 90, this.camera);
        this.nextHazardAt = this.tick + (cfg.every || HAZARD.everyFrames);
      }
    }

    this.level.updateHazards(dt * Math.min(1, this.talents.timeK * (this.fish?.slowK ?? 1)), this.camera);

    // ชิ้นที่โดนชนไปแล้ว ปลิวตามแรงที่ได้รับเหมือนสิ่งกีดขวางทุกประการ
    for (const h of this.level.hazards) {
      if (!h.smashed) continue;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += SPEEDUP.smash.gravity * dt;
      h.rot += h.spin * dt;
      h.life -= dt;
    }

    const b = this.player.box;
    const bx = b.x + this.camera;
    for (const h of this.level.hazards) {
      const box = this.level.hazardBox(h);
      if (!box) continue;                        // ไฟกำลังดับ หรือโดนชนไปแล้ว
      if (!rectHit(bx, b.y, b.w, b.h, box.x, box.y, box.w, box.h)) continue;

      // ตัวโตจากกระป๋องหรือติดสปีด = พุ่งชนให้กระเด็น ไม่ใช่ทะลุผ่านเฉย ๆ
      // เงื่อนไขและผลลัพธ์ชุดเดียวกับสิ่งกีดขวาง ผู้เล่นจึงไม่ต้องเรียนรู้ข้อยกเว้นใหม่
      if (this.dashing || this.big > 0) {
        this.smashHazard(h);
        continue;
      }
      if (this.skillSafe || this.talents.phasing || this.invuln > 0) break;
      if (this.shielded) {
        this.shielded = false;
        this.invuln = SHIELD.invulnFrames;
        this.shake = 10;
        // เดิมไม่มีเม็ดฝุ่นตรงนี้ ทั้งที่ตอนโล่แตกกับสิ่งกีดขวางมี
        // โล่แตกสองแบบจึงให้ภาพไม่เท่ากันโดยไม่มีเหตุผล
        this.particles.burst(bx + b.w / 2, b.y + b.h / 2, 16, 'dust', 6);
        sfx.shieldBreak();
        break;
      }
      if (this.talents.tryReflect(this, cx, cy)) break;
      this.takeHit(cx, cy);
      break;
    }
  }

  // ── ด่านย่อย ───────────────────────────────────────────────

  /**
   * เดินเวลาของฉาก แล้วสลับไปฉากถัดไปเมื่อครบเวลา
   *
   * ── ลำดับที่เกิดขึ้นตอนครบเวลาหนึ่งฉาก ──
   *   1. ปล่อยขวดพลังใหญ่ไว้ข้างหน้า = รางวัลผ่านด่าน (ที่เดียวที่ขวดโผล่แล้ว)
   *   2. สลับลำดับท่อนกับธีมภาพเป็นของฉากถัดไป — ท่อนที่วางไว้แล้วยังเป็นของเดิม
   *   3. เริ่มไล่สีจานสีเก่าไปใหม่ ใช้เวลา SCENE.fadeFrames
   *
   * จานสีถูกคำนวณใหม่ทุกเฟรมระหว่างไล่สีเท่านั้น จบแล้วชี้ไปที่จานสีจริงของฉาก
   * ไม่ต้องผสมทิ้งทุกเฟรมตลอดทั้งตา
   */
  /**
   * กำลังวิ่งอยู่บนทางโล่งที่คั่นระหว่างฉากหรือเปล่า
   *
   * ช่วงนี้ต้องไม่มีของประจำแมพโผล่ (ดู updateFallers / updateHazards)
   * ไม่งั้นทางเชื่อมที่ตั้งใจให้เป็นจังหวะพักจะกลายเป็นด่านอีกด่านหนึ่ง
   */
  get onBridge() {
    return this.camera + PLAYER_X < this.bridgeEnd;
  }

  /**
   * ตั้งเส้นตายของฉากใหม่
   *
   * ด่านที่วิ่งวนไม่รู้จบใช้เวลาเป็นตัวจบฉากเหมือนเดิม (SCENE.frames = หนึ่งนาที)
   * ด่านที่เขียนลำดับท่อนเองจบด้วย "ท่อนสุดท้าย" แทน จึงต้องดันเส้นตายออกไปไกล ๆ
   * ไม่งั้นนาฬิกาจะตัดจบกลางลำดับที่ออกแบบไว้ — ครัวกลางคืนยาวกว่าหนึ่งนาทีพอสมควร
   *
   * ดันออกไปเฉย ๆ ไม่ได้ตั้งเป็น Infinity เพราะปุ่ม "ข้ามฉาก" ในหน้าดีบั๊กสั่งข้าม
   * ด้วยการดันนาฬิกาให้ถึงเส้นตาย ถ้าเป็น Infinity ปุ่มนั้นจะพัง
   */
  armSceneClock(stage) {
    this.nextSceneAt = this.tick + (Level.loops(stage) ? SCENE.frames : SCENE.frames * 100);
  }

  /**
   * ความคืบหน้าของฉากนี้ 0 → 1 (หลอดระยะบน HUD อ่านค่านี้)
   * ด่านที่จบตามลำดับท่อนวัดด้วย "ระยะที่วิ่งไปแล้ว" ส่วนด่านที่วิ่งวนวัดด้วยเวลาเหมือนเดิม
   */
  get runBar() { return !this.weeklyBoss; }

  get sceneProgress() {
    if (this.weeklyBoss) return this.weeklyBoss.state.boss.crack / this.weeklyBoss.phases;
    if (this.weekly) return this.weekly.progress(this.camera + PLAYER_X + this.player.ox - this.weekly.startX);
    // กำลังเปลี่ยนฉากอยู่ (ไล่สีอยู่ หรือเดินอยู่ในทางเข้าด่าน) = ด่านนี้จบแล้ว หลอดเต็ม
    if (this.nextScene || this.gate) return 1;
    const span = this.level.routeSpan;
    // ── ทำไมเส้นชัยไม่ใช่ปลายท่อนสุดท้าย ──
    // ฉากเปลี่ยนตั้งแต่ "ปูท่อนสุดท้ายเสร็จ" ซึ่งตอนนั้นแมวยังตามอยู่ข้างหลังราวจอครึ่ง
    // บวกอีกท่อน (ดู Level.ensureAhead) ถ้าวัดถึงปลายจริง หลอดจะค้างอยู่ราว 80%
    // แล้วกระโดดเป็นเต็มตอนเข้าทางเข้า — หักระยะล่วงหน้าออกไปเลย หลอดจึงเต็มพอดีจังหวะ
    const goal = span ? span.to - (VIEW.W + LEVEL.chunkW) : 0;
    const k = span && goal > span.from
      ? (this.camera + PLAYER_X - span.from) / (goal - span.from)
      : 1 - (this.nextSceneAt - this.tick) / SCENE.frames;
    return Math.max(0, Math.min(1, k));
  }

  updateWeekly(cx, cy, dt) {
    const weekly = this.weekly;
    const body = this.bodyRect(cx, cy);
    if (this.mini && !this.mini.after(dt)) this.mini = null;
    this.fish?.step(dt); this.starTray?.step(dt, this);
    if (this.journey?.busy) return this.journey.step(dt);
    this.journey?.watch(dt);
    // ถึงลานโล่ง: เริ่มมินิเกมก่อนถึงกลางลานพอให้กล้องค่อย ๆ หยุดตรงพอดี
    const mg = weekly.minigame, Scene = mg && !mg.used && this.minigames?.[mg.id];
    if (Scene && !mg.warm && this.camera >= weekly.gladeCam - Scene.RUN_IN - 3000) { mg.warm = true; preloadTrack('page-' + Scene.SONG); }      // ใกล้ถึงแล้ว โหลดเพลงรอไว้
    if (Scene && this.camera >= weekly.gladeCam - Scene.RUN_IN) { mg.used = true; this.fish?.rest(); this.mini = new Scene(this); setMusicFade(this.mini.volume ?? 1); this.syncMusic(); return; }
    if (weekly.stepFalls(this.camera - weekly.startX, dt)) sfx.hopeStarDrop();
    weekly.collect((x, y, r) => circleHitsRect(x + weekly.startX, y, r, body));
    if (cx - weekly.startX < weekly.stage.end) return;
    if (this.journey) return this.journey.clear(cx, cy);      // วิ่งต่อไปด่านถัดไปโดยไม่ตัดฉาก
    // ผ่านเส้นชัย = จบรอบของด่านนี้ (ไม่วิ่งต่อเข้าด่านถัดไป) — วิ่งฉลองบนทางโล่งครู่เดียวแล้วขึ้นหน้าสรุป
    if (!weekly.clearing) {
      this.fish?.rest();
      this.noticeText = `ผ่านด่าน ${weekly.index + 1} แล้ว!`;
      this.notice = SCENE.noticeFrames;
      this.particles.burst(cx, cy, 26, 'letter', 7);
      this.particles.burst(cx, cy, 18, 'mint', 6);
      sfx.levelUp();
    }
    weekly.clearing += dt;
    if (weekly.clearing >= WEEKLY_CLEAR_FRAMES && this.player.onGround) this.finishWeekly('cleared');
  }

  /** เริ่มกลางด่าน (ปุ่ม "ลองเล่นตรงนี้" ในหน้าออกแบบ): camera = ระยะกล้องนับจากหัวด่าน · ของที่เลยมาแล้วถือว่าผ่าน */
  skipWeekly(camera) {
    const weekly = this.weekly;
    if (!weekly || !(camera > 0)) return;
    this.camera = weekly.startX + camera;
    for (const p of weekly.pickups) if (p.x < camera + PLAYER_X) p.got = true;
    if (weekly.minigame && this.camera > weekly.gladeCam) weekly.minigame.used = true;
    if (this.fish) this.fish.plan = weekly.fishPlan(camera + PLAYER_X);
    this.level.ensureAhead(this.camera);
  }

  finishWeekly(outcome) {
    if (outcome === 'won' && this.journey?.win()) return;      // มีฉากฉลองต่อก่อนหน้าสรุปใหญ่
    const kept = outcome === 'quit' && this.journey?.leave();      // ออกระหว่างเดินทาง: ด่านที่เพิ่งผ่านบันทึกไปแล้ว
    const score = outcome === 'cleared' ? this.weekly.score + stageScore(this).score : this.score;      // ผ่านด่าน = บวกคะแนนมินิเกม/ลูกสมุนด้วย
    if (!this.weekly?.finish(outcome, { lives: this.lives, score, fish: this.fish?.count || 0 }) && !kept) return;
    this.state = STATE.DEAD;
    if (this.weeklyBoss) this.syncMusic();
    this.onWeeklyEnd(this.weekly);
  }

  updateScene(dt) {
    // ── อยู่ในทางเข้าด่าน ──
    // สลับฉากเกิดข้างใน updateGate ตอนจอถูกอาคารปิดเต็ม ไม่มีการไล่สีแบบทางเชื่อมเดิม
    if (this.gate) {
      this.updateGate(dt);
      return;
    }

    if (this.nextScene) {
      // ยังวิ่งไม่ถึงทางเชื่อม = ยังไม่เริ่มไล่สี
      // ผู้เล่นจะได้อยู่กับฉากเก่าจนวิ่งพ้นของที่วางไว้แล้วจริง ๆ
      // ถ้าไล่สีทันทีตอนครบเวลา ฉากจะเปลี่ยนตั้งแต่ยังหลบหนามของฉากเดิมอยู่
      if (this.camera + PLAYER_X < this.bridgeAt) return;

      this.fade += dt;
      const t = Math.min(1, this.fade / SCENE.fadeFrames);
      this.pal = mixPalette(this.scene.palette, this.nextScene.palette, t);
      if (t >= 1) {
        // ถึงปลายทางแล้ว เลิกผสมสีทุกเฟรม กลับไปใช้จานสีจริงของฉากใหม่
        this.scene = this.nextScene;
        this.pal = this.scene.palette;
        this.nextScene = null;
        this.fade = 0;
        this.syncMusic();                       // เพลงประจำแมพใหม่เริ่มตรงนี้
        this.armSceneClock(this.scene);
      }
      return;   // ระหว่างไล่สียังไม่เริ่มนับเวลาฉากใหม่ กันเปลี่ยนซ้อนกัน
    }

    // ── ถึงเวลาเปลี่ยนฉากหรือยัง ──
    // ด่านที่วิ่งวน: ครบนาที
    // ด่านที่เขียนลำดับท่อนเอง: ปูท่อนสุดท้ายเสร็จแล้ว (ตอนนั้นผู้เล่นยังวิ่งตามอยู่ข้างหลัง
    //   ราวสองท่อน ทางเข้าด่านถัดไปจึงถูกวางต่อท้ายท่อนสุดท้ายพอดี วิ่งถึงแล้วเข้าได้เลย)
    // นาฬิกายังมีผลอยู่ทั้งสองแบบ ปุ่ม "ข้ามฉาก" ในหน้าดีบั๊กจึงยังใช้ได้เหมือนเดิม
    if (this.tick < this.nextSceneAt && !this.level.routeDone) return;

    this.sceneIndex++;
    this.clearedScenes++;
    // ฉากที่เพิ่งวิ่งจบคือ this.scene (ยังไม่ได้สลับ — สลับตอนไล่สี/ในทางเข้า)
    this.clears[this.scene.id] = (this.clears[this.scene.id] || 0) + 1;
    const next = sceneAt(this.stage.id, this.sceneIndex);

    // ฉากที่มีทางเข้าของตัวเอง — วิ่งทะลุสถานที่จริงแทนทางเชื่อมไล่สี (gates.js)
    const gate = gateFor(next);
    if (gate) {
      this.beginGate(gate, next);
      return;
    }

    // ── ต่อทางโล่งคั่นก่อนเข้าฉากใหม่ ──
    // ท่อนที่ 0 คือทางเรียบล้วน ไม่มีหนามไม่มีหลุม มีแต่ปลาให้เก็บ
    // ต่อไว้หน้าเส้นทางของฉากใหม่ ผู้เล่นจึงวิ่งยาว ๆ เก็บขวดได้ก่อนเจอของจริง
    const bridge = Array.from({ length: SCENE.bridgeChunks }, () => ({ p: 0 }));
    this.level.switchRoute([...bridge, ...Level.routeFor(next)], next.theme, Level.loops(next));

    // nextChunkX คือจุดที่ท่อนถัดไปจะไปวาง = จุดเริ่มของทางเชื่อมพอดี
    // ของที่วางไว้ล่วงหน้าแล้วยังเป็นของฉากเก่า ทางเชื่อมจึงเริ่มหลังจากนั้น
    this.bridgeAt = this.level.nextChunkX;
    this.bridgeEnd = this.bridgeAt + SCENE.bridgeChunks * LEVEL.chunkW;

    // รางวัลผ่านด่าน — วางไว้ "ในทางเชื่อม" ไม่ใช่ที่ระยะคงที่หน้าจอแบบเดิม
    // เดิมวางที่ camera+VIEW.W+120 ซึ่งตกอยู่กลางของฉากเก่าที่ยังมีหนามอยู่
    this.level.spawnPotion(this.bridgeAt + 240);

    this.noticeText = 'ผ่านด่าน! กำลังเข้า' + next.name;
    this.notice = SCENE.noticeFrames;
    sfx.bonus();

    this.nextScene = next;
    this.fade = 0;
  }

  // ── ความสามารถประจำตัว ─────────────────────────────────────

  /**
   * เดินสถานะความสามารถ แล้วจัดการเม็ดที่โปรยลงมา
   * เรียกทุกเฟรมของช่วงวิ่งปกติเท่านั้น — ระหว่างโบนัสไม่ชาร์จและไม่โปรย
   * เพราะโบนัสเป็นรางวัลอยู่แล้ว ถ้าซ้อนกันอีกจะกลายเป็นคะแนนฟรีจนไม่มีความหมาย
   */
  updateSkill(dt, cx, cy) {
    if (this.skill > 0) {
      this.skill -= dt;

      const tn = this.skillDef.tune;
      if (tn.rain === 'sky') this.spawnSkyTrain(dt, tn);
      if (tn.pulse) this.updatePulse(dt, tn.pulse, cx);
      // โปรยเม็ดใหม่จากเหนือจอเป็นจังหวะ กระจายทั่วความกว้างจอ
      this.rainTick = (this.rainTick || 0) + dt;
      const every = tn.rainEvery || SKILL.rainEvery;
      while (tn.rain === 'fall' && this.rainTick >= every) {
        this.rainTick -= every;
        this.rain.push({
          x: this.camera + 120 + Math.random() * (VIEW.W - 140),
          y: -20 - Math.random() * 90,
          vy: SKILL.fallV * (0.8 + Math.random() * 0.5),
          // เลขประจำเม็ด สุ่มครั้งเดียวตอนเกิดแล้วไม่เปลี่ยนอีกเลย
          // ใช้เลือกว่าเม็ดนี้เป็นผลไม้ชนิดไหน / หยดน้ำสีอะไร (ดู drawRain)
          // ห้ามคำนวณจากตำแหน่ง เพราะตำแหน่งขยับทุกเฟรมทั้งจากกล้องและจากแรงดูด
          seed: Math.random(),
          got: false,
        });
      }

      if (this.skill <= 0) {
        this.skill = 0;
        this.pulseR = -1;
        this.skillBlink = SKILL.blinkFrames;
      }
    } else if (this.skillBlink > 0) {
      this.skillBlink = Math.max(0, this.skillBlink - dt);
      // คืนเพลงหลักตอนกะพริบจบ ไม่ใช่ตอนฤทธิ์หมด
      // จะได้ยังรู้สึกว่าอยู่ในช่วงพิเศษจนกว่าจะกลับปกติจริง ๆ
      if (this.skillBlink === 0) this.syncMusic();
    }
    // ── เลิกชาร์จเองตามเวลาแล้ว (เกมเพลย์ใหม่ 25 ต.ค. 2026) ── เกจพุงอิ่มเต็มจากการกิน (pickTreats) แล้วผู้เล่นกดใช้เอง (useSkill)

    // เม็ดที่โปรยแล้ว: ร่วงลงมาก่อน พอเข้าระยะก็พุ่งเข้าตัวเอง
    if (!this.rain.length) return;
    const pullRange = this.skillDef.tune.pull || SKILL.pullRange;
    const rainCfg = {
      range: pullRange,
      base: SKILL.minPull,
      rush: SKILL.rush,
      turn: SKILL.turn,
      ease: SKILL.ease,
    };
    let kept = 0;
    for (const d of this.rain) {
      if (d.got) continue;
      const dx = cx - d.x;
      const dy = cy - d.y;
      const dist = Math.hypot(dx, dy);

      if (dist < pullRange && dist > 1) {
        // สืบทอดความเร็วที่กำลังร่วงอยู่มาเป็นความเร็วตั้งต้น
        // เม็ดจึงโค้งจากแนวดิ่งเข้าหาตัว แทนที่จะหักศอกทันทีที่เข้าระยะ
        if (d.mvx === undefined) {
          d.mvx = 0;
          d.mvy = d.vy;
        }
        seek(d, cx, cy, dist, rainCfg, dt);
      } else {
        d.y += d.vy * dt;
      }

      if (dist < SKILL.pickR) {
        d.got = true;
        this.combo++;
        this.comboMiss = 0;
        if (this.combo > this.comboBest) this.comboBest = this.combo;
        this.treat += Math.round((SCORING.pointsPerRain + this.foodBonus) * this.skillTreatMult * this.comboMult * this.skillComboX);
        this.particles.burst(d.x, d.y, 9, 'kibble');
        sfx.kibble();
      } else if (d.y < VIEW.H + 60 && d.x > this.camera - 120) {
        this.rain[kept++] = d;
      }
    }
    this.rain.length = kept;
  }

  /**
   * คลื่นเสียงของสกิลคริสตัล — วงแหวนขยายจากตัวออกไปข้างหน้า
   *
   * ทุบของตอนขอบคลื่นไปถึงจริง ไม่ใช่ทุบทั้งจอพร้อมกันตอนร้อง ภาพวงแหวนกับของที่แตกจึงตรงกัน
   * ใช้ smashObstacle / smashHazard ตัวเดียวกับพุ่งชน คะแนนกับท่ากระเด็นจึงเหมือนกันทุกประการ
   * ของที่อยู่ข้างหลังตัวเกิน 60px ไม่นับ (ผ่านไปแล้ว ทุบไปก็ไม่มีใครเห็น)
   */
  updatePulse(dt, pu, cx) {
    this.pulseT += dt;
    if (this.pulseT >= pu.every) {
      this.pulseT -= pu.every;
      this.pulseR = 0;
      sfx.double();
    }
    if (this.pulseR < 0) return;
    this.pulseR += pu.speed * dt;
    const back = cx - 60;
    const edge = cx + this.pulseR;
    for (const o of this.level.obstacles) {
      if (o.x > edge) break;
      if (o.smashed || o.x + o.w < back) continue;
      this.smashObstacle(o);
      this.spawnGems(o.x + o.w / 2, o.y + o.h / 2, pu.gems);
    }
    for (const h of this.level.hazards) {
      if (h.smashed || h.x > edge || h.x + h.w < back) continue;
      this.smashHazard(h);
      this.spawnGems(h.x + h.w / 2, h.y + h.h / 2, pu.gems);
    }
    for (const f of this.level.fallers) {
      if (f.dead || f.warn > 0 || f.x > edge || f.x + f.w < back) continue;
      f.dead = true;
      this.particles.burst(f.x + f.w / 2, f.y + f.h / 2, 14, 'nip', 6);
      this.spawnGems(f.x + f.w / 2, f.y + f.h / 2, pu.gems);
    }
    if (this.pulseR > pu.reach) this.pulseR = -1;
  }

  /** เม็ดคริสตัลจากของที่แตก — ใส่ array ฝนเดิม ร่วงช้า ๆ แล้วถูกดูดเข้าตัวด้วยโค้ดชุดเดียวกับฝน */
  spawnGems(x, y, n) {
    for (let i = 0; i < n; i++) {
      this.rain.push({
        x: x + (i - (n - 1) / 2) * 22,
        y: Math.min(y, GROUND_Y - 30) - i * 10,
        vy: 1.1,
        seed: Math.random(),
        got: false,
      });
    }
  }

  /**
   * ขบวนขนมของสกิลบิน — แถวเม็ดเรียงแนวนอนลอยนิ่งอยู่บนฟ้า เกิดที่ขอบจอขวา
   * ใช้ array ฝนเดิม (vy = 0 คือไม่ร่วง) การดูด/เก็บ/ทิ้งจึงเป็นโค้ดชุดเดียวกับเต้นทั้งหมด
   * สุ่มระดับแต่ไม่ซ้ำขบวนก่อน ผู้เล่นจึงต้องขยับทุกขบวน ไม่ใช่นิ่งอยู่ระดับเดียวแล้วได้หมด
   */
  spawnSkyTrain(dt, tn) {
    this.skyTrain += dt;
    if (this.skyTrain < tn.trainEvery) return;
    this.skyTrain -= tn.trainEvery;
    // ขบวนที่ลอยมาไม่ถึงตัวก่อนหมดฤทธิ์ไม่ต้องปล่อย — ตอนนั้นน้องร่วงลงพื้นแล้ว
    // ถ้าปล่อยไปจะเห็นขนมลอยค้างบนฟ้าผ่านหัวไปทั้งแถว อ่านเป็น "พลาด" ทั้งที่ไม่มีทางเก็บทัน
    if (this.skill < (VIEW.W + 30 - PLAYER_X) / Math.max(1, this.speed)) return;
    const n = tn.lanes.length;
    let lane = Math.floor(Math.random() * n);
    if (lane === this.lastSkyLane) lane = (lane + 1 + Math.floor(Math.random() * (n - 1))) % n;
    this.lastSkyLane = lane;
    // กลางตัวแมวตอนบินระดับนั้น = เท้า − ครึ่งความสูงตัว
    const y = tn.lanes[lane] - BODY.standH / 2;
    const x0 = this.camera + VIEW.W + 30;
    for (let i = 0; i < tn.trainLen; i++) {
      this.rain.push({
        x: x0 + i * 36,
        // โค้งขึ้นลงนิดหนึ่งตามแถว อ่านเป็น "ขบวน" ไม่ใช่เส้นตรงแข็ง ๆ
        y: y + Math.sin(i * 0.9) * 8,
        vy: 0,
        seed: Math.random(),
        got: false,
      });
    }
  }

  // ── โหมดโบนัส ──────────────────────────────────────────────

  /**
   * เริ่มโบนัส — ไม่แตะ state ของด่านเลย แค่ "หยุดใช้มัน" ชั่วคราว
   *
   * ระหว่างโบนัส this.camera ไม่ขยับเลย ทั้งด่าน หลอดระยะ และระยะทางสะสม
   * จึงค้างอยู่ที่เดิมทั้งหมด ฉากฟ้าเลื่อนด้วยกล้องของตัวเอง (bonusCam)
   * พอปลาพาลงมาส่ง แมวจึงกลับมายืนจุดเดิมที่ถูกช้อนขึ้นไป ไม่ใช่จุดใหม่ที่ไกลออกไป
   */
  startBonus() {
    // เข้าโบนัสได้ทั้งที่พลังแตะศูนย์ไปแล้ว = โบนัสมารับทันพอดี
    // ต้องคืนพลังให้ด้วย ไม่งั้นพอจบโบนัสก็ตายทันทีในเฟรมแรก การรอดจะไม่มีความหมาย
    // คืนไม่เต็มหลอด เพราะเป็นการรอดแบบเฉียดฉิว ไม่ใช่รางวัล
    if (this.dying > 0) {
      this.hp = HEALTH.max * 0.4;
      this.dying = 0;
    }
    this.bonus = BONUS.frames;
    this.bonusPhase = 'catch';
    this.bonusCam = this.camera;   // ฉากฟ้าเริ่มเลื่อนจากจุดที่ยืนอยู่ตอนนี้
    // ท่าพิเศษที่กำลังออกฤทธิ์จบทันที โบนัสคุมตัวน้องด้วยกติกาของมันเอง
    this.talents.onBonusStart(this);
    this.syncMusic();      // เพลงบนฟ้าต้องมาแทนเพลงเต้นทันที ถ้าความสามารถกำลังทำงานอยู่
    this.letters = 0;              // เริ่มสะสมคำใหม่หลังจบโบนัส

    // ยังไม่วาบตอนนี้ — ฉากยังเป็นพื้นอยู่ ปลาต้องว่ายเข้ามาให้เห็นก่อน
    // แสงวาบจะมาตอนตัดเข้าฉากฟ้าจริง ๆ ท้ายช่วง rise
    this.player.sliding = false;
    this.player.slideHeld = false;
    this.player.vy = 0;
    this.riseFrom = GROUND_Y;

    this.fishX = VIEW.W + 140;     // เริ่มนอกจอฝั่งขวา
    this.fishY = GROUND_Y - 74;
    this.fishDir = -1;             // หันซ้าย เพราะกำลังว่ายเข้าหาแมว

    // แนวอาหารเริ่มหลังจบช่วงทะยาน ไม่งั้นของแถวแรกจะไหลผ่านไปตอนยังอยู่ฉากพื้น
    //
    // นับเฉพาะ riseFrames — ช่วง catch กล้องไม่เลื่อนแล้ว (ดู worldMoves ใน updateBonus)
    // ถ้ายังบวก catchFrames อยู่ ของแถวแรกจะถูกวางล้ำไปข้างหน้าเกินจริง
    // แล้วผู้เล่นจะบินผ่านที่ว่างอยู่พักหนึ่งก่อนเจอของชิ้นแรก
    // ระยะทั้งหมดอยู่ใน bonusGeometry ตัวเดียวกับที่หน้าออกแบบด่านใช้วางของบนฟ้า
    const geo = bonusGeometry(this.speed);
    this.bonusTreats = buildBonusField(this.bonusCam + geo.fieldAt, geo.span);
    this.bonusMagnets = buildBonusMagnets(this.bonusCam + geo.catAt, geo.span, this.speed);
    sfx.bonus();
  }

  /**
   * ความคืบหน้าของเวทวาร์ป คิดจากเวลาของโบนัสตรง ๆ ไม่ต้องเก็บตัวจับเวลาแยก
   *   rise   0→1 ตลอดช่วงทะยานขึ้น (0 = ยังไม่ถึงช่วงนี้)
   *   arrive 0→1 ครึ่งวินาทีแรกหลังโผล่บนฟ้า (-1 = พ้นช่วงนั้นไปแล้ว)
   */
  warpAt() {
    const elapsed = BONUS.frames - this.bonus;
    const rise = (elapsed - BONUS.catchFrames) / BONUS.riseFrames;
    const after = elapsed - BONUS.catchFrames - BONUS.riseFrames;
    return {
      rise: this.bonusPhase === 'rise' ? Math.max(0, Math.min(1, rise)) : 0,
      arrive: this.bonusPhase === 'fly' && after < BONUS.arriveFrames ? after / BONUS.arriveFrames : -1,
    };
  }

  /**
   * จุดลงของปลา — จุดเดิมที่ช้อนขึ้นไป ถ้าตรงนั้นยืนไม่ได้ค่อยเลื่อนไปข้างหน้าทีละนิด
   *
   * ปกติแล้วจุดเดิมโล่งอยู่แล้ว (แมววิ่งผ่านมาได้) กล้องจึงไม่ขยับเลยสักพิกเซล
   * ที่ต้องเลื่อนมีสองกรณี: เข้าโบนัสตอนลอยข้ามหลุมอยู่ กับมีของจ่อข้างหน้าใกล้เกินจะหลบทัน
   */
  landingX() {
    const b = this.player.box;
    for (let i = 0; i <= 40; i++) {
      const x = this.camera + i * BONUS.landStep;
      this.level.ensureAhead(x);
      if (!this.level.hasSolid(x + b.x, BONUS.landRunway)) return x;
    }
    return this.camera;
  }

  /**
   * ปลาไล่ตามความสูงเป้าหมายแบบหน่วง แล้วบีบไม่ให้ห่างเกิน 9px
   * หน่วงอย่างเดียวไม่พอ ตอนผู้เล่นตีปีกรัว ๆ แมวขึ้นเร็วกว่าปลาไล่ทัน
   * วัดจริงแล้วห่างได้ถึง 12.6px ซึ่งเห็นชัดว่าแมวลอยหลุดจากหลัง
   */
  followFish(ideal, dt) {
    const y = this.fishY + (ideal - this.fishY) * Math.min(1, 0.3 * dt);
    return Math.max(ideal - 9, Math.min(ideal + 9, y));
  }

  /** หันหัวปลาทีละนิด ค่ากลางระหว่าง -1 กับ 1 จะเห็นเป็นปลากำลังหมุนตัวกลับ */
  turnFish(to, dt) {
    this.fishDir += (to - this.fishDir) * Math.min(1, 0.14 * dt);
  }

  /** งานที่ทำครั้งเดียวตอนเปลี่ยนช่วงฉาก */
  enterBonusPhase(to) {
    // เวทวาร์ปเริ่มพร้อมช่วงทะยานขึ้น เสียงยาวเท่าช่วงพอดี จบลงตรงที่แสงวาบขาว
    if (to === 'rise') sfx.warp();

    // ขาววาบตอนตัดขึ้นฟ้า ดำวาบตอนปิดฉากกลับลงพื้น
    if (to === 'fly' || to === 'fall') {
      this.flash = 1;
      this.flashInk = to === 'fall';
    }

    if (to === 'fall') {
      // ทิ้งของบนฟ้าให้หมดก่อนฉากพื้นจะกลับมา
      //
      // สนามโบนัสถูกปูไว้ยาวกว่าที่กล้องวิ่งจริงในช่วงลอย ของแถวท้าย ๆ
      // จึงยังค้างอยู่ข้างหน้าตอนเริ่มร่อนลง ถ้าไม่ทิ้ง มันจะถูกวาดทับ
      // ซ้อนกับด่านจริงเป็นภาพสองชั้น — เก็บก็ไม่ได้เพราะพ้นช่วง fly แล้ว
      this.bonusTreats = [];
      this.bonusMagnets = [];

      // ไม่ต้องปูทางใหม่รอ — กล้องด่านไม่ได้ขยับไปไหนตลอดช่วงโบนัส
      // ฉากพื้นที่โผล่กลับมาจึงเป็นภาพเดียวกับตอนที่ปลาช้อนแมวขึ้นไปเป๊ะ
      // (ของกับสิ่งกีดขวางก็หยุดตามไปด้วย เพราะ update ของด่านไม่ถูกเรียกในช่วงนี้)
      // เหลืออย่างเดียวคือเช็คว่าจุดเดิมยืนได้จริงไหม เผื่อขึ้นไปตอนกระโดดข้ามหลุมอยู่
      this.camera = this.landingX();
      this.level.ensureAhead(this.camera);
    }
  }

  updateBonus(dt, gdt = dt) {
    this.bonus -= dt;

    const p = this.player;
    const elapsed = BONUS.frames - this.bonus;
    const carry = BONUS.carryUp;
    const restX = PLAYER_X - 6;      // ตำแหน่งจอที่ปลาลอยอยู่ใต้เท้าแมว

    // เลือกช่วงฉากจากเวลา แล้วค่อยยิงงาน "ตอนเข้าช่วง" ทีหลัง
    // แยกสองขั้นแบบนี้เพื่อให้แสงวาบกับการไล่สร้างด่านเกิดครั้งเดียวจริง ๆ
    const prev = this.bonusPhase;
    let phase;
    if (elapsed < BONUS.catchFrames) phase = 'catch';
    else if (elapsed < BONUS.catchFrames + BONUS.riseFrames) phase = 'rise';
    else if (this.bonus < BONUS.leaveFrames) phase = 'leave';
    else if (this.bonus < BONUS.leaveFrames + BONUS.fallFrames) phase = 'fall';
    else phase = 'fly';
    this.bonusPhase = phase;
    if (prev !== phase) this.enterBonusPhase(phase);

    // ── โลกหยุดนิ่งในสามช่วงที่ผู้เล่นทำอะไรไม่ได้ ──
    // catch = ปลากำลังว่ายเข้ามารับ / fall = ปลากำลังพาร่อนลง / leave = ปลาวางแล้วว่ายจากไป
    //
    // เดิมกล้องเลื่อนตลอดทุกช่วง ภาพที่ได้คือฉากไหลผ่านไปเรื่อย ๆ ทั้งที่แมว
    // ไม่ได้วิ่งเอง กำลังยืนรอปลาอยู่ ซึ่งอ่านไม่ออกว่าเป็นคัตซีนหรือยังเล่นอยู่
    // หยุดกล้องแล้วจังหวะจะชัดขึ้นมาก: หยุด -> ดูปลามารับ -> ขึ้นฟ้า -> ลง -> วิ่งต่อ
    const worldMoves = phase === 'rise' || phase === 'fly';
    if (worldMoves) this.bonusCam += this.speed * gdt;

    // ── หลอดระยะของฉากต้องนิ่งด้วย ──
    // หลอดนั้นอ่านจาก nextSceneAt - tick (เวลาเดินตลอด แม้ตอนอยู่บนฟ้า)
    // ถ้าไม่เลื่อนเส้นตายตามไปด้วย หลอดจะเดินต่อทั้งที่ด่านข้างล่างหยุดสนิท
    this.nextSceneAt += dt;

    // ── อารมณ์บนหน้าแมวตลอดช่วงโบนัส ──
    // ไล่เป็นเรื่องเดียวกันสามจังหวะ: ดีใจตอนปลามารับ -> ตาเป็นประกายตอนลอยอยู่บนฟ้า
    // ที่มีของกินเต็มไปหมด -> เศร้าตอนต้องกลับลงพื้น
    //
    // ช่วง rise กับ fly เคยเป็นหน้าเปล่า ซึ่งเป็นช่วงที่ยาวที่สุดและเป็นช่วงเดียว
    // ที่ผู้เล่นได้มองหน้าแมวนาน ๆ เพราะไม่มีอะไรให้หลบ
    this.catMood = phase === 'catch' ? 'happy'
      : (phase === 'rise' || phase === 'fly') ? 'starry'
      : (phase === 'fall' || phase === 'leave') ? 'sad'
      : '';

    if (phase === 'catch') {
      // ปลาว่ายเข้ามาจากขอบขวา ชะลอตอนใกล้ถึงตัว (ease-out กำลังสาม)
      const k = Math.min(1, elapsed / BONUS.catchFrames);
      const e = 1 - Math.pow(1 - k, 3);
      this.fishX = (VIEW.W + 140) + (restX - (VIEW.W + 140)) * e;
      this.fishY = (GROUND_Y - 74) + (GROUND_Y - 18 - (GROUND_Y - 74)) * e;
      this.turnFish(-1, dt);

      // ช้อนขึ้นเฉพาะ 30% สุดท้าย ก่อนหน้านั้นแมวยืนรออยู่กับที่
      const lift = Math.max(0, (k - 0.7) / 0.3);
      const smooth = lift * lift * (3 - 2 * lift);
      // กระโดดดีใจอยู่กับที่ระหว่างรอ แล้วจางหายไปตอนถูกช้อนขึ้น
      // ใช้ค่าสัมบูรณ์ของ sin เพราะอยากได้ "เด้งขึ้นแล้วแตะพื้น" ซ้ำ ๆ
      // ถ้าใช้ sin ตรง ๆ แมวจะจมลงไปใต้พื้นครึ่งรอบ
      const hop = Math.abs(Math.sin(elapsed * 0.26)) * 15 * (1 - smooth);
      p.y = GROUND_Y - hop + ((this.fishY - carry) - GROUND_Y) * smooth;
      p.vy = 0;
      if (k > 0.7 && elapsed % 3 < dt) {
        this.particles.burst(PLAYER_X + this.camera, GROUND_Y, 3, 'mint', 3);
      }
    } else if (phase === 'rise') {
      // ทะยานขึ้น — คุมไม่ได้ ให้ดูเป็นการ "ถูกปลาพาขึ้นฟ้า"
      const t = Math.min(1, (elapsed - BONUS.catchFrames) / BONUS.riseFrames);
      const e = 1 - (1 - t) * (1 - t);
      const from = GROUND_Y - 18;
      this.fishX += (restX - this.fishX) * Math.min(1, 0.2 * dt);
      this.fishY = from + (BONUS.flyY + carry - from) * e;
      p.y = this.fishY - carry;
      p.vy = 0;
      this.turnFish(1, dt);   // หมุนตัวกลับไปหันทางที่วิ่ง
      if (elapsed % 4 < dt) {
        this.particles.burst(PLAYER_X + this.bonusCam, p.y + 30, 4, 'mint', 3);
      }
    } else if (phase === 'fly') {
      p.vy += BONUS.gravity * dt;
      p.y += p.vy * dt;
      if (p.y < BONUS.topY) { p.y = BONUS.topY; p.vy = 0; }
      if (p.y > BONUS.floorY) { p.y = BONUS.floorY; p.vy = 0; }
      // ปลาตามช้ากว่าแมวนิดหน่อย ได้ความรู้สึกว่ามีน้ำหนักจริง ไม่ใช่ติดกาว
      // แต่ต้องคุมเพดานความห่างไว้ ไม่งั้นตอนตีปีกรัว ๆ แมวจะลอยหลุดจากหลังปลา
      this.fishY = this.followFish(p.y + carry, dt);
      this.fishX += (restX - this.fishX) * Math.min(1, 0.2 * dt);
      this.turnFish(1, dt);
    } else if (phase === 'fall') {
      // ร่อนลง — เข้าหาพื้นแบบ ease ไม่ต้องจำตำแหน่งตั้งต้น
      p.y += (GROUND_Y - p.y) * Math.min(1, 0.085 * dt);
      p.vy = 0;
      this.fishY = this.followFish(p.y + carry, dt);
      this.fishX += (restX - this.fishX) * Math.min(1, 0.2 * dt);
      this.turnFish(1, dt);
    } else {
      // ปล่อยแมวลงจุดเดิม แล้วว่ายออกไปทางซ้าย
      p.y = GROUND_Y;
      p.vy = 0;
      this.turnFish(-1, dt);
      // ถอยลงนิดหน่อยก่อนเร่งออก ให้เห็นจังหวะ "วางแล้วค่อยไป"
      const gone = 1 - this.bonus / BONUS.leaveFrames;
      this.fishX -= BONUS.leaveSpeed * gone * dt;
      this.fishY += ((GROUND_Y - 52) - this.fishY) * Math.min(1, 0.08 * dt);
    }

    // แมวยืนบนหลังปลาตลอด ท่าวิ่งจึงถูกกว่าท่าลอยกลางอากาศ
    p.onGround = true;
    // ขาสับเฉพาะตอนโลกยังเลื่อนอยู่ — ช่วงที่หยุดนิ่งแล้วขายังสับ
    // จะอ่านเป็นแมววิ่งอยู่กับที่ ซึ่งขัดกับภาพที่ฉากหลังหยุดสนิท
    if (worldMoves) p.runPhase += this.speed * dt * 0.06;

    // ── รูปทรงตัวต้องคลายกลับเป็นปกติก่อนปลามาถึง ──
    //
    // squash คือสปริง "ยืด/แบน" ที่ jump() กับจังหวะลงพื้นเป็นคนตั้งค่า
    // และ Player.update เป็นคนคลายกลับทุกเฟรม — แต่ช่วงโบนัสไม่ได้เรียก Player.update
    // ค่าที่ค้างอยู่ ณ วินาทีที่เข้าโบนัส จึงถูกแช่ไว้ยาวสิบเจ็ดวินาทีของช่วงโบนัส
    //
    // วัดจริงแล้ว: เข้าโบนัสตอนเพิ่งลงพื้น (+0.85) ตัวกว้าง 1.22 เท่า สูง 0.75 เท่า = บวม
    //           เข้าตอนเพิ่งถีบขึ้น (-0.90) ตัวกว้าง 0.77 เท่า สูง 1.27 เท่า = หดยืด
    //
    // คลายด้วยสปริงตัวเดียวกันกับตอนวิ่ง จึงดูเป็นการตั้งหลักกลับ ไม่ใช่รูปกระตุกกลับ
    // ที่อัตรานี้เหลือไม่ถึง 0.4% ภายใน 32 เฟรม ซึ่งคือจังหวะที่ปลาเริ่มช้อนตัวขึ้นหลังพอดี
    // แมวจึงกลับเป็นทรงปกติเสร็จก่อนปลามาถึงเสมอ ไม่ว่าจะเข้าโบนัสตอนอยู่ท่าไหน
    p.squash += (0 - p.squash) * 0.16 * dt;

    // หางก็ถูกแช่ด้วยเหตุผลเดียวกัน ค้างเอียงอยู่มุมเดิมทั้งช่วง
    // แมวยืนบนหลังปลา (p.onGround = true ข้างบน) จึงใช้เป้าหมายชุดเดียวกับท่าวิ่ง
    const tailTarget = Math.sin(p.runPhase * p.gaitK * 2 + 0.9);
    p.tailLag += (tailTarget - p.tailLag) * 0.2 * dt;

    // ฉากพื้นถูกวาดในทุกช่วงยกเว้นตอนลอย จึงต้องมีด่านรออยู่จริง
    if (phase !== 'fly') this.level.ensureAhead(this.camera);

    const b = p.box;
    // ของบนฟ้าปูไว้ในพิกัดของ bonusCam จึงต้องเทียบกับกล้องตัวนั้น ไม่ใช่กล้องด่านที่ถูกแช่ไว้
    const cx = b.x + this.bonusCam + b.w / 2;
    const cy = b.y + b.h / 2;

    // เก็บของได้เฉพาะตอนอยู่ฉากฟ้า ช่วงเปิดกับปิดแมวอยู่ในมือปลา
    // ตอนนี้ของบนฟ้าทุกชิ้นก็อยู่ในช่วงนี้ทั้งหมดแล้ว จึงไม่มีอะไรตกหล่น
    const collecting = phase === 'fly';

    // เก็บแม่เหล็กก่อนดูด ลูกที่เพิ่งแตะจะได้ออกฤทธิ์ในเฟรมเดียวกันเลย
    if (collecting) for (const m of this.bonusMagnets) {
      if (m.got) continue;
      if (Math.hypot(cx - m.x, cy - m.y) < BONUS_MAGNET.pickR) {
        m.got = true;
        this.magnet = MAGNET.frames;
        this.particles.burst(m.x, m.y, 16, 'mint', 5);
        sfx.magnet();
      }
    }

    // ตัวจับเวลาแม่เหล็กต้องเดินตอนอยู่บนฟ้าด้วย ไม่งั้นลูกที่เก็บมาก่อนเข้าโบนัส
    // จะค้างเวลาไว้แล้วไปหมดอายุทีเดียวตอนกลับลงพื้น
    if (this.magnet > 0) this.magnet -= dt;

    if (this.magnet > 0 && collecting) {
      for (const f of this.bonusTreats) {
        if (f.got) continue;
        const dx = cx - f.x;
        const dy = cy - f.y;
        const d = Math.hypot(dx, dy);
        if (d > BONUS_PULL.range || d < 1) continue;
        seek(f, cx, cy, d, BONUS_PULL, dt);
      }
    }

    if (collecting) for (const f of this.bonusTreats) {
      if (f.got) continue;
      if (Math.hypot(cx - f.x, cy - f.y) < f.r + BONUS.pickPad) {
        f.got = true;
        markGot(f, this.tick);
        // ตารางเดียวกับในด่าน (TREATS) — บนฟ้าไม่คูณสมบัติ และอนุภาคน้อยกว่าเพราะเก็บถี่มาก
        const def = treatOf(f.kind);
        this.treat += def.points + this.foodBonus;
        sfx[def.sfx]();
        this.particles.burst(f.x, f.y, 8, def.burst[0]);
      }
    }

    this.score = Math.floor(this.distance / SCORING.pxPerScorePoint) + this.treat;
    this.particles.update(dt);
    this.shake *= 0.9;

    if (this.bonus <= 0) {
      // ไม่ต้องวาบตรงนี้แล้ว ฉากพื้นโผล่มาตั้งแต่ช่วง fall
      // ตอนนี้แค่คืนการควบคุมให้ผู้เล่นเงียบ ๆ ปลาว่ายพ้นจอไปแล้ว
      this.bonus = 0;
      this.bonusPhase = '';
      this.catMood = '';
      this.bonusTreats = [];
      this.bonusMagnets = [];
      this.syncMusic();    // กลับไปเพลงเต้นถ้าความสามารถยังเหลือเวลา ไม่งั้นเพลงหลัก
      // อมตะสั้น ๆ ตอนคืนการควบคุม — ของที่ขยับได้ถูกแช่ค้างไว้ตั้งแต่ตอนเข้าโบนัส
      // ถ้ามันบังเอิญค้างอยู่ตรงตัวแมวพอดี ผู้เล่นจะโดนชนทันทีในเฟรมแรกโดยไม่มีทางเลี่ยง
      this.invuln = Math.max(this.invuln, BONUS.landGrace);
      p.y = GROUND_Y;
      p.vy = 0;
      p.onGround = true;
      p.jumps = 0;
      this.level.cull(this.camera);
      this.level.ensureAhead(this.camera);
    }
  }

  /** โบนัสคะแนนต่ออาหารหนึ่งเม็ด มาจากระดับของชุดที่ใส่อยู่ */
  get foodBonus() {
    return getSkin().outfit.foodBonus || 0;
  }

  /**
   * ฉากโบนัส — มีสองหน้าตา สลับกันด้วยแสงวาบขาว
   *   ช่วง fly        = ฟ้าเปิดโล่ง ไม่มีพื้นไม่มีสิ่งกีดขวาง
   *   ช่วงอื่นทั้งหมด = ฉากพื้นปกติ เพราะปลากำลังรับ/ส่งแมวอยู่ที่ระดับพื้น
   */
  drawBonus(ctx) {
    const skin = getSkin();
    const sky = this.skyScene;

    if (sky) {
      // ชุดระดับสูงเปลี่ยนสีฟ้าโบนัสได้ — ผสมทับจานสีของด่านเฉพาะคีย์ที่ชุดกำหนด
      // ไม่ได้แทนทั้งจาน เพราะยังต้องใช้สี HUD กับสีของกินจากด่านเดิม
      const pal = skin.outfit.bonus ? { ...this.pal, ...skin.outfit.bonus } : this.pal;
      drawSky(ctx, this.bonusCam, pal, true);
      drawClouds(ctx, this.bonusCam, pal);
      if (skin.outfit.bonus?.sparkle) {
        drawBonusSparkle(ctx, this.tick, skin.outfit.bonus.sparkle);
      }
    } else {
      this.drawBackdrop(ctx);
      drawGround(ctx, this.level.pits, this.camera, this.pal, GROUND_ART[this.scene.backdrop]);
      drawPlats(ctx, this.level.plats, this.camera, this.pal, this.scene.theme, GROUND_ART[this.scene.backdrop]?.turf);
      const [plainFish, rareTreats] = splitFish(this.level.fishes);
      const L = this.level;
      drawOutlined(ctx, (c) => {
        drawObstacles(c, L.obstacles, this.camera, this.scene.theme);
        drawFallers(c, L.fallers, this.camera, this.scene.theme);
        drawHazards(c, L.hazards, this.camera, this.tick, this.pal);
        drawTreats(c, rareTreats, this.camera, this.tick);
      }, outlineSpans([L.obstacles, L.fallers, L.hazards, rareTreats], this.camera, VIEW.W));
      drawTreats(ctx, plainFish, this.camera, this.tick);
    }

    // ของบนฟ้าทั้งหมดวาดเฉพาะตอนอยู่ฉากฟ้าเท่านั้น
    //
    // แนวเริ่มที่ราว 1,356px จากจุดเข้าโบนัส แต่จอกว้าง 960px ขอบขวาของจอ
    // จึงไปถึงแนวตั้งแต่เฟรมที่ 58 ซึ่งยังอยู่ช่วงปลาว่ายเข้ามารับด้วยซ้ำ
    // ถ้าไม่กันไว้ จะเห็นกำแพงปลาลอยทับฉากพื้นก่อนจะขึ้นฟ้าจริง
    //
    // ไม่ต้องกลัวว่ามันจะโผล่มาแบบกะทันหันตอนเข้าฉากฟ้า เพราะจังหวะนั้น
    // แสงขาววาบเต็มจอกลบรอยต่อให้อยู่แล้ว
    if (sky) {
      const [plainFish, rareTreats] = splitFish(this.bonusTreats);
      drawOutlined(ctx, (c) => {
        drawMagnets(c, this.bonusMagnets, this.bonusCam, this.tick);
        drawTreats(c, rareTreats, this.bonusCam, this.tick);
      }, outlineSpans([this.bonusMagnets, rareTreats], this.bonusCam, VIEW.W));
      drawTreats(ctx, plainFish, this.bonusCam, this.tick);
    }

    // อนุภาคของช่วงลอยเกิดในพิกัดฉากฟ้า ส่วนช่วงรับ/ส่งเกิดในพิกัดด่าน
    // สองช่วงนี้คั่นด้วยแสงวาบเต็มจอเสมอ จึงไม่มีจังหวะที่เห็นทั้งสองชุดพร้อมกัน
    this.particles.draw(ctx, sky ? this.bonusCam : this.camera);

    // ── เวทวาร์ปขึ้นฟ้า ──
    // ด่านข้างล่างหยุดนิ่งตลอดโบนัส ช่วงทะยานขึ้นจึงไม่มีฉากไหลผ่านให้รู้สึกว่ากำลังไปไหน
    // วงเวทกับประกายเป็นตัวเล่าแทน แล้วส่งต่อให้แสงขาวที่วาบตอนตัดเข้าฉากฟ้า
    const warp = this.warpAt();
    const b = this.player.box;
    const wx = b.x + b.w / 2;
    const wy = b.y + b.h / 2;
    if (warp.rise > 0) drawWarpBack(ctx, wx, wy, warp.rise, this.tick);

    // ปลาก่อนแมว แมวจึงนั่งทับอยู่บนหลังปลาไม่ใช่จมอยู่ข้างใน
    // ปลาทองตัวใหญ่ไม่ผ่านชั้นเส้นขอบ — มีวงออร่าโปร่งกว้างรอบตัวที่วาดรวมอยู่ในตัว
    // ถ้าเข้าชั้นเส้นขอบ วงออร่ากลายเป็นเงาทึบสีเข้มทั้งวง (ดู render/outline.js)
    drawBigFish(ctx, this.fishX, this.fishY, BONUS.fishR, this.fishDir, this.tick);
    // ต้องส่ง catMood ตรงนี้ด้วย — นี่คือเส้นทางวาดของ "ตอนอยู่ในโบนัส" ซึ่งเป็น
    // ช่วงเดียวที่อารมณ์ถูกใช้จริง (ดีใจตอนปลามารับ เศร้าตอนกลับลงพื้น)
    // เส้นทางวาดตอนวิ่งปกติเป็นคนละบรรทัดกัน แก้ที่นั่นอย่างเดียวจึงไม่มีผลอะไรเลย
    // ลูกแมวในเป้ไปโบนัสด้วย (นั่งบนหลังน้องที่ขี่ปลาอยู่)
    // น้องแบบใหม่ (ผู้ใช้ 18 ต.ค.): ยืนบนหลังปลาด้วยท่าวิ่งตัวใหม่ — ฉากเลื่อน (ขึ้นฟ้า/บิน) = วิ่งสี่จังหวะ
    // ฉากหยุด (ปลามารับ/ร่อนลง/วางลงพื้น) = ยืนเท้าใต้ตัว · หน้าตามอารมณ์โบนัส (ดีใจ → ตาประกาย → เศร้า)
    if (CAT2.run && useCat2Run(skin)) {
      this.runLights = [];   // แสงสิ่งกีดขวางของเฟรมวิ่งก่อนหน้าไม่ใช้กับฉากโบนัส
      const moving = this.bonusPhase === 'rise' || this.bonusPhase === 'fly';
      this.drawRunCat(ctx, skin, this.catMood, this.magnet > 0, CAT_LOOK, 0, 1, { speed: moving ? this.speed : 0, stand: !moving });
    } else drawPlayer(ctx, this.player, false, skin, this.magnet > 0, 0, this.catMood, CAT_LOOK, 1, this.carrierFx());
    if (this.magnet > 0) drawSuction(ctx, this.player, this.tick, CAT2.run && useCat2Run(skin) ? CAT_LOOK * RUN_SIZE : CAT_LOOK);
    if (warp.rise > 0) drawWarpFront(ctx, wx, wy, warp.rise, this.tick);
    if (warp.arrive >= 0) drawWarpArrive(ctx, wx, wy, warp.arrive);

    fillCoverExt(ctx);
    postProcess(ctx);
    drawHUD(ctx, this);
    this.drawFlash(ctx);
  }

  /** แสงวาบเต็มจอ วาดท้ายสุดให้ทับ HUD ด้วย ไม่งั้นรอยต่อยังโผล่ให้เห็น */
  drawFlash(ctx) {
    if (this.flash <= 0) return;
    ctx.fillStyle = this.flashInk
      ? `rgba(8,3,16,${this.flash})`
      : `rgba(255,255,255,${this.flash})`;
    fillFullView(ctx, VIEW.W, VIEW.H);   // คลุมส่วนต่อบน-ล่างบน iPad ด้วย
  }

  /**
   * เก็บสถิติไว้ก่อนทิ้งรอบเล่นกลางคัน — ใช้ตอนกด "เลิกเล่น"
   * ถ้าไม่เรียก คนที่ทำคะแนนสูงสุดแล้วกดเลิกจะเสียสถิตินั้นไปเฉย ๆ
   * ซึ่งดูเหมือนบั๊กมากกว่าดูเหมือนกติกา
   */
  bankBest() {
    if (this.weekly) return;
    this.prevBest = this.best;
    if (this.score > this.best) {
      this.best = this.score;
      saveBest(this.stage.id, this.best, Math.floor(this.distance / SCORING.pxPerMeter));
    }
  }

  /**
   * cause 'faint' = พลังหมด ล้มพับนอนกับพื้นตรงนั้น
   * cause 'fall'  = ตกหลุม ปลิวหมุนตกจอไปตามเดิม
   */
  die(cause = 'faint') {
    if (this.state === STATE.DEAD) return;
    this.state = STATE.DEAD;
    this.lifeLost = 0;   // ตัวจับเวลาไม่เดินหลังตาย — ไม่งั้นหัวใจดวงที่แตกค้างเต็มดวงบน HUD
    this.heartFx = null;
    this.talents.onDeath();

    if (cause === 'faint') {
      this.shake = 8;   // เบากว่าตกหลุม เพราะเป็นการทรุดลง ไม่ใช่กระแทก
      this.player.faint();
      this.particles.dust(PLAYER_X + this.camera, GROUND_Y, 9);
    } else {
      this.shake = 16;
      // น้องตัวใหม่ (ท่าวิ่ง cat2-run): ร่วงตรงลงหลุมต่อไปเฉย ๆ ไม่เด้งกลับขึ้นมาม้วนตัว — ผู้ใช้ 18 ต.ค.
      // (เด้งขึ้นแล้วหมุน = หางคทาลากตามขึ้นมาจากหลุมอีกรอบ) · ตัวเดิมยังปลิวหมุนตกจอแบบเดิม
      if (CAT2.run && useCat2Run(getSkin())) {
        this.player.calmFall = true;
        this.player.vy = Math.max(this.player.vy, 3);
      } else this.player.vy = -9;
      this.particles.burst(PLAYER_X + 20 + this.camera, this.player.y - 20, 18, 'crumb', 7);
    }

    sfx.die();
    if (this.weekly) return this.finishWeekly('lost');

    this.prevBest = this.best;
    this.best = Math.max(this.best, this.score);
    saveBest(this.stage.id, this.best, Math.floor(this.distance / SCORING.pxPerMeter));

    // ตกหลุมยังมีทางกลับ — ส่งต่อให้ผู้เรียกถามก่อนว่าจะจ่ายทองดึงขึ้นมาไหม
    // ถ้าไม่มีใครรับช่วง (เช่นในเทสต์) ก็ตกไปทางเดิมคือจบตาเลย
    //
    // หน่วงเท่ากันทั้งสองทาง เพราะ 750ms คือเวลาที่แอนิเมชันตกใช้จริง
    // ถ้าถามเร็วกว่านั้น กล่องจะเด้งทับภาพน้องที่ยังร่วงไม่พ้นจอ
    // เกมเพลย์ใหม่ (25 ต.ค. 2026): หัวใจหมด = จบรอบ ไม่มีจ่ายทองดึงขึ้นจากหลุมแล้ว (ผู้ใช้เลือก)
    this.gameOverTimer = setTimeout(() => {
      this.gameOverTimer = null;
      this.onGameOver();
    }, 750);
  }

  cancelGameOver() {
    if (this.gameOverTimer == null) return;
    clearTimeout(this.gameOverTimer);
    this.gameOverTimer = null;
  }

  /**
   * ราคาดึงขึ้นครั้งถัดไปของตานี้ — แพงขึ้นเรื่อย ๆ ครั้งละหนึ่งเท่าของราคาฐาน
   *
   *   ครั้งที่ 1 = 2,000   ครั้งที่ 2 = 4,000   ครั้งที่ 3 = 6,000 ...
   *
   * ── ทำไมต้องแพงขึ้น ──
   * ราคาคงที่ทำให้ทองกลายเป็น "ปุ่มไม่ตาย" ที่กดได้ไม่จำกัดถ้ามีทองพอ
   * คะแนนของรอบจึงวัดว่าใครมีทองเยอะ ไม่ได้วัดว่าใครเล่นเก่ง
   * ราคาที่ไต่ขึ้นทำให้ทุกตามีจุดที่ "ไม่คุ้มจะต่อแล้ว" เสมอ ไม่ว่าจะรวยแค่ไหน
   *
   * นับรีเซ็ตทุกตา (อยู่ใน reset()) ตาใหม่จึงเริ่มที่ราคาฐานเสมอ
   */
  get reviveCost() {
    return REVIVE.cost * (this.revives + 1);
  }

  /**
   * กล้องที่ควรกลับมายืน หลังถูกดึงขึ้นจากหลุม
   *
   * ── ทำไมไม่ใช้กล้องตอนตายตรง ๆ ──
   * น้องตายตอน "ร่วงพ้นจอ" ไม่ใช่ตอนตกลงหลุม ระหว่างนั้นโลกเลื่อนต่ออีกราว 143px
   * ใช้กล้องตอนนั้นเลยจะโผล่เลยหลุมไปอีกฝั่ง เหมือนวาร์ปข้ามหลุมให้ฟรี
   *
   * จึงหา "หลุมที่เพิ่งตก" (หลุมสุดท้ายที่ปากอยู่ไม่เกินตัวน้อง) แล้วยืนก่อนปากหลุมนิดเดียว
   * ระยะทางกับคะแนนไม่ถูกแตะ เพราะสองตัวนั้นสะสมแยก ไม่ได้อ่านจากกล้อง (ดู update)
   *
   * ถ้าหาหลุมไม่เจอ (ตายด้วยเหตุอื่น) ก็อยู่ที่เดิม ไม่ขยับอะไรเลย
   */
  reviveCam() {
    const catX = this.camera + PLAYER_X;
    // หลุมที่เพิ่งตก = หลุมสุดท้ายที่ปากอยู่ไม่เกินตัวน้อง
    let pit = null;
    for (const p of this.level.pits) {
      if (p.x <= catX && (!pit || p.x > pit.x)) pit = p;
    }
    if (!pit) return this.camera;

    let cam = pit.x - REVIVE.standBack - PLAYER_X;
    // จุดที่ได้อาจไปตรงกับปากหลุมอีกหลุมพอดี (หลุมติดกันสองหลุมมีจริงในหลายท่อน)
    // ถอยเพิ่มทีละนิดจนยืนได้จริง — สิ่งกีดขวางไม่ต้องเลี่ยง เพราะกลับมาแล้วอมตะ 1.5 วิ
    const steps = Math.floor(REVIVE.maxBack / REVIVE.backStep);
    for (let i = 0; i < steps && this.level.isOverPit(cam + PLAYER_X); i++) {
      cam -= REVIVE.backStep;
    }
    // ถอยได้อย่างเดียว และไม่เกินเพดานที่ตั้งไว้
    return Math.max(this.camera - REVIVE.maxBack, Math.min(this.camera, cam));
  }

  /**
   * ดึงน้องขึ้นมาจากหลุมแล้ววิ่งต่อ — คะแนน ระยะทาง สมบัติ ตัวอักษร คงเดิมทั้งหมด
   *
   * ผู้เรียกต้องหักทองมาก่อนแล้ว ที่นี่ไม่ยุ่งกับกระเป๋าเงินเลย
   * เรียกได้เฉพาะตอนตายอยู่จริง ๆ กันกดซ้ำจากกล่องที่ค้างอยู่
   */
  revive() {
    if (this.state !== STATE.DEAD) return false;
    this.cancelGameOver();

    // นับก่อนทำอย่างอื่น ครั้งถัดไปจะได้แพงขึ้นทันทีแม้ผู้เล่นตกซ้ำในวินาทีเดียวกัน
    this.revives++;
    this.placeBackAtPit();
    this.hp = Math.max(this.hp, HEALTH.max * REVIVE.hpFloor);
    this.notice = 90;
    this.noticeText = 'ดึงน้องขึ้นมาแล้ว!';
    this.syncMusic();   // เพลงหยุดไปตอนตาย ต้องสั่งเล่นใหม่เอง
    return true;
  }

  /** วางน้องกลับไปยืนก่อนปากหลุมที่เพิ่งตก แล้ววิ่งต่อ (ใช้ทั้งดึงขึ้นด้วยทองแบบเดิม และตกหลุมเสียหัวใจ) */
  placeBackAtPit() {

    // ── กลับไปยืนที่เดิม โดยไม่แตะด่านเลยสักชิ้น ──
    // เดิมตรงนี้ปูด่านใหม่ทั้งผืน (ทางเรียบหนึ่งท่อน + ท่อนที่เหลือ) ซึ่งแก้ปัญหา
    // "ร่วงซ้ำทันที" ได้จริง แต่ทำให้หลุมที่เพิ่งตกกับของรอบตัวหายไปหมด
    // ผู้เล่นจึงอ่านว่า "ถูกย้ายไปที่อื่น" ทั้งที่กล้องถอยกลับมาแล้ว
    //
    // ตอนนี้ถอยกล้องไปยืนก่อนปากหลุมแทน — ด่านยังเป็นผืนเดิมทุกอย่าง
    // หลุมนั้นยังอยู่ข้างหน้าให้ลองใหม่ และภาพรอบตัวเหมือนตอนก่อนตกเป๊ะ
    this.camera = this.reviveCam();
    this.level.ensureAhead(this.camera);

    this.player.reset();
    // ท่าวิ่งตัวใหม่เริ่มใหม่ด้วย — หางคทา/ประกายที่ตกลงหลุมไปไม่โผล่ขึ้นมาเป็นเส้นจากหลุมถึงตัว (ผู้ใช้ทัก 18 ต.ค.)
    this.runAnim = createRunAnim();
    this.runAnimTick = null;
    this.runAnimR = null;
    // reset() ล้างระยะเลื่อนกับท่า แต่พรสวรรค์ยังเป็นใบเดิม — ผูกตัวปรับกลับเข้าไปใหม่
    this.talents.attach(this.player);
    this.state = STATE.RUN;
    this.dying = 0;
    this.invuln = REVIVE.invulnFrames;
    this.reviveGuard = true;
    // หลุมที่เพิ่งตก = หลุมแรกที่อยู่ข้างหน้าจุดยืนใหม่ (reviveCam ถอยมายืนก่อนปากหลุมนั้น)
    {
      const px = PLAYER_X + this.camera + BODY.standW / 2;
      const pit = this.level.pits.filter((q) => q.x + q.w > px).sort((a, b) => a.x - b.x)[0];
      this.reviveUntil = pit ? pit.x + pit.w + 30 : px;
    }
    this.shake = 0;
    this.hurtFlash = 0;
    this.particles.dust(PLAYER_X + this.camera, GROUND_Y, 12);
    sfx.land();
  }

  // ── ลูปวาด ─────────────────────────────────────────────────

  draw(ctx) {
    // สเกลจริงของผ้าใบ — ภาพทางเข้าที่มีชั้นแคชใช้สร้างแคชให้คมเท่าจอ
    // อ่านก่อนแยกไปวาดหน้าแรก ตอนกดเริ่มเล่น (reset) จะได้รู้สเกลแล้ว สร้างแคชถูกขนาดตั้งแต่แรก
    const tf = ctx.getTransform();
    this.renderScale = Math.hypot(tf.a, tf.b);
    // เส้นขอบตัวน้องบางตามฉาก: หน้าแรก/บ้านลูกเหมียว (ฉากเส้นบาง) 0.7 · ตอนวิ่ง 1 (ดู setCatEdgeScale)
    setCatEdgeScale(this.state === STATE.READY ? 0.7 : 1);

    if (this.state === STATE.READY) {
      if (this.catRoom) {
        this.catRoom.draw(ctx);   // iPad: ห้องวาดเพดาน/พื้นต่อเอง (render/catroom.js roomExt)
        return;
      }
      return this.inRoom ? this.drawRoom(ctx) : this.drawHome(ctx);
    }

    // ── ตรึงกล้องลงตารางพิกเซลของจอ เฉพาะตอนวาด ──
    // กล้องเลื่อนทีละเศษพิกเซล (6.8 หน่วยเกม × สเกลจอ เช่น ×1.6 = 10.88 พิกเซล) ของทุกชิ้นในด่าน
    // จึงถูกวาดที่ "เศษพิกเซล" ไม่ซ้ำเดิมทุกเฟรม ขอบของที่ถูกเกลี่ยสี (anti-alias) ก็เปลี่ยนตามทุกเฟรม
    // เส้นขอบรอบของกินซึ่งบางแค่ราว 1 พิกเซลเลยทึบบ้างจางบ้าง = เห็นเป็นกะพริบ
    // ความละเอียดยิ่งต่ำ (มือถือ ×1.6 / ประหยัดแบต ×1.15) ยิ่งเห็นชัด เพราะเส้นบางกว่าเดิมในหน่วยพิกเซล
    //
    // ปัดกล้องให้ตรงพิกเซลเต็ม: ของแต่ละชิ้นจึงตกเศษพิกเซลเดิมทุกเฟรม วาดออกมาเหมือนเดิมเป๊ะ
    // เลื่อนไปทีละ 10 หรือ 11 พิกเซลแทน 10.88 — ต่างกันไม่ถึงพิกเซล ตามองไม่ออก
    // ค่าจริงคืนกลับทันทีหลังวาด ฟิสิกส์ การชน และการเก็บของใช้กล้องจริงเหมือนเดิมทุกอย่าง
    const s = this.renderScale || 1;
    const realCam = this.camera;
    const realBonusCam = this.bonusCam;
    // โลกช้า (มีตัวมาเกาะหัวน้อง): เลื่อนกล้องกับตัวน้องตามเศษก้าว ให้ลื่นเท่าตอนวิ่งปกติ
    const p = this.player, realY = p.y, glide = this.glide && this.state === STATE.RUN && !this.mini?.live;
    if (glide && Math.abs(realY - this.lastY) < 40) p.y = this.lastY + (realY - this.lastY) * this.stepAcc;
    this.camera = Math.round((realCam + (glide ? this.speed * this.stepAcc : 0)) * s) / s;
    if (Number.isFinite(realBonusCam)) this.bonusCam = Math.round(realBonusCam * s) / s;
    try {
      return this.drawWorld(ctx);
    } finally {
      this.camera = realCam;
      p.y = realY;
      this.bonusCam = realBonusCam;
    }
  }

  /** ฉากในด่าน (และฉากโบนัส) — เรียกผ่าน draw() เท่านั้น กล้องถูกตรึงลงพิกเซลไว้แล้ว */
  drawWorld(ctx) {
    const J = this.journey, lens = J?.busy && !this.weeklyBoss && beginLens(ctx, J.zoom, J.focus.x, J.focus.y);
    if (this.weeklyBoss) { this.weeklyBoss.draw(ctx, () => {
      this.drawBackdrop(ctx);
      drawGround(ctx, [], this.camera, this.pal, GROUND_ART[this.scene.backdrop]);
    }, () => {
      drawHUD(ctx, this);
    }, () => {
      fillCoverExt(ctx, { edges: true }); this.drawDeepFloor(ctx, this.camera, []);
      const roof = ROOF_ART[this.scene.backdrop], over = roof ? coverExt(ctx).top : 0;
      if (over > 0) roof(ctx, this.sceneCam, over, this.tick, this.weekly.span);
      return over;
    }); J?.drawOver(ctx); return; }
    if (this.bonus > 0) return this.drawBonus(ctx);

    // iPad: จดแถวขอบฉากไว้ก่อนมีของพาดขอบ (cover-ext.js)
    const edges = beginEdges(ctx), roof = ROOF_ART[this.scene.backdrop];
    ctx.save();
    if (this.shake > 0.4) {
      ctx.translate(
        (Math.random() - 0.5) * this.shake,
        (Math.random() - 0.5) * this.shake
      );
    }

    const jolt = J?.busy && J.jolt; if (jolt) ctx.translate(...jolt);      // แผ่นดินไหวตอนประตูปราสาทร่วงลงมา
    this.drawBackdrop(ctx); if (edges && !roof) markEdge(ctx, 'top');
    const mini = this.mini, play = mini?.live;       // play = มินิเกมกำลังคุมฉาก
    if (mini) ctx.translate(...mini.shake);
    const water = mini?.open, sh = this.weekly?.shift || 0;      // แพด่าน 3: เจาะพื้นดินตรงผืนแม่น้ำ และเลื่อนลายพื้นตามฉาก
    if (water) drawGround(ctx, [...this.level.pits.map((p) => ({ ...p, x: p.x + sh })), { x: this.sceneCam + water[0], w: water[1] - water[0], open: true }], this.sceneCam, this.pal, GROUND_ART[this.scene.backdrop]);
    else this.drawFloor(ctx, edges);
    // พื้นเหยียบได้ วาดต่อจากพื้นทันที เป็นส่วนหนึ่งของภูมิประเทศ ไม่ใช่ของวางบนด่าน
    drawPlats(ctx, this.level.plats, this.camera, this.pal, this.scene.theme, GROUND_ART[this.scene.backdrop]?.turf);
    const tuft = GROUND_ART[this.scene.backdrop]?.tuft;      // กอหญ้าที่น้องวิ่งลุย (โหมดผจญภัย)
    if (tuft) {
      const row = { camera: this.camera, tick: this.tick, pits: this.level.pits, gap: water || null, shift: water ? sh : 0, cat: this.state === STATE.DEAD || (J?.busy && J.catDeep) ? null : play ? mini.grassCat ?? null : grassCat(this.player, this.camera, this.speed) };
      // บนเนินมีกอหญ้าของตัวเองอีกแถว เกาะตามผิวเนิน (วาดก่อน กอของพื้นจึงบังตีนเนิน)
      const top = (x) => turfTop(this.level.plats, this.scene.theme, x), foot = row.cat && top(row.cat.x); this.hillRow = this.level.plats.some((p) => p.kind === 'hill' && p.x < this.camera + VIEW.W + 120 && p.x + p.w > this.camera - 120) ? this.hillRow ?? new GrassRow() : null;
      this.hillRow?.draw(ctx, tuft(), { ...row, top, cat: row.cat && foot != null ? { ...row.cat, foot: this.player.onGround && Math.abs(this.player.y - foot) < 4 } : null });
      (this.grassRow ??= new GrassRow()).draw(ctx, tuft(), row);
    }
    const stand = tuft ? standing(this.camera, this.scene.theme, this.pal, this.level.obstacles, this.level.hazards) : [];      // สิ่งกีดขวางตั้งอยู่ในหญ้า: เงาใต้โคนก่อน หญ้าเตี้ยแซมโคนทีหลัง
    if (tuft) this.grassRow.shade(ctx, stand);
    this.hush = [];      // ช่วงที่มีวงเตือนบนพื้นเฟรมนี้ (ลูกสมุนเป็นคนบอก) กอหญ้าแถวหน้าหมอบลงให้เห็นวงชัด
    this.fish?.drawBack(ctx); if (J?.busy) J.drawBehind(ctx);
    // ทางเข้าด่าน ชั้นหลัง: ชานร้าน ข้างในร้าน ผนังหน้าร้าน — อยู่หลังของกินและตัวแมว
    const gateView = this.gate && this.gate.view(this.camera, this.tick);
    if (gateView) drawGateBack(ctx, this.gate.def, gateView);
    // ของทุกชิ้นในด่านวาดเป็นชั้นเดียวพร้อมเส้นขอบ (ดู render/outline.js)
    // ของใหม่ที่เพิ่มในอนาคตให้วาดในบล็อกนี้ จะได้เส้นขอบเหมือนชิ้นอื่นเอง
    // ยกเว้นเม็ดอาหารรูปปลา — ขึ้นเรียงเป็นแถวยาวเต็มจอ มีเส้นแล้วดูรกและหนักตา
    // จึงวาดแยกนอกชั้นเส้นขอบ (ข้างล่าง) ส่วนเม็ดกลมกับกุ้งทองยังมีเส้นเพราะเป็นของเด่น
    const [plainFish, rareTreats] = splitFish(this.level.fishes);
    // จดแสงของสิ่งกีดขวางที่เรือง (คริสตัล โคมไฟ เตาไฟ ไฟเตือน ฯลฯ) ไว้ส่องตัวน้องตอนวิ่งผ่าน — เฉพาะรอบวาดจริง (ไม่ใช่รอบเงาเส้นขอบ)
    const runLights = (this.runLights = []);
    drawOutlined(ctx, (c) => {
      LIGHTS.list = c === ctx ? runLights : null;
      drawObstacles(c, this.level.obstacles, this.camera, this.scene.theme);
      drawFallers(c, this.level.fallers, this.camera, this.scene.theme);
      drawHazards(c, this.level.hazards, this.camera, this.tick, this.pal);
      LIGHTS.list = null;
      drawTreats(c, rareTreats, this.camera, this.tick);
      drawPotions(c, this.level.potions, this.camera, this.tick);
      drawMagnets(c, this.level.magnets, this.camera, this.tick);
      drawLetters(c, this.level.letters, this.camera, this.tick);
      drawNips(c, this.level.nips, this.camera, this.tick);
      drawCans(c, this.level.cans, this.camera, this.tick);
      drawShields(c, this.level.shields, this.camera);
    }, outlineSpans([this.level.obstacles, this.level.fallers, this.level.hazards, rareTreats, this.level.potions, this.level.magnets, this.level.letters, this.level.nips, this.level.cans, this.level.shields], this.camera, VIEW.W));
    if (tuft) this.grassRow.nest(ctx, stand);
    if (this.fish) this.fish.drawFree(ctx, plainFish); else drawTreats(ctx, plainFish, this.camera, this.tick, WET_SCENES.has(this.scene.backdrop));
    if (!this.weekly?.stage.boss) this.weekly?.drawCourse(ctx, this.camera - this.weekly.startX, this.tick);
    if (mini?.under) mini.draw(ctx);      // แท่นบูชาด่าน 4 อยู่หลังโหลปลา
    this.fish?.draw(ctx);
    if (!mini?.under) mini?.draw(ctx);
    // กล่องน้องแมวอยู่หน้าของกินทุกชนิด — ของกินที่วางในด่านต้องไม่บังกล่องกับลูกแมว
    if (this.level.boxes.length) drawCatBoxes(ctx, this.level.boxes, this.camera, this.tick, this.kittenSkin());
    this.particles.draw(ctx, this.camera);
    // สีฉากช่วงสกิล (เต้น = ปาร์ตี้แดงจาง ๆ) — ทับฉากและของ แต่อยู่ใต้ขนมโปรยกับตัวน้อง
    drawSkillWorld(ctx, this);

    // กะพริบตอนอมตะหลังโดนชน ให้เห็นชัดว่าช่วงนี้ยังชนไม่ได้
    // เช็ค RUN ด้วย ไม่งั้นตอนตาย tick หยุดเดิน แล้วตัวละครอาจค้างสถานะซ่อน
    const blinking =
      this.state === STATE.RUN && this.invuln > 0 && Math.floor(this.tick / 4) % 2 === 0;
    drawRain(ctx, this.rain, this.camera, getSkin(), this.tick, this.skillDef.tune.look);
    if (this.state !== STATE.READY && this.bonus <= 0) this.extras.draw(ctx, this);   // ปลาทอง · จุดเลเซอร์แดง

    // อ้าปากกับคลื่นดูดโผล่ทั้งตอนมีไอเทมแม่เหล็กและตอนใช้ความสามารถ
    // เพราะทั้งสองกรณีคือ "กำลังดูดของเข้าตัว" เหมือนกัน ต้องอ่านออกเหมือนกัน
    const deep = J?.busy && J.catDeep;      // กำลังกระโดดลับเข้าประตูปราสาท: ของที่เกาะรอบตัวไม่ต้องวาด
    const sucking = this.state === STATE.RUN && !play && !deep && (this.magnet > 0 || this.skillMagnet);
    // กะพริบสองกรณี: หลังโดนชน กับตอนความสามารถใกล้หมดฤทธิ์
    const skillFlicker = this.skillBlink > 0 && Math.floor(this.tick / 5) % 2 === 0;
    const catS = this.catScale;
    // ของที่เกาะตัวน้อง (วงโล่ หลอดสกิล คลื่นดูด "!") ตามขนาดที่ตาเห็น — น้องแบบใหม่ใหญ่กว่าตัวเดิม RUN_SIZE
    const lookS = CAT2.run && useCat2Run(getSkin()) ? catS * RUN_SIZE : catS;

    // ── วงโล่วาดก่อนตัว ──
    // ตอนขนาดปกติวงกว้างกว่าตัวทุกด้านอยู่แล้ว วาดหน้าหรือหลังจึงเห็นเหมือนกันเป๊ะ
    // แต่ตอนตัวใหญ่ ชุดระดับสูงมีผ้าคลุมกับเอฟเฟกต์ยื่นออกนอกกล่องชน
    // วางไว้ข้างหลังจึงการันตีว่าวงจะไม่มีวันพาดทับหน้าหรือชุดของน้อง
    if (this.state !== STATE.DEAD && this.shielded && !deep) {
      drawShieldRing(ctx, this.player, this.tick, lookS);
    }

    // ลูกแมวจากกล่องวิ่งตามอยู่ข้างหลัง
    // ฉากพบน้อง: ลูกแมวโผล่จากกล่อง / กระโดดมาขี่คอ (ช่วงที่ยังไม่ได้ขี่)

    // เอฟเฟกต์พรสวรรค์ชั้นหลังตัว (เมฆใต้ตัว ปีกร่อน เส้นพุ่ง ออร่าเงา)
    if (this.state !== STATE.DEAD) drawTalentBack(ctx, this);
    // เอฟเฟกต์สกิลชั้นหลังตัว (ฮีโร่: หางแสง + เส้นความเร็ว)
    if (this.state !== STATE.DEAD) drawSkillBack(ctx, this);

    // แมวเงา: ตัวโปร่ง และกะพริบถี่ช่วงใกล้หมดฤทธิ์ ผู้เล่นจะได้ไม่พุ่งใส่ของตอนฤทธิ์หมดพอดี
    const shadowFlicker = this.talents.shadowEnding && Math.floor(this.tick / 4) % 2 === 0;
    const catAlpha = this.talents.phasing ? (shadowFlicker ? 0.8 : 0.5) : 1;

    // บอลหิมะยกตัวน้องขึ้น — หลอดบนหัวต้องยกตามด้วย ไม่งั้นไปจมกลางหน้า
    // ฉากพบน้อง: สะดุ้งตัวลอยนิดหนึ่ง (0-40)
    const sceneHop = this.boxScene && this.boxScene.t < 40 ? Math.sin((this.boxScene.t / 40) * Math.PI) * 16 : 0;
    const liftY = this.state === STATE.DEAD ? 0 : skillLift(this) + sceneHop;
    if (!blinking && !skillFlicker && !(deep && J.catGone)) {
      ctx.globalAlpha = catAlpha;
      // ตัวโตอยู่ = ยิ้มสะใจ ทับอารมณ์อื่นที่อาจตั้งค้างไว้จากโบนัส
      // เพราะตอนนั้นแมวกำลังเดินทับทุกอย่างโดยไม่เจ็บ ซึ่งเป็นจังหวะที่สะใจที่สุดในเกม
      // เหนื่อยเริ่มตั้งแต่แตะเส้นเตือน (HEALTH.lowAt) แล้วไล่แรงขึ้นจนถึงศูนย์
      // ใช้เส้นเดียวกับที่หลอดพลังเปลี่ยนเป็นแดง ตัวละครกับ HUD จึงเตือนพร้อมกัน
      // ไม่ใช่คนละจังหวะจนผู้เล่นสับสนว่าอันไหนคือสัญญาณจริง
      // เหนื่อยตอนหัวใจใกล้หมด (เหลือ ≤ LIVES.lowAt) — แรงขึ้นเมื่อเหลือดวงเดียว
      const lowK = this.lives <= LIVES.lowAt ? (LIVES.lowAt + 1 - this.lives) / LIVES.lowAt * 0.8 : 0;
      // ── ท่าของสกิล ──
      // เต้น = ส่ายตัวเด้งบนท่าวิ่งเดิม (ส่ง tick เป็นจังหวะเต้น)
      // ฮีโร่ = เอนพุ่ง ยืดตัว ยื่นอุ้งเท้าไปข้างหน้า (fx.hero) — ทั้งคู่บิดท่าวิ่งเดิม
      // ไม่ได้วาดตัวใหม่ จึงใส่ได้ทุกสกินทุกชุดโดยไม่ต้องเตรียมภาพแยก
      // บิน = ปีกผีเสื้อวาดใน skill-fx.js ตัวใช้ท่ากลางอากาศเดิม (ขาห้อย หางถ่วง) / ทอง = ชูอุ้งเท้าโบก
      // คริสตัล = อ้าปากร้องตอนคลื่นเพิ่งออก / บอลหิมะ = ยกทั้งตัวขึ้นไปวิ่งบนลูกบอล (ภาพล้วน กล่องชนอยู่ที่เดิม)
      const pose = this.skill > 0 ? this.skillDef.tune.pose : '';
      const hero = pose === 'hero';
      const gold = pose === 'gold';
      const shout = pose === 'shout' && this.pulseR >= 0 && this.pulseR < 260;
      ctx.save();
      ctx.translate(0, -liftY);
      this.fish?.lean(ctx);
      const runSkin = getSkin();
      const runMood = play ? mini.cat.mood : J?.busy && J.catMood ? J.catMood : this.boxScene && !(this.boxScene.walk > 0) ? (this.boxScene.t < 64 ? 'hurt' : 'happy')
        : this.big > 0 || hero || gold || pose === 'shout' ? 'smug' : pose === 'fly' || pose === 'ball' ? 'happy'
        : this.extras.ev?.id === 'dog' && this.extras.evK > 0.5 && dogBark(this.tick) > 0.3 ? 'hurt' : this.catMood;
      const runTired = this.big > 0 || pose ? 0 : lowK;
      const runGait = 1 + (BIGCAN.gait - 1) * this.bigK;
      // น้องแบบใหม่: ท่าวิ่งสี่จังหวะ/กระโดด/ตีลังกา/เหนื่อย/หมดแรง + ประกายจากชุด S (cat2-run.js) — ปิดได้ที่ CAT2.run
      if (CAT2.run && useCat2Run(runSkin)) this.drawRunCat(ctx, runSkin, runMood, sucking || shout, catS, runTired, runGait, play ? mini.catOpt(runSkin) : J?.busy && J.catOpt(runSkin) || (this.hurtFlash > 0.2 ? undefined : this.fish?.catOpt));
      else drawPlayer(ctx, this.player, this.state === STATE.DEAD, runSkin, sucking || shout,
        pose === 'dance' ? this.tick : 0, runMood, catS, runGait,
        { tired: runTired, hurt: this.hurtFlash, hero: hero ? 1 : 0,
          wave: gold ? 1 : 0, waveT: Math.sin(this.tick * 0.18),
          ...(this.state !== STATE.DEAD ? this.carrierFx() : {}) });
      ctx.restore();
      ctx.globalAlpha = 1;
    }
    if (tuft) { this.hillRow?.front(ctx); this.grassRow.front(ctx, this.hush, stand); }      // หญ้าบังเท้าน้อง แต่ไม่บังสิ่งกีดขวาง
    if (play) mini.drawScared(ctx);
    // "!" ตกใจเหนือหัวน้องช่วงต้นฉากพบน้อง
    if (this.boxScene && !(this.boxScene.walk > 0) && this.boxScene.t < 60) {
      const pb = this.player.box;
      const k = Math.min(1, this.boxScene.t / 8);
      ctx.save();
      ctx.translate(pb.x + pb.w / 2 + 16, pb.y - 30 * lookS - liftY);
      ctx.scale(k, k);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#5C3B26';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E2463F';
      ctx.font = '900 21px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 1);
      ctx.restore();
    }
    // หมาไล่: น้องตกใจวิ่งหนี — "!" + เส้นตกใจ + เหงื่อปลิว เหนือหัวเยื้องหน้า (หลอดสกิลอยู่กลางหัว)
    if (this.extras.ev?.id === 'dog' && this.state !== STATE.DEAD && this.bonus <= 0) {
      const pb = this.player.box;
      drawScared(ctx, pb.x + pb.w / 2 + 22, pb.y - 26 * lookS - liftY, this.tick, Math.max(0, this.extras.evK));
    }
    if (sucking) drawSuction(ctx, this.player, this.tick, lookS);
    if (this.state !== STATE.DEAD) drawTalentFront(ctx, this);
    // ลูกแมวในฉากพบน้อง (โผล่จากกล่อง / กระโดดมาหา) อยู่หน้าตัวน้อง ชุด และเอฟเฟกต์
    if (this.boxScene && this.boxScene.t < 162) drawBoxScene(ctx, this, this.kittenSkin());
    // ทางเข้าด่าน ชั้นหน้า: เสาประตู บานสวิง โคมไฟ — แมววิ่งลอดอยู่ข้างหลังจริง
    if (gateView) drawGateFront(ctx, this.gate.def, gateView);
    drawObstacleFronts(ctx, this.level.obstacles, this.camera);      // เสาหน้าของซุ้มที่ลอดได้ บังทุกตัวที่กำลังลอด
    if (J?.busy) J.drawFront(ctx);

    // หลอดความสามารถ ซ่อนตอนตายเพราะไม่มีความหมายแล้ว
    if (this.state !== STATE.DEAD) {
      ctx.save();
      ctx.translate(0, -liftY);
      if (!this.weekly) drawSkillGauge(ctx, this.player, this.belly / BELLY.full, this.skillOn, this.tick, lookS);   // เกจพุงอิ่ม
      ctx.restore();
    }

    // ── ฤทธิ์สมบัติ ──
    // วาดหลังตัวละครเพื่อให้เอฟเฟกต์ครอบทับตัวได้ (ฟองนม วงประกาย)
    // แต่ยังอยู่ใน ctx.save() ของการสั่นจอ จะได้สั่นไปพร้อมกับฉาก
    const anchor = catAnchor(this);
    if (this.treasures.shielded) drawMilkBubble(ctx, anchor, this.tick);
    drawTreasureShows(ctx, this.treasures.shows, anchor);
    drawScorePops(ctx, this.treasures.pops, anchor);

    ctx.restore();
    const wash = edges && !roof ? skillWash(this) : '';
    if (edges && (this.gate || wash)) mixEdges(ctx, this.level.obstacles.filter(hangs).map((o) => [o.x - this.camera - 14, o.x - this.camera + o.w + 14]), wash);
    fillCoverExt(ctx, { edges }); this.drawDeepFloor(ctx, water ? this.sceneCam : this.camera, this.level.pits); mini?.drawDeep?.(ctx, coverExt(ctx).bottom);
    const over = roof || edges ? coverExt(ctx).top : 0;
    if (over > 0 && !roof) this.drawHangers(ctx, over);
    if (over > 0 && roof) {
      roof(ctx, this.sceneCam, over, this.tick, this.weekly?.span);
      this.drawHangers(ctx, over);   // เถาแขวนคานต่อขึ้นไปหน้าฉากที่ต่อ
      ctx.save(); ctx.beginPath(); ctx.rect(0, -over, VIEW.W, over + 1.5 / ctx.getTransform().d); ctx.clip();
      this.mini?.drawRoof?.(ctx); if (J?.busy) J.drawRoof(ctx);
      ctx.restore();
    }
    if (lens) endLens(ctx);
    postProcess(ctx, { glow: this.stage.glow });
    // ฟิลเตอร์เต็มจอของพรสวรรค์ (โลกช้า / โหมดเงา) อยู่ใต้ HUD ตัวเลขจึงยังอ่านชัด
    drawTalentScreen(ctx, this);
    // ขอบจอเรือง/หัวใจลอยของช่วงสกิล — ใต้ HUD เหมือนฟิลเตอร์พรสวรรค์ ตัวเลขยังอ่านชัด
    drawSkillScreen(ctx, this);
    // เหตุการณ์สุ่ม (ฝน กลางคืน หมาไล่ ธงตลาดนัด) — ใต้ HUD
    if (this.state === STATE.RUN || this.state === STATE.PAUSE) this.extras.drawScreen(ctx, this);
    this.fish?.drawFront(ctx);
    mini?.drawFront(ctx);      // ป้าย "ต้นนี้!" กล่องคำพูด
    const away = Math.max(mini ? (1 - mini.hud) ** 2 : 0, J?.away || 0);       // ระหว่างมินิเกม แถบบน (รวมโหลปลา) เลื่อนหลบขึ้นไป
    if (away < 1) {
      const ext = coverExt(ctx);
      ctx.save(); ctx.translate(0, -away * (180 + ext.top)); this.fish?.drawTop(ctx); drawHUD(ctx, this); ctx.restore();
    }

    // ช่องสมบัติอยู่นอก ctx.save() ของการสั่นจอโดยตั้งใจ — ตัวเลขนับถอยหลัง
    // ที่สั่นตามจอตอนโดนชนอ่านไม่ทันพอดีในจังหวะที่ต้องการอ่านที่สุด
    // ซ่อนตอนตายเพราะไม่มีอะไรให้รอแล้ว เหมือนหลอดความสามารถ
    if (this.state !== STATE.DEAD) {
      // การ์ดพรสวรรค์ที่ทำงานเอง (ไม่มีปุ่มกด) โชว์ต่อขวาช่องสมบัติ ให้รู้ว่าใช้ใบไหนอยู่
      const passive = this.talents.t && !this.talents.hasButton ? this.talents.t : null;
      if (this.treasures.slots.length || passive) drawTreasureSlots(ctx, this.treasures.gauges(), this.tick, passive);   // ระบบสมบัติเลิกแล้ว = ไม่มีช่อง ไม่วาด
    }

    this.drawFlash(ctx);
    J?.drawOver(ctx);      // ของที่ปัดผ่านหน้ากล้อง การ์ดผลด่าน ชื่อด่านถัดไป — ทับทุกอย่าง
  }

  /** พื้นที่วิ่ง · edges = จอ iPad: จดแถวล่างสุดของพื้นตอนยังไม่มีหลุม แล้วจดแถวของหลุมแยก (ต่อลงไปคม ไม่เบลอล้นขอบ) */
  drawFloor(ctx, edges) {
    const art = GROUND_ART[this.scene.backdrop], { pits } = this.level, paint = (list) => drawGround(ctx, list, this.camera, this.pal, art);
    const holes = edges && !art?.basin ? pits.filter((p) => !p.open && p.x - this.camera < VIEW.W + 40 && p.x + p.w - this.camera > -40) : [];
    if (!holes.length) { paint(pits); if (edges) markEdge(ctx, 'bottom'); return; }
    ctx.save(); ctx.beginPath(); ctx.rect(-60, VIEW.H - 12, VIEW.W + 120, 16); ctx.clip(); paint([]); ctx.restore(); markEdge(ctx, 'bottom');
    const rim = art?.pit ? 0 : 4;      // ขอบหลุมของฉากปกติวาดอยู่บนพื้นสองข้าง
    paint(pits); markPits(ctx, holes.map((p) => [p.x - this.camera - rim, p.x - this.camera + p.w + rim]));
  }

  /** จอ iPad: ฉากที่มีภาพดินชั้นล่างจริง ต่อดินลงไปใต้ขอบล่างแทนแถบที่ยืด */
  drawDeepFloor(ctx, camera, pits) { const art = GROUND_ART[this.scene.backdrop], low = art?.deep ? coverExt(ctx).bottom : 0; if (low > 0) art.deep(ctx, camera, low, solidSpans(pits, this.camera, art.basin), pits.map((p) => [p.x - this.camera, p.w])); }

  /** จอ iPad: เสา/โซ่/เถาที่แขวนคานลากต่อขึ้นไปถึงขอบบนจริงของจอ (เส้นขอบชุดเดียวกับในฉาก) */
  drawHangers(ctx, over) {
    const list = this.level.obstacles.filter(hangs), spans = list.length ? outlineSpans([list], this.camera, VIEW.W) : [];
    if (!spans.length) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, -over, VIEW.W, over + 1.5 / ctx.getTransform().d); ctx.clip(); HANG.top = over;      // เหลื่อมลงมา 1 พิกเซลจอ ทับรอยต่อ
    drawOutlined(ctx, (c) => drawObstacles(c, list, this.camera, this.scene.theme), spans);
    HANG.top = 0; ctx.restore();
  }

  /**
   * ฉากหน้าแรก — ไม่มี HUD ไม่มีด่าน มีแค่แมวตัวที่เลือกไว้ยืนรออยู่
   * ตัวละครวางไว้ราว 31% จากซ้าย เพื่อเปิดครึ่งขวาให้แผงเมนู HTML ที่ทับอยู่
   */
  /**
   * เดินคิวท่าว่างไปทีละเฟรม
   * แยกจาก drawHome() เพราะการวาดอาจถูกข้ามได้ (เฟรมตก) แต่เวลาต้องเดินตรงเสมอ
   */
  stepIdle(dt) {
    // ระหว่างให้หัวใจหรือกำลังตอบการแตะ คิวท่าว่างต้องหยุดสนิท
    // ไม่ใช่แค่ถูกท่าอื่นทับตอนวาด ถ้าปล่อยให้เดินต่อ พอท่านั้นเล่นจบ
    // น้องจะโผล่กลางท่าหาวหรือท่าเลียทันที เหมือนภาพกระโดดข้ามไปครึ่งท่า
    // ท่าแอ็คของสกิน S: ถูกท่าแตะ/หัวใจทับ = เริ่มนับใหม่ จบแล้วค่อย ๆ กลับเข้าท่า (ดู restShape)
    // ท่าแตะของแมวขาวผสมกลับเข้าท่ายืน/ท่าแอ็คในตัวเองอยู่แล้ว (reactManee) → ไม่ต้องไล่เข้าใหม่
    this.restIn = this.love || (this.react && !this.reactManee) ? 0 : Math.min(1, (this.restIn ?? 1) + dt / REST_IN);
    this.stepManeeProp(dt);
    if (this.love || this.react) return;
    const manee = this.maneeHome;
    if (manee !== this.idleManee) { this.idleManee = manee; this.idleT = -1; this.idleWait = 0; this.idleAt = manee ? -1 : 0; }   // เปลี่ยนน้อง = เริ่มคิวท่าของน้องตัวนั้นใหม่
    if (manee) { this.stepManee(dt); return; }

    if (this.idleT < 0) {
      this.idleWait += dt;
      if (this.idleWait >= IDLE_GAP) {
        this.idleWait = 0;
        this.idleT = 0;
        this.idleAt = (this.idleAt + 1) % IDLE_ACTS.length;
        this.speakStart(IDLE_ACTS[this.idleAt]);
      }
      return;
    }

    this.idleT += dt;
    if (this.idleT >= IDLE_ACTS[this.idleAt].hold) this.idleT = -1;   // กลับไปยืนเฉย ๆ
  }

  // ── น้องแมวขาว (ไข่มุก) มีนิสัยตอนยืนของตัวเอง — src/home-manee.js ──
  /** น้องที่ยืนหน้าแรกตอนนี้คือแมวขาวไหม */
  get maneeHome() { return CAT2.home && MOJI_STYLE.home && !!coatOf(getSkin()); }

  /** คิวท่านิสัย: ไทม์ไลน์รายเฟรมแบบท่าตอบการแตะ (เสียง/ของประกอบยิงตอนเวลาข้ามเฟรมที่กำหนด) */
  stepManee(dt) {
    if (this.idleT < 0) {
      this.idleWait += dt;
      if (this.idleWait >= MANEE_GAP) {
        this.idleWait = 0;
        this.idleT = 0;
        this.idleAt = (this.idleAt + 1) % MANEE_IDLES.length;
      }
      return;
    }
    const m = MANEE_IDLES[this.idleAt], t0 = this.idleT;
    this.idleT += dt;
    for (const [f, v] of m.voices) if (t0 < f && this.idleT >= f) this.homeSay(v);
    for (const [f, fn] of m.fx) if (t0 < f && this.idleT >= f) fn(this.fxEmit(), this.homeAnchors());
    if (m.prop) this.homeProp = { act: m, t: this.idleT, a: 1 };
    if (this.idleT >= m.dur) this.idleT = -1;
  }

  /** ของเล่นของท่าที่ถูกขัดกลางคัน (โดนแตะ/ได้หัวใจ) เดินต่อแล้วจางหาย ไม่หายวับ */
  stepManeeProp(dt) {
    const P = this.homeProp;
    if (!P || (this.idleT >= 0 && !this.love && !this.react)) return;
    P.t += dt;
    P.a -= dt / PROP_FADE;
    if (P.a <= 0) this.homeProp = null;
  }

  /** ท่ายืนของแมวขาวตอนนี้ (หรือท่าแอ็คของสกิน S ที่ใส่อยู่) */
  maneeBase(rest) {
    const w = this.restIn ?? 1;
    return rest || scaleShape(maneeStand(this.homeTick), w < 1 ? EASE.io(w) : 1);
  }

  /** กำลังตอบการแตะด้วยท่าของแมวขาวอยู่ไหม (MANEE_TAPS) */
  get reactManee() { return this.maneeHome && MANEE_TAPS.includes(this.react?.move); }

  /** ท่าถัดไปตอนถูกแตะ — แมวขาวมีกองท่าของตัวเอง น้องตัวอื่นใช้ HOME_MOVES */
  nextTap(lastId) { return this.maneeHome ? pickManeeTap(lastId) : pickMove(lastId); }

  /** รูปร่างของแมวขาวตอนนี้: ท่ายืน (หรือท่าแอ็คของสกิน S) ผสมเข้า-ออกท่านิสัย */
  maneePose(rest) {
    const base = this.maneeBase(rest);
    if (this.idleT < 0) return { act: rest ? REST_ACT : MANEE_ACT, k: 1, shape: base };
    const m = MANEE_IDLES[Math.max(0, this.idleAt)];
    const shape = mixShape(base, m.shape(this.idleT), maneeWeight(m, this.idleT));
    return { act: { pose: m.id, hold: m.hold ?? m.dur, ease: m.ease }, k: 1, shape, ...(m.poseT ? { poseT: this.idleT } : {}) };
  }

  /**
   * ท่าที่ต้องวาดตอนนี้ — null = ยืนปกติ
   * k คือน้ำหนักของท่า 0→1→0 ทำให้เข้าและออกจากท่าแบบค่อยเป็นค่อยไป
   */
  /**
   * ท่าที่กำลังเล่นอยู่ พร้อมข้อมูลของท่าเอง (ชื่อท่า ความยาว เสียงประจำท่า)
   * null = ยืนเฉย ๆ ไม่ได้ทำท่าอะไร
   *
   * แยกจาก idlePose เพราะฝั่งเสียงต้องรู้ว่า "ท่าไหน" ไม่ใช่แค่ "รูปร่างไหน"
   * ส่วนฝั่งวาดไม่ต้องรู้จักเสียงเลย
   */
  get activePose() {
    if (this.love) {
      // ท่ารับหัวใจเป็นไทม์ไลน์รายเฟรมเหมือนท่าตอบการแตะ — ผสมจากท่าที่ค้างอยู่ช่วงเฟรมแรก
      const L = this.love;
      // heartSelf 0: หน้าแรกวาดหัวใจที่ลอยจากปุ่มเอง (drawLove) — ท่ารับหัวใจของโมจิไม่ต้องวาดหัวใจลอยซ้ำ
      let shape = { ...LOVE_MOVE.shape(Math.min(L.t, LOVE_MOVE.dur)), heartSelf: 0 };
      if (L.from && L.t < REACT_BLEND) shape = mixShape(L.from, shape, EASE.io(L.t / REACT_BLEND));
      return { act: LOVE_ACT, k: 1, shape };
    }
    if (this.react) {
      // ท่าตอบการแตะส่งรูปร่างรายเฟรมมาเอง (shape) ไม่ได้ใช้ตารางท่าสำเร็จ
      const R = this.react;
      const m = R.move;
      let shape = m.shape(Math.min(R.t, m.dur));
      // แมวขาว: เข้า-ออกจากท่ายืนที่ขยับอยู่ (หรือท่าแอ็คของสกิน S) แบบเดียวกับท่าที่ทำเอง — จบท่าแล้วต่อเนียน · ถูกแตะซ้ำ = คลายกลับท่ายืนก่อนเข้าท่าใหม่
      if (this.reactManee) {
        const base = this.maneeBase(this.restShape());
        shape = mixShape(base, shape, maneeWeight(m, R.t));
        if (R.from && R.t < REACT_BLEND) shape = mixShape(R.from, shape, EASE.io(R.t / REACT_BLEND));
        if (R.fade >= 0) shape = mixShape(shape, base, EASE.io(Math.min(1, R.fade / REACT_FADE)));
        return { act: { pose: m.id }, k: 1, shape };
      }
      // เฟรมแรก ๆ ผสมจากท่าที่ค้างอยู่ — น้องที่นั่งอยู่ลุกจากท่านั่งจริง ไม่วาร์ปไปยืนก่อน
      if (R.from && R.t < REACT_BLEND) shape = mixShape(R.from, shape, EASE.io(R.t / REACT_BLEND));
      // ถูกแตะซ้ำกลางท่า: คลายท่าปัจจุบันลงนุ่ม ๆ ก่อนเข้าท่าใหม่ (ไม่ตัดภาพ)
      const k = R.fade >= 0 ? 1 - EASE.io(Math.min(1, R.fade / REACT_FADE)) : 1;
      return { act: { pose: m.id }, k, shape };
    }
    const rest = this.restShape();
    if (this.maneeHome) return this.maneePose(rest);
    if (this.idleT < 0) return rest ? { act: REST_ACT, k: 1, shape: rest } : null;
    const act = IDLE_ACTS[this.idleAt];
    const k = poseWeight(this.idleT, act.hold, act.ease ?? IDLE_EASE);
    // สกิน S: ท่าว่างไหลออกจากท่าแอ็คแล้วกลับเข้าท่าแอ็ค (ไม่ผ่านท่ายืนเฉย) · idleK = น้ำหนักท่าว่างไว้คุมปาก/เสียง
    if (rest) return { act, k: 1, shape: mixShape(rest, poseShape(act.pose), k), idleK: k, poseT: this.idleT };
    return { act, k, poseT: this.idleT };   // poseT = เฟรมตั้งแต่เริ่มท่า (ฝั่งวาดใช้จัดจังหวะในท่า เช่น เลียอุ้งเท้า)
  }

  /**
   * วาดน้องแบบใหม่ตอนวิ่งในด่าน (แทน drawPlayer เมื่อ useCat2 ได้)
   * ตัวคุมท่ามีสถานะ (จังหวะขา ตีลังกา ประกาย) → เดินหนึ่งครั้งต่อเฟรมที่เวลาเกมขยับ · หยุดเกม (dt = 0) ใช้ท่าเดิมซ้ำ
   * หมดแรง (ล้มเป็นลม) = ทรุดนั่งที่พื้น ไม่เอียงตาม tilt · ตกหลุม = หมุนตกตาม tilt เหมือนตัวเดิม
   */
  drawRunCat(ctx, skin, mood, mouth, catS, tired, gait, opt = {}) {
    const P = this.player, dead = this.state === STATE.DEAD;
    const dt = this.runAnimTick == null ? 1 : Math.min(3, this.tick - this.runAnimTick);
    this.runAnimTick = this.tick;
    if (dt > 0 || !this.runAnimR) {
      this.runAnimR = stepRunAnim(this.runAnim, P, {
        catId: skin.id, dt: dt || 1, mood, mouth, hurt: this.hurtFlash, dead, tired, gait,
        outfit: skin.outfit?.id, speed: dead ? 0 : opt.speed ?? this.speed, scale: catS * RUN_K, stand: !!opt.stand,
      });
    }
    const r = this.runAnimR;
    const x = PLAYER_X + P.ox + BODY.standW / 2 + (opt.dx || 0);   // กลางตัวตอนยืน (หมอบไม่เลื่อนตามกล่องชน — ท่าหมอบของตัวใหม่วาดเอง)
    const faintSit = dead && P.fainting;
    const feet = faintSit ? GROUND_Y : P.y - (opt.hop || 0);
    const sc = catS * RUN_K * (opt.size ?? 1);
    // opt.paint = ฉากมินิเกมวาดท่าเอง (ยืน / วิ่งถอยหลัง) บนชั้นเดียวกับท่าวิ่งปกติ
    const paint = opt.paint || ((c, px, py, s, rr, tick) => drawCat2Run(c, px, py, s, skin, tick, rr, { face: opt.face ? { ...mojiSkin(skin).face, ...opt.face } : mojiSkin(skin).face }));
    // เงาใต้ตัว จางลงตามความสูง (ค่าเดียวกับตัวเดิม · ตัวเดียวกับหน้าออกแบบด่าน)
    if ((!dead || faintSit) && opt.shade !== 0) { ctx.save(); ctx.globalAlpha *= opt.shade ?? 1; drawRunShadow(ctx, x, P.y, catS); ctx.restore(); }
    // ประกายจากชุด/หางคทา วาดตรงบนจอ (เป็นแสง ไม่หรี่ตาม) — ตัวน้องวาดลงชั้นแยกแล้วหรี่ (ข้างล่าง)
    if (r.parts || r.ribbon) drawTrail(ctx, r.parts, x, sc, r.ribbon);
    ctx.save(); opt.clip?.(ctx);      // เข้าไปในช่องประตูแล้ว = เสาประตูบังตัว
    if (dead && !faintSit) { ctx.translate(x, feet); ctx.rotate(P.tilt); ctx.translate(-x, -feet); }
    if (this.hurtFlash > 0) ctx.translate(-this.hurtFlash * 5, 0);   // ถูกผลักถอยหลังนิดหน่อยตอนโดนชน
    const lights = this.runLightsNear(ctx, x, feet, catS * RUN_SIZE);
    const L = RUN_DIM.k > 0 || lights.length ? this.runDimLayer(ctx, x, feet, sc) : null;
    if (!L) paint(ctx, x, feet, sc, { ...r, parts: null, ribbon: null }, this.tick);
    else {
      // ── วาดตัวน้องใหม่ หรือแปะภาพเดิม (เครื่องอ่อน · ดู catStride ใน graphics.js) ──
      // ตัวน้องเวกเตอร์คือของที่หนักที่สุดในฉาก: เฟรมเว้นเฟรมแปะภาพที่วาดไว้ ณ ตำแหน่งปัจจุบัน (ขยับลื่นทุกเฟรม)
      // ท่าทางข้างในตัวจึงเปลี่ยน 30 ครั้ง/วิ · ตีลังกา (หมุนทั้งตัว) วาดใหม่ทุกเฟรมเสมอ ไม่งั้นการหมุนกระตุก
      const { c, rect } = L;
      const m = ctx.getTransform();
      const at = m.transformPoint(new DOMPoint(x, feet));
      const key = [skin.id, skin.outfit?.id, sc, m.a, m.b, m.c, m.d, c.canvas.width, c.canvas.height, faintSit, opt.key].join('|');
      const C = this.runCatCache;
      const frame = (this.runCatFrame = (this.runCatFrame || 0) + 1);
      if (C && !r.spin && !C.spin && C.key === key && frame - C.frame < catStride()) {
        const dx = Math.round(at.x - C.ax), dy = Math.round(at.y - C.ay);
        blitLayerAt(ctx, c.canvas, 'source-over', C.rect, dx, dy);
        if (lights.length) this.runLightUp(ctx, c.canvas, C.rect, lights, dx, dy);
      } else {
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
        c.clearRect(rect.x, rect.y, rect.w, rect.h);
        c.setTransform(m);
        paint(c, x, feet, sc, { ...r, parts: null, ribbon: null }, this.tick);
        // ── หรี่แสงที่ตัวน้องนิดเดียว (ผู้ใช้ 18 ต.ค. · ค่าใน RUN_DIM) — ทาเฉพาะบนเนื้อตัว (source-atop)
        // พื้นหลังรอบตัวไม่โดน · วาดในชั้นแยกเฉพาะกรอบรอบตัว แล้วแปะกลับ (ไม่แปะทั้งจอ)
        if (RUN_DIM.k > 0) {
          c.save();
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalCompositeOperation = 'source-atop';
          c.fillStyle = `rgba(${RUN_DIM.tint},${RUN_DIM.k})`;
          c.fillRect(rect.x, rect.y, rect.w, rect.h);
          c.restore();
        }
        blitLayerAt(ctx, c.canvas, 'source-over', rect, 0, 0);
        if (lights.length) this.runLightUp(ctx, c.canvas, rect, lights);
        this.runCatCache = { key, frame, rect, ax: at.x, ay: at.y, spin: !!r.spin };
      }
    }
    ctx.restore();
  }

  /**
   * แสงจากสิ่งกีดขวางที่ส่องถึงตัวน้องเฟรมนี้ (ผู้ใช้ 18 ต.ค.) — คืน [{ x, y, R, rgb, k }] พิกเซลจริง เรียงแรงสุดก่อน ไม่เกิน 3 ดวง
   * ความแรงลดตามระยะจากแสงถึงตัว: ใกล้ = เต็ม · พ้นรัศมีส่อง (ขนาดแสง × 2.2 + 55 หน่วยเกม) = ไม่ส่อง → วิ่งผ่านไปแล้วแสงจางหายเอง
   * โหมดประหยัดกราฟิก = ไม่ส่อง
   */
  runLightsNear(ctx, x, feet, catS) {
    const src = this.runLights;
    if (!src?.length || this.state === STATE.DEAD || gfxLevel() === 'save') return [];
    const m = ctx.getTransform();
    const k = Math.hypot(m.a, m.b);                                  // หน่วยเกม → พิกเซล
    const c = m.transformPoint(new DOMPoint(x, feet - 32 * catS));   // กลางตัวน้อง
    const bodyR = 34 * catS * k;
    const out = [];
    for (const L of src) {
      const R = L.r * 2.2 + 55 * k;
      const d = Math.max(0, Math.hypot(L.x - c.x, L.y - c.y) - bodyR * 0.6);
      if (d >= R) continue;
      const f = 1 - d / R;
      const s = Math.min(1, L.a * 1.6) * f * f * RUN_LIGHT.k;
      if (s > 0.02) out.push({ x: L.x, y: L.y, R: R + bodyR, rgb: L.rgb, k: s });
    }
    const top = out.sort((a, b) => b.k - a.k).slice(0, 3);
    const sum = top.reduce((t, L) => t + L.k, 0);
    if (sum > RUN_LIGHT.max) for (const L of top) L.k *= RUN_LIGHT.max / sum;   // หลายดวงซ้อน = แบ่งกันไม่ให้ขาวโพลน
    return top;
  }

  /**
   * ส่องแสงลงบนตัวน้อง: วงแสงสีของแต่ละดวง (ศูนย์กลางที่ตัวแสง = ด้านที่หันเข้าหาแสงสว่างกว่า) ลงชั้นแยก
   * → ตัดให้เหลือเฉพาะบนเนื้อตัว (destination-in กับชั้นตัวน้อง) → แปะทับแบบ screen (สว่างขึ้นตามสีแสง ไม่ขาวโพลน)
   * ทำแค่ในกรอบรอบตัว · body = ผ้าใบที่มีตัวน้องอยู่ในกรอบ rect (พิกเซลจริง)
   * dx, dy = ตัวน้องบนจอเลื่อนจากในชั้น body เท่านี้ (เฟรมที่แปะภาพเดิม — ดู drawRunCat)
   */
  runLightUp(ctx, body, rect, lights, dx = 0, dy = 0) {
    let c = this.runLit;
    if (!c) c = this.runLit = document.createElement('canvas').getContext('2d');
    const cv = c.canvas;
    if (cv.width !== body.width || cv.height !== body.height) { cv.width = body.width; cv.height = body.height; }
    const d = clipShift(rect, dx, dy, cv.width, cv.height);
    if (!d) return;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(d.x, d.y, d.w, d.h);
    c.save();
    c.beginPath();
    c.rect(d.x, d.y, d.w, d.h);
    c.clip();
    c.globalCompositeOperation = 'lighter';
    for (const L of lights) {
      const g = c.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.R);
      g.addColorStop(0, `rgba(${L.rgb},${L.k})`);
      g.addColorStop(0.55, `rgba(${L.rgb},${L.k * 0.45})`);
      g.addColorStop(1, `rgba(${L.rgb},0)`);
      c.fillStyle = g;
      c.fillRect(d.x, d.y, d.w, d.h);
    }
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(body, d.sx, d.sy, d.w, d.h, d.x, d.y, d.w, d.h);
    c.restore();
    blitLayer(ctx, cv, 'screen', d);
  }

  /**
   * ชั้นแยกขนาดเท่าจอสำหรับหรี่ตัวน้อง + กรอบรอบตัว (พิกเซลจริง) · คืน null ถ้ากรอบหลุดจอ
   * ไม่ล้าง/ไม่ตั้ง transform เอง — ผู้เรียกล้างกรอบก่อนวาดใหม่เท่านั้น (เฟรมที่แปะภาพเดิมต้องไม่แตะภาพในชั้นนี้)
   */
  runDimLayer(ctx, x, feet, sc) {
    let c = this.runDim;
    if (!c) c = this.runDim = document.createElement('canvas').getContext('2d');
    const cv = c.canvas;
    if (cv.width !== ctx.canvas.width || cv.height !== ctx.canvas.height) {
      cv.width = ctx.canvas.width;
      cv.height = ctx.canvas.height;
    }
    // กรอบรอบตัว (หน่วยเกม): กว้างพอรวมออร่า/ผ้าคลุมปลิว/ตีลังกา · ตัวสูง ~75×sc
    const m = ctx.getTransform();
    const pts = [[x - 95 * sc, feet - 135 * sc], [x + 95 * sc, feet - 135 * sc], [x - 95 * sc, feet + 40 * sc], [x + 95 * sc, feet + 40 * sc]]
      .map(([px, py]) => m.transformPoint(new DOMPoint(px, py)));
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    // ขนาดกรอบคิดจากสเกล/มุมเท่านั้น (ปัดขึ้นทีละ 8 พิกเซล) — ไม่แกว่งทีละพิกเซลตามเศษตำแหน่งตอนตัวลอยขึ้นลง
    // (ภาพที่วาดไว้จะได้ใช้ซ้ำได้ตอนกระโดด · ดู drawRunCat) · ไม่ตัดตามขอบจอ — ผู้ใช้กรอบตัดเองตอนแปะ (clipShift)
    const x0 = Math.floor(Math.min(...xs)), y0 = Math.floor(Math.min(...ys));
    const w = Math.ceil((Math.max(...xs) - Math.min(...xs)) / 8) * 8 + 8;
    const h = Math.ceil((Math.max(...ys) - Math.min(...ys)) / 8) * 8 + 8;
    if (x0 >= cv.width || y0 >= cv.height || x0 + w <= 0 || y0 + h <= 0) return null;
    return { c, rect: { x: x0, y: y0, w, h } };
  }

  /** รูปร่างท่าแอ็คของสกิน S ที่ใส่อยู่ตอนนี้ (null = ไม่มีท่าแอ็ค ยืนเฉยแบบเดิม) */
  restShape() {
    const act = CAT2.home ? cat2Act(getSkin().outfit?.id) : null;
    if (!act) return null;
    const sh = act.shape(this.homeTick);
    const w = this.restIn ?? 1;
    return w < 1 ? mixShape({}, sh, EASE.io(w)) : sh;
  }

  get idlePose() {
    const a = this.activePose;
    return a ? { pose: a.act.pose, k: a.k, shape: a.shape, poseT: a.poseT, hold: a.poseT != null ? a.act.hold : undefined, ease: a.act.ease ?? IDLE_EASE } : null;
  }

  // ── เสียงพูดของน้อง ─────────────────────────────
  //
  // ทุกท่ามีเสียงประจำท่า อยู่ที่ช่อง voice ของตารางท่า
  //
  // ── ทำไมเสียงถึงต้องผูกกับปาก ไม่ใช่เล่นตอนเริ่มท่าเฉย ๆ ──
  // ท่าที่ปากขยับเป็นจังหวะ (โบกอุ้งเท้า ดีใจตอนได้หัวใจ) อ้าปากหลายครั้งต่อหนึ่งท่า
  // ถ้าเล่นเสียงครั้งเดียวตอนเริ่ม ปากที่อ้าอีกสองสามครั้งจะเงียบสนิท
  // ซึ่งอ่านออกทันทีว่าเสียงไม่ได้มาจากตัวน้อง

  /**
   * เสียงร้องของน้องที่ยืนหน้าแรก — ทุกเสียงของท่าหน้าแรกต้องผ่านตรงนี้ ห้ามเรียก sfx ตรง ๆ
   * เปิดหน้าอื่นทับอยู่ (ร้าน คลัง ตู้กาช่า วิดีโอเปิดตัว …) = ท่าทางเดินต่อข้างหลัง แต่ไม่มีเสียง (ผู้ใช้ 23 ธ.ค. 2026)
   */
  homeSay(v) { if (!this.homeHush) tagged('homeCat', () => sfx[v]?.()); }

  /** main.js บอกทุกครั้งที่มีหน้าเปิดทับ/กลับมาเห็นหน้าแรก — เสียงที่ร้องค้างอยู่ค่อย ๆ เบาหาย */
  setHomeHush(on) {
    if (on === !!this.homeHush) return;
    this.homeHush = on;
    if (on) hushTag('homeCat', 0.22);
  }

  /** เสียงตอนเริ่มท่า — เฉพาะท่าที่ปากไม่ขยับ ที่เหลือ stepVoice ดูแลให้ */
  speakStart(act) {
    if (act?.voice && !poseSpeaks(act.pose)) this.homeSay(act.voice);
  }

  /**
   * เดินเสียงไปทีละเฟรม — ร้องทุกครั้งที่ปากเปลี่ยนจากหุบเป็นอ้า
   *
   * ถามฝั่งวาดว่าตอนนี้ปากอ้าอยู่ไหม ไม่ได้นับเวลาเอง
   * ถ้านับเอง สองฝั่งจะเพี้ยนจากกันทันทีที่มีคนไปจูนจังหวะปากข้างเดียว
   */
  stepVoice() {
    const a = this.activePose;
    // ท่าตอบการแตะร้องตามตาราง voices ของมันเอง (ดู stepReact) — ไม่ผ่านทางนี้
    // ท่าว่างที่ผสมกับท่าแอ็คของสกิน S มี shape ด้วย แต่ปากยังขยับตามท่าว่าง (idleK)
    const open = !!a && (!a.shape || a.idleK != null) && poseMouthOpen(a.act.pose, this.homeTick, a.idleK ?? a.k);
    if (open && !this.mouthWas && a.act.voice) this.homeSay(a.act.voice);
    this.mouthWas = open;
  }


  // ── แตะตัวน้อง ──────────────────────────────────────────────

  /**
   * ผู้เล่นแตะตัวน้อง — สุ่มท่าใหม่จาก src/home-moves.js (ไม่ซ้ำท่าล่าสุด) · แมวขาวใช้ MANEE_TAPS ใน src/home-manee.js
   *
   * ── แตะซ้ำระหว่างท่ายังไม่จบ ──
   * ไม่ตัดภาพไปท่าใหม่ทันที แต่จองท่าถัดไปไว้แล้วค่อย ๆ คลายท่าปัจจุบันลง (REACT_FADE)
   * น้องจึง "เลิกทำอันเก่า ไปทำอันใหม่" ไม่ใช่เปลี่ยนรูปกลางอากาศ
   *
   * เมินการแตะตอนหัวใจกำลังเล่น — ท่านั้นมีของขวัญผูกอยู่ท้ายแอนิเมชัน
   * ถ้าตัดทิ้งกลางคัน กล่องของขวัญจะไม่มีวันเปิด (ดู settleLove ใน main.js)
   *
   * @returns true ถ้ารับการแตะไว้ (ใช้บอก UI ว่าควรตอบสนองไหม)
   */
  tapCat() {
    if (this.state !== STATE.READY || this.inRoom || this.love) return false;

    if (this.react) {
      if (this.react.next) return false;   // จองไว้แล้ว รอท่าที่จองก่อน
      this.react.next = this.nextTap(this.react.move.id);
      this.react.fade = 0;
      return true;
    }

    this.startReact(this.nextTap(this.lastMove));
    return true;
  }

  /** เข้าท่าใหม่ทันที — จำรูปร่างที่ค้างอยู่ไว้ผสมเข้าท่าช่วงเฟรมแรก */
  startReact(move) {
    const a = this.activePose;
    const from = cutManee(a ? scaleShape(a.shape || poseShape(a.act.pose), a.k) : null);
    // ตัดท่าว่างที่ค้างอยู่ทิ้ง คนเพิ่งแตะต้องเห็นน้องตอบในเฟรมถัดไป
    this.idleT = -1;
    this.idleWait = 0;
    this.react = { move, t: 0, next: null, fade: -1, from };
    this.lastMove = move.id;
  }

  /**
   * เดินท่าตอบการแตะไปทีละเฟรม — แยกจากการวาดด้วยเหตุผลเดียวกับ stepIdle()
   * เสียงและของประกอบยิงตอน "เวลาข้ามเฟรมที่กำหนด" จึงไม่ยิงซ้ำแม้เฟรมตก
   * ช่วงที่กำลังคลายท่าทิ้ง (ถูกแตะซ้ำ) ไม่ยิงอะไรเพิ่ม — ท่านั้นกำลังจะจบแล้ว
   */
  stepReact(dt) {
    const R = this.react;
    if (!R) return;
    const m = R.move;
    const t0 = R.t;
    R.t += dt;
    if (R.fade < 0) {
      for (const [f, v] of m.voices || []) if (t0 < f && R.t >= f) this.homeSay(v);
      for (const [f, fn] of m.fx || []) if (t0 < f && R.t >= f) fn(this.fxEmit(), this.homeAnchors());
    } else {
      // กำลังหมุนตัวอยู่ (ท่าหมุนของแมวขาว): หมุนให้ครบรอบก่อน เร็วขึ้นนิด — คลายกลางรอบตัวจะบางเป็นเส้น
      if (!R.fade && m.spin && R.t > m.spin[0] && R.t < m.spin[1]) { R.t = Math.min(m.spin[1], R.t + dt * 0.6); return; }
      R.fade += dt;
      if (R.fade >= REACT_FADE) this.startReact(R.next);
      return;
    }
    if (R.t < m.dur) return;
    if (R.next) this.startReact(R.next);
    else this.react = null;
  }

  // ── ของประกอบท่า (หัวใจ ประกาย zzz) ────────────────────────
  //
  // พิกัดฉาก ไม่ใช่พิกัดตัวแมว — ปล่อยออกจากตัวแล้วลอยไปเอง ไม่ต้องตามตัว
  // ของที่ต้องติดตัว (หัวใจระหว่างอุ้งเท้า) วาดอยู่ในตัววาดแมวเอง ไม่ได้อยู่ที่นี่

  /** ความสูงที่ท่าตอบการแตะยกตัวน้องขึ้นตอนนี้ (พิกเซลฉาก) */
  homeAnchorsLift() {
    const a = this.activePose;
    return (a?.shape?.lift || 0) * (a?.k || 0) * this.catScaleHome;
  }

  /** จุดอ้างอิงบนตัวน้องตอนนี้ (รวมความสูงที่ลอยอยู่) — ใช้ปล่อยของประกอบ */
  homeAnchors() {
    const scale = this.catScaleHome;
    const a = this.activePose;
    const lift = (a?.shape?.lift || 0) * (a?.k || 0) * scale;
    const cx = VIEW.W * 0.5;
    const body = GROUND_Y - (BODY.standH / 2) * scale - lift;
    return {
      scale,
      head: { x: cx + scale, y: body - 12 * scale, r: 13 * scale },
      chest: { x: cx, y: body + 2 * scale, s: scale, art: CAT2.home && mojiGiveFile(MOJI_STYLE.home ? mojiSkin(getSkin()) : getSkin()) },
      tail: { x: cx - 26 * scale, y: body - 12 * scale },
    };
  }

  /** ตัวปล่อยของประกอบ — ท่าใน home-moves เรียกผ่านนี้ ไม่ต้องรู้จักโครงสร้าง homeFx */
  fxEmit() {
    const fx = this.homeFx;
    const rnd = (a, b) => a + Math.random() * (b - a);
    return {
      // ประกายสี่แฉกกระจายรอบจุด
      sparks(p, n) {
        for (let i = 0; i < n; i++) {
          const ang = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
          fx.push({ kind: 'spark', x: p.x, y: p.y, vx: Math.cos(ang) * rnd(1.2, 2.2),
            vy: Math.sin(ang) * rnd(1.2, 2.2) - 0.6, r: rnd(4, 7), age: 0, life: rnd(26, 36) });
        }
      },
      // เขิน: หัวใจชมพูดวงจิ๋วสามดวงผุดข้างแก้ม
      blush(head) {
        for (let i = 0; i < 3; i++) {
          const side = i % 2 ? 1 : -1;
          fx.push({ kind: 'heart', x: head.x + side * head.r * rnd(0.9, 1.3), y: head.y + rnd(-4, 6),
            vx: side * rnd(0.2, 0.5), vy: rnd(-0.9, -0.6), r: rnd(3.5, 5), age: -i * 6, life: 50 });
        }
      },
      // zzz ลอยเฉียงขึ้นจากหัว ค่อย ๆ โตแล้วจาง
      z(head) {
        fx.push({ kind: 'z', x: head.x + head.r * 0.8, y: head.y - head.r * 0.8,
          vx: 0.35, vy: -0.5, r: head.r * 0.5, age: 0, life: 84 });
      },
      // ส่งหัวใจ: ดวงใหญ่พุ่งเข้าหาคนดู (โตขึ้น) + ดวงเล็กกับประกายกระจายออกข้าง
      // ── ห้ามบังหน้าน้อง ── ออกจากข้างอกแล้วพุ่งเฉียงขึ้นขวา (ผ่านนอกวงหัว)
      // ดวงเล็กกับประกายกระจายออกด้านข้างระดับอก ไม่ขึ้นไปทางหน้า
      gift(chest) {
        const s = chest.s;
        // chest.art = น้องส้มโมจิที่ใช้ท่าส่งหัวใจจากไฟล์ — ตัววาดวาดหัวใจของคุณโมจิลอยออกไปเองแล้ว ไม่วาดดวงใหญ่ซ้ำ
        if (!chest.art)
          fx.push({ kind: 'big', x: chest.x + 10 * s, y: chest.y, vx: 1.5, vy: -1.55, r: 13, age: 0, life: 74 });
        for (let i = 0; i < 8; i++) {
          const side = i % 2 ? 1 : -1;
          fx.push({ kind: 'heart', x: chest.x + side * 12 * s, y: chest.y + 2 * s,
            vx: side * rnd(2, 3.2), vy: rnd(-1.3, -0.2), r: rnd(4, 6.5), age: 0, life: rnd(44, 60), g: 0.03 });
        }
        for (let i = 0; i < 6; i++) {
          const side = i % 2 ? 1 : -1;
          fx.push({ kind: 'spark', x: chest.x + side * 14 * s, y: chest.y, vx: side * rnd(1.5, 2.8),
            vy: rnd(-1.6, 0.4), r: rnd(4, 6.5), age: 0, life: 32 });
        }
      },
    };
  }

  stepHomeFx(dt) {
    if (!this.homeFx.length) return;
    let kept = 0;
    for (const p of this.homeFx) {
      p.age += dt;
      if (p.age >= p.life) continue;
      this.homeFx[kept++] = p;
      if (p.age < 0) continue;     // ดวงที่หน่วงเวลาไว้ยังไม่ออก
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g || 0) * dt;
      p.vx *= 0.985;
    }
    this.homeFx.length = kept;
  }

  /** วาดของประกอบ — เรียกหลังวาดตัวน้อง ของจึงอยู่หน้าตัวเสมอ */
  drawHomeFx(ctx) {
    for (const p of this.homeFx) {
      if (p.age < 0) continue;
      const u = p.age / p.life;
      ctx.save();
      if (p.kind === 'big') {
        // โตขึ้นเรื่อย ๆ = พุ่งเข้าหาจอ แล้วจางช่วงท้าย
        const s = p.r * (1 + u * 1.7);
        ctx.globalAlpha = u < 0.65 ? 1 : (1 - u) / 0.35;
        ctx.fillStyle = 'rgba(255,120,170,.28)';
        ctx.beginPath(); ctx.arc(p.x, p.y, s * 1.35, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2;
        drawHeart(ctx, p.x, p.y, s);
      } else if (p.kind === 'heart') {
        ctx.globalAlpha = Math.min(1, (1 - u) * 2.2);
        ctx.lineWidth = 1.4;
        drawHeart(ctx, p.x, p.y, p.r * (0.6 + (1 - u) * 0.4));
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = 1 - u;
        ctx.fillStyle = '#FFF1A8';
        star4(ctx, p.x, p.y, p.r * (1 - u * 0.6));
      } else if (p.kind === 'z') {
        ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
        const size = p.r * (0.7 + u * 0.7);
        ctx.font = `700 ${size.toFixed(1)}px Mali, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(60,30,90,.55)';
        ctx.strokeText('z', p.x, p.y);
        ctx.fillStyle = '#EDE3FF';
        ctx.fillText('z', p.x, p.y);
      }
      ctx.restore();
    }
  }

  // ── ให้หัวใจน้อง ────────────────────────────────────────────
  //
  // กติกา (ของขวัญ/คูลดาวน์) อยู่ใน src/pet.js ส่วนปุ่มอยู่ใน main.js
  // ที่นี่รับผิดชอบอย่างเดียวคือ "ภาพที่เห็น" — หัวใจลอยไปหาน้อง แล้วน้องดีใจ

  /**
   * ตำแหน่งหัวน้องบนหน้าแรก ในพิกัดฉาก
   *
   * คำนวณจากตัวเลขชุดเดียวกับที่ drawHome() ใช้วางตัวละคร (จุดยืน + ครึ่งความสูง
   * ตัวคูณสเกล + จุดหัวในพิกัดตัวแมวที่ -12) ถ้าวันหลังย้ายน้อง ต้องแก้ที่นี่ด้วย
   * — ปลายทางของหัวใจจึงตามไปเอง ไม่ต้องจูนตัวเลขซ้ำอีกที่
   */
  homeHead() {
    const scale = this.catScaleHome;
    return {
      x: VIEW.W * 0.5 + 1 * scale,
      y: GROUND_Y - (BODY.standH / 2) * scale - 12 * scale,
      r: 13 * scale,
    };
  }

  /** ตัวคูณขนาดแมวบนหน้าแรก — จอสัมผัสกว้างกว่าเพราะปุ่มเมนูถูกบีบเข้ามาจากขอบ */
  get catScaleHome() {
    return coarsePointer.matches ? 3.3 : 2.86;   // ใหญ่ขึ้น 10% ทุกเครื่อง (ผู้ใช้ขอ — เดิม 3 / 2.6)
  }

  /**
   * เริ่มลำดับให้หัวใจ
   * @param onDone เรียกตอนแอนิเมชันจบ — ผู้เรียกค่อยเปิดกล่องของขวัญตรงนั้น
   *               (Game ไม่รู้จักทองและไม่รู้จักกล่องของขวัญ เหมือนกรณีตกหลุม)
   */
  startLove(onDone = () => {}) {
    if (this.love) return false;
    // ท่าตอบการแตะที่ค้างอยู่ต้องหยุด — หัวใจเป็นท่าที่มีของขวัญผูกอยู่ท้าย
    // จึงต้องได้เล่นจนจบเสมอ ปล่อยให้สองท่าแย่งตัวน้องกันไม่ได้
    // จำท่าที่ค้างอยู่ (นั่ง/หมอบ/ท่าตอบการแตะ) ไว้ผสมเข้าท่ารับหัวใจ — ลุกจากท่าเดิมจริง ไม่วาร์ป
    const a = this.activePose;
    const from = cutManee(a ? scaleShape(a.shape || poseShape(a.act.pose), a.k) : null);
    // ได้หัวใจตอนกำลังหมุนตัว: เริ่มจากหันเฉียงด้านหน้าเลย (ผสมจากด้านหลังตัวจะบางเป็นเส้น)
    if (Math.abs(from?.turn || 0) > 1.2) from.turn = Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(from.turn), Math.cos(from.turn))));
    this.react = null;
    // ตัดท่าว่างที่ค้างอยู่ทิ้งทันที ไม่ปล่อยให้คลายออกเอง — คนเพิ่งกดปุ่ม
    // ต้องเห็นน้องตอบสนองในเฟรมถัดไป ไม่ใช่รอครึ่งวินาทีให้ท่าหมอบคลายก่อน
    this.idleT = -1;
    this.idleWait = 0;
    this.love = { t: 0, hearts: [], burst: false, done: onDone, from };
    return true;
  }

  /** เดินลำดับให้หัวใจไปทีละเฟรม — แยกจากการวาดด้วยเหตุผลเดียวกับ stepIdle() */
  stepLove(dt) {
    const L = this.love;
    if (!L) return;

    const t0 = L.t;
    L.t += dt;
    const r = L.t - LOVE.fly;   // เวลาหลังหัวใจถึงตัวน้อง ติดลบ = ยังลอยอยู่

    // เสียงกับของประกอบของท่า ยิงตอนเวลาข้ามเฟรมที่กำหนด (กติกาเดียวกับ stepReact)
    for (const [f, v] of LOVE_MOVE.voices) if (t0 < f && L.t >= f) this.homeSay(v);
    for (const [f, fn] of LOVE_MOVE.fx) if (t0 < f && L.t >= f) fn(this.fxEmit(), this.homeAnchors());

    // หัวใจแตกกระจายตอนถึงตัว ครั้งเดียวต่อการกดหนึ่งครั้ง
    if (!L.burst && r >= 0) {
      L.burst = true;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (i / 8 - 0.5) * 2.4;
        // ออกจากเหนือหัว ไม่ใช่กลางหน้า — ตอนนั้นน้องกำลังกระโดดอ้าปากดีใจ หัวใจต้องไม่บังหน้า
        L.hearts.push({
          x: 0, y: -24, vx: Math.cos(a) * (1.6 + Math.random() * 1.5),
          vy: Math.sin(a) * (1.7 + Math.random() * 1.4),
          r: 4 + Math.random() * 3.5, life: 40 + Math.random() * 22, age: 0,
        });
      }
    }

    // หัวใจดวงเล็กผุดขึ้นเรื่อย ๆ ระหว่างน้องดีใจ — หยุดก่อนท่าคลายออก
    // ไม่งั้นจะยังมีหัวใจลอยอยู่ตอนน้องกลับไปยืนเฉย ซึ่งอ่านเป็นค้าง
    if (r >= 0 && r < LOVE.hold - LOVE.ease && Math.floor(L.t) % 11 === 0) {
      L.hearts.push({
        x: (Math.random() - 0.5) * 26, y: 0,
        vx: (Math.random() - 0.5) * 0.7, vy: -1.1 - Math.random() * 0.6,
        r: 3.5 + Math.random() * 3, life: 52 + Math.random() * 20, age: 0,
      });
    }

    let kept = 0;
    for (const h of L.hearts) {
      h.age += dt;
      if (h.age >= h.life) continue;
      L.hearts[kept++] = h;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += 0.028 * dt;    // ลอยขึ้นแล้วช้าลง ไม่ใช่พุ่งขึ้นเป็นเส้นตรงตลอด
      h.vx *= 0.985;
    }
    L.hearts.length = kept;

    if (L.t >= LOVE_TOTAL) {
      this.love = null;
      L.done();
    }
  }

  /**
   * วาดหัวใจที่กำลังลอยไปหาน้อง กับหัวใจที่ผุดรอบตัว
   * เรียกจาก drawHome() หลังวาดตัวละคร หัวใจจึงลอยอยู่หน้าตัวเสมอ
   */
  drawLove(ctx) {
    const L = this.love;
    if (!L) return;
    const head = this.homeHead();

    // ── หัวใจดวงเล็กรอบหัว ──
    // พิกัดของแต่ละดวงวัดจากหัว "ตอนนี้" (รวมความสูงที่กระโดดอยู่) ไม่ใช่หัวตอนยืน
    // ไม่งั้นน้องกระโดดดีใจขึ้นไปทะลุกลุ่มหัวใจที่ค้างอยู่ระดับหัวเดิม หัวใจเลยไปบังหน้าพอดี
    const live = this.homeAnchors().head;
    for (const h of L.hearts) {
      const k = 1 - h.age / h.life;
      ctx.save();
      ctx.globalAlpha = Math.min(1, k * 2.2);
      drawHeart(ctx, live.x + h.x, live.y - live.r * 0.5 + h.y, h.r * (0.55 + k * 0.45));
      ctx.restore();
    }

    if (L.t >= LOVE.fly) return;

    // ── ดวงใหญ่ที่ลอยจากปุ่มมาหาน้อง ──
    // โค้งขึ้นก่อนแล้วค่อยลง ไม่ใช่เส้นตรง — เส้นตรงอ่านเป็น "ของถูกลาก"
    // ส่วนเส้นโค้งอ่านเป็น "ของถูกโยน" ซึ่งคือสิ่งที่กำลังเกิดขึ้นจริง
    const p = L.t / LOVE.fly;
    const ease = 1 - (1 - p) * (1 - p);          // ออกตัวเร็ว เข้าเป้าช้า
    // น้องส้มสไตล์โมจิ (ท่ารับหัวใจจากไฟล์): อ้าแขนรอรับ → หัวใจลงอ้อมแขนที่อก (ไม่ใช่หัว) แล้วกลายเป็นหัวใจในอ้อมกอด
    const to = CAT2.home && mojiLoveFile(MOJI_STYLE.home ? mojiSkin(getSkin()) : getSkin()) ? { x: head.x + 2 * this.catScaleHome, y: head.y + 15 * this.catScaleHome } : head;
    // ไปอ้อมแขน: ลดระดับลงก่อน (แนวตั้งถึงเร็ว) แล้วค่อยเข้าหาตัวจากด้านขวา — ไม่ลอยผ่านหน้าน้อง
    const arms = to !== head;
    const ex = arms ? p * p * (3 - 2 * p) * p : ease, ey = arms ? 1 - (1 - p) ** 3 : ease;
    const x = LOVE_BTN.x + (to.x - LOVE_BTN.x) * ex;
    const y = LOVE_BTN.y + (to.y - LOVE_BTN.y) * ey - Math.sin(p * Math.PI) * (arms ? 18 : 46);

    // เต้นเป็นจังหวะหัวใจระหว่างทาง แล้วพองขึ้นอีกทีตอนใกล้ถึง
    const beat = 1 + Math.sin(L.t * 0.42) * 0.12 + p * p * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = 'rgba(255,120,170,.3)';
    ctx.beginPath();
    ctx.arc(x, y, 15 * beat, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawHeart(ctx, x, y, 11 * beat);
  }

  /**
   * ฉากห้องก่อนเริ่มวิ่ง — น้องยืนอยู่กลางห้องรอพูดจบ
   *
   * ── ฉากห้องวาดด้วยโค้ดแล้ว ไม่ใช่ไฟล์ภาพ ──
   * ของเดิมเป็น room-bg.jpg (589 KB) แปะเป็น background ของ .stage แล้วตรงนี้
   * ล้าง canvas ให้โปร่งเพื่อให้ภาพทะลุขึ้นมา ตอนนี้วาดเองทั้งห้อง
   *
   * ห้องนี้เป็นภาพนิ่งทั้งฉาก ต่างจากหน้าแรกที่ของในฉากขยับอยู่กับที่
   * เพราะหน้านี้มีอยู่เพื่อให้อ่านคำพูดของน้องแล้วกดเริ่ม ของที่ขยับจะแย่งสายตา
   * ไปจากสองอย่างนั้น (ดูเหตุผลเต็มใน render/room/index.js)
   *
   * ไม่มีท่าว่างเหมือนหน้าแรก — ฉากนี้สั้น ถ้าใส่ท่าว่างจะได้แค่ท่าที่ค้างครึ่งเดียว
   */
  drawRoom(ctx) {
    const t = this.homeTick;
    const x = VIEW.W * 0.5;

    // iPad จอสูง: ห้องวาดผนัง/พื้นต่อเองจริง (ไม่ใช้ fillCoverExt ที่ยืดภาพ)
    const ext = coverExt(ctx);
    drawRoomScene(ctx, undefined, ext);

    // หรี่บาง ๆ ให้กล่องคำพูดสีครีมกับตัวแมวเด้งออกจากห้องที่สีอุ่นใกล้กัน
    ctx.fillStyle = 'rgba(24,10,38,.14)';
    fillFullView(ctx, VIEW.W, VIEW.H);

    // สปอตไลต์ใต้เท้า ดันตัวละครให้เด่นออกจากพรม
    const glow = ctx.createRadialGradient(x, GROUND_Y - 40, 10, x, GROUND_Y - 40, 165);
    glow.addColorStop(0, 'rgba(255,214,150,.26)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 180, GROUND_Y - 215, 360, 275);

    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 5, 44 - Math.sin(t * 0.045) * 2.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // แสงฟุ้งลงก่อนวาดน้อง — ไม่งั้นสีห้อง (ครีม/เหลือง) ที่เบลอแล้วบวกทับตัวน้อง ตัวติดโทนเหลืองซีด (เหมือนหน้าแรก)
    postProcess(ctx, { edges: false });
    // ห้องก่อนวิ่ง: แมวส้มใช้แบบใหม่ (เครื่องอ่อนวาดเฟรมเว้นเฟรมเหมือนหน้าแรก — ดู drawHomeCat)
    const skin = getSkin();
    if (CAT2.ui && useCat2(skin)) this.drawHomeCat(ctx, x, GROUND_Y, 2.6, skin, t, null);
    else drawCatAuto(ctx, x, GROUND_Y, 2.6, skin, t, null, { fit: 1 });
  }

  /**
   * ฉากหลังหน้าแรก (อาณาจักร + ม่านหรี่ใต้เมนู) — วาดลงภาพสำรองแล้วแปะ
   *
   * ── ทำไม ──
   * ฉากนี้คือเวกเตอร์ราว 1,300 คำสั่งต่อเฟรม (เติมสี ~480 เส้น ~350 ตัดขอบ ~50) ทั้งที่ขยับช้ามาก
   * (ต้นไม้แกว่ง ธงพลิ้ว เมฆลอย) วัดใน Chrome แล้วการวาดฉากนี้ใหม่ทุกเฟรมกินงานการ์ดจอมากกว่าครึ่ง
   * ของทั้งหน้าแรก — เป็นตัวหลักที่ทำให้มือถือร้อนตอนเปิดเกมค้างไว้
   *
   * ── ภาพเหมือนเดิม ทุกอย่างยังขยับ ──
   * วาดฉากหลังใหม่ราว 30 ครั้งต่อวินาที (ทุก HOME_BG_STEP หน่วยเวลาเกม) ส่วนที่สายตาจับ
   * (ตัวน้อง ของกินลอย หัวใจ กล่องแมว แสงฟุ้ง) ยังวาดสดทุกเฟรมเต็ม 60 ข้างบนเหมือนเดิม
   * ของในฉากหลังเคลื่อนไม่ถึงพิกเซลต่อเฟรม ตาแยก 30 กับ 60 ไม่ออก
   * ภาพสำรองใช้ความละเอียดเท่าผ้าใบจริงพอดี (คัดลอกทั้ง transform) จึงคมเท่าวาดตรง
   */
  drawHomeBackdrop(ctx, t) {
    const cw = ctx.canvas.width;
    const ch = ctx.canvas.height;
    let bg = this.homeBg;
    if (!bg) {
      bg = this.homeBg = document.createElement('canvas');
      bg.c = bg.getContext('2d');
      bg.at = -Infinity;
    }
    if (bg.width !== cw || bg.height !== ch) {
      bg.width = cw;
      bg.height = ch;
      bg.at = -Infinity;
    }
    // t ย้อนกลับ (กลับเข้าหน้าแรกใหม่ homeTick เริ่มนับใหม่) = วาดใหม่ทันที
    // ── สองชั้น: ส่วนไกล (ฟ้า เมฆ ปราสาท เนิน) อัปเดต ~4 ครั้ง/วิ · ส่วนใกล้ ~30 ครั้ง/วิ ──
    // ส่วนไกลคือก้อนที่แพงที่สุดของฉาก (ไล่สีฟ้า เมฆ ปราสาท หมอกระยะ แสงแดด) แต่ขยับช้ามาก
    // (เมฆลอยไม่ถึง 1 จุดต่อการอัปเดต) — วาดทุกรอบเท่ากับทำงานซ้ำโดยตาไม่เห็นต่าง
    let far = this.homeFar;
    if (!far) {
      far = this.homeFar = document.createElement('canvas');
      far.c = far.getContext('2d');
      far.at = -Infinity;
    }
    if (far.width !== cw || far.height !== ch) { far.width = cw; far.height = ch; far.at = -Infinity; }
    const fx = gfxLevel() === 'high';
    if (far.fx !== fx) { far.fx = fx; far.at = -Infinity; }
    if (t - far.at >= HOME_FAR_STEP || t < far.at) {
      far.at = t;
      far.c.setTransform(ctx.getTransform());
      drawHomeScene(far.c, t, { fx, part: 'far', extTop: ctx.canvas.homeExtTop || 0, extBottom: ctx.canvas.homeExtBottom || 0 });
    }
    if (t - bg.at >= HOME_BG_STEP || t < bg.at) {
      bg.at = t;
      bg.c.setTransform(1, 0, 0, 1, 0, 0);
      bg.c.drawImage(far, 0, 0);
      bg.c.setTransform(ctx.getTransform());
      // กราฟิกระดับสูง = ฉากเต็มแสง (แดด ลำแสง โคม ละออง ดู kingdom/glow.js)
      drawHomeScene(bg.c, t, { fx, part: 'near', extTop: ctx.canvas.homeExtTop || 0, extBottom: ctx.canvas.homeExtBottom || 0 });
      dimForUiCached(bg.c, 0.45, ctx.canvas.homeExtBottom || 0);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.restore();
  }

  drawHome(ctx) {
    const t = this.homeTick;
    // ตรงกลางเป๊ะ ๆ เพราะฉากหลังมีเก้าอี้อยู่กลางภาพ และน้องต้องยืนอยู่บนเบาะพอดี
    // (เคยเยื้องซ้ายไป 0.47 เพื่อถ่วงกับปุ่มเล่นมุมขวาล่าง แต่การยืนตรงกับเก้าอี้สำคัญกว่า)
    // ถ้าเปลี่ยนฉากหลังใหม่ ต้องปรับ $FOCUS ใน tools/render-bg.ps1 ให้เบาะมาอยู่ที่ GROUND_Y ด้วย
    const x = VIEW.W * 0.5;

    // ── ฉากหลังวาดด้วยโค้ด ไม่ใช่ไฟล์ภาพแล้ว ──
    // ของเดิมเป็น home-bg.jpg (576 KB) แปะเป็น background ของ .stage แล้วตรงนี้
    // ล้าง canvas ให้โปร่งเพื่อให้ภาพทะลุขึ้นมา ข้อเสียคือมันเป็นภาพนิ่งใบเดียว
    // ขยับไม่ได้ เปลี่ยนธีมไม่ได้ และชิ้นส่วนในภาพเอาไปใช้ในด่านไม่ได้เลย
    //
    // ตอนนี้วาดเองทั้งฉาก ใช้พิกัดชุดเดียวกับตัวเกม (960x420 พื้นอยู่ที่ GROUND_Y)
    // น้องจึงยืนบนพื้นของฉากพอดีโดยไม่ต้องจูนตำแหน่งใหม่
    this.drawHomeBackdrop(ctx, t);

    // สปอตไลต์นุ่ม ๆ ดันตัวละครให้เด่นออกจากฉากหลัง
    const glow = ctx.createRadialGradient(x, GROUND_Y - 60, 10, x, GROUND_Y - 60, 175);
    glow.addColorStop(0, 'rgba(255,214,150,.22)');
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, GROUND_Y - 245, 380, 305);

    // ของกินลอยรอบตัว (ปลา 3 + เม็ดอาหาร 2 — ของตั้งแต่ยุคแรก) เอาออกทั้งหมดแล้ว (ผู้ใช้ 1 พ.ย.) ไม่เข้ากับฉากริมแม่น้ำ

    // เงาใต้เท้าหดขยายสวนจังหวะหายใจ ทำให้ตัวละครดูมีน้ำหนัก
    /* น้องยืนบนเบาะพอดีเพราะ drawCatPose วัดจาก "ตำแหน่งเท้า" ไม่ใช่กลางตัว
       ตัวโตขึ้นจึงงอกขึ้นข้างบนอย่างเดียว เท้ายังอยู่ที่ GROUND_Y เท่าเดิม
       ไม่ต้องไปยุ่งกับ $FOCUS ใน tools/render-bg.ps1 */
    const catScale = this.catScaleHome;
    const shadowK = catScale / 2.6;   // เงาต้องโตตามตัว ไม่งั้นน้องจะดูลอยเหนือพื้น

    // กระโดดดีใจตอนได้หัวใจ — ยกทั้งตัวขึ้นจากพื้น ไม่ใช่บิดท่า
    // จึงบวกที่ "ระดับเท้า" ที่ส่งให้ drawCatPose ไม่ใช่ไปยุ่งกับตาราง IDLE_SHAPE
    // ท่าตอบการแตะที่ลอย/เด้ง (นอนลอย ส่งหัวใจ) ยกเท้าขึ้นด้วยทางเดียวกัน เงาจึงหดตามเอง
    const hop = this.homeAnchorsLift();

    // เงาหดลงตอนตัวลอย = สัญญาณเดียวที่บอกความสูงได้ในมุมมองหน้าตรง
    // ถ้าเงาคงเดิม การกระโดดจะอ่านเป็น "ตัวยืดขึ้น" แทนที่จะเป็น "ตัวลอยขึ้น"
    const hopK = 1 - Math.min(0.42, hop / 40);
    // ชั้นแสงเปิด + เงาทอดแบบใหม่เปิด = ไม่วาดวงรีเดิม (ห้ามมีสองเงาซ้อน — เหมือนในเมือง)
    const homeLit = HOME_SCENE === 'riverside' && lightFxOn();
    if (!(homeLit && castOn())) {
      drawContactShadow(ctx, x, GROUND_Y + 5, (44 - Math.sin(t * 0.045) * 2.5) * shadowK * hopK,
                        8.5 * shadowK * hopK, 0.3 * hopK);
    }

    // กราฟิกระดับสูง: วาดตัวน้องลงชั้นแยกก่อนแล้วแปะ — ชั้นนี้ใช้เป็นแม่แบบรับแสงตะเกียงตอนท้าย
    // (source-over ผ่านชั้นแยกให้ภาพเท่าวาดตรงทุกพิกเซล)
    // แสงฟุ้ง (bloom) ลงก่อนวาดน้อง — bloom บวกสีฉากหลังที่เบลอแล้ว (ชมพู/เหลือง) ทับทั้งจอ
    // ถ้าลงหลังน้อง ตัวน้องจะติดโทนเหลืองซีดทั้งตัว ไม่ใช่สีจริงของแบบ (ผู้ใช้เห็นบนหน้าแรก)
    postProcess(ctx, { edges: false });
    // ชั้นแสงใหม่เปิด = แสงขอบ/เงาจากโคม-แดด-จันทร์ทำหน้าที่แทนแสงตะเกียงเดิม (ไม่ซ้อนสองระบบ)
    const lit = !homeLit && gfxLevel() === 'high' ? this.homeLitLayer(ctx, x) : null;
    // น้องแบบใหม่ (ทดลอง เฉพาะหน้าแรก) — ปิดได้ที่ CAT2.home ใน render/cat2.js
    const feet = GROUND_Y - hop;
    const body = (g) => {
      if (CAT2.home) withHomeCoat(() => this.drawHomeCat(g, x, feet, catScale, MOJI_STYLE.home ? mojiSkin(getSkin()) : getSkin(), t, this.idlePose));   // หน้าแรก: น้องส้มสไตล์โมจิ (ลองในเกม)
      else drawCatPose(g, x, feet, catScale, getSkin(), t, this.idlePose);
    };
    if (homeLit) {
      // ตัวน้องหน้าแรกโตกว่าในเมือง (SC ≈ 1.41) ราว catScale/1.41 เท่า — เส้นแสง/ความเบลอโตตาม (unit)
      const u = catScale / 1.41;
      const box = { x0: x - 95 * catScale, x1: x + 95 * catScale, y0: feet - 140 * catScale, y1: GROUND_Y + 16 * catScale };
      drawWithRim(ctx, box, body, { x, y: feet - 30 * catScale, neck: feet - 25 * catScale, floor: GROUND_Y, feet, unit: u },
        { camX: 0, camY: 0, vw: VIEW.W, H: VIEW.H, lights: riversideLights(), env: { S: homeSky(), pt: riversideSunPoint() } });
    } else body(lit || ctx);
    if (lit) blitLayer(ctx, lit.canvas, 'source-over', this.homeLitRect);
    if (this.homeProp) drawManeeProp(ctx, this.homeProp.act, this.homeProp.t, x, GROUND_Y, catScale, this.homeProp.a);   // ผีเสื้อของแมวขาว
    this.drawHomeFx(ctx);
    this.drawLove(ctx);
    // กล่องแมว (ทางเข้าบ้านลูกเหมียว) วาดหลังแสงฟุ้ง — ไม่งั้นแสงฟุ้งทำให้กล่องซีดจนเกือบขาว
    // homeBoxPop เด้งตอนถูกแตะ ไล่ลงเองทีละเฟรม
    if (this.homeBoxPop > 0) this.homeBoxPop = Math.max(0, this.homeBoxPop - 0.04);
    const box = (c) => {
      c.save();
      c.translate(HOME_BOX.x, HOME_BOX.y);
      c.scale(HOME_BOX.s, HOME_BOX.s);
      drawHomeBox(c, 0, 0, t, this.homeBoxPop || 0);
      c.restore();
    };
    if (HOME_BOX.onFloor) box(ctx);   // กล่องย้ายไปเป็นปุ่มข้างปุ่มแผนที่แล้ว (ผู้ใช้ 14 พ.ย. 2026) — ไม่วาดบนพื้นหน้าแรก
    // แสงตะเกียงตกบนตัวน้องกับกล่อง — เฉพาะบนเนื้อของ ไม่ฟุ้งทั้งบริเวณ (ดู lanternLightMask)
    if (lit) {
      if (HOME_BOX.onFloor) box(lit);
      // ระบายแสงเฉพาะบริเวณตัวน้อง+กล่อง (clip) — source-in ทั้งผืนแพงเท่าวาดทั้งจอ
      const w = this.homeLitWorld;
      lit.save();
      lit.beginPath();
      lit.rect(w.x, w.y, w.w, w.h);
      lit.clip();
      if (HOME_SCENE === 'riverside') riversideLightMask(lit, t);
      else lanternLightMask(lit, 0, t);
      lit.restore();
      blitLayer(ctx, lit.canvas, 'lighter', this.homeLitRect);
    }
    // ชั้นแสงทับทั้งจอ (โทนเวลา แดด/จันทร์ ลำแสง โคม วงแสงลอย ขอบจอ) — ระดับตามตั้งค่า "แสงและเงา"
    if (homeLit) {
      drawLightFx(ctx, {
        camX: 0, camY: 0, vw: VIEW.W, H: VIEW.H, t, lights: riversideLights(),
        env: { S: homeSky(), pt: riversideSunPoint() },
        extTop: ctx.canvas.homeExtTop || 0, extBottom: ctx.canvas.homeExtBottom || 0,
      });
    }
  }

  /**
   * น้องแบบใหม่บนหน้าแรก — เครื่องอ่อน (catStride = 2) วาดเฟรมเว้นเฟรมลงชั้นแยก เฟรมที่ข้ามแปะภาพเดิม ณ ตำแหน่งปัจจุบัน
   * (เหมือนตอนวิ่ง — ดู drawRunCat) · เครื่องแรงวาดตรงทุกเฟรมเหมือนเดิม ไม่มีชั้นเพิ่ม
   * target = ผ้าใบที่ตัวน้องลง (จอ หรือชั้นแสงตะเกียง) — ขนาด/transform เดียวกับจอ
   */
  drawHomeCat(target, x, feet, scale, skin, t, pose) {
    primeMojiOutfit(skin, target, CAT_LOOK * RUN_K);   // ชุดที่มีท่าวิ่งใหม่: เตรียมภาพตั้งแต่หน้าแรก เริ่มวิ่งจะได้ไม่สะดุด
    if (catStride() < 2) {
      this.homeCatCache = null;
      drawCat2(target, x, feet, scale, skin, t, pose);
      return;
    }
    let c = this.homeCatC;
    if (!c) c = this.homeCatC = document.createElement('canvas').getContext('2d');
    const cv = c.canvas, W = target.canvas.width, H = target.canvas.height;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const m = target.getTransform();
    // กรอบรอบตัว (หน่วยฉาก ±200 ต่อสเกล 2.86): วัดแล้วของที่ไกลสุดคือออร่า/หิมะชุดองค์หญิงหิมะ ±164 · สูงเต็มจอ (ท่าลอย/ยกตัวสูง)
    const x0 = Math.max(0, Math.floor(m.a * (x - 200 * scale / 2.86) + m.e));
    const x1 = Math.min(W, Math.ceil(m.a * (x + 200 * scale / 2.86) + m.e));
    if (x1 <= x0) return;
    const rect = { x: x0, y: 0, w: x1 - x0, h: H };
    const at = m.transformPoint(new DOMPoint(x, feet));
    const key = [skin.id, skin.outfit?.id, skin.palette, scale, m.a, m.b, m.c, m.d, m.e, W, H].join('|');
    const C = this.homeCatCache;
    const frame = (this.homeCatFrame = (this.homeCatFrame || 0) + 1);
    if (C && C.skin === skin && C.key === key && frame - C.frame < 2) {
      blitLayerAt(target, cv, 'source-over', C.rect, 0, Math.round(at.y - C.ay));
      return;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(rect.x, rect.y, rect.w, rect.h);
    c.setTransform(m);
    drawCat2(c, x, feet, scale, skin, t, pose);
    blitLayer(target, cv, 'source-over', rect);
    this.homeCatCache = { skin, key, frame, rect, ay: at.y };
  }

  /** ผ้าใบชั้นแยกขนาดเท่าจอ ล้างแล้ว พร้อม transform เดียวกับ ctx (ใช้ซ้ำทุกเฟรม) */
  homeLitLayer(ctx, catX) {
    let c = this.homeLit;
    if (!c) c = this.homeLit = document.createElement('canvas').getContext('2d');
    const cv = c.canvas;
    if (cv.width !== ctx.canvas.width || cv.height !== ctx.canvas.height) {
      cv.width = ctx.canvas.width;
      cv.height = ctx.canvas.height;
    }
    // ── ทำงานเฉพาะบริเวณที่มีตัวน้องกับกล่องแมว ── (หน่วยฉาก → พิกเซลจริงตาม transform ของจอ)
    // ข้างละ 200 ต่อสเกล 2.86 = กว้างพอของที่ไกลสุดของชุด (วัดแล้ว: ออร่า/หิมะองค์หญิงหิมะ ±164)
    // เดิม ±120 — ออร่าองค์หญิงหิมะถูกตัดเป็นเส้นตรงแนวตั้งข้างซ้ายตัวน้องบนหน้าแรก (เฉพาะความสวยสูงที่มีชั้นนี้)
    const reach = 200 * this.catScaleHome / 2.86;
    const x0 = Math.min(catX - reach, HOME_BOX.x - 100);
    const x1 = Math.max(catX + reach, HOME_BOX.x + 100);
    // ขอบบนต้องเป็นยอดจอ: บนมือถือน้องตัวโตกว่า (สเกล 3) และท่าลอย/กระโดดยกตัวสูงขึ้นอีก
    // เคยตั้ง 110 ไว้ หัวน้องตอนลอยเลยโดนตัดแหว่งเป็นเส้นตรงเหมือนมีกรอบล่องหน
    const y0 = -(ctx.canvas.homeExtTop || 0);   // ฟ้าที่ต่อขึ้นไปบน iPad ก็นับด้วย
    const yEnd = VIEW.H + (ctx.canvas.homeExtBottom || 0);
    this.homeLitWorld = { x: x0, y: y0, w: x1 - x0, h: yEnd - y0 };
    const m = ctx.getTransform();
    const rx = Math.max(0, Math.floor(m.a * x0 + m.e));
    const ry = Math.max(0, Math.floor(m.d * y0 + m.f));
    this.homeLitRect = {
      x: rx, y: ry,
      w: Math.min(cv.width - rx, Math.ceil(m.a * (x1 - x0)) + 2),
      h: Math.min(cv.height - ry, Math.ceil(m.d * (yEnd - y0)) + 2),
    };
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    const r = this.homeLitRect;
    c.clearRect(r.x, r.y, r.w, r.h);
    c.setTransform(m);
    return c;
  }
}
