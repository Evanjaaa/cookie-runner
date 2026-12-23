// Scenery shared by the village, riverside and the woodland behind the castle.
// Only paint these shapes into small cached images, never directly into the frame.
let leaf;
const leafShape = 'M-1 0 Q-.48 -.53 -.03 -.25 Q.41 -.44 1 -.12 Q.44 .41 0 .24 Q-.6 .5 -1 0';
let foliage;
const foliageShape = 'M-1 .06 Q-.94 -.08 -.82 -.11 Q-.87 -.29 -.68 -.27 Q-.56 -.68 -.32 -.56 Q-.27 -.84 .05 -.74 Q.31 -.76 .34 -.57 Q.48 -.73 .65 -.38 Q.92 -.37 .86 -.1 Q1.2 .14 .81 .28 Q.65 .49 .35 .39 Q.23 .62 -.02 .45 Q-.25 .56 -.5 .38 Q-.78 .5 -.84 .24 Q-1.06 .26 -1 .06Z';
let trunk;
const trunkShape = 'M-12 0 Q-4 -16 -6 -39 Q-8 -54 -27 -74 Q-17 -70 -6 -55 L-12 -84 L-4 -68 Q-5 -87 9 -105 Q0 -84 1 -62 L23 -89 Q15 -69 1 -56 L2 -42 Q13 -55 32 -59 Q8 -48 4 -30 Q4 -10 11 0Z';
const paints = [
  ['#F0F8B6','#ABC972','#68B494','#448689','#385C79'],
  ['#FFF3E3','#FFCAD9','#F69DB4','#C584B3','#805F91'],
  ['#D8F7B8','#91D6A9','#62B6A4','#448AA0','#4D6386'],
  ['#FFF8F9','#EBCFF4','#C5ACE5','#8C8CC4','#64749F']
];
const wave = a => .5 + .5 * Math.sin(a);
function fill(c, d, color) {
  c.fillStyle = color;
  c.fill(new Path2D(d));
}
function dab(c, x, y, w, h, color, angle = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  c.fill();
}
function tint(c, top, bottom, light, dark) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  return g;
}
// Reuse the painted sprays across dozens of trees when a new district is first seen.
const sprays=new Map();
function leaves(c,x,y,w,h,p,seed) {
  let cv=sprays.get(p);
  if(!cv){
    cv=document.createElement('canvas');
    cv.width=160; cv.height=120;
    const g=cv.getContext('2d');
    g.translate(80,76); g.scale(62,62);
    paintSpray(g,p,paints.indexOf(p)*3.15);
    sprays.set(p,cv);
  }
  c.save();
  c.translate(x,y);
  c.rotate(.16*Math.sin(seed*7));
  c.scale(w/62,h/62);
  c.drawImage(cv,-80,-76);
  c.restore();
}
function paintSpray(c,p,seed) {
  c.save();
  c.fillStyle=tint(c,-.7,.48,p[2],p[4]);
  c.fill(foliage ??= new Path2D(foliageShape));
  c.transform(.95,0,-.12,.78,.04,-.18);
  c.fillStyle=tint(c,-.79,.45,p[1],p[3]);
  c.fill(foliage ??= new Path2D(foliageShape));
  for(let i=0;i<11;i++){
    const u = (i-5)*.174, a = seed+i*3.43;
    const v = u*u*.57 - .64 + .18*Math.sin(a);
    dab(c,u,v,.16+.08*wave(a),.17,p[1],u*.36);
    dab(c,u+.055,v-.09,.11,.052,p[0],u*.44);
    dab(c,u-.07,v+.27,.1,.058,p[0]+'85',-.43);
  }
  c.restore();
}
function blossom(c,x,y,r,col) {
  for(let i=0;i<5;i++){
    const a=i*1.257;
    dab(c,x+r*.58*Math.cos(a),y+r*.55*Math.sin(a),r*.55,r*.43,col,a);
  }
  dab(c,x,y,r*.39,r*.34,'#FFDA82');
}

