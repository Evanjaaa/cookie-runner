// src/town/castle-roof.js
// ─────────────────────────────────────────────────────────────
// ปราสาทแมวเหมียว ชั้น 3 · STARRY ROOFTOP (ผู้ใช้ 7 พ.ย. — สเปกใน CASTLE_DESIGN.md)
//   ดาดฟ้าเปิดโล่ง มุมหน้าตรง · ลาเวนเดอร์/ชมพู/ครีม/ทอง + ฟ้าน้ำเงินอมม่วง (ต่างจากชั้นอื่น) · ใช้ชิ้นร่วมจาก castle-hall.js
//
// เรียงซ้าย → ขวา: ทางลงชั้น 2 (ป้อมเล็ก) · ซุ้มดอกไม้ทอง (จุดถ่ายรูป) · ม้านั่งชมวิว · กล้องดูดาว · กระถางดอกไม้
//   · ประติมากรรมพระจันทร์เสี้ยวทอง (กลางชั้น · ขอพรดาวตก) · ม้านั่ง · กระดานภาพถ่าย · ศาลาพักผ่อน
//   · โคมดาวบนเสาราว + โคมแขวนตามแนวระเบียง
// ฉากหลัง: ฟ้ากว้าง พระจันทร์ ดาวระยิบ เมฆ เนินไกลมีไฟบ้าน — เลื่อนช้ากว่ากล้อง (ลึก) · ราวระเบียงครีมทองเตี้ย ไม่บังวิว
// ของทุกชิ้นอยู่หลังเส้นเท้า — พื้นเดินด้านหน้าว่างตลอดแนว ยืนรวมกลุ่มถ่ายรูปได้
// ฟ้ากลางวัน/เย็น/กลางคืนตามเวลาจริง (castle-sky.js) — ใส่ ?hour=21 ท้ายลิงก์ = ดูเวลาอื่น
// ─────────────────────────────────────────────────────────────
import { H, GY, flat } from './layout.js';
import { rose, spray, rooftopPlant, plantGlow } from './roof-garden.js';
import { drawRoofStars, drawMeteorTail } from './roof-stars.js';
import { balloon, skyLantern, lanternPhase } from './roof-flight.js';
import { drawVista, setVistaReal, vistaOccluders } from './roof-vista.js';
import { skyLights, drawAurora, drawSunDisc, drawHaze, drawGlare, drawRays, drawGrade } from './roof-air.js';
import { lightFxLevel } from './light-fx.js';
import { cached, dropCached, lg, heart, star } from './world.js';
import { sky, mix3, drawMoonPhase } from './castle-sky.js';
import { ShadowStrip, FLOOR, floorLight, floorAhead, drawBackShadows, dropBackShadows, sunLightOn, propLight, RAY_RES } from './sun-light.js';
import { drawLitProp, dropLitProps } from './prop-light.js';
import { GATE, mayBuild } from './warm-gate.js';
import {
  TAU, hash, LAV, SPUR, PINK, LPINK, CREAM, GOLD, SGOLD, GOLD_D,
  rr, archPath, goldV, crownIcon, pawIcon, catFace, label, shaded, drawFloorSegs, boardFrame, boardBanner, boardLive, sparkleHint,
} from './castle-hall.js';

// ── ผัง ───────────────────────────────────────────────────────
export const RW = 2600;
const RAIL_B = GY - 16;            // ฐานราวระเบียง (พื้นดาดฟ้าเริ่มตรงนี้)
const RAIL_T = RAIL_B - 58;        // ราวบนสุด (เตี้ย ไม่บังวิว)
const X = {
  down: 110, arch: 380, bench1: 650, scope: 890, moon: 1300, bench2: 1640, board: 1930, gazebo: 2290,
};
const VB_W = 220, VB_SEATS = [-70, 0, 70];
const PLANTS = [[1040, 1], [1110, 0], [2090, 1]];
const POLES = [260, 760, 1160, 1460, 1800, 2120, 2480];   // เสาโคมแขวน (สายไฟห้อยระหว่างเสา)

export const R_PLACES = [
  { id: 'rDown', kind: 'down', act: 'ลงชั้น 2', name: 'ทางลงชั้น 2', x: X.down - 60, w: 120, h: 190 },
  { id: 'rArch', kind: 'photo', act: 'ถ่ายรูปที่ซุ้มดอกไม้', name: 'ซุ้มดอกไม้', x: X.arch - 85, w: 170, h: 220 },
  { id: 'rBench1', kind: 'bench', name: 'ม้านั่งชมวิว', x: X.bench1 - VB_W / 2, w: VB_W, h: 60, seats: VB_SEATS.map((d) => X.bench1 + d), sitDy: 28 },
  { id: 'rScope', kind: 'scope', act: 'ส่องกล้องดูดาว', name: 'กล้องดูดาว', x: X.scope - 40, w: 80, h: 130 },
  { id: 'rMoon', kind: 'wish', act: 'ขอพรดาวตก', name: 'พระจันทร์เสี้ยวทอง', x: X.moon - 90, w: 180, h: 240 },
  { id: 'rBench2', kind: 'bench', name: 'ม้านั่ง', x: X.bench2 - VB_W / 2, w: VB_W, h: 60, seats: VB_SEATS.map((d) => X.bench2 + d), sitDy: 28 },
  { id: 'rBoard', kind: 'photos', act: 'ดูภาพถ่าย', name: 'กระดานภาพถ่าย', x: X.board - 100, w: 200, h: 170 },
  { id: 'rGazebo', kind: 'bench', name: 'ศาลาพักผ่อน', x: X.gazebo - 116, w: 232, h: 230, seats: [-84, -28, 28, 84].map((d) => X.gazebo + d), sitDy: 28 },
];
for (const p of R_PLACES) p.door = p.x + p.w / 2;
export const R_SPAWN = X.down + 120;

function buildSurfaces() {
  const S = [];
  for (const x of [X.bench1, X.bench2]) S.push(flat('vb:' + x, x - VB_W / 2 + 10, x + VB_W / 2 - 10, GY - 26, { soft: true }));   // เบาะนุ่ม: ยุบเด้ง (main.js)
  S.push(flat('gazebo:seat', X.gazebo - 108, X.gazebo + 108, GY - 28, { soft: true }));
  S.push(flat('moon:base', X.moon - 56, X.moon + 56, GY - 30));
  for (const s of S) { s.x0 = s.pts[0][0]; s.x1 = s.pts[s.pts.length - 1][0]; }
  return S;
}
export const R_SURFACES = buildSurfaces();

export const STAR_LINES = [
  'เห็นกลุ่มดาวแมวนอนขดอยู่ข้างดวงจันทร์ด้วย!',
  'ดาวสีชมพูดวงนั้นกะพริบสามครั้ง — แปลว่าพรุ่งนี้จะโชคดีนะเหมียว',
  'ไกลออกไปเห็นไฟเมืองแมวเหมียวระยิบระยับเลย',
  'กลุ่มดาวปลาทูกำลังว่ายผ่านทางช้างเผือก',
  'ดาวตกมาแล้ว! รีบไปขอพรที่พระจันทร์เสี้ยวเร็ว',
];

