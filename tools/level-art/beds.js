// tools/level-art/beds.js — ต้นฉบับภาพ (เกมใช้ public/level/bed-*.webp · แก้แล้วรัน node tools/bake-level-art.mjs)
// ══ ที่นอนน้อง = แท่นของแต่ละเลเวล (เนื้อวุ้นแก้วใส · อัปเกรด 16 ธ.ค. 2026) ══
// จุด (0,0) = จุดที่น้องยืน/กล่องวาง · ดาวเลขเลเวลอยู่ที่ (0, STAR_DY)
//   ทรงหลักตามแบบสี่ทรง: ear (หูแมว) · round (กลมลายหัวใจ) · square (เหลี่ยม) · sofa (โซฟา) — เปลี่ยนสี/ลายตามธีมได้
//   ทรงพิเศษของธีมอื่น: daisy basket cloud sun moon star planet
import { kit, mx, P, L, E, G, W, PAT, at, heart, star5, spark } from './kit.js';
import { BED_BOX } from '../../src/level-road/art.js';

const SH = '#4A2A7C';


// ══ 1: ที่นอนหูแมว (แบบเลเวล 1) ══
function bedEar(c) {
  const K = kit();
  const ear = (s) => {
    const X = (v) => v * s;
    const d = `M${X(-166)} 8C${X(-172)}-28 ${X(-168)}-62 ${X(-158)}-76 ${X(-151)}-85 ${X(-141)}-82 ${X(-132)}-74 ${X(-112)}-58 ${X(-92)}-42 ${X(-76)}-24L${X(-100)} 14Z`;
    const i = `M${X(-153)}-10C${X(-156)}-32 ${X(-154)}-52 ${X(-149)}-60 ${X(-145)}-65 ${X(-140)}-62 ${X(-135)}-57 ${X(-122)}-46 ${X(-110)}-36 ${X(-102)}-26Z`;
    return K.jelly(d, c, { w: 22, sink: [X(-128), -18, 40, 34] }) + P(i, K.lin([[0, c.innerDk], [1, mx(c.inner, c.innerDk, 0.35)]]), 'opacity=".9"') + K.gloss(`M${X(-158)}-40C${X(-158)}-58 ${X(-154)}-70 ${X(-149)}-74 ${X(-146)}-72 ${X(-150)}-62 ${X(-152)}-40Z`, 0.9, 0.2);
  };
  const back = 'M-178 20C-178-20-104-44 0-44S178-20 178 20 104 92 0 92-178 60-178 20Z';
  const hole = 'M-136-2C-136-24-76-34 0-34S136-24 136-2C136 26 76 42 0 42S-136 26-136-2Z';
  const lip = 'M-181 20C-181 4-168-12-148-18-138-21-134-12-133-3-130 20-74 35 0 35S130 20 133-3C134-12 138-21 148-18 168-12 181 4 181 20 181 72 106 106 0 106S-181 72-181 20Z';
  const H = K.shape(hole);
  return K.done(BED_BOX, ear(-1) + ear(1)
    + K.jelly(back, c, { w: 30, sink: [0, 10, 170, 40] })
    // ด้านใน: ผนังลึก → เบาะฟู
    + P(hole, K.lin([[0, c.innerDk], [1, c.inner]])) + K.edge(H, mx(c.innerDk, '#8A3A8A', 0.3), 20, 0.5, 0, 7)
    + K.fluff(0, 8, 118, 31, c, { body: PAT.paw(-74, 10, 1, -14, c.innerDk) + PAT.paw(74, 10, 1, 14, c.innerDk) })
    // ขอบหน้าอ้วนใส
    + K.jelly(lip, c, {
      a: 0.9, w: 34, sink: [0, 84, 150, 32],
      body: [[-146, 40, 1.15, -18], [-104, 64, 1.35, -10], [-62, 78, 1, -4], [62, 78, 1, 4], [104, 64, 1.35, 10], [146, 40, 1.15, 18]].map((m) => K.candy(c.pat || 'paw', ...m, c.patCol)).join(''),
    })
    + K.gloss('M-166 12C-160-2-150-9-143-10-141 8-128 24-96 34-62 44-30 47 0 47 34 47 66 44 98 34 112 30 122 24 128 18 120 38 72 55 0 55-82 55-150 40-166 12Z', 0.85, 0.3)
    + spark(-150, -2, 0.9) + spark(152, 6, 0.7) + spark(128, 84, 0.6, 0.9));
}

// ══ 2: ที่นอนกลมลายหัวใจ (แบบเลเวล 2) — ชามวุ้นใสมีหัวใจลอยอยู่ข้างใน ══
function bedRound(c) {
  const K = kit();
  const out = 'M-162-44C-154-78-78-96 0-96S154-78 162-44C170-14 170 24 158 54 142 88 80 106 0 106S-142 88-158 54C-170 24-170-14-162-44Z';
  const hole = 'M-118-40C-120-62-62-74 0-74S120-62 118-40C116-2 98 26 60 33 30 38-30 38-60 33-98 26-116-2-118-40Z';
  const H = K.shape(hole), pat = c.pat || 'heart';
  const list = [[-142, -10, 1.15, -12], [-126, 28, 1.5, 10], [-140, 60, 0.95, -8], [-92, 56, 1.15, -12], [-104, 84, 1, 10], [-58, 72, 1.35, 6], [-134, -50, 0.9, 12], [142, -10, 1.15, 12], [126, 28, 1.5, -10], [140, 60, 0.95, 8], [92, 56, 1.15, 12], [104, 84, 1, -10], [58, 72, 1.35, -6], [134, -50, 0.9, -12], [-76, -82, 0.75, 8], [76, -82, 0.75, -8]];
  return K.done(BED_BOX, K.jelly(out, c, { a: 0.86, w: 40, sink: [0, 88, 150, 40], body: K.glow(-118, 8, 60, 70, c.tint, 0.5) + K.glow(118, 8, 60, 70, c.tint, 0.5) + list.map((m) => K.candy(pat, ...m, c.patCol)).join('') })
    // ขอบหลุมมนหนา
    + L(hole, mx(c.top, W, 0.5), 17, 'opacity=".9"') + L(hole, c.deep, 5, 'opacity=".4"')
    + P(hole, K.lin([[0, mx(c.cushLn, c.cush, 0.35)], [0.5, mx(c.cushLn, c.cush, 0.7)], [1, c.cush]])) + K.edge(H, c.cushLn, 24, 0.5, 0, 8)
    + K.inside(H, K.fluff(0, 6, 100, 30, c, { n: 18, body: [[-62, 0, 5], [-34, -10, 4.4], [-36, 13, 5], [0, -14, 4.4], [0, 4, 5], [34, -10, 4.4], [36, 13, 5], [62, 0, 5]].map(([x, y, r]) => E(x, y, r, r * 0.8, c.cushDot)).join('') }))
    + K.gloss('M-150-36C-142-62-100-78-52-84-76-74-120-62-130-34-138-10-134 14-128 30-146 14-158-12-150-36Z', 0.9, 0.12)
    + K.gloss('M-84 48C-50 56 50 56 84 48 60 62 30 65 0 65S-60 62-84 48Z', 0.8, 0.15)
    + spark(150, -42, 0.9) + spark(-118, 74, 0.6, 0.9) + spark(96, 34, 0.5, 0.9));
}

