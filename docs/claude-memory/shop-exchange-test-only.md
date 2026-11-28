---
name: shop-exchange-test-only
description: ร้านเหมียว แลกค่าขนม→ทอง เปิดจริงแค่เซิร์ฟเทส (แลกในเครื่อง โกงได้) — ผู้ใช้ขอให้เตือนทุกครั้งก่อน deploy จริง
metadata:
  node_type: memory
  type: project
  originSessionId: 9de1d315-3ae7-4d19-bc71-3f28a862a7f3
  modified: 2026-10-25T16:50:00.449Z
---

25 ต.ค. 2026 ผู้ใช้เลือก "แบบ A": หน้าแลกทองในร้านเหมียวแลกได้จริง แต่ทำในเครื่อง (`exchangeTreats` ใน src/shop.js หักยอดวันนี้แล้ว `addGold`) เปิดเฉพาะ `SHOP_LIVE` = vite dev · meowzing-test.vercel.app · ลิงก์ Preview `meowzing-<hash>-evanjaaas-projects.vercel.app` — เกมจริง meowzing.vercel.app ปุ่มแลกปิดเอง

**Why:** ผู้ใช้อยากลองระบบ/ปรับตัวเลขก่อน แต่แบบนี้โกงได้ และเซิร์ฟเทสใช้ Supabase ตัวเดียวกับเกมจริง (ทองที่แลกตอนเทสเข้าบัญชีจริง) ผู้ใช้สั่ง "ถึงเวลาเราดีพอยจริงเตือนหน่อยนะ"

**How to apply:** ทุกครั้งที่ผู้ใช้พูดถึง deploy จริง / `npm run deploy` / Promote to Production — เตือนก่อนว่าการแลกทองยังเป็นแบบในเครื่อง (เกมจริงปิดอยู่ แต่ถ้าจะเปิดในเกมจริงต้องทำแบบ B = ให้เซิร์ฟเวอร์ตัดสิน, SQL ให้ผู้ใช้รันเอง) · ของในหมวดอื่นของร้านยังซื้อไม่ได้ (ยังไม่มีกระเป๋า) · ดู [[economy-plan]] [[deploy-is-users-job]]
