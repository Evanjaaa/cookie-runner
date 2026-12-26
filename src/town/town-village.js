// บ้านวาดมือหลังเล็ก (ใช้ในหมู่บ้านไกล ๆ ของ town-meadow.js) + ป่ารอบปราสาทแมวเหมียว
import { tree, meadow, woodland, woodlandFloor } from './town-grove.js';
import { REALM } from './layout.js';

// Small hand-painted cottages.
// Each design is rasterised once; positions are stable in parallax coordinates.
const schemes = [
  ['#FFDABF','#F09C99','#BB6986','#FFF4D5'],
  ['#E4CCFF','#AB92E4','#8261B7','#FFF1EC'],
  ['#BDECDD','#73C1BF','#508FA7','#FFF1D6'],
  ['#FFDEEE','#E68BC0','#AE6AAF','#FFF5F1'],
  ['#C5E4FF','#8FB9EA','#687DC6','#FFF3DA'],
  ['#FFF2BC','#F0B879','#CC8079','#FFF1EB'],
];
const tau = Math.PI*2;
const tiles = [];
function wash(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
  return g;
}
function box(c,x,y,w,h,r,color){
  c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
}
function oval(c,x,y,w,h,color){
  c.fillStyle=color; c.beginPath(); c.ellipse(x,y,w,h,0,0,tau); c.fill();
}
function path(c,d,fill){
  c.fillStyle=fill; c.fill(new Path2D(d));
}
function casement(c,x,y,shade){
  c.save(); c.translate(x,y);
  box(c,-10,-2,20,28,[10,10,2,2],shade);
  box(c,-9,0,18,25,[9,9,2,2],'#FFF9F3');
  box(c,-7,2,14,21,[7,7,1,1],wash(c,2,21,'#FFAD78','#FFF5B9'));
  box(c,-.8,1,1.6,23,1,'#FFF9EF'); box(c,-8,10,16,1.6,1,'#FFF9EF');
  box(c,-12,23,24,4,2,'#FFF4EE');
  box(c,-10,26,20,5,2,shade);
  for(let i=-2;i<=2;i++)oval(c,i*4,24+Math.sin(i*3.7),3,2.5,['#63B798','#FF88AB','#FFECA0'][(i+2)%3]);
  c.restore();
}
export function cottage(n){
  if(tiles[n]) return tiles[n];
  const cv=document.createElement('canvas'); cv.width=360; cv.height=420;
  const c=cv.getContext('2d'); c.scale(2,2); c.translate(90,206);
  const [pale,tile,shade,wall]=schemes[n], round=n%3===0;
  if(n===2 || n===5){
    // Low glass conservatory and a steep-roofed timber chalet.
    const glass=n===2;
    box(c,-64,-76,128,78,6,glass?'#BDE5EB':wall);
    for(const x of [-48,-24,24,48]){
      casement(c,x,-53,tile);
      box(c,x-12,-74,3,76,1,glass?wall:tile);
    }
    if(glass){
      path(c,'M-75 -70 C-65 -149 65 -149 75 -70Z',wash(c,-130,60,pale,tile,shade));
      for(let i=-2;i<=2;i++){
        c.strokeStyle=wall; c.lineWidth=2;
        c.beginPath(); c.moveTo(0,-129); c.quadraticCurveTo(i*25,-122,i*31,-70); c.stroke();
      }
      oval(c,0,-131,5,5,'#FFE590');
    }else{
      path(c,'M-73 -70 Q-52 -86 -32 -120 Q0 -116 32 -120 Q52 -86 73 -70Z',wash(c,-120,50,pale,tile,shade));
      path(c,'M-47 -70 L0 -148 L47 -70Z',wall);
      path(c,'M-54 -69 Q-23 -103 0 -155 Q24 -102 54 -69 H44 Q18 -105 0 -140 Q-20 -99 -44 -69Z',wash(c,-155,86,pale,tile,shade));
      oval(c,0,-99,14,14,tile); oval(c,0,-99,11,11,'#FFF4B4');
      box(c,-1,-110,2,22,1,shade);box(c,-11,-100,22,2,1,shade);
    }
    box(c,-74,-71,148,5,2,wall);
    box(c,-13,-48,26,49,[13,13,0,0],shade);
    for(const d of [-1,1]) tree(c,d*65,-12,16,d===1);
    return tiles[n]=cv;
  }
  if(n===3)c.scale(1,.76);
  tree(c,-60,-48,24,n%2);
  box(c,23,-154,15,48,3,'#ECC2B5'); box(c,20,-156,21,7,2,wall);
  box(c,-53,-117,106,117,5,wash(c,-117,117,'#D2A3AE',wall,wall,'#E4C6E2'));
  box(c,-52,-60,104,5,2,pale);
  const roof=round?'M-63 -106 C-51 -114 -58 -170 0 -170 C58 -170 51 -114 63 -106Z':
    'M-63 -106 Q-41 -114 -27 -155 Q-24 -163 -16 -163 H22 Q40 -162 47 -129 L63 -106Z';
  path(c,roof,wash(c,-171,66,pale,tile,shade));
  c.save(); c.clip(new Path2D(roof));
  for(let j=0;j<6;j++) for(let i=-6;i<=6;i++){
    const x=i*12+j%2*6,y=j*10-164;
    c.strokeStyle='#FFFFFF50'; c.lineWidth=1.25;
    c.beginPath(); c.moveTo(x-6,y); c.quadraticCurveTo(x,y+7,x+6,y); c.stroke();
  }
  c.restore();
  box(c,-63,-109,126,6,3,wall);

  if (n===1 || n===4) {
    c.save();
    c.translate(n===1 ? 34 : -34,0);
    box(c,-13,-154,26,51,3,wash(c,-154,51,pale,wall));
    casement(c,0,-140,tile);
    path(c,'M-20 -149 Q-7 -165 0 -193 Q7 -165 20 -149Z',wash(c,-190,41,pale,tile,shade));
    box(c,-20,-151,40,4,2,'#FFE2A8');
    oval(c,0,-193,3,3,'#FFD488');
    c.restore();
  }
  const center=n%2?-15:12;
  c.save(); c.translate(center,0);
  path(c,'M-28 -104 V-122 L0 -152 L28 -122 V-104Z',wall);
  if(n===0||n===3){
    path(c,'M-27 -134 L-25 -160 L-7 -143Z M27 -134 L25 -160 L7 -143Z',tile);
    path(c,'M-23 -139 L-22 -152 L-13 -143Z M23 -139 L22 -152 L13 -143Z','#FFE0E9');
  }
  path(c,'M-35 -119 Q-11 -138 0 -160 Q12 -137 35 -119 L30 -115 L0 -148 L-30 -115Z',shade);
  path(c,'M-35 -120 Q-15 -137 0 -161 Q11 -141 35 -120 L30 -119 Q11 -134 0 -153 Q-14 -132 -30 -119Z',pale);
  oval(c,0,-125,12,12,tile); oval(c,0,-125,9,9,'#FFF1B9');
  box(c,-1,-134,2,18,1,wall); box(c,-9,-126,18,2,1,wall);
  c.restore();
  for(const x of [-32,0,32])casement(c,x,-97,tile);
  for(const x of [-32,32])casement(c,x,-46,tile);
  box(c,-12,-42,24,44,[12,12,0,0],shade);oval(c,6,-19,2,2,'#FFEF9C');
  tree(c,58,-32,25,!(n%2)); tree(c,76,-15,13,false);
  for(let i=-3;i<=3;i++)if(i) tree(c,i*17,-7,11,false);
  meadow(c,-36,0,44,n); meadow(c,38,0,42,n+1);
  tiles[n]=cv;
  return cv;
}

