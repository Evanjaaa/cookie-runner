// src/render/card-bg-art.js
// ─────────────────────────────────────────────────────────────
// พื้นหลังการ์ดโปรไฟล์ธีมตู้กาช่า (ผู้ใช้ 9 ธ.ค. 2026) — ของรางวัลแลกโทเคน 15 อัน (gacha.js tokenRewards · kind 'bg')
// แทน "ของแต่งบ้าน" เดิม · ใส่แล้วโชว์ที่การ์ดซ้ายของหน้าโปรไฟล์ (การ์ดที่น้องยืน) คนที่ส่องโปรไฟล์เห็นด้วย
//
// ภาพ 480×300 (x −40…440 — สัดส่วนการ์ดบนคอม) · preserveAspectRatio slice (การ์ดกว้าง/แคบแค่ไหนก็เต็มการ์ด) — ของสำคัญอยู่กลางภาพ ของขอบโดนตัดได้
// น้องยืนกลางการ์ด (x 120–280 · y 70–290) → หลังน้องเป็นฉากโล่ง ๆ ของชิ้นเด่นไว้ข้าง ๆ
// พื้นอยู่ราว y 225 · มุมซ้ายบนมีป้ายออนไลน์ มุมขวาบนมีลูกโป่งความคิด มุมขวาล่างมีป้ายชื่อชุด
// ฉากไม่มีเส้นขอบตัดรอบรูปทรง (กฎฉากทั้งเกม) — แยกชิ้นด้วยแสงเงา/เฉดสี
// anim:false = ภาพนิ่ง (เครื่องที่ลดการเคลื่อนไหว · ตัวอย่างในกล่องเลือก/หน้าแลก)
// ─────────────────────────────────────────────────────────────

