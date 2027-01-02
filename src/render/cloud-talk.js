/**
 * กล่องคำพูด ทรงมาร์ชเมลโล่มนเกลี้ยง ขอบวุ้นสีของคนพูด + หางโค้งชี้ไปที่คนพูด (แบบใหม่ ผู้ใช้ขอ 1 ม.ค. 2027 · รอบ 2: กล่องกับตัวหนังสือเล็กลง ไม่มีตราสัญลักษณ์)
 *
 *   drawCloudTalk(ctx, { text, x, y, tx, ty, k, tone })
 *   (x, y) กลางกล่อง · (tx, ty) จุดที่หางชี้ไปหา (หางยาวสุด TAIL ไม่ลากไปถึงถ้าอยู่ไกล) · k 0..1 = เด้งขึ้นมา/หุบกลับ · tone = cat ชมพู · tree เขียว · sun เหลือง · king ม่วงเข้ม
 *
 * ขอบวาดด้วยการถมรูปใหญ่กว่าไว้ข้างหลัง ไม่ใช้คำสั่งลากเส้น (บางเครื่องทำเส้นหาย)
 * ข้อความสั้น = บรรทัดเดียว · ยาวเกิน ONE = แบ่งสองบรรทัดยาวใกล้กัน ตัดตรงรอยต่อคำเท่านั้น (ไม่มีคำเดี่ยวตกบรรทัด)
 * เวลาที่กล่องค้างคิดจากความยาวข้อความ: readFrames() ใน banana-lines.js
 */
const PX = 17, ONE = 250, GAP = 25, HALF = 20, PAD = 24, RIM = 3.4, TAIL = 38;      // ONE = กว้างสุดของบรรทัดเดียว · GAP = ระยะระหว่างสองบรรทัด · HALF = ครึ่งความสูงบรรทัดเดียว · RIM = ขอบวุ้นหนา
const FONT = `700 ${PX}px Mali, Mitr, sans-serif`;
const TONE = {          // rim = ขอบไล่บน→ล่าง · fill = เนื้อกล่องไล่บน→ล่าง
  cat: { rim: ['#FFC4DB', '#F58FB8'], fill: ['#FFFFFF', '#FFF0F6'], text: '#7A2F5C' },
  tree: { rim: ['#CDE87A', '#8FC24A'], fill: ['#FFFFFF', '#F4FBE0'], text: '#40601C' },
  sun: { rim: ['#FFE07A', '#F7B23C'], fill: ['#FFFFFF', '#FFF7D6'], text: '#7A4A08' },
  king: { rim: ['#D9A8FF', '#8D55D6'], fill: ['#5E3699', '#3A1C6B'], text: '#FFF3FF' },          // เงาราชากล้วย (ด่าน 4) กล่องเข้ม
};

