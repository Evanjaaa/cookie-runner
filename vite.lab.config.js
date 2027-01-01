// vite.lab.config.js — เว็บห้องทดสอบแยก ให้นักออกแบบเปิดดูน้องแมว/บอสบนเว็บ (ผู้ใช้สั่ง 20 พ.ย. 2026)
// ─────────────────────────────────────────────────────────────
// build เฉพาะหน้าห้องทดสอบ: cat-lab · run-lab · monster-lab · gameplay-lab (เพิ่ม 21 พ.ย.) · item-lab (7 ธ.ค.) → .lab-build/meowzing-lab/
// ไม่มีตัวเกม ไม่มีหน้าแอดมิน ไม่แตะ meowzing.vercel.app (ขึ้นเป็นโปรเจกต์ Vercel แยก ดู tools/deploy-lab.mjs)
// publicDir ปิด: ทั้งสามหน้าไม่ได้โหลดไฟล์จาก public/ (ตรวจแล้ว 20 พ.ย.) — เว็บเล็ก ไม่ต้องอัปโหลดเสียง/ภาพเกม 98 MB
// รูปแบบอ้างอิง (ref/ · docs/boss-stump/) เข้า build เองผ่าน <img src> และ new URL(..., import.meta.url)
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: '.lab-build/meowzing-lab',
    emptyOutDir: true,
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      input: {
        catLab: resolve(__dirname, 'cat-lab.html'),
        runLab: resolve(__dirname, 'run-lab.html'),
        // จัดชุดบนท่าวิ่ง (แยกจาก run-lab 13 ธ.ค. 2026) · บนเว็บแล็บบันทึกลงไฟล์ไม่ได้ (ไม่มี dev server) → ใช้ 📋 คัดลอกค่า
        fitLab: resolve(__dirname, 'fit-lab.html'),
        monsterLab: resolve(__dirname, 'monster-lab.html'),
        gameplayLab: resolve(__dirname, 'gameplay-lab.html'),
        // ห้องสร้างของใช้ในเกม (ตั๋วกาช่า ฯลฯ — 7 ธ.ค. 2026) · ไม่ใช้ไฟล์จาก public/ เหมือนกัน
        itemLab: resolve(__dirname, 'item-lab.html'),
        // แสงเงา shader หน้าเปิดตัวสกิน (12 ธ.ค. 2026) · ชุดขนมหวานใช้ภาพ public/skins/ — deploy-lab.mjs คัดลอกให้
        shadeLab: resolve(__dirname, 'shade-lab.html'),
        // เพิ่ม 23 ธ.ค. 2026 — เพลง + หน้าในเมือง/รางวัลเลเวล (ภาพและเพลงคัดลอกใน tools/deploy-lab.mjs)
        musicLab: resolve(__dirname, 'music-lab.html'),
        bathLab: resolve(__dirname, 'bath-lab.html'),
        feedLab: resolve(__dirname, 'feed-lab.html'),
        playLab: resolve(__dirname, 'play-lab.html'),
        levelLab: resolve(__dirname, 'level-lab.html'),
        // จัดเมืองเอง (26 ธ.ค. 2026) · บนเว็บแล็บเก็บผังไว้ในเครื่องที่เปิด ส่งออกเป็นไฟล์ได้
        townLab: resolve(__dirname, 'town-lab.html'),
        // โหมดผจญภัยบอสกล้วย ด่าน 1–5 (31 ธ.ค. 2026) · บนเว็บแล็บบันทึกลงไฟล์ไม่ได้ (ไม่มี dev server) ใช้ปุ่มคัดลอกค่า
        journeyLab: resolve(__dirname, 'journey-lab.html'),
        fishLab: resolve(__dirname, 'fish-lab.html'),
        throneLab: resolve(__dirname, 'throne-lab.html'),
        shuffleLab: resolve(__dirname, 'shuffle-lab.html'),
        swingLab: resolve(__dirname, 'swing-lab.html'),
        raftLab: resolve(__dirname, 'raft-lab.html'),
        sealLab: resolve(__dirname, 'seal-lab.html'),
        sceneLab: resolve(__dirname, 'scene-lab.html'),
      },
    },
  },
});
