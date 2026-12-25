// Street landmarks. Coordinates are local to each stop's ground contact.
// The street cache holds the still layers. Only the sails, light and capsules move.
import { GY, DISTRICTS } from './layout.js';
import { cached } from './world.js';
import { meadow } from './town-grove.js';
import { drawPlayland, drawPlaylandLights } from './playland/rides.js';
import { drawCandyShop, drawCandyLights } from './candy/stall.js';
import { condoBack, condoFront, condoNear } from './playland/art-condo.js';
import { drawPatio, drawCafeIcon, BULBS, PATIO_R } from './cafe/table-art.js';
import { TABLES } from './cafe/rules.js';
import { drawBrewStill, drawBrewLive, drawBrewLights, drawBrewIcon } from './potion/art.js';
import { drawWindmill, drawMillLights, drawMillIcon } from './town-windmill.js';
import { drawPicnicGround, drawPicnicLights, drawPicnicMini } from './picnic/scene.js';
import { drawRosePavilion, drawRoseLights, drawRoseMini } from './rose-pavilion.js';
import { drawGrove, drawGroveLights, drawGroveMini } from './grove/index.js';

const gold = '#E6AD63';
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
export function pickets(c,start,w,y=0) {
  for(const h of [13,35]) bar(c,start,y-h,w,6,2,'#DEC1C6');
  for(let x=start+5;x<start+w;x+=16) {
    bar(c,x,y-42,10,43,5,grad(c,y-42,43,'#FFFDF0','#F9DBDB','#DEB7CF'));
    dot(c,x+5,y-32,1.5,gold);
  }
}
/** ทิวลิปหนึ่งดอก: y = ระดับดอก (ก้านลงถึงพื้น 0) */
export function tulip(c,x,y,i) {
  bar(c,x-1,y,2,-y,1,'#64987D');
  c.save(); c.translate(x,y); c.rotate(.32*Math.sin(i));
  shape(c,'M-6 -7 Q-6 8 0 6 Q6 6 6 -7 L2 -3 L0 -9 L-2 -3 Z',['#FFF0AD','#FF96B0','#F9D4FF'][i%3]);
  c.restore();
}
// ทุ่งดอกไม้รอบกังหัน (ตัวกังหันอยู่ใน town-windmill.js): รั้ว + ทิวลิปสองข้าง · x วัดจากกลางหอ
function field(c) {
  pickets(c,-214,112); pickets(c,102,192);
  for(const [x0,n] of [[-208,10],[128,18]]) for(let i=0;i<n;i++) {
    tulip(c,x0+i*9.2,-34+13*Math.sin(i*2.6+x0),i);
  }
  for(const [x,n] of [[-172,5],[150,7],[250,6]]) meadow(c,x,2,108,n);
}

// Lantern and display light is applied after dusk tint, before the player.
// Reuse the cached light sprites and the town lighting setting.
const pearl='255,245,181', amber='255,173,91', pink='255,154,198';
function lightLantern(c,x,y,a,glow) {
  glow(c,x,y,31,39,amber,.64*a);
  glow(c,x,y,9,13,pearl,.97*a);
}
export function drawDistrictLights(c,camX,vw,t,a,level,glow) {
  c.save(); drawCandyLights(c,camX,vw,t,a,glow); c.restore();   // glow ทิ้งค่าความโปร่งใสไว้ ต้องคืนก่อนวาดตัวละคร
  for(const {id,x} of DISTRICTS) {
    const {r}=art[id];
    if (!apart.has(id) && (x+r<camX || x-r>camX+vw)) continue;
    c.save(); c.translate(x,GY);
    const spill = a*(.25+.24*level);
    if(id==='grove') {
      drawGroveLights(c,t,a,level,glow);
    } else if(id==='playland') {
      c.translate(-x,-GY); drawPlaylandLights(c,camX,vw,t,a,level,glow);
    } else if(id==='pastel') {
      // ลานอาหาร: ไฟราวลูกกลม + แสงอุ่นใต้ร่มแต่ละโต๊ะ
      BULBS.forEach(([dx,y],i) => {
        const blink=a*(.84+.16*Math.sin(t*.05+i*1.9));
        glow(c,dx,y+7,7,8,i%3?pearl:pink,blink);
        if(level) glow(c,dx,y+7,24,24,i%3?amber:pink,.62*blink*(.4+.2*level));
      });
      for(const dx of TABLES.map((q)=>q.x-TABLES[1].x)) {
        glow(c,dx,-86,126,70,amber,.8*spill);
        if(level) glow(c,dx,8,142,20,amber,.85*spill);
      }
    } else if(id==='brew') {
      c.translate(-x,-GY); drawBrewLights(c,camX,vw,t,a,level,glow);
    } else if(id==='mill') {
      drawMillLights(c,t,a,level,glow);
    } else if(id==='picnic') {
      c.translate(-x,-GY); drawPicnicLights(c,camX,vw,t,a,level,glow);
    } else if(id==='roses') {
      drawRoseLights(c,t,a,level,glow);
    } else lightLantern(c,0,-77,a,glow);
    c.restore();
  }
}

