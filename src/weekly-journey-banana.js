// src/weekly-journey-banana.js
// ─────────────────────────────────────────────────────────────
// ธีมการวิ่งต่อเนื่องของ "บอสกล้วย" — ภาพ สี ข้อความ เสียง ของแต่ละช่วงเชื่อม
// ตัวคุมจังหวะ (stage-journey.js) ไม่รู้จักกล้วย: บอสสัปดาห์อื่นทำไฟล์แบบนี้ไฟล์เดียวแล้วส่งเข้าไปแทน
//
//   arts    = ชุดภาพฉากใหญ่ที่โหลด/ทิ้งแยกกันได้ { load, ok, drop, warm, pics }
//   stages  = เรียงตามด่าน { arts: [ชื่อชุดภาพ], load?: ของอื่นที่ต้องมีก่อนเข้าด่าน, text: คำโปรยตอนบอกชื่อด่าน,
//             later?: ของหนักที่ใช้ทีหลังในด่านนั้น เริ่มทยอยเตรียมทันทีที่ภาพด่านพร้อม แต่ไม่ต้องรอก่อนเข้าด่าน }
//   legs[i] = ช่วงเชื่อมหลังจบด่าน i+1
//     wall    แนวใหญ่ที่บังจอ (render/journey/walls.js) · strays = ชิ้นที่ผ่านมาก่อน/ตามหลัง
//     tint    สีบรรยากาศตอนอยู่ใต้ร่มเงา · motes = ละอองแสง · mist = หมอกพื้น
//     gate    ช่วงเข้าปราสาท (มีประตู หยุดมอง แล้ววิ่งเข้าไป) แทนแนวใบไม้
//     sound   เสียงตอนแนวใหญ่ปัดผ่าน
// ─────────────────────────────────────────────────────────────
import { BananaEncounter, warmFight } from './banana-encounter.js';
import { dropVale, loadVale, valeOk, valePics } from './render/banana-vale.js';
import { warmBananaArt } from './render/banana-grove.js';
import { dropJungle, jungleOk, junglePics, loadJungle } from './render/jungle-art.js';
import { warmJungleArt } from './render/jungle.js';
import { dropRiver, loadRiver, riverOk, riverPics } from './render/river-art.js';
import { warmRiverArt } from './render/river.js';
import { dropValley, loadValley, valleyOk, valleyPics } from './render/valley-art.js';
import { warmValleyArt } from './render/valley.js';
import { dropThrone, loadThrone, throneOk, thronePics } from './render/throne-art.js';
import { warmThroneArt } from './render/throne.js';
import { readyTeam } from './render/throne-team.js';
import { loadMini } from './throne-mini.js';
import { loadBananaBoss } from './render/bosses/banana.js';
import { loadBlossom } from './render/blossom-mage.js';
import { loadFlyer } from './render/leaf-flyer.js';
import { loadGuard } from './render/horn-guard.js';
import { loadPost } from './render/castle-post.js';
import { GATE_ACT } from './render/journey/valley-gate.js';
import { ThroneMood } from './throne-scene.js';

export const BANANA_JOURNEY = {
  id: 'banana',
  arts: {
    vale: { load: loadVale, ok: valeOk, drop: dropVale, warm: warmBananaArt, pics: valePics },
    jungle: { load: loadJungle, ok: jungleOk, drop: dropJungle, warm: warmJungleArt, pics: junglePics },
    river: { load: loadRiver, ok: riverOk, drop: dropRiver, warm: warmRiverArt, pics: riverPics },
    valley: { load: loadValley, ok: valleyOk, drop: dropValley, warm: warmValleyArt, pics: valleyPics },
    throne: { load: loadThrone, ok: throneOk, drop: dropThrone, warm: warmThroneArt, pics: thronePics },
  },
  stages: [
    { arts: ['vale'], text: 'แดดอุ่น ๆ กับกลิ่นกล้วยหอมลอยมาตามลม' },
    { arts: ['jungle'], load: loadBlossom, text: 'แสงเวทมนตร์บางอย่างกำลังเคลื่อนไหวอยู่ในป่า...' },
    { arts: ['river', 'vale'], load: loadFlyer, text: 'เสียงน้ำตกดังอยู่ข้างหน้า มีบางตัวบินวนอยู่เหนือแม่น้ำ' },
    { arts: ['valley'], load: () => Promise.all([loadGuard(), loadPost()]), later: loadBananaBoss, text: 'หมอกสีม่วงปกคลุมทั้งหุบเขา ปราสาททองอยู่ไม่ไกลแล้ว' },
    { arts: ['throne'], load: () => Promise.all([loadBananaBoss(), readyTeam(), loadMini()]), text: 'ราชากล้วยรออยู่ที่บัลลังก์แล้ว' },
  ],
  legs: [
    {
      wall: 'leaves', strays: { bottom: ['bush'], top: [], air: ['leafA', 'leafB'] },
      tint: ['34,28,96', 0.34], motes: { color: '190,140,255', n: 26 }, sound: ['bananaRustle', 'swish'],
    },
    {
      wall: 'vines', strays: { bottom: ['fern', 'trunk'], top: ['vine'], air: ['leafB'] },
      tint: ['12,52,52', 0.3], motes: { color: '214,255,190', n: 16 }, sound: ['bananaRustle', 'swish'],
    },
    {
      wall: 'stone', strays: { bottom: ['gems', 'pillar'], top: ['vine'], air: ['leafC'] },
      tint: ['70,34,110', 0.32], motes: { color: '206,160,255', n: 22 }, mist: '206,180,246', sound: ['swish', 'sweetShimmer'],
    },
    { gate: GATE_ACT, tint: ['40,18,92', 0.3], motes: { color: '196,140,255', n: 30 }, mist: '190,150,246' },
  ],
  /** ฉากบอส: แสงของสนามก่อนบอสมา + ตัวสร้างการต่อสู้ */
  arena: () => new ThroneMood(),
  createBoss: (game) => new BananaEncounter(game),
  /** งานหนักครั้งเดียวของการต่อสู้ ทำตอนเปิดฉากก่อนเริ่มเล่น */
  warm: warmFight,
  victory: { title: 'ชนะราชากล้วยแล้ว!', text: 'คำสาปหายไป เช้าวันใหม่กลับมาแล้ว' },
};
