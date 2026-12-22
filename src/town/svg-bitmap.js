// src/town/svg-bitmap.js — วางไอคอน SVG เป็นภาพนิ่งที่วาดไว้ครั้งเดียว (18 ธ.ค. 2026)
// ไอคอนวุ้นของ hud-icons.js มีหน้ากากตัดซ้อนกัน ถ้าปล่อยให้การ์ดจอวาดสดตอนแผงเลื่อนเข้ามา เครื่องค้างได้ถึง ~0.7 วิ (วัดแล้วบนคอม)
/** host = ช่องที่จะวาง · px = พิกเซลจริงของภาพ (สี่เหลี่ยมจัตุรัส) · วาดไม่ได้ = ใช้ SVG ตัวเดิม */
export function svgBitmap(host, svg, px) {
  if (!svg) { host.replaceChildren(); return; }
  const im = new Image();
  im.onload = () => { const cv = document.createElement('canvas'); cv.width = cv.height = px; cv.style.cssText = 'display:block;width:100%;height:100%'; const g = cv.getContext('2d', { willReadFrequently: true }); if (!g) { host.innerHTML = svg; return; } g.drawImage(im, 0, 0, px, px); host.replaceChildren(cv); };
  im.onerror = () => { host.innerHTML = svg; };
  im.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" `))}`;
}
