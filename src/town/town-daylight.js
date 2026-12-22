// Outdoor light for the town. Coordinates for the sky are in screen space,
// the lamps, their pools on the paving and the shopfronts are in world space.
import { H, GY, ROAD_B, LAMPS, REALM, SALA, DECK_Y, FNT, BAKERY, PLACES, placeById } from './layout.js';
import { sky, mix3, drawMoonPhase } from './castle-sky.js';
import { drawRoofStars } from './roof-stars.js';
import { drawDistrictLights } from './town-districts.js';
import { drawCastleWindowsAt } from './castle.js';

const bakery = placeById('food'), castle = placeById('castle');
const fountain = placeById('fountain').door;
const shopLights = [
  { x:placeById('care').x+93, y:GY-77, color:'154,146,255', radius:64 },
  { x:placeById('home').x+52, y:GY-34, color:'255,133,60', radius:48 },
  { x:placeById('toy').x+94, y:GY-59, color:'255,177,211', radius:84 },
  { x:placeById('exchange').x+91, y:GY-45, color:'255,221,132', radius:78 },
];
const lamps = [
  ...LAMPS.map(([x]) => ({x,y:GY-115,r:78,w:.96})),
  ...REALM.lanterns.map(x => ({x,y:GY-142,r:95,w:1})),
  ...[-66,66].map(dx => ({x:SALA.cx+dx,y:SALA.eave+36,r:68,w:.82,floor:DECK_Y})),
  ...[10,BAKERY.baseWidth-10].map(dx => ({
    x:bakery.x+dx*bakery.w/BAKERY.baseWidth, y:GY-90*BAKERY.facadeScale,r:49,w:.6,
  })),
];
for (const p of PLACES) {
  if (p.kind !== 'pier') continue;
  const side = Math.sign(placeById(p.to).door - p.door);
  // Matches the two brass lanterns in play.js, including the pier scale.
  for(const [dx,dy] of [[84,119],[62,68]]) lamps.push({
    x:p.door+side*dx*1.25, y:GY-dy*1.25, r:dx===84?84:54, w:.85,
  });
}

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
  state = {vw, sunX, sunY, moonX, moonY, lights:lamps, roof:true, env:{S,pt}};
  return state;
}

const halos = new Map();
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

export function drawTownSky(c,camX,vw,t,L) {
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
  if(S.night<1) {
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
      c.translate(lamp.x,GY);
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
let veil;
export function townDusk(c,camX,camY,vw,L,t,level) {
  const S = L.env.S, n = S.night, d = S.dusk;
  if(n+d<.001) return;
  c.save();
  c.translate(camX,-camY);
  const y = Math.round(camY * .1);
  if (veil?.S !== S || veil.y !== y || veil.c !== c) {
    const fill = c.createLinearGradient(0,y,0,H+y);
    const tone = mix3(S,'#F6C1C1',S.am?'#BD79AC':'#B24967','#171653');
    // Transparent at the stars, denser over the valley and cooler on the street.
    for (const [stop,daybreak,dark] of [[0,.025,.02],[.19,.08,.18],[.4,.19,.52],[.65,.21,.45],[.79,.17,.36],[.9,.14,.31],[1,.19,.45]]) {
      fill.addColorStop(stop,tone.replace('rgb(','rgba(').replace(')',','+(daybreak*d+dark*n)+')'));
    }
    veil = {S,y,c,fill};
  }
  c.fillStyle = veil.fill; c.fillRect(0,0,vw,H);
  c.restore();

  const a = n+.55*d;
  drawDistrictLights(c,camX,vw,t,a,level,glow);
  c.save();
  if(castle.x < camX+vw+45 && castle.x+castle.w>camX-45)
    drawCastleWindowsAt(c,castle.door,GY,1,t,a);
  const strength = .32 + .22*level;
  for (const lamp of lamps) {
    const {x,y,r,w,floor=GY} = lamp;
    if (x<camX-r || x>camX+vw+r) continue;
    const intensity = a*w*(.95+.05*Math.sin(t*.05+x*.01));
    glow(c,x,y,21,25,amber,.87*intensity);
    glow(c,x,y,8,11,pearl,intensity);
    if(!level || floor+camY>H) continue;
    glow(c,x,floor+9,r*.85,22,amber,.68*intensity*strength);
    glow(c,x,floor+19,14,30,pearl,.46*intensity*strength);
    if (floor === GY && ROAD_B+16+camY < H) {
      for(let i=0;i<4;i++) {
        const ripple = Math.sin(t*.038+x+i*1.7);
        glow(c,x+ripple*5,ROAD_B+18+5*i,14+5*ripple,2.2,pearl,(.72-i*.14)*intensity*strength);
      }
    }
  }
  if (!level) { c.restore(); return; }
  const spill = a*strength;
  for(const light of shopLights) {
    const {x,y,color,radius} = light;
    if (x+radius<camX || x-radius>camX+vw) continue;
    glow(c,x,y,radius,54,color,.47*spill);
    glow(c,x,GY+10,radius,19,color,.55*spill);
  }
  if (fountain+FNT.W+55>camX && fountain-FNT.W-55<camX+vw) {
    const aqua = '106,235,255';
    glow(c,fountain,GY-FNT.rim,199,37,aqua,.53*spill);
    glow(c,fountain,GY-FNT.mid,99,32,aqua,.54*spill);
    glow(c,fountain,GY-FNT.top,54,24,pearl,.55*spill);
    glow(c,fountain,GY+13,196,17,lunar,.73*spill);
  }
  if (castle.door+180>camX && castle.door-180<camX+vw) {
    glow(c,castle.door,GY+8,124,27,amber,.59*spill);
  }
  if (bakery.x<camX+vw && bakery.x+bakery.w>camX) {
    // Amber light inside the pastry case, hitting the floor below the glass.
    const sx=bakery.w/BAKERY.baseWidth, sy=BAKERY.facadeScale, cx=bakery.x+96*sx;
    glow(c,cx,GY+8,109,21,amber,.58*spill);
    glow(c,cx,GY-42*sy,102,61,amber,.24*spill);
    for(const dx of [-49,-16,16,49]){
      glow(c,cx+dx*sx,GY-82*sy,29,41,amber,.59*a*strength);
      glow(c,cx+dx*sx,GY-88*sy,8,4,pearl,.89*a);
    }
  }
  c.restore();
}
