/**
 * ป้ายวุ้นใสของมินิเกมในด่าน (โทนเดียวกับปุ่มในหน้าย่อย: นูนด้วยแสงในเนื้อ เงาฟุ้งใต้ป้าย ไม่มีฐานทึบ)
 */
const TONES = { plum: ['rgba(150,92,176,.93)', 'rgba(112,60,140,.93)'], gold: ['rgba(255,214,98,.96)', 'rgba(245,166,48,.96)'], mint: ['#7FE6CB', '#41C2A4'], mintOn: ['#A0F3DD', '#57D4B6'] };
export function jelly(c, w, h, tone) {
  const [a, b] = TONES[tone], r = h / 2, box = (d = 0) => { c.beginPath(); c.roundRect(-w / 2 + d, -h / 2 + d, w - d * 2, h - d * 2, r - d); };
  c.save(); c.shadowColor = 'rgba(52,24,60,.34)'; c.shadowBlur = 12; c.shadowOffsetY = 5;
  let g = c.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; box(); c.fill(); c.restore();
  g = c.createLinearGradient(0, -h / 2, 0, 0); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,.04)');
  c.fillStyle = g; c.beginPath(); c.roundRect(-w / 2 + r * 0.42, -h / 2 + 3, w - r * 0.84, h * 0.4, h * 0.2); c.fill();
  c.strokeStyle = 'rgba(255,244,238,.75)'; c.lineWidth = 1.6; box(0.8); c.stroke();
}
/** แถบจับเวลาของมินิเกม (กลางแถบอยู่ที่จุดกำเนิด): เลขวินาที + หลอดที่หดลง · เหลือ 4 วิสุดท้ายเป็นสีชมพูและเต้นเบา ๆ · left/total = เฟรม (60 = 1 วินาที) · calm = เล่นสำเร็จแล้ว ไม่ต้องเร่ง */
export function timeBar(c, left, total, calm = false) {
  const s = Math.ceil(left / 60), low = s <= 4 && !calm, beat = low ? 1 + 0.05 * Math.max(0, Math.cos((left % 60) / 60 * Math.PI * 2)) : 1, w = 150, x = -w / 2 + 28;
  c.save(); c.scale(beat, beat); jelly(c, 238, 40, 'plum');
  c.save(); c.beginPath(); c.roundRect(x, -6, w, 13, 6.5); c.fillStyle = 'rgba(58,22,82,.5)'; c.fill(); c.clip();
  const g = c.createLinearGradient(0, -6, 0, 7); g.addColorStop(0, low ? '#FFC2D6' : '#FFF0A6'); g.addColorStop(1, low ? '#FF7FA8' : '#FFC23E');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, -6, Math.max(13, w * Math.max(0, Math.min(1, left / total))), 13, 6.5); c.fill(); c.restore();
  c.translate(-84, 0); label(c, String(s), 24, low ? '#FFE0EA' : '#FFFFFF', 'rgba(58,22,72,.6)'); c.restore();
}
export function label(c, text, px, fill, shade) {
  c.font = `700 ${px}px Mali, Mitr, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = shade; c.fillText(text, 0, 2.4); c.fillStyle = fill; c.fillText(text, 0, 1);
}
