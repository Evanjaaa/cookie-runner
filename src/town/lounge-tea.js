// Coordinates are relative to the tabletop. All paths except steam are painted once.
import { lg, heart } from './world.js';
import { rose } from './roof-garden.js';

const ivory = '#FFF9EC', gilt = '#E9C688', blush = '#E689B1';
const ramp = (c, x, y, w, h, ...colors) =>
  lg(c, x, y, x+w, y+h, colors.map((v,i) => [i/(colors.length-1),v]));
const gold = (c,x,w) => ramp(c,x,0,w,0,'#BD875B','#FFF0B9','#E6B667','#C88E5D');
const china = (c,x,w) => ramp(c,x,0,w,0,'#D8BADF','#FFFDF9','#FFEEE7','#CEB1D7');
function line(c,d,fill,edge,width=1) {
  const p=new Path2D(d);
  if(fill){ c.fillStyle=fill; c.fill(p); }
  if(edge){ c.lineWidth=width; c.strokeStyle=edge; c.stroke(p); }
}
function oval(c,x,y,w,h,fill,edge,width=.6,rot=0) {
  c.beginPath(); c.ellipse(x,y,w,h,rot,0,2*Math.PI);
  c.fillStyle=fill; c.fill();
  if(edge){ c.strokeStyle=edge; c.lineWidth=width; c.stroke(); }
}
function box(c,x,y,w,h,r,color) {
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fillStyle=color; c.fill();
}
function jewel(c,x,y,r) {
  c.fillStyle='#ED82AA'; heart(c,x,y,r); c.fill();
  c.strokeStyle=ivory; c.lineWidth=r*.23; c.stroke();
  oval(c,x-r*.38,y-r*.31,r*.22,r*.15,'#FFF7EF');
}

// Use one small bitmap both in the paws and on the saucers.
let cup;
export function drawTeacup(ctx) {
  if (ctx.soft) { ctx.save(); ctx.lineCap=ctx.lineJoin='round'; paintCup(ctx); ctx.restore(); return; }   // soft = ผืนที่จะอ่านพิกเซลกลับ (แสงเงา): วาดเส้นตรง ๆ ไม่ต้องรอการ์ดจอคืนภาพแคช
  if (!cup) {
    cup=document.createElement('canvas'); cup.width=320; cup.height=180;
    const c=cup.getContext('2d');
    c.scale(2,2); c.translate(70,45); c.lineCap=c.lineJoin='round';
    paintCup(c);
  }
  ctx.drawImage(cup,-70,-45,160,90);
}
function paintCup(c) {
    const handle='M55 -13 C95 -42 94 19 49 16';
    line(c,handle,null,'#FFE3A0',8); line(c,handle,null,ivory,3);
    oval(c,0,31,31,7,gold(c,-31,62));
    line(c,'M-63 -29 Q-58 34 0 32 Q58 34 63 -29Z',china(c,-63,126));
    line(c,'M-62 -22 Q0 -6 62 -22 L56 -3 Q0 16 -56 -3Z',ramp(c,-60,0,120,0,'#DA7CAD','#FFBDD0','#E685AE'),gilt,2);
    oval(c,0,-30,64,10,ivory,gilt,3);
    oval(c,0,-29,56,6.6,ramp(c,0,-36,0,14,'#BF784D','#F5C389','#D89964'));
    oval(c,-18,-30,17,2,'#FFF8D8AF');
    oval(c,0,-3,16,16,ivory,gilt,2); jewel(c,0,-2,11);
    for(const d of [-1,1]) for(let i=0;i<3;i++) oval(c,d*(25+11*i),-7-i*1.5,2,2,ivory);
    line(c,'M-45 0 Q-41 10 -32 13',null,'#FFFFFFBC',4);
}

function teapot(c) {
  c.save(); c.translate(-51,-17);
  const loop='M-13 -10 C-38 -25 -38 10 -14 8';
  line(c,loop,null,blush,4); line(c,loop,null,'#FFC7D9',1.2);
  line(c,'M12 -3 C22 -2 21 -14 27 -15 L32 -13 C25 -9 28 5 14 7Z',
    ramp(c,0,-14,0,21,'#FFD2DE','#E680AD','#BC659C'));
  oval(c,29.5,-14.5,3.7,1.4,'#B76F94','#F5D08F',1,-.24);
  oval(c,0,14,13,2.8,gold(c,-13,26));
  oval(c,0,-1,20,15.6,ramp(c,-18,-10,31,24,'#FFD4DC','#F5A5C4','#E57FAB','#BF6C9F'));
  line(c,'M-19 -4 Q0 1 19 -4 L18 1 Q0 6 -18 1Z','#FBE1E6',gilt,.8);
  for(const d of [-1,1]) for(let i=0;i<3;i++) oval(c,d*(9+i*3.4),1-i*.45,.8,.8,ivory);
  oval(c,0,1,6,6,ivory,gilt,.85); jewel(c,0,1,4.4);
  oval(c,-11,-8,4.3,2.1,'#FFF3EC9F',null,0,-.6);
  line(c,'M-14 -13 Q0 -25 14 -13 Q0 -9 -14 -13',china(c,-14,28),gilt,.9);
  oval(c,0,-19.8,3.6,3.2,gold(c,-3,6)); oval(c,-1,-21,1,.7,ivory);
  c.restore();
}

