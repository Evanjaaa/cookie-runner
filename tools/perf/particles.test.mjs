import test from 'node:test';
import assert from 'node:assert/strict';
import { Particles } from '../../src/particles.js';

test('คืนเม็ดหมดอายุโดยคงลำดับและไม่เก็บข้อมูลของพรสวรรค์',()=>{
  const p=new Particles();
  p.dust(100,50,1);
  p.add({x:0,y:0,life:1,kind:'mirror',extra:{}});
  p.burst(200,50,1,'mint');
  const [a,,b]=p.list;
  p.update(1);
  assert.deepEqual(p.list,[a,b]);
  assert.equal(p.freeDots.length,0);
  p.update(25);
  assert.equal(p.list.length,0);
  p.burst(1,2,2,'letter');
  assert(p.list.includes(a)&&p.list.includes(b));
  for(const q of p.list) {
    assert.equal(q.life,26);
    assert.equal(q.kind,'letter');
    assert.equal(q.x,1);
    assert(!('extra' in q));
  }
});

test('ใช้เม็ดหางซ้ำโดยตั้งคุณสมบัติใหม่ทั้งหมด',()=>{
  const p=new Particles();
  p.trail(0,0,{colors:['#abc'],shape:'heart',spin:1,life:1,gravity:-1,glow:false});
  const q=p.list[0];
  p.update(1.5);
  p.trail(0,0,{});
  assert.equal(p.list[0],q);
  assert.deepEqual([q.kind,q.shape,q.glow,q.gravity,q.color,q.life,q.max,q.spinV===0],
    ['trail','dot',true,0.05,'#FFFFFF',42,42,true]);
});

test('ไม่ตัดจำนวนที่แสดง และคืนหน่วยความจำตอนเริ่มรอบใหม่',()=>{
  const p=new Particles();
  p.dust(0,0,2000);
  for(let i=0;i<500;i++)p.trail(0,0,{});
  assert.equal(p.list.length,2500);
  p.update(42);
  assert.deepEqual([p.list.length,p.freeDots.length,p.freeTrails.length],[0,128,64]);
  p.clear();
  assert.deepEqual([p.list.length,p.freeDots.length,p.freeTrails.length],[0,0,0]);
});

test('คัดเฉพาะวงกลมที่พ้นขอบจริงและยังวาดแสงนอกขอบ',()=>{
  let count=0;
  const c={globalCompositeOperation:'source-over',canvas:{width:100,height:100},
    getTransform:()=>({a:2,b:0,c:0,d:2,e:10,f:0}),beginPath(){},arc(){},fill(){count++}};
  const p=new Particles();
  for(const x of [-100,91,100,145,148,200,300])p.add({x,y:25,r:4});
  p.add({x:-500,y:25,glow:true});
  p.draw(c,100);
  assert.equal(count,5);
  c.filter='blur(5px)';
  count=0;p.draw(c,100);assert.equal(count,8);
});

test('แคชเฉพาะแสงเมื่อหนาแน่นต่อเนื่อง คงรูปคมทุกเม็ดและคืนแคชเมื่อเริ่มใหม่',()=>{
  const previous=globalThis.document;
  let images=0, fills=0, native=0;
  const c={globalCompositeOperation:'source-over',imageSmoothingEnabled:true,
    canvas:{width:300,height:200},getTransform:()=>({a:2,b:0,c:0,d:2,e:0,f:0}),
    beginPath(){},moveTo(){},lineTo(){},closePath(){},
    fill(){fills++;if(this.shadowBlur)native++},drawImage(){images++}};
  globalThis.document={createElement:()=>({getContext:()=>({...c,fill(){}})})};
  try {
    const p=new Particles();
    for(let i=0;i<40;i++)p.trail(50,50,{shape:'diamond',colors:['#abc']});
    for(let i=0;i<3;i++)p.draw(c,0);
    assert.deepEqual([images,fills,native],[0,120,120]);
    p.draw(c,0);
    assert.deepEqual([p.halos.size,images,fills,native],[1,40,160,120]);
    for(let i=0;i<20;i++){
      p.list.forEach((q,j)=>q.color='#'+(0x100000+i*40+j).toString(16));
      p.draw(c,0);
    }
    assert.equal(p.halos.size,24);
    assert.equal(images+native,fills);
    c.filter='blur(2px)';
    const before=native;
    p.draw(c,0);
    assert.equal(native,before+40);
    p.clear();
    assert.equal(p.halos,null);
    assert.equal(p.denseFrames,0);
  } finally {
    if(previous===undefined)delete globalThis.document;
    else globalThis.document=previous;
  }
});
