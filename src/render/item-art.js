// src/render/item-art.js — ภาพ "ของใช้ในเกม" (ตั๋วสุ่มกาช่า ฯลฯ) วาดเป็น SVG ล้วน ขยายได้คมทุกขนาด ไม่มีไฟล์ภาพ
// (ไอคอนของเลี้ยงแมว/ของในร้าน = render/items.js คนละไฟล์ · drawItemIcon)
// ─────────────────────────────────────────────────────────────
// ผู้ใช้สั่ง 7 ธ.ค. 2026: ห้อง Lab ไว้สร้างของใช้ในเกม เช่น ตั๋วสุ่มกาช่าไว้แจกวันกิจกรรม — ตั๋วกาช่าสกินแยกตามตู้:
//   ใบแรก = สกินขนมหวาน (แบบจากภาพที่ผู้ใช้ส่ง · 8 ธ.ค. ตรากลางเป็นคัพเค้กตามชุด) · ใบสอง = สกินองค์หญิงหิมะ (ธีมน้ำแข็งตามชุด princess) · ใบสาม = พี่ชาวี (บัตรวีไอพีดำทอง)
//   ใบสี่ = ลูกคุณหนูจอมซน (ราชสำนักพาสเทล: วงแหวนทองฝังมุก หัวใจไพลิน มงกุฎ หนังสติ๊กทอง มาการอง)
//   ใบห้า = ตั๋วรุ้ง สุ่มได้ทุกตู้ (ดาวทองแบบแรกของใบขนมหวาน บนพื้นรุ้งพาสเทล)
//   ทุกใบใช้โครงตั๋วเดียวกัน (ticketShell + ribbonSvg): ขอบหยัก รอยบาก รอยปรุ ขอบสติกเกอร์ ริบบิ้นพาดตั๋ว + โบว์ใหญ่ที่ขอบบน
//   ของข้างใน (ดาว ฉากหลัง สี โบว์) เป็นของแต่ละธีม — ตั๋วสกินใหม่ = ฟังก์ชันใหม่บนโครงเดิม + เพิ่มใน ITEMS
// หน้าดู/ทดสอบ = item-lab.html (src/item-lab.js) · ของชิ้นใหม่ → เพิ่มใน ITEMS ท้ายไฟล์ที่เดียว หน้า Lab สร้างปุ่มเอง
// ทุกครั้งที่เรียกได้ id ไล่สีชุดใหม่ → ใส่ภาพเดียวกันหลายชิ้นในหน้าเดียวได้ไม่ชนกัน
// detail: 'full' = ครบทุกชิ้น · 'icon' = ตัดของเล็ก (แสงพุ่ง เมฆ อุ้งเท้า ประกายย่อย) ไว้ใช้ขนาดเล็ก ≤ 48px
// คลาสที่ขยับได้ (ใส่ CSS ในหน้าที่ใช้ ดู item-lab.html): .it-tw = ประกายวิบวับ (--d = หน่วงเวลา) · .it-shine = แถบแสงกวาด · .it-glow = แสงหลังดาว
// anim: false = ไม่ใส่แถบแสงกวาด (ไว้บันทึกเป็นภาพนิ่ง)

let seq = 0;
const n2 = (v) => Math.round(v * 100) / 100;
const RAD = Math.PI / 180;

/** ดาว 5 แฉกมุมมน (round = สัดส่วนความยาวขอบที่ใช้ทำมุมมน) */
function roundStar(cx, cy, R, r, round = 0.22, rot = -90) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (rot + i * 36) * RAD, rr = i % 2 ? r : R;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return roundPts(pts, round, round * 0.55);
}

/** รูปหลายเหลี่ยมมุมมน: pts สลับ ปลายแฉก (คู่) / ซอก (คี่) · kTip / kIn = สัดส่วนขอบที่ใช้ทำมุมมน */
function roundPts(pts, kTip, kIn) {
  const N = pts.length;
  let d = '';
  pts.forEach((v, i) => {
    const p = pts[(i + N - 1) % N], q = pts[(i + 1) % N], k = i % 2 ? kIn : kTip;
    const a = [v[0] + (p[0] - v[0]) * k, v[1] + (p[1] - v[1]) * k];
    const b = [v[0] + (q[0] - v[0]) * k, v[1] + (q[1] - v[1]) * k];
    d += `${i ? 'L' : 'M'}${n2(a[0])} ${n2(a[1])}Q${n2(v[0])} ${n2(v[1])} ${n2(b[0])} ${n2(b[1])}`;
  });
  return d + 'Z';
}

/** ประกาย 4 แฉก + จุดขาวกลาง (กลุ่ม .it-tw ไว้ขยับวิบวับ) */
function sparkle(x, y, s, fill, d = 0) {
  const c = s * 0.16, h = s * 0.82;
  return `<g class="it-tw" style="--d:${d}s"><path d="M${x} ${n2(y - s)}Q${n2(x + c)} ${n2(y - c)} ${n2(x + h)} ${y}Q${n2(x + c)} ${n2(y + c)} ${x} ${n2(y + s)}Q${n2(x - c)} ${n2(y + c)} ${n2(x - h)} ${y}Q${n2(x - c)} ${n2(y - c)} ${x} ${n2(y - s)}Z" fill="${fill}" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="${n2(s * 0.1)}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${n2(s * 0.17)}" fill="#FFFFFF"/></g>`;
}

/** หัวใจ กลางที่ (cx, cy) กว้างราว 2.4s */
const heart = (cx, cy, s) => `M${cx} ${n2(cy + s * 0.95)}C${n2(cx - s * 1.35)} ${n2(cy + s * 0.05)} ${n2(cx - s * 0.95)} ${n2(cy - s * 1.05)} ${cx} ${n2(cy - s * 0.4)}C${n2(cx + s * 0.95)} ${n2(cy - s * 1.05)} ${n2(cx + s * 1.35)} ${n2(cy + s * 0.05)} ${cx} ${n2(cy + s * 0.95)}Z`;

// อุ้งเท้า — รูปทรงชุดเดียวกับไอคอนอุ้งเท้าหน้ารวมเมนู (lobby-icons.js PAW) กล่อง 32 หน่วย
const PAW_TOES = [[7.4, 13.6, 3.2, 3.9, -22], [12.5, 7.6, 3.4, 4.2, -6], [19.5, 7.6, 3.4, 4.2, 6], [24.6, 13.6, 3.2, 3.9, 22]];
const PAW_PAD = 'M16 13.8c4.6 0 9 3.6 9.4 8 .3 3.4-2.2 5.6-5.2 5.4-1.7-.1-2.6-.9-4.2-.9s-2.5.8-4.2.9c-3 .2-5.5-2-5.2-5.4.4-4.4 4.8-8 9.4-8Z';
const PAW_SHAPES = PAW_TOES.map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<path d="${PAW_PAD}"/>`;
/** อุ้งเท้าแบบสติกเกอร์ (ขอบขาว เงาจาง) กลางที่ (x, y) */
function paw(x, y, s, fill, deep, rot = 0) {
  const shine = PAW_TOES.map(([cx, cy, , , a]) => `<ellipse cx="${n2(cx - 0.5)}" cy="${n2(cy - 1.6)}" rx="1.1" ry=".6" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-16 -17)">
    <g fill="${deep}" stroke="${deep}" stroke-width="4.4" stroke-linejoin="round" opacity=".3" transform="translate(0 .9)">${PAW_SHAPES}</g>
    <g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="3.6" stroke-linejoin="round">${PAW_SHAPES}</g>
    <g fill="${fill}">${PAW_SHAPES}</g>
    <g fill="#FFFFFF" opacity=".7">${shine}<ellipse cx="12.6" cy="18" rx="2.8" ry="1.1" transform="rotate(-24 12.6 18)"/></g>
  </g>`;
}

/**
 * ขอบตั๋ว: สี่เหลี่ยมมุมมน ขอบซ้าย-ขวาหยักเป็นฟัน (teeth ช่อง เว้าเข้า depth) · รอยบากครึ่งวงกลมบน-ล่างที่แนวรอยปรุ stubX
 * วนตามเข็มจากมุมซ้ายบน — ขอบหนาวาดด้วยเส้นปลายมน ฟันเลยดูมนเอง
 */
function ticketPath(x0, y0, x1, y1, rc, stubX, nr, teeth, depth) {
  const L = (y1 - y0 - rc * 2) / teeth;
  let d = `M${x0 + rc} ${y0}L${stubX - nr} ${y0}A${nr} ${nr} 0 0 0 ${stubX + nr} ${y0}L${x1 - rc} ${y0}Q${x1} ${y0} ${x1} ${y0 + rc}`;
  for (let i = 0; i < teeth; i++) {
    const ya = n2(y0 + rc + i * L), yb = n2(y0 + rc + (i + 1) * L);
    d += i % 2 ? `L${x1} ${ya}L${x1 - depth} ${ya}L${x1 - depth} ${yb}L${x1} ${yb}` : `L${x1} ${yb}`;
  }
  d += `Q${x1} ${y1} ${x1 - rc} ${y1}L${stubX + nr} ${y1}A${nr} ${nr} 0 0 0 ${stubX - nr} ${y1}L${x0 + rc} ${y1}Q${x0} ${y1} ${x0} ${y1 - rc}`;
  for (let i = teeth - 1; i >= 0; i--) {
    const ya = n2(y0 + rc + i * L), yb = n2(y0 + rc + (i + 1) * L);
    d += i % 2 ? `L${x0} ${yb}L${x0 + depth} ${yb}L${x0 + depth} ${ya}L${x0} ${ya}` : `L${x0} ${ya}`;
  }
  return d + `Q${x0} ${y0} ${x0 + rc} ${y0}Z`;
}

// ── โครงตั๋ว (ใช้ร่วมทุกใบ) ── ขอบหยัก · รอยบาก · รอยปรุ · ขอบสติกเกอร์ · เอียง -4° · กรอบภาพ 420 × 227 (ด้านบนเผื่อห่วงโบว์)
//   แต่ละธีมใส่ของเองผ่าน back (ฉากหลังในตั๋ว) · ground (พื้นล่าง วาดทับแถบหางตั๋ว) · front (ของด้านหน้า) · defs (ไล่สีของตัวเอง)
//   pal: rim ขอบนอก · shadow เงา · sticker ขอบสติกเกอร์ · body[3] เนื้อตั๋ว บน→ล่าง · edge เส้นขอบเนื้อ · line2 เส้นกรอบในเส้นที่สอง · wash สีฟุ้งมุมซ้ายล่าง
//        (ไม่ใส่ = ค่าเดิม) line1 เส้นกรอบใน (ขาว) · dots จุดรอยปรุ (= rim) · gloss ความทึบแสงขอบบน (.55) — ตั๋วพื้นเข้มใช้ปรับ
const TK = { X0: 18, X1: 382, Y0: 26, Y1: 180, SX: 306 };
const TK_BODY = ticketPath(TK.X0, TK.Y0, TK.X1, TK.Y1, 13, TK.SX, 10, 9, 7);
const TK_VB = [420, 227];

function ticketShell(u, { full, anim, label, pal, defs = '', back = '', ground = '', front = '' }) {
  const { X0, X1, Y0, Y1, SX } = TK, body = TK_BODY;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -16 ${TK_VB[0]} ${TK_VB[1]}" role="img" aria-label="${label}">
  <defs>
    <clipPath id="${u}c"><path d="${body}"/></clipPath>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${pal.body[0]}"/><stop offset=".55" stop-color="${pal.body[1]}"/><stop offset="1" stop-color="${pal.body[2]}"/></linearGradient>
    <radialGradient id="${u}w" cx=".08" cy="1" r=".75"><stop offset="0" stop-color="${pal.wash}" stop-opacity=".75"/><stop offset="1" stop-color="${pal.wash}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${pal.gloss || '.55'}"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="${u}x" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <mask id="${u}m" maskUnits="userSpaceOnUse" x="-20" y="-20" width="460" height="260"><path d="${body}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round"/></mask>
    <mask id="${u}n" maskUnits="userSpaceOnUse" x="-20" y="-20" width="460" height="260"><path d="${body}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="20" stroke-linejoin="round"/></mask>
    <filter id="${u}d" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="${pal.shadow}" flood-opacity=".32"/></filter>
    <filter id="${u}f" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="${u}F" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
    ${defs}
  </defs>
  <g transform="rotate(-4 200 103)">
    <path d="${body}" transform="translate(0 4)" fill="${pal.shadow}" stroke="${pal.shadow}" stroke-width="15" stroke-linejoin="round" opacity=".26" filter="url(#${u}f)"/>
    <path d="${body}" fill="${pal.rim}" stroke="${pal.rim}" stroke-width="15" stroke-linejoin="round"/>
    <path d="${body}" fill="${pal.sticker}" stroke="${pal.sticker}" stroke-width="9.5" stroke-linejoin="round"/>
    <path d="${body}" fill="url(#${u}b)" stroke="${pal.edge}" stroke-width="1.2"/>
    <g clip-path="url(#${u}c)">
      ${full ? `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" fill="url(#${u}w)"/>` : ''}${back}
      <rect x="${SX}" y="${Y0}" width="${X1 - SX}" height="${Y1 - Y0}" fill="#FFFFFF" opacity=".14"/>
      ${ground}
      <rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="40" fill="url(#${u}t)"/>
      ${anim ? `<g transform="rotate(20 200 103)"><rect class="it-shine" x="-70" y="-80" width="48" height="370" fill="url(#${u}x)"/></g>` : ''}
    </g>
    <rect x="${X0 + 12}" y="${Y0 + 11}" width="${X1 - X0 - 24}" height="${Y1 - Y0 - 22}" rx="8" fill="none" stroke="${pal.line1 || '#FFFFFF'}" stroke-width="2.2" opacity=".85"/>
    ${full ? `<rect x="${X0 + 14.6}" y="${Y0 + 13.6}" width="${X1 - X0 - 29.2}" height="${Y1 - Y0 - 27.2}" rx="6.5" fill="none" stroke="${pal.line2}" stroke-width="1" opacity=".5"/>` : ''}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${SX}" cy="${n2(48 + i * 21.6)}" r="4.3" fill="${pal.dots || pal.rim}"/><circle cx="${SX - 1.3}" cy="${n2(46.6 + i * 21.6)}" r="1.2" fill="#FFFFFF" opacity=".45"/>`).join('')}
    ${front}
  </g>
</svg>`;
}

// ── ริบบิ้นพาดตั๋ว (ผู้ใช้ 7 ธ.ค. 2026: "โบว์ที่พาดตั๋วใหญ่ ๆ สวย ๆ") — ใช้ร่วมทุกใบ ──
//   แถบเอียงนิด ๆ จากขอบบน (70, 26) ถึงขอบล่าง (58, 180) ตัดพอดีขอบตั๋ว (mask) · ปลายที่เลยขอบเป็นสีเข้ม = อ้อมไปด้านหลังตั๋ว
//   โบว์ของแต่ละธีมผูกที่ (RB.bx0, RB.by0) บนขอบบน ห่วงโผล่เหนือตั๋ว
const RB = (() => {
  const [bx0, by0, bx1, by1] = [70, 26, 58, 180];
  const bl = Math.hypot(bx1 - bx0, by1 - by0), dx = (bx1 - bx0) / bl, dy = (by1 - by0) / bl, nx = -dy, ny = dx;
  const [mx, my] = [(bx0 + bx1) / 2, (by0 + by1) / 2], BH = bl / 2 + 16, BW = 10;
  const at = (k, w) => `${n2(mx + dx * k + nx * w)} ${n2(my + dy * k + ny * w)}`;
  return {
    bx0, by0, mx, my, nx, ny, BW, at,
    line: (w) => `M${at(-BH, w)}L${at(BH, w)}`,
    strip: `M${at(-BH, BW)}L${at(BH, BW)}L${at(BH, -BW)}L${at(-BH, -BW)}Z`,
  };
})();
/** rp: lip สีปลายที่อ้อมหลัง · stops[5] ไล่สีขวางแถบ (ขอบ→กลาง→ขอบ) · edge/edgeW เส้นขอบแถบ · stitch สีเส้นประ (null = ไม่มี) · shine ความทึบแสงกลางแถบ · over ลายบนผ้า (ตัดในแถบ) */
function ribbonSvg(u, full, rp) {
  const { mx, my, nx, ny, BW, line, strip } = RB;
  return {
    defs: `${rp.over ? `<clipPath id="${u}K"><path d="${strip}"/></clipPath>` : ''}<linearGradient id="${u}k" gradientUnits="userSpaceOnUse" x1="${n2(mx - nx * BW)}" y1="${n2(my - ny * BW)}" x2="${n2(mx + nx * BW)}" y2="${n2(my + ny * BW)}">${rp.stops.map((c, i) => `<stop offset="${[0, 0.3, 0.5, 0.72, 1][i]}" stop-color="${c}"/>`).join('')}</linearGradient>`,
    svg: `<path d="${strip}" fill="${rp.lip}" mask="url(#${u}n)"/>
    <g mask="url(#${u}m)"><path d="${strip}" fill="url(#${u}k)"/>${rp.over ? `<g clip-path="url(#${u}K)">${rp.over}</g>` : ''}
      <path d="${line(BW - 0.6)}${line(0.6 - BW)}" stroke="${rp.edge}" stroke-width="${rp.edgeW}" fill="none"/>
      ${full && rp.stitch ? `<path d="${line(BW - 3.2)}${line(3.2 - BW)}" stroke="${rp.stitch}" stroke-width=".9" stroke-dasharray="3 2.4" opacity=".75" fill="none"/>` : ''}
      <path d="${line(-2.4)}" stroke="#FFFFFF" stroke-width="2.4" opacity="${rp.shine}" fill="none"/></g>`,
  };
}

const glint = (x, y, s) => `<path d="M${x} ${y - s}Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y}Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s}Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y}Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z" fill="#FFFFFF"/>`;

// ══ ตั๋วกาช่าสกินขนมหวาน (เหมียวขนมหวานมหัศจรรย์) — ใบแรก ผู้ใช้อนุมัติ 7 ธ.ค. 2026 ══
//   ชมพู · แสงพุ่ง · วงไข่มุกทอง · ริบบิ้นซาตินชมพู + โบว์หัวใจ · อุ้งเท้า · ปุยเมฆ
//   ตรากลาง — ผู้ใช้ 8 ธ.ค. "ตรงกลางวาดให้เป็นสไตล์ของตัวเอง": คัพเค้กวิเศษตามหัวคทา/หมวกของชุด sweet + ริบบิ้นรุ้งวงโคจร + ขนมลอยวน (sweetCupcakeCenter)
//   ดาวทองแบบแรก (7 ธ.ค.) ย้ายไปเป็นตรากลางของตั๋วรุ้งตามที่ผู้ใช้สั่ง (starEmblem · rainbowTicketSvg)
export function sweetTicketSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const [cx, cy] = [190, 102];                        // กลางตรา = กลางช่องระหว่างริบบิ้น (x≈64) กับรอยปรุ (306) — ผู้ใช้ 7 ธ.ค.
  const BOWLINE = '#D9507F';

  // แสงพุ่งจากกลางตรา 18 แฉก
  let rays = '';
  for (let i = 0; i < 18; i++) {
    const a0 = i * 20 * RAD, a1 = (i * 20 + 9) * RAD;
    rays += `M${cx} ${cy}L${n2(cx + Math.cos(a0) * 240)} ${n2(cy + Math.sin(a0) * 240)}L${n2(cx + Math.cos(a1) * 240)} ${n2(cy + Math.sin(a1) * 240)}Z`;
  }
  const puffs = (arr) => arr.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  const CLOUDS = [[30, 180, 13], [47, 173, 13], [65, 177, 12], [83, 172, 13], [102, 177, 12], [119, 181, 10], [256, 181, 9], [272, 173, 12], [290, 176, 11], [309, 182, 9]];

  const halo = starHalo(u, full, cx, cy);   // แผ่นแสง + ลำแสงเรียว + วงไข่มุกทอง

  const rb = ribbonSvg(u, full, { lip: '#B83A74', stops: ['#F27DB5', '#FFC0DC', '#FFD8EA', '#FFBFDB', '#F07AB3'], edge: BOWLINE, edgeW: 1.3, stitch: '#FFFFFF', shine: 0.55 });
  // โบว์ใหญ่ (พิกัดเทียบปมโบว์ ย่อ .85): ห่วงพองสองข้างมีรอยพับ · หางยาวพลิ้วปลายตัดเว้า · ปมผ้า + หัวใจอัญมณีกรอบทอง
  const BOW = `<g transform="translate(${RB.bx0} ${RB.by0 + 1}) rotate(-8) scale(.85)" stroke="${BOWLINE}" stroke-width="2.6" stroke-linejoin="round" filter="url(#${u}d)">
    <path d="M-8 6C-18 30-32 48-40 80L-28 73L-20 86C-12 58 0 36 6 10Z" fill="url(#${u}r)"/>
    <path d="M8 6C20 28 36 46 46 74L33 69L28 83C20 56 6 36-6 10Z" fill="url(#${u}r)"/>
    ${full ? `<path d="M-9 16C-17 34-26 50-31 70M10 16C19 32 28 46 35 62" fill="none" stroke="#E2569A" stroke-width="3.2" stroke-linecap="round" opacity=".3"/>` : ''}
    <path d="M-6-4C-20-38-66-50-72-18C-76 6-44 22-6 6Z" fill="url(#${u}r)"/>
    <path d="M6-4C20-38 66-50 72-18C76 6 44 22 6 6Z" fill="url(#${u}r)"/>
    <path d="M-8-2C-22-22-50-30-58-14C-46-12-26-6-8 3ZM8-2C22-22 50-30 58-14C46-12 26-6 8 3Z" fill="#E2569A" stroke="none" opacity=".3"/>
    <path d="M-7 1C-15-8-25-13-35-13C-27-5-17 1-7 6ZM7 1C15-8 25-13 35-13C27-5 17 1 7 6Z" fill="#B83A74" stroke="none" opacity=".28"/>
    <g fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".85"><path d="M-58-22Q-47-36-34-28.1M34-28.1Q47-36 58-22" stroke-width="4"/><path d="M-68-12Q-68-6-64-2M68-12Q68-6 64-2" stroke-width="2.4"/></g>
    <rect x="-12" y="-13" width="24" height="25" rx="9" fill="url(#${u}r)"/>
    <path d="${heart(0, 0, 11.5)}" fill="#C9861A" stroke="#C9861A" stroke-width="7"/>
    <path d="${heart(0, 0, 11.5)}" fill="url(#${u}h)" stroke="#F7C24A" stroke-width="4"/>
    <clipPath id="${u}Y"><path d="${heart(0, 0, 11.5)}"/></clipPath>
    <path d="M0-4.6L-6 1.6L0 9.4L6 1.6Z" fill="none" stroke="#FFFFFF" stroke-width="1" opacity=".55" clip-path="url(#${u}Y)"/><path d="${heart(0, 0, 11.5)}" fill="none" stroke="#F7C24A" stroke-width="4"/>
    <ellipse cx="-4" cy="-.9" rx="3" ry="1.7" transform="rotate(-30 -4 -.9)" fill="#FFFFFF" stroke="none" opacity=".9"/>
    <g stroke="none">${glint(4.5, -1.3, 2.8)}${glint(-57.1, -30.7, 3.2)}</g>
  </g>`;

  const CENTER = sweetCupcakeCenter(u, full, cx, cy);
  return ticketShell(u, {
    full, anim, label: 'ตั๋วกาช่าสกินขนมหวาน',
    pal: { rim: '#8E3448', shadow: '#7A2B4A', sticker: '#FFF8FB', body: ['#FFD3E7', '#FFC2DD', '#F8B0D3'], edge: '#F6A6CA', line2: '#F49CC3', wash: '#D9BCF5' },
    defs: `<radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="106"><stop offset="0" stop-color="#FFFDF2"/><stop offset=".38" stop-color="#FFF3EE" stop-opacity=".8"/><stop offset="1" stop-color="#FFE6F1" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}y" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="210"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2EF"/><stop offset=".5" stop-color="#FFB2D4"/><stop offset="1" stop-color="#FF84BB"/></linearGradient>
    <radialGradient id="${u}h" cx=".4" cy=".34" r=".72"><stop offset="0" stop-color="#FFF2F9"/><stop offset=".45" stop-color="#FF8CCB"/><stop offset="1" stop-color="#D8358A"/></radialGradient>
    ${rb.defs}
    ${halo.defs}
    ${CENTER.defs}`,
    back: `${full ? `<path d="${rays}" fill="url(#${u}y)"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="106" fill="url(#${u}g)"/>
      ${halo.svg}`,
    ground: full ? `<g fill="#EFBFDD" transform="translate(0 -1.6)">${puffs(CLOUDS)}</g><g fill="#FFFFFF" opacity=".93">${puffs(CLOUDS)}</g>` : '',
    front: `${CENTER.front}
    ${CENTER.sparks}
    ${rb.svg}
    ${BOW}`,
  });
}

