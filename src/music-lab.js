// src/music-lab.js — หน้าแล็บมิวสิค (music-lab.html · ผู้ใช้ 23 ธ.ค. 2026)
// ─────────────────────────────────────────────────────────────
// รวมเพลงทุกเพลงของเกมไว้ฟัง + บอกว่าหน้าไหนใช้เพลงไหนอยู่ · เพลงที่ไม่ได้ใช้แล้วก็ยังเก็บไว้ที่นี่
// "ใช้ที่ไหน" ของเพลงประจำหน้าอ่านจาก PANEL_SONG / SHOP_SONG (page-songs.js) — เปลี่ยนในเกม หน้านี้เปลี่ยนตามเอง
// ความดังเท่าในเกมจริง (ปมเดียวกัน ค่า vol ต่อชนิดตรงกับ music.js / town/main.js) · แถบความดังของหน้านี้ไม่บันทึกทับค่าของเกม
// ─────────────────────────────────────────────────────────────
import { audioCtx, musicOut, unlockAudio, setLabVolume } from './audio.js';
import { PAGE_SONGS, PANEL_SONG, SHOP_SONG, PAD, songPos } from './page-songs.js';
import { HOME_SONGS, ROOM_SONGS, startMusic, stopMusic, setMusicTrack } from './music.js';
import { MeowSong } from './town/meow-audio.js';
import { DreamSong } from './town/garden-song.js';

const $ = (id) => document.getElementById(id);
const ICON = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.200 5.300c0-1 1.100-1.600 1.900-1.100l9 5.900c.8.500.8 1.600 0 2.100l-9 6.600c-.8.500-1.900-.1-1.900-1.100z" transform="translate(-1 .5)"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.500" y="4.500" width="4.800" height="15" rx="2"/><rect x="13.700" y="4.500" width="4.800" height="15" rx="2"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 6.200c0-.9 1-1.400 1.700-.9l8 5.800c.6.400.6 1.300 0 1.800l-8 5.800c-.7.500-1.700 0-1.700-.9z"/><rect x="16" y="5" width="3.400" height="14" rx="1.700"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.500S3 15 3 8.900C3 6 5.200 4 7.700 4 9.500 4 11.100 5 12 6.500 12.900 5 14.500 4 16.300 4 18.800 4 21 6 21 8.900c0 6.100-9 11.600-9 11.600z"/></svg>',
};

// ── รายชื่อเพลง ──
const PANEL_TH = { shopPanel: 'ร้านเหมียว', gachaPanel: 'ตู้กาช่า', mapPanel: 'แผนที่', modePanel: 'เลือกโหมด', lvPanel: 'รางวัลเลเวล', blessPanel: 'พรติดตัว', talentPanel: 'แพ็กเกจพุงอิ่ม' };
const SHOP_TH = { food: 'ร้านอาหารในเมือง', care: 'ร้านดูแลเหมียว', home: 'ร้านอัปเกรดอุปกรณ์', toy: 'ร้านของเล่น', exchange: 'ร้านแลกของรางวัล' };
const PLACE_TH = { castle1: 'ปราสาทชั้น 1', castle2: 'ปราสาทชั้น 2', castle3: 'ดาดฟ้าปราสาท', boat: 'ยังไม่ได้ใช้ในเกม', bedroom: 'ห้องนอน (เปิดแผ่นเสียง)', nursery: 'ห้องเลี้ยงแมว (เปิดแผ่นเสียง)', peek: 'เกมจ๊ะเอ๋เจ้าเหมียว', claw: 'เกมคีบของให้เจ้าเหมียว',
  adv1: 'ผจญภัยด่าน\u00A01 ทุ่งกล้วยแห่งความสุข', adv2: 'ผจญภัยด่าน\u00A02 ป่ากล้วยลึกลับ', adv3: 'ผจญภัยด่าน\u00A03 เส้นทางหลบหนีริมแม่น้ำ', adv4: 'ผจญภัยด่าน\u00A04 หุบเขากล้วยต้องคำสาป', adv5: 'ผจญภัยด่าน\u00A05 สู้ราชากล้วย',
  mini1: 'มินิเกมด่าน\u00A01 ต้นกล้วยซ่อนดาว', mini2: 'มินิเกมด่าน\u00A02 ลูกสมุนโหนเถาวัลย์', mini3: 'มินิเกมด่าน\u00A03 แพกล้วยหนีแก่ง', mini4: 'มินิเกมด่าน\u00A04 ปลดผนึกดาวแห่งความหวัง' };
