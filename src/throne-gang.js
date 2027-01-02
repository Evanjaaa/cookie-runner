// src/throne-gang.js
// ─────────────────────────────────────────────────────────────
// ท่าป่วนของแก๊งลูกสมุนตัวอ้วน (ด่าน 5 เฟส 3 ขึ้นไป · ผู้ใช้ 30 ธ.ค. 2026 "อยากให้บอสด่าน 5 ยาวกว่านี้ เอาตัวใหม่มาใส่ป่วน")
//   thief  ฉกดาวที่กำลังตก ทูนหัววิ่งหนี โปรยเปลือกกล้วยใส่ทาง = กระโดดข้าม · พอมันเหนื่อย เหยียบหัวเอาดาวคืนได้
//   ball   ม้วนตัวเป็นลูกบอล กลิ้งเรียดพื้น = กระโดด · เด้งสูง = หมอบ · เหยียบลูกที่กลิ้งได้ดาว
//   tower  ต่อตัวกันสองชั้นเดินเข้ามา = กระโดดสองชั้น · เหยียบตัวบนได้ หอคอยล้ม ได้ดาว
// แต่ละท่า = { make, step (คืน true = จบ), past (คืน true = พ้นตัวน้องแล้ว ท่าต่อไปเริ่มได้), back, front }
// ใช้ร่วมกับท่าเดิมใน throne-team.js (ตัวเรียก) · ภาพอยู่ที่ render/throne-gang.js
// ─────────────────────────────────────────────────────────────
import { GROUND_Y as G, SPEED } from './config.js';
import { drawHopeStarFall } from './render/hope-star.js';
import { BALL, drawBall, drawDizzy, drawGang, drawPeel, drawSweat, drawTwice, drawWhoosh, rollHeight } from './render/throne-gang.js';
import { drawAhead, drawNightLane } from './render/throne-team.js';

