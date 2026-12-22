// node tools/bake-sweet2.mjs [ชุด.svg] [คทา.svg] [ด้านหลัง.svg]
// ตัดเฉพาะบางชิ้น: BAKE_ONLY=bodiceVest,bodiceFront node tools/bake-sweet2.mjs — ภาพชิ้นอื่น/คทา/คัพเค้ก/กากเพชร (สุ่ม) คงเดิม · ตารางเติมเฉพาะชิ้นนั้น
// ตัดไฟล์ชุดสกิน S ขนมหวานเวอร์ชั่นใหม่ (ผู้ใช้ 9 ธ.ค. 2026) เป็นภาพทีละชั้น → public/skins/sweet2/*.webp
// + ตารางตำแหน่ง src/render/sweet2-parts.js (พิกัดตัว cat2: ไฟล์ชุด + (88, 40.449) แบบเดียวกับไฟล์โมจิ)
// ต้นฉบับ .svg อยู่ใน public/ ซึ่ง gitignore (ไฟล์ใหญ่) — เกมใช้ภาพที่ตัดแล้วเท่านั้น · แก้ไฟล์ชุดแล้วรันใหม่
// ใช้ Chrome headless วาด SVG (ไล่สี/clip/กากเพชรตรงตามที่นักวาดเห็น)
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTFIT = process.argv[2] || join(ROOT, 'public/sweet-magic-tpose-outfit-anim-layers-final.svg');
const WAND = process.argv[3] || join(ROOT, 'public/sweet-magic-wand-final.svg');
// ด้านหลัง (ผู้ใช้ 10 ธ.ค. · ทำจากไฟล์ตั้งต้นด้านหลัง) — พิกัดเดียวกับไฟล์ชุดหน้า · ชิ้นที่เหมือนด้านหน้า (หมวก แขนเสื้อ ปลอกข้อเท้า ริบบิ้นโบว์หู สร้อยหาง) ใช้ภาพด้านหน้าสะท้อน
const BACK = process.argv[4] || join(ROOT, 'public/sweet-v2-back-tpose-outfit-final.svg');
const OUT_DIR = join(ROOT, 'public/skins/sweet2');
const RES = 2;            // พิกเซลต่อหน่วยตัว (หน้าคลังซูมเต็มจอยังคม)
const OX = 88, OY = 40.449;   // ไฟล์ชุด → พิกัดตัว cat2
const WAND_RES = 0.75;    // คทา: พิกเซลต่อหน่วยไฟล์คทา
const WAND_THIN = 0.68;   // ด้ามคทาบางลง (ผู้ใช้ 9 ธ.ค. ใน cat-lab) — 1 = ตามไฟล์
const SHAFT_CX = 585.5;   // กลางด้ามคทาในไฟล์คทา

