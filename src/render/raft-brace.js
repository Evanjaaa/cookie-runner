/**
 * ภาพบนจอของจังหวะ "แพโยกแรง" ในมินิเกมแพกล้วย (ด่าน 3): ป้ายบอกให้กดสกิลรัว ๆ + หลอดทรงตัว · ฟองตอนน้องจมน้ำ · ป้ายเกมโอเวอร์
 * (ผู้ใช้ 2 ม.ค. 2027) กติกาอยู่ใน raft-run.js
 */
import { VIEW } from '../config.js';
import { fillFullView } from './cover-ext.js';
import { hash } from './banana-kit.js';
import { jelly, label } from './mini-banner.js';
import { foamLine } from './river-water.js';

const { W, H } = VIEW, TAU = Math.PI * 2, clamp = (v) => Math.max(0, Math.min(1, v));
const HUD = { x: 560, y: 66 }, TUBE = 210;

/** hold 0..1 = ทรงตัวได้แค่ไหน · tap = เพิ่งกด (1 → 0) · a = ความชัด */
export function drawBraceHud(c, { hold, tap, a, t }) {
  const low = hold < 0.3, beat = 1 + 0.035 * tap + (low ? 0.03 * Math.max(0, Math.sin(t * 0.34)) : 0), x = -TUBE / 2 + 34;
  c.save(); c.globalAlpha *= a; c.translate(HUD.x, HUD.y); c.font = '700 21px Mali, Mitr, sans-serif'; const text = 'กดสกิลรัว ๆ ช่วยน้องทรงตัว!';
  jelly(c, c.measureText(text).width + 48, 42, 'plum'); label(c, text, 21, '#FFFFFF', 'rgba(58,22,72,.6)');
  c.translate(0, 50); c.scale(beat, beat); jelly(c, TUBE + 108, 42, 'plum');
  c.save(); c.translate(-TUBE / 2 - 8, 0); label(c, 'ทรงตัว', 17, '#FFE9F4', 'rgba(58,22,72,.6)'); c.restore();
  c.save(); c.beginPath(); c.roundRect(x, -8, TUBE, 17, 8.5); c.fillStyle = 'rgba(58,22,82,.5)'; c.fill(); c.clip();
  const [p, q] = low ? ['#FFC2D6', '#FF7FA8'] : hold < 0.68 ? ['#FFF0A6', '#FFC23E'] : ['#CFFBEA', '#5FDCBB'], g = c.createLinearGradient(0, -8, 0, 9); g.addColorStop(0, p); g.addColorStop(1, q);
  c.fillStyle = g; c.beginPath(); c.roundRect(x, -8, Math.max(17, TUBE * clamp(hold)), 17, 8.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.roundRect(x + 7, -5, Math.max(3, TUBE * clamp(hold) - 14), 4, 2); c.fill(); c.restore();
  c.restore();
}
/** ป้ายทองตอนช่วยน้องทรงตัวสำเร็จ · k 0..1 ตลอดอายุป้าย */
export function drawSteady(c, k, s) {
  c.save(); c.globalAlpha *= clamp(k * 9) * clamp((1 - k) * 6); c.translate(HUD.x, HUD.y + 24 - 8 * k); c.scale(s, s); c.font = '700 23px Mali, Mitr, sans-serif'; const text = 'ทรงตัวได้แล้ว!';
  jelly(c, c.measureText(text).width + 56, 44, 'gold'); label(c, text, 23, '#FFFFFF', 'rgba(150,82,0,.6)'); c.restore();
}

/** ผิวน้ำรอบตัวน้อง (วาดทับตัว): ฟองเกาะรอบอก · ช่วงจม = ฟองอากาศผุดขึ้นมาแตก · F = RaftRun.fall */
export function drawSwimFoam(c, x, y, F, t) {
  if (F.foam > 0.02) foamLine(c, x, y + 1.5, 74, t, 5, F.foam, 0.4);
  if (F.air == null) return;
  for (let i = 0; i < 15; i++) {
    const k = (F.air - i * 4.6 - 5 * hash(i * 3.1)) / 30; if (k <= 0 || k >= 1) continue;
    const r = (2.4 + 4.4 * hash(i * 7.3)) * (0.6 + 0.4 * k), bx = x + (hash(i * 5.9) - 0.5) * 42 + 3 * Math.sin(k * 7 + i), by = y + 20 - 21 * Math.min(1, k * 1.25), pop = clamp((k - 0.84) / 0.16);
    c.save(); c.globalAlpha *= clamp(k * 6) * (1 - pop); c.translate(bx, by); c.scale(1 + 0.5 * pop, 1 + 0.5 * pop);
    const g = c.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.7, 'rgba(206,246,252,.3)'); g.addColorStop(1, 'rgba(244,255,255,.95)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(-r * 0.36, -r * 0.4, r * 0.26, r * 0.16, -0.6, 0, TAU); c.fill(); c.restore();
  }
}

// ── เกมโอเวอร์ ──
const CARD = { x: W / 2, y: 196, w: 372, h: 206 }, BTN = { x: W / 2, y: 248, w: 232, h: 54 };
export const overButton = (x, y) => Math.abs(x - BTN.x) < BTN.w / 2 + 6 && Math.abs(y - BTN.y) < BTN.h / 2 + 6;
/** f = เฟรมตั้งแต่ขึ้นป้าย · hot = เมาส์ชี้ปุ่มอยู่ */
export function drawOver(c, f, hot) {
  const k = clamp(f / 18), s = 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
  c.save(); c.fillStyle = `rgba(38,18,56,${0.52 * k})`; fillFullView(c, W, H);
  c.globalAlpha *= clamp(k * 2); c.translate(CARD.x, CARD.y); c.scale(0.8 + 0.2 * s, 0.8 + 0.2 * s);
  const box = (d = 0) => { c.beginPath(); c.roundRect(-CARD.w / 2 + d, -CARD.h / 2 + d, CARD.w - d * 2, CARD.h - d * 2, 30 - d); };
  c.save(); c.shadowColor = 'rgba(40,16,52,.42)'; c.shadowBlur = 26; c.shadowOffsetY = 12; const g = c.createLinearGradient(0, -CARD.h / 2, 0, CARD.h / 2); g.addColorStop(0, '#FFFDF8'); g.addColorStop(1, '#F6E4F4'); c.fillStyle = g; box(); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.4; box(1.2); c.stroke();
  c.save(); c.translate(0, -56); label(c, 'เกมโอเวอร์', 36, '#8A4A8E', 'rgba(255,255,255,.9)'); c.restore();
  c.save(); c.translate(0, -14); label(c, 'น้องตกน้ำไปแล้ว ลองใหม่อีกทีนะ', 18, '#7B5C86', 'rgba(255,255,255,.9)'); c.restore();
  c.translate(BTN.x - CARD.x, BTN.y - CARD.y); jelly(c, BTN.w, BTN.h, hot ? 'mintOn' : 'mint'); label(c, 'เล่นใหม่อีกครั้ง', 23, '#FFFFFF', 'rgba(8,92,76,.6)'); c.restore();
}
/** ม่านตอนพากลับไปเริ่มใหม่ */
export function drawCurtain(c, a) { if (a <= 0.003) return; c.save(); c.globalAlpha *= a; c.fillStyle = '#3A1D52'; fillFullView(c, W, H); c.restore(); }
