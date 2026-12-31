// src/throne-scene.js
// ─────────────────────────────────────────────────────────────
// อารมณ์ของลานบัลลังก์ (สนามบอสด่าน 5) — แปลงสถานะบอสเป็นแสงของฉาก
//   เฟส 1 โคมทอง (heat 0) · 2 โคมม่วงหมอกลง (1) · 3 ฟ้าเริ่มชมพู บัลลังก์แตกรอยแรก (1.55) · 4 ชมพูม่วง ร้าวเกือบทั้งตัว (2) · 5 ฟ้าแดงเพลิง เศษบัลลังก์ลอย (storm 1)
//   บอสแพ้ → dawn 0→1 คำสาปแตก ฟ้าสาง
//   กองเชียร์บนกำแพง: เด้งเชียร์ตอนน้องเจ็บ ลงไปช่วยทีละตัวตอนถึงคิว วิ่งหนีตอนบอสแพ้
// ภาพอยู่ที่ render/throne.js (ฉาก) กับ render/throne-team.js (ลูกสมุน)
// ─────────────────────────────────────────────────────────────
import { CROWD, GANG_SEATS, drawFan, warmFans } from './render/throne-team.js';

const HEAT = [0, 1, 1.55, 2, 2], CRACK = [0, 0, 0.34, 0.7, 1], EASE_T = 84, GANG_AT = 2, SEATS = [...CROWD, ...GANG_SEATS], DAWN_AT = 1.6, DAWN_T = 2.1, CHEER = 72;
const toward = (v, to, by) => v < to ? Math.min(to, v + by) : Math.max(to, v - by);

export class ThroneMood {
  constructor() { this.f = 0; this.heat = 0; this.crack = 0; this.storm = 0; this.was = [0, 0, 0]; this.k = 1; this.hits = 0; this.dawn = 0; this.cheer = 0; this.fled = 0; this.fans = SEATS.map((s) => ({ up: s.gang ? 0 : 1, busy: false, gang: !!s.gang })); this.crowd = this.crowd.bind(this); }

  /** เรียกครั้งเดียวต่อเฟรมเกม · boss = สถานะบอส hurt = น้องเพิ่งเจ็บ */
  step(boss, hurt = false) {
    this.f++; warmFans();
    const n = Math.min(4, boss.crack); if (n !== this.hits) { this.hits = n; this.was = [this.heat, this.crack, this.storm]; this.k = 0; }
    if (this.k < 1) { this.k = Math.min(1, this.k + 1 / EASE_T); const u = this.k * this.k * (3 - 2 * this.k), [h, c, s] = this.was; this.heat = h + (HEAT[n] - h) * u; this.crack = c + (CRACK[n] - c) * u; this.storm = s + ((n >= 4 ? 1 : 0) - s) * u; }
    if (hurt) this.cheer = CHEER; else if (this.cheer > 0) this.cheer--;
    if (boss.state === 'defeat') { const k = Math.max(0, Math.min(1, (boss.st - DAWN_AT) / DAWN_T)); this.dawn = k * k * (3 - 2 * k); this.fled++; }
    this.fans.forEach((p, i) => { const gone = p.busy || (this.fled > 40 + i * 9) || (p.gang && this.hits < GANG_AT); p.up = toward(p.up, gone ? 0 : 1, gone ? 0.07 : 0.035); });
  }

  /** ลูกสมุนหนึ่งตัวลงจากกำแพงไปช่วยบอส (คืนฟังก์ชันเรียกกลับขึ้นไปเชียร์ต่อ) · gang = เรียกแก๊งตัวอ้วน */
  send(gang = false) { const free = this.fans.filter((p) => !p.busy && p.gang === gang), one = free[this.f % (free.length || 1)]; if (!one) return () => {}; one.busy = true; return () => { one.busy = false; }; }

  /** ฉากหลังเรียกตอนวาดชั้นวัง · X, Y = กลางบัลลังก์ที่ระดับพื้น */
  crowd(ctx, X, Y) {
    const t = this.f / 60; this.fans.forEach((p, i) => {
      if (p.up <= 0) return; const seat = SEATS[i], tt = t + i * 0.37, shock = this.fled > 0, hop = this.cheer > 0 && !shock, k = Math.abs(Math.sin(tt * 7.5));
      drawFan(ctx, seat, X, Y, { state: shock ? 'dizzy' : hop ? 'hop' : 'idle', t: hop ? 0.33 + (tt * 1.9 % 1) * 0.6 : tt, up: p.up, lift: hop ? k * 9 : shock ? Math.max(0, 8 - this.fled) : 0, tilt: hop ? 0 : 0.05 * Math.sin(tt * 2.6) });
    });
  }
}
