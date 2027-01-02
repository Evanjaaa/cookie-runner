/**
 * ท่าทางของเจ้ากล้วยจอมซนในมินิเกมเถาวัลย์ — เลือกภาพ หน้า และแรงพลิ้วตามเรื่องที่ vine-swing.js สั่ง (ภาพอยู่ render/minions/vine-thief.js)
 *   ปลายเปลือกเป็นสปริงตามแรงเหวี่ยงจริงของเถา: พุ่งไปหาน้อง = ม้วนไปข้างหลัง (ภาพจังหวะโหน) · ถอยกลับ = สะบัดไปอีกทาง
 *   ไม่ยุ่งกับตำแหน่งดาวตอนโหน: ดาวที่เห็น = ดาวที่ใช้คิดจังหวะคว้าเสมอ
 */
import { drawThief, DROP_LEAN, HEART_AT } from './render/minions/vine-thief.js';

const sin = Math.sin, abs = Math.abs, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const hash = (n) => { const v = sin(n * 127.1 + 4.7) * 43758.5453; return v - Math.floor(v); };
const blinkAt = (x) => (x <= 0 || x >= 11 ? 0 : x < 3 ? x / 3 : x < 5.5 ? 1 : 1 - (x - 5.5) / 5.5);
/** ท่าที่เกาะเถาอยู่ */
export const ON_VINE = new Set(['hang', 'snatch', 'left', 'right', 'tease', 'bleh', 'shock', 'laugh', 'away']);
const SWAP = 4;          // เปลี่ยนหน้า: หน้าย่นลงกี่เฟรมก่อนสลับ แล้วเด้งกลับเท่ากัน

/** ภาพผู้ใช้ 7 ท่า กับช่วงที่ใช้ (หน้าแล็บเอาไปแสดง) */
export const THIEF_ART = [
  { id: 'stretch', name: 'ยืดตัว', use: 'แอบในพุ่ม พุ่งตัวขึ้น', p: { art: 'stretch' } },
  { id: 'jump', name: 'กระโดดกางเปลือก', use: 'ลอยไปคว้าเถา', p: { art: 'jump' } },
  { id: 'hang', name: 'ห้อยถือดาว', use: 'ช่วงโหนกลับ', p: { art: 'hang' } },
  { id: 'swing', name: 'จังหวะโหน', use: 'พุ่งเข้าหาน้อง', p: { art: 'swing', curl: 1.35 } },
  { id: 'smile', name: 'ยิ้มชอบใจ', use: 'ได้ดาว น้องพลาด', p: { art: 'hang', face: 'smile' } },
  { id: 'smirk', name: 'ยิ้มเหลี่ยม', use: 'ยั่วน้อง โหนหนี', p: { art: 'hang', face: 'smirk' } },
  { id: 'drop', name: 'ตกใจ ดาวหลุดมือ', use: 'โดนน้องคว้าดาว', p: { art: 'drop' } },
];

export class ThiefAct {
  constructor() { this.pose = 'hide'; this.since = 0; this.t = 0; this.curl = 0; this.cv = 0; this.sq = 0; this.sv = 0; this.wave = 0; this.face = 'grin'; this.next = 'grin'; this.ft = 99; this.up = 0; this.look = [0, 0]; this.swinging = false; }
  set(pose) { if (this.pose === pose) return; this.pose = pose; this.since = 0; }
  /** กระตุก: บวก = ตัวยืด ลบ = ตัวหด แล้วเด้งกลับเอง · legs = ปลายเปลือกโดนเหวี่ยง */
  hit(power, legs = 0) { this.sv += power; this.cv += legs; }

