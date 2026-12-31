// src/town/town-fountain.js
// ─────────────────────────────────────────────────────────────
// น้ำพุลานกลางเมือง (ผู้ใช้ 24 ธ.ค. 2026 — ไฟล์ "น้ำพุแมวขาวมงกุฎสามชั้นลายคลื่น") กว้างกว่าหลังเดิม
//   พิกัดในไฟล์ = พิกเซลของภาพแบบ (1448 × 1086) · ย่อ/วางด้วย FOUNT (k / ox / oy) ใน layout.js · ผิวยืน fnt:* ใช้ชุดเดียวกัน
//   ภาพนิ่ง (แคช): อ่าง เสา แมว ปลาทอง รุ้ง เนื้อสายน้ำ · วาดสดทุกเฟรม: ริ้วน้ำไหล ฟองดอกบัว วงคลื่น น้ำพุ่งจากมงกุฎ ละออง
//   ไม่มีเส้นขอบตัด แยกชิ้นด้วยแสง/เงา · น้ำพุในโถงปราสาทเป็นอีกแบบ (world.js drawFountainBody)
// ─────────────────────────────────────────────────────────────
import { GY, FOUNT, FOUNTAIN_X } from './layout.js';
import { cached } from './world.js';
import { TAU, G, P, E, inside } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';
import { drawBowl } from './river/index.js';   // น้ำใส คลื่นจริง (ผู้ใช้ 26 ธ.ค. 2026)
import { drawFalls, primeFalls } from './river/falls.js';   // สายน้ำใส + ละออง (ผู้ใช้ 26 ธ.ค. 2026)
import { sky } from './castle-sky.js';
import { dreamOn, dreamPal } from './river/dream.js';   // น้ำพุแบบใหม่ (ผู้ใช้ 31 ธ.ค. 2026) — ตามปุ่ม "แม่น้ำ ใหม่/เดิม"

const { k: K, ox: OX, oy: OY, low: LOW } = FOUNT;   // LOW = ผนังอ่างเตี้ยลงจากภาพแบบกี่พิกเซล (ผู้ใช้ 26 ธ.ค. 2026) — ทุกอย่างเหนือผนังเลื่อนลงตาม ด้วย up()
const IP = (a) => `rgba(92,58,132,${a})`, IG = (a) => `rgba(146,86,20,${a})`, white = (a) => `rgba(255,255,255,${a})`;   // เงาม่วง · เงาทอง · แสง
const LILAC = ['#F6EEF9', '#E6D6F0', '#CBB3DE'], CREAM = ['#FFFEFA', '#FFF8F0', '#EFE2EE'], GOLD = ['#FFEBA0', '#F6C650', '#D3942E'];
const art = (c, fn) => { c.save(); c.scale(K, K); c.translate(-OX, -OY); c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); };
/** ส่วนที่อยู่เหนือผนังอ่าง: พิกัดภาพแบบเดิม เลื่อนลงเท่าที่ผนังเตี้ยลง */
const up = (c, fn) => { c.save(); c.translate(0, LOW); fn(c); c.restore(); };
/** วาดซ้ำแบบสะท้อนซ้าย-ขวารอบกลางน้ำพุ */
const pair = (c, fn) => { fn(c); c.save(); c.translate(2 * OX, 0); c.scale(-1, 1); fn(c); c.restore(); };
const line = (c, d, col, w) => P(c, d, null, col, w);
const oval = (x, y, rx, ry) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, TAU); return p; };
const soft = (c, px, fn) => { c.save(); c.filter = `blur(${px * c.getTransform().a}px)`; fn(); c.restore(); };

