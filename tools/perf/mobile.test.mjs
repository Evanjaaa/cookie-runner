import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { runInNewContext } from 'node:vm';

test('ตัดเวลาเก่าจาก rAF และเมนู แต่เก็บช่วงห่างข้ามชุดและลำดับเหตุการณ์', () => {
  let now=100, menu=false, observe, ready, update, button;
  const ctx={getTransform(){}};
  const panel={classList:{add(){}},click(){},dispatchEvent(){}};
  const document={
    readyState:'complete',hidden:false,body:{append(){}},
    addEventListener(name,cb){if(name==='DOMContentLoaded') ready=cb},
    getElementById(id){
      if(id==='splash')return null;
      if(id==='game')return {width:960,height:420,getContext:()=>ctx};
      return panel;
    },
    querySelectorAll:()=>[panel],querySelector:()=>menu?panel:null,
    createElement(tag){
      const el={style:{},append(){},addEventListener(){}};
      if(tag==='button')button=el;
      return el;
    },
  };
  const rows=[];
  const env={
    document,URLSearchParams,Event,crypto,devicePixelRatio:3,
    location:{pathname:'/B/index.html',search:'?test=run'},
    performance:{now:()=>now},localStorage:{setItem(k,v){if(k.startsWith('meowzing-test-'))rows.push(JSON.parse(v))}},
    addEventListener(){},setInterval(cb,ms){if(ms===500)update=cb},
    MutationObserver:class {constructor(cb){observe=cb} observe(){}},
    requestAnimationFrame:cb=>cb(now),
  };
  env.window=env;
  runInNewContext(readFileSync(new URL('./inject/mobile.js',import.meta.url),'utf8'),env);
  ready();button.onclick();
  function draw(t,gate=''){
    now=t;
    env.requestAnimationFrame(()=>{
      env.__mobileScene('cavern',gate,'market');
      ctx.getTransform();ctx.getTransform();
    });
  }
  draw(50);draw(110);draw(120,'beach');draw(5090,'beach');
  now=5100;update();
  draw(5110);now=5120;menu=true;observe();
  now=9000;menu=false;observe();
  draw(8990);draw(9010);draw(9030);now=9050;menu=true;observe();
  assert.deepEqual(rows.map(r=>[r.reason,r.ms,r.frames,r.gaps]),[
    ['interval',5000,3,[100,49700]],['panel',20,1,[200]],['panel',50,2,[200]],
  ]);
  assert.deepEqual(rows[0].marks.map(m=>[m.frame,m.stage,m.gate,m.event]),
    [[0,'cavern','','market'],[1,'cavern','beach','market']]);
});

test('จำกัดการเข้าถึงและนับชุดข้อมูลซ้ำเพียงครั้งเดียว', async () => {
  const out = fileURLToPath(new URL('./out/', import.meta.url));
  mkdirSync(out, { recursive: true });
  const pair = mkdtempSync(join(out, 'pair-'));
  for (const side of ['A', 'B']) {
    const dir = join(pair, side);
    mkdirSync(dir);
    for (const file of ['index.html', 'town.html', 'admin.html', 'editor.html']) {
      writeFileSync(join(dir, file), '<html><head></head><body></body></html>');
    }
    writeFileSync(join(dir, 'offline.js'), 'const endpoint = "http://127.0.0.1:1";');
  }
  const srv = spawn(process.execPath, [fileURLToPath(new URL('./mobile.mjs',import.meta.url)), '127.0.0.1', '5413', basename(pair)],
    {stdio:['ignore','pipe','inherit']});
  try {
    const [chunk] = await Promise.race([
      once(srv.stdout, 'data'),
      once(srv, 'exit').then(([code]) => { throw Error('mobile.mjs exit ' + code); }),
    ]);
    const link = chunk.toString().split(/\s/)[0];
    const origin = new URL(link).origin;
    const r = await fetch(link,{redirect:'manual'});
    const cookie = r.headers.get('set-cookie').split(';')[0];
    const get = u => fetch(origin+u,{headers:{cookie}});
    assert.equal((await fetch(origin+'/summary')).status,403);
    for (const u of ['/A/admin.html','/B/editor.html','/A/..%2F..%2F.git/config','/src/main.js','/samples.jsonl']) {
      assert.equal((await get(u)).status,404);
    }
    for (const u of ['/A/index.html','/A/town.html','/B/index.html','/B/town.html']) {
      assert.match(await (await get(u)).text(),/meter.js/);
    }
    const row = {id:'12345678abcdefff',seq:0,side:'A',scene:'long',ms:5000,frames:300,
      gaps:[...Array(298).fill(167),550],width:1920,height:840,dpr:300,errors:0};
    const post = (o,s=origin) => fetch(origin+'/sample',{method:'POST',
      headers:{cookie,origin:s,'content-type':'application/json'},body:JSON.stringify(o)});
    assert.equal((await post(row,'http://example.invalid')).status,405);
    assert.equal((await post({...row,scene:'unknown'})).status,400);
    assert.equal((await post({...row,reason:'panel',marks:[{frame:301,stage:'night',gate:'',event:''}]})).status,400);
    row.reason='panel';
    row.marks=[{frame:0,stage:'cavern',gate:'beach',event:'market'}];
    for (let i=0;i<2;i++) assert.equal((await post(row)).status,204);
    assert.deepEqual(await (await get('/summary')).json(),
      {'A-long':{ms:5000,frames:300,errors:0,fps:60,p95:16.7,max:55,spikes:1}});
  } finally {
    srv.kill();
  }
});