const SPLIT = new Map(), seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
/** แบ่งข้อความ → { rows, w } (จำผลไว้ · ความกว้างจริงเปลี่ยน = ฟอนต์เพิ่งโหลดเสร็จ ต้องแบ่งใหม่ ไม่งั้นตัวหนังสือล้นชิดขอบกล่อง) */
function layout(c, text) {
  c.save(); c.font = FONT; const wide = (s) => c.measureText(s).width, w = wide(text);
  let r = SPLIT.get(text); if (r?.full === w) { c.restore(); return r; }
  r = { rows: [text], w, full: w };
  if (w > ONE) {
    let cuts = seg ? [...seg.segment(text)].map((q) => q.index).filter((i) => i > 0) : [];
    cuts = cuts.filter((i) => !/^[\s!?.,…ๆฯ)\]"'”’]/.test(text.slice(i)) && !(text.slice(0, i).endsWith('ไป') && text.slice(i).startsWith('หา')));            // ห้ามขึ้นบรรทัดใหม่ด้วยเครื่องหมายหรือไม้ยมก
    if (!cuts.length) cuts = [...text.matchAll(/ (?=[^\s!?.,…ๆฯ])/g)].map((m) => m.index + 1);
    for (const i of cuts) { const rows = [text.slice(0, i).trimEnd(), text.slice(i)], q = Math.max(...rows.map(wide)), cost = q - (/\s$/.test(text.slice(0, i)) ? 30 : 0); if (cost < (r.cost ?? 1e9)) r = { rows, w: q, cost, full: w }; }   // ชอบตัดตรงเว้นวรรคมากกว่า
  }
  c.restore(); if (SPLIT.size > 200) SPLIT.clear(); SPLIT.set(text, r); return r;
}
/** ความกว้างของทั้งกล่อง (รวมขอบ) */
export function cloudWidth(c, text) { return layout(c, text).w + (PAD + RIM) * 2; }
export function drawCloudTalk(ctx, { text, x, y, tx, ty, k = 1, tone = 'cat', t = 0 }) {
  if (k <= 0.02) return;
  const c = ctx, C = TONE[tone], { rows, w } = layout(c, text), v = ((rows.length - 1) * GAP) / 2, hw = w / 2 + PAD, hh = HALF + v;
  y = Math.max(y - v, hh + 12);                                     // สองบรรทัดโตขึ้นด้านบน หางยาวเท่าเดิม
  const bx = tx - x, by = ty - y, side = Math.abs(bx) - hw > Math.abs(by) - hh;      // ปลายหาง เทียบกลางกล่อง · side = หางออกข้าง
  // โคนหางอยู่ในเนื้อกล่อง ฝั่งที่หันหาคนพูด · หางโค้งเข้าหากลางกล่องนิดหนึ่ง
  const lim = (n, m) => Math.max(-m, Math.min(m, n)), rx = side ? Math.sign(bx) * (hw - 15) : lim(bx * 0.7, hw - 26), ry = side ? lim(by * 0.25, hh - 13) : Math.sign(by || 1) * (hh - 9);
  const far = Math.hypot(bx - rx, by - ry) || 1, ux = (bx - rx) / far, uy = (by - ry) / far, l = Math.min(far, TAIL), bow = Math.min(9, l * 0.16) * (bx * uy - by * ux > 0 ? 1 : -1);
  const body = (e) => { c.beginPath(); c.roundRect(-hw - e, -hh - e, (hw + e) * 2, (hh + e) * 2, HALF + e); c.fill(); };
  const tail = (e) => {          // e = หนาออกไปกี่หน่วย · ปลายมน
    const b = 11 + e, m = 5.6 + e, r = 2 + e, q = [rx + ux * l * 0.55 - uy * bow, ry + uy * l * 0.55 + ux * bow], p = [rx + ux * (l - 2.4), ry + uy * (l - 2.4)];
    c.beginPath(); c.moveTo(rx - uy * b, ry + ux * b); c.quadraticCurveTo(q[0] - uy * m, q[1] + ux * m, p[0] - uy * r, p[1] + ux * r);
    const a = Math.atan2(uy, ux); c.arc(p[0], p[1], r, a + Math.PI / 2, a - Math.PI / 2, true); c.quadraticCurveTo(q[0] + uy * m, q[1] - ux * m, rx + uy * b, ry - ux * b); c.closePath(); c.fill();
  };
  const fade = ([a, b], e) => { const g = c.createLinearGradient(0, -hh - e, 0, hh + e); g.addColorStop(0, a); g.addColorStop(0.35, a); g.addColorStop(1, b); return g; };
  c.save();
  // เด้งออกจากปากคนพูด
  c.translate(tx, ty); c.scale(k, k); c.translate(-tx, -ty);
  c.translate(x, y + Math.sin(t * 0.07) * 1.4);
  c.save(); c.translate(0, 5); c.fillStyle = 'rgba(70,36,84,.055)'; for (const e of [7.4, 5.4, 3.4]) body(e); c.restore();     // เงาฟุ้งใต้กล่อง
  c.fillStyle = fade(C.rim, RIM); tail(RIM); body(RIM);
  c.fillStyle = fade(C.fill, 0); tail(0); body(0);
  c.font = FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = C.text; rows.forEach((s, i) => c.fillText(s, 0, 2 - v + i * GAP));
  c.restore();
}
