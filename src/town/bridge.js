import { riverEdge } from './town-grove.js';
import { drawTownVista } from './roof-vista.js';
// src/town/bridge.js
// ─────────────────────────────────────────────────────────────
// แม่น้ำกลางเมือง + สะพานไทยมีศาลา (ผู้ใช้ 31 ต.ค.: แต่งสไตล์ปราสาทแมวเหมียวได้เต็มที่)
//
// แม่น้ำ: ไหลจากน้ำตกบนภูเขาไกล คดเคี้ยวลงมาผ่านเนิน ลอดใต้สะพาน ไปรวมแม่น้ำหน้าเมือง
//   วาดแบบมุมมองจริง — แต่ละระดับความลึก (s) เลื่อนตามกล้องเท่ากับชั้นฉากหลังที่ลึกเท่ากัน (parallax p)
//   ปลายไกลบีบเข้ากลางจอ (จุดลับตา) ใกล้ตัวกว้างเท่าร่องน้ำใต้สะพาน · ฉากหลังชั้นต่าง ๆ เว้นช่องตามแม่น้ำ (riverGap)
// สะพาน: ภาพทั้งหลังอยู่ที่ sala-bridge.js (ผู้ใช้ 24 ธ.ค. 2026 หลังใหม่ตามแบบ) — ไฟล์นี้จัดชั้น/เก็บภาพนิ่ง + น้ำใต้สะพาน
//   ซุ้มโค้งใต้สะพานเปิดโล่ง — เห็นน้ำ/เรือลอดผ่าน · เสาหน้าวาดทับตัวน้อง (drawBridgeFront)
// ของนิ่งวาดครั้งเดียวเก็บเป็นภาพ (cached) · น้ำ ประกาย โคม วาดสด
// ─────────────────────────────────────────────────────────────
import { riverOn, webTile } from './river/index.js';
import { drawFarStream, drawNearStream } from './river/far-dream.js';   // ลำธารแบบใหม่ (ผู้ใช้ 31 ธ.ค. 2026) — ใช้ตอนเลือก "แม่น้ำ ใหม่"
import { H, RIVER_B, GY, ROAD_B, DEPTH, BRIDGE, DECK_Y, SALA } from './layout.js';
import { cached, lg } from './world.js';
import { ARCH, ARCH_HALF, geometry, drawBody, frontRail, drawArch, drawSalaBack, drawSalaFront, drawSalaFrontNight, drawLanterns } from './sala-bridge.js';

const TAU = Math.PI * 2;
const { x0: BX0, x1: BX1, rx: RX, half: HALF } = BRIDGE;
const CL = RX - HALF, CR = RX + HALF;          // ตลิ่งสองฝั่ง (ระดับถนน)

// ── แม่น้ำไกล (พิกัดจอ) ───────────────────────────────────────
// s = 0 ต้นน้ำ (น้ำตก) → 1 ถึงแนวถนน · p(s) = อัตราเลื่อนตามกล้อง (ความลึก) · y(s) ไล่ลงตรง ๆ
// ผู้ใช้ 1 พ.ย.: กล้องยกขึ้น (น้องบนหลังคาศาลา) แม่น้ำเคยเลื่อนทั้งเส้นเท่าชั้น 0.3 → ปลายบนหลุดจากน้ำตก ปลายล่างลอยเหนือสะพาน
//   ตอนนี้แต่ละจุดเลื่อนแนวตั้งตามความลึกของตัวเอง (camY × p(s)) — ต้นน้ำเท่าชั้นน้ำตก ปลายน้ำเท่าพื้นถนน ต่อกันตลอด
const SRC_Y = 150;
const depthP = (s) => 0.1 + 0.9 * s ** 2.2;
export const RIVER_SRC_P = depthP(0);   // ชั้นน้ำตก/ภูเขาต้นน้ำเลื่อนตามกล้องเท่านี้ (main.js)
const riverY = (s) => SRC_Y + (GY - SRC_Y) * s;
const bend = (s) => 1380 * (1 - s) ** 3 + 560 * (1 - s) ** 1.4 * Math.sin(4.6 * s + 0.6);   // คดเคี้ยว (หน่วยชั้นของตัวเอง)
function riverPt(s, camX, vw, camY = 0) {
  const p = depthP(s), C = vw / 2;
  return { x: C + (RX - camX - C + bend(s)) * p, y: riverY(s) + camY * p, hw: HALF * p + 9 * Math.max(0, 1 - s / .08) ** 2, p };
}

