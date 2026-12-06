// src/bless-page.js
// ─────────────────────────────────────────────────────────────
// หน้า "พรติดตัวของฉัน" + ป๊อปอัปพร + ตารางช่วงค่าพร — ใช้ร่วมกันสองที่ (ผู้ใช้ 5 ธ.ค. 2026)
//   1. หน้าแรก (index.html · main.js) — ปุ่มดาวในคลังน้อง / หน้าน้อง "ดูเพิ่มเติม"
//   2. ห้องน้องเหมียวในเมือง — ปุ่มดาวบนแถบบนเปิด bless.html ซ้อนในหน้าเดิม (ไม่พาไปหน้าอื่น · src/bless-main.js)
// โครง HTML อยู่ใน index.html ที่เดียว (#blessPanel · #tpPop) — bless.html ยืมไปจาก index.html ตอนเปิด ไม่มีสำเนา
// หน้าตาอยู่ใน src/style.css (#stage #blessPanel ... · .tp-*) ชุดเดียวกัน
// ─────────────────────────────────────────────────────────────
import { allCats, nameOf } from './cats.js';
import { RANKS, TRAITS, CARE_GROUPS, traitEffect, traitByName, traitImg } from './rank.js';

// ป้ายแรงค์ C–SS+ (ภาพผู้ใช้ 5 ธ.ค. 2026 · public/ป้ายเเรงค์ *.png ตัดขอบเป็น 480×402)
const RANK_FILE = { C: 'c', B: 'b', A: 'a', S: 's', SS: 'ss', 'SS+': 'ssp' };
const rankMap = (pre) => Object.fromEntries(Object.entries(RANK_FILE).map(([r, k]) => [r, '/ui/' + pre + k + '.webp']));
export const RANK_BADGE = rankMap('rank-badge-');   // ตราไม่มีป้ายล่าง (ป๊อปอัปพร · การ์ดพร · พิธีฉลอง)
export const RANK_MEDAL = rankMap('rank-medal-');   // เหรียญมีแผ่นป้ายล่าง (หน้าน้อง) — S = ภาพผู้ใช้ · แรงค์อื่น = ตราใหม่ + แผ่นป้ายของ S ย้อมสีตามแรงค์

/**
 * พรติดตัวน้อง (GAME_PLAN.md ข้อ 13) — ข้อมูลสมมุติไว้ออกแบบหน้า UI (ผู้ใช้ 30 พ.ย. 2026)
 *   ผู้ใช้ตั้ง: น้องวิเชียรมาศที่ผู้เล่นไอดี ZRTKTQD8 เลี้ยงจนโต สรุปแรงค์ S ได้พลัง "ขาไว" วิ่งเร็วขึ้น 6%
 *   ระบบจริง: เก็บที่ตัวน้อง (cat.trait) ตอนสรุปแรงค์ (cats.js sealRank) — ตารางนี้เหลือไว้ให้ไอดีตัวอย่างเท่านั้น
 */
const TRAIT_MOCK = [
  { player: 'ZRTKTQD8', breed: 'siamese', rank: 'S', name: 'ลมพลิ้ว', effect: 'วิ่งเร็วขึ้น 6%', range: 'C 2% → SS+ 10%', from: 'เล่นของเล่นบ่อย',
    vals: ['2%', '3%', '5%', '6%', '8%', '10%'],
    quote: 'ได้รับพรมาจากการเล่นของเล่นกับน้องบ่อยช่วงเวลาที่ผ่านมา น้องมีความสุขจึงได้รับจากน้อง คือ พรลมพลิ้วนั่นเอง❤️' },
];

/** พรของน้องตัวนี้ (null = ยังไม่มี) · code = รหัสผู้เล่นของเรา (ไว้ตรงกับข้อมูลตัวอย่าง) */
export function traitOf(cat, code = '') {
  if (!cat || cat.state !== 'grown') return null;   // พรติดตัวได้ตอนโตเต็มวัย + สรุปแรงค์แล้วเท่านั้น
  if (cat.trait && cat.rank) {
    const T = traitByName(cat.trait.name);   // รับชื่อเดิมก่อน 5 ธ.ค. ด้วย
    const g = CARE_GROUPS[cat.trait.from];
    if (T) return {
      player: code || '-', breed: cat.breed, rank: cat.rank, name: T.name,
      effect: traitEffect({ ...cat.trait, fx: T.fx }), range: 'C ' + T.vals[0] + ' → SS+ ' + T.vals[T.vals.length - 1],
      from: g?.label || '', vals: T.vals,
      quote: 'ได้รับพรมาจากการ' + (g?.label || 'ดูแลน้อง') + 'ช่วงเวลาที่ผ่านมา น้องมีความสุขจึงมอบพร' + T.name + 'ให้❤️',
    };
  }
  return TRAIT_MOCK.find((m) => m.player === code && m.breed === cat.breed) || null;
}
/** น้องทุกตัวที่มีพรแล้ว → [{ c, t }] */
export const traitsOf = (code = '') => allCats().map((c) => ({ c, t: traitOf(c, code) })).filter((x) => x.t);