// ── ตราดาว (ใช้ร่วม) — ดาวทองเหลี่ยมอัญมณี แบบแรกของใบขนมหวานที่ผู้ใช้อนุมัติ 7 ธ.ค. 2026
//    ผู้ใช้ 8 ธ.ค.: ใบขนมหวานเปลี่ยนตรากลางเป็นคัพเค้ก → "ดวงดาวที่เอาออก ให้เอามาใส่เป็นการ์ดใหม่" = ตั๋วรุ้ง (rainbowTicketSvg)
/** แผ่นแสงหลังตรา + ลำแสงเรียว 5 ทาง (ออกจากซอกแฉกดาว ยาว 1 + สั้นขนาบ 2) + วงขาว + วงไข่มุกทองแบบเหรียญตรา — ใบขนมหวาน/ใบรุ้ง */
function starHalo(u, full, cx, cy) {
  const beams = beamPath(cx, cy, [0, 1, 2, 3, 4].map((k) => -54 + k * 72), [[0, 112, 4.4], [-13, 82, 1.9], [13, 82, 1.9]]);
  return {
    defs: `<radialGradient id="${u}o" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="66"><stop offset="0" stop-color="#FFFDF0" stop-opacity=".95"/><stop offset=".55" stop-color="#FFF1CC" stop-opacity=".6"/><stop offset="1" stop-color="#FFE6F1" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}j" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="112"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".45" stop-color="#FFF4C8" stop-opacity=".85"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient>`,
    svg: `<circle cx="${cx}" cy="${cy}" r="66" fill="url(#${u}o)"/>
      ${full ? `<path d="${beams}" fill="url(#${u}j)"/>
      <circle cx="${cx}" cy="${cy}" r="64" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity=".75"/>
      <circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="#FFD25E" stroke-width="3.3" stroke-linecap="round" stroke-dasharray="0 7.33" opacity=".85"/>
      <circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="0 7.33" opacity=".95"/>` : ''}`,
  };
}

/** ดาวทองเหลี่ยมอัญมณี + วงโคจร (ครึ่งหลังวาดก่อนดาว ครึ่งหน้าวาดทับ) + แสงแฉกกลางดาว · ring = สีฟุ้งของวงโคจร (สี หรือ url(#…) ที่ไล่ในพิกัดวง −84…84) */
function starEmblem(u, full, cx, cy, ring = '#FF9CC8') {
  const orbit = (d) => `<g transform="translate(${cx} ${cy}) rotate(-12)" fill="none" stroke-linecap="round">
    <path d="${d}" stroke="${ring}" stroke-width="5" opacity=".7"/><path d="${d}" stroke="#FFFFFF" stroke-width="1.8" opacity=".95"/>
    ${full ? `<path d="${d}" transform="scale(1.09 1.24)" stroke="#FFFFFF" stroke-width="1" opacity=".55"/>` : ''}</g>`;
  const star = roundStar(cx, cy, 50, 27.5, 0.26);
  // ดาวสง่า (ผู้ใช้ 7 ธ.ค.): เหลี่ยมนูนแบบอัญมณี — แต่ละแฉกแบ่งสองซีก ซีกหนึ่งสว่าง อีกซีกเข้ม + สันกลางแฉก
  const { faceL, faceD, ridge } = facets(cx, cy, Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * RAD, rr = i % 2 ? 27.5 : 50; return [n2(cx + Math.cos(a) * rr), n2(cy + Math.sin(a) * rr)]; }));
  return {
    defs: `<radialGradient id="${u}s" gradientUnits="userSpaceOnUse" cx="${cx - 6}" cy="${cy - 8}" r="58"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".2" stop-color="#FFF4DC"/><stop offset=".46" stop-color="#FFE27C"/><stop offset=".74" stop-color="#FFC93F"/><stop offset="1" stop-color="#F4A031"/></radialGradient>
    <clipPath id="${u}q"><path d="${star}"/></clipPath>`,
    front: `${orbit('M-84 0A84 22 0 0 1 84 0')}
    <path class="it-glow" d="${roundStar(cx, cy, 60, 32)}" fill="#FFE27A" opacity=".55" filter="url(#${u}F)"/>
    <path d="${star}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round" opacity=".85"/>
    <path d="${star}" fill="url(#${u}s)" stroke="#E0852B" stroke-width="4.6" stroke-linejoin="round"/>
    <g clip-path="url(#${u}q)"><path d="${faceL}" fill="#FFFFFF" opacity=".3"/><path d="${faceD}" fill="#F29A2A" opacity=".2"/>
      <path d="${ridge}" stroke="#FFFFFF" stroke-width="1.2" opacity=".55" fill="none"/></g><path d="${star}" fill="none" stroke="#E0852B" stroke-width="4.6" stroke-linejoin="round"/>
    <path d="${roundStar(cx, cy, 43.5, 23.4, 0.26)}" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round" opacity=".7"/>
    <path d="${roundStar(cx, cy, 40.6, 21.8, 0.26)}" fill="none" stroke="#F7B640" stroke-width=".9" stroke-linejoin="round" opacity=".6"/>
    <path d="${roundStar(cx, cy + 1, 22, 12, 0.3)}" fill="#FFF7F2" opacity=".7" filter="url(#${u}f)"/>
    <path d="M${cx - 25} ${cy - 7}Q${cx - 19} ${cy - 19} ${cx - 8} ${cy - 22}" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity=".9"/>
    <g class="it-tw" style="--d:.4s">${flare(cx + 2, cy + 2, 38, 26)}${glint(cx + 2, cy + 2, 11)}</g>
    ${orbit('M84 0A84 22 0 0 1 -84 0')}`,
  };
}

// ══ ตั๋วกาช่ารุ้ง — สุ่มได้ทุกตู้ (ผู้ใช้ 8 ธ.ค. 2026: "ดวงดาวที่เราให้เอาออก ให้เอามาใส่เป็นการ์ดใหม่ มันจะเป็นการ์ดรุ้งที่สามารถสุ่มสกินได้ทุกตู้") ══
//   ตรากลาง = ดาวทองเหลี่ยมอัญมณี (starEmblem — ดาวเดิมของใบขนมหวาน) แต่วงโคจรไล่สีรุ้ง · แผ่นแสง + วงไข่มุกทอง (starHalo)
//   พื้นรุ้งพาสเทลไล่เฉียง + แสงพุ่งสลับหกสีรุ้ง (ตามภาพตัวอย่างที่ผู้ใช้ส่ง) · ปุยเมฆ · อุ้งเท้าพาสเทล · ประกายหลายสี
//   ขอบม่วงลาเวนเดอร์ ขอบสติกเกอร์ขาว · ริบบิ้นไล่สีรุ้งตามยาว · โบว์ซาตินมุกสองชั้น (ห่วงใหญ่ + ห่วงเล็กซ้อน) ปมโอปอลกรอบทอง
export function rainbowTicketSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const [cx, cy] = [190, 102];
  const LINE = '#9A6ACB';
  const RAY = ['#FF9ECF', '#FFC48A', '#FFE76E', '#86E6BE', '#86C8FF', '#BDA2FF'];   // แสงพุ่ง (เข้มกว่าพื้นนิด ให้เห็นเป็นลำ)

  // แสงพุ่ง 18 แฉก สลับหกสีรุ้ง (ช่องว่างระหว่างลำ = พื้นรุ้ง)
  const rays = ['', '', '', '', '', ''];
  for (let i = 0; i < 18; i++) {
    const a0 = (i * 20 - 5) * RAD, a1 = (i * 20 + 5) * RAD;
    rays[i % 6] += `M${cx} ${cy}L${n2(cx + Math.cos(a0) * 240)} ${n2(cy + Math.sin(a0) * 240)}L${n2(cx + Math.cos(a1) * 240)} ${n2(cy + Math.sin(a1) * 240)}Z`;
  }
  const puffs = [[30, 180, 13], [47, 173, 13], [65, 177, 12], [83, 172, 13], [102, 177, 12], [119, 181, 10], [256, 181, 9], [272, 173, 12], [290, 176, 11], [309, 182, 9]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');

  const halo = starHalo(u, full, cx, cy);
  const star = starEmblem(u, full, cx, cy, `url(#${u}a)`);
  const rb = ribbonSvg(u, full, { lip: '#7E5BB8', stops: ['#FFB3D9', '#FFE9A0', '#B9F2D6', '#AEDCFF', '#D6C2FF'], edge: LINE, edgeW: 1.2, stitch: '#FFFFFF', shine: 0.55 });
  // โบว์ซาตินมุกสองชั้น: ห่วงใหญ่ไล่ขาว-ชมพู-ม่วง-ฟ้า (ประกายมุก) + ห่วงเล็กซ้อนชมพูอ่อน · หางตัด V · ปมโอปอลกรอบทอง
  const BOW = `<g transform="translate(${RB.bx0} ${RB.by0 + 1}) rotate(-8) scale(.85)" stroke="${LINE}" stroke-width="2.4" stroke-linejoin="round" filter="url(#${u}d)">
    <path d="M-7 6C-16 28-27 52-37 80L-26 74L-20 87C-12 60-1 36 6 10Z" fill="url(#${u}r)"/>
    <path d="M7 6C17 28 30 50 42 76L30 71L26 84C18 58 6 36-6 10Z" fill="url(#${u}r)"/>
    ${full ? `<path d="M-9 16C-17 34-25 52-30 70M10 16C18 32 27 48 34 63" fill="none" stroke="#B48BE6" stroke-width="3" stroke-linecap="round" opacity=".3"/>` : ''}
    <path d="M-6-3C-18-38-64-52-76-22C-84 0-52 20-6 6Z" fill="url(#${u}r)"/>
    <path d="M6-3C18-38 64-52 76-22C84 0 52 20 6 6Z" fill="url(#${u}r)"/>
    <path d="M-6-2C-12-27-38-37-50-19C-56-6-36 8-6 5Z" fill="url(#${u}v)"/>
    <path d="M6-2C12-27 38-37 50-19C56-6 36 8 6 5Z" fill="url(#${u}v)"/>
    <path d="M-7 1C-14-10-26-16-38-15C-30-6-18 0-7 5ZM7 1C14-10 26-16 38-15C30-6 18 0 7 5Z" fill="#B48BE6" stroke="none" opacity=".25"/>
    <g fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".9"><path d="M-63.9-30.8Q-50.9-37.1-38.8-31.7M38.8-31.7Q50.9-37.1 63.9-30.8" stroke-width="3.6"/><path d="M-40.5-23Q-33.6-26.1-26.5-23M26.5-23Q33.6-26.1 40.5-23" stroke-width="2.4"/><path d="M-73-14Q-72.6-6.4-67.5-2.7M73-14Q72.6-6.4 67.5-2.7" stroke-width="2.2"/></g>
    <rect x="-12" y="-13" width="24" height="25" rx="9" fill="url(#${u}v)"/>
    <circle r="9.6" fill="none" stroke="#B9801C" stroke-width="6.4"/><circle r="9.6" fill="none" stroke="#FFD34A" stroke-width="3.6"/>
    <circle r="7.8" fill="url(#${u}h)" stroke="none"/>
    <path d="M-5.6 2.4Q0-3.6 5.6 2.4" fill="none" stroke="#FF9ECF" stroke-width="1.2" opacity=".55"/><path d="M-4.4 5Q0 .8 4.4 5" fill="none" stroke="#86C8FF" stroke-width="1.1" opacity=".55"/>
    <ellipse cx="-3" cy="-3.4" rx="2.8" ry="1.6" transform="rotate(-30 -3 -3.4)" fill="#FFFFFF" stroke="none" opacity=".95"/>
    <g stroke="none">${glint(4, -2.8, 2.8)}${glint(-60.4, -32.1, 3.2)}</g>
  </g>`;

  return ticketShell(u, {
    full, anim, label: 'ตั๋วกาช่ารุ้ง',
    pal: { rim: '#7E5BB8', shadow: '#5B3F8C', sticker: '#FFFFFF', body: ['#FFE6F2', '#EAF2FF', '#E9E0FF'], edge: '#E1CCF7', line2: '#C9B2F2', wash: '#C9E8FF', dots: '#A68AE0' },
    defs: `<linearGradient id="${u}R" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#FFD6EB"/><stop offset=".2" stop-color="#FFE4CC"/><stop offset=".4" stop-color="#FFF5C4"/><stop offset=".6" stop-color="#D6F6E6"/><stop offset=".8" stop-color="#D3EAFF"/><stop offset="1" stop-color="#E6DAFF"/></linearGradient>
    <linearGradient id="${u}a" gradientUnits="userSpaceOnUse" x1="-84" y1="0" x2="84" y2="0"><stop offset="0" stop-color="#FF7EBF"/><stop offset=".2" stop-color="#FFB066"/><stop offset=".4" stop-color="#FFD84A"/><stop offset=".6" stop-color="#5FD9A8"/><stop offset=".8" stop-color="#62B5FF"/><stop offset="1" stop-color="#A98BFF"/></linearGradient>
    <radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="104"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".4" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFD9EE"/><stop offset=".68" stop-color="#E3D5FF"/><stop offset="1" stop-color="#CBE7FF"/></linearGradient>
    <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFE3F2"/><stop offset="1" stop-color="#FFC9E5"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".28" stop-color="#FFE3F3"/><stop offset=".5" stop-color="#D8F7EA"/><stop offset=".72" stop-color="#D2E8FF"/><stop offset="1" stop-color="#C9B5FF"/></radialGradient>
    ${rb.defs}
    ${halo.defs}
    ${star.defs}`,
    back: `<rect x="18" y="26" width="364" height="154" fill="url(#${u}R)"/>
      ${full ? rays.map((d, i) => `<path d="${d}" fill="${RAY[i]}" opacity=".34"/>`).join('') : ''}
      <circle cx="${cx}" cy="${cy}" r="104" fill="url(#${u}g)"/>
      ${halo.svg}`,
    ground: full ? `<g fill="#E4D2F7" transform="translate(0 -1.6)">${puffs}</g><g fill="#FFFFFF" opacity=".95">${puffs}</g>` : '',
    front: `${star.front}
    ${sparkle(146, 58, 10, '#FFD84A', 0)}${sparkle(254, 48, 8.5, '#FF9ECF', 0.9)}${sparkle(276, 130, 9.5, '#86C8FF', 1.5)}
    ${full ? `${sparkle(122, 128, 9, '#FFD84A', 0.6)}${sparkle(168, 156, 7, '#BDA2FF', 1.2)}${sparkle(234, 74, 4, '#FFFFFF', 0.3)}${sparkle(38, 128, 5, '#86E6BE', 1.8)}${sparkle(100, 106, 5, '#FFD84A', 2.1)}
    ${sparkle(340, 50, 9, '#FFD84A', 0.2)}${sparkle(328, 80, 5.5, '#BDA2FF', 1.1)}${sparkle(362, 98, 3.6, '#FF9ECF', 1.6)}
    ${paw(112, 154, 1.2, '#C7A3F0', '#7B4FB8', -12)}${paw(346, 142, 1.12, '#9FD4FF', '#4C8FD9', 10)}` : ''}
    ${rb.svg}
    ${BOW}`,
  });
}

/**
 * ตรากลางแบบคัพเค้ก (ผู้ใช้ 8 ธ.ค. "ตรงกลางวาดให้เป็นสไตล์ของตัวเอง") — ภาษาดีไซน์ชุด sweet ใน cat2.js:
 *   หัวคทาคัพเค้ก (swStaffDraw/swCupcake) + มงกุฎทองจิ๋วแบบหมวกคัพเค้ก (swCrown) + หัวใจคริสตัลฟ้ากรอบทองหน้าถ้วย (swGem)
 *   ถ้วยกระดาษจีบลายม่วงอ่อน-ขาว ขอบทอง · ครีมชมพูบาร์บี้สามชั้นไหลย้อย ลายริ้ววน · เม็ดสายรุ้ง · เชอร์รี่
 *   ริบบิ้นรุ้งวงโคจร (sweetRibbon — ครึ่งหลังอยู่หลังคัพเค้ก) · ขนมลอยวน (sweetOrbit): โดนัท ลูกอมห่อ อมยิ้ม มาการองมิ้นต์ · หัวใจลอย
 *   สีจาก SW ใน cat2.js · เส้นขอบชมพูพลัม (ชุดนี้ห้ามเงาน้ำตาล/ดำ)
 */
