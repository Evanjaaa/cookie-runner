/**
 * กล่องคำพูดทรงก้อนเมฆ มีหางชี้ไปที่คนพูด (ผู้ใช้ขอ 28 ธ.ค. 2026)
 *
 *   drawCloudTalk(ctx, { text, x, y, tx, ty, k, tone })
 *   (x, y) กลางก้อนเมฆ · (tx, ty) จุดที่หางชี้ · k 0..1 = เด้งขึ้นมา/หุบกลับ
 *
 * ขอบเมฆวาดด้วยการถมรูปใหญ่กว่าไว้ข้างหลัง ไม่ใช้คำสั่งลากเส้น (บางเครื่องทำเส้นหาย)
 * ข้อความสั้น = บรรทัดเดียว · ยาวเกิน ONE = แบ่งสองบรรทัดยาวใกล้กัน ตัดตรงรอยต่อคำเท่านั้น (ไม่มีคำเดี่ยวตกบรรทัด)
 */
const PX = 20, H = 34, ONE = 216, GAP = 28;      // ONE = กว้างสุดของบรรทัดเดียว · GAP = ระยะระหว่างสองบรรทัด
const FONT = `700 ${PX}px Mali, Mitr, sans-serif`;
const TONE = { cat: { edge: '#EE9DBE', low: '#FFE9F2', text: '#6B2B55' }, tree: { edge: '#86AE3C', low: '#EEF8D2', text: '#45521A' }, sun: { edge: '#E8A21A', low: '#FFF0B0', text: '#6B3F05' }, king: { edge: '#A777E8', high: '#5A3490', low: '#371A64', text: '#FBEBFF' } };   // king = เงาราชากล้วย (ด่าน 4) กล่องเข้ม

const SPLIT = new Map(), seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
/** แบ่งข้อความ → { rows, w } (จำผลไว้ ไม่วัดซ้ำทุกเฟรม) */
function layout(c, text) {
  const ready = !!globalThis.document?.fonts?.check?.(FONT, text), id = (ready ? '1' : '0') + text;     // ฟอนต์โหลดเสร็จแล้ววัดใหม่
  let r = SPLIT.get(id); if (r) return r;
  c.save(); c.font = FONT; const wide = (s) => c.measureText(s).width, w = wide(text); r = { rows: [text], w };
  if (w > ONE) {
    let cuts = seg ? [...seg.segment(text)].map((q) => q.index).filter((i) => i > 0) : [];
    cuts = cuts.filter((i) => !/^[\s!?.,…ๆฯ)\]"'”’]/.test(text.slice(i)));            // ห้ามขึ้นบรรทัดใหม่ด้วยเครื่องหมายหรือไม้ยมก
    if (!cuts.length) cuts = [...text.matchAll(/ (?=[^\s!?.,…ๆฯ])/g)].map((m) => m.index + 1);
    for (const i of cuts) { const rows = [text.slice(0, i).trimEnd(), text.slice(i)], q = Math.max(...rows.map(wide)), cost = q - (/\s$/.test(text.slice(0, i)) ? 64 : 0); if (cost < (r.cost ?? 1e9)) r = { rows, w: q, cost }; }   // ชอบตัดตรงเว้นวรรคมากกว่า
  }
  c.restore(); if (SPLIT.size > 200) { SPLIT.clear(); WIDTH.clear(); } SPLIT.set(id, r); return r;
}
/**
 * ขอบกล่องรอบข้อความกว้าง w (v = ครึ่งความสูงที่เพิ่มตอนมีสองบรรทัด): หัวท้ายโค้งกลมเกลี้ยง ขอบบน/ล่างเป็นหยักมนตื้น ๆ
 * (ผู้ใช้ขอให้กลมขึ้น ลดความเป็นก้อนเมฆ แต่ไม่กลมเกลี้ยงทั้งกล่อง)
 * คืน [x, y, แนวฉากออก x, y, …] · WAVE = ความลึกของหยัก, STEP = ความกว้างหยักโดยประมาณ
 */
