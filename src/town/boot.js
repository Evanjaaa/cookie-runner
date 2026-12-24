// src/town/boot.js — จุดเข้าของหน้าเมือง (town.html): หน้าโหลดขึ้นจอก่อน แล้วค่อยอ่านโค้ดเมือง (ดู ../painted.js)
import { painted } from '../painted.js';

painted().then(() => import('./main.js')).catch((e) => {
  window.meowSplash?.fail();   // ไฟล์โหลดไม่ครบ (เน็ตสะดุด) → โหลดหน้าใหม่เองไม่เกินสองครั้ง แล้วค่อยขึ้นปุ่ม "ลองใหม่" (src/splash.html)
  throw e;
});
