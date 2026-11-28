---
name: deploy-is-users-job
description: ผู้ใช้สั่ง deploy เอง — Claude รัน deploy:test ได้เฉพาะตอนผู้ใช้สั่งตรง ๆ ในข้อความนั้น · เว็บจริงห้ามเสมอ · ห้ามลองสคริปต์ deploy กับ vercel จริง
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9de1d315-3ae7-4d19-bc71-3f28a862a7f3
  modified: 2026-11-02T17:06:45.688Z
---

ผู้ใช้จะเป็นคนรัน deploy ด้วยตัวเองเป็นปกติ (แจ้งไว้ 2026-08-29) ทั้ง `npm run deploy` (เว็บจริง meowzing.vercel.app) และ `npm run deploy:test` (ลิงก์ทดสอบ meowzing-test.vercel.app แบบ Preview ไม่แตะเว็บจริง — เพิ่ม 2026-10-19 ใน tools/deploy-test.mjs)

ข้อยกเว้น (2026-11-03): ผู้ใช้รีโมทเข้ามาแล้วสั่ง "npm run deploy:test ให้หน่อย" ตรง ๆ → รันให้ได้ (ครั้งนั้นรันแล้ว ลิงก์ทดสอบขึ้นปกติ) — นับเฉพาะครั้งที่สั่งในข้อความนั้น ไม่ใช่อนุญาตถาวร

**Why:** deploy คือการดันของขึ้นเว็บที่ออนไลน์จริง ผู้ใช้อยากคุมจังหวะเอง · 2026-10-19 Claude เผลอ deploy ลิงก์ทดสอบจริงตอนลองสคริปต์ เพราะใส่ vercel ปลอมใน PATH แบบ `C:/...` ใน Git Bash (โคลอนของ `C:` ตัด PATH) ระบบเลยเรียก vercel ตัวจริง

**How to apply:** เตรียมงานให้พร้อม deploy ได้ (build ผ่าน, ตั้งค่าครบ) แล้วบอกว่าพร้อมแล้ว + บอกคำสั่ง · รัน `npm run deploy:test` เองเฉพาะเมื่อผู้ใช้สั่งตรง ๆ ในข้อความล่าสุด · `npm run deploy` / `--prod` ห้ามรันเอง (เตือนเรื่องแลกทองร้านเหมียวที่เปิดแค่เซิฟเทสด้วย [[shop-exchange-test-only]]) · ลองสคริปต์ที่เรียก vercel ต้องใช้ตัวปลอมที่ PATH แบบ `/c/...` และเช็กก่อนว่าเรียกตัวปลอมจริง (`which vercel`) · คำสั่งอ่านอย่างเดียว `whoami` `ls` `inspect` `env ls` (ชื่อตัวแปรเท่านั้น) รันได้ ดูการตั้งค่าเครื่องที่ [[vercel-setup-meowzing]]
