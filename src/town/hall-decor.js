// Decorative passes for the reception hall. Coordinates are local to each cached prop.
import { GY, FNT } from './layout.js';
import { lg, heart, star } from './world.js';
import { sky, mix3, drawMoonPhase } from './castle-sky.js';
import { windowVista } from './roof-vista.js';
import { spray, rose } from './roof-garden.js';

const tau = Math.PI * 2;
const gold = '#E8B967', ivory = '#FFF3CE';
const silk = (c,y,h,...colors) => lg(c,0,y,0,y+h,colors.map((color,i)=>[i/(colors.length-1),color]));
function line(c,path,color,width=1) {
  c.lineCap='round'; c.strokeStyle=color; c.lineWidth=width; c.stroke(new Path2D(path));
}
function oval(c,x,y,w,h,color) {
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); c.fill();
}
function band(c,x,y,w,h,color) {
  c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,h/2); c.fill();
}
function pearl(c,x,y,r,tint=ivory) {
  const g=c.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r);
  g.addColorStop(0,'white'); g.addColorStop(.55,tint); g.addColorStop(1,'#B67CA5');
  oval(c,x,y,r,r,g);
}
function light(c,x,y,w,h,color) {
  c.save(); c.translate(x,y); c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
}
function mirror(c,draw) {
  for(const side of [-1,1]) { c.save(); c.scale(side,1); draw(side); c.restore(); }
}

export function hallView(c,left,right,top,bottom,seed) {
  const s=sky(), w=right-left, h=bottom-top;
  c.translate(left,top);
  c.fillStyle=silk(c,0,h,mix3(s,'#75BBFF','#8E58AC','#231958'),
    mix3(s,'#C4EAFF','#FF998C','#584894'),mix3(s,'#FFF9ED','#FFE397','#B699E7'));
  c.fillRect(0,0,w,h);
  const px=w*(seed === .5 ? .73 : .31), py=h*.26;
  c.save(); c.globalAlpha=1-s.night;
  light(c,px,py,53,53,'#FFF3AE'); oval(c,px,py,11,11,'#FFFCE0');
  c.globalAlpha=s.night;
  light(c,px,py,40,40,'#FFEDEF9C'); drawMoonPhase(c,px,py,11,s.moon,'#FFF6C9',true);
  for(let i=1;i<31;i++){
    const x=i*67%w,y=i*i*13%(h*.41);
    if(Math.hypot(px-x,py-y)>15) oval(c,x,y,.8,.8,ivory);
  }
  c.restore();
  c.save(); c.translate(0,h*.35);
  windowVista(c,s,w,h*.69,w*(seed === .5 ? .32 : .63)); c.restore();
  c.fillStyle='#FFFAFF23'; c.fillRect(0,0,w,h);
  c.transform(1,0,-.38,1,0,0);
  c.fillStyle='#FFFFFF30'; c.fillRect(w*.49,0,12,h); c.fillRect(w*.49+16,0,3,h);
}

export function wallFinish(c,kind) {
  c.save();
  for(const x of [0,400]) light(c,x,164,85,230,'#673C8C45');
  light(c,200,137,188,176,kind==='grand'?'#FFE2BB66':'#FFF8EB40');
  band(c,0,251,400,4,silk(c,251,4,ivory,gold));
  if(kind!=="grand") for(const x of [38,362]){
    c.save(); c.translate(x,52); c.scale(x===38?1:-1,1);
    line(c,'M0 60 Q4 8 77 0 Q25 6 36 22 C42 30 54 18 45 15',gold,1.7);
    line(c,'M3 56 Q9 17 51 6','#FFF4CF',1);
    pearl(c,45,15,2.8,'#FFBBD4');
    c.restore();
  }
  for(let i=0;i<28;i++) pearl(c,11+i*14,308,1.1);
  if(kind==='banner'){
    mirrorBanner(c);
  }
  c.restore();
}
function mirrorBanner(c) {
  c.save(); c.translate(200,0);
  mirror(c,()=>{
    line(c,'M3 150 L28 166 V53','#FFDCA3',1.2);
    for(let i=0;i<5;i++) pearl(c,28,65+i*21,1.7);
    line(c,'M34 47 V176',gold,1.5);
    pearl(c,34,177,3.5,'#FFC3DC');
  });
  c.restore();
}
export function floorFinish(c,left,right,objects,bare=false) {
  c.save(); c.beginPath(); c.rect(left,322,right-left,102); c.clip();
  if(!bare){   // bare = แสงแบบใหม่ (room-light.js) ลงแสง/เงาเองทั้งหมด เหลือแค่แถบดาวทอง
  c.fillStyle=silk(c,322,98,'#9565AB55','#FFFFFF10','#FFF3E858','#97579D40');
  c.fillRect(left,322,right-left,100);
  for(let x=Math.floor(left/400)*400;x<right+400;x+=400){
    light(c,x,365,65,64,'#FFF3BBB0');
    for(const offset of [0,25,108]){
      c.save(); c.translate(x+offset,322); c.transform(1,0,-.55,1,0,0);
      c.fillStyle=silk(c,0,88,'#FFFFFF49','#FFFFFF00'); c.fillRect(0,0,offset===25?6:22,88); c.restore();
    }
  }
  for(const [x,w] of objects) if(x+w>left && x-w<right){
    light(c,x,GY+4,w,14,'#72457676'); light(c,x,GY+1,w*.84,6,'#59395C77');
  }
  light(c,1800,350,188,28,'#86EAFB83');
  }
  c.fillStyle=silk(c,390,12,'#D297AD40','#FFF6D599','#E4AD8A80');
  c.fillRect(left,390,right-left,12);
  for(let x=Math.floor(left/50)*50;x<=right+5;x+=50){
    c.fillStyle=gold; star(c,x,396,4,-Math.PI/2); c.fill();
  }
  c.restore();
}

