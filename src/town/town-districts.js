// Street landmarks. Coordinates are local to each stop's ground contact.
// The street cache holds the still layers. Only the sails, light and capsules move.
import { GY, DISTRICTS } from './layout.js';
import { cached } from './world.js';
import { tree, meadow } from './town-grove.js';
import { spray } from './roof-garden.js';
import { createGumball, drawGumballFrame, GUMBALL } from '../render/gumball.js';

const gold = '#E6AD63', cream = '#FFF3D8', lilac = '#9873C2';
function grad(c,y,h,...colors) {
  const g = c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
  return g;
}
function dot(c,x,y,r,color,h=r) {
  c.fillStyle=color;
  c.beginPath(); c.ellipse(x,y,r,h,0,0,2*Math.PI); c.fill();
}
function bar(c,x,y,w,h,r,color) {
  c.fillStyle=color;
  c.beginPath(); c.roundRect(x,y,w,h,r); c.fill();
}
function shape(c,path,fill,stroke,width=1) {
  const p = new Path2D(path);
  if (fill) { c.fillStyle=fill; c.fill(p); }
  if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p); }
}
function pair(c,draw) {
  for (const d of [-1,1]) {
    c.save(); c.scale(d,1); draw(d); c.restore();
  }
}
function jewel(c,x,y,r) {
  dot(c,x,y,r,gold);
  dot(c,x,y-1,r*.83,grad(c,y-r,r*2,'#FFFFDB','#FFD37C','#D48A62'));
  dot(c,x-r*.22,y-r*.42,r*.26,'#FFFDEB');
}
function shade(c,x,y,r) {
  dot(c,x,y,r,'#65356724',r*.074);
  dot(c,x,y,r*.81,'#65356722',r*.042);
}
function pickets(c,start,w,y=0) {
  for(const h of [13,35]) bar(c,start,y-h,w,6,2,'#DEC1C6');
  for(let x=start+5;x<start+w;x+=16) {
    bar(c,x,y-42,10,43,5,grad(c,y-42,43,'#FFFDF0','#F9DBDB','#DEB7CF'));
    dot(c,x+5,y-32,1.5,gold);
  }
}
function windowPane(c,x,y,w,h,color) {
  c.save(); c.translate(x,y);
  bar(c,-w/2-4,0,w+8,h+3,[w/2+4,w/2+4,3,3],cream);
  bar(c,-w/2,4,w,h-4,[w/2,w/2,2,2],grad(c,4,h,color,'#FFF6C2','#F8AA7B'));
  bar(c,-1.3,4,2.6,h,1,cream); bar(c,-w/2,h*.52,w,3,1,cream);
  bar(c,-w/2-6,h,w+12,5,2,gold); c.restore();
}

function cottage(c,mint) {
  const roof=mint?'#76BFBD':'#E68EA9', trim=mint?'#579DAD':'#BA6589';
  shade(c,0,1,113);
  bar(c,-89,-139,178,139,9,grad(c,-139,139,'#DFAD9B',mint?'#FFF7D8':'#FFF3EA',mint?'#FFDFB8':'#FFD4E1'));
  bar(c,-92,-12,184,12,5,trim);
  bar(c,49,-204,23,56,5,'#F2C398'); bar(c,46,-207,29,9,3,cream);
  shape(c,'M-104 -134 L0 -217 L104 -134 Z',grad(c,-217,83,roof,trim));
  c.save();
  c.clip(new Path2D('M-104 -134 L0 -217 L104 -134 Z'));
  for(let j=0;j<6;j++) for(let i=-7;i<=7;i++) {
    const x=i*17+8*(j%2), y=-141-13*j;
    dot(c,x,y,8.6,'#FFF9DA69',7); dot(c,x,y-2,8.6,roof,7);
  }
  c.restore();
  pair(c,()=>{
    shape(c,'M0 -218 L104 -134',null,cream,7);
    shape(c,'M0 -218 L104 -134',null,gold,2);
    windowPane(c,56,-102,29,46,mint?'#AADAFF':'#B5A4F0');
    bar(c,35,-53,42,13,5,roof); spray(c,55,-56,.78);
  });
  bar(c,-104,-137,208,7,3,cream);
  jewel(c,0,-166,19); dot(c,0,-166,15,cream); dot(c,0,-166,11,'#9EC7E8');
  bar(c,-1,-177,2,22,1,cream); bar(c,-11,-167,22,2,1,cream);
  bar(c,-28,-94,56,94,[28,28,0,0],cream);
  bar(c,-23,-89,46,89,[23,23,0,0],grad(c,-89,89,roof,trim));
  dot(c,0,-66,13,cream); dot(c,0,-66,10,'#FFE097');
  jewel(c,14,-33,3.5);
  bar(c,-34,-6,68,7,3,'#F4D0B9');
}

