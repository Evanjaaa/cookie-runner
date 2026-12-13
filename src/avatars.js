// รูปโปรไฟล์ (ผู้ใช้ 12 ธ.ค. 2026) — รูปจากทางเกมเท่านั้น (แฟนอาร์ตทีมงาน) ผู้เล่นอัปโหลดเองไม่ได้
// ได้มาจากแจก/กิจกรรม หรือแลกโทเคน · ความเป็นเจ้าของใช้ระบบของรางวัลเดียวกับกรอบ/พื้นหลัง (gacha.js rewardOwned('avatar:<id>'))
// ใส่อยู่ = pref profileAvatar · ส่งขึ้นภาพรวมโปรไฟล์ให้คนอื่นเห็น (profileSnapshot.avatar)
//
// ตอนนี้เป็นรูปตัวอย่างชั่วคราว (SVG วาดง่าย ๆ ใน public/avatars/) — รอแฟนอาร์ตจริงจากทีม
// รูปจริงมาแล้ว: วางไฟล์ทับใน public/avatars/ (ภาพจัตุรัส ตัวเด่นอยู่กลาง — วงกลมตัดมุมออก) แล้วแก้ชื่อ/ไฟล์ในตารางนี้
// รูปโหลดตอนต้องโชว์เท่านั้น
export const AVATARS = [
  { id: 'goldfish', name: 'ปลาทองยิ้ม', src: 'avatars/goldfish.svg', how: 'event' },
  { id: 'cupcake', name: 'คัพเค้กชมพู', src: 'avatars/cupcake.svg', how: 'token' },
  { id: 'paw', name: 'อุ้งเท้านุ่มนิ่ม', src: 'avatars/paw.svg', how: 'event' },
  { id: 'yarn', name: 'ไหมพรมม่วง', src: 'avatars/yarn.svg', how: 'token' },
  { id: 'star', name: 'ดาวน้อยระยิบ', src: 'avatars/star.svg', how: 'event' },
  { id: 'heart', name: 'หัวใจลูกกวาด', src: 'avatars/heart.svg', how: 'token' },
];
export const avatarById = (id) => AVATARS.find((a) => a.id === id) || null;
export const avatarRid = (id) => 'avatar:' + id;

const imgs = new Map();
/** โหลดรูป id (ครั้งเดียว) → Promise<HTMLImageElement> */
export function loadAvatar(id) {
  const a = avatarById(id);
  if (!a) return Promise.reject(new Error('no avatar ' + id));
  let p = imgs.get(id);
  if (!p) {
    p = new Promise((res, rej) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => res(im);
      im.onerror = () => { imgs.delete(id); rej(new Error('avatar load ' + id)); };
      im.src = import.meta.env.BASE_URL + a.src;
    });
    imgs.set(id, p);
  }
  return p;
}
/** วาดรูปลงกรอบจัตุรัส (x,y,s) แบบเต็มกรอบ ตัดส่วนเกิน (cover) */
export function drawAvatarImg(g, im, x, y, s) {
  const w = im.naturalWidth || s, h = im.naturalHeight || s, k = Math.max(s / w, s / h);
  const dw = w * k, dh = h * k;
  g.drawImage(im, x + (s - dw) / 2, y + (s - dh) / 2, dw, dh);
}