// A bowed trunk and staggered sprays with a different outline at each position.
export function tree(c,x,y,r,pink,foot=y+r*1.6, sakura=false) {
  const seed=x*1.3+y*.7+r, bright=wave(seed);
  const p=sakura ? paints[1] : paints[pink ? (bright>.76?3:1) : (bright>.53?2:0)];
  c.save();
  c.translate(x,y);
  if(r>10){
    c.save();
    c.translate(0,foot-y);
    c.scale(r/78,(foot-y)/100);
    c.fillStyle=tint(c,-92,0,'#745D77','#AE8484');
    c.fill(trunk ??= new Path2D(trunkShape));
    fill(c,'M3 -44 Q-3 -34 3 -4 L6 -1 Q2 -20 3 -44','#F7CF9888');
    c.restore();
  }
  c.scale(r*(seed%2>1?-1:1),r);
  c.transform(.98,0,.2*Math.cos(seed),.85+bright*.26,0,0);
  leaves(c,-.12,.12,.8,.63,p,seed);
  leaves(c,-.54,-.12+.22*Math.sin(seed),.55,.49,p,seed+2);
  leaves(c,.53,-.25,.62,.63,p,seed+3);
  leaves(c,-.04,-.58,.68,.54,p,seed+1);
  if(r>=10) {
    leaves(c,.25,.13,.45,.43,p,seed+8);
    leaves(c,-.31,-.25,.53,.43,p,seed+7);
  }
  if(sakura){
    for(let j=0;j<19;j++){
      const x=.88*Math.sin(j*4.32+seed);
      blossom(c,x,x*x*.44-.97+.86*wave(j*9.21),.066,j%2?"#FFF6EE":"#FFD0D3");
    }
  }
  if(pink || r<=10){
    for(let j=0;j<7;j++){
      const u=Math.sin(seed+j*4.77)*.87, v=u*u*.45-.89+.53*wave(seed+j*1.5);
      blossom(c,u,v,r<10?.17:.079,j%3?'#FFFBF3':pink?'#FFE4A5':'#FF9ABA');
    }
  }
  c.restore();
}

export function meadow(c,x,y,w,seed) {
  c.save();
  c.translate(x,y);
  c.scale(w/80,w/80);
  for(let i=0;i<7;i++){
    const a=seed+i*2.73, k=i*11-33, h=6+9*wave(a*3);
    c.save(); c.translate(k,0); c.rotate(.35*Math.sin(a));
    c.fillStyle=i%2?'#66A790':'#89BE80';
    for(let j=-2;j<=2;j++){
      c.save(); c.translate(j,-h*.35); c.rotate(j*.52);
      c.scale(1.9,h*.49); c.rotate(-1.57); c.fill(leaf ??= new Path2D(leafShape)); c.restore();
    }
    c.fillRect(-.44,-h,.88,h);
    blossom(c,0,-h,2.2+wave(a),['#FFBADE','#FFF8E1','#DFC3FB','#FFD093'][i%4]);
    c.restore();
  }
  c.restore();
}

const groves=[];
export function woodland(n) {
  if(groves[n])return groves[n];
  const cv=document.createElement('canvas');
  cv.width=432; cv.height=424;
  const c=cv.getContext('2d');
  c.scale(2,2); c.translate(108,196);
  // Leave space between the small stands for the mist to show through.
  dab(c,0,-5,83,9,'#62979035');
  const side=n%2 ? 1 : -1;
  if(n%3 !== 0) {
    c.globalAlpha=.69;
    tree(c,-side*31,-63-26*wave(n*5),30,false,-5);
  }
  c.globalAlpha=1;
  tree(c,side*17,-78-28*wave(n*4),40,n%3===1,-5);
  leaves(c,-23,-11,24,15,paints[2],n);
  leaves(c,14,-9,28,13,paints[0],n+2);
  for(let i=-1;i<=1;i++)meadow(c,i*43,1,49,n*4+i);
  return groves[n]=cv;
}

const banks=[];
function boulder(c,x,y,w,h,angle) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(w,h);
  fill(c,'M-.98 -.07 Q-1 -.42 -.62 -.66 L-.38 -.93 Q-.21 -1 .25 -.92 L.69 -.73 Q1 -.32 .92 -.08 Q.54 .13 -.41 .1Z',tint(c,-1,.1,'#DBD1C7','#827F99'));
  fill(c,'M-.87 -.46 L-.38 -.93 Q-.21 -1 .25 -.92 L.69 -.73 L.16 -.53 L-.51 -.36Z','#EEE0BB');
  fill(c,'M-.97 -.08 L-.86 -.44 L-.49 -.36 L-.31 .1Z','#787D988F');
  fill(c,'M-.26 -.86 Q-.1 -1 .27 -.93 L.49 -.83 L.09 -.79Z','#FFFFEB');
  c.restore();
}

