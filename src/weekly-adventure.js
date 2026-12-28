import { GROUND_Y, LEVEL, LIVES, PLAYER_X, VIEW } from './config.js';
import { PATTERNS, spreadChunk } from './level.js';
import { stageById } from './stages.js';
import { drawHopeStar, drawHopeStarFall, HOPE_FALL } from './render/hope-star.js';
import { drawBananaItem } from './render/banana-kit.js';
import { fishPins, gladeOf, weeklyMap } from './weekly-map.js';

export const CLASH_COST = 5;
const MISS_REFUND = 3;

export const PICKUP_Y = GROUND_Y - 30;
const PICKUP_R = 12;
const FALL_FROM = 720;   // ดาวเริ่มร่วงเมื่อจุดลงเข้ามาถึงระยะนี้ของจอ — ลงถึงพื้นก่อนน้องวิ่งไปถึงราวหนึ่งในสามวินาที

/** ธงเส้นชัย — ธงชมพูเสาขาวแบบเดียวกับปลายแถบระยะบนจอ ปลายธงพลิ้วตามลม */
export function drawFinishFlag(ctx, x, tick) {
  const y = GROUND_Y, top = y - 132, w = 58, wave = (u) => Math.sin(tick * 0.09 - u * 3.4) * 4.2 * u;
  ctx.save();
  ctx.fillStyle = 'rgba(60, 90, 20, .22)';
  ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 20, 4, 0, 0, Math.PI * 2); ctx.fill();
  // ผืนธงหางแฉก
  ctx.beginPath();
  ctx.moveTo(x, top + 6);
  for (let i = 1; i <= 8; i++) ctx.lineTo(x + (w * i) / 8, top + 6 + i * 0.9 + wave(i / 8));
  ctx.lineTo(x + w - 13, top + 25 + wave(0.8));
  for (let i = 8; i >= 0; i--) ctx.lineTo(x + (w * i) / 8, top + 44 - i * 0.9 + wave(i / 8));
  ctx.closePath();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#F2618F'); g.addColorStop(0.35, '#FF8DB0'); g.addColorStop(0.7, '#F76C98'); g.addColorStop(1, '#FF9DBB');
  ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#B93A68'; ctx.stroke();
  ctx.fillStyle = g; ctx.fill();
  drawHopeStar(ctx, x + 23, top + 26 + wave(0.4), 9, 0, { fx: false, bob: false });
  // เสา + ลูกแก้วทองบนยอด
  ctx.beginPath(); ctx.roundRect(x - 4, top, 8, y - top + 2, 3.5);
  ctx.strokeStyle = '#9A7D92'; ctx.lineWidth = 2.4; ctx.stroke();
  const p = ctx.createLinearGradient(x - 4, 0, x + 4, 0);
  p.addColorStop(0, '#FFFFFF'); p.addColorStop(0.55, '#FFF6EC'); p.addColorStop(1, '#E3CEDA');
  ctx.fillStyle = p; ctx.fill();
  ctx.beginPath(); ctx.arc(x, top - 3, 6.2, 0, Math.PI * 2);
  ctx.strokeStyle = '#B4741F'; ctx.lineWidth = 2.4; ctx.stroke();
  const o = ctx.createRadialGradient(x - 2, top - 5, 0.5, x, top - 3, 6.4);
  o.addColorStop(0, '#FFF6C4'); o.addColorStop(0.5, '#FFD452'); o.addColorStop(1, '#F2AE2E');
  ctx.fillStyle = o; ctx.fill();
  ctx.restore();
}

/**
 * การผจญภัยหนึ่งชุด = 5 ด่าน แต่ละด่านเล่นแยกรอบ (ผู้ใช้ 28 ธ.ค. 2026)
 * อ็อบเจกต์นี้คือ "หนึ่งรอบเล่นของด่านเดียว" จบด่านแล้วสร้างตัวใหม่จาก save ของตัวเก่า
 *   entry = ของที่ถือเข้าด่านนี้ (แพ้ / ออกกลางทาง = เล่นด่านเดิมซ้ำด้วยชุดนี้)
 *   save  = จุดที่ต้องเริ่มครั้งหน้า (ผ่านด่าน = ด่านถัดไปพร้อมของที่เหลือ · ชนะบอส = จบชุด ไม่มีของติดไป)
 */
