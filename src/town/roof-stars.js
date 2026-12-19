// ท้องฟ้าบนดาดฟ้า ใช้เวลาเดียวกับฉาก และเก็บแสงฟุ้งไว้ในภาพเล็กตั้งแต่คืนแรก
import { TAU, hash } from './castle-hall.js';

function sprite(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w * 2; cv.height = h * 2;
  const c = cv.getContext('2d');
  c.scale(2, 2);
  return c;
}

function glow(c, x, y, r, rgb) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',.98)');
  g.addColorStop(.22, 'rgba(' + rgb + ',.43)');
  g.addColorStop(.55, 'rgba(' + rgb + ',.12)');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function gem(rgb) {
  const c = sprite(32, 32);
  glow(c, 16, 16, 16, rgb);
  c.translate(16, 16);
  c.fillStyle = '#FFFFF8';
  c.beginPath(); c.moveTo(0, -10);
  c.bezierCurveTo(.9, -2, 1, -1, 7.5, 0);
  c.bezierCurveTo(1, 1, .9, 2, 0, 10);
  c.bezierCurveTo(-.9, 2, -1, 1, -7.5, 0);
  c.bezierCurveTo(-1, -1, -.9, -2, 0, -10);
  c.fill();
  return c.canvas;
}

// จุดแสงเล็กไกลตาอยู่บนแผ่นเดียว ดาวเด่นด้านหน้าเปลี่ยนขนาดและความสว่างอิสระ
const TILE = 900;
const STARS = Array.from({ length: 36 }, (_, i) => ({
  x: (i + hash(i * 9)) * TILE / 36, y: 12 + hash(i * 3.7) * 144,
  phase: i * 2.4, speed: .018 + hash(i) * .034,
  r: i % 3 ? 2.7 + hash(i + 9) * 3 : 7 + hash(i * 1.2) * 4,
}));

function dust() {
  const c = sprite(TILE, 174);
  for (let i = 0; i < 124; i++) {
    const x = 2 + hash(i * 8.7) * (TILE - 4), y = 3 + hash(i * 2.3) * 166;
    c.fillStyle = i % 3 ? '#FFF8F2' : '#AEDFFF';
    c.globalAlpha = .24 + .51 * hash(i + 7);
    c.beginPath(); c.arc(x, y, .35 + hash(i * 13) * .67, 0, TAU); c.fill();
  }
  return c.canvas;
}

// ใช้เค้าโครงแมวและปลาทูตามกล้องดูดาว วางสองกลุ่มไว้คนละฝั่งของท้องฟ้า
const CAT = [[-40,0],[-34,-33],[-15,-17],[0,-20],[15,-17],[34,-33],[40,0],[29,20],[0,30],[-29,20]];
const FISH = [[-32,0],[-17,-12],[3,-14],[21,-3],[35,-15],[35,15],[21,3],[3,14],[-17,12]];
function constellation(points, rgb) {
  const c = sprite(120, 100);
  c.translate(60, 50);
  c.lineWidth = .85; c.strokeStyle = 'rgba(' + rgb + ',.64)';
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath(); c.stroke();
  for (const [x, y] of points) {
    glow(c, x, y, 7, rgb);
    c.fillStyle = '#FFFDF6'; c.beginPath(); c.arc(x, y, 1.45, 0, TAU); c.fill();
  }
  c.fillStyle = 'rgba(' + rgb + ',.95)';
  if (points === CAT) {
    for (const x of [-13, 13]) {
      c.beginPath(); c.ellipse(x, 2, 1.55, 2.3, 0, 0, TAU); c.fill();
    }
    c.beginPath(); c.moveTo(-2.8, 8); c.lineTo(2.8, 8); c.lineTo(0, 11); c.fill();
  } else {
    c.beginPath(); c.arc(-18, -1, 1.6, 0, TAU); c.fill();
  }
  return c.canvas;
}

function drawGroup(c, img, points, x, y, k, t, a, jewel) {
  c.globalAlpha = a * (.77 + .13 * Math.sin(t * .02));
  c.drawImage(img, x - 60 * k, y - 50 * k, 120 * k, 100 * k);
  for (let i = 0; i < points.length; i++) {
    const wave = .5 + .5 * Math.cos(t * .032 - i * TAU / points.length);
    const pulse = wave ** 4;
    const r = k * (5.6 + pulse * 6.7);
    c.globalAlpha = a * (.54 + .46 * pulse);
    c.drawImage(jewel, x + k * points[i][0] - r, y + k * points[i][1] - r, 2 * r, 2 * r);
  }
}

