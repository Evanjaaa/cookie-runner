// tools/level-bg/room.js — ธีมที่ 1 "ห้องแมวเหมียว" ของหน้ารางวัลเลเวล: ห้องนอนแมวโทนม่วงชมพู (ผู้ใช้ 16 ธ.ค. 2026 "วาดห้องนอนตามสไตล์นี้ได้เลย")
// สไตล์เดียวกับธีมอื่น: ทรงอวบมน ลงเงาด้วยแสงในเนื้อ ไม่มีเส้นขอบตัด · แสงเข้าจากซ้ายบน (ตรงกับลำแสงในฟ้า) · สีจางพอไม่แย่งแท่นกับกล่องรางวัล
// far = ผนัง+เฟอร์นิเจอร์+พื้นห้อง (บนสุดจางหายเป็นฟ้า) · mid = ของบนพื้นใกล้ตัว · near = ปุยเมฆ+หมอน
// ตัวช่วยวาดส่งมาจาก paint.js (K) — ไฟล์นี้ไม่ import กลับ

export function makeRoom(K) {
  const { W, TAU, rng, rgba, mix, vgrad, glow, wrap, cloud, cloudSea, starShape } = K;
  const PLUM = '#8A5FC2', WHITE = '#FFFFFF';

  const P = (fn) => { const p = new Path2D(); fn(p); return p; };
  const rr = (x, y, w, h, r) => P((p) => p.roundRect(x, y, w, h, r));
  const el = (x, y, rx, ry, a = 0) => P((p) => p.ellipse(x, y, rx, ry, a, 0, TAU));
  const cl = (v) => Math.max(0, Math.min(1, v)), ease = (a, b, k) => a + (b - a) * k * k * (3 - 2 * k);

  /** เงาของสีหนึ่ง: โทนอุ่น (เหลือง/ครีมทอง) ลงส้ม · ชมพูสดลงบานเย็น · ที่เหลือลงม่วงพลัม */
  const deep = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return b < g - 24 ? '#EE9A4E' : r - g > 74 ? '#D2509A' : PLUM; };
  /** เทสีทรงหนึ่งให้ดูอวบ: ไล่สว่างซ้ายบน → เงาขวาล่าง + ขอบในรับแสง/เงานุ่ม */
  function vol(c, p, [x, y, w, h], col, { hi = 0.6, lo = 0.34, b = 8, dark = deep(col) } = {}) {
    c.save();
    const g = c.createLinearGradient(x, y, x + w * 0.55, y + h); g.addColorStop(0, mix(col, WHITE, 0.34)); g.addColorStop(0.45, col); g.addColorStop(1, mix(col, dark, 0.2));
    c.fillStyle = g; c.fill(p); c.clip(p); c.lineJoin = 'round'; c.filter = `blur(${b}px)`; c.lineWidth = b * 2;
    c.save(); c.translate(-b * 0.5, -b * 0.6); c.strokeStyle = rgba(dark, lo); c.stroke(p); c.restore();
    c.save(); c.translate(b * 0.55, b * 0.65); c.strokeStyle = rgba(WHITE, hi); c.stroke(p); c.restore();
    c.restore();
  }
  function shadow(c, x, y, rx, ry, a = 0.26) {
    c.save(); c.filter = `blur(${Math.max(4, ry * 0.5)}px)`; c.fillStyle = rgba('#6B43A8', a); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); c.restore();
  }
  function paw(c, x, y, s, col, a = 1, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.fillStyle = col;
    c.beginPath(); c.ellipse(0, 5, 9, 7.4, 0, 0, TAU); c.fill();
    for (const [dx, dy, r] of [[-10.5, -3, -0.5], [-4, -9.5, -0.15], [4, -9.5, 0.15], [10.5, -3, 0.5]]) { c.beginPath(); c.ellipse(dx, dy, 3.4, 4.6, r, 0, TAU); c.fill(); }
    c.restore();
  }
  const heart = (x, y, s) => P((p) => { p.moveTo(x, y + s * 0.9); p.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.95, y - s * 1.05, x, y - s * 0.42); p.bezierCurveTo(x + s * 0.95, y - s * 1.05, x + s * 1.5, y - s * 0.1, x, y + s * 0.9); p.closePath(); });
  const star5 = (x, y, r, rot = -Math.PI / 2) => P((p) => {
    const q = []; for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, k = i % 2 ? r * 0.56 : r; q.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); }
    p.moveTo((q[9][0] + q[0][0]) / 2, (q[9][1] + q[0][1]) / 2);
    for (let i = 0; i < 10; i++) { const n = q[(i + 1) % 10]; p.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + n[0]) / 2, (q[i][1] + n[1]) / 2); }
    p.closePath();
  });
  /** หูแมวบนส่วนโค้ง: มุม a (องศาจากแกน x) ยื่นออกไป len ปลายมน */
  function ear(p, cx, cy, R, a, sp, len, tip = 22) {
    const d = (k, r) => [cx + Math.cos(k) * r, cy + Math.sin(k) * r], A = a * Math.PI / 180, S = sp * Math.PI / 180, a1 = d(A - S, R - 12), a2 = d(A + S, R - 12), t = d(A, R + len);
    p.moveTo(...a1); p.arcTo(...t, ...a2, tip); p.lineTo(...a2); p.closePath();
  }
  /** ผืนผ้าห้อย: ขอบใน/ขอบนอกเป็นฟังก์ชันของ y · มีจีบนุ่ม */
  function drape(c, y0, y1, inner, outer, col, folds, { a = 1, dark = PLUM, hem = 8 } = {}) {
    const p = new Path2D(), N = 48, at = (k) => y0 + (y1 - y0) * k;
    for (let i = 0; i <= N; i++) { const y = at(i / N); if (i) p.lineTo(inner(y), y); else p.moveTo(inner(y), y); }
    const xi = inner(y1), xo = outer(y1);
    for (let i = 1; i <= folds * 2; i++) p.lineTo(xi + (xo - xi) * i / (folds * 2), y1 + (i % 2 ? hem : 0));
    for (let i = N; i >= 0; i--) { const y = at(i / N); p.lineTo(outer(y), y); }
    p.closePath();
    c.save(); c.globalAlpha *= a; c.fillStyle = vgrad(c, y0, y1, [[0, mix(col, WHITE, 0.35)], [0.5, col], [1, mix(col, dark, 0.14)]]); c.fill(p); c.clip(p); c.lineCap = 'round';
    const wd = Math.abs(xo - xi) / folds;
    for (let f = 0; f < folds; f++) for (const [off, ink, al, w] of [[0.28, WHITE, 0.6, 0.34], [0.78, dark, 0.3, 0.3]]) {
      const k = (f + off) / folds; c.filter = `blur(${Math.max(2, wd * 0.14)}px)`; c.strokeStyle = rgba(ink, al); c.lineWidth = wd * w + 2; c.beginPath();
      for (let i = 0; i <= N; i++) { const y = at(i / N), x = inner(y) + (outer(y) - inner(y)) * k; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke();
    }
    c.restore();
  }

  // ══ ชิ้นใหญ่ ══
  /** หน้าต่างโค้งหูแมว เห็นฟ้ายามเย็นกับดวงจันทร์ · ลูกแมวนั่งริมหน้าต่าง · x = กลาง y = ขอบล่าง */
  function catWindow(c, x, y, w, h, bare = false, view = null) {   // view(c, { x, y, w, h, R }) = ฟ้านอกหน้าต่างแบบอื่น (หน้าอาบน้ำ/ให้อาหาร ตามเวลา)
    const R = w / 2, cy = y - h + R;
    const arch = (k) => P((p) => { p.moveTo(x - R - k, y + Math.max(0, k * 0.4)); p.lineTo(x - R - k, cy); p.arc(x, cy, R + k, Math.PI, 0); p.lineTo(x + R + k, y + Math.max(0, k * 0.4)); p.closePath(); });
    glow(c, x, cy + 40, w * 1.3, '#FFE6F2', 0.5);
    const frame = P((p) => { ear(p, x, cy, R + 26, -128, 15, 84); ear(p, x, cy, R + 26, -52, 15, 84); p.addPath(arch(26)); });
    c.save(); c.filter = 'blur(12px)'; c.globalAlpha = 0.28; c.translate(8, 14); c.fillStyle = '#7A4FB6'; c.fill(frame); c.restore();
    vol(c, frame, [x - R - 30, cy - R - 110, w + 60, h + 110], '#FBE9F6', { b: 9, lo: 0.3 });
    for (const a of [-128, -52]) vol(c, P((p) => ear(p, x, cy, R + 34, a, 9, 48, 12)), [x - R, cy - R - 100, w, 110], '#F9B6D4', { b: 5, hi: 0.3 });
    const pane = arch(-2); c.save(); c.clip(pane); if (view) view(c, { x, y, w, h, R }); else {
    c.fillStyle = vgrad(c, y - h, y, [[0, '#9D96F4'], [0.34, '#C6A6F4'], [0.62, '#F8BFDF'], [0.84, '#FFDCC9'], [1, '#FFF0D4']]); c.fillRect(x - R - 10, y - h - 10, w + 20, h + 20);
    const r = rng(44); for (let i = 0; i < 26; i++) { const sx = x - R + r() * w, sy = y - h + 20 + r() * h * 0.5; starShape(c, sx, sy, 3 + r() * 7, WHITE, 0.4 + r() * 0.5); }
    const mx = x + R * 0.36, my = y - h * 0.68; glow(c, mx, my, 190, '#FFF1C8', 0.75); vol(c, el(mx, my, 52, 52), [mx - 52, my - 52, 104, 104], '#FFF0C0', { b: 7, dark: '#F2B77C', lo: 0.4 });
    const pal = ['#B88FE0', '#D8AEEA', '#F7CCE6', '#FFEFF7', '#FFFFFF'];
    cloud(c, rng(7), x - R * 0.62, y - h * 0.42, 260, 86, pal, { alpha: 0.95 }); cloud(c, rng(12), x + R * 0.66, y - h * 0.3, 250, 80, pal, { alpha: 0.95 }); cloud(c, rng(23), x - R * 0.1, y + 26, 620, 150, pal, { foot: 0 }); }
    c.restore();
    c.save(); c.shadowColor = 'rgba(122,79,182,.35)'; c.shadowBlur = 7; c.shadowOffsetY = 3; for (const q of [rr(x - 7, y - h + 2, 14, h, 4), rr(x - R, cy - 6, w, 13, 4)]) vol(c, q, [x - R, y - h, w, h], '#FFF3FA', { b: 3, lo: 0.3 }); c.restore();
    c.save(); c.clip(pane); c.filter = 'blur(8px)'; c.lineWidth = 16; c.strokeStyle = 'rgba(126,84,186,.4)'; c.translate(3, 5); c.stroke(pane); c.restore();
    shadow(c, x + 6, y + 44, R + 60, 12, 0.3); vol(c, rr(x - R - 62, y + 2, w + 124, 32, 16), [x - R - 62, y, w + 124, 34], '#FFF0F8', { b: 6, lo: 0.4 });
    if (!bare) { kitten(c, x - R * 0.42, y + 6, 1.12); pot(c, x + R * 0.62, y + 6, 0.92); }
  }
  /** ลูกแมวนั่งหันหลังมองฟ้า (เงานุ่มม่วง ขอบรับแสงจันทร์) */
  function kitten(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.lineCap = 'round'; c.lineWidth = 19; c.strokeStyle = '#9883D3'; c.beginPath(); c.moveTo(34, -18); c.bezierCurveTo(76, -8, 74, 34, 46, 40); c.bezierCurveTo(30, 43, 26, 58, 38, 64); c.stroke();
    c.lineWidth = 5; c.strokeStyle = 'rgba(226,206,255,.5)'; c.beginPath(); c.moveTo(38, -21); c.bezierCurveTo(80, -12, 80, 34, 52, 42); c.stroke();
    const B = { b: 8, hi: 0.55, lo: 0.32, dark: '#6B4DB0' };
    vol(c, P((p) => { p.moveTo(-40, 2); p.bezierCurveTo(-74, -4, -62, -58, -36, -92); p.bezierCurveTo(-22, -112, 22, -112, 36, -92); p.bezierCurveTo(62, -58, 74, -4, 40, 2); p.quadraticCurveTo(0, 8, -40, 2); }), [-66, -108, 132, 112], '#A18CDB', B);
    c.save(); c.filter = 'blur(6px)'; c.globalAlpha = 0.4; c.fillStyle = '#5C3FA0'; c.beginPath(); c.ellipse(2, -86, 40, 12, 0, 0, TAU); c.fill(); c.restore();
    c.translate(2, -84); c.rotate(0.09); c.translate(0, 84);
    vol(c, P((p) => { p.moveTo(-58, -124); p.bezierCurveTo(-60, -138, -58, -162, -50, -184); p.quadraticCurveTo(-46, -192, -38, -186); p.lineTo(-19, -168); p.quadraticCurveTo(0, -173, 19, -168); p.lineTo(38, -186); p.quadraticCurveTo(46, -192, 50, -184); p.bezierCurveTo(58, -162, 60, -138, 58, -124); p.bezierCurveTo(58, -92, 34, -80, 0, -80); p.bezierCurveTo(-34, -80, -58, -92, -58, -124); p.closePath(); }), [-60, -190, 120, 110], '#AC99E3', B);
    c.globalAlpha = 0.3; c.strokeStyle = '#6F58B2'; c.lineWidth = 5.5; for (const dx of [-13, 0, 13]) { c.beginPath(); c.moveTo(dx, -160); c.lineTo(dx * 0.85, -144); c.stroke(); }
    c.restore();
  }
  function pot(c, x, y, s, leaf = ['#8CCDAE', '#A5DDBC'], flo = ['#FFB3D2', '#FFE3A3', '#FFFFFF']) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.3, L = 62 + (i % 3) * 16; c.save(); c.translate(0, -42); c.rotate(a); vol(c, P((p) => { p.moveTo(0, 0); p.bezierCurveTo(-17, -L * 0.4, -12, -L * 0.85, 0, -L); p.bezierCurveTo(12, -L * 0.85, 17, -L * 0.4, 0, 0); }), [-15, -L, 30, L], leaf[i % 2], { b: 4, dark: '#4E9A86', lo: 0.3 }); c.restore(); }
    [[-30, -96], [26, -104], [0, -122], [46, -74], [-50, -70]].forEach(([fx, fy], i) => {
      const col = flo[i % 3];
      for (const [dy, r, f] of [[1.5, 7.6, mix(col, '#E79AC6', 0.14)], [0, 7, col]]) { c.fillStyle = f; for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - 0.3; c.beginPath(); c.arc(fx + Math.cos(a) * 8.5, fy + Math.sin(a) * 8.5 + dy, r, 0, TAU); c.fill(); } }
      c.fillStyle = '#FFCB5E'; c.beginPath(); c.arc(fx, fy, 5, 0, TAU); c.fill();
    });
    vol(c, P((p) => { p.moveTo(-34, -50); p.lineTo(34, -50); p.quadraticCurveTo(32, 0, 20, 0); p.lineTo(-20, 0); p.quadraticCurveTo(-32, 0, -34, -50); }), [-34, -50, 68, 50], '#F7BFD9', { b: 5 });
    vol(c, rr(-38, -58, 76, 16, 8), [-38, -58, 76, 16], '#FFD9EA', { b: 4 }); paw(c, 0, -24, 0.8, '#FFF3FA', 0.9);
    c.restore();
  }
  /** ม่านข้างหน้าต่าง (รวบกลาง) sg = -1 ซ้าย / 1 ขวา */
  function curtain(c, x, y0, y1, tie, sg, col) {
    const up = (y) => cl((y - y0) / (tie - y0)), dn = (y) => Math.sqrt(cl((y - tie) / (y1 - tie)));
    const inn = (y) => x + sg * (y < tie ? ease(-26, 66, Math.pow(up(y), 1.7)) : ease(66, 22, dn(y))), out = (y) => x + sg * (y < tie ? ease(150, 120, up(y)) : ease(120, 146, dn(y)));
    c.save(); c.filter = 'blur(12px)'; c.globalAlpha = 0.2; c.fillStyle = '#7A4FB6'; c.fillRect(Math.min(inn(y0), out(y0)) + 12, y0 + 16, 160, y1 - y0); c.restore();
    drape(c, y0, y1, inn, out, col, 5);
    const bx = x + sg * 93; vol(c, rr(bx - 34, tie - 10, 68, 20, 10), [bx - 34, tie - 10, 68, 20], '#FFE3A6', { b: 4, dark: '#E3A04F' }); vol(c, heart(bx, tie + 1, 15), [bx - 16, tie - 14, 32, 30], '#FF9FC6', { b: 3 });
  }
  /** เตียงหัวเตียงหูแมว + มุ้งม่าน (มองจากปลายเตียง) · y = พื้นใต้ขาเตียง */
  function bed(c, x, y) {
    const hy = y - 448, top = y - 766;
    const spread = (a, b, len, pw) => (v) => ease(a, b, Math.pow(cl((v - top) / len), pw));
    // มุ้งด้านหลัง
    const bk = spread(20, 330, 420, 0.62); drape(c, top, y - 330, (v) => x - bk(v), (v) => x + bk(v), '#F3E8FF', 11, { hem: 0, a: 0.5 });
    shadow(c, x, y + 4, 360, 26, 0.34);
    // หัวเตียง
    const head = P((p) => { p.moveTo(x - 306, y - 60); p.lineTo(x - 306, hy + 120); p.bezierCurveTo(x - 308, hy + 40, x - 296, hy - 20, x - 268, hy - 62); p.quadraticCurveTo(x - 254, hy - 82, x - 234, hy - 66); p.lineTo(x - 142, hy + 12); p.bezierCurveTo(x - 60, hy - 18, x + 60, hy - 18, x + 142, hy + 12); p.lineTo(x + 234, hy - 66); p.quadraticCurveTo(x + 254, hy - 82, x + 268, hy - 62); p.bezierCurveTo(x + 296, hy - 20, x + 308, hy + 40, x + 306, hy + 120); p.lineTo(x + 306, y - 60); p.closePath(); });
    vol(c, head, [x - 306, hy - 80, 612, 460], '#CDB2EE', { b: 14, lo: 0.36 });
    const inner = P((p) => { p.moveTo(x - 258, y - 60); p.lineTo(x - 258, hy + 130); p.bezierCurveTo(x - 250, hy + 60, x - 140, hy + 34, x, hy + 34); p.bezierCurveTo(x + 140, hy + 34, x + 250, hy + 60, x + 258, hy + 130); p.lineTo(x + 258, y - 60); p.closePath(); });
    vol(c, inner, [x - 258, hy + 30, 516, 360], '#E6D4F8', { b: 10, hi: 0.4, lo: 0.4 });
    for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(x + sg * 250, hy + 18); p.quadraticCurveTo(x + sg * 262, hy - 18, x + sg * 248, hy - 40); p.quadraticCurveTo(x + sg * 242, hy - 46, x + sg * 234, hy - 38); p.lineTo(x + sg * 186, hy + 6); p.quadraticCurveTo(x + sg * 224, hy + 8, x + sg * 250, hy + 18); }), [x + sg * 220 - 34, hy - 46, 70, 66], '#FFC3DC', { b: 5, hi: 0.3 });
    c.save(); c.clip(inner);   // รอยดึงดุม
    for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) {
      const bx = x + i * 74 + (j % 2 ? 37 : 0), by = hy + 92 + j * 52;
      c.save(); c.filter = 'blur(3px)'; c.strokeStyle = 'rgba(176,112,190,.28)'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx - 37, by - 52); c.lineTo(bx, by); c.lineTo(bx + 37, by - 52); c.stroke(); c.restore();
      const g = c.createRadialGradient(bx - 2, by - 2, 1, bx, by, 9); g.addColorStop(0, '#FFF3FA'); g.addColorStop(0.6, '#C9A8EA'); g.addColorStop(1, 'rgba(200,130,200,0)'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, 9, 0, TAU); c.fill();
    }
    c.restore();
    // ขาเตียงอุ้งเท้า
    for (const sg of [-1, 1]) {
      const fx = x + sg * 268; vol(c, el(fx, y - 12, 44, 30), [fx - 44, y - 42, 88, 60], '#DCC6F4', { b: 8 });
      c.save(); c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(170,100,180,.4)'; for (const d of [-13, 13]) { c.beginPath(); c.moveTo(fx + d, y - 6); c.lineTo(fx + d, y + 8); c.stroke(); } c.restore();
    }
    const pillow = (px, py, pw, ph, col, rot) => { c.save(); c.translate(px, py); c.rotate(rot); vol(c, P((p) => { p.moveTo(-pw * 0.5, -ph * 0.42); p.quadraticCurveTo(0, -ph * 0.66, pw * 0.5, -ph * 0.42); p.quadraticCurveTo(pw * 0.56, 0, pw * 0.5, ph * 0.46); p.quadraticCurveTo(0, ph * 0.6, -pw * 0.5, ph * 0.46); p.quadraticCurveTo(-pw * 0.56, 0, -pw * 0.5, -ph * 0.42); }), [-pw / 2, -ph / 2, pw, ph], col, { b: 11, lo: 0.3 }); c.restore(); };
    pillow(x - 128, y - 258, 246, 136, '#FFF1F8', -0.05); pillow(x + 128, y - 256, 246, 136, '#F0E2FF', 0.05);
    vol(c, heart(x, y - 244, 60), [x - 66, y - 300, 132, 120], '#FF9CC6', { b: 10, lo: 0.36, dark: '#C2478F' });
    // ผ้านวม
    const quilt = P((p) => { p.moveTo(x - 300, y - 176); p.bezierCurveTo(x - 200, y - 218, x + 200, y - 218, x + 300, y - 176); p.bezierCurveTo(x + 330, y - 120, x + 326, y - 76, x + 318, y - 34); for (let i = 0; i < 8; i++) { const a = x + 318 - i * 79.5; p.quadraticCurveTo(a - 39.7, y + 6, a - 79.5, y - 34); } p.bezierCurveTo(x - 326, y - 76, x - 330, y - 120, x - 300, y - 176); });
    vol(c, quilt, [x - 320, y - 210, 640, 210], '#CDB4F3', { b: 15, hi: 0.7, lo: 0.44 });
    c.save(); c.clip(quilt); c.filter = 'blur(6px)'; c.lineCap = 'round'; c.lineWidth = 14;
    for (const [x0, x1, k] of [[-210, -250, 1], [-90, -110, 0], [30, 26, 1], [140, 170, 0], [236, 272, 1]]) { c.strokeStyle = k ? 'rgba(120,80,190,.26)' : 'rgba(255,255,255,.5)'; c.beginPath(); c.moveTo(x + x0, y - 150); c.quadraticCurveTo(x + (x0 + x1) / 2 + 12, y - 90, x + x1, y - 14); c.stroke(); }
    c.filter = 'none';
    const r = rng(3);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const px = x - 290 + i * 72 + (j % 2) * 36, py = y - 124 + j * 44; if ((i + j) % 3) paw(c, px, py, 0.8, WHITE, 0.6, (r() - 0.5) * 0.6); else { c.globalAlpha = 0.85; c.fillStyle = '#FFE9A9'; c.fill(star5(px, py, 13)); c.globalAlpha = 1; } }
    c.restore();
    const fold = P((p) => { p.moveTo(x - 304, y - 182); p.bezierCurveTo(x - 200, y - 226, x + 200, y - 226, x + 304, y - 182); p.quadraticCurveTo(x + 320, y - 160, x + 312, y - 138); p.bezierCurveTo(x + 200, y - 174, x - 200, y - 174, x - 312, y - 138); p.quadraticCurveTo(x - 320, y - 160, x - 304, y - 182); });
    vol(c, fold, [x - 312, y - 222, 624, 84], '#FFEFF7', { b: 8, lo: 0.34 });
    // ม่านมุ้งสองข้าง + มงกุฎแขวน
    const ci = spread(8, 268, 470, 0.7), co = spread(26, 392, 420, 0.62);
    for (const sg of [-1, 1]) drape(c, top, y + 2, (v) => x + sg * (ci(v) + 40 * cl((v - top - 420) / 360)), (v) => x + sg * co(v), '#EDE0FD', 5, { a: 0.78 });
    const cr = P((p) => { p.moveTo(x - 78, top + 26); p.lineTo(x - 88, top - 34); p.quadraticCurveTo(x - 62, top - 8, x - 44, top - 14); p.quadraticCurveTo(x - 20, top - 22, x, top - 58); p.quadraticCurveTo(x + 20, top - 22, x + 44, top - 14); p.quadraticCurveTo(x + 62, top - 8, x + 88, top - 34); p.lineTo(x + 78, top + 26); p.quadraticCurveTo(x, top + 44, x - 78, top + 26); });
    vol(c, cr, [x - 88, top - 58, 176, 100], '#FFDFA0', { b: 6, dark: '#DE9A48' });
    for (const [dx, dy, q] of [[-88, -38, 9], [0, -62, 11], [88, -38, 9]]) vol(c, el(x + dx, top + dy, q, q), [x + dx - q, top + dy - q, q * 2, q * 2], '#FFB5D3', { b: 3 });
    vol(c, heart(x, top + 10, 15), [x - 16, top - 6, 32, 30], '#FF9CC6', { b: 3 });
  }
  /** โต๊ะข้างเตียง + โคมไฟหูแมว + หนังสือ */
  function table(c, x, y) {
    shadow(c, x, y + 2, 120, 16, 0.32);
    for (const d of [-70, 70]) vol(c, rr(x + d - 10, y - 60, 20, 62, 9), [x + d - 10, y - 60, 20, 62], '#E7BEE4', { b: 5 });
    vol(c, rr(x - 96, y - 206, 192, 160, 26), [x - 96, y - 206, 192, 160], '#EFC8E8', { b: 11 });
    for (const d of [0, 1]) { vol(c, rr(x - 76, y - 178 + d * 62, 152, 52, 15), [x - 76, y - 178 + d * 62, 152, 52], '#F9DDF1', { b: 6 }); paw(c, x, y - 153 + d * 62, 0.95, '#E59CC8', 0.95); }
    vol(c, rr(x - 112, y - 226, 224, 30, 15), [x - 112, y - 226, 224, 30], '#FFF1F9', { b: 6 });
    const t = y - 226; [['#A9D8F5', 92, 0], ['#FFC3DA', 80, 4], ['#FFE6AE', 86, -3]].forEach(([col, w, d], i) => vol(c, rr(x + 52 - w / 2 + d, t - 18 - i * 18, w, 18, 5), [x + 52 - w / 2, t - 18 - i * 18, w, 18], col, { b: 3 }));
    const lx = x - 46; glow(c, lx, t - 132, 330, '#FFE2A4', 0.62);
    vol(c, rr(lx - 34, t - 14, 68, 16, 8), [lx - 34, t - 14, 68, 16], '#F6D59C', { b: 4, dark: '#C98A4A' }); vol(c, rr(lx - 7, t - 76, 14, 66, 6), [lx - 7, t - 76, 14, 66], '#F6D59C', { b: 3, dark: '#C98A4A' });
    const sh = P((p) => { p.moveTo(lx - 74, t - 66); p.bezierCurveTo(lx - 78, t - 110, lx - 66, t - 150, lx - 56, t - 176); p.quadraticCurveTo(lx - 50, t - 188, lx - 40, t - 178); p.lineTo(lx - 20, t - 162); p.quadraticCurveTo(lx, t - 167, lx + 20, t - 162); p.lineTo(lx + 40, t - 178); p.quadraticCurveTo(lx + 50, t - 188, lx + 56, t - 176); p.bezierCurveTo(lx + 66, t - 150, lx + 78, t - 110, lx + 74, t - 66); p.quadraticCurveTo(lx, t - 50, lx - 74, t - 66); });
    vol(c, sh, [lx - 74, t - 184, 148, 124], '#FFE9B8', { b: 9, hi: 0.8, lo: 0.4, dark: '#F2A765' });
    c.save(); c.clip(sh); const g = c.createRadialGradient(lx, t - 84, 4, lx, t - 90, 78); g.addColorStop(0, 'rgba(255,255,236,.95)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.fillRect(lx - 90, t - 190, 180, 140); c.restore();
  }
  /** ตู้หนังสือทรงบ้านแมว */
  function houseShelf(c, x, y) {
    const w = 292, h = 520, x0 = x - w / 2, t = y - h; shadow(c, x, y + 2, 176, 18, 0.32);
    const body = P((p) => { p.moveTo(x0, y - 16); p.lineTo(x0, t + 70); p.lineTo(x0 + 8, t - 22); p.quadraticCurveTo(x0 + 14, t - 44, x0 + 34, t - 30); p.lineTo(x0 + 104, t + 18); p.quadraticCurveTo(x, t + 2, x0 + w - 104, t + 18); p.lineTo(x0 + w - 34, t - 30); p.quadraticCurveTo(x0 + w - 14, t - 44, x0 + w - 8, t - 22); p.lineTo(x0 + w, t + 70); p.lineTo(x0 + w, y - 16); p.quadraticCurveTo(x0 + w, y, x0 + w - 18, y); p.lineTo(x0 + 18, y); p.quadraticCurveTo(x0, y, x0, y - 16); });
    vol(c, body, [x0, t - 40, w, h + 40], '#F3CFE9', { b: 12 });
    for (const [sy, sh] of [[t + 66, 118], [t + 204, 130], [t + 354, 130]]) { const q = rr(x0 + 24, sy, w - 48, sh, 16); c.save(); c.fillStyle = vgrad(c, sy, sy + sh, [[0, '#A987D8'], [1, '#C6A8EA']]); c.fill(q); c.clip(q); c.filter = 'blur(9px)'; c.lineWidth = 18; c.strokeStyle = 'rgba(96,56,160,.42)'; c.translate(3, 6); c.stroke(q); c.restore(); }
    const books = (bx, by, list) => { for (const [col, bw, bh, tilt] of list) { c.save(); c.translate(bx + bw / 2, by); c.rotate(tilt || 0); vol(c, rr(-bw / 2, -bh, bw, bh, 5), [-bw / 2, -bh, bw, bh], col, { b: 4 }); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-bw / 2 + 4, -bh + 12, bw - 8, 4); c.restore(); bx += bw + 2; } };
    const b1 = t + 182, b2 = t + 332, b3 = t + 482;
    vol(c, star5(x - 64, b1 - 38, 42), [x - 106, b1 - 80, 84, 84], '#FFE39A', { b: 6, dark: '#E9A44C' }); pot(c, x + 60, b1, 0.62);
    books(x0 + 34, b2, [['#FFB9D4', 24, 96], ['#BFE3F8', 20, 84], ['#FFE3A8', 27, 100], ['#CDB5F5', 22, 90], ['#B9E8D4', 24, 98]]); vol(c, heart(x + 74, b2 - 30, 32), [x + 40, b2 - 62, 68, 64], '#FF9FC6', { b: 5 });
    vol(c, rr(x0 + 40, b3 - 62, 92, 62, 14), [x0 + 40, b3 - 62, 92, 62], '#FFD9EA', { b: 6 }); paw(c, x0 + 86, b3 - 32, 1.2, WHITE, 0.95); books(x + 12, b3, [['#C8E9DA', 24, 92], ['#FFC9DC', 22, 100], ['#D5C2F8', 27, 86], ['#FFE7B4', 21, 96]]);
  }
  function shelf(c, x, y, w) { shadow(c, x + 6, y + 28, w * 0.46, 9, 0.3); vol(c, rr(x - w / 2, y, w, 24, 12), [x - w / 2, y, w, 24], '#FFEAF5', { b: 5, lo: 0.4 }); }
  function frameArt(c, x, y, w, h, bg, art) {
    c.save(); c.filter = 'blur(8px)'; c.globalAlpha = 0.26; c.fillStyle = '#7A4FB6'; c.fill(rr(x - w / 2 + 6, y - h / 2 + 10, w, h, 18)); c.restore();
    vol(c, rr(x - w / 2, y - h / 2, w, h, 20), [x - w / 2, y - h / 2, w, h], '#FFF1F8', { b: 6 });
    c.save(); const q = rr(x - w / 2 + 14, y - h / 2 + 14, w - 28, h - 28, 11); c.fillStyle = vgrad(c, y - h / 2, y + h / 2, bg); c.fill(q); c.clip(q); art(c); c.restore();
  }
  /** นาฬิกาหน้าแมว */
  function clock(c, x, y, r) {
    const p = P((q) => { ear(q, x, y, r, -130, 22, 50, 9); ear(q, x, y, r, -50, 22, 50, 9); q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); });
    c.save(); c.filter = 'blur(8px)'; c.globalAlpha = 0.28; c.translate(6, 10); c.fillStyle = '#7A4FB6'; c.fill(p); c.restore();
    vol(c, p, [x - r, y - r - 40, r * 2, r * 2 + 40], '#FFC6DF', { b: 8 }); vol(c, el(x, y, r * 0.76, r * 0.76), [x - r * 0.76, y - r * 0.76, r * 1.52, r * 1.52], '#FFF8FC', { b: 5, lo: 0.2 });
    c.fillStyle = '#D79AD0'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, i % 3 ? 2.4 : 4, 0, TAU); c.fill(); }
    c.save(); c.strokeStyle = '#A678D6'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - r * 0.3, y - r * 0.2); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + r * 0.16, y - r * 0.46); c.stroke(); c.fillStyle = '#FF8FBF'; c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); c.restore();
  }
  /** ไฟราวห้อยเป็นช่วงตลอดผนัง (ต่อวนได้) */
  function lights(c, y, n, sag) {
    const s = W / n; c.save(); c.lineCap = 'round';
    for (let i = -1; i <= n; i++) {
      const x0 = i * s, pt = (k) => [x0 + s * k, y + sag * 4 * k * (1 - k)]; c.strokeStyle = 'rgba(150,108,196,.55)'; c.lineWidth = 3; c.beginPath();
      for (let j = 0; j <= 20; j++) { const q = pt(j / 20); if (j) c.lineTo(...q); else c.moveTo(...q); } c.stroke();
      for (let j = 0; j < 6; j++) { const [bx, by] = pt((j + 0.5) / 6), col = ['#FFE7A0', '#FFC1DC', '#FFF3CE'][j % 3]; glow(c, bx, by + 13, 46, '#FFE3A6', 0.55); vol(c, j % 2 ? star5(bx, by + 14, 13) : el(bx, by + 13, 8, 10), [bx - 12, by, 24, 26], col, { b: 2.5, dark: '#F0A860', hi: 0.8 }); }
    }
    for (let i = 0; i <= n; i++) vol(c, el(i * s, y, 9, 9), [i * s - 9, y - 9, 18, 18], '#FFDDEB', { b: 3 });
    c.restore();
  }

  // ══ ของบนพื้น ══
  function yarn(c, x, y, r, col, tail = 1) {
    shadow(c, x + 4, y - 2, r * 1.05, r * 0.2, 0.3);
    if (tail) { c.save(); c.lineCap = 'round'; c.lineWidth = r * 0.1; c.strokeStyle = mix(col, WHITE, 0.15); c.beginPath(); c.moveTo(x + Math.sign(tail) * r * 0.5, y - r * 0.25); c.bezierCurveTo(x + r * 1.7 * tail, y + r * 0.25, x + r * 1.9 * tail, y - r * 0.5, x + r * 2.6 * tail, y - r * 0.06); c.stroke(); c.restore(); }
    const q = el(x, y - r, r, r); vol(c, q, [x - r, y - r * 2, r * 2, r * 2], col, { b: r * 0.16, lo: 0.4 }); c.save(); c.clip(q); c.translate(x, y - r); c.lineCap = 'round';
    for (const [rot, n] of [[0.5, 5], [-0.7, 5], [1.7, 4]]) { c.save(); c.rotate(rot); for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) * r * 0.2; c.strokeStyle = i % 2 ? rgba(WHITE, 0.38) : rgba(mix(col, PLUM, 0.5), 0.28); c.lineWidth = r * 0.07; c.beginPath(); c.ellipse(d * 0.4, 0, r * 0.95, Math.max(2, r * 0.3 + Math.abs(d)), 0, 0.1 + i * 0.1, Math.PI * 0.95); c.stroke(); } c.restore(); }
    c.restore();
  }
  function basket(c, x, y, w, h) {
    yarn(c, x - w * 0.26, y - h * 0.62, w * 0.22, '#FFB0D0', 0); yarn(c, x + w * 0.27, y - h * 0.62, w * 0.2, '#A9DCE9', 0); yarn(c, x + w * 0.01, y - h * 0.74, w * 0.24, '#FFE0A0', 0);
    shadow(c, x, y, w * 0.56, 15, 0.34);
    const b = P((p) => { p.moveTo(x - w / 2, y - h); p.quadraticCurveTo(x, y - h + 26, x + w / 2, y - h); p.quadraticCurveTo(x + w * 0.49, y - h * 0.2, x + w * 0.38, y - 6); p.quadraticCurveTo(x, y + 8, x - w * 0.38, y - 6); p.quadraticCurveTo(x - w * 0.49, y - h * 0.2, x - w / 2, y - h); });
    vol(c, b, [x - w / 2, y - h, w, h], '#F2CFA9', { b: 10, dark: '#B06F8F' });
    c.save(); c.clip(b); for (let j = 0; j < 7; j++) for (let i = -8; i <= 8; i++) { const px = x + i * 21 + (j % 2 ? 10 : 0), py = y - h + 22 + j * (h / 7), k = (i + j) & 1; c.fillStyle = k ? 'rgba(255,248,230,.5)' : 'rgba(190,120,110,.16)'; c.beginPath(); c.ellipse(px, py, 11, 5.5, k ? 0.25 : -0.25, 0, TAU); c.fill(); } c.restore();
    vol(c, P((p) => { p.moveTo(x - w / 2 - 8, y - h - 8); p.quadraticCurveTo(x, y - h + 20, x + w / 2 + 8, y - h - 8); p.quadraticCurveTo(x + w / 2 + 16, y - h + 8, x + w / 2 + 2, y - h + 14); p.quadraticCurveTo(x, y - h + 42, x - w / 2 - 2, y - h + 14); p.quadraticCurveTo(x - w / 2 - 16, y - h + 8, x - w / 2 - 8, y - h - 8); }), [x - w / 2 - 8, y - h - 8, w + 16, 44], '#FFD6E7', { b: 6 });
    vol(c, heart(x, y - h * 0.42, 24), [x - 26, y - h * 0.42 - 24, 52, 46], '#FF9CC6', { b: 4 });
  }
  /** คอนโดแมว */
  function catTree(c, x, y, k = 1) {
    c.save(); c.translate(x, y); c.scale(k, k); shadow(c, 0, 0, 170, 20, 0.34);
    const post = (px, y0, y1) => { const q = rr(px - 20, y0, 40, y1 - y0, 8); vol(c, q, [px - 20, y0, 40, y1 - y0], '#F6DDBE', { b: 7, dark: '#B57A8C' }); c.save(); c.clip(q); c.strokeStyle = 'rgba(190,130,120,.3)'; c.lineWidth = 3; for (let v = y0 - 10; v < y1 + 10; v += 11) { c.beginPath(); c.moveTo(px - 22, v); c.quadraticCurveTo(px, v + 8, px + 22, v); c.stroke(); } c.restore(); };
    const pad = (px, py, w, col, h = 34) => { c.save(); c.filter = 'blur(6px)'; c.globalAlpha = 0.28; c.fillStyle = '#7A4FB6'; c.fill(rr(px - w / 2 + 12, py + h - 6, w - 24, 16, 8)); c.restore(); vol(c, rr(px - w / 2, py, w, h, h / 2), [px - w / 2, py, w, h], col, { b: 7 }); };
    post(-92, -186, -20); post(96, -300, -20); post(-14, -452, -290);
    pad(0, -36, 320, '#E6C4F0', 40);
    vol(c, P((p) => { p.moveTo(-160, -176); p.lineTo(-168, -330); p.quadraticCurveTo(-164, -348, -148, -338); p.lineTo(-112, -306); p.lineTo(-60, -306); p.lineTo(-24, -338); p.quadraticCurveTo(-8, -348, -4, -330); p.lineTo(-12, -176); p.quadraticCurveTo(-86, -166, -160, -176); }), [-168, -344, 164, 170], '#FFC9DF', { b: 10 });
    const ho = el(-86, -234, 42, 42); c.fillStyle = '#9C78CC'; c.fill(ho); c.save(); c.clip(ho); c.filter = 'blur(7px)'; c.lineWidth = 16; c.strokeStyle = 'rgba(84,46,146,.5)'; c.translate(3, 6); c.stroke(ho); c.restore();
    pad(-86, -190, 190, '#F3D3F0', 28); pad(96, -316, 170, '#D8C4F8'); pad(-14, -476, 190, '#FFD9EA', 40);
    c.strokeStyle = 'rgba(170,120,190,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, -286); c.quadraticCurveTo(154, -240, 150, -216); c.stroke(); vol(c, el(150, -198, 19, 19), [131, -217, 38, 38], '#FFE09A', { b: 4, dark: '#E39A4C' });
    c.restore();
  }
  function pouf(c, x, y, w, h, col) {
    shadow(c, x, y - 2, w * 0.54, 15, 0.34);
    const q = P((p) => { p.moveTo(x - w * 0.42, y - h); p.quadraticCurveTo(x, y - h * 1.18, x + w * 0.42, y - h); p.bezierCurveTo(x + w * 0.58, y - h * 0.7, x + w * 0.56, y - h * 0.1, x + w * 0.38, y - 4); p.quadraticCurveTo(x, y + 8, x - w * 0.38, y - 4); p.bezierCurveTo(x - w * 0.56, y - h * 0.1, x - w * 0.58, y - h * 0.7, x - w * 0.42, y - h); }); vol(c, q, [x - w / 2, y - h, w, h], col, { b: 12 });
    c.save(); c.clip(q); c.filter = 'blur(3px)'; c.lineWidth = 5; c.strokeStyle = 'rgba(130,86,186,.26)'; for (const k of [-0.62, -0.22, 0.22, 0.62]) { c.beginPath(); c.moveTo(x + k * w * 0.1, y - h * 1.06); c.quadraticCurveTo(x + k * w * 0.72, y - h * 0.6, x + k * w * 0.52, y); c.stroke(); } c.restore();
    vol(c, el(x, y - h * 1.06, 11, 7), [x - 11, y - h * 1.06 - 7, 22, 14], '#FFE3A6', { b: 3 });
  }
  function fish(c, x, y, s, col, rot = 0) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    vol(c, P((p) => { p.moveTo(44, 0); p.quadraticCurveTo(86, -38, 96, -30); p.quadraticCurveTo(84, 0, 96, 30); p.quadraticCurveTo(86, 38, 44, 0); }), [44, -36, 54, 72], mix(col, WHITE, 0.2), { b: 6 });
    vol(c, P((p) => { p.moveTo(-70, 0); p.bezierCurveTo(-58, -50, 26, -54, 60, 0); p.bezierCurveTo(26, 54, -58, 50, -70, 0); }), [-70, -44, 130, 88], col, { b: 9 });
    c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.65)'; for (const dx of [-8, 14, 34]) { c.beginPath(); c.arc(dx - 12, 0, 18, -0.8, 0.8); c.stroke(); }
    c.fillStyle = '#5E4696'; c.beginPath(); c.arc(-44, -7, 6, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(-46, -9, 2.2, 0, TAU); c.fill();
    c.restore();
  }

  /** เบลอทั้งชั้นให้ฉากอยู่หลังระยะโฟกัส: เผื่อขอบซ้ายขวาจากอีกฝั่ง ต่อวนแล้วไม่เห็นรอย */
  function blurWrap(c, H, px) {
    const pad = 24, t = document.createElement('canvas'); t.width = W + pad * 2; t.height = H; const g = t.getContext('2d'); for (const dx of [-W, 0, W]) g.drawImage(c.canvas, dx + pad, 0);
    c.save(); c.clearRect(0, 0, W, H); c.filter = `blur(${px}px)`; c.drawImage(t, -pad, 0); c.restore();
  }

  // ══ ชั้นภาพ ══
  return {
    // พู่กันชุดนี้ให้ฉากอื่นยืมใช้ (ครัวของหน้าให้อาหาร tools/feed-art/) — ลายมือเดียวกันทั้งเกม
    kit: { ...K, TAU, P, rr, el, cl, ease, deep, vol, shadow, paw, heart, star5, ear, drape, catWindow, kitten, pot, curtain, shelf, frameArt, clock, yarn, basket, fish },
    sky(c, w, h, { softSky }) { softSky(c, w, h); },
    far: { h: 1180, draw(c, H) {
      const FL = H - 322, RAIL = H - 500, X = 690;   // เส้นพื้นห้อง · คิ้วไม้กลางผนัง · กลางหน้าต่าง
      // วอลเปเปอร์ลายทาง + อุ้งเท้า/ดาว
      c.fillStyle = 'rgba(255,255,255,.075)'; for (let i = 1; i < 24; i += 2) c.fillRect(i * 100, 0, 100, RAIL);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 24; i++) { const x = i * 100 + 50, y = 70 + j * 92 + (i % 2) * 46; if (y > RAIL - 20) continue; if ((i + j) % 3) paw(c, x, y, 1, WHITE, 0.15, (i * 7 % 5 - 2) * 0.12); else { c.fillStyle = 'rgba(255,236,190,.2)'; c.fill(star5(x, y, 13)); } }
      // ไม้บุผนังครึ่งล่าง
      c.fillStyle = vgrad(c, RAIL, FL, [[0, '#E9D3F6'], [1, '#D3B7EE']]); c.fillRect(0, RAIL, W, FL - RAIL);
      for (let i = 0; i < 12; i++) vol(c, rr(i * 200 + 18, RAIL + 34, 164, FL - RAIL - 66, 18), [i * 200 + 18, RAIL + 34, 164, FL - RAIL - 66], '#E4CEF5', { b: 3.5, hi: 0.6, lo: 0.24 });
      c.save(); c.filter = 'blur(5px)'; c.fillStyle = 'rgba(122,79,182,.26)'; c.fillRect(-20, RAIL + 14, W + 40, 12); c.restore();
      c.fillStyle = vgrad(c, RAIL - 12, RAIL + 14, [[0, '#FFF8FD'], [1, '#E3C8F1']]); c.fillRect(0, RAIL - 12, W, 26); c.fillStyle = vgrad(c, FL - 24, FL + 4, [[0, '#FFF5FC'], [1, '#D9BDEC']]); c.fillRect(0, FL - 24, W, 28);
      // พื้นห้อง
      c.fillStyle = vgrad(c, FL + 4, H, [[0, '#D3B0E6'], [0.3, '#C6A2E4'], [1, '#B08CDC']]); c.fillRect(0, FL + 4, W, H - FL);
      c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(112,70,172,.3)'; c.fillRect(-20, FL + 2, W + 40, 13); c.restore();
      const rows = [4, 26, 62, 112, 180, 270]; c.fillStyle = 'rgba(255,240,255,.2)'; for (let i = 1; i < rows.length; i++) { c.fillRect(0, FL + rows[i], W, 2.4); for (let k = 0; k < 8; k++) c.fillRect((k + (i % 2) * 0.5) * 300, FL + rows[i - 1], 2.4, rows[i] - rows[i - 1]); }
      // แสงจากหน้าต่างทาบพื้น
      c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(13px)'; for (const [a, b] of [[560, 690], [724, 854]]) { const g = c.createLinearGradient(0, FL, 0, H - 60); g.addColorStop(0, 'rgba(255,226,220,.6)'); g.addColorStop(1, 'rgba(255,220,236,.1)'); c.fillStyle = g; c.beginPath(); c.moveTo(a + 60, FL + 14); c.lineTo(b + 60, FL + 14); c.lineTo(b + 230, H - 70); c.lineTo(a + 200, H - 70); c.fill(); } c.restore();
      lights(c, 196, 6, 58);
      catWindow(c, X, RAIL - 10, 428, 452);
      vol(c, rr(X - 400, RAIL - 538, 800, 17, 8), [X - 400, RAIL - 538, 800, 17], '#FFE3A6', { b: 4 }); for (const sg of [-1, 1]) paw(c, X + sg * 414, RAIL - 530, 1.9, '#FFDD98');
      for (const sg of [-1, 1]) curtain(c, X + sg * 228, RAIL - 532, RAIL + 142, RAIL - 190, sg, '#FFCBE2');
      // ชั้นลอย กรอบรูป นาฬิกา
      shelf(c, 178, RAIL - 60, 208); pot(c, 130, RAIL - 60, 0.95, ['#93D2B4', '#B2E4C6'], ['#FFE3A3', '#FFFFFF', '#FFB3D2']); vol(c, star5(222, RAIL - 92, 36), [186, RAIL - 128, 72, 72], '#FFE39A', { b: 5, dark: '#E9A44C' });
      frameArt(c, 176, RAIL - 310, 138, 168, [[0, '#CDB5F8'], [1, '#FFC9E0']], (g) => paw(g, 176, RAIL - 310, 3, '#FFF6FB', 0.95));
      clock(c, 1170, RAIL - 330, 70);
      frameArt(c, 1196, RAIL - 126, 176, 130, [[0, '#A9C9F8'], [1, '#FFE3EA']], (g) => { cloud(g, rng(5), 1196, RAIL - 76, 170, 60, ['#C9A8E8', '#DDC0F2', '#F3DDF6', '#FFF6FC', '#FFFFFF'], {}); g.fillStyle = '#FFF0BC'; g.beginPath(); g.arc(1226, RAIL - 152, 13, 0, TAU); g.fill(); });
      table(c, 1300, FL + 74); bed(c, 1775, FL + 112);
      wrap(c, 2322, 240, (g) => houseShelf(g, 0, FL + 62));
      // พรมขนฟู
      const r = rng(61), RX = 1010, RY = H - 92; shadow(c, RX, RY + 10, 430, 62, 0.24);
      for (let i = 0; i < 120; i++) { const a = i / 120 * TAU, q = 15 + r() * 9; c.fillStyle = i % 3 ? '#FFE3F0' : '#FFD2E6'; c.beginPath(); c.arc(RX + Math.cos(a) * 418, RY + Math.sin(a) * 58, q, 0, TAU); c.fill(); }
      vol(c, el(RX, RY, 420, 58), [RX - 420, RY - 58, 840, 116], '#FFE9F4', { b: 14, lo: 0.3 }); c.strokeStyle = 'rgba(246,170,206,.5)'; c.lineWidth = 8; c.beginPath(); c.ellipse(RX, RY, 350, 44, 0, 0, TAU); c.stroke();
      c.save(); c.translate(RX, RY); c.scale(1, 0.34); paw(c, 0, 0, 7, '#FBC0DA', 0.75); c.restore();
      // หมอกม่วงบาง ๆ ให้เฟอร์นิเจอร์ถอยไปข้างหลัง + บนสุดจางหายเป็นฟ้า (จอสูงกว่าแบบจะไม่เห็นขอบภาพ)
      c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = vgrad(c, 0, H, [[0, 'rgba(208,178,238,.36)'], [0.6, 'rgba(208,178,238,.34)'], [1, 'rgba(190,156,232,.34)']]); c.fillRect(0, 0, W, H);
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = vgrad(c, 0, 128, [[0, 'rgba(0,0,0,1)'], [0.3, 'rgba(0,0,0,.84)'], [0.7, 'rgba(0,0,0,.24)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, W, 128); c.restore();
      blurWrap(c, H, 1.7);
    } },
    mid: { h: 620, draw(c, H) {
      const B = H - 118;
      wrap(c, 2232, 240, (g) => catTree(g, 0, B - 26, 0.98));
      wrap(c, 1370, 240, (g) => basket(g, 0, B + 10, 208, 150)); wrap(c, 1590, 240, (g) => yarn(g, 0, B + 26, 40, '#C6A6F6', 1));
      wrap(c, 1810, 240, (g) => { pouf(g, 0, B + 18, 230, 118, '#FFC3DC'); fish(g, 4, B - 138, 0.86, '#A8DDEB', -0.16); });
      wrap(c, 620, 240, (g) => yarn(g, 0, B + 34, 46, '#FFE0A0', -0.8));
      c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(208,178,238,.24)'; c.fillRect(0, 0, W, H); c.restore();
      blurWrap(c, H, 1);
    } },
    near: { h: 420, draw(c, H) {
      const PK = ['#CB8FCB', '#E3ADD6', '#F7CFE5', '#FFEFF6', '#FFFFFF'], LV = ['#A183DA', '#BFA2EA', '#DECAF7', '#F7EEFF', '#FFFFFF'], PC = ['#D095C4', '#E9B2CE', '#FBD3DE', '#FFF0F2', '#FFFFFF'];
      [[150, 600, 226, PK, 31], [430, 420, 140, LV, 38], [2290, 560, 196, PC, 35], [2010, 380, 140, PK, 36], [1300, 520, 112, LV, 37]].forEach(([x, w, h, p, s]) => wrap(c, x, w, (g) => cloud(g, rng(s), 0, H - 40, w, h, p, { foot: 0 })));
      cloudSea(c, rng(163), H, H - 96, 92, LV, { rows: 1, dy: 60, amp: 14, sink: 0.4 });
      const pil = (x, y, s, col, k, rot) => wrap(c, x, 120, (g) => { g.translate(0, y); g.rotate(rot); shadow(g, 4, s * 0.86, s * 0.9, s * 0.2, 0.28); vol(g, k ? star5(0, 0, s) : heart(0, 0, s * 0.82), [-s, -s, s * 2, s * 2], col, { b: s * 0.16, lo: 0.36 }); });
      pil(690, H - 92, 56, '#FF9FC8', 0, -0.16); pil(1600, H - 88, 60, '#FFE08E', 1, 0.14);
    } },
  };
}
