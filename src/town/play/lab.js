// src/town/play/lab.js — หน้าทดลองหน้าเวลาเล่น (play-lab.html) · น้อง/ของเล่น/คะแนนเป็นของจำลองทั้งหมด ไม่แตะเซฟของผู้เล่น
// ?n=3 จำนวนน้อง · ?toys=feather,ball ของเล่นที่มี · ?clean ซ่อนแผง · ?open เปิดหน้าเลย · ?game=peek เข้าหน้าเกมเลย · ?play เริ่มเล่นเลย (เลือกทุกตัว) · ?song=candy เพลงของเกมดนตรี
import { openPlay, closePlay, playOpen, playDebug } from './index.js';
import { TownSfx } from '../town-sfx.js';
import { PagePlayer, preloadSong, PAGE_SONGS } from '../../page-songs.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search);
const CATS = [['pearl', 'ไข่มุก'], ['salid', 'ไข่หวาน'], ['calico', 'ขนมชั้น'], ['manee', 'มณี'], ['wilat', 'วิลาศ']];
const TOY_LIST = [['feather', 'ไม้ตกแมว'], ['ball', 'บอลกระดิ่ง'], ['mouse', 'หนู']];
const S = {
  n: Number(q.get('n') || 5), in: true, best: {}, played: new Set(q.has('played') ? ['lab1'] : []),
  toys: new Set(q.has('toys') ? q.get('toys').split(',') : ['feather', 'ball']),
};

let kit = null, toastT = 0, mute = false, actx = null, aout = null, music = null, tune = null;
/** เพลงประจำเกม (ในเมืองจริงคุมด้วยระดับเพลงในตั้งค่า — ที่นี่ใช้ปุ่มเสียงของหน้านี้ปุ่มเดียว) */
const playTune = (how) => { music?.play(tune || 'nursery', { how }); };
const sfx = (name, ...a) => { if (!mute) kit?.play(name, ...a); };
const wake = () => { if (!kit) { actx = new AudioContext(); aout = actx.createGain(); aout.gain.value = mute ? 0 : 0.8; aout.connect(actx.destination); kit = new TownSfx(actx, aout); music = new PagePlayer(actx, aout, 0.62); playTune(); } else if (actx.state !== 'running') actx.resume(); };
addEventListener('pointerdown', wake, true);
addEventListener('keydown', wake, true);
const toast = (t) => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2400); };
const NAMES = ['มะลิ', 'ส้มจี๊ด', 'ปุยฝ้าย', 'เมฆา', 'ข้าวตู', 'ขนมปัง', 'น้ำหวาน', 'โมจิ'];
const src = {
  cats: () => CATS.slice(0, S.n).map(([look, name], i) => ({ id: `lab${i}`, name, look })),
  owns: (id) => id === 'yarn' || S.toys.has(id),
  gameToday: (id) => S.played.has(id),
  best: (g) => S.best[g] || 0,
  saveBest: (g, s) => { if (s <= (S.best[g] || 0)) return false; S.best[g] = s; return true; },
  rank: async (g) => { await new Promise((r) => setTimeout(r, 500)); if (!S.in) return null; const top = Math.max(S.best[g] || 0, 420); return NAMES.map((name, i) => ({ name, score: Math.round(top * (1 - i * 0.11)) })); },
  reward: (g, ids, score, per) => { const [a2, a3] = { peek: [150, 300], melody: [70, 90], claw: [1, 1] }[g]; return ids.map((id, i) => { const v = per ? per[id] ?? 0 : score; return { id, aff: v >= a3 ? 3 : v >= a2 ? 2 : 1, exp: i === 0 ? 10 : 0, full: i === 3 }; }); },
};
const open = () => openPlay({
  src, toast, sfx,
  sound: () => !mute, setSound: (on) => { mute = !on; if (aout) aout.gain.value = mute ? 0 : 0.8; },
  audio: () => (actx ? { ctx: actx, out: aout } : null),
  bgm: (on) => { if (on) playTune('soft'); else music?.pause(); $('log').textContent = on ? 'เพลงเมือง: เล่นต่อ' : 'เพลงเมือง: พักไว้ (เกมดนตรี)'; },
  song: (id) => { tune = id; playTune(id ? 'cut' : 'soft'); $('log').textContent = id ? `เพลงประจำเกม: ${PAGE_SONGS[id][0]}` : 'เพลงของห้องเลี้ยงแมว'; },
  preSong: preloadSong,
  onToy: (id) => { $('log').textContent = `ในเกมจริง: ปิดหน้านี้แล้วน้องทุกตัวในห้องมาเล่น "${id}" ด้วยกัน`; },
  onPlayed: (ids, g) => { ids.forEach((id) => S.played.add(id)); $('log').textContent = `เล่น ${g} กับน้อง ${ids.length} ตัวแล้ว`; },
});
function paint() {
  $('n').innerHTML = [0, 1, 2, 3, 4, 5].map((n) => `<button data-n="${n}" class="${n === S.n ? 'on' : ''}">${n}</button>`).join('');
  $('toys').innerHTML = TOY_LIST.map(([id, t]) => `<button data-t="${id}" class="${S.toys.has(id) ? 'on' : ''}">${t}</button>`).join('');
  document.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', (b.dataset.r === 'in') === S.in));
}
async function again() { if (playOpen()) { $('playOv').classList.add('hidden'); await new Promise((r) => setTimeout(r, 60)); } open(); paint(); }
$('n').onclick = (e) => { const b = e.target.closest('button'); if (b) { S.n = +b.dataset.n; again(); } };
$('toys').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const id = b.dataset.t; if (S.toys.has(id)) S.toys.delete(id); else S.toys.add(id); again(); };
document.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { S.in = b.dataset.r === 'in'; paint(); }; });
$('wipe').onclick = () => { S.best = {}; toast('ล้างคะแนนแล้ว'); };
$('open').onclick = open;
$('tog').onclick = () => { $('tog').textContent = $('bar').classList.toggle('hide') ? 'แผงทดลอง' : 'ซ่อนแผง'; };
addEventListener('keydown', (e) => { if (e.code === 'Escape') closePlay(); });
if (q.has('clean')) { $('bar').classList.add('hide'); $('tog').style.display = 'none'; }
Object.assign(window, { S, lab: { open, again, playOpen, dbg: playDebug, music: () => music } });
paint();
if (q.has('open') || q.has('game')) {
  await open();
  const g = q.get('game');
  if (g) {
    playDebug().openLobby(g);
    if (q.has('play')) { playDebug().pickAll(); if (g === 'melody') playDebug().startGame(playDebug().root ? src.cats().map((c) => c.id) : [], { song: q.get('song') || 'lullaby' }); else playDebug().menuGo('play'); }
  }
}
