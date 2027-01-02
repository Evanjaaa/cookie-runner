// src/town/cafe/diner.js
// ─────────────────────────────────────────────────────────────
// ฝั่งเกมของ "ร้านนั่งกินในเมือง" ส่วนที่เหมือนกันทุกร้าน (ผู้ใช้ 24 ธ.ค. 2026) — ลานอาหารเหมียว (cafe/index.js) และลานปิกนิก (picnic/index.js)
//   ถือสถานะ + นาฬิกา (เล่นคนเดียว = local · ต่อห้อง = net) · ส่งคำสั่งนั่ง/ลุก/สั่ง/จ่าย · ท่ากินของน้อง · เศษขนม หัวใจ คำที่ลอยเข้าปาก
//   · แถบบนจอ + แท็บเล็ต (นั่งแล้วไม่เด้งเมนูเอง มีปุ่ม "สั่งอาหาร" ให้กด) · ป้ายนับถอยหลังตอนลุกไป
//   ภาพโต๊ะ ร้าน หุ่น เป็นของแต่ละร้านเอง · กติกาอยู่ใน engine.js
// ─────────────────────────────────────────────────────────────
import { catOf, priceOf } from './menu.js';
import { openTablet, paintTablet, closeTablet, tabletOpen, tabletDone, paintBar } from './tablet.js';
import { payMeal, wallet, gemCost } from '../wallet.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ramp = (u, a, b) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const H0 = { sfx() {}, toast() {}, stand() {}, send() {}, nameOf: () => 'เพื่อน', pause() {}, paid() {}, sizeOf: () => 1 };
const WHY = {
  busy: 'ที่นั่งนี้มีเพื่อนนั่งอยู่แล้วนะเหมียว', hold: 'เจ้าของอาหารจานนี้กำลังจะกลับมา รอแป๊บนะ', clean: 'หุ่นยนต์กำลังเก็บโต๊ะ รอให้สะอาดก่อนน้า',
  eating: 'กินของบนโต๊ะให้หมดก่อน แล้วค่อยสั่งรอบใหม่นะ', wait: 'เพื่อนกำลังสั่งอาหารให้อยู่ รออีกนิดนะ', gift: 'ตอนนี้ยังสั่งให้เพื่อนไม่ได้แล้วนะ',
  alone: 'ยังไม่มีเพื่อนนั่งด้วยเลย', late: 'คำชวนหมดเวลาแล้ว', seat: 'ต้องนั่งที่โต๊ะก่อนนะ', net: 'เชื่อมต่อห้องไม่ได้ ลองใหม่อีกครั้งนะ', bad: 'ยังทำไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ',
};
/** จังหวะกิน/ดื่ม → { id, i, n (คำที่), u (0..1 ในคำ), drink, near (โน้มเข้าหา 0..1) } จาก eatingNow */
function biteAt(e) {
  if (!e) return null;
  const cat = catOf(e.id), cyc = cat.eat / cat.bites, n = Math.floor(e.ms / cyc), u = (e.ms % cyc) / cyc, drink = cat.id === 'drink';
  const near = drink ? ramp(u, 0.26, 0.42) * (1 - ramp(u, 0.93, 1)) : Math.max(ramp(u, 0.6, 0.86), n ? 1 - ramp(u, 0.04, 0.2) : 0);
  return { ...e, n, u, drink, near };
}

/**
 * V = {
 *   R กติกา (makeRules) · T เวลา · field ชื่อก้อนสถานะในข้อความของห้อง ('cafe' | 'picnic') · units, seats
 *   venue หน้าตาแท็บเล็ต (tablet.js) · tableOf(ti, si) → { no: ลำดับสี, name } · status(tb, si, t) ข้อความระหว่างรอเสิร์ฟ (ไม่มีก็ได้)
 *   seat(ti, si) → { x, y } จุดนั่ง · mouth(ti, si, near) → { x, y } · slot(ti, si, id) → { x, y } จุดตักของกิน · pill(ti, si, both) → { x, y }
 *   crumb { รหัสเมนู: [สี…] } · labels { sit, back } ป้ายปุ่มนั่ง
 * }
 */
