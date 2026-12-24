// src/town/eshop.js
// ─────────────────────────────────────────────────────────────
// ร้านค้าออนไลน์ "เหมียวช็อป" — ปุ่มตะกร้าจุดเขียวในห้องน้องเหมียว (ผู้ใช้ 3 ธ.ค. 2026)
//   สั่งของชุดเดียวกับร้านในเมือง (shop.js SHOP_ITEMS · ราคาตามเซิร์ฟเวอร์) ไม่ต้องเดินไปร้าน
//   ค่าส่งต่อครั้ง DELIVERY_FEE ทอง (ถูก ๆ) · จ่ายครั้งเดียวทั้งตะกร้า (wallet.js order → town_order)
//   สั่งแล้ว → พัสดุมาส่งหน้าประตูห้องใน SHIP_MS (delivery.js) → เดินไปรับเอง
// หน้าตา: แผงวุ้นชมพูลาเวนเดอร์ · แถบหมวด · การ์ดสินค้า + ปุ่มเพิ่ม/ลด · ตะกร้าด้านขวา + ปุ่มจ่ายทอง
// ─────────────────────────────────────────────────────────────
import { SHOP_ITEMS, growSale } from '../shop.js';
import { now } from '../clock.js';
import { wallet, catalogItem, order, ownedQty, DELIVERY_FEE, growBuyable, gemCost, GEM_RATE } from './wallet.js';
import { addParcel, orderBlock, SHIP_MS, MAX_PARCELS } from './delivery.js';

/** เหตุที่ยังสั่งไม่ได้ (orderBlock) → ข้อความในตะกร้า + คำบนปุ่ม */
const BLOCK = {
  ship: ['ของรอบก่อนกำลังมาส่งอยู่ · รอให้มาถึงหน้าประตูก่อน ถึงจะสั่งเพิ่มได้นะ', 'รอของรอบก่อนมาถึงก่อนนะ'],
  full: [`มีกล่องพัสดุครบ ${MAX_PARCELS} กล่องแล้ว · ไปเปิดกล่องเก่าที่หน้าประตูห้องก่อน ถึงจะสั่งเพิ่มได้นะ`, 'เปิดกล่องเก่าก่อนนะ'],
};

const CATS = [
  ['food', 'อาหาร'],
  ['care', 'ดูแลน้อง'],
  ['toy', 'ของเล่น'],
  ['home', 'ของแต่งห้อง'],
];
const CLOSE = '<svg viewBox="0 0 24 24" width="60%" height="60%" aria-hidden="true"><path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COIN = '<svg class="es-coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FFD25E" stroke="#C98A12" stroke-width="1.6"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#F2A91E" stroke-width="1.2"/><path d="M12 14.6c1.5 0 2.6-.8 2.6-1.6s-1.1-1.3-2.6-1.3-2.6.5-2.6 1.3 1.1 1.6 2.6 1.6Z" fill="#E08A0C"/><circle cx="9.6" cy="10" r=".9" fill="#E08A0C"/><circle cx="11.2" cy="9.2" r=".9" fill="#E08A0C"/><circle cx="12.8" cy="9.2" r=".9" fill="#E08A0C"/><circle cx="14.4" cy="10" r=".9" fill="#E08A0C"/><ellipse cx="8.6" cy="7.4" rx="2.4" ry="1.2" fill="#fff" opacity=".7" transform="rotate(-30 8.6 7.4)"/></svg>';
const GEM = '<span class="gem es-gem" aria-hidden="true"></span>';
/** ลูกศรสลับ (บนขวา / ล่างซ้าย) — สลับจ่ายทอง ↔ อัญมณีชมพู */
const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.2h14.4M14.6 4.6 18.4 8.2 14.6 11.8" fill="none" stroke="#F27FC8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 15.8H5.6M9.4 12.2 5.6 15.8 9.4 19.4" fill="none" stroke="#B98BF0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const TRUCK = '<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M2.6 5.4h15.6v12.2H2.6Z" fill="#FFB3D2" stroke="#C94F7E" stroke-width="1.3" stroke-linejoin="round"/><path d="M18.2 9h5.6l4.4 4.6v4H18.2Z" fill="#C9B2FF" stroke="#6E4BC2" stroke-width="1.3" stroke-linejoin="round"/><path d="M20 10.6h3.2l2.6 2.8H20Z" fill="#fff"/><circle cx="8" cy="18.6" r="2.6" fill="#5A3A6A" stroke="#fff" stroke-width="1.2"/><circle cx="23" cy="18.6" r="2.6" fill="#5A3A6A" stroke="#fff" stroke-width="1.2"/><path d="M8.6 9.8c1 0 1.7.6 1.7 1.2s-.7.9-1.7.9-1.7-.3-1.7-.9.7-1.2 1.7-1.2Z" fill="#fff"/></svg>';