// The spillways use the same radii and levels as the animated water and landings.
export function crystalFountain(c,x) {
  const {W,rim,mid,top,midR,topR}=FNT;
  c.save(); c.translate(x,GY);
  light(c,0,-183,48,37,'#FFFBC730');
  mirror(c,()=>{
    line(c,'M3 -201 Q8 -203 10 -196','#FFFFFF',1.8);
    oval(c,8,-192,2.5,1.3,'#F4A5C9A6');
    line(c,'M3 -176 L4 -166','#CFBDE492');
    pearl(c,7,-212,1.2);
  });
  pearl(c,0,-208,2,'#FF8DBD');
  line(c,'M-9 -183 Q0 -178 9 -183',gold,1.4);
  pearl(c,0,-181,2.5,'#98EDFF');
  for(const [y,r,depth] of [[-top,topR,6],[-mid,midR,9],[-rim,W,11]]){
    c.save(); c.translate(0,y);
    const water=silk(c,-depth,depth*2,'#559CD9','#56D8EC','#C8FFFF');
    for(const side of [-1,1]){
      c.save(); c.scale(side,1);
      c.beginPath(); c.ellipse(0,0,r-6,depth*.71,0,0,tau); c.clip();
      const start=r===W?16:r===midR?10:9;
      c.fillStyle=water; c.fillRect(start,-depth,r,depth*2);
      for(let i=0;i<9;i++){
        const px=start+(i*23%(r-start)), py=Math.sin(i*7)*depth*.43;
        oval(c,px,py,2+i%5,.66,'#F0FFFFA6');
      }
      c.restore();
    }
    c.beginPath(); c.ellipse(0,0,r,depth,0,0,Math.PI);
    c.strokeStyle=silk(c,0,depth,ivory,gold,'#FFF2C0'); c.lineWidth=2; c.stroke();
    if(r!==W){
      for(let i=-5;i<=5;i++){
        const a=i*.24;
        pearl(c,Math.sin(a)*r,Math.cos(a)*depth+1,i%2?1.4:2.1);
      }
    }
    c.restore();
  }
  // Folded silk swags and cabochons around the marble basin.
  const span=(2*W-12)/5;
  for(let i=-2;i<=2;i++){
    c.save(); c.translate(i*span,-rim+10-6*i*i/4);
    c.scale(span/58,1);
    c.fillStyle=silk(c,0,20,'#FFF1F9','#F99FC7','#CE76AB');
    c.fill(new Path2D('M-29 0 Q0 6 29 0 Q0 38 -29 0'));
    line(c,'M-28 1 Q0 32 28 1',ivory,1.3);
    line(c,'M-25 2 Q0 18 25 2','#FFFFFF91',2);
    for(let j=-3;j<=3;j++) pearl(c,j*6,18-j*j*.85,1.35);
    pearl(c,-28,1,3.2,'#FFDB8F');
    c.restore();
  }
  mirror(c,()=>{
    line(c,'M0 -5 Q83 -4 144 -11',gold,2);
    line(c,'M0 -8 Q83 -7 144 -14',ivory);
    line(c,'M15 -19 C36 -4 47 -19 38 -22 Q31 -24 33 -18','#F2C26C',1.7);
    pearl(c,34,-18,2);
    spray(c,146,-17,.82,1);
    line(c,'M78 -51 C103 -60 75 -89 98 -87 C115 -86 107 -66 99 -75',gold,2.5);
    line(c,'M79 -52 Q96 -58 89 -78',ivory);
    pearl(c,99,-75,3.3,'#94F7FF');
    for(const [r,y,h] of [[midR,-mid,-rim],[topR,-top,-mid]]){
      c.save(); c.translate(0,y);
      const dy=h-y;
      c.fillStyle=lg(c,0,0,r+12,0,[[0,'#57C4EA21'],[.49,'#79DDF586'],[.8,'#78D6FCB0'],[1,'#FFFFFF93']]);
      c.beginPath(); c.moveTo(3,8); c.lineTo(r-1,1); c.quadraticCurveTo(r+9,dy*.58,r+10,dy);
      c.lineTo(3,dy); c.fill();
      for(let i=1;i<=5;i++){
        const px=r*i/6;
        c.strokeStyle=i%2?'#F1FFFF70':'#61BFEC77'; c.lineWidth=i%2?2:4;
        c.beginPath(); c.moveTo(px,6); c.quadraticCurveTo(px+i,dy*.53,px+i*2,dy-2); c.stroke();
      }
      light(c,r*.8,dy-2,r*.55,7,'#EEFFFFE8');
      c.restore();
    }
  });
  oval(c,0,-21,14,13,silk(c,-34,26,ivory,gold,'#C58C50'));
  oval(c,0,-21,11,10,'#FFF2CC');
  pearl(c,0,-21,9,'#7EDFEF');
  c.fillStyle='white'; heart(c,0,-21,4.5); c.fill();
  c.restore();
}

