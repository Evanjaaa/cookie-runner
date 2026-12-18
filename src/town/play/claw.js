// src/town/play/claw.js — มินิเกม "คีบของให้เจ้าเหมียว" (Meow Claw · ผู้ใช้ 18 ธ.ค. 2026)
// น้องที่ลงเล่นแต่ละตัวขอของคนละ 1 อย่าง (สุ่มไม่ซ้ำกัน) → เลื่อนที่คีบซ้าย/ขวา กด GRAB → ที่คีบลง หุบ ยกขึ้น พาไปปล่อยที่ช่องรับของ
//   ของตรงกับที่น้องขอ = เควสตัวนั้นสำเร็จ (หน้ายิ้ม + หัวใจ + ติ๊กถูก) · ผิดชิ้น/หลุด = ลองใหม่ได้จนหมดเวลา (ของผิดชิ้นกลับลงตู้)
//   เวลาตามจำนวนน้อง 1 ตัว 20 วิ · 2 = 35 · 3 = 50 · 4 = 65 · 5 = 80
// ความแม่นสำคัญกว่าดวง: เล็งตรงกลางชิ้น = คีบแน่น · เบี้ยว/ปลายที่คีบไปค้างบนชิ้นข้าง ๆ/มีของทับ = หลวม อาจหลุดกลางทาง · เบี้ยวมาก = พลาด
// ที่คีบห้อยสายแบบตู้จริง (รอบ 7 ผู้ใช้: "ให้มันหมุน ๆ เหมือนตู้คีบจริง เพิ่มความยาก"): แกว่งเป็นลูกตุ้มตามแรงเร่งของรถเลื่อน (หัวลงตรงไหนตามจังหวะแกว่ง)
//   + บิดหมุนไปมารอบสาย (ขาหันเฉียง = คีบหลวมกว่า) · เส้นเล็ง/ตัวชนตามหัวที่แกว่งจริง
// ของในตู้เป็นวงกลมมีฟิสิกส์ (แรงโน้มถ่วง ชนกัน เด้งนิด ๆ ไถลบนกองเมฆ) · ที่คีบเป็นตัวดันของ (ไม่มีมวล) · ภาพทุกชิ้นอยู่ใน claw-items.webp
import { FIELD, ROOM, M, BULBS, ITEMS, QUEST_TYPES, FILLERS, ATLAS, FILL_R, FILL_ART, CLAW_TIME, FRONT_AT } from './claw-layout.js';
import { img } from './art.js';
import { drawChibi } from '../../render/chibi.js';

