// src/lab/fit-lab.js — หน้า "👗 จัดชุดบนท่าวิ่ง" (fit-lab.html) แยกออกมาจาก run-lab (ผู้ใช้ 13 ธ.ค. 2026: "แยกหน้าลิงค์ จัดชุดเอง + จัด UI ให้ใช้งานง่ายขึ้น")
// ─────────────────────────────────────────────────────────────
// หน้าหลังบ้านตอนพัฒนา (ไม่อยู่ในเกม) · จัดชุดขนมหวานบนภาพวิ่ง/กระโดดของโมจิ แล้วบันทึกลงไฟล์เกมผ่าน dev server
//   จุดยึด = MOJI_RUN_FIT.sweet → src/render/moji-run-fit.js (tools/moji-fit-save.mjs)
//   การแก้เฉพาะชั้นด้วยแลสโซ่ = MOJI_RUN_EDIT.sweet → src/render/moji-run-edit.js (tools/moji-edit-save.mjs)
// หน้าตาแบบโปรแกรมแต่งภาพ: แถบบน (ย้อน/ทำซ้ำ/ก่อนแก้/บันทึก) · เครื่องมือซ้าย · จอกลาง + แถวเฟรม · ขวา = แผงปรับของชั้นที่เลือก + เลเยอร์
//   เลือกชั้นที่เดียว (แผงเลเยอร์ หรือแตะจุดสีบนจอ) ใช้ได้กับทุกเครื่องมือ
// ห้ามมีสูตรวางชิ้นของตัวเอง: จอใหญ่ / แถวเฟรม / กล่องตอนวิ่งจริง วาดด้วย drawMojiRun / drawMojiJump ตัวเดียวกับเกม
import { drawMojiRun, drawMojiJump, drawMojiDJump, drawMojiSideFit, drawMojiPoseFit, MOJI_POSE_FIT, mojiRunFrame, MOJI_RUN_OUTFIT, MOJI_RUN_FIT, S2_PHYS, mojiRunPiece, mojiRunLayers, mojiRunFromBody, MOJI_RUN_EDIT, mojiRunEditSpace, mojiRunEditShared, s2ImgCount, s2Preload } from '../render/cat2.js';
import { warpFn, warpPoint, LAYER_EDIT } from '../render/layer-edit.js';
import { RUN4, run4At } from '../render/cat2-run.js';

MOJI_RUN_OUTFIT.on = true;   // ชุดบนท่าวิ่งใหม่ (เกมจริงเปิดแล้ว 15 ธ.ค. — หน้านี้เปิดเสมอ)
MOJI_RUN_OUTFIT.baked = false;   // หน้านี้แก้ค่าสด ๆ → วาดแบบคิดรอยแก้ทุกเฟรม (ไม่ใช้ภาพที่แปลงไว้)
const S2_TOTAL = s2Preload();   // เริ่มโหลดภาพชุดทันที (ยังไม่ครบ = มีป้ายบอกบนจอ กันเข้าใจว่าชุดหาย)
const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');

// ── สถานะหน้า (เก็บในเครื่อง) — ครั้งแรกรับค่าที่เคยตั้งในโหมดจัดชุดของ run-lab ──
const st = {
  fitFrame: 'r1', fitPiece: 'skirt', layer: 'skirt', fitScope: 'same', fitHand: true, live: true,
  tool: 'move',                                   // move ✥ · lasso ➰ · brush 🖌 · eraser 🧽 · pan ✋
  fitFine: false, fitLock: false, fitCenter: false, fitLinkSkirt: false,
  fitLyScope: 'same', fitHide: [], fitZ: null,
  lsScope: 'one', lsColor: '#ff7eb6', lsSize: 16, lsAlpha: 100, lsTop: true, lsSolo: false,
  stripMini: false,                               // แถวเฟรมล่างจอ: ย่อเหลือแถบชื่อเฟรม (F / ปุ่ม 🎞)
  propFold: false,                                // พับแผงปรับชั้น (ให้แผงเลเยอร์ได้ที่มากขึ้น)
  layH: 0,                                        // ความสูงแผงเลเยอร์ที่ลากตั้งเอง (0 = ค่าตั้งต้น)
  lsMode: 'xf', lsLock: true, lsMid: false,                     // ➰ แปลงแบบ: xf ปกติ · persp มุมมอง · mesh ตาข่าย · 🔒 ล็อกสัดส่วน
  lsMeshX: 3, lsMeshY: 3, lsSmooth: 70, lsMulti: false,   // ▦ ตาข่าย: ช่องแกน X/Y · ความนุ่มนวล % · เลือกหลายจุด
  lyMulti: false,                                 // แผงเลเยอร์: แตะ = เพิ่ม/เอาออกจากที่เลือก (iPad ไม่มี Shift/Ctrl)
};
const ST_KEY = 'fitlab.v1';
try {
  const own = JSON.parse(localStorage.getItem(ST_KEY) || 'null');
  if (own) Object.assign(st, own);
  else {
    const o = JSON.parse(localStorage.getItem('runlab.v1') || '{}');
    for (const k of Object.keys(st)) if (k in o) st[k] = o[k];
    if (o.lsLayer) st.layer = o.lsLayer;
  }
} catch {}
const isLs = () => st.tool === 'lasso' || st.tool === 'brush' || st.tool === 'eraser';   // เครื่องมือแก้ภาพเฉพาะชั้น
const save = () => { try { localStorage.setItem(ST_KEY, JSON.stringify(st)); } catch {} };

