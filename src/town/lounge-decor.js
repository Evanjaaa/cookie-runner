import { lg, heart, star } from './world.js';
import { GY } from './layout.js';
import { drawTeacup } from './lounge-tea.js';
import { archPath, hash, catFace, catPortrait, goldV, pawIcon, crownIcon, WAIN, WALL_B, BAY } from './castle-hall.js';
import { rose } from './roof-garden.js';

const tau = Math.PI * 2;
const cream = '#FFF1D4';
const silk = (c,y,h,...colors) => lg(c,0,y,0,y+h,colors.map((v,i)=>[i/(colors.length-1),v]));
const brass = (c,x,w) => lg(c,x,0,x+w,0,[[0,'#D8A972'],[.35,'#FFF3BB'],[.65,'#EBC578'],[1,'#CE9863']]);
function stroke(c,d,color,width=1) {
  c.strokeStyle=color; c.lineWidth=width;
  c.stroke(typeof d==='string' ? new Path2D(d) : d);
}
function oval(c,x,y,w,h,color) {
  c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); c.fillStyle=color; c.fill();
}
function pearl(c,x,y,r,tint=cream) {
  oval(c,x,y,r,r,tint); oval(c,x-r*.26,y-r*.34,r*.38,r*.38,'#FFFFFFCE');
}
function inset(c,x,y,w,h,r,color,edge,width) {
  const path=new Path2D(); path.roundRect(x,y,w,h,r);
  if(color){ c.fillStyle=color; c.fill(path); }
  if(edge) stroke(c,path,edge,width);
}
function hollow(c,x,y,r) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#53175860'); g.addColorStop(1,'#62156100');
  oval(c,x,y,r,r,g);
}

export function readingChair(c,x,y) {
  c.save(); c.translate(x,y); c.lineCap='round';
  const arch=new Path2D('M-50 -73 C-53 -111 53 -111 50 -73');
  const back=new Path2D(arch);
  back.lineTo(45,-21); back.lineTo(-45,-21); back.closePath();
  c.fillStyle=silk(c,-102,78,'#D1B5F5','#BA95E8','#9A74DA','#7854AA'); c.fill(back);
  c.save(); c.clip(back);
  const seams=new Path2D();
  for(let u=-96;u<=96;u+=24) for(const d of [-1,1]){
    seams.moveTo(u-36*d,-106); seams.lineTo(u+48*d,-22);
  }
  stroke(c,seams,'#67419530',1.5);
  c.save(); c.translate(0,1); stroke(c,seams,'#F7DDFF69',.7); c.restore();
  for(let row=-2;row<=3;row++) for(let u=-48+(row&1)*12;u<=48;u+=24){
    const v=-70+row*12;
    hollow(c,u,v,6);
    pearl(c,u,v,1.55,'#EBD4F7');
  }
  c.translate(0,3); stroke(c,arch,'#FFE9FB8F'); c.restore();
  stroke(c,arch,goldV(c,-103,-79),2.3);
  crownIcon(c,0,-102,.58); pearl(c,0,-105,1.8,'#E580AC');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    stroke(c,'M6 -103 Q12 -107 22 -101 T31 -99','#E8BE76',1.25);
    stroke(c,'M39 -33 Q50 -58 45 -76 Q44 -85 37 -91','#FFF0FF7F',1.4);
    c.restore();
  }
  inset(c,-46,-30,92,18,8,silk(c,-30,18,'#FFE3EF','#FBB8D5','#EE8FBD','#BA649F'));
  inset(c,-43,-28,86,14,6,null,'#FFE9EB',1.1);
  oval(c,0,-30,19,2.2,'#7C386E39');
  for(const d of [-1,1]){
    const u=d*49;
    inset(c,u-9,-46,18,34,9,silk(c,-46,34,'#C9AEEF','#A378D9','#835BB7'));
    inset(c,u-7,-42,14,28,7,null,'#FDEBFF63',.85);
    oval(c,u,-44,10.7,9,silk(c,-53,18,'#E0C4FC','#A27CD5'));
    c.strokeStyle='#F3CD90'; c.lineWidth=1; c.stroke();
    rose(c,u,-44,6.4,0);
  }
  c.restore();
}

export function lampStand(c,x,y) {
  c.save(); c.translate(x,y);
  inset(c,-2,-126,4,117,2,brass(c,-2,4));
  for(const v of [-113,-74,-66,-21]) inset(c,-4,v,8,3,1.5,goldV(c,v,v+3));
  pearl(c,0,-69,4.4,'#E9B868');
  c.fillStyle=brass(c,-8,16);
  c.fill(new Path2D('M-2 -45 Q-10 -40 -4 -30 Q0 -23 -8 -10 H8 Q0 -23 4 -30 Q10 -40 2 -45Z'));
  pearl(c,0,-39,3.7,'#F2A8C9');
  oval(c,0,-5,16,4,goldV(c,-9,-1)); oval(c,0,-8,13,3,'#FAD8DD');
  oval(c,0,-10,10,3,brass(c,-10,20));
  c.restore();
}

// Local origin is the lower rim, so the original switch bounce stays anchored.
const shades = new Map();
export function lampshade(c,on) {
  if (!shades.has(on)) {
    const canvas = document.createElement('canvas');
    canvas.width = 108; canvas.height = 128;
    const g = canvas.getContext('2d');
    g.scale(2,2); g.translate(27,40);
    paintShade(g,on);
    shades.set(on,canvas);
  }
  c.drawImage(shades.get(on),-27,-40,54,64);
}

function paintShade(c,on) {
  c.save();
  const shade=new Path2D('M-14 -32 H14 Q23 -20 25 0 H-25 Q-23 -20 -14 -32Z');
  c.fillStyle=on?silk(c,-32,32,'#F69BC2','#FFD6E0','#FFEACD'):silk(c,-32,32,'#C477A3','#EBC0D5','#D795B6');
  c.fill(shade);
  c.save(); c.clip(shade);
  for(let i=-3;i<3;i++){
    const fold=new Path2D();
    fold.moveTo(i*4.6,-32); fold.lineTo(i*8.4,0);
    fold.lineTo((i+.6)*8.4,0); fold.lineTo((i+.6)*4.6,-32);
    c.fillStyle='#FFF7EE4D'; c.fill(fold);
  }
  if(on){
    const glow=c.createRadialGradient(0,-7,0,0,-7,24);
    glow.addColorStop(0,'#FFFBE2E6'); glow.addColorStop(1,'#FFF1C300');
    c.fillStyle=glow; c.fillRect(-26,-34,52,35);
  }
  c.restore();
  inset(c,-15,-34,30,3,1.4,brass(c,-15,30));
  pearl(c,0,-36,2.7,'#F5C876');
  inset(c,-25,-2,50,2,1,brass(c,-25,50));
  oval(c,0,1,5,3,on?'#FFF6D0':'#DCC8C9');
  for(let i=-2;i<=2;i++){
    const x=i*10;
    stroke(c,'M'+(x-5)+' -1 q5 7 10 0','#DFB777',.85);
    pearl(c,x,3,1.7,on?'#FFF6D8':'#FBE5ED');
  }
  stroke(c,'M17 0 V17','#E5C48F',.9);
  c.fillStyle='#EF95B5'; heart(c,17,18,3.2); c.fill();
  c.strokeStyle=cream; c.lineWidth=.7; c.stroke();
  c.restore();
}

