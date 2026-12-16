// tools/level-art/gifts.js — ต้นฉบับภาพ (เกมใช้ public/level/gift-*.webp · แก้แล้วรัน node tools/bake-level-art.mjs)
// ══ กล่องของขวัญของแต่ละเลเวล (กล่องวุ้นแก้ว + โบว์ซาติน + หัวใจอัญมณี · อัปเกรด 16 ธ.ค. 2026) ══
// มุมมองตามแบบ: กล่องหันมุมเข้าหาเรา ฝาครอบ โบว์ใหญ่ · จุด (0,0) = มุมล่างหน้าของกล่อง
import { kit, mx, P, L, E, G, W, spark, star5 } from './kit.js';
import { GIFT_BOX } from '../../src/level-road/art.js';

/** โบว์ชมพูของกล่องรางวัลใหญ่ (ค่าตั้งต้น) · โบว์ม่วงลาเวนเดอร์ใช้กับกล่องชมพู/พีช */
const BIG = { bow: '#FFE9F5', bowMid: '#FF8DC8', bowDk: '#D0408E', dot: '#FFF1A8', gem: '#9A6BFF', crown: true, royal: true, plain: true };
const LILAC_BOW = { bow: '#F6EEFF', bowMid: '#B98CFF', bowDk: '#7444D2' };
const bigs = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ['big-' + k, { ...BIG, ...v }]));

export const GIFTS = {
  pink: { top: '#FFB3D3', mid: '#FF74AC', deep: '#DB3580', bow: '#FFE9F5', bowMid: '#FFB9DC', bowDk: '#E0609F', dot: '#FFF0F8', gem: '#FF4F93' },
  mint: { top: '#D3FBE0', mid: '#8FE8BC', deep: '#36B088', bow: '#FFF3B4', bowMid: '#FFD35E', bowDk: '#E7932E', dot: '#FFF6C8', gem: '#FF6FA8' },
  peach: { top: '#FFDDB0', mid: '#FFAF6E', deep: '#EA7037', bow: '#FFD9F3', bowMid: '#F79AD8', bowDk: '#C9509F', dot: '#FFF3DC', gem: '#E0479A' },
  sky: { top: '#CBEAFF', mid: '#82C4FF', deep: '#3B82E2', bow: '#FFFBE0', bowMid: '#FFE27E', bowDk: '#E8A23A', dot: '#FFFFFF', gem: '#6C8BFF' },
  lilac: { top: '#E7D6FF', mid: '#B894FA', deep: '#7C4AD8', bow: '#E4FFF5', bowMid: '#92E8CF', bowDk: '#37A592', dot: '#FFF3C4', gem: '#B45CF0' },
  // รางวัลใหญ่ (เลเวลที่ได้สกิลพุงอิ่ม 10 20 … 60): กล่องม่วงราชวัง โบว์ทอง มงกุฎบนปม · หน้ารางวัลขยายใหญ่กว่ากล่องปกติ + ลำแสงหมุนข้างหลัง (road.css)
  //   หกสี เลเวลละสี (ผู้ใช้ 16 ธ.ค. ไม่เอาม่วงทุกกล่อง) — เลือกให้ตัดกับฉากของธีมนั้น · ชื่อ big-<สี> ลำดับตาม BIG_KINDS ใน src/level-road/road.js
  ...bigs({
    pink: { top: '#FFE6F4', mid: '#FF6CB6', deep: '#D72886', aura: '#FFE2F2', ...LILAC_BOW, gem: '#FF4F93' },      // 10 ห้องแมว
    sky: { top: '#E2F7FF', mid: '#4FBFFF', deep: '#1A72D6', aura: '#D9F4FF' },                                     // 20 ทุ่งดอกไม้
    violet: { top: '#F2DEFF', mid: '#B266FF', deep: '#6A2ADB', aura: '#FFC2F0' },                                   // 30 ทะเลเมฆ
    peach: { top: '#FFF0DC', mid: '#FF9F5C', deep: '#E25A26', aura: '#FFE8C8', ...LILAC_BOW, gem: '#FF4F93' },     // 40 สายรุ้ง
    mint: { top: '#E2FFF3', mid: '#39D6A2', deep: '#0F8E70', aura: '#E0FFF4' },                                    // 50 พระอาทิตย์ตก
    gold: { top: '#FFF6CC', mid: '#FFC533', deep: '#D9860F', aura: '#FFF3C4' },                                    // 60 ค่ำคืน (รางวัลสุดท้าย)
  }),
};

