/**
 * ต่อมินิเกมแพกล้วยเข้ากับด่านจริง (ลานโล่งของด่าน 3) — แบบเดียวกับ vine-swing-scene.js
 * เรื่อง จังหวะ และภาพอยู่ใน raft-run.js ทั้งหมด (ชุดเดียวกับหน้าแล็บ)
 *
 * ต่างจากเถาวัลย์: ใช้ทั้งปุ่มกระโดดและหมอบ (.stage.mini-raft) แพโยกแรงใช้ปุ่มสกิล (aim) ตกน้ำแล้วแตะป้ายเริ่มใหม่ (tap) · ระหว่างอยู่บนแพ กล้องของด่านหยุด
 * แต่ฉากหลังเลื่อนต่อด้วย game.weekly.shift (ระยะทาง เวลา และสิ่งกีดขวางของด่านจึงหยุดรอ)
 */
import { RaftRun } from './raft-run.js';
import { RAFT_RUNIN, RAFT_SHIFT } from './raft-setup.js';
import { BODY, GROUND_Y, PLAYER_X, SPEED } from './config.js';
import { drawRaftCat } from './render/raft-cat.js';
import { drawScared } from './run-extras.js';
import { sfx } from './audio.js';

export class RaftRunScene {
  static RUN_IN = RAFT_RUNIN;
  /** เพลงตอนเล่น (PAGE_SONGS) */
  static SONG = 'mini3';

  constructor(game, seed = (Math.random() * 2 ** 31) | 0) {
    this.game = game; this.base = game.camera; this.live = true; this.acc = 0; this.hud = 1;
    const P = game.player, scene = this;
    this.play = new RaftRun({
      seed,
      sound: (n, ...a) => sfx[n]?.(...a),
      onStar: () => { game.weekly.stars++; },
      body: {
        get y() { return P.y; }, get onGround() { return P.onGround; }, get sliding() { return P.sliding; },
        jump: () => P.jump(), slide: (on) => P.setSlide(on),
        // จบฉากแล้วเกมเป็นคนเดินตัวน้องเอง
        step: (speed, dt) => { if (!scene.live) return; P.update(dt, { speed, camera: game.camera, level: game.level, pitsSolid: true }); if (P.pendingJump) { P.pendingJump = false; if (P.jump()) sfx.double(); } },
      },
    });
    P.setSlide(false); P.pendingJump = false;
  }
  get cat() { return this.play.cat; }
  get shake() { const k = this.play.bump, t = this.play.t; return k > 0.6 ? [Math.sin(t * 1.9) * 5 * (k - 0.6), Math.cos(t * 2.3) * 4 * (k - 0.6)] : [0, 0]; }

  step(dt) {
    const { game: g, play } = this;
    this.hud = Math.max(0, this.hud - dt / 22);
    for (this.acc += dt; this.acc >= 1 && this.live; this.acc -= 1) {
      const was = play.cam, air = !g.player.onGround;
      play.step(1);
      g.camera = this.base + play.cam; g.distance += play.cam - was; g.weekly.shift = play.shift;
      if (air && g.player.onGround && !play.cat.raft) g.particles.dust(PLAYER_X + g.camera, GROUND_Y, 5);
      if (play.ph === 'done') { this.live = false; g.player.setSlide(false); }
    }
  }
  /** หลังจบฉาก: แม่น้ำค่อย ๆ พ้นจอทางซ้ายระหว่างวิ่ง · คืน false เมื่อพ้นหมดแล้ว */
  after(dt) {
    const { play } = this; play.step(dt); play.w = this.game.camera - this.base + RAFT_SHIFT;
    if (!play.popping) this.hud = Math.min(1, this.hud + dt / 22);
    return this.hud < 1 || !play.gone;
  }

  jump() { return this.live && this.play.jump(); }
  slide(on) { if (this.live) this.play.slide(on); }
  skill() { return this.live && this.play.skill(); }
  /** ปุ่มสกิลโผล่เฉพาะตอนแพโยกแรง (updateYarnPad ใน main.js) */
  get aim() { return this.live && this.play.brace ? 'brace' : 'off'; }
  /** ตกน้ำ/เกมโอเวอร์ = ซ่อนปุ่มทั้งหมด แตะจอตรงไหนก็เริ่มใหม่ได้ */
  get busy() { return this.play.down; }
  get tap() { return this.live && this.play.ph === 'over' ? () => this.play.retry() : undefined; }
  hover(x, y) { return this.live && this.play.hot(x, y); }
  choose() { return false; }

  draw(ctx) { this.play.draw(ctx, this.base); }
  /** ช่วงผืนน้ำบนจอ — เกมเว้นพื้นดินตรงนี้ */
  get open() { return this.play.open; }
  drawFront(ctx) { this.play.drawFront(ctx); }
  drawDeep(ctx, deep) { this.play.drawDeep(ctx, deep); }
  drawScared(ctx) { const k = this.cat; if (k.scared > 0) drawScared(ctx, PLAYER_X + BODY.standW / 2 + 24, this.game.player.y - 104 - k.hop, this.play.f, k.scared); }

  /** ท่าของน้อง: ยืนหันข้างบนแพ · หมอบ กระโดด วิ่ง ใช้ท่าปกติ · hop = ขึ้นลงตามแพ */
  catOpt(skin) {
    const { play } = this, k = this.cat, f = play.f, F = play.fall, on = this.game.player.onGround;
    k.hop = play.catHop;
    return {
      speed: Math.abs(k.speedK) * SPEED.run, stand: k.stand, key: `${k.stand}|${k.mood}|${F ? play.pf : ''}`, hop: k.hop, shade: F ? Math.max(0, 1 - play.pf / 12) : 1,
      dx: k.dx + (k.scared > 0 && k.stand ? Math.sin(f * 1.7) * 0.9 * k.scared : 0),
      paint: (c, x, y, sc, r, tick) => drawRaftCat(c, x, y, sc, play, skin, tick, r, on),
    };
  }
}
