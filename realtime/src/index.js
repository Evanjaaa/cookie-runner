// realtime/src/index.js
// ─────────────────────────────────────────────────────────────
// ห้องออนไลน์ปราสาทแมวเหมียว (ผู้ใช้ 8 พ.ย. 2026 — CASTLE_DESIGN.md หัวข้อ 8)
//
//   Worker รับ WebSocket ที่ /castle?room=castle-N → ส่งต่อให้ Durable Object ของห้องนั้น
//   1 ห้อง = ทั้งปราสาท 3 ชั้น ไม่เกิน 20 ตัว · เต็ม = ตอบ { t: 'full' } แล้วปิด → เกมลองห้องถัดไปเอง
//
//   ซิงก์แบบส่งเฉพาะเหตุการณ์ (เริ่มเดิน/หยุด/หัน/กระโดด/นั่ง/ทำท่า/เปลี่ยนชั้น) + ย้ำตำแหน่งห่าง ๆ ตอนเดิน
//   เครื่องผู้เล่นคำนวณการเดินของแมวตัวอื่นต่อเอง (เดินตามความเร็วเดิน/วิ่งของเกม) — ไม่ส่งพิกัดถี่ ๆ
//
//   ใช้ WebSocket Hibernation: ห้องเงียบ = Durable Object หลับ ไม่คิดเวลา · ping/pong ตอบเองโดยไม่ปลุกห้อง
//
// ข้อความ (JSON · ตัวย่อสั้นให้ข้อความเล็ก):
//   เกม → ห้อง   hi   { name, skin, outfit, tk, ...สถานะ }   เข้าห้อง (ครั้งแรก · tk = ตั๋วล็อกอิน Supabase ถ้ามี)
//                look { name, skin, outfit }             เปลี่ยนชื่อ/ตัว/ชุด
//                st   { w, x, y, dir, mv, run, air, vy, on, sit, em, ea }   สถานะเปลี่ยน
//   ห้อง → เกม   welcome { id, me: { m, name }, peers: [...] } · join { p } · look { id, ... } · st { id, ... } · leave { id }
//                nosit { w, sit, x } (ที่นั่งนี้มีคนนั่งก่อนแล้ว) · full
//
// ลานอาหารในเมือง (ผู้ใช้ 22 ธ.ค. 2026): เมืองใช้ห้องเดียวกับปราสาท (w = 'town')
//   เกม → ห้อง   cafe { a, ti, si, i, mine, gift, n }   นั่ง ลุก สั่ง ชวนเพื่อน สลับจาน (ห้องตัดสินด้วย rules.js)
//   ห้อง → เกม   cafe { cafe, now }                      สถานะทั้งลาน + นาฬิกาห้อง (ส่งเฉพาะตอนมีคนทำอะไร) · อยู่ใน welcome ด้วย
//                cafeno { a, n, why }                    ตอบเฉพาะคนสั่ง: why ว่าง = รับออเดอร์แล้ว
//   ลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026) แบบเดียวกันทุกอย่าง: picnic { … } → picnic { picnic, now } / picnicno { a, n, why } · หนึ่งลาน 4 ที่นั่ง (si 0–3)
//   hi มี cid = รหัสลับของแท็บ: สายหลุดแล้วต่อใหม่ใน 10 วิ (T.hold) ได้โต๊ะกับอาหารเดิมคืน (ไม่ส่งให้คนอื่น)
//   GET /caps → { town: 1, picnic: 1 } เกมเช็คก่อนว่าเซิร์ฟเวอร์รู้จักเมือง (รุ่นเก่าไม่มี = เมืองเล่นคนเดียว)
//
// ล็อกอิน (ผู้ใช้ 8 พ.ย.: "เข้าได้แต่พิมพ์คุยไม่ได้"): เซิร์ฟเวอร์ถาม Supabase เองว่าตั๋วนี้เป็นใคร (ไม่เชื่อเครื่องผู้เล่น)
//   m = 1 สมาชิก (ผูกอีเมลแล้ว) — ชื่อดึงจากตาราง players เอง ปลอมชื่อไม่ได้ · m = 0 ผู้มาเยือน/ไม่ล็อกอิน — เดินเล่น ทำท่าได้ พิมพ์คุยไม่ได้
//   ต้องตั้ง SUPABASE_URL + SUPABASE_ANON_KEY (README) · ไม่ตั้ง = ทุกคนเป็นผู้มาเยือน (เกมยังเล่นได้ปกติ)
//   say { k, v } → say { id, w, k, v } ให้ทุกตัวในชั้นเดียวกัน · ไม่ผ่าน = sayno { why: fast|member|link|number|word|same|bad }
//   lamp { on } → lamp { on, id } ให้ทุกตัว · welcome มี room { lamp } (ของในห้องที่ทุกคนเห็นเหมือนกัน)
//   st มี j (กระโดดครั้งที่) · ac/aa (กิจกรรม + อายุ — จิบชา กินขนม ส่องกล้อง ขอพร พิมพ์แชต)
// รายงาน/บล็อกทำฝั่งเกม: บล็อก = ซ่อนข้อความของรหัสนั้นในเครื่อง · รายงาน = ส่งเข้ากล่องแจ้งปัญหาเดิม (bug_reports) พร้อมรหัส u
// ─────────────────────────────────────────────────────────────
import { DurableObject } from 'cloudflare:workers';
import { newCafe, act as cafeAct, advance as cafeAdvance } from '../../src/town/cafe/rules.js';   // กติกาลานอาหาร — ไฟล์เดียวกับในเกม
import { newPicnic, act as picnicAct, advance as picnicAdvance } from '../../src/town/picnic/rules.js';   // กติกาลานปิกนิก

