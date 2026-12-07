// src/item-lab.js — ห้องสร้างของใช้ในเกม (item-lab.html · ผู้ใช้สั่ง 7 ธ.ค. 2026)
// ภาพทุกชิ้นมาจาก render/item-art.js (ITEMS) — หน้านี้แค่โชว์ บันทึกเป็นภาพ และจำลองตอนอยู่ในเกม
// ไม่อ่าน/ไม่เขียนข้อมูลผู้เล่น ไม่แตะเซิร์ฟเวอร์ · เลือกของผ่านลิงก์ได้: item-lab.html?item=<id>
import { ITEMS } from './render/item-art.js';

const $ = (id) => document.getElementById(id);
const S = { id: new URLSearchParams(location.search).get('item') || ITEMS[0].id, anim: true };
const cur = () => ITEMS.find((it) => it.id === S.id) || ITEMS[0];
// ตัวตัดคำไทยของเบราว์เซอร์ไม่รู้จัก "กาช่า" → หั่นเป็น "กา / ช่า" · ห่อไว้ให้ตกบรรทัดทั้งคำ
const keepWords = (t) => t.replace(/กาช่า/g, '<span class="nb">กาช่า</span>');
const SIZES = [260, 160, 96, 48, 32];
const ICON_MAX = 48;          // เล็กกว่านี้ใช้แบบไอคอน
const PNG_W = 1600;
const DEMO_HAVE = 12, DEMO_NEED = 30;   // ตัวอย่างโทเคน: ต้องสะสม 30 แลกสกิน (ผู้ใช้ 8 ธ.ค. 2026 — ค่าจริง TOKEN_NEED ใน src/gacha.js) · 12 = จำนวนสมมติ
const BG = {
  grape: 'linear-gradient(160deg, #E2C6F6 0%, #C49BEA 100%)',
  candy: 'radial-gradient(120% 90% at 50% 20%, #FFEAF5 0%, #FBC0DD 60%, #F49ACB 100%)',
  ice: 'radial-gradient(120% 90% at 50% 15%, #F2FBFF 0%, #BFE3FA 55%, #8FB8EC 100%)',
  lobby: 'radial-gradient(120% 90% at 50% 10%, #8A6A3E 0%, #3E2D1F 55%, #15100C 100%)',
  palace: 'linear-gradient(180deg, #CFE3FB 0%, #EAF1FD 55%, #FFE0EC 100%)',
  white: '#FFFFFF',
  night: 'radial-gradient(120% 90% at 50% 10%, #3A2654 0%, #1B1029 100%)',
  clear: 'repeating-conic-gradient(#EFE6F5 0% 25%, #FFFFFF 0% 50%) 0 0 / 22px 22px',
};
// อุ้งเท้าขาวในวงกลมปุ่มตู้กาช่า (รูปทรงเดียวกับ item-art.js)
const PAW = '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="#FFFFFF"><ellipse cx="7.4" cy="13.6" rx="3.2" ry="3.9" transform="rotate(-22 7.4 13.6)"/><ellipse cx="12.5" cy="7.6" rx="3.4" ry="4.2" transform="rotate(-6 12.5 7.6)"/><ellipse cx="19.5" cy="7.6" rx="3.4" ry="4.2" transform="rotate(6 19.5 7.6)"/><ellipse cx="24.6" cy="13.6" rx="3.2" ry="3.9" transform="rotate(22 24.6 13.6)"/><path d="M16 13.8c4.6 0 9 3.6 9.4 8 .3 3.4-2.2 5.6-5.2 5.4-1.7-.1-2.6-.9-4.2-.9s-2.5.8-4.2.9c-3 .2-5.5-2-5.2-5.4.4-4.4 4.8-8 9.4-8Z"/></g></svg>';

$('itemChips').innerHTML = ITEMS.map((it) => `<button type="button" class="chip" data-id="${it.id}">${it.name}</button>`).join(' ');   // เว้นวรรคคั่น = จุดตัดบรรทัด (แถวชิปไหลแบบข้อความ)