/** ช่องแม่น้ำในชั้นฉากหลังที่เลื่อน par เท่าของกล้อง → [ซ้าย, ขวา] พิกัดจอ (ให้ชั้นนั้นเว้นบ้าน/ต้นไม้) */
export function riverGap(camX, vw) {
  let path = null;
  const gap = (par) => {
    if (par <= 0.1) return null;
    const s = Math.min(1, ((par - 0.1) / 0.9) ** (1 / 2.2));
    const r = riverPt(s, camX, vw);
    return [r.x - r.hw - 8, r.x + r.hw + 8];
  };
  /** ของกว้าง ±hw สูง y0..y1 (พิกัดจอ) พ้นลำน้ำที่เห็นจริงแค่ไหน: 1 = วางได้ · 0 = ทับน้ำ (ไล่จางตอนน้ำเลื่อนเข้าใกล้ ไม่โผล่/หายวับ) */
  gap.clear = (x, hw, y0, y1, soft = 60) => {
    const fade = riverFade(camX, vw); if (fade <= 0) return 1;
    path ??= Array.from({ length: 41 }, (_, i) => riverPt(i / 40, camX, vw));
    let d = 1e9;
    for (let i = 1; i <= 40; i++) if (path[i].y >= y0 && path[i - 1].y <= y1) d = Math.min(d, Math.abs(path[i].x - x) - path[i].hw - Math.abs(path[i].x - path[i - 1].x) / 2, Math.abs(path[i - 1].x - x) - path[i - 1].hw);
    return Math.max(1 - fade * 2, Math.min(1, Math.max(0, (d - hw) / soft)));
  };
  return gap;
}
/** สะพานไกลเกินจอหนึ่งช่วง = แม่น้ำค่อย ๆ จางหาย (1 = เห็นเต็ม · 0 = ไม่เห็น) */
const riverFade = (camX, vw) => Math.max(0, Math.min(1, 1 - (Math.abs(RX - camX - vw * 0.5) - vw * 0.85) / 520));

/**
 * ภูเขาต้นน้ำ + หน้าผาน้ำตก + แอ่งน้ำ (ไกลมาก — วาดก่อนชั้นเนิน · main.js เลื่อนชั้นนี้ RIVER_SRC_P)
 * น้ำตกไหลจากร่องหน้าผาลงแอ่งฟอง → แม่น้ำเริ่มจากแอ่ง (กว้างเท่าลำน้ำต้นทาง) ไม่ลอย
 */
export function drawRiverSource(c, camX, vw, t, S) {
  const r = riverPt(0, camX, vw);
  // Slow the distant mountains only beyond the range where the river
  // is visible. Both ends of a long street stay within the wooded panorama.
  const center = vw/2, dx = r.x-center;
  const limit = Math.max(1,vw/1500)*(dx>0 ? 500 : 300);
  const start = limit-100;
  const x = Math.abs(dx) <= start ? r.x :
    center+Math.sign(dx)*(start+100*Math.tanh((Math.abs(dx)-start)/100));
  drawTownVista(c, x, r.y, vw, t, S);
}

/**
 * แม่น้ำคดเคี้ยวจากน้ำตกลงมาถึงแนวถนน — วาดสองรอบ (ในพิกัดจอ ไม่เลื่อนตามกล้อง — แต่ละจุดบวก camY × p(s) เอง):
 *   รอบไกล (near = false) หลังชั้นเนิน ก่อนต้นไม้/แถวบ้าน → ทุ่งหญ้าสองฝั่ง + ลำน้ำ จางตามระยะ
 *   รอบใกล้ (near = true) หลังแถวบ้าน เฉพาะช่วงใกล้ (ไม่มีหมอกทับ สีใส) ขอบบนค่อย ๆ จางเข้าหารอบไกล ไม่เห็นรอยต่อ
 * ทุ่งหญ้า (ผู้ใช้ 1 พ.ย. — แม่น้ำเคยลอยบนภูเขา): แผ่กว้างกว่าลำน้ำ ไล่จากเขียวอมหมอก (ไกล) → เขียวใส (ใกล้) พุ่มไม้/ดอกไม้ริมตลิ่ง
 */
