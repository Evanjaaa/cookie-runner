---
name: weekly-adventure-merged
description: โหมดผจญภัยบอสกล้วยด่าน 1–5 จากฝั่งนู้น ดึงเข้าเครื่องนี้ 31 ธ.ค. 2026 (c65dac8) — โน้ตเต็มอยู่ใน WEEKLY_ADVENTURE_HANDOFF.md แต่เรื่องวิ่งต่อเนื่องยังไม่ถูกเขียนลงโน้ตนั้น
metadata:
  type: project
---

git pull 31 ธ.ค. 2026 ได้งานโหมดผจญภัยรายสัปดาห์ครบด่าน 1–5 · รายละเอียดอ่าน `WEEKLY_ADVENTURE_HANDOFF.md` (HANDOFF.md ไม่ได้ชี้ไปหา)
- **โน้ตล้าหลังโค้ด**: โน้ตเขียนว่า "แต่ละด่านเล่นแยกรอบ" แต่ของจริงวิ่งต่อเนื่องแล้ว → `src/stage-journey.js` · ค่าปรับ `src/journey-config.js` · ธีม `src/weekly-journey-banana.js` · ลองที่ `journey-lab.html?leg=all` · แบบแยกด่านเหลือเฉพาะตอนลองแมพจากหน้าจัดแมพ (`TRYING`)
- ชุดตรวจ `tools/perf/weekly-adventure-check.mjs` ยังเป็นแบบแยกด่าน ใช้ไม่ได้จนกว่าจะปรับ
- ไฟล์ `src/*-saved.js` (บทพูด ความเร็ว แมพ) เป็นงานของผู้ใช้ ห้ามเขียนทับ
- เปิดเล่นเฉพาะ dev `?weekly=1` กับเว็บเทส · ไม่มีรางวัลจริง · `editor.html` ที่เคยพังเรื่องธีม grove ฝั่งนู้นแก้แล้ว

**Why:** งานสองฝั่งทำพร้อมกัน โน้ตกับโค้ดไม่ตรงกันทำให้แก้ผิดทางได้
**How to apply:** แก้โหมดผจญภัยให้ยึดโค้ด + ข้อความ commit ล่าสุดก่อนโน้ต · ฝั่งเมือง/ปราสาทไม่ถูกแตะ [[town-sun-light]] [[town-dream-river]]
