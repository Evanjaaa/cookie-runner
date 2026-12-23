// The street, map and riverside miniatures share this drawing. World.cached
// rasterises it at the current display scale. Coordinates are relative to the sill.
import { GY, BAKERY } from './layout.js';

const TAU = 2 * Math.PI;
function gradient(c, x, y, dx, dy, colors) {
  const g = c.createLinearGradient(x,y,x+dx,y+dy);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
const shade = (c,y,h,...colors) => gradient(c,0,y,0,h,colors);
const gild = (c,y,h) => shade(c,y,h,'#FFEFAD','#DA9251','#FFD987','#AF603D');
function box(c,x,y,w,h,r,paint) {
  c.fillStyle=paint;
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
}
function oval(c,x,y,w,h,paint,angle=0) {
  c.fillStyle=paint;
  c.beginPath(); c.ellipse(x,y,w,h,angle,0,TAU); c.fill();
}
function shape(c,d,paint) {
  c.fillStyle=paint;
  c.fill(new Path2D(d));
}
function stroke(c,d,paint,width=1) {
  c.strokeStyle=paint; c.lineWidth=width;
  c.stroke(new Path2D(d));
}
function glow(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,'#FFDE8900');
  oval(c,x,y,r,r,g);
}
function heart(c,x,y,r,color) {
  c.save(); c.translate(x,y); c.scale(r,r);
  shape(c,'M0 1 C-2 -.32 -.69 -1.39 0 -.53 C.69 -1.39 2 -.32 0 1',color);
  c.restore();
}
function berry(c,x,y,s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  shape(c,'M0 7 C-3 7 -8 0 -6 -4 Q-5 -8 0 -6 Q6 -8 6 -3 Q6 2 0 7',shade(c,-6,13,'#FF839A','#EA415F','#B53054'));
  for(const k of [-1,0,1]) oval(c,k*2.8,k===0?2:-1,.58,1,'#FFE5A2');
  oval(c,2.8,-3,1.6,.9,'#FFFFFFB0',.5);
  shape(c,'M-6 -6 L-1 -6 L0 -10 L2 -6 L6 -6 L2 -4 L0 -2 L-1 -5Z','#78B584');
  c.restore();
}

function bunFace(c,x,y,s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  for(const side of [-1,1]){
    c.save(); c.scale(side,1);
    oval(c,36,6,12,5,'#F58681AA');
    oval(c,39,4,3,1.4,'#FFE5CB');
    stroke(c,'M15 -3 Q20 -12 27 -4','#763D3E',3.5);
    stroke(c,'M46 2 L57 0 M47 6 L56 8','#B36B43',1.8);
    c.restore();
  }
  shape(c,'M-6 2 Q-18 -4 -21 6 Q-20 18 0 14 Q20 18 21 6 Q18 -4 6 2Z','#FFF3D5');
  stroke(c,'M-8 7 Q-5 13 0 7 Q5 13 8 7 M0 7 V4','#7A4641',2.1);
  heart(c,0,3,4,'#DB6A68');
  c.restore();
}

