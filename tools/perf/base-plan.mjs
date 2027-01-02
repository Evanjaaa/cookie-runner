// tools/perf/base-plan.mjs — ชุดทดสอบที่เช็ค "ผังตั้งต้น" ต้อง import ไฟล์นี้ก่อน layout.js
//   ปกติ layout.js ใช้ผังที่ผู้ใช้จัดเอง (src/town/plan/active.js) ซึ่งย้ายโซนได้ตามใจ ตัวเลขผังตั้งต้นจึงใช้เทียบไม่ได้
import BASE from '../../src/town/plan/base.js';
globalThis.__TOWN_PLAN = BASE;
