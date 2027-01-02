// src/profile-letter.js
// ─────────────────────────────────────────────────────────────
// หน้าโปรไฟล์แบบจดหมาย (แบบผู้ใช้ 12 ธ.ค. 2026 · ต้นแบบ profile-lab.html · หน้าตาใน profile-letter.css)
//   ซ้าย = การ์ดน้องตัวโชว์ · ขวา = จดหมายโผล่จากซอง 3 หน้า (โปรไฟล์ / พรติดตัว / สมุดสะสม) + แท็บข้างจดหมาย
//
// ไฟล์นี้ดูแล "หน้าตา" อย่างเดียว: ย่อขยายเวที · อนิเมชันเปิดซอง · เปลี่ยนแท็บ · วาดข้อมูลลงหน้า
// ข้อมูลมาจาก main.js (ownProfile / remoteProfile แปลงเป็นก้อนเดียวกันแล้ว) ปุ่มที่เปลี่ยนข้อมูลจริง
// (แก้ไข เพิ่มเพื่อน คัดลอกรหัส กรอบ/พื้นหลัง) ผูกไว้ใน main.js เหมือนเดิม
//
// ก้อนข้อมูลที่ render() รับ (เฉพาะช่องที่ไฟล์นี้ใช้):
//   mine · name · level · status · catName · skin · online{on,local,text} · stats{runs,seconds,meters}
//   wb{week,boss,range,done,score,top,ready,past[{week,cleared,top}]}
//   bless{list[{id,name,rank,of,fx}],main}   (main = ตำแหน่งในลิสต์ · -1 = ไม่มี)
//   book{adults[{skin,name,on}],kits[{breed,name}],outfits[{o,on}],skills[{sk,on}]}
// ─────────────────────────────────────────────────────────────
import { drawCatAuto, drawCatFaceAuto } from './render/cat2.js';
import { drawChibi, kitLookOf } from './render/chibi.js';
import { paintOutfitImg } from './outfit-cards.js';
import { skillSeconds } from './skills.js';
import { RANKS, traitImg } from './rank.js';
import { RANK_BADGE } from './bless-page.js';
import { loadAvatar, drawAvatarImg } from './avatars.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** ตัวหนังสือขอบหนา: ชั้นขอบ <i> + ชั้นสี <span> ข้อความจริงทั้งคู่ (ระบบแปลภาษาแปลได้ทั้งสองชั้น) */
const setOl = (el, text) => { el.innerHTML = `<i aria-hidden="true">${esc(text)}</i><span>${esc(text)}</span>`; };
const fmt = (n) => Math.round(Number(n) || 0).toLocaleString('en-US');

/** เวลาเล่นรวม: ไม่ถึงชั่วโมง = นาที · เกิน = ชั่วโมงทศนิยมเดียว */
function timeText(sec) {
  const m = Math.floor((Number(sec) || 0) / 60);
  if (m < 60) return `${m} นาที`;
  const h = (m / 60).toFixed(1);
  return `${h.endsWith('.0') ? h.slice(0, -2) : h} ชม.`;
}
/** ระยะทางรวม: เกินพันเมตร = กิโลเมตร */
function distText(m) {
  m = Number(m) || 0;
  if (m < 1000) return `${fmt(m)} ม.`;
  const km = (m / 1000).toFixed(1);
  return `${km.endsWith('.0') ? km.slice(0, -2) : km} กม.`;
}

