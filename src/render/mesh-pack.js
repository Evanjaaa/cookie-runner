// ตาข่ายรอยแก้ชุดบนท่าวิ่ง/กระโดดแบบ "คิดเสร็จเก็บเป็นไฟล์" — ผู้ใช้ 15 ธ.ค. 2026: "เข้ามาทดสอบบางทีมันชอบเป็นท่าวิ่งเก่า"
// ─────────────────────────────────────────────────────────────
// เดิมคิดตาข่าย ~100 ผืนใหม่ทุกครั้งที่เปิดหน้า (ครึ่งหนึ่งของเวลาเตรียมชุด) → ระหว่างเตรียมน้องวิ่งท่าเก่า
// ไฟล์ public/skins/sweet2/mesh.bin ทำด้วย tools/bake-moji-mesh.mjs — จัดชุดใน fit-lab ใหม่แล้วต้องรันอีกครั้ง
// ผืนไหนไม่ตรงกับขั้นแก้ปัจจุบัน (ลืมรัน / เพิ่งแก้) หรือโหลดไฟล์ไม่ได้ = คิดสดแบบเดิม ภาพถูกเสมอ แค่ช้ากว่า

const MAGIC = 0x4d4d5a31;   // "MMZ1" · เปลี่ยนสูตรตาข่าย (layer-mesh.js) หรือรูปแบบไฟล์ = เปลี่ยนเลขนี้แล้วทำไฟล์ใหม่
/** ลายนิ้วมือของขั้นแก้ (ตัวเลขในไฟล์จัดชุดตรง ๆ — ได้ค่าเดียวกันทุกเครื่อง) */
export function opsKey(ed) {
  let a = 0x811c9dc5 | 0, b = ed.solid ? 7 : 1;
  const add = (v) => { const q = Math.round(v * 1024) | 0; a = Math.imul(a ^ q, 16777619); b = Math.imul(b + q, 1540483477) ^ (b >>> 13); };
  for (const o of ed.ops) {
    for (let i = 0; i < o.k.length; i++) add(o.k.charCodeAt(i));
    for (const L of [o.p, o.m, o.r, o.n, o.q]) { add(L ? L.length : -1); if (L) for (let j = 0; j < L.length; j++) add(L[j]); }
    if (o.k === 'warp') { add(o.v ? 1 : 0); add(o.s ?? 0.7); }
  }
  return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36) + '.' + ed.ops.length;
}
const near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < 0.5);
let pack = null;   // ลายนิ้วมือ → [{ box, mesh }]
/** ตาข่ายสำเร็จของรอยแก้ ed · ไม่มี = null (คิดสด) */
export function packedMesh(ed) {
  const L = pack?.get(opsKey(ed));
  return L?.find((e) => near(e.box, ed.box))?.mesh || null;
}
let job = null;
/** โหลดไฟล์ครั้งเดียว · เสร็จเสมอ (โหลดไม่ได้ / เบราว์เซอร์แตกไฟล์ไม่ได้ = ไม่มีตาข่ายสำเร็จ) */
export function loadMeshPack(url) {
  return (job ||= (async () => {
    try {
      if (typeof DecompressionStream === 'undefined') return false;
      const r = await fetch(url, { signal: AbortSignal.timeout?.(8000) });
      if (!r.ok) return false;
      pack = readPack(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      return !!pack;
    } catch (e) { console.warn('โหลดตาข่ายชุดไม่ได้ → คิดสด', e); return false; }
  })());
}

// ── รูปแบบไฟล์ (ก่อนบีบ gzip) ──
// MAGIC, จำนวนผืน · ต่อผืน: ลายนิ้วมือ, กรอบ 4 ค่า, จำนวนจุด/ดัชนี, [ต่ำสุด, ช่อง] ของ x y u v · จุด uint16 เก็บส่วนต่างทีละช่อง · ดัชนีนับถอยจากจุดใหม่สุด
// แยกไบต์ต่ำ/สูงเป็นคนละช่วง = gzip บีบได้เล็กกว่า
/** list = [{ key, box, V: Float32Array(n × 8), I }] (จุดเรียงตามที่ใช้ครั้งแรก) → Uint8Array · ใช้ในเครื่องมือทำไฟล์เท่านั้น */
export function writePack(list) {
  const head = [], lo = [], hi = [], put = (v) => { v &= 0xffff; lo.push(v & 255); hi.push(v >> 8); };
  for (const { key, box, V, I } of list) {
    const n = V.length / 8, rng = [];
    if (n > 65535) throw new Error('ตาข่ายใหญ่เกิน ' + key);
    for (let c = 0; c < 4; c++) {
      let a = Infinity, b = -Infinity;
      for (let i = 0; i < n; i++) { const v = V[i * 8 + c]; if (v < a) a = v; if (v > b) b = v; }
      const st = (b - a) / 65535 || 1;
      rng.push(a, st);
      let p = 0;
      for (let i = 0; i < n; i++) { const q = Math.round((V[i * 8 + c] - a) / st); put(q - p); p = q; }
    }
    let top = 0;
    for (const i of I) { if (i > top) throw new Error('จุดไม่เรียงตามที่ใช้'); put(top - i); if (i === top) top++; }
    head.push({ key, box: [...box], n, m: I.length, rng });
  }
  const H = new TextEncoder().encode(JSON.stringify(head)), N = lo.length, out = new Uint8Array(12 + H.length + N * 2), dv = new DataView(out.buffer);
  dv.setUint32(0, MAGIC); dv.setUint32(4, H.length); dv.setUint32(8, N);
  out.set(H, 12); out.set(lo, 12 + H.length); out.set(hi, 12 + H.length + N);
  return out;
}
function readPack(buf) {
  const dv = new DataView(buf);
  if (dv.getUint32(0) !== MAGIC) return null;
  const hn = dv.getUint32(4), N = dv.getUint32(8), B = new Uint8Array(buf), head = JSON.parse(new TextDecoder().decode(B.subarray(12, 12 + hn)));
  const lo = B.subarray(12 + hn, 12 + hn + N), hi = B.subarray(12 + hn + N), map = new Map();
  let o = 0;
  for (const { key, box, n, m, rng } of head) {
    const V = new Float32Array(n * 8), I = new Uint32Array(m);
    for (let c = 0; c < 4; c++) {
      const a = rng[c * 2], st = rng[c * 2 + 1];
      let p = 0;
      for (let i = 0; i < n; i++, o++) { p = (p + (lo[o] | (hi[o] << 8))) & 0xffff; V[i * 8 + c] = a + p * st; }
    }
    let top = 0;
    for (let k = 0; k < m; k++, o++) { const i = top - (lo[o] | (hi[o] << 8)); I[k] = i; if (i === top) top++; }
    if (!map.has(key)) map.set(key, []);
    map.get(key).push({ box, mesh: { V, I } });   // outfit-gl.js คิดทิศ/อัตราย่อเองตอนใช้ครั้งแรก
  }
  return map;
}
