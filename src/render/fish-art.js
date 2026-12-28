/**
 * ช่องภาพจริงจากนักวาดของระบบโหลเก็บปลา — วางไฟล์ใน ./fish-slots/ ตั้งชื่อขึ้นต้นด้วยรหัสช่อง (ดู README ในนั้น)
 * ช่องไหนยังไม่มีไฟล์ = ใช้ภาพร่างที่วาดด้วยโค้ด
 */
const FILES = import.meta.glob('./fish-slots/*.{svg,png,webp}', { query: '?url', import: 'default', eager: true });
const ART = {};      // รหัส → [{ n, im }] เรียงเฟรม
let loading = null;

export function loadFishArt() {
  return loading ??= Promise.all(Object.entries(FILES).map(([path, src]) => {
    const name = path.split('/').pop().replace(/\.\w+$/, ''), id = name.match(/^[A-Z]\d+/i)?.[0].toUpperCase();
    if (!id) return null;
    const im = new Image(), n = +(name.match(/-(\d+)$/)?.[1] || 0); im.src = src;
    return im.decode().then(() => addArt(id, im, n)).catch(() => { /* ไฟล์เสีย = ใช้ภาพร่าง */ });
  }));
}
export function addArt(id, im, n = 0) { (ART[id] ||= []).push({ n, im }); ART[id].sort((a, b) => a.n - b.n); }
export const hasArt = (id) => !!ART[id];
/** วาดกระดาษของช่องนั้นให้กลางกระดาษอยู่ที่ (0,0) กว้าง w · frame = เฟรมที่เท่าไหร่ (วนเอง) · false = ยังไม่มีภาพ */
export function drawSlot(ctx, id, w, frame = 0) {
  const a = ART[id]; if (!a) return false;
  const { im } = a[Math.floor(Math.max(0, frame)) % a.length], h = w * im.naturalHeight / im.naturalWidth;
  ctx.drawImage(im, -w / 2, -h / 2, w, h); return true;
}