// Begin the woodland before the palace gate. The parallax layers move at
// different speeds, so keep their transition tied to the same stretch of road.
function forestMix(camX,vw) {
  const u=Math.max(0,Math.min(1,(camX+vw*.4-(REALM.gate-1160))/680));
  return u*u*(3-2*u);
}

/** ทุ่งโล่งตรง x จอ ของชั้น par แค่ไหน: 1 = ทุ่ง · 0 = เข้าเขตป่าปราสาทแล้ว */
export function clearing(camX,vw,par,x) {
  return x+camX*par > (REALM.gate-760)*par+vw*.5*(1-par) ? 0 : 1-forestMix(camX,vw);
}

/** ป่ารอบปราสาท (far = ชั้นไกล) */
export function drawWoods(c,camX,vw,gap,far) {
  const par=far ? .22:.72, step=far?68:133, offset=camX*par;
  const channel=gap(par), forest=forestMix(camX,vw);
  c.save();
  for(let i=Math.floor(offset/step)-2;i<=(offset+vw)/step+2;i++){
    const j=Math.abs(i+61), n=(j*5+2*Math.floor(j/5))%6;
    const x=i*step-offset+Math.sin(j*31)*step*.11;
    const s=far ? .39+.09*Math.sin(j*4):.86+.12*Math.cos(j*13);
    const w=180*s, y=far?254+11*Math.sin(j):332;
    if(x+w*.6<0||x-w*.6>vw)continue;
    const riverSlot=x+w*.38>channel[0] && x-w*.38<channel[1];
    const beyondGate = x+offset > (REALM.gate-760)*par + vw*.5*(1-par);
    const woods = riverSlot ? forest : beyondGate ? 1 : forest;
    if(woods<=0)continue;
    // Keep the sightline through the gate open, even when the camera pans.
    const gateX=REALM.gate*par+vw*.45*(1-par);
    const distance=Math.abs(x+offset-gateX);
    if(!far && (distance<178 || j%3!==0))continue;
    if(far && j%3===1)continue;
    c.globalAlpha=(far ? .32 : .53)*woods;
    c.drawImage(woodland(n),x-108*s,y-196*s,216*s,212*s);
  }
  c.restore();
}

/** พื้นป่าต่อเนื่องรอบปราสาท */
export function drawWoodsFloor(c,camX,vw) {
  const forest=forestMix(camX,vw);
  if(forest<=0)return;
  c.save();
  c.globalAlpha=.96*forest;
  const image=woodlandFloor();
  for(let x=-(camX*.4%800);x<vw;x+=800) c.drawImage(image,x,195,800.5,152);
  c.restore();
}
