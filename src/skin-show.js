// src/skin-show.js
// ─────────────────────────────────────────────────────────────
// ข้อมูลโชว์ของหน้าสกินชุดระดับ S (หน้ารายละเอียดชุด · แบบผู้ใช้ 5 ธ.ค. 2026)
//   การ์ดซ้ายล่าง: ป้ายชื่อสกิน + รูปการ์ด + ตรา S · กางออก = เอฟเฟกต์ · โทนสี 6 จุด · ปุ่มกระโดด/หมอบประจำสกิน
//   ใช้ใน main.js paintSkinV2 · CSS .od-skin-card ท้าย style.css
//
// ปุ่มกระโดด/หมอบ (keys) ตอนนี้เป็นไอคอนร่างไว้ก่อน — ผู้ใช้จะส่งของจริงมาอัปเดตทีหลัง (ผู้ใช้ 5 ธ.ค.)
// ชุด S ใหม่ = เพิ่มแถวที่นี่ (ไม่มีแถว = ใช้ค่ากลาง SKIN_SHOW_DEFAULT)
// ─────────────────────────────────────────────────────────────

export const SKIN_SHOW = {
  sweet: {
    fx: 'เอฟเฟคโปรยปรายประสุดหอมหวาน',
    tone: 'โทนสีหวานฉ่ำ',
    colors: ['#FF8FC0', '#FFC9E4', '#A8E8F2', '#C9B6F5', '#FFFDF8', '#FFB27A'],
    keysHd: 'ปุ่มสุดคิ้วหวานจนมดขึ้น',
    keys: ['cupcake', 'heart'],
  },
  princess: {
    fx: 'เอฟเฟคเกล็ดหิมะระยิบระยับ',
    tone: 'โทนสีฟ้าน้ำแข็ง',
    colors: ['#8FE0FF', '#DEF7FF', '#6FA8F0', '#C9B6F5', '#FFFFFF', '#FFC9E4'],
    keysHd: 'ปุ่มเจ้าหญิงหิมะแสนสวย',
    keys: ['snow', 'crown'],
  },
  noble: {
    fx: 'เอฟเฟคประกายทองสมฐานะคุณหนู',
    tone: 'โทนสีผู้ดีน้อย',
    colors: ['#8EC9F0', '#34477E', '#FFC93C', '#FFF0BC', '#FFFFFF', '#E87A7A'],
    keysHd: 'ปุ่มคุณหนูจอมซน',
    keys: ['crown', 'star'],
  },
  chawee: {
    fx: 'เอฟเฟคประกายทองวีไอพี',
    tone: 'โทนสีบอดี้การ์ดสุดเท่',
    colors: ['#2A2C36', '#5E6070', '#F2C65A', '#FFF3C4', '#FFFFFF', '#C9CED8'],
    keysHd: 'ปุ่มลับเฉพาะวีไอพี',
    keys: ['star', 'heart'],
  },
  sabai: {
    fx: 'เอฟเฟคดอกพิกุลโปรยกลิ่นหอม',
    tone: 'โทนสีชมพูยกดอกทอง',
    colors: ['#F49AC1', '#D9649C', '#F6C14E', '#FFF3C4', '#FFFFFF', '#FFD6E7'],
    keysHd: 'ปุ่มอ่อนช้อยแบบไทย',
    keys: ['flower', 'heart'],
  },
  jong: {
    fx: 'เอฟเฟคประกายทองลายไทย',
    tone: 'โทนสีฟ้าครามยกทอง',
    colors: ['#8ECDF2', '#3E5BA8', '#F6C14E', '#FFF3C4', '#FFFFFF', '#B63A35'],
    keysHd: 'ปุ่มหนุ่มไทยใจดี',
    keys: ['flower', 'star'],
  },
  fruit: {
    fx: 'เอฟเฟคผลไม้สดโปรยกระจาย',
    tone: 'โทนสีผลไม้สดใส',
    colors: ['#FF5C5C', '#FFB627', '#FFE07A', '#8BD44E', '#B06CE8', '#FF9AC4'],
    keysHd: 'ปุ่มผลไม้ฉ่ำ ๆ',
    keys: ['cherry', 'heart'],
  },
  lunar: {
    fx: 'เอฟเฟคแสงจันทร์โปรยประกาย',
    tone: 'โทนสีรัตติกาล',
    colors: ['#3A3A72', '#6B5CA5', '#8FA8F0', '#BFD2FF', '#EAF2FF', '#FFE8A3'],
    keysHd: 'ปุ่มแสงจันทร์นวลตา',
    keys: ['moon', 'star'],
  },
  rainbow: {
    fx: 'เอฟเฟคสายรุ้งเปล่งประกาย',
    tone: 'โทนสีเจ็ดสีสดใส',
    colors: ['#FF4D5E', '#FF9A3C', '#FFE04D', '#3FD98A', '#5BC8FF', '#A96BFF'],
    keysHd: 'ปุ่มสายรุ้งเจ็ดสี',
    keys: ['star', 'heart'],
  },
  dryad: {
    fx: 'เอฟเฟคใบไม้มรกตปลิวไสว',
    tone: 'โทนสีป่ามรกต',
    colors: ['#256B3E', '#5FD35A', '#8BE87F', '#D6FFC9', '#FFF3C4', '#A47551'],
    keysHd: 'ปุ่มนางไม้แห่งพงไพร',
    keys: ['leaf', 'flower'],
  },
};