// หางฝุ่นโค้งสีชมพูและหางแก๊สสีฟ้าแยกปลาย เลื่อนทั้งชิ้น ไม่สร้างอนุภาคทุกเฟรม
function comet() {
  const c = sprite(196, 88);
  c.translate(169, 62);
  const plume = (rgb, w, y) => {
    const g = c.createLinearGradient(0, 0, -158, y);
    g.addColorStop(0, '#FFFFEF'); g.addColorStop(.23, 'rgba(' + rgb + ',.75)');
    g.addColorStop(.63, 'rgba(' + rgb + ',.28)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(-48, -15 - w, -160, y - w);
    c.quadraticCurveTo(-78, y * .44 + w, 0, 1); c.fill();
  };
  c.globalAlpha = .16; plume('151,202,255', 15, -46);
  c.globalAlpha = .32; plume('151,202,255', 8, -48);
  c.globalAlpha = .19; plume('255,166,222', 12, -26);
  c.globalAlpha = .4; plume('255,166,222', 6, -24);
  c.globalAlpha = .95; plume('255,230,174', 3, -32);
  plume('202,242,255', 1, -49);
  for (let i = 0; i < 35; i++) {
    const u = hash(5.8 * i);
    c.globalAlpha = (1 - u) * .9;
    c.fillStyle = i % 2 ? '#FFF8CD' : '#CDEFFF';
    c.beginPath(); c.arc(-10 - 146 * u, -3 - 39 * u + (hash(i) - .5) * (11 + u * 22), .5 + hash(i + 4), 0, TAU); c.fill();
  }
  c.globalAlpha = 1; glow(c, 0, 0, 22, '255,187,116');
  c.fillStyle = '#FFFEEC'; c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill();
  return c.canvas;
}

// ดาวตกและฝนดาวขอพรยังใช้รอบเวลาเดิม แยกแสงหางออกจากหัวดาวที่หมุน
function meteorTail(day) {
  const g = sprite(96, 58);
  const rgb = day ? '255,183,51' : '154,214,255';
  glow(g, 82, 44, 13, rgb);
  g.translate(82, 44); g.rotate(Math.atan2(32, 70));
  const tail = g.createLinearGradient(0, 0, -77, 0);
  tail.addColorStop(0, '#FFFFF3'); tail.addColorStop(.42, 'rgba(' + rgb + ',.76)');
  tail.addColorStop(1, 'rgba(' + rgb + ',0)');
  g.fillStyle = tail;
  for (const w of [3.4, 1.1]) {
    g.globalAlpha = w > 2 ? .32 : 1;
    g.beginPath(); g.moveTo(0, -w); g.lineTo(-77, 0); g.lineTo(0, w); g.fill();
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = '#FFFADC'; g.globalAlpha = .8 - i * .08;
    g.beginPath(); g.arc(-7 - i * 6, Math.sin(i * 11) * 4, .84, 0, TAU); g.fill();
  }
  return g.canvas;
}

let goldTail, blueTail;
export function drawMeteorTail(c, x, y, day) {
  const image = day ? (goldTail ??= meteorTail(true)) : (blueTail ??= meteorTail(false));
  c.drawImage(image, x - 82, y - 44, 96, 58);
}

let art;
export function drawRoofStars(c, camX, vw, t, a, moonX, moonY) {
  art ??= {
    dust: dust(), gems: [gem('255,207,117'), gem('140,225,255'), gem('255,157,221')],
    cat: constellation(CAT, '255,225,164'), fish: constellation(FISH, '164,237,255'), comet: comet(),
  };
  c.save(); c.translate(camX, 0);
  const k = Math.min(1, vw / 760);
  const cat = vw * .265 - camX * .026, fish = vw * .64 - camX * .014;
  for (let x = -(camX * .08 % TILE); x < vw; x += TILE) {
    c.globalAlpha = a; c.drawImage(art.dust, x, 0, TILE, 174);
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i], sx = x + s.x;
      if (sx < -15 || sx > vw + 15) continue;
      // เว้นขอบดวงจันทร์และเส้นกลุ่มดาวไว้ แม้ขณะเดินเลื่อนฉาก
      const space = Math.min(Math.hypot(sx - moonX, s.y - moonY) - 42,
        Math.hypot(sx - cat, s.y - 77) - 41 * k, Math.hypot(sx - fish, s.y - 96) - 32 * k);
      if (space < 0) continue;
      const tw = .5 + .5 * Math.sin(t * s.speed + s.phase);
      const r = s.r * (.55 + .6 * tw);
      c.globalAlpha = a * (.32 + .68 * tw) * Math.min(1, space / 19);
      c.drawImage(art.gems[(i + Math.floor(i / 3)) % 3], sx - r, s.y - r, 2 * r, 2 * r);
    }
  }
  // ให้กลุ่มดาวค่อย ๆ จางเมื่อดวงจันทร์เคลื่อนผ่าน
  const catLight = Math.min(1, Math.max(0, (Math.hypot(cat - moonX, 77 - moonY) - 42 * k) / 32));
  const fishLight = Math.min(1, Math.max(0, (Math.hypot(fish - moonX, 96 - moonY) - 42 * k) / 32));
  drawGroup(c, art.cat, CAT, cat, 77, k, t, a * catLight, art.gems[0]);
  drawGroup(c, art.fish, FISH, fish, 96, .92 * k, t + 62, a * fishLight, art.gems[1]);
  const u = (t + 44) % 1080 / 560;
  if (u < 1) {
    const x = vw * (.35 + .19 * u), y = 59 + 52 * u;
    c.globalAlpha = a * Math.min(1, u * 5, (1 - u) * 4);
    c.drawImage(art.comet, x - 169 * k, y - 62 * k, 196 * k, 88 * k);
    const r = k * (16 + 3 * Math.sin(t * .055));
    c.drawImage(art.gems[0], x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}
