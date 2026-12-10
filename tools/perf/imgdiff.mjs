// tools/perf/imgdiff.mjs — เทียบภาพสองภาพทีละพิกเซล (ตัวเดียวกับ imgdiff.py แต่ไม่ต้องมี Python — เครื่องหลักใหม่ไม่มี Python)
//   node tools/perf/imgdiff.mjs a.png b.png [diff.png]  → JSON หนึ่งบรรทัด
// เกณฑ์ผู้ใช้: เหมือนทุกพิกเซล หรือต่างเป็นจุดเดี่ยวตามขอบ ≤ 12/255 ไม่รวมเป็นกลุ่ม
// อ่าน PNG ได้เฉพาะแบบที่ Chrome ส่งออก (8 บิต · RGBA/RGB · ไม่สลับแถว) — พอสำหรับภาพจาก canvas.toDataURL / Page.captureScreenshot
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync, deflateSync } from 'node:zlib';

export function readPng(file) {
  const b = readFileSync(file);
  let p = 8, w = 0, h = 0, depth = 0, type = 0, inter = 0;
  const idat = [];
  while (p < b.length) {
    const len = b.readUInt32BE(p), tag = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + len);
    if (tag === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; type = d[9]; inter = d[12]; }
    else if (tag === 'IDAT') idat.push(d);
    else if (tag === 'IEND') break;
    p += 12 + len;
  }
  const ch = { 6: 4, 2: 3, 0: 1, 4: 2 }[type];
  if (depth !== 8 || !ch || inter) throw new Error(`PNG แบบนี้อ่านไม่ได้ (depth ${depth} type ${type} interlace ${inter}) ${file}`);
  const raw = inflateSync(Buffer.concat(idat)), stride = w * ch, out = new Uint8Array(w * h * 4);
  let prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? cur[i - ch] : 0, up = prev[i], c = i >= ch ? prev[i - ch] : 0;
      let v = row[i];
      if (f === 1) v += a;
      else if (f === 2) v += up;
      else if (f === 3) v += (a + up) >> 1;
      else if (f === 4) { const pp = a + up - c, pa = Math.abs(pp - a), pb = Math.abs(pp - up), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      cur[i] = v & 255;
    }
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4, s = x * ch;
      if (ch === 4) { out[o] = cur[s]; out[o + 1] = cur[s + 1]; out[o + 2] = cur[s + 2]; out[o + 3] = cur[s + 3]; }
      else if (ch === 3) { out[o] = cur[s]; out[o + 1] = cur[s + 1]; out[o + 2] = cur[s + 2]; out[o + 3] = 255; }
      else if (ch === 2) { out[o] = out[o + 1] = out[o + 2] = cur[s]; out[o + 3] = cur[s + 1]; }
      else { out[o] = out[o + 1] = out[o + 2] = cur[s]; out[o + 3] = 255; }
    }
    [prev, cur] = [cur, prev];
  }
  return { w, h, data: out };
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
export function writePngRGB(file, w, h, rgb) {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
  const chunk = (tag, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(tag, 'latin1'), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}

export function imgDiff(fa, fb, outFile) {
  const A = readPng(fa), B = readPng(fb);
  if (A.w !== B.w || A.h !== B.h) return { same: false, error: `size ${A.w}x${A.h} vs ${B.w}x${B.h}` };
  const W = A.w, H = A.h, d = new Uint8Array(W * H);
  let n = 0, max = 0, over12 = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < W * H; i++) {
    const o = i * 4;
    const v = Math.max(Math.abs(A.data[o] - B.data[o]), Math.abs(A.data[o + 1] - B.data[o + 1]), Math.abs(A.data[o + 2] - B.data[o + 2]), Math.abs(A.data[o + 3] - B.data[o + 3]));
    d[i] = v;
    if (v) {
      n++; if (v > max) max = v; if (v > 12) over12++;
      const x = i % W, y = (i / W) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const out = { same: n === 0, diffPx: n, max, px: W * H };
  if (n) {
    out.bbox = [x0, y0, x1, y1];
    out.over12 = over12;
    if (n <= 300000) {
      // กลุ่มที่ติดกัน (8 ทิศ) — จุดเดี่ยวตามขอบ vs ก้อน
      const seen = new Uint8Array(W * H), stack = [];
      let groups = 0, biggest = 0, isolated = 0;
      for (let i = 0; i < W * H; i++) {
        if (!d[i] || seen[i]) continue;
        groups++; let size = 0; stack.push(i); seen[i] = 1;
        while (stack.length) {
          const j = stack.pop(); size++;
          const x = j % W, y = (j / W) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const X = x + dx, Y = y + dy;
            if ((dx || dy) && X >= 0 && Y >= 0 && X < W && Y < H) { const k = Y * W + X; if (d[k] && !seen[k]) { seen[k] = 1; stack.push(k); } }
          }
        }
        if (size > biggest) biggest = size;
        if (size === 1) isolated++;
      }
      out.groups = groups; out.biggestGroup = biggest; out.isolated = isolated;
    }
    out.pass = max <= 12 && (out.biggestGroup ?? 99) <= 1;
    if (outFile) {
      const rgb = new Uint8Array(W * H * 3);
      for (let i = 0; i < W * H; i++) {
        const o = i * 4, base = (((A.data[o] + A.data[o + 1] + A.data[o + 2]) / 3) * 0.25) | 0;
        rgb[i * 3] = d[i] ? 255 : Math.min(255, d[i] * 20); rgb[i * 3 + 1] = base; rgb[i * 3 + 2] = base;
      }
      writePngRGB(outFile, W, H, rgb);
    }
  } else out.pass = true;
  return out;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/').replace(/^\//, '')}` || process.argv[1]?.endsWith('imgdiff.mjs')) {
  const [a, b, o] = process.argv.slice(2);
  if (a && b) console.log(JSON.stringify(imgDiff(a, b, o)));
}
