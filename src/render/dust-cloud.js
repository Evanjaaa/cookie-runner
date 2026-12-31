/** ฝุ่นก้อนเมฆแบบการ์ตูน: พองฟูคลุมตัว แล้วแตกเป็นก้อนเล็กลอยหาย · t = เฟรมตั้งแต่เริ่ม (0..DUST_LEN) */
const TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v));
export const DUST_LEN = 44, DUST_FULL = 9;          // FULL = คลุมมิดตัวแล้ว (จังหวะสลับท่า)
const PUFFS = [[0, 0, 26], [-0.95, -0.35, 19], [-0.55, -0.95, 18], [0.15, -1.1, 20], [0.8, -0.72, 18], [1.05, 0.05, 19], [0.7, 0.72, 18], [-0.05, 0.86, 19], [-0.8, 0.52, 18]];
export function drawDustCloud(c, x, y, t, s = 1) {
  if (t < 0 || t >= DUST_LEN) return;
  const grow = 1 - (1 - clamp(t / DUST_FULL)) ** 3, out = clamp((t - 17) / (DUST_LEN - 17)), shake = t < 17 ? Math.sin(t * 1.7) * 1.6 : 0;
  const list = PUFFS.map(([px, py, r], i) => { const d = 27 * (0.35 + grow * 0.65) + out * 26, wob = 1 + Math.sin(t * 0.5 + i * 2) * 0.05; return [px * d, py * d * 0.92 - out * 10, r * grow * wob * (i ? 1 - out * 0.86 : Math.max(0, 1 - out * 9))]; }).filter((q) => q[2] > 0.6)
    .flatMap(([px, py, r], i) => { const a = i * 1.9 + 0.5; return [[px, py, r], [px + Math.cos(a) * r * 0.72, py + Math.sin(a) * r * 0.42 + r * 0.14, r * 0.62], [px - Math.cos(a) * r * 0.74, py - Math.sin(a) * r * 0.3 + r * 0.2, r * 0.54]]; });          // แต่ละก้อนมีสามปุย ตอนแตกออกจะยังดูเป็นเมฆ
  c.save(); c.translate(x + shake, y); c.scale(s, s); c.globalAlpha *= 1 - clamp((out - 0.55) / 0.45);
  const all = (dr, dx, dy, k = 1) => { c.beginPath(); for (const [px, py, r] of list) { c.moveTo(px + dx + (r + dr) * k, py + dy); c.arc(px + dx, py + dy, Math.max(0.1, (r + dr) * k), 0, TAU); } c.fill(); };
  c.fillStyle = '#6B3A22'; all(1.7, 0, 0); c.fillStyle = '#E8C9A6'; all(0, 0, 0); c.fillStyle = '#FFF1DC'; all(-1.6, -1.6, -3.2, 0.93);
  c.fillStyle = '#FFFFFF'; all(0, -4, -6.4, 0.46);
  // ขีดม้วนในก้อนเมฆ
  c.strokeStyle = 'rgba(150,96,62,.72)'; c.lineWidth = 1.8; c.lineCap = 'round';
  if (out < 0.12) for (const [px, py, r, a] of [[3, -3, 12, 0], [-24, 9, 6.5, 2.4], [19, -23, 6, 4.4]]) { c.beginPath(); for (let i = 0; i <= 22; i++) { const q = i / 22, w = a + t * 0.22 + q * 8.4, d = r * grow * (0.16 + q * 0.84); c.lineTo(px + Math.cos(w) * d, py + Math.sin(w) * d * 0.9); } c.stroke(); }          // ลมหมุนเป็นก้นหอย
  c.restore();
  // ดาวกระเด็น
  const k = clamp(t / 24); if (k < 1) { c.save(); c.translate(x, y); c.globalAlpha *= 1 - k ** 3; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4, d = 30 + (1 - (1 - k) ** 2) * 40, r = 5.5 * Math.sin(Math.min(1, k * 1.6 + 0.2) * Math.PI * 0.75); c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d * 0.85); c.rotate(t * 0.12 + i); c.beginPath(); for (let j = 0; j < 10; j++) { const q = j / 10 * TAU - Math.PI / 2, m = j % 2 ? r * 0.46 : r; c.lineTo(Math.cos(q) * m, Math.sin(q) * m); } c.closePath(); c.fillStyle = i % 2 ? '#FFB6D0' : '#FFD95A'; c.strokeStyle = '#6B3A22'; c.lineWidth = 1.4; c.lineJoin = 'round'; c.fill(); c.stroke(); c.restore(); } c.restore(); }
}
