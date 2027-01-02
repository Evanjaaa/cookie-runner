// src/town/gate-aura.js
// ─────────────────────────────────────────────────────────────
// ออร่าประตูวาป — ซุ้มสวนดอกไม้ในเมือง + ซุ้มขากลับในสวน
//   ดีไซน์เดิมของเกม (วงแสงนุ่มขาว → ชมพู → ม่วงจาง + ประกายวนเข้ากลาง) ผู้ใช้ 25 ธ.ค. 2026: "ออร่าเก่าสวยกว่า แค่เพิ่มให้สว่างขึ้น"
//   กลางคืนลดลงเท่าเวอร์ชันแรก (n = 1 · ผู้ใช้ 25 ธ.ค. "กลางคืนสว่างไปหน่อย") · ห้ามใส่เกลียว วงแหวน หรือขอบ — ปรับได้แค่ความเข้มของแสง · วาดก่อนตัวซุ้ม แสงจึงอยู่ในช่องประตู
// ─────────────────────────────────────────────────────────────
const TAU = Math.PI * 2;
const sparkle = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x, y, x + r * 2, y); c.quadraticCurveTo(x, y, x, y + r * 2); c.quadraticCurveTo(x, y, x - r * 2, y); c.quadraticCurveTo(x, y, x, y - r * 2); c.fill(); };
/** วงแสงไล่สี รัศมี 1 หน่วย (ผู้เรียก scale เอง) */
function disc(c, ...stops) {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [s, col] of stops) g.addColorStop(s, 'rgba(' + col + ')');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill();
}

/** ออร่าในช่องประตู: กลาง (cx, cy) ครึ่งกว้าง rx ครึ่งสูง ry · a = ความเข้ม · n = กลางคืนแค่ไหน 0–1 (1 = สีและความเข้มของเวอร์ชันแรก) */
export function drawGateAura(c, cx, cy, rx, ry, t, a = 1, n = 0) {
  const beat = 0.5 + 0.5 * Math.sin(t * 0.04);
  c.save();
  // แสงฟุ้งออกรอบประตู (ส่วนที่เพิ่มให้สว่างขึ้น)
  c.save(); c.translate(cx, cy); c.scale(rx * 1.7, ry * 1.42); c.globalAlpha = a * (0.6 + beat * 0.16) * (1 - n);
  disc(c, [0, '255,234,249,.8'], [0.5, '255,208,240,.36'], [0.76, '228,190,255,.14'], [1, '212,180,255,0']); c.restore();
  // วงแสงเดิม: ไล่สีเป็นวงกลม ตัดด้วยวงรีของประตู (สีและสัดส่วนเดิม ความเข้มเพิ่ม)
  c.save(); c.globalAlpha = a; const R = Math.max(rx, ry), g = c.createRadialGradient(cx, cy, 2, cx, cy, R);
  for (const [s, col, day, dark] of [[0, '255,255,255', 1, 0.6], [0.2, '255,243,252', 0.95, 0.49], [0.45, '255,206,238', 0.8, 0.35], [0.74, '238,198,253', 0.52, 0.16], [1, '214,184,255', 0.12, 0]]) g.addColorStop(s, 'rgba(' + col + ',' + (day + (dark - day) * n).toFixed(3) + ')');
  c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, TAU); c.fill(); c.restore();
  // ประกายหมุนวนเข้ากลาง (ทางเดินเดิม)
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.006 + i / 12) % 1, ang = i * 2.4 + u * 5, rr = 0.9 * (1 - u), x = cx + Math.cos(ang) * rx * rr, y = cy + Math.sin(ang) * ry * rr;
    c.globalAlpha = a * Math.sin(u * Math.PI) * 0.8 * (1 - n * 0.7); c.save(); c.translate(x, y); c.scale(6.4, 6.4); disc(c, [0, i % 2 ? '255,150,214,.9' : '190,140,255,.9'], [1, '230,150,240,0']); c.restore();
    c.globalAlpha = a * Math.sin(u * Math.PI) * (1 - n * 0.35); c.fillStyle = '#FFFFFF'; sparkle(c, x, y, 1.7);
  }
  c.restore();
}