function village(c) {
  pickets(c,-190,380,-2);
  pair(c,d=>{
    meadow(c,111,1,123,41*d);
    c.translate(277,0); cottage(c,d>0);
    meadow(c,71,1,84,4*d); meadow(c,-63,1,62,7*d);
  });
}

function mill(c) {
  shade(c,0,2,91);
  shape(c,'M-40 -181 L40 -181 L70 0 H-70 Z',grad(c,-180,180,'#BF7F77','#FFF1C2','#F7C5A0'));
  shape(c,'M-57 -169 Q-42 -220 0 -239 Q42 -220 57 -169 Z',grad(c,-239,70,'#FEB187','#CF697B'));
  bar(c,-60,-174,120,9,4,cream); jewel(c,0,-239,5);
  windowPane(c,0,-126,26,38,'#7CBCCC');
  bar(c,-65,-78,130,7,3,'#CC8468');
  for(let i=-6;i<=6;i++) bar(c,i*10-1.5,-99,3,21,1.5,cream);
  bar(c,-66,-100,132,4,2,cream);
  windowPane(c,0,-63,34,60,'#89B0C0');
}
function sails(c,angle) {
  c.save(); c.translate(0,-173); c.rotate(angle);
  for(let i=0;i<4;i++) {
    c.rotate(Math.PI/2);
    shape(c,'M-2 -32 L-2 -119 L23 -111 L12 -46 Z',grad(c,-119,87,'#FFF8E2','#FFD684'),gold,1.5);
    for(let j=0;j<5;j++) bar(c,0,-106+j*13,20-j*2,2,1,'#E6A65E');
    bar(c,-4,-122,5,125,2,'#B38268');
  }
  jewel(c,0,0,14); dot(c,0,0,7,'#DA749C'); c.restore();
}
function field(c) {
  pickets(c,-240,480);
  c.save(); c.translate(-105,0); mill(c); c.restore();
  for(let i=-2;i<=2;i++) meadow(c,i*104,2,108,5+i);
  for(let i=0;i<19;i++) {
    const x=67+i*9.2, y=-34+13*Math.sin(i*2.6);
    bar(c,x-1,y,2,-y,1,'#64987D');
    c.save(); c.translate(x,y); c.rotate(.32*Math.sin(i));
    shape(c,'M-6 -7 Q-6 8 0 6 Q6 6 6 -7 L2 -3 L0 -9 L-2 -3 Z',['#FFF0AD','#FF96B0','#F9D4FF'][i%3]);
    c.restore();
  }
}

function lantern(c,x,y) {
  bar(c,x-1,y-23,2,20,1,gold);
  dot(c,x,y,8,grad(c,y-11,22,'#FFEBAF','#FFFCDD','#FF9C77'),11);
  for (const s of [-10,9]) bar(c,x-6,y+s,12,3,1,gold);
  jewel(c,x,y+16,2.8);
}