function macaron(c,x,y,light,deep) {
  oval(c,x,y+.9,4.9,2.7,deep);
  box(c,x-5,y-.7,10,1.9,.85,ivory);
  oval(c,x,y-1.7,5,2.5,ramp(c,0,y-4,0,4,light,deep));
  oval(c,x-1.4,y-3,1.8,.55,'#FFFFFF99');
}
function berry(c,x,y) {
  c.save(); c.translate(x,y);
  line(c,'M-2.6 0 Q-2.5 -4 0 -2 Q3 -4 2.6 0 Q2 2 0 3 Q-2 2 -2.6 0',
    ramp(c,0,-2,0,5,'#FFA8B3','#EB6487','#BF5377'));
  oval(c,0,-2.5,1.9,.8,'#83B99C'); oval(c,-1,-.6,.65,.6,ivory);
  c.restore();
}
function stand(c) {
  c.save(); c.translate(56,0);
  box(c,-1.35,-56,2.7,53,1,gold(c,-1.35,2.7));
  oval(c,0,-58,3.4,3.5,'#FFFFFF00',gilt,1.4);
  jewel(c,0,-57,2.5);
  for(const [y,w] of [[-3,23],[-21,18],[-38,14]]) {
    oval(c,0,y+1,w,3,gold(c,-w,w*2));
    oval(c,0,y,w,2.6,china(c,-w,2*w),gilt,.5);
    oval(c,0,y-1,w-2,1.5,ivory);
  }
  // Strawberry sponge, piped cream and fruit.
  box(c,-9,-47,18,8,1.7,'#EFB575');
  box(c,-9,-45,18,3,1,'#FFF3DB'); box(c,-9,-44,18,1.3,.6,'#F190A4');
  for(let i=-2;i<=2;i++) oval(c,i*3.6,-47,2.3,2,ivory);
  berry(c,-3,-50); berry(c,3,-49);
  macaron(c,-8,-25,'#D4F4DC','#74BEAD'); macaron(c,8,-25,'#FFE2EE','#E780AC');
  macaron(c,-7,-8,'#FFE8B5','#E9AB6F'); macaron(c,7,-8,'#F6DFFF','#B68CDA');
  for(const d of [-1,1]){
    const x=16*d;
    oval(c,x,-6,4.1,2.5,'#D89D67'); oval(c,x,-7,4.4,1.8,ivory);
    berry(c,x,-10);
  }
  c.restore();
}

export function teaService(c,x,top) {
  c.save(); c.translate(x,top); c.lineCap=c.lineJoin='round';
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    const leg='M60 12 C56 24 78 33 72 43 Q69 47 66 42';
    line(c,leg,null,'#EAC486',4.5); line(c,leg,null,ivory,.8);
    oval(c,69,43,3,2,gold(c,66,6)); c.restore();
  }
  box(c,-91,-2,182,10,4,ramp(c,0,-2,0,10,'#FFF3CC','#ECC57F','#BC8856','#FFE3A1'));
  box(c,-88,6,176,9,1,china(c,-88,176));
  for(let i=-5;i<=5;i++){
    const u=i*16;
    oval(c,u,14,8,6,ramp(c,0,11,0,10,'#FFF5F2','#F6DDE9','#E9BED8'));
    jewel(c,u,13,2.3);
    for(let j=-2;j<=2;j++) oval(c,u+j*2.7,18-j*j*.65,.62,.62,'#CE94B7');
  }
  box(c,-88,7,176,2,1,'#F3A2BE');
  for(const [u,w] of [[-51,21],[-19,7],[-2,11],[22,11],[56,24]]) oval(c,u,-1,w,1.8,'#9F598856');
  teapot(c); stand(c);
  c.save(); c.translate(4,0);
  line(c,'M-26 -15 C-24 -10 -33 -2 -23 -2 C-13 -2 -22 -10 -20 -15Z',china(c,-28,10),gilt,.6);
  oval(c,-23,-15,3.6,1,gold(c,-26,6));
  line(c,'M-23 -15 L-25 -24 M-23 -15 L-17 -21',null,'#649F87',1);
  oval(c,-20,-17,3,1.4,'#89C39B',null,0,-.6);
  rose(c,-25,-24,4.5,0); rose(c,-17,-21,3.4,1);
  c.restore();
  for(const cx of [-2,22]) {
    oval(c,cx,-2,10.7,2,ivory,gilt,.7);
    c.save(); c.translate(cx,-7); c.scale(.126,.126); drawTeacup(c); c.restore();
  }
  c.restore();
}
