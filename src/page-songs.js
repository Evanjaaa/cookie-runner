// src/page-songs.js
// ─────────────────────────────────────────────────────────────
// เพลงประจำหน้า / ประจำที่ (ผู้ใช้ 23 ธ.ค. 2026: "เข้าหน้านั้นแล้วขึ้นเพลงของหน้านั้นมาเลย")
//   หน้าแรก: ร้านค้า · ตู้กาช่า · แผนที่/เลือกโหมด · รางวัลเลเวล · พรติดตัว/แพ็กเกจพุงอิ่ม  (ต่อผ่าน src/music.js) · หน้าอื่นใช้เพลงหน้าแรกต่อ (PANEL_SONG)
//   ในเมือง: ปราสาท 3 ชั้น · ร้านอาหาร · ร้านดูแล · ร้านของเล่น/แลกของ · ห้องนอน · ห้องเลี้ยงแมว (ต่อใน src/town/main.js)
//   มินิเกม: จ๊ะเอ๋ · ตู้คีบ — ดังเฉพาะหน้าเล่นเกมถึงสรุปผล · หน้าเลือกตัวเป็นเพลงห้องเลี้ยงแมว (ช่อง song ในตาราง GAMES ของ src/town/play/index.js)
//
// แต่งใหม่ทั้งหมด (ไม่ติดลิขสิทธิ์) — โน้ตอยู่ที่ tools/music/songs.mjs อัดไว้ก่อนเป็นไฟล์ public/music/<ชื่อ>.m4a
// เครื่องผู้เล่นจึงแค่เปิดไฟล์ ไม่ต้องสังเคราะห์เสียงสด (ไม่กินแรงตอนวาดเมือง) · โหลดเฉพาะเพลงของหน้าที่เปิด (~1 MB) จากเว็บเกม ไม่ใช่ Supabase
//
// วนแบบไม่มีรอยต่อ: ไฟล์มีหัว-ท้ายเผื่อข้างละ PAD วินาที (ต่อรอบวงมาแล้ว) แล้ววนเฉพาะช่วงใน
// ─────────────────────────────────────────────────────────────

/**
 * ชื่อเพลง → [ชื่อไทย, ความยาวช่วงวน (วินาที — ต้องตรงกับที่ render.mjs อัด), { from, gain }]
 *   from = จุดที่วนกลับมา (ก่อนหน้านั้นเป็นท่อนเปิด ได้ยินครั้งเดียว) · gain = คูณความดังให้เท่าเพลงอื่น — ไม่ใส่ = 0 และ 1
 */
