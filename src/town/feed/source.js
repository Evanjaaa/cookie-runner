// src/town/feed/source.js — ต่อหน้าให้อาหารเข้ากับข้อมูลจริง: น้องในห้องเลี้ยง (cats.js) + กระเป๋า (wallet.js)
// หน้า feed-lab.html ใช้ข้อมูลจำลองรูปเดียวกันนี้แทน (ไม่แตะของจริง)
import { catById, pourBowl } from '../../cats.js';
import { loadPref, savePref } from '../../storage.js';
import { wallet, useItem } from '../wallet.js';
import { kitLook, kitDish } from '../home-cats.js';
import { stateOf, mealsToday } from './logic.js';

const HALF = 'feedHalf';   // ปลาที่หั่นแล้วเหลือค้างอีกมื้อ แยกตามโหมดกระเป๋า { server: { fish: 1 }, demo: {} }

export function townSource(kits) {
  const key = () => (wallet().mode === 'server' ? 'server' : 'demo');
  const real = (c) => (c.kit.cat.demoLv ? null : catById(c.id));
  return {
    /** น้องที่มีชามของตัวเอง เรียงตามชามซ้าย → ขวา */
    cats: () => kits.filter((k) => k.bowl != null).sort((a, b) => a.bowl - b.bowl).map((k) => ({ kit: k, id: k.cat.id, name: k.name, look: kitLook(k.cat), bowl: k.bowl })),
    noBowl: () => kits.filter((k) => k.bowl == null).map((k) => k.name),
    state(c) {
      const dish = kitDish(c.kit), cat = real(c), meals = cat ? mealsToday(cat) : { done: 0, goal: 2, left: 2 };
      if (dish) return { st: 'dish', wait: 0, dish: dish.food, meals };
      return { ...(cat ? stateOf(cat) : { st: 'ok', wait: 0 }), dish: null, meals };   // น้องตัวอย่าง (?kits) = หิวเสมอ
    },
    bag: (id) => wallet().bag[id] || 0,
    half: (id) => Number(loadPref(HALF, {})?.[key()]?.[id]) || 0,
    setHalf(id, n) { const all = loadPref(HALF, {}) || {}; savePref(HALF, { ...all, [key()]: { ...all[key()], [id]: n } }); },
    use: useItem,
    /** เทให้น้องแล้ว: นับมื้อ + EXP + อาหารค้างในชาม (น้องตัวอย่าง = ไม่บันทึก) */
    feed: (c, m) => (real(c) ? pourBowl(c.id, m.dish, m.aff) : null),
  };
}
