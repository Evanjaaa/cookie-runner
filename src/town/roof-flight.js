import { lg, star, heart } from './world.js';
import { rr, goldV, TAU, hash } from './castle-hall.js';

/** บอลลูน: ผ้าบอลลูนกับหูแมวเป็นรูปเดียว · ปากบอลลูนทอง · เชือกสี่เส้นลงตะกร้าสาน · ลูกแมวโผล่จากตะกร้า */
// วาดต้นแบบเดียวกันสองความละเอียดตามการใช้งาน ดาดฟ้าไม่ต้องโหลดภาพขนาดซูม
const roofBalloons = new Map(), lensBalloons = new Map();
export function balloon(c, x, y, kind, scale = 1) {
  const small = scale < 1;
  const envelopes = small ? roofBalloons : lensBalloons;
  if (!envelopes.has(kind)) {
    const cv = document.createElement('canvas');
    const k = small ? 1 : 3;
    cv.width = 160 * k; cv.height = 224 * k;
    const g = cv.getContext('2d'); g.scale(k, k);
    paintBalloon(g, 80, 108, kind);
    envelopes.set(kind, cv);
  }
  c.drawImage(envelopes.get(kind), x - 80 * scale, y - 108 * scale, 160 * scale, 224 * scale);
}
function paintBalloon(c, x, y, kind) {
  const env = new Path2D();
  if (kind === 'cat') {
    env.moveTo(x, y + 52);
    env.bezierCurveTo(x - 30, y + 46, x - 70, y + 14, x - 66, y - 18);
    env.bezierCurveTo(x - 64, y - 40, x - 58, y - 52, x - 52, y - 58);
    env.lineTo(x - 50, y - 96); env.quadraticCurveTo(x - 44, y - 98, x - 22, y - 68);
    env.quadraticCurveTo(x, y - 74, x + 22, y - 68);
    env.quadraticCurveTo(x + 44, y - 98, x + 50, y - 96); env.lineTo(x + 52, y - 58);
    env.bezierCurveTo(x + 58, y - 52, x + 64, y - 40, x + 66, y - 18);
    env.bezierCurveTo(x + 70, y + 14, x + 30, y + 46, x, y + 52);
    env.closePath();
  } else {
    env.moveTo(x, y + 50);
    env.bezierCurveTo(x - 30, y + 30, x - 72, y + 4, x - 66, y - 36);
    env.bezierCurveTo(x - 60, y - 74, x - 14, y - 78, x, y - 50);
    env.bezierCurveTo(x + 14, y - 78, x + 60, y - 74, x + 66, y - 36);
    env.bezierCurveTo(x + 72, y + 4, x + 30, y + 30, x, y + 50);
    env.closePath();
  }
  // เชือก + ตะกร้า + ลูกแมว
  c.strokeStyle = 'rgba(140,100,60,.8)'; c.lineWidth = 1.6;
  for (const [a, b] of [[-12, -15], [-4, -6], [4, 6], [12, 15]]) { c.beginPath(); c.moveTo(x + a, y + 56); c.lineTo(x + b, y + 88); c.stroke(); }
  c.fillStyle = '#FFDDB8'; c.beginPath(); c.arc(x, y + 88, 9, Math.PI, 0); c.fill();
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 8, y + 85); c.lineTo(x + d * 7, y + 76); c.lineTo(x + d * 2, y + 81); c.fill(); }
  c.strokeStyle = '#6E4F86'; c.lineWidth = 1.2; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 3.4, y + 86, 1.8, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  c.fillStyle = lg(c, 0, y + 86, 0, y + 108, [[0, '#D9A878'], [1, '#B27F52']]); c.beginPath(); c.roundRect(x - 17, y + 87, 34, 21, 4); c.fill();
  c.strokeStyle = 'rgba(110,70,40,.4)'; c.lineWidth = 1.2;
  for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x - 17 + k * 6.8, y + 88); c.lineTo(x - 17 + k * 6.8, y + 107); c.stroke(); }
  c.beginPath(); c.moveTo(x - 17, y + 97); c.lineTo(x + 17, y + 97); c.stroke();
  rr(c, x - 19, y + 86, 38, 4, 2, '#C99B6A');
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 5; i++) rr(c, x - 16 + i * 6.7, y + 91 + j * 5, 5.9, 4.2, 1, (j + i) % 2 ? '#F4BC7F' : '#D3975E');
  }
  rr(c, x - 19, y + 86, 38, 4, 2, goldV(c, y + 86, y + 90));
  c.fillStyle = '#FFF1BA'; heart(c, x, y + 98, 6.4); c.fill();
  c.fillStyle = '#F27096'; heart(c, x, y + 98, 4.4); c.fill();
  for (const d of [-1, 1]) {
    rr(c, x + d * 6 - 2.5, y + 85, 5, 4.7, 2.3, '#FFEFDA');
    c.fillStyle = '#F9939C'; c.beginPath(); c.arc(x + d * 6.2, y + 84, 1.25, 0, TAU); c.fill();
  }
  // ผ้าบอลลูน
  c.save(); c.clip(env);
  const pink = kind === 'cat';
  const cols = pink ? ['#FFEACF', '#FF92BC'] : ['#FA82A9', '#FFBADF'];
  c.fillStyle = cols[0]; c.fillRect(x - 80, y - 110, 160, 170);
  for (let j = -3; j <= 3; j++) {
    const left = j * 22 - 11, right = left + 22;
    c.fillStyle = lg(c, x + left, 0, x + right, 0, [[0, j % 2 ? '#DE6498' : '#F7B3C6'], [.58, cols[Math.abs(j) % 2]], [1, j % 2 ? '#FFB5D7' : '#FFF8ED']]);
    c.beginPath(); c.moveTo(x + left * .29, y + 58);
    c.bezierCurveTo(x + left * 1.42, y + 7, x + left, y - 44, x + left * .65, y - 104);
    c.lineTo(x + right * .65, y - 104);
    c.bezierCurveTo(x + right, y - 44, x + right * 1.42, y + 7, x + right * .29, y + 58); c.fill();
  }
  const sh = c.createRadialGradient(x - 26, y - 36, 4, x, y - 6, 80);
  sh.addColorStop(0, '#FFFFFFB0'); sh.addColorStop(.57, '#FFFFFF12'); sh.addColorStop(.82, '#C535823B'); sh.addColorStop(1, '#8B347B92');
  c.fillStyle = sh; c.fillRect(x - 80, y - 110, 160, 170);
  c.fillStyle = '#FFFCF9A0'; c.beginPath(); c.ellipse(x - 36, y - 43, 14, 5, -.73, 0, TAU); c.fill();
  c.strokeStyle = '#FFEDAA'; c.lineWidth = 1.5;
  for (let i = -3; i < 3; i++) {
    const sx = i * 21, sy = 23 - Math.abs(sx) * .25;
    c.beginPath(); c.moveTo(x + sx, y + sy);
    c.quadraticCurveTo(x + sx + 11, y + 39 - Math.abs(sx + 11) * .3, x + sx + 21, y + 23 - Math.abs(sx + 21) * .25); c.stroke();
    c.fillStyle = '#FFF5CE'; star(c, x + sx, y + sy + 1, 4, -Math.PI / 2); c.fill();
  }
  c.restore();
  if (kind === 'cat') {
    c.fillStyle = 'rgba(255,170,205,.85)';
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 46, y - 62); c.lineTo(x + d * 46, y - 86); c.quadraticCurveTo(x + d * 36, y - 80, x + d * 28, y - 68); c.closePath(); c.fill(); }
    c.strokeStyle = '#6E4F86'; c.lineWidth = 3.4; c.lineCap = 'round';
    for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 24, y - 14, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    c.fillStyle = '#FF8FB3'; c.beginPath(); c.moveTo(x - 5, y - 2); c.lineTo(x + 5, y - 2); c.lineTo(x, y + 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,143,179,.55)'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(x + d * 42, y + 4, 10, 6, 0, 0, TAU); c.fill(); }
  } else {
    c.fillStyle = 'rgba(255,255,255,.75)'; heart(c, x, y - 12, 14); c.fill();
  }
  for (const d of [-1, 1]) {
    c.strokeStyle = '#AB558669'; c.lineWidth = 1.25;
    for (let j = 0; j < 2; j++) {
      c.beginPath(); c.moveTo(x + d * 48, y - 3 + j * 4); c.lineTo(x + d * 58, y - 6 + j * 7); c.stroke();
    }
    c.fillStyle = lg(c, 0, y + 28, 0, y + 47, [[0, '#FFE3ED'], [.38, '#F976AE'], [1, '#B93283']]);
    c.beginPath(); c.moveTo(x, y + 39);
    c.bezierCurveTo(x + d * 23, y + 14, x + d * 28, y + 57, x, y + 39); c.fill();
    c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x + d * 14, y + 54); c.lineTo(x + d * 6, y + 53); c.fill();
  }
  c.fillStyle = '#FFE7A2'; heart(c, x, y + 39, 6); c.fill();
  c.fillStyle = '#BC7CDB'; heart(c, x, y + 39, 4); c.fill();
  // ปากบอลลูนทอง
  c.fillStyle = goldV(c, y + 48, y + 58); c.beginPath(); c.roundRect(x - 13, y + 48, 26, 9, 3); c.fill();
}