export function waterGleam(c,x,t) {
  c.save(); c.translate(x,GY);
  c.fillStyle='#F8FFFF';
  for(let i=0;i<16;i++){
    const upper=i%3===0, u=(t*.013+i*.618)%1;
    const y=upper?-FNT.top:-FNT.mid, bottom=upper?-FNT.mid:-FNT.rim;
    const px=(i%2?1:-1)*((upper?24:52)*(.36+(i*7%11)/14)+u*9);
    c.globalAlpha=.95*Math.sin(Math.PI*u);
    star(c,px,y+6+(bottom-y-9)*u*u,1.6+c.globalAlpha*1.6,-Math.PI/2); c.fill();
  }
  c.restore();
}

export function upholstery(c,x,seats){
  c.save(); c.translate(x,GY);
  band(c,-136,-15,272,5,silk(c,-15,5,ivory,gold,'#C88B67'));
  for(const sx of seats){
    c.save(); c.translate(sx,0);
    band(c,-34,-30,68,17,silk(c,-30,17,'#FFF1FC','#FFB9D3','#F48EB6','#D578A6'));
    c.beginPath(); c.roundRect(-32,-28,64,13,6); c.strokeStyle=ivory; c.lineWidth=1; c.stroke();
    mirror(c,()=>{
      line(c,'M1 -21 Q9 -23 14 -26 M1 -21 L12 -17','#BC427939',1.1);
      line(c,'M5 -61 Q20 -59 31 -47','#FFF6CECC');
      band(c,7,-27,18,2,'#FFFFFF7F');
    });
    pearl(c,0,-21,2.4,'#FFDB90');
    for(let j=-2;j<=2;j++) pearl(c,j*12,-12,1.2);
    c.restore();
  }
  mirror(c,()=>{rose(c,143,-35,7,0);});
  c.restore();
}

function entryRug(c){
  c.save();
  oval(c,0,13,106,20,'#78477636');
  // The weave widens towards the viewer.
  for(let i=-15;i<=15;i++){
    c.save(); c.translate(i*6,27); c.rotate(-i*.012);
    line(c,'M0 0 V6',gold,2);
    line(c,'M0 4 L-1.5 9 M0 4 L1.5 9 M0 4 V9',ivory,1.2);
    c.restore();
  }
  const edge=new Path2D('M-75 -9 H75 Q81 -9 84 -5 L100 22 Q104 30 94 30 H-94 Q-104 30 -100 22 L-84 -5 Q-81 -9 -75 -9Z');
  c.fillStyle='#BD6B99'; c.fill(edge);
  c.translate(0,-2);
  c.fillStyle=silk(c,-9,39,'#C56999','#F8A2C4','#F492B6','#DF799E'); c.fill(edge);
  c.strokeStyle='#F6CA87'; c.lineWidth=1.5; c.stroke(edge);
  line(c,'M-76 -4 H76 L93 25 H-93Z',ivory,1.1);
  c.save(); c.setLineDash([2,2]);
  line(c,'M-73 -1 H73 L86 22 H-86Z','#FFE6ED',.95); c.restore();
  oval(c,0,10,28,12,'#FFDB9A');
  oval(c,0,10,25,10,silk(c,0,20,'#AB72BD','#D99AD9'));
  c.save(); c.translate(0,11); c.scale(1.45,.8);
  oval(c,0,2,5,3.6,ivory);
  for(const dx of [-6,-2,2,6]) oval(c,dx,Math.abs(dx)-9,1.7,2.2,ivory);
  c.restore();
  mirror(c,()=>{
    line(c,'M27 10 C39 -3 55 4 47 10 Q43 13 41 8 M27 11 C39 23 56 17 48 12',ivory);
    c.fillStyle=ivory; heart(c,62,11,5); c.fill();
    for(const dx of [35,75]){c.fillStyle='#FFE7AD'; star(c,dx,11,3); c.fill();}
  });
  c.restore();
}