export function roundPouf(c,x,y,kind,colors) {
  const [light,mid,dark]=colors;
  c.save(); c.translate(x,y-9);
  oval(c,0,11,35,5,'#602C6B34');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1); c.translate(32,3); c.rotate(-.62);
    c.fillStyle=brass(c,-3,6); c.fill(new Path2D('M0 0 Q-1 5 -3 9 Q0 11 3 9Z'));
    pearl(c,0,1,2,'#F5CC7E'); c.restore();
  }
  oval(c,0,2,33,12,silk(c,-8,22,light,mid,dark));
  oval(c,0,-2,32.5,10.5,silk(c,-13,22,light,mid,dark));
  c.strokeStyle='#FFEFCA'; c.lineWidth=.85; c.stroke();
  c.setLineDash([1.4,1.8]); oval(c,0,-2,30,9,'#FFFFFF08');
  c.strokeStyle='#FFF4F995'; c.lineWidth=.65; c.stroke(); c.setLineDash([]);
  c.save(); c.translate(0,-2); c.scale(1,.37);
  for(const a of [.53,1.18,1.96,2.61,3.67,4.33,5.1,5.75]){
    c.save(); c.rotate(a);
    stroke(c,'M2 0 Q13 -4 22 0','#76386623',2.6);
    stroke(c,'M4 2 Q10 -1 21 1','#FFF4E65C',1.8); c.restore();
  }
  hollow(c,0,0,14); c.restore();
  for(const u of [-17,17]){
    if(kind===2) pawIcon(c,u,-1,.55,'#DE799F');
    else {
      c.fillStyle=kind===0?'#FFF0F4':'#FFE48A';
      if(kind===0) heart(c,u,-2,3.6); else star(c,u,-2,4);
      c.fill();
    }
  }
  oval(c,0,-1,3.9,3,goldV(c,-4,2)); pearl(c,0,-1.6,1.9,light);
  c.restore();
}

export function carpet(c, left, right, y) {
  const w=right-left;
  c.save(); c.translate(left,y);
  inset(c,2,4,w,59,25,'#73335930');
  inset(c,0,0,w,59,24,silk(c,0,59,'#CDA6F0','#B18AD8','#9468BF'));
  inset(c,3,2,w-6,54,22,null,'#FFE7AE',1);
  inset(c,7,5,w-14,47,19,silk(c,5,47,'#F5A3C4','#FBC6DE','#F8A9C9','#E989B4'),'#F9DBE5',1.2);
  c.setLineDash([3,2]); inset(c,12,9,w-24,39,16,null,'#FFF3DFD9',1); c.setLineDash([]);
  for(let i=0;i<10;i++){
    c.save(); c.translate(w/2+(i-4.5)*80,29);
    const lace=new Path2D('M-40 0 Q-23 0 -15 -6 Q0 -17 15 -6 Q23 0 40 0');
    for(const d of [-1,1]){
      c.save(); c.scale(1,d);
      stroke(c,lace,'#FFF3E9BF',.85);
      stroke(c,'M-30 -1 Q-23 -9 -20 -4 Q-20 -2 -24 -3 M30 -1 Q23 -9 20 -4 Q20 -2 24 -3','#FFF3E9B0',.85);
      c.restore();
    }
    if(i%2){ c.fillStyle='#FFF0E2C9'; heart(c,0,0,5.6); c.fill(); }
    else pawIcon(c,0,0,.98,'#FFF2DFDA');
    if(i<9) pearl(c,40,0,1.9,'#F6D7A1');
    c.restore();
  }
  c.restore();
}

export function polishedWood(c,x0,x1,y,bare=false) {
  c.save(); c.beginPath(); c.rect(x0,y,x1-x0,105); c.clip();
  if(!bare)   // bare = แสงแบบใหม่ (room-light.js) ลงแสงเอง
  // World-aligned highlights continue through the boundaries of the floor tiles.
  for(let i=Math.floor(x0/BAY);i<=Math.ceil(x1/BAY);i++){
    const x=i*BAY;
    c.fillStyle=lg(c,x-72,0,x+72,0,[[0,'#C987A300'],[.32,'#D58EAD20'],[.47,'#FFF7E487'],[.57,'#FFFDF29A'],[.73,'#F0B67026'],[1,'#EBAF7900']]);
    c.fillRect(x-72,y,144,105);
    c.save(); c.translate(x+140,y); c.transform(1,0,-.62,1,0,0);
    c.fillStyle=silk(c,0,103,'#FFFFFF00','#FFF8E761','#FFF5DD00');
    c.fillRect(0,0,38,104); c.fillRect(45,0,8,104); c.restore();
  }
  inset(c,x0,y+80,x1-x0,9,0,silk(c,y+80,9,'#D8AD79','#FFF4DD','#F7D5CC','#F8E3D7','#CB9663'));
  for(let x=Math.floor(x0/80)*80;x<=x1+5;x+=80){
    c.fillStyle='#DEA873'; star(c,x,y+84.5,5.5); c.fill();
    c.strokeStyle=cream; c.lineWidth=.85; c.stroke();
    for(const dx of [-10,10]) pearl(c,x+dx,y+84.5,1.2,'#DEAE84');
  }
  c.restore();
}

