# CLAUDE_PREMERGE_HANDOFF — ฝั่ง Claude ก่อนรวมงานรอบใหญ่ (19 ธ.ค. 2026)

> สำหรับ: ผู้ใช้ + Codex ที่จะรวม `work/claude-2026-12-14` กับ `optimization/round-1` (5a88355) ผ่าน `integration/round-1`
> ฝั่ง Claude หยุดแก้ไขแล้ว — ไม่ merge เอง ไม่ deploy ไม่ push เพิ่มจนกว่าผู้ใช้สั่ง
> กฎถาวรของโปรเจกต์อยู่ที่ `CLAUDE.md` · บันทึกงานละเอียดรายวันอยู่ที่ `HANDOFF.md` · ฝั่ง Codex อยู่ที่ `tools/perf/ROUND1-HANDOFF.md`

## 0. ตำแหน่งงาน

| รายการ | ค่า |
|---|---|
| Worktree ฝั่ง Claude | `C:\Users\Asus\cookie-runner-claude` |
| Branch | `work/claude-2026-12-14` |
| ฐานร่วมกับ Codex (merge-base) | `4686799` |
| ฐานร่วมกับ `main` | `316b1d9` (main ยังไม่มีงานของทั้งสองฝั่ง) |
| Backup branch | `backup/claude-2026-12-19-premerge` (ในเครื่อง ยังไม่ push) |
| บน GitHub (`origin/work/claude-2026-12-14`) | ถึง `6441249` — commit หลังจากนั้นอยู่ในเครื่องเท่านั้น |
| Worktree ของ Codex | `C:\Users\Asus\cookie-runner` (`optimization/round-1`) — ฝั่ง Claude ไม่ได้แตะ |

`node_modules` ของ worktree ฝั่ง Claude เป็น junction ชี้ไป `C:\Users\Asus\cookie-runner\node_modules` (ห้ามลบด้วย `rm -rf`)

## 1. ระบบที่พัฒนาเพิ่ม (ตั้งแต่ฐานร่วม 4686799)

| commit | งาน |
|---|---|
| a43fdf2 · 1d6a4c7 · 6224bf5 · 30b57d4 | ชุดขนมหวานบนท่าวิ่ง/กระโดด/ตีลังกาของโมจิ — ผู้ใช้จัดเองใน fit-lab · แปลงเป็นภาพ (WebGL + ตาข่ายรอยแก้) เปิดในเกมจริง + แมพเดินเล่น |
| e2ca92e | หน้ารางวัลเลเวลแบบใหม่ (น้องไต่ที่นอนแมวขึ้นฟ้า 6 ธีม เลเวลตัน 60) `src/level-road/` |
| b4c7da1 · 719377c | หน้าให้อาหารแบบใหม่ `src/town/feed/` + เช็คอินรายวัน + กล่องรางวัลใหญ่/สกิลหน้าเลเวล + ปุ่มเทสบนเว็บเทส `src/test-site.js` |
| 46fd888 | หน้าอาบน้ำแบบเล่นเอง `src/town/bath/` + สบู่ 5 กลิ่น `src/soaps.js` + แสงเงาตามเวลาห้อง `src/town/care-light.js` |
| 5174746 · be02866 · 6441249 | หน้าเวลาเล่น + มินิเกม 3 เกม (จ๊ะเอ๋ / ท่วงทำนอง / ตู้คีบ) `src/town/play/` |
| a6890a8 | น้องส้มโมจิ: ไหล่/ตาขาว front V.3 · ปาก emotion V.3(2) · ยืนนิ่งหันข้างในเมืองจากไฟล์ perspective V.3 · แก้สีด่างมุมเฉียง · fit-lab เฟรม "ยืนหันข้าง" (s1) |
| (commit นี้) | เอกสารนี้ |

## 2. ไฟล์ใหม่ / ไฟล์ที่แก้ (เทียบ main 316b1d9 · 373 ไฟล์ · ใหม่ 327)