// ══ โหมด "👗 จัดชุดเอง" — ผู้ใช้จัดชุดขนมหวานบนภาพวิ่ง/กระโดดของโมจิเอง (ผู้ใช้ 10 ธ.ค. 2026 "จัดชุดท่าวิ่งด้วยตัวเอง") ══
// ค่า = MOJI_RUN_FIT.sweet ก้อนเดียวกับที่ตัววาดของเกมอ่าน (แก้ = เห็นทุกโหมดของหน้านี้ทันที) · 💾 = เขียน src/render/moji-run-fit.js ผ่าน dev server
// ห้ามมีสูตรวางชิ้นของตัวเอง: จอใหญ่ / แถวเฟรม / กล่องตอนวิ่งจริง วาดด้วย drawMojiRun / drawMojiJump ตัวเดียวกับเกม (a.still = ภาพนิ่งตามไฟล์ · a.probe = จุดจับ)
const FIT_FRAMES = [
  { id: 'r1', name: 'วิ่ง 1', sub: 'ก้าวยาว' }, { id: 'r2', name: 'วิ่ง 2', sub: 'เท้าลง' },
  { id: 'r3', name: 'วิ่ง 3', sub: 'ก้าวยาว สลับขา' }, { id: 'r4', name: 'วิ่ง 4', sub: 'เท้าลง' },
  { id: 'j1', name: 'กระโดด 1', sub: 'ย่อตัว' }, { id: 'j2', name: 'กระโดด 2', sub: 'ถีบพุ่ง' }, { id: 'j3', name: 'กระโดด 3', sub: 'ลอยยืดตัว' },
  // กระโดดชั้นสอง (ตีลังกา · ผู้ใช้ 15 ธ.ค. "ใช้แบบหันหลัง") — d1 ภาพเดียวหมุนทั้งรอบ ใส่ชิ้นด้านหลังของชุด · d2 คลายตัวท้ายรอบ
  { id: 'd1', name: 'ตีลังกา 1', sub: 'ม้วนตัว หันหลัง' }, { id: 'd2', name: 'ตีลังกา 2', sub: 'คลายตัว' },
  // ยืนนิ่งหันข้างในเมือง (ผู้ใช้ 19 ธ.ค. · ไฟล์มุมเฉียง V.3 ตัวเดียวกับ drawMojiSide) — ภาพคนละแบบกับวิ่ง/กระโดด → แก้ทีละเฟรมเสมอ
  { id: 's1', name: 'ยืนหันข้าง', sub: 'ยืนนิ่งในเมือง' },
  // ท่าทาง (ผู้ใช้ 20 ธ.ค. "เอาท่าทางอยู่ในหน้า fit lab") — p1–p7 = MOJI_POSE_FIT ใน cat2.js (ตัวแมวจากตัววาดของเกม ค้างนิ่ง) · หมอบใช้ภาพเดียวกับนอนขด
  ...Object.entries(MOJI_POSE_FIT).map(([n, P]) => ({ id: 'p' + n, name: P.name, sub: P.sub || 'ท่าทาง' })),
];
const FIT_POSE = FIT_FRAMES.filter((F) => F.id[0] === 'p').map((F) => F.id);
/** เฟรมที่ขอบเขต "ทุกเฟรม" ใช้: ภาพตั้งตรง (วิ่ง + กระโดด) · ตีลังกาเอียงคนละมุม/คนละชิ้น → แก้ทีละเฟรมเสมอ */
const FIT_UP = FIT_FRAMES.filter((F) => F.id[0] === 'r' || F.id[0] === 'j');
const fitOwn = (f) => f[0] === 'd' || f[0] === 's' || f[0] === 'p';   // เฟรมที่แก้ทีละเฟรมเสมอ (ตีลังกา · ยืนหันข้าง · ท่าทาง)
const FIT_BACK = new Set(['d1']);   // เฟรมหันหลัง = ใช้ชั้นด้านหลัง (bk…)
// ชั้นด้านหน้า ↔ ชั้นด้านหลังของชิ้นเดียวกัน (สลับเฟรมแล้วชั้นที่เลือกตามไป)
const LY_BK = { skirt: 'bkSkirt', skirtLining: 'bkLining', bodice: 'bkBodice', bodiceFront: 'bkBodice', neck: 'bkCollar', bow: 'bkBow' };
const LY_FRONT = { bkSkirt: 'skirt', bkLining: 'skirtLining', bkBodice: 'bodice', bkCollar: 'neck', bkBow: 'bow' };
const lyForFrame = (id, f) => (FIT_BACK.has(f) ? LY_BK[id] : LY_FRONT[id]) || id;
const FIT_PIECES = [
  { id: 'hat', name: 'หมวกคัพเค้ก', kind: 'rig', col: '#FF4F8B' },
  { id: 'ear', name: 'โบว์หู', kind: 'rig', col: '#FF9F1C' },
  { id: 'body', name: 'เสื้อ', kind: 'body', col: '#A55CFF' },
  { id: 'bow', name: 'โบว์อก', kind: 'rig', col: '#E0459B' },
  { id: 'collar', name: 'ขนปุยคอเสื้อ', kind: 'rig', col: '#7986CB' },
  { id: 'skirt', name: 'กระโปรง', kind: 'skirt', col: '#2F9BF0' },
  { id: 'armF', name: 'แขนเสื้อ แขนหน้า', kind: 'arm', col: '#1FC7B6' },
  { id: 'armB', name: 'แขนเสื้อ แขนถือคทา', kind: 'arm', col: '#0E8F7E' },
  { id: 'wand', name: 'คทา', kind: 'wand', col: '#E8A800' },
  { id: 'tail', name: 'สร้อยหาง', kind: 'xyrs', col: '#E0603F' },
  { id: 'footN', name: 'ปลอกเท้า ขาใกล้', kind: 'xyrs', col: '#5B3FA0' },
  { id: 'footF', name: 'ปลอกเท้า ขาไกล', kind: 'xyrs', col: '#9C8AD0' },
];
// แถบปรับของแต่ละชนิดชิ้น (ตำแหน่ง = ลากบนจอ/ปุ่มลูกศร) · แขนเสื้อ: ยาว = ไหล่→ตามแขน · หนา = ขวางแขน · หมุนรอบไหล่
// ขนาด = ทั้งชิ้น · กว้าง = แนวนอนของภาพชิ้น · บิดเฉียง = เฉือนข้าง (ขอบบนเลื่อนสวนขอบล่าง) · มุม = องศา
const FIT_ROWS = {
  rig: [['s', 'ขนาด'], ['sx', 'กว้าง'], ['r', 'หมุน'], ['k', 'บิดเฉียง']],
  body: [['s', 'ขนาด'], ['sx', 'กว้าง'], ['r', 'เอียง'], ['k', 'บิดเฉียง']],
  skirt: [['s', 'ขนาด'], ['sx', 'บาน'], ['r', 'เอียง'], ['k', 'บิดเฉียง']],
  xyrs: [['s', 'ขนาด'], ['sx', 'กว้าง'], ['r', 'หมุน'], ['k', 'บิดเฉียง']],
  wand: [['s', 'ขนาด'], ['sx', 'กว้าง'], ['r', 'มุม'], ['k', 'บิดเฉียง']],
  arm: [['size', 'ขนาด'], ['len', 'ยาว'], ['w', 'หนา'], ['r', 'หมุน']],
};
const FIT_ANG = new Set(['r', 'k']);   // ช่องที่เป็นมุม (บวก/ลบองศา) · ที่เหลือ = เปอร์เซ็นต์
const fitPc = (id) => FIT_PIECES.find((p) => p.id === id) || FIT_PIECES[0];
const fitFr = (id) => FIT_FRAMES.find((f) => f.id === id) || FIT_FRAMES[0];
const clone = (o) => JSON.parse(JSON.stringify(o));
const FIT = () => MOJI_RUN_FIT.sweet;
/** ชื่อชิ้นในเฟรมที่เปิดอยู่ (เฟรมหันหลัง: โบว์ = โบว์หลังเอว · คอเสื้อ = ปกหลัง) */
const pcName = (id) => (FIT_BACK.has(st.fitFrame) && { bow: 'โบว์หลังเอว', collar: 'ปกคอเสื้อด้านหลัง' }[id]) || fitPc(id).name;
/** ข้อมูลรุ่นเก่า (งานร่างในเครื่อง) ยังไม่มีชิ้นที่แยกจากเสื้อ (โบว์อก · ขนปุยคอเสื้อ) → เติมให้อยู่ตรงที่เดิมบนเสื้อพอดี */
const FIT_SPLIT = ['bow', 'collar'];
// เฟรมที่เพิ่มทีหลังแต่ยังไม่มีในไฟล์เกม → ตั้งต้นจากเฟรมอื่น (ผู้ใช้จัดเอง · กด 💾 แล้วจึงลงไฟล์) · p8 ยืนเฉย ๆ (20 ธ.ค.) ← โบกมือ (ยืนหน้าตรงเหมือนกัน)
const FIT_FROM = { p8: 'p1', p9: 'p8', p10: 'p8' }, FIT_GIVE = ['p9', 'p10'];   // p9 กอดหัวใจ · p10 ส่งหัวใจ (22 ธ.ค.) ← ยืนเฉย ๆ
function fitMigrate(d) {
  if (!d || typeof d !== 'object') return d;
  for (const f of ['d1', 'd2', 's1', ...FIT_POSE]) if (!d[f] && MOJI_RUN_FIT.sweet[f]) d[f] = clone(MOJI_RUN_FIT.sweet[f]);   // ก่อนมีเฟรมตีลังกา (15 ธ.ค.) / ยืนหันข้าง (19 ธ.ค.) / ท่าทาง (20 ธ.ค.)
  for (const [f, src] of Object.entries(FIT_FROM)) if (!d[f] && d[src]) d[f] = clone(d[src]);
  for (const F of FIT_FRAMES) for (const pc of FIT_SPLIT) if (d[F.id]?.body && !d[F.id][pc]) d[F.id][pc] = mojiRunFromBody(d[F.id], pc);
  return d;
}
fitMigrate(MOJI_RUN_FIT.sweet);
let FIT_SAVED = clone(FIT());   // ค่าในไฟล์เกม (บันทึกล่าสุด) — ไว้คืนค่า / ดูก่อนแก้ / นับที่แก้
const fitOk = (d) => !!fitMigrate(d) && FIT_FRAMES.every((F) => d[F.id] && FIT_PIECES.every((p) => {
  const o = d[F.id][p.id];
  return o && (p.kind === 'arm' ? Array.isArray(o.p) && o.p.length === 3 : Number.isFinite(o.x) && Number.isFinite(o.y));
}));
/** ค่าช่อง key ของชิ้น o — แขนเสื้อคิดจากจุดยึด 3 จุด [ไหล่, ตามแขน, ขวางแขน] */
function fitGet(o, kind, key) {
  if (kind !== 'arm') {
    if (key === 'k') return Math.atan(o.k ?? 0);          // บิดเฉียงเป็นมุม (เรเดียน)
    if (key === 'sx') return Math.abs(o.sx ?? 1);         // กว้างเทียบขนาด (กลับด้านแล้วยังเป็นบวก)
    return o[key] ?? (key === 'r' ? 0 : 1);
  }
  const [a, b, c] = o.p, len = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.hypot(c[0] - a[0], c[1] - a[1]);
  return key === 'len' ? len : key === 'w' ? w : key === 'size' ? Math.sqrt(len * w) : Math.atan2(b[1] - a[1], b[0] - a[0]);
}
function fitMul(o, kind, key, m) {
  if (kind !== 'arm') { o[key] = (o[key] ?? 1) * m; return; }
  const [a, b, c] = o.p;
  if (key !== 'w') { b[0] = a[0] + (b[0] - a[0]) * m; b[1] = a[1] + (b[1] - a[1]) * m; }
  if (key !== 'len') { c[0] = a[0] + (c[0] - a[0]) * m; c[1] = a[1] + (c[1] - a[1]) * m; }
}
/** หมุน d เรเดียน (key 'r') หรือเลื่อน (key 'xy', d = [dx, dy]) — แขนเสื้อหมุนรอบไหล่ */
function fitAdd(o, kind, key, d) {
  if (key === 'xy') {
    if (kind === 'arm') for (const q of o.p) { q[0] += d[0]; q[1] += d[1]; }
    else { o.x += d[0]; o.y += d[1]; }
    return;
  }
  if (kind !== 'arm') {
    if (key === 'k') o.k = Math.tan(Math.max(-1.2, Math.min(1.2, Math.atan(o.k ?? 0) + d)));
    else o.r = (o.r || 0) + d;
    return;
  }
  if (key === 'k') return;
  const [a, b, c] = o.p, cs = Math.cos(d), sn = Math.sin(d);
  for (const q of [b, c]) { const x = q[0] - a[0], y = q[1] - a[1]; q[0] = a[0] + x * cs - y * sn; q[1] = a[1] + x * sn + y * cs; }
}
const fitXY = (o, kind) => (kind === 'arm' ? o.p[0] : [o.x, o.y]);
/** สองค่าชิ้นเท่ากันไหม (เผื่อเศษทศนิยมจากการลากไปมา) */
const fitSameVal = (a, b) => JSON.stringify(a, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)) === JSON.stringify(b, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
/**
 * "เฟรมที่ภาพเหมือนกัน": หัววิ่งทั้ง 4 จังหวะเป็นหัวภาพเดียวกัน · ตัว/แขน/หาง/คทา: วิ่ง 1 = 3 · 2 = 4
 * ขา: วิ่ง 1 ↔ 3 สลับขากัน (ขาใกล้ของ 1 อยู่ที่เดียวกับขาไกลของ 3) · 2 = 4 · กระโดดแต่ละเฟรมเป็นภาพของตัวเอง
 */
function fitSame(f, pc) {
  if (f[0] !== 'r') return [[f, pc]];
  if (pc === 'hat' || pc === 'ear') return ['r1', 'r2', 'r3', 'r4'].map((g) => [g, pc]);
  if (pc === 'footN' || pc === 'footF') {
    if (f === 'r1' || f === 'r3') return [[f, pc], [f === 'r1' ? 'r3' : 'r1', pc === 'footN' ? 'footF' : 'footN']];
    return [[f, pc], [f === 'r2' ? 'r4' : 'r2', pc]];
  }
  return [[f, pc], [{ r1: 'r3', r3: 'r1', r2: 'r4', r4: 'r2' }[f], pc]];
}
function fitTargets() {
  const f = st.fitFrame, pc = st.fitPiece;
  if (st.fitScope === 'one' || fitOwn(f)) return [[f, pc]];
  if (st.fitScope === 'all') return FIT_UP.map((F) => [F.id, pc]);
  return fitSame(f, pc);
}
/** แก้ชิ้นที่เลือกในทุกเฟรมของขอบเขต (เลื่อน/หมุน/ย่อเท่ากันทุกเฟรม) */
function fitApply(fn) {
  const kind = fitPc(st.fitPiece).kind, w0 = fitWaists();
  for (const [f, pc] of fitTargets()) fn(FIT()[f][pc], kind);
  fitKeepSkirt(w0);
  fitTouched();
}
// ── กระโปรงไม่ตามเสื้อ (ผู้ใช้ 10 ธ.ค. "เลื่อนเสื้อแล้วมันติดกับกระโปรงไปด้วย") ──
// ในไฟล์ กระโปรงเก็บเป็น "เลื่อนจากเอวเสื้อ" (cat2.js mrPiece) → แก้เสื้อแล้วเอวขยับ = ชดเชยค่ากระโปรงให้อยู่ที่เดิมบนจอ
// ปุ่ม 🔗 กระโปรงตามเสื้อ (แผงจัดวาง ตอนเลือกเสื้อ) = แบบเดิม ลากไปด้วยกัน
// โบว์อกแยกจากเสื้อแล้ว (ค่าในไฟล์ = ตำแหน่งจริง) → แก้เสื้อแล้วโบว์อยู่ที่เดิมเอง · เปิด 🔗 = ใช้การเปลี่ยนของเสื้อกับโบว์ด้วย
const fitWaists = (d = FIT()) => (st.fitPiece === 'body'
  ? Object.fromEntries(FIT_FRAMES.map((F) => [F.id, { w: mojiRunPiece(F.id, 'skirt', d).base, m: new DOMMatrix(mojiRunPiece(F.id, 'body', d).M) }]))
  : null);
function fitKeepSkirt(w0) {
  if (!w0) return;
  for (const F of FIT_FRAMES) {
    const R = FIT()[F.id];
    if (!st.fitLinkSkirt) {
      const w1 = mojiRunPiece(F.id, 'skirt').base;
      R.skirt.x += w0[F.id].w[0] - w1[0]; R.skirt.y += w0[F.id].w[1] - w1[1];
    } else {
      // ตามเสื้อ: โบว์อก + ขนปุยได้การเปลี่ยนเดียวกับเสื้อ (เลื่อน/หมุน/ย่อรอบตัวเสื้อ)
      const D = new DOMMatrix(mojiRunPiece(F.id, 'body').M).multiply(w0[F.id].m.inverse());
      if (D.isIdentity) continue;
      for (const pc of FIT_SPLIT) { const P = mojiRunPiece(F.id, pc); R[pc] = fitFromM(D.multiply(new DOMMatrix(P.M)), P, 'rig', R[pc]); }
    }
  }
}
/** ปุ่ม − / + ข้างแถบ: ปกติ 2% · 1° — โหมด 🐢 ละเอียด 0.5% · 0.25° */
function fitStep(key, dir) {
  const fine = st.fitFine;
  if (FIT_ANG.has(key)) fitApply((o, kind) => fitAdd(o, kind, key, (dir * (fine ? 0.25 : 1) * Math.PI) / 180));
  else { const m = fine ? 1.005 : 1.02; fitApply((o, kind) => fitMul(o, kind, key, dir > 0 ? m : 1 / m)); }
}
// ── กรอบจับ (มุม/ขอบ/หมุน/กลับด้าน): ทำกับ "ตัวแปลงของชิ้น" แล้วแปลงกลับเป็นค่าในไฟล์ ──
// ตัวแปลงของชิ้นมาจาก mojiRunPiece (cat2.js · ตัวเดียวกับที่เกมวาด) · สูตรกลับ = แยก หมุน · กว้าง/สูง · บิดเฉียง ของ mrRigid
/** ตัวแปลงใหม่ M (DOMMatrix: พิกัดชิ้น → ส่วนที่ติด) → ค่าชิ้น (เริ่มจาก o0) */
function fitFromM(M, P, kind, o0) {
  const o = clone(o0);
  if (kind === 'arm') { o.p = P.aff.map(([x, y]) => { const q = M.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; }); return o; }
  const at = M.transformPoint(new DOMPoint(P.anchor[0], P.anchor[1]));
  o.x = at.x - P.base[0]; o.y = at.y - P.base[1];
  let { a, b } = M;
  const { c, d } = M, flip = a * d - b * c < 0;
  if (flip) { a = -a; b = -b; }   // กลับด้าน = กว้างติดลบ (แยกส่วนที่เหลือแบบปกติ)
  const sX = Math.hypot(a, b) || 1e-6, r = Math.atan2(b, a), cs = Math.cos(r), sn = Math.sin(r);
  const sY = -sn * c + cs * d, k2 = (cs * c + sn * d) / sX;
  const rr = r - P.rOff, r0 = o0.r ?? 0;
  o.r = r0 + Math.atan2(Math.sin(rr - r0), Math.cos(rr - r0));
  o.s = Math.max(0.06, Math.min(4.9, sY / P.sMul));
  o.sx = (flip ? -1 : 1) * Math.max(0.06, Math.min(4.9, sX / (sY || 1e-6)));
  o.k = Math.max(-4.9, Math.min(4.9, flip ? -k2 : k2));
  return o;
}
/** ทุกเฟรมในขอบเขตตอนเริ่มแก้: ค่าเดิม + ตัวแปลงเดิมของชิ้น */
const fitSnap = () => fitTargets().map(([f, pc]) => ({ f, pc, o: clone(FIT()[f][pc]), P: mojiRunPiece(f, pc) }));
/** fn(ตัวแปลงตอนเริ่ม, P) → ตัวแปลงใหม่ ของทุกเฟรมในขอบเขต (คิดจากตอนเริ่มเสมอ ไม่สะสมเศษ) */
function fitApplyM(snap, fn) {
  const kind = fitPc(st.fitPiece).kind, w0 = fitWaists();
  for (const T of snap) FIT()[T.f][T.pc] = fitFromM(fn(new DOMMatrix(T.P.M), T.P), T.P, kind, T.o);
  fitKeepSkirt(w0);
  fitTouched();
}
const fitBoxCtr = (box) => [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
/** กลับซ้ายขวารอบกลางกรอบ (กดอีกครั้ง = คืน) */
function fitFlip() {
  fitApplyM(fitSnap(), (M, P) => { const [cx, cy] = fitBoxCtr(P.box); return M.multiply(new DOMMatrix().translate(cx, cy).scale(-1, 1).translate(-cx, -cy)); });
  fitMsg('กลับด้าน' + pcName(st.fitPiece) + 'แล้ว (กดอีกครั้ง = กลับคืน)');
}
/**
 * ลากจุดบนกรอบ (D = สถานะตอนกด · px,py = ตำแหน่งนิ้วบนผ้าใบหลังคูณโหมดละเอียด)
 * มุม = ย่อขยายเข้าหามุมนั้น มุมตรงข้ามอยู่กับที่ · ขอบ = ยืดด้านเดียว ขอบตรงข้ามอยู่กับที่ · ⊙/Alt = รอบกลางชิ้น · 🔒/Shift = กว้างสูงเท่ากัน
 * หมุน = รอบกลางกรอบ (Shift = ทีละ 15°)
 */
function fitBoxOp(D, px, py, shift, alt) {
  const b = D.b;
  if (D.op === 'rot') {
    const [cx, cy] = b.ctr;
    let da = Math.atan2(py - cy, px - cx) - Math.atan2(D.start[1] - cy, D.start[0] - cx);
    da = Math.atan2(Math.sin(da), Math.cos(da));
    if (shift) da = Math.round(da / (Math.PI / 12)) * (Math.PI / 12);
    if (b.m.a * b.m.d - b.m.b * b.m.c < 0) da = -da;
    const deg = (da * 180) / Math.PI;
    fitApplyM(D.snap, (M, P) => { const [bx, by] = fitBoxCtr(P.box), q = M.transformPoint(new DOMPoint(bx, by)); return new DOMMatrix().translate(q.x, q.y).rotate(deg).translate(-q.x, -q.y).multiply(M); });
    D.info = `หมุน ${deg >= 0 ? '+' : '−'}${Math.abs(deg).toFixed(1)}°`;
    return;
  }
  const [x0, y0, x1, y1] = b.box, q = b.S.inverse().transformPoint(new DOMPoint(px, py));
  const C = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Mid = [[(x0 + x1) / 2, y0], [x1, (y0 + y1) / 2], [(x0 + x1) / 2, y1], [x0, (y0 + y1) / 2]];
  const ctr = fitBoxCtr(b.box), center = alt || st.fitCenter, lock = shift || st.fitLock;
  let Dp, O, ax = true, ay = true;
  if (D.op === 'corner') { Dp = C[D.i]; O = center ? ctr : C[(D.i + 2) % 4]; }
  else { Dp = Mid[D.j]; O = center ? ctr : Mid[(D.j + 2) % 4]; ax = D.j % 2 === 1; ay = !ax; }
  const lim = (v) => Math.max(0.08, Math.min(12, v));
  let fx = ax ? lim((q.x - O[0]) / (Dp[0] - O[0])) : 1, fy = ay ? lim((q.y - O[1]) / (Dp[1] - O[1])) : 1;
  if (lock) {
    if (D.op === 'corner') { const vx = Dp[0] - O[0], vy = Dp[1] - O[1]; fx = fy = lim(((q.x - O[0]) * vx + (q.y - O[1]) * vy) / (vx * vx + vy * vy)); }
    else fx = fy = ax ? fx : fy;   // ขอบ + ล็อก = ขยายทั้งชิ้นตามขอบนั้น
  }
  const E = new DOMMatrix().translate(O[0], O[1]).scale(fx, fy).translate(-O[0], -O[1]);
  fitApplyM(D.snap, (M) => M.multiply(E));
  D.info = fx === fy ? `ขนาด ${Math.round(fx * 100)}%` : `กว้าง ${Math.round(fx * 100)}% · สูง ${Math.round(fy * 100)}%`;
}
// ── ย้อน (ลาก/เลื่อนแถบต่อเนื่อง = ครั้งเดียว) ──
const fitHist = [], fitRedoHist = [];
let fitCpAt = -1e9;
const fitNow = () => JSON.stringify({ f: FIT(), e: MOJI_RUN_EDIT.sweet });   // จุดยึด + การแก้ด้วยแลสโซ่ ย้อนด้วยปุ่มเดียวกัน
function fitCheckpoint(force) {
  const now = performance.now(), cont = !force && now - fitCpAt < 700;
  fitCpAt = now;
  if (cont) return;
  fitHist.push(fitNow());
  if (fitHist.length > 80) fitHist.shift();
  fitRedoHist.length = 0;   // แก้ใหม่ = ทำซ้ำไม่ได้แล้ว
  histUI();
}
/** ปุ่ม ↶ ↷ จางเมื่อไม่มีอะไรให้ย้อน/ทำซ้ำ */
function histUI() { $('undoBtn').disabled = !fitHist.length; $('redoBtn').disabled = !fitRedoHist.length; }
function fitRedo() {
  const s = fitRedoHist.pop();
  if (!s) { fitMsg('ไม่มีอะไรให้ทำซ้ำ'); return; }
  fitHist.push(fitNow());
  fitRestore(s);
  fitCpAt = -1e9;
  fitTouched();
  histUI();
}
/** คืนสถานะจากประวัติ (ส่วนที่เลือกของแลสโซ่ชี้ขั้นการแก้ชุดเก่า → ยกเลิกการเลือก) */
function fitRestore(s) {
  const o = JSON.parse(s);
  MOJI_RUN_FIT.sweet = o.f;
  MOJI_RUN_EDIT.sweet = o.e || {};
  lsSel = null; lsDrag = null;
}
function fitUndo() {
  const s = fitHist.pop();
  if (!s) { fitMsg('ไม่มีอะไรให้ย้อนแล้ว'); return; }
  fitRedoHist.push(fitNow());
  fitRestore(s);
  fitCpAt = -1e9;
  fitTouched();
  histUI();
}
// ── งานร่างในเครื่อง (ยังไม่บันทึกลงเกม) ──
const FIT_DRAFT = 'runlab.fit.v1', FIT_BAK = 'runlab.fit.bak';
const djb = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h >>> 0; };
let fitDraftT = 0, stripDirty = true;
function fitTouched() {
  stripDirty = true;
  fitSync();
  clearTimeout(fitDraftT);
  fitDraftT = setTimeout(() => {
    try { localStorage.setItem(FIT_DRAFT, JSON.stringify({ base: djb(JSON.stringify(FIT_SAVED)), data: FIT() })); } catch {}
    try { if (lsDirtyCount()) localStorage.setItem(LS_DRAFT, JSON.stringify({ base: djb(JSON.stringify(EDIT_SAVED)), data: EDIT() })); else localStorage.removeItem(LS_DRAFT); } catch {}
  }, 300);
}
function fitDraftLoad() {
  try {
    const d = JSON.parse(localStorage.getItem(FIT_DRAFT) || 'null');
    if (!d || !fitOk(d.data) || fitDirtyCount(d.data) === 0) return;
    // งานร่างก่อนแยกชิ้นจากเสื้อ: ไฟล์ต่างแค่เพิ่ม collar / bow → ยังนับเป็นงานต่อเนื่อง (fitOk เติมชิ้นให้ตรงที่เดิมแล้ว)
    // (+ ก่อนมีเฟรมตีลังกา d1/d2 — ไฟล์ต่างแค่เพิ่มสองเฟรมนี้)
    // (+ ก่อนมีเฟรมท่าทาง p1–p7 · 20 ธ.ค. — งานร่างที่ทำก่อนหน้านี้ยังกู้ได้)
    // (+ ก่อนมีเฟรมยืนเฉย ๆ p8 · 20 ธ.ค. — ไฟล์ต่างแค่เพิ่ม p8)
    const strip = (keys, flip, side, pose, late, give) => { const x = clone(FIT_SAVED); if (flip) { delete x.d1; delete x.d2; } if (side) delete x.s1; if (pose) for (const f of FIT_POSE) delete x[f]; if (late) for (const f in FIT_FROM) delete x[f]; if (give) for (const f of FIT_GIVE) delete x[f]; for (const F of FIT_FRAMES) for (const k of keys) delete x[F.id]?.[k]; return djb(JSON.stringify(x)); };
    if ([false, true].flatMap((q) => [false, true].flatMap((v) => [false, true].flatMap((w) => [false, true].flatMap((n) => [false, true].flatMap((g) => [strip([], q, v, w, n, g), strip(['collar'], q, v, w, n, g), strip(['collar', 'bow'], q, v, w, n, g)]))))).includes(d.base)) { MOJI_RUN_FIT.sweet = d.data; fitMsg('กู้งานที่ยังไม่ได้บันทึกจากเครื่องนี้แล้ว — พอใจแล้วกด 💾 บันทึกลงเกม'); }
    else {
      // ไฟล์เกมถูกแก้หลังงานร่างนี้ (เช่น Claude แก้ตามภาพร่าง) → เชื่อไฟล์ · งานร่างเก็บสำรอง
      localStorage.setItem(FIT_BAK, JSON.stringify(d.data));
      localStorage.removeItem(FIT_DRAFT);
      fitMsg('ไฟล์ในเกมถูกแก้หลังงานร่างครั้งก่อน → ใช้ค่าจากไฟล์ · งานร่างเดิมเก็บไว้ (ปุ่ม ♻ กู้งานร่างเดิม)', true);
    }
  } catch {}
}
const fitLyOf = (fr) => JSON.stringify([fr?.layers || null, fr?.groups || null, fr?.alpha || null, fr?.del || null]);   // ลำดับชั้น + กลุ่ม + ความโปร่งแสง + ชั้นที่ลบ
const fitDirtyCount = (d = FIT()) => FIT_FRAMES.reduce((n, F) => n + FIT_PIECES.filter((p) => !fitSameVal(d[F.id][p.id], FIT_SAVED[F.id][p.id])).length
  + (fitLyOf(d[F.id]) !== fitLyOf(FIT_SAVED[F.id]) ? 1 : 0), 0);
/** ข้อความแจ้ง (ป้ายลอยบนจอ · ปกติจางเองใน 6 วิ · ข้อผิดพลาดค้างจนมีข้อความใหม่/แตะปิด) */
let fitMsgT = 0;
function fitMsg(s, err) {
  const el = $('msg');
  el.textContent = s; el.classList.toggle('err', !!err); el.hidden = !s;
  clearTimeout(fitMsgT);
  if (s && !err) fitMsgT = setTimeout(() => { el.hidden = true; }, 6000);
}
// ── บันทึกลงไฟล์เกม (dev server: tools/moji-fit-save.mjs) ──
let fitPosted = null;
async function fitSave() {
  const json = JSON.stringify(FIT());
  fitPosted = { at: performance.now(), json };
  fitMsg('กำลังบันทึก…');
  try {
    const r = await fetch('/__moji-fit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-moji-fit': '1' }, body: JSON.stringify({ sweet: FIT() }) });
    const txt = (await r.text()).trim();
    if (r.status === 404 || r.status === 405 || (r.ok && txt !== 'ok')) throw new Error('nodev');
    if (!r.ok) throw new Error(txt || 'HTTP ' + r.status);
    FIT_SAVED = JSON.parse(json);
    try { localStorage.removeItem(FIT_DRAFT); } catch {}
    let also = '';
    if (lsDirtyCount()) {
      const ej = JSON.stringify(EDIT());
      lsPosted = { at: performance.now(), json: ej };
      const r2 = await fetch('/__moji-edit', { method: 'POST', headers: { 'content-type': 'application/json', 'x-moji-fit': '1' }, body: JSON.stringify({ sweet: EDIT() }) });
      const t2 = (await r2.text()).trim();
      if (!r2.ok || t2 !== 'ok') { lsPosted = null; throw new Error('การแก้ด้วยแลสโซ่: ' + (r2.status === 404 ? 'dev server ยังไม่รู้จักทางบันทึกนี้ — ปิดแล้วเปิด npm run dev ใหม่' : t2 || 'HTTP ' + r2.status)); }
      EDIT_SAVED = JSON.parse(ej);
      try { localStorage.removeItem(LS_DRAFT); } catch {}
      also = ' + การแก้ด้วยแลสโซ่ (src/render/moji-run-edit.js)';
    }
    fitMsg('บันทึกลงเกมแล้ว ✓ (src/render/moji-run-fit.js' + (also ? ')' + also : ')') + ' — เกมและทุกหน้าใช้ค่านี้แล้ว');
    fitSync();
  } catch (e) {
    fitPosted = null;
    fitMsg(e.message === 'nodev' || e instanceof TypeError
      ? 'บันทึกลงเกมได้เฉพาะตอนเปิดหน้านี้จากคอมที่รัน dev server (npm run dev) — กด 📋 คัดลอกค่า แล้ววางส่งในแชตแทนได้'
      : 'บันทึกไม่ได้: ' + e.message, true);
  }
}
// ไฟล์จุดยึดเปลี่ยน (เราเพิ่งบันทึก / มีคนแก้ไฟล์) — cat2.js ส่งค่าใหม่มาให้ ไม่โหลดหน้าใหม่
MOJI_RUN_OUTFIT.onFile = (fresh) => {
  if (!fitOk(fresh?.sweet)) return;
  for (const k of Object.keys(fresh)) if (k !== 'sweet') MOJI_RUN_FIT[k] = fresh[k];
  const now = JSON.stringify(FIT());
  if (fitPosted && performance.now() - fitPosted.at < 10000) {
    if (now === fitPosted.json) MOJI_RUN_FIT.sweet = clone(fresh.sweet);   // ค่าที่ปัดเศษแล้วจากไฟล์
    FIT_SAVED = clone(fresh.sweet);
    fitPosted = null;
  } else {
    const dirty = fitDirtyCount() > 0;
    if (dirty) { try { localStorage.setItem(FIT_BAK, now); } catch {} }
    FIT_SAVED = clone(fresh.sweet);
    MOJI_RUN_FIT.sweet = clone(fresh.sweet);
    fitMsg(dirty ? 'ไฟล์ในเกมเพิ่งถูกแก้จากที่อื่น → โหลดค่าใหม่แล้ว · ที่ยังไม่บันทึกเก็บไว้ (ปุ่ม ♻ กู้งานร่างเดิม)' : 'โหลดค่าใหม่จากไฟล์เกมแล้ว (ไฟล์เพิ่งถูกแก้)', dirty);
  }
  fitTouched();
};
// ── คัดลอกค่า (ส่งในแชต · ใช้ได้ทุกที่ รวมเว็บแล็บที่ไม่มี dev server) ──
const fitRound = (d) => JSON.parse(JSON.stringify(d, (k, v) => (typeof v === 'number' ? (k === 'x' || k === 'y' || /^\d$/.test(k) ? Math.round(v * 10) / 10 : Math.round(v * 1000) / 1000) : v)));
/** รอยแก้แลสโซ่ที่ต่างจากไฟล์เกม — { เฟรม: { ชั้น: ขั้นทั้งหมด } } · ชั้นที่ล้างรอยแก้แล้ว = [] (ผู้ใช้ 15 ธ.ค.: เดิมส่งแค่จุดยึด รอยแก้หาย) */
function fitCopyEdit() {
  const a = EDIT(), b = EDIT_SAVED || {}, out = {};
  for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) for (const id of new Set([...Object.keys(a[f] || {}), ...Object.keys(b[f] || {})])) {
    const v = a[f]?.[id] || [];
    if (JSON.stringify(v) !== JSON.stringify(b[f]?.[id] || [])) (out[f] ||= {})[id] = v;
  }
  return out;
}
async function fitCopy() {
  const edit = fitCopyEdit();
  const txt = 'ชุดบนท่าวิ่ง (fit-lab จัดเอง) ' + JSON.stringify({ sweet: fitRound(FIT()), ...(Object.keys(edit).length ? { edit } : {}) });
  const ta = $('fitOut');
  try { await navigator.clipboard.writeText(txt); ta.hidden = true; fitMsg('คัดลอกแล้ว ✓ วางส่งในแชตได้เลย'); return; } catch {}
  ta.hidden = false; ta.value = txt; ta.focus(); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  fitMsg(ok ? 'คัดลอกแล้ว ✓ วางส่งในแชตได้เลย' : 'แตะค้างในกล่องข้างล่าง → คัดลอก แล้ววางส่งในแชต');
}
// ── ซูม (เฉพาะตัวใหญ่) — z = เท่า · fx, fy = จุดกลางจอเป็นสัดส่วนของพื้นที่ตัวใหญ่ (ไม่ซูม = กลางพอดี) ──
const FIT_ZMAX = 8;
const fitZ = { z: 1, fx: 0.5, fy: 0.5 };
if (st.fitZ && [st.fitZ.z, st.fitZ.fx, st.fitZ.fy].every(Number.isFinite)) Object.assign(fitZ, { z: st.fitZ.z, fx: st.fitZ.fx, fy: st.fitZ.fy });
let fitZT = null, fitZSaveT = 0;   // fitZT = เป้าหมายของปุ่มซูม (ค่อย ๆ พาไป)
function fitZSave() { clearTimeout(fitZSaveT); fitZSaveT = setTimeout(() => { st.fitZ = { z: fitZ.z, fx: fitZ.fx, fy: fitZ.fy }; save(); }, 400); }
function fitZoomUI() { const b = $('fitZoomFit'); const s = Math.round(fitZ.z * 100) + '%'; if (b && b.textContent !== s) b.textContent = s; }
/** ตัวแปลงจอของตัวใหญ่ (จอ = z × ภาพ + o) · บีบไม่ให้เลื่อนจนพ้นพื้นที่ (ไม่ซูม = ตรงกลางพอดี) */
/** เลื่อนจอเลยขอบภาพได้ (สัดส่วนของจอ) — 100% ก็เลื่อนได้ จับมุม/จุดที่ล้นลงแถวเฟรมหรือขอบจอได้ (ผู้ใช้ 13 ธ.ค.) */
const FIT_SLACK = 0.4;
function fitView(w, mh) {
  const z = Math.max(1, Math.min(FIT_ZMAX, fitZ.z)), m = 0.5 / z - FIT_SLACK;
  fitZ.z = z;
  fitZ.fx = Math.max(m, Math.min(1 - m, fitZ.fx));
  fitZ.fy = Math.max(m, Math.min(1 - m, fitZ.fy));
  return { z, ox: w / 2 - z * fitZ.fx * w, oy: mh / 2 - z * fitZ.fy * mh };
}
/** ตั้งซูม nz โดยจุดภาพ (wx, wy) ไปอยู่ที่จุดจอ (sx, sy) */
function fitZoomPin(nz, wx, wy, sx, sy) {
  const { w, mainH: mh } = fitLay;
  nz = Math.max(1, Math.min(FIT_ZMAX, nz));
  fitZ.z = nz;
  fitZ.fx = (w / 2 - (sx - nz * wx)) / nz / w;
  fitZ.fy = (mh / 2 - (sy - nz * wy)) / nz / mh;
  fitView(w, mh); fitZoomUI(); fitZSave();
}
/** ซูมรอบจุดใต้นิ้ว/เมาส์ (พิกเซลผ้าใบ) */
function fitZoomAt(sx, sy, nz) {
  if (!fitLay.w) return;
  const V = fitView(fitLay.w, fitLay.mainH);
  fitZT = null;
  fitZoomPin(nz, (sx - V.ox) / V.z, (sy - V.oy) / V.z, sx, sy);
}
function fitPanBy(dx, dy) {
  if (!fitLay.w) return;
  const V = fitView(fitLay.w, fitLay.mainH);
  fitZT = null;
  fitZoomPin(V.z, (fitLay.w / 2 - V.ox - dx) / V.z, (fitLay.mainH / 2 - V.oy - dy) / V.z, fitLay.w / 2, fitLay.mainH / 2);
}
/** ปุ่มซูม: 1 = ซูมเข้า ×1.5 แล้วพาชิ้นที่เลือกมากลางจอ · −1 = ซูมออกรอบกลางจอ · 0 = พอดีจอ · 'focus' = พาชิ้นที่เลือกมากลาง (ซูมเท่าเดิม) */
function fitZoomBtn(dir) {
  const { w, mainH: mh } = fitLay;
  if (!w) return;
  const V = fitView(w, mh), hd = fitHandles[st.fitPiece];
  const at = (nz) => {   // เป้าหมายให้ชิ้นที่เลือกอยู่กลางจอ (บีบตามขอบของซูมใหม่)
    const m = 0.5 / nz - FIT_SLACK, [sx, sy] = hd ? [hd.x, hd.y] : [w / 2, mh / 2];
    return { z: nz, fx: Math.max(m, Math.min(1 - m, (sx - V.ox) / V.z / w)), fy: Math.max(m, Math.min(1 - m, (sy - V.oy) / V.z / mh)) };
  };
  const z0 = fitZT ? fitZT.z : V.z;   // กดซ้ำระหว่างกำลังซูม = ต่อจากเป้าหมายเดิม (＋ สองครั้ง = 1.5 × 1.5)
  if (dir === 0) fitZT = { z: 1, fx: 0.5, fy: 0.5 };
  else if (dir === 'focus') { if (z0 > 1.02) fitZT = at(z0); }
  else if (dir > 0) fitZT = at(Math.min(FIT_ZMAX, z0 * 1.5));
  else {
    const nz = Math.max(1, z0 / 1.5), m = 0.5 / nz, fx = fitZT ? fitZT.fx : fitZ.fx, fy = fitZT ? fitZT.fy : fitZ.fy;
    fitZT = { z: nz, fx: Math.max(m, Math.min(1 - m, fx)), fy: Math.max(m, Math.min(1 - m, fy)) };
  }
}
// ── วาด ──
const SWEET_OF = 'sweet';
const stripCv = document.createElement('canvas'), sctx = stripCv.getContext('2d');
let fitT = 0, fitProbe = {}, fitHandles = {}, fitCells = [], fitLay = { mainH: 0, dpr: 1 }, stripAt = 0, stripImgs = -1, fitPeek = false;
/** เฟรม f นิ่งตามไฟล์ · px = ความสูงตัวโดยประมาณ (พิกเซล) · probe = จดจุดจับ */
function fitDraw(c, f, cx, gy, px, tick, probe, hide) {
  const sc = px / 64, n = +f.slice(1), a = { t: tick / 60, tick, of: SWEET_OF, still: true, probe, hide: hide || fitHideSet };
  if (f[0] === 'r') drawMojiRun(c, cx, gy, sc, n, { k: 0, ...a });
  else if (f[0] === 'd') drawMojiDJump(c, cx - px * 0.1, gy - px * (n === 2 ? 0.2 : 0.17), sc, n === 2 ? Math.PI * 2 : 0, { k: 0, ...a });   // ลอยอยู่ → ยกให้ปลายเท้า/กระโปรงไม่จมใต้เส้นพื้น
  else if (f[0] === 's') drawMojiSideFit(c, cx, gy, sc, a);
  else if (f[0] === 'p') drawMojiPoseFit(c, cx, gy, sc, n, a);
  else drawMojiJump(c, cx, gy, sc, n, { vy: 0, k: 0.5, ...a });
}
/** กล่อง "ตอนวิ่งจริง": วนวิ่ง 4 จังหวะ (เลือกเฟรมวิ่งอยู่) หรือท่ากระโดด (เลือกเฟรมกระโดดอยู่) แบบมีท่าทางเหมือนเกม */
function fitLive(c, cx, gy, px, t) {
  const sc = px / 64;
  if (st.fitFrame[0] === 'r') {
    const b = ((((t / 60) * 8) % 4) + 4) % 4, bi = Math.floor(b) % 4, mix = b - Math.floor(b), R = run4At(bi, mix);
    const mf = mojiRunFrame({ id: 'orange', outfit: { id: SWEET_OF } }, RUN4[bi].shape.runBody) || bi + 1;
    drawMojiRun(c, cx, gy - R.bob * sc, sc, mf, { t: t / 60, k: mix, of: SWEET_OF, tick: t, hide: fitHideSet });
    return;
  }
  if (st.fitFrame[0] === 's') { drawMojiSideFit(c, cx, gy, sc, { t: t / 60, tick: t, of: SWEET_OF, hide: fitHideSet }); return; }   // ยืนหายใจ หัวโยก
  if (st.fitFrame[0] === 'p') { drawMojiPoseFit(c, cx, gy, sc, +st.fitFrame.slice(1), { t: t / 60, tick: t, of: SWEET_OF, hide: fitHideSet }); return; }   // ท่าทาง: หายใจ (ท่าขยับมาทีหลัง)
  if (st.fitFrame[0] === 'd') {
    // ลอย → ตีลังกาทั้งรอบ (มุมหมุนสูตรเดียวกับ cat2-run: เร็วแล้วค่อยชะลอ) → ขาลง · ช้ากว่าในเกมนิดให้ดูทัน
    const T = [0.3, 0.75, 0.45], q = (t / 60) % (T[0] + T[1] + T[2]), a = { t: t / 60, tick: t, of: SWEET_OF, hide: fitHideSet };
    if (q < T[0]) drawMojiJump(c, cx, gy - 26 * sc, sc, 3, { vy: 0, k: q / T[0], ...a });
    else if (q < T[0] + T[1]) { const v = (q - T[0]) / T[1]; drawMojiDJump(c, cx - px * 0.1, gy - 28 * sc, sc * 0.92, Math.PI * 2 * (1 - (1 - v) ** 2), { k: Math.sin(Math.PI * v), ...a }); }
    else { const v = (q - T[0] - T[1]) / T[2]; drawMojiJump(c, cx, gy - (26 - 14 * v) * sc, sc, 4, { vy: 8, k: v, ...a }); }
    return;
  }
  // ย่อตัว → ถีบพุ่ง → ลอย → ขาลง (วินาที · ความเร็วแนวตั้ง · ยกตัว)
  const SEQ = [[1, 0.32, 0, 0], [2, 0.26, -10, 18], [3, 0.36, 0, 28], [4, 0.3, 8, 14]];
  let u = (t / 60) % SEQ.reduce((s, q) => s + q[1], 0), i = 0;
  while (i < SEQ.length - 1 && u > SEQ[i][1]) { u -= SEQ[i][1]; i++; }
  const [n, d, vy, lift] = SEQ[i];
  drawMojiJump(c, cx, gy - lift * sc, sc, n, { t: t / 60, vy, k: u / d, of: SWEET_OF, tick: t, hide: fitHideSet });
}
function fitStrip(w, sh, dpr) {
  stripAt = performance.now(); stripDirty = false; stripImgs = s2ImgCount();
  if (stripCv.width !== w || stripCv.height !== sh) { stripCv.width = w; stripCv.height = sh; }
  if (sctx.reset) sctx.reset(); else for (let i = 0; i < 40; i++) sctx.restore();
  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.clearRect(0, 0, w, sh);
  sctx.fillStyle = 'rgba(255,248,240,.96)'; sctx.fillRect(0, 0, w, sh);
  sctx.fillStyle = 'rgba(120,80,50,.16)'; sctx.fillRect(0, 0, w, Math.max(1, 1.5 * dpr));
  const cw = w / FIT_FRAMES.length;
  fitCells = [];
  if (st.stripMini) {
    // ย่อแล้ว: แถบชื่อเฟรมบรรทัดเดียว (ยังแตะเลือกเฟรมได้)
    sctx.font = `600 ${Math.round(Math.min(12.5, cw / dpr / 5) * dpr)}px Mitr, sans-serif`;
    sctx.textAlign = 'center'; sctx.textBaseline = 'middle'; sctx.fillStyle = '#6A3E22';
    FIT_FRAMES.forEach((F, i) => { sctx.fillText(F.name, i * cw + cw / 2, sh / 2 + 1 * dpr); fitCells.push([i * cw, 0, cw, sh, F.id]); });
    return;
  }
  MOJI_RUN_OUTFIT.on = true;
  try {
    FIT_FRAMES.forEach((F, i) => {
      const x0 = i * cw, px = Math.min(sh * 0.5, cw * 0.62);
      fitDraw(sctx, F.id, x0 + cw * 0.6, sh * 0.76, px, 2070);
      sctx.font = `600 ${Math.round(Math.min(12, cw / dpr / 5) * dpr)}px Mitr, sans-serif`;
      sctx.textAlign = 'center'; sctx.textBaseline = 'alphabetic'; sctx.fillStyle = '#6A3E22';
      sctx.fillText(F.name, x0 + cw / 2, sh - 7 * dpr);
      fitCells.push([x0, 0, cw, sh, F.id]);
    });
  } finally { MOJI_RUN_OUTFIT.on = true; }
}
/** พื้นหลังจอใหญ่ (ไล่สีเต็มความสูงผ้าใบ) */
function fitBg(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#FFFDF9'); g.addColorStop(1, '#F3E6D6');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}
/** เส้นพื้น (c อยู่ในตัวแปลงซูมแล้ว) */
function fitGround(c, P) {
  c.strokeStyle = 'rgba(120,80,50,.22)'; c.lineWidth = (2 * P.dpr) / P.V.z;
  c.beginPath(); c.moveTo(P.w * 0.04, P.gy + 2 * P.dpr); c.lineTo(P.w * 0.96, P.gy + 2 * P.dpr); c.stroke();
}
// ══ ⏸ หยุดภาพ = เก็บภาพชั้นอื่นไว้ (ผู้ใช้ 13 ธ.ค. "กระตุก" → เลือกข้อ 1 · ห้ามลดความสวย) ══
// หยุดภาพแล้วชั้นที่ไม่ได้แก้ไม่เปลี่ยน → วาดเก็บเป็นภาพ แล้ววาดสดแค่ชั้นที่เลือก (+ ชั้นที่แยกออกมาจากมัน + ชั้นที่ใช้ชิ้นจุดยึดเดียวกัน)
//   ภาพเท่าเดิม: ช่วงชั้นล่างสุดเก็บรวมพื้นหลังทึบ = คัดลอกตรงทุกพิกเซล · ชั้นที่ผสมแสงแบบบวกกับภาพข้างใต้ ('lighter' — ออร่า คทา ประกาย)
//   ถ้าอยู่เหนือชั้นที่เลือก = วาดสดเสมอ (เก็บแยกแล้วแสงไม่บวกกับข้างใต้ ภาพจะเพี้ยน) · ช่วงชั้นบนอื่น ๆ = ภาพโปร่งวางทับ (สูตรผสมเดียวกัน)
//   ภาพที่เก็บวาดใหม่เมื่อ: เฟรม ซูม ขนาดจอ ชั้นที่ซ่อน ชั้นที่เลือก ลำดับชั้น ค่าจุดยึด/รอยแก้ของชั้นในภาพ หรือภาพชิ้นชุดโหลดเพิ่ม เปลี่ยน
//   ผ้าพลิ้วใช้สถานะชุดเดียวกับผ้าใบจริง ($slot) — ภาพหยุดแล้วผ้าไม่ก้าว จึงเหมือนวาดสดทุกชั้น
//   window.__fitCache.on = false → วาดทุกชั้นทุกเฟรมแบบเดิม (เทียบ A/B)
const FIT_CACHE = { on: true };
window.__fitCache = FIT_CACHE;
const FC_LIGHT = new Set(['aura', 'wand', 'sparkle']);
/** ชิ้นจุดยึดที่ชั้น id ใช้ — ตัวแรก = ชิ้นของมันเอง (กระโปรง/ปก/โบว์อก วางต่อจากเสื้อด้วย) */
const fcPieces = (id) => { const r = lyRoot(id), p = LY_PIECE[r]; return !p ? [] : ['skirt', 'skirtLining', 'neck', 'bow', 'bkSkirt', 'bkLining', 'bkCollar', 'bkBow'].includes(r) ? [p, 'body'] : [p]; };
const fcPads = [];
function fcPad(i, w, h) {
  let p = fcPads[i];
  if (!p) { const c = document.createElement('canvas'); p = fcPads[i] = { cv: c, g: c.getContext('2d'), key: '', probe: {} }; }
  if (p.cv.width !== w || p.cv.height !== h) { p.cv.width = w; p.cv.height = h; p.key = ''; }
  p.g.$slot = cv;   // ผ้าพลิ้ว = สถานะของผ้าใบจริง
  return p;
}
/** วาดจอใหญ่แบบเก็บภาพชั้นอื่น (c = ผ้าใบ ตัดขอบ + ตัวแปลงซูมแล้ว) · วาดไม่ได้ (ชั้นที่เลือกซ่อนอยู่) = false → ผู้เรียกวาดแบบปกติ */
function fitDrawCached(c, P) {
  const f = st.fitFrame, { order } = mojiRunLayers(f), hide = P.hide || fitHideSet;
  const own = new Set(fcPieces(st.layer).slice(0, 1));   // ชิ้นที่ลาก/แก้ได้ตอนนี้
  if (own.has('body')) for (const q of ['skirt', 'collar', 'bow']) own.add(q);   // ขยับเสื้อ = ชดเชยกระโปรง (+ ปก/โบว์อก ตอนเปิด 🔗)
  const live = new Set([st.layer, ...lyKids(st.layer)]);
  if (lySel.size > 1 && lySel.has(st.layer)) for (const id of lySel) { live.add(id); for (const k of lyKids(id)) live.add(k); }   // แลสโซ่แก้ทุกชั้นที่เลือกพร้อมกัน
  for (const id of order) if (fcPieces(id).some((q) => own.has(q))) live.add(id);
  if (!order.some((id) => live.has(id) && !hide.has(id))) return false;
  const segs = [];
  let seen = false;
  for (const id of order) {
    if (hide.has(id)) continue;
    const isLive = live.has(id) || (seen && FC_LIGHT.has(lyRoot(id)));
    seen ||= live.has(id);
    const last = segs[segs.length - 1];
    if (last && last.live === isLive) last.ids.push(id);
    else segs.push({ live: isLive, ids: [id], base: !isLive && !segs.length });
  }
  // ข้อมูลที่ภาพที่เก็บใช้ (ไม่รวมของชั้นที่วาดสด — ลาก/แก้ชั้นที่เลือกแล้วไม่ต้องวาดภาพที่เก็บใหม่)
  const fitSig = JSON.stringify(FIT()[f], (k, v) => (own.has(k) ? undefined : v));
  const edSig = JSON.stringify(EDIT(), (k, v) => (live.has(k) ? undefined : v));
  const key0 = [f, P.w, P.h, P.mainH, P.V.z, P.V.ox, P.V.oy, P.cx, P.gy, P.px, P.dpr, fitT, [...hide].join(), order.join(), s2ImgCount(), fitSig, edSig].join('|');
  const probes = [];
  let n = 0, grounded = false;
  for (const s of segs) {
    const others = new Set(order.filter((id) => !s.ids.includes(id)));
    if (s.live) {
      if (!grounded) { fitGround(c, P); grounded = true; }
      const pr = {};
      fitDraw(c, f, P.cx, P.gy, P.px, fitT, pr, others);
      probes.push(pr);
      continue;
    }
    const p = fcPad(n++, P.w, P.mainH), key = key0 + '|' + s.base + '|' + s.ids.join();
    if (p.key !== key) {
      const g = p.g;
      if (g.reset) g.reset(); else g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, p.cv.width, p.cv.height);
      if (s.base) fitBg(g, P.w, P.h);
      g.save();
      p.probe = {};
      try {
        g.beginPath(); g.rect(0, 0, P.w, P.mainH); g.clip();
        g.setTransform(P.V.z, 0, 0, P.V.z, P.V.ox, P.V.oy);
        if (s.base) fitGround(g, P);
        fitDraw(g, f, P.cx, P.gy, P.px, fitT, p.probe, others);
        p.key = key;
      } finally { g.restore(); }
    }
    grounded ||= s.base;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(p.cv, 0, 0); c.restore();
    probes.push(p.probe);
  }
  // จุดจับ/ตัวแปลงของชั้น = จากภาพที่เก็บ + ที่วาดสด (เท่ากับวาดทุกชั้นในครั้งเดียว)
  for (const pr of probes) { const { $ly, ...rest } = pr; Object.assign(fitProbe, rest); if ($ly) Object.assign(fitProbe.$ly ||= {}, $ly); }
  return true;
}
// กล่องตอนวิ่งจริงตอนหยุดภาพ: ภาพนิ่งอยู่แล้ว → วาดใหม่ทุก ¼ วิ (เห็นผลการแก้ช้าลงนิดเดียว ภาพเท่าเดิม) · ผ้าในกล่องใช้สถานะของตัวเอง (BOX_SLOT)
const fcBox = { cv: document.createElement('canvas'), at: -1e9, key: '' };
fcBox.g = fcBox.cv.getContext('2d');
const BOX_SLOT = { box: 1 };
function renderFit() {
  S2_PHYS.frame = (S2_PHYS.frame || 0) + 1;   // ผ้าพลิ้ว: นับเฟรมใหม่ตรงนี้ (ไม่เดาจากเวลา — ดู cat2.js s2ClothSlot)
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; stripDirty = true; }
  // ตัววาดพังกลางทาง (save ค้าง / clip ค้าง) ต้องไม่ลามไปเฟรมถัดไป — ล้างสถานะผ้าใบทุกเฟรม
  if (ctx.reset) ctx.reset(); else for (let i = 0; i < 40; i++) ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fitBg(ctx, w, h);
  const stripH = st.stripMini ? Math.round(34 * dpr) : Math.round(Math.max(84 * dpr, Math.min(h * 0.25, (w / FIT_FRAMES.length) * 1.35)));
  const mainH = h - stripH;
  // ปุ่มซูมอยู่เหนือแถวเฟรมพอดี
  const zb = $('zoomBar'), zbB = Math.round(stripH / dpr + 8) + 'px';
  for (const el of [zb, $('hint')]) if (el && el.style.bottom !== zbB) el.style.bottom = zbB;
  // ปุ่มซูมค่อย ๆ พาไป (ปุ่ม − 100% ＋)
  if (fitZT) {
    // ตามเวลาจริง (เครื่องช้า/เร็วใช้เวลาเท่ากัน ~0.25 วิ) · กันค้าง: ครบ 0.8 วิ = ถึงเป้าเลย
    const now = performance.now(), f = Math.min(4, (now - (fitZT.at ?? now - 16.7)) / 16.7), u = 1 - Math.pow(0.72, f);
    fitZT.at = now; fitZT.t0 ??= now;
    for (const k of ['z', 'fx', 'fy']) fitZ[k] += (fitZT[k] - fitZ[k]) * u;
    if (now - fitZT.t0 > 800 || (Math.abs(fitZT.z - fitZ.z) < 0.004 && Math.abs(fitZT.fx - fitZ.fx) < 0.0006 && Math.abs(fitZT.fy - fitZ.fy) < 0.0006)) {
      fitZ.z = fitZT.z; fitZ.fx = fitZT.fx; fitZ.fy = fitZT.fy; fitZT = null; fitZSave();
    }
    fitZoomUI();
  }
  const V = fitView(w, mainH);
  // ตัวใหญ่: เท้าใกล้ล่างพื้นที่ · ภาพกว้างพอ ๆ กับสูง (หาง/คทายื่นซ้าย หัวอยู่ขวา) จึงเลื่อนกลางไปขวานิด
  const px = Math.min(mainH * 0.62, w * 0.58), gy = mainH * 0.93, cx = w * 0.5 + px * 0.14;
  const keep = MOJI_RUN_FIT.sweet, keepE = MOJI_RUN_EDIT.sweet;
  if (fitPeek) { MOJI_RUN_FIT.sweet = FIT_SAVED; MOJI_RUN_EDIT.sweet = EDIT_SAVED; }
  MOJI_RUN_OUTFIT.on = true;
  fitProbe = {};
  // กล่องตอนวิ่งจริง: มุมซ้ายบนของจอ (ปุ่ม ▶ ตอนวิ่ง ในแถบเครื่องมือ = ซ่อน/แสดง)
  const bw = Math.min(w * 0.24, mainH * 0.34), bh = bw * 1.08, bx = 10 * dpr, by = 10 * dpr;
  fitLay = { mainH, stripH, dpr, w, box: st.live ? [bx, by, bw, bh] : null, draw: { cx, gy, px } };
  try {
    // ตัวใหญ่ (ซูมได้ · ตัดไม่ให้ล้นลงแถวเฟรม) — ฟิสิกส์ผ้าคิดในพิกัดก่อนซูม (S2_PHYS.view) ซูม/เลื่อนจอแล้วผ้าไม่สะบัด
    ctx.save();
    try {
      ctx.beginPath(); ctx.rect(0, 0, w, mainH); ctx.clip();
      ctx.setTransform(V.z, 0, 0, V.z, V.ox, V.oy);
      S2_PHYS.view = V.z === 1 && !V.ox && !V.oy ? null : new DOMMatrix([V.z, 0, 0, V.z, V.ox, V.oy]).inverse();
      const P = { w, h, mainH, V, cx, gy, px, dpr, hide: st.lsSolo && !fitPeek ? lsSoloSet() : null };
      if (!(fitPaused && !fitPeek && FIT_CACHE.on && fitDrawCached(ctx, P))) {
        fitGround(ctx, P);
        fitDraw(ctx, st.fitFrame, cx, gy, px, fitT, fitProbe, P.hide);
      }
    } finally { S2_PHYS.view = null; ctx.restore(); }
    // กล่องตอนวิ่งจริง (ซ้ายบน)
    if (st.live) {
      const X0 = Math.floor(bx), Y0 = Math.floor(by), BW = Math.ceil(bx + bw) - X0 + 1, BH = Math.ceil(by + bh) - Y0 + 1;
      const bkey = [w, h, X0, Y0, BW, BH, st.fitFrame, fitT].join('|'), tnow = performance.now();
      if (fitPaused && FIT_CACHE.on && fcBox.key === bkey && tnow - fcBox.at < 250) ctx.drawImage(fcBox.cv, X0, Y0);
      else {
        ctx.save();
        ctx.$slot = BOX_SLOT;   // ผ้าในกล่องแยกจากตัวใหญ่ (ตัวใหญ่ใช้ภาพที่เก็บไว้ = ลำดับเรียกผ้าไม่เท่าเดิม)
        try {
          ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14 * dpr);
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
          ctx.strokeStyle = 'rgba(120,80,50,.18)'; ctx.lineWidth = 1.5 * dpr; ctx.stroke();
          ctx.clip();
          fitLive(ctx, bx + bw * 0.58, by + bh * 0.9, bh * 0.5, fitT);
        } finally { ctx.$slot = null; ctx.restore(); }
        if (fitPaused && FIT_CACHE.on) {
          if (fcBox.cv.width !== BW || fcBox.cv.height !== BH) { fcBox.cv.width = BW; fcBox.cv.height = BH; }
          fcBox.g.clearRect(0, 0, BW, BH);
          fcBox.g.drawImage(cv, X0, Y0, BW, BH, 0, 0, BW, BH);
          fcBox.key = bkey; fcBox.at = tnow;
        } else fcBox.key = '';
      }
    }
  } finally { MOJI_RUN_FIT.sweet = keep; MOJI_RUN_EDIT.sweet = keepE; MOJI_RUN_OUTFIT.on = true; }
  ctx.font = `600 ${Math.round(11 * dpr)}px Mitr, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#8A5A3A';
  if (st.live) ctx.fillText(st.fitFrame[0] === 'r' ? '▶ ตอนวิ่งจริง' : st.fitFrame[0] === 'd' ? '▶ ตอนตีลังกาจริง' : st.fitFrame[0] === 's' ? '▶ ตอนยืนจริง' : st.fitFrame[0] === 'p' ? '▶ ท่าทาง (หายใจ)' : '▶ ตอนกระโดดจริง', bx + 9 * dpr, by + 7 * dpr);
  if (fitPeek) {
    ctx.font = `600 ${Math.round(14 * dpr)}px Mitr, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#B0306A';
    ctx.fillText('👀 ก่อนแก้ (ค่าที่บันทึกล่าสุด)', w * 0.62, 56 * dpr);
  }
  if (s2ImgCount() < S2_TOTAL) {
    ctx.font = `600 ${Math.round(15 * dpr)}px Mitr, sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#B0306A';
    ctx.fillText(`👗 กำลังโหลดภาพชุด… ${s2ImgCount()}/${S2_TOTAL}`, w * 0.62, 84 * dpr);
  }
  // แถวเฟรม (วาดใหม่เมื่อค่าเปลี่ยน) + กรอบเฟรมที่เลือก / เฟรมที่จะเปลี่ยนตาม (เส้นประ)
  // แถวเฟรม: วาดใหม่เมื่อค่าเปลี่ยน (รอปล่อยนิ้ว/เมาส์ก่อน — วาดชุดทุกเฟรมหนัก ~50–100ms ลากอยู่แล้ววาดซ้ำ = ภาพกระตุก)
  //   + ทุก 1.5 วิ เฉพาะ 20 วิแรกหลังเปิดหน้า / ตอนภาพชิ้นชุดโหลดเพิ่ม (เน็ตช้า) — หลังจากนั้นไม่วาดซ้ำเปล่า ๆ (ผู้ใช้ 13 ธ.ค. "กระตุก")
  const now = performance.now(), sAge = now - stripAt;
  if ((stripDirty && sAge > 120 && !fitPtr.size) || (sAge > 1500 && (now < 20000 || stripImgs !== s2ImgCount())) || stripCv.height !== stripH) fitStrip(w, stripH, dpr);
  ctx.drawImage(stripCv, 0, mainH);
  // เส้นประ = เฟรมที่จะเปลี่ยนตาม (✥ ชิ้นชุด → ขอบเขตจัดชิ้น · ➰ ทุกเฟรม → ทุกเฟรม)
  const tg = new Set(st.tool === 'move' && curPiece() ? fitTargets().map(([f]) => f) : isLs() && lsScopeNow() === 'all' ? FIT_FRAMES.map((F) => F.id).filter((f) => lyForFrame(lyRoot(st.layer), f) === lyRoot(st.layer)) : []);
  for (const [x0, , cw, , id] of fitCells) {
    const sel = id === st.fitFrame;
    if (!sel && !tg.has(id)) continue;
    ctx.save();
    ctx.strokeStyle = '#FF5C9E'; ctx.lineWidth = (sel ? 3 : 2) * dpr;
    if (!sel) ctx.setLineDash([6 * dpr, 5 * dpr]);
    const ins = st.stripMini ? 4 : 5;
    ctx.beginPath(); ctx.roundRect(x0 + 3 * dpr, mainH + ins * dpr, cw - 6 * dpr, stripH - (ins * 2 - 1) * dpr, (st.stripMini ? 999 : 10) * dpr); ctx.stroke();
    ctx.restore();
  }
  // จุดจับ (ตำแหน่งจากตัววาดจริง) — วาดหลังแถวเฟรม: จุดที่ล้นลงแถวเฟรมยังเห็นและจับได้
  fitHandles = {};
  for (const pc of FIT_PIECES) {
    const pr = fitProbe[pc.id];
    if (!pr) continue;
    const q = pr.m.transformPoint(new DOMPoint(pr.p[0], pr.p[1]));
    fitHandles[pc.id] = { x: q.x, y: q.y, m: pr.m, vis: q.x >= 0 && q.x <= w && q.y >= 0 && q.y < mainH };   // ซูมแล้วจุดที่พ้นจอ: ไม่วาด/แตะไม่ได้ (ยังลากชิ้นที่เลือกได้)
  }
  if (st.fitHand && !fitPeek && st.tool === 'move') {
    // ชิ้นอื่น = จุดสีเล็ก (แตะ = เลือก) · ชิ้นที่เลือก = กรอบจับ (มุม ขอบ หมุน ✥ ย้าย)
    for (const pc of FIT_PIECES) {
      const hd = fitHandles[pc.id];
      if (!hd?.vis || pc.id === st.fitPiece) continue;
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.beginPath(); ctx.arc(hd.x, hd.y, 5 * dpr, 0, Math.PI * 2); ctx.fillStyle = pc.col; ctx.fill();
      ctx.lineWidth = 1.6 * dpr; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.restore();
    }
    const b = fitBoxOf();
    if (b) fitDrawBox(ctx, b, fitPc(st.fitPiece), dpr);
  }
  if (isLs() && !fitPeek) lsDraw(ctx, dpr);   // ➰ เส้นแลสโซ่ · ส่วนที่เลือก · กรอบจับ · วงแปรง
  if (st.tool === 'lasso') lsNumUI();
  // ตัวเลขตอนลากกรอบ (ขนาด/มุม) ข้างนิ้ว
  const tip = isLs() ? lsDrag : fitDrag;
  if (tip?.info && tip.pt) {
    ctx.save();
    ctx.font = `600 ${Math.round(12 * dpr)}px Mitr, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const tw = ctx.measureText(tip.info).width + 14 * dpr, th = 22 * dpr;
    const tx = Math.min(w - tw - 6 * dpr, tip.pt[0] + 18 * dpr), ty = Math.max(6 * dpr, tip.pt[1] - 40 * dpr);
    ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, th / 2); ctx.fillStyle = 'rgba(40,20,50,.82)'; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(tip.info, tx + 7 * dpr, ty + th / 2 + 1 * dpr);
    ctx.restore();
  }
}
// ── แผงควบคุม ──
/** ชิ้นที่จัดจุดยึดได้ของชั้นที่เลือก (ส่วนตัวแมว/ออร่า/ประกาย = null — ย้ายไม่ได้ ตำแหน่งมาจากภาพวิ่ง) */
const curPiece = () => LY_PIECE[st.layer] || null;
const TOOL_HINT = {
  move: '✥ ลากกรอบ: กลาง = ย้าย · □ มุม = ย่อ/ขยาย · ○ ขอบ = ยืด · ↻ = หมุน · แตะจุดสี = เลือกชิ้น · ลากที่ว่าง = เลื่อนจอ',
  lasso: '➰ ลากล้อมรอบส่วนที่จะแก้ (ปล่อย = ปิดเส้น) · ลากในเส้น = ย้าย · □ มุม = ย่อ/ขยาย · ↻ = หมุน · Delete = ลบ',
  brush: '🖌 ลากระบายสี — มีเส้นแลสโซ่ = ทาแค่ในเส้น · ไม่มี = ทั้งชั้น',
  eraser: '🧽 ลากลบ — มีเส้นแลสโซ่ = ลบแค่ในเส้น · ไม่มี = ทั้งชั้น',
  pan: '✋ ลาก = เลื่อนจอ · ลูกกลิ้ง/หยิกสองนิ้ว = ซูม',
};
const LS_MODE_HINT = {
  persp: '⬚ มุมมอง: ลาก □ มุม = บิดระนาบ (ด้านหนึ่งแคบ อีกด้านกว้าง) · ○ กลางขอบ = เลื่อนทั้งด้าน · ลากข้างใน = ย้าย · ลากนอกกรอบ = เลือกใหม่',
  mesh: '▦ ตาข่าย: ลากจุด = ดัดโค้ง · ☝/Shift+แตะ = เลือกหลายจุดแล้วลากพร้อมกัน · ลากข้างในที่ไม่โดนจุด = ย้ายทั้งตาราง · ลากนอกกรอบ = เลือกใหม่',
};
/** แถบบน · เครื่องมือ · หัวแผงปรับ · คำแนะนำบนจอ (ตามเฟรม/ชั้น/เครื่องมือที่เลือก) */
function fitChips() {
  document.body.dataset.tool = st.tool;
  const pid = curPiece(), pc = pid && fitPc(pid);
  document.body.classList.toggle('nopiece', !pid);
  $('tag').textContent = fitFr(st.fitFrame).name + ' · ' + lyName(st.layer);
  for (const b of $('tools').querySelectorAll('[data-tool]')) b.classList.toggle('on', b.dataset.tool === st.tool);
  for (const [id, k] of [['fineBtn', 'fitFine'], ['handBtn', 'fitHand'], ['liveBtn', 'live'], ['soloBtn', 'lsSolo']]) $(id).classList.toggle('on', !!st[k]);
  for (const b of $('fitScope').children) b.classList.toggle('on', b.dataset.scope === st.fitScope);
  const xl = XID.test(st.layer), xr = lyRoot(st.layer), xpc = LY_PIECE[xr] && fitPc(LY_PIECE[xr]);
  $('propTitle').textContent = lyName(st.layer);
  $('propDot').style.background = pc ? pc.col : xl && xpc ? xpc.col : LY_CAT.has(xr) ? '#F0A96D' : '#FFE08A';
  $('propKind').textContent = pid ? 'ชิ้นชุด' : xl ? `เลเยอร์ที่แยกเอง · จาก "${lyName(lyX()[st.layer]?.src)}"` : LY_CAT.has(st.layer) ? 'ส่วนตัวแมว' : 'เอฟเฟกต์';
  $('nopieceNote').innerHTML = xl
    ? 'ชั้นนี้<b>แยกออกมาเอง</b> — ติดไปกับ "' + lyEsc(lyName(xr)) + '" (ย้ายชิ้นนั้น ชั้นนี้ตามไป) · ย้าย/ย่อเฉพาะชั้นนี้ = <b>➰ เลือก</b> → ⬚ เลือกทั้งชั้น · คลิกขวาชื่อในแผงเลเยอร์ = เปลี่ยนชื่อ/รวมกลับ/ลบ'
    : 'ชั้นนี้เป็น<b>ส่วนตัวแมว/เอฟเฟกต์</b> — ตำแหน่งมาจากภาพวิ่ง จึงย้ายไม่ได้ · แก้เฉพาะจุดได้ด้วย <b>➰ เลือก</b> 🖌 🧽 · หรือแตะจุดสีบนจอเพื่อเลือกชิ้นชุด';
  $('hint').textContent = (st.tool === 'lasso' && LS_MODE_HINT[st.lsMode]) || TOOL_HINT[st.tool] || '';
}
function fitBuildCtl() {
  const pc = fitPc(st.fitPiece);
  $('fitCtl').innerHTML = '<div class="chips fitopts">'
    + `<button class="chip${st.fitLock ? ' on' : ''}" data-opt="fitLock" title="ลากมุมกรอบแล้วกว้าง/สูงเท่ากัน (คอม: กด Shift ค้าง)">🔒 ล็อกสัดส่วน</button>`
    + `<button class="chip${st.fitCenter ? ' on' : ''}" data-opt="fitCenter" title="ลากมุม/ขอบแล้วขยายรอบกลางชิ้น (คอม: กด Alt ค้าง)">⊙ ขยายจากกลาง</button>`
    + '<button class="chip" data-flip="1" title="กลับซ้ายขวาของชิ้น (รอบกลางกรอบ)">↔ กลับด้าน</button>'
    + (pc.id === 'body' ? `<button class="chip${st.fitLinkSkirt ? ' on' : ''}" data-opt="fitLinkSkirt" title="เปิด = แก้เสื้อแล้วกระโปรง โบว์อก ขนปุยคอเสื้อ ขยับตาม · ปิด = อยู่ที่เดิม">🔗 ชิ้นบนเสื้อตามเสื้อ</button>` : '')
    + '</div>'
    + '<div class="fitpos"><div class="pad">'
    + '<span></span><button class="mini" data-mv="0,-1" aria-label="เลื่อนขึ้น">▲</button><span></span>'
    + '<button class="mini" data-mv="-1,0" aria-label="เลื่อนซ้าย">◀</button><button class="mini" data-mv="0,1" aria-label="เลื่อนลง">▼</button><button class="mini" data-mv="1,0" aria-label="เลื่อนขวา">▶</button>'
    + '</div><div><div class="note">ลาก ✥ บนจอ หรือกดลูกศรทีละ <select id="fitStep"><option value="1">1</option><option value="5">5</option><option value="0.3">0.3</option><option value="0.1">0.1</option></select> หน่วย</div>'
    + '<div class="fitxy">→ <input type="number" class="fitnum" data-pos="x" step="0.5" aria-label="เลื่อนแนวนอน"> ↓ <input type="number" class="fitnum" data-pos="y" step="0.5" aria-label="เลื่อนแนวตั้ง"></div></div></div>'
    + FIT_ROWS[pc.kind].map(([key, label]) => {
      const ang = FIT_ANG.has(key);
      return `<div class="fitrow" data-key="${key}"><label>${label}</label><button class="mini" data-step="-1" aria-label="${label} ลด">${ang ? '↺' : '−'}</button>`
        + `<input type="range" ${ang ? 'min="-90" max="90" step="0.25"' : 'min="40" max="200" step="0.25"'} aria-label="${label}">`
        + `<button class="mini" data-step="1" aria-label="${label} เพิ่ม">${ang ? '↻' : '+'}</button>`
        + `<span class="fitval"><input type="number" class="fitnum" step="${ang ? 0.5 : 1}" aria-label="${label} (พิมพ์ค่า)">${ang ? '°' : '%'}</span></div>`;
    }).join('');
  fitSync();
}
let fitFromSlider = null;
/** ค่าบนแผงของช่อง key (เทียบกับค่าที่บันทึกล่าสุดของเฟรมที่เลือก): มุม = ±องศา · อื่น ๆ = % */
function fitRelOf(key) {
  const pc = fitPc(st.fitPiece), f = st.fitFrame, cur = fitGet(FIT()[f][pc.id], pc.kind, key), sv = fitGet(FIT_SAVED[f][pc.id], pc.kind, key);
  if (FIT_ANG.has(key)) { const d = cur - sv; return (Math.atan2(Math.sin(d), Math.cos(d)) * 180) / Math.PI; }
  return (cur / (sv || 1)) * 100;
}
/** ตั้งช่อง key ของเฟรมที่เลือกเป็นค่า v (หน่วยบนแผง) — เฟรมอื่นในขอบเขตขยับเท่ากัน */
function fitSetRel(key, v) {
  const pc = fitPc(st.fitPiece), f = st.fitFrame;
  const cur = fitGet(FIT()[f][pc.id], pc.kind, key), sv = fitGet(FIT_SAVED[f][pc.id], pc.kind, key);
  if (FIT_ANG.has(key)) { const d = sv + (v * Math.PI) / 180 - cur; fitApply((o, kind) => fitAdd(o, kind, key, Math.atan2(Math.sin(d), Math.cos(d)))); }
  else { const m = (sv * v) / 100 / cur; if (Number.isFinite(m) && m > 0) fitApply((o, kind) => fitMul(o, kind, key, m)); }
}
const fitTyping = (el) => el && document.activeElement === el;   // กำลังพิมพ์อยู่ = อย่าเขียนทับ
const fitFmt = (v, d) => { const k = 10 ** d, r = Math.round(v * k) / k; return r === 0 ? 0 : r; };   // ไม่โชว์ −0
/** ตัวเลขบนแผง (เทียบกับค่าที่บันทึกล่าสุดของเฟรมที่เลือก) */
function fitSync() {
  const pc = fitPc(st.fitPiece), f = st.fitFrame, o = FIT()[f][pc.id], s0 = FIT_SAVED[f][pc.id];
  fitChips();
  for (const row of $('fitCtl').querySelectorAll('.fitrow')) {
    const key = row.dataset.key, v = fitRelOf(key);
    const rng = row.querySelector('input[type=range]'), num = row.querySelector('.fitnum');
    if (rng !== fitFromSlider) rng.value = String(v);
    if (!fitTyping(num)) num.value = String(fitFmt(v, FIT_ANG.has(key) ? 2 : 1));
  }
  const nx = $('fitCtl').querySelector('[data-pos=x]'), ny = $('fitCtl').querySelector('[data-pos=y]');
  if (nx) {
    const [x, y] = fitXY(o, pc.kind), [x0, y0] = fitXY(s0, pc.kind);
    if (!fitTyping(nx)) nx.value = String(fitFmt(x - x0, 1));
    if (!fitTyping(ny)) ny.value = String(fitFmt(y - y0, 1));
  }
  for (const b of $('fitCtl').querySelectorAll('[data-opt]')) b.classList.toggle('on', !!st[b.dataset.opt]);
  $('fitScopeNote').textContent = 'จะเปลี่ยน: ' + fitTargets().map(([fr, p]) => fitFr(fr).name + (p !== pc.id ? ` (${fitPc(p).name} · ขาสลับกัน)` : '')).join(' · ');
  const n = fitDirtyCount(), ne = lsDirtyCount();
  $('dirty').textContent = n || ne ? `● ยังไม่บันทึก ${n + ne} จุด` : '✓ บันทึกแล้ว';
  $('dirty').classList.toggle('on', !!(n || ne));
  lsUI();
  try { $('fitBak').hidden = !localStorage.getItem(FIT_BAK); } catch {}
  fitLayersUI();
}
// ── เลเยอร์: ลำดับวาดของเฟรม (cat2.js mojiRunLayers · ล่าง → บน) · แผงโชว์บนสุด = หน้าสุด ──
const LY_NAME = {
  head: 'หัว', body: 'ตัว', belly: 'อกครีม', tail: 'หาง', farArm: 'แขนหน้า', nearArm: 'แขนถือคทา', farLeg: 'ขาไกล', nearLeg: 'ขาใกล้',
  pawL: 'อุ้งเท้าหน้า ซ้ายจอ', pawR: 'อุ้งเท้าหน้า ขวาจอ', upArm: 'ต้นแขน (หลังแขนเสื้อ)', upArm2: 'ต้นแขน ขวาจอ (หลังแขนเสื้อ)', heart: 'หัวใจที่กอด',   // นอนขด: อุ้งเท้าที่เก็บอยู่ · เลียอุ้งเท้า: ต้นแขนข้างที่เลีย (22 ธ.ค.)
  bkLining: 'กระโปรงชั้นม่วง (ด้านหลัง)', bkSkirt: 'กระโปรง (ด้านหลัง)', bkBodice: 'เสื้อกั๊ก (ด้านหลัง)', bkCollar: 'ปกคอเสื้อ (ด้านหลัง)', bkBow: 'โบว์หลังเอว',
  aura: 'ออร่าหลังตัว', earTailS: 'ริบบิ้นโบว์หู เส้นสั้น', earTail: 'ริบบิ้นโบว์หู เส้นยาว', earBow: 'โบว์หู', hat: 'หมวกคัพเค้ก', wand: 'คทา',
  sleeveF: 'แขนเสื้อ แขนหน้า', sleeveB: 'แขนเสื้อ แขนถือคทา', cuffF: 'ปลอกเท้า ขาไกล', cuffN: 'ปลอกเท้า ขาใกล้',
  skirtLining: 'กระโปรงชั้นม่วง', skirt: 'กระโปรง', bodice: 'เสื้อกั๊ก', bodiceFront: 'แผงกลางเสื้อ', tailBow: 'สร้อยหาง', neck: 'ขนปุยคอเสื้อ', bow: 'โบว์อก · จี้', sparkle: 'ประกายหน้าสุด',
};
const LY_CAT = new Set(['head', 'body', 'belly', 'tail', 'farArm', 'nearArm', 'farLeg', 'nearLeg', 'pawL', 'pawR', 'upArm', 'upArm2', 'heart']);   // ส่วนตัวแมว
const LY_PIECE = { bkLining: 'skirt', bkSkirt: 'skirt', bkBodice: 'body', bkCollar: 'collar', bkBow: 'bow', skirtLining: 'skirt', earTailS: 'ear', earTail: 'ear', earBow: 'ear', hat: 'hat', wand: 'wand', sleeveF: 'armF', sleeveB: 'armB', cuffF: 'footF', cuffN: 'footN', skirt: 'skirt', bodice: 'body', bodiceFront: 'body', neck: 'collar', bow: 'bow', tailBow: 'tail' };
// ── ชั้นที่แยกเอง (ผู้ใช้ 13 ธ.ค. — คลิกขวาส่วนที่เลือก → แยก/คัดลอกเป็นเลเยอร์ใหม่ · ตั้งชื่อเอง) ──
// ข้อมูลอยู่ในไฟล์การแก้ (MOJI_RUN_EDIT.sweet.$x = { x1: { src, name } } + ขั้น cut/tag ที่มี x ในชั้นต้นทาง) — cat2.js mrOpsRaw วาดในเกมด้วย
const XID = /^x\d+$/;
const lyX = () => MOJI_RUN_EDIT.sweet?.$x || {};
const lyOk = (id) => id in LY_NAME || !!lyX()[id];
const lyName = (id) => LY_NAME[id] || lyX()[id]?.name || id;
/** ชั้นจริงข้างใต้ชั้นแยก (ชั้นทั่วไป = ตัวเอง) */
function lyRoot(id) { for (let i = 0; i < 30 && XID.test(id); i++) id = lyX()[id]?.src; return id; }
/** ชั้นแยกทั้งหมดที่แตกออกมาจาก id (ลูก หลาน …) */
function lyKids(id) {
  const X = lyX(), out = [];
  for (let add = [id]; add.length;) {
    const nx = Object.keys(X).filter((k) => add.includes(X[k].src) && !out.includes(k));
    out.push(...nx); add = nx;
  }
  return out;
}
const lyEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** ชื่อที่พิมพ์ (ตรงกับ cleanName ของตัวบันทึก): ตัดช่องว่างซ้อน · ไม่เกิน 40 ตัว */
const lyCleanName = (s) => String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
// ── กลุ่มชั้น (คลิกขวา "รวมกลุ่ม" · ผู้ใช้เลือก "ย้ายลำดับทั้งกลุ่ม") — ต่อเฟรมใน FIT()[f].groups = [{ id, name, ids: ล่าง → บน }] · เกมไม่ได้ใช้ ──
const lyGroups = (f = st.fitFrame) => FIT()[f]?.groups || [];
const lyGroupOf = (id, f = st.fitFrame) => lyGroups(f).find((g) => g.ids.includes(id)) || null;
const lyNewGid = () => { const used = new Set(FIT_FRAMES.flatMap((F) => lyGroups(F.id).map((g) => g.id))); let n = 1; while (used.has('g' + n)) n++; return 'g' + n; };
/** ตั้งลำดับชั้นของเฟรม (ตรงกับตั้งต้น = ลบค่าทิ้ง ไฟล์สะอาด) */
function lySetOrder(f, o) {
  const { def, full, del } = mojiRunLayers(f);
  if (o.join() === def.join()) { delete FIT()[f].layers; return; }
  // ชั้นที่ลบออกจากเฟรม: คงที่เดิมไว้ในลำดับ (คืนแล้วกลับมาอยู่ตรงเดิม)
  o = [...o];
  full.forEach((id, i) => {
    if (!del.includes(id) || o.includes(id)) return;
    let j = -1;
    for (let q = i - 1; q >= 0 && j < 0; q--) j = o.indexOf(full[q]);
    o.splice(j + 1, 0, id);
  });
  FIT()[f].layers = o;
}
/** จัดกลุ่มของเฟรมให้เรียบร้อย: สมาชิกที่ไม่มีแล้วตัดทิ้ง · เหลือไม่ถึง 2 = ยุบ · สมาชิกต้องติดกันเป็นก้อน (ดึงมารวมที่สมาชิกบนสุด) */
function lyNormGroups(f) {
  const R = FIT()[f];
  if (!R.groups?.length) { delete R.groups; return; }
  let order = mojiRunLayers(f).order, moved = false;
  const G = [];
  for (const g of R.groups) {
    const ids = order.filter((id) => g.ids.includes(id) && !G.some((q) => q.ids.includes(id)));
    if (ids.length >= 2) G.push({ id: g.id, name: g.name, ids });
  }
  for (let pass = 0; pass < 4; pass++) {
    let ch = false;
    for (const g of G) {
      const idx = g.ids.map((id) => order.indexOf(id)), top = Math.max(...idx);
      if (top - Math.min(...idx) + 1 === g.ids.length) continue;
      const rest = order.filter((id) => !g.ids.includes(id)), k = rest.filter((id) => order.indexOf(id) < top).length;
      rest.splice(k, 0, ...g.ids); order = rest; ch = moved = true;
    }
    if (!ch) break;
  }
  if (moved) lySetOrder(f, order);
  if (G.length) R.groups = G; else delete R.groups;
}
/** เฟรมที่จะเปลี่ยนลำดับชั้นด้วย (ใช้ชื่อชั้นแบบใกล้/ไกล จึงย้ายข้ามเฟรมได้ แม้ลำดับในไฟล์ภาพต่างกัน) */
function fitLyTargets() {
  const f = st.fitFrame;
  if (st.fitLyScope === 'one' || fitOwn(f)) return [f];
  if (st.fitLyScope === 'all') return FIT_UP.map((F) => F.id);
  return f[0] === 'r' ? [f, { r1: 'r3', r3: 'r1', r2: 'r4', r4: 'r2' }[f]] : [f];
}
/** ย้ายชั้น ids (ก้อนเดียว · คงลำดับในก้อน · ส่งชื่อเดียวก็ได้) ไปวาดต่อจาก after (null = ล่างสุด) ในทุกเฟรมของขอบเขต · ตรงกับลำดับตั้งต้น = ลบค่าทิ้ง */
function fitLyMove(ids, after) {
  if (!Array.isArray(ids)) ids = [ids];
  fitCheckpoint(true);
  for (const g of fitLyTargets()) {
    const { order } = mojiRunLayers(g), blk = order.filter((x) => ids.includes(x));
    if (!blk.length) continue;
    const o = order.filter((x) => !ids.includes(x)), j = after == null ? -1 : o.indexOf(after);
    o.splice(after == null ? 0 : j < 0 ? o.length : j + 1, 0, ...blk);
    lySetOrder(g, o);
    lyNormGroups(g);
  }
  fitTouched();
}
/**
 * ▲ / ▼ ของแถว (r = { id } ชั้น · { g } หัวกลุ่ม · { id, g } สมาชิกกลุ่ม) → { blk: ก้อนที่ย้าย, after } · ไปต่อไม่ได้ = null
 * หัวกลุ่ม/ชั้นทั่วไป = ข้ามทั้งกลุ่มที่อยู่ติดกัน · สมาชิก = สลับกับสมาชิกข้าง ๆ (ไม่หลุดจากกลุ่ม)
 */