/** แนวเพลง + สีแผ่น */
const MOOD = {
  castle1: ['วอลตซ์ช้า ฮาร์ป เครื่องสาย ฟลุต', 268], castle2: ['แจ๊สช้า เปียโน ไวบราโฟน', 340], castle3: ['ใต้แสงดาว ฮาร์ป เซเลสตา', 228],
  shop: ['สดใส มาริมบา อูคูเลเล', 32], gacha: ['กล่องดนตรี ลุ้นระยิบระยับ', 322], dress: ['บอสซาโนวา กีตาร์ ฟลุต', 12],
  letter: ['เปียโนอบอุ่น กล่องดนตรี', 350], map: ['ออกผจญภัย ฮอร์น ฟลุต', 152], reward: ['ฉลองเบา ๆ มาริมบา ระฆัง', 45],
  bless: ['เวทมนตร์ใส ๆ ประสานเสียง', 205], care: ['วอลตซ์แม่มดใจดี คลาริเน็ต', 282], food: ['วอลตซ์หีบเพลงริมถนน', 20],
  nursery: ['เพลงกล่อม เปียโนของเล่น', 190], boat: ['โคลงเคลงตามคลื่น กีตาร์', 210], bedroom: ['โลไฟนุ่ม ๆ เปียโนไฟฟ้า', 250],
  peek: ['ย่องเบาซุกซน คลาริเน็ต ระฆัง', 335], claw: ['ตู้เกมยามค่ำ สดใสชวนลุ้น', 262],
  adv1: ['Forest Hideaway', 95], adv2: ['Trickster Vines', 145], adv3: ['Grove Chase', 185], adv4: ['Golden Gate', 46], adv5: ['Banana King', 300],
  mini1: ['Star Shuffle', 45], mini2: ['Vine Dodge', 125], mini3: ['Grove Dash', 195], mini4: ['Guard March', 20],
};
const usesOf = (id) => [
  ...Object.keys(PANEL_TH).filter((p) => PANEL_SONG[p] === id).map((p) => PANEL_TH[p]),
  ...Object.keys(SHOP_TH).filter((s) => SHOP_SONG[s] === id).map((s) => SHOP_TH[s]),
  ...(PLACE_TH[id] ? [PLACE_TH[id]] : []),
];
const file = (s, use) => ({ key: 'file:' + s.file, kind: 'file', file: s.file, name: s.title, mood: s.artist + ' · ' + s.from, use: [use], hue: s.hue });
const live = (id, name, mood, use, hue) => ({ key: 'live:' + id, kind: 'live', id, name, mood, use: [use], hue });
const run = (id, name, use, hue, mood = 'เพลงในด่าน') => ({ key: 'run:' + id, kind: 'run', id, name, mood, use: [use], hue });
const isAdv = ([id]) => /^(adv|mini)\d/.test(id);
const page = ([id, [name, len, { from = 0, gain = 1 } = {}]]) => ({ key: 'page:' + id, kind: 'page', id, name, len: from + len, loop: len, back: from, gain, mood: MOOD[id]?.[0] || '', hue: MOOD[id]?.[1] ?? 300, use: usesOf(id) });
const GROUPS = [
  ['เพลงโหมดผจญภัย ด่าน 1–5 และมินิเกม', 'วนไม่มีรอยต่อ', Object.entries(PAGE_SONGS).filter(isAdv).map(page)],
  ['เพลงประจำหน้า', 'แต่งเองทั้งหมด', Object.entries(PAGE_SONGS).filter((e) => !isAdv(e)).map(page)],
  ['เพลงหน้าแรกและบ้านลูกเหมียว', 'ผู้เล่นเลือกได้ในตั้งค่า', [...HOME_SONGS.map((s) => file(s, 'หน้าแรก')), ...ROOM_SONGS.map((s) => file(s, 'บ้านลูกเหมียว'))]],
  ['เพลงในเมือง', 'เล่นสด วนไม่มีจบ', [live('town', 'เจ้าเหมียววิ่งเร็ว', 'เพลงร้องเหมียว เปียโน กลอง', 'ถนนในเมือง', 28), live('garden', 'สวนดอกไม้ในฝัน', 'กล่องดนตรี ฟลุต ฮาร์ป', 'สวนดอกไม้', 120)]],
  ['เพลงตอนวิ่ง', 'เล่นสด วนไม่มีจบ', [
    run('night', 'ครัวกลางคืน', 'ด่านครัวกลางคืน', 245), run('garden', 'สวนกลางวัน', 'ด่านสวนกลางวัน', 110), run('cavern', 'ถ้ำคริสตัล', 'ด่านถ้ำคริสตัล', 275),
    run('beach', 'ชายหาดยามเย็น', 'ด่านชายหาดยามเย็น', 18), run('space', 'ห้วงอวกาศ', 'ด่านห้วงอวกาศ', 230), run('snow', 'ทุ่งหิมะ', 'ด่านทุ่งหิมะ', 198),
    run('main', 'วิ่งเก็บของกิน', 'ด่านที่ไม่มีเพลงของตัวเอง', 330), run('skyDay', 'ลอยฟ้ากลางวัน', 'โบนัสบนฟ้า', 205, 'หวานโปร่ง'), run('skyNight', 'ลอยฟ้ากลางคืน', 'โบนัสบนฟ้า', 255, 'กล่อมนอน ชวนฝัน'),
    run('dance', 'เต้นฉลอง', 'พลังเต้นฉลอง', 320, 'เพลงตอนใช้พลัง'), run('skillHero', 'พุ่งตะครุบ', 'พลังพุ่งตะครุบ', 5, 'เพลงตอนใช้พลัง'), run('skillGold', 'อุ้งเท้าทอง', 'พลังอุ้งเท้าทอง', 44, 'เพลงตอนใช้พลัง'),
    run('skillFly', 'ปีกผีเสื้อ', 'พลังปีกผีเสื้อ', 290, 'เพลงตอนใช้พลัง'), run('skillCrystal', 'คำรามคริสตัล', 'พลังคำรามคริสตัล', 262, 'เพลงตอนใช้พลัง'), run('skillSnow', 'บอลหิมะ', 'พลังบอลหิมะ', 195, 'เพลงตอนใช้พลัง'),
    run('grove', 'ป่าภูต', 'ด่านสอน (ยังอยู่ในห้องทดลอง)', 140), run('stump', 'สู้ภูตตอไม้', 'ด่านสอน (ยังอยู่ในห้องทดลอง)', 90, 'เพลงบอส'), run('stumpRage', 'ภูตตอไม้โกรธ', 'ด่านสอน (ยังอยู่ในห้องทดลอง)', 0, 'เพลงบอส'),
  ]],
];
const ALL = GROUPS.flatMap((g) => g[2]);

