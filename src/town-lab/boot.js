// src/town-lab/boot.js — หน้าจัดเมือง (town-lab.html · ผู้ใช้ 26 ธ.ค. 2026)
//   ตั้ง "แผ่นรวมชิ้น" ก่อนโหลดโค้ดเมือง: ทุกชิ้นวางห่างกันนอกเมือง แล้ว art.js ถ่ายภาพทีละชิ้นด้วยตัววาดของเกมเอง
//   ต้อง import() ทีหลังเท่านั้น — layout.js อ่านผังตอนโหลดครั้งเดียว
import { SHEET } from './sheet.js';
globalThis.__TOWN_PLAN = SHEET;
import('./main.js').catch((e) => { console.error(e); const p = document.querySelector('#load p'); if (p) p.textContent = 'เปิดหน้าไม่สำเร็จ ลองโหลดหน้าใหม่อีกครั้งนะคะ'; });
