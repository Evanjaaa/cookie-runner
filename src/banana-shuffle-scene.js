/**
 * ต่อมินิเกมต้นกล้วยซ่อนดาวเข้ากับด่านจริง (ลานโล่งท้ายด่าน 1)
 * เรื่อง จังหวะ และภาพอยู่ใน banana-shuffle.js ทั้งหมด (ชุดเดียวกับหน้าแล็บ) ไฟล์นี้แค่ส่งกล้อง ตัวน้อง และเสียงให้ตรงกัน
 *
 * live = โลกหยุด ฉากนี้คุมกล้องกับตัวน้อง (ไม่ชน ไม่เก็บของ ปุ่มกระโดด/หมอบพัก) · จบแล้วเกมวิ่งต่อจากจุดเดิม เศษดินค่อย ๆ จาง
 */
import { BananaShuffle, SHUFFLE_FACE, SHUFFLE_RUNIN } from './banana-shuffle.js';
import { BODY, GROUND_Y, PLAYER_X, SPEED } from './config.js';
import { drawCat2, mojiSkin } from './render/cat2.js';
import { drawCat2Run } from './render/cat2-run.js';
import { drawScared } from './run-extras.js';
import { sfx } from './audio.js';

export class BananaShuffleScene {
  /** ต้องเริ่มก่อนถึงกลางลานกี่หน่วย (กล้องค่อย ๆ หยุดตรงลานพอดี) */
  static RUN_IN = SHUFFLE_RUNIN;
  /** เพลงตอนเล่น (PAGE_SONGS) */
  static SONG = 'mini1';

  constructor(game, seed = (Math.random() * 2 ** 31) | 0) {
    this.game = game; this.base = game.camera; this.live = true; this.acc = 0; this.hud = 1;
    this.play = new BananaShuffle({
      seed,
      sound: (n, ...a) => sfx[n]?.(...a),
      onStar: () => { game.weekly.stars++; },
    });
    game.player.setSlide(false); game.player.pendingJump = false;
  }
  get cat() { return this.play.cat; }
  /** ระดับเพลงตอนนี้: เบาตั้งแต่เข้าฉาก ดังขึ้นเป็นปกติตอนเริ่มสลับที่ */
  get volume() { return this.play.volume; }
  /** ให้กอหญ้าลู่ตามน้องเหมือนตอนวิ่งปกติ ทั้งตอนวิ่งไปหาดาวและตอนถอยหลัง */
  get grassCat() { const P = this.game.player; return this.play.grassCat(this.game.camera, P.onGround && Math.abs(P.y - GROUND_Y) < 3); }
  get cam() { return this.game.camera - this.base; }

  step(dt) {
    const { game: g, play, cat } = this, P = g.player, was = play.cam;
    this.hud = Math.max(0, this.hud - dt / 22);
    play.step(dt);
    g.camera = this.base + play.cam; g.distance += play.cam - was;
    P.ox = cat.dx;
    // กระโดดค้างมาตอนเข้าฉาก = ลงพื้นตามปกติก่อน (ลานโล่งไม่มีของให้ชน) · ขาซอยตามความเร็วของเรื่อง
    const view = { speed: Math.abs(cat.speedK) * SPEED.run * (cat.back ? 1.35 : 1), camera: g.camera, level: g.level, pitsSolid: true };
    for (this.acc += dt; this.acc >= 1; this.acc -= 1) {
      if (P.update(1, view).justLanded) { g.particles.dust(PLAYER_X + P.ox + g.camera, GROUND_Y, 5); sfx.land(); }
      P.pendingJump = false;
    }
    if (play.ph === 'done') { this.live = false; P.ox = 0; }
  }
  /** hud 1 → 0: แถบหัวใจ คะแนน ชื่อด่าน เลื่อนหลบ ไม่ทับกล่องคำพูดกับป้าย (กลับมาเมื่อป้ายผลหายแล้ว)
   *  หลังจบฉาก: เศษดินกับป้ายจางต่อระหว่างวิ่ง · คืน false เมื่อเลิกวาดได้ */
  after(dt) {
    this.play.step(dt);
    if (!this.play.popping) this.hud = Math.min(1, this.hud + dt / 22);
    return this.hud < 1 || this.cam < SHUFFLE_RUNIN + this.play.o.slots[2] + 130;      // กองดินกองสุดท้ายพ้นจอแล้วค่อยเลิก
  }

  /** แตะจุดนี้ของฉาก (พิกัด 960 × 420) = เลือกต้น */
  tap(x, y) { return this.live && this.play.choose(this.play.hit(x, y)); }
  choose(slot) { return this.live && this.play.choose(slot); }
  hover(x, y) { this.play.hover = this.live ? this.play.hit(x, y) : -1; return this.play.hover >= 0; }

  /** ดินสั่น: พื้น ต้นไม้ และตัวน้องขยับ ฉากหลังอยู่นิ่ง · แกนตั้งขยับลงอย่างเดียว ขอบล่างจอจะได้ไม่เผยอ (iPad ต่อภาพจากแถวล่างสุด) */
  get shake() { const { f, quake: q } = this.play; return [Math.sin(f * 1.9) * q * 0.5, Math.abs(Math.cos(f * 2.3)) * q * 0.4]; }

  draw(ctx) { this.play.draw(ctx, this.cam); }
  drawFront(ctx) { this.play.drawFront(ctx, this.cam); }
  drawScared(ctx) { const k = this.cat; if (k.scared > 0) drawScared(ctx, this.catX + 24, this.game.player.y - 104 - k.hop, this.play.f, k.scared); }
  get catX() { return PLAYER_X + this.game.player.ox + BODY.standW / 2; }

  /** ท่าของน้องในฉาก ส่งให้ game.drawRunCat: ยืนหันข้าง · วิ่งถอยหลังเอนตัว · วิ่งปกติ */
  catOpt(skin) {
    const k = this.cat, f = this.play.f, moji = mojiSkin(skin), face = { ...moji.face, ...SHUFFLE_FACE[k.mood] };
    return {
      speed: Math.abs(k.speedK) * SPEED.run, stand: k.stand, key: `${k.stand}|${k.back}|${k.mood}`,
      hop: k.hop + (k.back ? Math.abs(Math.sin(f * 0.42)) * 5 : 0),
      dx: k.scared > 0 && k.stand ? Math.sin(f * 1.7) * 0.9 * k.scared : 0,
      paint: (c, x, y, sc, r, tick) => {
        // 0.93 = สัดส่วนภาพวิ่งต่อท่ายืนที่เมืองใช้
        if (k.stand && this.game.player.onGround) return drawCat2(c, x, y, sc / 0.93, { ...moji, face }, tick, { k: 1, shape: { turn: -0.6, noHang: 1, armFar: 1, side: 1 } });
        c.save(); c.translate(x, y); if (k.back) c.rotate(-0.3);
        drawCat2Run(c, 0, 0, sc, skin, tick, r, { face }); c.restore();
      },
    };
  }
}
