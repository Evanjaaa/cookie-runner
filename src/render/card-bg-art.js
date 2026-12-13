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

// ══ ขนมหวาน — แบบใหม่: วังขนมหวานบนปุยเมฆ (ผู้ใช้ 10 ธ.ค. 2026: "อัพเดทกรอบโปรไฟล์ พื้นหลัง ของขนมหวาน คราวนี้เป็นเวอร์ชันใหม่") ══
// โลกเดียวกับฉากหลังประจำสกินชุดใหม่ (cat2.js SWEET2_BACKDROP — พระราชวังขนมหวานบนปุยเมฆ) จัดใหม่ให้พอดีการ์ดโปรไฟล์
// ฟ้าพาสเทลฟ้า→ลาเวนเดอร์→ชมพู · รุ้งพาสเทลโค้งหลังน้อง · ปราสาทเค้กไกล ๆ สองข้าง · ปุยเมฆสายไหมแนวขอบฟ้า
// หอมาการอง (ซ้าย) · คัพเค้กเชอร์รี่ถ้วยลายทางผูกโบว์หัวใจ (ขวา — แบบหมวก/หัวคทาของชุด) · พื้นข้าวหลามตัดชมพู-ฟ้ามันวาว
// ม่านผ้าโปร่งกากเพชรรุ้ง (ระบายโค้งข้างบน ม่านข้างผูกโบว์) + สายมุก + โบว์ชมพูปลายฟ้าหัวใจทอง (แบบโบว์ของชุด)
// ขยับ: ฟองสบู่หัวใจลอยขึ้น (แบบเอฟเฟกต์ชุด) · เม็ดสายรุ้งร่วง · ประกายวิ้ง · รุ้งเรืองแสงช้า ๆ
// แบบเดิม (ทุ่งขนมหวาน ครีมย้อย อมยิ้ม) = sweetOldBgSvg ข้างล่าง — เก็บไว้เทียบใน Item Lab ไม่ได้ใช้ในเกม
export function sweetBgSvg({ anim = true, frame = true } = {}) {   // frame:false = ไม่มีม่าน/ระบาย/สายมุก/โบว์ขอบ (หน้าโปรไฟล์ — ฉากต่อมีของตัวเอง ไม่ซ้อนกัน)
  const u = 'bg' + (++seq).toString(36);
  const r = rnd(17);
  const SPR = ['#FF5FAE', '#4FCBFF', '#FFD84A', '#4FE0B4', '#B07CFF', '#FF9A4A'];
  const HOLO = ['#FFB3DC', '#A9E6FF', '#FFF1A0', '#B5F4D8', '#D9C2FF', '#FFFFFF'];

  // ── ปุยเมฆสายไหม: ก้อนสีอ่อน (ชมพู/ฟ้า) ใต้ ก้อนขาวทับเยื้องขึ้น → ขอบล่างเป็นสี ไม่มีเส้นขอบ ──
  const puff = (x, y, s, tint, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><g fill="${tint}"><circle cx="-24" cy="7" r="13"/><circle cx="-5" cy="-1" r="18"/><circle cx="16" cy="4" r="14"/><circle cx="31" cy="10" r="9"/><rect x="-36" y="9" width="72" height="12" rx="6"/></g><g fill="#FFFFFF"><circle cx="-24" cy="4" r="12"/><circle cx="-5" cy="-4.5" r="16.6"/><circle cx="16" cy="1" r="12.6"/><circle cx="31" cy="7.4" r="7.6"/><rect x="-35" y="6" width="70" height="11" rx="5.5"/></g></g>`;

  // ── ปราสาทเค้กไกล ๆ: หอผนังครีม ครีมย้อยหัวหอ หลังคากรวยฟ้า/ชมพู ยอดหัวใจทอง หน้าต่างหัวใจเรืองแสง ──
  const drip = (x, w, top) => {
    const x0 = x - w / 2, n = Math.max(3, Math.round(w / 6.5)), sw = w / n;
    let d = `M${n2(x0 - 0.6)} ${n2(top - 1)}H${n2(x0 + w + 0.6)}V${n2(top + 3.4)}`;
    for (let i = n - 1; i >= 0; i--) { const a = x0 + (i + 1) * sw, b = x0 + i * sw; d += `Q${n2((a + b) / 2)} ${n2(top + (i % 2 ? 9 : 13))} ${n2(b)} ${n2(top + 3.4)}`; }
    return `<path d="${d}Z" fill="#FFFFFF"/>`;
  };
  const tower = (x, w, h, rh, roof) => `<rect x="${n2(x - w / 2)}" y="${-h}" width="${w}" height="${h}" fill="url(#${u}cw)"/><rect x="${n2(x + w * 0.16)}" y="${-h}" width="${n2(w * 0.34)}" height="${h}" fill="#E6B5D4" opacity=".35"/>
    ${drip(x, w, -h)}<path d="M${n2(x - w / 2 - 3)} ${-h}L${x} ${-h - rh}L${n2(x + w / 2 + 3)} ${-h}Z" fill="url(#${u}${roof})"/><path d="M${x} ${-h - rh}L${n2(x + w / 2 + 3)} ${-h}L${n2(x + 1.5)} ${-h}Z" fill="#FFFFFF" opacity=".28"/>
    <path d="${heart(x, -h - rh - 2.6, 2.4)}" fill="url(#${u}gd)"/><path d="${heart(x, n2(-h * 0.6), n2(w * 0.15))}" fill="#FFEBB0"/>`;
  const castle = (cx, base, s) => `<g transform="translate(${cx} ${base}) scale(${s})">${tower(-25, 18, 54, 26, 'rb')}${tower(25, 18, 54, 26, 'rb')}
    <rect x="-30" y="-38" width="60" height="38" fill="url(#${u}cw)"/>${drip(0, 60, -38)}<path d="M-8 0V-14A8 8 0 0 1 8 -14V0Z" fill="#F4B9D8"/>
    ${tower(0, 26, 80, 38, 'rp')}</g>`;

  // ── โบว์ชมพูปลายฟ้า หัวใจทอง (แบบโบว์ของชุด) — พิกัดท้องถิ่นกลางโบว์ (0,0) กว้าง ±21 ──
  const BWING = 'M0 -1C-4 -6 -11 -10 -16 -9C-21 -8 -22.4 -1 -21 3.4C-19.6 8 -13.4 9 -8.6 7C-4.8 5.4 -2 3.6 0 2Z';
  const BTAIL = 'M-1.2 2.2L-6.4 14.6L-3.4 13.6L-2 17.6L1.2 3.2Z';
  const bowHalf = `<path d="${BTAIL}" fill="url(#${u}bt)"/><path d="${BWING}" fill="url(#${u}bw)"/><path d="M-15.4 -5.6Q-11 -7.2 -6.6 -4.4" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
  const bow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${bowHalf}<g transform="scale(-1 1)">${bowHalf}</g><path d="${heart(0, 0.8, 4)}" fill="url(#${u}gd)"/><path d="${heart(0, 0.9, 2.7)}" fill="url(#${u}hp)"/><ellipse cx="-1.1" cy="-.4" rx=".9" ry=".55" fill="#FFFFFF" opacity=".9"/></g>`;

  // ── หอมาการองบนจานขาตั้งทอง (ซ้าย — แบบฉากประจำสกิน bdS2MacTower): มาการองเรียงเป็นกรวย ล่างกว้าง · โบว์หัวใจยอดหอ ──
  const MAC = [['#FFB7D7', '#EA7BAC'], ['#B3EACF', '#6DC89F'], ['#CFBBF7', '#9C7EE6'], ['#FFE099', '#EBB856'], ['#B8CFF9', '#81A3E6']];
  const macaron = (x, y, rr, i) => `<ellipse cx="${n2(x)}" cy="${n2(y + rr * 0.34)}" rx="${rr}" ry="${n2(rr * 0.42)}" fill="url(#${u}mb${i})"/><rect x="${n2(x - rr * 0.9)}" y="${n2(y - rr * 0.12)}" width="${n2(rr * 1.8)}" height="${n2(rr * 0.3)}" rx="${n2(rr * 0.15)}" fill="#FFF8F1"/>`
    + `<ellipse cx="${n2(x)}" cy="${n2(y - rr * 0.3)}" rx="${rr}" ry="${n2(rr * 0.42)}" fill="url(#${u}mt${i})"/><ellipse cx="${n2(x - rr * 0.35)}" cy="${n2(y - rr * 0.46)}" rx="${n2(rr * 0.4)}" ry="${n2(rr * 0.12)}" fill="#FFFFFF" opacity=".55"/>`;
  let macs = '';
  [4, 4, 3, 3, 2, 2, 1].forEach((n, row) => {
    const R = 9.2 * (1 - row * 0.04), w = (n - 1) * R * 1.5, y = -22 - row * 8.3;
    for (let i = 0; i < n; i++) macs += macaron(-w / 2 + (n > 1 ? (w * i) / (n - 1) : 0), y, n2(R), (row * 2 + i) % MAC.length);
  });
  const macTower = (x, base) => `<g transform="translate(${x} ${base})"><ellipse cx="0" cy="1.5" rx="30" ry="5" fill="#E7A3CC" opacity=".35"/>
    <path d="M-16 0Q0 -5 16 0L4.6 -11H-4.6Z" fill="url(#${u}st)"/><ellipse cx="0" cy="-13" rx="38" ry="5" fill="url(#${u}pt)"/>
    <path d="M-37.6 -13A38 5 0 0 0 37.6 -13" fill="none" stroke="#F0CD8C" stroke-width="1"/>${macs}${bow(0, -82, 0.46)}</g>`;

  // ── คัพเค้กเชอร์รี่ (ขวา — แบบหมวก/หัวคทาของชุด · ฉากประจำสกิน bdS2Cupcake): ถ้วยจีบลายทางชมพูขาว ครีมวนสามชั้นไล่ชมพู
  //    เม็ดน้ำตาลรุ้ง เชอร์รี่มันวาว · โบว์หัวใจหน้าถ้วย ──
  const cupcake = (x, base) => {
    const top = base - 33;
    let pleats = '';
    for (let i = -6; i <= 6; i++) pleats += `<path d="M${n2(x + i * 4.7 - 2.1)} ${top - 0.5}L${n2(x + i * 4.7 + 2.1)} ${top - 0.5}L${n2(x + i * 3.5 + 1.6)} ${base + 1.5}L${n2(x + i * 3.5 - 1.6)} ${base + 1.5}Z" fill="${i % 2 ? '#E90CB2' : '#FFFFFF'}" opacity="${i % 2 ? 0.5 : 0.33}"/>`;
    const tier = (cy, rx, ry) => `<ellipse cx="${x}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}fr)"/><ellipse cx="${n2(x - rx * 0.35)}" cy="${n2(cy - ry * 0.45)}" rx="${n2(rx * 0.4)}" ry="${n2(ry * 0.25)}" fill="#FFFFFF" opacity=".6"/>`;
    const cr = rnd(5);
    let spr = '';
    for (let i = 0; i < 16; i++) {
      const a = cr() * Math.PI * 2, rr = cr(), px = x + Math.cos(a) * rr * 25, py = top - 10 - rr * 13 + Math.sin(a) * 6, t = cr() * Math.PI;
      spr += `<path d="M${n2(px - Math.cos(t) * 1.6)} ${n2(py - Math.sin(t) * 1.6)}L${n2(px + Math.cos(t) * 1.6)} ${n2(py + Math.sin(t) * 1.6)}" stroke="${SPR[i % 6]}"/>`;
    }
    return `<ellipse cx="${x}" cy="${base + 2}" rx="32" ry="5" fill="#E7A3CC" opacity=".35"/>
      <clipPath id="${u}cp"><path d="M${x - 27} ${top}H${x + 27}L${x + 20} ${base}Q${x} ${base + 3.2} ${x - 20} ${base}Z"/></clipPath>
      <path d="M${x - 27} ${top}H${x + 27}L${x + 20} ${base}Q${x} ${base + 3.2} ${x - 20} ${base}Z" fill="url(#${u}cup)"/>
      <g clip-path="url(#${u}cp)">${pleats}</g>
      ${tier(top - 5, 31.5, 10)}${tier(top - 17.5, 24.5, 9.2)}${tier(top - 28, 16.6, 7.8)}
      <g stroke-width="1.9" stroke-linecap="round">${spr}</g>
      <path d="M${x} ${top - 41}Q${x + 3} ${top - 51} ${x + 8} ${top - 54}" fill="none" stroke="#B7D58A" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="${x}" cy="${top - 38}" r="7.2" fill="url(#${u}ch)"/><ellipse cx="${x - 2.7}" cy="${top - 40.8}" rx="2" ry="1.15" transform="rotate(-34 ${x - 2.7} ${top - 40.8})" fill="#FFFFFF" opacity=".8"/>
      ${bow(x, top + 10, 0.6)}`;
  };

  // ── พื้นข้าวหลามตัดชมพู-ฟ้า (มุมมองลึก: จุดลับตา y 172 · ขอบพื้นไกลหลังปุยเมฆ) ──
  const VY = 172, FA = 1000, TS = 0.8;
  const P = (X, Z) => `${n2(200 + (FA * X) / Z)} ${n2(VY + FA / Z)}`;
  let tileP = '', tileB = '';
  for (let n = 17; n <= 44; n++) {
    for (let m = -12; m <= 12; m++) {
      if ((m + n) % 2) continue;
      const X = (m * TS) / 2, Z = (n * TS) / 2, h = TS / 2;
      const d = `M${P(X - h, Z)}L${P(X, Z + h)}L${P(X + h, Z)}L${P(X, Z - h)}Z`;
      if (m & 1) tileB += d; else tileP += d;
    }
  }

  // ── ม่านผ้าโปร่ง: ระบายโค้งข้างบน 4 ลอน + สายมุกห้อย + โบว์ที่รอยต่อ · ม่านข้างผูกโบว์ (ขวาสะท้อน) ──
  const SWX = [-40, 80, 200, 320, 440];
  let swags = '', pearlStr = '';
  for (let i = 0; i < 4; i++) {
    const a = SWX[i], b = SWX[i + 1], m = (a + b) / 2;
    swags += `<path d="M${a} -8H${b}V14Q${m} 60 ${a} 14Z" fill="url(#${u}sw)"/>
      <path d="M${a + 10} 10Q${m} 44 ${b - 10} 10M${a + 24} 4Q${m} 28 ${b - 24} 4" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".42"/>
      <path d="M${a} 14Q${m} 60 ${b} 14" fill="none" stroke="url(#${u}gd)" stroke-width="1.8"/>`;
    for (let t = 0.05; t < 0.96; t += 0.05) {
      const px = (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * b, py = (1 - t) ** 2 * 20 + 2 * t * (1 - t) * 80 + t * t * 20;
      pearlStr += `<circle cx="${n2(px)}" cy="${n2(py)}" r="2.3"/>`;
    }
  }
  let sGlit = '';
  // กากเพชรรุ้งในระบาย — เฉพาะในผ้า (เหนือขอบโค้งของลอนที่ใกล้สุด)
  for (let i = 0; i < 70; i++) {
    const x = -40 + r() * 480, y = r() * 34, m = 20 + Math.round((x - 20) / 120) * 120, sag = 14 + 23 * (1 - ((x - m) / 60) ** 2);
    if (y > sag - 2) continue;
    sGlit += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(0.6 + r() * 0.7)}" fill="${HOLO[i % 6]}"/>`;
  }
  const CURT = 'M-46 -8H30C24 46 6 108 -4 150C6 196 16 250 18 306H-46Z';
  let cGlit = '';
  for (let i = 0; i < 46; i++) cGlit += `<circle cx="${n2(-44 + r() * 70)}" cy="${n2(r() * 300)}" r="${n2(0.6 + r() * 0.8)}" fill="${HOLO[i % 6]}"/>`;
  const curtain = `<path d="${CURT}" fill="url(#${u}ct)"/>
    <g clip-path="url(#${u}cc)"><path d="M-34 -8C-34 60 -26 112 -22 150C-28 200 -26 250 -30 306M-14 -8C-12 60 -8 112 -10 150C-6 200 -4 250 -6 306M8 -8C6 54 -2 110 -6 150C0 200 8 250 8 306" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round" opacity=".3"/>${cGlit}</g>
    <path d="M30 -8C24 46 6 108 -4 150C6 196 16 250 18 306" fill="none" stroke="url(#${u}gd)" stroke-width="1.6" opacity=".9"/>
    <g fill="url(#${u}pl)">${Array.from({ length: 9 }, (_, i) => { const t = i / 8; return `<circle cx="${n2(-40 + t * 37)}" cy="${n2(150 + Math.sin(t * Math.PI) * 7)}" r="2.2"/>`; }).join('')}</g>
    ${bow(-4, 150, 1.05)}`;

  // ── ของที่ขยับ ──
  const BUBC = ['#FFB8DD', '#C9B6FF', '#A9DCFF'];
  const BUB = Array.from({ length: 9 }, (_, i) => ({
    x: n2(-20 + (440 * (i + r() * 0.7)) / 9), y: n2(306 + r() * 20), dx: n2((r() - 0.5) * 40), dy: n2(-330 - r() * 30),
    d: n2(13 + r() * 6), b: n2(-r() * 16), sw: n2(6 + r() * 8), s: n2(5.5 + r() * 4.5), k: i,
  }));
  const FALL = rain(29, 10, { d: 10, dv: 6, spin: 220, s: 3 });
  const TW = [[44, 98, 4.4], [126, 58, 3.4], [272, 66, 3.8], [354, 150, 3.2], [88, 176, 3], [316, 196, 3.4], [150, 120, 2.6], [246, 128, 2.8]]
    .map(([x, y, s], i) => ({ x, y, s, f: '#FFFFFF', g: i % 2 ? '#FFD6EE' : '#D6E6FF', d: n2(2.3 + (i % 3) * 0.5), b: n2(-i * 0.7) }));
  const RB = ['#FFB5D8', '#FFD2AE', '#FFF0A2', '#BCF2D8', '#B8DCFF', '#D6C4FF'];
  const rbArc = (rad) => `M${n2(200 - rad)} 232A${rad} ${rad} 0 0 1 ${n2(200 + rad)} 232`;
  let glit = '';
  for (let i = 0; i < 44; i++) { const x = -36 + r() * 472, y = 46 + r() * 150; if (Math.abs(x - 200) < 70 && y > 70) continue; glit += `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(0.7 + r() * 0.9)}" fill="${HOLO[i % 6]}" opacity=".85"/>`; }

  return wrap('พื้นหลังวังขนมหวานบนปุยเมฆ',
    `${lg(u + 's', [[0, '#B9C7F7'], [0.36, '#CFBFF4'], [0.72, '#F1C5E4'], [1, '#FCDDEB']])}
    ${rg(u + 'g', [[0, '#FFFFFF', 0.95], [1, '#FFFFFF', 0]])}
    ${lg(u + 'cw', [[0, '#FFF6FA'], [1, '#F5D5E8']])}
    ${lg(u + 'rb', [[0, '#D4E6FF'], [1, '#9EC4F2']])}
    ${lg(u + 'rp', [[0, '#FFCDE6'], [1, '#F49BC8']])}
    ${lg(u + 'gd', [[0, '#FFF2C4'], [0.4, '#F5C94F'], [0.75, '#D49A2A'], [1, '#F9DA7A']], 1, 1)}
    ${rg(u + 'hp', [[0, '#FFF0F8'], [0.45, '#FF8CCB'], [1, '#E3278C']], 0.38, 0.3, 0.8)}
    ${rg(u + 'ch', [[0, '#FF91B0'], [1, '#DE4274']], 0.36, 0.3, 0.75)}
    ${lg(u + 'fr', [[0, '#FFF1F8'], [0.65, '#FFCEE6'], [1, '#EDA5CA']])}
    ${lg(u + 'cup', [[0, '#FFC9E1'], [0.45, '#FFE2EF'], [1, '#E599C1']], 1, 0)}
    ${lg(u + 'st', [[0, '#F7E2B6'], [0.5, '#FFF6DE'], [1, '#E7C88C']], 1, 0)}
    ${lg(u + 'pt', [[0, '#FFFFFF'], [1, '#EED9E8']])}
    ${MAC.map(([a, b], i) => lg(`${u}mt${i}`, [[0, a], [1, b]]) + lg(`${u}mb${i}`, [[0, b], [1, a]])).join('')}
    <linearGradient id="${u}bw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-21" y2="0"><stop offset="0" stop-color="#FF4FA8"/><stop offset=".4" stop-color="#FF86C7"/><stop offset=".72" stop-color="#DDB9F2"/><stop offset="1" stop-color="#8CD3FF"/></linearGradient>
    <linearGradient id="${u}bt" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="18"><stop offset="0" stop-color="#FF5FB0"/><stop offset="1" stop-color="#9AD8FF"/></linearGradient>
    ${lg(u + 'sw', [[0, '#FFFFFF', 0.85], [0.6, '#DDEBFF', 0.75], [1, '#C8DCFF', 0.7]])}
    ${lg(u + 'ct', [[0, '#D8CAFF', 0.75], [0.7, '#D2E6FF', 0.6], [1, '#E8F2FF', 0.45]], 1, 0)}
    ${rg(u + 'pl', [[0, '#FFFFFF'], [0.6, '#FFF6EA'], [1, '#E6D4B4']], 0.38, 0.34, 0.75)}
    ${lg(u + 'fh', [[0, '#FBE0EE'], [0.45, '#FBE0EE', 0.55], [1, '#FBE0EE', 0]])}
    ${rg(u + 'gl', [[0, '#FFFFFF', 0.8], [1, '#FFFFFF', 0]])}
    ${BUBC.map((c, i) => rg(`${u}b${i}`, [[0, '#FFFFFF', 0.1], [0.62, c, 0.28], [1, c, 0.85]], 0.42, 0.38, 0.62)).join('')}
    <clipPath id="${u}cc"><path d="${CURT}"/></clipPath>`,
    `<rect x="-50" y="-10" width="500" height="320" fill="url(#${u}s)"/>
    <circle cx="200" cy="150" r="170" fill="url(#${u}g)" opacity=".55"/>
    ${glit}
    <g opacity=".72">${anim ? '<animate attributeName="opacity" values=".6;.85;.6" dur="7s" repeatCount="indefinite"/>' : ''}
      <path d="${rbArc(136)}" fill="none" stroke="#FFFFFF" stroke-width="46" opacity=".3"/>
      ${RB.map((c, i) => `<path d="${rbArc(152 - i * 6.2)}" fill="none" stroke="${c}" stroke-width="6.6"/>`).join('')}</g>
    ${puff(30, 64, 0.82, '#F8CFE6', 0.9)}${puff(380, 112, 0.66, '#CADCFB', 0.85)}${puff(128, 30, 0.45, '#E3D3FB', 0.7)}
    ${castle(28, 212, 0.95)}${castle(374, 212, 0.82)}
    <rect x="-50" y="150" width="500" height="66" fill="url(#${u}fh)" opacity=".55" transform="rotate(180 200 183)"/>
    <rect x="-50" y="210" width="500" height="100" fill="#FFE1EF"/>
    <path d="${tileP}" fill="#FFCCE4"/><path d="${tileB}" fill="#CFE5FF"/>
    <rect x="-50" y="208" width="500" height="44" fill="url(#${u}fh)"/>
    <ellipse cx="200" cy="270" rx="190" ry="34" fill="url(#${u}gl)" opacity=".75"/>
    ${[[-30, 214, 0.62, '#F8CFE6'], [22, 210, 0.5, '#CADCFB'], [70, 216, 0.56, '#F8CFE6'], [120, 211, 0.44, '#CADCFB'], [170, 215, 0.4, '#F8CFE6'], [230, 214, 0.42, '#CADCFB'], [282, 211, 0.46, '#F8CFE6'], [330, 216, 0.56, '#CADCFB'], [384, 210, 0.5, '#F8CFE6'], [432, 214, 0.62, '#CADCFB']]
      .map(([x, y, s, c]) => puff(x, y, s, c, Math.abs(x - 200) < 90 ? 0.6 : 0.95)).join('')}
    ${macTower(34, 248)}
    ${cupcake(366, 244)}
    <g fill="#FFFFFF" opacity=".55">${[[96, 252, 2], [300, 258, 2.4], [140, 284, 1.8], [262, 288, 2]].map(([x, y, s]) => `<circle cx="${x}" cy="${y}" r="${s}"/>`).join('')}</g>
    ${twinkle(TW, anim)}
    ${fall(BUB, anim, (p) => `<path d="${heart(0, 0, p.s)}" fill="url(#${u}b${p.k % 3})"/><ellipse cx="${n2(-p.s * 0.48)}" cy="${n2(-p.s * 0.42)}" rx="${n2(p.s * 0.3)}" ry="${n2(p.s * 0.17)}" transform="rotate(-35 ${n2(-p.s * 0.48)} ${n2(-p.s * 0.42)})" fill="#FFFFFF" opacity=".9"/>`)}
    ${fall(FALL, anim, (p) => `<path d="M${-p.s} 0L${p.s} 0" stroke="${SPR[p.k % 6]}" stroke-width="${n2(p.s * 0.85)}" stroke-linecap="round"/>`)}
    ${frame ? `${curtain}<g transform="matrix(-1 0 0 1 400 0)">${curtain}</g>
    ${swags}<g>${sGlit}</g>
    <g fill="url(#${u}pl)">${pearlStr}</g>
    ${bow(80, 15, 1.1)}${bow(200, 15, 1.1)}${bow(320, 15, 1.1)}` : ""}`);
}

