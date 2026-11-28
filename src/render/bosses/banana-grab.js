/**
 * ท่าคว้าของบอสกล้วยราคี — ของประกอบฉาก + ช่องภาพจากนักวาด (ผู้ใช้ 27 พ.ย. 2026 · ด่านบอสใน gameplay-lab)
 *
 * รายการภาพที่ส่งนักวาด (34 ภาพ) แบ่งเป็นช่อง — ตอนนี้โค้ดวาด/ประกอบแทนไปก่อน
 * วางไฟล์ SVG ใน src/render/bosses/banana/slots/ ตั้งชื่อขึ้นต้นด้วยรหัสช่อง = ใช้ไฟล์นั้นแทนเอง (ดู banana/slots/README.md)
 *   B1–B10  บอส (src/render/bosses/banana.js ดูแลเอง)
 *   C1–C8   น้องแมว — ท่าชั่วคราว = drawCat2 + ค่าท่า (GRAB_CAT_POSE) · มีไฟล์ = วาดไฟล์ (เท้าอยู่ขอบล่างกลาง)
 *   M1–M7   ลูกสมุนกล้วย — ท่าชั่วคราว = ท่าที่มีใน minions/banana.js (MINION_POSE)
 *   E1–E3   ของประกอบ/UI — เงามือ · เปลือกกล้วยบนพื้น · ไอคอนแตะรัว
 * ทุกอย่างคิดจากเวลา/ค่าที่ส่งมา → ลากเวลาย้อนได้ภาพเดิม · ไม่มีเส้นขอบเข้มรอบรูปทรง (กฎฉาก) ใช้แสงเงาแทน
 */
const FILES = import.meta.glob('./banana/slots/*.svg', { query: '?raw', import: 'default', eager: true });

/** ทุกช่องภาพของท่าคว้า (รหัส → ชื่อ · เฟรม) — ตรงกับรายการที่ส่งนักวาดในแชต 27 พ.ย. */
export const GRAB_SLOTS = {
  B1: ['ง้างคว้า (เตือน)', 1], B2: ['คว้าพื้น', 1], B3: ['คว้าระดับหัว', 1], B4: ['ตะครุบจากข้างบน', 1], B5: ['ยกน้องค้าง', 1],
  B6: ['ลากเข้าหาปาก', 1], B7: ['เสียหลักมึน', 1], B8: ['เขย่า', 1], B9: ['โยน', 1], B10: ['หน้าโกรธ (เฉพาะหน้า)', 1],
  M1: ['ลูกสมุนวิ่งตาม เฟรม 1', 1], M2: ['ลูกสมุนวิ่งตาม เฟรม 2', 1], M3: ['ลูกสมุนวิ่งตาม เฟรม 3', 1], M4: ['ลูกสมุนวิ่งตาม เฟรม 4', 1],
  M5: ['ลูกสมุนกระโจนเกาะ', 1], M6: ['ลูกสมุนเกาะขา', 1], M7: ['ลูกสมุนโดนสะบัดหลุด', 1],
  C1: ['น้องตกใจตอนโดนคว้า', 1], C2: ['น้องดิ้นตะกุย', 4], C3: ['น้องถูกลาก', 2], C4: ['น้องดีดตัวหลุด', 1],
  C5: ['น้องปาเปลือก', 2], C6: ['น้องโดนเขย่า', 1], C7: ['น้องกลิ้ง', 2], C8: ['น้องสะบัดขา', 1],
  E1: ['เงามือบนพื้น', 1], E2: ['เปลือกกล้วยบนพื้น', 1], E3: ['ไอคอนนิ้วแตะรัว', 1],
};

