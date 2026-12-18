// วิวหลังระเบียงชั้นสาม · เก็บสีฟ้าปัจจุบันเพียงชุดเดียว ไม่สะสมภาพตอนเปลี่ยนเวลา
import { lg } from './world.js';
import { mix3 } from './castle-sky.js';

const WIDTH = 1600, TOP = 110, HEIGHT = 208;
const TAU = Math.PI * 2;
const CLOUD_Y = [167, 188, 207, 153];
let vista, cloud, lastKey;

function surface(w, h, scale) {
  const cv = document.createElement('canvas');
  cv.width = w * scale;
  cv.height = h * scale;
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  return c;
}

function oval(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill();
}

// ยอดปราสาทในหมอก มีสันรับแสงกับหน้าต่างโค้งเล็ก ๆ
function spire(c, x, base, size, loft, palette) {
  const { wall, shade, roof, edge, glass } = palette;
  c.save(); c.translate(x, base); c.scale(size, size);
  const y = -loft;
  c.fillStyle = lg(c, -9, 0, 9, 0, [[0, shade], [.65, wall], [1, edge]]);
  c.fillRect(-9, y, 18, loft + 2);
  c.fillStyle = roof;
  c.beginPath(); c.moveTo(-13, y); c.quadraticCurveTo(-5, y - 7, 0, y - 35);
  c.quadraticCurveTo(4, y - 10, 13, y); c.closePath(); c.fill();
  c.fillStyle = wall;
  c.beginPath(); c.moveTo(1, y - 31); c.quadraticCurveTo(4, y - 10, 12, y);
  c.lineTo(6, y); c.closePath(); c.fill();
  c.fillStyle = edge; c.fillRect(-12, y, 24, 2); c.fillRect(-.5, y - 40, 1, 9);
  oval(c, 0, y - 39, 1.7, 1.7, glass);
  for (let j = y + 7; j < -5; j += 14) {
    for (const dx of [-5, 1]) {
      c.fillStyle = glass; c.beginPath(); c.roundRect(dx, j, 2.8, 6, 1.4); c.fill();
    }
  }
  c.restore();
}

function palace(c, x, y, k, p) {
  c.save(); c.translate(x, y); c.scale(k, k);
  for (const d of [-1, 1]) {
    c.fillStyle = p.wall; c.fillRect(d * 26 - 20, -21, 40, 23);
    spire(c, d * 44, 0, .58, 46, p);
    spire(c, d * 26, 0, .78, d < 0 ? 52 : 43, p);
  }
  spire(c, -8, 0, 1.06, 57, p);
  spire(c, 10, 0, .82, 49, p);
  spire(c, -2, 0, 1.32, 18, p);
  c.restore();
}

