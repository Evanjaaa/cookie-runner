// src/rank-ceremony.js
// ─────────────────────────────────────────────────────────────
// พิธีฉลองน้องโต = หน้าสรุปแรงค์ (สตอรีบอร์ดของผู้ใช้ "พิธีฉลองน้องโต" · ทำ 4 ธ.ค. 2026)
//   5 จังหวะ แตะที่ไหนก็ได้ = จังหวะถัดไป · ปุ่ม "ข้าม" มุมขวาบน = ไปหน้าสรุปทันที
//   1 น้องโตแล้ว   — จอหรี่ แสงฟุ้ง ลูกแมวเรืองแสงแล้วขยายร่าง · ชื่อเด้งด้านบน
//   2 ทบทวนการเลี้ยง — ช่องวันละช่อง ดาวทองตกลงทีละวันที่ดูแลครบ (วันขาด = ดาวจาง ไม่ตำหนิ) · ใช้ยาเร่งโต = ขวดยากำกับช่องสุดท้าย
//                     บรรทัดล่างสรุปจากสมุดจดการเลี้ยง
//   3 เปิดแรงค์ (จุดพีค) — เหรียญหมุนสลับตัวอักษร C → … ช้าลงจนหยุดที่แรงค์จริง · เอฟเฟกต์ใหญ่ขึ้นตามแรงค์ · แรงค์ต่ำมีคำปลอบ
//   4 เปิดพร       — การ์ดคว่ำลอยลงมา แตะแล้วพลิก · บอกผลตามแรงค์ + ที่มา · พรหายาก = กรอบทอง + แสงทองวาบ
//   5 สรุปหน้าเดียว — น้องกลาง แรงค์ซ้าย พรขวา · ปุ่มหลัก "ลงวิ่งกับน้องเลย" · ปุ่มรอง "ดูหน้าน้อง"
// ไฟล์นี้วาดอย่างเดียว ไม่คิดแรงค์ ไม่เซฟ — ผู้เรียกส่งผลที่คิดแล้ว (rank.js) เข้ามา
// ─────────────────────────────────────────────────────────────
import './rank-ceremony.css';
import { drawChibi } from './render/chibi.js';
import { drawCatAuto, CAT2, useCat2, MOJI_STYLE, mojiSkin } from './render/cat2.js';
import { RANK_LINE, traitEffect, traitImg } from './rank.js';

const BASE = (import.meta.env && import.meta.env.BASE_URL) || './';
/** ภาพเหรียญที่ผู้ใช้วาดแล้ว (แรงค์อื่นยังไม่มีภาพ → เหรียญ SVG ตัวอักษร) */
const MEDAL_IMG = { C: 'ui/rank-badge-c.webp', B: 'ui/rank-badge-b.webp', A: 'ui/rank-badge-a.webp', S: 'ui/rank-badge-s.webp', SS: 'ui/rank-badge-ss.webp', 'SS+': 'ui/rank-badge-ssp.webp' };   // ตราแบบไม่มีป้ายล่าง (พิธีมีป้าย 'ระดับแรงค์การเลี้ยงดู' ของตัวเอง)
const CARD_IMG = 'ui/blessing-paw.webp';   // สำรอง — พรที่รู้จักใช้รูปการ์ดของตัวเอง (rank.js TRAITS.img · ผู้ใช้ 5 ธ.ค. 2026)
/** ความสูงร่างโต (drawCatAuto fit 1) ต่อสเกล 1 — ใช้ย่อให้พอดีผืน */
const GROWN_H = 56;
const SPIN_ORDER = ['C', 'B', 'A', 'S', 'SS', 'SS+'];

const STAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.2l5 10.9 11.9 1.6-8.8 8.2 2.3 11.8L20 29.8 9.6 35.7l2.3-11.8-8.8-8.2 11.9-1.6Z"/></svg>';
const BOTTLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 3h5v3.2c2.6 1 4.3 3.4 4.3 6.2 0 3.9-3 7.1-6.8 7.1s-6.8-3.2-6.8-7.1c0-2.8 1.7-5.2 4.3-6.2Z" fill="#B8F0D8" stroke="#3E8A6E" stroke-width="1.5" stroke-linejoin="round"/><rect x="8.8" y="1.6" width="6.4" height="2.4" rx="1" fill="#C98A4A"/><path d="M12 15.6v-4.4M9.9 13.2 12 11l2.1 2.2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SPARK = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z"/></svg>';

/** เหรียญแรงค์ SVG (ช่อมะกอกทอง + วงแก้ว + ตัวอักษร) — ใช้ตอนหมุน และแรงค์ที่ยังไม่มีภาพ */
function medalSVG(letter) {
  const big = letter.length > 1;
  return `<svg class="rk-msvg" viewBox="0 0 200 200" aria-hidden="true">
    <defs><linearGradient id="rkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A3"/><stop offset=".55" stop-color="#F6C24A"/><stop offset="1" stop-color="#E39A1F"/></linearGradient>
    <linearGradient id="rkO" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4F7FF"/><stop offset="1" stop-color="#9CCBF4"/></linearGradient></defs>
    <g fill="url(#rkG)" stroke="#9A6418" stroke-width="3.5" stroke-linejoin="round">
      <path d="M40 150c-30-20-36-60-20-92 6 30 20 46 40 54Z"/><path d="M160 150c30-20 36-60 20-92-6 30-20 46-40 54Z"/>
      <path d="M58 168c-28-6-44-30-44-54 14 20 30 30 50 30Z"/><path d="M142 168c28-6 44-30 44-54-14 20-30 30-50 30Z"/>
      <path d="M100 10l13 28H87Z"/>
    </g>
    <circle cx="100" cy="96" r="62" fill="url(#rkG)" stroke="#9A6418" stroke-width="4.5"/>
    <circle cx="100" cy="96" r="48" fill="url(#rkO)" stroke="#9A6418" stroke-width="3.5"/>
    <ellipse cx="80" cy="72" rx="16" ry="7" fill="#fff" opacity=".75" transform="rotate(-30 80 72)"/>
    <text x="100" y="${big ? 114 : 121}" text-anchor="middle" font-family="Mali, sans-serif" font-weight="700" font-size="${letter.length > 2 ? 40 : big ? 52 : 72}"
      fill="${big ? '#FF7FC0' : '#FFD44F'}" stroke="#6B3A14" stroke-width="5" paint-order="stroke">${letter}</text>
  </svg>`;
}
/** เหรียญของแรงค์ (มีภาพจริง = ภาพ · ไม่มี = SVG) */
function medalHTML(rank) {
  return MEDAL_IMG[rank] ? `<img class="rk-mimg" alt="" src="${BASE + MEDAL_IMG[rank]}">` : medalSVG(rank);
}
/** ระดับเอฟเฟกต์ตามแรงค์: soft (C·B) · gold (A·S) · fire (SS·SS+) */
const tierOf = (rank) => (rank === 'SS' || rank === 'SS+' ? 'fire' : rank === 'A' || rank === 'S' ? 'gold' : 'soft');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * เล่นพิธีฉลองน้องโต
 * @param {object} o
 *   name, breedName, look (CHIBI_LOOKS id = ร่างลูกแมว) · skin (catSkin ของน้องตอนโต = ร่างโตตัวเดียวกับที่วิ่งในเกม)
 *   review { list: [{ star, bonus }], stars, days, potion }   (cats.js rankReview)
 *   counts { feed, drink, play, bathe, pet, game }             (careLogOf)
 *   rank 'C'..'SS+' · trait { name, fx, value, rare, why }     (rank.js rankFor / rollTrait)
 *   sfx(name) · onRun() · onProfile() · onClose()
 * @returns {{ close(): void, el: HTMLElement }}
 */