function brioche(c,w) {
  c.save(); c.translate(w/2,-BAKERY.domeBase);
  for(const d of [-1,1]){
    c.save(); c.scale(d,1.17);
    shape(c,'M43 -68 Q69 -103 90 -114 Q97 -117 100 -107 Q107 -78 100 -53Z',shade(c,-114,59,'#FFE9A0','#F6AD55','#B7603A'));
    shape(c,'M68 -81 Q80 -96 93 -105 Q97 -86 95 -63Z',shade(c,-105,38,'#DE7E68','#FFBED2','#FFE3C2'));
    stroke(c,'M53 -77 Q76 -106 91 -112','#FFF0BB',2);
    c.restore();
  }
  // Same ellipse as food:dome in layout.js.
  const radius=w/2+6;
  const bread=c.createRadialGradient(22,-77,4,0,-82,109);
  bread.addColorStop(0,'#FFF1BB'); bread.addColorStop(.44,'#FFCF7E');
  bread.addColorStop(.8,'#F5A557'); bread.addColorStop(1,'#B9603C');
  c.save();
  c.beginPath(); c.ellipse(0,0,radius,BAKERY.domeRise,0,Math.PI,TAU); c.closePath(); c.clip();
  c.fillStyle=bread; c.fill();
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    shape(c,'M35 -99 Q97 -83 98 1 H146 Q135 -98 35 -99',shade(c,-98,100,'#FFF5BF90','#D77D4060','#82354A70'));
    stroke(c,'M44 -94 Q92 -73 98 -21','#FFEB9E90',2);
    for(const a of [0,1,2]){
      c.save(); c.translate(65+a*16,-61+a*10); c.rotate(-.61);
      shape(c,'M-3 15 Q-9 2 0 -14 Q5 -3 -3 15','#C0663C8C');
      shape(c,'M-2 14 Q-5 -1 0 -12 Q7 -4 -2 14','#FFE5A4');
      c.restore();
    }
    c.restore();
  }
  for(let i=1;i<=84;i++) {
    const x=132*Math.sin(i*16.74), y=-94+((i*53.36)%89);
    if(Math.abs(x)<53 && y>-68) continue;
    oval(c,x,y,1.2+i%3*.32,.8,i%5?'#FFF4CDA8':'#BE683D55',Math.sin(i));
  }
  stroke(c,'M-105 -63 Q-52 -104 28 -95','#FFF5CB99',3);
  oval(c,14,-84,21,4,'#FFFCEA80',.11);
  c.scale(.92,1);
  bunFace(c,0,-56,1.03);
  c.restore();
  // Vanilla drips along the eaves.
  const cream=shade(c,-5,14,'#FFF5CE','#FFFFF2','#F5C78C');
  // Scallop the underside only. One continuous edge keeps the ribbon clear.
  const count=17, step=2*radius/count;
  c.beginPath();
  c.moveTo(-radius,1);
  c.quadraticCurveTo(-radius,-4,-radius+3,-4);
  c.lineTo(radius-3,-4);
  c.quadraticCurveTo(radius,-4,radius,1);
  for(let i=0;i<count;i++){
    const x=radius-i*step;
    c.bezierCurveTo(x-2,7,x-step+2,7,x-step,1);
  }
  c.closePath();
  c.fillStyle=cream;
  c.fill();
  for(let i=1;i<count-1;i++){
    oval(c,-radius+(i+.5)*step,9,1.3,1.3,'#FFDC98');
  }
  // Raspberry bow tucked against the ear.
  c.save(); c.translate(76,-80); c.rotate(.34);
  for(const d of [1,-1]){
    c.save(); c.scale(d,1);
    shape(c,'M1 0 Q21 -20 21 -4 Q24 13 2 5Z',shade(c,-12,22,'#FFD0DA','#F78497','#D85572'));
    stroke(c,'M6 1 L14 -1','#CB506A99',1.7);
    oval(c,15,-6,4,1.7,'#FFF5EDAA',-.45);
    c.restore();
  }
  oval(c,0,0,7,7,'#FFDF9D'); berry(c,0,0,.87); c.restore();
  c.restore();
}

function shopSign(c,p) {
  c.save(); c.translate(BAKERY.baseWidth/2,-162);
  // Satin folds, a porcelain inset and two paws over the rim.
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    shape(c,'M59 -10 L119 -16 L109 -3 L121 8 L72 12 L58 4Z',shade(c,-15,28,'#FFBAC3','#F07D93','#BB4A6C'));
    shape(c,'M63 4 L78 10 L62 14Z','#A84C5A');
    stroke(c,'M81 -7 L112 -12 M84 6 L113 5','#FFE1BA',1);
    c.restore();
  }
  box(c,-80,-17,160,36,18,'#A4514766');
  box(c,-79,-17,158,33,16,gild(c,-17,33));
  box(c,-76,-14.5,152,28,14,shade(c,-15,29,'#FFFDF4','#FFF1D2'));
  for(const d of [-1,1]){
    heart(c,d*65,0,4,'#F18893');
    const x=d*76;
    oval(c,x,-8,13,8,'#A7514759');
    oval(c,x,-14,12,9,shade(c,-23,18,'#FFDA8D','#FFF3C8','#FFE5B1'));
    for(const i of [-1,1])stroke(c,'M'+(x+i*4)+' -10 v4','#CE844E88',1.45);
  }
  c.textAlign='center'; c.textBaseline='middle';
  c.font='700 15px Mali, sans-serif'; c.fillStyle='#954A38';
  c.fillText(p.name,0,.6,117);
  c.restore();
}

