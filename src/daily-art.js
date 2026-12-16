// src/daily-art.js
// ══ ชิ้นภาพของหน้าเช็คอินรายวันแบบใหม่ (ผู้ใช้ 16 ธ.ค. 2026 · แบบ "หน้าเช็ครายวันใหม่") ══
// ปฏิทินตั้งโต๊ะ: ดาวลายตารางสีเหลืองขอบชมพู (วันที่ 1–6) · เลขบอลลูนสีฟ้า · ลูกโป่งหัวใจ · สติกเกอร์ดาว · ตราประทับรับแล้ว
// SVG ล้วน ไม่มีฟิลเตอร์ (เวกเตอร์เบา ๆ คมทุกจอ) · ทุกชิ้นสร้างครั้งเดียวแล้วใช้ URL เดิม

const svg = (box, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`;
const url = (s) => 'data:image/svg+xml,' + encodeURIComponent(s);

/** ดาวห้าแฉกอ้วน (กลาง 0,0) · k = ความมนปลายแฉก · ki = ความมนมุมใน (น้อย = มุมในชัด อ่านเป็นดาวชัด — ผู้ใช้ 16 ธ.ค. ขอทรงดาวชัดขึ้น) */
function starPath(R, r, k = 0.42, dy = 0, ki = k) {
  const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q + dy]; });
  const m = (p, q, t) => `${(p[0] + (q[0] - p[0]) * t).toFixed(1)} ${(p[1] + (q[1] - p[1]) * t).toFixed(1)}`;
  return pts.map((p, i) => { const t = i % 2 ? ki : k; return `${i ? 'L' : 'M'}${m(p, pts[(i + 9) % 10], t)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, pts[(i + 1) % 10], t)}`; }).join('') + 'Z';
}
const STAR = starPath(108, 60, 0.34, 10, 0.14);

/**
 * ดาวลายตาราง ขอบชมพู — ปุ่มวุ้นใส (ผู้ใช้ 16 ธ.ค.: "ปุ่มใสน่ารัก" · ไม่เอาจุดแสงขาวที่ปลายแฉก)
 * เนื้อเหลืองโปร่ง (ลายพื้นกระดาษลอดผ่าน) · เงาทองนุ่มไล่จากขอบเข้ามา · แผ่นแสงวาวโค้งกว้างครึ่งบน · แสงสะท้อนนวลที่ก้น
 * แสงทุกชิ้นตัดอยู่ในรูปดาว ไม่เลยขอบ
 */
const SOFT = (d, col, ws, a) => ws.map((w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" opacity="${a}"/>`).join('');
export const STAR_URL = url(svg('-124 -124 248 248',
  `<path d="${STAR}" fill="url(#f)"/>`
  + `<g clip-path="url(#k)"><path d="${Array.from({ length: 17 }, (_, i) => `M${-120 + i * 15} -124V124M-124 ${-120 + i * 15}H124`).join('')}" stroke="#F2C95C" stroke-width="1.5" opacity=".3"/>`
  + SOFT(STAR, '#F7A63C', [44, 30, 18], 0.12)
  + `<ellipse cx="0" cy="92" rx="52" ry="22" fill="url(#lo)"/>`
  + `<path d="M-96-18C-60-30-30-34 0-34S60-30 96-18L96-130-96-130Z" fill="url(#hi)"/>`
  + `<path d="M-58 18C-30 4 30 4 58 18" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".22"/></g>`
  + `<path d="${STAR}" fill="none" stroke="url(#rim)" stroke-width="9" stroke-linejoin="round"/>`,
  `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8D8" stop-opacity=".72"/><stop offset=".5" stop-color="#FFE98F" stop-opacity=".66"/><stop offset="1" stop-color="#FFD25E" stop-opacity=".82"/></linearGradient>`
  + `<linearGradient id="hi" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="#FFFFFF" stop-opacity=".75"/><stop offset=".9" stop-color="#FFFFFF" stop-opacity=".1"/></linearGradient>`
  + `<linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB6D5"/><stop offset="1" stop-color="#FF8DBE"/></linearGradient>`
  + `<radialGradient id="lo"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".75"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient><clipPath id="k"><path d="${STAR}"/></clipPath>`));

