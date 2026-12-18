// src/town/play/result-skin.js — ภาพประดับหน้าสรุปผลมินิเกม (ผู้ใช้ 18 ธ.ค. 2026 รอบ 7 ส่งแบบ: กรอบชมพูหูแมว มงกุฎ ริบบิ้นชื่อ
//   ตัวเลขคะแนนใหญ่มีแสงระยิบ · การ์ดสถิติครีม · น้องแต่ละตัวมีป้ายชื่อ/สถานะ · โบว์ข้างกรอบ ก้อนเมฆมุมล่าง)
// SVG ล้วน วางด้วย CSS (.pl-sheet.res ใน play.css) — ไม่มีเส้นขอบตัดหนา ใช้แสงเงาในเนื้อแทน
const svg = (vb, body, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="${vb}" aria-hidden="true">${body}</svg>`;

/** หูแมวสองข้างโผล่หลังริบบิ้น */
export const EARS = svg('0 0 600 150', `<defs><linearGradient id="rsE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE6F1"/></linearGradient></defs>
  ${[[95, 1], [505, -1]].map(([x, s]) => `<path d="M${x - 70 * s} 150 Q${x - 52 * s} 30 ${x + 6 * s} 14 Q${x + 34 * s} 8 ${x + 52 * s} 46 Q${x + 78 * s} 100 ${x + 86 * s} 150Z" fill="url(#rsE)"/>
  <path d="M${x - 38 * s} 150 Q${x - 26 * s} 62 ${x + 8 * s} 50 Q${x + 26 * s} 46 ${x + 38 * s} 76 Q${x + 54 * s} 112 ${x + 56 * s} 150Z" fill="#FFBCD8"/>
  <path d="M${x - 50 * s} 120 Q${x - 38 * s} 48 ${x + 2 * s} 30" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" fill="none" opacity=".9"/>`).join('')}`, 'rs-ears');

/** มงกุฎทองลายอุ้งเท้า */
export const CROWN = svg('0 0 200 120', `<defs><linearGradient id="rsC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1A8"/><stop offset=".55" stop-color="#FFD24A"/><stop offset="1" stop-color="#F0A21E"/></linearGradient></defs>
  <path d="M22 96 L12 34 Q30 52 52 50 L72 20 Q86 38 100 12 Q114 38 128 20 L148 50 Q170 52 188 34 L178 96Z" fill="url(#rsC)"/>
  <rect x="20" y="88" width="160" height="22" rx="10" fill="#F6B630"/><rect x="28" y="91" width="120" height="6" rx="3" fill="#FFF3B8" opacity=".85"/>
  ${[[12, 34], [72, 20], [100, 12], [128, 20], [188, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#FFE27A"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#FFF"/>`).join('')}
  <g fill="#FF8FB8" transform="translate(100 66)"><ellipse cx="0" cy="6" rx="12" ry="10"/><ellipse cx="-14" cy="-6" rx="4.6" ry="6" transform="rotate(-28 -14 -6)"/><ellipse cx="-5" cy="-14" rx="4.6" ry="6" transform="rotate(-8 -5 -14)"/><ellipse cx="5" cy="-14" rx="4.6" ry="6" transform="rotate(8 5 -14)"/><ellipse cx="14" cy="-6" rx="4.6" ry="6" transform="rotate(28 14 -6)"/></g>
  <path d="M36 60 Q40 44 52 42" stroke="#FFF" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/>`, 'rs-crown');

/** ริบบิ้นชื่อ: แถบชมพูมน + หางม่วงสองข้าง (ข้อความวางทับด้วย HTML) */
export const RIBBON = svg('0 0 1000 170', `<defs><linearGradient id="rsR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD3E6"/><stop offset=".5" stop-color="#FFB3D3"/><stop offset="1" stop-color="#F98DBE"/></linearGradient>
  <linearGradient id="rsT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8BCFF"/><stop offset="1" stop-color="#A57CEB"/></linearGradient></defs>
  ${[1, -1].map((s) => { const x = s > 0 ? 0 : 1000; return `<path d="M${x + 150 * s} 60 L${x + 16 * s} 70 L${x + 74 * s} 112 L${x + 30 * s} 158 L${x + 186 * s} 140Z" fill="url(#rsT)"/><path d="M${x + 150 * s} 60 L${x + 186 * s} 140 L${x + 150 * s} 128Z" fill="#8A5CD0" opacity=".6"/><path d="M${x + 40 * s} 76 L${x + 140 * s} 68" stroke="#F1E4FF" stroke-width="5" stroke-linecap="round" opacity=".8"/>`; }).join('')}
  <rect x="120" y="22" width="760" height="122" rx="58" fill="url(#rsR)"/>
  <rect x="132" y="32" width="736" height="102" rx="50" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".85"/>
  <path d="M180 46 Q500 30 820 46" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" fill="none" opacity=".55"/>`, 'rs-ribbon');



/** ประกายสี่แฉกสีทอง */
export const SPARK = svg('0 0 40 40', `<path d="M20 1 Q23 17 39 20 Q23 23 20 39 Q17 23 1 20 Q17 17 20 1Z" fill="#FFD84E"/><path d="M20 8 Q21.5 18 30 20 Q21.5 21 20 30" fill="#FFF3B0" opacity=".8"/>`, 'rs-spark');


/** อุ้งเท้าจาง ๆ บนพื้นกรอบ */
export const PAWBG = svg('0 0 40 40', `<g fill="currentColor"><ellipse cx="20" cy="25" rx="9" ry="7.4"/><ellipse cx="9.5" cy="17" rx="3.4" ry="4.6" transform="rotate(-28 9.5 17)"/><ellipse cx="16" cy="10.5" rx="3.4" ry="4.6" transform="rotate(-8 16 10.5)"/><ellipse cx="24" cy="10.5" rx="3.4" ry="4.6" transform="rotate(8 24 10.5)"/><ellipse cx="30.5" cy="17" rx="3.4" ry="4.6" transform="rotate(28 30.5 17)"/></g>`);

// ── ไอคอนแถวสถิติ ──
export const ICONS = {
  star: svg('0 0 40 40', `<path d="M20 3 L25 14 L37 15.5 L28 24 L30.5 36 L20 30 L9.5 36 L12 24 L3 15.5 L15 14Z" fill="#FFD23E" stroke="#F0A21E" stroke-width="2.4" stroke-linejoin="round"/><path d="M14 16 L18 15" stroke="#FFF6C8" stroke-width="3" stroke-linecap="round"/>`),
  paw: svg('0 0 40 40', `<g fill="#8A4A3A"><ellipse cx="20" cy="26" rx="9" ry="7.4"/><ellipse cx="9" cy="17" rx="3.6" ry="4.8" transform="rotate(-28 9 17)"/><ellipse cx="16" cy="10" rx="3.6" ry="4.8" transform="rotate(-8 16 10)"/><ellipse cx="24" cy="10" rx="3.6" ry="4.8" transform="rotate(8 24 10)"/><ellipse cx="31" cy="17" rx="3.6" ry="4.8" transform="rotate(28 31 17)"/></g>`),
  clock: svg('0 0 40 40', `<circle cx="20" cy="21" r="16" fill="#FFFFFF" stroke="#7A4FB0" stroke-width="3.4"/><path d="M20 11 V21 H27" stroke="#5A3A8A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="20" cy="21" r="2.4" fill="#5A3A8A"/>`),
  note: svg('0 0 40 40', `<path d="M15 30 V9 L32 5 V26" stroke="#B05FE0" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><ellipse cx="11" cy="30" rx="6" ry="4.8" fill="#C47BF0"/><ellipse cx="28" cy="26" rx="6" ry="4.8" fill="#FF8FC0"/>`),
  combo: svg('0 0 40 40', `<path d="M20 3 Q31 15 28 25 Q34 22 33 16 Q40 28 31 36 Q25 40 18 38 Q6 35 7 24 Q8 16 15 12 Q14 20 19 22 Q14 12 20 3Z" fill="#FF8A5C"/><path d="M20 24 Q26 28 24 34 Q19 37 15 33 Q13 28 18 26Z" fill="#FFD24A"/>`),
  poop: svg('0 0 40 40', `<ellipse cx="20" cy="32" rx="15" ry="6" fill="#A86A42"/><ellipse cx="20" cy="24" rx="11.5" ry="5.4" fill="#BC7E50"/><ellipse cx="20" cy="17" rx="8" ry="4.4" fill="#CB9063"/><path d="M14 15 Q15 9 21 5 Q23 10 26 15Z" fill="#CB9063"/><circle cx="16" cy="24" r="1.8" fill="#3B2230"/><circle cx="24" cy="24" r="1.8" fill="#3B2230"/><path d="M17 28 Q20 31 23 28" stroke="#3B2230" stroke-width="1.6" fill="none" stroke-linecap="round"/>`),
  heart: svg('0 0 40 40', `<path d="M20 35 C4 24 3 12 11 8 C16 6 19 9 20 12 C21 9 24 6 29 8 C37 12 36 24 20 35Z" fill="#FF7FB0"/><path d="M11 14 Q12 10 16 10" stroke="#FFF" stroke-width="3" stroke-linecap="round" fill="none"/>`),
};
/** ไอคอนตามชื่อแถว (เกมส่งไอคอนมาเองได้) */
export const iconFor = (label) => (/คอมโบ/.test(label) ? 'combo' : /สูงสุด/.test(label) ? 'star' : /เควส|แตะ/.test(label) ? 'paw' : /เวลา/.test(label) ? 'clock' : /เป๊ะ|ดี|พลาด/.test(label) ? 'note' : 'heart');

// ── ไอคอนบนปุ่ม ──
export const BTN_PAW = svg('0 0 40 40', `<g fill="currentColor"><ellipse cx="20" cy="26" rx="9" ry="7.4"/><ellipse cx="9" cy="17" rx="3.6" ry="4.8" transform="rotate(-28 9 17)"/><ellipse cx="16" cy="10" rx="3.6" ry="4.8" transform="rotate(-8 16 10)"/><ellipse cx="24" cy="10" rx="3.6" ry="4.8" transform="rotate(8 24 10)"/><ellipse cx="31" cy="17" rx="3.6" ry="4.8" transform="rotate(28 31 17)"/></g>`, 'bi');
export const BTN_HOME = svg('0 0 40 40', `<path d="M6 19 L20 7 L34 19" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M10 17 V33 H17 V25 H23 V33 H30 V17" stroke="currentColor" stroke-width="4" stroke-linejoin="round" fill="none"/>`, 'bi');
