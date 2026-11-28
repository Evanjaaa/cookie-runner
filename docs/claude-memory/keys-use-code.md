---
name: keys-use-code
description: "ปุ่มลัดตัวอักษรต้องอ่าน e.code ไม่ใช่ e.key — ผู้ใช้เปิดแป้นภาษาไทยอยู่ กด E ได้ \"ำ\""
metadata:
  node_type: memory
  type: user
  originSessionId: 9de1d315-3ae7-4d19-bc71-3f28a862a7f3
  modified: 2026-10-30T18:42:53.250Z
---

ผู้ใช้เล่นบนคอมด้วยแป้นภาษาไทยเปิดอยู่ (31 ต.ค. 2026 แจ้งว่ากด E/Q ในเมืองแล้วไม่ทำงาน — e.key เป็น "ำ"/"ๆ")

**Why:** ปุ่มลัดที่เช็ค e.key === 'e' ใช้ไม่ได้ทันทีที่แป้นเป็นภาษาไทย
**How to apply:** ปุ่มตัวอักษร (WASD, E, Q ฯลฯ) ให้เช็ค e.code ('KeyE') เสมอ · ตัวอย่าง keyOf() ใน src/town/main.js · เทสให้ส่ง KeyboardEvent ที่มี key ไทย + code
