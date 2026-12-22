// 65_sfx.js — small sound effects made in code with WebAudio (no files): swings, hits, pick-ups, level-up,
// warnings. Starts on the first click or key (browsers need a gesture); a mute switch is saved.
'use strict';
(function () {
  let ac = null, master = null;
  const last = {};
  G.sound = { on: G.store.get('aldria_sound', true) };
  function ctx() {
    if (ac || !G.sound.on) return ac;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.32; master.connect(ac.destination);
    } catch (e) { ac = null; }
    return ac;
  }
  const wake = () => { const a = ctx(); if (a && a.state === 'suspended') a.resume().catch(() => {}); };
  window.addEventListener('pointerdown', wake); window.addEventListener('keydown', wake);

  let noiseBuf = null;
  function noise(a) {
    if (noiseBuf) return noiseBuf;
    noiseBuf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  function env(a, g, t, att, dec, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec); }
  function tone(a, type, f0, f1, dur, peak, delay) {
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(a, g, t, 0.005, dur, peak); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(a, f, q, dur, peak, type, delay) {
    const t = a.currentTime + (delay || 0), s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noise(a); fl.type = type || 'bandpass'; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    env(a, g, t, 0.004, dur, peak); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  const SOUNDS = {
    swing: a => hiss(a, 2600, 0.8, 0.12, 0.5, 'bandpass'),
    hit: a => { hiss(a, 900, 1.2, 0.07, 0.6); tone(a, 'triangle', 180, 90, 0.08, 0.35); },
    crit: a => { hiss(a, 1800, 1, 0.09, 0.7); tone(a, 'square', 520, 260, 0.1, 0.18); },
    kill: a => tone(a, 'sine', 420, 140, 0.14, 0.3),
    hurt: a => { tone(a, 'sawtooth', 140, 70, 0.16, 0.3); hiss(a, 500, 1, 0.1, 0.4, 'lowpass'); },
    dodge: a => hiss(a, 1200, 0.5, 0.2, 0.35, 'highpass'),
    gold: a => { tone(a, 'square', 1400, 0, 0.05, 0.08); tone(a, 'square', 1900, 0, 0.06, 0.08, 0.05); },
    item: a => { tone(a, 'triangle', 660, 0, 0.1, 0.25); tone(a, 'triangle', 990, 0, 0.14, 0.25, 0.08); },
    rare: a => { [660, 830, 990, 1320].forEach((f, i) => tone(a, 'triangle', f, 0, 0.22, 0.22, i * 0.07)); },
    level: a => { [523, 659, 784, 1046].forEach((f, i) => tone(a, 'square', f, 0, 0.18, 0.12, i * 0.09)); },
    warn: a => tone(a, 'square', 220, 200, 0.12, 0.08),
    boom: a => { hiss(a, 300, 0.7, 0.4, 0.9, 'lowpass'); tone(a, 'sine', 90, 40, 0.4, 0.5); },
    skill: a => { hiss(a, 3200, 2, 0.18, 0.35, 'bandpass'); tone(a, 'sine', 300, 900, 0.15, 0.15); },
    buff: a => { [440, 660, 880].forEach((f, i) => tone(a, 'sine', f, f * 1.06, 0.2, 0.16, i * 0.05)); hiss(a, 5200, 0.8, 0.22, 0.12, 'highpass', 0.04); },
    zap: a => { [0, 0.045, 0.09, 0.15].forEach((d, i) => { hiss(a, 4200 - i * 500, 1.4, 0.05, 0.55, 'bandpass', d); tone(a, 'sawtooth', 1500 - i * 220, 240, 0.06, 0.14, d); }); },
    ice: a => { [1900, 2500, 3100, 2200].forEach((f, i) => tone(a, 'triangle', f, f * 0.7, 0.12, 0.13, i * 0.035)); hiss(a, 6000, 1.2, 0.2, 0.3, 'highpass'); },
    puff: a => { hiss(a, 700, 0.6, 0.2, 0.55, 'lowpass'); hiss(a, 1500, 0.8, 0.12, 0.2, 'bandpass', 0.03); },
    boss: a => { tone(a, 'sine', 110, 0, 1.4, 0.4); tone(a, 'sine', 165, 0, 1.2, 0.2, 0.02); },
    win: a => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(a, 'triangle', f, 0, 0.35, 0.2, i * 0.11)); },
    lose: a => { [392, 330, 262, 196].forEach((f, i) => tone(a, 'triangle', f, 0, 0.4, 0.2, i * 0.16)); },
  };
  G.sfx = (name, gap) => {
    if (!G.sound.on) return;
    const a = ctx(); if (!a || a.state !== 'running') return;
    const now = a.currentTime;
    if (last[name] && now - last[name] < (gap || 0.045)) return;
    last[name] = now;
    try { SOUNDS[name] && SOUNDS[name](a); } catch (e) { /* ignore */ }
  };
  G.toggleSound = () => { G.sound.on = !G.sound.on; G.store.set('aldria_sound', G.sound.on); if (G.sound.on) wake(); return G.sound.on; };
})();