// ── โหลดไฟล์ช่อง C/M/E (B โหลดใน banana.js) ──
const SLOT = {};   // รหัส → [{ im, w, h }] เรียงเฟรม
(() => {
  const by = {};
  for (const [path, raw] of Object.entries(FILES)) {
    const name = path.split('/').pop().replace(/\.svg$/i, '');
    const id = (name.match(/^([CME]\d+)/i) || [])[1]?.toUpperCase();
    if (!id) continue;
    const n = +((name.match(/-(\d+)$/) || [])[1] || 0);
    (by[id] ||= []).push([n, raw]);
  }
  for (const [id, list] of Object.entries(by)) {
    list.sort((a, b) => a[0] - b[0]);
    Promise.all(list.map(([, raw]) => new Promise((ok) => {
      const svg = raw.slice(raw.indexOf('<svg'));
      const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]?.split(/[\s,]+/).map(Number) || [0, 0, 100, 100];
      const im = new Image();
      im.onload = () => ok({ im, w: vb[2], h: vb[3] }); im.onerror = () => ok(null);
      im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    }))).then((fr) => { fr = fr.filter(Boolean); if (fr.length) SLOT[id] = fr; });
  }
})();
/** มีไฟล์ของช่องนี้ไหม */
export const hasSlot = (id) => !!SLOT[id];
/**
 * วาดภาพของช่อง (ถ้ามีไฟล์) — คืน false ถ้ายังไม่มี (ผู้เรียกวาดแบบชั่วคราวเอง)
 * ids = รหัสเดียว (หลายเฟรมจากเลขท้ายไฟล์) หรือรายการรหัส (เช่น M1–M4 = เฟรมวิ่ง) · h = สูงบนจอ
 * anchor 'feet' = ขอบล่างกลางของกระดาษอยู่ที่ (x, y) · 'center' = กลางกระดาษ
 */
export function drawSlot(ctx, ids, x, y, h, { t = 0, fps = 8, rot = 0, flip = false, anchor = 'feet', loop = true } = {}) {
  const fr = (Array.isArray(ids) ? ids : [ids]).flatMap((id) => SLOT[id] || []);
  if (!fr.length) return false;
  const i = Math.floor(t * fps), f = fr[loop ? i % fr.length : Math.min(fr.length - 1, i)];
  const k = h / f.h;
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k * (flip ? -1 : 1), k);
  ctx.drawImage(f.im, -f.w / 2, anchor === 'feet' ? -f.h : -f.h / 2, f.w, f.h);
  ctx.restore();
  return true;
}

// ══ น้องแมวระหว่างโดนคว้า (C1–C8) — ค่าท่าชั่วคราวของ drawCat2 · f = เฟรมเกม · o = ค่าที่หน้าเกมส่ง ══
// rot = หมุนทั้งตัว (เรเดียน · ผู้เรียกหมุนรอบกลางตัว) · ช่อง = รหัสภาพนักวาด
const sw = (f, p) => Math.sin(f * p);
export const GRAB_CAT_POSE = {
  shock:    { slot: 'C1', name: 'ตกใจตอนโดนคว้า', shape: () => ({ mood: 'shocked', swingL: 0.8, kickL: 0.35, kickR: -0.35, mouth: 0.6 }) },
  struggle: { slot: 'C2', name: 'ดิ้นตะกุย', shape: (f, o = {}) => {
    const p = Math.floor(f / 5) % 4, a = p % 2 ? 1 : -1;   // 4 เฟรมวน: ขาหน้า-หลังตะกุยสลับ
    return { mood: 'hurt', kickL: 0.55 * a, kickR: -0.5 * a, swingL: p < 2 ? 0.9 : 0.2, paw: p >= 2 ? 1 : 0, mouth: 0.15 + (o.kick || 0) * 0.4, tilt: a * 0.08 };
  } },
  dragged:  { slot: 'C3', name: 'ถูกลาก', shape: (f) => ({ mood: 'shocked', lean: -0.25, reachL: 1, crouch: 0.3, kickL: 0.2 * sw(f, 0.5), mouth: 0.35 }) },
  flip:     { slot: 'C4', name: 'ดีดตัวหลุด', shape: () => ({ mood: 'starry', roll: 0.7, swingL: 1, kickL: 0.5, kickR: -0.5 }) },
  throw:    { slot: 'C5', name: 'ปาเปลือก', shape: (f, o = {}) => (o.k < 0.5 ? { swingL: 1, mood: 'mischievous' } : { reachL: 1, mouth: 0.5, mood: 'happy' }) },
  shaken:   { slot: 'C6', name: 'โดนเขย่า', shape: (f) => ({ mood: 'dizzy', tilt: sw(f, 0.9) * 0.3, sprawl: 0.35, mouth: 0.3 }) },
  roll:     { slot: 'C7', name: 'กลิ้ง', shape: (f, o = {}) => (o.k < 0.6 ? { roll: 1, mood: 'dizzy' } : { sprawl: 0.6, mood: 'dizzy', mouth: 0.2 }) },
  kick:     { slot: 'C8', name: 'สะบัดขา', shape: (f) => ({ mood: 'sulky', kickL: 0.9 * Math.abs(sw(f, 0.4)), crouch: 0.15 }) },
};

