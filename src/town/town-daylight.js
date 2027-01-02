// Outdoor light for the town. Coordinates for the sky are in screen space,
// the lamps, their pools on the paving and the shopfronts are in world space.
import { H, RESTO, CARE, UPG, TOY, PIER, GY, ROAD_B, LAMPS, lampArt, REALM, SALA, DECK_Y, FOUNT, FOUNTAIN_X, PLACES, placeById } from './layout.js';
import { sky, mix3, drawMoonPhase } from './castle-sky.js';
import { drawRoofStars } from './roof-stars.js';
import { drawDistrictLights } from './town-districts.js';
import { drawCastleWindowsAt } from './castle.js';
import { drawRestaurantNight, restaurantGlows } from './town-restaurant.js';
import { drawCareNight, careGlows, CARE_LANTERNS } from './town-care.js';
import { upgradeDoor, drawUpgradeNight } from './town-upgrade.js';
import { toyDoor, drawToyNight } from './town-toy.js';
import { drawExchangeNight, exchangeGlows, exchangeLamps } from './town-exchange.js';
import { litLamp } from './street-lamps.js';
import { drawPierNight } from './town-pier.js';
import { PICNIC_LIGHTS } from './picnic/scene.js';
import { ROSE_LIGHTS } from './rose-pavilion.js';
import { GROVE_LIGHTS } from './grove/index.js';
import { FESTOON_LIGHTS } from './playland/art-lights.js';
import { DECOR_LIGHTS } from './plan/decor.js';
import { drawArchNight } from './play.js';

const bakery = placeById('food'), castle = placeById('castle'), care = placeById('care'), upgrade = placeById('home'), toyshop = placeById('toy'), xshop = placeById('exchange');
const foodAt = (x,y) => [bakery.door+(x-RESTO.ox)*RESTO.k, GY+(y-RESTO.oy)*RESTO.k];   // พิกัดในภาพร้านอาหารเหมียว → โลก
const careAt = (x,y) => [care.door+(x-CARE.ox)*CARE.k, GY+(y-CARE.oy)*CARE.k];   // พิกัดในภาพร้านดูแลเหมียว → โลก
const upAt = (x,y) => [upgrade.door+(x-UPG.ox)*UPG.k, GY+(y-UPG.oy)*UPG.k];      // พิกัดในภาพร้านอัปเกรดอุปกรณ์ → โลก
const toyAt = (x,y) => [toyshop.door+(x-TOY.ox)*TOY.k, GY+(y-TOY.oy)*TOY.k];      // พิกัดในภาพร้านของเล่น → โลก
const fountain = FOUNTAIN_X ?? -1e6;   // ซ่อนอยู่ = นอกจอเสมอ
const lamps = [
  ...LAMPS.map(([x,k,dir=1]) => { const a=lampArt(k); return {x:x+a.arm*dir, post:x, y:GY-a.glow, r:78, w:.96, kind:k, dir}; }),   // post = โคนเสา (หัวโคมที่ยื่นไม่ตรงเสา)
  ...REALM.lanterns.map(x => ({x,y:GY-142,r:95,w:1})),
  ...[-1,1].map(d => ({x:SALA.cx+d*SALA.lamp[0],y:SALA.eave+SALA.lamp[1],r:72,w:.86,floor:DECK_Y})),
  // โคมผนังข้างประตูร้านอาหารเหมียว
  ...[684,1075].map(a => { const [x,y]=foodAt(a,533); return {x, y, r:46, w:.62}; }),
  // โคมม่วงข้างประตูร้านดูแลเหมียว
  ...CARE_LANTERNS.map(q => { const [x,y]=careAt(...q); return {x, y, r:46, w:.62}; }),
  // ดาวเรืองแสงข้างประตูร้านของเล่น
  ...[832,1234].map(a => { const [x,y]=toyAt(a,530); return {x, y, r:46, w:.62}; }),
  // โคมทองข้างเสาซุ้มแลกของ
  ...exchangeLamps(xshop).map(q => ({...q, r:46, w:.62})),
  // ไฟทองข้างประตูร้านอัปเกรดอุปกรณ์
  ...[895,1198].map(a => { const [x,y]=upAt(a,511-36); return {x, y, r:46, w:.62}; }),
  // โคมของของตกแต่งที่วางจากหน้าจัดเมือง
  ...DECOR_LIGHTS,
];
// ท่าเรือ (town-pier.js): โคมทองกลางซุ้ม + ไฟฝังฝ้าสามดวง — ใช้ทาแสงขอบตัวน้อง · ภาพดวงไฟวาดใน drawPierNight
const piers = PLACES.filter((p) => p.kind === 'pier');
const pierLights = piers.flatMap((p) => [[886,470,96],[418,441,58],[1306,441,58],[1522,441,58]].map(([a,b,r]) => ({x:p.door+(a-PIER.ox)*PIER.k, y:GY+(b-PIER.oy)*PIER.k, r, w:.85})));

