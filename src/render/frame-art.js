// src/render/frame-art.js
// ─────────────────────────────────────────────────────────────
// กรอบโปรไฟล์ธีมตู้กาช่า (ผู้ใช้ 9 ธ.ค. 2026) — ของรางวัลแลกโทเคน 10 อัน (gacha.js tokenRewards · kind 'frame')
// รอบ 2 (ผู้ใช้: "เก็บรายละเอียดเพิ่ม ให้สวยขึ้น น่าเก็บขึ้น ทั้ง 4 กรอบ")
//
// กรอบ = วงแหวนครอบรูปหน้าโปรไฟล์ (วงกลม) + ของประดับประจำธีม
// กรอบภาพ 200×200 · รูปหน้าอยู่กลางรัศมี FRAME_HOLE (64) · วงแหวน 64–79 · ของประดับยื่นได้ถึงขอบกรอบ (ไม่บังรูปหน้า)
//   ขนาดที่ใช้จริง: กรอบกว้าง = รูปหน้า × 200 / 128 วางกลางรูปหน้า (FRAME_SCALE)
// ทุกชิ้นเป็น SVG ล้วน · id ไม่ซ้ำต่อครั้งที่เรียก · แสงขาวอยู่ในรูปทุกชิ้น (ไม่ทับ/เลยเส้นขอบ)
// ชิ้นที่ซ้อนกันหลายชิ้น (เทียร่า มงกุฎ เกล็ดหิมะ) วาดเส้นขอบหนาไว้ข้างหลังก่อนแล้วเทสีทับ → ขอบรวมเป็นเส้นเดียว
// ─────────────────────────────────────────────────────────────

let seq = 0;
const n2 = (v) => Math.round(v * 100) / 100;
const RAD = Math.PI / 180;
const C = 100;                     // กลางกรอบ
export const FRAME_HOLE = 64;      // รัศมีรูปหน้า
export const FRAME_SCALE = 200 / (FRAME_HOLE * 2);
const R_IN = 64, R_OUT = 79, R_MID = 71.5, BAND = R_OUT - R_IN;

