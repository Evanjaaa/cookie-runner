import { tree, meadow, woodland, woodlandFloor } from './town-grove.js';
import { REALM } from './layout.js';

// Small hand-painted cottages. Keep the same silhouettes at both depths.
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
function cottage(n){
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

export function drawVillage(c,camX,vw,gap,far) {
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
    if(riverSlot && forest===0)continue;
    const grove = far ? j%8<3 : j%9<3 || j%9===6 || Math.abs(x-(channel[0]+channel[1])/2)<420;
    const beyondGate = x+offset > (REALM.gate-760)*par + vw*.5*(1-par);
    const woods = beyondGate ? 1 : forest;
    if(!riverSlot && woods<1) {
      c.globalAlpha=(far ? .35:.67)*(1-woods);
      c.drawImage(grove ? garden(n) : cottage(n),x-w*.5,y-206*s,w,210*s);
    }
    if(woods>0){
      // Keep the sightline through the gate open, even when the camera pans.
      const gateX=REALM.gate*par+vw*.45*(1-par);
      const distance=Math.abs(x+offset-gateX);
      if(!far && (distance<178 || j%3!==0))continue;
      if(far && j%3===1)continue;
      c.globalAlpha=(far ? .32 : .53)*(riverSlot ? forest : woods);
      c.drawImage(woodland(n),x-108*s,y-196*s,216*s,212*s);
    }
  }
  c.restore();
}

export function drawOrchard(c,camX,vw,gap) {
  const offset=camX*.55, [left,right]=gap(.55);
  const forest=forestMix(camX,vw);
  if(forest===1)return;
  c.save();
  for(let i=Math.floor(offset/107)-1;i*107<offset+vw+100;i++){
    if(i%4===0)continue;
    const x=i*107-offset+12*Math.sin(i*3.7);
    const riverSlot=x+55>left && x-55<right;
    if(riverSlot)continue;
    c.globalAlpha=.56*(1-forest);
    const k=.49+.11*Math.cos(i*4.4);
    c.drawImage(garden(Math.abs(i)%6),x-90*k,330-206*k,180*k,210*k);
  }
  c.restore();
}

// A low orchard breaks up the skyline between clusters of homes.
const gardens = [];
function garden(n) {
  if (gardens[n]) return gardens[n];
  const cv = document.createElement('canvas');
  cv.width=360; cv.height=420;
  const c=cv.getContext('2d');
  c.scale(2,2); c.translate(90,206);
  oval(c,0,-9,88,13,'#86C7A9');
  for (const k of [-1,1,0]) {
    if(k===0 && n%2===1)continue;
    const x=k*48+9*Math.sin(n*7), h=50+Math.cos(n*3+k*7)*28;
    tree(c,x,-h,26+h*.17,(n+k)%3===0,-5);
  }
  for(let i=-4;i<=4;i++) tree(c,i*18,-8,10+5*Math.cos(i+n),i===n-2);
  meadow(c,-31,-1,75,n); meadow(c,32,0,64,n+2);
  return gardens[n]=cv;
}

