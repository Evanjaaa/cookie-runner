// node --expose-gc tools/perf/particle-bench.mjs 4686799
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Particles} from '../../src/particles.js';
import {ROOT} from './lib/server.mjs';

assert(global.gc,'ต้องใช้ --expose-gc');
const git=(...args)=>execFileSync('git',args,{cwd:ROOT,encoding:'utf8'}).trim();
const base=git('rev-parse','--verify','--end-of-options',(process.argv[2]||'HEAD')+'^{commit}');
const src=git('show',base+':src/particles.js').replaceAll("from './","from '"+new URL('../../src/',import.meta.url).href);
const {Particles:Original}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const root=new URL('./out/',import.meta.url);
fs.mkdirSync(root,{recursive:true});
const out=fs.mkdtempSync(new URL('particles-',root));
const kinds=['letter','dust','nip','kibble','shadow','mirror'];
const cfg={shape:['star','flake','flower','card','leaf'],spin:0.5,colors:['#abc','#ef8']};
function seed(){
  let s=12345;
  Math.random=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296);
}
function emit(p,i,dense){
  if(i%6===0)p.dust(i,90,3);
  if(i%9===0)p.burst(i,100,18,kinds[(i/9)%6],6);
  if(dense)p.burst(i,80,40,'mint');
  p.trail(i,110,i%2?cfg:{});
  if(i%60===0)p.add({x:i,y:80,kind:'shadow',life:24,gravity:-0.1});
}
function tick(p,i,dense){
  emit(p,i,dense);
  p.update(1);
}
function check(C){
  seed();
  const p=new C(),seen=new WeakSet();
  let created=0,emitted=0,peak=0;
  for(let i=0;i<36000;i++){
    const n=p.list.length;
    emit(p,i,false);
    for(let j=n;j<p.list.length;j++){
      emitted++;
      if(!seen.has(p.list[j])){seen.add(p.list[j]);created++}
    }
    p.update(1);
    peak=Math.max(peak,p.list.length);
  }
  return {created,emitted,peak};
}
function timed(C,dense){
  seed();
  const p=new C();
  const start=performance.now();
  for(let i=0;i<(dense?3600:36000);i++)tick(p,i,dense);
  return performance.now()-start;
}
function heap(C){
  seed();
  const p=new C(),samples=[];
  for(let i=0;i<72000;i++){
    tick(p,i,false);
    if((i+1)%12000===0){
      global.gc();
      samples.push({steps:i+1,heap:process.memoryUsage().heapUsed,live:p.list.length});
    }
  }
  p.clear();global.gc();
  return {samples,afterClear:process.memoryUsage().heapUsed};
}
function parity(C){
  seed();
  const p=new C(),states=[];
  for(let i=0;i<450;i++){
    tick(p,i,i%70<3);
    p.update([0,0.25,0.75,2][i%4]);
    if(i%5===0)states.push(p.list.map(q=>({...q})));
    if(i===215)p.clear();
  }
  return states;
}
assert.deepEqual(parity(Particles),parity(Original));
const result={base,original:check(Original),current:check(Particles)};
assert.equal(result.original.emitted,result.current.emitted);
assert.equal(result.original.peak,result.current.peak);
for(const dense of [false,true]){
  const times=[[],[]];
  for(let j=-1;j<8;j++)for(const k of j%2?[1,0]:[0,1]){
    const ms=timed(k?Particles:Original,dense);
    if(j>=0)times[k].push(+ms.toFixed(2));
  }
  result[dense?'dense':'normal']=times;
}
result.memory=[heap(Original),heap(Particles)];
fs.writeFileSync(out+'/bench.json',JSON.stringify(result,null,2));
console.log(out,JSON.stringify(result));
