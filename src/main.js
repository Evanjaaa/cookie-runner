// src/main.js
import './style.css';
import { EMBED, TRIAL, tellTown } from './embed.js';   // เปิดซ้อนในหน้าเมือง (ตู้กาช่าในลานเครื่องเล่น)
import { RANKS, TRAITS, CARE_GROUPS, traitEffect, traitImg, traitByName } from './rank.js';
import { traitOf, traitsOf, RANK_BADGE, openTraitPop as openTraitPopAt, closeTraitPop, buildBlessCards, openRankTable as openRankTableAt, closeRankTable } from './bless-page.js';
import './event-banner.css';
import './profile-letter.css';
import { setupLetter } from './profile-letter.js';   // หน้าโปรไฟล์แบบจดหมาย (หน้าตา) — ข้อมูล/ปุ่มอยู่ในไฟล์นี้
import { emoteList, emoteShapeAt, emoteLift } from './town/emotes.js';   // ท่าทางชุดเดียวกับในเมือง → ท่าโชว์ในโปรไฟล์
import { VIEW, SCORING, BODY, LIVES } from './config.js';
import { Game, STATE, LOVE_BTN, CAT_TAP, HOME_BOX, HOME_BOX_SPOTS } from './game.js';
import { setupInput } from './input.js';
import { unlockAudio, getMix, setMix, gameMuted, sfx, killSfx, fadeSfx, setSfxBoost, audioLive, audioCtx, setTownAudio } from './audio.js';
import { startMusic, stopMusic, holdMusic, releaseMusic, primeMusicFile, SONG_LISTS, songIndex, setSong, musicIsWanted, preloadTrack } from './music.js';
import { PANEL_SONG, HOME as HOME_SONG, KEEP as KEEP_SONG } from './page-songs.js';
import { SKINS, getSkin, setSkin, skinById, catSkin, catSkinId, recheckSkin } from './skins.js';
import {
  allCats, breedOf, BREEDS, levelOf, nameOf, sizeOf, catById, daysToGrow, heartsOf, moodOfStars,
  homePublic, bossBlocked, reloadCats, ROOM_SLOTS, settleCatsFor, grownCats, roomCats,
} from './cats.js';
import {
  CUSTOM_ID, REGIONS, SWATCHES, BLANK, palette, paint, setPalette,
  pickSkin, regionAt, toSkin,
  stroke as strokeLayer, erase as eraseLayer, clearLayers, saveLayers,
  snapshotLayers, restoreLayers, LAYER,
} from './paint.js';
import { STAGES, getStage, setStage, journeyOf, stageById } from './stages.js';
import { currentWeek, WEEKLY, weeklyProgress, weeksSoFar, weekCleared } from './weekly-boss.js';
import { loadWeekly, saveWeekly, clearWeekly, getFishSkin } from './weekly-save.js';
import { drawHopeStar } from './render/hope-star.js';
// บอส/ลูกสมุนตัวจริงจากไฟล์นักออกแบบ (หน้าเลือกโหมด + หน้า Weekly Boss · ผู้ใช้ 26 พ.ย.)
import { drawBananaBoss, loadBananaBoss } from './render/bosses/banana.js';
import { drawBanana, loadBanana } from './render/minions/banana.js';
import { loadVale } from './render/banana-vale.js';
import { loadJungle } from './render/jungle-art.js';
import { loadRiver } from './render/river-art.js';
import { loadValley } from './render/valley-art.js';
import { loadThrone } from './render/throne-art.js';
import { TRYING, TRY_BOSS, tryDraft } from './weekly-map.js';
import { ON_TEST_SITE } from './test-site.js';
import {
  RARITY, OUTFITS, outfitById, setOutfit, ownedCount, isOwned, OUTFIT_COST,
  ownedOrder as outfitOrder,
} from './outfits.js';
import {
  getGold, addGold, pull, MULTI_PULLS, DUPE_REFUND, MACHINES, MACHINE_ODDS, TOKEN_NEED, machineById, machinePool,
  tokenCount, ticketCount, payment, exchangeState, exchangeTokens, RAINBOW, addTickets, tokenRewards, rewardState, exchangeReward, rewardOwned, BG_NAME,
} from './gacha.js';
import { AVATARS, avatarById, avatarRid, loadAvatar, drawAvatarImg } from './avatars.js';
import { loadBest, loadPref, savePref, KEYS } from './storage.js';
import { drawItemIcon } from './render/items.js';
import { EXCHANGE, SHOP_ITEMS, SHOP_LIVE, shopToday, addTodayTreats, treatsToGold, exchangeTreats, growSale } from './shop.js';
import { SOAPS, pieces, usesText } from './soaps.js';
import { initWallet, wallet, catalogItem, order, ownedQty, DELIVERY_FEE, growBuyable, gemCost, GEM_RATE } from './town/wallet.js';
import { addParcel, orderBlock, shipping, atDoor, reloadParcels, SHIP_MS, MAX_PARCELS } from './town/delivery.js';
import { now as clockNow } from './clock.js';
import { hasFace, saveFace, clearFace, setDraft, FACE_SIZE } from './face.js';
import { levelFromXp, loadXp, awardRun, LEVEL_CAP } from './progress.js';
import {
  FIRST_REWARD_LEVEL, rewardFor, isClaimed, canClaim, claim as claimLevel,
  claimableCount as lvClaimableCount, claimAll as claimAllLevels,
} from './level-rewards.js';
import { createLevelRoad } from './level-road/road.js';
import { CYCLE, rewardOfDay, dayState, claimToday as claimDaily } from './daily.js';
import { STAR_URL, STICKER_URL, STAMP_URL, BALLOONS_SVG, NUM_DEFS, numSvg, PAPER_TILE_URL, RAINBOW_URL, CLOUDS_URL } from './daily-art.js';
import { drawChibi } from './render/chibi.js';
import { getLang, setLang, applyLang, watchLang, onLang, t as tr } from './i18n.js';
import { setSexText } from './utils.js';
import {
  quality, onQuality, LEVEL_IDS, FPS_OPTS, sceneCfg, setSceneCfg, sameAll, setSameAll,
  setScene, framePacer, measureDisplayHz, maxDisplayHz, onDisplayHz, catStride,
} from './graphics.js';
import {
  getGems, addGems, ownsTreasure, treasureLevel, ownedCount as treasureCount,
  pullTreasure, upgradeTreasure, getEquipped, isEquipped, toggleEquip,
  ownedOrder as treasureOrder,
} from './vault.js';
import {
  TREASURES, treasureById, T_RARITY, UPGRADE, GACHA as T_GACHA, SLOTS,
  effectText, triggerText,
} from './treasures.js';
// นำเข้าแบบธรรมดาได้ ไม่ลาก SDK ของ Supabase ตามมา — cloud.js เองก็ import
// ตัว SDK แบบไดนามิกอยู่ข้างใน มันจึงถูกแยกเป็นไฟล์ต่างหากไม่ว่าใครจะเรียกยังไง
import {
  cloudReady, userId, currentAccount, pushName, fetchLeaderboard,
  sendLoginCode, verifyLoginCode, sendLinkCode, verifyLinkCode, signOut,
  fetchMyFriendCode, claimName, nameAvailable,
  friendStatus, sendFriendRequest, respondFriendRequest, cancelFriendRequest, removeFriend,
  fetchFriends, fetchFriendRequests, countFriendRequests, searchPlayers, fetchGachaPromos, fetchEventArts, fetchEventBanners, fetchEventPages,
} from './net/cloud.js';
import { cropRect, cropStyle } from './crop.js';
import { paintOutfitArt, syncOutfitCards } from './outfit-cards.js';
import { SKIN_SHOW, SKIN_SHOW_DEFAULT, SKIN_KEY_LABEL, skinKeyIcon } from './skin-show.js';
import { syncNews, newsUnread, markNewsSeen, renderNews } from './news.js';
import { setupReport } from './report.js';
import { drawCatPose, drawCatFace, drawObstacles, drawFish, drawHeart } from './render/entities.js';
import { CAT2, CAT2_BREEDS, drawCat2, useCat2, drawCatAuto, drawCatFaceAuto, cat2Intro, cat2Act, cat2Backdrop, MOJI_STYLE, mojiSkin } from './render/cat2.js';
// หน้าประจำตัวน้อง (ผู้ใช้ 24 พ.ย. — ฝั่งน้องแมว): โหลดหน้าที่ผู้เล่นแต่งไว้ตั้งแต่เปิดเกม + ตัวแต่งหน้าในหน้ารายละเอียดน้อง
import { canEditFace, openFaceEditor, closeFaceEditor, faceEditorOpen, faceZoom as cfZoom } from './cat-face.js';
/** คลังน้องแมว: แมวส้มตัวหลักใช้แบบใหม่ (cat2) ตัวอื่นใช้ตัววาดเดิม */
function drawStashCat(c, x, feetY, scale, s, t, opts = {}) {
  // เงาน้องที่ยังไม่เคยพบ — วาดทรงจริงแล้วระบายเป็นเงา
  if (s.shade) return drawShaded(c, (g) => drawStashCat(g, x, feetY, scale, { ...s, id: 'orange', shade: false }, t, opts));
  const { head = false, logical = 190 } = opts;
  // ลูกแมวสายพันธุ์ลายเส้นใหม่ (ผู้ใช้ 30 พ.ย. 2026 หน้าลูกแมว): ตัววาดใหม่สัดส่วนลูกแมว (cat2 KIT จาก s.age) แทนตัววาดเดิม
  const kitNew = CAT2.stash && s.age && !s.chibi && CAT2_BREEDS.some((b) => b.id === s.palette);
  if (kitNew || (CAT2.stash && useCat2(s))) {
    if (MOJI_STYLE.ui) s = mojiSkin(s);   // น้องส้มสไตล์โมจิ (การ์ด/คลัง)
    // การ์ดเล็ก: โชว์แค่หัวน้องเต็มกรอบ (หู-หนวดพอดีกรอบ) ตัวล้นลงไปใต้กรอบ
    if (head) return drawCat2(c, logical / 2, logical * 1.42, logical / 50, s, t, s.chibi ? { headOnly: true } : null);   // จิบิ: ตัวเล็ก — การ์ดใช้ขนาดหัวเต็มกรอบ
    // กรอบใหญ่: แบบใหม่หัวโต-หูสูงกว่าตัวเดิม ย่อลงให้หูไม่ชนขอบบน
    return drawCat2(c, x, feetY, scale * 0.86, s, t, null);
  }
  drawCatPose(c, x, feetY, scale, s, t);
}
import { drawGround, drawStageBackdrop, GROUND_ART } from './render/background.js';
import { drawPlats } from './render/platforms.js';
import { drawShaded } from './render/shade.js';
import { lobbyIconImage } from './render/lobby-icons.js';
import { initFitLabels } from './fit-labels.js';   // ชื่อปุ่มเมนูย่อเองให้พอดีกรอบ
import { dockArtURL } from './render/dock-art.js';
import { EV_BANNER_INNER, paintBannerCat, fillBanner } from './render/event-banner.js';
import { makeDreamBg } from './render/dreambg.js';
import { makeSoftBg } from './render/softbg.js';
import { makeCreativeBg } from './render/creativebg.js';
import { makeCelebrateBg } from './render/celebratebg.js';
import { attachSubBg } from './render/subbg.js';
import { PROP_LIST } from './obstacles.js';
import { drawChest, CHEST } from './render/chest.js';
import {
  loadInbox, mailById, badgeCount, markRead, claimMail, claimAll, clearReadMail, syncMail,
} from './mail.js';
import { recordRun, recordPulls, recordUpgrade, loadStats } from './stats.js';
import { loadStatus, saveStatus, cleanStatus, statusChars, limitStatusTyping, STATUS_MAX, STATUS_LINES } from './profile.js';
import {
  startPresence, publishProfile, onlineInfo, normalizeCode, reasonText, FRIEND_CODE_LEN,
} from './friends.js';
import { lobbyReady, lobbyCount, roomInfo, newRoomCode } from './castle-lobby.js';
import { lightFxLevel, setLightFxLevel } from './town/light-fx.js';
import { albumBookSvg, HUD_ICONS } from './town/hud-icons.js';
import { rimOn, setRimOn, castOn, setCastOn } from './town/rim-light.js';
import { homeTimeMode, setHomeTimeMode } from './home-time.js';
import { QUEST_EVENTS, applyEventPages, questList, questState, claimQuest, claimableCount, seasonText, daysLeft, msLeft, bonusState, claimBonus } from './quests.js';
import { canPet, markPetted, rollPetGift, petLeftMs, petLeftText } from './pet.js';
import { setupTalentUI } from './talent-ui.js';
import { TALENTS, isUnlocked as talentUnlocked } from './talents.js';
import { SKILLS, isSkillUnlocked, getEquippedSkill } from './skills.js';
import { registerFresh, isFresh, hasFresh, markSeen, onFresh, setDot } from './fresh.js';
import { setupSkillUI } from './skill-ui.js';
import { HOME_MOVES } from './home-moves.js';
import { drawOdScene, odGeo, odGeoCover, odIntroAt, odVideoPick, odVideoSrc, odVideoCast, OD_CASTS, odShopCast, OD_VIDEOS } from './od-stage.js';
import { GUMBALL, createGumball, drawGumballFrame } from './render/gumball.js';
import {
  playIntroVideo, preloadIntroVideo, introVideoOpen, introVideoEnabled, setIntroVideoEnabled, introCovering,
  introSoundEnabled, setIntroSoundEnabled,
} from './intro-video.js';   // หน้าพรสวรรค์ (ข้อมูลใน talents.js ผลตอนวิ่งใน talent-run.js)
import { setupDebug, TESTER_CODES } from './debug.js';   // แผงปุ่มทดสอบชั่วคราว ลบได้ทั้งบรรทัด
import { setupCatRoomUI } from './catroom-ui.js';
import { setupCatCardsUI } from './catcards-ui.js';
import { syncServerClock } from './net/cloud.js';
import { initJelly } from './jelly-btn.js';   // ปุ่มเยลลี่เด้งดึ๋ง (.jelly ใน style.css)
import { initHomeMenu } from './home-menu.js';   // ปุ่มสามขีดแถบบน → หน้ารวมทุกปุ่ม (ผู้ใช้ 7 ธ.ค. 2026)
import { initWarp } from './warp.js';   // ปุ่มดาวสายรุ้ง "ไปที่อื่นกัน" แถวล่าง → หน้าวาร์ป (ผู้ใช้ 7 ธ.ค. 2026)
import { ZONES, WORLD_EXT, HOME_X, fitWorld, clampCam, zoneAt, drawWorldStatic, drawWorldLive, drawWildScene } from './render/world-map.js';   // แผนที่โลกเหมียว

// หน้าจอระบบน้องแมว (บ้านน้อง หน้าพบน้อง เรื่องราว เคล็ดลับน้องส้ม) — สร้างทีหลังใน setupCatRoomUI
// ประกาศไว้บนสุดเพราะ refreshHome() ถูกเรียกตั้งแต่ก่อนถึงบรรทัดที่สร้าง
let catRoomUI = null;

const { W, H } = VIEW;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

/**
 * ตั้งความละเอียดจริงของ canvas ให้เท่ากับจำนวนพิกเซลที่จอมีให้ตรงนั้น
 *
 * เดิมคูณด้วย DPR อย่างเดียว ซึ่งพลาดตอนกรอบเกมถูกขยายให้ใหญ่กว่า 960 จริง ๆ
 * เช่นจอ 1080p (DPR 1) ที่กรอบกว้าง 1560px — คูณ DPR ได้บัฟเฟอร์แค่ 960
 * แล้วโดนยืดขึ้นมา 1.6 เท่า = ภาพแตกทั้งที่จอไม่ได้ความละเอียดสูงด้วยซ้ำ
 *
 * คิดจากความกว้างที่โชว์จริงคูณ DPR แทน จึงพอดีกับจอเสมอไม่ว่ากรอบจะใหญ่แค่ไหน
 * เพดาน 2 เท่ายังอยู่ เพราะเอฟเฟกต์แสงฟุ้งทำงานกับทั้งเฟรมทุกเฟรม
 * ปล่อยให้โตเกินนั้นเฟรมจะตกบนเครื่องที่ไม่แรง
 */
/**
 * ── หน้าแรกบนจอสัดส่วนเตี้ย (iPad ทุกขนาด) ──
 * ผ้าใบกินเต็มเวที แล้วมองฉากแบบ "ถอยกล้องนิด": ตัดซ้าย-ขวาออกไม่เกิน HOME_KEEP ของความกว้างฉาก
 * ส่วนสูงที่เกินมาต่อเป็นฟ้าเหนือขอบบน (drawKingdom extTop) — ไม่มีแถบว่าง ไม่ตัดฉากทิ้งมาก
 * คืน null = ใช้ผ้าใบ 960:420 แบบเดิม (มือถือ คอม และตอนวิ่ง)
 */
const HOME_KEEP = 0.84;   // เห็นอย่างน้อย 84% ของความกว้างฉาก (ตัดข้างละไม่เกิน 8%)
const HOME_CAT_MID = 222; // ความสูงกลางตัวน้องในพิกัดฉาก (เท้าที่ GROUND_Y 320 ตัวสูงราว 200 ที่สเกลมือถือ)
// คอมเต็มจอแล้ว (ผู้ใช้ 7 พ.ย. 2026) — ไม่ผูกกับจอสัมผัส ใช้กับทุกเครื่อง (ตรงกับบล็อก "คอมก็เต็มจอ" ท้าย style.css)
const COVER_MQ = matchMedia('(max-aspect-ratio: 21/10)');
/** ฉากอื่นนอกจากหน้าแรกต่อบน-ล่างเฉพาะจอสูงแบบ iPad (ตรงกับ style.css) */
const COVER_ALL_MQ = matchMedia('(max-aspect-ratio: 21/10) and (min-height: 600px)');
function homeCoverView() {
  const stage = canvas.parentElement;
  if (!stage || !COVER_MQ.matches) return null;
  const r = stage.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const a = r.width / r.height;
  if (a >= W / H - 0.01) return null;
  // ฉากอื่นนอกจากหน้าแรก (วิ่ง โบนัส ห้องก่อนวิ่ง บ้านลูกเหมียว): เห็นเต็มความกว้าง 960 เท่าเดิม
  // ส่วนสูงที่เกินต่อเป็นฉากบน-ล่างครึ่ง ๆ (render/cover-ext.js) — การเล่นเหมือนเดิมทุกอย่าง ไม่มีแถบม่วง
  // .home-bg = ฉากหน้าแรกอยู่ข้างหลัง (หน้าแรกเอง หรือหน้าต่างย่อยที่เปิดทับหน้าแรก) — มุมมองเต็มจอแบบเดียวกัน
  // ผู้ใช้ 2 พ.ย.: เปิดหน้าต่างย่อย (เช็คอิน ร้าน ฯลฯ) บน iPad แล้วฉากข้างหลังหดเหลือ 960×420 มีแถบดำบน-ล่าง
  if (!stage.classList.contains('home-cover') && !stage.classList.contains('home-bg')) {
    if (!COVER_ALL_MQ.matches) return null;
    const vh = W / a, extra = Math.max(0, vh - H), extTop = extra * 0.5;
    return { vw: W, vh, ox: 0, extTop, extBottom: extra - extTop, cssW: r.width, home: false };
  }
  const vw = Math.min(W, Math.max(H * a, W * HOME_KEEP));
  const vh = vw / a;
  // น้องอยู่กลางจอ: กึ่งกลางจอตรงกับกลางตัวน้อง (HOME_CAT_MID) — ส่วนสูงที่เกินแบ่งเป็นฟ้าบน + พื้นล่าง
  const extra = Math.max(0, vh - H);
  const extTop = Math.min(extra, Math.max(0, vh / 2 - HOME_CAT_MID));
  return { vw, vh, ox: (W - vw) / 2, extTop, extBottom: extra - extTop, cssW: r.width, home: true };
}
function fitDPR() {
  const dpr = window.devicePixelRatio || 1;
  const hv = homeCoverView();
  canvas.homeExtTop = hv?.home ? hv.extTop : 0;   // ฉากหน้าแรกอ่านค่านี้ไปต่อฟ้า/พื้น (game.drawHomeBackdrop)
  canvas.homeExtBottom = hv?.home ? hv.extBottom : 0;
  // ฉากอื่นอ่านค่านี้ (render/cover-ext.js) · catroom-ui ใช้แปลงจุดแตะเป็นพิกัดฉาก
  canvas.cover = hv ? { extTop: hv.extTop, extBottom: hv.extBottom, vw: hv.vw, vh: hv.vh, ox: hv.ox, home: hv.home } : null;
  if (hv) {
    const d = Math.min(quality().scale, Math.max(1, (hv.cssW / hv.vw) * dpr));
    const tf = [d, 0, 0, d, -d * hv.ox, d * hv.extTop];
    const nw = Math.round(hv.vw * d), nh = Math.round(hv.vh * d);
    if (canvas.width !== nw || canvas.height !== nh) resizeKeep(nw, nh);
    ctx.setTransform(...tf);
    return;
  }
  const shown = canvas.clientWidth || W;   // 0 ได้ตอน CSS ยังไม่ทันมา
  // เพดานมาจากระดับกราฟิกที่ผู้เล่นเลือก (ดู src/graphics.js) — ตัวที่กินแรงเครื่องที่สุด
  const scale = Math.min(quality().scale, Math.max(1, (shown * dpr) / W));
  const nw = Math.round(W * scale);
  const nh = Math.round(H * scale);

  // ── ตอนหมุนจอฉากกะพริบ ──
  // ตั้ง canvas.width ทุกครั้ง = ล้างผ้าใบเป็นสีว่างทุกครั้ง แม้ขนาดจะเท่าเดิมก็ตาม
  // และ ResizeObserver ยิงหลังเกมวาดเฟรมไปแล้วแต่ก่อนจอแสดงผล จอจึงได้เฟรมเปล่าไปหนึ่งเฟรม
  // หมุนจอทีเดียวยิงหลายครั้งติดกัน (ขนาดกลางทาง → ขนาดจริง) = กะพริบเป็นชุด
  // แก้สองชั้น: ขนาดเท่าเดิมไม่แตะเลย / ขนาดเปลี่ยนก็ยกภาพเฟรมก่อนมาวางยืดไว้ก่อน
  // เฟรมถัดไปเกมวาดทับด้วยความละเอียดใหม่เองตามปกติ
  if (canvas.width === nw && canvas.height === nh) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    return;
  }
  resizeKeep(nw, nh);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

/**
 * เปลี่ยนขนาดผ้าใบหลักโดยยกภาพเฟรมเดิมมาวางยืดไว้ก่อน (ดูหัวข้อ "ตอนหมุนจอฉากกะพริบ" ข้างบน)
 * ใช้ทั้งจอปกติและจอ iPad (ต่อฉากบน-ล่าง) — เดิมทาง iPad ตั้งขนาดตรง ๆ: ทุกครั้งที่ความละเอียดอัตโนมัติขยับขั้นกลางเกม
 * (ตั้งขนาดหลังวาดเฟรมไปแล้ว) จอว่างเป็นสีม่วงหนึ่งเฟรม = เห็นวูบ
 */
function resizeKeep(nw, nh) {
  let snap = null;
  if (canvas.width && canvas.height) {
    snap = document.createElement('canvas');
    snap.width = canvas.width;
    snap.height = canvas.height;
    snap.getContext('2d').drawImage(canvas, 0, 0);
  }
  canvas.width = nw;
  canvas.height = nh;
  if (snap) ctx.drawImage(snap, 0, 0, nw, nh);
}
fitDPR();

/**
 * ความสูงจอจริง → ตัวแปร CSS --app-h (ใช้แทน 100dvh บนจอสัมผัส ดู style.css)
 *
 * หมุนมือถือเป็นแนวนอนแล้วเวทีไม่เต็มจอ เหลือแถบดำข้างล่าง — Safari บน iPhone
 * อัปเดตค่า dvh ช้า/ไม่อัปเดตหลังหมุนจอ ค่ายังค้างเป็นความสูงของตอนก่อนหมุนจนกว่าจะแตะจอ
 * innerHeight ของหน้าต่างถูกต้องกว่า แต่ก็มาช้าเหมือนกันหลัง orientationchange
 * จึงวัดทันที แล้ววัดซ้ำอีกสามจังหวะสั้น ๆ ให้ทันค่าจริงตอนแถบเบราว์เซอร์ขยับเสร็จ
 */
/**
 * ── เปิดจากไอคอนบนหน้าจอโฮม (iPhone, เต็มจอ) แล้วเวทีเตี้ยกว่าจอ เหลือแถบม่วงเข้มข้างล่าง ──
 * โหมดนี้ iOS รายงาน innerHeight ผิดเป็นช่วง ๆ (หักแถบสถานะ/แถบโฮมออก หรือค้างค่าตอนก่อนหมุน)
 * ทั้งที่แอปกินเต็มจอจริง — ในโหมดนี้จอทั้งจอคือพื้นที่ของเกม จึงใช้ "ด้านสั้นของจอ" ตรง ๆ
 * (เล่นแนวนอนเสมอ ด้านสั้น = ความสูง) ส่วนเปิดในเบราว์เซอร์ปกติยังใช้ innerHeight
 * ซึ่งหักแถบที่อยู่ของเบราว์เซอร์ออกให้ถูกต้อง
 *
 * ── iPad ห้ามใช้ด้านสั้นของจอ (23 ธ.ค. 2026) ──
 * iPad มีแถบเวลา/แบตด้านบนตลอดแม้เปิดจากไอคอน (จอ 810 เห็นหน้าเว็บจริง 778) และเปิดเป็นหน้าต่างย่อขนาดได้
 * ใช้ 810 แล้วหน้าเกมยาวเกินจอ 32px ขอบล่างโดนตัด (แถบปุ่มล่างหน้าแรก ข้อความท้ายร้าน) → แท็บเล็ตเชื่อ innerHeight เสมอ
 */
const standaloneApp = () => navigator.standalone === true
  || window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
function syncAppHeight() {
  let h = window.innerHeight;
  if (standaloneApp() && window.innerWidth > window.innerHeight) {
    const shortSide = Math.min(screen.width, screen.height);
    if (shortSide > h && shortSide < 600) h = shortSide;   // เฉพาะมือถือ
  }
  if (h > 0) document.documentElement.style.setProperty('--app-h', h + 'px');
}
function syncAppHeightSoon() {
  syncAppHeight();
  for (const ms of [80, 250, 600, 1200]) setTimeout(syncAppHeight, ms);
}
syncAppHeightSoon();   // ตอนเปิดแอปก็วัดซ้ำหลายจังหวะ — iOS ส่งขนาดจริงมาช้ากว่าตอนโหลดหน้า
window.addEventListener('resize', syncAppHeight);
window.addEventListener('orientationchange', syncAppHeightSoon);
window.visualViewport?.addEventListener('resize', syncAppHeight);
screen.orientation?.addEventListener?.('change', syncAppHeightSoon);
// กลับมาจากแอปอื่น / สลับแท็บ — ขนาดอาจเปลี่ยนไประหว่างนั้นโดยไม่มี resize
window.addEventListener('pageshow', syncAppHeightSoon);
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncAppHeightSoon(); });
// แตะครั้งแรก = วัดใหม่อีกรอบ (ตัวช่วยสุดท้าย ถ้าเครื่องไม่ยิงเหตุการณ์ไหนเลย)
window.addEventListener('pointerdown', syncAppHeightSoon, { once: true });

// resize อย่างเดียวไม่พอ — กรอบเกมเปลี่ยนขนาดได้จากหลายทางที่ไม่ยิง resize
// เช่นเข้า/ออกเต็มจอ หรือแถบที่อยู่ของเบราว์เซอร์มือถือหด แล้ว dvh ขยับ
new ResizeObserver(fitDPR).observe(canvas);
// เปลี่ยนระดับกราฟิกแล้วต้องตั้งขนาดผ้าใบใหม่ทันที ไม่ต้องรอ resize หรือรีโหลด
onQuality(fitDPR);

const startPanel = document.getElementById('startPanel');
/** เลเวลที่ปลดล็อกโหมดสร้างสรรค์ (ระบายสีน้อง + ใส่รูปหน้าน้อง) */
const CREATE_LEVEL = 20;
const overPanel = document.getElementById('overPanel');
const pausePanel = document.getElementById('pausePanel');
const stagePanel = document.getElementById('stagePanel');
const stageInfoPanel = document.getElementById('stageInfoPanel');
// ── คลังน้อง ──
// ชุดกับสมบัติอยู่ในแผงเดียวกันแล้ว สองชื่อนี้จึงชี้ที่เดียวกันโดยตั้งใจ
//
// หน้ารายละเอียด (odPanel / tDetailPanel) ใช้ตัวแปรพวกนี้เป็น "แผงที่ต้องกลับไป"
// อยู่แล้ว การให้ชี้คลังน้องทั้งคู่จึงทำให้ปุ่มกลับพากลับถูกที่เองโดยไม่ต้องแก้
// เส้นทางไหนเพิ่มเลย และชื่อเดิมยังบอกได้ว่าโค้ดตรงนั้นทำงานกับหมวดไหนอยู่
const stashPanel = document.getElementById('stashPanel');
const outfitPanel = stashPanel;
const gachaPanel = document.getElementById('gachaPanel');
const rankPanel = document.getElementById('rankPanel');
const settingsPanel = document.getElementById('settingsPanel');
// ── พื้นหลังมุมสงบของหน้าตั้งค่า ── ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด ลูปหยุดเองเมื่อแผงปิด
const settingsBg = makeSoftBg(document.getElementById('settingsBg'),
  () => !settingsPanel.classList.contains('hidden'), 'sky', 1);
new MutationObserver(() => settingsBg.kick()).observe(settingsPanel, { attributes: true, attributeFilter: ['class'] });
const introPanel = document.getElementById('introPanel');
const titlePanel = document.getElementById('titlePanel');
const authPanel = document.getElementById('authPanel');
const namePanel = document.getElementById('namePanel');
const mailPanel = document.getElementById('mailPanel');
const pauseBtn = document.getElementById('btnPause');

const game = new Game({ onGameOver: showGameOver, onPitFall: askRevive, onWeeklyEnd: showWeeklyResult });
// ช่องส่องตัวเกมตอนพัฒนา (สคริปต์ทดสอบ) — ไม่มีในเว็บจริง
if (import.meta.env.DEV) window.__game = game;

// ── ตัวเลขไล่ขึ้นในหน้าสรุป ──────────────────────────────────
//
// ตัวเลขที่โผล่มาเป็นค่าสุดท้ายเลยจะถูกอ่านผ่านในเสี้ยววินาทีแล้วจบ
// พอมันไล่ขึ้น ตาจะอยู่กับมันจนสุด — ซึ่งเป็นช่วงเดียวที่หน้าสรุปมีอะไรให้ดู
//
// รุ่นของการนับ (countGen) กันตัวเลขของตาเก่าไล่ค้างมาทับตาใหม่
// เกิดได้จริงตอน ตาย → วิ่งอีกรอบ → ตายอีกเร็ว ๆ ก่อนรอบก่อนจะไล่จบ
//
// ประกาศไว้บนสุดคู่กับ game เพราะ closeAllPanels() แตะตัวแปรนี้ และมันถูกเรียก
// จากหลายที่ตั้งแต่ตอนเปิดเกม ถ้าประกาศไว้ล่างไฟล์จะติด TDZ ตอนบูตทันทีที่มี
// ใครสักคนเรียกมันก่อนบรรทัดประกาศ
let countGen = 0;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ── หน้าแรกกับการเลือกตัวละคร ──────────────────────────────

// ── ปุ่มกากบาท / ปุ่มกลับที่มุมการ์ด: กลางปุ่มตรงกับกลางหัวข้อเสมอ ──
// CSS ตั้งความสูงปุ่มเป็นค่าตายตัว (top: 5% / clamp) แต่หัวข้อแต่ละหน้าสูงไม่เท่ากัน
// (มีแท็บ ป้ายวันที่ ปุ่มรับทั้งหมดอยู่แถวเดียวกัน) ปุ่มจึงเยื้องต่ำกว่าหัวข้อ 4-13px แล้วแต่หน้า
// วัดจากเลย์เอาต์จริงตอนเปิดแผง (offset* ไม่สนแอนิเมชันย่อขยายตอนเปิด) แล้วตั้ง top ให้ตรงกลางหัวข้อ
const CORNER_TITLE = 'h2, .skin-title, .quest-title, .pf-title';
/** ระยะขั้นต่ำจากขอบบนของปุ่มมุม (px) = ค่า --backbtn-y ตอนนี้ (จอสัมผัสห่างขอบกว่าคอม) */
let cornerProbe = null;
function cornerMinTop() {
  if (!cornerProbe) {
    cornerProbe = document.createElement('i');
    cornerProbe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;top:var(--backbtn-y)';
    document.body.appendChild(cornerProbe);
  }
  return Math.max(4, parseFloat(getComputedStyle(cornerProbe).top) || 4);
}
function alignCornerBtns(panel) {
  const pop = panel.querySelector(':scope > .pop');
  if (!pop || !pop.offsetWidth) return;
  const btns = pop.querySelectorAll(':scope > .backbtn, :scope > .xbtn');
  if (!btns.length) return;
  const title = [...pop.querySelectorAll(CORNER_TITLE)].find((t) => t.offsetWidth && t.offsetParent);
  let mid = null;
  if (title) {
    let y = 0, n = title;
    while (n && n !== pop) { y += n.offsetTop; n = n.offsetParent; }
    if (n === pop) {
      // กลางตัวหนังสือ ไม่นับ padding (h2 บางหน้ามี padding-bottom ดันกลางกล่องให้ต่ำกว่าตัวอักษร)
      const cs = getComputedStyle(title);
      const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
      mid = y + pt + (title.offsetHeight - pt - pb) / 2;
    }
  }
  // ห้ามชิดขอบบนเกินระยะขั้นต่ำ --backbtn-y (มือถือ/iPad จอมุมมน — ผู้ใช้ 11 พ.ย. 2026) · วัดจากตัววัดที่วางด้วยตัวแปรเดียวกับ CSS
  const minTop = cornerMinTop();
  for (const b of btns) {
    b.style.top = mid == null || !b.offsetHeight ? '' : `${Math.max(minTop, Math.round(mid - b.offsetHeight / 2))}px`;
  }
}
for (const panel of document.querySelectorAll('#stage .panel')) {
  new MutationObserver(() => {
    if (panel.classList.contains('hidden')) return;
    requestAnimationFrame(() => alignCornerBtns(panel));
    setTimeout(() => alignCornerBtns(panel), 350);   // ฟอนต์/เนื้อหาที่โหลดตามมาเปลี่ยนความสูงหัวข้อ
  }).observe(panel, { attributes: true, attributeFilter: ['class'] });
}
window.addEventListener('resize', () => {
  for (const panel of document.querySelectorAll('#stage .panel:not(.hidden)')) alignCornerBtns(panel);
});

// ── พื้นหลังภาพนิ่งของหน้าย่อยที่ยังไม่มีพื้นหลังของตัวเอง (src/render/subbg.js) ──
// วาดครั้งเดียวตอนเปิดแผง/เปลี่ยนขนาด ไม่มีลูปแอนิเมชัน · [id แผง, ชุดลาย]
for (const [id, theme] of [
  ['authPanel', 'system'], ['namePanel', 'cat'], ['mailPanel', 'mail'], ['stageInfoPanel', 'stage'],
  ['mailReadPanel', 'mail'], ['odPanel', 'outfit'], ['tDetailPanel', 'treasure'], ['upPanel', 'forge'],
  ['loadoutPanel', 'treasure'], ['gListPanel', 'outfit'], ['foundPanel', 'cat'], ['catStoryPanel', 'cat'],
  ['catCardsPanel', 'mail'], ['catSendPanel', 'mail'], ['miniPanel', 'play'], ['mgPickPanel', 'cat'],
  ['tipPanel', 'cat'], ['pausePanel', 'system'], ['reportPanel', 'system'], ['overPanel', 'royal'],
  ['createLockPanel', 'cat'], ['shopPanel', 'cat'], ['roomPanel', 'cat'], ['confirmPanel', 'system'],
  ['weeklyResultPanel', 'stage'],
]) {
  const el = document.getElementById(id);
  if (el) attachSubBg(el, theme, id.length);
}
// ── จัดซ้ำเมื่อความสูงหัวข้อเปลี่ยนเอง ──
// บนมือถือจริงฟอนต์ Mali โหลดช้ากว่า 350ms ได้ หัวข้อวัดตอนยังเป็นฟอนต์สำรอง (สูงไม่เท่ากัน)
// แล้วพอฟอนต์จริงมา ปุ่มก็ค้างที่ตำแหน่งเก่า (เห็นปุ่มต่ำกว่าหัวข้อ เช่นหน้าตีบวก) — ฟังทั้งฟอนต์โหลดเสร็จและขนาดหัวข้อเปลี่ยน
const realignOpen = () => { for (const panel of document.querySelectorAll('#stage .panel:not(.hidden)')) alignCornerBtns(panel); };
document.fonts?.ready.then(realignOpen);
document.fonts?.addEventListener?.('loadingdone', realignOpen);
if (window.ResizeObserver) {
  const ro = new ResizeObserver((entries) => {
    for (const e of entries) {
      const panel = e.target.closest('.panel');
      if (panel && !panel.classList.contains('hidden')) alignCornerBtns(panel);
    }
  });
  for (const t of document.querySelectorAll('#stage .panel > .pop :is(' + CORNER_TITLE + ')')) ro.observe(t);
}

/**
 * ติดคลาส .scrolls ให้ช่องที่เนื้อหาล้นจริงเท่านั้น
 *
 * CSS มองไม่เห็นว่ามีอะไรล้นหรือเปล่า เลยต้องให้ JS บอก — ไม่งั้นเงาจางที่ขอบล่าง
 * จะไปกินตัวหนังสือของแถวสุดท้ายในหน้าที่ของน้อยจนไม่ต้องเลื่อนเลย
 *
 * เรียกหลังใส่การ์ดครบแล้ว และต้องรอให้เบราว์เซอร์จัดหน้าเสร็จก่อนถึงจะวัดได้
 */
function markScrollable(el) {
  if (!el) return;

  // ── เลขลำดับของการ์ดแต่ละใบ ──
  // ใช้หน่วงแอนิเมชัน "ไล่กันโผล่" ตอนเปิดหน้า (ดู .just-open ใน style.css)
  // ทำที่นี่ที่เดียวเพราะทุกหน้าที่มีกริดเรียกฟังก์ชันนี้อยู่แล้วหลังสร้างการ์ดเสร็จ
  // ตัดที่ 14 ใบ ใบท้าย ๆ จะได้ไม่ต้องรอนานจนดูเหมือนหน้าค้าง
  const kids = el.children;
  for (let i = 0; i < kids.length; i++) kids[i].style.setProperty('--i', Math.min(i, 14));

  requestAnimationFrame(() => {
    el.classList.toggle('scrolls', el.scrollHeight > el.clientHeight + 2);
    el.classList.toggle('scrolled', el.scrollTop > 2);
  });
}

// ── ขอบบนของช่องเลื่อนจางเมื่อเลื่อนลงไปแล้ว ── (คลาส .scrolled — ดู "ขอบช่องเลื่อนนุ่ม ๆ" ใน style.css)
// ตอนอยู่บนสุดไม่จาง แถวแรกต้องคมเต็มตัว · ตัวฟังเดียวทั้งเกม (scroll ไม่ bubble จึงฟังแบบ capture)
document.addEventListener('scroll', (e) => {
  const el = e.target;
  if (!(el instanceof Element)) return;
  if (el.classList.contains('scrolls')) el.classList.toggle('scrolled', el.scrollTop > 2);
}, { capture: true, passive: true });

/**
 * วาดลงแคนวาสเล็กในเมนู
 * ต้องคูณ DPR เอง เพราะ fitDPR() ดูแลเฉพาะจอเกมหลัก
 * ขนาดที่แสดงจริงคุมด้วย CSS ส่วนตรงนี้คุมแค่ความละเอียด
 */
function paintMini(canvas, logical, draw) {
  paintBox(canvas, logical, logical, draw);
}

/**
 * รูปประจำระดับชุด — ไฟล์จริงใน public/ ไม่ได้วาดด้วยโค้ดเหมือนของอย่างอื่นในเกม
 *
 * ── ทำไมแยกเป็นตารางแทนที่จะต่อสตริงเอาตอนใช้ ──
 * ชื่อไฟล์เป็นข้อมูล ไม่ใช่กฎ ระดับใหม่ในอนาคตอาจใช้ชื่ออื่นที่ไม่เข้าแพตเทิร์น
 * ตารางบอกได้ทันทีว่ามีรูปของระดับไหนบ้าง โดยไม่ต้องไปไล่ดูในโฟลเดอร์
 *
 * ── ทำไมเป็น .png ทั้งที่ต้นฉบับเป็น .svg ──
 * ไฟล์ svg ที่ได้มาเป็นภาพ raster ฝัง base64 อยู่ข้างใน ขนาดรวมกัน 59MB
 * ตัดขอบแล้วย่อเป็น png ได้ภาพเดิมเป๊ะที่ 176KB
 *
 * ── ทำไมประกาศไว้บนสุดของไฟล์ ──
 * ถูกใช้ทั้งในหน้าเลือกชุด หน้ารายละเอียด และการ์ดผลสุ่มในตู้กาช่า
 * ประกาศไว้ใกล้ที่ใช้ที่ใดที่หนึ่งจะกลายเป็น "ของของหน้านั้น" ทั้งที่ใช้ร่วมกันสามที่
 */
const TIER_ART = {
  // ระดับของ "ชุด"
  high:   { sign: 'sign-s.png', cat: 'cat-gold.png' },
  normal: { sign: 'sign-a.png', cat: 'cat-silver.png' },
  // ระดับของ "สมบัติ" — คนละสเกลกับชุด แต่ใช้ตารางเดียวกันได้
  // เพราะชื่อระดับไม่ชนกันเลย (high/normal กับ legend/epic/rare)
  legend: { sign: 'sign-l.png' },
  epic:   { sign: 'sign-e.png' },
  rare:   { sign: 'sign-r.png' },
};

/**
 * ป้ายระดับ — รูปตราจริง (S/A ของชุด, L/E/R ของสมบัติ) ไม่ใช่แคปซูลตัวหนังสือ
 *
 * คืน null สำหรับของที่ไม่มีระดับ ("ขนล้วน") ผู้เรียกจึงเช็คค่าเดียวจบ
 * ไม่ต้องรู้ว่าระดับไหนมีรูปบ้าง
 *
 * ── ทำไมเป็นฟังก์ชันกลาง ไม่ใช่ก๊อปโค้ดไปทีละที่ ──
 * ป้ายนี้โผล่เจ็ดที่ (เลือกชุด / เลือกสมบัติ / รายละเอียดสมบัติ / ผลสุ่มสองแบบ /
 * ตัวอย่างในตู้กาช่า / หน้าสะสม) เคยเป็นแคปซูลตัวหนังสือที่เขียนแยกกันทุกที่
 * พอเปลี่ยนเป็นรูปจึงต้องไล่แก้ครบ รวมไว้ที่เดียวแล้วรอบหน้าแก้ที่นี่ที่เดียวจบ
 *
 * ชื่อระดับอ่านจากตารางของฝั่งที่ตรงกับ rarity นั้น — ไม่ก้าวก่ายกันเพราะชื่อไม่ชน
 */
function tierSign(rarity) {
  const art = TIER_ART[rarity];
  if (!art) return null;
  const img = document.createElement('img');
  img.className = 'tier-sign';
  img.src = import.meta.env.BASE_URL + art.sign;
  img.alt = (RARITY[rarity] || T_RARITY[rarity]).name;
  return img;
}

/** หากล่องที่พิกเซลทึบกินจริงในผ้าใบ — คืน null ถ้าวาดแล้วว่างเปล่า */
function alphaBounds(c, w, h) {
  const d = c.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // ข้ามพิกเซลจาง ๆ (เงาฟุ้ง ขอบ antialias) ไม่งั้นกล่องจะกว้างกว่าตัวรูปจริง
      // แล้วรูปที่ขยายออกมาจะเล็กกว่าที่ควรเป็น
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/**
 * วาดไอคอนให้เต็มกรอบ โดยวัด "กล่องที่รูปกินจริง" เอาเองจากพิกเซล
 *
 * ไอคอนแต่ละใบตั้งสเกลตายตัวไว้คนละที คนละเวลา บางใบจึงเหลือขอบว่างรอบรูป
 * เยอะกว่าเพื่อนมาก (ไอคอนชุดเหลือเกือบครึ่งกรอบ ส่วนสมบัติเต็มพอดีเพราะใบนั้น
 * วัดกล่องของหีบไว้เองด้วยมือ) แทนที่จะไล่จูนตัวเลขทีละใบ — ซึ่งจะเพี้ยนอีกทันที
 * ที่มีใครแก้รูป — ให้มันวัดเองแล้วขยายจนเต็มกรอบเท่ากันทุกใบ
 *
 * วาดสองรอบ: รอบแรกลงผ้าใบชั่วคราวเพื่อวัดขอบ รอบสองวาดจริงตามสเกลที่ได้
 * ทำเฉพาะตอนรีเฟรชล็อบบี้ ไม่ได้อยู่ในลูปเกม จึงไม่ต้องห่วงเรื่องความเร็ว
 *
 * @param fill สัดส่วนของกรอบที่ยอมให้รูปกิน เว้นขอบไว้นิดหน่อยกันดูอึดอัด
 */
/**
 * ไอคอนแผนที่ (กรอบ 76) — แผนที่กระดาษพับสามทบ (สลับสีครีม/ครีมเข้มให้เห็นรอยพับ) แม่น้ำฟ้าคดผ่านกลาง
 * เนินเขียว ทางเดินจุดประชมพู ปลายทางเป็นหมุดชมพูหัวอุ้งเท้า (ผู้ใช้ 3 พ.ย. — ปุ่มแผนที่แทนปุ่มด่าน)
 */
function drawMapIcon(c) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // แผ่นแผนที่สามทบ (ขอบบน/ล่างเป็นฟันปลาเบา ๆ ให้อ่านเป็นกระดาษพับ)
  const panels = [[8, 20, '#FFF4E4'], [28, 16, '#F6E2C6'], [48, 20, '#FFF4E4']];
  panels.forEach(([x, y, col], i) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x + 20, i === 1 ? 20 : 16); c.lineTo(x + 20, i === 1 ? 64 : 60); c.lineTo(x, y + 44); c.closePath();
    c.fill();
  });
  c.save();
  c.beginPath();
  c.moveTo(8, 20); c.lineTo(28, 16); c.lineTo(48, 20); c.lineTo(68, 16); c.lineTo(68, 60); c.lineTo(48, 64); c.lineTo(28, 60); c.lineTo(8, 64); c.closePath();
  c.clip();
  // เนินเขียวมุมล่างซ้าย + แม่น้ำ
  c.fillStyle = '#9ED79A';
  c.beginPath(); c.ellipse(20, 62, 18, 12, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#7CC6F0';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(36, 14); c.quadraticCurveTo(26, 34, 44, 42); c.quadraticCurveTo(58, 48, 54, 68); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.6)';
  c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(34, 22); c.quadraticCurveTo(30, 32, 40, 38); c.stroke();
  // ทางเดินจุดประชมพู
  c.strokeStyle = '#FF7EB0';
  c.lineWidth = 2.4;
  c.setLineDash([3, 4]);
  c.beginPath(); c.moveTo(16, 50); c.quadraticCurveTo(30, 52, 40, 30); c.stroke();
  c.setLineDash([]);
  c.restore();
  // รอยพับ
  c.strokeStyle = 'rgba(107,58,42,.25)';
  c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(28, 16); c.lineTo(28, 60); c.moveTo(48, 20); c.lineTo(48, 64); c.stroke();
  // หมุดหัวอุ้งเท้า
  c.fillStyle = '#FF6FAE';
  c.beginPath(); c.arc(42, 22, 9, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(42, 38); c.closePath(); c.fill();
  c.fillStyle = '#FFFFFF';
  c.beginPath(); c.ellipse(42, 24, 3.2, 2.6, 0, 0, Math.PI * 2); c.fill();
  for (const [dx, dy] of [[-3.4, -3.6], [0, -5.4], [3.4, -3.6]]) { c.beginPath(); c.arc(42 + dx, 24 + dy, 1.3, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

/**
 * ไอคอนร้านเหมียว (กรอบ 76) — ซุ้มร้านหลังคาผ้าใบลายทางชมพู-ครีมชายหยัก หูแมวบนหลังคา
 * ป้ายกลมรูปอุ้งเท้า เคาน์เตอร์ไม้มีปลากับขนมวางขาย
 */
function drawShopStall(c) {
  const ink = '#6B3A2A';
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.lineWidth = 2.2;
  c.strokeStyle = ink;
  // หูแมวบนหลังคา
  for (const [x, d] of [[18, -1], [58, 1]]) {
    c.fillStyle = '#FF8FB7';
    c.beginPath(); c.moveTo(x - 8 * d, 20); c.lineTo(x + 2 * d, 5); c.lineTo(x + 9 * d, 20); c.closePath();
    c.fill();
    c.fillStyle = '#FFD3E3';
    c.beginPath(); c.moveTo(x - 3 * d, 18); c.lineTo(x + 2 * d, 10); c.lineTo(x + 5 * d, 18); c.closePath(); c.fill();
  }
  // ตัวร้าน
  c.fillStyle = '#FFF4E4';
  c.beginPath(); c.roundRect(10, 30, 56, 38, 4); c.fill();
  // ช่องหน้าต่างร้าน
  c.fillStyle = '#8B5CC9';
  c.beginPath(); c.roundRect(16, 38, 44, 16, 3); c.fill();
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.fillRect(18, 40, 40, 4);
  // ของขาย: ปลา + ขนมกลม
  c.fillStyle = '#5ED3D0';
  c.beginPath(); c.ellipse(28, 49, 6, 3.4, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.moveTo(33, 49); c.lineTo(37, 46); c.lineTo(37, 52); c.closePath(); c.fill();
  c.fillStyle = '#FF9A3D';
  c.beginPath(); c.arc(47, 49, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FFE066';
  c.beginPath(); c.arc(54, 50, 3, 0, Math.PI * 2); c.fill();
  // เคาน์เตอร์ไม้
  c.fillStyle = '#E6A867';
  c.beginPath(); c.roundRect(8, 54, 60, 9, 3); c.fill();
  // หลังคาผ้าใบลายทาง ชายหยัก
  c.save();
  c.beginPath();
  c.moveTo(6, 30); c.lineTo(12, 16); c.lineTo(64, 16); c.lineTo(70, 30);
  for (let i = 0; i < 6; i++) { const x = 70 - i * 64 / 6; c.quadraticCurveTo(x - 64 / 12, 38, x - 64 / 6, 30); }
  c.closePath();
  c.clip();
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? '#FFF4E4' : '#FF7EB0';
    c.fillRect(6 + i * 64 / 6, 14, 64 / 6 + 0.5, 26);
  }
  c.restore();
  // ป้ายกลมอุ้งเท้าบนหลังคา
  c.fillStyle = '#FFD45A';
  c.beginPath(); c.arc(38, 15, 8.5, 0, Math.PI * 2); c.fill();
  c.fillStyle = ink;
  c.beginPath(); c.ellipse(38, 17, 3.2, 2.6, 0, 0, Math.PI * 2); c.fill();
  for (const [dx, dy] of [[-3.6, 12.6], [0, 11], [3.6, 12.6]]) { c.beginPath(); c.arc(38 + dx, dy, 1.4, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

function paintFitted(canvas, logical, fill, draw) {
  const probe = document.createElement('canvas');
  probe.width = logical;
  probe.height = logical;
  const pc = probe.getContext('2d', { willReadFrequently: true });
  draw(pc);
  const box = alphaBounds(pc, logical, logical);

  paintMini(canvas, logical, (c) => {
    if (!box) return draw(c);   // ไม่มีพิกเซลให้วัด วาดตามเดิมไปก่อน
    const k = Math.min((logical * fill) / box.w, (logical * fill) / box.h);
    c.translate(
      (logical - box.w * k) / 2 - box.x * k,
      (logical - box.h * k) / 2 - box.y * k,
    );
    c.scale(k, k);
    draw(c);
  });
}

/**
 * ภาพตัวอย่างด่าน — ใช้ฟังก์ชันวาดฉากตัวจริงย่อส่วนลงมา ไม่ได้วาดภาพจำลองใหม่
 * ที่ทำแบบนี้เพราะภาพจำลองจะเพี้ยนจากของจริงทันทีที่มีคนแก้สีในด่าน
 * ฟังก์ชันพวกนี้อ้างขนาด 960x420 ตายตัว จึงต้อง scale เอาที่ ctx
 */
function paintStageScene(canvas, stage, logicalW) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const logicalH = Math.round((logicalW * 420) / 960);
  canvas.width = logicalW * dpr;
  canvas.height = logicalH * dpr;

  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.scale(logicalW / 960, logicalH / 420);

  // ฉากชุดเดียวกับในเกมและหน้าออกแบบด่าน (drawStageBackdrop) — เดิมวาดแค่ฟ้า+เนินรุ่นแรก
  // กับหนาม/กล่องลังรุ่นเก่า รูปบนการ์ดเลยไม่ตรงกับด่านที่เล่นจริงเลย
  // กล้องเลื่อนไปนิดหน่อยให้ชิ้นเด่นของฉากหลังเข้ามาในกรอบ ไม่ใช่ขอบซ้ายสุดของฉาก
  const cam = 180;
  const pal = stage.palette;
  drawStageBackdrop(c, cam, stage, pal, 0);
  drawGround(c, [], cam, pal, GROUND_ART[stage.backdrop]);
  // เนินหนึ่งลูก (ลาย THEMES ของด่านนั้นจาก platforms.js)
  drawPlats(c, [{ kind: 'hill', x: cam + 60, w: 300, h: 56 }], cam, pal, stage.theme, GROUND_ART[stage.backdrop]?.turf);
  // สิ่งกีดขวางชุดของด่านนั้นจริง ๆ (PROP_OBSTACLES) สองชิ้น: กระโดดชั้นเดียว + สองชั้น
  const prop = (slot, x) => {
    const d = PROP_LIST.find((o) => o.stage === stage.id && o.slot === slot);
    return d && { x: cam + x, y: 320 - d.h, w: d.w, h: d.h, kind: 'prop', art: d.id };
  };
  drawObstacles(c, [prop('s2', 470), prop('d1', 700)].filter(Boolean), cam, stage.theme);
}

// หูแมวบนป้ายชื่อเกมวาดด้วย CSS ล้วน (.plate-ear ใน style.css)
// จึงไม่มีอะไรต้องวาดจากฝั่ง JS เลย — ไม่มี canvas ไม่มีการวาดซ้ำทุกครั้งที่รีเฟรชหน้า

/**
 * รูปโปรไฟล์บนการ์ดบัญชี
 *
 * ตอนนี้ผูกกับสีขนที่เลือกอยู่ เปลี่ยนแมวปุ๊บรูปเปลี่ยนตามทันที
 * วันหลังถ้าอยากให้เลือกรูปได้เอง แก้แค่ฟังก์ชันนี้ที่เดียว — ที่เหลือทั้งการ์ด
 * ไม่รู้เลยว่ารูปมาจากไหน
 */
function paintAvatar() {
  paintFaceCv(document.getElementById('pfAvatar'), 96, myAvatar(),
    (c) => drawCatFaceAuto(c, 48, 56, 2.5, getSkin()));
  paintFrame(document.getElementById('pfFrame'), myFrame());
  // แถบชื่อหน้าแรกเปลี่ยนตามธีมพื้นหลังโปรไฟล์ที่ใส่อยู่ (ได้มาพร้อมพื้นหลัง — ผู้ใช้ 9 ธ.ค. 2026)
  const card = document.getElementById('profileCard'), th = myBg();
  if (th) card.dataset.theme = th; else delete card.dataset.theme;
}

// ── กรอบโปรไฟล์ (ผู้ใช้ 9 ธ.ค. 2026 · ภาพ = render/frame-art.js · ได้จากแลกโทเคน gacha.js tokenRewards 'frame') ──
// เก็บ id ตู้ของกรอบที่ใส่ใน pref profileFrame (ขึ้นคลาวด์ผ่าน extra) · ส่งขึ้นภาพรวมโปรไฟล์ให้คนอื่นเห็น (profileSnapshot.frame)
// ใส่ได้เฉพาะกรอบที่แลกแล้ว — ค่าค้างของกรอบที่ไม่มี = ไม่ใส่กรอบ
// (ฟังก์ชันประกาศล้วน + เก็บโมดูลบนตัวฟังก์ชัน — paintAvatar เรียกได้ตั้งแต่เกมเพิ่งโหลด ไม่ติด TDZ)
function myFrame() {
  const f = loadPref('profileFrame', '');
  return f && rewardOwned(f + ':frame') ? f : '';
}
function ensureFrameArt() {
  if (ensureFrameArt.mod) return Promise.resolve(ensureFrameArt.mod);
  return (ensureFrameArt.p ??= import('./render/frame-art.js').then((f) => (ensureFrameArt.mod = f)).catch((e) => { ensureFrameArt.p = null; throw e; }));
}
/** ใส่กรอบ id ลงช่อง el (ว่าง = ถอดกรอบ) — โหลดภาพกรอบครั้งแรกตอนต้องใช้ */
function paintFrame(el, id) {
  if (!el) return;
  el.dataset.frame = id || '';
  el.classList.toggle('on', Boolean(id));
  if (!id) { el.innerHTML = ''; return; }
  // ของร่วงข้างกรอบ — เครื่องที่ลดการเคลื่อนไหว = นิ่ง
  ensureFrameArt().then((f) => { if (el.dataset.frame === id) el.innerHTML = f.PROFILE_FRAMES[id]?.({ anim: !matchMedia('(prefers-reduced-motion: reduce)').matches }) || ''; }).catch(() => {});
}
const FRAME_LABEL = { sweet: 'ขนมหวาน', princess: 'องค์หญิงหิมะ', noble: 'ลูกคุณหนู', chawee: 'พี่ชาวี' };

// ── รูปโปรไฟล์ (ผู้ใช้ 12 ธ.ค. 2026 · ตาราง/รูป = avatars.js) — รูปจากทางเกม ได้จากแจก/กิจกรรม/แลกโทเคน · อัปโหลดเองไม่ได้ ──
// pref profileAvatar (ว่าง = หน้าน้องแมวเดิม) · ใส่ได้เฉพาะรูปที่มีแล้ว · ส่งขึ้นภาพรวมโปรไฟล์ (profileSnapshot.avatar)
function myAvatar() {
  const a = loadPref('profileAvatar', '');
  return a && avatarById(a) && rewardOwned(avatarRid(a)) ? a : '';
}
/** วาดรูปหน้าลง canvas: มีรูปโปรไฟล์ = รูปนั้น (โหลดตอนต้องโชว์) · ไม่มี/โหลดไม่ได้ = cat (หน้าน้องแมว) */
function paintFaceCv(cv, logical, avatar, cat) {
  if (!cv) return;
  cv.dataset.ava = avatar || '';
  if (!avatar || !avatarById(avatar)) { paintMini(cv, logical, cat); return; }
  loadAvatar(avatar).then((im) => {
    if (cv.dataset.ava === avatar) paintMini(cv, logical, (g) => drawAvatarImg(g, im, 0, 0, logical));
  }).catch(() => { if (cv.dataset.ava === avatar) paintMini(cv, logical, cat); });
}

// ── พื้นหลังโปรไฟล์ (ผู้ใช้ 9 ธ.ค. 2026 · แทนของแต่งบ้าน · ภาพ = render/card-bg-art.js · แลกโทเคน tokenRewards 'bg') ──
// โชว์ที่การ์ดซ้ายของหน้าโปรไฟล์ (การ์ดที่น้องยืน) · pref profileBg (ขึ้นคลาวด์ผ่าน extra) · ส่งขึ้นภาพรวมโปรไฟล์ (profileSnapshot.bg)
function myBg() {
  const b = loadPref('profileBg', '');
  return b && rewardOwned(b + ':bg') ? b : '';
}
function ensureBgArt() {
  if (ensureBgArt.mod) return Promise.resolve(ensureBgArt.mod);
  return (ensureBgArt.p ??= import('./render/card-bg-art.js').then((f) => (ensureBgArt.mod = f)).catch((e) => { ensureBgArt.p = null; throw e; }));
}
/** ใส่พื้นหลัง id ลงช่อง el (ว่าง = พื้นม่วงเดิม) · still = ภาพนิ่ง (ตัวอย่างในกล่องเลือก) */
function paintBg(el, id, still = false) {
  if (!el) return;
  el.dataset.bg = id || '';
  el.classList.toggle('on', Boolean(id));
  el.parentElement?.classList.toggle('has-bg', Boolean(id));
  if (!id) { el.innerHTML = ''; return; }
  const anim = !still && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const frame = el.id !== 'pfCatBg';   // หน้าโปรไฟล์: การ์ดไม่มีม่าน/ระบายขอบ (ฉากต่อเต็มหน้ามีของตัวเอง ไม่ซ้อนกัน)
  ensureBgArt().then((f) => { if (el.dataset.bg === id) el.innerHTML = f.PROFILE_BGS[id]?.({ anim, frame }) || ''; }).catch(() => {});
}

/** แสงพิเศษบนพื้นหลังโปรไฟล์ (ผู้ใช้ 12 ธ.ค. 2026 · render/scene-light.js) — เฉพาะฉากซ้ายหน้าโปรไฟล์ · ตัวน้องไม่โดนแสง · โหลดโค้ดเมื่อมีพื้นหลังเท่านั้น */
function paintSceneLight(id) {
  if (!id && !paintSceneLight.ctl) return;
  (paintSceneLight.p ??= import('./render/scene-light.js').then((m) => (paintSceneLight.ctl = m.attachSceneLight(
    document.querySelector('#pfPop .pfl-scene'), () => document.getElementById('pfShow')?.getBoundingClientRect(),
  )))).then((ctl) => ctl.set(id || '')).catch(() => { paintSceneLight.p = null; });
}
/** ธีมทั้งหน้าโปรไฟล์ตามพื้นหลังที่ใส่ (ผู้ใช้ 12 ธ.ค. 2026): #pfPop[data-bgtheme] (หัวจดหมาย · การ์ดวางตรงน้อง · พื้นต่อ — profile-letter.css) + ฉากต่อเต็มหน้า */
function paintPfTheme(id) {
  const pop = document.getElementById('pfPop'), el = document.getElementById('pfBgx');
  el.dataset.bg = id || '';
  if (!id) { delete pop.dataset.bgtheme; el.innerHTML = ''; return; }
  const anim = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  // สลับธีมทั้งหน้าพร้อมกันตอนภาพโหลดเสร็จ — ไม่งั้นพื้นหน้าเดิม (ลายดาว) โผล่ซ้อนพื้นต่อแวบหนึ่ง
  ensureBgArt().then((f) => {
    if (el.dataset.bg !== id) return;
    el.innerHTML = f.PROFILE_BG_EXT[id]?.(anim) || '';
    pop.dataset.bgtheme = id;
  }).catch(() => { delete pop.dataset.bgtheme; });
}

/**
 * แถบชื่อหน้าแรกจิ๋วตามธีม id (ว่าง = แถบฟ้าเดิม) — ชื่อ เลเวล หลอด EXP ของเราจริง
 * ใช้ในกล่องตกแต่งโปรไฟล์ (แท็บพื้นหลัง) + การ์ด/กล่องยืนยันพื้นหลังในหน้าแลกโทเคน — ใส่ลงหน้าแล้วเรียก paintMiniPlates
 */
function miniPlate(id) {
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  return '<span class="pfp-mini"' + (id ? ' data-theme="' + id + '"' : '') + ' aria-hidden="true"><i class="pf-theme"></i><canvas width="60" height="60"></canvas>'
    + '<span class="pfm-info"><span class="pfm-row"><b class="pfm-lv">Lv' + esc(document.getElementById('pfLv').textContent) + '</b><b class="pf-name">' + esc(document.getElementById('pfName').textContent) + '</b></span>'
    + '<span class="pf-bar"><i style="width:' + (document.getElementById('pfFill').style.width || '0%') + '"></i><small class="pfm-xp">' + esc(document.getElementById('pfXp').textContent) + '</small></span></span></span>';
}
function paintMiniPlates(root) {
  root.querySelectorAll('.pfp-mini canvas').forEach((cv) => paintFaceCv(cv, 60, myAvatar(), (cx) => drawCatFaceAuto(cx, 30, 35, 1.56, getSkin())));
}
/** กล่องตกแต่งโปรไฟล์ของเรา: แท็บกรอบรูป (ไม่ใส่ + 4 แบบ) · แท็บพื้นหลัง (พื้นเดิม + 4 แบบ) — ยังไม่แลก = ล็อก */
function openFramePicker(tab = openFramePicker.tab || 'frame') {
  openFramePicker.tab = tab;
  const isBg = tab === 'bg', isAva = tab === 'avatar';
  const cur = isBg ? myBg() : isAva ? myAvatar() : myFrame();
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const opts = isBg
    ? [{ id: '', label: 'พื้นเดิม', own: true }, ...MACHINES.map((m) => ({ id: m.id, label: BG_NAME[m.id] || m.id, own: rewardOwned(m.id + ':bg') }))]
    : isAva
      ? [{ id: '', label: 'หน้าน้องแมว', own: true }, ...AVATARS.map((a) => ({ id: a.id, label: a.name, own: rewardOwned(avatarRid(a.id)) }))]
      : [{ id: '', label: 'ไม่ใส่กรอบ', own: true }, ...MACHINES.map((m) => ({ id: m.id, label: FRAME_LABEL[m.id] || m.id, own: rewardOwned(m.id + ':frame') }))];
  document.querySelectorAll('#pfFrames .pf-dec-tab').forEach((b) => { const on = b.dataset.tab === tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  document.getElementById('pfFramesNote').textContent = isBg ? 'พื้นหลังที่ยังล็อก แลกได้ด้วยโทเคนที่หน้าตู้กาช่า'
    : isAva ? 'รูปที่ยังล็อก ได้จากกิจกรรมหรือแลกโทเคนที่หน้าตู้กาช่า' : 'กรอบที่ยังล็อก แลกได้ด้วยโทเคนที่หน้าตู้กาช่า';
  const grid = document.getElementById('pfFramesGrid');
  grid.classList.toggle('bgs', isBg);
  grid.classList.toggle('avas', isAva);
  const plate = miniPlate;
  const prev = isBg ? '<span class="pf-bg-prev"><span class="pf-catbg"></span>' : '<span class="pf-fr-prev"><canvas width="96" height="96"></canvas><span class="pf-frame"></span>';
  grid.innerHTML = opts.map((o) => '<button type="button" class="pf-fr-opt' + (o.id === cur ? ' on' : '') + (o.own ? '' : ' locked') + '" data-f="' + o.id + '"'
    + (o.own ? '' : ' disabled') + ' aria-pressed="' + (o.id === cur) + '">' + prev
    + (o.own ? '' : '<i class="pf-fr-lock">' + LOCK + '</i>') + '</span>' + (isBg ? plate(o.id) : '') + '<b>' + o.label + '</b></button>').join('');
  grid.querySelectorAll('.pf-fr-opt').forEach((b) => {
    if (isBg) {
      paintBg(b.querySelector('.pf-catbg'), b.dataset.f, true);
      paintMiniPlates(b);
      return;
    }
    // แท็บรูปโปรไฟล์: รูปแต่ละแบบ + กรอบที่ใส่อยู่ (เห็นของจริงที่จะได้) · แท็บกรอบ: รูปที่ใส่อยู่ + กรอบแต่ละแบบ
    paintFaceCv(b.querySelector('canvas'), 96, isAva ? b.dataset.f : myAvatar(), (c) => drawCatFaceAuto(c, 48, 56, 2.5, getSkin()));
    paintFrame(b.querySelector('.pf-frame'), isAva ? myFrame() : b.dataset.f);
  });
  document.getElementById('pfFrames').classList.remove('hidden');
}
function closeFramePicker() { document.getElementById('pfFrames').classList.add('hidden'); }
document.getElementById('pfIdFace').addEventListener('click', () => {
  if (!pfView?.mine || !pfPop.classList.contains('editing')) return;   // เปลี่ยนกรอบได้เฉพาะตอนกดแก้ไข
  unlockAudio(); sfx.fish();
  openFramePicker('avatar');   // แตะรูปหน้า = เริ่มที่แท็บรูปโปรไฟล์ (มีแท็บกรอบ/พื้นหลังข้าง ๆ)
});
document.getElementById('pfPenBg').addEventListener('click', () => {
  if (!pfView?.mine) return;
  unlockAudio(); sfx.fish();
  openFramePicker('bg');
});
document.getElementById('pfFramesClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeFramePicker(); });
document.getElementById('pfFrames').addEventListener('click', (e) => {
  if (e.target.id === 'pfFrames') { closeFramePicker(); return; }
  const t = e.target.closest('.pf-dec-tab');
  if (t && t.dataset.tab !== openFramePicker.tab) { unlockAudio(); sfx.fish(); openFramePicker(t.dataset.tab); }
});
document.getElementById('pfFramesGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.pf-fr-opt');
  if (!b || b.disabled) return;
  unlockAudio(); sfx.fish();
  savePref({ bg: 'profileBg', avatar: 'profileAvatar' }[openFramePicker.tab] || 'profileFrame', b.dataset.f);
  closeFramePicker();
  paintAvatar();
  const p = ownProfile();
  renderProfile(p);
  publishProfile(profileSnapshot(p));   // คนอื่นที่ส่องโปรไฟล์เห็นกรอบ/พื้นหลังใหม่
});


/**
 * ไอคอนปุ่มสมบัติในล็อบบี้ — โชว์สมบัติที่ติดตั้งอยู่ ไม่ใช่รูปนิ่ง
 *
 * ยังไม่ได้ติดตั้งอะไรเลยจะขึ้นเป็นหีบเปล่า พอติดตั้งแล้วเห็นของที่พกไปทันที
 * ตั้งแต่หน้าล็อบบี้โดยไม่ต้องกดเข้าไปดู
 */
/**
 * ไอคอนปุ่มสมบัติ — หีบสมบัติใบเดียวกับที่อยู่ในตู้สุ่ม
 *
 * เดิมเป็นกล่องของขวัญตอนยังไม่ติดตั้ง แล้วสลับเป็นอิโมจิของที่ติดตั้งอยู่
 * ซึ่งอ่านไม่ออกว่าปุ่มนี้คือ "สมบัติ" ถ้ายังไม่เคยกดเข้าไปดู
 * (และกล่องของขวัญตอนนี้ถูกยกไปเป็นไอคอนปุ่มกิจกรรมแล้ว)
 *
 * ฝาเปิดเมื่อมีของติดตั้งอยู่ ปิดเมื่อยังไม่ได้ติดตั้ง — บอกสถานะด้วยท่าของหีบเอง
 * โดยไม่ต้องมีป้ายตัวเลขมาเบียดในกรอบ 76px
 */
/** ไอคอนปุ่มคลังน้อง — หีบสมบัติฟีลกระเป๋า ไม่มีน้องแมวยืน (ผู้ใช้ 7 พ.ย. 2026 · lobby-icons.js) */
function paintStashIcon() {
  paintLobbyIcon('stashIcon', 'stash');
}

/**
 * ไอคอนวุ้นฟ้าของปุ่มเมนูหน้าแรก (src/render/lobby-icons.js — ผู้ใช้ 7 พ.ย. 2026)
 * ภาพ SVG แปะลงผ้าใบเดิมของปุ่ม ขนาด/เงาจึงใช้กฎ .lobby-btn canvas เดิมทั้งหมด
 * ภาพยังโหลดไม่เสร็จ (ครั้งแรกหลังเปิดเกม) → รอโหลดแล้ววาดเอง
 */
function paintLobbyIcon(id, key) {
  const cv = document.getElementById(id);
  if (!cv) return;
  const img = lobbyIconImage(key);
  const draw = () => paintMini(cv, 76, (c) => c.drawImage(img, 0, 0, 76, 76));
  if (img.complete && img.naturalWidth) draw();
  else img.addEventListener('load', draw, { once: true });
}

/** การ์ดบัญชีมุมซ้ายบน — ชื่อ รูป เลเวล และหลอดความคืบหน้า */
function refreshProfile() {
  const st = levelFromXp(loadXp());
  paintAvatar();
  document.getElementById('pfName').textContent = localName() || 'แมวนิรนาม';
  document.getElementById('pfLv').textContent = st.level;
  document.getElementById('pfFill').style.width = Math.round(st.ratio * 100) + '%';
  document.getElementById('pfXp').textContent = st.maxed
    ? 'เลเวลสูงสุดแล้ว'
    : st.into.toLocaleString('en-US') + ' / ' + st.need.toLocaleString('en-US');
}

// ── ของใหม่ (จุดแดง) ─────────────────────────────────────────
// แต่ละหมวดบอก fresh.js ว่า "ตอนนี้มีอะไรบ้าง" — ของที่มีแต่ยังไม่เคยแตะดู = ของใหม่
// ต้องลงทะเบียนก่อนใครจะถาม isFresh ครั้งแรก เพราะครั้งแรกของแต่ละหมวดคือการตั้งฐาน
// (ของที่มีอยู่แล้วทั้งหมดถือว่าดูแล้ว) ถ้าถามก่อนลงทะเบียน ฐานจะว่างแล้วของเก่าทั้งหมดกลายเป็นของใหม่
registerFresh('skill', () => SKILLS.filter(isSkillUnlocked).map((x) => x.id));
registerFresh('talent', () => TALENTS.filter(talentUnlocked).map((x) => x.id));
// หมวดน้องแมว: ทุกตัวที่อยู่กับเรา (ตัวที่ยังเลี้ยงอยู่กับตัวที่โตแล้วมีรหัสคนละแบบ โตแล้วจึงขึ้นจุดแดงอีกรอบ)
registerFresh('skin', () => catEntries().filter((x) => x.kind !== 'locked').map((x) => x.id));
registerFresh('outfit', () => OUTFITS.filter((x) => isOwned(x.id)).map((x) => x.id));
registerFresh('treasure', () => TREASURES.filter((x) => ownsTreasure(x.id)).map((x) => x.id));

// หมวดที่ผู้เล่นเปิดดูได้ในหน้าแพคเกจพุงอิ่ม = สกิลอย่างเดียว
// พรสวรรค์เลิกใช้แล้ว (เกมเพลย์ใหม่ 25 ต.ค. 2026 · แท็บซ่อนใน index.html #tlTabs) แต่ยังปลดล็อกตามเลเวลอยู่เบื้องหลัง
// → ถ้านับด้วย จุดแดงจะค้างตลอดเพราะไม่มีทางแตะดูให้หาย (บั๊กที่ผู้ใช้แจ้ง 7 ธ.ค. 2026) · เปิดแท็บพรสวรรค์คืนเมื่อไหร่ ให้เติม 'talent' กลับ
const PACK_FRESH = ['skill'];

/** จุดแดงบนปุ่มล็อบบี้กับแท็บหมวดในคลังน้อง — เรียกทุกครั้งที่อาจมีของใหม่หรือเพิ่งดูของไป */
function refreshFreshDots() {
  document.getElementById('cardDot').classList.toggle('hidden', !hasFresh(...PACK_FRESH));
  // การ์ดพลังย้ายเข้าคลังน้อง (ปุ่มแพคเกจพุงอิ่ม · ผู้ใช้ 7 ธ.ค. 2026) — การ์ดใหม่จึงขึ้นจุดที่ปุ่มคลังน้องหน้าแรกด้วย
  document.getElementById('stashDot').classList.toggle('hidden', !hasFresh('skin', 'outfit', 'treasure', ...PACK_FRESH));
  setDot(document.getElementById('stashTalent'), hasFresh(...PACK_FRESH));
  // น้องแมว / ลูกแมว ใช้ของใหม่ชุดเดียวกัน ('skin') — แยกจุดแดงตามว่าตัวใหม่อยู่หน้าไหน
  const freshCats = catEntries().filter((x) => x.kind !== 'locked' && isFresh('skin', x.id));
  setDot(document.getElementById('tabStashSkin'), freshCats.some((x) => x.kind !== 'raising'));
  setDot(document.getElementById('tabStashKitten'), freshCats.some((x) => x.kind === 'raising'));
  setDot(document.getElementById('tabStashOutfit'), hasFresh('outfit'));
  setDot(document.getElementById('tabStashTreasure'), hasFresh('treasure'));
}
onFresh(refreshFreshDots);

function refreshHome() {
  if (EMBED) { refreshGold(); return; }   // ไม่มีล็อบบี้ให้วาด
  refreshMailDot();   // จุดแดงต้องตรงกับของจริงทุกครั้งที่กลับมาล็อบบี้
  refreshNewsDot();
  // ข่าวใหม่จากแอดมิน — ดึงเบื้องหลัง (เว้นช่วงเองใน news.js) แล้วค่อยขึ้นจุดแดง
  syncNews().then((ch) => { if (ch) refreshNewsDot(); });
  refreshFreshDots();
  const st = getStage();
  refreshProfile();
  // ปุ่มล็อบบี้เหลือแค่ไอคอนกับชื่อ ไม่มีบรรทัดคำอธิบายให้เขียนแล้ว
  // (ชื่อสกิน/ชุด/ด่าน ยังโชว์อยู่บนการ์ดที่เลือกอยู่ตอนเปิดแผงนั้น)
  // ── ไอคอนพวกนี้ขยายให้เต็มกรอบเท่ากันหมดด้วย paintFitted ──
  // ยกเว้นสมบัติ (วัดกล่องหีบไว้เองอยู่แล้ว) กับด่าน (เป็นภาพฉากเต็มกรอบ ไม่ใช่ไอคอน)
  // พรสวรรค์เป็นไพ่สองใบ ไม่มีตัวน้องอยู่ในรูป — ปุ่มคลังน้องกับปุ่มสร้างสรรค์มีน้องอยู่แล้ว
  // ถ้าอันนี้มีน้องด้วยอีกใบ สามปุ่มจะหน้าตาคล้ายกันจนแยกไม่ออกว่ากดอันไหนได้อะไร
  paintLobbyIcon('talentIcon', 'talent');
  catRoomUI?.paintIcon();
  catRoomUI?.refreshDot();
  paintLobbyIcon('mapIcon', 'map');
  paintStashIcon();
  paintQuestIcon();
  refreshCreateIcon();
  refreshCreateLock();
  refreshQuestDot();
  refreshLvDot();
  refreshDailyDot();
  // เสียงถูกหรี่ไว้ตั้งแต่รอบก่อนก็ต้องเห็นตั้งแต่เข้าล็อบบี้ ไม่ใช่เห็นตอนเปิดหน้าตั้งค่า
  paintMuteBadge();
  refreshEquipCount();
  paintLobbyIcon('rankIcon', 'trophy');   // ถ้วยวุ้นชุดเดียวกับไอคอนหน้าแรก (ผู้ใช้ 29 พ.ย.)
  paintLobbyIcon('gachaIcon', 'gacha');
  paintLobbyIcon('shopIcon', 'shop');
  // ความคืบหน้ากาช่าเคยโชว์ตรงนี้ ย้ายไปดูในแผงกาช่าอย่างเดียวแล้ว (.gacha-owned)
  refreshGold();
  refreshLove();   // คูลดาวน์อาจหมดไปแล้วระหว่างที่เปิดแผงอื่นค้างไว้
}

/**
 * แถบทองมุมขวาบน
 *
 * เคยมีตัวเลขทองซ้ำอีกที่ในหน้ากาช่า ซึ่งบอกเรื่องเดียวกันสองรอบในจอเดียว
 * เหลือที่เดียวแล้ว แถบบนโชว์อยู่ตลอดตอนเปิดพาเนลอยู่แล้ว (ดู .hud-top ใน style.css)
 */
function refreshGold() {
  const gold = getGold().toLocaleString('en-US');
  const gems = getGems().toLocaleString('en-US');
  document.getElementById('goldTop').textContent = gold;
  // เพชรชมพูอยู่แถบเดียวกัน อัปเดตพร้อมกันเสมอ จะได้ไม่มีทางที่ตัวเลขสองช่องหลุดจากกัน
  document.getElementById('gemTop').textContent = gems;
  // แถบบนซ่อนตัวเองตอนมีแผงย่อยเปิด (ดูกฎที่ .hud-top) หน้าตู้กาช่าจึงมีกระเป๋า
  // ของตัวเองอีกชุด — เขียนพร้อมกันตรงนี้ที่เดียว ไม่งั้นสองที่จะหลุดจากกันแน่นอน
  document.getElementById('goldGacha').textContent = gold;
  document.getElementById('gemGacha').textContent = gems;
  // หน้าตีบวกก็ต้องเห็นทองด้วย เพราะมันคือหน้าที่จ่ายทองถี่ที่สุดในเกม
  // (ใช้ทองอย่างเดียว จึงไม่มีช่องเพชรให้เขียน)
  document.getElementById('goldUp').textContent = gold;
  // บ้านน้องแมวมีกระเป๋าทองของตัวเอง (ซื้ออาหาร/ของเล่น)
  document.getElementById('goldRoom').textContent = gold;
  document.getElementById('goldShop').textContent = gold;   // ร้านเหมียว
  document.getElementById('gemShop').textContent = gems;
  // ตู้เปิดค้างอยู่ = ปุ่มสุ่มต้องตามเงินล่าสุดด้วย (ดู paintPullAfford)
  // เช็คแผงก่อน: ตอนเกมเพิ่งโหลด ตัวแปรของตู้ยังไม่ถูกประกาศ แต่ตอนนั้นตู้ก็ยังไม่เคยเปิด
  if (!gachaPanel.classList.contains('hidden')) paintPullAfford();
}

// ── ตู้กาช่า ───────────────────────────────────────────────

/** เหมือน paintMini แต่ไม่บังคับสี่เหลี่ยมจัตุรัส ตู้กาช่าเป็นทรงสูง */
/**
 * วาดใหม่ทั้งผ้าใบเล็ก (พรีวิวน้อง ตู้ หีบ) ที่ความคมของจอ
 *
 * ── ตั้งขนาดผ้าใบเฉพาะตอนขนาดเปลี่ยน ──
 * เดิมตั้ง canvas.width/height ทุกครั้งที่วาด ซึ่งในเบราว์เซอร์ = ทิ้งพื้นที่ภาพเดิมแล้วจองใหม่ทั้งผืน
 * ช่องพรีวิวที่วาดทุกเฟรม (คลังน้อง โปรไฟล์ เช็คอิน หีบ) จึงจองหน่วยความจำการ์ดจอใหม่ 60 ครั้ง/วิ
 * ตอนนี้ขนาดเท่าเดิม = ล้างภาพอย่างเดียว · ห่อด้วย save/restore ให้ค่าที่ตัววาดตั้งทิ้งไว้ (สี เส้น) ไม่ค้างไปเฟรมถัดไป
 */
function paintBox(canvas, w, h, draw) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const c = canvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.save();
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(c);
  c.restore();
}

/**
 * จังหวะของลูปวาดพรีวิวน้องในแผง (เช็คอิน โปรไฟล์ คลังน้อง) — คืนเวลาที่ผ่านไปเป็น "เฟรมที่ 60fps" · 0 = ข้ามรอบนี้
 *
 * เดิมลูปพวกนี้นับเวลาทีละ 1 ต่อ requestAnimationFrame และวาดทุกรอบ:
 *   - จอ 120Hz (iPad Pro / iPhone Pro) ท่าทางน้องเร็วเป็นสองเท่า และวาดตัวน้องเวกเตอร์ (ของหนักที่สุด) 120 ครั้ง/วิ
 *   - ลูปหลักพักเหลือ 10 เฟรมตอนมีแผงคลุม แต่ช่องพรีวิวยังวาดเต็มทุกรอบ
 * ตอนนี้นับตามเวลาจริง · วาดไม่เกิน 60 ครั้ง/วิ (เครื่องอ่อนที่ระบบลดการวาดตัวน้องแล้ว = 30 · ดู catStride)
 */
function frameClock() {
  let last = 0;
  return (now = performance.now()) => {
    const gap = 1000 / (catStride() > 1 ? 30 : 60);
    if (last && now - last < gap - 2) return 0;
    const dt = last ? Math.max(0, Math.min(3, (now - last) / (1000 / 60))) : 1;
    last = now;
    return dt;
  };
}

const CAPSULE_COLORS = ['#FF7FAE', '#FFC93C', '#8FE8FF', '#9DE86F', '#C77DFF', '#FF8A5C'];

// ── สถานะแอนิเมชันเปิดกาช่า ────────────────────────────────
// pullProgress เดินจาก 0 ถึง 1 ตลอดช่วงเปิด แล้วค้างที่ 0 ตอนไม่ได้สุ่ม
// เก็บผลไว้ใน pending ก่อน ค่อยโชว์ตอนแคปซูลแตก — ไม่งั้นเห็นของก่อนเปิด
// ซึ่งทำให้แอนิเมชันไม่มีความหมาย
const PULL_FRAMES = 62;
let gachaShake = 0;
let pullProgress = 0;
let pullPending = null;
let spinT = 0;

/**
 * ตู้กาช่าหน้าตาแมว ๆ วาดในกรอบ 150x170
 * shake 0-1 = แรงสั่นตอนเพิ่งกดสุ่ม ลดลงเองทุกเฟรม
 */
function drawGachaMachine(c, t = 0, shake = 0, anim = 0) {
  const cx = 75;
  c.save();
  if (shake > 0) {
    c.translate((Math.random() - 0.5) * shake * 8, (Math.random() - 0.5) * shake * 6);
  }

  // หูแมวบนโดม วาดก่อนโดมเพื่อให้โคนหูถูกกลบ
  for (const dir of [-1, 1]) {
    c.fillStyle = '#F2913D';
    c.beginPath();
    c.moveTo(cx + dir * 20, 34); c.lineTo(cx + dir * 34, 6); c.lineTo(cx + dir * 41, 36);
    c.closePath(); c.fill();
    c.fillStyle = '#FF9BB0';
    c.beginPath();
    c.moveTo(cx + dir * 25, 31); c.lineTo(cx + dir * 33, 15); c.lineTo(cx + dir * 36.5, 32);
    c.closePath(); c.fill();
  }

  // โดมแก้ว
  c.fillStyle = 'rgba(190,235,255,.25)';
  c.beginPath(); c.arc(cx, 62, 44, 0, Math.PI * 2); c.fill();

  // แคปซูลข้างใน ลอยหมุนช้า ๆ
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + t * 0.014;
    const rad = 11 + (i % 3) * 11;
    const bx = cx + Math.cos(a) * rad;
    const by = 62 + Math.sin(a) * rad * 0.82 + Math.sin(t * 0.05 + i) * 2;
    c.fillStyle = CAPSULE_COLORS[i % CAPSULE_COLORS.length];
    c.beginPath(); c.arc(bx, by, 7.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath(); c.arc(bx - 2.4, by - 2.7, 2.2, 0, Math.PI * 2); c.fill();
  }

  // ขอบโดมกับแสงสะท้อน วาดทับแคปซูลให้ดูเหมือนอยู่หลังกระจก
  c.strokeStyle = 'rgba(255,243,226,.5)';
  c.lineWidth = 2.5;
  c.beginPath(); c.arc(cx, 62, 44, 0, Math.PI * 2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.2)';
  c.beginPath(); c.ellipse(cx - 17, 45, 11, 18, -0.5, 0, Math.PI * 2); c.fill();

  // ตัวตู้
  c.fillStyle = '#E8637F';
  c.beginPath(); c.roundRect(cx - 46, 99, 92, 64, 14); c.fill();
  c.fillStyle = 'rgba(255,255,255,.16)';
  c.beginPath(); c.roundRect(cx - 46, 99, 92, 8, 6); c.fill();

  // ช่องรับของ
  c.fillStyle = '#5A1B2E';
  c.beginPath(); c.roundRect(cx - 20, 132, 40, 24, 8); c.fill();

  // ปุ่มหมุน เข็มหมุนตามเวลาและสะบัดแรงตอนสั่น
  c.fillStyle = '#FFD97A';
  c.beginPath(); c.arc(cx, 118, 10.5, 0, Math.PI * 2); c.fill();
  c.save();
  c.translate(cx, 118);
  c.rotate(t * 0.02 + shake * 7);
  c.strokeStyle = '#A9701A';
  c.lineWidth = 3.4;
  c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.stroke();
  c.restore();

  // หัวใจสองข้าง
  c.fillStyle = 'rgba(255,255,255,.45)';
  for (const dx of [-33, 33]) {
    c.beginPath();
    c.arc(cx + dx - 2.7, 116, 2.9, 0, Math.PI * 2);
    c.arc(cx + dx + 2.7, 116, 2.9, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(cx + dx - 5.4, 117.6); c.lineTo(cx + dx, 124); c.lineTo(cx + dx + 5.4, 117.6);
    c.closePath(); c.fill();
  }

  if (anim > 0) drawCapsuleDrop(c, cx, anim);

  c.restore();
}

/** แคปซูลหนึ่งลูก split 0 = ปิดสนิท 1 = สองซีกแยกจากกันสุด */
function drawCapsule(c, x, y, r, split) {
  const gap = split * 10;
  c.fillStyle = '#FFC93C';
  c.beginPath(); c.arc(x, y - gap, r, Math.PI, 0); c.fill();
  c.fillStyle = '#FF7FAE';
  c.beginPath(); c.arc(x, y + gap, r, 0, Math.PI); c.fill();
  if (split < 0.25) {
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath(); c.arc(x - r * 0.32, y - r * 0.38, r * 0.28, 0, Math.PI * 2); c.fill();
  }
}

/**
 * ไทม์ไลน์การเปิด p = 0 ถึง 1
 *   0.00-0.34 ยังไม่โผล่ ตู้กำลังหมุนปั่นแคปซูลอยู่ข้างบน
 *   0.34-0.70 แคปซูลหล่นลงช่อง เร่งความเร็วแบบของตกจริง (k กำลังสอง)
 *   0.70-1.00 ฝาแยกออก พร้อมวงแสงระเบิดกับประกายกระจาย
 */
function drawCapsuleDrop(c, cx, p) {
  if (p < 0.34) return;

  if (p < 0.7) {
    const k = (p - 0.34) / 0.36;
    drawCapsule(c, cx, 96 + k * k * 48, 9, 0);
    return;
  }

  const k = (p - 0.7) / 0.3;
  drawCapsule(c, cx, 144, 9, k);

  c.save();
  c.globalAlpha = (1 - k) * 0.9;
  c.strokeStyle = '#FFF6D8';
  c.lineWidth = 3.5 * (1 - k) + 1;
  c.beginPath(); c.arc(cx, 144, 9 + k * 42, 0, Math.PI * 2); c.stroke();

  c.fillStyle = '#FFE9A8';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const rad = 10 + k * 34;
    const sr = (1 - k) * 3.2;
    c.beginPath();
    c.arc(cx + Math.cos(a) * rad, 144 + Math.sin(a) * rad * 0.7, sr, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

const pct = (n) => Math.round(n * 100) + '%';

// ── ตู้กาช่า — ตู้เดียวสองช่อง ──────────────────────────────
//
// จุดประสงค์ของหน้านี้คือ "ตัดสินใจว่าจะสุ่มไหม" ไม่ใช่ "ดูของทั้งตู้"
// จึงโชว์ทีละชิ้นตัวใหญ่ ๆ ให้เห็นชัดว่ากำลังลุ้นอะไรอยู่ ส่วนกระดานรวมว่า
// ตู้นี้มีอะไรบ้างแยกไปหน้ารายการ (#gListPanel) ซึ่งเข้าจากปุ่ม "ดูอื่นๆ"
//
// สองช่องใช้ทั้งกรอบส่อง ปุ่มสุ่ม ตารางอัตรา และกล่องผลร่วมกันหมด
// ต่างกันแค่ "แหล่งข้อมูล" กับ "กระเป๋าเงิน" — ทุกฟังก์ชันในบล็อกนี้จึงอ่าน gTab
// แล้วแตกสองทางในที่เดียว ไม่ใช่ก๊อปหน้าทั้งหน้าไปเป็นชุดที่สอง

// ช่องสุ่มสมบัติปิดไว้ (ผู้ใช้ 5 พ.ย. 2026) — เปิดที่สกินเสมอ · ปุ่มแท็บซ่อนใน index.html
const GACHA_TREASURE_ON = false;
let gTab = 'skin';   // ช่องที่เปิดอยู่: 'treasure' | 'skin'
let heroId = null;       // ชุดที่กำลังส่อง (ช่องสกิน)
let tHeroId = null;      // สมบัติที่กำลังส่อง (ช่องสมบัติ)

/**
 * ทับสิ่งที่วาดไปแล้วให้กลายเป็นเงาทึบ
 *
 * ใช้ source-atop แทน ctx.filter เพราะ filter ยังไม่มีใน Safari รุ่นก่อน 16.4
 * ซึ่งถ้าไม่รองรับมันจะ "เงียบ ๆ ไม่ทำอะไร" แปลว่าชุดที่ยังไม่ได้จะโชว์เต็มสี
 * บนเครื่องพวกนั้น — เฉลยของที่ควรปิดไว้ทั้งหมดโดยไม่มีใครรู้ตัว
 * ส่วน source-atop เป็นของพื้นฐานที่มีมาตั้งแต่ต้น และให้เงาที่คมกว่าด้วย
 */
function silhouette(c, w, h) {
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(24,10,38,.93)';
  c.fillRect(0, 0, w, h);
  c.restore();
}

// ── ข้อมูลของช่องที่เปิดอยู่ ──
// ทุกที่ที่ต้อง "รู้ว่าตอนนี้กำลังพูดถึงสมบัติหรือชุด" ให้ผ่านตัวช่วยพวกนี้เท่านั้น
// ถ้าปล่อยให้แต่ละฟังก์ชันเช็ค gTab เองแล้วไปเรียกของโมดูลตรง ๆ
// วันที่เพิ่มช่องที่สามจะต้องไล่แก้ทุกจุดในไฟล์แทนที่จะแก้แค่ตรงนี้
const gIsT = () => gTab === 'treasure';
// ตู้สกินที่เลือกอยู่ (1 ตู้ = 1 สกิน S · gacha.js MACHINES — ผู้ใช้ 8 ธ.ค. 2026) — เลือกจากการ์ดตั๋ว/ลูกศรป้าย
let gMachine = MACHINES[0].id;
// ภาพตั๋ว/โทเคน (render/item-art.js — ชุดเดียวกับ Item Lab) โหลดตอนเปิดหน้าตู้ครั้งแรก ไม่ถ่วงหน้าแรก · null = ยังไม่มา
let gItemArt = null;
const itemSvg = (id) => gItemArt?.ITEMS.find((x) => x.id === id)?.svg({ anim: false }) || '';
const gPool = () => (gIsT() ? TREASURES : machinePool(gMachine));
const gGot = (id) => (gIsT() ? ownsTreasure(id) : isOwned(id));
const gHeroId = () => (gIsT() ? tHeroId : heroId);

function setHeroId(id) {
  if (gIsT()) tHeroId = id;
  else heroId = id;
}

/** ราคาต่อครั้ง จำนวนครั้งของปุ่มใบที่สอง และกระเป๋าที่จ่าย — คนละช่องคนละกระเป๋า */
const gCost = () => (gIsT() ? T_GACHA.cost : OUTFIT_COST);
const gMulti = () => (gIsT() ? T_GACHA.multi : MULTI_PULLS);
const gWallet = () => (gIsT() ? getGems() : getGold());
/** บรรทัดข้อความใต้ปุ่มสุ่ม — ช่องสกินแบบใหม่มีของตัวเองในป้ายโปรโมท */
const gMsg = () => document.getElementById(gIsT() ? 'gachaMsg' : 'gpMsg');

// ── ช่องสกิน: ป้ายโปรโมทสกินระดับ S (แบบของผู้ใช้ 15 ต.ค.) ──
// ป้าย = ตู้ที่เลือก (แยกตู้ 8 ธ.ค. 2026 — ไม่สลับเองแล้ว) · ลูกศร/ปัด = เปลี่ยนตู้ (ภาพจางสลับสองผ้าใบ) · แตะรูป = หน้ารายละเอียด
// รูปวาดด้วยตัววาดเวทีหน้ารายละเอียด (od-stage) — ฉากประจำสกิน + น้องตัวที่เลือกยืนท่าแอ็ค วาดครั้งเดียวต่อขนาด เก็บไว้
// ตำแหน่งน้องหลบตู้หัวแมวที่ทับขอบขวาของป้าย
const PROMO_T = 600;   // เวลาของท่าแอ็คที่ถ่ายเป็นรูป (ท่าหลัก ไม่ใช่ช่วงขยิบตา)
const gpArts = [document.getElementById('gpArtA'), document.getElementById('gpArtB')];
const promoCache = new Map();
let promoI = 0;
let promoFront = 0;
let promoTimer = 0;
// ── รูปป้ายที่แอดมินอัปโหลดเอง (หลังบ้าน แท็บ "ป้ายตู้กาช่า" · supabase/gacha-promo.sql — ผู้ใช้ขอ 18 ต.ค.) ──
// มีรูปอย่างน้อยหนึ่งรูป = ป้ายใช้รูปพวกนี้เรียงตามลำดับ (ครอบตัดตามที่จัดไว้) เปลี่ยนทุก interval วินาที
// ไม่มีรูป / อ่านไม่ได้ = ป้ายเดิม (ชุดระดับ S ทีละชุด) · จำรายการล่าสุดไว้ในเครื่อง เปิดตู้ครั้งหน้าขึ้นทันทีไม่ต้องรอเน็ต
const PROMO_CACHE_KEY = 'cookie-runner:gacha-promos';
let promoCustom = (() => {
  try { const c = JSON.parse(localStorage.getItem(PROMO_CACHE_KEY) || 'null'); return c && Array.isArray(c.slides) ? c : null; } catch { return null; }
})();
let promoSyncAt = 0;
async function syncPromos() {
  if (Date.now() - promoSyncAt < 60_000) return;
  promoSyncAt = Date.now();
  const got = await fetchGachaPromos();
  if (!got) return;   // อ่านไม่ได้ = คงของเดิม
  if (JSON.stringify(got) === JSON.stringify(promoCustom)) return;
  promoCustom = got;
  try { localStorage.setItem(PROMO_CACHE_KEY, JSON.stringify(got)); } catch {}
  promoCache.clear();
  promoI = 0;
  paintPromo.started = false;
  if (!gachaPanel.classList.contains('hidden') && !gIsT()) paintPromo(0);
}
const promoUrlImgs = new Map();
/** รูปป้ายจากลิงก์ (โหลดครั้งเดียว) — โหลดเสร็จแล้ววาดป้ายใหม่ · คืน null ถ้ายังไม่พร้อม */
function promoUrlImg(url) {
  let im = promoUrlImgs.get(url);
  if (!im) {
    im = new Image();
    im.decoding = 'async';
    im.onload = () => { promoCache.clear(); if (!gachaPanel.classList.contains('hidden') && !gIsT()) paintPromo(0); };
    im.src = url;
    promoUrlImgs.set(url, im);
  }
  return im.complete && im.naturalWidth ? im : null;
}
/**
 * รายการบนป้าย = ตู้ละหนึ่งแผ่น เรียงตาม MACHINES (ตำแหน่ง promoI = ตู้ที่เลือก · ผู้ใช้ 8 ธ.ค. 2026)
 * ตู้ที่แอดมินมีรูปป้ายลิงก์กับสกินของตู้ = ใช้รูปนั้น (แผ่นแรกที่ลิงก์) · ไม่มี = วาดสกิน S ของตู้
 * ชื่อ: title ที่ตั้งไว้ · null = ชื่อชุด · '' = ไม่โชว์
 */
const promoList = () => MACHINES.map((m) => {
  const p = promoCustom?.slides?.find((s) => s.outfit === m.id);
  return p ? { id: 'promo:' + p.id, custom: p, name: p.title ?? outfitById(m.id).name } : outfitById(m.id);
});
// รูปโปรโมทจริงที่ผู้ใช้ทำมา (public/promo/) — ชุดที่มีรูปใช้รูปนี้ ชุดที่ยังไม่มีวาดจากตัววาดเวที
// cx = จุดกลางตัวน้องในรูป (สัดส่วนความกว้าง) — จัดให้ตรงกลางพื้นที่ป้ายแบบเดียวกับรูปที่วาดเอง
const PROMO_IMG = { sweet: { src: 'promo/promo-sweet.jpg', cx: 0.47 } };
const promoImgs = {};
function promoImg(id) {
  const P = PROMO_IMG[id];
  if (!P) return null;
  let im = promoImgs[id];
  if (!im) {
    im = promoImgs[id] = new Image();
    im.onload = () => { promoCache.clear(); if (!gachaPanel.classList.contains('hidden') && !gIsT()) paintPromo(0); };
    im.src = import.meta.env.BASE_URL + P.src;
  }
  return im.complete && im.naturalWidth ? im : null;
}

/** วาดรูปโปรโมทของชุด o ลงผ้าใบ cv (ขนาดตามที่แสดงจริง) — false = ยังไม่มีขนาด (แผงยังไม่ขึ้นจอ) */
function drawPromoArt(cv, o) {
  const banner = cv.parentElement, machine = document.getElementById('gpMachine');
  const w = banner.clientWidth, h = banner.clientHeight;
  if (!w || !h) return false;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  // ขอบซ้ายของตู้ในป้าย (พิกเซลผ้าใบ) — น้องอยู่ค่อนกลางป้าย (ผู้ใช้ขอ 15 ต.ค.) แต่ตัวไม่มุดเข้าใต้ตู้
  const mL = Math.max(0, machine.offsetLeft + machine.offsetWidth * 0.1 - banner.offsetLeft) * dpr;
  const ov = Math.round(Math.max(0, W - mL));
  const skin = getSkin();
  if (o.custom) {
    // รูปของแอดมิน: ปูเต็มป้ายตามค่าครอบตัด (สูตรเดียวกับตัวอย่างในหลังบ้าน — src/crop.js)
    const pic = promoUrlImg(o.custom.image);
    banner.classList.toggle('loading', !pic);   // อุ้งเท้าโหลดรูป (style.css) จนกว่ารูปจะมา
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    if (pic) {
      const r = cropRect(pic.naturalWidth, pic.naturalHeight, W, H, o.custom.crop);
      c.drawImage(pic, r.x, r.y, r.w, r.h);
    } else {
      // ระหว่างโหลดรูป: พื้นไล่สีชมพู-ม่วงแบบป้ายว่าง (ไม่ปล่อยกรอบโปร่ง)
      const g = c.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#FFC6DD');
      g.addColorStop(1, '#C8A8FF');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    return true;
  }
  banner.classList.remove('loading');
  const key = o.id + '|' + skin.id + '|' + W + 'x' + H + '|' + Math.round(ov);
  let img = promoCache.get(key);
  if (!img) {
    if (promoCache.size > 24) promoCache.clear();
    img = document.createElement('canvas');
    img.width = W;
    img.height = H;
    const pic = promoImg(o.id);
    const act = cat2Act(o.id);
    if (pic) {
      // ปูเต็มป้าย (cover) ให้ตัวน้องในรูปอยู่ที่ 47% ของป้าย เท่าที่ขอบรูปยังคลุมป้ายได้
      const k = Math.max(W / pic.naturalWidth, H / pic.naturalHeight), iw = pic.naturalWidth * k, ih = pic.naturalHeight * k;
      const x = Math.min(0, Math.max(W - iw, W * 0.47 - PROMO_IMG[o.id].cx * iw));
      img.getContext('2d').drawImage(pic, x, (H - ih) / 2, iw, ih);
    } else drawOdScene(img.getContext('2d'), W, H, {
      id: o.id, skin: { ...skin, outfit: o }, high: true,
      mode: act ? 'act' : 'idle', f: 0, tBase: PROMO_T, from: null,
    }, { u: Math.max((H / 250) * 0.7, Math.min((H / 250) * 1.16, (mL - W * 0.47) / 60)), cx: W * 0.47, gy: H * 0.93 });   // กลางป้าย · ครึ่งตัวฝั่งขวา ~60 หน่วย ไม่เลยขอบตู้
    promoCache.set(key, img);
  }
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  c.drawImage(img, 0, 0);
  return true;
}

/** ชื่อสกินบนป้ายไม่เกินสองบรรทัดทุกจอ (ผู้ใช้ขอ) — ยังเกินก็ย่อตัวอักษรทีละนิดจนลง */
function fitPromoName() {
  const el = document.getElementById('gpName');
  el.style.fontSize = '';
  let size = parseFloat(getComputedStyle(el).fontSize);
  const line = parseFloat(getComputedStyle(el).lineHeight) || size * 1.18;
  for (let i = 0; i < 12 && el.offsetHeight > line * 2.3 && size > 10; i++) {
    size *= 0.92;
    el.style.fontSize = size + 'px';
  }
}

/** โชว์ชุดถัดไป (step ±1) หรือวาดชุดเดิมใหม่ (step 0 — เปิดหน้า/ขนาดเปลี่ยน) แล้วนับเวลาเปลี่ยนรอบใหม่ */
function paintPromo(step = 0) {
  const list = promoList();
  if (!list.length) return;
  // ป้าย = ตู้ที่เลือก (ลำดับเดียวกับ MACHINES) — วาดใหม่/เปิดหน้า: ตามตู้ที่เลือกไว้ · ลูกศร/ปัด: เปลี่ยนตู้
  if (step === 0) promoI = Math.max(0, MACHINES.findIndex((m) => m.id === gMachine));
  promoI = (promoI + step + list.length) % list.length;
  const o = list[promoI];
  if (gMachine !== MACHINES[promoI].id) {
    gMachine = MACHINES[promoI].id;
    setMsg(document.getElementById('gpMsg'), '');
  }
  paintMachine();
  const slot = step ? 1 - promoFront : promoFront;
  if (!drawPromoArt(gpArts[slot], o)) return;
  gpArts[slot].classList.add('on');
  if (slot !== promoFront) gpArts[promoFront].classList.remove('on');
  promoFront = slot;
  document.getElementById('gpName').textContent = o.name;
  document.getElementById('gpName').dataset.text = tr(o.name || '');   // ขอบขาวด้านหลัง (style.css .gp-name::before) — ข้อความเดียวกับตัวหน้า
  fitPromoName();
  document.getElementById('gpOpen').setAttribute('aria-label', o.name ? 'ดูรายละเอียด ' + o.name : 'ป้ายโปรโมท');
  // ไม่สลับเองแล้ว — ป้ายคือ "ตู้ที่เลือก" เปลี่ยนเองแล้วกดสุ่มผิดตู้ได้ (แยกตู้ 8 ธ.ค. 2026)
  clearTimeout(promoTimer);
}

/**
 * ทุกอย่างที่ขึ้นกับตู้ที่เลือก: การ์ดตั๋ว (ใบที่เลือกเรือง + จำนวนตั๋ว) · ป้ายโทเคน x/30 · ราคาบนปุ่มสุ่ม (ตั๋ว/ทอง)
 * เรียกจาก paintPromo ทุกครั้ง (เปิดหน้า เปลี่ยนตู้ สุ่มเสร็จ แลกโทเคน)
 */
function paintMachine() {
  const m = machineById(gMachine);
  for (const b of document.querySelectorAll('#gTickets .gtk')) {
    const on = b.dataset.skin === m.id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const n = ticketCount(b.dataset.skin);
    const badge = b.querySelector('.gtk-n');
    if (badge) {
      badge.textContent = '×' + n;
      badge.classList.toggle('zero', !n);
    }
  }
  const have = tokenCount(m.id);
  const tok = document.getElementById('gpTok');
  tok.querySelector('b').textContent = Math.min(have, 999) + '/' + TOKEN_NEED;
  tok.querySelector('.gp-tok-bar i').style.width = Math.min(100, (have / TOKEN_NEED) * 100) + '%';
  tok.classList.toggle('full', exchangeState(m.id) === 'ok');
  // ช่องตั๋วข้างแถบเพชร/ทอง: ภาพตั๋วของตู้ที่เลือก + จำนวนตั๋ว (ทั้งแถวบนที่ยืมจากหน้าแรกและกระเป๋าของหน้าตู้เอง)
  for (const id of ['tkTop', 'tkGacha']) {
    const num = document.getElementById(id);
    num.textContent = ticketCount(m.id).toLocaleString('en-US');
    const ic = num.previousElementSibling;
    if (gItemArt && ic.dataset.t !== m.ticket) { ic.innerHTML = itemSvg(m.ticket); ic.dataset.t = m.ticket; }
  }
  // ปุ่มแลกโทเคนล่างคอลัมน์ เรืองทอง + จุดทอง เมื่อมีตู้ไหนก็ได้ที่โทเคนครบแลกได้
  document.getElementById('tokSwap').classList.toggle('ready', MACHINES.some((x) => exchangeState(x.id) === 'ok'));
  tok.setAttribute('aria-label', tr('โทเคน') + ' ' + have + '/' + TOKEN_NEED + ' · ' + tr('แลกโทเคน'));
  const art = tok.querySelector('.gp-tok-art');
  if (gItemArt && art.dataset.tok !== m.token) {
    art.innerHTML = itemSvg(m.token);
    art.dataset.tok = m.token;
  }
  // ราคาบนปุ่มสุ่ม: มีตั๋วพอทั้งรอบ = โชว์ตั๋ว ×n แทนเหรียญ
  for (const [id, n] of [['gpPull1', 1], ['gpPull5', gMulti()]]) {
    const btn = document.getElementById(id);
    const pay = payment(m.id, n);
    const cur = btn.querySelector('.cur');
    cur.className = 'cur ' + (pay.by === 'ticket' ? 'tkt' : 'coin');
    cur.innerHTML = pay.by === 'ticket' && gItemArt ? itemSvg(pay.key === RAINBOW ? 'rainbowTicket' : m.ticket) : '';
    btn.querySelector('b').textContent = pay.by === 'ticket' ? '×' + n : pay.cost.toLocaleString('en-US');
  }
  paintPullAfford();
  buildOdds();   // หัวตาราง + อัตราของตู้ที่เลือก
}
new ResizeObserver(() => { if (!gachaPanel.classList.contains('hidden') && !gIsT()) paintPromo(0); })
  .observe(document.querySelector('.gp-banner'));

// ── ตู้กาช่าหัวแมว (src/render/gumball.js) ──
// ขยับน่ารัก ๆ ตลอด (หัวโยก ตากะพริบ/ขยิบ หางกระดิก แคปซูลโยก อุ้งเท้าเคาะ หัวใจลอย — ผู้ใช้ขอ 15 ต.ค.)
// ชิ้นนิ่งวาดเป็นภาพครั้งเดียวต่อขนาด (createGumball) ทุกเฟรมแค่แปะภาพ + ของชิ้นเล็ก · วาดแค่ 30 ภาพ/วิ พอสำหรับท่าช้า ๆ
// ตอนสั่น/แคปซูลกำลังหล่น (กดสุ่ม) วาดทุกเฟรม ให้การสั่นไม่หน่วง
const GM_MS = 1000 / 30;
const gm = { parts: null, key: '', last: 0, t0: performance.now() };
function paintGumball(now = performance.now()) {
  const cv = document.getElementById('gpMachine');
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  const anim = gachaShake > 0 || pullProgress > 0;
  if (!anim && now - gm.last < GM_MS) return;
  gm.last = now;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  const k = Math.min(W / GUMBALL.W, H / GUMBALL.H), ox = (W - GUMBALL.W * k) / 2, oy = H - GUMBALL.H * k;
  const key = W + 'x' + H;
  if (gm.key !== key) {
    gm.parts = createGumball(k);
    gm.key = key;
  }
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  const sx = gachaShake > 0 ? (Math.random() - 0.5) * gachaShake * 10 * k : 0;
  const sy = gachaShake > 0 ? (Math.random() - 0.5) * gachaShake * 7 * k : 0;
  c.setTransform(k, 0, 0, k, ox + sx, oy + sy);
  drawGumballFrame(c, gm.parts, (now - gm.t0) / 1000, pullProgress);
}

/** วาดของชิ้นที่กำลังส่องลงกรอบซ้าย ทีละชิ้นเท่านั้น */
function drawShow() {
  const pool = gPool();
  if (!pool.length) return;

  const item = pool.find((x) => x.id === gHeroId()) || pool[0];
  setHeroId(item.id);

  const got = gGot(item.id);
  const badge = document.getElementById('showTier');
  const cat = document.getElementById('showCat');
  const emoji = document.getElementById('showEmoji');
  const bonus = document.getElementById('showBonus');

  // ชื่อกับคำอธิบายโชว์แม้ยังไม่ได้ — เป็นข้อมูลที่คนยังไม่มีต้องใช้ตัดสินใจ
  // ว่าจะลุ้นต่อไหม ส่วนที่ปิดไว้คือ "ได้แล้วหรือยัง" ซึ่งบอกด้วยความจางของรูป
  document.getElementById('showName').textContent = item.name;
  document.getElementById('showNote').textContent = item.note;

  cat.classList.toggle('hidden', gIsT());
  emoji.classList.toggle('hidden', !gIsT());
  // กรอบรูปเปลี่ยนสีตามระดับ ผู้เล่นจึงรู้ว่ากำลังส่องของหายากแค่ไหนตั้งแต่ยังไม่อ่านป้าย
  document.querySelector('.show-face').className =
    'show-face ' + (item.rarity || '') + (got ? '' : ' locked');

  if (gIsT()) {
    emoji.textContent = item.emoji;

    // ป้ายสมบัติเป็นรูปตราเหมือนการ์ดในหน้าสมบัติ สายตาจึงหาที่เดิมได้
    // ใช้ element เดียวกับสาขาชุดข้างล่าง แค่ยัดรูปคนละใบ
    badge.className = 'tier-badge as-sign ' + item.rarity;
    badge.replaceChildren(tierSign(item.rarity));
    badge.style.display = '';

    // ฤทธิ์คิดจากขั้นที่ตีบวกไว้จริง ไม่ใช่ขั้น 0 ตายตัว
    // ไม่งั้นคนที่ตีบวกไปแล้วจะเห็นตัวเลขต่ำกว่าที่ตัวเองได้จริง
    bonus.textContent = effectText(item, treasureLevel(item.id));
    bonus.style.display = '';
  } else {
    startShowAnim();

    // ป้ายของชุดเป็น "รูปตรา" ส่วนป้ายของสมบัติ (อีกสาขาของ if ข้างบน) ยังเป็นตัวย่อ
    // ใช้ element เดียวกันได้เพราะสองสาขาเขียนทับลูกของมันคนละแบบเสมอ
    // (สาขาสมบัติใช้ textContent ซึ่งล้างลูกเดิมให้อยู่แล้ว)
    // .as-sign ถอดทรงแคปซูลทิ้ง เหลือแค่รูปลอย
    const sign = tierSign(item.rarity);
    badge.className = 'tier-badge as-sign ' + (item.rarity || '');
    badge.replaceChildren(...(sign ? [sign] : []));
    badge.style.display = sign ? '' : 'none';

    // ค่าที่ชุดให้จริง ๆ — อ่านจาก foodBonus ของชุดตรง ๆ ไม่ได้เขียนค้างไว้
    // ตัวเลขนี้คือเหตุผลเดียวที่ระดับสูงมีค่ากว่าระดับกลาง จึงต้องเห็นตั้งแต่ก่อนสุ่ม
    bonus.textContent = item.foodBonus > 0
      ? '+' + item.foodBonus.toLocaleString('en-US') + ' ต่อของกิน 1 ชิ้น'
      : '';
    bonus.style.display = item.foodBonus > 0 ? '' : 'none';
  }
}

// ── น้องในกรอบส่องชุดขยับได้ ──────────────────────────────────
//
// เดิมวาดครั้งเดียวเป็นรูปยืนนิ่ง ตอนนี้วาดใหม่ทุกเฟรมตอนหน้ากาช่าช่องสกินเปิดอยู่:
// หายใจ หางแกว่ง กะพริบตาตลอด แล้วทุก ~3 วินาทีเล่นท่าหนึ่งจากชุดท่าหน้าแรก
// (src/home-moves.js — ท่าเดียวกับตอนแตะน้อง จึงไม่มีท่าชุดที่สองให้ดูแล)
// ชุดที่ใส่ตามท่าไปเองเพราะวาดด้วยตัววาดตัวเดียวกัน
//
// ตัดท่านอนลอยออก — มันลอยพ้นกรอบ 150px ไปครึ่งตัว
// ลูปหยุดเองทันทีที่หน้าปิดหรือสลับไปช่องสมบัติ ไม่มีงานวาดค้างอยู่เบื้องหลัง
const SHOW_MOVES = HOME_MOVES.filter((m) => m.id !== 'float');
const SHOW_SIZE = 150;
let showAnim = null;

function startShowAnim() {
  if (showAnim) return;
  const cat = document.getElementById('showCat');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cat.width = SHOW_SIZE * dpr;
  cat.height = SHOW_SIZE * dpr;
  showAnim = { t: 60, move: null, mt: 0, wait: 70, last: null, prev: performance.now(), dpr, raf: 0 };
  showAnim.raf = requestAnimationFrame(stepShowAnim);
}

function stepShowAnim(now) {
  const A = showAnim;
  if (!A) return;
  if (gachaPanel.classList.contains('hidden') || gIsT()) {
    showAnim = null;
    return;
  }
  // เวลาเป็นเฟรมที่ 60fps เหมือนหน้าแรก — จอ 120Hz จึงไม่เร่งท่าเป็นสองเท่า
  const dt = Math.min(3, (now - A.prev) / (1000 / 60));
  A.prev = now;
  A.t += dt;
  if (A.move) {
    A.mt += dt;
    if (A.mt >= A.move.dur) {
      A.last = A.move.id;
      A.move = null;
      A.wait = 150 + Math.random() * 90;
    }
  } else if ((A.wait -= dt) <= 0) {
    const pool = SHOW_MOVES.filter((m) => m.id !== A.last);
    A.move = pool[Math.floor(Math.random() * pool.length)];
    A.mt = 0;
  }

  // วาดไม่เกิน 60 ครั้ง/วิ (เครื่องอ่อน 30) — จอ 120Hz ไม่ต้องวาดตัวน้องเวกเตอร์ซ้ำสองเท่า (เวลาท่าเดินตามจริงอยู่แล้ว)
  const item = now - (A.drawAt || 0) >= 1000 / (catStride() > 1 ? 30 : 60) - 2 ? gPool().find((x) => x.id === gHeroId()) : null;
  if (item) {
    A.drawAt = now;
    const cat = document.getElementById('showCat');
    const c = cat.getContext('2d');
    c.setTransform(A.dpr, 0, 0, A.dpr, 0, 0);
    c.clearRect(0, 0, SHOW_SIZE, SHOW_SIZE);
    const S = 2.05;
    const shape = A.move ? A.move.shape(A.mt) : null;
    const lift = (shape?.lift || 0) * S;
    drawCatAuto(c, 75, 138 - lift, S, { ...getSkin(), outfit: item }, A.t,
      shape ? { pose: A.move.id, k: 1, shape } : null);
    if (!gGot(item.id)) silhouette(c, SHOW_SIZE, SHOW_SIZE);
  }
  A.raf = requestAnimationFrame(stepShowAnim);
}

/**
 * ตารางอัตราออกใต้ปุ่ม ! — สร้างจากค่าจริงของช่องที่เปิดอยู่เสมอ
 *
 * เดิมอัตราของตู้สมบัติกางเป็นชิปอยู่กลางหน้าตลอดเวลา ซึ่งเป็นข้อมูลที่ดูครั้งเดียว
 * แล้วจำได้ ไม่ควรกินที่ถาวรแข่งกับของที่ผู้เล่นมาดูจริง ๆ คือของกับปุ่มสุ่ม
 * ย้ายมาซ่อนใต้ปุ่ม ! ท่าเดียวกับตู้ชุด สองช่องจึงหาอัตราได้จากที่เดียวกัน
 */
function buildOdds() {
  const row = (cls, label, value) =>
    '<div class="odds-row ' + cls + '"><i></i><span>' + label + '</span><b>' + value + '</b></div>';

  document.getElementById('gachaOdds').innerHTML = gIsT()
    ? Object.values(T_RARITY).map((r) => row(r.key, r.name, pct(r.rate))).join('')
      + '<div class="odds-note">ได้ซ้ำ คืนเพชร ' + T_GACHA.dupeGems + '</div>'
    // ข้อความไทยล้วน — ตัวเฝ้าภาษา (i18n.js) แปลโหนดข้อความให้เอง · ชื่อชุดเป็นค่าคงที่ในโค้ด ไม่ใช่ข้อความผู้เล่น
    : '<div class="odds-head">' + outfitById(gMachine).name + '</div>'
      + MACHINE_ODDS.map((o) => (o.kind === 'skin'
        ? row('high', 'สกินระดับ S ของตู้นี้', pctFine(o.rate))
        : o.kind === 'a'
          ? row('normal', 'สกินระดับ A', pctFine(o.rate))
          : row('token', 'โทเคน ×' + o.n, pctFine(o.rate)))).join('')
      + '<div class="odds-note"><span>สะสมโทเคนครบ ' + TOKEN_NEED + ' อัน แลกสกิน S ของตู้นี้ได้</span><br>'
      + '<span>ได้ชุดซ้ำ คืนทอง ' + DUPE_REFUND.toLocaleString('en-US') + '</span></div>';
}
/** เปอร์เซ็นต์ละเอียดถึงทศนิยม (0.5% · 2.5%) — pct() ปัดเป็นจำนวนเต็ม ใช้กับอัตราตู้แยกไม่ได้ */
const pctFine = (n) => +(n * 100).toFixed(2) + '%';

function refreshGacha() {
  refreshGold();
  buildGTickets();

  const t = gIsT();
  gachaPanel.classList.toggle('skin-mode', !t);   // ช่องสกิน = ป้ายโปรโมท + ตู้หัวแมว (style.css .gacha-promo)
  document.getElementById('tabTreasure').classList.toggle('on', t);
  document.getElementById('tabSkin').classList.toggle('on', !t);
  document.getElementById('gachaMore').textContent = t ? 'ดูสมบัติอื่นๆ' : 'ดูของในตู้นี้';
  document.getElementById('gachaHint').textContent =
    t ? 'เปิดหีบด้วยเพชรชมพู' : 'หมุนตู้ด้วยเหรียญทอง';

  // หีบกับตู้หมุนอยู่ในกรอบเดียวกัน โผล่ทีละอันตามช่องที่เลือก
  document.getElementById('tgChest').classList.toggle('hidden', !t);
  document.getElementById('gachaMachine').classList.toggle('hidden', t);

  document.getElementById('ownedCount').textContent = t ? treasureCount() : gPool().filter((o) => isOwned(o.id)).length;   // ของในตู้นี้ที่มีแล้ว
  document.getElementById('totalCount').textContent = gPool().length;

  // ราคากับสกุลเงินบนปุ่มมาจากค่าจริง ไม่ได้พิมพ์ค้างไว้ใน HTML
  const cost = gCost();
  const multi = gMulti();
  const p1 = document.getElementById('pull1');
  const p5 = document.getElementById('pull5');

  for (const btn of [p1, p5]) btn.querySelector('.cur').className = 'cur ' + (t ? 'gem' : 'coin');
  p1.querySelector('b').textContent = cost.toLocaleString('en-US');
  p5.querySelector('b').textContent = (cost * multi).toLocaleString('en-US');
  p5.querySelector('small').textContent = multi + ' ครั้ง!';
  // ราคาบนปุ่มของช่องสกิน (ตั๋ว/ทองตามตู้) — paintMachine() ผ่าน paintPromo() ข้างล่าง
  if (!t) document.getElementById('gpPull5').querySelector('small').textContent = multi + ' ครั้ง';
  paintPullAfford();

  buildOdds();
  if (t) drawShow();
  else paintPromo();   // ช่องสกิน: paintMachine() สร้างตารางอัตราของตู้ที่เลือกซ้ำให้เอง
}

/**
 * เปิด/ปิดปุ่มสุ่มตามเงินที่มีตอนนี้
 *
 * ── ทำไมแยกออกมาแล้วเรียกจาก refreshGold ด้วย ──
 * เดิมเช็คแค่ตอนวาดหน้าตู้ (refreshGacha) พอเงินเปลี่ยนทีหลังระหว่างเปิดตู้อยู่
 * (ซิงก์จากคลาวด์ รับจดหมาย เช็คอินรายวัน) ตัวเลขบนหัวหน้าอัปเดตแล้ว แต่ปุ่มยังค้างสถานะเก่า
 * — มีเพชร 1,050 แต่ปุ่ม 3 ครั้ง (450) ยังเทากดไม่ได้ จนกว่าจะออกแล้วเข้าตู้ใหม่
 * ตอนนี้ทุกครั้งที่ตัวเลขเงินขยับ ปุ่มตัดสินใหม่ตามไปด้วยเสมอ
 *
 * ระหว่างฝาหีบกำลังเปิด (chestTimer) ต้องปิดไว้ทั้งคู่ — ตอนจบ doTPull เรียก refreshGacha เอง
 */
function paintPullAfford() {
  const p1 = document.getElementById('pull1');
  const p5 = document.getElementById('pull5');
  if (gIsT() && chestTimer) {
    p1.disabled = p5.disabled = true;
    return;
  }
  const cost = gCost();
  const money = gWallet();
  p1.disabled = money < cost;
  p5.disabled = money < cost * gMulti();
  if (!gIsT()) {
    // ช่องสกิน: มีตั๋วพอ = กดได้เสมอ · ไม่มีตั๋ว = ต้องมีทองพอ
    const can = (n) => { const pay = payment(gMachine, n); return pay.by === 'ticket' || getGold() >= pay.cost; };
    document.getElementById('gpPull1').disabled = !can(1);
    document.getElementById('gpPull5').disabled = !can(gMulti());
  }
}

// ── กล่องผลสุ่ม ──
// ใช้ร่วมกันทั้งสองช่อง คลุมทั้งการ์ดไว้ จึงต้องมีทางปิดของตัวเองเสมอ

function closeResult() {
  document.getElementById('gachaResult').classList.add('hidden');
  document.getElementById('gotRow').innerHTML = '';
  // ริบบิ้นต้องล้างด้วย ไม่งั้นชิ้นที่ยังตกไม่จบจะค้างอยู่ในกล่องที่ปิดไปแล้ว
  // แล้วโผล่ค้างกลางอากาศตอนเปิดกล่องรอบหน้า
  document.getElementById('gotConfetti').innerHTML = '';
}

/** ใส่การ์ดลงกล่องผล เหลื่อมกันทีละใบให้ใบหายากมีจังหวะให้สังเกตว่าเรืองแสง */
function pushGotCard(box, cls, html, fill) {
  const card = document.createElement('div');
  card.className = 'got-card ' + cls;
  card.innerHTML = html;
  fill(card);
  card.style.setProperty('--d', (box.children.length * 0.11).toFixed(2) + 's');
  box.appendChild(card);
}

// สีริบบิ้น — ชุดเดียวกับแคปซูลในตู้กาช่า กล่องผลจึงดูเป็นของที่ออกมาจากตู้ใบนั้นจริง ๆ
const CONFETTI = ['#FFC93C', '#FF8FB0', '#8DF3EA', '#C77DFF', '#9DE86F', '#FF8A5C'];

/**
 * โปรยริบบิ้นฉลองหนึ่งชุด
 *
 * สร้างชิ้นใหม่ทุกครั้งแทนการรีสตาร์ตแอนิเมชันของชิ้นเดิม เพราะการรีสตาร์ต
 * ต้องถอดคลาสแล้วบังคับ reflow แล้วใส่กลับ ซึ่งพลาดง่ายและได้ผลไม่เหมือนกันทุกเบราว์เซอร์
 * ส่วนนี่ทิ้งของเก่าแล้วขึ้นใหม่หมด จึงเริ่มจากศูนย์เสมอแน่นอน
 *
 * ค่าสุ่มทุกตัวส่งผ่าน custom property ให้ CSS เป็นคนใช้ ตัว JS จึงไม่ต้องรู้จัก
 * ท่าแอนิเมชันเลย อยากเปลี่ยนทางตกหรือความเร็วก็แก้ที่ @keyframes ที่เดียว
 */
function burstConfetti(boxId = 'gotConfetti') {
  const box = document.getElementById(boxId);
  box.innerHTML = '';

  for (let i = 0; i < 26; i++) {
    const bit = document.createElement('i');
    bit.style.background = CONFETTI[i % CONFETTI.length];
    bit.style.setProperty('--x', (Math.random() * 100).toFixed(1) + '%');
    bit.style.setProperty('--sx', (Math.random() * 60 - 30).toFixed(0) + 'px');
    bit.style.setProperty('--r', Math.floor(Math.random() * 360) + 'deg');
    // หน่วงไม่เท่ากันเป็นเหตุผลเดียวที่มันดูเป็นการโปรย ไม่ใช่แถบสีที่ร่วงพร้อมกันทั้งแถว
    bit.style.setProperty('--d', (Math.random() * 0.55).toFixed(2) + 's');
    bit.style.setProperty('--t', (1.4 + Math.random() * 1.1).toFixed(2) + 's');
    bit.style.setProperty('--w', (5 + Math.random() * 5).toFixed(1) + 'px');
    bit.style.setProperty('--h', (9 + Math.random() * 8).toFixed(1) + 'px');
    box.appendChild(bit);
  }
}

/** หัวเรื่องบอกผลรวมในบรรทัดเดียว ผู้เล่นจึงรู้ทันทีว่ารอบนี้คุ้มไหมก่อนไล่ดูทีละใบ */
function openResult(fresh, word, quiet = false) {
  const box = document.getElementById('gotRow');
  box.innerHTML = '';
  document.getElementById('gotTitle').textContent =
    fresh > 0 ? 'ได้' + word + 'ใหม่ ' + fresh + ' ชิ้น!' : 'ได้รับ!';
  document.getElementById('gachaResult').classList.remove('hidden');
  burstConfetti();
  // เสียงดีใจมาคู่กับริบบิ้นเสมอ ทั้งสองอย่างคือ "การฉลอง" ก้อนเดียวกัน
  //
  // หน่วงไว้นิดเพราะผู้เรียกเพิ่งยิงเสียงบอกระดับของที่ได้ (bonus/kibble) ไปหมาด ๆ
  // ถ้าออกพร้อมกันจะกลายเป็นเสียงก้อนเดียวที่ฟังไม่ออกว่าเป็นอะไร
  // เว้นให้หัวเสียงแรกผ่านไปก่อน แล้วเสียงแมวจึงอ่านเป็น "ปฏิกิริยาดีใจ" ต่อจากนั้น
  if (!quiet) setTimeout(() => sfx.cheer(), 200);   // มีวิดีโอเปิดตัวเล่นทับ = ไม่ยิงเสียงดีใจซ้อนเสียงวิดีโอ
  return box;
}

function showOutfitResults(results, quiet = false) {
  const box = openResult(results.filter((r) => r.kind === 'outfit' && r.isNew).length, 'ชุด', quiet);

  for (const r of results) {
    // โทเคนของตู้ — ช่องละก้อนตามที่สุ่มได้ (×1 ×3 ×5 ×8 ×10) · ไม่มีกรอบการ์ด (ผู้ใช้ 8 ธ.ค. 2026): ภาพโทเคน + ตัวคูณ
    // ซ้อนเอียง 1/2/3 ชิ้นตามขนาดก้อน (หน้าตาเดียวกับหน้า "ของที่มีในตู้นี้") · ก้อน 8 ขึ้นไปมีแสงพาสเทลฟุ้งข้างหลัง
    if (r.kind === 'token') {
      const copies = r.n >= 8 ? 3 : r.n >= 3 ? 2 : 1;
      pushGotCard(box, 'tok' + (r.n >= 8 ? ' big' : ''),
        '<span class="got-tok-art" aria-hidden="true"><span class="gl-tok-stack c' + copies + '"></span></span><b></b>',
        (card) => {
          card.querySelector('b').textContent = '×' + r.n;
          card.querySelector('.gl-tok-stack').innerHTML = Array.from({ length: copies }, () => '<span class="gl-tok-one">' + itemSvg(r.token) + '</span>').join('');
          card.setAttribute('aria-label', 'โทเคน ×' + r.n);
        });
      continue;
    }
    if (r.kind === 'gold') {
      pushGotCard(box, 'gold',
        '<span class="coin big" aria-hidden="true"></span><b></b><small>เหรียญทอง</small>',
        (card) => {
          card.querySelector('b').textContent = '+' + r.gold.toLocaleString('en-US');
        });
      continue;
    }

    // การ์ดแบบเดียวกับหน้าชุดแมวในคลังน้อง — รูปการ์ดที่อัปโหลดจากหลังบ้าน + ชื่อ (ผู้ใช้ 5 พ.ย. 2026)
    // ของใหม่ไม่มีป้าย (เอา "ใหม่!" ออกตามที่ผู้ใช้ขอ) · ได้ซ้ำ = เม็ดทอง "ซ้ำ [เหรียญ] +1,200" ใต้ชื่อ
    const o = r.outfit;
    pushGotCard(box, 'got-oc ' + o.rarity + (r.isNew ? '' : ' dupe'),
      '<span class="oc-art"><canvas></canvas></span><b></b>'
        + (r.isNew ? '' : '<small class="got-dupe"><span>ซ้ำ</span><i class="coin" aria-hidden="true"></i><span class="amt"></span></small>'),
      (card) => {
        // ป้ายระดับติดมุมบนเหมือนการ์ดในหน้าเลือกชุด สายตาจึงหาที่เดิมได้
        const sign = tierSign(o.rarity);
        if (sign) card.appendChild(sign);

        card.querySelector('b').textContent = o.name;
        const amt = card.querySelector('.amt');
        if (amt) amt.textContent = '+' + DUPE_REFUND.toLocaleString('en-US');

        paintOutfitArt(card.querySelector('canvas'), getSkin(), o);
      });
  }
}

function showTreasureResults(results) {
  const box = openResult(results.filter((r) => r.isNew).length, 'สมบัติ');

  for (const g of results) {
    const t = g.treasure;
    pushGotCard(box, t.rarity + (g.isNew ? '' : ' dupe'),
      '<span class="t-emoji big"></span><b></b><small></small>',
      (card) => {
        card.appendChild(tierSign(t.rarity));
        card.querySelector('.t-emoji').textContent = t.emoji;
        card.querySelector('b').textContent = t.name;
        card.querySelector('small').textContent = g.isNew ? 'ใหม่!' : '+' + g.gems + ' เพชร';
      });
  }
}

// ── หีบสมบัติ ──
// ฝาค่อย ๆ เปิดก่อน แล้วการ์ดค่อยโผล่ ไม่งั้นแอนิเมชันเปิดฝาไม่มีใครได้เห็นสักเฟรม
// ทั้งที่มันคือเหตุผลเดียวที่หีบมีอยู่ — ต้องรู้สึกว่า "เปิดหีบ" ไม่ใช่ "กดปุ่มแล้วมีของ"
const CHEST_OPEN_MS = 430;
let chestTick = 0;
let chestOpen = 0;      // 0 = ปิด, 1 = เปิดสุด
let chestTarget = 0;
let chestTimer = 0;     // จับเวลาช่วง "ฝากำลังเปิด" ก่อนการ์ดจะโผล่

/** สุ่มสมบัติด้วยเพชร */
function doTPull(times) {
  // ฝายังเปิดอยู่ = ยังไม่จบรอบก่อน กดซ้ำตอนนี้จะหักเพชรสองรอบแต่เห็นผลรอบเดียว
  if (chestTimer) return;

  const msg = document.getElementById('gachaMsg');
  const r = pullTreasure(times);
  if (!r.ok) {
    setMsg(msg, 'เพชรไม่พอ ขาดอีก ' + r.need.toLocaleString('en-US'), true);
    return;
  }
  recordPulls(times);   // นับหลังหักเพชรสำเร็จ ไม่ใช่ตอนกด — กดแล้วเพชรไม่พอไม่นับ

  unlockAudio();
  sfx.potion();
  setMsg(msg, r.back ? 'ได้ซ้ำ คืนเพชร ' + r.back.toLocaleString('en-US') : '');
  closeResult();

  // ปิดปุ่มไว้ระหว่างฝากำลังเปิด แล้วให้ refreshGacha() ตอนจบเป็นคนตัดสินใหม่
  // ว่าเปิดปุ่มไหนได้บ้างตามเพชรที่เหลือจริง
  document.getElementById('pull1').disabled = true;
  document.getElementById('pull5').disabled = true;

  chestTarget = 1;
  clearTimeout(chestTimer);
  chestTimer = setTimeout(() => {
    chestTimer = 0;
    chestTarget = 0;   // ฝาปิดกลับเอง พร้อมรับรอบถัดไปโดยไม่ต้องออกจากหน้า

    if (r.results.some((x) => x.isNew && x.treasure.rarity === 'legend')) sfx.bonus();
    else sfx.kibble();

    // ได้ของใหม่ก็เด้งกรอบส่องไปที่ชิ้นล่าสุด ผู้เล่นจะได้เห็นเต็มตาทันที
    const fresh = r.results.filter((x) => x.isNew).pop();
    if (fresh) tHeroId = fresh.treasure.id;

    showTreasureResults(r.results);
    refreshGacha();
    refreshHome();
  }, CHEST_OPEN_MS);
}

// ── ฉากเปิดกาช่าแบบ Cinematic ──
// กดสุ่มสกิน → ฉากเต็มเวที: น้องส้มเกาะขอบ โผล่หัว มองหา กระโดดม้วนตัวกอดแคปซูล สปอยล์ระดับ (S ทอง / A+เหรียญทอง ชมพูขาว)
// → รอผู้เล่นแตะ (ไม่แตะไม่เปิด) → กระชากฝา แสงขาวเต็มจอ → เผยกล่องผล (revealPull) แล้วฉากจางออก
// ผลสุ่มออกมาจาก pull() ก่อนเริ่มฉากเสมอ ฉากเป็นแค่การเผย · สุ่ม 5 ครั้ง = ฉากเดียวตามรางวัลดีสุด
// ตัวในฉาก = น้องส้มขนล้วนเสมอ (ไม่ขึ้นกับแมว/ชุดที่ผู้เล่นใช้)
const CINE_SKIN = { ...SKINS[0], sex: 'm', outfit: null };
let cineMod = null;             // โหลดไฟล์ฉากตอนเปิดหน้าตู้ (ไฟล์แยก ไม่ถ่วงหน้าแรก)
const loadCine = () => (cineMod ??= import('./render/gacha-cine.js'));
let cineRun = null;             // ฉากที่กำลังเล่น { C, m, last }

async function playCine(results) {
  let m;
  try { m = await loadCine(); }
  catch {
    // โหลดฉากไม่ได้ (เน็ตหลุดกลางทาง) — กลับไปใช้แคปซูลหล่นแบบเดิม ผลยังโผล่ตามปกติ
    cineMod = null;
    gachaShake = 1;
    pullProgress = 0.0001;
    return;
  }
  const box = document.getElementById('gachaCine');
  const cv = document.getElementById('gachaCineCv');
  const tier = results.some((r) => r.kind === 'outfit' && r.outfit.rarity === 'high') ? 's' : 'a';
  const run = cineRun = { C: m.createCine({ tier, skin: CINE_SKIN }), m, last: performance.now() };
  box.classList.remove('hidden', 'fade');
  const ctx = cv.getContext('2d');
  const frame = (now) => {
    if (cineRun !== run) return;
    // ขนาดผืนตามกล่องจริงทุกเฟรม (หมุนจอ/ย่อหน้าต่างกลางฉากก็ไม่เบี้ยว) · ความคมสูงสุด 2 เท่า
    const d = Math.min(2, devicePixelRatio || 1);
    const w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const dt = Math.min(3, ((now - run.last) / 1000) * 60);
    run.last = now;
    const ev = m.stepCine(run.C, dt);
    for (const e of ev) { const k = m.CINE_SFX[e]; if (k) sfx[k]?.(); }
    if (w && h) m.drawCine(ctx, w, h, run.C);
    if (ev.includes('done')) { endCine(true); return; }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** จบฉาก: reveal = เผยกล่องผลใต้จอขาวแล้วจางฉากออก · false = ปิดทิ้งทันที (ออกจากหน้าตู้กลางฉาก) */
function endCine(reveal) {
  if (!cineRun) return;
  cineRun = null;
  const box = document.getElementById('gachaCine');
  if (!reveal) { box.classList.add('hidden'); return; }
  revealPull();
  box.classList.add('fade');
  setTimeout(() => { if (!cineRun) box.classList.add('hidden'); }, 480);
  gachaMagic.kick();   // พื้นหลังร้านพักไว้ระหว่างฉาก — ปลุกกลับ
}

document.getElementById('gachaCineCv').addEventListener('pointerdown', () => {
  if (cineRun) cineRun.m.tapCine(cineRun.C);
});
document.getElementById('gachaCineSkip').addEventListener('click', () => {
  if (cineRun) cineRun.m.skipCine(cineRun.C);
});

/** สุ่มชุดด้วยเหรียญทอง — ผลรอจนฉากเปิดกาช่าจบถึงจะโผล่ (ดู playCine / revealPull) */
function doOPull(times) {
  if (pullProgress > 0 || cineRun || pullPending) return;   // กันกดรัวระหว่างแอนิเมชันยังไม่จบ

  const res = pull(times, gMachine);
  if (!res.ok) {
    setMsg(gMsg(),
      'ทองไม่พอ ขาดอีก ' + res.need.toLocaleString('en-US'), true);
    return;
  }
  recordPulls(times);

  unlockAudio();
  setMsg(gMsg(), '');
  pullPending = res.results;

  closeResult();
  refreshGacha();
  refreshHome();
  playCine(res.results);          // ฉากเปิดกาช่า — จบแล้วเรียก revealPull เอง
}

function doPull(times) {
  if (gIsT()) doTPull(times);
  else doOPull(times);
}

/** เรียกตอนแคปซูลแตกพอดี — เสียงกับการ์ดจึงมาพร้อมกับภาพ */
function revealPull() {
  const results = pullPending;
  pullPending = null;
  if (!results) return;

  // ได้ของระดับสูงอย่างน้อยหนึ่งชิ้น = เสียงใหญ่ ไม่งั้นเสียงเก็บของธรรมดา
  if (results.some((r) => r.kind === 'outfit' && r.outfit.rarity === 'high')) sfx.bonus();
  else sfx.kibble();

  // ได้ของใหม่ก็เด้งกรอบส่องไปที่ตัวล่าสุดเลย ผู้เล่นจะได้เห็นเต็มตัวทันที
  // ว่าที่เพิ่งปลดล็อกไปหน้าตาเป็นยังไง ไม่ต้องไปไล่หาเองในหน้ารายการ
  const fresh = results.filter((r) => r.kind === 'outfit' && r.isNew).pop();
  if (fresh) heroId = fresh.outfit.id;

  const reveals = skinRevealIds(results);
  showOutfitResults(results, reveals.length > 0);
  playSkinReveals(reveals);
  // เก็บประวัติขึ้นคลาวด์ถ้าต่ออยู่ — ล้มเหลวก็ไม่กระทบการเล่น
  import('./net/sync.js').then((m) => m.recordPulls(results)).catch(() => {});
  // ทองที่เพิ่งได้ต้องขึ้นแถบบนทันทีพร้อมการ์ด ไม่ใช่รอเปิดพาเนลใหม่
  refreshGacha();
  refreshHome();
}

/** เลิกทุกอย่างที่ค้างอยู่กลางคัน — ใช้ทั้งตอนสลับช่องและตอนปิดหน้า */
// ── โชว์ท่าเปิดตัวสกินระดับ S ตอนสุ่มได้ (ผู้ใช้ 5 พ.ย. 2026) ──
// สุ่มได้ชุดระดับ S ที่มีท่าเปิดตัว = โชว์เต็มเวทีทับหน้ารับรางวัลทันที (โชว์แค่ท่าเปิดตัว ไม่ใช่หน้ารายละเอียดชุด)
//   ชุดที่อัดวิดีโอไว้ (OD_VIDEOS) = เล่นวิดีโอ · ชุดอื่น/เล่นวิดีโอไม่ได้ (ประหยัดแบต iPhone) = วาดสดแทน (ตัววาดเดียวกับหน้ารายละเอียดชุด)
//   เสียงท่าเปิดตัวยิงจากเกมตามเฟรม (ไฟล์วิดีโอไม่มีเสียง) · หยุดเพลงพื้นหลังระหว่างโชว์ (แบบหน้ารายละเอียดชุด)
//   จบท่าเปิดตัวแล้วยืนท่าแอ็คต่อ · "แตะเพื่อดูรางวัล" ข้างล่าง · แตะ = กลับหน้ารับรางวัล (ได้หลายชุด = แตะไปชุดถัดไป)
// พรีเซนเตอร์ = ตัวประจำร้าน (odShopCast — แบบหน้ารายละเอียดที่เปิดจากตู้)
const gsv = document.getElementById('gachaSvid');
const gsvVideo = document.getElementById('gachaSvidVideo');
const gsvCv = document.getElementById('gachaSvidCv');
let gsvQueue = [];
let gsvHintT = 0;
let rv = null;          // { id, skin, mode, f, tBase, from, last, vid, vplay, vStart, drawAt }
let rvRAF = 0;
let rvMusicOff = false;
const RV_VIDEO_WAIT = 2500;
/** ชุดระดับ S ในผลสุ่มที่มีท่าเปิดตัว (ไม่ซ้ำ ตามลำดับที่ได้) */
function skinRevealIds(results) {
  const ids = results.filter((r) => r.kind === 'outfit' && r.outfit.rarity === 'high').map((r) => r.outfit.id);
  return [...new Set(ids)].filter((id) => cat2Intro(id));
}
function playSkinReveals(ids) {
  gsvQueue = ids.slice();
  if (!gsvQueue.length) return;
  if (!rvMusicOff) { holdMusic('reveal'); rvMusicOff = true; setSfxBoost(OD_SFX_BOOST); }
  nextSkinReveal();
}
function rvVoices(f0, f1) {
  for (const [f, v] of cat2Intro(rv.id).voices || []) if (f0 < f && f1 >= f) sfx[v]?.();
}
function rvToAct() {
  const fs = Math.min(rv.f, cat2Intro(rv.id).dur);
  rv.from = odIntroAt(rv.id, fs);
  rv.tBase = 600 + fs;
  rv.f = 0;
  rv.mode = cat2Act(rv.id) ? 'act' : 'idle';
}
function rvVideoOff() {
  if (rv) rv.vplay = false;
  gsvVideo.classList.remove('on');
  if (!gsvVideo.paused) gsvVideo.pause();
}
function rvDraw() {
  const r = gsv.getBoundingClientRect();
  if (!r.width || !r.height) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (gsvCv.width !== W || gsvCv.height !== H) { gsvCv.width = W; gsvCv.height = H; }
  const ctx = gsvCv.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawOdScene(ctx, W, H, { id: rv.id, skin: rv.skin, high: true, mode: rv.mode, f: rv.f, tBase: rv.tBase, from: rv.from },
    rv.vid ? odGeoCover(W, H, rv.vid) : odGeo(W, H));
}
function rvFrame(now) {
  if (!rv) { rvRAF = 0; return; }
  rvRAF = requestAnimationFrame(rvFrame);
  const df = Math.max(0, Math.min(4, ((now - rv.last) / 1000) * 60));
  rv.last = now;
  if (rv.vplay) {
    if (gsvVideo.classList.contains('on')) {
      const f0 = rv.f, dur = cat2Intro(rv.id).dur;
      rv.f = Math.min(dur, gsvVideo.currentTime * 60);
      rvVoices(f0, rv.f);
      if (!gsvVideo.ended && rv.f < dur) return;
      rv.f = dur;
      rvToAct();
      rvDraw();
      rvVideoOff();
      return;
    }
    if (now - rv.vStart < RV_VIDEO_WAIT) { rvDraw(); return; }   // ยังโหลด: ค้างเฟรมแรก
    rvVideoOff();   // โหลดช้า/เล่นไม่ได้ = วาดสดต่อจากเฟรมเดิม
  }
  const f0 = rv.f;
  rv.f += df;
  if (rv.mode === 'intro') {
    rvVoices(f0, rv.f);
    if (rv.f >= cat2Intro(rv.id).dur) rvToAct();
  }
  if (now - (rv.drawAt || 0) < 1000 / (catStride() > 1 ? 30 : 60) - 2) return;
  rv.drawAt = now;
  rvDraw();
}
function nextSkinReveal() {
  const id = gsvQueue.shift();
  if (!id) { closeSkinReveal(); return; }
  fadeSfx(0.05);
  const cast = odShopCast(id);
  rv = {
    id, skin: { ...skinById(OD_CASTS[cast].skin), outfit: outfitById(id) },
    mode: 'intro', f: 0, tBase: 600, from: null, last: performance.now(), vid: null, vplay: false, vStart: 0, drawAt: 0,
  };
  gsv.classList.remove('hidden', 'fade', 'hint');
  clearTimeout(gsvHintT);
  gsvHintT = setTimeout(() => gsv.classList.add('hint'), 900);
  rvVideoOff();
  if (OD_VIDEOS[id]?.casts?.includes(cast)) {
    const r = gsv.getBoundingClientRect();
    rv.vid = odVideoPick(id, r.width || 16, r.height || 9);
    rv.vplay = true;
    rv.vStart = performance.now();
    gsvVideo.src = import.meta.env.BASE_URL + odVideoSrc(id, rv.vid, cast);
    gsvVideo.muted = true;   // ไฟล์ไม่มีเสียง (เสียงยิงจากเกม) — เงียบไว้ เบราว์เซอร์จึงยอมเล่นเองได้
    gsvVideo.currentTime = 0;
    gsvVideo.play().catch(() => rvVideoOff());
  }
  rvDraw();
  if (!rvRAF) rvRAF = requestAnimationFrame(rvFrame);
}
/** ปิดโชว์ — now = ปิดทันที (ออกจากหน้าตู้) · ไม่งั้นจางออกแล้วโปรยริบบิ้นฉลองอีกรอบบนหน้ารับรางวัล */
function closeSkinReveal(now = false) {
  gsvQueue = [];
  clearTimeout(gsvHintT);
  rvVideoOff();
  rv = null;
  cancelAnimationFrame(rvRAF);
  rvRAF = 0;
  if (rvMusicOff) { rvMusicOff = false; fadeSfx(0.25); setSfxBoost(1); releaseMusic('reveal'); }
  if (gsv.classList.contains('hidden')) return;
  const done = () => {
    gsv.classList.add('hidden');
    gsv.classList.remove('fade', 'hint');
    gsvVideo.removeAttribute('src');
    gsvVideo.load();
  };
  if (now) { done(); return; }
  gsv.classList.add('fade');
  setTimeout(done, 320);
  if (!document.getElementById('gachaResult').classList.contains('hidden')) {
    burstConfetti();
    setTimeout(() => sfx.cheer(), 150);
  }
}
gsv.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  if (gsvQueue.length) nextSkinReveal();
  else closeSkinReveal();
});
// วิดีโอขึ้นภาพแรกแล้วค่อยโชว์ทับผ้าใบ (ก่อนหน้านั้นผ้าใบวาดเฟรมแรกของท่าไว้ ภาพเดียวกัน)
gsvVideo.addEventListener('playing', () => { if (rv?.vplay) gsvVideo.classList.add('on'); });
gsvVideo.addEventListener('error', () => { if (rv?.vplay) rvVideoOff(); });

function resetGachaAnim() {
  closeSkinReveal(true);
  endCine(false);
  pullProgress = 0;
  pullPending = null;
  gachaShake = 0;
  clearTimeout(chestTimer);
  chestTimer = 0;
  chestOpen = 0;
  chestTarget = 0;
  closeResult();
  document.getElementById('oddsPop').classList.add('hidden');
  document.getElementById('tokPop').classList.add('hidden');
  tokConfirm.cancel?.();   // กล่องยืนยันการแลกค้างอยู่ = ถือว่ายกเลิก
}

function setTab(tab) {
  if (gTab === tab) return;
  gTab = tab;
  // ของที่ค้างจากช่องก่อนต้องไม่ตามข้ามมา ไม่งั้นแคปซูลจะไปแตกอยู่บนหีบ
  resetGachaAnim();
  setMsg(document.getElementById('gachaMsg'), '');
  setMsg(document.getElementById('gpMsg'), '');
  refreshGacha();
}

/** ชิ้นที่เปิดมาแล้วควรส่องก่อน คือชิ้นที่ยังไม่ได้ — นั่นคือของที่ยังต้องลุ้น */
function pickFirstHero(tab) {
  const keep = gTab;
  gTab = tab;
  if (gHeroId() === null) {
    const pool = gPool();
    setHeroId((pool.find((x) => !gGot(x.id)) || pool[0] || {}).id ?? null);
  }
  gTab = keep;
}

// ── เปิดซ้อนในหน้าเมือง (src/embed.js · town/gacha-here.js · ผู้ใช้ 24 ธ.ค. 2026) ──
let embedLeaving = false;
/** ปุ่มกลับ: ส่งของที่สุ่มได้ขึ้นคลาวด์ให้เสร็จก่อน แล้วบอกหน้าเมืองให้ปิด · ช้าเกิน 2.5 วิ = ปิดให้ก่อน ส่งต่อเบื้องหลัง */
async function leaveEmbed() {
  if (embedLeaving || cineRun) return;
  embedLeaving = true;
  resetGachaAnim();
  const saving = TRIAL ? Promise.resolve(true) : import('./net/sync.js').then((m) => m.pushUntilSaved()).catch(() => false);
  const r = await Promise.race([saving, new Promise((go) => setTimeout(() => go('slow'), 2500))]);   // true ส่งสำเร็จ · false ส่งไม่ได้ · 'slow' ยังส่งอยู่
  stopMusic();
  tellTown('gacha-close', { saved: r !== 'slow', ok: r === true });
  embedLeaving = false;
  if (r === 'slow') saving.then((ok) => tellTown('gacha-saved', { ok }));
}
function startEmbed() {
  const show = () => {
    showGacha(true, 'skin');
    if (TRIAL) setMsg(gMsg(), 'โหมดทดลอง · ชุดที่ได้ลองใส่ในเมืองได้ แต่ไม่เก็บเข้าบัญชี');
    startMusic();
    requestAnimationFrame(() => requestAnimationFrame(() => tellTown('gacha-ready')));
    const t = setInterval(() => { if (gachaPanel.classList.contains('hidden')) clearInterval(t); else if (audioLive()) { clearInterval(t); tellTown('gacha-music'); } }, 250);
  };
  setTownAudio(true);   // ใช้ระดับเสียงชุดของเมือง
  closeAllPanels();
  show();
  window.addEventListener('message', (e) => { if (e.source === window.parent && e.origin === location.origin && e.data?.type === 'gacha-show') show(); });
  for (const ev of ['pointerdown', 'touchend']) document.addEventListener(ev, () => { if (!audioLive()) { unlockAudio(); startMusic(); } }, { capture: true, passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || gachaPanel.classList.contains('hidden')) return;
    if (['gachaCine', 'gachaSvid', 'tokPop', 'gachaResult', 'oddsPop'].every((id) => document.getElementById(id).classList.contains('hidden'))) leaveEmbed();
  });
}
function backFromGacha() {
  if (EMBED) leaveEmbed();
  else showGacha(false);
}

function showGacha(on, tab) {
  gachaPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) {
    if (tab) gTab = tab;
    if (!GACHA_TREASURE_ON) gTab = 'skin';
    resetGachaAnim();
    loadCine().catch(() => { cineMod = null; });   // โหลดฉากเปิดกาช่ารอไว้ก่อนผู้เล่นกดสุ่ม
    setMsg(document.getElementById('gachaMsg'), '');
    setMsg(document.getElementById('gpMsg'), '');
    pickFirstHero('treasure');
    pickFirstHero('skin');
    refreshGacha();
    syncPromos();   // รูปป้ายจากหลังบ้าน (ไม่รอ — ได้แล้ววาดใหม่เอง)
  } else {
    // ปิดพาเนลกลางแอนิเมชัน: ล้างสถานะทิ้ง ไม่งั้นเปิดกลับมาเจอผลเก่าเด้งขึ้นเอง
    // ของที่สุ่มได้ถูกบันทึกไปตั้งแต่ตอนกดแล้ว จึงไม่มีอะไรหาย
    resetGachaAnim();
  }
}

// ── หน้ารายการของทั้งตู้ ────────────────────────────────────
//
// ตอบคำถาม "ตู้นี้มีอะไรบ้าง" ซึ่งกรอบส่องทีละชิ้นตอบไม่ได้
// ที่ยังไม่ได้โชว์เป็นเงา/ขาวดำ ไม่ใช่ซ่อนทิ้ง — ถ้าซ่อน ผู้เล่นจะไม่มีทางรู้ว่า
// ยังเหลืออะไรให้ลุ้น ซึ่งเป็นเหตุผลเดียวที่จะกดสุ่มต่อ

const gListPanel = document.getElementById('gListPanel');

function buildGList() {
  const grid = document.getElementById('glGrid');
  grid.innerHTML = '';

  const t = gIsT();
  // ช่องสกิน = "ของที่มีในตู้นี้" (ผู้ใช้ 8 ธ.ค. 2026): สกิน S ของตู้ → สกินระดับ A → โทเคนทุกขนาดก้อน (ต่อท้าย)
  document.getElementById('glTitle').textContent = t ? 'สมบัติในตู้นี้' : 'ของที่มีในตู้นี้';
  document.getElementById('glOwned').textContent = t ? treasureCount() : gPool().filter((o) => isOwned(o.id)).length;   // ของในตู้นี้ที่มีแล้ว
  document.getElementById('glTotal').textContent = gPool().length;

  // สกิน: การ์ดแบบเดียวกับหน้าชุดแมวในคลังน้อง (.oc-card — ผู้ใช้ขอ 16 ต.ค.) · สมบัติ: การ์ดเดิม
  grid.classList.toggle('oc-grid', !t);
  if (!t) syncOutfitCards();   // รูปการ์ดจากหลังบ้าน (ไม่รอ — ได้แล้ววาดการ์ดใหม่เอง)
  const pool = gPool();
  const order = t ? pool : [...pool.filter((o) => o.rarity === 'high'), ...pool.filter((o) => o.rarity !== 'high'), GL_TOKENS];
  for (const item of order) {
    if (item === GL_TOKENS) {
      const m = machineById(gMachine);
      for (const o of MACHINE_ODDS.filter((x) => x.kind === 'token').sort((a, b) => a.n - b.n)) grid.appendChild(glTokenCard(m, o.n));
      continue;
    }
    const got = gGot(item.id);
    if (!t) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'oc-card' + (item.rarity === 'high' ? ' s' : '') + (got ? '' : ' locked');
      card.innerHTML = '<span class="oc-art"><canvas></canvas></span><b></b>';
      card.querySelector('b').textContent = item.name;
      paintOutfitArt(card.querySelector('canvas'), getSkin(), item);
      card.addEventListener('click', () => {
        unlockAudio();
        sfx.fish();
        setHeroId(item.id);
        openOutfitDetail(item.id, gListPanel, gPool().map((x) => x.id));
      });
      grid.appendChild(card);
      continue;
    }
    const card = document.createElement('button');
    card.className = 'skin-card ' + (got ? '' : 'locked ')
      + (item.id === gHeroId() ? 'on ' : '')
      + (t ? 't-card ' + item.rarity : 'outfit-card' + (item.rarity === 'high' ? ' high' : ''));

    if (t) {
      card.innerHTML = '<span class="t-emoji"></span><b></b>';
      card.querySelector('.t-emoji').textContent = item.emoji;
      card.appendChild(tierSign(item.rarity));
    } else {
      card.innerHTML = '<canvas width="96" height="96"></canvas><b></b>';
      // "ขนล้วน" ไม่มีระดับ tierSign() จึงคืน null แล้วการ์ดใบนั้นไม่มีป้าย
      const sign = tierSign(item.rarity);
      if (sign) card.appendChild(sign);
      // วาดแมวตัวที่เลือกอยู่ใส่ชุดใบนี้จริง ๆ ไม่ใช่หุ่นกลาง
      paintMini(card.querySelector('canvas'), 96,
        (c) => drawCatAuto(c, 55, 88, 1.5, { ...getSkin(), outfit: item }, 60));
    }
    card.querySelector('b').textContent = item.name;

    // สกิน: แตะแล้วเปิดหน้ารายละเอียดชุด (หน้าเดียวกับในคลังน้อง) ปุ่มล่างใส่ชุด / ไปสุ่มกัน!
    // สมบัติ: พากลับไปส่องใบนั้นในหน้าตู้เหมือนเดิม
    card.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      setHeroId(item.id);
      if (!t) { openOutfitDetail(item.id, gListPanel); return; }
      showGList(false);
    });

    grid.appendChild(card);
  }
  markScrollable(grid);
}

/** ป้ายแทนตำแหน่ง "แถวโทเคน" ในลำดับการ์ดของหน้า "ของที่มีในตู้นี้" */
const GL_TOKENS = {};
/**
 * โทเคนหนึ่งขนาดก้อน (×1 ×3 ×5 ×8 ×10) — ไม่มีกรอบการ์ด (ผู้ใช้ 8 ธ.ค. 2026): ภาพโทเคนลอยกลางช่อง + ตัวคูณใต้ภาพ · กดไม่ได้
 * ก้อนใหญ่ขึ้น = โทเคนซ้อนกันหลายชิ้นขึ้น (1 / 2 / 3 ชิ้น) · ภาพยังไม่โหลด = buildGTickets สร้างหน้าใหม่ให้เอง
 */
function glTokenCard(m, n) {
  const card = document.createElement('div');
  card.className = 'gl-tok';
  const copies = n >= 8 ? 3 : n >= 3 ? 2 : 1;
  card.innerHTML = '<span class="gl-tok-art"><span class="gl-tok-stack c' + copies + '">'
    + Array.from({ length: copies }, () => '<span class="gl-tok-one">' + itemSvg(m.token) + '</span>').join('')
    + '</span></span><b class="gl-tok-n">×' + n + '</b>';
  card.setAttribute('aria-label', 'โทเคน ×' + n);
  return card;
}

function showGList(on) {
  if (on) {
    buildGList();
    swapPanel(gachaPanel, gListPanel);
  } else {
    swapPanel(gListPanel, gachaPanel);
    refreshGacha();
  }
}

/** ถ้วยรางวัลบนแท่นสามขั้น ใช้เป็นไอคอนปุ่มอันดับ */
/**
 * ไอคอนพรสวรรค์ — ไพ่สองใบซ้อนเอียง ใบหน้ามีรอยเท้าแมว มีประกายดาวลอยข้าง ๆ
 *
 * วาดในกรอบ 76 แล้วให้ paintFitted ขยายเต็มกรอบเอง เหมือนไอคอนอื่นในแถว
 * ใบหลังม่วง ใบหน้าชมพู — สองสีจึงอ่านเป็น "ไพ่หลายใบ" ไม่ใช่ป้ายแผ่นเดียว
 */
function drawTalentCards(c) {
  // วาดตัวไพ่แล้วค้างพิกัดที่หมุนไว้ ให้คนเรียกวาดลายบนหน้าไพ่ต่อ แล้ว restore เอง
  const card = (cx, cy, rot, top, bottom) => {
    c.save();
    c.translate(cx, cy);
    c.rotate(rot);
    const g = c.createLinearGradient(0, -24, 0, 24);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    c.fillStyle = g;
    c.strokeStyle = '#FFE49B';
    c.lineWidth = 2.6;
    c.beginPath();
    c.roundRect(-16, -23, 32, 46, 6);
    c.fill();
    c.stroke();
    // เส้นขอบในบาง ๆ ให้ดูเป็นไพ่ที่พิมพ์กรอบไว้ ไม่ใช่กระดาษเปล่า
    c.strokeStyle = 'rgba(255,255,255,.45)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.roundRect(-11.5, -18.5, 23, 37, 3.5);
    c.stroke();
  };

  // ใบหลัง
  card(29, 40, -0.26, '#B78CFF', '#6A3FC4');
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath();
  c.arc(0, 0, 4.2, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // ใบหน้า: รอยเท้าแมว อุ้งใหญ่หนึ่ง นิ้วเล็กสี่
  card(45, 38, 0.2, '#FFB3D9', '#FF6FAE');
  c.fillStyle = '#FFFFFF';
  c.beginPath();
  c.ellipse(0, 4, 6.2, 5.2, 0, 0, Math.PI * 2);
  c.fill();
  for (const [x, y] of [[-7, -3], [-2.6, -7.4], [2.6, -7.4], [7, -3]]) {
    c.beginPath();
    c.ellipse(x, y, 2.3, 2.8, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();

  // ประกายดาวสองดวง ลอยนอกไพ่ = "พลังพิเศษ"
  const star = (x, y, r) => {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const k = i % 2 ? r * 0.38 : r;
      c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    c.closePath();
    c.fill();
  };
  c.fillStyle = '#FFE49B';
  star(62, 14, 6.5);
  c.fillStyle = 'rgba(255,243,226,.85)';
  star(14, 62, 4.2);
}

// ── กระดานคะแนน ────────────────────────────────────────────

function rankNote(html) {
  document.getElementById('rankList').innerHTML =
    '<p class="rank-note">' + html + '</p>';
}

// ด่านที่กำลังดูอันดับ — เริ่มที่ด่านที่เล่นอยู่ทุกครั้งที่เปิดหน้า สลับดูด่านอื่นได้จากแถบซ้าย
// แยกจากด่านที่เล่น (setStage) โดยตั้งใจ: แค่อยากดูอันดับ ไม่ได้อยากเปลี่ยนด่าน
let rankStageId = null;
// กดสลับด่านรัว ๆ แล้วเน็ตตอบกลับไม่เรียงลำดับ — วาดเฉพาะคำตอบของครั้งล่าสุด
let rankReq = 0;

/** แถบเลือกด่านด้านซ้าย: รูปฉากย่อ + ชื่อด่าน */
function buildRankStages() {
  const box = document.getElementById('rankStages');
  box.innerHTML = '';
  for (const st of STAGES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    const on = st.id === rankStageId;
    b.className = 'rank-stage' + (on ? ' on' : '');
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.innerHTML = '<canvas aria-hidden="true"></canvas><b></b>';
    b.querySelector('b').textContent = st.name;
    paintStageScene(b.querySelector('canvas'), st, 96);
    b.addEventListener('click', () => {
      if (st.id === rankStageId) return;
      unlockAudio(); sfx.fish();
      rankStageId = st.id;
      box.querySelectorAll('.rank-stage').forEach((x, i) => {
        const sel = STAGES[i].id === rankStageId;
        x.classList.toggle('on', sel);
        x.setAttribute('aria-selected', sel ? 'true' : 'false');
      });
      buildRank();
    });
    box.appendChild(b);
  }
  markScrollable(box);
}

async function buildRank() {
  const st = STAGES.find((s) => s.id === rankStageId) || getStage();
  const req = ++rankReq;
  document.getElementById('rankStage').textContent = st.name;
  rankNote('กำลังโหลด…');

  if (!cloudReady) {
    rankNote('ยังไม่ได้ต่อฐานข้อมูล<br>สถิติเก็บอยู่ในเครื่องนี้เท่านั้น');
    return;
  }

  const rows = await fetchLeaderboard(st.id, 20);
  if (req !== rankReq) return;   // ระหว่างรอ ผู้เล่นกดไปดูด่านอื่นแล้ว
  if (!rows.length) {
    rankNote('ยังไม่มีใครทำคะแนนในด่านนี้<br>ไปเป็นคนแรกกันเถอะ!');
    return;
  }

  const list = document.getElementById('rankList');
  list.innerHTML = '';
  const me = userId();
  rows.forEach((r, i) => {
    // แถวที่มี id (มาจาก leaderboard_profiles) แตะแล้วส่องโปรไฟล์ได้ — เป็นปุ่ม
    const tappable = Boolean(r.id);
    const row = document.createElement(tappable ? 'button' : 'div');
    if (tappable) row.type = 'button';
    row.className = 'rank-row' + (i < 3 ? ' top' + (i + 1) : '')
      + (tappable ? ' tap' : '') + (me && r.id === me ? ' me' : '');
    row.innerHTML = '<span class="no"></span><canvas class="rank-face" width="96" height="96" aria-hidden="true"></canvas>'
      + '<span class="who"></span><span class="pts"></span>';
    // สามอันดับแรกเป็นเหรียญ ที่เหลือเป็นตัวเลข
    row.querySelector('.no').textContent = i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1;
    row.querySelector('.who').textContent = r.name || 'แมวนิรนาม';
    row.querySelector('.pts').textContent = Number(r.score).toLocaleString('en-US');
    // หน้าน้องของคนนั้นจริง ๆ (สกิน + ชุดจากโปรไฟล์สาธารณะ) — ไม่มีข้อมูลก็เป็นน้องส้มตั้งต้น
    const skin = r.public_profile ? remoteSkin(r) : othersSkin(SKINS[0], r.id);
    paintMini(row.querySelector('.rank-face'), 96, (c) => drawCatFaceAuto(c, 48, 56, 2.5, skin));
    if (tappable) {
      row.addEventListener('click', () => { unlockAudio(); openRankProfile(r); });
    }
    list.appendChild(row);
  });
  markScrollable(list);
}

const NAME_KEY = 'cookie-runner:name';

/** ชื่อที่โชว์บนกระดาน เก็บสำเนาไว้ในเครื่องด้วย จะได้เติมช่องได้ทันทีไม่ต้องรอเน็ต */
function localName() {
  try {
    return localStorage.getItem(NAME_KEY) || '';
  } catch {
    return '';
  }
}

/**
 * เก็บชื่อลงเครื่องก่อนเสมอ แล้วค่อยส่งขึ้นคลาวด์
 * ใช้ร่วมกันระหว่างหน้าตั้งชื่อตอนสมัครกับช่องแก้ชื่อในหน้าอันดับ
 * ส่งไม่สำเร็จก็ไม่เป็นไร ชื่อในเครื่องยังอยู่ เดี๋ยวรอบหน้าค่อยส่งใหม่
 */
async function storeName(name) {
  // ── ชื่อต้องไม่ซ้ำใคร ──
  // เข้าสู่ระบบอยู่ = ให้ฐานข้อมูลตรวจและเปลี่ยนชื่อในคำสั่งเดียว (claim_name)
  // ผ่านแล้วค่อยเก็บลงเครื่อง ไม่งั้นเครื่องจะโชว์ชื่อที่จริง ๆ ไม่ได้เป็นของเรา
  if (cloudReady && userId()) {
    const r = await claimName(name);
    if (!r.ok && r.reason !== 'schema') return r;
    // ยังไม่ได้รัน names.sql — ตรวจซ้ำไม่ได้ ใช้ทางเดิมไปก่อน (เกมยังเล่นได้)
    if (!r.ok) await pushName(name).catch(() => {});
  }
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    /* เซฟในเครื่องไม่ได้ก็ไม่เป็นไร ชื่อบนคลาวด์เปลี่ยนแล้ว */
  }
  return { ok: true };
}

/** ชื่อยาวได้กี่ตัวอักษร — ต้องตรงกับ claim_name ใน supabase/names.sql */
const NAME_MAX = 10;

/**
 * กติกาชื่อ + ตัวนับตัวอักษรใต้ช่องพิมพ์ — นับแบบเดียวกับ cleanName (ทีละตัวอักษร สระ/วรรณยุกต์นับด้วย)
 * ข้อความตั้งจาก NAME_MAX ตัวเดียว เปลี่ยนเพดานที่เดียวแล้วทุกที่ตามกันเอง
 */
function wireNameRule(inputId, ruleId, short, saveBtn) {
  const input = document.getElementById(inputId);
  const rule = document.getElementById(ruleId);
  if (!input || !rule) return;
  input.maxLength = NAME_MAX;
  // ── เช็คชื่อซ้ำสด ๆ ตอนพิมพ์ ──
  // หยุดพิมพ์ 0.4 วิ ค่อยถามเซิร์ฟเวอร์ (ไม่ยิงทุกตัวอักษร) แล้วขึ้นบรรทัดสถานะใต้กติกา
  // ซ้ำ = ตัวแดง + ปิดปุ่มบันทึก · เช็คไม่ได้ (ออฟไลน์) = ไม่ขึ้นอะไร ให้ claim_name ตัดสินตอนกดบันทึก
  let status = '';            // '' | 'checking' | 'ok' | 'taken'
  let timer = 0;
  let asked = '';
  const btn = () => (saveBtn ? document.getElementById(saveBtn) : null);
  const paint = () => {
    const n = Array.from(input.value.trim()).length;
    const line = status === 'taken' ? '<span class="nr-bad">✗ ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่นนะ</span>'
      : status === 'ok' ? '<span class="nr-ok">✓ ใช้ชื่อนี้ได้</span>'
        : status === 'checking' ? '<span class="nr-wait">กำลังเช็คชื่อ…</span>' : '';
    rule.innerHTML = `${short ? '' : 'ตั้งได้'}ไม่เกิน ${NAME_MAX} ตัวอักษร (สระกับวรรณยุกต์นับด้วย) · ห้ามซ้ำกับคนอื่น`
      + ` · <b>${n}/${NAME_MAX}</b>` + line;
    rule.classList.toggle('full', n >= NAME_MAX);
    rule.classList.toggle('taken', status === 'taken');
    input.classList.toggle('name-taken', status === 'taken');
    const b = btn();
    if (b) b.disabled = status === 'taken';
  };
  const check = () => {
    clearTimeout(timer);
    const name = cleanName(input.value);
    const mine = localName();
    if (!cloudReady || !name || name === DEFAULT_NAME || (mine && name.toLowerCase() === mine.toLowerCase())) {
      status = '';
      paint();
      return;
    }
    status = 'checking';
    paint();
    timer = setTimeout(async () => {
      asked = name;
      const free = await nameAvailable(name);
      if (asked !== cleanName(input.value)) return;   // พิมพ์ต่อไปแล้ว คำตอบเก่าทิ้ง
      status = free === true ? 'ok' : free === false ? 'taken' : '';
      paint();
    }, 400);
  };
  input.addEventListener('input', () => { paint(); check(); });
  // ค่าตั้งต้นถูกเติมตอนเปิดหน้า (ชื่อเดิม) — วาดใหม่ตอนได้โฟกัสด้วย ตัวเลขจะไม่ค้างที่ 0
  input.addEventListener('focus', paint);
  paint();
}
wireNameRule('nameInput', 'nameRule', false, 'nameSave');
wireNameRule('pfNameInput', 'pfNameRule', true, 'pfNameSave');

/** ตัดชื่อให้อยู่ในกติกา (นับเป็นตัวอักษรจริง อีโมจิหนึ่งตัวนับหนึ่ง) */
function cleanName(raw) {
  return Array.from(String(raw || '').trim()).slice(0, NAME_MAX).join('');
}

/**
 * ตั้งชื่อไม่สำเร็จ → กล่องเตือนพร้อมปุ่มตกลง
 * ชื่อซ้ำต้องเด้งเป็นกล่องให้เห็นชัด ไม่ใช่ข้อความเล็ก ๆ ที่มองข้ามได้
 */
async function warnName(name, reason) {
  const text = {
    taken: { title: 'ชื่อนี้มีคนใช้แล้ว', body: `“${name}” มีผู้เล่นคนอื่นใช้อยู่ ลองตั้งชื่ออื่นนะ` },
    invalid: { title: 'ตั้งชื่อไม่ได้', body: `ชื่อต้องมี 1–${NAME_MAX} ตัวอักษร` },
    offline: { title: 'ตั้งชื่อไม่ได้', body: 'ต้องเข้าสู่ระบบและต่อเน็ตก่อน ถึงจะตั้งชื่อได้' },
  }[reason] || { title: 'ตั้งชื่อไม่ได้', body: 'ต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง' };
  await confirmBox({ ...text, okText: 'ตกลง', alertOnly: true });
}

// ── ลำดับหน้าเข้าเกม ───────────────────────────────────────
//
//   ชื่อเกม → เข้าสู่ระบบ → ตั้งชื่อตัวละคร → ล็อบบี้
//
// สองหน้ากลางโผล่เฉพาะคนที่ยังไม่มีบัญชี ใครเคยเข้าแล้วกด "เข้าเกม" ทีเดียว
// ถึงล็อบบี้เลย — การถามซ้ำทุกครั้งที่เปิดเกมคือด่านที่ทำให้คนเลิกเล่นก่อนได้เล่น
//
// การสร้างบัญชีเกิดตอนกดปุ่มเท่านั้น ไม่ใช่ตอนเปิดหน้า (ดูเหตุผลใน cloud.js)

/** ค่าเริ่มต้นจากฐานข้อมูล — ไม่ใช่ชื่อที่ผู้เล่นตั้งเอง จึงยังต้องผ่านหน้าตั้งชื่อ */
const DEFAULT_NAME = 'แมวนิรนาม';

function chosenName() {
  const n = localName();
  return n && n !== DEFAULT_NAME ? n : '';
}

/**
 * มีบัญชีแล้วหรือยัง
 *
 * ต่อคลาวด์ได้ → ยึด user id เป็นคำตอบ
 * ไม่ได้ตั้งคีย์ → ไม่มี id ให้ยึด ใช้ "เคยตั้งชื่อรึยัง" แทน เพราะหน้าตั้งชื่อ
 *                 คือขั้นสุดท้ายของการสมัคร มีชื่อ = ผ่านมาครบแล้ว
 */
function hasAccount() {
  return cloudReady ? Boolean(userId()) : Boolean(chosenName());
}

/** ข้อความสถานะใต้ฟอร์ม — เปลี่ยนเป็นสีเตือนเมื่อเป็นความผิดพลาด */
function setMsg(el, text, bad = false) {
  el.textContent = text || '';
  el.classList.toggle('bad', Boolean(bad));
}

/** โชว์แผงเดียว ปิดที่เหลือทั้งหมด */
function showPanel(panel) {
  closeAllPanels();
  panel.classList.remove('hidden');
}

/**
 * รายชื่อแผงที่โชว์อยู่ตอนนี้ เรียงตามลำดับใน DOM
 *
 * ใช้เป็น "ภาพถ่ายสถานะจอ" ก่อนงานที่ต้อง await แล้วค่อยเปลี่ยนหน้า
 * เทียบก่อน-หลังแล้วรู้ได้ว่าผู้เล่นเดินไปไหนต่อระหว่างที่รอเน็ตหรือเปล่า
 */
function visiblePanels() {
  return [...document.querySelectorAll('.stage .panel')]
    .filter((p) => !p.classList.contains('hidden'))
    .map((p) => p.id)
    .join(',');
}

/** ตั้งไว้ก่อนโหลดหน้าใหม่หลังเข้าด้วยอีเมล — กดเข้าเกมรอบถัดไปจะไปหน้าตั้งชื่อต่อทันที */
const MAIL_JUST_IN = 'cookie-runner:mail-just-in';

function enterGame() {
  // แตะปุ่มนี้คือ gesture แรกของผู้เล่น เพลงกับเสียงจึงเริ่มได้ตั้งแต่ตรงนี้
  unlockAudio();
  startMusic();
  if (!hasAccount()) return showAuth();
  if (!chosenName()) {
    // เพิ่งเข้าด้วยอีเมลแล้วเกมโหลดใหม่ = ไปตั้งชื่อต่อเลย (ย้อนกลับจากหน้าตั้งชื่อยังกลับหน้าเลือกได้)
    let fromMail = false;
    try { fromMail = sessionStorage.getItem(MAIL_JUST_IN) === '1'; sessionStorage.removeItem(MAIL_JUST_IN); } catch { /* ไม่เป็นไร */ }
    if (fromMail) return showNameStep('', authPanel);
    // มีบัญชีแต่ยังไม่ได้ตั้งชื่อ (เช่นกดย้อนกลับออกจากหน้าตั้งชื่อ) = กลับหน้าเลือกวิธีเข้าเกมก่อน
    // ไม่ใช่เด้งเข้าหน้าตั้งชื่อตรง ๆ — กด "เล่นแบบผู้มาเยือน" ซ้ำก็ใช้บัญชีเดิม ไม่สร้างใหม่ (signInGuest)
    return showAuth();
  }
  enterLobby();
}

/**
 * ด่านสุดท้ายของการเข้าเกม — เข้าสู่ระบบครบแล้ว พาไปล็อบบี้พร้อมคลิปเปิดเกม
 *
 * แยกจาก goHome() เพราะ goHome ถูกเรียกจากทางอื่นด้วย (กลับหน้าแรกหลังจบตา)
 * คลิปต้องโผล่เฉพาะตอน "เพิ่งเข้าเกม" ไม่ใช่ทุกครั้งที่กลับล็อบบี้
 *
 * สร้างล็อบบี้ไว้ข้างหลังก่อนเสมอ คลิปคลุมทับอยู่ พอปิดคลิปจึงเห็นล็อบบี้ทันทีไม่มีจอว่าง
 */
function enterLobby() {
  goHome();
  playIntroVideo({
    // เพลงหน้าแรกเงียบระหว่างคลิป ไม่งั้นเสียงคลิปกับเพลงตีกัน
    onOpen: () => stopMusic(),
    onDone: () => { unlockAudio(); startMusic(); maybePopDaily(); },
  });
}

function showAuth() {
  setMsg(document.getElementById('authMsg'), '');
  document.getElementById('guestBtn').disabled = false;
  // เขียนลง <span> ข้างใน ไม่ใช่ตัว <p> — ตัว <p> มีปุ่ม ! เป็นลูกอยู่ด้วย
  // เขียนทับที่ <p> เมื่อไหร่ ปุ่มหายทันที (ดูคอมเมนต์ที่ #authLead ใน index.html)
  document.getElementById('authLeadText').textContent = cloudReady
    ? 'เล่นได้เลยไม่ต้องกรอกอะไร ค่อยผูกอีเมลทีหลังก็ได้'
    : 'ยังไม่ได้ต่อฐานข้อมูล เล่นได้ปกติแต่ข้อมูลจะอยู่ในเครื่องนี้เท่านั้น';
  showPanel(authPanel);
}

/** หน้าที่ปุ่มย้อนกลับของหน้าตั้งชื่อพากลับไป — มาจากหน้าเข้าสู่ระบบ หรือจากหน้าชื่อเกมตรง ๆ */
let nameFrom = null;

/**
 * warn = คำเตือนที่ตามมาจากหน้าก่อน เช่นสร้างบัญชีไม่สำเร็จแต่ยังให้เล่นต่อ
 * from = แผงที่เพิ่งจากมา ย้อนกลับแล้วกดผู้มาเยือนซ้ำได้ปลอดภัย
 *        เพราะ signInGuest ใช้ session เดิม ไม่สร้างบัญชีซ้อน
 */
function showNameStep(warn = '', from = titlePanel) {
  nameFrom = from;
  document.getElementById('nameInput').value = chosenName();
  document.getElementById('nameInput').dispatchEvent(new Event('input'));   // ตัวนับตัวอักษรใต้ช่อง
  // โชว์แมวตัวที่เลือกอยู่จริง ๆ ให้เห็นว่ากำลังตั้งชื่อให้ใคร
  // วาดที่ 176 (ขนาดใหญ่สุดที่กรอบตั้งชื่อโชว์) แล้วย่อพิกัดชุดเดิมของ 120 ขึ้นมา — ภาพไม่แตกบนจอใหญ่
  paintMini(document.getElementById('nameCat'), 176, (c) => {
    c.scale(176 / 120, 176 / 120);
    drawCatAuto(c, 60, 110, 1.85, getSkin(), 60);
  });
  setMsg(document.getElementById('nameMsg'), warn, Boolean(warn));
  showPanel(namePanel);
  unsealNameCard();
}

/**
 * ย้อนกลับของ sealNameCard — ตอนเปิดหน้าตั้งชื่อ (อีเมลใหม่ / ผู้มาเยือน / ยังไม่มีชื่อ)
 *   1) ป้ายชื่อเริ่มกลางจอ เรืองทอง แล้วเด้งลงมาที่ของมัน
 *   2) การ์ดน้องแมวเด้งขึ้นมาจากป้ายชื่อ เหมือนดึงกระดาษออกจากช่อง
 *   3) หัวข้อ กติกา ปุ่ม ค่อย ๆ โผล่ตาม
 */
function unsealNameCard() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // ต้องใส่คลาสในเฟรมเดียวกับที่แผงเพิ่งโผล่ (ไม่ใช่เฟรมถัดไป)
  // ไม่งั้นหัวข้อ/กติกา/ปุ่ม เล่นแอนิเมชันเข้าหน้าปกติของแผงไปก่อนหนึ่งเฟรม
  // แล้วโดนแอนิเมชันของเราทับ = กระพริบโผล่สองรอบ
  // getBoundingClientRect บังคับจัดหน้าทันที จึงวัดตำแหน่งป้ายได้ในจังหวะนี้เลย
  namePanel.classList.remove('unsealing', 'no-rise');
  const tag = namePanel.querySelector('.name-tag');
  if (!tag) return;
  const t = tag.getBoundingClientRect();
  const p = namePanel.getBoundingClientRect();
  namePanel.style.setProperty('--seal-y', Math.round(p.top + p.height / 2 - (t.top + t.height / 2)) + 'px');
  namePanel.classList.add('unsealing');
  setTimeout(() => sfx.fish(), 520);         // ตุบตอนการ์ดเด้งพ้นช่อง
  clearTimeout(unsealNameCard.t);
  unsealNameCard.t = setTimeout(() => {
    // ถอดคลาสแล้วของในแผงจะกลับไปใช้แอนิเมชันเข้าหน้าปกติ (cardRise) ซึ่งจะเล่นซ้ำอีกรอบ
    // no-rise ปิดแอนิเมชันนั้นไว้จนกว่าจะเปิดหน้านี้ครั้งถัดไป (ถอดตอนต้นฟังก์ชันนี้)
    namePanel.classList.add('no-rise');
    namePanel.classList.remove('unsealing');
    namePanel.style.removeProperty('--seal-y');
  }, 1700);
}

async function doGuest() {
  const btn = document.getElementById('guestBtn');
  const msg = document.getElementById('authMsg');
  btn.disabled = true;
  unlockAudio();
  sfx.potion();

  let warn = 'ยังไม่ได้ตั้งค่าฐานข้อมูล — ข้อมูลจะอยู่ในเครื่องนี้เท่านั้น';
  if (cloudReady) {
    setMsg(msg, 'กำลังสร้างบัญชี…');
    try {
      const { startGuest } = await import('./net/sync.js');
      const r = await startGuest();
      warn = r.ok ? '' : r.error + ' — เล่นต่อได้ แต่ข้อมูลจะอยู่ในเครื่องนี้เท่านั้น';
    } catch {
      warn = 'ต่อฐานข้อมูลไม่ได้ — เล่นต่อได้ แต่ข้อมูลจะอยู่ในเครื่องนี้เท่านั้น';
    }
  }

  btn.disabled = false;
  setMsg(msg, '');
  // ต่อคลาวด์ไม่ได้ก็ต้องเล่นได้อยู่ดี คำเตือนจึงตามไปโชว์ที่หน้าตั้งชื่อ
  // ไม่ใช่ค้างผู้เล่นไว้ที่หน้านี้จนไปต่อไม่ได้
  showNameStep(warn, authPanel);
}

async function saveCharacterName() {
  const msg = document.getElementById('nameMsg');
  const name = cleanName(document.getElementById('nameInput').value);
  if (!name) return setMsg(msg, 'ตั้งชื่อก่อนนะ', true);

  const btn = document.getElementById('nameSave');
  btn.disabled = true;

  // จำไว้ว่าตอนเริ่มยิงคลาวด์ จอโชว์อะไรอยู่
  const before = visiblePanels();

  const r = await storeName(name);
  btn.disabled = false;
  if (!r.ok) {
    setMsg(msg, r.reason === 'taken' ? 'ชื่อนี้มีคนใช้แล้ว' : '', true);
    await warnName(name, r.reason);
    return;
  }
  unlockAudio();
  sfx.potion();

  // ── กันคลาวด์ตอบช้าแล้วมาปิดหน้าที่ผู้เล่นเปิดอยู่ ──
  // storeName() ยิงขึ้นคลาวด์ ซึ่งบนเน็ตช้ากินเวลาได้หลายวินาที
  // goHome() ข้างล่างเรียก closeAllPanels() ซึ่งปิดทุกแผงทิ้งหมด
  // ถ้าระหว่างรอมีแผงอื่นถูกเปิดขึ้นมา การเด้งกลับล็อบบี้ตอนนั้นคือการ
  // ลากผู้เล่นออกจากหน้าที่เขากำลังดูอยู่โดยที่เขาไม่ได้กดอะไรเลย
  //
  // ตามทางกดปกติเข้าเงื่อนไขนี้ไม่ได้ เพราะแผงตั้งชื่อคลุมเต็มจอและปุ่มถูกปิดไว้
  // แต่กันไว้เพราะมันคือกฎที่ควรใช้กับทุกงานที่ "await แล้วค่อยไปเปลี่ยนหน้า"
  // ไม่ใช่เฉพาะที่นี่ — และเสียแค่บรรทัดเดียว
  if (visiblePanels() !== before) return;
  await sealNameCard();
  if (visiblePanels() !== before) return;
  enterLobby();
}

/**
 * แอนิเมชันปิดการ์ดตอนตั้งชื่อเสร็จ (ประมาณ 1.8 วิ) แล้วค่อยเข้าเกม
 *   1) การ์ดน้องแมวเลื่อนลงหายเข้าไปหลังป้ายชื่อ (เหมือนดึงกระดาษกลับเข้าช่อง)
 *   2) ป้ายชื่อเด้งไปกลางจอ ใหญ่ขึ้น ของอื่นในแผงจางหาย
 * ตำแหน่ง "กลางจอ" คำนวณจากตำแหน่งจริงของป้ายตอนนั้น → ส่งให้ CSS ผ่าน --seal-y
 * ผู้เล่นที่ตั้งค่าลดการเคลื่อนไหว = ข้ามแอนิเมชันไปเลย
 */
function sealNameCard() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve();
  const tag = namePanel.querySelector('.name-tag');
  if (!tag) return Promise.resolve();
  const t = tag.getBoundingClientRect();
  const p = namePanel.getBoundingClientRect();
  namePanel.style.setProperty('--seal-y', Math.round(p.top + p.height / 2 - (t.top + t.height / 2)) + 'px');
  document.getElementById('nameInput').readOnly = true;
  document.getElementById('nameInput').blur();
  namePanel.classList.add('sealing');
  setTimeout(() => sfx.fish(), 640);          // ตุบตอนกระดาษเข้าช่องหมด
  return new Promise((res) => setTimeout(() => {
    namePanel.classList.remove('sealing');
    namePanel.style.removeProperty('--seal-y');
    document.getElementById('nameInput').readOnly = false;
    res();
  }, 1800));
}

// ── อีเมล: เข้าสู่ระบบ / ผูกกับบัญชีที่เล่นอยู่ ──────────────
//
// ทั้งสองงานมีขั้นตอนเดียวกันเป๊ะ (กรอกอีเมล → รับรหัส 6 หลัก → ยืนยัน)
// ต่างแค่ API ที่เรียกกับข้อความ จึงใช้แผงเดียวกันแล้วสลับโหมดเอา
//
// ใช้รหัส 6 หลักไม่ใช่ลิงก์ในเมล เพราะบนมือถือลิงก์จะเปิดในเบราว์เซอร์ของ
// แอปเมล ซึ่งเป็นคนละที่กับแท็บที่เปิดเกมค้างไว้ แล้ว session จะไปลงผิดที่

let mailMode = 'login';   // 'login' = เข้าด้วยอีเมล | 'link' = ผูกกับบัญชีที่เล่นอยู่ | 'signup' = ผู้เล่นใหม่สร้างบัญชีด้วยอีเมล
let mailFrom = null;      // แผงต้นทาง กดกลับแล้วคืนที่เดิม
let mailAddr = '';        // อีเมลที่ส่งรหัสไป ตอนยืนยันต้องส่งตัวเดิมกลับไปด้วย

const MAIL_TEXT = {
  login: {
    title: 'เข้าด้วยอีเมล',
    lead: 'กรอกอีเมลที่เคยผูกไว้ เดี๋ยวส่งรหัส 6 หลักไปให้ — '
        + 'ข้อมูลของผู้มาเยือนในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลของบัญชีนั้น '
        + 'ถ้าอยากเก็บของที่เล่นมา ให้ใช้ "เชื่อมอีเมล" ในหน้าตั้งค่าแทน',
  },
  signup: {
    title: 'สร้างบัญชีด้วยอีเมล',
    lead: 'ผูกอีเมลตั้งแต่แรก ข้อมูลจะไม่หายแม้เปลี่ยนเครื่องหรือล้างเบราว์เซอร์ '
        + 'ใส่ชื่ออีเมล Gmail แล้วเดี๋ยวส่งรหัส 6 หลักไปให้ ยืนยันเสร็จไปตั้งชื่อน้องกันเลย',
  },
  link: {
    title: 'เชื่อมอีเมล',
    lead: 'ผูกอีเมลไว้กันข้อมูลหาย ทอง ชุด และสถิติอยู่ครบเหมือนเดิมทุกอย่าง '
        + 'เพราะยังเป็นบัญชีเดิม แค่กู้คืนได้เวลาเปลี่ยนเครื่องหรือล้างเบราว์เซอร์',
  },
};

function showMail(mode, from) {
  mailMode = mode;
  mailFrom = from;
  mailAddr = '';
  document.getElementById('mailTitle').textContent = MAIL_TEXT[mode].title;
  document.getElementById('mailLead').textContent = MAIL_TEXT[mode].lead;
  document.getElementById('mailInput').value = '';
  document.getElementById('codeInput').value = '';
  document.getElementById('mailStep2').classList.add('hidden');
  setMsg(document.getElementById('mailMsg'), '');

  // สลับเองทีละใบ ไม่ใช้ showPanel() — closeAllPanels() ข้างในจะล้าง settingsFrom
  // ทิ้ง แล้วปุ่มกลับของหน้าตั้งค่าจะพากลับไปที่ "ไม่มีแผงไหนเปิดเลย"
  from.classList.add('hidden');
  mailPanel.classList.remove('hidden');
}

function closeMail() {
  mailPanel.classList.add('hidden');
  (mailFrom || authPanel).classList.remove('hidden');
  mailFrom = null;
}

/**
 * ชื่อหน้า @ ของ Gmail ถูกกติกาไหม (Gmail: 6–30 ตัว · a–z 0–9 และจุด · ขึ้นต้น/ลงท้ายด้วยจุดไม่ได้ · จุดติดกันไม่ได้)
 * คืนข้อความเตือน หรือ '' ถ้าผ่าน
 *
 * ── ทำไมเช็คได้แค่รูปแบบ ──
 * ตอนส่งรหัส ระบบอีเมลตอบกลับว่า "ส่งแล้ว" เสมอ ไม่มีทางรู้จากฝั่งเกมว่าอีเมลนั้นมีคนใช้อยู่จริงไหม
 * (Gmail ไม่เปิดให้ถาม และการถามแบบนั้นก็เป็นช่องให้คนสุ่มหาอีเมลคนอื่น)
 * จึงกันพิมพ์ผิดรูปแบบตรงนี้ + ให้ผู้เล่นเห็นอีเมลเต็มก่อนส่ง + บอกชัดว่าไม่ได้รหัส = น่าจะพิมพ์ผิด
 */
function gmailProblem(user) {
  if (!user) return 'ใส่ชื่ออีเมลก่อนนะ';
  if (!/^[a-z0-9.]+$/.test(user)) return 'ชื่ออีเมล Gmail ใช้ได้แค่ a–z ตัวเลข และจุด (.)';
  if (user.length < 6 || user.length > 30) return 'ชื่ออีเมล Gmail ต้องยาว 6–30 ตัว ลองเช็คอีกทีนะ';
  if (user.startsWith('.') || user.endsWith('.') || user.includes('..')) return 'จุด (.) อยู่หน้าสุด ท้ายสุด หรือติดกันไม่ได้';
  return '';
}

/** ชื่อหน้า @ จากช่องพิมพ์ — ผู้เล่นเผลอพิมพ์/วางอีเมลเต็มมา ก็ตัดส่วนหลัง @ ทิ้งให้เอง */
function gmailUser() {
  const el = document.getElementById('mailInput');
  const v = el.value.trim().toLowerCase().split('@')[0].replace(/\s+/g, '');
  if (v !== el.value) el.value = v;
  return v;
}

async function sendCode() {
  const msg = document.getElementById('mailMsg');
  const user = gmailUser();
  const bad = gmailProblem(user);
  if (bad) return setMsg(msg, bad, true);
  const email = user + '@gmail.com';

  const btn = document.getElementById('mailSend');
  btn.disabled = true;
  setMsg(msg, 'กำลังส่งรหัส…');

  // signup กับ login ใช้ทางเดียวกัน (สร้างบัญชีให้ถ้ายังไม่มี) ต่างกันแค่ข้อความบนหน้า
  const r = mailMode === 'link' ? await sendLinkCode(email) : await sendLoginCode(email);
  btn.disabled = false;
  if (!r.ok) return setMsg(msg, r.error, true);

  mailAddr = email;
  document.getElementById('mailStep2').classList.remove('hidden');
  setMsg(msg, 'ส่งรหัสไปที่ ' + email + ' แล้ว เช็คโฟลเดอร์สแปมด้วยนะ · '
    + 'ถ้าไม่ได้รับภายใน 2 นาที อาจพิมพ์อีเมลผิด ลองเช็คตัวสะกดแล้วกดส่งใหม่');
  document.getElementById('codeInput').focus();
}

async function verifyCode() {
  const msg = document.getElementById('mailMsg');
  const token = document.getElementById('codeInput').value.trim();
  if (token.length < 6) return setMsg(msg, 'กรอกรหัส 6 หลักให้ครบ', true);

  const btn = document.getElementById('codeVerify');
  btn.disabled = true;
  setMsg(msg, 'กำลังตรวจรหัส…');

  // บัญชีที่เล่นอยู่ก่อนสลับ — ตรวจรหัสผ่านแล้ว session เปลี่ยนเป็นบัญชีใหม่ทันที จึงต้องจดไว้ก่อน
  const prev = cloudReady ? currentAccount() : null;
  const prevStash = prev && prev.email ? userId() : null;
  const r = mailMode === 'link'
    ? await verifyLinkCode(mailAddr, token)
    : await verifyLoginCode(mailAddr, token);
  btn.disabled = false;
  if (!r.ok) return setMsg(msg, r.error, true);

  if (mailMode === 'link') {
    // บัญชีเดิม user id เดิม ของในเครื่องยังตรงอยู่ทุกอย่าง ไม่ต้องโหลดหน้าใหม่
    setMsg(msg, 'ผูกอีเมลเรียบร้อย! ล้างเบราว์เซอร์แล้วก็กู้คืนได้แล้ว');
    document.getElementById('mailStep2').classList.add('hidden');
    refreshAccount();
    return;
  }

  // เข้าด้วยอีเมล = สลับไปอีกบัญชี ของในเครื่องเป็นของบัญชีเก่าทั้งหมด ต้องล้างก่อน
  // แล้วโหลดหน้าใหม่ ให้ boot.js ดึงของบัญชีนี้ลงมาก่อนโมดูลเกมจะอ่าน localStorage
  setMsg(msg, 'เข้าสู่ระบบแล้ว กำลังโหลดข้อมูล…');
  const { clearLocalProgress } = await import('./net/sync.js');
  clearLocalProgress(prevStash);
  try { sessionStorage.setItem(MAIL_JUST_IN, '1'); } catch { /* ไม่เป็นไร */ }
  location.reload();
}

// ── แถวบัญชีในหน้าตั้งค่า ───────────────────────────────────

/**
 * สองสถานะที่ผู้เล่นต้องแยกออก: ผูกอีเมลแล้ว (กู้คืนได้) กับยังไม่ผูก (หายแล้วหายเลย)
 *
 * ปุ่มออกจากระบบแยกจากปุ่มหลัก — ผู้มาเยือนต้องเห็นทั้ง "เชื่อมอีเมล" และ "ออกจากระบบ"
 * พร้อมกัน จะได้เลือกผูกอีเมลก่อนได้ทันทีถ้ากล่องเตือนทำให้เปลี่ยนใจ
 * ใช้ style.display ไม่ใช่ hidden — .btn ตั้ง display เองซึ่งชนะแอตทริบิวต์ hidden
 */
// โลโก้ Gmail สี่สีตามแบบของ Google — ผู้เล่นจำได้ทันทีว่าผูกไว้กับบัญชีไหน
const GMAIL_ICON = '<svg viewBox="52 42 88 66"><path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"/>'
  + '<path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"/>'
  + '<path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"/>'
  + '<path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92"/>'
  + '<path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"/></svg>';
// อีเมลค่ายอื่นไม่ใช้โลโก้ Gmail — ใช้ซองจดหมายกลาง ๆ แทน
const MAIL_ICON = '<svg viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="2.5" fill="none" stroke="#7B4BB0" stroke-width="2"/>'
  + '<path d="m4 7.5 8 6 8-6" fill="none" stroke="#7B4BB0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function refreshAccount() {
  const state = document.getElementById('accState');
  const icon = document.getElementById('accIcon');
  icon.style.display = 'none';
  const btn = document.getElementById('accBtn');
  const out = document.getElementById('accOut');
  setMsg(document.getElementById('accMsg'), '');
  btn.style.display = '';
  out.style.display = 'none';
  out.disabled = false;

  if (!cloudReady) {
    state.textContent = 'เก็บในเครื่องนี้';
    btn.textContent = 'เชื่อมอีเมล';
    btn.disabled = true;
    return;
  }

  btn.disabled = false;
  const acc = currentAccount();
  if (!acc) {
    state.textContent = 'ยังไม่ได้เข้าสู่ระบบ';
    btn.textContent = 'เข้าสู่ระบบ';
    return;
  }
  out.style.display = '';
  if (acc.email) {
    state.textContent = acc.email;
    state.title = acc.email;   // จอแคบอีเมลถูกตัดเป็น … ชี้ค้างแล้วเห็นเต็ม
    btn.style.display = 'none';
    icon.innerHTML = /@(gmail|googlemail)\.com$/i.test(acc.email) ? GMAIL_ICON : MAIL_ICON;
    icon.style.display = '';
  } else {
    state.textContent = 'ผู้มาเยือน';
    btn.textContent = 'เชื่อมอีเมล';
  }
}

async function accountAction() {
  const acc = cloudReady ? currentAccount() : null;
  if (!acc) return showMail('login', settingsPanel);
  if (!acc.email) return showMail('link', settingsPanel);
}

/**
 * ออกจากระบบ — ถามก่อนเสมอ พลาดทีเดียวคือหลุดออกจากบัญชีกลางเกม
 *
 * ผู้มาเยือนไม่มีทางกลับเข้าบัญชีเดิมได้อีก (ไม่มีอีเมลให้ยืนยันตัว)
 * กล่องจึงต้องบอกตรง ๆ ว่าของจะหาย และชี้ทางรอดคือเชื่อมอีเมลก่อน
 * ปุ่มยืนยันเป็นปุ่มออก กดพื้นหลัง/ยกเลิก = อยู่ต่อ ไม่มีทางหลุดออกโดยบังเอิญ
 */
async function signOutAction() {
  const acc = cloudReady ? currentAccount() : null;
  if (!acc) return;

  const ok = await confirmBox(acc.email
    ? {
      title: 'ออกจากระบบ?',
      body: 'ข้อมูลเกมเก็บไว้กับอีเมลนี้ครบ กลับเข้ามาด้วยอีเมลเดิมได้เสมอ',
      okText: 'ออกจากระบบ',
    }
    : {
      title: 'ออกจากระบบ?',
      body: 'ตอนนี้เล่นแบบผู้มาเยือนอยู่ ถ้าออกจากระบบ ทอง ชุด และความคืบหน้าทั้งหมดของบัญชีนี้จะหายไป และกู้คืนไม่ได้',
      after: 'อยากเก็บไว้ ให้เชื่อมอีเมลก่อนออกนะ',
      afterBad: true,
      okText: 'ออกเลย',
      cancelText: 'ยกเลิก',
    });
  if (!ok) return;

  document.getElementById('accOut').disabled = true;
  // จด id ไว้ก่อนออก — ออกแล้ว userId() เป็น null
  // บัญชีที่ผูกอีเมลกลับเข้ามาได้อีก จึงฝากของที่มีแต่ในเครื่องไว้ให้ (ผู้มาเยือนไม่ต้อง)
  const stashFor = acc.email ? userId() : null;
  await signOut();
  // ของในเครื่องเป็นของบัญชีที่เพิ่งออกไป ถ้าไม่ล้าง บัญชีถัดไป (รวมผู้มาเยือนใหม่)
  // จะได้ทอง ชุด แมวที่ปลดล็อก สเตตัส การ์ด ฯลฯ ของบัญชีเก่าติดไปด้วย
  const { clearLocalProgress } = await import('./net/sync.js');
  clearLocalProgress(stashFor);
  location.reload();
}

// ── ผูกปุ่มของทั้งสี่หน้า ────────────────────────────────────

/**
 * ช่องกรอกทุกช่องต้องกันอีเวนต์ไม่ให้ทะลุขึ้นไปถึง window
 * ไม่งั้นการเคาะ Space ตอนพิมพ์ชื่อจะกลายเป็นสั่งกระโดด (input.js ดัก keydown ที่ window)
 */
function typable(id, onEnter) {
  document.getElementById(id).addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') onEnter();
  });
}

typable('nameInput', saveCharacterName);
typable('mailInput', sendCode);
typable('codeInput', verifyCode);

document.getElementById('enterBtn').addEventListener('click', enterGame);

// โหลดคลิปเปิดเกมรอไว้ตั้งแต่เปิดหน้า ไฟล์ใหญ่ ไปเริ่มโหลดตอนกดเข้าเกมจะเห็นจอดำรอ
if (!EMBED) preloadIntroVideo();

// ── ตั้งค่า: เปิด/ปิดคลิปเปิดเกม และเสียงของคลิป ──
function paintIntroSetting() {
  const on = introVideoEnabled();
  document.getElementById('introState').textContent = on ? 'แสดง' : 'ไม่แสดง';
  document.getElementById('introToggle').textContent = on ? 'ปิดคลิป' : 'เปิดคลิป';

  // ปุ่มลำโพงบอกสถานะ "ตอนนี้" ไม่ใช่บอกว่ากดแล้วจะเกิดอะไร — กติกาเดียวกับสองแถวบน
  // ปิดคลิปไปแล้วก็ไม่มีเสียงคลิปให้ตั้ง ปิดปุ่มไว้ดีกว่าปล่อยให้กดแล้วไม่มีผลอะไร
  const snd = introSoundEnabled();
  const mute = document.getElementById('introMute');
  mute.classList.toggle('muted', !snd);
  mute.disabled = !on;
  mute.setAttribute('aria-label', (snd ? 'ปิด' : 'เปิด') + 'เสียงคลิปเปิดเกม');
  mute.setAttribute('aria-pressed', String(!snd));
}
document.getElementById('introToggle').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  setIntroVideoEnabled(!introVideoEnabled());
  paintIntroSetting();
});
document.getElementById('introMute').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  setIntroSoundEnabled(!introSoundEnabled());
  paintIntroSetting();
});
paintIntroSetting();
document.getElementById('authBack').addEventListener('click', () => showPanel(titlePanel));
document.getElementById('guestBtn').addEventListener('click', doGuest);
document.getElementById('loginMailBtn').addEventListener('click', () => showMail('login', authPanel));
document.getElementById('signupMailBtn').addEventListener('click', () => { unlockAudio(); sfx.fish(); showMail('signup', authPanel); });
// พิมพ์ @ ในช่องชื่ออีเมล = ตัดทิ้งทันที (ส่วน @gmail.com ติดอยู่ท้ายช่องแล้ว)
document.getElementById('mailInput').addEventListener('input', () => {
  const el = document.getElementById('mailInput');
  if (el.value.includes('@')) el.value = el.value.split('@')[0];
});
document.getElementById('mailInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') sendCode(); });
document.getElementById('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') verifyCode(); });
// เพิ่งยืนยันอีเมลแล้วเกมโหลดใหม่ (สมัคร/เข้าด้วยอีเมล) = ไปต่อเองเลย ไม่ต้องกด "เข้าเกม" อีกรอบ
// ยังไม่มีชื่อ → หน้าตั้งชื่อ (enterGame อ่านธงนี้) · มีชื่อแล้ว → ล็อบบี้พร้อมคลิปเปิดเกม
try {
  if (sessionStorage.getItem(MAIL_JUST_IN) === '1') setTimeout(enterGame, 0);
} catch { /* ไม่เป็นไร */ }
document.getElementById('nameSave').addEventListener('click', saveCharacterName);
// ย้อนกลับจากหน้าตั้งชื่อ = กลับหน้าเลือกวิธีเข้าเกม (อีเมล / ผู้มาเยือน) เสมอ
// เดิมกลับไปหน้าชื่อเกม ซึ่งกด "เข้าเกม" แล้วเด้งกลับมาหน้าตั้งชื่อทันที วนอยู่แค่สองหน้านี้
document.getElementById('nameBack').addEventListener('click', () => { unlockAudio(); sfx.fish(); showAuth(); });
document.getElementById('mailSend').addEventListener('click', sendCode);
document.getElementById('codeVerify').addEventListener('click', verifyCode);
document.getElementById('mailBack').addEventListener('click', closeMail);
document.getElementById('accBtn').addEventListener('click', accountAction);
document.getElementById('accOut').addEventListener('click', signOutAction);

// ป้ายใต้ปุ่มบอกล่วงหน้าว่าข้อมูลจะไปเก็บที่ไหน ดีกว่าปล่อยให้ไปเจอเอาตอนเล่นไปแล้ว
document.getElementById('titleNote').textContent = cloudReady
  ? '' : 'ยังไม่ได้ต่อฐานข้อมูล — เล่นได้ปกติ แต่ข้อมูลอยู่ในเครื่องนี้เท่านั้น';

// ── ตั้งค่า ────────────────────────────────────────────────

const VOL_STEP = 0.1;

// ระดับก่อนกดปิดเสียง เอาไว้คืนให้ตอนกดเปิดกลับ
// เก็บในตัวแปรเฉย ๆ ไม่ต้องเซฟลงเครื่อง — ถ้าปิดเสียงค้างไว้แล้วปิดเกมไป
// รอบหน้ากดเปิดจะได้ค่าเริ่มต้นแทน ซึ่งดีกว่าเงียบต่อโดยไม่รู้ว่าทำไม
/** ระดับของแต่ละช่องก่อนกดปิดเสียง เก็บทีละช่องเพื่อคืนค่าเดิมได้ตรง */
let volBeforeMute = {};

/** ช่องเสียงทั้งหมดที่ปรับได้ — เพิ่มช่องใหม่ก็เติมที่นี่ที่เดียว หน้าจอสร้างจากตัวนี้ */
/** ช่องเสียงทั้งหมดที่ปรับได้ — เพิ่มช่องใหม่ก็เติมที่นี่ที่เดียว หน้าจอสร้างจากตัวนี้ */
const MIX_ROWS = [
  { ch: 'music', name: 'เพลง', bar: 'musicBar', num: 'musicNum',
    down: 'musicDown', up: 'musicUp', mute: 'musicMute' },
  { ch: 'sfx', name: 'เอฟเฟกต์', bar: 'sfxBar', num: 'sfxNum',
    down: 'sfxDown', up: 'sfxUp', mute: 'sfxMute' },
];

/** วาดแถวเดียว — สิบขีดแทนสิบระดับ อ่านออกเร็วกว่าตัวเลขตอนกดปุ่มรัว ๆ */
function drawMixRow(row) {
  const v = getMix(row.ch);
  const lit = Math.round(v * 10);

  const bar = document.getElementById(row.bar);
  if (bar.children.length !== 10) bar.innerHTML = '<i></i>'.repeat(10);
  [...bar.children].forEach((el, i) => el.classList.toggle('on', i < lit));

  document.getElementById(row.num).textContent = Math.round(v * 100) + '%';
  // ปิดปุ่มที่กดไปก็ไม่มีอะไรเกิดขึ้น ดีกว่าปล่อยให้กดแล้วเงียบไม่รู้ว่าสุดแล้ว
  document.getElementById(row.down).disabled = v <= 0;
  document.getElementById(row.up).disabled = v >= 1;

  // ปุ่มลำโพงบอกสถานะ "ตอนนี้" ไม่ใช่บอกว่ากดแล้วจะเกิดอะไร
  // เงียบอยู่ = ลำโพงมีกากบาท, ดังอยู่ = ลำโพงมีคลื่นเสียง
  const mute = document.getElementById(row.mute);
  const muted = v <= 0;
  mute.classList.toggle('muted', muted);
  mute.setAttribute('aria-label', (muted ? 'เปิดเสียง' : 'ปิดเสียง') + row.name);
  mute.setAttribute('aria-pressed', String(muted));
}

function drawVolume() {
  MIX_ROWS.forEach(drawMixRow);
  paintMuteBadge();
}

/**
 * ป้ายลำโพงขีดฆ่าบนปุ่มตั้งค่า — โผล่เมื่อเสียงเกมถูกหรี่เป็นศูนย์ทั้งสองช่อง
 *
 * ปุ่มตั้งค่าคือทางเดียวที่แก้เรื่องนี้ได้ ป้ายจึงอยู่บนปุ่มนั้นเลย ไม่ใช่ลอยอยู่ที่อื่น
 * "เกมเงียบ" เป็นสถานะที่ผู้เล่นตั้งเองได้ ไม่ใช่ความผิดพลาด ป้ายจึงเป็นสีเทาเงียบ ๆ
 * ไม่ใช่จุดแดงเตือนภัยแบบป้ายจดหมาย
 */
function paintMuteBadge() {
  const btn = document.getElementById('btnSettings');
  if (!btn) return;
  const off = gameMuted();
  btn.classList.toggle('muted-hint', off);
  btn.setAttribute('aria-label', off ? 'ตั้งค่า (เสียงเกมปิดอยู่)' : 'ตั้งค่า');
}

function stepMix(ch, dir) {
  setMix(ch, getMix(ch) + dir * VOL_STEP);
  drawVolume();
  // ให้ได้ยินระดับใหม่ทันทีตอนกด ไม่ต้องออกไปลองในเกมแล้วค่อยกลับมาปรับ
  //
  // ── ทำไมช่องเพลงไม่ต้องเล่นอะไรตอนกด ──
  // เพลงเล่นค้างอยู่แล้ว การหรี่จึงได้ยินผลทันทีจากเพลงที่กำลังเล่น
  // ถ้ายิงเสียงเอฟเฟกต์ออกมาด้วย มันจะกลายเป็นการฟังระดับของ "อีกช่องหนึ่ง"
  if (ch === 'sfx') sfx.fish();
}

/**
 * ปิด/เปิดเสียงของช่องเดียว
 *
 * ── ทำไมจำระดับเดิมแยกทีละช่อง ──
 * ถ้าเก็บเป็นตัวเลขเดียว คนที่ตั้งเพลงไว้ 30% กับเอฟเฟกต์ 90% แล้วกดปิดทั้งคู่
 * จะได้ระดับเท่ากันทั้งสองช่องตอนเปิดกลับ ซึ่งไม่ใช่ค่าที่เขาตั้งไว้สักช่อง
 */
function toggleMute(ch) {
  if (getMix(ch) > 0) {
    volBeforeMute[ch] = getMix(ch);
    setMix(ch, 0);
    drawVolume();
    return;   // ปิดเสียงแล้วไม่ต้องเล่นเสียงยืนยัน มันจะไม่ได้ยินอยู่ดี
  }
  setMix(ch, volBeforeMute[ch] > 0 ? volBeforeMute[ch] : 0.8);
  drawVolume();
  // ดังขึ้นมาแล้ว ให้ได้ยินทันทีว่าดังแค่ไหน — เฉพาะช่องเอฟเฟกต์
  // เพราะเพลงเล่นค้างอยู่แล้ว จึงได้ยินผลจากเพลงที่กำลังเล่นทันทีอยู่ดี
  if (ch === 'sfx') sfx.fish();
}

// จำว่าเปิดมาจากแผงไหน แล้วคืนกลับไปที่เดิมตอนกดกลับ
// เข้าได้ทั้งจากหน้าแรกและจากหน้าหยุดชั่วคราวกลางรอบเล่น ซึ่งคนละที่กัน
let settingsFrom = [];

function showSettings(on) {
  if (on) {
    settingsFrom = [...document.querySelectorAll('.panel:not(.hidden)')];
    settingsFrom.forEach((p) => p.classList.add('hidden'));
    settingsPanel.classList.remove('hidden');
    drawVolume();
    refreshAccount();
    paintIntroSetting();
  } else {
    settingsPanel.classList.add('hidden');
    settingsFrom.forEach((p) => p.classList.remove('hidden'));
    settingsFrom = [];
  }
}

// ── พื้นหลังหอเกียรติยศของหน้าอันดับ ──
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (ทางไหนก็ได้ รวมกลับจากโปรไฟล์ผู้เล่น) ลูปหยุดเองเมื่อแผงปิด
const rankBg = makeSoftBg(document.getElementById('rankBg'),
  () => !rankPanel.classList.contains('hidden'), 'butter', 2);
new MutationObserver(() => rankBg.kick()).observe(rankPanel, { attributes: true, attributeFilter: ['class'] });

function buildStageGrid() {
  const grid = document.getElementById('stageGrid');
  grid.innerHTML = '';

  for (const st of STAGES) {
    const on = st.id === getStage().id;

    const card = document.createElement('button');
    card.className = 'stage-card' + (on ? ' on' : '');
    card.innerHTML =
      '<canvas></canvas>' +
      '<span class="row"><b></b><small></small></span>' +
      '<span class="best">สถิติ <b></b></span>' +
      '<i class="stage-info" role="button" tabindex="0" aria-label="รายละเอียดด่าน">i</i>';
    card.querySelector('b').textContent = st.name;
    card.querySelector('small').textContent = on ? 'กำลังเล่น' : st.note;
    card.querySelector('.best b').textContent = loadBest(st.id).toLocaleString('en-US');
    paintStageScene(card.querySelector('canvas'), st, 232);

    card.addEventListener('click', () => {
      if (st.id === getStage().id) return;   // เลือกอยู่แล้ว — เริ่มวิ่งด้วยปุ่ม ลุย~ ข้างล่าง
      setStage(st.id);
      unlockAudio();
      sfx.potion();
      game.reset();     // โหลดจานสีกับเส้นทางของด่านใหม่ ฉากหน้าแรกเปลี่ยนตามทันที
      buildStageGrid();
      refreshHome();
    });

    // ปุ่ม ⓘ ซ้อนอยู่บนการ์ดซึ่งเป็นปุ่มอยู่แล้ว ต้องกัน event ไม่ให้ทะลุขึ้นไป
    // ไม่งั้นกดดูรายละเอียดแล้วจะกลายเป็นเลือกด่านนั้นไปด้วย
    const info = card.querySelector('.stage-info');
    const openInfo = (e) => {
      e.stopPropagation();
      e.preventDefault();
      unlockAudio(); sfx.fish();
      showStageInfo(st);
    };
    info.addEventListener('click', openInfo);
    info.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') openInfo(e);
    });

    grid.appendChild(card);
  }
  markScrollable(grid);
}

// ── พื้นหลังประตูสู่การผจญภัยของหน้าเลือกด่าน ──
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (ทางไหนก็ได้ รวมกลับจากหน้ารายละเอียดด่าน/ติดตั้งสมบัติ) ลูปหยุดเองเมื่อแผงปิด
const stageBg = makeSoftBg(document.getElementById('stageBg'),
  () => !stagePanel.classList.contains('hidden'), 'mint', 3);
new MutationObserver(() => stageBg.kick()).observe(stagePanel, { attributes: true, attributeFilter: ['class'] });


// ── รายละเอียดด่าน ─────────────────────────────────────────
//
// หนึ่งตาไม่ได้อยู่ฉากเดียวอีกแล้ว หน้านี้จึงมีไว้ตอบคำถามเดียว:
// "เลือกด่านนี้แล้วจะได้เจออะไรบ้าง" — เรียงตามลำดับที่จะเจอจริง

/** ชื่อสิ่งกีดขวางของแต่ละธีม ใช้บอกว่าฉากนั้นหน้าตาอุปสรรคเป็นแบบไหน */
const THEME_OBSTACLES = {
  bakery: 'หนามน้ำตาล · คานเตาอบ · กล่องลัง',
  garden: 'กระบองเพชร · ซุ้มดอกไม้ · กล่องของขวัญ',
  cavern: 'หินงอก · เพดานหินย้อย · กองคริสตัล',
  beach: 'ปะการัง · ผ้าใบร่มชายหาด · ปราสาททราย',
  space: 'สะเก็ดดาว · แผงโซลาร์ · ลังขนส่ง',
  snow: 'แท่งน้ำแข็ง · กิ่งไผ่มีหิมะ · ก้อนน้ำแข็ง',
};

function showStageInfo(stage) {
  document.getElementById('siTitle').textContent = stage.name;
  document.getElementById('siLead').textContent =
    'เริ่มจากฉากนี้ แล้วไล่ไปฉากถัดไปทุก 1 นาที · มีหัวใจ 9 ดวง ชนหรือตกหลุมเสียทีละดวง';

  const list = document.getElementById('siList');
  list.innerHTML = '';
  journeyOf(stage.id).forEach((sc, i) => {
    const row = document.createElement('div');
    row.className = 'scene-row' + (i === 0 ? ' first' : '');
    row.innerHTML =
      '<span class="scene-no"></span>'
      + '<canvas class="scene-pic"></canvas>'
      + '<span class="scene-main"><b></b><small></small></span>';
    row.querySelector('.scene-no').textContent = i + 1;
    row.querySelector('b').textContent = sc.name;
    row.querySelector('small').textContent = THEME_OBSTACLES[sc.theme] || sc.note;
    paintStageScene(row.querySelector('.scene-pic'), sc, 150);
    list.appendChild(row);
  });
  markScrollable(list);

  swapPanel(stagePanel, stageInfoPanel);
}

// ── แถบเรียง/กรองการ์ด ─────────────────────────────────────
//
// ตัวเดียวใช้ได้ทั้งหน้าสมบัติและหน้าชุด เพราะสองหน้าต่างกันแค่
// "มีตัวเลือกเรียงกี่แบบ" กับ "อะไรนับว่ามีแล้ว" ที่เหลือเหมือนกันหมด
//
// เลือกไว้แบบไหนจำข้ามรอบ — คนที่ชอบเรียงตามความหายากมักชอบทุกครั้ง
// ไม่ใช่ครั้งเดียว การให้มารีเซ็ตเป็นค่าตั้งต้นทุกครั้งที่เข้าหน้าคือความรำคาญ

/** ยิ่งหายากยิ่งขึ้นก่อน — เลขน้อยมาก่อน */
const T_RANK = { legend: 0, epic: 1, rare: 2 };
const O_RANK = { high: 0, normal: 1 };

/**
 * @param opts.key    ชื่อที่ใช้จำค่าใน localStorage
 * @param opts.bar    id ของแถบกรอง
 * @param opts.box    id ของช่องติ๊ก
 * @param opts.redraw ฟังก์ชันวาดกริดใหม่
 */
function setupFilterBar({ key, bar, box, redraw }) {
  const el = document.getElementById(bar);
  const chips = [...el.querySelectorAll('.fchip')];
  const only = document.getElementById(box);

  // ค่าที่จำไว้อาจเป็นชื่อการเรียงที่ถูกถอดออกไปแล้ว ต้องเช็คว่ายังมีปุ่มนั้นอยู่จริง
  const saved = loadPref(key + '-sort', null);
  const valid = chips.some((c) => c.dataset.sort === saved);
  filterState[key] = {
    sort: valid ? saved : chips[0].dataset.sort,
    only: loadPref(key + '-only', false) === true,
  };

  const paint = () => {
    for (const c of chips) c.classList.toggle('on', c.dataset.sort === filterState[key].sort);
    only.checked = filterState[key].only;
  };

  for (const c of chips) {
    c.addEventListener('click', () => {
      if (filterState[key].sort === c.dataset.sort) return;   // กดอันเดิมซ้ำ ไม่ต้องวาดใหม่
      filterState[key].sort = c.dataset.sort;
      savePref(key + '-sort', c.dataset.sort);
      unlockAudio();
      sfx.fish();
      paint();
      redraw();
    });
  }

  only.addEventListener('change', () => {
    filterState[key].only = only.checked;
    savePref(key + '-only', only.checked);
    unlockAudio();
    sfx.fish();
    redraw();
  });

  paint();
}

const filterState = {};

/**
 * เรียงและกรองรายการตามที่แถบกรองตั้งไว้
 *
 * รับ owned/rank/order มาเป็นฟังก์ชัน เพื่อให้ใช้ได้กับทั้งสมบัติและชุด
 * โดยไม่ต้องรู้ว่าของสองอย่างนี้เก็บสถานะกันคนละแบบ
 */
function applyFilter(key, list, { owned, rank, order, level }) {
  const st = filterState[key];
  const items = st.only ? list.filter((x) => owned(x)) : list.slice();

  // ลำดับเดิมในตาราง ใช้เป็นตัวตัดสินสุดท้ายเสมอ ผลจึงคงที่ ไม่สลับไปมาเอง
  const base = new Map(list.map((x, i) => [x.id, i]));
  const gotAt = new Map(order().map((id, i) => [id, i]));

  const cmp = {
    // ได้มาล่าสุดขึ้นก่อน ของที่ยังไม่มีไปต่อท้าย (ไม่มีวันได้มา จึงไม่มีลำดับ)
    recent: (a, b) => {
      const ga = gotAt.has(a.id), gb = gotAt.has(b.id);
      if (ga !== gb) return ga ? -1 : 1;
      if (ga && gb) return gotAt.get(b.id) - gotAt.get(a.id);
      return base.get(a.id) - base.get(b.id);
    },
    rarity: (a, b) => (rank(a) - rank(b)) || (base.get(a.id) - base.get(b.id)),
    // ตัวที่ยังไม่ได้ขึ้นก่อน แล้วเรียงตาม rank (ของแมวคือราคา) — ตัวที่ใกล้ได้ที่สุดอยู่หน้าสุด
    locked: (a, b) => (Number(owned(a)) - Number(owned(b)))
      || (rank(a) - rank(b)) || (base.get(a.id) - base.get(b.id)),
    level: (a, b) => (level(b) - level(a)) || (rank(a) - rank(b)) || (base.get(a.id) - base.get(b.id)),
  };

  return items.sort(cmp[st.sort] || cmp.recent);
}

/** ข้อความแทนกริดว่าง บอกเหตุผลว่าทำไมไม่มีอะไรให้ดู */
function emptyNote(grid, text) {
  const p = document.createElement('p');
  p.className = 'grid-empty';
  p.textContent = text;
  grid.appendChild(p);
}

/**
 * รายการในหมวด "น้องแมว" ของคลังน้อง
 *
 * ไม่ใช่รายการสีขนให้ซื้อแล้ว (ระบบซื้อสีถูกถอดออก) แต่เป็น "ทุกตัวที่อยู่กับเรา":
 *   main     น้องส้ม ตัวหลักของเกม อยู่บนสุดเสมอ
 *   paint    น้องที่ระบายสีเอง
 *   grown    น้องจากกล่องที่โตเต็มวัยแล้ว ลงวิ่งได้
 *   raising  น้องที่ยังเลี้ยงอยู่ในบ้าน (แตะแล้วพาไปบ้านน้อง)
 *   locked   สายพันธุ์ที่ยังไม่เคยพบ โชว์เป็นเงาดำ
 */
/**
 * การ์ด "น้องของเรา" (ระบายสีเอง แบบเก่า) ในคลังน้องแมว — ซ่อนไว้ก่อน (ผู้ใช้ 7 พ.ย. 2026) · เปิดคืน = คืนค่า true
 * เป็นฟังก์ชันไม่ใช่ const — โค้ดตอนบูตอาจเรียกก่อนบรรทัดนี้ (เหตุผลเดียวกับ catSilhouette)
 */
function showPaintCat() { return false; }
function catEntries() {
  const out = [
    { id: 'orange', kind: 'main', skin: skinById('orange') },
  ];
  // น้องระบายสีเอาออกจากคลังน้องทุกจุด (ผู้ใช้ 4 ธ.ค. 2026 — ห้องแต่งตัวในเมืองก็เอาออกด้วย) · เปิดคืน = showPaintCat()
  if (showPaintCat()) out.push({ id: CUSTOM_ID, kind: 'paint', skin: skinById(CUSTOM_ID) });
  const cats = allCats().sort((a, b) => (a.foundAt || 0) - (b.foundAt || 0));
  for (const c of cats) {
    const grown = c.state === 'grown';
    out.push({ id: grown ? catSkinId(c) : 'raise:' + c.id, kind: grown ? 'grown' : 'raising', cat: c, skin: catSkin(c) });
  }
  const seen = new Set(cats.map((c) => c.breed));
  for (const b of BREEDS) {
    if (!seen.has(b.id)) out.push({ id: 'breed:' + b.id, kind: 'locked', breed: b, skin: catSilhouette() });
  }
  return out;
}

/**
 * เงาดำของสายพันธุ์ที่ยังไม่เคยพบ — ทรงแมวครบ แต่ไม่บอกสี
 * เป็นฟังก์ชัน (ไม่ใช่ const) เพราะ registerFresh ด้านบนไฟล์อาจเรียก catEntries()
 * ก่อนบรรทัดนี้จะถูกรัน — const ที่ยังไม่ได้ประกาศจะโยน error ตอนบูต
 */
function catSilhouette() {
  // จำผลไว้ที่ตัวฟังก์ชันเอง — ตัวแปร let ระดับไฟล์ก็ติดปัญหาเดียวกับ const
  if (!catSilhouette.skin) {
    // ทรงน้องส้มแบบใหม่ แต่ตอนวาด shade = ระบายทั้งตัวเป็นเงาม่วงนุ่มเรืองขาว (render/shade.js — ผู้ใช้ 7 พ.ย. 2026)
    catSilhouette.skin = { ...skinById('orange'), id: 'silhouette', noPhoto: true, shade: true };
  }
  return catSilhouette.skin;
}

const catEntryById = (id) => catEntries().find((x) => x.id === id) || null;

/** ป้ายเล็กใต้ชื่อบนการ์ด */
function catEntryTag(x) {
  if (x.kind === 'main') return 'ตัวหลัก';
  if (x.kind === 'paint') return 'ระบายสีเอง';
  if (x.kind === 'raising') return 'Lv.' + levelOf(x.cat) + ' กำลังเลี้ยง';
  if (x.kind === 'grown') return x.skin.breedName;
  return 'ยังไม่เคยพบ';
}

/** คำบอกใต้ช่องพรีวิว — ตัวนี้คือใคร มาจากไหน */
function catEntryHint(x) {
  if (x.kind === 'main') return 'ตัวหลักของเกม และพี่เลี้ยงของน้อง ๆ ทุกตัวในบ้าน';
  if (x.kind === 'paint') return 'น้องที่เราระบายสีเอง ระบายใหม่ได้ที่หน้าสร้างสรรค์';
  const sex = x.cat ? (x.cat.sex === 'f' ? '♀ ตัวเมีย' : '♂ ตัวผู้') : '';
  if (x.kind === 'grown') return sex + ' · ' + x.skin.breedName + ' · โตเต็มวัยแล้ว ลงวิ่งได้';
  if (x.kind === 'raising') {
    return sex + ' · ' + x.skin.breedName + ' · กำลังเลี้ยงอยู่ที่บ้านน้อง';
  }
  return 'สายพันธุ์ที่ยังไม่เคยพบ — อาจเจอในกล่องระหว่างวิ่ง';
}

/**
 * กริดหมวดน้องแมวในคลังน้อง
 *
 * แตะการ์ด = เลือกขึ้นไปโชว์ในช่องซ้าย ไม่ใช่เปลี่ยนตัวทันที
 * น้องส้มกับน้องระบายสีปักไว้หน้าสุดเสมอไม่ว่าจะเรียงแบบไหน — สองตัวนี้คือตัวที่ทุกคนมี
 */
function buildSkinStashGrid() {
  const grid = document.getElementById('skinStashGrid');
  grid.innerHTML = '';

  // น้องระบายสี (แบบเก่า) ซ่อนไว้ก่อน (ผู้ใช้ 7 พ.ย. 2026) — ข้อมูล/หน้าสร้างสรรค์ยังอยู่ครบ เปิดคืน = showPaintCat()
  // น้องที่ยังวาดด้วยลายเส้นเก่า (ลูกแมว/วัยรุ่นตัววาดเดิม · สายพันธุ์ที่ยังไม่ได้วาดใหม่) ซ่อนไว้ก่อน (ผู้ใช้ 14 พ.ย. 2026)
  //   ข้อมูลน้องยังอยู่ครบ (เลี้ยงที่บ้านน้องได้ตามเดิม) — โชว์ = น้องแบบใหม่ (useCat2) รวมน้องจิบิ
  // ลูกแมว (กำลังเลี้ยง) ย้ายไปหน้า "ลูกแมว" แล้ว (ผู้ใช้ 30 พ.ย. 2026 · buildKittenGrid)
  const all = catEntries().filter((x) => (showPaintCat() || x.kind !== 'paint') && x.kind !== 'raising' && (!x.cat || useCat2(x.skin)));
  const pinned = all.filter((x) => x.kind === 'main' || x.kind === 'paint');
  const rest = applyFilter('skin', all.filter((x) => !pinned.includes(x)), {
    owned: (x) => x.kind !== 'locked',
    // สายพันธุ์ที่พบยากขึ้นก่อน (น้ำหนักสุ่มน้อย = หายาก)
    rank: (x) => breedOf(x.cat ? x.cat.breed : x.breed.id).w,
    order: () => all.filter((x) => x.cat).map((x) => x.id),
    level: (x) => (x.cat ? levelOf(x.cat) : 0),
  });
  const list = [...pinned, ...rest];

  const using = getSkin().id;
  for (const x of list) {
    const on = x.id === using;
    const locked = x.kind === 'locked';

    // การ์ดวุ้นใสนุ่ม (.ck-card — ผู้ใช้ 6 พ.ย. 2026) ห้าใบต่อแถว ไม่มีช่องพรีวิวซ้ายแล้ว
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ck-card cat-card kind-' + x.kind + (on ? ' on' : '') + (locked ? ' locked' : '');
    // บนการ์ดเหลือแค่ชื่อน้อง (ผู้ใช้ 7 พ.ย. 2026) — สายพันธุ์/สถานะไปดูในหน้ารายละเอียด (catEntryTag / catEntryHint)
    card.innerHTML = '<span class="ck-face"><canvas width="140" height="140"></canvas></span><b></b>';
    card.querySelector('b').textContent = locked ? '???' : (x.cat ? nameOf(x.cat) : x.skin.name);
    if (x.cat) {
      const sex = document.createElement('i');
      sex.className = 'sex-tag ' + x.cat.sex;
      sex.textContent = x.cat.sex === 'f' ? '♀' : '♂';
      sex.setAttribute('aria-label', x.cat.sex === 'f' ? 'ตัวเมีย' : 'ตัวผู้');
      card.appendChild(sex);
    }

    // t=60 ไม่ใช่ 0 เพราะที่ t=0 แมวกำลังหลับตาพอดี รูปตัวอย่างจะดูเหมือนหลับ
    // น้องที่ยังเด็กวาดตัวเล็กลงตามวัย ให้เห็นตั้งแต่ในกริดว่ายังเป็นลูกแมว
    const k = x.kind === 'raising' ? sizeOf(levelOf(x.cat)) : 1;
    // ผ้าใบละเอียด 200 แต่พิกัดวาดยังเป็น 140 — การ์ดยืดตามจอแล้วรูปไม่เบลอ
    paintMini(card.querySelector('canvas'), 200, (c) => { c.scale(200 / 140, 200 / 140); drawStashCat(c, 80, 128, 2.19 * k, x.skin, 60, { head: true, logical: 140 }); });

    setDot(card, !locked && isFresh('skin', x.id));
    // แตะ = เข้าหน้ารายละเอียดน้องเต็มตัวเลย (แบบหน้าชุด "ขนล้วน" — ผู้ใช้ 6 พ.ย. 2026)
    card.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      stashSel.skin = x.id;
      markSeen('skin', x.id);
      openCatDetail(x.id, list.map((e) => e.id));
    });

    grid.appendChild(card);
  }
  markScrollable(grid);
}

/**
 * กริดหมวดลูกแมว (ผู้ใช้ 30 พ.ย. 2026) — น้องที่ยังไม่โต (กำลังเลี้ยงที่บ้าน)
 *   การ์ดแบบเดียวกับหน้าน้องแมว (ตัวเล็กตามวัย) · แตะ = หน้ารายละเอียดน้อง (openCatDetail)
 *   ลูกแมวลายเส้นเก่าก็โชว์ที่นี่ (หน้าน้องแมวยังซ่อนตัวลายเส้นเก่า) · ยังไม่มีลูกแมว = ข้อความบอกทางไปหาน้อง
 */
function buildKittenGrid() {
  const grid = document.getElementById('kittenGrid');
  grid.innerHTML = '';
  const all = catEntries().filter((x) => x.kind === 'raising');
  const list = applyFilter('kitten', all, {
    owned: () => true,
    rank: (x) => breedOf(x.cat.breed).w,
    order: () => all.map((x) => x.id),
    level: (x) => levelOf(x.cat),
  });
  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'kitten-empty';
    empty.textContent = 'ยังไม่มีลูกแมว — ช่วยน้องแมวคืนมาจากบอสในโหมด Weekly Boss แล้วพากลับมาเลี้ยงที่บ้านน้องได้เลย';
    grid.appendChild(empty);
    return;
  }
  for (const x of list) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ck-card cat-card kind-raising';
    card.innerHTML = '<span class="ck-face"><canvas width="140" height="140"></canvas></span><b></b>';
    card.querySelector('b').textContent = nameOf(x.cat);
    const sex = document.createElement('i');
    sex.className = 'sex-tag ' + x.cat.sex;
    sex.textContent = x.cat.sex === 'f' ? '♀' : '♂';
    sex.setAttribute('aria-label', x.cat.sex === 'f' ? 'ตัวเมีย' : 'ตัวผู้');
    card.appendChild(sex);
    const k = sizeOf(levelOf(x.cat));   // ตัวเล็กตามวัย
    paintMini(card.querySelector('canvas'), 200, (c) => { c.scale(200 / 140, 200 / 140); drawStashCat(c, 80, 128, 2.19 * k, x.skin, 60, { head: true, logical: 140 }); });
    setDot(card, isFresh('skin', x.id));
    card.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      stashSel.kitten = x.id;
      markSeen('skin', x.id);
      openCatDetail(x.id, list.map((e) => e.id));
    });
    grid.appendChild(card);
  }
  markScrollable(grid);
}

/**
 * กล่องยืนยันแบบใช้ซ้ำได้ คืน Promise<boolean>
 *
 * ── ทำไมไม่ใช้ confirm() ของเบราว์เซอร์ ──
 * มันบล็อกทั้งหน้า หน้าตาไม่เข้ากับเกม และบนมือถือบางตัวขึ้นชื่อโดเมนกำกับ
 * ซึ่งทำให้ดูเหมือนป๊อปอัปแปลกปลอมจนคนกดยกเลิกทิ้งทั้งที่ตั้งใจจะซื้อ
 *
 * เปิดซ้อนบนแผงที่เปิดค้างอยู่ ไม่ได้ปิดแผงเดิม ผู้เล่นจึงยังเห็นว่ายืนยันจากหน้าไหน
 *
 * @param opts.art  ฟังก์ชันวาดรูปตัวอย่างลงบน canvas ถ้าไม่ส่งมาจะซ่อนช่องรูป
 * @param opts.cost ราคา ถ้าไม่ส่งมาจะซ่อนแถบราคา (ใช้กับกล่องยืนยันที่ไม่ใช่การซื้อได้)
 */
let cancelConfirm = null;

function confirmBox(opts) {
  // ปิดกล่องเก่าที่ยังค้างอยู่ก่อนเสมอ
  // ถ้าไม่ทำ listener ของรอบเก่าจะยังเกาะปุ่มเดิมอยู่ พอกดยืนยันรอบใหม่
  // handler ทั้งสองรอบจะทำงานพร้อมกัน = จ่ายเงินซ้ำสองครั้งจากการกดครั้งเดียว
  if (cancelConfirm) cancelConfirm();

  const panel = document.getElementById('confirmPanel');
  const art = document.getElementById('confirmArt');
  const cost = document.getElementById('confirmCost');

  // look: 'card' = หน้าตาชุดเดียวกับหน้าสรุปคะแนน (ดู .confirm-pop.card ใน style.css)
  panel.querySelector('.confirm-pop').classList.toggle('card', opts.look === 'card');
  document.getElementById('confirmTitle').textContent = opts.title || '';
  document.getElementById('confirmBody').textContent = opts.body || '';
  document.getElementById('confirmYes').textContent = opts.okText || 'ยืนยัน';
  // ปุ่ม "ตกลง" ทุกที่ = วุ้นมิ้นต์ใสแบบปุ่มเล่นหน้าแรก (.okbtn ใน style.css)
  document.getElementById('confirmYes').classList.toggle('okbtn', opts.okText === 'ตกลง');
  document.getElementById('confirmNo').textContent = opts.cancelText || 'ยกเลิก';
  // alertOnly = กล่องแจ้งเตือนปุ่มเดียว (เช่นชื่อซ้ำ) ไม่มีอะไรให้ยกเลิก
  // ใช้ style ไม่ใช่ hidden — .btn ตั้ง display เองซึ่งชนะแอตทริบิวต์ hidden
  document.getElementById('confirmNo').style.display = opts.alertOnly ? 'none' : '';

  cost.classList.toggle('hidden', !opts.cost);
  if (opts.cost) {
    document.getElementById('confirmPrice').textContent = opts.cost.toLocaleString('en-US');
  }

  const after = document.getElementById('confirmAfter');
  after.textContent = opts.after || '';
  after.classList.toggle('bad', Boolean(opts.afterBad));

  art.hidden = !opts.art;
  if (opts.art) paintMini(art, 96, opts.art);

  panel.classList.remove('hidden');

  return new Promise((resolve) => {
    const done = (ok) => {
      cancelConfirm = null;
      panel.classList.add('hidden');
      // ต้องถอด listener ทุกครั้ง ไม่งั้นเปิดกล่องรอบหน้าจะมีตัวเก่าค้างอยู่
      // แล้ว resolve ของรอบเก่าจะยิงซ้ำ (Promise ที่ resolve แล้วเงียบ แต่ handler ยังทำงาน)
      yes.removeEventListener('click', onYes);
      no.removeEventListener('click', onNo);
      panel.removeEventListener('click', onBackdrop);
      resolve(ok);
    };
    const onYes = () => { unlockAudio(); sfx.fish(); done(true); };
    const onNo = () => { unlockAudio(); sfx.fish(); done(false); };
    // กดพื้นหลังนอกกล่อง = ยกเลิก ทางออกที่คนคาดหวังจากกล่องแบบนี้
    const onBackdrop = (e) => { if (e.target === panel) onNo(); };

    const yes = document.getElementById('confirmYes');
    const no = document.getElementById('confirmNo');
    yes.addEventListener('click', onYes);
    no.addEventListener('click', onNo);
    panel.addEventListener('click', onBackdrop);

    // ปิดจากทางอื่น (กดเล่น กดกลับหน้าแรก) ต้องนับเป็น "ยกเลิก" ไม่ใช่ค้างไว้เฉย ๆ
    cancelConfirm = () => done(false);
  });
}

// รูปบนการ์ดชุด (รูปจากหลังบ้าน + ภาพวาดเดิม) ย้ายไป src/outfit-cards.js — ห้องแต่งตัวในเมืองใช้ร่วมกัน
/**
 * เรียง "หายาก" ในหมวดชุดแมว (ผู้ใช้ 7 พ.ย. 2026) — ระดับ S ตามลำดับที่ผู้ใช้กำหนด แล้วตามด้วยที่เหลือตามเดิม
 * หนุ่มไทยโจงกระเบน (ซ้าย) + สไบไทย (ขวา) ต้องติดกันในแถวเดียวกันเสมอ รูปน้องจะหันหน้าเข้าหากัน
 * ถ้าหนุ่มไทยตกช่องสุดท้ายของแถว → ทั้งคู่ขึ้นแถวใหม่ ใบถัดไปเลื่อนขึ้นมาแทนที่
 * ใช้เฉพาะเรียงแบบ "หายาก" — "ล่าสุด" เรียงตามลำดับที่ได้มาตามปกติ · list ถูกจัดใหม่ในตัว
 */
const RARE_ORDER = ['sweet', 'princess', 'chawee', 'jong', 'sabai', 'noble'];
function arrangeRare(list, grid) {
  const pos = (o) => { const i = RARE_ORDER.indexOf(o.id); return i < 0 ? RARE_ORDER.length : i; };
  const base = new Map(list.map((o, i) => [o.id, i]));
  list.sort((a, b) => (pos(a) - pos(b)) || (base.get(a.id) - base.get(b.id)));
  const ji = list.findIndex((o) => o.id === 'jong');
  const si = list.findIndex((o) => o.id === 'sabai');
  if (ji < 0 || si < 0) return;
  const [sab] = list.splice(si, 1);
  const j = list.findIndex((o) => o.id === 'jong');
  list.splice(j + 1, 0, sab);
  // จำนวนใบต่อแถวตามที่กริดวางจริง (คอม 5 · จอสัมผัส 4) — กริดยังซ่อนอยู่ใช้ค่าตามชนิดเครื่อง
  const tpl = getComputedStyle(grid).gridTemplateColumns;
  const cols = tpl && tpl !== 'none' ? tpl.split(' ').length
    : matchMedia('(hover: none) and (pointer: coarse)').matches ? 4 : 5;
  if (cols > 1 && j % cols === cols - 1 && j + 2 < list.length) {
    const [next] = list.splice(j + 2, 1);
    list.splice(j, 0, next);
  }
}

function buildOutfitGrid() {
  const grid = document.getElementById('outfitGrid');
  grid.innerHTML = '';

  const s = getSkin();

  // โชว์ทุกชุดไม่ใช่เฉพาะที่ปลดล็อก ชุดที่ยังไม่ได้เป็นขาวดำ
  // คนเล่นจึงเห็นว่ามีอะไรให้ตามเก็บ ซึ่งเป็นเหตุผลที่จะกดตู้กาช่าต่อ
  // ติ๊ก "ดูเฉพาะสิ่งที่มี" เมื่อไหร่ก็กลับไปเห็นแค่ของตัวเองเหมือนเดิม
  const list = applyFilter('outfit', OUTFITS, {
    owned: (o) => isOwned(o.id),
    rank: (o) => (o.rarity ? O_RANK[o.rarity] : 9),
    order: outfitOrder,
    level: () => 0,
  });
  if (filterState.outfit?.sort === 'rarity') arrangeRare(list, grid);

  if (!list.length) {
    emptyNote(grid, 'ยังไม่มีชุดเลย ไปสุ่มที่ตู้กาช่าก่อนนะ');
    markScrollable(grid);
    return;
  }

  for (const o of list) {
    const got = isOwned(o.id);
    const on = got && o.id === s.outfit.id;

    // ── การ์ดใหญ่สามใบต่อแถว (แบบที่ผู้ใช้วาง 15 ต.ค.) — รูปเต็มตัวด้านบน ชื่อด้านล่าง ──
    // ชุดระดับ S กรอบต่างจากระดับ A: ขอบชมพูพีช + วงม่วงเข้ม + ประกายวิ้ง (style.css .oc-card.s)
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'oc-card' + (o.rarity === 'high' ? ' s' : '') + (on ? ' on' : '') + (got ? '' : ' locked');
    card.innerHTML = '<span class="oc-art"><canvas></canvas></span><b></b>';
    card.querySelector('b').textContent = o.name;
    paintOutfitArt(card.querySelector('canvas'), s, o);
    setDot(card, got && isFresh('outfit', o.id));

    // แตะแล้วเข้าหน้ารายละเอียดเลย (ไม่มีช่องพรีวิวซ้ายแล้ว) — หน้านั้นมีปุ่มใส่/ไปสุ่มให้ครบ
    card.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      stashSel.outfit = o.id;
      markSeen('outfit', o.id);
      // ส่งรายการตามลำดับที่เห็นในกริด — ลูกศรในหน้ารายละเอียดเลื่อนดูชุดอื่นต่อได้เลย
      openOutfitDetail(o.id, stashPanel, list.map((x) => x.id));
    });

    grid.appendChild(card);
  }
  markScrollable(grid);
}

// ── ข่าวสาร (โทรโข่ง) ──────────────────────────────────────
//
// ซ้าย = หัวข้อ  ขวา = ข่าวที่เลือก (รูปใหญ่ก่อนตัวหนังสือ) — วาดใน news.js
// เปิดข่าวไหน = นับว่าอ่านข่าวนั้นแล้ว จุดแดงบนปุ่มนับเฉพาะข่าวที่ยังไม่เคยเปิด

const newsPanel = document.getElementById('newsPanel');
// ── พื้นหลังบอร์ดข่าว ── ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด ลูปหยุดเองเมื่อแผงปิด
const newsBg = makeSoftBg(document.getElementById('newsBg'),
  () => !newsPanel.classList.contains('hidden'), 'peach', 4);
new MutationObserver(() => newsBg.kick()).observe(newsPanel, { attributes: true, attributeFilter: ['class'] });
let newsPick = null;

function refreshNewsDot() {
  const n = newsUnread();
  const dot = document.getElementById('newsDot');
  dot.textContent = n === 0 ? '' : n > 9 ? '9+' : n;
  dot.classList.toggle('hidden', n === 0);
}

function drawNews() {
  newsPick = renderNews(
    document.getElementById('newsList'), document.getElementById('newsView'), newsPick,
    (id) => { sfx.fish(); newsPick = id; drawNews(); },
  );
  if (newsPick) markNewsSeen(newsPick);
  refreshNewsDot();
}

document.getElementById('btnNews').addEventListener('click', async () => {
  unlockAudio(); startMusic();
  sfx.fish();
  newsPick = null;          // เปิดใหม่ทุกครั้งเริ่มที่ข่าวบนสุด (ปักหมุด/ล่าสุด)
  showPanel(newsPanel);
  drawNews();               // ของในเครื่องขึ้นก่อน ไม่ต้องรอเน็ต
  const changed = await syncNews(true);
  if (changed && !newsPanel.classList.contains('hidden')) drawNews();
});
document.getElementById('newsBack').addEventListener('click', () => {
  unlockAudio();
  newsPanel.classList.add('hidden');
  startPanel.classList.remove('hidden');
  refreshNewsDot();
});

// ── กล่องจดหมาย ────────────────────────────────────────────
//
// สองหน้า: รายการ → อ่านทีละฉบับ กดรับของขวัญได้จากทั้งสองหน้า
// ของขวัญจ่ายผ่านระบบเจ้าของเงินเสมอ (addGold ของ gacha.js / addGems ของ vault.js)
// ห้ามเขียน localStorage ตรง ๆ ไม่งั้นตัวเลขบนจอไม่ขยับและรอบหน้าโดนเขียนทับ

const inboxPanel = document.getElementById('inboxPanel');
// ── พื้นหลังกล่องจดหมายวิเศษ ── ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (รวมกลับจากหน้าอ่านจดหมาย) ลูปหยุดเองเมื่อแผงปิด
const mailBg = makeSoftBg(document.getElementById('mailBg'),
  () => !inboxPanel.classList.contains('hidden'), 'rose', 5);
new MutationObserver(() => mailBg.kick()).observe(inboxPanel, { attributes: true, attributeFilter: ['class'] });
const mailReadPanel = document.getElementById('mailReadPanel');
let mrCurrent = null;

/** จุดแดงบนไอคอน — โผล่เมื่อยังไม่อ่าน หรือยังมีของค้างรับ */
function refreshMailDot() {
  const n = badgeCount();
  const dot = document.getElementById('mailDot');
  // โชว์จำนวนฉบับที่ค้างอยู่ ไม่ใช่จุดเปล่า — "มีของค้าง 1 ฉบับ" กับ "ค้าง 8 ฉบับ"
  // เป็นคนละเรื่องกันสำหรับคนตัดสินใจว่าจะเปิดดูตอนนี้หรือไว้ทีหลัง
  // ไม่มีของค้าง = ไม่ใส่ตัวหนังสือเลย ไม่ใช่ใส่ "0" แล้วค่อยซ่อนด้วยคลาส
  // ป้ายจึงว่างจริง ๆ ถ้าวันหลังกฎซ่อนพลาดไป อย่างมากก็เห็นจุดเปล่า ไม่ใช่เลข 0
  // เกิน 9 ใส่ 9+ แทนเลขจริง ไม่งั้นป้ายจะยืดจนล้นออกนอกปุ่ม (กฎเดียวกับปุ่มกิจกรรม)
  dot.textContent = n === 0 ? '' : n > 9 ? '9+' : n;
  dot.classList.toggle('hidden', n === 0);
}

/** แถวของขวัญ ใช้ทั้งในรายการและหน้าอ่าน */
function rewardChips(reward) {
  if (!reward) return '';
  const out = [];
  if (reward.gold) {
    out.push(`<span class="mail-reward"><span class="coin" aria-hidden="true"></span>`
      + `${reward.gold.toLocaleString('en-US')}</span>`);
  }
  if (reward.gems) {
    out.push(`<span class="mail-reward"><span class="gem" aria-hidden="true"></span>`
      + `${reward.gems.toLocaleString('en-US')}</span>`);
  }
  return out.join('');
}

/** จ่ายของขวัญจริง — ที่เดียวที่แตะเงิน จะได้ไม่ลืมเส้นทางไหน */
function payReward(reward) {
  if (!reward) return;
  if (reward.gold) addGold(reward.gold);
  if (reward.gems) addGems(reward.gems);
  if (reward.ticket) addTickets(RAINBOW, reward.ticket);   // ตั๋วรุ้ง (รางวัลเลเวล)
  refreshGold();
  refreshProfile();
}

// ── กล่องฉลองตอนได้ของ ──────────────────────────────────────
//
// ใช้ร่วมกันระหว่างกล่องจดหมายกับหน้ากิจกรรม (ตู้กาช่ามีของตัวเองอยู่ในการ์ด
// เพราะมันต้องเล่นต่อจากแอนิเมชันเปิดหีบ/แคปซูลในกรอบเดียวกัน)
//
// เปิดทับแผงที่ค้างอยู่ข้างหลัง ไม่ได้สลับแผง — คนกดรับของยังอยู่ที่หน้าเดิม
// พอปิดกล่องจึงกลับมาเจอรายการที่ค้างไว้ทันที ไม่ต้องกดกลับเข้าไปใหม่

const rewardPanel = document.getElementById('rewardPanel');
// ── พื้นหลังฉลองตอนได้ของ ── กล่องรับของ + ผลสุ่มตู้กาช่า (ทุกหน้าที่มีริบบิ้นโปรย)
// ตัวเฝ้าคลาสปลุกลูปตอนกล่องเปิด และเริ่มจังหวะเปิด (แสงโผล่ → คลื่นแสง → ประกาย) ใหม่ทุกครั้ง
const rewardCelebrate = makeCelebrateBg(document.getElementById('rewardCelebrate'),
  () => !rewardPanel.classList.contains('hidden'), rewardPanel.querySelector('.reward-pop'));
new MutationObserver(() => rewardCelebrate.kick()).observe(rewardPanel, { attributes: true, attributeFilter: ['class'] });
const gachaResultEl = document.getElementById('gachaResult');
const gachaCelebrate = makeCelebrateBg(document.getElementById('gachaCelebrate'),
  () => !gachaResultEl.classList.contains('hidden') && !document.getElementById('gachaPanel').classList.contains('hidden'),
  gachaResultEl);
new MutationObserver(() => gachaCelebrate.kick()).observe(gachaResultEl, { attributes: true, attributeFilter: ['class'] });

/** การ์ดของรางวัลหนึ่งใบ — ทองกับเพชรใช้ทรงเดียวกับการ์ดผลสุ่มในตู้กาช่า */
function rewardCard(kind, amount, label) {
  const isGold = kind === 'gold';
  const card = document.createElement('div');
  // ── ทำไมการ์ดเพชรใช้คลาส 'gems' ไม่ใช่ 'gem' ──
  // '.gem' คือคลาสของ "ไอคอนเพชร" ซึ่งวาดรูปทรงด้วย width/height 19px
  // บวก clip-path ข้าวหลามตัด ถ้าเอาชื่อเดียวกันมาใส่ที่ตัวการ์ดด้วย การ์ดจะโดน
  // กฎนั้นบีบเหลือสูง 19px แล้วถูก clip เป็นข้าวหลามตัดจนไอคอน ตัวเลข และป้าย
  // ข้างในหายไปทั้งใบ — เห็นเป็นขีดแบน ๆ แทนที่จะเป็นการ์ดรางวัล
  // ฝั่งทองไม่โดนเพราะคลาสการ์ดคือ 'gold' ส่วนคลาสไอคอนคือ 'coin' คนละชื่อกันอยู่แล้ว
  card.className = 'got-card ' + (isGold ? 'gold' : 'gems');
  card.innerHTML = `<span class="${isGold ? 'coin' : 'gem'} big" aria-hidden="true"></span>`
    + '<b></b><small></small>';
  card.querySelector('b').textContent = '+' + amount.toLocaleString('en-US');
  card.querySelector('small').textContent = label;
  return card;
}

/**
 * โชว์กล่องฉลองพร้อมริบบิ้นกับเสียง
 * @param title       หัวเรื่อง เช่น "รับของขวัญแล้ว!"
 * @param reward      { gold, gems } — ช่องที่เป็นศูนย์จะไม่ขึ้นการ์ด
 * @param opts.note   บรรทัดใต้การ์ด ใช้ตอนผลลัพธ์ไม่มีการ์ดให้โชว์
 * @param opts.cards  การ์ดที่ผู้เรียกทำมาเอง วางก่อนการ์ดทองกับเพชร
 *                    (ของที่ไม่ใช่สกุลเงิน เช่นแมวที่เพิ่งปลดล็อก ต้องวาดรูปเอง)
 * @param opts.quiet  ไม่ต้องริบบิ้นกับเสียงเฉลิมฉลอง
 *
 * ── ทำไมมีโหมดเงียบ ──
 * กล่องนี้ใช้กับผลลัพธ์ที่ "ไม่ได้ของ" ด้วย (ให้หัวใจแล้วน้องแค่มอง ดู src/pet.js)
 * ริบบิ้นกับเสียงเย้ในจังหวะนั้นจะอ่านเป็นเสียดสี ไม่ใช่การฉลอง
 */
function showReward(title, reward, opts = {}) {
  const row = document.getElementById('rewardRow');
  row.innerHTML = '';
  document.getElementById('rewardTitle').textContent = title;

  const note = document.getElementById('rewardNote');
  note.textContent = opts.note || '';
  note.classList.toggle('hidden', !opts.note);

  const cards = opts.cards ? [...opts.cards] : [];
  if (reward.gems) cards.push(rewardCard('gem', reward.gems, 'เพชรชมพู'));
  if (reward.gold) cards.push(rewardCard('gold', reward.gold, 'เหรียญทอง'));
  cards.forEach((card, i) => {
    card.style.setProperty('--d', (i * 0.12).toFixed(2) + 's');
    row.appendChild(card);
  });

  rewardPanel.classList.remove('hidden');
  unlockAudio();
  if (opts.quiet) {
    sfx.fish();
    return;
  }
  burstConfetti('rewardConfetti');
  sfx.bonus();
  setTimeout(() => sfx.cheer(), 220);
}

function closeReward() {
  rewardPanel.classList.add('hidden');
  document.getElementById('rewardRow').innerHTML = '';
  // ริบบิ้นที่ยังตกไม่จบต้องล้างด้วย ไม่งั้นค้างกลางอากาศตอนเปิดกล่องรอบหน้า
  document.getElementById('rewardConfetti').innerHTML = '';
}

document.getElementById('rewardClose').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  closeReward();
});
// กล่องคลุมทั้งจอ กดตรงไหนก็ปิดได้ เผื่อแตะมั่วก่อนหาปุ่มเจอ
rewardPanel.addEventListener('click', (e) => {
  if (e.target === rewardPanel) closeReward();
});

// ── ให้หัวใจน้อง ───────────────────────────────────────────
//
// ปุ่มหัวใจข้างหัวน้องในล็อบบี้ กดแล้วน้องดีใจแล้วให้ของขวัญ เว้นสองชั่วโมงต่อครั้ง
//
// หน้าที่แบ่งกันสามส่วน:
//   src/pet.js   ตารางของขวัญ ระยะคูลดาวน์ และการจำเวลาที่กดล่าสุด
//   src/game.js  แอนิเมชันบน canvas (หัวใจลอยไปหาน้อง แล้วน้องดีใจ)
//   ที่นี่        ตัวปุ่ม ป้ายเวลา และการจ่ายของจริง

const loveBtn = document.getElementById('btnLove');
const loveTag = document.getElementById('loveTag');

/**
 * ของขวัญที่สุ่มได้แล้วแต่ยังไม่ได้จ่าย
 *
 * ── ทำไมต้องพักไว้ ไม่จ่ายทันทีตอนกด ──
 * ตัวเลขทองมุมขวาบนโชว์อยู่ตลอด ถ้าจ่ายตอนกด ตัวเลขจะกระโดดขึ้นก่อนที่หัวใจ
 * จะลอยไปถึงตัวน้องด้วยซ้ำ ผู้เล่นจึงรู้ผลก่อนดูแอนิเมชันจบ ซึ่งฆ่าการลุ้นทิ้งทั้งหมด
 *
 * ── แล้วถ้ากดเล่นระหว่างแอนิเมชันล่ะ ──
 * ของไม่หาย showIntro() เรียก settleLove(false) ให้ก่อนทุกครั้ง — จ่ายเงียบ ๆ
 * โดยไม่เปิดกล่อง คูลดาวน์ถูกตั้งไปตั้งแต่ตอนกดแล้ว จึงไม่มีทางกดซ้ำเอาของสองรอบ
 */
let pendingGift = null;

/**
 * จ่ายของขวัญที่ค้างอยู่
 * @param show เปิดกล่องฉลองด้วยไหม (false = จ่ายเงียบ ๆ ตอนถูกขัดจังหวะ)
 */
function settleLove(show) {
  if (!pendingGift) return;
  const gift = pendingGift;
  pendingGift = null;

  if (gift.gold > 0) {
    payReward({ gold: gift.gold });
    if (show) showReward('น้องให้ของขวัญ!', { gold: gift.gold });
    return;
  }

  // รอบที่ไม่ได้ทอง — ยังต้องมีกล่องสรุป ไม่งั้นคนกดจะไม่รู้ว่าจบแล้วหรือค้างอยู่
  // แต่ปิดริบบิ้นกับเสียงเย้ทิ้ง เพราะไม่มีอะไรให้ฉลอง (ดูโหมดเงียบใน showReward)
  if (show) {
    showReward('น้องมองคุณตาแป๋ว', {}, {
      quiet: true,
      // สองบรรทัดพอดี (\n + white-space: pre-line ที่ #rewardNote) — ปล่อยตัดเองได้สามบรรทัดเบี้ยว ๆ
      note: 'รอบนี้น้องไม่ได้ให้ของขวัญ แต่ดีใจมากที่คุณมาหา\nอีก 2 ชั่วโมงมาเล่นกับน้องอีกนะ',
    });
  }
}

/** เขียนหน้าตาปุ่มให้ตรงกับคูลดาวน์ตอนนี้ */
function refreshLove() {
  const left = petLeftMs();
  const ready = left === 0;
  loveBtn.disabled = !ready;
  // พร้อมให้ = ไม่มีป้าย (ตัวปุ่มหัวใจเต้นตุบ ๆ บอกเองแล้ว) · นับถอยหลัง = ป้ายเวลาอย่างเดียว (ผู้ใช้ 3 พ.ย.)
  loveTag.textContent = ready ? '' : petLeftText(left);
  loveTag.classList.toggle('off', ready);
  // ป้ายเป็น aria-hidden (มันคือของประดับตัวปุ่ม) ข้อความสำหรับโปรแกรมอ่านจอ
  // จึงต้องอยู่ที่ตัวปุ่มเอง ไม่งั้นคนที่ใช้เสียงอ่านจะได้ยินแค่ "ให้หัวใจน้อง"
  // ตลอดเวลา โดยไม่มีทางรู้เลยว่าตอนนี้กดไม่ได้เพราะอะไร
  loveBtn.setAttribute('aria-label',
    ready ? 'ให้หัวใจน้อง' : 'ให้หัวใจน้องได้อีกครั้งในอีก ' + petLeftText(left));
}

function doLove() {
  if (!canPet() || game.love) return;

  // ตั้งคูลดาวน์ก่อนเล่นแอนิเมชัน ไม่ใช่หลัง — ระหว่างสองวินาทีกว่าที่หัวใจลอยอยู่
  // ปุ่มยังกดได้อยู่ถ้าไม่ตั้งตรงนี้ กดรัวก็จะได้ของหลายรอบจากคูลดาวน์เดียว
  markPetted();
  refreshLove();

  pendingGift = rollPetGift();
  unlockAudio();
  sfx.love();
  game.startLove(() => settleLove(true));
}

loveBtn.addEventListener('click', doLove);

// ── แตะตัวน้อง ──
// กดแล้วน้องทำท่าน่ารักท่าหนึ่งใน 5 ท่า วนไปเรื่อย ๆ (ตารางท่าอยู่ใน game.js)
//
// ที่นี่ทำแค่สองอย่าง: ปลดล็อกเสียง (ต้องเกิดในจังหวะที่ผู้ใช้กดจริง ไม่งั้น
// เบราว์เซอร์บล็อก) แล้วส่งต่อให้เกม ส่วนจะเล่นท่าไหน เสียงอะไร แตะซ้ำแล้วยังไง
// เป็นเรื่องของเกมทั้งหมด — หน้าจอไม่ควรรู้ว่าน้องมีกี่ท่า
document.getElementById('btnPet').addEventListener('click', () => {
  unlockAudio();
  game.tapCat();
});

// ── ตำแหน่งปุ่ม ──
// ตัวเลขจริงอยู่ที่ LOVE_BTN ใน game.js ที่เดียว เพราะหัวใจที่ลอยออกจากปุ่ม
// วาดบน canvas และต้องออกจากจุดเดียวกับที่ CSS วางปุ่มไว้เป๊ะ ๆ
// เวทีเป็นอัตราส่วน 960:420 ตายตัว เปอร์เซ็นต์จึงหารตรงจากพิกัดฉากได้เลย
// ── พิกัดฉาก → เปอร์เซ็นต์ของแผงหน้าแรก ──
// แผงกินเต็มเวที แต่ผ้าใบเกมไม่ได้เต็มเวทีเสมอ — จอ 4:3 (iPad) ผ้าใบอยู่กลางจอ เหลือแถบบน-ล่าง
// ถ้าหารพิกัดฉากตรง ๆ ปุ่มใส (หัวใจ ตัวน้อง กล่องแมว) จะเลื่อนออกจากของที่วาดบนผ้าใบ
// (ป้าย "บ้านลูกเหมียว" เคยตกไปอยู่ล่างจอบน iPad) จึงวัดกรอบผ้าใบจริงในเวทีแล้วแปลงทุกครั้งที่ขนาดเปลี่ยน
const stageEl = document.getElementById('stage');
const DESKTOP_UI = matchMedia('(not ((hover: none) and (pointer: coarse)))');
function sceneBox() {
  const s = stageEl.getBoundingClientRect(), c = canvas.getBoundingClientRect();
  if (!s.width || !s.height || !c.width || !canvas.width) return { x: 0, y: 0, w: 1, h: 1 };
  // กรอบฉาก 960x420 บนจอ = ตำแหน่งผ้าใบ + transform ของผ้าใบ (หน้าแรกบน iPad มีเลื่อน/ต่อฟ้า)
  const m = ctx.getTransform(), k = c.width / canvas.width;
  const x0 = c.left + m.e * k, y0 = c.top + m.f * k;
  return { x: (x0 - s.left) / s.width, y: (y0 - s.top) / s.height, w: (W * m.a * k) / s.width, h: (H * m.d * k) / s.height };
}
const scenePct = (v) => (v * 100).toFixed(3) + '%';
function placeHomeOverlays() {
  // ขนาดปุ่มหน้าแรกบน iPad/คอม (ใช้ใน style.css --home-ui)
  // คอม: โตตามความสูงจอ · iPad: ดูความกว้างด้วย — จอ 4:3 สูงแต่ไม่กว้าง คิดจากความสูงอย่างเดียวปุ่มจะใหญ่จนแถวบนตกบรรทัด
  // (ผู้ใช้ 23 ธ.ค. 2026: "อันใหญ่เกินก็ปรับให้เล็กลง จัดให้เป็นระเบียบเหมือนมือถือและคอม")
  const { width: sw, height: sh } = stageEl.getBoundingClientRect();
  if (sh) stageEl.style.setProperty('--home-ui-js', (DESKTOP_UI.matches
    ? Math.min(1.75, Math.max(1.2, sh / 590))
    : Math.min(1.5, Math.max(1, Math.min(sh / 590, sw / 980)))).toFixed(3));
  const b = sceneBox();
  // หน้าแรกขยายเต็มจอ (iPad) ขอบซ้าย-ขวาของฉากถูกตัด จุดเดิมของกล่องแมวหลุดจอ/โดนปุ่มเล่นบัง
  // ฝั่งขวาเหลือที่ไม่พอ (แถวปุ่มขวา + ปุ่มเล่นที่ขยายแล้ว) → ย้ายไปมุมซ้ายล่างหน้าพรม
  // ถัดจากแถวปุ่มซ้ายพอดี (วัดขอบขวาของแถวจริง) ย่อลงนิด ป้ายชื่ออยู่เหนือกล่อง
  const cover = stageEl.classList.contains('home-cover') && b.w > 1.01;
  let spot;
  if (cover) {
    const s = 0.66;
    const sr = stageEl.getBoundingClientRect();
    const pxPerWorld = (b.w * sr.width) / VIEW.W;
    const col = startPanel.querySelector('.lobby.left')?.getBoundingClientRect();
    const dock = document.getElementById('homeDock').getBoundingClientRect();   // ปุ่มคลังน้องแมวแถวล่างกว้างกว่าแถวปุ่ม — กล่องต้องพ้นปุ่มนี้ด้วย
    const colRight = col && col.width ? Math.max(col.right, dock.right) - sr.left : 0.11 * sr.width;
    const halfPx = (65 * s / 0.88) * pxPerWorld;
    // ป้ายชื่อเหนือกล่องกว้างกว่าตัวกล่อง — เว้นจากแถวปุ่มตามครึ่งความกว้างป้าย ไม่ให้ป้ายทับปุ่มล่างสุด
    const lab = document.querySelector('#btnHomeBox .homebox-label')?.getBoundingClientRect();
    const half = Math.max(halfPx, lab && lab.width ? lab.width / 2 : 0);
    const sx = colRight + 18 + half;                       // กลางกล่องบนจอ (px จากขอบซ้ายเวที)
    spot = { x: (sx / sr.width - b.x) / b.w * VIEW.W, y: 384, s };
  } else {
    spot = { ...(shortScreen.matches ? HOME_BOX_SPOTS.short : HOME_BOX_SPOTS.wide), s: 0.88 };
  }
  Object.assign(HOME_BOX, spot, { w: 130 * spot.s / 0.88, h: 120 * spot.s / 0.88 });
  document.getElementById('btnHomeBox').classList.toggle('up', cover || shortScreen.matches);
  const X = (x) => scenePct(b.x + (x / VIEW.W) * b.w), Y = (y) => scenePct(b.y + (y / VIEW.H) * b.h);
  const Wd = (w) => scenePct((w / VIEW.W) * b.w), Ht = (h) => scenePct((h / VIEW.H) * b.h);
  const st = startPanel.style;
  st.setProperty('--love-x', X(LOVE_BTN.x));
  st.setProperty('--love-y', Y(LOVE_BTN.y));
  st.setProperty('--cat-x', X(CAT_TAP.x));
  st.setProperty('--cat-y', Y(CAT_TAP.y));
  st.setProperty('--cat-w', Wd(CAT_TAP.w));
  st.setProperty('--cat-h', Ht(CAT_TAP.h));
  // กล่องแมว: ปุ่มใสคลุมตั้งแต่ปลายฝาถึงฐานกล่อง (HOME_BOX.y คือฐาน)
  st.setProperty('--box-x', X(HOME_BOX.x));
  st.setProperty('--box-y', Y(HOME_BOX.y - HOME_BOX.h / 2));
  st.setProperty('--box-w', Wd(HOME_BOX.w));
  st.setProperty('--box-h', Ht(HOME_BOX.h));
}
// จอเตี้ย ปุ่มเล่นใหญ่จนทับมุมขวาล่าง — ย้ายกล่องไปซ้ายของพรม ป้ายชื่อขึ้นไปอยู่เหนือกล่อง
// (เกณฑ์เดียวกับ @media (max-height: 520px) ที่ย่อปุ่มต่าง ๆ ใน style.css)
const shortScreen = matchMedia('(max-height: 520px)');
placeHomeOverlays();
shortScreen.addEventListener('change', placeHomeOverlays);
new ResizeObserver(placeHomeOverlays).observe(stageEl);
new ResizeObserver(placeHomeOverlays).observe(canvas);


// ── แถบบนหน้าแรก: กันการ์ดโปรไฟล์ชนกระเป๋าเงิน ──
// การ์ดโปรไฟล์ (+ปุ่มรางวัลเลเวล/เช็คอิน) เกาะซ้าย กระเป๋าเงิน+ปุ่มกลมเกาะขวา สองก้อนวางแยกกัน
// จอแคบ (เช่น 568x320) ป้ายเพชรเลยไปทับปุ่มเช็คอิน — ความกว้างการ์ดขึ้นกับชื่อผู้เล่น
// และตัวเลขเงิน จึงตั้งระยะตายตัวใน CSS ไม่ได้ ต้องวัดของจริง
// จอที่ไม่ชนไม่แตะอะไรเลย (ล้างค่าย่อทิ้ง) · ชน = ย่อกระเป๋าเงินก่อน (ยึดขอบขวา ติดปุ่มกลมเหมือนเดิม)
// ย่อสุดแล้วยังไม่พอ = ย่อการ์ดโปรไฟล์ตามอีกนิด (ยึดขอบซ้าย)
const pfRow = startPanel.querySelector('.pf-row');
const walletEl = document.querySelector('.hud-top .wallet');
const TOPBAR_GAP = 8;      // ระยะเว้นขั้นต่ำระหว่างสองก้อน (px จอ)
const hudTopEl = document.querySelector('.hud-top');
/**
 * ตำแหน่งกระเป๋าเงินบนหน้าแรกล่าสุด (px จากมุมเวที) — หน้ากาช่าวางแถวบนให้ตรงจุดเดิม
 * จดเฉพาะตอนหน้าแรกจัดเสร็จแล้ว (หลัง fitTopBar) ห้ามจดตอนเปิดกาช่า: กลับจากหน้าตั้งค่าแล้วเด้งเข้ากาช่าทันที
 * ตอนนั้นแถวบนยังไม่ได้จัดแบบหน้าแรก ค่าที่จดจะผิด แล้วปุ่มเด้งขึ้นข้างบน (ผู้ใช้ 10 พ.ย. 2026)
 */
let hudHomeAt = null;
function rememberHudHome() {
  const w = walletEl?.getBoundingClientRect(), st = stageEl.getBoundingClientRect();
  if (w?.width && !startPanel.classList.contains('hidden') && !stageEl.classList.contains('hud-keep')) {
    // x = ขอบขวาสุดของแถว (ปุ่มกลมสี่ปุ่ม) — หน้ากาช่า/ร้านซ่อนปุ่มพวกนี้ กระเป๋าเงินเลื่อนไปชิดขวาแทนที่ (ผู้ใช้ 6 ธ.ค.)
    const b = hudTopEl.querySelector('.hudbtns')?.getBoundingClientRect();
    hudHomeAt = { x: (b?.width ? b.right : w.right) - st.left, y: w.top - st.top };
  }
}
/** หน้าตู้กาช่า: เลื่อนแถวบนให้กระเป๋าเงินอยู่ที่เดียวกับบนหน้าแรกเป๊ะ (หน้าแรกจัดกลางแถวกับของที่หน้ากาช่าไม่มี) */
function alignHudToHome() {
  if (!hudHomeAt || !stageEl.classList.contains('hud-keep')) return;
  hudTopEl.style.translate = '';
  const w = walletEl.getBoundingClientRect(), st = stageEl.getBoundingClientRect();
  if (!w.width) return;
  hudTopEl.style.translate = `${Math.round(hudHomeAt.x - (w.right - st.left))}px ${Math.round(hudHomeAt.y - (w.top - st.top))}px`;
  // หัวหน้าสั้น เนื้อหาเริ่มสูง — ดันเนื้อหาลงให้พ้นแถวบนที่ยืมมา (ร้านเหมียว · ตู้กาช่าบนจอกว้าง)
  for (const p of HUD_KEEP_PAGES) p.el().querySelector(p.head).style.marginBottom = '';
  const page = hudKeepPage();
  // ตู้กาช่าบนคอม/iPad: ชื่อสกิน (ชมพู) ลงมาอยู่บรรทัดเดียวกับแถบเพชร/ทอง (ผู้ใช้ 10 พ.ย. 2026) · มือถืออยู่บรรทัดเดียวกันอยู่แล้ว
  const gpName = document.getElementById('gpName');
  gpName.style.translate = '';
  if (page?.head === '.gacha-head' && !shortScreen.matches) {
    const kk = stageEl.offsetWidth / st.width, wr = walletEl.getBoundingClientRect();
    let ny = gpName.offsetHeight / 2;
    for (let el = gpName; el && el !== stageEl; el = el.offsetParent) ny += el.offsetTop;
    gpName.style.translate = `0 ${Math.round((wr.top + wr.height / 2 - st.top) * kk - ny)}px`;
  }
  if (!page) return;
  const head = page.el().querySelector(page.head);
  // วัดเป็นพิกัดเลย์เอาต์ (offsetTop) ไม่ใช่ getBoundingClientRect ของหน้าร้าน — การ์ดยังเล่นท่าเด้งเข้า (scale) อยู่ ค่าที่วัดได้จะเพี้ยน
  const k = stageEl.offsetWidth / st.width;
  const hb = (Math.max(walletEl.getBoundingClientRect().bottom, document.querySelector('.hudbtns').getBoundingClientRect().bottom) - st.top) * k;
  let y = head.offsetHeight;
  for (let el = head; el && el !== stageEl; el = el.offsetParent) y += el.offsetTop;
  const over = hb + 6 - y;
  if (over > 0) head.style.marginBottom = Math.round(over) + 'px';
}
function fitTopBar() {
  if (!pfRow || !walletEl) return;
  if (stageEl.classList.contains('hud-keep')) return alignHudToHome();   // หน้ากาช่ายืมแถวบนไป — วางตามจุดที่จดจากหน้าแรก ไม่จัดใหม่
  pfRow.style.transform = '';
  walletEl.style.transform = '';
  // หน้าแรกบน iPad ปุ่มโตขึ้นคนละขนาด (การ์ดโปรไฟล์สูงกว่าปุ่มกลม) — เลื่อนแถวขวาลงให้กึ่งกลางตรงกับการ์ด
  // ทั้งแถวบนจึงอยู่บรรทัดเดียวกัน
  if (hudTopEl) {
    hudTopEl.style.translate = '';
    if (stageEl.classList.contains('home-cover')) {
      const pr = pfRow.getBoundingClientRect(), hr = walletEl.getBoundingClientRect();
      // แถบเงินอยู่สูงกว่ากึ่งกลางการ์ดนิดหน่อย (ผู้ใช้ 10 พ.ย. 2026 "ดันขึ้นไปข้างบนหน่อย") — ขอบบนเสมอขอบบนของการ์ด บนคอมและ iPad
      // มือถือยกแค่ 0.32 — ยกเท่าคอมแล้วแถวขวา ป้ายกิจกรรม ปุ่มแผนที่ ลอยขึ้นชิดขอบบน (ผู้ใช้ 23 ธ.ค. 2026 "แบบเก่าสมส่วนกว่า") ห้ามใช้ค่าเดียวทุกเครื่อง
      const up = DESKTOP_UI.matches || COVER_ALL_MQ.matches ? 0.7 : 0.32;
      if (pr.height && hr.height) hudTopEl.style.translate = `0 ${Math.round(pr.top + pr.height / 2 - (hr.top + hr.height / 2) - hr.height * up)}px`;
    }
  }
  const p = pfRow.getBoundingClientRect();
  const w = walletEl.getBoundingClientRect();
  if (!p.width || !w.width) return;                       // ไม่ได้อยู่หน้าแรก
  const avail = w.right - (p.right + TOPBAR_GAP);          // ที่ที่กระเป๋าเงินใช้ได้
  if (avail >= w.width) return;
  const k = Math.max(0.72, avail / w.width);
  walletEl.style.transformOrigin = 'right center';
  walletEl.style.transform = `scale(${k.toFixed(3)})`;
  const over = w.width * k - avail;                        // ย่อสุดแล้วยังเกินอยู่เท่าไหร่
  if (over > 0) {
    pfRow.style.transformOrigin = 'left center';
    pfRow.style.transform = `scale(${Math.max(0.8, (p.width - over) / p.width).toFixed(3)})`;
  }
}
// transform ไม่เปลี่ยนขนาดที่ ResizeObserver เห็น — ย่อแล้วจึงไม่วนเรียกตัวเองซ้ำ
// ดูทั้งตัวจอ การ์ด (ชื่อ/เลเวลเปลี่ยน, แผงหน้าแรกโผล่) และกระเป๋าเงิน (ตัวเลขยาวขึ้น)
if (window.ResizeObserver && pfRow && walletEl) {
  const ro = new ResizeObserver(() => { fitTopBar(); rememberHudHome(); });
  [document.getElementById('stage'), pfRow, walletEl].forEach((el) => el && ro.observe(el));
}

// เดินป้ายเวลาทุกวินาที — เขียนข้อความสองช่องต่อวินาที ถูกกว่าการไปผูกกับลูปเกม
// ซึ่งจะกลายเป็นงานที่ต้องทำ 60 ครั้งต่อวินาทีเพื่อผลลัพธ์ที่เปลี่ยนวินาทีละครั้ง
setInterval(refreshLove, 1000);
refreshLove();

function buildMailList() {
  const list = document.getElementById('mailList');
  list.innerHTML = '';
  const mails = loadInbox();

  if (!mails.length) {
    emptyNote(list, 'ยังไม่มีจดหมายเลย');
  }

  for (const m of mails) {
    const waiting = Boolean(m.reward) && !m.claimed;
    const item = document.createElement('button');
    item.className = 'mail-item' + (m.read && !waiting ? ' read' : '');
    item.innerHTML =
      `<span class="mail-icon" aria-hidden="true">${waiting ? '🎁' : m.read ? '📭' : '✉️'}</span>`
      + '<span class="mail-main"><b class="mail-title"></b><small class="mail-sub"></small></span>'
      + (waiting ? '<span class="mail-tag gift">มีของขวัญ</span>'
        : m.reward ? '<span class="mail-tag done">รับแล้ว</span>' : '');
    item.querySelector('.mail-title').textContent = m.title;
    item.querySelector('.mail-sub').textContent = m.from + (m.at ? ' · ' + m.at : '');
    item.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      openMail(m.id);
    });
    list.appendChild(item);
  }

  const anyLeft = mails.some((m) => m.reward && !m.claimed);
  const all = document.getElementById('mailClaimAll');
  all.disabled = !anyLeft;
  all.textContent = anyLeft ? 'รับของขวัญทั้งหมด' : 'รับของขวัญครบแล้ว';
  markScrollable(list);
  refreshMailDot();
}

function paintMailRead() {
  const m = mailById(mrCurrent);
  if (!m) return;
  document.getElementById('mrTitle').textContent = m.title;
  document.getElementById('mrMeta').textContent = 'จาก ' + m.from + (m.at ? ' · ' + m.at : '');
  document.getElementById('mrBody').textContent = m.body;

  const gift = document.getElementById('mrGift');
  gift.classList.toggle('hidden', !m.reward);
  if (m.reward) document.getElementById('mrRewards').innerHTML = rewardChips(m.reward);

  const claim = document.getElementById('mrClaim');
  claim.classList.toggle('hidden', !m.reward);
  claim.disabled = !m.reward || m.claimed;
  claim.textContent = !m.reward ? '' : m.claimed ? 'รับไปแล้ว' : 'รับของขวัญ';
}

function openMail(id) {
  mrCurrent = id;
  markRead(id);            // เปิดอ่านแล้วจุดแดงต้องหาย ไม่ต้องรอให้กดรับของ
  setMsg(document.getElementById('mrMsg'), '');
  paintMailRead();
  swapPanel(inboxPanel, mailReadPanel);
  refreshMailDot();
}

function showInbox(on) {
  if (on) {
    setMsg(document.getElementById('inboxMsg'), '');
    buildMailList();
    showPanel(inboxPanel);
  } else {
    inboxPanel.classList.add('hidden');
    startPanel.classList.remove('hidden');
  }
}

document.getElementById('btnMail').addEventListener('click', async () => {
  unlockAudio(); startMusic();
  sfx.fish();
  // เปิดกล่องด้วยของที่มีอยู่ก่อนเลย ไม่ต้องรอเน็ต
  // แล้วค่อยเติมฉบับใหม่จากคลาวด์เข้ามาทีหลังถ้ามี
  // ถ้ารอให้ดึงเสร็จก่อนค่อยเปิด คนที่เน็ตช้าจะกดแล้วเหมือนปุ่มไม่ทำงาน
  showInbox(true);
  const added = await syncMail();
  if (!added) return;
  // ผู้เล่นอาจกดออกจากกล่องไปแล้วระหว่างรอเน็ต อย่าวาดทับหน้าที่เขาอยู่ตอนนี้
  if (!inboxPanel.classList.contains('hidden')) buildMailList();
  refreshMailDot();
});
document.getElementById('inboxBack').addEventListener('click', () => {
  unlockAudio();
  showInbox(false);
});
document.getElementById('mrBack').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  swapPanel(mailReadPanel, inboxPanel);
  buildMailList();
});

document.getElementById('mrClaim').addEventListener('click', async () => {
  // ฉบับจากคลาวด์ต้องรอเซิร์ฟเวอร์ตอบ ระหว่างนั้นต้องกันกดซ้ำ
  // ไม่งั้นกดรัว ๆ จะยิงคำขอซ้อนกันหลายอัน แล้วขึ้นกล่องรางวัลซ้อนกันหลายใบ
  const btn = document.getElementById('mrClaim');
  if (btn.disabled) return;
  btn.disabled = true;
  const r = await claimMail(mrCurrent);
  btn.disabled = false;
  unlockAudio();
  if (!r.ok) {
    sfx.shieldBreak();
    return setMsg(document.getElementById('mrMsg'), r.reason, true);
  }
  payReward(r.reward);
  paintMailRead();
  refreshMailDot();
  setMsg(document.getElementById('mrMsg'), '');
  showReward('รับของขวัญแล้ว!', r.reward);
});

document.getElementById('mailClaimAll').addEventListener('click', async () => {
  const btn = document.getElementById('mailClaimAll');
  if (btn.disabled) return;
  btn.disabled = true;
  const r = await claimAll();
  btn.disabled = false;
  unlockAudio();
  if (!r.count) {
    sfx.shieldBreak();
    return setMsg(document.getElementById('inboxMsg'), 'ไม่มีของขวัญค้างอยู่แล้ว', true);
  }
  payReward({ gold: r.gold, gems: r.gems });
  buildMailList();
  setMsg(document.getElementById('inboxMsg'), '');
  showReward(`รับของขวัญครบ ${r.count} ฉบับ!`, { gold: r.gold, gems: r.gems });
});

// ── ล้างจดหมาย ──
// ลบเฉพาะฉบับที่อ่านแล้วและไม่มีของค้าง กติกาอยู่ใน clearReadMail()
document.getElementById('mailClear').addEventListener('click', () => {
  unlockAudio();
  const removed = clearReadMail();
  if (!removed) {
    sfx.shieldBreak();
    return setMsg(document.getElementById('inboxMsg'),
      'ยังไม่มีฉบับไหนที่ล้างได้ (ต้องอ่านแล้วและไม่มีของค้างรับ)', true);
  }
  sfx.fish();
  buildMailList();
  setMsg(document.getElementById('inboxMsg'), `ล้างไป ${removed} ฉบับแล้ว`);
});

// ── หน้ากิจกรรม ────────────────────────────────────────────
//
// รายการสร้างจาก QUESTS ตรง ๆ เพิ่มภารกิจใหม่ = เติมอ็อบเจกต์ใน quests.js พอ
// ไฟล์นี้ไม่รู้จักภารกิจข้อไหนเป็นการเฉพาะเลยสักข้อ

// ── ภาษา ───────────────────────────────────────────────────
//
// ตัวระบบอยู่ใน src/i18n.js (กวาดแปลทั้ง DOM) และ src/i18n-en.js (พจนานุกรม)
// ที่นี่มีแค่สองอย่าง: ปุ่มในหน้าตั้งค่า กับการบอกให้ของที่วาดบน canvas วาดใหม่

function paintLangPick() {
  const cur = getLang();
  for (const [id, code] of [['langTh', 'th'], ['langEn', 'en']]) {
    const b = document.getElementById(id);
    b.classList.toggle('on', cur === code);
    b.setAttribute('aria-pressed', String(cur === code));
  }
}

for (const [id, code] of [['langTh', 'th'], ['langEn', 'en']]) {
  document.getElementById(id).addEventListener('click', () => {
    unlockAudio();
    sfx.fish();
    setLang(code);
    paintLangPick();
  });
}

// ของที่วาดด้วย canvas ไม่มีโหนดข้อความให้กวาด ต้องสั่งวาดใหม่เองเมื่อภาษาเปลี่ยน
// (ไอคอนปุ่มล็อบบี้ การ์ดโปรไฟล์ และหน้าที่เปิดค้างอยู่ตอนกดเปลี่ยนภาษา)
onLang(() => {
  paintLangPick();
  refreshHome();
  // หน้าสกิล/พรสวรรค์สร้างการ์ดใหม่ทุกครั้งที่เปิด สั่งเปิดซ้ำ (หมวดเดิม) จึงเท่ากับวาดใหม่ทั้งหน้า
  if (!talentPanel.classList.contains('hidden')) skillUI.open();
  // วันที่กิจกรรมเขียนตามภาษา (พ.ศ./ค.ศ.) ไม่ได้ผ่านพจนานุกรม
  document.getElementById('questWhen').textContent = eventWhenText(currentEvent());
});

// แปลรอบแรกตอนเปิดเกม แล้วเฝ้าดูของที่ถูกสร้างใหม่ตลอดอายุการเล่น
document.documentElement.lang = getLang() === 'en' ? 'en' : 'th';
applyLang(document.body);
watchLang(document.querySelector('.shell') || document.body);
paintLangPick();

// ── เช็คอินรายวัน ──────────────────────────────────────────
//
// src/daily.js  ตารางของเจ็ดวัน และจำว่ารับถึงวันไหนแล้ว
// ไฟล์นี้        วาดปฏิทิน จ่ายของ และเปิดหน้าให้เองตอนเข้าล็อบบี้วันแรกของวัน

const dailyPanel = document.getElementById('dailyPanel');
// ── หน้าเช็คอินแบบปฏิทินตั้งโต๊ะ (ผู้ใช้ 16 ธ.ค. 2026) ── ชิ้นภาพอยู่ใน src/daily-art.js
// ข้างหลังปฏิทิน = หน้าที่กดมา (เบลอ) ไม่มีการ์ดพื้นหลัง (ผู้ใช้ 16 ธ.ค.)
dailyPanel.querySelector('.dc-balloons').innerHTML = BALLOONS_SVG;
dailyPanel.querySelector('.dc-cal').insertAdjacentHTML('afterbegin', NUM_DEFS);
{
  const paper = dailyPanel.querySelector('.dc-paper');
  paper.style.setProperty('--dc-tile', `url("${PAPER_TILE_URL}")`);
  paper.style.setProperty('--dc-rainbow', `url("${RAINBOW_URL}")`);
  paper.style.setProperty('--dc-clouds', `url("${CLOUDS_URL}")`);
}
// เบาะหูแมวสีฟ้าใต้น้อง (ภาพจาก tools/level-art/beds.js DAILY_BED)
const dailyBed = new Image();
let dailyBedOk = false;
function loadDailyBed() {
  if (dailyBed.src) return;
  dailyBed.onload = () => { dailyBedOk = true; paintDailyCat(); };
  dailyBed.src = import.meta.env.BASE_URL + 'level/daily-bed.webp';
}

/** จุดแดงบนปุ่มเช็คอิน — วันนี้ยังไม่ได้รับก็ขึ้นจุด (ไม่ต้องมีตัวเลข มีได้วันละชิ้นเดียว) */
function refreshDailyDot() {
  const dot = document.getElementById('dailyDot');
  dot.textContent = '';
  dot.classList.toggle('hidden', !dayState().ready);
}

/** ของรางวัลหนึ่งวัน: ไอคอน + จำนวน (วันที่ 7 มีทั้งทองทั้งเพชร) */
function dailyPrizeHtml(reward) {
  const bits = [];
  if (reward.gold) bits.push('<span class="dc-pz"><span class="coin" aria-hidden="true"></span>' + reward.gold.toLocaleString('en-US') + '</span>');
  if (reward.gems) bits.push('<span class="dc-pz"><span class="gem" aria-hidden="true"></span>' + reward.gems.toLocaleString('en-US') + '</span>');
  return bits.join('');
}

/**
 * ปฏิทินเจ็ดช่อง (ดาววันที่ 1–6 + กรอบยาววันที่ 7) — แตะช่องของวันนี้เพื่อรับของเลย ไม่มีปุ่มรับแยก
 *
 * ทุกช่องเป็นปุ่มจริง ไม่ใช่เฉพาะช่องที่กดรับได้ เพราะช่องอื่นก็ต้องตอบคนที่แตะมัน
 * ให้รู้ว่า "ทำไมช่องนี้ยังกดไม่ได้" — เงียบเฉย ๆ อ่านเป็นปุ่มเสีย
 * ใบที่ผ่านไปแล้วยังอยู่ครบ (ประทับตรารอยตีนแมว) — เห็นว่า "มาต่อเนื่องมาหลายวันแล้ว"
 */
function buildDailyGrid() {
  const page = document.getElementById('dlGrid');
  const st = dayState();
  page.querySelectorAll('.dc-day').forEach((el) => el.remove());

  for (let n = 1; n <= CYCLE; n++) {
    const reward = rewardOfDay(n);
    const done = n <= st.day;
    const today = st.ready && n === st.next;
    const big = n === CYCLE;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `dc-day d${n}${big ? ' big' : ''}${done ? ' done' : today ? ' today' : ''}`;
    card.setAttribute('aria-label', (today ? 'วันนี้' : 'วันที่ ' + n) + (done ? ' รับแล้ว' : ''));
    card.innerHTML = (big ? `<img class="dc-sticker" src="${STICKER_URL}" alt="">` : `<img class="dc-star" src="${STAR_URL}" alt="">`)
      + '<span class="dc-prize"></span>'
      + numSvg(n)
      + (done ? `<img class="dc-stamp" src="${STAMP_URL}" alt="">` : '')
      + (today ? '<span class="dc-tap">แตะเพื่อรับ</span>' : '');
    card.querySelector('.dc-prize').innerHTML = '<span class="dc-pzs">' + dailyPrizeHtml(reward) + '</span>';
    card.addEventListener('click', () => {
      unlockAudio();
      if (today) { doClaimDaily(); return; }
      sfx.fish();
      setMsg(document.getElementById('dlMsg'), done
        ? 'ช่องนี้รับไปแล้ว'
        : st.ready
          ? 'ต้องรับของวันที่ ' + st.next + ' ก่อนนะ'
          : 'วันนี้รับไปแล้ว พรุ่งนี้มาเปิดช่องนี้ต่อได้เลย');
    });
    page.appendChild(card);
  }

  document.getElementById('dlCycle').textContent = st.cycles + 1;
  document.getElementById('dlLead').textContent = st.ready
    ? 'แวะมาทักน้องทุกวันนะ มีของฝากให้ทุกวันเลย'
    : 'วันนี้รับไปแล้ว พรุ่งนี้มาใหม่นะ น้องรออยู่';
  paintDailyCat();
  refreshDailyDot();
}

// ── น้องนั่งรออยู่ข้างปฏิทิน ── (ตามแบบ: น้องส้มตัวโต + ลูกแมวไข่มุกนั่งบนเบาะหูแมวสีฟ้า)
// น้องตัวโตใช้สีขนที่ผู้เล่นใส่อยู่จริง (ไม่ใช่ตัวส้มตายตัว) หน้านี้จึงเป็นน้องของเราเอง · ตาประกายแบบ "ดีใจสุด ๆ"
let dlTick = 0;
let dlRAF = 0;

function paintDailyCat() {
  // ผ้าใบ 360×300: เบาะกลางล่าง · น้องนั่งบนเบาะ · ลูกแมวนั่งชิดพี่แมวทางขวา (ผู้ใช้ 16 ธ.ค. ขอให้ชิดกัน)
  paintBox(document.getElementById('dlCat'), 360, 300, (c) => {
    if (dailyBedOk) c.drawImage(dailyBed, 180 - 0.74 * 215, 218 - 0.74 * 190, 0.74 * 430, 0.74 * 320);
    drawCatAuto(c, 158, 222, 3.3, getSkin(), dlTick, { pose: 'sit', k: 1, mood: 'starry' });
    drawChibi(c, 226, 222, 0.25, { view: 'sit', look: 'pearl', t: dlTick, act: 'auto' });   // นั่งแนวเดียวกับพี่ (เท้าเสมอกัน) ตัวเล็กกว่าพี่
  });
}

const dlClock = frameClock();
function dailyCatLoop(now) {
  if (dailyPanel.classList.contains('hidden')) { dlRAF = 0; return; }
  const dt = dlClock(now);
  if (dt) {
    dlTick += dt;
    paintDailyCat();
  }
  dlRAF = requestAnimationFrame(dailyCatLoop);
}

function doClaimDaily() {
  const got = claimDaily();
  if (!got) return;
  payReward(got.reward);
  buildDailyGrid();
  showReward(
    got.finishedCycle ? 'ครบเจ็ดวันแล้ว!' : 'เช็คอินวันที่ ' + got.n + '!',
    got.reward,
    got.reward.note ? { note: got.reward.note } : {},
  );
}

function showDaily(on) {
  dailyPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) {
    setMsg(document.getElementById('dlMsg'), '');
    refreshGold();
    loadDailyBed();
    buildDailyGrid();
    if (!dlRAF) dlRAF = requestAnimationFrame(dailyCatLoop);
  }
}

document.getElementById('btnDaily').addEventListener('click', () => {
  unlockAudio(); startMusic();
  sfx.fish();
  showDaily(true);
});
document.getElementById('dlBack').addEventListener('click', () => showDaily(false));

/**
 * เปิดหน้าเช็คอินให้เองตอนเข้าล็อบบี้ ถ้าวันนี้ยังไม่ได้รับ
 *
 * ── ทำไมต้องเด้งเอง ──
 * ของชิ้นนี้คือ "รางวัลของการเข้ามา" ถ้ารอให้กดปุ่มเอง คนที่ไม่เคยสังเกตปุ่ม
 * จะไม่ได้รับเลยสักวัน ทั้งที่เข้ามาทุกวัน ซึ่งกลับหัวกับจุดประสงค์ของระบบ
 *
 * เด้งครั้งเดียวต่อการเปิดเกมหนึ่งครั้ง (ไม่ใช่ทุกครั้งที่กลับหน้าแรก) และ
 * รอให้คลิปเปิดเกมจบก่อนเสมอ — เด้งทับคลิปคือการขัดจังหวะ ไม่ใช่ของขวัญ
 */
let dailyPopped = false;
function maybePopDaily() {
  if (dailyPopped || !dayState().ready) return;
  dailyPopped = true;
  setTimeout(() => {
    // ระหว่างรอ ผู้เล่นอาจกดเข้าหน้าอื่นหรือกดเล่นไปแล้ว — เด้งทับถือว่าแย่งมือ
    if (startPanel.classList.contains('hidden')) return;
    showDaily(true);
  }, 650);
}

// ── รางวัลเลเวล ────────────────────────────────────────────
//
// หน้าที่แบ่งกันสามส่วนเหมือนระบบอื่นในเกม:
//   src/level-rewards.js  ตารางของรางวัล และจำว่ากดรับเลเวลไหนไปแล้ว
//   src/level-road/       ตัวหน้า: เส้นทางที่นอนแมว น้องกระโดดขึ้นตามเลเวล กล้องตาม พื้นหลังเปลี่ยนธีมทุก 10 เลเวล
//   ไฟล์นี้                จ่ายของจริง กล่องฉลอง และป้ายจำนวน
// ลองอนิเมชั่นเลเวลอัพโดยไม่ต้องเล่นจริง: level-lab.html (dev)

const lvPanel = document.getElementById('lvPanel');

/** เลเวลตอนนี้ — อ่านสด ๆ ทุกครั้ง เพราะ XP ขึ้นได้ระหว่างเปิดหน้าอื่นค้างอยู่ */
function curLevel() {
  return levelFromXp(loadXp()).level;
}

/** ป้ายแดงบนปุ่มรางวัลเลเวล — กติกาเดียวกับปุ่มกิจกรรม */
function refreshLvDot() {
  const n = lvClaimableCount(curLevel());
  const dot = document.getElementById('lvDot');
  dot.textContent = n === 0 ? '' : n > 9 ? '9+' : n;
  dot.classList.toggle('hidden', n === 0);
}

// แท่นล่าสุดที่น้องเคยขึ้นไปยืน (เล่นอนิเมชั่นถึงเลเวลไหนแล้ว) — เก็บในเครื่องเฉย ๆ ไม่ปลุกการซิงก์ขึ้นคลาวด์ (แค่ภาพ ไม่ใช่ความคืบหน้า)
const LV_SEEN = KEYS.pref('lvSeen');
const lvSeen = () => { try { return Number(JSON.parse(localStorage.getItem(LV_SEEN))) || 1; } catch { return 1; } };
const setLvSeen = (lv) => { try { localStorage.setItem(LV_SEEN, JSON.stringify(lv)); } catch { /* โหมดส่วนตัว = เล่นอนิเมชั่นใหม่ทุกครั้ง ไม่เสียหาย */ } };

const rainbowTicket = () => import('./render/item-art.js').then((m) => m.rainbowTicketSvg({ anim: false }));
const lvRoad = createLevelRoad(document.getElementById('lvRoad'), {
  cap: LEVEL_CAP, base: import.meta.env.BASE_URL,
  state: () => levelFromXp(loadXp()),
  reward: rewardFor, claimed: isClaimed, canClaim: (lv) => canClaim(lv, curLevel()),
  claim: doClaimLv,
  say: lvSay,
  skin: getSkin,
  seen: lvSeen, setSeen: setLvSeen,
  ticketArt: rainbowTicket,
  sfx: { tap: sfx.fish, jump: sfx.jump, double: sfx.double, land: sfx.land, star: sfx.kibble, open: sfx.shrimp },
  fps: () => quality('home').fps, res: () => quality('home').scale * 960,
});
// หน้าปิดด้วยทางไหนก็ตาม (ปุ่มกลับ / สลับแผง) = หยุดลูปและคืนหน่วยความจำของหน้านี้
new MutationObserver(() => { if (lvPanel.classList.contains('hidden')) lvRoad.hide(); else if (!lvRoad.active) lvRoad.show(); }).observe(lvPanel, { attributes: true, attributeFilter: ['class'] });

let lvSayT = 0;
function lvSay(text) {
  setMsg(document.getElementById('lvMsg'), text);
  clearTimeout(lvSayT);
  if (text) lvSayT = setTimeout(() => setMsg(document.getElementById('lvMsg'), ''), 2600);
}

/** หน้าที่เปิดอยู่วาดสถานะใหม่ (รับของแล้ว / เลเวลเพิ่งขึ้น) */
function refreshLvPage() {
  lvRoad.refresh();
  paintLvCount(curLevel());
  refreshLvDot();
}

/** ป้ายจำนวนข้างหัวเรื่อง: รับได้ตอนนี้กี่กล่อง จากทั้งหมดกี่กล่อง */
function paintLvCount(level) {
  const n = lvClaimableCount(level);
  document.getElementById('lvReady').textContent = n;
  document.getElementById('lvTotal').textContent = LEVEL_CAP - FIRST_REWARD_LEVEL + 1;
  document.getElementById('lvClaimAll').classList.toggle('hidden', n < 2);
}

/** การ์ดตั๋วรุ้งในกล่องฉลอง — ทรงเดียวกับการ์ดทอง/เพชร (got-card) */
function ticketGotCard(n) {
  const card = document.createElement('div');
  card.className = 'got-card gems lv-ticket';
  card.innerHTML = '<img class="lv-tic" alt=""><b></b><small></small>';
  rainbowTicket().then((s) => { card.querySelector('img').src = 'data:image/svg+xml,' + encodeURIComponent(s); }).catch(() => {});
  card.querySelector('b').textContent = '×' + n;
  card.querySelector('small').textContent = 'ตั๋วรุ้ง';
  return card;
}

/** การ์ดสกิลพุงอิ่มที่ได้จากรางวัลใหญ่ (เลเวล 10 20 … 60) — สกิลปลดเองจากการกดรับ ไม่ต้องจ่ายอะไรเพิ่ม */
function skillGotCard(id) {
  const sk = SKILLS.find((s) => s.id === id);
  const card = document.createElement('div');
  card.className = 'got-card gems lv-skill';
  card.innerHTML = '<span class="lv-sk-ico" aria-hidden="true"></span><b></b><small></small>';
  card.querySelector('.lv-sk-ico').textContent = sk ? sk.icon : '✨';
  card.querySelector('b').textContent = sk ? sk.name : id;
  card.querySelector('small').textContent = 'สกิลพุงอิ่มใหม่';
  return card;
}
/** ป้ายใต้หัวกล่องฉลองเมื่อได้สกิล */
const skillNote = (ids) => (ids.length ? 'ติดตั้งสกิลได้ที่คลังน้อง → แพคเกจพุงอิ่ม' : '');
/** การ์ดพิเศษของกล่องฉลอง: สกิลก่อน (รางวัลใหญ่) แล้วตั๋วรุ้ง */
const lvCards = (skills, ticket) => [...skills.map(skillGotCard), ...(ticket ? [ticketGotCard(ticket)] : [])];

function doClaimLv(lv) {
  const reward = claimLevel(lv, curLevel());
  if (!reward) return;   // กดซ้ำเร็ว ๆ หรือยังไม่ถึง — ไม่มีอะไรเกิดขึ้น
  payReward(reward);
  refreshLvPage();
  refreshFreshDots();   // ได้สกิลใหม่ = จุดแดงที่ปุ่มแพคเกจพุงอิ่ม
  const skills = reward.skill ? [reward.skill] : [];
  const note = reward.note || skillNote(skills);
  showReward('รางวัลเลเวล ' + lv + '!', reward, { ...(note ? { note } : {}), cards: lvCards(skills, reward.ticket) });
}

function doClaimAllLv() {
  lvRoad.finish();   // กดตอนน้องกำลังกระโดด = ไปยืนแท่นปลายทางเลยแล้วรับของ
  const got = claimAllLevels(curLevel());
  if (!got.count) return;
  payReward(got);
  refreshLvPage();
  refreshFreshDots();
  const note = skillNote(got.skills);
  showReward('รับรางวัลครบ ' + got.count + ' เลเวล!', got, { ...(note ? { note } : {}), cards: lvCards(got.skills, got.ticket) });
}

function showLvPanel(on) {
  lvPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) {
    lvSay('');
    refreshGold();
    paintLvCount(curLevel());
    refreshLvDot();
    lvRoad.show();
  }
}

document.getElementById('btnLvGift').addEventListener('click', () => {
  unlockAudio(); startMusic();
  sfx.fish();
  showLvPanel(true);
});
document.getElementById('lvBack').addEventListener('click', () => showLvPanel(false));
document.getElementById('lvClaimAll').addEventListener('click', () => {
  unlockAudio();
  doClaimAllLv();
});

const questPanel = document.getElementById('questPanel');

/**
 * ป้ายแดงบนปุ่มกิจกรรม — บอกจำนวนข้อที่ทำครบแล้วแต่ยังไม่ได้กดรับ
 *
 * ใส่ตัวเลขไปเลย ไม่ใช่จุดเปล่าแบบกล่องจดหมาย เพราะกิจกรรมเสร็จพร้อมกันได้หลายข้อ
 * "มีของค้าง" กับ "มีของค้างหกข้อ" ต่างกันตรงที่อย่างหลังบอกว่าคุ้มที่จะกดเข้าไปแค่ไหน
 */
function refreshQuestDot() {
  const n = claimableCount();
  const dot = document.getElementById('questDot');
  // ไม่มีอะไรให้กดรับ = ไม่ใส่ตัวหนังสือเลย (เหตุผลเดียวกับ refreshMailDot)
  // เกิน 9 ใส่ 9+ แทนตัวเลขจริง ไม่งั้นป้ายจะยืดจนเบียดชื่อปุ่ม
  dot.textContent = n === 0 ? '' : n > 9 ? '9+' : n;
  dot.classList.toggle('hidden', n === 0);
  const bd = document.getElementById('evBannerDot');   // จุดเดียวกันบนกรอบทางเข้ากิจกรรม (ปุ่มเดิมซ่อนอยู่)
  bd.textContent = dot.textContent;
  bd.classList.toggle('hidden', n === 0);
}

/**
 * ภาพปุ่มใหญ่แถวล่าง (ผู้ใช้ 15 พ.ย. 2026 ออกแบบใหม่): ป้ายวุ้นทรงเมฆ + ภาพประกอบยื่นพ้นขอบบน — src/render/dock-art.js
 * ปราสาทออนไลน์ = ปราสาทแมวบนเมฆ · บ้านของฉัน = หน้าต่างห้องนอน น้องแมวหลับ · ภาพนิ่ง SVG (คมทุกขนาดจอ) ประกาย/แสงวิ่งเป็น CSS
 */
function paintDockIcon(id, key) {
  const img = document.getElementById(id);
  if (img) img.src = dockArtURL(key);
}
if (!EMBED) for (const [id, art] of [['dockCats', 'castle'], ['myHomeArt', 'myhome'], ['nurseryArt', 'nursery']]) paintDockIcon(id, art);
if (!EMBED) paintDockIcon('warpArt', 'warp');   // ไปที่อื่นกัน = ดาวสายรุ้ง (ผู้ใช้ 7 ธ.ค. 2026 — แทนสองปุ่มบน/ล่างนี้ ซึ่งซ่อนไว้แล้ว)
initFitLabels();

/** ไอคอนปุ่มกิจกรรม — กล่องของขวัญ ตัวเดิมที่เคยอยู่บนปุ่มสมบัติ */
function paintQuestIcon() {
  paintLobbyIcon('questIcon', 'quest');
}

// ── แถบกิจกรรม + รูปประกอบ (ผู้ใช้ 9 พ.ย. 2026) ──
// รูปมาจากหลังบ้าน (ตาราง event_arts) · จำรายการล่าสุดไว้ในเครื่อง เปิดหน้าแล้วขึ้นทันที · ไม่มีรูป = วาดน้องที่ใช้อยู่แทน
const EVENT_ART_KEY = 'cookie-runner:event-arts';
let eventArts = (() => {
  try { return JSON.parse(localStorage.getItem(EVENT_ART_KEY) || 'null') || {}; } catch { return {}; }
})();
let eventArtSyncAt = 0;
async function syncEventArts() {
  if (Date.now() - eventArtSyncAt < 60_000) return;
  eventArtSyncAt = Date.now();
  const got = await fetchEventArts();
  if (!got || JSON.stringify(got) === JSON.stringify(eventArts)) return;
  eventArts = got;
  try { localStorage.setItem(EVENT_ART_KEY, JSON.stringify(got)); } catch {}
  if (!questPanel.classList.contains('hidden')) buildQuestList();
}
// วันที่ / รูปภารกิจ / กิจกรรมที่สร้างเองจากหลังบ้าน · จำไว้ในเครื่อง เปิดเกมแล้วขึ้นทันที
const EVENT_PAGES_KEY = 'cookie-runner:event-pages';
let eventPages = (() => {
  try { const c = JSON.parse(localStorage.getItem(EVENT_PAGES_KEY) || 'null'); return Array.isArray(c) ? c : []; } catch { return []; }
})();
applyEventPages(eventPages);
let eventPagesSyncAt = 0;
async function syncEventPages() {
  if (Date.now() - eventPagesSyncAt < 60_000) return;
  eventPagesSyncAt = Date.now();
  const got = await fetchEventPages();
  if (!got || JSON.stringify(got) === JSON.stringify(eventPages)) return;
  eventPages = got;
  try { localStorage.setItem(EVENT_PAGES_KEY, JSON.stringify(got)); } catch {}
  applyEventPages(got);
  refreshQuestDot();
  paintEvBanner();
  if (!questPanel.classList.contains('hidden')) buildQuestList();
}
let eventSel = QUEST_EVENTS[0]?.id || '';
// ลบกิจกรรมหมดทุกอันได้จากหลังบ้าน — หน้ากิจกรรมต้องไม่พัง
const NO_EVENT = { id: '', name: 'ยังไม่มีกิจกรรม', start: '', end: '', quests: [] };
const currentEvent = () => QUEST_EVENTS.find((e) => e.id === eventSel) || QUEST_EVENTS[0] || NO_EVENT;
/** ป้ายท้ายแผงภารกิจ: ช่วงวันที่ + เหลืออีกกี่วัน (เขียนตามภาษา ไม่ผ่านพจนานุกรม) */
function eventWhenText(ev) {
  if (!ev.start) return '';
  const n = daysLeft(ev), en = getLang() === 'en';
  return seasonText(ev, getLang()) + (n ? (en ? ` · ${n} days left` : ` · เหลืออีก ${n} วัน`) : '');
}
/**
 * ป้ายเวลาท้ายแผง (ผู้ใช้ 10 พ.ย. 2026): เหลือไม่ถึง 3 วัน = ชิปชมพูเด่น นับเป็นวัน+ชั่วโมง ("เหลือ 1 วัน 5 ชม." / "เหลือ 7 ชม.")
 * เกินนั้น = ข้อความเดิม · หมดเวลา = "หมดเวลาแล้ว"
 */
function paintEventWhen(ev) {
  const el = document.getElementById('questWhen');
  el.replaceChildren();
  if (!ev.start) return;
  const ms = msLeft(ev), en = getLang() === 'en';
  if (!ms || ms > 3 * 86400000) { el.textContent = eventWhenText(ev) || (en ? 'Ended' : 'หมดเวลาแล้ว'); return; }
  el.append(seasonText(ev, getLang()) + ' · ');
  const h = Math.floor(ms / 3600000), d = Math.floor(h / 24), hh = h % 24;
  const chip = document.createElement('b');
  chip.className = 'ev-soon';
  chip.textContent = en ? (d ? `${d}d ${hh}h left` : `${Math.max(1, h)}h left`) : (d ? `เหลือ ${d} วัน ${hh} ชม.` : `เหลือ ${Math.max(1, h)} ชม.`);
  el.append(chip);
}
// แผงเปิดอยู่ = อัปเดตเวลาที่เหลือทุกนาที
setInterval(() => { if (!questPanel.classList.contains('hidden')) paintEventWhen(currentEvent()); }, 60_000);

/** ปุ่ม "ไปทำ" ของภารกิจที่ยังไม่ครบ — พาไปหน้าที่ทำภารกิจนั้นได้ (วิ่ง → หน้าเลือกโหมด · สุ่ม → ตู้กาช่า · ตีบวก → คลังน้อง) */
function goDoQuest(q) {
  unlockAudio(); sfx.fish();
  showQuests(false);
  if (q.stat === 'pulls') showGacha(true);
  else if (q.stat === 'upgrades') document.getElementById('btnStash').click();
  else document.getElementById('startBtn').click();
}

/** เหรียญ/เพชรเด้งออกจากปุ่มที่กดรับ + ตัวเลข +N ลอยขึ้น (ผู้ใช้ 10 พ.ย. 2026 — รู้สึกว่าได้ของจริง) */
function flyReward(btn, reward) {
  const r = btn?.getBoundingClientRect?.();
  if (!r || !r.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const kinds = [];
  if (reward.gems) kinds.push(['gem', reward.gems]);
  if (reward.gold) kinds.push(['coin', reward.gold]);
  kinds.forEach(([k, amt], ki) => {
    for (let i = 0; i < 9; i++) {
      const s = document.createElement('span');
      s.className = k + ' fly-bit';
      s.style.left = cx + 'px';
      s.style.top = cy + 'px';
      document.body.appendChild(s);
      const dx = (Math.random() - 0.5) * 170, up = 70 + Math.random() * 90, fall = 30 + Math.random() * 30;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 },
        { transform: `translate(calc(-50% + ${dx * 0.6}px), calc(-50% - ${up}px)) scale(1.15)`, opacity: 1, offset: 0.45 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% - ${up - fall}px)) scale(.9)`, opacity: 0 },
      ], { duration: 900 + Math.random() * 300, delay: ki * 120 + i * 25, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }).finished.then(() => s.remove());
    }
    const t = document.createElement('b');
    t.className = 'fly-plus is-' + k;
    t.textContent = '+' + amt.toLocaleString('en-US');
    t.style.left = cx + 'px';
    t.style.top = (cy - 6 - ki * 30) + 'px';
    document.body.appendChild(t);
    t.animate([
      { transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 },
      { transform: 'translate(-50%,calc(-50% - 34px)) scale(1.1)', opacity: 1, offset: 0.3 },
      { transform: 'translate(-50%,calc(-50% - 70px)) scale(1)', opacity: 0 },
    ], { duration: 1300, delay: ki * 140, easing: 'ease-out', fill: 'both' }).finished.then(() => t.remove());
  });
}

/**
 * รางวัลใหญ่ (ผู้ใช้ 10 พ.ย. 2026): กล่องของขวัญลอยมุมขวาล่างของรูปกิจกรรม · กล่องข้อความเด้งออกจากของขวัญเป็นพัก ๆ
 *   ของที่จะได้ + ป้ายความคืบหน้า · ครบแล้ว = กล่องเรืองทอง แตะกล่องรับ · ของขวัญเด้งดึ๋งเรียก
 */
function paintEventBonus(ev) {
  const wrap = document.getElementById('evBonusWrap');
  const st = bonusState(ev);
  wrap.classList.toggle('hidden', !st);
  if (!st) { closeBonus(); return; }
  const bits = [];
  if (ev.bonus.gems) bits.push('<span class="gem" aria-hidden="true"></span>' + ev.bonus.gems.toLocaleString('en-US'));
  if (ev.bonus.gold) bits.push('<span class="coin" aria-hidden="true"></span>' + ev.bonus.gold.toLocaleString('en-US'));
  document.getElementById('evBonusPrize').innerHTML = bits.join('');
  const ready = st.done && !st.claimed;
  wrap.classList.toggle('ready', ready);
  wrap.classList.toggle('done', st.claimed);
  document.getElementById('evBonusTitle').textContent = ready ? 'ครบทุกภารกิจแล้ว! แตะรับรางวัลใหญ่' : st.claimed ? 'รับรางวัลใหญ่แล้ว' : 'รางวัลใหญ่ เมื่อทำครบทุกภารกิจ';
  document.getElementById('evBonusState').textContent = st.claimed ? '✓' : ready ? 'แตะรับ' : `${st.got} / ${st.n}`;
  document.getElementById('evBonus').setAttribute('aria-label', ready ? 'รับรางวัลใหญ่' : `รางวัลใหญ่ ทำแล้ว ${st.got} จาก ${st.n} · แตะเพื่อปิด`);
  setDot(wrap, ready);   // จุดแดงเกาะมุมแคปซูล (อยู่นอกตัวแคปซูลที่ตัดขอบ)
}
let bonusTimer = 0;
/** กล่องข้อความเด้งออกจากของขวัญ แล้วหดกลับเองหลัง ms */
function openBonus(ms) {
  const wrap = document.getElementById('evBonusWrap');
  if (wrap.classList.contains('hidden')) return;
  wrap.classList.add('open');
  document.getElementById('evBonusGift').setAttribute('aria-expanded', 'true');
  document.getElementById('evBonus').tabIndex = 0;
  clearTimeout(bonusTimer);
  bonusTimer = setTimeout(closeBonus, ms);
}
function closeBonus() {
  clearTimeout(bonusTimer);
  const wrap = document.getElementById('evBonusWrap');
  wrap.classList.remove('open');
  document.getElementById('evBonusGift').setAttribute('aria-expanded', 'false');
  document.getElementById('evBonus').tabIndex = -1;
}
/** เพิ่งเปิดหน้ากิจกรรม/สลับแท็บ: โชว์รางวัลใหญ่ 3 วิ (หน่วงนิดให้หน้าขึ้นก่อน) */
function peekBonus() {
  closeBonus();
  setTimeout(() => { if (!questPanel.classList.contains('hidden')) openBonus(3000); }, 450);
}
/** รับรางวัลใหญ่ของกิจกรรมที่เปิดอยู่ (ถ้ารับได้) — คืนของที่ได้ หรือ null */
function takeEventBonus() {
  const r = claimBonus(currentEvent());
  return r.ok ? r.reward : null;
}
// แตะของขวัญ = เปิด/ปิดกล่อง (เปิดค้างได้ 10 วิ)
document.getElementById('evBonusGift').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  if (document.getElementById('evBonusWrap').classList.contains('open')) closeBonus(); else openBonus(10_000);
});
// แตะกล่อง: ครบแล้ว = รับรางวัล · ยังไม่ครบ = ปิดกล่อง
document.getElementById('evBonus').addEventListener('click', (e) => {
  unlockAudio();
  const wrap = document.getElementById('evBonusWrap');
  if (!wrap.classList.contains('ready')) { sfx.fish(); return closeBonus(); }
  const reward = takeEventBonus();
  if (!reward) { sfx.shieldBreak(); return; }
  flyReward(e.currentTarget, reward);
  payReward(reward);
  setMsg(document.getElementById('questMsg'), '');
  buildQuestList();
  closeBonus();
  showReward('รางวัลใหญ่ ' + currentEvent().name + '!', reward);
});

function buildEventTabs() {
  const bar = document.getElementById('evTabs');
  const scroll = bar.scrollLeft;
  bar.innerHTML = '';
  for (const ev of QUEST_EVENTS) {
    const on = ev.id === eventSel;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'ev-tab' + (on ? ' on' : '');
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', on ? 'true' : 'false');
    tab.innerHTML = '<b></b>';
    tab.querySelector('b').textContent = ev.name;
    setDot(tab, claimableCount(ev) > 0);
    tab.addEventListener('click', () => {
      if (ev.id === eventSel) return;
      unlockAudio();
      sfx.fish();
      eventSel = ev.id;
      setMsg(document.getElementById('questMsg'), '');
      buildQuestList();
      document.getElementById('questList').scrollTop = 0;
      peekBonus();
    });
    bar.appendChild(tab);
  }
  bar.scrollLeft = scroll;
}
// เมาส์ล้อหมุน = เลื่อนแถบแนวนอน (จอสัมผัสปัดได้เอง)
document.getElementById('evTabs').addEventListener('wheel', (e) => {
  const bar = e.currentTarget;
  if (bar.scrollWidth <= bar.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  e.preventDefault();
  bar.scrollLeft += e.deltaY;
}, { passive: false });

/**
 * รูปกิจกรรมเต็มพื้นใต้แถบบน: ชั้นล่าง = รูปเดียวกันเบลอเต็มกว้าง (ต่อใต้แผงภารกิจ) · ชั้นบน = รูปคมฝั่งซ้าย ขอบขวาจางเข้าชั้นล่าง
 * รูปจึงไม่ถูกแผงบัง และครอบตัดแบบเดียวกับตัวอย่างในหลังบ้าน · ยังไม่มีรูป/โหลดไม่ได้ = น้องที่ใช้อยู่ + ชื่อกิจกรรม
 */
function paintEventArt() {
  const box = document.getElementById('evArt');
  const ev = currentEvent();
  const art = eventArts[ev.id];
  const fallback = () => {
    box.dataset.art = '';
    box.innerHTML = '<div class="ev-fg"><canvas aria-hidden="true"></canvas><b class="ev-art-name"></b></div>';
    box.querySelector('b').textContent = ev.name;
    const fg = box.firstChild, w = fg.clientWidth, h = fg.clientHeight;
    if (!w || !h) return;
    const cv = fg.querySelector('canvas');
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    paintBox(cv, w, h, (c) => drawStashCat(c, w / 2, h * 0.84, (h * 0.68) / 62, getSkin(), 60));
  };
  if (!art) return fallback();
  const key = art.image + JSON.stringify(art.crop);
  if (box.dataset.art === key && box.querySelector('img')) return;
  box.dataset.art = key;
  box.innerHTML = '<img class="ev-bg" alt="" draggable="false"><div class="ev-fg"><img alt="" draggable="false"></div>';
  const fg = box.querySelector('.ev-fg img');
  fg.style.cssText = cropStyle(art.crop);
  fg.onerror = fallback;
  fg.src = box.querySelector('.ev-bg').src = art.image;
}
window.addEventListener('resize', () => { if (!questPanel.classList.contains('hidden') && !eventArts[currentEvent().id]) paintEventArt(); });

/** ตัวเลขบนหลอดความคืบหน้า: หลักล้านเขียนย่อ ("1 ล้าน") ไม่งั้นล้นหลอดบนจอแคบ · ต่ำกว่าล้านเขียนเต็ม */
const barNum = (n) => (n >= 1e6 ? (Math.floor(n / 1e5) / 10).toLocaleString('en-US') + (getLang() === 'en' ? 'M' : ' ล้าน') : n.toLocaleString('en-US'));

function buildQuestList() {
  const ev = currentEvent();
  const list = document.getElementById('questList');
  list.innerHTML = '';
  buildEventTabs();
  paintEventArt();

  let rowI = 0;
  for (const { q, st } of questList(ev)) {
    const row = document.createElement('div');
    row.className = 'quest-row' + (st.claimed ? ' done' : st.done ? ' ready' : '');
    row.innerHTML =
      `<span class="ev-thumb t${rowI++ % 4}"><span class="quest-ico"></span>${st.done && !st.claimed ? '<i class="ev-ribbon">รับได้!</i>' : ''}${st.claimed ? '<i class="ev-check" aria-label="รับแล้ว"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}</span>`
      + '<div class="quest-info">'
      + '<b class="quest-name"></b>'
      + '<small class="quest-note"></small>'
      + '</div>'
      + '<div class="ev-mid">'
      + '<span class="quest-prize"></span>'
      + '<span class="ev-prog"><span class="ev-star" aria-hidden="true">⭐</span><span class="quest-bar"><i></i><em></em></span></span>'
      + '</div>'
      + '<button type="button" class="btn quest-get"></button>';

    const ico = row.querySelector('.quest-ico');
    ico.textContent = q.icon;
    if (q.image) {   // รูปเล็กจากหลังบ้าน · โหลดไม่ได้ = กลับไปใช้อีโมจิ
      const im = document.createElement('img');
      im.className = 'ev-thumb-img';
      im.alt = '';
      im.draggable = false;
      im.onerror = () => { im.remove(); ico.style.display = ''; };
      ico.style.display = 'none';
      im.src = q.image;
      ico.after(im);
    }
    row.querySelector('.quest-name').textContent = q.name;

    // ความคืบหน้าเขียนด้วยหน่วยที่คนอ่านรู้เรื่อง (วินาที → นาที) ไม่ใช่ค่าดิบ
    const shown = q.show ? q.show(st.cur) : st.cur;
    const goal = q.show ? q.show(q.goal) : q.goal;
    row.querySelector('.quest-note').textContent = q.note;
    const barTxt = row.querySelector('.quest-bar em');
    barTxt.textContent = barNum(shown) + ' / ' + barNum(goal);
    // ความกว้างโดยประมาณ (em) → ตัวหนังสือหดเองเมื่อยาวเกินหลอด (style.css) · เว้นวรรค/จุลภาคแคบ วรรณยุกต์ไม่กินที่
    barTxt.style.setProperty('--n', [...barTxt.textContent].reduce((w, c) => w + (/[ ,./]/.test(c) ? .32 : /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(c) ? 0 : .62), 0).toFixed(2));
    // เริ่มนับจากหลังดาว (ดาวบังหัวหลอด) — ไม่งั้นความคืบหน้าน้อย ๆ จะมองไม่เห็น
    row.querySelector('.quest-bar i').style.width = st.ratio > 0 ? `calc(var(--ev-star) + (100% - var(--ev-star)) * ${st.ratio})` : '0';

    const bits = [];
    if (q.reward.gems) bits.push('<span class="gem" aria-hidden="true"></span>' + q.reward.gems.toLocaleString('en-US'));
    if (q.reward.gold) bits.push('<span class="coin" aria-hidden="true"></span>' + q.reward.gold.toLocaleString('en-US'));
    row.querySelector('.quest-prize').innerHTML = bits.join('');

    // ปุ่ม: ครบแล้ว = รับรางวัล · รับไปแล้ว = ปิด · ยังไม่ครบ = "ไปทำ" พาไปหน้าที่ทำภารกิจนั้นได้ (ผู้ใช้ 10 พ.ย. 2026)
    const get = row.querySelector('.quest-get');
    get.textContent = st.claimed ? 'รับแล้ว' : st.done ? 'รับรางวัล' : 'ไปทำ';
    get.disabled = st.claimed;
    get.classList.toggle('go', !st.done && !st.claimed);
    get.addEventListener('click', (e) => (st.done ? doClaimQuest(q.id, e.currentTarget) : goDoQuest(q)));

    list.appendChild(row);
  }
  markScrollable(list);
  refreshQuestDot();
  document.getElementById('questClaimAll').disabled = claimableCount(ev) === 0;
  paintEventWhen(ev);
  paintEventBonus(ev);
}

/** รับทุกข้อที่ทำครบแล้วของกิจกรรมที่เปิดอยู่รวดเดียว — จ่ายรวมก้อนเดียว กล่องฉลองขึ้นครั้งเดียว (ไม่เด้งทีละข้อ) */
function doClaimAllQuests() {
  unlockAudio();
  const got = { gold: 0, gems: 0 };
  let n = 0;
  for (const q of currentEvent().quests) {
    const r = claimQuest(q.id);
    if (!r.ok) continue;
    got.gold += r.reward.gold || 0;
    got.gems += r.reward.gems || 0;
    n++;
  }
  // รับครบทุกข้อแล้ว = รางวัลใหญ่มาในก้อนเดียวกันเลย (ผู้ใช้ 10 พ.ย. 2026 "รับทั้งหมดลิงก์กับรางวัลใหญ่")
  const big = takeEventBonus();
  if (big) { got.gold += big.gold || 0; got.gems += big.gems || 0; n++; }
  if (!n) return setMsg(document.getElementById('questMsg'), 'กิจกรรมทดสอบ — กดรับจริงไม่ได้', true);
  flyReward(document.getElementById('questClaimAll'), got);
  payReward(got);
  setMsg(document.getElementById('questMsg'), '');
  buildQuestList();
  showReward('รับรางวัลครบ ' + n + ' ภารกิจ!', got);
}
document.getElementById('questClaimAll').addEventListener('click', doClaimAllQuests);

function doClaimQuest(id, btn = null) {
  const r = claimQuest(id);
  unlockAudio();
  if (!r.ok) {
    sfx.shieldBreak();
    return setMsg(document.getElementById('questMsg'), r.reason, true);
  }
  flyReward(btn, r.reward);
  payReward(r.reward);
  setMsg(document.getElementById('questMsg'), '');
  buildQuestList();
  showReward('สำเร็จ: ' + r.quest.name, r.reward);
}

// ── หน้าโปรไฟล์ ────────────────────────────────────────────
//
// หน้าเดียวใช้สองแบบ:
//   โปรไฟล์ของเรา   ข้อมูลในเครื่อง / ปุ่ม "แก้ไข" เปิดดินสอสามจุด (สเตตัส · ชื่อ · ด่านที่อวดสถิติ)
//   ส่องโปรไฟล์คนอื่น ภาพรวมที่เจ้าของส่งขึ้นคลาวด์ (ดู friends.js) / ปุ่ม "เพิ่มเพื่อน"
//
// ทั้งสองแบบแปลงเป็น "ก้อนข้อมูลโปรไฟล์" ก้อนเดียวกันก่อน (ownProfile / remoteProfile)
// แล้ววาดด้วย renderProfile ตัวเดียว หน้าตาของสองแบบจึงไม่มีวันเพี้ยนจากกัน
//
// ── ทำไมไม่เอาเหรียญทองกับเพชรมาโชว์ด้วย ──
// สองอย่างนั้นอยู่บนแถบบนของจอตลอดเวลาอยู่แล้ว และไม่ควรให้คนอื่นส่องเห็น

const profilePanel = document.getElementById('profilePanel');
const pfPop = document.getElementById('pfPop');
// หน้าจดหมาย (src/profile-letter.js): ย่อขยายเวที · อนิเมชันเปิดซอง · เปลี่ยนแท็บ · วาดข้อมูลลงหน้า
const letter = setupLetter({
  pop: pfPop,
  onTap: () => { unlockAudio(); sfx.fish(); },
  // เลือกพรตัวโชว์ (หน้าพรติดตัว → แก้ไข → แตะพร) — คนอื่นที่ส่องเห็นตัวเดียวกัน
  onPickMain: (id) => { savePref(PF_BLESS_KEY, id); showOwnProfile(); },
  // แผงเลือกน้องโชว์: แตะน้อง/ชุด/ท่า = บันทึกแล้ววาดใหม่ทันที · ใช้ตามในเกม = ล้างทั้งหมด · เสร็จแล้ว = ส่งขึ้นคลาวด์ครั้งเดียว
  onShowcase: ({ k, id }) => {
    if (k === 'done') { if (pfView?.mine) publishProfile(profileSnapshot(pfView)); return; }
    savePref(PF_SHOW_KEY, k === 'reset' ? {} : { ...pfShowPref(), [k]: id });
    renderProfile(ownProfile());
    letter.renderShowcase(showcaseData());
  },
});

const PF_BLESS_KEY = 'pfBlessMain';   // พรตัวโชว์ = id น้องเจ้าของพร · ว่าง/น้องไม่อยู่แล้ว = แรงค์สูงสุด
const PF_LIST_MAX = 60;               // ภาพรวมที่ส่งขึ้นคลาวด์เก็บรายการละไม่เกินเท่านี้

/**
 * น้องโชว์โปรไฟล์ (ผู้ใช้ 12 ธ.ค.): เลือกน้อง / ชุด / ท่า แยกจากตัวที่ใช้เล่น — เปลี่ยนแค่ในโปรไฟล์ (คนอื่นที่ส่องเห็นด้วย)
 * pref pfShowcase = { skin, outfit, pose } · ช่องไหนว่าง (ยังไม่เคยเลือก / กดใช้ตามในเกม) = ตามที่ใช้อยู่ในเกมจริง
 * outfit 'none' = ไม่ใส่ชุด · pose '' = ยืนเล่นตัวเอง · ท่าแอ็คใช้ได้เฉพาะตอนใส่ชุดระดับ S ที่มีท่าแอ็ค
 */
const PF_SHOW_KEY = 'pfShowcase';
function pfShowPref() {
  const v = loadPref(PF_SHOW_KEY, null);
  return v && typeof v === 'object' ? v : {};
}
/** ท่าที่ใช้ได้กับชุดนี้ (ท่าในเมือง + ท่าแอ็คของชุด S) · ไม่อยู่ในรายการ = ยืนเฉย */
const poseOk = (id, outfit) => (id && emoteList(outfit).some((e) => e.id === id) ? id : '');
/** แมวโตของเรา (น้องส้ม + น้องที่โตแล้ว) เรียงตามวันที่พบ — ชุดเดียวกับสมุดสะสมและแผงเลือกน้องโชว์ */
function myAdults() {
  const orange = skinById('orange');
  return [{ id: 'orange', name: orange.name, skin: orange }]
    .concat(grownCats().sort((a, b) => (a.foundAt || 0) - (b.foundAt || 0)).map((c) => ({ id: catSkinId(c), name: nameOf(c), skin: catSkin(c) })));
}
/** น้องโชว์ตอนนี้ { skin (ใส่ชุดแล้ว), pose } — ไม่ได้เลือกอะไรเลย = ก้อนสกินเดียวกับในเกม (ตัววาดแคชตามก้อน) */
function myShowcase(game = getSkin(), adults = myAdults()) {
  const pref = pfShowPref();
  const pick = pref.skin && pref.skin !== game.id ? adults.find((a) => a.id === pref.skin) : null;
  const outfit = pref.outfit === 'none' ? outfitById('none')
    : pref.outfit && isOwned(pref.outfit) ? outfitById(pref.outfit) : game.outfit;
  const skin = pick || outfit !== game.outfit ? { ...(pick ? pick.skin : game), outfit } : game;
  return { skin, pose: poseOk(typeof pref.pose === 'string' ? pref.pose : '', outfit) };
}
/** ข้อมูลแผงเลือกน้องโชว์ (profile-letter.js renderShowcase) */
function showcaseData() {
  const adults = myAdults();
  const { skin, pose } = myShowcase(getSkin(), adults);
  const pref = pfShowPref();
  const rar = Object.keys(RARITY);
  return {
    cats: adults,
    outfits: [{ id: 'none', name: 'ไม่ใส่ชุด', o: outfitById('none') }].concat(OUTFITS.filter((o) => o.rarity && isOwned(o.id))
      .sort((a, b) => rar.indexOf(a.rarity) - rar.indexOf(b.rarity)).map((o) => ({ id: o.id, name: o.name, o }))),
    poses: [{ id: '', name: 'ยืนเฉย', icon: '🐱' }, ...emoteList(skin.outfit)],
    sel: { skin: skin.id, outfit: skin.outfit?.id || 'none', pose },
    skin,
    follow: !pref.skin && !pref.outfit && !pref.pose,
  };
}

/**
 * Weekly Boss ของสัปดาห์นี้ + บอสสัปดาห์ก่อน ๆ (weekly-boss.js)
 * โหมดบอสยังไม่เปิด (WEEKLY.ready = false) = ยังไม่ผ่านสักด่าน ไม่มีอันดับ — ต่อกับผลจริงตอนทำโหมดบอส
 */
function weeklyOf({ done = weeklyProgress(), score = 0, top = 0, cleared = weekCleared } = {}) {
  const cur = currentWeek();
  return {
    week: cur.week, boss: cur.boss, range: cur.range, ready: WEEKLY.ready, done, score, top,
    past: weeksSoFar().filter((w) => w.week !== cur.week).slice(0, 5).map((w) => ({ week: w.week, cleared: cleared(w), top: 0 })),
  };
}

/** พรติดตัว → เรียงแรงค์สูงก่อน · พรตัวโชว์ = ตัวที่เลือกไว้ (ยังอยู่) หรือแรงค์สูงสุด */
function blessOf(list, pick) {
  const rank = (r) => RANKS.indexOf(r);
  list = list.filter((x) => rank(x.rank) >= 0).sort((a, b) => rank(b.rank) - rank(a.rank));
  const i = list.findIndex((x) => x.id === pick);
  return { list, main: i >= 0 ? i : list.length ? 0 : -1 };
}

/** สมุดสะสมของเรา: แมวโต (น้องส้ม + น้องที่โตแล้ว) · ลูกแมวในบ้าน · ชุดที่มี · สกิลพุงอิ่มที่ปลดแล้ว */
function myBook(skin, all = myAdults()) {
  const found = (a, b) => (a.foundAt || 0) - (b.foundAt || 0);
  const adults = all.map((a) => ({ ...a, on: a.id === skin.id }));
  const rar = Object.keys(RARITY);
  const outfits = OUTFITS.filter((o) => o.rarity && isOwned(o.id))
    .sort((a, b) => rar.indexOf(a.rarity) - rar.indexOf(b.rarity))
    .map((o) => ({ o, on: o.id === skin.outfit?.id }));
  const eq = getEquippedSkill();
  return {
    adults,
    kits: roomCats().filter((c) => !c.visitor).sort(found).map((c) => ({ breed: c.breed, name: nameOf(c) })),
    outfits,
    skills: SKILLS.filter(isSkillUnlocked).map((sk) => ({ sk, on: sk.id === eq?.id })),
  };
}

/** ชื่อสีขนกับชื่อชุดที่ใส่อยู่ */
function skinText(s) {
  const bits = [s.name || 'น้องของเรา'];
  if (s.outfit?.name) bits.push(s.outfit.name);
  return bits.join(' - ');
}

/** ก้อนข้อมูลโปรไฟล์ของเรา — อ่านสดจากเครื่องทุกครั้ง */
function ownProfile() {
  const st = levelFromXp(loadXp());
  const s = loadStats();
  const adults = myAdults();
  const { skin, pose } = myShowcase(getSkin(), adults);   // น้องโชว์โปรไฟล์ (ไม่เคยเลือก = ตัวที่ใช้ในเกม)
  const net = navigator.onLine !== false;
  return {
    mine: true,
    name: localName() || 'แมวนิรนาม',
    level: st.level,
    status: loadStatus(),
    skin,
    pose,
    skinLabel: skinText(skin),
    catName: skin.name || 'น้องของเรา',
    online: !net ? { on: false, text: 'ออฟไลน์' }
      : cloudReady ? { on: true, text: 'ใช้งานอยู่' }
        : { on: false, local: true, text: 'เล่นในเครื่อง' },
    stats: { score: s.score, runs: s.runs, seconds: s.seconds, meters: s.meters },
    frame: myFrame(),
    bg: myBg(),
    avatar: myAvatar(),
    wb: weeklyOf(),
    bless: blessOf(traitsOf(myTraitCode()).map(({ c, t }) => ({ id: c.id, name: t.name, rank: t.rank, of: nameOf(c), fx: t.effect })),
      loadPref(PF_BLESS_KEY, '')),
    book: myBook(skin, adults),
  };
}

/**
 * ภาพรวมที่ส่งขึ้นคลาวด์ให้คนอื่นส่อง — เฉพาะของที่หน้าโปรไฟล์โชว์อยู่แล้วเท่านั้น
 * ทอง เพชร และของในกระเป๋าไม่อยู่ในนี้โดยตั้งใจ · รายการยาวตัดที่ PF_LIST_MAX
 */
function profileSnapshot(p) {
  const cap = (a) => a.slice(0, PF_LIST_MAX);
  return {
    v: 2,
    level: p.level,
    status: p.status,
    skin: p.skin.id,
    outfit: p.skin.outfit ? p.skin.outfit.id : null,
    pose: p.pose || '',     // ท่าโชว์ (id ท่าในเมือง / act) — คนอื่นเห็นน้องทำท่าเดียวกัน
    skinLabel: p.skinLabel,
    catName: p.catName,
    stats: p.stats,
    frame: p.frame || '',   // กรอบโปรไฟล์ที่ใส่อยู่ (id ตู้)
    bg: p.bg || '',         // พื้นหลังโปรไฟล์ที่ใส่อยู่ (id ตู้)
    avatar: p.avatar || '', // รูปโปรไฟล์ที่ใส่อยู่ (id ใน avatars.js · ว่าง = หน้าน้องแมว)
    wb: { week: p.wb.week, done: p.wb.done, score: p.wb.score, top: p.wb.top },
    bless: { list: cap(p.bless.list).map((x) => [x.name, x.rank, x.of, x.fx]), main: p.bless.main },
    book: {
      adults: cap(p.book.adults).map((a) => [a.id, a.name]),
      kits: cap(p.book.kits).map((k) => [k.breed, k.name]),
      outfits: p.book.outfits.map((x) => x.o.id),
      skills: p.book.skills.map((x) => x.sk.id),
      skill: p.book.skills.find((x) => x.on)?.sk.id || '',
    },
    // น้องในบ้าน (ห้อง + กล่องหน้าประตู) — เพื่อนแวะมาเยี่ยมบ้านเราได้ (ดู openVisit ใน catroom-ui.js)
    home: homePublic(),
  };
}

/**
 * น้องของคนอื่นห้ามมีรูปหน้าของเรา
 *
 * รูปหน้าที่อัปโหลดเก็บในเครื่องอย่างเดียว ไม่ขึ้นคลาวด์ (ดู face.js) แต่ตัววาดแมวหยิบรูปนั้น
 * มาแปะให้ "ทุกตัวที่วาด" เว้นแต่สกินจะบอก noPhoto — เคยพลาดมาแล้ว: กระดานคะแนน หน้าเพื่อน
 * และหน้าส่องโปรไฟล์ ขึ้นหน้าเราติดไปบนน้องของทุกคน
 * แถวที่เป็นของเราเอง (id ตรงกัน) ยังได้รูป เหมือนน้องของเราในหน้าอื่น
 */
function othersSkin(skin, id) {
  const me = userId();
  return { ...skin, noPhoto: !(me && id === me) };
}

/** น้องตัวโชว์ของแถวโปรไฟล์คนอื่น (สกิน + ชุด) — ใช้ทั้งหน้าส่องโปรไฟล์และรูปหน้าในหน้าอันดับ */
function remoteSkin(row) {
  const snap = row.public_profile || {};
  return othersSkin({ ...skinById(snap.skin), outfit: outfitById(snap.outfit || 'none') }, row.id);
}

/**
 * แถวจาก public_profiles → ก้อนข้อมูลโปรไฟล์ชุดเดียวกับของเรา
 * ข้อมูลมาจากเครื่องคนอื่น — ตรวจชนิด/ตัดความยาวทุกช่อง (ตัววาดใส่ข้อความด้วย textContent / escape อยู่แล้ว)
 */
function remoteProfile(row) {
  const snap = row.public_profile || {};
  const skin = remoteSkin(row);
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const str = (v, n = 24) => (typeof v === 'string' ? v.slice(0, n) : '');
  const arr = (v) => (Array.isArray(v) ? v.slice(0, PF_LIST_MAX) : []);
  const wb = snap.wb || {};
  const cleared = new Set(arr(wb.cleared).map(num));
  const bk = snap.book;
  const books = bk ? {
    adults: arr(bk.adults).map((x) => ({ id: str(x?.[0], 80), name: str(x?.[1]) })).filter((a) => a.id)
      .map((a) => ({ ...a, skin: { ...skinById(a.id), noPhoto: true }, on: a.id === snap.skin })),
    kits: arr(bk.kits).map((x) => ({ breed: str(x?.[0]), name: str(x?.[1]) })),
    outfits: [...new Set(arr(bk.outfits))].map((id) => outfitById(id)).filter((o) => o.rarity).map((o) => ({ o, on: o.id === skin.outfit?.id })),
    skills: arr(bk.skills).map((id) => SKILLS.find((s) => s.id === id)).filter(Boolean).map((sk) => ({ sk, on: sk.id === bk.skill })),
  } : {
    // ภาพรวมรุ่นก่อนมีสมุดสะสม — โชว์น้องตัวโชว์ตัวเดียวไปก่อน (เจ้าของเปิดโปรไฟล์ครั้งหน้าก็ส่งของครบเอง)
    adults: [{ id: skin.id, name: str(snap.catName) || skin.name, skin, on: true }], kits: [], outfits: [], skills: [],
  };
  return {
    mine: false,
    id: row.id,
    code: row.friend_code,
    name: row.name || 'แมวนิรนาม',
    level: num(snap.level) || 1,
    status: typeof snap.status === 'string' ? cleanStatus(snap.status) : '',
    skin,
    pose: poseOk(str(snap.pose, 12), skin.outfit),
    skinLabel: snap.skinLabel || skinText(skin),
    catName: str(snap.catName) || skin.name || 'น้องของเรา',
    online: onlineInfo(row.last_seen),
    stats: {
      score: num(snap.stats?.score), runs: num(snap.stats?.runs),
      seconds: num(snap.stats?.seconds), meters: num(snap.stats?.meters),
    },
    rel: 'none',             // friends / sent / received / none — เติมทีหลังจากเซิร์ฟเวอร์
    frame: MACHINES.some((m) => m.id === snap.frame) ? snap.frame : '',
    bg: MACHINES.some((m) => m.id === snap.bg) ? snap.bg : '',
    avatar: avatarById(snap.avatar) ? snap.avatar : '',
    // ความคืบหน้าบอสนับเฉพาะสัปดาห์เดียวกัน (ภาพรวมเก่าข้ามสัปดาห์ = ยังไม่ได้ลุย)
    wb: weeklyOf({ done: num(wb.week) === currentWeek().week ? num(wb.done) : 0, score: num(wb.score), top: num(wb.top), cleared: (w) => cleared.has(w.week) }),
    bless: blessOf(arr(snap.bless?.list).map((x, i) => ({ id: i, name: str(x?.[0]), rank: str(x?.[1], 4), of: str(x?.[2]), fx: str(x?.[3], 60) })), num(snap.bless?.main)),
    book: books,
  };
}

let pfView = null;          // ก้อนข้อมูลที่กำลังโชว์
let pfFrom = null;          // 'friends' = เปิดมาจากหน้าเพื่อนแมว ปิดแล้วต้องกลับไปที่นั่น

// ทางเชื่อมคลาวด์ของระบบเพื่อนทั้งหมด (โปรไฟล์ + หน้าเพื่อนแมว) รวมไว้ก้อนเดียว
// ตอนพัฒนาสลับเป็นข้อมูลปลอมได้ผ่าน window.__fr โดยไม่ต้องมีบัญชีจริงหลายบัญชี
let frApi = {
  friendStatus, sendFriendRequest, respondFriendRequest, cancelFriendRequest, removeFriend,
  fetchFriends, fetchFriendRequests, countFriendRequests, searchPlayers,
};
let pfMyCode = '';          // รหัสเพื่อนของเรา (โหลดครั้งเดียวต่อการเปิดเกม)

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function renderProfile(p) {
  pfView = p;
  pfPop.classList.toggle('other', !p.mine);
  if (!p.mine) pfPop.classList.remove('editing');
  // ทั้งสามหน้าในจดหมาย (ชื่อ เลเวล สเตตัส สถิติ Weekly Boss พร สมุดสะสม รูปหน้า) — profile-letter.js
  letter.render(p);
  // รหัสแมวน้อย: ของเรา = โหลดจากคลาวด์ใน loadMyCode / ของคนอื่น = มากับแถวโปรไฟล์ของเขาเลย
  setText('pfCodeLabel', p.mine ? 'รหัสแมวน้อย' : `รหัสแมวน้อยของ ${p.name}`);
  if (!p.mine) setText('pfCodeText', p.code || '— — —');

  paintActionButton();
  paintPfCat();
  // กรอบรอบรูปหน้า · ของเราแตะเลือกกรอบได้ (ของคนอื่นปิดไว้)
  paintFrame(document.getElementById('pfIdFrame'), p.frame);
  paintBg(document.getElementById('pfCatBg'), p.bg);   // พื้นหลังการ์ดน้อง
  paintPfTheme(p.bg);
  paintSceneLight(p.bg);
  document.getElementById('pfIdFace').disabled = !p.mine;
}

function paintActionButton() {
  const btn = document.getElementById('pfAction');
  const p = pfView;
  if (!p) return;
  btn.disabled = false;
  // ปุ่มยกเลิกคำขอโผล่เฉพาะตอนเราส่งคำขอถึงคนนี้ไว้แล้ว (และไม่ได้กำลังส่ง/ยกเลิกอยู่)
  const unsend = document.getElementById('pfUnsend');
  unsend.classList.toggle('hidden', p.mine || p.rel !== 'sent');
  unsend.disabled = !!p.adding;
  if (p.mine) {
    setText('pfActionText', pfPop.classList.contains('editing') ? 'เสร็จแล้ว' : 'แก้ไข');
  } else if (p.adding) {
    setText('pfActionText', 'กำลังส่ง…');
    btn.disabled = true;
  } else if (p.rel === 'friends') {
    setText('pfActionText', 'เป็นเพื่อนแล้ว');
    btn.disabled = true;
  } else if (p.rel === 'sent') {
    setText('pfActionText', 'ส่งคำขอแล้ว');
    btn.disabled = true;
  } else if (p.rel === 'received') {
    setText('pfActionText', 'ตอบรับเพื่อน');
  } else {
    setText('pfActionText', 'เพิ่มเพื่อน');
  }
}

let pfMsgTimer = 0;
function pfSay(text, bad = false) {
  const el = document.getElementById('pfMsg');
  el.textContent = text || '';
  el.classList.toggle('bad', bad);
  clearTimeout(pfMsgTimer);
  if (text) pfMsgTimer = setTimeout(() => { el.textContent = ''; }, 4000);
}

// ── น้องยืนโชว์ตัว ──
// ลูปของตัวเอง หยุดเองที่หัวลูปเมื่อหน้าถูกปิด (หน้านี้ออกได้หลายทาง ไล่ปิดทีละทางพลาดง่าย)
let pfTick = 0;
let pfRAF = 0;

// ท่าโชว์วนไปเรื่อย ๆ: ท่าค้าง (นั่ง หมอบ ...) ค้างไว้ · ท่าขยับ/หาว เล่นจบแล้วพักยืนครู่หนึ่งแล้วเล่นใหม่
let pfPoseId = '', pfPoseT0 = 0, pfPoseEnd = 0;
function pfPoseNow() {
  const id = pfView?.pose || '';
  if (id !== pfPoseId) { pfPoseId = id; pfPoseT0 = pfTick; pfPoseEnd = 0; }
  if (!id) return null;
  const pose = emoteShapeAt(id, pfView.skin.outfit, pfTick - pfPoseT0, pfTick);
  if (pose) return pose;
  if (!pfPoseEnd) pfPoseEnd = pfTick;
  if (pfTick - pfPoseEnd > 90) { pfPoseT0 = pfTick; pfPoseEnd = 0; }
  return null;
}
function paintPfCat() {
  const pose = pfPoseNow();
  letter.drawShow(pfView ? pfView.skin : getSkin(), pfTick, pose, emoteLift(pose));
}

const pfClock = frameClock();
function pfLoop(now) {
  if (profilePanel.classList.contains('hidden')) { pfRAF = 0; return; }
  const dt = pfClock(now);
  if (dt) {
    pfTick += dt;
    paintPfCat();
  }
  pfRAF = requestAnimationFrame(pfLoop);
}

// ── โหมดแก้ไข ────────────────────────────────────────────────
function closeEditors() {
  document.getElementById('pfStatusEdit').classList.add('hidden');
  document.getElementById('pfNameEdit').classList.add('hidden');
}

function setEditing(on) {
  pfPop.classList.toggle('editing', on && Boolean(pfView?.mine));
  if (!on) closeEditors();
  paintActionButton();
}

function openStatusEditor() {
  if (!pfPop.classList.contains('editing')) return;
  closeEditors();
  document.getElementById('pfStatusEdit').classList.remove('hidden');
  const input = document.getElementById('pfStatusInput');
  input.value = loadStatus();
  refreshCount();
  input.focus();
}

function refreshCount() {
  const input = document.getElementById('pfStatusInput');
  // พิมพ์/วางเกิน 40 ตัวอักษร หรือเกิน 3 บรรทัด = ตัดส่วนเกินทิ้งทันที (ลูกโป่งความคิดใส่ได้เท่านี้พอดี)
  const ok = limitStatusTyping(input.value);
  if (ok !== input.value) input.value = ok;
  const n = statusChars(input.value);
  const el = document.getElementById('pfCount');
  el.textContent = n + ' / ' + STATUS_MAX + ' ตัวอักษร';
  el.classList.toggle('full', n >= STATUS_MAX);
}

function openNameEditor() {
  closeEditors();
  document.getElementById('pfNameEdit').classList.remove('hidden');
  const input = document.getElementById('pfNameInput');
  input.value = localName();
  input.focus();
  input.select();
}

// ── ข้อมูลเพื่อน ─────────────────────────────────────────────
async function loadMyCode() {
  // รหัสเดียวกันโชว์สองที่: หน้าโปรไฟล์ กับหน้าคำขอเป็นเพื่อน
  const put = (text) => {
    document.getElementById('pfCodeText').textContent = text;
    document.getElementById('frMyCode').textContent = text;
  };
  if (pfMyCode) { put(pfMyCode); return; }
  if (!cloudReady || !userId()) { put('— — —'); return; }
  const r = await fetchMyFriendCode();
  if (r.ok) {
    pfMyCode = r.code;
    put(r.code);
  } else {
    put('— — —');
  }
}

/** เปิดโปรไฟล์ของเรา + ส่งภาพรวมขึ้นคลาวด์ให้คนอื่นเห็นของล่าสุด */
function showOwnProfile() {
  const p = ownProfile();
  renderProfile(p);
  loadMyCode();
  publishProfile(profileSnapshot(p));
}

async function showRemoteProfile(row) {
  setEditing(false);
  const p = remoteProfile(row);
  renderProfile(p);
  const f = await frApi.friendStatus(p.id);
  if (pfView === p && f.ok) {
    p.rel = f.status;
    paintActionButton();
  }
}

async function addViewedFriend() {
  const p = pfView;
  if (!p || p.mine || p.rel === 'friends' || p.rel === 'sent' || p.adding) return;
  p.adding = true;
  paintActionButton();
  // เขาขอเรามาก่อน = ตอบรับ / ยังไม่มีใครขอ = ส่งคำขอ (ต้องรอเขาตอบรับก่อนถึงเป็นเพื่อน)
  const r = p.rel === 'received'
    ? await frApi.respondFriendRequest(p.id, true)
    : await frApi.sendFriendRequest(p.id);
  p.adding = false;
  if (r.ok) {
    const now = r.result === 'accepted' || r.result === 'friends';
    p.rel = now ? 'friends' : 'sent';
    if (now) {
      sfx.bonus();
      pfSay(`${p.name} เป็นเพื่อนกับเราแล้ว`);
    } else {
      pfSay(`ส่งคำขอเป็นเพื่อนถึง ${p.name} แล้ว`);
    }
    refreshFriendsBadge();
  } else {
    pfSay(reasonText(r.reason), true);
  }
  if (pfView === p) paintActionButton();
}

/** ยกเลิกคำขอเป็นเพื่อนที่เราส่งถึงคนที่กำลังส่องอยู่ */
async function cancelViewedRequest() {
  const p = pfView;
  if (!p || p.mine || p.rel !== 'sent' || p.adding) return;
  p.adding = true;
  setText('pfActionText', 'กำลังยกเลิก…');
  document.getElementById('pfUnsend').disabled = true;
  const r = await frApi.cancelFriendRequest(p.id);
  p.adding = false;
  if (r.ok) {
    p.rel = 'none';
    pfSay(`ยกเลิกคำขอถึง ${p.name} แล้ว`);
    refreshFriendsBadge();
  } else {
    pfSay(reasonText(r.reason), true);
  }
  if (pfView === p) paintActionButton();
}

/**
 * เปิดหน้าโปรไฟล์ (from = หน้าที่จะกลับไปตอนปิด · null = ล็อบบี้) แล้วโชว์ของเรา/ของคนที่ส่อง + เล่นเปิดซองจดหมาย
 * row = แถวโปรไฟล์คนอื่น · ไม่ใส่ = ของเรา
 */
function enterProfile(from, row = null) {
  profilePanel.classList.remove('hidden');
  pfFrom = from;
  setEditing(false);
  pfSay('');
  if (row) showRemoteProfile(row);
  else showOwnProfile();
  letter.open();
  if (!pfRAF) pfRAF = requestAnimationFrame(pfLoop);
}

function showProfile(on) {
  profilePanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) enterProfile(null);
}

document.getElementById('profileCard').addEventListener('click', () => {
  unlockAudio(); startMusic();
  sfx.fish();
  showProfile(true);
});

// ปิด: ถ้ากำลังส่องคนอื่นอยู่ กลับมาโปรไฟล์ของเราก่อน ไม่ใช่เด้งออกไปล็อบบี้ทันที
document.getElementById('pfBack').addEventListener('click', () => {
  sfx.fish();
  // แผงเลือกน้องโชว์เปิดอยู่ = กลับ = ปิดแผง (เหมือนกดเสร็จแล้ว) ยังอยู่หน้าโปรไฟล์
  if (letter.showcaseOpen()) {
    letter.closeShowcase();
    if (pfView?.mine) publishProfile(profileSnapshot(pfView));
    return;
  }
  if (pfFrom === 'friends') {
    pfFrom = null;
    profilePanel.classList.add('hidden');
    friendsPanel.classList.remove('hidden');
    loadFriendsData();        // อาจเพิ่ง "ตอบรับเพื่อน" จากในโปรไฟล์ รายการต้องตามทัน
    return;
  }
  if (pfFrom === 'rank') {
    pfFrom = null;
    profilePanel.classList.add('hidden');
    rankPanel.classList.remove('hidden');
    return;
  }
  if (pfView && !pfView.mine) {
    showOwnProfile();
    letter.open();
    return;
  }
  showProfile(false);
});

// เปลี่ยนน้องแมวและชุด = แผงเลือกน้องโชว์ (ทับตรงจดหมาย) · เปลี่ยนแค่ในโปรไฟล์ ไม่ใช่ตัวที่ใช้เล่น
document.getElementById('pfSwap').addEventListener('click', () => {
  if (!pfView?.mine) return;
  unlockAudio(); sfx.fish();
  setEditing(false);
  letter.openShowcase(showcaseData());
});

// แก้สเตตัส / แก้ชื่อ: แตะพื้นมืดรอบกล่อง = ปิด
for (const id of ['pfStatusEdit', 'pfNameEdit']) {
  const box = document.getElementById(id);
  box.addEventListener('click', (e) => { if (e.target === box) box.classList.add('hidden'); });
}

document.getElementById('pfAction').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  if (!pfView) return;
  if (pfView.mine) setEditing(!pfPop.classList.contains('editing'));
  else addViewedFriend();
});

document.getElementById('pfUnsend').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  cancelViewedRequest();
});

document.getElementById('pfEdit').addEventListener('click', () => {
  if (!pfPop.classList.contains('editing')) return;   // ลูกโป่งแตะได้เฉพาะตอนแก้ไข
  sfx.fish();
  openStatusEditor();
});
document.getElementById('pfPenStatus').addEventListener('click', () => { sfx.fish(); openStatusEditor(); });
document.getElementById('pfCancel').addEventListener('click', () => {
  sfx.fish();
  document.getElementById('pfStatusEdit').classList.add('hidden');
});
document.getElementById('pfSave').addEventListener('click', () => {
  sfx.fish();
  saveStatus(document.getElementById('pfStatusInput').value);
  document.getElementById('pfStatusEdit').classList.add('hidden');
  showOwnProfile();
});
document.getElementById('pfStatusInput').addEventListener('input', refreshCount);
// ครบ 3 บรรทัดแล้ว กด Enter ไม่ขึ้นบรรทัดใหม่
document.getElementById('pfStatusInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.currentTarget.value.split('\n').length >= STATUS_LINES) e.preventDefault();
});

document.getElementById('pfPenName').addEventListener('click', () => { sfx.fish(); openNameEditor(); });
document.getElementById('pfNameCancel').addEventListener('click', () => {
  sfx.fish();
  document.getElementById('pfNameEdit').classList.add('hidden');
});
document.getElementById('pfNameEdit').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = cleanName(document.getElementById('pfNameInput').value);
  if (!name) return;
  sfx.fish();
  const r = await storeName(name);
  if (!r.ok) {
    await warnName(name, r.reason);
    document.getElementById('pfNameInput').focus();
    return;
  }
  document.getElementById('pfNameEdit').classList.add('hidden');
  refreshProfile();           // การ์ดบัญชีในล็อบบี้ต้องได้ชื่อใหม่ด้วย
  showOwnProfile();
});

document.getElementById('pfCode').addEventListener('click', async () => {
  sfx.fish();
  // ส่องโปรไฟล์คนอื่นอยู่ = คัดลอกรหัสของเขา (ส่งต่อให้เพื่อนคนอื่นได้)
  const mine = !pfView || pfView.mine;
  const code = mine ? pfMyCode : pfView.code;
  if (!code) { pfSay(reasonText(cloudReady && userId() ? 'schema' : 'offline'), true); return; }
  const btn = document.getElementById('pfCode');
  if (await copyText(code)) {
    pfSay('คัดลอกรหัสแมวน้อยแล้ว');
    btn.classList.add('done');
    setTimeout(() => btn.classList.remove('done'), 1600);
  } else {
    // คัดลอกไม่ได้ทั้งสองทาง — โชว์รหัสให้จดเองแทน
    pfSay(mine ? 'รหัสแมวน้อยของเรา: ' + code : `รหัสแมวน้อยของ ${pfView.name}: ` + code);
  }
});

/**
 * คัดลอกข้อความลงคลิปบอร์ด — คืน true ถ้าสำเร็จ
 *
 * navigator.clipboard ใช้ได้เฉพาะหน้าเว็บที่ปลอดภัย (https / localhost)
 * เปิดเกมผ่านลิงก์ในวง Wi-Fi (http://192.168...) บนมือถือ ตัวนี้จะไม่มีให้ใช้เลย
 * จึงถอยไปใช้วิธีเก่า: กล่องข้อความซ่อน + execCommand('copy') ซึ่งยังใช้ได้ทุกเบราว์เซอร์
 */
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* ลองวิธีเก่าต่อ */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);   // iOS ไม่เลือกด้วย select() อย่างเดียว
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

// (ส่องโปรไฟล์ด้วยรหัสย้ายไปช่องค้นหาของหน้าเพื่อนแมว — ค้นได้ทั้งชื่อและรหัสแมวน้อย)

// เน็ตหลุด/กลับมาระหว่างเปิดหน้าอยู่ ป้ายของเราต้องเปลี่ยนตามทันที
for (const ev of ['online', 'offline']) {
  window.addEventListener(ev, () => {
    if (!profilePanel.classList.contains('hidden') && pfView?.mine) showOwnProfile();
  });
}

// เริ่มส่งสถานะออนไลน์ (เช็คเองว่าเข้าสู่ระบบหรือยัง)
if (!EMBED) startPresence();

// ══ เพื่อนแมว ═══════════════════════════════════════════════════
//
// ปุ่มหัวแมวบนแถบขวาบน → แผงสามแท็บ: เพื่อน / คำขอ / รอตอบรับ + ช่องค้นหาบนสุดทุกแท็บ (ผลค้นหาเป็นหน้าแยก)
// ข้อมูลทั้งหน้ามาจากคลาวด์ก้อนเดียว (frData) โหลดใหม่ทุกครั้งที่เปิดหรือหลังกดอะไรสำเร็จ
// แล้ววาดทั้งสองแท็บจากก้อนนั้น — สถานะปุ่มในผลค้นหาจึงตรงกับรายการคำขอเสมอ
// โดยไม่ต้องถามเซิร์ฟเวอร์ทีละคน

const friendsPanel = document.getElementById('friendsPanel');
// ── พื้นหลังสวนเพื่อนแมว ── (ทั้งสามแท็บ) ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (ทางไหนก็ได้
// รวมกลับจากโปรไฟล์เพื่อน/เยี่ยมบ้านเพื่อน) ลูปหยุดเองเมื่อแผงปิด
const friendsBg = makeSoftBg(document.getElementById('friendsBg'),
  () => !friendsPanel.classList.contains('hidden'), 'peach', 9);
new MutationObserver(() => friendsBg.kick()).observe(friendsPanel, { attributes: true, attributeFilter: ['class'] });
let frData = null;          // { friends, incoming, outgoing } | { reason } | null = กำลังโหลด
let frGen = 0;              // กันผลโหลดรอบเก่ามาวาดทับรอบใหม่
let frFound = null;         // ผลค้นหาล่าสุด { query, players } | null = ยังไม่ได้ค้น
const frBusy = new Set();   // id ที่กำลังรอเซิร์ฟเวอร์ตอบ — ปุ่มของแถวนั้นกดซ้ำไม่ได้

function frSay(text, bad = false) {
  setMsg(document.getElementById('frMsg'), text, bad);
}

/** ป้ายแดงบนปุ่มหัวแมว + ตัวเลขบนแท็บคำขอ (กฎเดียวกับป้ายจดหมาย: เกิน 9 = 9+) */
function setFriendsBadge(n) {
  const dot = document.getElementById('friendsDot');
  dot.textContent = !n ? '' : n > 9 ? '9+' : n;
  dot.classList.toggle('hidden', !n);
  const tab = document.getElementById('frReqCount');
  tab.textContent = n ? String(n) : '';
  tab.classList.toggle('hidden', !n);
}

async function refreshFriendsBadge() {
  const r = await frApi.countFriendRequests();
  if (r.ok) setFriendsBadge(r.count);
}

async function loadFriendsData() {
  const gen = ++frGen;
  const [f, q] = await Promise.all([frApi.fetchFriends(), frApi.fetchFriendRequests()]);
  if (gen !== frGen) return;
  frData = !f.ok ? { reason: f.reason }
    : !q.ok ? { reason: q.reason }
      : { friends: f.friends, incoming: q.incoming, outgoing: q.outgoing };
  if (frData.incoming) setFriendsBadge(frData.incoming.length);
  paintFriends();
}

/** ความสัมพันธ์กับคนนี้ อ่านจากก้อนข้อมูลที่โหลดไว้: friends / received / sent / none */
function relationOf(id) {
  if (!frData || !frData.friends) return 'none';
  if (frData.friends.some((r) => r.id === id)) return 'friends';
  if (frData.incoming.some((r) => r.id === id)) return 'received';
  if (frData.outgoing.some((r) => r.id === id)) return 'sent';
  return 'none';
}

// ไอคอนเส้นของปุ่มในหน้าเพื่อน (สีตามตัวหนังสือของปุ่ม)
const FR_ICO = {
  home: '<path d="M4 11.5 12 5l8 6.5"/><path d="M6.5 10v8.5a1 1 0 0 0 1 1h3v-5h3v5h3a1 1 0 0 0 1-1V10"/>',
  add: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5"/><path d="M18.5 7.5v5M16 10h5"/>',
  remove: '<circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5"/><path d="M16 10h5"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  close: '<path d="M7 7l10 10M17 7 7 17"/>',
};
function frIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${FR_ICO[name]}</svg>`;
}

/**
 * หน้าว่างของหน้าเพื่อน — หัวเรื่อง + คำอธิบาย + ปุ่มทำต่อได้ทันที (แทนข้อความบอกทางเฉย ๆ)
 * cats = รูปหน้าน้องของเรา ♥ หน้าน้องเพื่อน (ใช้ตอนยังไม่มีเพื่อนเลย)
 * คลาส grid-empty คงไว้ — CSS ให้กินเต็มแถวของกริด (.fr-grid > .grid-empty)
 */
function frEmpty(list, { title, text, cats = false, acts = [] }) {
  const box = document.createElement('div');
  box.className = 'grid-empty fr-empty';
  if (cats) {
    const art = document.createElement('span');
    art.className = 'fr-empty-art';
    const mine = getSkin();
    const pal = { ...skinById(mine.id === 'snow' ? 'orange' : 'snow'), outfit: outfitById('none') };
    const face = (skin, cls) => {
      const c = document.createElement('canvas');
      c.className = cls;
      paintMini(c, 96, (g) => drawCatFaceAuto(g, 48, 56, 2.5, skin));
      return c;
    };
    const heart = document.createElement('i');
    heart.className = 'fr-empty-heart';
    heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C6 16.6 3 13.4 3 9.6 3 7 5 5 7.5 5c1.9 0 3.5 1.1 4.5 2.7C13 6.1 14.6 5 16.5 5 19 5 21 7 21 9.6c0 3.8-3 7-9 10.9Z"/></svg>';
    art.append(face(mine, 'me'), heart, face(pal, 'pal'));
    box.appendChild(art);
  }
  const h = document.createElement('b');
  h.className = 'fr-empty-title';
  h.textContent = title;
  box.appendChild(h);
  if (text) {
    const p = document.createElement('small');
    p.className = 'fr-empty-text';
    p.textContent = text;
    box.appendChild(p);
  }
  if (acts.length) {
    const row = document.createElement('span');
    row.className = 'fr-empty-acts';
    for (const a of acts) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn tiny' + (a.ghost ? ' ghost' : '');
      b.textContent = a.text;
      b.addEventListener('click', () => { unlockAudio(); sfx.fish(); a.run(); });
      row.appendChild(b);
    }
    box.appendChild(row);
  }
  list.appendChild(box);
}

/**
 * แถวผู้เล่นหนึ่งคน — หน้าน้อง (จุดเขียว = ออนไลน์) ชื่อ เลเวล สถานะ + ปุ่มท้ายแถว
 * แตะตัวแถว (นอกปุ่ม) = ส่องโปรไฟล์
 * ปุ่ม: main = มิ้นต์ (ทำต่อ) · soft = แก้วใส (ปฏิเสธ/ยกเลิก) · icon = ปุ่มกลมไอคอนอย่างเดียว (ลบเพื่อน — ไม่ให้เด่นแย่งปุ่มหลัก)
 */
function friendRow(list, row, { sub, acts = [] } = {}) {
  const p = remoteProfile(row);
  const item = document.createElement('div');
  item.className = 'mail-item fr-row tap';
  item.setAttribute('role', 'button');
  item.tabIndex = 0;

  const ava = document.createElement('span');
  ava.className = 'fr-ava' + (p.online.on ? ' on' : '');
  const face = document.createElement('canvas');
  face.className = 'fr-face';
  paintFaceCv(face, 96, p.avatar, (c) => drawCatFaceAuto(c, 48, 56, 2.5, p.skin));
  ava.appendChild(face);

  const main = document.createElement('span');
  main.className = 'mail-main';
  const title = document.createElement('b');
  title.className = 'mail-title';
  title.textContent = p.name;
  const small = document.createElement('small');
  small.className = 'mail-sub fr-sub' + (!sub && p.online.on ? ' on' : '');
  small.textContent = sub || `Lv ${p.level} · ${p.online.text}`;
  main.append(title, small);

  const box = document.createElement('span');
  box.className = 'fr-acts';
  for (const a of acts) {
    const b = document.createElement('button');
    b.type = 'button';
    const kind = a.kind || 'main';
    b.className = kind === 'icon' ? 'fr-ico' : kind === 'soft' ? 'fr-soft' : 'btn tiny';
    if (kind === 'icon') {
      b.innerHTML = frIcon(a.icon);
      b.setAttribute('aria-label', a.text);
      b.title = a.text;
    } else {
      b.innerHTML = a.icon ? frIcon(a.icon) : '';
      b.append(a.text);
    }
    b.disabled = Boolean(a.disabled) || frBusy.has(row.id);
    if (a.run) {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        unlockAudio(); sfx.fish();
        a.run(row, p);
      });
    }
    box.appendChild(b);
  }

  item.append(ava, main, box);
  const open = () => { unlockAudio(); openFriendProfile(row); };
  item.addEventListener('click', open);
  item.addEventListener('keydown', (e) => {
    if (e.target === item && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); }
  });
  list.appendChild(item);
}

/** ปุ่มท้ายแถวตามความสัมพันธ์ — ใช้กับผลค้นหา */
function relationActs(id) {
  switch (relationOf(id)) {
    case 'friends': return [{ text: 'เป็นเพื่อนแล้ว', kind: 'soft', icon: 'check', disabled: true }];
    case 'sent': return [{ text: 'ยกเลิกคำขอ', kind: 'soft', run: frCancel }];
    case 'received': return [{ text: 'ตอบรับ', icon: 'check', run: (r, p) => frRespond(r, p, true) }];
    default: return [{ text: 'เพิ่มเพื่อน', icon: 'add', run: frSend }];
  }
}

/** ออนไลน์อยู่ขึ้นก่อน แล้วเรียงตามเห็นล่าสุด — เพื่อนที่ทักได้ตอนนี้อยู่บนสุดเสมอ */
function byPresence(a, b) {
  const on = (r) => (onlineInfo(r.last_seen).on ? 1 : 0);
  const seen = (r) => Date.parse(r.last_seen) || 0;
  return on(b) - on(a) || seen(b) - seen(a);
}

/** ช่องค้นหาบนสุด — ปุ่ม "ค้นหาเพื่อน" ในหน้าว่างพามาที่นี่ */
function focusFrSearch() {
  const input = document.getElementById('frSearchInput');
  input.focus();
  input.select();
}

function paintFriends() {
  const d = frData;
  const loading = (list) => frEmpty(list, { title: 'กำลังโหลด…' });
  const failed = (list) => frEmpty(list, { title: reasonText(d.reason) });
  document.getElementById('frCount').textContent = d && d.friends && d.friends.length ? String(d.friends.length) : '';

  // ── แท็บเพื่อน ──
  const list = document.getElementById('frListPage');
  list.innerHTML = '';
  if (!d) loading(list);
  else if (d.reason) failed(list);
  else if (!d.friends.length) {
    frEmpty(list, {
      cats: true,
      title: 'ยังไม่มีเพื่อนแมวเลย',
      text: 'ส่งรหัสแมวน้อยให้เพื่อน หรือค้นหาเพื่อนจากช่องด้านบนได้เลย',
      acts: [
        { text: 'คัดลอกรหัสของเรา', run: () => copyMyCode(true) },
        { text: 'ค้นหาเพื่อน', ghost: true, run: focusFrSearch },
      ],
    });
  } else {
    for (const row of [...d.friends].sort(byPresence)) {
      friendRow(list, row, {
        acts: [
          { text: 'เยี่ยมบ้าน', icon: 'home', run: visitFriendHome },
          { text: 'ลบเพื่อน', kind: 'icon', icon: 'remove', run: frRemove },
        ],
      });
    }
  }
  markScrollable(list);

  // ── แท็บคำขอ (ที่ส่งมาหาเรา) ──
  const req = document.getElementById('frReqPage');
  req.innerHTML = '';
  if (!d) loading(req);
  else if (d.reason) failed(req);
  else if (!d.incoming.length) {
    frEmpty(req, { title: 'ยังไม่มีคำขอเป็นเพื่อนใหม่', text: 'มีคนส่งคำขอมาเมื่อไหร่ จะขึ้นที่นี่พร้อมป้ายแดงบนแท็บ' });
  } else {
    for (const row of d.incoming) {
      friendRow(req, row, {
        sub: 'อยากเป็นเพื่อนกับเรา',
        acts: [
          { text: 'ตอบรับ', icon: 'check', run: (r, p) => frRespond(r, p, true) },
          { text: 'ปฏิเสธ', kind: 'soft', run: (r, p) => frRespond(r, p, false) },
        ],
      });
    }
  }
  markScrollable(req);

  // ── แท็บรอตอบรับ (คำขอที่เราส่งไป) ──
  const sent = document.getElementById('frSentPage');
  sent.innerHTML = '';
  document.getElementById('frSentCount').textContent = d && d.outgoing && d.outgoing.length ? String(d.outgoing.length) : '';
  if (!d) loading(sent);
  else if (d.reason) failed(sent);
  else if (!d.outgoing.length) {
    frEmpty(sent, {
      title: 'ยังไม่ได้ส่งคำขอถึงใคร',
      text: 'ค้นหาเพื่อนจากช่องด้านบน แล้วกด “เพิ่มเพื่อน”',
      acts: [{ text: 'ค้นหาเพื่อน', ghost: true, run: focusFrSearch }],
    });
  } else {
    for (const row of d.outgoing) {
      friendRow(sent, row, { sub: 'รอตอบรับ', acts: [{ text: 'ยกเลิก', kind: 'soft', run: frCancel }] });
    }
  }
  markScrollable(sent);

  // ── ผลการค้นหา ──
  const found = document.getElementById('frFoundPage');
  found.innerHTML = '';
  if (frFound) {
    const head = document.createElement('div');
    head.className = 'fr-found-head';
    const label = document.createElement('b');
    label.textContent = `ผลการค้นหา “${frFound.query}”`;
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.className = 'fr-soft';
    clear.innerHTML = frIcon('close');
    clear.append('ล้าง');
    clear.addEventListener('click', () => { sfx.fish(); clearFrSearch(); });
    head.append(label, clear);
    found.appendChild(head);
    if (!frFound.players.length) {
      frEmpty(found, { title: `ไม่พบผู้เล่นที่ตรงกับ “${frFound.query}”`, text: 'ลองเช็ครหัสแมวน้อย 8 ตัวอีกครั้ง หรือพิมพ์ชื่อให้ครบ' });
    }
    for (const row of frFound.players) friendRow(found, row, { acts: relationActs(row.id) });
  }
  markScrollable(found);
}

/** สามแท็บ + หน้าผลค้นหา: list = เพื่อน / req = คำขอ / sent = รอตอบรับ / found = ผลการค้นหา (ไม่มีแท็บติด) */
let frTab = 'list';
function setFrTab(tab) {
  if (tab !== 'found') frTab = tab;
  const pages = { list: ['frTabList', 'frListPage'], req: ['frTabReq', 'frReqPage'], sent: ['frTabSent', 'frSentPage'], found: [null, 'frFoundPage'] };
  for (const [key, [btn, page]] of Object.entries(pages)) {
    const on = key === tab;
    if (btn) {
      document.getElementById(btn).classList.toggle('on', on);
      document.getElementById(btn).setAttribute('aria-selected', String(on));
    }
    document.getElementById(page).classList.toggle('hidden', !on);
  }
}

/** ล้างผลค้นหา → กลับแท็บที่เปิดอยู่ก่อนค้น */
function clearFrSearch() {
  frFound = null;
  document.getElementById('frSearchInput').value = '';
  paintFriends();
  setFrTab(frTab);
}

/** ครอบงานที่ต้องรอเซิร์ฟเวอร์: ล็อกปุ่มแถวนั้น → ทำ → บอกผล → โหลดข้อมูลใหม่ */
async function frDo(row, work) {
  if (frBusy.has(row.id)) return;
  frBusy.add(row.id);
  paintFriends();
  let r;
  try { r = await work(); } finally { frBusy.delete(row.id); }
  if (!r.ok) {
    sfx.shieldBreak();
    frSay(reasonText(r.reason), true);
    paintFriends();
    return r;
  }
  await loadFriendsData();
  return r;
}

async function frSend(row, p) {
  const r = await frDo(row, () => frApi.sendFriendRequest(row.id));
  if (!r?.ok) return;
  if (r.result === 'accepted' || r.result === 'friends') {
    sfx.bonus();
    frSay(`${p.name} เป็นเพื่อนกับเราแล้ว`);
  } else {
    frSay(`ส่งคำขอเป็นเพื่อนถึง ${p.name} แล้ว`);
  }
}

async function frRespond(row, p, accept) {
  const r = await frDo(row, () => frApi.respondFriendRequest(row.id, accept));
  if (!r?.ok) return;
  if (accept) {
    sfx.bonus();
    frSay(`${p.name} เป็นเพื่อนกับเราแล้ว`);
  } else {
    frSay(`ปฏิเสธคำขอของ ${p.name} แล้ว`);
  }
}

async function frCancel(row, p) {
  const r = await frDo(row, () => frApi.cancelFriendRequest(row.id));
  if (r?.ok) frSay(`ยกเลิกคำขอถึง ${p.name} แล้ว`);
}

async function frRemove(row, p) {
  const ok = await confirmBox({
    title: 'ลบเพื่อน',
    body: `ลบ “${p.name}” ออกจากเพื่อนแมวใช่ไหม ถ้าอยากเป็นเพื่อนกันอีกต้องส่งคำขอใหม่`,
    okText: 'ลบเพื่อน',
  });
  if (!ok) return;
  const r = await frDo(row, () => frApi.removeFriend(row.id));
  if (r?.ok) frSay(`ลบ ${p.name} ออกจากเพื่อนแล้ว`);
}

async function frSearchNow() {
  const input = document.getElementById('frSearchInput');
  const query = input.value.trim();
  if (!query) { input.focus(); return; }
  // พิมพ์เป็นรหัส (ตัวอักษร/ตัวเลข 8 ตัว มีช่องว่างหรือขีดคั่นได้) ค้นทั้งรหัสและชื่อ
  // ชื่อที่บังเอิญยาว 8 ตัวจึงยังเจอด้วย ไม่ถูกตีความเป็นรหัสอย่างเดียว
  const code = normalizeCode(query);
  const asCode = code.length === FRIEND_CODE_LEN && /^[A-Za-z0-9\s-]+$/.test(query) ? code : '';
  if (asCode && pfMyCode && asCode === pfMyCode) { frSay(reasonText('self'), true); return; }
  const btn = document.getElementById('frSearchGo');
  btn.disabled = true;
  frSay('กำลังค้นหา…');
  const r = await frApi.searchPlayers(query, asCode);
  btn.disabled = false;
  if (!r.ok) { frSay(reasonText(r.reason), true); return; }
  frSay('');
  frFound = { query, players: r.players };
  paintFriends();
  setFrTab('found');
  document.getElementById('frFoundPage').scrollTop = 0;
}

function showFriends(on, tab) {
  if (!on) {
    friendsPanel.classList.add('hidden');
    startPanel.classList.remove('hidden');
    return;
  }
  showPanel(friendsPanel);
  frSay('');
  setFrTab(tab || 'list');
  paintFriends();
  loadMyCode();
  // บัตรของเรา: หน้าน้องตัวที่ใช้อยู่ (สกิน + ชุด) — แบบเดียวกับหน้าเพื่อนในการ์ดเพื่อน
  paintFaceCv(document.getElementById('frMeFace'), 96, myAvatar(), (c) => drawCatFaceAuto(c, 48, 56, 2.5, getSkin()));
  loadFriendsData();
}

/**
 * ส่องโปรไฟล์จากหน้าอันดับ — ปิดโปรไฟล์แล้วกลับมาที่หน้าอันดับ
 * แตะแถวของตัวเอง = เปิดโปรไฟล์ของเรา (แก้ไขได้) ไม่ใช่ส่องตัวเองแบบคนอื่น
 */
function openRankProfile(row) {
  sfx.fish();
  rankPanel.classList.add('hidden');
  enterProfile('rank', row.id === userId() ? null : row);
}

/** ส่องโปรไฟล์จากหน้าเพื่อน — ปิดโปรไฟล์แล้วกลับมาที่หน้าเพื่อน ไม่ใช่ล็อบบี้ */
function openFriendProfile(row) {
  sfx.fish();
  friendsPanel.classList.add('hidden');
  enterProfile('friends', row);
}

document.getElementById('btnFriends').addEventListener('click', () => {
  unlockAudio(); startMusic();
  sfx.fish();
  // มีคำขอค้างอยู่ = เปิดที่แท็บคำขอเลย เพราะป้ายแดงคือสิ่งที่ทำให้กดเข้ามา
  const waiting = document.getElementById('friendsDot').textContent !== '';
  frFound = null;
  document.getElementById('frSearchInput').value = '';
  showFriends(true, waiting ? 'req' : 'list');
});
document.getElementById('friendsBack').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showFriends(false);
});
// แตะแท็บตอนดูผลค้นหา = ล้างผลค้นหาไปด้วย (ไม่ให้คำค้นค้างในช่องทั้งที่ไม่ได้ดูผลแล้ว)
for (const [id, tab] of [['frTabList', 'list'], ['frTabReq', 'req'], ['frTabSent', 'sent']]) {
  document.getElementById(id).addEventListener('click', () => {
    sfx.fish();
    if (frFound) { frTab = tab; clearFrSearch(); } else setFrTab(tab);
  });
}
document.getElementById('frSearch').addEventListener('submit', (e) => {
  e.preventDefault();
  unlockAudio(); sfx.fish();
  frSearchNow();
});
/**
 * คัดลอกรหัสของเรา — ปุ่มบนบัตรเปลี่ยนเป็น "คัดลอกแล้ว ✓" ครู่หนึ่ง · คัดลอกไม่ได้ = บอกใต้บัตร
 * กดจากปุ่มในหน้าว่าง (ฝั่งขวา) บอกผลที่แถบข้อความล่างด้วย เพราะบัตรอยู่ไกลสายตา
 */
async function copyMyCode(sayBelow = false) {
  const m = document.getElementById('frCopyMsg');
  const say = (text, bad = false) => {
    setMsg(m, text, bad);
    clearTimeout(copyMyCode.t);
    copyMyCode.t = setTimeout(() => setMsg(m, ''), 2600);
  };
  if (!pfMyCode) { say(reasonText(cloudReady && userId() ? 'schema' : 'offline'), true); return; }
  if (!(await copyText(pfMyCode))) { say('รหัสแมวน้อยของเรา: ' + pfMyCode); return; }
  const btn = document.getElementById('frCopy');
  const label = document.getElementById('frCopyText');
  btn.classList.add('done');
  label.textContent = 'คัดลอกแล้ว';
  if (sayBelow) frSay('คัดลอกรหัสแมวน้อยแล้ว ส่งให้เพื่อนได้เลย');
  clearTimeout(copyMyCode.d);
  copyMyCode.d = setTimeout(() => { btn.classList.remove('done'); label.textContent = 'คัดลอก'; }, 1800);
}
document.getElementById('frCopy').addEventListener('click', () => { sfx.fish(); copyMyCode(); });

// ส่งรหัสผ่านแผ่นแชร์ของเครื่อง (LINE / ข้อความ ฯลฯ) — เครื่องที่ไม่มีแผ่นแชร์ (คอมส่วนใหญ่) ซ่อนปุ่มไว้ ใช้คัดลอกแทน
const frShare = document.getElementById('frShare');
frShare.classList.toggle('hidden', typeof navigator.share !== 'function');
frShare.addEventListener('click', async () => {
  unlockAudio(); sfx.fish();
  if (!pfMyCode) { copyMyCode(); return; }   // ยังไม่มีรหัส = บอกเหตุผลใต้บัตรแบบเดียวกับปุ่มคัดลอก
  try {
    await navigator.share({ text: tr(`มาเป็นเพื่อนแมวกันนะ รหัสแมวน้อยของเรา ${pfMyCode}`), url: location.origin });
  } catch { /* ปิดแผ่นแชร์เอง = ไม่ต้องทำอะไร */ }
});

// แตะบัตรแมวน้อยของเรา = เปิดโปรไฟล์ของเรา (ปิดแล้วกลับมาหน้าเพื่อนเหมือนส่องเพื่อน)
// ปุ่มคัดลอกอยู่ในบัตร ต้องไม่พาไปโปรไฟล์ด้วย
const frMeCard = document.getElementById('frMeCard');
function openMyProfileFromFriends(e) {
  if (e.target.closest('#frCopy')) return;
  unlockAudio();
  sfx.fish();
  friendsPanel.classList.add('hidden');
  enterProfile('friends');
}
frMeCard.addEventListener('click', openMyProfileFromFriends);
frMeCard.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openMyProfileFromFriends(e); }
});

// ป้ายคำขอใหม่: เช็คตอนเปิดเกม (รอเข้าสู่ระบบเสร็จก่อน) ทุกสองนาที และตอนกลับมาที่แท็บ
if (!EMBED) {
  setTimeout(refreshFriendsBadge, 4500);
  setInterval(() => { if (!document.hidden) refreshFriendsBadge(); }, 2 * 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshFriendsBadge(); });
}

// ช่องทดสอบตอนพัฒนา: เปิดโปรไฟล์คนอื่นจากข้อมูลปลอมได้โดยไม่ต้องมีเพื่อนจริงในฐานข้อมูล
if (import.meta.env.DEV) {
  window.__pf = {
    showRemoteProfile, showOwnProfile, setEditing,
    open: () => showProfile(true),   // เปิดหน้าโปรไฟล์ตรง ๆ (เทสแบบ headless ไม่ต้องไล่กดจากล็อบบี้)
    remoteProfile, profileSnapshot, ownProfile,
    // ตั้งรหัสของเราเองโดยไม่ต้องล็อกอิน — ไว้ลองปุ่มคัดลอก
    setMyCode: (c) => { pfMyCode = c; loadMyCode(); },
    warnName,   // ลองกล่องเตือนชื่อซ้ำโดยไม่ต้องมีผู้เล่นชื่อซ้ำจริง
  };
  // หน้ารับรางวัลตู้กาช่าด้วยผลปลอม (ไม่หักทอง ไม่บันทึก): __gacha.demo(['sweet', 'bow', ...], [true, false, ...])
  window.__gacha = {
    demo(ids, fresh = []) {
      const results = ids.map((id, i) => (id === 'gold' ? { kind: 'gold', gold: 800 } : { kind: 'outfit', outfit: outfitById(id), isNew: fresh[i] ?? true }));
      const reveals = skinRevealIds(results);
      showOutfitResults(results, reveals.length > 0);
      playSkinReveals(reveals);
    },
  };
  // หน้าเพื่อนแมวด้วยข้อมูลปลอม: __fr.mock(data) แทนที่ทางเชื่อมคลาวด์ทั้งก้อน
  window.__fr = {
    mock(api) { frApi = { ...frApi, ...api }; },
    showFriends, setFrTab, refreshFriendsBadge, loadFriendsData,
  };
}

// ── พื้นหลังบอร์ดกิจกรรม ── (ภาพล้วน ไม่แตะข้อมูลภารกิจ) ตัวคุมผ้าใบชุดเดียวกับคลังน้อง/สกิล/กาช่า
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (ทางไหนก็ได้) ลูปหยุดเองเมื่อแผงปิด
const questBg = makeSoftBg(document.getElementById('questBg'),
  () => !questPanel.classList.contains('hidden'), 'mint', 10);
new MutationObserver(() => questBg.kick()).observe(questPanel, { attributes: true, attributeFilter: ['class'] });

function showQuests(on) {
  questPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) {
    setMsg(document.getElementById('questMsg'), '');
    refreshGold();
    buildQuestList();
    peekBonus();
    syncEventArts();
    syncEventPages();
  }
}

document.getElementById('btnQuests').addEventListener('click', () => {
  unlockAudio(); startMusic();
  sfx.fish();
  showQuests(true);
});
document.getElementById('questBack').addEventListener('click', () => showQuests(false));

// ── กรอบทางเข้ากิจกรรมบนหน้าแรก (ผู้ใช้ 9 พ.ย. 2026) ──
// วางใต้แถวปุ่มตั้งค่า อ่านตำแหน่งจริงจากแถวปุ่ม (จอ iPad แถวบนเลื่อน/ขยายไม่เท่ามือถือ) · กิจกรรมเดียว = ไม่มีจุด ไม่สลับ
const EV_BANNER_MS = 5000;
const evBanner = document.getElementById('evBanner');
evBanner.insertAdjacentHTML('afterbegin', EV_BANNER_INNER);
const evBannerWrap = document.getElementById('evBannerWrap');
let evBannerI = 0;

function placeEvBanner() {
  const row = document.querySelector('.hudbtns')?.getBoundingClientRect();
  const p = startPanel.getBoundingClientRect();
  if (!row?.height || !p.width) return;
  const k = startPanel.offsetWidth / p.width;   // เวทีถูกย่อด้วย transform ได้
  evBannerWrap.style.top = Math.round((row.bottom - p.top + row.height * 0.72) * k) + 'px';   // เว้นตามขนาดปุ่ม ไม่ชิดแถวบน
  evBannerWrap.style.right = Math.round((p.right - row.right) * k) + 'px';
  // ขอบล่างกรอบ (รวมจุดบอกหน้า) → แถวปุ่มขวา (แผนที่) ตั้งต้นใต้กรอบ (ผู้ใช้ 10 พ.ย. 2026)
  const wb = evBannerWrap.getBoundingClientRect();
  if (wb.height) startPanel.style.setProperty('--evb-bottom', Math.round((wb.bottom - p.top) * k) + 'px');
}

// รายการกรอบ: จากหลังบ้าน (เฉพาะที่ยังไม่หมดเวลา) · ไม่มีเลย/อ่านไม่ได้ = กิจกรรมในโค้ด · จำรายการล่าสุดไว้ในเครื่อง เปิดเกมแล้วขึ้นทันที
const EV_BANNER_KEY = 'cookie-runner:event-banners';
let evBanners = (() => {
  try { const c = JSON.parse(localStorage.getItem(EV_BANNER_KEY) || 'null'); return Array.isArray(c) ? c : []; } catch { return []; }
})();
let evBannerSyncAt = 0;
const evBannerItems = () => {
  const live = evBanners.filter((b) => daysLeft({ end: b.end }) > 0);
  return live.length ? live : QUEST_EVENTS.map((e) => ({ id: e.id, kicker: 'อีเวนต์พิเศษ', title: e.name, end: e.end, event: e.id }));
};
async function syncEvBanners() {
  if (Date.now() - evBannerSyncAt < 60_000) return;
  evBannerSyncAt = Date.now();
  const got = await fetchEventBanners();
  if (!got || JSON.stringify(got) === JSON.stringify(evBanners)) return;
  evBanners = got;
  try { localStorage.setItem(EV_BANNER_KEY, JSON.stringify(got)); } catch {}
  preloadEvBanners();
  paintEvBanner();
}
/** โหลดรูปทุกกรอบรอไว้ — ตอนสลับกรอบรูปจะได้ขึ้นทันที */
function preloadEvBanners() {
  for (const b of evBanners) for (const u of [b.image, b.bgImage]) if (u) new Image().src = u;
}

function paintEvBanner() {
  const list = evBannerItems();
  evBannerWrap.style.visibility = list.length ? '' : 'hidden';   // ไม่มีกิจกรรมเลย = ไม่โชว์กรอบ
  if (!list.length) return;
  if (evBannerI >= list.length) evBannerI = 0;
  fillBanner(evBanner, list[evBannerI], getLang(), tr);
  document.getElementById('evBannerDots').innerHTML = list.length > 1 ? list.map((e, i) => `<i${i === evBannerI ? ' class="on"' : ''}></i>`).join('') : '';
}

evBanner.addEventListener('click', () => {
  if (evSwiped) return;   // เพิ่งปัดเลื่อนกรอบ ไม่ใช่แตะเปิด
  unlockAudio(); startMusic();
  sfx.fish();
  const to = evBannerItems()[evBannerI]?.event;   // เปิดที่กิจกรรมที่กรอบโชว์อยู่
  eventSel = QUEST_EVENTS.some((e) => e.id === to) ? to : QUEST_EVENTS[0]?.id || '';
  showQuests(true);
});
let evBannerTimer = 0;
function startEvRotate() {
  clearInterval(evBannerTimer);
  evBannerTimer = setInterval(() => {
    const n = evBannerItems().length;
    if (startPanel.classList.contains('hidden') || n < 2 || evDrag) return;
    evBannerI = (evBannerI + 1) % n;
    paintEvBanner();
  }, EV_BANNER_MS);
}
if (!EMBED) startEvRotate();

// ปัดซ้าย-ขวาบนกรอบ = เลื่อนดูกิจกรรมเอง (ผู้ใช้ 9 พ.ย. 2026) · เนื้อหาตามนิ้ว ปล่อยแล้วเลื่อนต่อหรือดีดกลับ · ปัดแล้วนับเวลาสลับอัตโนมัติใหม่
const EV_SWIPE_START = 6, EV_SWIPE_MIN = 28, EV_DRAG_MAX = 40;
let evDrag = null, evSwiped = false;
evBanner.addEventListener('pointerdown', (e) => {
  if (e.button > 0 || evBannerItems().length < 2) return;
  evDrag = { x: e.clientX, y: e.clientY, dx: 0, moved: false };
});
evBanner.addEventListener('pointermove', (e) => {
  if (!evDrag) return;
  evDrag.dx = e.clientX - evDrag.x;
  if (!evDrag.moved) {
    if (Math.abs(evDrag.dx) < EV_SWIPE_START || Math.abs(evDrag.dx) < Math.abs(e.clientY - evDrag.y)) return;
    evDrag.moved = true;
    evBanner.setPointerCapture(e.pointerId);
    evBanner.classList.add('evb-drag');
    evBanner.classList.remove('evb-slide');
  }
  const d = Math.max(-EV_DRAG_MAX, Math.min(EV_DRAG_MAX, evDrag.dx));
  evBanner.style.setProperty('--evb-dx', d + 'px');
  evBanner.style.setProperty('--evb-a', (1 - (Math.abs(d) / EV_DRAG_MAX) * 0.65).toFixed(2));
});
function endEvDrag() {
  const d = evDrag;
  evDrag = null;
  if (!d?.moved) return;
  evBanner.classList.remove('evb-drag');
  evBanner.style.removeProperty('--evb-dx');
  evBanner.style.removeProperty('--evb-a');
  evSwiped = true;   // click ที่ตามหลังการปัดไม่นับเป็นแตะ
  setTimeout(() => { evSwiped = false; }, 350);
  if (Math.abs(d.dx) < EV_SWIPE_MIN) return;
  const dir = d.dx < 0 ? 1 : -1, n = evBannerItems().length;
  evBannerI = (evBannerI + dir + n) % n;
  paintEvBanner();
  evBanner.style.setProperty('--evb-from', dir * EV_DRAG_MAX + 'px');
  void evBanner.offsetWidth;   // เริ่มอนิเมชันใหม่ทุกครั้ง
  evBanner.classList.add('evb-slide');
  startEvRotate();
}
evBanner.addEventListener('pointerup', endEvDrag);
evBanner.addEventListener('pointercancel', endEvDrag);
function showEvBanner() {
  if (startPanel.classList.contains('hidden')) return;
  placeEvBanner();
  paintEvBanner();
  syncEvBanners();
  syncEventPages();
}
new MutationObserver(() => requestAnimationFrame(showEvBanner)).observe(startPanel, { attributes: true, attributeFilter: ['class'] });
new ResizeObserver(() => requestAnimationFrame(showEvBanner)).observe(document.getElementById('stage'));
new MutationObserver(placeEvBanner).observe(hudTopEl, { attributes: true, attributeFilter: ['style'] });   // iPad: fitTopBar เลื่อนแถวบนทีหลัง
onLang(showEvBanner);
if (!EMBED) {
  paintBannerCat(evBanner.querySelector('.evb-cat'));
  preloadEvBanners();
  paintEvBanner();
}

// ── หน้ารายละเอียดชุด ──────────────────────────────────────
//
// ทั้งการ์ดเป็นเวที (แบบของผู้ใช้ 15 ต.ค.): ฉากหลังประจำสกิน + น้องตัวที่เลือกใส่ชุดนี้ตัวใหญ่กลางการ์ด
// ชุดที่มีท่าเปิดตัว (ระดับ S): เปิดหน้ามา = เล่นท่าเปิดตัว (มีเสียง) จบแล้วยืนท่าแอ็คต่อเนื่องไม่หยุด
//   แตะเวทีระหว่างท่าเปิดตัว = ข้ามไปท่าแอ็ค (ไหลเข้าท่าใน OD_SKIP เฟรม เอฟเฟกต์จางออก — แบบปุ่มข้ามในหน้าทดสอบ)
// ชุดอื่นยืนหายใจ/กะพริบเฉย ๆ บนฉาก — คนมาดู "ชุด" ท่าหมุนตัวจะบังเสื้อผ้า
// ตัววาดเวทีอยู่ใน src/od-stage.js (ใช้ร่วมกับสคริปต์อัดวิดีโอ)
//
// ── วิดีโอท่าเปิดตัว (OD_VIDEOS) ──
// ท่าเปิดตัววาดสดกระตุกบนเครื่องอ่อน (ผู้ใช้ทัก 15 ต.ค.) → อัดเป็น .mp4 ไว้ แล้วเล่นวิดีโอแทนการวาดสด
// วิดีโออัดด้วยน้องส้มตัวหลัก — เลือกตัวอื่นอยู่ / เล่นวิดีโอไม่ได้ (โหมดประหยัดแบตของ iPhone ห้ามเล่นเอง) = วาดสดแทน
// ระหว่างวิดีโอเล่น ผ้าใบไม่วาดเลย · วิดีโอจบ → ผ้าใบวาดท่าแอ็คต่อด้วยตำแหน่งเวทีเดียวกับวิดีโอ (odGeoCover) ภาพจึงต่อกันพอดี

const odPanel = document.getElementById('odPanel');
const odStage = document.getElementById('odStage');
const odVideo = document.getElementById('odVideo');
let odCurrent = null;
// แผงที่เปิดหน้ารายละเอียดนี้มา — คลังน้อง (ค่าตั้งต้น) หรือรายการสกินในตู้กาช่า
let odFrom = null;
let odRAF = 0;
// mode: 'intro' | 'act' | 'idle' · f = เฟรมในท่า · tBase = เวลาชีวิต (หายใจ กะพริบ) ต่อเนื่องข้ามท่า
// from = ท่าเปิดตัว ณ จุดที่ออก (ผสมเข้าท่าแอ็คช่วงแรก) · w/h = ขนาดผ้าใบที่วัดไว้ (ResizeObserver)
// vid = ขนาดวิดีโอที่ใช้กับการเปิดหน้านี้ (null = วาดสดล้วน) · vplay = วิดีโอกำลังรับหน้าที่ท่าเปิดตัว · vStart = เวลาที่สั่งเล่น
const od = { mode: 'idle', f: 0, tBase: 600, from: null, last: 0, w: 0, h: 0, vid: null, vplay: false, vStart: 0, skin: null, k: 1 };
// หน้านี้เปิดเป็น "รายละเอียดน้องแมว" อยู่ (id ใน catEntries) — null = รายละเอียดชุดตามปกติ (openCatDetail)
let odCat = null;
// รายการ id ตามลำดับของหน้าที่เปิดมา (กริดคลังชุด / คลังน้อง / สกินในตู้นี้) — ลูกศรซ้าย-ขวาเลื่อนดูในรายการนี้ · null = ไม่มีลูกศร
let odList = null;
new ResizeObserver(([e]) => { od.w = e.contentRect.width; od.h = e.contentRect.height; }).observe(odStage);
const OD_VIDEO_WAIT = 2500;   // วิดีโอยังไม่ขึ้นภาพเกินเท่านี้ (มิลลิวินาที) = วาดสดแทน

/** เริ่มเล่นใหม่ตั้งแต่ต้น — ชุดที่มีท่าเปิดตัวเริ่มที่ท่าเปิดตัว (มีวิดีโอ = เล่นวิดีโอ) */
function odStart() {
  // เปิดจากตู้กาช่า (ป้ายโปรโมท / สกินในตู้นี้) = พรีเซนเตอร์ประจำร้าน (น้องไข่มุก — ผู้ใช้ 18 ต.ค. · หนุ่มไทยโจงกระเบนใช้น้องส้ม) · จากคลังน้อง = แมวของผู้เล่น
  // หน้ารายละเอียดน้องแมว (odCat) = ตัวน้องตัวนั้นล้วน ๆ ไม่ใส่ชุด · ลูกแมวตัวเล็กตามวัย
  const ce = odCat ? catEntryById(odCat) : null;
  od.k = ce?.kind === 'raising' ? sizeOf(levelOf(ce.cat)) : 1;
  od.skin = ce ? ce.skin
    : odFrom === gachaPanel || odFrom === gListPanel ? skinById(OD_CASTS[odShopCast(odCurrent)].skin) : getSkin();
  const s = { ...od.skin, outfit: outfitById(odCurrent) };
  const live = CAT2.ui && useCat2(s);   // ท่าเปิดตัว/ท่าแอ็คมีเฉพาะตัววาดแบบใหม่
  od.mode = live && cat2Intro(odCurrent) ? 'intro' : live && cat2Act(odCurrent) ? 'act' : 'idle';
  od.f = 0;
  od.tBase = 600;
  od.from = null;
  od.last = performance.now();
  odVideoOff();
  od.vid = null;
  odTapAt = 0;
  setOdCine(od.mode === 'intro' && odPanel.classList.contains('od-skin'));   // หน้าสกินที่มีท่าเปิดตัว = ซ่อน UI ระหว่างคลิป
  if (od.mode !== 'intro') return;
  fadeSfx(0.05);
  const cast = odVideoCast(odCurrent, s.id);
  if (!cast) return;
  // ขนาดการ์ดตอนนี้ (แผงเพิ่งโชว์ ResizeObserver อาจยังไม่ได้วัด) — อ่านครั้งเดียวตอนเปิด
  const r = odStage.getBoundingClientRect();
  if (!r.width || !r.height) return;
  od.vid = odVideoPick(odCurrent, r.width, r.height);
  od.vplay = true;
  od.vStart = performance.now();
  odVideo.src = import.meta.env.BASE_URL + odVideoSrc(odCurrent, od.vid, cast);
  odVideo.currentTime = 0;
  odVideo.play().catch(odVideoFail);
}

/** ซ่อน/หยุดวิดีโอ (ไม่แตะสถานะท่า) */
function odVideoOff() {
  od.vplay = false;
  odVideo.classList.remove('on');
  if (!odVideo.paused) odVideo.pause();
}
/** เล่นวิดีโอไม่ได้/โหลดช้า — วาดท่าเปิดตัวสดต่อจากจุดเดิม (ตำแหน่งเวทีของวิดีโอยังใช้ต่อ ภาพไม่กระโดด) */
function odVideoFail() {
  if (!od.vplay) return;
  odVideoOff();
  od.last = performance.now();
}
// วิดีโอขึ้นภาพแรกแล้วค่อยโชว์ทับผ้าใบ (ก่อนหน้านั้นผ้าใบวาดเฟรม 0 = ฉากเปล่า ภาพเดียวกับต้นวิดีโอ)
odVideo.addEventListener('playing', () => { if (od.vplay) odVideo.classList.add('on'); });
odVideo.addEventListener('error', odVideoFail);

/** ท่าเปิดตัวจบ/ถูกข้าม → ท่าแอ็ค นับเวลาต่อจากจุดที่ออก ภาพจึงไม่กระตุก */
function odToAct() {
  const fs = Math.min(od.f, cat2Intro(odCurrent).dur);
  od.from = odIntroAt(odCurrent, fs);
  od.tBase = 600 + fs;
  od.f = 0;
  od.mode = cat2Act(odCurrent) ? 'act' : 'idle';
  setOdCine(false);   // คลิปเปิดตัวจบ/ถูกข้าม = UI กลับมาเอง
}

function odDraw() {
  if (!od.w) return;
  const o = outfitById(odCurrent);
  if (!o) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(od.w * dpr), H = Math.round(od.h * dpr);
  if (odStage.width !== W || odStage.height !== H) { odStage.width = W; odStage.height = H; }
  const ctx = odStage.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawOdScene(ctx, W, H, {
    id: odCurrent, skin: { ...(od.skin || getSkin()), outfit: o }, high: o.rarity === 'high',
    mode: od.mode, f: od.f, tBase: od.tBase, from: od.from, k: od.k,
    bd: odCat ? 'room:cats' : undefined,   // หน้าน้องแมว = ห้องนั่งเล่นแมวน้อย (cat2.js CAT_ROOM_BACKDROP)
  }, odFaceGeo(W, H, od.vid ? odGeoCover(W, H, od.vid) : odGeo(W, H)));
}
// เปิดตัวแต่งหน้า (ลิ้นชักขวา ~46% ของการ์ด): น้องเลื่อนไปกลางที่ว่างด้านซ้ายแบบนุ่ม ๆ — เห็นหน้าเต็มตอนกดเลือก
//   ปุ่มมุมกล้อง (cat-face.js faceZoom → cfZoom): เต็มตัว / ซูมหน้า — ซูมนุ่ม ๆ ให้หัวน้องอยู่กลางที่ว่าง
function odFaceGeo(W, H, g) {
  const ease = (key, want) => { od[key] = (od[key] || 0) + (want - (od[key] || 0)) * 0.2; if (Math.abs(od[key] - want) < 0.002) od[key] = want; return od[key]; };
  const k = ease('cfK', faceEditorOpen() ? 1 : 0);
  const z = ease('cfZ', faceEditorOpen() && cfZoom() === 'face' ? 1 : 0);
  if (!k && !z) return g;
  const u = g.u * (1 + 0.75 * z);   // ซูมหน้า 1.75 เท่า — หัวทั้งหัว (หู-คาง) อยู่ในจอ
  const HEAD = 104;   // หน่วยเกมเหนือเท้า = กลางหัว
  const gy = g.gy + (H * 0.52 + HEAD * u - g.gy) * z;
  return { ...g, u, gy, cx: g.cx + (W * 0.27 - g.cx) * k };
}

/** เสียงของท่าเปิดตัว — ยิงตอนเวลาข้ามเฟรมในตาราง voices (ไม่ยิงซ้ำแม้เฟรมตก) */
function odVoices(f0, f1) {
  for (const [f, v] of cat2Intro(odCurrent).voices || []) if (f0 < f && f1 >= f) sfx[v]?.();
}

/**
 * ลูปของเวที — หยุดตัวเองเมื่อแผงปิด (ออกได้หลายทาง: กลับ / ไปตู้กาช่า / กดเล่น)
 * วิดีโอเล่นอยู่ = อ่านเฟรมจากเวลาของวิดีโอ (เสียงตรงกับภาพ) ไม่วาดผ้าใบ
 */
function odFrame(now) {
  if (odPanel.classList.contains('hidden')) { odRAF = 0; odVideoOff(); fadeSfx(0.25); return; }
  odRAF = requestAnimationFrame(odFrame);
  const df = Math.max(0, Math.min(4, ((now - od.last) / 1000) * 60));   // ห้ามติดลบ (เวลา rAF อาจเก่ากว่าที่จดไว้)
  od.last = now;
  if (od.vplay) {
    if (odVideo.classList.contains('on')) {
      const f0 = od.f;
      const dur = cat2Intro(odCurrent).dur;
      od.f = Math.min(dur, odVideo.currentTime * 60);
      odVoices(f0, od.f);
      if (!odVideo.ended && od.f < dur) return;
      // จบวิดีโอ: ผ้าใบวาดท่าแอ็คต่อเฟรมนี้เลย แล้วค่อยซ่อนวิดีโอ (ไม่มีเฟรมว่างคั่น)
      od.f = dur;
      odToAct();
      odDraw();
      odVideoOff();
      return;
    }
    if (now - od.vStart < OD_VIDEO_WAIT) { odDraw(); return; }   // ยังโหลด: ค้างเฟรม 0
    odVideoFail();
  }
  const f0 = od.f;
  od.f += df;
  if (od.mode === 'intro') {
    odVoices(f0, od.f);
    if (od.f >= cat2Intro(odCurrent).dur) odToAct();
  }
  // วาดไม่เกิน 60 ครั้ง/วิ (เครื่องอ่อน 30) — เวลาท่า (od.f) เดินตามเวลาจริงทุกรอบอยู่แล้ว จอ 120Hz จึงแค่ไม่วาดซ้ำสองเท่า
  if (now - (od.drawAt || 0) < 1000 / (catStride() > 1 ? 30 : 60) - 2) return;
  od.drawAt = now;
  odDraw();
}

// ออกจากหน้า = หยุดลูป วิดีโอ และเสียงท่าเปิดตัวที่อาจยังค้าง
function stopOdCat() {
  closeFaceEditor(true);
  cancelAnimationFrame(odRAF);
  odRAF = 0;
  odVideoOff();
  fadeSfx(0.25);
  // ออกจากหน้ารายละเอียดชุด (ทุกทางออกผ่านตรงนี้) — เปิดเพลงหน้าแรกคืนถ้าหยุดไว้
  if (odMusicOff) { odMusicOff = false; releaseMusic('od'); setSfxBoost(1); }
}

// โหมดดูคลิปเปิดตัว (ผู้ใช้ 6 ธ.ค. 2026 · เฉพาะหน้าสกิน .od-skin ที่มีท่าเปิดตัว): เปิดหน้ามาซ่อน UI ทั้งหมด เหลือปุ่มกลับ (style.css .od-cine)
//   แตะ 1 ครั้ง = UI กลับมา (คลิปเล่นต่อ) · แตะ 2 ครั้งติดกันระหว่างคลิป = UI กลับ + ข้ามไปท่าแอ็ค · คลิปจบเอง = UI กลับมาเอง (odToAct)
const OD_DBL_TAP = 380;   // มิลลิวินาที — แตะสองครั้งห่างไม่เกินนี้ = ดับเบิลแตะ
let odTapAt = 0;
function setOdCine(on) {
  const was = odPanel.classList.contains('od-cine');
  odPanel.classList.toggle('od-cine', on);
  if (was && !on) odEnterAnim();   // UI เด้งกลับเข้ามาแบบตอนเปิดหน้า
}

// แตะเวทีระหว่างท่าเปิดตัว = ข้าม (ไหลเข้าท่าแอ็ค เสียงจางออก) — ตอนวิดีโอเล่น ตัวที่โดนแตะคือวิดีโอ
//   หน้าสกิน: ต้องแตะสองครั้งถึงข้าม (ครั้งเดียว = เรียก UI กลับเฉย ๆ)
function odSkip() {
  const now = performance.now();
  if (now - odSwipeAt < 450) return;   // ปัดเปลี่ยนตัว ไม่ใช่แตะข้ามท่า
  const dbl = now - odTapAt < OD_DBL_TAP;
  odTapAt = dbl ? 0 : now;
  if (odPanel.classList.contains('od-cine')) setOdCine(false);
  if (od.mode !== 'intro') return;
  if (odPanel.classList.contains('od-skin') && !dbl) return;
  if (od.vplay && odVideo.classList.contains('on')) od.f = Math.min(cat2Intro(odCurrent).dur, odVideo.currentTime * 60);
  fadeSfx(0.3);
  odToAct();
  odDraw();
  odVideoOff();
}
odStage.addEventListener('click', odSkip);
odVideo.addEventListener('click', odSkip);

// ── ขยายเต็มจอ: ซ่อนข้อมูลทั้งหมดเหลือแต่น้องกับฉาก (ท่าเดียวกับหน้าระบายสี — ติดคลาสอย่างเดียว ที่เหลือเป็น CSS)
function setOdMax(on) {
  odPanel.classList.toggle('od-full', on);
  // หน้าน้องแบบใหม่: ปุ่มตาตัวเดียวสลับซ่อน/โชว์ (ตาเปิด = แตะซ่อน · ตาขีดฆ่า = แตะโชว์กลับ แทนกากบาท — ผู้ใช้ 1 ธ.ค.)
  const b = document.getElementById('odMax'), lab = on ? 'แสดงปุ่มทั้งหมด' : 'ซ่อนปุ่มทั้งหมด';
  b.setAttribute('aria-label', lab);
  b.title = lab;
}
document.getElementById('odMax').addEventListener('click', () => { unlockAudio(); sfx.fish(); setOdMax(!odPanel.classList.contains('od-full')); });
document.getElementById('odUnmax').addEventListener('click', () => { unlockAudio(); sfx.fish(); setOdMax(false); });

/**
 * รายการ "ของที่ได้จากชุดนี้" — อ่านจากตัวชุดจริง ไม่ได้เขียนข้อความค้างไว้ทีละชุด
 *
 * ชุดระดับสูงทุกตัวมีครบสามอย่าง (rain / bonus / trail) จึงได้สามบรรทัดเสมอ
 * ชุดระดับกลางไม่มีเอฟเฟกต์อะไรเลย เหลือแค่ตัวชุดกับโบนัสคะแนน = สองบรรทัด
 * เพิ่มเอฟเฟกต์ใหม่ให้ชุดไหนในอนาคต บรรทัดก็โผล่มาเองโดยไม่ต้องมาแก้ที่นี่
 */
function outfitPerks(o) {
  const list = [];
  if (o.rain || o.rainShape) list.push('เอฟเฟคเม็ดโปรยประจำชุด');
  if (o.bonus) list.push('ฉากโบนัสไทม์ประจำชุด');
  if (o.trail) list.push('เอฟเฟคประกายโปรยตามตัว');
  // ชุดที่ไม่มีเอฟเฟกต์ ต้องมีบรรทัดแรกเป็นของตัวเอง
  // ห้ามใช้ o.note ซ้ำ เพราะมันไปเป็นป้ายชื่อเล่นด้านบนอยู่แล้ว อ่านแล้วเหมือนพูดซ้ำ
  if (!list.length && o.rarity) list.push('ชุดพิเศษที่ลุ้นได้จากตู้กาช่า');
  if (o.foodBonus > 0) list.push('ค่าขนมเปียกเพิ่มขึ้น');
  // ชุดพื้นฐานคืนรายการว่าง ตั้งใจ — มันไม่มีอะไรให้ลิสต์ และย่อหน้าข้างบน
  // ก็บอกไปแล้วว่า "ชุดติดตัวมาแต่แรก ใส่ได้ตลอดโดยไม่ต้องสุ่ม"
  // ใส่บรรทัดซ้ำลงไปอีกจะกลายเป็นข้อความลอย ๆ ที่ไม่มีหัวแมวนำหน้าด้วย
  return list;
}

/**
 * ฉากหลังมืด (ร็อกเกอร์ หิมะ พี่ชาวี) → ปุ่มขยายเป็นไอคอนขาวเรืองม่วง ไม่งั้นม่วงจมหายในฉาก (ผู้ใช้ 7 พ.ย. 2026)
 * ตัดสินจากสีขอบฉาก (backdrop.outer) — ฉากใหม่ที่มืดได้ผลเองไม่ต้องจดรายชื่อ
 */
function odMarkDark(bdId) {
  const hex = cat2Backdrop(bdId)?.outer;
  let dark = false;
  if (hex && /^#[0-9a-f]{6}$/i.test(hex)) {
    const n = parseInt(hex.slice(1), 16);
    dark = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255 < 0.4;
  }
  odPanel.classList.toggle('bd-dark', dark);
}

function paintOutfitDetail() {
  odMarkDark(odCat ? 'room:cats' : odCurrent);
  if (odCat) { paintCatDetail(); return; }
  const o = outfitById(odCurrent);
  if (!o) return;
  odPanel.classList.remove('cat-mode', 'od-main', 'od-kit');
  // ชุดระดับ S / A = หน้าสกินแบบใหม่ (แบบผู้ใช้ 5 ธ.ค. 2026 · .od-v2 + .od-skin) · ชุดพื้นฐาน (ไม่มีระดับ) ยังเป็นกล่องข้อมูลเดิม
  const sk = !!o.rarity && !!TIER_ART[o.rarity];
  odPanel.classList.toggle('od-v2', sk);
  odPanel.classList.toggle('od-skin', sk);
  document.getElementById('odWear').classList.toggle('jelly', sk);
  for (const id of ['odCard', 'odBless', 'odKit', 'odThink']) document.getElementById(id).hidden = true;
  document.getElementById('odSkin').hidden = !sk;
  document.getElementById('odFace').hidden = true;
  document.getElementById('odMore').hidden = true;
  const got = isOwned(o.id);
  const on = got && o.id === getSkin().outfit.id;
  const tier = o.rarity ? RARITY[o.rarity] : null;
  const art = TIER_ART[o.rarity];

  document.getElementById('odName').textContent = sk ? (o.note || o.name) : o.name;   // หน้าสกิน S: ชื่อสกินอยู่บนการ์ด หัวเรื่อง = ชื่อเล่นชุด
  if (sk) paintSkinV2(o);

  // ป้ายชื่อเล่นของชุด — ชื่อชุดจริงอยู่บนหัวเรื่องแล้ว ตรงนี้จึงเป็นคำบรรยายสั้น ๆ
  const tag = document.getElementById('odTag');
  tag.textContent = o.note || (tier ? tier.name : 'ชุดพื้นฐาน');

  const perks = document.getElementById('odPerks');
  perks.innerHTML = '';
  for (const text of outfitPerks(o)) {
    const li = document.createElement('li');
    if (art) {
      const icon = document.createElement('img');
      icon.src = import.meta.env.BASE_URL + art.cat;
      icon.alt = '';
      li.appendChild(icon);
    }
    const span = document.createElement('span');
    span.textContent = text;
    li.appendChild(span);
    perks.appendChild(li);
  }

  // แบบใหม่ (15 ต.ค.) เหลือป้ายชื่อเล่น + รายการของที่ได้ ไม่มีบรรทัดโบนัสแยก (โบนัสอยู่ในรายการแล้ว)
  // ชุดพื้นฐานไม่มีรายการเลย จึงใช้บรรทัดคำอธิบายแทน กล่องจะได้ไม่ว่าง
  const sub = document.getElementById('odSub');
  sub.textContent = perks.children.length ? '' : 'ชุดติดตัวมาแต่แรก ใส่ได้ตลอดโดยไม่ต้องสุ่ม';

  odPanel.classList.toggle('locked', !got);

  // ยังไม่มีชุดนี้ = ปุ่มไม่ได้ตายแล้วบอกว่า "ยังไม่มีชุดนี้" เฉย ๆ อีกต่อไป
  //
  // การบอกว่ากดไม่ได้ไม่ได้ช่วยอะไรเลย เพราะคนที่เปิดหน้านี้เห็นชุดขาวดำอยู่แล้ว
  // รู้อยู่แล้วว่ายังไม่มี สิ่งที่เขาต้องการคือ "แล้วจะได้มายังไง" ปุ่มจึงกลายเป็น
  // ทางลัดไปตู้กาช่าแทน (ดู odWear ข้างล่าง) — จุดที่ตอบคำถามนั้นได้จริง
  const wear = document.getElementById('odWear');
  wear.disabled = on;
  // มาจากรายการในตู้กาช่า = อยู่ข้างตู้อยู่แล้ว ปุ่มจึงชวนสั้น ๆ ว่า "ไปสุ่มกัน!"
  const fromGacha = odFrom === gListPanel || odFrom === gachaPanel;
  wear.textContent = !got ? (fromGacha ? 'ไปสุ่มกัน!' : 'ไปสุ่มกาช่ากัน!') : on ? 'กำลังใส่อยู่' : 'ใส่ชุดนี้';
  wear.classList.toggle('ghost', on);

  setMsg(document.getElementById('odMsg'),
    got ? '' : 'ชุดนี้ลุ้นได้ที่ตู้กาช่า');
}

// ── หน้าสกินชุดระดับ S / A (แบบผู้ใช้ 5 ธ.ค. 2026) — การ์ดซ้ายล่าง: ป้ายชื่อ + การ์ดชุด + ตรา S/A · กาง = เอฟเฟกต์/โทนสี/ปุ่มประจำสกิน ──
// พับ/กางจำไว้ในเครื่อง (ผู้ใช้กดพับไว้ = เปิดชุดอื่นก็พับ) · ปุ่มกระโดด/หมอบเป็นไอคอนร่าง (src/skin-show.js) รอของจริง
const OD_SKIN_KEY = 'od-skin-open';
function setSkinOpen(on) {
  const card = document.getElementById('odSkin'), tog = document.getElementById('odSkinTog');
  card.classList.toggle('open', on);
  tog.setAttribute('aria-expanded', on ? 'true' : 'false');
  tog.setAttribute('aria-label', on ? 'พับรายละเอียดชุด' : 'ดูรายละเอียดชุด');
}
function paintSkinV2(o) {
  const sh = SKIN_SHOW[o.id] || SKIN_SHOW_DEFAULT;
  document.getElementById('odSkinName').textContent = o.name;
  paintOutfitArt(document.getElementById('odSkinArt'), getSkin(), o);
  const tier = document.getElementById('odSkinTier');
  const sign = import.meta.env.BASE_URL + TIER_ART[o.rarity].sign;   // ป้าย S / A
  if (tier.getAttribute('src') !== sign) tier.src = sign;
  tier.alt = 'ระดับ ' + (o.rarity === 'high' ? 'S' : 'A');
  document.getElementById('odSkinFx').textContent = sh.fx;
  document.getElementById('odSkinTone').textContent = sh.tone;
  document.getElementById('odSkinDots').innerHTML = sh.colors.map((c) => `<i style="--c:${c}"></i>`).join('');
  // ปุ่มกระโดด/หมอบประจำสกินมีเฉพาะระดับ S (ระดับ A ไม่มี — ผู้ใช้ 5 ธ.ค.)
  const keys = o.rarity === 'high' ? (sh.keys || SKIN_SHOW_DEFAULT.keys) : [];
  document.getElementById('odSkinKeysHd').hidden = !keys.length;
  document.getElementById('odSkinKeys').hidden = !keys.length;
  document.getElementById('odSkinKeysHd').textContent = sh.keysHd || SKIN_SHOW_DEFAULT.keysHd;
  document.getElementById('odSkinKeys').innerHTML = keys.map((k, i) =>
    `<span class="osk-key">${skinKeyIcon(k)}<small>${SKIN_KEY_LABEL[i]}</small></span>`).join('');
  setSkinOpen(loadPref(OD_SKIN_KEY, true) !== false);
  requestAnimationFrame(fitSkinInfo);
}
// กรอบกางกว้างพอดีเนื้อหาของชุดนั้น (ผู้ใช้ 5 ธ.ค.: ข้อความสั้นไม่ต้องเหลือที่ว่างขวา) — วัดบรรทัดที่ยาวสุด (p กว้างตามเนื้อหา · style.css)
function fitSkinInfo() {
  const card = document.getElementById('odSkin');
  if (card.hidden) return;
  let w = 0;
  for (const p of document.getElementById('odSkinInfo').children) if (!p.hidden) w = Math.max(w, p.offsetWidth);
  if (w) card.style.setProperty('--osk-w', Math.ceil(w + 2) + 'px');
}
addEventListener('resize', () => requestAnimationFrame(fitSkinInfo));
document.fonts?.ready.then(() => fitSkinInfo());
document.getElementById('odSkinTog').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  const on = !document.getElementById('odSkin').classList.contains('open');
  setSkinOpen(on);
  savePref(OD_SKIN_KEY, on);
});

/** หน้ารายละเอียดชุดระดับ S หยุดเพลงหน้าแรกไว้ (ท่าเปิดตัวมีเพลงประกอบของตัวเอง — ผู้ใช้ 24 ต.ค.) */
let odMusicOff = false;
const OD_SFX_BOOST = 1.9;
function openOutfitDetail(id, from = outfitPanel, list = null) {
  odCat = null;
  odCurrent = id;
  odFrom = from;
  odList = list;
  paintOdNav();
  setOdMax(false);
  paintOutfitDetail();
  odEnterAnim();   // มีผลเฉพาะหน้าแบบใหม่ (.od-v2 = ชุดระดับ S)
  swapPanel(from, odPanel);
  // + ขยายเสียงคลิป (เอฟเฟกต์ + เพลงประกอบ) — ในเกมจริงเบากว่าหน้าทดสอบ (ผู้ใช้ 25 ต.ค.)
  if (outfitById(id)?.rarity === 'high' && !odMusicOff) { holdMusic('od'); odMusicOff = true; setSfxBoost(OD_SFX_BOOST); }
  odStart();
  if (!odRAF) odRAF = requestAnimationFrame(odFrame);
}

function closeOutfitDetail() {
  stopOdCat();
  odCat = null;
  odList = null;
  // กลับไปแผงที่เปิดมา — รายการในตู้ต้องวาดใหม่ (อาจเพิ่งใส่ชุดไป การ์ดที่ "ใส่อยู่" เปลี่ยน)
  if (odFrom === gListPanel) {
    odFrom = null;
    buildGList();
    swapPanel(odPanel, gListPanel);
    return;
  }
  if (odFrom === gachaPanel) {
    odFrom = null;
    swapPanel(odPanel, gachaPanel);
    refreshGacha();
    return;
  }
  odFrom = null;
  swapPanel(odPanel, stashPanel);
  refreshStash();
}

document.getElementById('odBack').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  closeOutfitDetail();
});

document.getElementById('odWear').addEventListener('click', () => {
  if (odCat) { catDetailAct(); return; }
  const o = outfitById(odCurrent);
  if (!o) return;
  unlockAudio();

  // ยังไม่มีชุดนี้: พาไปตู้กาช่าช่องสุ่มสกินเลย ไม่ใช่กดแล้วเงียบ
  // ปิดหน้ารายละเอียดเองแทนการเรียก closeOutfitDetail() เพราะอันนั้นพากลับไป
  // หน้ารายการชุด ซึ่งจะโผล่ค้างอยู่ใต้หน้าตู้กาช่าที่กำลังจะเปิด
  if (!isOwned(o.id)) {
    sfx.fish();
    stopOdCat();
    // มาจากรายการในตู้ = ตู้เปิดค้างอยู่ใต้รายการแล้ว กลับไปหน้าตู้ตรง ๆ (ส่องชุดนี้อยู่)
    if (odFrom === gListPanel || odFrom === gachaPanel) {
      odFrom = null;
      swapPanel(odPanel, gachaPanel);
      refreshGacha();
      return;
    }
    odFrom = null;
    odPanel.classList.add('hidden');
    showGacha(true, 'skin');
    return;
  }

  setOutfit(o.id);
  sfx.potion();
  paintOutfitDetail();
  refreshHome();
});

// ── หน้ารายละเอียดน้องแมว (ผู้ใช้ 6 พ.ย. 2026: "กดน้องแมวแล้วเข้าไปดูตัวน้องเต็ม ๆ เหมือนหน้าชุดขนล้วน") ──
// ใช้แผงเดียวกับรายละเอียดชุด (odPanel) — เวทีห้องลาเวนเดอร์ น้องตัวนั้นยืนหายใจไม่ใส่ชุด (ลูกแมวตัวเล็กตามวัย)
// กล่องซ้ายล่าง = สายพันธุ์ + เพศ/สถานะทีละบรรทัด · ขวาล่าง = เรื่องราว (น้องจากกล่อง) + เลือกลงวิ่ง / ไปบ้านน้อง
function openCatDetail(id, list = null) {
  closeTraitPop();   // ป๊อปอัปพรของน้องตัวก่อนไม่ค้าง
  closeCatTale();
  odCat = id;
  odCurrent = 'none';
  odFrom = stashPanel;
  odList = list;
  paintOdNav();
  setOdMax(false);
  paintCatDetail();
  odEnterAnim();
  swapPanel(stashPanel, odPanel);
  odStart();
  if (!odRAF) odRAF = requestAnimationFrame(odFrame);
}

// ข้อมูลพร/ป๊อปอัปพร/หน้า "พรติดตัวของฉัน" ย้ายไป src/bless-page.js (5 ธ.ค. 2026) — ใช้ร่วมกับห้องน้องเหมียว (bless.html เปิดซ้อนในเมือง)
function myTraitCode() { return pfMyCode || (import.meta.env.DEV ? loadPref('trait-demo-code', '') : ''); }   // หน้าทดสอบในเครื่อง: ตั้งไอดีจำลองได้
function catTraitOf(cat) { return traitOf(cat, myTraitCode()); }
/** แถวรายละเอียดพรติดตัว (หน้าเรื่องราว ส่วน "พรและการเลี้ยง") */
function catTraitRows(t) {
  return [
    ['แรงค์การเลี้ยง', t.rank + '  (ระดับ ' + RANKS.join(' · ') + ')'],
    ['พรติดตัว', t.name],
    ['ผล', t.effect + ' (ทำงานเองตลอดรอบวิ่ง)'],
    ['ช่วงค่าของพรนี้', t.range],
    ['ได้มาจาก', t.from],
    ['ผู้เลี้ยง', 'ไอดี ' + t.player],
  ];
}
/**
 * หน้ารายละเอียดน้อง: บรรทัดสรุปพรติดตัว (ผู้ใช้ 30 พ.ย. 2026 เลือกแบบ "สรุปที่นี่ · รายละเอียดในหน้าเรื่องราว")
 *   ป้ายแรงค์ + ชื่อพลัง + ผล · แตะ = เปิดหน้าเรื่องราว (ส่วนพรและการเลี้ยงอยู่บนสุด)
 */
function paintCatTrait(x) {
  const box = document.getElementById('odTrait');
  const t = catTraitOf(x?.cat);
  box.hidden = !t;
  box.innerHTML = '';
  if (!t) return;
  box.innerHTML = '<i class="od-trait-rank"></i><b></b><span></span><em aria-hidden="true">›</em>';
  box.querySelector('i').textContent = t.rank;
  box.querySelector('b').textContent = t.name;
  box.querySelector('span').textContent = t.effect;
  box.setAttribute('aria-label', 'พรติดตัว ' + t.name + ' แรงค์ ' + t.rank + ' ' + t.effect + ' — ดูรายละเอียด');
}
/**
 * หน้าน้องแบบใหม่ (แบบของผู้ใช้ 1 ธ.ค. 2026) — ตอนนี้เปิดเฉพาะน้องที่มีพรติดตัว (ร่าง TRAIT_MOCK) น้องอื่นใช้หน้าเดิม
 *   หัวเรื่อง = สายพันธุ์ + สัญลักษณ์เพศ · การ์ดซ้ายล่าง = เหรียญแรงค์ + ป้ายชื่อ + คำบรรยาย + ดินสอแก้ชื่อ
 *   ขวาบน = กล่องพรติดตัว (ดูเพิ่มเติม = หน้าเรื่องราว) · ปุ่มหลัก "เลือกน้อง"
 */
const SEX_ICON = {
  m: '<svg class="od-sex m" viewBox="0 0 24 24" role="img" aria-label="ตัวผู้"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="14.5" r="6"/><path d="M14 10l6-6M14.6 4H20v5.4"/></g></svg>',
  f: '<svg class="od-sex f" viewBox="0 0 24 24" role="img" aria-label="ตัวเมีย"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.6" r="6"/><path d="M12 14.6v7.4M8.4 18.6h7.2"/></g></svg>',
};
/** คำบรรยายน้องในการ์ด — จากเรื่องจริงของน้อง (ที่พบ/ผู้ส่ง + วันที่) */
function catBlurb(c) {
  const date = new Date(c.foundAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  const met = c.from ? 'ได้รับน้องมาจาก ' + c.from + ' เมื่อ ' + date
    : 'พบน้องในกล่องระหว่าง\u2060วิ่ง\u2060ผ่าน' + (c.where?.stageName || 'ริมทาง') + ' เมื่อ ' + date;
  return met + ' โต\u2060เต็ม\u2060วัย\u2060แล้ว พร้อม\u2060ลง\u2060วิ่ง\u2060ไป\u2060ด้วย\u2060กัน';   // \u2060 = ห้ามตัดกลางคำ (ตัดคำไทยของเบราว์เซอร์แยก โต|เต็มวัย)
}
/** หน้าดูลูกแมว (.od-kit): ข้อมูลบนหน้ากระดาษสมุด + ฟองความคิด — ตัวเลขทุกตัวจาก cats.js ชุดเดียวกับในบ้าน */
const KIT_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.6C5.6 16.4 2.6 12.6 3.4 8.8 4.2 5.2 8.6 4 12 7.6 15.4 4 19.8 5.2 20.6 8.8 21.4 12.6 18.4 16.4 12 20.6Z"/></svg>';
function paintKitV2(c) {
  const book = document.getElementById('odKitBook');
  if (!book.firstChild) book.innerHTML = albumBookSvg({ pal: 'mint', face: 'sleep' });
  document.getElementById('odKitName').textContent = nameOf(c);
  const br = document.getElementById('odKitBreed');
  br.textContent = tr(skinById(c.breed)?.name || 'น้องแมว');   // ชื่อสายพันธุ์ชุดเดียวกับการ์ดวันนี้ในบ้าน (today-card.js)
  br.insertAdjacentHTML('beforeend', SEX_ICON[c.sex === 'f' ? 'f' : 'm']);
  const d = daysToGrow(c);
  document.getElementById('odKitGrow').textContent = d > 0 ? `เหลืออีก ${d} วันจะโตและพร้อมออกลุยนะ` : 'โตเต็มวัยแล้ว พร้อมออกลุยนะ';
  const h = heartsOf(c);
  const hearts = document.getElementById('odKitHearts');
  hearts.innerHTML = Array.from({ length: 5 }, (_, i) => `<i class="${i < h ? 'on' : ''}">${KIT_HEART}</i>`).join('');
  hearts.setAttribute('aria-label', `ความผูกพัน ${h} จาก 5`);
  const mood = moodOfStars(c);
  document.getElementById('odThink').dataset.mood = mood.cls;
  document.getElementById('odMood').textContent = mood.txt;
  odPanel.style.setProperty('--odk', sizeOf(levelOf(c)));   // ฟองอยู่เหนือหัวน้องตามขนาดตัว (style.css .od-think)
  document.getElementById('odMore').hidden = true;   // แบบนี้มีปุ่มเดียว "ไปบ้านน้อง"
}
/** เล่นแอนิเมชันเข้า (กรอบ/ตัวหนังสือเด้งขึ้นทีละชิ้น — ผู้ใช้ 1 ธ.ค.) · CSS #odPanel.od-v2.od-enter */
let odEnterT = 0;
function odEnterAnim() {
  odPanel.classList.remove('od-enter');
  void odPanel.offsetWidth;   // เริ่มท่าใหม่ทุกครั้ง
  odPanel.classList.add('od-enter');
  clearTimeout(odEnterT);
  odEnterT = setTimeout(() => odPanel.classList.remove('od-enter'), 1600);
}
function paintCatV2(x) {
  const t = catTraitOf(x?.cat);
  // น้องส้มตัวหลัก (แบบผู้ใช้ 5 ธ.ค. 2026): หน้าแบบใหม่แต่ไม่มีแรงค์/พรติดตัว — กรอบม่วงซ้ายล่าง = ชื่อ + คำบรรยาย + ปากกา (style.css .od-main)
  const main = x?.kind === 'main';
  // ลูกแมวที่ยังเลี้ยงอยู่ (แบบผู้ใช้ 5 ธ.ค. 2026): ฟองความคิดเหนือหัว + สมุดฟ้ามิ้นต์ซ้ายล่าง (โชว์เฉย ๆ) + ปุ่มวุ้น "ไปบ้านน้อง" (style.css .od-kit)
  const kit = x?.kind === 'raising' && !!x.cat;
  const v2 = !!t || main || kit;
  odPanel.classList.toggle('od-v2', v2);
  odPanel.classList.toggle('od-main', main);
  odPanel.classList.toggle('od-kit', kit);
  document.getElementById('odWear').classList.toggle('jelly', v2);   // เด้งดึ๋งแบบปุ่มลุยหน้าแรก (ผู้ใช้ 1 ธ.ค.)
  document.getElementById('odCard').hidden = !v2 || kit;
  document.getElementById('odBless').hidden = !t;
  document.getElementById('odKit').hidden = !kit;
  document.getElementById('odThink').hidden = !kit;
  document.getElementById('odSkin').hidden = true;
  odPanel.classList.remove('od-skin');
  if (!v2) return;
  if (kit) { paintKitV2(x.cat); return; }
  const title = document.getElementById('odName');
  if (main) {
    title.textContent = tr('แมวส้ม');
    title.insertAdjacentHTML('beforeend', SEX_ICON.m);
    document.getElementById('odMedal').hidden = true;
    document.getElementById('odCardName').textContent = tr(x.skin.name);
    document.getElementById('odDesc').textContent = 'น้อง' + x.skin.name + 'ตัวหลัก เป็นทั้งพี่เลี้ยงน้อง⁠ๆ และเพื่อนตัวแรกของเธอในเกมนี้ รักนะจุ๊บ';
    const wear = document.getElementById('odWear');
    if (!wear.disabled) wear.textContent = 'เลือกน้อง';
    return;
  }
  const c = x.cat;
  title.textContent = x.skin.breedName;
  title.insertAdjacentHTML('beforeend', SEX_ICON[c.sex === 'f' ? 'f' : 'm']);
  // ตราแรงค์ย้ายไปแปะมุมขวาบนการ์ดพร (ผู้ใช้ 6 ธ.ค. — เดิมลอยขวาใต้ชื่อ) · ตราลอยเดิมซ่อนไว้
  const medal = RANK_BADGE[t.rank];
  document.getElementById('odMedal').hidden = true;
  const badge = document.getElementById('odBlessBadge');
  badge.hidden = !medal;
  if (medal) badge.firstElementChild.src = medal;
  document.getElementById('odCardName').textContent = nameOf(c);
  document.getElementById('odDesc').textContent = catBlurb(c);
  document.getElementById('odBlessName').textContent = t.name;
  document.querySelector('#odBless .od-bless-art img').src = traitImg(t.name);   // รูปการ์ดของพรนี้ (ผู้ใช้ 5 ธ.ค. 2026)
  document.querySelector('#odBless .od-bless-art').classList.toggle('bs-gold', !!traitByName(t.name)?.rare);   // พรหายากกรอบทอง = แสงทอง (ผู้ใช้ 6 ธ.ค.)
  // ตัวอักษรแรงค์เป็นสีของแรงค์นั้น (S = ทอง ฯลฯ — style.css .od-rk[data-rank])
  const rankEl = document.getElementById('odBlessRank'), rk = document.createElement('b');
  rk.className = 'od-rk';
  rk.dataset.rank = t.rank;
  rk.textContent = t.rank;
  rankEl.replaceChildren('ระดับแรงค์การเลี้ยงดู : ', rk);
  document.getElementById('odBlessFx').textContent = 'พรติดตัว : ' + t.effect;
  const wear = document.getElementById('odWear');
  if (!wear.disabled) wear.textContent = 'เลือกน้อง';
}
// ไอคอนวุ้นของหน้าแบบใหม่ (ปิดตา · ปากกา) — SVG จาก render/lobby-icons.js ชุดเดียวกับปุ่มหน้าแรก
for (const im of document.querySelectorAll('img[data-jicon]')) im.src = lobbyIconImage(im.dataset.jicon).src;   // หน้าน้อง + ดาวพรติดตัวในคลังน้อง
// ── ป๊อปอัป "พรติดตัวที่ได้รับจากการเลี้ยงดู" (ปุ่มดูเพิ่มเติม · แบบผู้ใช้ 1 ธ.ค. 2026) ── รายละเอียดเต็มอยู่หน้าเรื่องราว (ปุ่มเรื่องราว)
const tpPop = document.getElementById('tpPop');
/**
 * ป๊อปอัปพรติดตัว — opts.host = กล่องที่จะให้ป๊อปอัปไปอยู่ (ค่าตั้งต้น = หน้าน้อง) · opts.title = หัวข้อ
 *   หน้า "พรติดตัวของฉัน" เปิดทับหน้าตัวเอง หัวข้อ "พรติดตัวที่ได้รับจากน้อง “ชื่อ”" (ผู้ใช้ 2 ธ.ค. 2026)
 */
const TP_HOME = document.querySelector('#odPanel .od-pop');
function openTraitPop(t, opts = {}) { openTraitPopAt(t, { host: TP_HOME, ...opts }); }
document.getElementById('odBlessMore').addEventListener('click', () => {
  const x = odCat ? catEntryById(odCat) : null;
  const t = catTraitOf(x?.cat);
  if (!t) return;
  unlockAudio();
  sfx.fish();
  openTraitPop(t);
});
document.getElementById('tpClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeTraitPop(); });
tpPop.addEventListener('click', (e) => { if (e.target === tpPop) closeTraitPop(); });   // แตะพื้นมืดนอกกล่อง = ปิด
addEventListener('keydown', (e) => { if (e.code === 'Escape' && !tpPop.hidden) { e.stopPropagation(); closeTraitPop(); } }, true);
// ดินสอ = แก้ชื่อน้อง — หน้าตั้งชื่อเดิมของห้องเลี้ยง (ขึ้นทับหน้านี้) บันทึกแล้ววาดหน้านี้ + คลังน้องใหม่
document.getElementById('odPen').addEventListener('click', () => {
  const x = odCat ? catEntryById(odCat) : null;
  if (x?.kind === 'main') {   // น้องส้มตัวหลักยังไม่มีระบบเปลี่ยนชื่อ — บอกไว้ก่อน (แบบเดียวกับปุ่มแต่งหน้า)
    unlockAudio();
    sfx.fish();
    setMsg(document.getElementById('odMsg'), 'เปลี่ยนชื่อน้องส้มตัวหลัก รออัปเดตเร็ว ๆ นี้นะ');
    return;
  }
  if (!x?.cat) return;
  unlockAudio();
  sfx.fish();
  catRoomUI.openFound(x.cat.id, 'rename', { after: () => { paintCatDetail(); refreshStash(); } });
});
// หน้าลูกแมว: ปากกาในหน้ากระดาษ = เปลี่ยนชื่อน้อง (ผู้ใช้ 5 ธ.ค.) — ทางเดียวกับปากกาหน้าน้องโต
document.getElementById('odKitPen').addEventListener('click', () => document.getElementById('odPen').click());
document.getElementById('odTrait').addEventListener('click', () => {
  const x = odCat ? catEntryById(odCat) : null;
  if (!x?.cat) return;
  unlockAudio();
  sfx.fish();
  openCatStory(x.cat.id);
});

function paintCatDetail() {
  const x = catEntryById(odCat);
  if (!x) return;
  const locked = x.kind === 'locked';
  const on = x.id === getSkin().id;
  odPanel.classList.add('cat-mode');
  odPanel.classList.toggle('locked', locked);

  document.getElementById('odName').textContent = locked ? '???' : (x.cat ? nameOf(x.cat) : x.skin.name);
  document.getElementById('odTag').textContent = locked ? 'ยังไม่เคยพบ' : catEntryTag(x);

  // คำบอกเดียวกับใต้ช่องพรีวิวเดิม — น้องจากกล่องแตกเป็นบรรทัดละเรื่อง (เพศ · สายพันธุ์ · สถานะ) อ่านง่ายกว่าบรรทัดยาว
  const hint = tr(catEntryHint(x));
  const perks = document.getElementById('odPerks');
  const sub = document.getElementById('odSub');
  perks.innerHTML = '';
  sub.textContent = '';
  if (x.cat) {
    for (const part of hint.split(' · ')) {
      if (part === tr(catEntryTag(x))) continue;   // สายพันธุ์อยู่บนป้ายแล้ว ไม่พูดซ้ำ
      const li = document.createElement('li');
      const icon = document.createElement('img');
      icon.src = import.meta.env.BASE_URL + TIER_ART.normal.cat;
      icon.alt = '';
      li.appendChild(icon);
      const span = document.createElement('span');
      setSexText(span, part);
      li.appendChild(span);
      perks.appendChild(li);
    }
  } else setSexText(sub, hint);

  const wear = document.getElementById('odWear');
  wear.classList.remove('ghost');
  if (x.kind === 'raising') {
    wear.textContent = 'ไปบ้านน้อง';
    wear.disabled = false;
  } else if (locked) {
    wear.textContent = 'ยังไม่เคยพบ';
    wear.disabled = true;
  } else {
    wear.textContent = on ? 'กำลังใช้อยู่' : 'เลือกลงวิ่ง';
    wear.disabled = on;
    wear.classList.toggle('ghost', on);
  }
  document.getElementById('odMore').hidden = !x.cat;
  paintCatTrait(locked ? null : x);
  paintCatV2(locked ? null : x);
  // แต่งหน้า: เฉพาะแมวที่มีชุดหน้าของนักวาดแล้ว (น้องส้มตัวหลัก · น้องไข่มุก) และเป็นของเราแล้ว
  // หน้าแบบใหม่ (.od-v2) โชว์ปุ่มเสมอ (ผู้ใช้ 1 ธ.ค.) — น้องที่ยังไม่มีชุดหน้า กดแล้วบอกว่ารออัปเดต (ดู odFace ข้างล่าง)
  document.getElementById('odFace').hidden = locked || x.kind === 'raising' || (!canEditFace(x.id, x.skin) && !odPanel.classList.contains('od-v2'));
  setMsg(document.getElementById('odMsg'), '');
}

document.getElementById('odFace').addEventListener('click', () => {
  const x = odCat ? catEntryById(odCat) : null;
  if (!x) return;
  if (!canEditFace(x.id, x.skin)) {   // หน้าแบบใหม่: ปุ่มมีแล้วแต่หน้าแต่งหน้าของน้องตัวนี้ยังไม่มา
    unlockAudio();
    sfx.fish();
    setMsg(document.getElementById('odMsg'), 'แต่งหน้าน้องตัวนี้ รออัปเดตเร็ว ๆ นี้นะ');
    return;
  }
  unlockAudio();
  sfx.fish();
  openFaceEditor(document.querySelector('#odPanel .od-pop'), x.id, x.skin, {
    sfx: () => sfx.fish(),
    onChange: () => { odDraw(); refreshHome(); },   // ตัวบนเวที + น้องหน้าแรกได้หน้าใหม่ทันที
  });
});

/** ปุ่มหลักของหน้าน้องแมว: เลือกลงวิ่ง / ลูกแมวที่ยังเลี้ยงอยู่ = ทางลัดไปหาน้องที่บ้าน */
function catDetailAct() {
  const x = catEntryById(odCat);
  if (!x || x.kind === 'locked') return;
  unlockAudio();
  if (x.kind === 'raising') {
    sfx.fish();
    stopOdCat();
    odCat = null;
    odFrom = null;
    odPanel.classList.add('hidden');
    openCatRoom(x.cat.id);
    return;
  }
  setSkin(x.id);
  sfx.potion();
  refreshHome();
  paintCatDetail();
}

// เรื่องราวน้อง — สมุด "เรื่องราวที่ใช้ร่วมกับน้อง" เปิดทับหน้านี้ (ปิดแล้วกลับมาเจอน้องตัวเดิม · ผู้ใช้ 1 ธ.ค. 2026)
document.getElementById('odMore').addEventListener('click', () => {
  const x = odCat ? catEntryById(odCat) : null;
  if (!x?.cat) return;
  unlockAudio();
  sfx.fish();
  openCatTale(x.cat);
});

/**
 * เรื่องราวที่ใช้ร่วมกับน้อง (แบบผู้ใช้ 1 ธ.ค. 2026) — เนื้อเรื่องสองแบบ
 *   น้องที่ถูกส่งต่อมา (cat.from) = ข้อความตามแบบผู้ใช้ · น้องที่เราช่วยเองแล้วเลี้ยงจนโต = อุ่นกว่านิดหนึ่ง
 *   บอสที่จับน้องไป: โหมดบอสจริงจะจดไว้ที่ตัวน้อง (cat.where.boss) — ตอนนี้ยังไม่มี ใช้บอสสัปดาห์นี้แทน
 *   รูป: กรอบรอภาพ (ผู้ใช้ยังไม่ส่งภาพ)
 */
const ctPop = document.getElementById('ctPop');
// รูปในสมุดตามสายพันธุ์ (ภาพจากผู้ใช้ 1 ธ.ค. · public/ui/tale-*.webp) — ยังไม่มีรูป = กรอบ "รูปภาพรอใส่"
const TALE_PIC = { siamese: '/ui/tale-siamese.webp' };
const thDateShort = (ms) => {
  const d = new Date(ms), p = (n) => String(n).padStart(2, '0');
  return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + p((d.getFullYear() + 543) % 100);
};
function catTaleParts(c) {
  const name = '“' + nameOf(c) + '”';
  const boss = c.where?.boss || currentWeek().boss;
  if (c.from) {
    return [['น้อง '], [name, 'ct-name'], [' ได้ถูก '], [boss, 'ct-boss'], [' จับตัวไปเนิ่นนาน จนกระทั่งมีเธอที่ได้ผ่านเข้ามาเยียวยาหัวใจน้อย ๆ ดวงนี้ มอบความรักและเล่นกับน้อง ถ้าจะให้เปรียบเทียบก็คงเหมือนได้รับโลกใบใหม่ที่ดีมากจริง ๆ']];
  }
  return [['น้อง '], [name, 'ct-name'], [' เคยถูก '], [boss, 'ct-boss'], [' จับตัวไป จนกระทั่งเธอวิ่งฝ่าเข้าไปช่วยน้องออกมาด้วยตัวเอง ตั้งแต่วันนั้นเธอคอยป้อน\u2060ข้าว ลูบ\u2060หัว และเล่นกับน้องทุกวันจนน้องโตขึ้นมา ทุกความอบอุ่นที่ได้รับ น้องจำไว้ไม่เคยลืม สำหรับน้องแล้ว เธอคือบ้านและครอบครัวที่น้องรักที่สุดเลย']];
}
function openCatTale(c) {
  const $t = (id) => document.getElementById(id);
  const pic = TALE_PIC[c.breed], img = $t('ctPicImg');
  img.hidden = !pic;
  if (pic) img.src = pic;
  $t('ctPic').classList.toggle('has-pic', !!pic);
  $t('ctDate').textContent = 'วันแรกที่พบน้อง : ' + thDateShort(c.foundAt);
  const story = $t('ctStory');
  story.textContent = '';
  for (const [text, cls] of catTaleParts(c)) {
    if (!cls) { story.append(text); continue; }
    const sp = document.createElement('span');
    sp.className = cls;
    sp.textContent = text;
    story.append(sp);
  }
  const days = Math.max(1, Math.floor((Date.now() - (c.foundAt || Date.now())) / 864e5) + 1);
  $t('ctDays').textContent = 'อยู่ด้วยกันกับน้องมา ' + days + ' วัน';
  ctPop.hidden = false;
  ctPop.classList.remove('ct-in'); void ctPop.offsetWidth; ctPop.classList.add('ct-in');
}
function closeCatTale() { ctPop.hidden = true; closeTaleFull(); }
/** แตะสมุด → หน้าอ่านเต็มจอ (ผู้ใช้ 1 ธ.ค. 2026) — ใช้เนื้อหาชุดเดียวกับหน้าสมุด (คัดลอกตอนเปิด) */
const ctFull = document.getElementById('ctFull');
function openTaleFull() {
  const $t = (id) => document.getElementById(id);
  const src = $t('ctPicImg'), img = $t('ctfPicImg');
  img.hidden = src.hidden;
  if (!src.hidden) img.src = src.src;
  $t('ctfPic').classList.toggle('has-pic', !src.hidden);
  $t('ctfDate').textContent = $t('ctDate').textContent;
  $t('ctfStory').replaceChildren(...[...$t('ctStory').childNodes].map((n) => n.cloneNode(true)));
  $t('ctfDays').textContent = $t('ctDays').textContent;
  ctFull.hidden = false;
  ctFull.classList.remove('ctf-in'); void ctFull.offsetWidth; ctFull.classList.add('ctf-in');
}
function closeTaleFull() { ctFull.hidden = true; }
document.querySelector('#ctPop .ct-paper').addEventListener('click', () => { unlockAudio(); sfx.fish(); openTaleFull(); });
document.getElementById('ctfClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeTaleFull(); });
document.getElementById('ctClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeCatTale(); });
ctPop.addEventListener('click', (e) => { if (e.target === ctPop) closeCatTale(); });   // แตะพื้นนอกสมุด = ปิด
addEventListener('keydown', (e) => {
  if (e.code !== 'Escape' || ctPop.hidden) return;
  e.stopPropagation();
  if (!ctFull.hidden) closeTaleFull();   // หน้าเต็มจอ → กลับหน้าสมุดก่อน
  else closeCatTale();
}, true);

// ── ลูกศรเลื่อนดูตัวก่อน/ถัดไป (ผู้ใช้ 7 พ.ย. 2026: "ไม่ต้องกดย้อนกลับเพื่อเปลี่ยนสกินดูข้างใน" — คลังชุด + คลังน้องแมว) ──
// เลื่อนในรายการตามลำดับที่เห็นในกริดตอนเปิดมา (odList) วนรอบหัว-ท้าย · ปุ่มลูกศร / ปุ่มลูกศรบนคีย์บอร์ด / ปัดบนเวที
let odSwipeAt = -1e9;
function paintOdNav() {
  const on = Boolean(odList && odList.length > 1);
  document.getElementById('odPrev').hidden = !on;
  document.getElementById('odNext').hidden = !on;
}
function odNav(dir) {
  if (!odList || odList.length < 2) return;
  const cur = odCat || odCurrent;
  const i = odList.indexOf(cur);
  const id = odList[((i < 0 ? 0 : i) + dir + odList.length) % odList.length];
  unlockAudio();
  sfx.fish();
  fadeSfx(0.25);   // เสียงท่าเปิดตัวของตัวก่อนหน้าที่ยังค้าง
  if (odCat) {
    closeFaceEditor(true);   // เลื่อนไปตัวอื่น: ปิดตัวแต่งหน้าของตัวเดิม
    odCat = id;
    stashSel.skin = id;
    markSeen('skin', id);
    paintCatDetail();
    odEnterAnim();
  } else {
    odCurrent = id;
    if (odFrom === stashPanel) { stashSel.outfit = id; markSeen('outfit', id); }
    if (odFrom === gListPanel) setHeroId(id);
    paintOutfitDetail();
    odEnterAnim();
    // ชุดระดับ S หยุดเพลงหน้าแรก (ท่าเปิดตัวมีเพลงของตัวเอง) · เลื่อนไปชุดธรรมดา = เปิดเพลงคืน
    const high = outfitById(id)?.rarity === 'high';
    if (high && !odMusicOff) { holdMusic('od'); odMusicOff = true; setSfxBoost(OD_SFX_BOOST); }
    else if (!high && odMusicOff) { odMusicOff = false; releaseMusic('od'); setSfxBoost(1); }
  }
  odStart();
  if (!odRAF) odRAF = requestAnimationFrame(odFrame);
  odStage.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}
document.getElementById('odPrev').addEventListener('click', () => odNav(-1));
document.getElementById('odNext').addEventListener('click', () => odNav(1));
// ปุ่มลูกศรบนคีย์บอร์ด — e.code (แป้นไทยก็ใช้ได้)
document.addEventListener('keydown', (e) => {
  if (odPanel.classList.contains('hidden') || !odList) return;
  if (e.code === 'ArrowLeft') { e.preventDefault(); odNav(-1); }
  else if (e.code === 'ArrowRight') { e.preventDefault(); odNav(1); }
});
// ปัดซ้าย-ขวาบนเวที (มือถือ) — ปัดแล้วไม่นับเป็นแตะข้ามท่าเปิดตัว (odSkip ดู odSwipeAt)
{
  let sx = 0, sy = 0, down = false;
  const start = (e) => { down = true; sx = e.clientX; sy = e.clientY; };
  const end = (e) => {
    if (!down) return;
    down = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!odList || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    odSwipeAt = performance.now();
    odNav(dx < 0 ? 1 : -1);
  };
  for (const el of [odStage, odVideo]) {
    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', () => { down = false; });
  }
}

// ── คลังน้อง: สลับหมวด เลือกของ และช่องพรีวิว ─────────────
//
// สองหมวดใช้กริดกับแถบกรองคนละชุด (ดูเหตุผลใน index.html) ที่นี่จึงทำแค่
// ซ่อน/โชว์ให้ถูกอัน แล้วเรียกตัวสร้างกริดเดิมของหมวดนั้นตามปกติ

let stashTab = 'skin';                         // หมวดที่เปิดอยู่
const stashSel = { skin: null, kitten: null, outfit: null, treasure: null };   // ของที่เลือกไว้ในแต่ละหมวด

// หัวเรื่อง / แถบกรอง / กริด ของแต่ละหมวด — สลับหมวดคือซ่อนทุกอันแล้วโชว์ของหมวดนั้น
const STASH_TABS = {
  skin: { title: 'คลังน้องแมว', tab: 'tabStashSkin', filter: 'skinFilter', grid: 'skinStashGrid' },   // หัวเรื่องหมวด (ราวป้ายแขวน 5 ธ.ค.: ป้าย 'แมวโต' · หัว 'คลังน้องแมว' ตามแบบผู้ใช้)
  kitten: { title: 'คลังลูกแมว', tab: 'tabStashKitten', filter: 'kittenFilter', grid: 'kittenGrid' },
  outfit: { title: 'คลังเสื้อผ้า', tab: 'tabStashOutfit', filter: 'outfitFilter', grid: 'outfitGrid' },
  treasure: { title: 'สมบัติ', tab: 'tabStashTreasure', filter: 'treasureFilter', grid: 'treasureGrid' },
};

// ── พื้นหลังโลกพาสเทลของคลังน้อง (ทั้งสามหมวด) ──
// คลาส .dream ติดไว้ที่การ์ดใน index.html คุมทั้งผ้าใบและหน้าตาการ์ด/ปุ่มใน style.css
// ลูปหยุดเองเมื่อแผงปิด — กลับเข้าหน้านี้จากทางไหนก็ตาม (รวมกลับจากหน้าเรื่องราวน้อง/รายละเอียดชุด)
// ตัวเฝ้าคลาส .hidden ของแผงจะปลุกลูปขึ้นมาใหม่เอง ไม่ต้องไล่ใส่ทุกทางเข้า
const stashDream = makeDreamBg(document.getElementById('stashDream'),
  () => !stashPanel.classList.contains('hidden'));
new MutationObserver(() => stashDream.kick()).observe(stashPanel, { attributes: true, attributeFilter: ['class'] });

function showStash(on, tab = stashTab) {
  stashPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) setStashTab(tab);
}

/**
 * ปุ่มดาว "พรติดตัว" ในคลังน้อง + หน้ารวมการ์ดพร (แบบผู้ใช้ 1 ธ.ค. 2026)
 *   ปุ่มโชว์เมื่อมีน้องที่ได้พรแล้วอย่างน้อยหนึ่งตัว (เลี้ยงจนโต หรือรับต่อมา) — ข้อมูลพรยังเป็นร่าง (TRAIT_MOCK)
 *   แตะการ์ด = ปิดหน้ารวม → หน้ารายละเอียดน้องตัวนั้น + ป๊อปอัปพรของน้อง
 */
const stashBless = document.getElementById('stashBless');
// ── หน้า "พรติดตัวของฉัน" (เต็มจอ · แบบผู้ใช้ 2 ธ.ค. 2026) ──
//   การ์ด = ไอคอนพร + ตราแรงค์มุมขวาบน + ชื่อพร · แตะ = ป๊อปอัปพรเปิดทับหน้านี้ (ไม่เด้งไปหน้าน้อง)
const blessPanel = document.getElementById('blessPanel');
function myTraits() { return traitsOf(myTraitCode()); }
function paintBlessBtn() { stashBless.hidden = false; }   // ผู้ใช้ 5 ธ.ค. 2026: โชว์ตั้งแต่เริ่มเกม (เดิมโชว์เมื่อมีน้องได้พรแล้ว) — ยังไม่มีพร = การ์ดจางทั้งหมด
/** การ์ดในหน้า "พรติดตัวของฉัน" ตามตัวกรอง (ล่าสุด / แรงค์ / หายาก · ดูเฉพาะสิ่งที่มี) — bless-page.js */
function buildBlessGrid() { buildBlessCards(filterState.bless, myTraitCode(), () => { unlockAudio(); sfx.fish(); }); }
setupFilterBar({ key: 'bless', bar: 'blessFilter', box: 'blessOnly', redraw: buildBlessGrid });
function openTraitCollection() {
  buildBlessGrid();
  closeTraitPop();
  swapPanel(stashPanel, blessPanel);
  // แอนิเมชันตอนเปิด (ผู้ใช้ 2 ธ.ค.): แถบหัวลง → ชื่อหน้าป๊อป → การ์ดเด้งทีละใบ + ตราแรงค์ป๊อป · พื้นหลังซูมนุ่มเข้า
  blessPanel.classList.remove('bl-enter'); void blessPanel.offsetWidth; blessPanel.classList.add('bl-enter');
  clearTimeout(openTraitCollection.t);
  openTraitCollection.t = setTimeout(() => blessPanel.classList.remove('bl-enter'), 2400);
}
stashBless.addEventListener('click', () => { unlockAudio(); sfx.fish(); openTraitCollection(); });
// ── ตารางช่วงค่าพร (ปุ่มหนังสือ · ผู้ใช้ 2 ธ.ค. 2026) — สร้างแถวครั้งแรกที่เปิด ──
const rtPop = document.getElementById('rtPop');
function openRankTable() { openRankTableAt(myTraitCode()); }
document.getElementById('blBook').addEventListener('click', () => { unlockAudio(); sfx.fish(); openRankTable(); });
document.getElementById('rtClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeRankTable(); });
rtPop.addEventListener('click', (e) => { if (e.target === rtPop) closeRankTable(); });
addEventListener('keydown', (e) => { if (e.code === 'Escape' && !rtPop.hidden) { e.stopPropagation(); closeRankTable(); } }, true);
document.getElementById('blBack').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  closeTraitPop();
  closeRankTable();
  // เปิดมาจากปุ่มดาวในเมือง = กลับหน้าแรก (ไม่ได้เข้าผ่านคลังน้อง)
  if (blessPanel._home) { blessPanel._home = false; blessPanel.classList.add('hidden'); goHome(); return; }
  swapPanel(blessPanel, stashPanel);
});
// ราวป้ายแขวน (แถบเลือกหมวดคลังน้อง · แบบผู้ใช้ 5 ธ.ค. 2026): ตำแหน่งในแบบวัดจากมุมซ้ายบนของจอ
//   ขอบซ้ายของแถบต่างกันตามจอ (px/vw) → วัดจริงแล้วตั้ง --ox/--oy ให้ชิ้นในราววางตามพิกัดจอ (style.css .sr-*)
// ขอบปลอดภัยซ้ายของจอ (ติ่งกล้อง/รอยบากตอนถือแนวนอน) — env() อ่านตรงจาก JS ไม่ได้ ใช้กล่องวัดซ่อนไว้
let srSafeProbe = null;
function safeLeftPx() {
  if (!srSafeProbe) {
    srSafeProbe = document.createElement('div');
    srSafeProbe.id = 'srSafeProbe';
    srSafeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left, 0px)';
    document.body.appendChild(srSafeProbe);
  }
  return parseFloat(getComputedStyle(srSafeProbe).paddingLeft) || 0;
}
function placeStashRack() {
  const r = document.querySelector('#stashPanel .sr-rack');
  if (!r || !r.offsetParent) return;
  // มือถือแนวนอนที่ติ่งกล้องอยู่ซ้าย (ผู้ใช้ 5 ธ.ค.: ติ่งบังป้ายแมวโต กดยาก) — ราวทั้งชุดเลื่อนพ้นติ่ง แล้วย่อลงให้ยังอยู่ในแถบเดิม
  //   แถบกว้างเท่าเดิม (ตาราง/ฝั่งขวาไม่ขยับ — ผู้ใช้สั่ง) · เสายืดถึงขอบล่างจอเสมอ (style.css --srz)
  r.style.zoom = r.style.width = r.style.flexBasis = r.style.marginLeft = '';
  r.style.removeProperty('--srz');
  const zBase = parseFloat(getComputedStyle(r).zoom) || 1, vh = innerHeight / 100, safe = safeLeftPx();
  // ระยะจากขอบหน้าแบบ layout (offset*) — ไม่ใช้ getBoundingClientRect เพราะตอนเปิดหน้ายังมีแอนิเมชันย่อขยายอยู่
  let x = 0, y = 0;
  for (let e = r; e && e !== stashPanel; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  // มือถือ: ป้ายเล็กลงกว่าแบบ (ผู้ใช้ 5 ธ.ค. "ลดขนาดปุ่มตรงแถบ") — เพดานซูม --srk (style.css) · แถบยังกว้างเท่าเดิม
  let z = Math.min(zBase, parseFloat(getComputedStyle(r).getPropertyValue('--srk')) || zBase);
  const W = (parseFloat(getComputedStyle(r).getPropertyValue('--srw')) || 32.5) * vh * zBase;   // ความกว้างแถบบนจอ (ค่าเดิม)
  if (safe > 0) {
    const R = 28.5 * vh;   // ป้ายขวาสุดของแบบ (ไม้แขวนเสื้อผ้า) วัดจากขอบจอ
    z = Math.max(0.55, Math.min(z, (x + W - 0.012 * innerWidth - safe) / R));
  }
  if (z !== zBase) {
    r.style.zoom = z.toFixed(3);
    r.style.width = r.style.flexBasis = (W / z).toFixed(1) + 'px';
    r.style.marginLeft = (parseFloat(getComputedStyle(r).marginLeft) * zBase / z).toFixed(2) + 'px';   // ระยะดึงซ้ายเดิมของแถบ (ซูมเล็กลง = ดึงน้อยลง ต้องชดเชย)
  }
  r.style.setProperty('--srz', z.toFixed(3));
  r.style.setProperty('--ox', ((safe - x) / vh / z).toFixed(2) + 'dvh');
  r.style.setProperty('--oy', (-y / vh / z).toFixed(2) + 'dvh');
}
addEventListener('resize', () => requestAnimationFrame(placeStashRack));

function setStashTab(tab) {
  stashTab = tab;
  requestAnimationFrame(placeStashRack);

  for (const [key, t] of Object.entries(STASH_TABS)) {
    const on = key === tab;
    document.getElementById(t.tab).classList.toggle('on', on);
    document.getElementById(t.filter).classList.toggle('hidden', !on);
    document.getElementById(t.grid).classList.toggle('hidden', !on);
  }
  document.getElementById('stashTitle').textContent = STASH_TABS[tab].title;
  // หมวดชุด: ไม่มีช่องพรีวิวซ้าย — การ์ดใหญ่เต็มแถว แตะแล้วเข้าหน้ารายละเอียดเลย (style.css .outfit-mode)
  stashPanel.classList.toggle('outfit-mode', tab === 'outfit');
  // หมวดน้องแมวก็เหมือนกันแล้ว (ผู้ใช้ 6 พ.ย. 2026) — แตะการ์ด = หน้ารายละเอียดน้องเต็มตัว (openCatDetail)
  stashPanel.classList.toggle('cat-mode', tab === 'skin' || tab === 'kitten');
  if (tab === 'outfit') syncOutfitCards();   // รูปการ์ดจากหลังบ้าน (ไม่รอ — ได้แล้ววาดการ์ดใหม่เอง)
  stashDream.kick();
  paintStashCount(tab);
  paintBlessBtn();
  setMsg(document.getElementById('outfitMsg'), '');

  refreshStash();
}

/**
 * ป้าย "มีแล้วกี่ชิ้นจากทั้งหมด" ข้างหัวเรื่อง — ท่าเดียวกับหน้าพรสวรรค์
 *
 * ตอบคำถามที่คนเปิดคลังมาถามก่อนเสมอว่า "เก็บไปได้เท่าไหร่แล้ว"
 * ซึ่งเดิมต้องนับการ์ดในกริดเอาเอง และนับไม่ได้เลยถ้ากริดยาวจนต้องเลื่อน
 */
function paintStashCount(tab) {
  // หมวดน้องแมว: ไม่มี "ทั้งหมด" ตายตัว (รับเลี้ยงได้ไม่จำกัด) จึงนับเป็นสายพันธุ์ที่เคยพบ
  // จากสายพันธุ์ทั้งหมด + น้องส้มกับน้องระบายสีที่ทุกคนมี
  const seenBreeds = new Set(allCats().map((c) => c.breed)).size;
  const pin = showPaintCat() ? 2 : 1;   // น้องส้ม (+ น้องระบายสีถ้าไม่ได้ซ่อน)
  // ลูกแมว: นับตัวที่ยังไม่โต (ไม่มี "ทั้งหมด" ตายตัว — ซ่อนส่วน / ทั้งหมด ด้วยคลาส .solo)
  const kitten = tab === 'kitten', kits = kitten ? allCats().filter((c) => c.state !== 'grown').length : 0;
  document.querySelector('#stashPanel .count-pill')?.classList.toggle('solo', kitten);
  const got = kitten ? kits : tab === 'skin' ? pin + seenBreeds
    : tab === 'outfit' ? OUTFITS.filter((o) => isOwned(o.id)).length
    : TREASURES.filter((t) => ownsTreasure(t.id)).length;
  const all = kitten ? kits : tab === 'skin' ? pin + BREEDS.length : tab === 'outfit' ? OUTFITS.length : TREASURES.length;
  document.getElementById('stashGot').textContent = got;
  document.getElementById('stashAll').textContent = all;
}

/** สร้างกริดของหมวดที่เปิดอยู่ใหม่ แล้ววาดช่องพรีวิวให้ตรงกัน */
function refreshStash() {
  // ต้องรู้ว่าเลือกชิ้นไหนอยู่ "ก่อน" สร้างกริด เพราะตัวสร้างการ์ดเป็นคนติดคลาส
  // .sel ให้ใบที่ถูกเลือก ถ้าปล่อยให้ไปตั้งค่าทีหลังในช่องพรีวิว รอบแรกที่เปิดหน้ามา
  // จะไม่มีการ์ดใบไหนถูกไฮไลต์เลย ทั้งที่ช่องซ้ายโชว์ของอยู่
  if (!stashSel[stashTab]) stashSel[stashTab] = stashDefault(stashTab);
  if (stashTab === 'skin') buildSkinStashGrid();
  else if (stashTab === 'kitten') buildKittenGrid();
  else if (stashTab === 'outfit') buildOutfitGrid();
  else buildTreasureGrid();
  paintStashCount(stashTab);
  // ช่องพรีวิวซ้ายเหลือแค่หมวดสมบัติ (น้องแมว/ชุด แตะแล้วเข้าหน้ารายละเอียด) — ไม่วาด/วนลูปน้องที่มองไม่เห็น
  if (stashTab === 'treasure') paintStashShow();
  else document.getElementById('stashHint').classList.add('hidden');
}

/**
 * ของที่ควรถูกเลือกไว้ตอนเปิดหน้ามาครั้งแรก
 *
 * เลือก "ของที่ใส่อยู่ตอนนี้" เป็นค่าเริ่มต้น ไม่ใช่ชิ้นแรกของรายการ
 * เพราะคำถามแรกที่คนเปิดคลังมาถามคือ "ตอนนี้ใส่อะไรอยู่" ไม่ใช่ "มีอะไรบ้าง"
 */
function stashDefault(tab) {
  if (tab === 'skin') return catEntryById(getSkin().id) ? getSkin().id : 'orange';
  if (tab === 'kitten') return null;
  if (tab === 'outfit') return getSkin().outfit.id;
  const eq = getEquipped().filter(Boolean);
  return eq[0] || TREASURES[0].id;
}

function selectStash(tab, id) {
  stashSel[tab] = id;
  // แตะดูแล้ว = ไม่ใช่ของใหม่อีกต่อไป (หมวดในคลังน้องชื่อเดียวกับหมวดใน fresh.js)
  markSeen(tab, id);
  refreshStash();
}

let stashTick = 0;
let stashRAF = 0;

/** วาดเฉพาะตัวแมวในช่องพรีวิว — เรียกทุกเฟรมตอนอยู่หมวดแมวน้อยหรือหมวดชุด */
function paintStashCat() {
  if (stashTab === 'skin') {
    // โชว์ตัวน้องล้วน ๆ ไม่ใส่ชุด — หมวดนี้เลือก "ตัว" ชุดจะบังสีจนเทียบกันไม่ออก
    // น้องที่ยังเด็กวาดเล็กลงตามวัย เท้ายังอยู่ที่เดิม
    const x = catEntryById(stashSel.skin) || catEntries()[0];
    const k = x.kind === 'raising' ? sizeOf(levelOf(x.cat)) : 1;
    paintMini(document.getElementById('stashCat'), 190,
      (c) => drawStashCat(c, 95, 167, 2.85 * k, x.skin, stashTick));
    return;
  }
  const o = outfitById(stashSel.outfit);
  if (!o) return;
  paintMini(document.getElementById('stashCat'), 190,
    (c) => drawCatAuto(c, 95, 167, 2.85, { ...getSkin(), outfit: o }, stashTick));
}

/**
 * ลูปวาดน้องในช่องพรีวิว
 *
 * เช็คเงื่อนไขหยุดที่หัวลูปเอง แทนการไล่เรียก stop ทุกทางออกของหน้า
 * — หน้านี้ออกได้หลายทาง (ปุ่มกลับ / กดเล่น / สลับหมวด / เข้าหน้ารายละเอียด /
 * ทางลัดไปตู้กาช่า) การไล่ปิดทีละทางพลาดง่ายมากเมื่อมีทางออกใหม่เพิ่มทีหลัง
 * แล้วลูปที่ค้างอยู่จะแย่งเฟรมกับตัวเกมโดยไม่มีใครสังเกต
 */
const stashClock = frameClock();
function stashLoop(now) {
  if (stashPanel.classList.contains('hidden') || stashTab !== 'skin') {   // หมวดชุดไม่มีช่องพรีวิวแล้ว
    stashRAF = 0;
    return;
  }
  const dt = stashClock(now);
  if (dt) {
    stashTick += dt;
    paintStashCat();
  }
  stashRAF = requestAnimationFrame(stashLoop);
}

function paintStashShow() {
  const face = stashPanel.querySelector('.stash-face');
  const cat = document.getElementById('stashCat');
  const emo = document.getElementById('stashEmoji');
  const badge = document.getElementById('stashTier');
  const name = document.getElementById('stashName');
  const use = document.getElementById('stashUse');
  const stars = document.getElementById('stashStars');
  const hint = document.getElementById('stashHint');
  // ดาวกับคำบอกมีแค่หมวดสมบัติ — ซ่อนก่อน แล้วสาขาสมบัติค่อยเปิดเอง
  stars.classList.add('hidden');
  hint.classList.add('hidden');

  if (!stashSel[stashTab]) stashSel[stashTab] = stashDefault(stashTab);

  // ปุ่ม "ดูเพิ่มเติม" ของหมวดน้องแมวคือ "เรื่องราว" — มีเฉพาะน้องจากกล่อง (ตั้งค่าในสาขาข้างล่าง)
  document.getElementById('stashMore').hidden = stashTab === 'skin';
  document.getElementById('stashMore').textContent = 'ดูเพิ่มเติม';
  // ปุ่มทองมีแค่ตอนซื้อ ล้างทิ้งก่อนทุกครั้ง ไม่งั้นสลับไปหมวดอื่นแล้วปุ่มยังเป็นสีทองค้าง
  use.classList.remove('buy');
  use.removeAttribute('aria-label');

  if (stashTab === 'skin') {
    const x = catEntryById(stashSel.skin) || catEntries()[0];
    stashSel.skin = x.id;
    const locked = x.kind === 'locked';
    const on = x.id === getSkin().id;

    face.className = 'stash-face normal' + (locked ? ' locked' : '');
    cat.classList.remove('hidden');
    emo.classList.add('hidden');
    badge.replaceChildren();
    badge.classList.add('hidden');
    paintStashCat();
    if (!stashRAF) stashLoop();

    name.textContent = locked ? '???' : (x.cat ? nameOf(x.cat) : x.skin.name);
    hint.classList.remove('hidden');
    setSexText(hint, tr(catEntryHint(x)));   // ♂ ♀ ไม่ตกบรรทัด (ดู setSexText)

    if (x.kind === 'raising') {
      use.textContent = 'ไปบ้านน้อง';
      use.disabled = false;
      use.classList.remove('ghost');
    } else if (locked) {
      use.textContent = 'ยังไม่เคยพบ';
      use.disabled = true;
      use.classList.add('ghost');
    } else {
      use.textContent = on ? 'กำลังใช้อยู่' : 'เลือกลงวิ่ง';
      use.disabled = on;
      use.classList.toggle('ghost', on);
    }
    const more = document.getElementById('stashMore');
    more.hidden = !x.cat;
    more.textContent = 'เรื่องราว';
  } else if (stashTab === 'outfit') {
    const o = outfitById(stashSel.outfit) || OUTFITS[0];
    stashSel.outfit = o.id;
    const got = isOwned(o.id);
    const on = got && o.id === getSkin().outfit.id;

    face.className = 'stash-face ' + (o.rarity || 'normal') + (got ? '' : ' locked');
    cat.classList.remove('hidden');
    emo.classList.add('hidden');
    // ช่องพรีวิวถูกซ่อนในหมวดชุด (.outfit-mode) — ไม่ต้องวาด/วนลูปน้องที่มองไม่เห็น

    // "ขนล้วน" ไม่มีระดับ tierSign() คืน null ป้ายจึงว่างไปเลยไม่ใช่ป้ายเปล่า ๆ
    const sign = tierSign(o.rarity);
    badge.className = 'tier-badge as-sign ' + (o.rarity || '');
    badge.replaceChildren(...(sign ? [sign] : []));
    badge.classList.toggle('hidden', !sign);

    name.textContent = o.name;
    use.textContent = !got ? 'ไปสุ่มกาช่ากัน!' : on ? 'กำลังใส่อยู่' : 'ใส่ชุดนี้';
    use.disabled = on;
    use.classList.toggle('ghost', on);
  } else {
    const t = treasureById(stashSel.treasure) || TREASURES[0];
    stashSel.treasure = t.id;
    const got = ownsTreasure(t.id);

    face.className = 'stash-face ' + t.rarity + (got ? '' : ' locked');
    cat.classList.add('hidden');
    emo.classList.remove('hidden');
    emo.textContent = t.emoji;

    badge.className = 'tier-badge as-sign ' + t.rarity;
    badge.replaceChildren(tierSign(t.rarity));
    badge.classList.remove('hidden');

    name.textContent = t.name;
    // ดาวขั้นตีบวกใต้ชื่อ + คำบอกใต้ช่อง (เฉพาะของที่มีแล้ว — ยังไม่มีก็ตีบวกไม่ได้)
    if (got) {
      const lv = treasureLevel(t.id);
      stars.innerHTML = starRow(lv);
      stars.classList.remove('hidden');
      hint.textContent = lv >= UPGRADE.maxLevel
        ? 'อัพเกรดสมบัตินี้เต็มแล้วนะเหมียว'
        : 'อัพเกรดสมบัติได้ที่ปุ่มดูเพิ่มเติมและกดปุ่มอัพเกรดเลยนะเหมียว';
      hint.classList.remove('hidden');
    }
    use.textContent = !got ? 'ไปสุ่มกาช่ากัน!' : isEquipped(t.id) ? 'ถอดออก' : 'ติดตั้ง';
    use.disabled = false;
    use.classList.toggle('ghost', got && isEquipped(t.id));
  }
}

// ── ระบบสมบัติ ─────────────────────────────────────────────
//
// สี่หน้าต่อกันเป็นสาย: รายการ → รายละเอียด → ตีบวก / รายการ → ตู้สุ่ม
// เก็บ "มาจากหน้าไหน" ไว้ใน tFrom เพื่อให้ปุ่มกลับพากลับที่เดิมได้เสมอ
// ไม่ใช่เดาจากลำดับ ซึ่งจะพังทันทีที่มีทางเข้าหน้าเดียวกันมากกว่าหนึ่งทาง
// (หน้าติดตั้งเข้าได้จากหน้าเลือกด่าน ส่วนรายละเอียดเข้าได้จากรายการ)

const tDetailPanel = document.getElementById('tDetailPanel');
const upPanel = document.getElementById('upPanel');
const loadoutPanel = document.getElementById('loadoutPanel');

let tCurrent = null;   // id ของสมบัติที่กำลังดูรายละเอียด/ตีบวกอยู่
let tFrom = null;      // แผงที่เปิดหน้านี้มา

/** สลับแผงแบบจำทางกลับ — ไม่ใช้ showPanel() เพราะอันนั้นล้างที่มาทิ้ง */
/**
 * หน้าเต็มจอ (เข้าจากปุ่มบนหน้าแรก) กับหน้าย่อยที่เปิดซ้อนจากมัน — ผู้ใช้ 7 พ.ย. 2026
 * หน้าย่อยยังเป็นการ์ดเหมือนเดิม แต่หน้าเต็มจอที่เปิดมาไม่ถูกซ่อน: ค้างอยู่ข้างหลัง (.under)
 * แล้วพื้นเบลอรอบการ์ดหน้าย่อย (.over) จึงเห็นเป็นหน้านั้นเบลอ ๆ ไม่ใช่หน้าแรก
 * (ขนาดเต็มจออยู่ใน style.css บล็อก "หน้าเต็มจอ" — รายชื่อสองชุดนี้ต้องตรงกัน)
 */
const FULL_PANELS = new Set(['gachaPanel', 'stashPanel', 'blessPanel', 'shopPanel', 'roomPanel', 'talentPanel', 'questPanel', 'profilePanel',
  'lvPanel', 'friendsPanel', 'newsPanel', 'inboxPanel', 'settingsPanel']);
const SUB_PANELS = new Set(['gListPanel', 'odPanel', 'mailReadPanel', 'reportPanel', 'tDetailPanel', 'upPanel']);
/** หน้าย่อย → หน้าเต็มจอที่ค้างอยู่ข้างหลัง */
const underOf = new Map();
function setOver(child, root) {
  child.classList.add('over');
  root.classList.add('under');
  underOf.set(child, root);
  // หน้าย่อยที่อยู่ก่อนหน้าเต็มจอใน DOM (หน้าดูชุดกับตู้กาช่า) ต้องยกขึ้นเอง ไม่งั้นโดนหน้าเต็มจอทับ
  child.style.zIndex = root.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_PRECEDING ? '2' : '';
}
function clearOver(child) {
  child.classList.remove('over');
  child.style.zIndex = '';
  underOf.delete(child);
}
function swapPanel(from, to) {
  const root = underOf.get(from);
  // เปิดหน้าย่อยจากหน้าเต็มจอ → หน้าเต็มจอค้างไว้ข้างหลัง
  if (!root && FULL_PANELS.has(from.id) && SUB_PANELS.has(to.id)) {
    setOver(to, from);
    to.classList.remove('hidden');
    return;
  }
  from.classList.add('hidden');
  if (root) {
    clearOver(from);
    if (root === to) {   // กลับหน้าเต็มจอที่ค้างอยู่แล้ว
      root.classList.remove('under');
      return;
    }
    // หน้าย่อยไปหน้าย่อย (รายการในตู้ → หน้าดูชุด) — หน้าเต็มจอยังค้างข้างหลังเหมือนเดิม
    if (SUB_PANELS.has(to.id)) setOver(to, root);
    else { root.classList.add('hidden'); root.classList.remove('under'); }
  }
  to.classList.remove('hidden');
}

/**
 * ตัวเลข "กี่ชิ้น/3" ที่โผล่สองที่ — ปุ่มในหน้าเลือกด่าน กับหัวหน้าติดตั้ง
 *
 * ต้องเรียกทุกครั้งที่จำนวนที่ติดตั้งเปลี่ยน ไม่ว่าจะเปลี่ยนจากหน้าไหน
 * เคยอัปเดตแค่ใน refreshHome() กับ paintSlots() แล้วพบว่าติดตั้งจากหน้ารายละเอียด
 * ตัวเลขบนปุ่มหน้าเลือกด่านค้างเป็นค่าเก่าจนกว่าจะกลับไปล็อบบี้
 */
function refreshEquipCount() {
  document.getElementById('loadoutCount').textContent =
    getEquipped().filter(Boolean).length + '/' + SLOTS;
}

/** ดาวบอกขั้นตีบวก — เต็มเท่าขั้นที่ได้ ที่เหลือเป็นดวงจาง */
function starRow(level) {
  let s = '';
  for (let i = 0; i < UPGRADE.maxLevel; i++) {
    s += `<i class="${i < level ? 'on' : ''}"></i>`;
  }
  return s;
}

function buildTreasureGrid() {
  const grid = document.getElementById('treasureGrid');
  grid.innerHTML = '';

  const list = applyFilter('treasure', TREASURES, {
    owned: (t) => ownsTreasure(t.id),
    rank: (t) => T_RANK[t.rarity],
    order: treasureOrder,
    level: (t) => treasureLevel(t.id),
  });

  if (!list.length) {
    emptyNote(grid, 'ยังไม่มีสมบัติเลย ไปสุ่มที่ตู้กาช่าก่อนนะ');
    markScrollable(grid);
    return;
  }

  for (const t of list) {
    const got = ownsTreasure(t.id);
    const lv = treasureLevel(t.id);
    const card = document.createElement('button');
    card.className = 'skin-card t-card ' + t.rarity + (got ? '' : ' locked')
      + (isEquipped(t.id) ? ' on' : '');
    // ไม่มีป้ายบอกคะแนนบนการ์ดแล้ว — หน้านี้คือ "ตู้โชว์ของที่มี" ไม่ใช่หน้าเทียบสเปก
    // ตัวเลขฤทธิ์เต็ม ๆ อยู่ในหน้ารายละเอียดซึ่งห่างไปแค่แตะเดียว
    // เอาป้ายออกแล้วการ์ดเตี้ยลงเห็น ๆ และดูเป็นช่องเก็บของมากกว่าเป็นแถวข้อมูล
    card.innerHTML =
      '<span class="t-emoji"></span><b></b>'
      + '<span class="t-stars"></span>';
    card.appendChild(tierSign(t.rarity));

    // ยังไม่ได้ก็เห็นว่าเป็นชิ้นไหน แค่เป็นขาวดำ (ดู .t-card.locked ใน style.css)
    // เดิมซ่อนเป็น ❓/??? ไว้ให้ลุ้น แต่ผลคือไม่รู้ว่ามีอะไรให้ตามเก็บบ้าง
    card.querySelector('.t-emoji').textContent = t.emoji;
    card.querySelector('b').textContent = t.name;
    card.querySelector('.t-stars').innerHTML = got ? starRow(lv) : '';

    // แตะแล้วเลือกขึ้นมาโชว์ในช่องซ้าย เหตุผลเดียวกับการ์ดชุด
    if (t.id === stashSel.treasure) card.classList.add('sel');
    setDot(card, got && isFresh('treasure', t.id));
    card.addEventListener('click', () => {
      unlockAudio();
      sfx.fish();
      selectStash('treasure', t.id);
    });

    grid.appendChild(card);
  }
  markScrollable(grid);
}



// ── หน้ารายละเอียด ──────────────────────────────────────────

function paintDetail() {
  const t = treasureById(tCurrent);
  if (!t) return;
  const lv = treasureLevel(t.id);
  document.getElementById('tdEmoji').textContent = t.emoji;
  // ป้ายเป็นรูปตรา element เดิมทำหน้าที่เป็นแค่กรอบอุ้มรูป (.as-sign ถอดทรงแคปซูล)
  const badge = document.getElementById('tdTier');
  badge.className = 'tier-badge as-sign ' + t.rarity;
  badge.replaceChildren(tierSign(t.rarity));
  document.getElementById('tdName').textContent = t.name;
  document.getElementById('tdStars').innerHTML = starRow(lv);
  document.getElementById('tdEffect').textContent = effectText(t, lv);
  document.getElementById('tdWhen').textContent = 'เงื่อนไข: ' + triggerText(t);
  document.getElementById('tdText').textContent = t.detail;

  // เข้าหน้านี้ได้ทั้งที่มีและยังไม่มี — ที่ยังไม่มีให้ดูได้ว่าทำอะไรได้บ้าง
  // แต่ติดตั้งกับตีบวกไม่ได้ ปิดปุ่มไปเลยดีกว่าปล่อยให้กดแล้วเด้งข้อความปฏิเสธ
  const got = ownsTreasure(t.id);
  document.getElementById('tDetailPanel').classList.toggle('locked', !got);

  const eq = document.getElementById('tdEquip');
  eq.disabled = !got;
  eq.textContent = !got ? 'ยังไม่มีชิ้นนี้' : isEquipped(t.id) ? 'ถอดออก' : 'ติดตั้ง';
  eq.classList.toggle('ghost', got && isEquipped(t.id));

  // ยังไม่มีชิ้นนี้ = ปุ่มยังกดได้ แต่เปลี่ยนหน้าที่เป็นทางลัดไปตู้สุ่มสมบัติ
  // ท่าเดียวกับปุ่มในหน้ารายละเอียดชุด — ปุ่มที่บอกว่า "ไปสุ่มก่อน" แล้วกดไม่ได้
  // คือการบอกทางแล้วปิดทางในประโยคเดียวกัน
  const up = document.getElementById('tdUpgrade');
  up.disabled = got && lv >= UPGRADE.maxLevel;
  up.textContent = !got ? 'ไปสุ่มก่อน'
    : lv >= UPGRADE.maxLevel ? 'ตีบวกสูงสุดแล้ว' : 'อัพเกรด';
}

function openDetail(id, from) {
  tCurrent = id;
  tFrom = from;
  setMsg(document.getElementById('tdMsg'), '');
  paintDetail();
  swapPanel(from, tDetailPanel);
}

// ── หน้าตีบวก ───────────────────────────────────────────────

function paintUpgrade() {
  const t = treasureById(tCurrent);
  if (!t) return;
  const lv = treasureLevel(t.id);
  const maxed = lv >= UPGRADE.maxLevel;

  document.getElementById('upEmoji').textContent = t.emoji;
  document.getElementById('upName').textContent = t.name;
  document.getElementById('upStep').innerHTML = starRow(lv);
  document.getElementById('upCost').textContent = UPGRADE.cost.toLocaleString('en-US');

  // โชว์ว่าตีสำเร็จแล้วฤทธิ์จะขึ้นจากเท่าไหร่เป็นเท่าไหร่ ไม่ใช่แค่บอกว่า +10%
  document.getElementById('upArrow').innerHTML = maxed
    ? `<b>${effectText(t, lv)}</b>`
    : `<span>${effectText(t, lv)}</span><i>→</i><b>${effectText(t, lv + 1)}</b>`;

  document.getElementById('upOdds').innerHTML = maxed
    ? 'ตีบวกถึงขั้นสูงสุดแล้ว'
    : `โอกาสสำเร็จ <b>${Math.round(UPGRADE.chance * 100)}%</b> · ล้มเหลวเสียแต่ทอง ขั้นไม่ลด`;

  // ระหว่างตีรัวอยู่ ปุ่มตีทีละครั้งต้องกดไม่ได้ ไม่งั้นทองจะถูกหักซ้อนกันสองทาง
  document.getElementById('upGo').disabled = maxed || autoOn;
  document.getElementById('upGoLabel').textContent = maxed ? '👑 ตันแล้ว' : 'ตีบวก';
  document.getElementById('upGo').classList.toggle('maxed', maxed);
  // ตันแล้วก็ไม่มีอะไรให้ตีรัวต่อ แต่ตอนกำลังรัวอยู่ปุ่มต้องกดได้ เพราะมันคือปุ่ม "หยุด"
  document.getElementById('upAuto').disabled = maxed && !autoOn;
  paintAutoBtn();
}

function openUpgrade() {
  document.getElementById('upResult').classList.add('hidden');
  stopAuto();
  resetUpgradeAnim();
  refreshGold();   // ยอดเหรียญบนหัวหน้านี้ต้องตรงตั้งแต่วินาทีที่เปิด ไม่ใช่รอกดตีบวกก่อน
  paintUpgrade();
  swapPanel(tDetailPanel, upPanel);
}

// ── จังหวะของการตีบวก ──
//
// ผลออกมาแล้วตั้งแต่วินาทีที่กด (upgradeTreasure สุ่มทันที) แต่ยังไม่บอก
// เว้นช่วงชาร์จพลังไว้ก่อนเกือบวินาที เพราะการลุ้นคือทั้งหมดที่ระบบนี้ขายอยู่
// ถ้าเฉลยทันทีที่กด มันจะเหลือแค่ "กดแล้วตัวเลขเปลี่ยน" ซึ่งไม่มีใครอยากกดซ้ำ
const CHARGE_MS = 900;

let upBusy = false;
let upTimer = 0;

/**
 * ป้ายผลตีบวก — สี่แบบ: win สำเร็จ / fail ไม่สำเร็จ / stop หยุดเอง / max ตันแล้ว
 * หน้าตาแต่ละแบบอยู่ที่ .up-result.<kind> ใน style.css (ไอคอนลอยตาม ประกายวิบวับ ฯลฯ)
 */
const UP_ICON = { win: '🌟', fail: '🥺', stop: '🐾', max: '👑' };
function upBadge(kind, head, note = '') {
  const box = document.getElementById('upResult');
  box.className = 'up-result ' + kind;
  box.innerHTML = `<span class="ur-ico" aria-hidden="true">${UP_ICON[kind] || ''}</span>`
    + `<b>${head}</b>${note ? `<small>${note}</small>` : ''}`
    + '<i class="ur-tw a"></i><i class="ur-tw b"></i><i class="ur-tw c"></i>';
}

/** ข้อความลอยขึ้นจากตัวสมบัติตอนรู้ผล */
function floatUp(text, kind) {
  const f = document.getElementById('upFloat');
  f.className = 'up-float';
  void f.offsetWidth;          // เล่นซ้ำได้ทุกครั้ง
  f.textContent = text;
  f.className = 'up-float go ' + kind;
}

/** ประกายกระเด็นออกจากกลางเวที — ชิ้นส่วนสร้างใหม่ทุกครั้งด้วยเหตุผลเดียวกับริบบิ้นกาช่า */
function burstSparks(win) {
  const box = document.getElementById('upSpark');
  box.innerHTML = '';

  // สำเร็จโปรยเยอะและไกลกว่า ความต่างของ "ปริมาณ" อ่านออกก่อนอ่านสีด้วยซ้ำ
  const count = win ? 18 : 10;
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.setProperty('--a', Math.round((i / count) * 360 + Math.random() * 16) + 'deg');
    bit.style.setProperty('--r', Math.round((win ? 52 : 34) + Math.random() * 44) + 'px');
    bit.style.setProperty('--d', (Math.random() * 0.1).toFixed(2) + 's');
    box.appendChild(bit);
  }
}

/** ล้างสถานะแอนิเมชันทิ้ง ใช้ทั้งตอนเปิดหน้าใหม่และตอนออกกลางคัน */
function resetUpgradeAnim() {
  clearTimeout(upTimer);
  upTimer = 0;
  upBusy = false;
  document.getElementById('upBox').classList.remove('charging', 'win', 'fail');
  document.getElementById('upSpark').innerHTML = '';
  document.getElementById('upFloat').className = 'up-float';
}

// ── ตีบวกรัวจนตัน ──────────────────────────────────────────
//
// ตีซ้ำให้เองจนขั้นเต็มหรือทองไม่พอ ระหว่างนั้นกดปุ่มเดิมซ้ำเพื่อหยุดได้ตลอด
//
// เร็วกว่าการตีทีละครั้ง (900ms) แต่ต้องช้าพอให้ตาอ่านทัน
// เคยตั้งไว้ 260ms ซึ่งเร็วจนดาวกับตัวเลขกระพริบผ่านไปเฉย ๆ อ่านไม่ทันสักครั้ง
// ผลคือเห็นแค่ผลสรุปตอนจบ ซึ่งเสียอรรถรสของการดูมันไล่ขึ้นทีละขั้นไปหมด
const AUTO_MS = 720;

let autoOn = false;
let autoTimer = 0;
let autoTries = 0;
let autoSpent = 0;

function paintAutoBtn() {
  const btn = document.getElementById('upAuto');
  btn.classList.toggle('stopping', autoOn);
  btn.querySelector('.up-auto-ico').textContent = autoOn ? '' : '⚡';
  document.getElementById('upAutoLabel').textContent = autoOn ? 'หยุด' : 'ตีจนกว่าจะตัน';
}

/** หยุดรอบตีรัว — เรียกได้ตลอด ปลอดภัยแม้ตอนไม่ได้รัวอยู่ */
function stopAuto() {
  autoOn = false;
  clearTimeout(autoTimer);
  autoTimer = 0;
  paintAutoBtn();
}

/** สรุปผลตอนจบรอบ แล้วคืนปุ่มให้กดได้ตามปกติ */
function finishAuto(head, note, kind) {
  stopAuto();
  upBadge(kind, head, note);
  if (kind === 'max') setTimeout(() => sfx.cheer(), 200);
  paintUpgrade();
  refreshGold();
}

function autoStep() {
  if (!autoOn) return;

  const r = upgradeTreasure(tCurrent);
  if (!r.ok) {
    // ยังไม่ได้ตีสักครั้ง = กดมาแล้วติดตั้งแต่แรก บอกเหตุผลตรง ๆ ดีกว่าสรุปยอดศูนย์
    if (!autoTries) {
      return finishAuto(r.reason,
        r.need ? `ขาดอีก ${r.need.toLocaleString('en-US')} ทอง` : 'ไม่มีอะไรให้ตีต่อแล้ว',
        r.need ? 'fail' : 'max');
    }
    return finishAuto('ทองหมดก่อนน้า',
      `ตีไป ${autoTries} ครั้ง · ${autoSpent.toLocaleString('en-US')} ทอง · หยุดที่ขั้น ${treasureLevel(tCurrent)}/${UPGRADE.maxLevel}`,
      'fail');
  }

  autoTries++;
  autoSpent += r.spent;
  if (r.win) { recordUpgrade(); sfx.upWin(); } else { sfx.upFail(); }

  // เล่นแอนิเมชันเวทีซ้ำได้ทุกครั้ง ต้องถอดคลาสแล้วบังคับ reflow ก่อนใส่กลับ
  // ไม่งั้นเบราว์เซอร์มองว่าคลาสไม่เปลี่ยน แล้วแอนิเมชันจะเล่นแค่ครั้งแรกครั้งเดียว
  const stage = document.getElementById('upBox');
  stage.classList.remove('win', 'fail');
  void stage.offsetWidth;
  stage.classList.add(r.win ? 'win' : 'fail');
  burstSparks(r.win);
  floatUp(r.win ? '+1 ★' : 'ฟู่…', r.win ? 'win' : 'fail');

  const lv = treasureLevel(tCurrent);
  upBadge(r.win ? 'win' : 'fail', r.win ? 'สำเร็จแล้ว!' : 'ไม่สำเร็จ',
    `ครั้งที่ ${autoTries} · ขั้น ${lv}/${UPGRADE.maxLevel} · ใช้ไป ${autoSpent.toLocaleString('en-US')} ทอง`);

  paintUpgrade();
  refreshGold();

  if (r.win) {
    const stars = document.querySelectorAll('#upStep i.on');
    if (stars.length) stars[stars.length - 1].classList.add('just');
  }

  if (lv >= UPGRADE.maxLevel) {
    return finishAuto('ตีบวกจนตันแล้ว!',
      `ใช้ไป ${autoTries} ครั้ง · ${autoSpent.toLocaleString('en-US')} ทอง`, 'max');
  }
  autoTimer = setTimeout(autoStep, AUTO_MS);
}

function toggleAuto() {
  // กดซ้ำระหว่างรัว = หยุด ปุ่มเดียวทำสองหน้าที่ จะได้ไม่ต้องหาปุ่มหยุดที่อื่น
  if (autoOn) {
    stopAuto();
    return finishAuto('พักก่อนนะ',
      autoTries
        ? `ตีไป ${autoTries} ครั้ง · ${autoSpent.toLocaleString('en-US')} ทอง · ขั้น ${treasureLevel(tCurrent)}/${UPGRADE.maxLevel}`
        : 'ยังไม่ได้ตีสักครั้ง',
      'stop');
  }
  // ตีทีละครั้งค้างอยู่ ต้องรอให้รอบนั้นเฉลยก่อน ไม่งั้นผลสองรอบจะทับกัน
  if (upBusy) return;

  unlockAudio();
  autoOn = true;
  autoTries = 0;
  autoSpent = 0;
  paintUpgrade();
  autoStep();
}

function doUpgrade() {
  // กดรัวระหว่างยังชาร์จอยู่ = หักทองหลายรอบแต่เห็นผลรอบเดียว
  if (upBusy || autoOn) return;

  const r = upgradeTreasure(tCurrent);
  const box = document.getElementById('upResult');
  const stage = document.getElementById('upBox');

  // ทองไม่พอหรือตันแล้ว ไม่ใช่ผลของการตีบวก จึงไม่ต้องเล่นแอนิเมชันให้รอเก้อ
  if (!r.ok) {
    upBadge(r.need ? 'fail' : 'max', r.reason, r.need ? `ขาดอีก ${r.need.toLocaleString('en-US')} ทอง` : '');
    return;
  }

  unlockAudio();
  upBusy = true;
  box.classList.add('hidden');           // ผลรอบก่อนต้องหายไปก่อน ไม่ใช่ค้างอยู่ระหว่างลุ้นรอบใหม่
  document.getElementById('upGo').disabled = true;
  stage.classList.remove('win', 'fail');
  stage.classList.add('charging');
  sfx.forge();

  upTimer = setTimeout(() => {
    upTimer = 0;
    upBusy = false;
    stage.classList.remove('charging');
    stage.classList.add(r.win ? 'win' : 'fail');
    burstSparks(r.win);
    floatUp(r.win ? '+1 ★' : 'ฟู่…', r.win ? 'win' : 'fail');

    if (r.win) {
      recordUpgrade();
      sfx.upWin();
      setTimeout(() => sfx.cheer(), 300);   // แมวดีใจตามหลังระฆัง ไม่ใช่พร้อมกันจนฟังไม่ออก
      // ขั้นสุดท้ายพอดี = ป้ายตันแล้ว (มงกุฎทอง) แทนป้ายสำเร็จธรรมดา
      if (r.to >= UPGRADE.maxLevel) upBadge('max', 'ตีบวกจนตันแล้ว!', `ขั้น ${r.from} → ${r.to} · เต็มทุกดาวแล้วนะเหมียว`);
      else upBadge('win', 'สำเร็จแล้ว!', `ขั้น ${r.from} → ${r.to}`);
    } else {
      // บอกแค่ว่าไม่สำเร็จกับเสียอะไรไป ไม่ต้องถามว่าจะลองอีกไหม
      // ปุ่มตีบวกยังอยู่ตรงนั้นให้กดต่อได้เลยอยู่แล้ว การถามซ้ำเป็นการทวงให้จ่ายอีก
      // ซึ่งอ่านไม่น่ารักเท่าปล่อยให้ตัดสินใจเอง
      sfx.upFail();
      upBadge('fail', 'ไม่สำเร็จ', `เสียไป ${r.spent.toLocaleString('en-US')} ทอง · ขั้นยังเท่าเดิม ลองใหม่นะ`);
    }

    paintUpgrade();
    refreshGold();

    // ดาวดวงที่เพิ่งได้มาต้องเด้งให้เห็น ไม่งั้นมันโผล่เพิ่มมาเงียบ ๆ
    // ทั้งที่เป็นสิ่งเดียวที่ผู้เล่นจ่ายทองไปเพื่อมัน
    if (r.win) {
      const stars = document.querySelectorAll('#upStep i.on');
      if (stars.length) stars[stars.length - 1].classList.add('just');
    }
  }, CHARGE_MS);
}
// ── หน้าติดตั้ง ─────────────────────────────────────────────

function paintSlots() {
  const row = document.getElementById('slotRow');
  row.innerHTML = '';
  for (const id of getEquipped()) {
    const t = id ? treasureById(id) : null;
    const cell = document.createElement('button');
    cell.className = 'slot' + (t ? ' filled ' + t.rarity : ' empty');
    cell.innerHTML = t
      ? `<span class="t-emoji"></span><small></small>`
      : '<span class="slot-plus">+</span>';
    if (t) {
      cell.querySelector('.t-emoji').textContent = t.emoji;
      cell.querySelector('small').textContent = t.name;
      cell.addEventListener('click', () => {
        unlockAudio(); sfx.fish();
        toggleEquip(t.id);
        paintLoadout();
      });
    }
    row.appendChild(cell);
  }
  refreshEquipCount();
}

function paintLoadout() {
  paintSlots();
  const grid = document.getElementById('loadoutGrid');
  grid.innerHTML = '';

  const mine = TREASURES.filter((t) => ownsTreasure(t.id));
  if (!mine.length) {
    setMsg(document.getElementById('loadMsg'), 'ยังไม่มีสมบัติเลย ไปสุ่มที่หน้าสมบัติก่อนนะ');
  }

  for (const t of mine) {
    const on = isEquipped(t.id);
    const lv = treasureLevel(t.id);
    const card = document.createElement('button');
    card.className = 'skin-card t-card ' + t.rarity + (on ? ' on' : '');
    // ไม่มีป้ายคะแนนเหมือนกับหน้ารายการ ทั้งสองหน้าใช้การ์ดใบเดียวกัน
    // ถ้าหน้าหนึ่งมีป้ายอีกหน้าไม่มี การ์ดจะสูงไม่เท่ากันทั้งที่หน้าตาเหมือนกัน
    card.innerHTML = '<span class="t-emoji"></span><b></b><span class="t-stars"></span>';
    card.querySelector('.t-emoji').textContent = t.emoji;
    card.querySelector('b').textContent = t.name;
    card.querySelector('.t-stars').innerHTML = starRow(lv);

    card.addEventListener('click', () => {
      unlockAudio();
      const r = toggleEquip(t.id);
      if (!r.ok) {
        sfx.shieldBreak();
        setMsg(document.getElementById('loadMsg'), r.reason, true);
        return;
      }
      sfx.fish();
      setMsg(document.getElementById('loadMsg'), '');
      paintLoadout();
    });
    grid.appendChild(card);
  }
  markScrollable(grid);
}

function showLoadout(on) {
  if (on) {
    setMsg(document.getElementById('loadMsg'), '');
    paintLoadout();
    swapPanel(stagePanel, loadoutPanel);
  } else {
    swapPanel(loadoutPanel, stagePanel);
    paintSlots();   // ตัวเลข 0/3 บนปุ่มในหน้าเลือกด่านต้องตรงกับที่เพิ่งจัดไป
  }
}

function goHome() {
  clearTimeout(introTimer);   // เผลอกดกลับกลางฉากห้อง เกมต้องไม่เริ่มเองทีหลัง
  game.inRoom = false;
  useJourney(false);
  game.reset();   // กลับสู่สถานะ READY ฉากหน้าแรกจึงถูกวาดแทนฉากเล่น
  // ไล่ปิดจาก DOM ไม่ใช่ไล่ชื่อตัวแปร แผงที่เพิ่มทีหลังจึงถูกปิดเองอัตโนมัติ
  closeAllPanels();
  startPanel.classList.remove('hidden');
  // คืนปุ่มบนแถบในจอให้ตรงกับสถานะจริง ไม่งั้นถ้าเลิกเล่นตอนหยุดอยู่
  // ปุ่มจะค้างเป็นสามเหลี่ยม "เล่นต่อ" ทั้งที่ไม่มีรอบเล่นให้เล่นต่อแล้ว
  pauseBtn.classList.remove('playing');
  pauseBtn.setAttribute('aria-label', 'หยุดชั่วคราว');
  refreshHome();
}

// ── พรสวรรค์ ──
// ตัวหน้าจออยู่ใน talent-ui.js ทั้งหมด ที่นี่แค่ส่งของที่มันต้องใช้ให้ แล้วสลับแผงกับล็อบบี้
// ติดตั้งแล้วบันทึกทันที และมีผลตอนเริ่มวิ่งตาถัดไป (game.reset อ่านใบที่ติดตั้งใหม่ทุกตา)
const talentPanel = document.getElementById('talentPanel');
let talentFrom = null;   // 'stash' = เปิดจากปุ่มแพคเกจพุงอิ่มในคลังน้อง → กดกลับแล้วมาคลังน้อง (ไม่ใช่หน้าแรก)
const talentUI = setupTalentUI({
  panel: talentPanel,
  sfx,
  unlockAudio,
  markScrollable,
  onBack: () => {
    talentPanel.classList.add('hidden');
    if (talentFrom === 'stash') { talentFrom = null; stashPanel.classList.remove('hidden'); return; }
    startPanel.classList.remove('hidden');
    refreshHome();
  },
});
// หมวดสกิลอยู่ในแผงเดียวกัน (แท็บบนหัว) — skill-ui.js ดูแลการสลับหมวด
const skillUI = setupSkillUI({ panel: talentPanel, talentUI, sfx, unlockAudio, markScrollable });

// ── บ้านน้องแมว ── (ระบบเลี้ยงน้องจากกล่อง: cats.js / catroom.js / catroom-ui.js)
catRoomUI = setupCatRoomUI({
  game, sfx, unlockAudio, paintMini, paintFitted, getGold, addGold, refreshGold,
  closeAllPanels, startPanel, refreshHome, confirmBox, recheckSkin,
});

// ── การ์ดส่งต่อน้อง ── (หาบ้านใหม่ให้ลูกแมวกับเพื่อน: catcards-ui.js / supabase/cat_cards.sql)
// บ้านเราขึ้นไปกับโปรไฟล์สาธารณะ เพื่อนจะได้แวะมาดูน้องในการ์ดได้ — ส่งเฉพาะตอนเนื้อหาเปลี่ยน
const catCardsUI = setupCatCardsUI({
  sfx, unlockAudio, paintMini, catRoomUI, refreshHome,
  publishHome: () => publishProfile(profileSnapshot(ownProfile())),
});
catRoomUI.setCards(catCardsUI);

/** เยี่ยมบ้านน้องของเพื่อน (ดูอย่างเดียว) — กดกลับแล้วมาหน้าเพื่อนแมวเหมือนเดิม */
function visitFriendHome(row) {
  friendsPanel.classList.add('hidden');
  catCardsUI.visitFriend(row, () => {
    startPanel.classList.add('hidden');
    friendsPanel.classList.remove('hidden');
  });
}

/** ทางลัดจากหน้าอื่น (คลังน้อง) — ไปห้องเลี้ยงแมวแบบใหม่ (ห้องเก่า catRoomUI ไม่ใช้เป็นทางเข้าแล้ว — ผู้ใช้ 14 พ.ย. 2026) */
function openCatRoom(id) {
  goTown('nursery', document.getElementById('btnHomeBox'));
}

/** เรื่องราวของน้อง เปิดทับหน้าที่อยู่ (คลังน้อง / บ้านน้อง) */
function openCatStory(id) {
  // พรติดตัว (ร่าง) → ส่วน "พรและการเลี้ยง" บนสุดของหน้าเรื่องราว
  const t = catTraitOf(catById(id));
  catRoomUI.openStory(id, t ? { traitRows: catTraitRows(t) } : {});
}

// นาฬิกาเกมต้องตรงเซิร์ฟเวอร์ (ระบบเลี้ยงน้องนับเวลาจริง) — ตอนเปิดเกมและตอนกลับเข้าแอป
if (!EMBED) syncServerClock();
document.addEventListener('visibilitychange', () => { if (!document.hidden) syncServerClock(); });
// ── พื้นหลังห้องพลังพิเศษของหน้าสกิล/พรสวรรค์ (ทั้งสองหมวด) ──
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด ลูปหยุดเองเมื่อแผงปิด
const talentPanelEl = document.getElementById('talentPanel');
const skillMagic = makeSoftBg(document.getElementById('skillMagic'),
  () => !talentPanelEl.classList.contains('hidden'), 'lilac', 11);
new MutationObserver(() => skillMagic.kick()).observe(talentPanelEl, { attributes: true, attributeFilter: ['class'] });

document.getElementById('btnTalent').addEventListener('click', () => {
  // แตะเมนูก็นับเป็น gesture แล้ว เพลงหน้าแรกจึงเริ่มได้โดยไม่ต้องกดเริ่มวิ่งก่อน
  unlockAudio(); startMusic(); sfx.fish();
  talentFrom = null;
  startPanel.classList.add('hidden');
  // ปุ่มล็อบบี้ชื่อ "สกิล" เปิดมาเจอหมวดสกิลเสมอ
  skillUI.open('skill');
});
// ปุ่ม "แพคเกจพุงอิ่ม" ในคลังน้อง (ผู้ใช้ 7 ธ.ค. 2026 — ข้างดาวพรติดตัว) → หน้าการ์ดพลังเดิม · กดกลับมาคลังน้อง
document.getElementById('stashTalent').addEventListener('click', () => {
  unlockAudio(); startMusic(); sfx.fish();
  talentFrom = 'stash';
  stashPanel.classList.add('hidden');
  skillUI.open('skill');
});
// ── หน้าเลือกโหมด (ผู้ใช้ 3 พ.ย.) ── ปุ่ม ลุย~ หน้าแรก → เลือกโหมด → เลือกด่าน → ลุย~ เริ่มวิ่ง
// ตอนนี้มีโหมดเดียว "ผจญภัยภารกิจ" · ปุ่มอันดับย้ายจากหน้าแรกมาอยู่ที่นี่
const modePanel = document.getElementById('modePanel');
const mapPanel = document.getElementById('mapPanel');
function paintModeCard() {
  const st = getStage();
  document.getElementById('modeStageName').textContent = st.name;
  document.getElementById('modeBest').textContent = loadBest(st.id).toLocaleString('en-US');
  paintStageScene(document.getElementById('modeArt'), st, 420);
}
/** แอนิเมชันเข้าหน้าเลือกโหมด (ผู้ใช้ 1 ธ.ค. — แบบเดียวกับหน้าดูน้อง) · CSS #modePanel.md-enter */
let mdEnterT = 0;
function mdEnterAnim() {
  modePanel.classList.remove('md-enter');
  void modePanel.offsetWidth;
  modePanel.classList.add('md-enter');
  clearTimeout(mdEnterT);
  mdEnterT = setTimeout(() => modePanel.classList.remove('md-enter'), 1800);
}
function showModes(on) {
  if (on) { paintModeCard(); paintBossCard(); document.getElementById('modeScroll').scrollTop = 0; mdEnterAnim(); }
  modePanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on) {
    // วัดขนาดการ์ดหลังแผงโชว์แล้ว · ภาพตัวละครโหลดเสร็จแล้ววาดซ้ำ
    // ระหว่างรอ = อุ้งเท้าโหลด (ตัวละครกับป้าย VS ซ่อนไว้ก่อน แล้วโผล่พร้อมกันตอนครบ — ผู้ใช้ 29 พ.ย.)
    const frame = document.querySelector('#modeBoss .wb-frame'), hero = frame.querySelector('.wb-hero');
    artWait(frame, !(hero.complete && hero.naturalWidth));
    requestAnimationFrame(paintBossCard);
    hero.decode().catch(() => {}).then(() => artWait(frame, false));
    thumbArt().then(() => requestAnimationFrame(paintBossCard));   // ภาพย่อในกล่องสัปดาห์ = ภาพบอสนิ่ง (ไม่โหลดบอสทั้งตัว)
  }
}
// ── อุ้งเท้าโหลดภาพ (ผู้ใช้ 29 พ.ย.) ── ภาพตัวละคร SVG (บอส · น้องร่ายเวท · ลูกสมุน) ต้องแตกเป็นชิ้นก่อนวาด ใช้เวลาครู่หนึ่ง
// ระหว่างนั้นวางอุ้งเท้าชมพูกระโดด + แสงวาวปาด (ชุดเดียวกับการ์ดชุดแมว .oc-art.loading) ทับกล่องนั้น · ครบแล้วถอดออกเอง
const artReady = { boss: false, minion: false, thumb: false };
const bossArt = () => loadBananaBoss().then(() => { artReady.boss = true; });
// ภาพย่อบอสในกล่องสัปดาห์/คลังบอส = ภาพนิ่งที่วาดจากตัวจริงไว้แล้ว (public/ui/wb-boss-banana.webp · ท่า idle st 0.4)
//   มือถือ 30 พ.ย.: เดิมโหลดบอสทั้งตัว (ภาพชิ้นหลายร้อยชิ้น) แค่เพื่อภาพย่อ → หน่วยความจำเต็ม แท็บถูกปิดแล้วโหลดหน้าใหม่
//   แก้ท่า/หน้าตาบอสแล้วอยากให้ภาพย่อตาม = วาดภาพนี้ใหม่ (drawBananaBoss(c, X, F, H/118, idle) แล้วตัดขอบ · ox/oy/w/h หน่วย = ความสูงกล่อง)
const BOSS_THUMB = { banana: { src: '/ui/wb-boss-banana.webp', ox: -0.58, oy: -0.865, w: 1.11, h: 0.915 } };
for (const T of Object.values(BOSS_THUMB)) { T.im = new Image(); T.im.decoding = 'async'; }
let thumbP = null;
const thumbArt = () => (thumbP ||= Promise.all(Object.values(BOSS_THUMB).map((T) => { T.im.src = T.src; return T.im.decode().catch(() => {}); })).then(() => { artReady.thumb = true; }));
const minionArt = () => loadBanana().then(() => { artReady.minion = true; });
function artWait(box, on) {
  if (!box) return;
  let el = box.querySelector(':scope > .art-wait');
  if (on && !el) { el = document.createElement('i'); el.className = 'art-wait'; el.setAttribute('aria-hidden', 'true'); box.appendChild(el); }
  else if (!on && el) el.remove();
  box.classList.toggle('art-loading', on);
}
// ── Weekly Boss (ผู้ใช้ 26 พ.ย. 2026 · ภาพแบบ public/หน้าเลือกด่านใหม่.png) ──
// ภาพการ์ด = ไฟล์จากนักออกแบบ img.wb-hero (ผู้ใช้ 30 พ.ย. · public/Weekly.png) แทนฉากสวน + ตัวละครวาดสดเดิม · ข้อความ/ป้ายเป็น HTML (คมทุกจอ)
function paintBossCard() {
  const W = currentWeek();
  document.getElementById('bossWeek').textContent = `สัปดาห์ที่ ${W.week}`;
  document.getElementById('bossRange').textContent = W.range;
  document.getElementById('bossName').textContent = W.boss;
  document.getElementById('bossLead').textContent = W.lead;
  buildWeekList();
}
// ── กล่องสัปดาห์ข้างการ์ดบอส (ผู้ใช้ 29 พ.ย.) ── สัปดาห์นี้ (กรอบชมพูเด่น) + สัปดาห์ที่ผ่านมา ใหม่สุดก่อน · ป้ายผ่านแล้ว/ยังไม่ผ่าน
// แตะ = หน้ารายละเอียดบอสสัปดาห์นั้น · ช่องที่ยังไม่มีสัปดาห์ = กล่องจาง "ยังไม่มี" (ให้ผังครบ 3 ช่องตามแบบ)
const WEEK_SLOTS = 3;
const weekByNo = (n) => weeksSoFar().find((w) => w.week === n);
/** ภาพย่อของสัปดาห์: ฉากด่าน (cover) + ตัวบอสยืนฝั่งขวา — ใช้ทั้งกล่องข้าง ๆ และหน้าคลังบอส */
function weekThumb(cv, W) {
  const r = cv.getBoundingClientRect();
  if (!r.width) return;
  const stage = STAGES.find((x) => x.id === W.scene) || getStage();
  const scene = document.createElement('canvas');
  paintStageScene(scene, stage, 480);
  paintBox(cv, r.width, r.height, (c) => {
    const k = Math.max(r.width / 960, r.height / 420);
    c.drawImage(scene, (r.width - 960 * k) / 2, (r.height - 420 * k) / 2, 960 * k, 420 * k);
    const T = BOSS_THUMB[W.bossArt], h = r.height;
    if (T?.im.naturalWidth) c.drawImage(T.im, r.width * 0.68 + T.ox * h, h * 1.02 + T.oy * h, T.w * h, T.h * h);
  });
}
const weekBadge = (W) => `<span class="wk-badge${weekCleared(W) ? ' ok' : ''}">${weekCleared(W) ? 'ผ่านแล้ว' : 'ยังไม่ผ่าน'}</span>`;
function buildWeekList() {
  const list = document.getElementById('weekList'), cur = currentWeek().week, weeks = weeksSoFar().slice(0, WEEK_SLOTS);
  list.innerHTML = '';
  for (let i = 0; i < WEEK_SLOTS; i++) {
    const W = weeks[i], li = document.createElement('li');
    if (!W) { li.className = 'wkl-card empty'; li.innerHTML = '<span class="wkl-frame"><span class="wkl-none">ยังไม่มีสัปดาห์ก่อนหน้า</span></span>'; list.appendChild(li); continue; }
    li.innerHTML = `<button type="button" class="wkl-card${W.week === cur ? ' now' : ''}" data-week="${W.week}" aria-label="สัปดาห์ที่ ${W.week} ${W.boss}">
      <span class="wkl-frame"><canvas class="wkl-thumb" aria-hidden="true"></canvas>
      <span class="wkl-txt"><b>${W.short || W.boss}</b></span>${weekBadge(W)}</span></button>`;   // ชื่อบอสตัวใหญ่อย่างเดียว ไม่มี "สัปดาห์ที่ N" (ผู้ใช้ 29 พ.ย.)
    list.appendChild(li);
  }
  // วาดภาพย่อหลังใส่ครบทุกช่อง (ใส่ทีละช่องแล้ววัดทันที = ช่องแรกสูงเต็มคอลัมน์ ภาพยืดผิดสัดส่วน)
  for (const b of list.querySelectorAll('.wkl-card[data-week]')) {
    const W = weekByNo(+b.dataset.week);
    weekThumb(b.querySelector('canvas'), W);
    artWait(b.querySelector('.wkl-frame'), !!BOSS_THUMB[W.bossArt] && !artReady.thumb);   // ภาพบอสโหลดเสร็จ → paintBossCard สร้างกล่องใหม่ไม่มีอุ้งเท้า
  }
}
document.getElementById('weekList').addEventListener('click', (e) => {
  const b = e.target.closest('.wkl-card[data-week]');
  if (!b) return;
  unlockAudio(); sfx.fish();
  openWeekly(weekByNo(+b.dataset.week), modePanel);
});
// ── คลังบอสที่ผ่านมา (ผู้ใช้ 29 พ.ย. · ฉบับร่าง รอแบบจริงจากผู้ใช้) ──
const archPanel = document.getElementById('archPanel');
function openArchive() {
  const grid = document.getElementById('archGrid'), cur = currentWeek().week;
  grid.innerHTML = '';
  for (const W of weeksSoFar()) {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="ar-card" data-week="${W.week}">
      <span class="ar-art"><canvas class="ar-thumb" aria-hidden="true"></canvas>${W.week === cur ? '<i class="ar-now">สัปดาห์นี้</i>' : ''}${weekBadge(W)}</span>
      <span class="ar-info"><b>สัปดาห์ที่ ${W.week}</b><small>(${W.range})</small><span class="ar-name">${W.boss}</span></span></button>`;
    grid.appendChild(li);
  }
  swapPanel(modePanel, archPanel);
  requestAnimationFrame(paintArchive);
  thumbArt().then(() => requestAnimationFrame(paintArchive));
}
function paintArchive() {
  if (archPanel.classList.contains('hidden')) return;
  for (const cv of archPanel.querySelectorAll('.ar-thumb')) {
    const W = weekByNo(+cv.closest('.ar-card').dataset.week);
    weekThumb(cv, W);
    artWait(cv.parentElement, !!BOSS_THUMB[W.bossArt] && !artReady.thumb);
  }
}
document.getElementById('weekHistory').addEventListener('click', () => { unlockAudio(); sfx.fish(); openArchive(); });
document.getElementById('archBack').addEventListener('click', () => { unlockAudio(); sfx.fish(); swapPanel(archPanel, modePanel); requestAnimationFrame(paintBossCard); });
document.getElementById('archGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.ar-card');
  if (!b) return;
  unlockAudio(); sfx.fish();
  openWeekly(weekByNo(+b.dataset.week), archPanel);
});
addEventListener('resize', () => { if (!archPanel.classList.contains('hidden')) paintArchive(); });
// ── หน้า Weekly Boss (ผู้ใช้ 26 พ.ย. · ภาพแบบ public/หน้าก่อนเตรียมพร้อม.png) ──
// ฉากหลัง = ฉากสวนจริง (นุ่ม ๆ) · บอส + ลูกสมุนตัวจริงขยับท่ายืนเฉย (30 ภาพ/วิ เฉพาะตอนหน้าเปิด)
// รางวัล: ไอคอนเหรียญ/อัญมณีชุดเดียวกับกล่องรับของ (.coin / .gem) · กล่องสุ่ม = หีบสมบัติ (render/chest.js)
const weeklyPanel = document.getElementById('weeklyPanel');
const wk = { createBoss: null, raf: 0, t0: 0, last: 0, from: null, rb: null, rm: null, ro: null };   // rb/rm = ขนาดกล่องบอส/ลูกสมุนที่วัดไว้ (M5)
// โหมดบอสเปิดให้เล่นแค่สองที่: เครื่องที่พัฒนา (?weekly=1) กับเว็บทดสอบ meowzing-test (ผู้ใช้ 31 ธ.ค. 2026) — เว็บจริงยังขึ้น "เตรียมพร้อม"
const weeklyPreview = ON_TEST_SITE || (import.meta.env.DEV && new URLSearchParams(location.search).get('weekly') === '1');
function openWeekly(W = currentWeek(), from = modePanel) {
  wk.from = from;
  wk.week = W;
  // โหมดทดสอบ: เล่นต่อจากด่านที่ค้างไว้ (แต่ละด่านเล่นแยกรอบ)
  const saved = weeklyPreview && W.previewAdventure ? loadWeekly(W) : null;
  if (weeklyPreview && W.previewAdventure) prepWeekly(W, saved).catch(() => { /* กดเล่นแล้วลองใหม่เอง */ });   // เตรียมด่านที่จะเล่นไว้ระหว่างอ่านหน้านี้
  const won = saved?.index === W.route.length;
  document.querySelector('#wkGo span').textContent = !weeklyPreview || !W.previewAdventure ? 'เตรียมพร้อม'
    : won ? 'เล่นอีกครั้ง' : `${saved ? 'เล่นต่อ' : 'เริ่ม'}ด่าน ${(saved?.index ?? 0) + 1}`;
  document.getElementById('wkAgain').classList.toggle('hidden', !saved || won);
  document.getElementById('wkWeek').textContent = `สัปดาห์ที่ ${W.week}`;
  document.getElementById('wkRange').textContent = `(${W.range})`;   // ในวงเล็บ (ผู้ใช้ 29 พ.ย.)
  document.getElementById('wkName').textContent = W.boss;
  { const pl = document.getElementById('wkPlate'); pl.textContent = W.boss; pl.dataset.t = W.boss; }   // data-t = ชั้นสีไล่ของป้ายชื่อ (CSS ::after)
  document.getElementById('wkStory').textContent = W.story;
  document.getElementById('wkMinionName').textContent = W.minion?.name || 'ลูกสมุน';
  document.getElementById('wkMinionDesc').textContent = W.minion?.desc || '';
  // รางวัล
  const rw = document.getElementById('wkRewards');
  rw.innerHTML = '';
  for (const r of W.rewards) {
    const li = document.createElement('li');
    li.className = 'wk-rw ' + r.kind;
    const art = r.kind === 'chest' ? '<canvas class="wk-chest" width="200" height="184"></canvas>'
      : `<span class="${r.kind === 'gold' ? 'coin' : 'gem'} big" aria-hidden="true"></span>`;
    li.innerHTML = `<span class="wk-rw-art">${art}</span><b class="wk-rw-n">×${r.n.toLocaleString('en-US')}</b><small>${r.name}</small>`;
    rw.appendChild(li);
  }
  // เส้นทาง: ด่านที่ผ่านแล้ว = ชมพูเข้ม · ด่านปัจจุบัน = ชมพูเด้ง · ยังไม่ถึง = ม่วง · บอส = ทอง + มงกุฎ
  const done = saved?.index ?? weeklyProgress(), steps = document.getElementById('wkSteps'), fl = document.getElementById('wkFlower').innerHTML;
  steps.innerHTML = '';
  W.route.forEach((r, i) => {
    const li = document.createElement('li');
    li.className = 'wk-step' + (r.boss ? ' boss' : '') + (i < done ? ' done' : i === done ? ' now' : '');
    li.innerHTML = `<span class="wk-node">${fl}<b>${i + 1}</b>${r.boss ? '<i class="wk-crown" aria-hidden="true">👑</i>' : ''}</span><small>${r.name}</small>`;
    if (i < W.route.length - 1) li.insertAdjacentHTML('beforeend', `<span class="wk-link${i < done ? ' on' : ''}" aria-hidden="true"></span>`);
    steps.appendChild(li);
  });
  setMsg(document.getElementById('wkMsg'), saved && !won ? `หัวใจ ${saved.lives} · ดาว ${saved.stars} · คะแนน ${saved.score.toLocaleString('en-US')}` : '');
  swapPanel(from, weeklyPanel);
  wk.t0 = performance.now();
  wk.rb = null;   // เปิดใหม่ = วัดขนาดใหม่
  // ระหว่างรอภาพบอส/ลูกสมุน = อุ้งเท้าโหลดตรงที่บอสยืน (ผู้ใช้ 29 พ.ย.)
  const pop = weeklyPanel.querySelector('.pop');
  artWait(pop, !artReady.boss || !artReady.minion);
  Promise.all([bossArt(), minionArt()]).then(() => { artWait(pop, false); paintWeeklyStatic(); if (!wk.raf) wk.raf = requestAnimationFrame(wkFrame); });
  requestAnimationFrame(paintWeeklyStatic);
}
/** ฉากหลัง + หีบรางวัล (วาดครั้งเดียวต่อการเปิด/ขนาดจอ) */
function paintWeeklyStatic() {
  if (weeklyPanel.classList.contains('hidden')) return;
  const bg = document.getElementById('wkBg'), r = bg.getBoundingClientRect();
  if (r.width) {
    const garden = STAGES.find((x) => x.id === 'garden') || getStage();
    const scene = document.createElement('canvas');
    paintStageScene(scene, garden, 960);
    paintBox(bg, r.width, r.height, (c) => {
      // เลื่อนฉากไปซ้าย 5% → ต้องขยายเผื่อสองข้าง (กว้าง ×1.1) ไม่งั้นขอบขวาโผล่ช่องว่าง (ผู้ใช้ 28 พ.ย.)
      const k = Math.max((r.width * 1.1) / 960, r.height / 420);
      c.drawImage(scene, (r.width - 960 * k) / 2 - r.width * 0.05, (r.height - 420 * k) / 2, 960 * k, 420 * k);
    });
  }
  for (const cv of weeklyPanel.querySelectorAll('.wk-chest')) {
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 200, 184); drawChest(c, 0, 0);
  }
}
/** บอส + ลูกสมุนท่ายืนเฉย (ขยับตลอดที่หน้าเปิดอยู่) */
function wkFrame(now) {
  if (weeklyPanel.classList.contains('hidden')) { wk.raf = 0; return; }
  wk.raf = requestAnimationFrame(wkFrame);
  if (now - wk.last < 1000 / 30 - 2) return;
  wk.last = now;
  const t = (now - wk.t0) / 1000;
  // วัดขนาดกล่องเฉพาะตอนจำเป็น (perf M5 · 4 ธ.ค. 2026) — เดิมวัด 2 กล่องทุกเฟรม
  // วัดใหม่: ยังไม่เคยวัด · ช่วงแอนิเมชันเปิดแผง (การ์ดย่อ-ขยาย .3 วิ + ของไล่ขึ้น ≈ .5 วิ — ขนาดบนจอเปลี่ยนทุกเฟรม) · หลัง resize / กล่องเปลี่ยนขนาด
  const cv = document.getElementById('wkBoss'), mv = document.getElementById('wkMinion');
  if (!wk.rb || now - wk.t0 < 800) {
    wk.rb = cv.getBoundingClientRect(); wk.rm = mv.getBoundingClientRect();
    if (!wk.ro && typeof ResizeObserver === 'function') { wk.ro = new ResizeObserver(() => { wk.rb = null; }); wk.ro.observe(cv); wk.ro.observe(mv); }
  }
  const r = wk.rb;
  if (r.width) paintBox(cv, r.width, r.height, (c) => {
    // บอสยืนครึ่งขวาของจอ ตัวใหญ่ (ผู้ใช้ 26 พ.ย. รอบ 3: ใหญ่ขึ้น — เท้าจมหลังปุ่มเตรียมพร้อม) — หันซ้ายหาแผ่นข้อมูล
    const u = Math.min(r.height * 0.0074, r.width * 0.0045);
    drawBananaBoss(c, r.width * 0.75, r.height * 0.86, u, { state: 'idle', st: t % 3.2, t });
  });
  const m = wk.rm;
  if (m.width) paintBox(mv, m.width, m.height, (c) => drawBanana(c, m.width * 0.5, m.height * 0.97, m.height / 112, { state: 'idle', st: t % 5.2, t }));
}
/** บอสกับมินิเกมของด่านประจำสัปดาห์ โหลดเฉพาะตอนจะเล่น */
/** โหลเก็บปลา + ภาพลูกสมุนที่ต้องเตรียมไว้ก่อนวิ่ง — เริ่มเตรียมตั้งแต่เปิดหน้าเลือกด่าน กดเล่นแล้วจะได้ไม่ต้องรอ */
function loadFish() {
  return wk.fish ??= import('./fish-train.js').then(async (m) => { await (await import('./render/fish-art.js')).loadFishArt(); game.FishTrain = m.FishTrain; }).catch((e) => { wk.fish = null; throw e; });
}
async function loadWeeklyParts() {
  const ready = loadFish();
  const [{ BananaEncounter }, { BananaShuffleScene }, { VineSwingScene }, { RaftRunScene }, { StarSealScene }] = await Promise.all([import('./banana-encounter.js'), import('./banana-shuffle-scene.js'), import('./vine-swing-scene.js'), import('./raft-run-scene.js'), import('./star-seal-scene.js'), ready]);
  game.minigames = { bananaShuffle: BananaShuffleScene, vineSwing: VineSwingScene, raftRun: RaftRunScene, starSeal: StarSealScene };
  wk.createBoss = (runner) => new BananaEncounter(runner);
}
// ── วิ่งต่อเนื่องด่าน 1–5 ไม่มีหน้าสรุปคั่น (stage-journey.js) ──
// ลองแมพจากหน้าออกแบบ (TRYING) ยังจบทีละด่านแบบเดิม
async function loadJourney() {
  if (TRYING || wk.journey) return;
  const [{ StageJourney }, { BANANA_JOURNEY }, { createJourneyUI }] = await Promise.all([import('./stage-journey.js'), import('./weekly-journey-banana.js'), import('./journey-ui.js')]);
  if (wk.journey) return;
  wk.ui = createJourneyUI(stageEl, {
    onOk: goHome,
    onPause(on) { if (on ? !game.pause() : !game.resume()) return; if (on) { killSfx(); stopMusic(); } else startMusic(); },
    onReplay: (save) => runWeek(game.weekly.week, save),
    onQuit: () => game.finishWeekly('quit'),
  });
  wk.ui.root.hidden = true;
  wk.journey = new StageJourney(game, { theme: BANANA_JOURNEY, onSave: saveWeekly, onFinal: (sum) => wk.ui.showFinal(sum, { skin: getFishSkin() }) });
}
/** เตรียมทุกอย่างของด่านที่จะเล่น (โค้ดโหมดบอส + ภาพของด่านนั้น) — เรียกซ้ำได้ ของที่มีแล้วไม่โหลดใหม่ */
async function prepWeekly(week, saved) {
  { const L = week.previewAdventure.stages; preloadTrack(stageById((L[saved?.index ?? 0] || L[0]).scene)?.track); }      // เพลงของด่านที่จะเล่น — ไม่ต้องรอให้มาครบก่อนเริ่มวิ่ง
  await Promise.all([loadWeeklyParts(), loadJourney()]);
  const i = saved?.index ?? 0;
  if (wk.journey) await wk.journey.open(i < week.previewAdventure.stages.length ? i : 0);
}
/** เริ่มวิ่งด่านที่ค้างไว้ — ภาพของด่านนั้นอาจถูกทิ้งไปแล้ว (คืนหน่วยความจำ) จึงเตรียมให้ครบก่อนเสมอ */
async function runWeek(week, saved) {
  if (wk.starting) return;
  wk.starting = true;
  try { await prepWeekly(week, saved); startRun(week, saved); } catch {
    if (game.weekly && !game.weekly.outcome) game.finishWeekly('quit');
    document.getElementById('weeklyResultNote').textContent = 'เปิดด่านไม่ได้ ลองอีกครั้ง';
  } finally { wk.starting = false; }
}
/** ต่อ/ถอดโหมดวิ่งต่อเนื่องออกจากเกม (วิ่งปกติกับหน้าแรกต้องไม่มี) */
function useJourney(on) {
  const J = on && !TRYING ? wk.journey : null;
  if (game.journey && game.journey !== J) game.journey.close();
  game.journey = J || null;
  if (wk.ui) { wk.ui.hideFinal(); wk.ui.root.hidden = !J; }
}
function closeWeekly() {
  const back = wk.from || modePanel;
  swapPanel(weeklyPanel, back);
  requestAnimationFrame(back === archPanel ? paintArchive : paintBossCard);
}
document.getElementById('modeBoss').addEventListener('click', () => { unlockAudio(); sfx.fish(); openWeekly(currentWeek(), modePanel); });
document.getElementById('wkClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); closeWeekly(); });
document.getElementById('wkGo').addEventListener('click', async (event) => {
  if (weeklyPreview && wk.week?.previewAdventure) {
    const week = wk.week, button = event.currentTarget;
    button.disabled = true;
    try {
      const wait = setTimeout(() => setMsg(document.getElementById('wkMsg'), 'กำลังเตรียมด่าน…'), 300);   // เตรียมไว้แล้ว = เข้าเลย ไม่ต้องขึ้นข้อความ
      try { await prepWeekly(week, loadWeekly(week)); } finally { clearTimeout(wait); }
      if (wk.week === week && !weeklyPanel.classList.contains('hidden')) startRun(week, loadWeekly(week));
    } catch {
      setMsg(document.getElementById('wkMsg'), 'เปิดสนามบอสไม่ได้ · ลองอีกครั้ง');
    } finally {
      button.disabled = false;
    }
    return;
  }
  unlockAudio(); sfx.fish();
  // ห้องเลี้ยงเต็ม 5 ตัว (ยังไม่สรุปแรงค์) = ไปช่วยน้องจากบอสไม่ได้ จนกว่าน้องจะโตเหลือ 4 ตัว — กันดองน้อง (ผู้ใช้ 3 ธ.ค. 2026)
  reloadCats();
  if (bossBlocked()) { setMsg(document.getElementById('wkMsg'), `ห้องเลี้ยงน้องเต็ม ${ROOM_SLOTS} ตัวแล้ว · ยังไปช่วยน้องจากบอสไม่ได้\nรอน้องโตจนสรุปแรงค์ให้เหลือ ${ROOM_SLOTS - 1} ตัวก่อนนะ`); return; }
  // หน้าเตรียมพร้อม (เลือก/แต่งน้องก่อนวิ่ง) ยังไม่ได้ออกแบบ + ยังไม่มีโหมดบอสในเกม
  if (!WEEKLY.ready) { setMsg(document.getElementById('wkMsg'), 'หน้าเตรียมพร้อมกำลังจะมา — เร็ว ๆ นี้!'); return; }
});
document.getElementById('wkAgain').addEventListener('click', async () => {
  unlockAudio(); sfx.fish();
  if (!await askWeeklyFresh()) return;
  clearWeekly();
  openWeekly(wk.week, wk.from);
});
addEventListener('resize', () => { wk.rb = null; if (!weeklyPanel.classList.contains('hidden')) paintWeeklyStatic(); });
document.getElementById('modeMore').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  document.querySelector('#modePanel .md-sec').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
addEventListener('resize', () => { if (!modePanel.classList.contains('hidden')) paintBossCard(); });
document.getElementById('startBtn').addEventListener('click', () => {
  unlockAudio(); startMusic(); sfx.fish();
  showModes(true);
});
document.getElementById('modeBack').addEventListener('click', () => { unlockAudio(); sfx.fish(); showModes(false); });
document.getElementById('modeAdventure').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  buildStageGrid();
  swapPanel(modePanel, stagePanel);
});
// เลือกด่านเสร็จ กลับไปหน้าเลือกโหมด (การ์ดโหมดโชว์ด่านที่เพิ่งเลือก)
document.getElementById('stageBack').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  paintModeCard();
  swapPanel(stagePanel, modePanel);
});
document.getElementById('stageGo').addEventListener('click', showIntro);
const modeBgArt = makeSoftBg(document.getElementById('modeBg'),
  () => !modePanel.classList.contains('hidden'), 'sky', 12);
new MutationObserver(() => modeBgArt.kick()).observe(modePanel, { attributes: true, attributeFilter: ['class'] });

// ── แผนที่โลกเหมียว (ผู้ใช้ 7 พ.ย. 2026 — ผังร่างของผู้ใช้ · ภาพ src/render/world-map.js) ──
// ภาพนิ่งวาดครั้งเดียวต่อขนาดจอ (เป็นแผ่น ๆ) · ชั้นสด 30 ภาพ/วิ เฉพาะตอนแผนที่เปิดอยู่
// ป้ายชื่อโซน = ปุ่ม HTML วางตามพิกัดเดียวกับภาพ · กดบนพื้นที่โซนก็ได้ (ไฮไลต์ป้ายตามเมาส์บนคอม)
// แผนที่กว้างกว่าจอ (ผู้ใช้ 7 พ.ย. รอบ 3: "ไม่ต้องหวงพื้นที่ อนาคตแผนที่จะเลื่อนไปทางขวาได้") — สูงพอดีจอ เลื่อนซ้าย-ขวา
//   ลากด้วยนิ้ว/เมาส์ (ปล่อยแล้วไหลต่อ) · ล้อเมาส์ · ลูกศรทองสองข้าง · ปุ่มลูกศรบนคีย์บอร์ด · เปิดครั้งแรกให้หน้าแรกอยู่กลางจอ
//   ภาพนิ่งแบ่งเป็นแผ่นกว้าง WM_TILE พิกเซลจริง วาดเมื่อต้องใช้ (แผ่นที่เหลือวาดตอนว่าง) — ไม่ต้องมีผ้าใบยักษ์ผืนเดียว
const wm = {
  raf: 0, last: 0, key: '', fit: null, k: 1, H: 0, tiles: new Map(), tileQ: 0,
  camX: null, cam: 0, labCam: null, vel: 0, target: null, drag: null, dragEndT: 0,
  hover: null, hot: null, t0: performance.now(), pops: new Map(),
};
// ── เอาเมาส์ชี้โซน (คอม) → ของเด่นในโซนเด้งขึ้นทีละชิ้นเป็นคลื่น ค้างตัวโตนิด ๆ จนเอาเมาส์ออกแล้วยุบกลับ ──
// pops: โซน → { on: เวลาเริ่มชี้, off: เวลาเลิกชี้ | null } (มิลลิวินาที)
const WM_POP_GAP = 0.045;   // วินาที ห่างกันต่อชิ้น (คลื่นซ้าย → ขวา)
function wmPopIn(u) {
  if (u <= 0) return { k: 1, hp: 0, sq: 0 };
  return {
    k: 1 + 0.05 * (1 - Math.exp(-7 * u) * Math.cos(16 * u)),
    hp: u < 0.3 ? Math.sin(Math.PI * u / 0.3) : 0,
    sq: u >= 0.3 && u < 0.46 ? Math.sin(Math.PI * (u - 0.3) / 0.16) : 0,
  };
}
function wmPopAt(now, zone, i) {
  const p = wm.pops.get(zone);
  if (!p) return null;
  const d = i * WM_POP_GAP;
  if (p.off == null) { const u = (now - p.on) / 1000 - d; return u > 0 ? wmPopIn(u) : null; }
  const a = wmPopIn((p.off - p.on) / 1000 - d), v = (now - p.off) / 1000;
  const k = 1 + (a.k - 1) * Math.exp(-9 * v), hp = a.hp * Math.exp(-14 * v);
  return k - 1 < 0.002 && hp < 0.01 ? null : { k, hp, sq: 0 };
}
/** ยังมีโซนกำลังเด้ง/ยุบอยู่ไหม (ช่วงนี้วาดเต็มจังหวะจอให้ลื่น) · ล้างโซนที่ยุบจบแล้ว */
function wmPopping(now) {
  let busy = false;
  for (const [z, p] of wm.pops) {
    if (p.off == null && p.until && now >= p.until) p.off = p.until;   // เด้งจากการแตะ (มือถือ) หมดเวลาแล้วยุบเอง
    if (p.off == null) { if (now - p.on < 1700) busy = true; }
    else if (now - p.off < 700) busy = true;
    else wm.pops.delete(z);
  }
  return busy;
}
const WM_TILE = 1024;
const wmCanvas = document.getElementById('wmCanvas');
const wmPop = mapPanel.querySelector('.wm-pop');
const wmPrev = document.getElementById('wmPrev');
const wmNext = document.getElementById('wmNext');
const wmBase = () => Math.round(WORLD_EXT.x0 * wm.k);
const wmTileCount = () => Math.ceil((Math.round(WORLD_EXT.x1 * wm.k) - wmBase()) / WM_TILE);
/** แผ่นภาพนิ่งแผ่นที่ i — ทุกแผ่นวาดฉากชุดเดียวกัน (WORLD_EXT) แค่เลื่อนจุดเริ่ม ลายจึงต่อกันสนิท */
function wmTile(i) {
  let cv = wm.tiles.get(i);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = WM_TILE; cv.height = wm.H;
    const g = cv.getContext('2d');
    g.setTransform(wm.k, 0, 0, wm.k, -wmBase() - i * WM_TILE, 0);
    drawWorldStatic(g, WORLD_EXT);
    wm.tiles.set(i, cv);
  }
  return cv;
}
const wmMoving = () => !!wm.drag?.moved || Math.abs(wm.vel) > 0.004 || wm.target != null;
/** วาดแผ่นที่ยังไม่มีทีละแผ่นตอนว่าง (ไม่วาดระหว่างกำลังเลื่อน — กันสะดุด) */
function wmWarmTiles() {
  clearTimeout(wm.tileQ);
  wm.tileQ = setTimeout(() => {
    if (mapPanel.classList.contains('hidden') || !wm.fit) return;
    if (wmMoving()) { wmWarmTiles(); return; }
    for (let i = 0; i < wmTileCount(); i++) if (!wm.tiles.has(i)) { wmTile(i); wmWarmTiles(); return; }
  }, 80);
}
function wmKick() { if (!wm.raf && !mapPanel.classList.contains('hidden')) wm.raf = requestAnimationFrame(wmFrame); }
function wmFrame(now) {
  wm.raf = 0;
  if (mapPanel.classList.contains('hidden')) return;
  wm.raf = requestAnimationFrame(wmFrame);
  // นิ่ง = 30 ภาพ/วิ · กำลังเลื่อน = เต็มจังหวะจอ (ลากลื่น)
  if (!wmMoving() && !wmPopping(now) && now - wm.last < 1000 / 30 - 1.5) return;
  const dt = Math.min(50, now - (wm.last || now));
  wm.last = now;
  const cw = wmCanvas.clientWidth, ch = wmCanvas.clientHeight;
  if (!cw || !ch) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(cw * dpr), H = Math.round(ch * dpr);
  if (wm.key !== W + 'x' + H) {
    // ขนาดจอเปลี่ยน: จุดกลางจอเดิมยังอยู่กลางจอ · เปิดครั้งแรก = หน้าแรกอยู่กลางจอ
    const mid = wm.fit && wm.camX != null ? wm.camX + wm.fit.viewW / 2 : HOME_X;
    wm.key = W + 'x' + H;
    wm.fit = fitWorld(cw, ch);
    wm.k = dpr * wm.fit.s;
    wm.H = H;
    wm.tiles.clear();
    wm.camX = clampCam(mid - wm.fit.viewW / 2, wm.fit.viewW);
    wm.target = null; wm.vel = 0; wm.labCam = null;
    wmCanvas.width = W; wmCanvas.height = H;
    wmWarmTiles();
  }
  const { viewW } = wm.fit;
  if (!wm.drag?.moved) {
    if (wm.target != null) {
      const d = wm.target - wm.camX;
      wm.camX += d * Math.min(1, dt * 0.012);
      if (Math.abs(d) < 0.5) { wm.camX = wm.target; wm.target = null; }
    } else if (Math.abs(wm.vel) > 0.004) {
      wm.camX += wm.vel * dt;
      wm.vel *= Math.pow(0.94, dt / 16.7);
      const cl = clampCam(wm.camX, viewW);
      if (cl !== wm.camX) { wm.camX = cl; wm.vel = 0; }
    }
  }
  wm.camX = clampCam(wm.camX, viewW);
  // ตำแหน่งกล้องลงตัวที่พิกเซลจริง — แผ่นภาพนิ่งกับชั้นสดตรงกันพอดี ไม่เบลอ
  const camPx = Math.round(wm.camX * wm.k);
  wm.cam = camPx / wm.k;
  const c = wmCanvas.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  const base = wmBase(), n = wmTileCount();
  for (let i = Math.max(0, Math.floor((camPx - base) / WM_TILE)); i < n; i++) {
    const x = base + i * WM_TILE - camPx;
    if (x >= W) break;
    c.drawImage(wmTile(i), x, 0);
  }
  c.setTransform(wm.k, 0, 0, wm.k, -camPx, 0);
  if (wm.hot !== wm.hover) {
    if (wm.hot && wm.pops.get(wm.hot)?.off == null) wm.pops.get(wm.hot).off = now;
    if (wm.hover) {
      // ชี้ซ้ำตอนยังยุบไม่จบ: เริ่มเด้งใหม่ (ไม่กระตุก — ยุบเหลือนิดเดียวแล้ว หรือยังโตอยู่ก็เด้งต่อ)
      wm.pops.set(wm.hover, { on: now, off: null });
    }
  }
  drawWorldLive(c, (now - wm.t0) / (1000 / 60), WORLD_EXT, {
    drawCat: (cc, x, fy, k, t) => drawCatAuto(cc, x, fy, k, getSkin(), t),
    pop: wm.pops.size ? (zone, i) => wmPopAt(now, zone, i) : null,
  });
  if (wm.labCam !== wm.cam) { wm.labCam = wm.cam; placeWmLabels(); }
  wmPrev.classList.toggle('off', wm.cam <= clampCam(-1e9, viewW) + 1);
  wmNext.classList.toggle('off', wm.cam >= clampCam(1e9, viewW) - 1);
  if (wm.hot !== wm.hover) {
    wm.hot = wm.hover;
    for (const b of document.getElementById('wmLabels').children) b.classList.toggle('hot', b.dataset.zone === wm.hover);
  }
}
/** ป้ายชื่อโซน (สร้างครั้งแรก แล้วจัดตำแหน่งตามกล้อง/ขนาดจอ) */
function placeWmLabels() {
  const box = document.getElementById('wmLabels');
  if (!box.children.length) {
    for (const z of ZONES) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wm-label wm-' + z.act;
      b.dataset.zone = z.id;
      b.innerHTML = '<b></b><small></small>';
      b.querySelector('b').textContent = z.name;
      b.querySelector('small').textContent = z.sub;
      b.addEventListener('click', () => { if (!wmJustDragged()) wmAct(z, b); });
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !wm.drag?.moved) wm.hover = z.id; });
      b.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && wm.hover === z.id) wm.hover = null; });
      box.appendChild(b);
    }
  }
  const { s } = wm.fit;
  for (const b of box.children) {
    const z = ZONES.find((q) => q.id === b.dataset.zone);
    b.style.left = ((z.label[0] - wm.cam) * s) + 'px';
    b.style.top = (z.label[1] * s) + 'px';
  }
}
/** เพิ่งลากแผนที่จบ — คลิกที่ตามมาไม่นับเป็นการกดโซน */
const wmJustDragged = () => performance.now() - wm.dragEndT < 300;
/** จุดบนจอ → โซน */
function wmZoneAt(e) {
  if (!wm.fit) return null;
  const r = wmCanvas.getBoundingClientRect();
  return zoneAt((e.clientX - r.left) / wm.fit.s + wm.cam, (e.clientY - r.top) / wm.fit.s);
}
// ── ลากเลื่อนแผนที่ (นิ้ว/เมาส์) — ขยับเกิน 6 px ถึงนับเป็นลาก ไม่งั้นเป็นการกด ──
wmPop.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (e.target.closest('.backbtn, .wm-nav')) return;
  wm.drag = { id: e.pointerId, x0: e.clientX, cam0: wm.camX, moved: false, lx: e.clientX, lt: e.timeStamp, v: 0 };
  wm.vel = 0;
  wm.target = null;
});
wmPop.addEventListener('pointermove', (e) => {
  const d = wm.drag;
  if (d && e.pointerId === d.id) {
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      try { wmPop.setPointerCapture(e.pointerId); } catch { /* ไม่เป็นไร */ }
      wmPop.classList.add('dragging');
      wm.hover = null;
    }
    if (d.moved && wm.fit) {
      wm.camX = clampCam(d.cam0 - dx / wm.fit.s, wm.fit.viewW);
      const dt = e.timeStamp - d.lt;
      if (dt > 0) { d.v = 0.7 * (-(e.clientX - d.lx) / dt / wm.fit.s) + 0.3 * d.v; d.lx = e.clientX; d.lt = e.timeStamp; }
      wmKick();
    }
    return;
  }
  if (e.pointerType === 'mouse' && !e.target.closest('.wm-label, .backbtn, .wm-nav')) {
    const z = wmZoneAt(e);
    wm.hover = z ? z.id : null;
    wmCanvas.style.cursor = z ? 'pointer' : '';
  }
});
function wmDragEnd(e) {
  const d = wm.drag;
  if (!d || e.pointerId !== d.id) return;
  wm.drag = null;
  if (!d.moved) return;
  wm.dragEndT = performance.now();
  wm.vel = e.timeStamp - d.lt < 90 ? d.v : 0;   // ปล่อยตอนยังปัดอยู่ = ไหลต่อแล้วค่อย ๆ หยุด
  wmPop.classList.remove('dragging');
  wmKick();
}
wmPop.addEventListener('pointerup', wmDragEnd);
wmPop.addEventListener('pointercancel', wmDragEnd);
wmPop.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !wm.drag) wm.hover = null; });
// ล้อเมาส์ / ทัชแพด = เลื่อนแนวนอน (ล้อแนวตั้งก็เลื่อนซ้าย-ขวา)
wmPop.addEventListener('wheel', (e) => {
  if (!wm.fit) return;
  e.preventDefault();
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  const px = e.deltaMode === 1 ? d * 32 : e.deltaMode === 2 ? d * wmCanvas.clientWidth : d;
  wm.vel = 0;
  wm.target = clampCam((wm.target ?? wm.camX) + px / wm.fit.s, wm.fit.viewW);
  wmKick();
}, { passive: false });
/** เลื่อนแผนที่ไปทาง dir (−1 ซ้าย · 1 ขวา) เป็นสัดส่วนของความกว้างจอ */
function wmGlide(dir) {
  if (!wm.fit) return;
  wm.vel = 0;
  wm.target = clampCam((wm.target ?? wm.camX) + dir * wm.fit.viewW, wm.fit.viewW);
  wmKick();
}
wmPrev.addEventListener('click', () => { unlockAudio(); wmGlide(-0.6); });
wmNext.addEventListener('click', () => { unlockAudio(); wmGlide(0.6); });
window.addEventListener('keydown', (e) => {
  if (mapPanel.classList.contains('hidden')) return;
  if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { e.preventDefault(); wmGlide(e.code === 'ArrowLeft' ? -0.35 : 0.35); }
});
wmCanvas.addEventListener('click', (e) => {
  if (wmJustDragged()) return;
  const z = wmZoneAt(e);
  if (z) wmAct(z, document.querySelector(`#wmLabels [data-zone="${z.id}"]`));
});
let wmToastTimer = 0;
function wmToast(text) {
  const el = document.getElementById('wmToast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(wmToastTimer);
  wmToastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}
/** กดโซน: เมือง = ไปหน้าเมือง · ปราสาท/ดินแดนปริศนา = เร็ว ๆ นี้ · ดินแดนใหม่ = วาปไปหน้ารอ · หน้าแรก = ปิดแผนที่ */
/**
 * แตะ/คลิกเลือกโซน → ของในโซนเด้ง + ออร่าล้อมรอบก่อน (มือถือไม่มีเมาส์ชี้ เห็นตอนเลือกแทน) แล้วค่อยไป
 * โซนที่พาไปหน้าอื่นรอให้เห็นท่าเด้งแป๊บหนึ่ง · กดรัว ๆ ระหว่างรอไม่นับซ้ำ
 */
function wmAct(z, el) {
  const now = performance.now(), p = wm.pops.get(z.id);
  if (!(p && p.off == null && !p.until)) wm.pops.set(z.id, { on: now, off: null, until: now + 1300 });
  else p.until = 0;   // เมาส์ชี้อยู่แล้ว (เด้งค้างอยู่) — ไม่เริ่มใหม่
  wmKick();
  unlockAudio();   // ต้องอยู่ในจังหวะกดจริง (iOS) — ไม่ใช่ใน setTimeout
  if (z.act !== 'town' && z.act !== 'castle' && !wm.actT) sfx.fish();   // เสียงตอบทันทีที่แตะ
  if (z.act === 'soon') { wmActNow(z, el); return; }
  if (wm.actT) return;
  wm.actT = setTimeout(() => { wm.actT = 0; if (!mapPanel.classList.contains('hidden')) wmActNow(z, el); }, 420);
}
function wmActNow(z, el) {
  unlockAudio();
  if (z.act === 'town') { goTown('town', el); return; }
  if (z.act === 'castle') { goTown('hall', el); return; }   // ปราสาทชั้น 1 (โถงต้อนรับ)
  if (z.act === 'home') showMap(false);
  else if (z.act === 'soon') wmToast(z.msg);
  else if (z.act === 'wild') goWild(el);
}

// ── หน้ารอของดินแดนใหม่ ──
const wildPanel = document.getElementById('wildPanel');
const wildCanvas = document.getElementById('wildCanvas');
const wild = { raf: 0, last: 0, t0: performance.now() };
function wildFrame(now) {
  wild.raf = 0;
  if (wildPanel.classList.contains('hidden')) return;
  wild.raf = requestAnimationFrame(wildFrame);
  if (now - wild.last < 1000 / 30 - 1.5) return;
  wild.last = now;
  const cw = wildCanvas.clientWidth, ch = wildCanvas.clientHeight;
  if (!cw || !ch) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(cw * dpr), H = Math.round(ch * dpr);
  if (wildCanvas.width !== W || wildCanvas.height !== H) { wildCanvas.width = W; wildCanvas.height = H; }
  const c = wildCanvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawWildScene(c, cw, ch, (now - wild.t0) / (1000 / 60));
}
/** ม่านอุ้งเท้าปิดจอจากจุด el (null = กลางจอ) → สลับหน้า → เปิดม่าน */
function pawSwap(el, swap) {
  const wipe = document.getElementById('roomWipe');
  if (el) {
    const r = el.getBoundingClientRect();
    const st = wipe.parentElement.getBoundingClientRect();
    wipe.style.setProperty('--wx', ((r.left + r.width / 2 - st.left) / st.width * 100) + '%');
    wipe.style.setProperty('--wy', ((r.top + r.height / 2 - st.top) / st.height * 100) + '%');
    wipe.className = 'room-wipe in';
  } else wipe.className = 'room-wipe in-center';
  setTimeout(() => {
    swap();
    wipe.className = el ? 'room-wipe out' : 'room-wipe out-box';
    setTimeout(() => { wipe.className = 'room-wipe'; }, 560);
  }, 460);
}
function goWild(el) {
  pawSwap(el, () => {
    mapPanel.classList.add('hidden');
    wildPanel.classList.remove('hidden');
    if (!wild.raf) wild.raf = requestAnimationFrame(wildFrame);
  });
}
function backFromWild() {
  unlockAudio(); sfx.fish();
  pawSwap(null, () => {
    wildPanel.classList.add('hidden');
    showMap(true);
  });
}
document.getElementById('wildBack').addEventListener('click', backFromWild);
document.getElementById('wildToMap').addEventListener('click', backFromWild);

function showMap(on) {
  mapPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on && !wm.raf) wm.raf = requestAnimationFrame(wmFrame);
}
/** ไปหน้าเมือง: ม่านอุ้งเท้าขยายจากปุ่มที่กด แล้วเปลี่ยนหน้า · spot = 'castle' เริ่มยืนหน้าปราสาท */
let goingTown = false;
function goTown(spot, fromEl, room = '') {
  if (goingTown) return;
  goingTown = true;
  unlockAudio(); sfx.fish();
  const wipe = document.getElementById('roomWipe');
  const r = fromEl?.getBoundingClientRect();
  const st = wipe.parentElement.getBoundingClientRect();
  // ปุ่มที่ซ่อนอยู่ (ห้องเลี้ยงลูกแมว/บ้านของฉัน — ไปทางปุ่มดาวรุ้งแทนแล้ว แต่หน้ารวมเมนู/ทางลัดยังกด) ไม่มีขนาด → ม่านเริ่มกลางจอ
  const has = r && r.width > 0;
  wipe.style.setProperty('--wx', has ? ((r.left + r.width / 2 - st.left) / st.width * 100) + '%' : '50%');
  wipe.style.setProperty('--wy', has ? ((r.top + r.height / 2 - st.top) / st.height * 100) + '%' : '50%');
  wipe.className = 'room-wipe in';
  const q = new URLSearchParams();
  if (spot === 'castle' || spot === 'hall' || spot === 'home' || spot === 'nursery') q.set('spot', spot);
  if (room) q.set('room', room);   // ห้องส่วนตัวรหัส 4 หลัก (หน้าเลือกห้องปราสาทออนไลน์)
  setTimeout(() => { location.href = './town.html' + (q.size ? '?' + q : ''); }, 460);
}
document.getElementById('btnMap').addEventListener('click', () => { unlockAudio(); startMusic(); sfx.fish(); showMap(true); });
// บ้านของฉัน (ผู้ใช้ 14 พ.ย. 2026) — ห้องนอน + ห้องเลี้ยงน้องในปราสาท (หน้าเมือง ?spot=home)
document.getElementById('btnMyHome').addEventListener('click', (e) => goTown('home', e.currentTarget));
// บ้านลูกเหมียว = ห้องเลี้ยงแมวแบบใหม่ในปราสาท (ผู้ใช้ 14 พ.ย. 2026 "เปลี่ยนเป็นอันใหม่") — ดักก่อนตัวเปิดห้องเก่าใน catroom-ui.js
document.getElementById('btnHomeBox').addEventListener('click', (e) => {
  e.stopImmediatePropagation();
  unlockAudio(); startMusic();
  goTown('nursery', e.currentTarget);
}, { capture: true });
document.getElementById('mapBack').addEventListener('click', () => { unlockAudio(); sfx.fish(); showMap(false); });
// กลับมาจากหน้าเมืองด้วยปุ่มย้อนกลับของเบราว์เซอร์ (หน้าเดิมจากแคช) — ม่านต้องไม่ค้างปิดจอ
window.addEventListener('pageshow', (e) => {
  // หน้าเดิมจากแคชถือเงิน/ชุดก่อนเข้าเมือง (ในเมืองซื้อของและสุ่มกาช่าได้แล้ว) — โหลดใหม่ ไม่ให้ของเก่าถูกส่งขึ้นไปทับ
  if (e.persisted) { location.reload(); return; }
  goingTown = false;
  const wipe = document.getElementById('roomWipe');
  if (wipe.classList.contains('in')) wipe.className = 'room-wipe';
});
document.getElementById('siBack').addEventListener('click', () => {
  swapPanel(stageInfoPanel, stagePanel);
});
document.getElementById('btnStash').addEventListener('click', () => {
  unlockAudio(); startMusic();
  // เปิดจากล็อบบี้ต้องเจอแมวน้อยก่อนเสมอ ไม่ใช่หมวดที่ค้างไว้รอบก่อน
  showStash(true, 'skin');
  // ครั้งแรกที่เห็นคลังน้องแมวแบบใหม่ — น้องส้มอธิบายเงาดำกับตัวหลัก
  catRoomUI.showTip('collection');
});
document.getElementById('stashBack').addEventListener('click', () => {
  showStash(false);
});

// ── ปุ่มสองใบในช่องพรีวิว ──
document.getElementById('stashUse').addEventListener('click', () => {
  unlockAudio();
  if (stashTab === 'skin') {
    const x = catEntryById(stashSel.skin);
    if (!x || x.kind === 'locked') return;
    // น้องที่ยังเลี้ยงอยู่ลงวิ่งไม่ได้ ปุ่มจึงเป็นทางลัดไปหาน้องที่บ้านแทน
    if (x.kind === 'raising') {
      sfx.fish();
      stashPanel.classList.add('hidden');
      openCatRoom(x.cat.id);
      return;
    }
    setSkin(x.id);
    sfx.potion();
    refreshHome();
    refreshStash();
    return;
  }
  if (stashTab === 'outfit') {
    const o = outfitById(stashSel.outfit);
    if (!o) return;
    // ยังไม่มีชุดนี้ = ปุ่มเปลี่ยนหน้าที่เป็นทางลัดไปตู้กาช่า ไม่ใช่กดแล้วเงียบ
    // (ท่าเดียวกับปุ่มในหน้ารายละเอียด — บอกทางแทนที่จะปิดทาง)
    if (!isOwned(o.id)) {
      sfx.fish();
      stashPanel.classList.add('hidden');
      showGacha(true, 'skin');
      return;
    }
    setOutfit(o.id);
    sfx.potion();
    refreshHome();
    refreshStash();
    return;
  }

  const t = treasureById(stashSel.treasure);
  if (!t) return;
  if (!ownsTreasure(t.id)) {
    sfx.fish();
    stashPanel.classList.add('hidden');
    showGacha(true, 'treasure');
    return;
  }
  const r = toggleEquip(t.id);
  if (!r.ok) {
    sfx.shieldBreak();
    setMsg(document.getElementById('outfitMsg'), r.reason, true);
    return;
  }
  sfx.potion();
  setMsg(document.getElementById('outfitMsg'), '');
  refreshEquipCount();
  paintStashIcon();
  refreshStash();
});

document.getElementById('stashMore').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  if (stashTab === 'skin') {
    const x = catEntryById(stashSel.skin);
    if (x?.cat) openCatStory(x.cat.id, stashPanel);
  } else if (stashTab === 'outfit') openOutfitDetail(stashSel.outfit);
  else openDetail(stashSel.treasure, stashPanel);
});

document.getElementById('tabStashSkin').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setStashTab('skin');
});
document.getElementById('tabStashKitten').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setStashTab('kitten');
});
document.getElementById('tabStashOutfit').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setStashTab('outfit');
});
document.getElementById('tabStashTreasure').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setStashTab('treasure');
});

// ══ ใส่รูปเป็นหน้าน้องแมว (Game Face) ══════════════════════
//
// ── ทำไมตัดรูปเก็บไว้ แทนที่จะเก็บรูปเต็มแล้วค่อยตัดตอนวาด ──
// หัวแมวในเกมกว้างแค่ 26px และถูกวาดใหม่ทุกเฟรม ถ้าเก็บรูปจากมือถือขนาด
// 4000x3000 ไว้ทั้งใบ เบราว์เซอร์ต้องย่อภาพนั้นลง 150 เท่าทุกเฟรมทุกที่ที่มีแมว
// ตัดเหลือ 256x256 ครั้งเดียวตอนบันทึก ที่เหลือคือการวาดสี่เหลี่ยมเล็ก ๆ
//
// ── ทำไมเก็บตำแหน่งเป็น "จุดบนรูปที่อยู่กึ่งกลางวง" ไม่ใช่มุมซ้ายบน ──
// เก็บเป็นมุมซ้ายบนก็ได้ แต่พอซูมแล้วสิ่งที่ผู้เล่นเล็งไว้จะเลื่อนหนีออกจากวง
// เพราะการซูมขยายออกจากมุม เก็บเป็นจุดกึ่งกลางแล้วซูมเข้า-ออกรอบจุดเดิมได้เลย

const createPanel = document.getElementById('createPanel');
const faceCropBox = document.getElementById('faceCrop');
const faceCanvas = document.getElementById('faceCanvas');
const faceZoom = document.getElementById('faceZoom');
const faceSaveBtn = document.getElementById('faceSave');

/** รูปต้นฉบับที่ผู้เล่นเพิ่งเลือก (ยังไม่ได้ตัด) */
let faceSrc = null;
/** จุดบนรูปต้นฉบับที่อยู่กึ่งกลางวงกลม หน่วยเป็นพิกเซลของรูปต้นฉบับ */
let faceCx = 0;
let faceCy = 0;
/** ตัวคูณซูม 1 = ด้านสั้นของรูปพอดีวงกลม */
let faceK = 1;
/** มุมเอียงของรูป (เรเดียน) — รูปจากมือถือที่ถ่ายตะแคงมาต้องหมุนกลับได้ */
let faceRot = 0;
const faceRotEl = document.getElementById('faceRot');

/** ผ้าใบที่ถือรูปตัดแล้ว ใช้ทั้งเป็นตัวอย่างสด ๆ และเป็นตัวที่จะบันทึกลงเครื่อง */
const faceOut = document.createElement('canvas');
faceOut.width = FACE_SIZE;
faceOut.height = FACE_SIZE;

/**
 * กันรูปเลื่อนจนหลุดออกนอกวง — ผู้เล่นจึงไม่มีทางตัดติดพื้นที่ว่างเปล่ามาได้
 * คิดทุกอย่างเป็นพิกเซลของรูปต้นฉบับ เพราะ faceCx/faceCy อยู่ในหน่วยนั้น
 */
function clampFace() {
  if (!faceSrc) return;
  const short = Math.min(faceSrc.naturalWidth, faceSrc.naturalHeight);
  // ── ทำไมต้องคูณด้วย |cos|+|sin| ──
  // กรอบที่ตัดเป็นสี่เหลี่ยม พอหมุนแล้วมุมทั้งสี่กวาดออกไปไกลกว่าตอนไม่หมุน
  // (ที่ 45 องศาไกลสุด = √2 เท่า) ถ้าไม่เผื่อ มุมรูปจะโผล่เป็นสามเหลี่ยมโปร่งใส
  const spread = Math.abs(Math.cos(faceRot)) + Math.abs(Math.sin(faceRot));
  const half = (short / faceK / 2) * spread;
  faceCx = Math.max(half, Math.min(faceSrc.naturalWidth - half, faceCx));
  faceCy = Math.max(half, Math.min(faceSrc.naturalHeight - half, faceCy));
}

/** วาดรูปที่ตัดแล้ว แล้วสะท้อนไปทั้งกรอบตัด ตัวอย่าง และตัวน้องทุกที่ในเกม */
function paintFace() {
  const c = faceOut.getContext('2d');
  c.clearRect(0, 0, FACE_SIZE, FACE_SIZE);
  if (faceSrc) {
    clampFace();
    const short = Math.min(faceSrc.naturalWidth, faceSrc.naturalHeight);
    const src = short / faceK;
    // ── ทำไมใช้ transform แทน drawImage แบบตัดชิ้น ──
    // drawImage เก้าอาร์กิวเมนต์ตัดได้แค่สี่เหลี่ยมที่ตรงกับแกน หมุนไม่ได้
    // ตั้ง transform ให้ "จุดที่ผู้เล่นเล็งไว้" ไปอยู่กลางผ้าใบผลลัพธ์พอดี
    // แล้ววาดรูปทั้งใบลงไป ส่วนที่เกินกรอบถูกตัดทิ้งเองโดยขอบผ้าใบ
    const k = FACE_SIZE / src;
    c.save();
    c.translate(FACE_SIZE / 2, FACE_SIZE / 2);
    c.rotate(faceRot);
    c.scale(k, k);
    c.translate(-faceCx, -faceCy);
    c.drawImage(faceSrc, 0, 0);
    c.restore();
  }

  const cc = faceCanvas.getContext('2d');
  cc.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
  if (faceSrc) cc.drawImage(faceOut, 0, 0, faceCanvas.width, faceCanvas.height);

  // ให้น้องทุกที่ในเกมลองใส่รูปนี้ให้ดูทันที โดยยังไม่บันทึกลงเครื่อง
  setDraft(faceSrc ? faceOut : null);

  paintMini(document.getElementById('facePreview'), 132,
    (x) => drawCatPose(x, 66, 116, 2, getSkin(), 60));
  refreshCreateIcon();

  faceCropBox.classList.toggle('has-img', Boolean(faceSrc));
  faceSaveBtn.disabled = !faceSrc;
  faceZoom.disabled = !faceSrc;
  faceRotEl.disabled = !faceSrc;
}

function refreshCreateIcon() {
  paintFitted(document.getElementById('createIcon'), 76, 0.96,
    (c) => drawCatFace(c, 38, 44, 1.8, getSkin()));
}

/** โหลดไฟล์ที่เลือก แล้วตั้งค่าเริ่มต้นเป็น "เต็มวง จัดกลาง" */
function loadFaceFile(file) {
  const msg = document.getElementById('faceMsg');
  if (!file) return;
  if (!/^image\//.test(file.type)) {
    setMsg(msg, 'ไฟล์นี้ไม่ใช่รูปภาพ', true);
    return;
  }
  setMsg(msg, 'กำลังเปิดรูป...');
  const url = URL.createObjectURL(file);
  const el = new Image();
  el.onload = () => {
    // ปล่อย URL ทันทีที่รูปเข้าหน่วยความจำแล้ว ไม่งั้นทุกรูปที่ลองจะค้างอยู่หมด
    URL.revokeObjectURL(url);
    faceSrc = el;
    faceK = 1;
    faceRot = 0;
    faceRotEl.value = '0';
    faceCx = el.naturalWidth / 2;
    faceCy = el.naturalHeight / 2;
    faceZoom.value = '100';
    setMsg(msg, 'ลากรูปเพื่อเลื่อน เลื่อนแถบเพื่อซูม แล้วกด "ใช้รูปนี้"');
    paintFace();
  };
  el.onerror = () => {
    URL.revokeObjectURL(url);
    setMsg(msg, 'เปิดรูปนี้ไม่ได้ ลองรูปอื่นดูนะ', true);
  };
  el.src = url;
}

// ── ลากเพื่อเลื่อนรูป ──
// pointer event ตัวเดียวคุมทั้งเมาส์และนิ้ว ไม่ต้องเขียนสองชุด
let faceDrag = null;
faceCropBox.addEventListener('pointerdown', (e) => {
  if (!faceSrc) return;
  faceCropBox.setPointerCapture(e.pointerId);
  faceCropBox.classList.add('dragging');
  faceDrag = { x: e.clientX, y: e.clientY };
});
faceCropBox.addEventListener('pointermove', (e) => {
  if (!faceDrag || !faceSrc) return;
  // แปลงระยะที่นิ้วลากบนจอ เป็นระยะบนรูปต้นฉบับ
  // ตัวคูณคือ "กี่พิกเซลจอต่อหนึ่งพิกเซลรูป" ซึ่งเปลี่ยนตามทั้งซูมและขนาดกรอบจริง
  const short = Math.min(faceSrc.naturalWidth, faceSrc.naturalHeight);
  const perPx = faceCropBox.clientWidth / (short / faceK);
  // ── ทำไมต้องหมุนทิศที่ลากด้วย ──
  // รูปถูกหมุนก่อนแสดง การลากขึ้นบนบนหน้าจอจึงไม่ได้แปลว่า "ขึ้นบน" ของรูปต้นฉบับ
  // ต้องหมุนเวกเตอร์การลากกลับด้วยมุมเดียวกัน ไม่งั้นลากซ้ายแล้วรูปเลื่อนเฉียง
  const dx = (e.clientX - faceDrag.x) / perPx;
  const dy = (e.clientY - faceDrag.y) / perPx;
  const cs = Math.cos(faceRot), sn = Math.sin(faceRot);
  faceCx -= dx * cs + dy * sn;
  faceCy -= -dx * sn + dy * cs;
  faceDrag = { x: e.clientX, y: e.clientY };
  paintFace();
});
for (const ev of ['pointerup', 'pointercancel']) {
  faceCropBox.addEventListener(ev, () => {
    faceDrag = null;
    faceCropBox.classList.remove('dragging');
  });
}

/**
 * ซูมต่ำสุดที่ยังไม่เห็นมุมโหว่ ณ มุมเอียงปัจจุบัน
 *
 * กรอบตัดเป็นสี่เหลี่ยม พอหมุนแล้วมันกวาดพื้นที่กว้างกว่าเดิม (|cos|+|sin| เท่า,
 * สูงสุด √2 ที่ 45 องศา) ถ้าซูมยังเป็น 1 อยู่ กรอบจะเลยขอบรูปไปทั้งสี่มุม
 * แล้วได้สามเหลี่ยมโปร่งใสติดมาด้วย — วัดแล้วที่ 45 องศาโหว่ไป 29,874 พิกเซล
 *
 * บังคับซูมขึ้นให้พอดีแทนที่จะปล่อยให้โหว่ เป็นท่าเดียวกับแอปตัดรูปทั่วไป
 */
function minZoom() {
  return Math.abs(Math.cos(faceRot)) + Math.abs(Math.sin(faceRot));
}

/** ตั้งซูมโดยไม่ให้ต่ำกว่าที่มุมเอียงตอนนี้ต้องการ แล้วซิงก์แถบเลื่อนให้ตรง */
function setZoom(k) {
  faceK = Math.max(minZoom(), k);
  faceZoom.value = String(Math.round(faceK * 100));
}

faceZoom.addEventListener('input', () => {
  setZoom(Number(faceZoom.value) / 100);
  paintFace();
});

faceRotEl.addEventListener('input', () => {
  faceRot = Number(faceRotEl.value) * Math.PI / 180;
  setZoom(faceK);   // เอียงมากขึ้นแล้วซูมเดิมอาจไม่พอ ดันขึ้นให้อัตโนมัติ
  paintFace();
});

document.getElementById('faceOpen').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  document.getElementById('facePick').click();
});
document.getElementById('facePick').addEventListener('change', (e) => {
  loadFaceFile(e.target.files[0]);
  // ล้างค่าไว้ ไม่งั้นเลือกไฟล์ชื่อเดิมซ้ำอีกรอบจะไม่ยิง change ให้
  e.target.value = '';
});

document.getElementById('faceSave').addEventListener('click', () => {
  const msg = document.getElementById('faceMsg');
  if (!faceSrc) return;
  unlockAudio(); sfx.fish();
  // JPEG ไม่ใช่ PNG — รูปถ่ายเป็นภาพต่อเนื่อง PNG จะใหญ่กว่าราว 8-10 เท่า
  // โดยได้ช่องโปร่งใสมาซึ่งเราไม่ใช้ (ตัดเป็นวงกลมตอนวาดอยู่แล้ว)
  const url = faceOut.toDataURL('image/jpeg', 0.86);
  if (saveFace(url)) {
    setDraft(null);   // ของจริงถูกบันทึกแล้ว ตัวอย่างไม่ต้องค้างทับอีก
    sfx.upWin();
    setMsg(msg, 'ใส่รูปให้น้องเรียบร้อย!');
  } else {
    sfx.upFail();
    setMsg(msg, 'ที่เก็บในเครื่องเต็ม ลองล้างข้อมูลเว็บก่อนนะ', true);
  }
  paintFace();
  refreshHome();
});

document.getElementById('faceOff').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  faceSrc = null;
  setDraft(null);
  clearFace();
  faceZoom.value = '100';
  faceRot = 0;
  faceRotEl.value = '0';
  setMsg(document.getElementById('faceMsg'), 'เอารูปออกแล้ว น้องกลับมาหน้าเดิม');
  paintFace();
  refreshHome();
});

/**
 * เปิด/ปิดหน้าใส่รูป
 *
 * ปิดเมื่อไหร่ต้องล้างตัวอย่างที่ยังไม่บันทึกทุกครั้ง ไม่งั้นน้องจะค้างรูปที่
 * ผู้เล่นเลือกแล้วเปลี่ยนใจ แล้วรูปนั้นจะหายไปเองตอนรีเฟรชหน้าเพราะไม่ได้ถูกเก็บ
 * ซึ่งอ่านเป็นบั๊คมากกว่าเป็นการยกเลิก
 */
function showFace(on) {
  faceSrc = null;
  faceRot = 0;
  faceRotEl.value = '0';
  // สลับกับหน้าล็อบบี้โดยตรง ใช้ท่าเดียวกับหน้าสมบัติ/ชุด
  //
  // เคยใช้ showPanel() ซึ่งเรียก closeAllPanels() ที่ปิด "ทุกแผงรวมทั้งล็อบบี้"
  // ตอนเปิดจึงไม่มีปัญหา แต่ตอนกดกลับมันแค่ซ่อนหน้านี้ ไม่มีใครเปิดล็อบบี้คืนให้
  // ผลคือเหลือแต่ฉากหน้าแรกเปล่า ๆ ไม่มีปุ่มอะไรเลย และปุ่มหยุดก็กดไม่ติด
  // เพราะเกมยังเป็นสถานะ READY ซึ่งไม่มีรอบเล่นให้หยุด
  if (!on) setDraft(null);
  // ปิดแผงแล้วต้องคืนจากโหมดเต็มจอเสมอ ไม่งั้นเปิดกลับมาครั้งหน้าจะค้างอยู่โหมดนั้น
  // ทั้งที่ผู้เล่นตั้งใจกดเข้ามาดูหน้าปกติ
  if (!on) createPanel.classList.remove('paint-full');
  createPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);

  if (on) {
    faceZoom.value = '100';
    setMsg(document.getElementById('faceMsg'),
      hasFace() ? 'ตอนนี้น้องใส่รูปอยู่ เลือกรูปใหม่เพื่อเปลี่ยนได้เลย' : '');
    paintFace();
    // เปิดมาเจอโหมดระบายสีก่อนเสมอ เพราะเป็นของใหม่และเป็นเหตุผลหลักที่แผงนี้มีอยู่
    buildSwatches();
    setCreateTab('paint');
    refreshCreate();
  } else {
    paintFace();
    refreshHome();
  }
}

// ── ล็อกโหมดสร้างสรรค์ ──
// ระบายสีน้องกับใส่รูปหน้าน้องเปิดให้เล่นตั้งแต่เลเวล CREATE_LEVEL
// ก่อนหน้านั้นปุ่มในล็อบบี้ขึ้นกุญแจ และกดแล้วเปิดหน้าบอกว่าต้องไปถึงเลเวลเท่าไหร่แทน
// (CREATE_LEVEL ประกาศไว้บนสุดของไฟล์ — refreshHome เรียกใช้ตั้งแต่ก่อนโค้ดตรงนี้จะรัน)
const createLockPanel = document.getElementById('createLockPanel');
function createUnlocked() { return curLevel() >= CREATE_LEVEL; }

function refreshCreateLock() {
  const locked = !createUnlocked();
  document.getElementById('btnCreate').classList.toggle('locked', locked);
  const tag = document.getElementById('createLockTag');
  tag.textContent = '🔒 Lv.' + CREATE_LEVEL;
  tag.classList.toggle('hidden', !locked);
}

function showCreateLock(on) {
  if (on) {
    const lv = curLevel();
    document.getElementById('clNeed').textContent = 'เลเวล ' + CREATE_LEVEL;
    document.getElementById('clNow').textContent =
      `ตอนนี้เลเวล ${lv} · อีก ${Math.max(0, CREATE_LEVEL - lv)} เลเวล`;
    document.getElementById('clFill').style.width =
      Math.min(100, Math.round((lv / CREATE_LEVEL) * 100)) + '%';
    paintMini(document.getElementById('clCat'), 120,
      (c) => drawCatFace(c, 60, 70, 3, getSkin()));
  }
  createLockPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
}

// ── ร้านเหมียว — ปุ่มบนตู้กาช่า + ปุ่มกระเป๋าบนหน้าแรก (ผู้ใช้ 7 ธ.ค. 2026: จัดใหม่ · รอบ 2 เหลือสองหมวด + ปุ่มกระเป๋า) ──
//   แลกทอง = ค่าขนมวันนี้ ➜ ทอง (shop.js · แลกจริงเฉพาะ SHOP_LIVE)
//   ช็อปออนไลน์ = ของชุดเดียวกับเหมียวช็อปในบ้านลูกเหมียว (town/eshop.js) — ตะกร้า + ค่าส่ง + จ่ายทอง/เพชร
//     สั่งผ่าน wallet.js order() แล้ว delivery.js addParcel() → พัสดุเก็บใน pref townParcels ที่บ้านลูกเหมียวอ่านอยู่
//     สั่งจากหน้านี้ = บ้านลูกเหมียวขึ้น "กำลังส่ง" ด้วย · ของรอบก่อนยังไม่ถึง/กล่องครบ = สั่งเพิ่มไม่ได้ (orderBlock ตัวเดียวกัน)
//   คลังของ = ไม่ใช่หมวดแล้ว (ผู้ใช้ 7 ธ.ค. 2026) → ปุ่มกระเป๋าข้างหมวด "ของแต่งห้อง" เปิดกระเป๋าห้องน้องเหมียว #hbagPanel (W.bag + สถานะกล่องพัสดุ)
// ยอดกระเป๋า/คลังดึงจากเซิร์ฟเวอร์ตอนเปิดหน้าเท่านั้น (initWallet ครั้งเดียวต่อการเปิด · ไม่โพล — รักษาโควตา Supabase)
const shopPanel = document.getElementById('shopPanel');
const fmtN = (n) => Math.floor(n).toLocaleString('en-US');
const SHOP_PAGES = [
  { id: 'exchange', name: 'แลกทอง', title: 'แลกค่าขนมเป็นทอง' },
  { id: 'online', name: 'ช็อปออนไลน์', title: 'เหมียวช็อป ออนไลน์' },
];
const SO_CATS = [['food', 'อาหาร'], ['care', 'ดูแลน้อง'], ['toy', 'ของเล่น'], ['home', 'ของแต่งห้อง']];
const SB_CATS = [['all', 'ทั้งหมด'], ...SO_CATS];
const SO_ITEMS = Object.fromEntries(Object.values(SHOP_ITEMS).flat().map((it) => [it.id, it]));
/** รหัสของในกระเป๋า (gives) → ข้อมูลของ (ชื่อ/ไอคอน) + หมวด — แพ็กให้ของชิ้นเดี่ยวตัวเดียวกัน */
const SB_ITEM = {}, SB_TAB = {};
for (const [tab, list] of Object.entries(SHOP_ITEMS)) for (const it of list) { const id = it.pack ? it.gives : it.id; if (id && !SB_ITEM[id]) { SB_ITEM[id] = it; SB_TAB[id] = tab; } }   // กล่องข้าวขนาดใหม่ (kibblem) มีแต่แบบแพ็ก = ใช้ชื่อ/ภาพของแพ็กเลย
// คำใบ้ในช่องรายละเอียดกระเป๋า = ชุดเดียวกับในห้อง (town/main.js RB_HINT / RB_ITEM_HINT) · ปุ่มข้างล่างบอก "ไปใช้ที่บ้านลูกเหมียว" อยู่แล้ว
const SB_HINT = { food: 'เทใส่ชามที่มุมให้อาหาร', care: 'ใช้ตอนดูแลน้อง', toy: 'เล่นได้ที่หีบของเล่น', home: 'ของแต่งห้องน้อง' };
const SB_ITEM_HINT = { grow: 'ใช้ที่สมุดน้อง · หน้าลูกแมวของฉัน', shampoo: 'ใช้ตอนอาบน้ำน้อง', ...Object.fromEntries(SOAPS.map((s) => [s.id, 'ใช้ที่อ่างอาบน้ำน้อง'])) };
const SO_BLOCK = {
  ship: ['ของรอบก่อนยังส่งไม่ถึง · ถึงแล้วค่อยสั่งเพิ่มได้นะ', 'รอของถึงก่อนนะ'],
  full: [`กล่องพัสดุรอเปิดครบ ${MAX_PARCELS} กล่องแล้ว · ไปเปิดที่บ้านลูกเหมียวก่อนนะ`, 'เปิดกล่องเก่าก่อนนะ'],
};
const SO_TRUCK = '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2.6 5.4h15.6v12.2H2.6Z" fill="#FFB3D2" stroke="#C94F7E" stroke-width="1.3" stroke-linejoin="round"/><path d="M18.2 9h5.6l4.4 4.6v4H18.2Z" fill="#C9B2FF" stroke="#6E4BC2" stroke-width="1.3" stroke-linejoin="round"/><path d="M20 10.6h3.2l2.6 2.8H20Z" fill="#fff"/><circle cx="8" cy="18.6" r="2.6" fill="#5A3A6A" stroke="#fff" stroke-width="1.2"/><circle cx="23" cy="18.6" r="2.6" fill="#5A3A6A" stroke="#fff" stroke-width="1.2"/><path d="M8.6 9.8c1 0 1.7.6 1.7 1.2s-.7.9-1.7.9-1.7-.3-1.7-.9.7-1.2 1.7-1.2Z" fill="#fff"/></svg>';
const SO_BOX = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12.5h22v13.2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#E8B987"/><path d="M3.6 8.6h24.8v4.6H3.6Z" fill="#F2C995"/><path d="M14 8.6h4v19.1h-4Z" fill="#FF8FC0"/><path d="M16 8.4c-2.6-4.4-7.2-3.6-6 .2M16 8.4c2.6-4.4 7.2-3.6 6 .2" fill="none" stroke="#D9578F" stroke-width="2" stroke-linecap="round"/></svg>';
let shopTab = 'exchange';
let shopPick = null;   // ค่าขนมที่เลือกจะแลก · null = ทั้งหมดที่ยังแลกได้ (ค่าตั้งต้นทุกครั้งที่เปิดร้าน)
let soCat = 'food', soCart = {}, soBusy = false, soGem = false;
let sbCat = 'all', sbSel = null;   // กระเป๋าห้องน้องเหมียว: หมวด + ของที่เลือก
let shopTimer = 0, shopWalletAt = 0, shopWalletBusy = null;
let soRoadTimer = 0;   // ซ่อนข้อความ "ส่งถึงแล้ว" บนหลอดส่งของช็อปออนไลน์
const shopIcons = new Map();
/** ไอคอนของ (render/items.js) วาดครั้งเดียวเก็บเป็นภาพ */
function shopIconSrc(icon) {
  if (!/^[a-z]+$/.test(icon)) return null;
  let u = shopIcons.get(icon);
  if (!u) {
    const c = document.createElement('canvas');
    c.width = c.height = 120;
    const g = c.getContext('2d', { willReadFrequently: true });   // วาดเสร็จอ่านกลับเป็นไฟล์ภาพทันที — ใช้แรงซีพียู ไม่ต้องยืนรอการ์ดจอ
    g.scale(3, 3);
    drawItemIcon(g, icon);
    u = c.toDataURL();
    shopIcons.set(icon, u);
  }
  return u;
}
const shopEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shopIco = (icon) => { const src = shopIconSrc(icon); return src ? `<img alt="" src="${src}">` : shopEsc(icon); };
{
  const tabs = document.getElementById('shopTabs');
  for (const tb of SHOP_PAGES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'stab';
    b.setAttribute('role', 'tab');
    b.dataset.shop = tb.id;
    b.innerHTML = `${shopEsc(tr(tb.name))}<i class="dot hidden" aria-hidden="true"></i>`;
    b.addEventListener('click', () => { unlockAudio(); sfx.fish(); shopTab = tb.id; paintShop(); });
    tabs.appendChild(b);
  }
  const steps = document.getElementById('shopSteps');
  for (const k of EXCHANGE.steps) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'xg-chip';
    b.dataset.step = k;
    b.textContent = k === 1 ? tr('ทั้งหมด') : k === 0.5 ? tr('ครึ่ง') : '¼';
    b.addEventListener('click', () => { unlockAudio(); sfx.fish(); shopPick = k === 1 ? null : shopStepPick(k); paintShop(); });
    steps.appendChild(b);
  }
  // ปลาค่าขนม = ปลาตัวเดียวกับในด่าน (render/entities.js) วาดครั้งเดียวเป็นภาพ
  {
    const c = document.createElement('canvas');
    c.width = 132; c.height = 96;
    // willReadFrequently: บรรทัดนี้รันตอนเปิดเกม — ผ้าใบบนการ์ดจอต้องรอทุกอย่างบนจอวาดเสร็จก่อนถึงจะอ่านกลับได้
    // (วัดแล้วเปิดเกมครั้งแรกค้างตรงนี้ 3–18 วิ · 23 ธ.ค. 2026)
    drawFish(c.getContext('2d', { willReadFrequently: true }), 64, 48, 30);
    const u = c.toDataURL();
    for (const im of document.querySelectorAll('#shopEx .xg-fish')) im.src = u;
  }
  // การ์ด "ระบุจำนวนค่าขนม": แตะปุ่ม = เปิด/ปิด · แตะที่อื่นในร้าน = ปิด
  const amtBtn = document.getElementById('shopAmtBtn');
  amtBtn.addEventListener('click', () => { unlockAudio(); sfx.fish(); shopAmtOpen(document.getElementById('shopAmtCard').hidden); });
  shopPanel.addEventListener('pointerdown', (e) => { if (!e.target.closest('#shopAmt')) shopAmtOpen(false); });
  const amtIn = document.getElementById('shopAmtIn');
  amtIn.addEventListener('input', () => {
    const digits = amtIn.value.replace(/\D/g, '').slice(0, 9);
    if (/[^\d,]/.test(amtIn.value)) amtIn.value = digits;   // พิมพ์ได้แค่ตัวเลข (ลูกน้ำที่จัดไว้ให้ไม่ลบ)
    const { left } = shopToday();
    shopPick = digits ? Math.min(left, +digits) : 0;
    paintShop(true);
  });
  amtIn.addEventListener('blur', () => paintShop());
  amtIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') amtIn.blur(); });
  document.getElementById('shopAmtRange').addEventListener('input', (e) => { shopPick = +e.target.value; paintShop(); });
  const cats = (el, list, on) => {
    el.innerHTML = list.map(([id, nm]) => `<button type="button" role="tab" data-cat="${id}">${shopEsc(tr(nm))}<i></i></button>`).join('');
    el.addEventListener('click', (e) => { const b = e.target.closest('button[data-cat]'); if (!b) return; unlockAudio(); sfx.fish(); on(b.dataset.cat); paintShop(); });
  };
  cats(document.getElementById('soCats'), SO_CATS, (c) => { soCat = c; });
  document.getElementById('soRoadTruck').innerHTML = SO_TRUCK;
  // กระเป๋าห้องน้องเหมียว: แท็บหมวด (ตัวเลขต่อท้าย) · ไอคอนปุ่มกระเป๋า/ตะกร้า = ตัวเดียวกับในห้องเลี้ยงลูกแมว (town/hud-icons.js)
  const hbTabs = document.getElementById('hbTabs');
  hbTabs.innerHTML = SB_CATS.map(([id, nm]) => `<button type="button" role="tab" data-cat="${id}">${shopEsc(tr(nm))}<i></i></button>`).join('');
  hbTabs.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-cat]');
    if (!b) return;
    unlockAudio(); sfx.fish();
    sbCat = b.dataset.cat; sbSel = null;
    paintHomeBag();
  });
  document.getElementById('soBagIc').innerHTML = HUD_ICONS.roombag;
}

// ── ช็อปออนไลน์ ──
/** ใส่ตะกร้าได้สูงสุดกี่ชิ้น — ของเล่น/ของแต่งห้องมีได้ชิ้นเดียว · ยาเร่งโตขายเป็นรอบวันละ 1 · อื่น ๆ 99 */
function soMax(id) {
  const c = catalogItem(id);
  if (!c) return 0;
  if (c.max_own) return Math.max(0, Math.floor((c.max_own - ownedQty(c.gives)) / c.qty));
  if (c.gives === 'grow') return growBuyable().left;
  return 99;
}
const soPrice = (id) => catalogItem(id)?.price ?? SO_ITEMS[id]?.price ?? 0;
const soAmt = (gold) => (soGem ? gemCost(gold) : gold);
const soCur = () => (soGem ? '<span class="gem" aria-hidden="true"></span>' : '<i class="shop-coin" aria-hidden="true"></i>');
/** ทองที่มีตอนนี้ — เซิร์ฟเวอร์ = ทองในเกม (ซิงก์ขึ้นคลาวด์อยู่แล้ว) · ทดลอง = ทองทดลองของบ้านลูกเหมียว */
const soHave = () => { const W = wallet(); return soGem ? (W.mode === 'server' ? getGems() : W.gems) : (W.mode === 'server' ? getGold() : W.gold); };
function soGrowNote() {
  const g = growBuyable(), sale = growSale(clockNow());
  if (g.why === 'closed') return `ยังไม่เปิดขาย · รอบถัดไป ${new Date(sale.next + 7 * 3600e3).toISOString().slice(11, 16)} น.`;
  if (g.why === 'done') return 'วันนี้ซื้อครบ 1 ขวดแล้ว · พรุ่งนี้มาใหม่นะ';
  return SO_ITEMS.grow.desc;
}
function soSay(msg = '') {
  const m = document.getElementById('soMsg');
  m.textContent = msg;
  m.classList.toggle('on', !!msg);
  m.classList.remove('ok');
}
function soStep(id, d) {
  const n = Math.max(0, Math.min(soMax(id), (soCart[id] || 0) + d));
  if (n === (soCart[id] || 0)) { if (d > 0) soSay(soMax(id) === 0 ? 'มีของชิ้นนี้แล้ว' : 'ใส่ตะกร้าได้เท่านี้แล้ว'); return; }
  soSay();
  unlockAudio(); sfx.fish();
  if (n) soCart[id] = n; else delete soCart[id];
  paintShop();
}
for (const id of ['soGrid', 'soLines']) {
  document.getElementById(id).addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]');
    if (b) soStep(b.closest('[data-id]').dataset.id, +b.dataset.step);
  });
}
document.getElementById('soSwap').addEventListener('click', () => { unlockAudio(); sfx.fish(); soGem = !soGem; soSay(); paintShop(); });
document.getElementById('soPay').addEventListener('click', async () => {
  if (soBusy || !Object.keys(soCart).length) return;
  unlockAudio();
  const blk = SO_BLOCK[orderBlock()];
  if (blk) { soSay(blk[0]); return; }
  soBusy = true;
  soSay();
  paintShop();
  await shopWallet();
  const items = { ...soCart };
  const res = await order(items, soGem ? 'gems' : 'gold');
  soBusy = false;
  if (!res.ok) { sfx.fish(); soSay('สั่งไม่สำเร็จ · ' + res.msg); paintShop(); return; }
  addParcel(res.gives, items, res.total);
  soCart = {};
  sfx.bonus();
  refreshGold();
  paintShop();
  soSay('-');
  document.getElementById('soMsg').classList.add('ok');
  document.getElementById('soMsg').textContent = tr('สั่งแล้ว! รถส่งของออกเดินทางไปบ้านลูกเหมียวแล้ว');
});
function paintOnline() {
  // หมวด + การ์ดสินค้า
  for (const b of document.querySelectorAll('#soCats button')) { const on = b.dataset.cat === soCat; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
  const grid = document.getElementById('soGrid');
  grid.replaceChildren();
  for (const it of SHOP_ITEMS[soCat] || []) {
    if (!catalogItem(it.id)) continue;   // เซิร์ฟเวอร์ยังไม่มีสินค้านี้ = ไม่โชว์
    const n = soCart[it.id] || 0, max = soMax(it.id), owned = max === 0 && !n;
    const d = document.createElement('div');
    d.className = 'so-card' + (n ? ' in' : '') + (owned ? ' owned' : '');
    d.dataset.id = it.id;
    d.innerHTML = `<span class="ic">${shopIco(it.icon)}${it.pack ? `<i class="pack">×${it.pack[0]}</i>` : it.uses ? `<i class="pack use">${tr(`${it.uses} ครั้ง`)}</i>` : ''}</span>`
      + (it.tag ? `<em class="tag">${shopEsc(tr(it.tag))}</em>` : '')
      + `<b class="nm">${shopEsc(tr(it.name))}</b><small class="ds">${shopEsc(tr(it.id === 'grow' ? soGrowNote() : it.desc).replace(/ · /g, '\u00A0· '))}</small>`
      + `<span class="pr">${soCur()}${fmtN(soAmt(soPrice(it.id)))}</span>`
      + (owned ? `<span class="have">${tr(it.id === 'grow' ? (growBuyable().why === 'done' ? 'ซื้อแล้ววันนี้' : 'ยังไม่เปิดขาย') : 'มีแล้ว')}</span>`
        : `<span class="qty"><button type="button" data-step="-1" aria-label="ลด"${n ? '' : ' disabled'}>−</button><i>${n}</i><button type="button" data-step="1" aria-label="เพิ่ม"${n >= max ? ' disabled' : ''}>+</button></span>`);
    grid.appendChild(d);
  }
  // ตะกร้า
  const ids = Object.keys(soCart);
  const lines = document.getElementById('soLines');
  lines.replaceChildren();
  for (const id of ids) {
    const it = SO_ITEMS[id];
    const li = document.createElement('li');
    li.dataset.id = id;
    li.innerHTML = `<span class="ic">${shopIco(it.icon)}</span><span class="nm">${shopEsc(tr(it.name))}</span>`
      + `<span class="qty sm"><button type="button" data-step="-1" aria-label="ลด">−</button><i>${soCart[id]}</i><button type="button" data-step="1" aria-label="เพิ่ม"${soCart[id] >= soMax(id) ? ' disabled' : ''}>+</button></span>`
      + `<b>${fmtN(soAmt(soPrice(id) * soCart[id]))}</b>`;
    lines.appendChild(li);
  }
  document.getElementById('soEmpty').classList.toggle('hidden', ids.length > 0);
  const sub = ids.reduce((a, id) => a + soPrice(id) * soCart[id], 0);
  const tot = sub + DELIVERY_FEE;
  document.getElementById('soSub').textContent = fmtN(soAmt(sub));
  document.getElementById('soFee').textContent = fmtN(soAmt(DELIVERY_FEE));
  const cost = soAmt(tot);
  document.getElementById('soTot').innerHTML = `${soCur()}${fmtN(cost)}`;
  const sw = document.getElementById('soSwap');
  sw.setAttribute('aria-pressed', String(soGem));
  sw.setAttribute('aria-label', soGem ? 'สลับไปจ่ายด้วยทอง' : 'สลับไปจ่ายด้วยเพชรชมพู');
  sw.title = `ทอง ${GEM_RATE} = เพชร 1`;
  // ปุ่มสั่ง: กำลังส่ง/กล่องครบ = ล็อก · ของไม่พอ = บอกตรง ๆ
  const pay = document.getElementById('soPay');
  const poor = ids.length && cost > soHave();
  const blk = SO_BLOCK[orderBlock()];
  const msg = document.getElementById('soMsg');
  if (blk && !soBusy && !msg.classList.contains('ok')) soSay(blk[0]);
  else if (!blk && !soBusy && Object.values(SO_BLOCK).some((x) => x[0] === msg.textContent)) soSay();
  pay.disabled = soBusy || !ids.length || poor || !!blk;
  pay.innerHTML = soBusy ? tr('กำลังสั่ง…') : blk ? tr(blk[1]) : !ids.length ? tr('สั่งซื้อ') : poor ? tr(soGem ? 'เพชรไม่พอ' : 'ทองไม่พอ') : `${tr('สั่งซื้อ')} · ${soCur()}${fmtN(cost)}`;
  document.getElementById('soNote').textContent = tr(`ค่าส่ง ${fmtN(soAmt(DELIVERY_FEE))} ${soGem ? 'เพชร' : 'ทอง'} · ส่งถึงหน้าประตูบ้านลูกเหมียวใน ${Math.round(SHIP_MS / 1000)} วินาที`);
  paintShip();
}
/** สถานะพัสดุ
 *  ช็อปออนไลน์ = หลอดส่งของ #soRoad ข้างแถบหมวด (แบบห้องเลี้ยงลูกแมว · ผู้ใช้ 7 ธ.ค. 2026): วงเหลืองนับถอยหลัง ─ รถวิ่งไปปราสาท
 *    ถึงแล้ว = รถเข้าปราสาท หลอดจาง → "ส่งถึงห้องเลี้ยงลูกแมวแล้วนะ" ~2.5 วิ แล้วหาย (ไม่ค้างบอกกล่องรอเปิด — ดูได้ที่คลังของ)
 *  กระเป๋าห้องน้องเหมียว = ท้ายแผงบอกสถานะกล่อง (paintHbFoot) · ตัวเลขกล่องรอเปิด = จุดชมพูบนปุ่มกระเป๋า #soBagDot */
function paintShip() {
  const t = Date.now(), ship = shipping(t), door = atDoor(t);
  paintRoad(t, ship);
  if (!hbagPanel.classList.contains('hidden')) paintHbFoot(t);
  const dot = document.getElementById('soBagDot');
  dot.textContent = door.length ? String(door.length) : '';
  dot.classList.toggle('hidden', !door.length);
}
/** ข้อความสถานะพัสดุ (ท้ายกระเป๋า) — null = ไม่มีพัสดุ · ship = กำลังส่ง · door = จำนวนกล่องรอเปิดหน้าประตู */
function sbShipInfo(t = Date.now()) {
  const ship = shipping(t), door = atDoor(t).length;
  if (ship.length) {
    const p0 = ship.reduce((a, b) => (b.eta < a.eta ? b : a));
    const left = Math.max(1, Math.ceil((p0.eta - t) / 1000));
    return { ship: true, door, title: tr('กำลังส่งไปบ้านลูกเหมียว'), sub: tr(`อีก ${left} วินาทีถึงหน้าประตู`) };
  }
  if (door) return { ship: false, door, title: tr(`ของถึงบ้านลูกเหมียวแล้ว ${door} กล่อง`), sub: tr('ไปเปิดกล่องที่หน้าประตู ของจะเข้ากระเป๋าทันที') };
  return null;
}

/** หลอดส่งของช็อปออนไลน์ — .on = กำลังส่ง (คลาสนี้คือตัวจำว่าเพิ่งส่งอยู่) · .done = เพิ่งถึง โชว์ข้อความ */
function paintRoad(t, ship) {
  const road = document.getElementById('soRoad');
  if (ship.length) {
    const p0 = ship.reduce((a, b) => (b.eta < a.eta ? b : a));
    const span = Math.max(1, p0.eta - (p0.at || p0.eta - SHIP_MS));
    // เพิ่งสั่ง/เพิ่งเปิดหน้า: วางรถที่ตำแหน่งจริงทันที ไม่ให้เห็นรถวิ่งถอยจากปลายทางของรอบก่อน
    const snap = !road.classList.contains('on');
    if (snap) road.classList.add('snap');
    road.style.setProperty('--p', Math.min(1, Math.max(0, (t - (p0.eta - span)) / span)).toFixed(3));
    road.style.setProperty('--left', Math.min(1, Math.max(0, (p0.eta - t) / span)).toFixed(3));
    document.getElementById('soRoadT').textContent = Math.max(1, Math.ceil((p0.eta - t) / 1000));
    if (snap) { void road.offsetWidth; road.classList.remove('snap'); }
    clearTimeout(soRoadTimer);
    road.classList.remove('done');
    road.classList.add('on');
  } else if (road.classList.contains('on')) {
    road.style.setProperty('--p', '1');
    road.style.setProperty('--left', '0');
    document.getElementById('soRoadT').textContent = '0';
    document.getElementById('soRoadMsg').textContent = tr('ส่งถึงห้องเลี้ยงลูกแมวแล้วนะ');
    if (document.getElementById('soMsg').classList.contains('ok')) soSay();   // "สั่งแล้ว! รถออกเดินทาง…" ในตะกร้าหมดหน้าที่แล้ว
    road.classList.remove('on');
    road.classList.add('done');
    clearTimeout(soRoadTimer);
    soRoadTimer = setTimeout(soRoadOff, 3400);   // รถเข้าปราสาท ~0.9 วิ + ข้อความ ~2.5 วิ
  }
}
function soRoadOff() {
  clearTimeout(soRoadTimer);
  const road = document.getElementById('soRoad');
  road.classList.remove('on', 'done');
  document.getElementById('soRoadMsg').textContent = '';
}

// ── กระเป๋าห้องน้องเหมียว (#hbagPanel · ผู้ใช้ 7 ธ.ค. 2026 "ให้เป็นเหมือนหน้าห้องน้องเลี้ยงแมว" — แทนหมวดคลังของเดิม) ──
//   หน้าตา/การกดชุดเดียวกับกระเป๋าในห้องเลี้ยงลูกแมว (town/main.js paintRoomBag): แท็บหมวด · การ์ดวงกลม (แตะ = เลือก) · รายละเอียดขวา
//   ต่างจากในห้อง: ปุ่มในรายละเอียด = ไปใช้ที่บ้านลูกเหมียว · ท้ายแผงบอกสถานะกล่องพัสดุเมื่อมีกล่อง
//     มีกล่องรอเปิด = ปุ่มท้ายเป็น "ไปเปิดกล่อง" (ประตู → บ้านลูกเหมียว) · ไม่มี = "สั่งของเพิ่ม" (ตะกร้า → ช็อปออนไลน์)
//   ของ = wallet() W.bag (ยอดเซิร์ฟเวอร์ ดึงตอนเปิดร้าน — shopWallet) · ของในกล่องพัสดุยังไม่นับจนกว่าจะไปเปิดที่หน้าประตู
const hbagPanel = document.getElementById('hbagPanel');
const HB_EMPTY = { all: 'ยังไม่มีของเลย', food: 'ยังไม่มีอาหาร', care: 'ยังไม่มีของดูแลน้อง', toy: 'ยังไม่มีของเล่น', home: 'ยังไม่มีของแต่งห้อง' };
const HB_NOTE = 'ของจากเหมียวช็อปต้องเปิดกล่องพัสดุหน้าประตูก่อน ถึงจะเข้ากระเป๋านะ';
let hbLast = null;
/** เปิด/ปิดกระเป๋า (ทับร้าน) */
function openHomeBag(on) {
  if (on) {
    reloadParcels();
    sbCat = 'all'; sbSel = null;
    hbLast = document.activeElement;
    paintHomeBag();
  }
  hbagPanel.classList.toggle('hidden', !on);
  if (on) document.getElementById('hbagClose').focus({ preventScroll: true });
  else if (hbLast?.isConnected) hbLast.focus({ preventScroll: true });
}
document.getElementById('soBagBtn').addEventListener('click', () => { unlockAudio(); sfx.fish(); openHomeBag(true); });
document.getElementById('hbagClose').addEventListener('click', () => { unlockAudio(); sfx.fish(); openHomeBag(false); });
hbagPanel.addEventListener('click', (e) => { if (e.target === hbagPanel) { unlockAudio(); sfx.fish(); openHomeBag(false); } });   // แตะพื้นรอบกระเป๋า = ปิด
addEventListener('keydown', (e) => { if (e.code === 'Escape' && !hbagPanel.classList.contains('hidden')) { e.stopPropagation(); openHomeBag(false); } }, true);
document.getElementById('hbGrid').addEventListener('click', (e) => {
  const c = e.target.closest('.hb-card');
  if (!c || c.dataset.id === sbSel) return;
  unlockAudio(); sfx.fish();
  sbSel = c.dataset.id;
  paintHomeBag();
});
document.getElementById('hbDetail').addEventListener('click', (e) => {
  const b = e.target.closest('.hb-go');
  if (b) goTown('nursery', b);
});
document.getElementById('hbShop').addEventListener('click', (e) => {
  const b = e.currentTarget;
  if (b.dataset.go === 'home') { goTown('nursery', b); return; }
  unlockAudio(); sfx.fish();
  openHomeBag(false);
  if (shopPanel.classList.contains('hidden')) openShop(true, 'online');
  else if (shopTab !== 'online') { shopTab = 'online'; paintShop(); }
});
function paintHomeBag() {
  const W = wallet();
  const ids = Object.keys(W.bag).filter((id) => W.bag[id] > 0);
  const tabOf = (id) => SB_TAB[id] || 'care';
  const qty = (id) => pieces(id, W.bag[id]);   // สบู่เก็บเป็นจำนวนครั้ง → โชว์เป็นก้อน/ขวด
  const total = ids.reduce((a, id) => a + qty(id), 0);
  // แท็บ "ทั้งหมด" = จำนวนชิ้นรวม · หมวดอื่น = จำนวนชนิดในหมวด (แบบในห้อง)
  for (const b of document.querySelectorAll('#hbTabs button')) {
    const n = b.dataset.cat === 'all' ? total : ids.filter((id) => tabOf(id) === b.dataset.cat).length;
    b.querySelector('i').textContent = n ? String(n) : '';
    const on = b.dataset.cat === sbCat;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  }
  const shown = ids.filter((id) => sbCat === 'all' || tabOf(id) === sbCat);
  if (!shown.includes(sbSel)) sbSel = shown[0] || null;
  const grid = document.getElementById('hbGrid');
  grid.replaceChildren();
  for (const id of shown) {
    const it = SB_ITEM[id] || { icon: id, name: id };
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'hb-card' + (id === sbSel ? ' on' : '');
    d.dataset.id = id;
    d.setAttribute('role', 'option');
    d.setAttribute('aria-selected', String(id === sbSel));
    d.setAttribute('aria-label', `${tr(it.name)} ×${qty(id)}`);   // การ์ดมีแค่ภาพ+จำนวน — ชื่อ/ที่ใช้ดูที่ช่องรายละเอียดขวา
    d.innerHTML = `<span class="ic">${shopIco(it.icon)}</span><em class="q">×${qty(id)}</em>`;
    grid.appendChild(d);
  }
  // หมวดว่าง: มีกล่องพัสดุค้างอยู่ = บอกให้ไปเปิดกล่อง · ไม่มี = ชวนสั่งของเพิ่ม (แบบในห้อง)
  const info = sbShipInfo();
  const empty = document.getElementById('hbEmpty');
  empty.textContent = !info ? `${tr(HB_EMPTY[sbCat] || HB_EMPTY.all)} · ${tr('กด "สั่งของเพิ่ม" ข้างล่างได้เลย')}`
    : info.ship ? tr('ของกำลังเดินทางไปบ้านลูกเหมียว · ถึงแล้วไปเปิดกล่องที่หน้าประตูนะ')
    : tr('ของยังอยู่ในกล่องพัสดุหน้าประตูบ้านลูกเหมียว · ไปเปิดกล่องก่อนนะ');
  empty.classList.toggle('on', !shown.length);
  const det = document.getElementById('hbDetail');
  det.classList.toggle('on', !!sbSel);
  if (sbSel) {
    const it = SB_ITEM[sbSel] || { icon: sbSel, name: sbSel };
    det.innerHTML = `<div class="hb-pic">${shopIco(it.icon)}<em class="q">×${qty(sbSel)}</em></div>`
      + `<b class="nm">${shopEsc(tr(it.name))}</b><span class="ht">${shopEsc(tr(SB_ITEM_HINT[sbSel] || SB_HINT[tabOf(sbSel)] || ''))}</span>`
      + (usesText(sbSel, 1) ? `<small class="ds">${shopEsc(tr(usesText(sbSel, W.bag[sbSel])))}</small>` : it.desc ? `<small class="ds">${shopEsc(tr(it.desc))}</small>` : '')
      + `<button type="button" class="hb-go">${shopEsc(tr('ไปใช้ที่บ้านลูกเหมียว'))}</button>`;
  } else det.innerHTML = '';
  paintHbFoot();
}
/** ท้ายกระเป๋า: ข้อความเดียวกับในห้อง · มีกล่อง = สถานะกล่อง (รถ/กล่อง + วินาทีถอยหลัง) และปุ่มท้ายพาไปเปิดกล่อง */
function paintHbFoot(t = Date.now()) {
  const info = sbShipInfo(t);
  const kind = !info ? '' : info.ship ? 'ship' : 'door';
  const box = document.getElementById('hbBox');
  const foot = box.parentElement;
  if (foot.dataset.kind !== kind) {
    foot.dataset.kind = kind;
    box.innerHTML = kind === 'ship' ? SO_TRUCK : kind === 'door' ? SO_BOX : '';
    const go = document.getElementById('hbShop');
    go.dataset.go = kind === 'door' ? 'home' : 'shop';
    go.querySelector('span').textContent = tr(kind === 'door' ? 'ไปเปิดกล่องคลิกเลย' : 'สั่งของเพิ่มคลิกเลย');
    document.getElementById('hbShopIc').innerHTML = kind === 'door' ? HUD_ICONS.door : HUD_ICONS.basket;
  }
  document.getElementById('hbNote').textContent = info ? `${info.title} · ${info.sub}` : tr(HB_NOTE);
}

/** ปุ่มลัด ครึ่ง/ทั้งหมด → ค่าขนม (ปัดลงให้ลงตัวกับทองเต็มเหรียญ) */
function shopStepPick(k) {
  const per = EXCHANGE.treats / EXCHANGE.gold;
  return Math.floor((shopToday().left * k) / per) * per;
}
function shopAmtOpen(on) {
  const card = document.getElementById('shopAmtCard');
  if (card.hidden === !on) return;
  card.hidden = !on;
  document.getElementById('shopAmtBtn').setAttribute('aria-expanded', String(on));
  document.getElementById('shopAmt').classList.toggle('open', on);
}
/** ดึงกระเป๋า/ราคาจากเซิร์ฟเวอร์ (ครั้งเดียวต่อการเปิดหน้า · ซ้ำได้หลัง 20 วินาที) */
function shopWallet(force = false) {
  if (shopWalletBusy) return shopWalletBusy;
  if (!force && shopWalletAt && Date.now() - shopWalletAt < 20000) return Promise.resolve();
  // ส่งทองที่รอขึ้นคลาวด์ให้เสร็จก่อน — initWallet เขียนยอดเซิร์ฟเวอร์ทับในเครื่อง
  shopWalletBusy = import('./net/sync.js').then((m) => m.settleCloud()).catch(() => {}).then(() => initWallet()).catch(() => {}).then(() => {
    shopWalletAt = Date.now();
    shopWalletBusy = null;
    refreshGold();
    if (!shopPanel.classList.contains('hidden')) paintShop();
    if (!hbagPanel.classList.contains('hidden')) paintHomeBag();
  });
  return shopWalletBusy;
}
function paintShop(typing = false) {
  const tab = SHOP_PAGES.find((x) => x.id === shopTab) || SHOP_PAGES[0];
  for (const b of document.querySelectorAll('#shopTabs .stab')) b.classList.toggle('on', b.dataset.shop === tab.id);
  document.getElementById('shopTitle').textContent = tr(tab.title);
  shopPanel.dataset.tab = tab.id;
  const W = wallet();
  const demo = W.mode !== 'server' && tab.id !== 'exchange';
  document.getElementById('shopSoon').textContent = tab.id === 'exchange'
    ? tr(SHOP_LIVE ? 'โหมดทดสอบ — แลกทองได้จริงเฉพาะเซิร์ฟเวอร์ทดสอบ (เกมจริงยังปิดอยู่)' : 'แลกทองยังไม่เปิดในเกมจริง — เร็ว ๆ นี้')
    : !demo ? ''
    : tr(`โหมดทดลอง (${W.reason || 'ยังไม่ได้เชื่อมเซิร์ฟเวอร์'}) — ใช้ทองทดลองของบ้านลูกเหมียว ไม่หักทองจริง`);
  document.getElementById('goldShop').textContent = fmtN(tab.id === 'online' ? soHave() : getGold());
  document.getElementById('shopEx').classList.toggle('hidden', tab.id !== 'exchange');
  document.getElementById('shopOn').classList.toggle('hidden', tab.id !== 'online');
  if (tab.id === 'online') paintOnline();
  else {
    const { got, left, cap } = shopToday();
    document.getElementById('shopGot').textContent = fmtN(got);
    document.getElementById('shopCap').textContent = fmtN(cap);
    document.getElementById('shopBar').style.width = Math.min(100, (got / cap) * 100) + '%';
    document.getElementById('shopLeft').textContent = fmtN(left);
    document.getElementById('shopRateT').textContent = fmtN(EXCHANGE.treats);
    document.getElementById('shopRateG').textContent = fmtN(EXCHANGE.gold);
    // จำนวนที่จะแลก: เลือกเอง (ช่องพิมพ์/แถบเลื่อน/ครึ่ง) หรือทั้งหมดที่ยังแลกได้ · ทองคิดจากส่วนที่ลงตัวกับทองเต็มเหรียญ
    const per = EXCHANGE.treats / EXCHANGE.gold;
    const all = Math.floor(left / per) * per;
    if (shopPick != null) shopPick = Math.max(0, Math.min(shopPick, left));
    const want = shopPick ?? all;
    const pick = Math.floor(want / per) * per;
    for (const b of document.querySelectorAll('#shopSteps .xg-chip')) b.classList.toggle('on', +b.dataset.step === 1 ? shopPick == null || pick === all : pick === shopStepPick(+b.dataset.step) && pick !== all);
    for (const m of document.querySelectorAll('#shopEx .xg-max')) m.textContent = fmtN(left);
    document.getElementById('shopAmtNow').textContent = fmtN(want);
    const amtIn = document.getElementById('shopAmtIn');
    if (!typing) amtIn.value = shopPick == null ? '' : fmtN(want);
    amtIn.placeholder = fmtN(all);
    const range = document.getElementById('shopAmtRange');
    range.max = String(left); range.step = String(per); range.value = String(want);
    range.style.setProperty('--p', (left ? (want / left) * 100 : 0) + '%');
    document.getElementById('shopPickT').textContent = fmtN(pick);
    document.getElementById('shopPickG').textContent = fmtN(treatsToGold(pick));
    const go = document.getElementById('shopExGo');
    go.disabled = !SHOP_LIVE || pick < per;
    go.innerHTML = !SHOP_LIVE ? tr('แลกเลย') + ' <small>(' + tr('เร็ว ๆ นี้') + ')</small>'
      : pick < per ? tr('ค่าขนมยังไม่พอแลก') : `${tr('แลกเป็นทอง')} <span class="coin" aria-hidden="true"></span>${fmtN(treatsToGold(pick))}`;
    paintShip();
  }
}
document.getElementById('shopExGo').addEventListener('click', () => {
  unlockAudio();
  const { left } = shopToday();
  const gold = exchangeTreats(Math.min(left, shopPick ?? left));
  shopPick = null;
  shopAmtOpen(false);
  const msg = document.getElementById('shopExMsg');
  if (gold > 0) {
    sfx.bonus();
    refreshGold();
    msg.textContent = tr('แลกสำเร็จ! ได้') + ' ' + fmtN(gold) + ' ' + tr('ทอง');
  } else {
    sfx.fish();
    msg.textContent = tr('ค่าขนมยังไม่พอแลก');
  }
  paintShop();
});
/** เปิด/ปิดร้าน · tab = หมวดที่จะเปิด · 'bag' = ช็อปออนไลน์ + เปิดกระเป๋าห้องน้องเหมียวทับ (ปุ่มคลังของ #btnBag) */
function openShop(on, tab = 'exchange', keep = false) {
  clearInterval(shopTimer);
  if (!on) { soRoadOff(); hbagPanel.classList.add('hidden'); }   // ปิดร้านกลางทาง → เปิดใหม่ทีหลังไม่ขึ้น "ส่งถึงแล้ว" ย้อนหลัง
  // กล่องพัสดุอ่านจากเครื่องใหม่ทุกครั้งที่เปิด — หน้าเมืองอาจเปิดกล่องไปแล้ว (บั๊ก 7 ธ.ค. 2026 "เปิดกล่องแล้วยังให้ไปเปิด")
  if (on) reloadParcels();
  const bag = tab === 'bag';
  if (bag) tab = 'online';
  if (on && keep) paintShop();
  else if (on) {
    shopTab = tab;
    document.getElementById('shopExMsg').textContent = '';
    shopPick = null;
    shopAmtOpen(false);
    soSay();
    paintShop();
    shopWallet(true);
  }
  // นับถอยหลังพัสดุ / ปลดล็อกปุ่มสั่งตอนของถึง — ในเครื่องล้วน ไม่แตะเน็ต
  if (on) {
    let was = '';
    shopTimer = setInterval(() => {
      if (shopPanel.classList.contains('hidden')) { clearInterval(shopTimer); return; }
      const t = Date.now(), ship = shipping(t).length;
      const key = orderBlock(t) + '|' + atDoor(t).length + '|' + ship;
      if (key !== was) { was = key; paintShop(); if (!hbagPanel.classList.contains('hidden')) paintHomeBag(); }   // ของออกเดินทาง/ถึงแล้ว = วาดหมวดใหม่ (ปุ่มสั่งปลดล็อกเอง)
      else if (ship) paintShip();                      // ระหว่างส่ง = เดินหลอด + วินาทีถอยหลัง
    }, 250);
  }
  shopPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (on && bag) openHomeBag(true);
}
initJelly();   // ปุ่มเยลลี่ (ต้นแบบที่ปุ่มร้านเหมียว — ผู้ใช้ 2 พ.ย.) กดยุบ ปล่อยเด้ง · คลิกเลื่อนไปนิดให้เห็นท่าเด้งก่อนหน้าต่างเปิด
initHomeMenu({ sound: () => { unlockAudio(); sfx.fish(); } });
// หน้าวาร์ป — แตะการ์ด = ไปหน้าเมืองตรงที่นั้น ม่านขยายจากการ์ด (src/warp.js · ที่ใหม่เพิ่มใน WARPS)
initWarp({ sound: () => { unlockAudio(); startMusic(); sfx.fish(); }, go: (spot, el) => goTown(spot, el) });   // หน้ารวมเมนู — ปุ่มข้างในกดปุ่มตัวจริงบนหน้าแรกแทน (src/home-menu.js)
document.getElementById('btnShop').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); startMusic();
  openShop(true);
});
// กระเป๋าบนหน้าแรก / ปุ่มคลังของในหน้ารวมเมนู (ผู้ใช้ 7 ธ.ค. 2026) → ช็อปออนไลน์ + กระเป๋าห้องน้องเหมียวเปิดทับ
document.getElementById('btnBag').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); startMusic();
  openShop(true, 'bag');
});
document.getElementById('shopBack').addEventListener('click', () => { unlockAudio(); sfx.fish(); openShop(false); });
// ── ห้องปราสาทออนไลน์ (ผู้ใช้ 10 พ.ย. 2026) — ปุ่มใหญ่แถวล่าง → หน้าเลือกห้อง (src/castle-lobby.js · ห้องอยู่ที่ realtime/) ──
//   ห้องสุ่ม → town.html · สร้างห้อง/เข้าห้องเพื่อน → town.html?room=1234 · เลือก "ปราสาท" = เติม spot=hall
//   ออนไลน์ยังไม่เปิด (เว็บไม่ได้ตั้ง VITE_CASTLE_WS) = ห้องสุ่มกลายเป็น "เข้าปราสาท" เล่นคนเดียว ปิดการ์ดอีกสองใบ
const roomPanel = document.getElementById('roomPanel');
let roomNew = '';
// ไปเจอกันที่ไหน (23 ธ.ค. 2026): เมือง / ปราสาท — ใช้กับทั้งสามการ์ด · ห้องเดียวกันทั้งสองที่ จำที่เลือกล่าสุดไว้ในเครื่อง
const ROOM_AT = 'cookie-runner:room-at';
let roomAt = 'town';
try { if (localStorage.getItem(ROOM_AT) === 'hall') roomAt = 'hall'; } catch { /* โหมดส่วนตัว */ }
function paintRoomAt() {
  for (const b of document.querySelectorAll('#roomAt button')) b.setAttribute('aria-checked', String(b.dataset.at === roomAt));
}
paintRoomAt();
document.getElementById('roomAt').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.at === roomAt) return;
  unlockAudio(); sfx.fish();
  roomAt = b.dataset.at;
  try { localStorage.setItem(ROOM_AT, roomAt); } catch { /* โหมดส่วนตัว */ }
  paintRoomAt();
});
function openRoom(on) {
  unlockAudio(); sfx.fish();
  if (on) startMusic();
  roomPanel.classList.toggle('hidden', !on);
  startPanel.classList.toggle('hidden', on);
  if (!on) return;
  setMsg(document.getElementById('roomMsg'), '');
  const off = !lobbyReady;
  document.getElementById('roomSub').textContent = off ? 'ตอนนี้ยังเล่นออนไลน์ไม่ได้ เข้าไปเล่นคนเดียวก่อนได้เลยนะ' : 'ห้องเดียวกัน เจอกันได้ทั้งในเมืองและในปราสาท';
  document.getElementById('roomRandomGo').textContent = off ? 'เข้าไปเล่น' : 'เข้าเลย';
  for (const id of ['roomMake', 'roomCodeIn']) document.getElementById(id).disabled = off;
  roomPanel.classList.toggle('offline', off);
  paintRoomLive();
}
async function paintRoomLive() {
  const n = await lobbyCount();
  document.getElementById('roomLiveTxt').textContent = n == null ? (lobbyReady ? 'ต่อห้องไม่ได้ ลองใหม่อีกที' : 'เล่นคนเดียว') : `ออนไลน์ ${n} ตัว`;
  document.getElementById('roomLive').classList.toggle('on', n != null && n > 0);
  paintDockLive(n);
}
/** ป้ายจุดเขียวบนปุ่มปราสาทออนไลน์ — มีคนอยู่ถึงโชว์ */
function paintDockLive(n) {
  document.getElementById('dockLive').classList.toggle('hidden', !(n > 0));
  if (n > 0) document.getElementById('dockLiveNum').textContent = n;
}
// หน้าแรกเปิดอยู่ = ดูคนออนไลน์ทุก 45 วิ (ไม่ถี่ — แต่ละครั้งนับเป็นคำขอของ Cloudflare)
if (lobbyReady && !EMBED) {
  lobbyCount().then(paintDockLive);
  setInterval(() => { if (!document.hidden && !startPanel.classList.contains('hidden')) lobbyCount().then(paintDockLive); }, 45_000);
}
document.getElementById('btnCatStore').addEventListener('click', () => openRoom(true));
document.getElementById('roomBack').addEventListener('click', () => openRoom(false));
document.getElementById('roomRandomGo').addEventListener('click', (e) => goTown(roomAt, e.currentTarget));
document.getElementById('roomMake').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  unlockAudio(); sfx.fish();
  if (roomNew) return goTown(roomAt, btn, roomNew);   // สร้างแล้ว → ปุ่มนี้กลายเป็น "เข้าห้องนี้"
  btn.disabled = true;
  btn.textContent = 'กำลังสร้าง…';
  const code = await newRoomCode();
  btn.disabled = false;
  if (!code) { btn.textContent = 'สร้างห้อง'; return setMsg(document.getElementById('roomMsg'), 'ต่อห้องออนไลน์ไม่ได้ ลองใหม่อีกทีนะ', true); }
  roomNew = code;
  document.getElementById('roomNewDigits').textContent = code;
  document.getElementById('roomNewCode').classList.remove('hidden');
  btn.textContent = 'เข้าห้องนี้';
  btn.classList.remove('ghost');
  setMsg(document.getElementById('roomMsg'), `ส่งรหัส ${code} ให้เพื่อน แล้วเข้าห้องไปรอกันเลย`);
});
document.getElementById('roomCopy').addEventListener('click', async () => {
  unlockAudio(); sfx.fish();
  const text = `มาเล่นในเมืองแมวเหมียวด้วยกันนะ! รหัสห้อง ${roomNew}`;
  try { await navigator.clipboard.writeText(text); setMsg(document.getElementById('roomMsg'), 'คัดลอกรหัสห้องแล้ว ส่งให้เพื่อนได้เลย'); }
  catch { setMsg(document.getElementById('roomMsg'), 'รหัสห้อง ' + roomNew); }
});
const roomIn = document.getElementById('roomCodeIn');
let joinArmed = '';   // ห้องว่าง: แตะอีกครั้ง = เข้าไปรอเพื่อน
roomIn.addEventListener('input', () => {
  roomIn.value = roomIn.value.replace(/\D/g, '').slice(0, 4);
  document.getElementById('roomJoin').disabled = roomIn.value.length !== 4;
  joinArmed = '';
  document.getElementById('roomJoin').textContent = 'เข้าห้อง';
});
roomIn.addEventListener('keydown', (e) => { if (e.code === 'Enter' || e.code === 'NumpadEnter') document.getElementById('roomJoin').click(); });
document.getElementById('roomJoin').addEventListener('click', async (e) => {
  const btn = e.currentTarget, code = roomIn.value;
  if (!/^\d{4}$/.test(code)) return;
  unlockAudio(); sfx.fish();
  if (joinArmed === code) return goTown(roomAt, btn, code);
  btn.disabled = true;
  const r = await roomInfo(code);
  btn.disabled = false;
  const msg = document.getElementById('roomMsg');
  if (!r) return setMsg(msg, 'ต่อห้องออนไลน์ไม่ได้ ลองใหม่อีกทีนะ', true);
  if (r.n >= r.max) return setMsg(msg, `ห้อง ${code} เต็มแล้ว (${r.max} ตัว)`, true);
  if (!r.n) {
    joinArmed = code;
    btn.textContent = 'เข้าไปรอเพื่อน';
    return setMsg(msg, `ห้อง ${code} ยังไม่มีใครอยู่ แตะอีกครั้งเพื่อเข้าไปรอเพื่อน`);
  }
  goTown(roomAt, btn, code);
});
// ปุ่มบวกท้ายแถบเพชร/ทอง (ผู้ใช้ 2 พ.ย.) — กดปุ่มเมนูเดิมให้ (ทางเดียวกับที่ผู้เล่นกดเอง ไม่ต้องจำขั้นตอนเปิดซ้ำ)
// เพชรได้จากภารกิจ → หน้ากิจกรรม · ทองแลกในร้าน → ร้านเหมียว (เปิดที่หน้าแลกทองอยู่แล้ว)
document.getElementById('gemPlus').addEventListener('click', () => document.getElementById('btnQuests').click());
document.getElementById('goldPlus').addEventListener('click', () => document.getElementById('btnShop').click());
// ปุ่มบวกบนแถบเพชร/ทองของหน้าตู้กาช่า — ปิดตู้ก่อน แล้วไปที่เดียวกับปุ่มบวกหน้าแรก
// ร้านเหมียว (ผู้ใช้ 12 ธ.ค.): + เพชร → กิจกรรม · + ทอง = ไปหมวดแลกทอง (อยู่ร้านเดิม)
document.getElementById('gemPlusS').addEventListener('click', () => { unlockAudio(); openShop(false); document.getElementById('btnQuests').click(); });
document.getElementById('goldPlusS').addEventListener('click', () => { unlockAudio(); sfx.fish(); if (shopTab !== 'exchange') { shopTab = 'exchange'; paintShop(); } });
document.getElementById('gemPlusG').addEventListener('click', () => { unlockAudio(); showGacha(false); document.getElementById('btnQuests').click(); });
document.getElementById('goldPlusG').addEventListener('click', () => { unlockAudio(); showGacha(false); document.getElementById('btnShop').click(); });

document.getElementById('btnCreate').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); startMusic();
  if (!createUnlocked()) return showCreateLock(true);
  showFace(true);
});
document.getElementById('clBack').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); showCreateLock(false);
});
// ไปวิ่งเลย = ปิดหน้านี้แล้วกดปุ่มเล่นของล็อบบี้ให้ (ทางเดียวกับที่ผู้เล่นกดเอง)
document.getElementById('clGo').addEventListener('click', () => {
  unlockAudio();
  showCreateLock(false);
  showIntro();
});
document.getElementById('createBack').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); showFace(false);
});

// ─────────────────────────────────────────────────────────────
// ระบายสีน้อง
//
// ── ตรวจว่านิ้วแตะโดนส่วนไหน ──
// วาดน้องอีกรอบลงผ้าใบที่ซ่อนไว้ ด้วยฟังก์ชันวาดตัวเดียวกับที่วาดน้องจริง
// แต่ส่งจานสี "รหัสสี" เข้าไปแทนจานสีจริง แล้วอ่านพิกเซลตรงจุดที่แตะ
//
// ทำแบบนี้เพราะขอบเขตของแต่ละส่วนจะตรงกับรูปที่เห็นเป๊ะเสมอ ถ้าไปเขียนโค้ด
// คำนวณขอบเขตเอง (วงกลมหัวรัศมีเท่านี้ วงรีตัวเท่านั้น) วันที่มีคนแก้ท่าน้อง
// ขอบเขตจะเพี้ยนจากรูปทันทีโดยไม่มีใครรู้ตัว
// ─────────────────────────────────────────────────────────────
const paintCat = document.getElementById('paintCat');
const paintHint = document.getElementById('paintHint');
// ผ้าใบรหัสสี ไม่ได้ใส่ลง DOM — ไม่มีใครต้องเห็นมัน
const pickCv = document.createElement('canvas');
pickCv.width = paintCat.width;
pickCv.height = paintCat.height;

let paintTool = 'brush';
let paintColor = SWATCHES[3];
let paintPart = null;        // ส่วนที่เลือกจากรายชื่อ null = เล็งเอาจากที่แตะ
// 'part' = ลงเฉพาะส่วนที่แตะ / 'all' = แตะทีเดียวลงทั้งแปดส่วนพร้อมกัน
let paintScope = 'part';

// ── ทำไมน้องอยู่นิ่งในหน้านี้ที่เดียวในเกม ──
// ตอนแรกให้หายใจกับกระดิกหางเหมือนหน้าอื่น แล้วเทสจริงพบว่าแตะจมูกกับตาไม่โดน
// เพราะสองส่วนนั้นกว้างไม่กี่พิกเซล พอตัวขยับระหว่างที่นิ้วกำลังลง จุดที่แตะ
// ก็เลื่อนไปโดนส่วนข้าง ๆ แทน — ระบายสีบนของที่ขยับอยู่มันทำไม่ได้จริง ๆ
// เลขนี้คือเฟรมที่น้องลืมตาอยู่ (ที่ 0 น้องกำลังกะพริบตาพอดี)
const PAINT_POSE = 60;
// เก็บจานสีก่อนหน้าไว้ย้อนกลับ จำกัดไว้ 30 ขั้นก็พอสำหรับงานระบายสี
const paintHistory = [];

// ── จัดน้องให้อยู่กลางกรอบพอดีและใหญ่ที่สุดเท่าที่กรอบให้ ──
//
// ── ทำไมต้องวัดเอา ไม่ตั้งตัวเลขไว้ตายตัว ──
// ท่าน้องประกอบจากหลายส่วน (หู หาง แขน) ที่ยื่นออกไปคนละระยะ และเคยถูกแก้มาแล้ว
// หลายรอบในเกมนี้ ตัวเลขที่ตั้งไว้วันนี้จะเพี้ยนทันทีที่มีใครขยับหางหรือหู
// วัดกล่องที่พิกเซลทึบกินจริง แล้วขยับ/ย่อให้พอดีกรอบ = ถูกเสมอไม่ว่าท่าจะเปลี่ยนยังไง
//
// ── ทำไมเป็น transform ครอบ ไม่ใช่แก้อาร์กิวเมนต์ของ drawCatPose ──
// ผ้าใบรหัสสีต้องวางน้องไว้ที่เดียวกับผ้าใบที่เห็น "เป๊ะทุกพิกเซล" ไม่งั้นแตะแล้วโดนผิดส่วน
// ครอบ transform ไว้ที่ paintPose ที่เดียว ทั้งสองผ้าใบจึงใช้ค่าเดียวกันโดยอัตโนมัติ
const PAINT_FILL = 0.9;   // ให้ตัวน้องกินกี่ส่วนของด้านกรอบ
let paintFit = null;      // { k, tx, ty } — คำนวณครั้งเดียวตอนเปิดแผง

/** ตำแหน่งฐานก่อนจัด — ค่าอะไรก็ได้ที่วาดน้องออกมาครบตัว เดี๋ยววัดแล้วขยับให้เอง */
function paintBase(ctx, skin) {
  const w = paintCat.width;
  drawCatPose(ctx, w / 2, w * 0.86, w / 118, skin, PAINT_POSE);
}

function computePaintFit() {
  const w = paintCat.width;
  const probe = document.createElement('canvas');
  probe.width = w;
  probe.height = w;
  const pc = probe.getContext('2d', { willReadFrequently: true });
  paintBase(pc, toSkin(palette()));
  const box = alphaBounds(pc, w, w);
  if (!box) { paintFit = { k: 1, tx: 0, ty: 0 }; return; }

  const k = (w * PAINT_FILL) / Math.max(box.w, box.h);
  // ย้ายจุดกึ่งกลางของกล่องที่วัดได้ ไปไว้กลางผ้าใบพอดีหลังย่อ/ขยายแล้ว
  paintFit = {
    k,
    tx: w / 2 - (box.x + box.w / 2) * k,
    ty: w / 2 - (box.y + box.h / 2) * k,
  };
}

/** ท่าที่ใช้วาดน้องในหน้านี้ — ต้องเหมือนกันเป๊ะทั้งผ้าใบที่เห็นและผ้าใบรหัสสี */
function paintPose(ctx, skin) {
  if (!paintFit) computePaintFit();
  ctx.save();
  ctx.translate(paintFit.tx, paintFit.ty);
  ctx.scale(paintFit.k, paintFit.k);
  paintBase(ctx, skin);
  ctx.restore();
}

function drawPaintCat() {
  const c = paintCat.getContext('2d');
  c.clearRect(0, 0, paintCat.width, paintCat.height);
  paintPose(c, toSkin(palette()));
}

/**
 * ผ้าใบรหัสสี — ท่าน้องนิ่ง จึงวาดครั้งเดียวตอนเปิดแผงก็พอ
 * ไม่ต้องวาดใหม่ตอนระบาย เพราะการเปลี่ยนสีไม่ได้ทำให้รูปร่างขยับ
 */
function drawPickMap() {
  const c = pickCv.getContext('2d');
  c.clearRect(0, 0, pickCv.width, pickCv.height);
  paintPose(c, pickSkin());
}

// ── พิกัดท้องถิ่นของตัวละคร ───────────────────────────────
// รอยแปรงถูกเก็บในหน่วยเดียวกับที่ drawCatStand ใช้วาด (ไม่ใช่พิกเซลหน้าจอ)
// ภาพเดียวจึงใช้ได้ทุกขนาดที่เกมวาดน้อง ตั้งแต่ไอคอนเล็ก ๆ ไปจนถึงตัวใหญ่ในหน้านี้
//
// ที่นี่ต้องถอด transform สองชั้นกลับ: ชั้นจัดกลาง (paintFit) กับชั้นของ drawCatPose
// ตัวเลขต้องตรงกับ paintBase() เป๊ะ ถ้าแก้ที่นั่นต้องแก้ที่นี่ด้วย
const HEAD_AT = { x: 1, y: -12 };   // ตำแหน่งหัวในท่ายืน (hx/hy ใน drawCatStand)
const HEAD_R = 13;

/** พิกัดท้องถิ่นของจุดที่นิ้วแตะ */
function localAt(ev) {
  if (!paintFit) computePaintFit();
  const r = paintCat.getBoundingClientRect();
  const pt = ev.touches?.[0] || ev.changedTouches?.[0] || ev;
  // หน้าจอ → พิกเซลบนผ้าใบ
  const cx = (pt.clientX - r.left) / r.width * paintCat.width;
  const cy = (pt.clientY - r.top) / r.height * paintCat.height;
  // ถอดชั้นจัดกลาง
  const fx = (cx - paintFit.tx) / paintFit.k;
  const fy = (cy - paintFit.ty) / paintFit.k;
  // ถอด transform ของ drawCatPose (ต้องตรงกับ paintBase)
  const w = paintCat.width;
  const scale = w / 118;
  const breath = Math.sin(PAINT_POSE * 0.045) * 1.8;
  return {
    x: (fx - w / 2) / scale,
    y: (fy - (w * 0.86 - (BODY.standH / 2) * scale + breath)) / scale,
  };
}

// ── หน้ากากของแต่ละส่วน ในพิกัดของชั้นรอยแปรง ──────────────
//
// หัวแปรงเป็นวงกลม กว้างกว่าของที่จะทาเกือบทุกครั้ง ทาพุงจึงล้นออกนอกวงพุง
// ทาหนวดก็ได้ก้อนสีกลางหน้า หน้ากากคือสิ่งที่บังคับให้สีติดเฉพาะในรูปร่างของส่วนนั้น
//
// ── ทำไมวาดน้องใหม่ในพิกัดของชั้น แทนที่จะย่อ/ขยายผ้าใบรหัสสีที่มีอยู่แล้ว ──
// ผ้าใบรหัสสี (pickCv) อยู่ในพิกเซลของหน้าจอ ส่วนชั้นรอยแปรงอยู่ในพิกัดตัวละคร
// การแปลงระหว่างสองอย่างต้องถอด transform สามชั้นซ้อนกัน ซึ่งจะเพี้ยนเงียบ ๆ
// ทันทีที่ใครขยับตัวเลขใน paintBase — วาดใหม่ด้วยฟังก์ชันวาดตัวเดิมแต่ตั้ง
// transform ให้ตรงกับที่ paintOver ใช้ตอนแปะชั้นกลับลงตัว จึงตรงกันโดยนิยาม
//
// ── ทำไมเก็บแคช ──
// ท่าน้องในหน้านี้นิ่งสนิท (ดู PAINT_POSE) หน้ากากจึงไม่มีวันเปลี่ยน
// สร้างครั้งเดียวต่อส่วนต่อชั้น แล้วใช้ตลอดอายุหน้า
const maskCache = new Map();
const pickData = {};

/** ภาพรหัสสีของชิ้นหนึ่ง วาดในพิกัดพิกเซลของชั้นนั้นเป๊ะ ๆ */
function layerPick(k) {
  if (pickData[k]) return pickData[k];
  const box = LAYER[k];
  const w = Math.round(box.w * LAYER.ppu);
  const h = Math.round(box.h * LAYER.ppu);
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d', { willReadFrequently: true });

  // ชั้นหัวเก็บพิกัดเทียบกับ "จุดกลางหัว" ไม่ใช่จุดกลางตัว (ดู layerAt)
  const off = k === 'head' ? HEAD_AT : { x: 0, y: 0 };
  g.setTransform(LAYER.ppu, 0, 0, LAYER.ppu,
    (-box.x - off.x) * LAYER.ppu, (-box.y - off.y) * LAYER.ppu);

  // ตั้ง feetY ให้ transform ภายในของ drawCatPose หักล้างกันพอดีเป็นศูนย์
  // พิกัดที่วาดออกมาจึงเป็นพิกัดตัวละครดิบ ๆ ตรงกับที่ชั้นรอยแปรงใช้
  const breath = Math.sin(PAINT_POSE * 0.045) * 1.8;
  drawCatPose(g, 0, BODY.standH / 2 - breath, 1, pickSkin(), PAINT_POSE);

  pickData[k] = g.getImageData(0, 0, w, h);
  return pickData[k];
}

/**
 * สร้างหน้ากากของส่วนหนึ่งไว้ล่วงหน้าทั้งสองชั้น
 *
 * การสร้างต้องวาดน้องใหม่แล้วไล่อ่านทีละพิกเซลราวสองแสนจุด ซึ่งกินเวลาพอที่จะ
 * เห็นสะดุดถ้าไปเกิดตอนนิ้วเริ่มลาก เรียกตอน "กดเลือกส่วน" แทน ซึ่งเป็นจังหวะ
 * ที่มือหยุดอยู่แล้ว งานเท่าเดิมแต่ไปตกในวินาทีที่ไม่มีใครรอ
 */
function warmMask(key) {
  for (const k of ['body', 'head']) regionMask(k, key);
}

/**
 * หน้ากากของส่วนหนึ่งบนชั้นหนึ่ง
 * @param key ชื่อส่วน หรือ '^ชื่อส่วน' = ทุกที่ "ยกเว้น" ส่วนนั้น
 */
function regionMask(k, key) {
  const id = k + '|' + key;
  const got = maskCache.get(id);
  if (got) return got;

  const src = layerPick(k);
  const cv = document.createElement('canvas');
  cv.width = src.width;
  cv.height = src.height;
  const g = cv.getContext('2d');
  const out = g.createImageData(src.width, src.height);
  const a = src.data, b = out.data;
  const flip = key.startsWith('^');
  const want = flip ? key.slice(1) : key;
  for (let i = 0; i < a.length; i += 4) {
    const reg = regionAt(a[i], a[i + 1], a[i + 2], a[i + 3]);
    const inside = !!reg && reg.key === want;
    // แบบ "ยกเว้น" ต้องทึบนอกตัวน้องด้วย ไม่ใช่แค่ในตัว — มันคือหน้ากากที่มีไว้
    // เจาะรูตรงส่วนเดียว ส่วนที่เหลือต้องปล่อยผ่านหมดเหมือนไม่มีหน้ากาก
    if (flip ? inside : !inside) continue;
    b[i] = b[i + 1] = b[i + 2] = b[i + 3] = 255;
  }
  g.putImageData(out, 0, 0);
  maskCache.set(id, cv);
  return cv;
}

/**
 * รอยแปรงลงชิ้นไหน — หัวมาก่อนลำตัวเพราะหัวทับลำตัวอยู่ตรงคอ
 * คืน null ถ้าอยู่นอกทั้งสองชิ้น (แปรงจะไม่ทิ้งรอยลอยอยู่ข้างตัว)
 */
function layerAt(pt) {
  const hx = pt.x - HEAD_AT.x, hy = pt.y - HEAD_AT.y;
  const d2 = hx * hx + hy * hy;

  // ── ทำไมไม่เผื่อรัศมีรอบหัวเป็นวงกลมแล้ว ──
  // ของเดิมยกวงรัศมี 21 รอบหัวให้เป็นชั้นหัวทั้งหมด เพื่อจะได้ทาหูติด
  // แต่ชั้นหัว "แสดงผล" แค่ในวงรัศมี 13 กับรูปสามเหลี่ยมหูเท่านั้น
  // ช่วงระหว่าง 13 ถึง 21 จึงเป็นเขตตาย — รอยแปรงถูกเก็บลงชั้นหัวจริง
  // แต่ไม่มีวันถูกวาดออกมา และวงนั้นแผ่ลงล่างไปคลุมพุงพอดี
  // ผลคือมีแถบขาวใต้คางที่ "ทาเท่าไหร่ก็ไม่ติด" ทั้งที่ผู้เล่นลากผ่านแล้ว
  //
  // เผื่อเฉพาะด้านบนซึ่งเป็นที่อยู่ของหูจริง ๆ ด้านล่างไม่เผื่อเลย
  // จุดใต้คางจึงตกไปเป็นของชั้นลำตัว ซึ่งเป็นชั้นที่วาดพุงออกมาจริง
  if (d2 <= HEAD_R * HEAD_R) return { key: 'head', x: hx, y: hy };
  const hb = LAYER.head;
  if (hy < 0 && hx >= hb.x && hx <= hb.x + hb.w && hy >= hb.y) {
    return { key: 'head', x: hx, y: hy };
  }
  // ── ทำไมไม่เช็ควงรีลำตัวแล้ว ──
  // ของเดิมรับเฉพาะในวงรี ทำให้ระบาย หาง ขา อุ้งเท้า ไม่ติดเลยสักจุด
  // ตอนนี้รับทั้งกรอบของชั้นลำตัว แล้วปล่อยให้ตอนวาดเป็นคนตัดสินว่าสีไปโผล่ตรงไหน
  // (paintOver ตัดตามทรงลำตัว ส่วน paintStroke ทาตามเส้นหางกับขา)
  const b = LAYER.body;
  if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
    return { key: 'body', x: pt.x, y: pt.y };
  }
  return null;
}

/** ส่วนที่อยู่ใต้จุดที่แตะ — คืน null ถ้าแตะนอกตัวน้อง */
function regionUnder(ev) {
  const r = paintCat.getBoundingClientRect();
  const pt = ev.touches?.[0] || ev.changedTouches?.[0] || ev;
  const x = Math.round((pt.clientX - r.left) / r.width * pickCv.width);
  const y = Math.round((pt.clientY - r.top) / r.height * pickCv.height);
  if (x < 0 || y < 0 || x >= pickCv.width || y >= pickCv.height) return null;
  const d = pickCv.getContext('2d', { willReadFrequently: true })
    .getImageData(x, y, 1, 1).data;
  return regionAt(d[0], d[1], d[2], d[3]);
}

function pushHistory() {
  // เก็บทั้งจานสีและรอยแปรง เพราะ "ย้อนกลับ" ต้องย้อนได้ทั้งสองแบบ
  // ไม่งั้นกดย้อนหลังจากลากพู่กันแล้วสีส่วนกลับ แต่รอยแปรงยังอยู่ ซึ่งงงมาก
  paintHistory.push({ pal: { ...palette() }, layers: snapshotLayers() });
  if (paintHistory.length > 30) paintHistory.shift();
}

/**
 * ลงสีหนึ่งครั้ง
 * แต่ละเครื่องมือต่างกันแค่ "ลงกี่ส่วน" กับ "ลงสีอะไร" ไม่ได้ต่างกันที่วิธีวาด
 */
function applyPaint(region, snap) {
  if (!region) return false;
  const pal = palette();

  if (paintTool === 'dropper') {
    // ดูดสีจากส่วนที่แตะมาเป็นสีปัจจุบัน แล้วเด้งกลับไปเป็นพู่กันให้เลย
    // ไม่งั้นต้องกดสลับเครื่องมือเองทุกครั้งซึ่งน่ารำคาญ
    paintColor = pal[region.key];
    document.getElementById('paintFree').value = paintColor;
    setTool('brush');
    refreshSwatches();
    return false;
  }

  const want = paintTool === 'eraser' ? BLANK[region.key] : paintColor;

  // ── ลงทั้งตัว ──
  // ดักไว้ตรงนี้จุดเดียว เครื่องมือทุกตัวจึงได้พฤติกรรมนี้เหมือนกันหมด
  // (ยางลบในโหมดนี้ = ล้างทั้งตัวกลับเป็นน้องโล้น ซึ่งตรงกับที่คนคาดหวัง)
  if (paintScope === 'all') {
    const same = REGIONS.every((r) => pal[r.key] === (paintTool === 'eraser' ? BLANK[r.key] : want));
    if (same) return false;
    if (snap) pushHistory();
    for (const r of REGIONS) paint(r.key, paintTool === 'eraser' ? BLANK[r.key] : want);
    return true;
  }

  // ── ถังสี = เทลงเฉพาะส่วนที่เล็งไว้ส่วนเดียว ──
  //
  // ของเดิมเทลงทุกส่วนที่ "บังเอิญสีเดียวกับส่วนที่แตะ" พร้อมกัน ซึ่งพังตรงที่
  // น้องโล้นตั้งแก้มกับหูในไว้สีเดียวกันพอดี (#F6DCDC ทั้งคู่) เทแก้มทีเดียว
  // หูในจึงเปลี่ยนตามไปด้วยทุกครั้ง — เป็นอาการที่ทักมา
  //
  // และไม่ใช่แค่สองช่องนั้น กฎเดิมผูกส่วนที่ไม่เกี่ยวกันเข้าด้วยกันเองทุกครั้ง
  // ที่ผู้เล่นบังเอิญเลือกสีซ้ำกัน โดยไม่มีอะไรบอกล่วงหน้าว่าจะโดนส่วนไหนบ้าง
  // ถังสีเลยกลายเป็นเครื่องมือที่เดาผลไม่ได้ ทั้งที่งานของมันคือ "เทให้เต็มส่วน"
  // ซึ่งต่างจากพู่กันที่ทาเฉพาะตรงที่ลากอยู่แล้ว ไม่ต้องพ่วงส่วนอื่นมาให้ด้วย
  if (pal[region.key] === want) return false;
  if (snap) pushHistory();
  paint(region.key, want);
  return true;
}

function paintAt(ev, snap) {
  // เลือกส่วนจากรายชื่อไว้แล้วก็ใช้ส่วนนั้นเลย ไม่ต้องเล็งให้ตรง
  const region = paintPart || regionUnder(ev);
  if (applyPaint(region, snap)) {
    drawPaintCat();
    refreshParts();
    refreshHome();
  }
}

// ── พู่กัน: ลากเส้นจริงลงชั้นรอยแปรง ─────────────────────
// ต่างจากถังสีตรงที่ลงเฉพาะตรงที่นิ้วผ่านจริง ไม่ได้เททั้งส่วน
// จุดก่อนหน้าเก็บไว้เพื่อลากเป็นเส้นต่อกัน ไม่งั้นลากเร็ว ๆ จะได้รอยขาดเป็นจุด ๆ
let brushPrev = null;

// ── ขนาดหัวแปรง ──
// เก็บเป็น "หน่วยพิกัดตัวละคร" ไม่ใช่พิกเซลหน้าจอ ขนาดที่เลือกไว้จึงให้ผลเท่าเดิม
// ไม่ว่าจะระบายบนคอมจอใหญ่หรือมือถือจอเล็ก (ลำตัวกว้าง 28 หน่วย หัวกว้าง 26)
//
// จำแยกกันสองค่า — คนตั้งพู่กันเล็กไว้เก็บรายละเอียด พอสลับไปยางลบมักอยากได้อันใหญ่
// ใช้ค่าเดียวกันจะต้องมานั่งปรับกลับไปกลับมาทุกครั้งที่สลับเครื่องมือ
const SIZE_STEP = 10;   // ค่าบนแถบเลื่อนหารด้วยเท่านี้ = รัศมีจริง
const brushSize = { brush: 1.5, eraser: 2.2 };

/** รัศมีหัวแปรงของเครื่องมือที่ใช้อยู่ */
function toolRadius() {
  return brushSize[paintTool === 'eraser' ? 'eraser' : 'brush'];
}

// ส่วนที่ล็อกไว้ระหว่างลากหนึ่งเส้นในโหมดทีละส่วน
// ล็อกจากจุดที่เริ่มลาก ไม่ใช่เช็คใหม่ทุกจุด ไม่งั้นลากออกนอกส่วนแล้ววกกลับ
// มันจะเปลี่ยนเป้าหมายกลางคันโดยที่ผู้เล่นไม่ได้ตั้งใจ
let strokeRegion = null;

function brushAt(ev, first) {
  // ── โหมดทีละส่วน: ล็อกส่วนเป้าหมายไว้ตั้งแต่จุดแรกที่แตะโดนส่วนใดส่วนหนึ่ง ──
  // ล็อกไว้ ไม่ได้เช็คใหม่ทุกจุด ไม่งั้นลากออกนอกส่วนแล้ววกกลับ มันจะเปลี่ยน
  // เป้าหมายกลางคันโดยที่ผู้เล่นไม่ได้ตั้งใจ
  if (paintScope === 'part' && !strokeRegion) {
    strokeRegion = paintPart || regionUnder(ev);
  }

  // ── ตากับจมูก: ลงทั้งส่วนรวดเดียว ไม่ใช่ลากทีละรอย ──
  // สองอย่างนี้ถูกวาดทับ "หลัง" ชั้นรอยแปรง รอยที่ลากลงไปจึงไม่มีวันโผล่ออกมา
  // (ดูเหตุผลที่ flat ใน REGIONS) ถ้าปล่อยให้ลากไปเฉย ๆ คนเลือกแล้วลากจะไม่เห็น
  // อะไรเกิดขึ้นเลย ซึ่งแย่กว่าตอนที่สีล้นเสียอีก
  //
  // เช็คก่อนหาว่าลงชิ้นไหน เพราะการลงทั้งส่วนไม่ต้องเล็งให้ตรง — กติกาเดียวกับ
  // ถังสีตอนเลือกส่วนไว้แล้ว (applyPaint จะคืน false เองถ้าสีตรงกันอยู่แล้ว
  // การลากยาว ๆ จึงเทสีแค่ครั้งเดียว ไม่ได้เทซ้ำทุกเฟรม)
  if (paintScope === 'part' && strokeRegion?.flat) {
    brushPrev = null;
    if (applyPaint(strokeRegion, false)) {
      drawPaintCat();
      refreshParts();
      refreshHome();
    }
    return;
  }

  const pt = localAt(ev);
  const hit = layerAt(pt);
  // ออกนอกตัวแล้วตัดเส้น ไม่ใช่ลากข้ามอากาศไปโผล่อีกฝั่ง
  if (!hit) { brushPrev = null; return; }

  // ── สีติดได้เฉพาะในรูปร่างของส่วนเป้าหมาย ──
  //
  // บังคับด้วยหน้ากาก ไม่ใช่ด้วยการเช็คว่าปลายนิ้วอยู่ในส่วนไหน
  // การเช็คปลายนิ้วบอกได้แค่ตำแหน่ง "จุดกึ่งกลางหัวแปรง" แต่หัวแปรงเป็นวงกลม
  // ที่กว้างกว่านั้นมาก สีจึงล้นออกนอกส่วนไปเสมอ — ซึ่งคืออาการที่ทักมา
  //
  // ผลพลอยได้: ลากผ่านส่วนอื่นแล้ววกกลับมาได้โดยเส้นไม่ขาด เพราะช่วงที่อยู่
  // นอกส่วนถูกหน้ากากกินทิ้งไปเอง ไม่ต้องตัดเส้นทิ้งเหมือนเดิม
  let mask = null;
  if (paintScope === 'part') {
    if (!strokeRegion) { brushPrev = null; return; }
    mask = regionMask(hit.key, strokeRegion.key);
  } else if (hit.key === 'head') {
    // ── ลงสีทั้งตัว: ละเลงข้ามส่วนได้อิสระ ยกเว้นหนวด ──
    // หนวดเป็นเส้นบางที่วาดทับหน้าอยู่ ถ้าโดนละเลงไปด้วย มันจะกลายเป็นสีเดียว
    // กับหน้าแล้วหายไปทั้งชุด เหลือแมวหน้าเกลี้ยงที่อ่านไม่ออกว่าเป็นแมว
    // เจาะรูไว้เฉพาะเส้นหนวด ที่เหลือปล่อยผ่านหมดเหมือนไม่มีหน้ากาก
    mask = regionMask('head', '^whisker');
  }
  // ชั้นลำตัวไม่มีหนวด จึงไม่ต้องใส่หน้ากากเลย

  // ข้ามชิ้นกันไม่ได้ ต้องเริ่มเส้นใหม่ ไม่งั้นเส้นจะพุ่งข้ามจากหัวไปตัวเป็นทางยาว
  if (brushPrev && brushPrev.key !== hit.key) brushPrev = null;

  const from = brushPrev || hit;
  const rad = toolRadius();
  if (paintTool === 'eraser') eraseLayer(hit.key, from.x, from.y, hit.x, hit.y, rad, mask);
  else strokeLayer(hit.key, from.x, from.y, hit.x, hit.y, paintColor, rad, mask);
  brushPrev = hit;

  drawPaintCat();
  if (first) refreshHome();
}

let painting = false;
paintCat.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  // ไม่มีเสียงตรงนี้ต่างจากปุ่มอื่นในหน้า — การระบายเป็นการลาก ไม่ใช่การกดปุ่ม
  // ถ้าดังทุกครั้งที่แตะจะรัวเป็นชุดจนน่ารำคาญ
  unlockAudio();
  painting = true;
  // ลงสีก่อน ค่อยจับตัวชี้ทีหลัง และต้องครอบ try ไว้ด้วย
  //
  // setPointerCapture โยน NotFoundError ได้ถ้า id ของตัวชี้ไม่ใช่ตัวที่กดอยู่จริง
  // ซึ่ง ?. กันไม่ได้เลย มันกันแค่กรณี "ไม่มีเมธอดนี้" ไม่ได้กันการโยน
  // ตอนอยู่บรรทัดบน ข้อผิดพลาดตรงนี้ทำให้ไม่ได้ลงสีเลยสักครั้งโดยไม่มีอะไรฟ้อง
  pushHistory();
  brushPrev = null;
  // ── สองโหมดนี้ต่างกันที่ "ขอบเขตของพู่กัน" ไม่ใช่ที่ "เทหรือทา" ──
  // ทั้งคู่ใช้พู่กันลากเหมือนกัน ต่างกันตรงโหมดทีละส่วนจะทาไม่ข้ามออกนอกส่วนที่เล็งไว้
  // ส่วนโหมดทั้งตัวละเลงข้ามส่วนได้อิสระ — ถังสียังอยู่ที่ปุ่มถังสีเหมือนเดิม
  strokeRegion = null;
  if (paintTool === 'brush' || paintTool === 'eraser') brushAt(e, true);
  else paintAt(e, false);
  try { paintCat.setPointerCapture(e.pointerId); } catch { /* ลากต่อไม่ได้ก็ยังแตะได้ */ }
});
paintCat.addEventListener('pointermove', (e) => {
  // ลากได้เฉพาะพู่กันกับยางลบ ถังสี/หลอดดูดเป็นการกดทีละครั้ง
  if (painting && (paintTool === 'brush' || paintTool === 'eraser')) brushAt(e, false);
});
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) {
  paintCat.addEventListener(ev, () => {
    strokeRegion = null;
    if (painting && (paintTool === 'brush' || paintTool === 'eraser')) {
      // บันทึกตอนปล่อยนิ้วครั้งเดียว ไม่ใช่ทุกจุดที่ลาก — toDataURL หนักพอที่จะ
      // ทำให้การลากกระตุกถ้าเรียกทุกเฟรม (ดูคอมเมนต์ saveLayers ใน paint.js)
      saveLayers();
      refreshHome();
    }
    painting = false;
    brushPrev = null;
  });
}

/**
 * ปรับหน้าตาแถบขนาดให้ตรงกับเครื่องมือที่ใช้อยู่
 *
 * ซ่อนทั้งแถบตอนใช้ถังสี/หลอดดูด เพราะสองอันนั้นไม่มี "หัวแปรง" ให้ปรับ
 * แถบที่ปรับแล้วไม่มีอะไรเกิดขึ้นสร้างความสับสนมากกว่าไม่มีแถบเลย
 */
function refreshSize() {
  const row = document.getElementById('paintSizeRow');
  const on = paintTool === 'brush' || paintTool === 'eraser';
  row.style.display = on ? '' : 'none';
  if (!on) return;

  const r = toolRadius();
  document.getElementById('paintSize').value = String(Math.round(r * SIZE_STEP));
  const dot = document.getElementById('paintSizeDot');
  // จุดตัวอย่างโตตามค่าจริง แต่มีเพดานไม่ให้ล้นวงกรอบ
  dot.style.setProperty('--dot', Math.min(26, 4 + r * 4.4).toFixed(1) + 'px');
  dot.style.setProperty('--dotc', paintTool === 'eraser' ? 'rgba(255,246,230,.55)' : paintColor);
}

document.getElementById('paintSize').addEventListener('input', (e) => {
  brushSize[paintTool === 'eraser' ? 'eraser' : 'brush'] = Number(e.target.value) / SIZE_STEP;
  refreshSize();
});

// คำใบ้ต้องบอกทั้งเครื่องมือและขอบเขต ไม่งั้นคนกด "ลงสีทั้งตัว" แล้วไม่รู้ว่าเปลี่ยนอะไรไป
function refreshHint() {
  if (paintScope === 'all' && (paintTool === 'brush' || paintTool === 'eraser')) {
    paintHint.textContent = paintTool === 'eraser'
      ? 'ลากลบได้ทั่วตัวน้อง ไม่จำกัดส่วน' : 'ลากระบายได้ทั่วตัวน้อง ไม่จำกัดส่วน';
    return;
  }
  if (paintScope === 'part' && (paintTool === 'brush' || paintTool === 'eraser')) {
    // ── บอกชื่อของทุกชิ้นที่ส่วนนี้คุมอยู่ ──
    // ชื่อบนปุ่มสั้นเพราะช่องแคบ ที่ว่างใต้ผ้าใบยาวพอจะกางรายการเต็มได้
    // ไม่งั้นคนเลือก "ขา+แขน" ก็ยังไม่รู้ว่ามันคือขาสองข้างหรือสี่ข้าง
    if (paintPart?.flat) {
      paintHint.textContent = 'แตะเพื่อลงสี ' + paintPart.hint.split(' —')[0] + ' ทั้งส่วน';
      return;
    }
    if (paintPart) {
      paintHint.textContent = (paintTool === 'eraser' ? 'ลากลบได้เฉพาะ ' : 'ลากระบายได้เฉพาะ ')
        + paintPart.hint;
      return;
    }
    paintHint.textContent = paintTool === 'eraser'
      ? 'ลากลบ เฉพาะในส่วนที่เริ่มลาก' : 'ลากระบาย สีจะติดเฉพาะในส่วนที่เริ่มลาก';
    return;
  }
  paintHint.textContent = paintTool === 'dropper' ? 'แตะส่วนที่อยากดูดสี'
    : paintTool === 'eraser' ? 'ลากเพื่อลบรอยพู่กันที่ระบายไว้'
    : paintTool === 'bucket' ? 'แตะเพื่อเทสีลงทั้งส่วนนั้น'
    : 'ลากบนตัวน้องเพื่อระบายสีตามรอยพู่กัน';
}

function setTool(name) {
  paintTool = name;
  for (const b of document.querySelectorAll('#paintTools .ptool')) {
    b.classList.toggle('on', b.dataset.tool === name);
  }
  refreshHint();
  refreshSize();
}
function setScope(name) {
  paintScope = name;
  for (const b of document.querySelectorAll('#paintModes .pmode')) {
    b.classList.toggle('on', b.dataset.mode === name);
  }
  // เลือกส่วนไว้แล้วสั่งทาทั้งตัวมันขัดกันเอง ปลดล็อกให้เลย
  if (name === 'all') paintPart = null;
  refreshParts();
  strokeRegion = null;
  refreshHint();
}
document.getElementById('paintModes').addEventListener('click', (e) => {
  const b = e.target.closest('.pmode');
  if (b) { unlockAudio(); sfx.fish(); setScope(b.dataset.mode); }
});

document.getElementById('paintTools').addEventListener('click', (e) => {
  const b = e.target.closest('.ptool');
  if (b) { unlockAudio(); sfx.fish(); setTool(b.dataset.tool); }
});

function refreshSwatches() {
  for (const b of document.querySelectorAll('#paintSwatches .pswatch')) {
    b.classList.toggle('on', b.dataset.color.toLowerCase() === paintColor.toLowerCase());
  }
  refreshSize();   // จุดตัวอย่างขนาดหัวแปรงใช้สีปัจจุบัน ต้องเปลี่ยนตามด้วย
}

function buildSwatches() {
  const box = document.getElementById('paintSwatches');
  box.innerHTML = '';
  for (const hex of SWATCHES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pswatch';
    b.dataset.color = hex;
    b.style.background = hex;
    b.setAttribute('aria-label', 'สี ' + hex);
    b.addEventListener('click', () => {
      unlockAudio(); sfx.fish();
      paintColor = hex;
      document.getElementById('paintFree').value = hex;
      // หยิบสีแล้วต้องกลับมาเป็นพู่กัน ไม่งั้นเลือกสีทั้งทีแต่ยังค้างที่ยางลบอยู่
      if (paintTool === 'eraser' || paintTool === 'dropper') setTool('brush');
      refreshSwatches();
    });
    box.appendChild(b);
  }
  refreshSwatches();
}

document.getElementById('paintFree').addEventListener('input', (e) => {
  paintColor = e.target.value;
  if (paintTool === 'eraser' || paintTool === 'dropper') setTool('brush');
  refreshSwatches();
});

/** รายชื่อส่วน พร้อมสีปัจจุบันของแต่ละส่วน — กดเพื่อล็อกเป้าไว้ */
function refreshParts() {
  const box = document.getElementById('paintParts');
  const pal = palette();
  if (box.children.length !== REGIONS.length) {
    box.innerHTML = '';
    for (const r of REGIONS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ppart';
      b.dataset.key = r.key;
      b.innerHTML = '<i></i><span></span>';
      b.querySelector('span').textContent = r.name;
      b.title = r.hint;
      b.addEventListener('click', () => {
        unlockAudio(); sfx.fish();
        // กดซ้ำที่เดิม = ปลดล็อก กลับไปเล็งเอาจากที่แตะบนตัวน้อง
        paintPart = paintPart && paintPart.key === r.key ? null : r;
        // เลือกส่วนเจาะจง = ตั้งใจลงทีละส่วน เด้งออกจากโหมดทั้งตัวให้เลย
        if (paintPart && paintScope === 'all') setScope('part');
        // ส่วนที่ค้างจากการลากรอบก่อนต้องทิ้ง ไม่งั้นการลากครั้งถัดไปยังเล็ง
        // ส่วนเดิมอยู่ ทั้งที่เพิ่งกดเลือกส่วนใหม่ไปหมาด ๆ
        strokeRegion = null;
        // ส่วนแบนลงทั้งส่วนอยู่แล้ว ไม่ต้องใช้หน้ากาก
        if (paintPart && !paintPart.flat) warmMask(paintPart.key);
        refreshParts();
        refreshHint();
      });
      box.appendChild(b);
    }
  }
  for (const b of box.children) {
    const key = b.dataset.key;
    b.querySelector('i').style.background = pal[key];
    // ลงสีทั้งตัว = ทุกส่วนโดนหมด → ติดเลือกทุกช่อง ให้เห็นว่ากำลังทาทั้งตัว
    b.classList.toggle('on', paintScope === 'all' || (!!paintPart && paintPart.key === key));
  }
}

document.getElementById('paintUndo').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  const prev = paintHistory.pop();
  if (!prev) return;
  // ย้อนทั้งสองอย่างพร้อมกัน — จานสีกับรอยแปรงถูกเก็บคู่กันไว้ใน pushHistory()
  setPalette(prev.pal);
  restoreLayers(prev.layers);
  drawPaintCat();
  refreshParts();
  refreshHome();
});

document.getElementById('paintRandom').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  pushHistory();
  // สุ่มจากแม่สีที่ให้ไว้ ไม่ได้สุ่มจากทั้งวงล้อสี เพราะสุ่มอิสระแล้วได้แมวสีมั่ว
  // เกือบทุกครั้ง ส่วนแม่สีชุดนี้ผสมกันยังไงก็ยังอ่านเป็นแมวอยู่
  const pick = () => SWATCHES[Math.floor(Math.random() * SWATCHES.length)];
  const next = {};
  for (const r of REGIONS) next[r.key] = pick();
  setPalette(next);
  drawPaintCat();
  refreshParts();
  refreshHome();
});

document.getElementById('paintClear').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  pushHistory();
  setPalette(BLANK);
  // "ล้างสี" ต้องล้างรอยพู่กันด้วย ไม่งั้นกดล้างแล้วยังเหลือรอยเปื้อนอยู่เต็มตัว
  clearLayers();
  drawPaintCat();
  refreshParts();
  refreshHome();
});

document.getElementById('paintUse').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setSkin(CUSTOM_ID);
  sfx.fish();
  refreshHome();
  refreshCreate();
});

/** ปุ่ม "ใช้น้องตัวนี้" ต้องบอกได้ว่าตอนนี้ใช้อยู่แล้วหรือยัง */
function refreshCreate() {
  const using = getSkin().id === CUSTOM_ID;
  const btn = document.getElementById('paintUse');
  btn.textContent = using ? 'กำลังใช้น้องตัวนี้อยู่' : 'ใช้น้องตัวนี้';
  btn.disabled = using;
  refreshParts();
  refreshSwatches();
  drawPaintCat();
  drawPickMap();
}

// ── สลับสองโหมด ──
function setCreateTab(which) {
  const onPaint = which === 'paint';
  // โหมดเต็มจอทำไว้ให้ผ้าใบระบายสีโดยเฉพาะ ไปแท็บรูปเมื่อไหร่ต้องย่อกลับก่อน
  if (!onPaint) createPanel.classList.remove('paint-full');
  document.getElementById('paintWrap').classList.toggle('hidden', !onPaint);
  document.getElementById('faceWrap').classList.toggle('hidden', onPaint);
  document.getElementById('tabPaint').classList.toggle('on', onPaint);
  document.getElementById('tabFace').classList.toggle('on', !onPaint);
  document.getElementById('createTitle').textContent = onPaint ? 'ระบายสีน้อง' : 'หน้าน้องแมว';
  if (onPaint) { drawPaintCat(); drawPickMap(); }
}
/** ไอคอนกากบาท — เส้นหนาปลายมนชุดเดียวกับลูกศรย้อนกลับใน index.html */
const CLOSE_ICON = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true">'
  + '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor"'
  + ' stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ── ขยายเต็มจอ ──
// แค่ติดคลาสที่แผง ที่เหลือเป็นเรื่องของ CSS ล้วน ๆ ไม่ได้ย้าย DOM หรือสร้างหน้าใหม่
// เครื่องมือทุกตัวจึงยังต่อสายเดิมอยู่ ไม่ต้องผูก event ซ้ำและไม่มีสถานะให้หลุด
//
// ต้องวาดผ้าใบใหม่หลังสลับ เพราะขนาดที่แสดงเปลี่ยนไป และผ้าใบรหัสสีที่ใช้ตรวจ
// ว่านิ้วแตะโดนส่วนไหนต้องตรงกับที่ตาเห็นเสมอ ไม่งั้นจะแตะเหลื่อม
function setPaintMax(on) {
  createPanel.classList.toggle('paint-full', on);
  // ปุ่มย่อมีเฉพาะโหมดเต็มจอ ออกจากโหมดนี้แล้วต้องคืนแถบให้เสมอ
  // ไม่งั้นจะค้างสถานะย่อโดยที่ไม่มีปุ่มให้กดกางกลับ — เครื่องมือหายไปทั้งแถบ
  if (!on) setFold(false);
  const b = document.getElementById('paintMax');
  // ในโหมดเต็มจอปุ่มนี้ทำหน้าที่ "ปิด" ตามแบบที่วางไว้ ไม่ใช่ "ย่อ"
  // เพราะโหมดเต็มจอซ่อนปุ่มกลับไปแล้ว มันจึงเป็นทางออกทางเดียวของหน้านี้
  // ── ทำไมตอนเต็มจอเป็น SVG ไม่ใช่ตัวอักษร ──
  // ปุ่มนี้ตอนเต็มจอใช้เทมเพลตเดียวกับปุ่มย้อนกลับ ซึ่งวาดไอคอนด้วยเส้น SVG
  // หนา 3 หน่วย ปลายมน ตัวอักษร ✕ ของฟอนต์เส้นบางกว่าและปลายตัด
  // วางคู่กันแล้วจะเห็นว่าเป็นไอคอนคนละชุด ทั้งที่ปุ่มหน้าตาเหมือนกันเป๊ะ
  b.innerHTML = on ? CLOSE_ICON : '⛶';
  b.setAttribute('aria-label', on ? 'ปิดโหมดเต็มจอ' : 'ขยายเต็มจอ');
  b.title = b.getAttribute('aria-label');
  requestAnimationFrame(() => { drawPaintCat(); drawPickMap(); });
}
document.getElementById('paintMax').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setPaintMax(!createPanel.classList.contains('paint-full'));
});

// ── ย่อแถบข้าง ──
// ทำงานทั้งโหมดธรรมดาและโหมดเต็มจอ เพราะคลาสติดที่แผง ไม่ได้อิงโหมด
//
// ปุ่มเดียวยุบทั้งสองคอลัมน์ — เคยแยกสองปุ่มแล้วกลายเป็นสิบหกกรณี
// (สองสถานะ × สองโหมด × สองช่วงจอ) ซึ่งคุมตำแหน่งปุ่มให้ถูกทุกกรณีไม่ไหว
//
// ต้องวาดใหม่หลังสลับ ด้วยเหตุผลเดียวกับ setPaintMax: ขนาดที่แสดงเปลี่ยน
// และผ้าใบรหัสสีที่ใช้ตรวจว่านิ้วแตะส่วนไหนต้องตรงกับที่ตาเห็นเสมอ
function setFold(on) {
  const btn = document.getElementById('foldSide');
  createPanel.classList.toggle('fold-side', on);
  btn.setAttribute('aria-expanded', String(!on));
  btn.setAttribute('aria-label', on
    ? 'กางแถบเครื่องมือกับจานสี'
    : 'ย่อแถบเครื่องมือกับจานสี');
  document.getElementById('foldSideTxt').textContent = on ? 'เครื่องมือ' : 'ย่อ';
  requestAnimationFrame(() => { drawPaintCat(); drawPickMap(); });
}

document.getElementById('foldSide').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setFold(!createPanel.classList.contains('fold-side'));
});

document.getElementById('faceRotReset').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  const r = document.getElementById('faceRot');
  r.value = '0';
  r.dispatchEvent(new Event('input', { bubbles: true }));
});

document.getElementById('tabPaint').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setCreateTab('paint');
});
document.getElementById('tabFace').addEventListener('click', () => {
  unlockAudio(); sfx.fish(); setCreateTab('face');
});

// ── พื้นหลังสตูดิโอศิลปะของหน้าโหมดสร้างสรรค์ ── (ทั้งสองแท็บ + โหมดเต็มจอ)
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด/สลับเต็มจอ ลูปหยุดเองเมื่อแผงปิด
const createBg = makeCreativeBg(document.getElementById('createBg'),
  () => !createPanel.classList.contains('hidden'), createPanel.querySelector('.pop'));
new MutationObserver(() => createBg.kick()).observe(createPanel, { attributes: true, attributeFilter: ['class'] });
// เลือกสีใหม่ = แสงหลังตัวน้องเรืองเป็นสีนั้นแวบหนึ่ง — ตัวฟังแยกของตัวเอง ไม่แตะระบบเลือกสีเลย
document.getElementById('paintSwatches').addEventListener('click', (e) => {
  const b = e.target.closest('.pswatch');
  if (b) createBg.colorPulse(b.dataset.color);
});
document.getElementById('paintFree').addEventListener('change', (e) => createBg.colorPulse(e.target.value));

// ── ปุ่มของระบบสมบัติ ──────────────────────────────────────

document.getElementById('tdBack').addEventListener('click', () => {
  swapPanel(tDetailPanel, tFrom || stashPanel);
  if (tFrom === stashPanel) refreshStash();
  else paintLoadout();
});
document.getElementById('tdEquip').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  const r = toggleEquip(tCurrent);
  if (!r.ok) {
    sfx.shieldBreak();
    setMsg(document.getElementById('tdMsg'), r.reason, true);
    return;
  }
  sfx.fish();
  setMsg(document.getElementById('tdMsg'), r.equipped ? 'ติดตั้งแล้ว' : 'ถอดออกแล้ว');
  paintDetail();
  // ตัวเลขบนปุ่มหน้าเลือกด่านกับไอคอนในล็อบบี้ต้องตามทันที
  // ไม่ใช่รอจนกลับไปล็อบบี้แล้วค่อยอัปเดต
  refreshEquipCount();
  paintStashIcon();
});
document.getElementById('tdUpgrade').addEventListener('click', () => {
  unlockAudio(); sfx.fish();

  // ยังไม่มีชิ้นนี้: พาไปตู้กาช่าช่องสุ่มสมบัติเลย
  // ปิดหน้ารายละเอียดเองแทน swapPanel เพราะหน้าที่เปิดมันมา (รายการสมบัติ
  // หรือหน้าติดตั้ง) จะโผล่ค้างอยู่ใต้หน้าตู้กาช่าที่กำลังจะเปิด
  if (!ownsTreasure(tCurrent)) {
    tDetailPanel.classList.add('hidden');
    showGacha(true, 'treasure');
    return;
  }

  openUpgrade();
});

document.getElementById('upBack').addEventListener('click', () => {
  // ออกกลางช่วงชาร์จ: ต้องยกเลิกคิวด้วย ไม่งั้นผลจะไปเด้งในแผงที่ปิดไปแล้ว
  // แล้วค้างรออยู่อย่างนั้นจนกว่าจะเข้ามาใหม่ (ทองหักไปแล้วตั้งแต่ตอนกด ไม่มีอะไรหาย)
  // รอบตีรัวต้องหยุดด้วยเหตุผลเดียวกัน แต่หนักกว่า — มันจะหักทองต่อไปเรื่อย ๆ
  // ทั้งที่ผู้เล่นออกจากหน้าไปแล้วและมองไม่เห็นว่ากำลังเสียทองอยู่
  stopAuto();
  resetUpgradeAnim();
  swapPanel(upPanel, tDetailPanel);
  paintDetail();   // ขั้นอาจเพิ่งขึ้น ต้องวาดใหม่ ไม่ใช่โชว์ค่าเก่า
});
document.getElementById('upGo').addEventListener('click', doUpgrade);
document.getElementById('upAuto').addEventListener('click', toggleAuto);

document.getElementById('loadoutOpen').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showLoadout(true);
});
document.getElementById('loadBack').addEventListener('click', () => showLoadout(false));
// ── พื้นหลังร้านเซอร์ไพรส์ของหน้าตู้กาช่า (ทั้งสองตู้) ──
// ตัวเฝ้าคลาสของแผงปลุกลูปตอนแผงเปิด (ทางไหนก็ได้ รวมกลับจากหน้ารายการ "ดูอื่นๆ") ลูปหยุดเองเมื่อแผงปิด
const gachaPanelEl = document.getElementById('gachaPanel');
const gachaMagic = makeSoftBg(document.getElementById('gachaMagic'),
  () => !gachaPanelEl.classList.contains('hidden') && !cineRun, 'lilac', 14);   // พักระหว่างฉากเปิดกาช่า (ฉากคลุมทั้งเวที)
new MutationObserver(() => gachaMagic.kick()).observe(gachaPanelEl, { attributes: true, attributeFilter: ['class'] });

document.getElementById('btnGacha').addEventListener('click', () => {
  unlockAudio(); startMusic();
  showGacha(true);
});
document.getElementById('gachaBack').addEventListener('click', backFromGacha);

// ── สลับช่องสมบัติ/สกิน ──
document.getElementById('tabTreasure').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setTab('treasure');
});
document.getElementById('tabSkin').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setTab('skin');
});

// ── คอลัมน์ซ้ายหน้าตู้ (แบบผู้ใช้ 8 ธ.ค. 2026): ปุ่มแลกโทเคน + การ์ดตั๋วของแต่ละตู้ ──
// 1 ตู้ = 1 สกิน S (gacha.js MACHINES) · กดตั๋ว = เลือกตู้นั้น (ป้ายโปรโมท ราคา โทเคน เปลี่ยนตาม — paintMachine)
// มุมการ์ดบอกจำนวนตั๋วของตู้ (แจกในกิจกรรม) · ภาพตั๋ว/โทเคน = render/item-art.js โหลดตอนเปิดหน้าตู้ครั้งแรก · ภาพนิ่ง
// (ฟังก์ชันประกาศล้วน ไม่มีตัวแปร let ข้างนอก — refreshGacha เรียกได้ทุกเวลา ไม่ติด TDZ)
function buildGTickets() {
  if (buildGTickets.done) return;
  buildGTickets.done = true;
  ensureFrameArt().catch(() => {});
  // ภาพพื้นหลังโปรไฟล์ (การ์ดของรางวัล) — มาทีหลังหน้าแลกเปิดอยู่ = วาดแท็บของรางวัลใหม่
  ensureBgArt().then(() => { if (!document.getElementById('tokPop').classList.contains('hidden')) buildTokRewards(); }).catch(() => {});
  import('./render/item-art.js').then((mod) => {
    gItemArt = mod;
    document.getElementById('gTickets').innerHTML = MACHINES.map((m) => {
      const it = mod.ITEMS.find((x) => x.id === m.ticket);
      return it ? '<button type="button" class="gtk" data-skin="' + m.id + '" aria-label="' + tr(it.name) + '">'
        + it.svg({ anim: false }) + '<span class="gtk-n zero" aria-hidden="true">×0</span></button>' : '';
    }).join('');
    if (!gachaPanel.classList.contains('hidden') && !gIsT()) paintMachine();
    if (!document.getElementById('tokPop').classList.contains('hidden')) buildTokPop();   // เปิดหน้าแลกก่อนภาพโทเคนมา = วาดใหม่
    if (!gListPanel.classList.contains('hidden')) buildGList();   // หน้า "ของที่มีในตู้นี้" ก็เหมือนกัน
  }).catch(() => { buildGTickets.done = false; });
}
// กดตั๋ว = เลือกตู้ของตั๋วใบนั้น
document.getElementById('gTickets').addEventListener('click', (e) => {
  const b = e.target.closest('.gtk');
  if (!b || gIsT()) return;
  unlockAudio(); sfx.fish();
  const at = MACHINES.findIndex((m) => m.id === b.dataset.skin);
  if (at >= 0 && at !== promoI) paintPromo(at - promoI);
});

// ── หน้าแลกโทเคน (ปุ่ม "แลกโทเคน" + ป้ายโทเคนบนแบนเนอร์ · แบบผู้ใช้ 8 ธ.ค. 2026) ──
// กรอบตั๋วชมพู + ริบบิ้นหัวเรื่อง + ดาวห้อย · ตู้ละการ์ด: รูปการ์ดสกิน S (ชุดเดียวกับคลังน้อง — paintOutfitArt)
// ใต้การ์ด = ป้ายโทเคน x/30 + ปุ่ม: ทอง "แลกเลย" (ครบ) · เม็ดลาเวนเดอร์ "ยังไม่ครบ" · "มีแล้ว"
// แลกได้ = ถามยืนยันก่อน (หักโทเคนคืนไม่ได้) → ได้ชุด → หน้ารับรางวัล + ท่าเปิดตัวแบบสุ่มได้
const tokPop = document.getElementById('tokPop');
/** ดาวห้อยเชือกเหนือกรอบ (ทองห้าแฉก + ประกายชมพู) — วาดครั้งเดียว · หลบกลางที่ริบบิ้นอยู่ */
function tokStarsSvg() {
  const pts = (cx, cy, n, r1, r2, rot = -Math.PI / 2) => Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? r2 : r1, t = rot + (i * Math.PI) / n;
    return (cx + r * Math.cos(t)).toFixed(1) + ' ' + (cy + r * Math.sin(t)).toFixed(1);
  }).join(' ');
  // [x, ความยาวเชือก, ชนิด, ขนาด] — g = ดาวทอง · p = ประกายชมพูแปดแฉก · q = ประกายชมพูสี่แฉก
  const S = [[30, 70, 'g', 30], [92, 30, 'p', 26], [140, 62, 'g', 20], [196, 26, 'q', 30], [258, 66, 'g', 24],
    [742, 64, 'g', 26], [800, 24, 'p', 24], [852, 60, 'g', 20], [910, 28, 'q', 30], [968, 66, 'g', 24]];
  return '<svg viewBox="0 0 1000 120" preserveAspectRatio="xMidYMin meet">'
    + '<defs><linearGradient id="tkStG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1A8"/><stop offset="1" stop-color="#F6C445"/></linearGradient>'
    + '<linearGradient id="tkStP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE0EC"/><stop offset="1" stop-color="#F7A6C8"/></linearGradient></defs>'
    + S.map(([x, len, k, r], i) => '<g class="tk-st" style="transform-origin:' + x + 'px 0px;animation-delay:' + (-(i * 0.37) % 3).toFixed(2) + 's">'
      + '<path d="M' + x + ' 0V' + (len - r * 0.6) + '" stroke="#E9A85A" stroke-width="2" stroke-linecap="round"/>'
      + '<circle cx="' + x + '" cy="' + (len * 0.42).toFixed(1) + '" r="3.4" fill="#FFF6FA" stroke="#F4B6CE" stroke-width="1.3"/>'   // มุกร้อยบนเชือก
      + (k === 'g'
        ? '<polygon points="' + pts(x, len, 5, r, r * 0.46) + '" fill="url(#tkStG)" stroke="#F0B13A" stroke-width="1.5" stroke-linejoin="round"/>'
        : '<polygon points="' + pts(x, len, k === 'p' ? 8 : 4, r, r * (k === 'p' ? 0.2 : 0.16)) + '" fill="url(#tkStP)" stroke="#F3A0C2" stroke-width="1.2" stroke-linejoin="round"/>')
      + '</g>').join('')
    + '</svg>';
}
function buildTokPop() {
  const stars = document.getElementById('tokStars');
  if (!stars.firstChild) stars.innerHTML = tokStarsSvg();
  const list = document.getElementById('tokList');
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  list.innerHTML = MACHINES.map((m) => {
    const st = exchangeState(m.id), have = tokenCount(m.id);
    // ไม่มีปุ่มใต้ป้าย/ป้าย "ครบแล้ว" (ผู้ใช้ 8 ธ.ค. 2026: "ผู้เล่นทราบอยู่แล้ว") — ครบ = การ์ดเรืองแสงรุ้งพาสเทล แล้วแตะการ์ด/ป้ายโทเคนเพื่อแลก
    // รับแล้ว (มีสกินแล้ว): ป้ายโทเคนขึ้นเต็มหลอดสีทอง + "รับแล้ว" แทนตัวเลข · ยังไม่ครบ: ตัวเลข x/30 อย่างเดียว
    const cnt = st === 'owned'
      ? '<span class="tok-st">' + CHECK + '<span>รับแล้ว</span></span>'
      : '<span class="tok-n"><b>' + Math.min(have, 999) + '</b><i>/' + TOKEN_NEED + '</i></span>';
    const fill = st === 'owned' ? 100 : Math.min(100, (have / TOKEN_NEED) * 100);
    const tag = st === 'ok' ? 'button type="button" aria-label="แลก ' + outfitById(m.id).name + '"' : 'div';
    return '<div class="tok-item' + (st === 'ok' ? ' ready' : '') + (st === 'owned' ? ' owned' : '') + '" data-m="' + m.id + '">'
      + '<' + tag + ' class="tok-oc"><span class="oc-art"><canvas></canvas></span><b>' + outfitById(m.id).name + '</b>'
      + '</' + tag.split(' ')[0] + '>'
      + '<div class="tok-pill' + (st === 'owned' ? ' done' : '') + '"><span class="tok-art" aria-hidden="true">' + itemSvg(m.token) + '</span>'
      + '<span class="tok-cnt">' + cnt
      + '<span class="tok-bar" aria-hidden="true"><i style="width:' + fill + '%"></i></span></span></div>'
      + '</div>';
  }).join('');
  // ป้ายระดับ S มุมการ์ด (ภาพเดียวกับการ์ดชุดทั้งเกม)
  list.querySelectorAll('.tok-oc').forEach((card) => { const sign = tierSign('high'); if (sign) card.appendChild(sign); });
  syncOutfitCards();   // รูปการ์ดจากหลังบ้าน (ไม่รอ — ได้แล้ววาดการ์ดใหม่เอง)
  list.querySelectorAll('.tok-item canvas').forEach((cv, i) => paintOutfitArt(cv, getSkin(), outfitById(MACHINES[i].id)));
}
// ── หน้าแลกโทเคน แท็บ "ของรางวัลอื่น" (ผู้ใช้ 9 ธ.ค. 2026 · ข้อมูล = gacha.js tokenRewards) ──
// ชิปเลือกโทเคนของตู้ (ภาพโทเคน + จำนวน) → การ์ดของรางวัลของตู้นั้น: สีชุดแบบใหม่ · ของแต่งบ้าน · กรอบโปรไฟล์ · ตั๋วตู้อื่น 3 ใบ
// แลกได้ = เรืองรุ้งพาสเทล แตะแล้วถามยืนยัน · ได้แล้ว = "✓ รับแล้ว" · ไม่พอ = จางลง
// ภาพตอนนี้เป็นภาพชั่วคราว (สีชุด = การ์ดสกินเปลี่ยนเฉดสี · ของแต่งบ้าน/กรอบ = ไอคอนขาวบนพื้นสีตู้) — วาดของจริงทีละอย่างทีหลัง
// (ตัวแปรเก็บบนฟังก์ชัน ไม่มี let ข้างนอก — ไม่ติด TDZ)
const RW_GLYPH = {
  frame: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="8" width="32" height="32" rx="9" fill="none" stroke="#FFFFFF" stroke-width="4.5"/><g fill="#FFFFFF"><circle cx="24" cy="21" r="5"/><path d="M14.5 35c1.8-5.4 5.4-7.6 9.5-7.6s7.7 2.2 9.5 7.6z"/></g></svg>',
};
function buildTokRewards() {
  const mid = buildTokRewards.m || gMachine;
  buildTokRewards.m = mid;
  const m = machineById(mid);
  document.getElementById('tokMChips').innerHTML = MACHINES.map((x) => '<button type="button" class="tok-mchip' + (x.id === mid ? ' on' : '')
    + '" data-m="' + x.id + '" aria-pressed="' + (x.id === mid) + '" aria-label="โทเคน ' + outfitById(x.id).name + ' ' + tokenCount(x.id) + '">'
    + '<span class="tok-mchip-art" aria-hidden="true">' + itemSvg(x.token) + '</span><b>' + Math.min(tokenCount(x.id), 999) + '</b></button>').join('');
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const box = document.getElementById('tokRw');
  box.innerHTML = tokenRewards(m.id).map((r) => {
    const st = rewardState(m.id, r);
    const art = rwArt(m, r);
    // ได้แล้ว = ติ๊กถูก + "รับแล้ว" แปะกลางภาพ ไม่มีกรอบ (ผู้ใช้ 9 ธ.ค. 2026 · อนาคตแทนด้วยตราปั๊มรับแล้วของเกม — แก้ที่ .rw-stamp ที่เดียว) · ยังไม่ได้ = ราคาข้างล่าง
    const owned = st === 'owned';
    const foot = owned ? '' : '<span class="rw-cost"><span class="rw-tok" aria-hidden="true">' + itemSvg(m.token) + '</span><i>' + r.cost + '</i></span>';
    const stamp = owned ? '<span class="rw-stamp">' + CHECK + '<b>รับแล้ว</b></span>' : '';
    // พื้นหลังโปรไฟล์ = การ์ดใหญ่ซ้ายสุด ภาพเต็ม + แถบชื่อจิ๋ว · บอกว่าได้ 2 อย่าง · กรอบโปรไฟล์/สีชุดซ้อนกันข้างขวา · ตั๋วต่อแถวบน (ผู้ใช้ 9 ธ.ค. 2026 — ตำแหน่งตั้งใน style.css .rw-k-*)
    const wide = r.kind === 'bg';
    return '<button type="button" class="rw-card rw-k-' + r.kind + ' st-' + st + (wide ? ' rw-wide' : '') + (r.kind === 'ticket' ? ' rw-tk' : '') + '" data-rid="' + r.id + '"' + (st === 'ok' ? '' : ' disabled')
      + ' aria-label="' + r.name + (owned ? ' รับแล้ว' : ' ' + r.cost + ' โทเคน') + '"><span class="rw-artwrap">' + art + stamp + '</span><b class="rw-name">' + r.name + '</b>'
      + (wide ? '<small class="rw-sub">การ์ดโปรไฟล์ + แถบชื่อหน้าแรก</small><i class="rw-two">ได้ 2 อย่าง</i>' : '') + foot + '</button>';
  }).join('');
  box.querySelectorAll('.rw-color canvas').forEach((cv) => paintOutfitArt(cv, getSkin(), outfitById(m.id)));
  paintMiniPlates(box);
}
/** ภาพของรางวัล (การ์ดในแท็บ + กล่องยืนยัน) — ผ้าใบสีชุดต้องวาดหลังใส่ลงหน้า (paintOutfitArt) */
function rwArt(m, r) {
  const [bgA, bgB] = GL_TOK_BG_RW[m.id] || GL_TOK_BG_RW.sweet;
  return r.kind === 'ticket' ? '<span class="rw-art rw-ticket">' + itemSvg(machineById(r.ticketFor).ticket) + '</span>'
    : r.kind === 'color' ? '<span class="rw-art rw-color"><canvas></canvas></span>'
      : r.kind === 'bg' && ensureBgArt.mod ? '<span class="rw-art rw-bg"><span class="rw-bg-scene">' + ensureBgArt.mod.PROFILE_BGS[m.id]({ anim: false }) + '</span>' + miniPlate(m.id) + '</span>'
      : r.kind === 'frame' && ensureFrameArt.mod ? '<span class="rw-art rw-frame" style="--rw-a:' + bgA + ';--rw-b:' + bgB + '"><i class="rw-frame-face"></i>' + ensureFrameArt.mod.PROFILE_FRAMES[m.id]() + '</span>'
      : '<span class="rw-art rw-glyph" style="--rw-a:' + bgA + ';--rw-b:' + bgB + '">' + RW_GLYPH[r.kind] + '</span>';
}
/**
 * กล่องยืนยันของหน้าแลกโทเคน — คืน Promise<boolean> (แลก = true · ยกเลิก/แตะพื้นหลัง = false)
 * { title, art (HTML ภาพ), color (id ชุดที่ต้องวาดลงผ้าใบในภาพ), name, m (ตู้ — ภาพโทเคน), cost, done (ได้รับแล้ว: ปุ่มตกลงปุ่มเดียว) }
 */
function tokConfirm({ title, art, color = null, name, m = null, cost = 0, done = false }) {
  const box = document.getElementById('tokCf');
  if (tokConfirm.cancel) tokConfirm.cancel();
  document.getElementById('tokCfTitle').textContent = title;
  const artBox = document.getElementById('tokCfArt');
  artBox.innerHTML = art;
  const cv = artBox.querySelector('canvas');
  if (cv && color) paintOutfitArt(cv, getSkin(), outfitById(color));
  paintMiniPlates(artBox);   // พื้นหลังโปรไฟล์: แถบชื่อจิ๋วใต้ภาพ
  document.getElementById('tokCfName').textContent = name;
  document.getElementById('tokCfDeal').style.display = done ? 'none' : '';   // style ไม่ใช่ hidden — กฎ CSS ตั้ง display เอง
  if (!done && m) {
    const have = tokenCount(m.id);
    box.querySelector('.tok-cf-tok').innerHTML = itemSvg(m.token);
    document.getElementById('tokCfCost').textContent = '×' + cost;
    document.getElementById('tokCfHave').textContent = have;
    document.getElementById('tokCfLeft').textContent = Math.max(0, have - cost);
  }
  const yes = document.getElementById('tokCfYes'), no = document.getElementById('tokCfNo');
  yes.textContent = done ? 'ตกลง' : 'แลกเลย';
  yes.classList.toggle('buy', !done);
  yes.classList.toggle('okbtn', done);
  no.style.display = done ? 'none' : '';
  box.classList.toggle('done', done);
  box.classList.remove('hidden');
  return new Promise((resolve) => {
    const end = (v) => {
      tokConfirm.cancel = null;
      box.classList.add('hidden');
      yes.removeEventListener('click', onYes);
      no.removeEventListener('click', onNo);
      box.removeEventListener('click', onBack);
      resolve(v);
    };
    const onYes = () => { unlockAudio(); sfx.fish(); end(true); };
    const onNo = () => { unlockAudio(); sfx.fish(); end(false); };
    const onBack = (e) => { if (e.target === box) onNo(); };
    yes.addEventListener('click', onYes);
    no.addEventListener('click', onNo);
    box.addEventListener('click', onBack);
    tokConfirm.cancel = () => end(false);
  });
}

const GL_TOK_BG_RW = { sweet: ['#FFB3D9', '#F27DB8'], princess: ['#A9D2FF', '#6E9CF0'], noble: ['#B9B8F5', '#7E7ED8'], chawee: ['#E9C98A', '#B98A3C'] };
function setTokTab(tab) {
  const more = tab === 'more';
  for (const b of document.querySelectorAll('#tokPop .tok-tab')) {
    const on = b.dataset.tab === tab;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  document.getElementById('tokList').classList.toggle('hidden', more);
  document.getElementById('tokRwPage').classList.toggle('hidden', !more);
  if (more) buildTokRewards();
}
document.querySelector('#tokPop .tok-tabs').addEventListener('click', (e) => {
  const b = e.target.closest('.tok-tab');
  if (!b || b.classList.contains('on')) return;
  unlockAudio(); sfx.fish();
  setTokTab(b.dataset.tab);
});
document.getElementById('tokMChips').addEventListener('click', (e) => {
  const b = e.target.closest('.tok-mchip');
  if (!b || b.classList.contains('on')) return;
  unlockAudio(); sfx.fish();
  buildTokRewards.m = b.dataset.m;
  buildTokRewards();
});
document.getElementById('tokRw').addEventListener('click', async (e) => {
  const b = e.target.closest('.rw-card');
  if (!b || b.disabled) return;
  unlockAudio(); sfx.fish();
  const mid = buildTokRewards.m, r = tokenRewards(mid).find((x) => x.id === b.dataset.rid);
  if (!r) return;
  const m = machineById(mid);
  const ok = await tokConfirm({ title: 'แลกของรางวัล', art: rwArt(m, r), color: r.kind === 'color' ? m.id : null, name: r.name, m, cost: r.cost });
  if (!ok || gachaPanel.classList.contains('hidden')) return;
  const got = exchangeReward(mid, r.id);
  buildTokRewards();
  paintMachine();   // โทเคน/ตั๋วบนป้ายและช่องตั๋วข้างบนเปลี่ยน
  if (!got) return;
  sfx.bonus();
  await tokConfirm({ title: 'ได้รับแล้ว!', art: rwArt(m, got), color: got.kind === 'color' ? m.id : null, name: got.name + (got.kind === 'ticket' ? ' ×1' : ''), done: true });
});
function showTokPop(on) {
  if (!on) tokConfirm.cancel?.();
  if (on) { buildTokPop(); buildTokRewards.m = gMachine; setTokTab('skin'); }   // เปิดใหม่ = แท็บสกิน S · โทเคนของตู้ที่เลือก
  tokPop.classList.toggle('hidden', !on);
}
document.getElementById('tokSwap').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showTokPop(true);
});
document.getElementById('gpTok').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showTokPop(true);
});
document.getElementById('tokClose').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showTokPop(false);
});
document.getElementById('tokList').addEventListener('click', async (e) => {
  const b = e.target.closest('.tok-item.ready');   // แตะการ์ดที่เรืองแสง (หรือป้ายโทเคนใต้การ์ด) = แลก
  if (!b) return;
  unlockAudio(); sfx.fish();
  const id = b.dataset.m;
  const name = outfitById(id).name;
  const ok = await tokConfirm({ title: 'แลกสกินระดับ S', art: '<span class="rw-art rw-skin"><canvas></canvas></span>', color: id, name, m: machineById(id), cost: TOKEN_NEED });
  if (!ok || gachaPanel.classList.contains('hidden')) return;
  const o = exchangeTokens(id);
  if (!o) { buildTokPop(); return; }
  showTokPop(false);
  gMachine = o.id;
  heroId = o.id;
  closeResult();
  sfx.bonus();
  const results = [{ kind: 'outfit', outfit: o, isNew: true, refund: 0 }];
  const reveals = skinRevealIds(results);
  showOutfitResults(results, reveals.length > 0);
  playSkinReveals(reveals);
  refreshGacha();
  refreshHome();
});

// หน้ารายการของทั้งตู้ — เข้าจากปุ่ม "ดูอื่นๆ" มุมขวาบนของกรอบตู้
document.getElementById('gachaMore').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showGList(true);
});
document.getElementById('glBack').addEventListener('click', () => showGList(false));

// อัตราการสุ่มซ่อนอยู่ใต้ปุ่ม ! — เปิดค้างไว้ไม่ได้ เพราะมันบังปุ่มสุ่มข้างใต้
const oddsPop = document.getElementById('oddsPop');
/**
 * เปิดป๊อปอัพข้าง ๆ ปุ่ม ! ที่กด (ผู้ใช้ 10 พ.ย. 2026) — ลอยเหนือปุ่ม กลางตรงปุ่ม ไม่พอที่ข้างบน = ไว้ใต้ปุ่ม
 * ดันเข้าในกรอบการ์ดเสมอ · ไม่มีปุ่ม = กลางการ์ดแบบเดิม
 */
function showOdds(on, btn = null) {
  oddsPop.classList.toggle('hidden', !on);
  oddsPop.style.left = oddsPop.style.top = oddsPop.style.transform = '';
  const box = oddsPop.offsetParent;
  if (!on || !btn || !box) return;
  const b = btn.getBoundingClientRect(), r = box.getBoundingClientRect();
  if (!b.width || !r.width) return;
  const k = box.offsetWidth / r.width;   // เวทีถูกย่อด้วย transform ได้
  const w = oddsPop.offsetWidth, h = oddsPop.offsetHeight, gap = 8, pad = 8;
  const bx = (b.left - r.left) * k, by = (b.top - r.top) * k, bw = b.width * k, bh = b.height * k;
  const x = Math.min(Math.max(bx + bw / 2 - w / 2, pad), box.clientWidth - w - pad);
  let y = by - gap - h;
  if (y < pad) y = Math.min(by + bh + gap, box.clientHeight - h - pad);
  oddsPop.style.left = Math.round(x) + 'px';
  oddsPop.style.top = Math.round(y) + 'px';
  oddsPop.style.transform = 'none';
}
document.getElementById('oddsBtn').addEventListener('click', (e) => {
  unlockAudio(); sfx.fish();
  sfx.fish();
  showOdds(oddsPop.classList.contains('hidden'), e.currentTarget);
});
document.getElementById('oddsClose').addEventListener('click', () => showOdds(false));

// กล่องผลสุ่มคลุมทั้งการ์ดไว้ ปิดไม่ได้ = ค้างจนต้องรีเฟรชหน้า
// จึงรับทั้งปุ่ม "ตกลง" และการแตะที่ไหนก็ได้บนกล่อง เผื่อผู้เล่นแตะมั่ว ๆ ก่อน
const gotBox = document.getElementById('gachaResult');
gotBox.addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  sfx.fish();
  closeResult();
});
document.getElementById('modeRank').addEventListener('click', () => {
  unlockAudio(); startMusic(); sfx.fish();
  rankStageId = getStage().id;
  buildRankStages();
  buildRank();
  swapPanel(modePanel, rankPanel);
});
document.getElementById('rankBack').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  swapPanel(rankPanel, modePanel);
});
// จำนวนครั้งของปุ่มใบที่สองต่างกันคนละช่อง (สมบัติ 3 / ชุด 5) จึงถามจากช่องที่เปิดอยู่
document.getElementById('pull1').addEventListener('click', () => doPull(1));
document.getElementById('gpPull1').addEventListener('click', () => doPull(1));
document.getElementById('gpPull5').addEventListener('click', () => doPull(gMulti()));
document.getElementById('gpPrev').addEventListener('click', () => { unlockAudio(); sfx.fish(); paintPromo(-1); });
document.getElementById('gpNext').addEventListener('click', () => { unlockAudio(); sfx.fish(); paintPromo(1); });
document.getElementById('gpMore').addEventListener('click', () => { unlockAudio(); sfx.fish(); showGList(true); });
document.getElementById('gpOdds').addEventListener('click', (e) => {
  unlockAudio(); sfx.fish();
  showOdds(oddsPop.classList.contains('hidden'), e.currentTarget);
});
// แตะรูปโปรโมท = หน้ารายละเอียดของสกินนั้น (ท่าเปิดตัว) — กลับมาที่ตู้นี้
// ปัดรูปซ้าย/ขวา = เลื่อนสกิน (แบบมีลูกศรซ้ายอันเดียว ทางขวาถูกตู้บัง)
let gpSwipe = null;
const gpOpenBtn = document.getElementById('gpOpen');
gpOpenBtn.addEventListener('pointerdown', (e) => { gpSwipe = { x: e.clientX, y: e.clientY, moved: false }; });
gpOpenBtn.addEventListener('pointerup', (e) => {
  if (!gpSwipe) return;
  const dx = e.clientX - gpSwipe.x, dy = e.clientY - gpSwipe.y;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    gpSwipe.moved = true;
    unlockAudio(); sfx.fish();
    paintPromo(dx < 0 ? 1 : -1);
  }
});
gpOpenBtn.addEventListener('click', () => {
  if (gpSwipe?.moved) { gpSwipe = null; return; }   // ปัดแล้วไม่นับเป็นการแตะ
  gpSwipe = null;
  const o = promoList()[promoI];
  if (!o) return;
  const outfit = o.custom ? o.custom.outfit : o.id;   // รูปของแอดมิน: เปิดชุดที่ลิงก์ไว้ (ไม่ได้ลิงก์ = แตะแล้วไม่ไปไหน)
  if (!outfit || outfitById(outfit).id !== outfit) return;   // id ไม่มีในเกม (ซ่อน/ลบไปแล้ว) = ไม่เปิด
  unlockAudio(); sfx.fish();
  clearTimeout(promoTimer);
  openOutfitDetail(outfit, gachaPanel);
});
document.getElementById('pull5').addEventListener('click', () => doPull(gMulti()));
document.getElementById('homeBtn').addEventListener('click', () => { sfx.quit(); goHome(); });

// ── เลิกเล่น = จบตานั้นจริง ๆ ไม่ใช่ทิ้ง ──
//
// เดิมกดแล้วเด้งกลับหน้าแรกเลย ตาที่เพิ่งเล่นจึงหายไปเงียบ ๆ ทั้งที่เล่นจบแล้ว
// ไม่ได้ XP ไม่ได้นับสถิติ และไม่มีหน้าสรุปให้ดูว่าทำได้เท่าไหร่
//
// ตอนนี้เดินทางเดียวกับตอนตาย: ปิดหน้าหยุด → ปิดรอบเล่น → เปิดหน้าสรุป
// ซึ่ง showGameOver() เป็นคนนับ XP กับสถิติให้เองอยู่แล้ว
//
// ต่างจากปุ่ม "เริ่มใหม่" ที่ยังไม่ตายแล้วกดทิ้งตานั้น — อันนั้นไม่ผ่านหน้านี้
// จึงไม่นับ ตามที่ตั้งใจ
document.getElementById('quitBtn').addEventListener('click', () => {
  sfx.quit();
  if (game.weekly) return game.finishWeekly('quit');
  game.bankBest();
  pausePanel.classList.add('hidden');
  // ปุ่มบนแถบในจอต้องกลับเป็นรูปหยุด ไม่งั้นค้างเป็นสามเหลี่ยม "เล่นต่อ"
  // ทั้งที่ไม่มีรอบเล่นให้เล่นต่อแล้ว
  pauseBtn.classList.remove('playing');
  pauseBtn.setAttribute('aria-label', 'หยุดชั่วคราว');
  // ปิดรอบเล่นให้เรียบร้อยก่อนสรุป ไม่งั้นเกมยังค้างสถานะ "หยุดอยู่"
  // แล้วกด Space ในหน้าสรุปจะไปสั่งเล่นต่อรอบที่จบไปแล้ว
  game.state = STATE.DEAD;
  showGameOver(true);
});

refreshHome();

function countUp(el, target, ms, suffix = '') {
  const show = (n) => { el.textContent = n.toLocaleString('en-US') + suffix; };
  if (reduceMotion.matches || target <= 0) return show(target);

  const gen = countGen;
  const t0 = performance.now();
  const step = (now) => {
    if (gen !== countGen) return;   // มีหน้าสรุปรอบใหม่มาแล้ว รอบนี้ทิ้ง
    const p = Math.min(1, (now - t0) / ms);
    // ช้าลงตอนท้าย ตัวเลขจึงดู "ไต่เข้าหาค่าจริง" ไม่ใช่วิ่งเท่ากันหมดแล้วหยุดกึก
    show(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * @param quit true = มาจากปุ่ม "เลิกเล่น" (เลือกจบเอง)
 *             false/ไม่ส่ง = ตายคาสนาม — onGameOver ของ game เรียกแบบไม่ส่งอาร์กิวเมนต์
 *             จึงตกมาที่ค่าปริยายนี้เอง
 */
/**
 * น้องตกหลุม — ถามก่อนว่าจ่ายทองดึงขึ้นมาไหม
 *
 * ── ทำไมทองไม่พอแล้วข้ามไปเลย ไม่ขึ้นกล่องให้ดู ──
 * กล่องที่กดยืนยันไม่ได้คือทางตัน ผู้เล่นที่เพิ่งตายต้องกดปิดอีกทีเปล่า ๆ
 * ก่อนจะได้เห็นหน้าสรุป ยอดทองอยู่บนหน้าแรกอยู่แล้ว ไม่ต้องมาบอกซ้ำตอนนี้
 *
 * ── ทำไมต้องอ่านยอดทองใหม่หลังกล่องปิด ──
 * เหตุผลเดียวกับ buySkin() — ระหว่างกล่องเปิดค้าง การซิงก์จากเครื่องอื่น
 * อาจหักทองไปแล้ว ถ้าเชื่อยอดที่อ่านไว้ตอนแรกจะหักจนติดลบได้
 */
async function askRevive() {
  // ราคาไต่ขึ้นทุกครั้งในตาเดียวกัน (ดู Game.reviveCost) จึงต้องอ่านจากเกม
  // ไม่ใช่จาก REVIVE.cost ตรง ๆ ซึ่งเป็นแค่ราคาฐานของครั้งแรก
  const cost = game.reviveCost;
  if (getGold() < cost) return showGameOver();

  // บอกว่าเป็นครั้งที่เท่าไหร่ตั้งแต่ครั้งที่สองเป็นต้นไป
  // ไม่งั้นผู้เล่นจะเห็นแค่ราคาที่แพงขึ้นเฉย ๆ แล้วอ่านเป็นบั๊คมากกว่าเป็นกติกา
  const nth = game.revives + 1;
  const ok = await confirmBox({
    title: 'น้องตกหลุม!',
    body: 'ดึงน้องขึ้นมาวิ่งต่อจากตรงนี้ไหม คะแนน ระยะทาง และของที่เก็บไว้ยังอยู่ครบ'
      + (nth > 1 ? ' — ครั้งที่ ' + nth + ' ของตานี้ ราคาขึ้นทุกครั้งที่ดึง' : ''),
    cost,
    after: 'ทองคงเหลือหลังใช้ ' + (getGold() - cost).toLocaleString('en-US'),
    okText: 'ดึงน้องขึ้นมา',
    cancelText: 'ไม่ดีกว่าเเง้',
    // จังหวะนี้เป็นจังหวะใหญ่ของตา ไม่ใช่กล่องยืนยันทั่วไป จึงใช้หน้าตาชุดเดียวกับหน้าจบรอบ
    look: 'card',
    // ไม่ส่ง art มาโดยตั้งใจ — รูปแมวตรงนี้เป็นตัวเดียวกับที่ผู้เล่นเพิ่งเห็นวิ่งอยู่
    // มันไม่ได้บอกอะไรที่ยังไม่รู้ มีแต่ดันราคากับปุ่มให้เลื่อนต่ำลงไปอีก
    // ต่างจากกล่องซื้อสกินที่รูปคือ "ของที่กำลังจะซื้อ" ซึ่งจำเป็นต้องเห็นก่อนจ่าย
  });
  // เช็คว่ายังตายอยู่จริงก่อนเปิดหน้าสรุป
  // startRun() สั่ง game.start() ก่อนแล้วค่อย closeAllPanels() ซึ่งไปยกเลิกกล่องนี้
  // ถ้าไม่กัน คนที่กดเล่นใหม่ระหว่างกล่องเปิดค้างจะได้หน้าสรุปทับตาที่เพิ่งเริ่ม
  if (!ok) {
    if (game.state === STATE.DEAD) showGameOver();
    return;
  }

  if (getGold() < cost) {
    if (game.state === STATE.DEAD) showGameOver();
    return;
  }

  addGold(-cost);
  refreshProfile();   // ยอดทองบนการ์ดล็อบบี้ต้องตรงตั้งแต่ตอนนี้ ไม่ใช่รอจบตา
  // revive() คืน false ถ้าไม่ได้อยู่ในสถานะตายแล้ว (เช่นกดเริ่มใหม่ระหว่างกล่องเปิดค้าง)
  // กรณีนั้นทองถูกหักไปแล้วแต่ไม่มีตาให้ต่อ จึงต้องคืนให้
  // ต้องคืนด้วย cost ตัวเดียวกับที่หัก ไม่ใช่ game.reviveCost ที่อ่านใหม่
  // เพราะถ้า revive() สำเร็จไปแล้วบางส่วน ตัวนับอาจขยับจนราคาไม่ตรงกับที่จ่ายไป
  if (!game.revive()) {
    addGold(cost);
    refreshProfile();
    return;
  }
  sfx.upWin();
}

// ── ปุ่ม ! ท้ายคำนำหน้าเข้าสู่ระบบ ──
// เด้งป๊อปอัพเล็กบอกอายุข้อมูลของการเล่นแบบผู้มาเยือน
// aria-expanded เป็นแหล่งความจริงอันเดียว ทั้ง CSS และโปรแกรมอ่านจออ่านจากที่เดียวกัน
function showGuestNote(on) {
  document.getElementById('guestInfo').setAttribute('aria-expanded', on ? 'true' : 'false');
  document.getElementById('guestNote').classList.toggle('hidden', !on);
}

document.getElementById('guestInfo').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  // กดปุ่มเดิมซ้ำตอนเปิดอยู่ = ปิด คนที่กดผิดจึงกดที่เดิมเพื่อถอยได้
  showGuestNote(document.getElementById('guestInfo').getAttribute('aria-expanded') !== 'true');
});
document.getElementById('guestNoteOk').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  showGuestNote(false);
});
// กดพื้นหลังนอกฟองก็ปิด — ทางออกที่คนคาดหวังจากกล่องลอยแบบนี้
// เทียบ target กับ currentTarget เพื่อไม่ให้การกดในฟองไหลออกมาปิดตัวเอง
document.getElementById('guestNote').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) showGuestNote(false);
});

function showWeeklyResult(weekly) {
  closeAllPanels();
  startMusic();
  pauseBtn.classList.remove('playing');
  pauseBtn.setAttribute('aria-label', 'หยุดชั่วคราว');
  const { outcome, index, stages, save } = weekly;
  const won = outcome === 'won', cleared = outcome === 'cleared', stay = !won && !cleared;
  if ((won || cleared) && !TRYING) saveWeekly(save);
  const $ = (id) => document.getElementById(id);
  $('weeklyResultTitle').textContent = won ? 'ชนะบอสกล้วยแล้ว!' : cleared ? `ผ่านด่าน ${index + 1} แล้ว!` : outcome === 'lost' ? 'หัวใจหมดแล้ว' : 'พักการผจญภัยไว้ก่อน';
  $('weeklyResultStage').textContent = won ? 'ช่วยลูกแมวกลับมาได้แล้ว' : `ด่าน ${index + 1} · ${weekly.stage.name}`;
  const done = won ? stages.length : save.index;
  $('weeklyResultSteps').innerHTML = stages.map((s, i) => `<li class="${i < done ? 'done' : i === done ? 'now' : ''}${s.boss ? ' boss' : ''}">${i + 1}</li>`).join('');
  // แพ้ / ออกกลางทาง = โชว์ของที่จะได้ถือกลับเข้าด่านเดิม ไม่ใช่ของที่เหลือตอนจบ
  const kit = stay ? save : { lives: game.lives, stars: weekly.stars, score: save.score ?? game.score };
  $('wrLives').textContent = `${kit.lives}/${LIVES.max}`;
  $('wrStars').textContent = kit.stars;
  $('wrScore').textContent = kit.score.toLocaleString('en-US');
  $('wrFish').textContent = (save.fish || 0).toLocaleString('en-US');   // เฉพาะปลาจากด่านที่ผ่านแล้ว
  paintWeeklyIcons();
  $('weeklyResultNote').textContent = won ? 'จบการผจญภัยสัปดาห์นี้แล้ว'
    : cleared ? `ด่านนี้ได้ปลา ${(save.fish - weekly.fish).toLocaleString('en-US')} ตัว\nด่านต่อไป: ${stages[save.index].name}`
      : 'เริ่มด่านนี้ใหม่ได้ ด้วยหัวใจและดาวเท่าตอนเข้าด่าน';
  $('weeklyNextBtn').textContent = won ? 'เล่นอีกครั้ง' : cleared ? `ไปด่าน ${save.index + 1}` : outcome === 'lost' ? 'ลองด่านนี้อีกครั้ง' : 'เล่นต่อ';
  $('weeklyFreshBtn').classList.toggle('hidden', !stay || index === 0);
  if (TRYING) { $('weeklyNextBtn').textContent = 'ลองอีกครั้ง'; $('weeklyResultNote').textContent = 'กำลังลองเล่น ยังไม่นับเป็นความคืบหน้า'; $('weeklyHomeBtn').style.display = 'none'; }
  $('weeklyResultPanel').classList.remove('hidden');
}

/** ไอคอนหัวใจ/ดาวในหน้าสรุป — ตัววาดเดียวกับที่เห็นตอนวิ่ง */
function paintWeeklyIcons() {
  const h = document.getElementById('wrHeart').getContext('2d'), s = document.getElementById('wrStar').getContext('2d');
  h.clearRect(0, 0, 64, 64); drawHeart(h, 32, 32, 22);
  s.clearRect(0, 0, 64, 64); drawHopeStar(s, 32, 33, 26, 0, { bob: false, fx: false });
  const f = document.getElementById('wrFishIco').getContext('2d'); f.clearRect(0, 0, 64, 64); import('./render/gold-fish.js').then((m) => m.drawGoldFish(f, 32, 32, 18, { skin: game.fish?.fishSkin }));
}

const askWeeklyFresh = () => confirmBox({
  title: 'เริ่มใหม่จากด่าน 1?',
  body: 'ด่านที่ผ่านแล้ว ดาว ไอเทม และคะแนนของสัปดาห์นี้จะถูกล้าง',
  okText: 'เริ่มใหม่',
});

function showGameOver(quit = false) {
  if (game.weekly) return;
  addTodayTreats(game.treat);   // ร้านเหมียว: ค่าขนมที่เก็บได้วันนี้ (เทียบเพดานรายวัน — shop.js)
  // มาจากปุ่ม "เลิกเล่น" ในหน้าหยุด = เพลงถูกหยุดไว้ตอนกดหยุด (ดู setPaused)
  // ต้องเปิดคืนตรงนี้ ไม่งั้นหน้าสรุปเงียบสนิททั้งหน้า
  // ทางที่มาจากการตายเพลงยังเล่นอยู่ startMusic() จึงไม่ทำอะไร เรียกซ้ำได้อยู่แล้ว
  startMusic();

  const dist = Math.floor(game.distance / SCORING.pxPerMeter);
  const isBest = game.score >= game.best && game.score > 0;

  // ริบบิ้นโปรยทุกตา ไม่ใช่เฉพาะตาที่ทำสถิติใหม่ — จบหนึ่งตาคือเรื่องที่ควรฉลองเสมอ
  // (ตาที่ได้สถิติใหม่โปรยซ้ำอีกชุดตอนป้ายแดงหล่นลงมา จึงยังต่างกันอยู่)
  burstConfetti('overConfetti');

  countGen++;   // ยกเลิกการนับของตาก่อนหน้าที่อาจยังไล่ค้างอยู่
  countUp(document.getElementById('finalScore'), game.score, 900);
  countUp(document.getElementById('finalDist'), dist, 700, ' ม.');
  // ตาที่ทำสถิติใหม่โชว์ "สถิติเดิม" (ค่าก่อนตานี้) — ถ้าโชว์สถิติสูงสุดจะได้เลขเดียว
  // กับคะแนนที่เพิ่งทำ ซึ่งไม่บอกอะไรเลยว่าดีขึ้นแค่ไหน
  document.getElementById('bestLabel').textContent = isBest ? 'สถิติเดิม' : 'สถิติสูงสุด';
  countUp(document.getElementById('bestScore'), isBest ? game.prevBest : game.best, 1100);

  // หัวเรื่องบอกแค่ว่าจบยังไง ส่วน "ทำสถิติใหม่" เป็นหน้าที่ของป้ายแดงที่ห้อยลงมา
  document.getElementById('overTitle').textContent = quit ? 'จบรอบแล้ว' : 'หมดแรงแล้ว';

  // ป้ายสถิติใหม่หล่นลงมาตามหลังตัวเลขที่ไล่จบ ไม่ใช่ขึ้นมาพร้อมกันตั้งแต่แรก
  // ถ้าขึ้นพร้อมกัน มันจะเฉลยผลก่อนที่ตัวเลขจะไล่ถึง แล้วการไล่ก็ไม่เหลือความหมาย
  const badge = document.getElementById('bestBadge');
  badge.classList.add('hidden');
  if (isBest) {
    setTimeout(() => {
      badge.classList.remove('hidden');
      burstConfetti('overConfetti');
      sfx.cheer();
    }, reduceMotion.matches ? 0 : 950);
  }

  // บวก XP ตรงนี้ที่เดียว — เป็นจุดเดียวที่การันตีว่า "หนึ่งตาจบแล้วจริง"
  // ถ้าไปบวกใน die() จะโดนนับซ้ำได้ เพราะ die() ถูกเรียกจากหลายทาง
  // บันทึกสถิติสะสมที่จุดเดียวกับที่บวก XP — จุดเดียวที่การันตีว่าตาหนึ่งจบแล้วจริง
  // (die() ถูกเรียกจากหลายทาง ถ้าไปนับตรงนั้นจะโดนนับซ้ำ)
  recordRun({
    clears: game.clears,
    seconds: game.tick / 60,
    meters: game.distance / SCORING.pxPerMeter,
    score: game.score,
  });

  const run = awardRun(game.score);
  const box = document.getElementById('xpGain');
  box.classList.toggle('up', run.leveledUp);
  box.innerHTML = run.leveledUp
    ? `<b>เลเวลอัพ!</b> ${run.before} → <b>${run.after}</b>`
      + (run.after >= LEVEL_CAP ? ' · สูงสุดแล้ว' : ` · +${run.gained.toLocaleString('en-US')} XP`)
    : `ได้รับ <b>+${run.gained.toLocaleString('en-US')} XP</b>`;
  // ตาที่ไม่ได้ XP เลย (ตายทันทีจนคะแนนไม่ถึงพัน) ไม่ต้องโชว์อะไร
  box.classList.toggle('hidden', run.gained <= 0 && !run.leveledUp);

  // ── พบน้องแมวในกล่อง ── รับเข้าบ้านทันที (ตายหลังจากพบแล้วก็ยังนับ) แล้วค่อยเปิดหน้าตั้งชื่อ
  const found = game.boxFound;
  game.boxFound = null;
  // ไม่เจอกล่อง = ไม่เรียก (afterRun นับการันตีสะสมของกล่อง — โหมดวิ่งไม่รู้จบไม่มีกล่องแล้ว ไม่ต้องสะสม)
  const kitten = found && catRoomUI.afterRun(found, {
    stage: game.stage.id,
    stageName: (game.scene && game.scene.name) || game.stage.name,
  }, curLevel());

  // การ์ดในล็อบบี้ต้องอัปเดตด้วย ไม่งั้นกดกลับหน้าแรกแล้วเลเวลยังเป็นของเก่า
  refreshProfile();
  // เลเวลขึ้น = อาจมีกล่องใหม่ให้กดรับ ป้ายแดงต้องรู้ตั้งแต่ยังอยู่หน้าสรุป
  refreshLvDot();

  // ── เสียงของหน้านี้ เรียงตามสิ่งที่ตาเห็น ──
  //
  // เปิดหน้าช้ากว่าภาพเล็กน้อยทั้งสองทาง เพราะมีเสียงมาก่อนหน้าเสมอและต้องปล่อยให้จบก่อน:
  //   ตายคาสนาม  sfx.die() ยาวราว 1.1 วิ แต่หน้าสรุปเด้งที่ 750ms (ดู die() ใน game.js)
  //   กดเลิกเล่น  sfx.quit() ยาวราว 0.5 วิ และเด้งทันที
  // ถ้าไม่หน่วง ระฆังเปิดหน้าจะไปทับหางเสียงน้องพอดีจนฟังเป็นเสียงเดียวที่รกหู
  const openAt = quit ? 260 : 420;
  const landAt = reduceMotion.matches ? 0 : 900;   // ตรงกับเวลาไล่ตัวเลขของ countUp
  const gen = countGen;
  const alive = () => gen === countGen;            // กดเล่นใหม่ไปแล้ว เสียงที่ค้างต้องไม่ตามมา

  setTimeout(() => { if (alive()) sfx.summary(); }, openAt);
  // ตาที่ทำสถิติใหม่มี cheer กับริบบิ้นรออยู่ที่ 950ms อยู่แล้ว เสียงเคาะจะชนกันพอดี
  // ตานั้นจึงข้ามไป ปล่อยให้ cheer เป็นตัวปิดตัวเลขแทน ซึ่งทำหน้าที่นั้นได้ดีกว่า
  if (!isBest) setTimeout(() => { if (alive()) sfx.tally(); }, landAt);
  // เลเวลอัพมาท้ายสุดเสมอ และถอยให้ cheer จบก่อนถ้ามีทั้งคู่ในตาเดียวกัน
  if (run.leveledUp) setTimeout(() => { if (alive()) sfx.levelUp(); }, landAt + (isBest ? 800 : 400));

  overPanel.classList.remove('hidden');

  // หน้าพบน้องเด้งทับหน้าสรุปหลังตัวเลขไล่จบ — ถ้าผู้เล่นกดเล่นต่อไปก่อน น้องยังอยู่ในบ้านแล้ว
  if (kitten) {
    setTimeout(() => {
      if (!alive() || overPanel.classList.contains('hidden')) return;
      sfx.mew();
      catRoomUI.openFound(kitten.id, 'found');
    }, landAt + (run.leveledUp ? 1400 : 700));
  }
}

// ── ฉากห้องก่อนเริ่มวิ่ง ────────────────────────────────────
//
// กดเล่นแล้วไม่เข้าเกมทันที — น้องยืนพูดอะไรสักอย่างในห้องก่อนสามวินาที
// แล้วค่อยเริ่มวิ่ง เหมือนจังหวะก่อนออกตัวของเกมวิ่งทั่วไป
const INTRO_MS = 3000;

/** คำพูดของน้อง สุ่มมาตาละประโยค */
const INTRO_LINES = [
  'หนูหิวเเล้ว...เก็บค่าเปียกให้หนูเยอะๆนะ >.<',
  'อาหารเม็ดก็อร่อยนะเเต่เปียกอร่อยกว่าง่ะ',
  'ทำไมมนุดต้องทำให้เเมวอย่างพวกเราอ้วนด้วยนะ',
  'อยากกินปลาจางง่ะ นุดดด',
  'อยากจกพุงเรามั้ยนุด',
  'วันนี้หนูยังไม่ได้กินขนมเลยนะ...หรือว่ากินไปแล้วหว่าา',
  'หนูไม่ได้อ้วนซะหน่อย...แค่ขนฟูไปนิดเดียวเองงง >w<',
  'นุดรักหนูที่สุดใช่ม้ายย ถ้ารักก็เอาเปียกมาเลยยย!',
];

// จำประโยคล่าสุดไว้ เพื่อไม่ให้สุ่มได้ตัวเดิมซ้ำติดกัน
// สุ่มล้วน ๆ มีโอกาส 1 ใน 8 ที่จะซ้ำ ซึ่งพอเจอจริงจะรู้สึกเหมือนระบบสุ่มเสีย
let lastLine = -1;
let introTimer = null;

function pickLine() {
  let i = Math.floor(Math.random() * INTRO_LINES.length);
  if (i === lastLine) i = (i + 1) % INTRO_LINES.length;
  lastLine = i;
  return INTRO_LINES[i];
}

function showIntro() {
  // ของขวัญที่ยังค้างอยู่ต้องจ่ายก่อน game.reset() ข้างล่างจะล้างแอนิเมชันทิ้ง
  // ไม่งั้นคนที่กดเล่นระหว่างหัวใจยังลอยอยู่จะเสียของรอบนั้นไปฟรี ๆ
  settleLove(false);

  unlockAudio();   // ต้องเรียกตอนผู้ใช้กดปุ่ม ไม่งั้นเบราว์เซอร์บล็อกเสียง
  startMusic();    // ต้องอยู่หลัง unlockAudio เพราะ context ยังถูกระงับอยู่ก่อนหน้านั้น

  closeAllPanels();
  game.reset();          // กลับไปสถานะ READY ตัวแมวจะได้ยืนรอไม่ใช่วิ่งอยู่
  game.inRoom = true;
  // ต้องเรียกซ้ำหลังตั้ง inRoom — reset() ข้างบนรันตอนที่ยังเป็น false อยู่
  // จึงไปสั่งเพลงหน้าแรกมา ทั้งที่ฉากนี้ต้องเงียบ
  game.syncMusic();

  // ── กล่องน้องแมว ── ปิดในโหมดวิ่งไม่รู้จบแล้ว (ผู้ใช้ 1 ธ.ค. 2026: เจอน้องแมวได้เฉพาะโหมดสู้บอส — ช่วยน้องคืนมา)
  //   ระบบกล่องใน Game (pendingBox/boxPlan) + catRoomUI.planRun/afterRun ยังอยู่ ไว้ต่อกับโหมดบอส
  const box = { plan: null, line: null };
  game.pendingBox = null;

  introPanel.classList.remove('hidden');
  document.getElementById('introLine').textContent = box.line || pickLine();
  sfx.jump();            // เสียงร้องทักทายให้รู้ว่าน้องกำลังพูด

  clearTimeout(introTimer);
  introTimer = setTimeout(startRun, INTRO_MS);
}

/** ข้ามฉากห้องไปเริ่มวิ่งเลย — คนเล่นซ้ำ ๆ ไม่ต้องรอสามวินาทีทุกรอบ */
function skipIntro() {
  if (introPanel.classList.contains('hidden')) return;
  clearTimeout(introTimer);
  startRun();
}

/**
 * ปิดแผงทุกอันในเวที
 *
 * ไล่จาก DOM ไม่ใช่ไล่ชื่อตัวแปร — แผงที่เพิ่มทีหลังจึงถูกปิดด้วยเองอัตโนมัติ
 * ของเดิมเขียนรายชื่อไว้สามที่ในไฟล์ ทุกครั้งที่เพิ่มแผงต้องไปเติมให้ครบทั้งสาม
 */
function closeAllPanels() {
  // ยกเลิกก่อนซ่อน ไม่งั้นกล่องยืนยันจะหายไปจากจอโดยที่ Promise ยังค้าง
  // แล้ว listener ของมันจะเกาะปุ่มอยู่ข้ามรอบ
  if (cancelConfirm) cancelConfirm();
  // รูปที่เลือกไว้แต่ยังไม่ได้กดบันทึก ต้องไม่ติดหน้าน้องข้ามหน้าไป
  // (showFace(false) ล้างให้อยู่แล้ว แต่ยังออกจากหน้านี้ได้ทางอื่น เช่นกดปุ่มเล่น)
  setDraft(null);
  document.querySelectorAll('.stage .panel').forEach((el) => el.classList.add('hidden'));
  for (const el of [...underOf.keys()]) clearOver(el);
  document.querySelectorAll('.stage .panel.under').forEach((el) => el.classList.remove('under'));
  // บ้านน้องแมววาดแทนหน้าแรกบนผ้าใบเดียวกัน — ปิดแผงแล้วต้องเลิกวาดห้องด้วย
  // ไม่งั้นกดเล่นจากที่อื่นแล้วฉากห้องก่อนวิ่งจะกลายเป็นบ้านน้องค้างอยู่
  // เพลงบ้านน้องต้องหยุดตามด้วย (ทางที่ไปต่อจะสั่งเพลงของตัวเองอีกที)
  if (game.catRoom) {
    game.catRoom = null;
    game.syncMusic();
  }
  // รอบตีบวกรัวเป็นลูปที่ "หักทองเอง" ทุก ๆ ไม่กี่ร้อยมิลลิวินาที ปิดแค่แผงไม่พอ
  // ถ้าไม่หยุดตรงนี้ด้วย ผู้เล่นที่กดกลับหน้าแรกหรือกดเล่นกลางคันจะเสียทองต่อไป
  // เรื่อย ๆ ทั้งที่มองไม่เห็นหน้านั้นแล้ว
  stopAuto();
  // ริบบิ้นที่ยังตกไม่จบต้องล้างด้วย ไม่งั้นชิ้นที่ค้างอยู่จะโผล่กลางอากาศ
  // ตอนเปิดหน้าสรุปรอบหน้า (กฎเดียวกับกล่องรางวัลกับตู้กาช่า)
  document.getElementById('overConfetti').innerHTML = '';
  countGen++;   // หยุดตัวเลขที่กำลังไล่อยู่ ไม่ให้ไล่ต่อในหน้าที่ปิดไปแล้ว
  settingsFrom = [];
}

function startRun(week = null, saved = null) {
  clearTimeout(introTimer);
  game.inRoom = false;
  unlockAudio(); sfx.fish();
  startMusic();
  useJourney(!!week);
  game.start(week, week ? wk.createBoss : null, saved);
  closeAllPanels();
  pauseBtn.classList.remove('playing');
  if (week) pauseBtn.setAttribute('aria-label', 'หยุดชั่วคราว');
}

// ── หยุด / เล่นต่อ ─────────────────────────────────────────

function setPaused(on) {
  // pause()/resume() คืน false ถ้าสถานะไม่เข้าเงื่อนไข เช่นกด Esc ตอนตายอยู่
  // เช็คก่อนแตะ UI ไม่งั้นพาเนลกับสถานะเกมจะหลุดจากกัน
  if (on ? !game.pause() : !game.resume()) return;

  // ── หยุดเกมแล้วต้องเงียบไปด้วยทั้งเพลงและเอฟเฟกต์ ──
  //
  // ตัดเสียงเอฟเฟกต์ก่อนเพลง เพราะตอนกดหยุดมักมีเสียงค้างอยู่กลางทาง
  // (เสียงร้องยาวได้ถึง 0.9 วินาที และหลายเสียงเป็นชุดที่ทยอยออกทีละส่วน)
  // ถ้าไม่ตัด เสียงพวกนั้นจะดังต่อในหน้าที่เกมหยุดไปแล้ว ซึ่งอ่านเป็นเกมค้าง
  //
  // ตัด "ก่อน" เสียงปุ่มของตัวเองด้วย เสียงปุ่มหยุดจึงยังดังอยู่ — มันออกหลัง
  // การตัด และเป็นสิ่งเดียวที่ยืนยันว่ากดติดแล้ว ถ้าเงียบด้วยปุ่มจะเหมือนเสีย
  //
  // ทางออกอื่นจากหน้าหยุดเปิดเพลงคืนเองอยู่แล้ว — เริ่มใหม่ผ่าน showIntro()
  // และเลิกเล่นผ่าน showGameOver() ทั้งคู่เรียก startMusic() ในตัว
  if (on) { killSfx(); stopMusic(); }
  // หลังด่านกันสถานะแล้วเท่านั้น กดตอนที่กดไม่ได้จริง ๆ จึงต้องเงียบ
  // ไม่งั้นเสียงจะบอกว่า "กดติด" ทั้งที่เกมไม่ได้เปลี่ยนอะไรเลย
  sfx[on ? 'pause' : 'resume']();
  if (!on) startMusic();
  document.getElementById('restartBtn').textContent = game.weekly ? 'เริ่มด่านนี้ใหม่' : 'เริ่มใหม่';
  document.getElementById('quitBtn').textContent = game.weekly ? 'พักไว้ก่อน' : 'เลิกเล่น';
  pausePanel.classList.toggle('hidden', !on);
  pauseBtn.classList.toggle('playing', on);
  pauseBtn.setAttribute('aria-label', on ? 'เล่นต่อ' : 'หยุดชั่วคราว');
}

pauseBtn.addEventListener('click', () => setPaused(game.state === STATE.RUN));
document.getElementById('resumeBtn').addEventListener('click', () => setPaused(false));
document.getElementById('restartBtn').addEventListener('click', () => {
  sfx.restart();
  if (game.weekly) return TRYING ? startRun(game.weekly.week, game.weekly.entry) : runWeek(game.weekly.week, game.journey?.replay() || game.weekly.entry);   // เริ่มด่านนี้ใหม่ด้วยของเท่าตอนเข้า
  showIntro();
});
document.getElementById('weeklyNextBtn').addEventListener('click', () => (TRYING ? tryRun() : runWeek(game.weekly.week, game.weekly.save)));
document.getElementById('weeklyFreshBtn').addEventListener('click', async () => {
  sfx.fish();
  const { week } = game.weekly;
  if (!await askWeeklyFresh()) return;
  clearWeekly();
  runWeek(week, null);
});
document.getElementById('weeklyHomeBtn').addEventListener('click', goHome);

// สลับแท็บหรือสลับแอปแล้วหยุดให้เอง จะได้ไม่กลับมาเจอว่าตายไปแล้ว
// ── สลับแอป/ล็อกจอ ตอนไม่ได้วิ่ง (หน้าแรก หน้าผล หน้าต่างต่าง ๆ) ก็ต้องเงียบ ──
// เดิมเงียบเฉพาะตอนวิ่ง (setPaused) — หน้าอื่นเพลงเล่นต่อเบื้องหลัง (Android/TWA ได้ยินเพลงค้าง)
// และระบบเสียงไม่ได้พักเลยทั้งที่ไม่มีใครฟัง (วัดแล้ว: AudioContext ยัง running หลังซ่อนแท็บ · PERF_REPORT.md F5)
// ตอนนี้ทำแบบเดียวกับหน้าเมือง (town/main.js syncMusic): หยุดเพลง/เอฟเฟกต์ + พักระบบเสียง → กลับมาปลุกแล้วเล่นต่อ
// พักเฉพาะตอนระบบเสียงตื่นอยู่แล้ว (audioLive) — ห้ามเรียก audioCtx() ก่อนมีคนแตะจอ (iOS ไม่ยอม · ดู liveCtx ใน audio.js)
let musicBeforeHide = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    musicBeforeHide = musicIsWanted();   // จำก่อน setPaused (ตอนวิ่ง setPaused หยุดเพลงเอง)
    setPaused(true);
    if (musicBeforeHide) { killSfx(); stopMusic(); }
    if (audioLive()) audioCtx().suspend().catch(() => {});
    return;
  }
  // ── กลับเข้ามาแล้วต้องปลุกเสียงใหม่ ──
  // iOS ตัดระบบเสียงทิ้งตอนมีสายเข้า ล็อกจอ หรือสลับไปแอปอื่น (state = interrupted)
  // แล้วไม่ตื่นเองเมื่อกลับมา ถ้าไม่ปลุกตรงนี้ เกมจะเงียบไปทั้งรอบโดยไม่มีอะไรบอก
  unlockAudio();
  paintMuteBadge();
  // เพลงเล่นอยู่ก่อนซ่อน = เล่นต่อ · ยกเว้นหน้าหยุดเกม (ปุ่มเล่นต่อเปิดเพลงคืนเองเหมือนเดิม)
  // ระบบเสียงยังไม่ตื่น startMusic ฝากคิวรอไว้เอง (whenAudioAwake)
  if (musicBeforeHide && game.state !== STATE.PAUSE) startMusic();
  musicBeforeHide = false;
});

// ── ปลุกเสียงจากการแตะครั้งแรก ไม่ว่าจะแตะตรงไหน ──
//
// เดิมเสียงถูกปลุกเฉพาะตอนกดปุ่มที่ต่อสายไว้ให้ ซึ่งครอบคลุมเส้นทางปกติ
// แต่บนมือถือการแตะครั้งแรกมักไปตกที่อื่น (แตะข้ามคลิปเปิดเกม แตะพื้นหลัง
// ปัดหน้าจอ) แล้วเสียงจะยังไม่ตื่นจนกว่าจะบังเอิญกดปุ่มที่ถูกต้อง
//
// ดักที่ระดับเอกสารในชั้น capture จึงได้ทุกการแตะเสมอ ไม่ว่าใครจะกันเหตุการณ์ไว้หรือไม่
// ทำงานครั้งเดียวแล้วถอดตัวเองออก (once) — ตื่นแล้วไม่ต้องดักอีก
for (const ev of ['pointerdown', 'touchend', 'keydown']) {
  document.addEventListener(ev, () => {
    unlockAudio();
    // จุดติดไฟล์เพลงไปพร้อมกัน — iOS ปลดล็อกไฟล์เสียงทีละไฟล์ และปลดได้เฉพาะ
    // ในจังหวะที่ผู้ใช้แตะจอเท่านั้น (ดู primeMusicFile ใน music.js)
    primeMusicFile();
  }, { capture: true, once: true, passive: true });
}
// หลังจากนั้น: แตะเมื่อไหร่ถ้าเสียงหลับอยู่ก็ปลุกใหม่ — iOS ตัดเสียงได้โดยหน้าเว็บไม่ถูกซ่อน (Siri · นาฬิกาปลุก · สายเข้าแบบแถบเล็ก)
// เดิมต้องบังเอิญไปกดปุ่มที่ต่อสายปลุกไว้ ระหว่างวิ่งจึงเงียบยาว
for (const ev of ['pointerdown', 'touchend']) {
  document.addEventListener(ev, () => { if (!audioLive()) unlockAudio(); }, { capture: true, passive: true });
}

// ปุ่มเดียวทำได้ 3 อย่าง ขึ้นกับสถานะเกม
function confirm() {
  // คลิปเปิดเกมกำลังเล่น: ปุ่มกระโดด (ลูกศรขึ้น / W) ต้องไม่ทะลุไปเริ่มฉากห้องข้างหลัง
  if (introVideoOpen()) return;
  if (game.state === STATE.RUN) return game.jump();
  // อยู่ในฉากห้อง: กดอะไรก็ข้ามไปเริ่มวิ่ง ไม่ใช่สั่งเริ่มซ้อนอีกรอบ
  if (!introPanel.classList.contains('hidden')) return skipIntro();

  // มีแผงเมนูเปิดค้างอยู่: กด Space ต้องไม่ทะลุไปสั่งเริ่มเกม
  // ไล่จาก DOM เหมือน closeAllPanels() แผงที่เพิ่มทีหลังจึงกันตัวเองอัตโนมัติ
  // ยกเว้นหน้าจบรอบ ที่ตั้งใจให้กดปุ่มเดียวแล้ววิ่งรอบใหม่ได้เลย
  if (document.querySelector('.stage .panel:not(.home):not(.hidden):not(#overPanel)')) return;

  if (game.state === STATE.READY) showIntro();
  else if (!overPanel.classList.contains('hidden')) showIntro();
}

/** จุดแตะบนจอ → พิกัดฉาก 960 × 420 (จอ iPad มีฉากต่อบน-ล่าง) */
function scenePoint(e) {
  const r = canvas.getBoundingClientRect(), v = canvas.cover;
  return [((e.clientX - r.left) / r.width) * (v?.vw ?? W) + (v?.ox ?? 0), ((e.clientY - r.top) / r.height) * (v?.vh ?? H) - (v?.extTop ?? 0)];
}
// มินิเกมเลือกต้นกล้วย: ชี้เมาส์แล้วต้นตกใจ · ปุ่ม 1 2 3 เลือกได้ (e.code — แป้นไทยก็กดได้)
canvas.addEventListener('pointermove', (e) => { if (game.mini) canvas.style.cursor = game.mini.hover(...scenePoint(e)) ? 'pointer' : ''; });
addEventListener('keydown', (e) => { const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (n >= 0 && game.state === STATE.RUN) game.mini?.choose(n); });

setupInput(document.getElementById('stage'), {
  onConfirm: confirm,
  onStageTap: (e) => game.state === STATE.RUN && (game.weeklyBoss?.tapAim() || (game.mini?.live && game.mini.tap && (game.mini.tap(...scenePoint(e)), true))),
  onSlideStart: (repeat) => game.setSlide(true, repeat),
  onSlideEnd: () => game.setSlide(false),
  onTogglePause: () => setPaused(game.state === STATE.RUN),
  onJumpEnd: () => game.jumpRelease(),
  onSkill: () => { unlockAudio(); if (game.mini?.live) return void (game.state === STATE.RUN && game.mini.skill?.()); if (game.fish) game.fish.toss(); else game.useSkill(); },   // เกจพุงอิ่มเต็ม = กดใช้สกิล (เดิม: ท่าพิเศษของพรสวรรค์)
});

// ── แผงที่ "เพิ่งเปิด" ──────────────────────────────────────
//
// ติดคลาส just-open ให้แผงตอนเปลี่ยนจากซ่อนเป็นโชว์ แล้วถอดออกเองใน 0.6 วินาที
// CSS เล่นแอนิเมชันไล่การ์ดเฉพาะช่วงนั้น
//
// ── ทำไมต้องแยกว่า "เพิ่งเปิด" ──
// หน้าอย่างคลังน้องสร้างกริดใหม่ทุกครั้งที่กดเลือกของสักชิ้น ถ้าเล่นแอนิเมชันทุกครั้งที่สร้าง
// การ์ดทั้งหน้าจะกระพริบใหม่ทุกคลิก ซึ่งน่ารำคาญกว่าไม่มีแอนิเมชันเลย
//
// ── ทำไมใช้ MutationObserver ──
// แผงถูกเปิดจากหลายสิบที่ (showPanel / swapPanel / showStash / ปุ่มกลับ ฯลฯ)
// ดักที่ "คลาสของแผงเปลี่ยน" จุดเดียวจึงครอบคลุมทุกทางโดยไม่ต้องไปแก้ทุกจุดที่เปิดแผง
const panelShown = new WeakSet();
const panelTimer = new WeakMap();
new MutationObserver((records) => {
  for (const r of records) {
    const el = r.target;
    if (!el.classList || !el.classList.contains('panel')) continue;
    if (el.classList.contains('hidden')) {
      panelShown.delete(el);
      continue;
    }
    // เห็นว่าโผล่อยู่แล้วก็ข้าม — ไม่งั้นตอนเราถอด just-open ออกเองจะวนเรียกตัวเองไม่จบ
    if (panelShown.has(el)) continue;
    panelShown.add(el);
    // จุดแดงของใหม่ต้องตรงกับของจริงทุกครั้งที่แผงไหนโผล่ (รวมล็อบบี้) — ของใหม่มาได้จากหลายทาง
    // (จบตา กาช่า รางวัลเลเวล จดหมาย) ดักที่นี่ที่เดียวจึงไม่ต้องไล่ใส่ทุกทางที่ได้ของ
    refreshFreshDots();
    el.classList.add('just-open');
    clearTimeout(panelTimer.get(el));
    panelTimer.set(el, setTimeout(() => el.classList.remove('just-open'), 620));
  }
}).observe(document.getElementById('stage'), {
  subtree: true, attributes: true, attributeFilter: ['class'],
});

// ── ปุ่มท่าพิเศษของพรสวรรค์ ──
//
// อัปเดตจากลูปวาด แต่เขียน DOM เฉพาะตอนค่าที่เห็นเปลี่ยนจริง
// เขียน style ทุกเฟรมโดยไม่เช็คจะบังคับให้เบราว์เซอร์คำนวณสไตล์ใหม่ 60 ครั้งต่อวินาทีเปล่า ๆ
const skillPad = document.getElementById('skillPad');
const skillBtn = document.getElementById('btnSkill');
const skillShown = { on: null, id: null, state: null, pct: -1 };

function updateSkillPad() {
  const g = game.skillGauge();   // เกจพุงอิ่ม + สกิลที่ติดตั้ง (เดิม: พรสวรรค์)
  const on = !!g && game.state === STATE.RUN && game.bonus <= 0;
  if (on !== skillShown.on) {
    skillShown.on = on;
    skillPad.classList.toggle('off', !on);
  }
  if (!on) return;

  if (g.t.id !== skillShown.id) {
    skillShown.id = g.t.id;
    document.getElementById('skIco').textContent = g.t.icon;
    // ใบที่ทำงานเอง (แมวสะท้อน) ไม่มีอะไรให้กด ป้ายจึงบอกสถานะแทนชื่อท่า
    document.getElementById('skLabel').textContent = g.t.button || 'สะท้อน';
    skillBtn.classList.toggle('passive', g.t.type !== 'active');
    skillBtn.setAttribute('aria-label', g.t.type === 'active' ? 'ใช้ท่า ' + g.t.name : g.t.name);
  }
  if (g.state !== skillShown.state) {
    skillShown.state = g.state;
    skillBtn.dataset.state = g.state;
  }
  const pct = Math.round(g.ratio * 100);
  if (pct !== skillShown.pct) {
    skillShown.pct = pct;
    skillBtn.style.setProperty('--p', pct + '%');
  }
}

// ── ปุ่มปาไหมพรม (โหมดผจญภัย) ── โผล่ตอนมีลูกสมุนแย่งปลา · ปุ่มเดียวกันใช้พยุงตัวตอนแพโยกแรงในมินิเกมด่าน 3 (aim 'brace') · เขียน DOM เฉพาะตอนสถานะเปลี่ยน
let yarnAim = 'off', yarnPic = '';
const PAD_WORD = { ready: 'ปาเลย!', brace: 'กดรัว ๆ!' };
function updateYarnPad() {
  const aim = game.state !== STATE.RUN ? 'off' : game.mini?.live ? game.mini.aim || 'off' : game.fish ? game.fish.aim : 'off';
  if (aim === yarnAim) return;
  const pic = aim === 'off' ? yarnPic : aim === 'brace' ? 'paw' : 'yarn';
  if (pic !== yarnPic) {
    yarnPic = pic; const c = document.getElementById('yarnIco').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 96, 96);
    if (pic === 'paw') import('./render/dreambg.js').then((m) => m.drawPawPrint(c, 48, 52, 32, 0, 1, '150,78,18')); else import('./render/yarn.js').then((m) => m.drawYarnBall(c, 44, 46, 35, 0));
  }
  yarnAim = aim; canvas.parentElement.classList.toggle('mini-brace', aim === 'brace');
  document.getElementById('yarnPad').classList.toggle('off', aim === 'off');
  const b = document.getElementById('btnYarn'); b.dataset.aim = aim; b.setAttribute('aria-label', aim === 'brace' ? 'ช่วยน้องทรงตัว กดรัว ๆ' : 'ปาไหมพรม');
  document.getElementById('yarnLabel').textContent = PAD_WORD[aim] || 'รอก่อน';
}

const root = document.documentElement;

// ── เต็มจอ + ล็อกแนวนอนอัตโนมัติ ─────────────────────────────
//
// ปุ่มเต็มจอถูกถอดออกแล้ว เกมพาตัวเองเข้าเต็มจอให้เลย แต่เบราว์เซอร์ทุกตัว
// ยอมให้สั่งเต็มจอได้เฉพาะในจังหวะที่ผู้เล่นเพิ่งแตะจอเท่านั้น สั่งตอนโหลดหน้า
// จะถูกปฏิเสธทุกครั้ง จึงต้องผูกไว้กับการแตะแทน
//
// ไม่ตั้งธง "ทำไปแล้ว" ค้างไว้ เพราะครั้งแรกอาจไม่สำเร็จ (ผู้ใช้กดปฏิเสธ หรือ
// แตะโดนตรงที่เบราว์เซอร์ไม่นับเป็น gesture) ปล่อยให้ลองใหม่ทุกครั้งที่ยังไม่
// เต็มจอ ซึ่งราคาถูกมากเพราะ isFull() ตัดจบให้ตั้งแต่บรรทัดแรก
const coarse = window.matchMedia('(hover: none) and (pointer: coarse)');
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

async function goImmersive() {
  if (!coarse.matches) return;   // บนคอมย่อ/ขยายหน้าต่างเองได้อยู่แล้ว

  if (!isFull()) {
    // Safari รุ่นเก่ายังใช้ชื่อแบบมี webkit นำหน้า
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (req) {
      try {
        await req.call(root);
      } catch {
        /* ไม่ได้ก็ไม่เป็นไร ยังลองล็อกแนวจอต่อได้ บางเบราว์เซอร์ยอมโดยไม่ต้องเต็มจอ */
      }
    }
  }

  // ล็อกเป็น 'landscape' เฉย ๆ ไม่ใช่ landscape-primary — ผู้เล่นจึงยังพลิกเครื่อง
  // กลับหัวไปมาระหว่างแนวนอนสองทางได้ ติดแค่แนวตั้งที่ถูกกันไว้
  //
  // เครื่องที่กดปฏิเสธหรือไม่รองรับ (iPhone ทุกรุ่น) ป้ายขอให้หมุนจอรับช่วงต่อ
  // และเพราะไม่ได้ตั้งธง "ทำไปแล้ว" ค้างไว้ การแตะครั้งถัดไปก็จะลองใหม่เองเรื่อย ๆ
  try {
    await screen.orientation?.lock?.('landscape');
  } catch {
    /* ไม่รองรับ / เครื่องล็อกแนวจอไว้เอง */
  }
}

document.addEventListener('pointerdown', goImmersive);

// ── ปลุกเสียงจากการแตะทุกครั้ง ──
// บางเบราว์เซอร์ (ซาฟารีบน iPhone เป็นหลัก) ระงับเสียงคืนเองได้หลายจังหวะ
// เช่นสลับแอปกลับมา หรือปฏิเสธ resume ครั้งแรกเพราะจังหวะยังไม่นับเป็นการกดของผู้ใช้
// การกดครั้งไหนก็ได้จึงควรได้ลองปลุกซ้ำ — เรียกซ้ำไม่มีผลข้างเคียงถ้าตื่นอยู่แล้ว
document.addEventListener('pointerdown', () => unlockAudio(), { passive: true });

// ปุ่ม ลุย~ หน้าแรกเปิดหน้าเลือกโหมด (ผูกไว้ตรงหน้าเลือกโหมด) — เริ่มวิ่งจริงคือปุ่ม ลุย~ ในหน้าเลือกด่าน (stageGo)
document.getElementById('retryBtn').addEventListener('click', () => { sfx.restart(); showIntro(); });

// แตะที่ไหนก็ได้ตอนอยู่ในห้อง = ข้ามไปเริ่มวิ่งเลย
// ผูกที่ตัวแผงเอง ไม่ใช่ทั้งจอ จะได้ไม่ไปกินการแตะของหน้าอื่น
introPanel.addEventListener('pointerdown', skipIntro);

// ปุ่มปิด/เปิดเสียง
document.getElementById('btnSettings').addEventListener('click', () => {
  unlockAudio(); startMusic();
  showSettings(true);
});
document.getElementById('settingsBack').addEventListener('click', () => showSettings(false));

// ── หน้าที่ยืมแถวขวาบนของหน้าแรกไปใช้ (ผู้ใช้ 10 พ.ย. 2026: ตู้กาช่า → ร้านเหมียว) ──
// เพิ่มหน้าใหม่ = เติมที่นี่ + เติม id ในกฎ .hud-keep ท้าย style.css
// กดปุ่มในแถวนั้น: ปิดหน้านี้ก่อนให้ปุ่มทำงานแบบเดิมจากหน้าแรก แล้วพอปิดหน้าที่เปิดกลับหน้าแรก = เปิดหน้านี้คืนให้
const HUD_KEEP_PAGES = [
  { el: () => gachaPanel, head: '.gacha-head', open: () => showGacha(true), close: () => showGacha(false) },
  // ร้านเหมียวไม่ยืมแถวบนแล้ว (ผู้ใช้ 12 ธ.ค. แบบหน้าแลกทองใหม่) — มีแถบเพชร/ทองของตัวเองในหัวหน้า (#gemShop/#goldShop)
];
const hudKeepPage = () => HUD_KEEP_PAGES.find((p) => !p.el().classList.contains('hidden')) || null;
let hudBackTo = null;
document.querySelector('.hud-top').addEventListener('click', (e) => {
  const b = e.target.closest('#btnFriends, #btnNews, #btnMail, #btnSettings, #gemPlus, #goldPlus');
  const page = b && hudKeepPage();
  if (!page || (page.self && b.matches(page.self))) return;   // + ทองในร้านเหมียว = อยู่หน้าเดิม
  page.close();
  setTimeout(() => {
    if (!startPanel.classList.contains('hidden')) page.open();   // ปุ่มไม่ได้เปิดหน้าไหน = กลับทันที
    else hudBackTo = page;
  }, 0);
}, true);
new MutationObserver(() => {
  if (!hudBackTo || startPanel.classList.contains('hidden')) return;
  const page = hudBackTo;
  hudBackTo = null;
  page.open();
}).observe(startPanel, { attributes: true, attributeFilter: ['class'] });

// ── หมวดในหน้าตั้งค่า ── (ทั่วไป / เสียง / การแสดงผล) สลับด้วยแถบซ้าย ทีละหมวด
const setTabs = [...document.querySelectorAll('#settingsPanel .set-tabs .stab')];
function showSetTab(key) {
  for (const b of setTabs) {
    const on = b.dataset.set === key;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  }
  for (const sec of document.querySelectorAll('#settingsPanel .set-sec')) {
    sec.classList.toggle('hidden', sec.dataset.set !== key);
  }
}
for (const b of setTabs) {
  b.addEventListener('click', () => {
    unlockAudio();
    sfx.fish();
    showSetTab(b.dataset.set);
  });
}

// ── ช่วยเหลือ → แจ้งปัญหา ──
// หมวดช่วยเหลือมีแค่ปุ่มทางเข้า ตัวฟอร์มอยู่อีกหน้า (#reportPanel) กดกลับแล้วคืนมาที่หมวดเดิม
const reportPanel = document.getElementById('reportPanel');
const openReport = setupReport({
  open: () => swapPanel(settingsPanel, reportPanel),
  close: () => swapPanel(reportPanel, settingsPanel),
  sfx,
  unlockAudio,
});
document.getElementById('helpReport').addEventListener('click', () => {
  unlockAudio();
  sfx.fish();
  openReport();
});

// ── กราฟิกแยกตามหน้า: เลือกหน้า → เฟรมเรท + ความสวย (src/graphics.js) ──
// หน้า: หน้าแรก / บ้านลูกเหมียว+มินิเกม / ตอนวิ่ง · "ใช้ทุกหน้าเหมือนกัน" = ตั้งทีเดียวทุกหน้า
// ตัวเลือกเฟรมที่เกินจอเครื่องนี้ = ยังกดได้ แต่ขึ้นเทาพร้อมบอกว่าจอทำได้แค่ไหน
const GFX_BTN = { high: 'gfxHigh', mid: 'gfxMid', save: 'gfxSave' };
let gfxScene = 'home';
const fpsBox = document.getElementById('fpsPick');
for (const f of FPS_OPTS) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'langbtn';
  b.dataset.fps = f;
  b.textContent = f;
  b.addEventListener('click', () => {
    unlockAudio(); sfx.fish();
    setSceneCfg(gfxScene, { fps: f });
    paintGfxPick();
  });
  fpsBox.appendChild(b);
}
function paintGfxPick() {
  const same = sameAll();
  const c = sceneCfg(gfxScene);
  for (const b of document.querySelectorAll('#gfxScenePick .langbtn')) {
    b.classList.toggle('on', b.dataset.scene === gfxScene);
    b.disabled = same;
  }
  document.getElementById('gfxScenePick').classList.toggle('off', same);
  for (const id of LEVEL_IDS) document.getElementById(GFX_BTN[id]).classList.toggle('on', id === c.level);
  for (const b of document.querySelectorAll('#resPick .langbtn')) b.classList.toggle('on', b.dataset.res === c.res);
  const hz = maxDisplayHz();
  for (const b of fpsBox.children) {
    const f = +b.dataset.fps;
    b.classList.toggle('on', f === c.fps);
    b.classList.toggle('over', f > hz);
    b.title = f > hz ? tr('จอเครื่องนี้ทำได้สูงสุด') + ' ' + hz + ' ' + tr('เฟรม') : '';
  }
  // สวิตช์ "ตั้งแยกแต่ละหน้า" (ปิด = ทุกหน้าใช้ค่าเดียวกัน) — เปิดแล้วแถวเลือกหน้าถึงโผล่
  const sw = document.getElementById('gfxSame');
  sw.classList.toggle('on', !same);
  sw.setAttribute('aria-checked', same ? 'false' : 'true');
  document.getElementById('gfxSceneRow').classList.toggle('hidden', same);
  document.getElementById('gfxNote').textContent = c.fps > hz
    ? tr('จอเครื่องนี้ทำได้สูงสุด') + ' ' + hz + ' ' + tr('เฟรม — ตั้งสูงกว่านี้จะได้เท่าที่จอทำได้')
    : c.fps >= 90 || c.res === 'max' ? tr('เฟรมสูง/ภาพคมสุดสวยมาก แต่เครื่องอาจร้อนและเปลืองแบตขึ้น')
        : tr('เครื่องร้อนหรือเฟรมตก ลองลดเฟรมหรือความสวยลงได้');
}
for (const b of document.querySelectorAll('#gfxScenePick .langbtn')) {
  b.addEventListener('click', () => { unlockAudio(); sfx.fish(); gfxScene = b.dataset.scene; paintGfxPick(); });
}
for (const id of LEVEL_IDS) {
  document.getElementById(GFX_BTN[id]).addEventListener('click', () => {
    unlockAudio(); sfx.fish();
    setSceneCfg(gfxScene, { level: id });
    paintGfxPick();
  });
}
// ความละเอียดภาพ — แยกจากความสวย (ต่ำ = คมน้อยแต่ลื่น/เย็น · สูงสุด = คมสุดแต่กินเครื่อง)
for (const b of document.querySelectorAll('#resPick .langbtn')) {
  b.addEventListener('click', () => {
    unlockAudio(); sfx.fish();
    setSceneCfg(gfxScene, { res: b.dataset.res });
    paintGfxPick();
  });
}
document.getElementById('gfxSame').addEventListener('click', () => {
  unlockAudio(); sfx.fish();
  setSameAll(!sameAll(), gfxScene);
  if (sameAll()) gfxScene = 'home';
  paintGfxPick();
});
onDisplayHz(paintGfxPick);

// ── แสงและเงา + เวลาหน้าแรก (ผู้ใช้ 16 พ.ย. 2026) — ตั้งค่า → การแสดงผล ──
// ระดับแสง/เส้นแสงรอบตัว/เงาตัวบนพื้น = ค่าชุดเดียวกับในเมือง (จำในเครื่อง) · เวลาหน้าแรกเปลี่ยนได้เฉพาะฉากหน้าแรก
function paintLightPick() {
  for (const b of document.querySelectorAll('#homeTimePick .langbtn')) b.classList.toggle('on', b.dataset.ht === homeTimeMode());
  for (const b of document.querySelectorAll('#lightLvPick .langbtn')) b.classList.toggle('on', Number(b.dataset.lv) === lightFxLevel());
  for (const [id, on] of [['rimSwHome', rimOn()], ['castSwHome', castOn()]]) {
    const sw = document.getElementById(id);
    sw.classList.toggle('on', on);
    sw.setAttribute('aria-checked', on ? 'true' : 'false');
    sw.closest('.setrow').classList.toggle('off', !lightFxLevel());
  }
}
for (const b of document.querySelectorAll('#homeTimePick .langbtn')) {
  b.addEventListener('click', () => { unlockAudio(); sfx.fish(); setHomeTimeMode(b.dataset.ht); paintLightPick(); });
}
for (const b of document.querySelectorAll('#lightLvPick .langbtn')) {
  b.addEventListener('click', () => { unlockAudio(); sfx.fish(); setLightFxLevel(Number(b.dataset.lv)); paintLightPick(); });
}
document.getElementById('rimSwHome').addEventListener('click', () => { unlockAudio(); sfx.fish(); setRimOn(!rimOn()); paintLightPick(); });
document.getElementById('castSwHome').addEventListener('click', () => { unlockAudio(); sfx.fish(); setCastOn(!castOn()); paintLightPick(); });
paintLightPick();

// ── แผ่นเสียง (ตั้งค่า → เสียง) — หน้าแรก / บ้านลูกเหมียว เลือกแยกกัน แผ่นใครแผ่นมัน ──
// ลูกศรเปลี่ยนเพลงวนไปเรื่อย ๆ · กำลังอยู่หน้านั้น (เพลงของหน้านั้นเล่นอยู่) = ได้ยินเพลงใหม่ทันที
function paintSongs() {
  for (const row of document.querySelectorAll('.vinyl-row[data-song]')) {
    const kind = row.dataset.song;
    const list = SONG_LISTS[kind];
    const i = songIndex(kind);
    const song = list[i];
    row.querySelector('.vinyl-title').textContent = song.title;
    row.querySelector('.vinyl-credit').textContent = tr('โดย') + ' ' + song.artist + ' ' + tr('จาก') + ' ' + song.from;
    row.querySelector('.vinyl-num').textContent = (i + 1) + '/' + list.length;
    row.querySelector('.vinyl').style.setProperty('--disc-hue', song.hue);
    if (kind === 'home') {
      const foot = document.getElementById('footSong');
      if (foot) foot.textContent = song.title;
    }
  }
}
for (const row of document.querySelectorAll('.vinyl-row[data-song]')) {
  for (const btn of row.querySelectorAll('.vinyl-arrow')) {
    btn.addEventListener('click', () => {
      unlockAudio();
      startMusic();
      const kind = row.dataset.song;
      setSong(kind, songIndex(kind) + Number(btn.dataset.step));
      paintSongs();
      const disc = row.querySelector('.vinyl');
      disc.classList.remove('swap');
      void disc.offsetWidth;   // เริ่มแอนิเมชันเปลี่ยนแผ่นใหม่ทุกครั้งที่กด
      disc.classList.add('swap');
    });
  }
}
paintSongs();
onQuality(() => paintGfxPick());   // ค่าเปลี่ยนจากที่อื่น (เช่นแผงทดสอบ) — ปุ่มตรงกับค่าจริงเสมอ
measureDisplayHz();
paintGfxPick();
for (const r of MIX_ROWS) {
  document.getElementById(r.down).addEventListener('click', () => stepMix(r.ch, -1));
  document.getElementById(r.up).addEventListener('click', () => stepMix(r.ch, 1));
  document.getElementById(r.mute).addEventListener('click', () => {
    unlockAudio();
    toggleMute(r.ch);
  });
}

// ── ลูปหลัก ────────────────────────────────────────────────
//
// ── งบพลังงานของเครื่อง ──
// การวาดฉากหนึ่งเฟรมคือของที่แพงที่สุดในเกม (ผ้าใบเต็มจอ + แสงฟุ้งทั้งเฟรม)
// สามกฎข้างล่างตัดงานที่ "วาดไปก็ไม่มีใครเห็นต่าง" ทิ้ง โดยภาพที่ตาเห็นเหมือนเดิมทุกอย่าง:
//
//   1. เพดาน 60 เฟรมต่อวินาที  จอ 120Hz ทำงานสองเท่าโดยเกมไม่ได้ลื่นขึ้นเท่าตัว
//                             (ทุกอย่างในเกมคิดจาก dt เป็นวินาทีจริงอยู่แล้ว ความเร็วจึงไม่เปลี่ยน)
//   2. มีแผงเมนูคลุมอยู่ = 10  ฉากข้างหลังถูกม่านทับเกือบหมด เห็นแค่ริม ๆ การ์ด
//
// ── ห้ามลดเฟรมของหน้าที่ยังเห็นฉากเต็ม ๆ ──
// เคยลดหน้าชื่อเกมกับห้องก่อนวิ่งเหลือ 10 เฟรม (เพราะมันมี .panel เปิดอยู่เหมือนเมนู)
// สองหน้านั้นฉากเลื่อนอยู่ตลอด ภาพเลยกระตุกจนดูเหมือนเกมค้าง — แผงพวกนี้ติด .see-scene ไว้
// และล็อบบี้ก็เคยลดเหลือ 30 ซึ่งกระตุกด้วยเหตุผลเดียวกัน ตอนนี้ทุกหน้าที่เห็นฉากวาดเต็มเฟรมหมด
// (คนที่อยากประหยัดจริง ๆ เลือก "ประหยัดแบต" ในหน้าตั้งค่าได้ ซึ่งลดทั้งเกมเหลือ 30)
//
// อัปเดตเกม (game.update) ยังเดินทุกเฟรมเหมือนเดิม — มันถูกกว่าการวาดมาก
// และถ้าข้ามด้วย จังหวะการเล่นจะเพี้ยน
//   4. ระดับกราฟิก           "ประหยัดแบต" ลดเพดานเหลือ 30 เฟรม (ดู src/graphics.js)
//   5. หน้าแรกที่เปิดค้างไว้เฉย ๆ เกิน 45 วิ (ไม่มีใครแตะ) วาด 30 เฟรม — แตะครั้งเดียวกลับ 60 (ดู IDLE_MS)
const MENU_MS = 1000 / 10;

// ── พักเครื่องตอนเปิดหน้าแรกค้างไว้เฉย ๆ ──
// ไม่มีใครแตะจอ/กดปุ่มเลยนานเกิน IDLE_MS ขณะอยู่หน้าแรก = วาดหน้าแรก 30 เฟรมแทน 60
// ภาพแต่ละเฟรมคมเท่าเดิมทุกอย่าง (ความละเอียด แสง เอฟเฟกต์ไม่เปลี่ยน) แค่วาดถี่น้อยลงตอนไม่มีใครเล่น
// ซึ่งเป็นช่วงที่มือถือร้อนเปล่า ๆ มากที่สุด ("เข้าเกมค้างไว้") — แตะครั้งเดียวกลับเป็น 60 ทันที
// ตอนวิ่ง / บ้านลูกเหมียว ไม่เข้าโหมดนี้เลย
const IDLE_MS = 45000;
const IDLE_DRAW_MS = 1000 / 30;
let lastInput = performance.now();
for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
  window.addEventListener(type, () => { lastInput = performance.now(); }, { capture: true, passive: true });
}

let last = performance.now();
let miniOn = '', weeklyOn = false;
// เพดานเฟรมแบบเฉลี่ย — 45 บนจอ 60Hz ได้ 45 จริง (ไม่ใช่ตกเป็น 30) ดู framePacer
const pace = framePacer();
let lastDraw = 0;
let menuSeen = 0;      // เช็คว่ามีแผงเปิดอยู่ไหมทุก ๆ 120 มิลลิวินาที ไม่ใช่ทุกเฟรม
let menuOpen = false;

/** มีแผงเมนูทึบคลุมฉากอยู่หรือเปล่า (ล็อบบี้กับแผงโปร่งไม่นับ) */
function menuCovers(now) {
  if (now - menuSeen >= 120) {
    menuSeen = now;
    menuOpen = Boolean(
      document.querySelector('.stage .panel:not(.home):not(.see-scene):not(.hidden)'),
    );
  }
  return menuOpen;
}

/**
 * เพลงประจำหน้า (ผู้ใช้ 23 ธ.ค. 2026) — ตารางหน้า → เพลงอยู่ที่ PANEL_SONG ใน src/page-songs.js (แผงใหม่ที่เป็น "หน้าใหญ่" เติมที่นั่น)
 * แผงที่ไม่อยู่ในตาราง (กล่องยืนยัน ตั้งค่า รางวัลเด้ง ฯลฯ) = ใช้เพลงของหน้าที่อยู่ข้างใต้ต่อ · ไม่มีเลย = เพลงหน้าแรกที่ผู้เล่นเลือก
 */
const panelSeen = new Map();   // แผงที่เปิดอยู่ → ลำดับที่เปิด (เปิดทีหลังสุด = อยู่บนสุด)
let panelSeq = 0;
let hushSeen = 0;
/** ทุก ~120 มิลลิวินาที: มีหน้าทับหน้าแรกไหม (เสียงน้องต้องเงียบ) + หน้าไหนอยู่บนสุด (เพลงของหน้านั้น) · force = เช็คเดี๋ยวนี้ */
function stepHomeSound(now, force = false) {
  if (force) menuSeen = -1e9;
  else if (now - hushSeen < 120) return;
  hushSeen = now;
  if (game.state !== STATE.READY) { game.pageSong = null; panelSeen.clear(); return; }
  game.setHomeHush(menuCovers(now));
  const open = new Set();
  for (const el of document.querySelectorAll('.stage .panel:not(.hidden)')) {
    open.add(el.id);
    if (!panelSeen.has(el.id)) panelSeen.set(el.id, ++panelSeq);
  }
  let song = null, top = 0, keep = false;
  for (const [id, n] of panelSeen) {
    if (!open.has(id)) panelSeen.delete(id);
    else if (PANEL_SONG[id] === KEEP_SONG) keep = true;
    else if (PANEL_SONG[id] && n > top) { top = n; song = PANEL_SONG[id]; }
  }
  if (!top && keep) return;               // หน้ารายละเอียดที่ปิดหน้าแม่ไปแล้ว = เพลงเดิมของหน้าแม่เล่นต่อ
  if (song === HOME_SONG) song = null;    // หน้าที่ใช้เพลงหน้าแรก = เพลงเดิมเล่นต่อ ไม่สะดุด
  if (song === (game.pageSong || null)) return;
  game.pageSong = song;
  if (!game.catRoom && !game.inRoom) game.syncMusic();
}
// กดปุ่มปุ๊บเช็คเลย ไม่รอเฟรมถัดไป — หน้าที่วาดหนักตอนเปิดครั้งแรก (ร้านค้า) เฟรมแรกมาช้า เพลงของหน้าจะได้เริ่มโหลดไปพร้อมกัน
document.addEventListener('click', () => setTimeout(() => { if (!introCovering()) stepHomeSound(performance.now(), true); }, 0), { capture: true, passive: true });

/** ตั้งมุมมองผ้าใบกับแถบบนให้ตรงกับหน้าที่เปิดอยู่ — ต้องเรียกก่อนวาดทุกเฟรม รวมเฟรมแรกสุดตอนเปิดเกม (ไม่งั้นจอทรง iPad/คอมเห็นแถบว่างเหนือฉากแวบหนึ่ง) · คืน true = ฉากหน้าแรกอยู่ข้างหลัง */
function syncHomeView() {
  // หน้าแรกบน iPad: ขยายฉากเต็มความสูงจอ (ดู .home-cover ใน style.css) — เฉพาะตอนล็อบบี้เปิดอยู่
  // หน้าเปิดเกม (titlePanel) ก็เห็นฉากหน้าแรกเต็ม ๆ ข้างหลังเหมือนกัน — ใช้มุมมองเดียวกัน
  const homeBg = game.state === STATE.READY && !game.catRoom && !game.inRoom;
  const homeCover = homeBg && (!startPanel.classList.contains('hidden') || !titlePanel.classList.contains('hidden'));
  // ฉากหน้าแรกอยู่ข้างหลังหน้าต่างย่อยด้วย (ไม่ใช่แค่ตอนเห็นล็อบบี้) — ผ้าใบยังเต็มจอ ไม่มีแถบดำ (homeCoverView)
  if (stageEl.classList.contains('home-bg') !== homeBg) {
    stageEl.classList.toggle('home-bg', homeBg);
    fitDPR();
  }
  // หน้าตู้กาช่า/ร้านเหมียวเปิดจากหน้าแรก: แถวขวาบนตามมาด้วย ขนาดเท่าหน้าแรก (style.css .hud-keep · ผู้ใช้ 10 พ.ย. 2026)
  const hudKeep = homeBg && !!hudKeepPage();
  if (stageEl.classList.contains('hud-keep') !== hudKeep) {
    stageEl.classList.toggle('hud-keep', hudKeep);
    requestAnimationFrame(hudKeep ? alignHudToHome : fitTopBar);   // กลับหน้าแรก = ล้างการเลื่อนของหน้ากาช่าแล้วจัดแบบหน้าแรกใหม่
  }
  if (stageEl.classList.contains('home-cover') !== homeCover) {
    stageEl.classList.toggle('home-cover', homeCover);
    // ผ้าใบเปลี่ยนมุมมองทันที (ไม่รอ ResizeObserver — ขนาดกล่อง CSS อาจไม่เปลี่ยน แต่ transform เปลี่ยน)
    fitDPR();
    // ปุ่มบนแถวบนขยายตามโหมดนี้ (style.css) — วัดกันชนแถวบนใหม่ + วางกล่องแมวใหม่หลังเลย์เอาต์เปลี่ยน
    requestAnimationFrame(() => { fitTopBar(); placeHomeOverlays(); rememberHudHome(); });
  }
  return homeBg;
}

function loop(now) {
  // ── เพดาน 60 เฟรมต่อวินาที ──
  // ปล่อยผ่านเฉพาะเฟรมที่ห่างจากเฟรมก่อนพอ จอ 120Hz จึงทำงานเท่าจอ 60Hz พอดี
  // (ต้องตัดตั้งแต่ก่อนคิด dt ไม่งั้นเวลาที่ข้ามไปจะหายไปจากนาฬิกาของเกม)
  // ลบ 1.5 เผื่อไว้ ไม่งั้นจะพลาดจังหวะของจอแล้วเหลือครึ่งเดียวของเพดานที่ตั้งไว้
  // หน้าที่กำลังเล่น → ค่าเฟรม/ความสวยของหน้านั้น (ตั้งค่าแยกตามหน้า ดู src/graphics.js)
  setScene(game.state === STATE.READY && !game.inRoom ? (game.catRoom ? 'room' : 'home') : 'run');
  if (!pace(now, quality().fps)) {
    requestAnimationFrame(loop);
    return;
  }

  // แปลงเวลาจริงเป็น "จำนวนเฟรมที่ 60fps"
  // เพื่อให้เกมเร็วเท่ากันทั้งจอ 60Hz และ 144Hz
  let dt = (now - last) / 16.667;
  last = now;
  // กันการกระโดดข้ามเวลาตอนสลับแท็บ · และห้ามติดลบ: เวลาของ rAF อาจเก่ากว่า performance.now() ที่จดไว้
  // (เจอในเครื่องที่เฟรมช้า) เวลาหน้าแรกเคยไหลถอยหลังจนติดลบ แล้วเอฟเฟกต์ชุดขนมหวานพัง น้องหายทั้งตัว
  dt = Math.max(0, Math.min(dt, 3));

  // คลิปเปิดเกมคลุมจอทึบอยู่ = ไม่มีใครเห็นหน้าแรกข้างใต้ พักทั้งอัปเดตและวาด
  // ให้คลิปได้เครื่องไปทั้งเครื่อง (ดู introCovering ใน intro-video.js)
  if (introCovering()) {
    game.setHomeHush(true);
    requestAnimationFrame(loop);
    return;
  }

  stepHomeSound(now);
  if (!EMBED) game.update(dt);
  // มินิเกมกลางด่าน (style.css): แตะเลือกต้นไม้ = ซ่อนปุ่มทั้งหมด (.mini-on) · เล่นด้วยปุ่มกระโดด = เหลือปุ่มกระโดดไว้ (.mini-jump) · กระโดดกับหมอบ = ซ่อนแค่สกิล (.mini-raft)
  const mini = !game.mini?.live ? '' : game.mini.busy ? 'mini-on' : game.mini.slide ? 'mini-raft' : game.mini.jump ? 'mini-jump' : 'mini-on';
  if (miniOn !== mini) { const cl = canvas.parentElement.classList; if (miniOn) cl.remove(miniOn); if (mini) cl.add(mini); miniOn = mini; document.getElementById('btnJump').textContent = (mini && game.mini.word) || 'กระโดด'; }
  // แถบบนของโหมดผจญภัย: ปุ่มพักวุ้นชมพูต่อท้ายแถวหัวใจ (.weekly-run ท้าย style.css)
  if (weeklyOn !== !!game.weekly) { weeklyOn = !!game.weekly; canvas.parentElement.classList.toggle('weekly-run', weeklyOn); }
  const homeBg = syncHomeView();

  // วาดเมื่อถึงรอบของสถานะนั้น ๆ เท่านั้น — เฟรมที่ข้ามไปผ้าใบยังค้างภาพเดิมอยู่
  // จึงไม่มีอะไรกะพริบหรือหายไป
  const idleHome = homeBg && now - lastInput > IDLE_MS;
  const menu = menuCovers(now);
  // ลบ 1.5 เผื่อจังหวะจอเหมือนเพดานเฟรมข้างบน ไม่งั้นจะเหลือ 20 แทน 30
  // หน้ารางวัลเลเวลทึบเต็มจอและกล้องวิ่งตามน้องอยู่ — ฉากข้างหลังไม่มีใครเห็น ไม่ต้องวาดเลย (ปิดหน้าแล้ววาดต่อเฟรมถัดไป)
  if (!EMBED && !lvRoad.active && now - lastDraw >= (menu ? MENU_MS : idleHome ? IDLE_DRAW_MS - 1.5 : 0)) {
    lastDraw = now;
    game.draw(ctx);
    if (game.journey) wk.ui.sync(game.journey, game.state === STATE.PAUSE);   // ปุ่มใต้กรอบผลด่าน + ป้ายรอโหลด (journey-ui.js)
  }
  updateSkillPad();
  updateYarnPad();

  // ตู้กาช่าวาดใหม่เฉพาะตอนเปิดพาเนลอยู่ ไม่ต้องเสียเฟรมทิ้งตอนเล่นเกม
  // หีบกับตู้หมุนวาดคนละช่อง จึงเสียเฟรมให้ตัวที่โผล่อยู่ตัวเดียว
  //
  // เดิมหีบมีลูป requestAnimationFrame ของตัวเองอีกอัน ซึ่งต้องคอยสั่งเริ่ม/หยุด
  // ให้ตรงกับจังหวะเปิดปิดพาเนลเอง พอย้ายมาอยู่ในลูปเดียวกันนี้ เงื่อนไข
  // "พาเนลเปิดอยู่ไหม" ก็ตอบให้ทั้งสองตัวพร้อมกัน ไม่มีทางค้างวิ่งทิ้งไว้อีก
  if (!gachaPanel.classList.contains('hidden')) {
    if (gIsT()) {
      chestTick += dt;
      // ไล่เข้าหาเป้าหมายแบบนุ่ม ๆ แทนการสลับค่าทันที ฝาจึงค่อย ๆ เปิด
      chestOpen += (chestTarget - chestOpen) * Math.min(1, 0.13 * dt);
      paintBox(document.getElementById('tgChest'), CHEST.W, CHEST.H,
        (c) => drawChest(c, chestOpen, chestTick));
    } else {
      // เร่งการหมุนตอนกำลังเปิด แต่สะสมต่อจากค่าเดิม ไม่ใช่คูณเวลาจริง
      // ไม่งั้นเฟสจะกระโดดตอนเริ่มและจบแอนิเมชัน
      spinT += dt * (pullProgress > 0 ? 4.5 : 1);
      gachaShake = Math.max(0, gachaShake - 0.05 * dt);

      if (pullProgress > 0) {
        pullProgress += dt / PULL_FRAMES;
        // แตกที่ 0.7 ตรงกับจังหวะฝาแยกใน drawCapsuleDrop
        if (pullPending && pullProgress >= 0.7) revealPull();
        if (pullProgress >= 1) pullProgress = 0;
      }

      if (!cineRun) paintGumball(now);   // ตู้หัวแมวของหน้าสุ่มสกินแบบใหม่ (ตู้เดิม #gachaMachine ไม่ได้โชว์แล้ว) · พักระหว่างฉากเปิดกาช่า
    }
  }

  requestAnimationFrame(loop);
}

// ช่องสำหรับเครื่องมือตอนพัฒนา เช่นสคริปต์วาดแผนที่ด่านทั้งด่าน
// แถบเรียง/กรองของสองหน้า ต้องผูกหลังจากประกาศฟังก์ชันวาดกริดครบแล้ว
// (setupFilterBar เรียก redraw ทันทีไม่ได้ แต่ตัวมันเองอ้างถึงฟังก์ชันนั้นไว้)
// redraw ชี้ที่ refreshStash ไม่ใช่ตัวสร้างกริดตรง ๆ เพราะเปลี่ยนตัวกรองแล้ว
// ของที่เลือกไว้อาจหลุดออกจากรายการ ช่องพรีวิวจึงต้องวาดใหม่ตามไปด้วย
setupFilterBar({
  key: 'treasure', bar: 'treasureFilter', box: 'treasureOnly', redraw: refreshStash,
});
setupFilterBar({
  key: 'outfit', bar: 'outfitFilter', box: 'outfitOnly', redraw: refreshStash,
});
setupFilterBar({
  key: 'skin', bar: 'skinFilter', box: 'skinOnly', redraw: refreshStash,
});
setupFilterBar({
  key: 'kitten', bar: 'kittenFilter', box: 'kittenOnly', redraw: refreshStash,
});

// Vite ตัดทิ้งทั้งบรรทัดตอน build จริง ไม่หลุดไปอยู่ใน bundle
if (import.meta.env.DEV) {
  window.__game = game;
  window.__od = od;              // สคริปต์ทดสอบกระโดดไปเฟรมของท่าเปิดตัว/ท่าแอ็คในหน้ารายละเอียดชุด
  // เปิดหน้าสรุปผลด้วยตัวเลขที่ตั้งเองได้ ไม่ต้องเล่นจนตายทุกครั้งที่จะดูหน้านี้
  window.__showGameOver = showGameOver;
  window.__showReward = showReward;   // กล่องรับของ (ลองพื้นหลังฉลองโดยไม่ต้องมีจดหมายจริง)
  window.__openResult = openResult;   // ผลสุ่มตู้กาช่า (ลองโดยไม่ต้องใช้เพชร)
  window.__cinePhase = () => cineRun?.C.phase || '';   // สคริปต์ทดสอบรอจังหวะแตะเปิดของฉากเปิดกาช่า
  window.__askRevive = askRevive;     // กล่อง "น้องตกหลุม" โดยไม่ต้องรอตกหลุมจริง
  window.__showNameStep = showNameStep; // หน้าตั้งชื่อ + แอนิเมชันเปิด โดยไม่ต้องสร้างบัญชีใหม่
}

// แผงปุ่มทดสอบชั่วคราว ลบได้ทั้งบรรทัด
// ปุ่มเสกเพชรต้องวาดแถบบนใหม่เอง และถ้าตู้สุ่มเปิดค้างอยู่ก็ต้องปลดล็อกปุ่มสุ่มด้วย
// ไม่งั้นเพชรเข้าแล้วแต่ปุ่มยังเทาอยู่จนกว่าจะออกไปเข้าใหม่
const debugHooks = {
  // ข้อมูลน้องแมวถูกแก้จากแผงทดสอบ — บ้านน้องที่เปิดอยู่กับปุ่มล็อบบี้ต้องวาดใหม่
  refreshCats: () => {
    catRoomUI.refresh();
    refreshHome();
  },
  refreshCurrency: () => {
    if (!gachaPanel.classList.contains('hidden')) refreshGacha();
    else refreshGold();
  },
  // ชุดที่มีถูกล้าง (รีเซ็ตสกิน) — น้องบนหน้าแรกถอดชุด · หน้าตู้/หน้าแลกที่เปิดอยู่วาดสถานะใหม่
  refreshOutfits: () => {
    refreshHome();
    if (!gachaPanel.classList.contains('hidden')) refreshGacha();
    if (!document.getElementById('tokPop').classList.contains('hidden')) buildTokPop();
  },
  // ล้างเลเวล (ปุ่มทดสอบ): น้องกลับไปแท่นแรก ดันเลเวลใหม่แล้วจะกระโดดให้ดูอีกรอบ
  resetLevelSeen: () => setLvSeen(1),
  // เลเวลเพิ่งถูกดัน — แถบเลเวลในล็อบบี้ ป้ายแดงรางวัล และหน้ารางวัลที่อาจเปิดค้างอยู่
  refreshLevel: () => {
    refreshHome();
    refreshLvDot();
    if (!lvPanel.classList.contains('hidden')) refreshLvPage();
  },
  // หน้าสกิลเปิดค้างอยู่ตอนกดปลด — วาดการ์ดใหม่ให้เห็นว่าปลดแล้วทันที
  refreshSkills: () => {
    if (!talentPanel.classList.contains('hidden')) skillUI.open();
  },
};
if (!EMBED) setupDebug(game, debugHooks);

// ── แผงทดสอบสำหรับไอดีผู้ทดสอบบนเว็บจริง ──
// เข้าสู่ระบบเสร็จเมื่อไหร่ไม่แน่นอน (กู้เซสชันเป็น async / ล็อกอินทีหลังได้) จึงเช็คเป็นระยะ
// ต่อหนึ่งบัญชีถามรหัสจากคลาวด์ครั้งเดียว — บัญชีเปลี่ยนค่อยถามใหม่ ไม่ได้ยิงถี่ ๆ
// รหัสตรงกับ TESTER_CODES (debug.js) = โผล่แผงทดสอบเหมือนตอนรันในเครื่อง
let testerCheckedFor = null;
setInterval(async () => {
  const uid = !EMBED && cloudReady && userId();
  if (!uid || uid === testerCheckedFor) return;
  testerCheckedFor = uid;
  const r = await fetchMyFriendCode().catch(() => ({ ok: false }));
  if (!r.ok) return;
  if (!pfMyCode) pfMyCode = r.code;
  // น้องรุ่นเก่าก่อนมีแรงค์/พร (ผู้ใช้ 6 ธ.ค.): ไอดี dev สุ่มพรให้ · ไอดีอื่นล้างครั้งเดียว — cats.js settleCatsFor
  //   keep = ตัวที่ใช้พรตัวอย่าง (TRAIT_MOCK · ยังไม่มี cat.rank) เช่นวิเชียรมาศ S — ตัวที่มีแรงค์แล้วต้องให้ cats.js ตัดสินเอง
  settleCatsFor(r.code, (c) => !c.rank && !!traitOf(c, r.code));
  if (TESTER_CODES.includes(r.code)) setupDebug(game, debugHooks, { force: true });
}, 4000);

requestAnimationFrame(loop);
if (!EMBED) { syncHomeView(); game.draw(ctx); }

if (EMBED) startEmbed();

// ── กลับมาจากเมืองแมว (town.html ปุ่มย้อนกลับ → index.html?from=town · ผู้ใช้ 3 พ.ย.) ──
// มีบัญชี + ตั้งชื่อแล้ว = เข้าหน้าแรกเลย ไม่ผ่านหน้าชื่อเกม/คลิปเปิดเกม (คลิปเล่นเฉพาะตอนเพิ่งเข้าเกมครั้งแรกของรอบ)
// เพลงจะเริ่มเองตอนแตะครั้งแรก (เบราว์เซอร์ไม่ให้เล่นเสียงก่อนผู้เล่นแตะ) · ล้างพารามิเตอร์ทิ้ง รีเฟรชหน้าเองจึงเป็นหน้าชื่อเกมตามปกติ
// ── ลองเล่นแมพจากหน้าออกแบบด่าน (editor.html ฝังหน้านี้ไว้ · ?weekly=1&try=1) ──
/** เริ่มด่านที่กำลังจัดจากจุดที่มองอยู่ — หัวใจเต็ม ไม่บันทึกความคืบหน้า */
function tryRun() {
  const week = currentWeek(), t = tryDraft(), index = Math.max(0, week.previewAdventure.stages.findIndex((s) => (TRY_BOSS ? s.boss : s.scene === t?.id)));
  startRun(week, { index });
  game.skipWeekly(t?.from);
}
if (weeklyPreview && TRYING && currentWeek().previewAdventure) {
  if (TRY_BOSS) loadThrone(); else loadVale().then(loadJungle).then(loadRiver).then(loadValley);
  loadWeeklyParts().then(tryRun);
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'mz-try-again' && wk.createBoss) tryRun(); });
}

if (new URLSearchParams(location.search).get('from') === 'town') {
  const qs = new URLSearchParams(location.search);   // อ่านก่อนล้าง URL (เดิมอ่าน go หลังล้าง = ไม่เคยเจอ)
  try { history.replaceState(null, '', location.pathname); } catch { /* ไม่เป็นไร */ }
  if (hasAccount() && chosenName()) {
    goHome();
    if (qs.get('open') === 'bless') { openTraitCollection(); blessPanel._home = true; }   // ปุ่มดาวพรติดตัวบนแถบบนของเมือง (ผู้ใช้ 5 ธ.ค. 2026)
    if (qs.get('go') === 'room') goTown('nursery', document.getElementById('btnHomeBox'));   // ลิงก์เก่า go=room → ห้องเลี้ยงแมวใหม่
    // ไม่ได้ผ่านปุ่ม "เข้าเกม" (ที่ปลดเสียง+เริ่มเพลง) — แตะครั้งแรกที่ไหนก็ได้ให้เพลงหน้าแรกเริ่ม
    document.addEventListener('pointerdown', () => { unlockAudio(); startMusic(); }, { once: true, passive: true });
  }
}
