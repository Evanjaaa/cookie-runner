// src/item-lab.js — ห้องสร้างของใช้ในเกม (item-lab.html · ผู้ใช้สั่ง 7 ธ.ค. 2026)
// ภาพทุกชิ้นมาจาก render/item-art.js (ITEMS) — หน้านี้แค่โชว์ บันทึกเป็นภาพ และจำลองตอนอยู่ในเกม
// ไม่อ่าน/ไม่เขียนข้อมูลผู้เล่น ไม่แตะเซิร์ฟเวอร์ · เลือกของผ่านลิงก์ได้: item-lab.html?item=<id>
import { ITEMS as ART_ITEMS, sweetOldTokenSvg } from './render/item-art.js';
import { PROFILE_FRAMES, sweetOldFrameSvg } from './render/frame-art.js';
import { PROFILE_BGS, sweetOldBgSvg } from './render/card-bg-art.js';

// กรอบโปรไฟล์ธีมตู้กาช่า (render/frame-art.js · ผู้ใช้ 9 ธ.ค. 2026) — ต่อท้ายรายการของใช้ ภาพกรอบล้วน (ช่องกลางใส)
const FRAME_NAMES = { sweet: 'ขนมหวาน', princess: 'องค์หญิงหิมะ', noble: 'ลูกคุณหนูจอมซน', chawee: 'พี่ชาวี' };
const FRAME_ITEMS = Object.keys(PROFILE_FRAMES).map((m) => ({
  id: m + 'Frame', name: 'กรอบโปรไฟล์' + FRAME_NAMES[m], kind: 'กรอบโปรไฟล์', type: 'frame',
  use: 'ใส่ครอบรูปหน้าโปรไฟล์ — เห็นที่การ์ดหน้าแรก หน้าโปรไฟล์ และคนอื่นที่ส่องโปรไฟล์',
  from: 'แลกโทเคนตู้' + FRAME_NAMES[m] + ' 10 อัน (หน้าตู้กาช่า → แลกโทเคน → ของรางวัลอื่น)',
  vb: [200, 200], svg: (o = {}) => PROFILE_FRAMES[m]({ anim: o.anim !== false && !document.body.classList.contains('still') }),   // บันทึก PNG / ปุ่มหยุดขยับ = ภาพนิ่ง
}));
// พื้นหลังโปรไฟล์ธีมตู้ (render/card-bg-art.js · ผู้ใช้ 9 ธ.ค. 2026 — แทนของแต่งบ้าน) · ภาพ 480×300 ปูเต็มการ์ดน้องในหน้าโปรไฟล์
const BG_NAMES = { sweet: 'วังขนมหวาน', princess: 'เมืองหิมะ', noble: 'ห้องโถงวัง', chawee: 'พรมแดง VIP' };   // ชื่อเดียวกับ BG_NAME ใน gacha.js
const BG_ITEMS = Object.keys(PROFILE_BGS).map((m) => ({
  id: m + 'Bg', name: 'พื้นหลัง' + BG_NAMES[m], kind: 'พื้นหลังโปรไฟล์', type: 'bg',
  use: 'ปูพื้นหลังการ์ดน้องในหน้าโปรไฟล์ — คนอื่นที่ส่องโปรไฟล์ก็เห็น',
  from: 'แลกโทเคนตู้' + FRAME_NAMES[m] + ' 15 อัน (หน้าตู้กาช่า → แลกโทเคน → ของรางวัลอื่น)',
  vb: [480, 300], svg: (o = {}) => PROFILE_BGS[m]({ anim: o.anim !== false && !document.body.classList.contains('still') }),
}));
// แบบเดิมของชุดขนมหวาน (ก่อนชุดใหม่ 10 ธ.ค. 2026) — ไว้เทียบกับแบบใหม่เท่านั้น ไม่ได้อยู่ในเกมแล้ว · ต่อท้ายรายการ
const still = () => document.body.classList.contains('still');
const OLD_NOTE = 'แบบก่อนชุดใหม่ (10 ธ.ค. 2026) — เก็บไว้เทียบ ไม่ได้ใช้ในเกมแล้ว';
const OLD_ITEMS = [
  { ...ART_ITEMS.find((it) => it.id === 'sweetToken'), id: 'sweetOldToken', name: 'โทเคนสกินขนมหวาน (แบบเดิม)', from: OLD_NOTE, svg: sweetOldTokenSvg },
  { ...FRAME_ITEMS.find((it) => it.id === 'sweetFrame'), id: 'sweetOldFrame', name: 'กรอบโปรไฟล์ขนมหวาน (แบบเดิม)', from: OLD_NOTE,
    svg: (o = {}) => sweetOldFrameSvg({ anim: o.anim !== false && !still() }) },
  { ...BG_ITEMS.find((it) => it.id === 'sweetBg'), id: 'sweetOldBg', name: 'พื้นหลังทุ่งขนมหวาน (แบบเดิม)', from: OLD_NOTE,
    svg: (o = {}) => sweetOldBgSvg({ anim: o.anim !== false && !still() }) },
];
const ITEMS = [...ART_ITEMS, ...FRAME_ITEMS, ...BG_ITEMS, ...OLD_ITEMS];
// หน้าน้องตัวจริง (ตัววาดเดียวกับเกม) ไว้ใส่ในกรอบ — โหลดตอนเปิดดูกรอบครั้งแรก · ยังไม่มา = วงกลมสีพาสเทลแทน
let FACE = '';
function loadFace() {
  if (loadFace.p) return loadFace.p;
  loadFace.p = Promise.all([import('./render/cat2.js'), import('./skins.js')]).then(([c2, sk]) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 288;
    const c = cv.getContext('2d');
    c.scale(3, 3);
    c.fillStyle = '#FFF6EE';
    c.fillRect(0, 0, 96, 96);
    c2.drawCatFaceAuto(c, 48, 56, 2.5, sk.SKINS[0]);
    FACE = cv.toDataURL('image/png');
    if (cur().type === 'frame') paint();
  }).catch(() => {});
  return loadFace.p;
}
/** การ์ดน้องหน้าโปรไฟล์: พื้นหลัง + น้องทั้งตัว (ตัววาดเดียวกับเกม) + ป้ายออนไลน์/ชื่อชุด */
let BODY = '';
function loadBody() {
  if (loadBody.p) return loadBody.p;
  loadBody.p = Promise.all([import('./render/cat2.js'), import('./skins.js')]).then(([c2, sk]) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 480;
    const c = cv.getContext('2d');
    c.scale(2, 2);
    c2.drawCatAuto(c, 112, 220, 2.75, sk.SKINS[0], 0);
    BODY = cv.toDataURL('image/png');
    if (cur().type === 'bg') paint();
  }).catch(() => {});
  return loadBody.p;
}
const bgCard = (it, cls = '') => `<div class="bgcard ${cls}">${it.svg()}${BODY ? `<img class="bgcat" src="${BODY}" alt="">` : ''}<span class="bgon"><i></i>ใช้งานอยู่</span><span class="bgchip">ส้มน้อย - ขนล้วน</span></div>`;
/** กรอบครอบหน้าน้อง (ช่องกลางกรอบ = 64% ของภาพ) */
const framed = (it) => `<div class="frwrap"><span class="frface">${FACE ? `<img src="${FACE}" alt="">` : ''}</span>${it.svg()}</div>`;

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
  if (it.type === 'frame') loadFace();
  if (it.type === 'bg') loadBody();
  $('stage').innerHTML = it.type === 'bg' ? `<div class="bgstage">${bgCard(it)}</div>` : `<div class="float${it.type === 'frame' ? ' fr' : ''}">${it.type === 'frame' ? framed(it) : it.svg()}</div>`;
  $('nm').textContent = it.name;
  $('info').innerHTML = `<dt>ชนิด</dt><dd>${it.kind}</dd><dt>ใช้ทำอะไร</dt><dd>${keepWords(it.use)}</dd><dt>ได้มาจาก</dt><dd>${it.from}</dd><dt>รหัสในโค้ด</dt><dd><code>${it.id}</code></dd>`;
  $('sizes').innerHTML = SIZES.map((w) => `<figure><div class="sz" style="width:${w}px">${it.svg({ detail: w <= ICON_MAX ? 'icon' : 'full' })}</div>
    <figcaption>${w} px${w <= ICON_MAX ? ' · แบบไอคอน' : ''}</figcaption></figure>`).join('');
  const ic = () => it.svg({ detail: 'icon' });
  const pop = (title, cap) => `<figure><div class="mk"><div class="pop"><h3>${title}</h3>
      <div class="popart">${it.svg()}<span class="cnt">×1</span></div><p>${it.name}</p><button type="button" class="ok">ตกลง</button></div></div>
      <figcaption>${cap}</figcaption></figure>`;
  if (it.type === 'bg') {
    $('mocks').innerHTML = `
    <figure><div class="mk"><div class="bgprof">${bgCard(it, 'sm')}<div class="bgright"><b>แมวนิรนาม <i>Lv 1</i></b><span>คะแนนรวม ⭐</span></div></div></div>
      <figcaption>หน้าโปรไฟล์ · การ์ดน้อง (ซ้าย)</figcaption></figure>
    <figure><div class="mk"><div class="fpick"><div class="fopt"><span class="bgprev plain"></span><b>พื้นเดิม</b></div><div class="fopt on"><span class="bgprev">${it.svg({ anim: false })}</span><b>${it.name.replace('พื้นหลัง', '')}</b></div></div></div>
      <figcaption>กล่องตกแต่งโปรไฟล์ · แท็บพื้นหลัง</figcaption></figure>
    <figure><div class="mk"><div class="pop"><h3>ได้รับแล้ว!</h3><div class="popart sq">${it.svg({ anim: false })}</div><p>${it.name}</p><button type="button" class="ok">ตกลง</button></div></div>
      <figcaption>แลกได้จากหน้าแลกโทเคน</figcaption></figure>`;
    $('mockNote').textContent = 'ภาพจำลอง · ของจริงอยู่ในเกมแล้ว (หน้าโปรไฟล์ → แตะรูปหน้าหรือดินสอตอนแก้ไข → แท็บพื้นหลัง)';
    return;
  }
  if (it.type === 'frame') {
    $('mocks').innerHTML = `
    <figure><div class="mk"><div class="lcard">${framed(it)}<span class="lcinfo"><b><i>Lv1</i>แมวนิรนาม</b><span class="lcbar">0 / 260</span></span></div></div>
      <figcaption>การ์ดโปรไฟล์หน้าแรก</figcaption></figure>
    <figure><div class="mk"><div class="fpick"><div class="fopt">${framed({ svg: () => '' })}<b>ไม่ใส่กรอบ</b></div><div class="fopt on">${framed(it)}<b>${it.name.replace('กรอบโปรไฟล์', '')}</b></div></div></div>
      <figcaption>กล่องเลือกกรอบ · หน้าโปรไฟล์</figcaption></figure>
    <figure><div class="mk"><div class="pop"><h3>ได้รับแล้ว!</h3><div class="popart">${framed(it)}</div><p>${it.name}</p><button type="button" class="ok">ตกลง</button></div></div>
      <figcaption>แลกได้จากหน้าแลกโทเคน</figcaption></figure>`;
    $('mockNote').textContent = 'ภาพจำลอง · ของจริงอยู่ในเกมแล้ว (ใส่กรอบที่หน้าโปรไฟล์ — แตะรูปหน้าหน้าชื่อ)';
    return;
  }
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
  if (cur().type === 'frame') paint();   // กรอบขยับด้วย SMIL — วาดใหม่ให้นิ่ง/ขยับตามปุ่ม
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
