---
name: no-sed-inplace
description: ห้ามใช้ sed -i แก้ไฟล์ในโปรเจกต์นี้ — Git Bash บน Windows แปลงทั้งไฟล์จาก CRLF เป็น LF เงียบ ๆ
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9de1d315-3ae7-4d19-bc71-3f28a862a7f3
  modified: 2026-09-25T20:11:50.392Z
---

ไฟล์ทั้งโปรเจกต์เป็น CRLF ห้ามแก้ด้วย `sed -i` เพราะ sed ของ Git Bash (MSYS) ตัด `\r` ทิ้งทุกบรรทัด ทั้งไฟล์กลายเป็น LF แล้ว git เห็นว่าแก้ทุกบรรทัด

**Why:** เจอจริงเมื่อ 2026-09-26 — sed แก้บรรทัด import บรรทัดเดียวใน src/editor/main.js แต่ CRLF หายหมดทั้ง 5,046 บรรทัด ต้องแปลงกลับเอง

**How to apply:** แก้ไฟล์ด้วยสคริปต์ Python ที่อ่าน/เขียนแบบ `io.open(..., newline='')` แล้วแปลงข้อความที่แทนเป็น CRLF เสมอ (หรือใช้ Edit tool) หลังแก้ถ้าไม่แน่ใจให้นับ `b'\r\n'` เทียบกับ `b'\n'` ดูว่าไม่มี LF เดี่ยว