export const PAGE_SONGS = {
  castle1: ['ห้องโถงแสงเทียน', 96],
  castle2: ['เลานจ์กำมะหยี่', 101.05],
  castle3: ['ดาดฟ้าดาวพร่างพราว', 90],
  shop: ['ร้านเหมียวพุงอิ่ม', 66.21],
  gacha: ['ลูกแก้วมหาสนุก', 64],
  dress: ['ตู้เสื้อผ้าริมหน้าต่าง', 60.95],
  letter: ['จดหมายถึงน้องเหมียว', 77.84],
  map: ['ลายแทงอุ้งเท้า', 53.33],
  reward: ['กล่องของขวัญดาวทอง', 65.08],
  bless: ['พรจากดวงดาว', 77.84],
  care: ['หม้อปรุงยาแสนกล', 65.45],
  food: ['คาเฟ่ปลาทองยามบ่าย', 62.61],
  nursery: ['กล่อมเจ้าก้อนขน', 72],
  boat: ['ล่องเรือชมแสงดาว', 73.85],   // ยังไม่ได้ใช้ในเกม — ผู้ใช้ให้บนเรือไม่มีเพลง (24 ธ.ค. 2026) ฟังได้ใน music-lab
  bedroom: ['แผ่นเสียงก่อนนอน', 77.84],
  peek: ['ย่องเบาจ๊ะเอ๋', 65.08],
  claw: ['ตู้คีบพราวแสง', 60.95],
  // เพลงด่าน 1–5 ผจญภัยรายสัปดาห์ (ไฟล์จากผู้ใช้ 1 ม.ค. 2027 · ตัดช่วงวนด้วย tools/music/from-wav.mjs) — ด่านไหนใช้เพลงไหนอยู่ที่ track ใน stages.js
  adv1: ['ที่ซ่อนกลางป่า', 64.2857, { gain: 1.2 }],
  adv2: ['เถาวัลย์จอมป่วน', 64, { gain: 1.15 }],
  adv3: ['ไล่ล่าในดงไม้', 45, { gain: 1.18 }],
  adv4: ['ประตูทองคำ', 60, { gain: 1.19 }],
  adv5: ['ราชากล้วย', 51.8919, { from: 3.2432, gain: 1.19 }],
  // เพลงมินิเกมกลางด่าน 1–4 (ไฟล์จากผู้ใช้ 1 ม.ค. 2027) — มินิเกมไหนใช้เพลงไหนอยู่ที่ SONG ของฉากนั้น (*-scene.js) · เข้า = ตัดเข้าทันที จบ = จางกลับเพลงด่านต่อจากที่ค้าง (music.js)
  mini1: ['ต้นกล้วยซ่อนดาว', 32, { gain: 1.2 }],
  mini2: ['โหนเถาวัลย์', 30, { gain: 1.2 }],
  mini3: ['แพกล้วยหนีแก่ง', 26.7, { gain: 1.2 }],
  mini4: ['ปลดผนึกดาว', 26.7, { gain: 1.21 }],
};

// ══ หน้าไหนใช้เพลงไหน ══ (เปลี่ยนเพลงของหน้า = แก้ตรงนี้ที่เดียว · ฟังทุกเพลงได้ที่ music-lab.html)
/** เพลงหน้าแรกเล่นต่อไปเรื่อย ๆ ไม่เปลี่ยน (ผู้ใช้ 23 ธ.ค. 2026: โปรไฟล์ จดหมาย ข่าวสาร เพื่อนแมว กิจกรรม เช็คอิน ปราสาทออนไลน์ ไปที่อื่นกัน คลังน้อง) */
export const HOME = 'home';
/** หน้าย่อย/หน้ารายละเอียด: ใช้เพลงเดิมของหน้าที่เปิดมา (ดูชุดจากคลัง = เพลงหน้าแรก · ดูชุดจากร้าน = เพลงร้าน · อันดับจากเลือกโหมด = เพลงแผนที่) */
export const KEEP = 'keep';
/** แผงบนหน้าแรก (id ใน index.html) → เพลง · แผงที่ไม่อยู่ในตาราง (กล่องยืนยัน ตั้งค่า รางวัลเด้ง) = เพลงของหน้าที่อยู่ข้างใต้ · แผงใหม่ที่เป็น "หน้าใหญ่" เติมที่นี่ */
export const PANEL_SONG = {
  shopPanel: 'shop',
  gachaPanel: 'gacha', gListPanel: 'gacha',
  mapPanel: 'map', stagePanel: 'map', modePanel: 'map', wildPanel: 'map', stageInfoPanel: 'map', weeklyPanel: 'map', archPanel: 'map',
  lvPanel: 'reward',
  blessPanel: 'bless', talentPanel: 'bless',
  profilePanel: HOME, inboxPanel: HOME, mailReadPanel: HOME, newsPanel: HOME, friendsPanel: HOME, questPanel: HOME, dailyPanel: HOME, roomPanel: HOME, warpPanel: HOME, stashPanel: HOME,
  odPanel: KEEP, tDetailPanel: KEEP, upPanel: KEEP, loadoutPanel: KEEP, createPanel: KEEP, hbagPanel: KEEP, rankPanel: KEEP,
};
/** ร้านในเมือง (แท็บของร้าน) → เพลง · เพลงของที่อื่นในเมืองดู placeSong() ใน src/town/main.js */
export const SHOP_SONG = { food: 'food', care: 'care', home: 'shop', toy: 'shop', exchange: 'reward' };