export function salonTrim(c,kind) {
  c.save();
  // Keep ornament near the edges, clear of the windows, portraits and clock.
  for(const d of [-1,1]){
    c.save(); c.translate(d===1?0:BAY,0); c.scale(d,1);
    if(kind==='grand') c.scale(.46,1);
    const rib=new Path2D('M26 117 Q28 68 94 62 M31 101 Q40 76 65 77 C93 80 76 102 67 90 Q64 85 71 85');
    stroke(c,rib,'#A06EB046',3); c.translate(0,-1); stroke(c,rib,'#FFE9C6D9',1.35);
    pearl(c,69,86,2.3,'#F1C378');
    for(let i=0;i<4;i++) pearl(c,37+6*i,88-4*i,1.25,'#FFEDEE');
    c.restore();
  }
  c.fillStyle=silk(c,WAIN-9,15,'#8C5EA200','#8C5EA233','#AB759204');
  c.fillRect(0,WAIN-9,BAY,15);
  c.fillStyle=goldV(c,WAIN-4,WAIN+1); c.fillRect(0,WAIN-4,BAY,5);
  for(const x of [109,285]){
    inset(c,x-75,WAIN+11,150,36,8,null,'#F9E2BDCA',.9);
    for(const d of [-1,1]){
      c.save(); c.translate(x,WAIN+29); c.scale(d,1);
      stroke(c,'M15 0 Q27 -7 39 0 T60 0 Q65 -6 57 -6 Q53 -6 54 -2','#FFF9E393',1.15);
      pearl(c,40,0,1.6,'#FFE2AD'); c.restore();
    }
  }
  c.fillStyle=silk(c,WALL_B-10,10,'#B67ED000','#8E56A65C','#70447F70');
  c.fillRect(0,WALL_B-10,BAY,10);
  c.restore();
}

function glimmer(c,x,y,r,ink) {
  c.fillStyle=ink; star(c,x,y,r); c.fill();
}
function halo(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  oval(c,x,y,r,r,g);
}
function gildedHeart(c,x,y,r,pink) {
  c.fillStyle=goldV(c,y-r,y+r); heart(c,x,y,r); c.fill();
  c.fillStyle=pink; heart(c,x,y,r*.72); c.fill();
  oval(c,x-r*.3,y-r*.31,r*.15,r*.11,'#FFF8EECA');
}

export function salonClock(c,x,y) {
  c.save(); c.translate(x,y);
  oval(c,3,5,46,45,'#6C398E21');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    c.fillStyle=silk(c,-55,31,'#AB8BD8','#795CAF');
    c.fill(new Path2D('M12 -38 Q28 -57 32 -51 Q36 -45 39 -19Z'));
    c.fillStyle=silk(c,-49,21,'#FFCEDF','#EA94B7');
    c.fill(new Path2D('M19 -37 Q29 -48 30 -45 L35 -26Z'));
    pearl(c,31,-50,1.75,'#FFE69F');
    c.restore();
  }
  oval(c,0,0,45,45,goldV(c,-44,45));
  oval(c,0,0,42.8,42.8,silk(c,-43,86,'#ECD9FC','#B698E1','#9473BE'));
  for(let i=0;i<48;i++){
    const a=i*tau/48;
    pearl(c,Math.sin(a)*41,Math.cos(a)*41,i%4 ? .66 : 1.45,i%4 ? '#FFEFDBAA' : '#FFDF90');
  }
  oval(c,0,0,39.5,39.5,brass(c,-40,80));
  oval(c,0,0,37.8,37.8,silk(c,-38,76,'#EAD0D9','#FFF9E9','#FFF1E5','#F7DCEB'));
  halo(c,-6,-8,34,'#FFFFFF9D');
  for(let i=0;i<60;i++){
    c.save(); c.rotate(i*tau/60);
    if(i%5) inset(c,-.35,-35,.7,1.7,.35,'#B88762A1');
    else if(i%15) {
      glimmer(c,0,-31,2.75,'#AB8AD5');
      pearl(c,0,-31,.9,'#F1DCFB');
    } else {
      oval(c,0,-31,3.55,4.2,brass(c,-3.5,7)); pearl(c,0,-31,2.8,'#EF94B7');
    }
    c.restore();
  }
  pawIcon(c,0,18,.75,'#ECAFCA');
  stroke(c,'M-19 -25 Q-9 -33 8 -32','#FFFFFF9C',1.4);
  c.restore();
}

export function princessFrame(c,x) {
  c.save(); c.translate(x,115);
  inset(c,-49,-50,107,112,18,'#67368323');
  inset(c,-53,-56,106,112,18,goldV(c,-56,56));
  inset(c,-51,-54,102,108,17,silk(c,-54,108,'#FFF8DB','#F8E8D8','#FFCEE0','#E8AFB7'));
  inset(c,-47,-50,94,100,14,brass(c,-47,94));
  inset(c,-44,-47,88,94,12,silk(c,-47,94,'#FFDFEE','#EDD4F9','#D1AFF0'));
  halo(c,0,-3,44,'#FFF8E9E6');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    for(const v of [-1,1]){
      c.save(); c.scale(1,v);
      stroke(c,'M16 -52 Q34 -64 45 -51 Q59 -44 49 -24','#F4CD81',1.5);
      for(let i=0;i<6;i++) pearl(c,49,-20+i*3.6,.95);
      for(let i=0;i<7;i++) pearl(c,10+i*3.6,-52,1);
      rose(c,45,-47,6.5,v===1?0:1);
      pearl(c,37,-51,2); pearl(c,50,-40,1.9);
      c.restore();
    }
    glimmer(c,32,-17,3.5,'#FFF8E4'); glimmer(c,26,-25,1.8,'#FFFFFF');
    c.fillStyle='#FFFFFF8A'; heart(c,34,12,3.5); c.fill();
    c.restore();
  }
  catPortrait(c,0,0,17,'#FFFFFF');
  crownIcon(c,0,-52,.7); pearl(c,0,-56,2,'#FF92B4');
  inset(c,-17,49,34,10,5,brass(c,-17,34));
  gildedHeart(c,0,54,6,'#EA80A9');
  c.restore();
}