- **หน้าใหม่ในเกม**: `src/town/feed/*` `src/town/bath/*` `src/town/play/*` `src/level-road/*` `src/town/care-light.js` `src/town/kit-sprites.js` `src/town/svg-bitmap.js` `src/soaps.js` `src/daily-art.js` `src/profile-letter.js` `src/avatars.js` `src/test-site.js`
- **ระบบชุดแบบภาพ / ตาข่าย**: `src/render/outfit-gl.js` (WebGL) `src/render/layer-edit.js` `src/render/layer-mesh.js` `src/render/mesh-pack.js` `src/render/moji-run-fit.js` (จุดยึด) `src/render/moji-run-edit.js` (รอยแก้แลสโซ่) `src/render/scene-light.js` `src/render/od-shade.js` (แล็บเท่านั้น)
- **ไฟล์นักวาด (คัดลอกตรงตัว ห้ามแก้)**: `src/render/cat2/cat-orange-front-v3.svg` `cat-orange-emotion-v3-2.svg` `cat-orange-perspective-v3.svg`
- **ภาพเกม**: `public/feed/` (39) `public/bath/` (77) `public/play/` (32) `public/level/` (64) `public/avatars/` `public/ui/` `public/skins/sweet2/` (รวม `mesh.bin`)
- **ต้นฉบับภาพที่วาดด้วยโค้ด**: `tools/feed-art/` `tools/bath-art/` `tools/play-art/` `tools/level-art/` `tools/level-bg/` · `design-src/moji/`
- **หน้าแล็บ**: `fit-lab.html` (+ `src/lab/fit-lab.js`) `feed-lab.html` `bath-lab.html` `play-lab.html` `level-lab.html` `profile-lab.html` `shade-lab.html`
- **เครื่องมือ**: `tools/bake-*.mjs` (ดูข้อ 6) `tools/moji-fit-save.mjs` `tools/moji-edit-save.mjs` (ปลั๊กอิน dev server ใน `vite.config.js`)
- **แก้ไฟล์เดิม**: `src/main.js` `src/game.js` `src/render/cat2.js` `src/render/cat2-run.js` `src/render/moji-svg.js` `src/town/main.js` `src/town/home*.js` `src/town/town.css` `src/style.css` `src/shop.js` `src/town/eshop.js` `src/town/wallet.js` `src/skills.js` `src/skill-ui.js` `src/level-rewards.js` `src/progress.js` `src/debug.js` `supabase/town.sql` `vite.config.js` `vite.lab.config.js` `index.html` `town.html` ฯลฯ
- **ลบ**: `src/town/feed.js` `src/town/bath.js` (ย้ายเป็นโฟลเดอร์ `feed/` `bath/`)

## 3. โครงสร้างการวาด (Rendering) ปัจจุบัน

### ตัวละครน้องส้ม (สไตล์โมจิ) — วาดสด
- ไฟล์นักวาด `src/render/cat2/*.svg` → `src/render/moji-svg.js` อ่าน SVG ตอนรัน (path / สีไล่ / clip) → `toCat2Ops` → `src/render/cat2.js` (`drawLayer`: เส้นขอบ → สีพื้น → สนามสีนุ่ม → สีไล่ต่อชิ้น → พ่นเงาขอบ → ลาย/รายละเอียด → ชั้นสีมุมเฉียง q3)
- ไฟล์ที่ใช้ (`FILES` ใน moji-svg.js): front V.3 · emotion / emo2 / emo3 (ปาก) · q3 = perspective V.3 (อ่านกลับด้าน `flip`) · run 1–4 · jump · double-jump · float · loaf
- ท่าหน้าแรก/เมือง: `drawCat2()` ดัดไฟล์หน้าตรงตามช่องท่า (`src/home-moves.js` · `IDLE_SHAPE` ใน `src/render/entities.js`)
- ยืนนิ่งหันข้างในเมือง: `drawMojiSide()` วาดทั้งตัวจากไฟล์ perspective V.3 (ใช้เมื่อ `shape.side` + ไม่ใส่ชุด)
- วิ่ง/กระโดด/ตีลังกา: `drawMojiRun` / `drawMojiJump` / `drawMojiDJump` จากไฟล์ภาพจังหวะ · ตัวเลือกจังหวะใน `src/render/cat2-run.js`