function sweetCupcakeCenter(u, full, cx, cy) {
  const L = '#C4588E';                                   // ผู้ใช้ 8 ธ.ค. "ลดความเข้มของสีบนคัพเค้กหน่อย" → เส้น ครีม ริ้ว เชอร์รี่ อ่อนลงจากชมพูบาร์บี้เต็ม
  const P = (a, b) => `${n2(a)} ${n2(b)}`;
  const hs = (n) => { const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return v - Math.floor(v); };   // สุ่มคงที่ (ภาพเดิมทุกครั้ง)
  const SPR = ['#FF008C', '#43CFFF', '#FFDF3D', '#3FDDB6', '#B486FF', '#FF9C52', '#FFFFFF'];
  const RAINBOW = ['#FF51B0', '#FFE05C', '#6EEFC6', '#7ECFFF', '#BE9CFF'];
  const r = 33, x = cx, y = cy + 12, h = r * 0.95;       // y = ขอบบนถ้วย · r = ครึ่งความกว้างถ้วย
  const circ = (X, Y, R) => `M${P(X + R, Y)}A${n2(R)} ${n2(R)} 0 1 0 ${P(X - R, Y)}A${n2(R)} ${n2(R)} 0 1 0 ${P(X + R, Y)}Z`;
  /** หัวใจอวบแบบ swHeartP (กลาง X,Y · ปลายแหลมล่าง Y+R) */
  const hp = (X, Y, R) => `M${P(X, Y + R)}C${P(X - R * 0.35, Y + R * 0.7)} ${P(X - R * 1.25, Y + R * 0.25)} ${P(X - R * 1.15, Y - R * 0.35)}C${P(X - R * 1.05, Y - R * 1.05)} ${P(X - R * 0.2, Y - R * 1.1)} ${P(X, Y - R * 0.45)}C${P(X + R * 0.2, Y - R * 1.1)} ${P(X + R * 1.05, Y - R * 1.05)} ${P(X + R * 1.15, Y - R * 0.35)}C${P(X + R * 1.25, Y + R * 0.25)} ${P(X + R * 0.35, Y + R * 0.7)} ${P(X, Y + R)}Z`;

  // ── ถ้วยกระดาษจีบ (ลายทางม่วงอ่อนสลับขาว) + ขอบทอง
  const CUP = `M${P(x - r, y)}L${P(x + r, y)}L${P(x + r * 0.74, y + h)}Q${P(x, y + h * 1.12)} ${P(x - r * 0.74, y + h)}Z`;
  let pleats = '';
  for (let i = 0; i < 9; i += 2) {
    const [a0, a1] = [i / 9, (i + 1) / 9];
    pleats += `M${P(x - r + 2 * r * a0, y - 2)}L${P(x - r + 2 * r * a1, y - 2)}L${P(x - r * 0.74 + 1.48 * r * a1, y + h * 1.2)}L${P(x - r * 0.74 + 1.48 * r * a0, y + h * 1.2)}Z`;
  }
  const CUPSVG = `<path d="${CUP}" fill="#FFFFFF"/>
    <g clip-path="url(#${u}P)"><path d="${pleats}" fill="#D8C1FF"/><rect x="${n2(x - r - 2)}" y="${n2(y - 4)}" width="${n2(2 * r + 4)}" height="${n2(h * 1.3)}" fill="url(#${u}p)"/></g>
    <path d="${CUP}" fill="none" stroke="${L}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="${n2(x - r * 0.99)}" y="${n2(y + r * 0.07)}" width="${n2(r * 1.98)}" height="${n2(r * 0.2)}" rx="${n2(r * 0.1)}" fill="url(#${u}G)" stroke="${L}" stroke-width="1.1"/>`;   // ขอบทองต่ำลงนิด ให้เห็นเป็นแถบระหว่างหยดครีม

  // ── ครีม: ฐานไหลย้อยเป็นหยด (ยาวไม่เท่ากัน) + สองชั้นวงรี + ยอดม้วน — ทุกชั้นมีริ้วชมพูเข้มวน + ไฮไลต์
  const [by, brx, bry] = [y - r * 0.08, r * 1.16, r * 0.42];
  const DRIPS = [[-0.8, 0.3], [-0.5, 0.52], [-0.18, 0.34], [0.14, 0.6], [0.46, 0.38], [0.78, 0.48]];
  let base = `M${P(x - brx, by)}A${n2(brx)} ${n2(bry)} 0 0 1 ${P(x + brx, by)}`;
  for (let i = 0; i <= 60; i++) {
    const v = 1 - (2 * i) / 60;
    let d = 0;
    for (const [du, dl] of DRIPS) { const q = (v - du) / 0.12; if (Math.abs(q) < 1) d = Math.max(d, dl * Math.sqrt(1 - q * q)); }
    base += `L${P(x + brx * v, by + bry * 0.5 * Math.sqrt(Math.max(0, 1 - v * v)) + r * d * 0.5)}`;
  }
  base += 'Z';
  const ell = (ey, rx, ry) => `M${P(x - rx, ey)}A${n2(rx)} ${n2(ry)} 0 0 1 ${P(x + rx, ey)}A${n2(rx)} ${n2(ry)} 0 0 1 ${P(x - rx, ey)}Z`;
  const PEAK = `M${P(x - r * 0.3, y - r * 1.02)}C${P(x - r * 0.3, y - r * 1.32)} ${P(x + r * 0.02, y - r * 1.34)} ${P(x + r * 0.14, y - r * 1.5)}C${P(x + r * 0.3, y - r * 1.3)} ${P(x + r * 0.36, y - r * 1.1)} ${P(x + r * 0.3, y - r * 1.02)}Z`;
  const TIERS = [[base, by - bry, by + r * 0.5], [ell(y - r * 0.5, r * 0.88, r * 0.34), y - r * 0.84, y - r * 0.16], [ell(y - r * 0.86, r * 0.6, r * 0.29), y - r * 1.15, y - r * 0.57], [PEAK, y - r * 1.5, y - r * 1.02]];
  const CREAM = TIERS.map(([d, y0, y1], i) => `<path d="${d}" fill="url(#${u}C)" stroke="${L}" stroke-width="2.6" stroke-linejoin="round" paint-order="stroke"/>
    <g clip-path="url(#${u}T${i})" fill="none" stroke-linecap="round"><path d="M${P(x - r * 0.9, y0 + (y1 - y0) * 0.55)}Q${P(x, y1 + r * 0.05)} ${P(x + r * 0.9, y0 + (y1 - y0) * 0.45)}" stroke="#FF7DBF" stroke-width="${n2(r * 0.09)}" opacity=".5"/>
      <path d="M${P(x - r * 0.55, y0 + (y1 - y0) * 0.3)}Q${P(x - r * 0.2, y0 + (y1 - y0) * 0.12)} ${P(x + r * 0.05, y0 + (y1 - y0) * 0.2)}" stroke="#FFFFFF" stroke-width="${n2(r * 0.08)}" opacity=".9"/></g>`).join('\n    ');
  let spr = '';
  for (let i = 0; i < 14; i++) {
    const v = hs(i * 17 + 4), w = hs(i * 13 + 1) * 2 - 1, a = hs(i * 5 + 2) * Math.PI;
    const px = x + w * r * (0.95 - v * 0.45), py = y - r * 0.1 - v * r * 1.0, dx = Math.cos(a) * r * 0.08, dy = Math.sin(a) * r * 0.08;
    spr += `<path d="M${P(px - dx, py - dy)}L${P(px + dx, py + dy)}" stroke="${SPR[i % 7]}"/>`;
  }

  // ── มงกุฎทองจิ๋วเอียงบนครีม (swCrown — แบบหมวกคัพเค้กของชุด) · ยอดลูกทอง · หัวใจชมพูกลาง
  const cs = r * 0.28;
  const CROWN = `<g transform="translate(${P(x + r * 0.7, y - r * 0.66)}) rotate(24)" stroke-linejoin="round">
    <path d="M${P(-cs, 0)}L${P(-cs * 1.12, -cs * 1.05)}L${P(-cs * 0.5, -cs * 0.55)}L${P(0, -cs * 1.3)}L${P(cs * 0.5, -cs * 0.55)}L${P(cs * 1.12, -cs * 1.05)}L${P(cs, 0)}Q${P(0, cs * 0.2)} ${P(-cs, 0)}Z" fill="url(#${u}G)" stroke="${L}" stroke-width="1.1"/>
    <g fill="#FFF4B8" stroke="${L}" stroke-width=".8">${[[-1.12, -1.05], [0, -1.3], [1.12, -1.05]].map(([a, b]) => `<circle cx="${n2(a * cs)}" cy="${n2(b * cs - cs * 0.08)}" r="${n2(cs * 0.2)}"/>`).join('')}</g>
    <path d="${hp(0, -cs * 0.42, cs * 0.3)}" fill="url(#${u}H)"/>
  </g>`;

  // ── เชอร์รี่เงา ก้านเขียว ใบเล็ก (swCherry)
  const [chx, chy, cr] = [x + r * 0.06, y - r * 1.36, r * 0.27];
  const CHERRY = `<path d="M${P(chx + cr * 0.05, chy - cr * 0.7)}Q${P(chx + cr * 0.15, chy - cr * 1.6)} ${P(chx + cr * 0.85, chy - cr * 1.95)}" fill="none" stroke="#3E9A4A" stroke-width="${n2(Math.max(1.6, cr * 0.2))}" stroke-linecap="round"/>
    <path d="M${P(chx + cr * 0.5, chy - cr * 1.72)}Q${P(chx + cr * 0.95, chy - cr * 2.35)} ${P(chx + cr * 1.6, chy - cr * 1.98)}Q${P(chx + cr * 1.05, chy - cr * 1.5)} ${P(chx + cr * 0.5, chy - cr * 1.72)}Z" fill="url(#${u}l)" stroke="#2F8A3C" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M${P(chx, chy - cr * 0.72)}C${P(chx - cr * 0.5, chy - cr * 1.05)} ${P(chx - cr * 1.08, chy - cr * 0.5)} ${P(chx - cr * 0.98, chy + cr * 0.15)}C${P(chx - cr * 0.9, chy + cr * 0.88)} ${P(chx + cr * 0.9, chy + cr * 0.88)} ${P(chx + cr * 0.98, chy + cr * 0.15)}C${P(chx + cr * 1.08, chy - cr * 0.5)} ${P(chx + cr * 0.5, chy - cr * 1.05)} ${P(chx, chy - cr * 0.72)}Z" fill="url(#${u}e)" stroke="${L}" stroke-width="1.1"/>
    <ellipse cx="${n2(chx - cr * 0.42)}" cy="${n2(chy - cr * 0.22)}" rx="${n2(cr * 0.2)}" ry="${n2(cr * 0.32)}" transform="rotate(29 ${P(chx - cr * 0.42, chy - cr * 0.22)})" fill="#FFFFFF" opacity=".92"/>`;

  // ── หัวใจคริสตัลฟ้ากรอบทองหน้าถ้วย (swGem บนหัวคทา) · เหลี่ยมสว่าง-มืดสลับ
  const [gx, gy, gr] = [x, y + r * 0.47, r * 0.25];
  const wedges = ['', ''];
  for (let i = 0; i < 10; i++) {
    const [a0, a1] = [(i / 10) * 2 * Math.PI, ((i + 1) / 10) * 2 * Math.PI], oy = gy - gr * 0.12;
    wedges[i % 2] += `M${P(gx, oy)}L${P(gx + Math.cos(a0) * gr * 2, oy + Math.sin(a0) * gr * 2)}L${P(gx + Math.cos(a1) * gr * 2, oy + Math.sin(a1) * gr * 2)}Z`;
  }
  const GEM = `<path d="${hp(gx, gy + gr * 0.04, gr * 1.3)}" fill="url(#${u}G)" stroke="${L}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="${hp(gx, gy, gr)}" fill="url(#${u}i)"/>
    <g clip-path="url(#${u}I)"><path d="${wedges[1]}" fill="#FFFFFF" opacity=".22"/><path d="${wedges[0]}" fill="#1E5FA0" opacity=".14"/><path d="${hp(gx, gy - gr * 0.1, gr * 0.48)}" fill="#FFFFFF" opacity=".25"/></g>
    <path d="${hp(gx, gy, gr)}" fill="none" stroke="${L}" stroke-width=".9" stroke-linejoin="round"/>
    <ellipse cx="${n2(gx - gr * 0.5)}" cy="${n2(gy - gr * 0.42)}" rx="${n2(gr * 0.26)}" ry="${n2(gr * 0.14)}" transform="rotate(-40 ${P(gx - gr * 0.5, gy - gr * 0.42)})" fill="#FFFFFF" opacity=".95"/>`;

  // ── ริบบิ้นรุ้งวงโคจร (sweetRibbon): แถบห้าสีขอบขาว วงรีเอียง · ครึ่งหลังวาดก่อนคัพเค้ก ครึ่งหน้าวาดทับ
  //    ด้านหน้าผ่านใต้ก้นถ้วย ด้านหลังสูงหลังถ้วย (กฎชุดข้อ 8: เอฟเฟกต์ห้ามพาดทับชิ้นหลัก — หัวใจคริสตัลหน้าถ้วยต้องเห็นเต็ม)
  const [OX, OY, ORX, ORY, TILT] = [cx, cy + 32, 96, 20, -6];
  const orbit = (back) => {
    const arc = (rx, ry) => (back ? `M${-rx} 0A${rx} ${ry} 0 0 1 ${rx} 0` : `M${rx} 0A${rx} ${ry} 0 0 1 ${-rx} 0`);
    return `<g transform="translate(${OX} ${OY}) rotate(${TILT})" fill="none"${back ? ' opacity=".85"' : ''}>
      ${RAINBOW.map((c, i) => `<path d="${arc(ORX - 4 + i * 2, ORY - 4 + i * 2)}" stroke="${c}" stroke-width="2.4"/>`).join('')}
      <path d="${arc(ORX - 5.4, ORY - 5.4)}${arc(ORX + 5.4, ORY + 5.4)}" stroke="#FFFFFF" stroke-width="1.1"/>
      ${full ? `<path d="${arc(ORX, ORY)}" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" stroke-dasharray="5 11" opacity=".6"/>` : ''}
    </g>`;
  };

  // ── ขนมลอยวน (sweetOrbit) — วางบนวงโคจร: หน้า = โดนัท ลูกอมห่อ · หลัง (โผล่พ้นคัพเค้ก) = อมยิ้ม มาการองมิ้นต์
  const donut = (X, Y, s, rot) => {
    let ic = '';
    for (let i = 0; i < 12; i++) {
      const [a0, am, a1] = [(i / 12) * 2 * Math.PI, ((i + 0.5) / 12) * 2 * Math.PI, ((i + 1) / 12) * 2 * Math.PI];
      ic += `${i ? '' : `M${P(X + Math.cos(a0) * s * 0.8, Y + Math.sin(a0) * s * 0.8)}`}Q${P(X + Math.cos(am) * s * 0.98, Y + Math.sin(am) * s * 0.98)} ${P(X + Math.cos(a1) * s * 0.8, Y + Math.sin(a1) * s * 0.8)}`;
    }
    let sp = '';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * 2 * Math.PI + 0.5, rr = s * (i % 2 ? 0.52 : 0.68), b = a + 1.2;
      sp += `<path d="M${P(X + Math.cos(a) * rr - Math.cos(b) * s * 0.09, Y + Math.sin(a) * rr - Math.sin(b) * s * 0.09)}L${P(X + Math.cos(a) * rr + Math.cos(b) * s * 0.09, Y + Math.sin(a) * rr + Math.sin(b) * s * 0.09)}" stroke="${SPR[i]}"/>`;
    }
    return `<g transform="rotate(${rot} ${P(X, Y)})">
      <path d="${circ(X, Y, s)}${circ(X, Y, s * 0.3)}" fill-rule="evenodd" fill="url(#${u}D)" stroke="${L}" stroke-width="1"/>
      <path d="${ic}Z${circ(X, Y, s * 0.36)}" fill-rule="evenodd" fill="url(#${u}C)"/>
      <g stroke-width="${n2(s * 0.12)}" stroke-linecap="round">${sp}</g>
      <path d="M${P(X - s * 0.62, Y - s * 0.22)}Q${P(X - s * 0.5, Y - s * 0.58)} ${P(X - s * 0.16, Y - s * 0.66)}" fill="none" stroke="#FFFFFF" stroke-width="${n2(s * 0.12)}" stroke-linecap="round" opacity=".85"/>
    </g>`;
  };
  const candy = (X, Y, s, rot) => `<g transform="translate(${P(X, Y)}) rotate(${rot})" stroke="${L}" stroke-width=".9" stroke-linejoin="round">
      <path d="M${P(-s * 0.5, 0)}L${P(-s * 1.3, -s * 0.6)}Q${P(-s * 1.12, 0)} ${P(-s * 1.3, s * 0.6)}ZM${P(s * 0.5, 0)}L${P(s * 1.3, -s * 0.6)}Q${P(s * 1.12, 0)} ${P(s * 1.3, s * 0.6)}Z" fill="#9AF5DE"/>
      <path d="M${P(-s * 0.7, -s * 0.2)}L${P(-s * 1.12, -s * 0.36)}M${P(-s * 0.7, s * 0.2)}L${P(-s * 1.12, s * 0.36)}M${P(s * 0.7, -s * 0.2)}L${P(s * 1.12, -s * 0.36)}M${P(s * 0.7, s * 0.2)}L${P(s * 1.12, s * 0.36)}" stroke="#2CB894" stroke-width=".8" opacity=".7"/>
      <ellipse rx="${n2(s * 0.7)}" ry="${n2(s * 0.56)}" fill="url(#${u}H)" stroke="none"/>
      <clipPath id="${u}Q"><ellipse rx="${n2(s * 0.7)}" ry="${n2(s * 0.56)}"/></clipPath>
      <path d="M${P(-s * 0.32, -s * 0.5)}Q${P(-s * 0.02, 0)} ${P(-s * 0.32, s * 0.5)}M${P(s * 0.14, -s * 0.55)}Q${P(s * 0.44, 0)} ${P(s * 0.14, s * 0.55)}" fill="none" stroke="#FFFFFF" stroke-width="${n2(s * 0.16)}" stroke-linecap="round" clip-path="url(#${u}Q)"/>
      <ellipse rx="${n2(s * 0.7)}" ry="${n2(s * 0.56)}" fill="none"/>
      <ellipse cx="${n2(-s * 0.3)}" cy="${n2(-s * 0.26)}" rx="${n2(s * 0.16)}" ry="${n2(s * 0.09)}" transform="rotate(-25 ${P(-s * 0.3, -s * 0.26)})" fill="#FFFFFF" stroke="none" opacity=".9"/>
    </g>`;
  const lolly = (X, Y, s, rot) => {
    let sw = '';
    for (let i = 0; i <= 36; i++) { const t = i / 36, a = t * 2.4 * 2 * Math.PI, rr = s * 0.86 * t; sw += `${i ? 'L' : 'M'}${P(Math.cos(a) * rr, Math.sin(a) * rr)}`; }
    return `<g transform="translate(${P(X, Y)}) rotate(${rot})">
      <path d="M0 ${n2(s * 0.8)}L0 ${n2(s * 2.2)}" stroke="${L}" stroke-width="${n2(s * 0.26 + 1.8)}" stroke-linecap="round"/><path d="M0 ${n2(s * 0.8)}L0 ${n2(s * 2.2)}" stroke="#FFFFFF" stroke-width="${n2(s * 0.26)}" stroke-linecap="round"/>
      <circle r="${s}" fill="#FFFFFF" stroke="${L}" stroke-width="1"/>
      <path d="${sw}" fill="none" stroke="#FF51B0" stroke-width="${n2(s * 0.24)}" stroke-linecap="round"/>
      <ellipse cx="${n2(-s * 0.4)}" cy="${n2(-s * 0.42)}" rx="${n2(s * 0.22)}" ry="${n2(s * 0.12)}" transform="rotate(-40 ${P(-s * 0.4, -s * 0.42)})" fill="#FFFFFF" opacity=".9"/>
    </g>`;
  };
  const macaron = (X, Y, s, rot) => `<g transform="translate(${P(X, Y)}) rotate(${rot}) scale(${s})" stroke="#2CB894" stroke-width=".9" stroke-linejoin="round">
      <path d="M-10.2 2.6L10.2 2.6C10.2 7.2 5.8 8.8 0 8.8C-5.8 8.8-10.2 7.2-10.2 2.6Z" fill="url(#${u}M)"/>
      <path d="M-9.6-.2Q0 1.6 9.6-.2L9.6 2.8Q0 4.6-9.6 2.8Z" fill="#FFF0F7" stroke="#F2B7D3" stroke-width=".6"/>
      <path d="M-10.6-.6C-10.6-7.6-5.6-9.8 0-9.8C5.6-9.8 10.6-7.6 10.6-.6Z" fill="url(#${u}M)"/>
      <path d="M-10.2-1.4L10.2-1.4M-9.8 3.6L9.8 3.6" stroke-width="1.6" stroke-dasharray=".9 1.1" opacity=".45"/>
      <path d="M-6-5.4Q-2-7.8 3.4-7" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>
    </g>`;
  // จุดบนวงโคจร (มุม θ องศา: 0 = ขวา, 90 = หน้าล่าง)
  const on = (th) => { const a = th * RAD, X = Math.cos(a) * ORX, Y = Math.sin(a) * ORY, k = TILT * RAD; return [OX + X * Math.cos(k) - Y * Math.sin(k), OY + X * Math.sin(k) + Y * Math.cos(k)]; };
  const fh = (X, Y, R, d) => `<g class="it-tw" style="--d:${d}s"><path d="${hp(X, Y, R)}" fill="#FF77C1" stroke="#FFFFFF" stroke-width="1.3" stroke-linejoin="round"/><ellipse cx="${n2(X - R * 0.45)}" cy="${n2(Y - R * 0.4)}" rx="${n2(R * 0.24)}" ry="${n2(R * 0.14)}" transform="rotate(-40 ${P(X - R * 0.45, Y - R * 0.4)})" fill="#FFFFFF" opacity=".9"/></g>`;

  return {
    defs: `<linearGradient id="${u}C" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE6F3"/><stop offset=".5" stop-color="#FFA6D4"/><stop offset="1" stop-color="#FF84C2"/></linearGradient>
    <linearGradient id="${u}G" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7CF"/><stop offset=".5" stop-color="#FFD34A"/><stop offset="1" stop-color="#E0960F"/></linearGradient>
    <linearGradient id="${u}p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#825AAA" stop-opacity=".18"/><stop offset=".32" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".62" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#825AAA" stop-opacity=".2"/></linearGradient>
    <radialGradient id="${u}H" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFF2F8"/><stop offset=".32" stop-color="#FF9CD0"/><stop offset=".7" stop-color="#FF6DB9"/><stop offset="1" stop-color="#FF4AA6"/></radialGradient>
    <radialGradient id="${u}i" cx=".32" cy=".3" r=".9"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".32" stop-color="#EEF9FF"/><stop offset=".7" stop-color="#A8E4FF"/><stop offset="1" stop-color="#64C5F8"/></radialGradient>
    <radialGradient id="${u}e" cx=".32" cy=".32" r=".8"><stop offset="0" stop-color="#FFB3C3"/><stop offset=".45" stop-color="#FF5074"/><stop offset="1" stop-color="#D42A52"/></radialGradient>
    <linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D4FAA8"/><stop offset=".5" stop-color="#72D86C"/><stop offset="1" stop-color="#34A447"/></linearGradient>
    <radialGradient id="${u}D" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFE7BE"/><stop offset=".6" stop-color="#F2B66A"/><stop offset="1" stop-color="#D58E45"/></radialGradient>
    <linearGradient id="${u}M" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAFFF9"/><stop offset=".6" stop-color="#9AF5DE"/><stop offset="1" stop-color="#52DDBA"/></linearGradient>
    <clipPath id="${u}P"><path d="${CUP}"/></clipPath><clipPath id="${u}I"><path d="${hp(gx, gy, gr)}"/></clipPath>
    <clipPath id="${u}U">${TIERS.map(([d]) => `<path d="${d}"/>`).join('')}</clipPath>
    ${TIERS.map(([d], i) => `<clipPath id="${u}T${i}"><path d="${d}"/></clipPath>`).join('')}`,
    front: `<ellipse class="it-glow" cx="${cx}" cy="${cy}" rx="52" ry="58" fill="#FFE27A" opacity=".5" filter="url(#${u}F)"/>
    ${orbit(true)}
    ${full ? `${lolly(...on(235), 7.4, -18)}${macaron(...on(315), 0.8, 14)}` : ''}
    ${CUPSVG}
    ${CREAM}
    ${full ? `<g clip-path="url(#${u}U)" stroke-width="${n2(Math.max(1.2, r * 0.07))}" stroke-linecap="round">${spr}</g>` : ''}
    ${CROWN}
    ${CHERRY}
    ${GEM}
    <g class="it-tw" style="--d:.4s">${glint(n2(gx + gr * 0.63), n2(gy - gr * 0.44), 3)}</g>
    ${orbit(false)}
    ${donut(...on(155), 10.5, -20)}${candy(...on(20), 9, 18)}`,
    sparks: `${sparkle(146, 56, 10, '#FFE27A', 0)}${sparkle(252, 48, 8.5, '#FFE27A', 0.9)}${sparkle(292, 101, 7, '#FFE27A', 1.5)}
    ${full ? `${fh(230, 64, 4.4, 0.7)}${fh(124, 84, 3.4, 1.9)}
    ${sparkle(160, 170, 6, '#FFE27A', 0.6)}${sparkle(238, 167, 5.5, '#FFE27A', 1.2)}${sparkle(214, 40, 4, '#FFFFFF', 0.3)}${sparkle(38, 128, 5, '#C9A3F2', 1.8)}${sparkle(100, 106, 5, '#FFE27A', 2.1)}
    ${sparkle(340, 50, 9, '#FFE27A', 0.2)}${sparkle(328, 80, 5.5, '#C9A3F2', 1.1)}${sparkle(362, 98, 3.6, '#FF9CC8', 1.6)}
    ${paw(283, 72, 1, '#C7A3F0', '#7B4FB8', 12)}${paw(346, 142, 1.12, '#FF9CCB', '#C2457E', 10)}` : ''}`,
  };
}

/** เหลี่ยมนูนของดาว: แต่ละแฉก (จุดคู่) แบ่งสองซีกจากกลาง — faceL ซีกสว่าง · faceD ซีกเข้ม · ridge สันกลางแฉก (pts สลับ ปลายแฉก/ซอก) */
function facets(cx, cy, pts) {
  let faceL = '', faceD = '', ridge = '';
  for (let k = 0; k < pts.length; k += 2) {
    const [o, pi, ni] = [pts[k], pts[(k + pts.length - 1) % pts.length], pts[k + 1]];
    faceL += `M${cx} ${cy}L${pi[0]} ${pi[1]}L${o[0]} ${o[1]}Z`;
    faceD += `M${cx} ${cy}L${o[0]} ${o[1]}L${ni[0]} ${ni[1]}Z`;
    ridge += `M${cx} ${cy}L${o[0]} ${o[1]}`;
  }
  return { faceL, faceD, ridge };
}
/** ลำแสงเรียวแหลมออกจากกลาง: angles = มุมหลัก (องศา) · set = [[เบี่ยงองศา, ยาว, ครึ่งกว้างโคน], ...] */
function beamPath(cx, cy, angles, set) {
  let d = '';
  for (const a0 of angles) {
    for (const [off, len, w] of set) {
      const b = (a0 + off) * RAD, px = -Math.sin(b), py = Math.cos(b);
      d += `M${n2(cx + px * w)} ${n2(cy + py * w)}L${n2(cx + Math.cos(b) * len)} ${n2(cy + Math.sin(b) * len)}L${n2(cx - px * w)} ${n2(cy - py * w)}Z`;
    }
  }
  return d;
}
/** แสงแฉกเรียวกลางดาว (แนวนอนยาว w · แนวตั้งยาว h) */
const flare = (x, y, w, h) => `<path d="M${x - w} ${y}L${x} ${n2(y - 1.4)}L${x + w} ${y}L${x} ${n2(y + 1.4)}ZM${x} ${y - h}L${n2(x + 1.2)} ${y}L${x} ${y + h}L${n2(x - 1.2)} ${y}Z" fill="#FFFFFF" opacity=".85"/>`;

/** ประกายน้ำแข็ง 8 แฉก — แฉกยาวสี่ทิศ แฉกสั้นเฉียง (แบบเดียวกับประกายชุดองค์หญิงหิมะใน cat2.js) */
function iceSparkle(x, y, s, fill, d = 0) {
  let p = '';
  for (let i = 0; i < 8; i++) {
    const a = i * 45 * RAD, len = i % 2 ? s * 0.45 : s, m = a + 22.5 * RAD;
    p += `${i ? 'L' : 'M'}${n2(x + Math.cos(a) * len)} ${n2(y + Math.sin(a) * len)}L${n2(x + Math.cos(m) * s * 0.14)} ${n2(y + Math.sin(m) * s * 0.14)}`;
  }
  return `<g class="it-tw" style="--d:${d}s"><path d="${p}Z" fill="${fill}" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="${n2(s * 0.08)}" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${n2(s * 0.15)}" fill="#FFFFFF"/></g>`;
}
/** เกล็ดหิมะ 6 แฉก มีกิ่งข้าง (เส้นล้วน) */
function snowflake(x, y, r, color, w = 1.6, op = 1) {
  let d = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 - 90) * RAD, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
    d += `M${x} ${y}L${n2(ex)} ${n2(ey)}`;
    for (const t of [0.5, 0.78]) {
      const bx = x + Math.cos(a) * r * t, by = y + Math.sin(a) * r * t, bl = r * (t > 0.6 ? 0.2 : 0.3);
      for (const sd of [-1, 1]) { const b = a + sd * 42 * RAD; d += `M${n2(bx)} ${n2(by)}L${n2(bx + Math.cos(b) * bl)} ${n2(by + Math.sin(b) * bl)}`; }
    }
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
}
/** แท่งคริสตัลปลายแหลม: ฐานที่ (x, y) ยาว len กว้าง wid เอียง ang องศา (0 = ชี้ขึ้น) */
function prism(x, y, len, wid, ang, fill, line) {
  const h = wid / 2, D = `M${-h} 0L${-h} ${n2(-len * 0.72)}L0 ${-len}L${h} ${n2(-len * 0.72)}L${h} 0Z`;
  return `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="${D}" fill="${fill}" stroke="${line}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M0 0L0 ${-len}L${h} ${n2(-len * 0.72)}L${h} 0Z" fill="#FFFFFF" opacity=".38"/><path d="M${n2(-h + 1.3)} ${n2(-len * 0.66)}L0 ${n2(-len + (1.35 * Math.hypot(h, len * 0.28)) / h)}" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".85"/>
    <path d="${D}" fill="none" stroke="${line}" stroke-width="1" stroke-linejoin="round"/></g>`;
}

