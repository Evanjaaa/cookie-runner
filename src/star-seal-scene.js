/**
 * ต่อมินิเกมปลดผนึกดาวเข้ากับด่านจริง (ลานแท่นบูชาของด่าน 4) — แบบเดียวกับ banana-shuffle-scene.js
 * เรื่อง จังหวะ และภาพอยู่ใน star-seal.js ทั้งหมด (ชุดเดียวกับหน้าแล็บ)
 *
 * ฉากหลังของด่านอ่านอารมณ์ (มืด หมอก เงายักษ์ คำสาปคลาย ประตู) จาก game.weekly.span.mood ซึ่งก็คือ play.mood ก้อนเดียวกัน
 */
import { SEAL_FACE, StarSeal, warmStarSeal } from './star-seal.js';
import { SEAL_RUNIN } from './seal-setup.js';
import { BODY, GROUND_Y, PLAYER_X, SPEED } from './config.js';
import { drawCat2, mojiSkin } from './render/cat2.js';
import { drawCat2Run } from './render/cat2-run.js';
import { drawScared } from './run-extras.js';
import { sfx } from './audio.js';

export class StarSealScene {
  static RUN_IN = SEAL_RUNIN;
  /** เพลงตอนเล่น (PAGE_SONGS) */
  static SONG = 'mini4';
  /** วาดภาพแท่นกับผลึกเก็บไว้ก่อนออกวิ่ง ไม่ให้สะดุดตอนถึงแท่น */
  static warm() { warmStarSeal(); }

  constructor(game, seed = (Math.random() * 2 ** 31) | 0) {
    this.game = game; this.base = game.camera; this.live = true; this.acc = 0; this.hud = 1;
    this.play = new StarSeal({ seed, sound: (n, ...a) => sfx[n]?.(...a), onStar: () => { game.weekly.stars++; } });
    if (game.weekly.span) game.weekly.span.mood = this.play.mood;       // ค้างไว้ถึงจบด่าน: คำสาปคลายแล้ว ประตูเปิดให้เห็น
    game.player.setSlide(false); game.player.pendingJump = false;
  }
  under = true;      // วาดก่อนโหลปลา น้องกับโหลวิ่งผ่านหน้าแท่น
  get cat() { return this.play.cat; }
  /** เพลงตอนนี้ (game.syncMusic): เล่นเกม = เพลงมินิเกม · บอสมาขู่ = 'hush' เงียบ เหลือแค่เสียงบอส · บอสไปแล้ว = 'stage' เพลงของด่านจางกลับมาต่อจากที่ค้าง (ผู้ใช้ 2 ม.ค. 2027) */
  get tune() { const { play } = this; return play.menace ? 'hush' : play.ph === 'king' || play.ph === 'done' ? 'stage' : 'mini'; }
  get shake() { return this.play.shake; }

  step(dt) {
    const { game: g, play } = this, P = g.player, was = play.cam;
    this.hud = Math.max(0, this.hud - dt / 22); play.step(dt);
    g.camera = this.base + play.cam; g.distance += play.cam - was; P.ox = play.cat.dx;
    // กระโดดค้างมาตอนเข้าฉาก = ลงพื้นตามปกติก่อน
    const view = { speed: Math.abs(play.cat.speedK) * SPEED.run, camera: g.camera, level: g.level, pitsSolid: true };
    for (this.acc += dt; this.acc >= 1; this.acc -= 1) { if (P.update(1, view).justLanded) { g.particles.dust(PLAYER_X + P.ox + g.camera, GROUND_Y, 5); sfx.land(); } P.pendingJump = false; }
    if (play.ph === 'done') { this.live = false; P.ox = 0; }
  }
  /** หลังจบฉาก: แท่นบูชาค่อย ๆ พ้นจอทางซ้าย · คืน false เมื่อพ้นหมดแล้ว */
  after(dt) {
    const { play } = this; play.step(dt); play.cam = this.game.camera - this.base;
    if (!play.popping) this.hud = Math.min(1, this.hud + dt / 22);
    return this.hud < 1 || !play.gone;
  }

  /** แตะผลึก (พิกัดฉาก 960 × 420) หรือกดเลข 1–3 = หมุน */
  tap(x, y) { return this.live && this.play.turn(this.play.hit(x, y)); }
  choose(n) { return this.live && this.play.turn(n); }
  hover(x, y) { this.play.hover = this.live ? this.play.hit(x, y) : -1; return this.play.hover >= 0; }

  draw(ctx) { this.play.draw(ctx); }
  drawFront(ctx) { this.play.drawFront(ctx); }
  drawScared(ctx) { const k = this.cat; if (k.scared > 0) drawScared(ctx, PLAYER_X + this.game.player.ox + BODY.standW / 2 + 24, this.game.player.y - 104 - k.hop, this.play.f, k.scared); }

  /** ท่าของน้อง: ยืนหันข้างหน้าแท่น · ที่เหลือใช้ท่าวิ่งปกติ */
  catOpt(skin) {
    const k = this.cat, f = this.play.f, moji = mojiSkin(skin), face = { ...moji.face, ...SEAL_FACE[k.mood] };
    return {
      speed: Math.abs(k.speedK) * SPEED.run, stand: k.stand, key: `${k.stand}|${k.mood}`, hop: k.hop, dx: k.scared > 0 && k.stand ? Math.sin(f * 1.7) * 0.9 * k.scared : 0,
      paint: (c, x, y, sc, r, tick) => {
        if (k.stand && this.game.player.onGround) return drawCat2(c, x, y, sc / 0.93, { ...moji, face }, tick, { k: 1, shape: { turn: -0.6, noHang: 1, armFar: 1, side: 1 } });
        drawCat2Run(c, x, y, sc, skin, tick, r, { face });
      },
    };
  }
}