/** ร้านนั่งกินในเมือง: ชื่อข้อความ = ชื่อก้อนสถานะ = ชื่อที่เก็บ · seat = ที่นั่งที่ส่งมาได้ */
const DINERS = {
  cafe: { fresh: newCafe, act: cafeAct, advance: cafeAdvance, seat: (v) => (v ? 1 : 0) },
  picnic: { fresh: newPicnic, act: picnicAct, advance: picnicAdvance, seat: (v) => v & 3 },
};

const MAX = 20;                       // ต่อห้อง
const MAX_MSG = 600;                  // ไบต์ต่อข้อความ (hi ยาวได้ถึง MAX_HI — มีตั๋วล็อกอิน)
const MAX_HI = 4096;
const WORLDS = new Set(['hall', 'lounge', 'roof', 'town', 'away']);   // town = ถนนในเมือง · away = อยู่ในเมืองแต่ไม่อยู่บนถนน (ในร้าน/บนเรือ)
const WORLD_X = 16500;                // เมืองยาว 16,535 (WORLD_W ใน src/town/layout.js) · น้องเดินได้ถึงขอบเมือง − 40 = 16,495
const ID_RE = /^[\w:.-]{1,64}$/;      // รหัสตัว/ชุด/ที่นั่ง/พื้น/ท่า

// เว็บที่ต่อเข้ามาได้ — เกมจริง · ลิงก์ทดสอบ · Preview ของ Vercel · เครื่องตัวเอง/วง Wi-Fi ตอนพัฒนา
const ORIGINS = [
  /^https:\/\/meowzing\.vercel\.app$/,
  /^https:\/\/meowzing-test\.vercel\.app$/,
  /^https:\/\/meowzing-[a-z0-9-]+-evanjaaas-projects\.vercel\.app$/,
  /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3})(:\d+)?$/,
];