// ══ ตั๋วกาช่าสกินองค์หญิงหิมะ (ผู้ใช้ 7 ธ.ค. 2026: "ของสกินองค์หญิงน้ำแข็ง") ══
//   โครงตั๋วชุดเดียวกับใบขนมหวาน (ให้ดูเป็นซีรีส์) แต่ของข้างในคนละชุดตามดีไซน์ชุด princess ใน cat2.js
//   (ผู้ใช้เคยตีกลับชุดนี้ว่า "คล้ายขนมหวาน" → ห้ามมีวงโคจร/แสงพุ่งหมุน/หัวใจ ของชุด sweet):
//   ฟ้าน้ำแข็ง ขอบน้ำเงินราชวงศ์ · แสงเหนือ · ดาวคริสตัล 8 แฉก (หัวคทา) เหลี่ยมใส + เพชรว่าวกลาง (เทียร่า) · วงแหวนเวทเพชรเม็ดเล็ก
//   ริบบิ้นกำมะหยี่น้ำเงินขลิบทอง + โบว์ห่วงเหลี่ยมมน ปมเพชรว่าว · หิมะกองบนขอบบน · น้ำแข็งย้อยใต้ขอบล่าง · กองหิมะ + กอคริสตัล · เกล็ดหิมะ
//   จานสีตามบอร์ดชุด: Snow White #F8FCFF · Ice Blue #A9DEFF · Crystal Cyan #57D8F5 · Royal Blue #4479D9 · Lavender #C4B5FD · Frost Silver #DCE7F4 · Royal Gold #F4D58D
export function snowTicketSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const [cx, cy] = [190, 102];
  const NAVY = '#1B3678', GOLD = '#F4D58D', GOLDD = '#C99A45';

  // ดาวคริสตัล 8 แฉก: สี่ทิศยาว เฉียงสั้น
  const CP = Array.from({ length: 16 }, (_, i) => {
    const a = (-90 + i * 22.5) * RAD, rr = i % 2 ? 21 : i % 4 ? 38 : 56;
    return [n2(cx + Math.cos(a) * rr), n2(cy + Math.sin(a) * rr)];
  });
  const crystal = roundPts(CP, 0.14, 0.1);
  const crystalAt = (s) => roundPts(CP.map(([x, y]) => [n2(cx + (x - cx) * s), n2(cy + (y - cy) * s)]), 0.14, 0.1);
  const { faceL, faceD, ridge } = facets(cx, cy, CP);
  // ลำแสงน้ำแข็งเรียวจากซอกแฉก 8 ทาง
  const beams = beamPath(cx, cy, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => -67.5 + k * 45), [[0, 104, 3.2]]);
  // วงแหวนเวท: เพชรเม็ดเล็ก 16 เม็ดรอบวง
  let gems = '';
  for (let i = 0; i < 16; i++) {
    const a = i * 22.5 * RAD, gx = cx + Math.cos(a) * 70, gy = cy + Math.sin(a) * 70, rx = Math.cos(a), ry = Math.sin(a), big = i % 2 ? 2.4 : 3.6;
    gems += `M${n2(gx + rx * big)} ${n2(gy + ry * big)}L${n2(gx - ry * 1.7)} ${n2(gy + rx * 1.7)}L${n2(gx - rx * big)} ${n2(gy - ry * big)}L${n2(gx + ry * 1.7)} ${n2(gy - rx * 1.7)}Z`;
  }
  const HALO = `<circle cx="${cx}" cy="${cy}" r="68" fill="url(#${u}o)"/>
      ${full ? `<path d="${beams}" fill="url(#${u}j)"/>
      <circle cx="${cx}" cy="${cy}" r="62" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity=".8"/>
      <circle cx="${cx}" cy="${cy}" r="56" fill="none" stroke="#C4B5FD" stroke-width=".9" stroke-dasharray="2 3" opacity=".8"/>
      <circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="#9FD8FF" stroke-width="1" opacity=".9"/>
      <path d="${gems}" fill="#FFFFFF" stroke="#57D8F5" stroke-width=".7" stroke-linejoin="round"/>` : ''}`;

  // แสงเหนือ: สองแถบคลื่นฟุ้ง (ฟ้าไซแอน → ลาเวนเดอร์)
  const AURORA = `<g filter="url(#${u}F)" opacity=".9"><path d="M18 74C80 40 140 86 210 56S330 40 382 60L382 86C330 66 280 82 210 82S80 70 18 100Z" fill="url(#${u}a)"/>
      ${full ? `<path d="M18 112C90 90 150 120 230 98S340 92 382 102L382 114C330 106 290 116 230 114S90 108 18 126Z" fill="url(#${u}a)" opacity=".6"/>` : ''}</g>`;
  const SNOWFALL = [[96, 40, 1.6], [128, 92, 1.2], [150, 40, 1.4], [236, 34, 1.2], [262, 84, 1.6], [288, 52, 1.3], [282, 140, 1.4], [108, 150, 1.2], [246, 160, 1.3], [40, 60, 1.3], [36, 150, 1.5], [326, 120, 1.3], [356, 70, 1.5], [368, 150, 1.2]];
  // กองหิมะขอบล่าง + กอคริสตัล
  const DRIFT = 'M18 182L18 168Q52 158 92 166Q132 174 170 165Q212 156 252 164Q290 172 322 164Q352 158 382 166L382 190L18 190Z';
  const CRYSTALS = `${prism(100, 176, 18, 7, -22, '#BFF1FF', '#57B7E6')}${prism(110, 178, 27, 9, 4, '#A9E6FF', '#4FA6DE')}${prism(120, 177, 15, 6, 26, '#DDF6FF', '#57B7E6')}
      ${prism(266, 172, 16, 6, -20, '#DDF6FF', '#57B7E6')}${prism(276, 174, 25, 8, 6, '#A9E6FF', '#4FA6DE')}${prism(287, 173, 14, 6, 28, '#BFF1FF', '#57B7E6')}`;
  // หิมะกองบนขอบบน (ทับขอบตั๋ว) + น้ำแข็งย้อยใต้ขอบล่าง (ห้อยออกนอกตั๋ว)
  const CAP = 'M146 24Q147 14 158 14Q164 7 175 10Q183 4 194 8Q204 3 214 8Q224 4 233 10Q244 7 251 13Q262 11 266 18Q276 16 280 24Q240 29 200 27Q170 26 146 24Z';
  let icicles = '';
  for (const [x, len] of [[112, 9], [124, 14], [136, 7], [150, 12], [214, 8], [226, 15], [240, 10], [252, 6]]) {
    icicles += `M${x - 3.6} 186L${x} ${186 + len}L${x + 3.6} 186Z`;
  }

  const rb = ribbonSvg(u, full, { lip: '#132A5E', stops: ['#2A55B0', '#4C82DE', '#7FA8F0', '#4C82DE', '#2A55B0'], edge: GOLD, edgeW: 1.8, stitch: '#DCEBFF', shine: 0.4 });
  // โบว์น้ำเงินราชวงศ์ (ห่วงเหลี่ยมมน ขลิบทอง) ปมเพชรทรงว่าวแบบเทียร่าของชุด
  const trim = (d) => `<path d="${d}" fill="url(#${u}r)" stroke="${NAVY}" stroke-width="5.2"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
  const KITE = 'M0-15L10-3L0 15L-10-3Z';
  const BOW = `<g transform="translate(${RB.bx0} ${RB.by0 + 1}) rotate(-8) scale(.85)" stroke-linejoin="round" filter="url(#${u}d)">
    ${trim('M-8 6C-16 30-28 50-36 80L-24 72L-17 86C-10 58 0 36 6 10Z')}
    ${trim('M8 6C18 28 32 48 42 74L30 68L25 82C18 56 6 36-6 10Z')}
    ${full ? `<path d="M-9 16C-16 34-24 50-29 68M10 16C18 32 26 46 32 62" fill="none" stroke="${NAVY}" stroke-width="3" stroke-linecap="round" opacity=".3"/>` : ''}
    ${trim('M-6-3C-14-22-30-40-46-42C-60-44-74-34-74-20C-74-6-62 8-46 10C-30 12-16 8-6 5Z')}
    ${trim('M6-3C14-22 30-40 46-42C60-44 74-34 74-20C74-6 62 8 46 10C30 12 16 8 6 5Z')}
    <path d="M-7 0C-16-14-30-26-46-27C-38-14-22-4-7 4ZM7 0C16-14 30-26 46-27C38-14 22-4 7 4Z" fill="${NAVY}" opacity=".3"/>
    <g fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".6"><path d="M-62-30Q-51.5-38.9-39-34.1M39-34.1Q51.5-38.9 62-30" stroke-width="3.4"/><path d="M-68-16Q-67.1-8.3-63.2-4.6M68-16Q67.1-8.3 63.2-4.6" stroke-width="2"/></g>
    ${trim('M-11-6Q-11-12-5-12L5-12Q11-12 11-6L11 6Q11 12 5 12L-5 12Q-11 12-11 6Z')}
    <path d="${KITE}" fill="${GOLDD}" stroke="${GOLDD}" stroke-width="6"/>
    <path d="${KITE}" fill="url(#${u}h)" stroke="${GOLD}" stroke-width="3"/>
    <g clip-path="url(#${u}Y)"><path d="M-10-3L10-3M0-15L-4-3L0 15L4-3Z" fill="none" stroke="#FFFFFF" stroke-width=".9" opacity=".7"/>
    <path d="M-4-8L0-13L3-9Z" fill="#FFFFFF" opacity=".85"/></g><path d="${KITE}" fill="none" stroke="${GOLD}" stroke-width="3"/>
    ${glint(3.5, -4.1, 3)}${glint(-59.6, -33.9, 3)}
  </g>`;

  return ticketShell(u, {
    full, anim, label: 'ตั๋วกาช่าสกินองค์หญิงหิมะ',
    pal: { rim: '#2A4C9C', shadow: '#1E3A7A', sticker: '#F8FCFF', body: ['#DDF2FF', '#BEE2FB', '#9FCDF2'], edge: '#9CCBF0', line2: '#86BEEA', wash: '#C4B5FD' },
    defs: `<radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="92"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".4" stop-color="#EAFBFF" stop-opacity=".7"/><stop offset="1" stop-color="#DDF3FF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6FEBDB"/><stop offset=".45" stop-color="#78C6FF"/><stop offset="1" stop-color="#B39DFF"/></linearGradient>
    <radialGradient id="${u}s" gradientUnits="userSpaceOnUse" cx="${cx - 6}" cy="${cy - 10}" r="62"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".22" stop-color="#F0FBFF"/><stop offset=".5" stop-color="#B2EAFF"/><stop offset=".78" stop-color="#6CC6F4"/><stop offset="1" stop-color="#4C8EE2"/></radialGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FB4F2"/><stop offset=".5" stop-color="#4C82DE"/><stop offset="1" stop-color="#2A55B0"/></linearGradient>
    <linearGradient id="${u}h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#E4DCFF"/><stop offset=".7" stop-color="#A9DEFF"/><stop offset="1" stop-color="#7C8CF0"/></linearGradient>
    <linearGradient id="${u}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9DEFF"/></linearGradient>
    ${rb.defs}
    <clipPath id="${u}q"><path d="${crystal}"/></clipPath><clipPath id="${u}Y"><path d="${KITE}"/></clipPath>
    <radialGradient id="${u}o" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="68"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".55" stop-color="#E2F7FF" stop-opacity=".65"/><stop offset="1" stop-color="#D6EEFF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}j" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="104"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E6FAFF" stop-opacity=".85"/><stop offset="1" stop-color="#BFF1FF" stop-opacity="0"/></radialGradient>`,
    back: `${AURORA}
      <circle cx="${cx}" cy="${cy}" r="92" fill="url(#${u}g)"/>
      ${HALO}
      ${full ? `${snowflake(42, 74, 9, '#FFFFFF', 1.5, 0.7)}${snowflake(272, 150, 12, '#FFFFFF', 1.6, 0.55)}${snowflake(348, 120, 8, '#FFFFFF', 1.3, 0.6)}
      <g fill="#FFFFFF">${SNOWFALL.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` : ''}`,
    ground: full ? `<path d="${DRIFT}" fill="#BFDDF6" transform="translate(0 -1.8)"/><path d="${DRIFT}" fill="#FFFFFF" opacity=".95"/>${CRYSTALS}` : '',
    front: `${full ? `<path d="${icicles}" fill="url(#${u}i)" stroke="#7FB8E8" stroke-width=".8" stroke-linejoin="round"/>` : ''}
    <path d="${CAP}" fill="#BFDDF6" transform="translate(0 1.6)"/><path d="${CAP}" fill="#FFFFFF"/>
    <path d="M160 14Q170 10 178 12M200 8Q208 6 214 9" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>
    <path class="it-glow" d="${crystalAt(1.18)}" fill="#9FE6FF" opacity=".6" filter="url(#${u}F)"/>
    <path d="${crystal}" fill="none" stroke="#FFFFFF" stroke-width="8.5" stroke-linejoin="round" opacity=".9"/>
    <path d="${crystal}" fill="url(#${u}s)" stroke="#3B78D6" stroke-width="3.4" stroke-linejoin="round"/>
    <g clip-path="url(#${u}q)"><path d="${faceL}" fill="#FFFFFF" opacity=".4"/><path d="${faceD}" fill="#2F6BD0" opacity=".22"/>
      <path d="${ridge}" stroke="#FFFFFF" stroke-width="1.1" opacity=".7" fill="none"/>
      <path d="${crystalAt(0.84)}" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linejoin="round" opacity=".75"/>
      <path d="${crystalAt(0.78)}" fill="none" stroke="#C4B5FD" stroke-width=".8" stroke-linejoin="round" opacity=".7"/></g>
    <path d="${crystal}" fill="none" stroke="#3B78D6" stroke-width="3.4" stroke-linejoin="round"/>
    <g class="it-tw" style="--d:.4s">${flare(cx, cy, 40, 30)}</g>
    <g transform="translate(${cx} ${cy}) scale(.82)"><path d="${KITE}" fill="${GOLDD}" stroke="${GOLDD}" stroke-width="5"/><path d="${KITE}" fill="url(#${u}h)" stroke="${GOLD}" stroke-width="2.6"/>
      <g clip-path="url(#${u}Y)"><path d="M-10-3L10-3M0-15L-4-3L0 15L4-3Z" fill="none" stroke="#FFFFFF" stroke-width=".9" opacity=".7"/><path d="M-4-8L0-13L3-9Z" fill="#FFFFFF" opacity=".9"/></g><path d="${KITE}" fill="none" stroke="${GOLD}" stroke-width="2.6"/></g>
    <g class="it-tw" style="--d:1.1s">${glint(cx + 9, cy - 12, 6)}</g>
    ${iceSparkle(146, 58, 10, '#FFFFFF', 0)}${iceSparkle(254, 48, 9, '#BFF1FF', 0.9)}${iceSparkle(276, 130, 9.5, '#FFFFFF', 1.5)}
    ${full ? `${iceSparkle(122, 128, 8, '#BFF1FF', 0.6)}${iceSparkle(168, 158, 6, '#FFFFFF', 1.2)}${iceSparkle(234, 74, 4.5, '#FFFFFF', 0.3)}${iceSparkle(38, 128, 5.5, '#C4B5FD', 1.8)}${iceSparkle(100, 106, 5, '#FFFFFF', 2.1)}
    ${iceSparkle(340, 50, 9, '#FFFFFF', 0.2)}${iceSparkle(328, 80, 5.5, '#C4B5FD', 1.1)}${iceSparkle(362, 98, 4, '#BFF1FF', 1.6)}
    ${snowflake(96, 140, 10, '#FFFFFF', 2.2)}${paw(346, 142, 1.12, '#A9DEFF', '#4479D9', 10)}` : ''}
    ${rb.svg}
    ${BOW}`,
  });
}