const bindings=['#EEA5C8','#C7A5EA','#99CDF2','#F9CE83','#91D1B3','#F1ABC2','#AD8EDA','#FFC29E'];
function volume(c,x,y,h,w,index) {
  c.save(); c.translate(x,y);
  if(index%9===1) c.rotate(-.07);
  inset(c,0,-h,w,h,1.7,bindings[index%bindings.length]);
  inset(c,0,-h,w,h,1.7,lg(c,0,0,w,0,[[0,'#763B7A2E'],[.24,'#FFFFFF4A'],[.64,'#FFF2ED0D'],[1,'#603B7847']]));
  for(const v of [-h+3,-5]) inset(c,.5,v,w-1,1.2,.55,'#FFDA9E');
  inset(c,1.5,-h+6,w-3,1,.5,'#FFFBEB80');
  if(index%3===0) glimmer(c,w/2,-h*.49,2.7,cream);
  else if(index%3===1){ c.fillStyle='#FFF2E6CB'; heart(c,w/2,-h*.49,2.5); c.fill(); }
  else inset(c,2,-h*.64,w-4,h*.24,1.5,'#FFF7E67D');
  c.restore();
}
function shelfTreasure(c,x,y,kind) {
  c.save(); c.translate(x,y);
  if(kind==='stack'){
    for(let i=0;i<4;i++){
      const left=-13+(i%2)*2;
      inset(c,left,-6*(i+1),24,6,1.7,bindings[6-i]);
      inset(c,left+2,-6*(i+1)+1,21,3.5,1,'#FFF1D9');
    }
  } else if(kind==='cat') {
    catFace(c,0,-11,10,'#FFF6EF',0); crownIcon(c,0,-20,.36);
  } else if(kind==='frame') {
    inset(c,-11,-25,22,25,4,brass(c,-11,22));
    inset(c,-9,-23,18,21,3,'#FDE5EB'); gildedHeart(c,0,-12,6,'#EB8EAC');
  } else if(kind==='flowers'){
    for(const d of [-1,1]) {
      oval(c,5*d,-16,5,6,'#82C3A4'); rose(c,d*5,-20,5,d===1?1:0);
    }
    rose(c,0,-24,5.5,2);
    inset(c,-8,-14,16,14,5,silk(c,-14,14,'#FFD4DB','#D580AB'));
    inset(c,-9,-14,18,2,1,cream);
  } else {
    inset(c,-7,-3,14,3,1.5,goldV(c,-3,0)); inset(c,-1,-9,2,7,1,'#D5A264');
    const globe=kind==='globe';
    oval(c,0,-16,10,10,globe?silk(c,-26,20,'#C1EEFA','#869FD7'):silk(c,-26,20,'#EAD8FF','#AF83D8'));
    if(globe){
      oval(c,-3,-20,5,3,'#83CAA7'); oval(c,4,-13,4,3,'#91D4AE');
      stroke(c,'M-6 -6 A12 12 0 1 1 7 -6','#E7B565',1.4);
    } else glimmer(c,2,-16,5,'#FFF3C2');
    oval(c,-4,-21,3,1.8,'#FFFFFF9E');
  }
  c.restore();
}

export function library(c,x,base) {
  c.save(); c.translate(x,base);
  const shell=new Path2D('M-110 -4 V-205 Q-109 -215 -76 -222 Q0 -246 76 -222 Q109 -215 110 -205 V-4Z');
  c.fillStyle=brass(c,-110,220); c.fill(shell);
  c.save(); c.translate(0,3); c.scale(.975,1);
  c.fillStyle=chinaWood(c); c.fill(shell); c.restore();
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    stroke(c,'M5 -226 Q22 -216 47 -220 C77 -224 75 -202 65 -208 Q60 -213 67 -214','#E9C27B',1.6);
    rose(c,49,-219,4.8,1); pearl(c,42,-218,1.7);
    inset(c,96,-204,13,196,4,brass(c,96,13));
    inset(c,97,-201,11,191,2,lg(c,97,0,108,0,[[0,'#EAD1C7'],[.42,'#FFF9E9'],[1,'#E0BAD0']]));
    for(const v of [-203,-14]) inset(c,94,v,17,6,2,goldV(c,v,v+6));
    c.restore();
  }
  crownIcon(c,0,-233,.9); gildedHeart(c,0,-218,8,'#F099B9');
  const treasures=[['cat','stack'],['flowers','globe'],['frame','stack'],['orb','globe']];
  for(let row=0;row<4;row++){
    const y=-159+row*49;
    inset(c,-96,y-45,192,46,2,silk(c,y-45,46,'#A77DA6','#D8ABBB','#FFE0CC','#E7BED3'));
    halo(c,0,y-25,89,'#FFF2C8A6');
    const slots=row%2?[7,10]:[4,7];
    for(let i=0;i<14;i++){
      const bx=-92+i*13.2;
      if(slots.includes(i-1))continue;
      if(slots.includes(i)) shelfTreasure(c,bx+12,y,treasures[row][slots.indexOf(i)]);
      else volume(c,bx,y,26+hash(row*20+i)*13,10.5+(i%2),row*17+i);
    }
    inset(c,-99,y,198,5,1.6,goldV(c,y,y+5));
    inset(c,-97,y,194,1.5,.75,cream);
  }
  inset(c,-114,-9,228,8,3,chinaWood(c));
  inset(c,-110,-4,220,2,1,goldV(c,-4,-2));
  c.translate(90,-2); c.rotate(-.14);
  for(let v=-14;v>-149;v-=19) inset(c,-8,v,16,3,1.3,goldV(c,v,v+3));
  for(const u of [-8,8]){
    inset(c,u-1.8,-151,3.6,151,1.7,brass(c,u-1.8,3.6));
    pearl(c,u,-151,3.1,'#FFD995');
  }
  c.restore();
}
function chinaWood(c) {
  return lg(c,-108,0,108,0,[[0,'#EACDC3'],[.48,'#FFF8EA'],[1,'#EACBCB']]);
}

function bunny(c,tint) {
  c.save(); c.translate(34,-30);
  for(const d of [-1,1]){
    c.save(); c.translate(d*3,-5); c.rotate(d*.21);
    oval(c,0,-4,2.8,7,cream); oval(c,0,-4,1.4,5,'#F3B6C7');
    c.restore();
  }
  oval(c,0,8,7,8,cream); oval(c,0,0,7.8,6.8,'#FFF7F2');
  for(const d of [-1,1]){
    oval(c,d*2.6,-.5,.85,1.15,'#82668F'); oval(c,d*4.8,1.4,1.4,.8,'#FFBCC8');
    oval(c,d*2.2,6,2.7,1.9,tint);
  }
  oval(c,0,1.2,1,.7,'#E08396'); pearl(c,0,6,1.6);
  c.restore();
}

export function tentInterior(c,T,mint) {
  c.save();
  oval(c,0,1,104,8,'#63327633');
  oval(c,0,-1,101,8,T.rug);
  oval(c,0,-1,98,6,T.stripe[1]);
  for(let i=-9;i<=9;i++) pearl(c,i*10,6-i*i*.055,1.4,T.rug);
  const interior=new Path2D('M0 -149 L90 -2 H-90Z');
  c.save(); c.clip(interior);
  c.fillStyle=silk(c,-149,147,T.inner[1],T.inner[0],T.inner[1]); c.fill(interior);
  halo(c,0,-56,70,mint?'#FFE8B78C':'#FFC2E184');
  for(let i=0;i<33;i++){
    const x=hash(i+18)*118-59,y=hash(i+37)*88-125;
    if(mint) oval(c,x,y,1,1.7,'#EFFFE66E');
    else glimmer(c,x,y,i%3?1.1:2.1,'#FFE8EC99');
  }
  c.restore();
  inset(c,-65,-20,130,19,9,silk(c,-20,19,'#FFF6EF',T.stripe[0],T.pillow));
  inset(c,-62,-17,124,13,6,null,'#FFFFFFAC',1);
  for(let i=-5;i<=5;i++) oval(c,i*11,-9,1.3,.9,'#96669846');
  c.save(); c.translate(-35,-24); c.rotate(-.09);
  inset(c,-18,-9,36,17,7,silk(c,-9,17,cream,T.pillow,T.inner[0]));
  c.setLineDash([1.6,1.4]); inset(c,-16,-7,32,13,6,null,'#FFFFFFDC',.8); c.restore();
  if(mint) rose(c,-35,-24,6,1);
  else glimmer(c,-35,-24,5.5,'#FFF3C8');
  bunny(c,T.bow);
  inset(c,-7,-20,61,16,5,silk(c,-20,16,T.blanket[0],T.blanket[1]));
  inset(c,-7,-20,61,3,1.5,cream);
  for(const u of [4,17,30,43]){
    if(mint) { c.fillStyle=cream; heart(c,u,-11,3.3); c.fill(); }
    else glimmer(c,u,-11,3.8,cream);
  }
  c.restore();
}

