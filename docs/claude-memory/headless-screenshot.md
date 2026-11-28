---
name: headless-screenshot
description: วิธีถ่ายรูปหน้าจอเกม cookie-runner แบบ headless รวมถึงจำลองมือถือ เพื่อเช็ค UI กับแบบที่ผู้ใช้ออกแบบไว้
metadata:
  type: project
---

ขับ Chrome ผ่าน DevTools Protocol แทนการแก้ซอร์ส — Node 24 ในเครื่องมี `WebSocket` ในตัว
จึงคุยกับ CDP ได้เลยโดยไม่ต้องลง puppeteer

```
chrome.exe --headless=new --disable-gpu --remote-debugging-port=9222 \
  --user-data-dir=<scratchpad>/cprofile about:blank
```
แล้วดึง `webSocketDebuggerUrl` จาก `http://localhost:9222/json/list` ต่อ WS แล้วสั่ง
`Emulation.setDeviceMetricsOverride` + `Emulation.setTouchEmulationEnabled` +
`Emulation.setEmitTouchEventsForMouse` → media query `pointer:coarse` / `hover:none` จะติดจริง
(นี่คือวิธีเดียวที่เทสต์เลย์เอาต์มือถือได้ แฟล็ก `--screenshot` เฉย ๆ ทำไม่ได้)
สั่งคลิกด้วย `Runtime.evaluate` เรียก `document.getElementById(id).click()`

**พาไปหน้าที่ต้องการ:** ซ่อน `titlePanel` แล้วคลิก `homeBtn` (เรียก `goHome()` = ปิดทุกแผง +
เปิดล็อบบี้ + `refreshHome()`) จากนั้นคลิกปุ่มล็อบบี้ตามปกติ เช่น `btnGacha` → `tabSkin` / `gachaMore`
อย่าไปไล่ flow `enterBtn`→`guestBtn` เพราะมันค้างที่ "กำลังสร้างบัญชี…" (ต่อ Supabase ไม่ได้)

**จับภาพของที่โผล่แวบเดียว** (หน้าโหลด แอนิเมชันสั้น ๆ): อย่าไปแข่งกับเวลาด้วยการจูน sleep
สั่ง `Emulation.setCPUThrottlingRate {rate: 20}` ก่อน navigate แทน ทุกอย่างยังโหลดครบตามปกติ
แค่ช้าลงจนถ่ายทัน — ต่างจากการบล็อกไฟล์ (`Network.setBlockedURLs`) ซึ่งทำให้ CSS หายไปด้วย
แล้วได้หน้าเปล่า ๆ ที่ไม่ได้บอกอะไร

**สำคัญ:** device metrics override ถูกล้างทันทีที่ CDP client ตัดการเชื่อมต่อ
ถ้าแยกสคริปต์ "ถ่ายรูป" กับ "วัดขนาด" จะวัดได้ค่าจากขนาดจอผิด ต้องยิงในเซสชันเดียวกัน

ให้สคริปต์ไล่ `getBoundingClientRect()` ของลูกทุกตัวใน `.pop` เทียบกับกรอบ `.pop`
แล้วรายงานตัวที่ทะลุออกไป — `.pop` เป็น `overflow:hidden` ของที่ล้นจะโดนตัดหายเงียบ ๆ
ดูจากรูปอย่างเดียวไม่รู้ว่าขาดอะไรไป

ดู [[test-scope]] ประกอบ — ถ่ายเฉพาะหน้าที่เพิ่งแก้ก็พอ