// ══ ตั๋วกาช่าสกินพี่ชาวี (Agent Chawee · ผู้ใช้ 7 ธ.ค. 2026: "ต่อไปของพี่ชาวี") ══
//   โครงตั๋วชุดเดียวกับใบอื่น แต่เป็น "บัตรวีไอพี" ตามภาษาดีไซน์ชุด chawee ใน cat2.js:
//   เรียบ คม หรู ดำ-เงิน-ทอง · ไม่มีลูกไม้/ระบาย/ของลอยวน/วงแหวน (ของชุดอื่น)
//   ตั๋วดำเงาขอบทอง · โล่อุ้งเท้าทอง (เข็มกลัดปก/ตรากระเป๋าของชุด) + แถบ VIP · กรอบเพชรเส้นทองแบบอาร์ตเดโค + เส้นทองพุ่ง
//   สปอตไลต์จากเพดาน + โบเก้ทอง + ลายหินอ่อน (ล็อบบี้โรงแรมหรูยามค่ำ) · แฟลชกล้องปาปารัสซี่ · พรมแดง + เสากั้นทอง เชือกกำมะหยี่
//   ริบบิ้น = ผ้าเนคไทกรมท่าลายทางเงิน · โบว์ = โบว์หูกระต่ายซาตินดำขลิบทอง ติดเข็มกลัดโล่ทอง
//   จานสีตามชุด (CW ใน cat2.js): สูท #3B3E4A→#24262E · เนคไท #5266A0/#2B3A72/#151D44 · ทอง #FFF7D6/#F2C65A/#B4842A · กำมะหยี่ #E0566A/#A51D35/#5E0B1C
export function chaweeTicketSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const [cx, cy] = [190, 98];
  const GOLD = '#F2C65A', GOLDD = '#7A5418', INK = '#0A0A0D';
  const p2 = (x, y) => `${n2(x)} ${n2(y)}`;

  // โล่อุ้งเท้า (ย่อ s เทียบกลาง)
  const shield = (s, ox = cx, oy = cy) => `M${p2(ox - 38 * s, oy - 44 * s)}Q${p2(ox, oy - 56 * s)} ${p2(ox + 38 * s, oy - 44 * s)}L${p2(ox + 38 * s, oy - 6 * s)}Q${p2(ox + 36 * s, oy + 30 * s)} ${p2(ox, oy + 50 * s)}Q${p2(ox - 36 * s, oy + 30 * s)} ${p2(ox - 38 * s, oy - 6 * s)}Z`;
  const SH = shield(1);

  // เส้นทองพุ่งแบบอาร์ตเดโค (เส้นบางยาว ไม่ใช่แสงฟุ้ง)
  let deco = '';
  for (let i = 0; i < 32; i++) {
    const a = (i * 360 / 32) * RAD;
    deco += `M${p2(cx + Math.cos(a) * 66, cy + Math.sin(a) * 66)}L${p2(cx + Math.cos(a) * 190, cy + Math.sin(a) * 190)}`;
  }
  const diamond = (h, v) => `M${cx} ${cy - v}L${cx + h} ${cy}L${cx} ${cy + v}L${cx - h} ${cy}Z`;
  const BOKEH = [[52, 58, 7], [98, 40, 5], [130, 150, 6], [262, 42, 8], [292, 112, 5], [240, 164, 6], [330, 58, 6], [362, 142, 7], [346, 100, 4], [40, 120, 5]];
  const VEINS = 'M18 62Q70 50 110 72T200 62M232 30Q262 62 300 52T382 72M18 142Q60 128 96 152M292 178Q322 150 382 160M150 30Q170 52 160 80';

  // แฟลชกล้อง: ฟุ้งขาวอมฟ้า + ประกายสี่แฉกคม + แฉกเฉียงสั้น
  const flash = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.7)}" fill="url(#${u}l)"/>${glint(x, y, s)}<g transform="rotate(45 ${x} ${y})">${glint(x, y, n2(s * 0.45))}</g></g>`;
  // เสากั้นทอง
  const post = (x) => `<ellipse cx="${x}" cy="177" rx="9" ry="3" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".8"/>
      <rect x="${x - 2.4}" y="147" width="4.8" height="30" rx="2" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".8"/>
      <circle cx="${x}" cy="145" r="5" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".8"/><circle cx="${x - 1.6}" cy="143.4" r="1.4" fill="#FFFFFF" opacity=".8"/>`;
  const ROPE = 'M112 148Q190 180 268 148';

  // ตัวอักษร VIP วาดเป็นเส้น (ไม่พึ่งฟอนต์ — บันทึกเป็นภาพแล้วหน้าตาเหมือนกันทุกเครื่อง)
  const vx = cx - 14.6, vy = cy + 22;
  const VIP = `M${p2(vx, vy)}L${p2(vx + 5, vy + 11)}L${p2(vx + 10, vy)}M${p2(vx + 14.4, vy)}L${p2(vx + 14.4, vy + 11)}M${p2(vx + 19.2, vy + 11)}L${p2(vx + 19.2, vy)}L${p2(vx + 24.4, vy)}Q${p2(vx + 29, vy)} ${p2(vx + 29, vy + 3.3)}Q${p2(vx + 29, vy + 6.6)} ${p2(vx + 24.4, vy + 6.6)}L${p2(vx + 19.2, vy + 6.6)}`;
  const BANNER = `M${p2(cx - 50, cy + 18)}L${p2(cx + 50, cy + 18)}L${p2(cx + 44, cy + 27.5)}L${p2(cx + 50, cy + 37)}L${p2(cx - 50, cy + 37)}L${p2(cx - 44, cy + 27.5)}Z`;

  // ริบบิ้น = ผ้าเนคไทกรมท่าลายทางเงินเฉียง
  let stripes = '';
  for (let k = -110; k <= 110; k += 9) stripes += `M${RB.at(k, -RB.BW - 2)}L${RB.at(k + 7, RB.BW + 2)}`;
  const rb = ribbonSvg(u, full, {
    lip: '#0B1030', stops: ['#151D44', '#2B3A72', '#3E4F8C', '#2B3A72', '#151D44'], edge: GOLD, edgeW: 1.6, stitch: null, shine: 0.25,
    over: `<path d="${stripes}" stroke="#D6DEEC" stroke-width="1.4" opacity=".75" fill="none"/>`,
  });

  // โบว์หูกระต่ายซาตินดำ ขลิบทอง + เข็มกลัดโล่ทองที่ปม
  const trim = (d) => `<path d="${d}" fill="url(#${u}r)" stroke="${INK}" stroke-width="4.6"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="1.5"/>`;
  const BOW = `<g transform="translate(${RB.bx0} ${RB.by0 + 1}) rotate(-8) scale(.95)" stroke-linejoin="round" filter="url(#${u}d)">
    ${trim('M-7-7L-44-26Q-55-31-57-20L-57 20Q-55 31-44 26L-7 7Z')}
    ${trim('M7-7L44-26Q55-31 57-20L57 20Q55 31 44 26L7 7Z')}
    <path d="M-9-3L-42-13M-9 3L-42 13M9-3L42-13M9 3L42 13" stroke="#000000" stroke-width="1.6" stroke-linecap="round" opacity=".4"/>
    <path d="M-50-15L-50 8M50-15L50 8M-41-19.6L-20-9M41-19.6L20-9" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity=".32"/>
    ${trim('M-9-10Q-9-12-7-12L7-12Q9-12 9-10L9 10Q9 12 7 12L-7 12Q-9 12-9 10Z')}
    <path d="${shield(0.19, 0, 0.6)}" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="1"/>
    <circle cx="0" cy="-1" r="2" fill="${GOLDD}" opacity=".7"/>
    ${glint(-46, -18, 3.4)}
  </g>`;

  return ticketShell(u, {
    full, anim, label: 'ตั๋วกาช่าสกินพี่ชาวี',
    pal: { rim: '#0E0F13', shadow: '#000000', sticker: '#E6C063', body: ['#3A3D49', '#2A2C35', '#1B1C23'], edge: GOLD, line1: '#E6C063', line2: '#F7D77A', wash: '#2B3A72', dots: GOLD, gloss: '.2' },
    defs: `<linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A5E6E"/><stop offset=".5" stop-color="#2E313B"/><stop offset="1" stop-color="#121318"/></linearGradient>
    <linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".3" stop-color="#F2C65A"/><stop offset=".55" stop-color="#C8962E"/><stop offset=".75" stop-color="#F7D77A"/><stop offset="1" stop-color="#B4842A"/></linearGradient>
    <radialGradient id="${u}e" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#4A4E5E"/><stop offset="1" stop-color="#16171D"/></radialGradient>
    <linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2CC" stop-opacity=".5"/><stop offset="1" stop-color="#FFF2CC" stop-opacity="0"/></linearGradient>
    <radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="96"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".5"/><stop offset="1" stop-color="#FFE3A0" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C02A45"/><stop offset="1" stop-color="#5E0B1C"/></linearGradient>
    <radialGradient id="${u}l"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset=".4" stop-color="#DDEBFF" stop-opacity=".4"/><stop offset="1" stop-color="#DDEBFF" stop-opacity="0"/></radialGradient>
    <clipPath id="${u}q"><path d="${SH}"/></clipPath>
    ${rb.defs}`,
    back: `${full ? `<path d="${VEINS}" fill="none" stroke="#8A8FA3" stroke-width=".9" opacity=".28"/>` : ''}
      <path d="${deco}" stroke="${GOLD}" stroke-width=".7" opacity=".26"/>
      <path d="M${cx - 16} 20L${cx + 16} 20L${cx + 104} 186L${cx - 104} 186Z" fill="url(#${u}p)" filter="url(#${u}F)"/>
      <circle cx="${cx}" cy="${cy}" r="96" fill="url(#${u}g)"/>
      ${full ? `<g fill="${GOLD}" opacity=".3" filter="url(#${u}f)">${BOKEH.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` : ''}`,
    ground: full ? `<rect x="18" y="170" width="364" height="12" fill="url(#${u}v)"/><path d="M18 170.5L382 170.5" stroke="${GOLD}" stroke-width="1.2"/>` : '',
    front: `${[[30, 37, 1, 1], [370, 37, -1, 1], [30, 169, 1, -1], [370, 169, -1, -1]].map(([x, y, sx, sy]) => `<path d="M${x} ${y + sy * 15}L${x} ${y}L${x + sx * 15} ${y}" fill="none" stroke="${GOLD}" stroke-width="1.6"/><path d="M${x + sx * 5} ${y + sy * 2.4}L${x + sx * 7.6} ${y + sy * 5}L${x + sx * 5} ${y + sy * 7.6}L${x + sx * 2.4} ${y + sy * 5}Z" fill="${GOLD}"/>`).join('')}
    <path d="${diamond(80, 72)}" fill="none" stroke="${GOLD}" stroke-width="1.3" opacity=".75"/>
    <path d="${diamond(72, 64.8)}" fill="none" stroke="${GOLD}" stroke-width=".7" opacity=".5"/>
    <path class="it-glow" d="${shield(1.12)}" fill="#FFD879" opacity=".4" filter="url(#${u}F)"/>
    <path d="${SH}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    <path d="${SH}" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#${u}q)"><rect x="${cx - 60}" y="${cy - 70}" width="60" height="140" fill="#FFFFFF" opacity=".16"/><rect x="${cx}" y="${cy - 70}" width="60" height="140" fill="${GOLDD}" opacity=".14"/></g>
    <path d="${shield(0.88)}" fill="none" stroke="#FFF3C4" stroke-width="1.3" stroke-linejoin="round" opacity=".85"/>
    <path d="${shield(0.76)}" fill="url(#${u}e)" stroke="${GOLDD}" stroke-width="1.6" stroke-linejoin="round"/>
    <g transform="translate(${cx} ${cy - 12}) scale(1.08) translate(-16 -17)"><g fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".7">${PAW_SHAPES}</g>
      <g fill="#FFFFFF" opacity=".55"><ellipse cx="12.6" cy="18" rx="2.6" ry="1" transform="rotate(-24 12.6 18)"/>${PAW_TOES.map(([x, y, , , a]) => `<ellipse cx="${n2(x - 0.5)}" cy="${n2(y - 1.6)}" rx="1" ry=".55" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g></g>
    <path d="M${cx - 30} ${cy - 43}Q${n2(cx - 17.9)} ${n2(cy - 46.2)} ${n2(cx - 5.7)} ${n2(cy - 46.8)}" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
    <path d="${BANNER}" fill="#2B3A72" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="${BANNER}" fill="#2B3A72" stroke="${GOLD}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="${VIP}" fill="none" stroke="#FFE7A0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    ${full ? `${post(112)}${post(268)}
    <path d="${ROPE}" fill="none" stroke="#3A0612" stroke-width="6.4" stroke-linecap="round"/><path d="${ROPE}" fill="none" stroke="#A51D35" stroke-width="4.4" stroke-linecap="round"/>
    <path d="${ROPE}" transform="translate(0 -1.2)" fill="none" stroke="#E0566A" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>` : ''}
    ${flash(126, 58, 11, 0)}${flash(272, 66, 9, 1.1)}
    ${sparkle(256, 122, 7, '#F7D77A', 0.5)}${sparkle(124, 122, 6, '#F7D77A', 1.4)}
    ${full ? `${flash(96, 116, 6, 1.8)}${sparkle(236, 40, 4.5, '#FFFFFF', 0.3)}${sparkle(40, 74, 5, '#F7D77A', 2)}
    ${sparkle(340, 50, 9, '#F7D77A', 0.2)}${sparkle(328, 80, 5.5, '#FFFFFF', 1.1)}${sparkle(362, 98, 3.6, '#F7D77A', 1.6)}
    ${paw(346, 142, 1.12, '#F2C65A', '#8A6420', 10)}` : ''}
    ${rb.svg}
    ${BOW}`,
  });
}

// ══ ตั๋วกาช่าสกินลูกคุณหนูจอมซน (Little Royal Mischief · ผู้ใช้ 8 ธ.ค. 2026: "ต่อไปขอ คุณหนูจอมซน") ══
//   ภาษาดีไซน์ชุด noble ใน cat2.js (S_TIER_SKINS.md หัวข้อ 3c) = ราชสำนักพาสเทล + ความซน · ไม่มีวงโคจร/ลำแสงพุ่ง (ของ sweet/princess)
//   ฟ้าพาสเทลไล่ชมพูอ่อน ขอบกรมท่า กรอบในทอง · ระบายม่านชมพูขลิบทอง + สายมุก + พู่ทอง · ปราสาทหลังคากรวยไกล ๆ หลังเมฆ · พื้นตารางฟ้า-ขาว
//   ตรากลาง = วงแหวนทองฝังมุก เว้นช่วงล่าง ปลายม้วนห้อยมุก (nbRing) · แผงฟ้าปักเถาทอง · หัวใจไพลินกรอบทองล้อมมุก + มงกุฎกำมะหยี่ยอดมุก (ตราหัวใจมงกุฎ)
//   หนังสติ๊กทองพาดเฉียงหลังตรา (ของถือประจำชุด: ยางริบบิ้นแดง คอง่ามหัวใจไพลิน ด้ามพันกำมะหยี่) · มาการองชมพู/ฟ้า (ลูกหนึ่งเพิ่งโดนยิงออกไป) · กลีบกุหลาบ · ประกายทองแปดแฉก
//   ริบบิ้นซาตินแดงขลิบทอง แถวมุกสองข้าง · โบว์แดงขลิบทอง หางตัด V บนระบายลูกไม้ ปมไพลินรีล้อมมุก
//   จานสีตาม NB ใน cat2.js: navy #6684D8/#3A58AE/#243C86 · sky #F2F8FF/#BCD8F8/#8DB4EA · gold #FFF8D8/#F7D46E/#CC9636
//   red #FF97A9/#EC3D63/#B4224A · sap #E3F2FF/#4C98F0/#1E4CB0 · pink #FFE8F0/#FFB6CB/#F08AA9 · blue #EDF6FF/#AED2F6/#78ABE8
export function nobleTicketSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const [cx, cy] = [190, 100];
  const NAVY = '#243C86', GOLD = '#F7D46E', GOLDD = '#A8721F', REDD = '#7E1233', PEARL = '#FFFDF6', SPK = '#F2B636';   // SPK = ประกายทอง (เข้มกว่าทองชิ้นงาน ให้เห็นบนฟ้าอ่อน)
  const p2 = (x, y) => `${n2(x)} ${n2(y)}`;
  const pt = (a, r) => [cx + Math.cos(a * RAD) * r, cy + Math.sin(a * RAD) * r];

  // ── ระบายม่านบนสุด (bdNbValance): ลอนผ้าชมพูขลิบทอง 14 ลอนพอดีความกว้างตั๋ว + สายมุกใต้ลอน + พู่ทองที่รอยต่อ
  let val = 'M18 14L18 31', valEdge = 'M18 31', swags = '', tassels = '', pleats = '';
  for (let x = 18; x < 382; x += 26) {
    const q = `Q${x + 13} 41 ${x + 26} 31`;
    val += q; valEdge += q;
    swags += `M${x + 3} 35Q${x + 13} 47 ${x + 23} 35`;
    pleats += `M${x + 13} 16L${x + 13} 33`;
    if (x + 26 < 382) tassels += `<path d="M${x + 26} 32L${n2(x + 24.3)} 39.6Q${x + 26} 41.2 ${n2(x + 27.7)} 39.6Z"/><circle cx="${x + 26}" cy="32" r="1.8"/>`;
  }
  val += 'L382 14Z';
  const VALANCE = `<path d="${val}" fill="url(#${u}V)"/>
      ${full ? `<path d="${pleats}" stroke="#FFFFFF" stroke-width="2.6" opacity=".3"/>` : ''}
      <path d="${valEdge}" fill="none" stroke="${GOLDD}" stroke-width="3"/><path d="${valEdge}" fill="none" stroke="${GOLD}" stroke-width="1.6"/>
      ${full ? `<path d="${swags}" fill="none" stroke="#B79A5E" stroke-width="2.9" stroke-linecap="round" stroke-dasharray="0 3.4" transform="translate(0 .6)" opacity=".45"/>
      <path d="${swags}" fill="none" stroke="${PEARL}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="0 3.4"/>
      <g fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".6">${tassels}</g>` : ''}`;

  // ── ปราสาทหลังคากรวยฟ้าไกล ๆ (bdNbCastle) ฐานจมหลังเมฆ
  const castle = (x, b, s) => `<g transform="translate(${x} ${b}) scale(${s})" opacity=".85">
    <path d="M-23 0L-23-20L-14-20L-14-9L-9-9L-9-30L9-30L9-9L14-9L14-20L23-20L23 0Z" fill="#F1F6FF"/>
    <path d="M-25-20L-18.5-38L-12-20ZM12-20L18.5-38L25-20ZM-11-30L0-53L11-30Z" fill="#AFC6F0"/>
    <path d="M0-53L0-60" stroke="#AFC6F0" stroke-width="1.1"/><path d="M0-60L6.5-58L0-56Z" fill="#F7AFC4"/>
    <path d="M-3 0L-3-8Q0-11.5 3-8L3 0ZM-20-15h3v5h-3ZM17-15h3v5h-3ZM-1.5-25h3v6h-3Z" fill="#C6D6F4"/>
  </g>`;
  const CLOUDS = [[80, 156, 9], [94, 150, 11], [110, 155, 10], [126, 159, 8], [250, 159, 8], [264, 153, 10], [280, 149, 11], [296, 155, 9], [316, 158, 8], [334, 152, 10], [352, 156, 9], [370, 151, 10]];
  const puffs = CLOUDS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');

  // ── พื้นตารางฟ้า-ขาวแบบมองลึก (ลานพระราชวัง) — เส้นตั้งลู่เข้าจุดเหนือตรา
  const FY = 160, VY = 92, BY = 188, TW = 22, ROWS = [FY, 164.6, 171, 179.4, BY];
  const fx = (k, y) => n2(cx + (k * TW * (y - VY)) / (BY - VY));
  let tiles = '';
  for (let i = 0; i < ROWS.length - 1; i++) {
    const [y0, y1] = [ROWS[i], ROWS[i + 1]];
    for (let k = -14; k < 14; k++) if ((i + k + 100) % 2) tiles += `M${fx(k, y0)} ${y0}L${fx(k + 1, y0)} ${y0}L${fx(k + 1, y1)} ${y1}L${fx(k, y1)} ${y1}Z`;
  }
  const FLOOR = `<rect x="18" y="${FY}" width="364" height="${BY - FY}" fill="#F8FBFF"/>
      ${full ? `<path d="${tiles}" fill="#BCD8F8"/>` : ''}
      <rect x="18" y="${FY}" width="364" height="9" fill="url(#${u}z)"/>
      <path d="M18 ${FY}L382 ${FY}" stroke="${GOLDD}" stroke-width="2.4"/><path d="M18 ${FY - 0.4}L382 ${FY - 0.4}" stroke="${GOLD}" stroke-width="1.2"/>`;

  // ── ตรากลาง: วงแหวนทองฝังมุก เว้นช่วงล่าง ปลายม้วนห้อยมุก (nbRing)
  const R = 46, A0 = 113, A1 = 67;
  const arc = (r) => `M${p2(...pt(A0, r))}A${r} ${r} 0 1 1 ${p2(...pt(A1, r))}`;
  const RING = arc(R);
  const PG = n2((2 * Math.PI * R * (360 - (A0 - A1))) / 360 / 26);     // มุก 27 เม็ดเต็มช่วงวง (เม็ดแรก-เม็ดสุดท้ายตรงปลายวงพอดี)
  const [e1, e2] = [pt(A0, R), pt(A1, R)];
  const CURL = `M${p2(...e1)}c3.2 1.4 6.6-.4 6.6-3.8c0-2.6-2.8-3.6-4.3-1.9M${p2(...e2)}c-3.2 1.4-6.6-.4-6.6-3.8c0-2.6 2.8-3.6 4.3-1.9`;
  // แผงฟ้าปักเถาทอง (ลายบนแผงในโค้ทของชุด)
  const vine = (sx) => `M${p2(cx + sx * 5, cy + 35)}C${p2(cx + sx * 23, cy + 32)} ${p2(cx + sx * 33, cy + 16)} ${p2(cx + sx * 33, cy - 2)}C${p2(cx + sx * 32, cy - 18)} ${p2(cx + sx * 23, cy - 28)} ${p2(cx + sx * 13, cy - 30)}c${n2(sx * -4)} -1 ${n2(sx * -6)} 3 ${n2(sx * -3)} 5`;
  const leaves = (sx) => [[29.6, 21, 150], [33.2, 4, 185], [29.6, -16, 215]].map(([dx, dy, a]) => `<path d="M0 0Q3.2-2.4 6.8 0Q3.2 2.4 0 0Z" transform="translate(${n2(cx + sx * dx)} ${n2(cy + dy)}) scale(${sx} 1) rotate(${a})"/>`).join('');

  // หัวใจไพลินกรอบทอง + วงมุกรอบ (ขยายรอบกลางภาพของหัวใจ: heart(x, y, s) กลางภาพอยู่ที่ y + .175s)
  const HS = 26, HY = cy - 5;
  const HEART = heart(cx, HY, HS);
  const HPRL = heart(cx, n2(HY - 0.0385 * HS), n2(HS * 1.22));
  const TY = n2(HY + 0.07875 * HS), TS = HS * 0.55;                    // หน้าโต๊ะ (เหลี่ยมบนสุดของอัญมณี)
  const FACETS = `<path d="M${cx} ${n2(HY - 0.4 * HS)}L${n2(cx - 0.95 * HS)} ${n2(HY - 0.2 * HS)}L${n2(cx - 0.95 * HS)} ${n2(HY + 0.3 * HS)}L${cx} ${n2(HY + 0.95 * HS)}Z" fill="#FFFFFF" opacity=".2"/>
      <path d="M${cx} ${n2(HY - 0.4 * HS)}L${n2(cx + 0.95 * HS)} ${n2(HY - 0.2 * HS)}L${n2(cx + 0.95 * HS)} ${n2(HY + 0.3 * HS)}L${cx} ${n2(HY + 0.95 * HS)}Z" fill="#0E2A7A" opacity=".2"/>
      <path d="${heart(cx, TY, n2(TS))}" fill="#FFFFFF" fill-opacity=".14" stroke="#FFFFFF" stroke-width=".9" stroke-opacity=".6"/>
      <path d="M${cx} ${n2(HY - 0.4 * HS)}L${cx} ${n2(TY - 0.4 * TS)}M${cx} ${n2(HY + 0.95 * HS)}L${cx} ${n2(TY + 0.95 * TS)}M${n2(cx - 0.87 * HS)} ${n2(HY + 0.1 * HS)}L${n2(cx - 0.87 * TS)} ${n2(TY + 0.1 * TS)}M${n2(cx + 0.87 * HS)} ${n2(HY + 0.1 * HS)}L${n2(cx + 0.87 * TS)} ${n2(TY + 0.1 * TS)}" stroke="#FFFFFF" stroke-width=".8" opacity=".45"/>`;

  // มงกุฎกำมะหยี่ยอดมุก (nbCrown) ฐานทับยอดวง
  const KY = cy - R + 3;
  const CROWN = `<g stroke-linejoin="round">
    <path d="M${cx - 15} ${KY - 7}C${cx - 16} ${KY - 25} ${cx + 16} ${KY - 25} ${cx + 15} ${KY - 7}Z" fill="url(#${u}v)" stroke="#18275E" stroke-width="1.2"/>
    <path d="M${cx - 17} ${KY - 6}L${cx - 21} ${KY - 21}L${cx - 9} ${KY - 12}L${cx} ${KY - 26}L${cx + 9} ${KY - 12}L${cx + 21} ${KY - 21}L${cx + 17} ${KY - 6}Z" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="1.4"/>
    <path d="M${cx - 19} ${KY - 8}Q${cx} ${KY - 11} ${cx + 19} ${KY - 8}L${cx + 19} ${KY}Q${cx} ${KY - 3} ${cx - 19} ${KY}Z" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="1.4"/>
    <path d="M${cx - 16} ${KY - 6.4}Q${cx} ${KY - 9} ${cx + 16} ${KY - 6.4}" fill="none" stroke="#FFFFFF" stroke-width="1" opacity=".7"/>
    <ellipse cx="${cx}" cy="${KY - 4.6}" rx="3.2" ry="2.7" fill="#EC3D63" stroke="${REDD}" stroke-width=".8"/>
    <g fill="#4C98F0" stroke="#1E4CB0" stroke-width=".7"><circle cx="${cx - 11}" cy="${KY - 4.2}" r="2"/><circle cx="${cx + 11}" cy="${KY - 4.2}" r="2"/></g>
    <g fill="${PEARL}" stroke="#D8C8A4" stroke-width=".6"><circle cx="${cx - 21}" cy="${KY - 22}" r="2.6"/><circle cx="${cx}" cy="${KY - 27.4}" r="3.2"/><circle cx="${cx + 21}" cy="${KY - 22}" r="2.6"/></g>
    <g fill="#FFFFFF"><circle cx="${cx - 1}" cy="${KY - 28.6}" r="1"/><circle cx="${cx - 21.8}" cy="${KY - 23}" r=".8"/><circle cx="${cx + 20.2}" cy="${KY - 23}" r=".8"/></g>
  </g>`;

  /** มาการองสองฝาไส้ครีม (nbMacaron) กลางที่ (x, y) กว้างราว 21s · gid = ไล่สีฝา */
  const macaron = (x, y, s, gid, deep, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke-linejoin="round">
    <path d="M-10.2 2.6L10.2 2.6C10.2 7.2 5.8 8.8 0 8.8C-5.8 8.8-10.2 7.2-10.2 2.6Z" fill="url(#${gid})" stroke="${deep}" stroke-width=".9"/>
    <path d="M-9.6-.2Q0 1.6 9.6-.2L9.6 2.8Q0 4.6-9.6 2.8Z" fill="#FFF7EA" stroke="#E6D3BC" stroke-width=".6"/>
    <path d="M-10.6-.6C-10.6-7.6-5.6-9.8 0-9.8C5.6-9.8 10.6-7.6 10.6-.6Z" fill="url(#${gid})" stroke="${deep}" stroke-width=".9"/>
    <path d="M-10.2-1.4L10.2-1.4M-9.8 3.6L9.8 3.6" stroke="${deep}" stroke-width="1.6" stroke-dasharray=".9 1.1" opacity=".45"/>
    <path d="M-6-5.4Q-2-7.8 3.4-7" fill="none" stroke="#FFFFFF" stroke-width="1.7" stroke-linecap="round" opacity=".85"/>
  </g>`;
  const petal = (x, y, s, rot) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 4.4C-4.2 2.6-4.6-2.6-1.6-4.6Q0-3.6 1.6-4.6C4.6-2.6 4.2 2.6 0 4.4Z" fill="#FFB6CB" stroke="#F08AA9" stroke-width=".7"/>`;

  // ── หนังสติ๊กทอง (nobleSling) พาดเฉียงหลังตรา: ง่ามขวาบน ยางริบบิ้นแดง · ด้ามซ้ายล่างพันกำมะหยี่ ปลายหัวใจไพลิน
  const SA = -30 * RAD, ux = Math.cos(SA), uy = Math.sin(SA);
  const S = (t, w = 0) => p2(cx + ux * t - uy * w, cy + uy * t + ux * w);
  const FORK = `M${S(36)}L${S(61)}M${S(61)}Q${S(70, -11)} ${S(84, -13.5)}M${S(61)}Q${S(70, 11)} ${S(84, 13.5)}`;
  const BAND = `M${S(84, -13.5)}Q${S(77, 0)} ${S(84, 13.5)}`;
  let wrap = '';
  for (let t = -56; t >= -70; t -= 3.6) wrap += `M${S(t, -3.4)}L${S(t - 2.2, 3.4)}`;
  const gemHeart = (t, s) => `<g transform="translate(${S(t)}) rotate(60)"><path d="${heart(0, n2(-0.18 * s), s)}" fill="url(#${u}h)" stroke="${GOLDD}" stroke-width="1.4" stroke-linejoin="round"/></g>`;
  const SLING = `<path d="M${S(-40)}L${S(-73)}" stroke="#18275E" stroke-width="9.4" stroke-linecap="round"/>
    <path d="M${S(-40)}L${S(-73)}" stroke="#3A58AE" stroke-width="7" stroke-linecap="round"/>
    ${full ? `<path d="${wrap}" stroke="${GOLD}" stroke-width="1.2" stroke-linecap="round"/>` : ''}
    <path d="M${S(-53, -5)}L${S(-53, 5)}" stroke="${GOLDD}" stroke-width="4.4" stroke-linecap="round"/><path d="M${S(-53, -4.4)}L${S(-53, 4.4)}" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
    ${gemHeart(-79, 5.4)}
    <path d="${FORK}" fill="none" stroke="${GOLDD}" stroke-width="7.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${FORK}" fill="none" stroke="url(#${u}G)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${BAND}" fill="none" stroke="${REDD}" stroke-width="4.2" stroke-linecap="round"/>
    <path d="${BAND}" fill="none" stroke="#EC3D63" stroke-width="2.6" stroke-linecap="round"/>
    ${macaron(...S(78.6).split(' ').map(Number), 0.74, `${u}p`, '#E07FA0', 60)}
    <g fill="${PEARL}" stroke="#D8C8A4" stroke-width=".6"><circle cx="${n2(cx + ux * 85 + uy * 13.5)}" cy="${n2(cy + uy * 85 - ux * 13.5)}" r="3.2"/><circle cx="${n2(cx + ux * 85 - uy * 13.5)}" cy="${n2(cy + uy * 85 + ux * 13.5)}" r="3.2"/></g>
    ${gemHeart(58, 4.6)}`;

  /** ประกายทองแปดแฉก (nbSparkle) — แฉกอ้วนกว่า iceSparkle ไม่มีขอบขาว + แสงนวลรอง ให้เห็นชัดบนพื้นฟ้าอ่อน */
  const goldSpark = (x, y, s, d = 0, fill = SPK) => {
    let p = '';
    for (let i = 0; i < 8; i++) {
      const a = i * 45 * RAD, len = i % 2 ? s * 0.5 : s, m = a + 22.5 * RAD;
      p += `${i ? 'L' : 'M'}${p2(x + Math.cos(a) * len, y + Math.sin(a) * len)}L${p2(x + Math.cos(m) * s * 0.17, y + Math.sin(m) * s * 0.17)}`;
    }
    return `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 0.6)}" fill="#FFF6D0" opacity=".75"/><path d="${p}Z" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${n2(s * 0.16)}" fill="#FFFFFF"/></g>`;
  };

  // ริบบิ้นซาตินแดงขลิบทอง + แถวมุกสองข้าง
  const rb = ribbonSvg(u, full, {
    lip: '#6E0F2C', stops: ['#B4224A', '#E23A61', '#FF8FA6', '#E23A61', '#B4224A'], edge: GOLD, edgeW: 1.6, stitch: null, shine: 0.35,
    over: full ? `<path d="${RB.line(RB.BW - 3.4)}${RB.line(3.4 - RB.BW)}" stroke="${PEARL}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0 4.4" fill="none"/>` : '',
  });

  // โบว์แดงขลิบทอง (nbBow) หางตัด V บนระบายลูกไม้ (nbFrill) · ปมไพลินรีล้อมมุก
  let lace = '', holes = '';
  for (let i = 0, LN = 14, LR = 21; i < LN; i++) {
    const [a0, a1] = [(i / LN) * 360, ((i + 1) / LN) * 360], am = (a0 + a1) / 2;
    const P = (a, r) => `${n2(Math.cos(a * RAD) * r)} ${n2(Math.sin(a * RAD) * r)}`;
    lace += `${i ? '' : `M${P(a0, LR)}`}Q${P(am, LR + 8)} ${P(a1, LR)}`;
    holes += `<circle cx="${n2(Math.cos(am * RAD) * (LR + 1.4))}" cy="${n2(Math.sin(am * RAD) * (LR + 1.4))}" r="1.3"/>`;
  }
  const trim = (d) => `<path d="${d}" fill="url(#${u}r)" stroke="${REDD}" stroke-width="5"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="1.8"/>`;
  const BOW = `<g transform="translate(${RB.bx0} ${RB.by0 + 1}) rotate(-8) scale(.85)" stroke-linejoin="round" filter="url(#${u}d)">
    <path d="${lace}Z" fill="#FFFDF8" stroke="#D9C7AE" stroke-width=".9"/>
    ${full ? `<g fill="#E6D8C4">${holes}</g><circle r="15" fill="none" stroke="#E6D8C4" stroke-width="1.2" stroke-dasharray="1.6 2.2"/>` : ''}
    ${trim('M-7 6C-14 28-24 50-32 78L-22 71L-15 84C-8 58 0 34 6 10Z')}
    ${trim('M7 6C15 28 26 48 36 74L26 68L21 81C14 56 5 34-6 10Z')}
    ${full ? `<path d="M-9 16C-15 34-22 50-27 68M9 16C16 32 23 46 29 62" fill="none" stroke="${REDD}" stroke-width="3" stroke-linecap="round" opacity=".28"/>` : ''}
    ${trim('M-7-3C-16-22-38-40-58-36C-74-33-76-12-64-2C-52 8-26 9-7 5Z')}
    ${trim('M7-3C16-22 38-40 58-36C74-33 76-12 64-2C52 8 26 9 7 5Z')}
    <path d="M-8 0C-22-13-40-22-56-21M8 0C22-13 40-22 56-21" fill="none" stroke="${REDD}" stroke-width="3" stroke-linecap="round" opacity=".3"/>
    <g fill="none" stroke="#FFFFFF" stroke-linecap="round" opacity=".7"><path d="M-58-30Q-45.7-33-35.7-26.5M35.7-26.5Q45.7-33 58-30" stroke-width="3.2"/><path d="M-67-18.1Q-66.4-11.3-63-7.5M67-18.1Q66.4-11.3 63-7.5" stroke-width="2"/></g>
    ${trim('M-11-6Q-11-12-5-12L5-12Q11-12 11-6L11 6Q11 12 5 12L-5 12Q-11 12-11 6Z')}
    <ellipse rx="9.4" ry="11.2" fill="none" stroke="${PEARL}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 4.1"/>
    <ellipse rx="6.4" ry="8.2" fill="url(#${u}h)" stroke="${GOLDD}" stroke-width="4"/>
    <ellipse rx="6.4" ry="8.2" fill="none" stroke="url(#${u}G)" stroke-width="2.2"/>
    <ellipse cx="-1.1" cy="-3" rx="1.9" ry="2.8" transform="rotate(25 -1.1 -3)" fill="#FFFFFF" opacity=".85"/>
    ${glint(-58.6, -29.6, 3.2)}
  </g>`;

  return ticketShell(u, {
    full, anim, label: 'ตั๋วกาช่าสกินลูกคุณหนูจอมซน',
    pal: { rim: NAVY, shadow: '#1A2A66', sticker: '#FFFAF3', body: ['#E4F1FF', '#D2E5FB', '#F7E1EC'], edge: '#A9C6EE', line1: '#EBC35F', line2: '#FFFFFF', wash: '#FBD0E0' },
    defs: `<linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF8D8"/><stop offset=".3" stop-color="#F7D46E"/><stop offset=".58" stop-color="#CC9636"/><stop offset=".8" stop-color="#F7D46E"/><stop offset="1" stop-color="#B98428"/></linearGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9DB0"/><stop offset=".5" stop-color="#EC3D63"/><stop offset="1" stop-color="#B4224A"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#E3F2FF"/><stop offset=".45" stop-color="#4C98F0"/><stop offset="1" stop-color="#1E4CB0"/></radialGradient>
    <radialGradient id="${u}s" cx=".45" cy=".38" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E3F0FD"/><stop offset="1" stop-color="#B5D0F2"/></radialGradient>
    <linearGradient id="${u}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6684D8"/><stop offset=".55" stop-color="#3A58AE"/><stop offset="1" stop-color="#243C86"/></linearGradient>
    <linearGradient id="${u}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE8F0"/><stop offset=".6" stop-color="#FFB6CB"/><stop offset="1" stop-color="#F59BB6"/></linearGradient>
    <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDF6FF"/><stop offset=".6" stop-color="#AED2F6"/><stop offset="1" stop-color="#8FBDEE"/></linearGradient>
    <linearGradient id="${u}V" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F59BB6"/><stop offset=".55" stop-color="#FFB6CB"/><stop offset="1" stop-color="#FFD3E0"/></linearGradient>
    <linearGradient id="${u}z" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF3FF" stop-opacity=".9"/><stop offset="1" stop-color="#EAF3FF" stop-opacity="0"/></linearGradient>
    <radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="98"><stop offset="0" stop-color="#FFFBEA" stop-opacity=".95"/><stop offset=".5" stop-color="#FFF3D2" stop-opacity=".5"/><stop offset="1" stop-color="#FFF3D2" stop-opacity="0"/></radialGradient>
    <clipPath id="${u}q"><path d="${HEART}"/></clipPath>
    ${rb.defs}`,
    back: `${full ? `${castle(104, 154, 0.78)}${castle(282, 152, 0.82)}
      <g fill="#DCE8FA" transform="translate(0 2)">${puffs}</g><g fill="#FFFFFF">${puffs}</g>` : ''}
      <circle cx="${cx}" cy="${cy}" r="98" fill="url(#${u}g)"/>`,
    ground: `${FLOOR}${VALANCE}`,
    front: `<circle class="it-glow" cx="${cx}" cy="${cy}" r="56" fill="#FFF0B0" opacity=".55" filter="url(#${u}F)"/>
    ${SLING}
    <circle cx="${cx}" cy="${cy}" r="${R - 4.5}" fill="url(#${u}s)"/>
    ${full ? `<path d="${vine(-1)}${vine(1)}" fill="none" stroke="#D9A845" stroke-width="1.1" stroke-linecap="round" opacity=".6"/><g fill="#E2B85A" opacity=".55">${leaves(-1)}${leaves(1)}</g>` : ''}
    <circle cx="${cx}" cy="${cy}" r="${R - 7.5}" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity=".8"/>
    <path d="${RING}" fill="none" stroke="${GOLDD}" stroke-width="11" stroke-linecap="round"/>
    <path d="${CURL}" fill="none" stroke="${GOLDD}" stroke-width="5.4" stroke-linecap="round"/>
    <path d="${RING}" fill="none" stroke="url(#${u}G)" stroke-width="8.4" stroke-linecap="round"/>
    <path d="${CURL}" fill="none" stroke="url(#${u}G)" stroke-width="3" stroke-linecap="round"/>
    ${full ? `<path d="${arc(R + 2.8)}" fill="none" stroke="#FFF6CF" stroke-width=".8" opacity=".75"/><path d="${RING}" fill="none" stroke="#B79A5E" stroke-width="4.3" stroke-linecap="round" stroke-dasharray="0 ${PG}" transform="translate(0 .7)" opacity=".5"/>` : ''}
    <path d="${RING}" fill="none" stroke="${PEARL}" stroke-width="3.8" stroke-linecap="round" stroke-dasharray="0 ${PG}"/>
    <path d="M${p2(e1[0] + 3.4, e1[1] + 1)}L${p2(e1[0] + 3.4, e1[1] + 6)}M${p2(e2[0] - 3.4, e2[1] + 1)}L${p2(e2[0] - 3.4, e2[1] + 6)}" stroke="${GOLDD}" stroke-width=".9"/>
    <g fill="${PEARL}" stroke="#D8C8A4" stroke-width=".6"><circle cx="${n2(e1[0] + 3.4)}" cy="${n2(e1[1] + 8.6)}" r="2.7"/><circle cx="${n2(e2[0] - 3.4)}" cy="${n2(e2[1] + 8.6)}" r="2.7"/></g>
    ${full ? `<path d="${HPRL}" fill="none" stroke="#B79A5E" stroke-width="4.2" stroke-linecap="round" stroke-dasharray="0 4.7" transform="translate(0 .7)" opacity=".5"/>` : ''}
    <path d="${HPRL}" fill="none" stroke="${PEARL}" stroke-width="3.7" stroke-linecap="round" stroke-dasharray="0 4.7"/>
    <path d="${HEART}" fill="${GOLDD}" stroke="${GOLDD}" stroke-width="7.6" stroke-linejoin="round"/>
    <path d="${HEART}" fill="url(#${u}h)" stroke="url(#${u}G)" stroke-width="4.4" stroke-linejoin="round"/>
    <g clip-path="url(#${u}q)">${FACETS}</g><path d="${HEART}" fill="none" stroke="url(#${u}G)" stroke-width="4.4" stroke-linejoin="round"/>
    <ellipse cx="${n2(cx - 0.48 * HS)}" cy="${n2(HY - 0.26 * HS)}" rx="${n2(0.2 * HS)}" ry="${n2(0.1 * HS)}" transform="rotate(-38 ${n2(cx - 0.48 * HS)} ${n2(HY - 0.26 * HS)})" fill="#FFFFFF" opacity=".9"/>
    <g class="it-tw" style="--d:.4s">${glint(n2(cx + 0.42 * HS), n2(HY - 0.2 * HS), 6)}</g>
    ${CROWN}
    ${macaron(128, 70, 1.1, `${u}p`, '#E07FA0', -16)}${macaron(262, 124, 1, `${u}a`, '#6F9FDC', 12)}
    ${full ? `${petal(290, 40, 0.9, 25)}${petal(148, 140, 1, -30)}${petal(98, 134, 0.9, 40)}${petal(238, 150, 0.85, 60)}${petal(298, 128, 0.8, -15)}` : ''}
    ${goldSpark(154, 50, 8, 0)}${goldSpark(250, 98, 6.5, 0.9)}${goldSpark(118, 114, 7, 1.5)}
    ${full ? `${goldSpark(234, 140, 5, 0.6, '#F59BB6')}${goldSpark(292, 102, 4.8, 1.2)}${goldSpark(98, 86, 4.4, 2.1, '#F59BB6')}
    ${goldSpark(340, 52, 9, 0.2)}${goldSpark(328, 82, 5.5, 1.1, '#F59BB6')}${goldSpark(362, 100, 4, 1.6)}
    ${paw(346, 140, 1.12, '#7D97E4', NAVY, 10)}` : ''}
    ${rb.svg}
    ${BOW}`,
  });
}

// ══ โทเคนสกินขนมหวาน — แบบใหม่: คัพเค้ก (ผู้ใช้ 10 ธ.ค. 2026: "วาดเป็นโทเคนใหม่ด้วยนะ เอาเป็นคัพเค้ก" — ตามชุดใหม่) ══
//   ตามภาพคัพเค้กของผู้ใช้ (public/cupcake-rainbow-heart-bow-final.svg — ตัวเดียวกับท่าเปิดตัวชุดใหม่):
//   ถ้วยจีบลายทางชมพู-ขาว ก้นมน · ครีมชมพูสามชั้นขอบล่างเป็นลอนย้อย เงาชมพูใต้ชั้น แสงขาวบนชั้น · เม็ดน้ำตาลรุ้งมีแสง
//   เชอร์รี่มันวาว ก้าน + ใบเขียว · โบว์ชมพูหัวใจขอบทองหน้าถ้วย หางปลายตัดเว้า
//   สติกเกอร์แบบโทเคนตู้อื่น (tokenSticker: เงาฟุ้ง + ขอบชมพูอ่อน + ขอบขาว) · เส้นพลัมเข้ม (ภาพผู้ใช้เส้นเข้ม — ใช้โทนพลัมของชุดแทนน้ำตาล)
//   ประกายทอง/ชมพูรอบ ๆ + เม็ดรุ้งลอย · แสงขาวทุกเส้นตัดในรูป (clip) แล้ววาดเส้นขอบทับ → ไม่มีแสงล้นขอบ
//   แบบเดิม (โบว์ซาตินชมพู หัวใจอัญมณีมีปีก วงโคจร) = sweetOldTokenSvg ข้างล่าง — เก็บไว้เทียบใน Item Lab ไม่ได้ใช้ในเกม
export function sweetTokenSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const cx = 160, L = '#8A2D5C', GD = '#B9790F';

  // ── รูปทรง (ซ้าย-ขวาไม่สมมาตรนิด ๆ แบบงานวาดมือ) ──
  const CUP = 'M70 152L250 152L224 238Q160 252 96 238Z';
  const TIER1 = 'M64 156C46 150 44 124 66 116C70 100 96 94 112 98C128 88 150 92 160 94C176 88 200 90 210 98C228 92 252 102 254 118C276 126 274 152 256 158C252 170 236 172 228 164C220 176 200 178 192 168C182 180 160 180 152 170C142 180 120 178 114 168C104 176 86 174 84 164C76 170 62 166 64 156Z';
  const TIER2 = 'M88 116C80 98 96 82 116 84C126 70 148 68 162 74C178 66 204 72 212 86C232 86 242 106 230 118C226 128 210 130 202 122C192 132 174 132 166 124C156 134 134 132 128 124C118 130 100 128 98 120C94 122 90 120 88 116Z';
  const TIER3 = 'M116 82C110 66 124 54 140 56C148 46 172 46 180 56C196 54 208 68 200 82C194 90 182 90 176 84C168 92 150 92 144 86C136 92 120 90 116 82Z';
  const CHERRY_C = [158, 44], CHERRY_R = 18;
  const STEM = 'M164 28C168 18 176 10 188 6';
  const LEAF = 'M184 8C192 -1 208 0 214 6C206 14 192 16 184 8Z';
  // โบว์หน้าถ้วย (ครึ่งซ้าย แล้วสะท้อนที่ x = 160)
  const BWING = 'M160 186C152 176 136 168 124 170C114 172 112 184 114 192C116 202 128 206 138 202C146 199 154 194 160 192Z';
  const BTAIL = 'M156 194C150 206 142 218 134 230L142 228L146 236C152 224 158 210 162 196Z';
  const HEARTP = heart(cx, 190, 11);
  const MIR = `matrix(-1 0 0 1 ${cx * 2} 0)`;
  const both = (s) => `${s}<g transform="${MIR}">${s}</g>`;
  const SIL = `<path d="${CUP}"/><path d="${TIER1}"/><path d="${TIER2}"/><path d="${TIER3}"/><circle cx="${CHERRY_C[0]}" cy="${CHERRY_C[1]}" r="${CHERRY_R}"/>
    <path d="${STEM}" fill="none" stroke-width="5"/><path d="${LEAF}"/>${both(`<path d="${BWING}"/><path d="${BTAIL}"/>`)}<path d="${HEARTP}"/>`;

  // ── ถ้วยลายทาง: แถบชมพูสด 5 + ขาว 4 บีบเข้าหาก้นถ้วย ──
  let stripes = '';
  for (let k = 0; k < 9; k += 2) {
    const x0 = 70 + (k * 180) / 9, x1 = 70 + ((k + 1) * 180) / 9, b0 = 96 + (k * 128) / 9, b1 = 96 + ((k + 1) * 128) / 9;
    stripes += `<path d="M${n2(x0)} 150L${n2(x1)} 150L${n2(b1)} 250L${n2(b0)} 250Z"/>`;
  }
  // ── เม็ดน้ำตาลรุ้ง (แท่งมน + จุดแสง) บนครีม ──
  const SPR = [['#4FB8FF', 120, 140, -30], ['#FFD23F', 150, 108, 30], ['#FF4FA3', 196, 102, -50], ['#B98CFF', 104, 108, 50], ['#4FD9E8', 176, 136, 20],
    ['#FFD23F', 226, 134, -35], ['#B98CFF', 208, 146, 60], ['#FF4FA3', 92, 140, 15], ['#4FB8FF', 136, 70, 40], ['#FFD23F', 180, 66, -25]];
  const sprinkle = ([c, x, y, a]) => {
    const dx = n2(Math.cos(a * RAD) * 6.5), dy = n2(Math.sin(a * RAD) * 6.5);
    return `<path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${L}" stroke-width="7.6" stroke-linecap="round"/><path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`
      + (full ? `<circle cx="${n2(x - dx * 0.45)}" cy="${n2(y - dy * 0.45 - 1)}" r="1.1" fill="#FFFFFF" opacity=".9"/>` : '');
  };
  // ── ครีมแต่ละชั้น: เนื้อไล่ขาวชมพู → ชมพู · เงาชมพูเข้มใต้ชั้น (ในรูป) · แสงขาวโค้งบนชั้น (ในรูป) ──
  const tier = (d, id, shade, hl) => `<path d="${d}" fill="url(#${u}f)"/>
    <g clip-path="url(#${u}${id})">${shade}${hl}</g>
    <path d="${d}" fill="none" stroke="${L}" stroke-width="3.2" stroke-linejoin="round"/>`;

  // ── ประกาย (ทอง / ชมพู) + เม็ดรุ้งลอย — กะพริบด้วยคลาส it-tw (ตัวเดียวกับโทเคนอื่น) ──
  const star4 = (x, y, s) => { const c = s * 0.14; return `M${x} ${n2(y - s)}Q${n2(x + c)} ${n2(y - c)} ${n2(x + s * 0.8)} ${y}Q${n2(x + c)} ${n2(y + c)} ${x} ${n2(y + s)}Q${n2(x - c)} ${n2(y + c)} ${n2(x - s * 0.8)} ${y}Q${n2(x - c)} ${n2(y - c)} ${x} ${n2(y - s)}Z`; };
  const spark = (x, y, s, gold, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.35)}" fill="url(#${u}${gold ? 'y' : 'q'})"/>
    <path d="${star4(x, y, s)}" fill="url(#${u}${gold ? 'z' : 'x'})" stroke="${gold ? '#F2B636' : '#F58BC4'}" stroke-width="${n2(s * 0.08)}" stroke-linejoin="round"/></g>`;
  const floatSpr = (x, y, a, c, d) => { const dx = n2(Math.cos(a * RAD) * 5), dy = n2(Math.sin(a * RAD) * 5);
    return `<g class="it-tw" style="--d:${d}s"><path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="#FFFFFF" stroke-width="7.4" stroke-linecap="round"/><path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${c}" stroke-width="4.2" stroke-linecap="round"/></g>`; };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TOKEN_VB[0]} ${TOKEN_VB[1]}" role="img" aria-label="โทเคนสกินขนมหวาน">
  <defs>
    <linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2F9"/><stop offset=".45" stop-color="#FFC7E3"/><stop offset="1" stop-color="#FF9FCF"/></linearGradient>
    <linearGradient id="${u}p" gradientUnits="userSpaceOnUse" x1="70" y1="0" x2="250" y2="0"><stop offset="0" stop-color="#FF7BC0"/><stop offset=".5" stop-color="#FF5FB2"/><stop offset="1" stop-color="#F0479F"/></linearGradient>
    <linearGradient id="${u}w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC4E2"/><stop offset=".55" stop-color="#FF84C2"/><stop offset="1" stop-color="#F25AA8"/></linearGradient>
    <linearGradient id="${u}t" gradientUnits="userSpaceOnUse" x1="0" y1="194" x2="0" y2="236"><stop offset="0" stop-color="#FF7EC0"/><stop offset="1" stop-color="#FFB3D9"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0F8"/><stop offset=".35" stop-color="#FFB3DC"/><stop offset=".7" stop-color="#FF6FB8"/><stop offset="1" stop-color="#E8409A"/></radialGradient>
    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2B0"/><stop offset=".5" stop-color="#FFD34A"/><stop offset="1" stop-color="#E8A21A"/></linearGradient>
    <radialGradient id="${u}c" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#FF8FA6"/><stop offset=".5" stop-color="#F0284E"/><stop offset="1" stop-color="#B3122F"/></radialGradient>
    <linearGradient id="${u}l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C9F08A"/><stop offset="1" stop-color="#6CBF3C"/></linearGradient>
    <radialGradient id="${u}y"><stop offset="0" stop-color="#FFE58A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}q"><stop offset="0" stop-color="#FFC2E0" stop-opacity=".85"/><stop offset="1" stop-color="#FFC2E0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}z" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFFDEB"/><stop offset=".55" stop-color="#FFE27A"/><stop offset="1" stop-color="#FFC93F"/></radialGradient>
    <radialGradient id="${u}x" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFF5FA"/><stop offset=".55" stop-color="#FFC2E0"/><stop offset="1" stop-color="#FF8CC6"/></radialGradient>
    <clipPath id="${u}C"><path d="${CUP}"/></clipPath><clipPath id="${u}1"><path d="${TIER1}"/></clipPath><clipPath id="${u}2"><path d="${TIER2}"/></clipPath><clipPath id="${u}3"><path d="${TIER3}"/></clipPath>
    <clipPath id="${u}B"><path d="${BWING}"/></clipPath><clipPath id="${u}H"><path d="${HEARTP}"/></clipPath><clipPath id="${u}K"><circle cx="${CHERRY_C[0]}" cy="${CHERRY_C[1]}" r="${CHERRY_R}"/></clipPath>
  </defs>
  <g transform="translate(11.2 10) scale(.93)">
  ${tokenSticker(u, SIL, '#F6C6E0', '#B0568E')}
  <path d="${CUP}" fill="#FFFFFF"/>
  <g clip-path="url(#${u}C)"><g fill="url(#${u}p)">${stripes}</g>
    <path d="M70 150H96L118 252H96Z" fill="#FFFFFF" opacity=".22"/><path d="M214 150H252L226 252H198Z" fill="#B8237A" opacity=".16"/>
    <path d="M60 228Q160 248 260 228V256H60Z" fill="#B8237A" opacity=".14"/>
    <path d="M86 166L100 232" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".55"/></g>
  <path d="${CUP}" fill="none" stroke="${L}" stroke-width="3.4" stroke-linejoin="round"/>
  ${tier(TIER1, '1', `<path d="M40 150C70 164 96 172 160 172C224 172 250 164 280 150V190H40Z" fill="#F273B4" opacity=".45"/><path d="M60 118C90 128 120 126 160 120C200 126 230 128 262 118L262 100H60Z" fill="#E85FA6" opacity=".28"/>`,
    `<path d="M64 140C60 126 70 118 84 116" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M226 112Q240 112 248 122" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity=".6"/>`)}
  ${tier(TIER2, '2', `<path d="M80 116C100 128 130 132 160 130C190 132 220 128 240 116V140H80Z" fill="#F273B4" opacity=".42"/><path d="M84 92C110 100 130 98 160 92C190 98 214 100 238 92L238 76H84Z" fill="#E85FA6" opacity=".22"/>`,
    `<path d="M94 106C92 94 102 88 114 88" fill="none" stroke="#FFFFFF" stroke-width="4.6" stroke-linecap="round" opacity=".85"/>`)}
  ${tier(TIER3, '3', `<path d="M110 80C126 90 146 94 160 92C176 94 194 90 206 80V100H110Z" fill="#F273B4" opacity=".4"/>`,
    `<path d="M122 72C120 64 128 58 138 60" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".9"/>`)}
  ${SPR.slice(0, full ? 10 : 7).map(sprinkle).join('')}
  <path d="${STEM}" fill="none" stroke="${L}" stroke-width="6.6" stroke-linecap="round"/><path d="${STEM}" fill="none" stroke="#7A9B3A" stroke-width="3.2" stroke-linecap="round"/>
  <path d="${LEAF}" fill="url(#${u}l)" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>
  ${full ? `<path d="M188 8Q199 6 208 6" fill="none" stroke="#4F9A2A" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>` : ''}
  <circle cx="${CHERRY_C[0]}" cy="${CHERRY_C[1]}" r="${CHERRY_R}" fill="url(#${u}c)"/>
  <g clip-path="url(#${u}K)"><path d="M140 54Q158 66 178 52L180 66H138Z" fill="#8E0F28" opacity=".3"/></g>
  <ellipse cx="151" cy="36" rx="6.4" ry="3.8" transform="rotate(-32 151 36)" fill="#FFFFFF" opacity=".92"/><circle cx="164" cy="33.5" r="1.8" fill="#FFFFFF" opacity=".8"/>
  <circle cx="${CHERRY_C[0]}" cy="${CHERRY_C[1]}" r="${CHERRY_R}" fill="none" stroke="${L}" stroke-width="3.2"/>
  ${both(`<path d="${BTAIL}" fill="url(#${u}t)" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="${BWING}" fill="url(#${u}w)"/>
    <g clip-path="url(#${u}B)"><path d="M160 184C150 190 146 198 150 206L162 206Z" fill="#D7287F" opacity=".35"/><path d="M118 180Q124 172 136 173" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" opacity=".85"/></g>
    <path d="${BWING}" fill="none" stroke="${L}" stroke-width="2.8" stroke-linejoin="round"/>`)}
  <path d="${HEARTP}" fill="${GD}" stroke="${GD}" stroke-width="6.4" stroke-linejoin="round"/>
  <path d="${HEARTP}" fill="url(#${u}h)" stroke="url(#${u}g)" stroke-width="3.6" stroke-linejoin="round"/>
  <ellipse cx="${n2(cx - 5)}" cy="185.6" rx="2.6" ry="1.4" transform="rotate(-35 ${n2(cx - 5)} 185.6)" fill="#FFFFFF" opacity=".9"/>
  <g class="it-tw" style="--d:.5s">${glint(n2(cx + 4.4), 190, 2.6)}</g></g>
  ${spark(30, 46, 13, true, 0)}${spark(292, 40, 12, true, 0.9)}${spark(300, 200, 10, true, 1.6)}${spark(290, 118, 7, false, 0.4)}${spark(22, 150, 8, false, 1.2)}
  ${full ? `${spark(250, 18, 5, false, 2)}${spark(84, 22, 5.4, true, 1.4)}${spark(24, 104, 4.5, true, 0.7)}${spark(268, 244, 6, false, 0.2)}
  ${floatSpr(46, 208, -30, '#4FB8FF', 0.6)}${floatSpr(276, 160, 35, '#FFD23F', 1.8)}${floatSpr(56, 96, 60, '#B98CFF', 1.1)}${floatSpr(108, 18, -20, '#FF4FA3', 2.3)}` : ''}
</svg>`;
}

// ══ โทเคนสกินขนมหวาน (แบบเดิม — โบว์ · ก่อนชุดใหม่ 10 ธ.ค. 2026 · ไม่ได้ใช้ในเกมแล้ว เก็บไว้เทียบใน Item Lab) ══
// (ผู้ใช้ 8 ธ.ค. 2026: "วาดโทเคนนั้นๆของมัน … โทเคนไว้แลกสกิน ตอนสะสมครบ" + ภาพโบว์ตัวอย่าง)
//   ไม่มีโครงตั๋ว — เป็นสติกเกอร์ทรงอิสระ (ขอบขาวรอบรูป เงาจาง) กรอบภาพ TOKEN_VB
//   แบบตามภาพผู้ใช้: โบว์ซาตินชมพู ห่วงบนใหญ่ + ห่วงล่าง + หางลูกไม้หัวใจ · หัวใจอัญมณีกรอบทองมีปีก + มงกุฎ · จี้เพชรห้อย · วงโคจร · ประกายทองเรืองแสง
//   รอบ 2 (ผู้ใช้ 8 ธ.ค.): ทรงเดิม "สีให้เข้มขึ้นหน่อย" — ไล่ชมพูเข้มขึ้นหนึ่งขั้น + เส้นขอบพลัมเข้มขึ้น
//   ปรับเข้าชุดขนมหวาน: เส้นขอบชมพูพลัม (ชุดนี้ห้ามเส้น/เงาน้ำตาล) · ชมพูนุ่ม (ผู้ใช้เคยขอลดความเข้ม) · เม็ดสายรุ้งบนห่วง · วงโคจรสีรุ้งพาสเทล
//   ครึ่งขวา = ครึ่งซ้ายสะท้อนกลาง (x = 160) · ลายบนผ้าตัดในรูปแล้ววาดเส้นขอบทับ → ไม่มีเส้นล้นขอบ
const TOKEN_VB = [320, 264];
const cubicAt = (a, b, c, d, t) => { const m = 1 - t; return [0, 1].map((k) => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * c[k] + t * t * t * d[k]); };

export function sweetOldTokenSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const cx = 160, L = '#AE3A7A', GD = '#C47F12';
  const MIRROR = `matrix(-1 0 0 1 ${cx * 2} 0)`;
  const both = (s) => `${s}<g transform="${MIRROR}">${s}</g>`;

  // ── รูปทรงครึ่งซ้าย
  const LOOP = 'M148 106C132 78 104 50 74 50C46 50 26 72 28 98C30 124 54 140 86 138C112 136 132 128 148 122Z';
  const LOWER = 'M150 124C134 132 104 142 88 160C78 172 86 186 102 184C124 180 142 160 156 138Z';
  const TE = [[72, 249], [114, 236], [146, 206], [162, 150]];           // ขอบล่างของหาง (ขอบลูกไม้) ปลาย → โคน
  const TAIL = `M150 130C140 160 112 192 62 220L82 229L${TE[0][0]} ${TE[0][1]}C${TE[1].join(' ')} ${TE[2].join(' ')} ${TE[3].join(' ')}Z`;
  const WING = 'M138 96C126 82 108 72 90 72C86 78 88 83 95 84C88 89 89 95 97 96C92 101 95 107 103 106C116 110 130 109 140 108Z';
  const HS = 27, HY = 106, HEART = heart(cx, HY, HS);
  const cs = 11, CY = n2(HY - HS * 0.6);
  const CROWN = `M${-cs} 0L${n2(-cs * 1.12)} ${n2(-cs * 1.05)}L${n2(-cs * 0.5)} ${n2(-cs * 0.55)}L0 ${n2(-cs * 1.3)}L${n2(cs * 0.5)} ${n2(-cs * 0.55)}L${n2(cs * 1.12)} ${n2(-cs * 1.05)}L${cs} 0Q0 ${n2(cs * 0.2)} ${-cs} 0Z`;
  const DROP = `M${cx} 144L${cx + 7.5} 155L${cx} 172L${cx - 7.5} 155Z`;

  // ลูกไม้: ครึ่งวงกลมเรียงตามขอบล่างของหาง (วาดก่อนหาง หางทับครึ่งใน) + หัวใจจิ๋วในแต่ละลอน
  let lace = '', laceHearts = '';
  for (let t = 0.05; t <= 0.63; t += 0.082) {
    const p = cubicAt(...TE, t), q = cubicAt(...TE, t + 0.01);
    let tx = q[0] - p[0], ty = q[1] - p[1]; const tl = Math.hypot(tx, ty); tx /= tl; ty /= tl;
    let nx = -ty, ny = tx;
    if (nx * (p[0] - 100) + ny * (p[1] - 218) < 0) { nx = -nx; ny = -ny; }
    lace += `<circle cx="${n2(p[0] + nx * 2.4)}" cy="${n2(p[1] + ny * 2.4)}" r="6.4"/>`;
    laceHearts += `<path d="${heart(n2(p[0] + nx * 5), n2(p[1] + ny * 5), 1.7)}"/>`;
  }
  const SIL = `<path d="${LOOP}"/><path d="${LOWER}"/><path d="${TAIL}"/><path d="${WING}"/>${full ? lace : ''}<path d="${HEART}"/><path d="${DROP}"/>
    <g transform="translate(${cx} ${CY})"><path d="${CROWN}"/><circle cx="${n2(-1.12 * cs)}" cy="${n2(-1.15 * cs)}" r="2"/><circle cx="0" cy="${n2(-1.4 * cs)}" r="2"/><circle cx="${n2(1.12 * cs)}" cy="${n2(-1.15 * cs)}" r="2"/></g>`;

  // เม็ดสายรุ้งบนห่วง (ไม่มีเม็ดขาว — เส้นขาวสงวนไว้เป็นแสง)
  const SPR = ['#FF5FAE', '#43CFFF', '#FFD84A', '#3FDDB6', '#B486FF', '#FF9C52'];
  const sprinkles = [[94, 76, 30], [116, 90, -40], [76, 104, 70], [124, 112, 10], [100, 120, -60], [60, 90, -20], [52, 112, 40]]
    .map(([x, y, a], i) => { const dx = Math.cos(a * RAD) * 3.4, dy = Math.sin(a * RAD) * 3.4; return `<path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${SPR[i % 6]}"/>`; }).join('');

  const HALF = `
    <g>${full ? `<g fill="${L}" stroke="${L}" stroke-width="1.8">${lace}</g><g fill="#FFF9FC">${lace}</g><g fill="#FF94CA">${laceHearts}</g>` : ''}
      <path d="${TAIL}" fill="url(#${u}b)"/>
      <g clip-path="url(#${u}T)"><path d="M150 150Q132 188 82 214" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".45"/>
        <path d="M86 238C118 226 142 200 156 158" fill="none" stroke="#FFD34A" stroke-width="1.8" stroke-linecap="round"/></g>
      <path d="${TAIL}" fill="none" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/></g>`;
  const LOWHALF = `<path d="${LOWER}" fill="url(#${u}b)"/>
    <g clip-path="url(#${u}W)"><path d="M98 176C108 160 126 148 150 136L156 146C138 160 120 172 104 182Z" fill="#D73C8E" opacity=".35"/>
      <path d="M96 166C108 152 126 142 144 134" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".6"/></g>
    <path d="${LOWER}" fill="none" stroke="${L}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const LOOPHALF = `<path d="${LOOP}" fill="url(#${u}a)"/>
    <g clip-path="url(#${u}L)">
      <path d="M40 96C42 116 58 130 80 132C64 120 56 106 56 92C56 80 62 70 72 64C54 66 40 78 40 96Z" fill="url(#${u}c)"/>
      ${full ? `<g stroke-width="2.6" stroke-linecap="round">${sprinkles}</g>` : ''}
      <path d="M64 128C92 132 120 126 144 114" fill="none" stroke="#FFD34A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M58 66Q83.5 49.6 103 64.8" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <ellipse cx="44" cy="90" rx="2.6" ry="6" transform="rotate(16 44 90)" fill="#FFFFFF" opacity=".75"/></g>
    <path d="${LOOP}" fill="none" stroke="${L}" stroke-width="2.6" stroke-linejoin="round"/>`;
  const WINGHALF = `<path d="${WING}" fill="url(#${u}e)"/>
    ${full ? `<g clip-path="url(#${u}V)"><path d="M100 84C112 85 124 89 134 95M103 96C114 97 126 99 135 101" fill="none" stroke="#E2CCFA" stroke-width="1.4" stroke-linecap="round"/></g>` : ''}
    <path d="${WING}" fill="none" stroke="${L}" stroke-width="2" stroke-linejoin="round"/>`;

  // ── วงโคจรสีรุ้ง (ครึ่งหลังอยู่หลังโบว์ ครึ่งหน้าวาดทับ)
  const orbit = (d) => `<g transform="translate(${cx} 142) rotate(-8)" fill="none" stroke-linecap="round">
    <path d="${d}" stroke="#FFFFFF" stroke-width="8" opacity=".55"/><path d="${d}" stroke="url(#${u}r)" stroke-width="4.4" opacity=".9"/>
    <path d="${d}" stroke="#FFFFFF" stroke-width="1.5" opacity=".9"/></g>`;

  // ── ขนมบนวงโคจร (แบบเดียวกับขนมลอยวนของตั๋วขนมหวาน): มาการองมิ้นต์ หน้าซ้าย · ลูกอมห่อ หน้าขวา
  const MACARON = `<g transform="translate(34 180) rotate(-14)" stroke="#2CB894" stroke-width="1.1" stroke-linejoin="round">
    <path d="M-10 1.6C-10-5.4-5-8 0-8C5-8 10-5.4 10 1.6Z" fill="url(#${u}m)"/><path d="M-9.4 1.6L9.4 1.6L9.4 4.2L-9.4 4.2Z" fill="#FFF6E6" stroke="#F2B7D3" stroke-width=".7"/>
    <path d="M-10 4.2C-10 9-5 10.6 0 10.6C5 10.6 10 9 10 4.2Z" fill="url(#${u}m)"/>
    <path d="M-5.6-3.2Q-2-5.2 2.6-4.6" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".85"/></g>`;
  const CANDY = `<g transform="translate(291 144) rotate(16)" stroke="${L}" stroke-width="1" stroke-linejoin="round">
    <path d="M-6 0L-13.5-6.2Q-11.4 0-13.5 6.2ZM6 0L13.5-6.2Q11.4 0 13.5 6.2Z" fill="#9AF5DE"/>
    <ellipse rx="7.6" ry="6.2" fill="url(#${u}h)" stroke="none"/>
    <g clip-path="url(#${u}j)"><path d="M-3.4-6.6Q-.4 0-3.4 6.6M1.6-6.8Q4.6 0 1.6 6.8" fill="none" stroke="#FFFFFF" stroke-width="1.6"/></g>
    <ellipse rx="7.6" ry="6.2" fill="none"/></g>`;

  // ── ประกายเรืองแสง (ทอง / ชมพู)
  const star4 = (x, y, s) => { const c = s * 0.14; return `M${x} ${n2(y - s)}Q${n2(x + c)} ${n2(y - c)} ${n2(x + s * 0.8)} ${y}Q${n2(x + c)} ${n2(y + c)} ${x} ${n2(y + s)}Q${n2(x - c)} ${n2(y + c)} ${n2(x - s * 0.8)} ${y}Q${n2(x - c)} ${n2(y - c)} ${x} ${n2(y - s)}Z`; };
  const spark = (x, y, s, gold, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.35)}" fill="url(#${u}${gold ? 'y' : 'q'})"/>
    <path d="${star4(x, y, s)}" fill="url(#${u}${gold ? 'z' : 'x'})" stroke="${gold ? '#F2B636' : '#F58BC4'}" stroke-width="${n2(s * 0.08)}" stroke-linejoin="round"/></g>`;

  // ── หัวใจอัญมณี: เหลี่ยมตัดในหัวใจ แล้ววาดกรอบทองทับ (เส้นเหลี่ยมไม่ทับกรอบ)
  const TS = n2(HS * 0.5), TY = n2(HY - HS * 0.12);
  const GEM_FACETS = `<path d="M${cx} ${n2(HY - HS * 0.4)}L${n2(cx - HS * 1.3)} ${n2(HY - HS * 0.3)}L${n2(cx - HS * 1.3)} ${n2(HY + HS * 0.4)}L${cx} ${n2(HY + HS)}Z" fill="#FFFFFF" opacity=".22"/><path d="M${cx} ${n2(HY - HS * 0.4)}L${n2(cx + HS * 1.3)} ${n2(HY - HS * 0.3)}L${n2(cx + HS * 1.3)} ${n2(HY + HS * 0.4)}L${cx} ${n2(HY + HS)}Z" fill="#B8237A" opacity=".14"/>
      <path d="${heart(cx, TY, TS)}" fill="#FFFFFF" fill-opacity=".16" stroke="#FFFFFF" stroke-width="1.1" stroke-opacity=".7"/>
      <path d="M${cx} ${n2(TY - TS * 0.4)}L${cx} ${n2(HY - HS * 0.5)}M${cx} ${n2(TY + TS * 0.95)}L${cx} ${n2(HY + HS)}M${n2(cx - TS * 1.05)} ${n2(TY + TS * 0.1)}L${n2(cx - HS * 1.3)} ${n2(HY + HS * 0.1)}M${n2(cx + TS * 1.05)} ${n2(TY + TS * 0.1)}L${n2(cx + HS * 1.3)} ${n2(HY + HS * 0.1)}" stroke="#FFFFFF" stroke-width="1" opacity=".55"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TOKEN_VB[0]} ${TOKEN_VB[1]}" role="img" aria-label="โทเคนสกินขนมหวาน">
  <defs>
    <linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD0E8"/><stop offset=".5" stop-color="#FF94CA"/><stop offset="1" stop-color="#F664AE"/></linearGradient>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFBFDF"/><stop offset="1" stop-color="#F577B8"/></linearGradient>
    <linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F45CAA"/><stop offset="1" stop-color="#D73C8E"/></linearGradient>
    <linearGradient id="${u}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF2F8"/><stop offset="1" stop-color="#EBDDFF"/></linearGradient>
    <linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF2B0"/><stop offset=".5" stop-color="#FFD34A"/><stop offset="1" stop-color="#E8A21A"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0F8"/><stop offset=".35" stop-color="#FFB3DC"/><stop offset=".7" stop-color="#FF6FB8"/><stop offset="1" stop-color="#E8409A"/></radialGradient>
    <linearGradient id="${u}r" gradientUnits="userSpaceOnUse" x1="-150" y1="0" x2="150" y2="0"><stop offset="0" stop-color="#FFA6D2"/><stop offset=".25" stop-color="#FFE38A"/><stop offset=".5" stop-color="#9DEFCF"/><stop offset=".75" stop-color="#9FD6FF"/><stop offset="1" stop-color="#CDB5FF"/></linearGradient>
    <radialGradient id="${u}y"><stop offset="0" stop-color="#FFE58A" stop-opacity=".85"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}q"><stop offset="0" stop-color="#FFC2E0" stop-opacity=".85"/><stop offset="1" stop-color="#FFC2E0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}z" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFFDEB"/><stop offset=".55" stop-color="#FFE27A"/><stop offset="1" stop-color="#FFC93F"/></radialGradient>
    <radialGradient id="${u}x" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFF5FA"/><stop offset=".55" stop-color="#FFC2E0"/><stop offset="1" stop-color="#FF8CC6"/></radialGradient>
    <filter id="${u}s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
    <clipPath id="${u}L"><path d="${LOOP}"/></clipPath><clipPath id="${u}W"><path d="${LOWER}"/></clipPath><clipPath id="${u}T"><path d="${TAIL}"/></clipPath>
    <clipPath id="${u}V"><path d="${WING}"/></clipPath><clipPath id="${u}H"><path d="${HEART}"/></clipPath><clipPath id="${u}K"><path d="${DROP}"/></clipPath><clipPath id="${u}j"><ellipse rx="7.6" ry="6.2"/></clipPath>
    <linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAFFF9"/><stop offset=".5" stop-color="#9AF5DE"/><stop offset="1" stop-color="#52DDBA"/></linearGradient>
  </defs>
  ${orbit('M-150 0A150 40 0 0 1 150 0')}
  <g transform="translate(0 3.5)" fill="#B0568E" stroke="#B0568E" stroke-width="13" stroke-linejoin="round" opacity=".2" filter="url(#${u}s)">${both(SIL)}</g>
  <g fill="#EFC2DE" stroke="#EFC2DE" stroke-width="15" stroke-linejoin="round">${both(SIL)}</g>
  <g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round">${both(SIL)}</g>
  ${both(HALF)}
  ${both(LOWHALF)}
  ${both(LOOPHALF)}
  ${both(WINGHALF)}
  <g transform="translate(${cx} ${CY})"><path d="${CROWN}" fill="url(#${u}g)" stroke="${GD}" stroke-width="1.4" stroke-linejoin="round"/>
    <g fill="#FFF4B8" stroke="${GD}" stroke-width="1">${[[-1.12, -1.05], [0, -1.3], [1.12, -1.05]].map(([a, b]) => `<circle cx="${n2(a * cs)}" cy="${n2(b * cs - cs * 0.1)}" r="${n2(cs * 0.2)}"/>`).join('')}</g>
    <path d="M0 -9.6L2.6 -6.3L0 -3L-2.6 -6.3Z" fill="#FF6FB8" stroke="${GD}" stroke-width=".8" stroke-linejoin="round"/></g>
  <path d="${HEART}" fill="${GD}" stroke="${GD}" stroke-width="7.4" stroke-linejoin="round"/>
  <path d="${HEART}" fill="url(#${u}h)" stroke="url(#${u}g)" stroke-width="4.2" stroke-linejoin="round"/>
  <g clip-path="url(#${u}H)">${GEM_FACETS}</g>
  <path d="${HEART}" fill="none" stroke="url(#${u}g)" stroke-width="4.2" stroke-linejoin="round"/>
  <ellipse cx="${n2(cx - HS * 0.48)}" cy="${n2(HY - HS * 0.3)}" rx="${n2(HS * 0.2)}" ry="${n2(HS * 0.1)}" transform="rotate(-35 ${n2(cx - HS * 0.48)} ${n2(HY - HS * 0.3)})" fill="#FFFFFF" opacity=".9"/>
  <g class="it-tw" style="--d:.5s">${glint(n2(cx + HS * 0.42), n2(HY - HS * 0.12), n2(HS * 0.17))}</g>
  <circle cx="${cx}" cy="137" r="3.8" fill="url(#${u}g)" stroke="${GD}" stroke-width="1.2"/>
  <path d="${DROP}" fill="url(#${u}h)" stroke="${GD}" stroke-width="3.4" stroke-linejoin="round"/>
  <g clip-path="url(#${u}K)"><path d="M${cx} 144L${cx} 172M${cx - 7.5} 155L${cx + 7.5} 155" stroke="#FFFFFF" stroke-width=".9" opacity=".6"/><path d="M${cx} 144L${cx - 7.5} 155L${cx} 155Z" fill="#FFFFFF" opacity=".35"/></g>
  <path d="${DROP}" fill="none" stroke="url(#${u}g)" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M${cx - 4.2} 141L${cx + 4.2} 141L${cx + 2.6} 145.4L${cx - 2.6} 145.4Z" fill="url(#${u}g)" stroke="${GD}" stroke-width="1" stroke-linejoin="round"/>
  ${orbit('M150 0A150 40 0 0 1 -150 0')}
  ${full ? `${MACARON}${CANDY}` : ''}
  ${spark(24, 44, 13, true, 0)}${spark(292, 36, 13, true, 0.9)}${spark(302, 196, 10, true, 1.6)}${spark(304, 84, 7, false, 0.4)}${spark(16, 134, 8, false, 1.2)}
  ${full ? `${spark(250, 14, 5, false, 2)}${spark(60, 16, 5, true, 1.4)}${spark(18, 106, 4.5, true, 0.7)}${spark(262, 238, 6, false, 0.2)}` : ''}
</svg>`;
}

