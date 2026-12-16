// src/level-road/art.js
// ══ ชิ้นภาพของหน้ารางวัลเลเวล (ผู้ใช้ 16 ธ.ค. 2026 — วาดตามแบบ "หน้าเลเวลใหม่") ══
// หน่วย = พิกเซลของไฟล์แบบ (จอสูง 1057) · กรอบทุกชิ้น = [x, y, กว้าง, สูง] เทียบจุดที่น้องยืน/จุดวางกล่อง
//   ที่นอน กล่องของขวัญ หลอดเลเวล ดาว = ภาพ public/level/*.webp (ต้นฉบับ tools/level-art/ → node tools/bake-level-art.mjs)
//   ไฟล์นี้วาดเองแค่กรอบคำพูด (เวกเตอร์เบา ๆ คมทุกจอ)
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}">${body}</svg>`;
const P = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;

export const STAR_DY = 82;
export const BED_BOX = [-215, -190, 430, 320];
export const GIFT_BOX = [-105, -212, 210, 226];
/** ที่นอนสี่แบบต่อธีม วนตามเลเวล (bed-<ธีม>-0..3) */
export const BED_N = 4;

// ══ ดาวเลขเลเวล ══ (กว้าง ~96) เนื้อเหลืองสองโทนตามแบบ
export const STAR_BOX = [-52, -52, 104, 100];
// ══ กรอบคำพูดของรางวัล ══ (302 × 200) วงรีหางซ้ายล่าง ขอบสี เส้นประใน + ของตกแต่งสองมุม
export const BUB_BOX = [-157, -106, 314, 214];
const BUB_OUT = 'M0-99.5C84-99.5 150.5-55 150.5 0S84 99.5 0 99.5C-33 99.5-62 93-87 82L-120 88C-133 89-138 78-131 68L-118 56C-138 41-150.5 22-150.5 0-150.5-55-84-99.5 0-99.5Z';
const BUB_IN = 'M0-89C78-89 140-49.5 140 0S78 89.5 0 89.5C-32 89.5-61 83-86 71.5L-124 78-112.5 56.5C-130 41-140 22-140 0-140-49.5-78-89 0-89Z';
const INK = '#4A3B45';
/** ของตกแต่งมุมขวาล่างตามธีม (ธีมแรก = สตรอว์เบอร์รี่ตามแบบ) */
const DECO = {
  room: '<path d="M78 44C86 32 100 34 106 38 110 30 124 28 130 40 142 44 146 54 138 62 140 76 124 94 104 96 82 98 72 84 72 66 72 56 74 50 78 44Z" fill="#FADDE5"/><path d="M84 46C92 38 106 42 114 46 126 48 134 56 132 66 128 80 112 90 98 90 84 88 79 76 79 64 79 56 80 50 84 46Z" fill="#F09BB0"/><path d="M110 50C104 46 98 45 98 41 100 37 108 41 113 46 115 40 119 36 123 39 125 43 120 47 117 50 125 52 130 55 128 58 124 61 117 57 112 54 109 59 106 63 103 61 102 57 107 53 110 50Z" fill="#C9F2D0"/><g fill="#FFFFFF" stroke="none"><ellipse cx="91" cy="54" rx="2.6" ry="3"/><ellipse cx="93" cy="66" rx="2.4" ry="2.6"/><ellipse cx="104" cy="76" rx="3" ry="3.2"/><ellipse cx="90" cy="80" rx="2.4" ry="2.6"/><ellipse cx="118" cy="67" rx="2.6" ry="2.4"/></g>',
  flower: '<path d="M106 34C116 30 126 36 126 45 138 46 144 58 136 67 142 78 132 90 121 87 115 97 98 97 93 87 80 89 72 77 78 67 70 57 78 45 89 46 90 38 98 33 106 34Z" fill="#FFF0F6"/><path d="M106 41C113 38 121 43 119 52 128 50 137 57 130 66 137 73 130 84 119 80 116 90 100 91 97 80 86 84 77 74 84 66 76 58 85 49 95 52 94 44 100 40 106 41Z" fill="#FFA9CB"/><circle cx="107" cy="66" r="9.5" fill="#FFE07A"/>',
  cloud: '<path d="M78 90C62 88 62 66 78 64 78 46 98 40 108 50 122 42 138 54 134 66 148 70 146 90 130 90Z" fill="#E4F0FF"/><path d="M82 83C72 82 72 71 83 70 82 56 98 50 107 59 118 52 130 60 126 71 137 73 136 83 127 83Z" fill="#FFFFFF"/><path d="M94 70h.1M112 70h.1" stroke-width="4" stroke-linecap="round"/><path d="M99 73C101 76 103 76 103 73 103 76 106 76 107 73" fill="none"/>',
  rainbow: '<path d="M66 84C66 56 82 38 106 38S146 56 146 84C146 92 136 94 132 88L80 88C76 94 66 92 66 84Z" fill="#FFF3FA"/><g fill="none" stroke-width="6.4"><path d="M76 82C76 60 88 47 106 47S136 60 136 82" stroke="#FF9DB8"/><path d="M82.4 82C82.4 64 92 53.4 106 53.4S129.6 64 129.6 82" stroke="#FFE28A"/><path d="M88.8 82C88.8 68 96 59.8 106 59.8S123.2 68 123.2 82" stroke="#A6E8D2"/><path d="M95.2 82C95.2 72 100 66 106 66S116.8 72 116.8 82" stroke="#BDA6FF"/></g><path d="M68 90C62 88 63 78 71 78 73 72 83 72 85 78 92 79 91 90 85 90Z" fill="#FFFFFF"/><path d="M127 90C121 88 122 78 130 78 132 72 142 72 144 78 151 79 150 90 144 90Z" fill="#FFFFFF"/>',
  sunset: '<circle cx="107" cy="64" r="33" fill="#FFF1D6"/><g fill="#FFC36B">' + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M-4.6-17C-3-25 3-25 4.6-17Z" transform="translate(107 64) rotate(${a})"/>`).join('') + '</g><circle cx="107" cy="64" r="15.5" fill="#FFD978"/><path d="M101 62h.1M113 62h.1" stroke-width="3.6" stroke-linecap="round"/><path d="M103.5 66C105 69 107 68 107 66 107 68 109.5 69 111 66" fill="none"/>',
  night: '<path d="M96 32C122 28 146 50 138 74 130 96 102 102 84 88 70 78 76 66 88 66 84 50 86 36 96 32Z" fill="#E7E0FF"/><path d="M104 40C122 42 134 58 128 74 120 92 98 92 86 80 102 82 116 64 104 40Z" fill="#FFE793"/><path d="M88 44L91 51 98 52 93 57 94 64 88 60 82 64 83 57 78 52 85 51Z" fill="#FFF3B8"/>',
};
/** สีขอบกรอบคำพูดของแต่ละธีม (สลับกันตามเลเวล — สองสีแรกตามแบบ: มิ้นต์ / ชมพู) */
export const BUB_TINT = {
  room: ['#C9F2D0', '#FFCDE6', '#FFE6B0', '#DCCBFF'], flower: ['#FFD0E2', '#CBF0BE', '#FFEBA6', '#DCCBFF'], cloud: ['#C7E2FF', '#FFD6E8', '#DCE6FF', '#FFF0BE'],
  rainbow: ['#FFCBE6', '#C4F2E4', '#D9CBFF', '#FFEBA6'], sunset: ['#FFD3B4', '#FFC3CC', '#FFE7A6', '#F1CBF0'], night: ['#D2C8FF', '#FFEBB0', '#C3E4FF', '#F2CDF4'],
};
const bubCache = new Map();
/** tint = สีขอบเอง (กรอบของรางวัลใหญ่ใช้สีทอง) */
export function bubbleSvg(theme, i, tint) {
  const list = tint ? [tint] : BUB_TINT[theme] || BUB_TINT.room, k = ((i % list.length) + list.length) % list.length, key = theme + k + (tint || '');
  if (bubCache.has(key)) return bubCache.get(key);
  const s = svg(BUB_BOX,
    P(BUB_OUT, list[k], `stroke="${INK}" stroke-width="1.1"`) + P(BUB_IN, '#FFFFFF', `stroke="${INK}" stroke-width="1" stroke-dasharray="5.4 3.6"`)
    + `<g stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"><path d="M-131-66C-131-76-118-78-112-74-110-80-98-80-95-72-92-62-100-48-108-47-118-46-131-56-131-66Z" fill="#FADDE5"/><path d="M-125-65C-126-72-114-73-110-67-110-75-100-75-99-69-97-62-103-53-108-52-115-52-125-58-125-65Z" fill="#F09BB0"/>${DECO[theme] || DECO.room}</g>`);
  bubCache.set(key, s);
  return s;
}

/** SVG → URL ใช้เป็นรูป (ตัวเดิมคืน URL เดิม — เบราว์เซอร์แปลงภาพครั้งเดียว) */
const urls = new Map();
export function svgUrl(s) {
  if (!urls.has(s)) urls.set(s, 'data:image/svg+xml,' + encodeURIComponent(s));
  return urls.get(s);
}
