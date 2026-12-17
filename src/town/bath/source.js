// src/town/bath/source.js — ต่อหน้าอาบน้ำเข้ากับข้อมูลจริง: น้องในห้องเลี้ยง (cats.js) + กระเป๋า (wallet.js)
// หน้า bath-lab.html ใช้ข้อมูลจำลองรูปเดียวกันนี้แทน (ไม่แตะของจริง)
import { catById, care } from '../../cats.js';
import { loadPref, savePref } from '../../storage.js';
import { wallet, useItem } from '../wallet.js';
import { kitLook } from '../home-cats.js';
import { stateOf } from './logic.js';

const OPENED = 'soapOpen', LAST = 'soapLast';   // ก้อนที่แกะกล่องแล้วแต่ยังไม่ได้ใช้ แยกตามโหมดกระเป๋า { server: { soaprose: 20 }, demo: {} } · สบู่ที่ใช้ล่าสุด

export function townSource(kits) {
  const key = () => (wallet().mode === 'server' ? 'server' : 'demo');
  const real = (c) => (c.kit.cat.demoLv ? null : catById(c.id));
  return {
    cats: () => kits.slice().sort((a, b) => (a.bowl ?? 9) - (b.bowl ?? 9)).slice(0, 5).map((k, i) => ({ kit: k, id: k.cat.id, name: k.name, look: kitLook(k.cat), bowl: k.bowl ?? i })),
    state(c) { const cat = real(c); return cat ? stateOf(cat) : { st: 'ok', wait: 0, clean: 34 }; },   // น้องตัวอย่าง (?kits) = มอมเสมอ
    bag: (id) => wallet().bag[id] || 0,
    opened: (id) => loadPref(OPENED, {})?.[key()]?.[id] ?? null,
    setOpened(id, n) { const all = loadPref(OPENED, {}) || {}; savePref(OPENED, { ...all, [key()]: { ...all[key()], [id]: n } }); },
    last: () => loadPref(LAST, null), setLast: (id) => savePref(LAST, id),
    use: useItem,
    /** อาบเสร็จแล้ว: นับเป็นการดูแล + EXP + ความผูกพัน · สบู่เหลว (และแชมพูหอมขวดเก่า) = สะอาดนานขึ้น · น้องตัวอย่าง = ไม่บันทึก */
    bathe: (c, s) => (real(c) ? care(c.id, 'bathe', { aff: s.aff, shampoo: s.kind === 'liq' }) : null),
  };
}