function lyStep(r, dir) {
  const f = st.fitFrame, order = mojiRunLayers(f).order, at = (id) => order.indexOf(id);
  const unitOf = (id) => lyGroupOf(id, f)?.ids || [id];
  const inside = r.id != null && r.g ? r.g : null, blk = r.id == null ? r.g.ids : [r.id];
  const idx = blk.map(at);
  if (dir > 0) {
    const nx = order[Math.max(...idx) + 1];
    if (nx == null || (inside && !inside.ids.includes(nx))) return null;
    const u = inside ? [nx] : unitOf(nx);
    return { blk, after: u.reduce((a, b) => (at(b) > at(a) ? b : a)) };
  }
  const pv = order[Math.min(...idx) - 1];
  if (pv == null || (inside && !inside.ids.includes(pv))) return null;
  const lo = Math.min(...(inside ? [pv] : unitOf(pv)).map(at));
  return { blk, after: lo > 0 ? order[lo - 1] : null };
}
/** ไว้หน้าสุด (dir 1) / หลังสุด (−1) — สมาชิกกลุ่ม = บน/ล่างสุดของกลุ่ม */
function lyToEdge(r, dir) {
  const order = mojiRunLayers(st.fitFrame).order, inside = r.id != null && r.g ? r.g : null, blk = r.id == null ? r.g.ids : [r.id];
  let after;
  if (inside) {
    const lo = Math.min(...inside.ids.map((id) => order.indexOf(id)));
    after = dir > 0 ? inside.ids.reduce((a, b) => (order.indexOf(b) > order.indexOf(a) ? b : a)) : lo > 0 ? order[lo - 1] : null;
  } else after = dir > 0 ? order.filter((id) => !blk.includes(id)).pop() ?? null : null;
  if (dir > 0 && after == null) return;
  fitLyMove(blk, after);
}
let lySig = '', lyDrag = null, lySel = new Set(), lyAnchor = null, lyRows = [], lyLongFired = false;
/** แถวในแผง (บน → ล่าง): หัวกลุ่ม { g } ตามด้วยสมาชิก { id, g } · ชั้นนอกกลุ่ม { id, g: null } */
function lyDispRows(f = st.fitFrame) {
  const { order } = mojiRunLayers(f), G = lyGroups(f), rows = [], seen = new Set();
  for (const id of [...order].reverse()) {
    const g = G.find((q) => q.ids.includes(id)) || null;
    if (g && !seen.has(g.id)) { seen.add(g.id); rows.push({ g }); }
    rows.push({ id, g });
  }
  return rows;
}
// ── ปุ่มตา: ปิด/เปิดชั้นบนจอของหน้านี้ (จอใหญ่ · แถวเฟรม · กล่องตอนวิ่งจริง) — ไม่บันทึกลงเกม ไม่ไปซ่อนในโหมดอื่น ──
let fitHideSet = new Set(Array.isArray(st.fitHide) ? st.fitHide.filter((id) => id in LY_NAME || XID.test(id)) : []);
const EYE_ON = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A11 11 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a10.7 10.7 0 0 0 5.4-1.4"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
function fitSetHide(ids, hide) {
  for (const id of ids) hide ? fitHideSet.add(id) : fitHideSet.delete(id);
  st.fitHide = [...fitHideSet];
  save();
  stripDirty = true;
  fitLayersUI(true);
}
// ── ลบชั้นออกจากเฟรม (ผู้ใช้ 22 ธ.ค. "สร้างปุ่มลบเลเยอร์นั้น ๆ ให้หน่อย แล้วต้องเป็นแค่เฟรมนี้ด้วยนะ") ──
// FIT()[เฟรม].del = [ชั้น…] · ไม่วาดเฉพาะเฟรมที่เปิดอยู่ (ไม่ตามปุ่มเฟรมคู่/ทุกเฟรม) ในเกมด้วย · ค่าที่จัด/รอยแก้/ลำดับยังอยู่ คืนได้ทุกเมื่อ · ส่วนตัวแมวลบไม่ได้ (ใช้ปุ่มตา)
const BIN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9.5 7V4.8h5V7M6.5 7l.9 12.2h9.2L17.5 7M10.3 10.8v5M13.7 10.8v5"/></svg>';
const lyCanDel = (id) => !LY_CAT.has(id);
function lyDel(ids) {
  const f = st.fitFrame, R = FIT()[f], { order } = mojiRunLayers(f);
  ids = ids.filter((id) => order.includes(id) && lyCanDel(id));
  if (!ids.length) return;
  fitCheckpoint(true);
  R.del = [...(R.del || []), ...ids];
  lyNormGroups(f);
  for (const id of ids) lySel.delete(id);
  lsSel = null;
  if (ids.includes(st.layer)) {   // ชั้นที่เลือกอยู่ถูกลบ → เลือกชิ้นชุดที่อยู่ใกล้สุดในรายการ
    const i = order.indexOf(st.layer), rest = mojiRunLayers(f).order.filter(lyCanDel).sort((a, b) => Math.abs(order.indexOf(a) - i) - Math.abs(order.indexOf(b) - i));
    if (rest.length) { lySel = new Set([rest[0]]); lyAnchor = rest[0]; fitSetLayer(rest[0], false); }
  }
  stripDirty = true;
  fitTouched(); fitChips(); fitLayersUI(true);
  fitMsg('ลบ ' + (ids.length > 1 ? ids.length + ' ชั้น' : '"' + lyName(ids[0]) + '"') + ' ออกจาก' + fitFr(f).name + 'แล้ว (เฟรมอื่นไม่เปลี่ยน) · คืนได้ที่ "ลบออกจากเฟรมนี้" เหนือรายการ หรือ ↶ ย้อน');
}
function lyUndel(ids) {
  const f = st.fitFrame, R = FIT()[f];
  ids = ids.filter((id) => R.del?.includes(id));
  if (!ids.length) return;
  fitCheckpoint(true);
  R.del = R.del.filter((id) => !ids.includes(id));
  if (!R.del.length) delete R.del;
  stripDirty = true;
  fitTouched();
  if (lyOk(ids[0])) { lySel = new Set(ids); lyAnchor = ids[0]; fitSetLayer(ids[0], false); }
  fitChips(); fitLayersUI(true);
  fitMsg('คืน ' + (ids.length > 1 ? ids.length + ' ชั้น' : '"' + lyName(ids[0]) + '"') + ' ให้' + fitFr(f).name + 'แล้ว (อยู่ที่เดิม ค่าเดิม)');
}
function lyDelUI(del) {
  const el = $('fitLyDel');
  el.hidden = !del.length;
  if (!del.length) { el.innerHTML = ''; return; }
  el.innerHTML = `<button class="lydelhd" aria-haspopup="menu">${BIN}<span>ลบออกจากเฟรมนี้ ${del.length} ชั้น</span><b>↩ คืน…</b></button>`;
}
// เมนูเด้ง (ไม่กินที่รายการเลเยอร์): แตะชื่อ = คืนชั้นนั้น
$('fitLyDel').addEventListener('click', (e) => {
  if (!e.target.closest('.lydelhd')) return;
  const { del } = mojiRunLayers(st.fitFrame), r = $('fitLyDel').getBoundingClientRect();
  ctxShow([{ head: 'ลบออกจาก' + fitFr(st.fitFrame).name + ' · แตะ = คืน' }, ...del.map((id) => ({ ic: '↩', t: lyName(id), fn: () => lyUndel([id]) })), del.length > 1 && '-', del.length > 1 && { ic: '↺', t: 'คืนทั้งหมด', fn: () => lyUndel([...del]) }], r.left + 12, r.bottom);
});
function fitLayersUI(force) {
  if (lyDrag || !$('fitLayers')) return;
  const { order, def, del } = mojiRunLayers(st.fitFrame), rows = lyDispRows();
  for (const id of [...lySel]) if (!order.includes(id)) lySel.delete(id);
  const sig = [order.join(), del.join(), JSON.stringify(FIT()[st.fitFrame]?.alpha || null), JSON.stringify(lyGroups()), [...lySel].join(), st.layer, st.fitFrame, st.fitLyScope, st.lyMulti, [...fitHideSet].join(), JSON.stringify(EDIT()).length, JSON.stringify(lyX())].join('|');
  if (!force && sig === lySig) return;
  lySig = sig;
  lyRows = rows;
  $('lyTitle').textContent = fitFr(st.fitFrame).name + (order.join() === def.join() ? ' · ลำดับเดิม' : ' · จัดลำดับแล้ว') + (lySel.size > 1 ? ` · เลือกอยู่ ${lySel.size} ชั้น` : '');
  const multi = lySel.size > 1;
  $('fitLayers').innerHTML = rows.map((r) => {
    const up = !!lyStep(r, 1), dn = !!lyStep(r, -1);
    const arrows = `<button class="lybtn" data-ly="up"${up ? '' : ' disabled'} aria-label="ขึ้นมาหน้าหนึ่งขั้น">▲</button><button class="lybtn" data-ly="down"${dn ? '' : ' disabled'} aria-label="ลงไปหลังหนึ่งขั้น">▼</button>`;
    if (r.id == null) {
      const g = r.g, all = multi && g.ids.every((id) => lySel.has(id));
      return `<div class="lyrow lygrp${all ? ' msel' : ''}" data-g="${g.id}" title="กลุ่ม · แตะ = เลือกทุกชั้นในกลุ่ม · ⋮⋮ ▲▼ = ย้ายทั้งกลุ่ม · คลิกขวา/กดค้าง = เมนูกลุ่ม">`
        + `<span class="grip" aria-label="ลากย้ายทั้งกลุ่ม">⋮⋮</span><span class="lyic">🗂</span><span class="lyname">${lyEsc(g.name)}<small class="lysub">${g.ids.length} ชั้น</small></span>${arrows}</div>`;
    }
    const id = r.id, x = XID.test(id), root = lyRoot(id), pc = LY_PIECE[root], cat = LY_CAT.has(root), col = pc ? fitPc(pc).col : null, off = fitHideSet.has(id);
    const ic = x ? '✂️' : cat ? '🐱' : col ? `<i style="background:${col}"></i>` : '✨';
    const ed = lsHasEdit(st.fitFrame, id) ? '<b class="lyed" title="มีรอยแก้ด้วยแลสโซ่">●</b>' : '';
    const sub = x ? `<small class="lysub">จาก ${lyEsc(lyName(lyX()[id].src))}</small>` : '';
    const nm = lyEsc(lyName(id)), op = lyOpOf(st.fitFrame, id);
    const cls = `lyrow${cat && !x ? ' cat' : ''}${off ? ' off' : ''}${id === st.layer ? ' sel' : ''}${multi && lySel.has(id) && id !== st.layer ? ' msel' : ''}${r.g ? ' ingrp' : ''}`;
    return `<div class="${cls}" data-id="${id}"${r.g ? ` data-g="${r.g.id}"` : ''} title="แตะ = เลือก · Shift/Ctrl = เลือกหลายชั้น · คลิกขวา/กดค้าง = เมนู · ${x ? 'เลเยอร์ที่แยกเอง' : cat ? 'ส่วนตัวแมว' : pc ? 'ชิ้นชุด' : 'เอฟเฟกต์'}">`
      + `<span class="grip" aria-label="ลากย้ายชั้น">⋮⋮</span><span class="lyic">${ic}</span><span class="lyname">${nm}${op < 1 ? `<small class="lyopv" title="ความโปร่งแสง">◐ ${Math.round(op * 100)}%</small>` : ''}${ed}${sub}</span>`
      + `<button class="lybtn eye" data-eye="1" aria-pressed="${!off}" aria-label="${off ? 'แสดง' : 'ซ่อน'}ชั้น ${nm}" title="${off ? 'ซ่อนอยู่ — แตะเพื่อแสดง' : 'แตะเพื่อซ่อน (ดูในหน้านี้เท่านั้น)'}">${off ? EYE_OFF : EYE_ON}</button>${arrows}`
      + (lyCanDel(id) ? `<button class="lybtn bin" data-del="1" aria-label="ลบชั้น ${nm} ออกจากเฟรมนี้" title="ลบออกจากเฟรมนี้เท่านั้น (คืนได้)">${BIN}</button></div>` : '<span class="lybtn bin" aria-hidden="true"></span></div>');
  }).join('');
  lyDelUI(del);
  $('fitLyMulti').classList.toggle('on', !!st.lyMulti);
  $('fitLyNote').textContent = 'จะเปลี่ยน: ' + fitLyTargets().map((f) => fitFr(f).name).join(' · ');
  lyOpUI();
  for (const b of $('fitLyScope').children) b.classList.toggle('on', b.dataset.lyscope === st.fitLyScope);
  // ซ่อนอยู่กี่ชั้น: ปุ่มบนจอ + ปุ่มแสดงทุกชั้น · ปุ่มตัวแมวสลับซ่อน/แสดงทั้ง 7 ชิ้น
  const n = fitHideSet.size, catOff = [...LY_CAT].every((id) => fitHideSet.has(id));
  $('hidePill').hidden = !n;
  $('hidePill').textContent = `🙈 ซ่อนอยู่ ${n} ชั้น · แตะแสดง`;
  $('fitLyShowAll').hidden = !n;
  $('fitLyCat').textContent = catOff ? '🐱 แสดงตัวแมว' : '🐱 ซ่อนตัวแมว (ดูแต่ชุด)';
  $('fitLyCat').classList.toggle('on', catOff);
}
$('fitLyCat').onclick = () => fitSetHide(LY_CAT, ![...LY_CAT].every((id) => fitHideSet.has(id)));
$('fitLyShowAll').onclick = () => fitSetHide([...fitHideSet], false);
$('hidePill').onclick = () => fitSetHide([...fitHideSet], false);
/**
 * ขอบเขตเฟรมชุดเดียวทั้งหน้า (ผู้ใช้ 14 ธ.ค. "เลือกเฟรมนี้ แล้วอยากแก้เฉพาะเฟรมนั้น ไม่ให้วิ่งอื่นโดนไปด้วย"):
 *   จัดชิ้น (fitScope) · ลำดับเลเยอร์ (fitLyScope) · แลสโซ่ (lsScope) — เลือกที่ไหน อีกสองที่เปลี่ยนตาม
 *   same = เฟรมคู่/ภาพเหมือนกัน · one = เฟรมนี้ · all = ทุกเฟรม (แลสโซ่ไม่มีแบบคู่ → same = เฟรมนี้)
 */
