// พรรณไม้เฉพาะดาดฟ้า · วาดครั้งเดียวลงแคชของชิ้นงานพร้อมเงา
import { sky } from './castle-sky.js';
import { cached, lg, heart } from './world.js';
import { goldV, rr, pawIcon } from './castle-hall.js';

const TAU = 2 * Math.PI;
const petals = [
  ['#FFC0D4', '#EF669E', '#B43576'], ['#FFF0C4', '#FFA682', '#E26371'],
  ['#FFFFFF', '#FFE4ED', '#CF88B1'], ['#F6D7FF', '#B88AF3', '#7550B7'],
];

function oval(c, x, y, w, h, angle, color) {
  c.fillStyle = color; c.beginPath(); c.ellipse(x, y, w, h, angle, 0, TAU); c.fill();
}

function leaf(c, x, y, length, angle, light) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(length / 16, length / 16);
  c.fillStyle = lg(c, 0, -5, 0, 5, [[0, light ? '#E0F49D' : '#96DCBC'], [.45, light ? '#9CD988' : '#52B8A0'], [1, '#328582']]);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(5, -7, 10, -5, 17, -2);
  c.quadraticCurveTo(8, 9, 0, 0); c.fill();
  c.strokeStyle = '#F8FFD588'; c.lineWidth = .8;
  c.beginPath(); c.moveTo(1, 0); c.lineTo(13, -1); c.stroke(); c.restore();
}

const bouquetRoses = [[-17,-76,10,1],[4,-85,12,0],[20,-69,10,2],[-2,-64,12,3],[-23,-55,9,0],[14,-50,10,1]];
const bushRoses = [[6, -114, 9, 1],[-7, -105, 7, 2],[-21, -92, 8.5, 0],[19, -92, 11.5, 0],[7, -83, 7.5, 2],[-9, -79, 9, 1],[20, -71, 5.5, 0]];

// Soft pollen highlights are part of the static artwork, including wreaths and furniture.
function pollen(c,x,y,r,tone) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#FFFFEC');
  g.addColorStop(.2,'#FFF4BFD9');
  g.addColorStop(.53,tone+'72');
  g.addColorStop(1,tone+'00');
  oval(c,x,y,r,r,0,g);
}

export function plantGlow(c, bouquet, colors = petals) {
  const S=sky();
  c.save();
  c.globalCompositeOperation='screen';
  c.globalAlpha *= .09*S.day + .32*S.dusk + .63*S.night;
  // One transparent light layer per arrangement and palette, independent of the clock.
  cached(c,'castle:petals:'+bouquet+':'+colors[0][1],-50,-139,100,112,g=>{
    for(const [x,y,r,k] of bouquet ? bouquetRoses : bushRoses){
      const [light,mid]=colors[k], radius=r*2.15;
      const glow=g.createRadialGradient(x,y,0,x,y,radius);
      glow.addColorStop(0,'#FFFFE6');
      glow.addColorStop(.11,light+'C0');
      glow.addColorStop(.32,mid+'30');
      glow.addColorStop(.62,mid+'49');
      glow.addColorStop(1,mid+'00');
      oval(g,x,y,radius,radius,0,glow);
    }
    if(bouquet){
      for(let j=-3;j<=3;j++) pollen(g,j*9,-97+4*Math.abs(j)+Math.sin(j*7)*10,10,j%2?'#D4B2FF':'#FFEB91');
    }
    pollen(g,-3,-46,12,colors[0][1]);
  });
  c.restore();
}

