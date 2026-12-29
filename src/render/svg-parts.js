/**
 * แยกชิ้นส่วนจากไฟล์ SVG ของนักวาดมาเป็นภาพทีละชิ้น เพื่อเอาไปขยับเป็นหุ่น — ไม่แก้ไฟล์ต้นฉบับ
 *   openSvg(text, group)   เปิดไฟล์ เหลือเฉพาะกลุ่มที่ใช้
 *   bakePart(root, {...})  วาดเฉพาะชิ้นที่ระบุลงแคนวาสครั้งเดียว
 *   put(ctx, part)         แปะกลับที่เดิม (พิกัดเดียวกับในไฟล์)
 */
const NS = 'http://www.w3.org/2000/svg', KEEP = new Set(['defs', 'clipPath', 'title', 'style']);

export function openSvg(text, group) {
  const root = new DOMParser().parseFromString(text.replace(/^\uFEFF/, ''), 'image/svg+xml').documentElement;
  if (group) for (const el of [...root.children]) if (el.localName === 'g' && el.id !== group) el.remove();
  return root;
}

/** show = id ของชิ้นที่จะวาด · box = [x, y, w, h] ในพิกัดไฟล์ · k = พิกเซลต่อหน่วย · move = { id: transform } */
export async function bakePart(root, { show, box, k, move = {} }) {
  const r = root.cloneNode(true), at = (id) => r.querySelector('#' + CSS.escape(id)), want = new Set(show.map((id) => { const el = at(id); if (!el) throw new Error('ไม่มีชิ้น ' + id); return el; }));
  // กรอบตัดรวมของทั้งตัว → เหลือเฉพาะเงาของชิ้นนี้ ขยับแล้วเนื้อในจะได้ไม่ล้นขอบ
  for (const cp of r.querySelectorAll('clipPath')) {
    const uses = [...cp.querySelectorAll('use')]; if (uses.length < 2) continue;
    const mine = uses.filter((u) => want.has(at(u.getAttribute('href').slice(1))));
    if (mine.length) uses.forEach((u) => mine.includes(u) || u.remove());
  }
  for (const id in move) { const el = at(id); el.setAttribute('transform', move[id] + ' ' + (el.getAttribute('transform') || '')); }
  // ชิ้นที่ไม่ใช้ย้ายเข้า defs (ไม่วาด แต่ยังอ้างถึงได้)
  const lib = document.createElementNS(NS, 'defs'), holds = (el) => [...want].some((w) => el.contains(w));
  (function walk(el) { for (const q of [...el.children]) if (!KEEP.has(q.localName) && !want.has(q)) { if (holds(q)) walk(q); else lib.append(q); } })(r);
  r.prepend(lib);
  const [x, y, w, h] = box, cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
  r.setAttribute('viewBox', box.join(' ')); r.setAttribute('width', cv.width); r.setAttribute('height', cv.height); r.setAttribute('preserveAspectRatio', 'none');
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(r)); await im.decode();
  cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
  return { cv, x, y, w, h };
}
export const put = (c, p) => c.drawImage(p.cv, p.x, p.y, p.w, p.h);
/** แปะโดยหมุน/ยืดรอบจุดยึด (px, py) */
export function pivot(c, p, px, py, { rot = 0, sx = 1, sy = 1, dx = 0, dy = 0 } = {}) {
  c.save(); c.translate(px + dx, py + dy); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.translate(-px, -py); put(c, p); c.restore();
}