// ══ ลูกสมุนกล้วยช่วยคว้า (M1–M7) — ท่าชั่วคราวจาก minions/banana.js ══
export const MINION_POSE = {
  run:   { slot: ['M1', 'M2', 'M3', 'M4'], name: 'วิ่งตาม', state: 'walk' },
  leap:  { slot: 'M5', name: 'กระโจนเกาะ', state: 'hop' },
  cling: { slot: 'M6', name: 'เกาะขา', state: 'taunt' },
  flung: { slot: 'M7', name: 'โดนสะบัดหลุด', state: 'dizzy' },
};

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/**
 * E1 เงามือบนพื้น: วงรีเหลืองโปร่ง + เงานิ้ว 4 นิ้ว + วงแหวนกะพริบ — บอกว่ามือจะคว้า/ตะครุบตรงนี้
 * k = 0..1 ใกล้ถึงจังหวะ (เงาเข้ม/โตขึ้น) · w = ครึ่งความกว้าง (px)
 */
export function drawHandShadow(ctx, x, y, k, t, w = 34) {
  k = clamp(k);
  if (drawSlot(ctx, 'E1', x, y, w * 1.1 * (0.7 + 0.3 * k), { t, anchor: 'center' })) return;
  ctx.save();
  ctx.translate(x, y);
  const a = 0.22 + 0.5 * k, s = 0.7 + 0.3 * k;
  ctx.scale(s, s);
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, w);
  g.addColorStop(0, `rgba(255,200,40,${a})`); g.addColorStop(0.7, `rgba(255,214,64,${a * 0.7})`); g.addColorStop(1, 'rgba(255,224,90,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, w, w * 0.32, 0, 0, TAU); ctx.fill();
  // เงานิ้ว (ฝ่ามือแบคว่ำ มองจากข้างบน)
  ctx.fillStyle = `rgba(200,120,10,${0.18 + 0.32 * k})`;
  ctx.beginPath(); ctx.ellipse(4, 0, w * 0.42, w * 0.17, 0, 0, TAU); ctx.fill();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-w * 0.42 - (i === 0 || i === 3 ? 0 : 5), (i - 1.5) * w * 0.1, w * 0.16, w * 0.05, 0, 0, TAU); ctx.fill(); }
  // วงแหวนกะพริบ (เร็วขึ้นตอนใกล้)
  ctx.globalAlpha = (0.35 + 0.5 * k) * (0.6 + 0.4 * Math.sin(t * (8 + 10 * k)));
  ctx.strokeStyle = '#FFE27A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, w * (1.05 - 0.2 * k), w * 0.34 * (1.05 - 0.2 * k), 0, 0, TAU); ctx.stroke();
  ctx.restore();
}

/**
 * E2 เปลือกกล้วยบนพื้น (ของให้เก็บไปปาใส่บอส): เปลือกเหลืองสามแฉกปลายน้ำตาล + ประกายวิบ "เก็บได้นะ"
 * s = ขนาด (px ต่อหน่วย 1 ≈ 30px กว้าง) · glow 0..1 = แสงชวนเก็บ
 */
