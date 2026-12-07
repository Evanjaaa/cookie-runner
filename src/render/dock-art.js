// src/render/dock-art.js
// ─────────────────────────────────────────────────────────────
// ภาพปุ่มพิเศษแถวล่างหน้าแรก (ผู้ใช้ 15 พ.ย. 2026 ส่งภาพแบบ + brief "Redesign Special Menu Buttons")
//   ปราสาทออนไลน์ = ปราสาทแมวบนเมฆ · บ้านของฉัน = หน้าต่างห้องนอน น้องแมวหลับใต้ผ้าห่ม
//
// แต่ละภาพ = ป้ายวุ้นทรงเมฆ (ขอบนอกม่วงบาง → ขอบขาวหนาแบบสติกเกอร์ → ขอบในลาเวนเดอร์ → ผิวไล่ม่วง-ชมพู ใส มันวาว)
//   + ภาพประกอบยื่นพ้นขอบบนป้าย · ชื่อปุ่มเป็นตัวหนังสือ HTML ทับส่วนล่าง (แปลภาษา/ย่อพอดีกรอบได้ — fit-labels.js)
// ภาพประกอบทุกชิ้น = วุ้นใสนุ่มเด้งแบบไอคอนเมนูหน้าแรก (lobby-icons.js) — ผู้ใช้ 15 พ.ย.: "ให้ไอคอนเป็นแบบพวกข้างบน ใสเด้งนุ่ม ลายเส้นเอาแบบนี้"
//   ทุกชิ้น (J): เส้นขอบม่วงบาง → เนื้อโปร่งแสงไล่สามสีพาสเทล → แสงฟุ้งขาวก้นวุ้น → แสงวาวขาวช่วงบน → ขอบในขาว (กร่อนจากรูปทรง) · ชิ้นเด่นมีแสงรีเงาวาว + จุดแสงลูกอม
// พิกัด viewBox 300×260 · ตัวป้าย (กรอบปุ่มจริง) = x 8–292, y 100–248 → CSS วางภาพตามสัดส่วนนี้ (style.css ".dock2")
// เป็นภาพนิ่งชิ้นเดียว (img) — ประกายดาว/แสงวิ่งเป็นชั้น CSS แยก ขยับด้วย transform/opacity เท่านั้น (เบาเครื่อง)
// ─────────────────────────────────────────────────────────────

// ป้ายเมฆถอดออก (ผู้ใช้ 15 พ.ย. 2026): ตัวปุ่มใช้กรอบวุ้นชุดเดียวกับปุ่มเมนู (ร้านเหมียว/คลังน้อง — .lobby-btn.jelly ใน style.css)
//   ภาพนี้เหลือแค่ไอคอน วางตำแหน่งเดิม · อยากได้ป้ายเมฆคืน = ตั้ง PLAQUE เป็น true แล้วคืนกฎ CSS ใน style.css
const PLAQUE = false;

// เส้นภาพประกอบ = ชมพูเข้มสีเดียวกับเส้นไอคอนเมนูข้างบน (P.line ใน lobby-icons.js — ผู้ใช้ 15 พ.ย. 2026 "ตัดขอบสีเดียวกับไอคอนด้านบน")
// เดิมม่วง #5E2F9E หนา 2.3 · ภาพนี้ย่อเหลือ ~0.56px ต่อหน่วย (ไอคอนเมนู ~1.3) จึงต้องหนากว่าในหน่วยภาพถึงจะดูเท่ากันบนจอ
const OL = '#A0336F';
const LW = 3.4;          // ความหนาเส้นแต่ละชิ้น
const RIM = 1.2;   // ผู้ใช้ 15 พ.ย. 2026 "ลดลงให้เท่าข้างบน" (เดิม 2.6) · ขอบนอกรวม = LW + RIM×2 = 5.8 หน่วย ≈ 3px บนจอคอม เท่าเส้นไอคอนร้านเหมียว         // ขอบนอกรอบเงาทั้งภาพ (หน่วยภาพ) — ขอบหนาแบบไอคอนเมนู

// สีวุ้นแต่ละชนิด (บนซ้าย → กลาง → ล่างขวา) — พาสเทลหลายเฉดผสมกันแบบไอคอนเมนู
// ผู้ใช้ 7 ธ.ค. 2026: ลดม่วงไม่ให้เด่นเกิน ผสมฟ้าอ่อน + มิ้นต์อ่อน — หลังคา/ผ้าห่ม/โคม/ชาม = ฟ้า·มิ้นต์ · ม่วงเหลือแค่ลาเวนเดอร์จาง (ประตู หอหลัง ผ้าม่าน)
//   เดิม (15 พ.ย.): roof ['#E2BBFF','#9561EC','#5A48D4'] · back/door/drape/blanket ม่วง · sky ม่วงกลางคืน · cloud ลาเวนเดอร์
const C = {
  aqua: ['#E6F6FF', '#A2D4FA', '#68ACEC'],   // ฟ้าอ่อน
  mint: ['#E6FFF6', '#9EEBD6', '#56CDBB'],   // มิ้นต์อ่อน
  lav: ['#F1E6FF', '#C8AAF6', '#9A88EA'],    // ลาเวนเดอร์จาง (ม่วงที่เหลือ)
  wall: ['#FFF0B8', '#FFB8DC', '#AFD2FF'],
  cloud: ['#FFFFFF', '#DDF2FF', '#A8D6F2'],
  pink: ['#FFD0EA', '#FF84C2', '#D85FB2'],
  gold: ['#FFEFA0', '#FFCB4D', '#F2A23A'],
  frame: ['#FFE0F2', '#F4A4D6', '#E58CC4'],  // กรอบหน้าต่างชมพู
  sky: ['#6494E2', '#5480D6', '#8CC0F2'],    // ฟ้ากลางคืนโทนน้ำเงินฟ้า
  cream: ['#FFFCEC', '#FFE4C8', '#F2C2DE'],
  lamp: ['#FFFBD8', '#FFE48A', '#FFC65A'],
};