/** ขอบอ่าง: วงทองหนา → ปากอ่างครีม → ผิวน้ำ · (y, rx, ry) = ปากอ่าง · (wy, wx, wr) = ผิวน้ำ · g = ความหนาทอง */
function basin(c, y, rx, ry, g, wy, wx, wr) {
  const gold = P(c, oval(OX, y + g, rx + 2, ry), G(c, OX - rx, 0, OX + rx, 0, '#D9982F', [0.14, '#F7CB5A'], [0.34, '#FFE796'], [0.55, '#F6C650'], [0.82, '#F9D670'], '#CF8F2B'));
  inside(c, gold, () => { c.save(); c.translate(0, -g * 0.22); c.strokeStyle = IG(0.4); c.lineWidth = g * 0.6; c.stroke(gold); c.restore(); c.save(); c.translate(0, -g * 0.62); c.strokeStyle = 'rgba(255,248,206,.85)'; c.lineWidth = g * 0.22; c.stroke(gold); c.restore(); });
  const lip = P(c, oval(OX, y, rx, ry), G(c, 0, y - ry, 0, y + ry, '#E9DBEE', [0.3, '#FFF7F2'], [0.8, '#FFFEFB'], '#F1E5EF'));
  inside(c, lip, () => { c.strokeStyle = 'rgba(224,176,78,.75)'; c.lineWidth = g * 0.42; c.beginPath(); c.ellipse(OX, y, rx - 1, ry - 1, 0, Math.PI * 1.02, Math.PI * 1.98); c.stroke(); });
  // ผนังด้านในอ่าง (เห็นฝั่งหลัง) → ผิวน้ำ
  P(c, oval(OX, wy - 3, wx + 5, wr + 5), G(c, 0, wy - wr, 0, wy + wr, '#B79BCB', [0.5, '#D8C3E2'], '#E9DCEC'));
  const w = P(c, oval(OX, wy, wx, wr), G(c, 0, wy - wr, 0, wy + wr, '#4DB9D3', [0.4, '#68CEE2'], '#8BE2EF'));
  inside(c, w, () => {
    depth(c, wy, wx, wr);
    soft(c, 5, () => { E(c, OX - wx * 0.5, wy + wr * 0.35, wx * 0.3, wr * 0.22, white(0.3)); E(c, OX + wx * 0.45, wy + wr * 0.42, wx * 0.36, wr * 0.2, white(0.26)); });
  });
}
/** เงาผนังหลังบนผิวน้ำ + ขอบน้ำสว่างด้านหน้า */
function depth(c, wy, wx, wr) {
  c.save(); c.translate(0, wr * 0.1); c.strokeStyle = 'rgba(24,110,140,.3)'; c.lineWidth = wr * 0.2; c.beginPath(); c.ellipse(OX, wy, wx, wr, 0, Math.PI, TAU); c.stroke(); c.restore();
  c.strokeStyle = white(0.65); c.lineWidth = Math.max(3, wr * 0.09); c.beginPath(); c.ellipse(OX, wy - 1, wx - 2, wr - 2, 0, 0.12, Math.PI - 0.12); c.stroke();
}
/** ท้องอ่างทรงเปลือกหอย: กลีบรวมลงกลาง + ฝาลอนครีมใต้ขอบ */
function shell(c, y0, y1, rx, neck, n, ry) {
  const d = `M${OX - rx} ${y0} C${OX - rx * 0.84} ${y0 + (y1 - y0) * 0.68} ${OX - rx * 0.46} ${y1} ${OX - neck} ${y1} H${OX + neck} C${OX + rx * 0.46} ${y1} ${OX + rx * 0.84} ${y0 + (y1 - y0) * 0.68} ${OX + rx} ${y0}Z`;
  const p = solid(c, d, ['#F1E6F7', '#DCC8EA', '#BFA3D6'], y0, y1, { w: 9, hi: 0, lo: 0.34, ink: IP });
  const at = (i) => OX - rx * Math.cos((i / n) * Math.PI), edge = (x) => y0 + ry * Math.sqrt(Math.max(0, 1 - ((x - OX) / rx) ** 2));   // ขอบล่างของปากอ่างที่ x
  inside(c, p, () => {
    for (let i = 0; i < n; i++) {
      const a = at(i), b = at(i + 1), m = (a + b) / 2, q = (x) => OX + (x - OX) * 0.24, by = y1 + 4;
      const leaf = new Path2D(`M${a} ${edge(a) - 8} C${a + (OX - a) * 0.16} ${y0 + (y1 - y0) * 0.7} ${q(a)} ${y1 - 10} ${q(a)} ${by} H${q(b)} C${q(b)} ${y1 - 10} ${b + (OX - b) * 0.16} ${y0 + (y1 - y0) * 0.7} ${b} ${edge(b) - 8}Z`);
      c.fillStyle = G(c, a, 0, b, 0, IP(0.13), [0.3, white(0.34)], [0.66, white(0.06)], IP(0.17)); c.fill(leaf);
      line(c, `M${a} ${edge(a) - 8} C${a + (OX - a) * 0.16} ${y0 + (y1 - y0) * 0.7} ${q(a)} ${y1 - 10} ${q(a)} ${by}`, IP(0.24), 3);
      const e = Math.max(edge(a), edge(b), edge(m)), w = (y1 - y0) * 0.2;
      P(c, `M${a} ${edge(a) - 14} C${a + (b - a) * 0.1} ${e + w} ${b - (b - a) * 0.1} ${e + w} ${b} ${edge(b) - 14} V${y0 - 20} H${a}Z`, G(c, 0, y0, 0, e + w, '#FFFDF9', '#FBF1F5'));
      line(c, `M${a + 1} ${edge(a) - 6} C${a + (b - a) * 0.1} ${e + w + 2} ${b - (b - a) * 0.1} ${e + w + 2} ${b - 1} ${edge(b) - 6}`, IP(0.13), 4);
    }
    soft(c, 7, () => { c.strokeStyle = IP(0.32); c.lineWidth = 16; c.beginPath(); c.ellipse(OX, y0 + 3, rx, ry, 0, 0, Math.PI); c.stroke(); });   // เงาขอบทองทอดลงท้องอ่าง
  });
}
/** เสาลายร่อง: d = รูปเสา · [y ร่องบน, ล่าง] · dx ร่องบน/ล่าง · ring = [y, ครึ่งกว้าง, หนา] */
function column(c, d, y0, y1, w, flutes, ring) {
  const p = solid(c, d, ['#D3BFE0', [0.2, '#F3E9F6'], [0.46, '#FFFDFB'], [0.74, '#EFE3F3'], '#C6AFD8'], y0, y1, { across: [OX - w, OX + w], w: 6, hi: 0, lo: 0.2, ink: IP });
  inside(c, p, () => {
    for (const u of flutes.at) {
      const a = OX + u * flutes.top, b = OX + u * flutes.bot, r = 5.4 * (1 - Math.abs(u) * 0.18);
      line(c, `M${a} ${flutes.y0} L${b} ${flutes.y1}`, '#D5C2E3', r * 2); line(c, `M${a - r * 0.5} ${flutes.y0 + 2} L${b - r * 0.5} ${flutes.y1 - 2}`, IP(0.17), r * 0.8); line(c, `M${a + r + 1.6} ${flutes.y0 + 2} L${b + r + 1.6} ${flutes.y1 - 2}`, white(0.75), 2.4);
    }
    c.fillStyle = G(c, 0, y0, 0, y0 + 34, IP(0.36), IP(0)); c.fillRect(OX - w, y0, w * 2, 34);
    c.fillStyle = G(c, 0, ring[0] + ring[2], 0, ring[0] + ring[2] + 16, IP(0.26), IP(0)); c.fillRect(OX - w, ring[0] + ring[2], w * 2, 16);
  });
  solid(c, box(OX - ring[1], ring[0], ring[1] * 2, ring[2], ring[2] / 2), GOLD, ring[0], ring[0] + ring[2], { w: 6, hi: 0.75, lo: 0.36, ink: IG });
}