/** สติกเกอร์ดาวเหลืองขอบชมพู มุมขวาบนของกรอบวันที่ 7 */
const S2 = starPath(40, 25, 0.42, 3);
export const STICKER_URL = url(svg('-56 -56 112 112',
  `<path d="${S2}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="16" stroke-linejoin="round"/><path d="${S2}" fill="#FFE27A" stroke="#FFB0D2" stroke-width="5" stroke-linejoin="round"/>`
  + `<path d="M-12-18 -9-10-1-9-9-6-12 2-15-6-23-9-15-10Z" fill="#FFFFFF"/><circle cx="6" cy="-14" r="3" fill="#FFFFFF"/>`));

/** ลูกโป่งหัวใจสองลูก (ชมพูใหญ่ + ฟ้าเล็ก) ขอบสติกเกอร์ขาว — มุมขวาบนของหน้ากระดาษ */
const HEART = 'M0 34C-30 14-46-4-44-22-42-40-22-46 0-28 22-46 42-40 44-22 46-4 30 14 0 34Z';
const balloon = (x, y, s, r, fill, dk, line) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">`
  + `<path d="M0 40C-6 60 8 76 0 96 -6 110 4 122 2 134" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/><path d="M0 40C-6 60 8 76 0 96 -6 110 4 122 2 134" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>`
  + `<path d="${HEART}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="14" stroke-linejoin="round"/><path d="M-6 34 6 34 4 42-4 42Z" fill="${dk}"/>`
  + `<path d="${HEART}" fill="${fill}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/>`
  + `<path d="M24-30C34-26 38-16 34-6" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".95"/><circle cx="32" cy="4" r="2.6" fill="#FFFFFF"/></g>`;
export const BALLOONS_SVG = svg('-80 -80 200 230',
  `<g class="b1">${balloon(-8, -6, 1.05, -8, '#FFD9E8', '#F7A9C7', '#F28DB6')}</g><g class="b2">${balloon(62, 34, 0.7, 10, '#DDF4FF', '#A8DBF6', '#7CC0EC')}</g>`);

/** เลขวันแบบบอลลูนสีฟ้า ขอบสติกเกอร์ขาว (มุมขวาล่างของดาว) */
export const numSvg = (n) => `<svg class="dc-num" viewBox="0 0 60 70" aria-hidden="true"><text x="30" y="56" class="o">${n}</text><text x="30" y="56" class="m">${n}</text><text x="30" y="56" class="f">${n}</text></svg>`;
export const NUM_DEFS = '<svg width="0" height="0" class="dc-defs" aria-hidden="true"><defs><linearGradient id="dcNum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6F0FF"/><stop offset=".5" stop-color="#7FD0FF"/><stop offset="1" stop-color="#3FA6EE"/></linearGradient></defs></svg>';

/** ตราประทับ "รับแล้ว" — วงชมพูรอยตีนแมว (ภาษาของเกม) */
export const STAMP_URL = url(svg('-50 -50 100 100',
  '<circle r="44" fill="#FF8FBE"/><circle r="44" fill="none" stroke="#FFFFFF" stroke-width="4"/><circle r="36" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 4" opacity=".85"/>'
  + '<g fill="#FFFFFF"><path d="M0 2C9 2 18 12 16 20 14 27 7 23 0 23-7 23-14 27-16 20-18 12-9 2 0 2Z"/><ellipse cx="-18" cy="-4" rx="5.5" ry="7.5" transform="rotate(-24 -18 -4)"/><ellipse cx="18" cy="-4" rx="5.5" ry="7.5" transform="rotate(24 18 -4)"/><ellipse cx="-7" cy="-15" rx="5.8" ry="8"/><ellipse cx="7" cy="-15" rx="5.8" ry="8"/></g>'
  + '<ellipse cx="-16" cy="-26" rx="10" ry="5" fill="#FFFFFF" opacity=".4" transform="rotate(-30 -16 -26)"/>'));

