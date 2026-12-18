// พรรณไม้เฉพาะดาดฟ้า · วาดครั้งเดียวลงแคชของชิ้นงานพร้อมเงา
import { lg, heart } from './world.js';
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

export function rose(c, x, y, r, kind) {
  const [light, mid, dark] = petals[kind];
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
}

function starFlower(c, x, y, r, tone) {
  c.save(); c.translate(x, y); c.rotate(x);
  const g = lg(c, 0, -r, 0, 0, [[0, '#FFFDF4'], [.6, tone], [1, '#FFAF97']]);
  for (let j = 0; j < 5; j++) {
    c.rotate(TAU / 5); oval(c, 0, -r * .51, r * .34, r * .54, 0, g);
  }
  oval(c, 0, 0, r * .24, r * .24, 0, '#FFBD51'); c.restore();
}

export function spray(c, x, y, size, direction = 1) {
  c.save(); c.translate(x, y); c.scale(direction * size, size);
  for (let i = 0; i < 9; i++) leaf(c, 0, 0, 16 + i % 3 * 3, -3.2 + i * .46, i % 2);
  rose(c, -9, -3, 7, 1); rose(c, 6, -6, 9, 0);
  rose(c, 1, 2, 6, 2); starFlower(c, -6, -11, 4, '#FFFBDA');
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

export function rooftopPlant(c, bouquet) {
  if (bouquet) {
    for (let j = -3; j <= 3; j++) {
      const x = j * 9, y = -101 + 4 * Math.abs(j) + Math.sin(j * 7) * 10;
      c.strokeStyle = '#599D82'; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(j * 3, -36); c.quadraticCurveTo(j * 3, y + 18, x, y); c.stroke();
      leaf(c, x * .66, y + 20, 14, j < 0 ? -2.6 : -.75, j % 2);
      for (let i = 0; i < 3; i++) starFlower(c, x + (i % 2 ? 3 : -2), y + i * 6, 3.2 + i, j % 2 ? '#D4B2FF' : '#FFFBDA');
    }
    for (let i = 0; i < 16; i++) leaf(c, i - 8, -43, 28 + 5 * Math.sin(i), -3.45 + i * .25, i % 2);
    for (const [x, y, r, k] of [[-17,-76,10,1],[4,-85,12,0],[20,-69,10,2],[-2,-64,12,3],[-23,-55,9,0],[14,-50,10,1]]) rose(c, x, y, r, k);
  } else {
    c.strokeStyle = '#AD726A'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(0, -38); c.quadraticCurveTo(6, -56, -4, -81); c.stroke();
    const g = c.createRadialGradient(-10, -101, 0, 0, -90, 34);
    g.addColorStop(0, '#CDF49A'); g.addColorStop(.56, '#6BBD8F'); g.addColorStop(1, '#287C80');
    oval(c, 0, -90, 31, 32, 0, g);
    for (let i = 0; i < 66; i++) {
      const a = i * 2.4, d = 25 * Math.sqrt(i / 66);
      leaf(c, d * Math.cos(a), -90 + d * Math.sin(a), 10 + i % 4, a + .6, Math.sin(a) < -.2);
    }
    for (const [x,y,r,k] of [[-15,-108,9,2],[7,-112,9,0],[21,-94,10,1],[-4,-91,11,0],[-23,-85,8,1],[8,-73,9,2]]) rose(c,x,y,r,k);
    for (let i = 0; i < 13; i++) starFlower(c, Math.sin(i * 2.4) * 24, -90 + Math.cos(i * 2.4) * 24, 3.7, '#FFFBDA');
  }
  vase(c, !bouquet);
  spray(c, -3, -43, .78);
  for (let i = 0; i < 5; i++) leaf(c, 17 + Math.sin(i) * 2, -43 + i * 4, 10 - i, i % 2 ? 2 : .85, i % 2);
}
