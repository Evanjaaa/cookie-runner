// src/level-lab.js — หน้าทดลองหน้ารางวัลเลเวล (level-lab.html) · ค่าทั้งหมดเป็นของปลอมในหน้านี้ ไม่แตะเซฟของผู้เล่น
import { createLevelRoad, ZONES, ZONE } from './level-road/road.js';
import { rewardFor } from './level-rewards.js';
import { LEVEL_CAP, xpToNext } from './progress.js';
import { getSkin } from './skins.js';
import { outfitById } from './outfits.js';
import { sfx, unlockAudio } from './audio.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const S = { level: Number(q.get('lv')) || 1, ratio: 0.62, seen: Number(q.get('seen')) || Number(q.get('lv')) || 1, got: new Set(), fit: q.get('fit') || 'none' };
let sayT = 0;
const skins = {};
const road = createLevelRoad($('road'), {
  cap: LEVEL_CAP, base: '/',
  state: () => { const need = xpToNext(S.level), maxed = S.level >= LEVEL_CAP; return { level: S.level, need: need || 1, into: Math.round(need * S.ratio), ratio: maxed ? 1 : S.ratio, maxed }; },
  reward: rewardFor, claimed: (n) => S.got.has(n), canClaim: (n) => n <= S.level && !!rewardFor(n) && !S.got.has(n),
  claim: (n) => { S.got.add(n); $('say').textContent = 'รับรางวัลเลเวล ' + n; },
  say: (t) => { $('say').textContent = t; clearTimeout(sayT); sayT = setTimeout(() => { $('say').textContent = ''; }, 2600); },
  skin: () => skins[S.fit] || (skins[S.fit] = { ...getSkin(), outfit: outfitById(S.fit) }),
  seen: () => S.seen, setSeen: (n) => { S.seen = n; },
  ticketArt: () => import('./render/item-art.js').then((m) => m.rainbowTicketSvg({ anim: false })),
  sfx: { tap: sfx.fish, jump: sfx.jump, double: sfx.double, land: sfx.land, star: sfx.kibble, open: sfx.shrimp },
});
window.road = road; window.S = S;
const play = (a, b) => { road.hide(); S.level = b; S.seen = a; S.ratio = 0.2 + Math.random() * 0.7; road.show(); };
$('go').onclick = () => play(Math.min(+$('from').value, +$('to').value), +$('to').value);
document.querySelectorAll('[data-j]').forEach((b) => { b.onclick = () => { unlockAudio(); const [x, y] = b.dataset.j.split(',').map(Number); $('from').value = x; $('to').value = y; play(x, y); }; });
$('up1').onclick = () => { unlockAudio(); if (S.level >= LEVEL_CAP) { $('say').textContent = 'เลเวลตันแล้ว'; return; } S.level++; road.refresh(); };
$('zero').onclick = () => { S.level = 1; S.seen = 1; S.got.clear(); road.refresh(); };
$('zones').innerHTML = ZONES.map((z, i) => `<button data-z="${i}">${i + 1} ${z.name}</button>`).join('');
$('zones').onclick = (e) => { const b = e.target.closest('button'); if (b) road.lookAt(b.dataset.z * ZONE + 3); };
$('cam').oninput = () => road.lookAt(+$('cam').value, true);
setInterval(() => { $('camv').textContent = road.cam.toFixed(1); if (document.activeElement !== $('cam')) $('cam').value = road.cam; }, 200);
$('fits').innerHTML = [['none', 'ไม่ใส่ชุด'], ['sweet', 'ขนมหวาน'], ['princess', 'องค์หญิงหิมะ'], ['noble', 'คุณหนู'], ['chawee', 'พี่ชาวี']].map(([id, n]) => `<button data-f="${id}">${n}</button>`).join('');
$('fits').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.fit = b.dataset.f; } };
$('rst').onclick = () => { S.got.clear(); road.refresh(); };
$('all').onclick = () => { for (let i = 2; i <= S.level; i++) S.got.add(i); road.refresh(); };
$('tog').onclick = () => { const h = $('bar').classList.toggle('hide'); $('tog').textContent = h ? 'แผงทดลอง' : 'ซ่อนแผง'; };
if (q.has('clean')) { $('bar').classList.add('hide'); $('tog').style.display = 'none'; }
for (let i = 2; i < S.level; i++) S.got.add(i);
road.show();