function canopy(c,w) {
  box(c,-5,-136,w+10,7,3,gild(c,-136,7));
  const step=(w+8)/11;
  for(let i=0;i<11;i++){
    const x=-4+i*step, pink=i%2===0;
    c.save(); c.translate(x,-132); c.scale(step/25,1);
    const fabric=pink ? ['#FFAEB9','#FF91A3','#DC5978'] : ['#FFF7E3','#FFFDF2','#F1CCAC'];
    shape(c,'M0 0 H25.2 V19 Q13 37 0 19Z',shade(c,0,26,...fabric));
    stroke(c,'M1 18 Q12 32 24 18',pink?'#FFD6CE':'#FFF6D6',1.25);
    stroke(c,'M2 2 L23 2','#FFFFFF77',1);
    if(!pink)heart(c,12.5,10,2.8,'#F5A0A8');
    c.restore();
  }
}


// The two shelves have different silhouettes even at town scale.
function pastry(c,x,y,kind) {
  c.save(); c.translate(x,y);
  oval(c,0,0,15,2.2,'#6A37395E');
  oval(c,0,-1,14,1.7,'#FFEFCF');
  const crust=shade(c,-18,17,'#FFE395','#F4A341','#C86531');
  if(kind==='roll'){
    box(c,-12,-17,24,15,6,crust);
    for(const d of [-1,0,1])oval(c,d*6,-13,1.5,4,'#FFF0AE',-.42);
  }else if(kind==='cat'){
    shape(c,'M-11 -10 L-10 -20 L-3 -15 H3 L10 -20 L11 -10Z','#F8AB53');
    oval(c,0,-9,12,8,crust);
    bunFace(c,0,-10,.19);
  }else if(kind==='croissant'){
    for(const d of [-1,1]){
      c.save(); c.scale(d,1);
      shape(c,'M5 -12 Q16 -12 13 -1 Q8 -6 5 -5Z',crust);
      oval(c,6,-10,4.5,6.4,crust,-.48);
      stroke(c,'M9 -7 L6 -12','#FFDA73',1.4);
      c.restore();
    }
    oval(c,0,-11,5.5,7,crust);
    oval(c,1,-14,2.5,1,'#FFF0B3');
  }else if(kind==='cake'){
    box(c,-11,-16,22,14,2,shade(c,-16,14,'#FFF9EA','#FFD3B2'));
    for(const dy of [-12,-7])box(c,-11,dy,22,2,1,'#F47C85');
    for(let j=-2;j<=2;j++)oval(c,j*4.2,-16,2.7,2.7,'#FFFEED');
    berry(c,2,-21,.68);
  }else if(kind==='macarons'){
    for(let j=0;j<3;j++){
      const color=['#AE8BE3','#65C7BB','#FF89A3'][j];
      const dx=j===1?-3:1, top=-7-j*6;
      box(c,dx-10,top,20,6,3,color);
      box(c,dx-10,top+3,20,1.5,.7,'#FFF5CF');
      oval(c,dx+2,top+1,4,.6,'#FFFFFFB0');
    }
  }else{
    shape(c,'M-10 -12 H10 L7 -2 H-7Z',shade(c,-12,10,'#9E4531','#E3964F'));
    for(const dx of [-5,0,5])stroke(c,'M'+dx+' -10 v6','#FFC28D',1.2);
    for(let i=0;i<3;i++)oval(c,0,-12-i*3,11-i*2.7,3.6,i%2?'#FFE4DE':'#FFFAE9');
    berry(c,0,-22,.52);
  }
  c.restore();
}