// ── อ่างใหญ่ลายคลื่น ─────────────────────────────────────────
const WALL = `M120 ${838 + LOW} V964 A604 60 0 0 0 1328 964 V${838 + LOW}Z`, FLAT = 1 - LOW / 131;
/** ย่อความสูงลายบนผนังให้พอดีกับผนังที่เตี้ยลง โดยยึดขอบล่างโค้งของผนัง */
function squash(d) {
  const n = (x, y) => { const b = 964 + 60 * Math.sqrt(Math.max(0, 1 - ((x - 724) / 604) ** 2)); return `${x} ${(b - (b - y) * FLAT).toFixed(1)}`; }; let x = 0, y = 0;
  return d.replace(/([MCHVZ])([^MCHVZ]*)/g, (_, k, a) => {
    const q = a.trim().split(/[ ,]+/).filter(Boolean).map(Number); if (k === 'Z') return 'Z';
    if (k === 'H') { x = q[0]; return `L${n(x, y)} `; } if (k === 'V') { y = q[0]; return `L${n(x, y)} `; }
    let o = k; for (let i = 0; i < q.length; i += 2) { x = q[i]; y = q[i + 1]; o += n(x, y) + ' '; } return o;
  });
}
const WAVE = 'M112 944 C158 892 222 880 276 904 C350 936 394 974 470 974 C564 974 620 905 724 905 C828 905 884 974 978 974 C1054 974 1098 936 1172 904 C1226 880 1290 892 1336 944 V974 C1290 922 1234 914 1188 932 C1112 962 1066 1004 978 1004 C876 1004 822 938 724 938 C626 938 572 1004 470 1004 C382 1004 336 962 260 932 C214 914 158 922 112 974Z';
function pool(c) {
  soft(c, 10, () => E(c, OX, 1024, 648, 54, 'rgba(84,44,120,.32)'));
  // ฐานล่างม่วง → บ่าครีม → เส้นทองล่าง
  solid(c, 'M103 976 V1006 A621 65 0 0 0 1345 1006 V976Z', ['#C7AADB', [0.16, '#DECBEB'], [0.5, '#E9DBF2'], [0.84, '#DAC5E8'], '#BC9DD2'], 976, 1072, { across: [103, 1345], w: 10, hi: 0, lo: 0.3, ink: IP });
  const sh = P(c, oval(OX, 976, 621, 62), G(c, 103, 0, 1345, 0, '#E6D8EC', [0.2, '#FFFCF8'], [0.75, '#FFFEFC'], '#E2D2EA'));
  inside(c, sh, () => { c.save(); c.translate(0, -3); c.strokeStyle = IP(0.12); c.lineWidth = 8; c.stroke(sh); c.restore(); });
  const g = P(c, oval(OX, 966, 612, 61), G(c, 112, 0, 1336, 0, '#CF8F2B', [0.16, '#F7CB5A'], [0.36, '#FFE796'], [0.6, '#F6C650'], '#CF8F2B'));
  inside(c, g, () => { c.save(); c.translate(0, -2); c.strokeStyle = IG(0.36); c.lineWidth = 7; c.stroke(g); c.restore(); c.save(); c.translate(0, -8); c.strokeStyle = 'rgba(255,248,206,.8)'; c.lineWidth = 3; c.stroke(g); c.restore(); });
  // ผนังม่วงอ่อน + ลายคลื่นนูน
  const w = P(c, WALL, G(c, 120, 0, 1328, 0, '#C9B1DD', [0.1, '#E1D0EC'], [0.32, '#EFE5F5'], [0.62, '#EADDF2'], [0.9, '#DAC6E7'], '#BFA3D6'));
  const ribbon = (d, cols, a = 0.26) => {
    const p = new Path2D(squash(d));
    soft(c, 3.5, () => { c.save(); c.translate(0, 5); c.fillStyle = IP(a); c.fill(p); c.restore(); });
    c.fillStyle = G(c, 0, 940, 0, 1016, ...cols); c.fill(p);
    inside(c, p, () => { c.save(); c.translate(0, 2.4); c.strokeStyle = white(0.95); c.lineWidth = 4; c.stroke(p); c.restore(); c.save(); c.translate(0, -2.4); c.strokeStyle = IP(0.1); c.lineWidth = 5; c.stroke(p); c.restore(); });
  };
  inside(c, w, () => {
    pair(c, () => ribbon('M112 1004 C160 944 226 940 286 966 C350 994 392 1020 450 1040 H112Z', ['#EFE4F5', '#E3D3EE'], 0.16));
    ribbon('M500 1042 C590 1014 640 962 724 962 C808 962 858 1014 948 1042Z', ['#F1E7F6', '#E3D3EE'], 0.16);
    pair(c, () => {
      ribbon('M284 916 C344 890 398 908 446 920 C502 934 552 928 606 916 C560 950 500 980 440 970 C376 958 344 924 284 916Z', ['#F8F1FA', '#E4D4EE'], 0.2);
      // เส้นทองเรียวปลายแหลมสองข้าง
      P(c, squash('M286 912 C346 908 380 950 432 953 C492 956 530 926 602 917 C536 942 496 977 430 972 C376 967 344 925 286 912Z'), G(c, 286, 0, 602, 0, '#E8B348', [0.4, '#FBD97A'], '#DFA53C'));
    });
    ribbon(WAVE, ['#FFFDFB', [0.55, '#FBF3F6'], '#EEE1F1'], 0.3);
    soft(c, 8, () => { c.strokeStyle = IP(0.3); c.lineWidth = 20; c.beginPath(); c.ellipse(OX, 834 + LOW, 610, 62, 0, 0, Math.PI); c.stroke(); });   // เงาใต้ขอบทอง
    soft(c, 5, () => { c.strokeStyle = IP(0.2); c.lineWidth = 12; c.beginPath(); c.ellipse(OX, 964, 604, 60, 0, 0, Math.PI); c.stroke(); });
  });
  up(c, () => basin(c, 818, 612, 61, 14, 818, 568, 47));
}
/** ปลาทองพ่นน้ำบนขอบอ่าง (ตัวซ้าย หันเข้าอ่าง) */
function fish(c) {
  soft(c, 3, () => E(c, 148, 822, 30, 7, IP(0.3)));
  const o = { w: 6, hi: 0.6, lo: 0.34, ink: IG };
  solid(c, 'M132 800 C116 806 104 798 112 788 C106 780 110 768 120 772 C120 760 134 754 140 768 L152 790Z', ['#FFDF86', '#EDB13F', '#C98A2A'], 756, 806, o);
  solid(c, 'M136 806 C124 812 124 824 138 822 C150 822 160 816 162 808Z', ['#F3BE4C', '#D3942E'], 804, 824, o);
  solid(c, 'M183 759 C188 772 188 790 178 804 C168 818 144 820 132 806 C122 792 128 770 146 762 C158 757 172 757 183 759Z', ['#FFEDA6', '#F9CE5C', '#D99B33'], 757, 816, o);
  P(c, 'M150 786 C142 782 134 788 138 796 C144 802 154 800 158 794Z', G(c, 0, 784, 0, 802, '#E9AC3C', '#FBD572'));
  E(c, 166, 774, 4.6, 5, '#7A4A1C'); E(c, 164.6, 772.2, 1.6, 1.7, '#FFFFFF');
  E(c, 181, 764, 4.4, 6, '#C98528', -0.3);
}