// ชั้นที่ตัด (ตัวแมว 02/09 ไม่ตัด — ตัววาดวาดตัวน้องเอง)
//   { layer } = ทั้งชั้น (เอาชิ้นที่แยกออกไปแล้วออก) · { only } = เฉพาะชิ้นนั้น (id หรือรายการ id · คงตัวแปลงของกลุ่มแม่) · cut = ลบส่วนที่ชั้นอื่นทับในไฟล์
const PARTS = {
  lining: { layer: 'layer-01-skirt-lining' },
  sleeveL: { layer: 'layer-03-sleeve-left' },
  sleeveCut: { layer: 'layer-03-sleeve-left', cut: 'layer-05-bodice' },   // แขนเสื้อส่วนที่ไม่อยู่ใต้เสื้อกั๊ก (รอบวาดทับแขน)
  bodice: { layer: 'layer-05-bodice' },
  // เสื้อแยก 2 ชั้น (ผู้ใช้ 13 ธ.ค. ใน fit-lab "แยกเลเยอร์ ตรงกลาง และเสื้อกั๊ก") — ชุดบนท่าวิ่งโมจิใช้คู่นี้แทน bodice (ท่าอื่นยังใช้ bodice)
  //   เสื้อกั๊ก = ชั้นเสื้อทั้งชั้นเว้นแผงกลาง (ตัวเสื้อชมพูใต้แผงยังอยู่ครบ ย้ายแผงแล้วไม่เป็นรู) · แผงกลาง = ระบายขาวสองข้าง + พื้นครีม เชือกไขว้ ตาไก่
  //   hearts = เติมลายหัวใจขาวช่วงกลางที่ไฟล์ชุดเว้นไว้ (เดิมอยู่ใต้แผงกลาง · ท่าวิ่งแผงเลื่อนไปข้าง ๆ แล้วเห็นชมพูเปล่า · ผู้ใช้ 15 ธ.ค.)
  bodiceVest: { layer: 'layer-05-bodice', hide: ['outfit-vest-front-frill', 'outfit-vest-cream-front'], hearts: 1 },
  bodiceFront: { only: ['outfit-vest-front-frill', 'outfit-vest-cream-front'] },
  // กระโปรงแยกชั้น (ผู้ใช้ 10 ธ.ค. ฟิสิกส์ผ้าแยกชั้น): ระบายชมพู (ล่างสุด) → ระบายขาว → ตัวกระโปรงฟ้า → ขอบเอว
  skirtPink: { only: 'outfit-pink-skirt-ruffle' },
  skirtWhite: { only: 'outfit-white-skirt-ruffle', widen: 1 },   // ช่วงบนขยายเต็มรูปผ้าโปร่ง ถึงปลายขอบเอว (ผู้ใช้ 10 ธ.ค. — เดิมแคบกว่า มุมบนผ้าใสเห็นพื้นมืด)
  skirtSatin: { only: 'outfit-skirt-satin-base-shape' },   // ฐานซาตินฟ้าทึบตามไฟล์ (ตอนนี้ปิดไว้ — ผู้ใช้ชอบกระโปรงใส · เปิดคืนได้ที่ S2_TULLE_SATIN)
  skirtBody: { only: 'outfit-skirt-pleats-and-lace', glitter: 1, strokeW: { 'outfit-skirt-outline': 1 } },   // เส้นขอบดำบางมาก (ผู้ใช้ 10 ธ.ค.: เอาออกแล้วแปลก → ใส่คืนแต่บางมาก · เดิม 3.1)   // ผ้าโปร่ง + กากเพชร (ผู้ใช้ 10 ธ.ค. "ชั้นที่เด่นสวยที่สุด")
  skirtWaist: { only: 'outfit-fitted-waistband', fillGap: 1 },   // fillGap = เติมกากเพชรช่องรูปหัวใจกลางผ้าพาดเอว (ไฟล์ชุดเว้นไว้ใต้จี้ทอง · ท่าวิ่งจี้ไม่บัง เห็นช่องแหว่ง · ผู้ใช้ 15 ธ.ค.)
  shoeL: { layer: 'layer-07-shoe-left' },
  shoeR: { layer: 'layer-08-shoe-right' },
  collar: { layer: 'layer-10-collar' },
  chestBow: { layer: 'layer-11-chest-bow', hide: ['outfit-chest-bow-tail-left', 'outfit-chest-bow-tail-right'] },
  chestTailL: { only: 'outfit-chest-bow-tail-left' },    // ชายโบว์อก (ผ้า · ผู้ใช้ 10 ธ.ค.)
  chestTailR: { only: 'outfit-chest-bow-tail-right' },
  pendant: { only: 'pendant' },   // สร้อยทองมุก + หัวใจทอง = จี้ห้อยชิ้นเดียว (ผู้ใช้ 10 ธ.ค.: หัวใจไม่ติดเข็มขัด แกว่งได้)
  hat: { layer: 'layer-12-cupcake-hat' },
  earBow: { layer: 'layer-13-ear-bow' },
  earTailL: { only: 'outfit-ear-bow-tail-long' },    // ริบบิ้นโบว์หูแยกเส้น พลิ้วคนละจังหวะ (ผู้ใช้ 10 ธ.ค.)
  earTailS: { only: 'outfit-ear-bow-tail-short' },
  tailBow: { layer: 'layer-14-tail-bow' },
};
// ชิ้นด้านหลัง: back = จากไฟล์ด้านหลัง · hide = ซ่อนชิ้นที่แยกไปขยับเอง · unmirror = เอาการกลับซ้ายขวาของชั้นออก (วาดแบบด้านหน้าแล้วตัววาดสะท้อนเอง)
const BACK_PARTS = {
  bkLining: { back: 1, layer: 'layer-01-skirt-lining' },
  bkBodice: { back: 1, layer: 'layer-05-bodice' },
  bkSkirtPink: { back: 1, only: 'outfit-pink-skirt-ruffle' },
  bkSkirtWhite: { back: 1, only: 'outfit-white-skirt-ruffle', widen: 1 },
  bkSkirtSatin: { back: 1, only: 'outfit-skirt-satin-base-shape' },
  bkSkirtBody: { back: 1, only: 'outfit-skirt-pleats-and-lace', glitter: 1, strokeW: { 'outfit-skirt-outline': 1 } },
  bkSkirtWaist: { back: 1, only: 'outfit-fitted-waistband' },
  bkCollar: { back: 1, layer: 'layer-10-collar' },
  bkBowKnot: { back: 1, only: 'outfit-back-bow-knot' },          // โบว์หลังเอว: ปม (ห่วงสองข้าง + หัวใจ)
  bkBowTailL: { back: 1, only: 'outfit-back-bow-tail-left' },    // ชายริบบิ้นชมพู (พลิ้วเป็นผ้า)
  bkBowTailR: { back: 1, only: 'outfit-back-bow-tail-right' },
  bkBowStreamL: { back: 1, only: 'outfit-back-bow-streamer-left' },   // ริบบิ้นฟ้าเล็ก
  bkBowStreamR: { back: 1, only: 'outfit-back-bow-streamer-right' },
};

/** ด้ามคทาบางลง: บีบกลุ่ม #wand-shaft แนวนอนรอบกลางด้าม · เส้นขอบด้ามคำนวณพิกัดใหม่ (ความหนาเส้นเท่าเดิม) */
function thinShaft(svg, k) {
  if (k >= 0.999) return svg;
  const a = svg.indexOf('<g id="wand-shaft">'), oi = svg.indexOf('<path id="wand-shaft-outline"', a);
  if (a < 0 || oi < 0) throw new Error('หา #wand-shaft ไม่เจอ');
  const oe = svg.indexOf('/>', oi) + 2;
  const sx = (x) => (SHAFT_CX + (x - SHAFT_CX) * k).toFixed(1);
  const outline = svg.slice(oi, oe).replace(/ d="([^"]*)"/, (_, d) => ' d="' + d.replace(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g, (__, x, y) => sx(+x) + ' ' + y) + '"');
  const head = '<g id="wand-shaft">';
  return svg.slice(0, a) + head + `<g transform="translate(${SHAFT_CX} 0) scale(${k} 1) translate(${-SHAFT_CX} 0)">` + svg.slice(a + head.length, oi) + '</g>' + outline + svg.slice(oe);
}