export const PAD = 0.3;
const loopOf = (id) => { const [, len, { from = 0, gain = 1 } = {}] = PAGE_SONGS[id]; return { len, from, gain }; };
/** ตำแหน่งในเพลงหลังเล่นไป p วินาที (วนกลับมาที่ from ไม่ใช่ต้นเพลงเสมอไป) */
export const songPos = (p, len, from = 0) => (p < from + len ? p : from + ((p - from) % len));
/** กลับมาหน้าเดิมภายในเวลานี้ = เล่นต่อจากที่ค้าง · นานกว่านั้นขึ้นต้นเพลงใหม่ (ได้ยินทำนองเปิดของหน้านั้น) */
const RESUME_MS = 25000;
const IN = 0.9, OUT = 0.7;
/** แบบ "ตัดเข้า" (cut): เพลงใหม่ดังเต็มตั้งแต่โน้ตแรก (ไล่แค่ 15 มิลลิวินาที กันเสียงป๊อก) เพลงเก่าหลบเร็ว — ผู้ใช้ 23 ธ.ค. 2026 "กดเข้าหน้าไปไม่ต้องจางมาเบา ๆ ก่อน ดังเต็ม ๆ ได้เลย" */
const CUT_IN = 0.015;
export const CUT_OUT = 0.25;
/** แบบ "จาง" (how: 'soft'): ออกจากมินิเกม เพลงเกมค่อย ๆ จางเป็นเพลงของห้อง ไขว้กันโดยไม่มีช่วงเงียบ */
const SOFT = 1.6;

const buffers = new Map();   // ชื่อ → AudioBuffer (เก็บแค่ 2 เพลงล่าสุด)
const loading = new Map();   // ชื่อ → Promise
const failedAt = new Map();  // ชื่อ → เวลาที่โหลดพลาด (ลองใหม่ได้หลัง 30 วิ)
/** เพลงนี้เพิ่งโหลดไม่ได้ไหม (เน็ตหลุด/ไฟล์หาย) — ผู้เรียกถอยไปใช้เพลงเดิมก่อน */
export const songDown = (id) => performance.now() - (failedAt.get(id) ?? -1e9) < 30000;

function load(id) {
  if (buffers.has(id)) return Promise.resolve(buffers.get(id));
  if (loading.has(id)) return loading.get(id);
  const p = fetch(`${import.meta.env.BASE_URL}music/${id}.m4a`)
    .then((r) => { if (!r.ok) throw new Error('โหลดเพลง ' + r.status); return r.arrayBuffer(); })
    .then((ab) => new Promise((res, rej) => {
      // 32 kHz พอสำหรับเพลงในเกม ประหยัดหน่วยความจำ ~1/3 (เหมือนเพลงหน้าแรกใน music.js) · แบบ callback เผื่อ Safari รุ่นเก่า
      const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000);
      oc.decodeAudioData(ab, res, rej);
    }))
    .then((b) => { buffers.set(id, b); failedAt.delete(id); return b; })
    .catch((e) => { failedAt.set(id, performance.now()); throw e; })
    .finally(() => loading.delete(id));
  loading.set(id, p);
  return p;
}

/** โหลดรอไว้ก่อน (กดเข้าร้าน/ประตูแล้ว ม่านกำลังปิด) — เข้าไปถึงเพลงจะขึ้นทันที · โหลดไม่ได้ก็เงียบไว้ */
export const preloadSong = (id) => { if (PAGE_SONGS[id] && !songDown(id)) load(id).catch(() => {}); };

/**
 * เครื่องเล่นเพลงประจำหน้า (ทีละเพลง ไขว้เสียงนุ่ม ๆ ตอนเปลี่ยน)
 *   play(id, { onStart, onFail, how })  เพลงเดิมเล่นอยู่ = ไม่ทำอะไร · onStart = เพลงใหม่ดังแล้ว (ตอนนั้นค่อยหยุดเพลงเก่าของผู้เรียก)
 *     how: 'cut' = ขึ้นต้นเพลงใหม่ ดังเต็มทันที (เข้ามินิเกม) · 'soft' = จางไขว้กัน เล่นต่อจากที่ค้าง (ออกจากมินิเกม) · ไม่ใส่ = ตามปกติของเครื่องเล่นนี้
 *   pause(วินาที)                   หรี่ลงแล้วหยุด จำตำแหน่งไว้
 */