let uid = 0;
// ไม่ใช้ฟิลเตอร์ SVG ในภาพไอคอนเลย (ผู้ใช้ 15 พ.ย. 2026 "มือถือเบลอ"): Safari มือถือวาดภาพ <img> ที่มีฟิลเตอร์ความละเอียด 1 เท่าแล้วขยาย → ขอบแตกเป็นขั้น
//   ขอบนอก = รูปทรงทุกชิ้น (OUT) ลากเส้นหนา LW + RIM×2 ไว้ใต้สุด · ขอบในขาว = เส้นไล่ขาว→ใส ตัดตามรูปทรง
let OUT = [];
/** สร้างภาพหนึ่งชิ้น: เก็บรูปทรงทุกชิ้นระหว่างสร้าง แล้วใส่ชั้นขอบนอกตรง <!--OL--> */
function art(build) {
  OUT = [];
  const svg = build();
  return svg.replace('<!--OL-->', `<g fill="none" stroke="${OL}" stroke-width="${LW + RIM * 2}" stroke-linejoin="round" stroke-linecap="round">${OUT.join('')}</g>`);
}
/**
 * ชิ้นวุ้นหนึ่งชิ้น (เหมือน special()/jelly() ใน lobby-icons.js)
 * shapes = รูปทรง SVG · pal = สามสีไล่ · shine = แสงรีเงาวาว (ตัดตามรูปทรง) · line/lw = เส้นขอบ · op = ความทึบเนื้อ · rim = ขอบในขาว (แถบรุ้งปุ่มดาวไม่เอา)
 */
function J(shapes, pal, { shine = '', line = OL, lw = LW, op = 0.95, rim = true } = {}) {
  const id = 'j' + uid++;
  OUT.push(shapes);
  return `<linearGradient id="${id}" x1="0" y1="0" x2=".5" y2="1">${pal.map((c, i) => `<stop offset="${i / (pal.length - 1)}" stop-color="${c}" stop-opacity="${op}"/>`).join('')}</linearGradient>
  <g fill="none" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round" stroke-linecap="round">${shapes}</g>
  <g fill="url(#${id})">${shapes}</g>
  <g fill="url(#jGlow)">${shapes}</g>
  <g fill="url(#jTop)">${shapes}</g>
  <clipPath id="${id}c">${shapes}</clipPath>
  ${rim ? `<g clip-path="url(#${id}c)" fill="none" stroke="url(#jRimG)" stroke-width="3.2" stroke-linejoin="round">${shapes}</g>` : ''}
  ${shine ? `<g clip-path="url(#${id}c)" fill="url(#jShine)">${shine}</g>` : ''}`;
}
/** จุดแสงลูกอมคู่ (แบบไอคอนเมนู) */
const dots = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${2.6 * s}" fill="#fff"/><circle cx="${x + 4.6 * s}" cy="${y - 2.4 * s}" r="${1.3 * s}" fill="#fff"/>`;

