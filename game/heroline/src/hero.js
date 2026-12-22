// hero.js — AldriaHeroLine.Hero ใช้แทน AldriaHeroes.Hero ได้ทันที: เวลา ท่า เหตุการณ์ จังหวะโดน ชุดคำสั่ง สืบทอดจากตัวเดิมทั้งหมด เปลี่ยนแค่ภาพ
// โหลดหลัง AldriaHeroes (data model weapons moves render hero) แล้วตามด้วย pen sins pose gear body head hero
(function (root) {
  const L = root.AldriaHeroLine, H = root.AldriaHeroes, { PI, TAU, clamp, lerp } = L.M, SIZE = 1.05, BLEND = 0.1, ROOM = 72e6; L.register(H);
  const COUNT = { idle: 16, ready: 10, walk: 8, run: 8, channel: 14, sit: 10 }, FPS = 24, SHOW = 0.13;
  // ภาพที่วาดแล้ว ใช้ร่วมกันทุกตัว  เก่าสุดที่ไม่ได้ใช้ถูกทิ้งก่อน
  const kept = new Map(); let bytes = 0; const stats = L.stats = { made: 0, live: 0, hit: 0, get bytes() { return bytes; }, get size() { return kept.size; }, clear() { kept.clear(); bytes = 0; } };
  const near = a => ((a % TAU) + TAU * 1.5) % TAU - PI, fighting = n => /combo|cast|channel|hurt|dodge|ready/.test(n);
  let uid = 0; const ids = new WeakMap(), tag = o => { if (!o) return 0; let i = ids.get(o); if (!i) ids.set(o, i = ++uid); return i; };

  class Hero extends H.Hero {
    constructor(o) { super(Object.assign({}, o, { design: 'line' })); this.cloth = null; this.lite = true; this.tr = []; this.n8 = 0; this.fresh = true; }
    set(o) { o = Object.assign({}, o); delete o.design; if (!this.look) o.design = 'line'; super.set(o); this.lk = L.lookOf(this.look, H.SINS); this.pup = new L.Body(this.lk); this.kit = { weapon: (g, w, ca, sa, x, y, S) => L.weapon(H, this, g, w, ca, sa, x, y, S), reach: w => L.reach(H, this, w) }; this.key = JSON.stringify([this.lk, this.look.sex, this.w.id, this.look.gear]) + Object.values(this.layers).map(tag).join(); this.fresh = true; return this; }
    // การต่อท่า: ตัวเดิมเล่นท่าดิบ ส่วนความนุ่ม 0.1 วินาทีแรกผสมเองจากท่าที่เห็นล่าสุด
    join() { if (this.sw) this.sw.k = 0; super.join(); } over(P) { return P; }
    from() { if (!this.pup || !this.clip || this.fresh || this.time - (this.seen || -9) > 0.3) return null; return this.aim(); }
    play(name, o) { const c = this.clip, was = this.pup && !this.busyPlay && c && c.name !== name || /combo|cast|hurt|dodge/.test(name) ? this.from() : null; const T = super.play(name, o); if (this.clip !== c && was) this.mixing = { P: was, t: this.time, T: /combo/.test(name) ? 0.07 : BLEND }; return T; }
    tick(h, now) { const a = this.armed; let was = null; if (this.clip && this.holds(this.clip.name) !== a && !this.fresh) was = this.mixing ? null : this.from(); super.tick(h, now); if (was && !this.mixing) this.mixing = { P: was, t: now, T: 0.16 }; }
    update(dt, vx, vy) { super.update(dt, vx, vy); while (this.tr.length && this.time - this.tr[0].at > SHOW) this.tr.shift(); if (this.mixing && this.time - this.mixing.t >= this.mixing.T) this.mixing = null; }
    phase(c) { return c.loop ? (c.t / c.T) % 1 : clamp(c.t / c.T, 0, 1); }
    // ท่าเต็มความละเอียดตอนนี้ (รวมช่วงต่อท่า)
    aim() { const c = this.clip, P = L.poseOf(H, this, c, this.phase(c), this.armed), m = this.mixing; if (!m) return P; const u = clamp((this.time - m.t) / m.T, 0, 1); return L.blend(H, m.P, P, u * u * (3 - 2 * u)); }

    // ---- ทิศ: 8 ทิศ ซ้ายเป็นภาพกลับด้านของขวา   ค้างทิศเดิมไว้เล็กน้อยไม่ให้กะพริบตรงรอยต่อ
    dir8() { const a = (PI / 2 - this.dir) / (PI / 4), d = near((a - this.n8) * PI / 4) / (PI / 4); if (Math.abs(d) > 0.6) this.n8 = ((Math.round(a) % 8) + 8) % 8; return this.n8; }
    view(name, n) { let k = n > 4 ? 8 - n : n, y = k * PI / 4; if (name === 'down') y = [0.6, 0.9, PI / 2, 1.9, 2.4][k]; else if (name === 'dodge') y = [0.75, 0.9, PI / 2, 2, 2.4][k]; else if (fighting(name) && k === 4) y = PI - 0.42; return { k, y, flip: n > 4 }; }

    draw(ctx, x, y, scale) {
      scale = scale || 1; const c = this.clip, n = this.dir8(), v = this.view(c.name, n), m = ctx.getTransform(), z = Math.hypot(m.a, m.b) || 1, s = scale * SIZE; let k = Math.min(s * z, 4); this.seen = this.time; this.fresh = false; if (this.k0 && Math.abs(k / this.k0 - 1) < 0.18 && k !== this.k0) { this.kn = k === this.k1 ? (this.kn || 0) + 1 : 0; this.k1 = k; if (this.kn < 12) k = this.k0; } this.k0 = k;
      const u = this.phase(c), low = c.name === 'dodge' ? 0.85 : 1; if (!this.noShadow) { ctx.fillStyle = 'rgba(38,24,50,.26)'; ctx.beginPath(); if (c.name === 'down' && u > 0.3) ctx.ellipse(x + (v.flip ? -4 : 4) * s, y - 1 * s, 52 * s, 13 * s, 0, 0, 7); else { ctx.ellipse(x + 5 * s, y + 1.4 * s, 25 * s * low, 10.6 * s * low, 0, 0, 7); } ctx.fill(); }
      const up = v.y > 1.7, trail = () => this.trail && this.ribbon(ctx, x, y, s, v); if (up) trail();
      if (this.mixing) { const P = this.aim(), e = this.mixing, t = clamp((this.time - e.t) / e.T, 0, 1); let yw = v.y; if (e.y !== undefined && e.flip === v.flip) yw = lerp(e.y, v.y, t); else if (e.y === undefined && this.last) { e.y = this.last.y; e.flip = this.last.flip; if (e.flip === v.flip) yw = lerp(e.y, v.y, t); } stats.live++; ctx.save(); ctx.translate(x, y); ctx.scale(v.flip ? -s : s, s); this.pup.shut = this.blink < 0; this.pup.paint(ctx, P, yw, s * z, this.kit); ctx.restore(); }
      else { this.last = v; const N = COUNT[c.name] || Math.max(4, Math.ceil(c.N * FPS)), i = Math.min(N - 1, Math.floor(u * N)), e = this.keep(c, i, N, v, k), q = s / k; const px = x * z, sx = v.flip ? -1 : 1; void px; ctx.save(); ctx.translate(x, y); ctx.scale(sx * q, q); ctx.drawImage(e.cv, e.x, e.y); ctx.restore(); }
      if (!up) trail(); const l = this.light; void l; return this;
    }
    // ภาพของเฟรมหนึ่ง: มีแล้วใช้เลย ไม่มีก็วาดเก็บไว้
    keep(c, i, N, v, k) {
      const shut = this.blink < 0 && /idle|ready|walk|run|sit/.test(c.name) ? 1 : 0, id = this.key + '|' + [c.name, c.from, i, N, v.k, this.armed ? 1 : 0, shut, k.toFixed(3)].join(); let e = kept.get(id); if (e) { stats.hit++; kept.delete(id); kept.set(id, e); return e; }
      const P = L.poseOf(H, this, c, (i + 0.5) / N, this.armed), b = this.span(P, v.y), w = Math.ceil((b[2] - b[0]) * k), h = Math.ceil((b[3] - b[1]) * k), cv = typeof OffscreenCanvas !== 'undefined' && !L.noOffscreen ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h }), g = cv.getContext('2d'); g.translate(-b[0] * k, -b[1] * k); g.scale(k, k); this.pup.shut = shut; this.pup.paint(g, P, v.y, k, this.kit);
      e = { cv, x: b[0] * k, y: b[1] * k, n: w * h * 4 }; kept.set(id, e); bytes += e.n; stats.made++; while (bytes > ROOM && kept.size > 40) { const [q, o] = kept.entries().next().value; kept.delete(q); bytes -= o.n; } return e;
    }
    // กรอบที่ภาพใช้ (หน่วยของตัว)
    span(P, yaw) { const b = P.lay || P.spin ? [-112, -128, 112, 40] : [-54, -134, 54, 15], a = yaw + P.turn, p = this.pup; p.R = Object.assign({ a, ca: Math.cos(a), sa: Math.sin(a) }, P.R); for (const w of P.W || []) { const r = this.kit.reach(w), pts = [r.tip, r.end, w.o]; if (w.st && w.st.whip) for (const q of w.st.whip) { const c = L.cv(q); pts.push([w.o[0] + c[0], w.o[1] + c[1], w.o[2] + c[2]]); } const wide = /gaxe|hammer|scythe|bow|halberd|puppet|star/.test(this.w.id) ? 44 : 24; for (const q of pts) { const s = p.pr(q); b[0] = Math.min(b[0], s[0] - wide); b[1] = Math.min(b[1], s[1] - wide); b[2] = Math.max(b[2], s[0] + wide); b[3] = Math.max(b[3], s[1] + wide); } } return b.map(Math.round); }

    // ---- วงดาบ: ร้อยปลายอาวุธ 0.13 วินาทีล่าสุด
    mark(sl, s, M, at) { const p = this.out, F = this.frames(p, s, { F: null, R: null, up: [0, 0, 0] }), h = { at, c: this.clip, turn: p.v[15] * PI / 180 }; for (const [n, on, f] of [['a', sl.s, F[0]], ['b', sl.ls, F[1]]]) if (on && f) { const r = L.reach(H, this, { o: L.cv(f.o), ax: f.ax, st: f.st }); h[n] = [r.tip, r.mid]; } this.tr.push(h); }
    ribbon(g, x, y, s, v) {
      const T = this.tr; if (T.length < 2 || this.w.group === 'range') return; const p = this.pup, xy = (q, tn) => { const a = v.y + tn, ca = Math.cos(a), sa = Math.sin(a), d = q[2] * ca - q[0] * sa; return [q[0] * ca + q[2] * sa, q[1] + d * L.M.TILT]; }; g.save(); g.translate(x, y); g.scale(v.flip ? -s : s, s); g.lineJoin = g.lineCap = 'round';
      for (const n of ['a', 'b']) { let run = []; const flush = () => { const N = run.length; if (N > 2) { const A = [], B = []; for (let i = 0; i < N; i++) { const at = j => run[clamp(j, 0, N - 1)], [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let j = 0; j < (i < N - 1 ? 3 : 1); j++) { const t = j / 3, q = b.map((w, k) => 0.5 * (2 * w + (c[k] - a[k]) * t + (2 * a[k] - 5 * w + 4 * c[k] - d[k]) * t * t + (3 * w - a[k] - 3 * c[k] + d[k]) * t * t * t)), f = (i + t) / (N - 1), age = clamp(q[4], 0, 1) * f; A.push([q[0], q[1]]); B.push([lerp(q[0], q[2], age), lerp(q[1], q[3], age)]); } } const h = new Path2D(); A.forEach((q, i) => h[i ? 'lineTo' : 'moveTo'](q[0], q[1])); for (let i = B.length - 1; i >= 0; i--) h.lineTo(B[i][0], B[i][1]); h.closePath(); g.lineWidth = 3.4; g.strokeStyle = p.lc || '#5a2030'; g.stroke(h); g.fillStyle = '#fff7dc'; g.fill(h); g.lineWidth = 1.8; g.strokeStyle = this.lk.star; g.beginPath(); A.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.stroke(); } run = []; };
        let c = null; for (const q of T) { if (!q[n] || q.c !== c) flush(); c = q.c; if (q[n]) { const a = xy(q[n][0], q.turn), b = xy(q[n][1], q.turn); run.push([a[0], a[1], b[0], b[1], 1 - (this.time - q.at) / SHOW]); } } flush(); } g.restore();
    }
    // ปลายอาวุธเทียบเท้า หน่วยโลก ตรงกับภาพที่เห็น (จอ: sx + x, sy + y*0.5 - z)
    tip(side) { const v = this.view(this.clip.name, this.dir8()), P = this.aim(), w = (P.W || [])[side ? 1 : 0] || (P.W || [])[0], q = w && w.at === 'hand' ? this.kit.reach(w).tip : P.ra[side ? 0 : 1][2], a = v.y + P.turn, ca = Math.cos(a), sa = Math.sin(a), d = q[2] * ca - q[0] * sa, sx = (q[0] * ca + q[2] * sa) * SIZE * (v.flip ? -1 : 1); return { x: sx, y: d * SIZE, z: -q[1] * SIZE + d * SIZE * (0.5 - L.M.TILT) }; }
  }
  Object.assign(L, { Hero, create: o => new Hero(o), load: async o => new Hero(o), SIZE, COUNT, FPS });
  for (const k of ['HAIRS', 'CLIPS', 'SLOTS', 'REALMS', 'LIGHT', 'weaponId', 'scene']) L[k] = H[k]; L.WHO = H.SINS;
})(typeof self !== 'undefined' ? self : globalThis);