// Sprites start at the waterline and extend outwards. The caller mirrors the west bank.
export function riverEdge(i) {
  const n=i%6;
  if(banks[n]) return banks[n];
  const cv=document.createElement('canvas');
  cv.width=144; cv.height=108;
  const c=cv.getContext('2d');
  c.scale(2,2); c.translate(9,42);
  dab(c,19,0,27,5,'#54888D70');
  dab(c,3,4,10,.8,'#E2FFFFCC');
  const tall=n===1;
  if(n!==3) leaves(c,29,-10,17,tall?28:14,paints[n%2?2:0],n);
  if(n%2) leaves(c,44,-6,13,12,paints[0],n+3);
  boulder(c,15,-2,14,11+11*wave(n*2),.13);
  boulder(c,3,1,10,n%2?7:11,-.17);
  boulder(c,25,1,7,5,.09);
  if(n%3===0) leaves(c,14,-12,8,5,paints[0],n+1);
  if(n===1 || n===5)meadow(c,36,2,30+n*2,n);
  return banks[n]=cv;
}

// Feather both ends of each bank of mist so overlapping patches never form a hard edge.
function softMist(c,x,y,w,h,opacity) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  c.globalAlpha*=opacity;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#FFF8F5');
  g.addColorStop(.42,'#F6EEFFAE');
  g.addColorStop(.8,'#E1F1FF24');
  g.addColorStop(1,'#E1F1FF00');
  c.fillStyle=g;
  c.fillRect(-1,-1,2,2);
  c.restore();
}

// Paint behind the river, with the same parallax as the distant cottages.
let mistStrip;
export function drawValleyMist(c,camX,vw) {
  const span=900;
  if(!mistStrip) {
    mistStrip=document.createElement('canvas');
    mistStrip.width=span; mistStrip.height=124;
    const g=mistStrip.getContext('2d');
    for(const [x,y,w,h,a] of [[38,61,233,44,.41],[156,55,135,17,.24],
      [327,72,251,45,.48],[434,65,96,15,.22],[564,52,191,38,.38],
      [716,68,228,49,.45],[783,58,134,18,.24]]) {
      softMist(g,x,y,w,h,a);
      if(x<w)softMist(g,x+span,y,w,h,a);
      if(x+w>span)softMist(g,x-span,y,w,h,a);
    }
  }
  for(let x=-(camX*.22%span);x<vw;x+=span){
    c.drawImage(mistStrip,x,193);
  }
}

// A continuous understorey hides the bases of the distant trees as the camera rises.
// Use a wraparound strip, painted once, with a low opening among the flowers.
let glade;
export function woodlandFloor() {
  if (glade) return glade;
  const cv=document.createElement('canvas');
  cv.width=1200; cv.height=228;
  const c=cv.getContext('2d');
  c.scale(1.5,1.5);
  const grass=c.createLinearGradient(0,18,0,152);
  grass.addColorStop(0,'#79B49300');
  grass.addColorStop(.28,'#ACD5CD');
  grass.addColorStop(.55,'#C4DECC');
  grass.addColorStop(.8,'#A1CDB8');
  grass.addColorStop(1,'#76B59700');
  c.fillStyle=grass; c.fillRect(0,0,800,152);
  // Low flowering grass and broad, overlapping banks of mist under the gate.
  for(let i=0;i<19;i++){
    const x=24+41*i, y=116+8*Math.sin(i*.7);
    if(i%4===1) leaves(c,x,y,21,10,paints[2],i);
    meadow(c,x,y+4,34+9*wave(i),i);
  }
  for(const x of [-80,720]) softMist(c,x,65,274,61,.78);
  softMist(c,201,56,242,53,.75);
  softMist(c,437,76,276,70,.88);
  softMist(c,225,91,191,24,.51);
  softMist(c,612,51,163,29,.56);
  for(let i=0;i<44;i++){
    const x=22+wave(i*5.71)*752, y=62+46*wave(i*3.4);
    dab(c,x,y,1.3,.84,i%2?'#FFF9BE':'#FFE2EF');
  }
  return glade=cv;
}
