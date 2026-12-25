// src/town/cafe/engine.js
// ─────────────────────────────────────────────────────────────
// กติกากลางของร้านนั่งกินในเมือง — ตรรกะล้วน ไม่มีภาพ/เสียง/เครือข่าย · ใช้ร่วมกันสองร้าน
//   ลานอาหารเหมียว (cafe/rules.js · โต๊ะละ 2 ที่ หุ่นโต๊ะละตัว) และลานปิกนิก (picnic/rules.js · 2 โต๊ะ 4 ที่ หุ่นตัวเดียวทั้งลาน)
//   ใช้ไฟล์เดียวกันทั้งในเกม (เล่นคนเดียว + เดินเวลาต่อเองทุกเฟรม) และห้องออนไลน์ realtime/src/index.js (ตัวตัดสิน)
//
//   สั่ง → หุ่นเอามาวาง → กินทีละอย่าง (สลับเองได้) → หุ่นมาเก็บเฉพาะที่นั่งนั้น
//   ลุกกลางคัน = ของยังอยู่ นับ hold · กลับมาทัน = กินต่อ · ไม่ทัน / กินหมด = หุ่นมาเก็บ
//   หุ่นกำลังมาเก็บ = คนใหม่นั่งโต๊ะนั้นไม่ได้จนเก็บเสร็จ (คนที่นั่งอยู่แล้วนั่งต่อได้)
//   เลี้ยงเพื่อน: ask → เพื่อนกด yes/no · ยอมแล้วจึงสั่งให้ได้ (รายการแยกของใครของมัน)
//
// เวลาทุกค่าเป็นมิลลิวินาทีแบบนาฬิกาจริง · ทุกอย่างคิดจาก "สถานะ + เวลาตอนนี้" จึงไม่ต้องส่งข้อมูลถี่ ๆ
//   ทุกเครื่องได้สถานะเดียวกัน เวลาเดียวกัน = เห็นหุ่นอยู่จุดเดียวกัน จานพร่องเท่ากัน
// ─────────────────────────────────────────────────────────────
import { cleanOrder, catOf } from './menu.js';

const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const eatMs = (id) => catOf(id)?.eat || 10000;
const newSeat = () => ({ who: '', on: 0, food: [], cur: -1, at: 0, left: 0, got: 0, end: 0, free: 0 });
const has = (s, i) => (s.slots ? s.slots.includes(i) : s.slot === i);

/**
 * V = {
 *   units  กี่สถานี (หุ่นหนึ่งตัวต่อสถานี) · seats ที่นั่งต่อสถานี (คู่กันทีละสอง: si กับ si^1 คือเพื่อนร่วมโต๊ะ)
 *   T      เวลาทั้งหมด (wait hold invite land grab door settle done …) · home จุดที่หุ่นอยู่ประจำ · menu รายการที่สั่งได้
 *   plan(job, ti) → ขั้นตอนของงานหนึ่งเที่ยว [{ k, t0, t1, x หรือ a+b, si, slot|slots, id|ids }] ต้องมี place/pick, bye, back
 *   ขั้นที่ใส่ cut: 1 (หรือ back) = ถูกเรียกไปเก็บโต๊ะอื่นต่อได้เลยตรงนั้น · left = จดไว้ในงานว่าแต่ละจานถูกกินไปแค่ไหน (job.e[ที่นั่ง][จาน] 0..1)
 *   merge ออเดอร์ของโต๊ะเดียวกันที่ยังรอคิวอยู่ รวมไปเที่ยวเดียวกัน (ถาดยาว)
 *   inv(si) ชื่อช่องคำชวนของโต๊ะที่ si อยู่ · invs ชื่อช่องทั้งหมด · extra() ช่องเสริมของสถานี · chain(งานใหม่, งานก่อน, เวลา) ตอนรับช่วงกลางทาง
 * }
 */
