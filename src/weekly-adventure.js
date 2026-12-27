import { GROUND_Y, LEVEL, VIEW } from './config.js';
import { PATTERNS, spreadChunk } from './level.js';
import { drawHopeStar } from './render/hope-star.js';

export const CLASH_COST = 5;
const MISS_REFUND = 3;

const PICKUP_Y = GROUND_Y - 30;
const PICKUP_R = 12;

export class WeeklyAdventure {
  constructor(week) {
    this.week = week;
    this.index = 0;
    this.outcome = null;
    this.stars = 0;
    this.pendingClash = null;
    this.items = {};
    this.route = [];
    this.pickups = [];
    const { stages, item } = week.previewAdventure;
    let end = 0;
    // ใช้สูตรขยายท่อนเดียวกับ Level เพื่อให้เส้นชัยตรงกับสนามที่เล่นจริง
    this.stages = stages.map((stage) => {
      const start = end;
      for (const p of stage.patterns) {
        this.route.push({ p });
        const chunk = PATTERNS[p](0);
        end += spreadChunk(chunk, 0, chunk.width || LEVEL.chunkW);
      }
      for (const offset of stage.stars) this.pickups.push({ x: start + offset, kind: 'star' });
      if (stage.itemAt != null) this.pickups.push({ x: start + stage.itemAt, kind: 'item', id: item.id });
      return { name: stage.name, boss: stage.boss, start, end };
    });
  }

  get stage() { return this.stages[this.index]; }

  get itemCount() { return this.items[this.week.previewAdventure.item.id] || 0; }

  get canClash() { return !this.outcome && !this.pendingClash && this.stars >= CLASH_COST; }

  beginClash() {
    if (!this.canClash) return null;
    this.stars -= CLASH_COST;
    this.pendingClash = {};
    return this.pendingClash;
  }

  resolveClash(attempt, success) {
    if (!attempt || attempt !== this.pendingClash) return false;
    this.pendingClash = null;
    if (!success) this.stars += MISS_REFUND;
    return true;
  }

  progress(x) {
    const { start, end } = this.stage;
    return Math.max(0, Math.min(1, (x - start) / (end - start)));
  }

  finish(outcome) {
    if (this.outcome) return false;
    this.outcome = outcome;
    this.pendingClash = null;
    return true;
  }

  collect(hits) {
    for (const pickup of this.pickups) {
      if (pickup.got || !hits(pickup.x, PICKUP_Y, PICKUP_R)) continue;
      pickup.got = true;
      if (pickup.kind === 'star') this.stars++;
      else this.items[pickup.id] = (this.items[pickup.id] || 0) + 1;
    }
  }

  drawCourse(ctx, camera, tick) {
    for (const pickup of this.pickups) {
      const x = pickup.x - camera;
      if (pickup.got || x < -PICKUP_R || x > VIEW.W + PICKUP_R) continue;
      if (pickup.kind === 'star') drawHopeStar(ctx, x, PICKUP_Y, PICKUP_R, tick / 60);
      else {
        ctx.save();
        ctx.font = '22px "Segoe UI Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🍌', x, PICKUP_Y);
        ctx.restore();
      }
    }

    const x = this.stage.end - camera;
    if (x < 0 || x > VIEW.W) return;
    ctx.save();
    ctx.strokeStyle = '#fff3cc';
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 95);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
    ctx.restore();
  }

  drawHud(ctx, score) {
    ctx.save();
    ctx.fillStyle = 'rgba(51, 32, 58, .84)';
    ctx.beginPath();
    ctx.roundRect(VIEW.W / 2 - 190, VIEW.H - 50, 380, 42, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`ด่าน ${this.index + 1}/${this.stages.length} · ${this.stage.name}`, VIEW.W / 2, VIEW.H - 33);
    ctx.font = '13px sans-serif';
    ctx.fillText(`ดาว ${this.stars} · ไอเทม ${this.itemCount} · คะแนน ${score.toLocaleString('en-US')}`, VIEW.W / 2, VIEW.H - 16);
    ctx.restore();
  }
}