const outfitSvg = readFileSync(OUTFIT, 'utf8');
let backSvg = null;
try { backSvg = readFileSync(BACK, 'utf8'); } catch { console.log('(ไม่มีไฟล์ด้านหลัง — ข้าม)'); }
const wandSvg = thinShaft(readFileSync(WAND, 'utf8'), WAND_THIN);

// ── Chrome headless ──
const port = 9400 + Math.floor(Math.random() * 400);
const prof = mkdtempSync(join(tmpdir(), 'bake-'));
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', 'about:blank',
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let list;
for (let i = 0; i < 80; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); break; } catch { await sleep(200); } }
const page = list.find((t) => t.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evalJs = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600));
  return r.result.result.value;
};

// วาด svg (ข้อความ) เป็นภาพ แล้วตัดขอบใส · คืน { x, y, w, h, data } (x,y = พิกเซลมุมซ้ายบนในภาพเต็ม)
await evalJs(`window.bake = async (svg, W, H, pad) => {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const im = new Image(); im.src = url; await im.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0, W, H); URL.revokeObjectURL(url);
  const px = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = document.createElement('canvas'); out.width = w; out.height = h;
  out.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  return { x: x0, y: y0, w, h, data: out.toDataURL('image/webp', 0.92) };
}; 1`);