  /** v = ความเร็วเถา (เรเดียนต่อเฟรม) · a = มุมเถา · play = ช่วงให้กด · eye = [x, y] จุดที่จ้องเทียบกลางหน้า (ไม่มี = มองน้อง) */
  step(dt, { a = 0, v = 0, play = false, eye = null } = {}) {
    this.t += dt; this.since += dt; const t = this.t, p = this.pose, on = ON_VINE.has(p), glee = p === 'laugh' || p === 'tease' || p === 'bleh';
    const want = p === 'shock' ? 0.5 * sin(t * 0.42) : on ? clamp(-v * 64, -0.85, 1.5) + (glee ? 0.24 * sin(t * 0.34) : 0) : p === 'leap' ? 0.5 : 0;
    this.cv += ((want - this.curl) * 0.045 - this.cv * 0.16) * dt; this.curl = clamp(this.curl + this.cv * dt, -1.1, 1.7);
    this.sv += (-this.sq * 0.14 - this.sv * 0.2) * dt; this.sq = clamp(this.sq + this.sv * dt, -0.2, 0.22);
    this.wave += (0.11 + abs(v) * 5 + (on ? 0 : 0.16)) * dt; this.swinging = on && this.curl > (this.swinging ? 0.68 : 0.82);
    // หน้า: ยิ้มแยกเขี้ยวเป็นหลัก · ยิ้มเหลี่ยมตอนยื่นดาวมาใกล้น้องแล้วเตรียมถอย · หัวเราะตอนได้ดาว/น้องพลาด
    const face = p === 'snatch' || p === 'laugh' || p === 'bleh' ? 'smile' : p === 'away' ? 'smirk' : p === 'tease' ? (!play && this.since < 34 ? 'smirk' : 'smile') : play && a < -0.34 && abs(v) < 0.0165 ? 'smirk' : 'grin';
    if (face !== this.next && this.ft >= SWAP * 2) { this.next = face; this.ft = 0; }
    this.ft += dt; if (this.ft >= SWAP) this.face = this.next;
    // มือถือดาว: ช่วงให้กดอยู่นิ่ง · ยื่นอวดตอนยั่ว · ชูตอนหัวเราะ
    const up = play ? 0 : p === 'hang' ? 0.42 : p === 'tease' ? 0.1 + 0.16 * sin(this.since * 0.2) : p === 'laugh' || p === 'bleh' ? 0.16 + 0.14 * sin(t * 0.34) : 0; this.up += (up - this.up) * (1 - (play ? 0.7 : 0.82) ** dt);
    const g = eye ? [clamp(eye[0] / 40, -1, 1), clamp(eye[1] / 40, -1, 1)] : p === 'hide' ? [clamp(sin(t * 0.11) * 2.4, -1, 1) * 0.8, -0.2] : [0, 0], k = 1 - 0.8 ** dt; this.look = [this.look[0] + (g[0] - this.look[0]) * k, this.look[1] + (g[1] - this.look[1]) * k];
  }
  get blink() { const n = Math.floor(this.t / 96), x = this.t - n * 96 - 20 - hash(n) * 50; return Math.max(blinkAt(x), hash(n + 40) < 0.35 ? blinkAt(x - 13) : 0); }
  /** หน้าย่นตอนสลับหน้า */
  get faceK() { const k = this.ft < SWAP ? this.ft / SWAP : clamp(2 - this.ft / SWAP); return 1 - 0.5 * ease(k); }

  /** เกาะเถา · (x, y) = มือ · rot = เอียงของตัว · a = มุมเถา · between = วาดดาวกับเถา */
  onVine(c, x, y, rot, a, between) {
    const t = this.t, p = this.pose, bob = p === 'laugh' || p === 'tease' || p === 'bleh' ? abs(sin(t * 0.17)) * 0.05 : 0, sq = this.sq, o = { curl: this.curl, wave: this.wave, hand: this.up, sx: 1 - sq * 0.6 + bob * 0.4, sy: 1 + sq - bob };
    if (p === 'shock') return drawThief(c, x, y, { ...o, hand: 0, art: 'drop', rot: ThiefAct.shockRot(a, this.since), flail: 0.34 * sin(t * 0.8), look: [sin(t * 1.9) * 0.55, sin(t * 2.7) * 0.4], mouth: 0.5 + 0.5 * sin(t * 0.55) }, between);
    drawThief(c, x, y, { ...o, art: this.swinging ? 'swing' : 'hang', rot, face: this.face, faceK: this.faceK, blink: this.face === 'grin' ? this.blink : 0, look: abs(this.look[0]) + abs(this.look[1]) > 0.02 ? this.look : null, mouth: this.face === 'smile' ? 0.8 + 0.28 * abs(sin(t * 0.26)) : 0, brow: 0.5 + 0.5 * sin(t * 0.2) }, between);
  }
  static shockRot(a, since) { return 0.55 * (DROP_LEAN - a) + 0.1 * sin(since * 1.3) * Math.exp(-since * 0.05); }
  /** ลอยอยู่ · (x, y) = กลางหน้า · k = ไปได้กี่ส่วนของทาง */
  inAir(c, x, y, rot, k) {
    const p = this.pose, t = this.t, o = { rot, curl: this.curl, wave: this.wave, blink: p === 'hide' ? this.blink : 0, look: this.look };
    if (p === 'flee') return drawThief(c, x, y, { ...o, art: 'drop', free: true, curl: 0.35 * sin(t * 0.5), flail: 0.5 * sin(t * 0.9), look: [sin(t * 1.9) * 0.5, -0.3], mouth: 0.5 + 0.5 * sin(t * 0.7), sx: 1 - 0.05 * sin(k * 6), sy: 1 + 0.05 * sin(k * 6) });
    if (p === 'hide') return drawThief(c, x, y, { ...o, art: 'stretch' });
    if (k < 0.3) { const z = sin(clamp(k / 0.3) * Math.PI * 0.8 + 0.3); return drawThief(c, x, y, { ...o, art: 'stretch', sx: 1 - 0.13 * z, sy: 1 + 0.17 * z }); }          // ดีดตัวยืด → กางเปลือกกลางอากาศ
    const q = clamp((k - 0.3) / 0.34), pop = 1 + 2.4 * (q - 1) ** 3 + 1.4 * (q - 1) ** 2; drawThief(c, x, y, { ...o, art: 'jump', fold: 1.15 * (1 - pop) + 0.35 * ease(clamp((k - 0.8) / 0.2)), sx: 1 + 0.06 * sin(q * Math.PI), sy: 1 - 0.07 * sin(q * Math.PI) });
  }
}
/** กลางหน้าของตัวที่เกาะเถาอยู่ เทียบมือ */
export const heartOf = (rot) => [HEART_AT[0] * Math.cos(rot) - HEART_AT[1] * sin(rot), HEART_AT[0] * sin(rot) + HEART_AT[1] * Math.cos(rot)];