// ── ป๊อปอัป "พรติดตัวที่ได้รับจากการเลี้ยงดู" (#tpPop) ──
/** opts.host = กล่องที่ป๊อปอัปไปอยู่ · opts.title = หัวข้อ */
export function openTraitPop(t, opts = {}) {
  const $t = (id) => document.getElementById(id);
  const tpPop = $t('tpPop');
  if (opts.host && tpPop.parentElement !== opts.host) opts.host.appendChild(tpPop);
  $t('tpTitle').textContent = opts.title || 'พรติดตัวที่ได้รับจากการเลี้ยงดู';
  $t('tpName').textContent = t.name;
  const pic = tpPop.querySelector('.tp-icon img');
  if (pic) pic.src = traitImg(t.name);
  tpPop.querySelector('.tp-icon')?.classList.toggle('bs-gold', !!traitByName(t.name)?.rare);   // พรหายากกรอบทอง = แสงทอง ไม่ใช่รุ้ง (ผู้ใช้ 6 ธ.ค.)
  // ผลยาว (เช่น "ชนแล้วคอมโบไม่หลุด…") = วงเล็บขึ้นบรรทัดใหม่ ไม่ล้นกรอบ (ผู้ใช้ 6 ธ.ค.)
  $t('tpFx').textContent = t.effect + (t.rank && t.effect.length <= 16 ? '  ' : '\n') + '(ทำงานตลอดทั้งเกม)';   // ยังไม่ได้ = ผลเป็นช่วงยาวกว่า → ขึ้นบรรทัดใหม่ (white-space: pre)
  $t('tpQuote').textContent = '“ ' + (t.quote || ('ได้รับพรมาจากการ' + t.from + ' คือ พร' + t.name + 'นั่นเอง')) + ' ”';
  $t('tpOf').textContent = 'พรติดตัว “' + t.name + '”';
  $t('tpRanks').innerHTML = RANKS.map((r) => `<th${r === t.rank ? ' class="on"' : ''}>${r}</th>`).join('');
  $t('tpVals').innerHTML = RANKS.map((r, i) => `<td${r === t.rank ? ' class="on"' : ''}>${t.vals?.[i] ?? '-'}</td>`).join('');
  // ป๊อปอัปใช้ตราไม่มีป้ายล่าง (ผู้ใช้ 1 ธ.ค.) — ยังไม่มีภาพแรงค์นั้น = ใช้เหรียญมีป้ายแทน
  const medal = t.rank && (RANK_BADGE[t.rank] || RANK_MEDAL[t.rank]);   // พรที่ยังไม่ได้ = ไม่มีแรงค์ ไม่โชว์ตรา
  tpPop.classList.toggle('tp-locked', !t.rank);
  $t('tpMedal').hidden = !medal;
  if (medal) $t('tpMedalImg').src = medal;
  tpPop.hidden = false;
  tpPop.classList.remove('tp-in'); void tpPop.offsetWidth; tpPop.classList.add('tp-in');
}
export function closeTraitPop() { const p = document.getElementById('tpPop'); if (p) p.hidden = true; }

/**
 * การ์ดในหน้า "พรติดตัวของฉัน" (#blGrid) ตามตัวกรอง st = { sort: recent|rank|rarity, only }
 *   แตะการ์ด = ป๊อปอัปพรเปิดทับหน้านี้ · tap() = เสียงกด
 */