// ── ของใช้ร่วมของโทเคนชุดถัดไป (องค์หญิงหิมะ · พี่ชาวี · ลูกคุณหนู) — ทุกอันกรอบภาพ TOKEN_VB ครึ่งขวา = ครึ่งซ้ายสะท้อนที่ x = 160
const quadAt = (a, b, c, t) => { const m = 1 - t; return [0, 1].map((k) => m * m * a[k] + 2 * m * t * b[k] + t * t * c[k]); };
/** ขอบสติกเกอร์ของโทเคน: เงาฟุ้ง + เส้นนอกสีประจำชุด + ขาว รอบรูป sil (sil = รูปทรงล้วน ไม่ใส่สี) */
function tokenSticker(u, sil, line, shade) {
  return `<defs><filter id="${u}S" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <g transform="translate(0 3.5)" fill="${shade}" stroke="${shade}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round" opacity=".2" filter="url(#${u}S)">${sil}</g>
  <g fill="${line}" stroke="${line}" stroke-width="15" stroke-linejoin="round" stroke-linecap="round">${sil}</g>
  <g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="13" stroke-linejoin="round" stroke-linecap="round">${sil}</g>`;
}
/** ดาวแฉกแหลม n×2 จุด: แฉกหลักยาว s แฉกรองยาว s × k2 (k2 = 0 → มีแต่แฉกหลัก) · ซอกลึก s × kin */
function pointStar(x, y, s, n = 8, k2 = 0.45, kin = 0.14) {
  let p = '';
  const step = 360 / n;
  for (let i = 0; i < n; i++) {
    const a = (i * step - 90) * RAD, len = i % 2 && k2 ? s * k2 : s, m = a + (step / 2) * RAD;
    p += `${i ? 'L' : 'M'}${n2(x + Math.cos(a) * len)} ${n2(y + Math.sin(a) * len)}L${n2(x + Math.cos(m) * s * kin)} ${n2(y + Math.sin(m) * s * kin)}`;
  }
  return p + 'Z';
}

