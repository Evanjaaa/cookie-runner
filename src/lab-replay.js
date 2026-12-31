/**
 * ย้อนดูที่เพิ่งเล่น (หน้าทดลองเท่านั้น ไม่เข้าเกมจริง) — อัดภาพบนฉากเป็นวิดีโอระหว่างเล่น แล้วเปิดดูแบบหยุด เลื่อน ช้า ทีละภาพ
 *   const R = createReplay({ view, stage, controls, onOpen, onClose })
 *   R.start() เริ่มอัดรอบใหม่ (ทิ้งของเก่า) · R.frame(active) เรียกหลังวาดทุกเฟรม active = กำลังเล่นอยู่ · R.open() / R.close()
 * ช่วงที่กดหยุดเกมไม่ถูกอัด · ไม่มีเสียง · เก็บในความจำของหน้า ปิดหน้าแล้วหาย ยาวสุด MAX วินาที
 */
// webm มาก่อน: เปิดดูทั้งที่ยังอัดค้างอยู่ได้ (mp4 ต้องปิดไฟล์ก่อน) · vp8 ก่อน h264: ตัวเข้ารหัสของการ์ดจอใช้เวลาตั้งตัวราว 2–3 วินาที ภาพช่วงแรกหาย
const KINDS = ['video/webm;codecs=vp8', 'video/webm;codecs=h264', 'video/webm', 'video/mp4'];
const WIDE = 1280, RATE = 8e6, MAX = 300, STEP = 1 / 60;
const time = (s) => { const v = Math.max(0, s); return `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}.${Math.floor(v * 10 % 10)}`; };

