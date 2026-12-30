/**
 * แถบดาวของด่านผจญภัย ใต้แถวหัวใจ (ผู้ใช้จัดหน้าจอใหม่ 30 ธ.ค. 2026 ตามภาพ "uiหน้าเกมweek")
 *   ช่องเทา = ดาวที่ยังไม่ได้ในด่านนี้ · ได้แล้ว = ดาวทองเต้นเบา ๆ · ตัวเลข "ได้แล้ว/ทั้งหมด"
 *   ดาวบนทาง: เด้งขึ้นตรงที่เก็บ แล้วโค้งบินเข้าช่อง · ดาวจากมินิเกม: รอแถบบนเลื่อนกลับมาก่อน แล้วบินออกจากเหนือหัวน้อง
 * พิกัดที่วาด = แถบบนของจอ (y นับจากขอบบนจริง) ดู drawWeeklyHUD ใน hud.js
 */
import { drawHopeStar, drawHopeStarBurst, starPath } from './hope-star.js';
import { PLAYER_X } from '../config.js';
import { sfx } from '../audio.js';

const POP = 24, FLY = 38, LAND = 34, R = 15.5, TAU = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
const back = (u) => { const c = 2, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };

export class StarTray {
  constructor(weekly) {
    this.w = weekly; this.base = this.seen = weekly.entry.stars;          // ดาวที่ถือมาจากด่านก่อนไม่นับในแถบนี้
    this.total = weekly.pickups.filter((p) => p.kind === 'star').length + (weekly.minigame ? 1 : 0);
    this.in = 0; this.fly = []; this.wait = 0; this.t = 0; this.bump = 99;
  }

  step(dt, game) {
    this.t += dt; this.bump += dt;
    while (this.seen < this.w.stars) {
      this.seen++; const at = this.w.got.shift();
      if (at) this.launch(at.x + this.w.startX - game.camera, at.y); else this.wait++;
    }
    if (this.wait && !game.mini) { this.wait--; this.launch(PLAYER_X + 20 + game.player.ox, game.player.y - 104); }
    this.fly = this.fly.filter((s) => {
      s.t += dt; if (s.t < POP + FLY) return true;
      this.in++; this.bump = 0; sfx.hopeStar(this.in + 1); sfx.heartLand(); return false;
    });
  }
  launch(x, y) { this.fly.push({ x, y, t: 0, n: this.in + this.fly.length }); sfx.hopeStar(1); }