function scopeSet(v) {
  if (!['same', 'one', 'all'].includes(v)) return;
  st.fitScope = v; st.fitLyScope = v; st.lsScope = v === 'all' ? 'all' : 'one';
  save(); fitChips(); fitSync(); fitLayersUI(true); lsUI(true);
}
// ค่าเก่าที่ไม่ตรงกัน: เคยเลือก "เฟรมนี้" ที่ใดที่หนึ่ง = ใช้เฟรมนี้ (ไม่แก้เฟรมอื่นโดยไม่ตั้งใจ)
if (st.fitScope !== st.fitLyScope || (st.lsScope === 'all') !== (st.fitScope === 'all')) {
  const v = [st.fitScope, st.fitLyScope].includes('one') || st.lsScope === 'one' && st.fitScope === 'all' ? 'one' : st.fitScope;
  st.fitScope = v; st.fitLyScope = v; st.lsScope = v === 'all' ? 'all' : 'one'; save();
}
$('fitLyScope').onclick = (e) => { const b = e.target.closest('[data-lyscope]'); if (b) scopeSet(b.dataset.lyscope); };
$('fitLyReset').onclick = () => {
  fitCheckpoint(true);
  for (const g of fitLyTargets()) delete FIT()[g].layers;
  fitTouched();
  fitMsg('คืนลำดับชั้นเดิมแล้ว (กด ↶ ย้อน ได้)');
};
const lyRowOf = (el) => { const row = el?.closest?.('.lyrow'); return row ? lyRows[[...$('fitLayers').children].indexOf(row)] || null : null; };
$('fitLayers').addEventListener('click', (e) => {
  const R = lyRowOf(e.target);
  if (!R || e.target.closest('.grip')) return;
  if (lyLongFired) { lyLongFired = false; return; }   // กดค้างเปิดเมนูไปแล้ว
  const btn = e.target.closest('[data-ly]');
  if (btn) { const s = lyStep(R, btn.dataset.ly === 'up' ? 1 : -1); if (s) fitLyMove(s.blk, s.after); return; }
  if (e.target.closest('[data-eye]')) { fitSetHide([R.id], !fitHideSet.has(R.id)); return; }
  if (e.target.closest('[data-del]')) { lyDel([R.id]); return; }
  if (R.id == null) { lySelGroup(R.g); return; }   // หัวกลุ่ม = เลือกทุกชั้นในกลุ่ม
  lyPick(R.id, e.shiftKey ? 'range' : e.ctrlKey || e.metaKey || st.lyMulti ? 'toggle' : 'one');
});
/** เลือกทั้งกลุ่ม — ชั้นที่แก้ (ชั้นหลักของแลสโซ่) ต้องอยู่ในกลุ่ม: ไม่อยู่ = ย้ายไปชั้นบนสุดของกลุ่ม (ไม่ซูมตาม) */
function lySelGroup(g) {
  const ids = g.ids.filter(lyOk);
  if (!ids.length) return;
  lySel = new Set(ids); lyAnchor = null;
  if (!lySel.has(st.layer)) {
    st.layer = ids[ids.length - 1];
    if (LY_PIECE[st.layer]) st.fitPiece = LY_PIECE[st.layer];
    save(); fitBuildCtl(); lsAutoWhole();
  }
  fitLayersUI(true);
}
/** เลือกชั้นในแผง: one = ชั้นเดียว (ชั้นที่แก้) · toggle = เพิ่ม/เอาออก (Ctrl/⌘ · ☑) · range = เป็นช่วงจากชั้นที่แตะก่อนหน้า (Shift) */
function lyPick(id, how) {
  if (how === 'one') { lySel = new Set([id]); lyAnchor = id; fitSetLayer(id); fitLayersUI(true); return; }
  if (!lySel.size) lySel.add(st.layer);
  if (how === 'toggle') { if (lySel.has(id) && lySel.size > 1) lySel.delete(id); else lySel.add(id); }
  else {
    const L = lyRows.filter((r) => r.id != null).map((r) => r.id), a = L.indexOf(lyAnchor ?? st.layer), b = L.indexOf(id);
    lySel = a < 0 || b < 0 ? new Set([id]) : new Set(L.slice(Math.min(a, b), Math.max(a, b) + 1));
  }
  if (how === 'toggle') lyAnchor = id;
  fitLayersUI(true);
}
// ── ความโปร่งแสงของชั้น (ผู้ใช้ 20 ธ.ค. "ให้เลเยอร์นั้นๆ สามารถกดลดจางได้") ──
// ค่าในไฟล์ = MOJI_RUN_FIT.sweet[เฟรม].alpha { ชั้น: 0..1 } (ไม่มี = ทึบ 100) · เกมวาดตามด้วย · เฟรมตามขอบเขต "ย้ายชั้นกับ" · เลือกหลายชั้น = เปลี่ยนทุกชั้นที่เลือก
function lyOpOf(f, id) { const v = FIT()[f]?.alpha?.[id]; return typeof v === 'number' && v < 1 ? v : 1; }
function lyOpIds() { const order = mojiRunLayers(st.fitFrame).order, ids = [...lySel].filter((id) => order.includes(id)); return ids.length > 1 ? ids : [st.layer]; }
function lyOpSet(v) {
  v = Math.round(Math.max(0, Math.min(1, v)) * 100) / 100;
  fitCheckpoint();
  for (const f of fitLyTargets()) {
    const fr = FIT()[f];
    if (!fr) continue;
    for (const id of lyOpIds()) {
      if (v < 1) (fr.alpha ||= {})[id] = v;
      else if (fr.alpha) { delete fr.alpha[id]; if (!Object.keys(fr.alpha).length) delete fr.alpha; }
    }
  }
  fitTouched();
  lyOpUI();
}
function lyOpUI() {
  const v = Math.round(lyOpOf(st.fitFrame, st.layer) * 100), r = $('lyOp'), n = $('lyOpN'), ids = lyOpIds();
  if (document.activeElement !== r) r.value = String(v);
  if (!fitTyping(n)) n.value = String(v);
  $('lyOpNote').textContent = (ids.length > 1 ? `ใช้กับ ${ids.length} ชั้นที่เลือก · ` : '') + 'เฟรม: ' + fitLyTargets().map((f) => fitFr(f).name).join(' · ');
}
$('lyOp').addEventListener('input', (e) => lyOpSet(+e.target.value / 100));
$('lyOpN').addEventListener('change', (e) => { const v = +e.target.value; if (Number.isFinite(v)) lyOpSet(v / 100); });
$('fitLyMulti').onclick = () => { st.lyMulti = !st.lyMulti; save(); if (!st.lyMulti) lySel = new Set([st.layer]); fitLayersUI(true); };
// ลาก ⋮⋮ ขึ้นลง: แถวอื่นเลื่อนหลบให้เห็นที่จะวาง · ปล่อย = ย้าย
//   หัวกลุ่ม = ลากทั้งกลุ่ม · สมาชิก = ย้ายได้แค่ในกลุ่ม · ชั้นอื่น = วางได้แค่ระหว่างก้อน (ไม่แทรกกลางกลุ่ม)
$('fitLayers').addEventListener('pointerdown', (e) => {
  const grip = e.target.closest('.grip');
  if (!grip) return;
  const rows = [...$('fitLayers').children], from = rows.indexOf(grip.closest('.lyrow')), R = lyRows[from];
  if (!R) return;
  let n = 1;
  if (R.id == null) while (lyRows[from + n]?.g === R.g && lyRows[from + n].id != null) n++;
  const blk = rows.slice(from, from + n), rest = rows.filter((r) => !blk.includes(r)), restR = lyRows.filter((_, k) => k < from || k >= from + n);
  const slots = [];
  for (let k = 0; k <= restR.length; k++) {
    const above = restR[k - 1], below = restR[k];
    if (R.id != null && R.g) { const inG = (q) => q && q.g === R.g && q.id != null; if (inG(above) || inG(below)) slots.push(k); }
    else if (!(below && below.g && below.id != null)) slots.push(k);
  }
  const a = rows[0].getBoundingClientRect(), b = rows[1]?.getBoundingClientRect();
  lyDrag = { id: e.pointerId, rows, blk, rest, restR, from, n, slots, R, to: from, y0: e.clientY, pitch: b ? b.top - a.top : a.height + 4 };
  grip.setPointerCapture?.(e.pointerId);
  blk.forEach((r) => r.classList.add('drag'));
  e.preventDefault();
});
$('fitLayers').addEventListener('pointermove', (e) => {
  const D = lyDrag;
  if (!D || e.pointerId !== D.id) return;
  const dy = e.clientY - D.y0, raw = D.from + dy / D.pitch;
  D.to = D.slots.reduce((best, k) => (Math.abs(k - raw) < Math.abs(best - raw) ? k : best), D.slots[0] ?? D.from);
  D.blk.forEach((r) => { r.style.transform = `translateY(${dy}px)`; });
  D.rest.forEach((r, k) => { const s = ((k < D.to ? k : k + D.n) - D.rows.indexOf(r)) * D.pitch; r.style.transform = s ? `translateY(${s}px)` : ''; });
});
const lyEnd = (e) => {
  const D = lyDrag;
  if (!D || e.pointerId !== D.id) return;
  lyDrag = null;
  for (const r of D.rows) { r.style.transform = ''; r.classList.remove('drag'); }
  if (D.to === D.from) { fitLayersUI(true); return; }
  const fin = [...D.restR.slice(0, D.to), ...lyRows.slice(D.from, D.from + D.n), ...D.restR.slice(D.to)].filter((r) => r.id != null).map((r) => r.id);
  const order = fin.reverse(), ids = D.R.id == null ? D.R.g.ids : [D.R.id];   // ล่าง → บน
  const lo = Math.min(...ids.map((id) => order.indexOf(id)));
  fitLyMove(ids, lo > 0 ? order[lo - 1] : null);
};
$('fitLayers').addEventListener('pointerup', lyEnd);
$('fitLayers').addEventListener('pointercancel', lyEnd);
function fitSetFrame(id) {
  const b0 = FIT_BACK.has(st.fitFrame);
  st.fitFrame = fitFr(id).id;
  if (FIT_BACK.has(st.fitFrame) !== b0) {
    // ด้านหน้า ↔ ด้านหลัง: ชั้นที่เลือกย้ายไปชั้นคู่ของมัน (กระโปรง → กระโปรงด้านหลัง)
    st.layer = lyForFrame(st.layer, st.fitFrame);
    lySel = new Set([st.layer]); lyAnchor = st.layer;
    fitBuildCtl();
  }
  save(); fitSync(); lsAutoWhole();
}
/** เลือกชิ้นชุด (แตะจุดสีบนจอ) → ชั้นที่เลือกเป็นชั้นหลักของชิ้นนั้น (ชั้นที่เลือกอยู่เป็นของชิ้นนี้อยู่แล้ว = คงไว้ เช่น ริบบิ้นโบว์หู) */
function fitSetPiece(id) {
  st.fitPiece = fitPc(id).id;
  if (LY_PIECE[st.layer] !== st.fitPiece) st.layer = lyForFrame(PIECE_LY[st.fitPiece], st.fitFrame);
  save(); fitBuildCtl();
}
/** เลือกชั้น (แผงเลเยอร์) — ใช้กับทุกเครื่องมือ · ชิ้นชุด = เลือกชิ้นนั้นด้วย (ซูมอยู่ = พาชิ้นมากลางจอ) */
function fitSetLayer(id, focus = true) {
  if (!lyOk(id)) return;
  st.layer = id;
  if (!lySel.has(id)) { lySel = new Set([id]); lyAnchor = id; }
  if (LY_PIECE[id]) { st.fitPiece = LY_PIECE[id]; if (focus) fitZoomBtn('focus'); }
  save(); fitBuildCtl(); lsAutoWhole();
}
$('fitScope').onclick = (e) => { const b = e.target.closest('[data-scope]'); if (b) scopeSet(b.dataset.scope); };
$('fitCtl').addEventListener('click', (e) => {
  const mv = e.target.closest('[data-mv]');
  if (mv) {
    const [dx, dy] = mv.dataset.mv.split(',').map(Number), s = +($('fitStep')?.value || 1);
    fitCheckpoint();
    fitApply((o, kind) => fitAdd(o, kind, 'xy', [dx * s, dy * s]));
    return;
  }
  const sb = e.target.closest('[data-step]');
  if (sb) { fitCheckpoint(); fitStep(sb.closest('.fitrow').dataset.key, +sb.dataset.step); return; }
  const op = e.target.closest('[data-opt]');
  if (op) { st[op.dataset.opt] = !st[op.dataset.opt]; op.classList.toggle('on', st[op.dataset.opt]); save(); return; }
  if (e.target.closest('[data-flip]')) { fitCheckpoint(true); fitFlip(); }
});
$('fitCtl').addEventListener('input', (e) => {
  const inp = e.target.closest('input[type=range]');
  if (!inp) return;
  fitCheckpoint();
  fitFromSlider = inp;
  try { fitSetRel(inp.closest('.fitrow').dataset.key, +inp.value); } finally { fitFromSlider = null; }
});
// พิมพ์ตัวเลขเอง: กด Enter / ออกจากช่อง = ใช้ค่า (เทียบค่าที่บันทึกล่าสุด: % · องศา · หน่วยเลื่อน)
$('fitCtl').addEventListener('change', (e) => {
  const num = e.target.closest('.fitnum');
  if (!num || num.value === '' || !Number.isFinite(+num.value)) { fitSync(); return; }
  fitCheckpoint(true);
  const v = +num.value, pc = fitPc(st.fitPiece);
  if (num.dataset.pos) {
    const f = st.fitFrame, [x, y] = fitXY(FIT()[f][pc.id], pc.kind), [x0, y0] = fitXY(FIT_SAVED[f][pc.id], pc.kind);
    const d = num.dataset.pos === 'x' ? [x0 + v - x, 0] : [0, y0 + v - y];
    fitApply((o, kind) => fitAdd(o, kind, 'xy', d));
  } else fitSetRel(num.closest('.fitrow').dataset.key, Math.max(FIT_ANG.has(num.closest('.fitrow').dataset.key) ? -89 : 5, Math.min(FIT_ANG.has(num.closest('.fitrow').dataset.key) ? 89 : 500, v)));
  num.blur();
});
$('fitCtl').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest('.fitnum')) e.target.blur(); });
$('undoBtn').onclick = () => fitUndo();
$('redoBtn').onclick = () => fitRedo();
$('fitReset').onclick = () => {
  fitCheckpoint(true);
  const w0 = fitWaists();
  for (const [f, p] of fitTargets()) {
    FIT()[f][p] = clone(FIT_SAVED[f][p]);
    // กระโปรง: คืนไปที่เดิมบนจอ (ค่าที่บันทึกนับจากเอวเสื้อตอนบันทึก — เสื้อขยับไปแล้วต้องชดเชย)
    if (p === 'skirt') {
      const a = mojiRunPiece(f, 'skirt', FIT_SAVED).base, b = mojiRunPiece(f, 'skirt').base, S = FIT()[f].skirt;
      S.x += a[0] - b[0]; S.y += a[1] - b[1];
    }
  }
  fitKeepSkirt(w0);   // คืนค่าเสื้อ: กระโปรงอยู่ที่เดิม
  fitTouched();
  fitMsg('คืนค่า' + pcName(st.fitPiece) + 'แล้ว (กด ↶ ย้อน ได้)');
};
$('fitSave').onclick = () => fitSave();
$('fitCopy').onclick = () => fitCopy();
$('fitBak').onclick = () => {
  try {
    const d = JSON.parse(localStorage.getItem(FIT_BAK) || 'null');
    localStorage.removeItem(FIT_BAK);
    if (!fitOk(d)) { fitSync(); return; }
    fitCheckpoint(true);
    MOJI_RUN_FIT.sweet = d;
    fitTouched();
    fitMsg('กู้งานร่างเดิมแล้ว (กด ↶ ย้อน ได้)');
  } catch {}
};
// ปุ่มเปิด/ปิดในแถบเครื่องมือ: 🐢 ละเอียด · 🔘 จุดสี · ▶ ตอนวิ่ง · 👁 ชั้นเดียว
for (const [id, k] of [['fineBtn', 'fitFine'], ['handBtn', 'fitHand'], ['liveBtn', 'live'], ['soloBtn', 'lsSolo']]) $(id).onclick = () => { st[k] = !st[k]; save(); fitChips(); };
/** 🎞 ย่อ/ขยายแถวเฟรมล่างจอ · ▾ พับแผงปรับชั้น */
function fitStripToggle() { st.stripMini = !st.stripMini; stripDirty = true; save(); fitFoldUI(); }
function fitFoldUI() {
  const b = $('stripBtn');
  b.textContent = st.stripMini ? '🎞 แสดงภาพเฟรม' : '🎞 ย่อเฟรม';
  b.classList.toggle('on', st.stripMini);
  b.setAttribute('aria-expanded', String(!st.stripMini));
  document.body.classList.toggle('propfold', !!st.propFold);
  $('propFold').setAttribute('aria-expanded', String(!st.propFold));
  $('propFold').title = st.propFold ? 'กางแผงปรับชั้น' : 'พับแผงปรับชั้น (ให้แผงเลเยอร์ได้ที่มากขึ้น)';
}
$('stripBtn').onclick = fitStripToggle;
$('propFold').onclick = () => { st.propFold = !st.propFold; save(); fitFoldUI(); };
fitFoldUI();
// เส้นแบ่งแผงขวา: ลาก = ความสูงแผงเลเยอร์ (จำไว้ในเครื่อง) · ดับเบิลคลิก = ค่าตั้งต้น
{
  const sp = $('sideSplit'), side = sp.parentElement, ly = sp.nextElementSibling;
  const apply = () => { side.classList.toggle('layfix', !!st.layH); if (st.layH) side.style.setProperty('--layH', st.layH + 'px'); else side.style.removeProperty('--layH'); };
  let d = null;
  sp.addEventListener('pointerdown', (e) => { e.preventDefault(); sp.setPointerCapture(e.pointerId); d = { y: e.clientY, h: ly.getBoundingClientRect().height }; sp.classList.add('on'); });
  sp.addEventListener('pointermove', (e) => {
    if (!d) return;
    st.layH = Math.round(Math.max(170, Math.min(side.clientHeight - 130, d.h - (e.clientY - d.y))));
    apply();
  });
  const end = () => { if (!d) return; d = null; sp.classList.remove('on'); save(); };
  sp.addEventListener('pointerup', end); sp.addEventListener('pointercancel', end);
  sp.addEventListener('dblclick', () => { st.layH = 0; apply(); save(); });
  // iPad: แตะสองทีไม่ส่ง dblclick เสมอไป — นับเอง
  let tap = 0;
  sp.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') return; const now = performance.now(); if (now - tap < 350) { st.layH = 0; apply(); save(); tap = 0; } else tap = now; });
  apply();
}
/** เปลี่ยนเครื่องมือ */
function fitSetTool(t) {
  if (!TOOL_HINT[t] || t === st.tool) return;
  st.tool = t; lsDrag = null; fitDrag = null; cv.style.cursor = '';
  save(); fitSync(); lsAutoWhole();
}
$('tools').addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (b) fitSetTool(b.dataset.tool); });
{
  const peek = (on) => (e) => { if (on && e.button > 0) return; fitPeek = on; $('peekBtn').classList.toggle('on', on); };
  $('peekBtn').addEventListener('pointerdown', peek(true));
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) $('peekBtn').addEventListener(ev, peek(false));
  $('peekBtn').addEventListener('contextmenu', (e) => e.preventDefault());   // กดค้างบนมือถือ ไม่เด้งเมนู
}
// ── แตะ/ลากบนจอ: แตะจุดสี = เลือกชิ้น · ลากนิ้วเดียว = ย้ายชิ้นที่เลือก (ลากตรงไหนก็ได้) · แถวล่าง = เลือกเฟรม ──
// ซูม: สองนิ้ว = หยิกซูม + ลากเลื่อนจอ · ลูกกลิ้งเมาส์ = ซูมรอบเมาส์ · คลิกขวา/ปุ่มกลางลาก หรือ Space ค้างแล้วลาก = เลื่อนจอ
const fitXYof = (e) => { const r = cv.getBoundingClientRect(), k = cv.width / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
const fitPtr = new Map();   // นิ้ว/เมาส์ที่กดอยู่บนจอ → จุดล่าสุด (พิกเซลผ้าใบ)
let fitDrag = null, fitPinch = null, fitPanD = null, fitSpace = false, fitHold = false, fitRC = null, fitLP = null;   // fitRC = คลิกขวาค้าง (ยังไม่ลาก = เปิดเมนูตอนปล่อย) · fitLP = กดค้างด้วยนิ้ว   // fitHold = นิ้วที่เหลือหลังหยิก (ไม่ลากชิ้น)
/** กรอบของชิ้นที่เลือกบนจอ (จากเฟรมที่เพิ่งวาด): มุม 4 · กลางขอบ 4 (บน ขวา ล่าง ซ้าย) · กลาง · ปุ่มหมุน · กว้าง/สูงบนจอ */
function fitBoxOf() {
  if (!curPiece()) return null;   // ชั้นที่เลือกไม่ใช่ชิ้นชุด (ย้ายไม่ได้)
  const pr = fitProbe[st.fitPiece];
  if (!pr?.M || !pr.box) return null;
  const S = pr.m.multiply(new DOMMatrix(pr.M)), [x0, y0, x1, y1] = pr.box;
  const P = (x, y) => { const q = S.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; };
  const corners = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  const edges = [P((x0 + x1) / 2, y0), P(x1, (y0 + y1) / 2), P((x0 + x1) / 2, y1), P(x0, (y0 + y1) / 2)];
  const ctr = P((x0 + x1) / 2, (y0 + y1) / 2), top = edges[0];
  const ux = top[0] - ctr[0], uy = top[1] - ctr[1], L = Math.hypot(ux, uy) || 1, off = 30 * fitLay.dpr;
  const W = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]), H = Math.hypot(corners[3][0] - corners[0][0], corners[3][1] - corners[0][1]);
  return { S, m: pr.m, box: pr.box, corners, edges, ctr, rot: [top[0] + (ux / L) * off, top[1] + (uy / L) * off], W, H };
}
const FIT_R = 15;   // ระยะแตะจุดบนกรอบ (พิกเซล CSS) — เมาส์
// iPad / จอสัมผัส (ผู้ใช้ 13 ธ.ค. "ปรับให้ใช้บน iPad"): นิ้วใหญ่กว่าเมาส์ → จุดจับกว้างขึ้นตามอุปกรณ์ที่แตะล่าสุด (Apple Pencil แม่นกว่านิ้ว)
let fitPT = matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';
const fitR = () => (fitPT === 'touch' ? 24 : fitPT === 'pen' ? 18 : FIT_R);
const fitBigCorner = (b, R) => Math.max(b.W, b.H) > R * 2.4;   // กรอบเล็กมาก = ไม่มีจุดมุม (ซูมเข้าก่อน) กันแย่งกับ ✥
const fitBigEdge = (b, R, j) => (j % 2 ? b.H : b.W) > R * 3.2;
/** แตะตรงไหน: rot · corner i · edge j · move (✥) · dot (จุดสีชิ้นอื่น) · pan (ที่ว่าง = เลื่อนจอ) */
// ══ คลิกเลือกชิ้นจากภาพ (ผู้ใช้ 14 ธ.ค. "เครื่องมือจัดชิ้น กดคลิกซ้ายเลือกวัตถุนั้น ๆ ได้ แล้วเป็นการเลือกเลเยอร์นั้นด้วย") ══
// ไล่ชั้นจากบนลงล่าง วาดทีละชั้นลงผ้าใบ 3×3 พิกเซลรอบจุดที่คลิก (ตัวแปลงเดียวกับจอ) → ชั้นแรกที่มีเนื้อภาพทึบพอ = ชั้นที่เลือก
//   ผ้าใบเล็ก = ชั้นที่ดัดรูปทำแผ่นพักแค่ 3×3 (เร็ว) · ออร่า/ประกายหน้าสุดเป็นแสงฟุ้งทั้งจอ ไม่นับ (ไม่งั้นแย่งคลิกทุกชั้น)
const FIT_PICK_SKIP = new Set(['aura', 'sparkle']);
const pickCv = document.createElement('canvas');
pickCv.width = pickCv.height = 3;
const pickG = pickCv.getContext('2d', { willReadFrequently: true });
// ชั้นที่มีรอยแก้ (ย้าย/ดัด ยกเนื้อจากที่อื่นมาวาง) ต้องวาดบนผ้าใบเท่าจอ — ผ้าใบเล็กไม่มีเนื้อต้นทางให้ยก
const pickBig = document.createElement('canvas'), pickBG = pickBig.getContext('2d', { willReadFrequently: true });
const PICK_MEMO = { key: '', ly: new Map() };
function fitPickAt(x, y) {
  const L = fitLay, d = L.draw;
  if (!d || y >= L.mainH) return null;
  const V = fitView(L.w, L.mainH), { order } = mojiRunLayers(st.fitFrame), H = Math.round(L.mainH);
  const all = [...Object.keys(LY_NAME), ...Object.keys(lyX())];
  const X = Math.round(x), Y = Math.round(y);
  MOJI_RUN_OUTFIT.on = true;
  for (let i = order.length - 1; i >= 0; i--) {
    const id = order[i];
    if (!lyOk(id) || fitHideSet.has(id) || FIT_PICK_SKIP.has(lyRoot(id)) || (st.lsSolo && id !== st.layer)) continue;
    const big = XID.test(id) || lsHasEdit(st.fitFrame, id), g = big ? pickBG : pickG;
    if (big) {
      // ผลของชั้นนี้ (ความทึบในกรอบเนื้อภาพ) จำไว้ — คลิกครั้งถัดไปไม่ต้องวาดใหม่จนกว่าจะแก้/เปลี่ยนมุมมอง
      const key = [st.fitFrame, L.w, H, V.z, V.ox, V.oy, d.cx, d.gy, d.px, fitT, JSON.stringify(FIT()[st.fitFrame]), JSON.stringify(EDIT()), s2ImgCount()].join('|');
      if (PICK_MEMO.key !== key) { PICK_MEMO.key = key; PICK_MEMO.ly = new Map(); }
      let A = PICK_MEMO.ly.get(id);
      if (!A) {
        if (pickBig.width !== L.w || pickBig.height !== H) { pickBig.width = L.w; pickBig.height = H; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, L.w, H);
        g.setTransform(V.z, 0, 0, V.z, V.ox, V.oy);
        try { fitDraw(g, st.fitFrame, d.cx, d.gy, d.px, fitT, {}, new Set(all.filter((q) => q !== id))); } catch { continue; }
        const im = g.getImageData(0, 0, L.w, H).data;
        let x0 = L.w, y0 = H, x1 = -1, y1 = -1;
        for (let yy = 0; yy < H; yy++) for (let xx = 0, o = yy * L.w * 4 + 3; xx < L.w; xx++, o += 4) if (im[o] > 8) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; y1 = yy; }
        A = { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, a: null };
        if (x1 >= 0) { A.a = new Uint8Array(A.w * A.h); for (let yy = 0; yy < A.h; yy++) for (let xx = 0; xx < A.w; xx++) A.a[yy * A.w + xx] = im[((yy + y0) * L.w + xx + x0) * 4 + 3]; }
        PICK_MEMO.ly.set(id, A);
      }
      const al = (xx, yy) => { xx -= A.x0; yy -= A.y0; return A.a && xx >= 0 && yy >= 0 && xx < A.w && yy < A.h ? A.a[yy * A.w + xx] : 0; };
      let ring = 0;
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) ring = Math.max(ring, al(X + dx, Y + dy));
      if (al(X, Y) > 60 || ring > 140) return id;
      continue;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(V.z, 0, 0, V.z, big ? V.ox : V.ox - X + 1, big ? V.oy : V.oy - Y + 1);
    try { fitDraw(g, st.fitFrame, d.cx, d.gy, d.px, fitT, {}, new Set(all.filter((q) => q !== id))); } catch { continue; }
    const px = g.getImageData(big ? X - 1 : 0, big ? Y - 1 : 0, 3, 3).data;
    if (px[19] > 60 || Math.max(px[3], px[7], px[11], px[15], px[23], px[27], px[31], px[35]) > 140) return id;   // กลาง หรือรอบ ๆ ทึบชัด
  }
  return null;
}
/** คลิก (ไม่ลาก) บนภาพด้วยเครื่องมือจัดชิ้น = เลือกชั้นใต้นิ้ว (ไม่ซูมตาม) */
function fitPickClick(x, y) {
  const id = fitPickAt(x, y);
  if (!id) return;
  if (id !== st.layer || lySel.size > 1) { lySel = new Set([id]); lyAnchor = id; fitSetLayer(id, false); fitLayersUI(true); }
  fitMsg(`เลือก "${lyName(id)}"` + (LY_PIECE[id] ? '' : ' (ส่วนตัวแมว — ย้ายด้วยจุดสีของท่า หรือแก้ด้วย ➰)'));
}
function fitHitAt(x, y) {
  if (!st.fitHand || fitPeek) return { op: 'pan' };
  const R = fitR() * fitLay.dpr, dist = (p) => Math.hypot(p[0] - x, p[1] - y), b = fitBoxOf();
  if (b) {
    if (dist(b.rot) < R) return { op: 'rot' };
    if (dist(b.ctr) < R * 1.15) return { op: 'move' };
    if (fitBigCorner(b, R)) for (let i = 0; i < 4; i++) if (dist(b.corners[i]) < R) return { op: 'corner', i };
    for (let j = 0; j < 4; j++) if (fitBigEdge(b, R, j) && dist(b.edges[j]) < R) return { op: 'edge', j };
  }
  let best = null, bd = 22 * fitLay.dpr;
  for (const [id, hd] of Object.entries(fitHandles)) {
    if (!hd.vis) continue;
    const d = dist([hd.x, hd.y]);
    if (d < bd) { bd = d; best = id; }
  }
  return best ? { op: 'dot', id: best } : { op: 'pan' };
}
/** วาดกรอบจับของชิ้นที่เลือก */
function fitDrawBox(c, b, pc, dpr) {
  const R = fitR() * dpr, col = pc.col;
  c.save();
  c.beginPath(); b.corners.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
  c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  c.setLineDash([6 * dpr, 4 * dpr]); c.lineWidth = 1.6 * dpr; c.strokeStyle = col; c.stroke(); c.setLineDash([]);
  // ปุ่มหมุน (วงกลม ↻ นอกขอบบน)
  c.beginPath(); c.moveTo(b.edges[0][0], b.edges[0][1]); c.lineTo(b.rot[0], b.rot[1]); c.lineWidth = 1.5 * dpr; c.strokeStyle = col; c.stroke();
  const knob = (p, r, fill) => { c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = col; c.stroke(); };
  knob(b.rot, 9 * dpr, '#fff');
  c.font = `700 ${Math.round(12 * dpr)}px Mitr, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
  c.fillText('↻', b.rot[0], b.rot[1] + 0.5 * dpr);
  // จุดกลางขอบ (ยืดด้านเดียว) · จุดมุม (ขยายเข้าหามุม)
  b.edges.forEach((p, j) => { if (fitBigEdge(b, R, j)) knob(p, 4.5 * dpr, '#fff'); });
  if (fitBigCorner(b, R)) for (const p of b.corners) { c.beginPath(); c.rect(p[0] - 5.5 * dpr, p[1] - 5.5 * dpr, 11 * dpr, 11 * dpr); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = col; c.stroke(); }
  // ✥ ย้ายชิ้น (กลางกรอบ)
  knob(b.ctr, 11 * dpr, col);
  c.fillStyle = '#fff'; c.font = `700 ${Math.round(13 * dpr)}px Mitr, sans-serif`; c.fillText('✥', b.ctr[0], b.ctr[1] + 0.5 * dpr);
  // ชื่อชิ้น เหนือปุ่มหมุน
  c.font = `600 ${Math.round(11.5 * dpr)}px Mitr, sans-serif`;
  const tw = c.measureText(pc.name).width + 14 * dpr, th = 20 * dpr, lx = b.rot[0], ly = b.rot[1] - 12 * dpr - th / 2 - 2 * dpr;
  c.beginPath(); c.roundRect(lx - tw / 2, ly - th / 2, tw, th, th / 2); c.fillStyle = col; c.fill();
  c.fillStyle = '#fff'; c.fillText(pc.name, lx, ly + 1 * dpr);
  c.restore();
}
const FIT_CUR = { rot: 'crosshair', move: 'move', dot: 'pointer' };
function fitCursor(h) {
  if (h.op === 'pan') return fitZ.z > 1.001 ? 'grab' : 'default';
  if (h.op === 'corner' || h.op === 'edge') {
    const b = fitBoxOf(), p = h.op === 'corner' ? b.corners[h.i] : b.edges[h.j], dx = p[0] - b.ctr[0], dy = p[1] - b.ctr[1];
    if (h.op === 'edge') return Math.abs(dx) > Math.abs(dy) ? 'ew-resize' : 'ns-resize';
    return dx * dy > 0 ? 'nwse-resize' : 'nesw-resize';
  }
  return FIT_CUR[h.op] || 'default';
}
/** มีจุดจับ (มุม/ขอบ/หมุน/จุดตาข่าย) ใต้นิ้วไหม — ล้นลงแถวเฟรมก็ยังจับได้ (จุดจับมาก่อนการเลือกเฟรม) */
function fitGripAt(x, y) {
  if (fitPeek) return false;
  if (st.tool === 'lasso') {
    if (st.lsMode !== 'xf') { const W = lsWarpUI(), h = W && lsWarpHit(W, x, y); return !!h && h.op !== 'all'; }
    const b = lsBoxOf(), h = b && lsHit(b, x, y);
    return !!h && h.op !== 'move';
  }
  if (st.tool === 'move' && st.fitHand) { const h = fitHitAt(x, y); return h.op === 'rot' || h.op === 'corner' || h.op === 'edge'; }
  return false;
}
cv.addEventListener('pointerdown', (e) => {
  fitPT = e.pointerType || 'mouse';
  const [x, y] = fitXYof(e);
  fitPtr.set(e.pointerId, [x, y]);
  ctxHide();
  fitRC = e.button === 2 ? { id: e.pointerId, cx: e.clientX, cy: e.clientY } : null;
  clearTimeout(fitLP?.t); fitLP = null;
  if (e.pointerType === 'touch' && fitPtr.size === 1 && (st.tool === 'lasso' || st.tool === 'move')) {
    fitLP = { id: e.pointerId, cx: e.clientX, cy: e.clientY, t: setTimeout(() => {
      // กดค้างนิ่ง ๆ = เมนู (ยกเลิกเส้น/การลากที่ยังไม่ได้ขยับ)
      const L = fitLP; fitLP = null;
      if (!L || fitPtr.size !== 1 || fitDrag?.cp || lsDrag?.cp) return;
      if (lsDrag?.kind === 'draw' && lsDrag.pts.length > 4) return;
      lsDrag = null; fitDrag = null; fitPanD = null;
      ctxCanvas(L.cx, L.cy);
    }, 550) };
  }
  cv.setPointerCapture?.(e.pointerId);
  if (fitPtr.size >= 2) {
    if (fitPtr.size > 2 || fitPinch) return;
    // นิ้วที่สองลง = หยิกซูม — ยกเลิกการแก้ชิ้นของนิ้วแรก (ขยับไปแล้ว = คืนที่เดิม)
    if (fitDrag?.cp) { const s = fitHist.pop(); if (s) { fitRestore(s); fitTouched(); } }
    if (lsDrag) lsCancel();   // แลสโซ่: เส้นที่ลากค้าง/แปรง/การย้าย ยกเลิก (คืนที่เดิม)
    fitDrag = null; fitPanD = null; fitZT = null;
    const [a, b] = [...fitPtr.values()], V = fitView(fitLay.w, fitLay.mainH), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    fitPinch = { d0: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z0: V.z, wx: (mx - V.ox) / V.z, wy: (my - V.oy) / V.z };
    e.preventDefault();
    return;
  }
  fitHold = false;
  if (y >= fitLay.mainH && !fitGripAt(x, y)) { const c = fitCells.find(([x0, , cw]) => x >= x0 && x < x0 + cw); if (c) fitSetFrame(c[4]); return; }
  const B = fitLay.box;
  if (B && x >= B[0] && x <= B[0] + B[2] && y >= B[1] && y <= B[1] + B[3]) return;   // กล่องตอนวิ่งจริง
  e.preventDefault();
  // ที่ว่าง (หรือคลิกขวา/ปุ่มกลาง/Space) = เลื่อนจอ — ไม่ลากเสื้อผ้า · ชิ้นขยับได้จากจุดบนกรอบ/✥/จุดสีเท่านั้น
  if (isLs() && !fitSpace && e.button !== 1 && e.button !== 2 && !fitPeek) { lsDown(e, x, y); return; }   // ➰ แลสโซ่
  const hit = fitSpace || st.tool === 'pan' || e.button === 1 || e.button === 2 ? { op: 'pan' } : fitHitAt(x, y);
  if (hit.op === 'pan') {
    // จัดชิ้น + คลิกซ้าย/แตะ ที่ไม่ใช่จุดจับ: ปล่อยโดยไม่ลาก = เลือกชิ้นใต้นิ้ว · ลาก = เลื่อนจอเหมือนเดิม
    const pick = st.tool === 'move' && !fitSpace && e.button === 0 && !fitPeek ? [x, y, e.clientX, e.clientY] : null;
    fitPanD = { id: e.pointerId, last: [x, y], pick }; cv.style.cursor = 'grabbing'; return;
  }
  if (hit.op === 'dot' && hit.id !== st.fitPiece) fitSetPiece(hit.id);
  if (hit.op === 'move' || hit.op === 'dot') {
    const hd = fitHandles[st.fitPiece];
    if (!hd || !curPiece()) return;
    const inv = hd.m.inverse();
    fitDrag = { id: e.pointerId, op: 'move', inv, last: inv.transformPoint(new DOMPoint(x, y)), cp: false, pt: [x, y] };
    return;
  }
  const b = fitBoxOf();
  if (!b) return;
  fitDrag = { id: e.pointerId, op: hit.op, i: hit.i, j: hit.j, start: [x, y], pt: [x, y], b, snap: fitSnap(), cp: false };
});
cv.addEventListener('pointermove', (e) => {
  const [x, y] = fitXYof(e);
  if (e.pointerType === 'mouse' || e.pointerType === 'pen') lsHover = y < fitLay.mainH ? [x, y] : null;   // วงแปรงตามเมาส์ / Apple Pencil ลอยเหนือจอ
  if (!fitPtr.has(e.pointerId)) {
    if (!fitPtr.size && e.pointerType === 'mouse' && y >= fitLay.mainH) cv.style.cursor = fitGripAt(x, y) ? (isLs() ? lsCursor(x, y) : fitCursor(fitHitAt(x, y))) : 'pointer';
    if (!fitPtr.size && e.pointerType === 'mouse' && y < fitLay.mainH) cv.style.cursor = fitSpace || st.tool === 'pan' ? 'grab' : isLs() ? lsCursor(x, y) : fitCursor(fitHitAt(x, y));
    return;
  }
  fitPtr.set(e.pointerId, [x, y]);
  if (fitRC?.id === e.pointerId && Math.hypot(e.clientX - fitRC.cx, e.clientY - fitRC.cy) > 4) fitRC = null;   // ลากแล้ว = เลื่อนจอ ไม่เปิดเมนู
  if (fitLP?.id === e.pointerId && Math.hypot(e.clientX - fitLP.cx, e.clientY - fitLP.cy) > 8) { clearTimeout(fitLP.t); fitLP = null; }
  if (fitPinch) {
    if (fitPtr.size < 2) return;
    const [a, b] = [...fitPtr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
    fitZoomPin(fitPinch.z0 * (d / fitPinch.d0), fitPinch.wx, fitPinch.wy, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);   // จุดใต้กลางสองนิ้วตามนิ้วไป
    return;
  }
  if (fitPanD && e.pointerId === fitPanD.id) { fitPanBy(x - fitPanD.last[0], y - fitPanD.last[1]); fitPanD.last = [x, y]; return; }
  if (lsDrag && e.pointerId === lsDrag.id) { if (!fitHold) lsMove(e, x, y); return; }
  if (!fitDrag || e.pointerId !== fitDrag.id || fitHold) return;
  const fine = st.fitFine ? 0.25 : 1;   // 🐢 ละเอียด: นิ้วไป 4 ส่วน ชิ้นไป 1 ส่วน
  fitDrag.pt = [x, y];
  if (fitDrag.op !== 'move') {
    const [sx0, sy0] = fitDrag.start;
    if (!fitDrag.cp) { if (Math.hypot(x - sx0, y - sy0) < 2) return; fitCheckpoint(true); fitDrag.cp = true; }
    fitBoxOp(fitDrag, sx0 + (x - sx0) * fine, sy0 + (y - sy0) * fine, e.shiftKey, e.altKey);
    return;
  }
  const q = fitDrag.inv.transformPoint(new DOMPoint(x, y)), d = [(q.x - fitDrag.last.x) * fine, (q.y - fitDrag.last.y) * fine];
  fitDrag.last = q;
  if (!d[0] && !d[1]) return;
  if (!fitDrag.cp) { fitCheckpoint(true); fitDrag.cp = true; }
  fitApply((o, kind) => fitAdd(o, kind, 'xy', d));
});
const fitUp = (e) => {
  if (!fitPtr.has(e.pointerId)) return;
  fitPtr.delete(e.pointerId);
  if (fitLP?.id === e.pointerId) { clearTimeout(fitLP.t); fitLP = null; }
  if (fitRC?.id === e.pointerId) { const R = fitRC; fitRC = null; if (e.type === 'pointerup') ctxCanvas(R.cx, R.cy); }
  if (fitPinch && fitPtr.size < 2) { fitPinch = null; fitHold = fitPtr.size > 0; }
  if (fitPanD?.id === e.pointerId) {
    const pk = fitPanD.pick;
    fitPanD = null; cv.style.cursor = '';
    if (pk && e.type === 'pointerup' && Math.hypot(e.clientX - pk[2], e.clientY - pk[3]) <= 5) fitPickClick(pk[0], pk[1]);
  }
  if (fitDrag?.id === e.pointerId) fitDrag = null;
  if (lsDrag?.id === e.pointerId) lsUp();
  if (!fitPtr.size) fitHold = false;
};
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, fitUp);
cv.addEventListener('wheel', (e) => {
  const [x, y] = fitXYof(e);
  if (y >= fitLay.mainH) return;
  e.preventDefault();
  const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
  fitZoomAt(x, y, fitZ.z * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0022)));   // ctrlKey = หยิกบนทัชแพด
}, { passive: false });
cv.addEventListener('contextmenu', (e) => { e.preventDefault(); });   // คลิกขวาลาก = เลื่อนจอ
window.addEventListener('keyup', (e) => { if (e.code === 'Space') { fitSpace = false; cv.style.cursor = ''; } });
window.addEventListener('blur', () => { fitSpace = false; });
$('fitZoomIn').onclick = () => fitZoomBtn(1);
$('fitZoomOut').onclick = () => fitZoomBtn(-1);
$('fitZoomFit').onclick = () => fitZoomBtn(0);
// ══ ➰ แลสโซ่: ลากเส้นล้อมรอบส่วนของชั้นเดียว แล้วย้าย/ย่อขยาย/หมุน/ระบายสี/ลบ — ชั้นอื่นไม่โดน (ผู้ใช้ 13 ธ.ค. 2026) ══
// การแก้ = MOJI_RUN_EDIT.sweet ก้อนเดียวกับที่ตัววาดของเกมอ่าน (cat2.js → src/render/layer-edit.js) · 💾 เขียน src/render/moji-run-edit.js
// พิกัดแก้: ชิ้นชุด = พิกัดในตัวชิ้น (mojiRunEditSpace) · ส่วนตัวแมว/ออร่า/ประกาย = พิกัดจังหวะ
//   จอ ← พิกัดแก้ = ตัวแปลงของชั้นตอนวาดจริง (fitProbe.$ly จาก drawMojiRun/drawMojiJump) × พิกัดแก้ — ไม่มีสูตรวางชั้นของหน้านี้เอง
const EDIT = () => MOJI_RUN_EDIT.sweet || (MOJI_RUN_EDIT.sweet = {});
let EDIT_SAVED = clone(EDIT());
const LS_DRAFT = 'runlab.edit.v1';
let lsSel = null, lsDrag = null, lsHover = null, lsPosted = null, lsSig = '';
const PIECE_LY = { hat: 'hat', ear: 'earBow', body: 'bodice', bow: 'bow', collar: 'neck', skirt: 'skirt', armF: 'sleeveF', armB: 'sleeveB', wand: 'wand', tail: 'tailBow', footN: 'cuffN', footF: 'cuffF' };
if (!lyOk(st.layer)) st.layer = PIECE_LY[st.fitPiece] || 'skirt';
st.layer = lyForFrame(st.layer, fitFr(st.fitFrame).id);
if (LY_PIECE[st.layer]) st.fitPiece = LY_PIECE[st.layer];
const lsHitCtx = document.createElement('canvas').getContext('2d');   // ตรวจจุดในเส้น (ตัวแปลงตั้งต้นเสมอ)
const lsScopeNow = () => (st.lsScope === 'all' && mojiRunEditShared(st.layer) ? 'all' : 'one');
const lsBucket = () => (lsScopeNow() === 'all' ? '*' : st.fitFrame);
/** รายการขั้นการแก้ของชั้นที่เลือก (make = สร้างถ้ายังไม่มี) */
function lsList(make) {
  const E = EDIT(), k = lsBucket(), id = st.layer;
  if (!make) return E[k]?.[id] || null;
  return ((E[k] ||= {})[id] ||= []);
}
// ป้ายคัดลอกเป็นชั้นใหม่ (tag) ไม่นับเป็นรอยแก้ — ภาพชั้นนี้เหมือนเดิม
const lsHasEdit = (f, id) => [EDIT()[f]?.[id], mojiRunEditShared(id) ? EDIT()['*']?.[id] : null].some((L) => L?.some((o) => o.k !== 'tag'));
function lsDirtyCount() {
  const a = EDIT(), b = EDIT_SAVED, keys = new Set();
  for (const d of [a, b]) for (const f of Object.keys(d || {})) for (const id of Object.keys(d[f] || {})) keys.add(f + '|' + id);
  let n = 0;
  for (const k of keys) { const [f, id] = k.split('|'); if (JSON.stringify(a[f]?.[id] || []) !== JSON.stringify(b?.[f]?.[id] || [])) n++; }
  return n;
}
/** จอ (พิกเซลผ้าใบ) ← พิกัดแก้ ของชั้นที่เลือก จากเฟรมที่เพิ่งวาด · ชั้นซ่อนอยู่ = null */
function lsSpace(id = st.layer) {
  const ly = fitProbe.$ly?.[id];
  if (!ly) return null;
  const M = mojiRunEditSpace(st.fitFrame, id);
  return M ? ly.multiply(new DOMMatrix(M)) : DOMMatrix.fromMatrix(ly);
}
// ══ แก้หลายชั้นพร้อมกัน (ผู้ใช้ 13 ธ.ค. "รวมกลุ่มแล้ว ครอบเลือกเพื่อขยายหรือลาก อยากให้ทั้งกลุ่มโดนไปด้วย") ══
// เลือกหลายชั้นอยู่ (กดหัวกลุ่ม = ทั้งกลุ่ม · Shift/Ctrl) → แลสโซ่ที่ลากบนชั้นหลัก (st.layer) ใส่ขั้นเดียวกันให้ทุกชั้นที่เลือก
//   ชั้นละพิกัดแก้ของตัวเอง: C = พิกัดแก้ชั้นหลัก → จอ → พิกัดแก้ชั้นนั้น (คิดตอนเริ่มขั้น) · เส้น = C·เส้น · ตัวแปลง = C·m·C⁻¹
//   → บนจอทุกชั้นขยับ/ย่อ/หมุนไปด้วยกันพอดี · ชั้นที่ซ่อนอยู่ไม่โดน
/** ชั้นอื่นที่แก้ไปด้วย [{ id, key, C }] */
function lsMates() {
  if (lySel.size < 2 || !lySel.has(st.layer)) return [];
  const S = lsSpace();
  if (!S) return [];
  const out = [];
  for (const id of lySel) {
    if (id === st.layer || !lyOk(id) || fitHideSet.has(id)) continue;
    const T = lsSpace(id);
    if (T) out.push({ id, key: lyBucketOf(id), C: T.inverse().multiply(S) });
  }
  return out;
}
const lsListOf = (id, key) => { const E = EDIT(); return ((E[key] ||= {})[id] ||= []); };
/** ใส่ขั้นให้ชั้นอื่นที่เลือก (mk(C) → ขั้นของชั้นนั้น · null = ข้าม) · คืนรายการ (เก็บใน sel.mates ถ้าเป็นขั้นที่ยังลากต่อ) */
function lsMatesPush(mk) {
  const out = [];
  for (const t of lsMates()) { const op = mk(t.C); if (op) { lsListOf(t.id, t.key).push(op); out.push({ ...t, op }); } }
  return out;
}
/** ตั้งตัวแปลงของขั้น xf ที่ยกอยู่ (ชั้นหลัก + ชั้นที่แก้ไปด้วย) */
function lsSetM(sel, m) {
  sel.op.m = mArr(m);
  for (const t of sel.mates || []) if (t.op.k === 'xf') t.op.m = mArr(t.C.multiply(m).multiply(t.C.inverse()));
}
/** ตั้งจุดควบคุมของขั้นดัดรูปที่ยกอยู่ */
function lsSetQ(sel, q) {
  sel.op.q = q;
  for (const t of sel.mates || []) if (t.op.k === 'warp') t.op.q = lsMap(t.C, q);
}
/** ดัดรูปแปลงไปชั้นอื่นได้เมื่อแกนตรงกัน (เลื่อน + ย่อขยาย ไม่หมุน/กลับด้าน) — กรอบดัดต้องเป็นสี่เหลี่ยมตรงในพิกัดแก้ของทุกชั้น */
const lsAxisOk = (C) => C.a > 0 && C.d > 0 && Math.abs(C.b) + Math.abs(C.c) < 1e-4 * (C.a + C.d);
const mPt = (m, x, y) => { const q = m.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; };
const mArr = (m) => [m.a, m.b, m.c, m.d, m.e, m.f];
const lsMat = (sel) => (sel.op?.k === 'xf' ? new DOMMatrix(sel.op.m) : new DOMMatrix());
const lsMap = (m, p) => { const o = []; for (let i = 0; i + 1 < p.length; i += 2) o.push(...mPt(m, p[i], p[i + 1])); return o; };
/** เส้นของส่วนที่เลือกหลังแปลง (พิกัดแก้) — ดัดรูปใช้ warpFn ตัวเดียวกับตัววาด */
function lsShape(sel) {
  if (!sel.op) return sel.poly;
  if (sel.op.k !== 'warp') return lsMap(lsMat(sel), sel.poly);
  const F = warpFn(sel.op), o = [];
  for (let i = 0; i + 1 < sel.poly.length; i += 2) o.push(...warpPoint(sel.op, F, sel.poly[i], sel.poly[i + 1]));
  return o;
}
function lsBBox(p) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
  return [x0, y0, x1, y1];
}
/** ลดจำนวนจุด (เส้นยาวมาก) ให้ไม่เกิน max ตัวเลข */
function lsThin(p, max) {
  if (p.length <= max) return p;
  const step = Math.ceil(p.length / 2 / (max / 2)), o = [];
  for (let i = 0; i < p.length; i += 2 * step) o.push(p[i], p[i + 1]);
  if (o[o.length - 2] !== p[p.length - 2]) o.push(p[p.length - 2], p[p.length - 1]);
  return o;
}
/** ส่วนที่เลือกที่ใช้ได้ตอนนี้ (เฟรม ชั้น ขอบเขต ตรงกับที่เลือกอยู่) */
const lsSelNow = () => (lsSel && lsSel.f === st.fitFrame && lsSel.id === st.layer && lsSel.key === lsBucket() ? lsSel : null);
/** ปิดการยก/ย้ายที่ค้าง: ส่วนที่เลือกย้ายไปอยู่ที่ใหม่ (ระบาย/ลบ/ย้ายรอบถัดไปทำกับที่ใหม่) */
function lsSeal() { if (lsSel?.op) { lsSel.poly = lsShape(lsSel); lsSel.bb = lsBBox(lsSel.poly); lsSel.op = null; lsSel.mates = null; lsSel.pick = new Set(); } }
/** ยกส่วนที่เลือก (ขั้น xf) — ครั้งแรกที่ย้าย/ย่อ/หมุน/กลับด้าน */
function lsLift() {
  if (lsSel.op && lsSel.op.k !== 'xf') lsSeal();   // ดัดรูปค้างอยู่ = ปิดก่อน แล้วยกส่วนที่ดัดแล้ว
  if (!lsSel.op) {
    lsSel.op = { k: 'xf', p: [...lsSel.poly], m: [1, 0, 0, 1, 0, 0] }; lsList(true).push(lsSel.op);
    const poly = lsSel.poly;
    lsSel.mates = lsMatesPush((C) => ({ k: 'xf', p: lsMap(C, poly), m: [1, 0, 0, 1, 0, 0] }));
  }
  return new DOMMatrix(lsSel.op.m);
}
/** กรอบจับของส่วนที่เลือกบนจอ */
function lsBoxOf() {
  const sel = lsSelNow(), S = sel && lsSpace();
  if (!S) return null;
  const U = S.multiply(lsMat(sel)), [x0, y0, x1, y1] = sel.op?.k === 'warp' ? lsBBox(lsShape(sel)) : sel.bb, P = (x, y) => mPt(U, x, y);
  const corners = [P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)];
  const edges = [P((x0 + x1) / 2, y0), P(x1, (y0 + y1) / 2), P((x0 + x1) / 2, y1), P(x0, (y0 + y1) / 2)];
  const ctr = P((x0 + x1) / 2, (y0 + y1) / 2), top = edges[0];
  // ปุ่มหมุนออกนอกขอบด้านบนของจอเสมอ (ชิ้นกลับด้าน/หมุน ขอบ "บน" ของกรอบอาจอยู่ล่าง)
  let ux = top[0] - ctr[0], uy = top[1] - ctr[1];
  const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const off = 28 * fitLay.dpr, rot = [top[0] + ux * off, top[1] + uy * off];
  const W = Math.hypot(corners[1][0] - corners[0][0], corners[1][1] - corners[0][1]), H = Math.hypot(corners[3][0] - corners[0][0], corners[3][1] - corners[0][1]);
  return { S, U, corners, edges, ctr, rot, W, H, scr: lsMap(S, lsShape(sel)) };
}
function lsInside(b, x, y) {
  const p = new Path2D(), s = b.scr;
  for (let i = 0; i + 1 < s.length; i += 2) (i ? p.lineTo(s[i], s[i + 1]) : p.moveTo(s[i], s[i + 1]));
  p.closePath();
  if (lsHitCtx.isPointInPath(p, x, y)) return true;
  // ในกรอบ (ส่วนที่เลือกบาง ๆ จับยาก) ก็ลากย้ายได้
  const q = new Path2D(); b.corners.forEach((c, i) => (i ? q.lineTo(c[0], c[1]) : q.moveTo(c[0], c[1]))); q.closePath();
  return lsHitCtx.isPointInPath(q, x, y);
}
/** จุดบนกรอบใต้นิ้ว: rot · corner i · edge j · move */
function lsHit(b, x, y) {
  const R = fitR() * fitLay.dpr, dist = (p) => Math.hypot(p[0] - x, p[1] - y);
  if (dist(b.rot) < R) return { op: 'rot' };
  if (Math.max(b.W, b.H) > R * 2.4) for (let i = 0; i < 4; i++) if (dist(b.corners[i]) < R) return { op: 'corner', i };
  for (let j = 0; j < 4; j++) if ((j % 2 ? b.H : b.W) > R * 3.2 && dist(b.edges[j]) < R) return { op: 'edge', j };
  return lsInside(b, x, y) ? { op: 'move' } : null;
}
function lsCursor(x, y) {
  if (st.tool !== 'lasso') return 'none';   // วงแปรงวาดเอง
  if (st.lsMode !== 'xf') { const W = lsWarpUI(), h = W && lsWarpHit(W, x, y); return !h ? 'crosshair' : h.op === 'all' ? 'move' : 'pointer'; }
  const b = lsBoxOf(), h = b && lsHit(b, x, y);
  if (!h) return 'crosshair';
  if (h.op === 'move') return 'move';
  if (h.op === 'rot') return 'grab';
  const p = h.op === 'corner' ? b.corners[h.i] : b.edges[h.j], dx = p[0] - b.ctr[0], dy = p[1] - b.ctr[1];
  if (h.op === 'edge') return Math.abs(dx) > Math.abs(dy) ? 'ew-resize' : 'ns-resize';
  return dx * dy > 0 ? 'nwse-resize' : 'nesw-resize';
}
function lsNoLayer() {
  if (mojiRunLayers(st.fitFrame).del.includes(st.layer)) { fitMsg(`ชั้น "${lyName(st.layer)}" ถูกลบออกจาก${fitFr(st.fitFrame).name} — กดคืนที่ "ลบออกจากเฟรมนี้" เหนือรายการเลเยอร์ก่อน`, true); return; }
  fitMsg(fitHideSet.has(st.layer) ? `ชั้น "${lyName(st.layer)}" ซ่อนอยู่ (ปุ่มตาในแผงเลเยอร์) — แสดงก่อนแล้วค่อยแก้` : `ยังไม่เห็นชั้น "${lyName(st.layer)}" บนจอ`, true);
}
function lsDown(e, x, y) {
  const S = lsSpace();
  if (!S) { lsNoLayer(); return; }
  const inv = S.inverse();
  if (st.tool !== 'lasso') {
    // 🖌 / 🧽 — แปรงตัดด้วยส่วนที่เลือก (ไม่ได้เลือก = ทั้งชั้น) · ขนาดแปรงคิดเป็นพิกเซลจอตอนเริ่มลาก
    fitCheckpoint(true);
    lsSeal();
    const sel = lsSelNow(), k = Math.sqrt(Math.abs(S.a * S.d - S.b * S.c)) || 1;
    const op = { k: 'brush', p: sel ? [...sel.poly] : null, c: st.tool === 'eraser' ? null : st.lsColor, a: st.lsAlpha / 100, w: (st.lsSize * fitLay.dpr) / k, top: st.lsTop ? 1 : 0, s: [mPt(inv, x, y)] };
    lsList(true).push(op);
    lsDrag = { id: e.pointerId, kind: 'brush', op, inv, last: [x, y] };
    fitTouched();
    return;
  }
  if (st.lsMode !== 'xf') {
    const W = lsWarpUI(), h = W && lsWarpHit(W, x, y);
    if (h) {
      const sel = lsSelNow();
      if (h.op === 'node') {
        // เลือกหลายจุด: แตะจุดใหม่ = เพิ่ม · แตะจุดที่เลือกแล้ว (ไม่ลาก) = เอาออก · ลาก = ลากทั้งกลุ่ม
        if (st.lsMulti || e.shiftKey) { if (sel.pick.has(h.k)) h.unpick = true; else sel.pick.add(h.k); }
        else if (!sel.pick.has(h.k)) sel.pick = new Set([h.k]);
      }
      lsDrag = { id: e.pointerId, kind: 'warp', ...h, start: [x, y], pt: [x, y], S: W.S, cp: false };
      return;
    }
  } else {
    const b = lsBoxOf(), h = b && lsHit(b, x, y);
    if (h) { lsDrag = { id: e.pointerId, kind: 'xf', ...h, start: [x, y], pt: [x, y], b, cp: false }; return; }
  }
  lsSel = null;   // ลากนอกส่วนที่เลือก = เริ่มเส้นใหม่
  lsDrag = { id: e.pointerId, kind: 'draw', pts: [x, y], inv };
}
function lsMove(e, x, y) {
  const D = lsDrag, dpr = fitLay.dpr;
  if (D.kind === 'draw') {
    const n = D.pts.length;
    if (Math.hypot(x - D.pts[n - 2], y - D.pts[n - 1]) >= 2 * dpr) D.pts.push(x, y);
    return;
  }
  if (D.kind === 'brush') {
    if (Math.hypot(x - D.last[0], y - D.last[1]) < 1.5 * dpr) return;
    D.last = [x, y];
    D.op.s[0].push(...mPt(D.inv, x, y));
    stripDirty = true;
    return;
  }
  // ย้าย / ย่อขยาย / หมุน — ทำกับตัวแปลง m ของขั้น xf (ลากหลายรอบ = ภาพเกลี่ยครั้งเดียว ไม่เบลอสะสม)
  const sel = lsSelNow();
  if (!sel) { lsDrag = null; return; }
  const fine = st.fitFine ? 0.25 : 1, [sx0, sy0] = D.start;
  D.pt = [x, y];
  if (D.kind === 'warp') {
    // ⬚ / ▦ ลากจุดควบคุม — แก้ q ของขั้นดัดรูปขั้นเดียว (ลากหลายรอบ = ภาพเกลี่ยครั้งเดียว)
    if (!D.cp) {
      if (Math.hypot(x - sx0, y - sy0) < 2) return;
      fitCheckpoint(true);
      D.q0 = [...lsLiftWarp().q];
      D.cp = true;
    }
    const Si = D.S.inverse(), a = mPt(Si, sx0, sy0), b = mPt(Si, sx0 + (x - sx0) * fine, sy0 + (y - sy0) * fine), dx = b[0] - a[0], dy = b[1] - a[1];
    const op = sel.op, q = [...D.q0], idx = lsWarpIdx(op, D);
    for (const k of idx) { q[k * 2] += dx; q[k * 2 + 1] += dy; }
    lsSetQ(sel, q);
    D.info = D.op === 'all' ? 'ย้ายทั้งตาราง' : D.op === 'side' ? 'เลื่อนทั้งด้าน' : idx.length > 1 ? `ดัด ${idx.length} จุด` : st.lsMode === 'persp' ? 'บิดมุม' : 'ดัดจุด';
    stripDirty = true;
    return;
  }
  if (!D.cp) {
    if (Math.hypot(x - sx0, y - sy0) < 2) return;
    fitCheckpoint(true);
    D.m0 = lsLift();
    D.cp = true;
  }
  const px = sx0 + (x - sx0) * fine, py = sy0 + (y - sy0) * fine, S = D.b.S, Si = S.inverse(), m0 = D.m0;
  const [x0, y0, x1, y1] = sel.bb;
  let m;
  if (D.op === 'move') {
    const a = mPt(Si, sx0, sy0), b = mPt(Si, px, py);
    m = new DOMMatrix().translate(b[0] - a[0], b[1] - a[1]).multiply(m0);
    D.info = 'ย้าย';
  } else if (D.op === 'rot') {
    const c = mPt(m0, (x0 + x1) / 2, (y0 + y1) / 2), a = mPt(Si, sx0, sy0), b = mPt(Si, px, py);
    let ang = Math.atan2(b[1] - c[1], b[0] - c[0]) - Math.atan2(a[1] - c[1], a[0] - c[0]);
    ang = Math.atan2(Math.sin(ang), Math.cos(ang));
    if (e.shiftKey) ang = Math.round(ang / (Math.PI / 12)) * (Math.PI / 12);
    m = new DOMMatrix().translate(c[0], c[1]).rotate((ang * 180) / Math.PI).translate(-c[0], -c[1]).multiply(m0);
    // เลขบนจอ: ทิศเดียวกับที่เห็น (ชิ้นกลับด้านอยู่ = มุมในพิกัดแก้กลับทิศ)
    const flip = S.a * S.d - S.b * S.c < 0 ? -1 : 1;
    D.info = `หมุน ${Math.round((flip * ang * 180) / Math.PI)}°`;
  } else {
    // มุม/ขอบ: คิดในพิกัดกรอบเดิม (ก่อน m0) · มุมตรงข้าม/ขอบตรงข้ามอยู่กับที่ (Alt = รอบกลาง)
    const q = mPt(S.multiply(m0).inverse(), px, py), C = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mid = [(x0 + x1) / 2, (y0 + y1) / 2];
    let O, fx = 1, fy = 1;
    const lim = (v) => (Math.abs(v) < 0.04 ? (v < 0 ? -0.04 : 0.04) : v);
    if (D.op === 'corner') {
      const Cn = C[D.i];
      O = !!e.altKey !== !!st.lsMid ? mid : C[(D.i + 2) % 4];   // ◎ จากกลาง (Alt ค้าง = สลับชั่วคราว)
      fx = lim((q[0] - O[0]) / (Cn[0] - O[0] || 1)); fy = lim((q[1] - O[1]) / (Cn[1] - O[1] || 1));
      if (!!st.lsLock !== !!e.shiftKey) {   // 🔒 ล็อกสัดส่วน (Shift ค้าง = สลับชั่วคราว)
        const vx = Cn[0] - O[0], vy = Cn[1] - O[1];
        fx = fy = lim(((q[0] - O[0]) * vx + (q[1] - O[1]) * vy) / (vx * vx + vy * vy || 1));
      }
    } else {
      const j = D.op === 'edge' ? D.j : 0, ax = j % 2 === 1;
      const edgeV = [y0, x1, y1, x0][j], oppV = !!e.altKey !== !!st.lsMid ? (ax ? mid[0] : mid[1]) : [y1, x0, y0, x1][j];
      O = ax ? [oppV, mid[1]] : [mid[0], oppV];
      if (ax) fx = lim((q[0] - oppV) / (edgeV - oppV || 1)); else fy = lim((q[1] - oppV) / (edgeV - oppV || 1));
    }
    m = m0.multiply(new DOMMatrix().translate(O[0], O[1]).scale(fx, fy).translate(-O[0], -O[1]));
    D.info = fx === fy ? `ขนาด ${Math.round(fx * 100)}%` : `กว้าง ${Math.round(fx * 100)}% · สูง ${Math.round(fy * 100)}%`;
  }
  lsSetM(sel, m);
  stripDirty = true;
}
function lsUp() {
  const D = lsDrag;
  lsDrag = null;
  if (!D) return;
  if (D.kind === 'draw') {
    const p = D.pts, b = lsBBox(p), dpr = fitLay.dpr;
    // แตะเฉย ๆ / เส้นสั้นมาก = ยกเลิกการเลือก
    if (p.length < 8 || (b[2] - b[0]) * (b[3] - b[1]) < 36 * dpr * dpr) { lsSel = null; return; }
    const poly = lsThin(lsMap(D.inv, p), 2800);
    lsSel = { f: st.fitFrame, id: st.layer, key: lsBucket(), poly, bb: lsBBox(poly), op: null, pick: new Set() };
    const n = lsMates().length;
    if (n) fitMsg(`แก้พร้อมกัน ${n + 1} ชั้นที่เลือก — ย้าย/ขยาย/หมุน/ลบ/เติมสี โดนทุกชั้น (แตะชั้นเดียวในแผงเลเยอร์ = แก้ชั้นเดียว)`);
    return;
  }
  if (D.kind === 'warp' && D.unpick && !D.cp) lsSel?.pick?.delete(D.k);
  if (D.kind === 'brush') D.op.s[0] = lsThin(D.op.s[0], 5600);
  if (D.kind === 'brush' || D.cp) fitTouched();
}
/** นิ้วที่สองลง (หยิกซูม) = ยกเลิกสิ่งที่ลากค้าง · ที่ขยับไปแล้วคืนที่เดิม */
function lsCancel() {
  const D = lsDrag;
  lsDrag = null;
  if (D && (D.kind === 'brush' || D.cp)) { const s = fitHist.pop(); if (s) { fitRestore(s); fitTouched(); } }
}
/** แปะขั้นการแก้กับส่วนที่เลือก (ลบ/เติมสี) */
function lsNeedSel() {
  if (lsSelNow()) return true;
  fitMsg('ลากเส้นล้อมรอบส่วนที่จะแก้บนจอก่อน (เครื่องมือ ➰ เลือก/ย้าย)', true);
  return false;
}
$('lsCut').onclick = () => {
  if (!lsNeedSel()) return;
  fitCheckpoint(true); lsSeal();
  lsList(true).push({ k: 'cut', p: [...lsSel.poly] });
  const poly = lsSel.poly, n = lsMatesPush((C) => ({ k: 'cut', p: lsMap(C, poly) })).length;
  fitTouched(); fitMsg('ลบส่วนที่เลือกแล้ว' + (n ? ` (${n + 1} ชั้นที่เลือก)` : '') + ' (↶ ย้อนได้)');
};
$('lsFill').onclick = () => {
  if (!lsNeedSel()) return;
  fitCheckpoint(true); lsSeal();
  const fill = (p) => ({ k: 'fill', p, c: st.lsColor, a: st.lsAlpha / 100, top: st.lsTop ? 1 : 0 });
  lsList(true).push(fill([...lsSel.poly]));
  const poly = lsSel.poly, n = lsMatesPush((C) => fill(lsMap(C, poly))).length;
  fitTouched(); fitMsg('เติมสีแล้ว' + (st.lsTop ? ' (เฉพาะบนเนื้อภาพ)' : '') + (n ? ` · ${n + 1} ชั้นที่เลือก` : '') + ' (↶ ย้อนได้)');
};
$('lsFlip').onclick = () => {
  if (!lsNeedSel()) return;
  fitCheckpoint(true);
  const [x0, , x1] = lsSel.bb, cx = (x0 + x1) / 2;
  const m0 = lsLift();   // ต้องยกก่อน (lsSel.op ยังว่างได้)
  lsSetM(lsSel, m0.multiply(new DOMMatrix().translate(cx, 0).scale(-1, 1).translate(-cx, 0)));
  fitTouched();
};
$('lsDrop').onclick = () => { lsSel = null; };
$('lsClear').onclick = () => lyClearEdits(st.layer);
/** ล้างรอยแก้ของชั้น id (ขอบเขตเฟรมตามที่เลือก) — จุดที่แยก/คัดลอกเป็นเลเยอร์ใหม่ยังอยู่ (ไม่งั้นเลเยอร์ที่แยกออกไปหาย) */
function lyClearEdits(id) {
  const k = lyBucketOf(id), L = EDIT()[k]?.[id];
  if (!L?.some((o) => o.k !== 'tag')) { fitMsg(`ชั้น "${lyName(id)}" ยังไม่มีรอยแก้` + (k === '*' ? ' (ทุกเฟรม)' : ' ในเฟรมนี้')); return; }
  fitCheckpoint(true);
  const keep = L.filter((o) => o.x);
  if (keep.length) EDIT()[k][id] = keep; else delete EDIT()[k][id];
  if (!Object.keys(EDIT()[k]).length) delete EDIT()[k];
  if (lsSel?.id === id) lsSel = null;
  fitTouched();
  fitMsg(`ล้างรอยแก้ของ "${lyName(id)}"${k === '*' ? ' (ทุกเฟรม)' : ''} แล้ว${keep.length ? ' · จุดที่แยกเป็นเลเยอร์ใหม่ยังอยู่' : ''} (↶ ย้อนได้)`);
}
/** ขอบเขตการแก้ของชั้น id ตามที่เลือกในแผงแลสโซ่ ('*' = ทุกเฟรม · ชั้นที่แก้ทุกเฟรมไม่ได้ = เฟรมนี้) */
const lyBucketOf = (id) => (st.lsScope === 'all' && mojiRunEditShared(id) ? '*' : st.fitFrame);
$('lsTop').onclick = () => { st.lsTop = !st.lsTop; save(); lsUI(true); };
$('lsColor').oninput = (e) => { st.lsColor = e.target.value; save(); };
$('lsSize').oninput = (e) => { st.lsSize = +e.target.value; save(); lsUI(true); };
$('lsAlpha').oninput = (e) => { st.lsAlpha = +e.target.value; save(); lsUI(true); };
$('lsScope').onclick = (e) => { const b = e.target.closest('[data-ls]'); if (b && !b.disabled) scopeSet(b.dataset.ls); };
/** ชั้นที่ซ่อนตอน "ดูชั้นนี้ชั้นเดียว" */
const lsSoloSet = () => new Set([...Object.keys(LY_NAME), ...Object.keys(lyX())].filter((id) => id !== st.layer));
/** แผงแลสโซ่/แปรง (ขอบเขตเฟรม · สี · ขนาดแปรง · ความเข้ม) */
function lsUI(force) {
  const sig = [st.fitFrame, st.layer, st.lsScope, st.tool, st.lsTop, st.lsSize, st.lsAlpha, st.lsColor, st.lsMode, st.lsLock, st.lsMid, st.lsMulti, st.lsMeshX, st.lsMeshY, st.lsSmooth].join('|');
  if (!force && sig === lsSig) return;
  lsSig = sig;
  const shared = mojiRunEditShared(st.layer);
  for (const b of $('lsScope').children) { b.classList.toggle('on', b.dataset.ls === lsScopeNow()); b.disabled = b.dataset.ls === 'all' && !shared; }
  $('lsScopeNote').textContent = lsScopeNow() === 'all' ? (/^bk/.test(lyRoot(st.layer)) ? 'ชิ้นด้านหลังมีเฉพาะเฟรมตีลังกา 1' : 'รอยแก้ติดไปกับชิ้นนี้ทุกเฟรมที่มีชิ้นนี้ (วิ่ง · กระโดด · ตีลังกา)')
    : 'แก้เฉพาะ ' + fitFr(st.fitFrame).name + (shared ? '' : ' · ส่วนตัวแมว/เอฟเฟกต์แก้ได้ทีละเฟรม');
  $('lsColor').value = st.lsColor;
  $('lsSize').value = String(st.lsSize); $('lsSizeOut').textContent = st.lsSize + ' px';
  $('lsAlpha').value = String(st.lsAlpha); $('lsAlphaOut').textContent = st.lsAlpha + '%';
  $('lsTop').classList.toggle('on', !!st.lsTop);
  document.body.dataset.lsm = st.lsMode;
  for (const b of $('lsMode').children) b.classList.toggle('on', b.dataset.lsm === st.lsMode);
  $('lsModeNote').textContent = { xf: 'ย้าย ย่อ/ขยาย หมุน โดยรักษารูปทรง · ลากมุม (🔒 = ไม่เสียสัดส่วน) หรือพิมพ์ตัวเลขข้างล่าง', persp: 'ลาก 4 มุมบิดระนาบ เหมือนมองจากมุมสูง/ต่ำ/เอียงข้าง · ยังไม่ได้ลากเลือก = ทั้งชั้น', mesh: 'ลากจุดในตารางดัดโค้งเฉพาะจุด · ยังไม่ได้ลากเลือก = ทั้งชั้น' }[st.lsMode];
  $('lsLock').classList.toggle('on', !!st.lsLock);
  $('lsMid').classList.toggle('on', !!st.lsMid);
  $('lsMulti').classList.toggle('on', !!st.lsMulti);
  $('lsMeshX').value = String(st.lsMeshX); $('lsMeshY').value = String(st.lsMeshY);
  $('lsSmooth').value = String(st.lsSmooth); $('lsSmoothOut').textContent = st.lsSmooth + '%';
}
/** คีย์บอร์ดตอนใช้เครื่องมือแลสโซ่/แปรง (คืน true = จัดการแล้ว) — e.code แป้นไทยก็ใช้ได้ */
function lsKeys(e, mv) {
  if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); $('lsCut').click(); return true; }
  if (e.code === 'Escape') { if (!$('ctxMenu').hidden) ctxHide(); else if (lsSel?.pick?.size) lsSel.pick = new Set(); else lsSel = null; return true; }
  if (mv) { e.preventDefault(); lsNudge(mv[0], mv[1], e.shiftKey); return true; }
  return ['BracketLeft', 'BracketRight', 'Minus', 'Equal'].includes(e.code);   // ปุ่มขยับชิ้นชุด — ปิดตอนแลสโซ่ (กันชิ้นขยับโดยไม่ตั้งใจ)
}
// ══ ⬚ มุมมอง / ▦ ตาข่าย (ผู้ใช้ 13 ธ.ค. 2026) — ขั้น warp ใน layer-edit.js (ตัววาดเดียวกับเกม) ══
const PERSP_SIDE = [[0, 1], [1, 3], [2, 3], [0, 2]];   // จุด (เรียงแถว: บนซ้าย บนขวา ล่างซ้าย ล่างขวา) ของขอบ บน ขวา ล่าง ซ้าย
/** ขั้นดัดรูปของส่วนที่เลือก — ยังไม่ได้ลาก = ตารางตรงตามกรอบ (ยังไม่ใส่ในรายการการแก้) */
function lsWarpOp(sel) {
  if (sel.op?.k === 'warp') return sel.op;
  const persp = st.lsMode === 'persp', [x0, y0, x1, y1] = sel.bb, nx = persp ? 1 : st.lsMeshX, ny = persp ? 1 : st.lsMeshY, q = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) q.push(x0 + ((x1 - x0) * i) / nx, y0 + ((y1 - y0) * j) / ny);
  return { k: 'warp', p: [...sel.poly], r: [x0, y0, x1, y1], n: [nx, ny], q, s: st.lsSmooth / 100, v: persp ? 1 : 0 };
}
/** ยกส่วนที่เลือกเป็นขั้นดัดรูป (ครั้งแรกที่ลากจุด) — ขั้นค้างเป็นแบบอื่น = ปิดก่อน */
function lsLiftWarp() {
  const o = lsSel.op;
  if (o && !(o.k === 'warp' && (st.lsMode === 'persp' ? o.v === 1 : o.v === 0 && o.n[0] === st.lsMeshX && o.n[1] === st.lsMeshY))) lsSeal();
  if (!lsSel.op) {
    const op = (lsSel.op = lsWarpOp(lsSel));
    lsList(true).push(op);
    let skip = 0;
    lsSel.mates = lsMatesPush((C) => {
      if (!lsAxisOk(C)) { skip++; return null; }
      const [x0, y0] = mPt(C, op.r[0], op.r[1]), [x1, y1] = mPt(C, op.r[2], op.r[3]);
      return { ...op, p: lsMap(C, op.p), r: [x0, y0, x1, y1], q: lsMap(C, op.q) };
    });
    if (skip) fitMsg(`ดัดรูป ${skip} ชั้นที่เลือกไม่ได้ (ชั้นนั้นหมุน/กลับด้านต่างจาก "${lyName(st.layer)}") — ย้าย/ขยาย/หมุนแบบ ⤢ ปกติได้ทุกชั้น`, true);
  }
  return lsSel.op;
}
/** จุดที่จะขยับตามการลาก */
function lsWarpIdx(op, D) {
  const all = Array.from({ length: op.q.length / 2 }, (_, i) => i);
  if (D.op === 'all') return all;
  if (D.op === 'side') return PERSP_SIDE[D.j];
  return lsSel.pick?.size ? [...lsSel.pick] : [D.k];
}
/** จุดควบคุม/ขอบ/เส้นตารางบนจอ */
function lsWarpUI() {
  const sel = lsSelNow(), S = sel && lsSpace();
  if (!S) return null;
  const op = lsWarpOp(sel), F = warpFn(op), [nx, ny] = op.n, P = (u, v) => mPt(S, ...F(u, v));
  const nodes = [];
  for (let i = 0; i < op.q.length; i += 2) nodes.push(mPt(S, op.q[i], op.q[i + 1]));
  const edges = op.v ? [P(0.5, 0), P(1, 0.5), P(0.5, 1), P(0, 0.5)] : [];
  // เส้นตาราง (มุมมอง: เส้นช่วยทุก ¼) · ขอบนอก
  const N = 24, lines = [], gx = op.v ? 4 : nx, gy = op.v ? 4 : ny;
  for (let i = 0; i <= gx; i++) { const l = []; for (let t = 0; t <= N; t++) l.push(...P(i / gx, t / N)); lines.push(l); }
  for (let j = 0; j <= gy; j++) { const l = []; for (let t = 0; t <= N; t++) l.push(...P(t / N, j / gy)); lines.push(l); }
  const rim = [];
  for (let t = 0; t <= N; t++) rim.push(...P(t / N, 0));
  for (let t = 0; t <= N; t++) rim.push(...P(1, t / N));
  for (let t = N; t >= 0; t--) rim.push(...P(t / N, 1));
  for (let t = N; t >= 0; t--) rim.push(...P(0, t / N));
  return { S, op, sel, nodes, edges, lines, rim, scr: lsMap(S, lsShape(sel)) };
}
function lsWarpHit(W, x, y) {
  const R = fitR() * fitLay.dpr;
  let best = -1, bd = R;
  W.nodes.forEach((p, k) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = k; } });
  if (best >= 0) return { op: 'node', k: best };
  for (let j = 0; j < W.edges.length; j++) if (Math.hypot(W.edges[j][0] - x, W.edges[j][1] - y) < R) return { op: 'side', j };
  const path = (p) => { const q = new Path2D(); for (let i = 0; i + 1 < p.length; i += 2) (i ? q.lineTo(p[i], p[i + 1]) : q.moveTo(p[i], p[i + 1])); q.closePath(); return q; };
  if (lsHitCtx.isPointInPath(path(W.rim), x, y) || lsHitCtx.isPointInPath(path(W.scr), x, y)) return { op: 'all' };
  return null;
}
/** ⬚ เลือกทั้งชั้น: วาดชั้นนี้ชั้นเดียวลงผ้าใบพัก (ไม่ซูม) หากรอบเนื้อภาพ → กรอบในพิกัดแก้ (เผื่อขอบไว้ ผ้าพลิ้วออกนอกกรอบจะไม่โดนตัด) */
function lsLayerRect() {
  const L = fitLay, d = L.draw;
  if (!d || !L.w || !L.mainH) return null;
  const oc = document.createElement('canvas');
  oc.width = L.w; oc.height = Math.round(L.mainH);
  const g = oc.getContext('2d', { willReadFrequently: true }), probe = {};
  MOJI_RUN_OUTFIT.on = true;
  // เลือกหลายชั้น = กรอบครอบทุกชั้นที่แก้ไปด้วย (ทั้งกลุ่ม)
  const keep = new Set([st.layer, ...lsMates().map((t) => t.id)]);
  fitDraw(g, st.fitFrame, d.cx, d.gy, d.px, fitT, probe, new Set([...Object.keys(LY_NAME), ...Object.keys(lyX())].filter((id) => !keep.has(id))));
  const T = probe.$ly?.[st.layer];
  if (!T) return null;
  const px = g.getImageData(0, 0, oc.width, oc.height).data, W = oc.width;
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < oc.height; y++) {
    const row = y * W * 4;
    for (let x = 0; x < W; x++) if (px[row + x * 4 + 3] > 4) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
  }
  if (x1 < 0) return null;
  const M = mojiRunEditSpace(st.fitFrame, st.layer), S = M ? T.multiply(new DOMMatrix(M)) : DOMMatrix.fromMatrix(T), inv = S.inverse();
  const bb = lsBBox([...mPt(inv, x0, y0), ...mPt(inv, x1 + 1, y0), ...mPt(inv, x1 + 1, y1 + 1), ...mPt(inv, x0, y1 + 1)]);
  const padX = (bb[2] - bb[0]) * 0.06 + 2, padY = (bb[3] - bb[1]) * 0.06 + 2;
  return [bb[0] - padX, bb[1] - padY, bb[2] + padX, bb[3] + padY];
}
function lsSelectWhole(quiet) {
  const r = lsLayerRect();
  if (!r) { if (!quiet) lsNoLayer(); return false; }
  const [x0, y0, x1, y1] = r, poly = [x0, y0, x1, y0, x1, y1, x0, y1];
  lsSel = { f: st.fitFrame, id: st.layer, key: lsBucket(), poly, bb: lsBBox(poly), op: null, pick: new Set(), whole: true };
  return true;
}
/** ⬚/▦ ยังไม่ได้ลากเลือก = ใช้ทั้งชั้น (เปลี่ยนแบบ/ชั้น/เฟรม ตอนใช้ ➰) */
function lsAutoWhole() {
  if (st.tool !== 'lasso' || st.lsMode === 'xf' || lsSelNow() || lsDrag) return;
  requestAnimationFrame(() => { if (!lsSelNow()) lsSelectWhole(true); });   // รอเฟรมถัดไป (ชั้น/เฟรมใหม่วาดแล้ว)
}
/** ⤢ ปกติ: ค่าตัวเลขของการแปลง (เลื่อนจุดกลาง · กว้าง/สูง % · หมุน° ทิศตามที่เห็นบนจอ) */
function lsXfVals(sel) {
  const m = lsMat(sel), [x0, y0, x1, y1] = sel.bb, c = [(x0 + x1) / 2, (y0 + y1) / 2], c2 = mPt(m, c[0], c[1]);
  const det = m.a * m.d - m.b * m.c, f = det < 0 ? -1 : 1, sx = f * Math.hypot(m.a, m.b), sy = det / (sx || 1);
  const S = lsSpace(), vf = S && S.a * S.d - S.b * S.c < 0 ? -1 : 1;
  return { x: c2[0] - c[0], y: c2[1] - c[1], w: sx * 100, h: sy * 100, r: (vf * Math.atan2(m.b * f, m.a * f) * 180) / Math.PI, vf, c };
}
function lsXfSet(k, val) {
  const sel = lsSelNow();
  if (!sel || !Number.isFinite(val)) return;
  const v = lsXfVals(sel);
  if (k === 'w' || k === 'h') {
    if (Math.abs(val) < 1) val = val < 0 ? -1 : 1;
    if (st.lsLock) { const o = k === 'w' ? 'h' : 'w', ratio = v[o] / (v[k] || 1); v[o] = val * ratio; }
  }
  v[k] = val;
  fitCheckpoint();
  lsLift();
  const m = new DOMMatrix().translate(v.c[0] + v.x, v.c[1] + v.y).rotate(v.vf * v.r).scale(v.w / 100, v.h / 100).translate(-v.c[0], -v.c[1]);
  lsSetM(sel, m);
  fitTouched();
}
/** เลื่อนส่วนที่เลือกทีละนิด (ลูกศร / ปุ่ม ◀▲▼▶) · ทีละ 1 พิกเซลจอ (Shift 10 · 🐢 ¼) */
function lsNudge(dx, dy, big) {
  const sel = lsSelNow(), S = sel && lsSpace();
  if (!S) return;
  const s = (big ? 10 : 1) * (st.fitFine ? 0.25 : 1) * fitLay.dpr, Si = S.inverse();
  const a = mPt(Si, 0, 0), q = mPt(Si, dx * s, dy * s), ddx = q[0] - a[0], ddy = q[1] - a[1];
  fitCheckpoint();
  if (st.lsMode === 'xf') {
    const m0 = lsLift();
    lsSetM(sel, new DOMMatrix().translate(ddx, ddy).multiply(m0));
  } else {
    const op = lsLiftWarp(), idx = sel.pick?.size ? [...sel.pick] : Array.from({ length: op.q.length / 2 }, (_, i) => i);
    const qq = [...op.q];
    for (const k of idx) { qq[k * 2] += ddx; qq[k * 2 + 1] += ddy; }
    lsSetQ(sel, qq);
  }
  fitTouched();
}
/** ทิ้งการดัดของส่วนที่เลือก (ขั้นที่ยังไม่ปิด) */
function lsWarpDrop() {
  const sel = lsSelNow();
  if (!sel?.op || sel.op.k !== 'warp') { fitMsg('ส่วนนี้ยังไม่ได้ดัด'); return; }
  fitCheckpoint(true);
  const L = lsList(), i = L ? L.indexOf(sel.op) : -1;
  if (i >= 0) L.splice(i, 1);
  for (const t of sel.mates || []) { const M = EDIT()[t.key]?.[t.id], j = M ? M.indexOf(t.op) : -1; if (j >= 0) M.splice(j, 1); }
  sel.op = null; sel.mates = null; sel.pick = new Set();
  fitTouched();
}
function lsModeSet(m) {
  if (!['xf', 'persp', 'mesh'].includes(m) || m === st.lsMode) return;
  lsSeal();
  st.lsMode = m; save(); fitSync();
  lsAutoWhole();
}
$('lsMode').onclick = (e) => { const b = e.target.closest('[data-lsm]'); if (b) lsModeSet(b.dataset.lsm); };
$('lsAll').onclick = () => { if (st.tool !== 'lasso') fitSetTool('lasso'); lsSelectWhole(); };
$('lsLock').onclick = () => { st.lsLock = !st.lsLock; save(); lsUI(true); };
$('lsMid').onclick = () => { st.lsMid = !st.lsMid; save(); lsUI(true); };
// Safari (iPad): หยิกสองนิ้วบนหน้า = ซูมทั้งหน้าเว็บ — กันไว้ ให้หยิกบนจอภาพซูมภาพอย่างเดียว
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
$('lsMulti').onclick = () => { st.lsMulti = !st.lsMulti; save(); lsUI(true); };
$('lsWarpReset').onclick = lsWarpDrop;
$('lsMeshReset').onclick = lsWarpDrop;
for (const id of ['lsMeshX', 'lsMeshY']) {
  $(id).innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}">${n}</option>`).join('');
  $(id).onchange = (e) => { lsSeal(); st[id] = +e.target.value; save(); lsUI(true); };
}
$('lsSmooth').oninput = (e) => {
  st.lsSmooth = +e.target.value; save();
  const op = lsSelNow()?.op;
  if (op?.k === 'warp' && !op.v) { fitCheckpoint(); op.s = st.lsSmooth / 100; for (const t of lsSelNow().mates || []) t.op.s = op.s; fitTouched(); }
  lsUI(true);
};
for (const [id, k] of [['lsNx', 'x'], ['lsNy', 'y'], ['lsNw', 'w'], ['lsNh', 'h'], ['lsNr', 'r']]) $(id).addEventListener('change', (e) => lsXfSet(k, parseFloat(e.target.value)));
$('lsXf').addEventListener('click', (e) => { const b = e.target.closest('[data-nudge]'); if (b) { const [dx, dy] = b.dataset.nudge.split(',').map(Number); lsNudge(dx, dy, e.shiftKey); } });
let lsNumSig = '';
/** ช่องตัวเลข ⤢ ปกติ — ตามส่วนที่เลือก (ไม่ทับช่องที่กำลังพิมพ์) */
function lsNumUI() {
  const sel = st.tool === 'lasso' && st.lsMode === 'xf' ? lsSelNow() : null;
  $('lsXf').classList.toggle('off', !sel);
  const v = sel ? lsXfVals(sel) : null;
  const vals = v ? [v.x, v.y, v.w, v.h, v.r].map((n) => Math.round(n * 10) / 10) : ['', '', '', '', ''];
  const sig = vals.join('|');
  if (sig === lsNumSig) return;
  lsNumSig = sig;
  ['lsNx', 'lsNy', 'lsNw', 'lsNh', 'lsNr'].forEach((id, i) => { if (document.activeElement !== $(id)) $(id).value = String(vals[i]); });
}
/** วาดบนจอ: เส้นที่กำลังลาก · ส่วนที่เลือก (เส้นประวิ่ง) · กรอบจับ · วงแปรง */
function lsDraw(c, dpr) {
  c.save();
  const ant = (p, closed) => {
    c.beginPath();
    for (let i = 0; i + 1 < p.length; i += 2) (i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]));
    if (closed) c.closePath();
    c.setLineDash([]); c.lineWidth = 3 * dpr; c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke();
    c.setLineDash([5 * dpr, 4 * dpr]); c.lineDashOffset = -((performance.now() / 45) % (9 * dpr)); c.lineWidth = 1.5 * dpr; c.strokeStyle = '#3A1640'; c.stroke();
    c.setLineDash([]);
  };
  if (lsDrag?.kind === 'draw') ant(lsDrag.pts, false);
  const W = st.tool === 'lasso' && st.lsMode !== 'xf' ? lsWarpUI() : null;
  if (W) {
    const col = '#FF5C9E';
    ant(W.scr, true);
    c.lineWidth = 1 * dpr; c.strokeStyle = 'rgba(255,92,158,.55)';
    for (const l of W.lines) { c.beginPath(); for (let i = 0; i + 1 < l.length; i += 2) (i ? c.lineTo(l[i], l[i + 1]) : c.moveTo(l[i], l[i + 1])); c.stroke(); }
    c.beginPath(); for (let i = 0; i + 1 < W.rim.length; i += 2) (i ? c.lineTo(W.rim[i], W.rim[i + 1]) : c.moveTo(W.rim[i], W.rim[i + 1])); c.closePath();
    c.lineWidth = 1.6 * dpr; c.strokeStyle = col; c.stroke();
    const pick = W.sel.pick || new Set();
    W.edges.forEach((p) => { c.beginPath(); c.arc(p[0], p[1], 4.5 * dpr, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = col; c.stroke(); });
    W.nodes.forEach((p, k) => {
      const on = pick.has(k), r = (W.op.v ? 6 : 5) * dpr;
      c.beginPath();
      if (W.op.v) c.rect(p[0] - r, p[1] - r, r * 2, r * 2); else c.arc(p[0], p[1], on ? r + 1 * dpr : r, 0, Math.PI * 2);
      c.fillStyle = on ? col : '#fff'; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = on ? '#fff' : col; c.stroke();
    });
  }
  const b = W ? null : lsBoxOf();
  if (b) {
    ant(b.scr, true);
    if (st.tool === 'lasso') {
      const col = '#FF5C9E', R = fitR() * dpr;
      c.beginPath(); b.corners.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.setLineDash([4 * dpr, 4 * dpr]); c.lineWidth = 1.2 * dpr; c.strokeStyle = col; c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(b.edges[0][0], b.edges[0][1]); c.lineTo(b.rot[0], b.rot[1]); c.lineWidth = 1.5 * dpr; c.strokeStyle = col; c.stroke();
      const knob = (p, r) => { c.beginPath(); c.arc(p[0], p[1], r, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = col; c.stroke(); };
      knob(b.rot, 9 * dpr);
      c.font = `700 ${Math.round(12 * dpr)}px Mitr, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
      c.fillText('↻', b.rot[0], b.rot[1] + 0.5 * dpr);
      b.edges.forEach((p, j) => { if ((j % 2 ? b.H : b.W) > R * 3.2) knob(p, 4.5 * dpr); });
      if (Math.max(b.W, b.H) > R * 2.4) for (const p of b.corners) { c.beginPath(); c.rect(p[0] - 5.5 * dpr, p[1] - 5.5 * dpr, 11 * dpr, 11 * dpr); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2 * dpr; c.strokeStyle = col; c.stroke(); }
    }
  }
  // วงแปรง (เมาส์) — ขนาดจริงบนจอ
  if (st.tool !== 'lasso' && lsHover && !fitPanD) {
    const r = (st.lsSize * dpr) / 2;
    c.beginPath(); c.arc(lsHover[0], lsHover[1], r, 0, Math.PI * 2);
    c.lineWidth = 2.5 * dpr; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
    c.lineWidth = 1.2 * dpr; c.strokeStyle = st.tool === 'eraser' ? '#3A1640' : st.lsColor; c.stroke();
  }
  // ชั้นที่เลือกไม่อยู่บนจอ (ซ่อนไว้)
  if (!fitProbe.$ly?.[st.layer]) {
    c.font = `600 ${Math.round(13 * dpr)}px Mitr, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'top'; c.fillStyle = '#B0306A';
    c.fillText(`ชั้น "${lyName(st.layer)}" ซ่อนอยู่ — แสดงชั้นก่อนจึงแก้ได้`, fitLay.w * 0.6, 60 * dpr);
  }
  c.restore();
}
cv.addEventListener('pointerleave', () => { lsHover = null; });
// ไฟล์การแก้เปลี่ยน (เราเพิ่งบันทึก / มีคนแก้ไฟล์) — cat2.js ส่งค่าใหม่มาให้
MOJI_RUN_OUTFIT.onEditFile = (fresh) => {
  const nv = fresh?.sweet || {};
  if (lsPosted && performance.now() - lsPosted.at < 10000) { lsPosted = null; return; }   // ไฟล์ที่เราเพิ่งเขียน (ค่าเดียวกัน ปัดเศษแล้ว)
  const dirty = lsDirtyCount() > 0;
  EDIT_SAVED = clone(nv);
  if (!dirty) { MOJI_RUN_EDIT.sweet = clone(nv); lsSel = null; fitMsg('โหลดการแก้ด้วยแลสโซ่จากไฟล์เกมใหม่แล้ว (ไฟล์เพิ่งถูกแก้)'); }
  else fitMsg('ไฟล์การแก้ด้วยแลสโซ่ถูกแก้จากที่อื่น — ในหน้านี้ยังใช้งานที่ยังไม่บันทึกอยู่ (กด 💾 = เขียนทับ)', true);
  fitTouched();
};
// งานร่างการแก้ที่ยังไม่บันทึก (เครื่องนี้) — ไฟล์เกมยังเหมือนตอนเริ่มร่าง = กู้คืน
try {
  const d = JSON.parse(localStorage.getItem(LS_DRAFT) || 'null');
  if (d?.data && typeof d.data === 'object') {
    // ร่างก่อนมีเฟรมตีลังกา: ไฟล์ต่างแค่เพิ่มรอยแก้ d1/d2 → ยังนับเป็นงานต่อเนื่อง (เติมสองเฟรมนี้ให้)
    const old = clone(EDIT_SAVED), flip = { d1: old.d1, d2: old.d2 };
    delete old.d1; delete old.d2;
    const isOld = d.base === djb(JSON.stringify(old));
    if (isOld) for (const f of ['d1', 'd2']) if (flip[f] && !d.data[f]) d.data[f] = flip[f];
    if (isOld || d.base === djb(JSON.stringify(EDIT_SAVED))) { MOJI_RUN_EDIT.sweet = d.data; fitMsg('กู้การแก้ด้วยแลสโซ่ที่ยังไม่ได้บันทึกจากเครื่องนี้แล้ว — พอใจแล้วกด 💾 บันทึกลงเกม'); }
    else localStorage.removeItem(LS_DRAFT);
  }
} catch {}


// ══ เมนูคลิกขวา (ผู้ใช้ 13 ธ.ค. 2026) — จอ: ส่วนที่เลือกด้วยแลสโซ่ → แยก/คัดลอกเป็นเลเยอร์ใหม่ · แผงเลเยอร์: รวม/แยกกลุ่ม ซ่อน ย้าย ฯลฯ ══
// คอม: คลิกขวา (คลิกขวาลาก = เลื่อนจอเหมือนเดิม) · iPad/นิ้ว: กดค้าง ~½ วิ
let ctxOpenAt = 0, ctxList = [];
function ctxShow(items, x, y) {
  const m = $('ctxMenu');
  ctxList = items.filter(Boolean).filter((it, i, a) => it !== '-' || (i > 0 && a[i - 1] !== '-' && i < a.length - 1));
  m.innerHTML = ctxList.map((it, i) => (it === '-' ? '<hr>'
    : it.head ? '<div class="ctxhead">' + lyEsc(it.head) + '</div>'
      : '<button type="button" role="menuitem" data-i="' + i + '"' + (it.off ? ' disabled' : '') + (it.danger ? ' class="danger"' : '') + '><i>' + (it.ic || '') + '</i><span>' + lyEsc(it.t) + '</span>' + (it.k ? '<kbd>' + it.k + '</kbd>' : '') + '</button>')).join('');
  m.hidden = false;
  const r = m.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  m.style.left = Math.max(6, Math.min(x, vw - r.width - 6)) + 'px';
  m.style.top = Math.max(6, Math.min(y, vh - r.height - 6)) + 'px';
  ctxOpenAt = performance.now();
  m.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
function ctxHide() { const m = $('ctxMenu'); if (!m.hidden) { m.hidden = true; m.innerHTML = ''; } }
$('ctxMenu').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-i]');
  if (!b || b.disabled) return;
  const it = ctxList[+b.dataset.i];
  ctxHide();
  it?.fn?.();
});
$('ctxMenu').addEventListener('keydown', (e) => {
  const L = [...$('ctxMenu').querySelectorAll('button:not(:disabled)')], i = L.indexOf(document.activeElement);
  if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); ctxHide(); return; }
  if (e.code === 'ArrowDown' || e.code === 'ArrowUp') { e.preventDefault(); L[(i + (e.code === 'ArrowDown' ? 1 : L.length - 1)) % L.length]?.focus(); }
});
$('ctxMenu').addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('pointerdown', (e) => { if (!$('ctxMenu').hidden && !e.target.closest('#ctxMenu')) ctxHide(); }, true);
for (const ev of ['resize', 'blur']) window.addEventListener(ev, ctxHide);
document.addEventListener('wheel', (e) => { if (!e.target.closest?.('#ctxMenu')) ctxHide(); }, { passive: true, capture: true });