// ── หัวใจ (เก็บในเครื่องนี้ แยกจากเซฟของเกม) ──
const LIKE_KEY = 'music-lab:like';
const likes = new Set((() => { try { return JSON.parse(localStorage.getItem(LIKE_KEY)) || []; } catch { return []; } })());
const saveLikes = () => { try { localStorage.setItem(LIKE_KEY, JSON.stringify([...likes])); } catch { /* เซฟไม่ได้ก็ยังใช้ได้รอบนี้ */ } };

// ── ตัวเล่น 4 ชนิด ── play(เพลง, ตำแหน่งเริ่ม) / stop() / pos() · seek ได้เฉพาะเพลงไฟล์
const VOL = { page: 0.44, file: 0.33 };   // เท่าในเกม (PAGE_VOL / FILE_VOL ใน music.js)
let token = 0;                             // กดเพลงอื่นระหว่างรอโหลด = ทิ้งของเก่า
const bufs = new Map();
let pg = null;                             // เพลงประจำหน้าที่เล่นอยู่ { src, g, t0, from, len }
async function pagePlay(s, from) {
  const my = token;
  if (!bufs.has(s.id)) {
    const r = await fetch(`${import.meta.env.BASE_URL}music/${s.id}.m4a`);
    if (!r.ok) throw new Error('โหลดเพลง ' + r.status);
    const ab = await r.arrayBuffer();
    const oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000);
    const b = await new Promise((res, rej) => { oc.decodeAudioData(ab, res, rej); });
    bufs.set(s.id, b);
    for (const k of [...bufs.keys()].slice(0, -3)) bufs.delete(k);   // เก็บไว้แค่ 3 เพลงล่าสุด (เพลงละ ~16 MB)
  }
  if (my !== token) return false;
  const ac = audioCtx(), src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.02;
  src.buffer = bufs.get(s.id); src.loop = true; src.loopStart = PAD + s.back; src.loopEnd = PAD + s.len;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL.page * s.gain, t + 0.015);
  src.connect(g); g.connect(musicOut()); src.start(t, PAD + from);
  pg = { src, g, t0: t, from, loop: s.loop, back: s.back };
  return true;
}
function pageStop() {
  if (!pg) return;
  const { src, g } = pg, t = audioCtx().currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.12);
  src.stop(t + 0.15); src.onended = () => g.disconnect();
  pg = null;
}
let el = null, elGain = null;
async function filePlay(s, from) {
  const my = token;
  if (!el) {
    el = new Audio(); el.loop = true; el.preload = 'auto';
    elGain = audioCtx().createGain(); elGain.gain.value = VOL.file;
    audioCtx().createMediaElementSource(el).connect(elGain); elGain.connect(musicOut());
  }
  const src = import.meta.env.BASE_URL + encodeURI(s.file);
  if (el.getAttribute('src') !== src) el.setAttribute('src', src);
  if (Math.abs(el.currentTime - from) > 0.3) el.currentTime = from;
  await el.play();
  if (my !== token) return false;
  s.len = el.duration || 0;
  return true;
}
const lives = {};
const ENGINE = {
  page: { play: pagePlay, stop: pageStop, pos: () => (pg ? songPos(pg.from + Math.max(0, audioCtx().currentTime - pg.t0), pg.loop, pg.back) : 0) },
  file: { play: filePlay, stop: () => el?.pause(), pos: () => el?.currentTime || 0 },
  live: {
    async play(s) { (lives[s.id] ||= new (s.id === 'town' ? MeowSong : DreamSong)(audioCtx(), musicOut())).start(); return true; },
    stop() { for (const x of Object.values(lives)) if (x.isPlaying) x.stop(); }, pos: () => 0,
  },
  run: { async play(s) { stopMusic(); setMusicTrack(s.id); startMusic(); return true; }, stop: stopMusic, pos: () => 0 },
};

