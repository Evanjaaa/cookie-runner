// src/painted.js — รอจนหน้าโหลดขึ้นจอจริงก่อน แล้วค่อยเริ่มรันโค้ดเกมก้อนใหญ่ (23 ธ.ค. 2026)
// โค้ดเกม + เฟรมแรก (อบภาพอาคารทั้งฉาก) กินเธรดหลักยาวหลายวินาทีบนเครื่องช้า ถ้าไฟล์อยู่ในแคชแล้วมันจะเริ่มทันที
// จนเบราว์เซอร์ไม่มีจังหวะวาดหน้าโหลดเลย (วัดแล้ว: หน้าโหลดโผล่หลังเปิดหน้าไป 11 วิ พร้อมกับฉากจริง) · วาดก่อนแล้วแอนิเมชันเดินบนการ์ดจอเองต่อได้
// ไฟล์เกมไม่ได้รออยู่เฉย ๆ: vite.config.js (preloadGame) ใส่ modulepreload ไว้ในหน้า จึงดาวน์โหลดไปพร้อมกับตอนวาดหน้าโหลด
export function painted(max = 2500) {
  return new Promise((ok) => {
    if (document.visibilityState === 'hidden') return ok();   // เปิดค้างในแท็บที่มองไม่เห็น = ไม่มีภาพให้รอ
    setTimeout(ok, max);   // เครื่องที่วาดช้ามาก: ไม่รอเกินนี้
    // "ขึ้นจอแล้วจริง" = เบราว์เซอร์รายงาน first-contentful-paint (แค่ได้เฟรมมา ภาพอาจยังไม่ถึงจอ)
    try {
      if (!PerformanceObserver.supportedEntryTypes.includes('paint')) throw 0;
      new PerformanceObserver((l, o) => { if (l.getEntriesByName('first-contentful-paint').length) { o.disconnect(); ok(); } }).observe({ type: 'paint', buffered: true });
    } catch { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ok, 0))); }
  });
}