// ══ พื้นหลังหน้ากระดาษปฏิทิน (ผู้ใช้ 16 ธ.ค.: วาดฉากหลังให้หน้าครีมเหลือง) ══
// ลายซ้ำจาง ๆ (หัวใจ ดาว รอยตีนแมว จุด) · รุ้งพาสเทลจาง ๆ มุมขวาบนหลังลูกโป่ง · ปุยเมฆพาสเทลเลียบขอบล่าง — จางพอให้ดาวยังเด่น
const heartAt = (x, y, s, c, a) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 7C-7 2-9-2-7-5-5-8-1-7 0-4 1-7 5-8 7-5 9-2 7 2 0 7Z" fill="${c}" opacity="${a}"/>`;
const starAt = (x, y, s, c, a) => `<path transform="translate(${x} ${y}) scale(${s})" d="${starPath(8, 4.4, 0.3, 0.6, 0.12)}" fill="${c}" opacity="${a}"/>`;
const pawAt = (x, y, s, c, a) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${a}"><path d="M0 0C5 0 9 5 8 8 7 11 3 10 0 10-3 10-7 11-8 8-9 5-5 0 0 0Z"/><circle cx="-7" cy="-3" r="2.6"/><circle cx="7" cy="-3" r="2.6"/><circle cx="-2.6" cy="-7.4" r="2.6"/><circle cx="2.6" cy="-7.4" r="2.6"/></g>`;
const glint = (x, y, s, c, a) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-6C.5-1.5 1.5-.5 6 0 1.5.5.5 1.5 0 6-.5 1.5-1.5.5-6 0-1.5-.5-.5-1.5 0-6Z" fill="${c}" opacity="${a}"/>`;
export const PAPER_TILE_URL = url(svg('0 0 160 160',
  heartAt(26, 30, 1.1, '#FFB8D4', 0.5) + starAt(112, 24, 1.1, '#FFD970', 0.6) + pawAt(78, 92, 1, '#D9C4FF', 0.45) + heartAt(142, 112, 0.8, '#A9DBFF', 0.55)
  + glint(30, 128, 1.1, '#FFB8D4', 0.55) + starAt(122, 150, 0.7, '#B8E8D2', 0.6) + glint(150, 62, 0.8, '#FFD970', 0.6)
  + [[60, 18], [96, 60], [16, 82], [46, 148], [130, 88], [100, 132]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${['#FFC7DC', '#FFE29A', '#CDE9FF', '#E2D4FF'][i % 4]}" opacity=".7"/>`).join('')));
/** รุ้งพาสเทลจาง ๆ มีปุยเมฆสองปลาย */
const puffs = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 12C-60 12-62-6-48-8-48-24-26-30-16-18-10-32 14-32 18-16 30-24 48-16 44-2 58 0 58 12 46 12Z" fill="#FFFFFF"/><path d="M-46 12C-54 12-58 6-54 2-40 8 30 8 56 4 58 10 54 12 46 12Z" fill="#F7DDEE"/></g>`;
export const RAINBOW_URL = url(svg('0 0 300 170',
  `<g fill="none" stroke-width="14" opacity=".5">${['#FFB3CC', '#FFD39A', '#FFF0A8', '#BDEBC8', '#B5DCFF', '#D7C2FF'].map((c, i) => `<path d="M${30 + i * 13} 150A${120 - i * 13} ${120 - i * 13} 0 0 1 ${270 - i * 13} 150" stroke="${c}"/>`).join('')}</g>`
  + puffs(48, 146, 0.9) + puffs(254, 146, 0.9)));
/** ปุยเมฆพาสเทลเลียบขอบล่าง (ยืดกว้างเต็มหน้า สัดส่วนปฏิทินคงที่ จึงไม่เบี้ยว) */
export const CLOUDS_URL = url(svg('0 0 1000 120',
  `<path d="M0 120V58C30 34 70 34 92 52 108 22 160 18 182 46 204 30 240 34 252 56 280 26 336 28 352 60 378 42 414 46 424 64 452 40 500 40 514 64 540 44 580 46 592 66 620 36 676 36 690 62 714 46 752 48 764 66 792 36 846 38 862 62 884 46 924 48 936 66 960 50 990 52 1000 60V120Z" fill="#F7E2F4" opacity=".9"/>`
  + `<path d="M0 120V82C24 62 62 62 80 80 100 56 146 56 160 82 182 66 214 68 226 86 250 62 298 62 312 88 334 74 366 76 376 92 404 70 452 70 466 94 490 78 526 80 538 96 562 72 612 72 626 96 650 80 684 82 694 98 720 74 768 74 782 98 806 84 840 86 850 100 876 78 920 78 934 100 956 88 986 90 1000 96V120Z" fill="#FFFFFF"/>`
  + `<path d="M0 120V108C120 100 260 112 400 104 540 98 700 112 840 102 920 98 970 104 1000 106V120Z" fill="#FCEAF3"/>`));