// ── เสา อ่างกลาง อ่างบน ───────────────────────────────────────
function tiers(c, dry = false) {   // dry = เฉพาะเสาที่โผล่พ้นน้ำ (วาดทับน้ำใส)
  soft(c, 6, () => E(c, OX, 828, 112, 16, 'rgba(18,96,128,.4)'));
  column(c, 'M664 640 H784 C782 666 766 674 764 692 L768 712 C774 746 784 774 796 789 C814 794 819 804 815 812 C806 827 768 832 724 832 C680 832 642 827 633 812 C629 804 634 794 652 789 C664 774 674 746 680 712 L684 692 C682 674 666 666 664 640Z', 640, 832, 92,
    { at: [-1, -0.5, 0, 0.5, 1], top: 34, bot: 56, y0: 724, y1: 784 }, [682, 62, 29]);
  P(c, 'M634 806 C652 794 796 794 814 806 C800 796 780 789 724 789 C668 789 648 796 634 806Z', white(0.7));
  if (!dry) { shell(c, 556, 667, 292, 54, 9, 38); basin(c, 546, 297, 46, 10, 541, 262, 33); }
  soft(c, 4, () => E(c, OX, 542, 70, 10, 'rgba(18,96,128,.4)'));
  column(c, 'M680 410 H768 C766 428 758 434 757 446 L759 466 C762 494 766 514 769 526 C780 530 782 538 776 541 C764 547 744 549 724 549 C704 549 684 547 672 541 C666 538 668 530 679 526 C682 514 686 494 689 466 L691 446 C690 434 682 428 680 410Z', 410, 549, 56,
    { at: [-1, -0.36, 0.36, 1], top: 25, bot: 33, y0: 480, y1: 520 }, [444, 48, 22]);
  if (!dry) { shell(c, 352, 434, 160, 42, 7, 24); basin(c, 345, 164, 29, 8, 342, 137, 19); }
}