export function drawPeel(ctx, x, y, s, rot, t, glow = 1) {
  if (drawSlot(ctx, 'E2', x, y, 26 * s, { t, rot })) return;
  ctx.save();
  ctx.translate(x, y);
  if (glow > 0) {
    const g = ctx.createRadialGradient(0, -8 * s, 2, 0, -8 * s, 30 * s);
    g.addColorStop(0, `rgba(255,248,190,${0.55 * glow})`); g.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -8 * s, 30 * s, 0, TAU); ctx.fill();
  }
  ctx.rotate(rot); ctx.scale(s, s);
  // เปลือกกล้วยวาดใหม่ (ผู้ใช้ 28 พ.ย. "ให้ชัดเจนขึ้น"): เส้นขอบน้ำตาลเข้มแบบตัวบอส · 4 แฉกแผ่ลงพื้น + แฉกหลังชี้ขึ้น · ด้านในครีม · ขั้ว · จุดช้ำ
  const INK = '#583720';
  ctx.fillStyle = 'rgba(80,50,10,.22)'; ctx.beginPath(); ctx.ellipse(0, 2, 22, 4.5, 0, 0, TAU); ctx.fill();   // เงาใต้
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const shape = (d, c0, c1, y0, y1, lw = 2.6) => {
    const p = new Path2D(d), g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fill(p); if (lw > 0.01) { ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke(p); }
  };
  // แฉกหลัง (ชี้ขึ้นเอียงขวา)
  shape('M-4 -13 C-6 -24 0 -33 6 -32 C10 -31 10 -22 5 -13 Z', '#FFE45A', '#E3AE22', -32, -12);
  shape('M-1 -15 C-2 -22 2 -28 5 -28 C6 -24 5 -19 3 -15 Z', '#FFF6CC', '#F3E19A', -28, -14, 0.001);   // ด้านในครีม
  // แฉกซ้าย / ขวา พับแผ่ลงพื้น
  shape('M-4 -12 C-12 -14 -23 -8 -26 1 C-21 3 -14 1 -8 -3 C-5 -6 -4 -9 -4 -12 Z', '#FFE860', '#E5B126', -14, 2);
  shape('M-6 -10 C-12 -10 -19 -6 -21 -1 C-16 0 -11 -2 -8 -5 Z', '#FFF6CC', '#F1DC8E', -10, 0, 0.001);
  shape('M4 -12 C12 -14 23 -8 26 1 C21 3 14 1 8 -3 C5 -6 4 -9 4 -12 Z', '#FFE860', '#E5B126', -14, 2);
  shape('M6 -10 C12 -10 19 -6 21 -1 C16 0 11 -2 8 -5 Z', '#FFF6CC', '#F1DC8E', -10, 0, 0.001);
  // คอเปลือก + แฉกหน้า (สั้น พับลงมาข้างหน้า)
  shape('M-5 -16 C-5 -19 5 -19 5 -16 L5 -9 C5 -7 -5 -7 -5 -9 Z', '#FFE45A', '#EDBF2E', -19, -7);
  shape('M-6 -9 C-9 -2 -5 4 0 4 C5 4 9 -2 6 -9 C3 -7 -3 -7 -6 -9 Z', '#FFEE70', '#E9B82A', -9, 4);
  // ขั้วน้ำตาล + จุดช้ำ
  ctx.fillStyle = '#7A4A1C'; ctx.beginPath(); ctx.roundRect(-2.6, -23, 5.2, 7, 2); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#8A5A22';
  [[-21, -2, 1.6], [20, -3, 1.4], [3, -27, 1.3], [-2, 0, 1.2], [-13, -6, 1.0]].forEach(([px, py, r]) => { ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); });
  ctx.restore();
  // ประกายวิบ
  if (glow > 0) {
    ctx.save(); ctx.fillStyle = '#FFFBE0';
    for (let i = 0; i < 2; i++) {
      const u = (t * 1.3 + i * 0.5) % 1, r = 3.2 * s * Math.sin(u * Math.PI) * glow;
      if (r < 0.3) continue;
      const px = x + (i ? 12 : -10) * s, py = y - (14 + u * 10) * s;
      ctx.beginPath(); ctx.moveTo(px, py - r * 2); ctx.lineTo(px + r * 0.5, py); ctx.lineTo(px, py + r * 2); ctx.lineTo(px - r * 0.5, py); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(px - r * 2, py); ctx.lineTo(px, py + r * 0.5); ctx.lineTo(px + r * 2, py); ctx.lineTo(px, py - r * 0.5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * E3 แถบ "ดิ้นหลุด!" + ไอคอนนิ้วแตะรัว (ลอยเหนือน้องตอนโดนจับ)
 * o.fill 0..1 = กดได้กี่ส่วนแล้ว · o.time 0..1 = เวลาที่เหลือ (วงรอบไอคอน) · o.pulse 0..1 = เพิ่งกด (เด้ง)
 * o.label · o.hot = โหมดบอสโกรธ (ต้องกดมากขึ้น — แถบเป็นชมพูแดง)
 */
export function drawMashMeter(ctx, x, y, o = {}) {
  const { fill = 0, time = 1, pulse = 0, t = 0, label = 'ดิ้นหลุด!', hot = false } = o;
  const W = 120, H = 14, bx = x - W / 2;
  ctx.save();
  // ป้ายข้อความ
  ctx.font = '700 17px Mali, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const wob = 1 + 0.1 * pulse + 0.04 * Math.sin(t * 14);
  ctx.save(); ctx.translate(x - 12, y - 18); ctx.scale(wob, wob);
  ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = hot ? '#7A1030' : '#4A2366'; ctx.strokeText(label, 0, 0);
  ctx.fillStyle = hot ? '#FFD0DE' : '#FFF4DC'; ctx.fillText(label, 0, 0);
  ctx.restore();
  // ราง + ไส้
  ctx.fillStyle = 'rgba(30,8,40,.35)'; ctx.beginPath(); ctx.roundRect(bx - 2, y - 2 + 1.5, W + 4, H + 4, (H + 4) / 2); ctx.fill();
  ctx.fillStyle = '#FFF6E6'; ctx.beginPath(); ctx.roundRect(bx - 2, y - 2, W + 4, H + 4, (H + 4) / 2); ctx.fill();
  let g = ctx.createLinearGradient(0, y, 0, y + H); g.addColorStop(0, '#4B4552'); g.addColorStop(1, '#615A6B');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(bx, y, W, H, H / 2); ctx.fill();
  const fw = W * clamp(fill);
  if (fw > 0.5) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(bx, y, fw, H, Math.min(H / 2, fw / 2)); ctx.clip();
    g = ctx.createLinearGradient(bx, 0, bx + W, 0);
    if (hot) { g.addColorStop(0, '#FFC2D6'); g.addColorStop(1, '#FF5C8A'); } else { g.addColorStop(0, '#BFFBEA'); g.addColorStop(1, '#4FD8B8'); }
    ctx.fillStyle = g; ctx.fillRect(bx, y, fw, H);
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(bx, y + 1.5, fw, 3);
    ctx.restore();
  }
  // ไอคอนนิ้วแตะรัว (E3) + วงเวลาที่เหลือ
  const ix = bx + W + 22, iy = y + H / 2, r = 15 * (1 + 0.18 * pulse);
  if (!drawSlot(ctx, 'E3', ix, iy, r * 2.4, { t, anchor: 'center' })) {
    ctx.fillStyle = 'rgba(30,8,40,.3)'; ctx.beginPath(); ctx.arc(ix, iy + 2, r, 0, TAU); ctx.fill();
    g = ctx.createLinearGradient(0, iy - r, 0, iy + r); g.addColorStop(0, '#B8F6E8'); g.addColorStop(1, '#5CD6BC');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(ix - r * 0.3, iy - r * 0.45, r * 0.45, r * 0.22, -0.4, 0, TAU); ctx.fill();
    // อุ้งเท้าขาว (แบบปุ่มพลังแห่งความหวัง) กดยุบตามจังหวะ
    const tap = 0.5 + 0.5 * Math.sin(t * 18), py = iy + 1 + tap * 1.5;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(ix, py + 3, r * 0.36, r * 0.28, 0, 0, TAU); ctx.fill();
    [[-0.42, -0.22], [-0.15, -0.46], [0.15, -0.46], [0.42, -0.22]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(ix + dx * r, py + dy * r, r * 0.14, 0, TAU); ctx.fill(); });
  }
  ctx.strokeStyle = 'rgba(255,246,230,.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(ix, iy, r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(time)); ctx.stroke();
  ctx.restore();
}

/**
 * คลื่นพื้นจากท่ากระแทก (บอสกล้วย): สันดินนูนกลิ้งไปทางซ้าย + ฝุ่นพุ่ง · front = ขอบหน้า (x จอ) · h = ความสูงสัน (px · ส่วนที่ชน)
 * ไม่มีเส้นขอบ — สันสว่างด้านบน เงาด้านล่าง
 */
/** กล้วยหนึ่งลูก (โค้งพระจันทร์ เส้นขอบน้ำตาลแบบตัวบอส) — L = ความยาว · tone 0..1 สุกน้อย→มาก */
function waveNana(c, x, y, L, rot, tone = 0.5) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const w = L * 0.4, g = c.createLinearGradient(0, -w * 0.2, 0, w * 1.2);
  g.addColorStop(0, tone > 0.6 ? '#FFE85A' : '#FFF07A'); g.addColorStop(1, tone > 0.6 ? '#E2A61E' : '#EDBE2E');
  c.beginPath(); c.moveTo(-L / 2, 0); c.quadraticCurveTo(0, w * 1.7, L / 2, -w * 0.1); c.quadraticCurveTo(0, w * 0.55, -L / 2, 0); c.closePath();
  c.fillStyle = g; c.fill(); c.strokeStyle = '#583720'; c.lineWidth = Math.max(1.1, L * 0.05); c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = 'rgba(255,255,230,.7)'; c.lineWidth = Math.max(0.8, L * 0.04); c.lineCap = 'round';   // แสงบนเปลือก
  c.beginPath(); c.moveTo(-L * 0.25, w * 0.55); c.quadraticCurveTo(0, w * 0.95, L * 0.22, w * 0.5); c.stroke();
  c.fillStyle = '#5E3A16';   // ปลายกล้วยสีน้ำตาล + ขั้ว
  c.beginPath(); c.arc(-L / 2 + 0.6, 0, Math.max(1.1, L * 0.06), 0, Math.PI * 2); c.fill();
  c.save(); c.translate(L / 2, -w * 0.1); c.rotate(-0.4); c.fillRect(-0.5, -L * 0.06, L * 0.12, L * 0.12); c.restore();
  c.restore();
}
const waveHash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/**
 * คลื่นกองกล้วยซัดมา (ผู้ใช้ 28 พ.ย. แทนคลื่นดิน): front = ขอบหน้า (ซ้าย · ชน) · h = ความสูงสัน · คลื่นเคลื่อนไปทางซ้าย
 * กองกล้วยเป็นสันคลื่น: ยอดสูงสุดใกล้ขอบหน้า ลาดลงไปทางหลัง · กล้วยบนสันกลิ้งม้วนไปข้างหน้า · ยอดคลื่นมีกล้วยกระเด็นข้ามแล้วร่วงลงหน้าคลื่น
 * ฝุ่นละอองเหลืองนวลตามหลัง · ทุกอย่างคิดจากเวลา t (สมูท ไม่กระตุก)
 */
