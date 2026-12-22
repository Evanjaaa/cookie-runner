// วิวหลังระเบียงชั้นสาม · เก็บสีฟ้าปัจจุบันเพียงชุดเดียว ไม่สะสมภาพตอนเปลี่ยนเวลา
import { lg } from './world.js';
import { mix3 } from './castle-sky.js';

const WIDTH = 1600, TOP = 110, HEIGHT = 208, FALL_X = 538;
const TAU = Math.PI * 2;
const CLOUD_Y = [142, 82, 134, 48, 118, 78];
let vista, lastKey, clouds, cloudTint, cloudKey;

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

// สันเขาไกลรับสีฟ้ามากกว่าหน้าผาและใบไม้ด้านหน้า
function palette(S) {
  const blend = (day, dusk, night) => mix3(S, day, dusk, night);
  return {
    mist: blend('#F9FDFF', '#FFE3CD', '#BCAEF6'),
    far: blend('#86B9E2', '#C783A2', '#575CA0'),
    ridge: blend('#549EAE', '#987BA0', '#465095'),
    forest: blend('#2E877F', '#597D83', '#293E75'),
    shadow: blend('#225962', '#56466D', '#1F2959'),
    moss: blend('#49A37C', '#81986F', '#356080'),
    leaf: blend('#8BD684', '#E1B476', '#5D88A4'),
    sun: blend('#DDF39E', '#FFE298', '#9CBBE8'),
    stone: blend('#669290', '#A37087', '#455084'),
    water: blend('#49C8C6', '#77C2BF', '#457BBD'),
    shallow: blend('#99EFE3', '#F6D5BC', '#7DC9E2'),
    foam: blend('#FFFFFF', '#FFF9E6', '#DAF8FF'),
    bloom: blend('#F7B5D9', '#FFAABD', '#BA99EA'),
  };
}

function shape(c, fill, path) {
  c.fillStyle = fill;
  c.fill(new Path2D(path));
}

// หมอกบาง ๆ ขอบจางทั้งสี่ด้าน วาดลงแถบวิวเฉพาะเวลาสีฟ้าเปลี่ยน
function haze(c, x, y, w, h, color, alpha) {
  c.save(); c.translate(x, y); c.scale(w, h);
  c.globalAlpha *= alpha;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color); g.addColorStop(1, '#FFFFFF00');
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}

// ใช้คลื่นที่คาบหารความกว้างแถบลงตัว ภูเขาจึงต่อกันได้ทั้งสองขอบ
function mountains(c, p) {
  const layers = [p.far, p.ridge, p.forest];
  for (let j = 0; j < layers.length; j++) {
    const base = 148 + 21 * j;
    const g = lg(c, 0, base - 21, 0, base + 32, [[0, layers[j]], [.32, layers[j]], [1, p.mist]]);
    c.globalAlpha = .48 + j * .21;
    c.beginPath(); c.moveTo(0, 320);
    for (let x = 0; x <= WIDTH; x += 2) {
      const u = TAU * x / WIDTH;
      const y = base + (10 + j * 4) * Math.sin(5 * u + j * 4) + 6 * Math.cos(11 * u + j)
        + 3 * Math.cos(23 * u - j) + 1.1 * Math.sin(57 * u) + .7 * Math.cos(137 * u);
      c.lineTo(x, y);
    }
    c.lineTo(WIDTH, 320); c.fillStyle = g; c.fill();
    c.globalAlpha = 1;
    for (let x = 135; x < WIDTH; x += 262) {
      haze(c, x, base + 9 + 7 * Math.sin(x + j), 132, 9, p.mist, .62);
    }
  }
}

// เรือนยอดเป็นช่อ มีเงาในพุ่มและยอดอ่อนฝั่งรับแสง
function crown(c, p, x, y, r) {
  c.save(); c.translate(x, y); c.scale(r, r);
  const leaves = lg(c, 0, -.8, 0, .44, [[0, p.leaf], [.48, p.moss], [1, p.forest]]);
  for (let i = -2; i <= 2; i++) {
    const h = .47 - i * i * .07 + .12 * Math.cos(x * 3 + i * 4);
    oval(c, i * .42, -h * .42, .52, h * .67 + .12, leaves);
    oval(c, i * .42 + .06, -h - .08, .24, .07, p.leaf);
  }
  c.restore();
}