// ── แมวขาวมงกุฎ ──────────────────────────────────────────────
const HEART = 'M722 303 C711 295 704 288 704 281 C704 273 710 269 716 271 Q720 272 722 277 Q724 272 728 271 C734 269 740 273 740 281 C740 288 733 295 722 303Z';
function statue(c) {
  const W = ['#FFFFFF', '#FFFBFA', '#EDE1F1'], o = { w: 9, hi: 0, lo: 0.24, ink: IP };
  soft(c, 3, () => E(c, 724, 347, 52, 7, 'rgba(18,96,128,.42)'));
  soft(c, 7, () => { E(c, 722, 206, 68, 50, IP(0.42)); E(c, 722, 292, 56, 54, IP(0.42)); E(c, 793, 280, 26, 44, IP(0.36)); });   // เงาม่วงฟุ้งรอบตัว: แมวขาวไม่กลืนกับเมฆ
  // หาง
  solid(c, 'M760 330 C784 334 814 316 814 282 C814 256 802 238 787 239 C772 240 772 256 780 266 C792 284 782 300 764 304Z', ['#FFFFFF', '#F6EEF7', '#DECDE8'], 238, 334, o);
  // ตัว (คอซ่อนหลังหัว)
  const b = solid(c, 'M690 236 H756 C770 252 776 280 774 306 C773 324 768 336 758 342 H688 C676 336 671 322 670 304 C669 280 676 252 690 236Z', W, 240, 346, o);
  inside(c, b, () => { soft(c, 6, () => E(c, 722, 246, 50, 14, IP(0.32))); line(c, 'M684 318 C692 322 694 332 692 342', IP(0.2), 3); line(c, 'M760 318 C752 322 750 332 752 342', IP(0.2), 3); line(c, 'M708 306 C706 318 706 326 708 334', IP(0.13), 3); line(c, 'M737 306 C739 318 739 326 737 334', IP(0.13), 3); });
  for (const x of [708, 738]) { const p = solid(c, `M${x - 15} 340 C${x - 15} 330 ${x - 8} 326 ${x} 326 C${x + 8} 326 ${x + 15} 330 ${x + 15} 340 C${x + 14} 349 ${x - 14} 349 ${x - 15} 340Z`, ['#FFFFFF', '#FBF5FA', '#E4D5EA'], 326, 348, { ...o, w: 5 }); inside(c, p, () => { for (const d of [-4.5, 4.5]) line(c, `M${x + d} 340 V346`, IP(0.32), 2); }); }
  P(c, HEART, G(c, 0, 270, 0, 303, '#FF9FBF', '#F26A98')); E(c, 713, 278, 3.6, 2.6, white(0.8), -0.6);
  // หู → หัว
  for (const d of [0, 1]) {
    c.save(); if (d) { c.translate(1445, 0); c.scale(-1, 1); }
    solid(c, 'M664 200 C662 176 668 154 678 146 C692 150 704 158 712 168Z', W, 146, 200, o);
    P(c, 'M674 184 C672 170 676 160 682 156 C692 160 700 166 704 172Z', G(c, 0, 156, 0, 186, '#FFB9CD', '#F78FB0'));
    c.restore();
  }
  const h = solid(c, 'M722 158 C762 158 786 178 786 206 C786 234 760 250 722 250 C684 250 659 234 659 206 C659 178 684 158 722 158Z', W, 160, 250, { ...o, w: 11, lo: 0.2 });
  inside(c, h, () => soft(c, 4, () => { E(c, 684, 214, 12, 7, 'rgba(255,140,172,.42)'); E(c, 761, 214, 12, 7, 'rgba(255,140,172,.42)'); E(c, 722, 168, 36, 6, IP(0.18)); }));
  const INK = '#6B4A92';
  for (const x of [701, 743]) line(c, `M${x - 9} 205 Q${x} 192 ${x + 9} 205`, INK, 4);
  P(c, 'M716 209 Q722 206 728 209 Q727 214 722 216 Q717 214 716 209Z', '#F5789F');
  line(c, 'M722 216 Q721 223 714 222 Q710 221 709 218 M722 216 Q723 223 730 222 Q734 221 735 218', INK, 3);
  for (const [a, b2, y0, y1] of [[694, 672, 209, 206], [694, 674, 216, 217], [750, 772, 209, 206], [750, 770, 216, 217]]) line(c, `M${a} ${y0} L${b2} ${y1}`, 'rgba(107,74,146,.75)', 2.4);
  // มงกุฎ
  soft(c, 2, () => E(c, 722, 166, 33, 5, IP(0.3)));
  solid(c, 'M693 164 L688 140 C696 144 702 146 706 150 C712 146 718 138 722 132 C726 138 732 146 738 150 C742 146 748 144 757 140 L752 164 Q722 170 693 164Z', ['#FFF0AE', '#F8CB52', '#D3942E'], 132, 168, { w: 5, hi: 0.7, lo: 0.36, ink: IG });
  line(c, 'M695 160 Q722 166 750 160', 'rgba(255,246,200,.9)', 2.6);
  for (const [x, y, r] of [[688, 139, 5], [722, 130, 6.4], [757, 139, 5]]) { E(c, x, y, r, r, '#E8AE3C'); E(c, x, y - 0.6, r * 0.82, r * 0.82, '#FFD968'); E(c, x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.3, '#FFFFFF'); }
  E(c, 722, 154, 6.4, 6, '#E4567F'); E(c, 722, 153.4, 5, 4.6, '#FF86A9'); E(c, 720.4, 151.6, 1.7, 1.5, '#FFFFFF');
}
/** รุ้งในละอองน้ำเหนือมงกุฎ */
function rainbow(c) {
  c.save(); c.lineCap = 'butt';
  ['#FFB0C6', '#FFE08C', '#BDEBB0', '#A9CBFF', '#CDB8F6'].forEach((col, i) => {
    const r = 146 - i * 8.6;
    c.strokeStyle = G(c, 722 - r, 0, 722 + r, 0, col + '00', [0.05, col + '00'], [0.24, col + 'C4'], [0.4, col + 'B0'], [0.6, col + 'B0'], [0.76, col + 'C4'], [0.95, col + '00'], col + '00'); c.lineWidth = 9;
    c.beginPath(); c.arc(722, 188, r, Math.PI * 1.13, Math.PI * 1.87); c.stroke();
  });
  c.restore();
}