// โคมกระดาษสองสี ใช้ภาพเดียวกันทั้งจากระเบียงและในเลนส์
export function lanternPhase(t, i) {
  return (t / (2600 + hash(i) * 1400) + i * .382 + .19) % 1;
}

const roofLanterns = [], lensLanterns = [];
export function skyLantern(c, x, y, scale, rose) {
  const small = scale < .5;
  const lanterns = small ? roofLanterns : lensLanterns;
  const i = rose ? 1 : 0;
  if (!lanterns[i]) {
    const cv = document.createElement('canvas');
    const k = small ? .5 : 2;
    cv.width = cv.height = 180 * k;
    const g = cv.getContext('2d');
    g.translate(90 * k, 90 * k); g.scale(k, k);
    paintLantern(g, rose);
    lanterns[i] = cv;
  }
  const r = 90 * scale;
  c.drawImage(lanterns[i], x - r, y - r, 2 * r, 2 * r);
}

function paintLantern(c, rose) {
  // ตัวกระดาษโปร่งรับแสงอุ่นจากปากโคม
  const glow = c.createRadialGradient(0, 14, 4, 0, 10, 79);
  glow.addColorStop(0, '#FFF9C6E0');
  glow.addColorStop(.38, rose ? '#FF9D9B84' : '#FFBD5C91');
  glow.addColorStop(1, '#FFA55A00');
  c.fillStyle = glow; c.fillRect(-90, -90, 180, 180);
  const paper = new Path2D('M-19 27 Q-26 3 -25 -28 Q-24 -38 0 -38 Q24 -38 25 -28 Q26 3 19 27 Q0 37 -19 27Z');
  c.fillStyle = lg(c, 0, -38, 0, 30, [[0, rose ? '#D6417E' : '#F36245'],
    [.32, rose ? '#FF87A1' : '#FFA139'], [.74, rose ? '#FFCB8C' : '#FFDD75'], [1, '#FFFFDA']]);
  c.fill(paper);
  c.save(); c.clip(paper);
  c.fillStyle = lg(c, -25, 0, 25, 0, [[0, '#B62E695C'], [.3, '#FFF6C940'], [.52, '#FFF4BC8F'], [.83, '#FFFFFF00'], [1, '#A52E5959']]);
  c.fillRect(-26, -38, 52, 72);
  for (const d of [-1, 1]) {
    c.lineWidth = 1.2; c.strokeStyle = '#FFF8C988';
    c.beginPath(); c.moveTo(d * 11, -37); c.quadraticCurveTo(d * 13, -5, d * 8, 31); c.stroke();
  }
  c.fillStyle = '#FFF9D5'; heart(c, 0, -3, 10); c.fill();
  c.fillStyle = rose ? '#F76688' : '#FF9543'; heart(c, 0, -3, 6.5); c.fill();
  c.restore();
  c.lineWidth = 1.6; c.strokeStyle = '#FFE49D'; c.stroke(paper);
  c.beginPath(); c.ellipse(0, 27, 19, 5.6, 0, 0, TAU);
  c.fillStyle = '#F59348'; c.fill(); c.stroke();
  c.fillStyle = '#FFFDE1';
  c.fill(new Path2D('M-6 27 Q-7 22 2 11 Q2 17 6 23 Q9 31 0 31 Q-5 31 -6 27Z'));
}