// ══ ขนมหวาน (แบบเดิม — ก่อนชุดใหม่ 10 ธ.ค. 2026 · ไม่ได้ใช้ในเกมแล้ว เก็บไว้เทียบใน Item Lab): ทุ่งขนมหวาน ══
// ฟ้าชมพูพาสเทล เมฆครีม · ครีมไอซิ่งย้อยจากขอบบน (โรยเม็ดสายรุ้ง) · เนินวิปครีมสองชั้น · อมยิ้มเกลียวสองข้าง ลูกกวาดเยลลี่
// พื้นเค้กสตรอว์เบอร์รีมีครีมย้อย · เม็ดสายรุ้ง + หัวใจร่วงช้า ๆ ประกายวิ้ง
export function sweetOldBgSvg({ anim = true } = {}) {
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
export function nobleBgSvg({ anim = true, frame = true } = {}) {   // frame:false = ไม่มีม่าน/ระบายบน (หน้าโปรไฟล์)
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
    ${frame ? `${curtain}<g transform="matrix(-1 0 0 1 400 0)">${curtain}</g>
    <path d="${swag}" fill="url(#${u}cv)"/>
    <path d="${fringe}" fill="none" stroke="url(#${u}gd)" stroke-width="4" stroke-linecap="round"/>` : ""}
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

// ══ ฉากต่อเต็มหน้าโปรไฟล์ (ผู้ใช้ 12 ธ.ค. 2026) ══
// หน้าโปรไฟล์แบบจดหมาย: ภาพการ์ดพื้นหลัง (ข้างบน) วางตรงตัวน้องขนาดพอดีน้อง (ไม่ขยายเต็มจอ) ขอบจางเข้าฉากต่อนี้
// ฉากต่อ = ท้องฟ้า/ผนังโลกเดียวกัน + ของประดับรอบ ๆ (ซ้ายสุด · แถบบนเหนือจดหมาย · แถบขวาหลังแท็บ) — ไม่มีของตั้งพื้น (พื้นต่อ = CSS ใน profile-letter.css)
// viewBox 1600×900 · ชิดบน (xMidYMin slice — ระบาย/ม่านขอบบนไม่โดนตัด · ล่างโดนพื้นต่อทับอยู่แล้ว) · หน่วยของประดับ ≈ 2.4 เท่าหน่วยการ์ด (ขนาดบนจอใกล้กับของในการ์ด)
const wrapX = (label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;

/** ของร่วง/ลอยทั้งหน้า: n ชิ้น กระจายทั้งความกว้าง · up = ลอยขึ้น (ฟองสบู่) */
function rainX(seed, n, opt = {}) {
  const r = rnd(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = n2((1640 * (i + r() * 0.8)) / n - 20);
    return opt.up
      ? { x, y: n2(930 + r() * 40), dx: n2((r() - 0.5) * 90), dy: n2(-1000 - r() * 60), d: n2((opt.d || 18) + r() * (opt.dv || 8)), b: n2(-r() * 26), sw: n2(10 + r() * 16), s: n2((opt.s || 6) * (0.7 + r() * 0.6)), k: i, spin: 0 }
      : { x, y: n2(-30 - r() * 60), dx: n2((r() - 0.5) * 80), dy: n2(980 + r() * 60), d: n2((opt.d || 16) + r() * (opt.dv || 8)), b: n2(-r() * 24), sw: n2(8 + r() * 16),
        spin: opt.spin ? n2((r() < 0.5 ? -1 : 1) * (opt.spin * (0.6 + r() * 0.8))) : 0, s: n2((opt.s || 4) * (0.7 + r() * 0.6)), k: i };
  });
}
const twX = (seed, n, opt) => {
  const r = rnd(seed);
  return Array.from({ length: n }, (_, i) => ({ x: n2(30 + r() * 1540), y: n2(40 + r() * (opt.h || 560)), s: n2((opt.s || 8) * (0.7 + r() * 0.6)), f: opt.f || '#FFFFFF', g: opt.g?.[i % opt.g.length], d: n2(2.2 + r() * 1.8), b: n2(-r() * 4) }));
};

function sweetExt(anim) {
  const u = 'bx' + (++seq).toString(36);
  const r = rnd(71);
  const HOLO = ['#FFB3DC', '#A9E6FF', '#FFF1A0', '#B5F4D8', '#D9C2FF', '#FFFFFF'];
  const SPR = ['#FF5FAE', '#4FCBFF', '#FFD84A', '#4FE0B4', '#B07CFF', '#FF9A4A'];
  const puff = (x, y, s, tint, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><g fill="${tint}"><circle cx="-24" cy="7" r="13"/><circle cx="-5" cy="-1" r="18"/><circle cx="16" cy="4" r="14"/><circle cx="31" cy="10" r="9"/><rect x="-36" y="9" width="72" height="12" rx="6"/></g><g fill="#FFFFFF"><circle cx="-24" cy="4" r="12"/><circle cx="-5" cy="-4.5" r="16.6"/><circle cx="16" cy="1" r="12.6"/><circle cx="31" cy="7.4" r="7.6"/><rect x="-35" y="6" width="70" height="11" rx="5.5"/></g></g>`;
  // โบว์ชมพูปลายฟ้า หัวใจทอง (แบบโบว์ของชุด · ย่อจากการ์ด)
  const W = 'M0 -1C-4 -6 -11 -10 -16 -9C-21 -8 -22.4 -1 -21 3.4C-19.6 8 -13.4 9 -8.6 7C-4.8 5.4 -2 3.6 0 2Z';
  const T = 'M-1.2 2.2L-6.4 14.6L-3.4 13.6L-2 17.6L1.2 3.2Z';
  const half = `<path d="${T}" fill="url(#${u}bt)"/><path d="${W}" fill="url(#${u}bw)"/><path d="M-15.4 -5.6Q-11 -7.2 -6.6 -4.4" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>`;
  const bow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${half}<g transform="scale(-1 1)">${half}</g><path d="${heart(0, 0.8, 4)}" fill="url(#${u}gd)"/><path d="${heart(0, 0.9, 2.7)}" fill="#FF6FB8"/></g>`;
  // ระบายผ้าโปร่งโค้งข้างบนทั้งแถบ + สายมุก + โบว์ที่รอยต่อ (แบบระบายในการ์ด ขยายเต็มหน้า)
  const SEG = 240;
  let swags = '', pearls = '', bows = '';
  for (let a = -120; a < 1600; a += SEG) {
    const b = a + SEG, m = a + SEG / 2;
    swags += `<path d="M${a} -10H${b}V30Q${m} 130 ${a} 30Z" fill="url(#${u}sw)"/><path d="M${a + 26} 26Q${m} 100 ${b - 26} 26" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".4"/><path d="M${a} 30Q${m} 130 ${b} 30" fill="none" stroke="url(#${u}gd)" stroke-width="3.6"/>`;
    for (let t = 0.04; t < 0.97; t += 0.04) {
      const px = (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * b, py = (1 - t) ** 2 * 42 + 2 * t * (1 - t) * 166 + t * t * 42;
      pearls += `<circle cx="${n2(px)}" cy="${n2(py)}" r="5"/>`;
    }
    bows += bow(b, 32, 2.3);
  }
  let glit = '';
  for (let i = 0; i < 150; i++) glit += `<circle cx="${n2(r() * 1600)}" cy="${n2(120 + r() * 640)}" r="${n2(1.4 + r() * 2)}" fill="${HOLO[i % 6]}" opacity=".85"/>`;
  const BUBC = ['#FFB8DD', '#C9B6FF', '#A9DCFF'];
  const BUB = rainX(83, 16, { up: true, d: 20, dv: 10, s: 13 });
  const FALL = rainX(89, 18, { d: 16, dv: 8, spin: 220, s: 7 });
  const TW = twX(97, 20, { s: 10, g: ['#FFD6EE', '#D6E6FF'] });
  return wrapX('ฉากวังขนมหวาน',
    `${lg(u + 's', [[0, '#B9C7F7'], [0.4, '#CFBFF4'], [0.75, '#F1C5E4'], [1, '#FCDDEB']])}
    ${rg(u + 'g', [[0, '#FFFFFF', 0.7], [1, '#FFFFFF', 0]])}
    ${rg(u + 'p', [[0, '#FFC2E3', 0.75], [1, '#FFC2E3', 0]])}
    ${rg(u + 'b', [[0, '#BFD8FF', 0.75], [1, '#BFD8FF', 0]])}
    ${lg(u + 'gd', [[0, '#FFF2C4'], [0.4, '#F5C94F'], [0.75, '#D49A2A'], [1, '#F9DA7A']], 1, 1)}
    ${lg(u + 'sw', [[0, '#FFFFFF', 0.85], [0.6, '#DDEBFF', 0.75], [1, '#C8DCFF', 0.7]])}
    ${rg(u + 'pl', [[0, '#FFFFFF'], [0.6, '#FFF6EA'], [1, '#E6D4B4']], 0.38, 0.34, 0.75)}
    <linearGradient id="${u}bw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="-21" y2="0"><stop offset="0" stop-color="#FF4FA8"/><stop offset=".4" stop-color="#FF86C7"/><stop offset=".72" stop-color="#DDB9F2"/><stop offset="1" stop-color="#8CD3FF"/></linearGradient>
    <linearGradient id="${u}bt" gradientUnits="userSpaceOnUse" x1="0" y1="2" x2="0" y2="18"><stop offset="0" stop-color="#FF5FB0"/><stop offset="1" stop-color="#9AD8FF"/></linearGradient>
    ${BUBC.map((c, i) => rg(`${u}b${i}`, [[0, '#FFFFFF', 0.1], [0.62, c, 0.28], [1, c, 0.85]], 0.42, 0.38, 0.62)).join('')}`,
    `<rect width="1600" height="900" fill="url(#${u}s)"/>
    <ellipse cx="160" cy="300" rx="420" ry="300" fill="url(#${u}p)"/><ellipse cx="1500" cy="620" rx="420" ry="320" fill="url(#${u}b)"/><ellipse cx="1420" cy="140" rx="360" ry="240" fill="url(#${u}p)"/>
    <ellipse cx="800" cy="420" rx="620" ry="420" fill="url(#${u}g)" opacity=".5"/>
    ${glit}
    ${puff(150, 260, 2.4, '#F8CFE6', 0.92)}${puff(420, 170, 1.4, '#E3D3FB', 0.75)}${puff(1480, 300, 2.2, '#CADCFB', 0.9)}${puff(1230, 210, 1.3, '#F8CFE6', 0.75)}
    ${puff(60, 560, 2, '#CADCFB', 0.9)}${puff(1560, 560, 2.3, '#F8CFE6', 0.9)}${puff(980, 250, 1, '#E3D3FB', 0.6)}
    ${twinkle(TW, anim)}
    ${fall(BUB, anim, (p) => `<path d="${heart(0, 0, p.s)}" fill="url(#${u}b${p.k % 3})"/><ellipse cx="${n2(-p.s * 0.48)}" cy="${n2(-p.s * 0.42)}" rx="${n2(p.s * 0.3)}" ry="${n2(p.s * 0.17)}" transform="rotate(-35 ${n2(-p.s * 0.48)} ${n2(-p.s * 0.42)})" fill="#FFFFFF" opacity=".9"/>`)}
    ${fall(FALL, anim, (p) => `<path d="M${-p.s} 0L${p.s} 0" stroke="${SPR[p.k % 6]}" stroke-width="${n2(p.s * 0.85)}" stroke-linecap="round"/>`)}
    ${swags}<g fill="url(#${u}pl)">${pearls}</g>${bows}`);
}

function snowExt(anim) {
  const u = 'bx' + (++seq).toString(36);
  const aurora = (d, c, b) => (anim
    ? `<path d="${d}" fill="url(#${c})" opacity=".5"><animateTransform attributeName="transform" type="translate" values="0 0;40 10;0 0" dur="14s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/><animate attributeName="opacity" values=".35;.6;.35" dur="9s" begin="${b}s" repeatCount="indefinite"/></path>`
    : `<path d="${d}" fill="url(#${c})" opacity=".45"/>`);
  const flake = (s) => `<g stroke="#FFFFFF" stroke-width="${n2(s * 0.22)}" stroke-linecap="round" opacity=".9"><path d="M0 ${-s}V${s}M${n2(-s * 0.87)} ${n2(-s / 2)}L${n2(s * 0.87)} ${n2(s / 2)}M${n2(-s * 0.87)} ${n2(s / 2)}L${n2(s * 0.87)} ${n2(-s / 2)}"/></g>`;
  const SNOW = rainX(131, 34, { d: 18, dv: 10, s: 5.5 });
  const FLK = rainX(137, 9, { d: 22, dv: 8, spin: 160, s: 11 });
  const TW = twX(139, 18, { s: 9, h: 420, g: ['#E4F4FF'] });
  return wrapX('ฉากเมืองหิมะ',
    `${lg(u + 's', [[0, '#9EC2FF'], [0.55, '#C6C9FF'], [1, '#F4E6FF']])}
    ${lg(u + 'a', [[0, '#8FF5D6', 0], [0.3, '#8FF5D6', 0.9], [0.65, '#D7A8FF', 0.8], [1, '#FFB8E2', 0]], 1, 0)}
    ${lg(u + 'b', [[0, '#A8E8FF', 0], [0.4, '#A8E8FF', 0.8], [0.8, '#FFC4EC', 0.7], [1, '#FFC4EC', 0]], 1, 0)}
    ${rg(u + 'w', [[0, '#FFF6D8', 0.6], [1, '#FFF6D8', 0]])}`,
    `<rect width="1600" height="900" fill="url(#${u}s)"/>
    ${aurora('M-100 200Q300 80 600 170Q900 260 1200 140Q1450 60 1700 130L1700 210Q1450 140 1200 230Q900 350 600 260Q300 180 -100 300Z', u + 'a', 0)}
    ${aurora('M-100 360Q350 260 700 320Q1000 380 1300 280Q1480 230 1700 260L1700 320Q1480 290 1300 350Q1000 460 700 400Q350 340 -100 430Z', u + 'b', -5)}
    <ellipse cx="800" cy="480" rx="520" ry="360" fill="url(#${u}w)"/>
    ${twinkle(TW, anim)}
    ${fall(SNOW, anim, (p) => `<circle r="${n2(p.s * 1.9)}" fill="#E8F4FF" opacity=".35"/><circle r="${p.s}" fill="#FFFFFF"/>`)}
    ${fall(FLK, anim, (p) => flake(p.s))}`);
}

function nobleExt(anim) {
  const u = 'bx' + (++seq).toString(36);
  const fleur = '<path d="M10 3C12 7 12 10 10 13C8 10 8 7 10 3Z M10 13C7 10 4 10 3 13C5 13 7 14 10 15Z M10 13C13 10 16 10 17 13C15 13 13 14 10 15Z M8 15H12V16.6H8Z"/>';
  // ระบายม่านแดงขลิบทองทั้งแถบบน + ม่านสูงสองข้างสุดจอ
  let swag = 'M-20 -10H1620V30', fringe = '';
  for (let x = 1620; x > -40; x -= 160) { swag += `Q${x - 80} 116 ${x - 160} 30`; fringe += `M${x} 30Q${x - 80} 116 ${x - 160} 30`; }
  swag += 'Z';
  const CURT = 'M-20 -10H150Q138 160 104 300Q88 380 96 420Q104 500 130 600Q140 700 128 910H-20Z';
  const curtain = `<path d="${CURT}" fill="url(#${u}cv)"/><g clip-path="url(#${u}cc)" opacity=".5"><path d="M10 -10Q14 220 30 420Q16 600 24 910 M56 -10Q60 220 76 420Q62 600 72 910 M100 -10Q104 200 96 400" fill="none" stroke="#6E0B26" stroke-width="14" stroke-linecap="round"/><path d="M80 -10Q84 220 90 420Q84 600 90 910" fill="none" stroke="#FF6E8E" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>
    <path d="M-20 404Q60 432 110 410Q124 406 120 424Q60 450 -20 432Z" fill="url(#${u}gd)"/><circle cx="114" cy="418" r="12" fill="url(#${u}gd)"/><path d="M104 430h22l5 40h-32Z" fill="url(#${u}gd)"/>`;
  const DUST = rainX(151, 22, { d: 18, dv: 8, spin: 120, s: 5.5 });
  const TW = twX(157, 14, { s: 9, h: 480, g: ['#FFE7A0'] });
  return wrapX('ฉากห้องโถงวัง',
    `${lg(u + 'w', [[0, '#3D5AC8'], [1, '#1E2B76']])}
    <pattern id="${u}p" width="82" height="82" patternUnits="userSpaceOnUse"><g fill="#F7CF5E" opacity=".2" transform="translate(17 17) scale(2.4)">${fleur}</g><g fill="#F7CF5E" opacity=".12" transform="translate(-24 -24) scale(2.4)">${fleur}</g><g fill="#F7CF5E" opacity=".12" transform="translate(58 58) scale(2.4)">${fleur}</g></pattern>
    ${lg(u + 'gd', [[0, '#FFF2C4'], [0.4, '#F5C94F'], [0.75, '#D49A2A'], [1, '#F9DA7A']], 1, 1)}
    ${lg(u + 'cv', [[0, '#7E0C2B'], [0.35, '#C8264B'], [0.7, '#A5163A'], [1, '#6B0A24']], 1, 0)}
    ${rg(u + 'lt', [[0, '#FFF3C8', 0.45], [1, '#FFF3C8', 0]])}
    <clipPath id="${u}cc"><path d="${CURT}"/></clipPath>`,
    `<rect width="1600" height="900" fill="url(#${u}w)"/><rect width="1600" height="900" fill="url(#${u}p)"/>
    <ellipse cx="800" cy="460" rx="560" ry="380" fill="url(#${u}lt)"/>
    ${twinkle(TW, anim)}
    ${fall(DUST, anim, (p) => (p.k % 3 === 2
      ? `<circle r="${n2(p.s * 1.9)}" fill="#FFF1C9" opacity=".4"/><circle r="${n2(p.s * 0.75)}" fill="#FFFDF5"/>`
      : `<circle r="${n2(p.s * 1.8)}" fill="#FFE9A8" opacity=".35"/><path d="${star4(0, 0, p.s)}" fill="#FFE27A"/>`))}
    ${curtain}<g transform="matrix(-1 0 0 1 1600 0)">${curtain}</g>
    <path d="${swag}" fill="url(#${u}cv)"/><path d="${fringe}" fill="none" stroke="url(#${u}gd)" stroke-width="9" stroke-linecap="round"/>`);
}

function vipExt(anim) {
  const u = 'bx' + (++seq).toString(36);
  const beam = (x, rot, b) => {
    const shape = `<path d="M${x} -40L${x - 30} -40L${x < 800 ? 520 : 840} 900L${x < 800 ? 760 : 1080} 900Z" fill="url(#${u}bm)"/>`;
    return anim ? `<g>${shape}<animateTransform attributeName="transform" type="rotate" values="${-rot} ${x} -40;${rot} ${x} -40;${-rot} ${x} -40" dur="8s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g>` : shape;
  };
  const FLASH = [[120, 220], [260, 420], [1480, 200], [1380, 440], [60, 600], [1540, 640], [700, 120], [980, 90]].map(([x, y], i) => {
    const s = `<circle r="38" fill="#FFFFFF" opacity=".25"/><circle r="17" fill="#FFFFFF" opacity=".6"/><path d="${star4(0, 0, 29)}" fill="#FFFFFF"/>`;
    if (!anim) return i < 3 ? `<g transform="translate(${x} ${y}) scale(.7)">${s}</g>` : '';
    return `<g transform="translate(${x} ${y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;0;1;.2;0" keyTimes="0;.8;.86;.94;1" dur="${n2(3.6 + i * 0.6)}s" begin="${n2(-i * 1.1)}s" repeatCount="indefinite"/>${s}</g></g>`;
  }).join('');
  const GLIT = rainX(171, 22, { d: 16, dv: 8, spin: 240, s: 5.5 });
  const TW = twX(173, 12, { s: 8, h: 480, f: '#FFF4C8', g: ['#FFE08A'] });
  return wrapX('ฉากพรมแดง VIP',
    `${lg(u + 'w', [[0, '#3B2C55'], [1, '#17121F']])}
    <pattern id="${u}p" width="106" height="96" patternUnits="userSpaceOnUse"><path d="${star4(26, 24, 12)}" fill="#F2C65A" opacity=".28"/><path d="${star4(79, 72, 12)}" fill="#F2C65A" opacity=".28"/><path d="M79 17l6 7-6 7-6-7Z M26 65l6 7-6 7-6-7Z" fill="#CFA9FF" opacity=".25"/></pattern>
    ${lg(u + 'bm', [[0, '#FFF6D6', 0.4], [1, '#FFF6D6', 0]])}`,
    `<rect width="1600" height="900" fill="url(#${u}w)"/><rect width="1600" height="900" fill="url(#${u}p)"/>
    <g opacity=".8">${beam(140, 7, 0)}${beam(1460, 7, -4)}</g>
    ${FLASH}
    ${twinkle(TW, anim)}
    ${fall(GLIT, anim, (p) => (p.k % 3 === 1
      ? `<circle r="${n2(p.s * 2)}" fill="#DDEBFF" opacity=".35"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#F4F9FF"/>`
      : `<circle r="${n2(p.s * 1.9)}" fill="#FFE9A8" opacity=".35"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#FFD95E"/>`))}`);
}

/** ฉากต่อเต็มหน้าโปรไฟล์ตามตู้ (คู่กับ PROFILE_BGS) */
export const PROFILE_BG_EXT = { sweet: sweetExt, princess: snowExt, noble: nobleExt, chawee: vipExt };

/** พื้นหลังตามตู้ (id ตู้ = id สกิน S) */
export const PROFILE_BGS = { sweet: sweetBgSvg, princess: snowBgSvg, noble: nobleBgSvg, chawee: vipBgSvg };