// ══ 3: ที่นอนเหลี่ยมมุมมน (แบบเลเวล 3) — หมอนข้างวุ้นสี่ท่อนล้อมเบาะ เย็บกระดุมทอง ══
function bedSquare(c) {
  const K = kit();
  const backD = 'M-178-34C-172-58-128-68-84-84-56-94-18-96 18-92 70-87 128-78 172-58 192-48 196-30 178-18L120 2-120-2Z';
  const left = 'M-192-22C-192-46-170-54-150-46-84-20-10-4 60 8 84 12 92 26 91 48 90 78 88 96 70 103 60 107 50 105 40 102-20 88-100 70-158 52-184 43-192 18-192-22Z';
  const right = 'M64 30C64 14 78 8 92 2 116-8 140-24 158-38 176-50 197-42 198-16 199 14 194 30 176 42 148 62 116 84 88 98 70 106 62 94 62 70Z';
  const bed = 'M-150-26C-118-52-74-66-18-68 46-68 112-52 148-30 128-8 96 14 70 22 0 16-96 0-150-26Z';
  const pat = c.pat || 'heart';
  const mk = (list) => list.map((m) => K.candy(pat, ...m, c.patCol)).join('');
  const stud = (x, y, r) => `<circle cx="${x}" cy="${y + 1.6}" r="${r + 1.4}" fill="${c.deep}" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${K.gold()}"/>` + E(x - r * 0.3, y - r * 0.35, r * 0.34, r * 0.24, W);
  return K.done(BED_BOX, K.jelly(backD, c, { w: 24, sink: [0, -56, 140, 22], body: mk([[-118, -58, 0.95, -14], [-66, -78, 0.9, 8], [0, -82, 0.95, 0], [70, -76, 0.9, 10], [128, -60, 0.95, 14]]) })
    + K.gloss('M-150-52C-116-66-80-82-50-87-20-90 20-88 40-85 0-82-60-76-100-60-120-52-140-46-150-52Z', 0.85, 0.15)
    + K.plush(bed, c, { w: 24, dy: 5, shade: [-10, -62, 150, 22], lit: [6, -20, 96, 26], body: L('M-70-60C-60-38-50-16-36 8', c.cushDk, 3, 'opacity=".8"') + L('M26-67C40-46 52-18 60 16', c.cushDk, 3, 'opacity=".8"') + L('M-128-42C-60-28 30-18 112-8', c.cushDk, 3, 'opacity=".8"') + E(-54, -28, 4.5, 3.4, c.cushLn, 'opacity=".5"') + E(43, -18, 4.5, 3.4, c.cushLn, 'opacity=".5"') })
    + K.jelly(right, { ...c, top: mx(c.top, c.mid, 0.6), lite: c.top }, { w: 30, sink: [132, 52, 70, 40], body: mk([[112, 26, 1.05, 10], [152, 4, 1.15, 14], [108, 66, 1.25, -8], [154, 36, 0.95, 8], [180, -6, 0.9, 0]]) })
    + K.gloss('M84 20C116 8 144-12 164-28 176-36 186-30 187-18 166-4 124 24 94 34 82 36 78 24 84 20Z', 0.75, 0.12)
    + K.jelly(left, c, { w: 34, sink: [-40, 74, 130, 34], body: mk([[-162, 6, 1.2, -12], [-118, 30, 1.05, 10], [-122, -4, 0.9, 6], [-72, 22, 1.2, -8], [-80, 56, 1, 8], [-26, 40, 1.05, 10], [34, 58, 1.2, -10], [66, 80, 0.9, 6], [58, 34, 0.85, 8]]) })
    + K.gloss('M-182-22C-181-38-166-42-150-35-90-12-14 4 56 16 74 19 80 26 81 36 20 28-80 12-142-12-160-18-174-8-178 8-182-2-182-12-182-22Z', 0.9, 0.2)
    + stud(-178, -22, 6.5) + stud(77, 26, 7) + stud(181, -24, 6.5)
    + spark(-146, -18, 0.9) + spark(172, -22, 0.7) + spark(-20, 14, 0.55, 0.9));
}