const NEAR_S = 0.8;
export function drawRiverFar(c, camX, camY, vw, t, near = false) {
  const s0 = near ? NEAR_S : 0, N = near ? 16 : 40, Lp = [], Rp = [], pts = [];
  for (let i = 0; i <= N; i++) {
    const r = riverPt(s0 + ((1 - s0) * i) / N, camX, vw, camY);
    pts.push(r);
    Lp.push([r.x - r.hw, r.y]);
    Rp.push([r.x + r.hw, r.y]);
  }
  const meadowW = (r) => r.hw * 1.35 + 6 + 30 * r.p;
  const minX = Math.min(...pts.map((r) => r.x - meadowW(r))), maxX = Math.max(...pts.map((r) => r.x + meadowW(r)));
  if (maxX < -20 || minX > vw + 20) return;
  const sAt = (i) => s0 + ((1 - s0) * i) / N;
  const yTop = pts[0].y, yBot = pts[N].y;
  const fadeK = near ? (y) => Math.min(1, (y - yTop) / ((yBot - yTop) * 0.55)) : () => 1;
  // สะพานอยู่ไกลเกินจอหนึ่งช่วง = แม่น้ำค่อย ๆ จางหาย (ไม่ให้เห็นลำน้ำพาดเฉียงข้ามฟ้าตอนอยู่ปลายเมือง)
  const base = riverFade(camX, vw);
  if (base <= 0) return;
  c.save();
  c.globalAlpha = base;
  const band = (wf) => {
    c.beginPath();
    pts.forEach((r, i) => { const w = wf(r, i); i ? c.lineTo(r.x - w, r.y) : c.moveTo(r.x - w, r.y); });
    for (let i = N; i >= 0; i--) { const r = pts[i], w = wf(r, i); c.lineTo(r.x + w, r.y); }
    c.closePath();
  };
  if (!near) {
    // ทุ่งหญ้าสองฝั่ง: ขอบจางหลายชั้น (ไม่มีเส้นขอบแข็ง) · ไกล (ใกล้น้ำตก) อมม่วงหมอกกลืนกับภูเขา → ใกล้เมืองเขียวใส
    const meadowCol = lg(c, 0, yTop, 0, yBot, [[0, '#D9D8EE00'], [.09, '#C3E6D4'], [0.25, '#D2E0DA'], [0.6, '#C6E3BE'], [1, '#B9E0AC']]);
    for (const [k, a] of [[1.9, 0.12], [1.6, 0.2], [1.36, 0.32], [1.16, 0.5], [1, 0.9]]) {
      c.globalAlpha = base * a;
      c.fillStyle = meadowCol;
      band((r) => meadowW(r) * k + 2);
      c.fill();
    }
    c.globalAlpha = base;
  }
  // ตลิ่งหญ้าเข้มริมน้ำ (กว้างกว่าน้ำนิดหนึ่ง)
  c.fillStyle = near ? lg(c, 0, yTop, 0, yBot, [[0, 'rgba(160,214,150,0)'], [0.55, 'rgba(160,214,150,.95)'], [1, 'rgba(160,214,150,.95)']]) : lg(c, 0, yTop, 0, yBot, [[0, '#A0D49800'], [.12, '#A0D498F2'], [1, '#A0D498F2']]);
  band((r, i) => r.hw + 1.5 + 8 * depthP(sAt(i)));
  c.fill();
  const dream = near ? drawNearStream(c) : drawFarStream(c, t, vw, (s) => ({ ...riverPt(s, camX, vw, camY), sy: riverY(s) }), NEAR_S);
  if (dream && near) { c.restore(); return; }
  // ผิวน้ำ: ไกลอมหมอก → ใกล้ฟ้าใส
  if (!dream) {
  c.fillStyle = near
    ? lg(c, 0, yTop, 0, yBot, [[0, 'rgba(150,208,246,0)'], [0.55, 'rgba(140,212,240,1)'], [1, '#84D2EE']])
    : lg(c, 0, yTop, 0, yBot, [[0, '#ABE6DF'], [0.4, '#A2DAF2'], [1, '#88D2EE']]);
  c.beginPath();
  Lp.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (let i = N; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]);
  c.closePath(); c.fill();
  }
  // เงาตลิ่งฝั่งซ้าย (แดดขวาบน)
  if (!near) {
    c.strokeStyle = 'rgba(80,120,190,.14)';
    c.lineWidth = 2;
    if (!dream) { c.beginPath(); Lp.forEach(([x, y], i) => (i ? c.lineTo(x + 1.5, y) : c.moveTo(x + 1.5, y))); c.stroke(); }
    // Anchor each outcrop to the same perspective samples as the flowing water.
    for (let i = 2; i < N && pts[i].p < .78; i++) {
      const r = pts[i];
      for (let side = -1; side <= 1; side += 2) {
        const seed = i * 7 + side * 2;
        if (Math.sin(seed * 1.24 + i * .31) > .74) continue;
        const x = r.x + side * (r.hw + .2 + (seed % 5) * r.p);
        if (x < -60 || x > vw + 60) continue;
        const k = (.26 + .88 * r.p) * (.83 + .28 * Math.sin(seed));
        c.globalAlpha = base * Math.min(.83, .4 + r.p);
        c.save();
        c.translate(x, r.y);
        c.scale(side * k, k);
        c.drawImage(riverEdge(seed), -9, -42, 72, 54);
        c.restore();
      }
    }
  }
  if (dream) { c.restore(); return; }
  // น้ำใส: ลายแสงถักกันแบบเดียวกับแม่น้ำหน้าเมือง ไหลลงมาหาเรา เล็กลงตามระยะ
  const net = webTile();
  if (net) {
    c.save(); c.beginPath(); Lp.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); for (let i = N; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]); c.closePath(); c.clip();
    let v = near ? 40 : 0;
    for (let i = 0; i < N; i++) {
      const a = pts[i], b = pts[i + 1], p = (a.p + b.p) / 2 + 0.05, hw = Math.max(a.hw, b.hw), dh = b.y - a.y, k = 256 / (150 * p), sw = Math.min(256, hw * 2 * k), sh = Math.min(200, (dh * k) / 0.33);
      v += sh; if (a.y > H || b.y < 0) continue;
      const sy = ((((v - sh - t * 0.55) % 256) + 256) % 256);
      c.globalAlpha = base * fadeK(a.y) * Math.min(0.8, 0.34 + 0.5 * p); c.drawImage(net, 128 - sw / 2 + 128, sy, sw, sh, (a.x + b.x) / 2 - hw, a.y, hw * 2, dh + 0.6);
    }
    c.restore(); c.restore(); return;
  }
  // ประกายไหลลงมาหาเรา (ไกลสั้น/จาง ใกล้ยาว/ชัด)
  c.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const s = (i / 14 + t * 0.0016) % 1;
    if (s < s0) continue;
    const r = riverPt(s, camX, vw, camY);
    c.globalAlpha = base * fadeK(r.y);
    const off = Math.sin(i * 2.3) * r.hw * 0.55;
    c.strokeStyle = `rgba(255,255,255,${0.25 + 0.5 * r.p})`;
    c.lineWidth = 0.8 + 1.4 * r.p;
    c.beginPath(); c.moveTo(r.x + off - 3 - 8 * r.p, r.y); c.lineTo(r.x + off + 3 + 8 * r.p, r.y); c.stroke();
  }
  c.restore();
}