export function rose(c, x, y, r, kind, colors = petals) {
  const [light, mid, dark] = colors[kind];
  c.save(); c.translate(x, y); c.scale(r / 10, r / 10);
  oval(c, 0, 1, 9, 9, 0, dark);
  c.rotate(x * .23);
  // กลีบแง้มซ้อนวนเข้าหาเกสร ขอบกลีบรับแสง
  const g = lg(c, 0, -10, 0, 0, [[0, '#FFFAEF'], [.18, light], [.69, mid], [1, dark]]);
  for (const count of [6, 5, 4]) {
    for (let j = 0; j < count; j++) {
      c.rotate(TAU / count);
      c.fillStyle = g;
      c.beginPath(); c.moveTo(-5, -2); c.bezierCurveTo(-8, -10, 0, -11, 4, -9);
      c.quadraticCurveTo(10, -7, 2, 1); c.quadraticCurveTo(-2, -3, -5, -2); c.fill();
    }
    c.scale(.64, .64); c.rotate(.65);
  }
  oval(c, 0, 0, 6, 5, .5, '#FFE5AA');
  c.restore();
  pollen(c,x,y,r*.53,light);
}

function starFlower(c, x, y, r, tone) {
  c.save(); c.translate(x, y); c.rotate(x);
  const g = lg(c, 0, -r, 0, 0, [[0, '#FFFDF4'], [.6, tone], [1, '#FFAF97']]);
  for (let j = 0; j < 5; j++) {
    c.rotate(TAU / 5); oval(c, 0, -r * .51, r * .34, r * .54, 0, g);
  }
  oval(c, 0, 0, r * .24, r * .24, 0, '#FFBD51'); c.restore();
  pollen(c,x,y,r*.89,tone);
}

export function spray(c, x, y, size, direction = 1, colors = petals) {
  c.save(); c.translate(x, y); c.scale(direction * size, size);
  for (let i = 0; i < 9; i++) leaf(c, 0, 0, 16 + i % 3 * 3, -3.2 + i * .46, i % 2);
  rose(c, -9, -3, 7, 1, colors); rose(c, 6, -6, 9, 0, colors);
  rose(c, 1, 2, 6, 2, colors); starFlower(c, -6, -11, 4, '#FFFBDA');
  starFlower(c, 13, 1, 4.4, '#EBD6FF'); c.restore();
}

function vase(c, violet) {
  const glaze = lg(c, -21, 0, 21, 0, [[0, '#9773CA'], [.22, violet ? '#B68AEC' : '#E6DBFB'], [.42, '#FFF9FF'], [.69, violet ? '#CDA5F7' : '#FFE9F1'], [1, '#9775CE']]);
  rr(c, -14, -6, 28, 6, 3, goldV(c, -6, 0));
  c.fillStyle = glaze; c.beginPath(); c.moveTo(-19, -38);
  c.bezierCurveTo(-18, -27, -25, -13, -10, -5); c.lineTo(10, -5);
  c.bezierCurveTo(25, -13, 18, -27, 19, -38); c.fill();
  rr(c, -22, -41, 44, 7, 3.5, goldV(c, -41, -34));
  c.strokeStyle = '#EFB46B'; c.lineWidth = 1.2;
  for (const d of [-1, 1]) {
    c.beginPath(); c.moveTo(d * 17, -33); c.bezierCurveTo(d * 33, -41, d * 25, -18, d * 17, -21); c.stroke();
    c.beginPath(); c.moveTo(0, -29); c.quadraticCurveTo(d * 10, -15, d * 19, -31); c.stroke();
  }
  oval(c, 0, -21, 9, 10, 0, goldV(c, -31, -11)); oval(c, 0, -21, 7.5, 8.5, 0, '#FFFAEE');
  if (violet) pawIcon(c, 0, -21, .84, '#AB78CE');
  else { c.fillStyle = '#F687AE'; heart(c, 0, -21, 5.8); c.fill(); }
}

