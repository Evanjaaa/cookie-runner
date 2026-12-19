// src/level-road/road.js
// ══ หน้ารางวัลเลเวลแบบใหม่ (ผู้ใช้ 16 ธ.ค. 2026 · แบบ "หน้าเลเวลใหม่") ══
// เส้นทางที่นอนแมวไต่ขึ้นเฉียงขวาเรื่อย ๆ จนสุดเลเวลตัน — น้องยืนบนแท่นของเลเวลตัวเอง
//   เลเวลขึ้นตั้งแต่ครั้งก่อนที่เปิดหน้านี้ = น้องกระโดดขึ้นให้ดู กล้องตาม (ต่างกันไม่เกิน HOP_MAX = ทีละแท่น · ไกลกว่านั้น = พุ่งรวดเดียวถึงแท่นล่าสุด)
//   ลาก / ล้อเมาส์ / ปุ่มลูกศร = เลื่อนดูรางวัลข้างหน้า · พื้นหลังเปลี่ยนธีมทุก 10 เลเวล ค่อย ๆ กลืนเข้าหากัน
//
// ไฟล์นี้วาดหน้าจออย่างเดียว ไม่รู้จักกระเป๋าเงิน/ตารางรางวัล — ผู้เรียก (main.js · level-lab.html) ส่งมาทาง opts
//   ฉาก แท่น กล่อง ตัวหนังสือ = DOM (การ์ดจอเลื่อนให้ คมทุกจอ) · ตัวน้อง = ผ้าใบเล็กลอยตามตัว
//   หน่วยในไฟล์ = พิกเซลของไฟล์แบบ (จอสูง 1057) · --u = พิกเซลจอต่อหน่วย

import './road.css';
import { drawCat2, primeMojiOutfit, preloadMojiOutfit, mojiSkin, MOJI_STYLE } from '../render/cat2.js';
import { createRunAnim, stepRunAnim, drawCat2Run, RUN_TURN, MOJI_RUN_SIZE } from '../render/cat2-run.js';
import { framePacer } from '../graphics.js';
import { skillById } from '../skills.js';
import { bubbleSvg, svgUrl, STAR_DY, BED_N, BED_BOX, GIFT_BOX, STAR_BOX, BUB_BOX } from './art.js';
import { TUBE_DEFS, tubeSvg, fillTube, setPill, pathAt, PATH_BOX } from './tube.js';

// ── ธีมพื้นหลัง ── ภาพอยู่ใน public/level/<id>-<ชั้น>.webp (อบจาก tools/bake-level-bg.mjs · ผู้ใช้วางภาพตัวเองทับได้)
// เพิ่มธีม = เพิ่มแถว + ไฟล์ภาพ + ที่นอน/กรอบคำพูดใน art.js (เพดานเลเวลอยู่ที่ LEVEL_CAP ใน progress.js)
export const ZONE = 10;   // ธีมละกี่เลเวล
export const ZONES = [
  { id: 'room', name: 'ห้องแมวเหมียว', base: '#C9A6E6', lay: { far: 1180, mid: 620, near: 420 } },
  { id: 'flower', name: 'ทุ่งดอกไม้', base: '#BFE0FF', lay: { far: 560, mid: 470, near: 300 } },
  { id: 'cloud', name: 'ทะเลเมฆ', base: '#A9CFFF', lay: { far: 760, mid: 480, near: 330 } },
  { id: 'rainbow', name: 'อาณาจักรสายรุ้ง', base: '#E3C3F3', lay: { far: 800, mid: 460, near: 320 } },
  { id: 'sunset', name: 'ท้องฟ้ายามพระอาทิตย์ตก', base: '#E58CA0', lay: { far: 620, mid: 460, near: 320 } },
  { id: 'night', name: 'ท้องฟ้ายามค่ำคืน', base: '#3C3487', lay: { far: 620, mid: 470, near: 320 } },
];
const TILE = 2400;                                   // กว้างของชั้นที่ต่อซ้ำ
const PAR = { far: 0.1, mid: 0.22, near: 0.4 };      // ความเร็วเลื่อนแต่ละชั้นเทียบแท่น
const SINK = { far: 50, mid: 95, near: 140 };        // ยิ่งไต่สูงในธีม ชั้นหน้ายิ่งจมลง
// รอยต่อธีม: ผูกกับตำแหน่งบนเส้นทาง (ระหว่างแท่น 10 กับ 11) ไม่ได้จางทั้งจอ — ฉากใหม่ค่อย ๆ กลืนเข้ามาจากทางขวาตามทางที่น้องไต่ แท่นไหนก็ยืนอยู่ในฉากของตัวเอง
const EDGE = 0.42, SOFT = 0.62, TILT = 74;           // กลางรอยต่อ (เลเวลหลังแท่นสุดท้าย) · ครึ่งความกว้างช่วงกลืน (เลเวล) · มุมเอียง (องศา CSS)
const EASE = [0, 0.04, 0.16, 0.34, 0.5, 0.66, 0.84, 0.96, 1];   // ความทึบไล่นุ่มหัวท้าย (ไม่เห็นเป็นเส้น)

