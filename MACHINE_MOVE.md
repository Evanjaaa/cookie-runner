# ย้ายเครื่องหลัก — MeowZing (28 พ.ย. 2026)

> **Claude บนเครื่องใหม่: อ่านไฟล์นี้ให้จบก่อนเริ่มงาน แล้วทำข้อ 2 ไล่ทีละขั้นกับผู้ใช้**
> ตอบผู้ใช้เป็นภาษาไทยเสมอ · ขั้นที่ต้องล็อกอิน / วางคีย์ ผู้ใช้ทำเอง Claude แค่บอกทาง

เครื่องเดิม (Windows ที่เคยเป็นเครื่องหลัก) **เลิกใช้ทำงานแล้ว** เครื่องใหม่ (เดิมเป็นเครื่องสำรอง) รับหน้าที่ทั้งหมดแทน:
ทำงานเข้า `main` · `deploy:test` · `deploy:lab` · ห้องออนไลน์ปราสาท (Cloudflare) · และ deploy เกมจริงตอนเกมเสร็จ

---

## 1. อะไรอยู่บนคลาวด์แล้ว ไม่ต้องย้าย

| ของ | อยู่ที่ | หมายเหตุ |
|---|---|---|
| โค้ดทั้งหมด | GitHub `Evanjaaa/cookie-runner` (branch `main`) | ⚠ repo นี้เปิดสาธารณะ ห้ามใส่คีย์/อีเมลลงไฟล์ |
| ค่าตั้งของเว็บ (Environment Variables) | Vercel → โปรเจกต์ `meowzing` → Settings | `VITE_SUPABASE_URL` · `VITE_SUPABASE_ANON_KEY` (Production + Preview) · `VITE_CASTLE_WS` (**Preview อย่างเดียว**) |
| เว็บเกมจริง / เซิฟเทส / แล็บ | Vercel ทีม `evanjaaas-projects` | โปรเจกต์ `meowzing` (จริง + เทส) · โปรเจกต์ `meowzing-lab` (แล็บ) |
| ห้องออนไลน์ปราสาท | Cloudflare Worker `meowzing-castle` | ขึ้นล่าสุด 10 พ.ย. 2026 · คีย์ `SUPABASE_URL` / `SUPABASE_ANON_KEY` เก็บใน Cloudflare แล้ว |
| ฐานข้อมูล | Supabase | สคริปต์ตารางอยู่ใน `supabase/*.sql` |

**ไม่ต้องตั้งค่าเหล่านี้ใหม่** แค่ล็อกอินบัญชีเดิมบนเครื่องใหม่ก็ใช้ได้เลย

---

## 2. ทำบนเครื่องใหม่ (ไล่ตามลำดับ)

### 2.1 ดึงโค้ด + ติดตั้ง
```
git pull origin main
npm install
cd realtime && npm install && cd ..
```
ต้องมี Node.js 22 ขึ้นไป (เครื่องเดิมใช้ v24)

### 2.2 ไฟล์ `.env` (คีย์ Supabase — ไม่อยู่ใน git)
- ผู้ใช้ส่งไฟล์ `.env` จากเครื่องเดิมมาเอง (แฟลชไดรฟ์ / แชตส่วนตัว) วางข้าง `package.json`
- ข้างในมี 2 บรรทัด: `VITE_SUPABASE_URL=...` กับ `VITE_SUPABASE_ANON_KEY=...` (แบบใน `.env.example`)
- หรือดึงจาก Vercel เองหลังทำข้อ 2.3: `vercel env pull .env --environment=development --scope evanjaaas-projects`
- ❌ ไม่ต้องย้าย `.env.local` (เป็นตั๋วชั่วคราวของ Vercel บนเครื่องเดิม เครื่องใหม่สร้างของตัวเอง)

### 2.3 Vercel (deploy:test / deploy เกมจริง)
```
npm i -g vercel
vercel login                      ← ผู้ใช้ล็อกอินบัญชี Vercel เดิม (ชื่อผู้ใช้ evanjaaa)
vercel link --yes --project meowzing --scope evanjaaas-projects
```
- ได้โฟลเดอร์ `.vercel/` (ไม่ขึ้น git) = ผูกโฟลเดอร์นี้กับโปรเจกต์เว็บเดิม
- ⚠ ต้องเป็นชื่อ `meowzing` ตามนี้ ถ้า vercel ถามสร้างโปรเจกต์ใหม่ = ผิด ให้ยกเลิก

