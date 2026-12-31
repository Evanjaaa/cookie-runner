// src/particles.js
import { COLORS } from './config.js';
import { partCount } from './graphics.js';

const TINT = {
  dust: 'rgba(255,243,226,.5)',
  mint: COLORS.mintLite,
  kibble: COLORS.kibbleLite,
  shrimp: COLORS.shrimpLite,
  jelly: COLORS.jellyLite,
  crystal: COLORS.crystalLite,
  letter: COLORS.letterLite,
  goldfish: '#FFD968',
  nip: COLORS.nipLite,
  crumb: COLORS.cat,
  // พรสวรรค์: ควันเงาม่วงเข้ม กับเศษกระจกฟ้าอ่อน
  shadow: 'rgba(92,40,140,.62)',
  mirror: '#DDF6FF',
};

// จำกัดเฉพาะเม็ดที่รอนำกลับมาใช้ ไม่จำกัดเม็ดที่กำลังแสดง
// แยกชนิดเพื่อไม่ให้สี แสง หรือแรงโน้มถ่วงติดไปกับฝุ่นและเศษของ
const FREE_DOTS = 128;
const FREE_TRAILS = 64;
class Dot {}
class Trail {}
const DEFAULT_RADIUS = [1.6, 3.2];
const DEFAULT_COLORS = ['#FFFFFF'];

export class Particles {
  constructor() {
    this.list = [];
    this.freeDots = [];
    this.freeTrails = [];
  }

  clear() {
    this.denseFrames = 0;
    this.halos = null;
    this.list.length = 0;
    this.freeDots.length = this.freeTrails.length = 0;
  }

  add(p) {
    // พรสวรรค์ส่งฟิลด์เพิ่มเติมได้ จึงไม่เก็บวัตถุเหล่านี้ใน pool
    this.list.push({ life: 24, max: 24, r: 3, vx: 0, vy: 0, kind: 'dust', ...p });
  }

  dot(x, y, vx, vy, r, kind, color) {
    const p = this.freeDots.pop() || new Dot();
    p.life = p.max = 26;
    p.r = r; p.vx = vx; p.vy = vy; p.kind = kind; p.color = color;
    p.x = x; p.y = y;
    this.list.push(p);
  }

  /** ระเบิดออกทุกทิศ ใช้ตอนเก็บเจลลี่หรือตาย
      color = สีเจาะจง (ไม่บอก = สีประจำชนิด) · จำนวนจริงหักตามระดับกราฟิก — ผู้เรียกไม่ต้องรู้ว่าตอนนี้เครื่องตั้งไว้ระดับไหน */
  burst(x, y, count, kind, power = 4.5, color) {
    for (let i = 0, n = partCount(count); i < n; i++) {
      this.dot(x, y, (Math.random() - 0.5) * power, (Math.random() - 0.5) * power,
        Math.random() * 3 + 1.5, kind, color);
    }
  }

  /** ฝุ่นลอยขึ้น ใช้ตอนกระโดดและลงพื้น */
  dust(x, y, count) {
    for (let i = 0, n = partCount(count); i < n; i++) {
      this.dot(x, y, -(Math.random() * 2 + 1), -(Math.random() * 1.6),
        Math.random() * 4 + 2, 'dust');
    }
  }

  /**
   * หางเม็ดที่ทิ้งไว้ข้างหลังตามชุดที่ใส่
   *
   * ── ทำไมไม่ต้องคำนวณให้มันไหลถอยหลังเอง ──
   * อนุภาคเก็บพิกัดเป็น "พิกัดโลก" ไม่ใช่พิกัดจอ (ดู draw ที่ลบ camera ออกตอนวาด)
   * เม็ดที่ปล่อยทิ้งไว้เฉย ๆ จึงอยู่กับที่ในโลก แล้วกล้องวิ่งหนีไปเอง
   * ผลที่เห็นคือหางลากตามหลังโดยไม่ต้องเขียนอะไรเพิ่มเลยสักบรรทัด
   *
   * cfg มาจากชุด (ดู trail ใน outfits.js) — สี รูปทรง อัตราปล่อย อยู่ที่นั่นทั้งหมด
   */
  trail(x, y, cfg) {
    const [r0, r1] = cfg.r || DEFAULT_RADIUS;
    const cols = cfg.colors || DEFAULT_COLORS;
    const p = this.freeTrails.pop() || new Trail();
    // สุ่มสี ทรง และมุมครั้งเดียวตอนเกิด คงลำดับการสุ่มเดิม
    p.x = x + (Math.random() - 0.5) * 10;
    p.y = y + (Math.random() - 0.5) * 14;
    p.vx = (cfg.drift ?? -0.6) + (Math.random() - 0.5) * 0.5;
    p.vy = (Math.random() - 0.5) * 0.5;
    p.r = r0 + Math.random() * (r1 - r0);
    p.color = cols[(Math.random() * cols.length) | 0];
    p.shape = Array.isArray(cfg.shape)
      ? cfg.shape[(Math.random() * cfg.shape.length) | 0]
      : (cfg.shape || 'dot');
    p.gravity = cfg.gravity ?? 0.05;
    p.glow = cfg.glow !== false;
    p.spin = Math.random() * Math.PI * 2;
    p.spinV = (Math.random() - 0.5) * (cfg.spin || 0);
    p.life = p.max = cfg.life || 42;
    p.kind = 'trail';
    this.list.push(p);
  }

