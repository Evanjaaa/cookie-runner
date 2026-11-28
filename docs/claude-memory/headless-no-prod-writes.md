---
name: headless-no-prod-writes
description: Chrome ทดสอบ (headless) ห้ามล็อกอิน — ทดสอบเกม/เมืองแล้วเขียนลง Supabase จริงได้ · หน้าเมืองต้องเปิด ?demo
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9de1d315-3ae7-4d19-bc71-3f28a862a7f3
  modified: 2026-10-27T14:50:35.469Z
---

27 ต.ค. 2026: สคริปต์ทดสอบเผลอเขียนฐานข้อมูลจริง — Chrome ทดสอบ (scratchpad/chrome-prof) มีบัญชีผู้มาเยือน `c629a1ea-954b-4d1b-918b-568eafc9ad2e` ค้างอยู่ (สร้างเอง 24 ต.ค.) พอผู้ใช้รัน supabase/town.sql หน้าเมืองเข้าโหมดเซิร์ฟเวอร์ ซื้อของจริง (ทอง −400 · inventory · treat_days) และก่อนหน้านั้นเกมซิงก์ทองที่แลกตอนทดสอบขึ้นคลาวด์ด้วย — ลบ session ในเครื่องแล้ว แจ้งผู้ใช้แล้ว

**Why:** ฐานข้อมูลมีตัวเดียว (เกมจริง = เซิฟเทส = เครื่อง dev) และกติกาคือห้ามเขียน prod DB เอง

**How to apply:** ก่อนทดสอบอะไรที่มีทอง/ซื้อ/แลก ให้เช็คว่า Chrome ทดสอบไม่มี session (`sb-*-auth-token` ใน localStorage) · หน้าเมืองเปิด `town.html?demo` เสมอ · ถ้าผลทดสอบขึ้น `mode server` = หยุดทันทีแล้วบอกผู้ใช้ · ดู [[headless-screenshot]]
