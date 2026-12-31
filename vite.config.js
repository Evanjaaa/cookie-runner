import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { mojiFitSave } from './tools/moji-fit-save.mjs';   // หน้า fit-lab (จัดชุดบนท่าวิ่ง) กดบันทึก → เขียน src/render/moji-run-fit.js (dev เท่านั้น)
import { townPlanSave } from './tools/town-plan-save.mjs';   // หน้าจัดเมือง town-lab เก็บผังลง src/town/plan/ (dev เท่านั้น)
import { mojiEditSave } from './tools/moji-edit-save.mjs';   // หน้า fit-lab ➰ แลสโซ่ กดบันทึก → เขียน src/render/moji-run-edit.js (dev เท่านั้น)
import { bananaLabSave } from './tools/banana-lab-save.mjs';   // หน้า shuffle-lab กดบันทึกบทพูด/ความเร็ว → เขียน src/banana-lines-saved.js, banana-speed-saved.js (dev เท่านั้น)

/**
 * ตัดคอมเมนต์ HTML ออกตอน build — index.html มีคำอธิบายราว 90 KB (เกินหนึ่งในสามของไฟล์) ที่ผู้เล่นต้องโหลดทุกครั้งโดยไม่ได้ใช้
 * ลบแค่ตัวคอมเมนต์ ช่องว่างรอบ ๆ คงเดิม → หน้าจอเหมือนเดิมทุกพิกเซล (คอมเมนต์ไม่ถูกวาด และไม่มีโค้ดไหนไล่อ่านโหนดคอมเมนต์)
 * ไม่แตะเนื้อใน <script> <style> <pre> <textarea> · ไฟล์ต้นฉบับยังมีคอมเมนต์ครบ
 */
function stripHtmlComments() {
  return {
    name: 'strip-html-comments',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html) => html
        .split(/(<(script|style|pre|textarea)\b[\s\S]*?<\/\2>)/i)
        .map((part, i) => (i % 3 === 0 ? part.replace(/<!--(?!\[if)[\s\S]*?-->/g, '') : i % 3 === 1 ? part : ''))
        .join(''),
    },
  };
}

/** หน้าโหลดชุดเดียวของ index.html กับ town.html (src/splash.html) — แปะแทน <!--@splash--> ก่อน Vite จัดการ CSS/รูปในหน้า */
function splashHtml() {
  const file = resolve(__dirname, 'src/splash.html');
  return {
    name: 'splash-html',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace('<!--@splash-->', () => readFileSync(file, 'utf8').replace(/^<!--[\s\S]*?-->\s*/, '')),
    },
  };
}

/**
 * หน้าเกมกับหน้าเมืองเริ่มจากไฟล์จิ๋ว (boot.js) ที่รอหน้าโหลดขึ้นจอก่อนถึง import ตัวเกม (src/painted.js)
 * → บอกเบราว์เซอร์ให้ดาวน์โหลดไฟล์ตัวเกมรอไว้ตั้งแต่อ่านหน้า จะได้ไม่เสียเวลารอสองต่อ (ชื่อไฟล์มีรหัสต่อท้าย เลยต้องใส่ตอน build)
 */
function preloadGame() {
  return {
    name: 'preload-game',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler: (html, ctx) => {
        if (!/^\/?(index|town)\.html$/.test(ctx.path) || !ctx.bundle || !ctx.chunk) return html;
        const main = Object.values(ctx.bundle).find((c) => c.type === 'chunk' && ctx.chunk.dynamicImports.includes(c.fileName) && c.moduleIds.some((m) => /[\\/]src[\\/](town[\\/])?main\.js$/.test(m)));
        if (!main) return html;
        const files = [main.fileName, ...main.imports].filter((f) => !html.includes(f));
        return { html, tags: files.map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: './' + f }, injectTo: 'head' })) };
      },
    },
  };
}

export default defineConfig({
  plugins: [splashHtml(), preloadGame(), stripHtmlComments(), mojiFitSave(), mojiEditSave(), townPlanSave(), bananaLabSave()],
  base: './',        // ทำให้ build แล้วเปิดจากโฟลเดอร์ไหนก็ได้
  // host: true = เปิดให้เครื่องอื่นใน WiFi เดียวกันเข้าได้ ไว้ทดสอบบนมือถือ
  // warmup = แปลงไฟล์เกมรอไว้ตั้งแต่เปิดเซิร์ฟเวอร์ — มือถือเปิดครั้งแรกไม่ต้องรอแปลงไฟล์ใหญ่ (style.css cat2.js) จนโหลดไม่ทัน
  server: { open: true, host: true, warmup: { clientFiles: ['./src/boot.js', './src/main.js'] } },
  build: {
    outDir: 'dist',
    // สามหน้าแยกกัน: เกม (index.html) / หน้าแอดมิน (admin.html)
    // / โต๊ะออกแบบด่าน (editor.html)
    // ต้องบอก rollup ทุกหน้า ไม่งั้น build จะได้แค่ index.html หน้าเดียว
    // แยกไฟล์กันแบบนี้ทำให้คนเล่นเกมไม่ต้องโหลดโค้ดแอดมินติดไปด้วยสักไบต์
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
        editor: resolve(__dirname, 'editor.html'),
        // เมืองแมวเหมียว — หน้าทดลองแยก ยังไม่มีลิงก์จากเกม (GAME_PLAN.md ข้อ 11)
        town: resolve(__dirname, 'town.html'),
        // พิธีฉลองน้องโต / สรุปแรงค์ — หน้าทดสอบแยก (ผู้ใช้ขอลิงก์ไว้เทส 4 ธ.ค. 2026)
        rankLab: resolve(__dirname, 'rank-lab.html'),
        // หน้า "พรติดตัวของฉัน" แบบเปิดซ้อนในห้องน้องเหมียว (ผู้ใช้ 5 ธ.ค. 2026 · town/main.js ปุ่มดาว)
        bless: resolve(__dirname, 'bless.html'),
        // ห้องสร้างของใช้ในเกม — ตั๋วกาช่าแจกวันกิจกรรม ฯลฯ (ผู้ใช้ 7 ธ.ค. 2026 · ภาพ = src/render/item-art.js)
        itemLab: resolve(__dirname, 'item-lab.html'),
        // แล็บมิวสิค — ฟังเพลงทุกเพลงของเกม (ผู้ใช้ 23 ธ.ค. 2026) · ไม่มีลิงก์จากเกม · เว็บจริง (production) ไม่ต้องมีหน้านี้
        ...(process.env.VERCEL_ENV === 'production' ? {} : { musicLab: resolve(__dirname, 'music-lab.html'), townLab: resolve(__dirname, 'town-lab.html') }),   // + หน้าจัดเมือง (26 ธ.ค. 2026)
      },
    },
  },
});
