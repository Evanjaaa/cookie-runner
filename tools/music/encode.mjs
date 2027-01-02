// tools/music/encode.mjs — แปลง WAV จาก render.mjs เป็น .m4a (AAC-LC 96k) ลง public/music/ แล้วตรวจว่าเล่นได้จริง
// ใช้: node tools/music/encode.mjs <โฟลเดอร์ที่มี wav> [ชื่อเพลง …] [--rate=128000]
//
// เครื่องนี้ไม่มี ffmpeg — ใช้ตัวเข้ารหัสเสียงใน Chrome (WebCodecs) แล้วห่อเป็นไฟล์ .m4a เองในไฟล์นี้
// เลือก .m4a เพราะ Safari/iPhone เล่นได้ทุกรุ่น · รอยต่อวนไม่ขึ้นกับตัวเข้ารหัส เพราะไฟล์ต่อหัว-ท้ายเผื่อไว้ข้างละ 0.3 วิ
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, sleep } from '../perf/lib/cdp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..'), out = join(root, 'public', 'music'), args = process.argv.slice(2).filter((a) => !a.startsWith('--')), dir = args[0], RATE = +(process.argv.find((a) => a.startsWith('--rate=')) || '').slice(7) || 96000;
const names = args.length > 1 ? args.slice(1) : readdirSync(dir).filter((f) => f.endsWith('.wav')).map((f) => f.slice(0, -4));
mkdirSync(out, { recursive: true });

// ── กล่อง MP4 ──
const u8 = (...a) => Buffer.from(a), u16 = (v) => { const b = Buffer.alloc(2); b.writeUInt16BE(v); return b; }, u32 = (v) => { const b = Buffer.alloc(4); b.writeUInt32BE(v >>> 0); return b; };
const box = (type, ...parts) => { const b = Buffer.concat(parts); return Buffer.concat([u32(b.length + 8), Buffer.from(type, 'latin1'), b]); };
const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
const desc = (tag, body) => Buffer.concat([u8(tag, 0x80, 0x80, 0x80, body.length), body]);
const MATRIX = Buffer.concat([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));
function m4a(frames, asc, sr) {
  const dur = frames.length * 1024, avg = Math.round(frames.reduce((a, f) => a + f.length, 0) * 8 * sr / dur);
  const esds = full('esds', 0, desc(3, Buffer.concat([u16(1), u8(0), desc(4, Buffer.concat([u8(0x40, 0x15, 0, 0x18, 0), u32(avg), u32(avg), desc(5, asc)])), desc(6, u8(2))])));
  const mp4a = box('mp4a', Buffer.alloc(6), u16(1), Buffer.alloc(8), u16(2), u16(16), Buffer.alloc(4), u32(sr * 65536), esds);
  const stbl = (off) => box('stbl', full('stsd', 0, u32(1), mp4a), full('stts', 0, u32(1), u32(frames.length), u32(1024)), full('stsc', 0, u32(1), u32(1), u32(frames.length), u32(1)),
    full('stsz', 0, u32(0), u32(frames.length), ...frames.map((f) => u32(f.length))), full('stco', 0, u32(1), u32(off)));
  const moov = (off) => box('moov', full('mvhd', 0, u32(0), u32(0), u32(sr), u32(dur), u32(0x10000), u16(0x100), Buffer.alloc(10), MATRIX, Buffer.alloc(24), u32(2)),
    box('trak', full('tkhd', 7, u32(0), u32(0), u32(1), u32(0), u32(dur), Buffer.alloc(8), u16(0), u16(0), u16(0x100), u16(0), MATRIX, u32(0), u32(0)),
      box('mdia', full('mdhd', 0, u32(0), u32(0), u32(sr), u32(dur), u16(0x55c4), u16(0)), full('hdlr', 0, u32(0), Buffer.from('soun'), Buffer.alloc(12), Buffer.from('SoundHandler\0')),
        box('minf', full('smhd', 0, u32(0)), box('dinf', full('dref', 0, u32(1), full('url ', 1))), stbl(off)))));
  const ftyp = box('ftyp', Buffer.from('M4A '), u32(0x200), Buffer.from('M4A mp42isom')), head = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(head), box('mdat', ...frames)]);
}

