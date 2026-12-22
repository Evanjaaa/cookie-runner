// src/town/play/synth.js — เสียงดนตรีสังเคราะห์ของ "ท่วงทำนองเจ้าเหมียว" (ไม่มีไฟล์เสียง — สร้างสดด้วย WebAudio)
//   ทำนอง (ผู้เล่นกด) = กล่องดนตรี FM ใส ๆ · โน้ตกดค้าง = เสียงขลุ่ยนุ่มต่อท้ายกล่องดนตรี
//   ดนตรีประกอบ = เบสดีด · อาร์เปจจิโอกล่องดนตรีเบา ๆ · แพดนุ่ม · คอร์ดกระตุก · กลองเตะนุ่ม · ดีดนิ้ว · ลูกแซ็ก · ระฆังเล็ก
//   ทุกเสียงผ่านห้องก้อง (convolver สร้างเอง) + คอมเพรสเซอร์กันแตก
// ดนตรีประกอบต่อเข้า "สาย" (lane bus) ที่ตัดทิ้งได้ทั้งสายตอนพักเกม — เสียงที่จองล่วงหน้าไว้เงียบทันทีไม่ต้องตามหยุดทีละตัว

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function impulse(ctx, sec, decay) {
  const n = Math.round(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let lp = 0;
    for (let i = 0; i < n; i++) { const k = i / n, w = Math.random() * 2 - 1; lp += (w - lp) * (0.5 - k * 0.35); d[i] = lp * (1 - k) ** decay * (i < 120 ? i / 120 : 1); }
  }
  return b;
}

