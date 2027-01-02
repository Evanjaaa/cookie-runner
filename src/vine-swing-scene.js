/**
 * ต่อมินิเกมเถาวัลย์เข้ากับด่านจริง (ลานโล่งของด่าน 2) — แบบเดียวกับ banana-shuffle-scene.js
 * เรื่อง จังหวะ และภาพอยู่ใน vine-swing.js ทั้งหมด (ชุดเดียวกับหน้าแล็บ) ไฟล์นี้แค่ส่งกล้อง ตัวน้อง และเสียงให้ตรงกัน
 *
 * กดได้ทั้งปุ่มกระโดดของเกม (บนจอสัมผัสเหลือปุ่มเดียว เขียนว่า “กด!” · .stage.mini-jump) และแตะที่ไหนก็ได้บนฉาก
 */
import { VINE, VINE_FACE, VineSwing } from './vine-swing.js';
import { VINE_RUNIN } from './vine-setup.js';
import { BODY, GROUND_Y, PLAYER_X, SPEED } from './config.js';
import { drawCat2, mojiSkin } from './render/cat2.js';
import { drawCat2Run } from './render/cat2-run.js';
import { loadThief } from './render/minions/vine-thief.js';
import { drawScared } from './run-extras.js';
import { sfx } from './audio.js';

/** ย่อตัวส่ายก้นเล็งก่อนพุ่ง · เอนตัวไปข้างหน้าตอนลอยไปตะครุบ (หน้าแล็บใช้ตัวเดียวกัน) */
export function vineCatPose(c, x, y, k, f) {
  c.translate(x + k.squat * Math.sin(f * 0.75) * 1.5, y); if (k.lean) { c.translate(0, -40); c.rotate(k.lean); c.translate(0, 40); }
  if (k.squat) c.scale(1 + 0.1 * k.squat, 1 - 0.17 * k.squat);
}

export class VineSwingScene {
  static RUN_IN = VINE_RUNIN;
  /** เพลงตอนเล่น (PAGE_SONGS) */
  static SONG = 'mini2';
  /** โหลดภาพเจ้าปลีกล้วยไว้ก่อน จะได้อยู่ในฉากตั้งแต่เฟรมแรก */
  static warm() { loadThief().catch(() => {}); }

  constructor(game, seed = (Math.random() * 2 ** 31) | 0) {
    this.game = game; this.base = game.camera; this.live = true; this.acc = 0; this.hud = 1;
    const P = game.player, scene = this;
    this.play = new VineSwing({
      seed,
      sound: (n, ...a) => sfx[n]?.(...a),
      onStar: () => { game.weekly.stars++; },
      body: {
        get y() { return P.y; }, get onGround() { return P.onGround; },
        jump: () => P.jump(), boost: (vy) => { P.vy = vy; },
        // จบฉากแล้วเกมเป็นคนเดินตัวน้องเอง
        step: (speed, dt) => { if (scene.live) { P.update(dt, { speed, camera: game.camera, level: game.level, pitsSolid: true }); P.pendingJump = false; } },
      },
    });
    P.setSlide(false); P.pendingJump = false;
  }
  get cat() { return this.play.cat; }
  get cam() { return this.game.camera - this.base; }
  get shake() { return [0, 0]; }
  /** ให้กอหญ้าลู่ตามน้องเหมือนตอนวิ่งปกติ */
  get grassCat() { const P = this.game.player; return this.play.grassCat(this.game.camera, P.onGround && Math.abs(P.y - GROUND_Y) < 3); }
  get catX() { return PLAYER_X + this.game.player.ox + BODY.standW / 2; }

  /** เดินทีละเฟรมเต็ม: การกระโดดต้องตรงกับที่ฉากคำนวณจังหวะตะครุบไว้ทุกเครื่อง */
  step(dt) {
    const { game: g, play } = this;
    this.hud = Math.max(0, this.hud - dt / 22);
    for (this.acc += dt; this.acc >= 1 && this.live; this.acc -= 1) {
      const was = play.cam, air = !g.player.onGround;
      play.step(1);
      g.camera = this.base + play.cam; g.distance += play.cam - was; g.player.ox = play.cat.dx;
      if (air && g.player.onGround) g.particles.dust(PLAYER_X + g.player.ox + g.camera, GROUND_Y, 5);
      if (play.ph === 'done') { this.live = false; g.player.ox = 0; }
    }
  }
  /** หลังจบฉาก: ใบไม้กับป้ายจางต่อระหว่างวิ่ง · คืน false เมื่อเถากับพุ่มพ้นจอแล้ว */
  after(dt) {
    this.play.step(dt);
    if (!this.play.popping) this.hud = Math.min(1, this.hud + dt / 22);
    return this.hud < 1 || this.cam < VINE_RUNIN + VINE.bush + 120;
  }

  /** คำบนปุ่มกระโดดระหว่างมินิเกมนี้ (main.js) */
  get word() { return 'กด!'; }
  jump() { return this.live && this.play.jump(); }
  tap() { return this.live && this.play.press(); }
  hover() { return false; }
  choose() { return false; }

  draw(ctx) { this.play.draw(ctx, this.cam); }
  /** จอ iPad: เถากับลูกสมุนส่วนที่อยู่เหนือขอบบนของฉาก (game.js ตัดขอบให้แล้ว) */
  drawRoof(ctx) { this.play.draw(ctx, this.cam); }
  drawFront(ctx) { this.play.drawFront(ctx, this.cam); }
  drawScared(ctx) { const k = this.cat; if (k.scared > 0) drawScared(ctx, this.catX + 24, this.game.player.y - 104 - k.hop, this.play.f, k.scared); }

  /** ท่าของน้องในฉาก ส่งให้ game.drawRunCat: ยืนหันข้างตอนรอจังหวะ · ย่อตัวเล็ง · กระโดดกับวิ่งใช้ท่าปกติ */
  catOpt(skin) {
    const k = this.cat, f = this.play.f, moji = mojiSkin(skin), face = { ...moji.face, ...VINE_FACE[k.mood] };
    return {
      speed: Math.abs(k.speedK) * SPEED.run, stand: k.stand, key: `${k.stand}|${k.mood}|${k.squat > 0 || k.lean > 0}`, hop: k.hop,
      dx: k.scared > 0 && k.stand ? Math.sin(f * 1.7) * 0.9 * k.scared : 0,
      paint: (c, x, y, sc, r, tick) => {
        c.save(); vineCatPose(c, x, y, k, f);
        if (k.stand && this.game.player.onGround) drawCat2(c, 0, 0, sc / 0.93, { ...moji, face }, tick, { k: 1, shape: { turn: -0.6, noHang: 1, armFar: 1, side: 1 } });
        else drawCat2Run(c, 0, 0, sc, skin, tick, r, { face });
        c.restore();
      },
    };
  }
}