// ── หน้าเปล่าใน Chrome คุยกับเซิร์ฟเวอร์เล็ก ๆ ของสคริปต์นี้ (เฉพาะในเครื่อง) ──
const got = new Map(), server = createServer((q, r) => {
  const p = decodeURIComponent(q.url.slice(1));
  if (q.method === 'POST') { const a = []; q.on('data', (c) => a.push(c)); q.on('end', () => { got.set(p, Buffer.concat(a)); r.end('ok'); }); return; }
  if (p.endsWith('.wav')) { r.setHeader('Content-Type', 'audio/wav'); r.end(readFileSync(join(dir, p))); return; }
  if (p.endsWith('.m4a')) { r.setHeader('Content-Type', 'audio/mp4'); r.end(readFileSync(join(out, p))); return; }
  r.setHeader('Content-Type', 'text/html'); r.end('<!doctype html><title>encode</title>');
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://localhost:${server.address().port}/`, B = await launch({ gpu: false }), { cdp } = B;
try {
  await cdp.send('Page.navigate', { url: base });
  await sleep(700);
  for (const id of names) {
    const res = await cdp.evaluate(`(async () => {
      const ab = await (await fetch('/${id}.wav')).arrayBuffer(), dv = new DataView(ab), sr = dv.getUint32(24, true), pcm = new Int16Array(ab, 44), n = pcm.length / 2, out = []; let asc = null, err = null;
      const enc = new AudioEncoder({ output: (c, m) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); out.push(b); if (m && m.decoderConfig && m.decoderConfig.description) asc = new Uint8Array(m.decoderConfig.description.slice ? m.decoderConfig.description.slice(0) : m.decoderConfig.description.buffer); }, error: (e) => { err = e.message; } });
      enc.configure({ codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: 2, bitrate: ${RATE}, aac: { format: 'aac' } });
      const K = 4096;
      for (let i = 0; i < n; i += K) {
        const m = Math.min(K, n - i), f = new Float32Array(m * 2);
        for (let k = 0; k < m; k++) { f[k] = pcm[(i + k) * 2] / 32768; f[m + k] = pcm[(i + k) * 2 + 1] / 32768; }
        const d = new AudioData({ format: 'f32-planar', sampleRate: sr, numberOfFrames: m, numberOfChannels: 2, timestamp: Math.round(i / sr * 1e6), data: f });
        enc.encode(d); d.close();
        if (enc.encodeQueueSize > 40) await new Promise((r) => { enc.ondequeue = r; });
      }
      await enc.flush(); enc.close();
      if (err) return 'ERR ' + err;
      if (!asc) return 'ERR no config';
      const tot = out.reduce((a, b) => a + b.length, 0), body = new Uint8Array(4 + asc.length + out.length * 4 + tot + 4), v = new DataView(body.buffer); let o = 0;
      v.setUint32(o, asc.length); o += 4; body.set(asc, o); o += asc.length; v.setUint32(o, out.length); o += 4;
      for (const b of out) { v.setUint32(o, b.length); o += 4; } for (const b of out) { body.set(b, o); o += b.length; }
      await fetch('/${id}.aac', { method: 'POST', body });
      return 'ok ' + sr;
    })()`);
    if (!String(res).startsWith('ok')) throw new Error(id + ': ' + res);
    const sr = +String(res).slice(3), b = got.get(id + '.aac'), an = b.readUInt32BE(0), asc = b.subarray(4, 4 + an), cnt = b.readUInt32BE(4 + an), frames = [];
    let o = 8 + an, p = o + cnt * 4;
    for (let i = 0; i < cnt; i++, o += 4) { const l = b.readUInt32BE(o); frames.push(b.subarray(p, p + l)); p += l; }
    got.delete(id + '.aac');
    writeFileSync(join(out, id + '.m4a'), m4a(frames, asc, sr));
    // ตรวจ: เปิดไฟล์จริงด้วยตัวถอดรหัสของเบราว์เซอร์ เทียบกับต้นฉบับ (เลื่อนกี่ตัวอย่าง · ต่างกันกี่ dB)
    const chk = await cdp.evaluate(`(async () => {
      const w = new Int16Array(await (await fetch('/${id}.wav')).arrayBuffer(), 44), ab = await new OfflineAudioContext(2, 1, ${sr}).decodeAudioData(await (await fetch('/${id}.m4a')).arrayBuffer()), x = ab.getChannelData(0);
      const at = ${sr} * 20, W = 8192; let best = -1, bl = 0;
      for (let lag = -200; lag < 4200; lag++) { let c = 0; for (let i = 0; i < W; i += 4) c += w[(at + i) * 2] * x[at + i + lag]; if (c > best) { best = c; bl = lag; } }
      let s = 0, e = 0; for (let i = 0, n = Math.min(${sr} * 8, w.length / 2 - at, x.length - at - bl); i < n; i++) { const a = w[(at + i) * 2] / 32768, b = x[at + i + bl]; s += a * a; e += (a - b) ** 2; }
      return 'ยาว ' + ab.duration.toFixed(3) + ' เลื่อน ' + bl + ' ตัวอย่าง · ใกล้ต้นฉบับ ' + (10 * Math.log10(s / e)).toFixed(1) + ' dB';
    })()`);
    console.log(`${id}.m4a ${(statSync(join(out, id + '.m4a')).size / 1024).toFixed(0)} KB · ${chk}`);
  }
} finally { await B.close(); server.close(); }
process.exit(0);
