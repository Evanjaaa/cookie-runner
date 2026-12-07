// ไอคอนปุ่มเมนูหน้าแรก (ร้านเหมียว ตู้กาช่า การ์ดพลัง คลังน้อง กิจกรรม แผนที่ บ้านลูกเหมียว) — ผู้ใช้ 7 พ.ย. 2026
// สไตล์เดียวกับไอคอนวุ้นแถบบน (เพื่อน ข่าวสาร จดหมาย ตั้งค่า — .ico-jelly ใน index.html):
//   เส้นขอบเข้มรอบตัว → เนื้อวุ้นไล่สีบนลงล่าง → แสงฟุ้งก้นวุ้น → แสงขาวมุมบน (ตัดตามรูปทรง) → รายละเอียด + จุดประกาย
// เนื้อวุ้นไล่สามสี เหลืองอ่อน → ชมพู → ฟ้าอ่อน (ผู้ใช้ 7 พ.ย. 2026: ลองฟ้า → ชมพู → "ผสมสีไล่สีเล่นสี")
// รายละเอียดเล็ก ๆ ก็ใช้สามสีนี้สลับกัน (ลูกบอลกาช่า ดาว ริบบิ้น หมุด ฯลฯ)
// วาดเป็น SVG กรอบ 32×32 แล้วแปะลงผ้าใบเดิมของปุ่ม (main.js paintLobbyIcon) — ขนาด/เงาของปุ่มใช้กฎเดิมทั้งหมด

const P = {
  grad: [[0, '#FFEEA6'], [0.5, '#FF9ECB'], [1, '#8CCBF6']],   // มุมซ้ายบน → มุมขวาล่าง
  line: '#A0336F',     // เส้นขอบ (ชมพูเข้มชุดเดียวกับไอคอนแถบบน)
  glow: '#FFF6FB',     // แสงฟุ้งก้นวุ้น
  pink: '#E0559F', pinkSoft: '#FFD0E8',
  yel: '#FFD653', yelLine: '#D4951C', yelSoft: '#FFEFAE',
  blu: '#62B0EA', bluSoft: '#BDE3FF',
};

/**
 * ไอคอนวุ้นหนึ่งอัน
 * layers = รูปทรงที่วาดซ้อนกัน (ตัวหลังทับตัวหน้า) — แต่ละชั้นได้ขอบ + เนื้อ + แสงฟุ้งของตัวเอง
 * shine  = แสงขาวมุมบนของชั้นสุดท้าย (ตัดตามรูปทรงชั้นนั้น) · after = รายละเอียดวาดทับบนสุด
 */