// ── ฝั่งหน้าเว็บ: แยกชิ้นด้วย DOM ──
await evalJs(`window.SRC = ${JSON.stringify(outfitSvg)};
window.SRCB = ${JSON.stringify(backSvg || '')};
window.NS = 'http://www.w3.org/2000/svg';
// ชิ้นที่แยกเป็นชิ้นของตัวเอง (ต้องเอาออกจากชั้นเดิม)
window.splitEls = (doc) => {
  const drop = doc.getElementById('outfit-chest-pearl-drop');
  const pend = [];
  for (let n = drop; n; n = n.nextElementSibling) pend.push(n);   // สร้อย + มุก + หยดทองใต้โบว์อก
  const wb = doc.getElementById('outfit-fitted-waistband');
  const kids = [...wb.children], gi = kids.findIndex((e) => (e.getAttribute('fill') || '').includes('outfit-gold-metal'));
  if (gi < 0) throw new Error('หาหัวใจทองที่เข็มขัดไม่เจอ');
  pend.push(...kids.slice(gi));   // หัวใจทอง + เงา + ประกาย
  const tails = ['outfit-ear-bow-tail-long', 'outfit-ear-bow-tail-short'].map((id) => doc.getElementById(id));
  return { pendant: pend, tails };
};
// ลายหัวใจบนเสื้อกั๊กต่อเนื่องทั้งตัว: แถวสลับฟันปลาตามระยะเดิมในไฟล์ (ห่าง 28.9 · แถวละ 22) — เติมเฉพาะช่องที่ไฟล์เว้น
window.fillHearts = (doc) => {
  const g = doc.getElementById('outfit-vest-hearts'), h0 = doc.getElementById('outfit-vest-heart-01');   // หัวใจแม่แบบ ปลายล่าง (263, 424.93)
  if (!g || !h0) throw new Error('หาลายหัวใจบนเสื้อกั๊กไม่เจอ');
  const A = [320.8, 350, 379.2], B = [335.25, 364.75];
  for (const [y, xs] of [[424.93, A], [446.93, B], [468.93, A], [490.93, [306.35, ...B, 393.65]]]) for (const x of xs) {
    const e = h0.cloneNode(true);
    e.removeAttribute('id'); e.setAttribute('transform', 'translate(' + (x - 263) + ' ' + (y - 424.93) + ')');
    g.appendChild(e);
  }
};
// กากเพชรผ้าพาดเอวเต็มผืน: ยกเม็ดจากช่วงข้าง ๆ (31 หน่วย) มาวางในช่องกลาง เลื่อนขึ้นลงตามโค้งของผ้า · วางเฉพาะที่ว่างจริง
window.fillWaist = (doc) => {
  const g = doc.getElementById('outfit-waistband-glitter');
  if (!g) throw new Error('หากากเพชรผ้าพาดเอวไม่เจอ');
  // กลางผ้าตามโค้งในไฟล์ (เฉลี่ยขอบบน/ล่าง): 350 → ต่ำสุด · ไปข้างละ 86 สูงขึ้น
  const bez = (p, t) => { const u = 1 - t; return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]; };
  const edge = (X, Y) => (x) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (bez(X, m) < x) a = m; else b = m; } return bez(Y, a); };
  const top = edge([264, 292, 322, 350], [489, 493, 500, 500]), bot = edge([268, 294, 320, 350], [501, 510, 517, 517]);
  const mid = (x) => { const q = 350 - Math.abs(x - 350); return (top(q) + bot(q)) / 2; };
  const re = /M(-?[0-9.]+) (-?[0-9.]+)a([0-9.]+) ([0-9.]+)/g, P = [...g.querySelectorAll('path')].map((e) => ({ e, d: [...e.getAttribute('d').matchAll(re)].map((m) => ({ x: +m[1] + +m[3], y: +m[2], rx: +m[3], ry: +m[4] })) }));
  const all = P.flatMap((p) => p.d), add = [];
  for (const p of P) {
    let s = '';
    for (const q of p.d) for (const sh of [31, -31]) {
      const x = q.x + sh, y = q.y + mid(x) - mid(q.x);
      if (x < 331 || x > 369 || (sh > 0) !== (x < 350)) continue;
      let n = 0;
      for (const o of all) if (Math.hypot(o.x - x, o.y - y) < 1.5) n++;
      if (n) continue;   // มีเม็ดเดิมอยู่แล้ว
      s += 'M' + (x - q.rx).toFixed(2) + ' ' + y.toFixed(2) + 'a' + q.rx + ' ' + q.ry + ' 0 1 0 ' + 2 * q.rx + ' 0a' + q.rx + ' ' + q.ry + ' 0 1 0 ' + -2 * q.rx + ' 0';
      add.push(1);
    }
    p.s = s;
  }
  for (const p of P) if (p.s) { const e = p.e.cloneNode(false); e.setAttribute('d', p.s); p.e.after(e); }
  window.__gap = add.length;
};
window.mkSvg = (spec, W, H) => {
  const doc = new DOMParser().parseFromString(spec.back ? window.SRCB : window.SRC, 'image/svg+xml');
  if (spec.hearts) fillHearts(doc);
  if (spec.fillGap) fillWaist(doc);
  const svg = doc.documentElement;
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  const sp = spec.back ? { pendant: [], tails: [] } : splitEls(doc);
  for (const p of doc.querySelectorAll('path[fill="url(#outfit-skirt-satin-base)"]')) if (!p.id) p.id = 'outfit-skirt-satin-base-shape';
  for (const id of spec.hide || []) doc.getElementById(id)?.setAttribute('style', 'display:none');
  for (const [id, w] of Object.entries(spec.strokeW || {})) doc.getElementById(id)?.setAttribute('stroke-width', w);   // ปรับความหนาเส้นของชิ้น
  if (spec.unmirror) { const w = doc.getElementById(spec.layer)?.querySelector(':scope > g[transform]'); if (w) w.removeAttribute('transform'); }
  const st = doc.createElementNS(NS, 'style');
  if (spec.layer) {
    st.textContent = 'g[id^="layer-"]{display:none}#' + spec.layer + '{display:inline}';
    for (const e of [...sp.pendant, ...sp.tails]) e.setAttribute('style', 'display:none');
  } else {
    // เฉพาะชิ้น: ย้ายนิยามสี/clip ทั้งหมดขึ้นราก แล้วลบทุกอย่างที่ไม่ใช่ชิ้นนั้นหรือกลุ่มแม่ของมัน (ตัวแปลงของแม่คงอยู่)
    const targets = spec.only === 'pendant' ? sp.pendant : [].concat(spec.only).map((i) => doc.getElementById(i));
    if (targets.some((t) => !t)) throw new Error('ไม่มีชิ้น ' + spec.only);
    const defs = doc.createElementNS(NS, 'defs');
    svg.insertBefore(defs, svg.firstChild);
    for (const tag of ['linearGradient', 'radialGradient', 'clipPath', 'mask', 'pattern', 'filter', 'symbol']) {
      for (const e of [...doc.getElementsByTagName(tag)]) if (!targets.some((t) => t.contains(e))) defs.appendChild(e);
    }
    const keep = new Set([defs]);
    for (const t of targets) for (let n = t; n && n !== svg; n = n.parentNode) keep.add(n);
    for (const a of [...keep]) {
      const p = a.parentNode;
      if (!p || p.nodeType !== 1) continue;
      for (const c of [...p.children]) if (!keep.has(c) && !targets.some((t) => t === c)) c.remove();
    }
    // ชิ้นที่แยกไปเป็นของตัวเอง (หัวใจทองที่เข็มขัด = จี้) ไม่ติดมากับชิ้นอื่น
    if (spec.only !== 'pendant') for (const e of sp.pendant) e.setAttribute('style', 'display:none');
  }
  svg.insertBefore(st, svg.firstChild);
  return new XMLSerializer().serializeToString(doc);
};
window.toCanvas = async (svg, W, H) => {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const im = new Image(); im.src = url; await im.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  cv.getContext('2d').drawImage(im, 0, 0, W, H); URL.revokeObjectURL(url);
  return cv;
};
window.cropOut = (cv, pad, rect) => {
  const W = cv.width, H = cv.height;
  let x0, y0, x1, y1;
  if (rect) ({ x: x0, y: y0 } = rect), x1 = x0 + rect.w - 1, y1 = y0 + rect.h - 1;
  else {
    const px = cv.getContext('2d').getImageData(0, 0, W, H).data;
    x0 = W; y0 = H; x1 = -1; y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = document.createElement('canvas'); out.width = w; out.height = h;
  out.getContext('2d').drawImage(cv, x0, y0, w, h, 0, 0, w, h);
  return { x: x0, y: y0, w, h, data: out.toDataURL('image/webp', 0.92) };
};
/**
 * กากเพชรในผ้าโปร่ง (ผู้ใช้ 10 ธ.ค.): เม็ดละเอียดหลายสี (รุ้งพาสเทล) + เม็ดกลางเรืองแสงมีจุดขาว + เลื่อมดาวสี่แฉก
 * อยู่ในรูปตัวกระโปรงเท่านั้น (mask = ฐานซาติน) · หนาแน่นขึ้นทางชาย · คืนจุดวิ้งตอนเล่น [x, y, เฟส, สี, ขนาด] (พิกเซลภาพเต็ม)
 */
window.addGlitter = (cv, mask, seed) => {
  const W = cv.width, H = cv.height, md = mask.getContext('2d').getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1, area = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (md[(y * W + x) * 4 + 3] > 128) { area++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return [];
  let st = seed * 7919 + 104729;
  const rnd = () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; };
  const inside = (x, y, m) => {
    for (const [dx, dy] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]]) {
      const xi = Math.round(x + dx), yi = Math.round(y + dy);
      if (xi < 0 || yi < 0 || xi >= W || yi >= H || md[(yi * W + xi) * 4 + 3] < 160) return false;
    }
    return true;
  };
  const pick = (m) => {
    for (let k = 0; k < 80; k++) {
      const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), v = (y - y0) / (y1 - y0);
      if (rnd() > 0.28 + 0.72 * v ** 1.1) continue;
      if (inside(x, y, m)) return [x, y];
    }
    return null;
  };
  const COLS = ['#FFFFFF', '#FFE27A', '#7FE8FF', '#FF9AD5', '#C9A6FF', '#9CFFE0'];   // รุ้งโฮโลแกรม (สดพอเห็นบนผ้าใสที่ทับซับในม่วง)
  const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
  const g = gl.getContext('2d'), K = area / 1000, TAU = Math.PI * 2;
  for (let i = 0; i < K * 15; i++) {   // เม็ดละเอียด
    const p = pick(1); if (!p) continue;
    g.globalAlpha = 0.75 + rnd() * 0.25; g.fillStyle = COLS[(rnd() * COLS.length) | 0];
    g.beginPath(); g.arc(p[0], p[1], 0.7 + rnd() * 0.7, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < K * 3.6; i++) {   // เม็ดกลาง: เรืองสีของตัวเอง + จุดขาวสะท้อนแสง
    const p = pick(2); if (!p) continue;
    const r = 1.6 + rnd() * 1.4, col = COLS[(rnd() * COLS.length) | 0];
    g.shadowColor = col; g.shadowBlur = 5; g.fillStyle = col;
    g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill();
    g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.95)';
    g.beginPath(); g.arc(p[0] - r * 0.35, p[1] - r * 0.35, r * 0.38, 0, TAU); g.fill();
  }
  const star = (x, y, R, col) => {
    g.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? R * 0.28 : R; if (k) g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); g.fillStyle = col; g.fill();
  };
  for (let i = 0; i < K * 0.75; i++) {   // เลื่อมดาวสี่แฉก
    const p = pick(4); if (!p) continue;
    g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 4;
    star(p[0], p[1], 3.2 + rnd() * 2.6, rnd() < 0.6 ? '#FFFFFF' : '#FFF1B0');
  }
  g.shadowBlur = 0;
  g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0);   // แสงเรืองไม่ล้นขอบผ้า
  cv.getContext('2d').drawImage(gl, 0, 0);
  const tw = [];
  for (let i = 0; i < 58; i++) { const p = pick(5); if (p) tw.push([p[0], p[1], +rnd().toFixed(3), (rnd() * COLS.length) | 0, +(0.7 + rnd() * 0.6).toFixed(2)]); }
  return tw;
};
/**
 * ขยายกระโปรงชั้นขาวทีละแถว: แถวที่ผ้าโปร่ง (mask = ฐานซาติน) กว้างกว่า → ยืดแถวนั้นให้ขอบซ้าย-ขวาเท่าขอบผ้าโปร่ง
 * ช่วงล่าง (กระโปรงขาวกว้างกว่าอยู่แล้ว) ไม่แตะ · ขอบที่ได้เกลี่ยตามแนวตั้งให้เป็นเส้นเรียบ
 */
window.widenTo = (cv, mask) => {
  const W = cv.width, H = cv.height, g = cv.getContext('2d');
  const wd = g.getImageData(0, 0, W, H).data, md = mask.getContext('2d').getImageData(0, 0, W, H).data;
  const ext = (d, y, th) => { let l = -1, r = -1; for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > th) { if (l < 0) l = x; r = x; } return l < 0 ? null : [l, r]; };
  const wr = [], sr = [];
  for (let y = 0; y < H; y++) { wr.push(ext(wd, y, 60)); sr.push(ext(md, y, 128)); }
  const sm = (arr, i, k, from = 0) => { let a = 0, n = 0; for (let j = Math.max(from, i - 6); j <= i + 6; j++) if (arr[j]) { a += arr[j][k]; n++; } return n ? a / n : null; };
  const src = document.createElement('canvas'); src.width = W; src.height = H; src.getContext('2d').drawImage(cv, 0, 0);
  let n = 0;
  // ช่วงบนสุด: ผ้าโปร่งเริ่มสูงกว่ากระโปรงขาว (ขอบเอวโค้งขึ้นที่ปลาย → มุมเอวเห็นช่องมืด · ผู้ใช้ 10 ธ.ค.)
  //   ใช้แถวต้นแบบใต้เส้นขอบบนของกระโปรงขาว (มีเส้นขอบข้าง + เนื้อผ้า) ยืดเต็มรูปผ้าโปร่งทุกแถวจนถึงยอดผ้าโปร่ง — เส้นขอบบนเดิมหายไปใต้ขอบเอว เส้นขอบข้างขึ้นไปถึงมุมเอว
  const wTop = wr.findIndex((q) => q), sTop = sr.findIndex((q) => q);
  // แถวต้นแบบ: แถวแรกใต้เส้นขอบบนที่กลางผ้าเป็นเนื้อผ้าสีอ่อน (ไม่ใช่เส้นขอบเข้ม) ติดกัน 4 แถว + เผื่อ 2 แถว
  const light = (y) => { if (!wr[y]) return false; const x = Math.round((wr[y][0] + wr[y][1]) / 2), i = (y * W + x) * 4; return wd[i + 3] > 200 && wd[i] * 0.3 + wd[i + 1] * 0.59 + wd[i + 2] * 0.11 > 140; };
  let tRow = wTop;
  while (tRow < H - 4 && !(light(tRow) && light(tRow + 1) && light(tRow + 2) && light(tRow + 3))) tRow++;
  tRow += 2;
  if (wTop >= 0 && sTop >= 0 && sTop < wTop && wr[tRow]) {
    const [tl, tr] = wr[tRow];
    for (let y = sTop; y <= tRow; y++) {
      if (!sr[y]) continue;
      const s0 = sm(sr, y, 0), s1 = sm(sr, y, 1);
      g.clearRect(0, y, W, 1);
      g.drawImage(src, tl, tRow, tr - tl + 1, 1, s0, y, s1 - s0 + 1, 1);
      n++;
    }
  }
  for (let y = Math.max(0, tRow + 1); y < H; y++) {
    const w = wr[y], sk = sr[y];
    if (!w || !sk) continue;
    // ต้นทาง = ขอบจริงของแถวนั้น (ไม่เกลี่ย — เกลี่ยแล้วแถวรอยต่อแคบกว่าแถวข้าง ๆ) · ปลายทาง = ขอบผ้าโปร่งที่เกลี่ยแล้ว
    const w0 = w[0], w1 = w[1] + 1, s0 = sm(sr, y, 0), s1 = sm(sr, y, 1) + 1;
    const t0 = Math.min(s0, w0), t1 = Math.max(s1, w1);
    if (t1 - t0 <= w1 - w0 + 0.5) continue;
    g.clearRect(0, y, W, 1);
    g.drawImage(src, w0, y, w1 - w0, 1, t0, y, t1 - t0, 1);
    n++;
  }
  return n;
};
window.bakePart = async (spec, W, H, rect) => {
  const cv = await toCanvas(mkSvg(spec, W, H), W, H);
  if (spec.widen) widenTo(cv, await toCanvas(mkSvg({ only: 'outfit-skirt-satin-base-shape', back: spec.back }, W, H), W, H));
  let tw = null;
  if (spec.glitter) tw = addGlitter(cv, await toCanvas(mkSvg({ only: 'outfit-skirt-satin-base-shape', back: spec.back }, W, H), W, H), spec.back ? 7 : 3);
  if (spec.cut) {
    const cut = await toCanvas(mkSvg({ layer: spec.cut }, W, H), W, H);
    const g = cv.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.drawImage(cut, 0, 0);
  }
  const r = cropOut(cv, 3, rect);
  if (r && tw) r.tw = tw;
  return r;
};
// จุดในกลุ่ม id (พิกัดของกลุ่มนั้น) → พิกัดไฟล์ (viewBox)
window.ptIn = (id, x, y) => {
  const doc = new DOMParser().parseFromString(window.SRC, 'image/svg+xml');
  const svg = document.importNode(doc.documentElement, true);
  const vb = svg.getAttribute('viewBox').split(/\\s+/).map(Number);
  svg.setAttribute('width', vb[2]); svg.setAttribute('height', vb[3]);
  svg.style.cssText = 'position:absolute;left:0;top:0';
  document.body.append(svg);
  const m = svg.getElementById ? svg.querySelector('#' + id).getCTM() : null;
  const p = new DOMPoint(x, y).matrixTransform(m);
  svg.remove();
  return [p.x + vb[0], p.y + vb[1]];
};
1`);