export const CLAW_ART = ['claw-room', 'claw-front', 'claw-items'];
export { CLAW_TIME };
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const outBack = (k, s = 1.7) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
const nong = (name) => (/^น้อง/.test(name) ? name : `น้อง${name}`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ── ฟิสิกส์ ──
const GRAV = 2600, SUB = 4, REST = 0.14, HUB_R = 34, TIP_R = 14, ELB_R = 13;
// ── ที่คีบ ──
const SPEED = 560, ACC = 2600, DOWN = 520, UP = 430, CARRY = 620, CLOSE_T = 0.36, OPEN_T = 0.26;
// แกว่ง: SWAY = สัดส่วนแรงเร่งรถเลื่อนที่ส่งถึงหัว · SW_MAX = มุมแกว่งสูงสุด · บิด: TW_MIN..TW_MAX มุมบิดรอบสาย · TW_PEN = เล็งต้องตรงขึ้นเท่าไรตอนขาหันเฉียง
const SWAY = 0.24, SW_MAX = 0.3, TW_MIN = 0.14, TW_MAX = 0.72, TW_PEN = 0.15;
const PIV = [24, 18], TIP = [26, 118], ELB = [60, 62];
/** มุมหุบของขาข้างหนึ่ง: o = 1 อ้าสุด · 0 หุบสุด (ปลายสองข้างชนกันกลาง) */
const angOf = (o) => lerp(0.42, -0.22, o);
/** จุดบนขาที่คีบ (local = พิกัดบนขาข้างขวา) → พิกัดจริง */
function prongPt(cx, cy, sg, o, [lx, ly]) {
  const a = sg * angOf(o), x = sg * lx, c = Math.cos(a), s = Math.sin(a);
  return [cx + sg * PIV[0] + x * c - ly * s, cy + PIV[1] + x * s + ly * c];
}
const ITEM_R = (t) => ITEMS[t]?.r ?? FILL_R;
const ART_R = (t) => ITEMS[t]?.art ?? FILL_ART;

/** วาดที่คีบ (ใช้ทั้งในเกมและภาพตัวอย่างหน้าแรก) · swing = มุมแกว่งของสาย (+ = หัวไปทางขวา) · tw = มุมบิดรอบสาย
 *  hold = วาดของที่คีบอยู่ระหว่างขาหลังกับขาหน้า */
export function drawClawRig(g, cx, cy, o, swing = 0, hold = null, tw = 0) {
  const L = cy - M.rail, ct = Math.cos(tw), st = Math.sin(tw);
  // รถเลื่อนบนราง
  g.save(); g.translate(cx, M.rail);
  let gr = g.createLinearGradient(0, -24, 0, 22); gr.addColorStop(0, '#FFE3EF'); gr.addColorStop(1, '#F29CC2');
  g.fillStyle = gr; g.beginPath(); g.roundRect(-50, -24, 100, 44, 16); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.roundRect(-40, -18, 60, 8, 4); g.fill();
  g.rotate(-swing);
  // ก้าน (แถบแสงเลื่อนตามการบิด)
  gr = g.createLinearGradient(-10, 0, 10, 0); gr.addColorStop(0, '#F6D6E6'); gr.addColorStop(clamp(0.45 + st * 0.3, 0.1, 0.9), '#FFFFFF'); gr.addColorStop(1, '#E7A9C8');
  g.fillStyle = gr; g.fillRect(-10, 14, 20, Math.max(0, L - 40));
  g.fillStyle = '#F7B5D2'; g.beginPath(); g.roundRect(-16, L - 46, 32, 18, 8); g.fill();
  g.translate(0, L);
  // ขาสองข้างอยู่คนละฝั่งของสาย: บิด tw → ขาขวาหันมาหน้า (sin > 0) ขาซ้ายไปหลัง · ระยะกางบนจอหดตาม cos
  const prong = (sg) => {
    const pp = (P) => { const [px, py] = prongPt(0, 0, 1, o, P); return [sg * px * ct, py]; };
    const p0 = pp([0, 0]), pe = pp(ELB), pt = pp(TIP), pc = pp([ELB[0] + 18, 8]), pd = pp([ELB[0] - 2, 108]);
    const back = clamp(-sg * st * 1.6, 0, 1), path = new Path2D(); path.moveTo(...p0); path.quadraticCurveTo(...pc, ...pe); path.quadraticCurveTo(...pd, ...pt);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = back ? mixHex('#E796BC', '#C9729E', back) : '#E796BC'; g.lineWidth = 26; g.stroke(path);
    g.strokeStyle = back ? mixHex('#FBC8DD', '#E9A6C6', back) : '#FBC8DD'; g.lineWidth = 20; g.stroke(path);
    g.save(); g.translate(-sg * 2.5 * ct, -3); g.globalAlpha = 1 - back * 0.5; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 6; g.stroke(path); g.restore();
    const tg = g.createRadialGradient(pt[0] - 4, pt[1] - 5, 2, pt[0], pt[1], 16); tg.addColorStop(0, '#FFFFFF'); tg.addColorStop(0.4, back ? '#F6BDD4' : '#FFD2E4'); tg.addColorStop(1, '#E98DB8');
    g.fillStyle = tg; g.beginPath(); g.arc(pt[0], pt[1], 15, 0, TAU); g.fill();
  };
  const [rear, near] = st > 0.02 ? [-1, 1] : st < -0.02 ? [1, -1] : [-1, 1];
  prong(rear);
  if (hold) hold();
  prong(near);
  // หัว (จานกลมลายอุ้งเท้า · ลายเลื่อน/หดตามการบิด)
  gr = g.createRadialGradient(-10, -12, 4, 0, 0, 40); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.35, '#FFD9E8'); gr.addColorStop(1, '#EE9CC2');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fill();
  g.save(); g.translate(14 * st, 2); g.scale(Math.max(0.35, ct), 1);
  g.fillStyle = '#FF9CC6'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill();
  pawIcon(g, 0, 1, 1.3, '#FFFFFF');
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-14, -18, 10, 5, -0.5, 0, TAU); g.fill();
  g.restore();
}
function mixHex(a, b, k) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
}
function pawIcon(g, x, y, s, col, a = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; g.fillStyle = col;
  g.beginPath(); g.ellipse(0, 5, 9, 7.4, 0, 0, TAU); g.fill();
  for (const [dx, dy, r] of [[-10.5, -3, -0.5], [-4, -9.5, -0.15], [4, -9.5, 0.15], [10.5, -3, 0.5]]) { g.beginPath(); g.ellipse(dx, dy, 3.4, 4.6, r, 0, TAU); g.fill(); }
  g.restore();
}
/** วาดของชิ้นหนึ่งจากภาพรวม (กลางที่ x, y · รัศมี r) */
function drawItem(g, atlas, type, x, y, r, rot = 0) {
  const [sx, sy, sw, sh] = ATLAS[type], k = r / ART_R(type);
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(k, k);
  g.drawImage(atlas, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
  g.restore();
}

/** ภาพตัวอย่างบนตู้คีบหน้าแรก (ครอปตู้แนวตั้ง + ของกองนิ่ง ๆ + ที่คีบ) */
export function drawClawPreview(g, w, h) {
  const room = img('claw-room'), atlas = img('claw-items'), front = img('claw-front'); if (!room) return;
  const k = room.naturalWidth / ROOM.w, fw = 470, fh = fw * (h / w), fx = 560, fy = M.win.y + M.win.h - fh, sc = w / fw;
  g.drawImage(room, (fx + ROOM.fx) * k, (fy + ROOM.fy) * k, fw * k, fh * k, 0, 0, w, h);
  g.save(); g.scale(sc, sc); g.translate(-fx, -fy);
  // กองนิ่ง ๆ สองชั้น [ชนิด, x, ชั้น]
  if (atlas) for (const [t, x, row] of [['fPink', 598, 0], ['cushion', 668, 0], ['yarn', 754, 0], ['fLemon', 830, 0], ['bell', 900, 0], ['fMint', 986, 0], ['star', 628, 1], ['mouse', 716, 1], ['fish', 804, 1], ['candy', 884, 1], ['milk', 958, 1]]) { const r = ITEM_R(t); drawItem(g, atlas, t, x, M.floor - r * 0.85 - row * 70, r); }
  drawClawRig(g, 800, M.rest, 1, 0.04, null, 0.25);
  if (front) g.drawImage(front, ...FRONT_AT);
  g.restore();
}

/**
 * cats: [{ id, name, look }] · hud = กล่อง HUD ของหน้าเกม (ตัวเกมสร้างแผงรายการเควสเอง)
 * on: { score(score), end(result) }
 */
export function createClaw({ cv, sfx = () => {}, on = {}, hud = null }) {
  const g = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, u = 1, ox = 0, oy = 0;
  let cats = [], quests = [], items = [], fx = [], respawn = [];
  let running = false, over = false, timeUp = false, left = 20, total = 20, t = 0, lastSec = 99, flashT = -9;
  let claw = null, dirKeys = { l: false, r: false }, joyDir = 0, joyId = null, grabT = -9;
  let panel = null, nid = 0;
  let glowSpr = null;
  // คอม (เมาส์ + มีปุ่มกด): ป้ายปุ่ม Space บนปุ่ม GRAB ให้รู้ว่ากดจากคีย์บอร์ดได้ (ผู้ใช้ 18 ธ.ค. รอบ 7) · มือถือไม่แสดง
  const keyHint = typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches;

  function resize(w, h, d) {
    W = w; H = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    u = Math.min(h / FIELD.h, w / FIELD.w); ox = (w - FIELD.w * u) / 2; oy = h - FIELD.h * u;
    if (!glowSpr) {
      glowSpr = document.createElement('canvas'); glowSpr.width = glowSpr.height = 96;
      const q = glowSpr.getContext('2d'), gr = q.createRadialGradient(48, 48, 0, 48, 48, 48);
      gr.addColorStop(0, 'rgba(255,250,214,1)'); gr.addColorStop(0.3, 'rgba(255,236,170,.75)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); q.fillStyle = gr; q.fillRect(0, 0, 96, 96);
    }
  }
  const roomBox = () => ({ x: ox - ROOM.fx * u, y: oy - ROOM.fy * u, w: ROOM.w * u, h: ROOM.h * u });
  const toField = (x, y) => [(x - ox) / u, (y - oy) / u];

  // ═══════════════ ตั้งตู้ใหม่ ═══════════════
  function mkItem(type, x, y) { const r = type.startsWith('f') ? FILL_R * rnd(0.82, 1.02) : ITEM_R(type); return { id: nid++, type, r, m: r * r, x, y, vx: 0, vy: 0, rot: type.startsWith('f') ? rnd(0, TAU) : rnd(-0.25, 0.25), vr: 0, zone: 'pile', held: false, gone: false, spin: type.startsWith('f') || type === 'yarn' || type === 'candy' }; }
  function reset(list) {
    claw = null; cats = list.slice(0, 5); const n = Math.max(1, cats.length);
    const want = shuffle(QUEST_TYPES.slice()).slice(0, n);
    quests = cats.map((c, i) => ({ cat: c, type: want[i], done: false, at: 0 }));
    const others = shuffle(QUEST_TYPES.filter((q) => !want.includes(q)));
    const mid = shuffle([...others, ...want]), top = shuffle([...want, ...shuffle(others.slice()).slice(0, 2)]);
    const nFill = Math.max(7, 22 - mid.length - top.length), fill = Array.from({ length: nFill }, (_, i) => FILLERS[i % FILLERS.length]);
    items = []; nid = 0;
    // วางเป็นชั้นจากล่างขึ้นบน (ลูกบอลล่างสุด ของที่น้องขออยู่ชั้นบน) แล้วปล่อยให้ตกจนนิ่ง
    const order = [...shuffle(fill), ...mid, ...top], [a, b] = M.pile;
    let x = a + 50, y = M.floor - 46, rowH = 0;
    for (const type of order) {
      const it = mkItem(type, 0, 0);
      if (x + it.r > b - 6) { x = a + rnd(40, 70); y -= rowH * 0.95 + 6; rowH = 0; }
      it.x = x + it.r * rnd(0.9, 1.1); it.y = y - it.r * 0.5 + rnd(-6, 6); x = it.x + it.r + rnd(4, 14); rowH = Math.max(rowH, it.r * 2);
      items.push(it);
    }
    for (let i = 0; i < 150; i++) physics(1 / 60);
    for (const it of items) { it.vx = it.vy = it.vr = 0; }
    claw = { x: M.home, y: M.rest, o: 1, v: 0, ph: 'aim', t: 0, hold: null, grip: null, slipY: null, hx: 0, hy: 0, th: 0, om: 0, tw: 0, twA: TW_MIN, twP: rnd(0, TAU), target: null, o0: 1, oEnd: 0, msg: null };
    fx = []; respawn = []; running = over = timeUp = false; t = 0; lastSec = 99; flashT = -9; grabT = -9;
    total = left = CLAW_TIME[n - 1]; joyDir = 0; joyId = null; dirKeys = { l: false, r: false };
    buildPanel();
  }

  // ═══════════════ แผงรายการเควส (DOM) ═══════════════
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.8 10 18 19.5 6.8" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const PAWS = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor"><ellipse cx="20" cy="25" rx="9" ry="7.4"/><ellipse cx="9.5" cy="17" rx="3.4" ry="4.6" transform="rotate(-28 9.5 17)"/><ellipse cx="16" cy="10.5" rx="3.4" ry="4.6" transform="rotate(-8 16 10.5)"/><ellipse cx="24" cy="10.5" rx="3.4" ry="4.6" transform="rotate(8 24 10.5)"/><ellipse cx="30.5" cy="17" rx="3.4" ry="4.6" transform="rotate(28 30.5 17)"/></g></svg>';
  function face(canvas, look, happy) {
    const d = Math.min(2, window.devicePixelRatio || 1), w = 100, h = 88;
    canvas.width = Math.round(w * d * 1.6); canvas.height = Math.round(h * d * 1.6);
    const q = canvas.getContext('2d'), k = d * 1.6, s = 0.27;
    q.setTransform(k, 0, 0, k, 0, 0); q.clearRect(0, 0, w, h);
    drawChibi(q, w / 2, h - 4 + 80 * s, s, { view: 'sit', look, t: 40, act: 'idle', fx: happy ? { open: 0, mouth: 0.85 } : { mouth: 0.15 } });
  }
  function icon(canvas, type) {
    const atlas = img('claw-items'), d = Math.min(2, window.devicePixelRatio || 1); canvas.width = canvas.height = Math.round(80 * d * 1.6);
    if (!atlas) return;
    const q = canvas.getContext('2d'), [sx, sy, sw, sh] = ATLAS[type], pad = type === 'yarn' ? 0.1 : 0.15;
    q.drawImage(atlas, sx + sw * pad, sy + sh * pad, sw * (1 - pad * 2), sh * (1 - pad * 2), 0, 0, canvas.width, canvas.height);
  }
  function buildPanel() {
    if (!hud) return;
    panel?.remove();
    panel = document.createElement('div'); panel.className = 'pl-quest';
    panel.innerHTML = `<i class="qcharm">${PAWS}</i><h4><i>${PAWS}</i>รายการเควส<i>${PAWS}</i></h4><ul>${quests.map((q, i) => `<li data-i="${i}" aria-label="${esc(nong(q.cat.name))}อยากได้${esc(ITEMS[q.type].name)}"><canvas class="qf"></canvas><canvas class="qi"></canvas><b>0/1</b><i class="qok">${TICK}</i><span class="qh" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></span></li>`).join('')}</ul><div class="qp"><span>ความคืบหน้า</span><b>0/${quests.length}</b></div><div class="qbar"><s></s></div>`;
    hud.append(panel);
    panel.querySelectorAll('li').forEach((li, i) => { face(li.querySelector('.qf'), quests[i].cat.look, false); icon(li.querySelector('.qi'), quests[i].type); });
  }
  function paintPanel(i) {
    if (!panel) return;
    const done = quests.filter((q) => q.done).length;
    panel.querySelector('.qp b').textContent = `${done}/${quests.length}`;
    panel.querySelector('.qbar s').style.transform = `scaleX(${done / quests.length})`;
    if (i == null) return;
    const li = panel.querySelector(`li[data-i="${i}"]`); li.classList.add('done'); li.querySelector('b').textContent = '1/1';
    face(li.querySelector('.qf'), quests[i].cat.look, true);
  }

  // ═══════════════ ตำแหน่งหัวที่คีบ (ห้อยสายจากรถเลื่อน แกว่ง th · บิด tw) ═══════════════
  const headPos = () => { const L = claw.y - M.rail; return [claw.x + L * Math.sin(claw.th), M.rail + L * Math.cos(claw.th)]; };
  /** จุดในกรอบหัวที่คีบ (เอียงตามสาย) → พิกัดจริง · ตรงกับ g.rotate(-th) ใน drawClawRig */
  const rigW = (lx, ly) => { const [hx, hy] = headPos(), co = Math.cos(claw.th), si = Math.sin(claw.th); return [hx + lx * co + ly * si, hy - lx * si + ly * co]; };
  const prongW = (sg, o, P) => { const [px, py] = prongPt(0, 0, 1, o, P); return rigW(sg * px * Math.cos(claw.tw), py); };

  // ═══════════════ ฟิสิกส์ของในตู้ ═══════════════
  function clawColliders() {
    if (!claw) return [];
    const o = claw.o, list = [[...headPos(), HUB_R]];
    for (const sg of [-1, 1]) { list.push([...prongW(sg, o, TIP), TIP_R]); list.push([...prongW(sg, o, ELB), ELB_R]); }
    return list;
  }
  function physics(dt) {
    const h = dt / SUB, live = items.filter((it) => !it.gone && !it.held), cols = clawColliders(), cvx = claw ? claw.v : 0, cvy = claw?.ph === 'down' ? DOWN : claw?.ph === 'up' ? -UP : 0;
    const tgt = claw?.ph === 'close' ? claw.target : null, rising = claw?.ph === 'up' || claw?.ph === 'carry';
    for (let s = 0; s < SUB; s++) {
      for (const it of live) { if (it.pin) continue; it.vy += GRAV * h; it.vx *= 1 - 1.2 * h; it.x += it.vx * h; it.y += it.vy * h; if (it.spin) it.rot += it.vr * h; }
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < live.length; i++) {
          const A = live[i];
          for (let j = i + 1; j < live.length; j++) {
            const B = live[j], dx = B.x - A.x, dy = B.y - A.y, min = A.r + B.r, d2 = dx * dx + dy * dy;
            if (d2 >= min * min || A.zone !== B.zone) continue;
            const ma = A.pin ? 1e9 : A.m, mb = B.pin ? 1e9 : B.m, d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d, pen = min - d, wa = mb / (ma + mb), wb = 1 - wa;
            A.x -= nx * pen * wa; A.y -= ny * pen * wa; B.x += nx * pen * wb; B.y += ny * pen * wb;
            const vn = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (vn < 0) {
              const ia = 1 / ma, ib = 1 / mb, jn = -(1 + REST) * vn / (ia + ib);
              A.vx -= jn * ia * nx; A.vy -= jn * ia * ny; B.vx += jn * ib * nx; B.vy += jn * ib * ny;
              const tx = -ny, ty = nx, vt = (B.vx - A.vx) * tx + (B.vy - A.vy) * ty, jt = vt * 0.18 / (ia + ib);
              A.vx += jt * ia * tx; A.vy += jt * ia * ty; B.vx -= jt * ib * tx; B.vy -= jt * ib * ty;
            }
          }
        }
        // ที่คีบดันของ (ไม่มีมวล)
        for (const it of live) {
          if (it === tgt) continue;
          for (const [cx, cy, cr] of cols) {
            const dx = it.x - cx, dy = it.y - cy, min = it.r + cr, d2 = dx * dx + dy * dy;
            if (d2 >= min * min) continue;
            const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d;
            // ตอนยกขึ้น ขาลอดผ่านชิ้นที่ค้างอยู่บนขา (ไม่ช้อนชิ้นข้าง ๆ ขึ้นไปด้วย ไม่งั้นของกระเด็นลอยกลางตู้)
            if (rising && ny < -0.15) continue;
            it.x += nx * (min - d); it.y += ny * (min - d);
            const vn = (it.vx - cvx) * nx + (it.vy - cvy) * ny;
            if (vn < 0) { it.vx -= vn * nx; it.vy -= vn * ny; const sp = Math.hypot(it.vx, it.vy); if (sp > 320) { it.vx *= 320 / sp; it.vy *= 320 / sp; } }
          }
        }
        // ผนัง/พื้น
        for (const it of live) {
          if (it.pin) continue;
          if (it.zone === 'chute') {
            const a = M.chute.x0 + it.r + 4, b = M.chute.x1 - it.r - 2;
            if (it.x < a) { it.x = a; it.vx = Math.abs(it.vx) * 0.3; } if (it.x > b) { it.x = b; it.vx = -Math.abs(it.vx) * 0.3; }
            continue;
          }
          const a = M.pile[0] + it.r, b = M.pile[1] - it.r, fl = M.floor - it.r * 0.82;
          if (it.x < a) { it.x = a; if (it.vx < 0) it.vx = -it.vx * 0.3; }
          if (it.x > b) { it.x = b; if (it.vx > 0) it.vx = -it.vx * 0.3; }
          if (it.y > fl) { it.y = fl; if (it.vy > 0) it.vy = -it.vy * REST; it.vx *= 1 - 6 * h; if (it.spin) it.vr = it.vx / it.r; }
        }
      }
    }
    for (const it of live) { if (Math.abs(it.vx) + Math.abs(it.vy) < 7) { it.vx = 0; it.vy = 0; } if (it.spin) it.vr *= 0.97; }
  }

  // ═══════════════ ที่คีบ ═══════════════
  const tipsY = (o = claw.o) => prongW(1, o, TIP)[1];
  /** ผิวบนสุดของกองใต้จุด x (เงาเล็ง) */
  function surfaceAt(x) {
    let top = M.floor;
    for (const it of items) { if (it.gone || it.held || it.zone !== 'pile') continue; const dx = x - it.x; if (Math.abs(dx) < it.r) top = Math.min(top, it.y - Math.sqrt(it.r * it.r - dx * dx)); }
    return top;
  }
  /** ลงจนหัวที่คีบแตะของ (ปลายขาที่อ้าอยู่แค่เบียดชิ้นข้าง ๆ ออก ไม่ได้ทำให้หยุด) หรือปลายขาถึงพื้นตู้ */
  function touching() {
    const [x, y] = headPos();
    for (const it of items) {
      if (it.gone || it.held || it.zone !== 'pile') continue;
      const dx = it.x - x, dy = it.y - y, m = it.r + HUB_R - 4;
      if (dx * dx + dy * dy < m * m) return true;
    }
    return tipsY() > M.floor - 10;
  }
  function grab() {
    if (!running || claw.ph !== 'aim') return;
    // ที่คีบยังอยู่เหนือช่องรับของ → ต้องเลื่อนไปเหนือกองก่อน
    if (claw.x < M.pile[0] + 16) { if (t - (claw.hintT ?? -9) > 1.2) { claw.hintT = t; say('เลื่อนไปเหนือของก่อนนะ', '#9C7AC8', M.pile[0] + 170, claw.y + 120); sfx('boop'); } return; }
    claw.ph = 'down'; claw.t = 0; claw.v = 0; grabT = t; sfx('pop');
  }
  /** หุบที่คีบ: เลือกชิ้นที่อยู่ระหว่างขาบนสุด แล้วตัดสินว่าคีบแน่น / หลวม / พลาด */
  function decide() {
    const [cx, cy] = headPos(), ty = tipsY(1);
    let best = null;
    for (const it of items) {
      if (it.gone || it.held || it.zone !== 'pile') continue;
      if (Math.abs(it.x - cx) < it.r * 0.95 && it.y > cy + 16 && it.y - it.r < ty + 8 && (!best || it.y < best.y)) best = it;
    }
    claw.target = best; claw.grip = 'miss'; claw.slipY = null; claw.o0 = claw.o; claw.oEnd = 0;
    if (!best) return;
    // ขาหันเฉียง (บิดรอบสาย) = จับไม่เต็มมือ เหมือนเล็งเบี้ยวเพิ่ม
    const off = Math.abs(best.x - cx) / best.r + TW_PEN * Math.abs(Math.sin(claw.tw)), depth = (ty - best.y) / best.r;
    const covered = items.some((q) => q !== best && !q.gone && !q.held && q.zone === 'pile' && q.y < best.y - best.r * 0.3 && Math.hypot(q.x - best.x, q.y - best.y) < q.r + best.r + 3 && Math.abs(q.x - best.x) < best.r * 0.95);
    // 18 ธ.ค. รอบ 7 (ผู้ใช้: "หลวมง่ายไปนิด คีบง่ายกว่านี้หน่อย") → ช่วงคีบแน่นกว้างขึ้น 0.45 → 0.6 · หลวมแล้วหลุดน้อยลง
    if (off < 0.6 && depth > -0.25 && !covered) claw.grip = 'tight';
    else if (off < 0.9 && depth > -0.6) {
      claw.grip = 'loose';
      const slip = clamp(0.08 + clamp((off - 0.6) / 0.3, 0, 1) * 0.4 + clamp((-depth - 0.25) / 0.35, 0, 1) * 0.25 + (covered ? 0.3 : 0), 0.08, 0.75);
      if (Math.random() < slip) claw.slipY = lerp(claw.y, M.rest, rnd(0.2, 0.85));
    } else { claw.target = null; return; }
    // หุบถึงแค่ปลายขาแตะของ (ไม่ทะลุ)
    let lo = 0, hi = 1;
    for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2, [px] = prongPt(0, 0, 1, mid, TIP); if (px < best.r * 0.62) lo = mid; else hi = mid; }
    claw.oEnd = hi;
    claw.hx = (best.x - cx) * (claw.grip === 'tight' ? 0.2 : 0.55); claw.hy = Math.min(prongPt(0, 0, 1, hi, TIP)[1] - best.r * 0.36, best.y - cy);
    best.pin = true; best.vx = best.vy = 0;
  }
  function say(txt, col, x = headPos()[0], y = claw.y - 104) { fx.push({ k: 'txt', txt, col, x, y, t: 0, life: 1.1 }); }
  function stars(x, y, n = 8, col = '#FFE58A') { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(160, 380); fx.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 700, t: 0, life: rnd(0.5, 0.8), s: rnd(9, 17), c: i % 3 ? col : '#FFFFFF', r: rnd(0, TAU) }); } }
  function release(it, vx = 0) {
    it.held = false; it.vx = vx; it.vy = 40; it.zone = it.x < M.pile[0] - 4 ? 'chute' : 'pile';
    if (it.zone === 'pile') { it.x = clamp(it.x, M.pile[0] + it.r, M.pile[1] - it.r); }
  }
  function stepClaw(dt) {
    const c = claw, prevX = c.x; c.t += dt;
    if (c.ph === 'aim') {
      const dir = (dirKeys.r ? 1 : 0) - (dirKeys.l ? 1 : 0) || joyDir, want = running ? dir * SPEED : 0;
      c.v += clamp(want - c.v, -ACC * dt, ACC * dt);
      c.x += c.v * dt;
      if (c.x < M.minX) { c.x = M.minX; c.v = 0; } if (c.x > M.maxX) { c.x = M.maxX; c.v = 0; }
      if (timeUp && !items.some((it) => it.zone === 'chute' && !it.gone)) finish();
    } else if (c.ph === 'down') {
      c.v = 0; c.y += DOWN * dt;
      if (touching() || c.t > 2) { c.ph = 'close'; c.t = 0; decide(); sfx('tick'); }
    } else if (c.ph === 'close') {
      const k = clamp(c.t / CLOSE_T, 0, 1), oe = c.target ? c.oEnd : 0;
      c.o = lerp(1, oe, k * k * (3 - 2 * k));
      if (c.target) { const it = c.target, [gx, gy] = rigW(c.hx, c.hy); it.x = lerp(it.x, gx, 0.18); it.y = lerp(it.y, gy, 0.12); it.vx = it.vy = 0; }
      if (k >= 1) {
        c.ph = 'up'; c.t = 0;
        if (c.target) {
          const it = c.target; it.held = true; it.pin = false; c.hold = it; c.target = null;
          stars(it.x, it.y - it.r * 0.4, c.grip === 'tight' ? 9 : 5);
          if (c.grip === 'tight') say('คีบแน่น!', '#2FA98A'); else say('หลวม ๆ…', '#E9A12E');
          sfx(c.grip === 'tight' ? 'kibbleTick' : 'tick');
        } else { say('พลาด!', '#9C7AC8'); sfx('boop'); }
      }
    } else if (c.ph === 'up') {
      c.y = Math.max(M.rest, c.y - UP * dt);
      if (c.hold && c.slipY != null && c.y <= c.slipY) { const it = c.hold; c.hold = null; release(it, rnd(-60, 60)); say('หลุดแล้ว!', '#E25C98', it.x, it.y - it.r - 20); sfx('plop'); c.slipY = null; c.o = Math.min(1, c.o + 0.25); }
      if (c.y <= M.rest) { c.ph = 'carry'; c.t = 0; }
    } else if (c.ph === 'carry') {
      const d = M.home - c.x, step = Math.sign(d) * Math.min(Math.abs(d), CARRY * dt * clamp(c.t * 3, 0.2, 1) * clamp(Math.abs(d) / 150 + 0.15, 0, 1));
      c.x += step; c.v = step / dt;
      if (Math.abs(M.home - c.x) < 0.5) { c.x = M.home; c.v = 0; c.ph = 'drop'; c.t = 0; }
    } else if (c.ph === 'drop') {
      c.o = lerp(c.oEnd || 0, 1, clamp(c.t / OPEN_T, 0, 1));
      if (c.hold && c.o > 0.45) { const it = c.hold; c.hold = null; release(it, 0); }
      if (c.t > OPEN_T + 0.12) { c.ph = 'aim'; c.t = 0; c.o = 1; c.grip = null; }
    }
    // ลูกตุ้ม: สายยาว L (ยาวขึ้นตอนลง) แรงเร่งรถเลื่อนผลักหัวไปฝั่งตรงข้าม · สายยืด/หด = แกว่งแคบ/กว้างขึ้นตามจริง
    const vx = (c.x - prevX) / Math.max(dt, 1e-3), acc = clamp((vx - (c.lastV ?? 0)) / Math.max(dt, 1e-3), -6000, 6000); c.lastV = vx;
    const L = Math.max(60, c.y - M.rail), Ld = (L - (c.lastL ?? L)) / Math.max(dt, 1e-3); c.lastL = L;
    const damp = c.ph === 'close' ? 9 : c.ph === 'down' ? 0.6 : 1.1;
    c.om += (-(GRAV / L) * Math.sin(c.th) - ((acc * SWAY) / L) * Math.cos(c.th) - 2 * (Ld / L) * c.om - damp * c.om) * dt;
    c.th += c.om * dt; if (Math.abs(c.th) > SW_MAX) { c.th = Math.sign(c.th) * SW_MAX; c.om *= -0.3; }
    // บิดรอบสาย: ขยับ/เบรกแรง ๆ = บิดกว้างขึ้น ค่อย ๆ คลายลงเอง
    c.twA = clamp(c.twA + (Math.abs(acc) / ACC) * 0.5 * dt - (c.twA - TW_MIN) * 0.2 * dt, TW_MIN, TW_MAX);
    c.twP += dt * (c.ph === 'close' ? 0.4 : 1.7); c.tw = c.twA * Math.sin(c.twP);
    // ของที่คีบอยู่ตามหัวที่คีบ
    if (c.hold) { const it = c.hold; c.hxEff = c.hx * (c.grip === 'tight' ? 0.85 : 1); [it.x, it.y] = rigW(c.hxEff, c.hy); it.vx = it.vy = 0; }
  }
  function deliver(it) {
    it.gone = true;
    const qi = quests.findIndex((q) => !q.done && q.type === it.type), x = (M.chute.x0 + M.chute.x1) / 2, y = M.chute.top + 60;
    if (qi >= 0) {
      const q = quests[qi]; q.done = true; q.at = t; flashT = t;
      stars(x, y, 14); for (let i = 0; i < 6; i++) fx.push({ k: 'heart', x: x + rnd(-60, 60), y: y + rnd(-10, 30), vx: rnd(-50, 50), vy: rnd(-260, -160), g: 80, t: -i * 0.07, life: 1.4, s: rnd(14, 22), c: ['#FF7FAE', '#FFA6C9', '#FF5C96'][i % 3], r: rnd(-0.4, 0.4) });
      say(`${nong(q.cat.name)}ได้แล้ว!`, '#E25C98', x + 70, y - 40);
      sfx('fillDone'); sfx('kitHappy'); setTimeout(() => sfx('kitMeow', 1.2), 220);
      paintPanel(qi); on.score?.(score());
      if (quests.every((q2) => q2.done)) setTimeout(() => { if (running) finish(); }, 700);
    } else {
      sfx('boop'); say(it.type.startsWith('f') ? 'ลูกบอลไม่มีใครขอ' : `ไม่มีใครขอ${ITEMS[it.type].name}`, '#9C7AC8', x + 80, y - 40);
      respawn.push({ type: it.type, at: t + 1.2 });
    }
  }
  function stepRespawn() {
    for (let i = respawn.length - 1; i >= 0; i--) {
      if (respawn[i].at > t) continue;
      const it = mkItem(respawn[i].type, 0, M.win.y + 150); let x = 0;
      for (let k = 0; k < 8; k++) { x = rnd(M.pile[0] + it.r + 10, M.pile[1] - it.r - 10); if (Math.abs(x - claw.x) > 140) break; }
      it.x = x; it.vy = 60; items.push(it); respawn.splice(i, 1); sfx('pop');
      fx.push({ k: 'ring', x, y: it.y, t: 0, life: 0.4, c: '#FFFFFF' });
    }
  }
  const score = () => { const done = quests.filter((q) => q.done).length; return done * 1000 + (done === quests.length && quests.length ? Math.ceil(left) * 50 : 0); };

  function step(dt) {
    t += dt;
    for (const f of fx) { f.t += dt; if (f.t < 0) continue; f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; if (f.g) f.vy += f.g * dt; }
    fx = fx.filter((f) => f.t < f.life);
    if (!claw) return;
    if (running && !quests.every((q) => q.done)) {
      left = Math.max(0, left - dt);
      const s = Math.ceil(left); if (s !== lastSec) { lastSec = s; if (s <= 5 && s > 0) sfx('tick'); }
      if (left <= 0 && !timeUp) { timeUp = true; }
    }
    if (running || claw.ph !== 'aim') stepClaw(dt);
    physics(Math.min(dt, 1 / 30));
    for (const it of items) if (!it.gone && it.zone === 'chute' && it.y - it.r > M.chute.bot - 6) { if (running || !over) deliver(it); else it.gone = true; }
    items = items.filter((it) => !it.gone);
    if (running) stepRespawn();
  }
  function finish() {
    if (over) return;
    over = true; running = false;
    const done = quests.filter((q) => q.done).length, all = done === quests.length, per = {};
    for (const q of quests) per[q.cat.id] = q.done ? 1 : 0;
    on.end?.({
      score: score(), per, reward: done, bestKey: 'claw', wait: all ? 1700 : 1500,
      endText: all ? 'ครบทุกตัวแล้ว!' : 'หมดเวลา!', endSfx: all ? null : 'bell',
      title: all ? 'น้อง ๆ ได้ของครบเลย!' : done ? 'เก่งมาก!' : 'ไว้ลองใหม่นะ!',
      lines: [['ทำเควสสำเร็จ', `${done}/${quests.length}`], all ? ['เหลือเวลา', `${Math.ceil(left)} วินาที`] : done ? 'ตัวที่ยังไม่ได้ของได้กำลังใจนิดหน่อย' : 'น้อง ๆ ได้กำลังใจนิดหน่อยนะ'],
    });
  }

  // ═══════════════ วาด ═══════════════
  function drawBulbs() {
    const flash = clamp(1 - (t - flashT) / 1.2, 0, 1);
    BULBS.forEach(([x, y], i) => {
      const a = running || over ? clamp(0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 5 - (i >> 1) * 1.1)) + flash, 0, 1) : 0.35;
      g.globalAlpha = a * 0.85; g.drawImage(glowSpr, x - 48, y - 48);
    });
    g.globalAlpha = 1;
  }
  function drawAim(atlas) {
    void atlas;
    const c = claw; if (c.ph !== 'aim' && c.ph !== 'down') return;
    const [hx] = headPos(), sy = surfaceAt(hx), ty = tipsY(), a = 0.55 + 0.25 * Math.sin(t * 6);
    g.save(); g.globalAlpha = a; g.strokeStyle = '#FF8FC0'; g.lineWidth = 4; g.setLineDash([4, 14]); g.lineCap = 'round';
    if (sy - ty > 24) { g.beginPath(); g.moveTo(hx, ty + 18); g.lineTo(hx, sy - 10); g.stroke(); }
    g.setLineDash([]); g.globalAlpha = a * 0.85;
    const gr = g.createRadialGradient(hx, sy, 2, hx, sy, 40); gr.addColorStop(0, 'rgba(255,120,180,.7)'); gr.addColorStop(1, 'rgba(255,120,180,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(hx, sy, 40, 14, 0, 0, TAU); g.fill();
    g.restore();
  }
  function drawControls(atlas) {
    const { joy, arrows, grab: gb } = M, dir = (dirKeys.r ? 1 : 0) - (dirKeys.l ? 1 : 0) || joyDir;
    arrows.forEach(([x, y], i) => { if ((i ? 1 : -1) === dir && claw.ph === 'aim') { g.globalAlpha = 0.85; g.drawImage(glowSpr, x - 60, y - 60, 120, 120); g.globalAlpha = 1; } });
    // ก้านคันโยก (เอียงตามทิศ)
    const [kx, ky, kw, kh] = ATLAS.knob;
    g.save(); g.translate(joy.x, joy.y + 28); g.rotate((claw.ph === 'aim' ? dir : 0) * 0.32); g.scale(0.85, 0.85); g.drawImage(atlas, kx, ky, kw, kh, -kw / 2, -237, kw, kh); g.restore();
    const down = t - grabT < 0.2 || (claw.ph !== 'aim' && claw.ph !== 'drop'), [bx, by, bw, bh] = ATLAS[down ? 'grab1' : 'grab0'];
    const pulse = claw.ph === 'aim' && running ? 1 + Math.sin(t * 4) * 0.015 : 1;
    g.save(); g.translate(gb.x, gb.y - 6); g.scale(pulse * 0.92, pulse * 0.92); g.drawImage(atlas, bx, by, bw, bh, -bw / 2, -bh / 2 - 22, bw, bh); g.restore();
    if (keyHint) keycap(gb.x, gb.y + (down ? 50 : 36), 'Space');
  }
  /** ประกายวิบวับรอบของที่น้องยังขออยู่ (ช่วยหาของ + ให้ของเด่นกว่าตู้) */
  function drawTwinkles() {
    const want = new Set(quests.filter((q) => !q.done).map((q) => q.type));
    g.save(); g.fillStyle = '#FFFFFF';
    for (const it of items) {
      if (it.held || it.zone !== 'pile' || !want.has(it.type)) continue;
      for (let k = 0; k < 2; k++) {
        const ph = t * 1.1 + it.id * 1.7 + k * Math.PI, a = 0.5 + 0.5 * Math.sin(t * 3.2 + it.id + k * 2.1), s = 4 + 7 * a;
        const x = it.x + Math.cos(ph) * it.r * 1.0, y = it.y + Math.sin(ph) * it.r * 0.85 - 4;
        g.globalAlpha = 0.35 + a * 0.6; g.beginPath();
        for (let i = 0; i < 8; i++) { const an = (i * Math.PI) / 4 - Math.PI / 2, q = i % 2 ? s * 0.24 : s; g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q); }
        g.fill();
      }
    }
    g.restore();
  }
  /** ป้ายปุ่มคีย์บอร์ดเล็ก ๆ (แผ่นขาวมนขอบชมพู เงานุ่ม) */
  function keycap(x, y, txt) {
    g.save(); g.font = '700 22px Mali, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(txt).width + 30, h = 34;
    g.shadowColor = 'rgba(160,40,100,.3)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
    g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 12); g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 2.5; g.strokeStyle = '#F7A9CB'; g.stroke();
    g.fillStyle = 'rgba(255,190,220,.45)'; g.fillRect(x - w / 2 + 8, y + h / 2 - 7, w - 16, 3);
    g.fillStyle = '#D6447F'; g.fillText(txt, x, y + 1);
    g.restore();
  }
  function drawFx() {
    for (const f of fx) {
      if (f.t < 0) continue;
      const k = f.t / f.life, fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      if (f.k === 'star') { g.save(); g.globalAlpha = 1 - k; g.translate(f.x, f.y); g.rotate(f.r + k * 4); g.fillStyle = f.c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? f.s * 0.32 : f.s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); }
      else if (f.k === 'heart') { g.save(); g.globalAlpha = fade; g.translate(f.x, f.y); g.rotate(f.r); const s = f.s; g.beginPath(); g.moveTo(0, s * 0.9); g.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.95, -s * 1.05, 0, -s * 0.42); g.bezierCurveTo(s * 0.95, -s * 1.05, s * 1.5, -s * 0.1, 0, s * 0.9); g.fillStyle = f.c; g.fill(); g.restore(); }
      else if (f.k === 'ring') { g.save(); g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = f.c; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(f.x, f.y, 20 + k * 60, 0, TAU); g.stroke(); g.restore(); }
      else if (f.k === 'txt') {
        const s = outBack(Math.min(1, k * 5));
        g.save(); g.globalAlpha = fade; g.translate(f.x, f.y - k * 30); g.scale(s, s);
        g.font = '700 38px Mali, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        g.lineWidth = 10; g.strokeStyle = '#FFFFFF'; g.strokeText(f.txt, 0, 0); g.fillStyle = f.col; g.fillText(f.txt, 0, 0);
        g.restore();
      }
    }
  }
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    const atlas = img('claw-items'); if (!claw || !atlas) return;
    g.setTransform(u * dpr, 0, 0, u * dpr, ox * dpr, oy * dpr); g.imageSmoothingQuality = 'high';
    drawBulbs();
    // ของในตู้ (กองก่อน ช่องรับของทีหลัง) · เงาเล็ง · ที่คีบ + ของที่คีบ
    g.save(); g.beginPath(); g.roundRect(M.win.x, M.win.y, M.win.w, M.win.h + 40, 26); g.clip();
    for (const it of items) if (!it.held && it.zone === 'pile') drawItem(g, atlas, it.type, it.x, it.y, it.r, it.rot);
    drawTwinkles();
    drawAim();
    const c = claw;
    drawClawRig(g, c.x, c.y, c.o, c.th, c.hold ? () => drawItem(g, atlas, c.hold.type, c.hxEff || 0, c.hy, c.hold.r, c.hold.rot) : null, c.tw);
    for (const it of items) if (!it.held && it.zone === 'chute') drawItem(g, atlas, it.type, it.x, it.y, it.r, it.rot);
    g.restore();
    const front = img('claw-front'); if (front) g.drawImage(front, ...FRONT_AT);
    drawControls(atlas);
    drawFx();
  }

  // ═══════════════ อินพุต ═══════════════
  const joyHit = (x, y) => x > M.joy.x - 190 && x < M.joy.x + 190 && y > M.panel + 10 && y < FIELD.h + 40;
  const setJoy = (x) => { const d = x - M.joy.x; joyDir = d < -22 ? -1 : d > 22 ? 1 : 0; };
  return {
    resize, reset, step, draw, roomBox,
    start() { running = true; over = false; t = 0; },
    pause() { dirKeys = { l: false, r: false }; joyDir = 0; joyId = null; },
    resume() {},
    stop() { running = false; dirKeys = { l: false, r: false }; joyDir = 0; joyId = null; },
    close() { this.stop(); panel?.remove(); panel = null; },
    pointer(type, id, sx, sy) {
      const [x, y] = toField(sx, sy);
      if (type === 'down') {
        if (Math.hypot(x - M.grab.x, y - M.grab.y + 20) < M.grab.r + 40) { grab(); return; }
        if (joyHit(x, y)) { joyId = id; setJoy(x); }
      } else if (id === joyId) {
        if (type === 'move') setJoy(x); else { joyId = null; joyDir = 0; }
      }
    },
    keys: ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'Space', 'Enter', 'NumpadEnter', 'ArrowDown', 'KeyS'],
    key(code, isDown, perf, rep) {
      if (code === 'ArrowLeft' || code === 'KeyA') { dirKeys.l = isDown; return true; }
      if (code === 'ArrowRight' || code === 'KeyD') { dirKeys.r = isDown; return true; }
      if (code === 'Space' || code === 'Enter' || code === 'NumpadEnter' || code === 'ArrowDown' || code === 'KeyS') { if (isDown && !rep) grab(); return true; }
      return false;
    },
    get running() { return running; }, get over() { return over; },
    get left() { return left; }, get score() { return score(); }, get combo() { return 0; }, get best() { return 0; },
    get u() { return u; },
    /** ทดสอบ */
    debug: () => ({ claw, items, quests, grab, get left() { return left; }, set left(v) { left = v; } }),
  };
}