function hillside(c, p, x, y, width, height) {
  c.save(); c.translate(x, y); c.scale(width / 200, height / 100);
  c.transform(1, 0, .26 * Math.sin(x), 1, 0, 0);
  const slope = lg(c, 0, 0, 0, 100, [[0, p.forest], [.4, p.ridge], [.94, p.mist]]);
  shape(c, slope, 'M-102 100 Q-66 76 -48 45 Q-43 33 -30 30 C-19 27 -20 10 -10 6 Q3 -5 18 8 C34 15 26 33 45 39 Q60 42 69 68 L103 100Z');
  c.globalAlpha = .33;
  shape(c, p.forest, 'M-95 96 Q-56 63 -48 45 L-29 31 Q-33 47 -46 64 L-31 55 Q-40 74 -71 94Z M-19 23 Q-9 3 3 5 C-8 30 2 45 -26 57Z');
  c.globalAlpha = .65;
  for (const [dx,dy,r] of [[-40,40,7],[-31,34,6],[-16,16,6],[-8,8,7],[1,5,7],[10,7,9],[20,13,9],[28,25,6],[42,40,7],[52,48,8]]) {
    crown(c, p, dx, dy, r);
  }
  c.restore();
  haze(c, x, y + height * .84, width * .55, height * .46, p.mist, .85);
}

// สนริมหน้าผา กิ่งแผ่ยื่นเหนือผิวน้ำ
function pine(c, p, x, y, k) {
  c.save(); c.translate(x, y); c.scale(k, k);
  shape(c, p.shadow, 'M-3 0 Q6 -12 -4 -23 L-19 -28 L-3 -26 Q-6 -36 -29 -42 Q-14 -42 -6 -37 L-10 -49 L-4 -38 Q1 -31 1 -24 L12 -35 Q9 -26 3 -21 Q9 -10 3 0Z');
  for (const [dx,dy,r] of [[-18,-28,11],[-25,-42,14],[10,-34,10],[-5,-47,15],[-12,-51,9]]) {
    oval(c, dx, dy + 1, r, r * .23, p.shadow);
    c.save(); c.translate(dx, dy); c.scale(1, .53); crown(c, p, 0, 0, r * .86); c.restore();
  }
  c.restore();
}

// ตำแหน่งปากน้ำตก ความกว้าง และระยะที่สายน้ำพุ่งเข้าหาแอ่ง
const FALLS = [
  [-94, 157, 5, 6], [-77, 162, 16, 13], [-64, 164, 6, 12], [-44, 167, 4, 7],
  [-29, 168, 10, 5], [-9, 169, 4, 1], [7, 169, 7, -1], [28, 168, 4, -2],
  [45, 166, 13, -6], [60, 164, 7, -5], [83, 158, 19, -15], [99, 154, 4, -11],
];
const BASIN = 210;
const FALL_SCALE = .68;
const VISTA_MIST = .12;
const BASIN_Y = 192;

// ให้ภาพผาและเส้นน้ำเคลื่อนไหวใช้ระยะเดียวกัน แม้ขณะเลื่อนกล้อง
function placeFalls(c, x) {
  c.translate(x, BASIN_Y);
  c.scale(FALL_SCALE, FALL_SCALE);
  c.translate(0, -BASIN);
}