function jelly(key, layers, { shine = '<ellipse cx="11.5" cy="9.5" rx="7" ry="2.3" transform="rotate(-24 11.5 9.5)"/>', after = '', under = '', pal = P } = {}) {
  const id = 'li' + key;
  const body = layers.map((shape, i) => `
    <g fill="none" stroke="${pal.line}" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">${shape}</g>
    <g fill="url(#${id}B)">${shape}</g>
    <g fill="url(#${id}G)">${shape}</g>
    ${i === layers.length - 1 ? `<g clip-path="url(#${id}C)" fill="url(#${id}W)">${shine}</g>` : ''}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="152" height="152">
  <defs>
    <linearGradient id="${id}B" gradientUnits="userSpaceOnUse" x1="6" y1="3" x2="26" y2="29">
      ${pal.grad.map(([o, c]) => `<stop offset="${o}" stop-color="${c}" stop-opacity=".96"/>`).join('')}
    </linearGradient>
    <radialGradient id="${id}G" gradientUnits="userSpaceOnUse" cx="16" cy="30" r="13">
      <stop offset="0" stop-color="${pal.glow}" stop-opacity=".8"/>
      <stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}W" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".08"/>
    </linearGradient>
    <clipPath id="${id}C">${layers[layers.length - 1]}</clipPath>
  </defs>
  ${under}${body}${after}
</svg>`;
}

/** จุดประกายขาวคู่ (แบบไอคอนแถบบน) */
const dots = (x, y) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff"/><circle cx="${x + 1.9}" cy="${y - 0.9}" r=".5" fill="#fff"/>`;
/** ประกายสี่แฉกเล็ก */
const twinkle = (x, y, r, fill = '#fff') =>
  `<path d="M${x} ${y - r}Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y}Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r}Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y}Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z" fill="${fill}"/>`;

// ── ร้านเหมียว: ร้านเล็กหลังคาผ้าใบหยัก ประตูกับหน้าต่าง ──
const AWNING = 'M3.6 10.6a3.4 3.4 0 0 1 3.4-3.4h18a3.4 3.4 0 0 1 3.4 3.4V13a2.48 2.48 0 0 1-4.96 0a2.48 2.48 0 0 1-4.96 0a2.48 2.48 0 0 1-4.96 0a2.48 2.48 0 0 1-4.96 0a2.48 2.48 0 0 1-4.96 0Z';
const SHOP = jelly('shop', [
  '<rect x="5.4" y="12.6" width="21.2" height="15.6" rx="2.4"/>',
  `<path d="${AWNING}"/>`,
], {
  shine: '<ellipse cx="11" cy="8.4" rx="7.4" ry="1.7"/>',
  after: `
    <clipPath id="liShopA"><path d="${AWNING}"/></clipPath>
    <g clip-path="url(#liShopA)" fill="#fff" opacity=".6">
      <rect x="8.56" y="6" width="4.96" height="10"/><rect x="18.48" y="6" width="4.96" height="10"/>
    </g>
    <rect x="13.2" y="18.6" width="5.6" height="9.6" rx="2.2" fill="${P.blu}" stroke="${P.line}" stroke-width=".6"/>
    <circle cx="17.3" cy="23.6" r=".75" fill="${P.yel}"/>
    <rect x="7.6" y="17.4" width="4.2" height="4.2" rx="1.1" fill="#fff" opacity=".78"/>
    <rect x="20.2" y="17.4" width="4.2" height="4.2" rx="1.1" fill="#fff" opacity=".78"/>
    <path d="M7.6 19.5h4.2M9.7 17.4v4.2M20.2 19.5h4.2M22.3 17.4v4.2" stroke="${P.pink}" stroke-width=".7" opacity=".7"/>
    ${dots(6.2, 10)}`,
});

// ── ตู้กาช่า: ตู้กลมหัวโดม ลูกบอลข้างใน ฐานมีช่องหยอดเหรียญ ──
const GACHA = jelly('gacha', [
  '<rect x="13" y="1.9" width="6" height="3" rx="1.2"/><circle cx="16" cy="12.6" r="9.2"/><path d="M9.2 20.6h13.6l1.7 6.1a1.9 1.9 0 0 1-1.8 2.4H9.3a1.9 1.9 0 0 1-1.8-2.4Z"/>',
], {
  shine: '<ellipse cx="12.4" cy="7.6" rx="5.2" ry="2" transform="rotate(-30 12.4 7.6)"/>',
  under: '',
  after: `
    <clipPath id="liGachaG"><circle cx="16" cy="12.6" r="7.6"/></clipPath>
    <g clip-path="url(#liGachaG)">
      <circle cx="11.6" cy="16.4" r="2.9" fill="${P.yel}"/>
      <circle cx="17.2" cy="17.4" r="2.9" fill="${P.blu}"/>
      <circle cx="21.6" cy="13.2" r="2.7" fill="${P.pink}" opacity=".85"/>
      <circle cx="15.6" cy="12" r="2.6" fill="#fff" opacity=".9"/>
      <circle cx="10.6" cy="11" r="2.3" fill="${P.bluSoft}"/>
      <circle cx="19.4" cy="8.6" r="2.2" fill="${P.yelSoft}"/>
    </g>
    <ellipse cx="12.6" cy="8.2" rx="3.4" ry="1.3" transform="rotate(-30 12.6 8.2)" fill="#fff" opacity=".75"/>
    <circle cx="16" cy="24.2" r="2.3" fill="${P.yel}" stroke="${P.yelLine}" stroke-width=".8"/>
    <path d="M16 23.1v2.2" stroke="${P.yelLine}" stroke-width="1" stroke-linecap="round"/>
    <rect x="12.6" y="27.3" width="6.8" height="1.4" rx=".7" fill="${P.pink}" opacity=".75"/>
    ${dots(9.6, 11.2)}`,
});

// ── การ์ดพลัง: การ์ดสองใบซ้อนเอียง ใบหน้ามีดาว ──
const TALENT = jelly('talent', [
  '<rect x="4.6" y="6.4" width="13.4" height="19" rx="2.6" transform="rotate(-13 11.3 15.9)"/>',
  '<rect x="13" y="6.6" width="13.4" height="19" rx="2.6" transform="rotate(9 19.7 16.1)"/>',
], {
  shine: '<ellipse cx="17.4" cy="9" rx="5" ry="1.5" transform="rotate(9 17.4 9)"/>',
  after: `
    <g transform="rotate(9 19.7 16.1)">
      <rect x="14.8" y="8.4" width="9.8" height="15.4" rx="1.6" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>
      <path d="M19.7 11.2l1.45 2.95 3.25.47-2.35 2.29.56 3.24-2.91-1.53-2.91 1.53.56-3.24-2.35-2.29 3.25-.47Z" fill="${P.yel}" stroke="${P.line}" stroke-width=".8" stroke-linejoin="round"/>
    </g>
    ${twinkle(8.4, 12.6, 1.8)}
    ${twinkle(27.4, 5.2, 1.5, P.bluSoft)}
    ${dots(16.4, 9.8)}`,
});

// ── คลังน้อง: หีบสมบัติฟีลกระเป๋า (หูหิ้วบนฝา สายคาด ตัวล็อกรูปหัวใจ) ──
const STASH = jelly('stash', [
  '<rect x="4.4" y="13.6" width="23.2" height="14.6" rx="3.2"/><path d="M4.4 15.4v-2.6a6.2 6.2 0 0 1 6.2-6.2h10.8a6.2 6.2 0 0 1 6.2 6.2v2.6Z"/>',
], {
  shine: '<ellipse cx="11.6" cy="8.8" rx="6.4" ry="1.7"/>',
  under: `
    <path d="M11.6 7.4V5.8a2.6 2.6 0 0 1 2.6-2.6h3.6a2.6 2.6 0 0 1 2.6 2.6v1.6" fill="none" stroke="${P.line}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M11.6 7.4V5.8a2.6 2.6 0 0 1 2.6-2.6h3.6a2.6 2.6 0 0 1 2.6 2.6v1.6" fill="none" stroke="${P.yelSoft}" stroke-width="2" stroke-linecap="round"/>`,
  after: `
    <path d="M4.6 15.4h22.8" stroke="${P.line}" stroke-width=".9" opacity=".55"/>
    <path d="M9.6 6.9v21.2M22.4 6.9v21.2" stroke="${P.blu}" stroke-width="2.2" opacity=".55"/>
    <path d="M6.6 24.6h18.8" stroke="#fff" stroke-width=".8" stroke-dasharray="1.4 1.1" stroke-linecap="round" opacity=".75"/>
    <rect x="12.9" y="12.2" width="6.2" height="6.6" rx="1.8" fill="#fff" stroke="${P.line}" stroke-width=".85"/>
    <path d="M16 17.2s-1.9-1.15-1.9-2.45a1 1 0 0 1 1.9-.5 1 1 0 0 1 1.9.5c0 1.3-1.9 2.45-1.9 2.45Z" fill="${P.pink}"/>
    ${dots(6.8, 11.2)}`,
});

// ── กิจกรรม: กล่องของขวัญผูกโบว์ ──
const BOW = 'M16 10.5c-2.6-5-9.6-7-9.9-2.9c-.2 3.3 5.8 3.4 9.9 2.9Z M16 10.5c2.6-5 9.6-7 9.9-2.9c.2 3.3-5.8 3.4-9.9 2.9Z';
const QUEST = jelly('quest', [
  `<path d="${BOW}"/>`,
  '<rect x="5.6" y="15" width="20.8" height="13.2" rx="2.4"/><rect x="3.8" y="10.4" width="24.4" height="6" rx="2"/>',
], {
  shine: '<ellipse cx="10.6" cy="11.8" rx="5.6" ry="1.3"/>',
  after: `
    <rect x="13.9" y="10.4" width="4.2" height="17.8" fill="${P.bluSoft}"/>
    <rect x="15.3" y="10.4" width="1.4" height="17.8" fill="#fff" opacity=".8"/>
    <path d="M5.8 16.4h20.4" stroke="${P.line}" stroke-width=".8" opacity=".5"/>
    <path d="M13.9 10.4v17.8M18.1 10.4v17.8" stroke="${P.blu}" stroke-width=".6"/>
    <path d="M15.5 9.9c-2-2.6-5.6-3.8-5.9-1.9" fill="none" stroke="${P.pink}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>
    <path d="M16.5 9.9c2-2.6 5.6-3.8 5.9-1.9" fill="none" stroke="${P.pink}" stroke-width=".8" stroke-linecap="round" opacity=".7"/>
    <circle cx="16" cy="10.5" r="1.9" fill="${P.yel}" stroke="${P.line}" stroke-width=".85"/>
    ${twinkle(27.6, 3.4, 1.6)}
    ${dots(7.4, 19.6)}`,
});

// ── แผนที่: แผนที่พับสามทบ เส้นทางประ หมุดปักหัวใจ ──
const MAP = jelly('map', [
  '<path d="M3.8 8.8l7.8-2.7 8.8 2.7 7.8-2.7v18.8l-7.8 2.7-8.8-2.7-7.8 2.7Z"/>',
], {
  shine: '<ellipse cx="9" cy="9.2" rx="5.4" ry="1.5" transform="rotate(-19 9 9.2)"/>',
  after: `
    <path d="M11.6 6.1l8.8 2.7v18.8l-8.8-2.7Z" fill="#fff" opacity=".28"/>
    <path d="M11.6 6.1v18.8M20.4 8.8v18.8" stroke="${P.line}" stroke-width=".85" opacity=".55"/>
    <path d="M6.6 22.2c2.8-.4 3.2-4.4 6.6-4.8s4.4 2.6 7.4.9" fill="none" stroke="#fff" stroke-width="1.3" stroke-dasharray="1.6 1.4" stroke-linecap="round"/>
    ${twinkle(6.4, 22.2, 1.7, P.yel)}
    <path d="M22.4 19.6s-4.3-3.9-4.3-6.9a4.3 4.3 0 0 1 8.6 0c0 3-4.3 6.9-4.3 6.9Z" fill="${P.pink}" stroke="${P.line}" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M22.4 15s-1.7-1-1.7-2.15a.86.86 0 0 1 1.7-.44.86.86 0 0 1 1.7.44c0 1.15-1.7 2.15-1.7 2.15Z" fill="#fff"/>
    ${dots(5.8, 11.4)}`,
});

// ── บ้านลูกเหมียว (ผู้ใช้ 14 พ.ย. 2026 — แทนกล่องแมวบนพื้น): บ้านกล่องทรงหัวแมว หูสองข้าง ประตูโค้งมีเบาะ หนวด (ไม่มีป้ายกลางหน้า — ผู้ใช้ว่าดูเหมือนเอเลี่ยน) ──
const KHOUSE = jelly('khouse', [
  '<path d="M6.2 13.4L7.6 3.8l6.4 5.4Z M25.8 13.4L24.4 3.8l-6.4 5.4Z"/>',
  '<rect x="4.4" y="8.4" width="23.2" height="20" rx="4.6"/>',
], {
  shine: '<ellipse cx="11.4" cy="11" rx="6.2" ry="1.6" transform="rotate(-8 11.4 11)"/>',
  after: `
    <path d="M8.1 9.6l.7-3.9 2.9 2.6Z M23.9 9.6l-.7-3.9-2.9 2.6Z" fill="${P.pinkSoft}"/>
    <path d="M11.4 28.4v-5.2a4.6 4.6 0 0 1 9.2 0v5.2Z" fill="${P.line}" opacity=".78"/>
    <path d="M12.6 28.4v-4.9a3.4 3.4 0 0 1 6.8 0v4.9Z" fill="${P.yelSoft}"/>
    <ellipse cx="16" cy="27" rx="3.5" ry="1.3" fill="${P.pink}"/>
    <path d="M3 18.8l3 .5M2.8 21.6l3.1-.1M28.9 18.8l-3 .5M29.2 21.6l-3.1-.1" stroke="${P.line}" stroke-width=".9" stroke-linecap="round" opacity=".75"/>
    <circle cx="7.6" cy="25.2" r=".9" fill="#fff" opacity=".8"/><circle cx="6.6" cy="23.9" r=".45" fill="#fff" opacity=".8"/><circle cx="7.6" cy="23.5" r=".45" fill="#fff" opacity=".8"/><circle cx="8.5" cy="23.9" r=".45" fill="#fff" opacity=".8"/>
    ${twinkle(28.2, 6.2, 1.6, P.yel)}
    ${dots(23.4, 24.6)}`,
});

// ══ ไอคอนพิเศษปุ่มใหญ่แถวล่าง (ผู้ใช้ 14 พ.ย. 2026) ══════════════════════════════
// วุ้นใสเด้งชุดเดียวกับไอคอนเมนู แต่สีไล่ชุดพิเศษ (ทองครีม → ชมพู → ลาเวนเดอร์ → ฟ้า) ขอบม่วงเข้มเข้ากับตัวหนังสือปุ่ม (#6B3FB5)
// เส้นขอบบางกว่าไอคอนเมนู (ผู้ใช้ 14 พ.ย.: "ลดความหนาเส้นขอบตัด") + ขอบในขาวบาง ๆ รอบทุกชิ้น (ดูเป็นวุ้นหนาขึ้น) · ใหญ่กว่าไอคอนอื่น — วางบนผ้าใบปุ่มใหญ่ (main.js paintDockIcon) ยื่นพ้นขอบบนปุ่ม
// กรอบกว้างกว่าสูง (vb) ให้ปราสาท/ห้องนอนไม่โดนบีบ
const SP = {
  castle: { grad: [[0, '#FFF3B0'], [0.32, '#FFB9DE'], [0.66, '#C4A3FF'], [1, '#86D9F5']], line: '#5E2F9E', glow: '#FFFFFF' },
  myhome: { grad: [[0, '#FFE9B8'], [0.35, '#FFB8CF'], [0.7, '#E9A0F0'], [1, '#A9B4FF']], line: '#6A2E95', glow: '#FFF8FD' },
};
function special(key, [W, H], layers, { shine, after = '' }) {
  const id = 'sp' + key, pal = SP[key];
  // วุ้นใสนุ่มเด้งแบบไอคอนเมนู (ผู้ใช้ 15 พ.ย. 2026): ทุกชิ้นมีแสงวาวขาวช่วงบน + แสงฟุ้งก้น + ขอบในขาว · ชิ้นบนสุดมีแสงรีเงาวาว
  const body = layers.map((shape, i) => `
    <g fill="none" stroke="${pal.line}" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round">${shape}</g>
    <g fill="url(#${id}B)">${shape}</g>
    <g fill="url(#${id}G)">${shape}</g>
    <g clip-path="url(#${id}C${i})" fill="url(#${id}T)"><rect x="0" y="0" width="${W}" height="${H}"/></g>
    <g clip-path="url(#${id}C${i})" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1">${shape}</g>
    ${i === layers.length - 1 ? `<g clip-path="url(#${id}C${i})" fill="url(#${id}W)">${shine}</g>` : ''}`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 6}" height="${H * 6}">
  <defs>
    <linearGradient id="${id}B" gradientUnits="userSpaceOnUse" x1="2" y1="1" x2="${W - 2}" y2="${H - 1}">
      ${pal.grad.map(([o, c]) => `<stop offset="${o}" stop-color="${c}" stop-opacity=".97"/>`).join('')}
    </linearGradient>
    <radialGradient id="${id}G" gradientUnits="userSpaceOnUse" cx="${W / 2}" cy="${H}" r="${H * 0.5}">
      <stop offset="0" stop-color="${pal.glow}" stop-opacity=".95"/>
      <stop offset="1" stop-color="${pal.glow}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}T" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">
      <stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".42" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}W" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".95"/>
      <stop offset="1" stop-color="#fff" stop-opacity=".1"/>
    </linearGradient>
    ${layers.map((shape, i) => `<clipPath id="${id}C${i}">${shape}</clipPath>`).join('')}
  </defs>
  ${body}${after}
</svg>`;
}
/** มงกุฎทองเล็ก (ฐานกลาง x,y · กว้าง w) */
const crownSvg = (x, y, w, line) => {
  const h = w * 0.62, l = x - w / 2;
  return `<path d="M${l} ${y}l-.4-${h}l${w * 0.27} ${h * 0.45}l${w * 0.23}-${h * 0.7}l${w * 0.23} ${h * 0.7}l${w * 0.27}-${h * 0.45}l-.4 ${h}Z" fill="${P.yel}" stroke="${line}" stroke-width="0.56" stroke-linejoin="round"/>
    <circle cx="${x}" cy="${y - h * 0.45}" r="${w * 0.08}" fill="${P.pink}"/>`;
};

// ── ปราสาทออนไลน์ (มินิมอล — ผู้ใช้ 15 พ.ย. 2026 "มินิ ๆ รายละเอียดน้อย เส้นขอบบาง"):
//   หอกลางโดมหูแมว + หอข้างหลังคากรวยสองหอ · ประตูโค้ง · หน้าต่างหัวใจเดียว · มงกุฎจิ๋ว · ประกายเดียว
const CL = SP.castle.line;
const CASTLE = special('castle', [40, 34], [
  '<rect x="4" y="15" width="8" height="16.4" rx="2"/><path d="M3.4 16 8 5.6l4.6 10.4Z"/><rect x="28" y="15" width="8" height="16.4" rx="2"/><path d="M27.4 16 32 5.6l4.6 10.4Z"/>',
  '<rect x="11" y="13" width="18" height="18.4" rx="2.6"/><path d="M11.4 14.4Q20 1.4 28.6 14.4Z"/><path d="M13.6 9.8l-.5-4.6 3.6 2.4Z M26.4 9.8l.5-4.6-3.6 2.4Z"/>',
], {
  shine: '<ellipse cx="16.6" cy="8.6" rx="3.6" ry="1.2" transform="rotate(-24 16.6 8.6)"/>',
  after: `
    ${crownSvg(20, 4.4, 3.6, CL)}
    <path d="M20 19.6s-1.5-.9-1.5-1.9a.78.78 0 0 1 1.5-.4.78.78 0 0 1 1.5.4c0 1-1.5 1.9-1.5 1.9Z" fill="${P.pink}"/>
    <path d="M16.4 31.4v-4.2a3.6 3.6 0 0 1 7.2 0v4.2Z" fill="#fff" opacity=".75"/>
    ${twinkle(37.4, 7.4, 1.5, P.yel)}
    <circle cx="14" cy="17.6" r="1.1" fill="#fff"/><circle cx="15.7" cy="16.6" r=".55" fill="#fff"/>`,
});

// ── บ้านของฉัน (มินิมอล): เตียงหลังคามุมข้าง · หมอน · ผ้าห่ม · น้องแมวขดหลับ · พระจันทร์เสี้ยวจิ๋ว ──
const HL = SP.myhome.line;
const MYHOME = special('myhome', [36, 32], [
  '<rect x="4" y="6.4" width="2.4" height="23" rx="1.2"/><rect x="29.6" y="6.4" width="2.4" height="23" rx="1.2"/><rect x="3" y="4.4" width="30" height="4" rx="2"/>',
  '<path d="M5.6 28.4V18a3.2 3.2 0 0 1 6.4 0v10.4Z"/><rect x="7" y="21" width="23.6" height="7" rx="3"/>',
], {
  shine: '<ellipse cx="13" cy="22.2" rx="4" ry=".8"/>',
  after: `
    <path d="M16.8 10.2a1.8 1.8 0 1 0 2.4 2 1.4 1.4 0 1 1-2.4-2Z" fill="${P.yel}"/>
    <ellipse cx="13.6" cy="20.6" rx="3" ry="1.6" fill="#fff"/>
    <path d="M17 21.4q6-1 13.4 0V28H17Z" fill="${P.pinkSoft}"/>
    <ellipse cx="22.4" cy="19.8" rx="4.2" ry="2.1" fill="${P.yelSoft}" stroke="${HL}" stroke-width=".5"/>
    <path d="M18.8 19.4l-.2-1.7 1.3.9M21 18.6l.5-1.5.6 1.5" fill="${P.yelSoft}" stroke="${HL}" stroke-width=".45" stroke-linejoin="round"/>
    <path d="M19 19.9q.4.3.8 0M20.6 19.7q.4.3.8 0" fill="none" stroke="${HL}" stroke-width=".45" stroke-linecap="round"/>
    ${twinkle(33.8, 13.6, 1.3, P.yel)}
    <circle cx="9.4" cy="23.4" r="1" fill="#fff"/><circle cx="10.9" cy="22.5" r=".5" fill="#fff"/>`,
});

// ── อันดับ (ผู้ใช้ 29 พ.ย. 2026 — หน้าเลือกโหมด มุมขวาบน): ถ้วยรางวัลวุ้น หูจับสองข้าง ดาวกลางถ้วย ฐานมีป้ายชื่อ ──
const CUP_HANDLES = 'M8 8.2H6.2a2.7 2.7 0 0 0-2.7 2.9c.3 3.2 2.5 5.4 5.6 6M24 8.2h1.8a2.7 2.7 0 0 1 2.7 2.9c-.3 3.2-2.5 5.4-5.6 6';
const TROPHY = jelly('trophy', [
  '<path d="M13.6 18.4h4.8l.9 4.8h-6.6Z"/><rect x="9.2" y="22.6" width="13.6" height="6.2" rx="2.3"/>',
  '<path d="M9 4.4h14a1.6 1.6 0 0 1 1.6 1.6v4.6a8.6 8.6 0 0 1-17.2 0V6A1.6 1.6 0 0 1 9 4.4Z"/>',
], {
  shine: '<ellipse cx="11.2" cy="10.4" rx="1.9" ry="4.6" transform="rotate(-10 11.2 10.4)"/>',
  under: `
    <path d="${CUP_HANDLES}" fill="none" stroke="${P.line}" stroke-width="4.4" stroke-linecap="round"/>
    <path d="${CUP_HANDLES}" fill="none" stroke="${P.yelSoft}" stroke-width="2" stroke-linecap="round"/>`,
  after: `
    <path d="M9.2 7.4h13.6" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".6"/>
    <path d="M16 7.6l1.45 2.95 3.25.47-2.35 2.29.56 3.24-2.91-1.53-2.91 1.53.56-3.24-2.35-2.29 3.25-.47Z" fill="${P.yel}" stroke="${P.line}" stroke-width=".8" stroke-linejoin="round"/>
    <rect x="12.4" y="24.8" width="7.2" height="2" rx="1" fill="${P.pink}" opacity=".75"/>
    <path d="M10.6 23.6h10.8" stroke="#fff" stroke-width=".8" stroke-linecap="round" opacity=".55"/>
    ${twinkle(28.4, 3.6, 1.9, P.yel)}
    ${twinkle(3.8, 22.6, 1.5, P.bluSoft)}
    ${dots(10.2, 6.4)}`,
});

// ── ไอคอนปุ่มในหน้าน้องแบบใหม่ (ผู้ใช้ 1 ธ.ค. 2026) — เทมเพลตวุ้นเดียวกับปุ่มหน้าแรก แต่สีตามปุ่มเดิมของหน้านั้น (pal) ──
//   ปิดตา (ซ่อนปุ่มทั้งหมด) = วุ้นม่วง · ปากกา (แก้ชื่อน้อง) = วุ้นชมพู · main.js ใส่ภาพลงปุ่ม #odMax / #odPen
const PAL_PURPLE = { grad: [[0, '#F6E2FF'], [0.5, '#C690F6'], [1, '#9466E6']], line: '#5B2A86', glow: '#FBF2FF' };
const PAL_PINK = { grad: [[0, '#FFE6F3'], [0.5, '#FFA2D2'], [1, '#F27DBD']], line: '#A0336F', glow: '#FFF6FB' };
const EYE = 'M2.8 16C6.2 9.8 10.6 7 16 7s9.8 2.8 13.2 9c-3.4 6.2-7.8 9-13.2 9S6.2 22.2 2.8 16Z';
const SLASH = '<rect x="14.3" y="1.6" width="3.4" height="28.8" rx="1.7" transform="rotate(45 16 16)"/>';
const EYEHIDE = jelly('eyehide', [`<path d="${EYE}"/>`], {
  pal: PAL_PURPLE,
  shine: '<ellipse cx="11" cy="10.6" rx="5.4" ry="1.5" transform="rotate(-14 11 10.6)"/>',
  after: `
    <circle cx="16" cy="16" r="5.4" fill="#fff" stroke="${PAL_PURPLE.line}" stroke-width="1.1"/>
    <circle cx="16" cy="16.4" r="3.1" fill="${PAL_PURPLE.line}"/>
    <circle cx="14.7" cy="14.8" r="1.1" fill="#fff"/>
    <g fill="none" stroke="${PAL_PURPLE.line}" stroke-width="2.3" stroke-linejoin="round">${SLASH}</g>
    <g fill="url(#lieyehideB)">${SLASH}</g>
    <path d="M7.6 23.2 22.6 8.2" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
    ${dots(6.6, 13.4)}`,
});
// ตาเปิด (ตอนโชว์ปุ่มทั้งหมด — แตะ = ซ่อน) · ตาขีดฆ่า eyehide = ตอนซ่อนแล้ว (แตะ = โชว์กลับ) — ผู้ใช้ 1 ธ.ค.
const EYEOPEN = jelly('eyeopen', [`<path d="${EYE}"/>`], {
  pal: PAL_PURPLE,
  shine: '<ellipse cx="11" cy="10.6" rx="5.4" ry="1.5" transform="rotate(-14 11 10.6)"/>',
  after: `
    <circle cx="16" cy="16" r="5.6" fill="#fff" stroke="${PAL_PURPLE.line}" stroke-width="1.1"/>
    <circle cx="16" cy="16.4" r="3.3" fill="${PAL_PURPLE.line}"/>
    <circle cx="14.6" cy="14.7" r="1.2" fill="#fff"/>
    <circle cx="17.6" cy="17.9" r=".55" fill="#fff" opacity=".85"/>
    ${dots(6.6, 13.4)}`,
});
// ดาว "พรติดตัว" มุมขวาล่างของคลังน้อง (ผู้ใช้ 2 ธ.ค. 2026) — วุ้นเหลืองทองอ้วนกลม · ตัวหนังสือ "พร ติดตัว" เป็น HTML ทับบน
const PAL_GOLD = { grad: [[0, '#FFF7C9'], [0.5, '#FFD767'], [1, '#FFB23C']], line: '#B4661A', glow: '#FFFBE8' };
const STAR = 'M16 2.4c.9 0 1.6.5 2 1.3l3.1 6.4 7 1c.9.1 1.6.7 1.9 1.5.3.9 0 1.7-.6 2.3l-5.1 5 1.2 7c.2.9-.2 1.7-.9 2.2-.7.5-1.6.6-2.4.2L16 26l-6.2 3.3c-.8.4-1.7.3-2.4-.2-.7-.5-1.1-1.3-.9-2.2l1.2-7-5.1-5c-.6-.6-.9-1.4-.6-2.3.3-.8 1-1.4 1.9-1.5l7-1L14 3.7c.4-.8 1.1-1.3 2-1.3Z';
const BLESSSTAR = jelly('blessstar', [`<path d="${STAR}"/>`], {
  pal: PAL_GOLD,
  shine: '<ellipse cx="11.2" cy="10.6" rx="3.6" ry="1.4" transform="rotate(-38 11.2 10.6)"/>',
  after: `
    <path d="M16 9.6l1.9 3.9 4.3.6-3.1 3 .7 4.3L16 19.4l-3.8 2 .7-4.3-3.1-3 4.3-.6Z" fill="#FFF6C8" opacity=".55"/>
    ${dots(8.2, 13.6)}
    ${twinkle(27.6, 4.6, 1.7)}`,
});
// หนังสือ "ตารางช่วงค่าพร" (หน้าพรติดตัวของฉัน · ผู้ใช้ 2 ธ.ค. 2026) — วุ้นชมพู ปกหนังสือเอียง สันหนา หัวใจกลางปก ที่คั่นทอง
const BOOK = jelly('book', [
  '<path d="M7.4 6.2c0-1.7 1.3-3 3-3h13.4c1 0 1.8.8 1.8 1.8v20.6c0 1-.8 1.8-1.8 1.8H10.4c-1.7 0-3-1.3-3-3Z" transform="rotate(-8 16 16)"/>',
], {
  pal: PAL_PINK,
  shine: '<ellipse cx="14.6" cy="8.2" rx="5.4" ry="1.5" transform="rotate(-8 16 16)"/>',
  under: `<path d="M9.4 26.8h14.6" transform="rotate(-8 16 16)" stroke="${PAL_PINK.line}" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M9.4 26.8h14.6" transform="rotate(-8 16 16)" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>`,
  after: `
    <g transform="rotate(-8 16 16)">
      <path d="M10.8 3.6v24.4" stroke="${PAL_PINK.line}" stroke-width="1" opacity=".55"/>
      <path d="M9.2 5.6v20" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
      <path d="M18.3 19.6c-2.6-1.9-4.4-3.4-4.4-5.3 0-1.3 1-2.3 2.3-2.3.9 0 1.6.5 2.1 1.2.5-.7 1.2-1.2 2.1-1.2 1.3 0 2.3 1 2.3 2.3 0 1.9-1.8 3.4-4.4 5.3Z" fill="#FFFFFF" stroke="${PAL_PINK.line}" stroke-width=".9"/>
      <path d="M21.6 3.2v6.6l1.5-1.2 1.5 1.2V3.2Z" fill="${P.yel}" stroke="${P.yelLine}" stroke-width=".7" stroke-linejoin="round"/>
    </g>
    ${twinkle(27.6, 22.6, 1.8, P.yel)}
    ${dots(5.4, 12.4)}`,
});
const PEN = jelly('pen', [
  '<rect x="13.2" y="2.6" width="5.6" height="18.8" rx="1.9" transform="rotate(40 16 16)"/><path d="M13.2 21.4h5.6L16 28.8Z" transform="rotate(40 16 16)"/>',
], {
  pal: PAL_PINK,
  shine: '<ellipse cx="14.9" cy="11.4" rx=".8" ry="6.4" transform="rotate(40 16 16)"/>',
  after: `
    <g transform="rotate(40 16 16)">
      <rect x="13.2" y="6.2" width="5.6" height="2" fill="${P.pinkSoft}" stroke="${PAL_PINK.line}" stroke-width=".8"/>
      <path d="M13.2 21.4h5.6" stroke="${PAL_PINK.line}" stroke-width=".8"/>
      <path d="M15.1 26.6h1.8L16 28.8Z" fill="${PAL_PINK.line}"/>
      <path d="M17.6 10.4v8.8" stroke="${P.pink}" stroke-width=".9" stroke-linecap="round" opacity=".6"/>
    </g>
    ${twinkle(25.6, 23.6, 2, P.yel)}
    ${dots(8.2, 8.6)}`,
});