export class WeeklyAdventure {
  constructor(week, saved = null) {
    this.week = week;
    const { stages, item } = week.previewAdventure;
    this.stages = stages;
    this.entry = {
      week: week.week, index: 0, lives: LIVES.max, stars: 0, score: 0, fish: 0, items: {}, ...saved,
    };
    // จบชุดไปแล้ว = เริ่มการผจญภัยใหม่
    if (this.entry.index >= stages.length) this.entry = { week: week.week, index: 0, lives: LIVES.max, stars: 0, score: 0, fish: 0, items: {} };
    const { index, lives, stars, score, items } = this.entry;
    this.index = index;
    this.lives = lives;       // หัวใจตอนเข้าด่าน (ระหว่างเล่น Game เป็นคนถือยอดจริง)
    this.score = score;       // คะแนนสะสมจากด่านก่อนหน้า
    this.fish = this.entry.fish;   // ปลาที่พากลับบ้านแล้วจากด่านก่อน ๆ (โหลเริ่มว่างใหม่ทุกด่าน)
    this.stars = stars;
    this.items = { ...items };
    this.save = this.entry;
    this.outcome = null;
    this.clearing = 0;        // เฟรมที่วิ่งฉลองหลังเส้นชัย (0 = ยังไม่ถึง)
    this.pendingClash = null;

    const def = stages[index];
    const scene = def.scene ?? week.previewAdventure.scene;
    // แมพที่จัดและบันทึกจากหน้าออกแบบด่าน (weekly-map.js) มาก่อนเส้นทางตั้งต้น
    const map = def.patterns ? null : weeklyMap(scene);
    this.route = map ? map.route : def.patterns ? def.patterns.map((p) => ({ p })) : stageById(scene).route;
    // ของที่ปักไว้กับท่อน: ฝากไปกับท่อนตอนขยาย (สูตรเดียวกับ Level) ตำแหน่งจึงตรงกับสนามที่เล่นจริง เส้นชัยด้วย
    // แมพที่บันทึกไว้เก็บระยะจริงหลังขยายแล้ว จึงบวกแค่หัวท่อน
    const pins = [];
    const pin = (at) => { const p = typeof at === 'number' ? { x: at } : { ...at }; pins.push(p); return p; };
    const at = map ? map.pins : def;
    const starPins = at.stars.map(pin), itemPin = at.itemAt == null ? null : pin(at.itemAt), glade = at.glade ? pin(at.glade) : null;
    let end = 0; const heads = [];
    this.route.forEach((step, i) => {
      const chunk = (step.fn || PATTERNS[step.p])(0), mine = pins.filter((p) => p.step === i);
      if (!map) chunk.pickups = [...(chunk.pickups || []), ...mine];
      const from = end; heads.push(from);
      end += spreadChunk(chunk, 0, chunk.width || LEVEL.chunkW);
      for (const p of mine) p.x += from;
    });
    this.pickups = starPins.map(({ x, fall }) => ({ x, kind: 'star', fall }));
    if (itemPin) this.pickups.push({ x: itemPin.x, kind: 'item', id: item.id });
    this.stage = { name: def.name, boss: def.boss, scene, start: 0, end };
    this.gladeX = glade?.x;
    // จุดปลาปักเป้ากับลูกสมุนแย่งปลา — แมพที่บันทึกไว้ก่อนมีระบบนี้จะไม่มีช่องนี้ = วางให้เอง
    const where = (x) => { let step = heads.length - 1; while (step && heads[step] > x) step--; return { step, x: x - heads[step] }; };
    const auto = fishPins(this.route, glade && { ...where(glade.x), from: gladeOf(scene).from }, this.pickups.map((p) => where(p.x)));
    this.fishPins = ['puffers', 'thieves'].flatMap((k) => (at[k] || auto[k]).map((p) => ({ kind: k === 'puffers' ? 'puffer' : 'thief', x: heads[p.step] + p.x })));
    this.minigame = def.glade?.game ? { id: def.glade.game, used: false } : null;   // เกิดครั้งเดียวต่อรอบ
    this.place(0);
  }