const at = (r, deg) => [n2(C + Math.cos(deg * RAD) * r), n2(C + Math.sin(deg * RAD) * r)];
const heart = (x, y, s) => `M${x} ${n2(y + s * 0.95)}C${n2(x - s * 1.35)} ${n2(y + s * 0.05)} ${n2(x - s * 0.95)} ${n2(y - s * 1.05)} ${x} ${n2(y - s * 0.4)}C${n2(x + s * 0.95)} ${n2(y - s * 1.05)} ${n2(x + s * 1.35)} ${n2(y + s * 0.05)} ${x} ${n2(y + s * 0.95)}Z`;
const star4 = (x, y, s) => { const c = s * 0.16; return `M${x} ${n2(y - s)}Q${n2(x + c)} ${n2(y - c)} ${n2(x + s)} ${y}Q${n2(x + c)} ${n2(y + c)} ${x} ${n2(y + s)}Q${n2(x - c)} ${n2(y + c)} ${n2(x - s)} ${y}Q${n2(x - c)} ${n2(y - c)} ${x} ${n2(y - s)}Z`; };
/** เส้นโค้งตามวงแหวน (องศาแบบ SVG: 0 = ขวา, 90 = ล่าง, 270 = บน) */
const arc = (r, a0, a1) => { const [x0, y0] = at(r, a0), [x1, y1] = at(r, a1); return `M${x0} ${y0}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
/** หมุนชิ้น d ให้วางที่มุม a บนรัศมี r (แกน x ของชิ้น = แนวสัมผัสวง) */
const onRing = (r, a, inner, rot = 0) => { const [x, y] = at(r, a); return `<g transform="translate(${x} ${y}) rotate(${n2(a + 90 + rot)})">${inner}</g>`; };

/**
 * วงแหวนพื้นฐาน: ขอบขาวนอก (แยกจากพื้นหลัง) · เนื้อวงไล่สี · ลายบนวง (pattern) · เส้นขอบนอก/ใน · แถบแสงขาวโค้งซ้ายบน
 * over = ของที่ทับเส้นขอบวง (ครีมย้อย กองหิมะ)
 */
function ring(u, fill, line, pattern = '', { glare = true, over = '' } = {}) {
  return `<circle cx="${C}" cy="${C}" r="${R_OUT + 2.6}" fill="none" stroke="#FFFFFF" stroke-width="3.4" opacity=".95"/>
  <circle cx="${C}" cy="${C}" r="${R_MID}" fill="none" stroke="url(#${u}${fill})" stroke-width="${BAND}"/>
  ${pattern}
  <circle cx="${C}" cy="${C}" r="${R_OUT}" fill="none" stroke="${line}" stroke-width="1.8"/>
  <circle cx="${C}" cy="${C}" r="${R_IN}" fill="none" stroke="${line}" stroke-width="1.6"/>
  ${glare ? `<path d="${arc(R_MID, 150, 192)}" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>` : ''}
  ${over}`;
}
/** ขอบสติกเกอร์ขาวรอบของประดับ (ใต้ภาพ) — sil = รูปทรงล้วน */
const halo = (sil, w = 5) => `<g fill="#FFFFFF" stroke="#FFFFFF" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" opacity=".96">${sil}</g>`;
/** วาดเป็นชิ้นเดียว: ขอบหนาข้างหลัง (line) แล้วเทสีทับ — ชิ้นซ้อนกันไม่มีเส้นขอบตัดกันข้างใน */
const solid = (sil, fill, line, w = 2.6) => `<g fill="${line}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round">${sil}</g><g fill="${fill}">${sil}</g>`;
const spark = (x, y, s, fill, line) => `<path d="${star4(x, y, s)}" fill="${fill}" stroke="${line}" stroke-width=".8" stroke-linejoin="round"/>`;
const gem = (x, y, r, grad, line) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${grad})" stroke="${line}" stroke-width="${n2(Math.max(0.6, r * 0.22))}"/><circle cx="${n2(x - r * 0.34)}" cy="${n2(y - r * 0.34)}" r="${n2(r * 0.26)}" fill="#FFFFFF" opacity=".9"/>`;
const pearl = (x, y, r, grad) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${grad})" stroke="#B9A27A" stroke-width="${n2(Math.max(0.5, r * 0.2))}"/><circle cx="${n2(x - r * 0.32)}" cy="${n2(y - r * 0.34)}" r="${n2(r * 0.28)}" fill="#FFFFFF" opacity=".9"/>`;
const svgWrap = (label, defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${label}"><defs>${defs}</defs>${body}</svg>`;
const goldDefs = (u) => `<linearGradient id="${u}G" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF7D6"/><stop offset=".35" stop-color="#F7CF5E"/><stop offset=".6" stop-color="#D19A2C"/><stop offset=".8" stop-color="#FADB7E"/><stop offset="1" stop-color="#C28C28"/></linearGradient>
  <radialGradient id="${u}P" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FFF6E6"/><stop offset="1" stop-color="#E2D0B0"/></radialGradient>`;
const mirror = (s) => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

/**
 * ของร่วงลงช้า ๆ ข้างวง (Particle trail — ผู้ใช้ 9 ธ.ค. 2026) — หัวใจ/ประกายตกลงพร้อมส่ายซ้ายขวา แล้วจางหาย วนซ้ำ
 * แอนิเมชันอยู่ในตัว SVG (SMIL) ขยับได้ทุกที่ที่กรอบไปอยู่ · anim:false = ภาพนิ่งกลางทาง (ลดการเคลื่อนไหว / บันทึก PNG)
 * p = { k: 'h' หัวใจ | 's' ประกาย, x, y (จุดเริ่ม), dy (ระยะร่วง), s (ขนาด), f/l (สีเนื้อ/เส้น), d (วินาทีต่อรอบ), b (เริ่มก่อน — ติดลบ), sw (ระยะส่าย) }
 */
function trail(parts, anim) {
  return parts.map((p) => {
    const shape = p.k === 'h' ? `<path d="${heart(0, 0, p.s)}" fill="${p.f}" stroke="${p.l}" stroke-width=".8"/>`
      : `<path d="${star4(0, 0, p.s)}" fill="${p.f}" stroke="${p.l}" stroke-width=".7" stroke-linejoin="round"/>`;
    if (!anim) return `<g transform="translate(${p.x} ${n2(p.y + p.dy * 0.45)})">${shape}</g>`;
    const sw = p.sw ?? 4;
    return `<g transform="translate(${p.x} ${p.y})"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${sw} ${n2(p.dy / 3)};${-sw} ${n2(p.dy * 2 / 3)};0 ${p.dy}" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.14;.72;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${shape}</g></g>`;
  }).join('');
}

/**
 * เม็ดสายรุ้งร่วงจากครีมย้อย (ผู้ใช้ 9 ธ.ค. 2026: "เรนโบว์เม็ด ๆ ร่วงมาจากกรอบตรงที่เป็นครีม") — ร่วงเร็วขึ้นเรื่อย ๆ (แรงโน้มถ่วง) หมุนตัว แล้วจางหาย
 * จุดเริ่ม = ขอบครีมด้านซ้าย/ขวา (มุม a บนรัศมี r) · ร่วงเลยออกนอกวง ไม่ผ่านหน้าน้อง · anim:false = ภาพนิ่งกลางทาง
 * p = { a, r, c (สี), dx, dy, d (วินาทีต่อรอบ), b (เริ่มก่อน — ติดลบ), rot (องศาเริ่ม), spin (องศาที่หมุนต่อรอบ) }
 */
function sprinkleFall(parts, anim) {
  return parts.map((p) => {
    const [x, y] = at(p.r, p.a);
    const rod = `<path d="M-3.2 0L3.2 0" stroke="${p.c}" stroke-width="6.4" stroke-linecap="round" opacity=".32"/><path d="M-3.2 0L3.2 0" stroke="${p.c}" stroke-width="2.7" stroke-linecap="round"/>`;
    if (!anim) return `<g transform="translate(${n2(x + p.dx * 0.3)} ${n2(y + p.dy * 0.3)}) rotate(${p.rot})">${rod}</g>`;
    return `<g transform="translate(${x} ${y})"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${p.dx} ${p.dy}" calcMode="spline" keySplines=".5 0 .9 .55" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;.55;1;.6;1;0" keyTimes="0;.1;.24;.38;.52;.66;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="${p.rot};${p.rot + p.spin}" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${rod}</g></g></g>`;
  }).join('');
}

/**
 * ประกายวิ้ง: ขยายสว่างขึ้นแล้วหดหาย หมุนนิด ๆ สลับจังหวะกัน (ผู้ใช้ 9 ธ.ค. 2026 — วิ้งจากในตัวโบว์/หัวใจเพชร ไม่ระยิบข้างนอก)
 * วางในรูปห่างเส้นขอบ (แสงขาวต้องอยู่ในรูป) · anim:false = ภาพนิ่งเต็มดวง
 * p = { x, y, s (ขนาด), f/l (สีเนื้อ/เส้น), d (วินาทีต่อรอบ), b (เริ่มก่อน — ติดลบ) }
 */
function twinkle(parts, anim) {
  return parts.map((p) => {
    const star = `<path d="${star4(0, 0, p.s)}" fill="${p.f}" stroke="${p.l}" stroke-width="${n2(Math.max(0.5, p.s * 0.12))}" stroke-linejoin="round"/>`;
    if (!anim) return `<g transform="translate(${p.x} ${p.y})">${star}</g>`;
    return `<g transform="translate(${p.x} ${p.y})"><g transform="scale(0)"><animateTransform attributeName="transform" type="scale" values="0;1;.35;1.1;0" keyTimes="0;.25;.45;.65;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="0;45" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${star}</g></g></g>`;
  }).join('');
}

/**
 * เกล็ดหิมะจิ๋วร่วงจากกองหิมะ (กรอบองค์หญิงหิมะ — ผู้ใช้ 9 ธ.ค. 2026 แนวเดียวกับเม็ดสายรุ้งของขนมหวาน)
 * ร่วงช้า ส่ายซ้ายขวาแบบหิมะ หมุนช้า ๆ แล้วจางหาย · ร่วงเลยออกนอกวง ไม่ผ่านหน้าน้อง · anim:false = ภาพนิ่งกลางทาง
 * p = { a, r (จุดเริ่มบนขอบกองหิมะ), dx, dy, s (ขนาด), d (วินาทีต่อรอบ), b (เริ่มก่อน — ติดลบ), sw (ระยะส่าย), spin }
 */
function snowFall(parts, anim) {
  return parts.map((p) => {
    const [x, y] = at(p.r, p.a);
    const arms = [0, 60, 120].map((t) => { const c = Math.cos(t * RAD) * p.s, sn = Math.sin(t * RAD) * p.s; return `M${n2(-c)} ${n2(-sn)}L${n2(c)} ${n2(sn)}`; }).join('');
    // แสงฟุ้งสีพาสเทล (ฟ้า ลาเวนเดอร์ ชมพู มิ้นต์ — p.g) สองชั้น + เกล็ดขาวทับฟ้าสว่าง + จุดกลางขาว (ผู้ใช้ 9 ธ.ค. 2026: "เพิ่มสีแสง")
    const g = p.g || '#BFE8FF';
    const flake = `<circle r="${n2(p.s * 2)}" fill="${g}" opacity=".35"/><circle r="${n2(p.s * 1.25)}" fill="${g}" opacity=".75"/><path d="${arms}" stroke="#FFFFFF" stroke-width="${n2(p.s * 0.55)}" stroke-linecap="round"/><path d="${arms}" stroke="#58B4F5" stroke-width="${n2(p.s * 0.24)}" stroke-linecap="round"/><circle r="${n2(p.s * 0.22)}" fill="#FFFFFF"/>`;
    if (!anim) return `<g transform="translate(${n2(x + p.dx * 0.4)} ${n2(y + p.dy * 0.4)})">${flake}</g>`;
    const sw = p.sw ?? 4;
    return `<g transform="translate(${x} ${y})"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${n2(p.dx / 3 + sw)} ${n2(p.dy / 3)};${n2(p.dx * 2 / 3 - sw)} ${n2(p.dy * 2 / 3)};${p.dx} ${p.dy}" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.74;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="0;${p.spin ?? 120}" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${flake}</g></g></g>`;
  }).join('');
}

/** สุ่มแบบตายตัว (ภาพเหมือนเดิมทุกครั้ง) */
function rnd(seed) {
  let t = seed >>> 0;
  return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}

// ══ ขนมหวาน — แบบใหม่ (ผู้ใช้ 10 ธ.ค. 2026: "อัพเดทกรอบโปรไฟล์ พื้นหลัง ของขนมหวาน คราวนี้เป็นเวอร์ชันใหม่") ══
// ตามชุดใหม่ที่ผู้ใช้วาด (public/skins/sweet2): วงชมพูสดลายหัวใจขาวแบบเสื้อกั๊ก ขลิบทอง มุกขาวสลับฟ้าเรียงขอบใน
// ครีมคัพเค้กบีบเป็นลอนคลุมครึ่งบน — เม็ดสายรุ้งบนครีมวิ้ง + ร่วงจากปลายครีมสองข้าง (กติกาเดิมที่ผู้ใช้สั่ง 8 ธ.ค.)
// โบว์ชมพูไล่ฟ้าที่ปลาย หัวใจชมพูขอบทอง (แบบโบว์อก/โบว์หู) · ใต้วง = กระโปรงซ้อนสามชั้นแบบชุด: ชมพูกากเพชร · ระบายขาว · ผ้าใสฟ้ากากเพชรรุ้ง ขลิบทอง หัวใจจิ๋ว
// เข็มกลัดหัวใจปีกนางฟ้าห้อยมุก (แบบสร้อยหาง) กลางวงด้านล่าง · ประกายวิ้งในหัวใจ/โบว์/ผ้าใสเท่านั้น (ไม่มีประกายนอกกรอบ)
// แบบเดิม (วงวุ้นชมพู โบว์ลายทาง มงกุฎจิ๋ว) = sweetOldFrameSvg ข้างล่าง — เก็บไว้เทียบใน Item Lab ไม่ได้ใช้ในเกม
export function sweetFrameSvg({ anim = true } = {}) {
  const u = 'pf' + (++seq).toString(36);
  const L = '#A3307A';                                                     // เส้นพลัม-บานเย็น (โทนเส้นชุดใหม่)
  const SPR = ['#FF2E9A', '#1FC8FF', '#FFDD1F', '#1FE3A8', '#A45CFF', '#FF7A1F'];
  const sprinkle = (r, a, i, len = 3) => { const [x, y] = at(r, a), t = a + 90 + ((i * 47) % 90) - 45; const dx = n2(Math.cos(t * RAD) * len), dy = n2(Math.sin(t * RAD) * len); return `<path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${SPR[i % 6]}"/>`; };

  // ── กระโปรงใต้วง (หลังวง): ขอบบนซ่อนใต้วง · ชายเป็นลอน ยื่นมากสุดกลางล่างแล้วเรียวหายใต้วงที่ปลายสองข้าง ──
  const FA = 24, FB = 156;
  const env = (a) => Math.sin((Math.PI * (a - FA)) / (FB - FA)) ** 0.6;
  const scallops = (hem, step, bulge, inset = 0) => {
    let d = '';
    for (let a = FA; a < FB - 0.01; a += step) {
      const b = Math.min(FB, a + step), m = (a + b) / 2;
      const [cx, cy] = at(hem(m) - inset + bulge * 2, m), [ex, ey] = at(hem(b) - inset, b);
      d += `Q${cx} ${cy} ${ex} ${ey}`;
    }
    return d;
  };
  const frill = (ext, step, bulge) => {
    const hem = (a) => 79 + ext * env(a);
    return { hem, d: `M${at(72, FA).join(' ')}L${at(hem(FA), FA).join(' ')}${scallops(hem, step, bulge)}L${at(72, FB).join(' ')}A72 72 0 0 0 ${at(72, FA).join(' ')}Z` };
  };
  const PINK = frill(16.4, 9, 1.7), WHITE = frill(13.4, 7.33, 1.5), TULLE = frill(10.2, 11, 2.1);   // ชายชมพู + ขอบขาวสติกเกอร์ยังอยู่ในภาพ 200 (กลางล่าง r ≈ 99.6)
  const rr = rnd(91);
  // กากเพชรชายชมพู (บานเย็น/ขาว ใกล้ชาย) · กากเพชรรุ้งในผ้าใส
  let pinkGlit = '', holo = '';
  for (let a = FA + 14; a < FB - 14; a += 2.6) {
    const r = PINK.hem(a) - 1.2 - rr() * 3.6;
    if (r < 90) continue;
    const [x, y] = at(r, a + (rr() - 0.5) * 2);
    pinkGlit += `<circle cx="${x}" cy="${y}" r="${n2(0.45 + rr() * 0.45)}" fill="${rr() < 0.35 ? '#FFFFFF' : '#FFC2E6'}"/>`;
  }
  const HOLO = ['#FF9AD5', '#9EE7FF', '#FFF08A', '#A8F5D2', '#D2B5FF', '#FFFFFF'];
  for (let a = FA + 12, k = 0; a < FB - 12; a += 2.1, k++) {
    const top = 84.2, bot = TULLE.hem(a) - 1.6;
    if (bot - top < 1.4) continue;
    const [x, y] = at(top + rr() * (bot - top), a + (rr() - 0.5) * 1.6);
    holo += `<circle cx="${x}" cy="${y}" r="${n2(0.4 + rr() * 0.5)}" fill="${HOLO[k % 6]}"/>`;
  }
  // หัวใจจิ๋วชมพูเหนือชายผ้าใส (ทุกลอน ส่วนที่โผล่พ้นขอบขาวของวง)
  let tulleHearts = '';
  for (let a = FA, k = 0; a < FB - 0.01; a += 11, k++) {
    const m = a + 5.5, r = TULLE.hem(m) - 0.6;
    if (r < 87.4) continue;
    const [x, y] = at(r, m);
    tulleHearts += `<path d="${heart(x, y, 1.25)}"/>`;
  }
  // จีบผ้าใส: เส้นแสงขาวจาง ๆ ตามแนวรัศมี (แบบริ้วกระโปรงผ้าใสของชุด)
  let pleats = '';
  for (let a = FA + 8, k = 0; a < FB - 6; a += 4.4, k++) pleats += `<path d="M${at(82, a).join(' ')}L${at(TULLE.hem(a) + 1, a + 1.2).join(' ')}" stroke="#FFFFFF" stroke-width="${k % 2 ? 1 : 1.6}" opacity="${k % 2 ? 0.3 : 0.45}" stroke-linecap="round"/>`;
  const tulleGold = `M${at(TULLE.hem(FA) - 2.6, FA).join(' ')}${scallops(TULLE.hem, 11, 2.1, 2.6)}`;

  // ── ลายบนวง: ขลิบทองขอบนอก · หัวใจขาวจิ๋ว (เว้นใต้ครีม/เข็มกลัด) · มุกขาวสลับฟ้าเรียงขอบใน ──
  const hearts = [];
  for (let a = -10; a <= 190; a += 20) if (a < 66 || a > 114) hearts.push(`<path d="${heart(...at(R_MID + 0.4, a), 2)}"/>`);
  const pearls = Array.from({ length: 40 }, (_, i) => { const [x, y] = at(67.3, i * 9); return `<circle cx="${x}" cy="${y}" r="1.2" fill="${i % 2 ? `url(#${u}pb)` : `url(#${u}P)`}"/>`; }).join('');

  // ── ครีมคัพเค้ก: ขอบนอกบีบเป็นลอน (r 81–84) · ขอบในหยดยาว/สั้นสลับ (ปลายหยดไม่ถึงรูปหน้า) ──
  let cream = `M${at(80.6, 198).join(' ')}`;
  for (let a = 198; a < 342; a += 12) { const [cx, cy] = at(87.6, a + 6), [ex, ey] = at(80.6, a + 12); cream += `Q${cx} ${cy} ${ex} ${ey}`; }
  for (let a = 342, k = 0; a > 198; a -= 12, k++) {
    const [mx, my] = at(k % 2 ? 61.5 : 66.5, a - 6), [ex, ey] = at(73, a - 12);
    cream += `Q${mx} ${my} ${ex} ${ey}`;
  }
  cream += 'Z';
  let creamUnder = `M${at(73, 342).join(' ')}`;          // ขอบหยด (ไว้ลงเงาชมพูในเนื้อครีม)
  for (let a = 342, k = 0; a > 198; a -= 12, k++) { const [mx, my] = at(k % 2 ? 61.5 : 66.5, a - 6), [ex, ey] = at(73, a - 12); creamUnder += `Q${mx} ${my} ${ex} ${ey}`; }
  let tw = 0;
  const sprCream = [206, 218, 230, 310, 322, 334].map((a, i) => sprinkle(78.6, a, i + 1, 2.6)).join('')
    .replace(/<path d="([^"]+)" stroke="([^"]+)"\/>/g, (m, d, c) => { const k = tw++;
      return `<g><path d="${d}" stroke="${c}" stroke-width="5.6" opacity=".32"/><path d="${d}" stroke="${c}" stroke-width="2.4"/>`
        + (anim ? `<animate attributeName="opacity" values="1;.45;1;.6;1" dur="${n2(1.6 + (k % 3) * 0.35)}s" begin="${n2(-k * 0.43)}s" repeatCount="indefinite"/>` : '') + '</g>'; });

  // ── โบว์ (ครึ่งซ้าย แล้วสะท้อน): ปีกกว้างปลายมน ชมพูตรงกลางไล่ลาเวนเดอร์-ฟ้าที่ปลาย · หางไล่ชมพู→ฟ้า ปลายตัดเว้า ──
  const WING = 'M100 24C92 13 77 3 65 5C54 7 51.5 21 54.5 31C57.5 41.5 70 44.5 80.5 40.5C88.5 37.5 95 34 100 31Z';
  const TAIL = 'M97.5 31.5C94 39 89.5 46.5 85 55L91 52.8L93.6 60.4C95.6 51 98.4 42 102 33.6Z';
  const BOWHALF = `<path d="${TAIL}" fill="url(#${u}t)" stroke="${L}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M95.6 38.5C93.6 43 91.6 47 89.4 51" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".7"/>
    <path d="${WING}" fill="url(#${u}w)"/>
    <g clip-path="url(#${u}W)"><path d="M100 22.5C94.6 25.6 91.6 30.6 92.6 37.4C95 35.6 97.6 34 100 33Z" fill="#D8287F" opacity=".28"/>
      <path d="M54 36C62 44 74 45 84 40C76 44.5 62 45 54 40Z" fill="#5E8FD6" opacity=".25"/></g>
    <path d="M64.5 10.6Q73 8.6 82 13.2" fill="none" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" opacity=".9"/>
    <path d="M58.6 18.4Q58 24 60 28.6" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity=".6"/>
    <g fill="#FFFFFF" opacity=".85"><circle cx="71" cy="20" r="1.2"/><circle cx="79.5" cy="27" r="1"/><circle cx="66.5" cy="31.5" r=".9"/></g>
    <path d="${WING}" fill="none" stroke="${L}" stroke-width="1.5" stroke-linejoin="round"/>`;

  // ── เข็มกลัดหัวใจปีกนางฟ้า (กลางวงด้านล่าง) · ห้อยมุกฟ้า-ขาว-ฟ้า ──
  const CHX = 100, CHY = 171.5;
  const CWING = 'M-5.6 -1.4C-9.4 -8.2 -17.4 -11.6 -24.4 -9C-21.8 -7.6 -21 -6.6 -20.8 -5.4C-24.2 -4.6 -25.8 -2 -25.4 .6C-22.6 -.4 -20.6 -.2 -19.2 .4C-20.8 2.4 -20.6 4.6 -19.2 6.2C-14.2 5.6 -9.2 3.4 -5.2 .8Z';
  const CFEATH = '<path d="M-9.6 -4.4Q-14.6 -6.8 -20 -5.6M-10 -.4Q-15.4 -1.8 -19.6 .2" fill="none" stroke="#8DB8E8" stroke-width=".7" stroke-linecap="round"/>';
  const chain = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="url(#${u}G)" stroke-width=".9" stroke-linecap="round"/>`;
  const drop = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${L}" stroke-width=".55"/><circle cx="${n2(x - r * 0.32)}" cy="${n2(y - r * 0.34)}" r="${n2(r * 0.3)}" fill="#FFFFFF" opacity=".9"/>`;
  const TEAR = 'M0 7.6C2.6 10.4 3.2 12.6 3 13.8C2.8 15.8 1.4 16.8 0 16.8C-1.4 16.8 -2.8 15.8 -3 13.8C-3.2 12.6 -2.6 10.4 0 7.6Z';
  const CHARM = `<g transform="translate(${CHX} ${CHY})">
      ${chain(-11.5, 5, -11.5, 9.6)}${chain(11.5, 5, 11.5, 9.6)}
      ${drop(-11.5, 11.6, 2.1, `url(#${u}pb)`)}${drop(11.5, 11.6, 2.1, `url(#${u}pb)`)}
      <path d="${TEAR}" fill="url(#${u}P)" stroke="${L}" stroke-width=".55"/><ellipse cx="-1" cy="12.4" rx=".7" ry="1.2" fill="#FFFFFF" opacity=".9"/>
      <path d="${CWING}" fill="url(#${u}cw)" stroke="${L}" stroke-width="1" stroke-linejoin="round"/>${CFEATH}
      <g transform="scale(-1 1)"><path d="${CWING}" fill="url(#${u}cw)" stroke="${L}" stroke-width="1" stroke-linejoin="round"/>${CFEATH}</g>
      <path d="${heart(0, 0, 6.6)}" fill="url(#${u}h)" stroke="url(#${u}G)" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="${heart(0, 0, 6.6)}" fill="none" stroke="#8A5A12" stroke-width=".5" stroke-linejoin="round" opacity=".55" transform="scale(1.17)"/>
      <ellipse cx="-2.4" cy="-1.7" rx="1.6" ry=".9" transform="rotate(-35 -2.4 -1.7)" fill="#FFFFFF" opacity=".9"/></g>`;
  const CHARM_SIL = `<g transform="translate(${CHX} ${CHY})"><path d="${CWING}"/><path d="${CWING}" transform="scale(-1 1)"/><path d="${heart(0, 0, 7.6)}"/></g>`;

  return svgWrap('กรอบโปรไฟล์ขนมหวาน',
    `<linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA3D5"/><stop offset=".45" stop-color="#FF64B5"/><stop offset="1" stop-color="#E9399A"/></linearGradient>
    <linearGradient id="${u}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#FFF4FA"/><stop offset="1" stop-color="#FFE2F0"/></linearGradient>
    <linearGradient id="${u}w" gradientUnits="userSpaceOnUse" x1="99" y1="0" x2="53" y2="0"><stop offset="0" stop-color="#FF4FA8"/><stop offset=".38" stop-color="#FF84C6"/><stop offset=".7" stop-color="#DDB8F2"/><stop offset="1" stop-color="#8CD3FF"/></linearGradient>
    <linearGradient id="${u}t" gradientUnits="userSpaceOnUse" x1="0" y1="33" x2="0" y2="60"><stop offset="0" stop-color="#FF5FB0"/><stop offset=".55" stop-color="#FF9ED2"/><stop offset="1" stop-color="#93D6FF"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0F8"/><stop offset=".4" stop-color="#FF8CCB"/><stop offset="1" stop-color="#E3278C"/></radialGradient>
    <linearGradient id="${u}cw" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F2F9FF"/><stop offset="1" stop-color="#B5E2FF"/></linearGradient>
    <radialGradient id="${u}pb" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#C9ECFF"/><stop offset="1" stop-color="#83C6F2"/></radialGradient>
    <linearGradient id="${u}fp" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="199"><stop offset="0" stop-color="#FF8ACB"/><stop offset="1" stop-color="#E23C96"/></linearGradient>
    <linearGradient id="${u}fw" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="195"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#EADCFF"/></linearGradient>
    <linearGradient id="${u}ft" gradientUnits="userSpaceOnUse" x1="0" y1="160" x2="0" y2="192"><stop offset="0" stop-color="#E9F7FF" stop-opacity=".8"/><stop offset="1" stop-color="#9FD8FF" stop-opacity=".88"/></linearGradient>
    ${goldDefs(u)}
    <clipPath id="${u}W"><path d="${WING}"/></clipPath><clipPath id="${u}C"><path d="${cream}"/></clipPath><clipPath id="${u}T"><path d="${TULLE.d}"/></clipPath>`,
    `${halo(`<path d="${PINK.d}"/>`)}
    <path d="${PINK.d}" fill="url(#${u}fp)" stroke="${L}" stroke-width=".9" stroke-linejoin="round"/>
    <g>${pinkGlit}</g>
    <path d="${WHITE.d}" fill="url(#${u}fw)" stroke="${L}" stroke-width=".8" stroke-linejoin="round"/>
    <path d="${TULLE.d}" fill="url(#${u}ft)"/>
    <g clip-path="url(#${u}T)">${pleats}${holo}
      <path d="${tulleGold}" fill="none" stroke="url(#${u}G)" stroke-width=".9" stroke-linecap="round"/>
      <g fill="#FF6FB8" stroke="#FFFFFF" stroke-width=".35">${tulleHearts}</g>
      ${twinkle([[60, 1.7], [72, 1.8], [108, 1.8], [120, 1.7]].map(([a, s], i) => { const [x, y] = at(TULLE.hem(a) - 2.8, a); return { x, y, s, f: '#FFFFFF', l: 'none', d: n2(1.9 + (i % 3) * 0.4), b: n2(-i * 0.6) }; }), anim)}</g>
    <path d="${TULLE.d}" fill="none" stroke="#7FB6E6" stroke-width=".6" stroke-linejoin="round" opacity=".9"/>
    ${ring(u, 'r', L, `<circle cx="${C}" cy="${C}" r="${R_OUT - 1.6}" fill="none" stroke="url(#${u}G)" stroke-width="1.3"/>
      <g fill="#FFFFFF" opacity=".92">${hearts.join('')}</g>
      <g stroke="#B9A27A" stroke-width=".3">${pearls}</g>`, {
      over: `<path d="${cream}" fill="#E0559C" opacity=".28" transform="translate(0 2)"/>
      <path d="${cream}" fill="url(#${u}i)"/>
      <g clip-path="url(#${u}C)"><path d="${creamUnder}" fill="none" stroke="#FFC6E2" stroke-width="3.6" stroke-linejoin="round"/></g>
      <path d="${cream}" fill="none" stroke="#E58BB9" stroke-width="1.3" stroke-linejoin="round"/>
      <g stroke-width="2" stroke-linecap="round">${sprCream}</g>`,
    })}
    ${halo(mirror(`<path d="${WING}"/><path d="${TAIL}"/>`) + `<path d="${heart(100, 28, 8.5)}"/>` + CHARM_SIL)}
    ${mirror(BOWHALF)}
    <path d="${heart(100, 28, 8.5)}" fill="url(#${u}h)" stroke="url(#${u}G)" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse cx="96.4" cy="25.4" rx="2.2" ry="1.2" transform="rotate(-35 96.4 25.4)" fill="#FFFFFF" opacity=".9"/>
    ${CHARM}
    ${!anim ? '' : sprinkleFall([
      { a: 198, r: 74, c: '#FF2E9A', dx: -12, dy: 84, d: 2.6, b: 0.00, rot: -90, spin: -200 },
      { a: 202, r: 77.2, c: '#FFDD1F', dx: -13, dy: 118, d: 2.8, b: -0.74, rot: 16, spin: -246 },
      { a: 206, r: 74, c: '#A45CFF', dx: -14, dy: 107, d: 3.0, b: -1.48, rot: -58, spin: -292 },
      { a: 208, r: 75.6, c: '#FF7A1F', dx: -12, dy: 124, d: 3.7, b: -1.85, rot: -5, spin: 315 },
      { a: 212, r: 78.8, c: '#1FC8FF', dx: -13, dy: 113, d: 2.7, b: -2.59, rot: -79, spin: 241 },
      { a: 216, r: 75.6, c: '#1FE3A8', dx: -14, dy: 102, d: 2.9, b: -0.13, rot: 27, spin: 287 },
      { a: 342, r: 74, c: '#1FE3A8', dx: 12, dy: 80, d: 2.8, b: -1.10, rot: 90, spin: 200 },
      { a: 338, r: 77.2, c: '#FF7A1F', dx: 13, dy: 115, d: 3.0, b: -1.84, rot: -16, spin: 246 },
      { a: 334, r: 74, c: '#1FC8FF', dx: 14, dy: 105, d: 3.2, b: -2.58, rot: 58, spin: 292 },
      { a: 332, r: 75.6, c: '#FFDD1F', dx: 12, dy: 127, d: 3.9, b: -2.95, rot: 5, spin: -315 },
      { a: 328, r: 78.8, c: '#A45CFF', dx: 13, dy: 117, d: 2.9, b: -3.69, rot: 79, spin: -241 },
      { a: 324, r: 75.6, c: '#FF2E9A', dx: 14, dy: 98, d: 3.1, b: -1.23, rot: -27, spin: -287 },
    ], anim)}
    ${twinkle([
      { x: 103.2, y: 28.4, s: 2.6, f: '#FFFFFF', l: 'none', d: 1.7, b: -0.5 },
      { x: 70, y: 24.5, s: 2.8, f: '#FFFFFF', l: 'none', d: 2.2, b: -0.3 },
      { x: 130, y: 24.5, s: 2.8, f: '#FFFFFF', l: 'none', d: 2.5, b: -1.4 },
      { x: 101.4, y: 171.6, s: 2, f: '#FFFFFF', l: 'none', d: 2.1, b: -1.1 },
    ], anim)}`);
}

// ══ ขนมหวาน (แบบเดิม — ก่อนชุดใหม่ 10 ธ.ค. 2026 · ไม่ได้ใช้ในเกมแล้ว เก็บไว้เทียบใน Item Lab) ══
// วงวุ้นชมพู + มุกขาวเรียงขอบใน · ครีมไอซิ่งย้อยคลุมครึ่งบน (โรยเม็ดสายรุ้ง) · โบว์ลายทางมีจุด หัวใจทองมงกุฎจิ๋ว
// คัพเค้กสองชั้นถ้วยลายทาง ป้ายหัวใจปัก (ไหล่ซ้ายบน) · มาการองชมพู (ไหล่ขวาบน) · หัวใจลอย + ประกาย
export function sweetOldFrameSvg({ anim = true } = {}) {
  const u = 'pf' + (++seq).toString(36);
  const L = '#B8407F';
  const SPR = ['#FF2E9A', '#1FC8FF', '#FFDD1F', '#1FE3A8', '#A45CFF', '#FF7A1F'];   // สีรุ้งสด (ผู้ใช้ 9 ธ.ค. 2026)
  const sprinkle = (r, a, i, len = 3) => { const [x, y] = at(r, a), t = a + 90 + ((i * 47) % 90) - 45; const dx = n2(Math.cos(t * RAD) * len), dy = n2(Math.sin(t * RAD) * len); return `<path d="M${n2(x - dx)} ${n2(y - dy)}L${n2(x + dx)} ${n2(y + dy)}" stroke="${SPR[i % 6]}"/>`; };
  // ครีมย้อย: ขอบนอกเลยวงนิด (r 81) · ขอบในเป็นหยดสลับยาว/สั้น (ไม่เกินขอบในวง r 64 — ไม่บังหน้า)
  let icing = `M${at(81.5, 198).join(' ')}A81.5 81.5 0 0 1 ${at(81.5, 342).join(' ')}`;
  for (let a = 342, k = 0; a > 198; a -= 12, k++) {
    const [mx, my] = at(k % 2 ? 61.5 : 66.5, a - 6), [ex, ey] = at(73, a - 12);
    icing += `Q${mx} ${my} ${ex} ${ey}`;
  }
  icing += 'Z';
  const pearls = Array.from({ length: 40 }, (_, i) => { const [x, y] = at(67.2, i * 9); return `<circle cx="${x}" cy="${y}" r="1.05"/>`; }).join('');
  const sprRing = [24, 40, 56, 72, 88, 104, 120, 136, 152].map((a, i) => sprinkle(R_MID + (i % 2 ? 2.4 : -1.6), a, i)).join('');
  // เม็ดบนครีม: แสงฟุ้งสีเดียวกัน + กะพริบระยิบระยับแบบเม็ดที่ร่วง (ผู้ใช้ 9 ธ.ค. 2026) · ไม่ขยับที่
  let tw = 0;
  const sprIcing = [214, 232, 250, 290, 308, 326].map((a, i) => sprinkle(77, a, i + 2, 2.6)).join('')
    .replace(/<path d="([^"]+)" stroke="([^"]+)"\/>/g, (m, d, c) => { const k = tw++;
      return `<g><path d="${d}" stroke="${c}" stroke-width="5.6" opacity=".32"/><path d="${d}" stroke="${c}" stroke-width="2.4"/>`
        + (anim ? `<animate attributeName="opacity" values="1;.45;1;.6;1" dur="${n2(1.6 + (k % 3) * 0.35)}s" begin="${n2(-k * 0.43)}s" repeatCount="indefinite"/>` : '') + '</g>'; });

  // โบว์ (ครึ่งซ้าย) — ห่วงใหญ่ + หาง
  const LOOP = 'M100 25C88 8 66 2 58 14C52 25 66 36 100 29Z';
  const TAIL = 'M97 31L84 53L91 50L94 58L102 33Z';
  const LOOPHALF = `<path d="${TAIL}" fill="url(#${u}b)" stroke="${L}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${LOOP}" fill="url(#${u}b)"/>
    <g clip-path="url(#${u}L)"><path d="M58 24L80 4L85 8L63 28Z M72 32L94 12L99 16L77 36Z" fill="#FFD1E8" opacity=".7"/>
      <path d="M62 29Q80 36 100 30L100 37L60 37Z" fill="#E0559C" opacity=".35"/></g>
    <g fill="#FFFFFF" opacity=".85"><circle cx="70" cy="17" r="1.5"/><circle cx="80" cy="25" r="1.3"/><circle cx="88" cy="16" r="1.2"/></g>
    <path d="M64 14.5Q69 10.5 76 12" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>
    <path d="${LOOP}" fill="none" stroke="${L}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const CROWN = 'M94 19L93 12L97 15L100 9L103 15L107 12L106 19Q100 20.5 94 19Z';

  // ของประกอบ (คัพเค้ก มาการอง ลูกอม) เอาออกแล้ว — ผู้ใช้ 9 ธ.ค. 2026 · หัวใจ/ประกายเปลี่ยนเป็นของร่วงข้างวง (trail)
  return svgWrap('กรอบโปรไฟล์ขนมหวาน',
    `<linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD2EA"/><stop offset=".5" stop-color="#FF97CB"/><stop offset="1" stop-color="#F264AD"/></linearGradient>
    <linearGradient id="${u}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE3F1"/></linearGradient>
    <linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC9E5"/><stop offset="1" stop-color="#F477B8"/></linearGradient>
    <linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C6F6E8"/><stop offset="1" stop-color="#5FD6B4"/></linearGradient>
    <linearGradient id="${u}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE0EF"/><stop offset="1" stop-color="#FF9ACB"/></linearGradient>
    <radialGradient id="${u}h" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#FFF0F8"/><stop offset=".4" stop-color="#FF9ACF"/><stop offset="1" stop-color="#E23F93"/></radialGradient>
    ${goldDefs(u)}
    <clipPath id="${u}L"><path d="${LOOP}"/></clipPath>`,
    `${ring(u, 'r', L, `<g fill="#FFFFFF" opacity=".9">${pearls}</g><g stroke-width="2.2" stroke-linecap="round">${sprRing}</g>`, {
      over: `<path d="${icing}" fill="#E0559C" opacity=".28" transform="translate(0 2)"/>
      <path d="${icing}" fill="url(#${u}i)" stroke="#E58BB9" stroke-width="1.4" stroke-linejoin="round"/>
      <g stroke-width="2" stroke-linecap="round">${sprIcing}</g>`,
    })}
    ${halo(mirror(`<path d="${LOOP}"/><path d="${TAIL}"/>`) + `<path d="${heart(100, 28, 8.5)}"/><path d="${CROWN}"/>`)}
    ${mirror(LOOPHALF)}
    <path d="${heart(100, 28, 8.5)}" fill="url(#${u}h)" stroke="url(#${u}G)" stroke-width="2.6" stroke-linejoin="round"/>
    <ellipse cx="96.4" cy="25.4" rx="2.2" ry="1.2" transform="rotate(-35 96.4 25.4)" fill="#FFFFFF" opacity=".9"/>
    <path d="${CROWN}" fill="url(#${u}G)" stroke="#A8701A" stroke-width="1" stroke-linejoin="round"/>
    <circle cx="100" cy="9" r="1.4" fill="#FF6FB8" stroke="#A8701A" stroke-width=".6"/>
    ${sprinkleFall([
      { a: 198, r: 74, c: '#FF2E9A', dx: -12, dy: 84, d: 2.6, b: 0.00, rot: -90, spin: -200 },
      { a: 202, r: 77.2, c: '#FFDD1F', dx: -13, dy: 118, d: 2.8, b: -0.74, rot: 16, spin: -246 },
      { a: 206, r: 74, c: '#A45CFF', dx: -14, dy: 107, d: 3.0, b: -1.48, rot: -58, spin: -292 },
      { a: 208, r: 75.6, c: '#FF7A1F', dx: -12, dy: 124, d: 3.7, b: -1.85, rot: -5, spin: 315 },
      { a: 212, r: 78.8, c: '#1FC8FF', dx: -13, dy: 113, d: 2.7, b: -2.59, rot: -79, spin: 241 },
      { a: 216, r: 75.6, c: '#1FE3A8', dx: -14, dy: 102, d: 2.9, b: -0.13, rot: 27, spin: 287 },
      { a: 342, r: 74, c: '#1FE3A8', dx: 12, dy: 80, d: 2.8, b: -1.10, rot: 90, spin: 200 },
      { a: 338, r: 77.2, c: '#FF7A1F', dx: 13, dy: 115, d: 3.0, b: -1.84, rot: -16, spin: 246 },
      { a: 334, r: 74, c: '#1FC8FF', dx: 14, dy: 105, d: 3.2, b: -2.58, rot: 58, spin: 292 },
      { a: 332, r: 75.6, c: '#FFDD1F', dx: 12, dy: 127, d: 3.9, b: -2.95, rot: 5, spin: -315 },
      { a: 328, r: 78.8, c: '#A45CFF', dx: 13, dy: 117, d: 2.9, b: -3.69, rot: 79, spin: -241 },
      { a: 324, r: 75.6, c: '#FF2E9A', dx: 14, dy: 98, d: 3.1, b: -1.23, rot: -27, spin: -287 },
    ], anim)}
    ${twinkle([
      { x: 64, y: 22, s: 3.4, f: '#FFFFFF', l: 'none', d: 2.2, b: -0.3 },
      { x: 136, y: 22, s: 3.4, f: '#FFFFFF', l: 'none', d: 2.5, b: -1.4 },
      { x: 78, y: 12.6, s: 2.4, f: '#FFFFFF', l: 'none', d: 1.9, b: -0.9 },
      { x: 122, y: 12.6, s: 2.4, f: '#FFFFFF', l: 'none', d: 2.1, b: -1.7 },
      { x: 103.6, y: 27.4, s: 3.2, f: '#FFFFFF', l: 'none', d: 1.7, b: -0.5 },
      { x: 100, y: 15.6, s: 2, f: '#FFFFFF', l: 'none', d: 2.3, b: -1.2 },
    ], anim)}`);
}

// ══ องค์หญิงหิมะ ══
// วงน้ำแข็งเหลี่ยมคริสตัล ขลิบทองสองเส้น · กองหิมะปุยบนวง · เทียร่าทองลายเถา เพชรหยดน้ำ มุกเรียง
// แท่งน้ำแข็งย้อยใต้วง · เกล็ดหิมะจิ๋วร่วงจากกองหิมะ · ประกายวิ้งในเทียร่า + บนวง (รอบ 3 — ผู้ใช้ 9 ธ.ค. 2026 แนวเดียวกับขนมหวาน)
export function snowFrameSvg({ anim = true } = {}) {
  const u = 'pf' + (++seq).toString(36);
  const L = '#3F68B8', GD = '#9A6A16';
  /** เกล็ดหิมะคริสตัล: แฉกหลัก 6 + กิ่ง 2 คู่ + ปลายเพชร (เส้นขาวหนาแล้วทับฟ้า) + ดุมอัญมณี */
  const flake = (x, y, r) => {
    let d = '';
    for (let a = 0; a < 360; a += 60) {
      const ca = Math.cos((a - 90) * RAD), sa = Math.sin((a - 90) * RAD);
      d += `M${x} ${y}L${n2(x + ca * r)} ${n2(y + sa * r)}`;
      for (const [k, len] of [[0.45, 0.32], [0.72, 0.22]]) {
        const bx = x + ca * r * k, by = y + sa * r * k;
        for (const sd of [-1, 1]) { const b = (a - 90 + sd * 50) * RAD; d += `M${n2(bx)} ${n2(by)}L${n2(bx + Math.cos(b) * r * len)} ${n2(by + Math.sin(b) * r * len)}`; }
      }
    }
    return `<g stroke-linecap="round"><path d="${d}" stroke="#FFFFFF" stroke-width="${n2(r * 0.36)}"/><path d="${d}" stroke="${L}" stroke-width="${n2(r * 0.15)}"/></g>
      <circle cx="${x}" cy="${y}" r="${n2(r * 0.24)}" fill="url(#${u}g)" stroke="${L}" stroke-width=".9"/>`;
  };
  // กองหิมะเกาะวง (รอบ 3): หนาตรงกลางแล้วบางลงจนกลืนขอบวงที่ปลายสองข้าง · ขอบบนเป็นก้อนปุย · ขอบล่างมีหยดหิมะย้อยลงในวง
  // (หยดลึกสุด r 68.5 — ไม่ถึงรูปหน้า r 64) · วาดเป็นเส้นตามมุมทีละ 2°
  const SA = 208, SB = 332;
  const taper = (a) => Math.sin((Math.PI * (a - SA)) / (SB - SA)) ** 0.75;
  const lump = (a) => Math.abs(Math.sin((a - SA) * RAD * 8.6)) * 2.6;
  const drip = (a) => [230, 252, 288, 310].reduce((m, c) => m + 4 * Math.exp(-(((a - c) / 3.6) ** 2)), 0);
  const rOut = (a) => 79.6 + taper(a) * (5.6 + lump(a)), rIn = (a) => 79.2 - taper(a) * (5.2 + drip(a));
  const outerPts = [], innerPts = [];
  for (let a = SA; a <= SB; a += 2) { outerPts.push(at(rOut(a), a)); innerPts.push(at(rIn(a), a)); }
  const snow = 'M' + outerPts.map((p) => p.join(' ')).join('L') + 'L' + innerPts.reverse().map((p) => p.join(' ')).join('L') + 'Z';
  const snowUnder = 'M' + innerPts.slice().reverse().map((p) => p.join(' ')).join('L');   // ขอบล่างของหิมะ (ไว้ลงเงาฟ้า)
  const facets = Array.from({ length: 24 }, (_, i) => { const a = i * 15; const [x0, y0] = at(67.8, a), [x1, y1] = at(75, a); return `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="${i % 2 ? '#FFFFFF' : '#3F68B8'}" opacity="${i % 2 ? '.55' : '.2'}"/>`; }).join('');
  // เทียร่า (ชิ้นซ้อน → ขอบรวมเส้นเดียว)
  const TIARA = '<path d="M72 26Q100 14 128 26L126 31Q100 20 74 31Z"/><path d="M90 22L100 1L110 22Z"/><path d="M79 26L84 9L91 22Z"/><path d="M109 22L116 9L121 26Z"/><path d="M72 27L73 16L80 25Z"/><path d="M120 25L127 16L128 27Z"/>';
  // แท่งน้ำแข็งเกาะใต้วง — ห้อยลงตรง ๆ (แรงโน้มถ่วง)
  /** แท่งน้ำแข็ง: โคนกว้าง w กลางมุม a ใต้ชั้นน้ำแข็ง ห้อยลงยาว len · ปลายโค้งนิด ๆ */
  const icicle = (a, len, w, bend = 0) => {
    const [x, y] = at(79.6, a);
    return { d: `M${n2(x - w)} ${n2(y - 1.2)}Q${n2(x - w * 0.55)} ${n2(y + len * 0.55)} ${n2(x + bend)} ${n2(y + len)}Q${n2(x + w * 0.55)} ${n2(y + len * 0.55)} ${n2(x + w)} ${n2(y - 1.2)}Z`,
      hl: `M${n2(x - w * 0.38)} ${n2(y + 1.6)}L${n2(x - w * 0.16 + bend * 0.3)} ${n2(y + len * 0.42)}`, };
  };
  // น้อย ๆ แบบรุ่นก่อน (ผู้ใช้ 9 ธ.ค. 2026: "น้อย ๆ แบบเก่าสวยกว่า") — ล่างซ้าย 2 ล่างขวา 2 · ตัวแท่งแบบใหม่ (ใส มีเส้นแสง ห้อยตรง)
  const ICE = [[48, 11, 3.2, -0.5], [60, 8, 2.8, -0.3]].flatMap(([a, len, w, b]) => [icicle(a, len, w, b), icicle(180 - a, len, w, -b)]);
  const ICICLES = ICE.map((c) => `<path d="${c.d}"/>`).join('');

  return svgWrap('กรอบโปรไฟล์องค์หญิงหิมะ',
    `<linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF7FF"/><stop offset=".5" stop-color="#A9CFF7"/><stop offset="1" stop-color="#7099E6"/></linearGradient>
    <linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F2F8FF"/><stop offset="1" stop-color="#D4E7FB"/></linearGradient>
    <linearGradient id="${u}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4F2FF"/><stop offset="1" stop-color="#8DBCF0"/></linearGradient>
    <linearGradient id="${u}j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4FBFF"/><stop offset=".55" stop-color="#C9E6FF"/><stop offset="1" stop-color="#8CC4F5"/></linearGradient>
    <radialGradient id="${u}g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#E9F4FF"/><stop offset=".45" stop-color="#7DB6FF"/><stop offset="1" stop-color="#2F5FC2"/></radialGradient>
    ${goldDefs(u)}<clipPath id="${u}S"><path d="${snow}"/></clipPath>`,
    `${ring(u, 'r', L, `<g stroke-width="1" stroke-linecap="round">${facets}</g>
      <circle cx="${C}" cy="${C}" r="${R_OUT - 2.6}" fill="none" stroke="url(#${u}G)" stroke-width="1.6"/><circle cx="${C}" cy="${C}" r="${R_IN + 2.4}" fill="none" stroke="url(#${u}G)" stroke-width="1.2"/>
      ${twinkle([22, 68, 112, 158].map((a, i) => { const [x, y] = at(R_MID, a); return { x, y, s: 3.2, f: '#FFFFFF', l: 'none', d: 2 + (i % 2) * 0.4, b: -i * 0.55 }; }), anim)}`, {
      over: `      <g fill="url(#${u}j)" stroke="#6C9BE6" stroke-width=".9" stroke-linejoin="round">${ICICLES}</g>
      <g stroke="#FFFFFF" stroke-width="1" stroke-linecap="round" opacity=".85">${ICE.map((c) => `<path d="${c.hl}"/>`).join('')}</g>
      <path d="${snow}" fill="#7FA9DE" opacity=".35" transform="translate(0 2.2)"/>
      <path d="${snow}" fill="url(#${u}s)"/>
      <g clip-path="url(#${u}S)"><path d="${snowUnder}" fill="none" stroke="#C3DBF6" stroke-width="3.4" stroke-linejoin="round"/></g>
      <path d="${snow}" fill="none" stroke="#8DBCE8" stroke-width="1.2" stroke-linejoin="round"/>
      ${twinkle([226, 246, 294, 314].map((a, i) => { const [x, y] = at(82, a); return { x, y, s: 2.4, f: '#DDEFFF', l: '#8DBCE8', d: 1.8 + (i % 3) * 0.35, b: -i * 0.47 }; }), anim)}`,
    })}
    ${halo('<g transform="translate(0 3)">' + TIARA + '</g>')}
    <g transform="translate(0 3)">${solid(TIARA, `url(#${u}G)`, GD, 2.4)}
    <path d="M90 22L100 1L100 22Z M79 26L84 9L84 23Z" fill="#FFFFFF" opacity=".25"/>
    <path d="M86 21Q88 17 91 19M114 21Q112 17 109 19M77 25Q78 22 80 23M123 25Q122 22 120 23" fill="none" stroke="${GD}" stroke-width=".9" stroke-linecap="round"/>
    <g fill="url(#${u}P)" stroke="#B9A27A" stroke-width=".5">${[78, 84, 90, 96, 104, 110, 116, 122].map((x) => { const t = (x - 72) / 56, y = n2(26 - 24 * t * (1 - t) + 2.8); /* กลางแถบเทียร่า */ return `<circle cx="${x}" cy="${y}" r="1.25"/>`; }).join('')}</g>
    <path d="M100 7C104.4 11.6 104.6 16.6 100 18C95.4 16.6 95.6 11.6 100 7Z" fill="url(#${u}g)" stroke="${GD}" stroke-width="1"/>
    <ellipse cx="98.6" cy="12.4" rx="1.1" ry="2" fill="#FFFFFF" opacity=".85"/>
    ${gem(85, 18.6, 2.4, u + 'g', GD)}${gem(115, 18.6, 2.4, u + 'g', GD)}</g>
    ${snowFall([
      { a: 210, r: 84.5, dx: -9, dy: 96, s: 2.6, d: 4.4, b: 0, spin: -120, g: '#BFE8FF' },
      { a: 330, r: 84.5, dx: 9, dy: 100, s: 3.1, d: 4.9, b: -1.7, spin: 120, g: '#DCCBFF' },
      { a: 214, r: 84.5, dx: -10, dy: 103, s: 3.1, d: 4.87, b: -1.13, spin: 140, g: '#FFD3EC' },
      { a: 326, r: 84.5, dx: 10, dy: 107, s: 3.6, d: 5.37, b: -2.83, spin: -140, g: '#C2F7E6' },
      { a: 218, r: 84.5, dx: -11, dy: 110, s: 3.6, d: 5.34, b: -2.26, spin: -120, g: '#BFE8FF' },
      { a: 322, r: 84.5, dx: 11, dy: 114, s: 2.6, d: 5.84, b: -3.96, spin: 120, g: '#DCCBFF' },
      { a: 222, r: 84.5, dx: -12, dy: 117, s: 2.6, d: 4.41, b: -3.39, spin: 140, g: '#FFD3EC' },
      { a: 318, r: 84.5, dx: 12, dy: 121, s: 3.1, d: 4.91, b: -5.09, spin: -140, g: '#C2F7E6' },
      { a: 226, r: 84.5, dx: -13, dy: 102, s: 3.1, d: 4.88, b: -0.32, spin: -120, g: '#BFE8FF' },
      { a: 314, r: 84.5, dx: 13, dy: 106, s: 3.6, d: 5.38, b: -2.02, spin: 120, g: '#DCCBFF' },
    ], anim)}
    ${twinkle([
      { x: 101.2, y: 16.2, s: 2.4, f: '#FFFFFF', l: 'none', d: 1.8, b: -0.4 },
      { x: 85.3, y: 21.4, s: 1.7, f: '#FFFFFF', l: 'none', d: 2.2, b: -1.3 },
      { x: 114.7, y: 21.4, s: 1.7, f: '#FFFFFF', l: 'none', d: 2.4, b: -0.8 },
    ], anim)}`);
}

/**
 * ผงทองประกายดาว + มุกจิ๋ว ร่วงจากไหล่วง (กรอบลูกคุณหนู — ผู้ใช้ 9 ธ.ค. 2026 แนวเดียวกับหิมะ/เม็ดสายรุ้ง)
 * แสงอุ่นฟุ้งรอบตัว ร่วงช้า ส่ายนิด ดาวหมุน แล้วจางหาย · anim:false = ภาพนิ่งกลางทาง
 * p = { a, r, dx, dy, k ('star' | 'pearl' | 'gem' | 'chip'), s, d, b } — gem/chip ใช้กับกรอบพี่ชาวี
 */
function goldFall(parts, anim, pg) {
  return parts.map((p) => {
    const [x, y] = at(p.r, p.a);
    const bit = p.k === 'gem'
      ? `<circle r="${n2(p.s * 2)}" fill="#DDEBFF" opacity=".45"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#F4F9FF" stroke="#8FA6D2" stroke-width=".4" stroke-linejoin="round"/><path d="M0 ${n2(-p.s * 0.6)}L${n2(p.s * 0.3)} 0L0 0Z" fill="#FFFFFF"/>`
      : p.k === 'chip'
      ? `<circle r="${n2(p.s * 1.9)}" fill="#FFE9A8" opacity=".4"/><path d="M0 ${-p.s}L${n2(p.s * 0.7)} 0L0 ${p.s}L${n2(-p.s * 0.7)} 0Z" fill="#FFE27A" stroke="#B4842A" stroke-width=".4" stroke-linejoin="round"/>`
      : p.k === 'pearl'
      ? `<circle r="${n2(p.s * 2.4)}" fill="#FFF1C9" opacity=".4"/><circle r="${p.s}" fill="url(#${pg})" stroke="#C9B48A" stroke-width=".35"/><circle cx="${n2(-p.s * 0.3)}" cy="${n2(-p.s * 0.32)}" r="${n2(p.s * 0.3)}" fill="#FFFFFF"/>`
      : `<circle r="${n2(p.s * 1.9)}" fill="#FFE9A8" opacity=".35"/><circle r="${n2(p.s * 1.15)}" fill="#FFE9A8" opacity=".6"/><path d="${star4(0, 0, p.s)}" fill="#FFE27A" stroke="#D19A2C" stroke-width=".45" stroke-linejoin="round"/><circle r="${n2(p.s * 0.22)}" fill="#FFFFFF"/>`;
    // ทางโค้งแบบหล่นจากขอบ: พุ่งออกข้างก่อนแล้วค่อยตกลง — อยู่นอกวงตลอดทาง
    if (!anim) return `<g transform="translate(${n2(x + p.dx * 0.7)} ${n2(y + p.dy * 0.35)})">${bit}</g>`;
    return `<g transform="translate(${x} ${y})"><g opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;${n2(p.dx * 0.55)} ${n2(p.dy * 0.18)};${n2(p.dx * 0.85)} ${n2(p.dy * 0.55)};${p.dx} ${p.dy}" calcMode="spline" keySplines=".3 0 .7 1;.3 0 .7 1;.3 0 .7 1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.74;1" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/><g><animateTransform attributeName="transform" type="rotate" values="0;${p.k === 'pearl' ? 0 : p.k === 'star' ? 90 : 200}" dur="${p.d}s" begin="${p.b}s" repeatCount="indefinite"/>${bit}</g></g></g>`;
  }).join('');
}

// ══ ลูกคุณหนูจอมซน ══
// วงกำมะหยี่น้ำเงินราชวงศ์ ขอบทอง ลายเถาทองสลับมุกรอบวง (มุกเรืองแสงสลับจังหวะ)
// มงกุฎเจ้าชาย หมวกกำมะหยี่แดงข้างใน ยอดมุก แถบอัญมณีแดง-ฟ้า หัวใจกลาง · ประกายวิ้งในมงกุฎ
// ผงทองประกายดาว + มุกจิ๋ว ร่วงจากไหล่วงสองข้าง (ผู้ใช้ 9 ธ.ค. 2026 แนวเดียวกับขนมหวาน/หิมะ — เอาลอเรล ริบบิ้น เหรียญ ประกายนอกออก)
export function nobleFrameSvg({ anim = true } = {}) {
  const u = 'pf' + (++seq).toString(36);
  const GD = '#7A4A0E';
  const CAP = 'M80 33C80 10 120 10 120 33Z';
  const CROWN = 'M74 35L76 13L86 25L93 7L100 21L107 7L114 25L124 13L126 35Q100 41 74 35Z';
  const BAND = 'M74 33Q100 39 126 33L126 40Q100 46 74 40Z';
  // ลายเถาทอง (ตัว S) สลับมุก รอบวง — หลบมงกุฎ (บน) · มุกมีแสงฟุ้งเรืองสลับกันเป็นจังหวะ
  let deco = '', glow = '', pk = 0;
  for (let a = 0; a < 360; a += 15) {
    if (a > 236 && a < 304) continue;
    deco += a % 30 === 0
      ? onRing(R_MID, a, '<path d="M-5.4 0C-5.4-3 -1.4-3.2 0 0C1.4 3.2 5.4 3 5.4 0" fill="none" stroke="url(#' + u + 'G)" stroke-width="1.3" stroke-linecap="round"/>')
      : (() => { const [x, y] = at(R_MID, a), k = pk++;
        glow += `<circle cx="${x}" cy="${y}" r="4.6" fill="#FFF1C4" opacity="${anim ? 0 : .35}">` + (anim ? `<animate attributeName="opacity" values="0;.85;0" dur="2.4s" begin="${n2(-(k % 2) * 1.2 - (k % 3) * 0.15)}s" repeatCount="indefinite"/>` : '') + '</circle>';
        return pearl(x, y, 2.4, u + 'P'); })();
  }
  // ประกายวิ้งในมงกุฎ (ไม่มีประกายนอกกรอบ) — บนมุกยอด หัวใจ อัญมณีฟ้า · พิกัดรวมเลื่อนมงกุฎ +2 แล้ว
  const GLINT = [[76.6, 13.4, 1.8], [93.6, 7.4, 1.8], [107.6, 7.4, 1.8], [124.6, 13.4, 1.8], [101.4, 29.6, 2], [84.4, 40.6, 1.4], [116.4, 40.6, 1.4]]
    .map(([x, y, sz], i) => ({ x, y, s: sz, f: '#FFFFFF', l: 'none', d: n2(2.2 + (i % 3) * 0.4), b: n2(-i * 0.67) }));
  // ผงทองดาว + มุกจิ๋ว ร่วงจากไหล่วง (ซ้าย 206–222° ขวา 318–334°) พุ่งออกข้างแล้วตกลง ไม่ผ่านหน้า ไม่ทับวง
  const DUST = [
    [208, -22, 56, 'star', 3.2, 5.2, 0], [216, -21, 58, 'pearl', 1.9, 6, -1.7], [221, -19, 52, 'star', 2.7, 5.6, -3.1], [212, -24, 60, 'star', 2.3, 6.4, -4.3], [218, -20, 54, 'pearl', 1.6, 5, -2.4],
    [332, 22, 56, 'star', 3.2, 5.4, -0.9], [324, 21, 58, 'pearl', 1.9, 6.2, -2.8], [319, 19, 52, 'star', 2.7, 5.2, -4], [328, 24, 60, 'star', 2.3, 6, -1.4], [322, 20, 54, 'pearl', 1.6, 5.6, -3.6],
  ].map(([a, dx, dy, k, sz, d, b]) => ({ a, r: 81.5, dx, dy, k, s: sz, d, b }));

  return svgWrap('กรอบโปรไฟล์ลูกคุณหนูจอมซน',
    `<linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E7FE0"/><stop offset=".5" stop-color="#2E45A8"/><stop offset="1" stop-color="#18256A"/></linearGradient>
    <radialGradient id="${u}v" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#F0607E"/><stop offset=".55" stop-color="#B8183F"/><stop offset="1" stop-color="#6E0A24"/></radialGradient>
    <radialGradient id="${u}h" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FF9AAE"/><stop offset=".5" stop-color="#E03458"/><stop offset="1" stop-color="#8E0F2E"/></radialGradient>
    <radialGradient id="${u}b" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#BFE0FF"/><stop offset=".45" stop-color="#4A8BEA"/><stop offset="1" stop-color="#1D3F96"/></radialGradient>
    ${goldDefs(u)}<clipPath id="${u}K"><path d="${CROWN}"/></clipPath>`,
    `${ring(u, 'r', '#121A4A', `<circle cx="${C}" cy="${C}" r="${R_OUT - 1.4}" fill="none" stroke="url(#${u}G)" stroke-width="2.4"/><circle cx="${C}" cy="${C}" r="${R_IN + 1.3}" fill="none" stroke="url(#${u}G)" stroke-width="2"/>${glow}${deco}`)}
    ${halo(`<g transform="translate(0 2)"><path d="${CAP}"/><path d="${CROWN}"/><path d="${BAND}"/>${[[76, 11], [93, 5], [107, 5], [124, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`)}
    <g transform="translate(0 2)"><path d="${CAP}" fill="url(#${u}v)" stroke="#5E0A20" stroke-width="1.4"/>
    <path d="${CROWN}" fill="url(#${u}G)" stroke="${GD}" stroke-width="1.5" stroke-linejoin="round"/>
    <g clip-path="url(#${u}K)"><path d="M74 35L76 13L86 25Z M93 7L100 21L90 37Z M107 7L114 25L110 37Z" fill="#FFFFFF" opacity=".22"/></g>
    <path d="${CROWN}" fill="none" stroke="${GD}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="${BAND}" fill="url(#${u}G)" stroke="${GD}" stroke-width="1.4" stroke-linejoin="round"/>
    ${gem(84, 38.4, 2.4, u + 'b', GD)}${gem(116, 38.4, 2.4, u + 'b', GD)}${gem(92, 39.6, 1.9, u + 'h', GD)}${gem(108, 39.6, 1.9, u + 'h', GD)}
    <path d="${heart(100, 40, 3.6)}" fill="url(#${u}h)" stroke="${GD}" stroke-width=".8"/>
    ${[[76, 11], [93, 5], [107, 5], [124, 11]].map(([x, y]) => pearl(x, y, 3.3, u + 'P')).join('')}
    <path d="${heart(100, 28, 4.2)}" fill="url(#${u}h)" stroke="${GD}" stroke-width=".9"/></g>
    ${twinkle(GLINT, anim)}
    ${goldFall(DUST, anim, u + 'P')}`);
}

// ══ พี่ชาวี ══
// วงดำเงาขลิบทองสองเส้น จุดทองเรียงรอบวง · หมุดเพชรมีรัศมีทองอาร์ตเดโค 4 มุม
// แว่นกันแดดใหญ่เกาะกลางวงด้านบน (ผู้ใช้ 9 ธ.ค. 2026: ข้างบนเป็นแว่นอย่างเดียว — เอาโบว์ออก) · ประกายวิ้งในเพชร/เลนส์
// เศษเพชร + กากเพชรทองร่วงจากไหล่วง (ผู้ใช้ 9 ธ.ค. 2026 แนวเดียวกับกรอบอื่น — เอาป้าย VIP แฟลช ประกายนอกออก)
export function chaweeFrameSvg({ anim = true } = {}) {
  const u = 'pf' + (++seq).toString(36);
  const GD = '#6E4A12';
  const dots = Array.from({ length: 24 }, (_, i) => i * 15).filter((a) => a % 45 !== 0 && !(a > 250 && a < 290))
    .map((a) => { const [x, y] = at(R_MID, a); return `<circle cx="${x}" cy="${y}" r="1.1"/>`; }).join('');
  const stud = (a) => {
    const [x, y] = at(R_MID, a);
    const rays = [-9, 0, 9].map((d) => { const [x0, y0] = at(80.5, a + d), [x1, y1] = at(d ? 86 : 88, a + d); return `M${x0} ${y0}L${x1} ${y1}`; }).join('');
    return `<path d="${rays}" stroke="url(#${u}G)" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M${x} ${n2(y - 6)}L${n2(x + 6)} ${y}L${x} ${n2(y + 6)}L${n2(x - 6)} ${y}Z" fill="url(#${u}G)" stroke="${GD}" stroke-width=".8"/>
      <path d="M${x} ${n2(y - 3)}L${n2(x + 3)} ${y}L${x} ${n2(y + 3)}L${n2(x - 3)} ${y}Z" fill="#EAF3FF" stroke="${GD}" stroke-width=".5"/>`;
  };
  // แว่นกันแดด (ท้องถิ่น กลาง 0,0) เกาะกลางวงด้านบน ตั้งตรง
  const SHADES = '<path d="M-18-6Q-18-9-15-9L15-9Q18-9 18-6L17-2Q16 6 9.5 6L6 6Q1.8 6 1.2 1L0-1.6L-1.2 1Q-1.8 6-6 6L-9.5 6Q-16 6-17-2Z"/>';
  const shadesAt = 'translate(100 22) scale(1.7)';
  // ประกายวิ้งจากข้างใน: เพชรหมุด 4 มุม · เลนส์แว่น (พิกัดท้องถิ่นของแว่น)
  const GLINT = [45, 135, 225, 315].map((a) => [...at(R_MID, a), 1.8])
    .map(([x, y, sz], i) => ({ x, y, s: sz, f: '#FFFFFF', l: 'none', d: n2(2.2 + (i % 3) * 0.45), b: n2(-i * 0.71) }));
  const LENS = [[-7, 1.4, 2.4], [11.5, 1.4, 2.4]].map(([x, y, sz], i) => ({ x, y, s: sz, f: '#FFFFFF', l: 'none', d: 2.8, b: n2(-0.5 - i * 1.4) }));
  // เศษเพชร + กากเพชรทอง ร่วงจากไหล่วง (ซ้าย 204–221° · ขวา 319–336° สมมาตร) พุ่งออกข้างแล้วตกลง ไม่ทับวง ไม่ผ่านหน้า
  const DUST = [
    [204, -22, 56, 'gem', 3.4, 5.2, 0], [212, -21, 58, 'chip', 2.2, 5.8, -1.6], [218, -19, 52, 'gem', 2.6, 5.6, -3], [208, -24, 60, 'chip', 1.8, 6.4, -4.2], [221, -20, 54, 'gem', 2.2, 5, -2.3],
    [336, 22, 56, 'gem', 3.4, 5.4, -0.8], [328, 21, 58, 'chip', 2.2, 6.2, -2.7], [322, 19, 52, 'gem', 2.6, 5.2, -3.9], [332, 24, 60, 'chip', 1.8, 6, -1.3], [319, 20, 54, 'gem', 2.2, 5.6, -3.5],
  ].map(([a, dx, dy, k, sz, d, b]) => ({ a, r: 81.5, dx, dy, k, s: sz, d, b }));

  return svgWrap('กรอบโปรไฟล์พี่ชาวี',
    `<linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A4E5E"/><stop offset=".5" stop-color="#22242D"/><stop offset="1" stop-color="#0C0C11"/></linearGradient>
    <linearGradient id="${u}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3D4A"/><stop offset="1" stop-color="#0B0B10"/></linearGradient>
    ${goldDefs(u)}`,
    `${ring(u, 'r', '#05050A', `<circle cx="${C}" cy="${C}" r="${R_OUT - 3}" fill="none" stroke="url(#${u}G)" stroke-width="1.6"/><circle cx="${C}" cy="${C}" r="${R_IN + 3}" fill="none" stroke="url(#${u}G)" stroke-width="1.6"/>
      <g fill="url(#${u}G)">${dots}</g>`)}
    ${[45, 135, 225, 315].map(stud).join('')}
    ${halo(`<g transform="${shadesAt}">${SHADES}</g>`)}
    <g transform="${shadesAt}" stroke="#E2B858" stroke-width=".85" stroke-linejoin="round" fill="url(#${u}k)">${SHADES}</g>
    <g transform="${shadesAt}"><path d="M-15.6-6L15.6-6" stroke="url(#${u}G)" stroke-width="1.8" stroke-linecap="round"/><path d="M-12.6-2.6L-8.4-2.6M5.2-2.6L9.4-2.6" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" opacity=".7"/></g>
    ${twinkle(GLINT, anim)}<g transform="${shadesAt}">${twinkle(LENS, anim)}</g>
    ${goldFall(DUST, anim, u + 'G')}`);
}

/** กรอบตามตู้ (id ตู้ = id สกิน S) */
export const PROFILE_FRAMES = { sweet: sweetFrameSvg, princess: snowFrameSvg, noble: nobleFrameSvg, chawee: chaweeFrameSvg };