// ── ระดับ A (แบบผู้ใช้ 5 ธ.ค. 2026): โครงเดียวกับ S แต่ไม่มีปุ่มประจำสกิน (ไม่มี keys) · ป้าย A ──
Object.assign(SKIN_SHOW, {
  bow: {
    fx: 'ใส่แล้วแบ๊วเหมือนโบว์โรยกากเพชร',
    tone: 'โทนสีหวานฉ่ำ',
    colors: ['#FF8FC0', '#FFC9E4', '#A8E8F2', '#C9B6F5', '#FFFDF8', '#FFB27A'],
  },
  ninja: {
    fx: 'ใส่แล้วว่องไวเหมือนนินจาตัวจิ๋ว',
    tone: 'โทนสีส้มแดงปราดเปรียว',
    colors: ['#E8463F', '#FF8A3D', '#FFC46B', '#3A3A48', '#FFFFFF', '#F2E2CC'],
  },
  chef: {
    fx: 'ใส่แล้วหอมกรุ่นเหมือนขนมเพิ่งออกเตา',
    tone: 'โทนสีครีมนมสด',
    colors: ['#FFFFFF', '#FFF3DC', '#F4D9A8', '#E8A86B', '#FF9AB0', '#A8DCF0'],
  },
  pirate: {
    fx: 'ใส่แล้วซ่าเหมือนโจรสลัดออกล่าสมบัติ',
    tone: 'โทนสีทะเลลายทาง',
    colors: ['#2E4A8C', '#5E8FD6', '#FFFFFF', '#D9463E', '#F2C65A', '#3A3A48'],
  },
  hoodie: {
    fx: 'ใส่แล้วชิลเหมือนเดินเล่นริมถนน',
    tone: 'โทนสีสตรีทสบาย ๆ',
    colors: ['#8FA8F0', '#C9B6F5', '#FFB3D1', '#5E6070', '#FFFFFF', '#FFE07A'],
  },
  tiara: {
    fx: 'ใส่แล้วงามเหมือนเจ้าหญิงตัวน้อย',
    tone: 'โทนสีฟ้าเกล็ดหิมะ',
    colors: ['#BFEEFF', '#8FE0FF', '#DEF7FF', '#C9B6F5', '#FFFFFF', '#FFE07A'],
  },
  rocker: {
    fx: 'ใส่แล้วเท่เหมือนขึ้นเวทีคอนเสิร์ต',
    tone: 'โทนสีร็อกสุดเท่',
    colors: ['#2A2C36', '#5E6070', '#C9CED8', '#E8463F', '#A96BFF', '#FFFFFF'],
  },
  nurse: {
    fx: 'ใส่แล้วอบอุ่นเหมือนพยาบาลใจดี',
    tone: 'โทนสีขาวชมพูอ่อนโยน',
    colors: ['#FFFFFF', '#FFE3EE', '#FF9AB8', '#E8465A', '#A8E8F2', '#FFF3DC'],
  },
  wizard: {
    fx: 'ใส่แล้วขลังเหมือนร่ายเวทดวงดาว',
    tone: 'โทนสีม่วงราตรีดาวพราว',
    colors: ['#3A3A72', '#6B5CA5', '#A96BFF', '#C9B6F5', '#FFE07A', '#FFFFFF'],
  },
  sailor: {
    fx: 'ใส่แล้วสดใสเหมือนลมทะเลยามเช้า',
    tone: 'โทนสีกะลาสีน้ำทะเล',
    colors: ['#FFFFFF', '#2E4A8C', '#5EB8F2', '#BFEEFF', '#E8463F', '#FFE07A'],
  },
});

export const SKIN_SHOW_DEFAULT = {
  fx: 'เอฟเฟคประกายโปรยตามตัว',
  tone: 'โทนสีประจำชุด',
  colors: ['#FF8FC0', '#FFC9E4', '#A8E8F2', '#C9B6F5', '#FFFFFF', '#FFE07A'],
  keysHd: 'ปุ่มประจำสกิน',
  keys: ['star', 'heart'],
};

/** ป้ายใต้ปุ่มสองปุ่ม (ลำดับเดียวกับ keys) */
export const SKIN_KEY_LABEL = ['กระโดด', 'หมอบ'];