mkdirSync(OUT_DIR, { recursive: true });
const vb = outfitSvg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);   // -140 -60 584 700
const W = Math.round(vb[2] * RES), H = Math.round(vb[3] * RES);
const parts = {}, tulle = {};
let total = 0;
const ALL = { ...PARTS, ...(backSvg ? BACK_PARTS : {}) };
const ONLY = (process.env.BAKE_ONLY || '').split(',').map((k) => k.trim()).filter(Boolean);
for (const k of ONLY) if (!(k in ALL)) throw new Error('ไม่รู้จักชิ้น ' + k);
for (const [key, spec] of Object.entries(ALL).filter(([k]) => !ONLY.length || ONLY.includes(k))) {
  if (spec.layer && !(spec.back ? backSvg : outfitSvg).includes(`<g id="${spec.layer}"`)) throw new Error('ไม่มีชั้น ' + spec.layer);
  // แขนเสื้อตัด: กรอบเดียวกับแขนเสื้อเต็ม (วางที่เดียวกัน)
  const rect = spec.cut ? parts._rect.sleeveL : null;
  const r = await evalJs(`bakePart(${JSON.stringify(spec)}, ${W}, ${H}, ${JSON.stringify(rect)})`);
  if (!r) throw new Error('ชิ้นว่าง ' + key);
  const buf = Buffer.from(r.data.split(',')[1], 'base64');
  writeFileSync(join(OUT_DIR, key + '.webp'), buf);
  total += buf.length;
  (parts._rect ||= {})[key] = { x: r.x, y: r.y, w: r.w, h: r.h };
  parts[key] = { x: +(vb[0] + r.x / RES + OX).toFixed(2), y: +(vb[1] + r.y / RES + OY).toFixed(2), w: r.w, h: r.h };
  if (r.tw) tulle[key] = r.tw.map(([px, py, ph, ci, sz]) => [+(vb[0] + px / RES + OX).toFixed(1), +(vb[1] + py / RES + OY).toFixed(1), ph, ci, sz]);
  console.log(key.padEnd(9), `${r.w}x${r.h}`, (buf.length / 1024).toFixed(0) + 'KB');
}
delete parts._rect;
// ── ตัดเฉพาะชิ้น: เติมชิ้นใหม่ลงตารางเดิม (ค่าอื่นคงเดิม) แล้วจบ ──
if (ONLY.length) {
  const old = await import(pathToFileURL(join(ROOT, 'src/render/sweet2-parts.js')).href + '?t=' + Date.now());
  writeFileSync(join(ROOT, 'src/render/sweet2-parts.js'), partsJs({ ...old.S2_PARTS, ...parts }, old.S2_PIVOT, old.S2_WAND, { ...old.S2_TULLE, ...tulle }, old.S2_CUP).replace(/\n/g, '\r\n'));
  console.log('✓ ตัดเฉพาะ ' + ONLY.join(', ') + ' — เติมใน src/render/sweet2-parts.js (ชิ้นอื่นคงเดิม)');
  ws.close(); chrome.kill(); process.exit(0);
}
// จุดหมุน (พิกัดตัว): จี้ห้อยจากปมโบว์อก · ริบบิ้นโบว์หูจากปมโบว์
const toCat = ([x, y]) => [+(x + OX).toFixed(2), +(y + OY).toFixed(2)];
const pivots = {
  pendant: toCat(await evalJs(`ptIn('outfit-chest-bow', 0, 23)`)),
  earTail: toCat(await evalJs(`ptIn('outfit-ear-bow', 0, 7)`)),
  chestBow: toCat(await evalJs(`ptIn('outfit-chest-bow', 0, 0)`)),
};
// โบว์หลังเอว: ชายริบบิ้น/ริบบิ้นฟ้าห้อยจากกลางปม
if (parts.bkBowKnot) { const q = parts.bkBowKnot; pivots.backBow = [+(q.x + q.w / RES / 2).toFixed(2), +(q.y + q.h / RES / 2).toFixed(2)]; }
console.log('pivots', JSON.stringify(pivots));