// ลำดับด่านบอส: พิกัดวัดจากภาพ ui/wb-route.webp (642×118) — cut = ขอบขวาของแต่ละช่วง · cx = กลางป้ายด่าน
const RT = { cut: [0, 66, 207, 350, 493, 642].map((v) => v / 642), cx: [35, 176.5, 319.5, 462.5, 605.5].map((v) => v / 642) };
const CHECK = (left) => `<svg class="tick" viewBox="0 0 11 10" aria-hidden="true" style="left:${left}%"><path d="M1.5 5.4l3 3 6-7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M1.5 5.4l3 3 6-7" fill="none" stroke="#2FB24A" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const BOSS_IMG = '/ui/wb-mini-plant.webp';
const BOOK_UNIT = { adult: 'ตัว', kit: 'ตัว', outfit: 'ชุด', skill: 'สกิล' };
const BOOK_EMPTY = { adult: 'ยังไม่มีแมวโต', kit: 'ยังไม่มีลูกแมว', outfit: 'ยังไม่มีชุด', skill: 'ยังไม่มีสกิลพุงอิ่ม' };
const TAB_SPARK = { profile: ['#FFE27A', '#fff', '#F3C6FF'], bless: ['#fff', '#BFF6FF', '#FFE27A'], book: ['#FFE27A', '#fff', '#FFB3DA'] };
const SWAP_MS = 640, SWAP_AT = 0.4;

/**
 * ผูกหน้าจดหมายเข้ากับ #pfPop
 *   onTap()        เสียงแตะ (แท็บ / หมวดสมุด / ปุ่มเลือกพร)
 *   onPickMain(id) ผู้เล่นเลือกพรตัวโชว์ (id น้องเจ้าของพร) — main.js บันทึกแล้ววาดใหม่
 */
export function setupLetter({ pop, onTap = () => {}, onPickMain = () => {}, onShowcase = () => {} }) {
  const $ = (id) => document.getElementById(id);
  const vp = pop.querySelector('.pfl-vp');
  const stage = pop.querySelector('.pfl-stage');
  const paper = stage.querySelector('.pfl-paper');
  const pocket = stage.querySelector('.pfl-pocket');
  const tabs = $('pfTabs');
  const blessPage = stage.querySelector('.pfl-pg-bless');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let S = 0, view = null, kind = 'adult', picking = false, showG = null;
  let busy = false, want = null, openTimer = 0, sparkTimer = 0;
  let sc = null, scKind = 'cat';   // แผงเลือกน้องโชว์: ข้อมูลล่าสุดจาก main.js · หมวดที่เปิดอยู่

  // ── ย่อขยายเวที 1000×490 ให้พอดีพื้นที่ (เผื่อขอบ 10 หน่วย) ──
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
  /** ผืนวาดคมตามขนาดจริงบนจอ (หน่วยเวที × สเกล × dpr) · cap = เพดานความคมของผืนที่วาดทุกเฟรม */
  function sizeCv(cv, w, h, cap = 4, scale = S) {
    const k = Math.min(scale * dpr(), cap);
    const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.setTransform(k, 0, 0, k, 0, 0);
    return g;
  }
  // iPad (จอ 4:3): เวทีกว้าง 1000×490 ย่อตามความกว้างแล้วเหลือที่ว่างครึ่งบน (ผู้ใช้ 23 ธ.ค. 2026: จัดให้เรียบร้อยเหมือนมือถือ)
  // → จดหมายใหญ่ขึ้นและยาวขึ้นจนเต็มความสูงจอ · น้องยืนกลางช่องซ้าย ลูกโป่งความคิดอยู่เหนือหัว ป้ายชื่ออยู่ใต้ตัว (.tall ใน profile-letter.css)
  const TALL = matchMedia('(hover: none) and (pointer: coarse) and (max-aspect-ratio: 21/10) and (min-height: 600px)');
  let dip = 250, fitKey = '';   // dip = ระยะที่กระดาษจุ่มลงซองตอนเปลี่ยนหน้า
  function fit() {
    const w = vp.clientWidth, h = vp.clientHeight;
    if (!w || !h) return;
    const tall = TALL.matches, key = `${w}x${h}${tall}`;
    if (key === fitKey && showG) return;
    fitKey = key;
    const s = tall ? Math.min(h / 500, w * 0.6 / 534) : Math.min(w / 1010, h / 500);
    let c = s, lh = 412;
    if (tall) {
      const side = w - 534 * s;                                  // ช่องซ้ายของน้อง (px)
      lh = Math.max(412, (h * 0.965) / (s * 1.19));              // ความสูงกระดาษ (หน่วยแบบ) — ขอบบนห่างขอบจอนิดเดียว
      const foot = 96 * s;                                       // เท้าน้องสูงจากขอบล่าง (px) — เว้นที่ให้ป้ายชื่อ + ปุ่มรูปลักษณ์
      c = Math.min(side / 330, (h - foot) / 480);
      const top = 490 - lh * 1.19;
      const set = { ly: top, lh, ty: (top + 490 - 295) / 2, dip: lh - 112, cx: side / 2, cy: foot, x: 493 - w / (2 * s), y: 24 - foot / s };
      for (const k in set) pop.style.setProperty('--pfl-' + k, set[k].toFixed(2) + 'px');
      pop.style.setProperty('--pfl-c', c.toFixed(4));
      pop.style.setProperty('--pfl-ck', (c / s).toFixed(4));
    }
    pop.classList.toggle('tall', tall);
    dip = lh - 162;
    S = s;
    pop.style.setProperty('--pfl-s', String(s));   // ตั้งที่แผงทั้งแผง — กระจกฝั่งขวา (.pfl-veil) ใช้คำนวณขอบจดหมายด้วย
    showG = sizeCv($('pfShow'), 380, 381, 2.4, c);
    paintFace();
    paintBook();
    paintShowcase();
  }
  new ResizeObserver(() => fit()).observe(vp);

  // ── น้องตัวโชว์ (main.js เรียกทุกเฟรมจากลูปของหน้า) + รูปหน้า ──
  /** pose = { k, shape } ท่าที่เลือกโชว์ (null = ยืนเล่นตัวเองแบบหน้าแรก) · lift = ยกตัวลอย (หน่วยตัวแมว) */
  function drawShow(skin, tick, pose = null, lift = 0) {
    if (!showG) return;
    const g = showG, k = g.getTransform();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.setTransform(k);
    g.save();
    drawCatAuto(g, 190, 369 - lift * 5.4 * 0.86, 5.4, skin, tick, pose);
    g.restore();
  }
  function paintFace() {
    if (!view || !S) return;
    const id = view.avatar, cat = () => drawCatFaceAuto(sizeCv($('pfIdAvatar'), 58, 58), 29, 35, 1.5, view.skin);
    if (!id) { cat(); return; }
    // รูปโปรไฟล์จากทางเกม (avatars.js) — โหลดตอนต้องโชว์ · โหลดไม่ได้ = หน้าน้องแมว
    loadAvatar(id).then((im) => { if (view?.avatar === id) drawAvatarImg(sizeCv($('pfIdAvatar'), 58, 58), im, 0, 0, 58); })
      .catch(() => { if (view?.avatar === id) cat(); });
  }

  // ── หน้าโปรไฟล์ ──
  function renderHead(p) {
    const on = $('pfOnline');
    on.classList.toggle('off', !p.online.on && !p.online.local);
    on.classList.toggle('local', Boolean(p.online.local));
    $('pfOnlineText').textContent = p.online.text;
    $('pfCatName').textContent = p.catName;
    const st = $('pfStatusText');
    st.textContent = p.status || '- - - - - -';   // ว่าง = เส้นประ (อ่านได้ทุกภาษา)
    st.classList.toggle('empty', !p.status);
    $('pfShowName').textContent = p.name;
    setOl($('pfBigLv'), 'Lv ' + p.level);
    const stats = $('pfStats');
    stats.textContent = '';
    for (const text of [`ลงสนาม ${fmt(p.stats.runs)} ตา`, `เวลาเล่น ${timeText(p.stats.seconds)}`, `ระยะทาง ${distText(p.stats.meters)}`]) {
      const s = document.createElement('span');
      s.textContent = text;
      stats.appendChild(s);
    }
  }

  function renderWeekly(wb) {
    $('pfWbRank').textContent = wb.top ? `ท็อป ${wb.top}` : '';
    $('pfWbWeek').textContent = `สัปดาห์ที่ ${wb.week}`;
    setOl($('pfWbBoss'), wb.boss);
    $('pfWbRange').textContent = wb.range;
    // ผ่านแล้ว = สีเต็ม + ติ๊กถูก · ด่านถัดไป = แสงชมพูเรือง · ยังไปไม่ถึง = จาง
    const done = Math.max(0, Math.min(5, wb.done | 0));
    let s = done < 5 ? `<i class="glow" style="left:${RT.cx[done] * 100}%"></i>` : '';
    for (let i = 0; i < 5; i++) {
      const st = i < done ? 'ok' : i === done ? 'next' : 'lock';
      s += `<img class="seg ${st}" src="/ui/wb-route.webp" alt="" style="clip-path: inset(0 ${(1 - RT.cut[i + 1]) * 100}% 0 ${RT.cut[i] * 100}%)">`;
    }
    for (let i = 0; i < done; i++) s += CHECK(RT.cx[i] * 100);
    const route = $('pfRoute');
    route.innerHTML = s;
    route.setAttribute('aria-label', `ลำดับด่านบอส ผ่านแล้ว ${done} จาก 5 ด่าน`);
    const total = $('pfWbTotal');
    if (done >= 5) total.innerHTML = `คะแนนรวม<b>${fmt(wb.score)}</b>`;
    else total.textContent = !wb.ready ? 'โหมดบอสเปิดเร็ว ๆ นี้' : done ? `ผ่านแล้ว ${done}/5 ด่าน · ยังไม่ปราบบอส` : 'ยังไม่ได้ลุยสัปดาห์นี้';
    // บอสสัปดาห์ก่อน ๆ (ใหม่สุดซ้ายสุด · ไม่ได้ปราบ = จาง)
    const past = $('pfWbPast');
    if (!wb.past.length) {
      past.innerHTML = '<span class="none"></span>';
      past.firstChild.textContent = 'ยังไม่มีบอสสัปดาห์ก่อนหน้า';
      return;
    }
    past.innerHTML = wb.past.slice(0, 5).map((w, i) => `<div class="pw${w.cleared ? '' : ' miss'}" style="left:${35 + i * 48}px"><img src="${BOSS_IMG}" alt="">`
      + `${w.top && w.cleared ? `<span class="tp">ท็อป ${fmt(w.top)}</span>` : ''}<span class="wk">W${fmt(w.week)}</span></div>`).join('');
  }

  // ── หน้าพรติดตัว ──
  function renderBless(b) {
    const list = b.list;
    blessPage.classList.toggle('empty', !list.length);
    $('pfBEmptySub').style.display = view.mine ? '' : 'none';   // คำแนะนำวิธีได้พร = ของเราเท่านั้น
    const cnt = {};
    for (const x of list) cnt[x.rank] = (cnt[x.rank] || 0) + 1;
    const chips = $('pfBChips');
    chips.textContent = '';
    for (const r of [...RANKS].reverse()) {
      if (!cnt[r]) continue;
      const s = document.createElement('span');
      s.textContent = `${r} x${cnt[r]}`;
      chips.appendChild(s);
    }
    $('pfBSum').textContent = `รวม ${list.length} พร`;
    const m = list[b.main];
    if (m) {
      $('pfBMain').innerHTML = `<img class="ic" src="${esc(traitImg(m.name))}" alt=""><img class="pfl-rk" src="${esc(RANK_BADGE[m.rank])}" alt="${esc(m.rank)}">`;
      setOl($('pfBName'), m.name);
      $('pfBFx').textContent = m.fx;
    }
    paintBlessOf();
    $('pfBGrid').innerHTML = list.map((x, i) => `<div class="pfl-b-it${i === b.main ? ' main' : ''}" data-i="${i}"><img class="i" src="${esc(traitImg(x.name))}" alt="">`
      + `<img class="r" src="${esc(RANK_BADGE[x.rank])}" alt="${esc(x.rank)}"><span>${esc(x.name)}</span></div>`).join('');
    setPicking(false);
  }
  function paintBlessOf() {
    const m = view?.bless.list[view.bless.main];
    $('pfBOf').textContent = picking ? 'แตะพรที่อยากโชว์' : m?.of ? `พรของ${/^น้อง/.test(m.of) ? '' : 'น้อง'}${m.of}` : '';
  }
  function setPicking(on) {
    picking = Boolean(on && view?.mine && view.bless.list.length);
    $('pfBGrid').classList.toggle('picking', picking);
    const btn = $('pfBEdit');
    btn.classList.toggle('on', picking);
    $('pfBEditText').textContent = picking ? 'เสร็จแล้ว' : 'แก้ไข';
    paintBlessOf();
  }

  // ── หน้าสมุดสะสม ──
  function renderBook() {
    if (!view) return;
    const bk = view.book;
    const grid = $('pfKGrid');
    grid.className = `pfl-k-grid ${kind}`;
    const card = (on, pic, name) => `<div class="pfl-kc${on ? ' on' : ''}"><span class="pic">${pic}</span><b>${esc(name)}</b></div>`;
    let items = [];
    if (kind === 'adult') items = bk.adults.map((a) => card(a.on, '<canvas></canvas>', a.name));
    else if (kind === 'kit') items = bk.kits.map((k) => card(false, '<canvas></canvas>', k.name));
    else if (kind === 'outfit') items = bk.outfits.map((x) => card(x.on, '<img class="oc-img" alt="">', x.o.name));
    else items = bk.skills.map((x) => `<div class="pfl-sk${x.on ? ' on' : ''}"><i aria-hidden="true">${esc(x.sk.icon)}</i><div><b>${esc(x.sk.name)}</b><small>ออกฤทธิ์ ${skillSeconds(x.sk)} วิ</small></div></div>`);
    grid.innerHTML = items.length ? items.join('') : '<p class="pfl-k-empty"></p>';
    if (!items.length) grid.firstChild.textContent = BOOK_EMPTY[kind];
    $('pfKCount').textContent = `มีทั้งหมด ${items.length} ${BOOK_UNIT[kind]}`;
    const segs = [...$('pfKSeg').querySelectorAll('button')];
    segs.forEach((b) => { const on = b.dataset.k === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    $('pfKSeg').style.setProperty('--i', String(segs.findIndex((b) => b.dataset.k === kind)));
    // รูปชุด = รูปการ์ดเดียวกับคลังชุด (รูปจากหลังบ้านโหลดตอนเปิดหมวดนี้เท่านั้น)
    if (kind === 'outfit') grid.querySelectorAll('img.oc-img').forEach((im, i) => paintOutfitImg(im, view.skin, bk.outfits[i].o));
    paintBook();
  }
  function paintBook() {
    if (!view || !S) return;
    const cvs = $('pfKGrid').querySelectorAll('canvas');
    if (kind === 'adult') cvs.forEach((cv, i) => drawCatFaceAuto(sizeCv(cv, 66, 62), 33, 42, 1.65, view.book.adults[i].skin));
    if (kind === 'kit') cvs.forEach((cv, i) => drawChibi(sizeCv(cv, 88, 85), 44, 121, 0.31, { view: 'front', look: kitLookOf({ breed: view.book.kits[i].breed }), t: 0 }));
  }

  // ── แผงเลือกน้องโชว์โปรไฟล์ (น้องแมว / ชุด / ท่าทาง) ──
  // ข้อมูลจาก main.js: { cats[{id,name,skin}], outfits[{id,name,o}], poses[{id,name,icon,kind}], sel{skin,outfit,pose}, skin, follow }
  // แตะ = onShowcase({ k, id }) ให้ main.js บันทึก แล้วส่งข้อมูลใหม่กลับมาที่ renderShowcase
  const POSE_EN = { '': 'Idle', sit: 'Sit', loaf: 'Loaf', groom: 'Groom', yawn: 'Yawn', wave: 'Wave', heart: 'Send love', scratch: 'Wiggle', curl: 'Shy curl', float: 'Cool float' };
  function renderShowcase(d) {
    if (d) sc = d;
    if (!sc) return;
    const grid = $('pfScGrid');
    grid.className = `pfl-sc-grid ${scKind}`;
    const on = (k, id) => (sc.sel[k] === id ? ' on' : '');
    if (scKind === 'cat') {
      grid.innerHTML = sc.cats.map((c) => `<button type="button" class="pfl-kc${on('skin', c.id)}" data-id="${esc(c.id)}"><span class="pic"><canvas></canvas></span><b>${esc(c.name)}</b></button>`).join('');
    } else if (scKind === 'outfit') {
      grid.innerHTML = sc.outfits.map((x) => `<button type="button" class="pfl-kc${on('outfit', x.id)}" data-id="${esc(x.id)}"><span class="pic"><img class="oc-img" alt=""></span><b>${esc(x.name)}</b></button>`).join('');
      // รูปชุดใส่บนน้องตัวโชว์ตอนนี้ — รูปจากหลังบ้านโหลดตอนเปิดหมวดนี้เท่านั้น
      grid.querySelectorAll('img.oc-img').forEach((im, i) => paintOutfitImg(im, sc.skin, sc.outfits[i].o));
    } else {
      grid.innerHTML = sc.poses.map((p) => `<button type="button" class="pfl-sc-pose${p.kind === 'act' ? ' act' : ''}${on('pose', p.id)}" data-id="${esc(p.id)}"><i aria-hidden="true">${esc(p.icon)}</i><b${POSE_EN[p.id] ? ` data-en="${POSE_EN[p.id]}"` : ''}>${esc(p.name)}</b></button>`).join('');
    }
    const segs = [...$('pfScSeg').querySelectorAll('button')];
    segs.forEach((b) => { const o = b.dataset.k === scKind; b.classList.toggle('on', o); b.setAttribute('aria-pressed', String(o)); });
    $('pfScSeg').style.setProperty('--i', String(segs.findIndex((b) => b.dataset.k === scKind)));
    $('pfScReset').disabled = sc.follow;
    paintShowcase();
  }
  function paintShowcase() {
    if (!sc || !S || scKind !== 'cat' || !pop.classList.contains('sc-open')) return;
    $('pfScGrid').querySelectorAll('canvas').forEach((cv, i) => drawCatFaceAuto(sizeCv(cv, 66, 62), 33, 42, 1.65, sc.cats[i].skin));
  }
  function openShowcase(d) {
    scKind = 'cat';
    pop.classList.add('sc-open');
    $('pfScScroll').scrollTop = 0;
    renderShowcase(d);
  }
  function closeShowcase() { pop.classList.remove('sc-open'); }
  $('pfScSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.dataset.k === scKind) return;
    onTap();
    scKind = b.dataset.k;
    $('pfScScroll').scrollTop = 0;
    renderShowcase();
  });
  $('pfScGrid').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (!b || b.classList.contains('on')) return;
    onTap();
    onShowcase({ k: scKind === 'cat' ? 'skin' : scKind, id: b.dataset.id });
  });
  $('pfScReset').addEventListener('click', () => { onTap(); onShowcase({ k: 'reset' }); });
  $('pfScDone').addEventListener('click', () => { onTap(); closeShowcase(); onShowcase({ k: 'done' }); });

  // ── เปลี่ยนหน้า: จดหมายจุ่มลงซองแล้วโผล่ขึ้นมาเป็นหน้าใหม่ ──
  // แท็บที่เพิ่งเลือก: ยืดแบบวุ้น (ยาว-แบน → หด-สูง → เข้าที่ที่ยื่นออก 7) + ตัวหนังสือพองนิดหนึ่ง + วงแสง + ประกายพุ่งออกขวา
  function popTab(b) {
    // คลาสวงแสงชื่อ pfl-bump (ห้ามใช้ "pop" — ชื่อนั้นเป็นการ์ดแผงของทั้งเกม ใส่แล้วแท็บยุบเหลือเส้น)
    b.classList.remove('pfl-bump'); void b.offsetWidth; b.classList.add('pfl-bump');
    if (calm.matches) return;
    b.animate([
      { transform: 'translateX(0) scale(1, 1)', easing: 'cubic-bezier(.3,.7,.4,1)' },
      { transform: 'translateX(12px) scale(1.07, .93)', offset: .32, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'translateX(5px) scale(.97, 1.05)', offset: .58, easing: 'cubic-bezier(.4,0,.5,1)' },
      { transform: 'translateX(8px) scale(1.015, .99)', offset: .8, easing: 'ease-in-out' },
      { transform: 'translateX(7px) scale(1, 1)' },
    ], { duration: 560 });
    b.querySelector('b').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: .4 }, { transform: 'scale(1)' }], { duration: 480, delay: 60, easing: 'ease-out' });
    const y0 = tabs.offsetTop + b.offsetTop, cols = TAB_SPARK[b.dataset.p];
    for (let i = 0; i < 7; i++) {
      spark(['✦', '♥', '✧', '✦', '♡', '✧', '✦'][i], cols[i % 3], 870 + 70 + Math.random() * 40, y0 + 12 + Math.random() * 68,
        14 + Math.random() * 40, (Math.random() - .5) * 70, 7 + Math.random() * 7, Math.random() * .12, '.8s');
    }
  }
  function spark(ch, color, x, y, dx, dy, size, delay, dur) {
    const sp = document.createElement('i');
    sp.className = 'pfl-spark';
    sp.textContent = ch;
    sp.setAttribute('aria-hidden', 'true');
    sp.style.cssText = `color:${color};left:${x}px;top:${y}px;font-size:${size}px;animation-delay:${delay}s;--dx:${dx}px;--dy:${dy}px;--r:${(Math.random() - .5) * 120}deg${dur ? `;animation-duration:${dur}` : ''}`;
    stage.appendChild(sp);
    sp.addEventListener('animationend', () => sp.remove());
  }
  // แท็บเปลี่ยนทันทีที่แตะ (แม้จดหมายยังเลื่อนอยู่) — เนื้อหาจดหมายตามไปทีหลังผ่าน want
  function selectTab(p) {
    for (const b of tabs.children) {
      const on = b.dataset.p === p;
      if (on && !b.classList.contains('on')) popTab(b);
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    }
  }
  function endOpening() {
    clearTimeout(openTimer); clearTimeout(sparkTimer);
    stage.classList.remove('opening');
  }
  function goPage(p) {
    if (stage.classList.contains('opening')) endOpening();
    selectTab(p);
    if (busy) { want = p; return; }
    if (stage.dataset.page === p) return;
    if (calm.matches) { stage.dataset.page = p; return; }
    busy = true;
    // จม → เปลี่ยนหน้า → ดึงขึ้น ต่อกันด้วยจังหวะจบของอนิเมชันเอง (ผู้ใช้ 16 ธ.ค.: เคยเห็นหน้าเดิมเด้งขึ้นมาก่อนแล้วค่อยเปลี่ยน)
    // เดิมเปลี่ยนหน้าด้วย setTimeout แยกจากอนิเมชัน — เครื่องหน่วง (iPad) เฟรมแรกของอนิเมชันมาช้า ตัวจับเวลาจึงเปลี่ยนหน้าตอนกระดาษกำลังขึ้นแล้ว
    const seq = ++swapSeq, DOWN = `translateY(${Math.round(dip)}px) rotate(-.6deg)`;
    const down = paper.animate([
      { transform: 'none', easing: 'cubic-bezier(.5,0,.75,.45)' },
      { transform: DOWN },
    ], { duration: SWAP_MS * SWAP_AT, fill: 'forwards' });
    down.finished.then(() => {
      if (seq !== swapSeq) return;
      stage.dataset.page = p;
      setPicking(false);
      pocket.animate([{ transform: 'none' }, { transform: 'scale(1.015, .975)' }, { transform: 'none' }], { duration: 260, easing: 'ease-in-out' });
      const up = paper.animate([
        { transform: DOWN, easing: 'cubic-bezier(.2,.75,.35,1)' },
        { transform: 'translateY(-5px)', offset: (0.84 - SWAP_AT) / (1 - SWAP_AT), easing: 'cubic-bezier(.4,0,.4,1)' },
        { transform: 'none' },
      ], { duration: SWAP_MS * (1 - SWAP_AT) });
      down.cancel();   // ท่าขึ้นเริ่มแล้วในงานเดียวกัน — ทิ้งท่าจมที่ค้างไว้ได้โดยไม่กระพริบ
      return up.finished;
    }).catch(() => {}).then(() => {
      if (seq !== swapSeq) return;
      busy = false;
      const w = want; want = null;
      if (w && w !== stage.dataset.page) goPage(w);
    });
  }
  let swapSeq = 0;
  /** หยุดการสลับหน้าที่ค้างอยู่ (เปิดหน้าโปรไฟล์ใหม่) */
  function stopSwap() { swapSeq++; paper.getAnimations().forEach((a) => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); }); }

  // ── อนิเมชันเปิดหน้า: กระดาษเด้งขึ้นจากซอง (+ประกาย) → แท็บโผล่ (ไม่มีท่าเปิดฝาซองแล้ว — ผู้ใช้ 12 ธ.ค.) · แตะระหว่างเปิด = ข้าม ──
  function sparkle() {
    for (let i = 0; i < 14; i++) {
      spark(['✦', '♥', '✧', '♡'][i % 4], ['#FFE27A', '#FF8FC4', '#fff', '#FFB3DA'][i % 4], 466 + 210 + (Math.random() - .5) * 140, 335 + Math.random() * 20,
        (Math.random() - .5) * 260, -60 - Math.random() * 180, 10 + Math.random() * 10, Math.random() * .25);
    }
  }
  let openSeq = 0;
  function open() {
    endOpening();
    closeShowcase();
    stopSwap();
    busy = false; want = null;
    stage.dataset.page = 'profile';
    for (const b of tabs.children) { const on = b.dataset.p === 'profile'; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
    if (kind !== 'adult') { kind = 'adult'; renderBook(); }
    setPicking(false);
    stage.querySelectorAll('.pfl-scroll').forEach((el) => { el.scrollTop = 0; });
    // ภาพของทุกหน้าถอดรหัสไว้ก่อน — เปลี่ยนแท็บแล้วไม่สะดุดตอนภาพโผล่ครั้งแรก
    loadImgs();
    for (const im of stage.querySelectorAll('.pfl-page img, .pfl-pocket')) im.decode?.().catch(() => {});
    fit();
    void stage.offsetWidth;
    stage.classList.add('opening');
    // นับเวลาจากเฟรมแรกที่ขึ้นจอจริง (เครื่องช้า/เพิ่งวาดหน้าเยอะ เฟรมแรกมาช้า — นับก่อนจะตัดอนิเมชันกลางคัน)
    const t = ++openSeq;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (t !== openSeq || !stage.classList.contains('opening')) return;
      if (!calm.matches) sparkTimer = setTimeout(sparkle, 250);
      openTimer = setTimeout(endOpening, calm.matches ? 400 : 1400);
    }));
  }
  // ภาพซอง/บอสเป็นไฟล์ในเว็บเรา (ไม่ใช่คลาวด์) — โหลดไว้ตอนเกมว่างหลังเปิด เปิดโปรไฟล์ครั้งแรกจะได้ไม่กระพริบ
  function loadImgs() {
    for (const im of stage.querySelectorAll('img[data-src]')) { im.src = im.dataset.src; im.removeAttribute('data-src'); }
  }
  setTimeout(loadImgs, 8000);
  stage.addEventListener('pointerdown', () => { if (stage.classList.contains('opening')) endOpening(); }, true);

  // ── แตะในหน้า ──
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('.pfl-tab');
    if (!b) return;
    onTap();
    goPage(b.dataset.p);
  });
  $('pfKSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.dataset.k === kind) return;
    onTap();
    kind = b.dataset.k;
    $('pfKScroll').scrollTop = 0;
    renderBook();
  });
  $('pfBEdit').addEventListener('click', () => { onTap(); setPicking(!picking); });
  $('pfBGrid').addEventListener('click', (e) => {
    if (!picking) return;
    const it = e.target.closest('.pfl-b-it');
    const x = it && view.bless.list[Number(it.dataset.i)];
    if (!x) return;
    onTap();
    setPicking(false);
    onPickMain(x.id);
  });

  return {
    open, fit, drawShow, openShowcase, renderShowcase, closeShowcase,
    showcaseOpen: () => pop.classList.contains('sc-open'),
    /** วาดข้อมูลทั้งหน้าใหม่ (ไม่เล่นอนิเมชันเปิดซอง) */
    render(p) {
      view = p;
      fit();
      renderHead(p);
      paintFace();
      renderWeekly(p.wb);
      renderBless(p.bless);
      renderBook();
    },
    page: () => stage.dataset.page,
  };
}