export class PagePlayer {
  constructor(ac, out, vol, { cut = false } = {}) { this.ac = ac; this.out = out; this.vol = vol; this.cut = cut; this.want = null; this.now = null; this.at = new Map(); }

  /** ชื่อเพลงที่กำลังดังอยู่ (null = เงียบ) */
  get playing() { return this.now?.id ?? null; }

  play(id, { onStart, onFail, how } = {}) {
    this.want = id;
    if (this.now?.id === id) { onStart?.(); return; }
    load(id).then((buf) => {
      if (this.want !== id || this.now?.id === id) return;   // ระหว่างรอโหลดเปลี่ยนใจไปหน้าอื่นแล้ว
      this.#start(id, buf, how);
      onStart?.();
    }).catch(() => { if (this.want === id) { this.want = null; onFail?.(); } });
  }

  #start(id, buf, how) {
    const { ac } = this, t = ac.currentTime + 0.02, { len, from, gain } = loopOf(id), vol = this.vol * gain, old = this.at.get(id), prev = this.now?.id, g = ac.createGain(), src = ac.createBufferSource();
    const cut = this.cut || how === 'cut', soft = how === 'soft';
    this.#end(soft ? SOFT : cut ? CUT_OUT : OUT, soft);
    const pos = how !== 'cut' && old && (soft || performance.now() - old.when < RESUME_MS) ? old.pos : 0;
    src.buffer = buf; src.loop = true; src.loopStart = PAD + from; src.loopEnd = PAD + from + len;
    // ขึ้นต้นเพลง = เข้าเร็วให้ได้ยินโน้ตแรก · เล่นต่อกลางเพลง = ค่อย ๆ ดังขึ้น
    const up = soft ? SOFT : cut ? CUT_IN : pos ? IN : 0.12;
    g.gain.setValueAtTime(0.0008, t);
    if (soft) g.gain.linearRampToValueAtTime(vol, t + up); else g.gain.exponentialRampToValueAtTime(vol, t + up);
    src.connect(g); g.connect(this.out);
    src.start(t, PAD + pos);
    this.now = { id, src, g, t, pos, len, from };
    // เก็บเพลงไว้แค่ตัวที่เล่นอยู่กับตัวก่อนหน้า
    for (const [k, b] of [[prev, buffers.get(prev)], [id, buf]]) if (b) { buffers.delete(k); buffers.set(k, b); }
    for (const k of [...buffers.keys()].slice(0, -2)) buffers.delete(k);
  }

  #end(sec, soft = false) {
    const n = this.now;
    if (!n) return;
    const { ac } = this, t = ac.currentTime;
    this.at.set(n.id, { pos: songPos(n.pos + Math.max(0, t - n.t), n.len, n.from), when: performance.now() });
    n.g.gain.cancelScheduledValues(t);
    n.g.gain.setValueAtTime(Math.max(0.0008, n.g.gain.value), t);
    if (soft) n.g.gain.linearRampToValueAtTime(0.0008, t + sec); else n.g.gain.exponentialRampToValueAtTime(0.0008, t + sec);
    n.src.stop(t + sec + 0.03);
    n.src.onended = () => n.g.disconnect();
    this.now = null;
  }

  /** เพลงนี้มีที่ค้างไว้ให้เล่นต่อไหม */
  has(id) { return this.at.has(id); }
  /** ครั้งหน้าที่เล่นเพลงนี้ ให้ขึ้นต้นเพลงใหม่ */
  rewind(id) { this.at.delete(id); }

  pause(sec = OUT) { this.want = null; this.#end(sec); }
  /** หยุดแบบจางยาว (ออกจากมินิเกมกลับห้องที่ปิดแผ่นเสียงไว้) */
  fade() { this.want = null; this.#end(SOFT, true); }
}