// ── สถานะ + คำสั่ง ──
let cur = null, playing = false, waiting = false, at = 0, tab = 'all';
const seekable = (s) => s && (s.kind === 'page' || s.kind === 'file');
async function play(s, from = 0) {
  if (cur) ENGINE[cur.kind].stop();
  token++;
  const my = token;
  if (cur !== s && !seekable(s)) from = 0;
  cur = s; at = from; playing = false; waiting = true; paint();
  const woke = unlockAudio();
  if (s.kind !== 'file') await woke;   // <audio> ต้องสั่งเล่นในจังหวะที่แตะ ไม่งั้น iPhone ปฏิเสธ
  try {
    if (my !== token) return;
    if (!(await ENGINE[s.kind].play(s, from))) return;
    playing = true;
  } catch { if (my === token) toast('โหลดเพลงนี้ไม่ได้ ลองกดอีกครั้ง'); }
  if (my === token) { waiting = false; paint(); }
}
function pause() {
  if (!cur) return;
  at = seekable(cur) ? ENGINE[cur.kind].pos() : 0;
  token++; ENGINE[cur.kind].stop();
  playing = waiting = false; paint();
}
const toggle = (s) => (s === cur && (playing || waiting) ? pause() : play(s, s === cur ? at : 0));
const TABS = {
  all: ['ทั้งหมด', () => true], used: ['ใช้อยู่', (s) => s.use.length > 0], free: ['เก็บไว้', (s) => !s.use.length], like: ['ที่ชอบ', (s) => likes.has(s.key)],
};
const shown = () => ALL.filter(TABS[tab][1]);
function step(d) {
  const l = shown().length ? shown() : ALL, i = l.indexOf(cur);
  play(l[(i < 0 ? (d > 0 ? 0 : l.length - 1) : i + d + l.length) % l.length]);
}