// ── สายน้ำ (ครึ่งซ้าย · ครึ่งขวาสะท้อน) ─────────────────────────
// [เนื้อสายน้ำ, เส้นกลางสาย, บน, ล่าง, กว้าง] — ต้นสายพาดขอบอ่าง ปลายจมในฟองดอกบัว
const FALLS = [
  ['M612 357 C586 350 566 366 559 402 C552 442 549 490 548 536 H573 C574 490 577 446 583 410 C587 388 596 368 612 357Z', 'M600 359 C578 362 569 392 566 430 C562 470 561 500 560.5 532', 352, 536, 24],
  ['M494 560 C462 556 440 574 428 610 C412 662 404 742 402 808 H434 C437 744 445 682 457 634 C465 602 476 574 494 560Z', 'M480 562 C454 570 444 602 435 650 C426 700 420 760 418 804', 556, 808, 31],
  ['M642 570 C612 564 594 578 586 610 C574 662 567 744 566 822 H596 C598 744 604 672 613 622 C618 598 626 580 642 570Z', 'M630 572 C608 580 600 606 594 650 C586 706 582 770 581 818', 566, 822, 30],
];
const SPOUT = ['M180 758 C190 714 214 692 238 695 C276 701 300 750 314 822 H298 C284 768 262 716 234 710 C212 707 196 730 188 768Z', 'M184 762 C192 724 212 700 236 702.5 C268 707 292 756 306 820'];
/** จุดน้ำตกกระทบผิวน้ำ: [x, y, ขนาด, จังหวะ] */
const LAND = [[560, 540, 0.92, 0], [418, 812, 1, 0.3], [581, 826, 1.05, 0.62], [306, 825, 0.8, 0.45]];
function streams(c) {
  pair(c, () => {
    for (const [d, , y0, y1] of FALLS) {
      const p = P(c, d, G(c, 0, y0, 0, y1, 'rgba(224,250,254,.72)', [0.16, 'rgba(176,238,248,.56)'], [0.7, 'rgba(166,232,245,.46)'], 'rgba(224,250,254,.8)'));
      inside(c, p, () => { c.strokeStyle = 'rgba(62,176,206,.5)'; c.lineWidth = 6; c.stroke(p); c.save(); c.translate(5, 3); c.strokeStyle = white(0.6); c.lineWidth = 4; c.stroke(p); c.restore(); });
    }
    const p = P(c, SPOUT[0], G(c, 0, 694, 0, 822, 'rgba(224,250,254,.7)', 'rgba(166,232,245,.6)')); inside(c, p, () => { c.strokeStyle = 'rgba(62,176,206,.45)'; c.lineWidth = 4; c.stroke(p); });
  });
}

// ── ลานกระเบื้อง (หน่วยเมือง · 0,0 = กลางลาน/เส้นเท้า) ──
const RX = 290, RY = 33;
function court(c) {
  c.save(); c.translate(0, 5);
  E(c, 0, 0, RX, RY, G(c, 0, -RY, 0, RY, '#BA94C9', [0.45, '#F7DEF0'], [0.68, '#FAF2FF'], '#C9A8E2'));
  for (const r of [0.74, 0.96, 1]) { c.strokeStyle = r === 1 ? '#D4A05F' : '#FFEBBA'; c.lineWidth = r === 0.74 ? 1.6 : 0.9; c.beginPath(); c.ellipse(0, 0, RX * r, RY * r, 0, 0, TAU); c.stroke(); }
  for (let i = 0; i < 32; i++) {
    const a = (i * TAU) / 32, x = Math.cos(a), y = Math.sin(a);
    c.strokeStyle = '#A77EBF5C'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(RX * 0.74 * x, RY * 0.74 * y); c.lineTo(RX * 0.96 * x, RY * 0.96 * y); c.stroke();
    E(c, RX * 0.85 * x, RY * 0.85 * y, 3.1, 1.2, i % 2 ? '#FFF9E0' : '#EDB778');
  }
  c.restore();
}

// ── ภาพนิ่งในแคช + น้ำที่ขยับ ─────────────────────────────────
const TALL = (OY - 34 - LOW) * K, BOX = [-RX - 6, -TALL, RX * 2 + 12, TALL + 42];
const fount = (c) => { up(c, rainbow); pool(c); up(c, () => { pair(c, fish); tiers(c); statue(c); }); };
const body = (c) => { court(c); art(c, () => fount(c)); };   // สายน้ำวาดสด ไม่อยู่ในภาพนิ่ง
const BARE = [-196, -TALL, 392, TALL + 12];   // เฉพาะตัวน้ำพุ ไม่มีลาน (แผนที่ล่องเรือ)
const still = (c, key, bare) => (bare ? cached(c, key, ...BARE, (g) => art(g, () => fount(g)), 4) : cached(c, key, ...BOX, body, 4));

/** ฟองขาวรูปกลีบบัวตรงที่สายน้ำกระทบ · b = จังหวะเต้น */
function lotus(c, x, y, s, b) {
  c.fillStyle = '#FFFFFF'; c.beginPath();
  c.ellipse(x, y + 3, 25 * s, 7 * s, 0, 0, TAU); c.fill();
  for (const [a, l] of [[-1.05, 23], [1.05, 23], [-0.52, 25], [0.52, 25], [0, 27]]) {
    const n = l * s * (1 + 0.12 * Math.sin(b + a * 3)), tx = x + Math.sin(a) * n, ty = y + 4 - Math.cos(a) * n * 0.92, q = 7.4 * s;
    c.beginPath(); c.moveTo(x - q, y + 5); c.quadraticCurveTo(tx - q * 0.9, (y + ty) / 2, tx, ty); c.quadraticCurveTo(tx + q * 0.9, (y + ty) / 2, x + q, y + 5); c.fill();
  }
}
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const FLOW = FALLS.map(([, d]) => new Path2D(d)), SPOUT_FLOW = new Path2D(SPOUT[1]);
const drop = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r * 1.9); c.bezierCurveTo(x + r * 0.5, y - r * 0.8, x + r, y - r * 0.2, x + r, y + r * 0.3); c.arc(x, y + r * 0.3, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.5, y - r * 0.8, x, y - r * 1.9); c.fill(); };

