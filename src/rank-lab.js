// src/rank-lab.js — หน้าทดสอบพิธีฉลองน้องโต (rank-lab.html · 4 ธ.ค. 2026)
// ข้อมูลน้องสมมุติทั้งหมด ไม่อ่าน/ไม่เขียนน้องจริง · สูตรแรงค์/พร = rank.js ชุดเดียวกับเกม
import { RANKS, TRAITS, rankFor, rollTrait, traitOdds, CARE_GROUPS } from './rank.js';
import { playRankCeremony } from './rank-ceremony.js';
import { BREEDS } from './cats.js';
import { SKINS, catSkin } from './skins.js';
import { LV_EXP, GROWN_LV } from './cats.js';
import { kitLook } from './town/home-cats.js';
import { sfx, unlockAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const breedName = (id) => SKINS.find((s) => s.id === id)?.name || id;
const COUNT_KEYS = [['feed', 'ป้อนข้าว'], ['drink', 'ให้น้ำ'], ['play', 'เล่นของเล่น'], ['bathe', 'อาบน้ำ'], ['pet', 'ลูบหัว'], ['game', 'มินิเกม'], ['sleep', 'พาเข้านอน']];
/** เสียงในพิธี → เสียงที่เกมมีอยู่แล้ว */
const SFX = { sparkle: 'crystal', levelup: 'levelUp', ding: 'bonus', tick: 'tally', fanfare: 'cheer', click: 'jelly' };

const S = {
  len: 5,
  days: Array.from({ length: 5 }, () => ({ star: true })),
  hearts: 3,
  counts: { feed: 10, drink: 10, play: 6, bathe: 4, pet: 15, game: 2, sleep: 5 },
  seed: Math.random(),
  force: '',
  pick: '',
};

// ── สร้างช่องควบคุม ──
$('breed').innerHTML = BREEDS.map((b) => `<option value="${b.id}">${breedName(b.id)}</option>`).join('');
$('breed').value = 'siamese';
$('force').insertAdjacentHTML('beforeend', RANKS.map((r) => `<option>${r}</option>`).join(''));
$('pick').insertAdjacentHTML('beforeend', TRAITS.map((t) => `<option>${t.name}</option>`).join(''));
$('counts').innerHTML = COUNT_KEYS.map(([k, n]) => `<label>${n}<input type="number" min="0" max="999" data-k="${k}" value="${S.counts[k]}"></label>`).join('');

function paintDays() {
  $('days').innerHTML = S.days.map((d, i) => `<div class="day${i >= S.len ? ' off' : ''}"><b>วันที่ ${i + 1}</b>
    <label><input type="checkbox" data-i="${i}" data-f="star"${d.star ? ' checked' : ''}> ดูแลครบ 8 อย่าง</label></div>`).join('');
}

/** ผลตามค่าที่ตั้ง → { rank, trait, review } */
function compute() {
  const list = S.days.slice(0, S.len).map((d) => ({ star: d.star, bonus: false }));
  const stars = list.filter((x) => x.star).length;
  const auto = rankFor({ stars, days: S.len, hearts: S.hearts });
  const rank = S.force || auto;
  let trait;
  if (S.pick) {
    const t = TRAITS.find((x) => x.name === S.pick);
    trait = { name: t.name, fx: t.fx, rank, value: t.vals[RANKS.indexOf(rank)], rare: !!t.rare, from: t.from, why: CARE_GROUPS[t.from]?.why || '' };
  } else {
    let n = 0;
    const seeded = () => { const x = Math.sin((S.seed + n++) * 9301.7) * 49297.3; return x - Math.floor(x); };
    trait = rollTrait(S.counts, rank, seeded);
  }
  return { rank, auto, trait, review: { list, stars, days: S.len, hearts: S.hearts, bonus: 0, potion: S.len === 3 } };
}

function paint() {
  const R = compute();
  $('rank').textContent = R.rank;
  const r = R.review;
  $('rankWhy').textContent = `ดูแลครบ ${r.stars}/${r.days} วัน · ความผูกพัน ${r.hearts}/5 หัวใจ${S.force ? ` · (ตามสูตรได้ ${R.auto})` : ''}`;
  $('bless').innerHTML = '';
  const b = document.createElement('div');
  b.textContent = `พร${R.trait.name} · ${R.trait.fx} ${R.trait.value}${R.trait.rare ? ' · หายาก' : ''}`;
  const sm = document.createElement('small');
  sm.textContent = R.trait.why;
  $('bless').append(b, sm);
  const odds = traitOdds(S.counts);
  $('odds').innerHTML = odds.map((o) => `<tr class="${o.t.rare ? 'rare' : ''}${o.t.name === R.trait.name ? ' pick' : ''}"><td>${o.t.name}</td>
    <td style="width:40%"><span class="bar" style="width:${(o.p * 100 / Math.max(...odds.map((x) => x.p))).toFixed(0)}%"></span></td><td class="p">${(o.p * 100).toFixed(1)}%</td></tr>`).join('');
  for (const c of document.querySelectorAll('#len .chip')) c.classList.toggle('on', +c.dataset.n === S.len);
}

$('days').addEventListener('change', (e) => {
  const x = e.target;
  if (!x.dataset.f) return;
  S.days[+x.dataset.i][x.dataset.f] = x.checked;
  paint();
});
$('len').addEventListener('click', (e) => { const c = e.target.closest('.chip'); if (!c) return; S.len = +c.dataset.n; paintDays(); paint(); });
$('counts').addEventListener('input', (e) => { const k = e.target.dataset.k; if (!k) return; S.counts[k] = Math.max(0, +e.target.value || 0); paint(); });
$('hearts').addEventListener('change', (e) => { S.hearts = +e.target.value; paint(); });
$('force').addEventListener('change', (e) => { S.force = e.target.value; paint(); });
$('pick').addEventListener('change', (e) => { S.pick = e.target.value; paint(); });
$('reroll').addEventListener('click', () => { S.seed = Math.random(); S.pick = ''; $('pick').value = ''; paint(); });
const PRESET = {
  ssp: { len: 5, hearts: 5, days: [1, 1, 1, 1, 1].map(() => ({ star: true })) },
  s: { len: 5, hearts: 3, days: [1, 1, 0, 1, 1].map((v) => ({ star: !!v })) },
  pot: { len: 3, hearts: 2, days: [1, 0, 1, 0, 0].map((v) => ({ star: !!v })) },
  c: { len: 5, hearts: 1, days: [0, 1, 0, 0, 0].map((v) => ({ star: !!v })) },
};
$('presets').addEventListener('click', (e) => {
  const c = e.target.closest('.chip');
  if (!c) return;
  const p = PRESET[c.dataset.p];
  S.len = p.len; S.days = p.days.map((d) => ({ ...d })); S.hearts = p.hearts; $('hearts').value = p.hearts; S.force = ''; $('force').value = '';
  paintDays(); paint();
});

$('play').addEventListener('click', () => {
  unlockAudio();
  const R = compute();
  const breed = $('breed').value;
  playRankCeremony({
    name: $('name').value.trim() || 'น้องแมว',
    breedName: breedName(breed),
    look: kitLook({ breed }),
    // ร่างโต: น้องสมมุติที่ถึงเลเวลโตแล้ว → ก้อนสกินชุดเดียวกับในเกม
    skin: catSkin({ id: 'lab', breed, name: $('name').value.trim() || 'น้องแมว', exp: LV_EXP[GROWN_LV], sex: 'f', state: 'grown' }),
    review: R.review,
    counts: S.counts,
    rank: R.rank,
    trait: R.trait,
    sfx: (n) => sfx[SFX[n] || n]?.(),
  });
});
// สคริปต์ทดสอบ (ภาพหน้าจอ) เรียกได้ตรง ๆ
window.__rankLab = { S, paint, paintDays, play: () => $('play').click() };

paintDays();
paint();