const star = (cx, cy, r, rot = 0) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot, rr = i % 2 ? r * 0.5 : r;
    p.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`);
  }
  return `M${p.join('L')}Z`;
};
/** ดาวทองวุ้น */
const goldStar = (cx, cy, r, rot = 0, lw = 1.8) =>
  J(`<path d="${star(cx, cy, r, rot)}"/>`, C.gold, { line: '#C47E1E', lw, op: 0.95, shine: `<ellipse cx="${cx - r * 0.2}" cy="${cy - r * 0.35}" rx="${r * 0.38}" ry="${r * 0.2}" transform="rotate(-20 ${cx} ${cy})"/>` });
const paw = (cx, cy, s, fill) =>
  `<g fill="${fill}"><ellipse cx="${cx}" cy="${cy + 2.2 * s}" rx="${4.4 * s}" ry="${3.5 * s}"/>
   <circle cx="${cx - 4.6 * s}" cy="${cy - 2.4 * s}" r="${1.7 * s}"/><circle cx="${cx - 1.6 * s}" cy="${cy - 4.6 * s}" r="${1.8 * s}"/>
   <circle cx="${cx + 1.6 * s}" cy="${cy - 4.6 * s}" r="${1.8 * s}"/><circle cx="${cx + 4.6 * s}" cy="${cy - 2.4 * s}" r="${1.7 * s}"/></g>`;

const DEFS = `
  <linearGradient id="body" x1="0" y1="76" x2="0" y2="248" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#A874F2" stop-opacity=".9"/><stop offset=".5" stop-color="#8048DE" stop-opacity=".88"/><stop offset="1" stop-color="#6430C2" stop-opacity=".94"/></linearGradient>
  <radialGradient id="pinkB" cx="150" cy="268" r="175" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFB4E2" stop-opacity=".8"/><stop offset=".55" stop-color="#F0A6DA" stop-opacity=".3"/><stop offset="1" stop-color="#F7B9DC" stop-opacity="0"/></radialGradient>
  <radialGradient id="pinkL" cx="10" cy="150" r="120" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFD0EC" stop-opacity=".75"/><stop offset="1" stop-color="#FFD0EC" stop-opacity="0"/></radialGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="swoosh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE6F4" stop-opacity=".95"/><stop offset=".6" stop-color="#F7C6EA" stop-opacity=".7"/><stop offset="1" stop-color="#F7C6EA" stop-opacity="0"/></linearGradient>
  <radialGradient id="jGlow" cx=".5" cy="1" r=".46"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".5"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
  <linearGradient id="jTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".06"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="jShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
  <linearGradient id="jRimG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".8"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="glowF" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="rimHi" x="0" y="0" width="100%" height="100%">
    <feMorphology in="SourceAlpha" operator="erode" radius="2.6" result="e"/><feOffset in="e" dy="3.2" result="eo"/>
    <feComposite in="SourceAlpha" in2="eo" operator="out" result="ring"/><feGaussianBlur in="ring" stdDeviation=".7" result="rb"/>
    <feFlood flood-color="#FFFFFF" flood-opacity=".75"/><feComposite in2="rb" operator="in"/></filter>
  <filter id="rimLo" x="0" y="0" width="100%" height="100%">
    <feMorphology in="SourceAlpha" operator="erode" radius="2" result="e"/><feOffset in="e" dy="-7" result="eo"/>
    <feComposite in="SourceAlpha" in2="eo" operator="out" result="ring"/><feGaussianBlur in="ring" stdDeviation="3" result="rb"/>
    <feFlood flood-color="#6A36BE" flood-opacity=".3"/><feComposite in2="rb" operator="in"/></filter>`;

/** ป้ายวุ้นทรงเมฆ: shapes = รูปทรงรวม (สี่เหลี่ยมมน + ก้อนเมฆบนขอบ) */
function plaque(shapes) {
  return `
  <clipPath id="pc">${shapes}</clipPath>
  <mask id="outside" maskUnits="userSpaceOnUse" x="-20" y="-20" width="340" height="300"><rect x="-20" y="-20" width="340" height="300" fill="#fff"/><g fill="#000">${shapes}</g></mask>
  <g mask="url(#outside)"><g transform="translate(0 9)" opacity=".42" filter="url(#soft)" fill="#5A2C9C">${shapes}</g></g>
  <g fill="none" stroke-linejoin="round">
    <g stroke="#7E48CC" stroke-width="19">${shapes}</g>
    <g stroke="#FFF7FC" stroke-opacity=".94" stroke-width="14">${shapes}</g>
    <g stroke="#CFAEF8" stroke-width="5.5">${shapes}</g>
  </g>
  <g fill="url(#body)">${shapes}</g>
  <g clip-path="url(#pc)">
    <rect x="0" y="60" width="300" height="200" fill="url(#pinkB)"/>
    <rect x="0" y="60" width="300" height="200" fill="url(#pinkL)"/>
    <ellipse cx="150" cy="114" rx="128" ry="17" fill="url(#gloss)" opacity=".6"/>
    <path d="M-4 206 C 40 246 120 246 214 224" fill="none" stroke="url(#swoosh)" stroke-width="6" stroke-linecap="round"/>
    <path d="M10 222 C 50 250 110 250 160 240" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>
  </g>
  <g filter="url(#rimLo)" fill="#000">${shapes}</g>
  <g filter="url(#rimHi)" fill="#000">${shapes}</g>
  <circle cx="26" cy="160" r="6.2" fill="#fff" opacity=".95"/><circle cx="36" cy="146" r="3.4" fill="#fff" opacity=".85"/>`;
}

/** ก้อนเมฆวุ้น (วงกลมหลายวงรวมเป็นก้อนเดียว — ขอบในขาวคิดจากรูปรวม ไม่มีเส้นวงซ้อนข้างใน) */
const cloud = (circles, pal = C.cloud) => J(circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(''), pal, { op: 0.94 });

// ── ปราสาทออนไลน์ ──
// สีแบบ 3 "ลาเวนเดอร์ฝัน" (ผู้ใช้เลือกจากแผ่นเทียบ 8 แบบ 7 ธ.ค. 2026) — ชุดสีของปราสาทอยู่ที่นี่ที่เดียว ภาพอื่นยังใช้ C เดิม
//   ก่อนหน้า: หลังคากลาง C.aqua · หลังคาหอข้าง+ชายคา C.mint · ผนัง C.wall · ประตู/หน้าต่าง+หอหลัง C.lav · ธงซ้าย/กลาง C.pink ขวา C.gold · เมฆ C.cloud
const CA = {
  roof: ['#F4EAFF', '#CDB0FA', '#9F84EC'],    // หลังคากลาง ลาเวนเดอร์
  troof: ['#FCE8FF', '#E8AEF6', '#C482E2'],   // หลังคาหอข้าง + ชายคา ม่วงกล้วยไม้
  wall: ['#FFF8FC', '#FFE2F2', '#E6D8FF'],    // ผนังขาวอมชมพู ไล่ม่วงอ่อน
  door: C.aqua,                               // ประตู + หน้าต่างหอ ฟ้า
  back: ['#FFEEF6', '#FFBCDC', '#F292C4'],    // หอหลัง ชมพู
  band: C.pink,                               // แถบใต้ชายคา + โบว์
  flagL: C.gold, flagR: C.pink, flagC: C.gold,
  cloud: ['#FFFFFF', '#F0E8FF', '#CFC0F2'],   // เมฆอมม่วง
};
const CASTLE_SHAPES = `<rect x="8" y="100" width="284" height="148" rx="46"/><circle cx="44" cy="116" r="28"/><circle cx="84" cy="104" r="22"/><circle cx="258" cy="112" r="24"/>`;
const tower = (cx, flag) => `
  <path d="M${cx} 34 V14" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/>
  ${J(`<path d="M${cx + 1} 13 L${cx + 17} 19 L${cx + 1} 25Z"/>`, flag, { lw: 3.0 })}
  ${J(`<rect x="${cx - 16}" y="82" width="32" height="70" rx="5"/>`, CA.wall)}
  ${J(`<path d="M${cx - 27} 86 L${cx} 34 L${cx + 27} 86 Q${cx} 95 ${cx - 27} 86Z"/>`, CA.troof, { shine: `<ellipse cx="${cx - 9}" cy="62" rx="3.4" ry="14" transform="rotate(26 ${cx - 9} 62)"/>` })}
  ${J(`<path d="M${cx - 6.5} 128 v-12 a6.5 6.5 0 0 1 13 0 v12z"/>`, CA.door, { lw: 3.0 })}`;

const CASTLE = art(() => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
<defs>${DEFS}</defs>
${PLAQUE ? plaque(CASTLE_SHAPES) : ''}
<!--OL-->
${cloud([[50, 142, 20], [70, 132, 18], [248, 134, 18], [264, 146, 18]], CA.cloud)}
<!-- หอหลัง (ชมพู) โผล่ระหว่างหอกลางกับหอขวา -->
${J('<rect x="178" y="58" width="26" height="70" rx="4"/><path d="M172 62 L191 26 L210 62 Q191 69 172 62Z"/>', CA.back)}
${tower(86, CA.flagL)}
${tower(214, CA.flagR)}
<!-- หอกลาง -->
<path d="M150 14 V2" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/>
${J('<path d="M151 2 L173 8.5 L151 15Z"/>', CA.flagC, { lw: 3.0 })}
${J('<rect x="112" y="70" width="76" height="84" rx="6"/>', CA.wall, { shine: '<ellipse cx="124" cy="112" rx="3" ry="30"/>' })}
${J('<path d="M98 76 L150 14 L202 76 Q150 89 98 76Z"/>', CA.roof, { shine: '<ellipse cx="130" cy="46" rx="4.4" ry="22" transform="rotate(40 130 46)"/>' })}
${J('<rect x="104" y="72" width="92" height="10" rx="5"/>', CA.troof, { lw: 3.1 })}
${J('<rect x="112" y="88" width="76" height="9" rx="2"/>', CA.band, { lw: 3.0 })}
${J('<path d="M150 92 C138 78 124 82 126 92 C124 102 138 104 150 92Z M150 92 C162 78 176 82 174 92 C176 102 162 104 150 92Z"/>', CA.band, { lw: 3.1 })}
${goldStar(150, 92, 7, 0, 1.6)}
${J('<path d="M136 154 V120 A14 14 0 0 1 164 120 V154Z"/>', CA.door, { shine: '<ellipse cx="143" cy="118" rx="4" ry="2" transform="rotate(-30 143 118)"/>' })}
${paw(150, 137, 1.3, '#FF9FCB')}
${dots(120, 80, 0.8)}
${cloud([[80, 158, 18], [104, 164, 14], [62, 166, 12], [198, 164, 14], [222, 158, 18], [240, 166, 12]], CA.cloud)}
${dots(70, 150, 0.9)}${dots(214, 150, 0.9)}
${goldStar(36, 150, 19, -0.2, 2.2)}
${paw(36, 152, 1.05, '#FFFFFF')}
</svg>`);