  update(dt) {
    const L = this.list;
    let w = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i];
      p.life -= dt;
      if (!(p.life > 0)) {
        if (p instanceof Dot && this.freeDots.length < FREE_DOTS) this.freeDots.push(p);
        else if (p instanceof Trail && this.freeTrails.length < FREE_TRAILS) {
          p.color = p.shape = null;
          this.freeTrails.push(p);
        }
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // เม็ดหางพกแรงโน้มถ่วงของตัวเองมา ชนิดอื่นใช้ค่าประจำชนิดเหมือนเดิม
      p.vy += (p.gravity ?? (p.kind === 'dust' ? -0.02 : 0.12)) * dt;
      if (p.spinV) p.spin += p.spinV * dt;
      if (i !== w) L[w] = p;
      w++;
    }
    if (w !== L.length) L.length = w;
  }

  draw(ctx, camera) {
    let scale = 0;
    // คัดเฉพาะวงกลมที่พ้นขอบแน่นอน เผื่อพิกเซลเกลี่ยสีและใช้ขอบจริงหลังเลื่อนกล้อง
    // เม็ดเรืองแสงยังส่งให้ Canvas เสมอ เพราะเงาอาจล้ำกลับเข้าภาพ
    let left = -Infinity, right = Infinity, top = -Infinity, bottom = Infinity;
    if (this.list.length >= 8 && ctx.globalCompositeOperation === 'source-over'
      && !ctx.shadowBlur && !ctx.shadowOffsetX && !ctx.shadowOffsetY
      && (!ctx.filter || ctx.filter === 'none')) {
      const m = ctx.getTransform();
      if (!m.b && !m.c && m.a > 0 && m.d > 0) {
        if (m.a === m.d && m.a >= 1 && m.a <= 4 && ctx.imageSmoothingEnabled) scale = m.a;
        left = (-2 - m.e) / m.a;
        right = (ctx.canvas.width + 2 - m.e) / m.a;
        top = (-2 - m.f) / m.d;
        bottom = (ctx.canvas.height + 2 - m.f) / m.d;
      }
    }
    // Short bursts keep native shadows. Amortize stamp setup only under sustained load.
    let glowing = 0;
    if (scale && this.list.length >= 32 && typeof document !== 'undefined') {
      for (const p of this.list) if (p.glow && ++glowing >= 32) break;
    }
    this.denseFrames = glowing >= 32 ? (this.denseFrames || 0) + 1 : 0;
    const cache = this.denseFrames >= 4 ? (this.halos ??= new Map()) : null;
    let builds = 2;
    for (const p of this.list) {
      const a = p.life / p.max;
      const x = p.x - camera;
      const r = p.r * a;
      if (!p.shape && !p.glow && (x + r < left || x - r > right || p.y + r < top || p.y - r > bottom)) continue;
      ctx.globalAlpha = a;
      // สีของตัวเองมาก่อนเสมอ ชนิดที่ไม่ได้พกสีมาจึงใช้ตารางเดิมได้ตามปกติ
      ctx.fillStyle = p.color || TINT[p.kind] || TINT.dust;
      // แสงเรืองรอบเม็ด — จำเป็นกับหางเม็ด ไม่ใช่ของประดับ
      // เม็ดเล็ก ๆ สีอ่อนบนฉากที่มีสีเยอะจะจมหายไปเลยถ้าเป็นรูปทึบล้วน
      // ขอบฟุ้งทำให้มันอ่านเป็น "แสง" ซึ่งเด่นออกมาจากฉากได้โดยไม่ต้องทำให้ใหญ่จนเกะกะ
      const shape = SHAPES[p.shape];
      let nativeGlow = p.glow;
      if (cache && p.glow && r > 0 && r <= 6 && HALO_SHAPES.has(p.shape) && /^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(p.color)) {
        const key = scale + p.shape + p.color;
        let halo = cache.get(key);
        if (!halo && builds && cache.size < 24) {
          builds--;
          halo = makeHalo(shape, p.color, scale);
          if (halo) cache.set(key, halo);
        }
        if (halo) {
          const half = halo.height * r / (2 * HALO_R * scale);
          ctx.drawImage(halo, halo.height, 0, halo.height, halo.height, x - half, p.y - half, half * 2, half * 2);
          nativeGlow = false;
        }
      }
      if (nativeGlow) { ctx.shadowColor = p.color || '#FFFFFF'; ctx.shadowBlur = r * 3.2; }
      if (shape) shape(ctx, x, p.y, r, p.spin);
      else { ctx.beginPath(); ctx.arc(x, p.y, r, 0, Math.PI * 2); ctx.fill(); }
      if (nativeGlow) ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }
}