/** ctx = AudioContext · out = ปมปลายทาง (ช่องเสียงของเกม) */
export function createSynth(ctx, out) {
  const master = ctx.createGain(); master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 3.2; comp.attack.value = 0.004; comp.release.value = 0.18;
  master.connect(comp); comp.connect(out);
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 2.4, 2.8);
  const wet = ctx.createGain(); wet.gain.value = 0.3; verb.connect(wet); wet.connect(comp);
  const noiseBuf = (() => { const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; })();

  /** สายเสียง: dry + ส่งเข้าห้องก้อง · ตัดสายทิ้ง = เงียบทั้งหมดที่จองไว้ */
  function bus(level = 1, send = 0.35) {
    const g = ctx.createGain(); g.gain.value = level; g.connect(master);
    const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(verb);
    return { g, kill(at = ctx.currentTime) { g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(g.gain.value, at); g.gain.linearRampToValueAtTime(0, at + 0.06); setTimeout(() => { try { g.disconnect(); s.disconnect(); } catch { /* ปิดไปแล้ว */ } }, 400); } };
  }
  const lead = bus(1, 0.4);
  let band = bus(1, 0.3);

  const osc = (type, f, t, end, dst) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dst); o.start(t); o.stop(end); return o; };
  const amp = (dst, t, v, a, d, hold = 0) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); if (hold) g.gain.setValueAtTime(v, t + a + hold); g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); g.connect(dst); return g; };

  /** กล่องดนตรี: FM ใส ๆ + ฮาร์มอนิกที่สอง + เสียงดีดสั้น ๆ */
  function box(dst, t, m, v, ring = 1) {
    const f = hz(m), dec = Math.max(0.45, Math.min(1.9, 1.7 - (m - 60) * 0.025)) * ring, end = t + dec + 0.05;
    const g = amp(dst, t, v, 0.004, dec);
    const car = osc('sine', f, t, end, g);
    const mod = ctx.createOscillator(); mod.frequency.setValueAtTime(f * 3.5, t);
    const idx = ctx.createGain(); idx.gain.setValueAtTime(f * 1.4, t); idx.gain.exponentialRampToValueAtTime(f * 0.02, t + 0.25);
    mod.connect(idx); idx.connect(car.frequency); mod.start(t); mod.stop(end);
    osc('sine', f * 2, t, t + dec * 0.5, amp(dst, t, v * 0.22, 0.003, dec * 0.45));
    osc('triangle', f * 6.02, t, t + 0.08, amp(dst, t, v * 0.05, 0.001, 0.06));
  }
  /** ขลุ่ยนุ่ม (ต่อท้ายโน้ตกดค้าง) · คืน { release(at) } */
  function flute(dst, t, m, v) {
    const f = hz(m), g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.18); g.connect(dst);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = f * 4; lp.Q.value = 0.4; lp.connect(g);
    const a = osc('triangle', f, t, t + 30, lp), b = osc('sine', f * 2.003, t, t + 30, amp(lp, t, 0.25, 0.2, 30));
    const vib = ctx.createOscillator(), vd = ctx.createGain(); vib.frequency.value = 5.2; vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(f * 0.006, t + 0.5); vib.connect(vd); vd.connect(a.frequency); vib.start(t); vib.stop(t + 30);
    let done = false;
    return { release(at = ctx.currentTime) { if (done) return; done = true; g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(Math.max(0.0002, g.gain.value), at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.25); for (const o of [a, b, vib]) { try { o.stop(at + 0.3); } catch { /* หยุดแล้ว */ } } } };
  }
  function pluckBass(dst, t, m, d, v) {
    const f = hz(m), g = amp(dst, t, v, 0.006, Math.max(0.25, d));
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.25); lp.connect(g);
    osc('triangle', f, t, t + d + 0.3, lp); osc('sine', f / 2, t, t + d + 0.3, amp(g, t, 0.5, 0.01, d + 0.2));
  }
  function pad(dst, t, ms, d, v) {
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.35); g.gain.setValueAtTime(v, t + Math.max(0.4, d - 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5); g.connect(dst);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.3; lp.connect(g);
    for (const m of ms) for (const dt of [-6, 6]) { const o = osc('sawtooth', hz(m), t, t + d + 0.6, lp); o.detune.value = dt; }
  }
  function kick(dst, t, v) {
    const g = amp(dst, t, v, 0.002, 0.22), o = ctx.createOscillator(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.12); o.connect(g); o.start(t); o.stop(t + 0.3);
  }
  function noise(dst, t, v, d, type, f, q = 0.8) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const bp = ctx.createBiquadFilter(); bp.type = type; bp.frequency.value = f; bp.Q.value = q;
    s.connect(bp); bp.connect(amp(dst, t, v, 0.002, d)); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }

  return {
    /** จองเสียงดนตรีประกอบหนึ่งตัว (e จาก songs.js buildSong().acc) ที่เวลา at (เวลาของ AudioContext) */
    play(e, at) {
      const dst = band.g;
      if (e.k === 'arp') box(dst, at, e.m, e.v, 0.8);
      else if (e.k === 'chime') box(dst, at, e.m, e.v, 1.6);
      else if (e.k === 'bass') pluckBass(dst, at, e.m, e.d, e.v);
      else if (e.k === 'pad') pad(dst, at, e.m, e.d, e.v);
      else if (e.k === 'stab') for (const m of e.m) box(dst, at, m, e.v, 0.35);
      else if (e.k === 'kick') kick(dst, at, e.v);
      else if (e.k === 'snap') { noise(dst, at, e.v, 0.09, 'bandpass', 2300, 1.1); noise(dst, at, e.v * 0.6, 0.03, 'highpass', 5000); }
      else if (e.k === 'shk') noise(dst, at, e.v, 0.05, 'highpass', 7000);
    },
    /** ทำนองที่ผู้เล่นกดโดน · hold = โน้ตกดค้าง (คืนตัวปล่อยเสียง) */
    note(m, v = 0.5, hold = false) {
      const t = ctx.currentTime + 0.005;
      box(lead.g, t, m, v, hold ? 1.2 : 1);
      return hold ? flute(lead.g, t + 0.02, m, v * 0.28) : null;
    },
    /** เงียบดนตรีประกอบที่จองไว้ทั้งหมด (พักเกม / ออก) แล้วเปิดสายใหม่รอ */
    cut() { band.kill(); band = bus(1, 0.3); },
    close() { band.kill(); lead.kill(); setTimeout(() => { try { master.disconnect(); comp.disconnect(); wet.disconnect(); } catch { /* ปิดแล้ว */ } }, 500); },
  };
}