const parks=[];
function plaza(east) {
  const index=Number(east);
  if (parks[index]) return parks[index];
  const cv=document.createElement('canvas');
  cv.width=800; cv.height=260;
  const c=cv.getContext('2d');
  c.scale(2,2); c.translate(200,87);
  oval(c,0,0,198,40,wash(c,-40,80,'#B3DA9B','#DCF0B4','#9FD9AD'));
  oval(c,0,0,179,35,'#FFF4D4');
  oval(c,0,0,172,31,'#F4D1BD');
  oval(c,0,0,159,27,'#FFEDCD');
  for(let i=-2;i<=2;i++){
    const x=i*65+5*Math.sin(i*7);
    oval(c,x+2,-22+i*i*1.4,16,2.5,"#5B957F63");
    tree(c,x,-45+Math.cos(i*5)*6,18+5*Math.cos(i*4), (i+index)%3===0,-24+i*i*1.4);
  }
  for(const d of [-1,1]){
    for(let i=0;i<6;i++) tree(c,d*(123+i*10),-9+i*2,10,i%3===0);
    for(let i=0;i<3;i++){
      const x=d*(78+i*36);
      if(east && i===0)continue;
      box(c,x-1,-26,2,east?20:43,1,'#CA9354');
      oval(c,x,-26,4,5,'#FFFECA');
      oval(c,x,-26,8,9,'#FFF6B466');
    }
  }
  oval(c,0,1,116,22,'#DEAF9B');
  oval(c,0,2,114,21,'#FFFAE0');
  oval(c,0,1,110,18,wash(c,-17,36,'#6ABDC5','#8FE0DA','#B0EFEF'));
  for(let i=0;i<42;i++) oval(c,Math.cos(i*7)*95,Math.sin(i*2)*10,2+i%7,.55,'#FFFFFF99');
  if(east){
    for(let i=0;i<9;i++){
      const x=Math.sin(i*4)*86,y=Math.cos(i*3)*11;
      oval(c,x,y,9,3,'#65BD99');
      for(let k=-1;k<=1;k++)oval(c,x+k*2,y-3,1.8,3,k?'#FF98BC':'#FFF6EA');
    }
    // The approaches span the entire pool and rest on the dry perimeter path.
    for(const side of [-1,1]){
      c.save(); c.scale(side,1);
      path(c,'M44 1 C78 2 94 -2 125 -2 L134 9 Q91 12 44 8Z','#795C8B59');
      for(const x of [55,82,104]){
        box(c,x,4,3,8,1,'#A16F61');
        oval(c,x+1,12,5,1,'#FFFAE1AA');
      }
      path(c,'M45 3 Q85 5 129 0 L129 6 Q88 11 45 8Z','#BD896F');
      path(c,'M44 1 Q87 2 129 -4 L129 3 Q88 8 44 5Z',wash(c,-4,12,'#FFEFBB','#ECBA92'));
      for(let x=52;x<119;x+=6){
        const y=1-(x-52)**2*.00072;
        box(c,x,y,.85,5,.4,'#DDA582');
      }
      for(const x of [50,75,100,121]){
        const y=1-(x-50)**2*.00072;
        box(c,x-1,y-9,2.2,11,1,'#DEA06F');
        oval(c,x,y-10,2.3,2.3,'#FFF6BD');
      }
      path(c,'M49 -10 Q87 -10 122 -14 L122 -12 Q86 -8 49 -8Z','#FFE6AB');
      meadow(c,130,11,25,2+side);
      c.restore();
    }
    path(c,'M-50 2 Q0 -34 50 2 L50 8 Q0 -22 -50 8Z','#CC886E');
    path(c,'M-50 2 Q0 -34 50 2 L50 4 Q0 -30 -50 4Z','#FFEEB6');
    for(let i=-4;i<=4;i++)box(c,i*12-1,-25+i*i,2,12,1,'#E8A574');
    path(c,'M-50 -9 Q0 -45 50 -9 L50 -7 Q0 -41 -50 -7Z','#FFEAA6');
  } else {
    oval(c,0,5,32,5,'#FFFFFFAB');
    box(c,-4,-24,8,28,3,'#FFF1DA');
    for(const y of [-11,-25]){
      const w=y===-11?26:15;
      oval(c,0,y,w,5,'#EABD82'); oval(c,0,y-2,w,4,'#EBFFFF');
      for(let i=-2;i<=2;i++)box(c,i*w*.43,y,2,16,1,'#E8FFFFCC');
    }
    for(const d of [-1,1]){
      c.strokeStyle='#FFFFFFDD'; c.lineWidth=1.6;
      c.beginPath(); c.moveTo(0,-26); c.quadraticCurveTo(d*26,-61,d*36,3); c.stroke();
      oval(c,d*36,3,8,2,'white');
    }
    oval(c,0,-34,5,5,'#FFDA79');
  }
  for(let i=-4;i<=4;i++){
    const y=34-i*i*.7;
    tree(c,i*33,y,8+3*Math.cos(i*7),i%3===0);
    meadow(c,i*33+8,y+3,31,i);
  }
  return parks[index]=cv;
}

export function drawRiverParks(c,camX,vw,gap) {
  const [l,r]=gap(.4);
  c.save();
  const forest=forestMix(camX,vw);
  const streetsAlpha=1-forest;
  if(forest>0) {
    c.globalAlpha=.96*forest;
    const image=woodlandFloor();
    for(let x=-(camX*.4%800);x<vw;x+=800) {
      c.drawImage(image,x,195,800.5,152);
    }
  }
  for(const east of [false,true]){
    const x=east?r+226:l-226;
    c.globalAlpha=.56*streetsAlpha;
    if(streetsAlpha>0)drawStreetView(c,x,east,vw);
    c.globalAlpha=.69*streetsAlpha;
    if(streetsAlpha>0 && x+200>0 && x-200<vw)c.drawImage(plaza(east),x-200,181,400,130);
  }
  c.restore();
}

