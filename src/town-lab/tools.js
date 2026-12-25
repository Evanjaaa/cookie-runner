// src/town-lab/tools.js — คำนวณการจัดวาง (ไม่แตะหน้าเว็บ เทสด้วย node ได้)
//   size(q) = [ซ้าย, ขวา] ระยะจากจุดยึดที่ภาพกินที่จริง (art.js วัดจากภาพ)
import { PIECES, BANKS, MID, TYPES, rowOf } from '../town/plan/pieces.js';

/** ช่วงที่ชิ้นนี้กินที่ในเมือง */
export function span(q, size) { const [l, r] = size(q), s = q.s || 1; return q.f ? [q.x - r * s, q.x - l * s] : [q.x + l * s, q.x + r * s]; }
export const bound = (list, size) => list.reduce(([a, b], q) => { const [l, r] = span(q, size); return [Math.min(a, l), Math.max(b, r)]; }, [Infinity, -Infinity]);
export const bankOf = (q) => PIECES[q.t].bank ?? (q.x < MID ? 0 : 1);
export const isBig = (q) => !!PIECES[q.t].only && q.t !== 'land' && q.t !== 'yarn';

/** ของที่ซ้อน/แตะกัน = ก้อนเดียวกัน (ร้านกับโคมข้างร้าน ลานเครื่องเล่นทั้งลาน) เรียงซ้ายไปขวา */
export function clusters(list, size, gap = 6) {
  const a = list.map((q) => ({ q, s: span(q, size) })).sort((p, q) => p.s[0] - q.s[0]), out = [];
  for (const { q, s } of a) { const c = out.at(-1); if (c && s[0] < c.r + gap) { c.items.push(q); c.r = Math.max(c.r, s[1]); } else out.push({ items: [q], l: s[0], r: s[1] }); }
  return out;
}

/** เลื่อนทั้งชุด dx แล้วยังอยู่บนฝั่งเดียวกันไม่ทับสะพาน · bank = ฝั่งที่ปลายนิ้วอยู่ (null = คงฝั่งเดิมของแต่ละชิ้น) */
export function clampMove(set, dx, bank, size) {
  const banks = new Set(set.map(bankOf)), fixed = set.some((q) => PIECES[q.t].bank != null), b = bank == null || fixed || banks.size > 1 ? null : bank;
  let lo = -Infinity, hi = Infinity;
  for (const q of set) { const [l, r] = span(q, size), [a, z] = BANKS[b ?? bankOf(q)]; lo = Math.max(lo, a - l); hi = Math.min(hi, z - r); }
  return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, dx));
}

const MARGIN = 24;
/**
 * ดูดเข้าตำแหน่งสวย: ชิดขอบ · เว้นขอบ · ตรงกลาง · กึ่งกลางช่องว่างระหว่างเพื่อนบ้าน
 * [L, R] = ขอบของชุดที่ลากอยู่ · others = ชิ้นอื่น · tol = ระยะดูด → { dx, guide: { x, text } | null }
 */
export function snap([L, R], others, size, tol) {
  const C = (L + R) / 2, near = others.map((q) => [q, span(q, size)]).filter(([, [l, r]]) => r > L - 900 && l < R + 900), best = { d: tol, dx: 0, guide: null };
  const tryAt = (d, x, text, bias = 0) => { const v = Math.abs(d) + bias; if (v < best.d) Object.assign(best, { d: v, dx: d, guide: { x, text } }); };
  const left = Math.max(...near.filter(([, s]) => s[1] <= L + tol * 2).map(([, s]) => s[1])), right = Math.min(...near.filter(([, s]) => s[0] >= R - tol * 2).map(([, s]) => s[0]));
  if (right - left > R - L && Number.isFinite(right - left)) tryAt((left + right) / 2 - C, (left + right) / 2, 'กลางช่องว่างพอดี', -tol * 0.4);
  for (const [, [l, r]] of near) {
    tryAt(r - L, r, 'ชิดขอบ'); tryAt(l - R, l, 'ชิดขอบ');
    tryAt((l + r) / 2 - C, (l + r) / 2, 'ตรงกลางพอดี', tol * 0.15);
    tryAt(l - L, l, 'ขอบซ้ายตรงกัน', tol * 0.3); tryAt(r - R, r, 'ขอบขวาตรงกัน', tol * 0.3);
    tryAt(r + MARGIN - L, r + MARGIN, 'เว้นระยะ', tol * 0.3); tryAt(l - MARGIN - R, l - MARGIN, 'เว้นระยะ', tol * 0.3);
  }
  return best;
}

