// src/admin/shrink.js
// ─────────────────────────────────────────────────────────────
// ย่อรูปก่อนอัปขึ้น Supabase Storage (ผู้ใช้ 6 ธ.ค. 2026 — Supabase เตือนเกินโควตา cached egress 11.47/5.5 GB)
//   รูปการ์ดชุดเดิมเป็น PNG ใบละ 0.3–2.2MB และเกมโหลดทุกใบ → ย่อด้านยาวไม่เกิน maxSide + แปลงเป็น WebP (~20 เท่าเล็กลง)
//   ค่าครอบตัด (src/crop.js) เป็นสัดส่วน ย่อรูปแล้วจัดรูปเดิมยังตรงเหมือนเดิม
//   เบราว์เซอร์ที่แปลง WebP ไม่ได้ → JPEG (รูปมีพื้นใส = PNG ย่อขนาดแทน)
// ─────────────────────────────────────────────────────────────

/** ไฟล์อัปทุกไฟล์ชื่อไม่ซ้ำ (เวลา+สุ่ม) → ให้เบราว์เซอร์/CDN จำไว้ได้ 1 ปี ไม่ต้องโหลดซ้ำ */
export const LONG_CACHE = '31536000';

const toBlob = (cv, type, q) => new Promise((res) => cv.toBlob(res, type, q));

function hasAlpha(ctx, w, h) {
  const d = ctx.getImageData(0, 0, w, h).data;
  for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) return true;
  return false;
}

/**
 * คืน { blob, type, ext } พร้อมอัป — ย่อด้านยาวสุดไม่เกิน maxSide (ไม่ขยายรูปเล็ก)
 * ได้ไฟล์ใหญ่กว่าเดิม (รูปเล็กอยู่แล้ว/บีบอัดดีแล้ว) = ใช้ไฟล์เดิม
 */
export async function shrinkImage(file, maxSide = 1200, quality = 0.86) {
  const origExt = ((file.name || '').split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const orig = { blob: file, type: file.type || 'image/png', ext: origExt };
  if (/gif|svg/.test(orig.type)) return orig;   // ภาพเคลื่อนไหว/เวกเตอร์ ไม่แตะ
  let bmp;
  try { bmp = await createImageBitmap(file); } catch { return orig; }
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  let out = await toBlob(cv, 'image/webp', quality);
  let res = out && out.type === 'image/webp' ? { blob: out, type: 'image/webp', ext: 'webp' } : null;
  if (!res) {
    const png = hasAlpha(ctx, w, h);
    out = await toBlob(cv, png ? 'image/png' : 'image/jpeg', quality);
    res = out ? { blob: out, type: out.type, ext: png ? 'png' : 'jpg' } : null;
  }
  return res && res.blob.size < file.size ? res : orig;
}
