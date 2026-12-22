// player.js — ตัวเล่นจริงในเบราว์เซอร์ (WebAudio)  window.AldriaAudio
// คลื่นเสียงทุกชิ้นปั้นใน Web Worker จึงไม่กวนเฟรมของเกม แล้วเล่นเป็นตัวอย่างเสียงเบาเครื่อง ไม่มีไฟล์ให้โหลด
(function (root) {
  const K = root.AldriaAudioKit, { dsp: D, ins: I, sfx: S, seq: Q, songs: G, rules: R } = K, { db, clamp } = D;
  const LOOK = 1.1, TICK = 150, MUSIC_REF = 3, MAXSR = 48000;           // เตรียมโน้ตล่วงหน้ากี่วิ (เกมกระตุกไม่เกินนี้เพลงไม่สะดุด), รอบเช็ก ms, ชดเชยความดังเพลง dB
  let ctx = null, N = {}, vol = { music: .6, sfx: 1 }, muted = false, want = null, cur = null, old = [], manual = null, room = null, timer = 0, lite = false, hush = 0, seq = 0, ear = null, loading = null, offline = false;
  const onTick = [];                                                    // ส่วนเสริม (game/audio/world) ขอเดินตามรอบเช็ก
  const gate = new R.Gate(), heat = new R.Heat(), live = new Map(), t = () => ctx ? ctx.currentTime : 0, alive = () => !!ctx && (offline || ctx.state === 'running'), warnOnce = {};

  // ---------- โรงปั้นเสียง ----------
  const store = new Map(), jobs = [], lens = {}; let worker = null, busy = 0;
  const make = k => { const [kind, a, b, c] = k.split('|'), sr = Math.min(MAXSR, ctx.sampleRate); if (kind === 'i' || kind === 'b') return I.sample(a, +b, sr); if (kind === 's') return { ch: [S.render(a, +b, sr, c ? { dur: +c } : {})], sr }; return { ch: D.space(ctx.sampleRate, JSON.parse(a)), sr: ctx.sampleRate }; };
  function startWorker() {
    try {
      const src = `self.window=undefined;${['dsp', 'ins', 'sfx'].map(k => K[k].mod).concat(K.extra || []).map(f => `(${f})(self);`).join('\n')}\nconst {dsp:D,ins:I,sfx:S}=self.AldriaAudioKit;let ctx={sampleRate:48000};const MAXSR=${MAXSR},make=${make};onmessage=e=>{ctx.sampleRate=e.data.sr;try{const r=make(e.data.k);postMessage({k:e.data.k,r},r.ch.map(c=>c.buffer))}catch(x){postMessage({k:e.data.k,err:String(x)})}}`;
      worker = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); worker.onmessage = e => { busy = 0; e.data.err ? fail(e.data) : done(e.data.k, e.data.r); pump(); }; worker.onerror = e => { e.preventDefault && e.preventDefault(); worker = null; if (busy) { busy = 0; const j = store.get(last); if (j && !j.ok) jobs.push(j); } pump(); };
    } catch (e) { worker = null; }
  }
  let last = null; const fail = d => { const j = store.get(d.k); store.delete(d.k); if (j) j.res(null); console.warn('AldriaAudio:', d.k, d.err); };
  function done(k, r) { const j = store.get(k); if (!j) return; const b = ctx.createBuffer(r.ch.length, r.ch[0].length, r.sr); r.ch.forEach((c, i) => b.copyToChannel(c, i)); if (k[0] === 's') lens[k.split('|')[1]] = b.duration; Object.assign(j, { ok: true, buf: b, root: r.root, loop: r.loop, rel: r.rel, att: r.att, res: j.res }); j.res(j); }
  function pump() {
    if (busy || !jobs.length) return; let b = 0; for (let i = 1; i < jobs.length; i++) if (jobs[i].pr > jobs[b].pr) b = i; const j = jobs.splice(b, 1)[0]; if (!store.has(j.k)) return pump(); busy = 1; last = j.k;
    if (worker) worker.postMessage({ k: j.k, sr: ctx.sampleRate }); else setTimeout(() => { busy = 0; try { done(j.k, make(j.k)); } catch (e) { fail({ k: j.k, err: String(e) }); } setTimeout(pump, 4); }, 0);     // ไม่มี worker: ปั้นทีละชิ้นคั่นเฟรม
  }
  function need(k, pr) { let j = store.get(k); if (j) { if (!j.ok && pr > j.pr) j.pr = pr; return j; } j = { k, pr, ok: false }; j.p = new Promise(r => { j.res = r; }); store.set(k, j); jobs.push(j); pump(); return j; }

  // ---------- โครงสายสัญญาณ ----------
  const gain = (v, ...to) => { const g = ctx.createGain(); g.gain.value = v; to.forEach(x => g.connect(x)); return g; }, ease = (p, v, tau, at) => p.setTargetAtTime(v, at == null ? t() : at, tau);
  const panner = (x, to) => { if (!ctx.createStereoPanner) return to; const p = ctx.createStereoPanner(); p.pan.value = clamp(x, -1, 1); p.connect(to); return p; };
  function build(c) {
    const AC = root.AudioContext || root.webkitAudioContext; if (!c && !AC) return false; offline = !!c; ctx = c || new AC({ latencyHint: 'interactive' });
    // ปลายทาง: ตัวกดยอด (limiter) แล้วตัวกันล้น เสียงซ้อนแค่ไหนก็ไม่แตก
    const clip = ctx.createWaveShaper(), n = 2049, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .8 ? a : .8 + .18 * Math.tanh((a - .8) / .18)); } clip.curve = cv; clip.connect(ctx.destination);
    const pre = gain(.5, clip), lim = ctx.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .16; lim.connect(gain(db(-1), pre)); N.lim = lim; N.out = clip;      // ตัวกดยอดของเบราว์เซอร์ดันความดังขึ้นเอง 2.7 dB จึงหักออก 1
    N.master = gain(muted ? 0 : 1, lim); N.music = gain(vol.music * db(MUSIC_REF), N.master); N.duck = gain(1, N.music); N.sfx = gain(vol.sfx, N.master); N.send = gain(vol.sfx); N.bus = {}; for (const g in R.GROUP) { N.bus[g] = gain(1, N.sfx); if (R.GROUP[g].rev) N.bus[g].connect(gain(R.GROUP[g].rev, N.send)); }
    startWorker(); if (!c) hook(); setRoom({ len: 1.4, damp: .55 }); return true;
  }
  // ห้องก้อง: เพลงและเสียงเอฟเฟกต์ใช้ห้องเดียวกัน ตีในหอระฆังจึงก้องกว่าตีในไร่
  function setRoom(sp) {
    const me = { in: gain(1), out: gain(1) }; me.out.connect(N.master); const was = room; room = me; const j = need('r|' + JSON.stringify(sp), 9); j.p.then(() => { if (!j.ok || lite) return; me.conv = ctx.createConvolver(); me.conv.normalize = false; me.conv.buffer = j.buf; me.in.connect(me.conv); me.conv.connect(me.out); });
    try { N.send.disconnect(); } catch (e) { /* ยังไม่ได้ต่อ */ } N.send.connect(me.in); me.k = j.k; if (was) setTimeout(() => { was.in.disconnect(); was.out.disconnect(); for (const k of store.keys()) if (k[0] === 'r' && k !== room.k) store.delete(k); }, 4000); return me;
  }

  // ---------- เพลง ----------
  const scores = {}, score = n => scores[n] || (scores[n] = Q.compile(Object.assign({ id: n }, G.SONGS[n])));
  const instKeys = T => { const s = new Map(); T.tracks.forEach((tr, i) => { for (const q of tr.notes) { const k = `i|${tr.ins}|${I.rootOf(tr.ins, q.m)}`; if (!s.has(k)) s.set(k, 8 - i * .02 - (tr.on > .5 ? 2 : 0)); } }); return s; };
  async function play(name, fade) {
    loading = name; const id = ++seq, T = score(name), soon = T.tracks.filter(tr => tr.on < .5); keep(name); const first = [...instKeys(T).keys()].filter(k => soon.some(tr => tr.ins === k.split('|')[1])).map(k => need(k, 8).p);
    await Promise.all(first); if (id !== seq || !want || want !== name) return; loading = null; const boss = name.startsWith('boss') || T.song.boss, out = gain(0, N.duck), rm = setRoom(T.song.space); if (fade == null) fade = T.song.fade; const from = resume(name, T), hushW = gain(1, rm.in), send = gain(db(MUSIC_REF) * vol.music, hushW), wet = gain(1, send);
    const dl = ctx.createDelay(3), fb = gain(T.song.echo.fb), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; dl.delayTime.value = Math.min(2.9, T.song.echo.t * T.spb); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(out); lp.connect(gain(.3, wet));
    const tracks = T.tracks.map(tr => { const g = gain(0), p = panner(tr.pan, out); g.connect(p); if (tr.rev) (p === out ? g : p).connect(gain(tr.rev, wet)); if (tr.ech) (p === out ? g : p).connect(gain(tr.ech, dl)); return { tr, g, lv: -1, next: from || null, off: 0 }; });
    if (cur) retire(cur, fade == null ? (boss ? .5 : 1.4) : fade); cur = { name, T, out, wet, send, hushW, tracks, dl, t0: t() + .15 - from * T.spb, on: t() + .15, gain: db(T.song.gain || 0) }; ease(out.gain, cur.gain, boss ? .05 : (fade == null ? .5 : fade / 3), cur.on - .05); tick();
    const next = name === 'pit' ? R.bossSong(0) : /^d\d$/.test(name) ? R.bossSong(+name[1]) : null; if (next && !offline) keep(next, 1);                          // เพลงบอสพร้อมก่อนถึงห้องบอส
  }
  // เพลงที่ตั้ง resume ไว้ (เพลงโลกเปิด) กลับมาเล่นต่อจากต้นวลีที่ค้างไว้ ถ้าออกไปไม่เกิน 4 นาที เข้าเมืองซ้ำจึงไม่ได้ยินท่อนแรกซ้ำๆ
  const left = {}; function resume(name, T) { const p = left[name]; if (!T.song.resume || !p || t() - p.t > 240) return 0; const u = T.bar * 4; return Math.floor(p.s / u) * u; }
  function retire(s, sec) { const T = s.T; if (T.song.resume) left[s.name] = { t: t(), s: Math.max(0, (t() - s.t0) / T.spb) }; ease(s.out.gain, 0, sec / 3); ease(s.wet.gain, 0, sec / 3); s.end = t() + sec * 1.6 + .2; old.push(s); }
  function note(s, k, ev, now) {
    const { tr } = k, { q } = ev, j = store.get(`i|${tr.ins}|${I.rootOf(tr.ins, q.m)}`); if (!j || !j.ok) return; const at = Math.max(now, s.t0 + ev.t * s.T.spb + (q.dt || 0)), src = ctx.createBufferSource(), g = ctx.createGain(), rate = Math.pow(2, (q.m - j.root) / 12) * (q.k || 1), hold = q.n * s.T.spb, long = j.loop || q.n * s.T.spb < j.buf.duration / rate;
    src.buffer = j.buf; if (q.sl != null) { src.playbackRate.setValueAtTime(rate * Math.pow(2, (q.sl - q.m) / 12), at); src.playbackRate.exponentialRampToValueAtTime(rate, at + Math.min(.11, hold / 2)); } else src.playbackRate.value = rate;
    if (j.loop) { src.loop = true; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(q.v, at + Math.min(j.att, hold)); } else g.gain.value = q.v;
    src.connect(g); g.connect(k.g); src.start(at, j.loop ? (ev.L * 7.919 + ev.t * .131 + q.m * .977) % j.buf.duration : 0);
    if (tr.kind === 'bed') { k.bed = src; return; } if (long && tr.kind !== 'drm') { const r = Math.max(.012, j.rel); g.gain.setTargetAtTime(0, at + hold, r / 3); src.stop(at + hold + r * 2.2); }
  }
  function run(s, inten) {
    const now = t(), a0 = (now + .04 - s.t0) / s.T.spb, b = (now + LOOK - s.t0) / s.T.spb, silent = muted || vol.music <= 0;
    for (const k of s.tracks) {
      const lv = Q.layer(k.tr, inten) * db(k.tr.v); if (Math.abs(lv - k.lv) > .002 * Math.max(.05, k.lv) || k.lv < 0) { if (lv < k.lv) k.off = now + 6; ease(k.g.gain, lv, k.lv < 0 ? .01 : lv > k.lv ? .3 : 1.5); k.lv = lv; }
      if (silent || lv < .0005 && now > k.off) { k.next = null; if (k.bed) { k.bed.stop(); k.bed = null; } continue; }
      if (k.tr.kind === 'bed') { if (!k.bed) note(s, k, { t: Math.max(0, a0), q: k.tr.notes[0], L: 1 }, now); continue; }
      const a = k.next == null ? Math.max(0, a0) : Math.max(k.next, a0); if (b > a) for (const ev of Q.events(s.T, k.tr, a, b)) if (!Q.resting(k.tr, ev, inten)) note(s, k, ev, now); k.next = Math.max(a, b);
    }
  }
  const intensity = () => manual != null ? manual : R.intensityOf(cur ? cur.name : want, heat.at(t()));
  function tick() {
    if (!alive()) return; const now = t(); if (want && loading !== want && (!cur || cur.name !== want)) play(want); if (cur) { const I0 = intensity(); cur.I = cur.I == null ? I0 : cur.I + (I0 - cur.I) * (I0 > cur.I ? .35 : .12); if (Math.abs(I0 - cur.I) < .01) cur.I = I0; run(cur, cur.I); const e = cur.gain * db(-1.5 + 3 * cur.I); if (Math.abs(e - (cur.e || 0)) > .01) { cur.e = e; if (now > cur.on + Math.max(.6, cur.T.song.fade || 0)) ease(cur.out.gain, e, .4); } }
    for (const f of onTick) f(now);
    if (old.length) { old.forEach(s => { if (now > s.end && !s.dead) { s.dead = true; s.tracks.forEach(k => { if (k.bed) k.bed.stop(); k.g.disconnect(); }); s.out.disconnect(); s.wet.disconnect(); s.send.disconnect(); s.hushW.disconnect(); s.dl.disconnect(); } }); old = old.filter(s => !s.dead); }
    pace(now);
  }
  // เก็บตัวอย่างเครื่องดนตรีไว้แค่ 3 เพลงล่าสุด (เพลงนี้ เพลงก่อน และเพลงบอสของดันนี้ที่เตรียมรอไว้) หน่วยความจำจะได้ไม่บาน
  let kept = []; const keep = (name, pr) => { const ks = instKeys(score(name)); kept = [{ name, ks }, ...kept.filter(x => x.name !== name)].slice(0, 3); const p = []; ks.forEach((q, k) => p.push(need(k, pr == null ? q : pr).p)); for (const k of store.keys()) if (k[0] === 'i' && !kept.some(x => x.ks.has(k))) store.delete(k); return p; };
  // เครื่องช้า: ถ้านาฬิกาเสียงเดินไม่ทันเวลาจริงหลายครั้ง ตัดเสียงก้องออก
  let mark = null, late = 0; function pace(now) { const p = performance.now() / 1000; if (!mark || p - mark.p > 6) { mark = { p, a: now }; return; } if (p - mark.p < 3) return; const lag = (p - mark.p) - (now - mark.a); mark = { p, a: now }; if (lag > .12 && !lite && ++late >= 3) setLite(true); else if (lag < .02) late = Math.max(0, late - .5); }
  function setLite(v) { lite = v; if (room && room.conv) { try { room.in.disconnect(); if (!v) room.in.connect(room.conv); } catch (e) { /* ไม่มีอะไรต้องถอด */ } } }

  // ---------- เสียงเอฟเฟกต์ ----------
  const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, keyShift = () => { if (!cur) return 1; const k = cur.T.song.key[0], s = pc[k[0]] + (k[1] === '#' ? 1 : k[1] === 'b' ? -1 : 0) - 2; return Math.pow(2, (((s + 6) % 12 + 12) % 12 - 6) / 12); };
  const DURS = { warn: [.4, .5, .6, .8, 1, 1.2, 1.5], warn_boss: [.8, 1, 1.2, 1.5], lethal_warn: [1.5, 2], lava_warn: [2], lava: [2], star_warn: [1.5] };
  function sfx(name, o) {
    o = o || {}; heat.add(name, t(), o.vol); if (!alive() || muted || vol.sfx <= 0) return false; const d = R.TABLE[S.ALIAS[name] || name]; if (!d) { if (!warnOnce[name]) { warnOnce[name] = 1; console.warn('AldriaAudio: ไม่มีเสียงชื่อ', name); } return false; }
    const now = t(), v = gate.ask(name, now, o.vol == null ? 1 : clamp(o.vol, 0, 1.5), lens[d.name] || o.dur || d.dur || .4); if (!v) return false; v.stop.forEach(halt);
    let stretch = 1, key = `s|${v.name}|${v.variant}`; if (d.dur) { const w = o.dur || d.dur, near = DURS[v.name].reduce((a, b) => Math.abs(b - w) < Math.abs(a - w) ? b : a); stretch = clamp(near / w, .5, 2); key += '|' + near; }
    const j = need(key, d.pr + 10); if (j.ok) fire(j, v, d, o, stretch); else { const at = now; j.p.then(() => { if (j.ok && t() - at < (d.pr >= 5 ? .3 : .09)) fire(j, v, d, o, stretch); }); } return true;
  }
  function fire(j, v, d, o, stretch) {
    const src = ctx.createBufferSource(), g = gain(v.gain * db(d.lv + 18)), at = t() + v.delay; src.buffer = j.buf; src.playbackRate.value = v.rate * stretch * (o.rate || 1) * (d.key ? keyShift() : 1); src.connect(g); g.connect(panner((o.x || 0) * .8, N.bus[d.g])); src.start(at); live.set(v.id, { src, g }); src.onended = () => { live.delete(v.id); g.disconnect(); };
    if (d.duck && at > hush - .2) { const [dbs, sec] = d.duck, hold = sec / src.playbackRate.value; hush = at + hold; for (const p of [N.duck.gain, cur && cur.hushW.gain]) if (p) { p.cancelScheduledValues(at); ease(p, db(dbs), .04, at); ease(p, 1, .35, at + hold); } }
  }
  function halt(id) { const v = live.get(id); if (!v) return; const n = t(); v.g.gain.cancelScheduledValues(n); v.g.gain.setTargetAtTime(0, n, .012); v.src.stop(n + .07); live.delete(id); }
  // เตรียมเสียงเอฟเฟกต์ไว้ก่อน (ทำเบื้องหลัง เสียงที่ใช้บ่อยมาก่อน)
  function preload(names) { if (!ctx) return Promise.resolve(); const songs = (names || []).filter(n => G.SONGS[n]).flatMap(n => keep(n, 2)); return Promise.all(songs.concat((names || Object.keys(R.TABLE).filter(n => !R.TABLE[n].lazy)).map(n => R.TABLE[S.ALIAS[n] || n]).filter(Boolean).flatMap(d => Array.from({ length: d.n }, (_, i) => (DURS[d.name] || [0]).map(q => need(`s|${d.name}|${i}${q ? '|' + q : ''}`, 3 - i * .4 + (d.g === 'hit' || d.g === 'swing' || d.g === 'ui' || d.g === 'player' ? 1 : 0) + d.pr * .05).p)).flat()))); }

  // ---------- ปลุกเสียง หยุดเมื่อสลับแอป ----------
  const hidden = () => typeof document !== 'undefined' && document.hidden, wake = () => { if (!ctx || hidden() || ctx.state === 'running' || ctx.state === 'closed') return Promise.resolve(ctx && ctx.state === 'running'); return ctx.resume().then(() => true, () => false); };
  let hooked = false; function hook() {
    if (hooked || !root.addEventListener) return; hooked = true; const f = () => { if (ctx && ctx.state !== 'running') unlock(); }; for (const e of ['pointerup', 'touchend', 'mousedown', 'click', 'keydown']) root.addEventListener(e, f, { capture: true, passive: true });
    const sleep = () => { if (ctx && ctx.state === 'running') ctx.suspend(); mark = null; }, back = () => { if (!ctx || hidden()) return; mark = null; wake(); setTimeout(() => { if (hidden() || !ctx || ctx.state !== 'running') return; const a = ctx.currentTime; setTimeout(() => { if (!hidden() && ctx.state === 'running' && ctx.currentTime === a) ctx.suspend().then(() => ctx.resume()).catch(() => {}); }, 350); }, 250); };      // iOS บางรุ่นกลับมาแล้วนาฬิกาเสียงค้าง
    document.addEventListener('visibilitychange', () => hidden() ? sleep() : back()); root.addEventListener('pagehide', sleep); root.addEventListener('pageshow', back); ctx.onstatechange = () => { if (ctx.state === 'interrupted') wake(); };
  }
  function unlock() {
    if (root.navigator && navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch (e) { /* Safari เก่า */ }                 // iPhone: ได้ยินแม้สวิตช์ข้างเครื่องอยู่ที่ปิดเสียง
    if (!ctx && !build()) return Promise.resolve(false); if (hidden()) return Promise.resolve(false); const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); try { s.start(0); } catch (e) { /* iOS รุ่นเก่า */ }
    return Promise.race([wake(), new Promise(r => setTimeout(() => r(ctx.state === 'running'), 1500))]).then(ok => { if (ok) { if (!timer) { timer = setInterval(tick, TICK); preload(); } tick(); } return ok; });
  }

  const API = {
    unlock,
    // music('d3') เล่นเพลง เข้มขึ้นเองตามการต่อสู้ · music('d3', { intensity: .6 }) สั่งความเข้มเอง ('auto' = กลับไปคิดเอง) · music(null) หยุด · เรียกซ้ำทุกเฟรมได้
    music(name, o = {}) {
      if (name && !G.SONGS[name]) { if (!warnOnce[name]) { warnOnce[name] = 1; console.warn('AldriaAudio: ไม่มีเพลงชื่อ', name); } return; } if (o.intensity != null) manual = o.intensity === 'auto' ? null : clamp(+o.intensity || 0, 0, 1); else if ((name || null) !== want) manual = null; if ((name || null) === want) return; want = name || null;
      if (!want) { seq++; loading = null; if (cur) { retire(cur, o.fade == null ? 1.2 : o.fade); cur = null; } return; } if (alive()) play(want, o.fade);
    },
    sfx, preload,
    volume(v = {}) { for (const k of ['music', 'sfx']) if (v[k] != null) vol[k] = clamp(+v[k] || 0, 0, 1); if (ctx) { ease(N.music.gain, vol.music * db(MUSIC_REF), .03); ease(N.sfx.gain, vol.sfx, .03); ease(N.send.gain, vol.sfx, .03); [cur, ...old].forEach(s => s && ease(s.send.gain, vol.music * db(MUSIC_REF), .03)); } return Object.assign({}, vol); },
    mute(on = !muted) { muted = !!on; if (ctx) ease(N.master.gain, muted ? 0 : 1, .02); return muted; },
    lite(v) { if (v != null) setLite(!!v); return lite; },
    songs: G.SONGS, sounds: R.TABLE, weapon: R.weapon, element: R.element, swingOf: R.swingOf, hitOf: R.hitOf, dropOf: R.dropOf, bossSong: R.bossSong,
    // สถานะสำหรับหน้าทดลองและดีบัก
    state() { if (ctx && !ear) { ear = ctx.createAnalyser(); ear.fftSize = 2048; N.out.connect(ear); ear.d = new Float32Array(2048); } let p = 0; if (ear) { ear.getFloatTimeDomainData(ear.d); for (const x of ear.d) p = Math.max(p, Math.abs(x)); } const s = cur ? ((t() - cur.t0) / cur.T.spb % cur.T.steps + cur.T.steps) % cur.T.steps : 0; return { on: !!ctx && ctx.state === 'running', song: cur ? cur.name : null, want, loading: want !== (cur ? cur.name : null), wait: jobs.length + busy, intensity: cur ? cur.I || 0 : 0, auto: manual == null, voices: live.size, peak: p, reduce: N.lim ? N.lim.reduction : 0, at: cur ? s / cur.T.steps : 0, part: cur ? (cur.T.parts.find(x => s >= x.s && s < x.s + x.n) || {}).k : null, tracks: cur ? cur.tracks.map(k => ({ ins: k.tr.ins, on: k.lv > .003 })) : [], lite, muted }; },
    // ให้ส่วนเสริมต่อสายเพิ่ม: game/audio/world/src/live.js
    _in: { need, store, keep: n => keep(n, 1), get I() { return cur && !loading ? cur.I || 0 : 0; }, get playing() { return cur && !loading ? cur.name : null; }, ease, gain, panner, alive, onTick, get ctx() { return ctx; }, get N() { return N; }, get want() { return want; }, get muted() { return muted || vol.sfx <= 0; } },
    // ใช้ในเทสต์: ต่อกับ OfflineAudioContext แล้วเรียก tick เอง
    _test: { attach: build, play, tick, store, need, get ctx() { return ctx; }, get cur() { return cur; }, live, gate, heat },
  };
  root.AldriaAudio = API;
})(window);