/**
 * ดันของข้าง ๆ ให้พ้นชุดที่ลาก: คิดจากตำแหน่งตอนเริ่มลาก (at) เสมอ ลากออก = ของกลับที่เดิม · ลากเลยกลางร้านข้าง ๆ = สลับที่กัน
 * → { dx: ระยะที่ลากได้จริง, moved: Map(ชิ้น → x ใหม่) }
 */
const SPACE = 12;
export function push(set, dx, others, at, size) {
  const at0 = (q) => ({ ...q, x: at.get(q) ?? q.x }), home = bound(set.map(at0), size), b = PIECES[set[0].t].bank ?? ((home[0] + home[1]) / 2 + dx < MID ? 0 : 1), [bl, br] = BANKS[b];
  const cl = clusters(others.filter((q) => !q.k && rowOf(q) === 'road' && bankOf(at0(q)) === b).map((q) => Object.assign(at0(q), { src: q })), size);
  const solve = (d) => {
    const moved = new Map(), mid = (home[0] + home[1]) / 2 + d; let over = 0;
    for (const dir of [1, -1]) {
      const side = cl.filter((c) => (c.l + c.r) / 2 >= mid === dir > 0); if (dir < 0) side.reverse();
      let edge = home[dir > 0 ? 1 : 0] + d, prev = null;
      for (const c of side) {
        const [near, far] = dir > 0 ? [c.l, c.r] : [c.r, c.l], gap = prev == null ? SPACE : Math.max(0, Math.min(SPACE, (near - prev) * dir)), v = Math.max(0, (edge + gap * dir - near) * dir) * dir;
        if (v) for (const q of c.items) moved.set(q.src, q.x + v);
        edge = far + v; prev = far;
      }
      const o = dir > 0 ? edge - br : bl - edge; if (side.length && o > 0) over = dir * o;
    }
    return { moved, over };
  };
  let r = solve(dx); if (r.over) { dx -= r.over; r = solve(dx); }
  return { dx, moved: r.moved };
}

/** เว้นระยะเท่ากัน: ก้อนแรกกับก้อนสุดท้ายอยู่ที่เดิม ที่เหลือเกลี่ยช่องว่างให้เท่ากัน · คืนจำนวนก้อน */
export function distribute(set, size) {
  const c = clusters(set.filter((q) => !q.k), size); if (c.length < 3) return c.length;
  const gap = (c.at(-1).r - c[0].l - c.reduce((s, o) => s + o.r - o.l, 0)) / (c.length - 1); let x = c[0].r + gap;
  for (const o of c.slice(1, -1)) { const d = x - o.l; o.items.forEach((q) => { q.x = tidy(q.x + d); }); x += o.r - o.l + gap; }
  return c.length;
}
export const tidy = (x) => Math.round(x * 10) / 10;

/** ช่องว่างถึงเพื่อนบ้านซ้าย/ขวาที่ไม่ได้ซ้อนกัน → [[จาก, ถึง] | null, …] */
export function gaps([L, R], others, size) {
  let a = null, b = null;
  for (const q of others) { const [l, r] = span(q, size); if (r <= L && (a == null || r > a)) a = r; if (l >= R && (b == null || l < b)) b = l; }
  return [a == null ? null : [a, L], b == null ? null : [R, b]];
}

/** ตรวจผัง: ชิ้นที่ยังไม่ได้วาง + ร้าน/โซนที่ทับกัน (ของประดับข้างหม้อหรือชายคาเกยกันนิดหน่อยไม่นับ) */
export function check(items, size) {
  const have = new Set(items.map((q) => q.t)), missing = TYPES.filter((t) => PIECES[t].only && !have.has(t)), big = items.filter(isBig).map((q) => [q, span(q, size)]).sort((a, b) => a[1][0] - b[1][0]), overlap = [];
  for (let i = 0; i < big.length; i++) for (let j = i + 1; j < big.length && big[j][1][0] < big[i][1][1] - 40; j++) overlap.push([big[i][0], big[j][0], Math.round(Math.min(big[i][1][1], big[j][1][1]) - big[j][1][0])]);
  return { missing, overlap };
}