let ov = null, el = null, hooks = {}, cat = 'food', cart = {}, busy = false, timer = 0;
let payGem = false;   // จ่ายด้วยอัญมณีชมพู (ปุ่มลูกศรสลับข้างยอดรวม · ผู้ใช้ 4 ธ.ค. 2026)
const $ = (s) => el.querySelector(s);
const fmt = (n) => Math.floor(n).toLocaleString('en-US');
const ITEMS = Object.fromEntries(Object.values(SHOP_ITEMS).flat().map((it) => [it.id, it]));

const BLOCK_MSGS = new Set(Object.values(BLOCK).map((b) => b[0]));

function build() {
  ov = document.createElement('div');
  ov.className = 'ov hidden album-ov eshop-ov';
  ov.innerHTML = `
  <div class="eshop" role="dialog" aria-modal="true" aria-labelledby="esTitle">
    <button type="button" class="xbtn es-x" aria-label="ปิด">${CLOSE}</button>
    <header class="es-head">
      <img class="es-logo" src="/eshop-logo.png" alt="" aria-hidden="true">
      <div class="es-ttl"><h2 id="esTitle">เหมียวช็อป ออนไลน์ <span>ส่งไวทันใจ</span></h2><small><span>สั่งของจากร้านเหมียว</span> <span>ส่งถึงหน้าห้องน้องเหมียว</span></small></div>
      <span class="es-gold" aria-label="ทองที่มี"><i class="es-gold-ic">${COIN}</i><b class="es-gold-n">0</b></span>
    </header>
    <div class="es-body">
      <div class="es-main">
        <nav class="es-cats" role="tablist" aria-label="หมวดสินค้า">${CATS.map(([id, nm]) => `<button type="button" role="tab" data-cat="${id}">${nm}</button>`).join('')}</nav>
        <div class="es-grid"></div>
      </div>
      <aside class="es-cart" aria-label="ตะกร้า">
        <h3><span class="es-cart-ico" aria-hidden="true"></span>ตะกร้าของฉัน</h3>
        <ul class="es-lines"></ul>
        <p class="es-empty">ยังไม่มีของในตะกร้า<br><small>แตะ + ที่สินค้าเพื่อเพิ่ม</small></p>
        <div class="es-sum">
          <div><span>ค่าของ</span><b class="es-sub"></b></div>
          <div class="fee"><span>${TRUCK}ค่าส่ง</span><b class="es-fee"></b></div>
          <div class="tot"><span>รวม</span><span class="es-totr"><button type="button" class="es-swap" aria-pressed="false" aria-label="สลับไปจ่ายด้วยอัญมณีชมพู" title="ทอง ${GEM_RATE} = อัญมณี 1">${SWAP}</button><b class="es-tot"></b></span></div>
        </div>
        <p class="es-msg" role="alert"></p>
        <div class="es-payrow">
          <button type="button" class="btn es-pay">สั่งซื้อ</button>
          <button type="button" class="es-info" aria-label="เงื่อนไขการส่งของ" aria-expanded="false" aria-controls="esTip"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.2v7.4" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><circle cx="12" cy="18" r="1.9" fill="#fff"/></svg></button>
          <p class="es-tip" id="esTip" role="tooltip">ของมาส่งหน้าประตูห้องใน ${Math.round(SHIP_MS / 1000)} วินาที · เดินไปรับเองนะ</p>
        </div>
        <small class="es-note">ของมาส่งหน้าประตูห้องใน ${Math.round(SHIP_MS / 1000)} วินาที · เดินไปรับเองนะ</small>
      </aside>
    </div>
  </div>`;
  document.body.appendChild(ov);
  el = ov.querySelector('.eshop');
  // ไอคอนตะกร้า/โลโก้ = ไอคอนวุ้นตัวเดียวกับปุ่ม
  $('.es-cart-ico').innerHTML = hooks.icon?.('basket') || '';
  ov.addEventListener('click', (e) => { if (e.target === ov) closeEShop(); });
  $('.es-x').addEventListener('click', () => closeEShop());
  for (const b of el.querySelectorAll('.es-cats button')) b.addEventListener('click', () => { hooks.sfx?.(); cat = b.dataset.cat; paint(); });
  $('.es-grid').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]');
    if (!b) return;
    step(b.closest('[data-id]').dataset.id, +b.dataset.step);
  });
  $('.es-lines').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-step]');
    if (!b) return;
    step(b.closest('[data-id]').dataset.id, +b.dataset.step);
  });
  $('.es-pay').addEventListener('click', pay);
  $('.es-swap').addEventListener('click', () => { hooks.sfx?.(); payGem = !payGem; say(); paint(); });
  // มือถือแนวนอน: เงื่อนไขการส่งย่อเป็นปุ่ม ! ข้างปุ่มสั่งซื้อ (ผู้ใช้ 4 ธ.ค. 2026) — แตะ = เปิด/ปิดป๊อป · แตะที่อื่นในร้าน = ปิด
  const tip = (on) => { $('.es-tip').classList.toggle('on', on); $('.es-info').setAttribute('aria-expanded', String(on)); };
  $('.es-info').addEventListener('click', (e) => { e.stopPropagation(); hooks.sfx?.(); tip(!$('.es-tip').classList.contains('on')); });
  el.addEventListener('click', (e) => { if (!e.target.closest('.es-info')) tip(false); });
  window.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.code === 'Escape') { e.stopImmediatePropagation(); closeEShop(); }
  }, true);
}
const isOpen = () => ov && !ov.classList.contains('hidden');