export function entry(c,x){
  c.save(); c.translate(x,GY);
  const frame=silk(c,-151,131,ivory,gold,'#FFE7A6','#D89B64');
  light(c,0,-175,72,32,'#FFF4BB66');
  for(let i=-3;i<=3;i++){
    c.save(); c.translate(0,-155); c.rotate(i*Math.PI/7);
    line(c,'M-12 -65 Q0 -84 12 -65 Q0 -47 -12 -65Z','#FFF6D9',1.1);
    pearl(c,0,-65,3.2,i%2?'#FFD6E8':'#FFF7CA');
    c.restore();
  }
  mirror(c,()=>{
    line(c,'M6 -21 H78 V-148 H6 Z',frame,1.6);
    for(let i=0;i<6;i++) pearl(c,78,-31-21*i,1.7);
    line(c,'M19 -44 Q42 -28 65 -44 M31 -43 Q42 -37 53 -43',ivory);
    pearl(c,42,-39,3,'#FFBAD5');
    for(let i=0;i<7;i++){
      const a=.21*i;
      pearl(c,96*Math.cos(a),-156-96*Math.sin(a),2.3);
    }
    const marble=lg(c,81,0,97,0,[[0,'#DCBDE4'],[.4,'#FFF9E9'],[1,'#E5CDEE']]);
    band(c,82,-153,14,136,marble);
    for(const y of [-154,-29]){
      band(c,78,y,22,8,silk(c,y,8,ivory,gold,'#CA8E50'));
      band(c,80,y+7,18,4,ivory);
    }
    line(c,'M89 -141 V-40','#F5C27C',1);
    for(let i=0;i<4;i++) pearl(c,89,-56-i*23,2.2,'#FFBCD6');
    spray(c,78,-209,1,1);
    rose(c,89,-151,7,3);
    for(const y of [-127,-81]){
      c.save(); c.translate(42,y);
      mirror(c,()=>{
        line(c,'M0 0 Q9 2 16 -3',ivory,.9);
        c.fillStyle=ivory;
        c.fill(new Path2D('M5 0 Q6 -5 11 -4 Q9 0 5 0 M10 0 Q14 4 17 1 Q15 -1 10 0'));
      });
      pearl(c,0,0,2.4,'#FFD4A4'); c.restore();
    }
    for(const dx of [24,60]){
      c.fillStyle=ivory; star(c,dx,-104,3.2); c.fill();
    }
    c.beginPath(); c.arc(42,-104,14,0,tau); c.strokeStyle=frame; c.lineWidth=1.6; c.stroke();
    pearl(c,13,-63,3.6,'#FFB3CC');
  });
  entryRug(c);
  c.restore();
}
export function welcomeRibbon(c,x,y){
  c.save(); c.translate(x,y);
  mirror(c,()=>{
    line(c,'M16 -13 Q46 -24 84 -4','#FFEBC1',1.4);
    for(let j=0;j<8;j++) pearl(c,25+j*7,-16+j*j*.18,1.45);
    line(c,'M95 11 L110 11 M95 30 L110 30','#FFDCE5');
    spray(c,94,5,.72,1);
    line(c,'M87 29 V40',gold);
    pearl(c,87,36,1.9);
    c.fillStyle=ivory; star(c,87,44,4); c.fill();
  });
  c.restore();
}