// ── น้ำใสในอ่างทั้งสามชั้น ──
const SURF = FOUNT.surf;   // ผิวน้ำ: y ครึ่งกว้าง ครึ่งลึก
const SURFP = new Path2D(); for (const [y, rx, ry] of SURF) { SURFP.moveTo(OX + rx, y); SURFP.ellipse(OX, y, rx, ry, 0, 0, TAU); }
const SURFO = new Path2D(); for (const [y, rx, ry] of SURF) { SURFO.moveTo(OX + rx + 3, y); SURFO.ellipse(OX, y, rx + 3, ry + 3, 0, 0, TAU); }   // กว้างกว่าผิวน้ำนิดเดียว: ของที่วาดทับน้ำไม่เห็นเส้นขอบตัด
const HITS = LAND.slice(1).flatMap(([x, y]) => [-1, 1].map((d) => [d * (x - OX) * K, (y - 818) / 47]));
/** ของที่อยู่เหนือน้ำ (เสา แมว เงาขอบอ่าง) เฉพาะส่วนที่ทับผิวน้ำ — แคช */
const over = (c, key) => cached(c, key + ':over', -574 * K, (318 + LOW - OY) * K, 1148 * K, 552 * K, (g) => art(g, () => { g.translate(0, LOW); g.save(); g.clip(SURFP); for (const q of SURF) depth(g, ...q); g.restore(); g.clip(SURFO); tiers(g, true); statue(g); }), 4);
function clearWater(c, key, t) {
  const paint = drawBowl(c.getTransform().a, t, HITS, sky()); if (!paint || !over(c, key)) return false;
  art(c, () => { c.translate(0, LOW); c.clip(SURFP); for (const [y, rx, ry] of SURF) paint(c, OX, y, rx, ry); }); over(c, key); return true;
}