export function tentCurtains(c,T,mint,hw,opening) {
  c.save(); c.lineCap='round';
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    const drape=new Path2D();
    drape.moveTo(0,-152);
    drape.bezierCurveTo(36,-109,64,-46,hw,-3);
    drape.quadraticCurveTo(84,1,opening,-2);
    drape.quadraticCurveTo(40,-80,0,-136); drape.closePath();
    c.fillStyle=lg(c,32,-64,59,-78,[[0,T.inner[0]],[.3,T.stripe[1]],[.53,T.stripe[0]],[.73,T.stripe[1]],[1,T.inner[0]]]);
    c.fill(drape);
    c.save(); c.clip(drape);
    for(const u of [69,78,88,97]){
      stroke(c,'M0 -150 Q45 -70 '+u+' 0','#FFFFFF5C',3);
      stroke(c,'M0 -150 Q45 -70 '+(u+3)+' 0','#63448824',2);
    }
    halo(c,48,-69,36,'#FFFFFF6B');
    c.restore();
    stroke(c,'M0 -136 Q40 -80 '+opening+' -2',T.rug,2.6);
    for(let i=1;i<16;i++){
      const t=i/16,s=1-t;
      pearl(c,80*s*t+opening*t*t-1,-136*s*s-160*s*t-2*t*t,1.6);
    }
    c.save(); c.translate(48,-59);
    for(const v of [-1,1]){
      c.save(); c.scale(v,1);
      c.fillStyle=silk(c,-6,12,T.blanket[0],T.bow);
      c.fill(new Path2D('M0 0 Q11 -11 11 0 Q10 9 0 0 M0 1 L7 13 L4 12 L2 15Z'));
      stroke(c,'M3 -1 Q9 -6 9 -2','#FFF7E798',1.2); c.restore();
    }
    if(mint) rose(c,0,0,5.5,1); else gildedHeart(c,0,0,4.8,T.bow);
    c.restore();
    stroke(c,'M34 -111 V-97','#F8D992',1.3);
    c.fillStyle=brass(c,30,8); c.fill(new Path2D('M32 -100 H36 L38 -90 Q34 -88 30 -90Z'));
    pearl(c,34,-101,2.7,'#FAD492');
    c.restore();
  }
  // Scalloped silk valance and a strand of tiny shaded lanterns.
  c.fillStyle=silk(c,-114,16,T.val[0],T.val[1]);
  const swag=new Path2D('M-34 -114 Q0 -104 34 -114 V-107');
  for(let i=0;i<6;i++)swag.quadraticCurveTo(34-(i+.5)*68/6,-94,34-(i+1)*68/6,-107);
  swag.closePath(); c.fill(swag);
  stroke(c,'M-34 -114 Q0 -104 34 -114','#FFE0A5',1.6);
  for(let i=-3;i<=3;i++) pearl(c,i*68/6,-107,1.8);
  stroke(c,'M-39 -94 Q0 -71 39 -94','#FFE4B3',1);
  for(let i=-3;i<=3;i++){
    const x=i*10.6,y=-82.5-11.5*(x/39)**2;
    halo(c,x,y,9,'#FFDF98A3');
    if(i) pearl(c,x,y,2.4,i%2?'#FFF2AD':'#FFD0DB');
    else if(mint) rose(c,x,y,5.6,2);
    else glimmer(c,x,y,6,'#FFF0AE');
  }
  stroke(c,'M0 -152 V-181','#E8BB72',1.6);
  c.fillStyle=silk(c,-182,10,T.blanket[0],T.bow);
  c.fill(new Path2D('M0 -181 Q6 -183 17 -177 Q7 -178 0 -171Z'));
  pearl(c,0,-182,2.1,'#FFE59E');
  crownIcon(c,0,-150,.69);
  gildedHeart(c,0,-154,3.1,T.bow);
  if(mint){
    for(const x of [-8,8]) rose(c,x,-111,5,0);
    rose(c,0,-110,6,2);
  }else{
    c.fillStyle='#FFF0B6';
    c.fill(new Path2D('M0 -118 C-13 -114 -7 -99 5 -105 Q-5 -105 0 -118'));
    glimmer(c,4,-113,3.2,cream);
  }
  c.restore();
}

export function bookTable(c,x,y) {
  c.save(); c.translate(x,y); c.lineCap='round';
  oval(c,0,-1,26,3,'#834E8333');
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    const foot='M5 -18 C6 -9 20 -3 13 -2 Q11 -1 11 -4';
    stroke(c,foot,'#DCAC6C',3.5); stroke(c,foot,'#FFEBBD',1.2);
    pearl(c,12,-3,1.8,'#F0BD71'); c.restore();
  }
  c.fillStyle=brass(c,-9,18);
  c.fill(new Path2D('M-10 -39 H10 Q0 -32 6 -26 Q10 -22 3 -18 L8 -9 H-8 L-3 -18 Q-10 -22 -6 -26 Q0 -32 -10 -39'));
  pearl(c,0,-23,4.4,'#F6A6C8');
  inset(c,-24,-48,48,10,4,silk(c,-48,10,'#FFF9F3','#EDD1E9'));
  for(let i=-3;i<=3;i++){
    oval(c,i*6.7,-38,3.6,3.5,'#F8E7F5');
    pearl(c,i*6.7,-36.6,1.1,'#E99EBA');
  }
  inset(c,-26,-49,52,4,2,goldV(c,-49,-45));
  oval(c,0,-49,26,3,'#FFF4E7');
  for(const [i,color] of ['#AC8DD9','#EC92B9','#8DC6E9'].entries()){
    const left=-20+i*2,top=-56-i*6.5,w=29-i*2;
    inset(c,left,top,w,6.5,1.6,color);
    inset(c,left+5,top+1,w-5,4.5,.9,silk(c,top,5,'#FFFADE','#E9CCAD'));
    inset(c,left+2,top+.4,1,5.5,.4,'#FFE49D');
    inset(c,left+8,top+2,w-10,.8,.4,cream);
  }
  c.fillStyle='#EE86AA'; c.fill(new Path2D('M-6 -67 h3 v9 l-1.5 -2 -1.5 2Z'));
  oval(c,16,-50,8.2,1.6,'#E9BF82'); oval(c,16,-50.7,7.7,1.3,cream);
  c.translate(16,-54); c.scale(.097,.097); drawTeacup(c); c.restore();
}