// กุหลาบกระถางม่วง แยกกิ่งยอด กิ่งข้าง และช่อห้อยให้ทรงพุ่มไม่สมมาตร
function roseBush(c, colors) {
  c.save(); c.lineCap = 'round';
  for (const [x, y, bend, w] of [[8,-116,-7,4],[-26,-95,-20,2.4],[25,-87,18,2.5],[14,-66,17,2]]) {
    c.strokeStyle = '#80635E'; c.lineWidth = w;
    c.beginPath(); c.moveTo(-2, -39); c.quadraticCurveTo(bend, -72, x, y); c.stroke();
  }
  // มวลใบกลมซ้อนเป็นหย่อม ทิ้งช่องระหว่างช่อให้เห็นกิ่ง
  for (const [x, y, w, h] of [[5,-108,18,15],[-14,-96,16,14],[16,-92,17,13],[-4,-84,21,15],[16,-76,12,11],[-19,-80,11,9]]) {
    const g = c.createRadialGradient(x - 4, y - 7, 1, x, y, w);
    g.addColorStop(0, '#9AD59E'); g.addColorStop(.62, '#58AC91'); g.addColorStop(1, '#377E71');
    oval(c, x, y, w, h, -.25, g);
  }
  for (const [x, y, a, r] of [
    [4,-113,-1.1,15], [2,-110,-2.5,13], [14,-104,-.48,16], [-17,-95,-2.3,13],
    [-19,-91,2.8,16], [21,-90,-.6,13], [22,-89,.9,15], [-3,-89,-1.9,13],
    [-13,-82,2,16], [-14,-80,2.55,18], [7,-80,1.04,14], [17,-76,.75,15],
    [14,-76,1.42,14], [0,-60,-2.9,15], [0,-55,-.48,12],
  ]) {
    oval(c, x + Math.cos(a) * r / 2, y + Math.sin(a) * r / 2, r * .54, r * .29, a,
      lg(c, x, y + 4, x, y - 7, [[0, '#439782'], [.68, '#8DD9AE'], [1, '#CCF0AB']]));
  }
  // ปลายยอดกับดอกตูมเล็กที่เอนตามกิ่ง
  for (const [x, y, a] of [[-15,-113,-.33], [20,-110,.55], [28,-82,.48]]) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.strokeStyle = '#5A9878'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(-2, 12); c.quadraticCurveTo(1, 6, 0, 0); c.stroke();
    oval(c, 0, 0, 3.4, 5, .1, lg(c, 0, -5, 0, 5, [[0, '#FFF3D7'], [.6, '#FF92B0'], [1, '#DA598A']]));
    oval(c, 2, 3, 1.6, 3.6, .68, '#97D793'); c.restore();
  }
  for (const [x,y,r,k] of bushRoses) rose(c,x,y,r,k,colors);
  for (const [x,y,r] of [[-18,-107,3.5],[-23,-103,2.6],[14,-106,3],[-3,-90,4],[2,-94,3],[-22,-75,3],[27,-82,2.8]]) {
    starFlower(c, x, y, r, '#FFF5DA');
  }
  c.restore();
}

export function rooftopPlant(c, bouquet, colors = petals) {
  if (bouquet) {
    for (let j = -3; j <= 3; j++) {
      const x = j * 9, y = -101 + 4 * Math.abs(j) + Math.sin(j * 7) * 10;
      c.strokeStyle = '#599D82'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(j * 3, -36); c.quadraticCurveTo(j * 3, y + 18, x, y); c.stroke();
      leaf(c, x * .66, y + 20, 14, j < 0 ? -2.6 : -.75, j % 2);
      for (let i = 0; i < 3; i++) starFlower(c, x + (i % 2 ? 3 : -2), y + i * 6, 3.2 + i, j % 2 ? '#D4B2FF' : '#FFFBDA');
    }
    for (let i = 0; i < 16; i++) leaf(c, i - 8, -43, 28 + 5 * Math.sin(i), -3.45 + i * .25, i % 2);
    for (const [x, y, r, k] of bouquetRoses) rose(c, x, y, r, k, colors);
  } else {
    roseBush(c, colors);
  }
  vase(c, !bouquet);
  spray(c, -3, -43, .78, 1, colors);
  for (let i = 0; i < 5; i++) leaf(c, 17 + Math.sin(i) * 2, -43 + i * 4, 10 - i, i % 2 ? 2 : .85, i % 2);
}