/** เพดานต่อสินค้า: ของที่มีได้ชิ้นเดียว (ของเล่น/ของแต่งห้อง) = 1 ถ้ายังไม่มี · อื่น ๆ 99 */
function maxOf(id) {
  const c = catalogItem(id);
  if (!c) return 0;
  if (c.max_own) return Math.max(0, Math.floor((c.max_own - ownedQty(c.gives)) / c.qty));
  if (c.gives === 'grow') return growBuyable().left;   // ยาเร่งโต: ขายเป็นรอบ · วันละ 1 ขวด (shop.js GROW_SALE)
  return 99;
}
/** บรรทัดใต้ชื่อยาเร่งโต: ขายอยู่ = คำอธิบายเดิม · ปิด = รอบถัดไป · ครบวันนี้ = พรุ่งนี้ */
function growNote() {
  const g = growBuyable(), sale = growSale(now());
  if (g.why === 'closed') return `ยังไม่เปิดขาย · รอบถัดไป ${new Date(sale.next + 7 * 3600e3).toISOString().slice(11, 16)} น.`;
  if (g.why === 'done') return 'วันนี้ซื้อครบ 1 ขวดแล้ว · พรุ่งนี้มาใหม่นะ';
  return ITEMS.grow.desc;
}
function priceOf(id) { return catalogItem(id)?.price ?? ITEMS[id]?.price ?? 0; }
/** ราคาตามสกุลที่เลือกจ่าย — อัญมณี = gemCost (ราคาทุกชิ้นหาร GEM_RATE ลงตัว ยอดแยกบรรทัดจึงรวมได้เท่ายอดรวม) */
const amt = (gold) => (payGem ? gemCost(gold) : gold);
const money = (gold) => `${payGem ? GEM : COIN}${fmt(amt(gold))}`;

