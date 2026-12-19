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

// ทิวเขาไกลอิงสีของต้นน้ำในเมือง (bridge.js) ปรับแสงตามเวลา
function palette(S) {
  const blend = (day, dusk, night) => mix3(S, day, dusk, night);
  return {
    mist: blend('#FFF4F9', '#FFE1AC', '#B698E7'),
    far: blend('#B2C9F0', '#D791A0', '#58539E'),
    rock: blend('#C2B2EC', '#C47CAD', '#494399'),
    shade: blend('#9084CA', '#8D578D', '#302C76'),
    sun: blend('#F5DDFB', '#FFBD98', '#9985D1'),
    snow: blend('#FFFCFF', '#FFF2D1', '#DED9FF'),
    ice: blend('#DCE8FF', '#F7BFD1', '#958EE3'),
    pine: blend('#639DA9', '#805586', '#282967'),
    leaf: blend('#9DD9BF', '#E09590', '#5E61AA'),
    meadow: blend('#D8F0D0', '#FFD5A2', '#A085CD'),
    pool: blend('#62C4DD', '#9F9DDD', '#4F69BE'),
    water: blend('#ACEDFC', '#FFCCD1', '#79C3F3'),
    foam: blend('#FFFFFF', '#FFF9DA', '#DAF9FF'),
  };
}

function shape(c, fill, path) {
  c.fillStyle = fill;
  c.fill(new Path2D(path));
}

// รูปทรงเขาคงที่ตลอดวัน สีของหินและหิมะเปลี่ยนตามแสง
function summit(c, p, x, y, w, h, lean) {
  c.save(); c.translate(x, y); c.scale(w / 100, h / 100);
  c.transform(1, 0, lean, 1, 0, 0);
  const side = lg(c, 0, 0, 0, 100, [[0, p.sun], [.38, p.rock], [1, p.mist]]);
  shape(c, side, 'M-105 100 Q-68 74 -46 48 C-37 39 -35 34 -27 29 Q-20 24 -7 5 Q-1 -4 6 3 C21 21 20 23 34 32 Q42 37 48 49 Q58 66 108 100Z');
  const cool = lg(c, 0, 12, 0, 98, [[0, p.shade], [1, p.far]]);
  shape(c, cool, 'M-105 100 Q-68 74 -46 48 C-37 39 -35 34 -27 29 Q-20 24 -7 5 L0 1 Q-4 23 -17 39 L-11 37 Q-16 51 -39 69 L-26 64 L-66 100Z');
  c.save(); c.globalAlpha *= .55;
  shape(c, cool, 'M6 19 Q10 32 24 51 L13 45 Q16 59 30 75 L-5 52 L3 53 L-4 37 L3 39Z');
  shape(c, p.sun, 'M27 30 Q45 41 48 50 L64 68 L40 53 L42 60Z');
  c.restore();
  // ขอบหิมะเป็นคลื่นนุ่มเหมือนภูเขาที่มองจากสะพาน
  shape(c, p.snow, 'M-28 30 C-20 24 -16 17 -7 5 Q-1 -4 6 3 C19 18 19 23 31 30 Q26 31 19 26 Q16 25 17 30 C19 38 11 33 7 25 Q3 18 0 24 L-7 34 Q-14 42 -11 29 Q-10 23 -16 27 Q-22 31 -28 30Z');
  shape(c, p.ice, 'M-28 30 Q-21 25 -7 5 L0 .5 Q-3 14 -11 23 L-4 20 Q-5 26 -9 32 Q-7 21 -16 27 Q-22 31 -28 30Z');
  c.restore();
}

// แนวสนเล็กเรียงเป็นกลุ่มบนไหล่เขา ปลายกิ่งต้องไม่แย่งสายตาจากของบนระเบียง
function grove(c, p, x, y, scale) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const green = lg(c, 0, -22, 0, 7, [[0, p.leaf], [.72, p.pine], [1, p.rock]]);
  c.fillStyle = green;
  for (const [dx, k] of [[-17,.53], [-9,.84], [-3,.65], [4,1.12], [10,.74], [16,.42]]) {
    c.save(); c.translate(dx, 0); c.scale(k, k);
    c.fill(p.fir);
    c.restore();
  }
  for (let i = -3; i <= 3; i++) oval(c, i * 5.7, 3, 6, 4 + Math.cos(i * 3), green);
  c.restore();
}