// ── บ้านของฉัน ──
const HOME_SHAPES = `<rect x="8" y="100" width="284" height="148" rx="46"/><circle cx="40" cy="120" r="26"/><circle cx="262" cy="116" r="26"/>`;
const HOME = art(() => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
<defs>${DEFS}
  <radialGradient id="glow"><stop offset="0" stop-color="#FFF3B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3B8" stop-opacity="0"/></radialGradient>
</defs>
${PLAQUE ? plaque(HOME_SHAPES) : ''}
<circle cx="54" cy="122" r="30" fill="url(#glow)"/>
<!--OL-->
<!-- หน้าต่างห้องนอน: กรอบวุ้นชมพู ท้องฟ้ากลางคืนโทนฟ้า ผ้าม่านลาเวนเดอร์ ผ้าห่มมิ้นต์ ดาวแขวน -->
${J('<path d="M92 156 V56 Q92 36 112 36 H208 Q228 36 228 56 V156Z"/>', C.frame)}
${J('<path d="M102 156 V60 Q102 46 116 46 H204 Q218 46 218 60 V156Z"/>', C.sky, { op: 0.93 })}
<g stroke="#E2F2FF" stroke-width="1.4" opacity=".9"><path d="M140 46 V62"/><path d="M160 46 V76"/><path d="M180 46 V58"/></g>
${goldStar(140, 67, 5.8, 0, 1.4)}${goldStar(160, 81, 6.5, 0.2, 1.4)}${goldStar(180, 63, 5.2, -0.2, 1.4)}
<circle cx="120" cy="94" r="1.6" fill="#fff" opacity=".85"/><circle cx="202" cy="98" r="1.3" fill="#fff" opacity=".75"/>
${J('<path d="M102 48 C116 48 126 54 130 60 C120 84 124 104 134 124 C120 128 110 126 102 122Z"/>', C.lav, { shine: '<ellipse cx="111" cy="86" rx="2.6" ry="26" transform="rotate(-6 111 86)"/>' })}
${J('<path d="M218 48 C204 48 194 54 190 60 C200 84 196 104 186 124 C200 128 210 126 218 122Z"/>', C.lav)}
${J('<rect x="84" y="28" width="152" height="17" rx="8.5"/>', C.frame, { shine: '<ellipse cx="150" cy="32" rx="58" ry="2.4"/>' })}
${dots(102, 64, 0.8)}
<!-- โคมดาว (ซ้าย) · แสงเรืองวาดนอกกลุ่มขอบนอก (ไม่งั้นได้วงขอบรอบแสง) -->
${J('<ellipse cx="54" cy="160" rx="13" ry="4.5"/>', C.mint, { lw: 3.1 })}
${J('<rect x="50" y="142" width="8" height="18" rx="2"/>', C.aqua, { lw: 3.0 })}
${J('<rect x="38" y="104" width="32" height="38" rx="10"/>', C.lamp, { op: 0.92, shine: '<ellipse cx="45" cy="118" rx="2.6" ry="10"/>' })}
${J('<path d="M38 106 Q54 88 70 106Z"/>', C.mint, { lw: 3.1 })}
${J('<rect x="40" y="139" width="28" height="7" rx="3.5"/>', C.mint, { lw: 3.0 })}
${goldStar(54, 123, 8, 0, 1.6)}
<!-- หมอน + น้องแมวหลับ + ผ้าห่ม -->
${J('<ellipse cx="160" cy="132" rx="38" ry="13"/>', C.cream, { lw: 3.3 })}
${J('<path d="M141 112 L143 94 L155 104Z M179 112 L177 94 L165 104Z"/>', C.cream, { lw: 3.3 })}
<path d="M145.5 108 L146.5 99 L152 104Z M174.5 108 L173.5 99 L168 104Z" fill="#FFC6DE"/>
${J('<ellipse cx="160" cy="120" rx="23" ry="18.5"/>', C.cream, { lw: 3.3, op: 0.97, shine: '<ellipse cx="150" cy="108" rx="7" ry="3" transform="rotate(-18 150 108)"/>' })}
<g fill="none" stroke="#6A3FA8" stroke-width="2.2" stroke-linecap="round">
  <path d="M148 121 q4.5 3.6 9 0"/><path d="M163 121 q4.5 3.6 9 0"/>
  <path d="M156.5 128 q1.75 1.8 3.5 0 q1.75 1.8 3.5 0"/>
</g>
<ellipse cx="146" cy="127" rx="4.2" ry="2.6" fill="#FFB3D2" opacity=".85"/><ellipse cx="174" cy="127" rx="4.2" ry="2.6" fill="#FFB3D2" opacity=".85"/>
${J('<path d="M84 160 C88 140 118 134 150 137 C178 136 208 132 236 142 C242 148 242 156 238 162 Z"/>', C.mint, { shine: '<ellipse cx="116" cy="143" rx="22" ry="2.6" transform="rotate(-6 116 143)"/>' })}
${J('<ellipse cx="146" cy="138" rx="7" ry="5"/><ellipse cx="174" cy="138" rx="7" ry="5"/>', C.cream, { lw: 3.1, op: 0.97 })}
<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" stroke-linecap="round"><path d="M196 147 C210 143 222 145 230 149"/></g>
${dots(98, 150, 0.8)}
<g fill="none" stroke="#5C8EDC" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M190 94 h9 l-9 9.5 h9"/><path d="M204 80 h6.5 l-6.5 7 h6.5"/>
</g>
<!-- กองหนังสือ + เบาะอุ้งเท้า (ขวา) -->
${J('<rect x="232" y="146" width="42" height="11" rx="3.5"/>', C.aqua, { lw: 3.1 })}
${J('<rect x="236" y="135" width="38" height="11" rx="3.5"/>', C.pink, { lw: 3.1 })}
${J('<rect x="234" y="124" width="40" height="11" rx="3.5"/>', C.mint, { lw: 3.1 })}
${J('<path d="M236 122 C234 108 244 104 254 104 C264 104 274 108 272 122 C266 127 242 127 236 122Z"/>', C.pink, { lw: 3.1, shine: '<ellipse cx="248" cy="108" rx="7" ry="2.2" transform="rotate(-10 248 108)"/>' })}
${paw(254, 116, 1.1, '#FFFFFF')}
<!-- โบว์วุ้นฟ้าดาวทอง มุมขวาบนกรอบ -->
${J('<path d="M226 36 L216 58 L224 54 L228 62Z M234 36 L244 58 L236 54 L232 62Z"/>', C.aqua, { lw: 3.1 })}
${J('<path d="M230 34 C212 14 200 28 210 38 C200 48 214 52 230 34Z M230 34 C248 14 260 28 250 38 C260 48 246 52 230 34Z"/>', C.aqua, { lw: 3.3, shine: '<ellipse cx="214" cy="26" rx="5" ry="2" transform="rotate(-30 214 26)"/>' })}
${goldStar(230, 34, 9, 0.1, 1.7)}
${cloud([[86, 166, 13], [106, 170, 10], [214, 170, 10], [234, 166, 13]])}
</svg>`);

// ── ห้องเลี้ยงลูกแมว (ผู้ใช้ 7 ธ.ค. 2026 — ย้ายจากแถวปุ่มขวาลงมาเป็นปุ่มใหญ่แถวล่างคู่กับปราสาท/บ้านของฉัน) ──
// บ้านทรงหัวแมว (หลังคาโดมมีหูสองข้าง หนวด) ลูกแมวโผล่จากประตูโค้ง · ไหมพรมชมพูซ้าย · ชามข้าวฟ้าขวา · เมฆฐาน
const NURSERY = art(() => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
<defs>${DEFS}
  <radialGradient id="nGlow"><stop offset="0" stop-color="#FFE3F4" stop-opacity=".85"/><stop offset="1" stop-color="#FFE3F4" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="150" cy="104" rx="92" ry="78" fill="url(#nGlow)"/>
<!--OL-->
<!-- หูหลังคา (อยู่หลังโดม) -->
${J('<path d="M104 70 L100 22 Q101 14 109 18 L140 44Z M196 70 L200 22 Q199 14 191 18 L160 44Z"/>', C.mint, { lw: 3.3 })}
<path d="M108 54 L106 30 L127 44Z M192 54 L194 30 L173 44Z" fill="#FFC6DE"/>
<!-- ตัวบ้าน -->
${J('<rect x="100" y="78" width="100" height="86" rx="12"/>', C.wall, { shine: '<ellipse cx="112" cy="122" rx="3" ry="26"/>' })}
<!-- หลังคาโดมทรงหัวแมว + แถบชายคา -->
${J('<path d="M84 90 C84 54 114 34 150 34 C186 34 216 54 216 90 Q150 102 84 90Z"/>', C.mint, { shine: '<ellipse cx="116" cy="56" rx="4.4" ry="16" transform="rotate(48 116 56)"/>' })}
${J('<rect x="90" y="86" width="120" height="11" rx="5.5"/>', C.pink, { lw: 3.1 })}
<g fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"><path d="M80 66 L62 61"/><path d="M80 75 L61 76"/><path d="M220 66 L238 61"/><path d="M220 75 L239 76"/></g>
${J('<path d="M150 72 C140 64 132 56 132 50 C132 44 137 40 142 40 C146 40 149 43 150 46 C151 43 154 40 158 40 C163 40 168 44 168 50 C168 56 160 64 150 72Z"/>', C.pink, { lw: 3.0, shine: '<ellipse cx="140" cy="47" rx="4" ry="2" transform="rotate(-30 140 47)"/>' })}
${dots(104, 66, 0.85)}
<!-- ประตูโค้ง + ลูกแมวโผล่หน้า -->
${J('<path d="M122 164 V130 A28 28 0 0 1 178 130 V164Z"/>', C.lav, { shine: '<ellipse cx="132" cy="124" rx="4" ry="2" transform="rotate(-36 132 124)"/>' })}
${J('<path d="M135 138 L135 118 L149 130Z M165 138 L165 118 L151 130Z"/>', C.cream, { lw: 3.1 })}
<path d="M138 133 L138 123 L145 130Z M162 133 L162 123 L155 130Z" fill="#FFC6DE"/>
${J('<ellipse cx="150" cy="144" rx="19" ry="15"/>', C.cream, { lw: 3.2, op: 0.97, shine: '<ellipse cx="141" cy="134" rx="6" ry="2.4" transform="rotate(-18 141 134)"/>' })}
<circle cx="143" cy="144" r="3" fill="#5A2E96"/><circle cx="157" cy="144" r="3" fill="#5A2E96"/>
<circle cx="142" cy="142.8" r="1.1" fill="#fff"/><circle cx="156" cy="142.8" r="1.1" fill="#fff"/>
<path d="M146.5 150 q1.75 1.8 3.5 0 q1.75 1.8 3.5 0" fill="none" stroke="#6A3FA8" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="138" cy="150" rx="3.6" ry="2.2" fill="#FFB3D2" opacity=".85"/><ellipse cx="162" cy="150" rx="3.6" ry="2.2" fill="#FFB3D2" opacity=".85"/>
${J('<ellipse cx="140" cy="160" rx="7" ry="5"/><ellipse cx="160" cy="160" rx="7" ry="5"/>', C.cream, { lw: 3.0, op: 0.97 })}
<!-- ไหมพรม (ซ้าย) -->
<path d="M74 156 C84 168 96 160 104 168" fill="none" stroke="#E86FB0" stroke-width="2.6" stroke-linecap="round"/>
${J('<circle cx="60" cy="146" r="18"/>', C.pink, { shine: '<ellipse cx="52" cy="136" rx="6" ry="2.4" transform="rotate(-30 52 136)"/>' })}
<g fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-linecap="round">
  <path d="M45 141 C53 133 67 133 75 141"/><path d="M44 151 C54 160 67 160 76 151"/><path d="M54 130 C49 142 51 154 59 163"/>
</g>
<!-- ชามข้าว + เม็ดอาหาร (ขวา) -->
${J('<circle cx="229" cy="143" r="5.4"/><circle cx="240" cy="139" r="6"/><circle cx="251" cy="143" r="5.4"/>', C.gold, { line: '#C47E1E', lw: 2.4 })}
${J('<path d="M210 145 H270 Q268 168 240 168 Q212 168 210 145Z"/>', C.aqua, { lw: 3.2, shine: '<ellipse cx="226" cy="150" rx="9" ry="2" transform="rotate(-6 226 150)"/>' })}
${J('<rect x="206" y="141" width="68" height="8" rx="4"/>', C.aqua, { lw: 3.0 })}
${paw(240, 158, 0.9, '#FFFFFF')}
<!-- เมฆฐาน (ดาวทองลอยข้างบ้านถอดออก — ผู้ใช้ 7 ธ.ค. 2026 ไม่เอาดาวรอบปุ่มแถวล่าง) -->
${cloud([[94, 168, 14], [114, 174, 10], [186, 174, 10], [206, 168, 14]])}
${dots(78, 112, 0.9)}${dots(196, 118, 0.8)}
</svg>`);

