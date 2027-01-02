// src/journey-ui.js
// ─────────────────────────────────────────────────────────────
// ส่วนที่เป็นปุ่มและข้อความ HTML ของโหมดวิ่งต่อเนื่อง: เล่นด่านนี้ใหม่ / หยุดเล่น · ป้ายรอโหลด + ลองใหม่ · หน้าสรุปการผจญภัย
//   const ui = createJourneyUI(กล่องเวที, { onOk, onPause(หยุดไหม), onReplay(เซฟตอนเริ่มด่าน), onQuit })   แล้วเรียก ui.sync(journey, paused) หลังวาดทุกเฟรม
//   แตะ DOM เฉพาะตอนสถานะเปลี่ยนจริง · ภาพกรอบผลด่านกับชื่อด่านวาดบนผ้าใบ (render/journey/card.js)
// ─────────────────────────────────────────────────────────────
import './journey.css';
import { clockText } from './journey-log.js';
import { drawHeart } from './render/entities.js';
import { drawGoldFish } from './render/gold-fish.js';
import { drawHopeStar } from './render/hope-star.js';
import { unlockAudio } from './audio.js';

const num = (n) => Math.round(n).toLocaleString('en-US');
const CLOCK = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.4" fill="#E9D6FF" stroke="#9A62C4" stroke-width="3"/><path d="M16 9v7.4l4.8 3" fill="none" stroke="#7A3F9E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icon = (kind) => `<canvas data-ico="${kind}" width="64" height="64" aria-hidden="true"></canvas>`;
function paintIcons(root, skin) {
  for (const cv of root.querySelectorAll('[data-ico]')) { const c = cv.getContext('2d'); c.clearRect(0, 0, 64, 64); if (cv.dataset.ico === 'fish') drawGoldFish(c, 32, 32, 18, { skin }); else if (cv.dataset.ico === 'star') drawHopeStar(c, 32, 33, 26, 0, { fx: false, bob: false }); else drawHeart(c, 32, 32, 22, '#FF6E9C', '#C43D6E'); }
}

/** ได้/ไม่ได้ ของมินิเกมกับลูกสมุน */
const mark = (name, ok) => `<i class="${ok ? 'yes' : 'no'}"><svg viewBox="0 0 24 24" role="img" aria-label="${ok ? 'ได้' : 'ไม่ได้'}"><circle cx="12" cy="12" r="11"/><path d="${ok ? 'M7 12.5l3.4 3.5L17 8.6' : 'M8 8l8 8M16 8l-8 8'}"/></svg>${name}</i>`;
/** ตัวหนังสือของหน้าสรุป — ข้อมูลจาก adventureSummary() */
export function summaryHTML(s, title = 'ผจญภัยสำเร็จ!') {
  const row = ({ index, name, boss, record: r }) => `<li class="${boss ? 'boss' : ''}"><b>${boss ? '♛' : index + 1}</b><span>${name}</span><small>${r ? `${boss ? '' : `<i>${icon('fish')}${num(r.fish)}</i>`}<i>${icon('star')}${num(r.stars)}${r.starsTotal ? '/' + r.starsTotal : ''}</i>${boss ? '' : mark('มินิเกม', r.mini?.won) + mark('ลูกสมุน', r.foe?.beat)}` : '<i>ไม่มีบันทึกของด่านนี้</i>'}</small><strong>${!r ? '–' : boss ? 'ชนะ' : num(r.score)}</strong></li>`;
  return `<section class="jn-card" role="dialog" aria-label="${title}"><h2>${title}</h2>
    <div class="jn-cols"><ol class="jn-rows">${s.stages.map(row).join('')}</ol>
      <div class="jn-side"><div class="jn-total"><span>คะแนนรวมทั้งหมด</span><strong>${num(s.score)}</strong></div>
        <div class="jn-nums"><div>${icon('fish')}<small>ปลาทองรวม</small><strong>${num(s.fish)}</strong></div><div>${icon('star')}<small>ดาวความหวัง</small><strong>${num(s.stars)}</strong></div><div>${icon('heart')}<small>หัวใจคงเหลือ</small><strong>${s.lives}/${s.livesMax}</strong></div><div>${CLOCK}<small>เวลาเล่นรวม</small><strong>${clockText(s.time)}</strong></div></div>
        ${s.rewards.length ? `<div class="jn-gift"><small>รางวัลของสัปดาห์นี้</small>${s.rewards.map((r) => `<span>${r.name} ×${num(r.n)}</span>`).join('')}</div>` : ''}</div></div>
    <button type="button" class="jn-ok">ตกลง</button></section>`;
}