// ══ 4: โซฟาเบาะพอง (แบบเลเวล 4) — พนักบุกระดุม + ขอบทอง ══
function bedSofa(c) {
  const K = kit();
  const back = 'M-172 20C-176-48-150-98-96-106-40-114 40-114 96-106 150-98 176-48 172 20Z';
  const inside = 'M-146 8C-148-44-126-78-88-84-40-91 40-91 88-84 126-78 148-44 146 8Z';
  const lip = 'M-178 22C-180 2-166-10-148-8-130-6-126 8-106 14-44 30 44 30 106 14 126 8 130-6 148-8 166-10 180 2 178 22 176 70 140 100 94 102L-94 102C-140 100-176 70-178 22Z';
  const I = K.shape(inside);
  const tuft = [[-92, -52], [-46, -60], [0, -62], [46, -60], [92, -52], [-70, -28], [-23, -33], [23, -33], [70, -28]];
  const net = [[0, 5], [5, 1], [1, 6], [6, 2], [2, 7], [7, 3], [3, 8], [8, 4]].map(([a, b]) => L(`M${tuft[a]}Q${(tuft[a][0] + tuft[b][0]) / 2} ${(tuft[a][1] + tuft[b][1]) / 2 + 3} ${tuft[b]}`, c.fold, 2.4, 'opacity=".5"')).join('')
    + [[0, -1], [1, -0.4], [2, 0], [3, 0.4], [4, 1]].map(([i, s]) => L(`M${tuft[i]}L${tuft[i][0] + s * 20} -92`, c.fold, 2.4, 'opacity=".45"')).join('') + L(`M${tuft[0]}L-146-20`, c.fold, 2.4, 'opacity=".4"') + L(`M${tuft[4]}L146-20`, c.fold, 2.4, 'opacity=".4"');
  const pad = (d, o) => K.plush(d, c, o);
  return K.done(BED_BOX, K.jelly(back, c, { w: 28, sink: [0, -100, 110, 18] })
    + L(inside, K.gold(), 5.4) + P(inside, K.lin([[0, c.deep2], [1, c.deep]])) + K.edge(I, c.fold, 26, 0.55, 0, 6)
    + K.inside(I, tuft.map(([x, y]) => K.glow(x + 23, y - 6, 24, 17, mx(c.top, W, 0.3), 0.6)).join('') + net + tuft.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${K.gold()}"/>` + E(x - 1.2, y - 1.5, 1.4, 1, W)).join(''))
    // เบาะพองสามช่อง
    + [-1, 1].map((s) => pad(`M${s * 36} 2C${s * 34}-20 ${s * 46}-28 ${s * 78}-27 ${s * 112}-26 ${s * 130}-14 ${s * 130} 6 ${s * 126} 26 ${s * 80} 36 ${s * 48} 34 ${s * 38} 30 ${s * 36} 18 ${s * 36} 2Z`, { w: 15, lit: [s * 80, -6, 40, 17], shade: [s * 84, -30, 54, 12] })).join('')
    + pad('M-44 4C-46-22-30-28 0-28S46-22 44 4C42 28 30 37 0 37S-42 28-44 4Z', { w: 15, lit: [0, -4, 34, 18] })
    // ขอบหน้าอ้วนใส + กุ๊นทอง
    + K.jelly(lip, c, { a: 0.9, w: 34, sink: [0, 78, 150, 34], body: (c.pat ? [[-146, 34, 1.2, -12], [-104, 54, 1.4, 8], [-62, 66, 1.05, -8], [62, 66, 1.05, 8], [104, 54, 1.4, -8], [146, 34, 1.2, 12]].map((m) => K.candy(c.pat, ...m, c.patCol)).join('') : '') })
    + K.gloss('M-168 18C-168 4-158-2-148-1-134 2-130 16-108 24-46 42 46 42 110 23 120 20 126 14 132 8 128 28 108 36 88 41 36 52-40 52-96 40-124 34-140 22-150 12-160 10-166 12-168 18Z', 0.85, 0.22)
    + L('M-172 46C-154 80-122 89-92 90L92 90C122 89 154 80 172 46', K.gold(), 3.6) + [[-160, 64], [-139, 80], [-112, 88], [112, 88], [139, 80], [160, 64]].map(([x, y]) => K.pearl(x, y, 5)).join('')
    + spark(-128, -86, 0.9) + spark(150, 2, 0.8) + spark(-156, 4, 0.55, 0.9));
}

// ══ ดอกเดซี่ยักษ์ (ทุ่งดอกไม้) ══
function bedDaisy(c) {
  const K = kit(), n = 13;
  const petalFill = K.lin([[0, mx(c.mid, c.deep, 0.35)], [0.42, c.mid], [0.75, c.top], [1, W]], 0, 0, 1, 0);
  const petal = (a, dy, under) => {   // กลีบวางเป็นวงรี มองเฉียงจากด้านบน (วาดในแกนของกลีบเอง → แสงไล่จากโคนไปปลาย)
    const cs = Math.cos(a), sn = Math.sin(a), ang = Math.atan2(sn * 0.5, cs) * 180 / Math.PI, len = 178 - (sn < 0 ? 58 : 74) * Math.pow(Math.abs(sn), 1.4), w = 24 + 12 * Math.abs(sn);
    const d = `M34 0C60 ${-w * 0.9} ${len - 46} ${-w * 1.16} ${len - 12} ${-w * 0.6} ${len + 4} ${-w * 0.3} ${len + 4} ${w * 0.3} ${len - 12} ${w * 0.6} ${len - 46} ${w * 1.16} 60 ${w * 0.9} 34 0Z`;
    const more = `transform="translate(0 ${dy - 4}) rotate(${ang.toFixed(1)})"`;
    if (under) return P(d, c.deep, more);
    return G(more, P(d, petalFill) + L(`M60 0L${(len - 34).toFixed(1)} 0`, c.deep, 2.4, 'opacity=".3"') + L(`M60 ${(w * 0.2).toFixed(1)}L${(len - 46).toFixed(1)} ${(w * 0.4).toFixed(1)}`, c.deep, 2, 'opacity=".22"') + L(`M60 ${(-w * 0.2).toFixed(1)}L${(len - 46).toFixed(1)} ${(-w * 0.4).toFixed(1)}`, c.deep, 2, 'opacity=".22"') + L(`M${len - 22} ${-w * 0.52}C${len - 8} ${-w * 0.34} ${len - 5} ${-w * 0.1} ${len - 6} ${w * 0.14}`, W, 3, 'opacity=".95"'));
  };
  const ord = Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2 + 0.12).sort((a, b) => Math.sin(a) - Math.sin(b));
  const leaf = (s) => { const d = `M${s * 50} 62C${s * 104} 60 ${s * 160} 84 ${s * 204} 62 ${s * 200} 108 ${s * 130} 124 ${s * 76} 106 ${s * 48} 96 ${s * 36} 80 ${s * 50} 62Z`; return K.jelly(d, { top: c.leaf, mid: mx(c.leaf, c.leafDk, 0.5), deep: c.leafDk }, { w: 18, sink: [s * 130, 98, 60, 16] }) + L(`M${s * 66} 84C${s * 106} 98 ${s * 150} 98 ${s * 186} 80`, W, 2.4, 'opacity=".55"'); };
  const eye = 'M-104 4C-104-24-58-38 0-38S104-24 104 4 58 48 0 48-104 32-104 4Z';
  const dots = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 8 + r * 5; i++) { const a = i / (8 + r * 5) * Math.PI * 2 + r * 0.4, k = 0.26 + r * 0.2; dots.push([Math.cos(a) * 100 * k, 2 + Math.sin(a) * 38 * k, r]); }
  return K.done(BED_BOX, leaf(-1) + leaf(1)
    + ord.map((a) => petal(a, 20, true)).join('') + ord.map((a) => petal(a, 8)).join('')
    + K.glow(0, 22, 128, 54, c.deep, 0.7)
    + P('M-104 8C-104 36-58 58 0 58S104 36 104 8Z', c.eyeDk) + K.jelly(eye, { top: c.eye, mid: mx(c.eye, c.eyeDk, 0.6), deep: c.eyeDk, lite: c.eye2 }, { a: 1, w: 24, sink: [0, 8, 70, 24], body: dots.map(([x, y, r]) => E(x, y + 1.4, 4, 2.8, c.eyeDk, 'opacity=".55"') + E(x, y, 3.4, 2.4, r % 2 ? '#FFF3B4' : '#FFE27A')).join('') })
    + K.gloss('M-84-8C-74-26-40-32-8-32-30-26-56-18-70 4-80 4-86 0-84-8Z', 0.85, 0.1)
    + K.pearl(-150, 40, 5) + K.pearl(142, -12, 4.4) + K.pearl(40, 84, 4.6) + spark(-104, -34, 0.9) + spark(154, 26, 0.8) + spark(-60, 80, 0.6));
}