function terminal(c){
  c.save(); c.translate(-54,0);
  band(c,-6,-19,12,16,gold);
  mirror(c,()=>{
    c.fillStyle=silk(c,-67,20,'#FFFDF2','#F6CCE7');
    c.fill(new Path2D('M12 -53 Q25 -71 27 -65 L32 -46Z'));
    c.fillStyle='#FFA9C7'; c.fill(new Path2D('M20 -54 L25 -62 L28 -52Z'));
  });
  c.fillStyle=silk(c,-57,45,'#FFFDF6','#FFECF4','#E3C2EC');
  c.beginPath(); c.roundRect(-33,-57,66,45,10); c.fill();
  c.fillStyle=silk(c,-52,32,'#BC9DEA','#E8C9FF','#FFD3E7');
  c.beginPath(); c.roundRect(-28,-52,56,33,6); c.fill();
  c.fillStyle='#FFFFFF36'; c.fill(new Path2D('M-23 -51 H-8 L-26 -26 V-46Z'));
  c.fillStyle='white'; c.beginPath(); c.roundRect(-12,-43,24,15,3); c.fill();
  line(c,'M-11 -41 L0 -34 L11 -41','#EDAAC9');
  c.fillStyle='#F3679A'; heart(c,0,-35,3.8); c.fill();
  for(const dx of [-19,19]){ c.fillStyle=ivory; star(c,dx,-35,2.6); c.fill(); }
  pearl(c,0,-15.5,2.2,'#FFB8CC');
  band(c,-25,-9,50,8,silk(c,-9,8,'white','#D6B9E5'));
  for(let j=-4;j<=4;j++) band(c,j*5-2,-7.5,4,2.2,'#E8ABD1');
  c.restore();
}

function guestBook(c){
  c.save(); c.translate(12,0);
  band(c,-28,-7,56,6,'#DA7CA8');
  mirror(c,()=>{
    c.fillStyle=silk(c,-20,18,'#FFF0DA','white','#FFE3BA');
    c.fill(new Path2D('M0 -15 Q10 -22 24 -19 L27 -5 Q12 -7 0 -3Z'));
    for(let i=0;i<3;i++){
      c.save(); c.translate(0,i*3.3);
      line(c,'M4 -14 Q12 -17 20 -16','#CEAFDD',.9); c.restore();
    }
  });
  line(c,'M0 -15 V-3','#EA99BC',1.6);
  c.fillStyle=silk(c,-48,35,'#FFE4EF','#FF91B8','#DA77AC');
  c.fill(new Path2D('M20 -14 Q17 -34 37 -48 Q39 -37 34 -32 L38 -34 Q35 -25 29 -23 L33 -24 Q29 -17 20 -14Z'));
  line(c,'M16 -8 Q26 -26 34 -42',ivory,1.2);
  line(c,'M16 -8 L20 -15',gold,2);
  c.restore();
}

function deskLamp(c){
  c.save(); c.translate(92,0);
  light(c,0,-43,37,42,'#FFF3B982');
  band(c,-2,-40,4,37,gold);
  pearl(c,0,-16,4,'#FFDAE4');
  band(c,-12,-7,24,6,silk(c,-7,6,ivory,gold));
  pearl(c,0,-65,3.3);
  c.fillStyle=silk(c,-63,26,'#F897BE','#FFCCD9','#FFF2CF');
  c.fill(new Path2D('M-11 -63 H11 Q17 -52 19 -38 H-19 Q-17 -52 -11 -63'));
  mirror(c,()=>line(c,'M6 -62 Q9 -51 10 -39','#FFF8EB99',1.7));
  band(c,-12,-64,24,2,gold); band(c,-20,-40,40,3,gold);
  for(let i=-3;i<=3;i++) pearl(c,i*5.6,-35.5,1.8);
  c.restore();
}

