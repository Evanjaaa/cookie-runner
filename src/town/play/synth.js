// src/town/play/synth.js — เสียงดนตรีสังเคราะห์ของ "ท่วงทำนองเจ้าเหมียว" (ไม่มีไฟล์เสียง — สร้างสดด้วย WebAudio)
//   ทำนอง (lead) = หัวเสียงกล่องดนตรี FM ใส ๆ (ได้ยินจังหวะชัด) + เสียงร้องลากยาวเท่าตัวโน้ต สีเสียงตามเพลง · ดังเองตรงเวลาที่ต้องกด
//   กดโดน (tap) = ประกายสั้น ๆ เสียงเดียวกับทำนองสูงขึ้นหนึ่งช่วง — มือถือส่งเสียงช้ากว่านิ้วนิดหน่อยได้ ไม่ทำให้เพลงเพี้ยน
//   ดนตรีประกอบ = เบสดีด · คอร์ดดีดเสียงต่ำ · แพดนุ่ม · กลองเตะนุ่ม · ดีดนิ้ว · ลูกแซ็ก · เคาะไม้นับจังหวะ · ระฆังเล็ก (ตอนจบ)
//   ทุกเสียงผ่านห้องก้อง (convolver สร้างเอง) + คอมเพรสเซอร์กันแตก
// ทำนอง + ดนตรีประกอบต่อเข้า "สาย" (bus) ที่ตัดทิ้งได้ทั้งสายตอนพักเกม — เสียงที่จองล่วงหน้าไว้เงียบทันทีไม่ต้องตามหยุดทีละตัว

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
  const master = ctx.createGain(); master.gain.value = 0.76;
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
  const hit = bus(1, 0.35);
  let lead = bus(1, 0.3), band = bus(1, 0.22);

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
  // สีเสียงร้องของทำนองแต่ละแบบ: [คลื่นหลัก, คลื่นคู่แปด, ตัดเสียงแหลมที่กี่เท่าของตัวโน้ต, ความดังเทียบหัวเสียง]
  const TONE = { lullaby: ['triangle', 'sine', 5, 0.62], parade: ['triangle', 'triangle', 6, 0.5], star: ['square', 'triangle', 3.4, 0.26] };
  /** ทำนองหลักหนึ่งตัว ยาว d วินาที · คืน { damp(at) } หรี่หางเสียง (โน้ตที่พลาด / ปล่อยก่อนจบ) */
  function sing(dst, t, m, d, v, style) {
    const [w1, w2, cut, body] = TONE[style] || TONE.lullaby, f = hz(m), end = t + d + 0.35, pk = v * body, own = ctx.createGain(); own.connect(dst);
    box(own, t, m, v, 0.9);
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), oct = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(pk, t + 0.025); g.gain.setTargetAtTime(pk * 0.66, t + 0.03, 0.2); g.gain.setTargetAtTime(0, t + Math.max(0.06, d), 0.05); g.connect(own);
    lp.type = 'lowpass'; lp.frequency.value = Math.min(9000, f * cut); lp.Q.value = 0.4; lp.connect(g);
    oct.gain.value = 0.2; oct.connect(lp);
    const a = osc(w1, f, t, end, lp); osc(w2, f * 2.002, t, end, oct);
    if (d > 0.7) {   // ตัวยาว: ลูกคอบาง ๆ ค่อย ๆ เข้ามา
      const vib = ctx.createOscillator(), vd = ctx.createGain(); vib.frequency.value = 5.2; vd.gain.setValueAtTime(0, t + 0.25); vd.gain.linearRampToValueAtTime(f * 0.006, t + 0.7); vib.connect(vd); vd.connect(a.frequency); vib.start(t); vib.stop(end);
    }
    return { damp(at = ctx.currentTime) { own.gain.cancelScheduledValues(at); own.gain.setTargetAtTime(0.1, at, 0.05); } };
  }
  /** คอร์ดดีดนุ่มเสียงต่ำ (ใต้ทำนองเสมอ) */
  function keys(dst, t, ms, d, v) {
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.3; lp.connect(amp(dst, t, v, 0.008, Math.max(0.18, d)));
    for (const m of ms) { osc('triangle', hz(m), t, t + d + 0.1, lp); }
  }
  /** เคาะไม้นับจังหวะ (hi = ครั้งแรกของห้อง เสียงสูงกว่า) */
  function tick(dst, t, hi, v) {
    const g = amp(dst, t, v, 0.001, 0.07), o = ctx.createOscillator(); o.frequency.setValueAtTime(hi ? 1760 : 1318, t); o.frequency.exponentialRampToValueAtTime(hi ? 1480 : 1108, t + 0.05); o.connect(g); o.start(t); o.stop(t + 0.1);
    noise(dst, t, v * 0.35, 0.018, 'bandpass', 3600, 1.4);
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
    /** จองเสียงหนึ่งตัว (e จาก songs.js buildSong().acc) ที่เวลา at (เวลาของ AudioContext) · ทำนอง (lead) คืน { damp } */
    play(e, at) {
      const dst = band.g;
      if (e.k === 'lead') return sing(lead.g, at, e.m, e.d, e.v, e.tone);
      if (e.k === 'keys') keys(dst, at, e.m, e.d, e.v);
      else if (e.k === 'tick') tick(dst, at, e.m, e.v);
      else if (e.k === 'arp') box(dst, at, e.m, e.v, 0.8);
      else if (e.k === 'chime') box(dst, at, e.m, e.v, 1.6);
      else if (e.k === 'bass') pluckBass(dst, at, e.m, e.d, e.v);
      else if (e.k === 'pad') pad(dst, at, e.m, e.d, e.v);
      else if (e.k === 'kick') kick(dst, at, e.v);
      else if (e.k === 'snap') { noise(dst, at, e.v, 0.09, 'bandpass', 2300, 1.1); noise(dst, at, e.v * 0.6, 0.03, 'highpass', 5000); }
      else if (e.k === 'shk') noise(dst, at, e.v, 0.05, 'highpass', 7000);
      return null;
    },
    /** เสียงตอบตอนกดโดน (m = โน้ตทำนองตัวนั้น) · ยิ่งตรงยิ่งใส */
    tap(m, kind) {
      const t = ctx.currentTime + 0.003, v = kind === 'perfect' ? 0.13 : kind === 'great' ? 0.1 : 0.07;
      noise(hit.g, t, v * 0.7, 0.02, 'highpass', 4200);
      osc('sine', hz(m + 12), t, t + 0.3, amp(hit.g, t, v, 0.002, 0.2));
      if (kind === 'perfect') osc('sine', hz(m + 24), t + 0.03, t + 0.35, amp(hit.g, t + 0.03, v * 0.4, 0.002, 0.22));
    },
    /** เงียบเพลงที่จองไว้ทั้งหมด (พักเกม / ออก) แล้วเปิดสายใหม่รอ */
    cut() { band.kill(); lead.kill(); band = bus(1, 0.22); lead = bus(1, 0.3); },
    close() { band.kill(); lead.kill(); hit.kill(); setTimeout(() => { try { master.disconnect(); comp.disconnect(); wet.disconnect(); } catch { /* ปิดแล้ว */ } }, 500); },
  };
}