export function drawBananaQuake(ctx, front, gy, h, t, a = 1) {
  ctx.save();
  ctx.globalAlpha *= a;
  const L = 150;
  // ร่องที่คลื่นผ่าน + เงาใต้กอง
  let g = ctx.createLinearGradient(front, 0, front + L * 1.6, 0);
  g.addColorStop(0, 'rgba(120,80,30,.32)'); g.addColorStop(1, 'rgba(120,80,30,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(front + L * 0.75, gy + 1, L * 0.85, 5.5, 0, 0, TAU); ctx.fill();
  // ฝุ่นละอองเหลืองนวลตามหลังคลื่น
  for (let i = 0; i < 7; i++) {
    const u = (t * 1.6 + i / 7) % 1, px = front + 40 + i * 16 + u * 30, py = gy - 6 - u * (16 + h * 0.4);
    ctx.globalAlpha = a * 0.4 * (1 - u); ctx.fillStyle = '#FFF2C2';
    ctx.beginPath(); ctx.arc(px, py, 5 + u * 9, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = a;
  // โปรไฟล์สัน: 0 = ขอบหน้า → 1 = หาง · ยอดที่ u ≈ 0.15 · หน้าคลื่นชัน
  const prof = (u) => (u < 0.15 ? Math.sin((u / 0.15) * Math.PI / 2) : Math.pow(1 - (u - 0.15) / 0.85, 1.4));
  const size = Math.max(20, h * 0.62);   // ความยาวลูกกล้วยตามขนาดคลื่น
  // ฐานกอง: เนินเหลืองตามโปรไฟล์สัน (ให้อ่านเป็นกองแน่น ๆ ไม่โปร่ง)
  g = ctx.createLinearGradient(0, gy - h, 0, gy); g.addColorStop(0, '#F7D04A'); g.addColorStop(1, '#C98F1E');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(front + 2, gy);
  for (let k = 0; k <= 24; k++) { const u = k / 24; ctx.lineTo(front + 2 + u * (L - 6), gy - h * 0.82 * prof(u) - 1); }
  ctx.lineTo(front + L - 4, gy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#583720'; ctx.lineWidth = 1.6; ctx.stroke();
  // กองกล้วย: ไล่จากหาง (หลัง) มาหน้า ชั้นล่างก่อน — ลูกบนสันกลิ้งไปหน้า (หมุนทวนเข็ม)
  const cols = 11;
  for (let i = cols - 1; i >= 0; i--) {
    const u = (i + 0.5) / cols, top = h * prof(u), x = front + 4 + u * (L - 8);
    const rows = Math.max(1, Math.round(top / (size * 0.42)));
    for (let j = 0; j < rows; j++) {
      const r = waveHash(i, j), yy = gy - 3 - (j + 0.5) * (top / rows), crest = j === rows - 1;
      const roll = crest ? -t * (5 + 3 * r) * (1 - u) : Math.sin(t * 6 + i + j * 2) * 0.12;   // ยอดสันกลิ้ง · ข้างในขยับเบา ๆ
      const bob = crest ? Math.sin(t * 9 + i * 1.3) * 1.6 : 0;
      waveNana(ctx, x + (r - 0.5) * 8, yy + bob, size * (0.85 + 0.3 * r), r * TAU + roll, r);
    }
  }
  // ยอดคลื่นม้วน: กล้วยกระเด็นข้ามยอด โค้งลงหน้าคลื่น วนต่อเนื่อง
  for (let i = 0; i < 4; i++) {
    const u = (t * 1.9 + i / 4) % 1, r = waveHash(i, 9);
    const x0 = front + L * 0.15, y0 = gy - h, x1 = front - 14 - r * 12, y1 = gy - size * 0.3;
    const px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * (12 + h * 0.25);
    ctx.globalAlpha = a * Math.min(1, (1 - u) * 4);
    waveNana(ctx, px, py, size * (0.8 + 0.25 * r), -u * TAU * 1.2 - r * 2, r);
  }
  ctx.globalAlpha = a;
  // ละอองเศษเปลือกเล็ก ๆ หน้าคลื่น
  ctx.fillStyle = '#F4C93A';
  for (let i = 0; i < 5; i++) { const u = (t * 3 + i * 0.21) % 1; ctx.beginPath(); ctx.arc(front - 4 - u * 20, gy - h * 0.55 - Math.sin(u * Math.PI) * 16 + i * 3, 2.2 * (1 - u * 0.5), 0, TAU); ctx.fill(); }
  ctx.restore();
}

/** ลูกศรเตือนขอบจอซ้าย "!" — ลูกสมุนกำลังวิ่งตามมาจากข้างหลัง · k = 0..1 ใกล้โผล่ */
export function drawBehindWarn(ctx, x, y, k, t) {
  ctx.save();
  ctx.globalAlpha = clamp(k * 1.6) * (0.65 + 0.35 * Math.sin(t * 16));
  ctx.translate(x, y);
  const g = ctx.createLinearGradient(0, -18, 0, 18); g.addColorStop(0, '#FFE58A'); g.addColorStop(1, '#FFB23C');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(4, -18); ctx.lineTo(4, -8); ctx.lineTo(22, -8); ctx.lineTo(22, 8); ctx.lineTo(4, 8); ctx.lineTo(4, 18); ctx.closePath(); ctx.fill();
  ctx.font = '800 20px Mali, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = '#7A3A00'; ctx.strokeText('!', 40, 0); ctx.fillStyle = '#FFF6D0'; ctx.fillText('!', 40, 0);
  ctx.restore();
}