export function concierge(c,x){
  c.save(); c.translate(x,GY-64);
  terminal(c); guestBook(c); deskLamp(c);
  pearl(c,57,-18,2.6);
  oval(c,57,-7,10,10,lg(c,47,0,67,0,[[0,gold],[.32,'#FFF4BA'],[1,'#C68941']]));
  band(c,45,-8,24,5,silk(c,-8,5,ivory,'#C98447'));
  c.fillStyle=silk(c,9,53,'#9165BD','#BC92E7','#A773D7','#8659BC');
  c.beginPath(); c.roundRect(-115,8,230,54,10); c.fill();
  band(c,-121,-3,242,12,silk(c,-3,12,'white','#FFEEF3','#DFB0CA'));
  band(c,-119,7,238,5,silk(c,7,5,ivory,gold,'#C3834A'));
  band(c,-114,50,228,8,silk(c,50,8,'#FFC4DA','#E285B4'));
  band(c,-114,56,228,2,ivory);
  mirror(c,()=>{
    c.save(); c.translate(68,32);
    c.fillStyle=silk(c,-14,28,'#9565C4','#CBA8ED');
    c.beginPath(); c.roundRect(-30,-14,60,28,10); c.fill();
    c.lineWidth=1; c.strokeStyle='#FFE3C8'; c.stroke();
    line(c,'M-25 3 C-24 -9 -10 -8 -13 -1 Q-15 3 -18 -1 M25 3 C24 -9 10 -8 13 -1 Q15 3 18 -1',ivory,1.4);
    rose(c,0,0,9,0);
    c.restore();
    for(let j=0;j<9;j++) pearl(c,32+j*9,53,1.25);
    band(c,104,15,5,32,silk(c,15,32,gold,ivory,gold));
    line(c,'M18 19 Q34 20 34 33 Q33 43 22 44',gold,2);
    pearl(c,33,32,3);
  });
  oval(c,0,34,23,23,silk(c,11,46,ivory,gold,'#FFEAB6','#CF924E'));
  oval(c,0,34,20,20,silk(c,14,40,'#FFD8E9','#FFF9F2'));
  c.restore();
}
export function framed(c,x,y,w,h){
  c.save(); c.translate(x,y);
  mirror(c,()=>{
    const px=w/2-5;
    for(let i=0;i<10;i++) pearl(c,px,20+i*(h-40)/9,1.6);
    spray(c,px,2,.88,1); spray(c,px,h-2,.69,1);
    line(c,'M8 0 Q20 13 48 8','#E7B969',1.3);
  });
  c.restore();
}
export function mailbox(c,x,y){
  c.save(); c.translate(x,y);
  const rim=silk(c,0,66,ivory,gold,'#FFF0BE','#D49A58');
  mirror(c,()=>{
    c.fillStyle=silk(c,-7,21,'#F596BD','#D86EAA');
    c.fill(new Path2D('M12 6 Q24 -10 26 -6 Q29 -2 30 16Z'));
    c.fillStyle='#FFE3EE'; c.fill(new Path2D('M19 5 L25 -2 L27 11Z'));
  });
  c.fillStyle=rim;
  c.beginPath(); c.roundRect(-35,0,70,66,[27,27,12,12]); c.fill();
  c.fillStyle=silk(c,2,61,'#FFE2EE','#FFB4D1','#F798C0','#DF78A9');
  c.beginPath(); c.roundRect(-33,2,66,61,[25,25,10,10]); c.fill();
  light(c,-12,12,20,12,'#FFFFFF90');
  line(c,'M-28 26 Q-26 6 -7 6 H7 Q26 6 28 26','#FFF4DE',1.1);
  line(c,'M-28 48 Q-28 59 -19 59 H19 Q28 59 28 48','#FFF4DE99');
  mirror(c,()=>{
    line(c,'M7 22 Q11 15 15 22','#764D86',1.9);
    oval(c,18,26,4.2,2.7,'#FFE2ED');
    line(c,'M21 23 L25 22 M22 26 L26 27','#FFF5EC',1.1);
    line(c,'M8 55 Q19 57 22 50 Q23 47 19 49',ivory,.85);
    pearl(c,19,49,1.3);
  });
  c.fillStyle='#E8568B'; heart(c,0,23,2.4); c.fill();
  band(c,-23,35,46,11,rim);
  band(c,-21,37,42,7,silk(c,37,7,'#69448F','#A87ED7'));
  c.save(); c.beginPath(); c.rect(-21,20,42,22); c.clip();
  c.translate(2,39); c.rotate(-.12);
  band(c,-14,-11,29,17,'#853D8266');
  c.fillStyle=silk(c,-12,17,'white','#FFE5EE'); c.beginPath(); c.roundRect(-14,-12,28,17,1.6); c.fill();
  line(c,'M-13 4 L-4 -4 M13 4 L4 -4','#F3C7DC');
  c.fillStyle='white'; c.fill(new Path2D('M-14 -11 L0 -2 L14 -11Z'));
  line(c,'M-13 -11 L0 -2 L13 -11','#EBB7D0');
  c.fillStyle='#FC689A'; heart(c,0,-3,3.3); c.fill();
  c.restore();
  band(c,-19,43,38,1.2,ivory);
  band(c,33,16,3,30,rim);
  pearl(c,34.5,16,2.5);
  c.fillStyle=silk(c,18,12,'#FF92B4','#E74E87');
  c.fill(new Path2D('M36 18 Q43 18 51 24 Q43 24 36 30Z'));
  c.fillStyle=ivory; heart(c,40,23,1.8); c.fill();
  c.restore();
}

