import { lg, heart, star } from './world.js';
import { goldV, pawIcon, crownIcon, WAIN, WALL_B, BAY } from './castle-hall.js';
import { rose } from './roof-garden.js';

const tau = Math.PI * 2;
const cream = '#FFF1D4';
const silk = (c,y,h,...colors) => lg(c,0,y,0,y+h,colors.map((v,i)=>[i/(colors.length-1),v]));
const brass = (c,x,w) => lg(c,x,0,x+w,0,[[0,'#BC8657'],[.35,'#FFF3BB'],[.65,'#EBC578'],[1,'#B47A53']]);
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
  g.addColorStop(0,'#53175899'); g.addColorStop(1,'#62156100');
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
  stroke(c,seams,'#67419547',2); stroke(c,seams,'#592D814F',.7);
  c.save(); c.translate(0,1); stroke(c,seams,'#F7DDFF69',.7); c.restore();
  for(let row=-2;row<=3;row++) for(let u=-48+(row&1)*12;u<=48;u+=24){
    const v=-70+row*12;
    hollow(c,u,v,6);
    pearl(c,u,v,1.55,'#EBD4F7');
  }
  c.translate(0,3); stroke(c,arch,'#FFE9FB8F'); c.restore();
  stroke(c,arch,'#BF874E',3); stroke(c,arch,goldV(c,-103,-79),2.3);
  crownIcon(c,0,-102,.58); pearl(c,0,-105,1.8,'#E580AC');
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    stroke(c,'M6 -103 Q12 -107 22 -101 T31 -99','#E8BE76',1.25);
    stroke(c,'M39 -33 Q50 -58 45 -76 Q44 -85 37 -91','#FFF0FF7F',1.4);
    c.restore();
  }
  inset(c,-46,-30,92,18,8,silk(c,-30,18,'#FFE3EF','#FBB8D5','#EE8FBD','#BA649F'),'#B875A8');
  inset(c,-43,-28,86,14,6,null,'#FFE9EB',1.1);
  oval(c,0,-30,19,2.2,'#7C386E39');
  for(const d of [-1,1]){
    const u=d*49;
    inset(c,u-9,-46,18,34,9,silk(c,-46,34,'#C9AEEF','#A378D9','#835BB7'),'#9061BA');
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
    stroke(c,fold,'#AA47751C',.55);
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
  stroke(c,'M17 0 V17','#D7A562',.9);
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
    stroke(c,'M2 0 Q13 -4 22 0','#76386640',2.6);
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

export function polishedWood(c,x0,x1,y) {
  c.save(); c.beginPath(); c.rect(x0,y,x1-x0,105); c.clip();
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