function ropePost(c,x,top,bottom) {
  c.save(); c.translate(x,0);
  inset(c,-7,top,14,bottom-top,3,lg(c,-7,0,7,0,[[0,'#C49279'],[.32,'#FFE4C3'],[.72,'#EFC9A2'],[1,'#B88270']]));
  for(let y=top+6;y<bottom;y+=4.5){
    c.save(); c.translate(0,y);
    stroke(c,'M-7 0 Q0 0 7 -2','#AC6E5759',1.2);
    stroke(c,'M-6 1 Q0 1 6 -1','#FFF5D8A6',.95);
    c.restore();
  }
  for(const y of [top,bottom-5])inset(c,-8.8,y,17.6,5,2,goldV(c,y,y+5));
  c.restore();
}

export function catTower(c,x,y,house,perches) {
  c.save(); c.translate(x,y);
  inset(c,-91,-13,182,12,6,silk(c,-13,12,'#FFDFED','#EAA5C3','#C17DAC'));
  inset(c,-88,-13,176,3,1.5,cream);
  for(let i=-7;i<=7;i++) pearl(c,i*11,-7,1.2,'#FFE0AE');
  ropePost(c,-6,9-perches[3][1],-12);
  ropePost(c,perches[0][0]-x,6-perches[0][1],-12);
  for(const [i,d] of [[1,1],[2,-1],[3,1]]){
    c.save(); c.translate(-6,9-perches[i][1]); c.scale(d,1);
    stroke(c,'M7 17 Q23 21 30 0 M7 9 C19 15 20 2 13 5','#E5B87C',2.4);
    pearl(c,14,5,2,'#FFF1C3'); c.restore();
  }
  c.translate(house-x,-12);
  inset(c,-30,-45,60,45,5,silk(c,-45,45,'#DC8FB7','#FFD7E3','#F2B2CC'));
  for(let i=-3;i<=3;i++)inset(c,i*8-1.6,-41,3.2,38,1.6,'#FFFFFF35');
  c.beginPath(); archPath(c,-14,14,-32,0);
  c.fillStyle=silk(c,-32,32,'#754DA3','#AB80D6'); c.fill();
  c.strokeStyle='#FFE2A1'; c.lineWidth=2; c.stroke();
  oval(c,0,-3,12,3.5,'#D7B6EB'); oval(c,0,-4,10,1.8,'#F6DCF7');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    c.fillStyle='#AB84D6'; c.fill(new Path2D('M12 -61 Q24 -84 26 -66 L31 -47Z'));
    c.fillStyle='#FFC3D7'; c.fill(new Path2D('M17 -61 L23 -68 L27 -52Z'));
    inset(c,25,-44,4,44,2,brass(c,25,4));
    pawIcon(c,20,-15,.46,'#FFF1E5'); c.restore();
  }
  const roof=new Path2D('M-37 -44 Q-17 -63 0 -73 Q17 -63 37 -44Z');
  c.fillStyle=silk(c,-73,29,'#DABFFF','#9875CD','#9264BE'); c.fill(roof);
  c.save(); c.clip(roof);
  for(let i=0;i<3;i++){
    const ry=-65+i*8;
    for(let j=-4;j<=4;j++){
      const u=j*10+(i%2)*5;
      stroke(c,'M'+(u-5)+' '+ry+' q5 6 10 0','#F6DAFF8A',1.25);
    }
  }
  c.restore();
  for(let i=-3;i<=3;i++) oval(c,i*10,-44,5.4,3.6,'#C5A2EC');
  inset(c,-38,-45,76,4,2,goldV(c,-45,-41));
  gildedHeart(c,0,-56,6.6,'#FF94B7');
  for(const d of [-1,1]) rose(c,31*d,-43,4.2,d===1?0:1);
  c.restore();
}

export function towerToy(c,kind) {
  if(kind==='fish'){
    c.fillStyle='#8FBBEB'; c.fill(new Path2D('M4 6 L11 1 Q10 6 11 11Z'));
    oval(c,0,6,7,4.6,silk(c,1,10,'#DDF8FF','#90C9F6','#8598D4'));
    stroke(c,'M0 3 Q3 6 0 9 M3 4 Q5 6 3 8','#F6F5FFB0',.9);
    pearl(c,-3.7,5.4,1.2,'#7565A6');
  } else {
    for(let j=0;j<10;j++) oval(c,Math.sin(tau*j/10)*5.5,5+Math.cos(tau*j/10)*5.5,2,2,'#FFC2D8');
    oval(c,0,5,6.3,6.3,silk(c,-1,12,'#FFCFDB','#FA8DB6','#CD5F99'));
    stroke(c,'M-5 3 Q0 7 4 1 M-4 9 Q1 9 6 4','#FFEBDAAD',.85);
    oval(c,-2,2,1.9,1.2,'#FFF5E5');
  }
}

export function towerCushion(c,i,w,lt,dk) {
  if(i===0){
    oval(c,0,3,w,8,silk(c,-5,16,lt,dk,'#CD6897'));
    oval(c,0,1,w-4,5,'#FFEDFA');
    oval(c,0,1,w-7,4,silk(c,-3,8,'#FFB6CF','#FFDFE9'));
    pawIcon(c,0,6.5,.55,cream);
    return;
  }
  inset(c,-w,-1,2*w,11,5.5,silk(c,-1,11,lt,dk,dk));
  inset(c,4-w,0,2*w-8,2.4,1.2,'#FFFFFF96');
  inset(c,4-w,8,2*w-8,1.3,.65,'#FFEAAB');
  for(let j=-3;j<=3;j++){
    if(j===0){ c.fillStyle=cream; heart(c,0,5,2.7); c.fill(); }
    else pearl(c,j*w*.255,5,1.15,'#FFF3E1CE');
  }
}