function draw(c) {
  const K = kit();
  const bowUp = K.lin([[0, c.bow], [0.5, c.bowMid], [1, mx(c.bowMid, c.bowDk, 0.35)]]);
  const satin = K.lin([[0, c.bowMid], [0.3, c.bow], [0.55, c.bowMid], [1, mx(c.bowMid, c.bowDk, 0.5)]], 0, 0, 1, 0);
  const dots = (list) => list.map(([x, y, r]) => E(x + 0.6, y + 1.6, r, r * 1.04, c.deep, 'opacity=".35"') + E(x, y, r, r * 1.04, c.dot, 'opacity=".95"') + E(x - r * 0.3, y - r * 0.36, r * 0.34, r * 0.24, W)).join('');
  // ตัวกล่องสองด้าน (วุ้นใส แสงลอดก้นกล่อง)
  const left = 'M-71-94L-64-24C-63-19-61-16-56-14L-6 1C-2 2 0 1 0-3L0-68Z', right = 'M73-94L67-26C66-20 64-18 59-16L6 1C2 2 0 1 0-3L0-68Z';
  const bandL = 'M-48-84L-43.5-11-24-5-25-76Z', bandR = 'M50-84L46-12.5 26-5.5 27-76Z';
  // ฝากล่อง
  const lidL = 'M-84-116C-88-115-89-112-88-108L-86-96C-85.5-92-84-91-80-89.5L-5-63C-2-62 0-62 0-64L0-90Z', lidR = 'M86-116C90-115 91-112 90-108L88-96C87.5-92 86-91 82-89.5L5-63C2-62 0-62 0-64L0-90Z';
  const lidT = 'M-84-116C-60-124-44-130-30-132L32-132C46-130 62-124 86-116L5-89C2-88-2-88-5-89Z';
  const lidc = { top: mx(c.top, W, 0.18), mid: mx(c.mid, c.top, 0.35), deep: c.deep };
  // โบว์: ชาย → ห่วง → ปม
  const tail = (s) => { const X = (v) => v * s; return P(`M${X(-14)}-118C${X(-34)}-112 ${X(-56)}-100 ${X(-70)}-70 ${X(-72)}-64 ${X(-70)}-60 ${X(-66)}-62L${X(-54)}-70 ${X(-47)}-56C${X(-45)}-52 ${X(-41)}-53 ${X(-40)}-57 ${X(-36)}-82 ${X(-24)}-98 ${X(-6)}-106Z`, K.lin([[0, mx(c.bowMid, c.bowDk, 0.55)], [0.35, c.bowMid], [0.75, c.bow], [1, c.bowMid]]))
    + L(`M${X(-24)}-108C${X(-42)}-98 ${X(-53)}-84 ${X(-57)}-74`, c.bowDk, 2, 'opacity=".4"') + L(`M${X(-36)}-106C${X(-50)}-97 ${X(-60)}-84 ${X(-65)}-70`, W, 2.4, 'opacity=".8"'); };
  const loop = (s) => {
    const X = (v) => v * s, d = `M${X(-3)}-119C${X(-10)}-146 ${X(-28)}-184 ${X(-57)}-182 ${X(-82)}-179 ${X(-86)}-152 ${X(-75)}-132 ${X(-65)}-112 ${X(-38)}-104 ${X(-18)}-109 ${X(-9)}-111 ${X(-4)}-114 ${X(-3)}-119Z`;
    const hol = `M${X(-13)}-124C${X(-24)}-146 ${X(-38)}-163 ${X(-52)}-161 ${X(-65)}-158 ${X(-66)}-143 ${X(-57)}-134 ${X(-46)}-124 ${X(-28)}-120 ${X(-13)}-124Z`, S = K.shape(d), H = K.shape(hol);
    return P(d, bowUp) + K.edge(S, c.bowDk, 18, 0.5, 0, -5) + P(hol, K.lin([[0, mx(c.bowMid, c.bowDk, 0.55)], [1, mx(c.bowDk, '#7A2060', 0.18)]])) + K.edge(H, c.bowDk, 9, 0.4, 0, 3)
      + K.inside(H, L(`M${X(-14)}-126C${X(-30)}-138 ${X(-42)}-144 ${X(-58)}-146`, c.bowMid, 3, 'opacity=".5"') + L(`M${X(-14)}-124C${X(-30)}-129 ${X(-42)}-132 ${X(-56)}-132`, c.bowMid, 2.6, 'opacity=".4"'))
      + K.edge(S, W, 7, 0.5, 0, 2.4, 4) + K.rim(S, 2.2, 1, 0.25)
      + K.inside(S, L(`M${X(-40)}-171C${X(-52)}-175 ${X(-64)}-172 ${X(-70)}-162 ${X(-74)}-155 ${X(-74)}-147 ${X(-71)}-141`, W, 4.2, 'opacity=".92"')) + E(X(-66), -130, 2.6, 2, W, 'opacity=".9"')
      + L(`M${X(-10)}-115C${X(-22)}-112 ${X(-34)}-112 ${X(-44)}-115`, c.bowDk, 2, 'opacity=".45"');
  };
  const gem = 'M0-101C-19-112-21-124-14-130-8-135-2-132 0-126 2-132 8-135 14-130 21-124 19-112 0-101Z', M = K.shape(gem);
  return K.done(GIFT_BOX, (c.plain ? plainFaces(K, c, left, right) : K.jelly(left, { top: mx(c.top, c.mid, 0.15), mid: c.mid, deep: c.deep, lite: c.top }, { a: 0.9, w: 20, rim: 2, sink: [-30, -18, 44, 26], body: c.plain ? K.glow(-34, -44, 34, 40, c.aura, 0.85) + K.glow(-30, -10, 40, 16, W, 0.6) : dots([[-58, -66, 4.4], [-56, -40, 3.8], [-52, -22, 3], [-14, -52, 4.4], [-12, -26, 3.8], [-15, -10, 2.8]]) })
    + K.jelly(right, { top: mx(c.top, c.mid, 0.5), mid: mx(c.mid, c.deep, 0.22), deep: c.deep, lite: mx(c.top, c.mid, 0.3) }, { a: 0.92, w: 20, rim: 2, sink: [32, -18, 44, 26], body: c.plain ? K.glow(36, -44, 34, 40, c.aura, 0.7) + K.glow(32, -10, 40, 16, W, 0.45) : dots([[60, -66, 4.4], [58, -40, 3.8], [54, -22, 3], [14, -52, 4.4], [13, -26, 3.8], [16, -10, 2.8]]) }))
    + P(bandL, satin) + P(bandR, satin, 'opacity=".95"') + P('M50-84L46-12.5 26-5.5 27-76Z', c.bowDk, 'opacity=".16"') + L('M-41-76L-37.5-12', W, 2, 'opacity=".75"') + L('M34-72L33-11', W, 1.8, 'opacity=".6"')
    + K.gloss('M-67-80L-62-36C-61-32-57-36-56-42L-54-76Z', 0.7, 0.05)
    // เงาใต้ฝา
    + P('M-72-88L0-64 74-88 73-80C50-70 24-60 0-52-24-60-50-70-71-80Z', c.deep, 'opacity=".42"')
    + (c.plain ? plainLid(K, c, lidL, lidR) : K.jelly(lidL, lidc, { a: 0.97, w: 13, rim: 2.2, sink: [-44, -76, 46, 14] }) + K.jelly(lidR, { top: mx(lidc.top, c.mid, 0.4), mid: mx(c.mid, c.deep, 0.15), deep: c.deep, lite: lidc.top }, { a: 0.97, w: 13, rim: 2.2, sink: [46, -76, 46, 14] }))
    + P(lidT, K.lin([[0, mx(c.top, c.mid, 0.3)], [1, mx(c.top, W, 0.6)]])) + L('M-82-115L-5-89.6C-2-88.6 2-88.6 5-89.6L84-115', W, 2.6, 'opacity=".95"')
    + P('M-55-107L-52-81-28-72.4-29-98Z', satin) + P('M57-107L54-81 30-72.4 31-98Z', satin) + P('M57-107L54-81 30-72.4 31-98Z', c.bowDk, 'opacity=".14"') + L('M-47-102L-45-80', W, 2, 'opacity=".8"') + L('M39-100L38-76', W, 1.8, 'opacity=".6"')
    + L('M-85-93L-5-64.6C-2-63.6 2-63.6 5-64.6L87-93', K.gold(), 2.6)
    + (c.plain ? '' : c.star ? [[-72, -97, 1], [-13, -78, 0.8], [73, -97, 1], [14, -78, 0.8]].map(([x, y, k]) => star5(x, y, k * 0.72, 0, '#FFFFFF')).join('') : [[-72, -99], [-14, -80], [73, -99], [15, -80]].map(([x, y]) => K.pearl(x, y, 3.6)).join(''))
    + K.glow(0, -112, 52, 18, c.deep, 0.5)
    + (c.royal ? royalBow(K, c) : tail(-1) + tail(1) + loop(-1) + loop(1))
    // ปม = หัวใจอัญมณีขอบทอง
    + G('transform="translate(0 -117) scale(1.2) translate(0 117)"', P(gem, '#B8641E', 'opacity=".35" transform="translate(0 3)"') + P(gem, mx(c.gem, W, 0.35)) + K.edge(M, mx(c.gem, '#7A1060', 0.16), 12, 0.6, 0, -4) + K.inside(M, K.glow(2, -108, 13, 9, mx(c.gem, W, 0.7), 0.9) + P('M-14-126L0-118 14-126 0-101Z', W, 'opacity=".16"')) + L(gem, K.gold(), 2.6) + E(-7.5, -125, 3.6, 2.4, W, 'opacity=".95" transform="rotate(-28 -7.5 -125)"') + E(8, -123, 1.5, 1.2, W, 'opacity=".85"'))
    + (c.crown ? L('M-63-17.5L-6 1.4C-2 2.4 2 2.4 6 1.4L61-17', K.gold(), 3.2) + L('M0-62L0-2', K.gold(), 3) + G('transform="translate(0 -146) scale(1.2) translate(0 142)"', crown(K)) : '')
    + spark(-92, -150, 1) + spark(90, -138, 0.8) + spark(-80, -44, 0.7, 0.95) + spark(84, -60, 0.9, 0.95) + spark(0, -200, 0.8, 0.9)
    + (c.crown ? spark(-96, -96, 1.2) + spark(100, -176, 1.1) + spark(-58, -196, 0.7) + spark(96, -24, 0.8) : ''));
}