// ── ไอคอนหน้ารวมเมนู (ปุ่มสามขีดใต้หัวใจ · ผู้ใช้ 7 ธ.ค. 2026) — ปุ่มที่บนหน้าแรกวาดด้วย CSS (เช็คอิน) หรือไม่มีไอคอน (เล่น · กิจกรรม) ──
// อุ้งเท้า = ปุ่มเล่นเลย (วุ้นชมพู สามเหลี่ยมเล่นบนเบาะ) · ปฏิทิน = เช็คอินรายวัน (ห่วงทอง ตีนแมวปั๊ม) · ตั๋ว = กิจกรรม (รอยปรุ ดาวทอง)
const PAW_TOES = '<ellipse cx="7.4" cy="13.6" rx="3.2" ry="3.9" transform="rotate(-22 7.4 13.6)"/><ellipse cx="12.5" cy="7.6" rx="3.4" ry="4.2" transform="rotate(-6 12.5 7.6)"/><ellipse cx="19.5" cy="7.6" rx="3.4" ry="4.2" transform="rotate(6 19.5 7.6)"/><ellipse cx="24.6" cy="13.6" rx="3.2" ry="3.9" transform="rotate(22 24.6 13.6)"/>';
const PAW_PAD = 'M16 13.8c4.6 0 9 3.6 9.4 8 .3 3.4-2.2 5.6-5.2 5.4-1.7-.1-2.6-.9-4.2-.9s-2.5.8-4.2.9c-3 .2-5.5-2-5.2-5.4.4-4.4 4.8-8 9.4-8Z';
const PAW = jelly('paw', [PAW_TOES, `<path d="${PAW_PAD}"/>`], {
  pal: PAL_PINK,
  shine: '<ellipse cx="12.6" cy="16.8" rx="3.6" ry="1.3" transform="rotate(-20 12.6 16.8)"/>',
  after: `
    <path d="M14.3 18.4v6l5-3Z" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="11.6" cy="5.6" rx="1.3" ry=".7" transform="rotate(-20 11.6 5.6)" fill="#fff" opacity=".85"/>
    <ellipse cx="18.6" cy="5.6" rx="1.3" ry=".7" transform="rotate(-10 18.6 5.6)" fill="#fff" opacity=".85"/>
    ${twinkle(28, 4.4, 1.7, P.yel)}`,
});
const CALENDAR = jelly('calendar', [
  '<rect x="4.4" y="7" width="23.2" height="21.4" rx="3.8"/>',
], {
  pal: PAL_PINK,
  shine: '<ellipse cx="11" cy="15.4" rx="5" ry="1.2"/>',
  after: `
    <clipPath id="liCalC"><rect x="4.4" y="7" width="23.2" height="21.4" rx="3.8"/></clipPath>
    <rect x="4.4" y="7" width="23.2" height="6.4" fill="${P.pink}" opacity=".7" clip-path="url(#liCalC)"/>
    <path d="M4.6 13.4h22.8" stroke="${PAL_PINK.line}" stroke-width=".85" opacity=".55"/>
    <rect x="9.2" y="3.4" width="3" height="6.6" rx="1.5" fill="${P.yel}" stroke="${P.yelLine}" stroke-width=".85"/>
    <rect x="19.8" y="3.4" width="3" height="6.6" rx="1.5" fill="${P.yel}" stroke="${P.yelLine}" stroke-width=".85"/>
    <g fill="#fff"><ellipse cx="16" cy="22.6" rx="3.4" ry="2.7"/><circle cx="12.4" cy="18.9" r="1.3"/><circle cx="14.7" cy="17.2" r="1.35"/><circle cx="17.3" cy="17.2" r="1.35"/><circle cx="19.6" cy="18.9" r="1.3"/></g>
    ${twinkle(27.8, 4.8, 1.6, P.yel)}`,
});
const TICKET = 'M5.2 8.6h21.6a2.4 2.4 0 0 1 2.4 2.4v3.2a2.3 2.3 0 0 0 0 4.6v3.2a2.4 2.4 0 0 1-2.4 2.4H5.2a2.4 2.4 0 0 1-2.4-2.4v-3.2a2.3 2.3 0 0 0 0-4.6v-3.2a2.4 2.4 0 0 1 2.4-2.4Z';
const EVENT = jelly('event', [`<path d="${TICKET}" transform="rotate(-10 16 16.5)"/>`], {
  shine: '<ellipse cx="11" cy="11.4" rx="6" ry="1.3" transform="rotate(-10 16 16.5)"/>',
  after: `
    <g transform="rotate(-10 16 16.5)">
      <path d="M21.6 10v13" stroke="#fff" stroke-width="1.1" stroke-dasharray="1.5 1.3" stroke-linecap="round" opacity=".85"/>
      <path d="M12.4 11.6l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5Z" fill="${P.yel}" stroke="${P.line}" stroke-width=".85" stroke-linejoin="round"/>
      <circle cx="25.2" cy="16.4" r="1.3" fill="${P.pinkSoft}" stroke="${P.line}" stroke-width=".6"/>
    </g>
    ${twinkle(27.6, 4.6, 1.7, P.yel)}
    ${dots(5.6, 25.4)}`,
});