function roofPortal(c,left,right,floor) {
  c.save(); c.translate((left+right)/2,floor);
  const w=(right-left)/2;
  c.beginPath(); archPath(c,-w,w,-122,0);
  c.strokeStyle=brass(c,-w,2*w); c.lineWidth=18; c.stroke();
  c.strokeStyle=chinaWood(c); c.lineWidth=13; c.stroke();
  c.strokeStyle='#FFE3A3'; c.lineWidth=3; c.stroke();
  c.save(); c.clip();
  c.fillStyle=silk(c,-122,122,'#FFEDD6','#F3C2E0','#BA99EB','#7351AF');
  c.fillRect(-w,-122,2*w,123);
  halo(c,18,-85,52,'#FFFFDFE0');
  for(let j=0;j<18;j++){
    glimmer(c,hash(j)*86-43,-111+hash(j+19)*78,j%4?1:2.5,'#FFFDEACE');
  }
  for(let i=0;i<7;i++){
    const u=-w+5+13*i, v=-11*(i+1);
    c.fillStyle=silk(c,v,11,'#FFFFFF73','#EFE4FF33');
    c.fillRect(u,v,w-u,11);
    inset(c,u-1,v,w-u+2,1.8,.8,'#FFF7E3A6');
  }
  c.fillStyle=silk(c,-90,90,'#FFF8D966','#FFEEF100');
  c.fill(new Path2D('M8 -90 H34 L-13 0 H-52Z'));
  c.restore();
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    inset(c,w-1,-67,10,66,3,chinaWood(c));
    for(const v of [-68,-8]) inset(c,w-4,v,16,7,2,goldV(c,v,v+7));
    for(let j=0;j<=8;j++){
      const a=(j+1)*.154;
      pearl(c,(w+4)*Math.sin(a),-122+w-(w+4)*Math.cos(a),j%3===0?2:1.25);
    }
    rose(c,w+3,-66,5.3,0); rose(c,w+6,-58,3.9,1);
    stroke(c,'M8 -126 Q34 -134 42 -111 Q44 -102 37 -105 Q33 -109 39 -111','#EBBD74',1.5);
    glimmer(c,32,-118,3,cream); c.restore();
  }
  oval(c,0,-122,15,15,brass(c,-15,30));
  oval(c,0,-122,12.5,12.5,silk(c,-135,26,'#FFF7E8','#FFD1E9'));
  crownIcon(c,0,-117,.64); pearl(c,0,-121,2,'#E785B4');
  // Leave room for the game's live floor label.
  for(const side of [-1,1]) glimmer(c,27*side,-58,3.5,cream);
  c.restore();
}

export function upperStaircase(c,x0,end,{steps,sw,sh}) {
  const width=end-x0, run=steps*sw, rise=steps*sh;
  c.save(); c.translate(x0,GY-8);
  oval(c,width/2,5,width/2+10,6,'#74447A29');
  roofPortal(c,run+14,width-22,-rise);
  const profile=new Path2D();
  profile.moveTo(0,7);
  for(let i=0;i<steps;i++){
    profile.lineTo(i*sw,-(i+1)*sh); profile.lineTo((i+1)*sw,-(i+1)*sh);
  }
  profile.lineTo(width,-rise); profile.lineTo(width,7); profile.closePath();
  c.fillStyle=silk(c,-rise,rise+7,'#FFE1E9','#F6CEDD','#E9AFCA'); c.fill(profile);
  c.save(); c.clip(profile);
  const diagonal='M12 5 L'+run+' '+(-rise+11);
  stroke(c,diagonal,'#EF89B1',17); stroke(c,diagonal,'#FFE7EF',8);
  stroke(c,diagonal,'#F0C37F',2);
  const insetPanel=new Path2D('M58 -7 L166 -99 V-7Z');
  c.fillStyle=silk(c,-98,92,'#DCA4C6','#FBD7E6'); c.fill(insetPanel);
  stroke(c,insetPanel,'#FFF0DF',3); stroke(c,insetPanel,'#F6C990',.85);
  pawIcon(c,132,-31,1.15,'#DD8FB0');
  inset(c,run+4,-rise+13,width-run-14,rise-20,12,silk(c,-rise+13,rise-20,'#DEACCA','#F9D9E9','#EBC0D4'),'#FFEBD9',3);
  inset(c,run+9,-rise+18,width-run-24,rise-30,9,null,'#DFAE83',1.2);
  c.save(); c.translate(run+(width-run)/2-3,-rise/2);
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    stroke(c,'M10 0 C32 -19 47 3 35 6 Q30 7 31 2 M14 3 Q28 17 42 9','#FFF1DCC9',1.5);
    rose(c,23,-5,4.4,d===1?1:0); c.restore();
  }
  gildedHeart(c,0,0,11,'#ED91B5');
  c.restore(); c.restore();
  // Keep the risers above the diagonal trim.
  c.save(); c.beginPath();
  c.moveTo(-1,-rise); c.lineTo(run+1,-rise);
  c.lineTo(run+1,6-rise-sh/sw); c.lineTo(-1,6+sh/sw);
  c.closePath(); c.clip();
  for(let i=0;i<steps;i++){
    const x=i*sw, y=-(i+1)*sh;
    inset(c,x,y,sw,sh,1,silk(c,y,sh,'#C8679B','#F2A3BE','#ED85AA'));
    inset(c,x-1,y,sw+2,3,1.3,silk(c,y,3,'#FFF8E5','#F6C282'));
    inset(c,x+2,y+4,1.2,sh-6,.6,'#FFEDDDAD');
    pearl(c,x+sw-5,y+6,1.55,'#FAD483');
  }
  c.restore();
  inset(c,run,-rise,width-run,7,2,silk(c,-rise,7,'#FFF9ED','#EABF85','#FFDECC'));
  inset(c,0,3,width,5,2,goldV(c,3,8));
  c.restore();
}

export function upperRail(c,x0,{steps,sw,sh}) {
  const run=steps*sw, rise=steps*sh;
  c.save(); c.translate(x0,GY-8); c.lineCap='round';
  const rail=x=>-sh-44-x*sh/sw;
  for(let i=0;i<steps;i++){
    const x=(i+.5)*sw,y=-(i+1)*sh;
    inset(c,x-1.7,rail(x),3.4,y-rail(x),1.6,brass(c,x-2,4));
    inset(c,x-1.3,rail(x)+4,2.6,y-rail(x)-7,1.2,'#FFF1E3');
    oval(c,x,y-20,2.9,5,silk(c,y-25,10,'#FFFFED','#F2CCDC'));
    inset(c,x-3.6,y-4,7.2,4,1.3,goldV(c,y-4,y));
  }
  const hand=new Path2D(); hand.moveTo(-9,rail(-9)); hand.lineTo(run,rail(run));
  stroke(c,hand,'#D69F62',5); c.translate(0,-.9); stroke(c,hand,'#FFE7A5',2.4);
  c.translate(0,.9);
  for(const [x,y,b] of [[-10,rail(-10)-4,4],[run+2,-rise-50,-rise]]){
    inset(c,x-7,y,14,b-y,3,lg(c,x-7,0,x+7,0,[[0,'#E2BDCC'],[.36,'#FFFAEA'],[1,'#DDADBC']]));
    for(const v of [y-3,b-6]) inset(c,x-9,v,18,6,2,goldV(c,v,v+6));
    gildedHeart(c,x,(y+b)/2,4.2,'#F09DBF');
    oval(c,x,y-10,8,8,silk(c,y-18,16,'#FFE9F4','#F3ADCC','#D77FAB'));
    pearl(c,x-2,y-13,2.3,'#FFF1EE'); inset(c,x-6,y-5,12,3,1.5,brass(c,x-6,12));
  }
  c.restore();
}