/** ข้อความในตะกร้า (สั่งไม่สำเร็จ / ใส่เพิ่มไม่ได้) — ป้ายแจ้งเตือนกลางจอของเมืองอยู่ใต้หน้าร้าน มองไม่เห็น */
function say(msg = '') {
  const m = $('.es-msg');
  m.textContent = msg;
  m.classList.toggle('on', !!msg);
}

function step(id, d) {
  const n = Math.max(0, Math.min(maxOf(id), (cart[id] || 0) + d));
  if (n === (cart[id] || 0)) { if (d > 0) say(maxOf(id) === 0 ? 'มีของชิ้นนี้แล้ว' : 'ใส่ตะกร้าได้เท่านี้แล้ว'); return; }
  say();
  hooks.sfx?.(d > 0 ? 'pop' : 'click');
  if (n) cart[id] = n; else delete cart[id];
  paint();
}

function sums() {
  const sub = Object.entries(cart).reduce((a, [id, n]) => a + priceOf(id) * n, 0);
  return { sub, tot: sub + DELIVERY_FEE, count: Object.values(cart).reduce((a, b) => a + b, 0) };
}

// แถบสถานะพัสดุบนหัวร้านเอาออกแล้ว (ผู้ใช้ 4 ธ.ค.) — บอกที่ข้อความแดงในตะกร้าที่เดียว (BLOCK)
function paint() {
  const W = wallet();
  // ป้ายบนหัวร้าน = ยอดของสกุลที่กำลังจะจ่าย
  el.classList.toggle('pay-gem', payGem);
  $('.es-gold').setAttribute('aria-label', payGem ? 'อัญมณีที่มี' : 'ทองที่มี');
  $('.es-gold-ic').innerHTML = payGem ? GEM : COIN;
  $('.es-gold-n').textContent = fmt(payGem ? W.gems : W.gold);
  const sw = $('.es-swap');
  sw.setAttribute('aria-pressed', String(payGem));
  sw.setAttribute('aria-label', payGem ? 'สลับไปจ่ายด้วยทอง' : 'สลับไปจ่ายด้วยอัญมณีชมพู');
  for (const b of el.querySelectorAll('.es-cats button')) { const on = b.dataset.cat === cat; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); }
  // การ์ดสินค้าในหมวด
  const grid = $('.es-grid');
  grid.replaceChildren();
  for (const it of SHOP_ITEMS[cat] || []) {
    if (!catalogItem(it.id)) continue;   // เซิร์ฟเวอร์ยังไม่มีสินค้านี้ (ยังไม่ได้รัน town.sql รอบใหม่) = ไม่โชว์
    const n = cart[it.id] || 0, max = maxOf(it.id), owned = max === 0 && !n;
    const d = document.createElement('div');
    d.className = 'es-card' + (n ? ' in' : '') + (owned ? ' owned' : '');
    d.dataset.id = it.id;
    const src = hooks.iconSrc?.(it.icon);
    d.innerHTML = `<span class="ic">${src ? `<img alt="" src="${src}">` : ''}${it.pack ? `<i class="pack">×${it.pack[0]}</i>` : it.uses ? `<i class="pack use">${it.uses} ครั้ง</i>` : ''}</span>`
      + (it.tag ? `<em class="tag">${it.tag}</em>` : '')
      + `<b class="nm"></b><small class="ds"></small>`
      + `<span class="pr">${money(priceOf(it.id))}</span>`
      + (owned ? `<span class="have">${it.id === 'grow' ? (growBuyable().why === 'done' ? 'ซื้อแล้ววันนี้' : 'ยังไม่เปิดขาย') : 'มีแล้ว'}</span>`
        : `<span class="qty"><button type="button" data-step="-1" aria-label="ลด"${n ? '' : ' disabled'}>−</button><i>${n}</i><button type="button" data-step="1" aria-label="เพิ่ม"${n >= max ? ' disabled' : ''}>+</button></span>`);
    d.querySelector('.nm').textContent = it.name;
    d.querySelector('.ds').textContent = (it.id === 'grow' ? growNote() : it.desc).replace(/ · /g, '\u00A0· ');   // จุดคั่นติดคำหน้า ไม่ขึ้นต้นบรรทัดใหม่
    grid.appendChild(d);
  }
  // ตะกร้า
  const ids = Object.keys(cart);
  const lines = $('.es-lines');
  lines.replaceChildren();
  for (const id of ids) {
    const it = ITEMS[id];
    const li = document.createElement('li');
    li.dataset.id = id;
    const src = hooks.iconSrc?.(it.icon);
    li.innerHTML = `<span class="ic">${src ? `<img alt="" src="${src}">` : ''}</span><span class="nm"></span>`
      + `<span class="qty sm"><button type="button" data-step="-1" aria-label="ลด">−</button><i>${cart[id]}</i><button type="button" data-step="1" aria-label="เพิ่ม"${cart[id] >= maxOf(id) ? ' disabled' : ''}>+</button></span>`
      + `<b>${fmt(amt(priceOf(id) * cart[id]))}</b>`;
    li.querySelector('.nm').textContent = it.name;
    lines.appendChild(li);
  }
  el.classList.toggle('empty', !ids.length);
  const S = sums();
  $('.es-sub').textContent = fmt(amt(S.sub));
  $('.es-fee').textContent = fmt(amt(DELIVERY_FEE));
  const cost = payGem ? gemCost(S.tot) : S.tot, ic = payGem ? GEM : COIN;
  $('.es-tot').innerHTML = `${ic}${fmt(cost)}`;
  const pay = $('.es-pay');
  const poor = ids.length && cost > (payGem ? W.gems : W.gold);
  const block = BLOCK[orderBlock()];   // ของกำลังมาส่ง / กล่องครบ 3 — ยังสั่งเพิ่มไม่ได้
  if (block && !busy) say(block[0]);
  else if (!busy && BLOCK_MSGS.has($('.es-msg').textContent)) say();   // ของมาถึงระหว่างเปิดร้าน = ปลดล็อก
  pay.disabled = busy || !ids.length || poor || !!block;
  pay.innerHTML = busy ? 'กำลังสั่ง…' : block ? block[1] : !ids.length ? 'สั่งซื้อ' : poor ? (payGem ? 'อัญมณีไม่พอ' : 'ทองไม่พอ') : `สั่งซื้อ · ${ic}${fmt(cost)}`;
}