const RUN = SPEED.run, RIGHT = 1010, LEFT = -70;
const THIEF = { star: 566, high: 124, dash: 9.6, spot: 474, wind: 16, fly: 18, first: 34, gap: 78, rageGap: 66, rest: 48, tire: 3.1 };          // หน่วยพิกเซล/เฟรม
const ROLL = { warn: 26, speed: 9.2, gap: 74, rageGap: 68, hop: 270, r: 22 };          // hop = ระยะเด้งหนึ่งครั้ง (จุดสูงสุดตรงตัวน้องพอดี)
const TOWER = { warn: 26, speed: 8, up: 58, r: 21 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;

/** @param E เครื่องมือกลางจาก throne-team.js: { PX, HEAD, DUCK, play, fx, burst, dust, note, shake, hurt, hope, circHit, stomp } */
export function gangKinds(E) {
  const { PX, HEAD, DUCK, play, fx, burst, dust, note, shake, hurt, circHit, stomp } = E;
  const catX = (S) => PX + (S.gx || 0);
  /** ตามองน้องแมวเสมอ */
  const see = (S, x, up = 44) => { const dx = catX(S) - x, dy = S.P.y - 62 - (G - up), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 30); return [dx / d * k, dy / d * k]; };
  /** ชนตัวน้องตามภาพจริง (หัวถึงเท้า) */
  const touch = (S, x, y, r) => { const P = S.P, top = P.y - (P.sliding ? DUCK : HEAD), c = catX(S), nx = clamp(x, c - 15, c + 15), ny = clamp(y, top, P.y - 4); return S.inv <= 0 && (x - nx) ** 2 + (y - ny) ** 2 < r * r; };
  const bonk = (S, x, y) => { hurt(); fx('hit', x, y); play('bananaChuckle'); };

  // ── ฉกดาว ──
  const thief = {
    make: (rage) => ({ id: 'thief', f: 0, ph: 'star', t: 0, x: RIGHT, alt: 0, dir: -1, peels: [], left: rage ? 3 : 2, wait: THIEF.first, gap: rage ? THIEF.rageGap : THIEF.gap, has: false, pose: 'run' }),
    step(m, S, B, b) {
      const P = S.P, cat = catX(S); m.f++; m.t++;
      const go = (ph) => { m.ph = ph; m.t = 0; }, d = m.x - cat;
      if (m.ph === 'star') {          // ดาวกำลังร่วง มันวิ่งสวนเข้ามา
        if (m.f === 14) play('mobScurry'); if (m.f > 14) m.x -= THIEF.dash;
        if (m.x < THIEF.star + 118) { go('snatch'); m.x0 = m.x; play('mobJump'); }
      } else if (m.ph === 'snatch') {          // กระโดดคว้ากลางอากาศ
        const k = m.t / 30; m.pose = 'leap'; m.x = mix(m.x0, THIEF.star - 34, k); m.alt = Math.sin(Math.min(1, k) * Math.PI) * 62;
        if (!m.has && k >= 0.46) { m.has = true; play('starSnatch'); fx('star', THIEF.star, G - THIEF.high); note('ลูกสมุนฉกดาวไป! ไล่ตามเอาคืนกัน', 110); }
        if (k >= 1) { go('tease'); m.alt = 0; m.dir = 1; m.pose = 'run'; dust(m.x + S.cam, G, 4); play('bananaChuckle'); }
      } else if (m.ph === 'tease') {          // วิ่งนำหน้า หันมาแลบลิ้น แล้วโปรยเปลือก
        m.x += (THIEF.spot + 12 * Math.sin(m.f * 0.05) - m.x) * 0.05; m.wait--;
        const w = m.wait; m.alt = 0; m.pose = 'run';
        if (m.left > 0 && w <= THIEF.wind) { const k = clamp((THIEF.wind - w) / (THIEF.wind + 12), 0, 1); m.pose = 'tongue'; m.alt = Math.sin(k * Math.PI) * 22; if (w === THIEF.wind) play('mobAlert'); }
        if (m.left > 0 && w === 0) { m.peels.push({ x: m.x - 14, x0: m.x - 14, y: G - 62, t: 0, rot: 0 }); play('bananaPeelDrop'); }
        if (m.left > 0 && w <= -12) { m.left--; m.wait = m.left ? m.gap - 12 : THIEF.rest; }
        if (!m.left && m.wait <= 0) { go('tired'); note('มันเหนื่อยแล้ว! เหยียบหัวเอาดาวคืนมา', 110); play('bananaTired'); }
      } else if (m.ph === 'tired') {          // หมดแรง น้องวิ่งไล่ทัน
        m.x -= THIEF.tire * Math.min(1, m.t / 24);
        if (stomp(S, m.x, 66)) { go('flat'); m.has = false; note('ได้ดาวคืนแล้ว! ความหวัง +1', 90); }
        else if (d < 60 && P.onGround) { go('leap'); m.dir = -1; play('mobJump'); }
        else if (d < -60) go('leave');
      } else if (m.ph === 'leap') { const k = Math.min(1, m.t / 46); m.pose = 'leap'; m.x -= 4.4; m.alt = Math.sin(k * Math.PI) * (HEAD + 46); if (k >= 1) { go('leave'); play('bananaChuckle'); } }
      else if (m.ph === 'flat') { m.pose = 'shock'; m.alt = 0; m.x -= RUN; }
      else { m.pose = 'run'; m.dir = -1; m.alt = 0; m.x -= RUN + 1.6; }
      for (const p of m.peels) {
        p.t++; if (p.t <= THIEF.fly) { const k = p.t / THIEF.fly; p.x = p.x0 - 58 * k; p.y = mix(G - 62, G - 4, k * k) - Math.sin(k * Math.PI) * 26; p.rot = -k * 6.283; if (k >= 1) { dust(p.x + S.cam, G, 3); play('mobShakeOff'); } }
        else { p.x -= RUN; p.y = G - 4; p.rot = 0; }
        if (!p.hit && S.inv <= 0 && circHit(b, p.x, G - 8, 11) && p.t > THIEF.fly) { p.hit = true; hurt(); fx('hit', p.x, G - 12); play('bananaPeelHit'); }
      }
      m.peels = m.peels.filter((p) => p.x > LEFT && !p.hit);
      return (m.ph === 'leave' || m.ph === 'flat' || m.ph === 'leap') && m.x < LEFT && !m.peels.length;
    },
    past: (m) => m.x < LEFT,
    back(ctx, m, S, tt) {
      const next = m.peels.find((p) => p.x > catX(S) + 16); if (next || (m.ph === 'tease' && m.left > 0 && m.wait <= THIEF.wind + 8 && m.wait > 0)) drawNightLane(ctx, next ? next.x - 16 : m.x - 40, -20, G - 16, next ? 1 : clamp((THIEF.wind + 8 - m.wait) / 14, 0, 1), tt, 'low');
      if (!m.has && (m.ph === 'star' || m.ph === 'snatch')) drawHopeStarFall(ctx, THIEF.star, G - THIEF.high, m.f, tt, 1.7, 14);
      for (const p of m.peels) drawPeel(ctx, p.x, p.y, 1.05, p.rot, tt, p.t > THIEF.fly ? 0.7 : 0.2);
      drawGang(ctx, m.x, G, { pose: m.pose, t: m.f, dir: m.dir, alt: m.alt, star: m.has, look: see(S, m.x, 44 + m.alt), squash: m.ph === 'flat' ? 0.65 * Math.exp(-m.t / 12) + 0.2 : 0 });
      if (m.ph === 'tired') drawSweat(ctx, m.x - 16, G - 62, m.f); if (m.ph === 'flat') drawDizzy(ctx, m.x, G - 66, m.f);
    },
    front(ctx, m, S) { if (m.f > 2 && m.f < 34) drawAhead(ctx, 926, G - 46, (m.f - 2) / 32, S.f / 60); },
  };

  // ── ลูกบอล ──
  const high = E.low - BALL.r + 1;          // กลางลูกตอนลอยผ่านหัวน้องที่หมอบ (ท้องลูกพ้นหูพอดี)
  const ballAt = (q) => { if (q.low) return rollHeight(q.rot); const u = (((q.x - PX) / ROLL.hop + 0.5) % 1 + 1) % 1; return mix(BALL.mid - 2, G - high, 4 * u * (1 - u)); };
  const ball = {
    make: (rage, seq = rage ? 'lhl' : 'lh') => ({ id: 'ball', f: 0, set: [...seq].map((c, i) => ({ low: c === 'l', at: ROLL.warn + i * (rage ? ROLL.rageGap : ROLL.gap), x: RIGHT, h: 60, rot: 0, ph: 'roll', t: 0, press: 0 })) }),
    step(m, S) {
      m.f++;
      for (const q of m.set) {
        if (m.f < q.at) continue; q.t++; q.press *= 0.8;
        if (q.ph === 'flat') { q.x -= RUN; continue; }
        const was = q.h; q.x -= ROLL.speed; q.rot -= ROLL.speed / BALL.r * (q.low ? 0.8 : 0.42); q.h = ballAt(q);
        if (q.t === 1) play('mobDash');
        if (q.x < 940 && q.x > 0) { if (q.low ? q.t % 11 === 0 : q.down && q.h > was) { q.press = q.low ? 0 : 1; dust(q.x + S.cam, G, q.low ? 1 : 4); play(q.low ? 'ballRoll' : 'ballBoing'); } q.down = q.h < was; }
        if (q.ph === 'roll' && q.low && stomp(S, q.x, 58)) { q.ph = 'flat'; q.t = 0; note('เหยียบลูกบอลได้! ความหวัง +1', 90); }
        else if (q.ph === 'roll' && touch(S, q.x, G - q.h, ROLL.r)) { q.ph = 'gone'; bonk(S, catX(S) + 12, G - q.h); shake(4); }
      }
      return m.set.every((q) => q.x < LEFT);
    },
    past: (m, S) => m.set.every((q) => q.x < catX(S) - 56 || q.ph === 'flat'),
    back(ctx, m, S, tt) {
      const next = m.set.find((q) => q.ph === 'roll' && q.x > catX(S) + 20); if (next) { const k = clamp((m.f - next.at + 22) / 26, 0, 1); if (k > 0) drawNightLane(ctx, Math.min(640, next.x - 46), -20, next.low ? G - 18 : E.low - 14, k, tt, next.low ? 'low' : 'mid'); }
      for (const q of m.set) if (q.low && m.f >= q.at) paint(ctx, q, S, m.f);
    },
    /** ลูกที่เด้งข้ามหัวอยู่หน้าน้อง */
    front(ctx, m, S) { for (const q of m.set) if (!q.low && m.f >= q.at) paint(ctx, q, S, m.f); if (m.f < ROLL.warn + 8) drawAhead(ctx, 926, G - 46, m.f / (ROLL.warn + 8), S.f / 60); },
  };
  function paint(ctx, q, S, f) {
    if (q.ph === 'flat') { drawGang(ctx, q.x, G, { pose: 'shock', t: f, dir: -1, squash: 0.65 * Math.exp(-q.t / 12) + 0.2, look: see(S, q.x) }); drawDizzy(ctx, q.x, G - 66, f); return; }
    if (q.low) drawWhoosh(ctx, q.x, G - 28, clamp(q.t / 20, 0, 1)); drawBall(ctx, q.x, G, q.h, q.rot, { t: f, look: see(S, q.x, q.h), press: q.press });
  }

  // ── หอคอย ──
  const tower = {
    make: () => ({ id: 'tower', f: 0, x: RIGHT, ph: 'walk', t: 0 }),
    step(m, S) {
      m.f++; m.t++; if (m.f < TOWER.warn) return false;
      if (m.ph === 'walk') {
        m.x -= TOWER.speed; if (m.f % 14 === 0 && m.x < 930) { play('bananaRustle', 0.05); dust(m.x + S.cam, G, 1); }
        const top = topX(m);
        if (stomp(S, m.x + top, TOWER.up + 62, 40)) { m.ph = 'fall'; m.t = 0; shake(4); note('หอคอยล้มแล้ว! ความหวัง +1', 90); }
        else if (!m.hit && (touch(S, m.x, G - 28, TOWER.r) || touch(S, m.x + top, G - TOWER.up - 26, TOWER.r))) { m.hit = true; bonk(S, m.x - 8, S.P.y - 40); }
      } else m.x -= RUN;
      return m.x < LEFT - 60;
    },
    past: (m, S) => m.x < catX(S) - 60,
    back(ctx, m, S, tt) {
      if (m.ph === 'walk' && m.x > catX(S) + 40) { const k = clamp(m.f / 30, 0, 1); drawNightLane(ctx, Math.min(640, m.x - 40), -20, G - 20, k, tt, 'low'); drawTwice(ctx, catX(S) + 86, G - 44, k, tt); }
      if (m.f < TOWER.warn) return;
      if (m.ph === 'walk') { const s = Math.sin(m.f * 0.38), top = topX(m); drawGang(ctx, m.x, G, { pose: 'run', dir: -1, t: m.f * 0.9, look: see(S, m.x) }); drawGang(ctx, m.x + top, G, { pose: 'raise', dir: -1, t: m.f, alt: TOWER.up + 2 * Math.abs(s), rot: top * 0.014, shade: false, shake: Math.max(0, s), look: see(S, m.x, 104) }); return; }
      const k = Math.min(1, m.t / 26), z = 0.65 * Math.exp(-m.t / 12) + 0.2;          // ล้ม: ตัวล่างแบนกับที่ ตัวบนกลิ้งตกไปข้างหลัง
      drawGang(ctx, m.x, G, { pose: 'shock', dir: -1, t: m.f, squash: z, look: see(S, m.x) }); drawDizzy(ctx, m.x, G - 66, m.f);
      drawGang(ctx, m.x + 74 * k, G, { pose: 'shock', dir: -1, t: m.f + 9, alt: TOWER.up * (1 - k * k) + Math.sin(k * Math.PI) * 18, rot: k < 1 ? k * 6.283 : 0, squash: k < 1 ? 0 : Math.exp(-(m.t - 26) / 10) * 0.7, look: see(S, m.x + 74, 60) });
    },
    front(ctx, m, S) { if (m.f < TOWER.warn + 8) drawAhead(ctx, 926, G - 46, m.f / (TOWER.warn + 8), S.f / 60); },
  };
  const topX = (m) => 5 * Math.sin(m.f * 0.15) + 2 * Math.sin(m.f * 0.38);
  return { thief, ball, tower };
}

