// node tools/perf/town-cafe-server.mjs — ห้องออนไลน์ของลานอาหาร + ลานปิกนิก (สองสายในเครื่อง ไม่แตะเซิร์ฟเวอร์จริง)
// ต้องมี miniflare — ดู lib/worker.mjs
import assert from 'node:assert/strict';
import { startWorker } from './lib/worker.mjs';

const mf = await startWorker(8797);
const O = 'http://localhost:5181';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function cat(name, cid) {
  const res = await mf.dispatchFetch('http://127.0.0.1:8797/castle?room=castle-1', { headers: { Upgrade: 'websocket', Origin: O } });
  const ws = res.webSocket, log = [];
  assert.ok(ws, 'ต่อสายไม่ได้ ' + res.status); ws.accept();
  ws.addEventListener('message', (e) => { if (e.data !== 'pong') log.push(JSON.parse(e.data)); });
  const send = (m) => ws.send(JSON.stringify(m));
  send({ t: 'hi', name, cid, w: 'town', x: 975, y: 330 });
  const next = async (f, ms = 3000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(15)) { const i = log.findIndex(f); if (i >= 0) return log.splice(0, i + 1).at(-1); } throw Error(name + ' ไม่ได้รับข้อความที่รอ ' + f); };
  const w = await next((m) => m.t === 'welcome');
  return { ws, send, next, log, w, id: w.id };
}
let bad = 0;
try {
  const caps = await mf.dispatchFetch('http://127.0.0.1:8797/caps', { headers: { Origin: O } });
  assert.deepEqual(await caps.json(), { town: 1, picnic: 1 });
  assert.equal((await mf.dispatchFetch('http://127.0.0.1:8797/caps', { headers: { Origin: 'https://evil.example' } })).status, 403);
  const A = await cat('ส้ม', 'aaaaaaaaaaaaaaaaaaaa'), B = await cat('ขาว', 'bbbbbbbbbbbbbbbbbbbb');
  assert.equal(A.w.cafe.length, 3); assert.equal(B.w.peers[0].x, 975);
  A.send({ t: 'st', w: 'town', x: 14200, y: 330 });
  assert.equal((await B.next((m) => m.t === 'st')).x, 14200, 'ตำแหน่งไกล ๆ ในเมืองไม่โดนตัด');
  A.send({ t: 'st', w: 'town', x: 15900, y: 330, vx: 8.4, fx: 'sg<x>b' });
  const p = await B.next((m) => m.t === 'st');
  assert.deepEqual([p.x, p.vx, p.fx], [15900, 8.4, 'sgb'], 'เพื่อนเห็นฤทธิ์น้ำยาและความเร็วตอนซิ่ง · ตัวอักษรอื่นถูกตัดทิ้ง');
  A.send({ t: 'cafe', a: 'sit', ti: 1, si: 0 });
  assert.equal((await B.next((m) => m.t === 'cafe')).cafe[1].s[0].who, A.id);
  B.send({ t: 'cafe', a: 'sit', ti: 1, si: 0 });
  assert.equal((await B.next((m) => m.t === 'cafeno')).why, 'busy');
  B.send({ t: 'cafe', a: 'sit', ti: 1, si: 1 }); await A.next((m) => m.t === 'cafe' && m.cafe[1].s[1].on);
  A.send({ t: 'cafe', a: 'order', mine: ['omurice'], gift: ['soda'], n: 7 });
  assert.deepEqual(await A.next((m) => m.t === 'cafeno'), { t: 'cafeno', a: 'order', n: 7, why: 'gift' }, 'เพื่อนยังไม่รับ = สั่งให้ไม่ได้');
  A.send({ t: 'cafe', a: 'ask' }); await B.next((m) => m.t === 'cafe' && m.cafe[1].inv?.st === 'ask');
  B.send({ t: 'cafe', a: 'yes' }); await A.next((m) => m.t === 'cafe' && m.cafe[1].inv?.st === 'ok');
  A.send({ t: 'cafe', a: 'order', mine: ['omurice'], gift: ['soda', 'cake'], n: 8 });
  assert.equal((await A.next((m) => m.t === 'cafeno')).why, '');
  const st = await B.next((m) => m.t === 'cafe' && m.cafe[1].jobs.length);
  assert.deepEqual(st.cafe[1].s.map((s) => s.food.map((f) => f.id)), [['omurice'], ['soda', 'cake']]);
  assert.ok(!JSON.stringify(st).includes('aaaaaaaa') && !JSON.stringify(B.log).includes('aaaaaaaa'), 'รหัสลับของแท็บไม่หลุดไปหาคนอื่น');
  // ลานปิกนิก: 4 ที่นั่งในสถานีเดียว · ไม่ปนกับลานอาหาร · สองคนโต๊ะเดียวกันสั่งไล่กัน = มาเที่ยวเดียวกัน
  assert.equal(A.w.picnic.length, 1); assert.equal(A.w.picnic[0].s.length, 4);
  const C = await cat('ชมพู', 'cccccccccccccccccccc'), D = await cat('ฟ้า', 'dddddddddddddddddddd');
  C.send({ t: 'picnic', a: 'sit', ti: 0, si: 3 });
  assert.equal((await D.next((m) => m.t === 'picnic')).picnic[0].s[3].who, C.id);
  D.send({ t: 'picnic', a: 'sit', ti: 0, si: 3 });
  assert.equal((await D.next((m) => m.t === 'picnicno')).why, 'busy');
  D.send({ t: 'picnic', a: 'sit', ti: 0, si: 2 }); await C.next((m) => m.t === 'picnic' && m.picnic[0].s[2].on);
  C.send({ t: 'picnic', a: 'order', mine: ['omurice'], n: 1 });
  assert.equal((await C.next((m) => m.t === 'picnicno')).why, 'bad', 'เมนูของอีกร้านสั่งที่นี่ไม่ได้');
  C.send({ t: 'picnic', a: 'order', mine: ['nekosand', 'lychee'], n: 2 });
  D.send({ t: 'picnic', a: 'order', mine: ['flowertart', 'matcha'], n: 3 });
  assert.equal((await C.next((m) => m.t === 'picnicno' && m.n === 2)).why, ''); assert.equal((await D.next((m) => m.t === 'picnicno' && m.n === 3)).why, '');
  const pic = await C.next((m) => m.t === 'picnic' && m.picnic[0].s[2].food.length);
  assert.deepEqual([pic.picnic[0].jobs.length, pic.picnic[0].jobs[0].s, pic.cafe], [1, [2, 3], undefined], 'ถาดเดียวสองคน · ไม่ส่งก้อนของลานอาหารมาด้วย');
  assert.ok(!JSON.stringify(pic).includes('cccccccc'), 'รหัสลับของแท็บไม่หลุด');
  C.ws.close(1000, 'x'); await D.next((m) => m.t === 'picnic' && !m.picnic[0].s[3].on);
  const C2 = await cat('ชมพู', 'cccccccccccccccccccc');
  assert.equal(C2.w.picnic[0].s[3].who, C2.id); assert.equal(C2.w.picnic[0].s[3].food.length, 2);
  D.send({ t: 'st', w: 'hall', x: 400, y: 330 }); assert.equal((await C2.next((m) => m.t === 'picnic' && !m.picnic[0].s[2].on)).picnic[0].s[2].food.length, 2);
  for (const m of [{ t: 'picnic' }, { t: 'picnic', a: 'sit', ti: 9, si: 99 }, { t: 'picnic', a: 'order', mine: [{}, 5], gift: 'z' }, { t: 'picnic', a: 'stand' }]) D.send(m);
  C2.ws.close(1000, 'x'); D.ws.close(1000, 'x');
  A.log.length = B.log.length = 0;
  // สายหลุดแล้วต่อใหม่ด้วยรหัสแท็บเดิม → ได้อาหารเดิมคืน
  A.ws.close(1000, 'x');
  const left = await B.next((m) => m.t === 'cafe' && !m.cafe[1].s[0].on);
  assert.equal(left.cafe[1].s[0].food.length, 1);
  const A2 = await cat('ส้ม', 'aaaaaaaaaaaaaaaaaaaa');
  assert.notEqual(A2.id, A.id); assert.equal(A2.w.cafe[1].s[0].who, A2.id);
  A2.send({ t: 'cafe', a: 'sit', ti: 1, si: 0 });
  assert.equal((await B.next((m) => m.t === 'cafe' && m.cafe[1].s[0].on)).cafe[1].s[0].who, A2.id);
  // เข้าร้าน = ลุกจากโต๊ะ
  B.send({ t: 'st', w: 'away', x: 400, y: 330 });
  assert.equal((await A2.next((m) => m.t === 'cafe' && !m.cafe[1].s[1].on)).cafe[1].s[1].food.length, 2);
  // แตะข้อมูลเพี้ยน ๆ แล้วห้องไม่ล้ม
  for (const m of [{ t: 'cafe' }, { t: 'cafe', a: 'order', mine: 'x', gift: { a: 1 } }, { t: 'cafe', a: 'sit', ti: 99 }, { t: 'cafe', a: 'pick', i: -5 }]) A2.send(m);
  A2.send({ t: 'cafe', a: 'sit', ti: 2, si: 1 });
  assert.equal((await B.next((m) => m.t === 'cafe' && m.cafe[2].s[1].on)).cafe[2].s[1].who, A2.id);
  console.log('ผ่านครบ: caps · ลานปิกนิก · นั่ง · ที่ไม่ว่าง · ชวน/รับ · สั่งให้เพื่อน · รหัสลับไม่หลุด · ต่อสายใหม่ได้อาหารเดิม · เข้าร้าน=ลุก · ข้อมูลเพี้ยน');
} catch (e) { bad = 1; console.error(e); }
await mf.dispose();
process.exit(bad);