/**
 * โบว์ของกล่องรางวัลใหญ่ (ผู้ใช้ 16 ธ.ค. ขอเปลี่ยนจากโบว์เหลืองก้อนเดียว): โบว์ซาตินชมพูสี่ห่วง ขลิบทอง
 * ห่วงใหญ่สองข้างกางออก + ห่วงเล็กสองข้างซ้อนหน้า · ชายโบว์พลิ้วตัดปลายตัว V · เว้นกลางด้านบนให้มงกุฎ
 */
function royalBow(K, c) {
  const satin = (a) => K.lin([[0, c.bow], [0.35, mx(c.bow, c.bowMid, 0.55)], [0.7, c.bowMid], [1, mx(c.bowMid, c.bowDk, a)]]);
  /** ห่วงหนึ่งห่วง วาดชี้ไปทางซ้ายจากปม (0,0) — N ยาว H สูง r หมุน s=±1 ซ้าย/ขวา */
  const loop = (N, H, r, s, a) => {
    const d = `M-6-3C-16-${H * 0.62}-${N * 0.62}-${H * 1.08}-${N * 0.9}-${H * 0.86}C-${N * 1.08}-${H * 0.7}-${N * 1.06}-${H * 0.08}-${N * 0.86} ${H * 0.2}C-${N * 0.66} ${H * 0.44}-${N * 0.3} ${H * 0.3}-6 5Z`;
    const hol = `M-14-4C-22-${H * 0.42}-${N * 0.52}-${H * 0.7}-${N * 0.74}-${H * 0.56}C-${N * 0.86}-${H * 0.44}-${N * 0.84}-${H * 0.08}-${N * 0.7} ${H * 0.06}C-${N * 0.52} ${H * 0.18}-${N * 0.3} ${H * 0.1}-14-4Z`;
    const S = K.shape(d), Hh = K.shape(hol);
    return G(`transform="translate(0 -117) scale(${s} 1) rotate(${r})"`,
      P(d, satin(a)) + K.edge(S, c.bowDk, 14, 0.55, 0, 4)
      + P(hol, K.lin([[0, mx(c.bowMid, c.bowDk, 0.45)], [1, mx(c.bowMid, c.bowDk, 0.85)]])) + K.edge(Hh, c.bowDk, 8, 0.4, 0, -3)
      + K.inside(S, L(`M-${N * 0.2}-${H * 0.5}C-${N * 0.45}-${H * 0.86}-${N * 0.78}-${H * 0.9}-${N * 0.92}-${H * 0.6}`, W, 4, 'opacity=".9"')
        + L(`M-${N * 0.3} ${H * 0.2}C-${N * 0.5} ${H * 0.3}-${N * 0.72} ${H * 0.24}-${N * 0.84} ${H * 0.06}`, c.bowDk, 2.2, 'opacity=".35"'))
      + K.rim(S, 1.8, 0.9, 0.3) + L(d, K.gold(), 2.2));
  };
  /** ชายโบว์ซ้าย/ขวา พลิ้วสองโค้ง ปลายตัดตัว V */
  const tail = (s) => {
    const X = (v) => (v * s).toFixed(1);
    const d = `M${X(-8)}-112C${X(-22)}-102 ${X(-28)}-92 ${X(-36)}-82 ${X(-46)}-70 ${X(-44)}-60 ${X(-54)}-46L${X(-42)}-51 ${X(-36)}-38C${X(-28)}-52 ${X(-32)}-62 ${X(-22)}-74 ${X(-14)}-86 ${X(-8)}-98 ${X(4)}-108Z`;
    const S = K.shape(d);
    return P(d, K.lin([[0, c.bowMid], [0.4, c.bow], [0.7, c.bowMid], [1, mx(c.bowMid, c.bowDk, 0.6)]], s < 0 ? 0 : 1, 0, s < 0 ? 1 : 0, 0.2)) + K.edge(S, c.bowDk, 9, 0.5, 0, -2)
      + K.inside(S, L(`M${X(-14)}-100C${X(-24)}-90 ${X(-30)}-80 ${X(-38)}-70`, W, 2.6, 'opacity=".85"')) + L(d, K.gold(), 1.8);
  };
  return K.glow(0, -136, 96, 44, c.bowDk, 0.28)
    + tail(-1) + tail(1)
    + loop(84, 48, -26, 1, 0.5) + loop(84, 48, -26, -1, 0.5)      // ห่วงใหญ่ด้านหลัง
    + loop(58, 33, 10, 1, 0.3) + loop(58, 33, 10, -1, 0.3);       // ห่วงเล็กซ้อนหน้า
}

