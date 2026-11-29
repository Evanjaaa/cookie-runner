---
name: deploy-lab-run-from-powershell
description: npm run deploy:lab บนเครื่องหลักใหม่ต้องรันจาก PowerShell — รันจาก Git Bash แล้ว vite build ของแล็บล้ม (html-proxy inline-css ของ monster-lab.html)
metadata:
  node_type: memory
  type: reference
  originSessionId: 55a71fdc-5d52-47c3-939e-e0c10275b09b
  modified: 2026-11-28T23:48:40.618Z
---

29 พ.ย. 2026 รัน `npm run deploy:lab` จาก Git Bash (`cd /c/Users/...`) แล้ว build แล็บล้ม:
`[vite:html-inline-proxy] Could not load .../monster-lab.html?html-proxy&inline-css&index=0.css` — รันซ้ำจาก PowerShell (`Set-Location c:\Users\snatt\cookie-runner`) ผ่านทันที ขึ้น meowzing-lab.vercel.app ปกติ

**How to apply:** build/deploy แล็บ (และ vite build ที่มี inline `<style>` ในหน้า html) ให้ใช้เครื่องมือ PowerShell ไม่ใช่ Bash · ถ้าเจอ error นี้อีก = ปัญหาที่อยู่โฟลเดอร์ ไม่ใช่โค้ดเสีย · กติกา deploy ดู [[deploy-is-users-job]]
