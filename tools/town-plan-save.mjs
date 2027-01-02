// tools/town-plan-save.mjs — ตัวเก็บผังเมืองของหน้าจัดเมือง town-lab.html (ผู้ใช้ 26 ธ.ค. 2026)
// ─────────────────────────────────────────────────────────────
//   GET  /__town-plans → ผังทั้งหมดในโปรเจกต์ + รหัสผังที่เกมใช้อยู่
//   POST /__town-plans { list, gone, use? } → รวมเข้า src/town/plan/saved.json (อันที่แก้ล่าสุดชนะ)
//        use = รหัสผังที่กด "ใช้ในเกม" → เขียน src/town/plan/active.js
// มีเฉพาะตอน dev server (apply: 'serve') — เว็บที่ build แล้วไม่มีทางเข้านี้ · ไฟล์ปลายทางตายตัว ข้อมูลผ่าน cleanPlan() ทุกครั้ง
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanPlan, planText } from '../src/town/plan/pieces.js';

const DIR = resolve(import.meta.dirname, '../src/town/plan'), SAVED = resolve(DIR, 'saved.json'), ACTIVE = resolve(DIR, 'active.js');
export const HEAD = `// src/town/plan/active.js
// ผังที่เกมใช้อยู่ — เขียนทับโดยหน้าจัดเมือง (ปุ่ม "ใช้ในเกม" ใน town-lab.html · tools/town-plan-save.mjs)
`;
const read = () => { try { const o = JSON.parse(readFileSync(SAVED, 'utf8')); return { list: Array.isArray(o.list) ? o.list : [], gone: o.gone && typeof o.gone === 'object' ? o.gone : {} }; } catch { return { list: [], gone: {} }; } };
const activeId = () => (existsSync(ACTIVE) ? (/\bid: "([\w-]+)"/.exec(readFileSync(ACTIVE, 'utf8')) || [])[1] || '' : '');
/** รวมสองชุด: ผังรหัสเดียวกันเอาอันที่แก้ล่าสุด · ลบไปแล้วหลังแก้ = ไม่เอา */
export function mergePlans(old, add) {
  const gone = {}, by = new Map();
  for (const src of [old.gone, add?.gone]) for (const [id, t] of Object.entries(src || {})) if (/^[\w-]{1,24}$/.test(id) && Number.isFinite(t)) gone[id] = Math.max(gone[id] || 0, t);
  for (const p of [...old.list, ...(Array.isArray(add?.list) ? add.list.slice(0, 200) : [])]) {
    const at = Number.isFinite(p?.at) ? p.at : 0, q = { ...cleanPlan(p), at };
    if (!at || (gone[q.id] >= at && q.id !== 'empty' && q.id !== 'now')) continue;   // at 0 = ยังไม่เคยแก้ ไม่ต้องเก็บ
    if (!(by.get(q.id)?.at > at)) by.set(q.id, q);
  }
  return { list: [...by.values()], gone };
}
const toText = (o) => '{\n  "list": [\n' + o.list.map((p) => '    ' + JSON.stringify(p)).join(',\n') + '\n  ],\n  "gone": ' + JSON.stringify(o.gone) + '\n}\n';

export function townPlanSave() {
  return {
    name: 'town-plan-save',
    apply: 'serve',
    // สองไฟล์นี้หน้าจัดเมืองเป็นคนเขียนเอง ไม่ต้องโหลดหน้าจัดเมืองใหม่ · เปลี่ยนผังที่ใช้ = โหลดเฉพาะหน้าเมือง
    handleHotUpdate({ file, server }) {
      const f = resolve(file);
      if (f === SAVED) return [];
      if (f === ACTIVE) { server.ws.send({ type: 'full-reload', path: '/town.html' }); return []; }
    },
    configureServer(server) {
      server.middlewares.use('/__town-plans', (req, res) => {
        const send = (code, o) => { res.statusCode = code; res.setHeader('content-type', 'application/json; charset=utf-8'); res.setHeader('cache-control', 'no-store'); res.end(JSON.stringify(o)); };
        if (req.method === 'GET') { send(200, { ...read(), active: activeId() }); return; }
        if (req.method !== 'POST') { send(405, { error: 'ใช้ได้เฉพาะอ่านกับบันทึก' }); return; }
        if (!/^application\/json/.test(req.headers['content-type'] || '')) { send(415, { error: 'ต้องเป็น JSON' }); return; }
        let body = '', big = false;
        req.on('data', (d) => { body += d; if (body.length > 4e6 && !big) { big = true; send(413, { error: 'ผังใหญ่เกินไป' }); req.destroy(); } });
        req.on('end', () => {
          if (big) return;
          try {
            const o = JSON.parse(body), all = mergePlans(read(), o), text = toText(all);
            if (!existsSync(SAVED) || readFileSync(SAVED, 'utf8') !== text) writeFileSync(SAVED, text);
            if (o.use) {
              const p = (o.list || []).find((q) => q?.id === o.use); if (!p) throw new Error('ไม่เจอผังที่จะใช้');
              writeFileSync(ACTIVE, planText(cleanPlan(p), HEAD));
            }
            send(200, { ok: true, active: activeId() });
          } catch (e) { send(400, { error: e.message }); }
        });
      });
    },
  };
}
