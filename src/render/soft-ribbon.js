/**
 * เส้นแสงพลิ้ว ๆ ใช้ร่วมกันทุกเวท (เวทม่วง mage-magic.js · ออร่าผู้คุ้มครอง guardian-aura.js)
 *   softInk({ main, light, white, ...สีเสริม }) → { ribbon, swirl, spark } ของสีชุดนั้น (ค่าสี = [r, g, b])
 *   ribbon ริบบิ้นหัวท้ายเรียวขอบฟุ้ง · swirl ริบบิ้นตามวงรี · spark ประกายสี่แฉก
 * ผู้ใช้สั่ง 30 ธ.ค.: เส้นต้องพลิ้ว ไม่แข็ง → ห้ามใช้ stroke ความหนาเท่ากันทั้งเส้น หรือเส้นประ
 */
const sin = Math.sin, cos = Math.cos, mix = (a, b, k) => a + (b - a) * k;

// ── ริบบิ้น: เส้นที่หนาบางไม่เท่ากันตลอดเส้น ──
/** pts = [[x, y, ครึ่งความหนา], ...] ต่อเป็นรูปปิดโค้งเรียบ */
function shape(c, pts) {
  const n = pts.length, L = [], R = []; if (n < 3) return false;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = pts[i][2]; L.push([pts[i][0] - dy / d * w, pts[i][1] + dx / d * w]); R.push([pts[i][0] + dy / d * w, pts[i][1] - dx / d * w]); }
  const run = (q) => { for (let i = 1; i < q.length - 1; i++) c.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2); c.lineTo(...q[q.length - 1]); };
  c.beginPath(); c.moveTo(...L[0]); run(L); R.reverse(); c.lineTo(...R[0]); run(R); c.closePath(); return true;
}

export function softInk(INKS) {
  const ink = (n, a) => `rgba(${INKS[n]},${a})`;
  /** พู่กันนุ่ม (แคชภาพเดียว): แตะเรียงถี่ ๆ ตามเส้น = แสงฟุ้งขอบเนียน ไม่เห็นเป็นชั้น */
  let mist = null;
  function brush(c, pts, wide, a, both) {
    if (!mist) { mist = document.createElement('canvas'); mist.width = mist.height = 48; const g = mist.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24); for (let i = 0; i <= 8; i++) { const k = i / 8; r.addColorStop(k, ink('main', (Math.exp(-k * k * 4.2) - 0.015) * (1 - k ** 6))); } g.fillStyle = r; g.fillRect(0, 0, 48, 48); }
    const a0 = c.globalAlpha, n = pts.length - 1; let left = 0;
    for (let i = 1; i <= n; i++) { const [x0, y0, w0] = pts[i - 1], [x1, y1, w1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0); while (left <= d) { const k = d ? left / d : 0, u = (i - 1 + k) / n, r = mix(w0, w1, k) * wide + 2.5; c.globalAlpha = a0 * a * (both ? sin(Math.PI * u) : u ** 0.8); c.drawImage(mist, mix(x0, x1, k) - r, mix(y0, y1, k) - r, r * 2, r * 2); left += Math.max(5, r * 0.56); } left -= d; }
    c.globalAlpha = a0;
  }
  /** ระบายริบบิ้น: ฟุ้งนอก → เนื้อสี → แกนสว่าง · จางจากหาง (จุดแรก) ไปหัว (จุดท้าย) · both = จางทั้งสองปลาย */
  function ribbon(c, pts, { a = 1, both = false, body = 'main', core = 'white', soft = 1, thin = false } = {}) {
    if (pts.length < 3 || a <= 0.02) return; const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
    const fade = (n, k, mid = n) => { if (Math.hypot(x1 - x0, y1 - y0) < 2) return ink(n, k * 0.7); const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, ink(mid, 0)); g.addColorStop(both ? 0.5 : 0.62, ink(mid, k * (both ? 1 : 0.7))); g.addColorStop(1, ink(n, both ? 0 : k)); return g; };
    const lay = (z, fill) => { if (shape(c, z === 1 ? pts : pts.map(([x, y, w]) => [x, y, w * z]))) { c.fillStyle = fill; c.fill(); } };
    c.save(); c.globalAlpha *= a; if (soft) brush(c, pts, 3.3, 0.44 * soft, both); else if (thin) lay(2.8, fade('main', 0.16)); lay(1.1, fade(body, 0.6)); lay(0.62, fade('light', 0.72, body)); lay(0.28, fade(core, 0.95, 'light')); c.restore();
  }
  /** ประกายสี่แฉกเว้าโค้ง */
  function spark(c, x, y, r, rot, a, col = 'white') { if (a <= 0.02 || r <= 0.2) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.fillStyle = ink(col, 1); c.beginPath(); c.moveTo(0, -r); for (const [x1, y1] of [[r * 0.72, 0], [0, r], [-r * 0.72, 0], [0, -r]]) c.quadraticCurveTo(0, 0, x1, y1); c.fill(); c.restore(); }
  /** เส้นโค้งตามวงรี จากมุม from กวาดไป span เรเดียน หนาสุด wide · half = เฉพาะครึ่งหลัง (-1) / ครึ่งหน้า (1) */
  function swirl(c, x, y, rx, ry, from, span, wide, a, o = {}, half = 0, rise = 0) {
    const N = 16, all = []; for (let i = 0; i <= N; i++) { const u = i / N, t = from + span * u; all.push([x + cos(t) * rx * (o.spiral ? mix(o.spiral, 1, u) : 1), y + sin(t) * ry * (o.spiral ? mix(o.spiral, 1, u) : 1) - rise * u, Math.max(0.05, wide * (o.lead ? u ** 1.4 * (1 - u ** 9) * 1.3 : sin(Math.PI * u) ** 0.8) * (half ? 0.72 + 0.4 * sin(t) : 1)), sin(t)]); }
    if (!half) return ribbon(c, all, { a, both: !o.lead, ...o }); let run = [];          // วงที่อ้อมตัว: แยกช่วงหน้า/หลังตามมุม
    const flush = () => { if (run.length > 2) ribbon(c, run, { a, both: true, ...o }); run = []; }; for (const p of all) if (p[3] * half >= -0.12) run.push(p); else flush(); flush();
  }
  return { ribbon, swirl, spark };
}