/** ไอคอนขาวขอบเข้มสีเดียวกับขอบตัวหนังสือของปุ่ม */
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="rim" d="${d}"/><path d="${d}"/></svg>`;
export function createJourneyUI(stage, { onOk = () => {}, onPause = () => {}, onReplay = () => {}, onQuit = () => {} } = {}) {
  const root = document.createElement('div'); root.className = 'jn';
  root.innerHTML = `<div class="jn-row"><div class="jn-load" role="status" hidden><i aria-hidden="true"></i><span></span><button type="button" hidden>ลองใหม่</button></div><div class="jn-acts" hidden><button type="button" class="jn-act jelly" data-act="replay">${svg('M19 12a7 7 0 1 1-2.2-5.1M19 3v4.6h-4.6')}เล่นด่านนี้ใหม่</button><button type="button" class="jn-act grape jelly" data-act="stop">${svg('M8 5v14M16 5v14')}หยุดเล่น</button></div></div>
    <div class="jn-ask" hidden><section role="alertdialog" aria-modal="true" aria-labelledby="jnAskT" aria-describedby="jnAskP"><h2 id="jnAskT"></h2><p id="jnAskP"></p><div><button type="button" class="jn-act grape jelly"></button><button type="button" class="jn-act jelly"></button></div></section></div><div class="jn-final" hidden></div>`;
  stage.append(root);
  const acts = root.querySelector('.jn-acts'), ask = root.querySelector('.jn-ask'), [no, yes] = ask.querySelectorAll('button'), load = root.querySelector('.jn-load'), say = load.querySelector('span'), again = load.querySelector('button'), final = root.querySelector('.jn-final');
  let J = null, was = '', shown = null;
  // กันกดทะลุไปโดนฉาก (แตะฉาก = กระโดด/หมอบ)
  for (const b of [acts, ask, again, final]) for (const n of ['pointerdown', 'pointerup']) b.addEventListener(n, (e) => e.stopPropagation());
  /** กล่องถามกลางทาง — เกมหยุดรอ · left/right = [ข้อความ, สิ่งที่ทำ] (ไม่ใส่สิ่งที่ทำ = ปิดแล้ววิ่งต่อ) */
  function open(title, text, left, right) {
    onPause(true); ask.querySelector('h2').textContent = title; ask.querySelector('p').textContent = text; ask.hidden = false; acts.hidden = true; was = '';
    for (const [b, [name, run]] of [[no, left], [yes, right]]) { b.textContent = name; b.onclick = () => { unlockAudio(); ask.hidden = true; if (run) run(); else onPause(false); }; } yes.focus({ preventScroll: true });
  }
  acts.onclick = (e) => {
    const k = e.target.closest('button')?.dataset.act, n = J?.trip?.i + 1; if (!k || !J.canChoose) return; unlockAudio();
    if (k === 'stop') open('พักก่อน', `เก็บผลด่าน ${n} ไว้ให้แล้ว`, ['เลิกเล่น', onQuit], ['เล่นต่อ']);
    else open(`เล่นด่าน ${n} ใหม่ไหม`, 'ผลรอบนี้จะหายไป หัวใจ ดาว และคะแนนกลับไปเท่าตอนเริ่มด่าน', ['เริ่มใหม่', () => { const s = J.replay(); if (s) onReplay(s); else onPause(false); }], ['วิ่งต่อ']);
  };
  again.onclick = () => { unlockAudio(); J?.retry(); };
  return {
    root,
    sync(journey, paused = false) {
      J = journey; if (!paused) ask.hidden = true; const can = !paused && J.canChoose, wait = J.waiting, key = `${can}|${wait}`;
      if (key !== was) {
        was = key; acts.hidden = !can; load.hidden = !wait; load.dataset.state = wait || ''; again.hidden = wait !== 'fail';
        say.textContent = wait === 'fail' ? 'เปิดด่านต่อไปไม่สำเร็จ' : wait ? 'กำลังเตรียมด่านต่อไป' : '';
      }
    },
    showFinal(summary, { skin = 'gold', title } = {}) { shown = summary; final.innerHTML = summaryHTML(summary, title); paintIcons(final, skin); final.hidden = false; final.querySelector('.jn-ok').onclick = () => { unlockAudio(); this.hideFinal(); onOk(summary); }; },
    hideFinal() { final.hidden = true; final.innerHTML = ''; shown = null; },
    get final() { return shown; },
  };
}