### ชุดบนท่าวิ่ง (ชุดขนมหวาน sweet) — แปลงเป็นภาพแล้ว
- ชิ้นชุด = ภาพ webp ที่ตัดจากไฟล์ผู้ใช้ (`tools/bake-sweet2.mjs` → `public/skins/sweet2/` + `src/render/sweet2-parts.js`)
- ตำแหน่งชิ้นต่อเฟรม = `src/render/moji-run-fit.js` (ผู้ใช้จัดใน fit-lab) · รอยแก้แลสโซ่ = `src/render/moji-run-edit.js` · ตาข่ายรอยแก้ที่คิดไว้แล้ว = `public/skins/sweet2/mesh.bin` (`tools/bake-moji-mesh.mjs`)
- ในเกม: `mrDrawLayers` → `mrDrawBaked` → `outfit-gl.js` (WebGL วาดชิ้น + ตาข่าย) · ตัวแมวทำเป็นภาพแคชตอนรัน (`mrBodyBmp`) · เตรียมล่วงหน้าตอนเครื่องว่าง `primeMojiOutfit` / `warmMojiOutfit`
- **ฟิสิกส์ผ้ายังคิดสดทุกเฟรม** (กระโปรง `s2SkirtPhys` · ริบบิ้น/ชายโบว์ `s2Cloth*`) แล้วส่งเป็นการดัดตาข่ายให้ WebGL
- การ์ดจอใช้ไม่ได้/ภาพยังโหลดไม่ครบ → กลับไปท่าวิ่งเดิมของชุด (`mrBroken`) · หน้าแล็บ (`a.probe`) วาดสดเสมอ

### หน้าใหม่ — ภาพสำเร็จรูป + วาดสดบางส่วน
- ฉาก/ของ = webp ใน `public/feed|bath|play|level/` (bake จาก `tools/*-art/*.js`) · ลูกแมวในหน้าให้อาหาร = ภาพแคช (`src/town/feed/cat-sprites.js`, `src/town/kit-sprites.js`)
- วาดสด: น้ำ/ฟอง/แสงเงาตามเวลา (`care-light.js`) · ตัวมินิเกม · ตัวเลข/ข้อความ

### ยังวาดสดทั้งหมด
- ตัวละครทุกท่าที่ไม่ใส่ชุด · ชุดอื่นนอกจาก sweet บนท่าวิ่ง · ฉากเมือง/ปราสาท · ท่ายืนหันข้าง (s1 ยังไม่ต่อเข้าเกม)

## 4. การสร้าง / แก้ Asset

| งาน | วิธี |
|---|---|
| ไฟล์ SVG จากคุณนักวาดโมจิ | คัดลอกตรงตัวไป `src/render/cat2/` (ชื่อ kebab-case) แล้วชี้ใน `FILES` ของ `moji-svg.js` (`ox/oy/root/flip`) — **ห้ามแก้ไฟล์นักวาด** · ต้นฉบับชื่อไทยวางที่ `public/*.svg` (gitignore) |
| จัดชุดบนท่าวิ่ง/ยืน | เปิด `fit-lab.html` บน dev server → จัด → 💾 บันทึกลงเกม (เขียน `moji-run-fit.js` / `moji-run-edit.js`) → **รัน `node tools/bake-moji-mesh.mjs`** ถ้ามีรอยแก้แลสโซ่เปลี่ยน |
| ภาพหน้าให้อาหาร/อาบน้ำ/เวลาเล่น/เลเวล | แก้ต้นฉบับ `tools/<page>-art/*.js` → `node tools/bake-<page>-art.mjs [ชื่อขึ้นต้น]` (bake เฉพาะชิ้นที่แก้) · ผู้ใช้วาดเองได้: วางไฟล์ชื่อเดิม ขนาดเดิม ทับใน `public/<page>/` |
| ชิ้นชุด sweet | `BAKE_ONLY=ชิ้น node tools/bake-sweet2.mjs <ชุด.svg> ...` (ต้นฉบับใน `public/` ที่ gitignore) |
| ไอคอน / ฉากพื้นหลังเดิม | `npm run assets` (PowerShell) |

## 5. เครื่องมือ / คำสั่ง

- `npm run dev` (ฝั่ง Claude ใช้พอร์ต 5181 · ลิงก์มือถือใช้ 5180 เพราะ 5173 ชนโปรเจกต์อื่น) · `npm run build` · `npm run preview`
- `npm run deploy:test` / `deploy:lab` — **ผู้ใช้สั่งเท่านั้น** · ห้าม `npm run deploy` (เว็บจริง) โดยไม่ได้รับคำสั่ง · build/deploy รันจาก PowerShell (Git Bash ทำ vite html-proxy ล้ม)
- ทดสอบแบบ headless: `tools/perf/lib/cdp.mjs` (บล็อก Supabase/Vercel เป็นค่าตั้งต้น · `assertNoSession`) · เมืองใช้ `town.html?demo` · ห้องเลี้ยงน้อง `?demo&spot=nursery&home=full&kits=3`
- ห้ามใช้ `sed -i` กับไฟล์โปรเจกต์ (ไฟล์ CRLF/LF ปนกัน: `cat2.js` `moji-svg.js` `town/main.js` `HANDOFF.md` `fit-lab.js` เป็น CRLF)

