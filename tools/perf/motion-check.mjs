// node tools/perf/motion-check.mjs [ไฟล์ cat2-run.js ก่อนปรับ]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { launch, prepare, emulate, assertNoSession } from './lib/cdp.mjs';
import { waitFor } from './scenarios.mjs';

async function exercise(compare) {
  const { GROUND_Y, BELLY, SPEED } = await import('/src/config.js');
  const { footing } = await import('/src/level.js');
  const { rectHit } = await import('/src/utils.js');
  const current = await import('/src/render/cat2-run.js');
  const old = compare ? await import('/src/render/cat2-run.js?reference7') : null;
  const g = window.__game;
  const check = (ok, label) => { if (!ok) throw Error(label); };
  const pits=[{x:0,w:100}];
  check(footing(pits,[],50,45,GROUND_Y-1,GROUND_Y+1,false)===null,'pit');
  check(footing(pits,[],50,45,GROUND_Y-1,GROUND_Y+1,false,true)===GROUND_Y,'solid pit');
  check(footing(pits,[],102,93,GROUND_Y+1,GROUND_Y+3,false)===null,'pit exit');
  function sample(mod, fps) {
    const A = mod.createRunAnim(), dt = 60 / fps;
    const P = { onGround:true, runPhase:0, y:GROUND_Y, jumps:0, vy:0 };
    const step = (stand=false) => mod.stepRunAnim(A, P, {dt, gait:1, scale:1, speed:SPEED.run,stand});
    check(step(true).beat===-1 && step().beat===0, 'stand to run');
    const out = [];
    // เป้าคงที่ช่วงละ 4 ก้าว เพื่อเทียบเวลาเดียวกันได้ทั้ง 30/45/60/90/120
    for (const [onGround, jumps, vy, sliding] of [[false,1,-10,false],[false,2,8,false],[true,0,0,false],[true,0,0,true]]) {
      Object.assign(P, {onGround,jumps,vy,sliding});
      for (let i=0; i<fps/15; i++) step();
      out.push([A.sm.air,A.sm.fall,A.sm.slide]);
    }
    return out;
  }
  const rates = [30,45,60,90,120];
  const response = rates.map(fps => ({fps,now:sample(current,fps),old:old && sample(old,fps)}));
  const reset = () => {
    g.start();
    g.level.obstacles.length = g.level.pits.length = g.level.plats.length = 0;
  };
  const runs = [];
  for (const fps of rates) {
    const dt = 60/fps;
    reset();
    const p = g.player, trace = [], anim = current.createRunAnim(), ref = old && old.createRunAnim();
    const update = p.update;
    let lands=0, doubles=0;
    // บันทึกทุกก้าวฟิสิกส์ รวมก้าวกลางเฟรมที่ 30 FPS
    p.update = function(step,game) {
      const r = update.call(this,step,game);
      if (r.justLanded) lands++;
      trace.push([this.y,this.vy,this.onGround,this.jumps,game.camera]);
      return r;
    };
    const pose = () => {
      const info = {dt, speed:g.speed, scale:1, gait:1};
      const r = current.stepRunAnim(anim,p,info);
      check(Number.isFinite(r.spin+r.air+r.land+r.bob), 'pose '+fps);
      if (old && fps===60) check(JSON.stringify(r)===JSON.stringify(old.stepRunAnim(ref,p,info)), '60 Hz pose '+trace.length);
    };
    try {
      pose();
      for (let i=0;i<fps*4;i++) {
        if (i%fps===0) {
          check(p.onGround,'ground '+fps+' '+i);
          g.jump();
          check(!p.onGround && p.vy<0,'jump '+fps);
          if (i===fps || i===3*fps) g.jump();
        }
        g.update(dt);
        if (p.jumps===2 && anim.prevJumps<2) doubles++;
        pose();
      }
    } finally { p.update=update; }
    check(lands===4 && doubles===2 && p.onGround, 'landing '+fps+' '+lands);
    reset();
    const b=g.player.box, edge=b.x+b.w;
    check(!rectHit(b.x,b.y,b.w,b.h,edge,b.y,8,8) && rectHit(b.x,b.y,b.w,b.h,edge-1,b.y,8,8),'edge');
    g.level.obstacles.push({x:g.camera+edge+40,y:GROUND_Y-26,w:40,h:26});
    g.shielded=true;
    for(let i=0;i<fps/3;i++)g.update(dt);
    check(!g.shielded && g.invuln>0,'collision '+fps);
    reset();
    g.level.obstacles.push({x:g.camera+edge+60,y:GROUND_Y-26,w:40,h:26});
    g.shielded=true;
    g.jump();
    for(let i=0;i<fps;i++)g.update(dt);
    check(g.shielded && g.player.onGround,'clear obstacle '+fps);
    reset();
    g.belly=BELLY.full;
    check(g.useSkill(),'skill '+fps);
    const skillAnim=current.createRunAnim();
    let frames=0;
    for(let i=0;i<fps;i++){
      g.update(dt);
      const r=current.stepRunAnim(skillAnim,g.player,{dt,speed:g.speed,scale:1, gait:1});
      check(Number.isFinite(r.air+r.spin+r.land),'skill pose');
      if(i===0 || i===fps-1) { g.draw(document.querySelector('#game').getContext('2d')); frames++; }
    }
    reset();
    const start=g.scene.id;
    g.nextSceneAt=0;
    const hit=g.takeHit;
    g.takeHit=()=>{};
    try {
      for(let i=0;i<fps*60 && g.scene.id===start;i++)g.update(dt);
    } finally { g.takeHit=hit; }
    check(g.scene.id!==start,'scene '+fps);
    g.draw(document.querySelector('#game').getContext('2d'));
    runs.push({fps,lands,doubles,trace,frames,scene:[start,g.scene.id]});
  }
  reset();
  g.update(1-1e-7);
  check(g.distance===0,'fraction advanced early');
  g.update(1e-7);
  check(g.distance===g.speed,'missing full step');
  return {response,runs,errors:__det.errors};
}