// ── กล่องตั้งชื่อ (ชั้นใหม่ / กลุ่ม / เปลี่ยนชื่อ) → ชื่อ หรือ null (ยกเลิก) ──
function askName(title, label, def, ok = 'ตกลง') {
  return new Promise((res) => {
    const d = $('nameDlg'), inp = $('nameInp');
    $('nameTitle').textContent = title; $('nameLabel').textContent = label; $('nameOk').textContent = ok;
    inp.value = def;
    d.returnValue = '';
    d.onclose = () => { d.onclose = null; res(d.returnValue === 'ok' ? lyCleanName(inp.value) || def : null); };
    d.showModal();
    inp.focus(); inp.select();
  });
}
$('nameInp').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); $('nameDlg').close('ok'); } });
$('nameOk').onclick = (e) => { e.preventDefault(); $('nameDlg').close('ok'); };
$('nameNo').onclick = (e) => { e.preventDefault(); $('nameDlg').close(''); };

// ── ชั้นแยก: แยก (ตัดออกจากชั้นเดิม) / คัดลอก (ชั้นเดิมเหมือนเดิม) ส่วนที่เลือก · ทำสำเนาทั้งชั้น · รวมกลับ · ลบ · เปลี่ยนชื่อ ──
const lyNewX = () => { const X = lyX(); let n = 1; while (X['x' + n]) n++; return 'x' + n; };
/** ชั้นใหม่ไปอยู่ในกลุ่มเดียวกับต้นทาง (ทุกเฟรมที่มีชั้นนี้) — ตั้งต้นวางเหนือต้นทางอยู่แล้ว (cat2.js mrLayerOrder) */
function lyAfterNew(id, src) {
  for (const F of FIT_FRAMES) {
    const g = lyGroupOf(src, F.id);
    if (g && !g.ids.includes(id) && mojiRunLayers(F.id).order.includes(id)) { g.ids.push(id); lyNormGroups(F.id); }
  }
}
async function lySplit(copy) {
  const sel = lsSelNow();
  if (!sel) { lsNeedSel(); return; }
  const src = st.layer;
  const nm = await askName(copy ? '📄 คัดลอกเป็นเลเยอร์ใหม่' : '✂️ แยกเป็นเลเยอร์ใหม่',
    copy ? 'ตั้งชื่อเลเยอร์ใหม่ — ส่วนที่เลือกของ "' + lyName(src) + '" จะถูกคัดลอกไปเป็นชั้นใหม่ (ชั้นเดิมยังเหมือนเดิม)'
      : 'ตั้งชื่อเลเยอร์ใหม่ — ส่วนที่เลือกจะย้ายออกจาก "' + lyName(src) + '" ไปเป็นชั้นใหม่ (จัดลำดับ/แก้แยกกันได้)',
    lyName(src) + (copy ? ' (สำเนา)' : ' (ส่วนที่แยก)'), copy ? 'คัดลอก' : 'แยกเลเยอร์');
  if (nm == null || lsSelNow() !== sel) return;
  fitCheckpoint(true);
  lsSeal();
  const id = lyNewX();
  (EDIT().$x ||= {})[id] = { src, name: nm };
  lsList(true).push({ k: copy ? 'tag' : 'cut', p: [...lsSel.poly], x: id });
  lyAfterNew(id, src);
  const all = lsBucket() === '*';
  lsSel = null;
  fitTouched();
  lyPick(id, 'one');
  fitMsg((copy ? 'คัดลอก' : 'แยก') + 'เป็นเลเยอร์ "' + nm + '" แล้ว' + (all ? ' (ทุกเฟรม)' : ' (เฉพาะ' + fitFr(st.fitFrame).name + ')') + ' — อยู่เหนือ "' + lyName(src) + '" · ↶ ย้อนได้');
}
async function lyDup(id) {
  const nm = await askName('📄 ทำสำเนาเลเยอร์', 'ตั้งชื่อสำเนาของ "' + lyName(id) + '" (ทั้งชั้น)', lyName(id) + ' (สำเนา)', 'ทำสำเนา');
  if (nm == null) return;
  fitCheckpoint(true);
  const k = lyBucketOf(id), E = EDIT(), nid = lyNewX();
  (E.$x ||= {})[nid] = { src: id, name: nm };
  ((E[k] ||= {})[id] ||= []).push({ k: 'tag', x: nid });
  lyAfterNew(nid, id);
  fitTouched();
  lyPick(nid, 'one');
  fitMsg('ทำสำเนา "' + nm + '" แล้ว' + (k === '*' ? ' (ทุกเฟรม)' : ' (เฉพาะ' + fitFr(st.fitFrame).name + ')') + ' · ↶ ย้อนได้');
}
/** ลบชั้นแยก id (+ ชั้นที่แยกต่อจากมัน): trash = ลบภาพทิ้ง (รูที่ชั้นเดิมยังอยู่) · ไม่ trash = รวมกลับเข้าชั้นเดิม */
function lyDropX(id, trash) {
  const X = lyX(), src = X[id]?.src;
  if (!src) return;
  fitCheckpoint(true);
  const E = EDIT(), gone = [id, ...lyKids(id)];
  for (const f of Object.keys(E)) {
    if (f === '$x') continue;
    for (const k of gone) delete E[f][k];
    if (E[f][src]) {
      E[f][src] = E[f][src].flatMap((o) => (o.x !== id ? [o] : trash && o.k === 'cut' ? [{ k: 'cut', p: o.p }] : []));
      if (!E[f][src].length) delete E[f][src];
    }
    if (!Object.keys(E[f]).length) delete E[f];
  }
  for (const k of gone) delete E.$x[k];
  if (!Object.keys(E.$x).length) delete E.$x;
  for (const F of FIT_FRAMES) {
    const R = FIT()[F.id];
    if (R.layers) { R.layers = R.layers.filter((k) => !gone.includes(k)); if (!R.layers.length) delete R.layers; }
    if (R.groups) for (const g of R.groups) g.ids = g.ids.filter((k) => !gone.includes(k));
    lyNormGroups(F.id);
  }
  for (const k of gone) { fitHideSet.delete(k); lySel.delete(k); }
  st.fitHide = [...fitHideSet];
  if (gone.includes(st.layer)) { st.layer = lyOk(src) ? src : lyForFrame('skirt', st.fitFrame); lySel = new Set([st.layer]); }
  lsSel = null;
  save();
  fitTouched(); fitChips();
  fitMsg((trash ? 'ลบเลเยอร์ "' : 'รวม "') + lyName(id) + (trash ? '" แล้ว' : '" กลับเข้า "' + lyName(src) + '" แล้ว') + (gone.length > 1 ? ' (รวมชั้นที่แยกต่อจากมัน ' + (gone.length - 1) + ' ชั้น)' : '') + ' · ↶ ย้อนได้');
}
async function lyRename(id) {
  const old = lyName(id), nm = await askName('✏️ เปลี่ยนชื่อเลเยอร์', 'ชื่อใหม่ของ "' + old + '"', old);
  if (nm == null || nm === old || !lyX()[id]) return;
  fitCheckpoint(true);
  lyX()[id].name = nm;
  fitTouched(); fitChips(); fitLayersUI(true);
}
// ── คัดลอก/วางค่าของชิ้น (ผู้ใช้ 14 ธ.ค. — คลิกขวาเลเยอร์ → คัดลอกค่า กว้าง/เอียง/บิดเฉียง แยกกันเลือกได้ → วางที่เลเยอร์เดียวกันในเฟรมอื่น ให้สัดส่วนต่อกัน) ──
//   ค่าเต็ม (ไม่ใช่ค่าเทียบที่บันทึกล่าสุดแบบแถบปรับ): ขนาด/กว้าง = % ของภาพในไฟล์ · เอียง/บิดเฉียง = องศา · แขนเสื้อ ยาว/หนา/ขนาด = หน่วยภาพ
//   วางได้เฉพาะเลเยอร์เดียวกับที่คัดลอก · เลือกเฟรมที่จะวางได้หลายเฟรม · พิมพ์แก้ค่าก่อนคัดลอก/วางได้
const VAL_CLIP = 'fitlab.valclip';
let valClip = null;
try { valClip = JSON.parse(localStorage.getItem(VAL_CLIP) || 'null'); } catch {}
const VAL_DEF = ['sx', 'r', 'k'];   // ติ๊กไว้ตั้งต้นตอนคัดลอก (กว้าง · เอียง · บิดเฉียง)
const valUnit = (kind, key) => (FIT_ANG.has(key) ? '°' : kind === 'arm' ? 'หน่วย' : '%');
/** ค่าบนกล่อง (หน่วยที่โชว์) ของช่อง key */
function valGet(o, kind, key) {
  const v = fitGet(o, kind, key);
  return FIT_ANG.has(key) ? (v * 180) / Math.PI : kind === 'arm' ? v : v * 100;
}
/** ตั้งช่อง key ของชิ้น o เป็นค่า d (หน่วยที่โชว์) */
function valSet(o, kind, key, d) {
  if (!Number.isFinite(d)) return;
  const cur = fitGet(o, kind, key);
  if (FIT_ANG.has(key)) { let x = (d * Math.PI) / 180 - cur; x = Math.atan2(Math.sin(x), Math.cos(x)); fitAdd(o, kind, key, x); return; }
  const tgt = kind === 'arm' ? d : d / 100;
  if (cur > 0 && tgt > 0) fitMul(o, kind, key, tgt / cur);
}
const valFmt = (kind, key, v) => String(fitFmt(v, FIT_ANG.has(key) ? 2 : kind === 'arm' ? 1 : 1));
/** กล่องคัดลอก (paste false) / วาง (paste true) ค่าของเลเยอร์ id */
function valDlg(id, paste) {
  const pc = LY_PIECE[id];
  if (!pc) return;
  const kind = fitPc(pc).kind, f = st.fitFrame, o = FIT()[f][pc], rows = FIT_ROWS[kind];
  const src = paste ? valClip : null;
  if (paste && (!src || src.layer !== id)) { fitMsg('ยังไม่มีค่าที่คัดลอกจากเลเยอร์ "' + lyName(id) + '"', true); return; }
  const keys = paste ? rows.filter(([k]) => k in src.vals) : rows;
  const opsHere = (EDIT()[f]?.[id] || []).filter((q) => !q.x && q.k !== 'tag');   // รอยแก้เฉพาะเฟรมนี้ของชั้นนี้
  const def = paste ? Object.keys(src.vals) : rows.some(([k]) => VAL_DEF.includes(k)) ? VAL_DEF : rows.map(([k]) => k);
  $('valTitle').textContent = (paste ? '📌 วางค่า · ' : '📋 คัดลอกค่า · ') + lyName(id);
  $('valLabel').textContent = paste
    ? 'ค่าที่คัดลอกจาก ' + fitFr(src.frame).name + ' — ติ๊กค่าที่จะวาง แก้ตัวเลขได้ก่อนวาง'
    : 'ติ๊กค่าที่จะคัดลอกจาก ' + fitFr(f).name + ' (เลือกแยกกันได้) — แก้ตัวเลขได้ก่อนคัดลอก';
  $('valList').innerHTML = keys.map(([k, label]) => {
    const now = valGet(o, kind, k), v = paste ? src.vals[k] : now;
    return '<div class="valrow" data-key="' + k + '"><label class="ckrow"><input type="checkbox"' + (def.includes(k) ? ' checked' : '') + '><span>' + label + '</span></label>'
      + '<input type="number" class="fitnum" step="' + (FIT_ANG.has(k) ? 0.5 : 1) + '" value="' + valFmt(kind, k, v) + '" data-raw="' + v + '" aria-label="' + label + ' (พิมพ์ค่า)"><em>' + valUnit(kind, k) + '</em>'
      + (paste ? '<small>ตอนนี้ ' + valFmt(kind, k, now) + valUnit(kind, k) + '</small>' : '') + '</div>';
  }).join('')
    // รอยแก้แลสโซ่ของเฟรม (หมุน/ย้าย/ดัดด้วย ➰ — เก็บแยกจากค่าบนแถบปรับ · พิกัดผูกกับชิ้น จึงย้ายข้ามเฟรมได้ตรง)
    + (opsHere.length || (paste && src.ops?.length)
      ? '<div class="valrow valops" data-key="ops"><label class="ckrow"><input type="checkbox"' + (paste ? (src.ops?.length ? ' checked' : ' disabled') : ' checked') + '><span>➰ รอยแก้แลสโซ่ (หมุน/ย้าย/ดัด) '
        + (paste ? (src.ops?.length || 0) + ' ขั้น — แทนรอยแก้เดิมของเฟรมที่วาง' : opsHere.length + ' ขั้น') + '</span></label></div>'
      : '');
  $('valFrames').hidden = !paste;
  if (paste) {
    $('valFrameList').innerHTML = FIT_FRAMES.filter((F) => lyForFrame(lyRoot(id), F.id) === lyRoot(id)).map((F) => '<label class="ckrow"><input type="checkbox" value="' + F.id + '"' + (F.id === f ? ' checked' : '') + '><span>' + F.name + '</span></label>').join('');
  }
  const L = $('valList');
  const sync = () => {
    const n = L.querySelectorAll('.ckrow input:checked').length, nf = paste ? $('valFrameList').querySelectorAll('input:checked').length : 1;
    $('valOk').disabled = !n || !nf;
    $('valNote').textContent = !n ? 'ติ๊กค่าอย่างน้อย 1 ค่า' : !nf ? 'ติ๊กเฟรมที่จะวางอย่างน้อย 1 เฟรม' : paste ? 'วางที่เลเยอร์ "' + lyName(id) + '" เท่านั้น · ↶ ย้อนได้' : 'คัดลอกแล้ววางได้ที่เลเยอร์ "' + lyName(id) + '" ในเฟรมอื่น (คลิกขวา → 📌 วางค่า)';
  };
  L.oninput = (e) => { const r = e.target.closest('.valrow'); if (r && e.target.type === 'number') r.querySelector('.ckrow input').checked = true; sync(); };
  L.onchange = sync;
  $('valFrameList').onchange = sync;
  $('valOk').textContent = paste ? 'วางค่า' : 'คัดลอก';
  sync();
  const d = $('valDlg');
  d.returnValue = '';
  d.onclose = () => {
    d.onclose = null;
    if (d.returnValue !== 'ok') return;
    const vals = {};
    const wantOps = !!L.querySelector('.valops .ckrow input:checked');
    for (const r of L.querySelectorAll('.valrow:not(.valops)')) {
      const n = r.querySelector('.fitnum'), v = n.value === n.defaultValue ? +n.dataset.raw : parseFloat(n.value);   // ไม่ได้พิมพ์แก้ = ค่าเต็ม (ไม่ปัดทศนิยม)
      if (r.querySelector('.ckrow input').checked && Number.isFinite(v)) vals[r.dataset.key] = v;
    }
    const names = [...keys.filter(([k]) => k in vals).map(([, l]) => l), ...(wantOps ? ['รอยแก้ ➰'] : [])].join(' · ');
    if (!names) return;
    if (!paste) {
      valClip = { layer: id, kind, frame: f, vals, ...(wantOps ? { ops: clone(opsHere) } : {}) };
      try { localStorage.setItem(VAL_CLIP, JSON.stringify(valClip)); } catch {}
      fitMsg('คัดลอก ' + names + ' ของ "' + lyName(id) + '" (' + fitFr(f).name + ') แล้ว — คลิกขวาเลเยอร์เดียวกันในเฟรมอื่น → 📌 วางค่า');
      return;
    }
    const frs = [...$('valFrameList').querySelectorAll('input:checked')].map((i) => i.value);
    fitCheckpoint(true);
    // เสื้อ: กระโปรง (เก็บเป็นเลื่อนจากเอวเสื้อ) อยู่ที่เดิม เหมือนแก้เสื้อด้วยแถบปรับ
    const p0 = st.fitPiece;
    st.fitPiece = pc;
    const w0 = fitWaists();
    st.fitPiece = p0;
    for (const fr of frs) for (const [k, v] of Object.entries(vals)) valSet(FIT()[fr][pc], kind, k, v);
    fitKeepSkirt(w0);
    if (wantOps && src.ops?.length) {
      // แทนรอยแก้ของเฟรม (เฉพาะเฟรม · รอยแก้ "ทุกเฟรม" ใช้ร่วมกันอยู่แล้ว) — จุดแยกเลเยอร์ (ป้าย x) ของเฟรมที่วางเก็บไว้ท้ายเหมือนเดิม
      const E = EDIT();
      for (const fr of frs) {
        const keep = (E[fr]?.[id] || []).filter((q) => q.x);
        (E[fr] ||= {})[id] = clone(src.ops).concat(keep);
      }
      lsSel = null;
    }
    fitTouched();
    fitMsg('วาง ' + names + ' ที่ "' + lyName(id) + '" แล้ว (' + frs.map((x) => fitFr(x).name).join(' · ') + ') · ↶ ย้อนได้');
  };
  d.showModal();
}
$('valOk').onclick = (e) => { e.preventDefault(); $('valDlg').close('ok'); };
$('valNo').onclick = (e) => { e.preventDefault(); $('valDlg').close(''); };
$('valDlg').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && !$('valOk').disabled) { e.preventDefault(); $('valDlg').close('ok'); } });
// ── กลุ่ม ──
async function lyGroupNew(ids) {
  const nm = await askName('🗂 รวมกลุ่ม', 'ตั้งชื่อกลุ่ม (' + ids.length + ' ชั้น: ' + ids.slice(0, 4).map(lyName).join(', ') + (ids.length > 4 ? ' …' : '') + ')', 'กลุ่ม ' + lyName(ids[0]), 'รวมกลุ่ม');
  if (nm == null) return;
  fitCheckpoint(true);
  const gid = lyNewGid(), done = [];
  for (const f of fitLyTargets()) {
    const R = FIT()[f], mem = mojiRunLayers(f).order.filter((id) => ids.includes(id));
    if (mem.length < 2) continue;
    // ชั้นที่อยู่กลุ่มอื่น = ย้ายมากลุ่มใหม่ (กลุ่มเดิมเหลือไม่ถึง 2 ชั้น = ยุบ)
    R.groups = (R.groups || []).map((g) => ({ ...g, ids: g.ids.filter((id) => !mem.includes(id)) })).filter((g) => g.ids.length >= 2);
    R.groups.push({ id: gid, name: nm, ids: mem });
    lyNormGroups(f);
    done.push(fitFr(f).name);
  }
  fitTouched();
  lySel = new Set(ids);
  fitLayersUI(true);
  fitMsg(done.length ? 'รวมกลุ่ม "' + nm + '" แล้ว (' + done.join(' · ') + ') — ▲▼ / ลาก ⋮⋮ ที่หัวกลุ่ม = ย้ายทั้งกลุ่ม · ↶ ย้อนได้' : 'รวมกลุ่มไม่ได้ — ต้องเลือกอย่างน้อย 2 ชั้น', !done.length);
}
/** เอาชั้น out ออกจากกลุ่ม gid (เฟรมตามขอบเขต "ย้ายชั้นกับ") — ชั้นที่ออกไปอยู่เหนือกลุ่ม · เหลือไม่ถึง 2 ชั้น = ยุบกลุ่ม */
function lyUngroup(gid, out) {
  fitCheckpoint(true);
  let name = '';
  for (const f of fitLyTargets()) {
    const R = FIT()[f], g = R.groups?.find((q) => q.id === gid);
    if (!g) continue;
    name = g.name;
    const keep = g.ids.filter((id) => !out.includes(id)), leave = g.ids.filter((id) => out.includes(id));
    if (keep.length >= 2 && leave.length) {
      const { order } = mojiRunLayers(f), o = order.filter((id) => !leave.includes(id)), top = keep.reduce((a, b) => (o.indexOf(b) > o.indexOf(a) ? b : a));
      o.splice(o.indexOf(top) + 1, 0, ...leave);
      g.ids = keep;
      lySetOrder(f, o);
    } else R.groups = R.groups.filter((q) => q !== g);
    lyNormGroups(f);
  }
  fitTouched();
  fitLayersUI(true);
  fitMsg(name ? 'แยก ' + out.length + ' ชั้นออกจากกลุ่ม "' + name + '" แล้ว · ↶ ย้อนได้' : 'ไม่พบกลุ่มนี้ในเฟรมที่เลือก');
}
/** กล่องติ๊กเลือกชั้นที่จะเอาออกจากกลุ่ม (ติ๊กทุกชั้น = ยุบกลุ่ม) */
function lyUngroupDlg(g) {
  const d = $('ungroupDlg'), list = $('ungroupList');
  $('ungroupTitle').textContent = '🧩 แยกกลุ่ม "' + g.name + '"';
  list.innerHTML = [...g.ids].reverse().map((id) => '<label class="ckrow"><input type="checkbox" value="' + id + '" checked><span>' + lyEsc(lyName(id)) + '</span></label>').join('');
  const sync = () => {
    const n = list.querySelectorAll('input:checked').length;
    $('ungroupOk').disabled = !n;
    $('ungroupNote').textContent = !n ? 'ติ๊กชั้นที่จะเอาออกอย่างน้อย 1 ชั้น' : g.ids.length - n < 2 ? 'กลุ่มนี้จะถูกยุบ (เหลือไม่ถึง 2 ชั้น) — ทุกชั้นอยู่ที่เดิม' : 'ชั้นที่ติ๊กจะออกมาอยู่เหนือกลุ่ม · ที่เหลือยังเป็นกลุ่มเดิม';
  };
  list.onchange = sync;
  sync();
  d.returnValue = '';
  d.onclose = () => {
    d.onclose = null;
    if (d.returnValue !== 'ok') return;
    const out = [...list.querySelectorAll('input:checked')].map((i) => i.value);
    if (out.length) lyUngroup(g.id, out);
  };
  d.showModal();
}
$('ungroupOk').onclick = (e) => { e.preventDefault(); $('ungroupDlg').close('ok'); };
$('ungroupNo').onclick = (e) => { e.preventDefault(); $('ungroupDlg').close(''); };
$('ungroupAll').onclick = () => { const L = [...$('ungroupList').querySelectorAll('input')], on = !L.every((i) => i.checked); L.forEach((i) => { i.checked = on; }); $('ungroupList').onchange(); };
async function lyRenameGroup(g) {
  const nm = await askName('✏️ เปลี่ยนชื่อกลุ่ม', 'ชื่อใหม่ของกลุ่ม "' + g.name + '"', g.name);
  if (nm == null || nm === g.name) return;
  fitCheckpoint(true);
  for (const F of FIT_FRAMES) for (const q of lyGroups(F.id)) if (q.id === g.id) q.name = nm;   // ชื่อเดียวกันทุกเฟรม
  fitTouched(); fitLayersUI(true);
}
// ── รายการในเมนู ──
function lyItemsOne(r) {
  const id = r.id, x = XID.test(id), off = fitHideSet.has(id), g = r.g, solo = st.lsSolo && st.layer === id;
  const isCut = x && Object.values(EDIT()).some((fr) => fr && fr !== lyX() && fr[lyX()[id].src]?.some((o) => o.x === id && o.k === 'cut'));
  return [
    x && { ic: '✏️', t: 'เปลี่ยนชื่อ…', fn: () => lyRename(id) },
    { ic: off ? '👁' : '🙈', t: off ? 'แสดงชั้นนี้' : 'ซ่อนชั้นนี้ (ดูในหน้านี้เท่านั้น)', fn: () => fitSetHide([id], !off) },
    { ic: '🔍', t: solo ? 'เลิกดูชั้นเดียว' : 'ดูชั้นนี้ชั้นเดียว', fn: () => { if (st.layer !== id) lyPick(id, 'one'); st.lsSolo = !solo; save(); fitChips(); } },
    '-',
    { ic: '⤒', t: g ? 'ไว้บนสุดของกลุ่ม' : 'ไว้หน้าสุด', off: !lyStep(r, 1), fn: () => lyToEdge(r, 1) },
    { ic: '⤓', t: g ? 'ไว้ล่างสุดของกลุ่ม' : 'ไว้หลังสุด', off: !lyStep(r, -1), fn: () => lyToEdge(r, -1) },
    '-',
    { ic: '📄', t: 'ทำสำเนาเลเยอร์…', fn: () => lyDup(id) },
    LY_PIECE[id] && { ic: '📋', t: 'คัดลอกค่า กว้าง · เอียง · บิด · รอยแก้…', fn: () => valDlg(id, false) },
    LY_PIECE[id] && { ic: '📌', t: valClip?.layer === id ? 'วางค่า (จาก' + fitFr(valClip.frame).name + ')…' : 'วางค่า (ยังไม่ได้คัดลอกจากชั้นนี้)', off: valClip?.layer !== id, fn: () => valDlg(id, true) },
    { ic: '↺', t: 'ล้างรอยแก้ของชั้นนี้', off: !lsHasEdit(st.fitFrame, id), fn: () => lyClearEdits(id) },
    g && '-',
    g && { ic: '🧩', t: 'แยกกลุ่ม "' + g.name + '"…', fn: () => lyUngroupDlg(g) },
    g && { ic: '📤', t: 'เอาชั้นนี้ออกจากกลุ่ม', fn: () => lyUngroup(g.id, [id]) },
    x && '-',
    x && { ic: '↩', t: isCut ? 'รวมกลับเข้า "' + lyName(lyX()[id].src) + '"' : 'ลบสำเนานี้', fn: () => lyDropX(id, false) },
    x && isCut && { ic: '🗑', t: 'ลบเลเยอร์นี้ทิ้ง (ทุกเฟรม)', danger: true, fn: () => lyDropX(id, true) },
    lyCanDel(id) && '-',
    lyCanDel(id) && { ic: '🗑', t: 'ลบออกจากเฟรมนี้ (คืนได้)', danger: true, fn: () => lyDel([id]) },
  ];
}
function lyItemsMulti() {
  const ids = lyRows.filter((r) => r.id != null && lySel.has(r.id)).map((r) => r.id), off = ids.every((id) => fitHideSet.has(id));
  const gs = [...new Set(ids.map((id) => lyGroupOf(id)).filter(Boolean))], same = gs.length === 1 && gs[0].ids.length === ids.length && ids.every((id) => gs[0].ids.includes(id));
  return [
    { head: 'เลือกอยู่ ' + ids.length + ' ชั้น' },
    !same && { ic: '🗂', t: 'รวมกลุ่ม…', fn: () => lyGroupNew(ids) },
    gs.length === 1 && { ic: '🧩', t: 'แยกกลุ่ม "' + gs[0].name + '"…', fn: () => lyUngroupDlg(gs[0]) },
    { ic: off ? '👁' : '🙈', t: off ? 'แสดงทุกชั้นที่เลือก' : 'ซ่อนทุกชั้นที่เลือก', fn: () => fitSetHide(ids, !off) },
    ids.some(lyCanDel) && { ic: '🗑', t: 'ลบชั้นที่เลือกออกจากเฟรมนี้ (คืนได้)', danger: true, fn: () => lyDel(ids) },
    '-',
    { ic: '✕', t: 'ยกเลิกการเลือกหลายชั้น', fn: () => { lySel = new Set([st.layer]); fitLayersUI(true); } },
  ];
}
function lyItemsGroup(r) {
  const g = r.g;
  return [
    { head: 'กลุ่ม "' + g.name + '" · ' + g.ids.length + ' ชั้น' },
    { ic: '🧩', t: 'แยกกลุ่ม…', fn: () => lyUngroupDlg(g) },
    { ic: '✏️', t: 'เปลี่ยนชื่อกลุ่ม…', fn: () => lyRenameGroup(g) },
    { ic: '☑', t: 'เลือกทุกชั้นในกลุ่ม', fn: () => lySelGroup(g) },
    '-',
    { ic: '⤒', t: 'ย้ายทั้งกลุ่มไปหน้าสุด', off: !lyStep(r, 1), fn: () => lyToEdge(r, 1) },
    { ic: '⤓', t: 'ย้ายทั้งกลุ่มไปหลังสุด', off: !lyStep(r, -1), fn: () => lyToEdge(r, -1) },
    g.ids.some(lyCanDel) && '-',
    g.ids.some(lyCanDel) && { ic: '🗑', t: 'ลบทั้งกลุ่มออกจากเฟรมนี้ (คืนได้)', danger: true, fn: () => lyDel([...g.ids]) },
  ];
}
/** เมนูของแถวในแผงเลเยอร์ (คลิกขวา/กดค้าง) — แถวที่ไม่อยู่ในที่เลือก = เลือกแถวนั้นก่อน */
function lyRowMenu(R, x, y) {
  if (!R) return;
  if (R.id == null) { ctxShow(lyItemsGroup(R), x, y); return; }
  if (!lySel.has(R.id) || lySel.size < 2) { if (R.id !== st.layer) fitSetLayer(R.id); lySel = new Set([R.id]); lyAnchor = R.id; fitLayersUI(true); }
  if (lySel.size > 1) ctxShow(lyItemsMulti(), x, y);
  else ctxShow([{ head: 'ชั้น "' + lyName(R.id) + '"' }, ...lyItemsOne(R)], x, y);
}
/** เมนูบนจอ: มีส่วนที่เลือก = แยก/คัดลอกเป็นเลเยอร์ใหม่ + คำสั่งแลสโซ่ · ตามด้วยเมนูของชั้นที่เลือก */
function ctxCanvas(x, y) {
  const sel = lsSelNow(), R = lyDispRows().find((r) => r.id === st.layer) || { id: st.layer, g: null };
  const head = { head: 'ชั้น "' + lyName(st.layer) + '"' + (sel ? ' · ส่วนที่เลือก' : '') };
  const its = sel ? [head,
    { ic: '✂️', t: 'แยกเป็นเลเยอร์ใหม่…', fn: () => lySplit(false) },
    { ic: '📄', t: 'คัดลอกเป็นเลเยอร์ใหม่…', fn: () => lySplit(true) },
    '-',
    { ic: '🗑', t: 'ลบส่วนที่เลือก', k: 'Del', fn: () => $('lsCut').click() },
    { ic: '🪣', t: 'เติมสี', fn: () => $('lsFill').click() },
    { ic: '↔', t: 'กลับด้านซ้ายขวา', fn: () => { if (st.lsMode !== 'xf') lsModeSet('xf'); $('lsFlip').click(); } },
    { ic: '✕', t: 'ยกเลิกการเลือก', k: 'Esc', fn: () => { lsSel = null; } },
    '-', ...lyItemsOne(R)]
    : [head,
      { ic: '⬚', t: 'เลือกทั้งชั้น', fn: () => { if (st.tool !== 'lasso') fitSetTool('lasso'); lsSelectWhole(); } },
      { ic: '➰', t: 'ลากเส้นล้อมรอบก่อน แล้วคลิกขวาในเส้น = แยกเป็นเลเยอร์ใหม่', off: true },
      '-', ...lyItemsOne(R)];
  ctxShow(its, x, y);
}
$('fitLayers').addEventListener('contextmenu', (e) => {
  e.preventDefault();
  if (performance.now() - ctxOpenAt < 700) return;   // กดค้างเปิดไปแล้ว
  lyRowMenu(lyRowOf(e.target), e.clientX, e.clientY);
});
// กดค้างที่แถว (นิ้ว/ปากกา) = เมนู · ขยับเกิน 8px (เลื่อนรายการ) = ยกเลิก
{
  let lp = null;
  $('fitLayers').addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('.grip, button')) return;
    const R = lyRowOf(e.target);
    if (!R) return;
    clearTimeout(lp?.t);
    lp = { x: e.clientX, y: e.clientY, t: setTimeout(() => { lyLongFired = true; lyRowMenu(R, lp.x, lp.y); lp = null; }, 520) };
  });
  const stop = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
  $('fitLayers').addEventListener('pointermove', (e) => { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 8) stop(); });
  for (const ev of ['pointerup', 'pointercancel', 'scroll']) $('fitLayers').addEventListener(ev, stop);
}