// ══ ตะกร้าสานดอกไม้ ══
function bedBasket(c) {
  const K = kit();
  const body = 'M-160-16C-156 44-134 88-104 98-60 108 60 108 104 98 134 88 156 44 160-16Z', B = K.shape(body);
  const w1 = K.lin([[0, mx(c.w1, W, 0.5)], [0.5, c.w1], [1, c.w2]]), w2 = K.lin([[0, mx(c.w2, W, 0.35)], [0.5, c.w2], [1, mx(c.w2, c.deep, 0.5)]]);
  let weave = '';
  for (let r = 0; r < 6; r++) for (let i = -7; i <= 7; i++) { const x = i * 25 + (r % 2 ? 12.5 : 0), y = 6 + r * 17; weave += `<rect x="${x - 13.5}" y="${y}" width="27" height="15" rx="7.5" fill="${(i + r) % 2 ? w2 : w1}"/><path d="M${x - 8} ${y + 4.4}h14" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`; }
  const leaf = (x, y, r, s = 1) => `<g ${at(x, y, s, r)}><path d="M0 0C8-14 26-14 36-2 24 10 8 9 0 0Z" fill="${K.lin([[0, mx(c.leaf, W, 0.4)], [1, mx(c.leaf, '#2E8A62', 0.35)]])}"/><path d="M6-1C14-3 22-3 30-2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></g>`;
  const bloom = (x, y, s, col) => `<g ${at(x, y, s, x)}>${[0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><ellipse cx="0" cy="-6.2" rx="5" ry="6" fill="${mx(col, '#B04A90', 0.28)}"/><ellipse cx="-.3" cy="-6.7" rx="4.4" ry="5.3" fill="${col}"/><ellipse cx="-1.2" cy="-8.8" rx="1.7" ry="1.3" fill="#FFFFFF" opacity=".85"/></g>`).join('')}<circle r="3.5" fill="#F2A93C"/><circle cy="-.5" r="2.9" fill="#FFE486"/></g>`;
  const rimO = 'M-174-18C-174-48-96-68 0-68S174-48 174-18 96 36 0 36-174 14-174-18Z', rimI = 'M-146-20C-146-42-82-54 0-54S146-42 146-20 82 20 0 20-146 4-146-20Z', I = K.shape(rimI);
  return K.done(BED_BOX, P(body, c.deep) + K.inside(B, weave) + K.edge(B, c.deep, 40, 0.55, 0, -6) + K.inside(B, K.glow(0, 36, 170, 16, c.deep, 0.6) + K.glow(-60, 74, 80, 34, '#FFF2D0', 0.5) + K.glow(70, 78, 70, 28, '#FFF2D0', 0.4))
    + K.jelly(rimO, { top: c.w1, mid: c.w2, deep: c.deep }, { a: 1, w: 20, body: Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, x = Math.cos(a) * 160, y = -17 + Math.sin(a) * 43; return L(`M${(x - 6).toFixed(1)} ${(y - 7).toFixed(1)}L${(x + 6).toFixed(1)} ${(y + 7).toFixed(1)}`, c.deep, 3, 'opacity=".4"'); }).join('') })
    + P(rimI, c.cushDk) + K.edge(I, c.cushLn, 20, 0.6, 0, 7)
    + K.inside(I, K.plush('M-138-8C-138-32-78-42 0-42S138-32 138-8 78 30 0 30-138 16-138-8Z', c, { shade: [0, -46, 130, 20], lit: [0, -8, 90, 24], body: [-92, -46, 0, 46, 92].map((x) => heart(x, -8 + Math.abs(x) * -0.06, 0.85, 0, c.cushLn)).join('').replace(/<path /g, '<path opacity=".45" ') }))
    // ผ้าลูกไม้ห้อยขอบหน้า
    + G('opacity=".96"', Array.from({ length: 13 }, (_, i) => { const x = -144 + i * 24, y = 6 + Math.sqrt(Math.max(0, 1 - (x / 166) ** 2)) * 22; return E(x, y, 14.5, 12, K.lin([[0, W], [1, '#FFE0EE']])) + `<circle cx="${x}" cy="${(y + 5).toFixed(1)}" r="2.2" fill="${c.f1}" opacity=".8"/>`; }).join(''))
    + leaf(-154, 14, 155, 1.15) + leaf(-112, 32, 110) + leaf(-104, 30, 20) + leaf(112, 32, 70) + leaf(154, 14, 25, 1.15) + leaf(104, 30, 160)
    + [[-162, 2, 1.8, c.f1], [-130, 20, 2.3, c.f2], [-92, 34, 1.8, c.f3], [92, 34, 1.8, c.f2], [130, 20, 2.3, c.f1], [162, 2, 1.8, c.f3]].map((m) => bloom(...m)).join('')
    + K.pearl(-110, 10, 4.6) + K.pearl(112, 10, 4.6) + K.pearl(-70, 42, 4) + K.pearl(70, 42, 4) + spark(-120, -50, 0.9) + spark(140, -42, 0.75));
}

// ══ ก้อนเมฆ (ใส่หูแมว / โค้งรุ้งด้านหลัง ได้) ══
function bedCloud(c) {
  const K = kit();
  const out = 'M-120 94C-178 100-208 62-187 28-210 0-180-38-142-30-134-68-82-80-52-56-26-86 34-86 56-56 88-80 138-64 142-30 182-36 208 2 187 28 208 64 176 100 120 94 96 114 50 110 34 98 10 114-40 112-56 98-78 110-104 108-120 94Z';
  const ear = (s) => P(`M${s * 136}-26C${s * 144}-64 ${s * 138}-94 ${s * 124}-99 ${s * 110}-100 ${s * 84}-78 ${s * 70}-56Z`, K.lin([[0, W], [1, c.mid]])) + P(`M${s * 124}-42C${s * 128}-64 ${s * 125}-80 ${s * 118}-83 ${s * 110}-83 ${s * 98}-70 ${s * 90}-58Z`, K.lin([[0, c.ear], [1, mx(c.ear, W, 0.35)]]));
  const bow = !c.rainbow ? '' : K.glow(0, -10, 190, 170, W, 0.4) + G('opacity=".95"', ['#FF8FA8', '#FFBB78', '#FFF09A', '#9BEBBB', '#8FCFFF', '#C2A6FF'].map((col, i) => { const r = 160 - i * 13; return `<path d="M${-r} 10A${r} ${r + 12} 0 0 1 ${r} 10" fill="none" stroke="${col}" stroke-width="13.8"/>`; }).join('') + `<path d="M-163 4A163 175 0 0 1-30-159" fill="none" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity=".8"/><path d="M-134-30A134 146 0 0 1-60-116M112-50A134 146 0 0 1 128-22" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round" opacity=".6"/>`);
  const O = K.shape(out);
  const puffs = [[-20, -52, 46, 28], [36, -52, 44, 28], [-96, -26, 50, 36], [100, -26, 50, 36], [-152, 18, 52, 42], [154, 18, 52, 42], [-20, 70, 58, 30], [-100, 60, 60, 36], [60, 68, 60, 32], [126, 56, 54, 36]];
  const hole = 'M-124-8C-124-36-66-48 0-48S124-36 124-8 66 36 0 36-124 20-124-8Z', H = K.shape(hole);
  return K.done(BED_BOX, bow + (c.ears ? ear(-1) + ear(1) : '')
    + P(out, K.lin([[0, c.top, 0.98], [0.55, mx(c.top, c.mid, 0.5), 0.94], [1, c.mid, 0.94]])) + K.edge(O, c.deep, 40, 0.5, 0, -20)
    + K.inside(O, puffs.map(([x, y, rx, ry]) => K.glow(x + 4, y + 17, rx * 1.02, ry, c.deep, 0.42) + E(x, y - 3, rx * 0.95, ry * 0.95, K.rad([[0, W, 1], [0.42, W, 0.92], [0.76, W, 0.36], [1, W, 0]]))).join('') + K.glow(-80, 104, 60, 18, c.tint, 0.7) + K.glow(90, 102, 60, 18, c.tint, 0.7))
    + K.rim(O, 3, 1, 0.6)
    // หลุมนั่งขอบมน + เบาะวุ้นใสลายดาว
    + L(hole, W, 12, 'opacity=".95"') + P(hole, K.lin([[0, c.deep], [1, mx(c.deep, c.mid, 0.6)]])) + K.edge(H, mx(c.deep, SH, 0.18), 16, 0.4, 0, 6)
    + K.inside(H, K.jelly('M-114 0C-114-24-60-36 0-36S114-24 114 0 60 40 0 40-114 24-114 0Z', { top: c.cush, mid: c.cushDk, deep: mx(c.cushDk, c.deep, 0.6) }, { a: 1, w: 20, sink: [0, 16, 90, 18], body: [[-78, -4, 1.1, -10], [-38, 16, 1.2, 8], [0, -20, 0.95, 0], [40, 16, 1.2, -8], [78, -4, 1.1, 10]].map((m) => K.candy(c.pat || 'star', ...m, c.patCol)).join('') }) + K.gloss('M-92-12C-76-26-40-31-6-31-34-25-62-18-78-2-90-2-96-6-92-12Z', 0.9, 0.1))
    + K.pearl(-168, 62, 5) + K.pearl(-140, 82, 3.8) + K.pearl(168, 60, 5) + K.pearl(142, 82, 3.8) + spark(-150, -14, 1) + spark(156, -6, 0.8) + spark(-72, 88, 0.6, 1, c.tint) + spark(84, 66, 0.6));
}