// ── สะพาน (ภาพทั้งหมดอยู่ที่ sala-bridge.js · พิกัด 0 = กลางสะพาน) ───────────────
const inView = (camX, vw, a, b) => RX + b > camX && RX + a < camX + vw;
const G0 = geometry(), END = G0.end + 98;      // ปลายฐานรูปปั้น (จากกลางสะพาน)
const BODY_Y = DECK_Y - 64, BODY_H = H - BODY_Y;
const SALA_W = 184, SALA_Y = 0, SALA_H = DECK_Y + 8;
/** เก็บภาพในพิกัดของสะพาน (0 = กลางสะพาน) */
const still = (c, key, x, y, w, h, draw) => { c.save(); c.translate(RX, 0); cached(c, key, x, y, w, h, draw); c.restore(); };

/** น้ำใต้ซุ้มสะพาน + เงาสะท้อนสะพานในแม่น้ำหน้าเมือง (สด — ก่อนเรือ ก่อนตัวสะพาน) */
export function drawBridgeWater(c, camX, vw, t) {
  if (!inView(camX, vw, -END, END)) return;
  c.save();
  const clear = riverOn();
  if (!clear) {   // น้ำใสใต้ซุ้มวาดไปพร้อมแม่น้ำแล้ว (river/) — ข้างล่างคือน้ำไล่สีสำรอง
  // น้ำใต้ซุ้ม: ผืนเดียวต่อกันจากใต้ท้องสะพานถึงแม่น้ำหน้าเมือง
  c.fillStyle = lg(c, 0, 306, 0, RIVER_B, [[0, '#7FB4E8'], [(ROAD_B + 15 - 306) / (RIVER_B - 306), '#8CCDF4'], [1, '#6AB4EA']]);
  c.fillRect(RX - ARCH.rx - 8, 306, ARCH.rx * 2 + 16, RIVER_B - 306);
  // ประกายวิบวับในร่องน้ำ
  c.strokeStyle = 'rgba(255,255,255,.6)';
  c.lineWidth = 1.5;
  c.lineCap = 'round';
  for (let i = 0; i < 15; i++) {
    const x = CL + 34 + ((i * 53 + t * 0.4) % (CR - CL - 68));
    const y = 342 + ((i * 3) % 8) * 9.4;
    const w = 6 + (i % 3) * 4;
    c.globalAlpha = 0.35 + 0.35 * Math.sin(t * 0.07 + i);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke();
  }
  }
  // เงาสะท้อนฐานทองตอม่อ + ฐานม่วงริมน้ำ (น้ำใส = จางลง เห็นก้นน้ำทะลุ)
  c.globalAlpha = clear ? 0.62 : 1;
  for (const d of [-1, 1]) for (let y = ROAD_B + 28; y < RIVER_B - 6; y += 2.6) { c.fillStyle = `rgba(246,190,70,${0.42 * Math.min(1, (RIVER_B - 6 - y) / 14)})`; c.fillRect(RX + d * 173 - 21 + Math.sin(t * 0.07 + y) * 2, y, 42, 1.7); }
  for (const [a, b] of [[BX0 + 4, CL - 14], [CR + 14, BX1 - 4]]) {
    for (let y = ROAD_B + 28; y < H; y += 3.4) {
      const wob = Math.sin(t * 0.06 + y * 0.7) * 3;
      c.fillStyle = `rgba(196,150,220,${0.42 - (y - ROAD_B - 28) * 0.034})`;
      c.fillRect(a + wob, y, b - a, 1.8);
    }
  }
  c.restore();
}