function landscape(c, S) {
  const color = (a, b, d) => mix3(S, a, b, d);
  const p = {
    shade: color('#94ACDA', '#BC7AAB', '#7666AD'), wall: color('#F8EDFA', '#FEBEB1', '#B295CD'),
    roof: color('#AD9CE3', '#A4699E', '#6758A4'), edge: color('#FFFBE4', '#FFE4B3', '#EBC5DC'),
    glass: color('#FFFDF9', '#FFF2C0', '#FFECAB'),
  };
  c.translate(0, -TOP);
  const mist = color('#FFF5EE', '#FFD29D', '#E5B5E1');
  c.fillStyle = lg(c, 0, 135, 0, 255, [[0, 'rgba(255,218,219,0)'], [1, mist]]);
  c.fillRect(0, 135, WIDTH, 155);
  // แนวเขาต่อวนได้ตามความกว้างของจอ
  for (let j = 0; j < 3; j++) {
    c.fillStyle = lg(c, 0, 175, 0, 265, [[0, j ? p.shade : p.wall], [1, mist]]);
    c.globalAlpha = .45 + j * .2;
    c.beginPath(); c.moveTo(0, 315);
    for (let x = 0; x <= WIDTH; x += 4) {
      const u = TAU * x / WIDTH;
      const y = 205 + 14 * j + 16 * Math.sin(4 * u + j * 4) + 8 * Math.cos(10 * u + j) + 3 * Math.cos(23 * u - j);
      c.lineTo(x, y);
    }
    c.lineTo(WIDTH, 315); c.fill();
  }
  c.globalAlpha = .94;
  palace(c, 567, 234, .96, p);
  palace(c, 1090, 237, .72, p);
  palace(c, 1433, 223, .54, p);
  // สะพานโค้งพาดผ่านหุบเขา
  c.fillStyle = p.shade;
  c.beginPath(); c.moveTo(486, 228); c.lineTo(729, 228); c.lineTo(729, 270);
  for (let x = 729; x > 486; x -= 27) {
    c.lineTo(x - 4, 270); c.lineTo(x - 4, 245);
    c.bezierCurveTo(x - 4, 228, x - 26, 228, x - 26, 245); c.lineTo(x - 26, 270);
  }
  c.fill(); c.fillStyle = p.edge; c.fillRect(486, 227, 243, 1.5);
  for (const [x, y, r] of [[228, 223, 110], [558, 227, 70], [794, 220, 115], [1085, 230, 90], [1430, 218, 86]]) {
    const forest = lg(c, 0, y - 12, 0, y + 46, [[0, color('#9DBDD3', '#B77EAE', '#7260AF')], [1, p.wall]]);
    for (let j = -4; j <= 4; j++) {
      oval(c, x + j * 11, y + 6, 4 + Math.cos(j), 12 + 7 * Math.sin(j * 8 + x), forest);
    }
    oval(c, x, y + 46, r, 45, forest);
  }
  c.globalAlpha = 1;
  c.fillStyle = lg(c, 0, 229, 0, 285, [[0, 'rgba(255,226,232,0)'], [1, p.shade]]);
  c.fillRect(0, 229, WIDTH, 57);
  c.fillStyle = p.shade; c.fillRect(0, 285, WIDTH, 33);
}

function cloudBank(c, S) {
  const rim = mix3(S, '#FFFEF8', '#FFE7C2', '#EBD0FA');
  const low = mix3(S, '#DCEBFF', '#F2A4BA', '#9682D5');
  for (const [x, y, w, h] of [[37, 38, 28, 7], [127, 35, 31, 9], [54, 29, 20, 13], [101, 28, 21, 17], [78, 26, 26, 23], [86, 41, 53, 9]]) {
    oval(c, x, y, w, h, lg(c, 0, y - h, 0, 51, [[0, rim], [.14, rim], [1, low]]));
  }
  oval(c, 58, 47, 58, 2, rim);
  oval(c, 143, 49, 15, 1, rim);
}

export function drawVista(c, camX, vw, t, S) {
  if (lastKey !== S.key) {
    // แคชขนาด 2 เท่า เฉพาะแถบวิวกับเมฆ ไม่มีบัฟเฟอร์เต็มจอ
    vista ??= surface(WIDTH, HEIGHT, 2);
    cloud ??= surface(160, 54, 2);
    vista.save(); vista.clearRect(0, 0, WIDTH, HEIGHT); landscape(vista, S); vista.restore();
    cloud.clearRect(0, 0, 160, 54); cloudBank(cloud, S);
    lastKey = S.key;
  }
  c.save(); c.translate(camX, 0);
  for (let x = -(camX * .36 % WIDTH); x < vw; x += WIDTH) {
    c.drawImage(vista.canvas, x, TOP, WIDTH, HEIGHT);
  }
  const light = S.night + S.dusk * .6;
  if (light > .05) {
    for (let i = 0; i < 40; i++) {
      const x = i * 81 + 18 * Math.sin(12 * i) - camX * .36;
      if (x < -2 || x > vw + 2) continue;
      c.globalAlpha = (.65 + .35 * Math.sin(t * .04 + i)) * light;
      oval(c, x, 242 + 8 * Math.sin(i * 7), 1.5, 1.4, i % 3 ? '#FFE3A0' : '#FFC2DD');
    }
  }
  c.globalAlpha = .68 - .36 * S.night;
  for (let i = 0; i < 10; i++) {
    const k = .66 + (i % 3) * .24, y = CLOUD_Y[i % 4];
    const x = ((i * 350 + t * .045 * k) % 3500) - 255 - camX * .48;
    if (x < -195 || x > vw) continue;
    c.drawImage(cloud.canvas, x, y, 160 * k, 54 * k);
  }
  c.restore();
}