export function makeRules(V) {
  const { T, plan, menu, home, units, seats = 2, invs = ['inv'], inv: invOf = () => 'inv' } = V;
  const newState = () => Array.from({ length: units }, () => ({ s: Array.from({ length: seats }, newSeat), inv: null, ...V.extra?.(), jobs: [] }));

  // ── เส้นเวลาของหุ่น ──────────────────────────────────────────
  const stepX = (s, now) => (s.a == null ? s.x : s.a + (s.b - s.a) * smooth((now - s.t0) / (s.t1 - s.t0)));
  const endOf = (j, ti) => j.cut || plan(j, ti).at(-1).t1;
  /** หุ่นของสถานี ti ตอนนี้ — null = ไม่มีงาน · { job, step, u, x, steps } */
  function botAt(table, ti, now) {
    for (let i = 0; i < table.jobs.length; i++) {
      const job = table.jobs[i], steps = plan(job, ti);
      if (now < job.t0 || now >= (job.cut || steps.at(-1).t1)) continue;
      const step = steps.find((s) => now < s.t1) || steps.at(-1);
      return { job, steps, step, u: (now - step.t0) / (step.t1 - step.t0), x: stepX(step, now) };
    }
    return null;
  }
  /** ต่องานใหม่เข้าคิว: เก็บจานต่อจากที่ยืนอยู่ได้เลย (ไม่ต้องกลับร้านก่อน) · เสิร์ฟต้องเริ่มจากร้านเสมอ (ไปหยิบอาหาร) */
  function addJob(tb, ti, k, when, s, f, e) {
    const prev = tb.jobs.at(-1);
    const job = { k, t0: when + (k === 'clear' ? T.door : 0), x0: home, s, f, ...(e && { e }) };
    if (prev) {
      const ps = plan(prev, ti), at = ps.find((q) => (q.cut || q.k === 'back') && when < q.t1), end = prev.cut || ps.at(-1).t1;
      if (k === 'serve') job.t0 = Math.max(when, end);
      else if (!at) job.t0 = Math.max(job.t0, end);   // กำลังเข้าประตู = เข้าให้เสร็จก่อนค่อยออกมาใหม่
      else if (when < end) {
        job.t0 = Math.max(when, at.t0);
        job.x0 = stepX(at, job.t0);
        prev.cut = job.t0;
        V.chain?.(job, prev, job.t0);
      }
    }
    tb.jobs.push(job);
    return job;
  }

  // ── เดินเวลา ─────────────────────────────────────────────────
  const eatFrom = (st) => Math.max(st.at, st.got + T.settle);
  const nextFood = (st) => st.food.findIndex((f) => f.p < eatMs(f.id));
  /** เรียกเก็บที่นั่งนี้ตอน when (กินหมด / ทิ้งไว้เกินเวลา) */
  function clearSeat(tb, ti, si, when) {
    const st = tb.s[si], f = tb.s.map(() => []);
    f[si] = st.food.map((x) => x.id);
    const e = V.left && tb.s.map((_, i) => (i === si ? st.food.map((x) => Math.round(Math.min(1, x.p / eatMs(x.id)) * 1000) / 1000) : []));
    const job = addJob(tb, ti, 'clear', when, [si], f, e);
    st.free = plan(job, ti).find((x) => x.k === 'bye').t0;
  }
  /** กินต่อจนถึง now (จานหมด = ขึ้นจานถัดไปเอง) */
  function eatTo(tb, ti, si, now) {
    const st = tb.s[si];
    if (!st.on || !st.food.length || st.end) return false;
    let hit = false;
    for (;;) {
      const from = eatFrom(st);
      if (now < from) return hit;
      if (st.cur < 0) st.cur = nextFood(st);
      const it = st.food[st.cur], need = it ? eatMs(it.id) - it.p : 0;
      if (it && now < from + need) return hit;
      if (it) { it.p = eatMs(it.id); st.at = from + need; hit = true; }
      st.cur = nextFood(st);
      if (st.cur < 0) { st.end = st.at; clearSeat(tb, ti, si, st.at + T.done); return true; }
    }
  }
  /** ที่นั่งนี้จะถูกเรียกเก็บตอนไหน ถ้าไม่มีใครทำอะไรต่อ (ไม่มีของ/เรียกไปแล้ว = ไม่มีวัน) */
  function clearAt(st) {
    if (!st.food.length || st.end) return Infinity;
    return st.on ? eatFrom(st) + st.food.reduce((a, f) => a + eatMs(f.id) - f.p, 0) : Math.max(st.left, st.got) + T.hold;
  }
  /** เดินสถานะทั้งลานถึงเวลา now — คืน true ถ้ามีอะไรเปลี่ยน */
  function advance(state, now) {
    let ch = false;
    state.forEach((tb, ti) => {
      // ฝั่งที่ถึงเวลาเก็บก่อนเข้าคิวก่อนเสมอ — จอที่เพิ่งกลับมาจากพื้นหลัง (เดินเวลาก้าวใหญ่) ต้องได้ลำดับเดียวกับจอที่เดินทุกเฟรม
      const at = tb.s.map(clearAt), order = tb.s.map((_, i) => i).sort((a, b) => (at[a] < at[b] ? -1 : at[a] > at[b] ? 1 : a - b));
      order.forEach((si) => {
        const st = tb.s[si];
        if (eatTo(tb, ti, si, now)) ch = true;
        if (st.food.length && !st.on && !st.end) {
          const dead = Math.max(st.left, st.got) + T.hold;
          if (now >= dead) { st.end = dead; clearSeat(tb, ti, si, dead); ch = true; }
        }
      });
      for (const st of tb.s) if (st.free && now >= st.free) {
        Object.assign(st, { food: [], cur: -1, at: 0, left: 0, got: 0, end: 0, free: 0 });
        if (!st.on) st.who = '';
        ch = true;
      }
      const n = tb.jobs.length;
      tb.jobs = tb.jobs.filter((j) => { const end = endOf(j, ti); if (now < end) return true; if ('last' in tb) tb.last = Math.max(tb.last, end); return false; });
      if (tb.jobs.length !== n) ch = true;
      for (const k of invs) if (tb[k]?.st === 'ask' && now - tb[k].t > T.invite) { tb[k] = null; ch = true; }
    });
    return ch;
  }

  // ── อ่านสถานะ ────────────────────────────────────────────────
  /** หุ่นกำลังมาเก็บ/กำลังเก็บโต๊ะนี้อยู่ไหม (คนใหม่นั่งไม่ได้) · si = เฉพาะโต๊ะที่ si อยู่ */
  const clearing = (tb, ti, now, si = -1) => tb.jobs.some((j) => j.k === 'clear' && (si < 0 || j.s[0] >> 1 === si >> 1) && now < plan(j, ti).find((x) => x.k === 'bye').t0);
  /** กินไปแล้วเท่าไร 0..1 ของจานที่ i */
  function eaten(st, i, now) {
    const f = st.food[i];
    if (!f) return 0;
    let p = f.p;
    if (st.on && !st.end && st.cur === i) p += Math.max(0, now - eatFrom(st));
    return Math.max(0, Math.min(1, p / eatMs(f.id)));
  }
  /** กำลังกินจานไหนอยู่ → { i, id, ms ที่กินจานนี้มาแล้ว } · ไม่ได้กิน = null */
  function eatingNow(st, now) {
    if (!st.on || st.end || !st.food.length || now < eatFrom(st)) return null;
    const i = st.cur < 0 ? nextFood(st) : st.cur, f = st.food[i];
    return f ? { i, id: f.id, ms: f.p + now - eatFrom(st) } : null;
  }
  /** เหลือเวลากลับมากินต่อกี่มิลลิวินาที (ลุกไปทั้งที่ยังกินไม่หมด) · ไม่ได้นับอยู่ = null */
  function holdLeft(st, now) {
    if (!st.food.length || st.on || st.end || now < st.got) return null;
    return Math.max(0, Math.max(st.left, st.got) + T.hold - now);
  }
  function seatOf(state, who) {
    for (let ti = 0; ti < state.length; ti++) for (let si = 0; si < seats; si++) if (state[ti].s[si].on && state[ti].s[si].who === who) return { ti, si };
    return null;
  }
  /** who นั่งที่นี่ได้ไหม → '' ได้ · busy มีคนนั่ง · hold อาหารของคนอื่น · clean กำลังเก็บโต๊ะ */
  function sitBlock(state, ti, si, who, now) {
    const tb = state[ti], st = tb?.s[si];
    if (!st) return 'bad';
    if (st.on && st.who !== who) return 'busy';
    if (st.on) return '';
    if (clearing(tb, ti, now, si)) return 'clean';
    if (st.food.length && st.who !== who) return 'hold';
    return '';
  }
  /** ไม่มีลูกค้าเลยตั้งแต่เมื่อไร (ไม่มีคนนั่ง ไม่มีของ ไม่มีงาน) · มีลูกค้าอยู่ = 0 — เฉพาะสถานีที่มีช่อง last */
  const quietSince = (tb) => (tb.jobs.length || tb.s.some((s) => s.on || s.food.length) ? 0 : tb.last || 1);

  // ── คำสั่งจากผู้เล่น ──────────────────────────────────────────
  function standUp(state, who, now, except = null) {
    let hit = false;
    state.forEach((tb, ti) => tb.s.forEach((st, si) => {
      if (!st.on || st.who !== who || (except && except.ti === ti && except.si === si)) return;
      if (st.food.length && !st.end && now > eatFrom(st)) {
        const it = st.food[st.cur < 0 ? (st.cur = nextFood(st)) : st.cur];
        if (it) it.p = Math.min(eatMs(it.id), it.p + now - eatFrom(st));
      }
      st.on = 0; st.left = now;
      if (!st.food.length) st.who = '';
      tb[invOf(si)] = null;   // คนใดคนหนึ่งลุก = คำชวนเป็นอันยกเลิก
      if ('last' in tb) tb.last = Math.max(tb.last, now);
      hit = true;
    }));
    return hit;
  }
  /**
   * ทำคำสั่งหนึ่งครั้ง → { ok } หรือ { why }
   * m = { a: 'sit'|'stand'|'pick'|'ask'|'yes'|'no'|'off'|'order', ti, si, i, mine, gift }
   */
  function act(state, m, who, now) {
    advance(state, now);
    if (!who) return { why: 'bad' };
    if (m.a === 'stand') { standUp(state, who, now); advance(state, now); return { ok: 1 }; }
    if (m.a === 'sit') {
      const ti = m.ti | 0, si = Math.max(0, Math.min(seats - 1, m.si | 0)), why = sitBlock(state, ti, si, who, now);
      if (why) return { why };
      standUp(state, who, now, { ti, si });
      const tb = state[ti], st = tb.s[si];
      if (!st.on) {
        if ('last' in tb) { const q = quietSince(tb); if (q) { tb.nap = now - q; tb.woke = now; } }
        st.on = 1; st.who = who; st.at = now + T.settle; st.left = 0;
      }
      return { ok: 1 };
    }
    const me = seatOf(state, who);
    if (!me) return { why: 'seat' };
    const tb = state[me.ti], st = tb.s[me.si], fi = me.si ^ 1, fr = tb.s[fi], key = invOf(me.si), inv = tb[key];
    if (m.a === 'pick') {
      const i = m.i | 0, f = st.food[i];
      if (!f || st.end || f.p >= eatMs(f.id) || i === st.cur) return { why: 'bad' };
      if (now > eatFrom(st) && st.food[st.cur]) { const c = st.food[st.cur]; c.p = Math.min(eatMs(c.id), c.p + now - eatFrom(st)); }
      st.cur = i; st.at = now;
      return { ok: 1 };
    }
    if (m.a === 'ask') {
      if (!fr.on) return { why: 'alone' };
      if (st.food.length || fr.food.length) return { why: 'eating' };
      if (inv && inv.from !== me.si) return { why: 'wait' };
      tb[key] = { from: me.si, st: 'ask', t: now };
      return { ok: 1 };
    }
    if (m.a === 'yes' || m.a === 'no') {
      if (inv?.st !== 'ask' || inv.from === me.si) return { why: 'late' };
      if (m.a === 'yes') { inv.st = 'ok'; inv.t = now; } else tb[key] = null;
      return { ok: 1 };
    }
    if (m.a === 'off') { if (inv) tb[key] = null; return { ok: 1 }; }   // ยกเลิกคำชวน/เปลี่ยนใจ (ฝั่งไหนก็ได้)
    if (m.a === 'order') {
      const mine = cleanOrder(m.mine || [], menu), gift = cleanOrder(m.gift || [], menu);
      if (!mine || !gift || !(mine.length + gift.length)) return { why: 'bad' };
      if (inv && inv.from !== me.si && inv.st === 'ok') return { why: 'wait' };   // เพื่อนกำลังสั่งให้อยู่
      if (mine.length && st.food.length) return { why: 'eating' };
      if (gift.length && !(fr.on && !fr.food.length && inv?.st === 'ok' && inv.from === me.si)) return { why: 'gift' };
      const f = tb.s.map((_, i) => (i === me.si ? mine : i === fi ? gift : [])), s = f.map((_, i) => i).filter((i) => f[i].length);
      let job = V.merge ? tb.jobs.at(-1) : null;
      if (job && job.k === 'serve' && job.t0 > now && job.s[0] >> 1 === s[0] >> 1) { for (const i of s) job.f[i] = f[i]; job.s = [...job.s, ...s].sort((a, b) => a - b); }
      else job = addJob(tb, me.ti, 'serve', now + T.wait, s, f);
      const steps = plan(job, me.ti);
      for (const i of s) Object.assign(tb.s[i], { food: f[i].map((id) => ({ id, p: 0, tb: 0 })), cur: -1, at: now, left: 0, end: 0, free: 0 });
      for (const i of job.s) {   // เวลาที่จานถึงโต๊ะ (รวมออเดอร์แล้ว = ของคนที่สั่งก่อนขยับตาม)
        const food = tb.s[i].food;
        food.forEach((q, n) => { const x = steps.find((p) => p.k === 'place' && p.si === i && has(p, n)); q.tb = x.t0 + (x.t1 - x.t0) * T.land; });
        tb.s[i].got = Math.max(...food.map((q) => q.tb)) + 400;
      }
      tb[key] = null;
      return { ok: 1 };
    }
    return { why: 'bad' };
  }
  /** จานที่ i อยู่บนโต๊ะแล้วและยังไม่ถูกหยิบไปไหม */
  function onTable(tb, ti, si, i, now) {
    const f = tb.s[si].food[i];
    if (!f || now < f.tb) return false;
    for (const j of tb.jobs) {
      if (j.k !== 'clear' || !j.s.includes(si)) continue;
      const p = plan(j, ti).find((x) => x.k === 'pick' && x.si === si && has(x, i));
      if (p && now >= p.t0 + (p.t1 - p.t0) * T.grab) return false;
    }
    return true;
  }
  return { newState, invKey: invOf, plan, botAt, advance, clearing, eaten, eatingNow, holdLeft, seatOf, sitBlock, quietSince, act, onTable };
}
