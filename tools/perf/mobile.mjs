// node tools/perf/mobile.mjs <Wi-Fi IPv4>   (ไม่ระบุ = ทดสอบบนเครื่องเดียว)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import { isIPv4 } from 'node:net';

const here = path.dirname(fileURLToPath(import.meta.url));
const pair = process.argv[4];
if (pair && !/^pair-[a-zA-Z0-9_-]{6}$/.test(pair)) throw Error('ชื่อชุดทดสอบไม่ถูกต้อง');
fs.mkdirSync(path.join(here,'out'),{recursive:true});
const host = process.argv[2] || '127.0.0.1';
if (!isIPv4(host) || !/^(127\.0\.0\.1$|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) throw Error('ใช้ IPv4 ภายในเท่านั้น');
const port = Number(process.argv[3] || 5411);
const origin = 'http://' + host + ':' + port;
const key = randomBytes(16).toString('hex');
const out = fs.mkdtempSync(path.join(here, 'out', 'mobile-'));
const types = { js:'text/javascript', css:'text/css', html:'text/html', png:'image/png', jpg:'image/jpeg',
  svg:'image/svg+xml', webp:'image/webp', ico:'image/x-icon', mp3:'audio/mpeg', mp4:'video/mp4', webmanifest:'application/manifest+json' };
const files = new Map();
for (const [side, name] of [['A','batch0'], ['B','phase4']]) {
  const root = pair ? path.join(here,'out',pair,side) : path.join(here, 'out', name + '-build');
  let offline = false;
  for (const rel of fs.readdirSync(root, { recursive:true })) {
    const file = path.join(root, rel);
    const ext = path.extname(rel).slice(1);
    if (!Object.hasOwn(types, ext) || (ext === 'html' && !['index.html','town.html'].includes(rel))) continue;
    if (!fs.realpathSync(file).startsWith(fs.realpathSync(root) + path.sep)) throw Error('ไฟล์อยู่นอก build');
    if (ext === 'js') {
      const src = fs.readFileSync(file, 'utf8');
      if (/https?:\/\/[\w.-]+\.supabase\.|[\w.-]+\.workers\.dev/i.test(src)) throw Error('พบปลายทางออนไลน์');
      offline ||= src.includes('127.0.0.1:1');
    }
    files.set('/' + side + '/' + rel.replaceAll('\\','/'), {file,ext});
  }
  if (!offline) throw Error('ต้องใช้ build สำหรับทดสอบออฟไลน์');
}
const menu = fs.readFileSync(path.join(here, 'mobile.html'));
const meter = fs.readFileSync(path.join(here, 'inject/mobile.js'),'utf8')
  .replace('meowzing-test-',path.basename(out)+'-');
const rows = new Map();
const valid = r => r && /^[a-f0-9]{16}$/.test(r.id) && typeof r.id === 'string'
  && ['A','B'].includes(r.side) && ['home','run','town','long'].includes(r.scene)
  && ['seq','ms','frames','width','height','dpr','errors'].every(k => Number.isSafeInteger(r[k]) && r[k]>=0 && r[k]<=3600000)
  && r.ms>0 && r.ms<=60000 && Array.isArray(r.gaps) && r.gaps.length<=4000
  && r.gaps.every(n => Number.isInteger(n) && n>=0 && n<=600000)
  && (Object.keys(r).length===11 || (Object.keys(r).length===13
    && ['interval','panel','hidden','complete','stop','pagehide'].includes(r.reason)
    && Array.isArray(r.marks) && r.marks.length<=100
    && r.marks.every(m=>m && Object.keys(m).length===4 && Number.isInteger(m.frame)
      && m.frame>=0 && m.frame<=r.frames && [m.stage,m.gate,m.event].every(s=>typeof s==='string' && /^[\w-]{0,64}$/.test(s)))));

function summary() {
  const groups = {};
  for (const row of rows.values()) {
    const k = row.side + '-' + row.scene;
    const g = groups[k] ??= {ms:0, frames:0, gaps:[], errors:0};
    g.ms += row.ms; g.frames += row.frames; g.errors += row.errors;
    g.gaps.push(...row.gaps);
  }
  for (const g of Object.values(groups)) {
    const a = g.gaps.sort((a,b)=>a-b);
    g.fps = +(1000*g.frames/g.ms).toFixed(1);
    g.p95 = a.length>=20 ? a[Math.ceil(a.length*.95)-1]/10 : null;
    g.max = a.length ? a.at(-1)/10 : null;
    g.spikes = a.filter(n=>n>500).length;
    delete g.gaps;
  }
  return groups;
}
const server = http.createServer(async (req,res) => {
  const send = (code,data='',type='text/plain') => {
    res.writeHead(code, {'Content-Type':type+'; charset=utf-8'}); res.end(data);
  };
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; connect-src 'self' data: blob:; img-src 'self' data: blob:; media-src 'self' blob: data:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; worker-src 'self' blob:; frame-ancestors 'none'; form-action 'none'; base-uri 'none'");
  try {
    if (req.headers.host !== host+':'+port) return send(403);
    const url = decodeURIComponent(req.url.split('?')[0]);
    if (req.method==='GET' && url==='/join/'+key) {
      res.writeHead(303, {'Set-Cookie':'lab='+key+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=14400', Location:'/'});
      return res.end();
    }
    if (!req.headers.cookie?.split('; ').includes('lab='+key)) return send(403,'กรุณาเปิดลิงก์เชิญอีกครั้ง');
    if (req.method==='POST' && url==='/sample' && req.headers.origin===origin && req.headers['content-type']==='application/json') {
      let body='';
      for await (const chunk of req) {body+=chunk; if(body.length>32000) return send(413)}
      const row = JSON.parse(body);
      if (!valid(row)) return send(400);
      const id = row.id+'-'+row.seq;
      if (!rows.has(id)) {
        if (rows.size>=5000) return send(429);
        fs.appendFileSync(path.join(out,'samples.jsonl'),JSON.stringify(row)+'\n');
        rows.set(id,row);
        fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary(),null,2));
      }
      return send(204);
    }
    if (req.method!=='GET') return send(405);
    if (url==='/') return send(200,menu,'text/html');
    if (url==='/meter.js') return send(200,meter,types.js);
    if (url==='/summary') return send(200,JSON.stringify(summary()),'application/json');
    const item = files.get(url);
    if (!item) return send(404);
    const {file,ext} = item;
    if (ext==='html') {
      const html = fs.readFileSync(file,'utf8').replace(/<link[^>]*https:\/\/fonts\.[^>]+>/gi,'')
        .replace('<head>', '<head><script src="/meter.js"></script>');
      return send(200,html,types.html);
    }
    const size=fs.statSync(file).size;
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const start=range ? Number(range[1]) : 0, end=range?.[2] ? Math.min(size-1,Number(range[2])) : size-1;
    if(start>end) return send(416);
    if(range) res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size);
    res.writeHead(range?206:200,{'Content-Type':types[ext],'Content-Length':end-start+1,'Accept-Ranges':'bytes','Cache-Control':'private, max-age=3600'});
    const stream=fs.createReadStream(file,{start,end});
    res.on('close',()=>stream.destroy());
    stream.on('error',()=>res.destroy()).pipe(res);
  } catch { if (!res.headersSent) send(400); else res.destroy(); }
});
server.listen(port,host,()=>{
  console.log(origin+'/join/'+key);
  console.log(out);
  setTimeout(()=>{server.close();server.closeAllConnections()},4*3600000).unref();
});