// ── ฟ้าตามเวลาจริง (ผู้ใช้ 8 พ.ย. "ปรับท้องฟ้าให้สวยงามมีลูกเล่นยิ่งขึ้น") ─────────────────
//   สีฟ้าผสม กลางวัน/เย็น/กลางคืน ตามเวลาไทย (castle-sky.js) · ดวงอาทิตย์เดินข้ามฟ้าตามชั่วโมงจริง · ดวงจันทร์ข้างขึ้นข้างแรมจริง
//   กลางคืน: แสงเหนือพลิ้ว · โคมลอยขึ้นจากใต้ปราสาท · กลุ่มดาวแมวกะพริบ · ดาวตก · ไฟบ้าน
//   กลางวัน/เย็น: เมฆปุย · ฝูงนก · บอลลูนหน้าแมวลอยผ่าน · รุ้งจาง ๆ
let wishT = -1e9;          // เวลาขอพรล่าสุด (เฟรม) → ฝนดาวตก
/** ขอพร: ฝนดาวตกช่วงสั้น ๆ (main.js เรียกตอนกดที่พระจันทร์) */
export function roofWish(t) { wishT = t; wishBig = false; }
// ── ส่งคำอธิษฐาน (ผู้ใช้ 8 พ.ย.): พิมพ์คำขอพรในหน้าต่างป๊อปอัป → ดาวดวงหนึ่งพาคำอธิษฐานลอยขึ้นจากพระจันทร์ ──
//   ลอยส่ายขึ้นฟ้ามีหางประกาย ป้ายคำอธิษฐานเรืองแสงลอยตามช่วงแรก → ถึงฟ้า = แตกเป็นประกาย แล้วฝนดาวตกใหญ่ (ยาวกว่าแตะพระจันทร์ปกติ)
const WISH_RISE = 150, WISH_TOP = 58;   // จุดจบสูงพอเหนือราวระเบียง แต่ต่ำกว่าแถบปุ่มบนจอ
let wishFly = null, wishBig = false;
// ทางลอย: ขึ้นจากพระจันทร์ เบนขวาเข้าหาพระจันทร์บนฟ้า ส่ายเบา ๆ (ไม่ลอยตรงกลางจอที่ข้อความแจ้งเตือนขึ้น)
const wishE = (u) => 1 - (1 - u) * (1 - u);   // fast out of the sculpture, slow glide into the burst
const wishX = (u) => X.moon + wishE(u) * 150 + Math.sin(u * 6) * 16 * (1 - u);
const wishY = (u) => GY - 160 - wishE(u) * (GY - 160 - WISH_TOP);
/** ส่งคำอธิษฐาน (main.js) — คืนจำนวนเฟรมจนดาวถึงฟ้า */
export function roofWishSend(text, t) {
  wishFly = { t0: t, text: text.length > 26 ? text.slice(0, 25) + '…' : text };
  wishBig = false;
  return WISH_RISE;
}
function drawWishFly(c, camX, vw, t) {
  if (!wishFly) return;
  const u = (t - wishFly.t0) / WISH_RISE;
  if (u >= 1) {
    if (u < 1.35) {
      // ประกายแตกตอนถึงฟ้า
      // วงประกายสองชั้น + แสงวาบกลาง (จุดจบอยู่ใต้แถบปุ่มบน ไม่ตกขอบจอ)
      const b = (u - 1) / 0.35, x = wishX(1), y = WISH_TOP;
      const fl = c.createRadialGradient(x, y, 1, x, y, 44);
      fl.addColorStop(0, `rgba(255,246,210,${0.85 * (1 - b)})`); fl.addColorStop(1, 'rgba(255,246,210,0)');
      c.fillStyle = fl; c.beginPath(); c.arc(x, y, 44, 0, TAU); c.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU, d = 8 + b * 44;
        c.globalAlpha = 1 - b; c.fillStyle = i % 2 ? '#FFFFFF' : '#FFE48A';
        star(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 5 * (1 - b * 0.5), a); c.fill();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.4, d = 4 + b * 26;
        c.globalAlpha = (1 - b) * 0.9; c.fillStyle = i % 2 ? '#FFC4DA' : '#FFFFFF';
        c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2, 0, TAU); c.fill();
      }
      c.globalAlpha = 1;
    } else wishFly = null;
    return;
  }
  if (u >= 1 - 1 / WISH_RISE && !wishBig) { wishBig = true; wishT = t + 1; }
  const x = wishX(u), y = wishY(u);
  // หางประกาย
  for (let k = 1; k <= 10; k++) {
    const v = Math.max(0, u - k * 0.02);
    const px = wishX(v), py = wishY(v);
    c.globalAlpha = (1 - k / 11) * 0.7; c.fillStyle = k % 2 ? '#FFF2B8' : '#FFD0E6';
    c.beginPath(); c.arc(px, py, 3.4 - k * 0.25, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
  const g = c.createRadialGradient(x, y, 1, x, y, 30);
  g.addColorStop(0, 'rgba(255,244,200,.9)'); g.addColorStop(1, 'rgba(255,244,200,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill();
  c.fillStyle = '#FFE48A'; star(c, x, y, 10, -Math.PI / 2 + Math.sin(t * 0.1) * 0.2); c.fill();
  c.fillStyle = '#FFFFFF'; star(c, x, y, 4.4, -Math.PI / 2); c.fill();
  // ป้ายคำอธิษฐานเรืองแสงลอยตามช่วงแรก
  if (u < 0.75) {
    c.save();
    c.globalAlpha = Math.min(1, u * 8) * (1 - Math.max(0, (u - 0.55) / 0.2));
    c.font = '700 12px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(wishFly.text).width + 26, ly = y - 27;   // above the star: never covers the moon sculpture
    c.fillStyle = 'rgba(46,30,96,.72)'; c.beginPath(); c.roundRect(x - w / 2, ly - 12, w, 24, 12); c.fill();
    c.strokeStyle = 'rgba(255,228,138,.85)'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#FFF4D2'; c.fillText(wishFly.text, x, ly + 0.5);
    c.restore();
  }
}


/** เสี้ยวพระจันทร์: วงนอก (x, y, R) ลบวงใน (เยื้อง dx, dy รัศมี r) — ตัดในกรอบวงนอก ไม่ให้วงในล้นออกเป็นวงแหวน */
function crescent(c, x, y, R, dx, dy, r, fill) {
  c.save();
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip();
  c.fillStyle = fill;
  c.beginPath(); c.rect(x - R - 1, y - R - 1, 2 * R + 2, 2 * R + 2); c.arc(x + dx, y + dy, r, 0, TAU); c.fill('evenodd');
  c.restore();
}
// แสงสะท้อนจากโลกช่วยให้ฝั่งเงายังเห็นขอบกลม คงข้างขึ้นข้างแรมตามวันที่จริง
// ใช้ภาพเดียวตลอดฉาก วาดทับเมื่อเฟสเคลื่อนไปประมาณหนึ่งชั่วโมง
let moonCanvas, moonStep;
function drawRoofMoon(c, x, y, phase) {
  const step = Math.floor(phase * 720);
  if (step !== moonStep) {
    if (!moonCanvas) {
      moonCanvas = document.createElement('canvas');
      moonCanvas.width = moonCanvas.height = 384;
    }
    const g = moonCanvas.getContext('2d');
    g.setTransform(2, 0, 0, 2, 192, 192);
    g.clearRect(-96, -96, 192, 192);
    const halo = g.createRadialGradient(0, 0, 24, 0, 0, 96);
    halo.addColorStop(0, '#FFF3CDA6'); halo.addColorStop(.22, '#FFE4AB52');
    halo.addColorStop(.52, '#FFDDCC1F'); halo.addColorStop(1, '#FFDCEC00');
    g.fillStyle = halo; g.fillRect(-96, -96, 192, 192);

    const body = g.createRadialGradient(-6, -10, 1, 0, 0, 30);
    body.addColorStop(0, '#E3D5FC'); body.addColorStop(.8, '#C1ACE4'); body.addColorStop(1, '#EED4F6');
    g.fillStyle = body; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill();
    const lit = g.createRadialGradient(6, -10, 3, 0, 0, 30);
    lit.addColorStop(0, '#FFFEF4'); lit.addColorStop(.7, '#FFF5C9');
    lit.addColorStop(.94, '#FFDDA3'); lit.addColorStop(1, '#FFFBE9');
    // ทำให้รอยต่อสว่างและมืดนวลขึ้น โดยไม่เปลี่ยนวิธีวาดในกล้องดูดาว
    const age = Math.min(phase, 1 - phase);
    for (let j = -4; j <= 4; j++) {
      const p = Math.min(.5, Math.max(0, age + j * .005));
      g.globalAlpha = 1 / (j + 5);
      drawMoonPhase(g, 0, 0, 30, phase > .5 ? 1 - p : p, lit, false, 0);
    }
    g.globalAlpha = 1;
    for (const [px, py, r] of [[-12,-12,6],[-7,-15,4],[14,9,6],[8,13,3],[17,-7,2.6],[-9,16,3.5]]) {
      const dust = g.createRadialGradient(px, py, 0, px, py, r);
      dust.addColorStop(0, '#FFE5CB14'); dust.addColorStop(.58, '#DFA17A29'); dust.addColorStop(1, '#DB92B100');
      g.fillStyle = dust; g.fillRect(px - r, py - r, r * 2, r * 2);
      g.strokeStyle = '#FFFEF061'; g.lineWidth = .72;
      g.beginPath(); g.arc(px, py, r * .78, .45, 2.2); g.stroke();
    }
    g.strokeStyle = '#FFF9E6C9'; g.lineWidth = 1.1;
    g.beginPath(); g.arc(0, 0, 29.7, 0, TAU); g.stroke();
    moonStep = step;
  }
  c.drawImage(moonCanvas, x - 96, y - 96, 192, 192);
}

// จากใต้ปราสาทขึ้นมาหน้าป่า เลื่อนตามกล้องมากกว่าทิวเขา (.32) แต่น้อยกว่าราว (1)
function drawFlights(c, camX, vw, t, dayA, nightA) {
  c.save();
  const wind = camX * .45;
  // บอลลูนทึบเต็ม 100% ตลอดช่วงที่บิน (ผู้ใช้ 20 ธ.ค. 2026: ตอนเย็นจางเป็นภาพซ้อนทับดวงจันทร์) · ฟ้ามืดเกือบหมด (dayA ≤ .3 ≈ 18.45 น.) = ไม่บิน
  if (dayA > .3) {
    for (let i = 0; i < 3; i++) {
      const u = (t / 3600 + .35 + i / 3) % 1;
      const x = wind + 535 + i * 555 + u * 128 + 12 * Math.sin(.006 * t + i);
      if (x < camX - 32 || x > camX + vw + 32) continue;
      const y = RAIL_B + 42 - 410 * u + 3 * Math.sin(.009 * t + i);
      c.globalAlpha = Math.min(1, (1 - u) * 9);   // จางเฉพาะตอนลอยพ้นยอดฟ้า
      balloon(c, x, y, i === 1 ? 'heart' : 'cat', .36);
    }
  }
  // โคมลอยทึบเต็ม 100% เหมือนบอลลูน (ผู้ใช้ 20 ธ.ค.) · ฟ้ายังสว่างเกือบหมด (nightA ≤ .3) = ยังไม่ปล่อยโคม
  if (nightA > .3) {
    for (let i = 0; i < 9; i++) {
      const u = lanternPhase(t, i);
      const x = wind + 42 + i * 222 + 50 * u + 13 * Math.sin(.008 * t + i);
      if (x < camX - 30 || x > camX + vw + 30) continue;
      c.globalAlpha = Math.min(1, (1 - u) * 6);
      skyLantern(c, x, RAIL_B + 32 - 380 * u, .23 + hash(i * 7) * .09, i % 3 === 0);
    }
  }
  c.restore();
}

/** สีฟ้าไล่บนลงล่าง: เก็บเป็นแถบบางความละเอียดเท่าจอ ทำใหม่เฉพาะตอนสีเปลี่ยน แล้วยืดเต็มกว้าง (เบากว่าคิดสีไล่ทั้งจอใหม่ทุกเฟรม) */
let skyCv = null, skySig = '';
function skyFill(c, x0, w, stops) {
  const k = c.getTransform().d, up = Math.ceil(400 * k), hh = up + Math.ceil(RAIL_B * k), sig = k + '|' + stops.join();
  if (sig !== skySig) {
    skyCv ||= document.createElement('canvas'); skyCv.width = 2; skyCv.height = hh;
    const g = skyCv.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, up); g.fillStyle = lg(g, 0, -400, 0, RAIL_B, stops); g.fillRect(-1, -up / k, 4 / k + 1, hh / k);
    skySig = sig;
  }
  c.drawImage(skyCv, x0, -up / k, w, hh / k);
}
/** แดดเย็นกวาดข้ามพื้น (ซ้าย→ขวา = ใกล้ดวงอาทิตย์→ไกล) เก็บเป็นแถบเดียว */
let duskCv = null;
function duskStrip() {
  if (!duskCv) {
    duskCv = document.createElement('canvas'); duskCv.width = 1024; duskCv.height = 2;
    const g = duskCv.getContext('2d');
    g.fillStyle = lg(g, 0, 0, 1024, 0, [[0, '#FFB654B8'], [.3, '#FF9C8450'], [.62, '#A84C8058'], [1, '#54307CB0']]); g.fillRect(0, 0, 1024, 2);
  }
  return duskCv;
}

function drawSky(c, camX, vw, t) {
  const S = sky(), x0 = camX - 10, w = vw + 20, real = sunLightOn();
  setVistaReal(real);
  const nightA = S.night + S.dusk * 0.4, dayA = S.day + S.dusk * 0.75;
  // ไล่ครามไปหาไออุ่นที่เส้นขอบฟ้า ฟ้ารุ่งเช้าจะออกชมพูมากกว่าตอนเย็น
  // ให้สีเย็นชัดตั้งแต่แดดคล้อย โดยไม่เร่งเวลาของดวงอาทิตย์และดวงดาว
  const tint = S.am || !S.dusk ? S : { day: S.day ** 2, dusk: 1 - S.day ** 2 - S.night, night: S.night };
  const stops = [
    [0, mix3(tint, '#4778CD', '#443B96', '#100F38')], [.54, mix3(tint, '#67ADF7', S.am ? '#665ABC' : '#63479D', '#171C55')],
    [.68, mix3(tint, '#9CD6FF', S.am ? '#DA92DC' : '#D15099', '#353792')],
    [.8, mix3(tint, '#D0EBFF', S.am ? '#FFB5CD' : '#FF8966', '#6754B3')],
    [.9, mix3(tint, '#FFF3FB', S.am ? '#FFD193' : '#FFBD66', '#B889DD')], [1, mix3(tint, '#FFF4E6', '#FFE5BA', '#FEC5DB')]];
  if (real) skyFill(c, x0, w, stops); else { c.fillStyle = lg(c, 0, -400, 0, RAIL_B, stops); c.fillRect(x0, -400, w, RAIL_B + 400); }
  // ── กลางคืน ──
  if (nightA > 0.02) {
    // แสงเหนือ: ริบบิ้นมิ้นต์/ชมพู/ม่วงพลิ้วช้า ๆ (เลื่อน 5%)
    const ap = camX * 0.95;
    if (real) drawAurora(c, camX, vw, t, S.night);
    else for (const [i, col, base, A] of [[0, '81,231,227', 43, 24], [1, '236,126,255', 68, 20], [2, '170,150,255', 28, 12]]) {
      c.save();
      c.globalAlpha = nightA * (0.55 + 0.25 * Math.sin(t * 0.008 + i * 2));
      const g = c.createLinearGradient(0, base - 70, 0, base + 30);
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.75, `rgba(${col},.32)`); g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath();
      const yAt = (x) => base + Math.sin((x - ap) / 170 + t * 0.006 + i * 1.7) * A + Math.sin((x - ap) / 61 + t * 0.011) * 5;
      c.moveTo(x0, yAt(x0) - 70);
      for (let x = x0; x <= x0 + w + 20; x += 20) c.lineTo(x, yAt(x) - 70 - Math.sin((x - ap) / 90 + i) * 14);
      for (let x = x0 + w + 20; x >= x0; x -= 20) c.lineTo(x, yAt(x) + 22);
      c.closePath(); c.fill();
      c.restore();
    }
    const mx = vw * S.moonPos.x, my = S.moonPos.y;
    drawRoofStars(c, camX, vw, t, nightA, mx, my);
    // จันทร์ขึ้นหลังสันเขา คงข้างขึ้นข้างแรมตามวันจริง
    c.globalAlpha = S.night + S.dusk * .74;
    drawRoofMoon(c, camX + mx, my, S.moon);
    c.globalAlpha = 1;
  }
  // ── กลางวัน / เย็น ──
  if (dayA > 0.02) {
    // ดวงอาทิตย์เดินข้ามฟ้าตามเวลาจริง (เช้าซ้าย → เที่ยงสูง → เย็นขวาต่ำ)
    const u = S.sunU, sx = camX + vw * (0.08 + 0.84 * u), sy = 60 + (1 - Math.sin(u * Math.PI)) * 150;
    const warm = S.dusk / Math.max(0.01, S.dusk + S.day);
    if (real) drawSunDisc(c, camX, vw, S);
    else {
      c.globalAlpha = dayA;
      const g = c.createRadialGradient(sx, sy, 6, sx, sy, 150);
      g.addColorStop(0, warm > 0.5 ? 'rgba(255,214,150,.85)' : 'rgba(255,252,226,.9)'); g.addColorStop(0.3, 'rgba(255,236,200,.35)'); g.addColorStop(1, 'rgba(255,236,200,0)');
      c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 150, 0, TAU); c.fill();
      c.save(); c.translate(sx, sy); c.rotate(t * 0.002);
      c.fillStyle = `rgba(255,246,214,${(0.25 + 0.1 * Math.sin(t * 0.02)).toFixed(3)})`;
      for (let k = 0; k < 10; k++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(-5, 30); c.lineTo(0, 62); c.lineTo(5, 30); c.fill(); }
      c.restore();
      c.fillStyle = warm > 0.5 ? '#FFCB8C' : '#FFF6D6'; c.beginPath(); c.arc(sx, sy, 24, 0, TAU); c.fill();
    }
    // รุ้งจาง ๆ (กลางวันเต็มที่)
    if (S.day > 0.5) {
      const rx = camX * 0.8 + 900;
      if (rx > x0 - 400 && rx < x0 + w + 400) {
        c.globalAlpha = (S.day - 0.5) * 0.5; c.lineWidth = 8;
        ['#FF9EB8', '#FFC98A', '#FFF09A', '#A8E6A8', '#9ED2FF', '#C5A4E8'].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(rx, RAIL_B + 40, 260 - i * 8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); });
      }
    }
    // ฝูงนกบินข้ามฟ้า
    for (let f = 0; f < 2; f++) {
      const fx = camX + ((t * (0.5 + f * 0.2) + f * 700) % (vw + 400)) - 200, fy = 90 + f * 70 + Math.sin(t * 0.01 + f) * 8;
      for (let j = 0; j < 4; j++) {
        const x = fx - j * 16, y = fy + (j % 2) * 8 + j * 3, fl = Math.sin(t * 0.25 + j * 1.3) * 3.4;
        c.globalAlpha = dayA * 0.8; c.strokeStyle = '#6E5B9C'; c.lineWidth = 1.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(x - 6, y - fl); c.quadraticCurveTo(x - 3, y - 2, x, y); c.quadraticCurveTo(x + 3, y - 2, x + 6, y - fl); c.stroke();
      }
    }
    c.globalAlpha = 1;
  }
  // ดาวตก: นาน ๆ ที 1 ดวง (กลางคืน) · ขอพร = ฝนดาวตก 3 วิ (กลางวันเป็นดาวทอง)
  const shower = t - wishT < (wishBig ? 300 : 180);
  const n = shower ? (wishBig ? 12 : 7) : nightA > 0.4 ? 1 : 0;
  for (let i = 0; i < n; i++) {
    const per = shower ? 50 : 420, ph = ((t + i * 37) % per) / per, seed = Math.floor((t + i * 37) / per) + i * 11;
    if (!shower && ph > 0.14) continue;
    const u = shower ? ph : ph / 0.14;
    const sx = camX + vw * (0.15 + hash(seed) * 0.7) + u * 160, sy = 20 + hash(seed * 1.3) * 90 + u * 70;
    const gold = S.day > 0.5;
    c.globalAlpha = 1 - u;
    drawMeteorTail(c, sx, sy, gold);
    c.globalAlpha = 1;
    c.fillStyle = gold ? `rgba(255,214,110,${1 - u})` : `rgba(255,246,214,${1 - u})`; star(c, sx, sy, gold ? 5 : 4, t * 0.1); c.fill();
  }
  drawVista(c, camX, vw, t, S, real ? skyLights(S, vw).main.x : null);
  drawFlights(c, camX, vw, t, S.day + .92 * S.dusk, S.night + .78 * S.dusk);
  // แดดลอดสันเขา อยู่หลังราวกับสิ่งของ และจางหายเมื่ออาทิตย์ลับขอบฟ้า
  if (real) drawHaze(c, camX, vw, S, RAIL_B);
  else if (S.dusk > .01 && lightFxLevel()) {
    const sx = camX + vw * (.08 + .84 * S.sunU), sy = 60 + (1 - Math.sin(S.sunU * Math.PI)) * 150;
    c.save(); c.globalAlpha = Math.sqrt(S.dusk) * (1 - S.night) * (.7 + .1 * lightFxLevel());
    c.drawImage(horizonLight(), sx - 140, sy - 90);
    c.restore();
  }
}