// ── คทา ──
const wvb = wandSvg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const WW = Math.round(wvb[2] * WAND_RES), WH = Math.round(wvb[3] * WAND_RES);
const wsvg = wandSvg.replace(/<svg([^>]*)>/, (m, attrs) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, '')} width="${WW}" height="${WH}">`);
const wr = await evalJs(`bake(${JSON.stringify(wsvg)}, ${WW}, ${WH}, 3)`);   // กรอบภาพคทาเต็ม (ตำแหน่งจุดจับ/หัวคทาอิงกรอบนี้)
// แยกชั้นคทา (ผู้ใช้ 10 ธ.ค. "ปลายโบว์ที่คทาขยับได้เหมือนหางโบว์บนหัว"): ตัวคทา → ชายโบว์สองเส้น (ผ้า) → ห่วงโบว์ + หัวใจ (ทับบนสุด ตามลำดับในไฟล์)
const W_TAILS = ['wand-bow-tail-left', 'wand-bow-tail-right'];
const W_TOP = ['wand-bow-loop-left', 'wand-bow-loop-right', 'wand-heart-bezel', 'wand-heart-gem', 'wand-heart-charm'];
const W_REST = ['wand-handle', 'wand-wing-left', 'wand-wing-right', 'wand-cupcake-wrapper', 'wand-frosting', 'wand-cherry-stem', 'wand-cherry', 'wand-charm-cap'];
const wHide = (ids) => wsvg.replace(/<svg([^>]*)>/, (m) => m + '<style>' + ids.map((i) => '#' + i).join(',') + '{display:none}</style>');
await evalJs(`window.bakeR = async (svg, W, H, pad, rect) => { const cv = await toCanvas(svg, W, H); return cropOut(cv, pad, rect); }; 1`);
const WR = { x: wr.x, y: wr.y, w: wr.w, h: wr.h };
const wimg = {};
for (const [key, ids, tight] of [['wand', [...W_TAILS, ...W_TOP], 0], ['wandTop', [...W_TAILS, ...W_REST], 0], ['wandTailL', [W_TAILS[1], ...W_TOP, ...W_REST], 1], ['wandTailR', [W_TAILS[0], ...W_TOP, ...W_REST], 1], ['_knot', [...W_TAILS, 'wand-bow-loop-left', 'wand-bow-loop-right', 'wand-heart-gem', 'wand-heart-charm', ...W_REST], 1]]) {
  const r = await evalJs(`bakeR(${JSON.stringify(wHide(ids))}, ${WW}, ${WH}, 3, ${tight ? 'null' : JSON.stringify(WR)})`);
  wimg[key] = { x: r.x - wr.x, y: r.y - wr.y, w: r.w, h: r.h };   // พิกเซลในกรอบภาพคทาเต็ม
  if (key[0] === '_') continue;
  const b = Buffer.from(r.data.split(',')[1], 'base64');
  writeFileSync(join(OUT_DIR, key + '.webp'), b);
  total += b.length;
}
const wbuf = { length: 0 };
// จุดในไฟล์คทา → พิกเซลในภาพที่ตัดแล้ว
const wpx = (x, y) => [+((x - wvb[0]) * WAND_RES - wr.x).toFixed(1), +((y - wvb[1]) * WAND_RES - wr.y).toFixed(1)];
const K = wimg._knot;
const wand = { w: wr.w, h: wr.h, res: WAND_RES, grip: wpx(SHAFT_CX, 864), head: wpx(SHAFT_CX, 300), gem: wpx(SHAFT_CX, 402), tip: wpx(SHAFT_CX, 1206),
  tails: { L: wimg.wandTailL, R: wimg.wandTailR }, knot: [+(K.x + K.w / 2).toFixed(1), +(K.y + K.h / 2).toFixed(1)] };
console.log('wand     ', `${wr.w}x${wr.h}`, '· ชายโบว์', JSON.stringify(wimg.wandTailL), JSON.stringify(wimg.wandTailR), '· รวม', (total / 1024).toFixed(0) + 'KB');

// ── คัพเค้กยักษ์เปิดฉาก (ผู้ใช้วาด 10 ธ.ค. public/cupcake-rainbow-heart-bow-final.svg) ──
// cupAll = ทั้งชิ้น (ตอนเด้ง/สั่น) · cupWrap = ถ้วย + เนื้อเค้ก + โบว์ (ตอนป๊อป ถ้วยแตกสองซีก) · cupTop = ฝาครีม + เชอร์รี่ (กระเด็นตอนป๊อป) — กรอบเดียวกัน วางทับกันพอดี
const CUP = process.argv[5] || join(ROOT, 'public/cupcake-rainbow-heart-bow-final.svg');
const CUP_RES = 0.7;   // พิกเซลต่อหน่วยไฟล์คัพเค้ก
let cupInfo = null;
try {
  const cupSvg = readFileSync(CUP, 'utf8');
  const cvb = cupSvg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
  const CW = Math.round(cvb[2] * CUP_RES), CH = Math.round(cvb[3] * CUP_RES);
  const csvg = (hide) => cupSvg.replace(/<svg([^>]*)>/, (m, attrs) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, '')} width="${CW}" height="${CH}">` + (hide.length ? '<style>' + hide.map((i) => '#' + i).join(',') + '{display:none}</style>' : ''));
  const all = await evalJs(`bakeR(${JSON.stringify(csvg([]))}, ${CW}, ${CH}, 3, null)`);
  const rect = { x: all.x, y: all.y, w: all.w, h: all.h };
  const wrap = await evalJs(`bakeR(${JSON.stringify(csvg(['cupcake-frosting', 'cupcake-sprinkles', 'cupcake-cherry']))}, ${CW}, ${CH}, 3, ${JSON.stringify(rect)})`);
  const top = await evalJs(`bakeR(${JSON.stringify(csvg(['cupcake-wrapper', 'cupcake-cake-peeks', 'cupcake-bow']))}, ${CW}, ${CH}, 3, ${JSON.stringify(rect)})`);   // ฝาครีม + เม็ดน้ำตาล + เชอร์รี่ (กระเด็นตอนป๊อป)
  const wt = await evalJs(`bakeR(${JSON.stringify(csvg(['cupcake-frosting', 'cupcake-sprinkles', 'cupcake-cherry', 'cupcake-bow', 'cupcake-cake-peeks']))}, ${CW}, ${CH}, 0, null)`);   // ถ้วยล้วน: หาก้นถ้วย
  for (const [k, r] of [['cupAll', all], ['cupWrap', wrap], ['cupTop', top]]) {
    const b = Buffer.from(r.data.split(',')[1], 'base64');
    writeFileSync(join(OUT_DIR, k + '.webp'), b);
    total += b.length;
  }
  // ก้นถ้วยกลาง (พิกเซลในภาพที่ตัด) = จุดที่วางบนพื้น
  cupInfo = { res: CUP_RES, w: all.w, h: all.h, foot: [+(wt.x + wt.w / 2 - all.x).toFixed(1), +(wt.y + wt.h - all.y - 3).toFixed(1)] };
  console.log('cupcake  ', `${all.w}x${all.h}`, JSON.stringify(cupInfo.foot));
} catch (e) { console.log('(คัพเค้กข้าม)', String(e).slice(0, 900)); }