function displayCase(c) {
  c.save(); c.translate(96,0);
  box(c,-77,-99,154,98,[20,20,5,5],shade(c,-99,98,'#A45343','#E39961','#B0654A'));
  box(c,-73,-96,146,92,[18,18,3,3],'#FFE9B9');
  box(c,-69,-92,138,74,[15,15,2,2],shade(c,-92,74,'#8B4B49','#ED9B5A','#804240','#EB9863'));
  for (const x of [-49,-16,16,49]) {
    glow(c,x,-79,22,'#FFE289BC');
    oval(c,x,-88,4,1.7,'#FFF5B8');
  }
  const top=['croissant','roll','cat','croissant'];
  const bottom=['cake','macarons','cupcake','cake'];
  for(let i=0;i<4;i++){
    const x=-49.5+33*i;
    pastry(c,x,-59,top[i]);
    pastry(c,x,-24,bottom[i]);
  }
  for(const y of [-58,-23]){
    box(c,-70,y,140,6,1.5,gild(c,y,6));
    for(const x of [-50,-17,17,50])box(c,x-4,y,8,4,1,'#FFF4D6');
  }
  // Reflections stay inside the glass.
  c.save();
  c.beginPath(); c.roundRect(-69,-92,138,74,[15,15,2,2]); c.clip();
  box(c,-69,-92,138,74,0,shade(c,-92,74,'#FFECBE21','#FFFFFF09','#A0B5EA46'));
  for(const x of [-34,-17,44]){
    c.save(); c.translate(x,-92); c.transform(1,0,-.51,1,0,0);
    box(c,0,0,x===-17?4:12,74,0,'#FFFFFF38');
    c.restore();
  }
  c.restore();
  for(const x of [-33,33])box(c,x-1.25,-92,2.5,74,1,'#FFE2B4');
  box(c,-79,-20,158,5,2,gild(c,-20,5));
  box(c,-74,-15,148,12,2,'#A05449');
  for(const x of [-48,0,48]){
    box(c,x-22,-14,44,9,3,'#CD785B');
    heart(c,x,-10,3,'#FFDE86');
  }
  c.restore();
}

function doorway(c,x) {
  c.save(); c.translate(x,0);
  box(c,-36,-100,72,99,[36,36,1,1],'#99513F');
  box(c,-33,-97,66,96,[33,33,1,1],gild(c,-96,97));
  box(c,-30,-94,60,93,[30,30,2,2],shade(c,-94,94,'#57978E','#97D9BF','#478B86'));
  box(c,-23,-87,46,50,[24,24,4,4],'#FEE4A6');
  box(c,-20,-84,40,44,[21,21,2,2],shade(c,-84,44,'#985558','#FFB86C','#FFE4A6'));
  c.save();
  c.beginPath(); c.roundRect(-20,-84,40,44,[21,21,2,2]); c.clip();
  for(const d of [-1,1]){
    c.save(); c.scale(d,1);
    shape(c,'M1 -84 Q7 -71 20 -57 V-85Z','#FFEDBE');
    stroke(c,'M2 -83 L19 -61','#F09E7D',2);
    c.restore();
  }
  c.restore();
  box(c,-1,-84,2,16,1,'#FFF3C0');
  box(c,-15,-65,30,17,5,'#FFF5CF');
  heart(c,0,-57,6,'#EC8090');
  box(c,-22,-33,44,23,5,'#43817D');
  box(c,-20,-31,40,19,4,'#84C4AB');
  stroke(c,'M-17 -14 Q0 -20 17 -14','#F3D98A',1.2);
  oval(c,23,-39,5,6,'#996244');
  oval(c,22,-40,4,4,gild(c,-44,8));
  oval(c,23,-42,1.5,1.2,'#FFF0BB');
  box(c,-36,-7,72,7,2,shade(c,-7,7,'#FFE2AD','#B46758'));
  c.restore();
}