// One continuous cul-de-sac panorama per bank, mirrored at the far bend.
const streets = [];
const BLOCK = 720;
function street(east) {
  const id = Number(east);
  if (streets[id]) return streets[id];
  const cv = document.createElement('canvas');
  cv.width = BLOCK * 2; cv.height = 320;
  const c = cv.getContext('2d');
  c.scale(2,2); c.translate(0,-174);
  const lawn = wash(c,229,100,'#B6DEBC00','#B9DEAC','#D5E5AA','#99D6BB00');
  box(c,0,229,BLOCK,100,0,lawn);
  const lane = 'M0 264 C130 264 146 283 272 272 S490 240 592 257 Q624 262 720 262 L720 277 C617 277 589 265 545 265 C445 265 320 306 200 296 C133 290 87 278 0 278Z';
  function pave(d) {
    const road = new Path2D(d);
    c.lineJoin='round'; c.strokeStyle = '#EAC8B798'; c.lineWidth = 7; c.stroke(road);
    c.strokeStyle = '#FFF2DC'; c.lineWidth = 3.6; c.stroke(road);
    c.fillStyle = wash(c,251,62,'#CEC1D5','#A49DBF','#95A0B9');
    c.fill(road);
  }
  pave('M188 277 C258 263 170 245 202 235 L207 235 C192 246 287 263 224 278Z');
  pave('M497 260 Q497 283 625 294 Q707 301 671 340 H544 Q638 310 570 300 Q468 285 481 260Z');
  pave(lane);
  c.save(); c.clip(new Path2D(lane));
  path(c,'M-8 266 Q124 269 193 280 C346 291 451 234 609 266 Q446 242 300 283 Q232 293 -8 268Z','#FFF1DE55');
  for(let i=0;i<21;i++){
    const x=i*36,y=271+13*Math.sin(i/3.2);
    oval(c,x,y,21,2,'#FFF8EC40');
    oval(c,x+8,y+5,25,1,'#71669424');
  }
  c.restore();
  const walls=['#FFC6D6','#FFF1AC','#ABEEE1','#FFD1B7','#D7C9FA'];
  const roofs=['#B57F9E','#A4828D','#628EA2','#BD8389','#887DAF'];
  for (const [i,x] of [54,119,167,287,344,408,633,691].entries()) {
    const n=(i+id*3)%5, y=[253,256,259,254,248,244,245,250][i];
    c.save(); c.translate(x,y); const k=.72+(i*7%5)*.06; c.scale(k,k);
    path(c,'M-28 0H29L54 8H-4Z','#6B6AA346');
    path(c,'M-28 0V-24Q-17 -34 -10 -41Q-3 -31 8 -24V0Z',wash(c,-29,30,'#FFF7DF',walls[n],walls[n],'#E9BDCA'));
    box(c,8,-24,22,24,0,walls[n]); box(c,8,-24,22,24,0,'#85578644');
    path(c,'M-11 -42Q2 -40 14 -42Q23 -29 34 -23H8Z',wash(c,-42,20,walls[n],roofs[n]));
    path(c,'M-32 -22Q-21 -30 -10 -44Q-1 -32 12 -22H8Q-4 -31 -10 -39Q-18 -29 -28 -22Z','#FFF8EC');
    box(c,-9,-17,10,17,1,'#FFF8EE'); box(c,-8,-16,8,16,1,roofs[n]);
    for(const a of [-24,15]) {
      box(c,a,-17,10,11,1,'#FFF9DA'); box(c,a+1,-16,8,9,1,'#A8CDE4');
      box(c,a+4,-16,1,9,0,'white');
    }
    path(c,'M-9 0H1Q4 9 12 15H-4Z','#FFF1D8');
    oval(c,-10,-26,3,3,'#FFF3BD'); meadow(c,18,0,21,i);
    tree(c,-26,-3,6,false);
    c.restore();
  }
  for(const x of [76,246,467,584]) {
    const y=x<300?266:251;
    c.save(); c.translate(x,y);
    path(c,'M0 0H3L53 13H48Z','#655F963B');
    c.strokeStyle='#A37D91'; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(0,0); c.lineTo(0,-39); c.quadraticCurveTo(0,-49,10,-45); c.stroke();
    const glow=c.createRadialGradient(10,-44,0,10,-44,14);
    glow.addColorStop(0,'#FFF6BE'); glow.addColorStop(1,'#FFDA8900');
    oval(c,10,-44,14,14,glow); oval(c,10,-44,4,2,'#FFF9DE');
    c.restore();
  }
  const start=east?467:76, span=east?117:170;
  c.save(); c.translate(start,east?210:225);
  c.strokeStyle='#FFEFCD'; c.lineWidth=.9;
  c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(span/2,26,span,0); c.stroke();
  for(let i=1;i<14;i++){
    const u=i/14,x=span*u,y=52*u*(1-u);
    path(c,`M${x-3} ${y}h6l-3 6Z`,walls[i%5]);
  }
  for(let i=0;i<5;i++){
    const x=Math.sin(i*2.5)*10,y=-13-i*4;
    c.beginPath(); c.moveTo(0,4); c.lineTo(x,y); c.stroke();
    oval(c,x,y,5,6,wash(c,y-6,12,walls[i],roofs[i]));
    oval(c,x-2,y-2,1,1.5,'#FFFFFFBC');
  }
  c.restore();
  for(const x of [32,148,321,385,454,684]){
    const y=x<360?307:289;
    oval(c,x+16,y,29,4,'#857CB245');
    tree(c,x,y-26,17,x%3===0,y);
    tree(c,x-7,y-3,6,false); meadow(c,x+6,y,26,x);
  }
  return streets[id]=cv;
}

function drawStreetView(c,x,east,vw) {
  const sign=east?1:-1;
  const edge=x+sign*163;
  const extent=east?vw-edge:edge;
  for(let d=0, flip=1;d<extent;d+=BLOCK, flip*=-1){
    if(d+BLOCK<extent-vw) continue;
    c.save();
    c.translate(edge+sign*(d+(flip<0?BLOCK:0)),174);
    c.scale(sign*flip,1);
    c.drawImage(street(east),0,0,BLOCK,160);
    c.restore();
  }
}