// ── ไปที่อื่นกัน (ผู้ใช้ 7 ธ.ค. 2026 — ปุ่มวาร์ปแถวล่าง · หน้ารวมเมนู): ดาวทองหน้ายิ้มย่อจาก STAR + หางสายรุ้งสามสี (ชมพู พีช มิ้นต์ ชุดเดียวกับปุ่มดาวรุ้ง) พุ่งจากซ้ายล่าง ──
const WARP = jelly('warp', [`<path d="${STAR}" transform="translate(7.4 1.2) scale(.74)"/>`], {
  pal: PAL_GOLD,
  shine: '<ellipse cx="16.4" cy="7.6" rx="1.2" ry="3" transform="rotate(24 16.4 7.6)"/>',
  under: `
    <path d="M6 25.6Q9.2 19.4 15 16" fill="none" stroke="${PAL_PINK.line}" stroke-width="9.4" stroke-linecap="round"/>
    <path d="M6 25.6Q9.2 19.4 15 16" transform="translate(-2 -2)" fill="none" stroke="#FF84C2" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6 25.6Q9.2 19.4 15 16" fill="none" stroke="#FBA0A0" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M6 25.6Q9.2 19.4 15 16" transform="translate(2 2)" fill="none" stroke="#56CDBB" stroke-width="2.6" stroke-linecap="round"/>`,
  after: `
    <g fill="none" stroke="${PAL_GOLD.line}" stroke-width=".8" stroke-linecap="round"><path d="M16.2 14.4q1-1.1 2 0M21 14.4q1-1.1 2 0"/></g>
    <path d="M18.4 16.2q1.2 1.3 2.4 0" fill="none" stroke="${PAL_GOLD.line}" stroke-width=".75" stroke-linecap="round"/>
    <ellipse cx="15.2" cy="16.4" rx="1.2" ry=".7" fill="#FF8FBE" opacity=".75"/><ellipse cx="24" cy="16.4" rx="1.2" ry=".7" fill="#FF8FBE" opacity=".75"/>
    ${twinkle(4.4, 6, 1.7, P.yel)}${twinkle(29.4, 26.4, 1.3, '#fff')}`,
});
export const LOBBY_ICON_SVG = { book: BOOK, blessstar: BLESSSTAR, eyehide: EYEHIDE, eyeopen: EYEOPEN, pen: PEN,  shop: SHOP, gacha: GACHA, talent: TALENT, stash: STASH, quest: QUEST, map: MAP, khouse: KHOUSE, castle: CASTLE, myhome: MYHOME, warp: WARP, trophy: TROPHY, paw: PAW, calendar: CALENDAR, event: EVENT };

const imgs = {};
/** ภาพของไอคอน key (โหลดครั้งเดียว ใช้ซ้ำ) */
export function lobbyIconImage(key) {
  if (!imgs[key]) {
    const im = new Image();
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(LOBBY_ICON_SVG[key]);
    imgs[key] = im;
  }
  return imgs[key];
}