// ── ไปที่อื่นกัน (ผู้ใช้ 7 ธ.ค. 2026 — แทนปุ่มบ้านของฉัน + ห้องเลี้ยงลูกแมว · แตะแล้วเปิดหน้าวาร์ป src/warp.js) ──
// ทรงตามภาพแบบของผู้ใช้ (รอบ 2): ดาวอวบแฉกมน เอียงนิด ตาปิดยิ้ม ปากยิ้ม แก้มชมพู · หางรุ้งสี่แถบ ปลายหางมนยาวไม่เท่ากัน จุดขาวบนแถบ · ดาวน้อยหลับตาพริ้มข้างขวา
//   ไม่มีเมฆ แสงฟุ้ง หรือแถบแสงขาวบนรุ้ง (ผู้ใช้วงไม่เอา) · สี/ผิว (รอบ 3) = วุ้นธีมหน้าแรก ดูที่ WARP_BANDS
/** ดาวห้าแฉกมุมมน (ปลายแฉกโค้ง k = สัดส่วนขอบที่ใช้ทำโค้ง) */
function roundStar(cx, cy, R, ri, rot = 0, k = 0.3) {
  const P = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot, r = i % 2 ? ri : R;
    P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  const f = (n) => n.toFixed(1);
  let d = '';
  P.forEach((v, i) => {
    const pv = P[(i + 9) % 10], nx = P[(i + 1) % 10], kk = i % 2 ? k * 0.5 : k;
    const a = [v[0] + (pv[0] - v[0]) * kk, v[1] + (pv[1] - v[1]) * kk];
    const b = [v[0] + (nx[0] - v[0]) * kk, v[1] + (nx[1] - v[1]) * kk];
    d += `${i ? 'L' : 'M'}${f(a[0])} ${f(a[1])}Q${f(v[0])} ${f(v[1])} ${f(b[0])} ${f(b[1])}`;
  });
  return d + 'Z';
}
/** ประกายสี่แฉก */
const spark = (x, y, r, fill = '#fff') =>
  `<path d="M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z" fill="${fill}"/>`;

