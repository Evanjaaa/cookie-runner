// src/town/candy/goods.js
// ─────────────────────────────────────────────────────────────
// ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026) — รายการของขาย: สายไหม 5 รูป × 5 สี · ลูกโป่ง 5 แบบ
//   ราคาต้องตรงกับ supabase/town-candy.sql (เทสเทียบใน tools/perf/town-candy.test.mjs)
//   ไฟล์นี้ไม่แตะหน้าเว็บ — ตัววาด ห้องออนไลน์ และเทส ใช้ร่วมกันได้
// รหัสที่ส่งให้เพื่อนในห้อง: f:<รูป>:<สี> = ถือสายไหม · b:<แบบ> = จูงลูกโป่ง
// ─────────────────────────────────────────────────────────────
export const PRICE = { floss: 120, balloon: 100 };
export const SHAPES = [
  { id: 'cat', name: 'หน้าแมว' }, { id: 'star', name: 'ดาว' }, { id: 'cloud', name: 'ก้อนเมฆ' }, { id: 'heart', name: 'หัวใจ' }, { id: 'fish', name: 'ปลาน้อย' },
];
export const COLORS = [
  { id: 'pink', name: 'สตรอว์เบอร์รี', dot: '#FFA9C6' }, { id: 'yellow', name: 'กล้วยหอม', dot: '#FFDC6E' }, { id: 'blue', name: 'โซดา', dot: '#9FD2FF' }, { id: 'purple', name: 'องุ่น', dot: '#CFA4F4' }, { id: 'mint', name: 'เมลอน', dot: '#9BE3B4' },
];
export const BALLOONS = [
  { id: 'cat', hue: 'pink', name: 'แมวยิ้ม' }, { id: 'star', hue: 'yellow', name: 'ดวงดาว' }, { id: 'moon', hue: 'blue', name: 'พระจันทร์' }, { id: 'heart', hue: 'purple', name: 'หัวใจ' }, { id: 'paw', hue: 'mint', name: 'อุ้งเท้า' },
];
const has = (list, id) => list.some((x) => x.id === id);
export const flossCode = (shape, hue) => `f:${shape}:${hue}`;
export const balloonCode = (id) => `b:${id}`;
/** รหัส → { kind, shape, hue } · รหัสแปลก = null (ข้อมูลจากเพื่อนในห้องเชื่อไม่ได้) */
export function parseGood(code) {
  const [k, a, b] = String(code || '').split(':');
  if (k === 'f' && has(SHAPES, a) && has(COLORS, b)) return { kind: 'floss', shape: a, hue: b, code: `f:${a}:${b}` };
  const q = k === 'b' && BALLOONS.find((x) => x.id === a);
  return q ? { kind: 'balloon', shape: a, hue: q.hue, code: `b:${a}` } : null;
}
export const goodName = (g) => (g.kind === 'floss' ? `สายไหมรูป${SHAPES.find((x) => x.id === g.shape).name} รส${COLORS.find((x) => x.id === g.hue).name}` : `ลูกโป่ง${BALLOONS.find((x) => x.id === g.shape).name}`);