async function pay() {
  if (busy || !Object.keys(cart).length) return;
  const b = BLOCK[orderBlock()];
  if (b) { say(b[0]); return; }
  busy = true;
  say();
  paint();
  const items = { ...cart };
  const res = await order(items, payGem ? 'gems' : 'gold');
  busy = false;
  if (!res.ok) { hooks.sfx?.('boop'); say('สั่งไม่สำเร็จ · ' + res.msg); paint(); return; }
  addParcel(res.gives, items, res.total);
  cart = {};
  hooks.sfx?.('bell');
  hooks.onOrder?.();
  closeEShop();
  hooks.toast?.(`สั่งแล้ว! รถส่งของกำลังไป อีก ${Math.round(SHIP_MS / 1000)} วินาทีถึงหน้าประตูห้อง`);
}

/** hooks: { onOpen, onClose, onOrder, sfx(name), toast(msg), iconSrc(icon), icon(hudName) } */
export function openEShop(h = {}) {
  hooks = h;
  if (!ov) build();
  ov.classList.remove('hidden');
  say();
  el.classList.remove('es-enter'); void el.offsetWidth; el.classList.add('es-enter');
  hooks.onOpen?.();
  paint();
  clearInterval(timer);
  // ของมาถึงระหว่างเปิดร้าน = ปุ่มสั่งปลดล็อกเอง
  let was = orderBlock();
  timer = setInterval(() => {
    if (!isOpen()) return;
    const now = orderBlock();
    if (now !== was) { was = now; paint(); }
  }, 500);
}
export function closeEShop() {
  if (!isOpen()) return;
  ov.classList.add('hidden');
  clearInterval(timer);
  hooks.onClose?.();
}
export const eshopOpen = isOpen;