// ══ พระอาทิตย์ (พระอาทิตย์ตก) ══
function bedSun(c) {
  const K = kit(), n = 14;
  const ray = K.lin([[0, mx(c.ray, c.deep, 0.4)], [0.4, c.ray], [1, '#FFF6CC']], 0, 0, 1, 0);
  const rays = (fill, hi) => Array.from({ length: n }, (_, i) => {
    const t = ((i + 0.5) / n) * Math.PI * 2, x = Math.cos(t) * 152, y = Math.sin(t) * 64 + 8, ang = Math.atan2(Math.sin(t) * 64, Math.cos(t) * 152) * 180 / Math.PI;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M-18-23C4-23 30-12 40-4 44-1 44 3 40 6 30 14 4 23-18 23Z" fill="${fill}"/>${hi ? '<path d="M6-14C16-11 26-7 34-2" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".85"/>' : ''}</g>`;
  }).join('');
  const body = 'M-156-2C-154-46-86-66 0-66S154-46 156-2C156 54 88 88 0 88S-156 54-156-2Z', hole = 'M-124-8C-122-38-64-50 0-50S122-38 124-8C122 22 64 36 0 36S-122 22-124-8Z', H = K.shape(hole);
  return K.done(BED_BOX, G('transform="translate(0 14)"', rays(c.deep)) + rays(ray, true) + K.glow(0, 12, 172, 92, c.deep, 0.5)
    + P('M-155 6C-154 62-86 102 0 102S154 62 155 6Z', c.deep) + K.jelly(body, c, { a: 0.96, w: 34, sink: [0, 70, 130, 26], body: [[-122, 34, 1.2, -14], [-86, 54, 1.4, -8], [-50, 66, 1, 4], [50, 66, 1, -4], [86, 54, 1.4, 8], [122, 34, 1.2, 14]].map((m) => K.candy('heart', ...m, c.patCol)).join('') })
    + L(hole, mx(c.top, W, 0.55), 10, 'opacity=".9"') + P(hole, mx(c.deep, c.mid, 0.4)) + K.edge(H, c.deep, 18, 0.5, 0, 7)
    + K.inside(H, K.fluff(0, 0, 106, 33, c, { body: PAT.sun(-68, 4, 1, 0, c.ray) + PAT.sun(68, 4, 1, 0, c.ray) }))
    + K.gloss('M-142-4C-138-30-108-46-72-54-98-40-128-26-128-2-126 18-104 36-76 46-112 40-142 22-142-4Z', 0.9, 0.2)
    + spark(-124, -30, 0.9) + spark(134, 16, 0.75) + spark(60, 80, 0.5));
}

