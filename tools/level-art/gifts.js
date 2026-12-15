// tools/level-art/gifts.js — ต้นฉบับภาพ (เกมใช้ public/level/gift-*.webp · แก้แล้วรัน node tools/bake-level-art.mjs)
// ══ กล่องของขวัญของแต่ละเลเวล (กล่องวุ้นแก้ว + โบว์ซาติน + หัวใจอัญมณี · อัปเกรด 16 ธ.ค. 2026) ══
// มุมมองตามแบบ: กล่องหันมุมเข้าหาเรา ฝาครอบ โบว์ใหญ่ · จุด (0,0) = มุมล่างหน้าของกล่อง
import { kit, mx, P, L, E, G, W, spark, star5 } from './kit.js';
import { GIFT_BOX } from '../../src/level-road/art.js';

export const GIFTS = {
  pink: { top: '#FFB3D3', mid: '#FF74AC', deep: '#DB3580', bow: '#FFE9F5', bowMid: '#FFB9DC', bowDk: '#E0609F', dot: '#FFF0F8', gem: '#FF4F93' },
  mint: { top: '#D3FBE0', mid: '#8FE8BC', deep: '#36B088', bow: '#FFF3B4', bowMid: '#FFD35E', bowDk: '#E7932E', dot: '#FFF6C8', gem: '#FF6FA8' },
  peach: { top: '#FFDDB0', mid: '#FFAF6E', deep: '#EA7037', bow: '#FFD9F3', bowMid: '#F79AD8', bowDk: '#C9509F', dot: '#FFF3DC', gem: '#E0479A' },
  sky: { top: '#CBEAFF', mid: '#82C4FF', deep: '#3B82E2', bow: '#FFFBE0', bowMid: '#FFE27E', bowDk: '#E8A23A', dot: '#FFFFFF', gem: '#6C8BFF' },
  lilac: { top: '#E7D6FF', mid: '#B894FA', deep: '#7C4AD8', bow: '#E4FFF5', bowMid: '#92E8CF', bowDk: '#37A592', dot: '#FFF3C4', gem: '#B45CF0' },
  gold: { top: '#FFF2AE', mid: '#FFCB4E', deep: '#E58A22', bow: '#FFDCEB', bowMid: '#FF85B6', bowDk: '#D43A7E', dot: '#FFFBE2', gem: '#FF3F86', star: true },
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
  return K.done(GIFT_BOX, K.jelly(left, { top: mx(c.top, c.mid, 0.15), mid: c.mid, deep: c.deep, lite: c.top }, { a: 0.9, w: 20, rim: 2, sink: [-30, -18, 44, 26], body: dots([[-58, -66, 4.4], [-56, -40, 3.8], [-52, -22, 3], [-14, -52, 4.4], [-12, -26, 3.8], [-15, -10, 2.8]]) })
    + K.jelly(right, { top: mx(c.top, c.mid, 0.5), mid: mx(c.mid, c.deep, 0.22), deep: c.deep, lite: mx(c.top, c.mid, 0.3) }, { a: 0.92, w: 20, rim: 2, sink: [32, -18, 44, 26], body: dots([[60, -66, 4.4], [58, -40, 3.8], [54, -22, 3], [14, -52, 4.4], [13, -26, 3.8], [16, -10, 2.8]]) })
    + P(bandL, satin) + P(bandR, satin, 'opacity=".95"') + P('M50-84L46-12.5 26-5.5 27-76Z', c.bowDk, 'opacity=".16"') + L('M-41-76L-37.5-12', W, 2, 'opacity=".75"') + L('M34-72L33-11', W, 1.8, 'opacity=".6"')
    + K.gloss('M-67-80L-62-36C-61-32-57-36-56-42L-54-76Z', 0.7, 0.05)
    // เงาใต้ฝา
    + P('M-72-88L0-64 74-88 73-80C50-70 24-60 0-52-24-60-50-70-71-80Z', c.deep, 'opacity=".42"')
    + K.jelly(lidL, lidc, { a: 0.97, w: 13, rim: 2.2, sink: [-44, -76, 46, 14] }) + K.jelly(lidR, { top: mx(lidc.top, c.mid, 0.4), mid: mx(c.mid, c.deep, 0.15), deep: c.deep, lite: lidc.top }, { a: 0.97, w: 13, rim: 2.2, sink: [46, -76, 46, 14] })
    + P(lidT, K.lin([[0, mx(c.top, c.mid, 0.3)], [1, mx(c.top, W, 0.6)]])) + L('M-82-115L-5-89.6C-2-88.6 2-88.6 5-89.6L84-115', W, 2.6, 'opacity=".95"')
    + P('M-55-107L-52-81-28-72.4-29-98Z', satin) + P('M57-107L54-81 30-72.4 31-98Z', satin) + P('M57-107L54-81 30-72.4 31-98Z', c.bowDk, 'opacity=".14"') + L('M-47-102L-45-80', W, 2, 'opacity=".8"') + L('M39-100L38-76', W, 1.8, 'opacity=".6"')
    + L('M-85-93L-5-64.6C-2-63.6 2-63.6 5-64.6L87-93', K.gold(), 2.6)
    + (c.star ? [[-72, -97, 1], [-13, -78, 0.8], [73, -97, 1], [14, -78, 0.8]].map(([x, y, k]) => star5(x, y, k * 0.72, 0, '#FFFFFF')).join('') : [[-72, -99], [-14, -80], [73, -99], [15, -80]].map(([x, y]) => K.pearl(x, y, 3.6)).join(''))
    + K.glow(0, -112, 52, 18, c.deep, 0.5)
    + tail(-1) + tail(1) + loop(-1) + loop(1)
    // ปม = หัวใจอัญมณีขอบทอง
    + G('transform="translate(0 -117) scale(1.2) translate(0 117)"', P(gem, '#B8641E', 'opacity=".35" transform="translate(0 3)"') + P(gem, mx(c.gem, W, 0.35)) + K.edge(M, mx(c.gem, '#7A1060', 0.16), 12, 0.6, 0, -4) + K.inside(M, K.glow(2, -108, 13, 9, mx(c.gem, W, 0.7), 0.9) + P('M-14-126L0-118 14-126 0-101Z', W, 'opacity=".16"')) + L(gem, K.gold(), 2.6) + E(-7.5, -125, 3.6, 2.4, W, 'opacity=".95" transform="rotate(-28 -7.5 -125)"') + E(8, -123, 1.5, 1.2, W, 'opacity=".85"'))
    + spark(-92, -150, 1) + spark(90, -138, 0.8) + spark(-80, -44, 0.7, 0.95) + spark(84, -60, 0.9, 0.95) + spark(0, -200, 0.8, 0.9));
}

const cache = new Map();
export function giftSvg(kind) {
  if (!cache.has(kind)) cache.set(kind, draw(GIFTS[kind] || GIFTS.pink));
  return cache.get(kind);
}