const ref = process.argv[2] && fs.readFileSync(process.argv[2],'utf8');
Object.assign(process.env,{VITE_SUPABASE_URL:'http://127.0.0.1:1',VITE_SUPABASE_ANON_KEY:'offline',VITE_CASTLE_WS:'ws://127.0.0.1:1'});
const server = await createServer({
  logLevel:'error', server:{host:'127.0.0.1',port:5287,strictPort:true,open:false,hmr:false,watch:null},
  plugins:ref ? [{name:'motion-reference', enforce:'pre', load(id){ if(id.endsWith('/cat2-run.js?reference7'))return ref; }}] : [],
});
let browser;
try {
  await server.listen();
  browser=await launch();
  const {cdp}=browser, {logs}=await prepare(cdp);
  await emulate(cdp,'phone');
  await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:fs.readFileSync('tools/perf/inject/determinism.js','utf8')});
  await cdp.send('Page.navigate',{url:'http://127.0.0.1:5287/'});
  await waitFor(cdp,"document.readyState==='complete' && window.__game",120000);
  await assertNoSession(cdp);
  const data=await cdp.evaluate('('+exercise.toString()+')('+!!ref+')',{timeout:150000});
  fs.mkdirSync('tools/perf/out',{recursive:true});
  const dir=fs.mkdtempSync('tools/perf/out/motion-');
  fs.writeFileSync(dir+'/results.json',JSON.stringify(data));
  console.log(dir,data.runs.map(r=>r.scene));
  const base=data.runs[2].trace;
  for(const {fps,trace,lands} of data.runs){
    console.log(fps,trace.length,lands,Math.min(...trace.map(t=>t[0])));
    assert.equal(trace.length,240);
    trace.forEach((step,i)=>assert.deepEqual(step,base[i],fps+' Hz step '+i));
  }
  for(const row of data.response){
    console.log(row.fps,row.old?.[0][0],row.now[0][0]);
    row.now.flat().forEach((v,i)=>assert(Math.abs(v-data.response[2].now.flat()[i])<1e-10));
  }
  assert.deepEqual(data.errors,[]);
  assert.deepEqual(logs.filter(l=>l.level==='exception'),[]);
} finally {
  try { await browser?.close(); } finally { await server.close(); }
}