// แม่น้ำเริ่มที่แอ่งใต้ม่านน้ำแล้วค่อย ๆ กว้างขึ้นทางเมือง
function headwaters(c, p) {
  c.save(); c.translate(FALL_X, 0);
  const grass = lg(c, 0, 184, 0, 273, [[0, p.far], [.5, p.meadow], [1, p.leaf]]);
  shape(c, grass, 'M-214 255 Q-63 179 0 200 Q94 192 223 260 L212 319 H-214Z');
  const stream = new Path2D('M-8 213 C-15 221 -97 219 -89 232 C-83 243 -28 235 -54 248 C-76 260 -171 251 -138 281 Q-124 294 -67 318 H49 C-9 278 -128 281 -65 266 C39 245 -31 235 -54 232 C-87 226 -3 227 13 213Z');
  c.save(); c.clip(stream);
  c.fillStyle = lg(c, -68, 212, -48, 280, [[0, p.pool], [.24, p.water], [.45, p.pool], [.78, p.water], [1, p.pool]]);
  c.fillRect(-150, 210, 208, 110);
  c.strokeStyle = p.foam; c.globalAlpha = .69; c.lineWidth = 1.8; c.stroke(stream);
  for (let i = 0; i < 52; i++) {
    const y = 220 + (i * 11.7) % 66;
    oval(c, -63 + Math.sin(i * 17) * 66, y, 3 + i % 8, .42, p.foam);
  }
  c.restore();
  // ผาหินทั้งสองฝั่ง ขอบชั้นหินมีพืชคลุม
  const cliff = lg(c, 0, 160, 0, 216, [[0, p.rock], [.45, p.shade], [1, p.far]]);
  shape(c, cliff, 'M-105 210 Q-67 204 -58 181 Q-52 168 -17 167 L18 167 Q45 164 66 197 L112 211 Q36 221 9 213 Q-31 204 -105 210Z');
  shape(c, p.rock, 'M-67 207 L-49 181 L-35 179 L-39 199 L-27 181 L-18 177 L-21 211Z M19 210 L17 176 Q41 178 47 200 L31 190 L35 212Z');
  const bank = lg(c, 0, 164, 0, 216, [[0, p.meadow], [.33, p.pine], [1, p.leaf]]);
  shape(c, bank, 'M-105 207 Q-81 203 -60 176 Q-35 156 -9 167 Q-20 171 -22 177 Q-40 176 -50 196 Q-62 211 -105 207Z M9 167 Q45 151 82 187 Q92 200 106 206 Q67 221 44 183 Q30 173 9 174Z');
  for (const [x,y,k] of [[-48,175,.67],[-27,168,.46],[36,165,.56],[54,175,.78],[-61,206,.91],[64,209,1.15],[29,207,.62]]) grove(c,p,x,y,k);
  // แนวพุ่มไม้ริมน้ำเว้นช่องตรงทางไหลออกของแอ่ง
  for (const [x,y,k] of [[-102,222,.78],[-121,233,1.1],[-14,228,.56],[12,234,.86],[38,224,.62]]) {
    oval(c, x, y + 1, 18 * k, 2.3 * k, p.leaf);
    for (let i = -2; i <= 2; i++) {
      const h = k * (3 + 1.8 * Math.cos(i * 2 + x));
      oval(c, x + i * 5 * k, y - h, 5.2 * k, h + 1, bank);
      oval(c, x + (i * 5 + 1) * k, y - h * 1.6, 1.5 * k, k, p.meadow);
    }
  }
  oval(c, 0, 213, 39, 6, p.pool);
  oval(c, -1, 213, 34, 4, p.water);
  oval(c, 0, 213, 25, 2, p.foam);
  const falls = lg(c, 0, 165, 0, 213, [[0, p.water], [.09, p.foam], [.44, p.water], [.78, p.pool], [1, p.foam]]);
  shape(c, falls, 'M-12 168 Q-9 164 11 166 C15 172 11 190 20 212 H-21 C-12 191 -15 175 -12 168Z');
  c.save(); c.globalAlpha = .8;
  shape(c, p.foam, 'M-12 168 Q-9 164 11 166 L10 168 Q2 167 -5 169 Q-10 175 -15 208 Q-14 188 -12 168Z M4 168 Q7 182 6 201 L9 191 L8 168Z M-1 176 L-3 202 L0 192Z M13 181 Q13 192 18 209 L14 206Z');
  c.restore();
  for (let i = -4; i <= 4; i++) oval(c, i * 4.4, 210 + Math.sin(i * 4), 5, 3 + Math.sin(i * 8), p.foam);
  const spray = c.createRadialGradient(0, 0, 2, 0, 0, 46);
  spray.addColorStop(0, p.foam); spray.addColorStop(1, '#FFFFFF00');
  c.translate(0, 210); c.scale(1, .38); c.globalAlpha = .68; c.fillStyle = spray; c.fillRect(-46, -46, 92, 92);
  c.restore();
}
function landscape(c, S) {
  const p = palette(S);
  p.fir = new Path2D('M-7 2 Q-8 0 -4 -5 Q-7 -4 -4 -10 L-2 -14 Q-4 -13 0 -23 Q4 -13 2 -14 L4 -10 Q7 -4 4 -5 Q8 0 7 2Z');
  c.translate(0, -TOP);
  c.fillStyle = lg(c, 0, 135, 0, 248, [[0, '#FFE5E600'], [1, p.mist]]);
  c.fillRect(0, 135, WIDTH, HEIGHT);
  // สันเขาไกลทั้งสองขอบต่อกันได้เมื่อเลื่อนกล้อง
  for (let j = 0; j < 2; j++) {
    c.fillStyle = lg(c, 0, 155, 0, 253, [[0, j ? p.rock : p.far], [1, p.mist]]);
    c.globalAlpha = .48 + j * .26;
    c.beginPath(); c.moveTo(0, 318);
    for (let x = 0; x <= WIDTH; x += 4) {
      const u = TAU * x / WIDTH;
      const y = 182 + 24 * j + 17 * Math.sin(4 * u + j * 4) + 8 * Math.cos(10 * u + j) + 3 * Math.cos(23 * u - j);
      c.lineTo(x, y);
    }
    c.lineTo(WIDTH, 318); c.fill();
  }
  c.globalAlpha = .42;
  for (const [x,y,w,h] of [[167,154,109,79],[375,161,85,87],[696,151,86,78],[867,174,110,67],[1215,160,137,72],[1440,142,125,96]]) {
    summit(c, p, x, y, w, h, .35 * Math.cos(x));
  }
  c.globalAlpha = .84;
  summit(c, p, 1002, 153, 156, 88, -.35);
  summit(c, p, 1107, 135, 107, 108, .28);
  summit(c, p, FALL_X - 66, 133, 139, 112, .12);
  summit(c, p, FALL_X + 69, 119, 127, 123, -.16);
  c.globalAlpha = 1;
  c.fillStyle = lg(c, 0, 156, 0, 251, [[0, '#FFE7F200'], [1, p.mist]]);
  c.fillRect(0, 156, WIDTH, 163);
  c.fillStyle = lg(c, 0, 190, 0, 300, [[0, p.far], [.55, p.leaf], [1, p.pine]]);
  c.beginPath(); c.moveTo(0, 318);
  for (let x = 0; x <= WIDTH; x += 4) {
    const u = TAU * x / WIDTH;
    c.lineTo(x, 218 + 12 * Math.cos(8 * u) + 6 * Math.sin(14 * u));
  }
  c.lineTo(WIDTH, 318); c.fill();
  headwaters(c, p);
  // ไหล่เขาที่โอบร่องน้ำ ปิดปลายทางฝั่งเมืองด้วยพุ่มไม้
  const ridge = lg(c, 0, 196, 0, 289, [[0, p.leaf], [.45, p.pine], [1, p.rock]]);
  for (const [x,y,w] of [[192,218,174],[343,226,98],[656,219,129],[816,206,128],[986,232,156],[1156,215,125],[1358,217,164]]) {
    for (let j = -2; j <= 2; j++) grove(c, p, x + 33 * j, y + 5 + 4 * j * j, .8 + .36 * Math.sin(x + j * 8));
    oval(c, x, y + 66, w, 67, ridge);
  }
  c.fillStyle = lg(c, 0, 233, 0, 300, [[0, '#FFDAC000'], [1, p.rock]]);
  c.fillRect(0, 233, WIDTH, 87);
}