## 6. เครื่องมือ Bake ที่อาจเขียนทับงานภาพของผู้ใช้

| เครื่องมือ | เขียนทับ | ความเสี่ยง |
|---|---|---|
| `tools/bake-level-bg.mjs` | `public/level/<ธีม>-*.webp` | **สูง** — ผู้ใช้จะปรับพื้นหลังหน้าเลเวลเอง ห้ามรันทุกธีม |
| `tools/bake-level-art.mjs` | `public/level/` (แท่น กล่อง หลอด ดาว) | สูง ถ้าผู้ใช้วาดทับแล้ว |
| `tools/bake-feed-art.mjs` / `bake-bath-art.mjs` / `bake-play-art.mjs` | `public/feed|bath|play/` | กลาง — ไม่ใส่ชื่อ = bake ทุกชิ้น |
| `tools/bake-sweet2.mjs` | `public/skins/sweet2/*.webp` + `sweet2-parts.js` | กลาง — ใช้ `BAKE_ONLY` |
| `tools/bake-moji-mesh.mjs` | `public/skins/sweet2/mesh.bin` | ต่ำ (คิดจากข้อมูลจัดชุด) แต่ลืมรัน = เกมคิดตาข่ายสดตอนรัน |
| ปุ่ม 💾 ใน fit-lab | `src/render/moji-run-fit.js` / `moji-run-edit.js` | งานจัดชุดของผู้ใช้ — ห้ามแก้มือทับโดยไม่ถาม |

ก่อน bake ใด ๆ: ตรวจ `git status` ของโฟลเดอร์ปลายทาง · bake เฉพาะชิ้นที่ตั้งใจ · เทียบภาพก่อน/หลัง

## 7. ไฟล์ต้นฉบับที่อยู่นอก Git

