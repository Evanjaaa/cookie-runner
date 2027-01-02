/**
 * เครื่องมือกลางของตัวละครที่ขยับจากภาพ 8 เฟรมของผู้ใช้ (blossom-act.js · horn-act.js)
 *   ทุกเฟรมมีชิ้นชื่อเดียวกัน → เปลี่ยนท่าโดยเลื่อน/หมุนแต่ละชิ้นไปหาท่าถัดไป ไม่ใช่สลับภาพเฉย ๆ
 */
const sin = Math.sin, cos = Math.cos;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
/** สะบัดเลยท่าไปนิดแล้วเด้งกลับ */
export const snap = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export const nums = (s) => (s || '').split(/[\s,]+/).map(Number);
/** translate(x y) rotate(r) scale(a b) → [x, y, r, a, b] */
export const placed = (v) => { const g = (k) => nums(v.match(new RegExp(k + '\\(([^)]+)'))?.[1]), t = g('translate'), s = g('scale'); return [t[0] || 0, t[1] || 0, (g('rotate')[0] || 0) * Math.PI / 180, s[0] || 1, s[1] ?? s[0] ?? 1]; };

// ── เมทริกซ์ 2 มิติ [a b c d e f] ──
export const ONE = [1, 0, 0, 1, 0, 0], mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
export const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
/** หมุน/ยืดรอบ (px, py) แล้วเลื่อน */
export const turn = (px, py, { rot = 0, sx = 1, sy = 1, dx = 0, dy = 0 } = {}) => { const c = cos(rot), s = sin(rot), a = c * sx, b = s * sx, u = -s * sy, v = c * sy; return [a, b, u, v, px + dx - a * px - u * py, py + dy - b * px - v * py]; };