// ══ ปุ่มลัด (e.code — แป้นไทยก็ใช้ได้) ══
// V ✥ จัดชิ้น · L ➰ เลือก · B 🖌 ระบาย · E 🧽 ยางลบ · H ✋ เลื่อนจอ · 1–9 / , . = เฟรม · 0 = พอดีจอ · F = ย่อ/ขยายแถวเฟรม · P = หยุด/เล่นภาพ
// Ctrl+Z ย้อน · Ctrl+Shift+Z / Ctrl+Y ทำซ้ำ · Ctrl+S บันทึก · Space ค้าง + ลาก = เลื่อนจอ
// ✥: ลูกศร = เลื่อนชิ้น (Shift ทีละ 10) · [ ] หมุน · − = ขนาด · ➰: ลูกศร = เลื่อนส่วนที่เลือก · Delete ลบ · Esc ยกเลิกการเลือก
const TOOL_KEYS = { KeyV: 'move', KeyL: 'lasso', KeyB: 'brush', KeyE: 'eraser', KeyH: 'pan' };
window.addEventListener('keydown', (e) => {
  if (e.target.closest?.('select, input, textarea') || document.querySelector('dialog[open]')) return;
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.code === 'KeyZ') { e.preventDefault(); if (e.shiftKey) fitRedo(); else fitUndo(); return; }
  if (mod && e.code === 'KeyY') { e.preventDefault(); fitRedo(); return; }
  if (mod && e.code === 'KeyS') { e.preventDefault(); fitSave(); return; }
  if (mod || e.altKey) return;
  if (TOOL_KEYS[e.code]) { fitSetTool(TOOL_KEYS[e.code]); return; }
  if (e.code === 'KeyF') { fitStripToggle(); return; }
  if (e.code === 'KeyP') { fitPauseSet(!fitPaused); return; }
  if (e.code === 'Digit0' || e.code === 'Numpad0') { e.preventDefault(); fitZoomBtn(0); return; }
  const dg = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  if (dg && FIT_FRAMES[+dg[1] - 1]) { fitSetFrame(FIT_FRAMES[+dg[1] - 1].id); return; }
  if (e.code === 'Comma' || e.code === 'Period') {
    const i = FIT_FRAMES.findIndex((F) => F.id === st.fitFrame), n = FIT_FRAMES.length;
    fitSetFrame(FIT_FRAMES[(i + (e.code === 'Period' ? 1 : n - 1)) % n].id);
    return;
  }
  if (e.code === 'Space') { e.preventDefault(); if (!fitSpace) { fitSpace = true; cv.style.cursor = 'grab'; } return; }   // ค้าง + ลาก = เลื่อนจอ
  const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
  if (isLs()) { lsKeys(e, mv); return; }
  if (st.tool !== 'move' || !curPiece()) return;
  if (mv) { e.preventDefault(); const s = e.shiftKey ? 10 : 1; fitCheckpoint(); fitApply((o, kind) => fitAdd(o, kind, 'xy', [mv[0] * s, mv[1] * s])); return; }
  if (e.code === 'BracketLeft' || e.code === 'BracketRight') { e.preventDefault(); fitCheckpoint(); fitStep('r', e.code === 'BracketRight' ? 1 : -1); return; }
  if (e.code === 'Minus' || e.code === 'Equal') { e.preventDefault(); fitCheckpoint(); fitStep(fitPc(st.fitPiece).kind === 'arm' ? 'size' : 's', e.code === 'Equal' ? 1 : -1); }
});
$('msg').onclick = () => { $('msg').hidden = true; };
// ยังไม่บันทึกแล้วปิดหน้า: งานร่างอยู่ในเครื่องแล้ว แต่เตือนไว้กันลืม
window.addEventListener('beforeunload', (e) => { if (fitDirtyCount() + lsDirtyCount()) e.preventDefault(); });