| ไฟล์ | ที่อยู่ | สถานะ |
|---|---|---|
| ต้นฉบับ SVG จากนักวาด 47 ไฟล์ (~15 MB) — บอสกล้วย, cat-orange-*, ชุด sweet-magic, sweet-v2-back ฯลฯ | `C:\Users\Asus\cookie-runner\public\*.svg` (gitignore `public/*.svg`) | **อยู่ใน worktree ของ Codex เท่านั้น ยังไม่มีสำรอง** — แนะนำคัดลอกไปที่สำรองถาวร (เช่น OneDrive) ก่อน integration |
| ภาพแบบร่าง/อ้างอิงจากผู้ใช้ชื่อไทย 16 ไฟล์ | `C:\Users\Asus\cookie-runner\public\*.png` (untracked) | เหมือนข้างบน — ห้าม commit (ตามที่ตกลง) แต่ควรสำรอง |
| SVG 5 ท่าสำหรับคุณนักวาด (19 ธ.ค.) | `C:\Users\Asus\OneDrive\Desktop\น้องส้ม-ท่าใหม่-SVG\` | อยู่บน OneDrive |
| `../cookie-runner-art/` ที่ `.gitignore` อ้างถึง | ไม่มีในเครื่องนี้ | ตรวจกับผู้ใช้ |

## 8. ไฟล์ที่แก้ซ้อนกันทั้งสองฝั่ง (ตรวจ 19 ธ.ค. · ฐาน 4686799)

ตรวจซ้ำแล้วมี **5 ไฟล์เท่าเดิม** · จำลองรวมด้วย `git merge-tree --write-tree HEAD 5a88355` (อ่านอย่างเดียว): **ชนจริง 2 ไฟล์** (`src/game.js`, `src/town/main.js`) อีก 3 ไฟล์รวมเองได้และผ่าน `node --check`

| ไฟล์ | ฝั่ง Claude (+/−) | ฝั่ง Codex (+/−) | ผลจำลอง |
|---|---|---|---|
| `src/game.js` | 2 / 1 | 36 / 18 | **ชน** ที่บรรทัด import |
| `src/main.js` | 143 / 311 | 3 / 4 | รวมเองได้ |
| `src/render/cat2-run.js` | 12 / 16 | 44 / 16 | รวมเองได้ |
| `src/render/cat2.js` | 784 / 126 | 81 / 51 | รวมเองได้ |
| `src/town/main.js` | 83 / 48 | 68 / 29 | **ชน** 1 จุด (จับเวลาเฟรมใน `loop`) |

### src/game.js
- **Claude เพิ่ม**: import `primeMojiOutfit` · เรียกใน `drawHomeCat()` เพื่อเตรียมภาพชุดบนท่าวิ่งตั้งแต่หน้าแรก (ไม่งั้นเริ่มวิ่งแล้วสะดุด/เห็นท่าวิ่งเก่าแวบ)
- **Codex**: import `drawContactShadow` + ปรับ `class Game` (เงาแตะพื้น จังหวะวาด แคชประตู)
- **ตอนแก้ชน**: รวม import ทั้งสองตัว `primeMojiOutfit` + `drawContactShadow` — ไม่มีอะไรต้องเลือกทิ้ง
- ต้องรักษา: การเรียก `primeMojiOutfit(skin, target, CAT_LOOK * RUN_K)` บรรทัดแรกของ `drawHomeCat`

### src/main.js
- **Claude**: หน้ารางวัลเลเวลใหม่ (`createLevelRoad` · `refreshLvPage` · `lvSay` · `LV_SEEN`) แทนรายการเลเวลเดิม (ลบ `buildLvList` `paintLvNow` `lvPrizeTiles` `talentSign`…) · เช็คอินรายวันใหม่ (`loadDailyBed` + `src/daily-art.js`) · การ์ดตั๋ว/สกิล (`ticketGotCard` `skillGotCard`) · สบู่ (`SOAPS`) · ปุ่มเทสเว็บเทส
- **Codex**: `loop(now)` — เงื่อนไข `homeCover` / `idleHome` ใช้ `homeBg`
- จุดระวัง: ไม่ทับกัน แต่หลังรวมต้องลองหน้าแรก → หน้าเลเวล → เช็คอิน → เริ่มวิ่ง ว่าฉากหลังหน้าแรกหยุด/วาดถูกตอนเปิดหน้าย่อยตามเงื่อนไขใหม่ของ Codex

### src/render/cat2-run.js
- **Claude**: import `primeMojiOutfit` (เลิกใช้ `mojiRunOutfitOn`) · `stepRunAnim` แก้ beat ติดลบ (`((n % 4) + 4) % 4`) · `stepTrail` ใช้ `runRibbon` (หางคทาตอนวิ่งต่างจากท่าเปิดตัว) · `drawCat2Run`: เตรียมชุด, ถือของแล้วใส่ชุด = ใช้ท่าวิ่งเดิม, ตีลังกาใส่ชุดใช้ `drawMojiDJump` + ชุดด้านหลัง
- **Codex**: `drawContactShadow` (เงาแตะพื้นแบบสีไล่) · `blendRate()` ให้ตัวกรองนุ่มไม่ขึ้นกับ dt · `stepTrail` อนุภาคไม่สร้าง array ใหม่
- จุดระวัง: `stepTrail` แก้ทั้งสองฝั่งคนละช่วง — หลังรวมตรวจหางคทาชุดขนมหวานตอนวิ่ง (ยาว/ตัดเมื่อย้ายที่) และอนุภาคกากน้ำตาล

### src/render/cat2.js (สำคัญที่สุด)
- **Claude เพิ่ม/แก้**:
  - ระบบชุดบนท่าวิ่ง: `mrOutfit` `mrDrawLayers` `mrDrawBaked*` `mrPlanOf` `mrBodyBmp` `primeMojiOutfit` `warmMojiOutfit` `mojiMeshPack` `MR_Z` (+ `s1`) `mrLayerOrder` ชิ้นด้านหลัง (bk…) ชั้นแยก (x1…)
  - ตัวละคร: `mojiFront` (front V.3 · แขนสีไล่ · คอ) · `mojiEmo` (+emo3 · `yawnNose`) · `mouthPick` · `hooks.nose` · `castShade` ปิดสำหรับโมจิไม่ใส่ชุด
  - มุมเฉียง: `q3Src` (ชั้นสีทาเต็มชิ้น · แขนไม่ใช้ q3 · `q3.clip` โคนแขน · อุ้งเท้าครีมหน้าตรง) · `drawLayer` ขั้น 3 รองรับ `it.q3.clip`
  - ยืนหันข้าง: `MOJI_SIDE` `drawMojiSide` `mojiSideFace` `mojiSideTailStretch` · `drawMojiSideFit` (fit-lab s1) · ต่อใน `drawCat2` เมื่อ `shape.side`
- **Codex**: `drawLayer` แคชรู clip (`clipBehind`) · `s2ClothDraw` / `s2Orbit` / `s2Ring` · `blurInto` / `abCanvas` / `abBox` (เงาพ่น) · `mojiTail2UV` / `mojiTail2Src`
- ผลจำลอง: รวมเองได้ ไม่มีบรรทัดชน · `clipBehind` ของ Codex กับ `q3.clip` ของ Claude อยู่คนละขั้นใน `drawLayer`
- จุดระวัง: (1) ผ้าพลิ้ว `s2Cloth*` — Codex ปรับ `s2ClothDraw` ส่วนชุดแบบภาพใช้ `s2ClothPart` / `s2ClothPose` / `s2ClothRope` ใน `OF.gl()` → ตรวจริบบิ้นโบว์หู/ชายโบว์อก/หางคทาบนท่าวิ่งทั้งแบบภาพ (เกม) และแบบสด (fit-lab) (2) แคชเงาพ่น `abCanvas` — ตรวจสีตัวโมจิมุมเฉียง (รักแร้/เท้า) ใน cat-lab (3) เทียบภาพก่อน/หลังรวม: หน้าตรง · มุมเฉียงซ้าย/ขวา · ยืนหันข้างในเมือง · วิ่ง/กระโดด/ตีลังกาใส่ชุด

### src/town/main.js
- **Claude**: เปิดหน้าให้อาหาร/อาบน้ำ/เวลาเล่น (`openFeedNow` `openBathNow` `openPlayNow` · `feedCovers()/bathCovers()/playCovers()` หยุดวาดห้องข้างหลัง) · `NURSERY.step` · `toast(msg, pics)` · ท่ายืนหันข้าง `shape.side` ทั้งตัวเราและเพื่อนออนไลน์ (`drawPeer` บรรทัด `side: 1`)
- **Codex**: ผู้เล่นออนไลน์ขยับนุ่มขึ้น (`stepPeers` `applyPeer` `netState` `syncOnline`) · `peerBody` / `drawPeer` / `drawHall` · `MOVE` · `loop`
- **ตอนแก้ชน (`loop`)**: ทั้งสองฝั่งแก้บั๊กเดียวกัน (เฟรมแรกเวลา rAF เก่ากว่า `last`) — แนะนำใช้ของ Codex (`frameTime = Math.max(last, now)`) ซึ่งเก็บ `last` ไม่ย้อน · บรรทัดถัดไป (`if (dt > 0) …animSteps`) ของ Claude ใช้ได้กับทั้งสองแบบ
- ต้องรักษา: `side: 1` ใน `drawPeer` (จำลองแล้วยังอยู่) · `if (!feedCovers() && !bathCovers() && !playCovers()) draw();`

## 9. Backend & ข้อมูล

- **Supabase**: แก้ `supabase/town.sql` เฉพาะตารางสินค้า `shop_catalog` — เพิ่ม `kibble30` (อาหารกล่องกลาง) + สบู่ 10 รายการ (`soap*` `liq*`) · ปิดขาย `shampoo` · ยอมให้สั่งได้ถึง 40 รายการ (`town_order`) · **ไม่มีตาราง/คอลัมน์ใหม่**
  - ต้องรัน `supabase/town.sql` ซ้ำใน SQL Editor (สคริปต์รันซ้ำได้: create if not exists + upsert) — **ยังไม่ทราบว่าผู้ใช้รันแล้วหรือยัง** ถ้ายังไม่รัน ปุ่มซื้ออาหารกล่องกลาง/สบู่ในร้านออนไลน์จะซื้อไม่ได้
- **ข้อมูลผู้เล่นเดิม**: ของใหม่เป็นคีย์ใหม่ในกระเป๋า (`kibblem` `soap*` `liq*`) · แชมพูเดิมยังใช้ได้ · ค่าในเครื่องใหม่ เช่น `lvSeen` มีค่าตั้งต้นเมื่อไม่มี — ไม่ต้องแปลงข้อมูลเก่า
- **Cloudflare (`realtime/`)**: ฝั่ง Claude ไม่ได้แก้ (Codex แก้ `realtime/src/index.js`)
- **Environment Variables** (ชื่อเท่านั้น): `VITE_SUPABASE_URL` · `VITE_SUPABASE_ANON_KEY` · `VITE_CASTLE_WS` (ไม่บังคับ) · ฝั่ง realtime ใช้ `.dev.vars` ตาม `realtime/README.md`
- ตรวจแล้วไม่มี credential / token / service key ใน diff · ไม่ได้แตะข้อมูล production · ไม่ได้ deploy

## 10. Known Issues

1. **`editor.html` ล้มตอนเปิด** (`TypeError … reading '0'` ที่ `src/editor/main.js:213`) — `PLAT_ART_NAME` ไม่มีธีม `grove` ที่อยู่ใน `PLAT_THEMES` (`src/render/platforms.js`) · เป็นบั๊กเดิมที่มีใน main อยู่แล้ว ไม่ได้เกิดจากรอบนี้ · แก้ได้ด้วยการเพิ่มชื่อ `grove` หนึ่งบรรทัด (ยังไม่แก้ เพราะงดงานใหม่ระหว่างเตรียมรวม)
2. ต้นฉบับ SVG นักวาด + ภาพอ้างอิงชื่อไทย อยู่นอก Git ในโฟลเดอร์ของ Codex เท่านั้น (ข้อ 7)
3. ปุ่มเทสบนเว็บเทส (`src/test-site.js`, `TESTER_CODES` ใน `src/debug.js`) และแลกทองร้านเหมียวที่คิดในเครื่อง — **ต้องปิดก่อนขึ้นเว็บจริง**
4. `supabase/town.sql` อาจยังไม่ได้รัน (ข้อ 9)
5. รูปโปรโมทมินิเกมยังไม่มี (`public/minigames/` มีแต่ README · หน้าโชว์กรอบ "เร็ว ๆ นี้" เอง)
6. `cat-lab.html` เรียก `./sweet-magic-tpose-outfit-anim-layers-final.svg` (ไฟล์ต้นฉบับ gitignore) — ภาพเทียบในแล็บขึ้นเฉพาะเครื่องที่มีไฟล์
7. วิดีโอเปิดตัวสกิน S ยังเป็นไหล่แบบเก่า (ต้องอัดใหม่หลังรวม)
8. chunk ใหญ่ตอน build (`cat2` ~2.95 MB · `main` ~1.57 MB) — เตือนเฉย ๆ build ผ่าน
9. dev: `localhost:8787/lobby` ต่อไม่ได้ถ้าไม่ได้เปิด realtime ในเครื่อง (ปกติ)
10. `src/town/toys.js` ไม่มีใครใช้ · `src/catroom-ui.js:932` ที่อยู่รูปในตัวแปร CSS อาจต้องเป็นแบบเต็ม (แบบเดียวกับบั๊กที่แก้ใน be02866)

## 11. งานที่ยังไม่เสร็จ (ไม่ได้เริ่มเพิ่มระหว่างเตรียมรวม)

- fit-lab เฟรม "ยืนหันข้าง" (s1): Claude วางชุดคร่าว ๆ ให้แล้ว รอผู้ใช้จัดเอง → แล้วค่อยต่อเข้าเมือง (ตอนนี้น้องใส่ชุดยืนท่าเดิม) + ทำแบบภาพ (bake) ถ้าต้องการ
- ชุดขนมหวาน: ท่าอื่นนอกจากวิ่ง/กระโดด/ตีลังกายังไม่จัด · วิดีโอเปิดตัวยังไม่อัด
- หน้าเลเวล: ตัวเลขรางวัลชั่วคราว · ผู้ใช้จะปรับพื้นหลังเอง
- หน้าให้อาหาร/อาบน้ำ: ราคา/กลิ่นสบู่ตั้งเองรอยืนยัน · รัน SQL
- หน้าเวลาเล่น/มินิเกม: รอผู้ใช้เล่นจริงบนมือถือ · รูปโปรโมทมินิเกม
- SVG 5 ท่าส่งคุณนักวาดแล้ว (รอไฟล์ใหม่กลับมา → คัดลอกเข้า `src/render/cat2/` ตามข้อ 4)
- แผนระบบใหญ่ (แต้ม-ร้าน-แรงค์-พร) / ข้างในปราสาท 3 ชั้น — ตกลงแผนแล้วแต่ยังไม่เริ่ม

## 12. ข้อควรระวังตอนรวมงาน

1. รวมใน `integration/round-1` ที่แยกจากทั้งสองฝั่ง · อย่าใช้ "ours/theirs" ทั้งไฟล์กับ 5 ไฟล์ข้อ 8
2. หลังรวม: `npm run build` · เปิดหน้าแรก / วิ่ง (ใส่ชุดขนมหวานและไม่ใส่) / เมือง `?demo` / ห้องเลี้ยงน้อง 3 หน้า / หน้าเลเวล / cat-lab / fit-lab (ทุกเฟรมรวม s1) · เช็ค console + ไฟล์ 404
3. เทียบภาพตัวละครก่อน/หลังรวม (ห้ามความสวยลดลง — กฎถาวรของผู้ใช้) โดยเฉพาะสีมุมเฉียงและผ้าพลิ้ว
4. ถ้าข้อมูลจัดชุดเปลี่ยนตอนรวม → รัน `node tools/bake-moji-mesh.mjs` ใหม่
5. ห้าม commit: `package.json` `package-lock.json` `realtime/package.json` ภาพชื่อไทยใน `public/` `.env*` `.vercel/` `.claude/settings.local.json` `public/sweet-v2-back-tpose-outfit-final-layers.json` (ตามที่ผู้ใช้ตกลงไว้)

## 13. แนวทางให้ Codex ช่วยงานภาพในอนาคต

**รักษา Art Direction ของ MeowZing** (กฎจาก `CLAUDE.md` + ที่ผู้ใช้สั่งไว้):
- พาสเทลวุ้นใส นุ่ม มีแสงเงาในเนื้อ · ฉากห้ามมีเส้นขอบตัด (outline) ใช้แสงเงา/ขอบนูนแทน (ยกเว้นบอสภูตตอไม้ + ลูกน้อง)
- เส้นแสงขาวต้องอยู่ในรูป ไม่ทับ/เลยเส้นขอบ · สระไทยห้ามชนขอบกรอบ (line-height ≥ 1.6 ฟอนต์ Mali) · `text-wrap: balance`
- ปุ่มตามระบบกลางท้าย `src/style.css` (`.btn` `.okbtn` `.xbtn`) · ปุ่มเด้งเฉพาะหน้าแรก
- ทำให้เบาลงห้ามลดความสวย — เทียบพิกเซลก่อน/หลัง + วัด A/B · ลดความละเอียด/เฟรม = เสนอเป็นตัวเลือกให้ผู้ใช้เลือก ห้ามปรับอัตโนมัติ
- ไฟล์นักวาดโมจิห้ามแก้ · ภาพที่ผู้ใช้วาดเองห้าม bake ทับ

**แบ่งงานตามพื้นที่ (1 พื้นที่ = 1 เจ้าของ ต่อ branch/worktree)**

| พื้นที่ | ไฟล์ที่เป็นของพื้นที่ | หมายเหตุ |
|---|---|---|
| ตัวละครโมจิ | `src/render/cat2/*.svg` `moji-svg.js` ส่วน moji ใน `cat2.js` | ไฟล์ใหญ่มาก — ตกลงช่วงฟังก์ชันก่อนแก้ |
| ชุด/สกิน | `public/skins/<id>/` `src/render/<id>-parts.js` `moji-run-fit.js` `moji-run-edit.js` | จัดผ่าน fit-lab เท่านั้น |
| ฉากหน้าใหม่ | `tools/<page>-art/*.js` → `public/<page>/` | แก้ต้นฉบับแล้ว bake เฉพาะชิ้น |
| พื้นหลังหน้าเลเวล | `tools/level-bg/` → `public/level/` | ผู้ใช้จะวาดเอง |
| เอฟเฟกต์/อนุภาค | `src/particles.js` `src/render/post.js` `outline.js` (ฝั่ง Codex) | |
| ความเร็ว/มือถือ | `tools/perf/` | มีชุดวัดอยู่แล้ว |

- branch แนะนำ: `art/<พื้นที่>-<วันที่>` · `perf/<เรื่อง>` · แต่ละ branch มี worktree ของตัวเอง · รวมผ่าน branch integration
- ทุกงานภาพ: ทำในหน้าแล็บก่อน (cat-lab / fit-lab / run-lab / feed-lab / bath-lab / play-lab / level-lab / shade-lab / profile-lab) → ให้ผู้ใช้ดู → ค่อยต่อเข้าเกม
- ยังไม่ต้องปรับโครงสร้างโปรเจกต์ใหญ่ — แนวทางข้างบนใช้ได้กับโครงเดิม