function dome(c,garden) {
  const w=garden?136:157, h=garden?113:77, y=garden?-129:-140;
  const trim=garden?'#B97897':'#5E93B8';
  shade(c,0,0,w+14);
  pair(c,()=>{
    const x=w-27;
    bar(c,x-7,y,14,-y,5,grad(c,y,-y,'#CC9E9F','#FFF6EA','#F4DFD9','#CE9EB8'));
    for(const a of [y+14,-17]) bar(c,x-11,a,22,13,5,gold);
    bar(c,x-13,-9,26,10,3,cream);
    shape(c,'M0 -122 Q68 -75 '+x+' -124',null,gold,2);
    for(let i=1;i<6;i++) dot(c,x*i/6,-122+91*i/6*(1-i/6),3,i%2?'#FFFDE8':'#FFC3CF');
    if(!garden) lantern(c,96,-92);
  });
  lantern(c,0,-77);
  c.save(); c.translate(0,y);
  if(garden) {
    bar(c,-116,0,232,-y-7,1,grad(c,0,-y,'#79BACA88','#F2FFFF33','#9EDBD9B3'));
    pair(c,()=>{
      for(const x of [44,83]) bar(c,x,0,3,-y-9,1,cream);
      shape(c,'M-107 0 L-78 0 L-117 80 L-117 19 Z','#FFFFFF50');
    });
  }
  c.beginPath(); c.ellipse(0,0,w,h,0,Math.PI,2*Math.PI); c.closePath();
  c.fillStyle=garden?grad(c,-h,h,'#FFF9DF','#AFEBDCBA','#99CCEDAD'):
    grad(c,-h,h,'#BAF7E7','#66C6C8','#508EAF');
  c.fill(); c.strokeStyle=gold; c.lineWidth=3; c.stroke();
  for(let i=1;i<=3;i++) {
    c.beginPath(); c.ellipse(0,0,w*i/4,h,0,Math.PI,2*Math.PI);
    c.strokeStyle=cream; c.lineWidth=2.5; c.stroke();
  }
  shape(c,'M0 '+(-h)+' V0',null,cream,3);
  for(let j=-6;j<6;j++) {
    const x=w*(j+.5)/6;
    dot(c,x,2,w/12,j%2?cream:garden?'#FFAFC2':'#8FE0D1',13);
    jewel(c,x,13,2.7);
  }
  bar(c,-w-4,-5,w*2+8,10,5,grad(c,-5,10,'#FFFCDC',gold,trim));
  jewel(c,0,-h-4,9); jewel(c,0,-h-18,4);
  c.restore();
  bar(c,-w,-9,w*2,11,5,grad(c,-9,11,cream,gold,trim));
}

function lakeside(c) {
  dot(c,0,-16,363,'#C3B3BE',27);
  dot(c,0,-18,363,cream,26);
  dot(c,0,-18,355,grad(c,-44,52,'#68A4AD','#88E0DC','#83BBE3'),23);
  pair(c,d=>{
    for(let i=0;i<16;i++) bar(c,163+175*(.5+.5*Math.sin(i*5)),-19+11*Math.cos(i*2),12,1.5,.75,'#ECFFFFAD');
    for(let i=0;i<3;i++) {
      const x=186+i*71,y=-15+6*Math.cos(i*2+d);
      dot(c,x,y,19,'#589D8D',5);
      dot(c,x+4,y-2,16,'#92CB82',4);
      for(let j=-2;j<=2;j++) {
        c.save(); c.translate(x,y-2); c.rotate(j*.56);
        dot(c,0,-6,4,grad(c,-13,13,cream,j%2?'#FF8DAE':'#FFC0D6'),7);
        c.restore();
      }
    }
    meadow(c,352,-1,96,d*10);
    shape(c,'M293 -32 Q300 -66 311 -70 M272 -34 Q274 -59 264 -67 M285 -36 V-78',null,'#6D9F6C',2.5);
    for(const [x,y] of [[311,-73],[264,-69],[285,-81]]) bar(c,x-3,y-6,6,15,3,'#BD7C55');
  });
  dome(c,false);
  pair(c,d=>spray(c,129,-17,1.1,d));
}
function conservatory(c) {
  pair(c,d=>{
    pickets(c,142,190);
    for(let j=0;j<2;j++){
      const x=210+82*j, h=98-19*j;
      c.save(); c.translate(x,0);
      bar(c,-32,-h,64,h+2,[32,32,0,0],'#6CAA91');
      bar(c,-26,-h+8,52,h-8,[26,26,0,0],'#8AC29B');
      for(let i=0;i<6;i++) spray(c,17*Math.sin(i*4.8),-h+14+i*13,.74,Math.cos(i)>0?1:-1);
      c.restore();
    }
    meadow(c,281,0,129,72*d); meadow(c,194,1,92,20*d);
  });
  dome(c,true);
  pair(c,d=>{
    shape(c,'M105 -16 C142 -68 79 -70 115 -128',null,'#80AF79',4);
    for(let i=0;i<4;i++) spray(c,107+8*Math.sin(i*2),-30-i*31,i%2?.82:1.05,d);
    spray(c,84,-17,1.35,d);
  });
  spray(c,0,-238,1.24);
}