### 2.4 แล็บ (deploy:lab)
แล็บเป็นโปรเจกต์ Vercel แยก (`meowzing-lab`) ผูกจากโฟลเดอร์ build ของมันเอง ทำครั้งแรกครั้งเดียว:
```
npx vite build --config vite.lab.config.js
cd .lab-build/meowzing-lab
vercel link --yes --project meowzing-lab --scope evanjaaas-projects
cd ../..
```
- หลังจากนี้ `npm run deploy:lab` จะเก็บลิงก์นี้ไว้ข้ามรอบเอง
- ⚠ ห้ามปล่อยให้สร้างโปรเจกต์ใหม่ ไม่งั้นลิงก์ `meowzing-lab.vercel.app` ที่ส่งให้นักออกแบบจะไม่อัปเดต
- ⚠ ตอนทดสอบในเครื่อง ห้าม build แล็บลง `.lab-build/meowzing-lab` ด้วยมือ (`emptyOutDir` จะลบ `.vercel` ทิ้ง) — ให้ใส่ `--outDir` ไปที่อื่น

### 2.5 Cloudflare (ห้องออนไลน์ปราสาท)
```
cd realtime
npx wrangler login                ← ผู้ใช้ล็อกอินบัญชี Cloudflare เดิม (บัญชีที่มี Worker meowzing-castle)
npx wrangler deployments list     ← ต้องเห็นเวอร์ชันวันที่ 2026-11-10 = บัญชีถูกต้อง
npx wrangler secret list          ← ต้องเห็น SUPABASE_URL กับ SUPABASE_ANON_KEY
cd ..
```
- ไม่ต้องขึ้นห้องใหม่ ห้องยังทำงานอยู่บน Cloudflare แม้เครื่องเดิมปิด
- แก้โค้ดใน `realtime/src/` แล้วค่อย `cd realtime && npm run deploy` (ผู้ใช้สั่งเท่านั้น)
- ลองในเครื่อง: `cd realtime && npm run dev` (ไม่ต้องล็อกอิน) — อยากให้ล็อกอินในห้องได้ ให้สร้าง `realtime/.dev.vars` เอง (ดู `realtime/README.md`)

### 2.6 ความจำของ Claude (สำคัญ — ไม่งั้น Claude เครื่องใหม่ไม่รู้กติกาที่ผู้ใช้เคยสั่ง)
ความจำของ Claude เก็บแยกในเครื่อง ไม่ไปกับ git — สำเนาจากเครื่องเดิมอยู่ที่ **`docs/claude-memory/`** (30 ไฟล์)
- **Claude บนเครื่องใหม่:** อ่าน `docs/claude-memory/MEMORY.md` แล้วคัดลอกทุกไฟล์ในโฟลเดอร์นั้นเข้าโฟลเดอร์ความจำของตัวเอง (ที่อยู่ที่ระบบบอกในหัวข้อ "Memory")
  - ถ้ามีไฟล์ชื่อซ้ำอยู่แล้ว ให้รวมเนื้อหา อย่าเขียนทับของเครื่องใหม่ทิ้ง
  - คัดเสร็จแล้วแก้ `main-machine-main-branch.md` ให้หมายถึงเครื่องใหม่ (ดูข้อ 4)
- คำสั่งลัด `/perf-audit` อยู่ใน `.claude/commands/perf-audit.md` ของเครื่องเดิม (ยังไม่ได้ขึ้น git) — ถ้าอยากใช้ ให้ผู้ใช้บอก แล้วค่อยเพิ่มเข้า git

### 2.7 เครื่องมือเสริม (ลงเมื่อจำเป็น)
- **Google Chrome** — สคริปต์ถ่ายภาพหน้าจอ/วัดความเร็ว (`tools/perf/`) ใช้ Chrome แบบไม่มีหน้าต่าง · ⚠ โปรไฟล์ทดสอบห้ามล็อกอินเกม (เขียนข้อมูลจริงได้)
- **ffmpeg** (มี libx264) — อัดวิดีโอท่าเปิดตัว `tools/render-intro.mjs` (ตั้ง `FFMPEG=<path>` หรือ `pip install imageio-ffmpeg`)
- **Python 3** — Claude ใช้แก้ไฟล์แบบคงบรรทัด CRLF (ห้าม `sed -i`)
- PowerShell — `npm run assets` (ทำไอคอน/ฉากหลัง) ใช้ได้เฉพาะ Windows

