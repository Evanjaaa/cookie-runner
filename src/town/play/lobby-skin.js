// src/town/play/lobby-skin.js — หน้าตาปุ่มขวา 4 ปุ่มของหน้าเข้าเกม (ตามแบบที่ผู้ใช้ออกไว้ · 18 ธ.ค. 2026)
//   จ๊ะเอ๋     = เม็ดชมพูขาว ขอบชมพู ขอบล่างหนาเป็นริมนุ่ม + หัวใจคู่มุมขวาบน/ซ้ายล่าง
//   ท่วงทำนอง = เม็ดฟ้าอ่อน + เส้นประฟ้าเยื้องขึ้นซ้าย + ดาวเล็ก 3 ดวงบนเส้นล่าง
//   คีบของ    = ริบบิ้นปลายหางแฉก สีครีม ขอบชมพูสองชั้นตัดม่วง + ประกายดาวเหลืองมุมซ้ายบน
// ปุ่มทั้ง 4 ขนาดเท่ากัน (480×124 หน่วยหน้าจอ) ภาพเป็น SVG ในหน่วยเดียวกันจึงคมทุกจอ · ของประดับล้นกรอบได้ (overflow visible)
// ตัวหนังสือเป็น HTML ทับ (สี/ขอบตัวอักษรอยู่ใน play.css ตาม data-game)

export const MB_W = 480, MB_H = 124;

const heart = (x, y, s, rot, fill) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 10C-15 1-15-9-7.5-11.5-3.4-12.8 0-10 0-6.6 0-10 3.4-12.8 7.5-11.5 15-9 15 1 0 10Z" fill="${fill}"/><ellipse cx="-6.6" cy="-6.4" rx="3.4" ry="2" transform="rotate(-32 -6.6 -6.4)" fill="#FFF" opacity=".85"/></g>`;

const star5 = (x, y, r) => {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.48 : r;
    d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`;
  }
  return d + 'Z';
};

const sparkle = (x, y, R) => {
  const q = R * 0.13;
  return `<path d="M${x} ${y - R}Q${x + q} ${y - q} ${x + R} ${y}Q${x + q} ${y + q} ${x} ${y + R}Q${x - q} ${y + q} ${x - R} ${y}Q${x - q} ${y - q} ${x} ${y - R}Z" fill="url(#plMbSpk)" stroke="#F2B200" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<ellipse cx="${x - R * 0.12}" cy="${y - R * 0.3}" rx="${R * 0.07}" ry="${R * 0.2}" fill="#FFF" opacity=".9"/>`;
};

// ริบบิ้นหางแฉก หดเข้าด้านในทีละ d (คำนวณขอบเฉียงให้ขนานเดิม)
const ribbon = (d) => {
  const L = 10 + d, T = d, B = MB_H - d, RX = 470 - 1.787 * d, NX = 432 - 1.174 * d;
  return `M${L + 4} ${T}H${RX.toFixed(1)}L${NX.toFixed(1)} 62L${RX.toFixed(1)} ${B}H${L + 4}Q${L} ${B} ${L} ${B - 4}V${T + 4}Q${L} ${T} ${L + 4} ${T}Z`;
};

const SKIN = {
  peek: () => `<defs>
    <linearGradient id="plMbPkR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA9CC"/><stop offset=".6" stop-color="#FF94C0"/><stop offset="1" stop-color="#F27CB0"/></linearGradient>
    <linearGradient id="plMbPkF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBFD"/><stop offset="1" stop-color="#FFE8F1"/></linearGradient>
    <linearGradient id="plMbPkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".95"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="plMbPkH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9AC3"/><stop offset="1" stop-color="#FF5797"/></linearGradient>
  </defs>
  <rect x="2" y="2" width="476" height="120" rx="60" fill="url(#plMbPkR)"/>
  <rect x="8" y="7" width="464" height="98" rx="49" fill="url(#plMbPkF)"/>
  <rect x="44" y="13" width="392" height="22" rx="11" fill="url(#plMbPkG)"/>
  <path d="M84 113H396" stroke="#FFC2DB" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
  <g class="dec">${heart(420, 0, 1, -12, 'url(#plMbPkH)')}${heart(458, 26, 1.5, 14, 'url(#plMbPkH)')}${heart(14, 88, 1.4, -16, 'url(#plMbPkH)')}${heart(44, 116, 1.04, 10, 'url(#plMbPkH)')}</g>`,

  melody: () => `<defs>
    <linearGradient id="plMbMlF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6F6FF"/><stop offset="1" stop-color="#CBEAFC"/></linearGradient>
    <linearGradient id="plMbMlG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".9"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></linearGradient>
  </defs>
  <rect x="14" y="12" width="466" height="112" rx="56" fill="url(#plMbMlF)"/>
  <rect x="58" y="19" width="372" height="20" rx="10" fill="url(#plMbMlG)"/>
  <rect x="2.5" y="2.5" width="462" height="108" rx="54" fill="none" stroke="#7DC7EE" stroke-width="5" stroke-dasharray="34 19" stroke-linecap="round"/>
  <g class="dec" fill="#7CC4EB" stroke="#D2EDFC" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><path d="${star5(104, 110, 12)}"/><path d="${star5(242, 110, 12)}"/><path d="${star5(380, 110, 12)}"/></g>`,

  claw: () => `<defs>
    <linearGradient id="plMbClF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDFB"/><stop offset="1" stop-color="#FFF1EA"/></linearGradient>
    <linearGradient id="plMbClG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF" stop-opacity=".95"/><stop offset="1" stop-color="#FFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="plMbSpk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF27A"/><stop offset="1" stop-color="#FFD21F"/></linearGradient>
  </defs>
  <path d="${ribbon(0)}" fill="#9A63F2"/>
  <path d="${ribbon(2.6)}" fill="#FF6E98"/>
  <path d="${ribbon(8.4)}" fill="#FFF6F8"/>
  <path d="${ribbon(11)}" fill="#FF8DAE"/>
  <path d="${ribbon(13.4)}" fill="url(#plMbClF)"/>
  <rect x="34" y="19" width="340" height="18" rx="9" fill="url(#plMbClG)"/>
  <g class="dec">${sparkle(16, 4, 26)}${sparkle(-14, 18, 10)}${sparkle(-4, 46, 12)}</g>`,
};

/** SVG พื้นปุ่มของเกมนี้ (ใส่ใน .pl-mb .sk) */
export function menuSkin(id) {
  const fn = SKIN[id] || SKIN.peek;
  return `<svg class="sk" viewBox="0 0 ${MB_W} ${MB_H}" aria-hidden="true" focusable="false">${fn()}</svg>`;
}
