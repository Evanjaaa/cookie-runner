/**
 * ตัวน้องในมินิเกมแพกล้วย (ด่าน 3): ยืนทรงตัวบนแพ · เซตกแพ · ลอยคอตะเกียกตะกาย · จมน้ำ
 * ชุดเดียวใช้ทั้งในเกม (raft-run-scene.js) และหน้าแล็บ (raft-lab.html) · ตำแหน่งกับจังหวะคิดใน raft-run.js (RaftRun.fall)
 */
import { drawCat2, mojiSkin } from './cat2.js';
import { drawCat2Run } from './cat2-run.js';
import { RAFT_FACE } from '../raft-run.js';

const SIDE = { turn: -0.6, noHang: 1, armFar: 1, side: 1 }, MID = 50;      // ยืนหันข้าง · กลางตัวสูงจากเท้ากี่ px (จุดหมุนตอนกลิ้งตกน้ำ)

/** (x, y) = เท้าน้อง · r = ผลของ stepRunAnim (ท่าวิ่ง กระโดด หมอบ) */
export function drawRaftCat(c, x, y, sc, play, skin, tick, r, onGround) {
  const k = play.cat, F = play.fall, moji = mojiSkin(skin), look = { ...moji, face: { ...moji.face, ...RAFT_FACE[k.mood] } };
  if (F?.swim) return swim(c, x, y, sc, F, look, tick);
  c.save(); c.translate(x, y); if (k.lean) c.rotate(k.lean);      // เอนตัวรอบเท้าตอนแพโคลง
  if (k.stand && onGround) drawCat2(c, 0, 0, sc / 0.93, look, tick, { k: 1, shape: SIDE }); else drawCat2Run(c, 0, 0, sc, skin, tick, r, { face: look.face });
  c.restore();
}

/** ตะเกียกตะกาย: หันหน้าตรง แขนตีน้ำขึ้นลง · หมดแรงแล้ว (F.tired) แขนค้างชูไว้ หน้าเหมือนจะร้องไห้ */
const paddle = (F) => ({ wave: 1, waveDown: F.slap, faceEye: F.tired ? 'crying' : 'shocked', faceMouth: F.tired ? 'sad' : 'shocked', mood: 'hurt' });
/** ตัวน้องในน้ำ: เหนือผิวน้ำเห็นปกติ ใต้ผิวน้ำเป็นสีน้ำแล้วจางหายตามความลึก — วาดลงแผ่นแยกก่อน ชิ้นส่วนที่ซ้อนกันจะได้ไม่โปร่งทับกัน */
const BOX = { w: 250, up: 185, h: 257 }; let pool = null;
function swim(c, x, y, sc, F, look, tick) {
  const m = c.getTransform(), q = Math.min(4, Math.hypot(m.a, m.b)) || 1, W = Math.ceil(BOX.w * q), H = Math.ceil(BOX.h * q), x0 = -BOX.w / 2, low = BOX.h - BOX.up;
  pool ??= document.createElement('canvas'); if (pool.width !== W || pool.height !== H) { pool.width = W; pool.height = H; }
  const p = pool.getContext('2d'); p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over'; p.globalAlpha = 1; p.clearRect(0, 0, W, H); p.setTransform(q, 0, 0, q, -x0 * q, BOX.up * q);
  p.save(); p.translate(0, F.deep - MID); p.rotate(F.rot); drawCat2(p, 0, MID, sc / 0.93, look, tick, { k: 1, shape: F.up ? paddle(F) : SIDE }); p.restore();
  p.beginPath(); p.moveTo(x0, low); for (let u = x0; u <= -x0; u += 8) p.lineTo(u, 1.5 * Math.sin(u * 0.11 - tick * 0.12)); p.lineTo(-x0, low); p.closePath();
  const tint = p.createLinearGradient(0, 0, 0, 44); tint.addColorStop(0, 'rgba(64,190,206,.42)'); tint.addColorStop(1, 'rgba(20,126,158,.9)'); p.globalCompositeOperation = 'source-atop'; p.fillStyle = tint; p.fill();
  const gone = p.createLinearGradient(0, 0, 0, 46); gone.addColorStop(0, 'rgba(0,0,0,.3)'); gone.addColorStop(0.45, 'rgba(0,0,0,.62)'); gone.addColorStop(1, '#000'); p.globalCompositeOperation = 'destination-out'; p.fillStyle = gone; p.fill();
  c.drawImage(pool, x + x0, y - F.deep - BOX.up, BOX.w, BOX.h);
}