function paint() {
  const it = cur();
  document.querySelectorAll('#itemChips .chip').forEach((b) => b.classList.toggle('on', b.dataset.id === it.id));
  $('stage').innerHTML = `<div class="float">${it.svg()}</div>`;
  $('nm').textContent = it.name;
  $('info').innerHTML = `<dt>ชนิด</dt><dd>${it.kind}</dd><dt>ใช้ทำอะไร</dt><dd>${keepWords(it.use)}</dd><dt>ได้มาจาก</dt><dd>${it.from}</dd><dt>รหัสในโค้ด</dt><dd><code>${it.id}</code></dd>`;
  $('sizes').innerHTML = SIZES.map((w) => `<figure><div class="sz" style="width:${w}px">${it.svg({ detail: w <= ICON_MAX ? 'icon' : 'full' })}</div>
    <figcaption>${w} px${w <= ICON_MAX ? ' · แบบไอคอน' : ''}</figcaption></figure>`).join('');
  const ic = () => it.svg({ detail: 'icon' });
  const pop = (title, cap) => `<figure><div class="mk"><div class="pop"><h3>${title}</h3>
      <div class="popart">${it.svg()}<span class="cnt">×1</span></div><p>${it.name}</p><button type="button" class="ok">ตกลง</button></div></div>
      <figcaption>${cap}</figcaption></figure>`;
  $('mocks').innerHTML = it.type === 'token' ? `
    <figure><div class="mk"><span class="pill"><span class="pic">${ic()}</span><b>${DEMO_HAVE}<small>/${DEMO_NEED}</small></b><span class="plus" aria-hidden="true">+</span></span></div>
      <figcaption>แถบบนจอ · นับโทเคนที่สะสม</figcaption></figure>
    <figure><div class="mk"><div class="trade"><h3>แลกสกิน</h3><div class="tart">${it.svg()}</div><p>${it.skin}</p>
      <div class="meter"><span class="trk"><i style="width:100%"></i></span><b>${DEMO_NEED}/${DEMO_NEED}</b></div>
      <button type="button" class="gold">แลกเลย</button></div></div>
      <figcaption>หน้าแลกสกิน · ตอนสะสมครบ</figcaption></figure>
    ${pop('ได้รับโทเคน!', 'ได้รับโทเคนจากกิจกรรม')}` : `
    <figure><div class="mk"><span class="pill"><span class="pic">${ic()}</span><b>3</b><span class="plus" aria-hidden="true">+</span></span></div>
      <figcaption>แถบบนจอ · นับตั๋วที่มี</figcaption></figure>
    <figure><div class="mk"><button type="button" class="gbtn"><span class="gpaw">${PAW}</span>
      <span class="gtx"><i><span class="pic">${ic()}</span>×1</i><b>1 ครั้ง</b></span></button></div>
      <figcaption>ปุ่มสุ่มที่ตู้กาช่า · ใช้ตั๋วแทนทอง</figcaption></figure>
    ${pop('ได้รับรางวัลกิจกรรม!', 'ได้รับของวันกิจกรรม')}`;
  $('mockNote').textContent = it.type === 'token'
    ? `เป็นภาพจำลอง · ในเกมสะสมครบ ${DEMO_NEED} อันแลกสกินได้ (${DEMO_HAVE} เป็นตัวเลขสมมติ)`
    : 'เป็นภาพจำลอง ยังไม่ได้ต่อเข้าเกมจริง';
}

$('itemChips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  S.id = b.dataset.id;
  history.replaceState(null, '', `?item=${S.id}`);
  paint();
});
$('bgChips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  document.querySelectorAll('#bgChips .chip').forEach((c) => c.classList.toggle('on', c === b));
  document.body.style.setProperty('--bg', BG[b.dataset.bg]);
});
$('animChip').addEventListener('click', (e) => {
  S.anim = !S.anim;
  e.currentTarget.classList.toggle('on', S.anim);
  e.currentTarget.setAttribute('aria-pressed', String(S.anim));
  document.body.classList.toggle('still', !S.anim);
});

const say = (t) => { $('msg').textContent = t; clearTimeout(say.t); say.t = setTimeout(() => { $('msg').textContent = ''; }, 2600); };

/** บันทึกเป็น PNG พื้นใส กว้าง PNG_W (ภาพนิ่ง ไม่มีแถบแสงกวาด) */
$('savePng').addEventListener('click', async () => {
  const it = cur();
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(it.svg({ anim: false }));
  try { await img.decode(); } catch { say('บันทึกไม่สำเร็จ ลองอีกครั้งนะ'); return; }
  const c = document.createElement('canvas');
  c.width = PNG_W;
  c.height = Math.round((PNG_W * it.vb[1]) / it.vb[0]);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  c.toBlob((blob) => {
    if (!blob) { say('บันทึกไม่สำเร็จ ลองอีกครั้งนะ'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${it.id}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    say('บันทึกแล้ว');
  }, 'image/png');
});

$('copySvg').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(cur().svg({ anim: false })); say('คัดลอกแล้ว'); }
  catch { say('คัดลอกไม่ได้ (เบราว์เซอร์ไม่อนุญาต)'); }
});

paint();
