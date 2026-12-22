// ใช้กับ engine-check.mjs <ref> phone --particles ในโปรไฟล์ทดสอบที่ไม่ล็อกอิน
import assert from 'node:assert/strict';
import { heapAfterGC } from './lib/cdp.mjs';

export async function checkParticles(cdp, shot, before) {
  const ev = cdp.evaluate;
  const info = await ev(`(async()=>{
    const {Particles}=await import('/src/particles.js');
    const {createRunAnim,stepRunAnim}=await import('/src/render/cat2-run.js');
    const {drawTrail}=await import('/src/render/cat2.js');
    const cv=document.createElement('canvas');cv.id='fx-test';cv.hidden=true;
    cv.width=1440;cv.height=720;document.body.append(cv);
    const c=cv.getContext('2d'),p=new Particles();
    let fills=0;
    const fill=c.fill;
    c.fill=function(...args){fills++;return fill.apply(this,args)};
    const shapes=['dot','star','diamond','flake','drop','heart','card','flower','leaf'];
    const reset=()=>{c.setTransform(1,0,0,1,0,0);c.fillStyle='#384758';c.fillRect(0,0,1440,720);c.setTransform(1.5,0,0,1.5,3.5,33)};
    for(let i=0;i<20;i++){
      p.burst(100+i*65,200,50,i%2?'letter':'mint',9);
      p.dust(100+i*65,350,15);
      for(const shape of shapes)p.trail(100+i*65,80+shapes.indexOf(shape)*17,{shape,spin:0.3,colors:['#ff8','#cef']});
    }
    for(const x of [198,200,1158,1160])p.add({x,y:0,r:10});
    window.paintBurst=(dt,cam)=>{
      reset();p.update(dt);fills=0;p.draw(c,cam);
      return {count:p.list.length,fills};
    };
    window.paintTrail=outfit=>{
      reset();
      const a=createRunAnim(),player=__game.player;
      let r,peak=0;
      for(let i=0;i<240;i++){
        r=stepRunAnim(a,player,{outfit,dt:1,speed:4,scale:1,gait:1,dead:false});
        peak=Math.max(peak,r.parts?.length||0);
      }
      drawTrail(c,r.parts,460,1,r.ribbon);
      const count=r.parts.length;
      for(let i=0;i<300;i++)stepRunAnim(a,player,{dt:1,speed:4,scale:1,gait:1});
      return {outfit,count,peak,remaining:a.parts.length};
    };
    return p.list.length;
  })()`);
  const bursts=[], trails=[];
  for (const [dt,cam] of [[0,200],[12.5,400],[13.5,370],[17,0]]) {
    bursts.push(await ev('paintBurst('+dt+','+cam+')'));
    await shot('burst'+bursts.length,'#fx-test');
  }
  assert.equal(bursts[0].count,info);
  assert.equal(bursts.at(-1).count,0);
  for (const outfit of ['princess','sweet','sabai','chawee']) {
    const r=await ev('paintTrail('+JSON.stringify(outfit)+')');
    assert(r.peak>0 && r.count>0 && r.remaining===0,JSON.stringify(r));
    trails.push(r);
    await shot(outfit,'#fx-test');
  }
  // เร่งเฉพาะ update เพื่อทดสอบข้ามหลายด่าน ไม่ใช้เวลาชุดนี้คำนวณ FPS
  const heap=[], run={scenes:[],peak:0};
  for(let batch=0;batch<6;batch++){
    const chunk=await ev(`(()=>{
    const g=__game, scenes=[], hit=g.takeHit;
    let peak=0;
    g.takeHit=()=>{};
    try {
      for(let i=0;i<6000;i++){
        g.hp=100000;g.lives=3;g.update(1);
        if(g.state!==1)throw Error('stopped '+i);
        if(scenes.at(-1)!==g.scene.id)scenes.push(g.scene.id);
        peak=Math.max(peak,g.particles.list.length);
      }
    }finally{g.takeHit=hit}
    return {scenes,peak,distance:g.distance,score:g.score,particles:g.particles.list.length};
  })()`,{timeout:150000});
    const {scenes,peak,...state}=chunk;
    for(const id of scenes)if(run.scenes.at(-1)!==id)run.scenes.push(id);
    Object.assign(run,state,{peak:Math.max(peak,run.peak)});
    heap.push(await heapAfterGC(cdp));
  }
  assert(run.scenes.length>1);
  const timers=await ev(`(()=>{
    const g=__game;
    const prev=__det.tid;
    g.die();
    const id=__det.timers.find(t=>t.id>prev && Math.abs(t.at-__det.now()-750)<0.001)?.id;
    const pending=()=>__det.timers.some(t=>t.id===id);
    const scheduled=pending();
    g.reset();
    return {scheduled,stale:pending(),active:g.particles.list.length};
  })()`);
  if (!before) assert.deepEqual(timers,{scheduled:true,stale:false,active:0});
  return {bursts,trails,run,timers,heap};
}