function cascade(c, p, x, y, w, dx) {
  c.save(); c.translate(x, y);
  const h = BASIN - y, r = w * .5;
  const silk = lg(c, 0, 0, 0, h, [[0, p.shallow], [.12, p.foam], [.72, p.water], [1, p.foam]]);
  // ปากน้ำโค้งไปข้างหน้าแล้วตกลงตรง ๆ ปลายม่านน้ำฟุ้งออกเล็กน้อย
  c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -1.8, r, 0);
  c.bezierCurveTo(dx + r, 6, dx + r, h - 12, dx + r * 1.45, h);
  c.lineTo(dx - r * 1.45, h); c.bezierCurveTo(dx - r, h - 14, dx - r, 6, -r, 0);
  c.closePath(); c.globalAlpha = .86; c.fillStyle = silk; c.fill();
  c.strokeStyle = p.foam; c.lineCap = 'round';
  for (let i = 0; i < w; i += 1.8) {
    const a = i - r;
    c.lineWidth = .7 + .6 * Math.cos(i * 2);
    c.globalAlpha = .54 + .35 * Math.sin(4 * i + x);
    c.beginPath(); c.moveTo(a, .6);
    c.bezierCurveTo(dx + a, 7, dx + a, h - 13, dx + a * 1.36, h); c.stroke();
  }
  c.globalAlpha = .76;
  for (let j = -2; j <= 2; j++) {
    oval(c, dx + j * r * .65, h - .6, 2 + r * .36, 1.6 + Math.sin(x + j), p.foam);
  }
  haze(c, dx, h - 1, w + 9, 8, p.foam, .94);
  c.restore();
}

function headwaters(c, p, town) {
  c.save(); placeFalls(c, FALL_X);
  const rock = lg(c, 0, 153, 0, 215, [[0, p.moss], [.43, p.shadow], [.78, p.forest], [1, p.shallow]]);
  shape(c, rock, 'M-164 215 C-130 193 -162 143 -119 151 Q-4 189 120 149 C150 139 137 185 163 214Z');
  // ซอกหินและเถาวัลย์ใต้ขอบผา
  for (let i = 0; i < 49; i++) {
    const x = i * 5 - 120, y = 171 - x * x * .00125;
    c.globalAlpha = .24 + .14 * Math.sin(i * 17);
    oval(c, x, y + 22, 2.5 + Math.cos(i), 21, i % 2 ? p.stone : p.shadow);
    c.globalAlpha = .85;
    oval(c, x, y + 2, 3, 5 + 4 * Math.cos(i * 5), p.moss);
  }
  c.globalAlpha = 1;
  for (let x = -130; x <= 130; x += 7) crown(c, p, x, 169 - x * x * .00125, 5 + Math.cos(x * 4) * 2);
  haze(c, -18, 160, 108, 12, p.mist, .67);
  // แอ่งเขียวใสรับน้ำจากทุกสาย ก่อนลดระดับเป็นแม่น้ำโค้งลงไปทางเมือง
  const river = new Path2D(town ? 'M-136 212 Q0 207 128 211 C100 231 32 239 0 238 Q-110 236 -136 212Z' : 'M-136 212 Q0 207 128 211 Q103 232 30 234 C-18 235 -94 233 -57 240 C27 253 -34 267 -80 277 C-151 295 38 292 -26 338 Q-50 355 -15 402 H-232 C-278 360 -47 332 -119 309 C-235 273 -122 266 -74 260 C-20 253 -133 250 -113 234 Q-142 233 -136 212Z');
  c.save(); c.clip(river);
  c.fillStyle = lg(c, 0, 208, 0, 345, [[0, p.shallow], [.1, p.water], [.21, p.shallow], [.38, p.water], [.54, p.shallow], [.85, p.water], [1, p.shallow]]);
  c.fillRect(-250, 206, 400, 198);
  c.strokeStyle = p.foam; c.lineWidth = 2; c.globalAlpha = .74; c.stroke(river);
  c.globalAlpha = .38;
  for (let i = 0; i < 85; i++) {
    const y = 211 + (i * 13.7) % 98;
    oval(c, -24 + Math.sin(i * 37) * 114, y, 1.8 + i % 7, .38, p.foam);
  }
  for (const [x,,w,dx] of FALLS) haze(c, x + dx, 211, w * 1.4, 21, p.foam, .94);
  c.restore();
  for (const fall of FALLS) cascade(c, p, ...fall);
  haze(c, 0, 210, 132, 7, p.foam, .63);
  // ตลิ่งสองฝั่งกับสนและดอกไม้ป่า
  const bank = lg(c, 0, 170, 0, 265, [[0, p.forest], [.45, p.shadow], [.65, p.moss], [1, p.leaf]]);
  shape(c, bank, 'M-214 230 C-194 199 -170 212 -152 168 Q-144 146 -119 159 C-113 180 -127 204 -99 215 Q-63 225 -95 228 Q-121 230 -132 254Z M108 156 C164 141 141 181 177 192 Q218 201 220 228 L188 264 Q56 245 10 236 C35 225 91 226 97 209Z');
  // พุ่มไม้เลื้อยลงตามสองข้างผา ปล่อยช่องว่างให้เห็นแนวหินด้านล่าง
  for (const side of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const x = 113 + i * 5.6;
      const y = 155 + 48 / (1 + Math.exp((151 - x) / 6)) + 2 * Math.sin(i * 2 + side);
      crown(c, p, side * x, y, 8 + 2 * Math.sin(i));
    }
    for (let i = 0; i < 9; i++) {
      const x = side * (145 + 12 * Math.cos(i * 3));
      crown(c, p, x, 159 + i * 6, 10 + 4 * Math.sin(i + side));
    }
    haze(c, side * 153, 192, 63, 14, p.mist, .35);
  }
  pine(c, p, 113, 201, .93);
  pine(c, p, 92, 218, .55);
  for (const [x,y,k] of [[-120,201,13],[-114,213,15],[-97,222,12],[-121,225,9],[118,204,15],[98,214,14],[73,224,12],[54,229,9],[28,234,7]]) {
    crown(c, p, x, y, k);
    for (let j = 0; j < 4; j++) {
      oval(c, x + k * Math.sin(j * 4 + x), y - 1.4 + Math.cos(j * x), 1.5, 1.2, j % 3 ? p.bloom : p.sun);
    }
  }
  c.restore();
}