export function createDiner(V) {
  const { R, T, units, seats = 2 } = V, { act, advance, seatOf, sitBlock, eaten, eatingNow, holdLeft, invKey } = R;
  let hooks = H0, local = R.newState(), net = null;   // net = { cafe, off (นาฬิกาห้อง − เครื่องนี้), id }
  const C = () => (net ? net.cafe : local), ME = () => (net ? net.id : 'me'), now = () => Date.now() + (net ? net.off : 0);
  const say = (why) => hooks.toast(WHY[why] || WHY.bad);

  // ── ห้องออนไลน์ ───────────────────────────────────────────────
  /** ห้องส่งสถานะมา (ตอนเข้าห้อง และทุกครั้งที่มีคนทำอะไร) */
  function onNet(m, id) {
    const st = m?.[V.field];
    if (!Array.isArray(st) || st.length !== units) return;
    const off = m.now - Date.now();
    // ข้อความมาช้าเท่าไรนาฬิกาก็ช้าเท่านั้น → เก็บค่าที่มาถึงไวที่สุด
    net = { cafe: st, off: net?.id === id ? Math.max(net.off, off) : off, id };
    if (asking && seatOf(net.cafe, id)) asking = null;
  }
  /** ห้องตอบคำสั่งสั่งอาหาร/แจ้งว่าทำไม่ได้ */
  function onReply(m) {
    if (m.n && waitOrder?.n === m.n) { const w = waitOrder; waitOrder = null; w.done(m.why ? { why: m.why } : { ok: 1 }); return; }
    if (!m.why) return;
    if (m.a === 'sit') { asking = null; hooks.stand(); }
    say(m.why);
  }
  /** สายหลุด/ออกจากห้อง: เล่นต่อคนเดียวด้วยมื้อที่ค้างอยู่ (ที่นั่งคนอื่นว่างลง) */
  function offline() {
    if (!net) return;
    const { off, id: me } = net, sh = (v) => (v ? v - off : 0), blank = R.newState();
    local = net.cafe.map((tb, ti) => ({
      ...blank[ti], ...('last' in tb ? { last: sh(tb.last), nap: tb.nap, woke: sh(tb.woke) } : {}),
      s: tb.s.map((st, si) => (st.who === me
        ? { ...st, who: 'me', at: sh(st.at), left: sh(st.left), got: sh(st.got), end: sh(st.end), free: sh(st.free), food: st.food.map((f) => ({ ...f, tb: sh(f.tb) })) }
        : blank[ti].s[si])),
      jobs: tb.s.some((st) => st.who === me) ? tb.jobs.map((j) => ({ ...j, t0: sh(j.t0), cut: sh(j.cut) || undefined })) : [],
    }));
    if (waitOrder) { const w = waitOrder; waitOrder = null; w.done({ why: 'net' }); }
    net = null; asking = null;
  }

  // ── ที่นั่ง ────────────────────────────────────────────────────
  /** นั่งตรงนี้ได้ไหม → '' หรือข้อความบอกผู้เล่น */
  const block = (ti, si) => { const why = sitBlock(C(), ti, si, ME(), now()); return why ? WHY[why] || WHY.bad : ''; };
  /** ป้ายบนปุ่มตอนยืนหน้าที่นั่ง */
  const label = (ti, si) => { const why = sitBlock(C(), ti, si, ME(), now()); return why === 'clean' ? 'กำลังเก็บโต๊ะ' : why === 'hold' ? 'มีคนจองอยู่' : C()[ti].s[si].food.length ? 'กลับมากินต่อ' : V.labels.sit; };

  // ── ส่งคำสั่ง ─────────────────────────────────────────────────
  let asking = null, waitOrder = null, orderNo = 0;
  function request(m) {
    if (net) { hooks.send(m); return { ok: 1, sent: 1 }; }
    return act(local, m, 'me', now());
  }
  /** ทำให้ที่นั่งในสถานะตรงกับที่น้องนั่งอยู่จริง */
  function reconcile(sit) {
    const cur = seatOf(C(), ME()), key = sit ? 's' + sit.ti + sit.si : 'x';
    if (sit ? cur?.ti === sit.ti && cur.si === sit.si : !cur) { asking = null; return; }
    if (asking?.key === key && performance.now() - asking.t < 2500) return;   // รอห้องตอบ
    asking = { key, t: performance.now() };
    const r = request(sit ? { a: 'sit', ...sit } : { a: 'stand' });
    if (r.why) { asking = null; if (sit) { hooks.stand(); say(r.why); } }
  }
  function submitOrder(m) {
    if (!net) return Promise.resolve(act(local, m, 'me', now()));
    return new Promise((done) => {
      const n = ++orderNo;
      waitOrder = { n, done };
      hooks.send({ ...m, n });
      setTimeout(() => { if (waitOrder?.n === n) { waitOrder = null; done({ why: 'net' }); } }, 6000);
    });
  }
  /** กดจ่ายเงิน → { ok, msg } · เล่นคนเดียว: จ่ายก่อนแล้วสั่ง · ในห้อง: ห้องรับออเดอร์ก่อนแล้วค่อยหักทอง (ไม่มีทางเสียทองฟรี) */
  async function checkout(mine, gift, pay = 'gold') {
    const order = { a: 'order', mine, gift }, ids = [...mine, ...gift];
    const dry = act(structuredClone(C()), order, ME(), now());
    if (dry.why) return { ok: false, msg: WHY[dry.why] || WHY.bad };
    if (pay === 'gems' ? wallet().gems < gemCost(priceOf(ids)) : wallet().gold < priceOf(ids)) return { ok: false, msg: `${pay === 'gems' ? 'อัญมณี' : 'ทอง'}ไม่พอ ลองเลือกเมนูใหม่ดูนะ` };
    const room = !!net;
    let paid = null;
    if (!room) { paid = await payMeal(ids, pay); if (!paid.ok) return paid; }
    const r = await submitOrder(order);
    if (r.why) return { ok: false, msg: WHY[r.why] || WHY.bad };
    if (room) paid = await payMeal(ids, pay);
    hooks.paid(ids);
    return { ok: true, note: paid.ok ? paid.note || '' : `${paid.msg} มื้อนี้หุ่นยนต์เลี้ยงให้นะ` };
  }

  // ── ท่านั่งกิน: ตัวจากไฟล์ท่านั่งใหม่ของคุณโมจิ (ผู้ใช้ 22 ธ.ค. · ชั่วคราวจนกว่าจะได้ภาพท่านั่งกิน) ────
  // turn ต้องเป็น 0 และใช้ได้เฉพาะช่องใน MOJI_SIT_OK (cat2.js) — ใส่ turn / gaze / blush = น้องส้มจะกลับไปเป็นตัววาดเดิม
  const biteOf = (st, t) => biteAt(eatingNow(st, t));
  /** ขนาดตัวคนที่นั่งอยู่ (น้ำยาจิ๋ว = 0.5) · ปากตามขนาดตัว · drop = แก้วต้องเลื่อนลงอีกเท่าไรให้ขอบแก้วตรงปากตัวจิ๋ว */
  const sizeAt = (ti, si) => { const w = C()[ti].s[si].who; return w ? hooks.sizeOf(w, w === ME()) : 1; };
  const mouthAt = (ti, si, near) => { const s = V.seat(ti, si), m = V.mouth(ti, si, near), k = sizeAt(ti, si); return { x: s.x + (m.x - s.x) * k, y: s.y + (m.y - s.y) * k }; };
  const drop = (ti, si) => V.seat(ti, si).y - V.mouth(ti, si, 1).y - (V.seat(ti, si).y - mouthAt(ti, si, 1).y);
  /** ท่าของน้องที่นั่ง (ti, si) — ใช้ทั้งตัวเราและเพื่อน (main.js ตั้ง dir) · who = เจ้าของที่นั่ง (ไม่ตรงกับสถานะ = นั่งเฉย ๆ) */
  function pose(ti, si, who = ME()) {
    const st = C()[ti].s[si], t = now(), base = { sit: 1, turn: 0, noHang: 1 };
    if (st.who !== who || !st.on) return base;
    if (st.end) { const k = clamp((t - st.end) / 260); return { ...base, mood: 'happy', tilt: Math.sin(t * 0.006) * 0.06 * k, mouth: 0.25 * k }; }
    const b = biteOf(st, t);
    if (!b) {
      if (!st.food.length) return base;
      const k = ramp(t, st.got - 1400, st.got - 600);   // จานมาถึงแล้ว: ตาโตมองของกิน
      return { ...base, pupilX: 0.2 * k, pupilY: 0.28 * k, tilt: 0.04 * k + Math.sin(t * 0.005) * 0.02, mouth: 0.22 * k };
    }
    const s = { ...base, lean: (b.drink ? 0.13 : 0.085) * b.near, tilt: 0.1 * b.near, pupilX: 0.2 * b.near, pupilY: 0.3 * b.near };
    if (b.drink) {
      if (b.near > 0.6) s.shut = 1;
      else if (b.n && b.u < 0.26) { s.mood = 'happy'; s.mouth = 0.5 * (1 - ramp(b.u, 0.16, 0.26)); }
      s.tilt += b.near * Math.sin(t * 0.012) * 0.012;
    } else {
      const chew = b.n && b.u > 0.04 && b.u < 0.6 ? ramp(b.u, 0.04, 0.12) * (1 - ramp(b.u, 0.5, 0.6)) : 0;
      if (chew > 0.25) s.mood = 'happy';
      s.mouth = Math.max(ramp(b.u, 0.76, 0.9), (0.1 + 0.2 * Math.abs(Math.sin(t * 0.014))) * chew);
      if (b.n && b.u < 0.04) s.mouth = 1 - b.u * 20;
      s.tilt += chew * Math.sin(t * 0.007) * 0.035;
    }
    return s;
  }

  // ── เศษขนม หัวใจ ──────────────────────────────────────────────
  let bits = [];
  const add = (o) => { if (bits.length < 90) bits.push({ t: 0, vx: 0, vy: 0, g: 0, r: 2, life: 46, ...o }); };
  function crumbs(ti, si, id) {
    const col = V.crumb[id] || ['#FFE4B0'], m = mouthAt(ti, si, 1);
    for (let i = 0; i < 5; i++) add({ k: 'dot', x: m.x + (Math.random() - 0.5) * 8, y: m.y + 3, vx: (Math.random() - 0.5) * 1.3, vy: -0.7 - Math.random() * 0.8, g: 0.085, r: 0.9 + Math.random() * 0.9, col: col[i % col.length], life: 34 });
  }
  function hearts(ti, si, n = 1) {
    const q = V.seat(ti, si), z = sizeAt(ti, si);
    for (let i = 0; i < n; i++) add({ k: 'heart', x: q.x + (Math.random() - 0.5) * 34, y: q.y - 62 * z - Math.random() * 14, vx: (Math.random() - 0.5) * 0.3, vy: -0.55 - Math.random() * 0.25, r: 3.4 + Math.random() * 2, col: i % 2 ? '#FF8FB3' : '#FFB3CC', life: 70, t: -i * 7 });
  }
  function stepBits(dt) { for (const b of bits) { b.t += dt; if (b.t < 0) continue; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter((b) => b.t < b.life); }

  // ── ทุกเฟรม ───────────────────────────────────────────────────
  const grid = (f) => Array.from({ length: units }, () => Array.from({ length: seats }, f));
  const bites = grid(() => ({ k: '', end: 0 })), lift = grid(() => [0, 0, 0]);
  /**
   * v = { sit: { ti, si } | null ที่น้องนั่งอยู่จริง, here: อยู่ในเมือง (ไม่ใช่ในร้าน/บนเรือ), camX, vw, busy: มีหน้าต่างอื่นเปิดอยู่ }
   * each(tb, ti, t) = งานของร้านเองต่อหนึ่งสถานี (ท่าหุ่น เสียง) · คืนเวลาตอนนี้ หรือ 0 ถ้าไม่ได้อยู่ในเมือง
   */
  function step(dt, v, each) {
    const t = now(), all = C();
    advance(all, t);
    reconcile(v.sit);
    stepBits(dt);
    if (!v.here) { if (seatKey && tabletOpen()) closeTablet(); ui(v, t); return 0; }
    all.forEach((tb, ti) => {
      each?.(tb, ti, t);
      tb.s.forEach((st, si) => {
        const e = biteOf(st, t), B = bites[ti][si], k = e ? e.i + ':' + e.n : '', mine = st.who === ME(), x = V.seat(ti, si).x, on = x > v.camX - 70 && x < v.camX + v.vw + 70;
        if (e && k !== B.k) {
          if (!e.drink && e.n > 0 && B.k) { if (on) crumbs(ti, si, e.id); if (on && mine) hooks.sfx('nom'); if (e.n % 2 === 0) hearts(ti, si, 1); }
          B.k = k; B.sip = 0;
        }
        if (e?.drink && e.near > 0.9 && !B.sip) { B.sip = 1; if (on && mine) hooks.sfx('sip'); }
        if (!e) B.k = B.k && st.food.length ? B.k : '';
        if (st.end && st.on && B.end !== st.end && t - st.end < 1500) { if (on) hearts(ti, si, 7); if (mine) hooks.sfx('yum'); }
        B.end = st.end;
        for (let i = 0; i < 3; i++) lift[ti][si][i] += ((e?.i === i ? (e.drink ? e.near : 0.55 + 0.45 * e.near) : 0) - lift[ti][si][i]) * Math.min(1, 0.16 * dt);
      });
    });
    ui(v, t);
    return t;
  }

  // ── แท็บเล็ต + แถบบนจอ ───────────────────────────────────────────
  let seatKey = '', invWas = null, uiSig = '', barAt = 0;
  /** สิ่งที่หน้าจอต้องรู้ทั้งหมด (tablet.js วาดจากก้อนนี้ก้อนเดียว) · ไม่ได้นั่ง = null */
  function model(t) {
    const all = C(), at = seatOf(all, ME());
    if (!at) return null;
    const tb = all[at.ti], st = tb.s[at.si], fr = tb.s[at.si ^ 1], inv = tb[invKey(at.si)], pl = V.tableOf(at.ti, at.si);
    return {
      venue: V.venue, ti: pl.no, table: pl.name, gold: wallet().gold, gems: wallet().gems,
      friend: fr.on ? { name: hooks.nameOf(fr.who), eating: fr.food.length > 0 } : null,
      // none ยังไม่ชวน · sent เราชวนไปแล้ว · ok เพื่อนยอม เราเลือกให้ได้ · asked เพื่อนชวนเรา · host เพื่อนกำลังสั่งให้เรา
      inv: !inv ? 'none' : inv.from === at.si ? (inv.st === 'ok' ? 'ok' : 'sent') : inv.st === 'ok' ? 'host' : 'asked',
      phase: !st.food.length ? 'menu' : st.end ? 'full' : t < st.got ? 'serve' : 'eat',
      say: st.food.length && t < st.got ? V.status?.(tb, at.si, t) || '' : '',
      food: st.food.map((f, i) => ({ id: f.id, i, e: eaten(st, i, t), on: t >= f.tb, cur: eatingNow(st, t)?.i === i })),
    };
  }
  const tabletHooks = {
    sfx: (...a) => hooks.sfx(...a), toast: (s) => hooks.toast(s), checkout, send: (m) => { const r = request(m); if (r.why) say(r.why); uiSig = ''; return r; },
    onOpen: () => hooks.pause(true), onClose: () => { hooks.pause(false); uiSig = ''; },
  };
  function openMenu() { const m = model(now()); if (m && m.phase === 'menu') { openTablet(m, tabletHooks); return true; } return false; }
  /** นั่งโต๊ะว่างอยู่ (ยังไม่มีของบนโต๊ะ) */
  const canOrder = () => { const m = model(now()); return !!m && m.phase === 'menu'; };
  function ui(v, t) {
    const m = v.here ? model(t) : null, key = m && v.sit ? v.sit.ti + '' + v.sit.si : '';
    if (key !== seatKey) {
      const had = seatKey;
      seatKey = key; invWas = null;
      if (!key) { if (had && tabletOpen()) closeTablet(); }
      else if (m.phase === 'menu') hooks.sfx('pop');   // นั่งแล้วไม่เด้งเมนู — ปุ่ม "สั่งอาหาร" ขึ้นที่แถบด้านล่างให้กดเอง (ผู้ใช้ 24 ธ.ค.)
      else if (m.phase !== 'full') hooks.toast('กลับมาทันพอดี กินต่อได้เลยนะเหมียว');
    }
    if (m) {
      if (m.inv === 'asked' && !tabletOpen() && !v.busy) openTablet(m, tabletHooks);
      if (invWas === 'sent' && m.inv === 'none' && m.friend && !m.friend.eating) hooks.toast(`${m.friend.name} ขอสั่งเองนะ`);
      if (invWas === 'sent' && m.inv === 'ok') { hooks.sfx('yum'); hooks.toast(`${m.friend?.name || 'เพื่อน'} ยอมให้เลี้ยงแล้ว เลือกให้เพื่อนได้เลย`); }
      if (invWas === 'host' && m.phase !== 'menu') hooks.toast('เพื่อนสั่งอาหารให้แล้ว รอหุ่นยนต์มาเสิร์ฟนะ');
      invWas = m.inv;
      if (tabletOpen() && m.phase !== 'menu' && !tabletDone()) closeTablet();   // เพื่อนสั่งให้แล้ว
    }
    const sig = m ? [m.ti, m.phase, m.say, m.inv, m.friend?.name, m.friend?.eating, m.gold, m.gems, m.food.map((f) => f.on + '' + f.cur).join()].join('|') : '';
    const sigChanged = sig !== uiSig;
    if (sigChanged && tabletOpen() && m) paintTablet(m);
    // วงความคืบหน้าของจาน: ขยับทุก ~0.2 วิ พอ ไม่เขียน DOM ทุกเฟรม
    if (sigChanged || performance.now() - barAt > 200) { barAt = performance.now(); paintBar(m && !tabletOpen() && !v.busy ? m : null, tabletHooks, V.field); }
    uiSig = sig;
  }

  // ── ชั้นบนสุด: คำที่ลอยเข้าปาก เศษขนม หัวใจ ป้ายนับถอยหลัง ─────────────
  function drawFx(c, see) {
    const t = now();
    C().forEach((tb, ti) => {
      tb.s.forEach((st, si) => {
        if (!see(V.seat(ti, si).x)) return;
        const b = biteOf(st, t);
        if (b && !b.drink && b.u > 0.78) {   // ชิ้นเล็กลอยจากจานเข้าปาก
          const v = ramp(b.u, 0.78, 0.99), d = si % 2 ? 1 : -1, q = V.slot(ti, si, b.id), m = mouthAt(ti, si, 1), x = q.x + (m.x - q.x) * v, y = q.y + (m.y - q.y) * v - Math.sin(v * Math.PI) * 9, col = V.crumb[b.id];
          c.save(); c.translate(x, y); c.rotate(v * 2.4 * d); c.globalAlpha = Math.min(1, v * 8);
          c.fillStyle = col[0]; c.beginPath(); c.roundRect(-3.6, -2.8, 7.2, 5.6, 2.4); c.fill();
          c.fillStyle = col[1]; c.beginPath(); c.roundRect(-3, -2.4, 6, 2, 1); c.fill(); c.restore();
        }
        const left = holdLeft(st, t);
        if (left != null) { const fr = tb.s[si ^ 1], q = V.pill(ti, si, fr.food.length && !fr.on && si % 2); holdPill(c, q.x, q.y, left, st.who === ME(), T.hold); }
      });
    });
    for (const b of bits) {
      if (b.t < 0) continue;
      const u = b.t / b.life;
      c.save(); c.globalAlpha = Math.min(1, u * 8) * (1 - ramp(u, 0.6, 1)); c.fillStyle = b.col;
      if (b.k === 'heart') heart(c, b.x + Math.sin(b.t * 0.08) * 2, b.y, b.r); else { c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  }

  return {
    init: (h) => { hooks = { ...H0, ...h }; }, hooks: () => hooks, C, ME, now, onNet, onReply, offline, block, label, pose, biteOf, drop, lift, step, openMenu, canOrder, drawFx, add, hearts,
    /** ทดสอบ (dev): อ่านสถานะ/สั่งแทนอีกที่นั่ง */
    debug: { state: C, now, act: (m, who) => act(C(), m, who, now()), net: () => !!net },
  };
}

// ── เครื่องมือวาดที่ใช้ร่วมกัน ────────────────────────────────────────
export function shade(g, veil, a) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; veil(g); g.restore(); }
let layer = null;
/** วาดกรอบ x0,y0,w,h (หน่วยโลก) ลงแผ่นชั่วคราวความละเอียดเท่าจอ แล้วแปะลง c ด้วยความทึบ a */
export function onLayer(c, x0, y0, w, h, a, draw) {
  const m = c.getTransform(), W = Math.ceil(w * m.a), H = Math.ceil(h * m.d);
  layer ||= document.createElement('canvas');
  if (layer.width < W || layer.height < H) { layer.width = Math.max(layer.width, W); layer.height = Math.max(layer.height, H); }
  const g = layer.getContext('2d'), px = Math.round(x0 * m.a + m.e), py = Math.round(y0 * m.d + m.f);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(m.a, 0, 0, m.d, m.e - px, m.f - py);
  draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(layer, 0, 0, W, H, px, py, W, H); c.restore();
}
export function heart(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.45, y - r * 0.1, x - r * 0.65, y - r * 1.15, x, y - r * 0.38); c.bezierCurveTo(x + r * 0.65, y - r * 1.15, x + r * 1.45, y - r * 0.1, x, y + r * 0.9); c.fill();
}
/** ป้ายนับถอยหลังเหนือเก้าอี้ที่ลุกไป: วงเวลาหด + เลขวินาที */
function holdPill(c, x, y, left, mine, hold) {
  const s = Math.ceil(left / 1000), hot = s <= 5, col = hot ? '#F2647E' : '#F49AB4', txt = mine ? 'กลับมากินต่อ' : 'เจ้าของกำลังกลับมา';
  c.save();
  y += Math.sin(performance.now() * 0.004) * 1.4;
  c.font = '700 10px Mali, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
  const w = c.measureText(txt).width + 34;
  c.fillStyle = 'rgba(255,250,253,.95)'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 22, 11); c.fill();
  c.beginPath(); c.moveTo(x - 5, y + 10); c.lineTo(x, y + 16); c.lineTo(x + 5, y + 10); c.fill();
  const cx = x - w / 2 + 12.5;
  c.fillStyle = '#FFE3EC'; c.beginPath(); c.arc(cx, y, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(cx, y); c.arc(cx, y, 9, -Math.PI / 2, -Math.PI / 2 + (left / hold) * Math.PI * 2); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y, 6.6, 0, Math.PI * 2); c.fill();
  c.textAlign = 'center'; c.fillStyle = hot ? '#D6385A' : '#A8447A'; c.font = '700 8.6px Mali, sans-serif'; c.fillText(String(s), cx, y + 0.7);
  c.textAlign = 'left'; c.fillStyle = '#7A4BB8'; c.font = '700 10px Mali, sans-serif'; c.fillText(txt, cx + 12.5, y + 0.8);
  c.restore();
}