  /** right = ขอบขวาของแถวหัวใจ/ปุ่มพัก · text(s, x, y) = ตัวหนังสือแบบเดียวกับแถบบน · top = ส่วนต่อเหนือฉาก (iPad) */
  draw(c, right, y, top, text) {
    const { total, t } = this; if (!total) return;
    const gap = 44, w = total * gap + 26, x1 = right - 38, x0 = x1 - w, h = 12, slot = (k) => x1 - 13 - gap / 2 - k * gap;          // ดวงแรกเข้าช่องติดตัวเลข
    const u = clamp(this.bump / LAND), jig = Math.exp(-4.5 * u) * Math.sin(u * 15) * (u < 1 ? 1 : 0);
    c.save(); c.translate((x0 + x1) / 2, y); c.scale(1 + jig * 0.03, 1 - jig * 0.16); c.translate(-(x0 + x1) / 2, -y);
    // รางวุ้นชมพู
    c.fillStyle = 'rgba(120,30,80,.2)'; c.beginPath(); c.roundRect(x0, y - h / 2 + 2.4, w, h, h / 2); c.fill();
    const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, '#FFD3E6'); g.addColorStop(0.5, '#FFB0D2'); g.addColorStop(1, '#F98DBB');
    c.fillStyle = g; c.beginPath(); c.roundRect(x0, y - h / 2, w, h, h / 2); c.fill();
    c.strokeStyle = 'rgba(255,247,240,.9)'; c.lineWidth = 1.3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(x0 + 6, y - h / 2 + 2, w - 12, 2.8, 1.4); c.fill();
    c.restore();
    for (let k = 0; k < total; k++) {
      const x = slot(k);
      if (k >= this.in) { this.empty(c, x, y); continue; }
      const last = k === this.in - 1, z = last ? 1 + 0.6 * jig : 1, hop = last && u < 1 ? Math.abs(Math.sin(u * Math.PI * 2)) * 7 * (1 - u) : Math.max(0, Math.sin(t * 0.05 + k * 1.3)) * 1.3;
      c.save(); c.translate(x, y - hop); c.scale(z, z); drawHopeStar(c, 0, 0, R, t / 60, { fx: false, bob: false, seed: k * 2 }); c.restore();
      if (last && u < 1) drawHopeStarBurst(c, x, y, u, 11);
    }
    const s = `${this.in}/${total}`, full = this.in >= total; c.save(); c.translate(right - 15, y); c.scale(1 + Math.max(0, jig) * 0.35, 1 + Math.max(0, jig) * 0.35); text(s, 0, 1, full); c.restore();
    for (const q of this.fly) this.drawFly(c, q, slot(Math.min(q.n, total - 1)), y, top);
  }
  empty(c, x, y) {
    const p = this.hole ??= starPath(R * 0.96);
    c.save(); c.translate(x, y); c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 2.6; c.stroke(p);
    c.fillStyle = '#AEB0BC'; c.fill(p); c.save(); c.clip(p); c.fillStyle = 'rgba(112,110,134,.3)'; c.beginPath(); c.ellipse(2, R * 0.75, R * 1.3, R * 0.72, 0, 0, TAU); c.fill(); c.restore();
    c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-R * 0.25, -R * 0.36, R * 0.17, R * 0.08, -0.6, 0, TAU); c.fill(); c.restore();
  }
  /** เด้งดึ๋งตรงที่เก็บ → โค้งขึ้นไปลงช่อง ทิ้งผงประกายตามทาง */
  drawFly(c, q, tx, ty, top) {
    const sy = q.y + top, up = sy - 46, a = clamp(q.t / POP), at = (v) => {
      const e = v < 0.5 ? 2 * v * v : 1 - (2 - 2 * v) ** 2 / 2, b = 1 - e, cx = mix(q.x, tx, 0.4), cy = Math.min(up, ty) - 6;
      return [b * b * q.x + 2 * b * e * cx + e * e * tx, b * b * up + 2 * b * e * cy + e * e * ty];
    };
    if (q.t < 30) drawHopeStarBurst(c, q.x, sy, q.t / 30, 13);
    if (q.t < POP) {
      const k = back(clamp(a * 1.35)), sq = Math.sin(a * Math.PI * 3) * 0.16 * (1 - a);
      c.save(); c.translate(q.x, mix(sy, up, k)); c.rotate((1 - a) ** 2 * -2.4); c.scale((0.8 + 0.75 * k) * (1 - sq), (0.8 + 0.75 * k) * (1 + sq)); drawHopeStar(c, 0, 0, R, this.t / 60, { bob: false }); c.restore(); return;
    }
    const v = clamp((q.t - POP) / FLY);
    for (let i = 1; i <= 9; i++) {
      const p = v - i * 0.035; if (p <= 0) break; const [x, y] = at(p), z = (1 - i / 10) * 4.4;
      c.save(); c.globalAlpha *= 1 - i / 10; c.fillStyle = ['#FFE48A', '#FFFFFF', '#FFC6E4'][i % 3]; c.translate(x + Math.sin(i * 2.3 + q.t * 0.2) * 5, y + Math.cos(i * 1.9) * 5); c.rotate(q.t * 0.1 + i); c.beginPath();
      for (let j = 0; j < 8; j++) { const r = j % 2 ? z * 0.3 : z, n = j / 8 * TAU; c.lineTo(Math.cos(n) * r, Math.sin(n) * r); } c.fill(); c.restore();
    }
    const [x, y] = at(v), z = mix(1.55, 1, v * v); c.save(); c.translate(x, y); c.rotate(Math.sin(v * Math.PI) * 0.5 + v * v * TAU); c.scale(z, z); drawHopeStar(c, 0, 0, R, this.t / 60, { fx: v < 0.85, bob: false }); c.restore();
  }
}