// ── พื้นดาดฟ้า + ราวระเบียง ──────────────────────────────────────
// วงแสงไล่ขอบนุ่มทั้งแสงบนพื้นและเงาสัมผัส
function pool(c, x, y, rx, ry, rgb, strength) {
  c.save(); c.translate(x, y); c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(' + rgb + ',' + strength + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2);
  c.restore();
}

// วาดแสงฟุ้งครั้งเดียวในกรอบเล็ก แล้วเลื่อนตามตำแหน่งดวงอาทิตย์
let horizon;
function horizonLight() {
  if (!horizon) {
    horizon = document.createElement('canvas');
    horizon.width = 280; horizon.height = 180;
    const g = horizon.getContext('2d');
    pool(g, 140, 90, 140, 90, '255,166,52', .55);
    pool(g, 140, 90, 58, 47, '255,221,91', .94);
    pool(g, 140, 90, 61, 3, '255,252,181', .56);
    pool(g, 140, 90, 22, 22, '255,252,194', 1);
    pool(g, 140, 90, 8, 8, '255,255,255', 1);
  }
  return horizon;
}

// ── พื้นแบบ shader: ลายหิน + ฟ้าสะท้อน + เงาเสาราวจาง ๆ × เงานุ่ม + แดดที่ตก อบรวมเป็นภาพเดียวช่วงละ 400 ──
const FSEG = 400, floorCv = [];
function drawFloorLit(c, camX, vw) {
  const F = floorLight(ROOF_STRIPS, RAIL_B, H, litNow), k = c.getTransform().a, sig = F.sig + '|' + k.toFixed(3), S = sky();
  let budget = litNow ? 99 : 1;   // แสงเปลี่ยน = ทำใหม่เฟรมละช่วง
  for (let i = Math.max(0, Math.floor((camX - 20) / FSEG)), n = Math.min(Math.ceil(RW / FSEG) - 1, Math.floor((camX + vw + 20) / FSEG)); i <= n; i++) {
    let e = floorCv[i];
    if (!e || (e.sig !== sig && budget-- > 0)) { if (!mayBuild()) continue; e = floorCv[i] = { cv: bakeFloor(e?.cv, F, i * FSEG, i * FSEG + FSEG + 4, k), sig }; }
    c.drawImage(e.cv, i * FSEG, RAIL_B, FSEG + 4, H - RAIL_B + 2);
  }
  if (S.dusk > .01) {   // แดดเย็นกวาดข้ามพื้น: ฝั่งดวงอาทิตย์ทอง ฝั่งไกลอมม่วง
    const a = camX - 1, b = camX + vw + 1;
    c.save(); c.globalAlpha = (.24 + .1 * lightFxLevel()) * S.dusk * FLOOR.sun;
    if (!S.am) { c.translate(a + b, 0); c.scale(-1, 1); }   // เย็น = ดวงอาทิตย์อยู่ขวา
    c.drawImage(duskStrip(), a, RAIL_B, b - a, H - RAIL_B + 2); c.restore();
  }
  drawGlare(c, camX, vw, S, RAIL_B + 3, H - RAIL_B - 2, FLOOR.sun);
}
/** ออกจากดาดฟ้าแล้ว: คืนหน่วยความจำภาพใหญ่ (ของที่ลงแสง ภาพนิ่ง พื้น เงาบนราว ~95 MB บนไอแพด) — รูปทรง/แผนที่แสงเก็บไว้ กลับมาอบตอนม่านปิด */
export function leaveRoof() {
  dropLitProps('roof:'); dropCached('roof:'); dropBackShadows();
  for (const e of floorCv) if (e) e.cv.width = 0;
  floorCv.length = 0;
}
function bakeFloor(cv, F, a, b, k) {
  const h = H - RAIL_B + 2, w = b - a, S = F.S;
  cv ||= document.createElement('canvas');
  cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  const g = cv.getContext('2d');
  g.setTransform(k, 0, 0, k, -a * k, -RAIL_B * k);
  floorRange(g, a, b, false);
  // หินขัดมองเฉียง ๆ ใกล้ราวเห็นขอบฟ้าสะท้อน ใกล้ตัวเห็นเนื้อหิน
  const m = (d, u, n) => mix3(S, d, u, n).replace('rgb(', 'rgba(').replace(')', ','), col = m('#D9ECFF', '#FF9F7E', '#7C7BE0');
  g.fillStyle = lg(g, 0, RAIL_B + 5, 0, RAIL_B + 82, [[0, col + FLOOR.sheen + ')'], [.35, col + FLOOR.sheen * .6 + ')'], [1, col + '0)']]);
  g.fillRect(a, RAIL_B + 5, w, 77);
  railShade(g, a, b);   // ไม่มีราวสะท้อนกลับหัว เหลือเงาเสาจาง ๆ แบบเดิม (ผู้ใช้ 22 ธ.ค.)
  if (S.night > .02) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(136,126,214,${(.5 * S.night).toFixed(3)})`; g.fillRect(a, RAIL_B, w, h); }
  g.globalCompositeOperation = 'multiply'; g.drawImage(F.mul, a, 0, w, F.h, a, RAIL_B, w, F.h);
  g.globalCompositeOperation = 'overlay'; g.drawImage(F.lit, a, 0, w, F.h, a, RAIL_B, w, F.h);
  return cv;
}

function drawFloor(c, camX, vw) {
  if (sunLightOn()) { drawFloorLit(c, camX, vw); return; }
  drawFloorSegs(c, camX, vw, 'roof:marble', RW, floorRange);
  const level = lightFxLevel();
  if (!level) return;
  // ตำแหน่งแสงสะท้อนตามดวงอาทิตย์และดวงจันทร์ ใช้น้ำหนักต่อเนื่องในช่วงเปลี่ยนเวลา
  const S = sky();
  c.save(); c.globalAlpha = level * .28;
  if (S.night) {
    c.fillStyle = 'rgba(85,70,165,' + .46 * S.night + ')';
    c.fillRect(camX - 1, RAIL_B, vw + 2, H - RAIL_B + 2);
  }
  if (S.dusk > .01) {
    // พื้นหินรับสีจากขอบฟ้า ฝั่งไกลแดดยังสะท้อนม่วงของท้องฟ้าด้านบน
    const a = camX - 1, b = camX + vw + 1;
    c.fillStyle = lg(c, S.am ? a : b, 0, S.am ? b : a, 0,
      [[0, '#FFB344CB'], [.26, '#FF998575'], [.62, '#AD487B60'], [1, '#583276A6']]);
    c.globalAlpha = (.32 + .16 * level) * S.dusk;
    c.fillRect(a, RAIL_B, b - a, H - RAIL_B + 2);
    c.globalAlpha = level * .28;
  }
  if (S.day + S.dusk > 0) pool(c, camX + vw * (.08 + .84 * S.sunU), 363, 215, 49, '255,240,174', .56 * S.day + .85 * S.dusk);
  if (S.night > 0) pool(c, camX + vw * S.moonPos.x, 364, 168, 47, '227,247,255', .94 * S.night);
  c.restore();
}

/** เงาจาง ๆ ที่ทอดจากเสาราว */
function railShade(c, x0, x1) {
  for (let x = Math.floor(x0 / 80) * 80; x <= x1 + 80; x += 80) {
    c.fillStyle = lg(c, 0, 319, 0, 354, [[0, '#75549F42'], [1, '#75549F00']]);
    c.beginPath(); c.moveTo(x - 6, 319); c.lineTo(x + 6, 319);
    c.lineTo(x - 9, 354); c.lineTo(x - 28, 354); c.fill();
  }
}
/** หินขัดลาเวนเดอร์ · ลายต่อเนื่องข้ามช่วงแคช ขอบฝังทองลายดาว */
function floorRange(c, x0, x1, shade = true) {
  const w = x1 - x0;
  c.fillStyle = lg(c, 0, RAIL_B, 0, H, [[0, '#AA91D0'], [.34, '#D5C3EF'], [.82, '#EDDEF7'], [1, '#D6BDE9']]);
  c.fillRect(x0, RAIL_B, w, H - RAIL_B + 2);
  c.fillStyle = goldV(c, RAIL_B, RAIL_B + 5); c.fillRect(x0, RAIL_B, w, 5);
  const rows = [319, 337, 365, 401, 439];
  for (let j = 1; j < rows.length; j++) {
    const top = rows[j - 1], bot = rows[j], step = 74 + 11 * j;
    for (let i = Math.floor(x0 / step) - 1; i * step < x1 + step; i++) {
      const x = i * step - (j % 2) * step / 2;
      c.fillStyle = lg(c, x, top, x + step * .85, bot, [[0, '#FFFFFF68'], [.38, '#FFFFFF22'], [.46, '#FFFFFF48'], [1, '#FFFFFF18']]);
      c.beginPath(); c.roundRect(x + .6, top, step - 1.2, bot - top - 1.2, 2); c.fill();
      c.fillStyle = '#FFFFFF84'; c.fillRect(x + 2, top, step - 4, 1);
    }
  }
  // เงาที่ทอดจากราว และแสงโคมเหนือเสา
  if (shade) railShade(c, x0, x1);
  for (const x of POLES) {
    if (x + 52 < x0 || x - 52 > x1) continue;
    pool(c, x, 333, 52, 18, '255,230,158', .48);
    pool(c, x, 348, 10, 32, '255,243,197', .76);
  }
  c.fillStyle = lg(c, 0, 389, 0, 404, [[0, '#B490D14A'], [.4, '#CDBCE555'], [1, '#FFFFFF4D']]);
  c.fillRect(x0, 389, w, 15);
  c.fillStyle = '#DFB46DB8'; c.fillRect(x0, 389, w, 1); c.fillRect(x0, 402, w, 1);
  for (let x = Math.floor(x0 / 80) * 80; x <= x1 + 14; x += 80) {
    c.fillStyle = '#FFFBEB'; star(c, x, 396, 8.5, -Math.PI / 2); c.fill();
    c.fillStyle = '#E9BA78'; star(c, x, 396, 5.8, -Math.PI / 2); c.fill();
    for (const d of [-12, 12]) { c.beginPath(); c.arc(x + d, 396, 1.5, 0, TAU); c.fill(); }
  }
}

// เก็บรูปทรงที่ความละเอียดฉาก 1 เท่า เฉพาะของนิ่งที่มีอยู่บนดาดฟ้า
// ใช้ช่องเดิมเมื่อเปลี่ยนขนาดจอ ไม่สะสมภาพตามชั่วโมงหรือระดับแสง
const propLights = new Map();
function captureProp(key, g, w, h) {
  let entry = propLights.get(key);
  if (!entry) {
    const layer = () => {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(w); cv.height = Math.ceil(h);
      return cv.getContext('2d');
    };
    entry = { mask: layer(), light: layer(), tone: null };
    propLights.set(key, entry);
  }
  const k = g.getTransform().a;
  entry.mask.clearRect(0, 0, w, h);
  entry.mask.drawImage(g.canvas, 0, 0, w * k, h * k, 0, 0, w, h);
  entry.tone = null;
}

function lightProp(c, key, x, y, w, h) {
  const level = lightFxLevel(), S = sky();
  const real = sunLightOn();   // แสงเงาสมจริง: กลางวันก็มีด้านรับแสง/ด้านเงา (เดิมมีแค่เย็นกับกลางคืน)
  const amount = S.dusk + .68 * S.night + (real ? .8 * S.day : 0);
  if (!level || amount < .01) return;
  const entry = propLights.get(key); if (!entry) return;   // รอบอบล่วงหน้าข้ามชิ้นนี้ไปก่อน (warm-gate.js) — ขึ้นจอจริงมีครบเสมอ
  const left = S.am && S.night < .5;
  const tone = S.key + (left ? 'L' : 'R') + (real ? 'S' : '');
  if (entry.tone !== tone) {
    const g = entry.light, mask = entry.mask.canvas;
    const dir = left ? -1 : 1;
    g.save(); g.clearRect(0, 0, w, h);
    // เลื่อนเงารูปทรงเข้าด้านใน ให้แสงจับเฉพาะกลีบและขอบที่หันรับแสง
    const high = real ? S.day : 0;   // แดดเที่ยงมาจากด้านบน → ขอบบนของกลีบ/บัว/หลังคารับแสง
    const dxLight = -dir * (1.35 - S.night - .9 * high), dyLight = .65 + S.night + .75 * high;
    g.drawImage(mask, dxLight * 2.5, dyLight * 2.5);
    g.globalAlpha = .65; g.drawImage(mask, dxLight, dyLight);
    g.globalCompositeOperation = 'source-out';
    g.fillStyle = mix3(S, '#FFFBCB', '#FFF49C', '#C6E9FF');
    g.globalAlpha = .74; g.fillRect(0, 0, w, h);
    // ราวยาวต่อกัน ใช้การไล่สีบนลงล่างเพื่อให้รอยต่อกลืนกัน
    const dx = key === 'roof:railPanel' ? 0 : dir * w * .38 * (1 - .75 * high);
    const tint = g.createLinearGradient(w / 2 - dx, h * (.8 + .16 * high), w / 2 + dx, h * (.2 - .12 * high));
    const color = (sun, moon, alpha, noon = null, noonA = 0) => {
      const w = noon ? high : 0;
      const rgb = sun.map((v, i) => Math.round((v + (moon[i] - v) * S.night) * (1 - w) + (noon ? noon[i] * w : 0)));
      return 'rgba(' + rgb + ',' + (alpha + (noonA - alpha) * w) + ')';
    };
    tint.addColorStop(0, color([79, 31, 83], [37, 27, 118], .43, [98, 70, 168], .36));
    tint.addColorStop(.44, color([169, 62, 68], [68, 57, 158], .28, [150, 120, 205], .12));
    tint.addColorStop(.72, color([255, 157, 53], [105, 107, 210], .28, [255, 246, 214], .08));
    tint.addColorStop(1, color([255, 221, 106], [181, 220, 255], .52, [255, 247, 208], .34));
    g.globalCompositeOperation = 'destination-over';
    g.globalAlpha = 1; g.fillStyle = tint; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(mask, 0, 0);
    g.restore(); entry.tone = tone;
  }
  c.save(); c.globalAlpha = amount * (.55 + .15 * level);
  c.drawImage(entry.light.canvas, x, y, w, h); c.restore();
}

/** เก็บภาพสะท้อนและเงาไว้ในภาพแคชของชิ้นนั้น วาดจริงเฉพาะเมื่อสร้างแคช
 *  ฐานอยู่ก่อนขอบล่างเดิม 2 หน่วย รวมถึงกระถางที่เลื่อนจุดกำเนิดมาที่พื้น */
function polished(c, key, x, y, w, h, draw) {
  if (sunLightOn()) {   // แสงเงาตกบนตัวของ (prop-light.js) — ยังอบไม่เสร็จ = วาดแบบเดิมไปก่อน
    const extra = Math.min(62, Math.ceil(h * .36)), id = key.replace(/^roof:|:v\d+$/g, '').replace(/\d*:\d+$/, '');
    if (drawLitProp(c, { key, x, y, w, h, extra, art: draw, base: (g) => polishedBase(g, key, x, y, w, h, draw), depth: DEPTH[id], now: litNow || GATE.busy }, propLight())) return;
  }
  polishedBase(c, key, x, y, w, h, draw);
  lightProp(c, key, x, y, w, h);
}
/** อบให้เสร็จทันทีตอนม่านปิดจอ (main.js ROOF.warm) */
let litNow = false;
export function warmRoofLight(fn) { litNow = true; try { fn(); } finally { litNow = false; } }
/**
 * ผังความลึกของแต่ละชิ้น (พิกัดในกรอบของชิ้น หน่วยฉาก · z = ยื่นออกมาหน้าผนังกี่หน่วย · ตัวหลังทับตัวหน้า)
 * r = สี่เหลี่ยม x0 y0 x1 y1 · e = วงรี cx cy rx ry · p = หลายเหลี่ยม
 */
const DEPTH = {
  down: [['r', 27, 114, 40, 250, 6], ['r', 130, 114, 143, 250, 6], ['r', 53, 164, 115, 250, 6], ['e', 84, 172, 31, 24, 6], ['r', 60, 172, 108, 250, -5], ['e', 84, 174, 24, 20, -5], ['r', 60, 180, 108, 184, 1],
    ['r', 14, 108, 155, 116, 17], ['p', [84, 26, 158, 103, 10, 103], 20], ['r', 11, 101, 156, 110, 25], ['e', 84, 131, 15, 14, 7], ['e', 84, 143, 27, 9, 11], ['e', 84, 152, 8, 8, 13],
    ['e', 31, 108, 6, 6, 27], ['e', 32, 130, 12, 10, 14], ['e', 35, 154, 6, 6, 12], ['e', 39, 175, 12, 10, 14], ['e', 38, 200, 7, 6, 12], ['e', 38, 220, 13, 11, 14], ['e', 31, 245, 7, 6, 14], ['e', 130, 162, 8, 14, 13], ['r', 46, 245, 122, 255, 12], ['e', 131, 238, 16, 13, 17]],
  arch: [['r', 0, 0, 236, 262, 9], ['e', 118, 96, 64, 46, -4], ['r', 45, 100, 52, 262, 5], ['r', 183, 100, 190, 262, 5], ['e', 118, 38, 38, 13, 20], ['p', [108, 40, 128, 40, 136, 76, 100, 76], 16], ['e', 118, 22, 17, 11, 22], ['r', 14, 230, 48, 259, 10], ['r', 192, 230, 222, 259, 10], ['e', 26, 217, 26, 16, 19], ['e', 207, 217, 27, 16, 19]],
  bench: [['r', 0, 0, 248, 14, 5], ['p', [30, 14, 70, 7, 124, 4, 178, 7, 220, 14, 220, 20, 178, 13, 124, 10, 70, 13, 30, 20], 6], ['r', 20, 14, 230, 44, 0], ['e', 53, 36, 12, 11, 5], ['e', 123, 36, 12, 11, 5], ['e', 193, 36, 12, 11, 5], ['r', 19, 43, 88, 60, 12], ['r', 89, 43, 158, 60, 12], ['r', 159, 43, 228, 60, 12], ['r', 18, 59, 228, 64, 7], ['r', 12, 26, 24, 60, 13], ['r', 224, 26, 238, 60, 13], ['e', 17, 28, 17, 13, 16], ['e', 230, 28, 17, 13, 16]],
  scope: [['r', 0, 0, 150, 152, 0], ['p', [6, 74, 28, 72, 108, 8, 126, 30, 40, 82, 18, 92], 17], ['e', 24, 122, 14, 6, 9], ['r', 40, 108, 92, 115, 5]],
  flowers: [['r', 0, 0, 84, 101, 14], ['r', 14, 98, 70, 104, 7], ['r', 16, 104, 68, 131, 0], ['e', 42, 116, 9, 10, 3], ['r', 26, 131, 58, 139, 5]],
  moon: [['r', 0, 0, 208, 180, 10], ['e', 112, 118, 62, 19, 17], ['e', 74, 114, 20, 18, 20], ['e', 180, 128, 18, 32, 16], ['e', 104, 157, 13, 13, 14], ['r', 90, 180, 122, 217, 0], ['e', 82, 206, 12, 14, 4], ['e', 126, 206, 12, 14, 4], ['r', 38, 215, 170, 225, 13], ['r', 40, 225, 168, 246, 5], ['r', 42, 229, 166, 233, 8], ['r', 44, 243, 164, 247, 9]],
  board: [['r', 0, 0, 284, 228, -6], ['r', 30, 40, 250, 160, 7], ['r', 39, 48, 241, 150, 0], ['p', [54, 32, 76, 24, 142, 20, 208, 24, 226, 32, 226, 56, 206, 54, 142, 48, 76, 54, 54, 56], 17], ['e', 36, 42, 19, 16, 15], ['e', 248, 42, 19, 16, 15], ['e', 36, 156, 17, 12, 14], ['e', 248, 156, 17, 12, 14]],
  gazebo: [['r', 0, 0, 344, 314, -15], ['r', 108, 150, 118, 240, -9], ['r', 226, 150, 236, 240, -9], ['r', 60, 232, 284, 284, -5], ['e', 88, 264, 13, 12, 0], ['e', 144, 265, 11, 11, 0], ['e', 200, 264, 13, 12, 0], ['e', 256, 265, 11, 11, 0], ['r', 62, 281, 282, 299, 5],
    ['p', [60, 150, 108, 150, 76, 236, 70, 290, 58, 290], 5], ['p', [284, 150, 236, 150, 268, 236, 274, 290, 286, 290], 5], ['r', 44, 148, 63, 290, 11], ['r', 281, 148, 300, 290, 11], ['r', 38, 290, 306, 301, 9], ['r', 24, 300, 320, 314, 15], ['e', 72, 236, 15, 11, 13], ['e', 272, 236, 15, 11, 13],
    ['r', 18, 132, 326, 155, 21], ['p', [172, 36, 250, 62, 330, 104, 334, 124, 10, 124, 14, 104, 94, 62], 24], ['r', 12, 121, 332, 137, 28], ['e', 53, 131, 24, 18, 34], ['e', 291, 131, 24, 18, 34]],
};
const RAIL_DEPTH = (() => {   // ราว 1 ช่วง 80 หน่วย (กรอบเริ่ม −10, สูงจากยอดหัวเสา 20)
  const D = [['r', 0, 0, 500, 100, 0]], t = 20;
  for (let x = -80; x < 500; x += 80) { const p = x + 10 + 80; D.push(['e', p + 40, t + 31, 10, 10, 5]); }
  D.push(['r', 0, t, 500, t + 11, 9], ['r', 0, t + 48, 500, t + 60, 7]);
  for (let x = -80; x < 500; x += 80) { const p = x + 10 + 80; D.push(['r', p - 8, 0, p + 8, 100, 11]); }
  return D;
})();
function polishedBase(c, key, x, y, w, h, draw) {
  const base = y + h - 2, depth = Math.min(62, Math.ceil(h * .36));
  shaded(c, key + ':polished', x, y, w, h + depth, (g) => {
    draw(g);
    captureProp(key, g, w, h);
    g.save();
    const k = g.getTransform().a;
    g.translate(0, base); g.scale(1, -1);
    g.globalAlpha = .34;
    g.drawImage(g.canvas, 0, 0, w * k, (h - 2) * k, x, -depth, w, depth);
    g.restore();
    g.save(); g.globalCompositeOperation = 'destination-out';
    g.fillStyle = lg(g, 0, base, 0, base + depth, [[0, '#0000'], [.52, '#000B'], [1, '#000F']]);
    g.fillRect(x, base, w, depth + 2); g.restore();
    g.save(); g.globalCompositeOperation = 'destination-over';
    if (draw === drawArchArt) {
      for (const d of [-1, 1]) pool(g, X.arch + d * 84, base, 32, 7, '78,51,136', .54);
      g.restore(); return;
    }
    pool(g, x + w / 2, base, w * .5, 10, '78,51,136', .3);
    pool(g, x + w / 2, base, w * .43, 4, '81,48,138', .42);
    g.restore();
  });
}

/** ราวระเบียงหนึ่งช่วง 80 หน่วย (แคช): เสาครีมหัวทอง + แผงลายอุ้งเท้า */
function drawRailPiece(c) {
  c.fillStyle = 'rgba(40,20,90,.18)'; c.fillRect(0, RAIL_B - 4, 80, 4);
  // ลูกกรงหินอ่อน หัวเสาทอง และจี้อุ้งเท้าเคลือบมุก
  const mid = (RAIL_T + RAIL_B) / 2 + 2;
  for (const x of [13, 29, 51, 67]) {
    c.fillStyle = lg(c, x - 5, 0, x + 5, 0, [[0, '#C2ACD7'], [.5, '#FFFBF2'], [.8, '#F5E6E6'], [1, '#CEB6CD']]);
    c.beginPath(); c.moveTo(x - 5, mid - 21);
    c.bezierCurveTo(x + 3, mid - 1, x - 10, mid - 1, x - 4, mid + 20);
    c.lineTo(x + 4, mid + 20); c.bezierCurveTo(x + 10, mid - 1, x - 3, mid - 1, x + 5, mid - 21); c.fill();
    rr(c, x - 4, mid - 15, 8, 3, 1.5, GOLD);
    rr(c, x - 6, mid + 16, 12, 4, 2, CREAM);
  }
  for (const [dy, tone] of [[-1, GOLD], [1, SGOLD]]) {
    c.strokeStyle = tone; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(5, mid - 20 * dy); c.quadraticCurveTo(40, mid + 12 * dy, 75, mid - 20 * dy); c.stroke();
  }
  c.fillStyle = goldV(c, mid - 9, mid + 9); c.beginPath(); c.arc(40, mid, 9, 0, TAU); c.fill();
  c.fillStyle = CREAM; c.beginPath(); c.arc(40, mid, 7.5, 0, TAU); c.fill();
  pawIcon(c, 40, mid, .76, '#EE91BA');
  rr(c, 0, RAIL_B - 8, 80, 8, 2, lg(c, 0, RAIL_B - 8, 0, RAIL_B, [[0, '#FFFCF2'], [1, '#DFCAE2']]));
  rr(c, -2, RAIL_T, 84, 10, 4, lg(c, 0, RAIL_T, 0, RAIL_T + 9, [[0, '#FFF9DF'], [.36, '#FFFFFF'], [1, '#DBBED8']]));
  c.fillStyle = GOLD; c.fillRect(-2, RAIL_T + 8, 84, 2);
  // เสาหลัก (ต้นช่วง)
  c.fillStyle = lg(c, -6, 0, 6, 0, [[0, '#EADBD0'], [0.5, '#FFFFFF'], [1, '#E3D3C8']]);
  c.fillRect(-6, RAIL_T - 4, 12, RAIL_B - RAIL_T + 4);
  c.fillStyle = goldV(c, RAIL_T - 12, RAIL_T); c.beginPath(); c.roundRect(-8, RAIL_T - 10, 16, 8, 3); c.fill();
  rr(c, -8, RAIL_B - 8, 16, 8, 2, goldV(c, RAIL_B - 8, RAIL_B));
  c.fillStyle = goldV(c, RAIL_T - 19, RAIL_T - 9); c.beginPath(); c.arc(0, RAIL_T - 14, 5, 0, TAU); c.fill();
  c.fillStyle = '#FFFDEB'; c.beginPath(); c.arc(-1.4, RAIL_T - 16, 1.6, 0, TAU); c.fill();
}
// วาดราวสี่ช่วงในภาพเดียว ขอบซ้อนเท่ากับราวเดิม
function railPanel(g) {
  for (let j = 0; j < 4; j++) {
    g.save(); g.translate(j * 80, 0); drawRailPiece(g); g.restore();
  }
  captureProp('roof:railPanel', g, 332, RAIL_B - RAIL_T + 22);
}
function drawRail(c, camX, vw) {
  const start = Math.max(0, Math.floor((camX - 2) / 320) * 320), L = sunLightOn() ? propLight() : null;
  for (let x = start; x < camX + vw + 10 && x < RW; x += 320) {
    c.save(); c.translate(x, 0);
    const h = RAIL_B - RAIL_T + 22, base = (g) => cached(g, 'roof:railPanel', -10, RAIL_T - 20, 332, h, railPanel);
    // wrap = คิดแสงเผื่อช่วงข้างเคียงสองฝั่ง → รอยต่อระหว่างแผ่นไม่เห็น
    const lit = L && drawLitProp(c, { key: 'roof:railPanel', x: -10, y: RAIL_T - 20, w: 332, h, base, wrap: 80, depth: RAIL_DEPTH, now: litNow,
      art: (g) => { for (let j = -2; j < 7; j++) { g.save(); g.translate(j * 80, 0); drawRailPiece(g); g.restore(); } } }, L);
    if (!lit) { base(c); lightProp(c, 'roof:railPanel', -10, RAIL_T - 20, 332, h); }
    c.restore();
  }
}
const LAMP_TOP = RAIL_T - 120;
function lampPost(c) {
  const y = LAMP_TOP, foot = RAIL_B - 16;
  c.fillStyle = lg(c, -3, 0, 3, 0, [[0, '#B57858'], [.42, '#FFF0AB'], [1, '#D09C5C']]);
  c.fillRect(-3, y, 6, RAIL_B - y);
  rr(c, -6, foot, 12, 13, 3, goldV(c, foot, foot + 13));
  rr(c, -9, foot + 9, 18, 7, 3, goldV(c, foot + 9, RAIL_B));
  for (const j of [y + 8, foot - 4]) rr(c, -5, j, 10, 4, 2, goldV(c, j, j + 4));
  c.strokeStyle = SGOLD; c.lineWidth = 2;
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(0, y + 24); c.quadraticCurveTo(d * 21, y + 10, d * 12, y + 7);
    c.quadraticCurveTo(d * 8, y + 6, d * 9, y + 12); c.stroke();
  }
  pool(c, 0, y - 8, 34, 34, '255,215,142', .6);
  c.fillStyle = goldV(c, y - 23, y + 4); star(c, 0, y - 8, 14, -Math.PI / 2); c.fill();
  c.fillStyle = '#FFFDE3'; star(c, 0, y - 8, 9.5, -Math.PI / 2); c.fill();
}

const lampY = (u) => LAMP_TOP + 4 + 136 * u * (1 - u) + 7;
function garland(c, width, count) {
  c.strokeStyle = 'rgba(247,222,156,.88)'; c.lineWidth = 1.3;
  c.beginPath(); c.moveTo(0, LAMP_TOP + 4); c.quadraticCurveTo(width / 2, LAMP_TOP + 72, width, LAMP_TOP + 4); c.stroke();
  for (let j = 1; j < count; j++) {
    const x = width * j / count, y = lampY(j / count);
    c.fillStyle = GOLD; c.fillRect(x - .65, y - 7, 1.3, 6);
    rr(c, x - 2.8, y - 5, 5.6, 3, 1.5, SGOLD);
    pool(c, x, y, 14, 14, j % 2 ? '255,224,134' : '255,166,208', .65);
    c.fillStyle = j % 2 ? '#FFD585' : '#FFACCC';
    c.beginPath(); c.ellipse(x, y, 4.5, 5.3, 0, 0, TAU); c.fill();
    c.fillStyle = '#FFFDF4'; c.beginPath(); c.arc(x - 1.6, y - 1.7, 1.4, 0, TAU); c.fill();
  }
}

// วาดสดเฉพาะไส้ไฟที่กะพริบ แยกเสาและสายเพื่อใช้ภาพซ้ำ
function drawLights(c, camX, vw, t) {
  c.fillStyle = '#FFFEED';
  for (let i = 0; i < POLES.length; i++) {
    const px = POLES[i], nx = POLES[i + 1];
    if (px > camX + vw + 36) break;
    if (px >= camX - 36) {
      c.save(); c.translate(px, 0);
      cached(c, 'roof:post', -36, LAMP_TOP - 44, 72, RAIL_B - LAMP_TOP + 44, lampPost);
      c.globalAlpha = .64 + .34 * Math.sin(t * .05 + i);
      star(c, 0, LAMP_TOP - 8, 12, -Math.PI / 2); c.fill();
      c.restore();
    }
    if (!nx || nx < camX) continue;
    const width = nx - px, count = Math.round(width / 50);
    c.save(); c.translate(px, 0);
    cached(c, 'roof:garland:' + width, 0, LAMP_TOP, width, 62, (g) => garland(g, width, count));
    for (let j = 1; j < count; j++) {
      const u = j / count, x = width * u;
      if (x + px < camX - 5 || x + px > camX + vw + 5) continue;
      c.globalAlpha = .57 + .4 * Math.sin(t * .06 + j + i);
      c.beginPath(); c.arc(x, lampY(u), 3.6, 0, TAU); c.fill();
    }
    c.restore();
  }
}

// ── ของบนดาดฟ้า ───────────────────────────────────────────────
/**
 * 0. ป้อมทางลงชั้น 2 (ผู้ใช้ 8 พ.ย. "แต่งเพิ่มให้สวยขึ้น"): ผนังหินก้อนมน หลังคากรวยม่วงเกล็ดลอนขอบทอง ธงชมพู
 *   หน้าต่างกลมแสงอุ่น · ประตูโค้งไม้ม่วงคิ้วทอง ห่วงเคาะอุ้งเท้า · กระบะดอกไม้ใต้หน้าต่าง · เถาวัลย์ดอกไม้เลื้อย · โคมข้างประตู
 */
function turretRoof(c,x,y) {
  c.save(); c.translate(x,y);
  const cone=new Path2D('M-69 1 Q-26 -33 0 -75 Q26 -33 69 1Z');
  c.save(); c.clip(cone);
  for(let row=7;row>=0;row--){
    const py=-76+row*10;
    c.fillStyle=lg(c,0,py,0,py+14,[[0,'#6746AA'],[.64,'#AE86E7'],[1,'#E6C8FF']]);
    for(let i=-6;i<=6;i++){
      const px=i*14+(row%2)*7;
      c.beginPath(); c.roundRect(px-7,py,14,15,[0,0,7,7]); c.fill();
    }
  }
  c.fillStyle=lg(c,-65,0,65,0,[[0,'#58299DAB'],[.35,'#FFEAFC66'],[.65,'#6A3FA530'],[1,'#5A3494DA']]);
  c.fillRect(-70,-76,140,80);
  c.restore();
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    trim(c,'M0 -74 Q26 -33 68 0',SGOLD,1.7);
    trim(c,'M0 -74 Q13 -34 39 0','#FFE7BAAA',1.3);
    trim(c,'M0 -34 Q16 -13 36 -30 Q45 -13 59 -7',GOLD,1);
    for(const [px,py] of [[17,-23],[36,-30],[48,-15]]){
      c.fillStyle='#FFF1BA'; star(c,px,py,3); c.fill();
    }
    c.restore();
  }
  c.fillStyle='#FFF1BA'; star(c,0,-34,10); c.fill();
  jewel(c,0,-34,4,'#FFA7D2');
  for(let j=-4;j<=4;j++){
    const px=j*15;
    c.fillStyle=j%2?'#FFBCDB':'#FFF3E9';
    c.beginPath(); c.arc(px,3,7.5,0,Math.PI); c.fill();
    jewel(c,px,8,1.7);
  }
  rr(c,-71,-3,142,8,4,lg(c,0,-3,0,5,[[0,'#FFF1BA'],[.5,GOLD],[1,'#CA894C']]));
  trim(c,'M0 -76 V-98',GOLD,1.8);
  c.fillStyle=lg(c,0,0,26,0,[[0,'#EE6FAD'],[.5,'#FFBECD'],[1,'#E462A0']]);
  c.fill(new Path2D('M1 -97 C11 -102 15 -91 27 -96 L22 -90 L27 -85 C14 -80 11 -92 1 -85Z'));
  c.fillStyle='#FFF1BA'; heart(c,9,-92,3.4); c.fill();
  jewel(c,0,-99,2.5); jewel(c,0,-75,5,'#FFE09A');
  c.restore();
}

function turretTrim(c,x,y) {
  c.save(); c.translate(x,y);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    rr(c,49,11,7,134,3,lg(c,49,0,56,0,[[0,'#D4BBED'],[.5,'#FFF6F3'],[1,'#C6AFE4']]));
    for(const py of [12,136]) rr(c,47,py,11,5,2,goldV(c,py,py+5));
    trim(c,'M14 27 C31 9 46 24 36 29 Q29 32 30 25',GOLD,1.5);
    jewel(c,30,25,2.4,'#F9BBDD');
    spray(c,14,40,.49,1);
    trim(c,'M24 140 V79 A24 24 0 0 0 1 55',SGOLD,1);
    trim(c,'M4 86 H19 V133 H4Z','#E3C8FFB0',1.2);
    trim(c,'M6 127 Q12 119 17 127',SGOLD,1.2);
    for(let j=0;j<5;j++) jewel(c,29,84+j*12,1.5);
    c.restore();
  }
  rr(c,-56,141,112,6,3,goldV(c,141,147));
  rr(c,-38,141,76,8,3,lg(c,0,141,0,149,[[0,'white'],[1,'#C6AFE2']]));
  rr(c,-35,145,70,1.4,.7,SGOLD);
  c.restore();
}

function drawDownArt(c) {
  const x = X.down, x0 = x - 56, x1 = x + 56, top = GY - 150;
  // ผนังหินก้อนมน
  c.fillStyle = lg(c, x0, 0, x1, 0, [[0, '#DCCAF0'], [0.5, '#F6EEFD'], [1, '#D5C1EC']]); c.fillRect(x0, top, x1 - x0, GY - 4 - top);
  for (let r = 0, y = top + 6; y < GY - 8; r++, y += 16) {
    for (let bx = x0 + (r % 2 ? -14 : 0); bx < x1; bx += 28) {
      const a = Math.max(x0 + 1, bx + 1), b = Math.min(x1 - 1, bx + 27);
      if (b - a < 4) continue;
      c.fillStyle = hash(r * 3.1 + bx * 0.07) > 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(150,110,205,.1)';
      c.beginPath(); c.roundRect(a, y + 1, b - a, 14, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(a + 3, y + 2, b - a - 6, 1.2);
    }
  }
  // หลังคากรวยเกล็ดลอน
  turretRoof(c,x,top);
  // หน้าต่างกลมแสงอุ่น + กระบะดอกไม้
  c.fillStyle = lg(c, 0, top + 5, 0, top + 32, [[0, '#663E9E47'], [1, '#663E9E00']]);
  c.fillRect(x0, top + 6, x1 - x0, 26);
  const wy = top + 28;
  pool(c, x, wy, 40, 38, '255,204,119', .8);
  c.fillStyle = goldV(c, wy - 15, wy + 15); c.beginPath(); c.arc(x, wy, 14, 0, TAU); c.fill();
  const wg = c.createRadialGradient(x - 3, wy - 3, 1, x, wy, 11);
  wg.addColorStop(0, '#FFF6D6'); wg.addColorStop(1, '#FFD27A');
  c.fillStyle = wg; c.beginPath(); c.arc(x, wy, 11, 0, TAU); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 11, wy); c.lineTo(x + 11, wy); c.moveTo(x, wy - 11); c.lineTo(x, wy + 11); c.stroke();
  rr(c, x - 20, wy + 13, 40, 7, 3, '#C9AEEF');
  // ประตูโค้งไม้ม่วง + คิ้วทอง + ห่วงเคาะ
  const dTop = top + 52;
  c.fillStyle = lg(c, x - 26, 0, x + 26, 0, [[0, '#6E4FB0'], [0.5, '#8E66CF'], [1, '#6A49AA']]);
  c.beginPath(); archPath(c, x - 26, x + 26, dTop, GY - 4); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 1;
  for (const dx of [-13, 0, 13]) { c.beginPath(); c.moveTo(x + dx, dTop + 26 - Math.abs(dx)); c.lineTo(x + dx, GY - 6); c.stroke(); }
  c.strokeStyle = GOLD; c.lineWidth = 3.2; c.beginPath(); archPath(c, x - 29, x + 29, dTop - 3, GY - 4); c.stroke();
  c.fillStyle = CREAM; c.beginPath(); c.arc(x, dTop - 4, 7, 0, TAU); c.fill();
  c.fillStyle = '#FF8FB3'; heart(c, x, dTop - 3.5, 3.6); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2; c.beginPath(); c.arc(x + 14, GY - 46, 5, 0, TAU); c.stroke();
  pawIcon(c, x - 12, GY - 50, 0.7, 'rgba(247,222,156,.85)');
  // กระจกสีทรงพัดเหนือบานประตู
  c.fillStyle = lg(c, 0, dTop + 6, 0, dTop + 25, [[0, '#FFBA8A'], [.55, '#FFE5A8'], [1, '#FFFCDE']]);
  c.beginPath(); c.arc(x, dTop + 26, 19, Math.PI, TAU); c.fill();
  c.strokeStyle = '#D99B58'; c.lineWidth = 1.2;
  for (let j = 1; j < 6; j++) {
    const a = Math.PI * j / 6;
    c.beginPath(); c.moveTo(x, dTop + 26);
    c.lineTo(x + 19 * Math.cos(a), dTop + 26 - 19 * Math.sin(a)); c.stroke();
  }
  rr(c, x - 21, dTop + 25, 42, 3, 1.5, GOLD);
  c.fillStyle = '#FF9EC9'; heart(c, x, dTop + 23, 6); c.fill();
  // ขั้นบันไดหน้าประตู
  turretTrim(c,x,top);
  rr(c, x - 34, GY - 8, 68, 6, 2, '#F6EEFD');
  // เถาวัลย์ดอกไม้เลื้อยขอบซ้าย
  c.strokeStyle = '#7FBF86'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x0 + 4, GY - 6); c.bezierCurveTo(x0 + 16, GY - 40, x0 - 2, GY - 80, x0 + 10, top + 8); c.stroke();
  for (let k = 0; k < 7; k++) {
    const u = k / 6, px = x0 + 4 + Math.sin(u * 5) * 6 + u * 6, py = GY - 6 - u * (GY - 14 - top);
    c.fillStyle = '#8FCB95'; c.beginPath(); c.ellipse(px + 4, py, 4, 2, 0.5, 0, TAU); c.fill();
    if (k % 2) spray(c, px + 1, py - 2, .57, -1);
    else rose(c, px - 1, py - 3, 4.6, k % 3);
  }
  // โคมข้างประตู (ขวา)
  const lx = x1 - 10, ly = GY - 92;
  pool(c, lx, ly, 27, 28, '255,217,124', .85);
  rr(c, lx - 6, ly + 7, 12, 3, 1.5, GOLD); c.fillStyle = SGOLD;
  star(c, lx, ly + 13, 4, -Math.PI / 2); c.fill();
  c.strokeStyle = GOLD_D; c.lineWidth = 1.6; c.beginPath(); c.moveTo(lx, ly - 12); c.lineTo(lx, ly - 4); c.stroke();
  c.fillStyle = 'rgba(255,240,200,.95)'; c.beginPath(); c.roundRect(lx - 5, ly - 4, 10, 12, 3); c.fill();
  c.fillStyle = goldV(c, ly - 8, ly - 3); c.beginPath(); c.moveTo(lx - 7, ly - 3); c.lineTo(lx, ly - 9); c.lineTo(lx + 7, ly - 3); c.closePath(); c.fill();
  jewel(c,lx,ly-11,2.2);
  trim(c,'M'+(lx-4)+' '+(ly-3)+' v10 h8 v-10',GOLD,1);
  spray(c,x+46,GY-13,.74,1);
}
/**
 * 1. ซุ้มดอกไม้จุดถ่ายรูป (ผู้ใช้ 8 พ.ย. "อลังการขึ้น สวยขึ้น"): ซุ้มคู่ — โค้งนอกพวงกุหลาบซ้อนชั้น โค้งในทองลายม้วน
 *   โบว์ซาตินใหญ่ยอดซุ้มกับมงกุฎ · ม่านดอกไม้ห้อยระย้า · หัวใจคริสตัล/ดาวห้อยหลายระดับ · ไฟประดับพันซุ้ม · แจกันดอกไม้สองข้างโคน
 */
// Small relief details baked into the existing prop canvases.
function jewel(c,x,y,r,tint='#FFEDCC') {
  const g=c.createRadialGradient(x-r*.32,y-r*.42,0,x,y,r);
  g.addColorStop(0,'#FFFFFF'); g.addColorStop(.48,tint); g.addColorStop(1,'#C781A782');
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
}

function trim(c,path,color,width=1) {
  c.save(); c.lineCap='round'; c.strokeStyle=color; c.lineWidth=width;
  c.stroke(new Path2D(path)); c.restore();
}

function cushion(c,x,y,w) {
  c.save(); c.translate(x,y);
  const r=w/2;
  rr(c,-r,0,w,17,8,lg(c,0,0,0,17,[[0,'#FFF0F4'],[.29,'#FFC3DD'],[.8,'#EF8DB9'],[1,'#D675A6']]));
  c.strokeStyle='#FFF5DE'; c.lineWidth=.85;
  c.beginPath(); c.roundRect(-r+2,1.8,w-4,13.4,6); c.stroke();
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    trim(c,'M2 9 Q10 9 14 5 M2 9 Q9 10 11 13','#C6589238',1.2);
    rr(c,4,2.5,r-10,2.2,1.1,'#FFFFFF73');
    c.restore();
  }
  jewel(c,0,9,2.2,'#FFD88C');
  c.restore();
}


function drawArchArt(c) {
  const x = X.arch, hw = 82, top = GY - 226;
  const pt = (u, R) => {
    const L1 = GY - 4 - (top + R), arcL = Math.PI * R, tot = L1 * 2 + arcL, d = u * tot;
    if (d < L1) return [x - R, GY - 4 - d];
    if (d < L1 + arcL) { const a = Math.PI + (d - L1) / R; return [x + Math.cos(a) * R, top + R + Math.sin(a) * R + (R - hw) * 0]; }
    return [x + R, top + R + (d - L1 - arcL)];
  };
  // โค้งในทองลายม้วน
  c.strokeStyle = goldV(c, top, GY); c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - hw + 14, GY - 4); c.lineTo(x - hw + 14, top + hw); c.arc(x, top + hw, hw - 14, Math.PI, 0); c.lineTo(x + hw - 14, GY - 4); c.stroke();
  c.strokeStyle = SGOLD; c.lineWidth = 1.6;
  for (let k = 0; k < 9; k++) { const a = Math.PI + (k + 0.5) / 9 * Math.PI, px = x + Math.cos(a) * (hw - 22), py = top + hw + Math.sin(a) * (hw - 22); c.beginPath(); c.arc(px, py, 4, a, a + 4.2); c.stroke(); }
  // ม่านดอกไม้ห้อยระย้าในซุ้ม (สองข้าง)
  for (const d of [-1, 1]) {
    for (let s = 0; s < 4; s++) {
      const sx = x + d * (hw - 26 - s * 9), len = 40 + s * 14;
      const sy = top + hw - Math.sqrt(Math.max(0, (hw - 14) ** 2 - (sx - x) ** 2));
      c.strokeStyle = 'rgba(143,203,149,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy + len); c.stroke();
      for (let q = 0; q < 5; q++) { c.fillStyle = ['#FFB6D5', '#FFFFFF', '#E3D2FA'][(q + s) % 3]; c.beginPath(); c.arc(sx + (q % 2 ? 2 : -2), sy + 6 + q * (len / 5), 2.6, 0, TAU); c.fill(); }
    }
  }
  // โค้งนอก: เถาใบ + กุหลาบซ้อนสามชั้น
  for (let i = 2; i <= 56; i++) {
    const [px, py] = pt(i / 58, hw), j = hash(i * 2.3);
    c.fillStyle = i % 2 ? '#7FC489' : '#A8DDA6';
    c.beginPath(); c.ellipse(px + (j - 0.5) * 16, py + (hash(i) - 0.5) * 10, 7, 3.4, j * 3, 0, TAU); c.fill();
  }
  for (let j = 0; j < 12; j++) {
    const [px, py] = pt(.04 + j * .084, hw);
    spray(c, px, py, .78, j < 6 ? -1 : 1);
  }
  for (let i = 0; i <= 30; i++) {
    const [px, py] = pt(0.03 + (i / 30) * 0.94, hw), k = i % 4;
    const r = 6.5 + hash(i * 3.1) * 3.5;
    rose(c, px + (hash(i) - .5) * 8, py, r, k);
    if (i % 3 === 0) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px + 7, py - 5, 1.8, 0, TAU); c.fill(); }
  }
  // หัวใจคริสตัล + ดาวห้อยหลายระดับ
  for (const [dx, len, kind] of [[-46, 30, 'star'], [-24, 46, 'heart'], [0, 62, 'star'], [24, 46, 'heart'], [46, 30, 'star']]) {
    const sy = top + hw - Math.sqrt(Math.max(0, (hw - 14) ** 2 - dx * dx)) + 4;
    c.strokeStyle = 'rgba(247,222,156,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + dx, sy); c.lineTo(x + dx, sy + len); c.stroke();
    if (kind === 'star') { c.fillStyle = SGOLD; star(c, x + dx, sy + len + 6, 6.5, -Math.PI / 2); c.fill(); }
    else { const hg = c.createLinearGradient(0, sy + len, 0, sy + len + 12); hg.addColorStop(0, '#FFE6F1'); hg.addColorStop(1, '#F58CB8'); c.fillStyle = hg; heart(c, x + dx, sy + len + 6, 6.5); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(x + dx - 2, sy + len + 4, 1.4, 0, TAU); c.fill(); }
  }
  // โบว์ซาตินใหญ่ + มงกุฎบนยอด
  const by = top + 4;
  c.fillStyle = lg(c, 0, by - 12, 0, by + 20, [[0, '#FFCCDC'], [.28, '#FF93BD'], [.52, '#DF5392'], [1, '#FF91B7']]);
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(x, by); c.bezierCurveTo(x + d * 12, by - 16, x + d * 34, by - 14, x + d * 30, by + 2); c.bezierCurveTo(x + d * 28, by + 12, x + d * 12, by + 8, x, by); c.fill();
    c.beginPath(); c.moveTo(x + d * 2, by + 3); c.quadraticCurveTo(x + d * 10, by + 20, x + d * 16, by + 34); c.lineTo(x + d * 10, by + 32); c.lineTo(x + d * 8, by + 38); c.quadraticCurveTo(x + d * 4, by + 20, x - d * 1, by + 5); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.45)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 16, by - 6, 6, 2.4, d * -0.5, 0, TAU); c.fill(); }
  c.fillStyle = goldV(c, by - 6, by + 9); c.beginPath(); c.ellipse(x, by + 1, 7, 8, 0, 0, TAU); c.fill();
  c.fillStyle = lg(c, x, by - 5, x, by + 6, [[0, '#FFFFFF'], [.38, '#F699C0'], [1, '#D84C8B']]);
  c.beginPath(); c.ellipse(x, by + 1, 5, 6, 0, 0, TAU); c.fill();
  c.save(); c.translate(x,by);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    trim(c,'M6 0 Q18 -7 26 -4 M7 3 Q20 9 27 4 M4 9 L11 27','#DA537854',1.6);
    trim(c,'M7 1 Q19 -3 26 -2 M5 7 L13 28','#FFF5DF9C');
    for(let i=0;i<7;i++){
      const u=i/6;
      jewel(c,9+u*31,5+14*u+4*Math.sin(u*Math.PI),1.35);
    }
    c.restore();
  }
  jewel(c,-1,-1,2,'#FFC7DC'); c.restore();
  crownIcon(c, x, by - 8, 0.95);
  // แจกันดอกไม้สองข้างโคนซุ้ม
  for (const d of [-1, 1]) {
    const vx = x + d * (hw + 8);
    c.fillStyle = lg(c, vx - 12, 0, vx + 12, 0, [[0, '#EADDD3'], [0.5, '#FFFFFF'], [1, '#E3D3C8']]);
    c.beginPath(); c.moveTo(vx - 11, GY - 30); c.quadraticCurveTo(vx - 14, GY - 12, vx - 7, GY - 4); c.lineTo(vx + 7, GY - 4); c.quadraticCurveTo(vx + 14, GY - 12, vx + 11, GY - 30); c.closePath(); c.fill();
    rr(c, vx - 13, GY - 33, 26, 5, 2.5, GOLD);
    spray(c, vx, GY - 38, 1.06, d);
    c.save(); c.translate(vx,GY);
    trim(c,'M-11 -26 Q0 -19 11 -26 M-9 -11 Q0 -7 9 -11','#EDBC75',1.1);
    for(let k=-2;k<=2;k++) jewel(c,k*4,-24-k*k*.32,1.15);
    c.restore();
    rr(c, vx - 9, GY - 8, 18, 5, 2, goldV(c, GY - 8, GY - 3));
    pawIcon(c, vx, GY - 19, .76, '#E893AC');
  }
}
/**
 * 2/6. ม้านั่งชมวิว 3 ที่นั่ง (ผู้ใช้ 8 พ.ย. วาดให้สวยขึ้น): โครงทองลายม้วนแบบเหล็กดัดสวน พนักนวมขาวกุ๊นชมพู
 *   เบาะชมพูแยกที่นั่ง หมอนตุ๊กตาหน้าแมว · ขาทองม้วนปลาย
 */
function drawViewBench(c, x) {
  const w = VB_W, x0 = x - w / 2;
  // ขาทองม้วนปลาย
  c.strokeStyle = GOLD; c.lineWidth = 3; c.lineCap = 'round';
  for (const [lx, d] of [[x0 + 14, -1], [x0 + w - 14, 1], [x - 40, -1], [x + 40, 1]]) {
    c.beginPath(); c.moveTo(lx, GY - 14); c.quadraticCurveTo(lx + d * 2, GY - 6, lx + d * 6, GY - 4); c.stroke();
    c.beginPath(); c.arc(lx + d * 8, GY - 6, 2.4, 0, TAU); c.stroke();
  }
  // โครงพนักทองลายม้วน (หลังนวม)
  const backTop = (k) => GY - 46 - Math.sin(k * Math.PI) * 18;
  c.strokeStyle = goldV(c, GY - 70, GY - 26); c.lineWidth = 3;
  c.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, px = x0 + 4 + u * (w - 8), py = backTop(u) - 4; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  c.lineWidth = 1.8; c.strokeStyle = GOLD;
  for (let k = 1; k < 8; k++) { const px = x0 + 4 + (k / 8) * (w - 8), py = backTop(k / 8) - 4; c.beginPath(); c.moveTo(px, py); c.bezierCurveTo(px - 6, py + 6, px + 6, py + 12, px, GY - 30); c.stroke(); c.beginPath(); c.arc(px + 3, py + 7, 3, 0, TAU); c.stroke(); }
  // พนักนวมขาวกุ๊นชมพู
  c.fillStyle = lg(c, 0, GY - 62, 0, GY - 28, [[0, '#FFFFFF'], [1, '#F1E6FB']]);
  c.beginPath(); c.moveTo(x0 + 10, GY - 30);
  for (let k = 0; k <= 20; k++) { const u = k / 20; c.lineTo(x0 + 10 + u * (w - 20), backTop(u) + 4); }
  c.lineTo(x0 + w - 10, GY - 30); c.closePath(); c.fill();
  c.strokeStyle = '#F7A8CB'; c.lineWidth = 2;
  c.beginPath(); for (let k = 0; k <= 20; k++) { const u = k / 20, px = x0 + 10 + u * (w - 20), py = backTop(u) + 5; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
  for (const d of [-1, 1]) {
    spray(c, x + d * 104, GY - 41, .83, d);
    for (const j of [1, 2]) {
      const px = x + d * (j * 28), py = GY - (j === 1 ? 48 : 45);
      c.fillStyle = goldV(c, py - 4, py + 4); heart(c, px, py, 3.4); c.fill();
    }
  }
  for (const d of [-35, 35]) { c.fillStyle = 'rgba(200,170,230,.6)'; c.beginPath(); c.arc(x + d, GY - 46, 1.6, 0, TAU); c.fill(); }
  // หมอนตุ๊กตาหน้าแมว
  c.save(); c.translate(x,GY);
  for(let i=-3;i<=3;i++){
    const px=i*21, py=-56+Math.abs(i)*2.7;
    c.save(); c.translate(px,py);
    trim(c,'M-10 8 L0 0 L10 8 M-10 8 L0 16 L10 8','#D294CA59',.85);
    jewel(c,0,0,1.5); c.restore();
  }
  rr(c,-104,-15,208,4,2,goldV(c,-15,-11));
  for(let k=-9;k<=9;k++) jewel(c,k*11,-12.5,1.15);
  c.restore();
  for (const [j, d] of VB_SEATS.entries()) catFace(c, x + d, GY - 38, 11, ['#FFDDB8', '#FFFFFF', '#E3DCEF'][j], 1);
  // เบาะชมพูแยกที่นั่ง
  for (const d of VB_SEATS) cushion(c,x+d,GY-30,68);
  // ที่วางแขนม้วนทอง
  c.strokeStyle = GOLD; c.lineWidth = 3;
  for (const d of [-1, 1]) {
    const ax = x + d * (w / 2 - 2);
    c.beginPath(); c.moveTo(ax, GY - 16); c.quadraticCurveTo(ax + d * 6, GY - 34, ax - d * 4, GY - 42); c.stroke();
    c.beginPath(); c.arc(ax - d * 6, GY - 39, 4, 0, TAU); c.stroke();
  }
}
/**
 * 3. กล้องดูดาว (ผู้ใช้ 8 พ.ย. "วาดให้สวยขึ้น ดูรู้ว่ากดได้"): ลำกล้องม่วงคาดทองลายดาว ฝาเลนส์หูแมว เลนส์เรืองแสงฟ้า
 *   ขาตั้งทองสามขาม้วนปลาย + แท่นกลมทอง · เก้าอี้กลมเล็กให้ปีนส่อง · (แสงเลนส์/ประกายวาดสด)
 */
function drawScopeArt(c) {
  const x = X.scope, hy = GY - 96;
  // เก้าอี้กลมเล็ก (ซ้าย)
  const sx = x - 40;
  c.strokeStyle = GOLD; c.lineWidth = 2.4; for (const dx of [-8, 8]) { c.beginPath(); c.moveTo(sx + dx * 0.5, GY - 26); c.lineTo(sx + dx, GY - 3); c.stroke(); }
  c.fillStyle = lg(c, 0, GY - 32, 0, GY - 22, [[0, '#FFE3EF'], [1, '#F29CC6']]); c.beginPath(); c.ellipse(sx, GY - 27, 13, 5, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(sx - 3, GY - 29, 6, 1.6, 0, 0, TAU); c.fill();
  // ขาตั้งสามขาทองม้วนปลาย
  c.strokeStyle = goldV(c, hy, GY); c.lineWidth = 4.2; c.lineCap = 'round';
  for (const dx of [-30, 0, 30]) { c.beginPath(); c.moveTo(x, hy + 8); c.lineTo(x + dx, GY - 4); c.stroke(); }
  c.strokeStyle = GOLD; c.lineWidth = 2;
  for (const dx of [-30, 30]) { c.beginPath(); c.arc(x + dx + Math.sign(dx) * 3, GY - 5, 3, 0, TAU); c.stroke(); }
  c.beginPath(); c.moveTo(x - 18, GY - 38); c.lineTo(x + 18, GY - 38); c.stroke();
  c.save(); c.translate(x,GY);
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    trim(c,'M0 -38 Q16 -40 10 -58 Q5 -65 4 -57 Q4 -53 7 -55','#EFC580',1.6);
    trim(c,'M1 -86 L30 -5','#FFF4C49C',1);
    jewel(c,18,-38,3,'#C7A3F6'); c.restore();
  }
  jewel(c,0,-38,4,'#8CCFF7');
  c.restore();
  c.fillStyle = goldV(c, hy, hy + 16); c.beginPath(); c.arc(x, hy + 8, 8, 0, TAU); c.fill();
  c.fillStyle = '#FF8FB3'; c.beginPath(); c.arc(x, hy + 8, 2.6, 0, TAU); c.fill();
  // ลำกล้อง
  c.save(); c.translate(x, hy); c.rotate(-0.55);
  c.fillStyle = lg(c, 0, -12, 0, 12, [[0, '#C9AEEF'], [.22, '#E6CEFF'], [.45, '#9C72D2'], [.81, '#614BA5'], [1, '#B892EB']]);
  c.beginPath(); c.roundRect(-38, -9, 82, 18, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.roundRect(-34, -7, 74, 3, 1.5); c.fill();
  c.strokeStyle = '#FFEBA8'; c.lineWidth = .85;
  for (const y of [-6, 6]) {
    c.beginPath(); c.moveTo(-36, y); c.lineTo(41, y); c.stroke();
    for (let j = 0; j < 12; j++) c.fillRect(-33 + j * 6, y * .65, 1.35, 1.35);
  }
  // ปากกล้องใหญ่ + เลนส์
  c.fillStyle = lg(c, 0, -15, 0, 15, [[0, '#D9C4F7'], [1, '#8457C8']]); c.beginPath(); c.roundRect(40, -14, 22, 28, 6); c.fill();
  c.fillStyle = goldV(c, -14, 14); c.fillRect(40, -14, 4, 28); c.fillRect(58, -14, 4, 28);
  const lgl = c.createRadialGradient(62, -2, 1, 62, 0, 11);
  lgl.addColorStop(0, '#FFFFFF'); lgl.addColorStop(.42, '#7BFAEA'); lgl.addColorStop(.72, '#67A3F8'); lgl.addColorStop(1, '#56329F');
  c.fillStyle = lgl; c.beginPath(); c.ellipse(62, 0, 3.6, 11, 0, 0, TAU); c.fill();
  // แถบทอง + ดาว
  c.fillStyle = goldV(c, -11, 11);
  for (const rx of [-22, 4, 28]) { c.fillRect(rx, -11, 4, 22); c.fillRect(rx - 2.6, -9, 1, 18); }
  c.fillStyle = '#583F98'; c.beginPath(); c.arc(16, 0, 6, 0, TAU); c.fill();
  c.fillStyle = SGOLD; star(c, 16, 0, 4.6, -Math.PI / 2); c.fill(); star(c, -10, 1, 3, -Math.PI / 2); c.fill();
  rr(c,45,-13,12,26,3,lg(c,0,-13,0,13,[[0,'#AF86E6'],[.23,'#F1DCFF'],[.64,'#996DCF'],[1,'#69459E']]));
  trim(c,'M46 -10 H56 M46 10 H56 M-35 -5 H-26','#FFF0BE');
  trim(c,'M61 -7 Q59 -1 61 5','#FFFFFFBD',1.3);
  c.strokeStyle='#FFDF95'; c.lineWidth=.9; c.beginPath(); c.arc(16,0,6.4,0,TAU); c.stroke();
  for(const dx of [-20,6,30,51]) jewel(c,dx,0,2.2,dx===51?'#91F5FE':'#FFE394');
  for(let j=0;j<5;j++) jewel(c,47+j*2,-6, .65);
  // เลนส์ตาหลังหูแมว
  c.fillStyle = goldV(c, -6, 6); c.beginPath(); c.roundRect(-50, -5, 14, 10, 3); c.fill();
  c.fillStyle = '#B794E4'; c.beginPath(); c.arc(-52, 0, 6, 0, TAU); c.fill();
  c.fillStyle = '#B794E4';
  c.beginPath(); c.moveTo(-56, -4); c.lineTo(-60, -11); c.lineTo(-52, -6); c.fill();
  c.beginPath(); c.moveTo(-56, 4); c.lineTo(-60, 11); c.lineTo(-52, 6); c.fill();
  c.restore();
}
/** ส่วนสดของกล้อง: เลนส์เรืองแสงกะพริบ + ดาวจิ๋วลอยออกจากปากกล้อง (บอกว่ากดส่องได้) */
function drawScopeLive(c, t) {
  const x = X.scope, hy = GY - 96, a = -0.55;
  const lx = x + Math.cos(a) * 62, ly = hy + Math.sin(a) * 62;
  const gl = 0.45 + 0.25 * Math.sin(t * 0.06);
  const g = c.createRadialGradient(lx, ly, 1, lx, ly, 26);
  g.addColorStop(0, `rgba(200,236,255,${gl.toFixed(3)})`); g.addColorStop(1, 'rgba(200,236,255,0)');
  c.fillStyle = g; c.beginPath(); c.arc(lx, ly, 26, 0, TAU); c.fill();
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.008 + i / 3) % 1;
    c.globalAlpha = Math.sin(u * Math.PI);
    c.fillStyle = i % 2 ? '#FFFFFF' : '#FFE48A';
    star(c, lx + Math.cos(a) * u * 40 + Math.sin(i * 2 + t * 0.02) * 6, ly + Math.sin(a) * u * 40 - u * 10, 3 + u * 2, t * 0.02 + i); c.fill();
  }
  c.globalAlpha = 1;
}
/**
 * 5. ประติมากรรม "แมวหลับบนพระจันทร์" (ผู้ใช้ 8 พ.ย.: มงกุฎเดิมลอย ๆ → วาดใหม่)
 *   พระจันทร์เสี้ยวทองหงายเป็นเปล (ปลายเสี้ยวชี้ขึ้น) บนก้านทองเหนือแท่นหินอ่อน · แมวขาวขดตัวหลับในเปล สวมมงกุฎแนบหัว หางห้อยพ้นขอบเปล
 *   ดาวทองห้อยจากปลายเสี้ยวสองข้าง
 */
function drawMoonArt(c) {
  const x = X.moon, cy = GY - 152, R = 80;
  // แท่นหินอ่อน
  c.fillStyle = lg(c, x - 60, 0, x + 60, 0, [[0, '#E3D3F3'], [0.45, '#FFFFFF'], [1, '#DCCAF0']]);
  c.beginPath(); c.moveTo(x - 60, GY - 30); c.lineTo(x + 60, GY - 30); c.lineTo(x + 52, GY - 4); c.lineTo(x - 52, GY - 4); c.closePath(); c.fill();
  rr(c, x - 64, GY - 34, 128, 8, 4, CREAM);
  c.fillStyle = GOLD; c.fillRect(x - 60, GY - 20, 120, 2.5);
  for (const d of [-36, 0, 36]) { c.fillStyle = 'rgba(245,169,208,.9)'; heart(c, x + d, GY - 13, 4); c.fill(); }
  // ก้านทองรองเปล (เอวคอด ปุ่มกลาง)
  c.fillStyle = goldV(c, cy + R - 6, GY - 34);
  c.beginPath(); c.moveTo(x - 16, GY - 34); c.quadraticCurveTo(x - 5, GY - 52, x - 9, cy + R - 4); c.lineTo(x + 9, cy + R - 4); c.quadraticCurveTo(x + 5, GY - 52, x + 16, GY - 34); c.closePath(); c.fill();
  c.fillStyle = '#FF8FB3'; c.beginPath(); c.arc(x, GY - 52, 3.4, 0, TAU); c.fill();
  // แมวขาวขดหลับ (วาดก่อนเปล — ขอบเปลบังช่วงล่าง = นอนอยู่ในเปลจริง)
  const by = cy + 22;
  c.save(); c.translate(x,GY);
  rr(c,-63,-32,126,4,2,goldV(c,-32,-28));
  rr(c,-56,-7,112,2,1,'#FFF0BC');
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    trim(c,'M4 -35 C25 -36 29 -56 19 -57 C10 -58 12 -47 18 -51 M10 -39 Q24 -40 32 -47','#E6AF64',2);
    trim(c,'M5 -36 Q24 -39 22 -55','#FFF4BF');
    jewel(c,31,-47,2.5); c.restore();
  }
  jewel(c,0,-53,4,'#FF9DBD'); c.restore();
  c.fillStyle = lg(c, 0, by - 18, 0, by + 18, [[0, '#FFFFFF'], [1, '#EFE6F8']]);
  c.beginPath(); c.ellipse(x + 8, by, 42, 18, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(200,180,230,.35)'; c.beginPath(); c.ellipse(x + 20, by + 8, 26, 7, 0, 0, Math.PI); c.fill();
  // หัว + หู (หัวพักบนอุ้งเท้า)
  const hx = x - 30, hy = by - 6;
  for (const d of [-1, 1]) {
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(hx + d * 15, hy - 4); c.quadraticCurveTo(hx + d * 17, hy - 22, hx + d * 11, hy - 23); c.quadraticCurveTo(hx + d * 6, hy - 18, hx + d * 2, hy - 13); c.closePath(); c.fill();
    c.fillStyle = '#FFC4DA'; c.beginPath(); c.moveTo(hx + d * 13, hy - 8); c.quadraticCurveTo(hx + d * 14, hy - 18, hx + d * 10.5, hy - 19); c.quadraticCurveTo(hx + d * 7, hy - 16, hx + d * 5, hy - 12); c.closePath(); c.fill();
  }
  c.fillStyle = lg(c, 0, hy - 16, 0, hy + 16, [[0, '#FFFFFF'], [1, '#F1E9F9']]);
  c.beginPath(); c.ellipse(hx, hy, 18, 15.5, 0, 0, TAU); c.fill();
  c.strokeStyle = '#7A5A9E'; c.lineWidth = 1.8; c.lineCap = 'round';
  for (const d of [-1, 1]) { c.beginPath(); c.arc(hx + d * 7, hy + 1, 3.6, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
  c.fillStyle = '#FF8FB3'; c.beginPath(); c.moveTo(hx - 1.8, hy + 4); c.lineTo(hx + 1.8, hy + 4); c.lineTo(hx, hy + 6.2); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,143,179,.55)'; c.beginPath(); c.ellipse(hx - 11, hy + 6, 3.6, 2.2, 0, 0, TAU); c.ellipse(hx + 11, hy + 6, 3.6, 2.2, 0, 0, TAU); c.fill();
  // อุ้งเท้าหน้าใต้คาง
  c.fillStyle = '#FFFFFF'; c.beginPath(); c.ellipse(hx + 6, hy + 15, 8, 4.4, 0, 0, TAU); c.ellipse(hx + 20, hy + 16, 8, 4.4, 0, 0, TAU); c.fill();
  c.save(); c.translate(hx,hy);
  trim(c,'M0 6 Q-1 9 -3 7 M0 6 Q1 9 3 7','#AF83A9',.8);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    trim(c,'M13 5 L19 3 M13 7 L18 8','#BFA2CB',.8);
    jewel(c,10,4,1,'#FFE4F4'); c.restore();
  }
  for(const dx of [4,7,18,21]) trim(c,'M'+dx+' 15 l-.4 2','#DDC9E7',.8);
  c.restore();
  // มงกุฎแนบกระหม่อม (เอียงตามหัว)
  c.save(); c.translate(hx + 1, hy - 13.5); c.rotate(-0.12);
  c.fillStyle = lg(c, 0, -11, 0, 1, [[0, '#FFE58A'], [1, '#E3A11F']]);
  c.beginPath(); c.moveTo(-9, 0); c.lineTo(-10, -9); c.lineTo(-4.5, -5); c.lineTo(0, -12); c.lineTo(4.5, -5); c.lineTo(10, -9); c.lineTo(9, 0); c.quadraticCurveTo(0, 2.4, -9, 0); c.closePath(); c.fill();
  c.fillStyle = '#FF8FB3'; c.beginPath(); c.arc(0, -3.5, 1.8, 0, TAU); c.fill();
  for (const px of [-10, 0, 10]) { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(px, px ? -9 : -12, 1.1, 0, TAU); c.fill(); }
  c.restore();
  // เปลพระจันทร์เสี้ยวทอง (ปลายชี้ขึ้น) — ทับช่วงล่างของแมว
  crescent(c, x, cy, R, 0, -34, 72, lg(c, x - R, cy, x + R, cy + R, [[0, '#FFF6C1'], [.24, '#F4C460'], [.38, '#FFF1AD'], [.6, '#F9CF73'], [.82, '#DB9057'], [1, '#FFE99A']]));
  c.save(); c.beginPath(); c.arc(x, cy, R, 0, TAU); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3.5;
  c.beginPath(); c.arc(x, cy, R - 6, Math.PI * 0.62, Math.PI * 0.92); c.stroke();
  // ลายแกะบนเปลจันทร์ทองกับอัญมณีตรงกลาง
  c.strokeStyle = '#FFEAA5'; c.lineWidth = 1.4;
  c.beginPath(); c.arc(x, cy, R - 6, .23, Math.PI - .23); c.stroke();
  c.save(); c.translate(x,cy);
  for(let j=-12;j<=12;j++){
    const angle=j*.095;
    jewel(c,Math.sin(angle)*70,Math.cos(angle)*70,j%3===0?1.65:.85);
  }
  c.restore();
  for (const d of [-1, 1]) {
    for (const [dx, dy, size] of [[22, 56, 3], [39, 49, 5], [56, 35, 3]]) {
      c.fillStyle = '#CE8449A6'; star(c, x + d * dx, cy + dy + 1, size, -Math.PI / 2); c.fill();
      c.fillStyle = '#FFF6BD'; star(c, x + d * dx, cy + dy, size, -Math.PI / 2); c.fill();
    }
  }
  c.fillStyle = '#FFF4BE'; star(c, x, cy + 57, 13, -Math.PI / 2); c.fill();
  c.fillStyle = lg(c, x, cy + 50, x, cy + 65, [[0, '#FFE8FC'], [.5, '#FB89B1'], [1, '#C75B97']]);
  heart(c, x, cy + 57, 6); c.fill();
  c.restore();
  // หางฟูพาดข้ามขอบเปลแล้วห้อยลงด้านนอก ปลายหางม้วนขึ้น (ผู้ใช้ 8 พ.ย. แก้หางให้ดูเป็นธรรมชาติ)
  const tail = () => { c.beginPath(); c.moveTo(x + 40, cy + 17); c.quadraticCurveTo(x + 66, cy + 2, x + 80, cy + 20); c.quadraticCurveTo(x + 91, cy + 38, x + 85, cy + 54); c.quadraticCurveTo(x + 81, cy + 63, x + 74, cy + 58); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(120,90,170,.18)'; c.lineWidth = 13; c.save(); c.translate(1.5, 2); tail(); c.stroke(); c.restore();
  c.strokeStyle = '#E8DEF5'; c.lineWidth = 12; tail(); c.stroke();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 8; c.save(); c.translate(-1, -1); tail(); c.stroke(); c.restore();
  c.fillStyle = '#F3D9EA'; c.beginPath(); c.arc(x + 74.5, cy + 57.5, 4.2, 0, TAU); c.fill();
  // ดาวห้อยจากปลายเสี้ยวสองข้าง (ปลายเสี้ยว ≈ x±72, cy−35)
  for (const [d, len] of [[-1, 26], [1, 18]]) {
    const sx = x + d * 70, sy = cy - 32;
    c.strokeStyle = 'rgba(247,222,156,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx, sy + len); c.stroke();
    c.fillStyle = SGOLD; star(c, sx, sy + len + 5, 6, -Math.PI / 2); c.fill();
  }
}
/** 7. กระดานภาพถ่ายเพื่อน ๆ บนขาตั้ง: กรอบทองริบบิ้นชื่อ โคมสองข้าง · โพลารอยด์ปักหมุด · ไฟประดับห้อยรอบขอบ */
const PB = { w: 220, top: GY - 186, h: 120 };
function drawBoardArt(c) {
  const x = X.board, { w, top, h } = PB, x0 = x - w / 2;
  c.strokeStyle = goldV(c, top + h, GY); c.lineWidth = 5; c.lineCap = 'round';
  for (const dx of [-64, 64]) { c.beginPath(); c.moveTo(x + dx * 0.8, top + h); c.lineTo(x + dx, GY - 3); c.stroke(); }
  c.beginPath(); c.moveTo(x, top + h); c.lineTo(x, GY - 10); c.stroke();
  boardFrame(c, x0, top, w, h, ['#FFF0F7', '#F1E6FF']);
  c.save(); c.translate(x,top);
  c.strokeStyle='#E8B876'; c.lineWidth=1.1;
  c.beginPath(); c.roundRect(-101,5,202,h-10,9); c.stroke();
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    trim(c,'M46 122 C48 139 78 147 83 130 C84 122 71 122 75 131','#E7B773',2);
    trim(c,'M52 123 Q60 136 74 136','#FFF1CB');
    rr(c,58,h+60,12,5,2.5,goldV(c,h+59,h+64));
    jewel(c,76,131,2.7,'#FFADCB');
    for(let i=0;i<8;i++) jewel(c,97,24+i*10,1.25);
    c.restore();
  }
  c.restore();
  for (const d of [-1, 1]) {
    spray(c, x + d * 102, top + 6, .91, d);
    spray(c, x + d * 103, top + h - 1, .75, d);
  }
  const pics = [[-70, 40, -0.08, '#FFDDB8'], [-22, 36, 0.05, '#FFFFFF'], [28, 42, -0.04, '#D9D2E4'], [74, 36, 0.06, null], [-46, 84, 0.06, '#F7C9A0'], [4, 86, -0.07, '#EFE6F7'], [52, 84, 0.04, '#FFDDB8']];
  for (const [i, [dx, dy, rot, fur]] of pics.entries()) {
    c.save(); c.translate(x + dx, top + dy); c.rotate(rot);
    c.fillStyle = 'rgba(80,40,110,.15)'; c.fillRect(-17, -16, 38, 40);
    rr(c, -19, -18, 38, 40, 2, '#FFFFFF');
    c.fillStyle = fur ? ['#A9D6FF', '#FFE3EE', '#E6DBFF', '#E3F7EC'][i % 4] : '#2E2A6E';
    c.fillRect(-15, -14, 30, 26);
    if (fur) catFace(c, 0, 2, 8, fur, i % 2);
    else { c.fillStyle = '#FFF4D2'; c.beginPath(); c.arc(-2, -2, 7, 0, TAU); c.fill(); c.fillStyle = '#2E2A6E'; c.beginPath(); c.arc(2, -4, 6, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; star(c, 8, 6, 2.5, -Math.PI / 2); c.fill(); }
    jewel(c,-.7,-20,1,'#FFFFFF');
    trim(c,'M-11 16 H-4 M4 16 H11','#E6C08C',.8);
    c.fillStyle='#F6A3C3'; heart(c,0,16,2); c.fill();
    c.fillStyle='#FFFFFF39'; c.fill(new Path2D('M-15 -14 H-5 L-15 3Z'));
    c.fillStyle = ['#FF6F9F', '#FFC94A', '#B596EE'][i % 3]; heart(c, 0, -19, 3.4); c.fill();
    c.restore();
  }
  boardBanner(c, x, top - 1, w * 0.6, ['#FFB3D2', '#E86A96', '#B94C7C']);
}
/**
 * 8. ศาลาพักผ่อนหลังคาโดม (ผู้ใช้ 8 พ.ย.: อลังการขึ้น ใหญ่ขึ้น นั่งได้ 3–4 คน)
 *   ฐานหินอ่อนสองขั้น · เสาหน้าคู่ใหญ่พันพวงดอกไม้ + เสาหลังคู่เล็ก · ม่านชีฟองชมพูรวบพู่ทอง
 *   โซฟายาว 4 ที่นั่ง พนักลอนโค้ง หมอนหน้าแมว/หัวใจ · ระบายสองชั้นใต้โดม · โดมทรงหัวหอมลาเวนเดอร์เส้นทอง
 *   ยอดโคมเล็ก + ยอดทองพระจันทร์เสี้ยวกับดาว · ไฟประดับตามชายคา + โคมดาวห้อยกลางศาลา (วาดสด)
 */
const GZ = { hw: 118, eave: GY - 164, base: GY - 188 };
const GZ_SEATS = [-84, -28, 28, 84];
function drawGazeboArt(c) {
  const x = X.gazebo, { hw, eave, base } = GZ;
  // ฐานหินอ่อนสองขั้น
  c.fillStyle = lg(c, 0, GY - 12, 0, GY, [[0, '#FFFFFF'], [1, '#E9DDF6']]); c.beginPath(); c.roundRect(x - hw - 30, GY - 12, 2 * hw + 60, 12, 5); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - hw - 30, GY - 12, 2 * hw + 60, 2);
  c.fillStyle = lg(c, 0, GY - 22, 0, GY - 12, [[0, '#FBF6FF'], [1, '#E3D3F3']]); c.beginPath(); c.roundRect(x - hw - 16, GY - 22, 2 * hw + 32, 11, 4); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - hw - 16, GY - 22, 2 * hw + 32, 1.8);
  for (let k = -3; k <= 3; k++) { c.fillStyle = 'rgba(245,169,208,.85)'; heart(c, x + k * 36, GY - 6, 3); c.fill(); }
  // ผ้าชีฟองด้านหลัง (เห็นฟ้าทะลุจาง ๆ)
  c.fillStyle = 'rgba(255,220,240,.32)';
  c.beginPath(); c.moveTo(x - hw + 10, eave + 6);
  for (let k = 0; k < 6; k++) { const a = x - hw + 10 + k * (2 * hw - 20) / 6; c.quadraticCurveTo(a + (2 * hw - 20) / 12, eave + 26, a + (2 * hw - 20) / 6, eave + 6); }
  c.lineTo(x + hw - 10, GY - 22); c.lineTo(x - hw + 10, GY - 22); c.closePath(); c.fill();
  // เสาหลังคู่เล็ก
  for (const d of [-1, 1]) {
    const px = x + d * hw * 0.5;
    c.fillStyle = lg(c, px - 5, 0, px + 5, 0, [[0, '#E5D8EE'], [0.5, '#FFFFFF'], [1, '#DED0EA']]); c.fillRect(px - 5, eave, 10, GY - 22 - eave);
    c.fillStyle = GOLD; c.fillRect(px - 7, eave, 14, 4);
  }
  // โคมดาวห้อยกลาง (โซ่ — ตัวโคมวาดสด)
  c.strokeStyle = 'rgba(201,155,62,.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, eave); c.lineTo(x, eave + 26); c.stroke();
  // โซฟายาว 4 ที่นั่ง: พนักลอนโค้ง (ลอนละที่นั่ง) + หมอน + เบาะ
  const bx0 = x - 112, bw = 224;
  c.fillStyle = lg(c, 0, GY - 82, 0, GY - 28, [[0, '#D5BFF5'], [1, '#A98BE0']]);
  c.beginPath(); c.moveTo(bx0, GY - 30); c.lineTo(bx0, GY - 58);
  for (const d of GZ_SEATS) { const sx = x + d; c.quadraticCurveTo(sx - 28, GY - 60, sx - 24, GY - 70); c.quadraticCurveTo(sx, GY - 86, sx + 24, GY - 70); c.quadraticCurveTo(sx + 28, GY - 60, sx + 28, GY - 58); }
  c.lineTo(bx0 + bw, GY - 30); c.closePath(); c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 2;
  c.beginPath(); c.moveTo(bx0, GY - 58);
  for (const d of GZ_SEATS) { const sx = x + d; c.quadraticCurveTo(sx - 28, GY - 60, sx - 24, GY - 70); c.quadraticCurveTo(sx, GY - 86, sx + 24, GY - 70); c.quadraticCurveTo(sx + 28, GY - 60, sx + 28, GY - 58); }
  c.stroke();
  for(const d of GZ_SEATS){
    c.save(); c.translate(x+d,GY-58);
    trim(c,'M-23 2 Q-20 -15 0 -17 Q20 -15 23 2','#FBE2FF9C',1.3);
    for(let j=-1;j<=1;j++){
      c.save(); c.translate(j*13,j*j*4-11);
      trim(c,'M-6 6 L0 0 L6 6 M-6 6 L0 12 L6 6','#8952B339');
      jewel(c,0,0,1.5); c.restore();
    }
    c.restore();
  }
  for (const [j, d] of GZ_SEATS.entries()) {
    const sx = x + d;
    if (j % 2 === 0) catFace(c, sx, GY - 47, 11, j ? '#FFFFFF' : '#FFDDB8', 1);
    else { c.fillStyle = lg(c, 0, GY - 58, 0, GY - 36, [[0, '#FFD3E6'], [1, '#F58CB8']]); heart(c, sx, GY - 47, 12); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(sx - 4, GY - 52, 3, 1.8, -0.6, 0, TAU); c.fill(); }
  }
  c.fillStyle = lg(c, 0, GY - 32, 0, GY - 13, [[0, LPINK], [1, '#F293C0']]);
  for(const d of GZ_SEATS) cushion(c,x+d,GY-31,55);
  for (const ax of [bx0 - 2, bx0 + bw + 2]) {
    c.fillStyle = lg(c, 0, GY - 52, 0, GY - 14, [[0, '#D5BFF5'], [1, '#9C7ADB']]); c.beginPath(); c.ellipse(ax, GY - 32, 11, 20, 0, 0, TAU); c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 1.8; c.beginPath(); c.arc(ax, GY - 38, 4.6, 0, TAU); c.stroke();
  }
  // เสาหน้าคู่ใหญ่ + หัวเสา/ฐานทอง + พวงดอกไม้พันเสา
  for (const d of [-1, 1]) {
    const px = x + d * hw;
    c.fillStyle = lg(c, px - 9, 0, px + 9, 0, [[0, '#EADBD0'], [0.45, '#FFFFFF'], [1, '#E3D3C8']]); c.fillRect(px - 8, eave + 4, 16, GY - 22 - eave - 4);
    c.strokeStyle = 'rgba(201,155,62,.3)'; c.lineWidth = 1; for (const dx of [-3.5, 0, 3.5]) { c.beginPath(); c.moveTo(px + dx, eave + 12); c.lineTo(px + dx, GY - 30); c.stroke(); }
    c.fillStyle = goldV(c, eave, eave + 12); c.beginPath(); c.roundRect(px - 12, eave + 2, 24, 7, 2); c.fill(); c.beginPath(); c.roundRect(px - 9, eave + 8, 18, 5, 2); c.fill();
    c.fillStyle = goldV(c, GY - 34, GY - 22); c.beginPath(); c.roundRect(px - 10, GY - 31, 20, 9, 2); c.fill();
    for (let k = 0; k < 9; k++) {
      const y = eave + 20 + k * 15, sx = px + Math.sin(k * 1.4) * 8;
      c.fillStyle = '#8FCB95'; c.beginPath(); c.ellipse(sx - 3, y + 4, 4, 2, 0.6, 0, TAU); c.fill();
      c.fillStyle = ['#FF9EC4', '#FFFFFF', '#FFE48A'][k % 3]; c.beginPath(); c.arc(sx, y, 3.6, 0, TAU); c.fill();
      c.fillStyle = '#FFE48A'; c.beginPath(); c.arc(sx, y, 1.2, 0, TAU); c.fill();
    }
  }
  // ม่านชีฟองชมพูรวบที่เสาหน้า + พู่ทอง
  for (const d of [-1, 1]) {
    const px = x + d * hw;
    c.fillStyle = 'rgba(249,200,226,.8)';
    c.beginPath(); c.moveTo(px - d * 10, base + 6); c.lineTo(px - d * 62, base + 6);
    c.quadraticCurveTo(px - d * 28, eave + 60, px - d * 20, eave + 92); c.quadraticCurveTo(px - d * 16, eave + 130, px - d * 10, GY - 26);
    c.lineTo(px - d * 2, GY - 26); c.quadraticCurveTo(px - d * 6, base + 80, px - d * 4, base + 6); c.closePath(); c.fill();
    // จีบผ้าจากราวลงถึงจุดรวบ
    c.strokeStyle = 'rgba(220,120,170,.3)'; c.lineWidth = 1.6;
    for (const f of [0.25, 0.5, 0.75]) { c.beginPath(); c.moveTo(px - d * (6 + 54 * f), base + 8); c.quadraticCurveTo(px - d * (12 + 24 * f), eave + 60, px - d * 19, eave + 90); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(px - d * 44, base + 8); c.quadraticCurveTo(px - d * 24, eave + 60, px - d * 18, eave + 92); c.stroke();
    c.fillStyle = goldV(c, eave + 86, eave + 98); c.beginPath(); c.ellipse(px - d * 18, eave + 92, 7, 3.6, 0, 0, TAU); c.fill();
    c.fillStyle = GOLD; c.beginPath(); c.moveTo(px - d * 22, eave + 95); c.lineTo(px - d * 16, eave + 95); c.lineTo(px - d * 17, eave + 110); c.lineTo(px - d * 21, eave + 110); c.closePath(); c.fill();
  }
  // ระบายสองชั้นใต้โดม (ชมพู-ครีมลอนโค้ง · ลูกปัดทอง)
  const vw2 = hw + 34, n = 11;
  rr(c, x - vw2, base, 2 * vw2, 14, 4, CREAM);
  c.fillStyle = GOLD; c.fillRect(x - vw2, base + 12, 2 * vw2, 2.4);
  for (let k = 0; k < n; k++) {
    const sw = (2 * vw2) / n, sx = x - vw2 + k * sw;
    c.fillStyle = k % 2 ? CREAM : PINK; c.beginPath(); c.arc(sx + sw / 2, base + 14, sw / 2, 0, Math.PI); c.fill();
    c.fillStyle = GOLD; c.beginPath(); c.arc(sx, base + 15, 2.4, 0, TAU); c.fill();
  }
  for (let k = 0; k < n + 2; k++) {
    const sw = (2 * vw2 - 20) / (n + 2), sx = x - vw2 + 10 + k * sw;
    c.fillStyle = k % 2 ? 'rgba(249,213,232,.95)' : 'rgba(201,174,239,.95)'; c.beginPath(); c.moveTo(sx, base + 14); c.lineTo(sx + sw, base + 14); c.lineTo(sx + sw / 2, base + 26); c.closePath(); c.fill();
  }
  // โดมหัวหอมลาเวนเดอร์ + เส้นทอง + แสงวาว
  const dome = new Path2D();
  dome.moveTo(x - vw2 - 6, base + 2);
  dome.bezierCurveTo(x - vw2 - 14, base - 42, x - 74, base - 56, x - 20, base - 78);
  dome.quadraticCurveTo(x, base - 88, x + 20, base - 78);
  dome.bezierCurveTo(x + 74, base - 56, x + vw2 + 14, base - 42, x + vw2 + 6, base + 2);
  dome.closePath();
  c.fillStyle = lg(c, x - vw2, 0, x + vw2, 0, [[0, '#9C7ADB'], [0.4, '#C9AEEF'], [0.6, '#BFA2EC'], [1, '#8E66CF']]); c.fill(dome);
  c.save(); c.clip(dome);
  // แสงยามลอดผ่านแผ่นแก้วโค้งของโดม
  const glass = lg(c, 0, base - 86, 0, base, [[0, '#FFF3D9CA'], [.45, '#F9C6ED3B'], [.86, '#57318965'], [1, '#834CAE85']]);
  c.fillStyle = glass; c.fill(dome);
  for (let j = -3; j < 3; j++) {
    const edge = j * vw2 * .346;
    c.fillStyle = lg(c, x + edge, 0, x + edge + 52, 0, [[0, '#FFFAF960'], [.27, '#FFFEF72B'], [1, '#FFFFFF00']]);
    c.beginPath(); c.moveTo(x, base - 84);
    c.quadraticCurveTo(x + edge * .8, base - 53, x + edge, base + 1);
    c.lineTo(x + edge + 52, base + 1);
    c.quadraticCurveTo(x + (edge + 52) * .8, base - 53, x, base - 84); c.fill();
    const cx = x + edge + 26;
    c.strokeStyle = '#FFE699DA'; c.lineWidth = 1.25;
    c.beginPath(); c.moveTo(cx - 26, base - 20);
    c.quadraticCurveTo(cx, base + 2, cx + 26, base - 20); c.stroke();
    c.fillStyle = '#FFF4BF'; star(c, cx, base - 9, 4.5, -Math.PI / 2); c.fill();
  }
  c.strokeStyle = 'rgba(235,198,111,.85)'; c.lineWidth = 2;
  for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) { c.beginPath(); c.moveTo(x + f * vw2 * 1.05, base + 2); c.quadraticCurveTo(x + f * vw2 * 0.85, base - 50, x + f * 12, base - 84); c.stroke(); }
  c.save(); c.translate(x,base);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    for(let j=0;j<2;j++){
      c.save(); c.translate(j*52,0);
      trim(c,'M0 -21 Q26 -46 52 -21','#FFEDB88A',.9);
      for(let k=1;k<8;k++) jewel(c,k*6.5,-21-50*k/8*(1-k/8),k===4?2.2:1);
      c.restore();
    }
    c.restore();
  }
  trim(c,'M0 -18 L-7 -30 L0 -42 L7 -30 Z','#FFEAAD',1.4);
  jewel(c,0,-30,4.6,'#F2A5D9');
  c.restore();
  pool(c, x - 42, base - 50, 55, 29, '255,248,237', .36);
  for (let k = 0; k < 8; k++) { c.fillStyle = 'rgba(255,240,200,.8)'; star(c, x - vw2 + 20 + hash(k * 3.1) * (2 * vw2 - 40), base - 10 - hash(k * 5.3) * 50, 2.4, 0); c.fill(); }
  c.restore();
  rr(c, x - vw2 - 8, base - 2, 2 * vw2 + 16, 6, 3, GOLD);
  for (const d of [-1, 1]) {
    spray(c, x + d * hw, base + 9, 1.22, d);
    spray(c, x + d * (hw - 19), eave + 91, .72, d);
  }
  // ยอดทอง: ลูกแก้ว + พระจันทร์เสี้ยวกับดาว
  c.fillStyle = goldV(c, base - 96, base - 84); c.beginPath(); c.arc(x, base - 89, 5, 0, TAU); c.fill();
  c.fillStyle = GOLD; c.fillRect(x - 1.6, base - 104, 3.2, 14);
  crescent(c, x, base - 110, 8, 4, -3, 6.8, '#F7DE9C');
  c.fillStyle = SGOLD; star(c, x + 9, base - 117, 3.6, -Math.PI / 2); c.fill();
}
/** ไฟประดับตามชายคา + โคมดาวห้อยกลางศาลา (วาดสด) */
function drawGazeboLive(c, t) {
  const x = X.gazebo, { hw, eave, base } = GZ, vw2 = hw + 34;
  for (let k = 0; k <= 12; k++) {
    const bx = x - vw2 + 8 + k * (2 * vw2 - 16) / 12, by = base + 30 + Math.sin((k / 12) * Math.PI) * 6;
    const tw = 0.55 + 0.45 * Math.sin(t * 0.07 + k * 1.3);
    c.fillStyle = `rgba(255,${k % 2 ? 226 : 190},${k % 2 ? 150 : 220},${(0.4 * tw).toFixed(3)})`; c.beginPath(); c.arc(bx, by, 6, 0, TAU); c.fill();
    c.fillStyle = k % 2 ? '#FFE9A8' : '#FFD0E6'; c.beginPath(); c.arc(bx, by, 2.4, 0, TAU); c.fill();
  }
  const ly = eave + 34, g = c.createRadialGradient(x, ly, 2, x, ly, 46);
  g.addColorStop(0, `rgba(255,232,170,${(0.55 + 0.12 * Math.sin(t * 0.05)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,232,170,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, ly, 46, 0, TAU); c.fill();
  c.fillStyle = '#FFE48A'; star(c, x, ly, 8, -Math.PI / 2 + Math.sin(t * 0.02) * 0.1); c.fill();
  c.fillStyle = '#FFFFFF'; star(c, x, ly, 3.4, -Math.PI / 2); c.fill();
}

/**
 * จุดไฟบนดาดฟ้า (พิกัดโลก) ให้ชั้นแสง light-fx.js เรืองทับ — r = รัศมีแสง · w = น้ำหนัก (ใหญ่ = สว่าง)
 * โคมดาวบนยอดเสา · โคมกลมบนสายไฟ (ทุกดวงที่สอง) · โคมดาวห้อยกลางศาลา
 */
export function roofLights() {
  const out = [];
  for (const [i, px] of POLES.entries()) {
    out.push({ x: px, y: LAMP_TOP - 8, r: 120, w: 1 });
    const nx = POLES[i + 1];
    if (nx == null) continue;
    const n = Math.round((nx - px) / 50);
    for (let k = 2; k < n; k += 2) { const u = k / n; out.push({ x: px + (nx - px) * u, y: lampY(u), r: 60, w: 0.55 }); }
  }
  out.push({ x: X.gazebo, y: GZ.eave + 34, r: 150, w: 1.1 });
  return out;
}

// ── ส่วนที่ main.js เรียก ───────────────────────────────────────
/** รูปทรงของทั้งดาดฟ้าสำหรับเงาทอด: ราว + เสาโคม + สายไฟ (ฐานที่ขอบราว) · ของตั้งพื้น (ฐานที่เส้นเท้า) */
export const ROOF_STRIPS = [
  new ShadowStrip(RW, RAIL_B, 204, function* (g) {
    for (let x = 0; x < RW; x += 80) { g.save(); g.translate(x, 0); drawRailPiece(g); g.restore(); }
    yield;
    for (const [i, px] of POLES.entries()) {
      g.save(); g.translate(px, 0); lampPost(g); g.restore();
      const nx = POLES[i + 1]; if (nx == null) return;
      g.save(); g.translate(px, 0); garland(g, nx - px, Math.round((nx - px) / 50)); g.restore();
      yield;
    }
  }, false),
  new ShadowStrip(RW, GY, 300, function* (g) {
    const { bench1, bench2 } = X, plant = ([x, k]) => () => { g.translate(x, GY); rooftopPlant(g, k); };
    for (const art of [() => drawDownArt(g), () => drawArchArt(g), () => drawViewBench(g, bench1), () => drawViewBench(g, bench2), () => drawScopeArt(g), ...PLANTS.map(plant), () => drawMoonArt(g), () => drawBoardArt(g), () => drawGazeboArt(g)]) { g.save(); art(); g.restore(); yield; }
  }),
];
/** คิดแสงพื้นของดาดฟ้าไว้ล่วงหน้าทีละก้อน (ตอนยังอยู่ชั้น 1–2) */
export const roofAhead = () => floorAhead(ROOF_STRIPS, RAIL_B, H);
/** บรรยากาศแบบ shader ทับทั้งภาพ (light-fx.js เรียก · พิกัดจอ) */
export const ROOF_AIR = {
  rays(c, o) {
    const S = sky(), occluders = vistaOccluders(S, o.camX, o.vw, RAY_RES);
    for (const v of occluders) v.y += o.camY;
    for (const s of ROOF_STRIPS) if (s.mask) occluders.push({ img: s.mask, x: -o.camX, y: s.base - s.tall + o.camY, w: s.w, h: s.tall });
    drawRays(c, { ...o, S, occluders });
  },
  grade(c, o) { drawGrade(c, { ...o, S: sky() }); },
};
/** ฟ้า เนินไกล พื้น ราวระเบียง โคม (พิกัดโลก) */
export function drawRoofBack(c, camX, vw, t) {
  drawSky(c, camX, vw, t);
  drawFloor(c, camX, vw);
  drawRail(c, camX, vw);
  drawLights(c, camX, vw, t);
  if (sunLightOn()) drawBackShadows(c, ROOF_STRIPS, camX, vw);   // เงาของหน้าราวตกบนราว/เสาโคม
}
/** ของบนดาดฟ้า (หลังตัวน้องทั้งหมด) */
export function drawRoofWorld(c, camX, vw, t) {
  const vis = (x0, x1) => x1 > camX - 40 && x0 < camX + vw + 40;
  drawWishFly(c, camX, vw, t);
  if (vis(X.down - 90, X.down + 90)) { polished(c, 'roof:down:v3', X.down - 84, GY - 254, 168, 256, drawDownArt); label(c, X.down, GY - 150, 'ลงชั้น 2', 'rgba(255,255,255,.94)', SPUR, 11); }
  if (vis(X.arch - 110, X.arch + 110)) {
    polished(c, 'roof:arch:v2', X.arch - 118, GY - 260, 236, 262, drawArchArt);
    label(c, X.arch, GY - 262 + Math.sin(t * 0.05) * 1.5, 'จุดถ่ายรูป', 'rgba(255,255,255,.92)', '#E86A96', 11);
  }
  for (const x of [X.bench1, X.bench2]) if (vis(x - 130, x + 130)) polished(c, 'roof:bench2:' + x, x - VB_W / 2 - 14, GY - 74, VB_W + 28, 76, (g) => drawViewBench(g, x));
  if (vis(X.scope - 80, X.scope + 90)) { polished(c, 'roof:scope:v2', X.scope - 66, GY - 150, 150, 152, drawScopeArt); drawScopeLive(c, t); sparkleHint(c, X.scope + 10, GY - 112, 40, t); }
  for (const [x, k] of PLANTS) if (vis(x - 40, x + 40)) { c.save(); c.translate(x, GY); polished(c, 'roof:flowers:' + k, -42, -137, 84, 139, (g) => rooftopPlant(g, k)); plantGlow(c, k); c.restore(); }
  if (vis(X.moon - 120, X.moon + 120)) {
    const g = c.createRadialGradient(X.moon, GY - 140, 20, X.moon, GY - 140, 150);
    g.addColorStop(0, `rgba(255,236,170,${0.32 + 0.08 * Math.sin(t * 0.03)})`); g.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = g; c.beginPath(); c.arc(X.moon, GY - 140, 150, 0, TAU); c.fill();
    polished(c, 'roof:moon:v2', X.moon - 104, GY - 250, 208, 252, drawMoonArt);
    sparkleHint(c, X.moon, GY - 170, 80, t);
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.01 + i / 5) % 1;
      c.globalAlpha = Math.sin(u * Math.PI);
      c.fillStyle = i % 2 ? '#FFFFFF' : SGOLD;
      star(c, X.moon + Math.cos(i * 1.7) * 92, GY - 90 - u * 120, 3, t * 0.03 + i); c.fill();
    }
    c.globalAlpha = 1;
  }
  if (vis(X.board - 150, X.board + 150)) {
    polished(c, 'roof:board', X.board - PB.w / 2 - 30, PB.top - 40, PB.w + 64, GY - PB.top + 42, drawBoardArt);
    boardLive(c, X.board - PB.w / 2, PB.top, PB.w, PB.h, t, 'ภาพถ่ายเพื่อน ๆ', PB.top - 1);
  }
  if (vis(X.gazebo - 170, X.gazebo + 170)) {
    polished(c, 'roof:gazebo:v2', X.gazebo - 172, GZ.base - 124, 344, GY - GZ.base + 126, drawGazeboArt);
    drawGazeboLive(c, t);
  }
}