function woodland(c) {
  tree(c,-211,-144,88,true,0,true);
  tree(c,176,-139,83,false,0);
  pair(c,d=>{
    shade(c,185,1,97);
    meadow(c,202,-2,133,17*d); meadow(c,113,0,92,21*d);
    for(let i=0;i<3;i++){
      c.save(); c.translate(69+16*i,-1);
      const s=i===1?1:.67; c.scale(s,s);
      bar(c,-5,-21,10,22,5,cream);
      shape(c,'M-16 -16 Q-13 -35 0 -35 Q13 -35 16 -16 Q0 -11 -16 -16',grad(c,-35,19,'#FFCCC1',i%2?'#DA7291':lilac));
      dot(c,-5,-27,3,cream); dot(c,6,-23,2,cream);
      c.restore();
    }
  });
  shape(c,'M-209 -162 Q-15 -63 179 -141',null,'#B78970',2);
  for(let i=1;i<=7;i++){
    const u=i/8;
    const x=-209+388*u,y=-162+198*u-177*u*u;
    if(i%2) lantern(c,x,y+22);
    else jewel(c,x,y,4);
  }
}

function bow(c,x,y,s) {
  c.save(); c.translate(x,y); c.scale(s,s);
  pair(c,()=>{
    shape(c,'M0 1 L13 24 L16 17 L23 19 L10 -2 Z','#DC649D');
    shape(c,'M0 -4 C42 -36 41 18 17 11 L0 5 Z',grad(c,-14,28,'#FFECF0','#FE97BE','#DA518C'),cream,1.4);
    dot(c,20,-6,5,'#FFF9F299',2.7);
  });
  jewel(c,0,0,9); dot(c,0,0,6,'#F184A3');
  c.restore();
}
// The two seats are drawn with the alcoves, at the street bench's normal height.
function settee(c,blue) {
  shade(c,0,1,52);
  const velvet = blue ? '#A192DE' : '#EA88B2';
  const edge = blue ? '#7765B5' : '#C3548C';
  const silk = grad(c,-50,31,cream,velvet,edge);
  bar(c,-42,-50,84,34,14,grad(c,-50,34,'#FFE899',gold));
  bar(c,-39,-47,78,31,12,silk);
  for(let i=-2;i<=2;i++) dot(c,i*13,-38,1.9,cream);
  pair(c,()=>{
    shape(c,'M36 -17 Q44 -6 39 -3 Q35 0 33 -4',null,gold,4);
    jewel(c,36,-3,2.6);
  });
  bar(c,-44,-21,88,9,4,gold);
  bar(c,-43,-26,86,11,5.5,grad(c,-26,11,'#FFF3FA',velvet,edge));
  pair(c,()=>{
    bar(c,36,-32,10,18,5,edge);
    jewel(c,41,-29,6);
  });
}
function boutique(c) {
  shade(c,0,2,154);
  pair(c,d=>{
    // Little display niches on either side of the machine.
    c.save(); c.translate(218,0);
    bar(c,-61,-150,122,149,[61,61,9,9],grad(c,-150,149,'#FAC972',cream,'#CD8A65'));
    bar(c,-56,-145,112,140,[56,56,7,7],grad(c,-145,140,'#8765BC','#DFC3FF','#FDE7FA'));
    bar(c,-52,-141,104,128,[52,52,4,4],grad(c,-141,128,'#AC86D2','#F1D7FF','#FFE9F7'));
    bar(c,-1,-141,2,21,1,cream);
    shape(c,'M-6 -114 C-8 -124 8 -124 6 -115 Q5 -112 0 -109 L0 -105 L-30 -90 Q-34 -86 -27 -86 H27 Q34 -86 30 -90 L0 -105',null,cream,3.2);
    shape(c,'M-13 -98 Q0 -85 13 -98 L22 -94 L13 -83 Q11 -79 29 -64 Q0 -52 -29 -64 Q-11 -79 -13 -83 L-22 -94 Z',
      grad(c,-99,42,cream,d>0?'#7CBBEF':'#FF91BE',d>0?'#9479CF':'#DA6AA2'),cream,1.5);
    bar(c,-14,-83,28,4,2,cream); jewel(c,0,-81,3);
    bow(c,0,-148,.71);
    spray(c,56,-27,1.25,d); meadow(c,82,0,80,12*d);
    settee(c,d>0);
    c.restore();
    shape(c,'M77 -269 Q132 -174 219 -171',null,gold,2.5);
    for(let i=1;i<=6;i++){
      const u=i/7, x=77+110*u+32*u*u, y=-269+190*u-92*u*u;
      bar(c,x-1,y,2,11,1,gold);
      dot(c,x,y+12,5,i%2?'#FFBFD8':'#FFFFCA');
    }
    bar(c,99,-237,10,236,5,grad(c,-237,236,'#F4BA68',cream,'#F7C6CD',gold));
    jewel(c,104,-239,9); spray(c,104,-175,1.12,d);
    meadow(c,118,0,88,2*d);
  });
  bar(c,-111,-292,222,40,20,grad(c,-292,40,'#FFF8C1',gold,'#BA7F56'));
  bar(c,-107,-289,214,34,17,grad(c,-289,34,'#FFBAD9','#E076A5','#BF649B'));
  c.font='bold 19px "Mali", "Noto Sans Thai", sans-serif';
  c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#FFF9EB';
  c.fillText('กาช่าเสื้อผ้า',0,-270,151);
  pair(c,()=>{ jewel(c,90,-272,5); spray(c,91,-252,.7); });
  bow(c,0,-294,.74);
  bar(c,-118,-10,236,14,7,grad(c,-10,14,cream,gold,'#AC6295'));
  bar(c,-103,-16,206,9,4,grad(c,-16,9,'#FFE1E8','#EC89B5'));
}