/** ประกายสี่แฉกบนขอบทอง */
function glints(c, t) {
  c.fillStyle = '#FFFFFF';
  [[430, 566], [1012, 540], [170, 850], [1290, 846], [596, 366], [870, 352]].forEach(([sx, sy], i) => {
    const a = Math.sin(t * 0.045 + i * 2.3), r = 6 + a * 13; if (a < 0.1) return;
    c.globalAlpha = a; c.beginPath(); c.moveTo(sx, sy - r); c.quadraticCurveTo(sx, sy, sx + r, sy); c.quadraticCurveTo(sx, sy, sx, sy + r); c.quadraticCurveTo(sx, sy, sx - r, sy); c.quadraticCurveTo(sx, sy, sx, sy - r); c.fill();
  });
  c.globalAlpha = 1;
}
/** ละอองฝอยจากยอดน้ำพุโปรยลงอ่าง: วิถีโค้งคำนวณจากเวลา หายตรงผิวน้ำของอ่างที่ตกลง · n เม็ด ขนาด r */
function spray(c, t, n, r) {
  for (let i = 0; i < n; i++) {
    const s = (t * 0.9 + hash(i) * 74) % 74, vx = (hash(i + 11) - 0.5) * 8.6, px = 722 + vx * s, py = 58 + (-1.8 - hash(i + 23) * 2.8) * s + 0.145 * s * s, dx = Math.abs(px - OX);
    if (py > (dx < 130 ? 338 : dx < 255 ? 540 : 815)) continue;
    c.globalAlpha = 0.95 - (s / 74) * 0.45; c.fillStyle = i % 4 ? '#D8F5FB' : '#FFFFFF'; c.beginPath(); c.arc(px, py, r * (i % 3 ? 0.72 : 1), 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}
/** หยดเล็กกระเซ็นจากจุดน้ำกระทบทุกจุด */
function splashes(c, t) {
  const lots = [[], [], []];
  LAND.forEach(([x, y, s, ph], i) => { for (const d of [-1, 1]) for (let j = 0; j < 11; j++) {
    const n = i * 40 + j + (d > 0 ? 20 : 0), h1 = hash(n + 3), h2 = hash(n + 71), l = (t * (0.0105 + 0.007 * h1) + h2 + ph) % 1, fly = (112 + 96 * h2) * l - 206 * l * l; if (fly < -4) continue;   // ตกถึงน้ำแล้ว
    lots[Math.min(2, Math.floor(l * 3))].push([OX + d * (OX - x) + (h1 - 0.5) * 128 * l * s, y - fly * s, (1.5 + 1.7 * h2) * s]);
  } });
  c.fillStyle = '#FFFFFF';
  lots.forEach((L, i) => { c.globalAlpha = [0.95, 0.7, 0.36][i]; c.beginPath(); for (const [x, y, r] of L) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); });
  c.globalAlpha = 1;
}
function water(c, t, clear) {
  const S = clear && dreamPal() ? sky() : null; if (S && drawFalls(c, t, S)) { splashes(c, t); spray(c, t, 46, 3.6); glints(c, t); return; }   // สายน้ำแบบใหม่ · ละอองกับเม็ดน้ำกระเซ็นแบบเดิม (ผู้ใช้เลือก 31 ธ.ค.)
  if (clear && drawFalls(c, t)) { splashes(c, t); spray(c, t, 46, 3.6); glints(c, t); return; }   // สายน้ำใส ฟอง หมอกน้ำ = การ์ดจอ (river/falls.js)
  streams(c);
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 4;
  if (!clear) {   // น้ำใส: แสงวิบกับวงคลื่นมาจากผิวน้ำจริงแล้ว
  // แสงวิบบนผิวน้ำ
  for (let i = 0; i < 12; i++) {
    const mid = i > 8, a = Math.sin(t * 0.05 + i * 2.1); if (a < 0) continue;
    const span = mid ? 420 : 960, x = OX - span / 2 + ((t * 0.9 + i * 157) % span), y = mid ? 548 + (i % 3) * 7 : 806 + (i % 4) * 13;
    c.globalAlpha = a * 0.6 * Math.min(1, (span / 2 - Math.abs(x - OX)) / 60); c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x + 17, y); c.stroke();
  }
  }
  pair(c, () => {
    // วงคลื่นรอบจุดน้ำตก
    c.lineWidth = 3.6;
    for (const [x, y, s, ph] of LAND) for (const o of [0, 0.5]) { const u = (t * 0.013 + ph + o) % 1; c.globalAlpha = (1 - u) * (clear ? 0.4 : 0.8); c.beginPath(); c.ellipse(x, y + 5, (26 + u * 38) * s, (6 + u * 11) * s, 0, 0, TAU); c.stroke(); }
    // ริ้วน้ำไหลลงตามสาย
    c.globalAlpha = 0.9;
    FLOW.forEach((p, i) => { c.lineWidth = 5; c.setLineDash([34, 46]); c.lineDashOffset = -t * 6 - i * 31; c.stroke(p); c.save(); c.translate(-7, 0); c.lineWidth = 3; c.setLineDash([18, 58]); c.lineDashOffset = -t * 7 - i * 53; c.stroke(p); c.restore(); });
    c.lineWidth = 4; c.setLineDash([20, 30]); c.lineDashOffset = -t * 5; c.stroke(SPOUT_FLOW); c.setLineDash([]);
    c.globalAlpha = 1;
    for (const [x, y, s, ph] of LAND) lotus(c, x, y, s, t * 0.16 + ph * 9);
    // หยดน้ำข้างสาย + ละอองกระเซ็นจากฟอง
    c.fillStyle = '#BDEFF8';
    for (const [x, y0, y1, ph] of [[600, 400, 520, 0], [466, 620, 790, 0.4], [600, 470, 520, 0.55], [466, 700, 790, 0.85]]) { const u = (t * 0.012 + ph) % 1; c.globalAlpha = Math.sin(u * Math.PI); drop(c, x + 2, y0 + (y1 - y0) * u * u, 6); }
    c.fillStyle = '#FFFFFF';
    LAND.forEach(([x, y, s, ph], i) => { for (let j = 0; j < 4; j++) { const u = (t * 0.03 + ph + j / 4) % 1, d = j % 2 ? 1 : -1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(x + d * (12 + u * 26 * (0.7 + hash(i * 4 + j))) * s, y - Math.sin(u * Math.PI) * 30 * s, 4 * s, 0, TAU); c.fill(); } });
  });
  jet(c, t);
  c.globalAlpha = 1;
}
/** น้ำพุ่งจากมงกุฎแมว: ลำกลาง + กลีบน้ำสองข้าง + หยดยอด · ละอองโปรยลงอ่าง */
function jet(c, t) {
  const b = Math.sin(t * 0.09) * 6, x = 722, top = 52 + b;
  c.globalAlpha = 1;
  const g = G(c, 0, top, 0, 128, 'rgba(206,246,252,.95)', 'rgba(120,212,234,.92)');
  for (const d of [-1, 1]) {
    const w = 38 + Math.sin(t * 0.09 + 0.6) * 3;
    P(c, `M${x + d * 3} 122 C${x + d * 4} 92 ${x + d * 10} ${top + 14} ${x + d * w} ${top + 6} C${x + d * (w + 2)} ${top + 20} ${x + d * 26} ${top + 26} ${x + d * 16} ${top + 38} C${x + d * 10} ${top + 50} ${x + d * 7} 108 ${x + d * 7} 126Z`, g);
  }
  P(c, `M${x - 5} 128 C${x - 5} 100 ${x - 4} ${top + 34} ${x - 11} ${top + 10} C${x - 5} ${top + 18} ${x + 5} ${top + 18} ${x + 11} ${top + 10} C${x + 4} ${top + 34} ${x + 5} 100 ${x + 5} 128Z`, g);
  c.strokeStyle = white(0.95); c.lineWidth = 3; c.setLineDash([12, 14]); c.lineDashOffset = t * 4; c.beginPath(); c.moveTo(x, 124); c.lineTo(x, top + 24); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(150,226,242,.96)'; drop(c, x, top - 14 + b * 0.5, 12); E(c, x - 4, top - 14 + b * 0.5, 2.6, 5, white(0.9), 0.2);
  spray(c, t, 30, 6.4); glints(c, t);
}

/** น้ำพุทั้งลาน · x = กลาง · base = ระดับเท้า · t = เฟรม · key = ชื่อในแคช (หน้าอื่นใช้คนละชื่อ) · bare = ไม่มีลาน */
export function drawFountainAt(c, x, base, t, key = 'fountain', bare = false) {
  c.save(); c.translate(x, base); still(c, key, bare); const clear = !bare && clearWater(c, key, t); art(c, () => up(c, () => water(c, t, clear))); c.restore();
}
const AT = FOUNTAIN_X ?? -1e6;
if (FOUNTAIN_X != null && typeof document !== 'undefined') setTimeout(() => primeFalls(dreamOn()), 600);   // การ์ดจอเตรียมสายน้ำอยู่เบื้องหลังตั้งแต่เปิดเมือง
export function drawTownFountain(c, camX, vw, t) {
  if (AT + RX + 10 > camX && AT - RX - 10 < camX + vw) drawFountainAt(c, AT, GY, t);
}