### 2.8 เช็คว่าพร้อม
- [ ] `npm run dev` เปิดเกมได้ และล็อกอินได้ (`.env` ถูก)
- [ ] `vercel whoami` ขึ้น `evanjaaa` · มี `.vercel/project.json` ที่ `projectName` = `meowzing`
- [ ] มี `.lab-build/meowzing-lab/.vercel/project.json` ที่ `projectName` = `meowzing-lab`
- [ ] `cd realtime && npx wrangler whoami` ล็อกอินอยู่ และ `deployments list` เห็นห้องเดิม
- [ ] ความจำของ Claude คัดลอกครบแล้ว
- [ ] ลอง `npm run deploy:test` หนึ่งรอบ (เมื่อผู้ใช้สั่ง) → https://meowzing-test.vercel.app อัปเดต

---

## 3. การ deploy (กติกาเดิม ใช้ต่อบนเครื่องใหม่)

| คำสั่ง | ไปที่ | ใครสั่ง |
|---|---|---|
| `npm run deploy:test` | https://meowzing-test.vercel.app (Preview + ผูกชื่อคงที่ · เกมจริงไม่เปลี่ยน · เปิดต้องล็อกอิน Vercel) | Claude รันได้ **เฉพาะตอนผู้ใช้สั่งตรง ๆ ในข้อความนั้น** |
| `npm run deploy:lab` | https://meowzing-lab.vercel.app (แค่หน้าแล็บ ไม่มีตัวเกม เปิดได้ไม่ต้องล็อกอิน) | เหมือนข้างบน |
| `cd realtime && npm run deploy` | ห้องออนไลน์ปราสาท | ผู้ใช้สั่งเท่านั้น |
| `npm run deploy` (`--prod`) | **เกมจริง https://meowzing.vercel.app** | **ผู้ใช้ทำเองเท่านั้น** Claude ห้ามรัน |

**ก่อนผู้ใช้ deploy เกมจริง Claude ต้องเตือน:**
1. **แลกทองในร้านเหมียวต้องเปิดแค่เซิฟเทส** — ตอนนี้แลกในเครื่อง ผู้เล่นโกงได้ (ดู `docs/claude-memory/shop-exchange-test-only.md`)
2. **`VITE_CASTLE_WS` ติ๊กไว้แค่ Preview** — ถ้าอยากให้เกมจริงมีออนไลน์ในปราสาท ต้องเพิ่มค่าเดียวกันให้ Production ใน Vercel ก่อน (ไม่เพิ่ม = เกมจริงเล่นคนเดียวในปราสาท)
3. เซิฟเทสกับเกมจริงใช้ฐานข้อมูล Supabase ตัวเดียวกัน — ทดสอบแล้วข้อมูลเข้าของจริง
4. ทางเลือกที่ปลอดภัยกว่า: เปิดหน้า Vercel → Deployments → เลือกตัวที่ลองบนเซิฟเทสแล้ว → "Promote to Production"

ตอนลงทดสอบสคริปต์ deploy เอง (ไม่ได้จะขึ้นจริง) ให้ใช้ `vercel` ปลอมใน PATH แทน (ดู `docs/claude-memory/deploy-is-users-job.md`)

---

## 4. การทำงานกับ git บนเครื่องใหม่
- เครื่องใหม่ = เครื่องหลัก: ผู้ใช้สั่ง push → เข้า `main` เลย ไม่ต้องค้าง branch รอ merge
- commit / push เฉพาะตอนผู้ใช้สั่ง · ห้าม commit `.env`, `.env.local`, `.vercel/`, `.claude/settings.local.json`
- เพื่อนร่วมทีม (สไตล์โมจิ) ส่งงานเป็น PR → `git pull origin main` หลังเขา merge

---

## 5. เครื่องเดิม (หลังเครื่องใหม่เช็คข้อ 2.8 ผ่านแล้ว)
- งานทุกอย่างอยู่บน GitHub แล้ว (commit ล่าสุดของ main ณ วันย้าย: ไฟล์นี้)
- branch `backup-local-31` (6 ก.ย. 2026) อยู่แค่ในเครื่องเดิม ยังไม่เคย push — ถ้าอยากเก็บไว้ ผู้ใช้สั่ง push ก่อนปิดเครื่อง
- แนะนำออกจากระบบบนเครื่องเดิม: `vercel logout` · `cd realtime && npx wrangler logout` · ลบไฟล์ `.env` / `.env.local`
