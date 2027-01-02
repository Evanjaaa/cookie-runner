import { drawWoodsFloor } from './town-village.js';
import { drawMeadow } from './town-meadow.js';   // วิวเนินทุ่งหญ้า (ผู้ใช้ 26 ธ.ค. 2026)
// src/town/main.js
// ─────────────────────────────────────────────────────────────
// เมืองแมวเหมียว (หน้าแยก town.html — ยังไม่รวมเข้าเกมจริง · GAME_PLAN.md ข้อ 11)
//
// ขั้น 1 (ตัดสินใจแล้ว): มุมข้าง เดินซ้าย–ขวาเส้นเดียว · ท่าเดิน = ท่าวิ่งสี่จังหวะของเกม (cat2-run) จังหวะช้าลง
//   หันซ้าย = กลับภาพ · ยืนนิ่ง = ท่ายืนหันตามทางที่เดิน · นั่งม้านั่ง = ท่านั่ง
// ขั้น 2: เมืองเดินคนเดียว — ร้าน 5 ร้าน (ข้อมูลร้านชุดเดียวกับร้านเหมียว src/shop.js) · ลานน้ำพุ + ม้านั่ง · ปราสาท (ยังปิด)
//   รอบ 2 (ผู้ใช้ส่งภาพแบบ): ร้านแต่ละร้านรูปทรงของตัวเอง · แม่น้ำ เกาะลอย เรือเหาะ แมว NPC — ภาพทั้งหมดอยู่ใน world.js
// ขั้น 3: ซื้อ/แลกผ่านเซิร์ฟเวอร์ (wallet.js + supabase/town.sql) — ยังไม่ติดตั้ง = โหมดทดลอง
//
// บังคับ (ผู้ใช้ 27 ต.ค.): กระโดดได้ กดกลางอากาศ = ชั้นสอง · 31 ต.ค. ผู้ใช้ให้แยกแรงกระโดดของเมืองเอง (JUMP ใน layout.js) ลอยนุ่ม สูงกว่าเกมวิ่ง
//   มือถือ: จอยซ้าย (ลากหมุนได้รอบวง ใช้แค่แกนซ้าย–ขวา) · ปุ่มกลาง = ใช้งาน · ขวา = ปุ่มท่าทาง + ปุ่มวิ่ง (สลับ) + ปุ่มกระโดด (ขวาสุด)
//   คอม: ไม่มีปุ่มบนจอ มีแถบบอกปุ่มแทน — ← → / A D เดิน · Shift กดสลับเดิน/วิ่ง (ผู้ใช้ 31 ต.ค. — ไม่ต้องกดค้าง) · Enter / Space / ↑ / W กระโดด · E ใช้งาน
//   ทั้งสองแบบ: แตะ/คลิกพื้น = เดินไปเอง (ขึ้นรอยอุ้งเท้าตรงจุดหมาย) · แตะร้าน = เดินไปหน้าประตูแล้วเข้า
//
// ขยายเมือง (ผู้ใช้ 31 ต.ค.): แม่น้ำ + สะพานไทยโค้ง (bridge.js) · เรือทางลัดระหว่างท่าเรือสองฝั่ง · ของเล่น (play.js)
//   ยืนบนของได้: ผิวทุกชิ้นอยู่ใน layout.js (SURFACES) — กระโดดทะลุขึ้นจากข้างล่าง ยืนบนผิว เดินตกขอบ = ร่วง
//   ลงจากที่สูง: ลากจอยลง / ↓ / S · พื้นสะพานโค้ง (groundY) เป็นพื้นแข็งเหมือนถนน
//   กล้องเลื่อนขึ้นตามเวลาน้องอยู่สูง (camY) — ฉากหลังเลื่อนน้อยกว่าตามความลึก
// ─────────────────────────────────────────────────────────────
import { H, RIVER_B, GY, WORLD_W, START_X, PLACES, star, dustAt, drawDust, drawSky, drawFar, drawHills, drawMidTrees, drawBackRow, drawGround, drawStreet, drawPrompt, clearCache, dropSky, SKY_CACHE, shopLight } from './world.js';
import { SURFACES, surfY, groundY, placeById, JUMP, BOAT_STOPS, DISTRICTS, REALM, CANDY, BRIDGE, ROSE, MILL, MILL_DECK, LAWN, BREW, FOUNT, FOUNTAIN_X, WORLD_W as TOWN_W } from './layout.js';
import { drawMillRail, openMillDoor } from './town-windmill.js';
import { farSky } from './river/far-dream.js';
import { splashAt, drawSplashes } from './river/splash.js';   // น้ำกระเด็นแบบใหม่ (ผู้ใช้ 31 ธ.ค. 2026)
import { DREAM, setDream, dreamOn, dreamBegin, mirrorShot, mirrorPatch, restDream } from './river/dream.js';   // แม่น้ำในฝัน (ผู้ใช้ 31 ธ.ค. 2026)
import { stepRiver, touchRiver, touchBowl, isRiver, leaveRiver, riverStars, BANK } from './river/index.js';   // น้ำใส คลื่นจริง (ผู้ใช้ 26 ธ.ค. 2026)
import { LIFT, newLift, liftHidden, liftY, drawLiftBack, drawLiftFront } from './mill-lift.js';
import { drawTownSky, streetSheen, townDusk, townVeil, townLight, riverShade, boothLights, lampSpark } from './town-daylight.js';
import { openRestaurantDoor } from './town-restaurant.js';
import { openCareDoor } from './town-care.js';
import { openToyDoor } from './town-toy.js';
import { newBooth, aimBooth, stepBooth, settleBooth, leaveBooth, drawBooth, warmBooth, zoomCanvas, fadeBack, keeperAt } from './booth-view.js';
import { openUpgradeDoor, seatSide, seatUnder, seatOver, drawUpgradeCloud, onUpgradePad } from './town-upgrade.js';
import { initShowroom, openShowroom, warmPoster } from './showroom/index.js';   // หน้าไอแพดโชว์รูมในเลานจ์ร้านอัปเกรด (ผู้ใช้ 23 ธ.ค. 2026)
import { initCafe, cafeStep, cafeSeat, cafeBlock, cafeLabel, cafePose, cafeNet, cafeReply, cafeOffline, drawCafeBack, drawCafeNight, cafeLit, drawCafeFront, drawCafeFx, cafeDebug } from './cafe/index.js';   // ลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026)
import { initPicnic, picnicStep, picnicSeat, picnicBlock, picnicLabel, picnicPose, picnicNet, picnicReply, picnicOffline, picnicCam, picnicSkip, picnicBack, picnicNight, picnicLate, picnicEggLip, picnicPad, picnicFront, picnicFx, picnicLit, picnicDebug } from './picnic/index.js';   // ลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026)
import { swingAt } from './picnic/scene.js';
import { stepLand, shroomHit, gachaWiggle, landSwing, seesawSeat, tunnelPose, slideAt, slideFrom, slideDone, HOP_IN, drawRoomFront, clipBall, clipArch, clipPosts, condoWall } from './playland/rides.js';
import { TUNNEL, LAND, condoX } from './playland/spots.js';
import { openGachaHere, gachaOpen, gachaCovers } from './gacha-here.js';   // หน้าสุ่มกาช่าเปิดทับเมือง (ผู้ใช้ 24 ธ.ค. 2026)
import { initCandy, candyReady, candyStep, openCandy, candyOpen, candyDebug } from './candy/index.js';   // ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026)
import { stallTalk, stallQuiet } from './candy/stall.js';
import { mine as held, heldCode, withHeld, splitHeld, stepHeld, drawHeld, drawFly, startEat, setBites } from './candy/hold.js';
import { COLORS as FLOSS_COLORS } from './candy/goods.js';
import { initPotion, potionReady, potionStep, potionSpeed, potionSize, potionFx, peerPotion, openPotion, drawPotionFx, potionDebug, bubbled, potionBub } from './potion/index.js';   // ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. 2026)
import { speedOf, inBubble } from './potion/potions.js';
import { BUB, floatVy, drawBub } from './potion/bubble.js';   // ฟองยักษ์คลุมตัว (ผู้ใช้ 25 ธ.ค. 2026)
import { forcedHour, sky } from './castle-sky.js';
import { drawDistricts } from './town-districts.js';
import { drawDecor, drawDecorFront, drawDecorNear, drawCritters, stepCritters } from './plan/decor.js';
import { drawRoseFront } from './rose-pavilion.js';
import { drawGroveFront } from './grove/index.js';
import { drawRealmGround, drawRealm } from './castle.js';
import { riverGap, RIVER_SRC_P, drawRiverSource, drawRiverFar, drawBridgeWater, drawBridge, drawBridgeArch, drawBridgeRail, drawBridgeFront } from './bridge.js';
import { onLayer, shade } from './cafe/diner.js';
import { stepPlay, bump, drawPlay, drawPlayFront } from './play.js';
import { drawBoat, boatSeat, ferryHead, setBoatLit, setBoatShade, BOAT_SEAT } from './boat-art.js';
import { seatGlow, stepBoatHint, drawBoatHint, boatHintOn, endBoatHint } from './boat-call.js';
import { ME, boats, boatMoving, dockOf, mateOf, pick, arriveLine, boatStatus, atHome, sendHome, stepBoats, sailDur, dockX, boardPath, backOff, landPath, pathAt, rideCode, isRide, backCode, backAge, seatKey, applyFerry, dropFerry, friendHop, drawFerries } from './ferries.js';
import { drawPierRope } from './town-pier.js';
import { GW, G_PLACES, G_SURFACES, G_SPAWN, stepGarden, squish, drawGardenSky, drawGardenFar, drawGardenHillsFar, drawGardenHillsNear, drawGardenTrees, drawGardenWorld, drawGardenAirWorld, drawGardenFront, drawGardenOverlay, drawWarp, drawPhotoFrameOverlay, pickBurst } from './garden.js';
import { createRunAnim, stepRunAnim, drawCat2Run as drawCat2RunRaw, runSole, RUN_K, RUN_TURN, MOJI_RUN_SIZE } from '../render/cat2-run.js';
MOJI_RUN_SIZE.k = 0.93;   // ภาพวิ่ง/กระโดดของโมจิในแมพ ย่อลงให้ตัวเท่าท่ายืน (ผู้ใช้ 30 พ.ย.)
import { drawCat2 as drawCat2Raw, primeCatLight, primeMojiOutfit, preloadMojiOutfit, drawTrail, CAT2_UNIT, MOJI_STYLE, mojiSkin, mojiGiveFile, MOJI_RUN_CACHE, AB_REUSE } from '../render/cat2.js';
import '../cat-face.js';   // อ่านหน้า/สีที่ผู้เล่นแต่งไว้ (setPlayerFaces) — เมืองเป็นคนละหน้าเว็บกับหน้าแรก ไม่โหลดเอง = น้องในเมืองได้หน้าปกติเสมอ (22 ธ.ค.)
import { getSkin, setSkin, skinById, SKINS, catSkin, catSkinId } from '../skins.js';
import { CUSTOM_ID } from '../paint.js';
import { grownCats, catById, nameOf, partyCats } from '../cats.js';
import { openRankParty, rankPartyOpen } from '../rank-party.js';
import { OUTFITS, wearable, isOwned, getOutfit, setOutfit, RARITY, outfitById, reloadOwned, lendOutfits, isLent } from '../outfits.js';
import { CAT_LOOK, CAT_ANIM } from '../config.js';
import { quality, framePacer } from '../graphics.js';
import { drawItemIcon } from '../render/items.js';
import { SHOP_TABS, SHOP_ITEMS, EXCHANGE, growSale, growSaleText } from '../shop.js';
import { initWallet, wallet, catalogItem, buy, exchange, growBuyable, debugMoney, canConjure, trialOn, endTrial, realMoney, setTrialMoney, peekLocalMoney, syncWallet, saveLook, flushLook } from './wallet.js';
import { now as clockNow } from '../clock.js';
import { drawInterior, clearInterior, keeperLook, KEEP_TOP } from './interior.js';
import { boothLook, boothAct } from './keeper.js';
import './exchange.css';
import { COUNTER } from './interior-art.js';
import { MeowSong } from './meow-audio.js';
import { DreamSong } from './garden-song.js';
import { PagePlayer, preloadSong, songDown, SHOP_SONG } from '../page-songs.js';
import { randomFlower, drawHeldFlower, spawnMote, drawFlowerMotes } from './flower.js';
import { MAP_H, mapW, mapX, drawMapArt, drawMapLive, STOP_INFO } from './route-map.js';
import { TownSfx } from './town-sfx.js';
import { audioCtx, musicOut, sfxOut, unlockAudio, audioLive, setTownAudio, getTownMix, setTownMix, } from '../audio.js';
import { HW, H_PLACES, H_SURFACES, H_SPAWN, H_STAIRS_X, H_FOUNT_X, setStairsCat, drawStairsFront, stairsTread, stairsProfilePath, drawHallBack, drawHallWorld, hallLightMap, HALL_ROOM } from './castle-hall.js';
import { LW, L_PLACES, L_SURFACES, L_SPAWN, L_STAIRS_X, SNACK_POP, lampOn, toggleLamp, setLamp, setLoungeCat, condoBounce, drawLoungeBack, drawLoungeWorld, drawLoungeFront, loungeLightMap, LOUNGE_ROOM } from './castle-lounge.js';
import { SNACKS, startAct, stepAct, actPose, randomSnack, drawSnackFlight, burst, stepActFx, drawActFx } from './castle-acts.js';
import { openScope, scopeStep, scopeDrag, scopeZoom, drawScope, lensOf } from './castle-scope.js';
import { RW, R_PLACES, R_SURFACES, R_SPAWN, STAR_LINES, roofWish, roofWishSend, drawRoofBack, drawRoofWorld, roofLights, ROOF_STRIPS, ROOF_AIR, warmRoofLight, leaveRoof, roofAhead } from './castle-roof.js';
import { drawLightFx as drawLightFxRaw, toggleLightFx, lightFxOn, lightFxLevel, setLightFxLevel, FX_SKIP } from './light-fx.js';
import { drawSunCat, seatPool, sunLightOn, SUN_LIGHT, setSunLight } from './sun-light.js';
import { TOWN_SUN, setTownSun, townSunOn, townDisc, townHaze, townGlare, townWorld, townWorldEnd, townNight, townShade, townBoatShade, townScene, townFront, sunRider, restTownSun, townSky } from './town-sun.js';   // แสงเงาแบบใหม่ของเมือง (ผู้ใช้ 31 ธ.ค. 2026)
import { catBox } from './cat-box.js';
import { roomLightOn, leaveRooms } from './room-light.js';
import { GATE, gated } from './warm-gate.js';
import { LABELS } from './label-spots.js';
import { drawWithRim as drawWithRimRaw, dropRim, RIM_GL, RIM_FIT, RIM_REUSE, RIM_SPRITE, rimOn, setRimOn, castOn, setCastOn } from './rim-light.js';
import { emoteList, emoteId, emotePeak, emoteHolds, startEmote, stopEmote, stepEmote, emotePose, emoteLift, emoteAnchors, drawEmoteFx, emoteAge, emoteShapeAt } from './emotes.js';
import { online, onlineRoom, onlineMember, onlineMe, onlineHandlers, joinCastle, leaveCastle, sendState, sendLook, sendSay, sendLamp, sendCafe, sendPicnic, townRoom } from './online.js';
import { initChat, chatReceive, chatSayNo, chatReset, bubbleOf, drawBubble, toggleChat, closeChat, chatOpen, paintChat, focusChat } from './chat.js';
import { sendReport } from '../net/cloud.js';
import {
  HOME_W, HOME_PLACES, HOME_SURFACES, HOME_SPAWN, HOME_BACK_X, NURSE_W, NURSE_PLACES, NURSE_SURFACES, NURSE_SPAWN,
  drawHomeBack, drawHomeWorld, drawNurseBack, drawNurseWorld, recordOn, toggleRecord, homeRug, NURSE_SPOTS,
  homeLightMap, nurseLightMap,
} from './home.js';
import { createKittens, stepKittens, drawKittens as drawKittensRaw, drawBowlFood, callToBowl, afterBath, setKitSound, foamBurst, drawFoamBursts, drawShower, showerLevel, kitAt, grabKit, moveGrab, dropGrab, grabbing, petKit, cheerKit, drawKitWants, drawGrab, startToy, stopToy, drawToy, drawToyWand } from './home-cats.js';
import { openFeed, closeFeed, feedCovers, feedHolds } from './feed/index.js';   // หน้าให้อาหาร เลือกน้อง → เทข้าว/หั่นปลา (ผู้ใช้ 17 ธ.ค. 2026)
import { townSource } from './feed/source.js';
import { ON_TEST_SITE } from '../test-site.js';
import { openBath, closeBath, bathCovers, bathHolds } from './bath/index.js';   // หน้าอาบน้ำ เลือกน้อง → เลือกสบู่ → เล่นอาบน้ำ (ผู้ใช้ 17 ธ.ค. 2026)
import { townSource as bathSource } from './bath/source.js';
import { soapOf, pieces, usesText } from '../soaps.js';
import { openPlay, closePlay, playCovers } from './play/index.js';   // หน้าเวลาเล่น: หีบของเล่น + มินิเกม (ผู้ใช้ 18 ธ.ค. 2026 · แทนหน้าเลือกของเล่นเดิม toys.js)
import { townSource as playSource } from './play/source.js';
import { initHudIcons, HUD_ICONS } from './hud-icons.js';
import { openAlbum } from './album.js';
import { peekToday } from './today-card.js';
import { openEShop, TRUCK } from './eshop.js';
import { paintOutfitImg, syncOutfitCards } from '../outfit-cards.js';
import { OC_W, OC_H, drawOutfitArt } from '../render/outfit-art.js';
import { drawParcels, stepParcels, claimAll, atDoor, shipping, slotX, SHIP_MS } from './delivery.js';
import { getGems } from '../vault.js';
import { PERF, prof, off as perfOff, toggle as perfToggle, rafTick as perfRaf, begin as perfBegin, end as perfEnd, frameStart as perfFrameStart, frameEnd as perfFrameEnd, setInfo as perfInfo, setFlush as perfSetFlush, phase as perfPhase, phaseEnd as perfPhaseEnd } from '../perf-hud.js';
// ตัววัดบนจอ ?perf=1 (perf-hud.js) — ไม่เปิด = ใช้ฟังก์ชันเดิมตัวเดียวกัน ไม่มีผลอะไร
// เปิด = จับเวลา + ปุ่มปิดทีละส่วน (perfOff.xxx) ไว้ดูว่าปิดอะไรแล้ว FPS ขึ้น (ทดสอบเท่านั้น ไม่บันทึกค่า)
const drawCat2Run = PERF ? prof('ตัวน้อง (ท่าวิ่ง/เดิน)', (...a) => { if (!perfOff.cat) drawCat2RunRaw(...a); }) : drawCat2RunRaw;
const drawCat2 = PERF ? prof('ตัวน้อง (ท่ายืน/ท่าทาง)', (...a) => { if (!perfOff.cat) drawCat2Raw(...a); }) : drawCat2Raw;
const drawWithRim = PERF ? prof('แสงขอบ (ส่วนของมันเอง)', (c, box, fn, ...a) => (perfOff.rim ? fn(c) : drawWithRimRaw(c, box, fn, ...a))) : drawWithRimRaw;
const drawLightFx = PERF ? prof('แสงเต็มจอ', (...a) => { if (!perfOff.fx) drawLightFxRaw(...a); }) : drawLightFxRaw;
// ท่าวิ่งน้องส้ม (โมจิ) ใช้ภาพแคชทีละชิ้นแทนวาดเส้นใหม่ทุกเฟรม (perf · 4 ธ.ค. 2026 — ต้นแบบ รอผู้ใช้ดูภาพเทียบ)
// ?runcache=0 = วาดสดแบบเดิม (ไว้เทียบ) · เกมวิ่งหลักไม่เปิด (ค่าเริ่มใน cat2.js = ปิด)
MOJI_RUN_CACHE.on = new URLSearchParams(location.search).get('runcache') !== '0';
// เส้นแสงขอบให้การ์ดจอคิดรวดเดียว (rim-gl.js · สูตรเดิม) — ทดลองเท่านั้น ?rimgl=1 · iPhone วัดแล้วช้ากว่าทาง 2D (4 ธ.ค.)
RIM_GL.on = new URLSearchParams(location.search).get('rimgl') === '1';
// ตอนยืนนิ่ง: เงาพ่นสี + แถบแสงขอบคิดใหม่ทุก 3 เฟรม · กัปตันเรือเป็นภาพซ้ำ 3 เฟรม (ผู้ใช้อนุมัติ 6 ธ.ค. 2026 หลังดูภาพเทียบ + ลองบน iPhone)
// เฉพาะหน้าเมือง — เกมวิ่งหลักยังคิดทุกเฟรม (ค่าเริ่มใน cat2.js / rim-light.js = 1) · ปุ่มเทียบใหม่⇄เดิมอยู่ใน ?perf
AB_REUSE.n = RIM_REUSE.n = RIM_SPRITE.n = 3;
if (PERF) {
  const css = (id, rule) => (on) => {
    let el = document.getElementById(id);
    if (on && !el) { el = document.createElement('style'); el.id = id; el.textContent = rule; document.head.appendChild(el); }
    if (!on && el) el.remove();
  };
  perfToggle('cache', ['ท่าวิ่ง: ภาพแคช (ใหม่) ⇄', 'ท่าวิ่ง: วาดสด (เดิม) ⇄'], (isOff) => { MOJI_RUN_CACHE.on = !isOff; });
  if (!MOJI_RUN_CACHE.on) perfOff.cache = true;
  perfToggle('fit', ['แสงขอบ: กรอบพอดีตัว (ใหม่) ⇄', 'แสงขอบ: กรอบเดิม ⇄'], (isOff) => { RIM_FIT.on = !isOff; });
  perfToggle('skip', ['ฟ้าภาพสำเร็จ + แสงเว้นที่ไม่เปลี่ยนสี (ใหม่) ⇄', 'ฟ้าวาดสด + แสงทาเต็มจอ (เดิม) ⇄'], (isOff) => { FX_SKIP.on = !isOff; SKY_CACHE.on = !isOff; });
  perfToggle('ab', ['เงาพ่นสี+แถบแสงขอบ: ใช้ซ้ำ 3 เฟรม (ใหม่) ⇄', 'เงาพ่นสี+แถบแสงขอบ: คิดทุกเฟรม (เดิม) ⇄'], (isOff) => { AB_REUSE.n = RIM_REUSE.n = isOff ? 1 : 3; });
  perfToggle('sprite', ['กัปตันเรือ: ภาพซ้ำ 3 เฟรม (ใหม่) ⇄', 'กัปตันเรือ: วาดสด (เดิม) ⇄'], (isOff) => { RIM_SPRITE.n = isOff ? 1 : 3; });
  perfToggle('cap', 'ตัวคุมเฟรม');
  perfToggle('rim', 'แสงขอบ');
  perfToggle('fx', 'แสงเต็มจอ');
  perfToggle('cat', 'ตัวน้อง');
  perfToggle('blur', 'ปุ่มเบลอ', css('perfNoBlur', '*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'));
  perfToggle('ui', 'ปุ่ม/หน้าต่างทั้งหมด', css('perfNoUi', 'body *{visibility:hidden!important} #town,#perfHud,#perfHud *{visibility:visible!important}'));
  perfToggle('res', 'ความละเอียดเต็ม', () => resize());
}
const drawKittens = prof('ลูกแมวในห้อง (ส่วนของมันเอง)', drawKittensRaw);

const cv = document.getElementById('town');
const ctx = cv.getContext('2d');
if (PERF) perfSetFlush(ctx);   // ?perf=gpu: บังคับวาดผ้าใบนี้ทุกจุดจับเวลา
const $ = (id) => document.getElementById(id);

const WALK = 2.6;            // หน่วยโลกต่อเฟรม (60fps)
const RUN = 5.6;             // ตอนวิ่ง (ปุ่มวิ่ง / Shift)
// แรงเฉื่อยตอนเดินเล่น (หน่วยโลก/เฟรม²): acc เร่ง · dec ชะลอเมื่อปล่อย · turn เบรกตอนกลับทิศ · air = ในอากาศบังคับได้น้อยลง
const MOVE = { acc: 0.26, dec: 0.3, turn: 0.55, air: 0.55 };
// ใช้กฎเร่ง เบรก และจังหวะก้าวเดียวกันทั้งตัวเราและเพื่อนระหว่างรอข้อความ
function nextVelocity(vx, want, run, grounded, dt) {
  const turning = vx && want && Math.sign(want) !== Math.sign(vx);
  const a = (turning ? MOVE.turn : Math.abs(want) > Math.abs(vx) ? MOVE.acc * (run ? 1.25 : 1) : MOVE.dec) * (grounded ? 1 : MOVE.air);
  const next = vx + Math.max(-a * dt, Math.min(a * dt, want - vx));
  return !want && Math.abs(next) < 0.12 ? 0 : next;
}

function stride(vx, dt) {
  const v = Math.abs(vx), runK = Math.max(0, Math.min(1, (v - WALK) / (RUN - WALK)));
  return 0.408 * (v / 6.8) * (1.25 - 0.2 * runK) * dt;
}

function approachSpeed(d, sp) {
  return Math.sign(d) * Math.min(sp, Math.sqrt(2 * MOVE.dec * Math.abs(d)) + 0.4);
}
let velWD = null;
const NEAR = 46;             // ยืนห่างประตูไม่เกินเท่านี้ = ใช้งานได้
const SC0 = CAT_LOOK * RUN_K; // ขนาดตัวน้องเท่าตอนวิ่งในเกม
let SC = SC0;                 // ขนาดที่กำลังวาดอยู่ — เปลี่ยนชั่วคราวใน sized() ตอนวาดตัวที่ดื่มน้ำยายักษ์/จิ๋ว
/** ทำ fn ด้วยขนาดตัว s เท่า แล้วคืนขนาดปกติ (น้ำยายักษ์/จิ๋ว — town/potion/) */
function sized(s, fn) {
  if (s === 1) return fn();
  const a = SC, b = U;
  SC = a * s; U = b * s;
  try { return fn(); } finally { SC = a; U = b; }
}

/** ขนาดตอนนั่ง/ขึ้นเรือ = ขนาดเดิม ทั้งจิ๋วและยักษ์ (ผู้ใช้ 25 ธ.ค.) · q = ตัวเราหรือเพื่อน */
const seatK = (q) => (q === cat ? potionSize() : q.pot?.s || 1);
/** ก้นน้องอยู่สูงจากพื้นเท่าไรตอนนั่ง */
const seatUp = (q, d = 22) => q.sit.sitDy ?? d;

/** จุดเริ่มยืนในเมือง — ?spot=castle (แผนที่/แตะปราสาทในหน้าแรกของเกม · ผู้ใช้ 3 พ.ย.) = หน้าปราสาท · ไม่ส่ง = ต้นเมือง */
function startX() {
  const spot = new URLSearchParams(location.search).get('spot');
  const cas = PLACES.find((p) => p.id === 'castle');
  if (spot === 'castle' && cas) return cas.door - 260;
  if (spot === 'exchange') return placeById('exchange').seats[0];   // ยืนข้างหน้าต่าง ไม่บังพ่อค้า
  return DISTRICTS.find(z => z.id === spot)?.x ?? (/^(care|food|pierA|pierB|toy|exchange|gacha|condo|seesaw|swingset|tunnel|candy|gardenGate)$/.test(spot) ? placeById(spot).door : spot === 'upgrade' ? placeById('home').door : spot === 'bridge' ? BRIDGE.x0 + 150 : START_X);
}
const cat = {
  x: startX(), dir: 1, moving: false, target: null, pending: null, sit: null,
  vx: 0,                     // ความเร็วแนวนอน (แรงเฉื่อย)
  y: GY,                     // ระดับเท้า (หน่วยโลก) — บนถนน = GY · บนสะพาน/ของ = สูงขึ้น (น้อยกว่า)
  on: null,                  // ผิวที่ยืนอยู่ (SURFACES) · null = ถนน/พื้นสะพาน
  drop: null,                // ผิวที่กำลังลงผ่าน (ไม่ลงจอดบนผิวนี้จนกว่าจะพ้น)
  still: 0, face: 1,         // เฟรมที่ยืนนิ่ง · 1 = หันข้างตามทางเดิน → 0 = หันหน้าตรงมองผู้เล่น (ยืนนิ่งเกิน 5 วิ)
  A: createRunAnim(),
  P: { onGround: true, jumps: 0, vy: 0, runPhase: 0, squash: 0, sliding: false, y: GY, fainting: false },
};
const keys = { left: false, right: false };
let joyDir = 0;              // จอยมือถือ: -1 ซ้าย · 0 ปล่อย · 1 ขวา
let joyDown = false;         // จอยถูกลากลงอยู่ (ลงจากที่สูง)
let joyReset = () => {};     // ปล่อยจอยกลับกลาง (ตั้งในตัวจอยข้างล่าง) — เรียกทุกครั้งที่หยุดบังคับ (เข้าร้าน เปิดแผง ล่องเรือ ถ่ายรูป วาป)
let running = true;          // ปุ่มวิ่ง (สลับ) — เข้าเมืองทุกครั้งเริ่มที่วิ่ง (ผู้ใช้ 1 พ.ย.) ผู้เล่นกดเปลี่ยนเป็นเดินเอง
// คอม (มีเมาส์ชี้ได้) = ซ่อนปุ่มบนจอ โชว์แถบบอกปุ่มคีย์บอร์ดแทน · จอสัมผัส = จอย + ปุ่ม
const deskMq = matchMedia('(hover: hover) and (pointer: fine)');
let desk = deskMq.matches;
document.body.classList.toggle('desk', desk);
deskMq.addEventListener('change', (e) => { desk = e.matches; document.body.classList.toggle('desk', desk); });
let mark = null;             // รอยอุ้งเท้าตรงจุดที่แตะพื้น { x, t } — หายเมื่อถึง/เปลี่ยนใจ
let puffN = 0;               // ดีดตัวในฟองยักษ์ครั้งที่ (เพื่อนได้รับทุกครั้งที่กด)
let wantDrop = false;        // สั่งลงจากที่สูง (กด ↓ / ลากจอยลง — นับครั้งที่กด ไม่ใช่กดค้าง)
let ride = null;             // กำลังล่องเรือ { b เรือ (ferries.js), route, i, ph: board|sail|dock|land|off, u, … }
let k = 1, vw = 960, camX = 0, camY = 0, tick = 0, last = performance.now();
let paused = false;   // มีหน้าต่างเปิดอยู่ = ไม่รับปุ่มเดิน
let kd = null;   // ยกน้องในห้องเลี้ยง { kit, x0, y0, sx, sy, moved, id } — sx, sy = นิ้วบนจอ (หน่วยฉาก) · ดูหัวข้อ "ยก/ลาก/ลูบน้อง"
let booth = null;       // มุมกล้องซุ้มแลกของรางวัล (booth-view.js) — null = มุมปกติ
let scene = 'town';   // 'town' | 'shop' (ในร้าน — ดูหัวข้อร้านข้างล่าง) · ประกาศก่อน resize() ที่รันตอนโหลด
// โลกที่เดินอยู่ (ผู้ใช้ 31 ต.ค. — สวนดอกไม้ในฝัน garden.js): ผัง · ผิวที่ยืนได้ · พื้น · ความกว้าง — เดิน/กระโดด/นั่งใช้โค้ดชุดเดียวกัน
const TOWN = { id: 'town', w: WORLD_W, places: PLACES, surfaces: SURFACES, ground: groundY };
cat.y = cat.P.y = groundY(cat.x);   // เริ่มบนเส้นทางเดิน
const GARDEN = { id: 'garden', w: GW, places: G_PLACES, surfaces: G_SURFACES, ground: () => GY };
// ปราสาทแมวเหมียว ชั้น 1 · โซนต้อนรับ (ผู้ใช้ 7 พ.ย. — castle-hall.js) · เข้าจากประตูปราสาทในเมือง หรือ ?spot=hall (แผนที่โลกเหมียว)
const HALL = { id: 'hall', w: HW, places: H_PLACES, surfaces: H_SURFACES, ground: () => GY };
// on the stairs = behind the railing; mid-air keeps the last value (no flicker while jumping on the stairs)
// แมวตัวอื่น (ออนไลน์) อยู่บนบันได = ราวก็วาดหน้าแมวเหมือนกัน
let myStairs = null;
const stairsPre = () => {
  if (cat.P.onGround) myStairs = cat.on && /stairs/.test(cat.on.id) ? cat.on.id : null;
  let id = myStairs;
  if (!id) for (const q of peers.values()) if (q.w === WD.id && !q.air && q.on && /stairs/.test(q.on.id)) { id = q.on.id; break; }
  setStairsCat(id);
};
HALL.pre = stairsPre;
HALL.front = (c) => drawStairsFront(c);
// ปราสาทชั้น 2 · Cozy Lounge (castle-lounge.js) · ขึ้นบันไดชั้น 1 / เคาน์เตอร์วาป / ?spot=lounge
const LOUNGE = { id: 'lounge', w: LW, places: L_PLACES, surfaces: L_SURFACES, ground: () => GY };
LOUNGE.front = (c, cx, w, t) => drawLoungeFront(c, cx, w, t, cat.sit?.kind === 'tent' ? cat.sit.id : null);   // น้องนอนในเต็นท์ = ผ้าเต็นท์หลังนั้นทับตัว
LOUNGE.pre = () => { setLoungeCat(cat.x, cat.y, cat.P.onGround ? cat.on?.id : null); stairsPre(); };   // ของเล่นคอนโดแมวแกว่งตอนน้องปัดผ่าน
// ปราสาทชั้น 3 · Starry Rooftop (castle-roof.js) · ขึ้นบันไดชั้น 2 / เคาน์เตอร์วาป / ?spot=roof
const ROOF = { id: 'roof', w: RW, places: R_PLACES, surfaces: R_SURFACES, ground: () => GY };
// บ้านของฉัน (ผู้ใช้ 14 พ.ย. — home.js): ห้องนอนของฉัน ↔ ห้องเลี้ยงน้องแมว · ห้องส่วนตัว ไม่ต่อห้องออนไลน์ของปราสาท
//   เปิดแยกหน้าก่อน: town.html?spot=home · ?spot=nursery (ห้องแมว: ?home=empty|starter|full ดูชุดของแต่ละแบบ)
const HOME = { id: 'home', w: HOME_W, places: HOME_PLACES, surfaces: HOME_SURFACES, ground: () => GY };
const NURSERY = { id: 'nursery', w: NURSE_W, places: NURSE_PLACES, surfaces: NURSE_SURFACES, ground: () => GY };
// น้องแมวเด็กในห้อง (home-cats.js): เดินเล่นเอง · ตัวที่อยู่หลังแนวเท้าผู้เล่นวาดก่อนตัวผู้เล่น ตัวที่อยู่หน้าวาดทีหลัง
let kits = null;
const kitsNow = () => (kits ??= createKittens(SC));
NURSERY.step = (dt) => { if (kd?.moved) moveGrab(kd.sx + camX, kd.sy - camY); if (!feedHolds() && !bathHolds()) stepKittens(kitsNow(), dt, cat.x, cat.y, tick); };   // หน้าให้อาหาร/อาบน้ำเปิดอยู่ = น้องรอ แล้วค่อยวิ่งมากินพร้อมกันตอนปิด
NURSERY.under = (c, cx, w) => { drawParcels(c, GY); drawBowlFood(c, kitsNow(), tick); drawShower(c, tick); drawKittens(c, kitsNow(), tick, (q) => q.y <= cat.y, cat.x, cx, w, kitLit()); drawToy(c, tick); };   // บอล/หนูของเล่นบนพื้น (หีบของเล่น toys.js)   // อาหารในชาม (หน้าเทอาหาร feed.js) ก่อนตัวน้อง
NURSERY.front = (c, cx, w, t) => {
  drawKittens(c, kitsNow(), tick, (q) => q.y > cat.y, cat.x, cx, w, kitLit());
  drawToyWand(c, { x: cat.x + (cat.dir < 0 ? -1 : 1) * 10 * SC, y: cat.y - 26 * SC }, tick);   // ไม้ตกแมวในมือน้องตัวหลัก
  drawFoamBursts(c, tick);   // ฟองกระเด็นตอนเหยียบอ่างอาบน้ำ (ทับตัวผู้เล่น)
  drawKitWants(c, kitsNow(), tick, cat.x);   // ฟองความคิดเหนือหัวน้องตอนเดินผ่าน (แทนป้ายชื่อเดิม): อยากได้อะไร / ครบแล้ว = หัวใจ
  drawGrab(c, kitsNow(), tick, kitLit());   // น้องที่กำลังยก + จุดวาง (บนสุด) · แสงขอบ/เงาทอดแบบตัวอื่น
};
const IN_HOME = () => WD === HOME || WD === NURSERY;
/**
 * สร้างภาพแคชของทั้งชั้นล่วงหน้า (ภาพนิ่ง + แสงเงาของแต่ละชิ้นทำครั้งเดียว)
 * เรียกตอนม่านวาปปิดจอเต็ม / ตอนเปิดหน้า / ตอนเปลี่ยนขนาดจอ — เดินไปเจอของใหม่จะไม่สะดุด
 * วาดลงผ้าใบจิ๋ว 4×4 ที่สเกลเดียวกับจอจริง (แคชผูกกับสเกล) — ภาพจริงไม่ได้ใช้
 * wrap = ชั้นในปราสาท (ตัวครอบที่สั่งให้อบแสงให้เสร็จเลย): ทำตอนนี้เฉพาะช่วงที่กล้องเห็น ที่เหลือทยอยทำทีละเฟรมจากใกล้ไปไกล (restJob · ปกติครบก่อนม่านเปิด ดู settled())
 */
const warmCv = document.createElement('canvas');
warmCv.width = warmCv.height = 4;
let restJob = null, settle = 0, calm = 0, usual = 1;   // settle/calm/usual = ม่านปิดรอภาพครบ (settled())
function warmFloor(back, world, W, wrap = null) {
  const g = warmCv.getContext('2d'), at = (x) => { g.setTransform(k, 0, 0, k, -x * k, 0); back(g, x, vw, tick); world(g, x, vw, tick); }, rest = [];
  for (let x = 0; x < W; x += vw * 0.9) if (wrap) rest.push(x); else at(x);
  if (!wrap) return;
  wrap(() => at(camX));
  rest.sort((a, b) => Math.abs(a - camX) - Math.abs(b - camX));
  GATE.busy = true;
  restJob = (function* () {
    let end = 0;
    for (const x of rest) do { if (performance.now() >= end) { yield; end = performance.now() + (settle > 0 ? 12 : 5); } } while (!gated(end - performance.now(), () => wrap(() => at(x))));
  })();
}
/** ท้ายเฟรม: อบภาพส่วนที่เหลือของชั้นต่อ (ม่านยังปิดอยู่ = เฟรมละมากหน่อย) */
function tendRest() { if (restJob.next().done) stopRest(); }
function stopRest() { restJob = null; GATE.busy = false; }
/** ชั้น 1–2: อบแสงในห้องแบบใหม่ (ม่านปิดจออยู่) แล้วเตรียมแสงบนตัวน้อง + แสงของชั้นที่น่าจะไปต่อ */
function warmRoom(room, back, world, W) {
  const t0 = performance.now();
  warmFloor(back, world, W, roomLightOn() ? (f) => room.whole(f) : (f) => f());
  if (roomLightOn()) primeLight(room.catTone(), () => (room === HALL_ROOM ? LOUNGE_ROOM : HALL_ROOM).ahead(), roofAhead);
  if (import.meta.env.DEV) window.__warmMs = Math.round(performance.now() - t0);
}
HALL.warm = () => warmRoom(HALL_ROOM, drawHallBack, drawHallWorld, HW);
LOUNGE.warm = () => warmRoom(LOUNGE_ROOM, drawLoungeBack, drawLoungeWorld, LW);
ROOF.warm = () => { const t0 = performance.now(); warmFloor(drawRoofBack, drawRoofWorld, RW, warmRoofLight); primeLight(); if (import.meta.env.DEV) window.__warmMs = Math.round(performance.now() - t0); };
/**
 * แผ่นแสงเงาของน้องทุกท่า (cat-light.js): คิดล่วงหน้าทีละก้อนเล็ก ๆ ท้ายเฟรม — เริ่มวิ่ง/กระโดดแล้วไม่สะดุด (ทำแบบเดียวกันทุกเบราว์เซอร์: Safari ไม่มี requestIdleCallback)
 *   เริ่มตั้งแต่เดินเข้าใกล้ปราสาท · ม่านปิดจออยู่ = ยืน + วิ่งต้องเสร็จก่อนเปิดม่าน · ท่าอยู่กับที่ (นั่ง โบก …) เตรียมเฉพาะตอนน้องหยุดอยู่
 *   next = ตัวเตรียมแสงของชั้นที่น่าจะเข้าต่อไป (ชั้น 1 ตอนอยู่ในเมือง · ชั้นอื่นตอนอยู่ในปราสาท): คิดไว้ก่อน ม่านจะปิดสั้นลง
 */
let lightJob = null, lightAt = '', lightNear = false, townLit = false;   // lightAt = ทำถึงไหนแล้ว ('run' = ครบยืน + วิ่ง · 'still' = เหลือแต่ท่าอยู่กับที่)
function primeLight(tone = null, ...next) {   // tone = แสงของห้อง (ชั้น 1–2): ย้อมแผ่นสามทิศไว้ด้วย
  if (!sunLightOn() && !townSunOn()) return;
  const cats = primeCatLight(k * SC * MOJI_RUN_SIZE.k, tone);
  lightJob = (function* () { let r; while (!(r = cats.next()).done) { yield r.value; if (r.value === 'run') for (const f of next) yield* f(); } })();
  lightAt = '';
}
function stepLight() { const r = lightJob.next(); if (r.done) lightJob = null; else if (r.value) lightAt = r.value; return !!lightJob; }
/** ม่านปิดจออยู่: ท่ายืน + วิ่งให้เสร็จก่อนเปิด (เดินมาถึงหน้าปราสาท = ทำไว้แล้ว ไม่ต้องรอ) */
function rushLight() { while (lightJob && !lightAt) stepLight(); }
/** ท้ายเฟรม: ใช้เวลาที่เหลือของเฟรมนี้นิดเดียว · at = เวลาเริ่มเฟรม */
function tendLight(at) {
  if (WD === TOWN && !townLit && !lightNear && townSunOn()) { townLit = true; primeLight(); }   // เมืองใช้แสงบนตัวแบบใหม่: เตรียมตั้งแต่เข้าเมือง
  if (WD === TOWN && !lightNear && Math.abs(cat.x - placeById('castle').door) < 1800) { lightNear = true; if (roomLightOn()) primeLight(HALL_ROOM.catTone(), () => HALL_ROOM.ahead()); else primeLight(); }
  if (!lightJob || (lightAt === 'still' && (cat.moving || !cat.P.onGround))) return;
  const end = Math.min(at + 11, performance.now() + 4);
  do if (!stepLight()) return; while (performance.now() < end);
}
HOME.warm = () => warmFloor(drawHomeBack, drawHomeWorld, HOME_W);
NURSERY.warm = () => warmFloor(drawNurseBack, drawNurseWorld, NURSE_W);
let WD = TOWN;
{
  const spot = new URLSearchParams(location.search).get('spot');
  if (spot === 'hall') { WD = HALL; cat.x = H_SPAWN; }
  else if (spot === 'lounge') { WD = LOUNGE; cat.x = L_SPAWN; }
  else if (spot === 'roof') { WD = ROOF; cat.x = R_SPAWN; }
  else if (spot === 'home') { WD = HOME; cat.x = HOME_SPAWN; }
  else if (spot === 'nursery') { WD = NURSERY; cat.x = NURSE_SPAWN; }
  else if (spot === 'garden') { WD = GARDEN; cat.x = G_SPAWN; }   // สวนดอกไม้ในฝัน (ทดสอบ — เดิมต้องเดินเข้าซุ้มสวน)
}
let photo = null;     // จุดถ่ายรูปในสวน { p, phase: pose|count|shoot|shot, t, pose, wait } — ดูหัวข้อจุดถ่ายรูป

// ── เสียง ─────────────────────────────────────────────────────
// เพลง "เจ้าเหมียววิ่งเร็ว" + เสียงเอฟเฟกต์ (meow-audio.js ไฟล์จากผู้ใช้ 28 ต.ค.) — สร้างสดด้วย Web Audio
// ใช้ AudioContext ตัวเดียวกับเกม · ระดับเสียงเป็นชุดของเมืองเอง (setTownAudio ใน audio.js) ตั้งในหน้าตั้งค่าของเมือง
//   ไม่แตะระดับเสียงของเกม · เสียงร้องของน้องตอนทำท่า (sfx ของเกม) ก็ไหลช่องเอฟเฟกต์ชุดเดียวกัน
// เบราว์เซอร์ให้เริ่มเสียงหลังผู้เล่นแตะ/กดปุ่มเท่านั้น · เพลงหรี่จน 0 = หยุดเพลงจริง (ไม่สร้างเสียงทิ้ง) · สลับแท็บ = พักเพลง
setTownAudio(true);
// เพลงตามโลกที่อยู่ (ผู้ใช้ 31 ต.ค.): เมือง = เพลงเมือง (MeowSong) · สวนดอกไม้ = เพลงฝัน (DreamSong ใน garden-song.js)
// เพลงประจำที่ (ผู้ใช้ 23 ธ.ค. 2026 — ไฟล์อัดไว้แล้ว ดู src/page-songs.js): ปราสาท 3 ชั้น · ในร้าน · แผ่นเสียงในห้องนอน/ห้องเลี้ยง
// บนเรือไม่มีเพลง (ผู้ใช้ 24 ธ.ค. 2026) เหลือเสียงพาย/น้ำ/กระดิ่ง · กระโดดขึ้นฝั่ง = เพลงเมืองเล่นต่อจากที่ค้าง
let song = null, gardenSong = null, places = null, sfxKit = null, musicHush = false, playSong = null;   // musicHush = เกมดนตรีในหน้าเวลาเล่นขอพักเพลงเมือง · playSong = เพลงของมินิเกมที่เปิดอยู่ (จ๊ะเอ๋ / ตู้คีบ)
const musicWanted = () => getTownMix('music') > 0 && !document.hidden && !musicHush;
/** ระดับเพลงประจำที่ให้ดังเท่าเพลงเมือง/เพลงสวน (วัดด้วยหูแบบ LUFS — tools/music) */
const PLACE_VOL = 0.62;
const WORLD_SONG = (w) => (w === HALL ? 'castle1' : w === LOUNGE ? 'castle2' : w === ROOF ? 'castle3' : null);
/** เพลงของที่ที่อยู่ตอนนี้: ชื่อเพลงใน page-songs · null = เพลงสด (ถนนเมือง/สวน) · 'off' = เงียบ (ปิดแผ่นเสียงไว้ / นั่งอยู่บนเรือ) */
function placeSong() {
  if (playSong && !songDown(playSong)) return playSong;   // มินิเกม: ดังแม้ปิดแผ่นเสียงในห้องไว้ · โหลดไม่ได้ = เพลงของห้องตามเดิม
  if (scene === 'shop') return SHOP_SONG[shopPlace?.tab] || null;
  if (IN_HOME()) return recordOn() ? (WD === HOME ? 'bedroom' : 'nursery') : 'off';
  if (aboard()) return 'off';
  return WORLD_SONG(WD);
}
let placeNow;   // เพลงที่สั่งไว้ล่าสุด — ลูปหลักเทียบทุกเฟรม เปลี่ยนที่เมื่อไหร่เพลงตามไปเอง (ไม่ต้องไล่ใส่ทุกทางเข้า-ออก)
function wakeAudio() {
  unlockAudio();
  if (!song) {
    const a = audioCtx();
    song = new MeowSong(a, musicOut());
    gardenSong = new DreamSong(a, musicOut());
    places = new PagePlayer(a, musicOut(), PLACE_VOL);
    sfxKit = new TownSfx(a, sfxOut());   // เสียงเกม + เสียงของเมือง (town-sfx.js)
  }
  syncMusic();
}
/** เล่นเพลงของโลกที่น้องอยู่ อีกเพลงพัก (เพลงเมืองเล่นต่อจากที่ค้าง) · หรี่เสียงเพลงจน 0 / สลับแท็บ = พักทั้งคู่ */
function syncMusic(how) {   // how = วิธีเปลี่ยนเพลง ('cut' เข้ามินิเกม · 'soft' ออกจากมินิเกม) ดู PagePlayer.play
  if (!song) return;
  const id = placeNow = placeSong(), live = WD === GARDEN || IN_HOME() ? gardenSong : song;
  const only = (s) => { for (const x of [song, gardenSong]) if (x !== s) x.pause(); s?.start(); };
  if (!musicWanted() || id === 'off') { only(null); if (how === 'soft') places.fade(); else places.pause(); return; }
  if (!id || songDown(id)) { places.pause(); only(live); return; }
  // เพลงเดิมเล่นต่อจนเพลงของที่นี่โหลดเสร็จ แล้วค่อยสลับ (ไม่มีช่วงเงียบ) · โหลดไม่ได้ = ใช้เพลงสดแทน
  places.play(id, { how, onStart: () => only(null), onFail: () => { if (placeNow !== id || !musicWanted()) return; if (id === playSong) syncMusic(); else only(live); } });
}
/** สลับแอป/ล็อกจอ: พักทั้งเพลงและระบบเสียง (เสียงน้ำพุ/ฝักบัวเล่นต่อเนื่อง — เดิมดังค้างอยู่เบื้องหลังเพราะไม่มีเฟรมมาหรี่) · กลับมาค่อยปลุก */
document.addEventListener('visibilitychange', () => {
  if (!song) return;
  if (document.hidden) { syncMusic(); audioCtx().suspend().catch(() => {}); return; }
  unlockAudio();
  syncMusic();
});
const sfx = (name, ...args) => { if (sfxKit) sfxKit.play(name, ...args); };
// เสียงกิจกรรมลูกแมวในห้องเลี้ยง (กระโดด กินข้าว อาบน้ำ) — เฉพาะตัวที่อยู่ในจอ
// เปิดหน้าต่างอะไรทับอยู่ (มินิเกม สมุดลูกแมว ร้านออนไลน์ ตู้เสื้อผ้า …) = น้องยังเล่นกันต่อข้างหลังแต่ไม่มีเสียง (ผู้ใช้ 23 ธ.ค. 2026)
setKitSound((name, x, ...args) => { if (WD === NURSERY && !paused && x > camX - 40 && x < camX + vw + 40) sfx(name, ...args); });
// แผงปุ่มทดสอบ 🐞 ของบ้านของฉัน — dev server + เว็บทดสอบ (สวิตช์ใน test-site.js · เว็บจริงไม่โหลดไฟล์นี้) · ลบได้ทั้งบล็อก + ไฟล์ home-debug.js
if (import.meta.env.DEV || ON_TEST_SITE) {
  import('./home-debug.js').then((m) => m.mountHomeDebug({
    visible: () => WD === HOME || WD === NURSERY,
    nursery: () => WD === NURSERY,
    kits: () => (WD === NURSERY ? kitsNow() : []),
    toast: (msg) => toast(msg),
    refreshHud: () => paintHud(),
  }));
  if (import.meta.env.DEV) window.__nurse = { kits: () => kitsNow(), cam: () => camX, camY: () => camY, k: () => k, spots: NURSE_SPOTS };   // สคริปต์ทดสอบ (dev เท่านั้น)
}
window.addEventListener('pointerdown', wakeAudio, { capture: true });
window.addEventListener('keydown', wakeAudio, { capture: true });
// iOS นับ "ยกนิ้ว" เป็นการแตะจริง ไม่นับตอนนิ้วเพิ่งแตะ — จับจอยลากอย่างเดียวเสียงจะได้ตื่นด้วย
window.addEventListener('touchend', () => { if (!audioLive()) wakeAudio(); }, { capture: true, passive: true });

// ── ชุดที่ใส่ในเมือง ───────────────────────────────────────────
// โหมดทดลอง (ไม่ได้เชื่อมเซิร์ฟเวอร์): ห้องแต่งตัวโชว์ทุกชุดในเกม — ชุดที่ยังไม่มีลองใส่ได้ในเมือง (tryOutfit) ไม่บันทึก
// ชุดที่มีอยู่แล้ว = ใส่จริง (setOutfit ตัวเดียวกับเกม) · ทุกที่ในเมืองอ่านสกินผ่าน townSkin() ที่เดียว
// หน้า "น้องแมว" (ผู้ใช้ 31 ต.ค.): ตัวที่มีจริง (น้องส้ม · น้องระบายสี · น้องจากกล่องที่โตแล้ว) = เปลี่ยนจริง (setSkin ตัวเดียวกับเกม)
//   โหมดทดลอง: มีทุกสีขนในเกมให้ลองเป็นในเมือง (tryCat) ไม่บันทึก
let tryOutfit = null, tryCat = null;
let skinMemo = { base: null, o: null, v: null };
let baseMemo = { real: null, c: null, v: null };
/** ตัวน้อง (ก่อนลองชุด): ตัวที่ใช้อยู่ในเกม หรือสีที่ลองเป็น (ใส่ชุดเดิมที่ใส่อยู่) */
function townBase() {
  const real = getSkin();
  if (!tryCat) return real;
  if (baseMemo.real !== real || baseMemo.c !== tryCat) baseMemo = { real, c: tryCat, v: { ...tryCat, outfit: real.outfit } };
  return baseMemo.v;
}
function townSkin() {
  // น้องส้มเดิม+สไตล์โมจิ ในเมือง/ปราสาท/บ้านของฉัน (ผู้ใช้ 30 พ.ย.) — ชั้นรายละเอียดโมจิบนตัววาดเดิม ทุกท่า · ตัวอื่น/ใส่สีเอง mojiSkin ไม่เปลี่ยน
  const base = MOJI_STYLE.town ? mojiSkin(townBase()) : townBase();
  if (!tryOutfit) return base;
  if (skinMemo.base !== base || skinMemo.o !== tryOutfit) skinMemo = { base, o: tryOutfit, v: { ...base, outfit: tryOutfit } };
  return skinMemo.v;
}

// ── ขนาดจอ ────────────────────────────────────────────────────
/**
 * ความคมผ้าใบเมือง (พิกเซลจริงต่อพิกเซล CSS) — ตามตั้งค่า "ความละเอียด" ของหน้า "บ้านแมว+มินิเกม" (graphics.js · ชุดเดียวกับมินิเกม)
 * เพดาน = ค่า scale ของระดับนั้น: สูง 2 (= ค่าเดิมของเมืองพอดี · ค่าเริ่มต้น ภาพไม่เปลี่ยน) · กลาง 1.4 · ต่ำ 1 · สูงสุด 2.6
 * (perf C1 · 4 ธ.ค. 2026 — เดิมตายตัว Math.min(2, devicePixelRatio) ไม่สนตั้งค่าผู้เล่น)
 */
const townDpr = () => (PERF && perfOff.res ? 1 : Math.min(quality('room').scale, window.devicePixelRatio || 1));   // perfOff.res = ทดสอบ ?perf เท่านั้น
function resize() {
  const dpr = townDpr();
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  k = cv.height / H;
  vw = cv.width / k;
  clearCache();
  lightNear = false;   // ขนาดจอใหม่ = แผ่นแสงของน้องต้องคมเท่าจอใหม่
  if (scene === 'shop') measureKeep();
  WD.warm?.();   // อยู่ในปราสาท: สร้างภาพทั้งชั้นใหม่ที่ขนาดจอใหม่ทีเดียว
}
window.addEventListener('resize', resize);
resize();
camY = camRest();
camX = Math.max(0, Math.min(WD.w - vw, cat.x - vw * 0.4));   // เริ่มที่ตัวน้องเลย (เปิดด้วย ?spot= กล้องจะได้ไม่วิ่งมาจากต้นเมือง และไม่ต้องสร้างภาพโซนที่แค่ผ่าน)

// ── ที่ที่ใช้งานได้ ────────────────────────────────────────────
/** ที่ที่ใช้งานได้ตอนนี้ — ต้องยืนบนพื้นระดับเดียวกับประตู (อยู่บนหลังคา/ของ = ใช้งานไม่ได้) */
/** ขอบจอในพิกัดโลกสำหรับป้าย "กด E" — เว้นขวาไว้ให้ปุ่มมุมขวาบน (ราว 84px จอ) ป้ายประตูปลายโลกจะไม่ตกขอบ/มุดใต้ปุ่ม */
function promptView() { const px = townDpr() / k; return [camX + 10 * px, camX + vw - 84 * px, Math.max(bubbled() ? 138 * potionSize() + 16 : potionSize() > 1 ? 124 * potionSize() + 16 : 0, WD === TOWN && held.balls.length ? 190 : 0)]; }   // ตัวยักษ์/ถือลูกโป่ง = ป้ายขึ้นสูงกว่า

function nearPlace() {
  if (ride || !cat.P.onGround) return null;
  let best = null, bd = NEAR;
  for (const p of WD.places) {
    if (p.kind === 'deco' || p.kind === 'pier' || p.tap || Math.abs(cat.y - (p.gy ?? WD.ground(cat.x))) > 3) continue;   // tap = แตะที่ตัวของเอง ไม่ขึ้นปุ่ม (โคมไฟชั้น 2)
    let d = Math.abs(cat.x - seatX(p, cat.x));
    if (p.reach && cat.x > p.reach[0] && cat.x < p.reach[1]) d = Math.min(d, NEAR * .7);   // ซุ้มแลกรางวัล: กดได้ตลอดหน้าซุ้ม รวมตรงกลางหน้าพ่อค้า
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
/**
 * จุดยืน/นั่งของที่นั้นที่ใกล้ x ที่สุด — ม้านั่งยาวในปราสาท (p.seats: หลายที่นั่ง ผู้ใช้ 7 พ.ย. นั่งด้วยกัน 3–4 คน)
 * เดินไปตรงไหนของม้านั่งก็นั่งช่องที่ใกล้สุด · ที่อื่น (ไม่มี seats) = ประตูจุดเดียวเหมือนเดิม
 * (ออนไลน์ทีหลัง: เซิร์ฟเวอร์จองช่องที่นั่ง ช่องที่มีคนนั่งแล้วข้ามไป)
 */
function seatX(p, x, taken = null) {
  const list = p.seats || [p.door];
  let best = null;
  for (const s of list) {
    if (taken?.some((t) => Math.abs(t - s) < 8)) continue;   // แมวตัวอื่นนั่งช่องนี้อยู่ (ออนไลน์)
    if (best == null || Math.abs(s - x) < Math.abs(best - x)) best = s;
  }
  return best;   // null = เต็มทุกช่อง
}
// ที่นั่งได้ (แตะซ้ำ = ลุก): ม้านั่ง/ตั่งในศาลา · ชิงช้า/เก้าอี้ไข่ · โต๊ะอาหาร/เสื่อปิกนิก
const SEAT = {
  bench: ['นั่งพัก', 'ลุกขึ้น'], swing: ['นั่งชิงช้า', 'ลงจากชิงช้า'],
  seesaw: ['นั่งกระดานหก', 'ลงจากกระดานหก'], tunnel: ['มุดอุโมงค์', 'ออกจากอุโมงค์'],   // ลานเครื่องเล่น
  cushion: ['นั่งเบาะ', 'ลุกขึ้น'], tent: ['นอนเล่นในเต็นท์', 'ออกจากเต็นท์'],   // ปราสาทชั้น 2
  bed: ['นอนบนเตียง', 'ลุกจากเตียง'],   // บ้านของฉัน
  cafe: ['นั่งทานอาหาร', 'ลุกขึ้น'],   // ลานอาหาร
  picnic: ['นั่งปิกนิก', 'ลุกขึ้น'],   // ลานปิกนิก
  armchair: ['นั่งเก้าอี้', 'ลุกขึ้น'],   // เลานจ์ร้านอัปเกรด
};
function actionLabel(p) {
  if (!p) return '';
  if (p.kind === 'gacha') return 'หมุนตู้กาช่า';
  if (p.kind === 'climb') return 'ปีนคอนโดแมว';
  if (p.kind === 'potion') return p.name;
  if (p.kind === 'candy') return 'สั่งสายไหม/ลูกโป่ง';
  if (p.id === 'exchange') return 'แลกของรางวัล';
  if (p.kind === 'shop') return 'เข้าร้าน';
  if (p.kind === 'cafe' && cat.sit !== p) return cafeLabel(p, seatX(p, cat.x));
  if (p.kind === 'picnic' && cat.sit !== p) return picnicLabel(p, seatX(p, cat.x));
  if (p.kind === 'showpad') return 'ดูโชว์รูม';
  if (p.kind === 'mill') return p.id === 'millTop' ? 'ลงข้างล่าง' : 'เปิดประตู';
  if (SEAT[p.kind]) return (p.seatText || SEAT[p.kind])[cat.sit === p ? 1 : 0];
  if (p.kind === 'lamp') return lampOn() ? 'ปิดไฟ' : 'เปิดไฟ';
  if (p.kind === 'record') return recordOn() ? 'หยุดเพลง' : 'เปิดเพลง';
  if (p.act) return p.act;   // ของในปราสาท (castle-hall.js) ตั้งคำบนปุ่มเอง
  if (p.kind === 'castle') return 'เข้าปราสาท';
  if (p.kind === 'dock') return boatStatus(boats[p.ferry]) || 'ล่องเรือกับ' + boats[p.ferry].name;
  if (p.kind === 'gate') return p.to === 'garden' ? 'เข้าสวนดอกไม้' : 'กลับเมือง';
  if (p.kind === 'photo') return 'ถ่ายรูป';
  if (p.kind === 'pick') return heldFlower ? 'เปลี่ยนดอกไม้' : 'เก็บดอกไม้';
  return '';
}
/** ข้อความบนป้ายเหนือหัว — คอมบอกปุ่มด้วย · เรือไม่อยู่ที่ท่า = บอกสถานะอย่างเดียว */
const promptText = (p) => actionLabel(p) + (desk && !(p.kind === 'dock' && boats[p.ferry].st !== 'home') ? ' · กด E' : '');
/** ตู้กาช่าในลานเครื่องเล่น = หน้าสุ่มตัวเดียวกับหน้าแรก เปิดทับเมืองเลย (gacha-here.js) */
let moneyReady = false;
const wardNew = new Set();   // ชุดที่เพิ่งสุ่มได้ (ติดป้าย "ใหม่" ในตู้เสื้อผ้าจนกว่าจะเปิดดู)
function openGacha() {
  if (fadeDir || paused || gachaOpen()) return;
  if (!moneyReady) { toast('กำลังเปิดกระเป๋าเงิน รอแป๊บนะเหมียว'); return; }
  toggleEmotes(false); sfx('click'); gachaWiggle();
  paused = true; keys.left = keys.right = false; joyReset();
  openGachaHere({
    trial: !realMoney(), gold: wallet().gold, gems: wallet().gems, ready: flushLook,
    opened: () => { if (realMoney()) reloadOwned(); },   // ชุดเก่าจากบัญชี (เครื่องใหม่) ไม่นับเป็นชุดที่เพิ่งได้
    hush: (on) => { musicHush = on; syncMusic(on ? undefined : 'soft'); },
    done: (r) => {
      let got;
      if (r.trial) { got = r.owned.filter((id) => !isOwned(id)); lendOutfits(got); setTrialMoney(r.gold, r.gems); } else { got = reloadOwned(); peekLocalMoney(); }
      for (const id of got) wardNew.add(id);
      paintHud(); paintWardDot();
      if (got.length) toast(got.length > 1 ? `ได้ชุดใหม่ ${got.length} ชุด เปิดตู้เสื้อผ้าใส่ได้เลย` : `ได้ชุด${outfitById(got[0]).name} เปิดตู้เสื้อผ้าใส่ได้เลย`);
    },
    saved: (ok) => { if (ok) syncWallet().then(paintHud); else toast('เน็ตไม่เสถียร ของที่เพิ่งสุ่มยังไม่ได้บันทึก ลองเปิดตู้กาช่าอีกครั้งนะ'); },
    closed: () => { paused = false; },
    fail: () => toast('เปิดตู้กาช่าไม่ได้ เช็คเน็ตแล้วลองใหม่นะ'),
  });
}
const paintWardDot = () => $('btnWard').classList.toggle('new', wardNew.size > 0);
function use(p) {
  if (!p) return;
  if (p.kind === 'gacha') { openGacha(); return; }
  if (p.kind === 'shop') openShop(p);
  else if (p.kind === 'potion') openPotion(p.potion);
  else if (p.kind === 'candy') openCandy();
  else if (p.kind === 'showpad') useShowpad(p);
  else if (p.kind === 'mill') startLift(p);
  else if (p.kind === 'climb') climbCondo(p);
  else if (SEAT[p.kind]) {
    if (cat.sit === p) cat.sit = null;
    else {
      const sx = seatX(p, cat.x, seatsTaken(p));
      if (sx == null) { toast('ที่นั่งตรงนี้มีเพื่อนนั่งเต็มแล้ว ไว้มาใหม่นะเหมียว'); return; }
      if (!cat.P.onGround) { cat.pending = p; return; }   // ลอยอยู่ = นั่งตอนลงถึงพื้น
      const no = p.kind === 'cafe' ? cafeBlock(p, sx) : p.kind === 'picnic' && picnicBlock(p, sx);   // หุ่นยนต์กำลังเก็บโต๊ะ / อาหารของคนอื่นยังรออยู่
      if (no) { toast(no); return; }
      // นั่ง = เท้าอยู่ระดับพื้นของที่นั่งเสมอ (เดิมยืนบนเบาะ/เพิ่งลงจอดบนเบาะแล้วนั่ง = ลอยเหนือโซฟา)
      cat.sitLow = p.low ? Math.max(0, cat.y - GY) : 0;   // ที่นั่งอยู่ขอบหลังทางเดิน: ขึ้นมาจากเส้นที่น้องเดินเท่าไร
      cat.y = cat.P.y = p.gy ?? GY; cat.on = null; cat.drop = null; cat.P.vy = 0; cat.P.jumps = 0;
      cat.sit = p; cat.x = sx; cat.target = null; stopEmote(true);
      if (hopSeat(p)) { if (p.kind !== 'swing' && p.kind !== 'bench') cat.dir = sx > p.door ? -1 : 1; cat.sitT = tick; }   // หันเข้าหาโต๊ะ + กระโดดขึ้นเก้าอี้
      if (softSeat(p)) softKick(9);   // นั่งลงบนเบาะนุ่มในปราสาท = ยุบลงแล้วเด้งดึ๋ง
      sfx('sit');
    }
  } else if (p.kind === 'castle') warp(HALL, H_SPAWN, 'ยินดีต้อนรับสู่ปราสาทแมวเหมียว · ชั้น 1 โซนต้อนรับ');
  else if (p.kind === 'dock') {
    const b = boats[p.ferry], m = mateOf(b);
    if (b.st === 'home') openRoute(p);
    else {
      toast(b.name + (b.st === 'ride' ? 'ติดลูกค้าอยู่' : 'กำลังพายกลับมา') + ' รอแป๊บนะเหมียว');
      if (m.st === 'home') ferrySay(m, pick(m, 'pal'));
    }
  }
  else if (p.kind === 'gate') {
    if (p.to === 'garden') warp(GARDEN);
    else if (WD === HALL) warp(TOWN, placeById('castle').door, 'ออกมาหน้าปราสาทแมวเหมียว');
    else warp(TOWN);
  }
  else if (p.kind === 'counter') openMirror();   // เคาน์เตอร์ต้อนรับ = วาปไปที่ต่าง ๆ
  else if (p.kind === 'board') toast('ยินดีต้อนรับสู่ปราสาท! เร็ว ๆ นี้: เจอเพื่อนออนไลน์ · ห้องนั่งเล่นชั้น 2 · ดาดฟ้าชมดาวชั้น 3');
  else if (p.kind === 'mail') toast('ตู้จดหมายแมว · เร็ว ๆ นี้รับของขวัญและข้อความจากเพื่อนได้ที่นี่');
  else if (p.kind === 'members') toast('กระดานสมาชิกปราสาท · เร็ว ๆ นี้จะโชว์รายชื่อเพื่อนที่แวะมา');
  else if (p.kind === 'stairs') {
    if (p.to === 'lounge') warp(LOUNGE, L_SPAWN, 'ยินดีต้อนรับสู่ชั้น 2 · Cozy Lounge');
    else if (p.to === 'roof') warp(ROOF, R_SPAWN, 'ยินดีต้อนรับสู่ชั้น 3 · Starry Rooftop');
  }
  else if (p.kind === 'down') {
    if (WD === ROOF) warp(LOUNGE, L_STAIRS_X, 'ลงมาชั้น 2 · Cozy Lounge');
    else warp(HALL, H_STAIRS_X, 'ลงมาชั้น 1 · โถงต้อนรับ');
  }
  else if (p.kind === 'scope') startScope();
  else if (p.kind === 'wish') { if (wishBurstAt == null && wishToastAt == null) openWish(); }   // ดาวดวงก่อนยังลอยอยู่ = รอให้ถึงฟ้าก่อน
  else if (p.kind === 'photos') toast('กระดานภาพถ่าย · เร็ว ๆ นี้ติดรูปที่ถ่ายกับเพื่อนไว้ตรงนี้ได้');
  else if (p.kind === 'tea') beginAct('tea', p);
  else if (p.kind === 'snack') beginAct('snack', p);
  else if (p.kind === 'lamp') { const on = toggleLamp(tick); sfx(on ? 'lampOn' : 'lampOff'); sendLamp(on); }   // ออนไลน์: ทุกคนเห็น/ได้ยินด้วย
  else if (p.kind === 'photo') startPhoto(p);
  // บ้านของฉัน
  else if (p.kind === 'door') {
    if (p.to === 'nursery') warp(NURSERY, NURSE_SPAWN, 'ห้องเลี้ยงน้องแมวของฉัน');
    else if (p.to === 'home') warp(HOME, HOME_BACK_X, 'กลับมาห้องนอนของฉัน');
    else if (p.to === 'hall') warp(HALL, H_SPAWN, 'ออกมาโถงปราสาท · ชั้น 1');
  }
  else if (p.kind === 'ward') $('btnWard').click();   // ตู้เสื้อผ้า = ห้องแต่งตัวตัวเดียวกับปุ่มไม้แขวน
  else if (p.kind === 'record') { const on = toggleRecord(tick); sfx(on ? 'lampOn' : 'lampOff'); syncMusic(); }
  else if (p.kind === 'soon') toast(p.msg);
  else if (p.kind === 'parcel') claimParcels();   // กล่องพัสดุหน้าประตู (ร้านออนไลน์ · delivery.js)
  else if (p.kind === 'feed') {   // มุมให้อาหาร ห้องเลี้ยงน้อง → หน้าเทอาหาร (ชาม 5 ใบ ใบละตัว · feed.js)
    openFeedNow();
  }
  else if (p.kind === 'bath') {   // อ่างอาบน้ำ ห้องเลี้ยงน้อง → หน้าอาบน้ำเต็มจอ (bath/index.js)
    openBathNow();
  }
  else if (p.kind === 'toys') {   // หีบของเล่น ห้องเลี้ยงน้อง → หน้าเวลาเล่น (play/index.js) · หยิบของเล่น = น้องทุกตัวมาเล่นในห้อง · มินิเกม = เล่นเต็มจอ
    openPlayNow();
  }
  else if (p.kind === 'pick') pickFlower(p);
}

// ── ไอแพดโชว์รูมในเลานจ์ร้านอัปเกรด (ผู้ใช้ 23 ธ.ค. 2026 — town-upgrade.js · showroom/) ──
// กดก้อนเมฆ/ไอแพด = เดินไปนั่งเก้าอี้ตัวที่ว่างใกล้สุดก่อน แล้วหน้าโชว์รูมเปิด (นั่งอยู่แล้ว = เปิดเลย · เก้าอี้เต็ม = ยืนดู)
const SHOP_UP = placeById('home'), SHOWPAD = placeById('showpad'), SHOWSEAT = placeById('showseat');
/** ที่นั่งที่ต้องกระโดดขึ้น-ลง และหันเข้าหาโต๊ะ: โต๊ะอาหาร · เสื่อ/โต๊ะปิกนิก · เก้าอี้เลานจ์ · ชิงช้า/เก้าอี้ไข่ (หันทางเดิม) */
const hopSeat = (p) => !!p?.low || p?.kind === 'cafe' || p?.kind === 'picnic' || p?.kind === 'armchair' || p?.kind === 'swing' || p?.kind === 'seesaw' || p?.kind === 'tunnel';
let padAt = null;   // นั่งลงแล้วเปิดหน้าโชว์รูมตอนนี้ (tick)
// ก้อนเมฆชี้ไอแพด (ผู้ใช้ 23 ธ.ค.): ขึ้นตอนน้องเดินมาถึงเลานจ์ครั้งแรก ครบ 5 วินาทีแล้วหาย เดินกลับมาไม่ขึ้นอีก (นับใหม่เมื่อเข้าเมืองรอบหน้า)
//   ms = เวลาที่ขึ้นไปแล้ว (null = ยังไม่เคยขึ้น · Infinity = ครบแล้ว) · หน้าอื่นเปิดทับ = หยุดนับ · เปิดหน้าโชว์รูมแล้ว = รู้แล้วว่ากดได้ ไม่ต้องขึ้นต่อ
const PAD_CLOUD = { ms: null, last: 0, show: 5000, fade: 350, reach: 230 };
const padCloudOn = () => PAD_CLOUD.ms != null && PAD_CLOUD.ms < PAD_CLOUD.show;
const padCloudAlpha = () => { const { ms, show, fade } = PAD_CLOUD; return padCloudOn() ? Math.min(1, ms / fade, (show - ms) / fade) : 0; };
function stepPadCloud(now) {   // นับเวลาจริง (เครื่องช้าก็ 5 วินาทีเท่ากัน) · สลับแท็บไปแล้วกลับมา = ไม่นับช่วงที่หาย
  const dt = Math.min(250, now - PAD_CLOUD.last); PAD_CLOUD.last = now;
  if (paused || WD !== TOWN || PAD_CLOUD.ms === Infinity) return;
  if (PAD_CLOUD.ms == null) { if (ride || fade || Math.abs(cat.x - SHOWPAD.door) > PAD_CLOUD.reach || cat.y < GY - 150) return; PAD_CLOUD.ms = 0; }
  PAD_CLOUD.ms += dt;
  if (PAD_CLOUD.ms >= PAD_CLOUD.show) PAD_CLOUD.ms = Infinity;
}
function viewShowroom() { PAD_CLOUD.ms = Infinity; openShowroom(); }
function useShowpad(p) {
  if (cat.sit === SHOWSEAT) { viewShowroom(); return; }
  if (cat.y < GY - 3) { if (cat.on) wantDrop = true; cat.pending = p; return; }   // อยู่บนหลังคา = ลงมาก่อน
  const sx = seatX(SHOWSEAT, cat.x, seatsTaken(SHOWSEAT));
  if (sx == null) { viewShowroom(); return; }
  if (Math.abs(cat.x - sx) > 4) { cat.target = sx; cat.pending = p; return; }
  use(SHOWSEAT);
  if (cat.sit === SHOWSEAT) padAt = tick + 24;
}
function stepShowpad() {
  if (padAt == null) return;
  if (WD !== TOWN || cat.sit !== SHOWSEAT) padAt = null;
  else if (tick >= padAt) { padAt = null; if (!paused) viewShowroom(); }
}

// ── ท่าใช้ของในปราสาทชั้น 2 (ผู้ใช้ 8 พ.ย. — castle-acts.js) ──
// จิบชา = ถือถ้วยจริง ยกจิบ หน้าอร่อย · ตู้ขนม = สุ่มขนมเด้งเข้ามือ กัดเคี้ยวน่ารัก · เดิน/กระโดด = เลิกท่าทันที
let act = null;
let U = 0.104 * SC0;   // หน่วยไฟล์ออกแบบน้อง (cat2) → หน่วยโลก
function beginAct(kind, p) {
  if (act) return;
  stopEmote(true);
  cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0;
  cat.x = p.door; cat.still = 400; cat.face = 0;
  act = startAct(kind, kind === 'snack' ? randomSnack() : null);
  if (kind === 'tea') toast('จิบชานมอุ่น ๆ หอมกรุ่น ฟินจังเหมียว~');
  else { toast('ได้' + act.snack.name + '! น่ากินจังเลย'); sfx('pop'); }
}
/** จุดบนตัวน้อง (พิกัดโลก) — ปล่อยหัวใจ/ประกาย/เศษขนม */
const actAt = () => { const y = cat.y - potionBub().h, U = 0.104 * SC0 * seatK(cat); return { top: { x: cat.x, y: y - 600 * U }, head: { x: cat.x, y: y - 390 * U }, mouth: { x: cat.x, y: y - 312 * U }, chest: { x: cat.x, y: y - 230 * U } }; };

// ── ขอพรกับดวงดาว ชั้น 3 (ผู้ใช้ 8 พ.ย.) ──
// แตะพระจันทร์ → หน้าต่างพิมพ์คำอธิษฐาน → ส่ง = ดาวพาคำอธิษฐานลอยขึ้นฟ้า แล้วฝนดาวตก (castle-roof.js) · ข้อความอยู่ในเครื่องนี้เท่านั้น ไม่ส่งไปไหน
const wishOv = $('wishOv'), wishText = $('wishText');
let wishBurstAt = null, wishToastAt = null;   // ดาวถึงฟ้า (เสียง) · ข้อความอวยพร (หลังประกายจางแล้ว ไม่ทับกัน)
function openWish() {
  paused = true;
  toggleEmotes(false); stopEmote(true);
  keys.left = keys.right = false; joyReset();
  wishText.value = '';
  paintWishCount();
  wishOv.classList.remove('hidden');
  sfx('click');
  if (desk) setTimeout(() => wishText.focus(), 60);
}
function closeWish() {
  if (wishOv.classList.contains('hidden')) return;
  wishOv.classList.add('hidden');
  wishText.blur();
  paused = false;
}
function paintWishCount() {
  const n = [...wishText.value].length;
  $('wishCount').textContent = n + '/60';
  $('wishSend').disabled = !wishText.value.trim();
}
function sendWish() {
  const text = wishText.value.trim();
  if (!text) return;
  closeWish();
  const rise = roofWishSend(text, tick);
  wishBurstAt = tick + rise;
  wishToastAt = tick + rise + 50;
  sfx('warp');   // ไม่ขึ้นข้อความตอนส่ง: ดาวพาคำอธิษฐานลอยขึ้นไปให้เห็นเองแล้ว (ข้อความด้านบนจะทับป้ายคำอธิษฐาน)
}
wishText.addEventListener('input', paintWishCount);
wishText.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendWish(); } });
$('wishSend').addEventListener('click', sendWish);
$('wishX').addEventListener('click', closeWish);
wishOv.addEventListener('click', (e) => { if (e.target === wishOv) closeWish(); });

// ── ส่องกล้องดูดาว ชั้น 3 (ผู้ใช้ 8 พ.ย. — castle-scope.js) ──
// ตัดฉากเข้าเลนส์กล้องรูปหัวแมว · ลาก/ลูกศรเลื่อนดู · ซูม (ล้อเมาส์ · ถ่างนิ้ว · ปุ่ม + −) · ปุ่มปิด / Esc = ออก
let scope = null;
const skeys = { left: false, right: false, up: false, down: false };
const scopePts = new Map();   // นิ้วที่แตะอยู่ (ถ่างนิ้วซูม)
function startScope() {
  if (scope) return;
  scope = openScope();
  paused = true;
  toggleEmotes(false); stopEmote(true);
  cat.target = null; cat.pending = null; mark = null;
  keys.left = keys.right = false; joyReset();
  document.body.classList.add('scope');
  $('scopeHint').textContent = desk ? 'ลากเมาส์หรือกดลูกศรเพื่อส่องไปรอบ ๆ · หมุนล้อเมาส์เพื่อซูม' : 'ลากนิ้วเพื่อส่องไปรอบ ๆ · ถ่างนิ้วหรือกด + − เพื่อซูม';
  $('scopeUi').classList.remove('hidden');
  sfx('scope');
}
function endScope() {
  if (!scope || scope.dir < 0) return;
  scope.dir = -1;
  scopePts.clear();
  $('scopeUi').classList.add('hidden');
  sfx('click');
}
$('scopeX').addEventListener('click', endScope);
$('scopeIn').addEventListener('click', () => { if (scope) { scopeZoom(scope, 1.25); sfx('click'); } });
$('scopeOut').addEventListener('click', () => { if (scope) { scopeZoom(scope, 1 / 1.25); sfx('click'); } });
const scopeXY = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * vw, ((e.clientY - r.top) / r.height) * H]; };
window.addEventListener('pointermove', (e) => {
  if (!scope || !scopePts.has(e.pointerId)) return;
  const [x, y] = scopeXY(e), [px, py] = scopePts.get(e.pointerId);
  if (scopePts.size >= 2) {
    const [a, b] = [...scopePts.entries()].filter(([id]) => id !== e.pointerId).map(([, v]) => v).concat([[px, py]]);
    const d0 = Math.hypot(b[0] - a[0], b[1] - a[1]), d1 = Math.hypot(x - a[0], y - a[1]);
    if (d0 > 10) scopeZoom(scope, d1 / d0);
  } else scopeDrag(scope, x - px, y - py);
  scopePts.set(e.pointerId, [x, y]);
});
const scopeUp = (e) => { scopePts.delete(e.pointerId); if (scope && !scopePts.size) scope.drag = null; };
window.addEventListener('pointerup', scopeUp);
window.addEventListener('pointercancel', scopeUp);
cv.addEventListener('wheel', (e) => { if (!scope) return; e.preventDefault(); scopeZoom(scope, e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });

// ── ดอกไม้ที่เก็บจากแปลงในสวน (ผู้ใช้ 31 ต.ค.) — flower.js ──
// สุ่มสี (ไม่ซ้ำดอกที่ถืออยู่) · ถือมือขวาจอ (คนละข้างกับคทาชุด S) · ถือออกไปเดินในเมืองได้
// เก็บไว้แค่ในหน้านี้ (ไม่บันทึก) — ออกจากหน้าเมืองแล้วเข้าใหม่ = มือว่าง · ดอกไม้โปรยกลีบ/ประกายร่วงเบา ๆ ค้างในฉาก
let heldFlower = null, moteT = -99;
function pickFlower(p) {
  heldFlower = randomFlower(heldFlower);
  pickBurst(p.door);
  sfx('pick', !!heldFlower.rare);
  toast('ได้ดอกไม้สี' + heldFlower.name + (heldFlower.rare ? ' หายากมาก!' : ''));
}
/** ของกินในมือ (ถ้วยชา ขนม สายไหม): ตัวจิ๋วถือชิ้นเท่าปกติ ไม่หดตามตัว (ผู้ใช้ 25 ธ.ค.) — ขยายรอบจุดที่มือจับ */
//   สายไหมไม้ใหญ่กว่าหน้าตัวจิ๋ว: เอียงไปข้างแก้ม กัดจากขอบ ไม่บังหน้า
function fullProp(fn, kind) {
  if (!fn || SC >= SC0) return fn;
  const g = SC0 / SC;
  return (c, x, y, ...r) => { c.save(); c.translate(x, y); if (kind === 'floss') c.rotate(0.95 * Math.min(1, 2 * (1 - SC / SC0))); c.scale(g, g); c.translate(-x, -y); fn(c, x, y, ...r); c.restore(); };
}
/** ช่องของที่ถือให้ตัววาดน้อง (drawCat2 idle.held) — ไม่ถืออะไร = ว่าง */
function heldOpt() {
  if (!heldFlower) return null;
  return { held: (c, k) => drawHeldFlower(c, k, heldFlower, tick, flowerEmit) };
}
/** หัวดอกอยู่ตรงไหนบนผ้าใบ (พิกเซล) → พิกัดโลก แล้วปล่อยกลีบ/ประกายทุก ~10 เฟรม (ไม่ถี่ ไม่รก) */
function flowerEmit(pt) {
  if (tick - moteT < 10 || paused) return;
  moteT = tick;
  spawnMote(pt.x / k + camX, pt.y / k - camY, heldFlower, tick);
}

// ── วาประหว่างเมือง ↔ สวนดอกไม้ ─────────────────────────────────
// ม่านแสงชมพูกลีบดอกหมุน (drawWarp) แทนม่านขาวของร้าน · ไปสวน = ยืนข้างซุ้มในสวน · กลับ = ยืนใต้ซุ้มในเมือง
let warping = false;
/** วาปไปโลก to · x = จุดยืนปลายทาง (ไม่ส่ง = สวน: ข้างซุ้ม · เมือง: ใต้ซุ้มสวน) · msg = ข้อความต้อนรับ */
function warp(to, x = null, msg = null) {
  if (fadeDir || (WD === to && x == null)) return;
  preloadSong(WORLD_SONG(to) || (to === HOME ? 'bedroom' : to === NURSERY ? 'nursery' : ''));
  closeMirror(true);
  paused = true;
  warping = true;
  toggleEmotes(false);
  stopEmote(true);
  cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0; act = null;
  keys.left = keys.right = false;
  joyReset();
  sfx('warp');
  fadeDir = 1;
  document.body.classList.add('warp-out');   // ปุ่มประจำห้อง (สมุด/ตะกร้า/กระเป๋า) จางออกพร้อมม่าน
  fadeThen = () => {
    document.body.classList.remove('warp-out');   // ม่านปิดเต็มแล้ว — ห้องใหม่มีปุ่มของตัวเองก็จางเข้าตอนม่านเปิด
    if (WD === NURSERY && to !== NURSERY && kits) stopToy(kits);   // ออกจากห้องเลี้ยง = เก็บของเล่นเข้าหีบ (น้องที่เล่นแล้วได้นับ)
    if (WD !== to) {
      if (goingBack) goingBack = false;
      else backStack.push({ wd: WD, x: cat.x });
    }
    WD = to;
    if (to !== TOWN && trialOn()) endTrial().then(paintHud);   // เงินทดลองใช้ได้บนถนนในเมืองเท่านั้น
    document.body.dataset.w = to.id;
    if (uiOff && to !== NURSERY && to !== HOME) setUiOff(false);   // ออกจากห้องน้องเหมียว/ห้องนอน = ปุ่มบนจอกลับมาครบ
    paintBack();
    flashMode();
    if (to === HALL || to === LOUNGE || to === ROOF) myAura = performance.now();   // เข้าปราสาท/ขึ้นลงชั้น = ออร่า (คนอื่นเห็นจากเหตุการณ์ของห้อง)
    stopRest();
    leaveRooms(to.id);   // ชั้นที่ออกมา: คืนหน่วยความจำภาพที่ลงแสงไว้
    if (to !== ROOF) leaveRoof();
    if (to !== TOWN) { restTownSun(); restDream(); }
    if (to === HALL || to === LOUNGE || to === ROOF) { dropRim(); dropSky(); }   // ในปราสาทไม่ใช้ผืนฟ้าเมือง/ผืนแสงขอบ
    const P = cat.P;
    cat.x = x ?? (to === GARDEN ? G_SPAWN : placeById('gardenGate').door);
    cat.y = P.y = to.ground(cat.x); cat.on = null; cat.drop = null; cat.dir = 1;
    P.onGround = true; P.vy = 0; P.jumps = 0;
    cat.A = createRunAnim();   // ประกายชุดของฉากเดิมไม่ตามข้ามโลก
    camX = Math.max(0, Math.min(WD.w - vw, cat.x - vw * 0.4));
    camY = camRest();
    to.warm?.();   // ม่านปิดจอเต็มอยู่ — สร้างภาพช่วงที่จะเห็นตอนนี้ ไม่ให้สะดุดตอนม่านเปิด
    rushLight();
    settle = 45; calm = 0;   // ม่านเปิด + เดินได้ ใน settled()
    fadeDir = -1;
    toast(msg ?? (to === GARDEN ? 'ยินดีต้อนรับสู่สวนดอกไม้ในฝัน' : 'กลับมาที่เมืองแมวเหมียว'));
    gardenSong?.stop();   // เข้าสวนทุกครั้งเริ่มเพลงฝันจากอินโทร
    syncMusic();
  };
}

// ── กังหันลม: เปิดประตู → ออร่าพาขึ้น/ลงระเบียง (mill-lift.js · ผู้ใช้ 24 ธ.ค. 2026) ──
const DECK = SURFACES.find((s) => s.id === 'mill:deck');
/** ยืน/ลอยอยู่เหนือพื้นระเบียงกังหัน (ตัวเราหรือเพื่อน) — ราวหน้าต้องวาดทับตัว */
const onDeck = (q) => WD === TOWN && q.deck && !q.sit && q.y + (q.oy || 0) <= MILL_DECK + 1 && Math.abs(q.x + (q.ox || 0) - MILL.x) < MILL.half * MILL.k + 14;
let lift = null;
let topHint = false;   // ป้าย "ลงข้างล่าง" เด้งครั้งเดียวตอนเพิ่งขึ้นมาถึง — ขยับตัวแล้วไม่ขึ้นอีก (ผู้ใช้ 24 ธ.ค.) · กด E / แตะประตู / ↓ ยังลงได้ตามเดิม
const DECK_VIEW = 190;   // บนระเบียง = ยกกล้องให้เห็นใบพัดกับหลังคา (ผู้ใช้ 24 ธ.ค.) · บนพื้นใช้มุมเดิม
/** กล้องแนวตั้งที่ควรเป็น: ปกติยกเฉพาะตอนน้องอยู่สูงจนหัวจะพ้นจอ · บนระเบียง/ระหว่างออร่าพาขึ้นลง = ไล่ตามความสูงของดวงแสง */
function camLift() {
  const rest = camRest();
  if (lift && lift.t < LIFT.end) return rest + (DECK_VIEW - rest) * Math.max(0, Math.min(1, (GY - liftY(lift)) / (GY - MILL_DECK)));
  return Math.max(onDeck(cat) ? DECK_VIEW : rest, 140 - cat.y);
}
/** ระดับพักของกล้อง: ในเมืองยกฝั่งบกขึ้นให้เห็นแม่น้ำกว้างขึ้น (LAND_UP ใน plan/pieces.js) · ฉากอื่นคงเดิม */
function camRest() { return WD === TOWN ? H - RIVER_B : 0; }
const liftFor = (up, t = 0) => (up ? newLift(MILL.x, groundY(MILL.x), MILL.x, MILL_DECK, true, t) : newLift(MILL.x, MILL_DECK, MILL.x, groundY(MILL.x), false, t));
/** ประตูฝั่งที่ออกเปิดก่อน · ฝั่งที่ไปถึงเปิดรับตอนดวงแสงบินมาถึง */
function liftDoors(L, t0) {
  const at = (n, which) => { if (t0 <= n && L.t > n) openMillDoor(which, 900); };
  at(0, L.up ? 'low' : 'top'); at(LIFT.land - 34, L.up ? 'top' : 'low');
}
function startLift(p) {
  if (lift && lift.t < LIFT.end) return;
  if (Math.abs(cat.x - p.door) > 3) { cat.target = p.door; cat.pending = p; return; }   // เดินไปหน้าประตูก่อน
  lift = liftFor(!onDeck(cat));
  topHint = lift.up;
  paused = true;
  toggleEmotes(false); stopEmote(true);
  cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0;
  keys.left = keys.right = false;
  joyReset();
  markSeen(p);
  sfx('millDoor');
}
function stepLift(dt) {
  if (!lift) return;
  const t0 = lift.t, hit = (n) => t0 < n && lift.t >= n;
  if (lift.hold && lift.t >= lift.hold) return;   // หน้าทดสอบค้างจังหวะไว้ดูภาพ (__lift)
  lift.t += dt;
  liftDoors(lift, t0);
  if (hit(14)) sfx('millAura');
  if (hit(LIFT.move)) {   // แสงบังอยู่ = ย้ายตัวไปอีกชั้น
    const P = cat.P;
    cat.on = lift.up ? DECK : null; cat.deck = lift.up; cat.drop = null;
    cat.x = lift.x1; cat.y = P.y = lift.y1; cat.dir = 1;
    P.onGround = true; P.vy = 0; P.jumps = 0;
    cat.A = createRunAnim();
  }
  if (hit(LIFT.land)) sfx('millArrive');
  if (hit(LIFT.end)) paused = !!document.querySelector('.ov:not(.hidden)');   // เปิดหน้าต่างอะไรค้างไว้ระหว่างบิน = ยังหยุดอยู่
  if (lift.t >= LIFT.done) lift = null;
}

// ── จุดถ่ายรูป (ซุ้มหัวใจในสวน) ───────────────────────────────────
// ผู้ใช้ 31 ต.ค.: ซ่อนปุ่มเกม → แถบถ่ายรูป (เลือกท่า · ตั้งเวลา ทันที/3/10 วิ · ปุ่มกล้อง) → นับถอยหลัง (ถ้าตั้ง)
//   → น้องเข้าท่าที่เลือก แฟลชตอนท่าเต็มที่ → กรอบรูปค้างให้แคปหน้าจอ · แตะ/กดปุ่ม = กลับมาเลือกใหม่ · ปุ่มปิด / Esc = ออก
const photoBar = $('photoBar');
let photoSec = 3;   // ตั้งเวลาที่เลือกไว้ล่าสุด (วินาที · 0 = ถ่ายทันที)
function startPhoto(p) {
  if (photo) return;
  photo = { p, phase: 'pose', t: 0, pose: emoteId(), wait: 0 };
  paused = true;
  toggleEmotes(false);
  cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0;
  keys.left = keys.right = false;
  joyReset();
  cat.x = p.door; cat.dir = 1;
  cat.still = 400;   // หันหน้าตรงมองกล้อง
  document.body.classList.add('photo');
  paintPhotoBar();
  photoBar.classList.remove('hidden', 'busy');
}
/** ชิปท่าทาง (ท่าเดียวกับแผงท่าทาง + "ยืนเฉย") · ตั้งเวลา */
function paintPhotoBar() {
  const box = $('phPoses');
  box.replaceChildren();
  for (const e of [{ id: '', name: 'ยืนเฉย', icon: '🐱' }, ...emoteList(townSkin().outfit)]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ph-pose' + ((photo.pose || '') === e.id ? ' on' : '');
    b.dataset.id = e.id;
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', (photo.pose || '') === e.id ? 'true' : 'false');
    const i = document.createElement('i');
    i.textContent = e.icon;
    const n = document.createElement('span');
    n.textContent = e.kind === 'act' ? 'ท่าแอ็ค' : e.name;
    b.append(i, n);
    box.append(b);
  }
  for (const b of photoBar.querySelectorAll('.ph-timer button')) {
    const on = Number(b.dataset.sec) === photoSec;
    b.classList.toggle('on', on);
    b.setAttribute('aria-checked', on ? 'true' : 'false');
  }
}
$('phPoses').addEventListener('click', (e) => {
  const b = e.target.closest('.ph-pose');
  if (!b || !photo || photo.phase !== 'pose') return;
  photo.pose = b.dataset.id || null;
  if (photo.pose) startEmote(photo.pose, townSkin().outfit, tick);   // ทำท่าให้ดูก่อนเลย
  else stopEmote();
  sfx('click');
  for (const x of $('phPoses').querySelectorAll('.ph-pose')) {
    const on = x === b;
    x.classList.toggle('on', on);
    x.setAttribute('aria-selected', on ? 'true' : 'false');
  }
});
for (const b of photoBar.querySelectorAll('.ph-timer button')) {
  b.addEventListener('click', () => { photoSec = Number(b.dataset.sec); sfx('click'); paintPhotoBar(); });
}
$('phCam').addEventListener('click', shutter);
$('photoX').addEventListener('click', endPhoto);
/** กดชัตเตอร์: ซ่อนแถบ → นับถอยหลัง (ถ้าตั้ง) → เข้าท่า → แฟลช */
function shutter() {
  if (!photo || photo.phase !== 'pose') return;
  photoBar.classList.add('busy');
  if (photoSec > 0) { photo.phase = 'count'; photo.t = 0; photo.lastS = 0; }
  else beginShoot();
}
function beginShoot() {
  photo.phase = 'shoot';
  photo.t = 0;
  const id = photo.pose;
  if (!id) { stopEmote(true); photo.wait = 4; return; }
  // ท่าค้างที่ทำอยู่แล้ว = ถ่ายได้เลย · ท่าขยับ = เริ่มใหม่ แฟลชตอนท่าเต็มที่
  if (emoteHolds(id) && emoteId() === id) photo.wait = 4;
  else { startEmote(id, townSkin().outfit, tick); photo.wait = emotePeak(id); }
}
function stepPhoto(dt) {
  photo.t += dt;
  if (photo.phase === 'count') {
    const s = Math.ceil((photoSec * 60 - photo.t) / 60);
    if (s !== photo.lastS && s > 0) { photo.lastS = s; sfx('tick'); }   // ติ๊ดทุกวินาทีที่นับ
    if (photo.t >= photoSec * 60) beginShoot();
  } else if (photo.phase === 'shoot' && photo.t >= photo.wait) {
    photo.phase = 'shot';
    photo.t = 0;
    sfx('shutter');
  }
}
/** หลังถ่าย: กลับมาหน้าเลือกท่า (ถ่ายใหม่ได้) */
function photoAgain() {
  photo.phase = 'pose';
  photo.t = 0;
  photoBar.classList.remove('busy');
  paintPhotoBar();
}
function endPhoto() {
  if (!photo) return;
  photo = null;
  paused = false;
  stopEmote();
  photoBar.classList.add('hidden');
  document.body.classList.remove('photo');
}
/** นับถอยหลัง · แฟลช · กรอบรูป · บอกวิธีถ่ายใหม่ (พิกัดจอ) */
function drawPhoto() {
  if (!photo) return;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  const t = photo.t;
  if (photo.phase === 'count') {
    const left = photoSec * 60 - t, n = Math.max(1, Math.ceil(left / 60)), u = 1 - ((left / 60) % 1 || 1);
    ctx.save();
    ctx.globalAlpha = 1 - u * 0.6;
    ctx.font = `700 ${Math.round(64 + (1 - u) * 18)}px Mali, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.strokeText(String(n), vw / 2, 70);
    ctx.fillStyle = '#FF7FAE';
    ctx.fillText(String(n), vw / 2, 70);
    ctx.restore();
    return;
  }
  if (photo.phase !== 'shot') return;
  drawPhotoFrameOverlay(ctx, vw, Math.min(1, t / 12));
  if (t < 24) { ctx.fillStyle = `rgba(255,255,255,${1 - t / 24})`; ctx.fillRect(0, 0, vw, H); }
  if (t > 90) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (t - 90) / 30) * (0.75 + 0.25 * Math.sin(tick * 0.08));
    ctx.font = '700 12px Mali, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(90,40,120,.55)';
    const msg = desk ? 'กดปุ่มใดก็ได้ เพื่อถ่ายใหม่' : 'แตะจอ เพื่อถ่ายใหม่';
    const w = ctx.measureText(msg).width + 24;
    ctx.beginPath(); ctx.roundRect(vw / 2 - w / 2, 26, w, 24, 12); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(msg, vw / 2, 38.5);
    ctx.restore();
  }
}

// ── ป้ายบอกเหนือหัว (วงรีขาว "นั่งพัก · กด E") ───────────────────────
// ผู้ใช้ 31 ต.ค.: นั่ง/ใช้อยู่แล้วไม่ขึ้น ("ลุกขึ้น" ดูที่ปุ่มชมพูพอ)
//   มือถือ: ขึ้นแค่ครั้งแรกที่เดินผ่านแต่ละที่ (จำในเครื่อง) — ต่อจากนั้นมีแค่ปุ่มชมพู · คอมขึ้นทุกครั้ง (บอกปุ่ม E)
const SEEN_KEY = 'meowTown.seenPrompts';
let seenPrompts = new Set();
try { seenPrompts = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch { /* โหมดส่วนตัว */ }
let lastNear = null;
function markSeen(p) {
  if (seenPrompts.has(p.id)) return;
  seenPrompts.add(p.id);
  try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seenPrompts])); } catch { /* เก็บไม่ได้ก็แค่ขึ้นซ้ำ */ }
}
function bubbleFor(p) {
  if (!p || paused || cat.moving || cat.sit === p) return false;
  if (p.id === 'millTop' && !topHint) return false;
  if (p.kind === 'candy' && !stallQuiet()) return false;   // น้องหุ่นสายไหมกำลังพูด/ทำของให้ = ไม่มีป้ายบังตัว
  if (p.kind === 'dock') return boats[p.ferry].st !== 'home';   // เรือไม่อยู่ = บอกสถานะทุกครั้ง (มือถือด้วย) · เรือจอดอยู่ = ออร่าที่เบาะบอกแทนป้าย (boat-call.js · ผู้ใช้ 2 ม.ค. 2027)
  if (p.kind === 'showpad' && (!desk || padCloudOn())) return false;   // ไอแพดโชว์รูม: ก้อนเมฆเป็นป้าย · เมฆหายแล้วคอมขึ้นป้ายบอกปุ่ม E ตามปกติ (มือถือมีปุ่มชมพู)
  if (document.body.classList.contains('ui-off')) return false;   // ปุ่มตาซ่อน UI (ห้องน้องเหมียว) = ไม่มีป้ายเหนือหัวด้วย
  if (p.kind === 'wish' && (wishBurstAt != null || wishToastAt != null)) return false;   // ระหว่างดาวลอย: ไม่มีป้ายทับพระจันทร์
  return desk || !seenPrompts.has(p.id);
}

// ── เสียงชิงช้าตามจังหวะแกว่ง: ลมวูบตอนผ่านจุดต่ำสุด · เอี๊ยดเบา ๆ ตอนสุดทาง ──
let swPrev = 0, swPeak = 0, swUp = false;
function swingSound() {
  if (WD !== TOWN || cat.sit?.kind !== 'swing') { swPrev = 0; swPeak = 0; return; }
  const a = seatSwing(cat.sit, cat.x).a, m = Math.abs(a);
  if (swPrev && Math.sign(a) !== Math.sign(swPrev) && swPeak > 0.02) { sfx('swing', Math.min(1, swPeak / 0.16)); swPeak = 0; }
  if (m > Math.abs(swPrev)) swUp = true;
  else if (swUp) { swUp = false; if (m > 0.045) sfx('squeak', Math.min(1, m / 0.16)); }
  swPeak = Math.max(swPeak, m);
  swPrev = a;
}

// ── เสียงน้ำพุ: ดังขึ้นตอนเดินเข้าใกล้ลานน้ำพุ เบาลงตอนเดินห่าง (ในร้าน/ในสวน = เงียบ) ──
function fountainSound() {
  if (!sfxKit) return;
  // หน้าเต็มจอบังห้องอยู่ (ห้องหยุดเดินด้วย ระดับฝักบัวจึงค้างค่าเดิม) = ไม่มีเสียงน้ำจากข้างหลัง
  const covered = feedCovers() || bathCovers() || playCovers();
  const d = covered ? 1e9 : WD === TOWN && scene === 'town' ? (FOUNTAIN_X == null ? 1e9 : Math.abs((ride ? ride.b.x : cat.x) - FOUNTAIN_X))
    : WD === HALL && !scope ? Math.abs(cat.x - H_FOUNT_X) : 1e9;   // น้ำพุโถงปราสาทชั้น 1 (ผู้ใช้ 8 พ.ย.)
  sfxKit.play('fountain', Math.max(0, 1 - d / 560) ** 1.6);
  // ฝักบัวห้องเลี้ยง: ดังตามที่เปิดอยู่ × ระยะจากอ่าง (ไกลสุดยังได้ยินเบา ๆ)
  const T = NURSE_SPOTS.tub;
  sfxKit.play('shower', WD === NURSERY && T && !covered ? showerLevel() * (0.25 + 0.75 * Math.max(0, 1 - Math.abs(cat.x - T.x) / 700)) : 0);
}

// ── ยืนบนของ ──────────────────────────────────────────────────
const STEP = 10;   // ก้าวขึ้น/ลงต่างระดับไม่เกินเท่านี้ = เดินต่อ (ไม่ร่วง)
/** ผิวที่สูงที่สุดตรง x ที่อยู่ไม่เหนือเท้า (y) เกิน tol — ถนน/พื้นสะพานรองรับเสมอ */
function floorAt(x, y, tol) {
  return floorIn(WD, x, y, tol, cat.drop, cat.deck);
}
/**
 * เสียงเท้าตามพื้นที่ยืนอยู่ (ผู้ใช้ 8 พ.ย.): กระเบื้อง (โถงชั้น 1) · ไม้ (ชั้น 2 · สะพาน · ท่าเรือ · โต๊ะ/ตู้) · พรม (พรมใหญ่ชั้น 2)
 *   หิน (ดาดฟ้าชั้น 3 · ของหิน) · หญ้า (สวนดอกไม้) · นุ่ม (ม้านั่ง โซฟา เบาะ ชั้นคอนโด) · '' = เสียงเดิม (ถนนในเมือง)
 */
const PIERS = PLACES.filter((p) => p.kind === 'pier');
function stepKind() {
  const id = cat.on?.id || '';
  if (id) {
    if (/stairs/.test(id)) return 'rug';   // บันไดปูพรม
    if (/seat|back|cush|sofa|vb:|gazebo|condo|bench|swing|tulip|mush/.test(id)) return 'soft';
    if (/lTea|lSnack|sala|pier|crate|cart|box|cond:/.test(id)) return 'wood';
    return WD === TOWN || WD === GARDEN ? '' : 'stone';
  }
  if (WD === GARDEN) return 'grass';
  if (WD === HALL) return 'tile';
  if (WD === LOUNGE) return cat.x > 1192 && cat.x < 2030 ? 'rug' : 'wood';
  if (WD === ROOF) return 'stone';
  if (IN_HOME()) return homeRug(WD.id, cat.x) ? 'rug' : 'wood';
  if (cat.x > BRIDGE.x0 && cat.x < BRIDGE.x1) return 'wood';
  if (Math.abs(cat.x - ROSE.x) < ROSE.half) return 'tile';   // แท่นหินศาลากุหลาบ
  if (PIERS.some((p) => cat.x > p.x - 40 && cat.x < p.x + p.w + 40)) return 'wood';
  if (cat.x >= REALM.gate) return 'tile';   // ถนนหลวงปูกระเบื้องในดินแดนปราสาท
  if (cat.x > LAWN[0] && cat.x < LAWN[1]) return 'grass';   // สนามหญ้าลานปิกนิก
  if (cat.x > LAND[0] && cat.x < LAND[1]) return 'soft';    // พื้นนุ่มลานเครื่องเล่น
  if (Math.abs(cat.x - FOUNTAIN_X) < 288) return 'tile';
  return '';
}
let climbHint = false;
let wadeT = 0;   // นับเฟรมก้าวตอนเดินลุยน้ำในน้ำพุ
let stepT = 0, stepAlt = false;   // เสียงก้าวเท้าบนพื้น (ผู้ใช้ 1 พ.ย.) — นับเฟรม · เท้าซ้าย/ขวา

// ── น้องแมวพายเรือคุยได้ (ผู้ใช้ 1 พ.ย. · 24 ธ.ค. 2026 สี่ตัวสี่นิสัย — บทพูดอยู่ ferries.js) ──
// เดินเข้าท่าฝั่งไหน คนพายฝั่งนั้นทัก (ไม่อยู่ = อีกลำที่ว่างทักแทน) · ออกเรือ · ใกล้ถึง · ถึงที่ · กลับมาจอด — ข้อความสั้นพอสองบรรทัด
let ferryNear = null;   // ลำที่ยืนใกล้อยู่ (ทักครั้งเดียวต่อการเดินเข้ามา)
function ferrySay(b, text, life = 230) { if (ferryTalkOn) b.talk = { text, t0: tick, life }; }
const onStreet = () => WD === TOWN && scene === 'town';
/** เรือลำอื่นอยู่ใกล้พอให้ได้ยิน/เห็นคำพูด */
const boatNear = (b) => onStreet() && Math.abs(b.x - (ride ? ride.b.x : cat.x)) < 520;
const seatXOf = (b) => boatSeat(b).x;
/** เรือที่จอดว่าง = ออร่าที่เบาะผู้โดยสาร · มีเพื่อนนั่ง = วาดเพื่อน */
const boatSeatArt = (b) => (b.st !== 'home' ? friendSeat(b) : photo ? null : (c) => seatGlow(c, b, tick, Math.abs(b.x - cat.x) < 420));
/** ทักตอนเดินเข้าใกล้เรือ + หมดเวลาฟองคำพูด (เรียกทุกเฟรมจาก update) */
function ferryGreet() {
  for (const b of boats) if (b.talk && tick - b.talk.t0 > b.talk.life) b.talk = null;
  const pier = onStreet() && !ride && PIERS.find((p) => Math.abs(cat.x - p.door) < 330);
  const near = pier && !photo && !fade && !fadeDir ? boats.filter((o) => o.pier === pier.id && o.st === 'home' && Math.abs(seatXOf(o) - camX - vw / 2) < vw * (desk ? 0.44 : 0.3)) : [];   // เบาะอยู่ในจอ (มือถือ: ไม่อยู่ใต้จอย/ปุ่มกระโดด)
  stepBoatHint(near.sort((a, b) => Math.abs(a.x - cat.x) - Math.abs(b.x - cat.x))[0] || null, performance.now());
  if (!pier) { ferryNear = null; return; }
  if (boatHintOn()) return;   // กรอบ "แตะเพื่อนั่งเรือ" ขึ้นอยู่ = คนพายรอทักทีหลัง ไม่ทับกัน
  if (ferryNear?.pier === pier.id && Math.abs(cat.x - pier.door) < 34) return;   // อยู่กลางท่า = ยังนับเป็นฝั่งเดิม
  const b = boats.find((o) => o.pier === pier.id && o.side === (cat.x < pier.door ? -1 : 1));
  if (b === ferryNear) return;
  ferryNear = b;
  const m = mateOf(b);
  if (m.talk) m.talk.life = Math.min(m.talk.life, tick - m.talk.t0 + 20);   // เดินไปหาอีกลำ = ลำเดิมหยุดพูด
  if (b.st === 'home') ferrySay(b, pick(b, 'greet'));
  else if (m.st === 'home') ferrySay(m, pick(m, 'pal'));
}
/** เรือลำที่เราไม่ได้นั่ง: เสียงพายตามระยะ · กลับมาจอด = บอกคนที่รออยู่ */
const BOAT_EV = {
  paddle(b) { if (onStreet()) sfx('paddle', 1 - Math.abs(b.x - (ride ? ride.b.x : cat.x)) / 700); },
  home(b) { if (boatNear(b)) { sfx('bell'); ferrySay(b, pick(b, 'home')); } },
};
/** ตัดเป็นสองบรรทัดที่ช่องว่าง (ความยาวใกล้กันที่สุด — ไม่ให้คำเดียวตกบรรทัด) ถ้าบรรทัดเดียวกว้างเกิน max */
function wrapTwo(c, text, max) {
  if (c.measureText(text).width <= max) return [text];
  let best = null;
  text.split(' ').forEach((_, i, w) => {
    if (i === 0) return;
    const a = w.slice(0, i).join(' '), b = w.slice(i).join(' ');
    const m = Math.max(c.measureText(a).width, c.measureText(b).width);
    if (!best || m < best.m) best = { m, l: [a, b] };
  });
  return best ? best.l : [text];
}
/** ฟองวงรีเหนือหัวคนพาย (ผู้ใช้ 1 พ.ย.: วงรีแทนก้อนเมฆ): ขอบม่วงพาสเทล ประกาย+หัวใจจิ๋ว · เด้งเข้า ลอยโยก จางหาย · หยดกลมสองดวงชี้ลงหาหัว */
function drawFerryTalk() {
  if (onStreet()) for (const b of boats) if (b.talk) talkBubble(b, b.talk);
}
function talkBubble(b, ft) {
  const age = tick - ft.t0, left = ft.life - age;
  if (left <= 0) return;
  const h = ferryHead(b, tick);
  if (h.x < camX - 200 || h.x > camX + vw + 200) return;
  const pop = age < 14 ? 0.6 + 0.4 * Math.sin((age / 14) * Math.PI * 0.62) / Math.sin(Math.PI * 0.62) * 1.0 : 1;
  const s = age < 14 ? pop + Math.sin((age / 14) * Math.PI) * 0.08 : 1;
  const a = Math.min(1, left / 20, age / 6);
  const c = ctx;
  c.setTransform(k, 0, 0, k, -camX * k, camY * k);
  c.save();
  c.font = '700 10.5px Mali, sans-serif';   // ผู้ใช้ 24 ธ.ค.: ย่อตัวหนังสือ + กรอบลง (เดิม 13px)
  const lines = wrapTwo(c, ft.text, 138), LH = 15.5;
  const tw = Math.max(...lines.map((l) => c.measureText(l).width));
  const bw = tw * 1.14 + 24, bh = lines.length * LH + (lines.length > 1 ? 22 : 17.5);   // วงรีครอบมุมข้อความได้ (ปลายวงรีแคบ — กว้างกว่าข้อความ 12% + ขอบ)
  // ฟองอยู่ในจอเสมอ (เรือชิดขอบจอตอนส่งถึงที่) · หยดเมฆเล็กยังชี้ไปที่หัวคนพาย
  // มีคนนั่ง = เลื่อนฟองไปทางท้ายเรือ ไม่บังหัว/ป้ายชื่อคนนั่ง · ตัวเรายืนอยู่หลังฟองพอดี = ฟองเลื่อนหลบข้าง ไม่บังหน้าน้อง
  let to = b.by ? -b.dir * 42 : 0;
  const gap = bw / 2 + 34;
  if (!ride && cat.y > GY - 120 && Math.abs(h.x - cat.x) < gap) to = cat.x + (h.x >= cat.x ? gap : -gap) - h.x;
  ft.dx = ft.dx == null ? to : ft.dx + (to - ft.dx) * 0.14;
  const cx = Math.max(camX + bw / 2 + 10, Math.min(camX + vw - bw / 2 - 10, h.x + ft.dx)), cy = h.y - 16 - bh / 2 + Math.sin(tick * 0.06) * 1.5;
  const tx = Math.max(-bw / 2 + 14, Math.min(bw / 2 - 14, h.x - cx));
  c.globalAlpha = a;
  c.translate(cx, cy + bh / 2);
  c.scale(s, s);
  c.translate(0, -bh / 2);
  // ฟองวงรี: เงานุ่ม → ขาว → ขอบม่วงพาสเทล · แสงวาวโค้งมุมบนซ้าย · ประกายกับหัวใจจิ๋วที่ขอบ
  const rx = bw / 2, ry = bh / 2;
  const oval = () => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); };
  c.save(); c.translate(0, 2.4); c.fillStyle = 'rgba(70,40,110,.16)'; oval(); c.fill(); c.restore();
  c.fillStyle = '#FFFFFF'; oval(); c.fill();
  c.strokeStyle = '#E3D2FA'; c.lineWidth = 1.6; oval(); c.stroke();
  c.strokeStyle = 'rgba(214,236,255,.9)'; c.lineWidth = 1.7; c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, 0, rx - 4.6, ry - 3.8, 0, Math.PI * 1.08, Math.PI * 1.32); c.stroke();
  // หยดกลมสองดวงชี้ลงหาหัว (ขอบเดียวกับฟอง)
  for (const [px, py, r] of [[tx * 0.8, ry + 6.5, 3.6], [tx * 0.95, ry + 13, 2.2]]) {
    c.beginPath(); c.arc(px, py, r, 0, Math.PI * 2); c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = '#E3D2FA'; c.lineWidth = 1.2; c.stroke();
  }
  // ประกายสี่แฉกทอง (มุมขวาบน กะพริบ) + หัวใจชมพูจิ๋ว (มุมซ้ายล่าง)
  const tw4 = 0.6 + 0.4 * Math.sin(tick * 0.12);
  const sx = rx * 0.78, sy = -ry * 0.78, sr = 3.9 * tw4;
  c.fillStyle = '#FFD45A';
  c.beginPath(); c.moveTo(sx, sy - sr); c.quadraticCurveTo(sx, sy, sx + sr, sy); c.quadraticCurveTo(sx, sy, sx, sy + sr); c.quadraticCurveTo(sx, sy, sx - sr, sy); c.quadraticCurveTo(sx, sy, sx, sy - sr); c.fill();
  const hx = -rx * 0.8, hy = ry * 0.62, hr = 2.8;
  c.fillStyle = '#FF9CC0';
  c.beginPath(); c.moveTo(hx, hy + hr * 0.9); c.bezierCurveTo(hx - hr * 1.45, hy - hr * 0.1, hx - hr * 0.65, hy - hr * 1.15, hx, hy - hr * 0.38); c.bezierCurveTo(hx + hr * 0.65, hy - hr * 1.15, hx + hr * 1.45, hy - hr * 0.1, hx, hy + hr * 0.9); c.fill();
  c.fillStyle = '#5A3E8A';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((l, i) => c.fillText(l, 0, (i - (lines.length - 1) / 2) * LH + 0.8));
  c.restore();
}
// เดินลอดซุ้มประตูเขตเข้าดินแดนปราสาท (ไปทางขวา) = ทักทาย · เว้น 1 นาทีกันขึ้นถี่ตอนเดินกลับไปมา
let realmX = null, realmT = -1e9;
function realmEnter() {
  const was = realmX;
  realmX = cat.x;
  if (was == null || ride || !(was < REALM.gate && cat.x >= REALM.gate) || tick - realmT < 3600) return;
  realmT = tick;
  toast('ยินดีต้อนรับสู่ดินแดนปราสาทแมวเหมียว');
  sfx('bell');
}
/** อ่างอาบน้ำห้องเลี้ยง (ผิว foam): ฟองใสกระเด็น + เสียงฟองแตกเบา ๆ คู่กับน้ำกระเซ็น */
function tubFoam(s, x, y, power) {
  if (!s?.foam) return;
  foamBurst(x, y, power, tick);
  setTimeout(() => sfx('bubblePop'), 70);
  if (power > 4) setTimeout(() => sfx('bubblePop'), 160);
}
/** น้องเหยียบน้ำในอ่างน้ำพุ/อ่างอาบน้ำ: น้ำแตกรอบเท้า + ผิวน้ำในอ่างของน้ำพุกลางเมืองสั่นตาม */
function wetStep(s, x, y, power) {
  splashAt(x, y - 2.5, power, tick, true, s.pool);
  if (s.id?.startsWith('fnt:')) touchBowl((x - FOUNTAIN_X) / { 'fnt:rim': FOUNT.W, 'fnt:bowl': FOUNT.midR, 'fnt:top': FOUNT.topR }[s.id], Math.min(3.2, 0.8 + power * 0.22));
}
function land(f) {
  const P = cat.P;
  cat.y = f.y;
  cat.drop = null;
  if (f.s?.bounce) {
    // แทรมโพลีน: เด้งขึ้นสูงทันที (กดกระโดดกลางอากาศต่อได้อีกครั้ง)
    P.vy = bubbled() ? BUB.bounce : -f.s.bounce;
    P.jumps = 1;
    P.squash = CAT_ANIM.squash.jump;
    const cap = shroomHit(f.s.id);   // เห็ดกระโดดในลานเครื่องเล่น: หมวกยุบดึ๋ง + โน้ตไต่ขึ้นตามสี
    if (cap >= 0) { sfx('shroom', cap); return; }
    bump(f.s.id);
    sfx('trampoline');
    return;
  }
  if (f.s?.slide) { startSlide(slideFrom(cat.x)); return; }   // กระโดดลงมากลางสไลเดอร์ = ไถลต่อจากตรงนั้น
  const fall = P.vy;
  if (bubbled()) {   // ในฟองยักษ์: ผิวฟองรับแรงแทนตัว (ไม่ยุบ ไม่มีฝุ่น/น้ำกระเซ็น)
    P.squash = P.vy = P.jumps = 0; P.onGround = true; cat.on = f.s;
    sfx('bubbleLand');
    return;
  }
  // ลงพื้นหลังกระโดดสองชั้น = ฝุ่นฟุ้งน่ารัก ๆ (ลงน้ำในน้ำพุมีน้ำกระเด็นแทน) · เสียงลงพื้นเดิม (ผู้ใช้ 31 ต.ค. ไม่เอาเสียงใหม่)
  if (P.jumps >= 2 && !f.s?.water) dustAt(cat.x, f.y, fall, tick);
  if (f.s?.squish) squish(f.s.id, fall);   // เห็ด/ทิวลิปนุ่มในสวน: ยุบแล้วเด้งดึ๋ง
  P.squash = CAT_ANIM.squash.land(P.vy);
  P.vy = 0;
  P.jumps = 0;
  P.onGround = true;
  cat.on = f.s;
  // เสียงลงจอด: เห็ด "บุ๋ง" · ทิวลิป "ปุ๊ง" · น้ำในน้ำพุ "จ๋อม" + น้ำกระเด็น · ที่อื่น "ตุ้บ"
  if (f.s?.soft) { condoBounce(f.s.id, fall); softKick(fall); sfx('mushroom', Math.max(3, fall * 0.7)); }   // คอนโด/เบาะ/โซฟานุ่ม: ยุบแล้วเด้ง "บุ๋ง"
  else if (f.s?.squish) sfx(f.s.id.startsWith('tulip') ? 'tulip' : 'mushroom', fall);
  else if (f.s?.water) { wetStep(f.s, cat.x, f.y, fall); sfx('waterSplash', fall); tubFoam(f.s, cat.x, f.y, fall); }
  else sfx('land');
  if (WD === TOWN && !f.s && fall > 5) touchRiver(cat.x, BANK + 5, Math.min(3, fall * 0.22));   // ลงพื้นแรง ๆ ริมน้ำ = น้ำริมตลิ่งสั่น
  if (f.s && !f.s.lift && !climbHint) {   // บนกังหันมีป้ายประตูบอกทางลงอยู่แล้ว
    climbHint = true;
    toast(desk ? 'กด ↓ เพื่อลงจากที่สูง' : 'ลากจอยลง เพื่อลงจากที่สูง');
  }
}

// ── ล่องเรือ + จุดแวะ (ผู้ใช้ 31 ต.ค. · เรือ 4 ลำ 24 ธ.ค. 2026 — สถานะเรือ/ทางกระโดด/รหัสออนไลน์อยู่ ferries.js) ──
// ยืนหน้าเรือที่จอดอยู่ → หน้าเลือกจุดแวะ (แตะเรียงตามลำดับ · BOAT_STOPS ใน layout.js) → กระโดดลงเรือ (board)
//   → แล่นไปทีละจุด (sail) → ถึงจุดแวะ: ระฆัง + ปุ่ม "ขึ้นฝั่งที่นี่ / ไปต่อ" (dock) · จุดสุดท้าย = ขึ้นฝั่งเลย (land)
//   ส่งเสร็จ เรือพายกลับที่ประจำเอง · กล้องตามเรือ · ระหว่างนั้นไม่รับปุ่มเดิน · off = เพื่อนขึ้นลำนี้ก่อน กระโดดกลับท่า
let routeBoat = null;
let routeFrom = null, routePick = [];
const routeOv = $('routeOv');
/** แตะเรือที่จอดอยู่ (ทุกระยะ ไม่ขึ้นกับตั้งค่าแตะพื้นให้เดิน): ยังไม่ถึง = เดินไปที่ท่าก่อนแล้วเปิดหน้าเลือกจุดแวะเอง */
function goBoat(p) {
  if (nearPlace() === p) { use(p); return; }
  if (cat.on) wantDrop = true;   // อยู่บนที่สูง = ลงมาก่อน
  cat.target = p.door; cat.pending = p;
}
/** p = จุดขึ้นเรือ (dock) ของลำที่จอดอยู่ */
function openRoute(p) {
  if (fadeDir || ride) return;
  routeBoat = boats[p.ferry];
  endBoatHint();
  routeFrom = placeById(p.pier);
  $('routeTitle').textContent = `ล่องเรือกับ${routeBoat.name} · เลือกจุดแวะ`;
  // เปิดใหม่ทุกครั้ง = ยังไม่เลือกจุดไหน (ผู้ใช้ 31 ต.ค. — ไม่เลือกท่าฝั่งตรงข้ามไว้ให้ก่อน) · ปุ่มออกเรือรอจนแตะเลือก
  routePick = [];
  paused = true;
  toggleEmotes(false);
  keys.left = keys.right = false;
  joyReset();
  rmFocus = BOAT_STOPS.find((s) => s.id === p.pier) || null;
  routeOv.classList.remove('hidden');   // เปิดก่อน — วัดความสูงแผนที่ได้
  layoutRouteMap();
  paintRoute();
  const box = $('routeMap');
  box.scrollLeft = mapX(p.pier) * rmScaleS - box.clientWidth / 2;   // เลื่อนให้ท่าที่ยืนอยู่อยู่กลาง
  rmEdges();
  if (!rmRaf) rmRaf = requestAnimationFrame(rmTick);
}
// ── แผนที่เมืองย่อส่วน (ผู้ใช้ 31 ต.ค. — แบบแผนที่สวนสนุก · route-map.js) ──
// ภาพนิ่งวาดครั้งเดียวต่อขนาด · ชั้นสด (เรือโยก เส้นทางเรือวิ่ง) วาดทุกเฟรมตอนเปิดอยู่ · ปุ่มจุดแวะเป็น HTML
// ท่าที่ยืนอยู่ = ป้ายฟ้า "อยู่ที่นี่" (เลือกไม่ได้) · แตะที่อื่น = เพิ่ม/เอาออกจากลำดับ + ช่องข้อมูลบอกว่าที่นั่นคือที่ไหน
let rmFocus = null, rmKey = 0, rmScaleS = 1, rmRaf = 0;
function layoutRouteMap() {
  const box = $('routeMap'), W = mapW();
  const s = Math.min(1.2, box.clientHeight / MAP_H), key = Math.min(4096 / W, s * Math.min(2, window.devicePixelRatio || 1));
  rmScaleS = s;
  box.style.setProperty('--s', s);
  Object.assign($('rmSize').style, { width: W * s + 'px', height: MAP_H * s + 'px' });
  Object.assign($('rmInner').style, { width: W + 'px', height: MAP_H + 'px', transform: `scale(${s})` });
  if (!$('rmInner').querySelector('.rm-stop')) {
    for (const st of BOAT_STOPS) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rm-stop';
      b.dataset.id = st.id;
      b.setAttribute('role', 'option');
      b.style.left = mapX(st.id) + 'px';
      const lab = document.createElement('span');
      lab.className = 'rm-lab';
      lab.textContent = st.name.replace('อัปเกรด', 'อัป\u2060เกรด');   // กันเบราว์เซอร์ตัดบรรทัดกลางคำ
      b.append(lab);
      $('rmInner').append(b);
    }
  }
  if (Math.abs(key - rmKey) < 0.001) return;
  rmKey = key;
  for (const cv of [$('rmArt'), $('rmLive')]) {
    cv.width = Math.ceil(W * key); cv.height = Math.ceil(MAP_H * key);
    cv.style.width = W + 'px'; cv.style.height = MAP_H + 'px';
  }
  const g = $('rmArt').getContext('2d');
  g.setTransform(key, 0, 0, key, 0, 0);
  drawMapArt(g);
}
function rmTick(ts) {
  if (routeOv.classList.contains('hidden') || !routeFrom) { rmRaf = 0; return; }
  const g = $('rmLive').getContext('2d');
  g.setTransform(rmKey, 0, 0, rmKey, 0, 0);
  drawMapLive(g, routeBoat, boats, routePick, ts);
  rmRaf = requestAnimationFrame(rmTick);
}
window.addEventListener('resize', () => { if (!routeOv.classList.contains('hidden')) { layoutRouteMap(); paintRoute(); } });
// คอม (ผู้ใช้ 31 ต.ค. "เลื่อนยาก"): ลูกกลิ้งเมาส์ = เลื่อนซ้าย-ขวา · คลิกค้างลาก · ปุ่มลูกศรขอบแผนที่ · ←/→ บนคีย์บอร์ด
// มือถือปัดนิ้วเหมือนเดิม (ลากด้วยนิ้วไม่ผ่านตัวนี้ — เบราว์เซอร์เลื่อนเอง)
/** ปุ่มลูกศรซ่อนเองเมื่อเลื่อนถึงสุดทาง */
function rmEdges() {
  const box = $('routeMap'), max = box.scrollWidth - box.clientWidth;
  $('rmLeft').classList.toggle('off', box.scrollLeft <= 2);
  $('rmRight').classList.toggle('off', box.scrollLeft >= max - 2);
}
/** เลื่อนแผนที่ไปทางซ้าย (−1) / ขวา (1) ทีละ 60% ของกรอบ */
function rmStep(d) { const box = $('routeMap'); box.scrollBy({ left: d * box.clientWidth * 0.6, behavior: 'smooth' }); }
{
  const box = $('routeMap');
  let drag = null, swallow = false;
  box.addEventListener('scroll', rmEdges, { passive: true });
  box.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;   // แทร็กแพดปัดแนวนอนเองอยู่แล้ว
    e.preventDefault();
    box.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 32 : 1);
  }, { passive: false });
  box.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, s: box.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; box.classList.add('dragging'); }
    if (drag.moved) box.scrollLeft = drag.s - dx;
  });
  window.addEventListener('pointerup', () => {
    if (drag?.moved) swallow = true;   // ลากเสร็จ = ไม่นับเป็นการแตะเลือกจุดแวะ
    drag = null;
    box.classList.remove('dragging');
  });
  box.addEventListener('click', (e) => { if (swallow) { swallow = false; e.stopPropagation(); } }, true);
  $('rmLeft').addEventListener('click', () => rmStep(-1));
  $('rmRight').addEventListener('click', () => rmStep(1));
}
function paintRoute() {
  for (const b of $('rmInner').querySelectorAll('.rm-stop')) {
    const st = BOAT_STOPS.find((q) => q.id === b.dataset.id);
    const here = st.id === routeFrom.id, n = routePick.indexOf(st) + 1;
    b.classList.toggle('here', here);
    b.classList.toggle('on', !!n);
    b.disabled = false;
    b.setAttribute('aria-selected', n ? 'true' : 'false');
    b.setAttribute('aria-label', here ? 'อยู่ที่นี่ ' + st.name : st.name + (n ? ' ลำดับที่ ' + n : ''));
    let pin = b.querySelector('.rm-pin');
    if (n && !pin) { pin = document.createElement('span'); pin.className = 'rm-pin'; pin.append(document.createElement('b')); b.prepend(pin); }
    if (!n && pin) pin.remove();
    if (pin) pin.firstChild.textContent = n;
  }
  const f = rmFocus;
  $('rmIco').textContent = f ? f.icon : '🗺️';
  $('rmName').textContent = f ? (f.id === routeFrom.id ? 'อยู่ที่ ' : '') + f.name : 'แผนที่เมืองแมวเหมียว';
  $('rmDesc').textContent = f ? STOP_INFO[f.id] || '' : 'แตะสถานที่บนแผนที่เพื่อเลือกจุดแวะ';
  const last = routePick[routePick.length - 1];
  $('routeSum').textContent = routePick.length
    ? (routePick.length > 1 ? `แวะ ${routePick.length} จุด · จบที่ ${last.name}` : `ไป ${last.name}`)
    : 'แตะเลือกจุดที่อยากไปก่อนนะ';
  $('routeGo').disabled = !routePick.length;
}
$('routeMap').addEventListener('click', (e) => {
  const b = e.target.closest('.rm-stop');
  if (!b) return;
  const s = BOAT_STOPS.find((q) => q.id === b.dataset.id);
  rmFocus = s;
  if (s.id === routeFrom.id) { paintRoute(); return; }   // ท่าที่ยืนอยู่: ดูข้อมูลได้ เลือกไม่ได้
  const i = routePick.indexOf(s);
  if (i >= 0) routePick.splice(i, 1);   // แตะซ้ำ = เอาออก (ลำดับที่เหลือเลื่อนขึ้น)
  else routePick.push(s);
  sfx('click');
  paintRoute();
});
$('routeClear').addEventListener('click', () => { routePick = []; sfx('click'); paintRoute(); });
$('routeX').addEventListener('click', closeAll);
routeOv.addEventListener('click', (e) => { if (e.target === routeOv) closeAll(); });
$('routeGo').addEventListener('click', () => {
  if (!routePick.length) return;
  if (routeBoat.st !== 'home') { closeAll(); toast(`${routeBoat.name}เพิ่งออกเรือไปกับเพื่อน ลองอีกลำนะเหมียว`); return; }   // เพื่อนขึ้นไประหว่างที่เลือกอยู่
  routeOv.classList.add('hidden');
  startRide(routeBoat, routePick.slice());
});
$('bsOff').addEventListener('click', () => dockChoice(false));
$('bsGo').addEventListener('click', () => dockChoice(true));

/** ออกแล่นไปจุดถัดไป (หันหัวเรือตามทาง) */
function legTo(r, s) {
  const b = r.b;
  r.x0 = b.x;
  b.dir = Math.sign(s.x - b.x) || b.dir;   // จุดแวะสองฝั่ง (ศาลาสะพาน): ขึ้นฝั่งด้านที่แล่นมา
  r.x1 = dockX(b, s, b.dir);
  r.dur = sailDur(r.x0, r.x1);
  r.u = 0;
  r.ph = 'sail';
  cat.dir = b.dir;
}
function startRide(b, route) {
  if (!route.length || fadeDir) return;
  b.st = 'ride'; b.by = ME; b.leg = null;
  ride = { b, route, i: 0, ph: 'board', u: 0, seg: 1, x0: b.x, x1: b.x, dur: 1, pt: 0, path: boardPath(b, cat.x) };
  paused = true;
  toggleEmotes(false);
  stopEmote(true);
  cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0;
  keys.left = keys.right = false;
  joyReset();
  document.body.classList.add('riding');
  sfx('jump');
  toast(route.length > 1 ? `ล่องเรือ แวะ ${route.length} จุด` : 'ล่องเรือไป' + route[0].name);
}
/** ถึงจุดแวะแล้วเลือก: ไปต่อ = จุดถัดไป · ไม่งั้นขึ้นฝั่งตรงนี้ */
function dockChoice(go) {
  const r = ride;
  if (!r || r.ph !== 'dock') return;
  $('boatStop').classList.add('hidden');
  if (go && r.i < r.route.length - 1) { r.i++; legTo(r, r.route[r.i]); sfx('splash'); ferrySay(r.b, pick(r.b, 'next')); }
  else landAt(r);
}
function landAt(r) { r.ph = 'land'; r.u = 0; r.seg = 1; r.path = landPath(r.b, r.route[r.i], r.b.dir); sfx('jump'); }
/** ห้องบอกว่าเพื่อนขึ้นลำนี้ก่อน (กดพร้อมกัน) → กระโดดกลับขึ้นท่า เรือเป็นของเขา · แล่นออกไปไกลแล้ว = ปล่อยไป */
function giveUpBoat() {
  const { b, ph } = ride;
  if (ph === 'off' || ph === 'land' || Math.abs(b.x - b.home) > 160) return;
  ride = { b, ph: 'off', u: 0, seg: 1, path: backOff(b, cat.x, cat.y) };
  b.by = null; b.talk = null; atHome(b);
  for (const q of peers.values()) if (q.net) applyFerry(q.id, q.net.ac, (q.net.aa || 0) + tick - q.netT, q.net.sit);
  toast(`เพื่อนขึ้นเรือ${b.name}ก่อนพอดี ลองอีกลำนะเหมียว`);
}
/** นั่งอยู่ในเรือ (ไม่ใช่ช่วงกระโดดขึ้น/ลง) */
const aboard = () => ride?.ph === 'sail' || ride?.ph === 'dock';
function stepRide(dt) {
  const r = ride, b = r.b, P = cat.P;
  r.u += dt;
  if (!aboard()) {   // กระโดดขึ้น/ลงทีละช่วงตามทาง (ท่า ↔ ไม้ที่ยื่น ↔ เรือ) — ใช้ท่ากระโดดของท่าวิ่ง
    const q = pathAt(r.path, r.u);
    cat.x = q.x; cat.y = q.y; if (q.dir) cat.dir = q.dir;
    P.onGround = false; P.vy = q.vy;
    if (q.seg !== r.seg) { r.seg = q.seg; P.squash = CAT_ANIM.squash.jump; sfx('step', true, true, 'wood'); sfx('jump'); }
    if (!q.done) return;
    if (r.ph === 'board') { sfx('splash'); touchRiver(b.x, H - 2, 7, true); legTo(r, r.route[0]); ferrySay(b, pick(b, 'go')); return; }
    ride = null;
    if (r.ph === 'land') sendHome(b);   // ค้างอยู่ ~2.5 วิให้อ่านคำพูด (ผู้ใช้ 1 พ.ย.) แล้วพายกลับที่ประจำ
    cat.on = null;
    P.onGround = true; P.vy = 0; P.jumps = 0; P.squash = CAT_ANIM.squash.land(6);
    sfx('land');
    paused = false;
    document.body.classList.remove('riding');
    return;
  }
  if (r.ph === 'sail') {
    const k = Math.min(1, r.u / r.dur), s = r.route[r.i];
    b.x = r.x0 + (r.x1 - r.x0) * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
    if ((r.pt += dt) >= 50) { r.pt = 0; sfx('paddle'); }   // พายเป็นจังหวะ
    // ขาเดินทางยาว: กลางทางบอกว่าใกล้ถึงแล้ว (ถ้าคำพูดเดิมจบแล้ว)
    if (r.dur > 240 && r.mid !== r.i && k > 0.58 && !b.talk) { r.mid = r.i; ferrySay(b, pick(b, 'near', s.name)); }
    if (k >= 1) {
      ferrySay(b, arriveLine(b, s.id), 300);
      if (r.i === r.route.length - 1) landAt(r);
      else {
        r.ph = 'dock'; r.u = 0;
        sfx('bell');
        $('bsName').textContent = 'แวะ' + s.name;
        $('bsGo').textContent = 'ไปต่อ · ' + r.route[r.i + 1].name;
        $('boatStop').classList.remove('hidden');
      }
    }
  } else if (r.u > 3600 && online()) { toast('แวะนานแล้ว ขึ้นฝั่งก่อนนะ เพื่อนรอเรืออยู่'); dockChoice(false); }   // เรือใช้ร่วมกันทั้งห้อง: จอดค้างเกิน 1 นาที = ส่งขึ้นฝั่ง
  if (aboard()) {   // นั่งนิ่งในเรือ (ตัวคุมท่าไม่คิดว่ายังลอย/ร่วงอยู่)
    const s = boatSeat(b);
    cat.x = s.x; cat.y = s.y;
    P.onGround = true; P.vy = 0;
  }
}
/** เงาใต้ตัวบนเบาะเรือ b (ช่องผู้โดยสารของ drawBoat · กราบหน้าบังขอบล่างให้เอง) · h = กำลังกระโดดขึ้น/ลง (pathAt): ยิ่งใกล้เบาะยิ่งชัด · ไม่มี h = นั่งอยู่ */
function boatShade(c, b, n, h = null) {
  if (!castOn() || !lightFxOn() || !sceneEnv()) return;
  const s = boatSeat(b), near = h ? Math.max(0, Math.min(1, (h.sea - 0.36) / 0.34)) * Math.max(0, 1 - (s.y - h.y) / 120) ** 1.3 : 1;
  if (near > 0) seatPool(c, (h ? h.x : s.x) - b.x, BOAT_SEAT.y - 11, 60 * SC * n, near);
}
/** วาดคนนั่งในเรือ b (พิกัดเรือ: กลางลำที่ระดับน้ำ) — แสงขอบ + เงาในตัว ไม่มีเงาทอด อยู่บนน้ำ (ผู้ใช้ 16 พ.ย. "นั่งเรือแล้วแสงเงาหาย") */
function seatInBoat(c, b, body, z, n = 1, skin = townSkin()) {   // n = ขนาดตัวคนนั่ง (seatK)
  boatShade(c, b, n);
  c.save();
  if (b.dir < 0) c.scale(-1, 1);
  const E = lightFxOn() ? sceneEnv() : null, s = boatSeat(b);
  if (E) (realSun(E) ? sunRider : drawWithRim)(c, { x0: Math.min(-80, BOAT_SEAT.x - 90 * n), x1: Math.max(134, BOAT_SEAT.x + 80 * n), y0: Math.min(-142, -122 * n), y1: 8 }, body, { tall: 75 * n, sit: [skin, BOAT_SEAT.x, BOAT_SEAT.y, SC * 0.88 * n], x: s.x, y: s.y - 28 * n, lx: BOAT_SEAT.x, ly: BOAT_SEAT.y - 32 * n, neck: BOAT_SEAT.y - 34 * n }, { camX, camY, vw, H, ...E });
  else body(c);
  if (z?.a || z?.pop) drawBub(c, z, BOAT_SEAT.x, BOAT_SEAT.y - 37 * n, 0.9 * n, { b: 37 * n + 2, l: Math.max(30 * n, 32) });   // ฟองยักษ์ติดมาบนเรือด้วย
  c.restore();
}
const drawPassenger = (c) => seatInBoat(c, ride.b, (g) => drawCat2(g, BOAT_SEAT.x, BOAT_SEAT.y, SC * 0.88 * seatK(cat), townSkin(), tick, { k: 1, shape: { sit: 1, turn: 0, noHang: 1 }, ...heldOpt() }), potionBub(), seatK(cat));
/** เพื่อนที่นั่งเรือลำ b (ออนไลน์) */
const friendSeat = (b) => {
  const q = peers.get(b.by), h = friendHop(b);
  if (h) return q && ((c) => boatShade(c, b, seatK(q), h));   // ตัวเขาวาดใน drawFriendRiders
  return q && ((c) => seatInBoat(c, b, (g) => drawCat2(g, BOAT_SEAT.x, BOAT_SEAT.y, SC * 0.88 * seatK(q), peerSkin(q), tick + q.tOff, { k: 1, shape: { sit: 1, turn: 0, noHang: 1 } }), q.pot?.bub, seatK(q), peerSkin(q)));
};
/** แสงของฉากช่วงกระโดดขึ้น/ลงเรือ (h = pathAt): เงาทอดบนฝั่งจางลงเมื่อพ้นฝั่ง (ในเรือ = boatShade) · บนน้ำ/ในเรือไม่มีภาพสะท้อนแบบพื้นหิน */
const hopEnv = (E, h) => (h.sea > 0 ? { ...E, soft: (E.soft || 1) * Math.max(0.001, 1 - 1.2 * h.sea), shine: (x) => (E.shine?.(x) || 0) * Math.max(0, 1 - h.sea * 3) } : E);
/** ตัวเพื่อนตอนกระโดดขึ้น/ลงเรือ: แสง + เงาทอดชุดเดียวกับตอนเดินบนถนน (drawPeer) */
function hopPeer(c, q, P, h) {
  const skin = peerSkin(q), D = (h.dir || q.dir) < 0 ? -1 : 1, E = lightFxOn() ? sceneEnv() : null, { x, y } = h;
  if (!E) return peerBody(c, q, skin, P, x, y, D);
  const B = Math.max(SC, SC0), hug = () => catBox(skin, 'run', x, y, D, SC, q.A, Math.abs(q.pot?.bub?.tilt || 0) * 70 * SC);
  let head;
  (realSun(E) ? drawSunCat : drawWithRim)(c, { x0: x - 95 * B, x1: x + 95 * B, y0: y - 140 * B, y1: y + 16 * B }, (g) => { head = peerBody(g, q, skin, P, x, y, D); },
    { hug, tall: 60 * SC, x, y: y - 30 * SC, neck: y - 25 * SC, floor: h.floor, feet: y }, { camX, camY, vw, H, ...hopEnv(E, h) });
  return head;
}
/** เพื่อนที่กำลังกระโดดขึ้น/ลงเรือ + ป้ายชื่อ/ฟองแชตของเพื่อนในเรือ (วาดหลังเรือทุกลำ) */
function drawFriendRiders(c) {
  for (const b of boats) {
    const q = b.by && b.by !== ME ? peers.get(b.by) : null;
    if (!q || b.x < camX - 260 || b.x > camX + vw + 260) continue;
    const h = friendHop(b), s = boatSeat(b);
    let x = s.x, head = s.y - (q.pot?.bub?.a ? 106 : 88) * seatK(q);
    if (h) {
      const P = q.P;
      x = h.x; q.air = !h.done; q.sit = q.on = null; P.onGround = h.done; P.vy = h.vy; P.jumps = h.done ? 0 : 1;
      head = sized(seatK(q), () => hopPeer(c, q, P, h));
      if (bubOn(q.pot?.bub)) wrapBub(c, q, q.pot.bub, h.x, h.y, seatK(q));
    }
    nameTag(c, x, head, q.name, q.m);
    const say = bubbleOf(q.id);
    if (say) drawBubble(c, x, head - 13, say);
  }
}
// คนพายเรือ (boat-art.js): แสงขอบแบบเดียวกัน — ทั้งเรือที่จอดรอและเรือที่เรานั่ง
setBoatLit((c, fn, box, at) => {
  const E = lightFxOn() ? sceneEnv() : null;
  if (E) (realSun(E) ? sunRider : drawWithRim)(c, box, fn, { tall: 73, ...at }, { camX, camY, vw, H, ...E }); else fn(c);
});

/** กระโดด — แรงของเมืองเอง (JUMP ใน layout.js) · ท่าตัวแบนจาก CAT_ANIM.squash · กดกลางอากาศได้อีกครั้ง = ชั้นสอง (ท่าตีลังกาของแต่ละน้องมาจากท่าวิ่ง) */
function jump() {
  if (paused) return;
  const P = cat.P, float = bubbled();
  if (float) {   // ในฟองยักษ์: กดกี่ครั้งก็ได้ ดีดตัวลอยขึ้นทีละนิด
    sfx('bubbleUp'); puffN++;
    P.vy = Math.max(-7, Math.min(0, P.vy) * 0.3 + BUB.puff); P.squash = 0; P.jumps = 1;
  } else {
    if (P.jumps >= 2) return;
    sfx(P.jumps === 0 ? 'jump' : 'doubleJump');
    // ทางเดินต่ำกว่าโคนร้าน: ถีบแรงขึ้นพอดีส่วนที่ต่ำ = ขึ้นกันสาด/หลังคา/ของในเมืองได้ครบเท่าเดิม
    const low = WD === TOWN && !cat.on && !cat.sit ? Math.max(0, cat.y - GY) : 0;
    P.vy = P.jumps === 0 ? -Math.sqrt(JUMP.v1 ** 2 + 2 * JUMP.gravity * low) : JUMP.v2;
    P.squash = P.jumps === 0 ? CAT_ANIM.squash.jump : CAT_ANIM.squash.double;
    P.jumps++;
  }
  P.onGround = false;
  if (!float && cat.on?.squish) squish(cat.on.id, 4);   // ดีดตัวจากของนุ่ม = ยุบนิดแล้วเด้งกลับ
  if (!float && cat.on?.soft) { condoBounce(cat.on.id, 4); softKick(3); }
  if (!float && cat.on?.water) { wetStep(cat.on, cat.x, cat.y, 3); sfx('waterStep'); tubFoam(cat.on, cat.x, cat.y, 3); }   // ถีบตัวขึ้นจากน้ำ = กระเซ็นเบา ๆ
  cat.on = null;
  cat.drop = null;
  cat.sit = null;
  act = null;
  slide = null;
  stopEmote(true);
}

// ── อัปเดต ─────────────────────────────────────────────────────
/** กลางแจ้งตอนกลางคืน: กล่องแชตแก้วใสอยู่บนฉากมืด ตัวหนังสือม่วงเข้มอ่านไม่ออก → ใช้ตัวหนังสือสว่าง (town.css body.night-out) */
let nightOut = false;
function stepNightOut() {
  const on = (WD === TOWN || WD === ROOF) && sky().night > 0.5;
  if (on !== nightOut) { nightOut = on; document.body.classList.toggle('night-out', on); }
}
/** สัตว์ในแม่น้ำโดนน้ำ: คลื่นจริง + เสียงน้ำ — ได้ยินเฉพาะตอนน้องอยู่ใกล้ ยิ่งใกล้ยิ่งดัง (ผู้ใช้ 27 ธ.ค.) */
const SPLASH_R = 300;
function critterHit(x, y, k, drops) {
  touchRiver(x, y, k, drops);
  const dx = x - (ride ? ride.b.x : cat.x), d = Math.abs(dx);
  if (d < SPLASH_R && !paused) sfx('critterSplash', k, (1 - d / SPLASH_R) ** 1.5, dx / SPLASH_R);
}
/** แม่น้ำหน้าเมือง: เรือแล่น สัตว์ในน้ำว่าย/กระโดด/มุด = น้ำกระเพื่อม */
function riverStep(dt) {
  if (WD !== TOWN || scene !== 'town') { leaveRiver(); return; }
  stepRiver(dt, camX, vw, boats.map((b) => ({ b, x: b.x, y: H - 6 - (b.up || 0), dir: b.dir, moving: boatMoving(b) || (ride?.b === b && ride.ph === 'sail') })), stepCritters(dt, tick, camX, vw, critterHit));
}
function update(dt) {
  tick += dt;
  stepFade(dt);
  stepNightOut();
  stepBoats(dt, BOAT_EV);
  riverStep(dt);
  fountainSound();
  ferryGreet();   // คนพายเรือทัก/หมดเวลาฟองคำพูด
  if (ride) {
    stepRide(dt);
    cat.P.y = cat.y;   // จุดปล่อยประกายชุด S อิง P.y — ไม่ตั้ง = เม็ดเกิดค้างที่ท่าเรือ แล้ววาปตามมาตอนขึ้นฝั่ง
    cat.moving = false;
    stepPlay(dt, { x: cat.x, y: cat.y, dir: cat.dir, moving: false, speed: 0, onGround: false });
    stepPeers(dt);   // ระหว่างนั่งเรือ เพื่อนบนถนนยังเดินต่อ
    syncOnline();    // เพื่อนเห็นเรือลำนี้แล่นไปพร้อมเรา
    follow(dt);
    return;
  }
  if (photo) stepPhoto(dt);
  if (scope && !scopeStep(scope, dt, skeys, lensOf(vw, H).R)) { scope = null; paused = false; document.body.classList.remove('scope'); }
  stepActFx(dt);
  stepSoft(dt);
  stepLift(dt);
  stepPeers(dt);   // แมวตัวอื่นในห้องออนไลน์เดินต่อแม้หน้าต่างเราเปิดอยู่
  if (wishBurstAt != null && tick >= wishBurstAt) { wishBurstAt = null; sfx('pick', true); }
  if (wishToastAt != null && tick >= wishToastAt) { wishToastAt = null; if (WD === ROOF) toast('🌠 ดาวตกรับคำอธิษฐานแล้ว ขอให้เป็นจริงนะเหมียว'); }
  if (slide && stepSlide(dt)) return;
  let dir = 0;
  const xPrev = cat.x, P0 = cat.P;   // ไล่ผิวทีละก้าวสั้นด้านล่าง
  if (!paused) {
    if (keys.left && !keys.right) dir = -1;
    else if (keys.right && !keys.left) dir = 1;
    else if (joyDir) dir = joyDir;
  }
  const sp = (running ? RUN : WALK) * potionSpeed();   // น้ำยาเหมียวซิ่ง = เร็วขึ้น 50%
  // ── เคลื่อนที่แบบมีแรงเฉื่อย (ผู้ใช้ 30 พ.ย. "แมพเดินเล่นให้การเคลื่อนไหวสมูท อิสระต่างจากโหมดวิ่ง") ──
  //   ความเร็ว cat.vx ค่อย ๆ เร่งถึงความเร็วเดิน/วิ่ง · ปล่อยปุ่ม = ไถลชะลอหยุด · กลับทิศ = เบรกแรงกว่าแล้วออกตัวใหม่
  //   แตะให้เดินไปที่หมาย = ชะลอเข้าหาที่หมายเอง ไม่หยุดกึก · ขาก้าวช้า/เร็วตามความเร็วจริง (ไม่ใช่ตามปุ่ม)
  if (WD !== velWD || cat.sit || paused) { cat.vx = paused ? cat.vx * 0.8 : 0; velWD = WD; }
  if (dir) { cat.target = null; cat.pending = null; mark = null; }
  let want = dir * sp;
  if (!dir && cat.target != null) {
    const d = cat.target - cat.x;
    if (Math.abs(d) <= 1.2 && Math.abs(cat.vx) < 1.2) {
      cat.x = cat.target;
      cat.target = null;
      mark = null;
      cat.vx = 0;
      want = 0;
    } else {
      want = approachSpeed(d, sp);
      dir = Math.sign(d);
    }
  }
  // ถึงที่หมายแล้วค่อยใช้งาน — ยังลอยอยู่ (แตะที่นั่งระหว่างกระโดด) = รอจนเท้าแตะพื้นก่อน ไม่นั่งกลางอากาศ (ผู้ใช้ 15 พ.ย. 2026)
  if (!dir && cat.target == null && cat.pending && cat.P.onGround) { const p = cat.pending; cat.pending = null; cat.vx = 0; use(p); }
  const float = bubbled();   // ฟองยักษ์: ออกตัว/หยุดนุ่มเหมือนลอย (แตะให้เดินไปที่หมาย = แม่นเท่าเดิม)
  cat.vx = nextVelocity(cat.vx, want, running, cat.P.onGround && !(float && cat.target == null), dt);
  cat.braking = !want && Math.abs(cat.vx) > 0.3;
  if (dir) {
    cat.sit = null;
    stopEmote(true);   // เดิน = เลิกทำท่า
    cat.dir = dir;
  }
  if (cat.vx) {
    let nx = Math.max(40, Math.min(WD.w - 40, cat.x + cat.vx * dt));
    const rail = cat.P.onGround ? cat.on?.rail : 0;   // บนระเบียงมีราว: เดินถึงราวแล้วหยุด ไม่ตก (กระโดดข้าม/กดลงได้)
    if (rail) nx = Math.max(cat.on.x0 + rail, Math.min(cat.on.x1 - rail, nx));
    if (nx !== cat.x + cat.vx * dt) { cat.vx = 0; if (rail) { cat.target = null; mark = null; } }   // ชนขอบโลก/ราว = หยุด
    cat.x = nx;
    // จังหวะก้าวตามความเร็วจริง — ช้า (เดิน) ก้าวยาวช้า · เร็ว (วิ่ง) ก้าวถี่ขึ้น (ท่าวิ่งสี่จังหวะของเกม)
    cat.P.runPhase += stride(cat.vx, dt) / potionSize();   // ตัวยักษ์ก้าวยาว ตัวจิ๋วก้าวถี่
  }
  cat.moving = Math.abs(cat.vx) > 0.3 || !!dir;
  if (act && (dir || !P0.onGround || (act.kind !== 'floss' && WD !== LOUNGE))) act = null;   // กินสายไหมได้ทุกที่ (เดิน/กระโดด = หยุดกิน ที่เหลือยังถืออยู่)
  if (act && !stepAct(act, dt, { sfx, at: actAt, bite: setBites })) act = null;
  // นอนในเต็นท์: zzz ลอยจากหัวทุก ~1.2 วิ
  if (lying(cat.sit) && Math.floor(tick / 72) !== Math.floor((tick - dt) / 72)) burst('z', cat.x + cat.dir * 70 * U * seatK(cat), cat.y - (cat.sit.sitDy ?? 0) - 266 * U * seatK(cat), 1);
  const P = cat.P;
  // ลงจากที่สูง (กด ↓ / ลากจอยลง) — ลงผ่านผิวที่ยืนอยู่ (ถนน/พื้นสะพานลงไม่ได้ · แทรมโพลีนไม่ต้อง)
  if (P.onGround) cat.deck = !!cat.on?.lift;
  if (wantDrop) {
    wantDrop = false;
    if (P.onGround && cat.on && !paused) {
      cat.drop = cat.on;
      cat.on = null;
      cat.sit = null;
      stopEmote(true);
      P.onGround = false;
      P.vy = 1;
      P.jumps = 1;
    } else if (float && !P.onGround && !paused) P.vy = Math.max(P.vy, 4.2);   // กด ↓ กลางอากาศ = จมลงเร็วขึ้น
  }
  if (P.onGround) {
    // เดินตามผิว (เนินสะพาน / หลังคาเอียง / บันได) · เดินพ้นขอบ = ก้าวลงต่างระดับเล็ก ๆ หรือร่วง
    // ไล่ทีละไม่เกิน 4 หน่วย: เครื่องช้าเฟรมตก น้องก้าวไกลต่อเฟรม — ยังเกาะบันได/เนินได้ ไม่เดินลอดใต้บันได
    // ย้ายที่ไกล (วาร์ป/เข้าประตูกลางเฟรม) = ไม่ไล่ทีละก้าว
    const xEnd = cat.x, far = Math.abs(xEnd - xPrev) > 40, n = far ? 1 : Math.max(1, Math.ceil(Math.abs(xEnd - xPrev) / 4));
    for (let i = 1; i <= n && P.onGround; i++) {
      cat.x = far ? xEnd : xPrev + ((xEnd - xPrev) * i) / n;
      const y = cat.on ? surfY(cat.on, cat.x) : cat.sit?.low ? cat.y : null;   // นั่งอยู่: พื้นใต้ตัวคือทางเดินที่ต่ำกว่า ไม่ใช่ตกจากที่นั่ง
      if (y != null) cat.y = y;
      else {
        const f = floorAt(cat.x, cat.y, STEP);
        if (f.y - cat.y <= STEP) { cat.y = f.y; cat.on = f.s; }
        else { P.onGround = false; P.vy = 0; P.jumps = 1; cat.on = null; cat.sit = null; }
      }
    }
    cat.x = xEnd;
    if (P.onGround) cat.base = cat.y;
  } else {
    // กระโดด/ร่วง: แรงโน้มถ่วงของเมือง · ผ่านผิวลงมา (ตอนตก) = ลงจอด ตัวแบนตามแรงตก
    const prevY = cat.y;
    P.vy = float ? floatVy(P.vy, cat.y, cat.base ?? cat.y, dt) : P.vy + JUMP.gravity * dt;
    cat.y += P.vy * dt;
    if (P.vy > 0) {
      const f = floorAt(cat.x, prevY, 0.5);
      if (cat.y >= f.y) land(f);
    }
    // พ้นผิวที่กดลงแล้ว = เลิกมองข้าม · ต้องอยู่หลังหาที่ลงจอด: เครื่อง 30–45 เฟรม/วิ เฟรมแรกตกเกิน 2 หน่วย เดิมจึงเกาะผิวเดิมซ้ำ กดลงไม่ได้
    if (cat.drop && cat.y > (surfY(cat.drop, cat.x) ?? -1e9) + 2) cat.drop = null;
  }
  P.squash += (0 - P.squash) * CAT_ANIM.squash.decay * dt;
  P.y = cat.y;
  stepRoom(cat, P.onGround, !P.onGround && P.vy > 0 && WD === TOWN && !cat.room ? floorAt(cat.x, cat.y, 0.5).s : null);
  if (WD === TOWN && condoWall(cat, dt)) { cat.vx = Math.min(0, cat.vx); cat.target = null; mark = null; }
  if (WD === TOWN && P.onGround && cat.on?.id === 'cond:deck' && cat.vx > 0 && cat.x > condoX(884)) startSlide(0);   // สุดสะพานคอนโด = ลงสไลเดอร์
  WD.step?.(dt);   // ห้องแมว: น้องเดินเล่น
  if (WD === GARDEN) stepGarden(dt, cat);
  else {
    const ev = stepPlay(dt, { x: cat.x, y: cat.y, dir: cat.dir, moving: cat.moving, speed: sp, onGround: P.onGround });
    if (ev === 'kick') sfx('boop');
    swingSound();
    realmEnter();
  }
  // เดินลุยน้ำในอ่างน้ำพุ: กระเซ็นเบา ๆ ตามจังหวะก้าว
  if (cat.moving && P.onGround && cat.on?.water && !float) {
    if ((wadeT += dt) >= 16) { wadeT = 0; wetStep(cat.on, cat.x + cat.dir * 6, cat.y, 1.5); sfx('waterStep'); tubFoam(cat.on, cat.x + cat.dir * 6, cat.y, 1.5); }
  } else wadeT = 12;   // เริ่มเดินในน้ำ = กระเซ็นก้าวแรกเร็ว
  // เสียงก้าวเท้าบนพื้น: ทุกครึ่งรอบก้าว (วิ่งถี่กว่าเดิน) สลับซ้ายขวา · ในน้ำใช้เสียงลุยน้ำข้างบนแทน
  if (cat.moving && P.onGround && !cat.on?.water && !ride && !paused && !float) {
    if ((stepT += dt) >= (running ? 13 : 19)) { stepT = 0; stepAlt = !stepAlt; sfx('step', running, stepAlt, stepKind()); if (cat.on?.soft) softKick(running ? 0.9 : 0.6); }   // เดินบนเบาะนุ่ม = ยุบตามก้าว
  } else stepT = 12;   // เริ่มก้าว = ได้ยินก้าวแรกเร็ว
  // ยืนนิ่งเกิน 5 วิ = ค่อย ๆ หันหน้าตรงมองผู้เล่น (ผู้ใช้ 28 ต.ค.) · ขยับ/กระโดด = หันข้างตามทางเดินทันที
  // ผู้ใช้ 9 พ.ย.: ไม่หันหน้าตรงเองตอนยืนนิ่งแล้ว — หันข้างตามทางที่เดินค้างไว้ (ปุ่มหันหน้าตรงจะเพิ่มทีหลัง)
  //   หันตรงเฉพาะตอนที่ท่าต้องหันตรง (ถ่ายรูป / จิบชา / กินขนม / เพิ่งออกจากร้าน) แล้วค่อย ๆ กลับมาหันข้างเอง
  if (cat.moving || !P.onGround) { cat.still = 0; cat.face = 1; }
  else {
    cat.still += dt;
    cat.face += ((photo || act ? 0 : 1) - cat.face) * Math.min(1, 0.05 * dt);
  }
  // ท่าทาง (emotes.js): เดินท่า + เสียงร้อง + ของประกอบ ปล่อยจากตัวที่ยกขึ้นตามท่า
  const em = emotePose(tick);
  const emAt = sized(potionSize(), () => emoteAnchors(cat.x, cat.y - potionBub().h - emoteLift(em) * SC, SC));
  emAt.chest.art = !heldFlower && mojiGiveFile(townSkin());   // ท่าส่งหัวใจของน้องส้มโมจิ: ตัววาดวาดหัวใจลอยออกเอง
  stepEmote(dt, emAt);
  syncOnline();
  follow(dt);
  if (booth) moveBooth();
  else if (WD === TOWN && scene === 'town') { const d = cat.x - XSHOP.door; if (Math.abs(d) < 460) boothLook(d / 280, 0.45, 24); }   // แม่ค้าในตู้มองตามน้องที่เดินผ่าน
}

/** กล้องตามตัว (น้องอยู่ราว 40% ของจอ · ตอนล่องเรือตามเรือ) เลื่อนนุ่ม · น้องขึ้นที่สูง = กล้องยกตามให้หัวยังอยู่ในจอ · ปุ่มใช้งาน */
function follow(dt) {
  // ยกน้องลากไปชิดขอบจอ = เลื่อนห้องตาม (ห้องเลี้ยงกว้างหลายจอ) · ระหว่างยก กล้องไม่ดึงกลับหาตัวเรา
  if (kd?.moved && WD === NURSERY) {
    const edge = 70, push = kd.sx < edge ? -(edge - kd.sx) : kd.sx > vw - edge ? kd.sx - (vw - edge) : 0;
    if (push) camX = Math.max(0, Math.min(WD.w - vw, camX + push * 0.15 * dt));
    return;
  }
  const fx = aboard() ? ride.b.x : cat.x;
  // ถ่ายรูป = จัดน้องกลางจอ (กลางซุ้มหัวใจ)
  const want = Math.max(0, Math.min(WD.w - vw, photo ? cat.x - vw / 2 : fx - vw * 0.4));
  const look = WD === TOWN && !photo && !ride ? picnicCam(camX, want, vw, WD.w - vw, dt) : null;   // เพิ่งสั่งขนมที่ลานปิกนิก = กล้องไปดูหุ่นทำแล้วตามกลับมา
  camX = look ?? camX + (want - camX) * Math.min(1, 0.12 * dt);
  camY += (camLift() - camY) * Math.min(1, 0.1 * dt);
  if (topHint && !lift && (cat.moving || !cat.P.onGround)) topHint = false;
  const p = nearPlace();
  if (lastNear && lastNear !== p) markSeen(lastNear);   // เดินพ้นที่นั้นแล้ว = เคยเห็นป้ายแล้ว
  lastNear = p;
  const act = $('btnAct');
  const lab = p?.kind === 'dock' ? '' : actionLabel(p);   // เรือ: ไม่มีปุ่มชมพู แตะที่เรือเอง (ผู้ใช้ 2 ม.ค. 2027)
  act.textContent = lab || 'ใช้งาน';
  act.classList.toggle('off', !lab || warping || (lift && lift.t < LIFT.end));   // กำลังวาป = ซ่อนปุ่มใช้งาน
}

// ── วาด ────────────────────────────────────────────────────────
/**
 * ประกาย/ของโปรยจากชุดระดับ S ค้างอยู่ในฉาก (ผู้ใช้ 28 ต.ค.: ไหลแล้วไหลเลย ไม่ตามน้องตอนกระโดด/หันกลับ)
 * ตัวคุมท่า (stepTrail ใน cat2-run.js) เก็บเม็ดเป็นพิกัด "สัมพัทธ์กับตัว" ในกรอบที่หันขวา — ในเกมฉากเลื่อนจึงลบความเร็วฉากออกเอง
 * ในเมืองตัวน้องเดินเองและกลับภาพตามทิศ: จำตำแหน่งโลก (wx) ของแต่ละเม็ดไว้ แล้วแปลงกลับเป็นพิกัดสัมพัทธ์ในกรอบปัจจุบันทุกเฟรม
 *   ก่อนเดินท่า: จำ x เดิม (_rx) · หลังเดินท่า: เม็ดใหม่ = ตั้ง wx จากตำแหน่งตัวตอนนี้ · เม็ดเก่า = บวกการลอยของเม็ดเอง · ตั้ง x ใหม่จาก wx
 */
function trailMark(A) {
  for (const p of A.parts || []) p._rx = p.x;
  for (const q of A.ribbon || []) q._rx = q[0];
}
const TRAIL_JUMP = 70;   // ระยะ (หน่วยโลก) ต่อเฟรมที่หัวคทาขยับได้จริง — เกินนี้ = ถูกย้ายที่ (เดินเร็วสุด/ร่วงเร็วสุดยังต่ำกว่ามาก)
function trailWorld(A, r, D, px = cat.x) {   // px = ตำแหน่งตัว (แมวตัวอื่นในห้องออนไลน์ส่งของตัวเอง)
  for (const p of A.parts || []) {
    if (p.wx == null) p.wx = px + D * p.x;
    else p.wx += D * (p.x - p._rx);
    p.x = (p.wx - px) * D;
  }
  // หางแสงหัวคทา: น้องถูกย้ายที่ทันที (ออกประตูร้าน · นั่งที่นั่ง · วาร์ป · ลงเรือ) = หัวคทาใหม่อยู่ห่างจุดเดิมในโลกมาก
  //   → ตัดหางเก่าทิ้ง เริ่มหางใหม่ (ไม่งั้นลากเส้นตรงยาวข้ามจอแบบเลเซอร์ — ผู้ใช้ 10 ธ.ค.) · เทียบในพิกัดโลก (ตัวเทียบใน stepTrail เทียบแบบสัมพัทธ์กับตัว จึงจับไม่ได้)
  const R = A.ribbon;
  if (R?.length > 1 && R[0].wx == null && R[1].wx != null) {
    const nx = px + D * R[0][0];
    if (Math.abs(nx - R[1].wx) > TRAIL_JUMP || Math.abs(R[0][1] - R[1][1]) > TRAIL_JUMP) R.length = 1;
  }
  for (const q of R || []) {
    if (q.wx == null) q.wx = px + D * q[0];
    q[0] = (q.wx - px) * D;
  }
  if (r?.ribbon && A.ribbon) r.ribbon.pts = A.ribbon.map((q) => [q[0], q[1]]);
}

// ── ออนไลน์ในปราสาท (ผู้ใช้ 8 พ.ย. — online.js · เซิร์ฟเวอร์ realtime/) ──
// เห็นแมวของผู้เล่นคนอื่นในชั้นเดียวกัน: เดิน วิ่ง กระโดด นั่ง ทำท่า · ป้ายชื่อเหนือหัว
// ส่งเฉพาะตอนสถานะเปลี่ยน + ย้ำตำแหน่งทุก ~1.5 วิตอนเดิน/ลอย — เครื่องนี้เดินแมวตัวอื่นต่อเองด้วยความเร็ว/แรงโน้มถ่วง/ผิวพื้นชุดเดียวกับตัวเรา
// ได้ตำแหน่งใหม่ = เลื่อนเข้าหาเนียน ๆ (ox/oy ค่อย ๆ หด) ไม่วาร์ป
const peers = new Map();
const WORLD_OF = { hall: HALL, lounge: LOUNGE, roof: ROOF, town: TOWN };   // 'away' = อยู่ในเมืองแต่ไม่อยู่บนถนน (ในร้าน/บนเรือ) → ไม่วาด
// ยังไม่ตั้งชื่อ = ชื่อชั่วคราว "เหมียว123" — จำไว้ในเครื่อง เปิดหน้าใหม่ชื่อเดิม (ไม่สุ่มใหม่ทุกครั้ง)
const guestName = (() => {
  const fresh = 'เหมียว' + (100 + Math.floor(Math.random() * 900));
  try {
    const n = localStorage.getItem('cookie-runner:guest-name');
    if (n) return n;
    localStorage.setItem('cookie-runner:guest-name', fresh);
  } catch { /* โหมดส่วนตัว */ }
  return fresh;
})();
function myName() { try { return localStorage.getItem('cookie-runner:name') || ''; } catch { return ''; } }
function netLook() {
  const s = townSkin();
  return { name: myName() || guestName, skin: s.id || 'orange', outfit: s.outfit?.id || 'none' };
}
const netWorld = () => (WD === TOWN && (ride || (scene === 'shop' && !booth)) ? 'away' : WD.id);   // ซุ้มแลกของ: น้องยังยืนอยู่หน้าซุ้มให้คนอื่นเห็น
function netState() {
  const P = cat.P, b = myBoat();   // นั่งเรืออยู่: x = ที่จอดประจำ (ระบบจองที่นั่งของห้องเทียบ x เดียวกัน)
  return {
    w: netWorld(), x: b ? b.home : Math.round(cat.x * 10) / 10, y: Math.round(cat.y * 10) / 10, dir: cat.dir,
    mv: cat.moving ? 1 : 0, run: running ? 1 : 0, air: P.onGround ? 0 : 1, vy: Math.round(P.vy * 100) / 100,
    vx: Math.round(cat.vx * 1000) / 1000, phase: Math.round(P.runPhase * 1000) / 1000,
    brake: cat.braking ? 1 : 0, goal: cat.target ?? undefined,
    on: cat.on?.id || '', sit: b ? seatKey(b) : cat.sit?.id || '', em: emoteId() || '', ea: emoteAge(),
    j: P.onGround ? 0 : P.jumps, ac: withHeld(myActivity(), heldCode()), aa: b ? Math.round(ride.u) : act ? Math.round(act.t) : lift ? Math.round(lift.t) : slide ? Math.round(slide.t) : backAge(),
    fx: potionFx(),   // น้ำยาที่ออกฤทธิ์อยู่ — เพื่อนเห็นตัวยักษ์/จิ๋ว ฝุ่นดาว ฟองสบู่ด้วย
  };
}
const myBoat = () => (ride && ride.ph !== 'off' ? ride.b : null);
/** กิจกรรมตอนนี้ (คนอื่นเห็นป้ายเหนือหัว + ท่าจิบชา/กินขนมจริง) — snack ตามด้วยลำดับขนม คนอื่นเห็นขนมชิ้นเดียวกัน */
function myActivity() {
  if (myBoat()) return rideCode(ride);
  if (lift && lift.t < LIFT.end) return lift.up ? 'liftU' : 'liftD';   // ออร่ากังหัน: เพื่อนเห็นดวงแสงบินแบบเดียวกัน
  if (slide) return 'slide' + slide.from;   // ไถลสไลเดอร์: เพื่อนเห็นไถลเส้นเดียวกัน
  if (act?.kind === 'floss') return 'eat' + act.from;
  if (act) return act.kind === 'snack' ? 'snack' + Math.max(0, SNACKS.indexOf(act.snack)) : 'tea';
  if (scope) return 'scope';
  if (!wishOv.classList.contains('hidden') || wishBurstAt != null) return 'wish';
  if (photo) return 'photo';
  if (chatOpen()) return 'chat';
  return backCode();   // เรือที่เพิ่งส่งเรากำลังพายกลับ — คนที่เพิ่งเข้าห้องเห็นตำแหน่งตรงกัน
}
let netAt = -1e9, netDirty = false, lookKey = '', netLookAt = -1e9;
// สถานะล่าสุดที่เทียบ "เปลี่ยนไหม" — เดิมต่อเป็นสตริงด้วย join('|') ทุกเฟรม · ตอนนี้เทียบทีละช่องใน array เดิม (perf M1 · 4 ธ.ค. 2026)
// ค่าเริ่มเป็น null (ไม่เท่ากับสตริงใด ๆ) = เฟรมแรกนับว่าเปลี่ยนเสมอ เหมือนเดิมที่ netKey = ''
const netPrev = new Array(11).fill(null);
/** ใส่ค่าลงช่อง i — คืน true ถ้าต่างจากเดิม (แปลงเป็นสตริงแบบเดียวกับ join เดิม: null/undefined = '') */
function netSet(i, v) {
  const s = v == null ? '' : String(v);
  if (netPrev[i] === s) return false;
  netPrev[i] = s;
  return true;
}
/** ฟังก์ชันทักทายตอนต่อห้อง — สร้างครั้งเดียว (เดิมสร้าง closure ใหม่ทุกเฟรม) · เรียกตอนต่อจริงเท่านั้น ได้ค่าล่าสุดเหมือนเดิม */
const helloMsg = () => ({ ...netLook(), ...netState() });
let myAura = WD === HALL || WD === LOUNGE || WD === ROOF ? performance.now() : 0;   // ออร่าของเราเอง (เข้าปราสาท/ขึ้นลงชั้น)
/** ทุกเฟรม: อยู่ในปราสาท = ต่อห้อง · สถานะเปลี่ยน = ส่ง (ห่างกันอย่างน้อย 3 เฟรม) · เดิน/ลอยอยู่ = ย้ำทุก 90 เฟรม */
function syncOnline() {
  // เมือง (ลานอาหารนั่งด้วยกัน · ผู้ใช้ 22 ธ.ค. 2026): ต่อห้องเดียวกับปราสาท เมื่อเซิร์ฟเวอร์รุ่นใหม่พร้อมเท่านั้น (townRoom)
  if (!IN_CASTLE() && !(WD === TOWN && townRoom())) { leaveCastle(); paintOnline(); return; }
  joinCastle(helloMsg);
  paintOnline();
  if (!online()) return;
  const P = cat.P;
  // ใช้ | ไม่ใช่ || — ต้องอัปเดตครบทุกช่องทุกเฟรมเหมือนเดิมที่ต่อสตริงทั้งก้อน
  const ch = netSet(0, netWorld()) | netSet(1, cat.moving ? cat.dir : 0) | netSet(2, cat.moving ? +running : 0) | netSet(3, P.onGround ? 0 : 1)
    | netSet(4, P.jumps) | netSet(5, cat.on?.id || '') | netSet(6, myBoat() ? seatKey(ride.b) : cat.sit?.id || '') | netSet(7, emoteId() || '') | netSet(8, withHeld(myActivity(), heldCode()))
    | netSet(9, +!!cat.braking) | netSet(10, cat.target) | netSet(11, potionFx()) | netSet(12, puffN);
  if (ch) netDirty = true;
  if (!netDirty && (cat.moving || !P.onGround || ride || backCode()) && tick - netAt > 90) netDirty = true;
  if (netDirty && tick - netAt >= 3) { sendState(netState()); netAt = tick; netDirty = false; }
  if (tick - netLookAt > 60) {
    netLookAt = tick;
    const L = netLook(), lk = L.name + '|' + L.skin + '|' + L.outfit;
    if (lookKey && lk !== lookKey) sendLook(L);
    lookKey = lk;
  }
}
function newPeer(id) {
  return {
    id, name: 'เหมียว', skin: 'orange', outfit: 'none', skinObj: null, skinKey: '',
    w: 'hall', x: 0, y: GY, ox: 0, oy: 0, dir: 1, mv: 0, run: 0, air: false, vy: 0, on: null, sit: null,
    emId: null, emT0: 0, still: 0, face: 1, ac: '', act: null, aura: 0, tOff: peerTimeOffset(id),
    A: createRunAnim(), P: { onGround: true, jumps: 0, vy: 0, runPhase: 0, squash: 0, sliding: false, y: GY, fainting: false },
  };
}
/**
 * จังหวะท่าทางของแต่ละตัว (ผู้ใช้ 15 พ.ย. 2026: "ไม่ต้องขยับพร้อมกันทุกตัวในห้อง") — กะพริบตา อ้าปาก หูกระดิก หางแกว่ง
 * วาดด้วยนาฬิกา tick + ค่าเลื่อนของตัวนั้น (คิดจากรหัสผู้เล่น — ตัวเดิมได้ค่าเดิมเสมอ) · ตัวเราเลื่อน 0
 */
function peerTimeOffset(id) {
  let h = 2166136261;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return 97 + ((h >>> 0) % 5000);
}
function setLook(q, l) { q.name = l.name || 'เหมียว'; q.skin = l.skin || 'orange'; q.outfit = l.outfit || 'none'; q.m = l.m ? 1 : 0; q.u = l.u || ''; }
/** น้องของเพื่อน: น้องส้มเป็นสไตล์โมจิเหมือนตัวเรา (ผู้ใช้ 22 ธ.ค. 2026) — ไม่ผ่าน mojiSkin() เพราะตัวนั้นใส่หน้าที่ "เรา" แต่งไว้ให้ด้วย */
function peerSkin(q) {
  const key = q.skin + '|' + q.outfit;
  if (q.skinKey !== key) { q.skinKey = key; q.skinObj = { ...skinById(q.skin), outfit: outfitById(q.outfit), ...(MOJI_STYLE.town && { moji: true }) }; preloadMojiOutfit(q.skinObj); }
  return q.skinObj;
}
function applyPeer(q, s, first = false) {
  const [ac0, hold] = splitHeld(s.ac), hk = hold ? s.ac.slice(ac0.length) : '';   // กิจกรรม + ของที่ถือ (สายไหม/ลูกโป่ง) มาช่องเดียวกัน
  if (hold) s = { ...s, ac: ac0 };
  if (q.heldKey !== hk) { q.heldKey = hk; q.held = hold; }
  const W = WORLD_OF[s.w] || HALL;
  const newFloor = !first && q.w !== s.w;
  // อยู่ชั้นเดิม เดินบนพื้นอยู่ = เก็บระยะต่างไว้เลื่อนเข้าหาเนียน ๆ · กระโดด/เปลี่ยนชั้น/ห่างมาก = ไปตำแหน่งใหม่เลย
  if (!first && !newFloor && !s.air && !q.air) { q.ox += q.x - s.x; q.oy += q.y - s.y; } else { q.ox = 0; q.oy = 0; }
  if (q.lift || Math.abs(q.ox) > 160 || Math.abs(q.oy) > 160) { q.ox = 0; q.oy = 0; }
  if (newFloor && !isRide(q.ac) && !isRide(s.ac)) q.aura = performance.now();   // ขึ้น/ลงชั้นมาถึง = ออร่าเข้าห้อง (ขึ้น/ลงเรือไม่นับ)
  q.net = s; q.netT = tick;
  const off = applyFerry(q.id, s.ac, s.aa, s.sit);   // เขานั่งเรืออยู่ = ลำนั้นแล่นตามในเครื่องเรา
  if (off && !first && boatNear(off)) { sfx('splash'); ferrySay(off, pick(off, 'go')); }
  const wasAir = q.air;
  q.w = s.w; q.x = s.x; q.y = s.y; q.dir = s.dir < 0 ? -1 : 1; q.mv = s.mv ? 1 : 0; q.run = s.run ? 1 : 0;
  // ห้องหรือไคลเอนต์รุ่นเก่าไม่มี vx ให้ใช้ความเร็วคงที่แบบเดิม
  q.vx = Number.isFinite(s.vx) ? s.vx : null;
  q.braking = !!s.brake;
  q.goal = Number.isFinite(s.goal) ? s.goal : null;
  if (Number.isFinite(s.phase)) q.P.runPhase = s.phase;
  q.air = !!s.air; q.vy = s.vy || 0; if (q.air && q.vy < -3) q.puff = (q.puff || 0) + 1;
  if (q.air && !wasAir) q.P.squash = CAT_ANIM.squash.jump;
  q.P.jumps = q.air ? Math.max(1, s.j || 1) : 0;   // 2 = กระโดดสองชั้น → ท่าวิ่งเล่นม้วนตัว/หมุนเองเหมือนเครื่องเขา
  q.on = s.on ? W.surfaces.find((o) => o.id === s.on) || null : null;
  if (!q.air) q.deck = !!q.on?.lift;
  const sat = q.sit;
  q.sit = s.sit ? W.places.find((o) => o.id === s.sit) || null : null;
  if (q.sit !== sat) q.sitT = tick;
  // นั่งอยู่ = เท้าอยู่ระดับพื้นของที่นั่งเสมอ (ผู้ใช้ 15 พ.ย. 2026: เห็นเพื่อนนั่งลอยเหนือโซฟา — เครื่องเขาส่งความสูงตอนยังลอยอยู่)
  if (q.sit) { q.y = q.sit.gy ?? GY; if (q.sit === sat || !q.sit.low) q.oy = 0; q.air = false; q.vy = 0; q.on = null; }
  if (s.em) { if (q.emId !== s.em) { q.emId = s.em; q.emT0 = tick - (s.ea || 0); } } else q.emId = null;
  // กิจกรรม: จิบชา/กินขนม = เล่นท่าเดียวกันต่อจากจังหวะที่เขาอยู่ (aa เฟรม) · ขนมชิ้นเดียวกับของเขา
  const ac = s.ac || '';
  if (ac !== q.ac) {
    q.ac = ac;
    q.act = null;
    if (ac === 'liftU' || ac === 'liftD') q.lift = liftFor(ac === 'liftU', Math.min(LIFT.end, s.aa || 0));
    const sl = /^slide(\d+)$/.exec(ac);
    q.slide = sl ? { t: Math.min(600, s.aa || 0), from: +sl[1] } : null;
    const m = /^(tea|snack)(\d*)$/.exec(ac), eat = /^eat(\d)$/.exec(ac);
    if (eat && q.held?.floss) { q.act = eatAct(q.held.floss, +eat[1]); for (const t = s.aa || 0; q.act.t < t;) stepAct(q.act, Math.min(4, t - q.act.t), FAR_ACT); }
    if (m) {
      q.act = startAct(m[1], m[1] === 'snack' ? SNACKS[+m[2]] || SNACKS[0] : null);
      for (const t = s.aa || 0; q.act.t < t;) stepAct(q.act, Math.min(4, t - q.act.t), FAR_ACT);
    }
  }
  q.P.onGround = !q.air; q.P.vy = q.vy;
  q.fx = typeof s.fx === 'string' ? s.fx : '';
}
const FAR = { x: -1e6, y: -1e6 };
const FAR_ACT = { sfx() {}, at: () => ({ top: FAR, head: FAR, mouth: FAR, chest: FAR }) };   // เดินท่าโดยไม่ปล่อยหัวใจ/ประกาย (แมวอยู่ชั้นอื่น / กรอท่าตามจังหวะ)
/** จุดบนตัวแมวตัวอื่น (พิกัดโลก) — หัวใจ/ประกาย/เศษขนมของท่าจิบชา/กินขนม */
const peerAt = (q) => { const x = q.x + q.ox, y = q.y + q.oy, U = 0.104 * SC0 * seatK(q); return { top: { x, y: y - 600 * U }, head: { x, y: y - 390 * U }, mouth: { x, y: y - 312 * U }, chest: { x, y: y - 230 * U } }; };
/** ช่องที่แมวตัวอื่น (ชั้นนี้) นั่งอยู่ในที่ p — ให้ seatX ข้ามไป */
function seatsTaken(p) {
  let out = null;
  for (const q of peers.values()) if (q.w === WD.id && q.sit === p) (out ||= []).push(q.x);
  return out;
}
onlineHandlers({
  reset() { peers.clear(); dropFerry(); chatReset(); paintChat(); cafeOffline(); picnicOffline(); },
  cafe(m) { cafeNet(m, onlineMe()?.id); },
  cafeno(m) { cafeReply(m); },
  picnic(m) { picnicNet(m, onlineMe()?.id); },
  picnicno(m) { picnicReply(m); },
  // แชต (chat.js): ข้อความที่ห้องส่งกลับมา — ของเราเองก็มาทางนี้ (ห้องไม่ให้ผ่าน = ไม่โผล่)
  say(m) {
    const me = onlineMe();
    if (me && m.id === me.id) chatReceive(m, { id: m.id, name: me.name || netLook().name, u: me.u, m: me.m, mine: true });
    else { const q = peers.get(m.id); if (q) chatReceive(m, { id: q.id, name: q.name, u: q.u, m: q.m }); }
  },
  sayno(why) { chatSayNo(why); },
  // ห้องบอกว่ามีคนนั่งช่องนี้ก่อน (กดพร้อมกัน) — ลุกขึ้นยืนหน้าที่นั่ง
  nosit(m) {
    if (myBoat() && m.sit === seatKey(ride.b)) { giveUpBoat(); return; }
    if (cat.sit && cat.sit.id === m.sit && WD.id === m.w) { cat.sit = null; toast('เพื่อนนั่งช่องนี้ก่อนแล้ว ลองช่องอื่นนะเหมียว'); }
  },
  join(p, isNew) { const q = newPeer(p.id); setLook(q, p); applyPeer(q, p, true); if (isNew) q.aura = performance.now(); peers.set(p.id, q); },
  // โคมไฟชั้น 2 ของห้อง: เพิ่งเข้าห้อง = ตั้งเงียบ ๆ · มีคนกด = ไฟกะพริบ/หรี่ + เสียง (ถ้าเราอยู่ชั้น 2)
  room(r) { if (typeof r.lamp === 'boolean') setLamp(r.lamp); },
  full(c) { toast(`ห้อง ${c} เต็มแล้ว (20 ตัว) พาไปห้องสุ่มแทนนะเหมียว`); },
  lamp(m) { if (setLamp(m.on, tick) && WD === LOUNGE) sfx(m.on ? 'lampOn' : 'lampOff'); },
  state(id, st) { const q = peers.get(id); if (q) applyPeer(q, st); },
  look(id, l) { const q = peers.get(id); if (q) setLook(q, l); },
  leave(id) { peers.delete(id); dropFerry(id); },
});
/** พื้นใต้จุด x ในโลก W (สูตรเดียวกับ floorAt ของตัวเรา) */
// deck = มาถึงชั้นบนกังหันด้วยออร่าแล้ว (ผิวที่มี lift รับเฉพาะคนที่ขึ้นมาทางนี้) · แตะพื้นอื่น = หมดสิทธิ์
function floorIn(W, x, y, tol, drop = null, deck = false) {
  let best = null, by = W.ground(x);
  for (const s of W.surfaces) {
    if (s === drop || (s.lift && !deck) || x < s.x0 || x > s.x1 || (s.ask && y > W.ground(x) - 14)) continue;   // ask = คนเดินบนถนนไม่ก้าวขึ้นเอง (บันไดคอนโด/ปลายสไลเดอร์)
    const sy = surfY(s, x);
    if (sy >= y - tol && sy < by) { by = sy; best = s; }
  }
  return { s: best, y: by };
}
/** เดินแมวตัวอื่นต่อเองทุกเฟรม — ความเร็วเดิน/วิ่ง แรงโน้มถ่วง ผิวพื้น ชุดเดียวกับตัวเรา */
function stepPeers(dt) {
  const fade = Math.pow(0.86, dt);
  for (const q of peers.values()) {
    const W = WORLD_OF[q.w];
    if (!W) { if ((q.fx || q.pot) && WD === TOWN) peerPotion(q, dt, { x: q.x, y: q.y, sit: true, hide: true }); continue; }   // อยู่บนเรือ: ฟองยักษ์ยังเด้งอยู่
    const P = q.P, float = inBubble(q.fx);
    if (q.lift) { const t0 = q.lift.t; q.lift.t += dt; if (q.w === 'town') liftDoors(q.lift, t0); if (q.lift.t >= LIFT.done) q.lift = null; }
    if (q.slide) { q.slide.t += dt; const g = slideAt(q.slide.t, q.slide.from); q.x = g.x; q.y = g.y; q.ox = q.oy = 0; q.on = null; q.air = false; q.room = 'condo'; if (slideDone(q.slide.t, q.slide.from)) q.slide = null; }
    else if (!q.sit) {
      const sp = (q.run ? RUN : WALK) * speedOf(q.fx), x0 = q.x;
      let vx = q.mv ? q.dir * sp : 0;
      if (q.vx != null) {
        let want = q.braking ? 0 : vx;
        if (q.mv && q.goal != null) want = approachSpeed(q.goal - x0, sp);
        vx = q.vx = nextVelocity(q.vx, want, q.run, !q.air && !(float && q.goal == null), dt);
      }
      const x1 = Math.max(40, Math.min(W.w - 40, x0 + vx * dt));
      if (q.vx != null && x1 !== x0 + vx * dt) vx = q.vx = 0;
      if (vx) P.runPhase += stride(vx, dt) / (q.pot?.s || 1);
      if (q.air) {
        q.x = x1;
        const prevY = q.y;
        q.vy = float ? floatVy(q.vy, q.y, q.base ?? W.ground(q.x), dt) : q.vy + JUMP.gravity * dt;
        q.y += q.vy * dt;
        if (q.vy > 0) {
          const f = floorIn(W, q.x, prevY, 0.5, null, q.deck);
          if (q.y >= f.y && f.s?.bounce) { q.y = f.y; q.vy = float ? BUB.bounce : -f.s.bounce; P.squash = CAT_ANIM.squash.jump; P.jumps = 1; if (q.w === WD.id && shroomHit(f.s.id) < 0) bump(f.s.id); }
          else if (q.y >= f.y) { P.squash = float ? 0 : CAT_ANIM.squash.land(q.vy); q.y = f.y; q.on = f.s; q.air = false; q.vy = 0; P.jumps = 0; }
        }
      } else {
        const n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 4));
        for (let i = 1; i <= n && !q.air; i++) {
          q.x = x0 + ((x1 - x0) * i) / n;
          const y = q.on ? surfY(q.on, q.x) : null;
          if (y != null) q.y = y;
          else {
            const f = floorIn(W, q.x, q.y, STEP, null, q.deck);
            if (f.y - q.y <= STEP) { q.y = f.y; q.on = f.s; } else { q.air = true; q.vy = 0; q.on = null; P.jumps = 1; }
          }
        }
        q.x = x1;
        if (!q.air) q.base = q.y;
      }
      P.onGround = !q.air; P.vy = q.vy;
    }
    stepRoom(q, !q.air, q.air && P.vy > 0 && q.w === 'town' && !q.room ? floorIn(WORLD_OF.town, q.x, q.y, 0.5, null, q.deck).s : null);
    if (q.w === 'town' && !q.slide) condoWall(q, dt);
    // ท่าจิบชา/กินขนมของเขา — อยู่ชั้นเดียวกัน = ปล่อยหัวใจ/ประกาย/เศษขนมให้เห็นด้วย (ไม่มีเสียง ไม่รบกวนเรา)
    if (q.act && !stepAct(q.act, dt, q.w === WD.id ? { sfx() {}, at: () => peerAt(q) } : FAR_ACT)) q.act = null;
    P.squash += (0 - P.squash) * CAT_ANIM.squash.decay * dt;
    q.ox *= fade; q.oy *= fade;
    if ((q.fx || q.pot) && q.w === WD.id) peerPotion(q, dt, { x: q.x + q.ox, y: q.y + q.oy, dir: q.dir, moving: !!q.mv, run: !!q.run, air: q.air, vy: q.vy, n: q.puff, sit: !!q.sit || !!q.slide });
    // ไม่หันหน้าตรงเอง (ผู้ใช้ 9 พ.ย.) — ท่าจิบชา/กินขนมหันตรง แล้วค่อย ๆ กลับมาหันข้าง
    if (q.mv || q.air) { q.still = 0; q.face = 1; }
    else { q.still += dt; q.face += ((q.act ? 0 : 1) - q.face) * Math.min(1, 0.05 * dt); }
  }
}
/**
 * แมวตัวอื่นที่อยู่ชั้นนี้ในจอ — ลำดับบังกันเหมือนกันทุกจอ (ผู้ใช้ 15 พ.ย. 2026: จอเราเห็นเราบังเพื่อน จอเพื่อนต้องเห็นแบบเดียวกัน)
 *   กติกาเดียวทุกเครื่อง: เท้าอยู่ลึกกว่า (y น้อย) อยู่หลัง · ระดับเดียวกัน = รหัสผู้เล่นน้อยกว่าอยู่หลัง
 *   front = false → ตัวที่อยู่หลังตัวเรา (วาดก่อนตัวเรา) · true → ตัวที่อยู่หน้าตัวเรา (วาดหลังตัวเรา) · ยังไม่ต่อห้อง = อยู่หลังทั้งหมดแบบเดิม
 */
function peerInFront(q, me) {
  if (!me) return false;
  const qy = q.y + q.oy;
  if (Math.abs(qy - cat.y) > 2) return qy > cat.y;
  return q.id > me;
}
// แบ่งชั้นครั้งเดียวต่อเฟรม คัดด้วยขอบเขตเดิมก่อนเรียง และไม่เก็บผู้เล่นข้ามเฟรม
function visiblePeers() {
  if (!peers.size) return null;
  const me = onlineMe()?.id;
  const back = [], front = [];
  for (const q of peers.values()) {
    if (q.w !== WD.id) continue;
    const x = q.x + q.ox;
    if (x < camX - 90 || x > camX + vw + 90) continue;
    (peerInFront(q, me) ? front : back).push(q);
  }
  return { back, front };
}
function drawPeers(c, list) {
  if (list.length > 1) list.sort((a, b) => (a.y + a.oy) - (b.y + b.oy) || (a.id < b.id ? -1 : 1));
  for (const q of list) sized(q.pot?.s || 1, () => drawPeer(c, q));
}
/** ตัวแมวผู้เล่นอื่น (ไม่รวมเงาพื้น/ป้าย) — คืนตำแหน่งหัวสำหรับป้ายชื่อ */
function peerBody(c, q, skin, P, x, y, D) {
  if (onRide(q) || inTunnel(q) || q.slide) return rideCat(c, q, x, D, skin, tick + q.tOff);
  c.save(); if (q.room === 'condo') { if (intoArch(q)) clipArch(c); if (!q.air && !q.slide) clipPosts(c, q.on?.id); }
  // บนบันได: ตัดตามโครงขั้นแบบตัวเรา (ขาไม่ทะลุขั้น)
  const z = q.pot?.bub, float = !!z && (z.a > 0.1 || z.h > 5) && !q.sit && !q.act && !q.emId;   // ฟองยักษ์: ท่าลอยตัวแบบตัวเรา
  if (!q.air && q.on && !(z?.h > 0) && /stairs/.test(q.on.id)) {
    const p = new Path2D(), xL = x - 90, xR = x + 90;
    p.moveTo(xL, y - 400); p.lineTo(xR, y - 400);
    stairsProfilePath(p, STAIRS_X0(q.on), xL, xR, 1.5);
    p.closePath();
    c.clip(p);
  }
  let head = y - 122 * SC / SC0;
  P.y = y;   // stepRunAnim ปล่อยเม็ดที่ P.y + ระยะจากตัว — ไม่ตั้ง = เม็ด/เส้นหางคทาของเพื่อนเกิดที่ระดับพื้นตอนเขากระโดด (ผู้ใช้ 15 พ.ย. 2026)
  const T = tick + q.tOff;   // จังหวะท่าของตัวนี้เอง
  // ประกาย/ของโปรยชุดระดับ S (TRAIL) แบบเดียวกับตัวเรา — ค้างในฉากตามจุดที่เขาเดินผ่าน
  if (q.mv || q.air || P.squash > 0.05 || float) {
    q.animActive = true;
    trailMark(q.A);
    const r = stepAnim(q.A, float ? floatPose(P, y, q.tOff) : P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: SC, stand: !q.mv && !float, sole: float ? null : runSole(skin) });   // sole = เท้าแตะพื้นเท่าท่ายืน (ลอยในฟอง = เด้งแบบเดิม)
    trailWorld(q.A, r, D, x);
    if (D < 0) { c.translate(2 * x, 0); c.scale(-1, 1); }
    if (z?.tilt) { if (r.parts || r.ribbon) drawTrail(c, r.parts, x, SC, r.ribbon); r.parts = r.ribbon = null; leanIn(c, z, x, y, D); }
    drawCat2Run(c, x, y, SC, skin, T, r, null);
  } else {
    let trail = null;
    if (q.A.parts?.length || q.A.ribbon?.length) {
      trailMark(q.A);
      trail = stepAnim(q.A, P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: SC, dead: true });
      trailWorld(q.A, trail, D, x);
    } else if (q.animActive) {
      q.A = createRunAnim();
      q.animActive = false;
    }
    if (D < 0) { c.translate(2 * x, 0); c.scale(-1, 1); }
    if (trail && (trail.parts || trail.ribbon)) drawTrail(c, trail.parts, x, SC, trail.ribbon);
    if (!q.sit) leanIn(c, z, x, y, D);
    const pose = q.emId && !q.sit && !q.act ? emoteShapeAt(q.emId, skin.outfit, tick - q.emT0, T) : null;
    if (q.sit) {
      const sy = y - seatUp(q);
      head = sy - 104 * seatK(q);
      drawCat2(c, x, sy, SC, skin, T, { k: 1, shape: q.sit.kind === 'tent' ? { loaf: 1, shut: 1, noHang: 1 } : q.sit.kind === 'cafe' ? cafePose(...Object.values(cafeSeat(q.sit, x)), q.id) : q.sit.kind === 'picnic' ? picnicPose(...Object.values(picnicSeat(q.sit, x)), q.id) : { sit: 1, turn: 0, noHang: 1 } });
    } else if (q.act) {
      const ap = actPose(q.act, tick);   // จิบชา/กินขนม ท่าเดียวกับเครื่องเขา
      drawCat2(c, x, y, SC, skin, T, { k: ap.k, shape: ap.shape, holdDraw: fullProp(ap.holdDraw, q.act.kind), holdBehind: ap.holdBehind });
    } else if (pose) {
      const ly = emoteLift(pose) * SC;
      head -= ly;
      drawCat2(c, x, y - ly, SC, skin, T, { k: pose.k, shape: { ...pose.shape, noHang: 9 } });
    } else drawCat2(c, x, y, SC, skin, T, { k: 1, shape: { turn: RUN_TURN * 0.6 * q.face, noHang: 1, armFar: 1, side: 1 } });   // side = ยืนหันข้างจากไฟล์มุมเฉียง V.3 (น้องส้มโมจิไม่ใส่ชุด · drawMojiSide)
  }
  c.restore();
  return head;
}
function drawPeer(c, q) {
  const skin = peerSkin(q), P = q.P, W = WORLD_OF[q.w], z = q.pot?.bub, x = q.x + q.ox, y0 = q.y + q.oy, y = y0 - (z?.h || 0), D = q.dir < 0 ? -1 : 1;   // y0 = ระดับจริง · y = ที่วาด (ลอยในฟองยักษ์)
  primeMojiOutfit(skin, c, SC0 * MOJI_RUN_SIZE.k);   // เพื่อนใส่ชุดที่มีท่าโมจิ: เตรียมภาพชุดทีละนิดแบบเดียวกับตัวเรา
  if (q.lift && q.w === 'town') { drawLiftBack(c, q.lift); if (liftHidden(q.lift)) return; }   // กำลังขึ้น/ลงระเบียงกังหัน: แสงบังตัวอยู่
  if (q.held && !inTunnel(q)) drawHeld(c, q.held, heldAt(q, q.pot?.s || 1), tick, q.act?.kind === 'floss');
  if (q.aura && !drawAura(c, x, y, q.aura)) q.aura = 0;   // เพิ่งเข้าปราสาท/ขึ้นลงชั้น (ชั้นหลัง)
  const landing = q.air ? floorIn(W, x, y0, 0.5, null, q.deck) : null;
  const floor = landing ? landing.y : y0;
  const up = Math.min(1, Math.max(0, floor - y) / 160);
  // แสง/เงาของฉาก (rim-light.js): เงาทอดแบบใหม่เปิดอยู่ = ไม่วาดวงรีเดิม (ไม่ซ้อนกัน)
  const lit = lightFxOn() && q.sit?.kind !== 'tent' ? sceneEnv() : null;
  const lounge = onCushion(q.sit) || !!q.slide;   // เลานจ์ใต้หลังคา/ชิงช้า/สไลเดอร์: เงาอยู่บนเบาะ ไม่มีเงาทอดบนถนน
  if (q.sit?.kind !== 'tent' && !lounge && !(lit && castOn())) {
    c.save();
    c.globalAlpha = 0.22 * (1 - up * 0.6);
    c.fillStyle = '#4A2A5A';
    const sw = 1 - up * 0.45;
    c.beginPath(); c.ellipse(x, floor + 3, 26 * SC / 1.4 * sw, 5.5 * sw, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  let head;
  c.save(); if (inTunnel(q)) clipBall(c);
  if (lit) {
    const B = Math.max(SC, SC0), box = { x0: x - 95 * B, x1: x + 95 * B, y0: y - 140 * B, y1: y + 16 * B };   // ตัวจิ๋ว: ของในมือเท่าเดิม กรอบไม่หดตาม
    const how = q.mv || q.air || P.squash > 0.05 || (z?.a > 0.1 && !q.sit && !q.act && !q.emId) ? 'run' : q.sit || q.act || q.emId || q.face < 0.98 ? 'pose' : 'stand';
    const hug = (how === 'pose' && q.emId === 'act') || (q.act && SC < SC0) || q.slide || /seesaw|tunnel/.test(q.sit?.kind) ? null : () => catBox(skin, how, x, q.sit && how !== 'run' ? y - seatUp(q) : y, D, SC, q.A, Math.abs(z?.tilt || 0) * 70 * SC);
    (realSun(lit) ? drawSunCat : drawWithRim)(c, box, (g) => { head = peerBody(g, q, skin, P, x, y, D); }, { hug, tall: 60 * SC, x, y: y - 30 * SC, neck: neckY(q, y), floor: lounge ? null : floor, feet: y, surf: surfClip(landing ? landing.s : q.on, floor, W.ground(x)), ...seatAt(x, y0, q.sit) }, { camX, camY, vw, H, ...lit });
  } else head = peerBody(c, q, skin, P, x, y, D);
  if (bubOn(z)) { wrapBub(c, q, z, x, y, q.pot.s, y - 122 * SC / SC0 - head); if (z.a) head = Math.min(head, y - (q.sit ? seatUp(q) + 118 * seatK(q) : 122 * q.pot.s)); }
  c.restore();
  if (q.aura) drawAura(c, x, y, q.aura, true);   // ออร่าชั้นหน้า: วงแสง + ดาวลอยรอบตัว
  if (q.act?.kind === 'snack' && q.w === 'lounge') drawSnackFlight(c, q.act, SNACK_POP, { x, y: y - 236 * U }, Math.max(U, 0.104 * SC0) * 1.3, tick);
  nameTag(c, x, head, q.name, q.m);
  // ป้ายกิจกรรมเหนือป้ายชื่อ (ผู้ใช้ 9 พ.ย.) · ฟองแชตอยู่เหนือสุด
  const st = peerStatus(q);
  let top = head - 13;
  if (st) { statusTag(c, x, head - 21, st); top = head - 33; }
  const b = bubbleOf(q.id);
  if (b) drawBubble(c, x, top, b);
}
const STATUS = { eat: 'กำลังกินสายไหม', slide: 'กำลังไถลสไลเดอร์', tea: 'กำลังจิบชา', snack: 'กำลังกินขนม', scope: 'กำลังส่องกล้องดูดาว', wish: 'กำลังขอพรดาวตก', photo: 'กำลังถ่ายรูป', chat: 'กำลังแชต' };
function peerStatus(q) {
  const k = (q.ac || '').replace(/\d+$/, '');
  if (STATUS[k]) return STATUS[k];
  if (q.sit?.kind === 'tent') return 'นอนพักในเต็นท์';
  return '';
}
/** ป้ายกิจกรรมเม็ดชมพูอ่อน จุดชมพูเต้น + จุดไข่ปลาวิ่ง "กำลังจิบชา..." */
function statusTag(c, x, y, text) {
  const now = performance.now(), dots = '.'.repeat(1 + (Math.floor(now / 420) % 3));
  c.save();
  c.font = '700 10px Mali, sans-serif';
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  const w = c.measureText(text + '...').width + 24;
  LABELS.add?.(x - w / 2, y - 8.5, w, 17);
  c.fillStyle = 'rgba(255,241,249,.94)';
  c.beginPath(); c.roundRect(x - w / 2, y - 8.5, w, 17, 8.5); c.fill();
  c.fillStyle = '#FF8FB8';
  c.beginPath(); c.arc(x - w / 2 + 9.5, y, 2.6 + Math.sin(now * 0.008) * 0.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#7A4BB8';
  c.fillText(text + dots, x - w / 2 + 16, y + 0.5);
  c.restore();
}
/**
 * ออร่าตอนเพิ่งเข้าปราสาท/ขึ้นลงชั้น (ผู้ใช้ 9 พ.ย.) ค้างราว 2.6 วิ
 *   ชั้นหลัง (front = false วาดก่อนตัว): แสงนวลทองชมพูรอบตัว + ลำแสงพุ่งขึ้นจากเท้า
 *   ชั้นหน้า (front = true วาดหลังตัว): วงแสงกระจายที่เท้า + ดาวระยิบลอยขึ้นรอบตัว
 *   คืน false = หมดเวลาแล้ว
 */
const AURA_MS = 2600;
function drawAura(c, x, y, t0, front = false) {
  const age = performance.now() - t0;
  if (age > AURA_MS) return false;
  const u = age / AURA_MS, a = Math.min(1, age / 220) * (1 - Math.max(0, (u - 0.6) / 0.4));
  c.save();
  if (!front) {
    const cy = y - 60, R = 92 + Math.sin(age * 0.006) * 5;
    const g = c.createRadialGradient(x, cy, 6, x, cy, R);
    g.addColorStop(0, `rgba(255,250,226,${(0.85 * a).toFixed(3)})`);
    g.addColorStop(0.4, `rgba(255,182,220,${(0.5 * a).toFixed(3)})`);
    g.addColorStop(1, 'rgba(196,160,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.ellipse(x, cy, R * 0.8, R, 0, 0, Math.PI * 2); c.fill();
    // ลำแสงพุ่งขึ้นจากเท้า (กว้างตรงเท้า จางขึ้นไปข้างบน)
    const h = 190 * Math.min(1, age / 500);
    const col = c.createLinearGradient(0, y, 0, y - h);
    col.addColorStop(0, `rgba(255,236,190,${(0.55 * a).toFixed(3)})`);
    col.addColorStop(1, 'rgba(255,214,240,0)');
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - 40, y + 2); c.lineTo(x - 22, y - h); c.lineTo(x + 22, y - h); c.lineTo(x + 40, y + 2); c.closePath(); c.fill();
  } else {
    if (age < 1100) {
      const v = age / 1100;
      c.globalAlpha = (1 - v) * 0.9;
      c.strokeStyle = '#FFE7A0';
      c.lineWidth = 3.4 * (1 - v) + 0.6;
      c.beginPath(); c.ellipse(x, y + 1, 18 + v * 70, 4.5 + v * 16, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#FFB3D2';
      c.lineWidth = 2 * (1 - v) + 0.4;
      c.beginPath(); c.ellipse(x, y + 1, 10 + v * 46, 2.5 + v * 10, 0, 0, Math.PI * 2); c.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const ph = (i * 0.29 + age / 1200) % 1;
      const side = i % 2 ? 1 : -1;
      const sx = x + side * (20 + (i % 4) * 9) + Math.sin(i * 2.1 + age * 0.003) * 6, sy = y - 8 - ph * 140;
      c.globalAlpha = a * Math.sin(ph * Math.PI);
      c.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 3 === 1 ? '#FFE48A' : '#FFB3D2';
      star(c, sx, sy, 3.2 + (i % 3) * 1.2, age * 0.004 + i); c.fill();
    }
  }
  c.restore();
  return true;
}
/** ฟองแชตของตัวเราเหนือหัว (ไม่มีป้ายชื่อ) */
function drawMyBubble(c) {
  const b = bubbleOf(onlineMe()?.id);
  if (!b) return;
  const z = potionBub(), top = (cat.sit ? cat.y - seatUp(cat) - (z.a ? 116 : 108) * seatK(cat) : cat.y - (124 + emoteLift(emotePose(tick)) * SC) * potionSize()) - z.h;
  drawBubble(c, cat.x, top, b);
}
/** ป้ายชื่อเหนือหัวแมวตัวอื่น — เม็ดโปร่ง ตัวหนังสือขาว (ไม่มีเส้นขอบ) · สมาชิกที่ห้องตรวจแล้ว = ม่วงเข้ม · ผู้มาเยือน = เทาม่วงอ่อน */
function nameTag(c, x, y, name, member = 0) {
  c.save();
  c.font = '700 10.5px Mali, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const w = c.measureText(name).width + 16;
  LABELS.add?.(x - w / 2, y - 9, w, 18);
  c.fillStyle = member ? 'rgba(74,42,120,.6)' : 'rgba(120,108,150,.42)';
  c.beginPath(); c.roundRect(x - w / 2, y - 9, w, 18, 9); c.fill();
  c.fillStyle = '#FFFFFF';
  c.fillText(name, x, y + 0.5);
  c.restore();
}
/** ป้าย "แมวในปราสาท N ตัว · ชั้นนี้ M" ใต้ป้ายโหมด (ต่อห้องได้เท่านั้น) */
let onlineTxt = null;
const FLOOR_NO = { hall: 1, lounge: 2, roof: 3 };
/** ตั้งข้อความเฉพาะตอนต่างจากเดิม — ข้อความเท่าเดิม = ไม่แตะ DOM (ไม่ต้องจัดหน้าใหม่) */
function setText(el, s) { if (el.textContent !== s) el.textContent = s; }
/** แชตได้ตรงนี้ไหม: ในปราสาท + บนถนนในเมือง (23 ธ.ค. 2026) · อยู่ในร้าน/บนเรือ = ปิดชั่วคราว (ห้องนับว่าไม่อยู่บนถนน) */
const chatHere = () => online() && (IN_CASTLE() || netWorld() === 'town');
/** อยู่ห้องเดียวกับคนอื่น (ป้ายจำนวน + รายชื่อ) — ในเมืองนับตอนอยู่ในร้าน/บนเรือด้วย */
const roomHere = () => online() && (IN_CASTLE() || WD === TOWN);
let netOn = null;
function paintOnline() {
  const on = chatHere(), inRoom = roomHere();
  paintMemBadge(inRoom);
  if (inRoom !== netOn) document.body.classList.toggle('net-on', netOn = inRoom);
  // เขียนลง DOM เฉพาะตอนข้อความเปลี่ยน (perf M4 · 4 ธ.ค. 2026) — เดิมเขียนทุกเฟรมแม้ข้อความเดิม
  setText($('cfTitle'), WD === TOWN ? 'แชตในเมือง' : 'แชตชั้นที่ ' + (FLOOR_NO[WD.id] || 1));
  let here = 1;
  if (on) for (const q of peers.values()) if (q.w === WD.id) here++;
  const rc = onlineRoom();
  const txt = on ? `${rc ? `ห้อง ${rc} · ` : ''}แมวในห้อง ${peers.size + 1} ตัว · อยู่ตรงนี้ ${here} ตัว` : '';
  if (txt === onlineTxt) return;
  onlineTxt = txt;
  $('onlineTag').classList.toggle('hidden', !on);
  $('onlineNum').textContent = txt;
  document.body.classList.toggle('chat-on', on);
  if (!on) closeChat();
  paintChat();
}
initChat({
  send: (k, v) => sendSay(k, v),
  canType: () => onlineMember(),
  floor: () => WD.id,
  toast: (t) => toast(t),
  desk: () => desk,
  report: (r) => sendReport({ ...r, device: navigator.userAgent.slice(0, 160) }),
});
// แชตเปิดอยู่ แตะฉาก = ปิดแชต (ไม่เดินไปตรงที่แตะ)
cv.addEventListener('pointerdown', (e) => { if (chatOpen()) { closeChat(); e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true });

// ── ตัวน้องบนเบาะนุ่ม / บนบันได (ผู้ใช้ 8 พ.ย.) ──
// เบาะ โซฟา ม้านั่งบุนวม คอนโด (พื้น soft) + นั่งบนเบาะในปราสาท: ลงพื้น/นั่ง/ก้าวเดิน = ตัวยุบลง (เตี้ยกว้าง) แล้วเด้งกลับแบบสปริง ยืนนิ่งจมเบาะนิดหน่อย
const soft = { dy: 0, v: 0 };
const IN_CASTLE = () => WD === HALL || WD === LOUNGE || WD === ROOF;
const softSeat = (p) => (IN_CASTLE() || IN_HOME()) && (p.kind === 'bench' || p.kind === 'cushion' || p.kind === 'tent' || p.kind === 'bed');
/** ท่านอนหมอบหลับ (เต็นท์ชั้น 2 · เตียงในบ้าน) */
function lying(p) { return p?.kind === 'tent' || p?.kind === 'bed'; }
function softKick(f) { soft.v += Math.min(3.4, 0.8 + Math.abs(f) * 0.3); }
function stepSoft(dt) {
  const on = (cat.P.onGround && cat.on?.soft) || (cat.sit && softSeat(cat.sit));
  if (!on || (bubbled() && !cat.sit)) { soft.dy *= 0.6; soft.v = 0; if (Math.abs(soft.dy) < 0.05) soft.dy = 0; return; }
  soft.v += (-0.22 * (soft.dy - 1.4) - 0.15 * soft.v) * dt;
  soft.dy += soft.v * dt;
}
// บนบันได: ขั้นแคบกว่าระยะเท้าสองข้าง — ยืนนิ่ง = ตัวอยู่กลางระหว่างขั้นใต้เท้าสองข้าง ยกเท้าข้างขั้นบน เหยียดเท้าข้างขั้นล่าง ให้แตะผิวขั้นของตัวเองพอดี
//   ทุกท่าบนบันได (เดิน/ยืน/ทำท่า) ตัดภาพตามโครงขั้น: ส่วนที่จมใต้ผิวขั้นถูกซ่อน ขาไม่ทะลุพื้นขั้น
let stance = null;
const STAIRS_X0 = (s) => s.pts[0][0] + 14;   // จุดเริ่มขั้นแรก (stairsSurface เริ่มก่อนขั้นแรก 14)
function stairsStance(s) {
  const FU = SC * CAT2_UNIT, f = 80 * FU, x0 = STAIRS_X0(s);   // เท้าห่างกลางตัว ±85 หน่วยไฟล์ (หันเฉียงแคบลงนิด)
  const lo = stairsTread(x0, cat.x - f), hi = stairsTread(x0, cat.x + f);   // บันไดขึ้นทางขวาเสมอ
  if (lo - hi < 0.5) return null;
  const half = Math.min(52, (lo - hi) / 2 / FU);
  const up = cat.dir < 0 ? 'liftL' : 'liftR', dn = cat.dir < 0 ? 'liftR' : 'liftL';   // หันซ้าย = กลับภาพ เท้าซ้ายในไฟล์อยู่ขวาจอ
  return { y: (lo + hi) / 2, lift: { [up]: half, [dn]: -half } };
}
// ── เบาะ/โซฟายุบตามตัว (ผู้ใช้ 15 พ.ย. 2026 "กระโดดลงเบาะนุ่ม ๆ อยากให้พื้นเบาะยุบตามด้วย") ──
// ภาพเบาะวาดไว้นิ่ง (แคช) — ยุบด้วยการดัดภาพที่วาดแล้วตรงใต้ตัว: ตัดเป็นแถบแนวตั้งบาง ๆ แต่ละแถบดันผิวเบาะลงตามโค้ง cos² (ลึกสุดกลางตัว จางหายที่ขอบ)
//   ส่วนเหนือผิวเบาะ (พนักพิง/ผนัง) ยืดลงตามนิดเดียว · ส่วนใต้ผิวหดลง ขอบล่างเบาะอยู่ที่เดิม · ทำก่อนวาดตัวน้อง ตัวน้องเลยไม่ถูกดัด
// ลึก = soft.dy ตัวเดียวกับที่ตัวน้องจม (สปริงตอนลงจอด/นั่ง/ก้าว) · ชั้นคอนโดชั้น 2 ยุบเองอยู่แล้ว (condoBounce) ไม่ซ้ำ
let dentCv = null;
function dentSeat(c, foot, d) {
  if (d < 0.25) return;
  if (WD === LOUNGE && /^condo:/.test(cat.on?.id || '')) return;
  if (cat.sit?.kind === 'tent') return;   // นอนในเต็นท์: พื้นเต็นท์ไม่ใช่เบาะ
  const M = c.getTransform(), k = M.a;
  const R = 44 * SC / 1.4, UP = 26, DN = 16;   // ครึ่งความกว้างรอยยุบ · ส่วนเหนือ/ใต้ผิวเบาะที่ดัดตาม (หน่วยโลก)
  const cv = c.canvas;
  const x0 = Math.max(0, Math.floor(M.a * (cat.x - R) + M.e)), x1 = Math.min(cv.width, Math.ceil(M.a * (cat.x + R) + M.e));
  const yT = Math.max(0, Math.floor(M.d * (foot - UP) + M.f)), yB = Math.min(cv.height, Math.ceil(M.d * (foot + DN) + M.f));
  const yF = M.d * foot + M.f;
  const w = x1 - x0, h = yB - yT;
  if (w < 4 || h < 4 || yF <= yT || yF >= yB) return;
  dentCv ||= document.createElement('canvas');
  if (dentCv.width < w || dentCv.height < h) { dentCv.width = Math.max(dentCv.width, w); dentCv.height = Math.max(dentCv.height, h); }
  const g = dentCv.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.drawImage(cv, x0, yT, w, h, 0, 0, w, h);
  const fy = yF - yT, cx = M.a * cat.x + M.e, Rd = R * k, SL = 3;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (let sx = 0; sx < w; sx += SL) {
    const sw = Math.min(SL, w - sx);
    const t = (x0 + sx + sw / 2 - cx) / Rd;
    if (Math.abs(t) >= 1) continue;
    const dd = Math.min(fy * 0.5, (h - fy) * 0.6, 1.3 * d * k * Math.cos(t * Math.PI / 2) ** 2);   // ลึกกว่าตัวจมนิด เห็นรอยยุบชัด (กลางรอยตัวน้องบังอยู่)
    if (dd < 0.3) continue;
    c.drawImage(dentCv, sx, 0, sw, fy, x0 + sx, yT, sw, fy + dd);
    c.drawImage(dentCv, sx, fy, sw, h - fy, x0 + sx, yT + fy + dd, sw, h - fy - dd);
  }
  c.restore();
}
// ประกาย/ของโปรยจากชุด S ไหลออกแล้วไหลเลย (ผู้ใช้ 15 พ.ย.): ตอนตัวน้องยุบ-เด้งบนเบาะ เม็ดไม่ยุบ-เด้งตาม — วาดด้วยกรอบก่อนยุบ (trailM)
let trailM = null;
/** กลับภาพตามทิศที่หัน — หันกลับพลิกทันที (ผู้ใช้ 30 พ.ย. เอาท่าบีบตัวแคบตอนพลิกตัวออก) */
function faceFlip(c, x) {
  if (cat.dir < 0) { c.translate(2 * x, 0); c.scale(-1, 1); }
}
function paintTrail(c, r, x) {
  if (!r || !(r.parts || r.ribbon)) return;
  c.save();
  if (trailM) { c.setTransform(trailM); if (cat.dir < 0) { c.translate(2 * x, 0); c.scale(-1, 1); } }
  drawTrail(c, r.parts, x, SC, r.ribbon);
  c.restore();
}
function drawCat(c) {
  const st = cat.P.onGround && cat.on && !hov && /stairs/.test(cat.on.id) ? cat.on : null;
  stance = st && !cat.moving && !cat.sit && !act ? stairsStance(st) : null;
  const d = soft.dy;
  // รอยยุบเบาะ: ก๊อปพิกเซลฉากจากผืนที่วาดอยู่ — วาดผ่านแสงขอบ (ผืนแยกว่าง) ทำไม่ได้ → drawCatRim ทำบนฉากจริงก่อนแล้ว (noFloorShadow)
  if (!st && d && !noFloorShadow) dentSeat(c, (cat.sit ? cat.y - (cat.sit.sitDy ?? 22) : cat.y) + hov, d);
  if (!st && !d) { drawCatBody(c); return; }
  c.save();
  if (st) {
    const p = new Path2D(), xL = cat.x - 90, xR = cat.x + 90;
    p.moveTo(xL, cat.y - 400); p.lineTo(xR, cat.y - 400);
    stairsProfilePath(p, STAIRS_X0(st), xL, xR, 1.5);
    p.closePath();
    c.clip(p);
  }
  if (d) {
    const foot = cat.sit ? cat.y - seatUp(cat) : cat.y, q = d * 0.016;
    trailM = c.getTransform();
    c.translate(cat.x, foot + d); c.scale(1 + q * 0.55, 1 - q); c.translate(-cat.x, -foot);
  }
  drawCatBody(c);
  trailM = null;
  c.restore();
}
let noFloorShadow = false;   // วาดตัวลงผืนแยกเพื่อทำแสงขอบ (rim-light.js) = เงาพื้นวาดแยกบนฉากแล้ว ไม่ให้โดนแสงขอบ
function drawCatBody(c) {
  const skin = townSkin();
  primeMojiOutfit(skin, c, SC0 * MOJI_RUN_SIZE.k);   // ชุดที่มีท่าวิ่งใหม่: เตรียมภาพตั้งแต่ยังยืนอยู่ ก้าวแรกไม่สะดุด
  const x = cat.x;
  const float = floaty(), P = float ? floatPose(cat.P, cat.y, 0) : cat.P;   // ในฟองยักษ์ = ท่าลอยตัว
  // เงาตกบนผิวใต้ตัว (ถนน หลังคา ชั้นคอนโด ...) — ยิ่งลอยสูงยิ่งเล็กและจาง (กระโดด หรือท่าที่ลอยตัว)
  const floor = cat.P.onGround ? cat.y + hov : floorAt(x, cat.y + hov, 0.5).y;
  const up = Math.min(1, (floor - cat.y + (cat.moving || cat.sit ? 0 : emoteLift(emotePose(tick)) * SC)) / 160);
  if (!onCushion(cat.sit) && !noFloorShadow && !slide) {
    c.save();
    c.globalAlpha = 0.22 * (1 - up * 0.6);
    c.fillStyle = '#4A2A5A';
    const sw = 1 - up * 0.45;
    c.beginPath(); c.ellipse(x, floor + 3, 26 * SC / 1.4 * sw, 5.5 * sw, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  if (slide) { rideCat(c, cat, x, 1, skin, tick, heldOpt()); return; }
  // เดิน / ลอยกลางอากาศ / ยังตัวแบนจากการลงพื้น = ท่าวิ่งของเกม (มีท่าถีบ ลอย ร่วง ลงพื้นครบ)
  if (float || cat.moving || !P.onGround || P.squash > 0.05) {
    trailMark(cat.A);
    const r = stepAnim(cat.A, P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: SC, stand: !cat.moving && !float, sole: float ? null : runSole(skin, !!heldFlower) });   // sole = เท้าแตะพื้นเท่าท่ายืน (ลอยในฟอง = เด้งแบบเดิม)
    trailWorld(cat.A, r, cat.dir < 0 ? -1 : 1);
    c.save();
    faceFlip(c, x);   // หันซ้าย = กลับภาพท่าวิ่ง (ท่าวิ่งวาดหันขวา)
    // ประกาย/ของโปรยจากชุดระดับ S (TRAIL) — ค้างอยู่ในฉาก (trailWorld) น้องเดิน/กระโดดผ่านไป เม็ดไม่ตาม
    paintTrail(c, r, x);
    leanIn(c, potionBub(), x, cat.y, cat.dir);
    drawCat2Run(c, x, cat.y, SC, skin, tick, { ...r, parts: null, ribbon: null }, heldOpt());
    c.restore();
  } else {
    // หยุดแล้ว: ประกายชุดที่ปล่อยไว้ร่วงต่อจนหมด (dead = หยุดปล่อยเม็ดใหม่) แล้วค่อยล้างตัวคุมท่า — เริ่มเดินใหม่ท่าไม่ค้างกลางก้าว
    let trail = null;
    if (cat.A.parts?.length || cat.A.ribbon?.length) {
      trailMark(cat.A);
      trail = stepAnim(cat.A, P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: SC, dead: true });
      trailWorld(cat.A, trail, cat.dir < 0 ? -1 : 1);
    }
    else cat.A = createRunAnim();
    if (onRide(cat) || inTunnel(cat)) { rideCat(c, cat, x, cat.dir, skin, tick, heldOpt(), cafeHop()); return; }
    // ท่าทางที่เลือกจากแผง (ท่าหน้าแรก / ท่าแอ็คสกิน S) — หันหน้าตรงแบบหน้าแรก · ท่าที่ลอยยกเท้าขึ้นทั้งตัว
    const em = cat.sit || act ? null : emotePose(tick);
    // ท่ายืนวาดหันขวา หางอยู่ซ้าย — หันซ้าย = กลับภาพทั้งตัว หางจึงอยู่ฝั่งตรงข้ามหน้าเสมอ (ผู้ใช้ 28 ต.ค.)
    // (เดิมใช้ turn ติดลบ หน้าหันซ้ายแต่หางค้างฝั่งซ้าย) · ท่าทางก็กลับภาพตาม ไม่สลับฝั่งหางตอนเริ่มท่า
    c.save();
    faceFlip(c, x);
    paintTrail(c, trail, x);
    if (!cat.sit) leanIn(c, potionBub(), x, cat.y, cat.dir);
    // noHang = ไม่มีของประกอบฉากห้อยด้านหลัง (พวงมาลัยยาวของชุดสไบไทย) — ค่าสูงไว้ให้ยังเกิน 0.5 ตอนท่าค่อย ๆ คลาย (คูณ k)
    if (act && !cat.sit) {
      const ap = actPose(act, tick);   // ถือถ้วยชา/ขนมสองมือ (castle-acts.js)
      drawCat2(c, x, cat.y, SC, skin, tick, { k: ap.k, shape: ap.shape, holdDraw: fullProp(ap.holdDraw, act.kind), holdBehind: ap.holdBehind });
    } else if (em) drawCat2(c, x, cat.y - emoteLift(em) * SC, SC, skin, tick, { k: em.k, shape: { ...em.shape, noHang: 9 }, ...heldOpt() });
    else {
      // armFar: หันเฉียงตอนยืนนิ่ง แขนฝั่งไกลไม่หดจนดูเหมือนข้อมือพับ (ผู้ใช้ 8 พ.ย.) · เต็นท์ชั้น 2 = หมอบหลับในเต็นท์
      const shape = lying(cat.sit) ? { loaf: 1, shut: 1, noHang: 1 }
        : cat.sit?.kind === 'cafe' ? cafePose(...Object.values(cafeSeat(cat.sit, cat.x)))   // นั่งโต๊ะอาหาร: หันเข้าหาโต๊ะ + ท่ากิน
        : cat.sit?.kind === 'picnic' ? picnicPose(...Object.values(picnicSeat(cat.sit, cat.x)))
        : cat.sit ? { sit: 1, turn: 0, noHang: 1 } : { turn: RUN_TURN * 0.6 * cat.face, noHang: 1, armFar: 1, side: stance ? 0 : 1, sideFace: 1, ...stance?.lift };   // side = ยืนนิ่งหันข้างจากไฟล์มุมเฉียง V.3 (ผู้ใช้ 19 ธ.ค. · น้องส้มโมจิไม่ใส่ชุด · ยืนคร่อมบันไดใช้ตัววาดเดิม)   // stance = ยืนคร่อมขั้นบันได
      // นั่งม้านั่ง = บนเบาะ
      const y = !cat.sit ? (stance ? stance.y : cat.y) : cat.y - seatUp(cat) + cafeHop();   // sitDy = เบาะ/เต็นท์ในปราสาท
      drawCat2(c, x, y, SC, skin, tick, { k: 1, shape, ...heldOpt() });
    }
    c.restore();
  }
}

/**
 * นั่งชิงช้า/เก้าอี้ไข่ใต้ต้นคูน (ผู้ใช้ 24 ธ.ค. 2026): หมุนทั้งตัวรอบจุดแขวนไปกับที่นั่ง — ใช้ทั้งตัวเราและเพื่อน
 *   หัวเอียงตามแรงเหวี่ยงช้ากว่าตัวนิด · หูลู่ลมตอนแกว่งแรง · สุดทางอ้าปากหัวเราะคิกเบา ๆ
 */
/** มุมชิงช้าของที่นั่งนี้ (ชิงช้าใต้ต้นคูน/เก้าอี้ไข่ · ชิงช้าหูเหมียวคู่ในลานเครื่องเล่น) */
const seatSwing = (seat, x) => (seat.id === 'swingset' ? landSwing(x, tick) : swingAt(seat.id, tick));
/**
 * น้องบนเครื่องเล่นที่ขยับเอง (q = ตัวเราหรือเพื่อน) — ชิงช้า · กระดานหก · อุโมงค์ไหมพรม · สไลเดอร์ · คืนระดับหัว (ป้ายชื่อเพื่อน)
 */
// ── ฟองอากาศยักษ์ (น้ำยาเหมียวฟองสบู่ · town/potion/bubble.js · ผู้ใช้ 25 ธ.ค. 2026) ──
//   ตำแหน่งจริงของน้องไม่เปลี่ยน แค่ยกภาพขึ้น z.h ตอนวาด · ฟองวาดทับหน้าตัวเสมอ ทุกท่า ทุกที่นั่ง ทุกเครื่องเล่น
let hov = 0;                  // ระหว่างวาดตัวเรา: cat.y ถูกยกขึ้นอยู่เท่านี้ (นอกช่วงวาด = 0)
const bubOn = (z) => !!z && (z.a > 0 || z.pop > 0 || z.h > 0);
/** ในฟอง = วิ่งสโลว์โมชันตลอดเวลา ทั้งลอยนิ่ง เคลื่อนที่ และดีดตัวขึ้น (ผู้ใช้ 25 ธ.ค.) — ขณะนั่ง/ทำท่า/กิน ใช้ท่านั้นตามเดิม */
const floaty = () => { const z = potionBub(); return (z.a > 0.1 || z.h > 5) && !cat.sit && !act && !slide && !emotePose(tick); };
const SLOWMO = 3.06 / 28;   // หนึ่งจังหวะขา (มี 4) = 28 เฟรม → ครบรอบราว 1.9 วินาที (ผู้ใช้ 25 ธ.ค. "สโลว์กว่านี้" จากเดิม 16)
const floatPose = (P, y, off) => ({ ...P, y, onGround: true, jumps: 0, squash: 0, vy: 0, runPhase: (tick + off) * SLOWMO });
/** น้องเอนตัวตามทางที่ลอย (เรียกหลังกลับภาพแล้ว) */
function leanIn(c, z, x, y, dir) {
  if (!z?.tilt) return;
  const my = y - BUB.mid * SC / SC0;
  c.translate(x, my); c.rotate(dir < 0 ? -z.tilt : z.tilt); c.translate(-x, -my);
}
/**
 * ฟองป่องได้แค่ไหนตอนนั่ง (จากกลางฟองที่สูงกว่าเบาะ 42·s) — ก้นฟองแบนวางบนที่นั่ง · ขอบไข่/โต๊ะ/พนัก/หัวปลากระดานหก ดันข้าง
 *   ไม่แคบกว่าตัวน้อง (หนวด ±29·s) · ฟองใหญ่กว่าเก้าอี้ไข่มาก (ตัวปกติ/ยักษ์) = คลุมอยู่หน้าไข่ทั้งใบ ไม่บีบข้าง (ขอบไข่ไม่วาดทับ — eggOver)
 */
function bubRoom(q, s, gap) {
  const S = q.sit, o = { b: 42 * s + gap }, x = q.x + (q.ox || 0), side = (d, v) => { o[d > 0 ? 'r' : 'l'] = Math.max(30 * s, v); };
  if (!S) return o;   // ไถลสไลเดอร์
  if (S.kind === 'cafe') side(cafeSeat(S, x).si ? -1 : 1, 24);
  else if (S.id === 'picTable') side(picnicSeat(S, x).si & 1 ? -1 : 1, 26);
  else if (S.id === 'picEgg') { if (!eggOver(q)) { side(-1, 34); side(1, 29); } }
  else if (S.kind === 'armchair') { side(-1, 46); side(1, 46); }
  else if (S.kind === 'seesaw') side(seesawSeat(x).dir, 34);
  return o;
}
/** ตัว/ฟองใหญ่กว่าช่องเก้าอี้ไข่: อยู่หน้าไข่ทั้งใบ ขอบไข่ข้างใกล้ตาไม่ต้องบังตัว */
const eggOver = (q) => seatK(q) > 1.2 || (bubOn((q === cat ? potionBub() : q.pot?.bub) || {}) && seatK(q) > 0.75);
/** วาดฟองรอบตัว q (x, y = จุดที่วาดตัวจริง · ly = ท่าที่ยกตัวลอย) */
function wrapBub(c, q, z, x, y, s, ly = 0) {
  if (!z.a && !z.pop) return;
  const sl = q === cat ? slide : q.slide, r = sl || onRide(q) || inTunnel(q) ? q.rideAt : null, sit = !r && q.sit;
  const bx = r ? r.x + Math.sin(r.a) * 42 * seatK(q) : x, by = r ? r.y - Math.cos(r.a) * 42 * seatK(q) : sit ? y - seatUp(q) - 42 * seatK(q) : y - BUB.mid * s - ly;
  c.save();
  if (sl && !onBed(sl)) clipArch(c);
  c.globalAlpha *= 1 - 0.14 * sky().night;
  drawBub(c, z, bx, by, s, r || sit ? bubRoom(q, s, r ? 1 : z.h + 1) : null, r ? r.a : 0);
  c.restore();
}
function rideCat(c, q, x, dir, skin, T, opt, hop = 0) {
  const sl = q === cat ? slide : q.slide;
  let px, py, a, fl = dir < 0 ? -1 : 1, shape;
  if (sl) {   // นั่งไถล: เอนตามความชัน หูลู่ อ้าปากดีใจ
    const s = slideAt(sl.t, sl.from), w = Math.min(1, s.v / 4);
    px = s.x; py = s.y + 4; a = s.a * 0.72; fl = 1; shape = { sit: 1, turn: 0, noHang: 1, mood: 'happy', tilt: -0.1 * w, ear: 0.1 + 0.2 * w, mouth: 0.2 + 0.35 * w };
  } else if (q.sit.kind === 'swing') { q.rideAt = swingCat(c, q.sit, x, dir, skin, T, opt, hop); return q.y - q.sit.sitDy - 104 * seatK(q); }
  else if (q.sit.kind === 'seesaw') {   // กระดานหก: ตัวเอียงตามไม้ครึ่งหนึ่ง · ลอยขึ้นสูง = หูลู่ + ยิ้มอ้าปาก
    const s = seesawSeat(x), v = Math.max(-1, Math.min(1, s.vy * 60)), up = Math.max(0, -v);
    px = s.x; py = s.y; a = s.a * 0.75; fl = s.dir; shape = { sit: 1, turn: 0, noHang: 1, mood: 'happy', tilt: -s.a * fl * 0.5 + v * 0.05, ear: 0.24 * up, mouth: Math.min(0.55, up * 0.7) };
  } else {   // อุโมงค์ไหมพรม: ซ่อนแอบหลังลูกไหมแล้วโผล่มาจ๊ะเอ๋
    const s = tunnelPose(tick - (q.sitT ?? tick));
    px = x + s.dx; py = q.y - q.sit.sitDy + s.hop; a = s.tilt; fl = s.boo ? -s.side : fl; shape = { sit: 1, turn: 0, noHang: 1, mood: 'happy', mouth: s.boo ? 0.5 : 0 };
  }
  c.save(); if (sl && !onBed(sl)) clipArch(c);
  c.translate(px, py + hop); c.rotate(a); if (fl < 0) c.scale(-1, 1);
  drawCat2(c, 0, 0, SC, skin, T, { k: 1, shape, ...opt });
  c.restore();
  q.rideAt = { x: px, y: py + hop, a };
  return py - 104 * seatK(q);
}
function swingCat(c, seat, x, dir, skin, T, opt, hop = 0) {
  const { px, py, a, v, L, amp } = seatSwing(seat, x), fl = dir < 0 ? -1 : 1, peak = amp > 0.3 ? Math.max(0, Math.abs(a) / 0.1 - 0.78) * 4 : 0;
  c.save(); c.translate(px, py); c.rotate(a); c.translate(x - px, L + 2 + hop); if (fl < 0) c.scale(-1, 1);
  drawCat2(c, 0, 0, SC, skin, T, { k: 1, shape: { sit: 1, turn: 0, noHang: 1, mood: 'happy', tilt: v * fl * 0.9, ear: Math.min(0.3, amp * 0.3), mouth: Math.min(0.5, peak * 0.5) }, ...opt });
  c.restore();
  const dx = x - px, dy = L + 2 + hop, ca = Math.cos(a), sa = Math.sin(a);
  return { x: px + dx * ca - dy * sa, y: py + dx * sa + dy * ca, a };
}
/** ที่นั่งที่เงาอยู่บนเบาะ (ไม่ทอดลงพื้น): เลานจ์ร้านอัปเกรด · ชิงช้า/เก้าอี้ไข่ · เบาะโต๊ะกลมปิกนิก */
const onCushion = (s) => s?.kind === 'armchair' || s?.kind === 'swing' || s?.id === 'picTable' || s?.kind === 'seesaw' || s?.kind === 'tunnel';
/** ลูกแมวในห้องเลี้ยงน้อง (home-cats.js): แสงขอบ + เงาทอดแบบเดียวกับตัวเรา — ตัวน้องสูงราว 330·k (หน่วยชีบิ) คางที่ −116·k */
function kitLit() {
  if (!lightFxOn()) return null;
  const E = sceneEnv();
  if (!E) return null;
  return {
    cast: castOn(),
    draw(c, k, ground, fn) {
      const s = k.k, box = { x0: k.x - 240 * s, x1: k.x + 240 * s, y0: k.y - 460 * s, y1: k.y + 40 * s };
      // เงาต้องตกบนของจริง (ผู้ใช้ 16 พ.ย.): นั่งบนที่นอน/คอนโด/ชั้น/ม้านั่ง = เงาอยู่แค่บนเบาะใต้ตัว (กว้างราวเบาะ 28 หน่วยต่อข้าง)
      //   กระโดดข้ามระหว่างที่สูง = ใต้ตัวไม่มีพื้น → ไม่มีเงาทอด · บนพื้นห้อง = ทอดยาวตามปกติ
      const high = ground < GY - 6;
      const floor = high && k.st === 'hop' ? null : ground;
      const surf = high && floor != null ? { pts: [[k.x - 28, ground], [k.x + 28, ground]], depth: 10 } : null;
      drawWithRim(c, box, fn, { x: k.x, y: k.y - 120 * s, neck: k.y - 116 * s, floor, feet: k.y, surf, gain: 1.6, tint: 0.55 }, { camX, camY, vw, H, ...E });   // ตัวเล็ก ขนอ่อน = แรงขึ้น + ย้อมสีแสง (ผู้ใช้ 16 พ.ย.)
    },
  };
}
/** เพิ่งนั่งเก้าอี้โต๊ะอาหาร/เลานจ์: กระโดดขึ้นจากพื้นโค้งนิดเดียว (ราว 0.3 วิ) */
function cafeHop() {
  const u = hopSeat(cat.sit) ? (tick - (cat.sitT ?? -99)) / 17 : 1;
  return u >= 1 || u < 0 ? 0 : (seatUp(cat) + (cat.sitLow || 0)) * (1 - u) * (1 - u) - Math.sin(u * Math.PI) * 13;
}
/** น้องตัวหลัก: ฉากมีชั้นแสง + แสงไม่ปิด = แสงขอบ/เงาทอด */
function drawMe(c) {
  if (lift) { drawLiftBack(c, lift); if (liftHidden(lift)) return; }   // ออร่ากังหัน: แสงบังตัวอยู่ ไม่ต้องวาดตัว
  drawPotionFx(c, true, camX, camX + vw);   // ฝุ่นดาว/ฟองสบู่ชั้นหลังตัว
  if (!inTunnel(cat)) drawHeld(c, held, heldAt(cat, potionSize()), tick, act?.kind === 'floss');   // สายไหม/ลูกโป่งที่ถือ: อยู่หลังตัว ไม่บังหน้า
  const z = potionBub(), y = cat.y, s = potionSize(), paint = () => { if (lightFxOn() && sceneEnv()) drawCatRim(c); else drawCat(c); };
  c.save(); if (inTunnel(cat)) clipBall(c);   // แอบในลูกไหมพรม: ทั้งตัว แสงขอบ และฟอง ไม่โผล่พ้นขอบลูก
  if (!bubOn(z)) sized(s, paint);
  else {
    hov = z.h; cat.y = y - hov;
    try { sized(s, paint); wrapBub(c, cat, z, cat.x, cat.y + (cat.sit ? cafeHop() : 0), s, cat.sit || cat.moving || act ? 0 : emoteLift(emotePose(tick)) * SC * s); }
    finally { cat.y = y; hov = 0; }
  }
  c.restore();
  drawPotionFx(c, false, camX, camX + vw);
}
/** น้องตัวหลัก + แสงขอบ (rim-light.js): เงาพื้นวาดบนฉากก่อน แล้วตัววาดลงผืนแยก ใส่ขอบสว่างฝั่งที่หันหาแสง */
/**
 * ผิวที่ยืนอยู่ → กรอบตัดเงาทอด (rim-light.js at.surf) — ยืนบนของ = เงาอยู่แค่บนชิ้นนั้น ไม่ลอยเลยขอบ (ผู้ใช้ 16 พ.ย.)
 * null = พื้นห้อง/ถนน (ไม่ตัด) · y1 = เงาเลื่อนลงหน้าชิ้นได้ไม่เกิน 14 หน่วย
 */
// ตัดตามเส้นผิวจริง (s.pts — หมวกเห็ดโค้ง บันไดลาด) ลงมาหนา 14 หน่วย · ผิวระดับพื้น (พรม) = ไม่ตัด
/** นั่งบนเบาะ/โซฟาในปราสาทชั้น 1–2 (แสงในห้องแบบใหม่): เงาใต้ตัวอยู่บนเบาะ ไม่หล่นไปบนพื้นข้างล่าง · null = ไม่ได้นั่ง/ฉากอื่น */
function seatAt(x, y, sit) {
  if (!sit || !roomLightOn() || (WD !== HALL && WD !== LOUNGE)) return null;
  const f = y - (sit.sitDy ?? 22);
  return { y: f - 30 * SC, neck: f - 25 * SC, floor: f, feet: f, surf: { pts: [[x - 40, f], [x + 40, f]], depth: 9 } };
}
const surfClip = (s, floor, gy) => (s && s.pts && floor < gy - 4 ? { pts: s.pts.map(([x, y]) => [x, y + (s.dy || 0)]), depth: 14 } : null);
/** เส้นคอของแสงขอบ (หัว = แถบบาง · ตัว = แถบหนา) — นั่งบนที่สูงต้องนับจากเบาะ ไม่งั้นเส้นแบ่งไปตัดกลางต้นขา */
const neckY = (q, y) => (q.sit ? y - seatUp(q) : y) - 25 * SC;
function drawCatRim(c, hop = null, over = null) {   // hop = กำลังกระโดดขึ้น/ลงเรือ (pathAt): พื้นใต้ตัวคือฝั่ง/ไม้ที่ยื่น ไม่ใช่ผิวของเมือง · over = วาดเรือคั่นระหว่างเงากับตัว
  const gy = cat.y + hov, floor = hop ? hop.floor : cat.P.onGround ? gy : floorAt(cat.x, gy, 0.5).y;   // gy = ระดับจริง (ในฟองยักษ์ภาพถูกยกขึ้น)
  const surf = hop ? null : surfClip(cat.P.onGround ? cat.on : floorAt(cat.x, gy, 0.5).s, floor, WD.ground(cat.x));
  const up = Math.min(1, (floor - cat.y) / 160), sw = 1 - up * 0.45;
  // เบาะ/โซฟายุบตามตัว (ผู้ใช้ 16 พ.ย.: "โซฟากับเบาะไม่ยุบตาม") — ดัดพิกเซลฉากจริงก่อน (ลำดับเดิม: รอยยุบ → เงา → ตัว) แล้วค่อยวาดตัวลงผืนแยก
  const onStairs = cat.P.onGround && cat.on && !hov && /stairs/.test(cat.on.id);
  if (!onStairs && soft.dy) dentSeat(c, cat.sit ? gy - (cat.sit.sitDy ?? 22) : gy, soft.dy);
  const lounge = onCushion(cat.sit) || !!slide;   // เก้าอี้เลานจ์/ชิงช้า/สไลเดอร์: เงาอยู่บนเบาะ ไม่มีเงาทอดบนถนน
  if (!castOn() && !lounge) {   // เงาแบบใหม่ปิดอยู่ = ใช้เงาวงรีเดิม · เปิด = เงาทอดจากรูปตัวแทน (ห้ามมีสองอันซ้อนกัน)
    c.save();
    c.globalAlpha = 0.22 * (1 - up * 0.6); c.fillStyle = '#4A2A5A';
    c.beginPath(); c.ellipse(cat.x, floor + 3, 26 * SC / 1.4 * sw, 5.5 * sw, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  // ตัวน้องสูงราว 60·SC (เท้า → ปลายหู) · กรอบเผื่อท่าลอย/ของบนหัว · คอ ≈ 25·SC เหนือเท้า (หัว = แถบแสงบางกว่า)
  const B = Math.max(SC, SC0), box = { x0: cat.x - 95 * B, x1: cat.x + 95 * B, y0: cat.y - 140 * B, y1: cat.y + 16 * B };   // ตัวจิ๋ว: ของในมือเท่าเดิม กรอบไม่หดตาม
  // กรอบพอดีตัว (rim-light.js at.fit · perf 4 ธ.ค.): แสงขอบทาสีแค่ในกรอบนี้ ภาพเท่าเดิม — ใช้เฉพาะท่าที่วัดขอบเขตแล้ว
  //   น้องส้มโมจิ ไม่ใส่ชุด ไม่ถือของ ไม่นั่ง ไม่ทำท่าทาง ไม่อยู่บนบันได เท้าติดพื้น (ยืน/เดิน/วิ่ง) · วัด 1,100 เฟรม: ตัวกว้าง ±48·SC สูง 67·SC ใต้เท้า 2·SC
  //   กรอบ = ±60·SC · สูง 80·SC · ใต้เท้า 8·SC (เผื่อราว 20%) · ท่าอื่น = ทั้งกรอบแบบเดิม
  const sk = townSkin();
  //   แสงแบบใหม่ (sun-light.js) ใช้ at.hug = กรอบพอดีตัวของทุกชุดทุกท่า (cat-box.js) · ยืนคร่อมขั้นบันได/ถือดอกไม้/ท่าประจำชุด (ของพุ่งไกล) = ทั้งผืน
  const em = emotePose(tick), how = cat.moving || !cat.P.onGround || cat.P.squash > 0.05 || floaty() ? 'run' : cat.sit || act || cat.face < 0.98 || em ? 'pose' : 'stand';
  const hug = heldFlower || em?.big || (act && SC < SC0) || slide || /seesaw|tunnel/.test(cat.sit?.kind) || (onStairs && how !== 'run') ? null
    : () => catBox(sk, how, cat.x, cat.sit && how !== 'run' ? cat.y - seatUp(cat, cat.sit.kind === 'box' ? 2 : 22) : cat.y, cat.dir < 0 ? -1 : 1, SC, cat.A, Math.abs(soft.dy) * 3.2 + Math.abs(potionBub().tilt) * 70 * SC);
  const plain = !hov && !potionBub().tilt && sk.moji && sk.id === 'orange' && !sk.age && (!sk.outfit || sk.outfit.id === 'none') && !heldFlower && !act && !cat.sit && !onStairs && cat.P.onGround && !em
    && !(cat.A.parts?.length || cat.A.ribbon?.length);
  const fit = plain ? { x0: cat.x - 60 * SC, x1: cat.x + 60 * SC, y0: cat.y - 80 * SC, y1: cat.y + 8 * SC } : null;
  noFloorShadow = true;
  const at = { x: cat.x, y: cat.y - 30 * SC, neck: neckY(cat, cat.y), floor: lounge ? null : floor, feet: cat.y, surf, fit, hug, over, tall: 60 * SC, ...seatAt(cat.x, gy, cat.sit) }, E = sceneEnv(), scene = { camX, camY, vw, H, ...(hop ? hopEnv(E, hop) : E) };
  try { (realSun(scene) ? drawSunCat : drawWithRim)(c, box, drawCat, at, scene); }
  finally { noFloorShadow = false; }
}

/** รอยอุ้งเท้าชมพูตรงจุดที่แตะ — เด้งเข้า โยกเบา ๆ วงคลื่นกระจายเป็นจังหวะ หัวใจดวงเล็กลอยขึ้น */
function drawMark(c) {
  if (!mark) return;
  const u = tick - mark.t;
  const pop = Math.min(1, u / 12);
  const s = pop < 1 ? 0.3 + 0.9 * Math.sin(pop * Math.PI * 0.62) : 1 + 0.06 * Math.sin(u * 0.15);
  const x = mark.x, g = WD.ground(x), y = g + (WD === TOWN && g > GY + 20 ? 8 : 16);   // บนถนน: ไม่ให้รอยเท้าล้ำขอบคันหิน
  c.save();
  // วงคลื่นบนพื้น
  const r = (u % 40) / 40;
  c.globalAlpha = 0.6 * (1 - r);
  c.strokeStyle = '#FF8FB3';
  c.lineWidth = 2;
  c.beginPath(); c.ellipse(x, y + 4, 10 + r * 22, (10 + r * 22) * 0.32, 0, 0, Math.PI * 2); c.stroke();
  c.globalAlpha = 1;
  c.translate(x, y - 2);
  c.scale(s, s * 0.8);
  // ขอบขาว + อุ้งเท้าชมพู
  const paw = (grow, col) => {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(0, 3, 9 + grow, 7.4 + grow, 0, 0, Math.PI * 2); c.fill();
    for (const [dx, dy] of [[-9, -6], [-3.4, -11], [3.4, -11], [9, -6]]) { c.beginPath(); c.ellipse(dx, dy, 3.4 + grow, 4 + grow, dx * 0.04, 0, Math.PI * 2); c.fill(); }
  };
  paw(2, '#FFFFFF');
  paw(0, '#FF8FB3');
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath(); c.ellipse(-3, 0, 3, 1.8, -0.4, 0, Math.PI * 2); c.fill();
  c.restore();
  // หัวใจดวงเล็กลอยขึ้นแล้วจาง (วนทุก ~1 วิ)
  const h = (u % 60) / 60;
  c.save();
  c.globalAlpha = 1 - h;
  c.fillStyle = '#FF8FB3';
  const hx = x + 10 + Math.sin(u * 0.1) * 3, hy = y - 22 - h * 18, hr = 4;
  c.beginPath();
  c.moveTo(hx, hy + hr * 0.9);
  c.bezierCurveTo(hx - hr * 1.45, hy - hr * 0.1, hx - hr * 0.65, hy - hr * 1.15, hx, hy - hr * 0.38);
  c.bezierCurveTo(hx + hr * 0.65, hy - hr * 1.15, hx + hr * 1.45, hy - hr * 0.1, hx, hy + hr * 0.9);
  c.fill();
  c.restore();
}

function draw() {
  if (booth) { paintBooth(); return; }
  paintWorld();
}
function paintWorld() {
  ctx.setTransform(k, 0, 0, k, 0, 0);
  if (scene === 'shop' && !booth) {
    // ในร้าน: ภาพฉากในร้านจากแคช + ของขยับ (ไม่วาดเมือง)
    drawInterior(ctx, shopPlace.tab, vw, keepX, tick, shopView);
    drawFade();
    return;
  }
  // ฉากหลัง: แต่ละชั้นเลื่อนตามกล้องแนวตั้งน้อยกว่าตามความลึก (ชั้นไกลแทบไม่ขยับ)
  const lay = (par) => ctx.setTransform(k, 0, 0, k, 0, camY * par * k);
  if (WD === GARDEN) return drawGarden(lay);
  if (WD === HALL) return drawHall(lay);
  if (WD === LOUNGE) return drawHall(lay, drawLoungeBack, drawLoungeWorld);
  if (WD === ROOF) return drawHall(lay, drawRoofBack, drawRoofWorld);
  if (WD === HOME) return drawHall(lay, drawHomeBack, drawHomeWorld);
  if (WD === NURSERY) return drawHall(lay, drawNurseBack, drawNurseWorld);
  const gap = riverGap(camX, vw);
  perfPhase('· ฉาก: ฟ้า');
  const lighting = townLight(vw), S = lighting.env.S, level = lightFxLevel();
  drawSky(ctx, vw, S);
  const real = townSunOn();   // แสงเงาแบบใหม่ (town-sun.js) · ปิด = แบบเดิมทุกอย่าง
  drawTownSky(ctx, camX, vw, tick, lighting, !real);
  if (real && S.night < 1) townDisc(ctx, vw, S);
  const dream = dreamOn(), over = townSky(S, vw).main;   // แม่น้ำแบบใหม่ (river/dream.js · น้ำพุใช้ด้วย) · ปิด = แบบเดิม
  farSky(S, over.x, over.a);   // น้ำตกกับลำธารหลังสะพานเป็นแบบใหม่เสมอ (ผู้ใช้ 31 ธ.ค. 2026)
  dreamBegin(dream ? { S, t: tick, x: over.x, a: over.a, lights: lighting.lights } : null);
  // แม่น้ำ: น้ำตกเลื่อนเท่าต้นน้ำ (RIVER_SRC_P) · ลำน้ำวาดในพิกัดจอ (lay 0) แต่ละจุดเลื่อนตามความลึกของตัวเอง — ต่อกันตลอดตอนกล้องยกขึ้น
  perfPhase('· ฉาก: ต้นน้ำ/รุ้ง/ปราสาทไกล/เมฆ');
  lay(RIVER_SRC_P);
  drawRiverSource(ctx, camX, vw, tick, S);
  lay(0.06);
  drawFar(ctx, camX, vw, tick, S);
  perfPhase('· ฉาก: เนินเขา');
  lay(0.2);
  drawHills(ctx, camX, vw, tick, gap, S);
  lay(0.4); drawMeadow(ctx, camX, vw, 'mid', S);
  lay(0.72); drawMeadow(ctx, camX, vw, 'near', S);   // พื้นเนินวาดก่อนแม่น้ำ แม่น้ำจึงไหลทับเต็มลำ
  perfPhase('· ฉาก: แม่น้ำไกล');
  lay(0);
  drawRiverFar(ctx, camX, camY, vw, tick);
  perfPhase('· ฉาก: ต้นไม้กลาง');
  lay(0.4);
  drawWoodsFloor(ctx, camX, vw);
  drawMidTrees(ctx, camX, vw, gap);
  perfPhase('· ฉาก: บ้านแถวหลัง');
  lay(0.72);
  drawBackRow(ctx, camX, vw, gap);
  lay(0);
  drawRiverFar(ctx, camX, camY, vw, tick, true);
  if (real) { ctx.setTransform(k, 0, 0, k, 0, 0); townHaze(ctx, vw, S); }
  perfPhase('· ฉาก: พื้น/สะพาน/ปราสาท/ถนน');
  ctx.setTransform(k, 0, 0, k, -camX * k, camY * k);
  drawGround(ctx, camX, vw, tick);
  if (real) { townGlare(ctx, camX, vw, S); townWorld(ctx, k, camX, camY, vw, S); } else streetSheen(ctx, camX, lighting, level);
  drawRealmGround(ctx, camX, vw);   // ถนนหลวงปูกระเบื้อง + พรมหน้าประตูปราสาท
  // น้ำใต้สะพาน → ตัวสะพาน → เรือ/เป็ด → ซุ้มโค้ง+เสาตอม่อ (เรือลอดใต้) → ร้าน → ของเล่น
  drawBridgeWater(ctx, camX, vw, tick);
  drawBridge(ctx, camX, vw, tick, S);
  setBoatShade(null);   // เรือลอดสะพานวาดก่อนม่านแสงอยู่แล้ว
  drawFerries(ctx, camX, vw, tick, true, friendSeat);
  drawBridgeArch(ctx, camX, vw);
  drawRealm(ctx, camX, vw, tick);   // ซุ้มประตูเขต รั้ว สวนหลวง โคม ปราสาท (castle.js)
  drawDecor(ctx, camX, vw, tick, true);   // ของตกแต่งจากหน้าจัดเมือง ชั้นหลังร้าน (plan/decor.js)
  drawDistricts(ctx, camX, vw, tick);
  drawStreet(ctx, camX, vw, tick, level);
  perfPhase('· ฉาก: ของเล่น/ตัวเรา/ป้าย');
  drawPlay(ctx, camX, vw, tick);
  drawDecor(ctx, camX, vw, tick, false);
  // ลานอาหาร: หุ่น เก้าอี้ โต๊ะ ร่ม → (ม่านแสง) → น้องที่นั่ง → หน้าโต๊ะ/อาหาร/แขนหุ่น → น้องที่ยืน
  const visible = bare ? null : visiblePeers(), sat = cafeTables(visible), meSat = !ride && atCafe(cat), meLounge = !ride && atLounge(cat);
  const picSat = picnicTables(visible), mePic = !ride && (atPicnic(cat) || onRide(cat)), meRoom = !ride && !!cat.room;
  const veil = townVeil(null, 0, 0, 0, lighting) ? (real ? (g) => townShade(g, camX, vw, S) : (g) => townVeil(g, camX, camY, vw, lighting)) : null;
  if (veil) { cafeLit(sat); picnicLit(picSat); }
  drawCafeBack(ctx, camX, vw, sat);
  picnicBack(ctx, camX, vw, tick, picSat, !!veil);
  if (real) { townWorldEnd(); townNight(ctx, camX, camY, vw, lighting, tick, level); } else townDusk(ctx, camX, camY, vw, lighting, tick, level);
  if (dream) riverStars(ctx, camX, vw);
  if (veil) { drawCafeNight(ctx, camX, vw, veil); picnicNight(ctx, camX, vw, veil); }
  if (!bare) drawMark(ctx);
  if (visible) drawPeers(ctx, visible.back.filter(atCafe).concat(visible.front.filter(atCafe)));
  if (meSat) drawMe(ctx);
  if (sat.size) drawCafeFront(ctx, camX, vw, sat, veil);
  const p = bare ? null : nearPlace();
  drawLounge(visible, meLounge, p);
  drawPicnicSeats(visible, picSat, veil);
  drawRooms(visible, meRoom, veil);
  // ระเบียงกังหัน: น้องที่อยู่ข้างบน → ราวหน้าทับขา
  const meDeck = !ride && onDeck(cat), onDecks = visible ? visible.back.filter(onDeck) : [], frontDecks = visible ? visible.front.filter(onDeck) : [];
  if (meDeck || onDecks.length || frontDecks.length) { drawPeers(ctx, onDecks); if (meDeck) drawMe(ctx); drawPeers(ctx, frontDecks); drawMillRail(ctx, veil); }
  const meFoot = !ride && !meSat && !meLounge && !meDeck && !mePic && !meRoom && !bare;
  if (visible) drawPeers(ctx, visible.back.filter(onFoot));   // ผู้เล่นคนอื่น (ออนไลน์) ที่อยู่หลังตัวเรา
  const pill = bubbleFor(p);
  if (dream && pill) mirrorShot(ctx, k, camX, camY, vw);   // เงาสะท้อนในน้ำ: เก็บก่อนมีป้ายเหนือหัว แล้วเติมตัวน้องทีหลัง
  if (pill) drawPrompt(ctx, hopSeat(p) ? { ...p, door: seatX(p, cat.x) } : p, promptText(p), tick, promptView());
  drawSplashes(ctx, tick, true);   // น้ำที่แตกหลังตัวน้อง
  if (meFoot) drawMe(ctx);
  if (visible) drawPeers(ctx, visible.front.filter(onFoot));
  if (dream && !pill) mirrorShot(ctx, k, camX, camY, vw);
  else if (dream) mirrorPatch(ctx, k, camX, camY, [...(meFoot ? [[cat.x, cat.y, potionSize()]] : []), ...(visible ? [...visible.back, ...visible.front].filter(onFoot).map((q) => [q.x + q.ox, q.y]) : [])]);
  drawBridgeRail(ctx, onBridge(visible), veil && ((c, box, paint) => onLayer(c, ...box, 1, (g) => { paint(g); shade(g, veil, 1); })));   // ราวหน้าสะพานอยู่หน้าเท้าน้องที่เดินบนพรม
  drawRoseFront(ctx, camX, vw, tick, S);   // เสาหน้าศาลากุหลาบ: น้องเดินลอดโดมแก้วหลังเสา
  drawGroveFront(ctx, camX, vw, tick, S);  // หิ่งห้อยกับกลีบไม้ที่ลอยผ่านหน้าน้อง
  if (lift) drawLiftFront(ctx, lift);
  if (visible) for (const q of peers.values()) if (q.lift && q.w === 'town') drawLiftFront(ctx, q.lift);
  if (!ride && !bare) drawMyBubble(ctx);   // ฟองแชตของเรา
  drawCafeFx(ctx, camX, vw);
  picnicFx(ctx, camX, vw, tick);
  drawSplashes(ctx, tick);   // น้ำกระเด็น (แตะแม่น้ำ/เหยียบน้ำพุ) ครึ่งหน้าตัวน้อง
  drawDust(ctx, tick);        // ฝุ่นฟุ้งตอนลงจากกระโดดสองชั้น
  drawFly(ctx, tick);         // สายไหมลอยเข้ามือ · ลูกโป่งที่ปล่อยลอยขึ้นฟ้า
  stallTalk(ctx, camX, vw);
  drawActFx(ctx);
  drawFlowerMotes(ctx, tick); // กลีบ/ประกายร่วงจากดอกไม้ที่ถือ
  drawPlayFront(ctx, camX, vw, tick);
  const front = veil && ((c, box, paint) => onLayer(c, ...box, 1, (g) => { paint(g); shade(g, veil, 1); }));
  if (real) townFront(true);
  drawDecorFront(ctx, camX, vw, tick, front, (x, y, w) => lampSpark(ctx, lighting, tick, x, y, w));   // ของประดับที่วางล้ำมาหน้าทางเดิน
  if (real) townFront(false);
  drawPierRope(ctx, camX, vw, veil);   // ราวเชือกริมน้ำของท่าเรือ (หน้าตัวน้อง หลังเรือ)
  setBoatShade(real ? townBoatShade(S) : riverShade(lighting));
  if (!bare) drawFerries(ctx, camX, vw, tick, false, boatSeatArt);   // เรือในแม่น้ำหน้าเมือง ทับถนน/ลานน้ำพุ
  drawFriendRiders(ctx);
  drawBridgeFront(ctx, camX, vw, tick, S);
  drawEmoteFx(ctx);
  perfPhase('· ฉาก: ชั้นหน้าสุด');
  if (ride) { drawRide(); ctx.setTransform(k, 0, 0, k, -camX * k, camY * k); }
  drawDecorNear(ctx, camX, vw, tick, front);   // ของในแม่น้ำที่วางใกล้ตากว่าแนวเรือ
  drawCritters(ctx, camX, vw, tick, front);    // สัตว์ในน้ำอยู่หน้าสุดเสมอ (กอหญ้า ใบบัว เรือ ห้ามบัง)
  ctx.setTransform(k, 0, 0, k, 0, 0);
  perfPhaseEnd();
  sceneLightFx();
  drawFerryTalk();
  if (boatHintOn() && !ride && !photo) { ctx.setTransform(k, 0, 0, k, -camX * k, camY * k); drawBoatHint(ctx, tick, promptView()); }
  drawFade();
}

/** ตำแหน่งคนที่อยู่บนสะพาน (ตัวเรา + เพื่อนในจอ) */
function onBridge(visible) {
  const near = (x) => x > BRIDGE.x0 - 60 && x < BRIDGE.x1 + 60, xs = [];
  if (!ride && !bare && near(cat.x)) xs.push(cat.x);
  if (visible) for (const q of [...visible.back, ...visible.front]) if (near(q.x + q.ox)) xs.push(q.x + q.ox);
  return xs;
}
const atCafe = (q) => q.sit?.kind === 'cafe', atLounge = (q) => q.sit?.kind === 'armchair', atPicnic = (q) => q.sit?.kind === 'picnic', onSwing = (q) => q.sit?.kind === 'swing';
/** ชิงช้าทุกตัว + กระดานหก (ตัวน้องขยับไปกับที่นั่ง) · มุดอยู่ในอุโมงค์ไหมพรม */
const onRide = (q) => onSwing(q) || q.sit?.kind === 'seesaw', inTunnel = (q) => q.sit?.kind === 'tunnel';
/** ไม่ได้นั่งที่ที่มีลำดับวาดของตัวเอง (โต๊ะอาหาร เลานจ์ ปิกนิก ชิงช้า ระเบียงกังหัน) */
const onFoot = (q) => !atCafe(q) && !atLounge(q) && !atPicnic(q) && !onRide(q) && !onDeck(q) && !q.room;
/**
 * อยู่ "ข้างใน" คอนโดแมว/อุโมงค์ไหมพรม (q.room) = เสาหน้า หลังคา ลูกไหมต้องบังตัว
 *   คอนโด: เหยียบชั้นไหนก็ได้ข้างใน จนกว่าจะไปแตะพื้นอื่น · อุโมงค์: มุดเข้าไป จนกว่าจะเดินพ้นลูกไหม
 */
//   กระโดดจากข้างนอกขึ้นไป: พอเริ่มร่วงลงหาชั้นข้างใน (land = ผิวที่จะลง) ถือว่าเข้าไปแล้ว — เดิมรอเท้าแตะก่อน ตัวเลยอยู่หน้าเสาแล้วเด้งไปหลังเสา (ผู้ใช้ 25 ธ.ค. "ทะลุเสา")
function stepRoom(q, grounded, land = null) {
  if (inTunnel(q)) { q.room = 'tunnel'; return; }
  if (q.room === 'tunnel' || grounded) q.room = q.on?.room || null;
  else if (!q.room && land?.room) q.room = land.room;
}
function drawRooms(visible, me, veil) {
  const all = visible ? [...visible.back, ...visible.front] : [];
  for (const r of ['condo', 'tunnel']) {
    const list = all.filter((q) => q.room === r && !onRide(q)), mine = me && cat.room === r;
    if (!list.length && !mine) continue;
    // ไถลพ้นปากซุ้มแล้ว = อยู่หน้าเสา/ซุ้ม แต่ยังหลังขอบสไลเดอร์ข้างใกล้ตา
    const bed = list.filter((q) => onBed(q.slide)), rest = list.filter((q) => !onBed(q.slide)), meBed = mine && onBed(slide);
    drawPeers(ctx, rest);
    if (mine && !meBed) { ctx.save(); if (intoArch(cat, slide)) clipArch(ctx); if (r === 'condo' && cat.P.onGround && !slide) clipPosts(ctx, cat.on?.id); drawMe(ctx); ctx.restore(); }
    if (rest.length || (mine && !meBed)) drawRoomFront(ctx, r, camX, vw, veil);
    if (r !== 'condo') continue;
    drawPeers(ctx, bed);
    if (meBed) drawMe(ctx);
    drawRoomFront(ctx, 'slide', camX, vw, veil);
  }
}
const onBed = (s) => !!s && (s.from > 0 || s.t >= HOP_IN);
/** กำลังมุดเข้าซุ้มสไลเดอร์: เดินถึงสุดชาน หรือช่วงกระโดดลงปากซุ้ม */
const intoArch = (q, s) => (s ? !onBed(s) : q.on?.id === 'cond:deck' && q.x > condoX(830));
/** ลานปิกนิกหลังม่านแสง: คนบนชิงช้า/เก้าอี้ไข่ → หุ่นฝั่งซุ้ม → คนนั่งเสื่อ/โต๊ะ → อาหารกับแขนหุ่น */
function drawPicnicSeats(visible, sat, veil) {
  const all = visible ? [...visible.back, ...visible.front] : [], swing = all.filter(onRide), me = !ride && cat.sit;
  drawPeers(ctx, swing);
  if (me && onRide(cat)) drawMe(ctx);
  const inEgg = swing.find((q) => q.sit.id === 'picEgg') || (me && cat.sit.id === 'picEgg' ? cat : null);
  if (inEgg && !eggOver(inEgg) && !(inEgg === cat && tick - cat.sitT < 9)) picnicEggLip(ctx, tick, veil);
  picnicLate(ctx, camX, vw, veil);
  const diners = all.filter(atPicnic);
  for (const q of me ? [...diners, cat] : diners) if (q.sit.id === 'picTable') picnicPad(ctx, q.x);
  drawPeers(ctx, diners);
  if (me && atPicnic(cat)) drawMe(ctx);
  if (sat.size) picnicFront(ctx, camX, vw, sat, veil);
}
/** โต๊ะปิกนิก (0 เสื่อ · 1 โต๊ะกลม) ที่มีคนนั่ง — อาหารต้องวาดทับตัวคนนั่ง */
function picnicTables(visible) {
  const s = new Set(), add = (q, x) => s.add(picnicSeat(q.sit, x).si >> 1);
  if (!ride && atPicnic(cat)) add(cat, cat.x);
  if (visible) for (const q of [...visible.back, ...visible.front]) if (atPicnic(q)) add(q, q.x);
  return s;
}
/** เลานจ์ร้านอัปเกรด: คนที่นั่งเก้าอี้ (เบาะ → น้อง → ที่เท้าแขนด้านใกล้) แล้วก้อนเมฆชี้ไอแพด */
function drawLounge(visible, me, near) {
  if (SHOP_UP.x > camX + vw + 30 || SHOP_UP.x + 420 < camX) return;
  warmPoster();
  const sitting = visible ? [...visible.back, ...visible.front].filter(atLounge) : [];
  for (const q of sitting) { const d = seatSide(SHOWSEAT, q.x); seatUnder(ctx, SHOP_UP, d); drawPeers(ctx, [q]); seatOver(ctx, SHOP_UP, d); }
  if (me) { const d = seatSide(SHOWSEAT, cat.x); seatUnder(ctx, SHOP_UP, d); drawMe(ctx); seatOver(ctx, SHOP_UP, d); }
  drawUpgradeCloud(ctx, SHOP_UP, tick, padCloudAlpha(), { near: near === SHOWPAD, key: desk && near === SHOWPAD });
}
/** โต๊ะที่มีคนนั่งอยู่ตอนนี้ (ตัวเรา + เพื่อนในจอ) — หน้าโต๊ะต้องวาดทับตัวคนนั่ง */
function cafeTables(visible) {
  const s = new Set();
  if (!ride && atCafe(cat)) s.add(+cat.sit.id.slice(4));
  if (visible) for (const q of [...visible.back, ...visible.front]) if (atCafe(q)) s.add(+q.sit.id.slice(4));
  return s;
}

/** ปราสาทชั้น 1 — โถง พื้น ของ วิวนอกหน้าต่าง (castle-hall.js) · ตัวน้อง/ป้าย/ท่าทางชุดเดียวกับเมือง */
const ROOF_LIGHTS = roofLights();
/**
 * แสงของฉากนี้สำหรับชั้นแสง/แสงขอบ/เงาทอด (light-fx.js · rim-light.js) — ผู้ใช้ 16 พ.ย. 2026 "ใส่แสงทุกฉาก"
 * { lights: ไฟ/โคม (พิกัดโลก), env } · env ดูคำอธิบายใน light-fx.js · null = ฉากนี้ไม่มีชั้นแสง
 *   เมืองใช้เวลาเดียวกับปราสาทและตำแหน่งแสงตามท้องฟ้า · สวนยังใช้ฟ้าคงที่
 *   ปราสาทชั้น 1–2 / ห้องนอน / ห้องเลี้ยงน้อง: ในร่ม แสงจากหน้าต่าง + โคม ตามเวลาจริง · ดาดฟ้า: ฟ้าจริง
 */
const GARDEN_SKY = { day: 0.55, dusk: 0.45, night: 0, sunU: 0.72 };
const LIGHT_MAPS = { hall: hallLightMap(), home: homeLightMap(), nursery: nurseLightMap() };
/** ฉากนี้ใช้แสงบนตัวน้องแบบใหม่ไหม (เมืองกับปราสาทมีปุ่มเลือกแยกกัน) */
const realSun = (E) => !!E.sun && (WD === TOWN || sunLightOn());
function sceneEnv() {
  if (WD === ROOF) return { lights: ROOF_LIGHTS, roof: true, sun: true, air: sunLightOn() ? ROOF_AIR : null, strips: ROOF_STRIPS, mirror: 0.26, gy: GY };
  if (WD === TOWN) return townSunOn() ? townScene(townLight(vw)) : townLight(vw);
  if (WD === GARDEN) return { lights: [], env: { S: GARDEN_SKY, pt: [vw * 0.72, 92] } };
  const m = WD === LOUNGE ? loungeLightMap(tick) : LIGHT_MAPS[WD.id];   // ชั้น 2: โคมตั้งพื้นเปิด/ปิดได้ — ถามใหม่ทุกครั้ง
  const room = roomLightOn() ? (WD === HALL ? HALL_ROOM : WD === LOUNGE ? LOUNGE_ROOM : null) : null;   // ปราสาทชั้น 1–2: แสงในห้องแบบใหม่ (room-light.js)
  return m ? { lights: m.lights, env: { wins: m.wins, dark: m.dark || 0 }, ...(room && { air: { room }, room, sun: true, gy: GY }) } : null;
}
/** ชั้นแสงทับทั้งจอ (เรียกตอนกรอบจอ ctx.setTransform(k,0,0,k,0,0)) */
function sceneLightFx() {
  const E = sceneEnv();
  if (E) drawLightFx(ctx, { camX, camY, vw, H, t: tick, ...E });
}
const sceneLights = () => sceneEnv();
function drawHall(lay, back = drawHallBack, world = drawHallWorld) {   // ใช้ทุกชั้นของปราสาท
  // ส่องกล้องดูดาว: ม่านปิดจอเต็มแล้ว = ไม่ต้องวาดฉากปราสาท (เบา)
  if (scope && scope.k >= 0.36) { ctx.setTransform(k, 0, 0, k, 0, 0); drawScope(ctx, vw, H, tick, scope); drawFade(); return; }
  ctx.setTransform(k, 0, 0, k, -camX * k, camY * k);
  WD.pre?.();
  back(ctx, camX, vw, tick);
  world(ctx, camX, vw, tick);
  drawMark(ctx);
  const visible = visiblePeers();
  if (visible) drawPeers(ctx, visible.back);   // แมวผู้เล่นคนอื่น (ออนไลน์) ที่อยู่หลังตัวเรา — หลังของในฉาก
  const p = nearPlace();
  if (bubbleFor(p) && !act) drawPrompt(ctx, p, promptText(p), tick, promptView());
  WD.under?.(ctx, camX, vw);   // ห้องแมว: น้องที่อยู่หลังตัวผู้เล่น
  if (myAura && !drawAura(ctx, cat.x, cat.y, myAura)) myAura = 0;   // ออร่าตอนเพิ่งเข้าปราสาท/ขึ้นลงชั้น (ข้างหลังตัว)
  drawSplashes(ctx, tick, true);
  drawMe(ctx);
  if (myAura) drawAura(ctx, cat.x, cat.y, myAura, true);
  if (visible) drawPeers(ctx, visible.front);   // แมวผู้เล่นคนอื่นที่อยู่หน้าตัวเรา (peerInFront — ลำดับเดียวกับจอของเขา)
  drawMyBubble(ctx);   // ฟองแชตของเรา (ออนไลน์)
  WD.front?.(ctx, camX, vw, tick);   // ชั้น 2: ผ้าหน้าเต็นท์ทับน้องที่นอนอยู่ข้างใน (ไม่บังใครที่อยู่ข้างนอก)
  drawSplashes(ctx, tick);   // น้ำกระเซ็นในน้ำพุโถงชั้น 1
  if (act) drawSnackFlight(ctx, act, SNACK_POP, { x: cat.x, y: cat.y - 236 * U * seatK(cat) }, U * 1.3, tick);
  drawFly(ctx, tick);
  drawActFx(ctx);
  drawDust(ctx, tick);
  drawFlowerMotes(ctx, tick);
  drawEmoteFx(ctx);
  ctx.setTransform(k, 0, 0, k, 0, 0);   // ไม่มีของหน้าสุด — ห้ามบังตัวละคร (สเปกปราสาท)
  // ชั้นแสง (light-fx.js · ผู้ใช้ 15–16 พ.ย. 2026) — ทุกชั้นของปราสาท + ห้องนอน/ห้องเลี้ยงน้อง · ระดับตามตั้งค่า "ภาพ"
  sceneLightFx();
  drawPhoto();
  if (scope) drawScope(ctx, vw, H, tick, scope);
  drawFade();
}

/** สวนดอกไม้ในฝัน — ชั้นภาพตาม garden.js · ตัวน้อง/ป้าย/ท่าทางชุดเดียวกับเมือง */
function drawGarden(lay) {
  drawGardenSky(ctx, vw, tick);
  lay(0.06);
  drawGardenFar(ctx, camX, vw, tick);
  lay(0.2);
  drawGardenHillsFar(ctx, camX, vw);
  lay(0.35);
  drawGardenHillsNear(ctx, camX, vw);
  lay(0.55);
  drawGardenTrees(ctx, camX, vw);
  ctx.setTransform(k, 0, 0, k, -camX * k, camY * k);
  drawGardenWorld(ctx, camX, vw, tick);
  drawMark(ctx);
  const p = nearPlace();
  if (bubbleFor(p)) drawPrompt(ctx, p, promptText(p), tick, promptView());
  drawMe(ctx);
  drawFly(ctx, tick);
  drawActFx(ctx);
  drawDust(ctx, tick);
  drawFlowerMotes(ctx, tick);
  drawGardenAirWorld(ctx, camX, vw, tick);
  drawEmoteFx(ctx);
  ctx.setTransform(k, 0, 0, k, 0, camY * 1.3 * k);
  drawGardenFront(ctx, camX, vw, tick);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  sceneLightFx();
  drawGardenOverlay(ctx, vw, tick);
  drawPhoto();
  drawFade();
}

/**
 * เรือที่น้องนั่ง + ตัวน้อง วาดทับทุกชั้น (ลานน้ำพุ กอหญ้าหน้าสุด ไม่บังน้องตอนล่องเรือ)
 * ยกเว้นซุ้มโค้ง/เสาตอม่อของสะพาน: วาดลงผืนแยกแล้วทาซุ้มทับเฉพาะพิกเซลเรือ (source-atop) — เรือยังลอดใต้สะพาน
 * แต่ของชั้นอื่นตรงนั้นไม่หายไปด้วย
 */
let rideCv = null;
/** ประกาย/ของโปรยชุดระดับ S ตอนนั่งเรือ: ปล่อยต่อเนื่องจากตัวน้อง ค้างในฉาก (trailWorld) เรือแล่นไป = ทางประกายตามหลังเรือ */
function drawRideTrail(c) {
  const skin = townSkin();
  trailMark(cat.A);
  const r = stepAnim(cat.A, cat.P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: SC, stand: true });
  // หางแสงหัวคทา: เรือแล่นเร็ว หางที่ค้างในฉากจะยืดเป็นเส้นตรงยาวแบบเลเซอร์ — ตอนนั่งเรือไม่ต่อหางใหม่ หางเดิม (จากตอนกระโดดลง) หดหายจากปลาย
  if (cat.A.ribbon) { cat.A.ribbon.shift(); cat.A.ribbon.splice(-3); }
  trailWorld(cat.A, r, cat.dir < 0 ? -1 : 1);
  if (!(cat.A.ribbon?.length > 1)) r.ribbon = null;
  if (!r.parts && !r.ribbon) return;
  c.save();
  if (cat.dir < 0) { c.translate(2 * cat.x, 0); c.scale(-1, 1); }
  drawTrail(c, r.parts, cat.x, SC, r.ribbon);
  c.restore();
}
function drawRide() {
  if (!rideCv) rideCv = document.createElement('canvas');
  if (rideCv.width !== cv.width || rideCv.height !== cv.height) { rideCv.width = cv.width; rideCv.height = cv.height; }
  const g = rideCv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, rideCv.width, rideCv.height);
  g.setTransform(k, 0, 0, k, -camX * k, camY * k);
  const seated = aboard(), hop = seated ? null : pathAt(ride.path, ride.u), lit = hop && lightFxOn() && sceneEnv();   // lit = กระโดดขึ้น/ลง: แสง + เงาทอดแบบเดียวกับตอนเดิน (วาดบนฉากจริงข้างล่าง เงาจึงตกบนไม้ได้)
  if (seated) sized(seatK(cat), () => drawRideTrail(g));
  if (ride.ph !== 'off') drawBoat(g, ride.b, tick, seated ? drawPassenger : (c) => boatShade(c, ride.b, seatK(cat), hop), ride.ph === 'sail');
  if (!seated && !lit) sized(seatK(cat), () => drawCat(g));
  // ลอดใต้ซุ้มเฉพาะตอนนั่งในเรือ · กระโดดขึ้น/ลงเรือ (เช่นขึ้นศาลาสะพาน) อยู่หน้าหน้าสะพาน ไม่โดนบัง
  if (seated) {
    g.globalCompositeOperation = 'source-atop';
    drawBridgeArch(g, camX, vw);
    g.globalCompositeOperation = 'source-over';
  }
  const boat = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(rideCv, 0, 0); ctx.restore(); };
  if (!lit) { boat(); return; }
  ctx.setTransform(k, 0, 0, k, -camX * k, camY * k);
  sized(seatK(cat), () => drawCatRim(ctx, hop, boat));   // ลำดับ: เงาบนฝั่ง → เรือ (บังเงา) → ตัวน้อง
}

/** ม่านจางตอนเปลี่ยนฉาก (เมือง ↔ ในร้าน) */
function drawFade() {
  if (fade <= 0) return;
  if (warping) { ctx.setTransform(k, 0, 0, k, 0, 0); drawWarp(ctx, vw, fade, tick); return; }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgba(255,246,251,${fade})`;
  ctx.fillRect(0, 0, cv.width, cv.height);
}

// ── เพดานเฟรม (perf C1 · 4 ธ.ค. 2026) — ระบบเดียวกับหน้าเกมหลัก/มินิเกม (framePacer ใน graphics.js) ──
// ค่าเฟรมเรทจากตั้งค่าหน้า "บ้านแมว+มินิเกม" (ค่าเริ่มต้น 60) · เดิมวาดทุกครั้งที่จอรีเฟรช (จอ 120Hz = 120 ครั้ง/วิ)
// ตัดเฟรมก่อนคิด dt: เฟรมที่ข้ามไม่แตะ last → dt ของเฟรมถัดไปนับเวลาที่ข้ามรวมไปด้วย ความเร็วเดิน/ท่าทางจึงเท่าเดิมทุกเฟรมเรท
// animSteps = ตัวคุมท่าวิ่ง/ประกายชุด S (stepRunAnim) ที่เดินในรอบวาด ก้าวกี่ครั้งในเฟรมนี้ — เดิมก้าว 1 ต่อการวาดเสมอ จึงเร็ว/ช้าตามจำนวนเฟรม
//   ก้าวเป็นจำนวนเต็มตามเวลาที่สะสม (ปัดเศษ): 60 เฟรมบนจอ 60Hz = 1 ทุกเฟรม (เหมือนก่อนแก้ทุกพิกเซล) · 30 เฟรม = 2 · 45 = 1,1,2 · 120 เฟรม = 1,0,1,0
//   0 ก้าว = ใช้ท่าของเฟรมก่อนซ้ำ (stepAnim) แบบเดียวกับ game.js drawRunCat ตอน dt = 0
const pace = framePacer();
let animSteps = 1, animAcc = 0;
const animLast = new WeakMap();   // ตัวคุมท่า → ผลก้าวล่าสุด (ใช้ซ้ำในเฟรมที่ไม่ถึงคิวก้าว)
function stepAnim(A, P, info) {
  if (animSteps <= 0 && animLast.has(A)) return animLast.get(A);
  const r = stepRunAnim(A, P, { ...info, dt: Math.max(1, animSteps) });
  animLast.set(A, r);
  return r;
}
// ── หน้าโหลด (src/splash.html) ── เปิดม่านเมื่อวาดฉากจริงแล้วและเครื่องเริ่มลื่น: เฟรมแรก ๆ ต้องอบภาพอาคาร/ห้องทั้งฉาก จะกระตุก
// ให้อยู่หลังม่านจนผ่าน 3 เฟรมที่ไม่ช้าติดกัน (หรือครบ 2.5 วิหลังเฟรมแรก — เครื่องช้ามาก) + ฟอนต์ไทยมาแล้ว (ป้ายร้านวาดด้วยฟอนต์)
let coverOn = !!window.meowSplash?.open, coverAt = 0, coverWas = 0, coverFast = 0, coverFont = false;
document.fonts?.ready.then(() => { coverFont = true; }, () => { coverFont = true; });
function coverStep(now) {
  coverAt ||= now;
  coverFast = coverWas && now - coverWas < 90 ? coverFast + 1 : 0;
  coverWas = now;
  if (now - coverAt < 2500 && (coverFast < 3 || !coverFont)) return;
  coverOn = false;
  try { sessionStorage.removeItem('town-retry'); } catch { /* ไม่มี sessionStorage */ }
  window.meowSplash.done();
}
function loop(now) {
  if (PERF) perfRaf();
  if (!(PERF && perfOff.cap) && !pace(now, quality('room').fps)) {
    requestAnimationFrame(loop);
    return;
  }
  // rAF แรกอาจใช้เวลาเก่ากว่าตอนตั้ง last ห้ามย้อนทั้งเวลาเกมและจุดเริ่มเฟรมถัดไป
  const frameTime = Math.max(last, now);
  const dt = Math.min(3, (frameTime - last) / (1000 / 60));
  last = frameTime;
  if (dt > 0) { animAcc += dt; animSteps = Math.round(animAcc); animAcc -= animSteps; }
  else animSteps = 1;   // เฟรมแรก/เวลา rAF เก่ากว่า last = ก้าว 1 แบบก่อนแก้
  if (PERF) { perfFrameStart(now); perfBegin('คำนวณ (เดิน/ฟิสิกส์/ออนไลน์)'); }
  if (song && placeSong() !== placeNow) syncMusic();
  update(dt);
  stepCafe(dt);
  stepPicnic(dt);
  stepPlayland(dt);
  stepPotion(dt);
  stepCandy(dt);
  stepPadCloud(frameTime);
  if (PERF) { perfEnd(); perfBegin('ฉาก + อื่น ๆ'); }
  if (settle > 0 && restJob) drawFade();   // ม่านปิดทึบ + ยังอบภาพไม่ครบ = วาดแค่ม่าน
  else if (!feedCovers() && !bathCovers() && !playCovers() && !gachaCovers()) draw();   // หน้าให้อาหาร/อาบน้ำบังทั้งจอ = ไม่ต้องวาดห้องข้างหลัง
  if (coverOn) coverStep(now);
  if (PERF) { perfEnd(); perfInfo(`ผ้าใบ ${cv.width}×${cv.height} · เพดาน ${quality('room').fps} fps · คนอื่น ${peers.size} ตัว`); perfFrameEnd(); }
  if (restJob) tendRest(); else tendLight(now);
  requestAnimationFrame(loop);
}

initShowroom({
  sfx,
  pause: (on) => { paused = on; if (on) { toggleEmotes(false); keys.left = keys.right = false; joyReset(); } },
  paid: () => paintHud(),
});

// ── ลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026 — town/cafe/) ──
let hopWas = null;
/** ออกจากอุโมงค์ไหมพรม (ผู้ใช้ 25 ธ.ค. 2026 "กดออกแล้วเด้งออกมาข้างนอกเลย"): กระโดดโค้งออกไปยืนข้างลูกไหม ฝั่งที่กำลังเดิน/โผล่/หันหน้าอยู่ */
function tunnelOut() {
  const { dx } = tunnelPose(tick - (cat.sitT ?? tick)), walk = Math.abs(cat.vx) > 0.2, side = Math.sign(walk ? cat.vx : Math.abs(dx) > 20 ? dx : cat.dir) || 1;
  cat.x += dx * 0.55; cat.dir = side; cat.vx = side * RUN; cat.room = null;
  if (!walk) cat.target = TUNNEL.x + side * 144;
  cat.y = cat.P.y = GY - 12; cat.P.vy = -9; cat.P.onGround = false; cat.P.jumps = 1; cat.P.squash = CAT_ANIM.squash.jump;
  sfx('jump');
}
initCafe({
  sfx, toast,
  stand: () => { if (cat.sit?.kind === 'cafe') cat.sit = null; },
  send: (m) => sendCafe(m),
  nameOf: (id) => peers.get(id)?.name || 'เพื่อน',
  sizeOf: (id, mine) => (mine ? seatK(cat) : peers.get(id) ? seatK(peers.get(id)) : 1),   // ตัวจิ๋ว: ปากต่ำลง ของกินเท่าเดิม
  pause: (on) => { paused = on; if (on) { toggleEmotes(false); keys.left = keys.right = false; joyReset(); } },
  paid: () => paintHud(),
});
function stepCafe(dt) {
  const at = WD === TOWN && !ride && cat.sit?.kind === 'cafe';
  // ลุกจากเก้าอี้ (เดิน/กดลุก · โต๊ะอาหารและเลานจ์) = กระโดดลงพื้นนิดเดียว ไม่หล่นวูบ
  const hop = WD === TOWN && !ride && hopSeat(cat.sit) ? cat.sit : null;
  if (hopWas && !hop && WD === TOWN && !ride && !cat.sit && (cat.P.onGround || (hopWas.low && cat.P.vy > -1)) && !cat.on) {
    if (hopWas.kind === 'tunnel') tunnelOut();
    else { cat.on = null; cat.y = cat.P.y = hopWas.kind === 'seesaw' ? seesawSeat(cat.x).y : GY - Math.max(4, hopWas.sitDy ?? 22); cat.P.vy = -2.6; cat.P.onGround = false; cat.P.jumps = 1; if (hopWas.low) cat.drop = SURFACES.find((s) => s.id === hopWas.id + ':seat') || null; }   // ม้ายาวปิกนิก: ลุกแล้วลงไปบนทางเดิน ไม่ค้างบนที่นั่ง
  }
  hopWas = hop;
  stepShowpad();
  cafeStep(dt, { sit: at ? cafeSeat(cat.sit, cat.x) : null, here: WD === TOWN && scene !== 'shop' && !ride, camX, vw, busy: paused || !!photo || !!fadeDir });
}
if (import.meta.env.DEV) window.__cafe = cafeDebug;

// ── ลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026 — town/picnic/) ──
initPicnic({
  sfx, toast,
  stand: () => { if (cat.sit?.kind === 'picnic') cat.sit = null; },
  send: (m) => sendPicnic(m),
  nameOf: (id) => peers.get(id)?.name || 'เพื่อน',
  sizeOf: (id, mine) => (mine ? seatK(cat) : peers.get(id) ? seatK(peers.get(id)) : 1),   // ตัวจิ๋ว: ปากต่ำลง ของกินเท่าเดิม
  pause: (on) => { paused = on; if (on) { toggleEmotes(false); keys.left = keys.right = false; joyReset(); } },
  paid: () => paintHud(),
});
function stepPicnic(dt) {
  const here = WD === TOWN && scene !== 'shop' && !ride, swings = { picSwing: 0, picEgg: 0 };
  for (const q of [cat, ...peers.values()]) if (onSwing(q) && q.sit.id in swings && (q === cat ? here : q.w === 'town')) swings[q.sit.id]++;
  picnicStep(dt, { sit: here && atPicnic(cat) ? picnicSeat(cat.sit, cat.x) : null, here, camX, vw, busy: paused || !!photo || !!fadeDir, swings });
}
if (import.meta.env.DEV) window.__picnic = picnicDebug;

// ── ลานเครื่องเล่นเหมียว (ผู้ใช้ 24 ธ.ค. 2026 — town/playland/) ──
let slide = null;   // กำลังไถลสไลเดอร์ { t เฟรม, from จุดเริ่มบนทางไถล (0 = ปากซุ้ม) }
const STEPS = SURFACES.find((s) => s.id === 'cond:steps');
/** กด E ที่บันไดคอนโด = เดินขึ้นไปชั้นหนึ่งเอง (ต่อจากนั้นกระโดดตามแผ่นไม้ขึ้นสะพาน) */
let climbGo = false;   // กำลังกระโดดจากทางเดินขึ้นบันได (แตะแล้วเดินขึ้นต่อเอง)
function climbCondo(p) {
  if (Math.abs(cat.x - p.door) > 3) { cat.target = p.door; cat.pending = p; return; }
  const up = Math.max(0, cat.y - surfY(STEPS, cat.x));
  cat.sit = null; cat.on = null; cat.drop = null; cat.room = 'condo'; cat.dir = 1; cat.target = null; cat.pending = null; mark = null; cat.vx = 0;
  cat.P.onGround = false; cat.P.jumps = 1; cat.P.vy = -Math.sqrt(2 * JUMP.gravity * (up + 14)); cat.P.squash = CAT_ANIM.squash.jump; climbGo = true;
  sfx('jump');
}
function startSlide(from) {
  slide = { t: 0, from }; cat.room = 'condo';
  cat.on = null; cat.drop = null; cat.sit = null; cat.target = null; cat.pending = null; mark = null; cat.vx = 0; cat.dir = 1;
  cat.P.vy = 0; cat.P.jumps = 0; cat.P.onGround = true;
  stopEmote(true); sfx('slide');
}
/** ไถลหนึ่งก้าว (แทนการเดินปกติทั้งเฟรม) · ถึงปลาย = เด้งลงพื้น · คืน true = จบเฟรมนี้แล้ว */
function stepSlide(dt) {
  const s = slideAt(slide.t += dt, slide.from), P = cat.P;
  cat.x = s.x; cat.y = P.y = s.y; cat.moving = false; cat.still = 0;
  if (slideDone(slide.t, slide.from)) {
    slide = null; P.onGround = false; P.vy = -4.6; P.jumps = 1; P.squash = CAT_ANIM.squash.jump; cat.vx = RUN * 0.9; cat.room = null;
    sfx('slideEnd'); dustAt(cat.x, GY, 6, tick); burst('heart', cat.x, cat.y - 70, 3);
  }
  stepPlay(dt, { x: cat.x, y: cat.y, dir: 1, moving: false, speed: 0, onGround: false });
  stepEmote(dt, emoteAnchors(cat.x, cat.y, SC));
  syncOnline(); follow(dt);
  return true;
}
function stepPlayland(dt) {
  if (WD !== TOWN) { slide = null; cat.room = null; climbGo = false; return; }
  if (climbGo && cat.P.onGround) { climbGo = false; if (cat.on === STEPS && !cat.moving) cat.target = condoX(290); }
  const list = [], here = scene !== 'shop' && !ride;
  for (const q of [cat, ...peers.values()]) if (q.sit && (q === cat ? here : q.w === 'town')) list.push({ id: q.sit.id, x: q.x });
  const ev = stepLand(dt, list);
  if (ev && here && cat.sit?.kind === 'seesaw') sfx('seesaw', ev === 'up');
  if (here && inTunnel(cat)) { const n = tick - cat.sitT, a = tunnelPose(n - dt).boo, b = tunnelPose(n).boo; if (b && !a) { sfx('peek'); burst('heart', cat.x + tunnelPose(n).dx, GY - 104, 3); } }
}

// ── ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026 — town/candy/) ──
const eatAct = (g, from) => Object.assign(startEat(g, from), { col: FLOSS_COLORS.find((x) => x.id === g.hue)?.dot });
/** ตัวน้องอยู่ตรงไหนสำหรับของที่ถือ (q = ตัวเราหรือเพื่อน) — นั่งอยู่ = ระดับเบาะ · บนชิงช้า/กระดานหก/สไลเดอร์ = ตามที่นั่งที่ขยับ */
function heldAt(q, size = 1) {
  const me = q === cat, a = (q.hold ||= { dir: 1 });
  let x = q.x + (q.ox || 0), y = q.y + (q.oy || 0);
  if (q.sit?.kind === 'swing') { const s = seatSwing(q.sit, x); const dx = x - s.px; x = s.px + dx * Math.cos(s.a) - s.L * Math.sin(s.a); y = s.py + dx * Math.sin(s.a) + s.L * Math.cos(s.a); }
  else if (q.sit?.kind === 'seesaw') { const s = seesawSeat(x); x = s.x; y = s.y; }
  else if (q.sit) y -= seatUp(q);
  y -= me ? potionBub().h - hov : q.pot?.bub?.h || 0;   // ในฟองยักษ์: ลอยขึ้นตามตัว
  a.x = x; a.y = y; a.feet = q.y; a.size = size; a.moving = me ? cat.moving : !!q.mv; a.phase = q.P.runPhase; a.want = (q.dir < 0 ? -1 : 1);
  a.bob = a.moving ? -Math.abs(Math.sin(a.phase * 2)) * 3 : 0;
  return a;
}
initCandy({
  sfx, toast, eat: eatFloss, burst,
  pause: (on) => { paused = on; if (on) { toggleEmotes(false); keys.left = keys.right = false; joyReset(); } },
  paid: () => paintHud(),
  body: () => heldAt(cat, potionSize()),
});
/** แตะป้าย "กิน" = ยืนกินสายไหมสองมือ */
function eatFloss() {
  if (!held.floss || act || ride || slide || lift || photo || paused || fadeDir || scene === 'shop' || !cat.P.onGround) return;
  stopEmote(true);
  if (cat.sit) cat.sit = null;
  cat.target = null; cat.pending = null; mark = null; cat.vx = 0; cat.still = 400; cat.face = 0;
  act = eatAct(held.floss, held.bites);
}
function stepCandy(dt) {
  const town = WD === TOWN && scene !== 'shop' && !ride, me = heldAt(cat, potionSize()), f = 1 - Math.pow(0.82, dt);
  me.dir += (me.want - me.dir) * f; me.away = !!cat.sit || !!lift;
  candyStep(dt, me, tick, town && !paused, camX < CANDY.x + 300 && camX + vw > CANDY.x - 300);
  for (const q of peers.values()) if (q.held && q.w === WD.id) { const a = heldAt(q, q.pot?.s || 1); a.dir += (a.want - a.dir) * f; stepHeld(q.held, a, dt, tick); }
}
if (import.meta.env.DEV) window.__candy = candyDebug;

// ── ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. 2026 — town/potion/) ──
initPotion({
  sfx, toast,
  pause: (on) => { paused = on; if (on) { toggleEmotes(false); keys.left = keys.right = false; joyReset(); } },
  paid: () => paintHud(),
  body: () => ({ x: cat.x, y: cat.y }),
});
function stepPotion(dt) {
  const brew = WD === TOWN && camX < BREW[1] && camX + vw > BREW[0];   // ลานอยู่ในจอ: เห็ดเด้งตอนน้องเดินผ่าน
  potionStep(dt, { x: cat.x, y: cat.y, dir: cat.dir, moving: cat.moving, run: running, air: !cat.P.onGround && !slide, vy: cat.P.vy, n: puffN, sit: !!cat.sit || !!ride || !!slide, hide: scene === 'shop' || !!ride }, WD.id, brew);
}
if (import.meta.env.DEV) window.__potion = potionDebug;

// ── บังคับ ─────────────────────────────────────────────────────
// จอย (มือถือ): ลากปุ่มกลมไปได้รอบวง · เลยระยะเผื่อ (dead zone) ทางซ้าย/ขวา = เดิน · ปล่อยนิ้ว = ปุ่มเด้งกลับกลาง
(() => {
  const base = $('joy'), knob = $('joyKnob');
  let id = null;
  const move = (e) => {
    const r = base.getBoundingClientRect();
    const R = r.width * 0.34;                         // ปุ่มไปได้ไกลสุดจากกลางวง
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > R) { dx *= R / d; dy *= R / d; }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    joyDir = Math.abs(dx) > R * 0.3 ? Math.sign(dx) : 0;
    sparkle(dx, dy, r.width);
    // ลากลงลึก (เกือบสุดวง) = ลงจากที่สูง — นับตอนลากเข้าโซนล่าง ครั้งเดียวต่อการลาก
    const down = dy > R * 0.7 && Math.abs(dx) < R * 0.75;
    if (down && !joyDown) wantDrop = true;
    joyDown = down;
    base.classList.toggle('l', joyDir < 0);
    base.classList.toggle('r', joyDir > 0);
  };
  let lastX = 0, lastY = 0;
  // ประกายวิ้ง (ผู้ใช้ 15 พ.ย. 2026 "ตอนเลื่อนไปมา ใส่เอฟเฟกต์วิ้งหน่อย ไม่ต้องเยอะ"): ลากไปเกินระยะหนึ่ง = ดาว/จุดแสงเล็กเด้งจากข้างอุ้งเท้าแล้วจาง
  let sparkAt = 0, sparkX = 0, sparkY = 0;
  const SPARK_COL = ['#FFF4B8', '#FFC4E1', '#D9C2FF', '#FFFFFF'];
  function sparkle(dx, dy, W) {
    const now = performance.now();
    if (now - sparkAt < 140 || Math.hypot(dx - sparkX, dy - sparkY) < W * 0.06) return;
    sparkAt = now; sparkX = dx; sparkY = dy;
    const el = document.createElement('i');
    el.className = 'joy-spark' + (Math.random() < 0.45 ? ' dot' : '');
    const a = Math.random() * Math.PI * 2, rr = W * (0.3 + Math.random() * 0.1);   // รอบขอบอุ้งเท้า (ปุ่มกว้าง 62% ของวง)
    el.style.left = `calc(50% + ${dx + Math.cos(a) * rr}px)`;
    el.style.top = `calc(50% + ${dy + Math.sin(a) * rr}px)`;
    el.style.setProperty('--c', SPARK_COL[Math.floor(Math.random() * SPARK_COL.length)]);
    el.style.setProperty('--s', (0.7 + Math.random() * 0.6).toFixed(2));
    base.append(el);
    el.addEventListener('animationend', () => el.remove(), { once: true });
  }
  const reset = () => {
    id = null;
    joyDir = 0;
    joyDown = false;
    knob.style.transform = '';
    base.classList.remove('on', 'l', 'r');
  };
  joyReset = reset;
  const end = (e) => { if (id !== null && e.pointerId === id) reset(); };
  base.addEventListener('pointerdown', (e) => {
    if (id !== null) return;
    e.preventDefault();
    id = e.pointerId;
    lastX = e.clientX; lastY = e.clientY;
    try { base.setPointerCapture(id); } catch {}
    base.classList.add('on');
    move(e);
  });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === id) { lastX = e.clientX; lastY = e.clientY; move(e); } });
  base.addEventListener('pointerup', end);
  base.addEventListener('pointercancel', end);
  // จอยค้าง/เดินเอง (ผู้ใช้ 1 พ.ย.): iOS บางจังหวะไม่ส่ง pointerup ให้ปุ่ม (นิ้วลากหลุดขอบจอ · นิ้วที่สองแตะปุ่มอื่น · แจ้งเตือนเด้ง)
  // ทางสำรอง: เสีย capture · pointerup/cancel ที่หน้าต่าง · สลับแอป/หน้าต่างหลุดโฟกัส · ยกนิ้วแล้วไม่มีนิ้วไหนอยู่ใกล้จุดที่จอยถูกลากล่าสุด
  base.addEventListener('lostpointercapture', end);
  window.addEventListener('pointerup', end, true);
  window.addEventListener('pointercancel', end, true);
  window.addEventListener('blur', () => { reset(); keys.left = keys.right = false; skeys.left = skeys.right = skeys.up = skeys.down = false; });   // กดปุ่มเดินค้างแล้วสลับหน้าต่าง = ไม่ได้ keyup น้องเดินเองไม่หยุด
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  const touchGone = (e) => {
    if (id === null) return;
    const near = [...e.touches].some((tc) => Math.hypot(tc.clientX - lastX, tc.clientY - lastY) < 90);
    if (!near) reset();
  };
  window.addEventListener('touchend', touchGone, { capture: true, passive: true });
  window.addEventListener('touchcancel', touchGone, { capture: true, passive: true });
})();
// ปุ่มกระโดด: ขึ้นทันทีที่นิ้วแตะ (ไม่รอปล่อยนิ้ว) — กดอีกทีกลางอากาศ = ชั้นสอง
$('btnJump').addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });
/**
 * ปุ่มที่ต้องกดได้ระหว่างอีกนิ้วจับจอยอยู่ (ผู้ใช้ 28 ต.ค.: สลับเดิน/วิ่งขณะเคลื่อนที่)
 * มือถือส่ง click ให้เฉพาะนิ้วแรก — นิ้วที่สองแตะปุ่มจึงเงียบ · ใช้ pointerdown แทน (ทำงานทันทีที่แตะ)
 * click ที่ตามมาจากนิ้วเดียวกันถูกเมิน · click ที่ไม่ได้มาจากนิ้ว/เมาส์ (Enter/Space บนปุ่มที่โฟกัส) ยังใช้ได้
 */
function onTap(el, fn) {
  let fromPointer = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    fromPointer = true;
    fn();
  });
  el.addEventListener('click', (e) => {
    if (fromPointer || e.detail > 0) { fromPointer = false; return; }
    fn();
  });
}
onTap($('btnAct'), () => { if (!paused) use(nearPlace()); });
// ปุ่ม/ฉากพวกนี้ทำงานตั้งแต่นิ้วแตะลง — ถ้าเปิดหน้าต่าง หน้าต่างจะโผล่มาอยู่ใต้นิ้ว แล้ว Chrome มือถือส่ง click ตามไปตกที่พื้นหลังของมัน = ปิดเองทันที
// (23 ธ.ค. 2026 — แผนที่ล่องเรือ แตะแล้วไม่ขึ้น) → click ที่ตกคนละที่กับจุดที่นิ้วแตะลง ไม่นับ
let pressOn = null;
window.addEventListener('pointerdown', (e) => { pressOn = e.pointerType === 'mouse' ? null : e.target.closest?.('#town, #btnAct, #btnEmote, #btnRun, #btnJump'); }, { capture: true });
window.addEventListener('click', (e) => {
  if (pressOn && e.detail > 0 && !pressOn.contains(e.target)) { e.stopPropagation(); e.preventDefault(); }
  pressOn = null;
}, { capture: true });

// ── วงล้อท่าทาง (ปุ่มข้างจอย / Q) ─────────────────────────────
// ผู้ใช้ 28 ต.ค.: กดแล้วเป็นวงล้อกลางจอ ท่าเรียงรอบวง (ท่าค้างโทนม่วง · ท่าเล่นโทนชมพู)
// กลางวง = ท่าแอ็คของชุดระดับ S ที่ใส่อยู่ · ชุดที่ไม่มีท่าแอ็ค = กลางวงเป็นปุ่มปิด
// สร้างใหม่ทุกครั้งที่เปิด (เปลี่ยนชุดแล้วกลางวงเปลี่ยนตาม) · กดท่าที่ทำค้างอยู่ซ้ำ = เลิกท่า · แตะนอกวง / Esc = ปิด
const emotePick = $('emotePick');
const emoteOpen = () => !emotePick.classList.contains('hidden');
const X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
function paintEmotes() {
  const list = emoteList(townSkin().outfit);
  const on = emoteId();
  const ring = list.filter((d) => d.kind !== 'act');
  const act = list.find((d) => d.kind === 'act');
  const wheel = document.createElement('div');
  wheel.className = 'emowheel';
  ring.forEach((d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'emo ' + d.kind + (on === d.id ? ' on' : '');
    b.dataset.id = d.id;
    b.setAttribute('role', 'menuitem');
    b.setAttribute('aria-label', d.name);
    b.style.setProperty('--a', (i / ring.length) * 360 + 'deg');   // เริ่มบนสุด วนตามเข็ม
    b.style.setProperty('--i', String(i));
    b.innerHTML = '<i aria-hidden="true"></i><span></span>';
    b.firstChild.textContent = d.icon;
    b.lastChild.textContent = d.name;
    wheel.append(b);
  });
  const core = document.createElement('button');
  core.type = 'button';
  if (act) {
    core.className = 'emocore s emo-act' + (on === 'act' ? ' on' : '');
    core.dataset.id = 'act';
    core.setAttribute('role', 'menuitem');
    core.setAttribute('aria-label', act.name);
    core.innerHTML = '<i aria-hidden="true">✨</i><b>ท่าแอ็ค</b><small></small>';
    core.querySelector('small').textContent = townSkin().outfit.name;
  } else {
    core.className = 'emocore x';
    core.setAttribute('aria-label', 'ปิด');
    core.innerHTML = X_ICON + '<small>ปิด</small>';
  }
  wheel.append(core);
  emotePick.replaceChildren(wheel);
}
function toggleEmotes(open = !emoteOpen()) {
  if (open && paused) return;
  if (open) paintEmotes();
  emotePick.classList.toggle('hidden', !open);
  $('btnEmote').setAttribute('aria-expanded', open ? 'true' : 'false');
  $('btnEmote').classList.toggle('on', open);
}
emotePick.addEventListener('click', (e) => {
  const b = e.target.closest('.emo, .emo-act');
  if (!b && e.target.closest('.emowheel') && !e.target.closest('.emocore')) return;   // แตะช่องว่างในวง = ไม่ปิด
  if (b) {
    if (emoteId() === b.dataset.id) stopEmote();
    else {
      // หยุดเดินไปจุดหมาย / ลุกจากม้านั่ง ก่อนทำท่า
      cat.target = null; cat.pending = null; mark = null; cat.sit = null;
      startEmote(b.dataset.id, townSkin().outfit, tick);
    }
  }
  toggleEmotes(false);   // เลือกแล้ว / กดปุ่มปิดกลางวง / แตะนอกวง = ปิด
});
onTap($('btnEmote'), () => toggleEmotes());

// ── ห้องแต่งตัว (ปุ่มไม้แขวนเสื้อขวาบน) ──────────────────────────
// ชุดที่มีอยู่ทั้งหมด (wearable) วาดเป็นรูปน้องตัวจริงใส่ชุดนั้น · แตะ = ใส่ทันที (setOutfit ตัวเดียวกับเกม จำไว้ในบัญชี)
// รูปชุดวาดครั้งเดียวต่อการเปิดห้อง (ไม่วาดทุกเฟรม) · เปลี่ยนชุดแล้วเลิกท่าทางที่ทำอยู่ (ท่าแอ็คเป็นของชุดเดิม)
let wardTab = 'outfit';   // 'outfit' | 'cat'
function paintWardrobe() {
  for (const t of document.querySelectorAll('.wtab')) {
    const on = t.dataset.tab === wardTab;
    t.classList.toggle('on', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  }
  $('wardGrid').classList.toggle('cats', wardTab === 'cat');
  $('wardGrid').classList.add('pics');   // สองแท็บใช้การ์ดรูปแบบเดียวกัน (ผู้ใช้ 4 ธ.ค.)
  $('wardGrid').setAttribute('aria-label', wardTab === 'cat' ? 'น้องแมว' : 'ชุด');
  if (wardTab === 'cat') return paintCats();
  const grid = $('wardGrid');
  grid.replaceChildren();
  const base = townBase();
  const now = (tryOutfit || getOutfit()).id;
  const test = wallet().mode !== 'server';
  $('wardSub').textContent = test
    ? 'โหมดทดลอง: มีครบทุกชุด · ชุดที่ยังไม่มี = ลองใส่ในเมือง (ไม่บันทึก)'
    : 'แตะชุดเพื่อใส่ได้เลย · ได้ชุดเพิ่มจากตู้กาช่าในเกม';
  // รูปชุด = รูปการ์ดเดียวกับหน้าสกิน (รูปจากหลังบ้าน · ไม่มี = ภาพวาดเดิม) — ผู้ใช้ขอ 4 ธ.ค. 2026
  syncOutfitCards();
  const all = test ? OUTFITS : wearable(), fresh = (o) => wardNew.has(o.id);
  for (const o of [...all.filter((x) => x.id === 'none'), ...all.filter(fresh), ...all.filter((x) => x.id !== 'none' && !fresh(x))]) {   // ชุดที่เพิ่งสุ่มได้ขึ้นก่อน
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ward' + (o.id === now ? ' on' : '');
    b.dataset.id = o.id;
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', o.id === now ? 'true' : 'false');
    const box = document.createElement('div');
    box.className = 'wpic';
    const pic = document.createElement('img');
    pic.className = 'oc-img';
    pic.alt = '';
    box.append(pic);
    paintOutfitImg(pic, base, o);
    const name = document.createElement('span');
    name.textContent = o.name;
    b.append(box, name);
    if (o.rarity) {
      const tag = document.createElement('i');
      tag.className = 'wtag';
      tag.textContent = RARITY[o.rarity].short;
      tag.style.background = RARITY[o.rarity].color;
      b.append(tag);
    }
    if (fresh(o)) {
      const n = document.createElement('i');
      n.className = 'wnew';
      n.textContent = 'ใหม่';
      b.append(n);
    }
    if (!isOwned(o.id)) {
      b.classList.add('try');
      const t = document.createElement('i');
      t.className = 'wtry';
      t.textContent = 'ลองใส่';
      b.append(t);
    }
    grid.append(b);
  }
}
// ปุ่มดาวพรติดตัว (ผู้ใช้ 5 ธ.ค. 2026) — เปิดหน้า "พรติดตัวของฉัน" ซ้อนในหน้านี้เลย ไม่พาไปที่อื่น
//   bless.html ใน iframe เต็มจอ (หน้าตา/ข้อมูลชุดเดียวกับหน้าแรก · src/bless-main.js) · ปุ่มกลับในหน้านั้นส่ง 'bless-close' มาปิด
//   โหลดรอไว้ล่วงหน้าแบบซ่อน (?warm=1) ตั้งแต่เข้าเมือง แล้วเก็บไว้ใช้ซ้ำ — เดิมสร้างตอนกด ค้างหน้ามืดรอโหลดอยู่พักหนึ่ง (ผู้ใช้ 5 ธ.ค.)
//   ตอนซ่อน = display: none (ไม่วาด ไม่กินเครื่อง) · เปิด = ส่ง bless-show → หน้าในวาดข้อมูลใหม่ + ท่าเข้า → ตอบ bless-ready แล้วจางเข้า
let blessOv = null, blessBooted = false, blessOpen = false;
function ensureBless() {
  if (blessOv) return blessOv;
  blessOv = document.createElement('div');
  blessOv.className = 'bless-ov idle';
  blessOv.innerHTML = '<iframe src="./bless.html?warm=1" title="พรติดตัวของฉัน"></iframe>';
  document.body.appendChild(blessOv);
  return blessOv;
}
const blessPost = (type) => blessOv?.querySelector('iframe').contentWindow?.postMessage({ type }, location.origin);
function closeBless() {
  if (!blessOpen || blessOv.classList.contains('out')) return;
  // จางออกนุ่ม ๆ (ผู้ใช้ 5 ธ.ค.: เดิมวาปหาย) แล้วซ่อนเก็บไว้ใช้รอบหน้า + ให้ห้องเดินต่อ
  const ov = blessOv, fr = ov.querySelector('iframe');
  ov.classList.add('out');
  const a1 = fr.animate([{ transform: 'none' }, { transform: 'scale(1.03)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
  const a2 = ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease', fill: 'forwards' });
  const done = () => {
    a1.cancel();
    a2.cancel();
    ov.classList.add('idle');
    blessPost('bless-hide');
    ov.classList.remove('on', 'out');
    blessOpen = false;
    paused = false;
    window.focus();
  };
  a2.finished.then(done, done);
}
$('btnBless').addEventListener('click', () => {
  if (paused || photo || blessOpen) return;
  sfx('click');
  toggleEmotes(false);
  paused = true;
  blessOpen = true;
  ensureBless().classList.remove('idle');   // พื้นมืดจางเข้า (blessOvIn เริ่มใหม่ทุกครั้งที่เลิกซ่อน)
  if (blessBooted) blessPost('bless-show');   // ยังโหลดไม่เสร็จ = รอ bless-booted แล้วค่อยส่ง
  blessOv.querySelector('iframe').focus();
});
window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || !blessOv) return;
  if (e.data?.type === 'bless-booted') { blessBooted = true; if (blessOpen) blessPost('bless-show'); }
  if (e.data?.type === 'bless-ready' && blessOpen) blessOv.classList.add('on');
  if (e.data?.type === 'bless-close') closeBless();
});
// โหลดรอตอนเครื่องว่างหลังเข้าเมืองสักพัก — ไม่แย่งจังหวะตอนห้องเพิ่งเปิด
setTimeout(() => (window.requestIdleCallback || ((f) => setTimeout(f, 0)))(() => ensureBless(), { timeout: 4000 }), 2500);
$('btnWard').addEventListener('click', () => {
  if (paused) return;
  toggleEmotes(false);
  paused = true;
  paintWardrobe();
  $('wardOv').classList.remove('hidden');
});
/** รายการน้องแมว: ตัวที่มีจริงก่อน · โหมดทดลองต่อด้วยทุกสีขน (ลองเป็น) */
function catWardList(test) {
  const out = [
    { id: 'orange', skin: skinById('orange'), sub: 'ตัวหลัก' },
    ...grownCats().map((c) => { const s = catSkin(c); return { id: catSkinId(c), skin: s, sub: s.breedName }; }),
  ];
  if (test) for (const s of SKINS) if (s.id !== 'orange' && s.id !== CUSTOM_ID) out.push({ id: 'try:' + s.id, skin: s, try: true });
  return out;
}
function paintCats() {
  const grid = $('wardGrid');
  grid.replaceChildren();
  const test = wallet().mode !== 'server';
  $('wardSub').textContent = test
    ? 'โหมดทดลอง: มีครบทุกสี · สีที่ยังไม่มี = ลองเป็นในเมือง (ไม่บันทึก)'
    : 'แตะน้องเพื่อเปลี่ยนตัว · น้องจากกล่องที่โตแล้วมาเดินเล่นได้';
  const now = tryCat ? 'try:' + tryCat.id : getSkin().id;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const x of catWardList(test)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ward' + (x.id === now ? ' on' : '') + (x.try ? ' try' : '');
    b.dataset.id = x.id;
    b.setAttribute('role', 'option');
    b.setAttribute('aria-selected', x.id === now ? 'true' : 'false');
    // การ์ดรูปแบบเดียวกับแท็บชุด: น้องตัวเปล่าในห้องลาเวนเดอร์ (ภาพวาดเดิมของการ์ดชุด) · วาดนอกจอแล้วใส่เป็นรูปนิ่ง (กันรูปแยกจากกรอบตอนเลื่อน)
    const box = document.createElement('div');
    box.className = 'wpic';
    const pic = document.createElement('img');
    pic.alt = '';
    const cv = document.createElement('canvas');
    cv.width = OC_W * dpr;
    cv.height = OC_H * dpr;
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    // ตัวน้องเต็มการ์ดราวรูปการ์ดชุด · ตัววาดโมจิตัวเดียวกับในเมือง
    drawOutfitArt(g, x.skin, null, (c, cx, feet) =>
      drawCat2(c, cx, feet, (OC_H * 1.05) * SC / 110, { ...x.skin, outfit: null }, 0, { k: 1, shape: { turn: 0 } }));
    pic.src = cv.toDataURL();
    box.append(pic);
    const name = document.createElement('span');
    name.textContent = x.skin.name;
    b.append(box, name);
    if (x.sub) {
      const sub = document.createElement('small');
      sub.textContent = x.sub;
      b.append(sub);
    }
    if (x.try) {
      const t = document.createElement('i');
      t.className = 'wtry';
      t.textContent = 'ลองเป็น';
      b.append(t);
    }
    grid.append(b);
  }
}
for (const t of document.querySelectorAll('.wtab')) {
  t.addEventListener('click', () => {
    if (wardTab === t.dataset.tab) return;
    wardTab = t.dataset.tab;
    sfx('click');
    paintWardrobe();
    $('wardGrid').scrollTop = 0;
  });
}
$('wardX').addEventListener('click', closeAll);
$('wardOv').addEventListener('click', (e) => { if (e.target === $('wardOv')) closeAll(); });
$('wardGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.ward');
  if (!b || b.classList.contains('on')) return;
  const id = b.dataset.id;
  if (wardTab === 'cat') {
    if (id.startsWith('try:')) tryCat = SKINS.find((s) => s.id === id.slice(4)) || null;
    else { setSkin(id); tryCat = null; saveLook({ skin: id }); }
  } else if (isOwned(id)) { setOutfit(id); tryOutfit = null; if (!isLent(id)) saveLook({ outfit: id }); }
  else tryOutfit = OUTFITS.find((o) => o.id === id) || null;
  stopEmote(true);
  sfx('collect');
  for (const x of $('wardGrid').querySelectorAll('.ward')) {
    const on = x === b;
    x.classList.toggle('on', on);
    x.setAttribute('aria-selected', on ? 'true' : 'false');
  }
});

// ── ตั้งค่า (เฉพาะหน้าเมือง) ───────────────────────────────────
// หัวข้อเสียง: เพลง / เอฟเฟกต์ — เก็บระดับแยกจากเกม (setTownMix ใน audio.js) · เพลง 0% = หยุดเพลงจริง
function paintVol(id, ch) {
  const v = Math.round(getTownMix(ch) * 100);
  $(id).value = String(v);
  $(id + 'Out').textContent = v + '%';
  $(id).style.setProperty('--fill', v + '%');
}
function openSettings() {
  toggleEmotes(false);
  paused = true;
  paintVol('volMusic', 'music');
  paintVol('volSfx', 'sfx');
  paintMute('volMusic', 'music', 'เสียงเพลง');
  paintMute('volSfx', 'sfx', 'เสียงเอฟเฟกต์');
  paintLightSeg();
  $('setOv').classList.remove('hidden');
}
$('btnSet').addEventListener('click', openSettings);
$('setX').addEventListener('click', closeAll);
$('setOv').addEventListener('click', (e) => { if (e.target === $('setOv')) closeAll(); });
$('volMusic').addEventListener('input', () => {
  setTownMix('music', Number($('volMusic').value) / 100);
  paintVol('volMusic', 'music');
  paintMute('volMusic', 'music', 'เสียงเพลง');
  applyVol('music');
});
// ปุ่มลำโพง (เหมือนหน้าแรก): ดังอยู่ = คลื่นเสียง · เงียบ = กากบาทพื้นแดง · กดปิดแล้วเปิดคืน = กลับระดับเดิมของช่องนั้น
const volBeforeMute = { music: 0, sfx: 0 };
function paintMute(id, ch, name) {
  const b = $(id + 'Mute');
  const muted = getTownMix(ch) <= 0;
  b.classList.toggle('muted', muted);
  b.setAttribute('aria-pressed', String(muted));
  b.setAttribute('aria-label', (muted ? 'เปิด' : 'ปิด') + name);
}
function applyVol(ch) {
  wakeAudio();   // พัก/เล่นเพลงตามระดับใหม่ (syncMusic)
}
for (const [id, ch, name] of [['volMusic', 'music', 'เสียงเพลง'], ['volSfx', 'sfx', 'เสียงเอฟเฟกต์']]) {
  $(id + 'Mute').addEventListener('click', () => {
    if (getTownMix(ch) > 0) { volBeforeMute[ch] = getTownMix(ch); setTownMix(ch, 0); }
    else setTownMix(ch, volBeforeMute[ch] > 0 ? volBeforeMute[ch] : 0.8);
    paintVol(id, ch);
    paintMute(id, ch, name);
    applyVol(ch);
    if (ch === 'sfx' && getTownMix('sfx') > 0) sfx('jump');
  });
}

// แตะพื้นเพื่อเดิน (ผู้ใช้ 28 ต.ค.: ค่าเริ่มต้น = ปิด) — ปิด: แตะพื้นไม่เดิน · แตะร้านเข้าได้เฉพาะตอนยืนหน้าประตู
const TAP_KEY = 'cookie-runner:town:tapMove';
let tapMove = false;
try { tapMove = localStorage.getItem(TAP_KEY) === '1'; } catch { /* ใช้ค่าเริ่มต้น */ }
function paintTapMove() {
  $('tapMove').setAttribute('aria-checked', String(tapMove));
  document.body.classList.toggle('tapmove', tapMove);
}
$('tapMove').addEventListener('click', () => {
  tapMove = !tapMove;
  try { localStorage.setItem(TAP_KEY, tapMove ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ }
  if (!tapMove) { cat.target = null; cat.pending = null; mark = null; }
  paintTapMove();
});
paintTapMove();

// แสงและเงา: ผู้เล่นเลือกเอง ปิด/อ่อน/กลาง/เข้ม (ผู้ใช้ 16 พ.ย. 2026) · จำไว้ในเครื่องนี้ (light-fx.js) · ค่าเริ่มต้น = กลาง
function paintLightSeg() {
  for (const b of $('lightSeg').querySelectorAll('button')) b.setAttribute('aria-checked', String(Number(b.dataset.lv) === lightFxLevel()));
  $('rimSw').setAttribute('aria-checked', String(rimOn()));
  $('rimSw').closest('.setrow').classList.toggle('dim', !lightFxLevel());
  $('castSw').setAttribute('aria-checked', String(castOn()));
  $('castSw').closest('.setrow').classList.toggle('dim', !lightFxLevel());   // แสงปิดอยู่ = สวิตช์นี้ไม่มีผล (จางลง)
}
// เส้นแสงรอบตัว (rim-light.js · ผู้ใช้ 16 พ.ย.) — เปิด/ปิดแยกจากระดับแสง · จำในเครื่อง
$('rimSw').addEventListener('click', () => { setRimOn(!rimOn()); paintLightSeg(); sfx('click'); });
$('castSw').addEventListener('click', () => { setCastOn(!castOn()); paintLightSeg(); sfx('click'); });
$('lightSeg').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  setLightFxLevel(Number(b.dataset.lv));
  paintLightSeg();
  sfx('click');
});
paintLightSeg();

// คำพูดลูกแมวพายเรือ: เปิด/ปิดในตั้งค่า (ผู้ใช้ 1 พ.ย.) · จำไว้ในเครื่องนี้ (ค่าเริ่มต้น = เปิด)
const FERRY_TALK_KEY = 'cookie-runner:town:ferryTalk';
let ferryTalkOn = true;
try { ferryTalkOn = localStorage.getItem(FERRY_TALK_KEY) !== '0'; } catch { /* ใช้ค่าเริ่มต้น */ }
function paintFerryTalk() { $('ferryTalkSw').setAttribute('aria-checked', String(ferryTalkOn)); }
$('ferryTalkSw').addEventListener('click', () => {
  ferryTalkOn = !ferryTalkOn;
  try { localStorage.setItem(FERRY_TALK_KEY, ferryTalkOn ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ }
  if (!ferryTalkOn) for (const b of boats) b.talk = null;   // ปิด = ฟองที่ค้างอยู่หายทันที
  paintFerryTalk();
});
paintFerryTalk();

// แถบสอนปุ่มด้านล่าง (คอม): ผู้เล่นซ่อนได้ (ผู้ใช้ 31 ต.ค.) — กด H หรือสวิตช์ในตั้งค่า · จำไว้ในเครื่องนี้ (ค่าเริ่มต้น = แสดง)
const KEYHINT_KEY = 'cookie-runner:town:keyHint';
let keyHint = true;
try { keyHint = localStorage.getItem(KEYHINT_KEY) !== '0'; } catch { /* ใช้ค่าเริ่มต้น */ }
function paintKeyHint() {
  $('keyHintSw').setAttribute('aria-checked', String(keyHint));
  document.body.classList.toggle('hide-keyhint', !keyHint);
  // ปุ่มแยกมุมขวาล่าง (ผู้ใช้ 31 ต.ค.): บอกว่ากดแล้วจะเกิดอะไร — ซ่อนอยู่ = "แสดงปุ่มสอน"
  $('khToggleText').textContent = keyHint ? 'ซ่อนปุ่มสอน' : 'แสดงปุ่มสอน';
  $('khToggle').setAttribute('aria-pressed', String(!keyHint));
}
function setKeyHint(on) {
  keyHint = on;
  try { localStorage.setItem(KEYHINT_KEY, on ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ }
  paintKeyHint();
}
$('keyHintSw').addEventListener('click', () => setKeyHint(!keyHint));
$('khToggle').addEventListener('click', (e) => { setKeyHint(!keyHint); e.currentTarget.blur(); sfx('click'); });
paintKeyHint();

let sfxPreviewAt = 0;
$('volSfx').addEventListener('input', () => {
  setTownMix('sfx', Number($('volSfx').value) / 100);
  paintVol('volSfx', 'sfx');
  paintMute('volSfx', 'sfx', 'เสียงเอฟเฟกต์');
  wakeAudio();
  // ฟังตัวอย่างตอนเลื่อน (เว้นช่วงกันเสียงรัว)
  const now = performance.now();
  if (now - sfxPreviewAt > 220) { sfxPreviewAt = now; sfx('jump'); }
});
function paintRun() {
  const b = $('btnRun');
  b.classList.toggle('on', running);
  b.setAttribute('aria-pressed', running ? 'true' : 'false');
  $('runLab').textContent = running ? 'วิ่ง!' : 'เดิน';
}
onTap($('btnRun'), () => { running = !running; paintRun(); });
paintRun();

// อ่านปุ่มจากตำแหน่งบนแป้น (e.code) ไม่ใช่ตัวอักษร — แป้นภาษาไทยกด E ได้ "ำ" กด Q ได้ "ๆ"
const keyOf = (e) => ({ KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyS: 'down', ArrowDown: 'down',
  KeyW: 'jump', ArrowUp: 'jump', Space: 'jump', Enter: 'jump', NumpadEnter: 'jump', KeyE: 'use', KeyQ: 'emote',
  ShiftLeft: 'shift', ShiftRight: 'shift', Escape: 'esc' })[e.code]
  || ({ Enter: 'jump', ' ': 'jump', Shift: 'shift', Escape: 'esc' })[e.key];
const SCOPE_KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
window.addEventListener('keydown', (e) => {
  // พิมพ์ในช่องข้อความ (ขอพร) = ไม่ใช่ปุ่มเดิน/กระโดด · Esc = ปิดหน้าต่าง
  if (e.target?.matches?.('textarea, input')) { if (e.code === 'Escape') { closeWish(); closeChat(); } return; }
  // แชต (ออนไลน์ในปราสาท): T เปิด/ปิดแผง · Esc ปิด
  if (e.code === 'KeyT' && chatHere() && !e.repeat && (chatOpen() || !paused)) { e.preventDefault(); toggleChat(); return; }
  if (e.code === 'Escape' && chatOpen()) { closeChat(); return; }
  if ((e.code === 'Enter' || e.code === 'NumpadEnter') && chatOpen() && onlineMember()) { e.preventDefault(); focusChat(); return; }
  if (scope) {
    // ส่องกล้องอยู่: ลูกศร/WASD เลื่อน · + − ซูม · Esc / E ออก (e.code — แป้นไทยก็กดได้)
    const m = SCOPE_KEY[e.code];
    if (m) { e.preventDefault(); skeys[m] = true; }
    else if (!e.repeat && (e.code === 'Escape' || e.code === 'KeyE')) endScope();
    else if (e.code === 'Equal' || e.code === 'NumpadAdd') scopeZoom(scope, 1.12);
    else if (e.code === 'Minus' || e.code === 'NumpadSubtract') scopeZoom(scope, 1 / 1.12);
    return;
  }
  if (ride?.ph === 'dock' && !e.repeat) {
    if (e.code === 'KeyE') { dockChoice(false); return; }
    if (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') { e.preventDefault(); dockChoice(true); return; }
  }
  if (photo) {
    // ถ่ายรูปอยู่: Esc = ออก · ถ่ายเสร็จแล้ว ปุ่มใดก็ได้ = ถ่ายใหม่ · หน้าเลือกท่า Enter/Space = กดชัตเตอร์
    if (e.repeat) return;
    if (e.key === 'Escape') endPhoto();
    else if (photo.phase === 'shot') { e.preventDefault(); photoAgain(); }
    else if (photo.phase === 'pose' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter')) {
      if (e.target !== document.body && e.target.matches?.(':focus-visible')) return;   // ปุ่มที่เลือกด้วย Tab = กดปุ่มนั้น
      e.preventDefault(); shutter();
    }
    return;
  }
  const k = keyOf(e);
  if (!routeOv.classList.contains('hidden') && (k === 'left' || k === 'right')) {   // หน้าแผนที่ล่องเรือ: ←/→ เลื่อนแผนที่
    e.preventDefault();
    if (!e.repeat) rmStep(k === 'left' ? -1 : 1);
    return;
  }
  if (k === 'shift') { if (!e.repeat && !paused) { running = !running; paintRun(); toast(running ? 'วิ่ง' : 'เดิน'); } }   // สลับเหมือนปุ่มวิ่งบนมือถือ
  else if (k === 'left') keys.left = true;
  else if (k === 'right') keys.right = true;
  else if (k === 'down' && !paused) {
    e.preventDefault();
    if (!e.repeat) wantDrop = true;
  }
  else if (k === 'jump' && !paused) {
    // ปุ่มที่เลือกด้วย Tab อยู่ (กรอบโฟกัสขึ้น) = ให้ Enter/Space กดปุ่มนั้นตามปกติ ไม่กระโดด
    if (e.target !== document.body && e.target.matches?.(':focus-visible')) return;
    e.preventDefault();
    if (!e.repeat) jump();   // กดค้างไม่เด้งรัว
  }
  else if (k === 'use' && !paused && !e.repeat) use(nearPlace());
  else if (k === 'emote' && !paused && !e.repeat) toggleEmotes();
  else if (k === 'esc') closeAll();
  else if (e.code === 'KeyH' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) setKeyHint(!keyHint);   // e.code: แป้นไทยก็กดได้
});
window.addEventListener('keyup', (e) => {
  if (SCOPE_KEY[e.code]) skeys[SCOPE_KEY[e.code]] = false;
  const k = keyOf(e);
  if (k === 'left') keys.left = false;
  else if (k === 'right') keys.right = false;
});

// แตะในฉาก: โดนร้าน/ม้านั่ง/ปราสาท = เดินไปหน้าประตูแล้วใช้งาน · โดนที่อื่น = เดินไปตรงนั้น
// ถ่ายรูปอยู่: แตะตรงไหนก็ได้ = กลับ (จับก่อนปุ่มอื่น ๆ — ปุ่มซ่อนอยู่แล้ว)
window.addEventListener('pointerdown', (e) => { if (photo?.phase === 'shot') { e.stopPropagation(); e.preventDefault(); photoAgain(); } }, { capture: true });
// มือถือ: ขอบล่องหนของปุ่มท่าทาง/วิ่งทับเบาะเรือได้ (ลำที่อยู่ค่อนไปทางขวาจอ) — แตะใกล้เบาะกว่ากลางปุ่ม = ขึ้นเรือ
window.addEventListener('pointerdown', (e) => {
  const btn = e.target.closest?.('#btnEmote, #btnRun');
  if (!btn || paused || ride || photo || scope || WD !== TOWN || scene !== 'town') return;
  const r = cv.getBoundingClientRect(), u = (r.width / cv.width) * k, q = btn.getBoundingClientRect();   // u = จุดจอต่อหน่วยโลก
  const far = (b) => { const s = boatSeat(b); return Math.hypot(e.clientX - r.left - (s.x - camX) * u, e.clientY - r.top - (s.y - 8 + camY) * u); };
  const b = boats.find((o) => o.st === 'home' && far(o) < Math.max(30, 20 * u) && far(o) < Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2));
  if (!b) return;
  e.stopPropagation(); e.preventDefault(); mark = null; goBoat(dockOf(b));
}, { capture: true });
cv.addEventListener('pointerdown', (e) => {
  if (scope) {
    if (scope.dir > 0) { scopePts.set(e.pointerId, scopeXY(e)); scope.drag = true; }
    return;
  }
  if (paused) return;
  if (picnicSkip()) return;   // กล้องไปดูหุ่นทำขนมอยู่: แตะครั้งแรก = พากล้องกลับมาหาน้องก่อน
  const r = cv.getBoundingClientRect();
  const sx = ((e.clientX - r.left) / r.width) * cv.width / k;
  const sy = ((e.clientY - r.top) / r.height) * cv.height / k;
  const wx = sx + camX, wy = sy - camY;
  // แตะผิวน้ำ = จ๋อม น้ำกระเพื่อมเป็นวง (น้องยังเดินตามไปริมน้ำเหมือนเดิม)
  if (WD === TOWN && scene === 'town' && isRiver(wx, wy) && !boats.some((b) => Math.abs(wx - b.x) < 80 && wy > H - 60)) { touchRiver(wx, wy, 4.5, true); splashAt(wx, wy, 6, tick, false); sfx('waterStep'); }
  // ก้อนเมฆ/ไอแพดในเลานจ์ = ปุ่มจริง กดได้ทุกระยะ (ไม่ขึ้นกับตั้งค่าแตะพื้นให้เดิน)
  if (WD === TOWN && !ride && onUpgradePad(SHOP_UP, wx, wy)) { mark = null; sfx('click'); useShowpad(SHOWPAD); return; }
  // แตะตัวตึก (เหนือเส้นถนน) = ไปเข้าร้าน · แตะถนนหน้าร้าน = แค่เดินไปตรงนั้น (ไม่เปิดร้านเอง) · แตะเรือที่จอดอยู่ = ไปขึ้นลำนั้น
  const tapBoat = WD === TOWN && !ride && boats.find((b) => b.st === 'home' && Math.abs(wx - b.x) < 86 && wy > GY - 16);
  const hit = tapBoat ? dockOf(tapBoat) : WD.places.find((p) => {
    const gy = p.gy ?? GY;
    return p.kind !== 'deco' && p.kind !== 'pier' && wx >= p.x && wx <= p.x + p.w && wy >= gy - p.h - 20 && wy <= gy + (p.tapDy ?? -4);
  });
  if (tapBoat) { mark = null; goBoat(hit); }
  else if (hit) {
    mark = null;
    if (hit.tap) use(hit);   // โคมไฟ: แตะแล้วเปิด/ปิดทันที ไม่ต้องเดินไป
    else if (nearPlace() === hit) use(hit);
    else if (tapMove) { cat.target = (SEAT[hit.kind] && seatX(hit, wx, seatsTaken(hit))) ?? seatX(hit, wx); cat.pending = hit; }   // แตะที่นั่ง = เดินไปช่องว่างที่ใกล้สุด
  } else if (tapMove) {
    cat.target = Math.max(40, Math.min(WD.w - 40, wx));
    cat.pending = null;
    mark = { x: cat.target, t: tick };   // รอยอุ้งเท้าตรงจุดหมาย
  }
});

// ── ยก/ลาก/ลูบน้องในห้องเลี้ยง (ผู้ใช้ 15 พ.ย. 2026 — home-cats.js grabKit/dropGrab/petKit) ──
// นิ้วลงบนตัวน้อง = จับไว้ก่อน (ไม่สั่งตัวเราเดิน) · ลากเกิน 8 จุด = ยกขึ้น · ไม่ขยับแล้วปล่อย = ลูบ
function nurseXY(e) {
  const r = cv.getBoundingClientRect();
  const sx = ((e.clientX - r.left) / r.width) * cv.width / k, sy = ((e.clientY - r.top) / r.height) * cv.height / k;
  return { sx, sy, wx: sx + camX, wy: sy - camY };
}
cv.addEventListener('pointerdown', (e) => {
  if (WD !== NURSERY || paused || scope || photo || kd) return;
  const p = nurseXY(e), kit = kitAt(kitsNow(), p.wx, p.wy);
  if (!kit) return;
  e.stopImmediatePropagation(); e.preventDefault();
  kd = { kit, x0: p.sx, y0: p.sy, sx: p.sx, sy: p.sy, moved: false, id: e.pointerId };
  try { cv.setPointerCapture(e.pointerId); } catch { /* บางเครื่องไม่รองรับ — ยังลากได้ผ่าน window */ }
}, { capture: true });
window.addEventListener('pointermove', (e) => {
  if (!kd || e.pointerId !== kd.id) return;
  const p = nurseXY(e);
  kd.sx = p.sx; kd.sy = p.sy;
  if (!kd.moved && Math.hypot(p.sx - kd.x0, p.sy - kd.y0) > 8) { kd.moved = true; grabKit(kitsNow(), kd.kit, p.wx, p.wy); }
});
function kitRelease(e) {
  if (!kd || e.pointerId !== kd.id) return;
  if (kd.moved) { const what = dropGrab(kitsNow()); if (what) toast(`${kd.kit.name} · ${what}`); }
  else if (e.type === 'pointerup') {
    petKit(kitsNow(), kd.kit);
    peekToday(catById(kd.kit.cat?.id) || kd.kit.cat);   // แตะน้อง = ลูบ + การ์ดเล็ก "วันนี้ของน้อง" ลอยบนจอสักพัก (today-card.js)
  }
  kd = null;
}
window.addEventListener('pointerup', kitRelease);
window.addEventListener('pointercancel', kitRelease);

// ปุ่ม L = เปิด/ปิดชั้นแสง (ทุกฉากที่มีแสง) — e.code (แป้นไทยกด L ได้ "ส")
window.addEventListener('keydown', (e) => {
  if (e.code !== 'KeyL' || e.repeat || e.target?.matches?.('textarea, input')) return;
  if (scene === 'shop' || !sceneEnv()) return;
  toast(toggleLightFx() ? '✨ เอฟเฟกต์แสง: เปิด' : 'เอฟเฟกต์แสง: ปิด');
});
if (import.meta.env.DEV) window.__lightfx = { on: lightFxOn, toggle: toggleLightFx };
if (import.meta.env.DEV) window.__addPeer = (dx = 120, look = {}) => { const q = newPeer('t' + Math.random().toString(36).slice(2, 6)); Object.assign(q, { w: WD.id, x: cat.x + dx, y: WD.ground(cat.x + dx), name: 'เพื่อนทดสอบ' }, look); q.P.y = q.y; peers.set(q.id, q); return q.id; };
if (import.meta.env.DEV) window.__peers = peers;   // ทดสอบแสง/เงากับแมวตัวอื่น (dev)
if (import.meta.env.DEV) window.__ride = (i = 0, ...ids) => { startRide(boats[i], (ids.length ? ids : ['food']).map((id) => BOAT_STOPS.find((s) => s.id === id))); return boats[i].name; };   // ทดสอบ: ล่องเรือทันที (dev)
if (import.meta.env.DEV) window.__boats = boats;
if (import.meta.env.DEV) window.__lamp = () => toggleLamp(tick);   // ทดสอบ: เปิด/ปิดโคมชั้น 2 (dev)
if (import.meta.env.DEV) window.__tp = (x, y = null) => { cat.x = x; cat.y = y ?? WD.ground(x); cat.target = null; if (y != null) { cat.P.onGround = false; cat.P.vy = 0; cat.on = null; cat.deck = y <= MILL_DECK; } return x; };   // ทดสอบ: วาร์ปไปจุด x (y = ปล่อยตกจากความสูงนั้น) (dev)
if (import.meta.env.DEV) window.__lift = (up, hold) => { lift = liftFor(up); lift.hold = hold; paused = true; cat.x = lift.x0; cat.y = lift.y0; cat.on = up ? null : DECK; cat.deck = !up; return hold; };   // ทดสอบ: ออร่ากังหันค้างที่เฟรม hold
if (import.meta.env.DEV) window.__catScr = () => { const r = cv.getBoundingClientRect(); return { x: r.left + (cat.x - camX) * k * r.width / cv.width, y: r.top + (cat.y + camY) * k * r.height / cv.height }; };   // ทดสอบแสงขอบ: จุดเท้าน้องบนจอ
// แผงเทสของเมืองและปราสาท (เวลา · เสกเงิน · แสงเงา) — เครื่องพัฒนา + เว็บทดสอบเท่านั้น · ซ่อนได้ในตั้งค่า
if (import.meta.env.DEV || ON_TEST_SITE) import('./light-fx-panel.js').then((m) => {
  const at = () => (IN_CASTLE() ? 'castle' : 'town');
  $('testSec').classList.remove('hidden');
  for (const [id, k] of [['testTownSw', 'town'], ['testCastleSw', 'castle']]) {
    const sw = $(id);
    sw.setAttribute('aria-checked', String(m.testBar(k)));
    sw.addEventListener('click', () => { m.setTestBar(k, !m.testBar(k)); sw.setAttribute('aria-checked', String(m.testBar(k))); sfx('click'); });
  }
  m.mountLightPanel({ river: () => (WD === TOWN ? { on: DREAM.on, set: setDream } : null), money: { ok: () => scene === 'town' && WD === TOWN && canConjure(), trial: trialOn, real: () => { endTrial().then(paintHud); paintHud(); }, add: (g, j) => { if (debugMoney(g, j)) { paintHud(); sfx('buy'); } } }, sun: () => (WD === TOWN ? { on: TOWN_SUN.on, set: setTownSun } : WD === ROOF || WD === HALL || WD === LOUNGE ? { on: SUN_LIGHT.on, set: setSunLight } : null), atPlaza: () => WD === TOWN && Math.abs(placeById('gacha').door - camX - vw / 2) < vw * .32, visible: () => m.testBar(at()) && scene !== 'shop' && WD !== GARDEN && !!sceneEnv() });
});   // สวนยังใช้ฟ้าคงที่

// ── HUD ทอง + โหมด ─────────────────────────────────────────────
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
function paintHud() {
  const W = wallet();
  $('goldNum').textContent = fmt(W.gold);
  $('gemNum').textContent = fmt(W.gems ?? getGems());   // เพชรชมพู — จ่ายร้านออนไลน์ได้ (wallet.js · demo = อัญมณีทดลอง)
  const m = $('modeTag');
  const txt = trialOn() ? 'เงินทดลอง · ไม่แตะเงินจริงในบัญชี' : W.mode === 'server' ? 'เชื่อมเซิร์ฟเวอร์ · ใช้ทองจริงของบัญชี' : 'โหมดทดลอง · ' + W.reason + ' (ทองทดลอง ไม่แตะทองจริง)';
  m.classList.toggle('demo', W.mode !== 'server');
  if (m.textContent !== txt) { m.textContent = txt; flashMode(); }
}
/** ป้ายโหมดกลางจอ ~2.6 วิ แล้วจางหาย — ตอนเข้าหน้า/เข้าแต่ละที่ (ผู้ใช้ 3 ธ.ค. 2026 · ป้ายช่วงเทส เกมเสร็จเอาออก) */
function flashMode() {
  const m = $('modeTag');
  m.classList.add('show');
  clearTimeout(flashMode.t);
  flashMode.t = setTimeout(() => m.classList.remove('show'), 2600);
}

// ดูแลน้องครบรายการของวัน = ได้ดาว (cats.js tick → 'cat-daystar') — น้องดีใจ หัวใจลอย + ป้ายบอก (ผู้ใช้ตกลง 3 ธ.ค. 2026)
window.addEventListener('cat-daystar', (e) => {
  const c = catById(e.detail?.id);
  if (!c) return;
  if (kits) cheerKit(kits, c.id);
  setTimeout(() => toast('วันนี้ดูแล' + nameOf(c) + 'ครบแล้ว! ได้ดาวของวัน ⭐'), 500);
});

let toastT = 0;
function toast(msg, pics = null) {
  const el = $('toast');
  el.textContent = msg;
  if (pics) el.append(...pics);   // รูปของ + ตัวคูณ (ต่อท้ายข้อความ)
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2200);
}

// ── ร้าน: ฉากในร้าน (canvas เดิม — interior.js) + แผงสินค้า (HTML ชุดเดียวทุกร้าน สีตาม data-shop) ──
// เข้าร้าน: ม่านจางขาว ~14 เฟรม → สลับฉากเป็นในร้าน → ม่านจางออก + แผงเลื่อนเข้า · ออกจากร้าน: กลับทางเดิม
// ในร้านไม่วาดเมือง (วาดแค่ภาพฉากในร้านจากแคช + ของขยับไม่กี่ชิ้น) · ลูปเดิมลูปเดียว
// แผง: สร้างการ์ดครั้งเดียวต่อการเข้าร้าน · ซื้อแล้วอัปเดตแค่สถานะ (refreshShop) · ไอคอนวาดครั้งเดียวเก็บเป็นภาพ (iconSrc)
// คลิกการ์ดใช้ตัวรับตัวเดียวทั้งตาราง (ไม่ผูก listener ต่อการ์ด)
const SAY = {
  food: ['ร้านอาหารเหมียวยินดีต้อนรับ! วันนี้ทำสด ๆ เลยนะ', 'ขอบคุณที่อุดหนุนนะเหมียว อร่อยแน่นอน!'],
  care: ['เข้ามาเลยเหมียว ยาดี ๆ ปรุงใหม่ทุกวัน', 'รับไปแล้วนะ ดูแลน้องดี ๆ น้า'],
  home: ['ร้านอัปเกรดอุปกรณ์ยินดีต้อนรับเหมียว! อยากอัปเกรดอะไรดี?', 'เรียบร้อย! แข็งแรงทนทานแน่นอนเหมียว'],
  toy: ['ว้าว มีลูกค้า! ของเล่นใหม่เพียบเลยเหมียว', 'ขอให้สนุกกับของเล่นนะเหมียว!'],
  exchange: ['ร้านแลกของรางวัลยินดีต้อนรับเหมียว', 'แลกสำเร็จ! เก็บทองไว้ดี ๆ นะ'],
};
// ── ยาเร่งโตขายเป็นรอบ (shop.js GROW_SALE · ผู้ใช้ตกลง 3 ธ.ค. 2026) ──
// ปิดอยู่ = ป้ายนับถอยหลังถึงรอบถัดไป · ขายอยู่ = บอกเวลาปิด · ซื้อครบวันนี้ = รอพรุ่งนี้
const hms = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, x = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const hm = (ms) => new Date(ms + 7 * 3600e3).toISOString().slice(11, 16);   // เวลาไทย HH:MM
function growState() {
  const t = clockNow(), sale = growSale(t), g = growBuyable();
  if (!sale.open) return { ok: false, tag: 'อีก ' + hms(sale.next - t), why: `ยังไม่เปิดขาย · รอบถัดไป ${hm(sale.next)} น. (อีก ${hms(sale.next - t)})`, btn: 'ยังไม่เปิดขาย' };
  if (!g.left) return { ok: false, tag: 'ซื้อแล้ววันนี้', why: 'วันนี้ซื้อครบ 1 ขวดแล้ว · พรุ่งนี้มาใหม่นะ', btn: 'ซื้อครบแล้ววันนี้' };
  return { ok: true, tag: 'ขายถึง ' + hm(sale.until), why: '', btn: '' };
}
let shopBuying = false;   // กำลังรอเซิร์ฟเวอร์ตอบ — ห้ามวาดปุ่มซื้อทับ (กันกดซ้ำ)
setInterval(() => { if (scene === 'shop' && shopPlace?.tab === 'care' && !shopBuying && !document.hidden) refreshShop(); }, 1000);   // ป้ายนับถอยหลังยาเร่งโต

const FACT = {
  food: 'ใช้ป้อนน้องในบ้านลูกเหมียว',
  toy: 'ซื้อครั้งเดียว เล่นได้ตลอด',
  care: 'ใช้กับน้องในบ้านลูกเหมียว',
  home: 'อัปเกรดถาวร · ซื้อได้ครั้งเดียว',
};
let shopPlace = null, exStep = 1, selId = null;
let fade = 0, fadeDir = 0, fadeThen = null, fadeWait = 0;   // fadeWait = รอประตูร้านเปิดก่อนจอค่อย ๆ มืด (เฟรม)
let keepX = 220;               // กึ่งกลางเจ้าของร้าน (หน่วยโลก) — ซ้ายของแผงสินค้า
const shopOv = $('shopOv');

let shopView = { s: 1, oy: 0 };   // ฉากในร้าน: ย่อ s เท่า เลื่อนลง oy (หน่วยโลก) — จอแนวตั้ง
/**
 * วางเจ้าของร้านในพื้นที่ที่แผงไม่บัง + ฟองคำพูดเหนือหัว
 * จอแนวนอน: น้องกลางพื้นที่ซ้ายของแผง (เคาน์เตอร์ล้นขอบได้ แต่ตัวน้องต้องพ้นแผง — จอ iPad แคบกว่าคอม)
 * จอแนวตั้ง (แผงอยู่ล่าง): ย่อฉากให้ช่วงเหนือหัวน้อง..ขอบเคาน์เตอร์ พอดีพื้นที่เหนือแผง
 */
function measureKeep() {
  if (booth) { measureBooth(); booth.sharp = false; booth.mix = 1; return; }   // ขนาดจอเปลี่ยน = เล็งมุมใหม่ ถ่ายฉากหลังใหม่
  // ตำแหน่งแผงจริง (offset ไม่นับ transform — ตอนเปิดร้านแผงยังเลื่อนเข้าอยู่ 40px)
  const sp = shopOv.querySelector('.sp');
  const r = { left: sp.offsetLeft, top: sp.offsetTop };
  const W = window.innerWidth, Hc = window.innerHeight, px = H / Hc;   // css → หน่วยโลก
  if (Hc >= W) {
    const Hv = r.top * px, y0 = KEEP_TOP - 60, y1 = COUNTER + 26;   // เว้นเหนือหัวไว้ให้ฟองคำพูดสองบรรทัด
    const s = Math.min(1, Hv / (y1 - y0));
    shopView = { s, oy: Hv - y1 * s };
    keepX = vw / s / 2;
  } else {
    shopView = { s: 1, oy: 0 };
    const free = (r.left > 120 ? r.left : W) * px;
    keepX = Math.max(Math.min(170, free - 80), free / 2, 80);
  }
  // ปลายฟองชี้ลงเหนือหัวน้องพอดี (ยึดขอบล่าง — ข้อความกี่บรรทัดก็ไม่ทับหัว)
  const { s, oy } = shopView;
  sayGeo = { kx: keepX * s / px, free: Hc >= W ? W : (r.left > 120 ? r.left : W) };
  const el = $('shopSay');
  el.style.maxWidth = '';
  const cssMax = parseFloat(getComputedStyle(el).maxWidth) || 300;
  el.style.maxWidth = Math.min(cssMax, sayGeo.free - 24) + 'px';
  el.style.top = 'auto';
  el.style.bottom = (Hc - (oy + KEEP_TOP * s) / px + 4) + 'px';
  placeSay();
  fitShopNames();
}
/**
 * ชื่อของบรรทัดเดียว (ผู้ใช้ 1 พ.ย.: iPad ชื่อตกสองบรรทัด) — ชื่อยาวเกินช่อง = ย่อตัวอักษรลงพอดีช่อง
 * ย่อได้ถึง 72% ของขนาดเดิม · ยังไม่พอจริง ๆ ค่อยตัดเป็นสองบรรทัด (text-wrap: balance เดิม)
 */
function fitOneLine(el, minK = 0.72) {
  if (!el || !el.isConnected) return;
  el.style.fontSize = '';
  const have = el.clientWidth;
  if (!have) return;
  const base = parseFloat(getComputedStyle(el).fontSize);
  el.style.whiteSpace = 'nowrap';   // วัดความยาว/ความสูงบรรทัดเดียวจริง (คืนค่าเดิมทันที)
  const need = el.scrollWidth, one = el.offsetHeight;
  el.style.whiteSpace = '';
  const single = (f) => el.offsetHeight <= one * (f / base) + 1.5;
  if (single(base)) return;
  // ความกว้างวัดได้ปัดเศษพิกเซล — เผื่อ 3px แล้วเช็คความสูงจริง ยังสองบรรทัด = ย่ออีกทีละ 5%
  let f = Math.max(base * minK, (base * (have - 3)) / need);
  for (let i = 0; i < 5; i++) {
    el.style.fontSize = f.toFixed(2) + 'px';
    if (single(f) || f <= base * minK) break;
    f = Math.max(base * minK, f * 0.95);
  }
}
function fitShopNames() {
  if (scene !== 'shop') return;
  for (const el of shopOv.querySelectorAll('.sc-name, .pr-name, .sd-name')) fitOneLine(el);
}
document.fonts?.ready.then(() => fitShopNames());   // ฟอนต์มาทีหลัง = ความกว้างเปลี่ยน
/** ฟองคำพูดอยู่ในพื้นที่ว่างซ้ายของแผงเสมอ — ถ้าต้องเลื่อนตัวฟอง ปลายฟอง (--tail) ยังชี้หัวน้อง */
let sayGeo = { kx: 0, free: 0 };
function placeSay() {
  const el = $('shopSay');
  const w = el.offsetWidth || 200, { kx, free } = sayGeo;
  const left = Math.max(w / 2 + 8, Math.min(kx, free - w / 2 - 8));
  const tail = Math.max(-(w / 2 - 18), Math.min(w / 2 - 18, kx - left));
  el.style.left = left + 'px';
  el.style.setProperty('--tail', tail + 'px');
}
// แม่ค้ามองตามผู้เล่น: คอม = เมาส์ขยับ (มองค้าง 4 วิหลังหยุด) · จิ้ม/คลิกเลือกของ = มองจุดนั้น 2.5 วิ
// พิกัดจอ → หน่วยโลก: canvas เต็มจอ สเกลเท่ากันสองแกน (H / ความสูงจอ)
const lookAt = (e, hold) => { if (booth) lookFromBooth(e, hold); else if (scene === 'shop') keeperLook(e.clientX * H / window.innerHeight, e.clientY * H / window.innerHeight, hold); };
window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') lookAt(e, 240); }, { passive: true });
window.addEventListener('pointerdown', (e) => lookAt(e, e.pointerType === 'mouse' ? 240 : 150), { passive: true, capture: true });
function say(text) {
  const el = $('shopSay');
  el.textContent = text;
  placeSay();
  el.classList.remove('pop', 'gone');
  void el.offsetWidth;   // เล่นแอนิเมชันเด้งซ้ำ
  el.classList.add('pop');
  clearTimeout(hushT);
  if (booth) hushT = setTimeout(() => el.classList.add('gone'), 4200);
}

function openShop(p) {
  if (fadeDir || booth) return;
  if (p.id === 'exchange') { openBooth(p); return; }
  preloadSong(SHOP_SONG[p.tab]);
  shopPlace = p;
  paused = true;
  sfx('meow');      // เจ้าของร้านทักตอนเข้าร้าน
  toggleEmotes(false);
  stopEmote(true);
  keys.left = keys.right = false;
  joyReset();
  mark = null;
  if (p.id === 'food') { openRestaurantDoor(1400); fadeWait = 20; }   // ประตูบานคู่เปิดรับก่อน
  else if (p.id === 'care') { openCareDoor(1400); fadeWait = 20; }
  else if (p.id === 'home') { openUpgradeDoor(1400); fadeWait = 20; }
  else if (p.id === 'toy') { openToyDoor(1400); fadeWait = 20; }
  fadeDir = 1;
  fadeThen = () => {
    scene = 'shop';
    document.body.classList.add('in-shop');
    shopOv.dataset.shop = p.tab;
    shopOv.classList.remove('hidden', 'closing');
    buildShop();
    measureKeep();
    say(SAY[p.tab][0]);
    fadeDir = -1;
  };
}
// ── ซุ้มแลกของรางวัล: กล้องซูมมาที่ซุ้ม ไม่เข้าฉากในร้าน (booth-view.js · ผู้ใช้ 24 ธ.ค. 2026) ──
const XSHOP = placeById('exchange');
let bare = false;   // กำลังถ่ายฉากหลังของมุมซูม: ไม่วาดน้อง เพื่อน ป้าย เรือ
let hushT = 0;          // ตั้งเวลาให้ฟองคำพูดแม่ค้าจางไปเอง
function openBooth(p) {
  preloadSong(SHOP_SONG[p.tab]);
  shopPlace = p;
  paused = true;
  sfx('meow');
  toggleEmotes(false);
  stopEmote(true);
  keys.left = keys.right = false;
  joyReset();
  mark = null;
  booth = newBooth(p, camX, camY);
  document.body.classList.add('booth');   // ปุ่ม/แถบของเมืองจางหาย
  shopOv.dataset.shop = p.tab;
  shopOv.classList.remove('hidden', 'closing');
  shopOv.classList.add('wait');           // แผงรออยู่นอกจอ (วัดขนาดได้แล้ว)
  buildShop();
  measureBooth();
  boothAct('wave');
}
/** เล็งมุมกล้องจากที่ว่างซ้ายของแผง + วางฟองคำพูดเหนือหมวกแม่ค้า */
function measureBooth() {
  const sp = shopOv.querySelector('.sp'), W = window.innerWidth, Hc = window.innerHeight, px = H / Hc, tall = Hc >= W;
  const free = tall ? W : sp.offsetLeft;
  aimBooth(booth, { vw, free: free * px, tall, top: sp.offsetTop * px, worldW: WD.w });
  const at = keeperAt(booth), el = $('shopSay');
  sayGeo = { kx: at.x / px, free };
  el.style.maxWidth = Math.min(300, free - 24) + 'px';
  el.style.top = 'auto';
  el.style.bottom = (Hc - at.y / px + 6) + 'px';
  placeSay();
}
function lookFromBooth(e, hold) {
  const px = H / window.innerHeight, at = keeperAt(booth);
  boothLook((e.clientX * px - at.x) / 300, (e.clientY * px - at.y - at.h * 0.5) / 220, hold);
}
function moveBooth() {
  const B = booth, was = B.u;
  ({ camX, camY } = stepBooth(B));
  if (B.dir > 0 && was < 0.6 && B.u >= 0.6) {   // ใกล้ถึงซุ้ม = กล่องแลกเลื่อนเข้ามา
    scene = 'shop';
    document.body.classList.add('in-shop');
    shopOv.classList.remove('wait');
    measureBooth();
    say(SAY.exchange[0]);
  }
  if (B.done) {
    booth = null;
    zoomCanvas(cv, null);
    document.body.classList.remove('booth');
    shopOv.classList.add('hidden');
    paused = false;
  }
}
/** เฟรมของมุมซุ้ม: ระหว่างลื่น = เมืองสด + ขยายผ้าใบ · ถึงที่แล้ว = ฉากหลังที่ถ่ายไว้ + ซุ้มคมเต็ม */
function paintBooth() {
  const B = booth, L = townLight(vw);
  const o = { light: shopLight, stamp: L.env.S.night.toFixed(3) + L.env.S.dusk.toFixed(3), tint: townVeil(null, 0, 0, 0, L) ? (g, x, w) => townVeil(g, x, 0, w, L) : null, night: (c) => boothLights(c, L, tick, lightFxLevel()) };
  if (!B.sharp) {
    paintWorld();
    fadeBack(ctx, B, k, camX);
    if (B.dir > 0 && B.u >= 1) settleBooth(B, cv, () => { bare = true; try { paintWorld(); } finally { bare = false; } });
    else warmBooth(B, k, o);
  }
  if (B.sharp) drawBooth(ctx, cv, B, k, tick, o);
  zoomCanvas(cv, B);
}
function closeBooth() {
  if (booth.dir < 0) return;
  shopOv.classList.add('closing');
  setTimeout(() => { if (!booth || booth.dir < 0) { shopOv.classList.add('hidden'); document.body.classList.remove('booth'); } }, 260);
  scene = 'town';
  document.body.classList.remove('in-shop');
  leaveBooth(booth);
}
function leaveShop() {
  if (booth) { closeBooth(); return; }
  if (fadeDir || scene !== 'shop') return;
  shopOv.classList.add('closing');
  fadeDir = 1;
  fadeThen = () => {
    scene = 'town';
    shopOv.classList.add('hidden');
    document.body.classList.remove('in-shop');
    clearInterval(promo.timer);
    clearInterior();
    if (shopPlace?.id === 'food') openRestaurantDoor(700);
    else if (shopPlace?.id === 'care') openCareDoor(700);
    else if (shopPlace?.id === 'home') openUpgradeDoor(700);
    else if (shopPlace?.id === 'toy') openToyDoor(700);
    paused = false;
    fadeDir = -1;
  };
}
/**
 * วาปแล้วม่านปิดสนิทอยู่ (กลีบดอกยังหมุน): รอภาพของฉากใหม่ครบ + เครื่องวาดทันสองเฟรมติดกัน ค่อยเปิดม่านให้เดิน — ตอนม่านเปิดกับตอนเริ่มวิ่งไม่กระตุก
 *   รอไม่เกิน ~0.75 วิ (ภาพครบแล้วไม่เกิน 0.2 วิ) เครื่องช้าแค่ไหนก็เปิด · usual = ระยะห่างเฟรมปกติของเครื่องนี้ วัดตอนม่านกำลังปิด
 */
function settled(dt) {
  if (settle <= 0) return true;
  if (!restJob) settle = Math.min(settle, 12);
  settle -= dt; calm = restJob || dt > usual * 1.6 ? 0 : calm + 1;
  if (settle > 0 && calm < 2) return false;
  settle = 0; paused = false;
  if (myAura) myAura = performance.now();   // ออร่าเริ่มตอนม่านเปิด
  return true;
}
/** ม่านจาง (เรียกจาก update) */
function stepFade(dt) {
  if (!fadeDir) return;
  if (fadeWait > 0) { fadeWait -= dt; return; }
  if (fadeDir > 0) usual += (dt - usual) * 0.2;
  else if (!settled(dt)) return;
  fade = Math.max(0, Math.min(1, fade + fadeDir * dt / (warping ? 30 : 14)));
  if (fadeDir > 0 && fade >= 1) { const f = fadeThen; fadeThen = null; f?.(); }
  else if (fadeDir < 0 && fade <= 0) { fadeDir = 0; warping = false; }
}
function closeAll() {
  if (emoteOpen()) { toggleEmotes(false); return; }
  if (closeFeed() || closeBath() || closePlay()) return;
  if (!$('wardOv').classList.contains('hidden')) { if (wardTab !== 'cat') { wardNew.clear(); paintWardDot(); } $('wardOv').classList.add('hidden'); if (scene !== 'shop') paused = false; return; }
  if (!$('setOv').classList.contains('hidden')) { $('setOv').classList.add('hidden'); if (scene !== 'shop') paused = false; return; }
  if (!$('bagOv').classList.contains('hidden')) { $('bagOv').classList.add('hidden'); if (scene !== 'shop') paused = false; return; }
  if (!$('memOv').classList.contains('hidden')) { $('memOv').classList.add('hidden'); if (scene !== 'shop') paused = false; return; }
  if (!routeOv.classList.contains('hidden')) { routeOv.classList.add('hidden'); paused = false; return; }
  if (!mirrorOv.classList.contains('hidden')) { closeMirror(); return; }
  if (!wishOv.classList.contains('hidden')) { closeWish(); return; }
  if (scene === 'shop') leaveShop();
}
// ── เคาน์เตอร์ต้อนรับ (ปราสาทชั้น 1) วาปไปที่ต่าง ๆ — เลือกปลายทาง: ชั้นในปราสาท · หน้าแรก · ห้องน้อง · เมือง ──
// หน้าแรก/ห้องน้อง = กลับเข้าเกม (index.html?from=town · go=room เปิดบ้านน้องให้เลย) · ชั้น 2/3 ยังสร้างอยู่ (กดไม่ได้)
const mirrorOv = $('mirrorOv');
function openMirror() {
  toggleEmotes(false);
  paused = true;
  keys.left = keys.right = false;
  joyReset();
  sfx('warp');
  mirrorOv.classList.remove('hidden');
}
function closeMirror(silent = false) {
  if (mirrorOv.classList.contains('hidden')) return;
  mirrorOv.classList.add('hidden');
  if (!silent) paused = false;
}
$('mirrorX').addEventListener('click', () => closeMirror());
mirrorOv.addEventListener('click', (e) => {
  if (e.target === mirrorOv) { closeMirror(); return; }
  const b = e.target.closest('.mw-go');
  if (!b || b.disabled) return;
  const to = b.dataset.to;
  sfx('click');
  if (to === 'room') {
    closeMirror(true);
    paused = false;
    warp(NURSERY, NURSE_SPAWN, 'ห้องเลี้ยงน้องแมวของฉัน');   // บ้านลูกเหมียวแบบใหม่ (home.js)
  } else if (to === 'home') {
    closeMirror(true);
    fadeDir = 1;
    fadeThen = () => { location.href = './index.html?from=town'; };
  } else if (to === 'f2' || to === 'f3') {
    closeMirror(true);
    paused = false;
    if (to === 'f2') warp(LOUNGE, L_SPAWN, 'วาปมาชั้น 2 · Cozy Lounge แล้ว');
    else warp(ROOF, R_SPAWN, 'วาปมาชั้น 3 · Starry Rooftop แล้ว');
  } else if (to === 'town') {
    closeMirror(true);
    paused = false;
    if (FOUNTAIN_X == null) warp(TOWN, placeById('picMat').door - 60, 'วาปมาที่ลานปิกนิกกลางเมืองแล้ว');   // ลานน้ำพุซ่อนอยู่
    else warp(TOWN, FOUNTAIN_X + 120, 'วาปมาที่ลานน้ำพุกลางเมืองแล้ว');
  }
});
$('shopX').addEventListener('click', leaveShop);
$('bagX').addEventListener('click', closeAll);
$('btnBag').addEventListener('click', () => openBag(false));
/** เปิดกระเป๋า · room = กระเป๋าห้องน้องเหมียว (หัวข้อของห้อง + พัสดุที่กำลังมาส่ง/รอรับ) */
let bagRoom = false;
function openBag(room) {
  toggleEmotes(false);
  paused = true;
  keys.left = keys.right = false;
  joyReset();
  bagRoom = room;
  $('bagOv').querySelector('.sheet').classList.toggle('roombag', room);   // หน้าตาแยก (กรอบกระเป๋าถือ · แบบผู้ใช้ 4 ธ.ค.)
  if (room) { rbTab = 'all'; rbSel = null; }
  const head = $('bagOv').querySelector('.sh-head');
  head.querySelector('h2').textContent = room ? 'กระเป๋าห้องน้องเหมียว' : 'กระเป๋า';
  head.querySelector('small').textContent = room ? 'ของที่รับจากกล่องพัสดุแล้ว ใช้เลี้ยงน้องในห้องนี้ได้เลย' : 'ของที่ซื้อจากร้านในเมือง';
  $('bagEmpty').textContent = room ? 'ยังไม่มีของ · กดปุ่มตะกร้าสั่งจากเหมียวช็อปออนไลน์ได้เลย' : 'ยังไม่มีของในกระเป๋า แวะซื้อที่ร้านในเมืองได้เลย';
  paintBag();
  $('bagOv').classList.remove('hidden');
}

// ── ไอคอนสินค้า: วาดครั้งเดียว เก็บเป็นภาพ ──
const iconCache = new Map();
function iconSrc(icon) {
  if (!/^[a-z]+$/.test(icon)) return null;
  let u = iconCache.get(icon);
  if (!u) {
    const c = document.createElement('canvas');
    c.width = c.height = 120;
    const g = c.getContext('2d', { willReadFrequently: true });   // วาดเสร็จอ่านกลับเป็นไฟล์ภาพทันที — ใช้แรงซีพียู ไม่ต้องยืนรอการ์ดจอ
    g.scale(3, 3);
    drawItemIcon(g, icon);
    u = c.toDataURL();
    iconCache.set(icon, u);
  }
  return u;
}
function iconEl(it, cls) {
  const d = document.createElement('div');
  d.className = cls;
  const src = iconSrc(it.icon);
  if (src) { const im = new Image(); im.src = src; im.alt = ''; d.appendChild(im); }
  else d.textContent = it.icon;
  if (it.pack || it.uses) { const b = document.createElement('i'); b.className = it.pack ? 'pack' : 'pack use'; b.textContent = it.pack ? '×' + it.pack[0] : `${it.uses} ครั้ง`; d.appendChild(b); }
  return d;
}

/** สถานะของสินค้าตอนนี้ (ราคาตามเซิร์ฟเวอร์ถ้าเชื่อมอยู่) */
function itemState(it) {
  const W = wallet();
  const c = catalogItem(it.id);
  const price = c ? c.price : it.price;
  const have = c ? (W.bag[c.gives] || 0) : 0;
  const maxed = !!(c?.max_own && have >= c.max_own);
  return { price, have, maxed, poor: !maxed && W.gold < price };
}
const shopItems = () => (SHOP_ITEMS[shopPlace?.tab] || []).filter((it) => catalogItem(it.id));   // เซิร์ฟเวอร์ยังไม่มีสินค้านี้ = ไม่โชว์

function buildShop() {
  const p = shopPlace;
  const tab = SHOP_TABS.find((x) => x.id === p.tab);
  $('shopName').textContent = p.name;
  $('shopSub').textContent = tab ? tab.title : '';
  const ex = p.tab === 'exchange';
  $('shopGrid').classList.toggle('hidden', ex);
  $('shopDetail').classList.toggle('hidden', ex);
  $('shopEx').classList.toggle('hidden', !ex);
  $('shopPop').classList.remove('on');
  buildPromo(ex);
  if (ex) { paintExchange(); refreshShop(); return; }
  const grid = $('shopGrid');
  grid.replaceChildren();
  for (const it of shopItems()) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sp-card';
    b.dataset.id = it.id;
    b.setAttribute('role', 'option');
    b.appendChild(iconEl(it, 'sc-ico'));
    if (it.tag) { const t = document.createElement('b'); t.className = 'sc-tag'; t.dataset.kind = TAG_KIND[it.tag] || 'hot'; t.textContent = it.tag; b.appendChild(t); }
    const nm = document.createElement('span'); nm.className = 'sc-name'; nm.textContent = it.name;
    const pr = document.createElement('span'); pr.className = 'sc-price';
    b.append(nm, pr);
    grid.appendChild(b);
  }
  selId = shopItems()[0]?.id || null;
  refreshShop();
}

// ── โซนโปรโมชั่น (ผู้ใช้ 1 พ.ย.): ป้ายสไลด์ของเด่นประจำร้านบนสุดของแผง ──
// ของเด่น = ของที่มีป้าย (โปรวันนี้ / คุ้ม / ใหม่) หรือแพ็ก · ร้านที่ไม่มี = ชิ้นแรก "แม่ค้าแนะนำ"
// ข้อความในป้ายเป็นตัวเลขจริงเท่านั้น: แพ็ก = ราคาปกติ (ราคาชิ้นเดี่ยว × จำนวน) ขีดฆ่า + ประหยัดกี่ทอง
// ไม่มีนับถอยหลัง/ลดราคาปลอม (กฎ Play · ผู้เล่นเด็ก) · แตะป้าย = เลือกของชิ้นนั้นในแผง
const TAG_KIND = { 'โปรวันนี้': 'hot', 'คุ้ม': 'deal', 'ใหม่': 'new' };
const PROMO_MS = 4500;
let promo = { list: [], at: 0, timer: 0 };
function promoInfo(it) {
  const st = itemState(it);
  let kicker = 'แม่ค้าแนะนำ', kind = 'rec', deal = it.desc, was = 0;
  if (it.pack) {
    kicker = 'แพ็กสุดคุ้ม'; kind = 'deal';
    const base = shopItems().find((x) => x.id === (it.base || it.gives || it.icon) && !x.pack);
    const full = base ? itemState(base).price * it.pack[0] : 0;
    if (full > st.price) { was = full; deal = `${it.pack[0]} ชิ้น ประหยัด ${fmt(full - st.price)} ทอง`; }
  } else if (it.tag) { kicker = it.tag === 'ใหม่' ? 'มาใหม่!' : it.tag; kind = TAG_KIND[it.tag] || 'hot'; }
  return { st, kicker, kind, deal, was };
}
function buildPromo(ex) {
  clearInterval(promo.timer);
  const box = $('shopPromo');
  box.replaceChildren();
  const tagged = ex ? [] : shopItems().filter((it) => it.tag || it.pack);
  const list = ex ? [] : tagged.length ? tagged : shopItems().slice(0, 1);
  promo = { list, at: 0, timer: 0 };
  box.classList.toggle('hidden', !list.length);
  box.parentElement.classList.toggle('has-promo', list.length > 0);
  if (!list.length) return;
  const dots = document.createElement('div');
  dots.className = 'pr-dots';
  list.forEach((it, i) => {
    const info = promoInfo(it);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pr-slide';
    b.dataset.id = it.id;
    b.dataset.kind = info.kind;
    b.innerHTML = '<span class="pr-burst"><i class="pr-ear l"></i><i class="pr-ear r"></i><span class="pr-ray"></span></span>'
      + '<span class="pr-txt"><span class="pr-kick"></span><b class="pr-name"></b><small class="pr-deal"></small></span>'
      + '<span class="pr-cost"><s class="pr-was"></s><span class="pr-price"></span></span>'
      + '<i class="pr-spark a">✦</i><i class="pr-spark b">✦</i><i class="pr-spark c">✦</i>';
    b.querySelector('.pr-burst').appendChild(iconEl(it, 'pr-ico'));
    b.querySelector('.pr-kick').textContent = info.kicker;
    b.querySelector('.pr-name').textContent = it.name;
    b.querySelector('.pr-deal').textContent = info.deal;
    b.setAttribute('aria-label', `${info.kicker}: ${it.name}`);
    box.appendChild(b);
    if (list.length > 1) {
      const d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label', `โปร ${i + 1}`);
      d.addEventListener('click', (e) => { e.stopPropagation(); showPromo(i, true); });
      dots.appendChild(d);
    }
  });
  if (list.length > 1) box.appendChild(dots);
  showPromo(0, true);
}
/** แสดงป้ายที่ i (restart = เริ่มนับเวลาเลื่อนใหม่ — ผู้เล่นเพิ่งแตะเอง) */
function showPromo(i, restart) {
  const box = $('shopPromo');
  const n = promo.list.length;
  if (!n) return;
  promo.at = ((i % n) + n) % n;
  box.querySelectorAll('.pr-slide').forEach((s, k) => s.classList.toggle('on', k === promo.at));
  box.querySelectorAll('.pr-dots button').forEach((d, k) => d.classList.toggle('on', k === promo.at));
  if (restart && n > 1) {
    clearInterval(promo.timer);
    promo.timer = setInterval(() => { if (scene === 'shop' && !document.hidden) showPromo(promo.at + 1); }, PROMO_MS);
  }
}
/** ราคา/สถานะบนป้าย (ซื้อแล้ว · ทองเปลี่ยน) — เรียกจาก refreshShop */
function refreshPromo() {
  for (const s of $('shopPromo').querySelectorAll('.pr-slide')) {
    const it = shopItems().find((x) => x.id === s.dataset.id);
    if (!it) continue;
    const info = promoInfo(it);
    s.querySelector('.pr-was').textContent = info.was && !info.st.maxed ? fmt(info.was) : '';
    s.querySelector('.pr-price').innerHTML = info.st.maxed ? 'มีแล้ว' : `<i class="coin"></i>${fmt(info.st.price)}`;
    s.classList.toggle('owned', info.st.maxed);
    s.classList.toggle('sel', it.id === selId);
  }
}
$('shopPromo').addEventListener('click', (e) => {
  const s = e.target.closest('.pr-slide');
  if (!s) return;
  selId = s.dataset.id;
  refreshShop();
  $('shopGrid').querySelector(`.sp-card[data-id="${selId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  showPromo(promo.at, true);   // แตะแล้วค้างป้ายนี้ไว้อีกรอบเต็ม
});

// ตัวรับคลิกตัวเดียวทั้งตาราง
$('shopGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.sp-card');
  if (!b) return;
  selId = b.dataset.id;
  refreshShop();
});

/** อัปเดตสถานะ (ไม่สร้างการ์ดใหม่): ทอง · ราคา/ป้ายบนการ์ด · ช่องรายละเอียด */
function refreshShop() {
  const W = wallet();
  $('shopGold').textContent = fmt(W.gold);
  if (shopPlace?.tab === 'exchange') return;
  refreshPromo();
  for (const b of $('shopGrid').children) {
    const it = shopItems().find((x) => x.id === b.dataset.id);
    const st = itemState(it);
    b.classList.toggle('sel', b.dataset.id === selId);
    b.setAttribute('aria-selected', b.dataset.id === selId ? 'true' : 'false');
    b.classList.toggle('owned', st.maxed);
    b.classList.toggle('poor', st.poor);
    b.querySelector('.sc-price').innerHTML = st.maxed ? 'มีแล้ว' : `<i class="coin"></i>${fmt(st.price)}`;
    if (it.id === 'grow') { const g = growState(); b.classList.toggle('closed', !g.ok); const tg = b.querySelector('.sc-tag'); if (tg) { tg.textContent = g.tag; tg.dataset.kind = g.ok ? 'new' : 'wait'; } }
  }
  const it = shopItems().find((x) => x.id === selId);
  if (!it) return;
  const st = itemState(it);
  const ico = $('sdIco');
  ico.replaceChildren(...iconEl(it, 'sd-ico-in').childNodes);
  $('sdName').textContent = it.name;
  fitOneLine($('sdName'));
  const tag = $('sdTag');
  tag.textContent = it.tag || '';
  tag.dataset.kind = TAG_KIND[it.tag] || 'hot';
  tag.classList.toggle('hidden', !it.tag);
  $('sdDesc').textContent = it.desc;
  const facts = [
    it.uses ? `ได้รับ 1 ${it.unit} · อาบน้ำน้องได้ ${it.uses} ครั้ง` : it.pack ? `ได้รับ ×${it.pack[0]} ชิ้น (ลด ${it.pack[1]}%)` : 'ได้รับ 1 ชิ้น',
    it.uses ? 'ใช้ที่อ่างในห้องเลี้ยงน้อง' : FACT[shopPlace.tab],
    it.uses ? (st.have ? `มีอยู่ ${fmt(pieces(it.id, st.have))} ${it.unit} · ${usesText(it.id, st.have)}` : `ยังไม่มีในกระเป๋า`) : `มีในกระเป๋า ${fmt(st.have)} ชิ้น`,
  ];
  if (it.id === 'grow') facts.splice(1, 1, `ขายวันละ 2 รอบ ${growSaleText()} น.`, 'ซื้อได้วันละ 1 ขวด · ใช้ได้น้องตัวละ 1 ขวด');
  if (!st.maxed && !st.poor) facts.push(`ทองหลังซื้อ ${fmt(W.gold - st.price)}`);
  $('sdFacts').replaceChildren(...facts.map((f) => { const li = document.createElement('li'); li.textContent = f; return li; }));
  $('sdPrice').textContent = fmt(st.price);
  const state = $('sdState');
  const btn = $('sdBtn');
  state.className = 'sd-state';
  if (st.maxed) {
    state.textContent = shopPlace.tab === 'home' ? 'อัปเกรดแล้ว (ระดับสูงสุด)' : 'มีของชิ้นนี้แล้ว';
    state.classList.add('ok');
    btn.disabled = true;
    btn.textContent = shopPlace.tab === 'home' ? 'สูงสุดแล้ว' : 'มีแล้ว';
  } else if (it.id === 'grow' && !growState().ok) {
    const g = growState();
    state.textContent = g.why;
    state.classList.add('bad');
    btn.disabled = true;
    btn.textContent = g.btn;
  } else if (st.poor) {
    state.textContent = `ทองไม่พอ · ขาดอีก ${fmt(st.price - W.gold)} ทอง`;
    state.classList.add('bad');
    btn.disabled = true;
    btn.textContent = 'ทองไม่พอ';
  } else {
    state.textContent = '';
    btn.disabled = false;
    btn.textContent = 'ซื้อเลย';
  }
}

$('sdBtn').addEventListener('click', async () => {
  const it = shopItems().find((x) => x.id === selId);
  if (!it) return;
  const btn = $('sdBtn');
  btn.disabled = true;
  btn.textContent = 'กำลังซื้อ…';
  shopBuying = true;
  const res = await buy(it.id);
  shopBuying = false;
  if (res.ok) {
    popDone(`ซื้อ "${it.name}" แล้ว!`);
    say(SAY[shopPlace.tab][1]);
  } else {
    say(res.msg === 'ทองไม่พอ' ? 'อ๊ะ ทองยังไม่พอนะเหมียว' : res.msg);
    const st = $('sdState');
    st.textContent = res.msg;
    st.className = 'sd-state bad shake';
  }
  paintHud();
  refreshShop();
});

/** ป้ายสำเร็จกลางแผง + เหรียญเด้ง (องค์ประกอบเดียวใช้ซ้ำ) */
let popT = 0;
function popDone(text) {
  sfx('collect');   // ซื้อ/แลกสำเร็จ "ติ๊ง-ติ๊ง"
  const el = $('shopPop');
  el.textContent = text;
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
  clearTimeout(popT);
  popT = setTimeout(() => el.classList.remove('on'), 1600);
}

/** ร้านแลกของรางวัล: แลกค่าขนมเป็นทอง (ใช้ wallet.exchange — กติกาเดิม) · กล่องลอยฝั่งขวาของมุมซุ้ม (exchange.css) · still = เปลี่ยนตัวเลข ไม่เลื่อนเข้าใหม่ */
const XG_TREAT = '<svg class="xg-ico" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="xgT" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#FFD6E0"/><stop offset=".55" stop-color="#FF9FB8"/><stop offset="1" stop-color="#E87698"/></linearGradient></defs><path d="M27 20 37 11.500Q40 10 39 14 36 20 39 26 40 30 37 28.500Z" fill="#E87698"/><path d="M3 20C6 10 14 6.500 20 7.500 26 8.500 30 14 31 20 30 26 26 31.500 20 32.500 14 33.500 6 30 3 20Z" fill="url(#xgT)"/><path d="M8 15C11 11 16 10 20 11" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.4" stroke-linecap="round"/><circle cx="11" cy="19" r="1.9" fill="#5A2A44"/><path d="M19 14Q22 20 19 26M24.500 15.500Q27 20 24.500 24.500" fill="none" stroke="#D8608A" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/></svg>';
const XG_GOLD = '<svg class="xg-ico" viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="xgG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FFF3BE"/><stop offset=".5" stop-color="#FFD065"/><stop offset="1" stop-color="#E39A35"/></linearGradient></defs><circle cx="20" cy="20.500" r="16.500" fill="#C97F28"/><circle cx="20" cy="19.500" r="16.500" fill="url(#xgG)"/><circle cx="20" cy="19.500" r="12.500" fill="#F4B84E"/><circle cx="20" cy="20.200" r="12" fill="#FFD879"/><g fill="#D98F30"><ellipse cx="20" cy="23.500" rx="5.200" ry="4.200"/><ellipse cx="13.500" cy="19" rx="2" ry="2.700" transform="rotate(-24 13.500 19)"/><ellipse cx="17.500" cy="15" rx="2" ry="2.900" transform="rotate(-8 17.500 15)"/><ellipse cx="22.500" cy="15" rx="2" ry="2.900" transform="rotate(8 22.500 15)"/><ellipse cx="26.500" cy="19" rx="2" ry="2.700" transform="rotate(24 26.500 19)"/></g><path d="M9 14Q12 7.500 19 6.500" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.200" stroke-linecap="round"/></svg>';
const XG_ARROW = '<svg class="xg-arrow" viewBox="0 0 34 24" aria-hidden="true"><path d="M3 12H27M20 4.500 28 12 20 19.500" fill="none" stroke="#E2A24A" stroke-width="4.400" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function paintExchange(still = false) {
  const W = wallet();
  const { got, used, cap } = W.today;
  const left = Math.max(0, got - used);
  const per = EXCHANGE.treats / EXCHANGE.gold;
  const pick = Math.floor((left * exStep) / per) * per;
  const pct = (n) => Math.min(100, (n / cap) * 100);
  const box = $('shopEx');
  box.innerHTML = `
    <div class="xg${still ? ' still' : ''}">
      <section class="xg-card">
        <div class="xg-row"><span>ค่าขนมที่เก็บได้วันนี้</span><b>${fmt(got)} <small>/ ${fmt(cap)}</small></b></div>
        <div class="xg-bar"><i style="width:${pct(got)}%"></i><i class="used" style="width:${pct(Math.min(used, got))}%"></i></div>
        <div class="xg-row sm"><span>แลกไปแล้ว ${fmt(used)}</span><span>ยังแลกได้ ${fmt(left)}</span></div>
      </section>
      <section class="xg-card xg-rate" aria-label="อัตราแลก">
        <div class="xg-side">${XG_TREAT}<div><b>${fmt(EXCHANGE.treats)}</b><small>ค่าขนม</small></div></div>
        ${XG_ARROW}
        <div class="xg-side">${XG_GOLD}<div><b>${fmt(EXCHANGE.gold)}</b><small>ทอง</small></div></div>
      </section>
      <section class="xg-card">
        <div class="xg-row"><span>จำนวนที่จะแลก</span><div class="xg-steps" role="group" aria-label="จำนวนที่จะแลก"></div></div>
        <div class="xg-sum">
          <div class="xg-side">${XG_TREAT}<div><small>ใช้ค่าขนม</small><b>${fmt(pick)}</b></div></div>
          ${XG_ARROW}
          <div class="xg-side get">${XG_GOLD}<div><small>ได้ทอง</small><b>${fmt(pick / per)}</b></div></div>
        </div>
      </section>
    </div>`;
  const ex = box.firstElementChild;
  const steps = ex.querySelector('.xg-steps');
  for (const s of EXCHANGE.steps) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = s === exStep ? 'on' : '';
    b.setAttribute('aria-pressed', s === exStep);
    b.textContent = s === 1 ? 'ทั้งหมด' : s === 0.5 ? 'ครึ่งหนึ่ง' : '¼';
    b.addEventListener('click', () => { exStep = s; sfx('click'); paintExchange(true); });
    steps.appendChild(b);
  }
  const go = document.createElement('button');
  go.type = 'button';
  go.className = 'xg-go';
  go.textContent = pick >= per ? 'แลกเลย' : used > 0 ? 'แลกค่าขนมของวันนี้หมดแล้ว' : 'ค่าขนมยังไม่พอแลก';
  go.disabled = pick < per;
  go.addEventListener('click', async () => {
    go.disabled = true;
    go.textContent = 'กำลังแลก…';
    const res = await exchange(pick);
    if (res.ok) { popDone(`แลกสำเร็จ! ได้ ${fmt(res.gold)} ทอง`); say(SAY.exchange[1]); boothAct('heart'); }
    else say(res.msg);
    paintHud();
    refreshShop();
    paintExchange(true);
  });
  ex.appendChild(go);
}

// ── กระเป๋า ────────────────────────────────────────────────────
const ITEM_NAME = {};
for (const list of Object.values(SHOP_ITEMS)) for (const it of list) if (!it.pack) ITEM_NAME[it.id] = it;
for (const list of Object.values(SHOP_ITEMS)) for (const it of list) if (it.pack && it.gives) ITEM_NAME[it.gives] ??= it;   // กล่องข้าวขนาดใหม่ (kibblem) มีแต่แบบแพ็ก
function paintBag() {
  if (bagRoom) { paintRoomBag(); return; }
  const W = wallet();
  const list = $('bagList');
  list.replaceChildren();
  const ids = Object.keys(W.bag).filter((id) => W.bag[id] > 0);
  $('bagEmpty').classList.toggle('hidden', ids.length > 0);
  for (const id of ids) list.appendChild(bagRow(id, '×' + pieces(id, W.bag[id]) + (usesText(id, W.bag[id]) ? ' · ' + usesText(id, W.bag[id]) : '')));
}

// ── กระเป๋าห้องน้องเหมียว (ผู้ใช้ 4 ธ.ค. 2026 ส่งแบบ public/หน้ากระเป๋าใหม่.png) ──
//   กรอบเป็นรูปกระเป๋าถือ (ตัวกระเป๋าม่วงไลแลค + หูหิ้ว) · ข้างในแผงขาวชมพู
//   ซ้าย = แท็บหมวด + การ์ดของ (แตะ = เลือก) · ขวา = รายละเอียดชิ้นที่เลือก (ภาพใหญ่ · จำนวน · ใช้ที่ไหน · ปุ่มไปใช้)
//   ท้ายแผง = ข้อความกล่องพัสดุ + "สั่งของเพิ่มคลิกเลย" (ตะกร้า → เหมียวช็อป)
//   สถานะพัสดุไม่โชว์ในกระเป๋าแล้ว — ดูที่หลอดส่งของใต้ปุ่มตะกร้า (nbShip)
const TAB_OF = {};
for (const [tab, list] of Object.entries(SHOP_ITEMS)) for (const it of list) TAB_OF[it.gives || it.id] ??= tab;
for (const [tab, list] of Object.entries(SHOP_ITEMS)) for (const it of list) if (!it.pack) TAB_OF[it.id] = tab;
const RB_TABS = [['all', 'ทั้งหมด'], ['food', 'อาหาร'], ['care', 'ดูแลน้อง'], ['toy', 'ของเล่น'], ['home', 'ของแต่งห้อง']];
const RB_HINT = { food: 'เทใส่ชามที่มุมให้อาหาร', care: 'ใช้ตอนดูแลน้อง', toy: 'เล่นได้ที่หีบของเล่น', home: 'ของแต่งห้องน้อง' };
const RB_ITEM_HINT = { grow: 'ใช้ที่สมุดน้อง · หน้าลูกแมวของฉัน', shampoo: 'ใช้ตอนอาบน้ำน้อง' };   // ของที่ใช้คนละที่กับหมวด
const RB_EMPTY = { all: 'ยังไม่มีของเลย', food: 'ยังไม่มีอาหาร', care: 'ยังไม่มีของดูแลน้อง', toy: 'ยังไม่มีของเล่น', home: 'ยังไม่มีของแต่งห้อง' };
// ปุ่มในช่องรายละเอียด: ปิดกระเป๋าแล้วพาไปที่ใช้ของชิ้นนั้น (ของที่ไม่มีที่กดใช้ = ไม่มีปุ่ม)
const openFeedNow = () => {
  paused = true; keys.left = keys.right = false; joyReset();
  openFeed({
    src: townSource(kitsNow()), toast, sfx, basket: HUD_ICONS.basket,
    onServe: (id, food, unseen) => callToBowl(kitsNow(), id, food, unseen),   // ม่านหุบกลับมา = น้องทุกตัววิ่งมากินที่ชามของตัวเองพร้อมกัน
    onShop: () => $('btnShopOnline').click(),
    onClose: () => { paused = false; paintHud(); },
  });
};
const openBathNow = () => {
  paused = true; keys.left = keys.right = false; joyReset();
  openBath({
    src: bathSource(kitsNow()), toast, sfx, basket: HUD_ICONS.basket,
    onBathed: (id, i) => afterBath(kitsNow(), id, i),   // ม่านหุบกลับมา = น้องยืนสะบัดขนวิ้ง ๆ ข้างอ่าง
    onShop: () => $('btnShopOnline').click(),
    onClose: () => { paused = false; paintHud(); },
  });
};
const TOY_NAME = { feather: 'ไม้ตกแมว', ball: 'บอลกระดิ่ง', yarn: 'ไหมพรม', mouse: 'หนูของเล่น' };
const openPlayNow = () => {
  paused = true; keys.left = keys.right = false; joyReset();
  openPlay({
    src: playSource(kitsNow), toast, sfx,
    sound: () => getTownMix('sfx') > 0,
    setSound: (on) => { if (!on && getTownMix('sfx') > 0) { volBeforeMute.sfx = getTownMix('sfx'); setTownMix('sfx', 0); } else if (on && getTownMix('sfx') <= 0) setTownMix('sfx', volBeforeMute.sfx > 0 ? volBeforeMute.sfx : 0.8); },
    // หยิบของเล่น: ม่านหุบกลับมาที่ห้อง → น้องที่ว่างอยู่ทุกตัววิ่งมาเล่นด้วยกัน · เล่นจบ = หายเหงา + ดูแลแบบเล่น (home-cats.js)
    onToy: (id) => {
      stopToy(kitsNow());
      const n = startToy(kitsNow(), id, cat.x, (k) => toast(k > 0 ? `เล่นสนุกมาก! น้อง ${k} ตัวหายเหงาแล้ว ♥` : 'เก็บของเล่นเข้าหีบแล้ว'));
      toast(n > 0 ? `หยิบ${TOY_NAME[id] || 'ของเล่น'}ออกมาแล้ว น้อง ${n} ตัววิ่งมาเล่น!` : `หยิบ${TOY_NAME[id] || 'ของเล่น'}ออกมาแล้ว แต่น้องยังติดธุระอยู่ ลองใหม่ทีหลังนะ`);
    },
    onPlayed: () => paintHud(),
    onClose: () => { paused = false; paintHud(); },
    // เกมดนตรี (ท่วงทำนองเจ้าเหมียว): เสียงเพลงออกช่องเอฟเฟกต์ของเมือง · ระหว่างเล่นพักเพลงพื้นหลัง
    audio: () => { wakeAudio(); return { ctx: audioCtx(), out: sfxOut() }; },
    bgm: (on) => { musicHush = !on; syncMusic(on ? 'soft' : undefined); },
    // เพลงประจำเกม (ผู้ใช้ 23 ธ.ค. 2026): เข้าหน้าเล่นเกม = ดังเต็มทันที ไม่จาง · กดออก = จางเป็นเพลงห้องเลี้ยงแมว
    song: (id) => { playSong = id; syncMusic(id ? 'cut' : 'soft'); },
    preSong: (id) => { if (musicWanted()) preloadSong(id); },
  });
};
const RB_ACT = {
  food: ['ไปให้อาหาร', openFeedNow],
  toy: ['เล่นเลย', openPlayNow],
  grow: ['เปิดสมุดน้อง', () => $('btnAlbum').click()],
  shampoo: ['ไปอาบน้ำน้อง', openBathNow],
};
const rbActOf = (id) => (soapOf(id) ? RB_ACT.shampoo : RB_ACT[id]) || (TAB_OF[id] === 'food' || TAB_OF[id] === 'toy' ? RB_ACT[TAB_OF[id]] : null);
let rbTab = 'all', rbSel = null;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function roomBagParts() {
  const sheet = $('bagOv').querySelector('.sheet');
  let page = sheet.querySelector('.rb-page');
  if (page) return page;
  // ห่อของเดิมทั้งหมดไว้ในแผงข้างใน (กระเป๋าเมืองใช้ชีทเดียวกัน — .rb-page เป็น display: contents ตอนนั้น)
  page = document.createElement('div');
  page.className = 'rb-page';
  page.append(...sheet.childNodes);
  sheet.appendChild(page);
  const parts = document.createElement('div');
  parts.className = 'rb-parts';
  parts.innerHTML = `<nav class="rb-tabs" role="tablist" aria-label="หมวดของ">${RB_TABS.map(([id, nm]) => `<button type="button" role="tab" data-tab="${id}">${nm}<i></i></button>`).join('')}</nav>
    <div class="rb-body">
      <div class="rb-grid" role="listbox" aria-label="ของในกระเป๋า"></div>
      <p class="rb-empty"></p>
      <aside class="rb-detail" aria-live="polite"></aside>
    </div>`;
  $('bagList').before(parts);
  const foot = document.createElement('div');
  foot.className = 'rb-foot';
  foot.innerHTML = `<small>ของจากเหมียวช็อปต้องเปิดกล่องพัสดุหน้าประตูก่อน ถึงจะเข้ากระเป๋านะ</small><button type="button" class="rb-shop"><span>สั่งของเพิ่มคลิกเลย</span><i aria-hidden="true">${HUD_ICONS.basket}</i></button>`;
  $('bagEmpty').after(foot);
  parts.querySelector('.rb-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx('click');
    rbTab = b.dataset.tab; rbSel = null;
    paintBag();
  });
  parts.querySelector('.rb-grid').addEventListener('click', (e) => {
    const c = e.target.closest('.rb-card');
    if (!c || c.dataset.id === rbSel) return;
    sfx('click');
    rbSel = c.dataset.id;
    paintBag();
  });
  parts.querySelector('.rb-detail').addEventListener('click', (e) => {
    const b = e.target.closest('.rb-go');
    const act = b && rbActOf(b.dataset.id);
    if (!act) return;
    sfx('click');
    closeAll();
    act[1]();
  });
  foot.querySelector('.rb-shop').addEventListener('click', () => {
    closeAll();
    $('btnShopOnline').click();
  });
  return page;
}
function paintRoomBag() {
  const W = wallet();
  const page = roomBagParts();
  const ids = Object.keys(W.bag).filter((id) => W.bag[id] > 0);
  const tabOf = (id) => TAB_OF[id] || 'care';
  const qty = (id) => pieces(id, W.bag[id]);   // สบู่เก็บเป็นจำนวนครั้ง → โชว์เป็นก้อน/ขวด
  const total = ids.reduce((a, id) => a + qty(id), 0);
  // แท็บ "ทั้งหมด" = จำนวนชิ้นรวม · หมวดอื่น = จำนวนชนิดในหมวด
  for (const b of page.querySelectorAll('.rb-tabs button')) {
    const n = b.dataset.tab === 'all' ? total : ids.filter((id) => tabOf(id) === b.dataset.tab).length;
    b.querySelector('i').textContent = n ? String(n) : '';
    const on = b.dataset.tab === rbTab;
    b.classList.toggle('on', on);
    b.setAttribute('aria-selected', String(on));
  }
  // การ์ดของ
  const shown = ids.filter((id) => rbTab === 'all' || tabOf(id) === rbTab);
  if (!shown.includes(rbSel)) rbSel = shown[0] || null;
  const grid = page.querySelector('.rb-grid');
  grid.replaceChildren();
  for (const id of shown) {
    const it = ITEM_NAME[id] || { icon: id, name: id };
    const src = iconSrc(it.icon);
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'rb-card' + (id === rbSel ? ' on' : '');
    d.dataset.id = id;
    d.setAttribute('role', 'option');
    d.setAttribute('aria-selected', String(id === rbSel));
    d.setAttribute('aria-label', `${it.name} ×${qty(id)}`);   // การ์ดเหลือแค่ภาพ+จำนวน (ผู้ใช้ 4 ธ.ค.) — ชื่อ/ที่ใช้ดูที่ช่องรายละเอียดขวา
    d.innerHTML = `<span class="ic">${src ? `<img alt="" src="${src}">` : esc(it.icon)}</span><em class="q">×${qty(id)}</em>`;
    grid.appendChild(d);
  }
  const empty = page.querySelector('.rb-empty');
  empty.textContent = RB_EMPTY[rbTab] + ' · กด "สั่งของเพิ่ม" ข้างล่างได้เลย';
  empty.classList.toggle('on', !shown.length);
  // รายละเอียดชิ้นที่เลือก
  const det = page.querySelector('.rb-detail');
  det.classList.toggle('on', !!rbSel);
  if (!rbSel) { det.innerHTML = ''; return; }
  const it = ITEM_NAME[rbSel] || { icon: rbSel, name: rbSel };
  const src = iconSrc(it.icon), act = rbActOf(rbSel);
  det.innerHTML = `<div class="rb-pic">${src ? `<img alt="" src="${src}">` : esc(it.icon)}<em class="q">×${qty(rbSel)}</em></div>
    <b class="nm">${esc(it.name)}</b><span class="ht">${RB_ITEM_HINT[rbSel] || (soapOf(rbSel) ? 'ใช้ที่อ่างอาบน้ำน้อง' : RB_HINT[tabOf(rbSel)]) || ''}</span>${usesText(rbSel, 1) ? `<small class="ds">${usesText(rbSel, W.bag[rbSel])}</small>` : it.desc ? `<small class="ds">${esc(it.desc)}</small>` : ''}
    ${act ? `<button type="button" class="rb-go" data-id="${rbSel}">${act[0]}</button>` : ''}`;
}
/** แถวของในกระเป๋า (ไอคอน · ชื่อ · ข้อความจำนวน) */
function bagRow(id, qty) {
  const it = ITEM_NAME[id] || { icon: id, name: id };
  const row = document.createElement('div');
  row.className = 'bagrow';
  const ico = document.createElement('div');
  ico.className = 'ico';
  if (/^[a-z]+$/.test(it.icon)) {
    const ic = document.createElement('canvas');
    ic.width = 80; ic.height = 80;
    const g = ic.getContext('2d');
    g.scale(2, 2);
    drawItemIcon(g, it.icon);
    ico.appendChild(ic);
  } else ico.textContent = it.icon;
  const nm = document.createElement('b'); nm.textContent = it.name;
  const q = document.createElement('span'); q.className = 'qty'; q.textContent = qty;
  row.append(ico, nm, q);
  return row;
}

// ── เริ่ม ──────────────────────────────────────────────────────
(async () => {
  paintHud();
  preloadMojiOutfit(townSkin());
  requestAnimationFrame(loop);
  await initWallet();
  moneyReady = true;
  candyReady(wallet().uid);    // สายไหม/ลูกโป่งที่ถือค้างไว้ของบัญชีนี้
  potionReady(wallet().uid);   // เวลาน้ำยาที่ยังเหลือของบัญชีนี้
  paintHud();
  // ฟอนต์ป้ายร้าน (Mali) โหลดเสร็จหลังวาดแคชไปแล้ว — วาดใหม่ให้ป้ายเป็นฟอนต์จริง
  document.fonts?.ready.then(() => clearCache());
})();

// ── UI รอบจอแบบใหม่ (ผู้ใช้ 15 พ.ย. 2026 ส่งแบบ) ─────────────────────
// ไอคอนวุ้น (hud-icons.js) · แผนที่ปราสาท · กล้องถ่ายรูปได้ทุกจุด · รายชื่อสมาชิก (หัวแมว) · กล่องแชตชั้นนี้พับเก็บได้
initHudIcons();
document.body.dataset.w = WD.id;
// แผนที่ปราสาท 3 ชั้น — หน้าแผนที่ + ลิฟต์ส่วนตัวจะออกแบบทีหลัง (ผู้ใช้) · ตอนนี้ในปราสาท = เปิดหน้าวาปไปชั้นต่าง ๆ ที่มีอยู่แล้ว
$('btnMap').addEventListener('click', () => {
  if (paused) return;
  if (IN_CASTLE() || IN_HOME()) { toggleEmotes(false); openMirror(); }
  else toast('แผนที่ปราสาท 3 ชั้น + ลิฟต์ส่วนตัว · เร็ว ๆ นี้ (เข้าปราสาทแล้วกดใหม่เพื่อวาปไปแต่ละชั้น)');
});
// ── ประตูซ้ายบน + ป้าย "กลับไปยัง…" (ผู้ใช้ 3 ธ.ค. 2026) ──
//   กลับไปที่ที่เพิ่งมาล่าสุด (ย้อนทีละที่แบบปุ่มย้อนกลับ) · ไม่มีที่ให้ย้อนแล้ว (เข้ามาจากหน้าเกมตรง ๆ) = กลับหน้าแรก
const PLACE_NAME = { town: 'เมืองแมว', garden: 'สวนดอกไม้ในฝัน', hall: 'ปราสาทชั้น 1', lounge: 'ปราสาทชั้น 2', roof: 'ปราสาทชั้น 3', home: 'ห้องนอนของฉัน', nursery: 'ห้องน้องเหมียว' };
const backStack = [];
let goingBack = false;
function paintBack() {
  const prev = backStack[backStack.length - 1];
  const txt = 'กลับไปยัง' + (prev ? PLACE_NAME[prev.wd.id] || 'ที่ก่อนหน้า' : 'หน้าแรก');
  $('backLab').textContent = txt;
  $('btnBack').setAttribute('aria-label', txt);
}
function goBack(e) {
  if (scene === 'shop' || !backStack.length) return;   // ในร้าน / ไม่มีที่ให้ย้อน = ลิงก์เดิม (หน้าแรก)
  e.preventDefault();
  if (paused || fadeDir) return;
  const prev = backStack.pop();
  goingBack = true;
  warp(prev.wd, prev.x, 'กลับมาที่' + (PLACE_NAME[prev.wd.id] || 'เดิม'));
  if (!fadeDir) { goingBack = false; backStack.push(prev); }   // วาปไม่ได้ (เช่นกำลังจางจอ) = คืนที่เดิม
}
$('btnBack').addEventListener('click', goBack);
$('backLab').addEventListener('click', goBack);
paintBack();
flashMode();

// ── ห้องน้องเหมียว: ปุ่มใหม่ 4 ปุ่ม (ผู้ใช้ 3 ธ.ค. 2026) ──
//   ตา = ซ่อน/โชว์ปุ่มบนจอทั้งหมด · สมุด = album.js · ร้านออนไลน์ + กระเป๋าห้อง = ข้างล่าง (eshop.js / delivery.js)
let uiOff = false;
function setUiOff(on) {
  uiOff = on;
  document.body.classList.toggle('ui-off', on);
  const b = $('btnEye');
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', on ? 'แสดงปุ่มบนจอ' : 'ซ่อนปุ่มบนจอ');
  b.querySelector('.hico').innerHTML = HUD_ICONS[on ? 'eyeoff' : 'eye'];
  if (on) { toggleEmotes(false); closeChat(); }
}
$('btnEye').addEventListener('click', (e) => { setUiOff(!uiOff); e.currentTarget.blur(); sfx('click'); });
// สมุด "ลูกแมวของฉัน" (album.js) — เปิดแล้วหยุดเกมไว้ (แบบหน้าวาป)
$('btnAlbum').addEventListener('click', () => {
  if (paused || photo) return;
  sfx('click');
  openAlbum({
    onOpen: () => { toggleEmotes(false); paused = true; keys.left = keys.right = false; joyReset(); },
    onClose: () => { paused = false; },
    sfx: () => sfx('click'),
    toast,
  }, () => kits);
});
// ── ร้านค้าออนไลน์ "เหมียวช็อป" + ส่งของถึงหน้าประตูห้อง (ผู้ใช้ 3 ธ.ค. 2026 · eshop.js / delivery.js) ──
//   สั่ง (ค่าส่ง DELIVERY_FEE ทอง) → หลอดส่งของใต้ปุ่มตะกร้า (นับถอยหลัง + รถวิ่งไปปราสาท) → ของถึง: ติ๊งต่อง + กล่องเด้งขึ้นหน้าประตู
//   → เดินไปที่กล่อง "รับของ" → ไอคอนของลอยเข้ากระเป๋าห้อง · ยังไม่รับ = ใช้ของนั้นไม่ได้ (wallet.js hold)
// พิธีฉลองน้องโต (rank-party.js) — ย้ายน้องเป็นตัวโต + โชว์แรงค์/พร · ปุ่มท้ายพิธี: ลงวิ่ง = ตั้งเป็นตัววิ่งแล้วกลับหน้าแรก · ดูหน้าน้อง = สมุดน้อง
$('btnParty').addEventListener('click', () => {
  if (paused || photo) return;
  const c = partyCats()[0];
  if (!c) return;
  sfx('click');
  toggleEmotes(false); paused = true; keys.left = keys.right = false; joyReset();
  const ok = openRankParty(c.id, {
    onClose: () => { paused = false; kits = null; $('btnParty').hidden = true; },
    onRun: (cat) => { setSkin(catSkinId(cat)); fadeDir = 1; fadeThen = () => { location.href = './index.html?from=town'; }; },
    onProfile: () => setTimeout(() => $('btnAlbum').click(), 50),
  });
  if (!ok) paused = false;
});
$('btnShopOnline').addEventListener('click', () => {
  if (paused || photo) return;
  sfx('click');
  openEShop({
    onOpen: () => { toggleEmotes(false); paused = true; keys.left = keys.right = false; joyReset(); },
    onClose: () => { paused = false; },
    onOrder: () => { paintHud(); parcelTick(); },
    sfx: (n) => sfx(n || 'click'),
    toast,
    iconSrc,
    icon: (n) => HUD_ICONS[n],
  });
});
$('btnRoomBag').addEventListener('click', () => { if (paused || photo) return; sfx('click'); openBag(true); });

const badge = document.createElement('span');
badge.className = 'nb-badge hidden';
badge.setAttribute('aria-hidden', 'true');
$('btnShopOnline').appendChild(badge);
$('nbTruck').innerHTML = TRUCK;
// จุดรับของ: ครอบทุกกล่องที่วางเรียงอยู่ · ยืนหน้ากล่องไหนก็ได้ (seats) · รับทีเดียวทุกกล่อง
const PARCEL_PLACE = { id: 'nParcel', kind: 'parcel', act: 'เปิดกล่องพัสดุ', name: 'กล่องพัสดุ', x: slotX(0) - 32, w: 64, h: 56, door: slotX(0), seats: [slotX(0)] };
function parcelTick() {
  // น้องโตแล้วรอฉลอง → ป้ายในห้องเลี้ยง (แตะ = เปิดพิธี)
  const party = WD === NURSERY && !rankPartyOpen() ? partyCats() : [];
  if ($('btnParty').hidden !== !party.length) $('btnParty').hidden = !party.length;
  const t = Date.now();
  const fresh = stepParcels(t);
  if (fresh.length) {
    seenPrompts.delete(PARCEL_PLACE.id);   // มือถือ: ป้าย "รับของ" ขึ้นใหม่ทุกครั้งที่มีกล่องมา
    sfx('bell');
    toast(WD === NURSERY ? 'ติ๊งต่อง! ของมาส่งแล้ว เดินไปรับที่หน้าประตูได้เลย' : 'ติ๊งต่อง! ของจากเหมียวช็อปมาส่งที่ห้องน้องเหมียวแล้ว');
  }
  const door = atDoor(t), ship = shipping(t);
  // จุดรับของมีเฉพาะตอนมีกล่องรออยู่
  const i = NURSE_PLACES.indexOf(PARCEL_PLACE);
  if (door.length && i < 0) NURSE_PLACES.push(PARCEL_PLACE);
  else if (!door.length && i >= 0) NURSE_PLACES.splice(i, 1);
  if (door.length) {
    const xs = door.map((p) => slotX(p.slot)).sort((a, b) => a - b);
    PARCEL_PLACE.seats = xs; PARCEL_PLACE.door = xs[0];
    PARCEL_PLACE.x = xs[0] - 32; PARCEL_PLACE.w = xs[xs.length - 1] - xs[0] + 64;
  }
  // หลอดส่งของใต้ปุ่มตะกร้า: วงเหลืองนับวินาทีถอยหลัง · รถเลื่อนตามเวลาที่ผ่านไป · ถึงแล้ว = รถเข้าปราสาทแล้วหลอดจางหาย (CSS หน่วงไว้)
  const sh = $('nbShip');
  if (ship.length) {
    const p0 = ship.reduce((a, b) => (b.eta < a.eta ? b : a));
    const span = Math.max(1, p0.eta - (p0.at || p0.eta - SHIP_MS));
    const left = Math.max(1, Math.ceil((p0.eta - t) / 1000));
    // เพิ่งสั่ง: วางรถที่จุดเริ่ม (ฝั่งวงจับเวลา) ทันที ไม่ให้เห็นรถวิ่งถอยจากปราสาทของรอบก่อน
    const snap = !sh.classList.contains('on');
    if (snap) sh.classList.add('snap');
    sh.style.setProperty('--p', Math.min(1, Math.max(0, (t - (p0.eta - span)) / span)).toFixed(3));
    sh.style.setProperty('--left', Math.min(1, Math.max(0, (p0.eta - t) / span)).toFixed(3));
    $('nbShipT').textContent = left;
    sh.setAttribute('aria-label', `กำลังมาส่งของ อีก ${left} วินาที`);
    if (snap) { void sh.offsetWidth; sh.classList.remove('snap'); }
    sh.classList.add('on');
  } else if (sh.classList.contains('on')) {
    sh.style.setProperty('--p', '1'); sh.style.setProperty('--left', '0');
    $('nbShipT').textContent = '0';
    sh.classList.remove('on');
  }
  // ป้ายบนปุ่มตะกร้า: จำนวนกล่องรอเปิดหน้าประตู (ชมพูเต้น) — ตัวนับถอยหลังย้ายไปอยู่ที่หลอดส่งของแล้ว
  const txt = !ship.length && door.length ? String(door.length) : '';
  badge.textContent = txt;
  badge.classList.toggle('hidden', !txt);
  badge.classList.add('door');
  $('btnShopOnline').setAttribute('aria-label', door.length ? `ร้านค้าออนไลน์ · ของมาส่งแล้ว ${door.length} กล่อง` : ship.length ? 'ร้านค้าออนไลน์ · กำลังมาส่งของ' : 'ร้านค้าออนไลน์');
}
setInterval(parcelTick, 300);
parcelTick();
/** รับกล่องพัสดุทั้งหมดหน้าประตู → ไอคอนของลอยจากกล่องเข้าปุ่มกระเป๋าห้อง */
function claimParcels() {
  const xs = atDoor().map((p) => slotX(p.slot));
  const got = claimAll();
  const ids = Object.keys(got);
  if (!ids.length) return;
  sfx('box');
  setTimeout(() => sfx('pop'), 260);
  // ไอคอนของโผล่ขึ้นจากกล่องหลังฝาเด้ง (ฉากเปิดกล่อง delivery.js) แล้วค่อยลอยเข้ากระเป๋า
  const r = cv.getBoundingClientRect();
  const mid = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const sx = r.left + (mid - camX) * k * r.width / cv.width;
  const sy = r.top + (GY - 40 + camY) * k * r.height / cv.height;
  const to = $('btnRoomBag').getBoundingClientRect();
  ids.slice(0, 5).forEach((id, n) => {
    const src = iconSrc((ITEM_NAME[id] || {}).icon || id);
    if (!src) return;
    const d = document.createElement('div');
    d.className = 'parcel-fly';
    d.innerHTML = `<img alt="" src="${src}">`;
    d.style.left = sx - 22 + (n - (Math.min(5, ids.length) - 1) / 2) * 30 + 'px';
    d.style.top = sy - 22 + 'px';
    d.style.opacity = '0';
    d.style.transform = 'translateY(10px) scale(.6)';
    document.body.appendChild(d);
    const dx = to.left + to.width / 2 - (parseFloat(d.style.left) + 22), dy = to.top + to.height / 2 - (sy);
    setTimeout(() => { d.style.transition = 'transform .35s cubic-bezier(.2,1.4,.4,1), opacity .2s'; d.style.opacity = '1'; d.style.transform = 'translateY(-34px) scale(1.1)'; }, 260 + n * 70);
    setTimeout(() => { d.style.transition = ''; d.style.transform = `translate(${dx}px, ${dy}px) scale(.45)`; d.style.opacity = '0'; }, 820 + n * 90);
    setTimeout(() => d.remove(), 1800 + n * 90);
  });
  // ผู้ใช้ 18 ธ.ค. 2026: บอกของที่ได้เป็นรูป + ตัวคูณ ไม่ต้องมีชื่อ
  toast('รับของแล้ว!', ids.map((id) => { const s = document.createElement('span'), src = iconSrc((ITEM_NAME[id] || {}).icon || id); s.className = 'toast-got'; if (src) { const im = new Image(); im.alt = ITEM_NAME[id]?.name || ''; im.src = src; s.append(im); } else s.append(ITEM_NAME[id]?.name || id); s.append('×' + pieces(id, got[id])); return s; }));
  parcelTick();
  paintHud();
}
// กล้อง = ถ่ายรูปตรงที่ยืนอยู่ (ใช้โหมดถ่ายรูปเดียวกับซุ้มหัวใจในสวน)
$('btnCam').addEventListener('click', () => {
  if (paused || photo || ride || !cat.P.onGround) return;
  cat.sit = null;
  startPhoto({ id: 'free', door: cat.x });
});
// รายชื่อสมาชิกในปราสาท: เรา + แมวทุกตัวในห้องเดียวกัน (อยู่ชั้นไหน) · นอกปราสาท = มีแค่เรา
const FLOOR_NAME = { hall: 'ปราสาทชั้น 1', lounge: 'ปราสาทชั้น 2', roof: 'ปราสาทชั้น 3', town: 'ในเมือง', away: 'ในร้าน / บนเรือ' };
const ROOM_MAX = 20;
function paintMemBadge(on) {
  const b = $('memNum');
  b.classList.toggle('hidden', !on);
  if (on) setText(b, `${peers.size + 1}/20`);   // perf M4: เขียนเฉพาะตอนจำนวนเปลี่ยน   // ห้องละไม่เกิน 20 (ROOM_MAX — เขียนตรงนี้เพราะ paintOnline เรียกก่อนบรรทัดประกาศ)
}
function memDot(skinId) {
  const s = skinById(skinId) || SKINS[0];
  const c = s?.pal?.fur || s?.body || s?.fur || '#FFC48A';
  return typeof c === 'string' ? c : '#FFC48A';
}
function paintMembers() {
  const list = $('memList');
  list.replaceChildren();
  const on = roomHere();
  const rows = [{ name: netLook().name, skin: netLook().skin, w: netWorld(), me: true, m: onlineMember() }];
  if (on) for (const q of peers.values()) rows.push({ name: q.name, skin: q.skin, w: q.w, m: q.m });
  $('memSub').textContent = on ? `อยู่ในห้องนี้ ${rows.length}/${ROOM_MAX} ตัว${onlineRoom() ? ` · ห้อง ${onlineRoom()}` : ''}` : 'เข้าปราสาทออนไลน์แล้วจะเห็นเพื่อน ๆ ที่อยู่ห้องเดียวกันตรงนี้';
  for (const r of rows) {
    const li = document.createElement('li');
    if (r.me) li.className = 'me';
    const dot = document.createElement('i'); dot.className = 'm-dot'; dot.style.background = memDot(r.skin);
    const nm = document.createElement('span'); nm.className = 'm-name'; nm.textContent = r.name + (r.me ? ' (เรา)' : '');
    const fl = document.createElement('span'); fl.className = 'm-floor'; fl.textContent = FLOOR_NAME[r.w] || '';
    li.append(dot, nm, fl);
    if (!r.m) { const tg = document.createElement('span'); tg.className = 'm-tag'; tg.textContent = 'ผู้มาเยือน'; li.append(tg); }
    list.append(li);
  }
}
$('btnMembers').addEventListener('click', () => {
  if (paused) return;
  toggleEmotes(false);
  paused = true;
  paintMembers();
  $('memOv').classList.remove('hidden');
});
$('memX').addEventListener('click', () => { $('memOv').classList.add('hidden'); if (scene !== 'shop') paused = false; });
// กล่องแชตชั้นนี้: ข้อความล่าสุด 3 แถวจากแผงแชต (chat.js #chatLog) · ปุ่มมุมขวาล่าง = พับเก็บ/กาง (จำไว้ในเครื่อง)
const FEED_N = 3;
function paintFeed() {
  const ol = $('cfLog');
  ol.replaceChildren();
  const rows = [...$('chatLog').querySelectorAll('li.chat-row')].slice(-FEED_N);
  if (!rows.length) {
    const li = document.createElement('li'); li.className = 'cf-empty';
    li.textContent = 'ยังไม่มีใครคุยตรงนี้ ทักทายเพื่อน ๆ ได้เลย';
    ol.append(li);
    return;
  }
  for (const r of rows) {
    const li = document.createElement('li');
    const b = document.createElement('b'); b.textContent = (r.querySelector('.who')?.textContent || '') + ' : ';
    const msg = r.querySelector('.msg');
    li.append(b, msg?.querySelector('canvas') ? 'ส่งสติกเกอร์' : (msg?.textContent || ''));
    ol.append(li);
  }
}
new MutationObserver(paintFeed).observe($('chatLog'), { childList: true });
paintFeed();
const FOLD_KEY = 'meowTown.chatFeedFold';
function setFold(on) {
  $('chatFeed').classList.toggle('fold', on);
  $('cfFold').setAttribute('aria-expanded', String(!on));
  $('cfFold').setAttribute('aria-label', on ? 'กางกล่องแชต' : 'พับเก็บกล่องแชต');
  try { localStorage.setItem(FOLD_KEY, on ? '1' : '0'); } catch { /* โหมดส่วนตัว */ }
}
try { setFold(localStorage.getItem(FOLD_KEY) === '1'); } catch { setFold(false); }
$('cfFold').addEventListener('click', () => setFold(!$('chatFeed').classList.contains('fold')));
// แผงแชตใหญ่เปิดอยู่ = กล่องแชตเล็กซ่อน (ข้อความโชว์ในแผงใหญ่แทน — ผู้ใช้ 15 พ.ย.)
new MutationObserver(() => document.body.classList.toggle('chat-open', !$('chatPanel').classList.contains('hidden'))).observe($('chatPanel'), { attributes: true, attributeFilter: ['class'] });
// ปุ่มบวกเพชร/ทอง (แบบหน้าแรก) — ที่หาเพิ่มอยู่ในเกมหลัก
$('gemPlus').addEventListener('click', () => toast('หาเพชรเพิ่มได้จากภารกิจในหน้ากิจกรรมของหน้าแรก'));
$('goldPlus').addEventListener('click', () => toast(WD === TOWN ? 'แลกทองเพิ่มได้ที่ร้านแลกของในเมือง หรือร้านเหมียวในหน้าแรก' : 'แลกทองเพิ่มได้ที่ร้านเหมียวในหน้าแรก หรือร้านแลกของในเมือง'));

if (import.meta.env.DEV) window.__town = { kits: () => kits, cat, wallet, PLACES, song: () => song, gardenSong: () => gardenSong, music: () => ({ want: placeNow, street: !!song?.isPlaying, garden: !!gardenSong?.isPlaying, file: places?.playing }), emote: () => emoteId(), ride: () => ride, cam: () => ({ camX, camY }), use: (id) => use(WD.places.find((p) => p.id === id) || placeById(id) || G_PLACES.find((p) => p.id === id)), world: () => WD.id, photo: () => photo };