// ══ โทเคนสกินองค์หญิงหิมะ — เกล็ดน้ำแข็ง (ผู้ใช้ 8 ธ.ค. 2026 รอบ 2: "องค์หญิงหิมะเป็นเกร็ดน้ำแข็ง") ══
//   เกล็ดหิมะหกแฉกคริสตัล: แฉกหลักมีกิ่งสองคู่ + ปลายเพชร · แฉกเล็กคั่นกลางหกอัน · ดุมหกเหลี่ยมขอบทอง (สีขลิบชุดองค์หญิง) + อัญมณีฟ้า
//   เส้นขอบรวมทั้งเกล็ดเป็นเส้นเดียว (วาดขอบหนาไว้ข้างหลัง แล้วเทสีทับ → รอยต่อกิ่งไม่มีเส้นตัดกันข้างใน)
//   แสงขาวตัดในรูปทุกชิ้น · ประกายน้ำแข็ง + เกล็ดจิ๋วรอบ ๆ
export function snowTokenSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const cx = 160, cy = 128, LINE = '#3F68B8', GOLD = '#F4D58D', GOLDD = '#B8862E';
  const at = (a) => `translate(${cx} ${cy}) rotate(${a})`;
  const six = (a0, s) => [0, 60, 120, 180, 240, 300].map((a) => `<g transform="${at(a0 + a)}">${s}</g>`).join('');
  const hex = (r) => Array.from({ length: 6 }, (_, i) => { const a = (i * 60 - 90) * RAD; return `${i ? 'L' : 'M'}${n2(Math.cos(a) * r)} ${n2(Math.sin(a) * r)}`; }).join('') + 'Z';

  // ── แฉกหลัก (ชี้ขึ้น พิกัดเทียบกลางเกล็ด) — ก้าน + ปลายเพชร + กิ่งสองคู่ (ฝั่งขวา = ฝั่งซ้ายสะท้อน)
  const SHAFT = 'M-8.5 -20L-5.6 -80L0 -86L5.6 -80L8.5 -20Z';
  const TIP = 'M0 -111L10.5 -94.5L0 -79L-10.5 -94.5Z';
  const B1 = 'M-5 -37L-30 -63.5Q-34.5 -69 -28.6 -71.6L-3.8 -50.5Z';
  const B2 = 'M-4.4 -60L-19.6 -77.6Q-22.8 -82 -17.8 -84L-3.4 -71.5Z';
  const ARM = `<path d="${SHAFT}"/><path d="${TIP}"/><path d="${B1}"/><path d="${B2}"/><g transform="scale(-1 1)"><path d="${B1}"/><path d="${B2}"/></g>`;
  const MINI = 'M0 -53L5.4 -42L0 -31L-5.4 -42Z';       // แฉกเล็กคั่นระหว่างแฉกหลัก
  const HUB = hex(29);
  const SIL = `${six(0, ARM)}${six(30, `<path d="${MINI}"/>`)}<path transform="translate(${cx} ${cy})" d="${HUB}"/>`;

  // แฉกหลักเทสี (ไล่ตามแนวแฉก: กลางฟ้าเข้ม → ปลายขาวฟ้า) + แสงซีกซ้ายของก้าน/ปลายเพชร (ตัดในรูป)
  const ARMFILL = `<g fill="url(#${u}a)">${ARM}</g>
    <g clip-path="url(#${u}s)"><path d="M0 -20L0 -86L-9 -20Z" fill="#FFFFFF" opacity=".42"/></g>
    <g clip-path="url(#${u}t)"><path d="M0 -111L-11 -94.5L0 -94.5Z" fill="#FFFFFF" opacity=".62"/><path d="M0 -111L11 -94.5L0 -94.5Z" fill="#9CC4F2" opacity=".35"/>
      <path d="M0 -94.5L-11 -94.5L0 -79Z" fill="#FFFFFF" opacity=".25"/></g>
    <g clip-path="url(#${u}b)"><path d="M-7.6 -45.5L-25.5 -64.6" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/></g>
    <g clip-path="url(#${u}c)"><path d="M7.6 -45.5L25.5 -64.6" stroke="#2F5FB0" stroke-width="1.4" stroke-linecap="round" opacity=".22"/></g>`;
  const MINIFILL = `<path d="${MINI}" fill="url(#${u}m)"/><g clip-path="url(#${u}n)"><path d="M0 -53L-6 -42L0 -42Z" fill="#FFFFFF" opacity=".55"/></g>`;

  /** ประกายน้ำแข็ง 8 แฉก + แสงฟุ้งฟ้า · เกล็ดจิ๋วขาวขอบฟ้า */
  const ice = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.3)}" fill="url(#${u}y)"/>
    <path d="${pointStar(x, y, s, 8, 0.45, 0.14)}" fill="url(#${u}z)" stroke="#4F8FD8" stroke-width="${n2(Math.max(0.6, s * 0.06))}" stroke-linejoin="round"/></g>`;
  const flake = (x, y, r, d) => `<g class="it-tw" style="--d:${d}s">${snowflake(x, y, r, '#FFFFFF', n2(r * 0.34))}${snowflake(x, y, r, '#5E9BE6', n2(r * 0.16))}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TOKEN_VB[0]} ${TOKEN_VB[1]}" role="img" aria-label="โทเคนสกินองค์หญิงหิมะ">
  <defs>
    <linearGradient id="${u}a" gradientUnits="userSpaceOnUse" x1="0" y1="-12" x2="0" y2="-111"><stop offset="0" stop-color="#7FAEF0"/><stop offset=".45" stop-color="#B9D8FF"/><stop offset="1" stop-color="#F2F9FF"/></linearGradient>
    <linearGradient id="${u}m" gradientUnits="userSpaceOnUse" x1="0" y1="-31" x2="0" y2="-53"><stop offset="0" stop-color="#9CC2F7"/><stop offset="1" stop-color="#E6F3FF"/></linearGradient>
    <radialGradient id="${u}h" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#F4FAFF"/><stop offset=".6" stop-color="#CFE5FF"/><stop offset="1" stop-color="#A9CBF5"/></radialGradient>
    <radialGradient id="${u}g" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#E9F4FF"/><stop offset=".35" stop-color="#8CC0FF"/><stop offset=".75" stop-color="#4A86E8"/><stop offset="1" stop-color="#2F5FC2"/></radialGradient>
    <linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF8DC"/><stop offset=".4" stop-color="${GOLD}"/><stop offset=".7" stop-color="#E2B458"/><stop offset="1" stop-color="#FBE3A6"/></linearGradient>
    <radialGradient id="${u}w"><stop offset="0" stop-color="#E4F1FF" stop-opacity=".95"/><stop offset=".6" stop-color="#C6E0FF" stop-opacity=".45"/><stop offset="1" stop-color="#C6E0FF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}y"><stop offset="0" stop-color="#CFE6FF" stop-opacity=".85"/><stop offset="1" stop-color="#CFE6FF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}z" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#DCEEFF"/><stop offset="1" stop-color="#9CC8F7"/></radialGradient>
    <filter id="${u}F" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="${u}s"><path d="${SHAFT}"/></clipPath><clipPath id="${u}t"><path d="${TIP}"/></clipPath><clipPath id="${u}n"><path d="${MINI}"/></clipPath>
    <clipPath id="${u}b"><path d="${B1}"/></clipPath><clipPath id="${u}c"><path d="${B1}" transform="scale(-1 1)"/></clipPath>
    <clipPath id="${u}H"><path d="${hex(22.5)}"/></clipPath><clipPath id="${u}J"><circle r="13.5"/></clipPath>
  </defs>
  ${tokenSticker(u, SIL, '#CFE3F7', '#1E3A7A')}
  <circle class="it-glow" cx="${cx}" cy="${cy}" r="70" fill="url(#${u}w)" opacity=".7" filter="url(#${u}F)"/>
  <g fill="${LINE}" stroke="${LINE}" stroke-width="4.6" stroke-linejoin="round">${SIL}</g>
  ${six(30, MINIFILL)}
  ${six(0, ARMFILL)}
  <g transform="translate(${cx} ${cy})">
    <path d="${HUB}" fill="url(#${u}G)"/>
    <path d="${hex(22.5)}" fill="url(#${u}h)" stroke="${GOLDD}" stroke-width="1.3" stroke-linejoin="round"/>
    <g clip-path="url(#${u}H)">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 -15.2L0 -17.4" transform="rotate(${a + 30})" stroke="#FFFFFF" stroke-width="1.2" opacity=".8"/>`).join('')}</g>
    <path d="${HUB}" fill="none" stroke="${GOLDD}" stroke-width="1.3" stroke-linejoin="round"/>
    <circle r="13.5" fill="url(#${u}g)" stroke="#2B56AE" stroke-width="1.4"/>
    <g clip-path="url(#${u}J)"><path d="M0 0L-14 -8L-14 8Z" fill="#FFFFFF" opacity=".22"/><path d="M0 0L14 -8L14 8Z" fill="#1D3F8E" opacity=".18"/>
      <path d="${hex(7)}" fill="#FFFFFF" fill-opacity=".16" stroke="#FFFFFF" stroke-width=".9" stroke-opacity=".75"/></g>
    <ellipse cx="-5.2" cy="-6" rx="3.4" ry="1.8" transform="rotate(-38 -5.2 -6)" fill="#FFFFFF" opacity=".9"/>
    <g class="it-tw" style="--d:.5s">${glint(5.6, 3.4, 2.6)}</g>
  </g>
  ${ice(32, 40, 14, 0)}${ice(290, 42, 12, 0.9)}${ice(296, 196, 10, 1.6)}${flake(290, 120, 8, 0.4)}${flake(26, 160, 8, 1.2)}
  ${full ? `${flake(252, 20, 6, 2)}${ice(72, 18, 6, 1.4)}${ice(18, 104, 5, 0.7)}${ice(248, 240, 6.5, 0.2)}${flake(66, 236, 5.5, 1.8)}` : ''}
