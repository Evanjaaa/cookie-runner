// src/weekly-boss.js
// ─────────────────────────────────────────────────────────────
// โหมด Weekly Boss (โหมดหลักของเกม — ผู้ใช้ 26 พ.ย. 2026 ภาพแบบ public/หน้าเลือกด่านใหม่.png)
// ข้อมูลบอสประจำสัปดาห์ + ภาพแทนชั่วคราวของบอส (ผู้ใช้: "ตัวละครที่ยืนแอคใส่แบบเรียบง่ายไปก่อน เดี๋ยวเอาของจริงมาแปะ")
//
// โหมดบอสเปิดให้ทดสอบในเครื่องผ่าน ?weekly=1 · หน้าจริงยังขึ้น "เร็ว ๆ นี้" (WEEKLY.ready = false)
// เปลี่ยนบอสรายสัปดาห์: แก้ WEEKS (ต่อท้ายสัปดาห์ใหม่) — หน้าเลือกโหมดเลือกสัปดาห์ที่ครอบวันนี้เอง
// ─────────────────────────────────────────────────────────────

/** ตารางบอสรายสัปดาห์ (วันที่แบบ ค.ศ. YYYY-MM-DD · แสดงผลเป็น พ.ศ. ย่อ) */
export const WEEKS = [
  {
    week: 1, from: '2026-12-01', to: '2026-12-07',
    boss: 'บอสกล้วยราคี', short: 'บอสกล้วยราคี', theme: 'สวนกล้วย',
    // ภาพย่อในกล่องสัปดาห์ (หน้าเลือกโหมด / คลังบอส): ฉากด่าน + ตัวบอส (bossArt = ตัววาดใน main.js weekThumb)
    scene: 'garden', bossArt: 'banana',
    lead: 'วิ่งชิงน้องแมวกลับคืนมา',
    story: 'ต้นกล้วยยักษ์ขี้หงุดหงิด ลักพาน้องแมวไปซ่อนไว้ในสวนกล้วย!',
    minion: { name: 'ลูกสมุนตัวแสบ', desc: 'โคตรจะกวน โคตรจะป่วน' },
    tips: ['หลบลูกกล้วยที่บอสปาลงมา', 'เหยียบลูกสมุนกล้วยเพื่อเก็บพลัง', 'พลังเต็มแล้วแตะให้ตรงจังหวะ ปล่อยพลังแห่งความหวัง'],
    // kind: gold | gems | chest — การ์ดรางวัลในหน้าบอสวาดไอคอนตามชนิด (ไอคอนชุดเดียวกับกล่องรับของในเกม)
    rewards: [{ kind: 'gold', name: 'เหรียญทอง', n: 500 }, { kind: 'gems', name: 'อัญมณีชมพู', n: 30 }, { kind: 'chest', name: 'กล่องสุ่มรางวัล', n: 1 }],
    // ทดสอบเส้นทางบนฉากสวน · วิ่งครบสี่ด่านแล้วเข้าสนามบอส
    previewAdventure: {
      scene: 'garden',
      item: { id: 'banana-sample' },
      stages: [
        // ด่าน 1 = ของจริง (ฉากกับเส้นทางของตัวเองใน stages.js WEEKLY_STAGES) · ด่าน 2 (jungle) ด่าน 3 (river) ด่าน 4 (valley) มีแมพตั้งต้นสั้น ๆ รอผู้ใช้จัดต่อ · เส้นทางด่าน 4 ยังเป็นของลองระบบ
        // ตำแหน่ง { step, x } = ท่อนที่เท่าไหร่ของ route + ระยะจากหัวท่อน · fall = ร่วงลงมาจากฟ้าตอนวิ่งเข้าใกล้
        // glade = ลานโล่งของมินิเกม (ที่ว่างที่ต้องเว้นดู GLADES ใน weekly-map.js) ฉากจัดต้นไม้ล้อมลานไว้ตรงจุดนี้
        {
          name: 'ทุ่งกล้วยแห่งความสุข', scene: 'banana',
          stars: [{ step: 8, x: 580, fall: true }],
          itemAt: { step: 13, x: 1180 }, glade: { step: 18, x: 620, game: 'bananaShuffle' },     // ดาวดวงที่สองได้จากมินิเกมตรงลานนี้
        },
        {
          name: 'ป่ากล้วยลึกลับ', scene: 'jungle', foe: 'blossom',          // foe = ลูกสมุนป่วนประจำด่าน (fish-train.js callFoe) ไม่ระบุ = กล้วยแย่งปลา
          stars: [{ step: 3, x: 1010, fall: true }],
          itemAt: { step: 8, x: 560 }, glade: { step: 9, x: 960, game: 'vineSwing' },
        },
        {
          name: 'เส้นทางหลบหนีริมแม่น้ำ', scene: 'river', foe: 'flyer',
          stars: [{ step: 3, x: 960, fall: true }, { step: 8, x: 1060, fall: true }],     // ดวงที่สามได้จากแพ
          itemAt: { step: 10, x: 560 }, glade: { step: 11, x: 1240, game: 'raftRun' },
        },
        {
          name: 'หุบเขากล้วยต้องคำสาป', scene: 'valley', foe: 'guard',
          stars: [{ step: 4, x: 1010, fall: true }],     // ดวงที่สองได้จากแท่นบูชา
          itemAt: { step: 11, x: 560 }, glade: { step: 12, x: 1240, game: 'starSeal' },
        },
        { name: 'อาณาจักรของราชากล้วย', scene: 'throne', boss: 'banana', patterns: [], stars: [] },     // ลานบัลลังก์ (WEEKLY_ARENAS ใน stages.js) ไม่มีมินิเกม
      ],
    },
    // เส้นทางปราบบอส: 4 ด่านวิ่ง แล้วด่านบอส (stage = ฉากของด่านนั้นใน stages.js · ยังไม่ผูกกับเกมจริง)
    route: [{ name: 'ด่าน 1', stage: 'garden' }, { name: 'ด่าน 2', stage: 'garden' }, { name: 'ด่าน 3', stage: 'garden' }, { name: 'ด่าน 4', stage: 'garden' }, { name: 'BOSS', boss: true }],
  },
];
export const WEEKLY = { ready: false };
/** ด่านที่ผ่านแล้วในเส้นทางสัปดาห์นี้ (0 = ยังไม่ผ่านเลย — ด่าน 1 คือด่านปัจจุบัน) · ยังไม่มีโหมดจริง จึงเป็น 0 เสมอ */
export const weeklyProgress = () => 0;

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const thDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${String(y + 543).slice(-2)}`; };

/** ช่วงวันที่แบบย่อ (ผู้ใช้ 28 พ.ย.): เดือนเดียวกัน = "1-7 ธ.ค. 69" · ข้ามเดือน = "28 พ.ย. - 4 ธ.ค. 69" · ข้ามปี = เต็มสองฝั่ง */
function thRange(a, b) {
  const [y1, m1, d1] = a.split('-').map(Number), [y2, m2, d2] = b.split('-').map(Number);
  if (y1 !== y2) return `${thDate(a)} - ${thDate(b)}`;
  const yy = String(y2 + 543).slice(-2);
  return m1 === m2 ? `${d1}-${d2} ${MONTHS[m2 - 1]} ${yy}` : `${d1} ${MONTHS[m1 - 1]} - ${d2} ${MONTHS[m2 - 1]} ${yy}`;
}
/** ผ่านบอสสัปดาห์นั้นแล้วหรือยัง — ยังไม่มีโหมดบอสจริง จึงยังไม่ผ่านเสมอ (ต่อกับผลการเล่นจริงตอนทำโหมดบอส) */
export const weekCleared = (w) => false;
const withRange = (w) => ({ ...w, range: thRange(w.from, w.to) });
/** สัปดาห์ที่เริ่มแล้วทั้งหมด ใหม่สุดก่อน (สัปดาห์นี้ + ที่ผ่านมา · ไม่รวมสัปดาห์ในอนาคต) */
export function weeksSoFar(now = new Date()) {
  const cur = currentWeek(now);
  return WEEKS.filter((w) => w.from <= cur.from).reverse().map(withRange);
}
/** สัปดาห์ที่ครอบวันนี้ (ยังไม่ถึงสัปดาห์แรก = สัปดาห์แรก · เลยสัปดาห์สุดท้าย = สัปดาห์สุดท้าย) */
export function currentWeek(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const w = WEEKS.find((x) => day >= x.from && day <= x.to) || (day < WEEKS[0].from ? WEEKS[0] : WEEKS[WEEKS.length - 1]);
  return withRange(w);
}
