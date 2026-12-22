// hero.js: คำสั่งที่เกมเรียก  AldriaHeroes.load({ sin, weapon }) -> Hero   ดูวิธีใช้ใน ../README.md
// ส่วนที่คิดเวลา ท่า และเหตุการณ์ไม่แตะ DOM ใช้ใน node ได้ มีแค่ draw() ที่ต้องมี canvas
(function () {
  const H = globalThis.AldriaHeroes, { add, mul, mix } = H.V3, { CP } = H.PROJ, cl = H.clamp, TAU = Math.PI * 2;
  const SINS = {
    'เกียจคร้าน': { id: 'sloth', color: '#4aa3bf', sex: 'm', hair: 'part', hairColor: '#a98763', weapon: 'lantern' }, 'ตะกละ': { id: 'gluttony', color: '#df8338', sex: 'm', hair: 'spiky', hairColor: '#7a4d33', weapon: 'scythe' }, 'โลภ': { id: 'greed', color: '#d6b233', sex: 'f', hair: 'pony', hairColor: '#ecc66a', weapon: 'pistol' },
    'ราคะ': { id: 'lust', color: '#d9608f', sex: 'f', hair: 'long', hairColor: '#8e4160', weapon: 'bow' }, 'ริษยา': { id: 'envy', color: '#4aa364', sex: 'f', hair: 'bob', hairColor: '#3f6d66', weapon: 'dagger' }, 'โทสะ': { id: 'wrath', color: '#cf4540', sex: 'm', hair: 'knot', hairColor: '#b9472f', weapon: 'gsword' }, 'หยิ่งผยอง': { id: 'pride', color: '#8b72cf', sex: 'm', hair: 'long', hairColor: '#d9dbe8', weapon: 'sword' }
  };
  const HAIRS = ['spiky', 'part', 'knot', 'long', 'pony', 'bob'], ALIAS = { 'คาทาร์': 'claw', 'คาตานะ': 'sword', 'โนดาจิ': 'gsword' };
  const weaponId = n => { const w = H.DATA.weapons.find(q => q.id === n || q.th === n); return w ? w.id : ALIAS[n]; };
  // ชุดของ 3 ดินแดน ใส่แยกชิ้นได้  ไม่ใส่ = ชุดเริ่มต้น
  const REALMS = { 'คาวบอย': 'cowboy', 'ซามูไร': 'samurai', 'อัศวิน': 'knight' }, SLOTS = ['helmet', 'top', 'bottom', 'shield'], SHIELD = { free: { l: [-24, -14, 15], r: [26, -34, 13] } };
  const LIGHT = [null, '#b98d55', '#6f8a63', '#a8834f', '#7d6a6a', '#6f6a92', '#8a5a5e', '#4c559c'];       // สีบรรยากาศของดัน 1-7
  const UNIT = 1.42;                                                 // พิกเซลโลกต่อหน่วยตัวละคร: ยืนสูง 120 เท่ากับ PLAYER_HEIGHT ของแมพ
  const LOOPS = { idle: 1.6, ready: 0.9, walk: 0.73, run: 0.57, channel: 1.2, sit: 1.8 }, ONCE = { dodge: 0.45, hurt: 0.4, down: 0.8 }, STRIDE = { walk: 40 * UNIT, run: 72 * UNIT };
  const COMBAT = 4, clipDefaults = ['idle', 'ready', 'walk', 'run', 'dodge', 'combo1', 'combo2', 'combo3', 'cast', 'channel', 'hurt', 'down', 'sit'];

  class Hero {
    constructor(o) { this.M = new H.Model(); this.ev = {}; this.time = 0; this.dir = this.want = Math.PI / 2; this.combat = 0; this.blink = 2; this.hist = []; this.light = null; this.trail = true; this.set(o || {}); this.clip = { name: 'idle', t: 0, T: LOOPS.idle, loop: true, rate: 1 }; this.from = null; }
    // เปลี่ยนบาป อาวุธ ผม สี ได้ทุกเมื่อ เห็นผลเฟรมถัดไป
    set(o) {
      const S = o.sin ? SINS[o.sin] || Object.values(SINS).find(s => s.id === o.sin) : this.look ? null : SINS['โทสะ']; if (o.sin && !S) throw new Error('ไม่รู้จักบาป ' + o.sin); const L = Object.assign({}, this.look, S, S && { sin: Object.keys(SINS).find(k => SINS[k] === S) });
      for (const k of ['sex', 'hair', 'hairColor', 'color']) if (o[k]) L[k] = o[k]; let id = this.w && this.w.id; if (o.weapon) { id = weaponId(o.weapon); if (!id) throw new Error('ไม่รู้จักอาวุธ ' + o.weapon); } else if (!id) id = L.weapon;
      if (!this.w || this.w.id !== id) { this.w = H.weapon(id); this.hist.length = 0; this.from = null; if (this.clip && !this.clip.loop && /combo|cast/.test(this.clip.name)) this.play('ready'); } if (o.gear) { const g = Object.assign({}, L.gear); for (const k of SLOTS) if (k in o.gear) { const v = o.gear[k]; g[k] = !v ? null : REALMS[v] || (Object.values(REALMS).includes(v) ? v : null); if (v && !g[k]) throw new Error('ไม่รู้จักชุด ' + v); } L.gear = g; }
      this.shielded = !!(L.gear && L.gear.shield && this.w.group === 'one'); this.w = this.shielded ? Object.assign({}, H.weapon(this.w.id), SHIELD) : H.weapon(this.w.id); this.look = L; this.pal = H.palette(L.color, L.hairColor); this.cache = null; this.swing = this.w.group === 'magic' ? L.color : '#bfc3cf'; return this;
    }
    keys(name) { const m = /^combo([123])$/.exec(name); return m ? this.w.moves[m[1] - 1] : name === 'cast' ? this.w.cast : null; }
    // ความยาวตามธรรมชาติของท่า (วินาที)
    natural(name) { const k = this.keys(name); return k ? H.seconds(k) : LOOPS[name] || ONCE[name] || 1; }
    // จังหวะที่อาวุธโดนของท่า [{ t, kind }] เมื่อเล่นจบใน dur วินาที  ให้ระบบต่อสู้คำนวณล่วงหน้าได้
    hitTimes(name, dur) { const K = this.keys(name), N = this.natural(name), r = (dur || N) / N, o = []; let t = 0; for (const k of K || []) { if (k.fx) o.push({ t: (t + Math.min(0.05, k.t)) * r, kind: k.fx }); t += k.t; } return o; }
    play(name, o) {
      o = o || {}; if (!clipDefaults.includes(name)) throw new Error('ไม่มีท่า ' + name); const c = this.clip, loop = !!LOOPS[name]; if (/combo|cast|channel|ready/.test(name)) this.combat = COMBAT; if (loop && c && c.name === name) { if (o.speed !== undefined) c.speed = o.speed; if (o.dur) c.T = o.dur; return c.T; }
      const N = this.natural(name), T = o.dur || N, prev = this.pose(), b = o.blend !== undefined ? o.blend : name === 'dodge' ? 0.05 : /combo/.test(name) ? Math.min(0.07, T * 0.18) : name === 'hurt' ? 0.04 : 0.11; this.from = prev.depth > 2 || !(b > 0) ? null : { P: prev, t: 0, T: b };
      const m = /^combo([23])$/.exec(name), chain = m && c.name === 'combo' + (m[1] - 1) ? this.w.moves[m[1] - 2] : null; this.clip = { name, t: 0, T, N, loop, speed: o.speed, next: o.next, from: chain && chain[chain.length - 1], ev: this.hitTimes(name, T), i: 0 }; return T;
    }
    on(n, f) { (this.ev[n] = this.ev[n] || []).push(f); return this; }
    off(n, f) { this.ev[n] = (this.ev[n] || []).filter(q => q !== f); return this; }
    emit(n, d) { for (const f of this.ev[n] || []) f(d, this); }
    // มุมบนพื้นโลกเป็นเรเดียน: 0 = ขวา, π/2 = ลงล่างจอ (เท่ากับ Math.atan2(dy, dx) ในพิกัดโลก)
    face(a, now) { this.want = a; if (now) this.dir = a; return this; }
    get busy() { return !this.clip.loop && this.clip.t < this.clip.T; }

    update(dt) {
      this.time += dt; this.combat = Math.max(0, this.combat - dt); if ((this.blink -= dt) < -0.12) this.blink = 1.6 + Math.random() * 3; let d = ((this.want - this.dir) % TAU + TAU * 1.5) % TAU - Math.PI; this.dir += d * (1 - Math.exp(-dt * 22)); if (Math.abs(d) < 0.01) this.dir = this.want;
      const c = this.clip, t0 = c.t; c.t += dt * (c.speed !== undefined && STRIDE[c.name] ? cl(c.speed * c.T / STRIDE[c.name] / 1.0, 0.4, 1.9) : 1); if (this.from && (this.from.t += dt) >= this.from.T) this.from = null;
      if (this.trail && this.keys(c.name)) for (let t = t0; t < Math.min(c.t, c.T); t += 0.008) this.mark(t, this.time - (c.t - t)); this.hist = this.hist.filter(h => this.time - h.at < 0.13);
      while (c.ev && c.i < c.ev.length && c.t >= c.ev[c.i].t) { const e = c.ev[c.i++]; this.emit(e.kind === 'cast' ? 'cast' : 'hit', { clip: c.name, kind: e.kind, n: c.i, of: c.ev.length, tip: this.tip() }); if (this.clip !== c) return; }
      if (c.loop) { if (c.name === 'walk' || c.name === 'run') { const a = t0 / c.T * 2 | 0, b = c.t / c.T * 2 | 0; if (a !== b) this.emit('step', { clip: c.name, foot: b % 2 ? 'l' : 'r' }); } }
      else if (c.t >= c.T && !c.done) { c.done = true; this.emit('end', { clip: c.name }); if (this.clip === c && c.name !== 'down') this.play(c.next || (this.combat > 0 || c.name === 'hurt' ? 'ready' : 'idle')); }
    }
    raw(c, t) {
      const w = this.w, u = t / c.T, K = this.keys(c.name); let P; if (K) P = H.seq(w, K, cl(t, 0, c.T) * c.N / c.T, c.from); else if (c.name === 'ready') P = H.guard(w, u); else if (c.name === 'channel') { const q = 0.5 - 0.5 * Math.cos(u * TAU); P = H.mixK(w, w.channel[0], w.channel[1], q); P.csw = Math.sin(u * TAU * 2) * 8; }
      else if (c.name === 'dodge') P = H.dodge(cl(u, 0, 1)); else if (c.name === 'hurt') P = H.hurt(t, c.T); else if (c.name === 'down') P = H.down(t, c.T); else { P = H.POSE[c.name](u); if (this.combat > 0 && (c.name === 'walk' || c.name === 'run') && w.carry !== 'worn') { const g = H.guard(w, u * 2); P = Object.assign({}, P, { arm: g.arm, main: g.main, wpn: g.wpn, yaw: P.yaw * 0.6 - 8, tw: P.tw * 0.5 }); P.hy = -P.yaw; } }
      return P;
    }
    pose() { let P = this.raw(this.clip, this.clip.t); const f = this.from; if (f) { let a = f.P; if (Math.abs(a.turn - P.turn) > 180 || Math.abs(a.roll - P.roll) > 180) a = Object.assign({}, a, { turn: a.turn % 360, roll: a.roll % 360 }); if (Math.abs(a.turn - P.turn) > 180) a.turn -= 360 * Math.sign(a.turn - P.turn); if (Math.abs(a.roll - P.roll) > 180) a.roll -= 360 * Math.sign(a.roll - P.roll); P = H.mixP(a, P, H.smooth(f.t / f.T)); } return P; }
    // จุดปลายอาวุธในพิกัดตัวละคร  side 'l' = มืออีกข้าง
    end(P, s, side) {
      const w = this.w, m = w.main, o = m === 'r' ? 'l' : 'r', hand = s.hands[side ? o : m][0], k = P.wpn; if (!k) return hand; const D = side ? k.LD : k.D; if (!D) return hand; const d = H.sph(D[0], D[1]); if (!side) { if (k.st.whip) return add(hand, k.st.whip[k.st.whip.length - 1]); if (k.st.doll) return add(add(hand, k.st.doll), [0, 0, 8]); if (w.id === 'orb') return add(hand, mul(d, 9.5 + (k.st.up || 0))); if (w.id === 'lantern') return add(add(hand, mul(d, 15)), [0, 0, -11]); } return add(hand, mul(d, w.tip));
    }
    mark(t, at) { const c = this.clip, P = this.raw(c, t), K = this.keys(c.name), N = t * c.N / c.T; let i = 0, q = N; while (i < K.length - 1 && q >= K[i].t) q -= K[i++].t; const k = K[i]; if (!(k.s === 1 || k.ls === 1) || !P.wpn || c.name === 'cast') return; const s = H.solve(P, this.look.sex), R = this.rot(P), f = (p, r) => this.world(p, R), h = {}; for (const [n, on, side] of [['a', k.s === 1, ''], ['b', k.ls === 1 && P.wpn.LD, 'l']]) if (on) { const e = this.end(P, s, side), g = s.hands[side ? (this.w.main === 'r' ? 'l' : 'r') : this.w.main][0]; h[n] = [f(e), f([mix(g[0], e[0], 0.45), mix(g[1], e[1], 0.45), mix(g[2], e[2], 0.45)])]; } h.at = at; h.k = K.indexOf(k); h.c = c; this.hist.push(h); }
    faceDeg() { let a = this.dir * 180 / Math.PI + 90; return this.dirs8 ? Math.round(a / 45) * 45 : a; }
    rot(P) { return this.M.reset(this.faceDeg() - P.turn, P.fall, P.roll); }
    world(p, M) { const q = M.pt(p); return { x: q[0] * UNIT, y: -q[1] * UNIT, z: q[2] * CP * UNIT }; }
    // ปลายอาวุธเทียบเท้า หน่วยโลกเดียวกับแมพ (จอ: sx + x, sy + y*0.5 - z)
    tip(side) { const P = this.pose(), s = H.solve(P, this.look.sex); return this.world(this.end(P, s, side), this.rot(P)); }

    build(P) {
      const L = this.look, w = this.w, s = H.solve(P, L.sex), M = this.rot(P), c = this.clip, k = P.wpn, G = s.gear = L.gear || {}; H.body(M, s); const strike = this.keys(c.name) && c.t > c.T * 0.25 && c.t < c.T * 0.8, look = c.name === 'down' || c.name === 'hurt' || this.blink < 0 ? 'shut' : strike || c.name === 'dodge' ? 'shout' : ''; H.head(M, s, look); H.hair(M, s, L.hair, G.helmet); if (G.helmet) H.helmet(M, s, G.helmet);
      if (this.shielded) { const v = q => H.V3.mv(s.U, q); if (k) { const n = v([-0.45, 1, 0.1]); H.shield(M, add(s.hands.l[0], mul(H.V3.unit(n), 3.2)), n, G.shield, [0, 0, 1]); } else if (c.name !== 'sit' && c.name !== 'down') H.shield(M, add(s.hip, v([0, w.carry === 'back' ? -12.5 : -9, 15.5])), v([0, -1, 0.05]), G.shield, v([0, 0, 1])); }
     
      if (k) { const st = Object.assign({ time: this.time }, k.st), f = H.SHAPE[w.id], m = w.main; f(H.grip(M, s.hands[m][0], k.D[0], k.D[1], k.e), st); if (k.LD) f(H.grip(M, s.hands[m === 'r' ? 'l' : 'r'][0], k.LD[0], k.LD[1], k.le), Object.assign({}, st, st.l)); } else H.carry(M, w, c.name, c.t / c.T * 2, s, this.time); return M;
    }
    amb() { const l = this.light; if (!l) return [0, 0, 0, 0]; const n = parseInt(l.color.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, l.amount === undefined ? 0.09 : l.amount]; }
    // วาดที่ (sx, sy) = เท้า  scale = พิกเซลของ ctx ต่อหน่วยโลก (ตัวเดียวกับที่ MapRenderer ส่งให้ player)
    draw(ctx, sx, sy, scale) {
      scale = scale || 1; const m = ctx.getTransform(), z = Math.hypot(m.a, m.b) || 1; let k = UNIT * scale * z, R = H.renderer(this.force), r; const u = UNIT * scale, up = Math.sin(this.dir) < -0.2; if (up) this.drawTrail(ctx, sx, sy, scale);
      if (!R.soft) try { r = R.render(this.build(this.pose()), this.pal, Math.min(k, 6), this.amb()); if (k > 6) k = 6; } catch (e) { R = H.renderer('soft'); }
      if (R.soft) r = this.softDraw(R, k = Math.min(k, 2)); const q = u / k; ctx.drawImage(r.cv, r.sx, r.sy, r.w, r.h, sx + r.x * q, sy + r.y * q, r.w * q, r.h * q); if (!up) this.drawTrail(ctx, sx, sy, scale);
    }
    softDraw(R, k) {                                                 // เครื่องที่ไม่มี WebGL2: 12 ภาพต่อวินาที 8 ทิศ เก็บภาพที่วาดแล้วไว้ใช้ซ้ำ
      const c = this.clip, L = this.look, n = Math.max(1, Math.round(c.T * 12)), i = c.loop ? Math.floor(c.t / c.T * n) % n : Math.min(n - 1, Math.floor(c.t / c.T * n)), a = ((Math.round(this.dir / TAU * 8) % 8) + 8) % 8, id = [c.name, i, a, k.toFixed(2), this.combat > 0, (this.light || {}).color].join(); const C = this.cache || (this.cache = new Map()); let r = C.get(id); if (r) return r;
      const d = this.dir, t = c.t, f = this.from; this.dir = a / 8 * TAU; c.t = (i + 0.5) / n * c.T; this.from = null; r = R.render(this.build(this.pose()), this.pal, k, this.amb()); this.dir = d; c.t = t; this.from = f; if (C.size > 260) C.delete(C.keys().next().value); C.set(id, r); return r;
    }
    drawTrail(g, sx, sy, scale) {
      const h = this.hist; if (!this.trail || h.length < 2) return; g.save(); g.lineJoin = g.lineCap = 'round';
      for (const n of ['a', 'b']) { let run = []; const flush = () => { if (run.length > 2) { const X = p => sx + p.x * scale, Y = p => sy + (p.y * 0.5 - p.z) * scale, life = q => 1 - (this.time - q.at) / 0.13, N = run.length; g.beginPath(); run.forEach(q => g.lineTo(X(q[n][0]), Y(q[n][0]))); for (let i = N - 1; i >= 0; i--) { const q = run[i], w = cl(life(q), 0, 1) * (i / N) * 0.95, a = q[n][0], b = q[n][1]; g.lineTo(mix(X(a), X(b), w), mix(Y(a), Y(b), w)); } g.closePath(); g.lineWidth = 4 * scale; g.strokeStyle = '#33232d'; g.stroke(); g.fillStyle = this.swing; g.fill(); g.beginPath(); run.forEach(q => g.lineTo(X(q[n][0]), Y(q[n][0]))); g.lineWidth = 2 * scale; g.strokeStyle = '#ece4d8'; g.stroke(); } run = []; }; for (const q of h) { if (!q[n] || run.length && q.c !== run[0].c) flush(); if (q[n]) run.push(q); } flush(); } g.restore();
    }
  }
  H.Hero = Hero; H.SINS = SINS; H.HAIRS = HAIRS; H.LIGHT = LIGHT; H.REALMS = REALMS; H.SLOTS = SLOTS; H.UNIT = UNIT; H.CLIPS = clipDefaults; H.weaponId = weaponId; H.create = o => new Hero(o); H.load = async o => new Hero(o);
  // ตั้งแสงตามดัน 1-7: hero.light = AldriaHeroes.scene(5)
  H.scene = (d, amount) => LIGHT[d] ? { color: LIGHT[d], amount: amount === undefined ? 0.09 : amount } : null;
})();