/** ตัวสะพาน + ศาลา (หลังตัวน้อง) — ภาพนิ่งแบ่งสองซีก (ซ้อนกันนิดเดียวตรงกลางลานไม้) ไม่ให้ผืนเดียวใหญ่เกินมือถือ */
export function drawBridge(c, camX, vw, t = 0, S = null) {
  if (inView(camX, vw, -END, 3)) still(c, 'bridgeL', -END, BODY_Y, END + 3, BODY_H, (cc) => drawBody(cc, G0, -1));
  if (inView(camX, vw, -3, END)) still(c, 'bridgeR', -3, BODY_Y, END + 3, BODY_H, (cc) => drawBody(cc, G0, 1));
  if (!inView(camX, vw, -SALA_W, SALA_W)) return;
  still(c, 'sala', -SALA_W, SALA_Y, SALA_W * 2, SALA_H, drawSalaBack);
  c.save(); c.translate(RX, 0); drawLanterns(c, t, S ? Math.min(1, S.night + S.dusk * 0.6) : 0); c.restore();
}

/** ช่วงข้ามน้ำของหน้าสะพาน (ซุ้มโค้ง ตอม่อ) — วาดหลังเรือ เรือจึงลอดใต้ซุ้ม/หลังเสา */
export function drawBridgeArch(c, camX, vw) {
  if (!inView(camX, vw, -ARCH_HALF, ARCH_HALF)) return;
  still(c, 'bridgeArch', -ARCH_HALF - 2, DECK_Y + DEPTH - 2, ARCH_HALF * 2 + 4, H - DECK_Y - DEPTH + 2, drawArch);
}