// Build the same layered artwork as the wardrobe once, when it first comes into view.
let machine;
function cabinet(c,t) {
  machine ??= createGumball(1.25);
  c.save(); c.scale(.625,.625); c.translate(-GUMBALL.W/2,-398);
  drawGumballFrame(c,machine,t/60);
  c.restore();
}

// Lantern and display light is applied after dusk tint, before the player.
// Reuse the cached light sprites and the town lighting setting.
const pearl='255,245,181', amber='255,173,91', pink='255,154,198';
function lightLantern(c,x,y,a,glow) {
  glow(c,x,y,31,39,amber,.64*a);
  glow(c,x,y,9,13,pearl,.97*a);
}
export function drawDistrictLights(c,camX,vw,t,a,level,glow) {
  for(const {id,x} of DISTRICTS) {
    const {r}=art[id];
    if (x+r<camX || x-r>camX+vw) continue;
    c.save(); c.translate(x,GY);
    const spill = a*(.25+.24*level);
    if(id==='grove') {
      for(let i=1;i<=7;i+=2) {
        const u=i/8;
        lightLantern(c,-209+388*u,-140+198*u-177*u*u,a,glow);
      }
      if(level) {
        c.globalCompositeOperation='lighter';
        for(let i=0;i<16;i++) {
          const dx=246*Math.sin(3.65*i)+10*Math.sin(t*.018+i);
          const y=-70+48*Math.cos(7.8*i)+8*Math.sin(t*.031+i);
          const flash=a*(.52+.46*Math.sin(t*.047+5*i));
          glow(c,dx,y,9,9,'208,255,128',flash*.65);
          glow(c,dx,y,2.7,2.7,pearl,flash);
        }
      }
    } else if(id==='gacha') {
      glow(c,0,-274,118,46,pink,.39*spill);
      glow(c,0,-157,141,151,pink,.33*spill);
      if(level) glow(c,0,12,153,29,pink,.7*spill);
      for(const d of [-1,1]) {
        glow(c,d*218,-87,59,64,pearl,.54*spill);
        for(let i=1;i<=6;i++) {
          const u=i/7, dx=d*(77+110*u+32*u*u), y=-257+190*u-92*u*u;
          const color=i%2?pink:pearl;
          glow(c,dx,y,6,6,color,a);
          if(level) glow(c,dx,y,21,21,color,.86*spill);
        }
      }
    } else if(id==='pastel') {
      for(const center of [-277,277]) {
        glow(c,center,-166,20,20,pearl,.84*spill);
        for(const dx of [-56,56]) glow(c,center+dx,-76,33,47,amber,.91*spill);
      }
    } else if(id==='mill') {
      glow(c,-105,-57,59,104,amber,.65*spill);
    } else {
      lightLantern(c,0,-77,a,glow);
      if(id==='quay') {
        lightLantern(c,-96,-92,a,glow); lightLantern(c,96,-92,a,glow);
        if(level) glow(c,0,-15,308,24,'119,248,255',.38*spill);
      }
    }
    c.restore();
  }
}