// ── ไอคอนปุ่มร่าง (SVG 64×64 · ฐานวงกลมวุ้นอยู่ใน CSS .osk-key) ──
const SHINE = '<ellipse cx="25" cy="22" rx="5" ry="3" fill="#fff" opacity=".75" transform="rotate(-30 25 22)"/>';
const ICONS = {
  cupcake:
    '<path d="M18 36h28l-4 17a3 3 0 0 1-3 2H25a3 3 0 0 1-3-2z" fill="#9FE3EC"/>'
    + '<path d="M26 37l1.6 17M32 37v17M38 37l-1.6 17" stroke="#fff" stroke-width="2.2" opacity=".85"/>'
    + '<path d="M15 37c-2-6 3-11 8-11 1-6 6-9 10-9s9 3 10 9c5 0 10 5 8 11z" fill="#FF8FC0"/>'
    + '<path d="M21 31c3-2 6-2 9 0M34 27c3-2 6-1 8 1" stroke="#FFD0E6" stroke-width="2.2" stroke-linecap="round" fill="none"/>'
    + '<circle cx="33" cy="14" r="5" fill="#F0365A"/><path d="M33 9c1-3 3-4 6-4" stroke="#4FA34A" stroke-width="2" fill="none" stroke-linecap="round"/>'
    + '<circle cx="31.5" cy="12.5" r="1.5" fill="#fff" opacity=".8"/>',
  heart:
    '<path d="M32 53C17 43 11 35 11 26c0-7 5-12 11-12 4 0 8 2 10 6 2-4 6-6 10-6 6 0 11 5 11 12 0 9-6 17-21 27z" fill="#FF6FAE"/>'
    + '<path d="M32 46c-9-6-14-12-14-18 0-4 3-7 6-7" stroke="#FFC0DC" stroke-width="3" fill="none" stroke-linecap="round"/>' + SHINE,
  star:
    '<path d="M32 9l6.6 13.7 15 2-11 10.4 2.8 14.9L32 42.8 18.6 50l2.8-14.9-11-10.4 15-2z" fill="#FFCF3F" stroke="#FFB020" stroke-width="2" stroke-linejoin="round"/>'
    + SHINE,
  moon:
    '<path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#FFE07A" stroke="#F3B93A" stroke-width="2"/>'
    + '<circle cx="47" cy="17" r="2.2" fill="#FFF3C4"/><circle cx="53" cy="27" r="1.4" fill="#FFF3C4"/>',
  flower:
    '<g fill="#FF9AC4">' + [0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="19" rx="8" ry="11" transform="rotate(${a} 32 32)"/>`).join('') + '</g>'
    + '<circle cx="32" cy="32" r="7" fill="#FFD34D"/><circle cx="30" cy="30" r="2" fill="#fff" opacity=".8"/>',
  snow:
    '<g stroke="#5EC4F2" stroke-width="4" stroke-linecap="round">'
    + [0, 60, 120].map((a) => `<path d="M32 10v44M27 15l5 5 5-5M27 49l5-5 5 5" transform="rotate(${a} 32 32)" fill="none"/>`).join('') + '</g>'
    + '<circle cx="32" cy="32" r="4" fill="#DEF7FF"/>',
  leaf:
    '<path d="M14 50C14 26 30 12 52 12c0 24-14 40-38 38z" fill="#5FD35A"/>'
    + '<path d="M14 50C24 38 33 29 44 20" stroke="#D6FFC9" stroke-width="3" fill="none" stroke-linecap="round"/>' + SHINE,
  crown:
    '<path d="M12 44l-2-24 12 10 10-16 10 16 12-10-2 24z" fill="#FFCF3F" stroke="#F0A81E" stroke-width="2" stroke-linejoin="round"/>'
    + '<rect x="12" y="44" width="40" height="7" rx="2" fill="#F5B428"/>'
    + '<circle cx="32" cy="36" r="3.4" fill="#FF6FAE"/><circle cx="21" cy="38" r="2.4" fill="#7FD3F5"/><circle cx="43" cy="38" r="2.4" fill="#7FD3F5"/>',
  cherry:
    '<path d="M24 40c2-12 6-20 14-26M42 42c-2-10-3-19-4-28" stroke="#4FA34A" stroke-width="3" fill="none" stroke-linecap="round"/>'
    + '<path d="M38 14c5-4 11-3 14 1-5 3-10 3-14-1z" fill="#6CC35E"/>'
    + '<circle cx="23" cy="44" r="10" fill="#F0365A"/><circle cx="43" cy="46" r="10" fill="#FF4D5E"/>'
    + '<circle cx="19.5" cy="40.5" r="2.6" fill="#fff" opacity=".8"/><circle cx="39.5" cy="42.5" r="2.6" fill="#fff" opacity=".8"/>',
};
export function skinKeyIcon(id) {
  return `<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">${ICONS[id] || ICONS.star}</svg>`;
}