let state;
export function townLight(vw) {
  const S = sky();
  if (state?.env.S === S && state.vw === vw) return state;
  const sunX = vw * (.08 + .84 * S.sunU);
  const sunY = 47 + 84 * (1 - Math.sin(Math.PI * S.sunU));
  const moonX = vw * S.moonPos.x, moonY = S.moonPos.y - 14;
  const pt = S.night > .5 ? [moonX,moonY] : [sunX,sunY];
  // Use the rooftop's inexpensive tint pass. The sky itself stays above
  // the skyline when the camera rises, so its light source stays there too.
  state = {vw, sunX, sunY, moonX, moonY, lights:[...lamps, ...pierLights, ...PICNIC_LIGHTS, ...ROSE_LIGHTS, ...GROVE_LIGHTS, ...FESTOON_LIGHTS], roof:true, env:{S,pt}};
  return state;
}

const halos = new Map();
/** ดวงไฟของโคมที่วาดหลังม่านกลางคืน (ของตกแต่งหน้าทางเดิน) */
export function lampSpark(c,L,t,x,y,w=1) { const S = L.env.S, i = (S.night+.55*S.dusk)*w*(.95+.05*Math.sin(t*.05+x*.01)); glow(c,x,y,21,25,amber,.87*i); glow(c,x,y,8,11,pearl,i); }
export { glow as lampGlow };   // หน้าจัดเมืองใช้ดวงไฟแบบเดียวกัน
function glow(c,x,y,w,h,rgb,alpha) {
  if (alpha < .004) return;
  let cv = halos.get(rgb);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), fill = g.createRadialGradient(64,64,0,64,64,64);
    for (const [p,a] of [[0,1],[.18,.79],[.43,.39],[.73,.09],[1,0]])
      fill.addColorStop(p,'rgba('+rgb+','+a+')');
    g.fillStyle = fill; g.fillRect(0,0,128,128);
    halos.set(rgb,cv);
  }
  c.globalAlpha = alpha;
  c.drawImage(cv,x-w,y-h,2*w,2*h);
}
const pearl = '255,247,208', amber = '255,178,88', lunar = '159,207,255';

export function drawTownSky(c,camX,vw,t,L,disc=true) {   // disc=false: ดวงอาทิตย์แบบใหม่วาดเอง (town-sun.js)
  const {sunX,sunY,moonX,moonY,env:{S}} = L;
  const stars = S.night + .36*S.dusk;
  c.save();
  if(stars>.01) {
    c.translate(-camX,0);
    drawRoofStars(c,camX,vw,t,stars,moonX,moonY);
    c.translate(camX,0);
    glow(c,moonX,moonY,97,97,lunar,.37*stars);
    glow(c,moonX,moonY,38,38,pearl,.3*stars);
    c.globalAlpha = S.night + .52*S.dusk;
    drawMoonPhase(c,moonX,moonY,21,S.moon,'#FFF3DA',true,.22);
  }
  if(disc && S.night<1) {
    const a = 1-S.night;
    glow(c,sunX,sunY,215,153,amber,.59*S.dusk);
    glow(c,sunX,sunY,105,105,pearl,.82*a);
    c.globalAlpha=.93*a; c.fillStyle='#FFFBDD';
    c.beginPath(); c.arc(sunX,sunY,18,0,Math.PI*2); c.fill();
  }
  c.restore();
}

// A shallow bounce of skylight on the polished street, before objects and bridges.
export function streetSheen(c,camX,L,level) {
  if(!level) return;
  const {sunX,moonX,env:{S}} = L;
  const k = .55 + .15*level;
  c.save();
  // Low sun casts long shadows from the posts across the slabs.
  if (S.night < 1) {
    c.globalAlpha = k*(.14*S.day+.24*S.dusk);
    c.fillStyle='#704172';
    const dx = (1-2*S.sunU)*(26+40*S.dusk);
    for (const lamp of lamps) {
      if(lamp.r<75 || lamp.x<camX-85 || lamp.x>camX+L.vw+85) continue;
      c.save();
      c.translate(lamp.post ?? lamp.x,GY);
      c.transform(1,0,dx/32,1,0,0);
      c.beginPath(); c.roundRect(-2.4,0,4.8,28,2); c.roundRect(-8,27,16,6,3); c.fill();
      c.restore();
    }
  }
  glow(c,camX+sunX,GY+26,215,31,pearl,k*(.42*S.day+.69*S.dusk));
  glow(c,camX+moonX,GY+26,171,29,lunar,k*.78*S.night);
  c.restore();
}

