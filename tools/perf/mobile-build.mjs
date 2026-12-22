// สร้างเกมสองชุดสำหรับเครื่องมือมือถือเท่านั้น โดยไม่แก้ dist หรือสลับ branch
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';
import { ROOT } from './lib/server.mjs';

const git = (...args) => execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:32<<20});
const base = git('rev-parse','--verify','--end-of-options',(process.argv[2] || 'HEAD')+'^{commit}').trim();
const out = path.join(ROOT,'tools/perf/out');
fs.mkdirSync(out,{recursive:true});
const pair = fs.mkdtempSync(path.join(out,'pair-'));
Object.assign(process.env,{
  VITE_SUPABASE_URL:'http://127.0.0.1:1', VITE_SUPABASE_ANON_KEY:'offline', VITE_CASTLE_WS:'ws://127.0.0.1:1',
});
const changed = git('diff','--name-only',base,'--','src').trim().split('\n').filter(Boolean);
if (changed.some(p=>!p.endsWith('.js'))) throw Error('ตรวจสอบไฟล์นอกชุด JS ก่อนเปรียบเทียบ');
const old = new Map(changed.map(p=>[path.resolve(ROOT,p),git('show',base+':'+p)]));
for (const side of ['A','B']) {
  let injected = false;
  await build({
    root:ROOT, logLevel:'warn', build:{outDir:path.join(pair,side),emptyOutDir:false},
    plugins:[{
      name:'mobile-test-scenes',enforce:'pre',
      load(id) {
        if (side==='A') return old.get(path.normalize(id.split('?')[0]));
      },
      transform(code,id) {
        if (path.normalize(id)!==path.join(ROOT,'src/main.js')) return;
        const anchor=/^( +)lastDraw = now;\r?\n\1game\.draw\(ctx\);/m;
        if (!anchor.test(code)) throw Error('ไม่พบจุดวาดเฟรม');
        injected=true;
        return code.replace(anchor, `$1lastDraw = now;
$1window.__mobileScene?.(game.scene?.id || '', game.gate?.def?.art || '', game.extras?.ev?.id || '');
$1game.draw(ctx);`);
      },
    }],
  });
  if (!injected) throw Error('ไม่มีตัวบันทึกฉาก');
}
fs.writeFileSync(path.join(pair,'comparison.json'),JSON.stringify({base,changed},null,2));
console.log(path.basename(pair));