// ══ นาฬิกา (60 เฟรมต่อวิเหมือนเกม · ผ้าพลิ้ว/ประกายเดินต่อ ตัวนิ่งตามไฟล์) ══
// ⏸ หยุดภาพ = นาฬิกาไม่เดิน → ผ้า (ฟิสิกส์ไม่ก้าวเมื่อเวลาไม่ขยับ) ประกาย ออร่า กล่องตอนวิ่ง ค้างหมด · ยังวาดทุกเฟรม (ลาก/แก้แล้วเห็นทันที)
let last = performance.now(), fitPaused = false;
function fitPauseSet(on) {
  fitPaused = !!on;
  const b = $('pauseBtn');
  b.classList.toggle('on', fitPaused);
  b.setAttribute('aria-pressed', String(fitPaused));
  b.querySelector('i').textContent = fitPaused ? '▶' : '⏸';
  b.querySelector('span').textContent = fitPaused ? 'เล่นต่อ' : 'หยุดภาพ';
  $('pausePill').hidden = !fitPaused;
}
$('pauseBtn').onclick = () => fitPauseSet(!fitPaused);
$('pausePill').onclick = () => fitPauseSet(false);
function frame(now) {
  requestAnimationFrame(frame);
  const df = Math.min(4, ((now - last) / 1000) * 60);
  last = now;
  if (!fitPaused) fitT += Math.max(0, df);
  const t0 = performance.now();
  try { renderFit(); window.__errFit = null; } catch (e) { window.__errFit = String(e.stack || e); (window.__errFitLog ||= []).length < 6 && window.__errFitLog.push(window.__errFit); }
  if (FPS) fpsTick(now, performance.now() - t0);
}
// ?fps ในลิงก์ = ป้ายความลื่นมุมขวาบนของจอ (ผู้ใช้ 13 ธ.ค. "กระตุก" — ไว้ดูตัวเลขบนเครื่องจริง/iPad) · fps · เวลาวาดต่อเฟรมเฉลี่ย · ช้าสุดใน 2 วิ
const FPS = new URLSearchParams(location.search).has('fps') && Object.assign(document.createElement('div'), { className: 'pill fpspill' });
if (FPS) document.querySelector('.tr').prepend(FPS);
let fpsN = 0, fpsT0 = 0, fpsW = 0, fpsMax = 0, fpsLast = 0;
function fpsTick(now, work) {
  if (!fpsT0) fpsT0 = now;
  fpsN++; fpsW += work; fpsMax = Math.max(fpsMax, fpsLast ? now - fpsLast : 0); fpsLast = now;
  if (now - fpsT0 < 2000) return;
  FPS.textContent = `${Math.round((fpsN * 1000) / (now - fpsT0))} fps · วาด ${(fpsW / fpsN).toFixed(0)}ms · สะดุดสุด ${Math.round(fpsMax)}ms`;
  fpsN = 0; fpsW = 0; fpsMax = 0; fpsT0 = now;
}
fitZoomUI();
fitDraftLoad();
fitBuildCtl();
histUI();
requestAnimationFrame(frame);
// ทดสอบอัตโนมัติ (สคริปต์ถ่ายภาพ)
window.__fit = { st, LAYER_EDIT, lsModeSet, lsSelectWhole, lsWarpUI, fitPauseSet, get fitT() { return fitT; }, fitSetFrame, fitSetPiece, fitSetLayer, fitSetTool, get fitHandles() { return fitHandles; }, get fitLay() { return fitLay; }, fitBox: () => fitBoxOf(), lsBox: () => lsBoxOf(), get lsSel() { return lsSel; },
  FIT_CACHE, renderFit, fitSetHide, fitPickAt, PICK_MEMO, lyDispRows, get lySel() { return lySel; }, fitUndo, fitRedo, get fitProbe() { return fitProbe; } };
