/* ------------------------------------------------------------------
   SOUND. Everything is synthesised with Web Audio, so there are no files.
   Wooden knocks and kundu drums for the scoring, a bright chord for the total.
   The audio context starts on the first tap or key press (browsers require a gesture).
------------------------------------------------------------------- */
const sfx = (() => {
  let ctx = null, master = null, on = true;
  try { on = localStorage.getItem('mamai-sound') !== 'off'; } catch (e) {}
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];      // major pentatonic, climbs with each scored card

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.55;
      const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -10; limit.ratio.value = 12;   // keeps big chords from clipping
      master.connect(limit); limit.connect(ctx.destination);
    } catch (e) { ctx = null; }
  }
  const ready = () => on && ctx && ctx.state === 'running';
  const hz = semis => 392 * Math.pow(2, semis / 12);           // G4 root

  function tone(freq, dur, { type = 'triangle', vol = 0.3, at = 0, to = null, attack = 0.004 } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, { vol = 0.25, at = 0, freq = 1200, q = 0.8, type = 'bandpass' } = {}) {
    const t = ctx.currentTime + at, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = soundRandom() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + dur + 0.02);
  }
  // a hand drum: a pitched thump that drops, plus a slap of skin
  const kundu = (pitch = 140, at = 0, vol = 0.55) => { tone(pitch, 0.32, { type: 'sine', vol, at, to: pitch * 0.55 }); noise(0.06, { vol: vol * 0.35, at, freq: 900 }); };
  // a wooden knock for each card
  const knock = (freq, at = 0, vol = 0.28) => { tone(freq, 0.14, { type: 'triangle', vol, at }); tone(freq * 2.01, 0.06, { type: 'sine', vol: vol * 0.35, at }); noise(0.025, { vol: 0.12, at, freq: 2600, q: 2 }); };

  // ---- voices: Chiefs mutter in a made-up tongue, each with their own pitch ----
  // a buzzy pitch through two vowel formants, one syllable at a time; a short hiss or tap before some of them
  const VOWELS = [[730, 1090], [530, 1840], [290, 2250], [570, 840], [320, 900], [650, 1700]];   // a e i o u ae
  const hashOf = str => { let h = 7; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const seeded = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  // Muting or skipping an animation must not advance the game's random stream.
  const soundRandom = seeded(Date.now());
  let talking = null;                                         // the line being spoken now, so a new click cuts it off
  function bus(vol) {
    if (talking) { const old = talking; old.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); setTimeout(() => old.disconnect(), 400); }
    talking = ctx.createGain(); talking.gain.value = vol; talking.connect(master); return talking;
  }
  function hiss(out, t, dur, freq, vol) {
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = soundRandom() * 2 - 1;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out); src.start(t); src.stop(t + dur + 0.02);
  }
  function syllable(out, t, f0, len, vowel, bend, form, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * bend, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.018);
    g.gain.setValueAtTime(vol, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g);
    vowel.forEach((fq, k) => { const f = ctx.createBiquadFilter(), a = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = fq * form; f.Q.value = k ? 9 : 6; a.gain.value = k ? 1.6 : 2.4; g.connect(f); f.connect(a); a.connect(out); });
    o.start(t); o.stop(t + len + 0.02);
  }
  // one person talking: `syl` syllables from base pitch f0; ends asking (up), grumbling (down) or with a little laugh
  function babble(out, at, f0, syl, rnd, { form = 1, vol = 0.5, end = null } = {}) {
    let t = ctx.currentTime + at;
    const tail = end || ['ask', 'grumble', 'ha'][Math.floor(rnd() * 3)];
    for (let i = 0; i < syl; i++) {
      const last = i === syl - 1, len = last ? 0.2 + rnd() * 0.08 : 0.065 + rnd() * 0.08;
      if (rnd() < 0.45) { hiss(out, t, 0.03, rnd() < 0.5 ? 4200 : 1700, vol * 0.25); t += 0.025; }
      const p = f0 * (1 + (rnd() - 0.5) * 0.3) * (1 - i * 0.012);     // pitch drifts down a little over the phrase
      const bend = last ? (tail === 'ask' ? 1.45 : 0.72) : 0.93 + rnd() * 0.14;
      syllable(out, t, p, len, VOWELS[Math.floor(rnd() * VOWELS.length)], bend, form, vol);
      t += len + (rnd() < 0.18 ? 0.09 : 0.012);                          // the odd pause between "words"
    }
    if (tail === 'ha') for (let k = 0; k < 3; k++) { hiss(out, t + 0.04 + k * 0.13, 0.04, 1500, vol * 0.3); syllable(out, t + 0.05 + k * 0.13, f0 * 1.3, 0.09, VOWELS[0], 0.85, form, vol * 0.8); }
    return t - ctx.currentTime;
  }
  // a market crowd: a murmuring bed, far-off chatter and one vendor calling out
  function market(dest, rnd, dur = 2.4) {
    const out = ctx.createGain(); out.gain.value = 0.55; out.connect(dest);   // sits behind the Chief's voice
    const t0 = ctx.currentTime, n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < n; i++) { last = last * 0.97 + (soundRandom() * 2 - 1) * 0.3; d[i] = last; }   // soft, brown-ish noise
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.35);
    for (let k = 1; k < 8; k++) g.gain.linearRampToValueAtTime(0.3 + rnd() * 0.35, t0 + 0.35 + k * 0.22);   // the crowd swells and dips
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(out); src.start(t0); src.stop(t0 + dur + 0.02);
    const far = ctx.createBiquadFilter(); far.type = 'lowpass'; far.frequency.value = 1400; far.connect(out);
    for (let k = 0; k < 5; k++) babble(far, 0.1 + rnd() * 1.4, 100 + rnd() * 170, 3 + Math.floor(rnd() * 4), rnd, { form: 0.9 + rnd() * 0.3, vol: 0.13 });
    // "buai! buai!": a sung two-note call from a vendor across the market
    const v = 0.9 + rnd() * 0.5;
    [[0, 1.0, 0.22], [0.3, 0.84, 0.34], [0.8, 1.0, 0.2], [1.06, 0.84, 0.36]].forEach(([at, step, len]) => syllable(out, t0 + 0.45 + at, 230 * v * step, len, at % 0.8 ? VOWELS[1] : VOWELS[4], 0.97, 1.05, 0.2));
  }

  return {
    get on() { return on; },
    unlock: start,
    toggle() { on = !on; try { localStorage.setItem('mamai-sound', on ? 'on' : 'off'); } catch (e) {} if (on) { start(); setTimeout(() => ready() && knock(hz(7)), 30); } return on; },
    // one call per scoring step, n = how many steps in
    step(st, n) {
      if (!ready()) return;
      if (st.k === 'base') { kundu(110); kundu(165, 0.12, 0.35); return; }
      if (st.k === 'card') {
        if (st.debuffed) { noise(0.22, { vol: 0.3, freq: 420, q: 0.6, type: 'lowpass' }); tone(120, 0.18, { type: 'sine', vol: 0.18, to: 70 }); return; }
        knock(hz(SCALE[Math.min(n, SCALE.length - 1)])); return;
      }
      if (st.k === 'again') { kundu(140); kundu(140, 0.09); return; }
      if (st.k === 'mark' && st.earn) { tone(hz(19), 0.12, { type: 'triangle', vol: 0.14 }); tone(hz(24), 0.18, { type: 'triangle', vol: 0.12, at: 0.07 }); return; }
      if (st.k === 'wantok' || st.k === 'region' || st.k === 'food' || st.k === 'mark') {
        if (st.x) { kundu(120); kundu(120, 0.1); tone(hz(12), 0.35, { type: 'square', vol: 0.09, at: 0.05, to: hz(19) }); return; }
        if (st.m) { kundu(150); tone(hz(14), 0.22, { type: 'sawtooth', vol: 0.07, at: 0.04, to: hz(16) }); return; }
        kundu(190, 0, 0.4); knock(hz(12), 0.06, 0.2);
      }
    },
    // the total: a deep boom and a rising chord, bigger when the hand clears the target
    total(cleared) {
      if (!ready()) return;
      kundu(80, 0, 0.7);
      const chord = cleared ? [0, 4, 7, 12, 16] : [0, 4, 7];
      chord.forEach((s, i) => tone(hz(s), cleared ? 0.9 : 0.6, { type: 'triangle', vol: 0.16, at: 0.05 + i * 0.06 }));
      if (cleared) noise(0.5, { vol: 0.08, at: 0.1, freq: 6000, q: 0.5, type: 'highpass' });
    },
    win() {
      if (!ready()) return;
      [0, 4, 7, 12].forEach((s, i) => { tone(hz(s), 0.4, { type: 'triangle', vol: 0.2, at: i * 0.13 }); kundu(130 + i * 15, i * 0.13, 0.3); });
      tone(hz(16), 1.1, { type: 'triangle', vol: 0.2, at: 0.55 }); tone(hz(19), 1.1, { type: 'sine', vol: 0.12, at: 0.55 });
    },
    // the rival's turn: two quick taps on a different drum
    rival() { if (!ready()) return; kundu(230, 0, 0.35); kundu(180, 0.12, 0.3); knock(hz(9), 0.22, 0.18); },
    // the Kina Masin: pull the lever, the reels tick, each line lands, then the jackpot
    lever() { if (!ready()) return; noise(0.12, { vol: 0.28, freq: 500, q: 0.7, type: 'lowpass' }); tone(160, 0.2, { type: 'square', vol: 0.08, to: 70 }); knock(hz(-5), 0.16, 0.25); },
    tick() { if (!ready()) return; tone(hz(24) + soundRandom() * 80, 0.025, { type: 'square', vol: 0.025 }); },
    clunk(n = 1) { if (!ready()) return; knock(hz(n * 2), 0, 0.3); tone(hz(n * 2 + 12), 0.12, { type: 'triangle', vol: 0.1, at: 0.03 }); },
    jackpot(amount = 10) {
      if (!ready()) return;
      [0, 4, 7, 12, 16, 19].forEach((s, i) => tone(hz(s), 0.35, { type: 'square', vol: 0.07, at: i * 0.07 }));
      tone(hz(24), 0.9, { type: 'triangle', vol: 0.14, at: 0.42 });
      const pings = Math.min(14, 5 + Math.floor(amount / 3));
      for (let i = 0; i < pings; i++) tone(hz(26 + (i % 4) * 3), 0.09, { type: 'triangle', vol: 0.07, at: 0.45 + i * 0.075 });   // coins dropping
    },
    // eating kaikai: a couple of soft crunches
    eat() { if (!ready()) return; noise(0.05, { vol: 0.2, freq: 1800, q: 1.2 }); noise(0.05, { vol: 0.18, at: 0.11, freq: 1500, q: 1.2 }); tone(hz(7), 0.18, { type: 'triangle', vol: 0.08, at: 0.2, to: hz(12) }); },
    // a Chief talks when you tap them. Same Chief, same voice; the words change every time.
    // words = length of their line (sets how long they go on), crowd = mix in the market around them
    talk(id, g = 'm', { words = 24, crowd = false, vol = 0.55 } = {}) {
      if (!ready()) return 0;
      const vr = seeded(hashOf(id)), rnd = seeded(hashOf(id) ^ (Date.now() & 0xffff));
      const f0 = g === 'f' ? 185 + vr() * 75 : 92 + vr() * 55, form = (g === 'f' ? 1.14 : 0.96) + vr() * 0.08;
      const out = bus(vol);
      if (crowd) market(out, rnd);
      return babble(out, crowd ? 0.25 : 0, f0, Math.max(4, Math.min(12, Math.round(words / 3.2))), rnd, { form });
    },
    // just the market crowd
    crowd() { if (!ready()) return; market(bus(0.55), seeded(Date.now() & 0xffff)); },
    hush() { if (talking && ctx) talking.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.03); },
    // a cheeky "ha ha ha" from the vendor
    laugh() {
      if (!ready()) return;
      [0, 0.16, 0.32, 0.5].forEach((t, i) => { const f = hz(12 - i * 2); tone(f, 0.12, { type: 'square', vol: 0.07, at: t, to: f * 0.82 }); noise(0.05, { vol: 0.05, at: t, freq: 1800, q: 1.5 }); });
    },
    lose() {
      if (!ready()) return;
      [7, 4, 0, -5].forEach((s, i) => tone(hz(s), 0.45, { type: 'triangle', vol: 0.18, at: i * 0.2 }));
      kundu(70, 0.8, 0.5);
    },
  };
})();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => sfx.unlock(), { passive: true }));