const js = partsJs(parts, pivots, wand, tulle, cupInfo);
writeFileSync(join(ROOT, 'src/render/sweet2-parts.js'), js.replace(/\n/g, '\r\n'));
console.log('✓ เขียน src/render/sweet2-parts.js + public/skins/sweet2/');
ws.close();
chrome.kill();
process.exit(0);

/** เนื้อไฟล์ src/render/sweet2-parts.js */
function partsJs(parts, pivots, wand, tulle, cupInfo) {
  return `// สร้างโดย tools/bake-sweet2.mjs — ห้ามแก้มือ (แก้ไฟล์ชุดแล้วรันใหม่)
// ชิ้นชุดสกิน S ขนมหวานเวอร์ชั่นใหม่: ภาพ public/skins/sweet2/<ชื่อ>.webp · x,y = มุมซ้ายบนในพิกัดตัว cat2 · w,h = พิกเซล (${RES} พิกเซลต่อหน่วยตัว)
export const S2_RES = ${RES};
export const S2_PARTS = ${JSON.stringify(parts, null, 2).replace(/"(\w+)":/g, '$1:')};
// จุดหมุน (พิกัดตัว): pendant = ยอดสร้อยใต้ปมโบว์อก · earTail = ปมโบว์หู (โคนริบบิ้น) · backBow = กลางปมโบว์หลังเอว (ด้านหลัง)
export const S2_PIVOT = ${JSON.stringify(pivots).replace(/"(\w+)":/g, '$1:')};
// คทา: ภาพ wand (ตัวคทา) + wandTailL/R (ชายโบว์ · tails = กรอบในภาพคทา) + wandTop (ห่วงโบว์ + หัวใจ) · knot = กลางหัวใจปมโบว์ · grip = จุดจับ · head = กลางหัวคัพเค้ก · gem = หัวใจคริสตัล · tip = อุ้งเท้าปลายด้าม (พิกเซลในภาพ) · res = พิกเซลต่อหน่วยไฟล์คทา · ด้ามบาง ${WAND_THIN}
export const S2_WAND = ${JSON.stringify(wand).replace(/"(\w+)":/g, '$1:')};
// กากเพชรผ้าโปร่ง: จุดวิ้งตอนเล่น [x, y (พิกัดตัว), เฟส 0..1, สี, ขนาด] — เม็ดนิ่งอบอยู่ในภาพแล้ว
export const S2_TULLE = ${JSON.stringify(tulle)};
// คัพเค้กยักษ์เปิดฉาก: ภาพ cupAll / cupWrap · res = พิกเซลต่อหน่วยไฟล์ · foot = ก้นถ้วยกลาง (พิกเซลในภาพ)
export const S2_CUP = ${JSON.stringify(cupInfo)};
`;
}