export function post(c,x){
  c.save(); c.translate(x,GY);
  band(c,-6,-53,12,44,lg(c,-6,0,6,0,[[0,gold],[.4,ivory],[1,'#BD884F']]));
  band(c,-12,-14,24,6,silk(c,-14,6,ivory,gold));
  mirror(c,()=>{
    line(c,'M4 -24 C28 -26 28 -47 17 -43 C11 -40 16 -34 19 -37',gold,2);
    pearl(c,18,-37,2.5,'#FFD1EE');
    for(let i=0;i<4;i++) pearl(c,30,-88+i*8,1.3);
  });
  rose(c,-24,-112,7,0); rose(c,-32,-107,5,2);
  c.restore();
}
export function landing(c,x,base,w,rise){
  c.save(); c.translate(x,base);
  line(c,'M5 0 L'+w+' '+(8-rise),ivory,2);
  for(let i=1;i<10;i++) pearl(c,w*i/10,6-rise*i/10,1.5);
  c.translate(w+81,-rise);
  mirror(c,()=>{
    spray(c,63,-100,.8,1);
    line(c,'M8 76 C28 75 43 42 20 43 Q7 45 17 54',gold,1.6);
    pearl(c,17,54,2.5);
    for(let i=0;i<6;i++) pearl(c,63,-15-i*12,1.8);
  });
  c.restore();
}

// The hall chandelier pivots at the ceiling. Only flames and glints move independently.
function pendant(c,x,y,length,width,pink=false){
  c.save(); c.translate(x,y); c.scale(width,length);
  const cut=new Path2D('M0 0 L1 .58 L.68 .81 L0 1 L-.68 .81 L-1 .58Z');
  c.fillStyle=silk(c,0,1,'#FFF8DC',pink?'#FFBBDD':'#D7F6FF',pink?'#E464A6':'#A687E4');
  c.fill(cut);
  c.fillStyle='#FFFFFFCE'; c.fill(new Path2D('M0 0 L-.24 .6 L-1 .58Z M-.68 .81 L-.24 .6 L0 1Z'));
  c.fillStyle='#9354BE55'; c.fill(new Path2D('M0 0 L1 .58 L.28 .62Z M1 .58 L0 1 L.28 .62Z'));
  c.fillStyle='#FFF8FFB0'; c.fill(new Path2D('M-1 .58 L.28 .62 L0 .76Z'));
  c.restore();
}

function festoon(c,x,y,endX,endY,sag,n){
  c.beginPath(); c.moveTo(x,y);
  c.quadraticCurveTo((x+endX)/2,(y+endY)/2+2*sag,endX,endY);
  c.strokeStyle='#FFEBB7'; c.lineWidth=.9; c.stroke();
  for(let j=0;j<=n;j++){
    const u=j/n;
    pearl(c,x+(endX-x)*u,y+(endY-y)*u+4*u*(1-u)*sag,j%3?1.35:2,j%3?ivory:'#FFBFDC');
  }
}