// แถบรุ้ง บน → ล่าง: [สีวุ้นสามเฉด, t ปลายหาง (0 = ยาวสุด), จุดขาว (t)]
// รอบ 3 (ผู้ใช้ 7 ธ.ค. 2026 "สไตล์สีเดียวกับหน้าแรก"): ทรงตามแบบเดิม แต่ผิว = วุ้นชุดเดียวกับไอคอนปราสาท (ขอบชมพูเข้ม OL · เนื้อใสไล่สามเฉด)
//   สีรุ้ง = ชมพู · พีชแซลมอน (เข้ากับปุ่มอุ้งเท้า "เล่นเลย") · มิ้นต์ · ฟ้า · ไม่มีขอบในขาว/แถบแสงบนรุ้ง (ผู้ใช้วงไม่เอา)
//   รอบ 2 (ขอบเข้ม #2B1B1E · รุ้งชมพู-ส้ม-เขียว-เขียวน้ำทะเลสีทึบ) = สีตามภาพแบบตรง ๆ
const WARP_BANDS = [
  [C.pink, 0.06, [0.42]],
  [['#FFE4DC', '#FBA8A2', '#EE8086'], 0, [0.16, 0.6]],
  [C.mint, 0.12, []],
  [C.aqua, 0.24, []],
];
const WARP = art(() => {
  // หางรุ้ง = เส้นโค้งกำลังสองจากปลายหาง (ซ้ายล่าง) เข้าไปจบใต้ตัวดาว · แต่ละแถบเลื่อนตั้งฉากจากเส้นกลาง ปลายหางมน
  const P0 = [30, 146], P1 = [38, 126], P2 = [150, 84], BW = 15, PITCH = 17.2;
  const at = (t, off) => {
    const u = 1 - t;
    const x = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0];
    const y = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
    const dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    const l = Math.hypot(dx, dy);
    return [x - (dy / l) * off, y + (dx / l) * off];
  };
  const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  /** แถบหนึ่งเป็นรูปปิด (ให้ J ทำวุ้นได้): ขอบบนไปทางดาว → ขอบล่างกลับ → ปลายหางโค้งครึ่งวงกลม */
  const band = (off, t0) => {
    const top = [], bot = [];
    for (let i = 0; i <= 24; i++) {
      const t = t0 + (1 - t0) * (i / 24);
      top.push(pt(at(t, off - BW / 2)));
      bot.unshift(pt(at(t, off + BW / 2)));
    }
    return `M${top.join('L')}L${bot.join('L')}A${BW / 2} ${BW / 2} 0 0 1 ${top[0]}Z`;
  };
  const bands = WARP_BANDS.map(([pal, t0, dots], i) => {
    const off = (i - 1.5) * PITCH;
    return J(`<path d="${band(off, t0)}"/>`, pal, { lw: 2.8, rim: false })
      + dots.map((t) => { const [x, y] = at(t, off - 1.5); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.5" fill="#fff"/>`; }).join('');
  }).join('');
  const BIG = roundStar(153, 82, 70, 40, -0.08, 0.3);
  const SMALL = roundStar(240, 127, 33, 19, 0.11, 0.32);   // ชิดดาวใหญ่ (ผู้ใช้ 7 ธ.ค. 2026 — เดิม 255, 122)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
<defs>${DEFS}</defs>
<!--OL-->
${bands}
<!-- ดาวใหญ่: วุ้นทอง ขอบชมพูเข้ม · เงาวาวรีบนแฉกบน + จุดแสงลูกอม · หน้ายิ้มสีม่วงแบบหน้าน้องแมวในภาพอื่น -->
${J(`<path d="${BIG}"/>`, C.gold, { op: 0.97, shine: '<ellipse cx="150" cy="40" rx="4.6" ry="12" transform="rotate(16 150 40)"/>' })}
<circle cx="161" cy="40" r="3" fill="#fff"/><circle cx="166" cy="47" r="1.7" fill="#fff"/>
<g fill="none" stroke="#6A3FA8" stroke-width="3.2" stroke-linecap="round">
  <path d="M130.4 77.2 Q136.6 69.4 142.8 76.4"/><path d="M172.6 75.6 Q178.8 67.8 185 74.8"/>
  <path d="M151.4 80 Q158.6 88.4 165.8 79"/>
</g>
<ellipse cx="131.6" cy="87.6" rx="7.4" ry="5" fill="#FF9EC6" opacity=".9"/><ellipse cx="185" cy="85" rx="7.4" ry="5" fill="#FF9EC6" opacity=".9"/>
<circle cx="129" cy="85.8" r="1.7" fill="#fff" opacity=".9"/><circle cx="182.4" cy="83.2" r="1.7" fill="#fff" opacity=".9"/>
<!-- ดาวน้อย (ขวาล่างของดาวใหญ่): วุ้นทองเส้นบาง หลับตาพริ้ม · หน้าวาดที่ตำแหน่งเดิมแล้วเลื่อนตามตัวดาว (-15, +5) -->
${J(`<path d="${SMALL}"/>`, C.gold, { lw: 2.6, op: 0.97, shine: '<ellipse cx="235" cy="111" rx="2" ry="5" transform="rotate(20 235 111)"/>' })}
<g transform="translate(-15 5)">
<g fill="none" stroke="#6A3FA8" stroke-width="1.9" stroke-linecap="round">
  <path d="M243 117.6 Q246.8 121.4 250.6 117.6"/><path d="M258 118.6 Q261.8 122.4 265.6 118.6"/>
  <path d="M251.4 124.6 Q254.4 127.8 257.4 124.6"/>
</g>
<ellipse cx="240.4" cy="122.6" rx="4.4" ry="3" fill="#FF9EC6" opacity=".9"/><ellipse cx="268" cy="124.4" rx="4.4" ry="3" fill="#FF9EC6" opacity=".9"/>
</g>
</svg>`;
});

// ── เมืองแมว (การ์ดในหน้าวาร์ป — ผู้ใช้ 7 ธ.ค. 2026): บ้านหลังคาหูแมวสองหลัง · ต้นไม้ดอกชมพู · โคมไฟถนน · เมฆฐาน ──
const BARK = ['#FFF0DC', '#F2C694', '#D89C68'];
const TOWN = art(() => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
<defs>${DEFS}
  <radialGradient id="tGlow"><stop offset="0" stop-color="#FFF3B8" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3B8" stop-opacity="0"/></radialGradient>
</defs>
<circle cx="240" cy="80" r="32" fill="url(#tGlow)"/>
<!--OL-->
<!-- ต้นไม้ดอกชมพู (ซ้าย) -->
${J('<rect x="46" y="112" width="13" height="50" rx="4"/>', BARK, { lw: 3.1 })}
${J('<circle cx="52" cy="92" r="27"/><circle cx="32" cy="110" r="17"/><circle cx="73" cy="110" r="17"/>', C.mint, { shine: '<ellipse cx="40" cy="78" rx="9" ry="3.4" transform="rotate(-32 40 78)"/>' })}
<g fill="#FFB3D2"><circle cx="62" cy="84" r="4"/><circle cx="40" cy="104" r="3.4"/><circle cx="72" cy="108" r="3.4"/><circle cx="52" cy="70" r="3"/></g>
<!-- บ้านหลัง (ลาเวนเดอร์ หลังคาโดมหูแมว) -->
${J('<path d="M150 62 L147 30 Q148 24 154 27 L172 42Z M208 62 L211 30 Q210 24 204 27 L186 42Z"/>', C.pink, { lw: 3.2 })}
${J('<rect x="148" y="70" width="62" height="92" rx="8"/>', C.lav)}
${J('<path d="M140 80 C140 54 158 38 179 38 C200 38 218 54 218 80 Q179 88 140 80Z"/>', C.pink, { shine: '<ellipse cx="158" cy="54" rx="3.6" ry="11" transform="rotate(46 158 54)"/>' })}
${J('<circle cx="190" cy="104" r="10"/>', C.lamp, { lw: 3.1 })}
<path d="M190 94 V114 M180 104 H200" stroke="${OL}" stroke-width="2.2"/>
<!-- บ้านหน้า (ครีม หลังคาฟ้า) -->
${J('<rect x="86" y="100" width="76" height="64" rx="8"/>', C.wall, { shine: '<ellipse cx="96" cy="132" rx="3" ry="18"/>' })}
${J('<path d="M76 106 L124 62 L172 106 Q124 115 76 106Z"/>', C.aqua, { shine: '<ellipse cx="104" cy="86" rx="3.6" ry="16" transform="rotate(48 104 86)"/>' })}
${J('<path d="M124 96 C118 91 113 87 113 83 C113 79.5 116 77 119 77 C121.4 77 123.2 78.6 124 80.4 C124.8 78.6 126.6 77 129 77 C132 77 135 79.5 135 83 C135 87 130 91 124 96Z"/>', C.pink, { lw: 2.8 })}
${J('<rect x="94" y="118" width="17" height="17" rx="4.5"/><rect x="137" y="118" width="17" height="17" rx="4.5"/>', C.lamp, { lw: 3.0 })}
${J('<path d="M112 164 V142 A12 12 0 0 1 136 142 V164Z"/>', C.lav, { lw: 3.1 })}
${paw(124, 152, 0.95, '#FF9FCB')}
<!-- โคมไฟถนน (ขวา) -->
${J('<ellipse cx="240" cy="162" rx="15" ry="5"/>', C.mint, { lw: 3.1 })}
${J('<rect x="236" y="88" width="8" height="74" rx="3"/>', C.mint, { lw: 3.0 })}
${J('<rect x="226" y="66" width="28" height="24" rx="9"/>', C.lamp, { op: 0.92, shine: '<ellipse cx="233" cy="74" rx="2.4" ry="7"/>' })}
${J('<path d="M222 70 Q240 50 258 70Z"/>', C.mint, { lw: 3.1 })}
${goldStar(240, 50, 7, 0, 1.5)}
${dots(100, 112, 0.8)}${dots(156, 82, 0.8)}
${cloud([[72, 166, 14], [94, 172, 10], [196, 172, 10], [218, 166, 13], [262, 168, 12]])}
${spark(270, 108, 6, '#FFE68A')}
</svg>`);

export const DOCK_ART = { castle: CASTLE, myhome: HOME, nursery: NURSERY, warp: WARP, town: TOWN };
export const dockArtURL = (key) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DOCK_ART[key]);
