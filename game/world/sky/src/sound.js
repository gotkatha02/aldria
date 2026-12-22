// sound.js — เสียงของอากาศ: ฝน พายุ ฟ้าร้อง และบรรยากาศที่เปลี่ยนตามเวลา (กลางวันนกร้อง กลางคืนจิ้งหรีดกับนกฮูก)   โหลดหลัง game/audio/world/src/live.js
//   ต่อเข้าตารางเสียงของ game/audio เหมือนไฟล์เสียงอื่น   ไม่แก้ไฟล์เสียงเดิม: ครอบ worldAudio.moodOf ให้คืนรายการที่เราเปลี่ยนได้
(function mod(root) {
  const K = root.AldriaAudioKit; if (!K || !K.dsp || !K.ins || !K.sfx) return; const D = K.dsp, I = K.ins, S = K.sfx, { buf, line, mul, add, noise, bq, sweep } = D, { ctl, hiss, wind, blip } = I, { sin, exp, pow } = Math;
  const some = (o, sr, r, k, fn) => { for (let i = 0; i < k; i++) fn(o, r() * (o.length / sr - .4), i); return o; };
  // เม็ดฝน: ซ่าสองย่าน กับเม็ดที่ตกใกล้หู
  const shower = (n, sr, r, drops, low, lo, hi) => { const o = mul(bq(bq(noise(n, r), 'hp', lo, .5, sr), 'lp', hi, .5, sr), ctl(n, sr, t => .82 + .12 * sin(t * 1.57 + r.k * 6) * sin(t * .785))); add(o, bq(noise(n, r), 'lp', 420, .6, sr), 0, low, sr); return some(o, sr, r, drops, (x, t) => { if (r() < .7) add(x, hiss(420, sr, r, 'bp', 1500 + r() * 4200, 1.6, .0016 + r() * .003), t, .5 + r() * 1.1, sr); else blip(x, sr, t, 700 + r() * 1500, 1.3 + r() * .4, .012 + r() * .02, .12 + r() * .22); }); };
  Object.assign(I.BED, { rain: (n, sr, r) => shower(n, sr, r, 300, .35, 1100, 7600), storm: (n, sr, r) => add(shower(n, sr, r, 420, .9, 700, 6400), wind(n, sr, r, 420, 1.1, .9), 0, .9, sr) });
  Object.assign(S.RECIPES || {}, {
    thunder: (sr, r) => { const n = 3.4 * sr | 0, o = buf(3.5, sr), k = r(); add(o, mul(sweep(noise(n, r), 'lp', line(n, sr, [0, 2600 - k * 1400, .12, 700, .7, 240, 3.4, 90], .8), .7, sr), ctl(n, sr, t => exp(-t * (1.1 + k * .5)) * (.55 + .45 * sin(t * (9 + k * 4) + sin(t * 3.1) * 3)) + exp(-t * 14) * 1.5)), 0, 2.2, sr); for (let i = 0; i < 5; i++) add(o, hiss(.05 * sr | 0, sr, r, 'bp', 900 + r() * 2600, .8, .012), r() * .16, (1 - k) * (.5 + r() * .8), sr); return add(o, mul(bq(noise(n, r), 'lp', 120, .8, sr), ctl(n, sr, t => pow(sin(Math.PI * Math.min(1, t / 3.4)), 1.5))), 0, 1.6, sr); },
  });
  S.SFX.thunder = { g: 'world', n: 3, use: 'ฟ้าร้อง', lazy: 1, lv: -17, rev: .3 }; if (typeof document === 'undefined') return;      // ในเธรดเสียงจบแค่นี้
  (K.extra = K.extra || []).push(mod); const Q = K.worldAudio, X = root.AldriaSky; if (!Q || !X) return;

  // ------------------------------------------------------------ บรรยากาศตามเวลากับฝน
  const moodOf = Q.moodOf, DAY = /bird|gull|crow|hoot|flag/, NIGHT = /owl|frog|ghost/, QUIET = new Set([7, 12, 13, 15]); let live = null; Q.moodOf = id => { const m = moodOf(id); if (!m) return m; live = { m, zone: (Q.where(id) || {}).n, out: { bed: m.bed.slice(), call: m.call.slice() } }; return live.out; };
  X.sound = st => {
    if (!live) return; const { m, zone, out } = live, n = st ? st.night : 0, wet = st ? st.rain : 0, still = 1 - wet * 0.75, bed = m.bed.map(([k, v]) => [k, k === 'night' ? Math.max(v * still, v * (0.5 + n * 0.5) * still) : v * (1 - wet * 0.45) * (1 - n * 0.25)]), call = [];
    if (st) { if (n > 0.05 && !QUIET.has(zone) && !m.bed.some(b => b[0] === 'night')) bed.push(['night', 0.62 * n * still]); if (wet > 0.03) bed.push([wet > 0.86 ? 'storm' : 'rain', Math.min(1.25, 0.35 + wet * 0.95)]); if (st.wind > 150 && !wet) bed.push([st.dust > 0.3 ? 'sand' : st.snow > 0.3 ? 'snow' : 'breeze', Math.min(1.1, st.wind / 330)]); }
    for (const [k, v] of m.call) { const q = v * (DAY.test(k) ? (1 - n * 0.94) * still : NIGHT.test(k) ? (0.35 + n * 1.25) * still : still); if (q > 0.12) call.push([k, q]); } if (n > 0.4 && wet < 0.2 && !QUIET.has(zone) && zone !== 4 && !m.call.some(c => c[0] === 'amb_owl')) call.push(['amb_owl', 1.1 * n]); out.bed.splice(0, out.bed.length, ...bed); out.call.splice(0, out.call.length, ...call);
  };
  X.thunder = (near, x) => { const A = root.AldriaAudio; if (A && A.sfx) setTimeout(() => A.sfx('thunder', { x: x * 1.4 - 0.7, vol: 0.55 + near * 0.6 }), 250 + (1 - near) * 900); };
})(typeof window !== 'undefined' ? window : typeof self !== 'undefined' ? self : globalThis);