// ── วาดหน้า ──
const cards = new Map();
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const div = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
/** ข้อความที่ตัดบรรทัดได้เฉพาะตรงเว้นวรรค (คำไทยอย่าง "เครื่องสาย" ไม่โดนหั่นกลางคำ) */
function words(tag, cls, text) {
  const e = div(tag, cls);
  text.replace(/ · /g, '\u00A0· ').split(' ').forEach((w, i) => { if (i) e.append(' '); e.append(div('span', 'w', w)); });
  return e;
}
function card(s) {
  const c = div('article', 'song'); c.style.setProperty('--h', s.hue);
  const disc = div('button', 'disc'); disc.type = 'button'; disc.append(div('span'));
  const tx = div('div'); tx.append(div('b', '', s.name), words('p', '', s.mood + (s.kind === 'page' ? ' · ' + mmss(s.len) : '')));
  tx.append(s.use.length ? words('span', 'use', 'ใช้ที่ ' + s.use.join(' · ')) : div('span', 'use free', 'เก็บไว้ ยังไม่ได้ใช้'));
  const h = div('button', 'heart'); h.type = 'button'; h.innerHTML = ICON.heart;
  h.onclick = (e) => { e.stopPropagation(); if (!likes.delete(s.key)) likes.add(s.key); saveLikes(); if (tab === 'like') build(); paint(); };
  c.append(disc, tx, h); c.onclick = () => toggle(s);
  cards.set(s, { c, disc, icon: disc.firstChild, h });
  return c;
}
function build() {
  cards.clear();
  const box = $('groups'); box.textContent = '';
  for (const [name, note, songs] of GROUPS) {
    const l = songs.filter(TABS[tab][1]);
    if (!l.length) continue;
    const h = div('h2', '', name); h.append(div('small', '', note));
    const grid = div('div', 'list'); grid.append(...l.map(card)); box.append(h, grid);
  }
  if (!cards.size) box.append(div('p', 'empty', 'ยังไม่มีเพลงที่ชอบ แตะหัวใจบนการ์ดเพลงเพื่อเก็บไว้ตรงนี้'));
  else if (tab === 'like') {
    const b = div('button', 'chip', 'คัดลอกรายชื่อเพลงที่ชอบ'); b.type = 'button'; b.style.marginTop = '16px'; b.onclick = copyLikes; box.append(b);
  }
}
let toastT = 0;
function toast(t) { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 2200); }
function copyLikes() {
  const t = ALL.filter((s) => likes.has(s.key)).map((s) => `${s.name} (${s.key.split(':').pop()})`).join('\n');
  // ลิงก์ในบ้าน (http) ไม่มี navigator.clipboard → ใช้วิธีเก่าแทน
  const old = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); toast(ok ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้'); };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(() => toast('คัดลอกแล้ว'), old); else old();
}
function paint() {
  for (const [s, x] of cards) {
    const on = s === cur, act = on && (playing || waiting);
    x.c.classList.toggle('on', on); x.c.classList.toggle('play', on && playing); x.c.classList.toggle('wait', on && waiting);
    const ic = act ? 'pause' : 'play';
    if (x.ic !== ic) { x.ic = ic; x.icon.innerHTML = ICON[ic]; x.disc.setAttribute('aria-label', (act ? 'หยุด ' : 'เล่น ') + s.name); }
    const lk = likes.has(s.key); x.h.classList.toggle('on', lk); x.h.setAttribute('aria-pressed', lk); x.h.setAttribute('aria-label', (lk ? 'เอาออกจากที่ชอบ ' : 'เก็บไว้ในที่ชอบ ') + s.name);
  }
  $('play').innerHTML = ICON[playing || waiting ? 'pause' : 'play']; $('play').setAttribute('aria-label', playing || waiting ? 'หยุด' : 'เล่น');
  $('nowName').textContent = cur ? cur.name : 'ยังไม่ได้เลือกเพลง';
  $('tabs').querySelectorAll('.chip').forEach((b) => { b.classList.toggle('on', b.dataset.k === tab); b.setAttribute('aria-pressed', b.dataset.k === tab); b.lastChild.textContent = ALL.filter(TABS[b.dataset.k][1]).length; });
  tick();
}
let drag = false;
function tick() {
  const can = seekable(cur) && cur.len > 0, p = can ? (playing ? ENGINE[cur.kind].pos() : at) : 0;
  $('seek').disabled = !can; $('seek').style.visibility = $('t0').style.visibility = !cur || can || waiting ? '' : 'hidden';
  $('t1').textContent = !cur || waiting ? (waiting ? 'กำลังโหลด' : '0:00') : can ? mmss(cur.len) : playing ? 'เล่นสด' : '';
  if (drag) return;
  const k = can ? p / cur.len : 0;
  $('seek').value = Math.round(k * 1000); $('seek').style.setProperty('--p', k * 100 + '%'); $('t0').textContent = mmss(p);
}
setInterval(() => { if (playing && !document.hidden) tick(); }, 250);