/**
 * สะพานศาลาทั้งชิ้นแบบย่อทางลาด วางที่ไหนก็ได้ — แผนที่โลกเหมียว (src/render/world-map.js)
 *   และแผนที่เรือในเมือง (route-map.js — statues = false ไม่มีรูปปั้นหัวสะพาน)
 * cx = กลางช่องน้ำใต้สะพาน · baseY = ระดับถนน (GY) · สเกล s · ภาพนิ่ง
 */
const MAP_G = geometry(200), MAP_W = MAP_G.end + 98;
export function drawSalaBridgeAt(c, cx, baseY, s, statues = true) {
  c.save();
  c.translate(cx, baseY);
  c.scale(s, s);
  c.translate(0, -GY);
  cached(c, statues ? 'bridgeMap' : 'bridgeMini', -MAP_W, 0, MAP_W * 2, H, (cc) => { drawBody(cc, MAP_G, 0, statues); drawSalaBack(cc); drawArch(cc); drawLanterns(cc, 0, 0); drawSalaFront(cc); });
  c.restore();
}

/**
 * ราวหน้าสะพานทับปลายเท้าน้องที่เดินอยู่บนพรม (น้องอยู่ระหว่างราวสองฝั่ง) — วาดเฉพาะรอบตัวคนที่อยู่บนทางลาด
 * xs = ตำแหน่งคน · veiled(c, กรอบ, วาด) = วาดผ่านผืนแยกแล้วทาม่านแสงเย็น/กลางคืนให้เท่าฉาก (null = กลางวัน)
 */
export function drawBridgeRail(c, xs, veiled) {
  for (const x of xs) {
    const u = x - RX, d = u < 0 ? -1 : 1, a = Math.abs(u);
    if (a < BRIDGE.flat - 40 || a > G0.end + 50) continue;
    const y = G0.top(u), box = [x - 58, y - 24, 116, 104];   // รวมเงาที่ทอดลงมา
    const paint = (g) => { g.save(); g.beginPath(); g.rect(...box); g.clip(); still(g, 'railF' + d, d < 0 ? -G0.end - 6 : BRIDGE.flat - 4, BODY_Y, G0.end - BRIDGE.flat + 10, BODY_H, (cc) => frontRail(cc, G0, d)); g.restore(); };
    if (veiled) veiled(c, box, paint); else paint(c);
  }
}

/** เสาหน้าศาลา (ทับตัวน้อง — เดินลอดใต้ศาลาแล้วผ่านหลังเสา) */
export function drawBridgeFront(c, camX, vw, t, S) {
  if (!inView(camX, vw, -SALA_W, SALA_W)) return;
  const box = [-146, SALA.eave - 4, 292, DECK_Y + DEPTH - SALA.eave + 4];
  still(c, 'salaF', ...box, drawSalaFront);
  // เสาอยู่หน้าน้อง วาดหลังม่านสีกลางคืนของถนน จึงต้องทาเงากลางคืนเอง
  if (S.night + S.dusk > 0) {
    c.save();
    c.globalAlpha = .34*S.night + .1*S.dusk;
    still(c, 'salaFn', ...box, drawSalaFrontNight);
    c.restore();
  }
}