// ห้อง (ผู้ใช้ 10 พ.ย. 2026 "เลือกห้องก่อน: ห้องสุ่ม / สร้างห้อง / กรอกรหัส 4 หลัก"):
//   castle-1 … castle-9 = ห้องสาธารณะ (ห้องสุ่ม — เต็มแล้วเกมย้ายไปห้องถัดไปเอง)
//   r-0000 … r-9999     = ห้องส่วนตัว รหัส 4 หลัก (สร้างแล้วส่งรหัสให้เพื่อน)
const ROOM_RE = /^(castle-[1-9]|r-\d{4})$/;
const PUBLIC_ROOMS = ['castle-1', 'castle-2', 'castle-3'];   // ที่หน้าแรกนับคนออนไลน์ (ห้องสุ่มเริ่มจาก castle-1 เสมอ)
const json = (obj, origin) => new Response(JSON.stringify(obj), {
  headers: { 'content-type': 'application/json', 'access-control-allow-origin': origin, 'cache-control': 'no-store', vary: 'Origin' },
});
const roomStub = (env, room) => env.CASTLE.get(env.CASTLE.idFromName(room));
async function roomCount(env, room) {
  try { const r = await roomStub(env, room).fetch('https://room/info'); return (await r.json()).n || 0; } catch { return 0; }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/health') return new Response('ok');
    const origin = req.headers.get('Origin') || '';
    const okOrigin = ORIGINS.some((re) => re.test(origin));
    // หน้าแรก: คนออนไลน์ในห้องสาธารณะทั้งหมด (ป้ายบนปุ่มปราสาทออนไลน์ / หน้าเลือกห้อง)
    if (url.pathname === '/lobby') {
      if (!okOrigin) return new Response('forbidden', { status: 403 });
      const counts = await Promise.all(PUBLIC_ROOMS.map((r) => roomCount(env, r)));
      return json({ total: counts.reduce((a, b) => a + b, 0) }, origin);
    }
    // ความสามารถของเซิร์ฟเวอร์รุ่นนี้ — เกมถามก่อนต่อห้องจากในเมือง
    if (url.pathname === '/caps') return okOrigin ? json({ town: 1, picnic: 1 }, origin) : new Response('forbidden', { status: 403 });
    // ห้องส่วนตัวรหัสนี้มีคนอยู่กี่ตัว (สร้างห้อง = หารหัสที่ว่าง · เข้าห้องเพื่อน = เช็คว่ามีห้องนี้จริง)
    if (url.pathname === '/room') {
      if (!okOrigin) return new Response('forbidden', { status: 403 });
      const code = url.searchParams.get('code') || '';
      if (!/^\d{4}$/.test(code)) return json({ error: 'code' }, origin);
      return json({ n: await roomCount(env, 'r-' + code), max: MAX }, origin);
    }
    if (url.pathname !== '/castle') return new Response('not found', { status: 404 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    if (!okOrigin) return new Response('forbidden', { status: 403 });
    const want = url.searchParams.get('room') || '';
    const room = ROOM_RE.test(want) ? want : 'castle-1';
    return roomStub(env, room).fetch(req);
  },
};

// ── ตรวจ/ทำความสะอาดข้อมูลจากเกม (ห้ามเชื่ออะไรจากเครื่องผู้เล่น) ──
const num = (v, lo, hi, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v * 10) / 10)) : d);
const ident = (v) => (typeof v === 'string' && ID_RE.test(v) ? v : '');
// อักขระควบคุม / ตัวมองไม่เห็น / ตัวกลับทิศข้อความ — สร้างจากเลขรหัส (เขียนเป็นตัวจริงในซอร์สไม่ได้: บางตัวคือขึ้นบรรทัด)
const BAD_CHARS = new RegExp('[' + [[0x00, 0x1f], [0x7f, 0x9f], [0x200b, 0x200f], [0x2028, 0x202e], [0x2066, 0x2069]]
  .map(([a, b]) => String.fromCharCode(a) + '-' + String.fromCharCode(b)).join('') + ']', 'g');
function cleanName(v) {
  if (typeof v !== 'string') return 'เหมียว';
  // ตัดอักขระควบคุม/ช่องว่างแปลก ๆ · ไม่เกิน 16 ตัว (นับตามตัวอักษรจริง ไม่ใช่ไบต์)
  const s = [...v.replace(BAD_CHARS, '').trim()].slice(0, 16).join('');
  return s || 'เหมียว';
}
function cleanLook(m, user = null) {
  // สมาชิก: ชื่อจากฐานข้อมูล (ตั้งผ่าน claim_name ไม่ซ้ำใคร) · ยังไม่มีชื่อในฐานข้อมูล = ใช้ชื่อจากเกม
  return {
    name: user?.name ? cleanName(user.name) : cleanName(m.name),
    skin: ident(m.skin) || 'orange', outfit: ident(m.outfit) || 'none', m: user?.member ? 1 : 0,
    u: user?.id ? String(user.id).slice(0, 64) : '',   // รหัสผู้เล่นที่ห้องตรวจแล้ว — เกมใช้บล็อก/รายงาน (ไม่ล็อกอินเลย = '')
  };
}
/**
 * ตั๋วล็อกอินนี้เป็นใคร — ถาม Supabase ตรง ๆ (ใช้ได้ทั้งกุญแจแบบเก่า/ใหม่ของโปรเจกต์) · ไม่ผ่าน/ไม่ได้ตั้งค่า = null (ผู้มาเยือน)
 * สมาชิก = ผูกอีเมลแล้ว (ไม่ใช่บัญชีผู้มาเยือนแบบไม่ระบุตัวตน) · ชื่ออ่านจากแถวของตัวเองใน players (RLS ให้อ่านแถวตัวเอง)
 */