</svg>`;
}

// ══ โทเคนสกินพี่ชาวี — การ์ดวีไอพี (ผู้ใช้ 8 ธ.ค. 2026 รอบ 2: "พี่ชาวีเป็นการ์ดวีไอพี") ══
//   การ์ดดำขอบทองเอียงนิด ๆ ซ้อนบนการ์ดทอง (ภาษาชุด chawee: เรียบ คม หรู ดำ-ทอง) · ชิปทอง + คลื่นแตะจ่าย
//   ตัว VIP ทองหนา (เส้นทางเดินเดียวกับตัวอักษร ไม่พึ่งฟอนต์) · เลขบัตรเป็นจุด · ตราอุ้งเท้าทองในวงกลม · ลายกิโยเช่ทองจาง
//   แสงขาวทุกเส้นอยู่ในรูป (ระหว่างขอบการ์ดกับกรอบทองใน) · แฟลชกล้อง + ประกายทองรอบ ๆ
export function chaweeTokenSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const GOLD = '#F2C65A', GOLDD = '#6E4A12', INK = '#05050A';
  const W = 112, H = 70, R = 16;                                    // ครึ่งกว้าง/ครึ่งสูงการ์ด
  const CARD = `M${-W + R} ${-H}H${W - R}Q${W} ${-H} ${W} ${-H + R}V${H - R}Q${W} ${H} ${W - R} ${H}H${-W + R}Q${-W} ${H} ${-W} ${H - R}V${-H + R}Q${-W} ${-H} ${-W + R} ${-H}Z`;
  const FRONT = 'translate(166 146) rotate(-8)', BACK = 'translate(148 128) rotate(-17)';
  const SIL = `<path transform="${BACK}" d="${CARD}"/><path transform="${FRONT}" d="${CARD}"/>`;
  const VIP = 'M-22 -38L-4 4L14 -38M32 -38L32 4M50 4L50 -38L64 -38Q80 -38 80 -24.5Q80 -11 64 -11L50 -11';
  const dots = [-88, -58, -28, 2].map((x0) => [0, 6, 12, 18].map((d) => `<circle cx="${x0 + d}" cy="37" r="2.2"/>`).join('')).join('');

  const flash = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.6)}" fill="url(#${u}l)"/>
    <g stroke="#9FB3D9" stroke-width="${n2(Math.max(0.5, s * 0.05))}" stroke-linejoin="round">${glint(x, y, s)}<g transform="rotate(45 ${x} ${y})">${glint(x, y, n2(s * 0.45))}</g></g></g>`;
  const gold = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.3)}" fill="url(#${u}y)"/>
    <path d="${pointStar(x, y, s, 4, 0, 0.16)}" fill="url(#${u}G)" stroke="#B4842A" stroke-width="${n2(Math.max(0.5, s * 0.06))}" stroke-linejoin="round"/></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TOKEN_VB[0]} ${TOKEN_VB[1]}" role="img" aria-label="โทเคนสกินพี่ชาวี">
  <defs>
    <linearGradient id="${u}k" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3A3D4A"/><stop offset=".45" stop-color="#1A1B22"/><stop offset="1" stop-color="#07070B"/></linearGradient>
    <linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".3" stop-color="#F2C65A"/><stop offset=".55" stop-color="#C8962E"/><stop offset=".75" stop-color="#F7D77A"/><stop offset="1" stop-color="#B4842A"/></linearGradient>
    <linearGradient id="${u}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1C2"/><stop offset=".5" stop-color="#E9BE5A"/><stop offset="1" stop-color="#C7922C"/></linearGradient>
    <linearGradient id="${u}v" gradientUnits="userSpaceOnUse" x1="0" y1="-42" x2="0" y2="8"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".35" stop-color="#F6CF66"/><stop offset=".7" stop-color="#C8962E"/><stop offset="1" stop-color="#F3D27A"/></linearGradient>
    <radialGradient id="${u}l"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".45" stop-color="#DDEBFF" stop-opacity=".55"/><stop offset="1" stop-color="#DDEBFF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}y"><stop offset="0" stop-color="#FFE58A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient>
    <filter id="${u}F" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="${u}C"><path d="${CARD}"/></clipPath>
  </defs>
  ${tokenSticker(u, SIL, '#E9C76A', '#000000')}
  <path class="it-glow" transform="translate(160 138)" d="M-120 -40Q0 -110 120 -40Q140 60 0 90Q-140 60 -120 -40Z" fill="#FFD879" opacity=".35" filter="url(#${u}F)"/>
  <g transform="${BACK}">
    <path d="${CARD}" fill="url(#${u}c)"/>
    <g clip-path="url(#${u}C)"><path d="M-60 -80L-20 -80L-80 80L-120 80Z" fill="#FFFFFF" opacity=".22"/>
      ${full ? `<g stroke="#B07E22" stroke-width=".8" opacity=".5">${[-80, -50, -20, 10, 40, 70, 100].map((x) => `<path d="M${x} -76L${x - 34} 76"/>`).join('')}</g>` : ''}</g>
    <path d="${CARD}" fill="none" stroke="${GOLDD}" stroke-width="2.6"/>
    <path d="M${-W + 9 + 10} ${-H + 9}H${W - 19}Q${W - 9} ${-H + 9} ${W - 9} ${-H + 19}V${H - 19}Q${W - 9} ${H - 9} ${W - 19} ${H - 9}H${-W + 19}Q${-W + 9} ${H - 9} ${-W + 9} ${H - 19}V${-H + 19}Q${-W + 9} ${-H + 9} ${-W + 19} ${-H + 9}Z" fill="none" stroke="#FFF1C4" stroke-width="1.3" opacity=".9"/>
    <path d="${pointStar(-86, -44, 9, 4, 0, 0.18)}" fill="#1A1B22" opacity=".85"/>
  </g>
  <g transform="${FRONT}">
    <path d="${CARD}" fill="url(#${u}k)"/>
    <g clip-path="url(#${u}C)">
      <path d="M-30 -80L12 -80L-48 80L-90 80Z" fill="#FFFFFF" opacity=".06"/>
      ${full ? `<g fill="none" stroke="#E2B858" stroke-width=".9" opacity=".22">${[34, 48, 62, 76, 90].map((r) => `<circle cx="${W}" cy="${H}" r="${r}"/>`).join('')}</g>` : ''}
    </g>
    <path d="${CARD}" fill="none" stroke="${INK}" stroke-width="2.6"/>
    <rect x="-103" y="-61" width="206" height="122" rx="10" fill="none" stroke="url(#${u}G)" stroke-width="1.8"/>
    <path d="M-90 -65.6Q-50 -66.8 -6 -66.2" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity=".55"/>
    <rect x="-86" y="-38" width="32" height="26" rx="5" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="1"/>
    <path d="M-86 -29H-76M-86 -21H-76M-64 -29H-54M-64 -21H-54M-76 -38V-12M-64 -38V-12M-76 -25H-64" fill="none" stroke="${GOLDD}" stroke-width=".9" opacity=".75"/>
    ${full ? `<path d="M-44 -31Q-40 -25 -44 -19M-39 -34Q-33 -25 -39 -16M-34 -37Q-26 -25 -34 -13" fill="none" stroke="#E2B858" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>` : ''}
    <path d="${VIP}" fill="none" stroke="${GOLDD}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${VIP}" fill="none" stroke="url(#${u}v)" stroke-width="9.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${VIP}" transform="translate(0 -1.6)" fill="none" stroke="#FFF8DA" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>
    ${full ? `<g fill="#E9D08A" opacity=".85">${dots}</g>` : ''}
    <circle cx="82" cy="36" r="17" fill="#16171D" stroke="url(#${u}G)" stroke-width="1.8"/>
    <g transform="translate(82 36) scale(.78) translate(-16 -18)"><g fill="url(#${u}G)" stroke="${GOLDD}" stroke-width=".8">${PAW_SHAPES}</g></g>
  </g>
  ${flash(30, 40, 13, 0)}${flash(294, 52, 11, 0.9)}${gold(300, 196, 9, 1.6)}${gold(22, 186, 8, 0.4)}${flash(306, 124, 6, 1.2)}
  ${full ? `${gold(252, 20, 5, 2)}${gold(76, 18, 5.5, 1.4)}${flash(14, 110, 5, 0.7)}${gold(276, 246, 6, 0.2)}${flash(44, 246, 5, 1.8)}` : ''}
</svg>`;
}

// ══ โทเคนสกินลูกคุณหนูจอมซน — มงกุฎเจ้าชาย (ผู้ใช้ 8 ธ.ค. 2026 รอบ 2: "ลูกคุณหนูเป็นมงกุฎเจ้าชาย") ══
//   มงกุฎทองห้ายอด ยอดปลายมุก · หมวกกำมะหยี่น้ำเงินราชวงศ์ข้างใน + โค้งทองสองเส้นขึ้นไปหาลูกโลกไม้กางเขน
//   หัวใจแดงกลางยอดกลาง (ลายประจำชุดลูกคุณหนู) + อัญมณีฟ้าสองข้าง · แถบทองฝังทับทิม/ไพลิน/มุก · ขอบขนเออร์มินขาวจุดดำ
//   สีชุด noble: กรมท่า ทอง ขาวมุก แดงเลือดนก · แสงขาวตัดในรูปทุกชิ้น
export function nobleTokenSvg({ detail = 'full', anim = true } = {}) {
  const u = 'tk' + (++seq).toString(36);
  const full = detail !== 'icon';
  const cx = 160, GOLDD = '#7A4A0E', NAVY = '#16205A';
  const MIRROR = `matrix(-1 0 0 1 ${cx * 2} 0)`;
  const both = (s) => `${s}<g transform="${MIRROR}">${s}</g>`;

  const VEL = 'M90 160C90 66 230 66 230 160Z';
  const BODY = 'M76 172L82 108L106 140L122 92L143 134L160 74L177 134L198 92L214 140L238 108L244 172Q160 186 76 172Z';
  const BAND = 'M72 166Q160 182 248 166L248 192Q160 210 72 192Z';
  const ERM = 'M66 190Q160 208 254 190L254 214Q254 222 246 223Q160 240 74 223Q66 222 66 214Z';
  const ARCH = 'M86 104Q98 68 152 60';
  const CROSS = 'M156.6 24h6.8v8h8v6.8h-8V46h-6.8v-7.2h-8V32h8Z';
  const PEARLS = [[82, 101], [122, 85]];
  const HRT = heart(cx, 117, 8.5);
  const SIL = `<path d="${VEL}"/><path d="${BODY}"/><path d="${BAND}"/><path d="${ERM}"/><circle cx="${cx}" cy="60" r="12.5"/><path d="${CROSS}"/>
    ${both(`<path d="${ARCH}" fill="none"/>${PEARLS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.5"/>`).join('')}`)}`;

  // ขนเออร์มิน: หางดำจุดเรียงตามโค้ง (y ตามเส้นบนของขน + 14)
  const ermY = (x) => { const t = (x - 66) / 188; return 190 + 36 * t * (1 - t) + 16.5; };
  // ลายเออร์มิน: หางทรงโพดำ + จุดสามจุดเหนือหาง (แบบตราขุนนาง)
  const tail = (x, y) => `M${x} ${n2(y - 5.6)}C${n2(x + 2.8)} ${n2(y - 2)} ${n2(x + 4)} ${n2(y + 2.6)} ${n2(x + 4.4)} ${n2(y + 6.6)}L${n2(x + 1.6)} ${n2(y + 4.8)}L${x} ${n2(y + 7.8)}L${n2(x - 1.6)} ${n2(y + 4.8)}L${n2(x - 4.4)} ${n2(y + 6.6)}C${n2(x - 4)} ${n2(y + 2.6)} ${n2(x - 2.8)} ${n2(y - 2)} ${x} ${n2(y - 5.6)}Z`
    + [[0, -9.4], [-3.6, -7.6], [3.6, -7.6]].map(([dx, dy]) => `M${n2(x + dx + 1.3)} ${n2(y + dy)}A1.3 1.3 0 1 1 ${n2(x + dx - 1.3)} ${n2(y + dy)}A1.3 1.3 0 1 1 ${n2(x + dx + 1.3)} ${n2(y + dy)}Z`).join('');
  const tails = [86, 114, 142, 178, 206, 234].map((x) => tail(x, n2(ermY(x)))).join('');

  const pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}p)" stroke="#B9A27A" stroke-width=".9"/><circle cx="${n2(x - r * 0.32)}" cy="${n2(y - r * 0.34)}" r="${n2(r * 0.26)}" fill="#FFFFFF" opacity=".9"/>`;
  const gem = (x, y, rx, ry, g) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}${g})" stroke="${GOLDD}" stroke-width="1.2"/>
    <ellipse cx="${n2(x - rx * 0.3)}" cy="${n2(y - ry * 0.38)}" rx="${n2(rx * 0.3)}" ry="${n2(ry * 0.18)}" transform="rotate(-30 ${n2(x - rx * 0.3)} ${n2(y - ry * 0.38)})" fill="#FFFFFF" opacity=".85"/>`;
  const gold = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.3)}" fill="url(#${u}y)"/>
    <path d="${pointStar(x, y, s, 4, 0, 0.16)}" fill="url(#${u}G)" stroke="#B4842A" stroke-width="${n2(Math.max(0.5, s * 0.06))}" stroke-linejoin="round"/></g>`;
  const tw = (x, y, s, d) => `<g class="it-tw" style="--d:${d}s"><circle cx="${x}" cy="${y}" r="${n2(s * 1.5)}" fill="url(#${u}q)"/><g stroke="#C9A65A" stroke-width="${n2(Math.max(0.5, s * 0.06))}">${glint(x, y, s)}</g></g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TOKEN_VB[0]} ${TOKEN_VB[1]}" role="img" aria-label="โทเคนสกินลูกคุณหนูจอมซน">
  <defs>
    <linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".3" stop-color="#F7CF5E"/><stop offset=".55" stop-color="#D19A2C"/><stop offset=".75" stop-color="#FADB7E"/><stop offset="1" stop-color="#BF8A26"/></linearGradient>
    <linearGradient id="${u}B" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A0"/><stop offset=".45" stop-color="#F3C04C"/><stop offset="1" stop-color="#C58A22"/></linearGradient>
    <radialGradient id="${u}v" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#5E80E0"/><stop offset=".5" stop-color="#2C42A6"/><stop offset="1" stop-color="#18256A"/></radialGradient>
    <linearGradient id="${u}e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#FBF7F0"/><stop offset="1" stop-color="#E3DCEB"/></linearGradient>
    <radialGradient id="${u}p" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF6E6"/><stop offset="1" stop-color="#E6D6BC"/></radialGradient>
    <radialGradient id="${u}r" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FF9AAE"/><stop offset=".45" stop-color="#E03458"/><stop offset="1" stop-color="#8E0F2E"/></radialGradient>
    <radialGradient id="${u}b" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#BFE0FF"/><stop offset=".45" stop-color="#4A8BEA"/><stop offset="1" stop-color="#1D3F96"/></radialGradient>
    <radialGradient id="${u}o" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFF8D8"/><stop offset=".45" stop-color="#F7CF5E"/><stop offset="1" stop-color="#B98222"/></radialGradient>
    <radialGradient id="${u}y"><stop offset="0" stop-color="#FFE58A" stop-opacity=".8"/><stop offset="1" stop-color="#FFE58A" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}q"><stop offset="0" stop-color="#FFF4D0" stop-opacity=".9"/><stop offset="1" stop-color="#FFF4D0" stop-opacity="0"/></radialGradient>
    <filter id="${u}F" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7"/></filter>
    <clipPath id="${u}V"><path d="${VEL}"/></clipPath><clipPath id="${u}K"><path d="${BODY}"/></clipPath><clipPath id="${u}N"><path d="${BAND}"/></clipPath>
    <clipPath id="${u}E"><path d="${ERM}"/></clipPath><clipPath id="${u}H"><path d="${HRT}"/></clipPath>
  </defs>
  ${tokenSticker(u, SIL, '#EAD7AE', '#1A2A66')}
  <ellipse class="it-glow" cx="${cx}" cy="140" rx="104" ry="80" fill="#FFE08A" opacity=".35" filter="url(#${u}F)"/>
  <path d="${VEL}" fill="url(#${u}v)" stroke="${NAVY}" stroke-width="2.4"/>
  <g clip-path="url(#${u}V)"><ellipse cx="128" cy="98" rx="22" ry="9" transform="rotate(-24 128 98)" fill="#FFFFFF" opacity=".22"/>
    ${full ? `<g fill="#F3C04C" opacity=".55">${[[116, 116], [142, 104], [178, 104], [204, 116], [160, 92]].map(([x, y]) => `<path d="${pointStar(x, y, 3.2, 4, 0, 0.2)}"/>`).join('')}</g>` : ''}</g>
  ${both(`<path d="${ARCH}" fill="none" stroke="${GOLDD}" stroke-width="7.6" stroke-linecap="round"/><path d="${ARCH}" fill="none" stroke="url(#${u}B)" stroke-width="4.8" stroke-linecap="round"/>
    ${full ? [0.25, 0.5, 0.75].map((t) => { const p = quadAt([86, 104], [98, 68], [152, 60], t); return `<circle cx="${n2(p[0])}" cy="${n2(p[1])}" r="1.7" fill="#FFF8EA" stroke="#B9A27A" stroke-width=".6"/>`; }).join('') : ''}`)}
  <path d="${BODY}" fill="url(#${u}B)"/>
  <g clip-path="url(#${u}K)">
    <path d="M82 108L106 140L76 172ZM122 92L143 134L110 150ZM160 74L177 134L160 150Z" fill="#FFFFFF" opacity=".22"/>
    <path d="M238 108L214 140L244 172ZM198 92L177 134L210 150Z" fill="${GOLDD}" opacity=".14"/>
  </g>
  <path d="${BODY}" fill="none" stroke="${GOLDD}" stroke-width="2.4" stroke-linejoin="round"/>
  ${both(PEARLS.map(([x, y]) => pearl(x, y, 6.6)).join(''))}
  ${gem(125, 128, 6, 8.5, 'b')}${gem(195, 128, 6, 8.5, 'b')}
  <path d="${HRT}" fill="url(#${u}r)" stroke="${GOLDD}" stroke-width="1.6" stroke-linejoin="round"/>
  <g clip-path="url(#${u}H)"><path d="M${cx} 114L${cx - 12} 108L${cx - 12} 124Z" fill="#FFFFFF" opacity=".2"/></g>
  <ellipse cx="${cx - 3.6}" cy="113.4" rx="2.4" ry="1.3" transform="rotate(-35 ${cx - 3.6} 113.4)" fill="#FFFFFF" opacity=".9"/>
  <path d="${CROSS}" fill="url(#${u}G)" stroke="${GOLDD}" stroke-width="1.6" stroke-linejoin="round"/>
  <circle cx="${cx}" cy="60" r="12" fill="url(#${u}o)" stroke="${GOLDD}" stroke-width="1.8"/>
  <path d="M${cx - 12} 60Q${cx} 64 ${cx + 12} 60M${cx} 48V72" fill="none" stroke="${GOLDD}" stroke-width="1.3" opacity=".7"/>
  <ellipse cx="${cx - 4.6}" cy="54.6" rx="3" ry="1.6" transform="rotate(-35 ${cx - 4.6} 54.6)" fill="#FFFFFF" opacity=".85"/>
  <path d="${ERM}" fill="url(#${u}e)" stroke="#8E86A8" stroke-width="2"/>
  <g clip-path="url(#${u}E)"><path d="M66 218Q160 236 254 218L254 240L66 240Z" fill="#CFC5DE" opacity=".45"/></g>
  ${full ? `<g fill="#1B1F33">${`<path d="${tails}"/>`}</g>` : ''}
  <path d="${BAND}" fill="url(#${u}B)" stroke="${GOLDD}" stroke-width="2.2" stroke-linejoin="round"/>
  <g clip-path="url(#${u}N)"><path d="M84 172.6Q160 187.4 236 172.6" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" opacity=".6"/></g>
  ${full ? [[96, 180.8], [140, 187.4], [180, 187.4], [224, 180.8]].map(([x, y]) => pearl(x, y, 3.4)).join('') : ''}
  ${gem(118, 186, 6, 6.6, 'b')}${gem(202, 186, 6, 6.6, 'b')}${gem(cx, 188, 9, 7.4, 'r')}
  ${gold(34, 44, 13, 0)}${gold(290, 48, 11, 0.9)}${tw(298, 188, 9, 1.6)}${tw(24, 176, 8, 0.4)}${gold(300, 120, 6, 1.2)}
  ${full ? `${tw(250, 20, 5, 2)}${gold(74, 18, 5.5, 1.4)}${tw(16, 110, 5, 0.7)}${gold(270, 244, 6, 0.2)}${tw(46, 244, 5, 1.8)}` : ''}
</svg>`;
}

/**
 * ของใช้ทั้งหมด — หน้า Lab สร้างปุ่ม/ข้อมูลจากตารางนี้
 * vb = [กว้าง, สูง] ของ viewBox (ใช้คิดสัดส่วนตอนบันทึกเป็นภาพ) · svg(opts) = ภาพ
 */
export const ITEMS = [
  {
    id: 'sweetTicket',
    name: 'ตั๋วกาช่าสกินขนมหวาน',
    kind: 'ตั๋วสุ่ม',
    use: 'ใช้แทนทอง สุ่มตู้กาช่าสกินเหมียวขนมหวานมหัศจรรย์ได้ 1 ครั้ง',
    from: 'แจกในวันกิจกรรม',
    vb: TK_VB,
    svg: sweetTicketSvg,
  },
  {
    id: 'snowTicket',
    name: 'ตั๋วกาช่าสกินองค์หญิงหิมะ',
    kind: 'ตั๋วสุ่ม',
    use: 'ใช้แทนทอง สุ่มตู้กาช่าสกินองค์หญิงหิมะได้ 1 ครั้ง',
    from: 'แจกในวันกิจกรรม',
    vb: TK_VB,
    svg: snowTicketSvg,
  },
  {
    id: 'chaweeTicket',
    name: 'ตั๋วกาช่าสกินพี่ชาวี',
    kind: 'ตั๋วสุ่ม',
    use: 'ใช้แทนทอง สุ่มตู้กาช่าสกินพี่ชาวีได้ 1 ครั้ง',
    from: 'แจกในวันกิจกรรม',
    vb: TK_VB,
    svg: chaweeTicketSvg,
  },
  {
    id: 'nobleTicket',
    name: 'ตั๋วกาช่าสกินลูกคุณหนูจอมซน',
    kind: 'ตั๋วสุ่ม',
    use: 'ใช้แทนทอง สุ่มตู้กาช่าสกินลูกคุณหนูจอมซนได้ 1 ครั้ง',
    from: 'แจกในวันกิจกรรม',
    vb: TK_VB,
    svg: nobleTicketSvg,
  },
  {
    id: 'rainbowTicket',
    name: 'ตั๋วกาช่ารุ้ง',
    kind: 'ตั๋วสุ่ม (ใช้ได้ทุกตู้)',
    use: 'ใช้แทนทอง สุ่มกาช่าสกินได้ทุกตู้ 1 ครั้ง',
    from: 'แจกในวันกิจกรรม',
    vb: TK_VB,
    svg: rainbowTicketSvg,
  },
  {
    id: 'sweetToken',
    name: 'โทเคนสกินขนมหวาน',
    kind: 'โทเคนสะสม',
    type: 'token',
    skin: 'เหมียวขนมหวานมหัศจรรย์',
    use: 'สะสมครบ 30 อัน แลกสกินเหมียวขนมหวานมหัศจรรย์ ได้ที่ปุ่มแลกโทเคนหน้าตู้กาช่า',
    from: 'สุ่มจากตู้กาช่าของสกินนี้ (ออกเป็นก้อน 1 / 3 / 5 / 8 / 10 อัน)',
    vb: TOKEN_VB,
    svg: sweetTokenSvg,
  },
  {
    id: 'snowToken',
    name: 'โทเคนสกินองค์หญิงหิมะ',
    kind: 'โทเคนสะสม',
    type: 'token',
    skin: 'องค์หญิงหิมะ',
    use: 'สะสมครบ 30 อัน แลกสกินองค์หญิงหิมะ ได้ที่ปุ่มแลกโทเคนหน้าตู้กาช่า',
    from: 'สุ่มจากตู้กาช่าของสกินนี้ (ออกเป็นก้อน 1 / 3 / 5 / 8 / 10 อัน)',
    vb: TOKEN_VB,
    svg: snowTokenSvg,
  },
  {
    id: 'chaweeToken',
    name: 'โทเคนสกินพี่ชาวี',
    kind: 'โทเคนสะสม',
    type: 'token',
    skin: 'พี่ชาวี',
    use: 'สะสมครบ 30 อัน แลกสกินพี่ชาวี ได้ที่ปุ่มแลกโทเคนหน้าตู้กาช่า',
    from: 'สุ่มจากตู้กาช่าของสกินนี้ (ออกเป็นก้อน 1 / 3 / 5 / 8 / 10 อัน)',
    vb: TOKEN_VB,
    svg: chaweeTokenSvg,
  },
  {
    id: 'nobleToken',
    name: 'โทเคนสกินลูกคุณหนูจอมซน',
    kind: 'โทเคนสะสม',
    type: 'token',
    skin: 'ลูกคุณหนูจอมซน',
    use: 'สะสมครบ 30 อัน แลกสกินลูกคุณหนูจอมซน ได้ที่ปุ่มแลกโทเคนหน้าตู้กาช่า',
    from: 'สุ่มจากตู้กาช่าของสกินนี้ (ออกเป็นก้อน 1 / 3 / 5 / 8 / 10 อัน)',
    vb: TOKEN_VB,
    svg: nobleTokenSvg,
  },
];