// ─────────────────────────────────────────────────────────────
// รูปทรงของเม็ดหาง — วาดในไฟล์นี้เองเพื่อไม่ให้ชั้นอนุภาคต้องพึ่งไฟล์ฝั่งวาดภาพ
//
// ทุกทรงถูกวาดที่รัศมีราว 2-5px เท่านั้น รายละเอียดจึงมองไม่เห็นอยู่แล้ว
// สิ่งเดียวที่แยกทรงออกจากกันได้จริงที่ขนาดนี้คือ "เงาร่าง" ทุกทรงจึงต้องต่างกัน
// ที่โครงร่างล้วน ๆ: แฉก / เหลี่ยม / ซี่ / หยด / รี — ไม่ใช่ต่างกันที่ลวดลายข้างใน
// ─────────────────────────────────────────────────────────────
// Keep the sharp vector on the main canvas. Only the soft halo is resampled.
// Draw the source inside the left tile so browsers cannot cull its offset shadow.
const HALO_R = 4;
const HALO_SHAPES = new Set(['heart', 'diamond', 'star', 'flower', 'drop']);
function makeHalo(shape, color, scale) {
  const cv = document.createElement('canvas');
  const size = 2 * Math.ceil(HALO_R * (scale * 1.25 + 6.4));
  cv.width = size * 2;
  cv.height = size;
  const g = cv.getContext('2d');
  if (!g) return null;
  g.fillStyle = g.shadowColor = color;
  g.shadowOffsetX = size;
  g.shadowBlur = HALO_R * 3.2;
  shape(g, size / 2, size / 2, HALO_R * scale, 0);
  return cv;
}

const SHAPES = {
  /** ดาวสี่แฉก — เอวคอด อ่านเป็นประกายแสง */
  star(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  },

  /** ข้าวหลามตัด — ขอบตรงคม อ่านเป็นเกล็ดทอง/อัญมณี ต่างจากดาวที่ขอบเว้า */
  diamond(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.66, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.66, y);
    ctx.closePath();
    ctx.fill();
  },

  /** เกล็ดหิมะ — ซี่หกแฉกบาง ๆ โปร่งกว่าทรงอื่นทั้งหมด */
  flake(ctx, x, y, r, spin = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = Math.max(0.8, r * 0.28);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.restore();
  },

  /** หยดน้ำ — ปลายแหลมบน ท้องกลมล่าง */
  drop(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 1.2);
    ctx.bezierCurveTo(x + r * 0.8, y - r * 0.2, x + r * 0.8, y + r * 0.7, x, y + r);
    ctx.bezierCurveTo(x - r * 0.8, y + r * 0.7, x - r * 0.8, y - r * 0.2, x, y - r * 1.2);
    ctx.fill();
  },

  /** หัวใจ — สองพูบนกับปลายแหลมล่าง อ่านออกแม้ที่ 3px เพราะเงาร่างไม่ซ้ำทรงไหน */
  heart(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.95);
    ctx.bezierCurveTo(x - r * 1.6, y - r * 0.35, x - r * 0.6, y - r * 1.2, x, y - r * 0.35);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.6, y - r * 0.35, x, y + r * 0.95);
    ctx.fill();
  },

  /** บัตรวีไอพี — สี่เหลี่ยมผืนผ้ามุมมน หมุนตีลังกา (เงาร่างเหลี่ยมยาว ไม่ซ้ำทรงไหน) · ชุดพี่ชาวี */
  card(ctx, x, y, r, spin = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.beginPath();
    ctx.roundRect(-r * 1.15, -r * 0.72, r * 2.3, r * 1.44, r * 0.25);
    ctx.fill();
    ctx.restore();
  },

  /** ดอกพิกุล — แปดกลีบมนรอบวง (เงาร่างกลมหยักเป็นลอน ไม่ซ้ำทรงไหน) · ชุดสไบไทย */
  flower(ctx, x, y, r, spin = 0) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = spin + (i * Math.PI) / 4, px = x + Math.cos(a) * r * 0.62, py = y + Math.sin(a) * r * 0.62;
      ctx.moveTo(px + r * 0.42, py);
      ctx.arc(px, py, r * 0.42, 0, Math.PI * 2);
    }
    ctx.fill();
  },

  /** ใบไม้ — วงรีเอียง หมุนช้า ๆ ให้ดูเหมือนใบที่กำลังร่วง */
  leaf(ctx, x, y, r, spin = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.25, r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
};