function landscape(c, S, town = false) {
  const p = palette(S);
  c.translate(0, -TOP);
  mountains(c, p);
  for (const hill of [[172,148,250,86],[317,162,189,70],[432,128,196,87],[655,116,194,108],
    [852,164,248,75],[1040,132,250,98],[1149,146,183,92],[1364,156,253,77]]) {
    hillside(c, p, ...hill);
  }
  haze(c, FALL_X, 157, 123, 21, p.mist, .94);
  c.fillStyle = lg(c, 0, 195, 0, 300, [[0, p.moss], [.51, p.leaf], [1, p.shadow]]);
  c.beginPath(); c.moveTo(0, 318);
  for (let x = 0; x <= WIDTH; x += 4) {
    const u = TAU * x / WIDTH;
    // ยกทุ่งตรงปากหุบเขาให้ต่อกับแอ่งน้ำแม้ต้นน้ำอยู่ไกลขึ้น
    const hill = 218 + 12 * Math.cos(8 * u) + 6 * Math.sin(14 * u);
    const valley = Math.exp(-(((x - FALL_X) / 155) ** 4));
    c.lineTo(x, hill + (BASIN_Y - hill) * valley);
  }
  c.lineTo(WIDTH, 318); c.fill();
  headwaters(c, p, town);
  // หมอกแทรกระหว่างต้นน้ำกับป่าริมแม่น้ำ ให้สีระยะไกลนุ่มกว่าแนวหน้า
  haze(c, FALL_X, BASIN_Y - 11, 172, 51, p.mist, .35);
  haze(c, FALL_X + 22, BASIN_Y + 6, 147, 10, p.mist, .3);
  // ป่าคลุมสันเขาด้านหน้า
  const ridge = lg(c, 0, 186, 0, 265, [[0, p.moss], [.38, p.forest], [1, p.ridge]]);
  for (const [x,y,w] of [[157,202,144],[292,216,125],[393,208,83],[656,209,117],[815,194,106],[945,222,122],
    [1112,203,111],[1262,221,135],[1426,202,133]]) {
    oval(c, x, y + 76, w, 76, ridge);
    for (let j = -6; j <= 6; j++) {
      const u = j / 8;
      crown(c, p, x + u * w, y + 3 + 76 * (1 - Math.sqrt(1 - u * u)), w * (.079 + .026 * Math.sin(j + x)));
    }
    haze(c, x, y + 27, w, 17, p.mist, .36);
  }
  c.fillStyle = lg(c, 0, 239, 0, 298, [[0, '#FFFFFF00'], [1, p.ridge]]);
  c.fillRect(0, 239, WIDTH, 80);

  // ผสมสีหมอกเฉพาะส่วนที่มีวิวตอนสร้างแคช ให้ท้องฟ้าและของบนระเบียงคงสีเดิม
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = VISTA_MIST;
  c.fillStyle = p.mist;
  c.fillRect(0, TOP, WIDTH, HEIGHT);
}