const art = {
  pastel:{draw:village,r:407,h:231},
  mill:{draw:field,r:273,h:253},
  quay:{draw:lakeside,r:416,h:248},
  roses:{draw:conservatory,r:366,h:274},
  gacha:{draw:boutique,r:355,h:314},
  grove:{draw:woodland,r:372,h:295},
};
export function drawDistricts(c,camX,vw,t) {

  for(const {id,x} of DISTRICTS) {
    const {draw,r,h}=art[id];
    if (x+r<camX || x-r>camX+vw) continue;
    c.save(); c.translate(x,GY);
    cached(c,'district:'+id,-r,-h,r*2,h+15,cc=>{
      cc.lineJoin='round'; cc.lineCap='round'; draw(cc);
    },1.6);
    if(id==='mill') { c.save(); c.translate(-105,0); sails(c,t*.005); c.restore(); }
    if(id==='gacha') cabinet(c,t);
    c.restore();
  }
}

// Compact, recognisable silhouettes for the boat itinerary.
export function drawDistrictIcon(c,id,x,y) {
  c.save(); c.translate(x,y); c.scale(.29,.29);
  c.lineCap='round'; c.lineJoin='round';
  switch(id) {
    case 'pastel': cottage(c,false); break;
    case 'quay': dome(c,false); break;
    case 'roses': dome(c,true); break;
    case 'mill': mill(c); sails(c,.6); break;
    case 'grove': tree(c,0,-125,96,true,0,true); break;
    case 'gacha': cabinet(c,0); break;
  }
  c.restore();
}