/** หน้ากล่องเรียบไม่มีลาย (กล่องรางวัลใหญ่ · ผู้ใช้ 16 ธ.ค.): สีไล่เนียนสดใส + แสงออร่าเรืองในเนื้อ + ขอบรับแสง */
function plainFaces(K, c, left, right) {
  const face = (d, g, glow, a) => { const s = K.shape(d); return P(d, g) + K.inside(s, glow) + K.rim(s, 2.2, 0.95, a); };
  return face(left, K.lin([[0, c.top], [0.45, mx(c.top, c.mid, 0.6)], [1, c.mid]], 0, 0, 0.6, 1),
      K.glow(-36, -48, 42, 46, c.aura, 0.9) + K.glow(-30, -8, 46, 18, W, 0.75) + K.glow(-64, -60, 16, 40, W, 0.5), 0.5)
    + face(right, K.lin([[0, mx(c.top, c.mid, 0.45)], [0.5, c.mid], [1, mx(c.mid, c.deep, 0.55)]], 1, 0, 0.4, 1),
      K.glow(36, -50, 40, 44, c.aura, 0.65) + K.glow(32, -8, 44, 16, W, 0.5), 0.35);
}

function plainLid(K, c, lidL, lidR) {
  const face = (d, g, glow) => { const s = K.shape(d); return P(d, g) + K.inside(s, glow) + K.rim(s, 2, 1, 0.5); };
  return face(lidL, K.lin([[0, c.top], [1, mx(c.top, c.mid, 0.55)]]), K.glow(-46, -96, 30, 10, W, 0.7))
    + face(lidR, K.lin([[0, mx(c.top, c.mid, 0.35)], [1, c.mid]]), K.glow(46, -96, 30, 10, c.aura, 0.6));
}