for (const [k, [name]] of Object.entries(TABS)) {
  const b = div('button', 'chip', name); b.type = 'button'; b.dataset.k = k; b.append(div('i')); b.onclick = () => { tab = k; build(); paint(); }; $('tabs').append(b);
}
$('prev').innerHTML = ICON.next.replace('<svg ', '<svg style="transform:scaleX(-1)" '); $('next').innerHTML = ICON.next;
$('prev').onclick = () => step(-1); $('next').onclick = () => step(1);
$('play').onclick = () => (cur ? toggle(cur) : step(1));
$('seek').oninput = (e) => { drag = true; const k = e.target.value / 1000; e.target.style.setProperty('--p', k * 100 + '%'); $('t0').textContent = mmss(k * (cur?.len || 0)); };
$('seek').onchange = (e) => { drag = false; const t = (e.target.value / 1000) * (cur?.len || 0); if (playing) play(cur, t); else { at = t; tick(); } };
const setVol = (v) => { setLabVolume(v / 100); $('vol').style.setProperty('--p', v + '%'); };
$('vol').oninput = (e) => setVol(+e.target.value); setVol(100);
addEventListener('keydown', (e) => { if (e.code === 'Space' && !e.target.closest('button, input')) { e.preventDefault(); $('play').click(); } });
build(); paint();
if (import.meta.env.DEV) window.__lab = { ALL, get cur() { return cur; }, get playing() { return playing; }, get waiting() { return waiting; } };