// ══ พระจันทร์เสี้ยว (กลางคืน) ══
function bedMoon(c) {
  const K = kit();
  const out = 'M-198-80C-210 12-142 106 0 108 142 106 210 12 198-80 194-92 184-90 180-78 160-18 92 24 0 24S-160-18-180-78C-184-90-194-92-198-80Z', O = K.shape(out);
  const crater = (x, y, rx, ry) => E(x, y, rx, ry, c.deep, 'opacity=".42"') + E(x + 1, y + ry * 0.3, rx * 0.84, ry * 0.7, mx(c.mid, c.top, 0.4), 'opacity=".8"');
  return K.done(BED_BOX, K.jelly('M-122 0C-122-32-66-46 0-46S122-32 122 0 66 48 0 48-122 30-122 0Z', { top: c.cush, mid: c.cushDk, deep: mx(c.cushDk, SH, 0.35) }, { a: 0.94, w: 24, sink: [0, 8, 90, 20], body: [[-80, -8, 1.1, -10], [-40, -26, 0.95, 8], [0, -34, 0.8, 0], [40, -26, 0.95, -8], [80, -8, 1.1, 10], [-28, 4, 0.8, 0], [28, 4, 0.8, 10]].map((m) => K.candy('star', ...m, c.patCol)).join('') })
    + P(out, K.lin([[0, mx(c.top, W, 0.5)], [0.5, c.top], [1, c.mid]])) + K.edge(O, c.deep, 32, 0.5, 0, -14)
    + K.inside(O, K.glow(0, 88, 130, 26, '#FFF6CE', 0.95) + crater(-92, 72, 14, 9) + crater(96, 66, 17, 11) + crater(142, 22, 9, 7) + crater(-150, 8, 9, 8) + crater(-58, 92, 7, 4.6)) + K.edge(O, W, 12, 0.6, 0, 5, 5) + K.rim(O, 3)
    + K.gloss('M-190-62C-190-10-160 40-104 66-128 44-166 6-178-50-182-64-188-72-190-62Z', 0.95, 0.15)
    + [[-1, -116, 1.5], [1, -110, 1.3]].map(([s, y, k]) => L(`M${s * 189}-86V${y + 12}`, K.gold(), 2.6) + star5(s * 189, y, k + 0.35, s * 8, '#E9A63C') + star5(s * 189, y - 0.8, k, s * 8, c.patCol) + E(s * 189 - 4, y - 4, 2.4, 1.6, W)).join('')
    + K.pearl(-128, 46, 4.4) + K.pearl(124, 48, 4.4) + spark(-164, -30, 0.9) + spark(170, -14, 0.8) + spark(58, 84, 0.7));
}

// ══ เบาะดาว ══
function bedStar(c) {
  const K = kit();
  // ดาวห้าแฉกมุมมน มองเฉียง (บีบแนวตั้ง)
  const shape = (R, r, y0) => { const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q * 0.54 + y0]; }); const m = (p, q, k) => `${(p[0] + (q[0] - p[0]) * k).toFixed(1)} ${(p[1] + (q[1] - p[1]) * k).toFixed(1)}`; return pts.map((p, i) => `${i ? 'L' : 'M'}${m(p, pts[(i + 9) % 10], 0.4)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, pts[(i + 1) % 10], 0.4)}`).join('') + 'Z'; };
  const d = shape(216, 132, 2), hole = 'M-108-6C-106-34-56-46 0-46S106-34 108-6C106 20 56 32 0 32S-106 20-108-6Z', H = K.shape(hole);
  const D = K.shape(d);
  return K.done(BED_BOX, [24, 18, 12, 6].map((y, i) => G(`transform="translate(0 ${y})"`, `<use href="#${D.i}" fill="${mx(c.deep, c.mid, i * 0.22)}"/>`)).join('')
    + K.jelly(d, c, { a: 1, w: 34, sink: [0, 56, 110, 26], body: K.glow(-150, -26, 50, 26, W, 0.55) + K.glow(0, -84, 40, 24, W, 0.5) + [[-164, -26, 1.05, -8], [164, -26, 1.05, 8], [-92, 66, 1.2, -10], [92, 66, 1.2, 10], [-44, 54, 0.9, 6], [44, 54, 0.9, -6], [0, -86, 1, 0]].map((m) => K.candy('star', ...m, c.patCol || '#FFF8D0')).join('') })
    + L(hole, mx(c.top, W, 0.6), 10, 'opacity=".95"') + P(hole, c.deep) + K.edge(H, mx(c.deep, SH, 0.25), 16, 0.45, 0, 6)
    + K.inside(H, K.fluff(0, 0, 92, 30, c, { n: 18, body: star5(-62, 6, 0.9, -8, c.mid) + star5(62, 6, 0.9, 8, c.mid) }))
    + K.gloss('M-176-30C-158-37-126-38-104-40-114-34-122-28-126-20-146-20-168-22-176-30Z', 0.9, 0.2) + K.gloss('M112-34C134-38 160-36 174-32 162-25 142-25 124-23Z', 0.75, 0.1)
    + spark(-146, -2, 0.8) + spark(120, 34, 0.9) + spark(26, -70, 0.7));
}

