// tools/bath-art/caustics.js — ลายแสงใต้น้ำ (caustics) แผ่นเดียวต่อกันได้ทุกด้าน → public/bath/caustics.webp (ใช้ช่องสีแดงเป็นความสว่าง)
// เดิมคำนวณสดใน water.js ตอนลงอ่างครั้งแรก กิน ~0.3 วิบนคอม หน้าค้างตอนเปลี่ยนหน้า เลยอบไว้ก่อน (18 ธ.ค. 2026)
const TAU = Math.PI * 2, CN = 256;
export function caustics() {
  const cv = document.createElement('canvas'); cv.width = cv.height = CN; const g = cv.getContext('2d'), out = g.createImageData(CN, CN), inten = 0.0055, t0 = 23;
  for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) {
    const px = (x / CN) * TAU - 250, py = (y / CN) * TAU - 250; let ix = px, iy = py, c = 1;
    for (let k = 0; k < 5; k++) { const t = t0 * (1 - 3.5 / (k + 1)), a = px + Math.cos(t - ix) + Math.sin(t + iy), b = py + Math.sin(t - iy) + Math.cos(t + ix); ix = a; iy = b; c += 1 / Math.hypot(px / (Math.sin(ix + t) / inten), py / (Math.cos(iy + t) / inten)); }
    const v = Math.min(1, Math.pow(Math.abs(1.17 - Math.pow(c / 5, 1.4)), 6)) * 255, o = (y * CN + x) * 4; out.data[o] = out.data[o + 1] = out.data[o + 2] = v; out.data[o + 3] = 255;
  }
  g.putImageData(out, 0, 0); return cv;
}