export function buildBlessCards(st, code = '', tap = () => {}) {
  const grid = document.getElementById('blGrid');
  // ตัวกรองอยู่ในกริด (เลื่อนไปกับการ์ด · ผู้ใช้ 2 ธ.ค.) — ถือตัวไว้ก่อนล้างแล้วใส่คืน (บั๊ก 2 ธ.ค.: ล้างด้วย innerHTML = ตัวกรองหาย)
  grid.replaceChildren(document.getElementById('blessFilter'));
  st = st || { sort: 'recent', only: false };
  const rankOf = (t) => RANKS.indexOf(t.rank);
  const rareOf = (name) => (traitByName(name)?.rare ? 1 : 0);
  const mine = traitsOf(code);
  if (st.sort === 'recent') mine.sort((p, q) => (q.c.foundAt || 0) - (p.c.foundAt || 0));
  else if (st.sort === 'rank') mine.sort((p, q) => rankOf(q.t) - rankOf(p.t));
  else mine.sort((p, q) => rareOf(q.t.name) - rareOf(p.t.name) || rankOf(q.t) - rankOf(p.t));
  for (const { c, t } of mine) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bl-card';
    b.style.setProperty('--i', grid.children.length);   // ลำดับเด้งเข้า (แอนิเมชันตอนเปิด)
    // ประกาย/ออร่ารอบการ์ด = ชุดเดียวกับการ์ดพรในหน้าน้อง (.od-bless-art · ผู้ใช้ 2 ธ.ค.)
    b.innerHTML = '<span class="bl-art od-bless-art' + (traitByName(t.name)?.rare ? ' bs-gold' : '') + '"><i class="bs-aura"></i><i class="bs-rim"></i><img alt="" src="' + traitImg(t.name) + '" width="420" height="420">'
      + '<i class="bs-shine"></i><i class="bs-stars"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i><i class="s5"></i><i class="s6"></i><i class="s7"></i></i>'
      + '<i class="bs-dots"><i></i><i></i><i></i><i></i><i></i></i><i class="bl-rank"></i></span><b></b>';
    const rank = b.querySelector('.bl-rank');
    const badge = RANK_BADGE[t.rank] || RANK_MEDAL[t.rank];
    if (badge) { const im = document.createElement('img'); im.src = badge; im.alt = ''; rank.appendChild(im); } else rank.textContent = t.rank;
    b.querySelector('b').textContent = t.name;
    b.setAttribute('aria-label', 'พร' + t.name + ' แรงค์ ' + t.rank + ' จากน้อง ' + nameOf(c) + ' — ดูรายละเอียด');
    b.addEventListener('click', () => {
      tap();
      openTraitPop(t, { host: document.getElementById('blPop'), title: 'พรติดตัวที่ได้รับจากน้อง “' + nameOf(c) + '”' });
    });
    grid.appendChild(b);
  }
  if (st.only) return;
  // พรที่ยังไม่ได้ = การ์ดจาง · แตะดูวิธีได้รับได้ (ผู้ใช้ 5 ธ.ค. 2026) · หายากขึ้นก่อนเมื่อเรียงแบบหายาก
  const have = new Set(mine.map((x) => x.t.name));
  const rest = TRAITS.filter((t) => !have.has(t.name));
  if (st.sort === 'rarity') rest.sort((p, q) => (q.rare ? 1 : 0) - (p.rare ? 1 : 0));
  for (const t of rest) {
    const d = document.createElement('button');
    d.type = 'button';
    d.className = 'bl-card locked';
    d.style.setProperty('--i', grid.children.length);
    d.innerHTML = '<span class="bl-art"><img alt="" src="' + t.img + '" width="420" height="420"></span><b></b>';
    d.querySelector('b').textContent = t.name;
    d.setAttribute('aria-label', 'พร' + t.name + ' — ยังไม่ได้รับ · ดูวิธีได้รับ');
    d.addEventListener('click', () => { tap(); openTraitPop(lockedTrait(t), { host: document.getElementById('blPop'), title: 'วิธีการได้รับพรติดตัวชิ้นนี้' }); });   // ไม่มีคำบนการ์ด (ผู้ใช้ 2 ธ.ค.: สีเทาอย่างเดียว) · ตัวอ่านหน้าจอยังบอก
    grid.appendChild(d);
  }
}

/** พรที่ยังไม่ได้ → ข้อมูลป๊อปอัป "วิธีการได้รับ" (ไม่มีแรงค์ · ผลบอกเป็นช่วง C → SS+) */
function lockedTrait(T) {
  const g = CARE_GROUPS[T.from];
  return {
    name: T.name, vals: T.vals, rank: '',
    effect: traitEffect({ fx: T.fx, value: T.vals[0] + ' – ' + T.vals[T.vals.length - 1] }),
    quote: (T.rare ? 'พรหายาก! ' : '') + 'จะได้รับพรมาจากการ' + (g?.how || 'ดูแลน้องอย่างดี') + ' แล้วน้องจะส่งมอบพลังดี ๆ แบบนี้ให้นะ❤️',
  };
}

// ── ตารางช่วงค่าพร (ปุ่มหนังสือ · ผู้ใช้ 2 ธ.ค. 2026) — สร้างแถวครั้งแรกที่เปิด ──
export function openRankTable(code = '') {
  const rtPop = document.getElementById('rtPop');
  const body = document.getElementById('rtBody');
  if (!body.children.length) {
    for (const t of TRAITS) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td class="rt-pw"><img alt="" src="' + t.img + '" width="420" height="420" loading="lazy"><b></b></td><td class="rt-fx"></td>'
        + t.vals.map(() => '<td class="rt-v"></td>').join('');
      tr.querySelector('b').textContent = t.name;
      if (t.rare) tr.querySelector('.rt-pw').insertAdjacentHTML('beforeend', '<i class="rt-rare">หายาก</i>');
      tr.querySelector('.rt-fx').textContent = t.fx;
      tr.querySelectorAll('.rt-v').forEach((td, i) => { td.textContent = t.vals[i]; });
      body.appendChild(tr);
    }
  }
  // มีแล้ว = ชนิดพรที่น้องของเราได้ (นับไม่ซ้ำ) / ทั้งหมดในตาราง
  document.getElementById('rtGot').textContent = new Set(traitsOf(code).map((x) => x.t.name)).size;
  document.getElementById('rtAll').textContent = TRAITS.length;
  rtPop.querySelector('.rt-scroll').scrollTop = 0;
  rtPop.hidden = false;
  rtPop.classList.remove('rt-in'); void rtPop.offsetWidth; rtPop.classList.add('rt-in');
}
export function closeRankTable() { const p = document.getElementById('rtPop'); if (p) p.hidden = true; }