/** มงกุฎทองเล็กเหนือปมโบว์ (กล่องรางวัลใหญ่) */
function crown(K) {
  const d = 'M-23-141L-27-168C-27.5-171-24.5-172.5-22.5-170.5L-12-158-2.6-176.5C-1.4-178.6 1.4-178.6 2.6-176.5L12-158 22.5-170.5C24.5-172.5 27.5-171 27-168L23-141C14-138.4-14-138.4-23-141Z', s = K.shape(d);
  return P(d, '#B8641E', 'opacity=".35" transform="translate(0 3)"') + P(d, K.gold()) + K.edge(s, '#C07018', 8, 0.5, 0, -3) + K.rim(s, 1.8, 1, 0.4)
    + K.inside(s, P('M-23-148C-14-145.4 14-145.4 23-148L23-141C14-138.4-14-138.4-23-141Z', '#E8962C', 'opacity=".5"') + L('M-20-158L-22-166M-1.6-170L-6-160', W, 2.2, 'opacity=".85"'))
    + K.pearl(-27, -171, 3.8) + K.pearl(0, -179.5, 4.2) + K.pearl(27, -171, 3.8)
    + E(0, -147, 4.6, 3.8, '#FF4F93') + E(-1.4, -148.4, 1.6, 1.1, W) + E(-13, -146, 2.6, 2.2, '#7FD9FF') + E(13, -146, 2.6, 2.2, '#7FD9FF');
}

const cache = new Map();
export function giftSvg(kind) {
  if (!cache.has(kind)) cache.set(kind, draw(GIFTS[kind] || GIFTS.pink));
  return cache.get(kind);
}