export function createReplay({ view, stage, controls, onOpen, onClose }) {
  const kind = globalThis.MediaRecorder && view.captureStream ? KINDS.find((k) => MediaRecorder.isTypeSupported(k)) : null;
  const cv = document.createElement('canvas'), c = cv.getContext('2d', { alpha: false }), $ = (q) => controls.querySelector(`[data-rp="${q}"]`);
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.className = 'rp-video'; video.hidden = true; stage.append(video);
  let rec = null, track = null, parts = [], len = 0, since = 0, url = '', file = null, opened = false, want = null, total = 0;

  const drop = () => { if (rec) { rec.ondataavailable = null; if (rec.state !== 'inactive') rec.stop(); } track?.stop(); rec = track = null; };
  let fresh = false;          // รอเฟรมแรกของรอบใหม่ก่อนค่อยเปิดตัวอัด ไม่งั้นภาพรอบก่อนติดมาเป็นเฟรมแรก
  function start() { drop(); parts = []; len = 0; since = 0; fresh = !!kind; }
  function setup() {
    fresh = false;
    cv.width = WIDE; cv.height = Math.round(WIDE * view.height / view.width / 2) * 2; c.drawImage(view, 0, 0, cv.width, cv.height);
    const flow = cv.captureStream(0); track = flow.getVideoTracks()[0]; const mine = parts;
    rec = new MediaRecorder(flow, { mimeType: kind, videoBitsPerSecond: RATE }); rec.ondataavailable = (e) => { if (e.data.size) mine.push(e.data); };
    rec.start(1000); rec.pause();
  }
  const long = () => len + (rec?.state === 'recording' ? (performance.now() - since) / 1000 : 0);
  const rest = () => { if (rec?.state === 'recording') { rec.pause(); len += (performance.now() - since) / 1000; } };
  function frame(active) {
    if (opened) return; if (fresh && active) setup(); if (!rec || rec.state === 'inactive') return; if (!active || long() > MAX) return rest();
    if (Math.abs(view.height / view.width - cv.height / cv.width) > 0.01) { start(); setup(); }          // สลับมุมมอง iPad = สัดส่วนเปลี่ยน เริ่มอัดใหม่
    if (rec.state === 'paused') { rec.resume(); since = performance.now(); }
    c.drawImage(view, 0, 0, cv.width, cv.height); track.requestFrame?.();
  }
  addEventListener('visibilitychange', () => { if (document.hidden) { rest(); video.pause(); } });

  /** วิดีโอที่อัดสด ๆ ไม่มีความยาวติดมา — เลื่อนไปท้ายสุดหนึ่งครั้งให้เบราว์เซอร์นับเอง */
  const on = (name, ms = 4000) => new Promise((ok) => { const end = () => { video.removeEventListener(name, end); clearTimeout(id); ok(); }, id = setTimeout(end, ms); video.addEventListener(name, end); });
  let again = false, turn = 0;          // turn = ครั้งที่เปิด: กดกลับหรือเริ่มใหม่ระหว่างเตรียมภาพ = งานที่ค้างต้องเลิกเอง
  const busy = (is) => { for (const b of controls.querySelectorAll('button, input')) if (b !== $('close')) b.disabled = is; if (is) $('time').textContent = 'กำลังเตรียมภาพ…'; };
  async function load() { URL.revokeObjectURL(url); file = new Blob(parts, { type: kind.split(';')[0] }); url = URL.createObjectURL(file); const ok = Promise.race([on('loadeddata'), on('error')]); video.src = url; await ok; }
  async function open() {
    if (!rec || rec.state === 'inactive' || opened || long() < 0.3) return false; opened = true; const me = ++turn, gone = () => me !== turn; onOpen?.(); controls.hidden = false; busy(true);
    if (rec.state === 'recording') { c.drawImage(view, 0, 0, cv.width, cv.height); track.requestFrame?.(); await new Promise((ok) => setTimeout(ok, 120)); rest(); if (gone()) return true; }          // ภาพสุดท้ายต้องทันเข้าไฟล์ก่อนพัก
    // ตัวเข้ารหัสทำงานตามหลังภาพ: รอให้เฟรมท้าย ๆ ออกมาก่อน และรอจนมีภาพจริง (ก้อนแรกที่ได้อาจว่างเปล่า)
    const bytes = () => parts.reduce((n, p) => n + p.size, 0), nap = (ms) => new Promise((ok) => setTimeout(ok, ms));
    for (let i = 0, was = -1e9; i < 10 && rec.state !== 'inactive'; i++) { await nap(250); if (gone()) return true; const n = bytes(); if (n > 2000 && n - was < 200) break; was = n; rec.requestData(); }
    await load(); if (gone()) return true;
    if (video.readyState < 2) {          // เปิดไฟล์ที่ยังอัดค้างไม่ได้ (บางเบราว์เซอร์) = ปิดไฟล์ก่อน แล้วเล่นต่อค่อยอัดรอบใหม่
      again = true; if (rec.state !== 'inactive') await new Promise((ok) => { rec.addEventListener('stop', ok, { once: true }); rec.stop(); }); if (gone()) return true; await load(); if (gone()) return true;
    }
    if (!Number.isFinite(video.duration)) { video.currentTime = 1e7; await on('seeked'); if (gone()) return true; }
    total = Number.isFinite(video.duration) && video.duration > 0.1 ? video.duration : len; busy(false); video.hidden = false; $('bar').max = total; speed(1); seek(Math.max(0, total - 5)); show(); $('play').focus({ preventScroll: true }); return true;
  }
  function close() { if (!opened) return; opened = false; turn++; want = null; video.pause(); video.hidden = true; controls.hidden = true; video.removeAttribute('src'); video.load(); if (again) { again = false; start(); } onClose?.(); }

  /** ลากแถบเร็ว ๆ: รอภาพก่อนหน้าขึ้นก่อนค่อยไปจุดล่าสุด ภาพจึงตามนิ้วทัน */
  function seek(t) { if ($('play').disabled) return; want = Math.max(0, Math.min(total - STEP / 2, t)); if (!video.seeking) { video.currentTime = want; want = null; } show(); }
  video.addEventListener('seeked', () => { if (want != null && opened) { video.currentTime = want; want = null; } show(); });
  const now = () => want ?? video.currentTime;
  function show() { if (!opened || $('play').disabled) return; if (document.activeElement !== $('bar') || !video.paused) $('bar').value = now(); $('time').textContent = `${time(now())} / ${time(total)}`; $('play').textContent = video.paused ? 'เล่น' : 'หยุด'; }
  (function tick() { requestAnimationFrame(tick); if (opened && !video.paused) show(); })();
  for (const e of ['play', 'pause', 'ended']) video.addEventListener(e, show);
  const toggle = () => { if ($('play').disabled) return; if (!video.paused) return video.pause(); if (now() > total - 0.1) seek(0); video.play().catch(() => { /* เบราว์เซอร์ไม่ให้เล่น = กดอีกครั้ง */ }); };
  const nudge = (d) => { video.pause(); seek(now() + d); };
  const speed = (v) => { video.defaultPlaybackRate = video.playbackRate = v; for (const b of controls.querySelectorAll('[data-speed]')) { const is = +b.dataset.speed === v; b.classList.toggle('on', is); b.setAttribute('aria-pressed', is); } };
  function save() { const a = document.createElement('a'); a.href = url; a.download = `meowzing-replay.${file.type.includes('mp4') ? 'mp4' : 'webm'}`; a.click(); }

  $('bar').step = STEP; $('bar').oninput = (e) => { video.pause(); seek(+e.target.value); };
  $('play').onclick = toggle; $('back').onclick = () => nudge(-STEP); $('next').onclick = () => nudge(STEP); $('back5').onclick = () => seek(now() - 5); $('next5').onclick = () => seek(now() + 5); $('save').onclick = save; $('close').onclick = close;
  for (const b of controls.querySelectorAll('[data-speed]')) b.onclick = () => speed(+b.dataset.speed);
  video.onclick = toggle;
  // ตอนย้อนดู แป้นพิมพ์คุมวิดีโอ ไม่ใช่เกม (capture = มาก่อนตัวคุมของหน้า)
  addEventListener('keydown', (e) => {
    if (!opened) return; e.stopImmediatePropagation(); const k = e.code, press = e.target.closest?.('button');
    if (k === 'Escape') close(); else if (k === 'Space' && !press) toggle(); else if (k === 'ArrowLeft') nudge(-STEP); else if (k === 'ArrowRight') nudge(STEP); else return; e.preventDefault();
  }, true);
  return { ok: !!kind, start, frame, open, close, video, get opened() { return opened; }, get length() { return long(); }, get total() { return total; }, get kind() { return kind; } };
}