const art = {
  pastel:{draw:drawPatio,r:PATIO_R,h:240},
  brew:{r:480},   // ลานน้ำยาวิเศษ: หม้อแคชทีละใบเอง (potion/art.js)
  mill:{draw:field,r:300,h:80},
  picnic:{r:1010},   // ลานปิกนิก: ชั้นพื้นวาดตรงนี้ ชั้นอื่นอยู่ในลำดับของ main.js (picnic/index.js)
  roses:{r:392},   // ศาลาแก้วกุหลาบ: แคชทีละชิ้นเอง (rose-pavilion.js)
  playland:{r:2360},   // ลานเครื่องเล่น + สายไฟหน้าร้านของเล่น: แคชทีละชิ้นเอง (playland/rides.js)
  grove:{r:360},   // ป่าหิ่งห้อย: ต้นไม้ไหวทีละพุ่ม อบภาพเอง (grove/index.js)
};
const apart = new Set(['brew','playland']);   // ของในโซนวางแยกกันได้: แต่ละชิ้นเช็คจอเอง
export function drawDistricts(c,camX,vw,t) {
  drawCandyShop(c,camX,vw,t);   // ร้านสายไหม & ลูกโป่ง (candy/) ข้างลานเครื่องเล่น

  for(const {id,x} of DISTRICTS) {
    if(id==='picnic') { drawPicnicGround(c,camX,vw,t); continue; }   // อยู่นอกจอ = ทยอยเตรียมภาพรอไว้
    if(id==='roses') { drawRosePavilion(c,camX,vw,t); continue; }
    if(id==='playland') { drawPlayland(c,camX,vw,t); continue; }
    if(id==='grove') { drawGrove(c,camX,vw,t); continue; }
    if(id==='brew') { drawBrewStill(c,camX,vw); drawBrewLive(c,camX,vw,t); continue; }
    const {draw,r,h}=art[id];
    if (x+r<camX || x-r>camX+vw) { if(id==='mill') drawWindmill(c,camX,vw,t); continue; }   // กังหัน: เตรียมภาพรอไว้ก่อนเข้าจอ
    c.save(); c.translate(x,GY);
    cached(c,'district:'+id,-r,-h,r*2,h+15,cc=>{
      cc.lineJoin='round'; cc.lineCap='round'; draw(cc);
    },1.6);
    c.restore();
    if(id==='mill') drawWindmill(c,camX,vw,t);
  }
}

// Compact, recognisable silhouettes for the boat itinerary.
export function drawDistrictIcon(c,id,x,y) {
  c.save(); c.translate(x,y); c.scale(.29,.29);
  c.lineCap='round'; c.lineJoin='round';
  switch(id) {
    case 'pastel': drawCafeIcon(c); break;
    case 'brew': drawBrewIcon(c); break;
    case 'picnic': drawPicnicMini(c); break;
    case 'roses': c.scale(.62,.62); drawRoseMini(c); break;
    case 'mill': drawMillIcon(c,.53); break;
    case 'grove': c.scale(.62,.62); drawGroveMini(c); break;
    case 'playland': c.scale(.36,.36); c.translate(-790,-555); condoBack(c); condoFront(c); condoNear(c); break;
  }
  c.restore();
}