// ใช้ตำแหน่งร่วมกับม่านน้ำในภาพนิ่ง รวมเส้นน้ำและระลอกในสองเส้นทาง
function current(c, x, t) {
  c.save(); placeFalls(c, x);
  c.globalAlpha = .76 * (1 - VISTA_MIST);
  c.lineCap = 'round'; c.lineWidth = .88; c.strokeStyle = '#F6FFFFB0';
  c.beginPath();
  for (let i = 0; i < FALLS.length; i++) {
    const fall = FALLS[i], lip = fall[0], y = fall[1], w = fall[2], dx = fall[3];
    for (let j = 0; j < 2; j++) {
      const u = (t * (.012 + i % 3 * .002) + i * .37 + j * .56) % 1;
      const from = y + 1 + (BASIN - y - 2) * u;
      const length = Math.min(10 * u, BASIN - from - 1);
      const end = u + length / (BASIN - y - 2);
      const a = lip + w * (j - .5) * .44;
      c.moveTo(a + dx * (1 - (1 - u) ** 4), from);
      c.lineTo(a + dx * (1 - (1 - end) ** 4), from + length);
    }
  }
  c.stroke();
  c.beginPath(); c.fillStyle = '#F8FFFFCD';
  for (let i = 0; i < 14; i++) {
    const u = (t * .012 + i * .39) % 1;
    const r = Math.sin(u * Math.PI);
    const dx = i * 12 - 84 + u * 6, dy = BASIN - 6 * r;
    c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU);
    const sx = dx - 16 * u, sy = 213 + 14 * u;
    c.moveTo(sx + 4 * r, sy); c.ellipse(sx, sy, 4 * r, .54, 0, 0, TAU);
  }
  c.fill(); c.restore();
}

// เมฆสองทรงจากสูตร cloud() ของหน้ารางวัลเลเวล (tools/level-bg/paint.js)
// โหลดเมื่อมองฟ้าครั้งแรก ใช้ภาพเดียวทั้งในเลนส์และบนดาดฟ้า
export function puff(c, S, x, y, w, h, row = 0) {
  if (!clouds) {
    clouds = new Image();
    clouds.src = new URL('./roof-clouds.webp', import.meta.url).href;
  }
  if (!clouds.naturalWidth) return false;
  if (S.day > .99) {
    c.drawImage(clouds, 0, row * 340, 800, 340, x, y, w, h);
    return true;
  }
  if (cloudKey !== S.key) {
    const g = cloudTint ??= surface(480, 408, 1);
    g.clearRect(0, 0, 480, 408);
    g.drawImage(clouds, 0, 0, 480, 408);
    g.save(); g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = S.dusk * .65 + S.night * .64;
    for (const y0 of [0, 204]) {
      g.fillStyle = lg(g, 0, y0 + 28, 0, y0 + 195, [
        [0, mix3(S, '#FFFFFF', '#FFF4C2', '#E1B6FF')],
        [.52, mix3(S, '#F2EEFF', '#FFB298', '#9071CF')],
        [1, mix3(S, '#BFD3FF', '#A465B5', '#3B338E')]]);
      g.fillRect(0, y0, 480, 204);
    }
    g.restore(); cloudKey = S.key;
  }
  c.drawImage(cloudTint.canvas, 0, row * 204, 480, 204, x, y, w, h);
  return true;
}

function vistaImage(S) {
  if (lastKey !== S.key) {
    // แคชขนาด 2 เท่า เฉพาะแถบวิวกับเมฆ ไม่มีบัฟเฟอร์เต็มจอ
    vista ??= surface(WIDTH, HEIGHT, 2);
    vista.save(); vista.clearRect(0, 0, WIDTH, HEIGHT); landscape(vista, S); vista.restore();
    lastKey = S.key;
  }
  return vista.canvas;
}