// ── ผังตามแบบ ──
const VH = 1057, VW = 1900;                          // ความสูงแบบ / กว้างน้อยสุดที่ต้องเห็น
const STEP_X = 586, STEP_Y = 202, SEAT_X = 283, SEAT_B = 187;   // ระยะต่อเลเวล · แท่นแรกห่างขอบซ้าย/ขอบล่าง
const GIFT_ORDER = ['pink', 'mint', 'peach', 'sky', 'lilac'];
const BIG = 1.32;                                    // กล่องรางวัลใหญ่ใหญ่กว่ากล่องปกติ
const BIG_KINDS = ['pink', 'sky', 'violet', 'peach', 'mint', 'gold'];   // สีกล่องรางวัลใหญ่ เลเวล 10 20 … 60 (ตัดกับฉากธีมนั้น)
// ── ตัวน้อง ──
const CAT = 4;                                    // สเกลตัวน้อง (หน่วยแบบ)
const RUN_SIZE_K = 0.93;                             // ภาพกระโดดให้ตัวเท่าท่ายืน (ค่าเดียวกับแมพเดินเล่น)
const CW = 1040, CH = 1040, CX = 520, CY = 740;        // ผ้าใบตัวน้อง + จุดเท้าในผ้าใบ
const HOP_MAX = 3;                                   // ห่างไม่เกินนี้ = กระโดดทีละแท่น

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const fmt = (n) => Number(n).toLocaleString('en-US');
const box = ([x, y, w, h]) => `left:calc(var(--u)*${x});top:calc(var(--u)*${y});width:calc(var(--u)*${w});height:calc(var(--u)*${h})`;
/** ประกายบนหลอดของแท่นที่น้องยืน (ขยับแค่ความทึบ/ขนาด ไม่วาดหลอดใหม่) */
const TWINKLE = [[0.16, 15, 0, 1], [0.47, -13, 1.5, 0.8], [0.8, 16, 2.9, 1.1]].map(([k, off, d, s]) => { const [x, y] = pathAt(k, off); return `<i class="lvr-tk" style="left:calc(var(--u)*${x.toFixed(0)});top:calc(var(--u)*${y.toFixed(0)});--d:${d}s;--s:${s}"></i>`; }).join('');
const zoneOf = (lv) => clamp(Math.floor((lv - 1) / ZONE), 0, ZONES.length - 1);

/**
 * host = กล่องเต็มหน้า (position: absolute · ขนาดจริง) · opts:
 *   cap                เลเวลตัน
 *   state()            → { level, into, need, ratio, maxed }
 *   reward(lv)         → { gold, gems, ticket } หรือ null
 *   claimed(lv) / canClaim(lv)
 *   claim(lv)          จ่ายของจริง (เรียกหลังกล่องเปิด)
 *   say(text)          ข้อความใต้จอ
 *   skin()             สกินน้องตอนนี้
 *   seen() / setSeen(lv)   แท่นล่าสุดที่น้องเคยขึ้นไปยืน (เลเวลที่เล่นอนิเมชั่นแล้ว)
 *   ticketArt()        → Promise<svg ตั๋ว>
 *   sfx                { tap, jump, double, land, star, open }
 *   fps() / res()      เฟรมเรท · ความกว้างภาพเป้าหมาย (px) ตามค่าที่ผู้เล่นตั้ง
 *   base               ที่อยู่ไฟล์ public
 */