// ══ ดาวเคราะห์มีวงแหวน ══
function bedPlanet(c) {
  const K = kit();
  const body = 'M-150-16C-150 58-88 108 0 108S150 58 150-16C138-46 74-60 0-60S-138-46-150-16Z', hole = 'M-124-14C-118-38-64-50 0-50S118-38 124-14C118 14 64 28 0 28S-118 14-124-14Z', H = K.shape(hole);
  const ring = K.lin([[0, '#8FE9F8'], [0.25, c.ring2], [0.5, '#FFF3B8'], [0.75, c.ring2], [1, c.ring]], 0, 0, 1, 0);
  return K.done(BED_BOX, `<path d="M-200 6A200 54 0 0 1 200 6" fill="none" stroke="${c.ring}" stroke-width="17" opacity=".75"/><path d="M-200 4A200 54 0 0 1 200 4" fill="none" stroke="#FFFFFF" stroke-width="3" opacity=".5"/>`
    + K.jelly(body, c, { a: 0.94, w: 40, sink: [30, 88, 100, 30], body: P('M-160 52C-80 82 80 82 160 52L160 72C80 100-80 100-160 72Z', c.deep, 'opacity=".45"') + P('M-160 24C-80 52 80 52 160 24L160 34C80 62-80 62-160 34Z', W, 'opacity=".4"') + K.glow(-92, 30, 56, 44, W, 0.5) + [[-112, 62, 1.1, -10], [-64, 86, 0.9, 8], [66, 84, 1, -8], [112, 60, 1.1, 12]].map((m) => K.candy('star', ...m, c.patCol)).join('') })
    + L(hole, mx(c.top, W, 0.5), 10, 'opacity=".9"') + P(hole, c.deep) + K.edge(H, SH, 18, 0.45, 0, 7)
    + K.inside(H, K.fluff(0, -7, 108, 30, c, { body: star5(-72, -2, 1, -8, c.cushDk) + star5(72, -2, 1, 8, c.cushDk) }))
    + `<path d="M-200 5A200 54 0 0 0 200 5" fill="none" stroke="${c.deep}" stroke-width="18" opacity=".35" transform="translate(0 6)"/><path d="M-200 5A200 54 0 0 0 200 5" fill="none" stroke="${ring}" stroke-width="17"/><path d="M-196 14C-168 44-90 54-20 54.4" fill="none" stroke="#FFFFFF" stroke-width="4.4" stroke-linecap="round" opacity=".9"/><path d="M60 61C120 56 176 42 198 18" fill="none" stroke="${c.deep}" stroke-width="2.6" stroke-linecap="round" opacity=".3"/>`
    + star5(-158, -66, 1.2, -10, c.patCol) + star5(166, -58, 1.45, 14, c.patCol) + K.pearl(186, -20, 5) + K.pearl(-184, -26, 4) + spark(-132, -8, 0.9) + spark(150, 46, 0.8));
}

const SHAPE = { ear: bedEar, round: bedRound, square: bedSquare, sofa: bedSofa, daisy: bedDaisy, basket: bedBasket, cloud: bedCloud, sun: bedSun, moon: bedMoon, star: bedStar, planet: bedPlanet };