// ขยับเฉพาะเส้นน้ำและเกล็ดแสง เก็บผา แอ่งน้ำ และละอองไว้ในภาพวิว
function current(c, x, t) {
  c.save(); c.translate(x, 0);
  c.lineCap = 'round'; c.lineWidth = 1.15; c.strokeStyle = '#F6FFFFBD';
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const u = (t * .58 + i * 13) % 39;
    const dx = (i - 3.5) * 2.6;
    c.moveTo(dx * (1 + u * u * .00033), 169 + u);
    c.lineTo(dx * (1 + (u + 6) ** 2 * .00033), 169 + Math.min(39, u + 6));
  }
  c.stroke();
  c.beginPath(); c.fillStyle = '#FAFFFFD9';
  for (let i = 0; i < 6; i++) {
    const u = (t * .017 + i * .37) % 1;
    const r = Math.sin(u * Math.PI);
    const dx = (i - 2.5) * (7 + u * 3), dy = 211 - 9 * r;
    c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU);
    const sx = -7 - 62 * u, sy = 217 + 6 * u + i % 3;
    c.moveTo(sx + 3 * r, sy); c.ellipse(sx, sy, 3 * r, .55, 0, 0, TAU);
  }
  c.fill();
  c.restore();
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

export function drawVista(c, camX, vw, t, S) {
  if (lastKey !== S.key) {
    // แคชขนาด 2 เท่า เฉพาะแถบวิวกับเมฆ ไม่มีบัฟเฟอร์เต็มจอ
    vista ??= surface(WIDTH, HEIGHT, 2);
    vista.save(); vista.clearRect(0, 0, WIDTH, HEIGHT); landscape(vista, S); vista.restore();
    lastKey = S.key;
  }
  c.save(); c.translate(camX, 0);
  c.globalAlpha = .64 * S.day + .42 * S.dusk + .27 * S.night;
  for (let i = 0; i < 11; i++) {
    const w = 158 + (i % 3) * 62, x = (i * 328 + t * .043) % 3608 - 342 - camX * .22;
    if (x < -w || x > vw) continue;
    puff(c, S, x, CLOUD_Y[i % 6], w, w * .41, i % 2);
  }
  c.globalAlpha = 1;
  for (let x = -(camX * .36 % WIDTH); x < vw; x += WIDTH) {
    c.drawImage(vista.canvas, x, TOP, WIDTH, HEIGHT);
    if (x + FALL_X > -38 && x + FALL_X < vw + 80) current(c, x + FALL_X, t);
  }
  // หมอกบาง ๆ ลอยผ่านไหล่เขา
  c.globalAlpha = .54 * S.day + .39 * S.dusk + .24 * S.night;
  for (let i = 0; i < 10; i++) {
    const w = 215 + i % 3 * 48, x = ((i * 350 + t * .061) % 3500) - 255 - camX * .48;
    if (x < -w || x > vw) continue;
    puff(c, S, x, 187 + i % 4 * 6, w, w * .31, i % 2);
  }
  c.restore();
}