const R = 25, WAVE = 5.6, STEP = 40, SOFT = 0.06;
function rim(w, v) {
  const L = Math.max(40, w - 14), out = [], n = Math.max(2, Math.round(L / STEP)), top = WAVE * Math.sqrt(1 + SOFT);
  // ร่องอยู่ระหว่างหยัก หัวท้ายของขอบเป็นยอดพอดี เลยต่อกับส่วนโค้งเนียน · SOFT = ร่องมน ไม่แหลม
  const wave = (q, m) => R + WAVE * Math.sqrt(Math.cos(q * m * Math.PI) ** 2 + SOFT), dome = (q) => 2.6 * Math.sin(q * Math.PI);
  const edge = (m, up) => { const N = Math.round(L / 2.5); for (let i = 0; i <= N; i++) { const q = i / N; out.push((q - 0.5) * L * up, -(wave(q, m) + dome(q) + v) * up, 0, -up); } };
  const cap = (side) => { for (let i = 1; i < 24; i++) { const a = (i / 24 - 0.5) * Math.PI, nx = Math.cos(a) * side, ny = Math.sin(a) * side; out.push((L / 2) * side + nx * (R + top), ny * (R + top) + Math.sign(ny) * v, nx, ny); } };
  edge(n, 1); cap(1); edge(n, -1); cap(-1);
  return out;
}
const WIDTH = new Map();
/** ความกว้างของเมฆทั้งก้อน (รวมขอบคลื่น) */
export function cloudWidth(c, text) {
  return layout(c, text).w + 52;
}
export function drawCloudTalk(ctx, { text, x, y, tx, ty, k = 1, tone = 'cat', t = 0 }) {
  if (k <= 0.02) return;
  const c = ctx, C = TONE[tone], { rows, w } = layout(c, text), v = ((rows.length - 1) * GAP) / 2, id = Math.round(w) + v * 1e4;
  let P = WIDTH.get(id); if (!P) WIDTH.set(id, (P = rim(w, v)));
  y = Math.max(y - v, v + 40);                                      // สองบรรทัดโตขึ้นด้านบน หางยาวเท่าเดิม
  const bx = tx - x, by = ty - y;                                   // ปลายหาง เทียบกลางเมฆ
  // โคนหางอยู่ในเนื้อเมฆ ฝั่งที่หันหาคนพูด
  const rx = Math.max(-w / 2 + 14, Math.min(w / 2 - 14, bx * 0.62)), ry = Math.max(-8, Math.min(8, by * 0.2)), l = Math.hypot(bx - rx, by - ry) || 1, nx = -(by - ry) / l, ny = (bx - rx) / l;
  const body = (e) => { c.beginPath(); for (let i = 0; i < P.length; i += 4) c.lineTo(P[i] + P[i + 2] * e, P[i + 1] + P[i + 3] * e); c.closePath(); c.fill(); };
  const tail = (e) => {
    const b = 11 + e, u = (e * 2.4) / l, qx = bx + (bx - rx) * u, qy = by + (by - ry) * u, mx = (rx + bx) / 2 + nx * 5, my = (ry + by) / 2 + ny * 5;
    c.beginPath(); c.moveTo(rx + nx * b, ry + ny * b); c.quadraticCurveTo(mx + nx * b * 0.45, my + ny * b * 0.45, qx, qy); c.quadraticCurveTo(mx - nx * b * 0.45, my - ny * b * 0.45, rx - nx * b, ry - ny * b); c.closePath(); c.fill();
  };
  c.save();
  // เด้งออกจากปากคนพูด
  c.translate(tx, ty); c.scale(k, k); c.translate(-tx, -ty);
  c.translate(x, y + Math.sin(t * 0.07) * 1.4);
  c.save(); c.translate(0, 5); c.fillStyle = 'rgba(70,36,84,.13)'; body(4); c.restore();     // เงาฟุ้งบางใต้เมฆ
  c.fillStyle = C.edge; tail(2.6); body(2.6);
  const g = c.createLinearGradient(0, -H / 2 - 14 - v, 0, H / 2 + 16 + v); g.addColorStop(0, C.high || '#FFFFFF'); g.addColorStop(0.55, C.high || '#FFFFFF'); g.addColorStop(1, C.low);
  c.fillStyle = g; body(0); c.fillStyle = Math.abs(by) > 30 ? C.low : C.high || '#FFFFFF'; tail(0); c.fillStyle = g; body(0);
  c.font = FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.text; rows.forEach((s, i) => c.fillText(s, 0, 2 - v + i * GAP));
  c.restore();
}