/** ที่นอนสี่แบบของแต่ละธีม — เลเวลวนตามลำดับ (เลเวลแรกของธีม = ตัวแรก) */
export const BEDS = {
  room: [
    ['ear', { top: '#FFEFA0', mid: '#FFD27A', deep: '#EF9A4C', inner: '#FFDDE2', innerDk: '#F79CAE', cush: '#FFFDF4', cushDk: '#FFEBD2', cushLn: '#E79A86', patCol: '#FF9FB8' }],
    ['round', { top: '#FFDCC8', mid: '#FFBF9C', deep: '#FF8F63', tint: '#FFC49A', cush: '#FFFBEC', cushDk: '#FFEFCB', cushLn: '#F2A877', cushDot: '#FFD79A', patCol: '#FF7F9C' }],
    ['square', { top: '#FFB4C8', mid: '#FF86AC', deep: '#EC4C8C', cush: '#FFF3FB', cushDk: '#FFCFE6', cushLn: '#E267A6', pat: 'heart', patCol: '#FFF0F6' }],
    ['sofa', { top: '#F6B4EA', mid: '#E583D8', deep: '#BE56BC', deep2: '#D379CE', cush: '#FFF2FC', cushDk: '#FFCBF0', cushLn: '#B45CC0', fold: '#8E3A98', pat: 'paw', patCol: '#FFE1F7' }],
  ],
  flower: [
    ['daisy', { top: '#FFFFFF', mid: '#FFE3F1', deep: '#E59ACB', eye: '#FFD24E', eye2: '#FFF0A0', eyeDk: '#EE9A34', leaf: '#A8E89A', leafDk: '#4FAE76' }],
    ['basket', { top: '#F3CE9B', mid: '#DDA76C', deep: '#A9663A', w1: '#FFDFAE', w2: '#EDB377', cush: '#FFF8FC', cushDk: '#FFD3E6', cushLn: '#E87FAE', leaf: '#86D68C', f1: '#FF8FBA', f2: '#FFFFFF', f3: '#BC98FF' }],
    ['ear', { top: '#CFF5B8', mid: '#97DE97', deep: '#4DAF7E', inner: '#FFF2C6', innerDk: '#F5C06E', cush: '#FFFEF4', cushDk: '#FFF0CC', cushLn: '#DCA257', pat: 'flower', patCol: '#FFFFFF' }],
    ['round', { top: '#FFD2E6', mid: '#FFA9CF', deep: '#F56CA9', tint: '#FF9CCB', cush: '#FFFCEC', cushDk: '#FFF0C2', cushLn: '#EFA06E', cushDot: '#FFDD8C', pat: 'flower', patCol: '#FFFFFF' }],
  ],
  cloud: [
    ['cloud', { top: '#FFFFFF', mid: '#CFE2FF', deep: '#86AEF2', tint: '#FFC9E8', cush: '#CDE8FF', cushDk: '#8FC4FF', pat: 'star', patCol: '#FFE58C' }],
    ['square', { top: '#C2E4FF', mid: '#8CC2FB', deep: '#4B8BE4', cush: '#FAFDFF', cushDk: '#D3E8FF', cushLn: '#6FA2EA', pat: 'puff', patCol: '#FFFFFF' }],
    ['cloud', { ears: true, ear: '#FF9FC4', top: '#FFFAFD', mid: '#FAD2EA', deep: '#E08CCB', tint: '#C9B4FF', cush: '#FFD9EA', cushDk: '#FF9FC8', pat: 'heart', patCol: '#FFF4FA' }],
    ['sofa', { top: '#CFE3FF', mid: '#9CC0FA', deep: '#5F8CDC', deep2: '#82AAEC', cush: '#FFFFFF', cushDk: '#D8E8FF', cushLn: '#6E98E2', fold: '#3F68B8', pat: 'puff', patCol: '#FFFFFF' }],
  ],
  rainbow: [
    ['cloud', { rainbow: true, top: '#FFFFFF', mid: '#EBD2FF', deep: '#B78CF0', tint: '#FFB8E2', cush: '#FFDDF3', cushDk: '#FFA8DC', pat: 'heart', patCol: '#FFF6FC' }],
    ['sofa', { top: '#C3F8E6', mid: '#84E3CA', deep: '#3FB39C', deep2: '#66CDB7', cush: '#FFFBE4', cushDk: '#FFE9A4', cushLn: '#DDA14C', fold: '#1F8776', pat: 'star', patCol: '#FFF3A0' }],
    ['ear', { top: '#DFCBFF', mid: '#B893F8', deep: '#7B52D8', inner: '#D3FBF0', innerDk: '#74D8C6', cush: '#FFFDF6', cushDk: '#DDFBF2', cushLn: '#5FBFB0', pat: 'heart', patCol: '#FFB8E0' }],
    ['round', { top: '#FFE0F2', mid: '#E2CCFF', deep: '#C07CF0', tint: '#FFB4E2', cush: '#F6FFFC', cushDk: '#CFF6EA', cushLn: '#7CC9C4', cushDot: '#A6EBD8', pat: 'star', patCol: '#7FB4FF' }],
  ],
  sunset: [
    ['sun', { ray: '#FFD873', top: '#FFE08C', mid: '#FFAE58', deep: '#E8703E', cush: '#FFFAE8', cushDk: '#FFDDA8', cushLn: '#EC9348', patCol: '#FF7A66' }],
    ['sofa', { top: '#FFBFA4', mid: '#FF8C78', deep: '#D24E66', deep2: '#EA7480', cush: '#FFF3E0', cushDk: '#FFD2A4', cushLn: '#DE7648', fold: '#9C2E50', pat: 'sun', patCol: '#FFE79A' }],
    ['cloud', { top: '#FFF6E6', mid: '#FFC4A8', deep: '#F07E86', tint: '#FFD98A', cush: '#FFE3AE', cushDk: '#FFB46E', pat: 'sun', patCol: '#FFF6D2' }],
    ['round', { top: '#FFCDBA', mid: '#FF9CA6', deep: '#EC5C82', tint: '#FFB070', cush: '#FFFAE8', cushDk: '#FFE4B0', cushLn: '#EE9A5C', cushDot: '#FFCB7C', pat: 'sun', patCol: '#FFF2B0' }],
  ],
  night: [
    ['moon', { top: '#FFF0AE', mid: '#FFD27E', deep: '#E7954A', cush: '#C6B6FF', cushDk: '#8E78EC', patCol: '#FFF0A0' }],
    ['ear', { top: '#A79CF8', mid: '#7567DC', deep: '#4433A8', inner: '#FFE7BE', innerDk: '#F2AE66', cush: '#FFFAEA', cushDk: '#FFE6B8', cushLn: '#D08E4A', pat: 'star', patCol: '#FFEE9C' }],
    ['star', { top: '#FFE680', mid: '#FFC24E', deep: '#E58A30', cush: '#FFFCEC', cushDk: '#FFE4AA', cushLn: '#E29A3C', patCol: '#FFF9D6' }],
    ['planet', { top: '#C2AAFF', mid: '#8468E6', deep: '#4E36B4', cush: '#FFF0FA', cushDk: '#FFBDE6', cushLn: '#B45CB8', ring: '#7FDDF2', ring2: '#FFC4EC', patCol: '#FFF0A0' }],
  ],
};
/** วาดที่นอนทรงไหนก็ได้ด้วยสีของตัวเอง (หน้าอื่นยืมไปใช้ เช่นเบาะหูแมวสีฟ้าของหน้าเช็คอิน) */
export const bedOf = (shape, c) => SHAPE[shape](c);
/** เบาะหูแมวสีฟ้าของหน้าเช็คอินรายวัน (แบบผู้ใช้ 16 ธ.ค. "หน้าเช็ครายวันใหม่") */
export const DAILY_BED = ['ear', { top: '#C8EBFF', mid: '#7CC4FF', deep: '#3A84E4', inner: '#E8F5FF', innerDk: '#9CCBF2', cush: '#FFFFFF', cushDk: '#DCEEFF', cushLn: '#7AAEE4', pat: 'paw', patCol: '#FFFFFF' }];

const bedCache = new Map();
export function bedSvg(theme, i) {
  const list = BEDS[theme] || BEDS.room, k = ((i % list.length) + list.length) % list.length, key = theme + k;
  if (!bedCache.has(key)) bedCache.set(key, SHAPE[list[k][0]](list[k][1]));
  return bedCache.get(key);
}