export function playRankCeremony(o) {
  const sfx = (n) => { try { o.sfx?.(n); } catch { /* ไม่มีเสียงก็เล่นต่อได้ */ } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = o.review || { list: [], stars: 0, days: 1 };
  const C = o.counts || {};
  const T = o.trait;
  const cardImg = T ? BASE + traitImg(T.name).slice(1) : BASE + CARD_IMG;   // รูปการ์ดของพรนี้ (ผู้ใช้ 5 ธ.ค. 2026)
  const tier = tierOf(o.rank);
  const stat = [['ป้อนข้าว', C.feed], ['ให้น้ำ', C.drink], ['เล่น', C.play], ['อาบน้ำ', C.bathe], ['ลูบหัว', C.pet], ['มินิเกม', C.game]]
    .filter(([, n]) => n > 0).map(([k, n]) => `<span>${k} ${n}</span>`).join('<i>·</i>');

  const el = document.createElement('div');
  el.className = `rk tier-${tier}${reduce ? ' still' : ''}`;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', `พิธีฉลอง ${o.name} โตเต็มวัย`);
  el.innerHTML = `
  <div class="rk-stage">
    <button type="button" class="rk-skip">ข้าม</button>

    <section class="rk-beat b1" aria-label="น้องโตแล้ว">
      <i class="rk-glow"></i>
      <div class="rk-catbox"><canvas class="rk-cat"></canvas><i class="rk-flash"></i></div>
      <i class="rk-sp s1">${SPARK}</i><i class="rk-sp s2">${SPARK}</i><i class="rk-sp s3">${SPARK}</i><i class="rk-sp s4">${SPARK}</i>
      <h2 class="rk-ttl"><span class="nm"></span> โตเต็มวัยแล้ว!</h2>
      <p class="rk-tap">แตะเพื่อไปต่อ</p>
    </section>

    <section class="rk-beat b2" aria-label="ทบทวนการเลี้ยง">
      <h2 class="rk-band">${R.days} วันที่เราเลี้ยงกันมา</h2>
      <ol class="rk-days">${R.list.map((x, i) => `<li class="${x.star ? 'got' : 'miss'}${i === R.list.length - 1 ? ' last' : ''}" style="--i:${i}">
        <span class="st">${STAR}</span><b>วันที่ ${i + 1}</b>${R.potion && i === R.list.length - 1 ? `<em class="pot" title="ใช้ยาเร่งโต">${BOTTLE}</em>` : ''}</li>`).join('')}</ol>
      ${stat ? `<p class="rk-stat">${stat}</p>` : ''}
      <p class="rk-sum">ดูแลครบ ${R.stars} จาก ${R.days} วัน${R.potion ? ' · ใช้ยาเร่งโต' : ''}</p>
      <p class="rk-tap">แตะเพื่อไปต่อ</p>
    </section>

    <section class="rk-beat b3" aria-label="เปิดแรงค์">
      <i class="rk-rays"></i><i class="rk-glow"></i>
      <div class="rk-medal" aria-hidden="true"></div>
      <div class="rk-burst" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--a:${(i * 360) / 22}deg;--d:${0.75 + (i % 3) * 0.2}"></i>`).join('')}</div>
      <p class="rk-plate">ระดับแรงค์การเลี้ยงดู</p>
      <p class="rk-line" aria-live="polite"></p>
      <p class="rk-tap">แตะเพื่อไปต่อ</p>
    </section>

    <section class="rk-beat b4" aria-label="เปิดพรติดตัว">
      <i class="rk-glow"></i>
      <button type="button" class="rk-card${T?.rare ? ' rare' : ''}" aria-label="แตะเพื่อพลิกการ์ดพร">
        <span class="back"><i></i></span>
        <span class="front"><img alt="" src="${cardImg}"></span>
      </button>
      <div class="rk-bless">
        <p class="k">ได้รับพรติดตัว${T?.rare ? ' <em>หายาก</em>' : ''}</p>
        <h2 class="nm"></h2>
        <p class="fx"></p>
        <p class="why"></p>
      </div>
      <p class="rk-tap hint">แตะการ์ดเพื่อเปิดพร</p>
    </section>

    <section class="rk-beat b5" aria-label="สรุป">
      <h2 class="rk-name"><span class="nm"></span><span class="br"></span></h2>
      <div class="rk-sumrow">
        <figure class="rk-fig m"><div class="rk-medal still">${medalHTML(o.rank)}</div><figcaption>แรงค์ ${o.rank}</figcaption></figure>
        <div class="rk-catbox"><canvas class="rk-cat"></canvas></div>
        <figure class="rk-fig c"><span class="rk-mini${T?.rare ? ' rare' : ''}"><img alt="" src="${cardImg}"></span><figcaption class="tn"></figcaption></figure>
      </div>
      <div class="rk-btns">
        <button type="button" class="rk-btn sub" data-go="profile">ดูหน้าน้อง</button>
        <button type="button" class="rk-btn main" data-go="run">ลงวิ่งกับน้องเลย</button>
      </div>
    </section>
  </div>`;
  // ข้อความจากผู้เล่น (ชื่อน้อง) ใส่ผ่าน textContent
  for (const n of el.querySelectorAll('.b1 .nm, .b5 .nm')) n.textContent = o.name;
  el.querySelector('.b5 .br').textContent = o.breedName ? ' · ' + o.breedName : '';
  if (T) {
    el.querySelector('.b4 .nm').textContent = 'พร' + T.name;
    el.querySelector('.b4 .fx').textContent = traitEffect(T);
    el.querySelector('.b4 .why').textContent = T.why || '';
    el.querySelector('.b5 .tn').textContent = 'พร' + T.name;
  }
  document.body.appendChild(el);
  document.documentElement.classList.add('rk-lock');

  // ── วาดน้อง (ทุกผืนที่มองเห็น) ──
  let raf = 0, t = 0, alive = true;
  const cats = [...el.querySelectorAll('canvas.rk-cat')];
  function fit(cv) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  }
  function frame() {
    if (!alive) return;
    t++;
    for (const cv of cats) {
      if (!cv.offsetParent) continue;
      fit(cv);
      const g = cv.getContext('2d');
      g.clearRect(0, 0, cv.width, cv.height);
      // ลูกแมว (จิบิ) → ร่างโตเต็มวัยตัวเดียวกับที่วิ่งในเกม (ผู้ใช้ 4 ธ.ค.) — สลับตอนแสงวาบ (จังหวะ 1) · หน้าสรุปเป็นร่างโตเสมอ
      const grown = o.skin && (beat === 5 || el.querySelector('.b1').classList.contains('grown'));
      if (grown) {
        // ตัววาดแบบใหม่ (cat2/โมจิ) กับแบบเดิม (สายพันธุ์รุ่นแรก) ขนาดต่างกัน — แบบเดิมตัวใหญ่กว่า เท้าเลยลงต่ำกว่าเส้นพื้น
        const isNew = CAT2.ui && useCat2(MOJI_STYLE.ui ? mojiSkin(o.skin) : o.skin);
        drawCatAuto(g, cv.width / 2, cv.height * (isNew ? 0.95 : 0.89), (cv.height * (isNew ? 0.86 : 0.7)) / GROWN_H, o.skin, t, null, { fit: 1 });
      }
      else drawChibi(g, cv.width / 2, cv.height * 0.95, (cv.height * 0.84) / 330, { view: 'front', look: o.look, t, act: beat === 1 ? 'auto' : 'idle' });
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  // ── จังหวะ ──
  let beat = 0, busy = false, flipped = false;
  const timers = [];
  const later = (ms, f) => timers.push(setTimeout(f, reduce ? 0 : ms));
  const beats = [...el.querySelectorAll('.rk-beat')];
  function show(n) {
    beat = n;
    beats.forEach((b, i) => b.classList.toggle('on', i === n - 1));
    el.querySelector('.rk-skip').hidden = n === 5;
    el.dataset.beat = n;
    if (n === 1) {
      sfx('sparkle');
      busy = true;
      later(900, () => { el.querySelector('.b1').classList.add('grown'); sfx('levelup'); });
      later(1500, () => { busy = false; });
    } else if (n === 2) {
      busy = true;
      R.list.forEach((x, i) => { if (x.star) later(450 + i * 380, () => sfx('ding')); });
      later(450 + R.list.length * 380, () => { el.querySelector('.b2').classList.add('done'); busy = false; });
    } else if (n === 3) spinRank();
    else if (n === 4) { busy = true; later(900, () => { busy = false; }); }
    else if (n === 5) { sfx('fanfare'); el.querySelector('.rk-btn.main').focus({ preventScroll: true }); }
  }
  function spinRank() {
    busy = true;
    const box = el.querySelector('.b3 .rk-medal');
    const line = el.querySelector('.b3 .rk-line');
    const target = SPIN_ORDER.indexOf(o.rank);
    // วน 2 รอบ + ไล่ถึงแรงค์จริง · ช่วงห่างยืดออกทีละนิด (หมุนเร็ว → ช้าลงจนหยุด)
    const steps = reduce ? 0 : SPIN_ORDER.length * 2 + Math.max(0, target);
    let i = 0, gap = 70;
    const tickSpin = () => {
      if (!alive) return;
      if (i >= steps) {
        box.innerHTML = medalHTML(o.rank);
        box.classList.remove('spin');
        el.querySelector('.b3').classList.add('done');
        line.textContent = RANK_LINE[o.rank] || '';
        sfx(tier === 'fire' ? 'fanfare' : tier === 'gold' ? 'levelup' : 'ding');
        later(700, () => { busy = false; });
        return;
      }
      box.innerHTML = medalSVG(SPIN_ORDER[i % SPIN_ORDER.length]);
      if (i % 2 === 0) sfx('tick');
      i++;
      gap = Math.min(380, gap * 1.13);
      timers.push(setTimeout(tickSpin, gap));
    };
    box.classList.add('spin');
    tickSpin();
  }
  function flip() {
    if (flipped) return;
    flipped = true;
    el.querySelector('.b4').classList.add('open');
    sfx(T?.rare ? 'fanfare' : 'sparkle');
    busy = true;
    later(900, () => { busy = false; });
  }
  function next() {
    if (busy) return;
    if (beat === 4 && !flipped) { flip(); return; }
    if (beat < 5) { sfx('click'); show(beat + 1); }
  }
  function skip() {
    timers.forEach(clearTimeout);
    timers.length = 0;
    busy = false;
    el.querySelector('.b1').classList.add('grown');
    el.querySelector('.b2').classList.add('done');
    el.querySelector('.b3').classList.add('done');
    flipped = true;
    el.querySelector('.b4').classList.add('open');
    show(5);
  }
  function close() {
    if (!alive) return;
    alive = false;
    cancelAnimationFrame(raf);
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', onKey, true);
    el.remove();
    document.documentElement.classList.remove('rk-lock');
    o.onClose?.();
  }
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b?.classList.contains('rk-skip')) { sfx('click'); skip(); return; }
    if (b?.classList.contains('rk-card')) { if (!busy || beat === 4) flip(); return; }
    if (b?.dataset.go) { sfx('click'); const go = b.dataset.go; close(); (go === 'run' ? o.onRun : o.onProfile)?.(); return; }
    next();
  });
  function onKey(e) {
    if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (beat < 5) skip(); else close(); }
    else if ((e.code === 'Space' || e.code === 'Enter') && beat < 5 && !e.target.closest?.('button')) { e.preventDefault(); next(); }
  }
  window.addEventListener('keydown', onKey, true);
  show(1);
  return { close, el };
}