export function receptionChandelier(c,candles){
  const metal=silk(c,22,78,'#FFECB3','#CD8945','#FFE295','#DA984A','#FFECAB');
  const shaft=lg(c,-10,0,10,0,[[0,'#C97E46'],[.36,'#FFF6BD'],[.6,'#FAD482'],[1,'#B87145']]);
  light(c,0,67,77,62,'#FFCEA54D');
  oval(c,0,3,22,7,silk(c,-3,14,ivory,gold,'#BE794D'));
  band(c,-17,6,34,4,ivory);
  for(let j=0;j<4;j++) pearl(c,0,11+j*4,2.7);
  mirror(c,()=>{
    line(c,'M3 14 C14 25 38 22 43 44 C46 60 30 61 32 49 Q34 43 38 48',metal,3);
    line(c,'M3 13 C14 24 38 21 43 43',ivory,1);
    festoon(c,8,8,42,40,6,10);
    pendant(c,33,31,13,3);
    line(c,'M7 91 C33 111 77 79 64 65 C58 58 52 70 60 72',metal,3.5);
    line(c,'M9 91 C31 107 75 79 64 65',ivory,1);
    pearl(c,60,72,2.4,'#FFBFDC');
    pendant(c,63,83,17,3.5);
    for(const [x,y,base] of [[20,40,56],[24,70,89],[48,64,94]]){
      const path='M3 '+base+' Q'+x+' '+(base+6)+' '+x+' '+y;
      line(c,path,'#C78842',4);
      line(c,path,'#FFE399',2.6);
      line(c,path,'#FFF7D7',.85);
    }
  });
  c.fillStyle=shaft;
  c.fill(new Path2D('M-6 29 Q-2 49 -9 60 C-28 78 -7 83 -4 100 H4 C7 83 28 78 9 60 Q2 49 6 29Z'));
  band(c,-10,52,20,5,metal);
  c.fillStyle=silk(c,20,18,ivory,gold,'#CA8044');
  c.fill(new Path2D('M-13 24 L-6 29 L0 19 L6 29 L13 24 L10 37 H-10Z'));
  band(c,-11,35,22,3,ivory);
  pearl(c,0,31,3.5,'#FF96BE');
  pendant(c,0,39,13,4,true);
  oval(c,0,73,15,15,silk(c,58,30,ivory,gold,'#C38745'));
  pearl(c,0,73,12,'#FC8FBE');
  light(c,0,73,23,23,'#FF76B575');
  c.fillStyle='#FFF2D6'; heart(c,0,74,5); c.fill();
  for(const [x,y] of candles){
    light(c,x,y-5,21,28,'#FFCB589C');
    light(c,x,y-5,10,13,'#FFF6BCE0');
    oval(c,x,y+8,6,4,silk(c,y+4,9,ivory,gold,'#B97137'));
    oval(c,x,y+6,8,2.4,ivory);
    band(c,x-3,y-4,6,11,lg(c,x-3,0,x+3,0,[[0,'#FFCCA4'],[.46,'white'],[1,'#FFE3C1']]));
    pearl(c,x,y+10,2.2,'#FFB1D0');
  }
  mirror(c,()=>{
    festoon(c,20,44,6,54,5,5);
    festoon(c,24,74,48,68,7,7);
    festoon(c,24,74,0,88,5,7);
    pendant(c,36,79,11,3,true);
    line(c,'M0 97 Q39 97 58 83',metal,6);
    line(c,'M0 95 Q39 95 58 81',ivory,1.3);
    festoon(c,0,99,46,92,10,12);
    for(let j=1;j<=4;j++){
      const x=j*11.5, y=97-j*j*.55;
      pearl(c,x,y,2.7,j%2?'#FFB2D6':ivory);
      const drop=13-j*2;
      line(c,'M'+x+' '+y+' v'+drop,gold,1);
      pendant(c,x,y+drop,21-j*2,4.2,j===2);
    }
  });
  band(c,-10,97,20,6,silk(c,97,6,ivory,gold));
  pearl(c,0,105,4,'#FFB5D1');
  pendant(c,0,109,24,7,true);
  pearl(c,0,135,2.1);
  c.fillStyle=gold; star(c,0,142,6); c.fill();
  c.fillStyle=ivory; star(c,0,141,4); c.fill();
}

export function chandelierLight(c){
  // Diffuse candlelight on the plaster, with a faint blush near the glass.
  light(c,0,82,144,119,'#FFBD87BF');
  light(c,0,60,106,88,'#FFF3BFCE');
  light(c,0,115,114,116,'#FFDCAD85');
  mirror(c,()=>{
    light(c,45,55,52,51,'#FFDB8EB0');
    light(c,36,107,63,53,'#EDAFF847');
  });
  light(c,0,119,52,54,'#FFB7CD64');
  light(c,0,141,32,32,'#FFF0BD85');
}

// Shared by every time of day; moving water and foam stay sharp above the light.
export function fountainGlow(c){
  const {top,topR,mid,midR,rim,W}=FNT;
  light(c,0,12,W,29,'#36DCFF97');
  light(c,0,9,83,15,'#88FFFFA8');
  light(c,0,-21,20,19,'#45EFFFBB');
  for(const [y,r] of [[top,topR],[mid,midR],[rim,W]]){
    light(c,0,-y,r+24,29,'#00A5FFEA');
    light(c,0,-y,r+6,10,'#29FFFAD9');
    light(c,0,-y+2,r,4,'#C6FFFFEF');
    for(const side of [-1,1]){
      light(c,side*r*.72,-y,r*.42,11,'#52FFFAD4');
      light(c,side*r*.74,-y,r*.27,3.5,'#A1FFFFC7');
    }
  }
  for(const [high,low,r] of [[top,mid,topR],[mid,rim,midR]]){
    const y=-(high+low)/2, h=(high-low)*.8;
    light(c,0,y,r*1.68,h*1.3,'#008BFFE6');
    for(const side of [-1,1]){
      light(c,side*r*.76,y,r*.72,h,'#07D9FFE6');
      light(c,side*r*.88,y,r*.22,h,'#57FDFD9C');
      light(c,side*r*.92,-low,29,11,'#AEFFFFEA');
      light(c,side*r*.8,-low+1,23,4,'#FFFFFFF5');
    }
  }
}
