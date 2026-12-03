// src/rank-party.js
// ─────────────────────────────────────────────────────────────
// เปิดพิธีฉลองน้องโตให้น้องจริง (ผู้ใช้สั่งต่อเข้าเกม 4 ธ.ค. 2026)
//   ใช้ได้ทั้งหน้าแรก (catroom-ui.js) และห้องเลี้ยงในเมือง (town/main.js) — ข้อมูลน้อง → ก้อนที่ rank-ceremony.js ต้องการ
//   แรงค์/พรตัดสินไว้แล้วตอนน้องโต (cats.js sealRank) ไฟล์นี้แค่อ่านมาโชว์ แล้วจด "เล่นพิธีแล้ว" (markParty)
// ─────────────────────────────────────────────────────────────
import { playRankCeremony } from './rank-ceremony.js';
import { partyReady, markParty, rankReview, careLogOf, nameOf } from './cats.js';
import { catSkin, SKINS } from './skins.js';
import { kitLookOf } from './render/chibi.js';
import { sfx as SFX } from './audio.js';

/** เสียงในพิธี → เสียงที่เกมมีอยู่แล้ว (audio.js sfx) */
const SOUND = { sparkle: 'crystal', levelup: 'levelUp', ding: 'bonus', tick: 'tally', fanfare: 'cheer', click: 'jelly' };

let open = null;
/**
 * เล่นพิธีของน้องตัวนี้ (ยังอยู่ในห้องแต่ถึงเลเวลโต = ย้ายเป็นตัวโต + สรุปแรงค์ให้ก่อน)
 * @param id รหัสน้อง · hooks { onRun(cat), onProfile(cat), onClose(cat) }
 * @returns true ถ้าเปิดพิธีได้
 */
export function openRankParty(id, hooks = {}) {
  if (open) return false;
  const cat = partyReady(id);
  if (!cat) return false;
  const base = SKINS.find((s) => s.id === cat.breed);
  // จดว่าเล่นแล้วตั้งแต่เปิด — ปิดแอปกลางพิธีก็ไม่ค้างป้าย "รอฉลอง" (ดูซ้ำได้ที่หน้าน้อง)
  markParty(cat.id);
  open = playRankCeremony({
    name: nameOf(cat),
    breedName: base?.name || '',
    look: kitLookOf(cat),
    skin: catSkin(cat),
    review: rankReview(cat),
    counts: careLogOf(cat),
    rank: cat.rank,
    trait: cat.trait,
    sfx: (n) => SFX[SOUND[n] || n]?.(),
    onRun: () => hooks.onRun?.(cat),
    onProfile: () => hooks.onProfile?.(cat),
    onClose: () => { open = null; hooks.onClose?.(cat); },
  });
  return true;
}
export const rankPartyOpen = () => !!open;
