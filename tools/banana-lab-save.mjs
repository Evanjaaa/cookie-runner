// tools/banana-lab-save.mjs — บันทึกบทพูด + ความเร็วของมินิเกมต้นกล้วยจากหน้า shuffle-lab.html และแมพด่านจาก editor.html ลงไฟล์เกม (ผู้ใช้ขอ 28 ธ.ค. 2026)
// GET = ค่าที่บันทึกไว้ล่าสุด · POST = ตรวจแล้วเขียนไฟล์ปลายทางทับทั้งไฟล์
// มีเฉพาะตอน dev server · รับเฉพาะค่าที่รู้จัก ไฟล์ปลายทางตายตัว · ปฏิเสธคำขอจากเว็บอื่น (แบบเดียวกับ moji-fit-save.mjs)
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const at = (f) => resolve(import.meta.dirname, '../src', f);
export const BANANA_SAVES = {
  '/__banana-lines': { file: at('banana-lines-saved.js'), name: 'SAVED_LINES', mod: '/src/banana-lines.js', clean: 'cleanLines', head: '// คำพูดที่แก้จากหน้าแล็บ (shuffle-lab.html → แก้บทพูด → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง เก็บเฉพาะประโยคที่ต่างจากคำเดิม' },
  '/__banana-speed': { file: at('banana-speed-saved.js'), name: 'SAVED_SPEED', mod: '/src/banana-speed.js', clean: 'cleanSpeed', head: '// ความเร็วมินิเกมต้นกล้วยที่ผู้ใช้เลือกจากหน้าแล็บ (shuffle-lab.html → ความเร็ว → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง' },
  '/__vine-lines': { file: at('vine-lines-saved.js'), name: 'SAVED_VINE_LINES', mod: '/src/vine-setup.js', clean: 'cleanVineLines', head: '// คำพูดมินิเกมเถาวัลย์ที่แก้จากหน้าแล็บ (swing-lab.html → แก้บทพูด → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง เก็บเฉพาะประโยคที่ต่างจากคำเดิม' },
  '/__vine-speed': { file: at('vine-speed-saved.js'), name: 'SAVED_VINE_SPEED', mod: '/src/vine-setup.js', clean: 'cleanVineSpeed', head: '// จังหวะมินิเกมเถาวัลย์ที่ผู้ใช้เลือกจากหน้าแล็บ (swing-lab.html → จังหวะ → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง' },
  '/__raft-lines': { file: at('raft-lines-saved.js'), name: 'SAVED_RAFT_LINES', mod: '/src/raft-setup.js', clean: 'cleanRaftLines', head: '// คำพูดมินิเกมแพกล้วยที่แก้จากหน้าแล็บ (raft-lab.html → แก้บทพูด → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง เก็บเฉพาะประโยคที่ต่างจากคำเดิม' },
  '/__raft-speed': { file: at('raft-speed-saved.js'), name: 'SAVED_RAFT_SPEED', mod: '/src/raft-setup.js', clean: 'cleanRaftSpeed', head: '// จังหวะมินิเกมแพกล้วยที่ผู้ใช้เลือกจากหน้าแล็บ (raft-lab.html → จังหวะ → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง' },
  '/__seal-lines': { file: at('seal-lines-saved.js'), name: 'SAVED_SEAL_LINES', mod: '/src/seal-setup.js', clean: 'cleanSealLines', head: '// คำพูดมินิเกมปลดผนึกดาวที่แก้จากหน้าแล็บ (seal-lab.html → แก้บทพูด → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง เก็บเฉพาะประโยคที่ต่างจากคำเดิม' },
  '/__seal-speed': { file: at('seal-speed-saved.js'), name: 'SAVED_SEAL_SPEED', mod: '/src/seal-setup.js', clean: 'cleanSealSpeed', head: '// จังหวะมินิเกมปลดผนึกดาวที่ผู้ใช้เลือกจากหน้าแล็บ (seal-lab.html → จังหวะ → บันทึก) — ไฟล์นี้หน้าแล็บเขียนทับเอง' },
  '/__weekly-map': { file: at('weekly-map-saved.js'), name: 'SAVED_MAP', mod: '/src/weekly-map.js', clean: 'checkMaps', max: 600000, space: 0, head: '// แมพด่านประจำสัปดาห์ที่ผู้ใช้จัดเองในหน้าออกแบบด่าน (editor.html → บันทึกลงเกม) — ไฟล์นี้หน้าออกแบบเขียนทับเอง · {} = ใช้แมพตั้งต้น' },
};
// เริ่มหลัง export const: บรรทัดหมายเหตุข้างบนมีปีกกาได้
const parse = (src) => { const s = src.slice(src.indexOf('export const')); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); };

export function bananaLabSave() {
  const files = Object.values(BANANA_SAVES).map((s) => s.file);
  return {
    name: 'banana-lab-save',
    apply: 'serve',
    // บันทึกแล้วไม่ต้องรีโหลดหน้า (หน้าแล็บใช้ค่าใหม่อยู่แล้ว)
    handleHotUpdate: (c) => (files.includes(resolve(c.file)) ? [] : undefined),
    configureServer(server) {
      for (const [path, S] of Object.entries(BANANA_SAVES)) {
        // โหลดตารางผ่าน vite ไม่ import ตรง ๆ: ถ้าเป็นส่วนหนึ่งของ vite.config กดบันทึกทีเซิร์ฟเวอร์จะรีสตาร์ททุกครั้ง
        const clean = async (o) => (await server.ssrLoadModule(S.mod))[S.clean](o);
        server.middlewares.use(path, async (req, res) => {
          const end = (code, msg, type = 'text/plain') => { res.statusCode = code; res.setHeader('content-type', type + '; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(msg); };
          if (req.method === 'GET') { try { return end(200, JSON.stringify(await clean(parse(readFileSync(S.file, 'utf8')))), 'application/json'); } catch (e) { return end(500, String(e.message || e)); } }
          if (req.method !== 'POST') return end(405, 'GET หรือ POST เท่านั้น');
          if (req.headers['x-banana-lab'] !== '1') return end(403, 'ไม่ใช่คำขอจากหน้าแล็บ');
          const origin = req.headers.origin;
          if (origin) { try { if (new URL(origin).host !== req.headers.host) return end(403, 'คำขอจากเว็บอื่น'); } catch { return end(403, 'Origin ไม่ถูกต้อง'); } }
          const parts = []; let size = 0; const max = S.max || 16384;
          req.on('data', (c) => { size += c.length; if (size <= max) parts.push(c); });
          req.on('end', async () => {
            if (size > max) return end(413, 'ข้อมูลใหญ่เกิน');
            try {
              const o = JSON.parse(Buffer.concat(parts).toString('utf8'));
              if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('รูปแบบไม่ถูกต้อง');
              writeFileSync(S.file, `${S.head}\nexport const ${S.name} = ${JSON.stringify(await clean(o), null, S.space ?? 2)};\n`); end(200, 'ok');
            } catch (e) { end(400, String(e.message || e)); }
          });
        });
      }
    },
  };
}