async function whoIs(env, token) {
  if (typeof token !== 'string' || token.length < 20 || !env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null;
  const base = String(env.SUPABASE_URL).replace(/\/+$/, '');
  const headers = { apikey: env.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token };
  try {
    const r = await fetch(base + '/auth/v1/user', { headers, signal: AbortSignal.timeout(3000) });
    if (!r.ok) return null;
    const u = await r.json();
    if (!u?.id) return null;
    const member = !u.is_anonymous && !!u.email;
    let name = null;
    if (member) {
      const q = await fetch(`${base}/rest/v1/players?select=name&id=eq.${encodeURIComponent(u.id)}`, { headers, signal: AbortSignal.timeout(3000) });
      if (q.ok) name = (await q.json())?.[0]?.name || null;
    }
    return { id: u.id, member, name };
  } catch {
    return null;
  }
}
function cleanState(m) {
  return {
    w: WORLDS.has(m.w) ? m.w : 'hall',
    x: num(m.x, 0, WORLD_X, 400), y: num(m.y, -600, 600, 330),
    dir: m.dir < 0 ? -1 : 1,
    mv: m.mv ? 1 : 0, run: m.run ? 1 : 0,
    // เก็บความละเอียดตอนเร่ง (เช่น 0.325) และไม่เติม vx ให้ผู้เล่นรุ่นเก่า
    vx: Number.isFinite(m.vx) ? Math.max(-8.6, Math.min(8.6, m.vx)) : undefined,
    phase: Number.isFinite(m.phase) ? Math.max(0, Math.min(1e9, m.phase)) : undefined,
    brake: m.brake ? 1 : 0,
    goal: Number.isFinite(m.goal) ? num(m.goal, 0, WORLD_X) : undefined,
    air: m.air ? 1 : 0, vy: num(m.vy, -40, 40),
    on: ident(m.on), sit: ident(m.sit),
    em: ident(m.em), ea: num(m.ea, 0, 100000),
    j: Math.max(0, Math.min(3, Math.round(Number(m.j) || 0))),   // กระโดดครั้งที่ (2 = กระโดดสองชั้น → คนอื่นเห็นม้วนตัว)
    fx: typeof m.fx === 'string' ? m.fx.replace(/[^sgtb]/g, '').slice(0, 4) : '',   // น้ำยาที่ออกฤทธิ์อยู่: s ซิ่ง · g ยักษ์ · t จิ๋ว · b ฟองสบู่ (src/town/potion/potions.js)
    ac: ident(m.ac), aa: num(m.aa, 0, 100000),                    // กิจกรรม (จิบชา/กินขนม/ส่องกล้อง/ขอพร …) + เดินมาแล้วกี่เฟรม
  };
}


// ── แชตแยกชั้น (ผู้ใช้ 8 พ.ย.: ฟองบนหัว + กล่องย้อนหลัง · ผู้มาเยือนส่งประโยคสำเร็จรูป/สติกเกอร์ได้ · พิมพ์อิสระเฉพาะสมาชิก) ──
// say { k: 'p' ประโยคสำเร็จรูป | 's' สติกเกอร์ | 'x' พิมพ์เอง, v } → ส่งให้ทุกตัวที่อยู่ชั้นเดียวกัน (รวมคนส่ง = ยืนยันว่าผ่าน)
//   p / s = ส่งแค่รหัส (เกมแปลงเป็นข้อความ/ภาพเอง) — ไม่มีทางมีคำไม่ดี
//   x = สมาชิกเท่านั้น · ไม่เกิน 60 ตัว · ห้ามลิงก์/เบอร์โทร/คำหยาบ · ห้ามซ้ำเดิมใน 10 วิ
// ส่งได้ 3 ข้อความติดกัน แล้วเติม 1 ข้อความทุก 1.5 วิ · ไม่ผ่าน = sayno { why } ให้เกมบอกผู้เล่น
const TEXT_MAX = 60;
// คำหยาบไทย (ตัดช่องว่าง/จุด/ตัวซ้ำก่อนเทียบ) — ระวังคำปกติที่มีคำพวกนี้อยู่ข้างใน (หีบ สัดส่วน) จึงเขียนข้อยกเว้นไว้
const BAD_TH = [/ควย/, /เหี้ย/, /สัส/, /สัด(?!ส่วน)/, /เย็ด/, /หี(?!บ)/, /แตด/, /มึง/, /ระยำ/, /อีดอก/, /ดอกทอง/, /จัญไร/, /ส้นตีน/, /ไอ้?สัตว์/, /ชาติหมา/, /พ่อมึง/, /แม่มึง/, /อีเวร/, /ไอ้เวร/];
const BAD_EN = /\b(fuck\w*|f+u+c+k+|shit\w*|bitch\w*|cunt\w*|dick|pussy|nigg\w*|fag\w*|slut\w*|whore\w*|asshole\w*|bastard\w*|porn\w*|sex\w*|kys)\b/i;
function cleanText(v) {
  if (typeof v !== 'string') return '';
  return [...v.replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim()].slice(0, TEXT_MAX).join('');
}
/** ข้อความนี้ส่งไม่ได้เพราะอะไร — '' = ผ่าน */
function textProblem(v) {
  if (/(https?:\/\/|www\.|\.(com|net|org|co|th|io|me|ly|gg|xyz)\b|line\.me|discord|t\.me\/)/i.test(v)) return 'link';
  if (/\d[\d\s.-]{7,}\d/.test(v)) return 'number';
  const th = v.toLowerCase().replace(/[\s.\-_*+~^'"`!?,|/\\()[\]{}<>]/g, '').replace(/(.)\1{2,}/g, '$1');
  if (BAD_TH.some((re) => re.test(th)) || BAD_EN.test(v) || BAD_EN.test(th)) return 'word';
  return '';
}

export class CastleRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    // เกมส่ง "ping" ทุก ~25 วิ กันสายหลุด — ตอบ "pong" เองโดยไม่ต้องปลุกห้อง (ไม่คิดเวลา)
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(req) {
    // นับคนในห้อง (Worker ถามมาจาก /lobby · /room) — ไม่ใช่การต่อสาย
    if (req.headers.get('Upgrade') !== 'websocket') {
      const n = this.ctx.getWebSockets().filter((s) => s.deserializeAttachment()?.ready).length;
      return new Response(JSON.stringify({ n }), { headers: { 'content-type': 'application/json' } });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    const others = this.ctx.getWebSockets().filter((s) => s !== server);
    if (others.length >= MAX) {
      server.send(JSON.stringify({ t: 'full' }));
      server.close(4001, 'full');
    } else {
      server.serializeAttachment({ id: crypto.randomUUID().slice(0, 8), ready: false, tok: 30, at: Date.now() });
    }
    return new Response(null, { status: 101, webSocket: client });
  }

  /** ของในห้องที่ทุกคนเห็นเหมือนกัน — ตอนนี้มีโคมไฟชั้น 2 (เปิด/ปิด) · อ่านจาก storage ครั้งแรกหลังห้องตื่น */
  async room() {
    if (!this.shared) this.shared = { lamp: (await this.ctx.storage.get('lamp')) ?? true };
    return this.shared;
  }

  /** ร้านนั่งกิน (ลานอาหาร/ลานปิกนิก): สถานะโต๊ะ + เจ้าของที่นั่ง → รหัสลับของแท็บ (keys ไม่ส่งออกไปไหน) · อ่านจาก storage ครั้งแรกหลังห้องหลับ */
  async diner(k) {
    this.boxes ||= {};
    if (!this.boxes[k]) {
      const v = await this.ctx.storage.get(k), fresh = DINERS[k].fresh();
      this.boxes[k] ||= v?.[k]?.length === fresh.length ? v : { [k]: fresh, keys: {} };
    }
    return this.boxes[k];
  }
  /** ลุกจากทุกโต๊ะที่นั่งอยู่ */
  async dinerStand(who) {
    for (const k of Object.keys(DINERS)) {
      const box = await this.diner(k);
      if (!box[k].some((tb) => tb.s.some((st) => st.on && st.who === who))) continue;
      DINERS[k].act(box[k], { a: 'stand' }, who, Date.now());
      await this.dinerSave(k, box);
    }
  }
  /** เก็บ + บอกทุกคน · เหลือกุญแจเฉพาะคนที่ยังมีที่นั่ง/อาหารค้างอยู่ */
  async dinerSave(k, box) {
    const held = new Set(box[k].flatMap((tb) => tb.s.map((st) => st.who)).filter(Boolean));
    for (const who of Object.keys(box.keys)) if (!held.has(who)) delete box.keys[who];
    await this.ctx.storage.put(k, box);
    this.broadcast({ t: k, [k]: box[k], now: Date.now() });
  }

  /** ส่งให้ทุกตัวในห้องที่เข้าห้องเรียบร้อยแล้ว (ยกเว้น skip) */
  broadcast(obj, skip = null) {
    const msg = JSON.stringify(obj);
    for (const s of this.ctx.getWebSockets()) {
      if (s === skip) continue;
      const a = s.deserializeAttachment();
      if (!a?.ready) continue;
      try { s.send(msg); } catch { /* สายกำลังปิด */ }
    }
  }

  async webSocketMessage(ws, raw) {
    const a = ws.deserializeAttachment();
    if (!a) return;
    if (typeof raw !== 'string' || raw.length > MAX_HI) return;
    // จำกัดความถี่: ถังละ 30 ข้อความ เติม 15 ต่อวินาที — เกมปกติส่งไม่ถึง 5 ต่อวินาที
    const now = Date.now();
    a.tok = Math.min(30, a.tok + ((now - a.at) / 1000) * 15);
    a.at = now;
    if (a.tok < 1) { ws.serializeAttachment(a); return; }
    a.tok -= 1;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t !== 'hi' && raw.length > MAX_MSG) { ws.serializeAttachment(a); return; }

    if (m.t === 'hi' && !a.ready && !a.joining) {
      a.joining = true;
      ws.serializeAttachment(a);
      const user = await whoIs(this.env, m.tk);   // รอ Supabase ไม่เกิน ~3 วิ — ระหว่างนี้ข้อความอื่นของตัวนี้ถูกข้าม
      const cafe = await this.diner('cafe'), picnic = await this.diner('picnic'), roomInfo = await this.room();
      const b = ws.deserializeAttachment();
      if (!b) return;
      b.ready = true;
      b.joining = false;
      b.user = user ? { id: user.id, member: user.member, name: user.name } : null;
      b.look = cleanLook(m, b.user);
      b.st = this.seat(ws, cleanState(m));
      b.cid = typeof m.cid === 'string' && /^[\w-]{16,64}$/.test(m.cid) ? m.cid : '';
      ws.serializeAttachment(b);
      // แท็บเดิมต่อสายใหม่: โต๊ะ/อาหารที่ค้างในชื่อเก่า ย้ายมาเป็นชื่อใหม่
      const back = [];
      for (const [k, box] of [['cafe', cafe], ['picnic', picnic]]) {
        const old = b.cid && Object.keys(box.keys).find((who) => box.keys[who] === b.cid);
        if (old) {
          for (const tb of box[k]) for (const st of tb.s) if (st.who === old) st.who = b.id;
          delete box.keys[old]; box.keys[b.id] = b.cid; back.push([k, box]);
        }
        DINERS[k].advance(box[k], Date.now());
      }
      const peers = [];
      for (const s of this.ctx.getWebSockets()) {
        if (s === ws) continue;
        const o = s.deserializeAttachment();
        if (o?.ready) peers.push({ id: o.id, ...o.look, ...o.st });
      }
      ws.send(JSON.stringify({ t: 'welcome', id: b.id, me: { m: b.look.m, name: b.look.name, u: b.look.u }, peers, room: roomInfo, cafe: cafe.cafe, picnic: picnic.picnic, now: Date.now() }));
      this.broadcast({ t: 'join', p: { id: b.id, ...b.look, ...b.st } }, ws);
      for (const [k, box] of back) await this.dinerSave(k, box);
      return;
    }
    if (!a.ready) { ws.serializeAttachment(a); return; }
    if (m.t === 'st') {
      a.st = this.seat(ws, cleanState(m));
      ws.serializeAttachment(a);
      this.broadcast({ t: 'st', id: a.id, ...a.st }, ws);
      if (a.st.w !== 'town') await this.dinerStand(a.id);   // เข้าร้าน/ขึ้นเรือ/เข้าปราสาท = ไม่ได้นั่งโต๊ะอาหารแล้ว
    } else if (m.t === 'look') {
      a.look = cleanLook(m, a.user);
      ws.serializeAttachment(a);
      this.broadcast({ t: 'look', id: a.id, ...a.look }, ws);
    } else if (m.t === 'cafe' || m.t === 'picnic') {
      ws.serializeAttachment(a);
      const k = m.t, box = await this.diner(k);
      const order = { a: ident(m.a), ti: m.ti | 0, si: DINERS[k].seat(m.si), i: m.i | 0, mine: Array.isArray(m.mine) ? m.mine.slice(0, 4) : [], gift: Array.isArray(m.gift) ? m.gift.slice(0, 4) : [] };
      const r = DINERS[k].act(box[k], order, a.id, Date.now());
      if (r.why || m.n) { try { ws.send(JSON.stringify({ t: k + 'no', a: order.a, n: m.n | 0, why: r.why || '' })); } catch { /* สายปิด */ } }
      if (r.why) return;
      if (a.cid) box.keys[a.id] = a.cid;
      await this.dinerSave(k, box);
    } else if (m.t === 'say') {
      this.say(ws, a, m);
    } else if (m.t === 'lamp') {
      // โคมไฟชั้น 2: ใครกดก็เปลี่ยนให้ทุกคน (คนอยู่ชั้น 2 ได้ยินเสียงด้วย — เกมเล่นเอง)
      ws.serializeAttachment(a);
      const r = await this.room();
      r.lamp = !!m.on;
      await this.ctx.storage.put('lamp', r.lamp);
      this.broadcast({ t: 'lamp', on: r.lamp, id: a.id }, ws);
    } else ws.serializeAttachment(a);
  }

  /** แชต: ตรวจแล้วส่งให้ทุกตัวในชั้นเดียวกัน (รวมคนส่ง) — ดูกติกาข้างบน CHAT */
  say(ws, a, m) {
    const no = (why) => { ws.serializeAttachment(a); try { ws.send(JSON.stringify({ t: 'sayno', why })); } catch { /* สายปิด */ } };
    const now = Date.now();
    a.ct = Math.min(3, (a.ct ?? 3) + (now - (a.cat || now)) / 1500);
    a.cat = now;
    if (a.ct < 1) return no('fast');
    const k = m.k;
    let v = '';
    if (k === 'p' || k === 's') {
      v = ident(m.v);
      if (!v || v.length > 24) return no('bad');
    } else if (k === 'x') {
      if (!a.look?.m) return no('member');
      v = cleanText(m.v);
      if (!v) return no('bad');
      const bad = textProblem(v);
      if (bad) return no(bad);
      if (v === a.last && now - (a.lastAt || 0) < 10000) return no('same');
    } else return no('bad');
    a.ct -= 1;
    a.last = v;
    a.lastAt = now;
    ws.serializeAttachment(a);
    const msg = JSON.stringify({ t: 'say', id: a.id, w: a.st.w, k, v });
    for (const s of this.ctx.getWebSockets()) {
      const o = s === ws ? a : s.deserializeAttachment();
      if (!o?.ready || o.st?.w !== a.st.w) continue;
      try { s.send(msg); } catch { /* สายกำลังปิด */ }
    }
  }

  /**
   * จองที่นั่ง: ช่องเดียวกัน (ชั้น + ที่ + ตำแหน่งช่อง) นั่งได้ทีละตัว — ใครส่งถึงห้องก่อนได้ก่อน
   * ตัวที่มาทีหลัง: ไม่ได้นั่ง (ส่ง nosit ให้ลุกขึ้นเอง) · คนอื่นเห็นยืนอยู่หน้าที่นั่ง
   */
  seat(ws, st) {
    if (!st.sit) return st;
    for (const s of this.ctx.getWebSockets()) {
      if (s === ws) continue;
      const o = s.deserializeAttachment();
      if (o?.ready && o.st?.sit === st.sit && o.st.w === st.w && Math.abs(o.st.x - st.x) < 8) {
        try { ws.send(JSON.stringify({ t: 'nosit', w: st.w, sit: st.sit, x: st.x })); } catch { /* สายปิด */ }
        return { ...st, sit: '' };
      }
    }
    return st;
  }

  async webSocketClose(ws) { await this.leave(ws); }
  async webSocketError(ws) { await this.leave(ws); }

  async leave(ws) {
    const a = ws.deserializeAttachment();
    if (a?.ready) {
      a.ready = false;
      ws.serializeAttachment(a);
      this.broadcast({ t: 'leave', id: a.id }, ws);
      // ออกไปทั้งที่นั่งโต๊ะอยู่ = ลุกจากโต๊ะ (อาหารรอ 10 วิ แล้วหุ่นยนต์มาเก็บ)
      await this.dinerStand(a.id);
    }
    try { ws.close(1000, 'bye'); } catch { /* ปิดไปแล้ว */ }
  }
}