export function createLevelRoad(host, opts) {
  host.classList.add('lvr');
  host.innerHTML = TUBE_DEFS + '<div class="lvr-bg" aria-hidden="true"></div><div class="lvr-veil" aria-hidden="true"></div>'
    + '<div class="lvr-tws" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 37 + 9) % 97}%;top:${(i * 23 + 7) % 62}%;--d:${(i * 0.83) % 4.4}s;--s:${0.6 + (i * 7 % 5) * 0.14}"></i>`).join('') + '</div>'
    + '<div class="lvr-nodes"></div><canvas class="lvr-cat" aria-hidden="true"></canvas>'
    + '<button type="button" class="btn ghost lvr-back hidden">กลับไปหาน้อง</button>';
  const bgEl = host.querySelector('.lvr-bg'), veil = host.querySelector('.lvr-veil'), nodesEl = host.querySelector('.lvr-nodes');
  const cvs = host.querySelector('.lvr-cat'), g = cvs.getContext('2d'), backBtn = host.querySelector('.lvr-back');
  const CAP = opts.cap, sfx = opts.sfx || {}, play = (k) => sfx[k]?.();

  let W = 0, H = 0, u = 1, vw = VW, vh = VH, seatX = SEAT_X, seatY = VH - SEAT_B, dpr = 1;
  let active = false, raf = 0, last = 0, tick = 0, pace = framePacer();
  let cam = 1, camTo = null, vel = 0, follow = true, camK = 7, placed = NaN;
  let lv = 1, ratio = 0;            // เลเวล/หลอดที่กำลังโชว์ (ระหว่างอนิเมชั่น = ยังไม่ใช่ของจริง)
  let hereLv = 1;                   // แท่นที่กล่องต้องหลบให้น้องยืน
  let busy = false, fast = false, skip = false, run = 0, tw = null;
  const nodes = new Map();
  const cat = { at: 1, lift: 0, dx: 0, run: false, A: createRunAnim(), P: { onGround: true, jumps: 0, vy: 0, y: 0, runPhase: 0, squash: 0, sliding: false, fainting: false }, acc: 0, r: null, streak: 0 };

  // กล้องหยุดก่อนถึงแท่นสุดท้าย (ไม่ให้ฝั่งขวาโล่ง) แต่ต้องไม่สูงจนกรอบรางวัลของแท่นนั้นหลุดขอบบน
  const camMax = () => Math.max(1, CAP - Math.max(0.4, Math.min((vw - 560 - seatX) / STEP_X, (seatY - 470) / STEP_Y)));
  const home = () => clamp(cat.at, 1, camMax());

  // ══ ขนาดจอ ══
  function layout() {
    W = host.clientWidth; H = host.clientHeight; if (!W || !H) return false;
    u = Math.min(H / VH, W / VW); vw = W / u; vh = H / u;
    seatY = vh - SEAT_B - Math.max(0, vh - VH) * 0.3;
    seatX = SEAT_X + Math.max(0, (parseFloat(getComputedStyle(host).paddingLeft) || 0) / u - 70);   // รอยบากจอซ้าย
    host.style.setProperty('--u', u + 'px');
    const res = opts.res ? opts.res() : 1600;
    dpr = Math.min(window.devicePixelRatio || 1, Math.max(1, res / W));
    cvs.width = Math.round(CW * u * dpr); cvs.height = Math.round(CH * u * dpr);
    cvs.style.width = CW * u + 'px'; cvs.style.height = CH * u + 'px';
    placed = NaN;
    return true;
  }

  // ══ พื้นหลัง ══
  const themes = new Map();   // ลำดับธีม → { el, lay, vis, ready }
  const file = (name) => `${opts.base || '/'}level/${name}.webp`, url = (id, l) => file(`${id}-${l}`);
  const ready = (src) => { const im = new Image(); im.src = src; return im.decode().catch(() => {}); };
  function theme(i) {
    let t = themes.get(i);
    if (t) return t;
    const z = ZONES[i], el = document.createElement('div'); el.className = 'lvr-th'; el.style.background = z.base;
    t = { i, z, el, lay: {}, vis: 0, ready: false, off: 0, sky: document.createElement('div') };
    const names = ['sky', ...Object.keys(z.lay)];
    t.sky.className = 'lvr-sky'; t.sky.style.backgroundImage = `url("${url(z.id, 'sky')}")`; el.append(t.sky);
    for (const l of names.slice(1)) {
      const d = document.createElement('div'); d.className = 'lvr-lay'; d.style.height = `calc(var(--u)*${z.lay[l]})`; d.style.backgroundImage = `url("${url(z.id, l)}")`;
      el.append(d); t.lay[l] = d;
    }
    // ฉาก + ที่นอนทั้งสี่แบบของธีมนี้ (โหลดไว้ก่อน — ตอนน้องพุ่งข้ามหลายเลเวล climb() รอชุดนี้ แท่นจะได้ไม่โผล่ช้า)
    t.load = Promise.all([...names.map((l) => url(z.id, l)), ...Array.from({ length: BED_N }, (_, k) => url('bed-' + z.id, k))].map(ready)).then(() => { t.ready = true; placed = NaN; });
    el.style.opacity = '0'; bgEl.append(el); themes.set(i, t);
    return t;
  }
  let baseI = -1, underI = -1;
  function drawBg(dt) {
    // ธีมฐาน + ธีมถัดไปที่กำลังกลืนเข้ามา
    const th = TILT * Math.PI / 180, si = Math.sin(th), co = Math.cos(th), len = W * si + H * co, hw = SOFT * STEP_X * u;
    let b = 0, a = 0, mid = 0;
    for (let i = 1; i < ZONES.length; i++) {
      const s = i * ZONE + EDGE - cam, m = ((seatX + s * STEP_X) * u - W / 2) * si - ((seatY - s * STEP_Y) * u - H / 2) * co + len / 2;   // ตำแหน่งรอยต่อบนเส้นไล่สี
      if (m + hw <= 0) b = i; else if (m - hw < len) { a = 1; mid = m; break; } else break;
    }
    if (b !== baseI) { if (baseI >= 0) { if (themes.get(b)?.vis !== 1) underI = baseI; } else bgEl.style.background = ZONES[b].base; baseI = b; }   // เปิดหน้าครั้งแรก: สีรองเป็นสีฟ้าของธีมนั้นเลย ไม่ใช่ม่วงห้องน้อง
    const want = new Map([[b, 1]]); if (a > 0) want.set(b + 1, a);
    for (const i of want.keys()) theme(i);
    if (underI >= 0 && (theme(b).vis >= 1 || underI === b)) underI = -1;
    if (underI >= 0 && !want.has(underI)) want.set(underI, 1);
    // โหลดธีมข้าง ๆ ไว้ก่อนถึง
    const near = Math.round(cam / ZONE); if (near > 0 && near < ZONES.length && Math.abs(cam - near * ZONE) < 2.6) { theme(near); theme(near - 1); }
    let live = false;
    for (const t of themes.values()) {
      const on = want.has(t.i), k = on ? want.get(t.i) : 0;
      if (t.ready && t.vis < 1) { t.vis = Math.min(1, t.vis + dt / 0.35); live = true; }
      const al = k * t.vis;
      if (!on) { if (!t.off) { t.off = performance.now(); t.el.style.display = 'none'; } else if (performance.now() - t.off > 12000 && Math.abs(t.i - b) > 1) { t.el.remove(); themes.delete(t.i); } continue; }
      if (t.off) { t.off = 0; t.el.style.display = ''; }
      t.el.style.opacity = al.toFixed(3); t.el.style.zIndex = t.i === underI ? 0 : t.i === b ? 1 : 2;
      const start = t.i * ZONE + 1, p = clamp((cam - start) / ZONE, 0, 1);
      const mask = t.i > b && a ? `linear-gradient(${TILT}deg,${EASE.map((v, j) => `rgba(0,0,0,${v}) ${(mid - hw + 2 * hw * j / (EASE.length - 1)).toFixed(1)}px`).join(',')})` : 'none';
      if (mask !== t.mask) { t.mask = mask; t.el.style.webkitMaskImage = mask; t.el.style.maskImage = mask; }
      t.sky.style.transform = `translate3d(${(-p * 60 * u).toFixed(2)}px,${((p - 1) * 60 * u).toFixed(2)}px,0)`;
      for (const l of Object.keys(t.lay)) t.lay[l].style.transform = `translate3d(${(-mod(cam * STEP_X * PAR[l], TILE) * u).toFixed(2)}px,${(p * SINK[l] * u).toFixed(2)}px,0)`;
    }
    // แถบแสงนวลพาดตามรอยต่อ
    const on = a > 0 && mid > -hw && mid < len + hw; if (on !== veil.on) { veil.on = on; veil.style.display = on ? '' : 'none'; }
    if (on) veil.style.transform = `translate3d(${(W / 2 + (mid - len / 2) * si).toFixed(1)}px,${(H / 2 - (mid - len / 2) * co).toFixed(1)}px,0) rotate(${TILT - 90}deg)`;
    return live;
  }

  // ══ แท่นของแต่ละเลเวล ══
  const stateOf = (n) => { const r = opts.reward(n); return !r ? 'none' : opts.claimed(n) ? 'done' : opts.canClaim(n) && n <= lv ? 'ready' : 'locked'; };
  let ticketSrc = '';
  function ticketRow(r) {
    if (!ticketSrc && opts.ticketArt) opts.ticketArt().then((s) => { ticketSrc = svgUrl(s); host.querySelectorAll('.lvr-tic').forEach((im) => { im.src = ticketSrc; }); }).catch(() => {});
    return `<span class="lvr-pz tic"><img class="lvr-tic" alt="" ${ticketSrc ? `src="${ticketSrc}"` : ''}><b>×${r.ticket}</b></span>`;
  }
  function prizeRows(r) {
    const rows = [], sk = r.skill && skillById(r.skill);
    if (sk) {   // รางวัลใหญ่: สกิลบรรทัดแรก · ทองกับเพชรคู่กันบรรทัดเดียว · ตั๋วบรรทัดล่าง
      const pair = [r.gold && `<span class="lvr-pz gold"><i class="coin"></i><b>${fmt(r.gold)}</b></span>`, r.gems && `<span class="lvr-pz gems"><i class="gem"></i><b>${fmt(r.gems)}</b></span>`].filter(Boolean).join('');
      return `<span class="lvr-pzs big"><span class="lvr-pz sk"><i>${sk.icon}</i><b>${sk.name}</b></span><span class="lvr-pzr">${pair}</span>${r.ticket ? ticketRow(r) : ''}</span>`;
    }
    if (r.gold) rows.push(`<span class="lvr-pz gold"><i class="coin"></i><b>${fmt(r.gold)}</b></span>`);
    if (r.gems) rows.push(`<span class="lvr-pz gems"><i class="gem"></i><b>${fmt(r.gems)}</b></span>`);
    if (r.ticket) rows.push(ticketRow(r));
    return `<span class="lvr-pzs n${rows.length}">${rows.join('')}</span>`;
  }
  function build(n) {
    const z = ZONES[zoneOf(n)].id, i = (n - 1) % ZONE, st = stateOf(n), r = opts.reward(n), el = document.createElement('div');
    el.className = `lvr-node ${st}${n === hereLv ? ' here' : ''}`; el.dataset.lv = n; el.style.zIndex = CAP - n + 1;   // แท่นล่างอยู่หน้า: เลข XP/เส้นทางไม่โดนที่นอนแท่นถัดไปบัง
    const big = !!r?.skill, kind = big ? 'big-' + BIG_KINDS[Math.min(BIG_KINDS.length, Math.max(1, Math.round(n / ZONE))) - 1] : GIFT_ORDER[(n - 2 + GIFT_ORDER.length) % GIFT_ORDER.length];   // รางวัลใหญ่ (มีสกิล) = กล่องมงกุฎ ขยาย ×1.32
    el.innerHTML = (n < CAP ? tubeSvg(box(PATH_BOX), file) + TWINKLE : '')
      + `<img class="lvr-bed" style="${box(BED_BOX)}" src="${url(`bed-${z}`, i % BED_N)}" alt="" draggable="false">`
      + `<button type="button" class="lvr-hit" aria-label="เลเวล ${n}">`
      + (r ? `<span class="lvr-gift${big ? ' big' : ''}" style="${box(big ? GIFT_BOX.map((v, i) => v * BIG + (i === 1 ? 4 : 0)) : [GIFT_BOX[0], GIFT_BOX[1] + 4, GIFT_BOX[2], GIFT_BOX[3]])}">${big ? '<i class="lvr-rays" aria-hidden="true"></i>' : ''}<img src="${file(`gift-${kind}`)}" alt="" draggable="false"></span>` : '')
      + `<span class="lvr-star" style="${box([STAR_BOX[0] + 8, STAR_BOX[1] + STAR_DY, STAR_BOX[2], STAR_BOX[3]])}"><img src="${file('star')}" alt="" draggable="false"><svg viewBox="-52 -52 104 100" aria-hidden="true"><text x="-1" y="${n > 9 ? 17 : 20}" font-size="${n > 9 ? 47 : 58}">${n}</text></svg><i class="lvr-ok" aria-hidden="true"></i></span>`
      + (r ? `<span class="lvr-bub${big ? ' big' : ''}" style="${box([BUB_BOX[0] + 162, BUB_BOX[1] - 297, BUB_BOX[2], BUB_BOX[3]])}"><img src="${svgUrl(bubbleSvg(z, n - 2, big ? '#FFE18A' : 0))}" alt="" draggable="false">${prizeRows(r)}<em class="lvr-get">รับ!</em></span>` : '')
      + '</button>';
    const N = { n, el, st, op: -1, liq: el.querySelector('.liq'), bead: el.querySelector('.bead'), into: el.querySelector('.into'), need: el.querySelector('.need') };
    setPath(N);
    nodesEl.append(el); nodes.set(n, N);
    return N;
  }
  function setPath(N) {
    if (!N?.liq) return;
    const k = N.n < lv ? 1 : N.n === lv ? clamp(ratio, 0, 1) : 0, here = N.n === lv;
    fillTube(N.liq, k);
    N.bead.style.display = here && !fast ? '' : 'none'; N.into.style.display = N.need.style.display = here && !busy ? '' : 'none';
    if (!here) return;
    const [x, y] = pathAt(k); N.bead.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    if (busy) return;
    const s = opts.state(), [ex, ey] = pathAt(1);
    setPill(N.into, fmt(s.into), clamp(x + 46, 300, 660), y + 60); setPill(N.need, fmt(s.need), ex + 66, ey - 22);
  }
  function place() {
    const lo = Math.max(1, Math.ceil(cam - (seatX + 700) / STEP_X)), hi = Math.min(CAP, Math.floor(cam + (vw + 240 - seatX) / STEP_X));
    for (const [n, N] of nodes) if (n < lo || n > hi) { N.el.remove(); nodes.delete(n); }
    for (let n = lo; n <= hi; n++) {
      const N = nodes.get(n) || build(n), s = n - cam;
      N.el.style.transform = `translate3d(${((seatX + s * STEP_X) * u).toFixed(2)}px,${((seatY - s * STEP_Y) * u).toFixed(2)}px,0)`;
      // ไกลออกไปทางขวา = จางลง (แบบ: แท่นที่สี่จางครึ่งหนึ่ง ไม่มีกรอบคำพูด) · แท่นที่ถึงแล้วไม่จาง (ปลายทางเลเวลตัน น้องยืนอยู่ทางขวาของจอ)
      const op = n <= lv || s <= 2.1 ? 1 : s >= 2.95 ? 0.48 : 1 - (s - 2.1) / 0.85 * 0.52, q = Math.round(op * 50) / 50;
      if (q !== N.op) { N.op = q; N.el.style.opacity = q; }
      const far = s > 2.4 && n > lv; if (far !== N.far) { N.far = far; N.el.classList.toggle('far', far); }
    }
  }
  const setHere = (n) => { if (n === hereLv) return; hereLv = n; for (const N of nodes.values()) N.el.classList.toggle('here', N.n === n); };
  const restate = () => { for (const N of nodes.values()) N.el.remove(); nodes.clear(); placed = NaN; };

  /** ประกายดาว/หัวใจกระจายจากจุดหนึ่งของแท่น (ตอนลงแท่น / เปิดกล่อง) */
  function burst(N, x, y, n, R) {
    if (!N) return;
    const f = document.createElement('span'); f.className = 'lvr-burst'; f.style.cssText = `left:calc(var(--u)*${x});top:calc(var(--u)*${y})`;
    const cols = ['#FFE27A', '#FF9CC8', '#FFFFFF', '#BFE9FF', '#D9C2FF'];
    f.innerHTML = Array.from({ length: n }, (_, i) => { const a = -Math.PI * (0.06 + 0.88 * (i + Math.random() * 0.6) / n), r = R * (0.6 + Math.random() * 0.5); return `<i style="--x:calc(var(--u)*${(Math.cos(a) * r).toFixed(0)});--y:calc(var(--u)*${(Math.sin(a) * r).toFixed(0)});--z:${(0.6 + Math.random() * 0.8).toFixed(2)};--c:${cols[i % 5]};--w:${(Math.random() * 0.1).toFixed(2)}s"></i>`; }).join('');
    N.el.append(f); setTimeout(() => f.remove(), 1100);
  }

  // ══ ตัวน้อง ══
  const skinNow = () => { const s = opts.skin(); return MOJI_STYLE.ui ? mojiSkin(s) : s; };
  function drawCat(dt) {
    const sx = (seatX + (cat.at - cam) * STEP_X + cat.dx) * u, gy = (seatY - (cat.at - cam) * STEP_Y) * u, sy = gy - cat.lift * u;
    const off = sx < -CX * u || sx > W + CX * u || sy < -60 || sy > H + CH * u;
    if (off !== cat.off) { cat.off = off; cvs.style.display = off ? 'none' : ''; }
    if (off) return;
    cvs.style.transform = `translate3d(${(sx - CX * u).toFixed(2)}px,${(sy - CY * u).toFixed(2)}px,0)`;
    const skin = skinNow(), P = cat.P, k = u * dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); g.setTransform(k, 0, 0, k, 0, 0); g.lineJoin = 'round';
    // เงาใต้ตัวบนเบาะ
    if (cat.lift < 240 && !fast) { const q = 1 - cat.lift / 240, on = 1 - clamp(Math.abs(cat.at - Math.round(cat.at)) * STEP_X / 150, 0, 1); g.globalAlpha = 0.2 * q * on; g.fillStyle = '#6A3C5E'; g.beginPath(); g.ellipse(CX + 4, CY + cat.lift + 1, 74 * (0.5 + q * 0.5), 12 * (0.5 + q * 0.5), 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
    if (cat.streak > 0.02) streaks();
    const size = MOJI_RUN_SIZE.k; MOJI_RUN_SIZE.k = RUN_SIZE_K;
    try {
      primeMojiOutfit(skin, g, CAT * RUN_SIZE_K);
      cat.acc += dt * 60; const steps = Math.floor(cat.acc); cat.acc -= steps; tick += dt * 60;
      if (!P.onGround || P.squash > 0.05) {
        if (steps > 0 || !cat.r) cat.r = stepRunAnim(cat.A, P, { catId: skin.id, outfit: skin.outfit?.id, speed: 0, scale: CAT, stand: true, dt: Math.max(1, steps) });
        drawCat2Run(g, CX, CY, CAT, skin, tick, { ...cat.r, parts: null, ribbon: null });
      } else {
        if (cat.r) { cat.r = null; cat.A = createRunAnim(); }
        drawCat2(g, CX, CY, CAT, skin, tick, { k: 1, shape: { turn: RUN_TURN * 0.6, noHang: 1, armFar: 1, side: 1 } });   // side = ยืนนิ่งหันข้างจากไฟล์มุมเฉียง V.3 แบบในเมือง (น้องส้มโมจิไม่ใส่ชุด)
      }
    } finally { MOJI_RUN_SIZE.k = size; }
  }
  /** เส้นความเร็ว + ละอองดาวตามหลังตอนพุ่งไกล */
  function streaks() {
    const a = Math.atan2(-STEP_Y, STEP_X);
    g.save(); g.translate(CX, CY - 130); g.rotate(a); g.lineCap = 'round'; g.globalAlpha = cat.streak;
    for (let i = 0; i < 9; i++) {
      const y = -118 + i * 29, L = 150 + 150 * Math.abs(Math.sin(i * 2.4 + tick * 0.35)), x = -46 - 30 * Math.abs(Math.sin(i * 1.7 + tick * 0.2)), gr = g.createLinearGradient(x - L, 0, x, 0), c = ['255,255,255', '255,226,150', '255,190,224'][i % 3];
      gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},.85)`); g.strokeStyle = gr; g.lineWidth = 3 + (i % 3) * 2.2; g.beginPath(); g.moveTo(x - L, y); g.lineTo(x, y); g.stroke();
      const px = -60 - mod(tick * 11 + i * 61, 330), r = 5 + (i % 3) * 3; g.fillStyle = `rgba(${c},${(1 + px / 400).toFixed(2)})`; g.beginPath(); for (let j = 0; j < 8; j++) { const q = j % 2 ? r * 0.36 : r, t = j * Math.PI / 4; g.lineTo(px + Math.cos(t) * q, y + 12 + Math.sin(t) * q); } g.fill();
    }
    g.restore();
  }

  // ══ อนิเมชั่นเลเวลขึ้น ══
  const tween = (sec, fn) => new Promise((ok) => { if (skip) { fn(1); ok(); return; } tw = { t: 0, sec, fn, ok }; });
  const bump = (n, big) => { const N = nodes.get(n); if (!N) return; N.el.classList.remove('bump'); void N.el.offsetWidth; N.el.classList.add('bump'); burst(N, 0, -20, big ? 18 : 10, big ? 250 : 170); };
  async function land(n, big) {
    cat.at = n; cat.lift = 0; cat.streak = 0; cat.P.onGround = true; cat.P.jumps = 0; cat.P.vy = 0; cat.P.squash = 1;
    lv = n; hereLv = n; ratio = 0; fast = false; host.classList.remove('fast'); restate(); cam = follow ? cam : home(); place(); bump(n, big);
    play('land'); play('star');
    await tween(0.3, (q) => { cat.P.squash = 1 - q; });
  }
  let aim = 1;   // แท่นปลายทางของอนิเมชั่นที่กำลังเล่น
  async function climb(from, to) {
    const id = ++run; busy = true; aim = to; skip = false; follow = true; camTo = null; vel = 0; backBtn.classList.add('hidden');
    lv = hereLv = from; cat.at = from; ratio = 0.3; cam = home(); restate(); place();
    // ธีมที่จะผ่าน: รอภาพสั้น ๆ ไม่ให้พื้นหลังโล่งกลางทาง
    const zs = []; for (let z = zoneOf(from); z <= zoneOf(to); z++) zs.push(theme(z).load);
    await Promise.race([Promise.all(zs), new Promise((r) => setTimeout(r, 1800))]);
    if (id !== run) return;
    await tween(0.45, () => {}); if (id !== run) return;
    const P = cat.P, fill = (n, r0, sec) => tween(sec, (q) => { ratio = lerp(r0, 1, smooth(q)); setPath(nodes.get(n)); });
    if (to - from <= HOP_MAX) {
      for (let n = from; n < to; n++) {
        await fill(n, n === from ? 0.3 : 0, n === from ? 0.6 : 0.34); if (id !== run) return;
        camK = 7; P.onGround = false; P.jumps = 1; P.vy = -13.9; play('jump');
        await tween(0.66, (q) => { cat.at = n + smooth(q) * 0.35 + q * 0.65; cat.lift = 4 * 185 * q * (1 - q); P.vy = 13.9 * (2 * q - 1); if (q > 0.4) setHere(n + 1); }); if (id !== run) return;
        await land(n + 1, n + 1 === to); if (id !== run) return;
      }
    } else {
      // ไกลหลายเลเวล: ออกตัวจากแท่นเดิม พุ่งเฉียงขึ้นรวดเดียว (ม้วนตัวเป็นระยะ) แล้วลงแท่นล่าสุดเลย
      await fill(from, 0.3, 0.5); if (id !== run) return;
      const gap = to - from, T = Math.min(4, 1.35 + gap * 0.085); let flips = 0;
      camK = 15; fast = true; host.classList.add('fast'); hereLv = to; restate(); P.onGround = false; P.jumps = 1; P.vy = -13.9; play('jump');
      await tween(T, (q) => {
        const e = 0.5 - 0.5 * Math.cos(Math.PI * q), t = q * T;
        cat.at = from + gap * e; cat.lift = 250 * Math.pow(Math.sin(Math.PI * q), 0.7); cat.streak = smooth(Math.min(q, 1 - q) * 6);
        P.vy = q < 0.2 ? -13.9 + 40 * q : q < 0.84 ? -6 : lerp(-6, 13.9, (q - 0.84) / 0.16);
        if (t > 0.2 + flips * 0.95 && q < 0.72) { flips++; P.jumps = 1; cat.A.prevJumps = 1; P.jumps = 2; play('double'); }   // ม้วนตัวแบบกระโดดสองชั้นในเกม
        else if (t > 0.2 + (flips - 1) * 0.95 + 0.5) { P.jumps = 1; cat.A.prevJumps = 1; }
        for (let n = Math.max(from, lv); n < Math.floor(cat.at); n++) { lv = n + 1; ratio = 0; setPath(nodes.get(n)); setPath(nodes.get(n + 1)); }
      }); if (id !== run) return;
      await land(to, true); if (id !== run) return;
    }
    done(to);
  }
  function done(to) {
    const s = opts.state(); busy = false; skip = false; fast = false; host.classList.remove('fast'); camK = 7;
    opts.setSeen(to); lv = s.level; hereLv = to; ratio = 0; cat.P.squash = 0; cat.P.onGround = true; cat.P.vy = 0; cat.lift = 0; cat.streak = 0; restate();
    if (lv > to) { climb(to, lv); return; }   // เลเวลขึ้นอีกระหว่างเล่นอนิเมชั่น
    // หลอดไหลไปที่ XP ตอนนี้
    const id = ++run; place(); tween(0.5, (q) => { if (id !== run) return; ratio = (s.maxed ? 1 : s.ratio) * smooth(q); setPath(nodes.get(lv)); });
  }

  // ══ ลูป ══
  function frame(now) {
    raf = 0; if (!active) return; raf = requestAnimationFrame(frame);
    if (!pace(now, opts.fps ? opts.fps() : 60)) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now;
    if (!W && !layout()) return;
    if (tw) { const t = tw; t.t += dt; const q = skip ? 1 : Math.min(1, t.t / t.sec); t.fn(q); if (q >= 1) { tw = null; t.ok(); } }
    // กล้อง
    if (busy || follow) {
      const to = home(); cam += (to - cam) * (1 - Math.exp(-dt * camK)); if (Math.abs(to - cam) < 0.0008) cam = to;
      if (fast) cam = Math.max(cam, Math.min(home(), cat.at - (vw * 0.62 - seatX) / STEP_X));
    } else if (camTo != null) { cam += (camTo - cam) * (1 - Math.exp(-dt * 6)); if (Math.abs(camTo - cam) < 0.002) { cam = camTo; camTo = null; } }
    else if (!drag && Math.abs(vel) > 0.01) { cam += vel * dt; vel *= Math.exp(-dt * 3.2); const c = clamp(cam, 1, camMax()); if (c !== cam) { cam = c; vel = 0; } }
    // กล่องบนแท่นตัวเองยังไม่รับ = น้องขยับซ้ายให้กล่อง
    const gift = !busy && stateOf(lv) !== 'done' && stateOf(lv) !== 'none' ? -46 : 0; cat.dx += (gift - cat.dx) * (1 - Math.exp(-dt * 9));
    const fade = drawBg(dt);
    if (cam !== placed || fade) { placed = cam; place(); }
    const show = !busy && !follow && Math.abs(cam - home()) > 1.1; if (show !== backBtn.on) { backBtn.on = show; backBtn.classList.toggle('hidden', !show); }
    drawCat(dt);
  }
  const wake = () => { if (active && !raf) { last = 0; raf = requestAnimationFrame(frame); } };

  // ══ นิ้ว / เมาส์ / คีย์บอร์ด ══
  let drag = null, moved = false;
  host.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('.lvr-back')) return;
    if (busy) { skip = true; moved = true; return; }
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp }; moved = false; vel = 0; camTo = null;
  });
  host.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; moved = true; follow = false; try { host.setPointerCapture(e.pointerId); } catch {} host.classList.add('drag'); }
    // ลากซ้าย หรือ ลากลง = ไต่สูงขึ้น
    const d = (-(e.clientX - drag.x) / STEP_X + (e.clientY - drag.y) / 420) / u, dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    cam = clamp(cam + d, 1, camMax()); vel = lerp(vel, clamp(d / dt, -14, 14), 0.5); drag.x = e.clientX; drag.y = e.clientY; drag.t = e.timeStamp;
  });
  const end = (e) => { if (!drag || e.pointerId !== drag.id) return; if (e.timeStamp - drag.t > 90) vel = 0; drag = null; host.classList.remove('drag'); };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  host.addEventListener('wheel', (e) => {
    e.preventDefault(); if (busy) return;
    const px = e.deltaMode === 1 ? 33 : 1, d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) * px / 240;
    follow = false; vel = 0; camTo = clamp((camTo ?? cam) + d, 1, camMax());
  }, { passive: false });
  const key = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 3, PageDown: -3 }[e.code];
    if (!d || !active || busy || host.closest('.hidden') || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
    e.preventDefault(); follow = false; vel = 0; camTo = clamp(Math.round((camTo ?? cam) + d), 1, camMax());
  };
  backBtn.addEventListener('click', () => { play('tap'); vel = 0; camTo = null; follow = true; camK = Math.abs(cam - home()) > 12 ? 5 : 7; });

  // ── แตะกล่อง ──
  let opening = 0;
  host.addEventListener('click', (e) => {
    const b = e.target.closest('.lvr-hit'); if (!b) return;
    if (moved || busy) { moved = false; return; }
    const N = nodes.get(Number(b.parentNode.dataset.lv)); if (!N) return;
    const n = N.n, st = stateOf(n), r = opts.reward(n);
    if (st === 'ready') {
      if (opening) return; opening = n;
      N.el.classList.add('open'); burst(N, n === lv ? 92 : 0, -70, 16, 210); play('open');
      setTimeout(() => { opening = 0; opts.claim(n); refresh(); }, 430);
      return;
    }
    play('tap');
    if (!r) { opts.say('จุดเริ่มต้นของน้อง'); return; }
    N.el.classList.remove('wig'); void N.el.offsetWidth; N.el.classList.add('wig');
    opts.say(st === 'done' ? 'รางวัลเลเวล ' + n + ' รับไปแล้ว' : 'ถึงเลเวล ' + n + ' แล้วกดรับได้เลย');
  });

  // ══ เปิด / ปิด ══
  const ro = window.ResizeObserver ? new ResizeObserver(() => { if (active && layout()) { restate(); if (follow) cam = home(); cam = clamp(cam, 1, camMax()); } }) : null;
  ro?.observe(host);

  /** วาดสถานะแท่นใหม่ (รับของแล้ว / XP เปลี่ยนตอนหน้าเปิดอยู่) */
  function refresh() {
    if (!active) return;
    const s = opts.state(), seen = Math.round(cat.at);
    if (s.level < (busy ? aim : seen)) { hide(); opts.setSeen(s.level); show(); return; }   // เลเวลลด (ปุ่มทดสอบล้างเลเวล) = เปิดหน้าใหม่ที่แท่นนั้น
    if (busy) return;
    if (s.level > seen) { climb(seen, s.level); return; }
    lv = hereLv = s.level; cat.at = lv; ratio = s.maxed ? 1 : s.ratio; restate();
  }
  function show() {
    const s = opts.state(), seen = clamp(Math.floor(opts.seen()) || 1, 1, s.level);
    active = true; run++; busy = false; skip = false; fast = false; tw = null; drag = null; vel = 0; camTo = null; follow = true; camK = 7; opening = 0; pace = framePacer();
    host.classList.remove('fast', 'drag'); cat.r = null; cat.A = createRunAnim(); Object.assign(cat.P, { onGround: true, jumps: 0, vy: 0, squash: 0 }); cat.lift = 0; cat.streak = 0; cat.dx = 0;
    layout(); preloadMojiOutfit(skinNow()); window.addEventListener('keydown', key);
    cat.at = seen; lv = hereLv = seen; ratio = s.level > seen ? 0.3 : s.maxed ? 1 : s.ratio; cam = home(); baseI = underI = -1; restate(); wake();
    if (s.level > seen) climb(seen, s.level); else opts.setSeen(seen);
  }
  function hide() {
    if (!active) return;
    active = false; run++; tw = null; if (raf) cancelAnimationFrame(raf); raf = 0; window.removeEventListener('keydown', key);
    if (busy) opts.setSeen(opts.state().level); busy = false;   // ปิดกลางอนิเมชั่น = ถือว่าดูแล้ว
    // คืนหน่วยความจำ: ทิ้งแท่น ภาพพื้นหลัง และผ้าใบ
    restate(); for (const t of themes.values()) t.el.remove(); themes.clear(); baseI = underI = -1; cvs.width = cvs.height = 1; W = 0;
  }
  /** เลื่อนกล้องไปเลเวลหนึ่ง (หน้าแล็บ) */
  const lookAt = (n, now = false) => { follow = false; vel = 0; const c = clamp(n, 1, camMax()); if (now) { cam = c; camTo = null; } else camTo = c; };
  /** ข้ามอนิเมชั่นที่กำลังเล่นไปจบที่แท่นปลายทางเลย */
  const finish = () => { if (busy) skip = true; };
  return { show, hide, refresh, lookAt, finish, get busy() { return busy; }, get cam() { return cam; }, get active() { return active; } };
}