// Keep a single gradient for the current sky, including when lighting FX are off.
// Grade scenery before drawing the player, interaction labels and chat.
/** สีม่านแสงแถวแม่น้ำหน้าเมือง (ไว้ทาตัวเรือที่วาดหลังม่าน) · null = กลางวัน */
export function riverShade({env:{S}}) {
  if (S.night+S.dusk<.01) return null;
  const q = v => Math.round(v/4)*4, [r,g,b] = mix3(S,'#F6C1C1',S.am?'#BD79AC':'#B24967','#171653').match(/[\d.]+/g).map(v => q(+v));
  return `rgba(${r},${g},${b},${(.165*S.dusk+.38*S.night).toFixed(2)})`;
}
const veils = new WeakMap();   // ผ้าใบ → ม่านแสงล่าสุด (ฉากหลัก + ผืนแยกของโต๊ะอาหาร)
/** ม่านแสงเย็น/กลางคืนอย่างเดียว (ไม่มีดวงไฟ) — c อยู่ในพิกัดโลก · คืน false = กลางวัน ไม่ต้องทา */
export function townVeil(c,camX,camY,vw,L) {
  const S = L.env.S, n = S.night, d = S.dusk;
  if(n+d<.001) return false;
  if(!c) return true;
  let veil = veils.get(c);
  c.save();
  c.translate(camX,-camY);
  const y = Math.round(camY * .1);
  if (veil?.S !== S || veil.y !== y) {
    const fill = c.createLinearGradient(0,y,0,H+y);
    const tone = mix3(S,'#F6C1C1',S.am?'#BD79AC':'#B24967','#171653');
    // Transparent at the stars, denser over the valley and cooler on the street.
    for (const [stop,daybreak,dark] of [[0,.025,.02],[.19,.08,.18],[.4,.19,.52],[.65,.21,.45],[.79,.17,.36],[.9,.14,.31],[1,.19,.45]]) {
      fill.addColorStop(stop,tone.replace('rgb(','rgba(').replace(')',','+(daybreak*d+dark*n)+')'));
    }
    veils.set(c, veil = {S,y,fill});
  }
  c.fillStyle = veil.fill; c.fillRect(0,0,vw,H);
  c.restore();
  return true;
}
/** มุมซูมซุ้มแลกของ (booth-view.js): ไฟกลางคืนของซุ้มอย่างเดียว */
export function boothLights(c,L,t,level) {
  const {night:n,dusk:d} = L.env.S;
  if(n+d<.001) return;
  drawExchangeNight(c,xshop,n+.35*d,t);
  if(level) { c.save(); exchangeGlows(xshop,n+.55*d,.32+.22*level,(...q) => glow(c,...q),amber,pearl); c.restore(); }
}
export function townDusk(c,camX,camY,vw,L,t,level) {
  if(townVeil(c,camX,camY,vw,L)) townLights(c,camX,camY,vw,L,t,level);
}
/** ไฟทั้งเมืองที่ติดหลังม่าน (หน้าจัดเมืองถ่ายไฟของแต่ละชิ้นจากตัวนี้) */
export function townLights(c,camX,camY,vw,L,t,level,G=glow) {   // G = ตัวทาแสง (town-sun.js ใช้จดตำแหน่งไฟ)
  const S = L.env.S, n = S.night, d = S.dusk;

  const a = n+.55*d;
  drawDistrictLights(c,camX,vw,t,a,level,G);
  drawArchNight(c,camX,vw,t,Math.min(1,a));
  if(bakery.x < camX+vw+45 && bakery.x+bakery.w > camX-45) drawRestaurantNight(c,bakery,n+.35*d);
  if(care.x < camX+vw+45 && care.x+care.w > camX-45) drawCareNight(c,care,n+.35*d,t);
  if(upgrade.x < camX+vw+45 && upgrade.x+upgrade.w > camX-45) drawUpgradeNight(c,upgrade,n+.35*d,t);
  if(toyshop.x < camX+vw+45 && toyshop.x+toyshop.w > camX-45) drawToyNight(c,toyshop,n+.35*d,t);
  if(xshop.x < camX+vw+45 && xshop.x+xshop.w > camX-45) drawExchangeNight(c,xshop,n+.35*d,t);
  for(const p of piers) if(p.x < camX+vw+45 && p.x+p.w > camX-45) drawPierNight(c,p,n+.35*d,level,G);
  c.save();
  if(castle.x < camX+vw+45 && castle.x+castle.w>camX-45)
    drawCastleWindowsAt(c,castle.door,GY,1,t,a);
  const strength = .32 + .22*level;
  for (const lamp of lamps) {
    const {x,y,r,w,floor=GY} = lamp;
    if (x<camX-r || x>camX+vw+r) continue;
    const intensity = a*w*(.95+.05*Math.sin(t*.05+x*.01));
    if (lamp.kind) { c.save(); c.translate(lamp.post,GY); litLamp(c,lamp.kind,lamp.dir,.8*intensity); c.restore(); }
    G(c,x,y,21,25,amber,.87*intensity);
    G(c,x,y,8,11,pearl,intensity);
    if(!level || floor+camY>H) continue;
    G(c,x,floor+9,r*.85,22,amber,.68*intensity*strength);
    G(c,x,floor+19,14,30,pearl,.46*intensity*strength);
    if (floor === GY && ROAD_B+16+camY < H) {
      for(let i=0;i<4;i++) {
        const ripple = Math.sin(t*.038+x+i*1.7);
        G(c,x+ripple*5,ROAD_B+18+5*i,14+5*ripple,2.2,pearl,(.72-i*.14)*intensity*strength);
      }
    }
  }
  if (!level) { c.restore(); return; }
  const spill = a*strength;
  if (xshop.x<camX+vw && xshop.x+xshop.w>camX) exchangeGlows(xshop,a,strength,(...q) => G(c,...q),amber,pearl);
  if (fountain+FOUNT.W+70>camX && fountain-FOUNT.W-70<camX+vw) {
    const aqua = '106,235,255';
    G(c,fountain,GY-FOUNT.rim,245,50,aqua,.53*spill);
    G(c,fountain,GY-FOUNT.mid,134,40,aqua,.54*spill);
    G(c,fountain,GY-FOUNT.top,76,30,pearl,.55*spill);
    G(c,fountain,GY+13,236,21,lunar,.73*spill);
  }
  if (castle.door+180>camX && castle.door-180<camX+vw) {
    G(c,castle.door,GY+8,124,27,amber,.59*spill);
  }
  if (care.x<camX+vw && care.x+care.w>camX) careGlows(care,a,strength,(...q) => G(c,...q),amber,pearl);
  if (upgrade.x<camX+vw && upgrade.x+upgrade.w>camX) {
    // ร้านอัปเกรดอุปกรณ์: โคมเลานจ์ จอไอแพด ไฟเพดาน+ลูกไฟในตู้โชว์ หน้าต่างชั้นลอย ประตู · แสงตกบนพื้นหน้าร้าน
    const open=upgradeDoor(), U=UPG.up, at=(x,y,w,h,col,al) => G(c,...upAt(x,y),w,h,col,al), mint='176,255,222';
    for(const x of [UPG.table-125,UPG.table+125]) { at(x,470-U,46,38,amber,.62*a*strength); at(x,462-U,15,5,pearl,.8*a); at(x,731,74,17,amber,.5*spill); }
    at(UPG.table,600,44,30,mint,.34*a*strength);
    for(const x of [1353,1572,1725]) at(x,331-U,15,7,pearl,.7*a);
    for(const [x,y] of [[1355,490-U],[1396,467-U]]) { at(x,y,30,30,amber,.6*a*strength); at(x,y,9,9,pearl,.7*a); }
    at(1530,731,176,20,amber,.55*spill); at(1530,560-U/2,150,70+U*UPG.k/2,amber,.24*spill);
    at(1408,250-U,54,20,amber,.5*a*strength);
    at(1051,570-U/2,48,48+U*UPG.k/2,amber,(.4+.3*open)*a*strength); at(1051,734,54+34*open,18,amber,(.42+.45*open)*spill);
  }
  if (toyshop.x<camX+vw && toyshop.x+toyshop.w>camX) {
    // ร้านของเล่น: ไฟใต้ชายคา ไฟในตู้โชว์สองฝั่ง ดาวในตู้ขวา ประตู · แสงตกลงพื้นหน้าตู้
    const open=toyDoor(), at=(x,y,w,h,col,al) => G(c,...toyAt(x,y),w,h,col,al);
    for(const [x,y] of [[119,498],[279,457],[474,452],[712,457],[1385,460],[1553,460]]) { at(x,y+4,30,17,amber,.6*a*strength); at(x,y,9,4,pearl,.8*a); }
    for(const x of [363,508,637]) at(x,540,34,30,amber,.5*a*strength);
    at(1457,557,40,36,amber,.6*a*strength);
    at(458,874,132,20,amber,.55*spill); at(1465,874,76,19,amber,.52*spill); at(458,650,118,54,amber,.22*spill);
    at(1030,660,44,48,amber,(.4+.3*open)*a*strength); at(1030,888,52+34*open,18,amber,(.42+.45*open)*spill);
  }
  if (bakery.x<camX+vw && bakery.x+bakery.w>camX) restaurantGlows(bakery,a,strength,(...q) => G(c,...q),amber,pearl);
  c.restore();
}