// Crop the same painted valley for a stationary window, without a second landscape cache.
export function windowVista(c, S, width, height, focus) {
  const scale = Math.max(height / HEIGHT, width / WIDTH);
  c.drawImage(vistaImage(S), focus - FALL_X * scale, 0, WIDTH * scale, HEIGHT * scale);
}

function driftMist(c, left, right, shift, t, S) {
  // หมอกบาง ๆ ลอยผ่านไหล่เขา
  c.globalAlpha = .34 * S.day + .31 * S.dusk + .22 * S.night;
  for (let i = 0; i < 10; i++) {
    const w = 215 + i % 3 * 48, x = ((i * 350 + t * .061) % 3500) - 255 - shift;
    if (x < left - w || x > right) continue;
    puff(c, S, x, 135 + i % 4 * 8, w, w * .31, i % 2);
  }
}

// ขยายภูมิประเทศเดิมให้คลุมขอบเลนส์ทั้งสองด้าน รวมระยะเผื่อตอนเลื่อนสุด
export function drawScopeVista(c, view, t, S, fallsX, basinY) {
  const scale = 2;
  const top = basinY - (BASIN_Y - TOP) * scale;
  if (view.y1 <= top) return;
  const left = fallsX - FALL_X * scale;
  const x0 = (view.x0 - left) / scale, x1 = (view.x1 - left) / scale;
  c.save();
  c.translate(left, top);
  c.scale(scale, scale);
  c.translate(0, -TOP);
  c.drawImage(vistaImage(S), 0, TOP, WIDTH, HEIGHT);
  if (x0 < FALL_X + 108 * FALL_SCALE && x1 > FALL_X - 108 * FALL_SCALE) current(c, FALL_X, t);
  driftMist(c, x0, x1, 0, t, S);
  c.restore();
}

export function drawVista(c, camX, vw, t, S) {
  const image = vistaImage(S);
  c.save(); c.translate(camX, 0);
  c.globalAlpha = .64 * S.day + .42 * S.dusk + .27 * S.night;
  for (let i = 0; i < 11; i++) {
    const w = 158 + (i % 3) * 62, x = (i * 328 + t * .043) % 3608 - 342 - camX * .22;
    if (x < -w || x > vw) continue;
    puff(c, S, x, CLOUD_Y[i % 6], w, w * .41, i % 2);
  }
  c.globalAlpha = 1;
  for (let x = -(camX * .32 % WIDTH); x < vw; x += WIDTH) {
    c.drawImage(image, x, TOP, WIDTH, HEIGHT);
    const center = x + FALL_X, extent = 108 * FALL_SCALE;
    if (center > -extent && center < vw + extent) current(c, center, t);
  }
  driftMist(c, 0, vw, camX * .48, t, S);
  c.restore();
}

// The bridge draws its own perspective river from the pool downstream.
// Bake the western extension into the cache so fractional camera positions
// cannot leave a hairline gap between two translucent images.
const MARGIN = 720;
let townVista, townVistaKey;
export function drawTownVista(c, x, y, vw, t, S) {
  if (townVistaKey !== S.key) {
    const density = 1.25;
    const g = townVista ??= surface(WIDTH + MARGIN, HEIGHT, density);
    g.clearRect(0,0,WIDTH+MARGIN,HEIGHT);
    g.save();
    g.translate(MARGIN, 0);
    landscape(g, S, true);
    g.restore();
    // The mountain profile wraps at WIDTH. Reuse only the wooded end.
    g.drawImage(g.canvas, WIDTH * density, 0, MARGIN * density, g.canvas.height,
      0, 0, MARGIN, HEIGHT);
    townVistaKey = S.key;
  }
  c.save();
  c.translate(x, y - BASIN_Y - 10);
  // Keep a single waterfall on panoramic screens.
  const scaleX = Math.max(1, vw / 1500);
  c.scale(scaleX, 1);
  c.translate(-FALL_X, 0);
  c.globalAlpha *= .71;
  c.drawImage(townVista.canvas, -MARGIN, TOP, WIDTH + MARGIN, HEIGHT);
  if (x > -100 && x < vw + 100) current(c, FALL_X, t);
  c.restore();
}