let seq = 0;
const n2 = (v) => Math.round(v * 100) / 100;
const star4 = (x, y, s) => { const c = s * 0.16; return `M${x} ${n2(y - s)}Q${n2(x + c)} ${n2(y - c)} ${n2(x + s)} ${y}Q${n2(x + c)} ${n2(y + c)} ${x} ${n2(y + s)}Q${n2(x - c)} ${n2(y + c)} ${n2(x - s)} ${y}Q${n2(x - c)} ${n2(y - c)} ${x} ${n2(y - s)}Z`; };
const heart = (x, y, s) => `M${x} ${n2(y + s * 0.95)}C${n2(x - s * 1.35)} ${n2(y + s * 0.05)} ${n2(x - s * 0.95)} ${n2(y - s * 1.05)} ${x} ${n2(y - s * 0.4)}C${n2(x + s * 0.95)} ${n2(y - s * 1.05)} ${n2(x + s * 1.35)} ${n2(y + s * 0.05)} ${x} ${n2(y + s * 0.95)}Z`;
const wrap = (label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-40 0 480 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rg = (id, stops, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

/** สุ่มแบบตายตัว (ภาพเหมือนเดิมทุกครั้ง) */
function rnd(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

/**
 * ของร่วงช้า ๆ ทั้งฉาก (เม็ดสายรุ้ง หิมะ ผงทอง) — ส่ายซ้ายขวา หมุน แล้วจางหาย
 * p = { x, y, dx, dy, d (วินาที), b (เริ่มก่อน ติดลบ), sw (ระยะส่าย), spin } · draw(p) = รูปที่กลาง (0,0)
 */
function fall(parts, anim, draw) {
  return parts.map((p) => {
    const shape = draw(p);
    if (!anim) return `<g transform="translate(${n2(p.x + p.dx * 0.45)} ${n2(p.y + p.dy * 0.45)})">${shape}</g>`;
    const sw = p.sw ?? 6;
    return `<g transform="translate(${p.x} ${p.y})"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${n2(p.dx / 3 + sw)} ${n2(p.dy / 3)};${n2(p.dx * 2 / 3 - sw)} ${n2(p.dy * 2 / 3)};${p.dx} ${p.dy}" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.8;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="0;${p.spin ?? 0}" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${shape}</g></g></g>`;
  }).join('');
}

/** ประกายวิ้ง (ขยาย-หด-หมุนนิด) · p = { x, y, s, f, d, b, g (สีแสงฟุ้ง) } */
function twinkle(parts, anim) {
  return parts.map((p) => {
    const star = (p.g ? `<circle r="${n2(p.s * 1.4)}" fill="${p.g}" opacity=".35"/>` : '') + `<path d="${star4(0, 0, p.s)}" fill="${p.f || '#FFFFFF'}"/>`;
    if (!anim) return `<g transform="translate(${p.x} ${p.y}) scale(.8)">${star}</g>`;
    return `<g transform="translate(${p.x} ${p.y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1;.4;1.05;0" keyTimes="0;.25;.45;.65;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${star}</g></g>`;
  }).join('');
}

/** ของร่วงทั้งฉาก: n ชิ้น เริ่มเหนือภาพ กระจายทั้งความกว้าง ร่วงลงพ้นพื้น */
function rain(seed, n, opt = {}) {
  const r = rnd(seed);
  return Array.from({ length: n }, (_, i) => ({
    x: n2(-30 + (460 * (i + r() * 0.8)) / n), y: n2(-14 - r() * 40),
    dx: n2((r() - 0.5) * 30), dy: n2(300 + r() * 40),
    d: n2((opt.d || 9) + r() * (opt.dv || 5)), b: n2(-r() * 14), sw: n2(4 + r() * 8),
    spin: opt.spin ? n2((r() < 0.5 ? -1 : 1) * (opt.spin * (0.6 + r() * 0.8))) : 0,
    s: n2((opt.s || 2) * (0.7 + r() * 0.6)), k: i,
  }));
}

// ══ ขนมหวาน: ทุ่งขนมหวาน ══
// ฟ้าชมพูพาสเทล เมฆครีม · ครีมไอซิ่งย้อยจากขอบบน (โรยเม็ดสายรุ้ง) · เนินวิปครีมสองชั้น · อมยิ้มเกลียวสองข้าง ลูกกวาดเยลลี่
// พื้นเค้กสตรอว์เบอร์รีมีครีมย้อย · เม็ดสายรุ้ง + หัวใจร่วงช้า ๆ ประกายวิ้ง
export function sweetBgSvg({ anim = true } = {}) {
  const u = 'bg' + (++seq).toString(36);
  const SPR = ['#FF5FAE', '#4FCBFF', '#FFD84A', '#4FE0B4', '#B07CFF', '#FF9A4A'];
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy="12" rx="40" ry="9" fill="#FFC9E3" opacity=".7"/><g fill="#FFFFFF"><circle cx="-22" cy="4" r="13"/><circle cx="-4" cy="-6" r="18"/><circle cx="17" cy="0" r="14"/><circle cx="32" cy="7" r="9"/><rect x="-34" y="4" width="70" height="12" rx="6"/></g><ellipse cx="-9" cy="-12" rx="7" ry="4" fill="#FFFFFF" opacity=".9"/></g>`;
  // ครีมไอซิ่งขอบบน: แถบครีม + หยดย้อยยาวสั้นสลับ
  let icing = 'M-50 -10H450V14';
  for (let x = 450, k = 0; x > -50; x -= 26, k++) {
    const d = k % 2 ? 26 : 38 + (k % 3) * 6;
    icing += `L${x - 5} 14C${x - 5} ${d} ${x - 19} ${d} ${x - 19} 14`;
  }
  icing += 'L-50 14Z';
  const r = rnd(7);
  const sprTop = Array.from({ length: 26 }, (_, i) => { const x = -42 + i * 18 + r() * 8, y = 4 + r() * 7, a = r() * Math.PI; return `<path d="M${n2(x - Math.cos(a) * 3)} ${n2(y - Math.sin(a) * 3)}L${n2(x + Math.cos(a) * 3)} ${n2(y + Math.sin(a) * 3)}" stroke="${SPR[i % 6]}"/>`; }).join('');
  // อมยิ้มเกลียว
  const lolly = (x, y, R, c1, c2, tilt) => {
    let sp = '';
    for (let t = 0; t < 4.2 * Math.PI; t += 0.35) { const rr = R * (t / (4.2 * Math.PI)); sp += (sp ? 'L' : 'M') + n2(x + Math.cos(t) * rr) + ' ' + n2(y + Math.sin(t) * rr); }
    return `<g transform="rotate(${tilt} ${x} ${y + R + 40})"><rect x="${x - 2.4}" y="${y}" width="4.8" height="${R + 62}" rx="2.4" fill="#FFF6FB"/><rect x="${x + 0.4}" y="${y}" width="1.6" height="${R + 62}" fill="#F3D3E6"/>
      <circle cx="${x}" cy="${y}" r="${R}" fill="${c1}"/><path d="${sp}" fill="none" stroke="${c2}" stroke-width="${n2(R * 0.24)}" stroke-linecap="round"/>
      <ellipse cx="${n2(x - R * 0.38)}" cy="${n2(y - R * 0.42)}" rx="${n2(R * 0.3)}" ry="${n2(R * 0.17)}" transform="rotate(-35 ${n2(x - R * 0.38)} ${n2(y - R * 0.42)})" fill="#FFFFFF" opacity=".75"/></g>`;
  };
  const gum = (x, y, s, c, hi) => `<path d="M${x - s} ${y}Q${x - s} ${y - s * 1.5} ${x} ${y - s * 1.5}Q${x + s} ${y - s * 1.5} ${x + s} ${y}Z" fill="${c}"/><ellipse cx="${n2(x - s * 0.35)}" cy="${n2(y - s * 1.05)}" rx="${n2(s * 0.28)}" ry="${n2(s * 0.18)}" fill="${hi}" opacity=".85"/>`;
  // พื้นเค้ก: ครีมย้อยลงบนชั้นสตรอว์เบอร์รี
  let cream = 'M-50 222';
  for (let x = -50, k = 0; x < 450; x += 22, k++) cream += `Q${x + 11} ${k % 2 ? 214 : 218} ${x + 22} 222`;
  cream += 'L462 236';
  for (let x = 462, k = 0; x > -50; x -= 22, k++) { const d = 236 + (k % 3 === 0 ? 12 : k % 3 === 1 ? 4 : 8); cream += `Q${x - 11} ${d} ${x - 22} 236`; }
  cream += 'Z';
  const FALL = rain(11, 16, { d: 10, dv: 6, spin: 220, s: 3.2 });
  const TW = [[60, 60, 5], [148, 40, 3.6], [262, 52, 4.2], [350, 118, 3.4], [40, 170, 3.2], [362, 196, 4]].map(([x, y, s], i) => ({ x, y, s, f: '#FFFFFF', g: '#FFD1EA', d: n2(2.4 + (i % 3) * 0.5), b: n2(-i * 0.8) }));

  return wrap('พื้นหลังทุ่งขนมหวาน',
    `${lg(u + 's', [[0, '#FFE3F2'], [0.55, '#FFD2EA'], [1, '#F8DFFF']])}
    ${rg(u + 'g', [[0, '#FFFFFF', 0.95], [1, '#FFFFFF', 0]])}
    ${lg(u + 'h1', [[0, '#F6CDF3'], [1, '#E8B4EA']])}
    ${lg(u + 'h2', [[0, '#FFD3E7'], [1, '#FFAFD3']])}
    ${lg(u + 'f', [[0, '#FF9CC8'], [1, '#EE79B2']])}`,
    `<rect x="-50" y="-10" width="500" height="320" fill="url(#${u}s)"/>
    <circle cx="200" cy="120" r="150" fill="url(#${u}g)" opacity=".55"/>
    ${cloud(92, 96, 1)}${cloud(318, 74, 1.15)}${cloud(206, 132, 0.6)}
    <path d="M-50 196Q40 168 92 184Q140 198 186 178Q236 158 284 180Q330 198 372 174Q392 166 410 172H450V240H-50Z" fill="url(#${u}h1)"/>
    <path d="M-50 186Q40 158 92 174" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".45"/>
    <path d="M226 168Q256 160 284 170" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".4"/>
    ${lolly(46, 132, 24, '#FFB8DA', '#FFFFFF', -6)}${lolly(356, 126, 26, '#BDEFFF', '#C7A6FF', 7)}
    <path d="M-50 214Q30 196 74 206Q122 218 166 204Q200 194 236 206Q280 220 324 204Q366 190 410 204H450V240H-50Z" fill="url(#${u}h2)"/>
    ${gum(96, 212, 8, '#7FE3C4', '#E6FFF6')}${gum(116, 214, 6, '#FFD86A', '#FFF7D6')}${gum(292, 212, 7.5, '#B99CFF', '#F1E9FF')}${gum(310, 215, 5.5, '#FF8FB8', '#FFE6F0')}
    <rect x="-50" y="222" width="500" height="90" fill="url(#${u}f)"/>
    <g fill="#FFFFFF" opacity=".22">${Array.from({ length: 9 }, (_, i) => `<circle cx="${20 + i * 46}" cy="${266 + (i % 2) * 18}" r="5"/>`).join('')}</g>
    <path d="${cream}" fill="#FFF9F3"/>
    <path d="M-50 224Q100 214 200 220" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>
    <path d="${icing}" fill="#F3A9CF" transform="translate(0 3)" opacity=".55"/>
    <path d="${icing}" fill="#FFFBF6"/>
    <g stroke-width="2.4" stroke-linecap="round">${sprTop}</g>
    ${twinkle(TW, anim)}
    ${fall(FALL, anim, (p) => p.k % 4 === 3
      ? `<path d="${heart(0, 0, p.s * 1.1)}" fill="#FF8DC4"/><ellipse cx="${n2(-p.s * 0.45)}" cy="${n2(-p.s * 0.35)}" rx="${n2(p.s * 0.28)}" ry="${n2(p.s * 0.18)}" fill="#FFFFFF" opacity=".8"/>`
      : `<path d="M${-p.s} 0L${p.s} 0" stroke="${SPR[p.k % 6]}" stroke-width="${n2(p.s * 0.9)}" stroke-linecap="round"/>`)}`);
}

// ══ องค์หญิงหิมะ: เมืองหิมะ ══
// ฟ้าฟ้า-ลาเวนเดอร์ แสงออโรร่าพลิ้ว ดาววิ้ง · ปราสาทน้ำแข็งไกล ๆ หน้าต่างเรืองทอง · เนินหิมะ ต้นสนหิมะสองข้าง
// ลานหิมะมีประกาย · เกล็ดหิมะร่วงช้า ๆ
export function snowBgSvg({ anim = true } = {}) {
  const u = 'bg' + (++seq).toString(36);
  // ปราสาท: หอ (x กลาง, กว้าง, ยอดผนัง, สูงหลังคา)
  const TOWERS = [[150, 22, 150, 30], [172, 26, 120, 36], [200, 34, 92, 46], [228, 26, 120, 36], [250, 22, 150, 30]];
  const castle = TOWERS.map(([x, w, top, rh]) => {
    const h = w / 2;
    return `<rect x="${x - h}" y="${top}" width="${w}" height="${210 - top}" fill="url(#${u}c)"/><rect x="${x + h * 0.35}" y="${top}" width="${n2(h * 0.65)}" height="${210 - top}" fill="#B9C8F2" opacity=".55"/>
      <path d="M${x - h - 3} ${top}L${x} ${top - rh}L${x + h + 3} ${top}Z" fill="url(#${u}r)"/><path d="M${x} ${top - rh}L${x + h + 3} ${top}L${x + 2} ${top}Z" fill="#7F97E0" opacity=".45"/>
      <path d="M${x - h - 3} ${top}Q${x - h * 0.4} ${top + 6} ${x} ${top + 2}Q${x + h * 0.5} ${top + 7} ${x + h + 3} ${top}Q${x} ${top - 5} ${x - h - 3} ${top}Z" fill="#FFFFFF"/>
      <path d="M${x - 3.6} ${top + 22}v-4a3.6 3.6 0 0 1 7.2 0v4Z" fill="#FFE9A6"/>`;
  }).join('');
  const pine = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-4" width="6" height="12" fill="#6C5A8E"/>
    <path d="M-26 0L0 -26L26 0Z M-21 -18L0 -42L21 -18Z M-15 -34L0 -56L15 -34Z" fill="#4E7FC8"/>
    <path d="M0 -26L26 0L4 0Z M0 -42L21 -18L4 -18Z M0 -56L15 -34L3 -34Z" fill="#3A63AA" opacity=".6"/>
    <path d="M-26 0Q-14 -6 -6 -3Q0 -8 8 -3Q16 -7 26 0Q12 -12 0 -26Q-12 -12 -26 0Z M-21 -18Q-10 -24 0 -21Q10 -25 21 -18Q10 -30 0 -42Q-10 -30 -21 -18Z M-15 -34Q-6 -40 2 -37Q9 -40 15 -34Q7 -45 0 -56Q-7 -45 -15 -34Z" fill="#FFFFFF"/></g>`;
  const r = rnd(23);
  const STARS = Array.from({ length: 9 }, (_, i) => ({ x: n2(20 + i * 44 + r() * 20), y: n2(14 + r() * 70), s: n2(2.4 + r() * 2.4), f: '#FFFFFF', g: '#E4F4FF', d: n2(2.2 + r() * 1.6), b: n2(-r() * 4) }));
  const GLIT = [[60, 250, 3], [118, 276, 2.6], [176, 290, 2.2], [262, 282, 2.8], [330, 258, 3.2], [372, 286, 2.4]].map(([x, y, s], i) => ({ x, y, s, f: '#FFFFFF', g: '#BFE3FF', d: n2(2 + (i % 3) * 0.6), b: n2(-i * 0.7) }));
  const SNOW = rain(31, 20, { d: 11, dv: 6, s: 2.4 });
  const aurora = (d, c, b) => (anim
    ? `<path d="${d}" fill="url(#${c})" opacity=".5"><animateTransform attributeName="transform" type="translate" values="0 0;14 4;0 0" dur="12s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/><animate attributeName="opacity" values=".35;.6;.35" dur="8s" begin="${b}s" repeatCount="indefinite"/></path>`
    : `<path d="${d}" fill="url(#${c})" opacity=".45"/>`);

  return wrap('พื้นหลังเมืองหิมะ',
    `${lg(u + 's', [[0, '#9EC2FF'], [0.5, '#C6C9FF'], [1, '#F4E6FF']])}
    ${lg(u + 'a', [[0, '#8FF5D6', 0], [0.3, '#8FF5D6', 0.9], [0.65, '#D7A8FF', 0.8], [1, '#FFB8E2', 0]], 1, 0)}
    ${lg(u + 'b', [[0, '#A8E8FF', 0], [0.4, '#A8E8FF', 0.8], [0.8, '#FFC4EC', 0.7], [1, '#FFC4EC', 0]], 1, 0)}
    ${lg(u + 'c', [[0, '#F4F7FF'], [1, '#D9E3FF']])}
    ${lg(u + 'r', [[0, '#B7C8FF'], [1, '#93A9EE']])}
    ${rg(u + 'w', [[0, '#FFF6D8', 0.9], [1, '#FFF6D8', 0]])}
    ${lg(u + 'f', [[0, '#FFFFFF'], [1, '#D6E4FF']])}
    ${lg(u + 'h', [[0, '#F2F6FF'], [1, '#D5E2FF']])}`,
    `<rect x="-50" y="-10" width="500" height="320" fill="url(#${u}s)"/>
    ${aurora('M-50 70Q60 30 140 56Q220 84 300 44Q380 16 450 40L450 66Q360 44 300 72Q220 112 140 84Q60 58 -50 98Z', u + 'a', 0)}
    ${aurora('M-50 112Q80 80 170 100Q260 120 340 86Q384 70 450 80L450 98Q384 90 340 108Q260 140 170 120Q80 102 -50 130Z', u + 'b', -4)}
    ${twinkle(STARS, anim)}
    <circle cx="200" cy="150" r="90" fill="url(#${u}w)" opacity=".6"/>
    ${castle}
    <rect x="139" y="176" width="122" height="34" fill="url(#${u}c)"/>
    <path d="M190 210v-18a10 10 0 0 1 20 0v18Z" fill="#9FB2EE"/>
    <path d="M-50 206Q50 178 110 196Q160 210 200 200Q250 186 300 198Q356 212 410 186H450V240H-50Z" fill="url(#${u}h)"/>
    <path d="M-50 200Q50 172 110 190" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    ${pine(34, 214, 1.15)}${pine(78, 210, 0.85)}${pine(330, 212, 0.9)}${pine(370, 216, 1.2)}
    <path d="M-50 220Q100 208 200 216Q300 224 410 210H450V310H-50Z" fill="url(#${u}f)"/>
    <ellipse cx="200" cy="262" rx="120" ry="24" fill="#FFFFFF" opacity=".55"/>
    <g fill="#C3D6FF" opacity=".55"><ellipse cx="70" cy="244" rx="26" ry="4"/><ellipse cx="330" cy="240" rx="30" ry="4.5"/><ellipse cx="300" cy="286" rx="22" ry="3.5"/></g>
    ${twinkle(GLIT, anim)}
    ${fall(SNOW, anim, (p) => `<circle r="${n2(p.s * 1.9)}" fill="#E8F4FF" opacity=".35"/><circle r="${p.s}" fill="#FFFFFF"/>`)}`);
}

// ══ ลูกคุณหนูจอมซน: ห้องโถงวัง ══
// ผนังกำมะหยี่น้ำเงินลายดอกทอง · หน้าต่างโค้งใหญ่เรืองแสงหลังน้อง กรอบทอง มงกุฎบนยอด · ม่านแดงผูกเชือกทองสองข้าง ระบายทองข้างบน
// พื้นหินอ่อน พรมแดงขลิบทองพาดเข้าหาน้อง · ผงทองร่วง ประกายแชนเดอเลียร์
export function nobleBgSvg({ anim = true } = {}) {
  const u = 'bg' + (++seq).toString(36);
  const fleur = '<path d="M10 3C12 7 12 10 10 13C8 10 8 7 10 3Z M10 13C7 10 4 10 3 13C5 13 7 14 10 15Z M10 13C13 10 16 10 17 13C15 13 13 14 10 15Z M8 15H12V16.6H8Z"/>';
  // ม่าน (ซ้าย — ขวาสะท้อน): ผ้าตกจากบน รวบที่ y 170 แล้วบานลงพื้น
  const CURT = 'M-50 -10H98Q92 60 70 128Q58 160 62 172Q66 200 84 240Q90 262 86 300H-50Z';
  const curtain = `<path d="${CURT}" fill="url(#${u}cv)"/>
    <g clip-path="url(#${u}cc)" opacity=".5"><path d="M-30 -10Q-28 100 -20 172Q-28 230 -24 300 M-6 -10Q-4 90 4 172Q-2 230 2 300 M18 -10Q20 90 30 172Q22 230 26 300 M46 -10Q50 80 52 170Q46 230 54 300 M74 -10Q70 70 62 150" fill="none" stroke="#6E0B26" stroke-width="7" stroke-linecap="round"/><path d="M32 -10Q34 90 40 172Q36 230 40 300 M60 -10Q62 70 58 160" fill="none" stroke="#FF6E8E" stroke-width="3" stroke-linecap="round" opacity=".7"/></g>
    <path d="M-50 164Q20 180 70 166Q78 164 76 172Q22 190 -50 176Z" fill="url(#${u}gd)"/>
    <path d="M-50 168Q20 183 70 170" fill="none" stroke="#FFF6D6" stroke-width="1.4" opacity=".7"/>
    <circle cx="72" cy="170" r="5.6" fill="url(#${u}gd)"/><path d="M72 175L70 186L74 186Z" fill="#D49A2A"/>
    <path d="M66.5 186h11l2.4 18h-15.8Z" fill="url(#${u}gd)"/><path d="M69 189v13 M72 189v14 M75 189v13" stroke="#B8801E" stroke-width="1" opacity=".7"/>`;
  // ระบายม่านข้างบน: โค้งเป็นช่วง ๆ ขลิบทอง
  let swag = 'M-50 -10H450V8';
  for (let x = 470; x > -50; x -= 60) swag += `Q${x - 30} 40 ${x - 60} 8`;
  swag += 'Z';
  let fringe = '';
  for (let x = 470; x > -50; x -= 60) fringe += `M${x} 8Q${x - 30} 40 ${x - 60} 8`;
  const DUST = rain(41, 12, { d: 12, dv: 6, spin: 120, s: 2.4 });
  const GL = [[200, 22, 5], [112, 60, 3.4], [288, 58, 3.4], [146, 112, 2.8], [254, 110, 2.8], [200, 196, 3]].map(([x, y, s], i) => ({ x, y, s, f: '#FFFFFF', g: '#FFE7A0', d: n2(2.4 + (i % 3) * 0.5), b: n2(-i * 0.75) }));

  return wrap('พื้นหลังห้องโถงวัง',
    `${lg(u + 'w', [[0, '#3D5AC8'], [1, '#1E2B76']])}
    <pattern id="${u}p" width="34" height="34" patternUnits="userSpaceOnUse"><g fill="#F7CF5E" opacity=".2" transform="translate(7 7)">${fleur}</g><g fill="#F7CF5E" opacity=".12" transform="translate(-10 -10)">${fleur}</g><g fill="#F7CF5E" opacity=".12" transform="translate(24 24)">${fleur}</g></pattern>
    ${rg(u + 'win', [[0, '#FFF8E0'], [0.55, '#FDEBC0'], [1, '#C9D4FF']], 0.5, 0.7, 0.75)}
    ${lg(u + 'gd', [[0, '#FFF2C4'], [0.4, '#F5C94F'], [0.75, '#D49A2A'], [1, '#F9DA7A']], 1, 1)}
    ${lg(u + 'cv', [[0, '#7E0C2B'], [0.35, '#C8264B'], [0.7, '#A5163A'], [1, '#6B0A24']], 1, 0)}
    ${lg(u + 'm', [[0, '#EDE6FA'], [1, '#C7BDE6']])}
    ${lg(u + 'cp', [[0, '#D8304F'], [1, '#981233']])}
    ${rg(u + 'lt', [[0, '#FFF3C8', 0.75], [1, '#FFF3C8', 0]])}
    <clipPath id="${u}cc"><path d="${CURT}"/></clipPath>`,
    `<rect x="-50" y="-10" width="500" height="320" fill="url(#${u}w)"/>
    <rect x="-50" y="-10" width="500" height="320" fill="url(#${u}p)"/>
    <rect x="-50" y="188" width="500" height="40" fill="#18225E" opacity=".55"/>
    <rect x="-50" y="186" width="500" height="4" fill="url(#${u}gd)" opacity=".85"/>
    <path d="M128 226V100A72 72 0 0 1 272 100V226Z" fill="url(#${u}gd)"/>
    <path d="M136 226V102A64 64 0 0 1 264 102V226Z" fill="url(#${u}win)"/>
    <g fill="#FFFFFF" opacity=".35"><rect x="198" y="40" width="4" height="186"/><rect x="136" y="132" width="128" height="4"/></g>
    <path d="M150 100A50 50 0 0 1 196 52" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    <g transform="translate(200 24)"><path d="M-16 8L-14 -6L-7 1L0 -10L7 1L14 -6L16 8Q0 12 -16 8Z" fill="url(#${u}gd)"/><circle cx="0" cy="-11" r="2.6" fill="#FFF6E2"/><circle cx="-14" cy="-7" r="2" fill="#FFF6E2"/><circle cx="14" cy="-7" r="2" fill="#FFF6E2"/><circle cx="0" cy="4" r="2.4" fill="#E03458"/></g>
    <circle cx="200" cy="150" r="110" fill="url(#${u}lt)" opacity=".55"/>
    <rect x="-50" y="226" width="500" height="84" fill="url(#${u}m)"/>
    <g fill="#A99BD6" opacity=".35"><path d="M-50 250H450V252H-50Z M-50 276H450V279H-50Z"/><path d="M80 226L40 310H44L84 226Z M320 226L360 310H356L316 226Z"/></g>
    <path d="M160 226H240L300 310H100Z" fill="url(#${u}gd)"/>
    <path d="M166 226H234L290 310H110Z" fill="url(#${u}cp)"/>
    <path d="M172 232H228" stroke="#F5C94F" stroke-width="1.6" opacity=".8"/>
    <rect x="-50" y="224" width="500" height="3" fill="#FFFFFF" opacity=".35"/>
    ${curtain}<g transform="matrix(-1 0 0 1 400 0)">${curtain}</g>
    <path d="${swag}" fill="url(#${u}cv)"/>
    <path d="${fringe}" fill="none" stroke="url(#${u}gd)" stroke-width="4" stroke-linecap="round"/>
    ${twinkle(GL, anim)}
    ${fall(DUST, anim, (p) => (p.k % 3 === 2
      ? `<circle r="${n2(p.s * 1.9)}" fill="#FFF1C9" opacity=".4"/><circle r="${n2(p.s * 0.75)}" fill="#FFFDF5"/>`
      : `<circle r="${n2(p.s * 1.8)}" fill="#FFE9A8" opacity=".35"/><path d="${star4(0, 0, p.s)}" fill="#FFE27A"/>`))}`);
}

// ══ พี่ชาวี: พรมแดง VIP ══
// ฉากหลังผ้าดำม่วงลายดาวทองเรียงแถว (แบบฉากถ่ายรูปงานพรมแดง) · ไฟสปอตไลต์สองดวงส่ายหาน้อง วงแสงบนพื้น
// พรมแดงขลิบทองพาดเข้ามา · เสากั้นทองเชือกกำมะหยี่แดงสองข้าง · แฟลชกล้องวาบ ๆ · กากเพชรทองร่วง
export function vipBgSvg({ anim = true } = {}) {
  const u = 'bg' + (++seq).toString(36);
  const beam = (x, rot, b) => {
    const shape = `<path d="M${x} -20L${x - 14} -20L150 260L250 260Z" fill="url(#${u}bm)"/>`;
    return anim ? `<g>${shape}<animateTransform attributeName="transform" type="rotate" values="${-rot} ${x} -20;${rot} ${x} -20;${-rot} ${x} -20" dur="7s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g>` : shape;
  };
  const post = (x) => `<rect x="${x - 3}" y="196" width="6" height="58" rx="3" fill="url(#${u}gd)"/><ellipse cx="${x}" cy="256" rx="12" ry="4" fill="url(#${u}gd)"/><circle cx="${x}" cy="193" r="6" fill="url(#${u}gd)"/><circle cx="${x - 2}" cy="191" r="1.8" fill="#FFFFFF" opacity=".8"/>`;
  const FLASH = [[52, 92], [96, 150], [334, 84], [360, 160], [22, 186], [300, 132]].map(([x, y], i) => {
    const s = `<circle r="16" fill="#FFFFFF" opacity=".25"/><circle r="7" fill="#FFFFFF" opacity=".6"/><path d="${star4(0, 0, 12)}" fill="#FFFFFF"/>`;
    if (!anim) return i < 2 ? `<g transform="translate(${x} ${y}) scale(.7)">${s}</g>` : '';
    return `<g transform="translate(${x} ${y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;0;1;.2;0" keyTimes="0;.8;.86;.94;1" dur="${n2(3.4 + i * 0.7)}s" begin="${n2(-i * 1.3)}s" repeatCount="indefinite"/>${s}</g></g>`;
  }).join('');
  const GLIT = rain(53, 14, { d: 10, dv: 6, spin: 240, s: 2.4 });
  const TW = [[120, 40, 3], [280, 34, 3.4], [200, 18, 2.6], [64, 228, 2.6], [336, 228, 2.8]].map(([x, y, s], i) => ({ x, y, s, f: '#FFF4C8', g: '#FFE08A', d: n2(2.2 + (i % 3) * 0.5), b: n2(-i * 0.9) }));

  return wrap('พื้นหลังพรมแดง VIP',
    `${lg(u + 'w', [[0, '#3B2C55'], [1, '#17121F']])}
    <pattern id="${u}p" width="44" height="40" patternUnits="userSpaceOnUse"><path d="${star4(11, 10, 5)}" fill="#F2C65A" opacity=".28"/><path d="${star4(33, 30, 5)}" fill="#F2C65A" opacity=".28"/><path d="M33 7l2.4 3-2.4 3-2.4-3Z M11 27l2.4 3-2.4 3-2.4-3Z" fill="#CFA9FF" opacity=".25"/></pattern>
    ${lg(u + 'bm', [[0, '#FFF6D6', 0.55], [1, '#FFF6D6', 0]])}
    ${rg(u + 'pool', [[0, '#FFF1C6', 0.7], [1, '#FFF1C6', 0]])}
    ${lg(u + 'gd', [[0, '#FFF2C4'], [0.4, '#F5C94F'], [0.75, '#D49A2A'], [1, '#F9DA7A']], 1, 1)}
    ${lg(u + 'cp', [[0, '#C11F43'], [1, '#E8304F']])}
    ${lg(u + 'fl', [[0, '#2A2138'], [1, '#14101B']])}`,
    `<rect x="-50" y="-10" width="500" height="320" fill="url(#${u}w)"/>
    <rect x="-50" y="-10" width="500" height="240" fill="url(#${u}p)"/>
    <rect x="-50" y="222" width="500" height="90" fill="url(#${u}fl)"/>
    <rect x="-50" y="220" width="500" height="3" fill="#F2C65A" opacity=".5"/>
    <path d="M176 222H224L320 310H80Z" fill="url(#${u}gd)"/>
    <path d="M181 222H219L306 310H94Z" fill="url(#${u}cp)"/>
    <path d="M190 226H210L240 310H160Z" fill="#FFFFFF" opacity=".08"/>
    <ellipse cx="200" cy="262" rx="110" ry="26" fill="url(#${u}pool)"/>
    <g opacity=".85">${beam(60, 6, 0)}${beam(354, 6, -3.5)}</g>
    ${post(52)}${post(348)}
    <path d="M52 200Q20 226 -50 214" fill="none" stroke="#B3123A" stroke-width="6" stroke-linecap="round"/><path d="M52 198Q22 222 -50 210" fill="none" stroke="#FF6E8E" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    <path d="M348 200Q380 226 450 214" fill="none" stroke="#B3123A" stroke-width="6" stroke-linecap="round"/><path d="M348 198Q378 222 450 210" fill="none" stroke="#FF6E8E" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    ${FLASH}
    ${twinkle(TW, anim)}
    ${fall(GLIT, anim, (p) => (p.k % 3 === 1
      ? `<circle r="${n2(p.s * 2)}" fill="#DDEBFF" opacity=".35"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#F4F9FF"/>`
      : `<circle r="${n2(p.s * 1.9)}" fill="#FFE9A8" opacity=".35"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#FFD95E"/>`))}`);
}

/** พื้นหลังตามตู้ (id ตู้ = id สกิน S) */
export const PROFILE_BGS = { sweet: sweetBgSvg, princess: snowBgSvg, noble: nobleBgSvg, chawee: vipBgSvg };