  /** ท่อนแรกเริ่มที่พิกัดไหนของสนาม — ฉากหลังใช้ span ไล่ช่วงของด่านตามระยะกล้องจริง */
  place(startX) {
    this.startX = startX;
    // มินิเกมแพเลื่อนฉากหลังเพิ่มเองระหว่างที่ระยะของด่านหยุดรอ — ความยาวของฉากจึงรวมช่วงนั้นด้วย
    const g = this.gladeX == null ? null : gladeOf(this.stage.scene), more = g?.shift || 0, at = this.gladeX + startX - PLAYER_X;
    const camAt = (x) => startX + x - PLAYER_X, end = Math.max(1, camAt(this.stage.end) + more);
    this.shift = 0;
    this.span = { end, clearAt: this.gladeX == null || more ? undefined : at / end, ...(more ? { river: [at + g.river[0], at + g.river[1]] } : {}) };
  }

  /** ของที่ปักไว้ของระบบโหลปลา เป็นพิกัดสนามจริง เรียงตามระยะ (from = นับจากจุดนี้ไป) */
  fishPlan(from = 0) { return this.fishPins.filter((p) => p.x > from).map((p) => ({ ...p, x: p.x + this.startX })).sort((a, b) => a.x - b.x); }

  /** กล้องอยู่ตรงไหนเมื่อน้องยืนกลางลานมินิเกม */
  get gladeCam() { return this.startX + this.gladeX - PLAYER_X; }

  get last() { return this.index === this.stages.length - 1; }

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

  /** จบรอบของด่านนี้ครั้งเดียว: cleared | won | lost | quit */
  finish(outcome, { lives = this.lives, score = this.score, fish = 0 } = {}) {
    if (this.outcome) return false;
    this.outcome = outcome;
    this.pendingClash = null;
    const week = this.week.week;
    if (outcome === 'cleared') {
      this.save = { week, index: this.index + 1, lives, score, stars: this.stars, fish: this.fish + fish, items: { ...this.items } };
    } else if (outcome === 'won') this.save = { week, index: this.stages.length, fish: this.fish };
    return true;
  }

  /** ดาวที่ต้องร่วงลงมา เริ่มร่วงเมื่อจุดลงเข้าจอ — คืน true ในเฟรมที่มีดาวเริ่มร่วง (ให้เกมเล่นเสียง) */
  stepFalls(camera, dt) {
    let started = false;
    for (const pickup of this.pickups) {
      if (!pickup.fall || pickup.got) continue;
      if (pickup.ft != null) pickup.ft += dt;
      else if (pickup.x - camera < FALL_FROM) { pickup.ft = 0; started = true; }
    }
    return started;
  }

  collect(hits) {
    for (const pickup of this.pickups) {
      if (pickup.fall && !(pickup.ft >= HOPE_FALL.T * HOPE_FALL.ready)) continue;   // ยังลงมาไม่ถึง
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
      if (pickup.fall) { if (pickup.ft != null) drawHopeStarFall(ctx, x, PICKUP_Y, pickup.ft, tick / 60, pickup.x, PICKUP_R); }
      else if (pickup.kind === 'star') drawHopeStar(ctx, x, PICKUP_Y, PICKUP_R, tick / 60);
      else drawBananaItem(ctx, x, PICKUP_Y + Math.sin(tick * 0.06) * 3);
    }

    const x = this.stage.end - camera;
    if (x < 0 || x > VIEW.W) return;
    drawFinishFlag(ctx, x, tick);
  }

  drawHud(ctx, score) {
    ctx.save();
    // แผ่นวุ้นม่วงใสขอบครีม ฟอนต์เดียวกับแถบอื่นในเกม
    ctx.beginPath();
    ctx.roundRect(VIEW.W / 2 - 152, VIEW.H - 51, 304, 43, 21.5);
    ctx.fillStyle = 'rgba(78, 44, 88, .66)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 226, .7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = '700 14.5px Mali, sans-serif';
    ctx.fillText(`ด่าน ${this.index + 1}/${this.stages.length} · ${this.stage.name}`, VIEW.W / 2, VIEW.H - 32);
    ctx.fillStyle = '#FFE9B8';
    ctx.font = '700 12.5px Mali, sans-serif';
    ctx.fillText(`ดาว ${this.stars} · ไอเทม ${this.itemCount} · คะแนน ${score.toLocaleString('en-US')}`, VIEW.W / 2, VIEW.H - 16);
    ctx.restore();
  }
}