const champagne = '#EEC372';
function moonCharm(c,x,y,size){
  c.save(); c.translate(x,y); c.scale(size,size);
  c.fillStyle=silk(c,-18,39,'#FFFBD5','#FFE899','#E7AE58');
  c.fill(new Path2D('M5 -18 A19 19 0 1 0 18 7 A16 16 0 1 1 5 -18Z'));
  stroke(c,'M-14 -8 Q-23 12 -1 17','#FFF4B4',1.5);
  c.fillStyle='#FFF3AC'; star(c,9,-6,6); c.fill();
  pearl(c,9,-6,2,'#FFFFFF');
  c.restore();
}
function glassLily(c,x,y,k){
  c.save(); c.translate(x,y); c.scale(k,k);
  halo(c,0,-4,26,'#FFF4A7CD');
  for(const j of [-2,2,-1,1,0]){
    c.save(); c.translate(0,9); c.rotate(j*.39);
    c.fillStyle=silk(c,-21,22,'#FFFFEA',j%2?'#FFE897':'#F5E7FF',j%2?'#ECBD69':'#B18DDF');
    c.fill(new Path2D('M0 0 Q-11 -6 0 -21 Q11 -6 0 0'));
    stroke(c,'M0 -4 Q-3 -10 0 -17','#FFFFFFA0',1);
    c.restore();
  }
  inset(c,-6,7,12,4,2,brass(c,-6,12));
  pearl(c,0,12,2.8,'#DFCAFF'); c.restore();
}
function starChain(c,x,y,h,r){
  stroke(c,'M'+x+' '+y+'v'+h,champagne,.9);
  for(let j=4;j<h-1;j+=6) pearl(c,x,y+j,1.5);
  c.fillStyle=silk(c,y+h-r,2*r,cream,'#FFDA73');
  star(c,x,y+h,r); c.fill(); pearl(c,x,y+h,r*.35);
}

export function salonGate(c,cx,top){
  c.save(); c.translate(cx,top);
  c.beginPath(); archPath(c,-85,85,-5,216);
  c.strokeStyle=silk(c,-5,220,'#FFF6C7','#EFE0FF','#FFFCEE','#D9BDF2'); c.lineWidth=14; c.stroke();
  c.strokeStyle=champagne; c.lineWidth=1.8; c.stroke(new Path2D('M-78 216 V80 A78 78 0 0 1 78 80 V216'));
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    for(let j=0;j<11;j++){
      const a=.26+j*.123;
      pearl(c,85*Math.sin(a),80-85*Math.cos(a),j%3?1.7:2.8,j%3?cream:'#BB93ED');
    }
    for(let j=0;j<6;j++) pearl(c,85,92+20*j,1.8);
    stroke(c,'M19 1 Q34 31 53 20',champagne,1.1);
    for(let j=0;j<8;j++){
      const u=j/7;
      pearl(c,19+30*u+4*u*u,1+60*u-41*u*u,1.6);
    }
    starChain(c,44,21,14,4.6);
    rose(c,55,15,10,3); rose(c,64,23,6,2); rose(c,44,9,6,1);
    rose(c,69,148,7,3);
    stroke(c,'M104 100 V203','#FFF1BA',1.6);
    inset(c,96,104,16,3,1.5,brass(c,96,16));
    inset(c,96,200,16,4,2,brass(c,96,16));
    glassLily(c,104,70,.83);
    starChain(c,104,103,18,5);
    c.restore();
  }
  oval(c,0,-10,20,20,brass(c,-20,40));
  oval(c,0,-10,17.8,17.8,silk(c,-28,36,'#A584DF','#D9C0FC'));
  moonCharm(c,0,-10,.71);
  crownIcon(c,0,-28,.65);
  inset(c,-94,215,188,6,3,silk(c,215,6,cream,champagne));
  c.restore();
}

export function salonChandelier(c){
  inset(c,-17,0,34,6,3,brass(c,-17,34));
  for(let j=0;j<5;j++) pearl(c,0,8+j*4,2.6,'#F1DFFF');
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    const arm='M0 24 C24 24 33 52 30 69 C27 89 47 92 50 71';
    stroke(c,arm,champagne,4); stroke(c,arm,'#FFF5C6',1.6);
    stroke(c,'M0 12 Q10 40 44 52 M0 96 Q43 107 50 71',champagne,1.6);
    for(let j=1;j<10;j++){
      const u=j/10;
      pearl(c,20*u+24*u*u,12+56*u-16*u*u,1.7);
    }
    glassLily(c,50,61,.97);
    glassLily(c,27,42,.68);
    starChain(c,43,88,18,5);
    starChain(c,24,96,21,6);
    c.restore();
  }
  c.beginPath(); c.arc(0,66,30,0,tau);
  c.strokeStyle=brass(c,-30,60); c.lineWidth=2.6; c.stroke();
  for(let j=0;j<24;j++) pearl(c,30*Math.cos(j*tau/24),66+30*Math.sin(j*tau/24),1.7);
  oval(c,0,66,28,28,silk(c,38,56,'#9166C9EB','#B593E5F0','#DCC6FFEE'));
  stroke(c,'M-23 61 Q-18 44 -4 44','#FFFFFF86',1.6);
  halo(c,0,66,28,'#FFFAD44F');
  moonCharm(c,0,66,1.14);
  rose(c,0,30,10,3); rose(c,-10,32,5,2); rose(c,10,32,5,2);
  starChain(c,0,99,33,9);
  oval(c,0,106,5,10,silk(c,96,20,cream,'#DFC5FF','#AE8ADE'));
  pearl(c,-1,104,2);
}
export function salonGlow(c){
  halo(c,0,70,118,'#FFE393BA');
  halo(c,0,98,88,'#D5ADFF9F');
  halo(c,0,126,78,'#FFECAC70');
  for(const x of [-50,50]) halo(c,x,54,55,'#FFF2AABD');
}