function lamp(c,x) {
  c.save(); c.translate(x,-90);
  glow(c,0,2,23,'#FFCD74B8');
  box(c,-1,-22,2,15,1,'#9D6542');
  shape(c,'M-9 -6 L0 -15 L9 -6 L6 9 H-6Z',gild(c,-15,24));
  shape(c,'M-6 -5 H6 L4 6 H-4Z',shade(c,-5,12,'#FFDC86','#FFFFDA'));
  box(c,-9,-7,18,2,1,'#BA7351');
  oval(c,0,10,2.6,2.6,'#F5B758');
  c.restore();
}

function menu(c) {
  c.save(); c.translate(13,-1); c.rotate(-.06);
  for(const d of [-1,1])box(c,d*14-2,-44,4,45,1,'#874C42');
  box(c,-19,-51,38,43,5,shade(c,-51,43,'#FBC287','#B06447'));
  box(c,-16,-48,32,37,3,'#45605D');
  stroke(c,'M-10 -43 H-6 M6 -43 H10 M-10 -21 H10 M-10 -17 H1','#FFE8C5',1.2);
  heart(c,0,-43,3,'#FFABB7');
  c.scale(.79,.79); pastry(c,0,-31,'croissant'); c.restore();
}

function bouquet(c,x) {
  c.save(); c.translate(x,0);
  for(let i=-4;i<=4;i++){
    c.save(); c.rotate(.25*i);
    oval(c,0,-29,4,13,shade(c,-42,23,'#BFE494','#338981'));
    c.restore();
  }
  for(const [dx,y,r] of [[-12,-23,6],[0,-34,7],[11,-25,8],[-4,-21,7],[6,-17,4]]){
    const blush=dx===-12||dx===6 ? '#F1AD73' : '#E36184';
    for(let j=0;j<6;j++){
      const a=j*TAU/6, px=dx+Math.cos(a)*r*.58, py=y+Math.sin(a)*r*.58;
      oval(c,px,py,r*.55,r*.51,shade(c,py-r*.5,r,'#FFF7DF',blush),a);
    }
    oval(c,dx,y,r*.54,blush);
    oval(c,dx+1,y-1,r*.24,r*.22,'#FFEDAC');
  }
  oval(c,0,0,16,1.5,'#74435940');
  shape(c,'M-16 -17 H16 L11 0 H-11Z',gradient(c,-16,0,32,0,['#9B5D4A','#EEA35F','#FFCE8C','#B97554']));
  box(c,-12,-2,24,2.2,1,gild(c,-2,2.2));
  box(c,-18,-18,36,5,2.5,gild(c,-18,5)); heart(c,0,-8,4,'#FFF0D9');
  c.restore();
}

export function drawBakery(c,p) {
  const w=BAKERY.baseWidth, sx=p.w/w;
  c.save(); c.translate(p.x,GY);
  c.scale(sx,1);
  c.save(); c.scale(1,BAKERY.facadeScale);
  c.lineJoin='round'; c.lineCap='round';
  box(c,11,-150,w-22,150,5,shade(c,-147,147,'#BC6454','#FFDBAA','#FFF0C9','#F3C28C'));
  for(const x of [11,w-24]){
    box(c,x,-141,13,140,3,gradient(c,x,0,13,0,['#A45345','#FFC788','#B96646']));
    for(const y of [-101,-29,-12])box(c,x-2,y,17,5,2,gild(c,y,5));
  }
  displayCase(c);
  doorway(c,(p.door-p.x)/sx);
  for(const x of [10,w-10])lamp(c,x);
  box(c,6,-132,w-12,40,0,shade(c,-132,40,'#6D304E90','#8D3E4700'));
  c.restore();
  brioche(c,w);
  c.scale(1,BAKERY.facadeScale);
  canopy(c,w);
  // The lip of the valance marks the step below the sloping fabric.
  const lip=-BAKERY.ledge/BAKERY.facadeScale;
  box(c,-4,lip,w+8,2,1,gild(c,lip,2));
  shopSign(c,p);
  menu(c);
  bouquet(c,w-1);
  c.restore();
}
