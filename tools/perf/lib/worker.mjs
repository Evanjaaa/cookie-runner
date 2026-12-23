// ห้องออนไลน์ในเครื่องสำหรับเทส: มัด realtime/src/index.js รวมไฟล์กติกาที่ใช้ร่วมกับเกมเป็นก้อนเดียว (แบบเดียวกับ wrangler) แล้วเปิดด้วย miniflare
// miniflare มาจาก npm install ใน realtime/ หรือชี้ REALTIME_PKG ไปที่ package.json ของโฟลเดอร์ที่ติดตั้งแล้ว
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../../../', import.meta.url));
export async function startWorker(port) {
  const need = createRequire(process.env.REALTIME_PKG || root + 'realtime/package.json');
  const { Miniflare, convertV4MiniflareOptions } = need('miniflare');
  const out = await build({ entryPoints: [root + 'realtime/src/index.js'], bundle: true, format: 'esm', write: false, external: ['cloudflare:*'], logLevel: 'error' });
  const options = {
    host: '127.0.0.1', port, modules: true, script: out.outputFiles[0].text,
    compatibilityDate: '2025-10-01', durableObjectsPersist: false,
    durableObjects: { CASTLE: { className: 'CastleRoom', useSQLite: true } },
    outboundService: () => new Response('', { status: 403 }),
  };
  const mf = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);
  await mf.ready;
  return mf;
}
